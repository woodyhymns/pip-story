// Regression for the blank "Listen and find" choices seen on a landscape tablet.
import {launch} from './browser.mjs'
import {webkit} from 'playwright-core'
import {createServer} from 'node:http'
import {existsSync,readFileSync,mkdirSync} from 'node:fs'
import {extname,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'

const engine=process.env.ENGINE||'chromium'
const remote=process.argv[2]
const browser=engine==='webkit'?await webkit.launch():await launch()
const server=createServer((req,res)=>{
  const route=new URL(req.url,'http://localhost').pathname
  const path=resolve('dist',route.slice(1)||'index.html')
  if(!path.startsWith(resolve('dist')+sep)||!existsSync(path)){res.writeHead(404);res.end();return}
  const formats={'.html':'text/html; charset=utf-8','.webp':'image/webp','.mp3':'audio/mpeg','.woff2':'font/woff2','.png':'image/png','.webmanifest':'application/manifest+json'}
  res.setHeader('Content-Type',formats[extname(path)]||'application/octet-stream')
  res.end(readFileSync(path))
})
mkdirSync('qa',{recursive:true})
if(!remote)await new Promise(r=>server.listen(0,'127.0.0.1',r))
const url=remote||'http://127.0.0.1:'+server.address().port+'/games.html'
const errors=[]
try{
  const p=await browser.newPage({viewport:{width:1194,height:727},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'})
  p.setDefaultTimeout(remote?40000:6000)
  p.on('pageerror',e=>errors.push(e.message))
  // Block original files before the very first visit. No previously cached pictures.
  let requests=0
  await p.route(/\/art\/(robot|parcel|bridge)\.webp/,r=>{requests++;return r.abort()})
  await p.goto(url)
  const tap=s=>p.locator(s).first().tap()
  const dot=()=>tap('.volume[data-id=dot]')
  assert.match(await p.locator('#shelf-heading').innerText(),/play/)
  await p.evaluate(()=>{
    window.promptsPlayed=[]
    player.addEventListener('playing',()=>{
      if(player.currentSrc.includes('find-')){
        const images=[...document.querySelectorAll('.choice img')]
        window.promptsPlayed.push(images.length===3&&images.every(el=>el.naturalWidth>0&&el.clientHeight>0&&el.clientWidth>0)&&document.querySelector('.task').dataset.pictures==='ready')
      }
    })
  })
  await dot()
  for(let i=0;i<3;i++){
    await p.waitForFunction(n=>window.promptsPlayed.length>=n,i+1)
    assert.deepEqual(await p.evaluate(()=>window.promptsPlayed),Array(i+1).fill(true))
    const names=await p.locator('.choice img').evaluateAll(els=>els.map(el=>el.dataset.art).sort())
    assert.deepEqual(names,['bridge','parcel','robot'])
    if(!i)await p.screenshot({path:'qa/dot-fixed-'+engine+'.png'})
    const answer=await p.evaluate(()=>task().key)
    if(!i){
      await p.evaluate(()=>{window.originalTiles=[...document.querySelectorAll('.choice img')]})
      await tap('.choice:not([data-id="'+answer+'"])')
      assert.equal(await p.locator('.choice.wrong').count(),1)
      assert.equal(await p.locator('.stars b').innerText(),'0')
      assert(await p.evaluate(()=>originalTiles.every(el=>el.isConnected&&el.naturalWidth>0)))
    }
    await tap('.choice[data-id="'+answer+'"]')
    assert.equal(await p.locator('.stars b').innerText(),String(i+1))
    await tap('[data-act=advance]')
  }
  await p.waitForSelector('.task[data-pictures=ready] .clue img')
  assert(await p.locator('.clue img').evaluate(img=>img.naturalWidth>0))
  assert.equal(requests,0)
  // Check all three game image layouts for every book, including timeline thumbnails.
  if(!remote){
    for(const [episode,b] of (await p.evaluate(()=>books.map(b=>({id:b.id,order:b.order})))).entries()){
      for(const step of [0,3,7,...(b.order?[8]:[])]){
        await p.evaluate(([ep,index])=>{
          selectBook(ep)
          stop()
          quiz.index=index
          game()
        },[episode,step])
        await p.waitForSelector('.task[data-pictures=ready]')
        const items=await p.locator('.task img').evaluateAll(images=>images.map(img=>img.src.startsWith('data:image/')&&img.naturalWidth>0&&img.clientWidth>0&&img.clientHeight>0))
        assert(items.length>0&&items.every(Boolean),b.id+' step '+step+' must have visible built-in pictures')
      }
    }
  }
  await tap('.logo')
  await tap('nav [data-id=game]')
  // Simulate a slow decoder, then leave while it is still working.
  await p.evaluate(()=>{
    const real=HTMLImageElement.prototype.decode
    window.restore=()=>{HTMLImageElement.prototype.decode=real}
    HTMLImageElement.prototype.decode=function(){
      if(!this.closest('.choice'))return real.call(this)
      return new Promise(resolve=>{(window.completeImages??=[]).push(()=>resolve(real.call(this)))})
    }
  })
  await dot()
  await p.waitForSelector('.task[data-pictures=loading]')
  assert.equal(await p.locator('.choice:disabled').count(),3)
  await p.evaluate(()=>{answer(task().key);ask()})
  assert.equal(await p.locator('.stars b').innerText(),'3')
  assert(await p.evaluate(()=>player.paused&&!quiz.solved))
  await tap('.logo')
  await p.evaluate(()=>{restore();completeImages.forEach(fn=>fn())})
  await p.waitForTimeout(160)
  assert(await p.evaluate(()=>player.paused&&mode==='home'))
  // Simulate corruption of both the embedded image and the network backup.
  await tap('nav [data-id=game]')
  await p.evaluate(()=>{window.oldBridge=smallArt.bridge;smallArt.bridge='data:image/webp;base64,AAAA'})
  await dot()
  const retry='[data-act=retry-pictures]'
  await p.waitForSelector(retry)
  assert.equal(await p.locator('.choice:disabled').count(),3)
  assert(await p.evaluate(()=>player.paused&&!quiz.solved))
  assert.equal(requests,1)
  const previous=await p.evaluate(()=>task().key)
  await p.evaluate(()=>{answer(task().key);smallArt.bridge=oldBridge})
  assert.equal(await p.locator('.stars b').innerText(),'3')
  await tap(retry)
  await p.waitForSelector('.task[data-pictures=ready]')
  assert.equal(await p.evaluate(()=>task().key),previous)
  assert.equal(await p.locator('.choice:enabled').count(),3)
  assert.deepEqual(errors,[])
  console.log('PASS',engine,'Dot, three audio prompts, zero image requests, no empty guesses, safe navigation, same-question retry')
}finally{await browser.close();server.close()}
