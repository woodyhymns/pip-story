import {GlobalFonts} from '@napi-rs/canvas'

// A front cover is a separate illustration, sized for small fingers on the shelf.
export function makeCovers(tools){
  const {group,mirror,shape,dot,oval,line,daisy,leaf,cloud,worlds,spark,halo,moon,bug,bee,pip,apple,littleBug,stem,cast,ctx,tint,r,pick}=tools
  const white='#fff8d9',gold='#ffda43',green='#194d36',navy='#103b5d'
  const fonts=['lilita-one','chewy','bree-serif']
  for(const f of fonts)if(!GlobalFonts.registerFromPath('node_modules/@fontsource/'+f+'/files/'+f+'-latin-400-normal.woff2',f))throw Error('Unable to load '+f)
  function title(txt,y,max,size,color,f=0,a=0,x=236){
    const c=ctx()
    group(x,y,1,a,()=>{
      c.font=size+'px "'+fonts[f]+'"'
      c.textAlign='center';c.textBaseline='alphabetic'
      const w=c.measureText(txt).width
      if(w>max)c.scale(max/w,1)
      c.fillStyle='#63301f30';c.fillText(txt,0,3.5)
      c.fillStyle=color;c.fillText(txt,0,0)
    })
  }
  function base(c,d=c){
    shape('M-6 -5H466V597H-6Z',tint(25,0,304,598,c,d))
  }
  function dots(n,c){
    for(let j=0;j<n;j++)dot(r(0,460),r(0,590),r(1.5,4.5),c)
  }
  function stroke(x,y,a,b,c,w){line('M'+x+' '+y+'L'+a+' '+b,c,w)}
  function field(top,bottom,y){
    shape('M-10 '+y+' Q186 '+(y-122)+' 475 '+(y+9)+'V598H-10Z',top)
    shape('M-10 '+(y-16)+'Q275 '+(y+106)+' 475 '+(y-48)+'V598H-10Z',bottom)
  }
  function sprigs(palette=['#196850','#6da838']){
    for(let side of [1,-1])group(side>0?0:460,0,side,0,()=>{
      stem(29,627,.86,side*4,palette)
      daisy(48,518,.77,-15,white,240)
      daisy(95,577,.55,5,'#f67837',100)
    },1)
  }
  const scene={
    kite(){
      base('#7adbf1','#d9f7ee');dots(62,'#ffffff77')
      cloud(19,221,.41);cloud(413,144,.38);cloud(182,373,.32)
      field('#c7da47','#559f3a',491)
      title('Mia’s',112,320,113,'#12486a',1,-5,190)
      title('Kite',213,265,133,'#e63829',1,-5,174)
      line('M208 486Q332 448 351 281','#633f34',3.8)
      group(159,459,1.06,-7,worlds.cast.run)
      group(347,263,.87,19,worlds.cast.kite)
      line('M310 82q86 -27 101 6q14 32 -21 21q-19 -5 6 -23',white,5)
      daisy(354,526,.83,15,white,115);daisy(411,484,.52,17,'#ffb226',213)
    },
    shell(){
      base('#1398a3','#06496d');dots(87,'#afe9d661')
      field('#26ac9d','#ffd481',531)
      for(const [x,y,z] of [[411,79,.14],[62,202,.1],[374,253,.23],[381,308,.086],[105,146,.12],[111,468,.12]])group(x,y,z,0,worlds.cast.bubble)
      group(436,462,.88,8,worlds.cast.plant)
      group(55,515,.94,-6,worlds.cast.coral)
      group(196,356,1.01,13,worlds.cast.nori)
      group(318,485,.72,-6,worlds.cast.crab)
      title('The Walking',101,375,78,white,0,-3)
      title('Shell',214,336,140,'#ffcf59',1,1)
    },
    seed(){
      base('#ffe271','#fcaa31');dots(90,'#fffcca6a')
      field('#b9c835','#69993a',540)
      title('A Pocket',100,366,88,'#5c341e',2,-3)
      title('of Spring',188,382,97,'#375625',2,-3)
      group(247,472,1.24,-9,cast.sunflower)
      group(391,274,.33,7,()=>mirror(bee))
      group(122,489,.47,-13,()=>pip('laugh'))
      daisy(62,563,.65,9,white,150);daisy(391,537,.86,5,white,130)
    },
    dot(){
      base('#674a98','#ea777b')
      for(let i=0;i<35;i++)spark(r(7,461),r(5,412),r(.12,.55))
      group(399,250,.35,8,worlds.crescent)
      for(let j=0;j<9;j++){
        const x=j*61-12,y=r(300,442)
        shape('M'+x+' 597V'+y+'h67V597Z',pick(['#383562','#3f4177','#46335f']))
        for(let k=0;k<3;k++)for(let z=0;z<5;z++)stroke(x+9+k*19,y+17+z*35,x+9+k*19,y+29+z*35,pick(['#ffd660','#fd9968','#514475']),8)
      }
      field('#765687','#442d53',546)
      title('Dot’s Last',95,371,88,white,0,-3)
      title('Delivery',193,386,106,'#ffce49',0,-3)
      group(202,400,1.09,-6,worlds.cast.robot)
      group(335,477,.64,8,worlds.cast.parcel)
    },
    hat(){
      base('#ff9f74','#ffe6ac')
      dot(351,274,73,'#ffe369')
      cloud(80,277,.43);cloud(383,309,.33)
      for(let i=0;i<6;i++)group(0,364+i*49,1,0,()=>{
        shape('M-4 0Q49 33 108 0T220 0T332 0T465 0V99H-4Z',pick(['#2d9fac','#267f9e','#56c0b8']))
        stroke(38,19,89,21,'#fffdda66',5)
      })
      group(235,426,1.35,6,cast.ride||(()=>{group(0,-70,.64,-4,cast.mouse);group(0,35,1,180,cast.hat)}))
      title('The Hat',101,345,105,'#5a2c27',1,3);title('Boat',205,342,116,navy,1,3)
      line('M37 342q14 -30 39 -5t30 -1M363 402q16 -19 35 -1t42 -3',white,5)
    },
    picnic(){
      base('#fff9dd','#fceabf')
      title('Pip’s',113,317,118,'#3e7028',1,-4)
      title('Picnic',209,359,115,'#c2392a',1,-3)
      field('#a9cb35','#67a73e',467)
      group(306,354,1.06,4,apple)
      leaf(143,535,1.32,9)
      group(145,414,.76,-4,pip)
      group(288,525,.85,9,littleBug)
      daisy(384,490,.78,-7,white,170);daisy(414,564,.72,7,'#f98047',100)
      group(65,63,.33,-13,bee)
    },
    night(){
      base('#182854','#413886');dots(148,'#ffe892ae')
      for(let j=0;j<21;j++)spark(r(6,454),r(4,575),r(.25,.68))
      moon(102,297,.58)
      field('#17425c','#0d544b',492)
      halo(306,336,159,'#f9c828b0')
      group(309,315,.78,-13,()=>mirror(bug))
      group(204,435,.65,-9,()=>pip('oh'))
      title('One Little',99,370,91,white,2,-4)
      title('Light',200,329,119,gold,2,-4)
      sprigs(['#207462','#34957f'])
    },
    beat(){
      base('#14574a','#62af77');dots(91,'#accf624b')
      title('The Missing',109,389,85,white,0,-3)
      title('Beat',213,314,131,'#ffcc38',0,-3)
      for(const [x,y,a] of [[84,304,-11],[394,240,14],[373,383,8]]){
        group(x,y,1,a,()=>{oval(-11,0,18,13,'#ffd156');line('M6 0v-57l22 9','#ffd156',9)})
      }
      group(242,347,.93,4,cast.frog)
      group(224,540,1.26,0,cast.drum)
      group(12,511,.86,-17,cast.fern);group(442,529,1,21,cast.fern)
    },
    rain(){
      base('#b8e8de','#73bcd8')
      for(let j=0;j<40;j++){
        let x=r(8,458),y=r(205,550);stroke(x,y,x-9,y+22,'#fffcea99',5)
      }
      title('Room',110,357,121,'#225975',0,-3)
      title('for Two',196,332,99,'#225975',1,2)
      field('#aece4a','#7db13d',520)
      line('M238 279L241 512','#48832d',10)
      leaf(231,286,1.23,-2)
      group(170,412,.55,0,pip);group(339,435,.57,0,()=>mirror(bee))
      daisy(376,542,.72,11,white,135)
    },
    case(){
      base('#a9ddf1','#5ab3d4');dots(88,'#ffffff70')
      title('The Missing',105,389,78,'#203c65',2,2)
      title('Star',211,315,128,'#c23425',0,-4)
      for(let i=0;i<8;i++)spark(r(12,452),r(222,580),r(.32,.89))
      group(125,493,.69,-29,cast.tracks)
      stroke(323,430,439,566,'#542d29',55);stroke(323,430,434,559,'#d54c27',36)
      dot(218,381,159,'#203653');dot(218,381,148,'#e6fbfe');dot(218,381,133,'#5ba5ce')
      group(218,370,.86,11,cast.ice);spark(261,304,1.22)
      line('M98 336Q120 277 166 259','#fffcec',11)
    }
  }
  function plank(){
    shape('M-2 -2H1550V54H-3Z',tint(0,0,0,54,'#e4a15b','#f7c989','#c47c3b','#e29b50','#ca803f'))
    for(let j=0;j<122;j++){
      const x=r(-286,1499),y=r(0,49),d=r(55,441)
      line('M'+x+' '+y+'q'+d*.31+' '+r(-10,9)+' '+d+' 0',pick(['#ae5e193d','#ffe7b335','#754a2128']),r(.8,2))
    }
    for(const x of [178,641,904,1321]){
      const y=r(24,42)
      oval(x,y,13,3,'#86491755')
      for(let j=0;j<3;j++)line('M'+(x-42-j*16)+' '+y+'q35 -'+(8+j*3)+' '+(86+28*j)+' 1q-51 '+(9+j*4)+' -'+(86+j*28)+' -1','#8d4c1c3f',1.2)
    }
    stroke(0,22,1540,22,'#ffe5b5bf',2)
    stroke(0,23,1540,23,'#92421499',1.6)
  }
  return {scene,plank}
}
