import {MsEdgeTTS, OUTPUT_FORMAT} from 'msedge-tts'
import {mkdirSync,existsSync,writeFileSync,readFileSync} from 'node:fs'
import {buffer} from 'node:stream/consumers'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {scripts,books,word,prompts} from '../src/books.mjs'
import {coachLines} from '../src/lessons.mjs'
import {direction,expression} from './reading.mjs'

const dir='assets/audio/'
const profiles={...prompts,...coachLines}
const hash=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0,16)
const cache='work/recordings/'
for(const path of [dir,cache])mkdirSync(path,{recursive:true})
const json=f=>JSON.parse(readFileSync(f,'utf8'))
const sampleRate=24000
const pcm=['-f','s16le','-ar',String(sampleRate),'-ac','1']
const ff=(input,args)=>execFileSync('ffmpeg',['-v','error','-y',...args],{input,maxBuffer:20000000})

async function record({text,speaker,rate,pitch}){
  const key=cache+hash({text,speaker,rate,pitch})
  if(existsSync(key+'.json')&&existsSync(key+'.mp3'))return {raw:readFileSync(key+'.mp3'),times:json(key+'.json')}
  for(let attempt=0;attempt<4;attempt++){
    const tts=new MsEdgeTTS({connectionTimeoutMs:18000,synthesisTimeoutMs:40000})
    try{
      await tts.setMetadata('en-US-'+speaker+'Neural',OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3,{wordBoundaryEnabled:true})
      const {audioStream,metadataStream}=tts.toStream(text,{rate,pitch})
      const data=[]
      metadataStream.on('data',c=>data.push(...JSON.parse(c.toString()).Metadata))
      metadataStream.on('error',()=>{})
      const raw=await buffer(audioStream)
      const times=data.filter(d=>d.Type==='WordBoundary'&&word(d.Data.text.Text)).map(({Data:d})=>[
        d.text.Text,Math.round(d.Offset/10000)+60,Math.round((d.Offset+d.Duration)/10000)+60
      ])
      assert(raw.length>1400&&times.length,'Incomplete audio')
      writeFileSync(key+'.mp3',raw)
      writeFileSync(key+'.json',JSON.stringify(times))
      return {raw,times}
    }catch(err){
      if(attempt===3)throw err
      await new Promise(resolve=>setTimeout(resolve,(attempt+1)*1100))
    }finally{tts.close()}
  }
}
const current=(id,phrase,signature)=>existsSync(dir+id+'.mp3')&&existsSync(dir+id+'.json')&&
  json(dir+id+'.json').phrase===phrase&&(!signature||json(dir+id+'.json').take===signature)
const store=(id,meta)=>writeFileSync(dir+id+'.json',JSON.stringify(meta))
const encode=['-ar','24000','-codec:a','libmp3lame','-b:a','96k']
const level='loudnorm=I=-17:TP=-2:LRA=12'
const stamp=spec=>({speaker:spec.speaker,take:hash(spec)})

async function single(id,phrase){
  const spec={text:phrase,...(profiles[id]?expression(id):{speaker:'Ava',rate:'-12%',pitch:'+0Hz'})}
  if(current(id,phrase,profiles[id]?hash(spec):null))return
  const {raw,times}=await record(spec)
  const tail='areverse,silenceremove=start_periods=1:start_silence=0.12:start_threshold=-55dB,areverse'
  ff(raw,['-i','pipe:0','-af',tail+','+level,...encode,dir+id+'.mp3'])
  store(id,{phrase,times,...stamp(spec)})
  console.log('Recorded',id)
}
// The narrator reads the whole book in context. Look for a real breath between
// pages, retaining a little of the room tone on either side of each phrase.
function quietGap(samples,from,to){
  const width=5
  let start=null,best=null
  for(let t=from;t+width<=to;t+=width){
    let sum=0
    for(let k=t*24;k<(t+width)*24;k++)sum+=samples[k]**2
    if(sum/(24*width)<42**2){
      start??=t
      if(!best||t+width-start>best[1]-best[0])best=[start,t+width]
    }else start=null
  }
  assert(best&&best[1]-best[0]>54,'No quiet page break at '+from+' ms')
  return best
}
async function readBook(b){
  const spec=direction(b)
  if(b.pages.every(([phrase],i)=>current(b.id+i,phrase,hash(spec))))return
  const {raw,times}=await record(spec)
  const tokens=b.pages.flatMap(([phrase])=>phrase.split(' '))
  assert.deepEqual(times.map(t=>word(t[0])),tokens.map(word),'Narration changed a word in '+b.id)
  const bytes=ff(raw,['-i','pipe:0','-af',level,...pcm,'pipe:1'])
  const samples=new Int16Array(bytes.buffer,bytes.byteOffset,bytes.length/2)
  const ms=Math.floor(samples.length/24)
  const spans=[]
  let idx=0
  for(const [phrase] of b.pages){
    const count=phrase.split(' ').length
    spans.push(times.slice(idx,idx+count))
    idx+=count
  }
  const edges=spans.slice(1).map((span,i)=>quietGap(samples,spans[i].at(-1)[2]-35,Math.min(ms,span[0][1]+90)))
  for(let i=0;i<spans.length;i++){
    const prev=edges[i-1],next=edges[i],span=spans[i]
    const start=prev?Math.min(Math.floor((prev[0]+prev[1])/2),span[0][1]-40):0
    const end=next?Math.min(Math.floor((next[0]+next[1])/2),next[0]+155):ms
    const id=b.id+i,phrase=b.pages[i][0]
    assert(end>span.at(-1)[2]-70&&start>=0&&span[0][1]>=start,id+' invalid cut')
    const local=span.map(([label,s,e])=>[label,s-start,e-start])
    ff(bytes.subarray(start*48,end*48),[...pcm,'-i','pipe:0','-af','afade=t=in:d=0.006,areverse,afade=t=in:d=0.008,areverse',...encode,dir+id+'.mp3'])
    store(id,{phrase,times:local,...stamp(spec)})
  }
  console.log('Read',b.id,spans.length,'pages in one take')
}

const lines=new Set(books.flatMap(b=>b.pages.map((_,i)=>b.id+i)))
const args=process.argv.slice(2)
if(!args.includes('--extras')&&!args.includes('--coach')){
  for(const book of books)await readBook(book)
  const timings=Object.fromEntries([...lines].map(id=>[id,json(dir+id+'.json').times.map(t=>t.slice(1))]))
  writeFileSync(dir+'timings.json',JSON.stringify(timings,null,2))
}
if(!args.includes('--stories')){
  const jobs=Object.entries(args.includes('--coach')?coachLines:{...scripts(),...coachLines}).filter(([id])=>!lines.has(id))
  async function worker(){
    while(jobs.length)await single(...jobs.shift())
  }
  await Promise.all([worker(),worker()])
}
