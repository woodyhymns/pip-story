import {collection} from '../src/tales.mjs'
import {readFileSync,readdirSync,writeFileSync,copyFileSync,mkdirSync,existsSync,rmSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import assert from 'node:assert/strict'
import {hasPictureInk} from '../src/picture-ink.mjs'
import {lessons,coachLines} from '../src/lessons.mjs'
import {spreadSpots} from '../src/scene-data.mjs'
import {subtitles} from '../src/subtitles.mjs'
import {books,scripts,word,blends} from '../src/books.mjs'
const read=f=>readFileSync(f,'utf8')
const toURI=(f,type)=>'data:'+type+';base64,'+readFileSync(f).toString('base64')
const times=JSON.parse(read('assets/audio/timings.json'))
const han=/\p{Script=Han}/u
assert(han.test(subtitles.label))
const clips={},lineBytes={},cueEnds={}
for(const [id,phrase] of Object.entries({...scripts(),...coachLines})){
  const path='assets/audio/'+id
  const metadata=JSON.parse(read(path+'.json'))
  assert.equal(metadata.phrase,phrase,'Update the audio for '+id)
  if(/^(find|pack)-/.test(id))cueEnds[id]=metadata.times.at(-1)[2]
  clips[id]=path+'.mp3'
}
for(const [w,pieces] of Object.entries(blends)){
  assert.equal(pieces.join(''),w)
  assert(clips[w],w)
  for(const ph of pieces)clips['sound-'+ph]='assets/sounds/'+({ll:'l',ck:'c',ff:'f',gg:'g'}[ph]||ph)+'.mp3'
}
const imageDir='assets/art/'
const images=Object.fromEntries(readdirSync(imageDir).filter(f=>f.endsWith('.webp')).map(f=>[f.slice(0,-5),imageDir+f]))
mkdirSync('work/thumbs',{recursive:true})
for(const b of books){
  assert(images['cover-'+b.id],b.id+' needs a cover')
  for(const w of [...b.words,...b.question.slice(1)])assert(images[w]&&clips[w],w)
  assert(lessons[b.id]?.length)
  for(const [i,,yes,no] of lessons[b.id]){
    assert(b.pages[i])
    if(yes)for(const choice of [yes,no])assert(images[choice[0]],choice[0])
  }
  for(const w of b.sounds)assert(blends[w],w)
  for(const [i,[line,key,prompt]] of b.pages.entries()){
    const id=b.id+i
    assert(han.test(subtitles.lines[line]),id+' needs a Chinese subtitle')
    assert(images[id]&&images['small-'+id]&&prompt&&clips[key],id)
    if(b.long)for(const [target] of spreadSpots(id))assert(clips[target],target)
    const tokens=line.split(' ').map(word)
    assert(tokens.includes(key),id+' key')
    assert.equal(times[id].length,tokens.length)
    for(const [j,t] of tokens.entries()){
      assert(clips[t],t)
      assert(times[id][j][1]>times[id][j][0]&&(!j||times[id][j][0]>times[id][j-1][0]),'Order for '+id)
    }
    lineBytes[id]=readFileSync(clips[id]).length
    const portrait=await loadImage(images['small-'+id])
    for(const image of [portrait,await loadImage(images[id])]){
      assert(hasPictureInk(image,createCanvas(24,24)),'Blank story picture '+id)
    }
    const c=createCanvas(182,150)
    c.getContext('2d').drawImage(portrait,0,0,182,150)
    const thumb='work/thumbs/'+id+'.webp'
    writeFileSync(thumb,c.toBuffer('image/webp',74))
    images['thumb-'+id]=thumb
  }
}
// Keep a compact copy of every cover and picture choice in the initial response.
const instantImages=new Set(['star','olive','ladybug','glass',...Array.from({length:8},(_,i)=>'bag'+i)])
for(const b of books){
  instantImages.add('cover-'+b.id)
  for(const key of [...b.words,...b.targets,...b.question.slice(1)])instantImages.add(key)
  for(const n of b.order||[])instantImages.add('thumb-'+b.id+n)
  for(const note of b.clues||[]){
    instantImages.add('thumb-'+b.id+note.page)
    assert(clips[b.id+'-clue-'+note.page])
  }
  for(const [,,yes,no] of lessons[b.id])if(yes){instantImages.add(yes[0]);instantImages.add(no[0])}
}
const smallArt={}
for(const key of instantImages){
  const source=await loadImage(images[key])
  assert(hasPictureInk(source,createCanvas(24,24)),'Blank game picture '+key+' (source)')
  const edge=key.startsWith('cover-')?360:240
  const ratio=Math.min(1,edge/Math.max(source.width,source.height))
  const c=createCanvas(Math.round(source.width*ratio),Math.round(source.height*ratio))
  const context=c.getContext('2d')
  context.drawImage(source,0,0,c.width,c.height)
  const pixels=context.getImageData(0,0,c.width,c.height).data
  let ink=0
  for(let n=3;n<pixels.length;n+=4)if(pixels[n]>100)ink++
  assert(ink>c.width*c.height*.025,'Empty game picture '+key)
  const encoded=c.toBuffer('image/webp',76)
  assert(hasPictureInk(await loadImage(encoded),createCanvas(24,24)),'Blank game picture '+key+' (embedded)')
  smallArt[key]='data:image/webp;base64,'+encoded.toString('base64')
}

const app='const collection='+JSON.stringify(collection.map(({book,frames,stops,breaks})=>({book,frames:frames.map(f=>({spots:f.spots})),stops,breaks})))+';\n'+['books.mjs','scene-data.mjs','lessons.mjs','icons.js','picture-ink.mjs','picture-gate.js','cases.js','bookshelf.js','activities.js','coaching.js','app.js'].map(f=>read('src/'+f).replace(/^import .*from '.*tales.mjs'$/gm,'').replace(/^export /gm,'')).join('\n')
const fontLicense=['OFL.txt','Fredoka-OFL.txt'].map(f=>read('assets/fonts/'+f)).join('\n')
const manifest={
  id:'./',start_url:'./bookshelf.html',scope:'./',name:'Pip & Pals',short_name:'Pip & Pals',lang:'en',
  description:'Explore the bookshelf, hear stories and play word games.',
  display:'standalone',theme_color:'#fff9e9',background_color:'#fff9e9',
  icons:[192,512].map(n=>({src:'icon-'+n+'.png',sizes:n+'x'+n,type:'image/png'}))
}
if(existsSync('dist'))rmSync('dist',{recursive:true})
for(const dir of ['art','audio','fonts'])mkdirSync('dist/'+dir,{recursive:true})
for(const n of [192,512])copyFileSync('assets/icon-'+n+'.png','dist/icon-'+n+'.png')
writeFileSync('dist/manifest.webmanifest',JSON.stringify(manifest))
writeFileSync('dist/.nojekyll','')
copyFileSync('assets/preview/One-Little-Light.mp3','dist/One-Little-Light.mp3')
const resources=new Set(['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'])
function asset(offline,path,type,out){
  assert(existsSync(path),path)
  if(offline)return toURI(path,type)
  copyFileSync(path,'dist/'+out)
  resources.add(out)
  return out
}
const instant=new Set(["olive-welcome","picnic0","apple","pip","one","red"])
for(const offline of [true,false]){
  const art=Object.fromEntries(Object.entries(images).map(([k,p])=>[k,asset(offline,p,'image/webp','art/'+k+'.webp')]))
  const audio=Object.fromEntries(Object.entries(clips).map(([k,p])=>[k,asset(offline||instant.has(k)||k.startsWith('sound-'),p,'audio/mpeg','audio/'+k+'.mp3')]))
  const font=name=>asset(offline,'assets/fonts/'+name+'.woff2','font/woff2','fonts/'+name+'.woff2')
  const css=read('src/style.css').replace('__FONT__',font('andika')).replace('__TITLE__',font('fredoka')).replace('__GRAIN__',art.grain).replace('__LEFT__',art.left).replace('__RIGHT__',art.right).replace('__PLANK__',art.plank)
  const payload='const {audio,art,times,lineBytes,cueEnds,subtitles,smallArt}='+JSON.stringify({audio,art,times,lineBytes,cueEnds,subtitles,smallArt:offline?{}:smallArt})+';'
  new Function(payload+'\n'+app)
  const html=read('src/frame.html').replace('__CSS__',()=>css).replace('__ICON__',art.logo).replace('__APP__',()=>app)
   .replace('__MANIFEST__',offline?'':'<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-192.png">')
   .replace('__SW__',offline?'':"if('serviceWorker' in navigator&&window.isSecureContext)navigator.serviceWorker.register('./sw.js').catch(()=>{});")
   +'\n<!-- Font licenses\n'+fontLicense+'\n-->'
  assert(!han.test(html),'Only the optional subtitle data may contain Chinese')
  const output=html.replace('__DATA__',()=>payload)
  writeFileSync(offline?'index.html':'dist/index.html',output)
  console.log(offline?'Offline':'Web',Math.round(Buffer.byteLength(output)/1024)+' KiB')
}
// A direct entry point also works for returning readers with an older cached homepage.
copyFileSync('dist/index.html','dist/bookshelf.html')
copyFileSync('dist/index.html','dist/games.html')
// The optional experiment gallery is kept out of the child-facing UI.
const variants=['paint','echo','tidepool','lanterns','machine']
const contents=ext=>variants.map(key=>read('studio/'+key+'.'+ext)).join('\n')
const gallery=read('studio/index.html')
  .replace('__SKETCH_CSS__',()=>contents('css')).replace('__SKETCH_JS__',()=>contents('js'))
  .replace('__BOOKS__',()=>JSON.stringify(books.slice(0,10).map(({id,title,stamp})=>({id,title,stamp}))))
mkdirSync('dist/studio',{recursive:true})
writeFileSync('dist/studio/index.html',gallery)
resources.add('studio/index.html')
const hash=createHash('sha256').update(read('src/sw.js'))
// Read each resource once. A pack digest protects installation. Individual
// digests let a later retry repair just one file of this exact edition.
mkdirSync('dist/bundles',{recursive:true})
const bundles=[]
let pieces=[],files=[],bytes=0
const digestOf=body=>createHash('sha256').update(body).digest('hex')
function flush(){
  if(!files.length)return
  const body=Buffer.concat(pieces)
  const digest=digestOf(body)
  const path='bundles/'+digest.slice(0,20)+'.bin'
  writeFileSync('dist/'+path,body)
  bundles.push({path,digest,files})
  pieces=[];files=[];bytes=0
}
for(const f of resources){
  if(f==='./')continue
  const data=readFileSync('dist/'+f)
  if(bytes+data.length>1024*1024)flush()
  hash.update(f).update(data)
  files.push([f,data.length,digestOf(data)])
  pieces.push(data)
  bytes+=data.length
}
flush()
const rev=hash.digest('hex').slice(0,12)
writeFileSync('dist/sw.js',read('src/sw.js').replace('__VERSION__',rev).replace('__PACKS__',JSON.stringify(bundles)))
console.log(bundles.length,'offline bundles for',resources.size,'resources')

console.log(clips&&Object.keys(clips).length,'audio files,',Object.keys(images).length,'images. Build',rev)
