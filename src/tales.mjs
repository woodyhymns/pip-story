// One manuscript per section. This compiler only runs in Node. The web build
// serializes English content and geometry here, subtitles in a separate table.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
export const collection=[],translations={}
const plain=t=>t.toLowerCase().replace(/[^a-z]/g,'')
const names={fragments:'star',detective:'fox',foxrun:'fox',barefox:'fox',listen:'fox',skyStar:'star',reflection:'star',torn:'ribbon',crate:'box',lantern:'star',bells:'bell',wind:'wind',ferry:'boat',redboat:'flag',blueboat:'flag',scout:'mouse',captain:'bear',guard:'rabbit',mist:'fog',ears:'ears',sister:'mouse',dad:'mouse',cottages:'window',cap:'hat',signal:'window',code:'rings',hatch:'door',roundrock:'rock',clayboat:'boat',shadebird:'bird',shadeleaf:'leaf',redDoor:'door',darklamp:'lamp',towerlight:'lamp',starsocks:'sock',ladybug:'bug',trail:'line',gold:'sun',glitter:'moon',yes:'yes',buttons:'button',socks:'sock',jaws:'teeth',waves:'sound',puff:'sneeze'}
const places=['square','lane','river','pier','station','carriage','fog','tunnel','mistbay','close','party','kitchen','garden','under','dawn','tunnel']
const defaults={
  1:[[600,262,1.42]],
  2:[[394,265,1.04],[802,265,1.02]],
  3:[[344,282,.82],[600,216,.89],[859,301,.78]]
}
function scene(spec,home){
 const args=spec.split(' ')
 const clue=args.find(s=>s.startsWith('+'))?.slice(1).split(':')[0]
 const place=places.includes(args[0])?args.shift():home
 const art=args.map((part,i)=>{
   const [item,loc]=part.replace(/^\+/,'').split(':')
   const [x,y,s,a=0]=loc?loc.split(',').map(Number):defaults[args.length][i]
   assert(x>200&&x<1000&&y>24&&y<479&&s>0,part)
   return [item,x,y,s,a]
 })
 // Select disjoint touch regions, prioritising the objects nearest the reader.
 const spots=[]
 for(const [item,x,y,s] of [...art].reverse().sort((a,b)=>Number(b[0]===clue)-Number(a[0]===clue))){
   const label=names[item]||item
   const size=Math.max(92,Math.min(214,176*s))
   if(spots.some(([name,u,v,w])=>name===label||Math.max(Math.abs(x-u),Math.abs(y-v))<(size+w)/2+8))continue
   spots.push([label,x,y,size,size,...(spots.length<2&&y>114?[50,54]:[])])
 }
 return {place,art,spots,clue:clue&&(names[clue]||clue)}
}
const clues=[
 ['The ribbon tore.','That gap repeats.','A chipped wheel fits!'],
 ['The water made a copy.','The blue boat has a net.','The ribbon matches!'],
 ['The first box jingled.','The second box went boom.','A breath moved the feather!'],
 ['One tap came back.','Nobody here sneezed!','The little bell has a partner.'],
 ['Two short, one long.','A hat can hide the light.','The middle window answered!']
]
let caseNumber=0
for(const file of ['mysteries','discovery','adventure','giggles','detective']){
 const text=readFileSync(new URL('./tales/'+file+'.txt',import.meta.url),'utf8')
 for(const manuscript of text.trim().split(/\n\s*\n/)){
  const [header,...lines]=manuscript.split('\n')
  const [tag,cover,genre,place,lexicon,phonics,cast,sequence]=header.split('|')
  assert(cover.split('/').length===2&&cast.split(' ').length===2,header)
  const id=tag.slice(1),words=lexicon.split(' '),targets=words.slice(0,3),sounds=phonics.split(' ')
  const pages=[],frames=[],stops=[],breaks=[]
  assert(/^[a-z]+$/.test(id)&&!collection.find(b=>b.id===id))
  const [recall,answers,reminder,talk]=lines.pop().slice(1).split('|')
  for(const line of lines){
    const [en,zh,prompt,spec,...more]=line.split('|')
    if(en.startsWith('?')){
      const at=Number(en.slice(1))-1
      const [q,...parts]=line.slice(line.indexOf('|')+1).split('|')
      const groups=parts.pop().split('/')
      const split=groups.slice(0,-1).map((_,i)=>groups.slice(0,i+1).join(' ').split(' ').length)
      assert(groups.length>=2&&groups.every(g=>g.trim()===g)&&[0,4].includes(parts.length))
      stops.push([at,q,parts.length?[parts[0],parts[1]]:null,parts.length?[parts[2],parts[3]]:null,groups.join(' ')])
      breaks.push([id+at,split])
      continue
    }
    assert(!more.length&&zh&&prompt&&spec&&!translations[en],line)
    const pic=scene(spec,place)
    const tokens=en.split(' ').map(plain)
    const key=[...targets,...pic.spots.map(s=>s[0]),...words,...sounds,...tokens.filter(t=>t.length>3)].find(t=>tokens.includes(t))
    assert(key&&tokens.every(Boolean)&&pic.spots.length,line)
    pages.push([en,key,prompt])
    frames.push(pic)
    translations[en]=zh
  }
  const order=sequence.split(' ').map(n=>+n-1)
  const question=[recall,...answers.split(' ')]
  const serial=file==='detective'
  const extra={}
  if(serial){
    const notes=frames.flatMap((f,page)=>f.clue?[{page,key:f.clue}]:[])
    assert.equal(notes.length,3,id+' clues')
    extra.caseNo=++caseNumber
    extra.clues=notes.map((note,i)=>({...note,line:clues[caseNumber-1][i]}))
    for(const note of notes)assert(frames[note.page].spots.some(s=>s[0]===note.key))
  }
  assert(pages.length===(serial?12:8)&&stops.length===(serial?3:2)&&order.length===3&&question.length===4&&reminder&&talk,id)
  assert(new Set(words).size===6&&new Set(sounds).size===3&&new Set(question.slice(1)).size===3,id)
  for(const target of targets)assert(pages.filter(([t])=>t.split(' ').map(plain).includes(target)).length>=2,id+' repeat '+target)
  collection.push({book:{id,...extra,title:cover.replace('/',' '),genre,theme:({Mysteries:'town',Discovery:'sky',Adventure:'lagoon',Giggles:'clover'})[genre],
    long:true,pages,words,targets,sounds,question,reminder,talk,stamp:cast.split(' ')[0],order},frames,stops,breaks,cast:cast.split(' '),cover:cover.split('/'),place})
 }
}
