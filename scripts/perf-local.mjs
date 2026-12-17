// Reproduce locally after a build. Pass the path of another build for an A/B run.
import {offlineChecks} from './offline-checks.mjs'
import {launch} from './browser.mjs'
import {webkit} from 'playwright-core'
import {readFileSync,statSync} from 'node:fs'
import {createServer} from 'node:http'
import {resolve,extname,sep} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const root=resolve(process.argv.slice(2).find(s=>!s.startsWith('--'))||'.'),dir=resolve(root,'dist')
const sw=readFileSync(resolve(dir,'sw.js'),'utf8')
const packs=JSON.parse(sw.match(/^const packs=(\[.*\])$/m)[1])
const last=packs.at(-1).path
const summary={swSHA:createHash('sha256').update(sw).digest('hex'),build:sw.match(/cacheName=prefix\+'(.*?)'/)[1],
  html:statSync(resolve(dir,'index.html')).size,workerBytes:Buffer.byteLength(sw),packs:packs.length,
  totalBundleBytes:packs.reduce((n,p)=>n+statSync(resolve(dir,p.path)).size,0)}
const verify=process.argv.includes('--verify')
const persistent=process.argv.includes('--persistent')
let transfers=[],fail=true
const server=createServer((req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname.slice(1)
  if(path==='start.html'){res.writeHead(200,{'Content-Type':'text/html'});return res.end('<!doctype html><title>Install test</title>')}
  const file=resolve(dir,path||'index.html')
  if(!file.startsWith(dir+sep)||!statSync(file,{throwIfNoEntry:false})?.isFile()){res.writeHead(404);return res.end()}
  const types={'.js':'application/javascript','.html':'text/html','.woff2':'font/woff2','.mp3':'audio/mpeg','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json'}
  let buf=readFileSync(file)
  const mode=new URL(req.url,'http://localhost').searchParams.get('picture-retry')
  if(mode==='changed')buf[7]^=127
  if(mode==='short')buf=buf.subarray(0,100)
  res.writeHead(mode==='short'?206:200,{'Cache-Control':'no-store','Content-Type':types[extname(path)]||'application/octet-stream'})
  if(path===last&&fail)buf=buf.subarray(0,17)
  if(path.startsWith('bundles/'))transfers.push([path,buf.length])
  res.end(buf)
})
function stats(values){
  const sorted=values.slice().sort((a,b)=>a-b)
  return {n:values.length,median:sorted[Math.ceil(values.length*.5)-1],p95:sorted[Math.ceil(values.length*.95)-1],raw:values}
}
const browser=process.env.ENGINE==='webkit'||persistent?await webkit.launch():await launch()
summary.engine=browser.version()
summary.persistent=persistent
let profile
try{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
  const origin='http://127.0.0.1:'+server.address().port+'/'
  const options={viewport:{width:1194,height:727},hasTouch:true,reducedMotion:'reduce'}
  // Playwright makes a temporary, empty WebKit profile and removes it on close.
  profile=persistent?await webkit.launchPersistentContext('',options):await browser.newContext(options)
  const p=await profile.newPage()
  p.setDefaultTimeout(60000)
  await p.goto(origin+'start.html')
  const install=async()=>{
    transfers=[]
    const t0=performance.now()
    const state=await p.evaluate(async()=>{
      const reg=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
      const worker=reg.installing||reg.waiting||reg.active
      if(!worker)throw Error('No worker')
      return new Promise(ok=>{
        function done(){if(['activated','redundant'].includes(worker.state))ok(worker.state)}
        worker.addEventListener('statechange',done);done()
      })
    })
    return {state,ms:Math.round(performance.now()-t0),requests:transfers.length,bytes:transfers.reduce((s,f)=>s+f[1],0),paths:transfers.slice()}
  }
  summary.interrupted=await install()
  assert.equal(summary.interrupted.state,'redundant')
  assert.equal(summary.interrupted.paths.filter(([path])=>path===last).length,3)
  assert(!await p.evaluate(()=>navigator.serviceWorker.controller))
  summary.partialFiles=await p.evaluate(async()=> (await (await caches.open((await caches.keys())[0])).keys()).length)
  const expected=summary.partialFiles?[last]:packs.map(pack=>pack.path)
  if(verify&&summary.partialFiles){
    const target=packs[0].files[0][0]
    await p.evaluate(async path=>{
      const c=await caches.open((await caches.keys())[0])
      const r=await c.match(path)
      const buf=new Uint8Array(await r.arrayBuffer())
      buf[7]^=127
      await c.put(path,new Response(buf,{headers:r.headers}))
    },target)
    expected.push(packs[0].path)
    summary.damaged=target
  }
  fail=false
  summary.resume=await install()
  assert.equal(summary.resume.state,'activated')
  await p.waitForFunction(()=>navigator.serviceWorker.controller)
  if(verify){
    summary.expectedRequests=expected.length
    summary.offlineChecks=await p.evaluate(offlineChecks,{
      audio:[...readFileSync(resolve(dir,'audio/kite2.mp3'))],
      image:[...readFileSync(resolve(dir,'art/bridge.webp'))],
      seed:Number(process.env.SEED||314159265)>>>0
    })
    if(JSON.stringify(expected.sort())!==JSON.stringify(summary.resume.paths.map(a=>a[0]).sort()))
      summary.offlineChecks.errors.push('retried unexpected packs')
    console.error(JSON.stringify(summary.offlineChecks))
  }
  await p.context().setOffline(true)
  summary.cachedAfterResume=await p.evaluate(async()=> (await (await caches.open((await caches.keys())[0])).keys()).length)
  assert.equal(summary.cachedAfterResume,packs.flatMap(pack=>pack.files).length)
  if(verify){
    for(const path of ['audio/kite2.mp3','art/bridge.webp','index.html']){
      const hash=await p.evaluate(async path=>{
        const r=await fetch(path,{cache:'no-store'})
        return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer())))
      },path)
      assert.deepEqual(hash,[...createHash('sha256').update(readFileSync(resolve(dir,path))).digest()],path)
    }
    assert.deepEqual(summary.offlineChecks.errors,[])
  }
  await p.goto(origin+'#kite/3')
  await p.waitForSelector('[data-illustration=ready]')
  const bench=async page=>{
    await page.evaluate(()=>document.fonts.ready)
    const result=await page.evaluate(async()=>{
      prefs.auto=false
      const times=[],ready=[],lengths=[]
      for(let i=0;i<34;i++){
        const start=performance.now()
        turn(2+i%2,false)
        const built=performance.now()
        if(location.protocol==='file:')await document.querySelector('.drawing').decode()
        else if(document.querySelector('.stage').dataset.illustration!=='ready')await new Promise(resolve=>document.querySelector('.stage').addEventListener('illustrated',resolve,{once:true}))
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
        if(i>=4){
          times.push(Number((built-start).toFixed(2)))
          ready.push(Number((performance.now()-start).toFixed(2)))
          lengths.push(document.querySelector('.scene').innerHTML.length)
        }
      }
      return {times,ready,lengths}
    })
    return {domMs:stats(result.times),visibleMs:stats(result.ready),sceneMarkupChars:stats(result.lengths)}
  }
  if(!verify){
    summary.webWarm=await bench(p)
    const q=await browser.newPage({offline:true,viewport:{width:1194,height:727},reducedMotion:'reduce'})
    await q.goto(pathToFileURL(resolve(root,'index.html')).href+'#kite/3')
    summary.fileWarm=await bench(q)
  }
  console.log(JSON.stringify(summary))
}finally{
  server.closeAllConnections()
  server.close()
  await profile?.close()
  await browser.close()
}
