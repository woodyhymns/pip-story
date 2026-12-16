// Three independent picture-book worlds. Reuse only the paper and paint tools.
export function makeWorlds(tools){
  const {r,pick,group,mirror,shape,line,dot,oval,shadow,tint,daub,eye,cheeks,grin,cloud,leaf,daisy,ray,halo,spark,inside,grass,rock}=tools
  const paper='#fff6d9',dark='#352037',scarlet='#f04731',gold='#ffd134'
  function stroke(x,y,u,v,c,w){line('M'+x+' '+y+'L'+u+' '+v,c,w)}
  function ellipse(x,y,w,h,c,other=c,a=0){
    let p
    shadow(3,()=>p=oval(x,y,w,h,tint(x,y-h,x+5,y+h,c,other),a))
    daub(p,x-w,y-h,2*w,2*h,25)
  }
  function mia(mood){
    const moving=mood==='run',wonder=mood==='think'
    const hair='#392035',skin='#eea06e',coat='#e94832'
    for(const i of [-1,1]){
      const x=i*35,end=moving?i*80:x+5
      stroke(x,88,end,151,'#253b60',24)
      group(end,154,1,moving?i*29:0,()=>{
        shape('M-16 -21H17V-4Q47 -7 43 14H-16Z','#ffae15')
        stroke(-12,15,41,15,'#7f3831',6)
      })
    }
    for(const i of [-1,1]){
      const x=i*97,y=i>0&&moving?-5:67
      stroke(i*36,10,x,y,skin,26)
      stroke(i*36,10,x*.87,y*.87,coat,34)
      dot(x,y,17,skin);dot(x+8,y-11,8,skin)
    }
    const dress=shape('M-53 -16Q0 -37 51 -17L81 99Q-2 117 -80 98Z',tint(-17,-3,2,112,'#ff6552','#d9352e'))
    daub(dress,-78,-8,161,122,40)
    shape('M-39 -5L0 29L42 -5Z',paper)
    for(let i=0;i<3;i++)dot(4,38+i*23,6,'#ffeccc')
    group(2,-74,1,wonder?-10:4,()=>{
      for(let i of [-1,1]){
        oval(i*82,-16,33,48,hair)
        for(let j=0;j<4;j++)oval(i*(103+j*7),11+j*20,22-j*3,26-j*2,hair,17*i)
        dot(i*124,81,13,gold)
        shape('M'+(i*123)+' 86l-12 31h31Z',hair)
      }
      ellipse(0,0,107,103,hair,'#231927')
      dot(-92,24,21,skin);dot(95,24,20,skin)
      ellipse(5,11,91,80,'#ffd09a','#f2a56b')
      shape('M-94 -51Q-64 -105 21 -83Q80 -78 102 -15Q83 1 42 -39Q32 -7 -7 -1L1 -28Q-31 0 -92 7Z',hair)
      eye(-20,18,8);eye(56,15,8)
      cheeks(-46,38,15);cheeks(74,34,12)
      if(wonder)oval(21,48,7,10,dark);else grin(21,41,.78)
      daisy(-76,-51,.52,-10,gold)
    })
  }
  function kite(){
    line('M5 121C85 163 110 85 176 164',gold,8)
    for(const [x,y,a] of [[39,136,17],[90,126,-19],[146,138,29]])group(x,y,1,a,()=>shape('M-5 2L-19 -16L18 -19L7 3L20 19L-18 19Z','#ffad19'))
    shadow(5,()=>shape('M0 -132L105 -26L0 132L-104 -26Z','#f24335'))
    shape('M0 -132L105 -26H0Z','#ff8151');shape('M-104 -26H0V132Z','#c22934')
    line('M0 -121V124M-99 -25H100','#fff1bc',4)
    spark(33,9,.81)
  }
  function ribbon(){
    line('M0 -92Q-14 -35 12 117M0 -94Q-48 -22 -32 89',scarlet,19)
    shape('M-56 -126L0 -100L56 -132L51 -62L-3 -91L-55 -61Z','#fa574d')
    dot(0,-97,15,'#bd2433')
  }
  function flag(){
    stroke(-68,-129,-68,124,'#915130',10);dot(-68,-128,10,'#ffd143')
    shape('M-65 -116C20 -140 49 -66 123 -94L113 4C47 29 8 -41 -65 -8Z',tint(0,-115,20,-11,'#2482c2','#1b529b'))
    spark(21,-64,1.23)
  }
  function bubble(){
    dot(0,0,112,'#d6faff4f')
    line('M-107 0A107 107 0 1 0 107 0A107 107 0 1 0 -107 0',tint(-76,-59,44,70,'#f9ffff','#87d2ec','#fbbce1'),11)
    line('M-77 -14Q-66 -67 -20 -77','white',14)
    dot(14,-70,9,'#fffdf4');line('M36 74Q66 63 78 31','#ffd88c',7)
  }
  function gate(){
    for(let i=-2;i<=2;i++)group(i*54,4,1,0,()=>shape('M-22 -81L-1 -113L22 -86L23 106H-23Z','#bb6935'))
    for(const y of [-61,69])stroke(-157,y,157,y,'#e7a460',23)
  }
  function hill(){
    shape('M-140 76Q-86 -111 0 -90Q77 -95 141 76Z','#6caa2c')
    daisy(-68,-17,.41);daisy(31,-48,.27);daisy(82,15,.49)
  }
  function nori(){
    const purple='#9850ba'
    for(let j=0;j<8;j++){
      const x=(j-3.5)*36,y=112-Math.abs(j-3.5)*16,k=j<4?-1:1
      line('M'+(x*.43)+' 15Q'+x+' '+(y+56)+' '+(x+17*k)+' '+y+'q'+(22*k)+' -18 '+(13*k)+' -34',j%2?'#743daf':purple,27)
      for(let t=0;t<3;t++)dot(x+15*k-t*9*k,y+t*3,4,'#ef9dd6')
    }
    ellipse(0,-29,119,103,'#cf84d2','#9743bd')
    for(let i=-2;i<=2;i++)oval(i*19,-98+(i+1)*(i+1)*2,6,10,'#fcc1d289',i*19)
    eye(-35,-25,11);eye(55,-25,11);cheeks(-61,0,16);cheeks(77,1,15);grin(10,1,.92)
  }
  function shell(){
    const p=shape('M-124 80Q-150 -1 -85 -73Q-54 -117 -22 -88Q31 -133 53 -90Q109 -99 106 -44Q160 -16 116 78Q8 119 -124 80Z',tint(0,-111,0,101,'#ffedbe','#ffac56'))
    inside(p,()=>{for(const j of [-2,-1,0,1,2])line('M'+j*61+' -104Q'+j*43+' -47 '+j*16+' 104','#ef6249',21)})
    daub(p,-140,-111,267,210,68)
    line('M-120 76Q-15 105 114 74',paper,9)
  }
  function crab(){
    group(-14,-28,.96,-8,shell)
    for(const i of [-1,1]){
      for(let j=0;j<3;j++)line('M'+(i*48)+' 62l'+(i*(38-j*10))+' '+(12+j*12)+'l'+i*5+' 18','#db4129',9)
      stroke(i*45,43,i*119,34,'#dc4228',13)
      group(i*119,21,i,0,()=>shape('M-9 42Q-45 25 -20 -9L-2 10L16 -27Q50 8 5 44Z','#f45636'),1)
      stroke(i*38,28,i*43,-7,scarlet,15);dot(i*43,-8,21,paper);eye(i*43,-9,10)
    }
    ellipse(0,55,81,40,'#ff7d41','#df2a27')
    cheeks(-46,55,12);cheeks(46,55,12);grin(0,50,.76)
  }
  function coral(){
    for(let i=-2;i<=2;i++){
      const y=-95+Math.abs(i)*24
      line('M0 101 Q'+i*47+' 80 '+i*44+' '+y,'#ff7977',27)
      line('M'+i*42+' '+(y+71)+'q-30 0 -30 -36','#ff7977',19)
      dot(i*44,y,13,'#ffb297')
    }
  }
  function plant(){
    for(let i=-2;i<=2;i++)group(0,105,1,i*19,()=>{
      shape('M0 0C-17 -60 -44 -118 3 -235 C-4 -120 46 -119 0 0Z',i%2?'#49b988':'#8fd853')
    })
  }
  function stone(){ellipse(0,0,117,59,'#bda597','#886682',-6)}
  function robot(){
    stroke(0,-117,0,-163,dark,7);dot(0,-166,16,gold)
    for(let i of [-1,1]){
      stroke(i*37,91,i*41,141,'#405365',21)
      oval(i*45,143,27,12,'#293848')
      stroke(i*51,33,i*99,77,'#31526a',22)
      dot(i*99,77,22,'#f89a13')
      dot(i*108,-43,30,'#f7b027')
    }
    shape('M-61 3H61L72 103Q0 128 -72 103Z','#ffaf21')
    for(let i=0;i<3;i++)stroke(-25,50+13*i,25,50+13*i,'#714c28',6)
    shadow(5,()=>shape('M-116 -93Q-109 -126 -71 -127H80Q111 -125 115 -81V-8Q117 22 75 25H-74Q-114 26 -116 -11Z','#ffc642'))
    shape('M-96 -80Q-90 -104 -54 -103H68Q98 -99 96 -65V-26Q93 1 59 1H-66Q-97 0 -96 -34Z','#273545')
    for(const x of [-42,43])oval(x,-56,12,19,'#8feee2')
    line('M-16 -36q17 18 32 0',paper,6)
    dot(-69,-32,7,'#fb8c63');dot(69,-32,7,'#fb8c63')
    line('M-75 27l126 78','#d94a2d',16)
    shape('M10 63H92L95 124L10 128Z','#b73326')
    shape('M7 59L97 57L94 88L9 93Z','#ff6131')
    dot(54,85,7,'#ffcd4b')
  }
  function crescent(){
    shape('M66 -101A113 113 0 1 0 72 100Q-75 -3 66 -101Z','#fff4bf')
  }
  function clock(){
    dot(0,0,118,'#723521');dot(0,0,103,'#efab35');dot(0,0,91,paper)
    for(let j=0;j<12;j++)group(0,0,1,30*j,()=>stroke(0,-68,0,-79,dark,6))
    line('M-46 -30L0 0L22 -52',dark,10);dot(0,0,12,scarlet)
  }
  function bell(){
    dot(0,93,25,'#c44b23');dot(0,-94,23,'#fb9832')
    shape('M-117 83Q-64 29 -76 -10Q-66 -102 0 -94Q81 -98 79 -11Q72 36 118 83Z',tint(-80,-38,75,33,'#ffe979','#efa119'))
    stroke(-110,80,110,80,'#ffce43',17);line('M-49 -8Q-47 -42 -20 -56',paper,11)
  }
  function tower(isBell=false){
    shape('M-88 173L-82 -101H90L95 173Z','#e77c4b')
    shape('M-91 162L-72 -81H-40L-41 162Z','#ffad62')
    dot(0,-100,89,'#ffb82d');stroke(0,-201,0,-157,'#fb9421',14)
    stroke(-102,-98,102,-98,'#6c4351',20)
    group(0,-8,.63,0,isBell?bell:clock)
    for(const x of [-51,2,54])stroke(x,94,x,140,'#613c50',22)
  }
  function bridge(){
    const p=shape('M-205 120Q-230 -62 -184 -68Q22 -99 194 -67L208 120H141Q116 -9 0 -7Q-134 -5 -146 120Z','#bd3632')
    daub(p,-211,-78,418,199,80)
    line('M-207 -79Q0 -112 204 -80','#ff724f',14)
    for(let j=-4;j<=4;j++)stroke(j*47,-69,j*47,-38,'#ffc683',11)
  }
  function label(){
    shape('M-260 -87L256 -91L263 91L-254 94Z','#fff2cb')
    group(-166,3,.32,2,bridge);group(0,0,.53,0,clock)
    dot(164,1,60,'#495c83');group(162,0,.43,-12,crescent)
  }
  function parcel(){
    shape('M-113 -95L116 -99L127 96L-120 101Z','#e29546')
    shape('M-110 -95L99 -98L109 58L-119 63Z','#ffc76d')
    stroke(-118,-39,110,-47,'#d5492b',14)
    stroke(-52,-94,-47,94,'#d74928',14)
    group(30,0,.31,4,label)
  }
  function blueDoor(){
    shape('M-97 151L-98 -67C-100 -194 97 -183 98 -73L101 151Z','#224770')
    shape('M-84 148L-83 -68C-88 -170 78 -161 82 -62L86 149Z','#4575a2')
    group(0,-56,.47,-12,crescent);dot(54,46,13,'#ffbf3e')
  }
  function train(){
    shape('M-133 -109H-27V-58L76 -56L95 5L137 45H-137Z','#f54d38')
    stroke(-138,-108,-23,-108,'#284865',20)
    shape('M-117 -86H-51V-24H-117Z','#ffe789')
    stroke(50,-58,50,-113,dark,26);stroke(28,-118,73,-118,dark,14)
    stroke(-128,35,127,35,'#ffce56',21)
    for(const x of [-83,0,86]){dot(x,56,37,'#233b56');dot(x,56,23,'#6da2bf');dot(x,56,9,paper)}
  }
  const cast={mia,run:()=>mia('run'),think:()=>mia('think'),girl:()=>mirror(mia),kite,flag,gate,ribbon,bubble,hill,grass,
    nori,shell,peek:crab,crab,plant,stone,coral,rock,leaf,robot,parcel,blueDoor,clock,tower,belfry:()=>tower(true),label,train,bridge}
  const stickers={mia:()=>group(0,6,.85,0,mia),kite:()=>group(-15,-13,.88,-12,kite),ribbon,gate,flag,bubble,hill,
    octopus:nori,crab,shell,plant,coral,robot:()=>group(0,9,.84,0,robot),clock,bell,bridge:()=>group(0,0,.72,0,bridge),train,parcel}

  function hillside(i){
    shape('M-10 -180H1210V700H-10Z',tint(0,-128,0,424,'#57c8ef','#bfeee9','#fff7c7'))
    cloud(56,105,.84);cloud(604,79,.56);cloud(1042,150,.92)
    for(let j=0;j<9;j++){
      const x=j*157
      stroke(x,170,x,343,'#815438',18)
      oval(x,162,82,119,pick(['#51a949','#379479','#5dad71']))
    }
    shape('M-10 178Q350 401 685 235T1210 150V700H-10Z','#91c953')
    shape('M-5 310Q298 232 638 302Q900 342 1209 203V698H-5Z',tint(0,268,0,568,'#dbe356','#81b237'))
    for(let j=0;j<162;j++){
      const x=r(0,1200),y=r(303,663)
      group(x,y,r(.18,.64),i<5?r(-21,32):42,()=>{
        shape('M0 0L-16 -31L-2 -14L1 -42L8 -12L25 -28L12 3',pick(['#679831ad','#fffccc89','#48832eaa']))
      })
    }
    if(i>=5){
      for(let j=0;j<5;j++){
        group(145+j*202,r(80,234),.7,3,()=>{
          line('M-93 -6q97 -29 163 -13q52 9 12 36q-20 8 -20 -10',paper,5)
          stroke(-63,13,30,4,paper,4)
        })
      }
    }
    if([0,1,6,7].includes(i))line([
      'M485 314Q663 453 770 249','M373 362Q487 409 679 328','','','','','M511 329Q629 370 762 175','M389 365Q518 437 709 174'
    ][i],'#674330',3.3)
  }
  function reef(){
    shape('M-8 -180H1207V700H-8Z',tint(-10,-115,0,500,'#54d8dd','#128ab8','#155389','#182c61'))
    for(let j=0;j<6;j++)group(j*226,-151,1,17,()=>shape('M10 -71H106L255 608L30 496Z','#9ef9fe16'))
    for(let j=0;j<16;j++)group(j*84,337,r(.55,1.31),r(-24,8),()=>{
      for(let k=0;k<5;k++)oval(k*13,-32,19,90,'#185d8690',k*13)
    })
    shape('M-1 379Q157 269 516 352T1207 338V705H-2Z',tint(0,343,0,636,'#ffda97','#e79166'))
    for(let j=0;j<76;j++)oval(r(0,1200),r(398,641),r(2,17),r(2,5),pick(['#ffe88d','#fff4c4','#cb725579']))
    for(let j=0;j<16;j++)group(r(9,1150),r(-120,303),r(.027,.18),0,bubble)
  }
  function town(i){
    shape('M-8 -180H1207V710H-8Z',tint(0,-101,0,403,...(i<3?['#5381aa','#8caacb','#d4e5ec']:['#2a2156','#59588f','#ca7583','#ffaa63'])))
    if(i>2){
      for(let j=0;j<40;j++)spark(r(0,1200),r(-164,170),r(.12,.5))
      group(993,89,.42,-12,crescent)
    }
    for(let j=0;j<13;j++)group(j*112,366,1,0,()=>{
      const high=r(74,229)
      shape('M-62 67L-57 -'+high+'H55V69Z',pick(['#433e71','#784d70','#523654','#836383']))
      for(let k=0;k<3;k++)for(let t=0;t<4;t++)stroke(-30+31*k,-high+23+t*40,-30+31*k,-high+40+t*40,pick(['#ffab72','#3d355a','#ffdb78']),13)
    })
    const river=i===3||i===8
    shape('M-3 363Q375 346 1205 361V690H-6Z',river?'#215574':'#865272')
    for(let i=0;i<80;i++){
      const x=r(-100,1266),y=r(378,664)
      stroke(x,y,x+r(16,147),y,pick(['#ffd68f54','#554d976d','#ffd19448']),r(1,8))
    }
    for(const x of [102,1103]){
      stroke(x,159,x,468,'#222649',14);oval(x,445,34,10,'#242244')
      halo(x,144,139);dot(x,142,37,'#ffeda3');dot(x,144,23,'#fffacf')
      stroke(x-34,112,x+34,112,'#242244',17);dot(x,98,14,'#233655')
    }
    if(i===2)group(617,276,3,0,parcel)
  }
  function draw(id,i,rows,portrait){
    if(id==='kite')hillside(i)
    if(id==='shell')reef()
    if(id==='dot')town(i)
    for(const [name,x,y,s,a=0] of rows){
      if(['nori','shell','robot','mia','girl','think','run','crab','parcel'].includes(name))oval(x,y+s*(name==='nori'?139:name==='shell'?105:['robot','mia','girl','think','run'].includes(name)?168:116),s*116,s*17,'#3a163935')
      group(x,y,s,a,cast[name])
    }
    if(id==='dot'&&i===1)for(let j=0;j<50;j++){
      const x=r(0,1172),y=r(-31,390)
      stroke(x,y,x-9,y+19,'#cbf8ffc9',r(2,5))
    }
    if(id==='shell'&&i===6)ray(842,138,.89,39)
    for(const side of [0,1])group(side?1200:0,portrait?138:0,side?-1:1,0,()=>{
      if(id==='dot'){
        oval(61,481,153,76,'#282949')
        oval(116,504,114,52,'#34315d')
        leaf(100,474,.62,-44,['#3c5576','#426484','#233453'])
      }else if(id==='kite'){
        leaf(96,490,1.04,-23);leaf(-1,434,.74,44)
        daisy(74,374,1.25,8,side?paper:'#fa7541',128);daisy(162,434,.73,28,side?'#ea6334':paper,162)
      }else{
        group(49,364,1.04,-12,plant);group(111,453,.83,-13,coral)
        leaf(211,511,.71,-22,['#59c7a6','#299a94','#185976'])
      }
    },1)
  }
  return {cast,stickers,draw,sky:hillside,reef,town,crescent}
}
