import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {books,prompts,word} from '../src/books.mjs'
import {coachLines} from '../src/lessons.mjs'
import assert from 'node:assert/strict'
const story=books.flatMap(b=>b.pages.map(([text],i)=>[b.id+i,text]))
const info=JSON.parse(fs.readFileSync('assets/audio/timings.json'))
const audio={},max=[],start=[],end=[],cut=[]
for(const [id,text] of [...story,...Object.entries({...prompts,...coachLines})]){
  const src='assets/audio/'+id
  const m=JSON.parse(fs.readFileSync(src+'.json'))
  assert.equal(m.phrase,text,id)
  const raw=execFileSync('ffmpeg',['-v','error','-i',src+'.mp3','-ar','24000','-ac','1','-f','s16le','pipe:1'],{maxBuffer:4000000})
  const samples=new Int16Array(raw.buffer,raw.byteOffset,raw.length/2)
  let peak=0,head=0,tail=0
  for(const f of samples)peak=Math.max(peak,Math.abs(f))
  assert(peak>1700&&peak<32767,id+' peak '+peak)
  while(head<samples.length&&Math.abs(samples[head])<130)head++
  while(tail<samples.length&&Math.abs(samples[samples.length-tail-1])<130)tail++
  start.push(Math.floor(head/24));end.push(Math.floor(tail/24));max.push(peak)
  if(head<24*12||tail<24*12)cut.push(id)
  if(info[id]){
    assert.deepEqual(m.times.map(t=>word(t[0])),text.split(' ').map(word),id)
    assert.deepEqual(m.times.map(t=>t.slice(1)),info[id],id)
    assert(info[id].at(-1)[1]<=samples.length/24+10,id)
    audio[id]=raw
  }
}
const a=fs.readFileSync('src/app.js','utf8')
const waits=JSON.parse(a.match(/night:(\[[0-9,]+\])/)[1])
const preview=Buffer.concat(waits.flatMap((pause,i)=>[audio['night'+i],Buffer.alloc(48*(i===7?150:pause))]))
execFileSync('ffmpeg',['-y','-v','error','-ar','24000','-ac','1','-f','s16le','-i','pipe:0','-codec:a','libmp3lame','-b:a','96k','-metadata','title=One Little Light','-metadata','artist=Pip & Pals','assets/preview/One-Little-Light.mp3'],{input:preview})
console.log({files:max.length,minPeak:Math.min(...max),peak:Math.max(...max),minHead:Math.min(...start),minTail:Math.min(...end),cut,seconds:preview.length/48000})
