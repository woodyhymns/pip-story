// Detective Fox, The Midnight Picnic. Paper figures and scenery share the
// book's 1200 by 520 coordinate system with the clue buttons.
import {GlobalFonts} from '@napi-rs/canvas'
import {collection} from '../src/tales.mjs'
import {characters} from './characters.mjs'
import assert from 'node:assert/strict'

export function caseArt(t){
 const {group:g,shape:p,dot:d,oval:o,line:l,tint:mix,ctx,cast,eye,cloud,shadow,halo,spark,inside,daub,seed,start,finish,r,pick}=t
 const friends=characters(t)
 const navy='#172842',gold='#ffc33c',white='#fff8d9',red='#e84935',black='#322535',aqua='#48bdba',ink='#3a2934'
 for(const font of ['lilita-one','chewy','bree-serif'])assert(GlobalFonts.registerFromPath('node_modules/@fontsource/'+font+'/files/'+font+'-latin-400-normal.woff2',font))
 function box(x,y,w,h,c,rad=0){const q=ctx();q.fillStyle=c;q.beginPath();q.roundRect(x,y,w,h,rad);q.fill()}
 function bar(x,y,u,v,c,w=5){l('M'+x+' '+y+'L'+u+' '+v,c,w)}
 const both=fn=>{for(const side of [-1,1])fn(side)}
 const sky=(a,b)=>mix(0,-78,12,423,a,b)
 function plaid(shape,x,y,w,h){
  inside(shape,()=>{
   for(let j=x;j<x+w;j+=24)bar(j,y,j,y+h,'#6d32284f',8)
   for(let j=y;j<y+h;j+=19)bar(x,j,x+w,j,'#ffe9b54e',4)
  })
 }
 function cap(){
  p('M-127 27Q-86 4 -75 -14L62 -18L135 48Q45 61 -63 49Z','#78362a')
  const z=p('M-105 19Q-99 -86 -9 -79Q65 -80 92 17Z',mix(0,-90,6,20,'#ffbf47','#b0552c'))
  plaid(z,-112,-89,211,120)
  o(-9,-78,13,9,'#76362d');p('M-17 16Q76 -4 136 25Q91 60 -17 16Z','#d78a3e')
  l('M-91 10Q-30 -83 -9 -74Q24 -51 31 5','#6e3f2c',3)
 }
 function glass(){
  bar(44,47,121,130,black,33);bar(68,77,120,129,'#d87a36',21)
  d(-17,-20,95,'#b2f3fb5c')
  l('M-17 -114a94 94 0 1 0 1 0',ink,17);l('M-17 -115a95 95 0 1 0 1 0',gold,9)
  l('M-90 -41Q-75 -88 -34 -92',white,11)
  o(37,17,6,17,'#e9fffcc4',34)
 }
 function fox(variant='fox'){
  if(variant==='barefox')return friends.fox()
  const moving=variant==='foxrun',looking=variant==='detective'
  g(0,7,1,moving?8:0,()=>{
   friends.fox()
   if(moving){bar(-31,89,-106,121,black,24);bar(33,89,85,117,black,26)}
   const coat=p('M-42 25Q-77 29 -88 92Q-3 128 83 92L58 19Z','#16777a')
   daub(coat,-84,17,166,82,29)
   p('M-53 26L3 102L-42 58L-33 49L-68 45Z','#4cc4b3')
   p('M61 24L6 102L47 52L33 43L70 37Z','#61c9ae')
   d(8,70,6,gold);d(8,91,6,gold)
   l('M-53 35Q3 58 57 26',red,14)
   p('M-45 27Q-75 44 -118 22L-103 44L-126 51Q-82 68 -46 42Z',red)
   g(-6,-112,.82,variant==='listen'?-19:-6,cap)
   if(looking){
    bar(66,59,95,24,'#d95122',24);d(91,22,16,ink)
    g(71,-38,.53,17,glass)
   }else{
    g(53,66,.35,-21,glass)
    o(38,72,19,12,ink,12)
   }
  })
 }
 function star(){
  halo(0,1,194,'#ffd942bf')
  const z=p('M-17 -109Q0 -147 16 -108L49 -45L123 -37Q149 -29 123 -7L67 41L79 115Q80 135 57 119L-4 85L-74 121Q-97 129 -88 99L-73 32L-129 -22Q-146 -43 -113 -42L-47 -46Z',mix(-10,-122,11,107,'#fffac0','#ffdb33','#fa8c14'))
  daub(z,-118,-101,245,224,36)
  p('M0 -115L0 4L-44 -39M0 4L119 -25L65 25M0 4L66 108L-1 74M0 4L-79 106L-62 26M0 4L-115 -32L-46 -37Z','#fffbbc92')
  d(0,4,18,white);spark(58,-54,.75)
 }
 function wheel(chipped=true){
  d(0,0,99,'#392b37');d(0,0,77,'#b45b2f');d(0,0,67,'#ffcd6c')
  for(let i=0;i<6;i++)g(0,0,1,60*i,()=>bar(0,0,0,70,'#963721',13))
  d(0,0,25,'#602d27');d(1,-3,13,gold)
  if(chipped)p('M37 42L116 38L63 115Z','#f4d9b1')
 }
 function cart(){
  bar(-121,-43,-182,-103,'#6d342e',18)
  box(-145,-94,286,128,'#14778c',11)
  for(let n=0;n<3;n++)box(-143,-91+n*39,281,34,['#3ac3bc','#20aeb4','#159398'][n],5)
  both(j=>{box(j*117-10,-99,19,140,'#8b4134');d(j*117,-79,5,white);g(j*86,54,.59,0,()=>wheel(j===1))})
  box(-151,-104,300,17,'#ffc860',6)
 }
 function tracks(){
  both(j=>{
   for(let k=0;k<24;k++){
    if(j>0&&k%7===4)continue
    box(-158+k*13,j*39+r(-2,2),12,r(18,24),pick(['#603833','#74402d','#885139']),3)
   }
  })
 }
 function net(){
  const z=p('M-103 -97Q-64 -34 -111 34C-141 152 156 151 106 35Q65 -32 103 -97Z','#2098a678')
  inside(z,()=>{
   for(let x=-322;x<212;x+=32){
    bar(x,-99,x+182,129,'#ffda8d',6);bar(x+182,-99,x,129,'#ffda8d',6)
   }
  })
  l(z,'#754329',9)
  l('M-108 -97Q0 -57 111 -97','#f6b54e',13)
 }
 function crate(){
  box(-120,-99,240,199,'#963830',9)
  box(-112,-89,223,179,'#ffebaf',4)
  for(let i=0;i<6;i++)box(-97+35*i,-88,16,177,'#d94a35')
  box(-126,-105,252,30,'#743d31',5);box(-123,-102,246,14,'#dfa25e',4)
  box(-123,71,245,22,'#be7340',4)
  d(86,-36,15,'#492436')
  box(-50,-38,100,68,white,8);bar(-32,-17,24,-17,'#584460',5);bar(-32,4,13,4,'#584460',5)
 }
 function mouse(color){
  cast.mouse();l('M-57 26Q-8 51 57 22',color,17)
  p('M-32 30L-76 72L-58 71L-57 94L-18 33Z',color)
  if(color===gold)g(0,-94,.51,5,cap)
 }
 function boat(flag){
  p('M-158 16L148 12Q128 91 62 107H-72Q-131 89 -158 16Z','#9c442c')
  p('M-151 28L143 24L130 52L-136 55Z','#f8b248')
  bar(11,13,11,-144,ink,12)
  p('M-2 -119L-113 -4H-2Z',white)
  p('M25 -85L111 -1H26Z','#f7ce6a')
  p('M12 -144Q85 -169 126 -126L126 -68Q66 -98 12 -78Z',flag)
  d(15,-149,9,gold)
 }
 function cottage(color,lit){
  box(-84,-45,168,140,color,4)
  p('M-112 -36L-3 -126L114 -36Z',navy);l('M-100 -40L-3 -121L99 -40',white,10)
  box(-33,-23,66,70,ink);box(-27,-17,53,58,lit?white:'#ffb23b')
  bar(0,-18,0,43,'#88472a',5);bar(-28,11,26,11,'#88472a',5)
  if(lit)halo(0,14,108,'#ffde5c83')
 }
 const figures={...cast,...friends,fox,star,wheel,cart,glass,tracks,net,crate,cap,
  foxrun:()=>fox('foxrun'),listen:()=>g(0,0,1,16,()=>fox('listen')),barefox:friends.fox,detective:()=>fox('detective'),
  basket:cast.picnic,box:crate,lantern:star,skyStar:()=>spark(0,0,4.6),fragments:friends.glitter,
  reflection:()=>g(0,0,1,0,star,-.69),
  sandwich(){p('M-129 80L-11 -76L131 61Z','#a44b26');p('M-119 47L-4 -88L131 51L103 71L49 61L21 89L-24 59L-67 86Z','#479857');p('M-120 36L-22 -114L119 43Z','#ffdf8a');l('M-109 34L-21 -109L108 37','#c4782f',13);d(-6,-32,8,white);d(19,-12,8,white)},
  hook(){l('M-47 -175L-47 33Q-38 126 54 66Q85 32 60 -1',navy,31);l('M-54 -169L-54 36Q-45 94 13 85','#95796e',6);d(61,-3,18,navy)},
  torn(){p('M-90 -123Q44 -89 -4 -5Q-28 52 118 88L58 96L76 131Q-99 70 -62 -25Q-39 -78 -109 -93Z',red);l('M-92 -101Q-15 -84 -32 -21T79 97','#ffbd70',5)},
  wind(){l('M-146 -20H55Q134 -21 103 -83Q76 -114 42 -77M-116 10H109Q157 10 128 47M-154 49H6Q89 62 26 91',white,12)},
  ferry:()=>boat('#396cab'),redboat:()=>boat(red),blueboat:()=>boat('#1761c8'),
  captain(){friends.bear();g(0,-123,.83,0,()=>{o(0,0,112,42,white);box(-85,9,170,36,navy);d(0,20,17,gold)})},
  bells(){for(let k=0;k<12;k++)g(k%4*69-105,Math.floor(k/4)*73-72,.28,(k%2?11:-11),cast.bell)},
  guard(){cast.rabbit();box(-81,-81,164,31,navy);box(-60,-112,124,41,'#175d77');d(0,-88,15,gold)},
  scout:()=>mouse('#318b94'),sister:()=>mouse(red),dad:()=>mouse(gold),
  ears(){both(j=>{d(j*60,0,54,'#88717d');d(j*60,0,34,'#efa497')})},
  mist:()=>cloud(-6,18,.99,'#dfebefcc'),
  cottages(){for(let j=-1;j<=1;j++)g(j*129,j===0?-17:14,.66,0,()=>cottage(['#438a8c','#b44737','#ae6537'][j+1],!j))},
  code(){d(-105,0,20,gold);d(-42,0,20,gold);bar(29,0,122,0,gold,39)},
  signal(){for(let a of [-52,0,52])g(0,0,1,a,()=>bar(0,-38,0,-109,gold,13))},
  tunnel(){p('M-146 117V-5A146 146 0 0 1 146 -5V117Z','#946253');p('M-96 117V-6A96 96 0 0 1 96 -6V117Z',navy);both(j=>bar(j*62,117,j*19,23,'#ceb88c',13))},
  sneeze(){friends.puff();for(const a of [-47,0,47])g(0,0,1,a,()=>bar(0,-74,0,-128,'#5895ba',10))}
 }
 function draw(name,x,y,size=1,angle=0,flip=false){
  assert.equal(typeof figures[name],'function',name)
  g(x,y,flip?-size:size,angle,()=>shadow(3,()=>figures[name]()),size)
 }
 // More room above and below the action on a phone. The clue stays centred.
 function landscape(place,i,no,port){
  const base=port?662:518
  const wet=['river','pier','mistbay'].includes(place)
  const bright=place==='party'||place==='dawn'
  const fog=place==='fog'||place==='mistbay'
  const pink=place==='lane'
  box(-20,-178,1240,884,bright?sky('#ffba75','#fff2ba'):fog?sky('#536c86','#bbd8d1'):pink?sky('#817fa6','#f6cd92'):sky('#19264e','#6e6194'))
  for(let j=0;j<85;j++){
   const x=r(0,1200),y=r(-140,260)
   if(j%13===0)spark(x,y,r(.19,.41));else d(x,y,r(.9,2.8),'#fff8d580')
  }
  if(place==='close'){
    box(0,-171,1200,880,mix(46,-102,970,500,'#53333c','#914e35'))
    for(let k=-2;k<10;k++){bar(0,k*95,1200,k*95,'#4e2d31',6);bar(0,k*95+6,1200,k*95+6,'#ffdab02a',5)}
    g(601,261,1,-4,()=>{
     box(-430,-282,860,548,'#efcf93',23);box(-406,-260,812,505,'#ffe8ac',16)
     for(let n=-218;n<221;n+=34)bar(-398,n,399,n,'#a4713721',2)
     d(0,-237,13,red);d(-4,-241,5,white)
    })
    return
  }
  if(place==='tunnel'||place==='carriage'){
    const cave=place==='tunnel'
    box(-20,-190,1240,890,cave?sky('#252642','#72506a'):sky('#775352','#ea9c60'))
    if(cave){
     for(let k=0;k<6;k++){
      const a=420-52*k
      g(790,397,1,0,()=>p('M-'+a+' 5L-'+a+' -34A'+a+' '+a+' 0 0 1 '+a+' -34V5Z',['#835859','#654055','#493953','#33304d','#1f2441','#121a33'][k]))
     }
     for(let k=0;k<18;k++)o(r(-47,225),r(-164,451),r(38,93),r(25,61),pick(['#604558','#372e4d','#504258']))
     halo(397,256,386,'#ffc66a7d')
    }else{
     for(let j=-1;j<=3;j++){
      const x=32+j*383
      box(x,-116,334,314,ink,29);box(x+20,-99,294,277,sky('#28405f','#f3cdc2'),20)
      bar(x+171,-91,x+171,185,'#c17c49',15)
      for(let k=0;k<18;k++)d(x+r(31,294),r(-82,169),r(1.8,3.6),white)
     }
     box(0,181,1200,208,'#8e3847');box(0,191,1200,18,'#ba5c5c')
    }
    box(-15,389,1230,315,cave?'#5b4557':'#855041')
    for(let y=396;y<682;y+=44)bar(0,y,1200,y,'#311f3a49',5)
    if(cave)for(let x of [0,142,1035,1169])g(x,base-53,.84,6,cast.rock)
    return
  }
  if(place==='square'||place==='party'||place==='station'||place==='pier'){
   for(let j=0;j<10;j++)g(26+j*131,r(139,233)+59,.87,0,()=>cottage(pick(['#793749','#4b507d','#365976','#32656e']),false))
   if(place==='square'||place==='party'){
    l('M-20 -68Q563 147 1234 -41',ink,7)
    for(let j=0;j<15;j++){
     const x=j*85,y=-64+215*x/1200-186*x*x/(1200*1200)
     d(x,y+9,9,j%2?gold:white);halo(x,y+9,39)
    }
    if(no===1&&i===0)bar(698,36,698,131,red,9)
   }
   if(place==='station'){
     for(let x=0;x<1250;x+=239){box(x,-175,21,546,'#153251');box(x-8,310,39,63,'#224668')}
     box(0,-164,1200,225,navy);box(0,41,1200,20,'#19667a')
     for(let x of [149,1013]){bar(x,-31,x,98,ink,8);halo(x,91,102);d(x,91,21,gold)}
   }
  }else if(place!=='mistbay'){
   for(let j=0;j<21;j++){
    const x=j*62,y=r(98,240)
    p('M'+x+' '+y+'l-78 201h156Z',pick(['#325773','#23495e','#28616c']))
    p('M'+x+' '+y+'l-31 77l30 -17l31 18Z','#e6eee8')
   }
  }
  if(wet){
   box(0,246,1200,471,mix(0,236,0,612,'#2887a3','#183962'))
   for(let n=0;n<128;n++){
    const x=r(-15,1196),y=r(249,675)
    bar(x,y,x+r(19,105),y+r(-3,4),pick(['#92e4d46a','#29295d58','#fff1b357']),r(2,7))
   }
   if(place==='mistbay'){
     if(no===5&&[0,7].includes(i)||no===4){
      o(768,388,i===7?458:326,56,'#1e5364')
      o(769,375,i===7?447:333,43,'#b7d5d4')
     }
    }
    if(place==='pier'||place==='mistbay'||place==='river'&&(i<3||i===4||i===5||i===9||i===11)){
    const w=place==='pier'||no===1||i===9?1210:place==='mistbay'&&[3,6].includes(i)?850:578
    box(0,389,w,302,'#684039')
    for(let x=0;x<w;x+=83)box(x,370,79,167,pick(['#916151','#825343','#ae6a47']),5)
   }
  }else{
   p('M-25 297Q300 198 586 298T1220 249V699H-27Z',sky('#c6e5df','#eee4c8'))
   p('M-22 406Q284 324 642 403T1224 335V700H-21Z',sky('#bdc8da','#b9ddd9'))
   if(place==='lane')p('M127 -62Q224 187 1250 503V679Q507 386 -76 184Z','#bd8459')
   if(place==='station')for(const y of [415,479])bar(0,y,1200,y,'#62494b',14)
  }
  if(fog)for(let k=0;k<15;k++)cloud(r(-100,1200),r(80,338),r(.66,1.85),'#ebf5eb5e')
  for(const side of [1,-1])g(side===1?0:1200,base,side,0,()=>{
   o(31,-31,177,89,'#194760');o(102,4,156,55,'#2e6974')
   for(let k=0;k<9;k++)g(47+k*16,-21,.42,-63+k*7,()=>t.leaf(0,0,1,0,['#409584','#286d6c','#144355']))
   for(let k=0;k<7;k++)d(r(52,152),r(-102,-44),r(6,12),red)
  },1)
 }
 function text(content,x,y,w,sz,color,font='lilita-one',angle=0){
  g(x,y,1,angle,()=>{
   const q=ctx()
   q.font=sz+'px "'+font+'"';q.textAlign='center';q.textBaseline='middle'
   q.scale(Math.min(1,w/q.measureText(content).width),1)
   q.fillStyle='#160b1c52';q.fillText(content,0,4)
   q.fillStyle=color;q.fillText(content,0,0)
  })
 }
 function cover({book:b,cover:lines}){
  const n=b.caseNo
  const [a,hue,accent]=[['#1d365b','#13838d','#ffce39'],['#1c525f','#49b2bd','#ffde5a'],['#6d263c','#d34a32','#ffe380'],['#322656','#7658b6','#99f0cf'],['#882942','#ee8738','#ffe984']][n-1]
  box(-3,-3,470,600,mix(9,5,292,528,a,hue))
  for(let k=0;k<81;k++){const x=r(8,459),y=r(52,570);if(k%8===0)spark(x,y,r(.27,.63));else d(x,y,r(.9,3.5),'#ffe48765')}
  p('M-9 470Q179 432 465 510V607H-7Z',a)
  if(n===2)for(let y=485;y<595;y+=22)l('M-11 '+y+'q27 -14 59 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0','#8bdace99',6)
  if(n===4)for(let k=0;k<4;k++)cloud(202+k*92,431+k*25,.73,'#d9e7e76a')
  box(49,28,371,53,'#123144',25)
  text('DETECTIVE FOX',213,56,258,33,white)
  d(392,54,29,gold);text(String(n),392,55,35,39,ink)
  text(lines[0],235,134,400,78,white,'bree-serif',-4)
  text(lines[1],237,217,407,n===1?119:96,accent,'chewy',-5)
  if(n===1){draw('star',350,331,.63,9);draw('detective',183,432,1.03,-8)}
  if(n===2){draw('fox',314,383,.86,6,true);draw('blueboat',168,443,.89,-9);draw('star',197,408,.32)}
  if(n===3){draw('listen',149,409,.9,13);draw('crate',318,479,.9,-4);draw('feather',346,328,.49,24)}
  if(n===4){draw('scout',346,463,.84,4);draw('detective',154,400,.89,-7);draw('stick',263,455,.71,48)}
  if(n===5){g(308,398,1.17,0,()=>cottage('#bf3b30',true));draw('fox',150,447,.91,-4);draw('code',291,536,.85,0)}
 }
 for(const name of ['cart','wheel','net','box','tunnel','sneeze','detective','glass']){
  seed(312);start(334,334,1);draw(name,167,178,.83);finish(name,82)
 }
 for(const entry of collection.filter(e=>e.book.caseNo)){
  const {book:b}=entry
  seed(231+b.caseNo);start(460,588,1);cover(entry);finish('cover-'+b.id,88)
  if(process.argv.includes('only-covers'))continue
  for(const [i,{art,place}] of entry.frames.entries())for(const port of [false,true]){
   seed(439+b.caseNo*37+i);start(port?980:1200,port?810:520,port?.83:1.08)
   if(port)ctx().translate(-110,150)
   landscape(place,i,b.caseNo,port)
   for(const [name,x,y,s,a] of art){
    if(['fox','detective','captain','bear','scout','sister','dad','guard','cart','crate','barefox'].includes(name)&&y>195)o(x,Math.min(468,y+112*s),86*s,11*s,'#31214042')
    draw(name,x,y,s,a,x>650&&['fox','detective','bear','owl','fish','dad','sister','scout','captain','guard'].includes(name))
   }
   if(b.id==='foxcart'&&i===8)p('M381 246L462 219L428 297Z','#ffdf9d')
   if(b.id==='foxcart'&&i===7)l('M874 413q35 25 46 -11M878 380l38 -7',red,7)
   if(b.id==='foxrail'&&i===10)for(const y of [371,407])bar(0,y,1200,y,'#795657',10)
   if(b.id==='foxriver'&&i===3)for(let j=0;j<3;j++)l('M'+(422+j*21)+' '+(371+j*9)+'q160 22 328 0','#b9f5ed8c',3)
   if(b.id==='foxrail'&&i===7)l('M792 184q23 -19 47 -26M791 204q12 -8 30 -10',ink,4)
   if(b.id==='foxhill'&&i===7)draw('rock',654,332,1.54)
   finish((port?'small-':'')+b.id+i,port?73:75)
  }
  console.log('Illustrated',b.title)
 }
}
