import {launch,url} from './browser.mjs'
import {webkit} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const engine=process.env.ENGINE||'chromium'
const browser=engine==='webkit'?await webkit.launch():await launch()
const where=process.argv[2]||url
const errors=[]
mkdirSync('qa',{recursive:true})
try{
 const p=await browser.newPage({hasTouch:true,isMobile:true,serviceWorkers:'block',offline:!process.argv[2],viewport:{width:1194,height:727},reducedMotion:'reduce'})
 p.setDefaultTimeout(35000)
 p.on('pageerror',err=>errors.push(err.message))
 const tap=sel=>p.locator(sel).first().tap()
 const snap=name=>p.screenshot({path:'qa/cases-'+engine+'-'+name+'.png'})
 await p.goto(where)
 await p.waitForFunction(()=>document.querySelectorAll('.volume img.cover-ready').length===35)
 assert.equal(await p.locator('.stage').count(),0)
 await snap('shelf')
 const cases=await p.evaluate(()=>caseBooks.map(b=>[b.id,b.title,b.clues]))
 assert.equal(cases.length,5)
 assert.deepEqual(await p.locator('.volume').evaluateAll(els=>els.slice(0,5).map(e=>e.dataset.id)),cases.map(b=>b[0]))
 await p.evaluate(()=>{prefs.olive=false;prefs.auto=false;prefs.motion=false;save()})
 await tap('[data-act=series]')
 await p.waitForSelector('.token.lit')
 await snap('first')
 for(const [i,[id,title,clues]] of cases.entries()){
   assert.equal(await p.locator('.stage').getAttribute('data-page'),id+'0')
   await p.evaluate(()=>stop())
   assert.equal(clues.length,3)
   await p.setViewportSize(i%2?{width:1194,height:727}:{width:375,height:667})
   await tap('.case-notes')
   assert.equal(await p.locator('.case-entry').count(),3)
   if(!i)await snap('unopened')
   for(const [j,clue] of clues.entries()){
     await tap('[data-act=visit][data-id="'+clue.page+'"]')
     await p.waitForSelector('.evidence')
     await p.waitForFunction(()=>document.querySelector('.stage').dataset.illustration!=='loading')
     assert.equal(await p.locator('.evidence').getAttribute('data-id'),clue.key)
     if(!i&&j===0)await snap('find')
     await tap('.evidence')
     await p.waitForSelector('.evidence.logged')
     if(!j)await p.waitForFunction(()=>player.currentTime>0&&!player.paused&&player.getAttribute('src')===audio[noteId(book(),page)])
     await tap('.evidence')
     assert.equal(await p.locator('.case-notes b').textContent(),(j+1)+'/3')
     await tap('.case-notes')
     assert.equal(await p.locator('.case-entry button.circle').count(),j+1)
     assert.match(await p.locator('.case-entry').nth(j).textContent(),new RegExp(clue.line.slice(0,6)))
     if(!i&&j===2)await snap('solved')
   }
   await tap('.case-entry button.circle')
   await p.waitForFunction(()=>!player.paused&&player.currentTime>0)
   await tap('.close')
   await tap('.dots [data-id="11"]')
   await p.waitForSelector('[data-page='+id+'11]')
   await tap('[data-act=finish]')
   assert.equal(await p.locator('.next-case').count(),i<4?1:0)
   if(!i)await snap('ending')
   if(i<4){
    await tap('.next-case')
    await p.waitForSelector('.token.lit')
   }
   console.log('PASS',title,'3 unique discoveries, replay and ending')
 }
 assert.deepEqual(await p.evaluate(()=>[prefs.finds.length,prefs.awards.length]),[15,0])
 await p.reload()
 await p.waitForSelector('.volume[data-id=foxcart]')
 assert.equal(await p.evaluate(()=>new Set(prefs.finds).size),15)
 assert.equal(await p.locator('.volume').count(),35)
 assert.deepEqual(errors,[])
 console.log('PASS',engine,'all notes persist after reload, no free stars')
}finally{await browser.close()}
