// Exercise the web edition under a repository path, separate from the single-file tests.
import assert from 'node:assert/strict'
import {launch} from './browser.mjs'
import {createServer} from 'node:http'
import {existsSync,readFileSync} from 'node:fs'
import {extname,resolve,sep} from 'node:path'
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.png':'image/png','.webp':'image/webp','.mp3':'audio/mpeg','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const prefix='/pip-story/'
let partial=''
let recovered=false
const server=createServer((req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname
  const file=resolve('dist',path.slice(prefix.length)||'index.html')
  if(!path.startsWith(prefix)||!file.startsWith(resolve('dist')+sep)||!existsSync(file)){res.writeHead(404);return res.end()}
  res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream')
  // A truncated bundle must be rejected and retried before activation.
  if(!partial&&file.endsWith('.bin')){partial=file;res.end(readFileSync(file).subarray(0,40));return}
  if(file===partial)recovered=true
  res.end(readFileSync(file))
})
const remote=process.argv[2]
if(!remote)await new Promise(r=>server.listen(0,'127.0.0.1',r))
const base=remote||'http://127.0.0.1:'+server.address().port+prefix
const browser=await launch()
const errors=[]
try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
  page.setDefaultTimeout(remote?35000:10000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url().slice(0,130)])})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,130))})
  const response=await page.goto(base)
  assert.equal(response.status(),200)
  assert.equal(await page.locator('html').getAttribute('lang'),'en')
  assert.equal(await page.locator('.volume').count(),10)
  await page.locator('[data-act=filter][data-id=short]').tap()
  assert.equal(await page.locator('.volume').count(),3)
  await page.locator('.volume[data-id=picnic]').tap()
  await page.waitForFunction(()=>document.querySelector('.drawing')?.naturalWidth>0)
  await page.waitForSelector('.lit')
  await page.locator('.spot[data-id=apple]').tap()
  await page.waitForFunction(()=>player.readyState>2&&!player.paused&&player.currentTime>0)
  assert.equal(await page.locator('.bubble b').innerText(),'apple')
  await page.locator('.episode').tap()
  await page.locator('[data-act=choose][data-id="2"]').tap()
  await page.waitForSelector('.lit')
  assert.match(await page.title(),/One Little Light/)
  await page.locator('nav [data-id=cards]').tap()
  await page.locator('.word-lab [data-id=moon]').tap()
  assert.deepEqual(await page.locator('.sound-tiles span').allTextContents(),['m','oo','n'])
  await page.locator('[data-act=model]').tap()
  await page.waitForFunction(()=>player.currentSrc.endsWith('/moon.mp3')&&player.currentTime>0)
  await page.locator('.close').tap()
  await page.locator('nav [data-id=game]').tap()
  await page.waitForFunction(()=>player.currentSrc.includes('find-')&&player.currentTime>0)
  await page.locator('.choice[data-id="'+await page.evaluate(()=>task().key)+'"]').tap()
  await page.waitForSelector('.choice.right')
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:remote?300000:55000})
  if(!remote)assert(recovered,'A partial download must retry')
  await page.locator('.settings').tap()
  assert.match(await page.locator('.stored').innerText(),/ready offline/)
  await page.locator('.close').tap()
  await page.context().setOffline(true)
  await page.reload()
  await page.waitForFunction(()=>document.querySelector('.drawing')?.naturalWidth>0)
  await page.locator('.primary').tap()
  await page.waitForSelector('.lit')
  assert.equal(await page.locator('.stars b').innerText(),'1')
  const responseInfo=await page.evaluate(async()=>{
    const r=await fetch('audio/leaf.mp3',{headers:{Range:'bytes=0-24'}})
    return [r.status,(await r.arrayBuffer()).byteLength]
  })
  assert.deepEqual(responseInfo,[206,25])
  await page.setViewportSize({width:1280,height:800})
  await page.locator('.episode').click()
  await page.locator('[data-act=choose][data-id="1"]').click()
  await page.waitForSelector('.lit')
  await page.waitForFunction(()=>document.querySelector('.drawing').naturalWidth>1000)
  await page.goto(base+'#night/5')
  await page.waitForSelector('.stage[data-page=night4]')
  await page.locator('[data-act=next]').click()
  assert(new URL(page.url()).hash==='#night/6')
  await page.goto(base+'#rain')
  await page.waitForSelector('.stage[data-page=rain0]')
  const sub=page.locator('#story-translation')
  assert.equal(await sub.isVisible(),false)
  await page.locator('.subtitle-toggle').click()
  assert.match(await sub.textContent(),/\p{Script=Han}/u)
  await page.locator('.episode').click()
  await page.locator('[data-id=long]').click()
  await page.locator('[data-act=jump][data-id="6-3"]').click()
  await page.waitForSelector('.stage[data-page=case3]')
  await page.locator('[data-act=coach]').click()
  await page.locator('[data-act=guess][data-id=mouse]').click()
  await page.waitForFunction(()=>player.currentSrc.endsWith('olive-case3-no.mp3')&&player.currentTime>0)
  await page.locator('[data-act=guess][data-id=window]').click()
  await page.locator('.echo button').last().click()
  await page.waitForFunction(()=>player.currentSrc.endsWith('olive-case3-part2.mp3')&&player.currentTime>0)
  await page.locator('[data-act=keep]').click()
  await page.waitForSelector('.stage[data-page=case4]')
  await page.reload()
  assert.match(await sub.textContent(),/\p{Script=Han}/u)
  await page.locator('.subtitle-toggle').click()
  assert.equal(await sub.isVisible(),false)
  await page.locator('.logo').click()
  await page.locator('[data-act=filter][data-id=all]').click()
  await page.locator('.volume[data-id=dot]').click()
  await page.waitForSelector('.stage[data-page=dot0]')
  await page.waitForFunction(()=>document.querySelector('.drawing')?.naturalWidth>0)
  await page.locator('.token[data-id=robot]').click()
  await page.waitForFunction(()=>player.currentSrc.endsWith('/robot.mp3')&&player.currentTime>0)
  assert.deepEqual(errors,[])
  console.log('PASS',base,'English, touch audio, pages, blending, game, service worker, offline reload, audio ranges, desktop art, optional subtitles and guided speech')
}finally{await browser.close();server.close()}
