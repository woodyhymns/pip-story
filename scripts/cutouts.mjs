// New characters and settings for the longer read-aloud collection.
export function makeCutouts(p){
  const {r,pick,group,mirror,shape,line,dot,oval,shadow,tint,daub,eye,cheeks,grin,pip,rabbit,bee,sun,cloud,stem,leaf,daisy,halo,spark,ray,inside}=p
  const ink='#442639',cream='#fff7d9',pink='#ff9485'
  function stroke(x,y,dx,dy,color,width){
    line('M'+x+' '+y+'l'+dx+' '+dy,color,width)
  }
  function spot(x,y,rx,ry,top,bottom,angle=0){
    let path
    shadow(4,()=>path=oval(x,y,rx,ry,tint(x-rx*.38,y-ry,x+rx*.45,y+ry,top,bottom),angle))
    daub(path,x-rx,y-ry,2*rx,2*ry,35)
  }
  function glasses(x,y,space,z){
    for(const side of [-1,1]){
      const u=x+side*space
      dot(u,y,z,'#aee5f11a')
      line('M'+(u-z)+' '+y+'a'+z+' '+z+' 0 1 0 '+(2*z)+' 0a'+z+' '+z+' 0 1 0 '+(-2*z)+' 0',ink,5)
    }
    stroke(x-(space-z),y-3,(space-z)*2,0,ink,6)
  }
  function olive(){
    // Cinnamon owl with a leaf bow, spectacles and a scalloped bib.
    for(let i of [-1,1])oval(i*56,124,28,13,'#e78b25',i*12)
    spot(0,40,114,99,'#e88137','#9f4531')
    spot(0,62,85,71,'#fff1c1','#f7c671')
    for(let i of [-1,1]){
      oval(108*i,53,31,64,'#a34329',-i*23)
      shape('M'+(i*53)+' -83L'+(i*126)+' -128L'+(i*117)+' -35Z','#bb592b')
      for(let j=0;j<2;j++)line('M'+(i*31-10)+' '+(67+j*24)+'q12 17 24 0','#d9944c',5)
    }
    spot(0,-25,132,106,'#f99b3f','#bf4a28')
    for(let i of [-1,1]){
      dot(52*i,-19,60,cream);eye(i*52,-18,14);cheeks(i*85,12,14)
    }
    glasses(0,-18,52,45)
    shape('M-16 7 Q0 -6 16 7 L0 28Z','#f69611')
    leaf(56,-110,.24,-38);leaf(101,-106,.21,15);dot(83,-104,12,'#f46343')
    for(let i=0;i<3;i++)oval((i-1)*21,-97,5,11,'#f9cb67',(i-1)*18)
  }
  function hat(){
    shadow(4,()=>oval(0,56,144,30,'#bc2332'))
    spot(0,48,142,30,'#fc5751','#ed2f41')
    let cap=shape('M-98 43 Q-90 -69 -70 -78 Q-15 -95 71 -74 Q85 -68 99 40 Q6 72 -98 43Z',tint(-43,-80,23,50,'#ff633c','#e62b31'))
    daub(cap,-100,-97,200,145,90)
    shape('M-94 -3 Q3 18 91 -4L95 28Q4 47 -96 27Z','#ffd239')
    daisy(61,12,.52,-12)
  }
  function float(){
    group(0,0,1,180,hat)
    oval(0,-57,103,16,'#8b2a30')
  }
  function hatRabbit(peek){
    rabbit()
    group(-19,-84,.9,-4,hat)
    if(peek)group(-11,-154,.39,8,()=>mouse('peek'))
  }
  function mouse(act=''){
    if(act!=='peek'){
      line('M35 79 C167 120 167 23 122 27 C97 30 110 46 126 41','#d97473',8)
      spot(0,62,64,68,'#b3a6b5','#89768e')
      oval(-2,69,42,47,'#f5d4c5')
      for(const j of [-1,1])oval(j*45,117,29,12,'#ee9a87',-4*j)
    }
    for(let i of [-1,1]){
      spot(i*70,-74,46,47,'#bfa8b6','#967894')
      dot(i*70,-76,32,'#f29b97')
    }
    spot(-3,-17,99,78,'#c5b3bc','#a18eab')
    eye(-57,-24,10);eye(18,-24,11)
    cheeks(-78,-1,13);cheeks(47,-2,16)
    oval(-23,4,12,8,ink)
    if(act==='worried')oval(-22,26,8,11,ink)
    else line('M-33 19q10 12 22 0',ink,4)
    for(const j of [-1,1]){
      const x=j===1?37:-74
      stroke(x,11,j*61,-10,ink,2);stroke(x,17,j*61,8,ink,2)
    }
    if(act==='wave'){
      line('M-44 60 Q-115 65 -125 -8','#92839f',21)
      oval(-126,-15,16,20,'#f0a6a6',-24);ray(-140,-47,.61,-24)
    }
  }
  function ride(){
    group(0,-67,.64,-4,mouse)
    group(0,35,1,0,float)
    oval(-3,-26,52,10,'#b4a6b3')
    for(const x of [-49,30])oval(x,-19,13,10,pink)
  }
  function stick(){
    line('M-144 9L-15 5L123 -3L146 -13M86 -2L108 -35','#895029',17)
    line('M-132 5L73 -4','#bd7a40',4)
    leaf(121,-38,.13,1)
  }
  function rock(){
    const a=shape('M-115 65L-124 7L-77 -64L46 -80L118 -21L129 56Q18 79 -115 65Z',tint(0,-75,0,65,'#aeaeb1','#686e8a'))
    daub(a,-121,-81,249,156,60)
    shape('M-124 7L-77 -64L46 -80L57 -42L-68 -30Z','#c6c3b9')
    shape('M46 -80L118 -21L129 56L70 61L57 -42Z','#565d7a')
  }
  function pond(){
    oval(0,12,151,96,'#6eced2')
    for(let i=0;i<11;i++)stroke(r(-117,55),r(-37,62),r(30,60),0,'#d6f2e5',4)
    lily(-50,0,.9);lily(68,36,.57)
  }
  function lily(x,y,s,flower=true){
    group(x,y,s,0,()=>{
      oval(0,12,68,24,'#236755')
      oval(0,6,67,22,'#73bc58')
      if(flower){
        for(let j=-2;j<=2;j++)oval(j*13,-16+Math.abs(j)*6,13,33,j%2?'#ff87a5':'#ffd4dd',j*29)
        oval(0,0,17,9,'#ffd049')
      }
    })
  }
  function boat(){
    shape('M-142 38H146L96 106H-91Z','#df5440')
    stroke(-3,42,0,-164,'#603829',9)
    shape('M-16 -123L-16 22H-123Z','#ffc33c');shape('M11 -99L17 22H126Z','#79babb')
    stroke(-114,69,234,0,cream,8)
  }
  function drum(){
    const side=shape('M-120 -65L-112 82Q-4 137 112 82L120 -65Z','#e05c32')
    daub(side,-120,-60,250,170,120)
    line('M-114 -43L-85 86L-49 -38L-5 98L39 -38L83 83L115 -46','#ffe78e',10)
    line('M-112 79Q-7 128 112 79','#365784',19)
    spot(0,-54,125,47,'#457bae','#253966')
    oval(0,-65,118,40,cream)
    oval(0,-65,94,26,'#f8d9a2')
  }
  function frog(mood){
    for(let side of [-1,1]){
      oval(side*70,85,36,54,'#288f68',side*29)
      oval(side*76,122,52,15,'#81c840',side*4)
    }
    spot(0,58,76,77,'#74dc70','#32a968')
    oval(0,72,51,59,'#ddeb6e')
    for(const i of [-1,1]){oval(i*73,119,48,14,'#75cf43',i*6);for(let j=0;j<3;j++)dot(i*(82+j*16),126,8,'#a4dc5b')}
    for(let i of [-1,1]){
      dot(i*62,-80,45,'#66c854');dot(i*62,-82,34,cream)
      if(mood==='cover')line('M'+(i*62-14)+' -80q14 16 28 0',ink,6)
      else eye(i*62-3,-82,14)
    }
    spot(0,-16,121,73,'#79d645','#39ad68')
    cheeks(-88,-3,18);cheeks(88,-3,18)
    if(mood==='sing')grin(0,-6,1.75)
    else if(mood==='cover')oval(0,1,13,16,ink)
    else line('M-52 -7 Q0 31 52 -7',ink,6)
    for(const i of [-1,1]){
      dot(i*13,-26,4,'#367243')
      if(mood==='cover'){
        line('M'+i*63+' 65q'+i*82+' -31 '+i*55+' -117','#258b5a',26)
        dot(i*113,-67,24,'#67c654')
      }
    }
  }
  function note(x,y,s=1,a=0,c='#ffd648'){
    group(x,y,s,a,()=>{
      oval(-16,16,23,16,c,-21)
      line('M3 13V-61q12 9 33 13',c,10)
    })
  }
  function feather(){
    group(0,0,1,43,()=>{
      shape('M0 121Q-101 26 -58 -81L-36 -56L-48 -98L0 -152Q88 -108 61 -5L40 -1L54 14Q27 101 0 121Z',tint(-21,-148,0,98,'#81deda','#4984cf','#6864b6'))
      stroke(0,-116,0,276,cream,7)
      for(let j=0;j<5;j++)for(let side of [-1,1])stroke(0,-45+32*j,side*38,-35,'#e5ebf5bb',4)
    })
  }
  function fern(){
    stroke(0,145,0,-256,'#0d7950',8)
    for(let i=-4;i<=4;i++)for(let side of [-1,1]){
      const w=52-Math.abs(i)*6
      oval(side*w*.82,27*i-6,w,16,side===1?'#78b72e':'#509e36',-side*35)
    }
    oval(0,-118,17,37,'#84bd39')
  }
  function seed(){
    const path=shape('M-89 -6 Q-73 -92 13 -116Q96 -40 87 31C57 179 -115 117 -89 -6',tint(-75,-73,56,74,'#955a42','#442637'))
    daub(path,-85,-109,185,215,76)
    for(let j=-1;j<=1;j++)line('M'+(13+20*j)+' -77 Q'+(-8+68*j)+' -15 '+(30*j)+' 92','#f3bf82',10)
  }
  function bag(){
    shadow(4,()=>shape('M-110 -126 L101 -112 L110 124L-98 130Z','#efb764'))
    shape('M-110 -126L-29 -59L106 -78L101 -112Z','#ffd683')
    stroke(-97,-74,190,5,'#ba7640',3)
    dot(3,26,75,'#fff4c5')
    group(2,25,.53,16,seed)
  }
  function shoot(){
    line('M0 135Q-6 -14 15 -40','#419337',12)
    leaf(62,-57,.47,-17)
    leaf(-35,-9,.44,36)
  }
  function sunflower(bud=false){
    stroke(0,-58,0,258,'#4c8526',15)
    leaf(61,56,.53,-26);leaf(-51,107,.46,26)
    if(bud){oval(3,-68,48,68,'#91c53e');oval(9,-82,28,56,'#fab82e');leaf(3,-41,.4,-28);return}
    for(let i=0;i<22;i++)group(0,-65,1,i*360/22,()=>oval(0,-79,19,46,i%2?'#ffc212':'#ff9c13'))
    dot(0,-65,69,'#81412b')
    for(let i=0;i<111;i++){
      const a=i*2.39,d=Math.sqrt(i)*6
      dot(d*Math.cos(a),d*Math.sin(a)-65,4,i%3?'#592433':'#bd7125')
    }
  }
  function soil(){
    spot(0,11,143,62,'#ad6034','#723825')
    for(let j=0;j<31;j++)oval(r(-109,108),r(-20,36),r(3,8),4,'#de995d',r(1,53))
  }
  function drop(x,y,s){
    group(x,y,s,11,()=>shape('M-1 -44C-4 -13 -42 17 -14 36Q0 43 14 36C44 13 4 -14 -1 -44Z','#388dc4'))
  }
  function can(){
    line('M-36 -38C-184 -160 -187 42 -62 32','#287887',19)
    shape('M45 1L151 -110L171 -79L45 87Z','#34979d')
    oval(160,-92,16,45,'#185974',-23)
    shape('M-95 -67H74V94Q-8 116 -95 94Z','#42a8b8')
    oval(-11,-68,84,17,'#1e596d')
    daisy(-9,12,.76)
  }
  function ice(){
    const path=shape('M0 -145L43 -55L142 -43L68 23L90 129L-3 76L-94 127L-68 25L-146 -43L-44 -57Z',tint(-43,-130,38,121,'#ecfff7','#9ddff9','#6eb8eb'))
    daub(path,-118,-111,244,241,100)
    shape('M0 -145L4 4L43 -55Z M4 4L68 23L90 129Z M4 4L-146 -43L-44 -57Z','#ffffff91')
    line('M-88 -29L-32 -36L-7 -86','#fffef1',8)
    spark(43,9,.73)
  }
  function plate(){
    spot(0,8,151,53,'#52a3dc','#304b9c')
    oval(0,-6,144,47,'#69bde6')
    oval(0,-4,120,37,'#3266bb')
    oval(0,3,115,30,'#c6eef8')
  }
  function puddle(){
    shape('M-124 -4Q-61 -27 -5 -26Q74 -31 98 -11Q152 4 86 23Q44 32 -42 22Q-139 20 -124 -4','#47bbd4')
    line('M-85 -3Q-65 -13 -29 -11M45 14L73 9',cream,5)
    dot(92,-22,9,'#56dffa')
  }
  function windowFrame(){
    shape('M-147 -118H147V106H-147Z','#84cce1')
    shape('M-144 -28Q-17 -5 142 -58V102H-144Z','#b2d663')
    cloud(-52,-69,.39)
    line('M-145 -115H145V114H-145Z M0 -112V111M-167 115H166','#a45831',18)
    line('M-98 -72L-123 -22M78 -65L28 26M101 -44L64 13','#e7fcff95',8)
  }
  function freezer(){
    shadow(4,()=>shape('M-96 -166H108L121 160L-112 166Z','#76baca'))
    shape('M-86 -151H96V31H-86Z','#235685')
    for(let j=0;j<3;j++)group(-54+54*j,-17,.18,0,ice)
    stroke(-89,5,184,0,cream,8)
    shape('M-96 -157L-171 -114V83L-96 38Z','#b7eef1')
    stroke(-51,84,77,0,'#216884',13)
    flake(59,121,.43)
  }
  function flake(x,y,s){
    group(x,y,s,0,()=>{for(let i=0;i<6;i++)group(0,0,1,60*i,()=>line('M0 0V-75M0 -42L-23 -61M0 -42L22 -61','#c6efff',10))})
  }
  function tracks(){
    for(let i=-1;i<=1;i++)group(i*81,i%2?7:-13,1,60,()=>{
      oval(0,2,17,13,'#694036')
      for(let j=-1;j<=1;j++)dot(j*15,-19+Math.abs(j)*4,6,'#704634')
    })
  }
  const cast={
    pip,bee,rabbit,sun,olive,hat,mouse,boat,pond,rock,stick,redHat:()=>hatRabbit(false),surprise:()=>hatRabbit(true),
    float,ride,wave:()=>mouse('wave'),worried:()=>mouse('worried'),bunny:()=>mirror(rabbit),gasp:()=>pip('oh'),laugh:()=>pip('laugh'),
    drum,feather,fern,frog,cover:()=>frog('cover'),sing:()=>frog('sing'),
    sticks:()=>{group(0,0,1,39,stick);group(0,0,1,-39,stick)},
    bag,seed,soil,shoot,can,sunflower:()=>sunflower(),bud:()=>sunflower(true),snow:()=>{dot(0,0,137,'#487ece');flake(0,0,1.44)},
    granny:()=>{mirror(()=>pip('happy'));glasses(-25,19,43,37);daisy(78,-44,.55,3,'#f98db0')},
    pocket:()=>{pip();shape('M-212 60H-113L-119 142Q-153 182 -205 141Z','#4e8ac8');group(-169,47,.42,-8,bag)},
    roots:()=>{line('M0 0Q13 31 -8 83M0 23L33 53M1 46L-41 74','#f8db9c',6);group(0,0,.34,-18,seed)},
    ice,window:windowFrame,plate,puddle,freezer,tracks,
    latch:()=>{stroke(0,-15,0,62,'#63473b',27);stroke(-17,-28,74,0,'#f5ba42',31)},
    tray:()=>{shape('M-188 -121H180V118H-188Z','#3777b2');for(let i=0;i<6;i++)group((i%3-1)*116,Math.floor(i/3)*112-54,.39,0,ice)},
    mold:()=>{oval(0,0,154,41,'#a83427');oval(0,-23,154,36,'#fc795b');group(0,-21,1,0,ice,.21)},
    pitcher:()=>{line('M-60 -43Q-183 -37 -68 57','#65bfdd',16);shape('M-81 -87H126L89 -27L62 89H-79Z','#a1e0f0');shape('M-58 64V-20L64 -34L42 60Z','#57b3da')}
  }

  function garden(id,i){
    const winter=id==='seed'&&(i===2||i===3),fall=id==='seed'&&(i<2||i===9),forest=id==='beat'
    const palette=winter?['#7185c0','#ccedf9']:fall?['#65c0e3','#ffddae']:forest?['#5fb799','#ebefaa']:['#7cdaed','#fff8c8']
    shape('M-10 -165H1210V700H-10Z',tint(0,-82,0,364,...palette))
    if(!forest){
      cloud(178,86,.73);cloud(720,46,.5);cloud(1147,154,.82)
      if(!winter)group(922,101,.7,-7,sun)
    }
    for(let j=0;j<13;j++){
      const c=forest?['#539a59','#298762','#88b661']:winter?['#94c0d9','#d6e6f7']:fall?['#d28b36','#dfa639','#ed7342']:['#91bf5b','#68ba65','#b4db6a']
      const x=j*105,y=r(138,203)
      stroke(x,y,0,148,'#84493a',18)
      oval(x,y,r(51,97),r(42,92),pick(c))
    }
    shape('M-12 226Q366 185 565 246T1210 211V710H-12Z',tint(0,231,0,628,...winter?['#eefafc','#a7cce4']:fall?['#efc65c','#e19954']:['#bada56','#56a04b']))
    if(forest){
      for(let j of [0,1])group(j?1200:0,0,j?-1:1,0,()=>{
        shape('M-7 -157L116 -159L100 86L216 -42L241 4L102 172Q84 341 192 368L-18 381Z','#704029')
        for(let k=0;k<6;k++)line('M'+k*14+' -45q-23 165 7 352','#b76b3d',4)
        for(let k=0;k<7;k++)oval(k*74,r(-120,-17),95,r(56,126),pick(['#166957','#287c53','#4a9945']))
      },1)
      line('M-6 6Q415 117 1210 0','#704423',4)
      for(let k=0;k<13;k++)group(33+92*k,8+47*Math.sin(k/12*Math.PI),1,0,()=>{
        shape('M-25 -5L-3 57L26 -6Z',pick(['#e35437','#f9af26','#4681ae','#ec7297']))
      })
      oval(618,432,450,79,'#e8b35b')
      oval(618,419,442,62,'#f3ce7b')
    }
    if(id==='seed'&&i>=4){
      oval(630,413,459,96,'#af6b3a')
      oval(634,398,449,79,'#cb8052')
      if(i===5)shape('M-6 355Q400 316 1205 355V670H-6Z','#80462b')
    }
    if(id==='hat'){
      shape('M-12 255Q451 184 1215 229V685H-12Z',tint(10,217,0,559,'#82e0e0','#309fbd','#206e9a'))
      for(let j=0;j<69;j++)stroke(r(3,1197),r(274,669),r(16,72),-1,pick(['#fff6d6a5','#0e739177','#a2e7de77']),r(2,6))
      if([0,1,2,6,7,8].includes(i)){
        const end=i===0||i===8?1055:i===1?738:471
        oval(-38,386,end,158,'#b77a39');oval(-38,367,end,137,'#9cbf40')
      }
      lily(1025,407,1);lily(177,466,.79);lily(864,461,.52,false)
    }
    for(let j=0;j<44;j++){
      const x=r(0,1200),y=r(423,660)
      if(!winter&&id!=='hat'&&(y>473||x<207||x>1002))daisy(x,y,r(.13,.38),r(-19,30),pick([cream,'#ffda53','#f67d54']))
    }
    if(winter)for(let j=0;j<113;j++)dot(r(0,1200),r(-154,642),r(1.3,5.2),'#fbfaf8de')
    if(fall)for(let j=0;j<14;j++)oval(r(0,1200),r(405,577),r(10,31),10,pick(['#dc6427','#c68925','#eaa73a']),r(-40,40))
  }
  function lab(i){
    const evening=i===9
    if(i===6||i===7){
      shape('M-10 -162H1210V692H-10Z',tint(0,2,0,526,'#9cdbe5','#ffffb8','#d4e888'))
      group(326,105,.92,-8,sun)
      cloud(555,89,.5)
      oval(1146,38,395,144,'#31835b')
      oval(917,11,267,110,'#68aa44')
      stroke(1091,14,0,245,'#a06139',63)
      shape('M0 218H1200V700H0Z','#fad69b')
      shape('M708 0H1210V687H427Z','#48577e68')
      return
    }
    shape('M-10 -180H1207V700H-10Z',tint(-33,0,0,534,...evening?['#334878','#6b6da4']:['#ffbb86','#ffdcaa']))
    for(let j=0;j<46;j++)stroke(j*29,-165,0,826,'#fffce329',9)
    if([0,1,8,10].includes(i)){
      group(774,107,1.03,0,windowFrame)
      shape('M632 88L902 91L831 438L299 433Z','#fff3a84a')
    }
    shape('M-8 306Q571 275 1208 306V685H-8Z','#ae5e39')
    shape('M-7 315Q616 279 1210 315V670H-7Z',tint(0,305,0,671,'#f6bc78','#dd8f53'))
    for(let j=0;j<30;j++)stroke(r(4,1141),r(333,656),r(34,200),2,'#ad5d393e',3)

    for(let j of [0,1])group(j?1200:0,0,j?-1:1,0,()=>{
      stem(54,326,.94,9,['#497948','#648f3f'])
      shape('M10 254H132L111 365H32Z','#cc492d')
      stroke(11,254,122,0,'#f88649',22)
    },1)
  }
  function draw(id,i,rows,portrait){
    if(id==='case')lab(i);else garden(id,i)
    if(id==='hat'&&i===1)line('M229 131q267 -53 432 9M307 90q170 -33 352 11',cream,6)
    if(id==='beat'&&[0,1,2,3,7,8].includes(i)){
      for(let j=0;j<(i===8?8:3);j++)note(290+j*(i===8?88:127),r(104,173),r(.43,.82),r(-17,30),pick(['#773358','#ef442f','#3554a4']))
    }
    for(const [name,x,y,s,angle=0] of rows){
      if(['float','ride'].includes(name)){
        oval(x,y+110*s,s*163,22,'#2b6e9777')
        stroke(x-134*s,y+117*s,252*s,0,'#d2faf3',5)
      }
      group(x,y,s,angle,cast[name])
    }
    if(id==='case'&&i===2)group(866,182,.32,0,mouse)
    if(id==='case'&&i===4){stroke(593,257,90,-35,'#dfccab',31);stroke(592,251,90,-35,'#fff9df',28)}
    if(id==='beat'&&i===3)ray(841,363,.68,85,'#ffee69')
    if(id==='hat'&&[2,3,5,6,7,8].includes(i))ray(i===8?679:606,137,.74,-32)
    if(id==='seed'&&i===5)for(let j=0;j<4;j++)drop(642+j*32,204+31*j,.37)
    if(id==='seed'&&i===6)ray(685,180,.8,-27)
    if(id==='case'&&i===9)line('M533 113Q647 144 656 309','#73e4ff',16)
    if(id==='case'&&[0,1,5,8,10].includes(i))spark(691,188,1)
    for(let side of [0,1]){
      group(side?1200:0,portrait?134:0,side?-1:1,0,()=>{
        if(id==='case'){
          leaf(15,435,.96,31);leaf(100,509,1,-64)
        }else if(id==='seed'&&[2,3].includes(i)){
          oval(95,534,224,87,'#fbffff');flake(68,180,.59)
        }else{
          stem(62,528,.87,-4,['#22734d','#307746'])
          leaf(109,500,.94,-24,['#9dc441','#478739','#297646'])
          daisy(149,452,.64,7,side?'#ff9347':cream,151)
          daisy(30,354,1.1,9,side?cream:'#fa624d',220)
          if(portrait)leaf(289,529,1.19,22)
        }
      },1)
    }
  }
  const stickers={olive,hat,mouse,boat,stick,pond,rock,feather,frog,fern,drum,seed,soil,shoot,bag,plate,ice,puddle,tracks,window:windowFrame,snow:cast.snow,
    sunflower:()=>group(0,-17,.84,0,sunflower),
    two:()=>{for(const j of [-1,1])spot(71*j,5,71,71,'#779eec','#364a91')},
    three:p.berries}
  return {stickers,draw}
}
