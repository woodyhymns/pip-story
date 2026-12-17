import { launch,url } from './browser.mjs'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import {subtitles} from '../src/subtitles.mjs'
import { books } from '../src/books.mjs'
mkdirSync('qa',{recursive:true})
const browser=await launch()
const errors=[]
const sizes=[[1440,900],[1280,800],[1024,768],[768,1024],[390,844],[375,667],[320,568],[844,390],[1280,720]]
async function open(width,height,tag){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',offline:true})
  const p=await context.newPage()
  p.setDefaultTimeout(11000)
  p.on('pageerror',e=>errors.push(tag+': '+e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Network dependency '+r.url())})
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready)
  const click=(act,id)=>p.locator(`[data-act="${act}"]${id===undefined?'':'[data-id="'+id+'"]'}`).first().click()
  const screenshot=(name)=>p.screenshot({path:`qa/${tag}-${name}.png`,fullPage:true})
  const check=async()=>{
    let issues=await p.evaluate(()=>{
      let items=[]
      if(/\p{Script=Han}/u.test(document.body.innerText.replace($('.subtitle-toggle')?.innerText||'', '')))items.push('Non-English text')
      if(document.documentElement.scrollWidth>innerWidth+1)items.push('overflow')
      for(let el of document.images)if(!el.naturalWidth&&el.complete)items.push('broken '+el.dataset.art)
      const dlg=document.querySelector('dialog[open]')
      for(let el of document.querySelectorAll(dlg?'dialog button':'header button,main button:not(.spot)')){
        let a=el.getBoundingClientRect()
        if(!a.width||!a.height)continue
        if(a.x<-1||a.right>innerWidth+1)items.push('out of bounds '+el.className+' '+a.x+' '+a.right)
        if(el.matches('.close,.primary,.logo,.trans,.skip')&&(a.bottom>innerHeight+1||a.top<0))items.push('unreachable '+el.className+' '+a.bottom)
      }
      for(let im of document.querySelectorAll('.spot i')){
        if(dlg)break
        const a=im.getBoundingClientRect(), el=document.elementFromPoint(a.x+a.width/2,a.y+a.height/2)
        if(el?.closest('.spot')!==im.closest('.spot'))items.push('hidden hotspot: '+im.parentNode.dataset.id)
      }
      return items
    })
    if(issues.length)errors.push(tag+' '+JSON.stringify(p.viewportSize())+' '+issues.join(', '))
  }
  return {p,click,screenshot,check}
}
async function playback(episode){
  const {p,click,screenshot,check}=await open(episode?390:1280,episode?844:800,'read'+episode)
  await p.evaluate(()=>{
    window.heard=[]
    let record=()=>{
      let lit=document.querySelector('.lit')
      if(lit)heard.push([document.querySelector('.here').dataset.id,lit.textContent])
    }
    new MutationObserver(record).observe(document.querySelector('main'),{subtree:true,attributes:true,attributeFilter:['class']})
  })
  if(episode>=3)await p.evaluate(()=>{prefs.olive=false;prefs.speed=1.2})
  await click('open-book',books[episode].id)
  for(let i=0;i<books[episode].pages.length;i++){
    await p.locator(`.dots .here[data-id="${i}"]`).waitFor({timeout:15000})
    await p.waitForFunction(()=>document.querySelector('.lit'))
    await check()
    if(i===0||i===books[episode].pages.length-1)await screenshot('page'+i)
  }
  await p.waitForSelector('dialog.panel-end[open]',{timeout:8500})
  await screenshot('done')
  const played=await p.evaluate(()=>JSON.parse(localStorage.getItem('pip-pals-reader-2')).read)
  assert.equal(played.length,books[episode].pages.length)
  const lit=await p.evaluate(()=>window.heard)
  for(let [i,[line]] of books[episode].pages.entries()){
    for(let token of line.split(' '))assert(lit.some(([n,w])=>Number(n)===i&&w===token),'Highlight missing '+i+' '+token)
  }
  await click('talk')
  await p.waitForSelector('.discussion.talking')
  await p.locator('dialog [data-act="go"]').click()
  await p.waitForSelector('.listen-again.talking')
  await p.close()
  console.log('Narration, highlights, auto-advance, discussion & game',episode+1)
}
const totalStars=books.reduce((sum,b)=>sum+(b.order?9:8),0)
async function games(){
  const {p,click,screenshot,check}=await open(1280,800,'game')
  await click('open-book','picnic')
  for(let ep of [...books.keys(),0]){
    if(ep===1)await p.setViewportSize({width:390,height:844})
    await click('go','game')
    for(let i=0;i<8;i++){
      await p.waitForSelector('.choice')
      let key=await p.evaluate(()=>task().key)
      if(ep===0&&i===0&&await p.evaluate(()=>prefs.awards.length===0)){
        await p.locator('.choice:not([data-id="'+key+'"])').first().click()
        await p.waitForSelector('.choice.wrong')
        assert.equal(await p.locator('.choice.wrong').count(),1)
        assert.equal(await p.locator('.stars b').innerText(),'0')
        await screenshot('try')
        await click('ask')
      }
      await check()
      if([1,3,6].includes(i))await screenshot(ep+'-q'+i)
      if(i===6&&ep===1)await p.waitForSelector('.sound-game .playing-sound')
      if(ep===0&&i===1){
        await p.locator('.choice[data-id="'+key+'"]').dragTo(p.locator('.drop'))
        await p.waitForSelector('.packed')
      }else await click('answer',key)
      await p.waitForSelector('.right')
      if(i===0&&ep===1)await p.waitForFunction(()=>quiz.index===1)
      else await click('advance')
    }
    if(books[ep].order){
      const [first,second,last]=books[ep].order
      await click('order',last)
      assert.equal(await p.locator('.order-pictures span').count(),0)
      await click('order',first);await screenshot('timeline'+ep)
      await click('order',second);await click('order',last)
      assert.equal(await p.locator('.order-pictures span').count(),3)
      await click('advance')
    }
    await p.waitForSelector('.result')
    await check()
    await screenshot('result'+ep)
    await click('stars')
    await screenshot('report'+ep)
    await click('close')
    await click('another')
    await p.locator('.token').first().click()
  }
  assert.equal(await p.locator('.stars b').innerText(),String(totalStars))
  await p.reload()
  assert.deepEqual(await p.evaluate(()=>prefs.rounds),books.map((_,i)=>i?1:2))
  assert.equal(await p.evaluate(()=>prefs.review.length),0)
  assert.equal(await p.evaluate(()=>prefs.awards.length),totalStars)
  await p.close()
  console.log('Games, retries, repeated awards, review list and saved progress')
}
async function interactions(){
  const {p,click,screenshot,check}=await open(1280,800,'interaction')
  await screenshot('open')
  await click('open-book','picnic')
  await p.waitForSelector('.token.lit')
  await click('play')
  assert(await p.evaluate(()=>paused&&player.paused))
  await click('play')
  await click('point','apple')
  assert.equal(await p.locator('.bubble b').textContent(),'apple')
  await screenshot('touch')
  await click('word','red')
  assert.equal(await p.locator('.bubble').count(),0)
  await click('wonder');assert(await p.locator('.wonder.talking').isVisible())
  await click('toggle','auto')
  await click('speed');await click('setrate',0.85)
  await click('next')
  await p.waitForTimeout(4250)
  assert.equal(await p.evaluate(()=>page),1)
  assert.equal(await p.evaluate(()=>player.playbackRate),.85)
  await click('prev')
  await click('settings')
  await screenshot('settings')
  await p.locator('dialog [data-id="spots"]').click()
  await p.keyboard.press('Escape')
  assert.equal(await p.locator('.spot i').count(),0)
  await click('full')
  await p.waitForSelector('body.full')
  await click('full')
  await p.waitForSelector('body:not(.full)')
  await click('shelf')
  await screenshot('shelf')
  await click('jump','1-2')
  await click('go','cards')
  await check()
  await screenshot('cards')
  await click('all')
  await p.waitForSelector('.flash:nth-child(2).talking')
  await click('all')
  await click('card','sun')
  await click('go','story')
  await p.waitForTimeout(1900)
  assert.equal(await p.evaluate(()=>active),'')
  await p.reload()
  assert.deepEqual(await p.evaluate(()=>[episode,page,prefs.auto,prefs.spots]),[1,2,false,false])
  await p.close()
  console.log('Pause, interruption, translation, speed, modal, fullscreen, cards and returning')
}
async function touch(){
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,isLandscape:false,offline:true,reducedMotion:'reduce'})
  const session=await p.context().newCDPSession(p)
  const send=(type,x,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{x,y}]})
  async function swipe(x,y,u,v){
    await send('touchStart',x,y)
    for(let i=1;i<=9;i++)await send('touchMove',x+(u-x)*i/9,y+(v-y)*i/9)
    await send('touchEnd')
    await p.waitForTimeout(130)
  }
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(4500)
  await p.goto(url+'#picnic')
  await p.locator('.spot[data-id=apple]').tap()
  await p.waitForSelector('.bubble')
  await swipe(275,285,85,290)
  assert.equal(await p.evaluate(()=>page),1)
  await swipe(80,280,291,280)
  assert.equal(await p.evaluate(()=>page),0)
  await p.locator('nav [data-id=game]').tap()
  await p.waitForSelector('.task[data-pictures=ready]')
  const key=await p.evaluate(()=>task().key)
  const a=await p.locator('.choice[data-id='+key+']').boundingBox(),d=await p.locator('.drop').boundingBox()
  await swipe(a.x+a.width/2,a.y+a.height/2,18,17)
  assert.equal(await p.evaluate(()=>quiz.solved),false)
  await swipe(a.x+a.width/2,a.y+a.height/2,d.x+d.width/2,d.y+d.height/2)
  await p.waitForSelector('.choice.right')
  assert.equal(await p.evaluate(()=>quiz.solved),true)
  await p.locator('[data-act=advance]').tap()
  const second=await p.evaluate(()=>task().key)
  await p.locator('.choice[data-id='+second+']').tap()
  await p.waitForSelector('.packed')
  await p.locator('nav [data-id=story]').tap()
  await p.locator('[data-act=open-book][data-id=picnic]').tap()
  await p.locator('.dots [data-id="2"]').tap()
  for(const w of ['three','two','one'])await p.locator('.spot[data-id='+w+']').tap()
  assert.equal(await p.locator('.counted').count(),3)
  await p.locator('nav [data-id=cards]').tap()
  await p.locator('[data-id=stop]').tap()
  await p.waitForSelector('.sound-tiles')
  await p.evaluate(()=>{window.spoken=[];player.addEventListener('play',()=>spoken.push(Object.keys(audio).find(id=>audio[id]===player.getAttribute('src'))))})
  const row=await p.locator('.sound-tiles').boundingBox()
  await swipe(row.x+12,row.y+40,row.x+row.width-9,row.y+40)
  await p.waitForFunction(()=>window.spoken.includes('stop'))
  assert.deepEqual((await p.evaluate(()=>window.spoken)).slice(-5),['sound-s','sound-t','sound-o','sound-p','stop'])
  await p.locator('.close').tap()
  await p.locator('nav [data-id=story]').tap()
  await p.locator('[data-act=open-book][data-id=picnic]').tap()
  await p.locator('.episode').tap()
  await p.locator('[data-act=jump][data-id="1-5"]').tap()
  const picture=await p.locator('.scene').boundingBox()
  for(let j=1;j<16;j++){
    const a=(16-j)*Math.PI/16
    const x=picture.x+picture.width*(615+233*Math.cos(a)-110)/980
    const y=picture.y+picture.height*(343-233*Math.sin(a)+150)/810
    await send(j===1?'touchStart':'touchMove',x,y)
  }
  await send('touchEnd')
  assert.equal(await p.locator('.traced').count(),1)
  assert.equal(await p.evaluate(()=>page),5)
  assert.equal(await p.locator('dialog[open]').count(),0)

  await p.close()
  console.log('Rainbow trace, sound blending, touchscreen point, page swipes, canceled drop, basket drag and tap')
}


async function coached(){
  const {p,click,screenshot}=await open(390,844,'coach')
  await click('open-book','picnic')
  const sub=p.locator('#story-translation')
  assert.equal(await sub.isVisible(),false)
  await click('shelf')
  await click('shelf-tab','long')
  await click('jump','6-3')
  await p.waitForSelector('.lit')
  const token=await p.evaluate(()=>sequence)
  await click('toggle','chinese')
  assert.equal(await sub.innerText(),subtitles.lines[books[6].pages[3][0]])
  assert.equal(await p.evaluate(()=>sequence),token)
  await p.waitForSelector('.panel-coach[open]',{timeout:13500})
  await click('guess','mouse')
  assert(await p.locator('.chat-line').innerText().then(t=>t.includes('nearby')))
  await screenshot('clue')
  await click('guess','window')
  await p.waitForSelector('.sample')
  await screenshot('say')
  await p.locator('.echo button').last().click()
  await p.waitForFunction(()=>player.getAttribute('src')===audio['olive-case3-part2']&&player.currentTime>0)
  await click('keep')
  await p.waitForSelector('.stage[data-page=case4]')
  assert.equal(new URL(p.url()).hash,'')
  await p.reload()
  await p.waitForSelector('.library')
  await click('open-book','case')
  assert.equal(await sub.innerText(),subtitles.lines[books[6].pages[4][0]])
  await click('page',5)
  await click('coach')
  await click('idea')
  assert.match(await p.locator('.sample').textContent(),/ice turned into water/)
  await click('olive-toggle')
  assert.equal(await p.locator('dialog[open]').count(),0)
  await click('toggle','chinese')
  assert.equal(await sub.isVisible(),false)
  await p.reload()
  assert.equal(await sub.isVisible(),false)
  assert.equal(await p.evaluate(()=>withOlive()),false)
  await p.close()
  console.log('Coached prediction, specific clue, model answer, reading continuity and subtitle preferences')
}
async function allBooks(){
  const {p}=await open(1280,800,'all-books')
  for(const [width,height] of sizes){
    await p.setViewportSize({width,height})
    const issues=await p.evaluate(()=>{
      const problems=[]
      mode='story';document.body.dataset.mode='story';prefs.chinese=true
      for(let i=0;i<books.length;i++){
        episode=i
        for(let n=0;n<book().pages.length;n++){
          page=n;story()
          const problemsAt=msg=>problems.push(book().id+n+' '+msg)
          if(!$('#story-translation').innerText)problemsAt('no translation')
          if(!$('.subtitle-toggle[aria-pressed=true]'))problemsAt('no button')
          if(document.documentElement.scrollWidth>innerWidth+1)problemsAt('width')
          if($('.primary').getBoundingClientRect().bottom>innerHeight+1)problemsAt('player')
          const tutor=$('.teacher').getBoundingClientRect(),line=$('#story-translation').getBoundingClientRect()
          if(tutor.left<line.right&&tutor.top<line.bottom-1)problemsAt('translation')
          if(innerWidth>650||innerWidth>innerHeight){
            if($('.options').getBoundingClientRect().left<$('.transport').getBoundingClientRect().right-1)problemsAt('options')
          }
          for(const light of $$('.spot i')){
            const r=light.getBoundingClientRect()
            if(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('.spot')!==light.parentNode)problemsAt('blocked '+light.parentNode.dataset.id)
          }
        }
      }
      return problems
    })
    if(issues.length)errors.push(width+'x'+height+' '+issues.join(', '))
  }
  await p.close()
  console.log('All pages with optional subtitles at nine screen sizes')
}


async function shelf(){
  const {p,click,screenshot,check}=await open(1280,800,'shelf')
  await check()
  await screenshot('default')
  for(const [id,expected] of [['short',3],['long',32],['all',35]]){
    await click('filter',id)
    assert.equal(await p.locator('.volume').count(),expected)
  }
  for(const [width,height] of sizes){
    await p.setViewportSize({width,height})
    await p.waitForTimeout(110)
    await check()
    const broken=await p.evaluate(()=>[...document.querySelectorAll('.volume img')].some(el=>!el.naturalWidth||el.width<80))
    assert.equal(broken,false)
    if(width===390)await screenshot('phone')
  }
  await click('open-book','shell')
  await click('page',2)
  assert.equal(new URL(p.url()).hash,'')
  await p.reload()
  assert.equal(await p.locator('.volume').count(),books.length)
  assert.equal(await p.locator('.reader').count(),0)
  assert(await p.evaluate(()=>player.paused))
  const reopened=await p.context().newPage()
  await reopened.goto(url)
  assert.equal(await reopened.locator('.volume').count(),books.length)
  assert.equal(await reopened.locator('[data-id=shell] .ribbon-marker').innerText(),'3')
  await reopened.close()
  assert.match(await p.title(),/Bookshelf/)
  assert.equal(await p.locator('[data-id=shell] .ribbon-marker').innerText(),'3')
  await click('open-book','shell')
  await p.waitForSelector('[data-page=shell2]')
  await p.goBack()
  await p.waitForSelector('.volume')
  await p.goForward()
  await p.waitForSelector('[data-page=shell2]')
  await p.goBack()
  await p.waitForSelector('.volume')
  await click('open-book','kite')
  await click('page',4)
  await click('point','bubble')
  await click('voice')
  assert.equal(await p.locator('.token[data-id=bubble]').innerText(),'bubble')
  await click('home')
  await click('go','cards');await click('open-book','kite')
  await p.waitForSelector('.flash[data-id=kite]')
  await click('go','story')
  await click('go','game');await click('open-book','dot')
  await p.waitForSelector('.playground')
  assert.equal(await p.evaluate(()=>book().id),'dot')
  await p.close()
  console.log('Home, filters, cover art, resume ribbons, browser back, words and games')
}

async function layouts(){
  const {p,click,check,screenshot}=await open(1280,800,'layout')
  for(let [width,height] of sizes){
    await p.setViewportSize({width,height})
    await p.waitForTimeout(80)
    await p.evaluate(()=>window.scrollTo(0,0))
    await check()
    await click('open-book','picnic')
    for(const name of ['settings','stars','speed']){
      await click(name);await check()
      const box=await p.locator('dialog').boundingBox()
      assert(box.width>=280&&box.height>=120,name+' dialog')
      await click('close')
    }
    await click('shelf');await check()
    if(width===390)await screenshot('mobile-shelf')
    await click('close')
    await click('go','cards');await check()
    if(width===390)await screenshot('mobile-cards')
    await click('go','game');await check()
    await click('go','story')
    await click('open-book','picnic')
    await p.evaluate(()=>{for(let i=0;i<5;i++)turn(i%2,false);turn(0,false)})
    await check()
    await click('home')
  }
  await p.close()
  console.log('Reader, cards, game and dialog on '+sizes.length+' screen sizes')
}
// Each file-mode page parses a large standalone book. Limit simultaneous
// readers so navigation deadlines measure the app, not ten competing parses.
function suite(){
  const readers=ids=>ids.map(id=>()=>playback(id))
  if(process.argv.includes('--detective'))return readers(books.slice(30).map((_,j)=>30+j))
  if(process.argv.includes('--expansion'))return readers(Array.from({length:4},(_,j)=>10+4*Number(process.argv.at(-1))+j))
  if(process.argv.includes('--new'))return readers([7,8,9])
  if(process.argv.includes('--long'))return readers([3,4,5,6])
  if(process.argv.includes('--sizes'))return [allBooks]
  return [games,touch,...readers([0,1,2]),interactions,layouts,coached,allBooks,shelf]
}
try{
  const jobs=suite()
  async function worker(){
    while(jobs.length){
      const run=jobs.shift()
      try{await run()}catch(error){errors.push(error.stack)}
    }
  }
  await Promise.all([worker(),worker(),worker()])
  if(errors.length)throw Error(errors.join('\n'))
  console.log('PASS')
}finally{await browser.close()}
