// Run after build. Optional path points at a second, already-built version.
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {resolve,extname,sep} from 'node:path'
import {readFileSync,statSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {webkit} from 'playwright-core'
import {launch} from './browser.mjs'
const root=resolve(process.argv[2]||'.'),dir=resolve(root,'dist')
const moduleAt=f=>import(pathToFileURL(resolve(root,'src',f)))
const {hasPictureInk}=await moduleAt('picture-ink.mjs')
const {books}=await moduleAt('books.mjs')
const seed=Number(process.env.SEED||314159265)>>>0
let state=seed
const random=n=>Math.floor((state=(Math.imul(1664525,state)+1013904223)>>>0)*n/4294967296)
let failed=0,passed=0
async function check(label,run){
  try{console.log('PASS',label,JSON.stringify(await run()??true));passed++}
  catch(e){console.error('FAIL',label,e.stack);failed++}
}
const canvas=createCanvas(96,96),ctx=canvas.getContext('2d')
function solid(color){
  ctx.clearRect(0,0,96,96);ctx.fillStyle=color;ctx.fillRect(0,0,96,96)
  return hasPictureInk(canvas,createCanvas(24,24))
}
solid('white')
const white=canvas.toDataURL('image/png')
console.log({seed,build:readFileSync(resolve(dir,'sw.js'),'utf8').match(/cacheName=prefix\+'(.*?)'/)[1]})
await check('flat RGBA images cannot count as pictures',()=>{
  const colors=['transparent','white','black','#ddd','#ff0000']
  for(let i=0;i<256;i++)colors.push('rgba('+[random(256),random(256),random(256),random(256)/255].join(',')+')')
  const accepted=colors.filter(solid)
  assert.equal(accepted.length,0,accepted.length+' accepted, e.g. '+accepted.slice(0,6))
  return colors.length
})
await check('real illustrations in both orientations and transparent cutouts',async()=>{
  let count=0
  for(const b of books)for(const i of b.pages.keys())for(const size of ['','small-']){
    const id=size+b.id+i
    assert(hasPictureInk(await loadImage(resolve(dir,'art',id+'.webp')),canvas),id)
    count++
  }
  const cutout=createCanvas(96,96),c=cutout.getContext('2d')
  c.fillStyle='black';c.fillRect(12,20,48,68)
  assert(hasPictureInk(cutout,canvas))
  return count
})
const server=createServer((req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname.slice(1)
  const file=resolve(dir,path||'index.html')
  if(!file.startsWith(dir+sep)||!statSync(file,{throwIfNoEntry:false})?.isFile()){res.writeHead(404);return res.end()}
  const types={'.js':'application/javascript','.html':'text/html','.woff2':'font/woff2','.mp3':'audio/mpeg','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json'}
  const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'')
  if(range&&file.endsWith('.mp3')){
    const buf=readFileSync(file),from=+range[1],to=Math.min(+(range[2]||Infinity),buf.length-1)
    res.writeHead(206,{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Length':to-from+1,
      'Content-Range':'bytes '+from+'-'+to+'/'+buf.length})
    return res.end(buf.subarray(from,to+1))
  }
  res.writeHead(200,{'Cache-Control':'no-store','Content-Type':types[extname(file)]||'application/octet-stream'})
  res.end(readFileSync(file))
})
const browser=process.env.ENGINE==='webkit'?await webkit.launch():await launch()
console.log('browser',browser.version())
try{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
  const base='http://127.0.0.1:'+server.address().port+'/'
  const story=(label,run,hash='#kite/3')=>check(label,async()=>{
    const p=await browser.newPage({serviceWorkers:'block',reducedMotion:'reduce',hasTouch:true,isMobile:true,viewport:{width:1024,height:768}})
    p.setDefaultTimeout(9500)
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    try{
      await p.goto(base+hash)
      await p.waitForSelector('[data-illustration=ready]')
      await p.evaluate(()=>{prefs.questions=false;prefs.auto=false;prefs.metOlive=true})
      const result=await run(p)
      assert.deepEqual(errors,[])
      return result
    }finally{await p.context().close()}
  })
  const dot=async p=>{
    await p.evaluate(()=>{
      stop();mode='game';newRound()
      quiz.index=quiz.questions.findIndex(q=>q.type==='listen'&&q.key==='parcel')
      game()
    })
    await p.waitForSelector('[data-pictures=ready]')
  }
  for(const mutation of ['remove','swap','relabel'])await story('a changed set of options must lock before scoring / '+mutation,async p=>{
    await dot(p)
    const result=await p.evaluate(m=>{
      const [a,b]=$$('.choice').filter(el=>el.dataset.id!==task().key)
      if(m==='remove')a.remove()
      if(m==='swap')a.append(b.firstElementChild),b.append(a.firstElementChild)
      if(m==='relabel')a.dataset.id=b.dataset.id
      answer(task().key)
      return [$('.task').dataset.pictures,quiz.solved,prefs.awards.length,prefs.review.length]
    },mutation)
    assert.deepEqual(result,['error',false,0,0])
    await p.locator('[data-act=retry-pictures]').tap()
    await p.waitForSelector('[data-pictures=ready]')
    assert.deepEqual(await p.evaluate(()=>[task().key,$$('.choice').length]),['parcel',3])
  },'#dot')
  await story('blank scene blocks the voice, retry opens the same page',async p=>{
    await p.evaluate(blank=>{
      window.good=[art.kite3,art['small-kite3']]
      art.kite3=art['small-kite3']=blank
      turn(3,true)
    },white)
    await p.waitForSelector('[data-illustration]:not([data-illustration=loading])')
    assert.deepEqual(await p.evaluate(()=>[$('.stage').dataset.illustration,player.paused,active,prefs.read]),['error',true,'',[]])
    await p.evaluate(()=>{[art.kite3,art['small-kite3']]=window.good})
    await p.locator('[data-act=retry-page]').tap()
    await p.waitForSelector('[data-page=kite3][data-illustration=ready]')
    await p.waitForFunction(()=>!player.paused&&player.currentTime>0)
  })
  await story('one blank source falls back to the other orientation',async p=>{
    await p.evaluate(blank=>{art.kite3=blank;turn(3,false)},white)
    await p.waitForSelector('[data-illustration=ready]')
    assert(await p.evaluate(()=>$('.drawing').currentSrc.endsWith('small-kite3.webp')))
  })
  await story('short playable clip cannot complete a longer page, genuine replay can',async p=>{
    await p.evaluate(()=>{window.good=audio.kite2;audio.kite2=audio.a;prefs.speed=1.2})
    await p.locator('[data-act=voice]').tap()
    await p.waitForFunction(()=>active===''&&(player.ended||player.error))
    const at=await p.evaluate(()=>player.currentTime)
    assert(at>0&&at<1)
    assert.deepEqual(await p.evaluate(()=>prefs.read),[],'read at '+at)
    await p.evaluate(()=>{audio.kite2=window.good})
    await p.locator('[data-act=voice]').tap()
    await p.waitForFunction(()=>prefs.read.includes('kite2'))
    return {short:at,full:await p.evaluate(()=>player.currentTime)}
  })
  await story('early tap and second tap after short prompt cannot award, valid replay awards once',async p=>{
    await dot(p)
    await p.evaluate(()=>{window.good=audio[task().clip];audio[task().clip]=audio.a})
    await p.locator('.listen-again').tap()
    await p.evaluate(()=>answer('parcel'))
    await p.waitForFunction(()=>!listeningCue)
    assert.deepEqual(await p.evaluate(()=>{answer('parcel');return [quiz.solved,prefs.awards.length,prefs.review.length]}),[false,0,0])
    await p.evaluate(()=>{audio[task().clip]=window.good})
    await p.locator('.listen-again').tap()
    await p.evaluate(()=>{answer('parcel');answer('parcel')})
    await p.waitForSelector('.choice.right')
    assert.deepEqual(await p.evaluate(()=>prefs.awards),['dot-listen-parcel'])
  },'#dot')
  await story('cancelling a queued guess requires a fresh cue',async p=>{
    await dot(p)
    await p.locator('.listen-again').tap()
    await p.waitForFunction(()=>listeningCue&&player.currentTime>0)
    await p.evaluate(()=>{answer('parcel');stop();answer('parcel')})
    assert.deepEqual(await p.evaluate(()=>[quiz.solved,prefs.awards.length,prefs.review.length]),[false,0,0])
    await p.locator('.listen-again').tap()
    await p.waitForFunction(()=>!listeningCue&&player.ended)
    await p.locator('.choice[data-id=parcel]').tap()
    await p.waitForSelector('.choice.right')
    assert.deepEqual(await p.evaluate(()=>prefs.awards),['dot-listen-parcel'])
  },'#dot')
  await story('partial and truncated preloads rejected, same page can warm again',async p=>{
    const partial=readFileSync(resolve(dir,'audio/kite3.mp3')).subarray(0,512)
    let hits=0
    await p.route('**/audio/kite3.mp3',route=>{
      hits++
      if(hits>2)return route.continue()
      return route.fulfill({status:hits===1?206:200,contentType:'audio/mpeg',body:partial})
    })
    for(let i=0;i<2;i++){
      await p.evaluate(()=>prepareNextLine('kite3'))
      await p.waitForFunction(()=>!warmLine||!!warmLine.src)
      assert.equal(await p.evaluate(()=>!!warmLine?.src),false)
    }
    await p.evaluate(()=>prepareNextLine('kite3'))
    await p.waitForFunction(()=>warmLine?.src?.startsWith('data:audio/'))
    assert.equal(hits,3)
  })
  await story('only the last page of a seeded navigation sequence may speak',async p=>{
    const turns=Array.from({length:32},()=>random(8))
    await p.evaluate(turns=>{
      window.started=[]
      player.addEventListener('playing',()=>started.push(player.currentSrc.split('/').pop()))
      for(const n of turns)turn(n,true)
    },turns)
    await p.waitForFunction(()=>window.started.length>0)
    await p.evaluate(()=>stop())
    assert.deepEqual(await p.evaluate(()=>started),['kite'+turns.at(-1)+'.mp3'])
    assert.deepEqual(await p.evaluate(()=>prefs.read),[])
    return turns
  })
}finally{await browser.close();server.closeAllConnections();server.close()}
console.log({passed,failed,seed})
if(failed)process.exitCode=1
