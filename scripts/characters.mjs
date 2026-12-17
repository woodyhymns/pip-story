// Original paper cut-outs. Coordinates are centred on a roughly 270px square.
export function characters({group:G,shape:P,oval:O,dot:D,line:L,eye,cheeks,grin,tint:T,daub,halo,cloud,ctx,spark,cast}){
 const ink='#38243b',cream='#fff4cf',red='#e54b39',yellow='#ffcc34',ocean='#1979a4',dark='#273557',green='#449a65',mint='#8ad598'
 const tone=(a,b)=>T(-20,-110,27,118,a,b)
 const stroke=(x,y,X,Y,c,w)=>L('M'+x+' '+y+'L'+X+' '+Y,c,w)
 const box=(x,y,w,h,c,r=9)=>{let z=ctx();z.beginPath();z.roundRect(x,y,w,h,r);z.fillStyle=c;z.fill()}
 const pair=fn=>{for(const j of [-1,1])fn(j)}
 function face(x,y,s=1){G(x,y,s,0,()=>{pair(j=>{eye(j*40,0,8);cheeks(j*56,19,11)});grin(0,14,.58)})}
 function tuft(x,y,s,c){G(x,y,s,0,()=>P('M-23 4Q-42 -37 -14 -16Q-9 -44 5 -21Q29 -42 18 5Z',c))}
 function feet(c){pair(j=>O(38*j,112,33,16,c,j*9))}
 function bear(lion=false){
   const fur=lion?'#ffb82b':'#b76536'
   feet(fur)
   O(0,51,72,77,fur)
   pair(j=>O(69*j,52,21,51,fur,34*j))
   if(!lion){
    P('M-64 13Q-91 48 -78 88Q0 112 78 88Q88 41 57 13Z',ocean)
    L('M-52 53H49',cream,4)
   }
   G(0,-43,lion?.86:1,lion?-4:5,()=>{
    if(lion){D(0,0,121,'#c54923');for(let n=0;n<13;n++)G(0,0,1,n*360/13,()=>O(0,-104,35,32,n%2?'#e76024':'#f17925'))}
    pair(j=>{D(71*j,-57,32,fur);D(71*j,-57,18,'#ef8767')})
    O(0,0,101,85,tone(lion?'#ffdd40':'#e49652',fur))
    pair(j=>{eye(j*45,-2,8);cheeks(j*66,20,14)})
    O(0,33,49,37,cream)
    O(0,21,19,13,ink);L('M0 27V44M-21 42Q-15 55 0 43Q14 55 21 42',ink,4)
    if(lion)pair(j=>{for(let n=0;n<3;n++)stroke(j*32,27+n*9,j*83,18+n*18,ink,2.4)})
   })
 }
 function shadowMouse(c){
   O(0,47,68,84,c);D(-48,-56,43,c);D(51,-56,43,c);O(0,-22,65,60,c)
   L('M51 80Q127 58 90 15Q74 -3 88 -15',c,10);L('M-32 53Q-89 44 -106 8',c,26);D(-106,9,20,c)
 }
 function boot(c){
   P('M-89 -107H25L31 20Q115 15 121 78Q124 106 77 108H-87Z',c)
   box(-98,-123,139,32,'#ff9f29');box(-93,88,214,28,dark)
   L('M-64 -66V16',cream+'a8',10);D(-17,37,19,yellow)
 }
 function sock(){
   P('M-42 -129H62L61 46Q60 106 -6 113L-90 116Q-143 98 -122 57L-39 23Z',cream)
   box(-49,-129,116,29,red,6)
   for(let y=-81;y<25;y+=41)box(-41,y,103,23,'#16a89b',2)
   P('M-86 43Q-52 64 -69 114L-93 116Q-148 88 -118 55Z',red)
   P('M19 111Q-17 43 61 31Q65 94 19 111Z',yellow)
 }
 function wing(){
  P('M-118 69Q-87 -82 134 -116Q117 -54 59 -21L127 -42Q98 19 37 36L96 31Q45 110 -89 100Z',tone('#fff19c','#ef9421'))
  L('M-87 70Q-34 -2 82 -74M-65 61Q-12 32 60 -1M-52 70L35 58','#cf7926',7)
 }
 function lamp(on){
  if(on)halo(0,1,192,'#ffdc77ae')
  L('M-37 -56Q-71 -147 2 -141Q66 -148 39 -52',dark,14)
  box(-73,-74,146,173,dark,32);box(-54,-56,108,143,on?yellow:'#a5c7db',18)
  box(-97,87,194,38,red)
  P('M-100 -58L-48 -103L47 -103L98 -58Z',red)
  if(on)G(0,17,.8,0,()=>parts.flame())
  L('M-38 -31V-8',cream,7)
 }
 const parts={
  fox(){
    P('M-24 81Q-127 140 -145 -22Q-61 -29 -24 81Z',tone('#ffb645','#d94921'))
    P('M-145 -22Q-101 -26 -81 1L-105 -2L-95 27L-124 21L-136 33Z',cream)
    feet(ink);O(0,51,67,78,'#ec5b21');O(10,66,37,55,cream)
    G(0,-43,.97,-4,()=>{
     pair(j=>G(0,0,j,0,()=>{
      P('M30 -46L94 -108L99 -2Z','#ea5928');P('M61 -41L86 -78L88 -22Z',ink)
     },1))
     P('M-124 32Q-101 -85 -10 -77Q93 -93 126 29L15 101Z',tone('#ffa72b','#df4118'))
     P('M-127 27Q-49 -4 12 55Q59 -5 130 27Q76 78 11 98Q-80 74 -127 27Z',cream)
     eye(-34,10,9);eye(62,8,9);O(16,54,18,12,ink);cheeks(-66,38,14);cheeks(83,33,13)
    })
    L('M-48 29Q-1 47 53 18','#168d91',19);P('M-36 28L-86 95L-58 109L-25 35Z','#16a8a0')
  },
  owl(){
   feet('#fb8b20');O(0,7,105,115,tone('#b36694','#4f3d78'))
   P('M-93 -30L-107 -128L-25 -79L110 -130L94 -3Z','#773f67')
   O(0,53,64,65,'#efac6c')
   for(let n=-1;n<=1;n++)for(let y of [50,76])L('M'+(n*31-10)+' '+y+'q10 16 20 0','#ae654c',5)
   pair(j=>{O(87*j,44,31,68,'#604678',-24*j);D(47*j,-29,54,cream);D(47*j,-31,32,'#ffd656');eye(44*j,-33,19)})
   P('M-18 6L2 31L20 5L2 -5Z','#f36b16')
  },
  bird(){
   P('M-64 18L-147 -73L-142 14L-102 43Z',ocean)
   O(0,17,93,77,'#1c97bb');D(58,-37,63,'#37b9bf')
   P('M103 -46L156 -25L106 -13Z',yellow);eye(81,-42,10)
   O(-34,16,69,34,'#135e9c',19);L('M-74 1L-24 23M-50 -9L-14 10','#60c8df',6)
   pair(j=>stroke(j*25,80,j*25-2,118,'#be5b27',10))
  },
  snail(){
   L('M-121 85Q106 118 90 -5','#84bb3c',49)
   pair(j=>{stroke(91+11*j,-7,86+30*j,-66+12*j,green,8);D(86+30*j,-66+12*j,14,'#93c539');eye(86+30*j,-67+12*j,7)})
   D(89,3,46,'#ace155');grin(99,0,.61)
   D(-40,-12,93,tone('#ffc633','#ea5829'))
   L('M-93 53Q-144 -36 -69 -71C13 -109 63 18 -6 40C-74 72 -104 -22 -52 -34Q-8 -46 -17 -3Q-21 16 -42 0','#b44832',14)
  },
  whale(){
   P('M-96 9Q-148 -9 -146 -79Q-95 -58 -91 -26Q-59 -93 -36 -89Q-40 -21 -78 15Z','#2a82ae')
   const p=P('M-117 -20Q-78 30 -54 -29C-23 -131 133 -122 141 -9C155 118 -75 159 -117 -20Z',tone('#56d0d4','#156bb1'))
   daub(p,-98,-84,218,188,40)
   P('M-72 57Q28 102 137 24Q102 140 -72 57Z',cream)
   O(-22,50,31,52,'#14568c',39);eye(68,-12,10);cheeks(52,12,14)
   L('M99 27Q120 35 134 18',ink,4)
   L('M22 -95Q23 -125 -8 -130M22 -95Q35 -131 64 -127','#79dbef',11)
  },
  dragon(){
   P('M-13 97Q-122 152 -150 18Q-98 69 -29 32Z',green)
   G(-83,-9,.51,-104,wing)
   feet('#177b69');O(2,52,73,78,green);O(26,68,43,57,'#c5e252')
   for(let y=49;y<112;y+=21)stroke(-5,y,54,y,'#87b334',6)
   P('M-98 -48L-120 -129L-55 -91L-9 -153L28 -100L86 -146L73 -47Z','#f59b24')
   D(-9,-36,89,tone('#a8de55','#329c60'))
   O(52,-2,84,54,'#8fcd52');eye(-30,-60,12);eye(47,-66,10)
   pair(j=>O(92+j*17,-23,7,10,'#287753',18))
   cheeks(-44,-9,18);L('M34 11Q64 46 123 20',ink,6)
   P('M45 22L46 47L62 29L94 28L104 47L111 24Z',cream)
  },
  bear:()=>bear(),lion:()=>bear(true),
  penguin(){
   feet('#ff8e21');O(0,-1,95,131,dark);tuft(-7,-119,.72,dark)
   pair(j=>O(j*90,41,28,72,ink,-28*j))
   O(0,44,73,81,cream)
   pair(j=>{D(j*36,-35,43,cream);eye(j*35,-45,10);cheeks(j*51,-22,11)})
   P('M-26 -20L0 -2L30 -20L0 -37Z','#f39216')
   L('M-71 10Q0 38 72 10',red,16);stroke(42,23,57,73,red,19)
  },
  fish(){
   P('M-68 2L-135 -83Q-157 0 -135 82Z','#ef6d3d')
   P('M-63 -28Q-25 -109 39 -92L62 -30Z',red)
   O(18,0,107,71,'#fb9c23');O(-10,7,36,50,'#ee5c38',-18)
   eye(76,-16,12);L('M83 20q19 14 35 -4',ink,5)
  },
  lamp:()=>lamp(true),darklamp:()=>lamp(false),
  wing,boot:()=>boot(red),sock,
  shadow:()=>shadowMouse('#392b57'),shadebird:()=>P('M-6 71Q-119 19 -144 -99Q-48 -78 0 -16Q57 -87 142 -78Q100 22 25 54L65 113L-53 110Z','#3f315b'),
  shadeleaf:()=>P('M-141 65Q-91 -108 132 -92Q95 82 -141 65Z','#3f315b'),
  jaws:()=>P('M-126 -88L133 -72L81 -4L60 -47L20 8L-5 -42L-44 0L-64 -32L-80 28L-41 12L-7 52L22 7L55 48L83 12L137 72L-121 96Z','#3f315b'),
  egg(){O(0,28,91,99,cream);P('M-91 27C-76 -161 55 -185 91 27Z',cream);for(const [x,y,d] of [[-36,54,14],[39,16,9],[-3,-53,12],[39,76,8],[-49,-16,8]])D(x,y,d,'#b5c1ad')},
  roundrock:()=>O(0,19,97,101,tone('#c1cbd9','#687b94')),
  blanket(){box(-122,-78,244,155,'#ce414b',24);for(let i=-2;i<=2;i++)stroke(i*49,-74,i*49,86,'#f59164',12);for(let y=-47;y<71;y+=40)stroke(-117,y,117,y,'#fff0b284',14)},
  cloud:()=>cloud(-9,25,.96,'#b4cbe7'),
  letter(){box(-130,-88,260,176,'#f8db9d');P('M-129 -80L0 2L130 -80V84H-129Z',cream);L('M-127 83L-18 -11H18L128 83','#e5bb79',5);P('M-129 -87L0 32L129 -87Z','#ffedbe');D(0,10,23,red);D(0,10,13,'#f5894d')},
  pot(){P('M-103 -46H104L75 111H-76Z',tone('#ffaf67','#c3472c'));box(-124,-88,248,57,'#df5438');O(0,-82,120,26,'#703228');L('M-76 32L-50 -6L-16 32L13 -6L43 32L75 -6',cream,10)},
  trail:()=>L('M-128 38C-48 -86 -40 81 6 7Q51 -96 64 -36T118 7',cream,10),
  yes(){const c=ctx();c.font='66px chewy';c.fillStyle=ink;c.fillText('Yes!',-57,5);L('M-79 27Q-36 37 103 25',cream,8)},
  glitter(){for(let i=0;i<14;i++)G((i%5-2)*48,Math.floor(i/5)*37-39,.52,8*i,()=>spark(0,0,1.4))},
  pie(){
    O(0,17,139,96,'#b94d27');O(0,-7,136,87,'#ed8934')
    for(let i=0;i<21;i++)D(Math.cos(i*.2992)*122,Math.sin(i*.2992)*77-8,17,'#ffcb58')
    O(0,-11,112,72,'#ffb53e')
    for(const j of [-1,0,1])O(j*41,-37,6,18,'#b65d29',j*32)
  },
  hatch(){box(-74,-72,148,146,'#8c3422',3);box(-63,-62,126,123,'#e97926',3);D(32,9,11,cream)},
  tent(){P('M-151 99L-14 -123L147 99Z','#ffb020');P('M-63 99L-12 -62L49 99Z',dark)},
  clay:()=>D(0,0,109,tone('#ff945b','#c43e29')),
  clayboat(){P('M-144 -49Q-109 173 80 84Q141 51 144 -49Z','#dc5b2b');O(0,-52,144,49,'#ffa060');O(0,-52,125,30,'#9f422a')},
  splash(){pair(j=>{for(let i=0;i<4;i++)O(j*(47+i*25),-91+i*16,10,27,'#b8f1f3',j*(i*12+9))})},
  waves(){for(let x=-92;x<49;x+=57)L('M'+x+' -72q74 72 0 144',cream,13)},
  drop(){const p=D(0,0,109,tone('#ffffff75','#47d8e425'));L(p,'#99e5f2',9);L('M-81 -17Q-66 -72 -20 -82','#ffffffec',16);O(51,69,20,7,cream,-36)},
  magnet(){L('M-88 -109V2A88 88 0 0 0 88 2V-109',red,57);pair(j=>box(j*88-29,-135,58,66,'#ced9dd',3))},
  key(){L('M-32 6L118 6M55 6V47M103 6V49','#52647e',36);L('M-32 1L118 1M55 1V42M103 1V44','#c1dbea',23);D(-71,0,65,'#547393');D(-71,-5,61,'#bad5df');D(-77,-5,28,dark)},
  button(){D(0,0,112,'#174879');D(0,-7,108,'#459fcb');D(0,-7,83,'#2766ac');pair(j=>pair(k=>D(29*j,29*k-7,14,ink)))},
  buttons(){for(let n=0;n<13;n++)G((n%5-2)*62+17*(n%2),Math.floor(n/5)*42-39,.29,n*17,parts.button)},
  plane(){P('M-147 -101L152 -11L-95 111L-57 17Z',cream);P('M-55 17L147 -12L-32 61L-91 110Z','#8ac7da');P('M-75 8L147 -12L-18 -24Z','#dae6ed');L('M-128 -74L-44 -36',red,10)},
  pillow(){P('M-135 -91Q0 -61 135 -90Q105 -7 136 91Q5 68 -136 91Q-107 -4 -135 -91Z',cream);L('M-107 -65Q0 -46 110 -65M-111 67Q-4 47 105 67','#ef916a',6)},
  gold:()=>{halo(0,0,123);D(0,0,72,'#ffc032')},
  towerlight(){P('M-42 -70H42L85 133H-86Z',cream);P('M-53 -2L49 -50L60 8L-64 54Z',red);box(-62,-111,125,55,dark);P('M-79 -108L-4 -151L79 -108Z',red)},
  ticket(){box(-142,-74,284,152,yellow,25);for(let i=-54;i<64;i+=22)stroke(65,i,65,i+9,'#a54029',6);G(-36,0,.4,0,cast.train)},
  book(){box(-145,-84,290,182,'#b0462f',15);P('M-133 -95Q-55 -121 0 -81Q61 -123 136 -95V69Q63 43 0 78Q-61 45 -133 69Z',cream);L('M0 -76V71','#dcb57c',6)},
  nose(){O(0,0,101,70,mint);pair(j=>O(j*45,-8,15,21,green))},
  redDoor(){P('M-95 131V-42A95 96 0 0 1 95 -42V131Z',red);D(53,48,14,yellow);box(-108,116,212,20,'#773034')},
  wall(){for(let y=0;y<4;y++)for(let i=0;i<4;i++)box(-157+i*82-y%2*34,-68+y*44,79,42,i%2?'#b95431':'#d96a42',4)},
  candle(){box(-22,-103,44,217,'#30acaf',4);for(let n=-60;n<101;n+=41)stroke(-20,n,20,n-19,cream,14);stroke(0,-104,0,-125,ink,6)},
  flame(){halo(0,0,162);P('M-4 -104Q98 12 8 80Q-82 71 -4 -104Z','#f76a20');O(0,23,22,41,yellow)},
  cake(){
   box(-122,-58,244,162,'#bb5735',28);box(-122,18,244,24,'#fff5dc')
   O(0,-62,122,54,'#ff969d');for(let i=-4;i<=4;i++)O(i*26,-35+Math.abs(i%2)*4,18,i%2?47:31,'#ff969d')
   for(let i=-3;i<=3;i++)D(i*30,-65+Math.sin(i*8)*15,8,i%2?red:cream)
   face(0,44,.8)
  },
  puff:()=>cloud(-11,16,1,cream),socks(){for(let i=0;i<8;i++)G(i%4*72-106,Math.floor(i/4)*109-50,.38,i%2?14:-14,sock)},
  starsocks(){for(let j=0;j<5;j++)G(0,0,1,j*72,()=>G(0,-106,.34,180,sock))},
  stool(){pair(j=>stroke(j*62,0,j*85,110,'#984125',26));box(-116,-41,232,54,'#e15f36',20);O(0,-38,117,40,'#ed943c')}
 }
 return parts
}
