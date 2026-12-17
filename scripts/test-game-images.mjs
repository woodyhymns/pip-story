// Regression for the blank "Listen and find" choices seen on a landscape tablet.
import {launch} from './browser.mjs'
import {webkit} from 'playwright-core'
import {createServer} from 'node:http'
import {existsSync,readFileSync,mkdirSync} from 'node:fs'
import {extname,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
import {createCanvas,loadImage} from '@napi-rs/canvas'

// Check actual rendered pixels. Natural dimensions alone can pass on a blank
// button. Ignore the outside of each card so a green outline/check cannot pass.
async function checkCardPixels(page,name){
  const rects=await page.locator('.choice img').evaluateAll(images=>images.map(img=>{
    const {x,y,width,height}=img.getBoundingClientRect()
    return {key:img.dataset.art,x,y,width,height}
  }))
  assert.equal(rects.length,3)
  const shot=await page.screenshot({path:'qa/dot-'+engine+'-'+name+'.png',scale:'css'})
  const bitmap=await loadImage(shot)
  const ctx=createCanvas(bitmap.width,bitmap.height).getContext('2d')
  ctx.drawImage(bitmap,0,0)
  for(const {key,x,y,width,height} of rects){
    const w=Math.floor(width*.66),h=Math.floor(height*.66)
    assert(w>40&&h>40,key+' is too small')
    const {data}=ctx.getImageData(Math.round(x+width*.17),Math.round(y+height*.17),w,h)
    let dark=0,light=0
    for(let i=0;i<data.length;i+=4){
      const value=(data[i]+data[i+1]+data[i+2])/3
      if(value<208)dark++
      if(value>222)light++
    }
    assert(Math.min(dark,light)>w*h*.012,name+' '+key+' appears blank')
  }
}

// This is a valid, opaque, full-sized image. A network error alone does not
// exercise this path. Use a fresh context so no prior game can mask scoring.
async function opaqueWhite(browser,baseURL){
  const page=await browser.newPage({viewport:{width:1194,height:727},hasTouch:true,isMobile:true,
    serviceWorkers:'block',reducedMotion:'reduce'})
  const failures=[]
  page.on('pageerror',e=>failures.push(e.message))
  page.setDefaultTimeout(10000)
  try{
    await page.goto(baseURL)
    const dot=()=>page.locator('.volume[data-id=dot]').tap()
    const ready=()=>page.waitForSelector('.task[data-pictures=ready]')
    const error=()=>page.waitForSelector('.task[data-pictures=error] [data-act=retry-pictures]')
    const retry=()=>page.locator('[data-act=retry-pictures]').tap()
    const state=()=>page.evaluate(()=>({
      key:task().key,choices:task().choices,index:quiz.index,wrong:quiz.wrong,solved:quiz.solved,
      stars:prefs.awards,review:prefs.review,rounds:prefs.rounds,stored:localStorage.getItem(storeKey)
    }))
    // Normal embedded art must remain enabled without an original-file fetch.
    let requests=0,backup='block'
    const originals=[]
    await page.route(/\/art\/bridge\.webp(?:\?.*)?$/,route=>{
      originals.push(route.request().url())
      requests++
      if(backup==='block')return route.abort()
      if(backup==='white')return route.fulfill({contentType:'image/png',body:white})
      return route.continue()
    })
    await dot()
    await ready()
    await checkCardPixels(page,'normal-control')
    assert.equal(requests,0)
    await page.locator('.logo').tap()
    await page.locator('nav [data-id=game]').tap()
    const injected=await page.evaluate(async()=>{
      const c=document.createElement('canvas')
      c.width=c.height=240
      const ctx=c.getContext('2d')
      ctx.fillStyle='#fff'
      ctx.fillRect(0,0,c.width,c.height)
      const im=new Image()
      window.originalBridge=smallArt.bridge
      im.src=smallArt.bridge=c.toDataURL()
      await im.decode()
      ctx.drawImage(im,0,0)
      const opaque=ctx.getImageData(0,0,240,240).data.every(n=>n===255)
      window.whiteStarts=0
      player.addEventListener('play',()=>window.whiteStarts++)
      return {width:im.naturalWidth,height:im.naturalHeight,opaque,bytes:im.src.split(',')[1]}
    })
    assert.deepEqual([injected.width,injected.height,injected.opaque],[240,240,true])
    const white=Buffer.from(injected.bytes,'base64')
    await dot()
    await error()
    const before=await state()
    const locked=async()=>{
      assert.equal(await page.locator('.choice:disabled').count(),3)
      assert.equal(await page.locator('.listen-again:disabled').count(),1)
      await page.evaluate(()=>{answer(task().key);ask();advance()})
      assert.equal(await page.locator('.choice.right,[data-act=advance]').count(),0)
      assert(await page.evaluate(()=>player.paused&&whiteStarts===0&&!quiz.solved))
      assert.deepEqual(await state(),before)
    }
    assert.equal(requests,1)
    assert.equal(before.stars.length,0)
    await locked()
    await page.screenshot({path:'qa/white-locked-'+engine+'.png'})
    // The original can itself decode to blank pixels. Keep the gate closed.
    backup='white'
    await retry()
    await error()
    await locked()
    assert.equal(requests,2)
    // A working original can recover without a reload or changing the question.
    backup='good'
    await retry()
    await ready()
    assert.equal(requests,3)
    assert.deepEqual(await state(),before)
    const recovered=await page.locator('.choice[data-id=bridge] img').evaluate(img=>img.currentSrc)
    assert.equal(recovered,originals[2])
    assert.equal(new URL(recovered).pathname,new URL('art/bridge.webp',baseURL).pathname)
    assert.equal(originals[0],originals[1])
    assert.notEqual(originals[1],recovered)
    assert(new URL(recovered).searchParams.has('picture-retry'))
    console.log('Original requests',originals.map(s=>new URL(s).pathname+new URL(s).search))
    await checkCardPixels(page,'white-original-recovered')
    await page.waitForFunction(()=>!listeningCue&&whiteStarts===1)
    // Replacing a validated image while ready must not award any credit.
    await page.evaluate(async()=>{
      const img=document.querySelector('.choice[data-id=bridge] img')
      img.src=smallArt.bridge
      await img.decode()
      window.whiteStarts=0
      answer(task().key)
    })
    await error()
    await locked()
    await page.evaluate(()=>{smallArt.bridge=originalBridge})
    await retry()
    await ready()
    assert.equal(requests,3)
    assert.deepEqual(await state(),before)
    await checkCardPixels(page,'white-inline-recovered')
    await page.locator('.choice[data-id="'+before.key+'"]').tap()
    await page.waitForSelector('.choice.right')
    await page.evaluate(()=>answer(task().key))
    assert.equal((await state()).stars.length,1)
    assert.equal(await page.locator('.stars b').innerText(),'1')
    await checkCardPixels(page,'white-scored')
    assert.deepEqual(failures,[])
    console.log('PASS',engine,'opaque-white: normal, blocked, white backup, good backup, stale source, same question, stars [0,0,1]')
  }finally{await page.context().close()}
}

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
    window.finishedQuestions=[]
    player.addEventListener('ended',()=>{
      if(player.currentSrc.includes('find-'))window.finishedQuestions.push(task().key)
    })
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
    if(!remote)await checkCardPixels(p,'question-'+(i+1))
    if(!i)await p.screenshot({path:'qa/dot-fixed-'+engine+'.png'})
    const answer=await p.evaluate(()=>task().key)
    if(!i){
      await p.evaluate(()=>{window.originalTiles=[...document.querySelectorAll('.choice img')]})
      await tap('.choice:not([data-id="'+answer+'"])')
      await p.waitForSelector('.choice.wrong')
      assert.equal(await p.locator('.tried-word').textContent(),await p.locator('.choice.wrong').getAttribute('data-id'))
      assert.equal(await p.locator('.choice.wrong').count(),1)
      assert.equal(await p.locator('.stars b').innerText(),'0')
      assert(await p.evaluate(()=>originalTiles.every(el=>el.isConnected&&el.naturalWidth>0)))
    }
    await tap('.choice[data-id="'+answer+'"]')
    await p.waitForSelector('.choice.right')
    if(!remote)assert(await p.evaluate(key=>finishedQuestions.includes(key),answer))
    assert.equal(await p.locator('.stars b').innerText(),String(i+1))
    if(!remote){
      assert.equal(await p.locator('.choice.right').getAttribute('data-id'),answer)
      assert.equal(await p.locator('.feedback strong').textContent(),answer)
      assert.equal(await p.locator('[data-act=advance]').innerText(),'Next')
      await checkCardPixels(p,'correct-'+(i+1))
    }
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
  if(!remote){
    const assertLocked=async()=>{
      await p.waitForSelector(retry)
      assert.equal(await p.locator('.choice:disabled').count(),3)
      assert.equal(await p.locator('.choice.right,[data-act=advance]').count(),0)
      assert(await p.evaluate(()=>player.paused&&!quiz.solved&&quiz.wrong.length===0))
      assert.equal(await p.locator('.stars b').innerText(),'3')
    }
    // A correctly decoded image can still be hidden by styling after readiness.
    const style=await p.addStyleTag({content:'.choice img{opacity:0!important}'})
    const key=await p.evaluate(()=>task().key)
    await tap('.choice[data-id="'+key+'"]')
    await assertLocked()
    await p.screenshot({path:'qa/dot-'+engine+'-retry.png'})
    await tap(retry)
    await assertLocked()
    await style.evaluate(el=>el.remove())
    // A transparent PNG with real dimensions must not count as an illustration.
    await p.evaluate(()=>{
      const blank=document.createElement('canvas')
      blank.width=blank.height=240
      smallArt.bridge=blank.toDataURL()
    })
    await tap(retry)
    await assertLocked()
    // Verify fallback to a working original, then a missing DOM image at tap time.
    await p.unroute(/\/art\/(robot|parcel|bridge)\.webp/)
    await tap(retry)
    await p.waitForSelector('.task[data-pictures=ready]')
    assert(await p.locator('.choice[data-id=bridge] img').evaluate(img=>img.src.endsWith('/art/bridge.webp')))
    await checkCardPixels(p,'fallback')
    await p.locator('.choice[data-id=parcel] img').evaluate(el=>el.remove())
    await tap('.choice[data-id="'+key+'"]')
    await assertLocked()
    await p.evaluate(()=>{smallArt.bridge=oldBridge})
    await tap(retry)
    await p.waitForSelector('.task[data-pictures=ready]')
    assert.equal(await p.evaluate(()=>task().key),key)
    await checkCardPixels(p,'recovered')
    await tap('.choice[data-id="'+key+'"]')
    await p.waitForSelector('.choice.right')
    console.log('PASS',engine,'rendered pixels before/after scoring, hidden, transparent and removed pictures, recovery')

    // While the covers are unavailable, titles must remain readable and selectable.
    await p.route('**/art/cover-*.webp',r=>r.abort())
    await p.evaluate(()=>{
      window.coverCopy=smallArt['cover-kite']
      smallArt['cover-kite']='data:image/webp;base64,AAAA'
    })
    await tap('.logo')
    await p.waitForSelector('.volume[data-id=kite] img',{state:'detached'})
    assert.equal(await p.locator('.volume[data-id=kite] .cover-title').innerText(),'Mia’s Kite')
    await p.waitForFunction(()=>document.querySelectorAll('.volume img.cover-ready').length===34)
    await p.screenshot({path:'qa/cover-recovery-'+engine+'.png'})
    await p.evaluate(()=>{smallArt['cover-kite']=coverCopy})
    await tap('nav [data-id=game]')
    await p.waitForFunction(()=>document.querySelectorAll('.volume img.cover-ready').length===35)
    // Interrupt neither the initial prompt nor a replay when a small hand taps early.
    await dot()
    await p.waitForFunction(()=>!!listeningCue&&player.currentTime>0)
    const seen=await p.evaluate(()=>finishedQuestions.length)
    const first=await p.evaluate(()=>task().key)
    await tap('.choice:not([data-id="'+first+'"])')
    await p.waitForSelector('.listening-pick')
    assert.equal(await p.locator('.choice.wrong').count(),0)
    await p.waitForSelector('.choice.wrong')
    assert.equal(await p.evaluate(()=>finishedQuestions.length),seen+1)
    await p.waitForFunction(()=>!!listeningCue&&player.currentTime>0)
    await tap('.choice[data-id="'+first+'"]')
    await p.waitForSelector('.listening-pick')
    assert.equal(await p.locator('.choice.right').count(),0)
    await p.waitForSelector('.choice.right')
    assert.equal(await p.evaluate(()=>finishedQuestions.length),seen+2)
    await tap('[data-act=advance]')
    await p.waitForFunction(()=>!!listeningCue&&player.currentTime>0)
    await tap('.choice[data-id="'+await p.evaluate(()=>task().key)+'"]')
    await p.waitForSelector('.listening-pick')
    await tap('.logo')
    assert(await p.evaluate(()=>!listeningCue&&player.paused&&!quiz.solved))
    console.log('PASS',engine,'local covers, title fallback, early taps, full question replay and cancellation')

    // Keep the opening illustration pending while the child pauses or skips.
    // An old request completing must never start audio for the wrong page.
    await tap('.logo')
    await p.evaluate(()=>{prefs.olive=false;prefs.auto=false;prefs.questions=false})
    const hold=async id=>{
      let release
      const gate=new Promise(resolve=>{release=resolve})
      const path='**/art/'+id+'.webp'
      await p.route(path,async route=>{await gate;await route.continue()},{times:1})
      return release
    }
    const opening=await hold('kite0')
    await tap('.volume[data-id=kite]')
    await p.waitForSelector('[data-illustration=loading]')
    assert(await p.evaluate(()=>player.paused&&active==='opening'&&!prefs.read.includes('kite0')))
    await tap('[data-act=play]')
    opening()
    await p.waitForSelector('[data-illustration=ready]')
    await p.waitForTimeout(120)
    assert(await p.evaluate(()=>player.paused&&active===''))
    const delayed=await hold('kite1')
    await tap('[data-act=next]')
    await p.waitForSelector('[data-illustration=loading]')
    await tap('[data-act=next]')
    await p.waitForSelector('[data-page=kite2][data-illustration=ready]')
    await p.waitForSelector('.lit')
    delayed()
    await p.waitForTimeout(180)
    assert(await p.evaluate(()=>player.currentSrc.endsWith('kite2.mp3')&&!prefs.read.includes('kite1')))
    const missing=/\/art\/(small-)?kite3\.webp/
    await p.route(missing,r=>r.abort())
    await tap('[data-act=next]')
    await p.waitForSelector('[data-illustration=error]')
    assert(await p.evaluate(()=>player.paused&&page===3&&!prefs.read.includes('kite3')))
    await p.unroute(missing)
    await tap('[data-act=retry-page]')
    await p.waitForSelector('[data-page=kite3][data-illustration=ready]')
    await p.waitForSelector('.lit')
    await p.screenshot({path:'qa/mia-next-'+engine+'.png'})
    await tap('[data-act=next]')
    await p.waitForSelector('[data-page=kite4][data-illustration=ready]')
    assert.equal(await p.evaluate(()=>page),4)
    await tap('[data-act=prev]')
    await p.waitForSelector('[data-page=kite3][data-illustration=ready]')
    await tap('[data-act=prev]')
    await p.waitForSelector('[data-page=kite2][data-illustration=ready]')
    await p.waitForSelector('.lit')
    await tap('[data-id=auto]')
    await p.waitForSelector('[data-page=kite3][data-illustration=ready]',{timeout:9000})
    assert.equal(await p.evaluate(()=>page),3)
    assert(await p.evaluate(()=>prefs.read.includes('kite2')))
    console.log('PASS',engine,'reader pauses, late responses, failed illustration and same-page retry')
  }
  if(!remote)await opaqueWhite(browser,url)
  assert.deepEqual(errors,[])
  console.log('PASS',engine,'Dot, three audio prompts, zero image requests, no empty guesses, safe navigation, same-question retry')
}finally{await browser.close();server.close()}
