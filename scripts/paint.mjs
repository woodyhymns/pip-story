/* Original cut-paper drawings. Coordinates are in picture-book units. */
import { createCanvas, Path2D } from '@napi-rs/canvas'
import fs from 'node:fs'
import { books } from '../src/books.mjs'
import { spreads } from '../src/scene-data.mjs'
import { makeCovers } from './covers.mjs'
import { makeWorlds } from './worlds.mjs'
import { makeCutouts } from './cutouts.mjs'

let seed=123, ctx, canvas, scale, portrait=false
function r(a=0,b=1){
  seed=(1664525*seed+1013904223)>>>0
  return a+(seed/4294967296)*(b-a)
}
const pick=xs=>xs[Math.floor(r(0,xs.length))]
function group(x,y,s,rot,fn,sy=s){
  ctx.save()
  ctx.translate(x,y);ctx.rotate(rot*Math.PI/180);ctx.scale(s,sy)
  fn()
  ctx.restore()
}
const mirror=fn=>group(0,0,-1,0,fn,1)
function shadow(d,fn){
  ctx.save(); ctx.shadowColor='#3c280e49';ctx.shadowOffsetX=scale*d*.28
  ctx.shadowOffsetY=scale*d;ctx.shadowBlur=scale*d*1.55
  fn();ctx.restore()
}
function tint(x,y,u,v,...inks){
  const g=ctx.createLinearGradient(x,y,u,v)
  inks.forEach((a,i)=>g.addColorStop(i/(inks.length-1),a))
  return g
}
function shape(path,color){
  const p=typeof path==='string'?new Path2D(path):path
  ctx.fillStyle=color;ctx.fill(p)
  return p
}
function oval(x,y,w,h,c,a=0){
  const p=new Path2D()
  p.ellipse(x,y,w,h,a*Math.PI/180,0,Math.PI*2)
  return shape(p,c)
}
function dot(x,y,z,c){return oval(x,y,z,z,c)}
function line(d,c,w){
  ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round'
  ctx.stroke(typeof d==='string'?new Path2D(d):d)
}
function inside(p,fn){ctx.save();ctx.clip(p);fn();ctx.restore()}
function daub(path,x,y,w,h,n=90){
  inside(path,()=>{
    for(let i=0;i<n;i++){
      let x0=r(x,x+w),y0=r(y,y+h)
      const len=r(.03,.47)*w
      let ink=pick(['#ffeda218','#fff5cb12','#ffffe825','#6132070d','#3a230014'])
      const angle=r(-.5,.2)
      let dz=r(.5,3.8)
      group(x0,y0,1,angle*55,()=>{
        shape('M0 0 Q'+len*.7+' '+(-dz)+' '+len+' 1 L'+len*.75+' '+dz+' L1 '+dz*.7+'Z',ink)
      })
    }
    for(let i=0;i<n*2;i++)oval(r(x,x+w),r(y,y+h),r(.3,2.1),r(.3,1.3),pick(['#61290322','#fff5aa3b','#fffddd40']),r(-80,80))
  })
}
const brown='#372417',vanilla='#fffce8'
function eye(x,y,w=11,tilt=0){
  oval(x,y,w,w*1.32,'#302218',tilt)
  dot(x-w*.24,y-w*.62,w*.35,'#fffdf4')
  dot(x+w*.31,y+w*.36,w*.16,'#fffcec')
}
function cheeks(x,y,w=18,col='#ff8872'){
  oval(x,y,w,w*.59,col,-6)
  for(let j=0;j<3;j++)oval(x+w*(j-1)*.47,y-1,w*.06,w*.24,'#ffc596',18)
}
function grin(x,y,s=1){
  group(x,y,s,0,()=>{
    shape('M-21 -3 Q-1 4 19 -5 C24 -7 20 16 9 20 Q-13 29 -23 2 Q-24 -4 -21 -3','#482316')
    shape('M-13 15 Q1 5 15 15 Q1 30 -13 15','#f36b61')
  })
}
function pip(mood='happy'){
  // Curved tail, individual paper segments and little boots.
  const seg=[[-275,92,41],[-225,64,55],[-160,71,65],[-99,97,65],[-42,82,65]]
  const colors=[['#d3e947','#79b429'],['#7ebc27','#228a42'],['#d9ed44','#74b323'],['#8cc930','#27923d'],['#e3ec45','#7ebe25']]
  seg.forEach(([x,y,z],i)=>{
    group(x,y,1,0,()=>{
      group(-12,z-4,1,(i<2?32:-12),()=>{
        line('M0 -18L0 11','#53351d',8)
        oval(6,10,14,8,'#573017',-15)
      })
      let p;shadow(4,()=>p=oval(0,0,z*.99,z,tint(-12,-z,z*.4,z,...colors[i]),i*7-8))
      daub(p,-z,-z,z*2,z*2,36)
      for(let j=0;j<4;j++)dot(z*(-.53+r(-.16,.33)),z*(-.65+j*.23),r(2,5),'#fbf780aa')
    })
  })
  group(-10,12,1,mood==='oh'?9:-7,()=>{
    // Bright scarf with small stitched dots.
    shadow(3,()=>shape('M-65 26 Q-111 19 -153 34 L-134 48 L-146 64 Q-114 68 -78 55 L-50 54','#ff921d'))
    shadow(3,()=>shape('M-76 44 Q-46 73 46 71 Q39 93 13 96 Q-48 93 -82 69Z','#ffb317'))
    for(let j=0;j<3;j++)dot(-125+16*j,41+3*j,3,'#fff1ac')
    dot(-76,51,16,'#ffae22')
    for(const [x,y,u,v] of [[-34,-76,-73,-135],[30,-77,62,-145]]){
      line('M'+x+' '+y+' Q'+x+' '+(v+18)+' '+u+' '+v,'#3b481d',7)
      shadow(3,()=>dot(u,v,13,'#397324'));dot(u-3,v-4,5,'#92c734')
    }
    let p
    shadow(5,()=>p=shape('M-99 11C-104 -51 -66 -92 -5 -94C57 -96 103 -57 104 5C106 65 62 95 3 95C-63 96 -95 62 -99 11Z',tint(-20,-85,38,96,'#d5ef4d','#b9e345','#8cc82c')))
    daub(p,-111,-100,225,200,80)
    for(const [x,y,z] of [[-60,-49,5],[-43,-61,7],[-31,-45,4],[77,33,3],[-81,32,4]])dot(x,y,z,'#edf579')
    cheeks(-46,31,20);cheeks(75,26,17)
    if(mood==='sleep')line('M-39 1 Q-26 16 -12 1M48 0 Q60 15 73 0',brown,7)
    else if(mood==='laugh'){
      line('M-39 3 Q-26 -14 -12 3M48 0 Q60 -14 73 -1',brown,7)
    }else{eye(-23,1,11,7); eye(61,-3,10,7)}
    if(mood==='oh')oval(24,33,10,13,brown)
    else if(mood==='sleep')line('M13 34q11 12 23 -1',brown,4)
    else grin(24,26,1.1)
  })
}
function apple(){
  line('M0 -60 Q-7 -107 15 -139','#61351c',15)
  line('M-2 -79 Q-3 -105 12 -133','#a76627',4)
  shadow(3,()=>shape('M7 -107 Q28 -168 100 -141 Q78 -80 7 -107',tint(47,-144,70,-96,'#9dc331','#367634')))
  line('M11 -107 Q41 -126 88 -136M36 -119 L46 -136M48 -122 L70 -116','#35752d',3.3)
  let p
  shadow(6,()=>p=shape('M0 -81C-54 -108 -119 -85 -124 -19C-130 47 -92 123 -49 121 Q-19 121 -4 114 Q14 111 34 119 C91 143 135 35 125 -20 C115 -98 51 -101 18 -86 Q6 -79 0 -81Z',tint(-79,-83,62,118,'#ff6031','#fa3627','#ec2621','#be2022')))
  daub(p,-127,-105,257,233,240)
  inside(p,()=>{
    for(let i=0;i<100;i++){
      const x=r(-122,120)
      const y=r(-90,115)
      oval(x,y,r(.35,1.9),r(3,22),pick(['#ffa22f22','#ffdb7221','#86041511']),x/5+10)
    }
  })
  shape('M-93 -13 C-92 -30 -78 -59 -58 -57 C-48 -55 -47 -48 -58 -39 C-70 -28 -73 -19 -78 -10 Q-89 1 -93 -13','#ffe7b6')
  oval(-93,8,5,7,'#ffeec1')
  line('M-20 -78 Q0 -67 24 -81','#bc2923',5)
  for(const [x,y] of [[67,44],[52,59],[85,30],[59,31],[79,51],[44,41]])dot(x,y,r(1.3,3.2),'#ffaf658f')
}
function leaf(x=0,y=0,size=1,angle=0,cols=['#c5df34','#6cb532','#469637']){
  group(x,y,size,angle,()=>{
    let p
    shadow(3,()=>p=shape('M-145 2 Q-58 -98 59 -50 Q105 -28 151 -22 C95 76 -66 86 -145 2Z',tint(0,-52,0,58,...cols)))
    daub(p,-140,-50,290,90,75)
    line('M-166 0 Q-21 26 132 -18M-90 8 L-53 -27 M-37 10 L9 -31 M14 5 L54 -28 M61 -2 L89 -19M-64 13 L-32 42M-6 10 L24 42 M42 4 L68 24 M88 -7 L104 1','#357431b3',4.4)
  })
}
function pear(){
  let p
  line('M-7 -95 Q-14 -137 9 -157','#6b4018',14)
  leaf(48,-135,.32,-5)
  shadow(6,()=>p=shape('M-9 -127 C48 -132 42 -70 73 -29 C148 68 77 121 0 120 C-87 122 -143 54 -75 -31 C-48 -69 -63 -122 -9 -127',tint(-58,-110,35,106,'#fcf053','#ffcf16','#f9a311')))
  daub(p,-111,-135,230,270,222)
  inside(p,()=>{for(let j=0;j<140;j++)dot(r(-105,105),r(-130,124),r(.6,2.4),'#93541457')})
  line('M-72 21 Q-69 4 -50 -17','#fffac9',12)
  dot(-75,42,6,'#fffac6')
}
function berries(){
  for(const [x,y,z,a] of [[-12,-43,72,-17],[-67,51,71,-23],[60,41,79,16]]){
    group(x,y,z/70,a,()=>{
      let p
      shadow(6,()=>p=dot(0,0,70,tint(-29,-64,39,48,'#78aceb','#517ad7','#29439c')))
      daub(p,-70,-70,140,140,60)
      shape('M7 -6 L-4 -20 L-23 -22 L-14 -34 L-19 -51 L-1 -47 L14 -58 L18 -45 L37 -43 L25 -30 L28 -17 L15 -21Z','#263582')
      oval(6,-32,13,9,'#1a2d6b')
      line('M-53 -6 Q-52 -21 -42 -30','#c6edff',7)
      dot(-51,11,3,'#c6edff')
    })
  }
}
function rabbit(){
  for(const a of [-25,11]){
    group(a>0?32:-22,-60,1,a,()=>{
      shadow(3,()=>oval(0,-49,32,91,'#fff9df'))
      oval(-1,-55,18,61,'#ffb799')
    })
  }
  shadow(7,()=>oval(0,88,76,93,'#fff8e8'))
  oval(72,116,31,31,vanilla)
  oval(2,90,52,62,'#ffeac9')
  for(const i of [-1,1])shadow(3,()=>oval(47*i,165,36,23,'#fffbe8'))
  shadow(4,()=>oval(-17,1,104,90,tint(0,-88,0,92,'#fffdf0','#fff7dc','#f8e9cb')))
  eye(-74,-2,9);eye(3,-2,10)
  cheeks(-96,20,16); cheeks(34,20,19)
  shape('M-48 14 Q-37 9 -27 14 Q-38 36 -48 14','#a05a44')
  line('M-37 22Q-43 36 -55 30 M-37 22 Q-34 36 -19 29',brown,4)
  for(const i of [-1,1])shadow(3,()=>oval(45*i-13,110,19,34,'#fffdee',i*32))
}
function bee(nap=false){
  for(let i of [-1,1])shadow(4,()=>oval(i*35,-63,36,70,'#f8ffef',i*32))
  shape('M-74 17L-123 28L-75 47',brown)
  let p
  shadow(6,()=>p=oval(-11,18,87,67,'#ffca21',-4))
  inside(p,()=>{
    line('M-29 -55 Q-82 -8 -36 100M20 -52 Q-20 32 12 96','#462a18',23)
  })
  line('M35 -34 Q20 -74 9 -70 M67 -33 Q79 -79 92 -67',brown,5)
  dot(9,-70,7,brown);dot(92,-67,7,brown)
  shadow(4,()=>dot(53,5,60,'#ffcf31'))
  if(nap)line('M34 -2Q41 8 48 -2M83 -2Q89 8 96 -2',brown,3.4)
  else{eye(41,-1,7);eye(89,-1,6)}
  cheeks(22,20,11);cheeks(101,19,9)
  if(nap)oval(65,15,4,4,brown);else grin(66,12,.68)
}
function sun(smile=true){
  for(let j=0;j<14;j++)group(0,0,1,j*360/14,()=>{
    shape('M-5 -65L-2 '+r(-98,-79)+' L5 -67Z','#ffb71c')
  })
  const p=dot(0,0,55,tint(0,-40,0,55,'#ffda2f','#ffb116'))
  daub(p,-58,-58,116,116,69)
  if(smile){
    oval(-20,0,3.7,6,brown);oval(15,0,3.7,6,brown)
    line('M-9 12 Q-1 22 6 11',brown,3.2)
    oval(-32,11,8,5,'#ff8740');oval(29,11,8,5,'#ff8740')
  }
}
function cloud(x,y,s,col='#fffef1',tilt=0){
  group(x,y,s,tilt,()=>{
    shadow(1.8,()=>shape('M-121 6 Q-115 -24 -85 -20 C-79 -50 -59 -62 -32 -49 C-10 -107 63 -89 67 -43 Q111 -49 113 -18 Q146 -22 153 9 Q125 27 83 21 Q40 33 -6 25 Q-65 34 -92 22 Q-124 24 -121 6Z',col))
  })
}
function ray(x,y,s=1,a=0,col=vanilla){
  group(x,y,s,a,()=>{
    shape('M0 0 Q-11 -9 -31 -51Q-20 -64 -16 -53L5 -4Z M14 -7L10 -37Q16 -47 24 -38L19 -7Z M33 -1Q48 -38 56 -29Q64 -22 39 1Z',col)
  })
}
function daisy(x,y,s,a=0,c=vanilla,stem=0){
  group(x,y,s,a,()=>{
    if(stem){
      line('M0 0Q20 95 -6 '+stem,'#367939',7)
      oval(27,80,32,12,'#499536',-43);oval(-12,117,31,11,'#6aa933',26)
    }
    shadow(3,()=>{
      for(let j=0;j<9;j++)group(0,0,1,40*j+r(-7,4),()=>oval(0,-26,r(9,13),r(16,23),c))
    })
    dot(0,0,18,'#ffb118');oval(-3,-4,13,12,'#ffcd27')
    for(let j=0;j<16;j++)dot(r(-11,11),r(-10,9),1.4,'#cd67154d')
  })
}
function littleBug(){
  line('M-6 -4 Q-28 -31 -35 -23 M-10 -5 Q-14 -38 -28 -38 M0 10 L-5 20 M13 9L18 19M-13 10L-18 17','#28211d',3)
  oval(3,0,26,20,brown);dot(-20,-3,12,brown)
  shape('M-12 10 Q-19 -21 6 -22 Q29 -20 29 5 Q17 17 -12 10','#fa412a')
  dot(-2,-5,5,brown);dot(10,-15,4,brown);dot(16,2,5,brown);dot(-24,-5,2,vanilla)
}
function stem(x,y,s,a,colors){
  group(x,y,s,a,()=>{
    line('M0 0 Q-20 -116 6 -234',colors[0],5)
    for(let i=0;i<5;i++){
      const sign=i%2?1:-1
      group(i-5,-37*i-33,sign*(1-.07*i),0,()=>{
        shape('M0 0 C7 -31 26 -75 83 -65 Q81 -16 0 0Z',colors[i%2])
        line('M0 -1Q34 -35 61 -52','#fffbad73',2.5)
      },1-i*.08)
    }
    oval(5,-224,22,43,colors[0],6)
  })
}
function raindrop(x,y,s){
  group(x,y,s,12,()=>{
    shape('M-1 -25C-7 -7 -20 6 -10 16Q0 26 10 14C18 5 6 -9 -1 -25','#57abd9')
    line('M-6 4 L-7 10','#bfeaeb',3)
  })
}
function arc(x,y,s){
  group(x,y,s,0,()=>{
    ;['#fb5f4e','#ff9b1d','#ffd740','#8fc944','#3abaad','#4e9bcf','#a181c7'].forEach((col,i)=>{
      let z=305-i*26
      line('M-'+z+' 0 A'+z+' '+z+' 0 0 1 '+z+' 0',col,27)
    })
  })
}
function basket(mask=7){
  line('M-88 0 C-94 -184 94 -184 88 0','#9a531d',13)
  line('M-88 0 C-94 -184 94 -184 88 0','#f2a335',6)
  oval(0,0,120,30,'#914015')
  shape('M-117 -3L-98 80Q-79 120 95 89 L117 -2Z','#e4932c')
  for(let i=-3;i<=3;i++)line('M'+i*30+' 8 L'+i*26+' 87','#ae5d1b',7)
  for(let j=0;j<3;j++)line('M-98 '+(22+j*25)+' Q0 '+(58+j*25)+' 98 '+(22+j*25),'#ffc055',8)
  line('M-114 0 Q0 30 114 0','#ffc453',16)
  if(mask&1)group(-61,-39,.39,-14,apple);if(mask&2)group(49,-42,.46,19,pear);if(mask&4)group(0,-21,.29,0,berries)
}
const skyBlue=['#86d9eb','#c3ede8','#fff4c9']
function meadow(i,rain=false){
  const wet=rain && i>=1 && i<=3
  shape('M-4 -185H1204V700H-4Z',tint(0,-35,0,390,...(wet?['#7faacc','#c3d9e4','#d1ede3']:i===5&&!rain?['#ffcc9b','#ffdf99','#fff4c9']:skyBlue)))
  if(rain&&i===5)arc(615,343,1.02)
  if(!wet && !(rain&&i===5))group(i===4&&rain?710:portrait?916:960,i===4&&rain?135:portrait?54:100,i===4&&rain?1.18:.78,-10,sun)
  cloud(portrait?212:127,portrait?60:151,.8,wet?'#bed1df':'#fffdf2',-5)
  cloud(portrait?1054:1122,191,.84,wet?'#93b8cd':'#fffdf1')
  if(!rain || i===0)cloud(652,portrait?-9:69,.51,'#fffdf0',4)
  if(wet){cloud(374,42,1.7,'#92b6cb');cloud(847,55,1.48,'#a1c3d7')}
  const hills= [
    ['M-10 194 Q223 124 515 279 Q910 159 1210 189V544H-10Z',wet?'#85bca3':'#bedb71'],
    ['M-10 167 Q307 180 634 343 Q906 149 1210 252V544H-10Z',wet?'#77ad86':'#92c85b'],
    ['M-10 280 Q349 148 731 307 Q1050 183 1210 278V544H-10Z',wet?'#499981':'#72af45'],
    ['M-10 265 Q395 329 854 265 Q1012 231 1210 259V544H-10Z',tint(0,254,0,514,...(wet?['#9bbf64','#5ca065']:['#c5df59','#9aca3d','#6eaf36']))]]
  if(portrait){ctx.save();ctx.translate(0,-89);ctx.scale(1,1.37)}
  for(const [path,col] of hills){
    const p=shape(path,col)
    daub(p,-10,135,1250,302,140)
  }
  for(let j=0;j<155;j++){
    const x=r(0,1200),y=r(253,490)
    group(x,y,r(.32,1.1),r(-23,23),()=>{
      let c=pick(['#458b398c','#fcf8af9c','#e7ec6380','#a6c630a8'])
      shape('M0 0L-11 -12Q0 -9 1 -3 Q5 -20 10 -19L6 -2L19 -10L9 1',c)
    })
  }
  for(let j=0;j<78;j++)daisy(r(0,1200),r(238,369),r(.06,.17),r(-23,24),pick([vanilla,'#fff696','#fffef8','#ffb938']))
  if(portrait)ctx.restore()
  if(wet){
    for(let j=0;j<72;j++)raindrop(r(100,1190),r(60,405),r(.14,.47))
  }
}
function frame(i){
  const g=['#529732','#83b326'],b=['#287451','#529b40'],m=['#166b54','#2b8156']
  for(const side of [0,1]){
    group(portrait?(side?1130:70):(side?1200:0),portrait?140:0,side?-1:1,0,()=>{
      stem(27,420,1.13,7+side*7,g)
      stem(101,480,.83,19,b)
      daisy(85,299,.87,-14,side?'#ff7e55':vanilla,240)
      daisy(146,370,.63,12,side?vanilla:'#ff9c21',240)
      daisy(25,372,.82,-8,side?'#ffca25':'#ff7141',244)
      stem(130,588,1.1,-27,m)
      leaf(42,491,.99,27,['#67ac39','#459e40','#208340'])
      leaf(172,506,.81,-45,['#599f36','#3c9737','#187438'])
      leaf(255,532,.82,-21,['#a2c931','#6cb432','#4c9e38'])
      daisy(194,468,.82,17,side?'#ffd01e':vanilla,150)
      daisy(292,497,.51,-17,side?'#fffce0':'#ff7141',151)
      for(let z=0;z<6;z++)daisy(335+z*36,r(494,542),r(.18,.47),r(-42,21),pick([vanilla,'#ffda2b','#fffad9']))
      if(portrait){stem(391,740,.84,18,['#6faf2e','#96be40']);daisy(442,502,.56,2,vanilla,140);daisy(491,492,.38,21,'#ff9532',151)}
      for(let z=0;z<14;z++)oval(r(40,428),r(470,535),r(2,5),r(1,3),pick(['#fff597','#efe547','#ffffd0']),r(10,130))
    },1)
  }
}
function ground(x,y,s){
  oval(x,y,134*s,23*s,'#60842f4a',-2);oval(x+8,y,93*s,14*s,'#414f154a',-2)
}
// A walk home in blue hour. Motifs repeat at different scales from page to page.
function halo(x,y,radius,ink='#ffe276ae'){
  const g=ctx.createRadialGradient(x,y,0,x,y,radius)
  g.addColorStop(0,ink);g.addColorStop(1,'#f9c22400')
  dot(x,y,radius,g)
}
function moon(x,y,s){
  group(x,y,s,-9,()=>{
    halo(0,0,157,'#fffbb37a')
    const m=dot(0,0,93,tint(-60,-60,31,87,'#ffffe1','#fff2a3','#ffd05c'))
    daub(m,-90,-90,180,180,90)
    for(const [u,v,d] of [[-59,-19,14],[-42,-47,8],[45,49,17],[52,17,7],[-39,52,8],[-58,37,3]])
      dot(u,v,d,'#eaaa3269')
    line('M-19 4q9 11 18 -1M28 1q9 10 18 -1M8 18q5 8 12 -1','#88612a',4)
    oval(-30,17,12,6,'#ffbd63');oval(55,10,10,6,'#ffbd63')
  })
}
function bug(){
  halo(-44,24,140,'#fff47acc')
  line('M-23 24L-35 64l-12 6 M5 20l8 46 13 2M32 -11Q14 -82 45 -78M56 -20Q64 -71 79 -62','#20182e',5)
  dot(45,-78,6,'#ffc459');dot(79,-62,5,'#ffc459')
  oval(-13,20,72,47,'#302846',-13)
  const light=oval(-68,34,50,44,tint(-102,22,-28,63,'#fffdd3','#ffea40','#fca12a'),-20)
  daub(light,-112,-6,111,91,43)
  line('M-95 29q7 -17 22 -19',vanilla,6)
  for(const [x,y,a] of [[-2,-44,-13],[-40,-33,-57]])group(x,y,1,a,()=>{
    shadow(3,()=>oval(0,0,22,61,tint(-4,-45,19,50,'#d8fff4','#80dbcf','#517eac')))
    line('M0 46L-4 -40M0 6L-13 -17M2 0l10 -19','#f6fffb96',3)
  })
  shadow(4,()=>oval(49,4,49,46,'#44355c',8))
  eye(38,-2,6);eye(78,-3,6)
  cheeks(21,10,9);cheeks(86,10,7)
  line('M53 13q8 9 15 -1','#ffdfaa',3)
}
function grass(){
  for(let j=0;j<12;j++)group(-54+j*10,89,1,r(-28,29),()=>{
    shape('M-17 2Q-32 -88 -4 '+r(-210,-98)+' Q6 -53 18 -4Z',pick(['#4ca258','#7eb934','#278757','#afd542']))
  })
}
function door(){
  shadow(5,()=>shape('M-79 83V-25Q-80 -110 0 -110Q81 -110 81 -25V83Z','#824338'))
  shape('M-67 83V-21Q-67 -96 0 -96Q68 -96 68 -21V83Z','#de8142')
  for(let j=-2;j<=2;j++)line('M'+j*24+' 77v-136','#b05431',3)
  dot(0,-29,36,'#924323');dot(0,-29,29,'#ffed88')
  line('M-30 -29h60M0 -54v53','#9a5025',5);dot(45,26,11,'#763420');dot(45,23,8,'#ffcf48')
  halo(-3,-27,86,'#ffdc5866')
}
function house(){
  shadow(7,()=>shape('M-137 108Q-150 -4 -115 -83 L-6 -155L136 -57L139 112Z',tint(-125,-71,109,115,'#fdaf5f','#e68344','#c75a3f')))
  group(9,50,.82,0,door)
  for(let i of [-1,1]){
    const x=i*97
    halo(x,0,89)
    dot(x,0,22,'#813e40');dot(x,0,17,'#fff488')
    line('M'+(x-17)+' 0h34M'+x+' -17v34','#985033',3)
  }
  const roof=shape('M-180 -41C-145 -112 -67 -174 11 -167Q134 -156 179 -48Q91 -7 0 -48Q-116 -17 -180 -41',tint(0,-154,0,-34,'#b5d946','#6fb742','#26704a'))
  daub(roof,-175,-178,355,154,70)
  for(let j=0;j<7;j++)line('M'+(j-3)*40+' -42 Q'+(j-3)*34+' -69 0 -158','#d0ed7166',4)
  line('M0 -155 Q-12 -188 19 -212','#95543a',11)
  leaf(43,-207,.36,-7)
}
function nightFrame(){
  const shift=portrait?137:0
  for(const side of [0,1]){
    group(side?1200:0,shift,side?-1:1,0,()=>{
      stem(40,471,1.4,21,['#0b3547','#234a63'])
      stem(158,505,1,16,['#11605c','#2d8571'])
      leaf(61,446,.98,31,['#234861','#19465a','#0d3842'])
      leaf(152,526,1.08,-25,['#278c86','#176861','#0f3549'])
      for(let j=0;j<6;j++){
        const x=201+50*j,y=r(485,564)
        daisy(x,y,r(.24,.59),-12,pick(['#868ddd','#ffbb97','#dde1e9']),110)
      }
      daisy(93,377,.81,7,'#9b96e9',191)
      daisy(152,426,.55,21,'#fff5ac',151)
      for(let j=0;j<18;j++){
        const x=r(22,350),y=r(396,514)
        halo(x,y,12);dot(x,y,r(1.1,3),'#ffe38c')
      }
    },1)
  }
}
function starlight(i){
  const twilight=i===0
  shape('M-9 -180H1210V710H-9Z',tint(0,-136,0,348,...(twilight?['#2a306c','#635699','#eb8990','#ffc571']:['#0b173c','#162e68','#484793','#ac79b6'])))
  for(let j=0;j<145;j++){
    const x=r(0,1200),y=r(-155,283)
    if(j%7===0)spark(x,y,r(.14,.47))
    else dot(x,y,r(.6,2.4),pick(['#d5ecff','#ffeda9','#dad4ff96']))
  }
  if(twilight){
    group(856,192,1.08,0,sun)
    moon(359,113,.8)
  }else if(i!==3&&i!==7) moon(i===1?727:i===5?337:933,96,i===2?.42:.67)
  if(i===0||i===1||i===5){
    cloud(99,145,.83,'#b999cabd')
    cloud(1062,202,.79,'#9489ccb3')
    cloud(583,94,.47,'#c4b3e393')
  }
  shape('M-10 213 Q292 117 512 285 Q771 158 1210 232V680H-10Z','#423976')
  shape('M-10 240Q205 315 578 254Q867 198 1210 301V676H-10Z','#2d416d')
  shape('M-10 290Q371 208 707 307 Q888 234 1210 232V678H-10Z',tint(0,250,0,568,'#355e70','#1d6664','#154151'))
  for(let j=0;j<179;j++){
    const x=r(0,1200),y=r(286,655)
    group(x,y,r(.3,1.4),r(-35,35),()=>{
      shape('M-2 0L-10 -17L0 -7L11 -23L3 -1',pick(['#56a6938a','#99d59e63','#12244294']))
    })
  }
  if([0,1,4,5].includes(i)){
    shape('M317 672Q159 501 713 402Q906 351 808 276Q1001 363 738 431Q380 520 580 670Z',tint(0,283,0,638,'#c086ae','#8089b7','#645f99'))
    if(i===1)shape('M769 389Q644 390 582 259Q603 342 832 363Z','#bd87ad')
  }
  if(i===0)group(553,314,.69,-8,()=>pip('oh'))
  if(i===1){
    group(432,276,.92,-9,()=>pip('oh'))
    group(655,296,.87,7,()=>{
      line('M0 59V-109','#814849',17)
      shape('M-106 -84L-61 -128L83 -124L83 -70L-64 -60Z','#da854f')
      shape('M102 -26L71 -52H-69L-64 6H68Z','#f1b057')
      line('M-33 -95H52 M22 -27H-42','#fff1b977',5)
    })
  }
  if(i===2){
    group(401,271,1.17,6,()=>pip('oh'))
    group(774,335,.8,0,grass)
    halo(759,239,151);group(759,239,1.38,7,()=>spark(0,0,1.28))
    ray(737,160,.63,8,'#ffe668')
  }
  if(i===3){
    group(383,268,1.05,-5,()=>pip('laugh'))
    halo(757,243,230,'#e4b77584')
    group(785,240,1.32,-12,()=>mirror(bug))
  }
  if(i===4){
    group(420,332,.64,-4,pip)
    for(const [x,y,s] of [[445,132,.49],[652,226,.56],[855,337,.61]]){
      halo(x,y,95,'#ffee793a')
      group(x,y,s,9,bug)
    }
  }
  if(i===5){
    group(837,249,.86,3,house)
    group(400,319,.66,-8,()=>pip('laugh'))
    for(const [x,y,s] of [[509,392,.35],[622,329,.32],[719,373,.29],[781,358,.22]]){
      halo(x,y,94);group(x,y,s,-5,bug)
    }
  }
  if(i===6){
    group(473,267,1.49,0,house)
    group(557,339,.53,0,pip)
    halo(843,236,165);group(839,244,.76,-7,()=>mirror(bug))
  }
  if(i===7){
    shape('M0 -155H1200V685H0Z',tint(50,-40,770,501,'#222a5b','#514a80','#785b92'))
    for(let j=0;j<21;j++)line('M'+j*61+' -161v830','#593a7052',4)
    dot(826,179,149,'#5d3742');dot(826,179,134,'#b26949');dot(826,179,116,'#182459')
    moon(858,156,.52);group(783,205,.29,0,bug)
    shadow(8,()=>oval(422,323,227,113,'#fdcdbd',-13))
    group(477,251,.98,-1,()=>mirror(()=>pip('sleep')))
    leaf(719,420,2.39,5,['#96cd5b','#58a759','#157362'])
    shape('M-6 457Q463 382 1212 472V678H-6Z','#412355')
    for(let j=0;j<17;j++)spark(j*86,487+(j%2)*41,.48)
    for(let j=0;j<4;j++)group(313-j*26,145-j*19,.55-j*.09,-12,()=>spark(0,0,.75))
    return
  }
  nightFrame()
}


const longer=makeCutouts({r,pick,group,mirror,shape,line,dot,oval,shadow,tint,daub,eye,cheeks,grin,pip,rabbit,bee,sun,cloud,stem,leaf,daisy,halo,spark,ray,inside,berries})
const worlds=makeWorlds({r,pick,group,mirror,shape,line,dot,oval,shadow,tint,daub,eye,cheeks,grin,cloud,leaf,daisy,ray,halo,spark,inside,grass,rock:longer.stickers.rock})
const independent=id=>['kite','shell','dot'].includes(id)
function scene(id,i){
  seed=(id==='picnic'?3868:92210)+i
  if(independent(id))return worlds.draw(id,i,spreads[id][i],portrait)
  if(spreads[id])return longer.draw(id,i,spreads[id][i],portrait)
  if(id==='night')return starlight(i)
  meadow(i,id==='rain')
  if(id==='picnic'){
    if(i<=2){
      let f=[apple,pear,berries][i]
      ground(750,409,1.07)
      if(i===0){
        leaf(309,416,2.04,5,['#79b835','#4d9c39','#257747'])
        group(467,244,1.03,-3,pip)
        group(761,272,1.15,4,f)
        group(961,366,.54,-8,()=>basket(0))
        ray(643,146,1,-31)
      }else if(i===1){
        group(447,254,.97,5,()=>pip('laugh'))
        group(742,281,1.04,15,f)
        group(960,363,.56,-8,()=>basket(1))
        ray(615,171,.9,-34)
      }else{
        group(425,234,1.06,-6,()=>pip('oh'))
        group(749,275,1.16,0,f)
        group(963,355,.58,-12,()=>basket(3))
        for(const [x,y] of [[599,208],[849,140],[936,256]])spark(x,y,.85)
      }
      group(553,450,.72,-8,littleBug)
    }else if(i===3){
      shape('M-3 262 Q450 305 1200 413V535H-3Z','#abce45')
      group(424,186,1,7,()=>pip('oh'))
      ray(513,136,.96,21,'#fffdea')
      ground(809,414,1)
      // The apple is a movable foreground layer on this page.
      line('M512 326l115 15 M563 352l88 16M584 302l35 3','#fffbd9',8)
    }else if(i===4){
      group(380,258,.75,-8,pip)
      ground(605,406,1)
      group(603,313,.85,14,apple)
      group(805,234,.95,-4,rabbit)
      ray(663,158,.82,-14)
    }else{
      picnicCloth()
      group(425,279,.74,0,()=>pip('laugh'))
      group(810,237,.88,5,rabbit)
      group(605,301,.87,0,basket)
      group(496,398,.32,-27,pear);group(694,407,.36,-3,apple);group(596,411,.27,7,berries)
      ;[[444,135],[579,111],[737,95],[662,183]].forEach(([x,y])=>spark(x,y,.88))
    }
  }else if(i===0){
    group(426,301,.72,0,pip)
    daisy(738,350,2.62,-3,vanilla,121)
    group(692,172,1,-6,()=>bee(true))
  }else if(i===1){
    group(468,236,1.08,-4,()=>pip('oh'))
    daisy(882,379,1.56,24,vanilla,154)
    group(730,264,.79,-18,()=>mirror(bee))
    for(let j=0;j<10;j++)raindrop(524+j*36,r(71,202),r(.52,.93))
  }else if(i===2){
    group(430,276,.88,0,pip)
    leaf(751,231,1.55,-34)
    ray(603,144,.9,-20)
  }else if(i===3){
    group(488,336,.69,-4,pip)
    group(721,337,.64,4,()=>mirror(bee))
    line('M580 128Q545 252 568 424','#38733e',12)
    leaf(604,137,2.27,4)
    raindrop(384,104,.78);raindrop(895,220,.75)
  }else if(i===4){
    group(434,292,.74,-4,pip)
    group(769,315,.73,5,()=>mirror(bee))
    leaf(526,430,.88,3)
    cloud(813,225,.53)
  }else{
    group(479,320,.73,-4,()=>pip('laugh'))
    group(751,303,.71,4,()=>mirror(bee))
    cloud(313,331,.66);cloud(916,323,.78)
    ;[[355,203],[904,209],[688,223]].forEach(([x,y])=>spark(x,y,.88))
  }
  frame(i)
}
function picnicCloth(){
  const p=shape('M256 338L910 328L1072 480L183 495Z',vanilla)
  inside(p,()=>{
    for(let i=0;i<20;i++)line('M'+(208+i*41)+' 330l'+(-52+i*6)+' 200','#ff462853',21)
    for(let i=0;i<5;i++)line('M125 '+(343+i*37)+'l997 -17','#ff442954',18)
  })
}
function spark(x,y,s){group(x,y,s,12,()=>shape('M0 -24Q3 -2 17 0Q3 3 -1 22Q-5 1 -19 1Q-2 -4 0 -24',vanilla))}
function start(w,h,zoom){
  scale=zoom;canvas=createCanvas(w*scale,h*scale);ctx=canvas.getContext('2d');ctx.scale(scale,scale)
}
// Fractal paper fibres and hand-cut edge wobble. Deterministic across builds.
function texture(){
  const {width:w,height:h}=canvas
  const im=ctx.getImageData(0,0,w,h)
  const src=im.data.slice(),out=im.data
  let noise=new Float32Array(512*512)
  for(let i=0;i<noise.length;i++)noise[i]=r(-1,1)
  function n(x,y){
    let a=x|0,b=y|0,u=x-a,v=y-b
    let l=a&511,t=(b&511)*512,rt=(a+1)&511,bt=((b+1)&511)*512
    return (1-v)*((1-u)*noise[t+l]+u*noise[t+rt])+v*((1-u)*noise[bt+l]+u*noise[bt+rt])
  }
  for(let y=0;y<h;y++){
    for(let x=0;x<w;x++){
      let u=x/scale,v=y/scale
      const i=(y*w+x)*4,fine=r(-1,1)
      let dx=Math.round(scale*(.69*n(u*.31,v*.28)+.48*n(u*1.6,v*1.4)+.77*n(u*.067,v*.066)))
      let dy=Math.round(scale*(.72*n(u*.31+51,v*.32)+.48*n(u*1.5,v*1.7+18)+.82*n(u*.07+13,v*.065)))
      let j=(Math.max(0,Math.min(h-1,y+dy))*w+Math.max(0,Math.min(w-1,x+dx)))*4
      const a=n(u*.17,v*.2),b=n(u*.07,v*.09),c=n(u*.97,v*.91)
      let d=fine*11+a*9+b*7+c*12+n((u+v)*.08,v*1.77)*4+n(u*.034,v*.034)*6
      if(c+fine>1.56)d+=24
      for(let k=0;k<3;k++)out[i+k]=src[j+k]+d*(src[j+k]>238?.44:.96)
      out[i+3]=src[j+3]
    }
  }
  ctx.putImageData(im,0,0)
}
function finish(name,q=88){
  texture()
  fs.mkdirSync('assets/art',{recursive:true})
  fs.writeFileSync('assets/art/'+name+'.webp',canvas.toBuffer('image/webp',q))
}
const stickers={
  moon:()=>moon(0,0,1.27),bug:()=>group(8,0,1.24,-12,bug),grass,home:()=>group(0,42,.82,3,house),door:()=>group(0,19,1.33,0,door),
  pip:()=>group(74,-4,.69,1,pip),
  apple,pear,blueberries:berries,rabbit:()=>group(7,6,.79,1,rabbit),
  leaf:()=>leaf(0,3,1,-24),picnic:()=>group(0,9,1.12,0,basket),
  bee:()=>group(0,20,1.2,-10,bee),sun:()=>group(0,0,1.47,0,sun),
  flower:()=>daisy(-9,-51,1.58,-9,vanilla,104),
  rain:()=>{cloud(-10,-40,.86,'#8db8d8');for(let j=0;j<7;j++)raindrop(-86+j*26,32+j%2*48,.84)},
  rainbow:()=>{arc(1,52,.43);cloud(-110,55,.32);cloud(100,55,.33)},
  star:()=>{
    const p=shape('M-23 -121Q0 -164 22 -121L59 -62L123 -50Q163 -42 133 -6L86 43L91 110Q92 144 55 126L-3 97L-66 124Q-105 139 -97 99L-86 37L-139 -17Q-166 -49 -120 -55L-54 -64Z',tint(0,-107,0,132,'#ffe456','#ffcb1d','#ffa01b'))
    daub(p,-132,-135,280,278)
    eye(-42,2,9);eye(39,2,9);cheeks(-66,25,14);cheeks(64,25,14);line('M-17 25Q-2 48 17 23',brown,7)
  },
  logo:()=>group(-3,38,1.11,6,()=>{inside(new Path2D('M-135 -185H120V55Q-10 176 -112 41Z'),pip)}),
  ladybug:()=>group(0,10,4,2,littleBug),
  sprig:()=>{stem(-40,126,1,21,['#7eb544','#5b9d39']);daisy(60,-59,1.33,12,vanilla,164)}
}
const args=process.argv.slice(2)
if(!args.length||args.includes('story')||args.includes('portrait'))for(let b of books)for(let i=0;i<b.pages.length;i++){
  if(b.genre)continue
  if(args.includes('worlds')&&!independent(b.id))continue
  if(args.includes('new')&&!b.long)continue
  if(!args.includes('portrait')){portrait=false;start(1200,520,b.long?1.25:1.5);scene(b.id,i);finish(b.id+i,b.long?76:81)}
  portrait=true;start(980,810,b.long?.9:1);ctx.translate(-110,150);scene(b.id,i);finish('small-'+b.id+i,b.long?77:81);portrait=false
}
if(!args.length||args.includes('icons'))for(const [name,fn] of Object.entries(args.includes('worlds')?worlds.stickers:args.includes('new')?longer.stickers:{...stickers,...longer.stickers,...worlds.stickers})){
  seed=732;start(334,334,1);group(167,167,1,0,fn)
  finish(name,85)
}
if(!args.length||args.includes('trim')){
  for(const sign of [-1,1]){
    seed=sign+130
    start(220,320,2)
    group(sign===1?0:220,0,sign,0,()=>{
      stem(27,339,1.11,2,['#9bc856','#83af49'])
      stem(55,332,.72,30,['#88b953','#b3d559'])
      leaf(62,313,.93,-9,['#bbd851','#84b944','#68a137'])
      daisy(45,225,.96,11,sign===1?'#ffce32':'#fffef1',151)
      daisy(122,274,.63,10,sign===1?'#fffef1':'#ffcb36',160)
      if(sign===-1) group(39,151,.65,27,littleBug)
    },1)
    finish(sign===1?'left':'right',87)
  }
  start(200,200,1)
  ctx.fillStyle='#d4ad77';ctx.fillRect(0,0,200,200)
  finish('grain',86)
}

if(!args.length||args.includes('pack')){
  for(let mask=0;mask<8;mask++){
    seed=904
    start(306,266,1.5)
    group(153,147,1.05,0,()=>basket(mask))
    finish('bag'+mask,88)
  }
}

if(!args.length||args.includes('app'))for(const px of [192,512]){start(512,512,1);ctx.fillStyle='#ffefb5';ctx.fillRect(0,0,512,512);group(250,283,1.8,4,pip);texture();const scaled=createCanvas(px,px);scaled.getContext('2d').drawImage(canvas,0,0,px,px);fs.writeFileSync('assets/icon-'+px+'.png',scaled.toBuffer('image/png'))}

if(!args.length||args.includes('covers')){
  const covers=makeCovers({group,mirror,shape,dot,oval,line,daisy,leaf,cloud,worlds,spark,halo,moon,bug,bee,pip,apple,littleBug,stem,cast:longer.stickers,ctx:()=>ctx,tint,r,pick})
  for(const [name,draw] of Object.entries(covers.scene)){
    seed=205;start(460,588,1);draw();finish('cover-'+name,86)
  }
  start(1540,52,1);covers.plank();finish('plank',91)
}

if(!args.length||args.includes('expedition')){
 const {drawCollection}=await import('./expedition.mjs')
 drawCollection({group,shape,oval,dot,line,shadow,tint,ctx:()=>ctx,cast:{...stickers,...longer.stickers,...worlds.stickers},cloud,daisy,r,pick,halo,spark,leaf,stem,start,finish,seed:x=>{seed=x},eye,cheeks,grin,daub})
}

if(!args.length||args.includes('cases')){
 const {caseArt}=await import('./case-art.mjs')
 caseArt({group,shape,oval,dot,line,shadow,tint,ctx:()=>ctx,cast:{...stickers,...longer.stickers,...worlds.stickers},cloud,daisy,r,pick,halo,spark,leaf,stem,start,finish,seed:x=>{seed=x},eye,cheeks,grin,daub,inside})
}
