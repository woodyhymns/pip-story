import assert from 'node:assert/strict'
import {launch} from './browser.mjs'
import {mkdirSync} from 'node:fs'
const browser=await launch()
const url=process.argv[2]||new URL('../dist/studio/index.html',import.meta.url).href
const errors=[]
mkdirSync('qa',{recursive:true})
try{
  for(const [width,height] of [[1280,800],[390,844],[320,568]]){
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',hasTouch:width<500})
    page.setDefaultTimeout(process.argv[2]?25000:4500)
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,150))})
    await page.goto(url)
    const click=s=>page.locator(s).first().click()
    const check=async(name)=>{
      await page.waitForTimeout(190)
      const broken=await page.evaluate(()=>[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src))
      assert.deepEqual(broken,[])
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
      await page.screenshot({path:'qa/proto-'+width+'-'+name+'.png',fullPage:true})
    }
    for(const id of ['paint','echo','tidepool','lanterns','machine']){
      await click('[data-view='+id+']')
      await check(id)
      if(id==='paint'){
        const r=await page.locator('canvas').boundingBox()
        await page.mouse.move(r.x+.07*r.width,r.y+.14*r.height);await page.mouse.down()
        await page.mouse.move(r.x+r.width-12,r.y+.45*r.height,{steps:21})
        await page.mouse.move(r.x+4,r.y+.8*r.height,{steps:22})
        await page.mouse.up()
        assert(await page.locator('[data-act=open-book]').isVisible())
        await click('.paint-over');await click('.wipe-all')
      }
      if(id==='echo'){
        await click('.songbird')
        await page.waitForFunction(()=>narration.currentTime>0)
        await click('[data-guess=octopus]')
        await click('[data-guess=robot]')
      }
      if(id==='tidepool'){
        await click('.tp-swirl')
        await click('[data-catch=dot]')
        assert.equal(await page.locator('[data-act=open-book]').getAttribute('data-id'),'dot')
      }
      if(id==='lanterns'){
        await click('[data-star="7"]')
        assert.equal(await page.locator('[data-act=open-book]').getAttribute('data-id'),'kite')
      }
      if(id==='machine'){
        await click('.sp-handle')
        const prev=await page.locator('.sp-read').getAttribute('data-id')
        await click('.sp-again')
        assert.notEqual(await page.locator('.sp-read').getAttribute('data-id'),prev)
      }
      const book=page.locator('[data-act=open-book]')
      await book.waitFor({state:'visible'})
      await check(id+'-picked')
      const b=await book.getAttribute('data-id')
      await book.click()
      await page.waitForSelector('.stage[data-page="'+b+'0"]')
      await page.goBack()
      await page.waitForSelector('[data-view='+id+'][aria-pressed=true]')
    }
    await page.close()
    console.log('All five prototypes open their respective stories at '+width)
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
