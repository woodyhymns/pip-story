// Local only. Check the expanded catalogue, progress from the ten-book edition,
// every new illustration and every teacher stop against the actual built pages.
import {createServer} from 'node:http'
import {readFileSync,statSync,mkdirSync} from 'node:fs'
import {resolve,sep,extname} from 'node:path'
import {createHash} from 'node:crypto'
import {webkit} from 'playwright-core'
import {launch} from './browser.mjs'
import {books,word} from '../src/books.mjs'
import {collection} from '../src/tales.mjs'
import {lessons,echoParts} from '../src/lessons.mjs'
import assert from 'node:assert/strict'
const classic='picnic rain night hat beat seed case kite shell dot'.split(' ')
assert.deepEqual(books.slice(0,10).map(b=>b.id),classic)
assert.equal(books.length,35)
assert.equal(new Set(books.map(b=>b.id)).size,35)
assert.equal(new Set(books.map(b=>b.title)).size,35)
assert.equal(books.reduce((n,b)=>n+b.pages.length,0),306)
assert.equal(books.reduce((n,b)=>n+(b.order?9:8),0),312)
const seen=new Set(),text=new Set()
let hits=0
for(const {book:b} of collection){
  assert.equal(lessons[b.id].length,b.caseNo?3:2)
  for(const [n,q,yes,no,sample] of lessons[b.id]){
    if(yes)assert.notEqual(yes[0],no[0])
    assert.equal(echoParts['olive-'+b.id+n].join(' '),sample)
    assert(q.endsWith('?'))
  }
  assert.equal(b.order.length,3)
  assert(b.order.every((i,j)=>!!b.pages[i]&&(!j||i>b.order[j-1])))
  for(const w of b.targets){
    const count=b.pages.filter(([line])=>line.split(' ').map(word).includes(w)).length
    assert(count>=2,b.id+' '+w)
    hits+=count
  }
  for(const [n,[line]] of b.pages.entries()){
    text.add(line)
    for(const prefix of ['','small-']){
      const image=readFileSync('dist/art/'+prefix+b.id+n+'.webp')
      const hash=createHash('sha256').update(image).digest('hex')
      assert(!seen.has(hash),b.id+n+' repeated illustration')
      seen.add(hash)
    }
  }
}
assert.equal(text.size,220)
console.log('PASS 35 unique books, 306 pages, 312 questions, 440 new art files, target page occurrences',hits)
const dir=resolve('dist'),engine=process.env.ENGINE||'chromium'
const server=createServer((req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname.slice(1)
  const file=resolve(dir,path||'index.html')
  if(!file.startsWith(dir+sep)||!statSync(file,{throwIfNoEntry:false})?.isFile()){res.writeHead(404);return res.end()}
  const data=readFileSync(file)
  const types={'.js':'application/javascript','.html':'text/html; charset=utf-8','.woff2':'font/woff2','.mp3':'audio/mpeg','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json'}
  // WebKit probes the MP3 with bytes=0-1 before requesting the track.
  // Serve actual file ranges, just as the installed offline worker does.
  const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'')
  if(range&&file.endsWith('.mp3')){
    const first=Number(range[1]),last=Math.min(Number(range[2]||Infinity),data.length-1)
    if(first>last){res.writeHead(416,{'Content-Range':'bytes */'+data.length});return res.end()}
    res.writeHead(206,{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Length':last-first+1,
      'Content-Range':'bytes '+first+'-'+last+'/'+data.length})
    return res.end(data.subarray(first,last+1))
  }
  res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'})
  res.end(data)
})
const browser=engine==='webkit'?await webkit.launch():await launch()
mkdirSync('qa',{recursive:true})
try{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 const base='http://127.0.0.1:'+server.address().port+'/'
 const p=await browser.newPage({viewport:{width:1194,height:727},hasTouch:true,isMobile:true,serviceWorkers:'block',reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(14000)
 await p.goto(base)
 await p.waitForFunction(()=>document.querySelectorAll('.volume img.cover-ready').length===35)
 assert.equal(await p.locator('.reader').count(),0)
 assert.equal(await p.evaluate(()=>prefs.chinese),false)
 await p.evaluate(()=>localStorage.setItem(storeKey,JSON.stringify({episode:9,pages:[0,1,0,0,0,0,0,0,0,3],rounds:[1,0,0,0,0,0,0,0,0,2],awards:['dot-listen-parcel'],read:['dot2']})))
 await p.reload()
 assert.deepEqual(await p.evaluate(()=>[prefs.pages.length,prefs.rounds[9],prefs.pages[9],prefs.pages.slice(10).reduce((a,b)=>a+b,0),prefs.awards,prefs.read]),[35,2,3,0,['dot-listen-parcel'],['dot2']])
 const topics=new Set()
 for(const tag of ['Mysteries','Discovery','Adventure','Giggles']){
   await p.locator('.interests [data-id="'+tag+'"]').tap()
   const subset=await p.locator('.volume').evaluateAll(els=>els.map(el=>el.dataset.id))
   assert.deepEqual(subset.filter(id=>!classic.includes(id)).sort(),collection.filter(x=>x.book.genre===tag).map(x=>x.book.id).sort())
   for(const id of subset){assert(!topics.has(id));topics.add(id)}
 }
 assert.equal(topics.size,35)
 await p.locator('[data-act=filter][data-id=all]').tap()
 await p.waitForFunction(()=>document.querySelectorAll('.volume img.cover-ready').length===35)
 await p.screenshot({path:'qa/library-'+engine+'.png'})
 await p.locator('.volume[data-id=silver]').tap()
 await p.waitForSelector('.lit')
 await p.screenshot({path:'qa/moon-'+engine+'.png'})
 await p.evaluate(()=>{stop();prefs.olive=false;prefs.auto=false;prefs.chinese=true})
 for(const [w,h] of [[1194,727],[390,844]]){
  await p.setViewportSize({width:w,height:h})
  const results=await p.evaluate(async()=>{
   const results=[]
   for(let i=10;i<books.length;i++){
    episode=i
    for(let n=0;n<book().pages.length;n++){
     turn(n,false)
     const stage=$('.stage')
     while(stage.dataset.illustration==='loading')await nextPaint()
     const name=book().id+n
     const fail=msg=>{throw Error(name+' '+msg)}
     if(stage.dataset.illustration!=='ready')fail('illustration')
     if(!$('.drawing').currentSrc.endsWith('/'+(innerWidth<=650?'small-':'')+name+'.webp'))fail('wrong source')
     if($('#story-translation').hidden||!$('#story-translation').innerText)fail('subtitle')
     if(!$('.spot')||!$('.token.focus'))fail('missing word')
     for(const el of $$('.spot i')){
       const box=el.getBoundingClientRect()
       if(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)?.closest('.spot')!==el.parentNode)fail('covered '+el.parentNode.dataset.id)
     }
     results.push(name)
    }
   }
   return results
  })
  assert.equal(results.length,220)
  console.log('PASS',engine,w,h,results.length,'spreads with correct source, subtitle, word and touch controls')
 }
 for(const item of collection){
  for(const [n,q,yes,no,model] of item.stops){
   await p.evaluate(([id,n])=>{episode=books.findIndex(b=>b.id===id);turn(n,false)},[item.book.id,n])
   await p.waitForSelector('.stage[data-illustration=ready]')
   await p.locator('[data-act=coach]').tap()
   await p.waitForSelector('.tutor[data-pictures=ready]')
   if(yes){
    await p.locator('[data-act=guess][data-id="'+no[0]+'"]').tap()
    assert.equal(await p.locator('.chat-line>span:last-child').innerText(),no[1])
    await p.locator('[data-act=guess][data-id="'+yes[0]+'"]').tap()
   }else await p.locator('[data-act=idea]').tap()
   assert.equal(await p.locator('.sample').innerText(),model)
   if(item.book.id==='silver')await p.screenshot({path:'qa/coach-'+n+'-'+engine+'.png'})
   await p.locator('dialog .close').tap()
  }
 }
 assert.deepEqual(errors,[])
 console.log('PASS',engine,'shelf topics, prior progress, all 55 teacher stops, hints and speaking models')
}finally{server.closeAllConnections();server.close();await browser.close()}
