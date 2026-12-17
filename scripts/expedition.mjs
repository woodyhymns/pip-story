import {GlobalFonts} from '@napi-rs/canvas'
import {characters} from './characters.mjs'
import {collection} from '../src/tales.mjs'
import assert from 'node:assert/strict'

// The same centred spread is expanded above and below for portrait. The stage
// geometry lives with the text, so changing a drawing also moves its tap target.
export function drawCollection(tools){
 const {group:G,shape:P,oval:O,dot:D,line:L,shadow,tint:T,ctx,cast,cloud,daisy,r,pick,halo,spark,leaf,stem,start,finish,seed}=tools
 const newArt=characters(tools)
 const figures={...cast,...newArt}
 const cream='#fff6d7',blue='#243962',gold='#ffda50',ink='#3d2540'
 for(const f of ['lilita-one','chewy','bree-serif'])assert(GlobalFonts.registerFromPath('node_modules/@fontsource/'+f+'/files/'+f+'-latin-400-normal.woff2',f))
 const palettes=[
  ['#192661','#216296',cream,gold,'#123758'],['#ec6136','#ffac45','#46244b',cream,'#bd302e'],['#22685d','#5bbe83',cream,'#fee164','#265442'],['#5cc4e6','#d5f4ed','#153e74','#9d2938','#ffffff'],
  ['#59284b','#b63e64',cream,gold,'#60233f'],['#353268','#7c5896',cream,gold,'#372850'],['#e79a39','#f4cf59','#253755','#8b2e27','#408172'],['#0f7482','#32bdb4',cream,gold,'#154a70'],
  ['#e84543','#f99046',cream,'#46254a','#518147'],['#1863a5','#26b5cd',cream,'#ffdc52','#113e69'],['#0c446c','#46b3bd',cream,'#ffcf46','#115378'],['#383772','#866ac1',cream,'#ffdc65','#392655'],
  ['#143957','#347c95',cream,'#ffcc4b','#153853'],['#ffcb41','#fb8a36','#402b4b','#91301d','#9e3421'],['#9f3058','#df6355',cream,'#ffdc53','#68364d'],['#fabc38','#fff0ac','#933247','#372843','#d97649'],
  ['#4f2978','#a964b3',cream,'#ffdb64','#49315f'],['#83dded','#ebfbfd','#174468','#af3642','#31a3c1'],['#a52d34','#f98d36',cream,'#ffdc53','#892936'],['#1b785f','#9ec655',cream,'#ffdc63','#225344']
 ]
 function rect(x,y,w,h,c){const q=ctx();q.fillStyle=c;q.fillRect(x,y,w,h)}
 function fill(a,b){rect(-12,-182,1224,891,T(0,-133,20,525,a,b))}
 function wash(y,h,c){
   P('M-30 '+y+'q256 '+(-h)+' 611 0t651 -4V700H-30Z',c)
 }
 function stars(c,n=50){for(let j=0;j<n;j++){const x=r(0,1200),y=r(-170,426);if(j%7===0)G(x,y,r(.3,.8),5,()=>spark(0,0,1));else D(x,y,r(1,4),c)}}
 function corner(y,colors){
   for(const side of [-1,1])G(side<0?1210:-10,y,side,0,()=>{
     for(let j=0;j<5;j++)leaf(19+j*34,6+j*17,r(.44,.98),r(-74,-13),colors)
     daisy(91,-36,.68,-16,pick([cream,'#ff8451',gold]),114)
   },1)
 }
 function waves(y,a,b){
   for(let j=0;j<7;j++){
    let path='M-20 '+(y+j*68)
    for(let i=0;i<7;i++)path+='q44 -32 90 0t90 0'
    P(path+'V700H-20Z',j%2?a:b)
    for(let i=0;i<10;i++)L('M'+r(19,1137)+' '+(y+j*68+r(24,65))+'q18 -9 46 0','#ffffff66',4)
   }
 }
 function stack(x,y,w){
   rect(x-12,y-173,w+26,203,'#39264677')
   for(let t=x;t<x+w;){
    const bw=r(15,36),bh=r(69,143)
    rect(t,y-bh,bw,bh,pick(['#e47244','#497b81','#cb4a41','#809646','#ffd45c','#77384c']))
    rect(t,y-bh+15,bw,6,'#ffefd08f');rect(t,y-18,bw,4,'#fff4d054')
    t+=bw+2
   }
   rect(x-15,y,w+34,23,'#77424b');rect(x-15,y,w+34,7,'#b56448')
 }
 function background(place,i,port,id){
  const bottom=port?636:497
  if(['garden','valley','pond','dawn','snow'].includes(place)){
    const frost=place==='snow'
    fill(place==='dawn'?'#ff986c':frost?'#75b5d4':'#7ccee0',frost?'#edfaff':'#fff7c9')
    cloud(143+i*13,45,.9);cloud(995-i*9,94,.72)
    if(port)cloud(586,-78,1.17)
    for(const x of [-44,65,191,888,1035,1160,1283]){
     const y=r(145,316)
     if(place==='valley'||frost){
       P('M'+(x-256)+' 362L'+x+' '+(y-197)+'l235 498Z',pick(['#8399b8','#7497af','#5e87a1']))
       P('M'+x+' '+(y-197)+'l57 122l-52 -27l-63 23Z',cream)
     }else{
       rect(x-11,y,21,171,'#b57439')
       O(x,y,86,124,pick(['#66ac69','#48886e','#aacc67']))
     }
    }
    wash(269,113,frost?'#d8edf9':'#88bd61');wash(345,-72,frost?'#f8fffc':'#c3d754')
    if(place==='pond')waves(275,'#56b7bf','#72ccca')
    if(frost){
     for(let j=0;j<110;j++)D(r(0,1200),r(-128,451),r(1,6),'#ffffffa8')
     for(let x of [72,1110]){rect(x-9,227,18,249,'#733e42');for(let j=0;j<3;j++)P('M'+x+' '+(192-j*82)+'l-138 199h276Z',['#266472','#317d7f','#4a9397'][j])}
     wash(bottom-25,34,'#c5e5f1')
    }else{
     for(let j=0;j<28;j++)O(r(0,1203),r(399,bottom+49),r(3,9),r(1,4),'#fcf6b7',-12)
     corner(bottom-50,['#93c946','#448759','#1c6949'])
    }
  }else if(['night','town'].includes(place)){
    fill('#182957',id==='parcelrun'?'#dc846c':'#6464a1');stars('#fff7c9')
    if(place==='town'){
     for(let x=-20;x<1200;x+=105){
      const y=r(131,320);rect(x,y,102,390,pick(['#393a6c','#494577','#353964']))
      P('M'+x+' '+y+'l48 -52l58 52Z','#2c375f')
      for(let j=0;j<8;j++)for(let k=0;k<3;k++)if(r()>.48)rect(x+11+k*31,y+16+j*32,14,19,'#ffe49b91')
     }
     if(id==='chime'&&[0,1,2,3,5,6,7].includes(i)){
      rect(-10,-172,1220,710,'#3c285ba9')
      for(const x of [40,1065]){rect(x,-170,95,700,'#69354a');rect(x+30,-170,20,700,'#b06352')}
     }
    }else{
     for(let j=0;j<17;j++){
      const x=j*79,y=r(197,300)-(Math.abs(j-8)*17)
      rect(x,y,17,320,'#152b51')
      O(x,y,73,r(75,142),'#204662')
     }
    }
    wash(315,46,'#245273');wash(407,-28,'#193958')
    for(let j=0;j<42;j++)D(r(14,1192),r(352,bottom),r(1,4),'#ffe570a8')
    if(place==='night')corner(bottom-21,['#497b94','#396589','#233762'])
  }else if(['under','sea','dock','storm'].includes(place)){
    const deep=place==='under',rain=place==='storm'
    fill(deep?'#33c3c1':rain?'#253759':'#68c8de',deep?'#0b496f':rain?'#8299a8':'#ffe5bb')
    if(deep){
      for(let j=0;j<5;j++)P('M'+(j*302)+' -172l-286 743l197 96l173 -839Z','#d6f5db17')
      for(let j=0;j<31;j++)G(r(1,1200),r(-160,479),r(.034,.147),r(-14,15),cast.bubble)
      wash(392,38,'#317991');wash(bottom-21,27,'#e3be78')
      for(const x of [74,1108]){G(x,bottom-130,1.14,0,cast.plant);G(x+36,bottom-69,.93,8,cast.coral)}
    }else{
      cloud(76,71,.85,rain?'#8a90ad':cream);cloud(1035,96,1.2,rain?'#6b82a1':cream)
      waves(307,rain?'#284b70':'#129ca8',rain?'#216583':'#38b8bb')
      if(place==='dock')for(let j=0;j<7;j++){rect(j*186-48,328,174,173,'#ad6240');rect(j*186-48,338,174,14,'#d09056')}
      if(rain)for(let j=0;j<87;j++)L('M'+r(0,1279)+' '+r(-171,560)+'l-14 29','#ccedff7d',3)
    }
  }else if(place==='tent'){
   fill('#695078','#d78953')
   P('M600 -202L-80 461L1230 455Z',T(200,0,784,443,'#ebb466','#ffe3a0'))
   for(let x of [7,214,981,1200])L('M600 -215L'+x+' 396','#93495580',9)
   halo(379,284,378,'#ffeb82a5')
   wash(400,-11,'#995164');wash(470,24,'#553653')
  }else if(place==='tunnel'){
   fill('#382446','#694257')
   for(let i=0;i<5;i++)L('M'+(98+i*33)+' 427v-132a'+(494-i*33)+' 366 0 0 1 '+(988-i*66)+' 0v157',i%2?'#a45a48':'#62344b',21)
   wash(364,11,'#976344');for(let y of [402,452])rect(0,y,1200,9,'#47344a')
  }else{
   const kitchen=place==='kitchen',room=place==='room'
   fill(kitchen?'#f6b883':room?'#44305e':'#d68862',kitchen?'#ffedbb':room?'#b36b7b':'#ffe3a6')
   for(let i=0;i<32;i++)rect(i*41,-166,10,633,'#fff7d427')
   if(kitchen){
    for(let x of [-75,1015]){rect(x,157,249,21,'#9c563b');for(let j=0;j<3;j++)G(x+47+72*j,114,.29,0,figures.pot)}
    if(id==='sneeze')for(let j=0;j<18;j++)P('M'+j*74+' -12l39 76l28 -76Z',pick([gold,'#ee6741','#138677']))
   }else{
    for(let x of [-12,972])for(let y of [116,292])stack(x,y,217)
    if(room)stars('#ffe4a655',22)
   }
   rect(0,341,1200,342,kitchen?'#d78f56':'#89524d')
   for(let j=0;j<8;j++)rect(0,341+j*46,1200,4,'#7b36263b')
   O(600,403,452,64,room?'#d05d62':'#f7c47d')
   O(600,402,424,50,kitchen?'#fff1ce':'#cf7651')
  }
 }
 function draw(item,x,y,s=1,a=0,sign=1){
  assert(figures[item],'missing cutout '+item)
  G(x,y,sign*s,a,()=>shadow(3,figures[item]),s)
 }
 function cover(entry,k){
  const [a,b,c,d,e]=palettes[k]
  const [first,last]=entry.cover,[hero,prop]=entry.cast
  rect(-1,-1,464,592,T(0,0,180,588,a,b))
  for(let j=0;j<58;j++)D(r(0,466),r(0,590),r(1,4),'#ffefab63')
  for(let j=0;j<12;j++)spark(r(0,455),r(207,535),r(.26,.75))
  P('M-3 489Q100 410 288 493T465 445V590H-4Z',e)
  for(let j=0;j<48;j++)O(r(4,454),r(521,588),r(1,9),3,'#ffedb542',-21)
  const large=['whale','dragon','plane','pie','book','train','octopus','fox'].includes(hero)
  const flip=[2,5,11,15].includes(k)
  const x=flip?273:177,xx=flip?108:346
  if([0,3,6,11,14,17].includes(k)){
   halo(xx,276,120)
   draw(prop,xx,291,.64,13)
   draw(hero,x,401,large?1.15:1.23,-7)
  }else{
   draw(entry.book.id==='lens'?'ladybug':hero,x,370,large?1.03:1.18,flip?6:-7)
   draw(prop,xx,442,.69,14)
   if(entry.book.id==='crumb')draw('hatch',165,355,.48,-6)
  }
  function title(t,y,w,z,fill,font,tilt){
   G(233,y,1,tilt,()=>{
    const q=ctx()
    q.font=z+'px "'+font+'"';q.textAlign='center';q.textBaseline='middle'
    q.scale(Math.min(1,w/q.measureText(t).width),1)
    q.fillStyle='#4a203746';q.fillText(t,1,5)
    q.fillStyle=fill;q.fillText(t,0,0)
   })
  }
  title(first,85,392,first.length<6?96:80,c,['bree-serif','chewy','lilita-one'][k%3],k%2?-4:2)
  title(last,172,402,last.length<7?101:83,d,k%3?'chewy':'lilita-one',k%2?1:-5)
 }
 const need=new Set(collection.filter(e=>!e.book.caseNo).flatMap(({book:b,stops,cast})=>[...b.words,...b.question.slice(1),...stops.flatMap(s=>s[2]?[s[2][0],s[3][0]]:[]),...cast]))
 for(const name of need){
  assert(figures[name],'missing item '+name)
  if(!newArt[name])continue
  seed(956);start(334,334,1);draw(name,167,171,.95)
  finish(name,83)
 }
 for(const [k,entry] of collection.entries()){
  if(entry.book.caseNo)continue
  if(process.env.ONLY&&!process.env.ONLY.split(',').includes(entry.book.id))continue
  seed(1042*k+132);start(460,588,1);cover(entry,k);finish('cover-'+entry.book.id,84)
  if(process.argv.includes('only-covers'))continue
  for(const [i,frame] of entry.frames.entries())for(const portrait of [false,true]){
    seed(k*139+1977)
    if(portrait){start(980,810,.8);ctx().translate(-110,150)}else start(1200,520,1)
    background(frame.place,i,portrait,entry.book.id)
    for(const [j,[item,x,y,s,a]] of frame.art.entries()){
      if(!['drop','moon','cloud','rain','waves','wing','glitter','feather','flag','lamp','shadeleaf','shadebird','jaws','shadow'].includes(item)&&y>210&&s>.62)
       O(x,Math.min(468,y+s*116),s*96,s*12,'#40224027')
      const turn=['fox','whale','snail','penguin','dragon','bear','bird','frog','mouse','rabbit','mia','lion','robot'].includes(item)&&x>650

      const id=entry.book.id
      if(item==='window'&&['chime','flight'].includes(id)){
        G(x,y,s,0,()=>{
          rect(-150,-116,300,228,'#324472')
          for(let j=0;j<10;j++)spark(r(-135,135),r(-103,102),.34)
          if(i===0||i===2)cloud(-44,-22,.55,'#7181a2')
          L('M-145 -115H145V114H-145Z M0 -112V111M-167 115H166','#ad6644',18)
          L('M-98 -72L-123 -22M78 -65L28 26M101 -44L64 13','#e7fcff95',7)
        })
      }else if(id==='chime'&&item==='clock'){
        G(x,y,s,0,()=>{
          D(0,0,118,'#8a432d');D(0,0,102,gold);D(0,0,92,cream)
          for(let k=0;k<12;k++)G(0,0,1,30*k,()=>L('M0 -66V-79',ink,6))
          L('M0 0V-62',ink,11);D(0,0,10,'#ee3d27')
        })
      }else if(id==='hatch'&&item==='snow'){
        for(let j=0;j<20;j++)D(r(217,932),r(-45,221),r(4,9),'#ffffffcc')
      }else if(id==='redline'&&item==='book'){
        for(let j=0;j<2;j++)G(x,y-33*j,1,0,()=>{
          rect(-273,-15,546,37,j?'#347875':'#bf3539');rect(-264,-9,524,23,cream)
        })
      }else if(id==='parcelrun'&&item==='parcel'){
        G(x,y,s,a,()=>{
          P('M-113 -95L116 -99L127 96L-120 101Z','#d78943')
          P('M-110 -95L99 -98L109 58L-119 63Z','#ffd282')
          L('M-118 -39L110 -47M-52 -94L-47 94','#c3402e',14)
          rect(-22,-35,112,86,cream)
          draw('redDoor',34,6,.28);draw('wing',35,4,.16)
        })
      }else if(id==='boots'&&item==='snow'){
        O(x,y+29,183,65,'#e9f9ff');O(x-39,y+16,93,68,'#e9f9ff')
      }else if(id==='magnet'&&item==='button'){
        D(x,y,58,'#c8832b');D(x,y,51,gold);D(x,y,42,'#ddb440')
        for(let dy of [-11,11])for(let dx of [-11,11])D(x+dx,y+dy,7,ink)
      }else if(id==='parcelrun'&&item==='egg'){
        O(x,y,92,104,'#8bcc58');O(x,y-51,73,70,'#8bcc58');D(x-56,y+13,13,'#58a546')
      }else if(id==='float'&&item==='flower'){
        for(let n=-3;n<=3;n++)O(x+n*32,y-36+Math.abs(n)*6,30,79,'#ffb2b6',n*20)
        O(x,y+37,132,19,'#489848')
      }else draw(item,x,y,s,a,turn?-1:1)
    }
    if(entry.book.id==='chime'&&i===3)L('M375 220Q446 321 531 331T718 334','#d0433a',8)
    if(entry.book.id==='whistle'&&i===2)L('M645 290L739 300L846 290','#f08033',6)
    if(entry.book.id==='redline'&&i===1)G(768,303,1,-12,()=>{rect(-79,-59,122,114,gold);const q=ctx();q.font='30px chewy';q.fillStyle=blue;q.fillText('Under',-57,-7);q.fillText('the rug',-62,24)})
    if(entry.book.id==='flight'&&i===5)P('M570 138L416 400H814L615 150Z','#fffbb146')
    if(entry.book.id==='trail'&&i===2)L('M102 414Q470 369 620 408T884 268','#fff5cc',7)
    if(entry.book.id==='flight'&&i===6)G(592,314,.92,5,()=>{const q=ctx();q.font='22px chewy';q.fillStyle=blue;q.fillText('Good night!',-74,-2)})
    finish((portrait?'small-':'')+entry.book.id+i,portrait?69:71)
  }
  console.log(entry.book.id,'cover, spreads and stickers ready')
 }
}
