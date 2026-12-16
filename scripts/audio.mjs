import {MsEdgeTTS, OUTPUT_FORMAT} from 'msedge-tts'
import {mkdirSync, existsSync, writeFileSync, readFileSync} from 'node:fs'
import {buffer} from 'node:stream/consumers'
import {execFileSync} from 'node:child_process'
import {scripts,books,word} from '../src/books.mjs'
import {coachLines} from '../src/lessons.mjs'
const tts=new MsEdgeTTS({connectionTimeoutMs:14000,synthesisTimeoutMs:15000})
const dir='assets/audio/'
const timings={}
mkdirSync('work',{recursive:true})
mkdirSync(dir,{recursive:true})
async function speak(id, phrase, line) {
  const {audioStream,metadataStream}=tts.toStream(phrase,{rate:line?'-13%':'-12%'})
  const data=[]
  metadataStream.on('data', c=>data.push(...JSON.parse(c.toString()).Metadata))
  metadataStream.on('error',()=>{})
  const raw=await buffer(audioStream)
  const times=data.filter(d=>d.Type==='WordBoundary').map(d=>[d.Data.text.Text,Math.round(d.Data.Offset/10000)+60, Math.round((d.Data.Offset+d.Data.Duration)/10000)+60])
  if(line && times.map(t=>word(t[0])).join('|')!==phrase.split(' ').map(word).join('|')) throw Error('Word mismatch '+JSON.stringify(times))
  if(raw.length<1800)throw Error('Empty audio')
  execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i','pipe:0','-af','areverse,silenceremove=start_periods=1:start_silence=0.14:start_threshold=-55dB,areverse,loudnorm=I=-17:TP=-2:LRA=11','-ar','24000','-codec:a','libmp3lame','-b:a','96k',dir+id+'.mp3'],{input:raw})
  writeFileSync(dir+id+'.json',JSON.stringify({phrase,times}))
}
const lines=new Set(books.flatMap(b=>b.pages.map((p,i)=>b.id+i)))
try{
  const jobs=Object.entries(process.argv.includes('--coach')?coachLines:{...scripts(),...coachLines}).sort(([a],[b])=>Number(lines.has(b))-Number(lines.has(a)))
  for(const [id,phrase] of jobs){
    const meta=dir+id+'.json'
    if(!existsSync(meta)||!existsSync(dir+id+'.mp3')||JSON.parse(readFileSync(meta)).phrase!==phrase){
      for(let n=0;n<4;n++){
        try {
          await tts.setMetadata(id.startsWith('olive-')?'en-US-JennyNeural':'en-US-AvaNeural',OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3,{wordBoundaryEnabled:true})
          await speak(id,phrase,lines.has(id))
          console.log(id,phrase)
          break
        }catch(e){ console.error(id,e.message);tts.close();if(n===3)throw e;await new Promise(r=>setTimeout(r,1200)) }
      }
    }
    if(lines.has(id))timings[id]=JSON.parse(readFileSync(meta)).times.map(t=>t.slice(1))
  }
  if(!process.argv.includes('--coach'))writeFileSync(dir+'timings.json',JSON.stringify(timings,null,2))
}finally{ tts.close() }
