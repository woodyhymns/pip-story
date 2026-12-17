import {collection} from './tales.mjs'
// Each row is a paper cutout, its center, scale and optional rotation.
// The same coordinates place the touch targets on both versions of a spread.
export const spreads={
  kite:[
    [['mia',425,258,1.06],['kite',787,211,1.07,13]],
    [['kite',359,369,.56,-49],['run',762,270,1.03,7]],
    [['think',501,262,1.17],['kite',829,332,.63,42]],
    [['mia',381,263,1.03],['gate',768,310,1.1],['ribbon',737,272,.9]],
    [['think',361,285,.91],['bubble',588,212,.57],['hill',858,300,.79]],
    [['mia',404,264,.95],['flag',791,223,1.05],['grass',674,365,.49,30]],
    [['run',442,286,.84],['kite',770,175,.89,16]],
    [['mia',337,335,.62],['kite',702,177,1.12,16]]
  ],
  shell:[
    [['nori',500,250,1.13,-4],['stone',764,389,.7],['stone',914,360,.51]],
    [['coral',360,283,.96],['coral',844,286,.99],['shell',602,316,.86]],
    [['nori',372,224,.81],['plant',836,244,1.32,3],['shell',727,349,.75,-7]],
    [['nori',398,226,.92,7],['leaf',676,365,.42,-8],['shell',847,298,.77]],
    [['rock',944,313,1],['leaf',366,367,.54,-8],['shell',694,308,1]],
    [['nori',384,218,.81,-11],['rock',423,358,1.32],['shell',831,325,.79]],
    [['peek',608,270,1.3]],
    [['nori',393,232,.9,-4],['crab',805,287,.99,-6]],
    [['nori',337,241,.71],['shell',568,318,.96],['crab',866,322,.66]]
  ],
  dot:[
    [['robot',429,255,1.04],['parcel',793,333,.84,6]],
    [['robot',356,232,.9,-5],['parcel',746,286,1.07]],
    [['label',620,263,1.25]],
    [['bridge',604,333,1.69],['robot',491,165,.56,5]],
    [['robot',323,325,.51],['belfry',574,244,.95],['tower',844,248,.95]],
    [['belfry',387,285,1.02],['tower',813,285,1.02]],
    [['robot',392,296,.73],['blueDoor',782,244,1.07]],
    [['robot',320,267,.8],['girl',854,255,.98],['parcel',617,358,.6],['train',638,228,.47]],
    [['tower',838,233,.9],['bridge',473,355,1.52],['train',497,201,.71]],
    [['blueDoor',708,282,.83],['robot',449,317,.69],['train',882,395,.4]]
  ],

  hat:[
    [['pip',373,292,.69],['redHat',745,247,.94]],
    [['gasp',345,291,.67],['rabbit',574,258,.8],['hat',835,137,.75,31]],
    [['gasp',337,257,.76],['float',765,304,1.22,7]],
    [['float',374,350,.78,5],['rock',798,314,1.1],['wave',800,157,.68]],
    [['rock',617,325,1.23],['worried',605,137,.81],['float',290,330,.55,7]],
    [['rock',904,351,.9],['ride',572,298,1.2,-5]],
    [['pip',392,239,.82],['stick',656,313,1.56,-13],['ride',916,252,.56]],
    [['bunny',357,267,.82],['ride',810,304,.85],['stick',540,327,1.45,5]],
    [['laugh',399,295,.78],['surprise',770,234,.96]]
  ],
  beat:[
    [['pip',410,285,.72],['drum',635,340,.63],['rabbit',826,248,.94]],
    [['laugh',383,265,.84],['sticks',495,338,.62,5],['rabbit',852,236,.94],['drum',686,324,.96]],
    [['drum',339,354,.69],['bee',600,187,.9,-8],['rabbit',839,251,.83]],
    [['frog',702,243,1.08],['fern',573,295,1.08,-12],['fern',884,321,.8,23]],
    [['drum',383,307,1.02],['frog',791,258,1.01],['fern',647,332,.8,-8]],
    [['bunny',318,246,.85],['drum',490,313,.92],['cover',793,267,.96]],
    [['pip',357,301,.61],['rabbit',807,221,.96],['drum',601,327,1],['feather',674,188,.7,4]],
    [['drum',348,342,.69],['sing',669,258,1.13],['bee',887,139,.49]],
    [['laugh',312,322,.57],['sticks',395,358,.46],['sing',589,307,.85],['rabbit',851,258,.83],['drum',761,363,.55],['bee',511,134,.53,-8]]
  ],
  seed:[
    [['pip',394,293,.65],['granny',834,230,.89],['bag',584,324,.72,-8]],
    [['granny',863,234,.86],['pocket',413,271,.99]],
    [['gasp',454,265,.91],['bag',785,294,.98,6]],
    [['pip',372,303,.65],['bag',846,284,.77,28],['seed',628,346,.47,-17]],
    [['pip',382,266,.77],['soil',747,363,1.14],['seed',715,235,.4,27]],
    [['pip',351,228,.7],['can',509,223,.85,23],['soil',775,361,1.1],['roots',768,401,.57]],
    [['laugh',417,264,.82],['soil',749,390,1.19],['shoot',747,281,.85],['rock',641,375,.31],['rock',846,373,.39]],
    [['gasp',413,342,.51,-16],['bud',772,228,1.03]],
    [['laugh',397,325,.55,-12],['sunflower',758,235,1.13]],
    [['bunny',273,281,.69],['pip',588,285,.66],['mouse',887,277,.88],['bag',420,352,.53,-8],['bag',734,349,.52,8],['seed',592,403,.21]]
  ],
  case:[
    [['bunny',399,242,.89],['plate',769,335,1.17],['ice',763,241,.91,9]],
    [['bunny',387,235,.96],['plate',766,337,1.21],['puddle',763,328,.96]],
    [['gasp',387,293,.78],['window',785,211,1.07],['tracks',779,240,.8,7]],
    [['pip',369,281,.76],['window',737,217,1.34],['tracks',751,261,.84,-6],['latch',739,218,.54]],
    [['pip',323,296,.61],['rabbit',563,267,.77],['freezer',837,246,1.08]],
    [['gasp',323,270,.65],['tray',742,251,1.18,-3]],
    [['plate',382,344,1.2],['plate',816,344,1.2],['ice',382,250,.86,-9],['ice',816,250,.86,9]],
    [['plate',382,344,1.2],['plate',816,344,1.2],['puddle',385,336,1.04],['puddle',818,334,.61],['ice',382,303,.37,-9],['ice',816,261,.78,9]],
    [['laugh',380,259,.75],['plate',652,350,1.03],['puddle',650,341,.87],['rabbit',878,243,.91]],
    [['bunny',340,243,.86],['pitcher',467,176,.8,21],['mold',635,351,.82],['freezer',879,242,1.06]],
    [['bunny',343,252,.85],['mouse',880,276,.92],['plate',600,352,1.18],['ice',536,290,.49,-17],['ice',665,290,.49,16]]
  ]
}
export const objectNames={
  think:'mia',run:'mia',nori:'octopus',peek:'claws',blueDoor:'moon',belfry:'bell',tower:'clock',stone:'rock',
  laugh:'pip',gasp:'pip',granny:'grandma',redHat:'hat',surprise:'hat',bunny:'rabbit',float:'hat',ride:'mouse',
  worried:'mouse',wave:'mouse',sing:'frog',cover:'frog',sticks:'stick',can:'water',roots:'seed',bud:'plant',
  tray:'ice',latch:'window',pitcher:'water',pocket:'pocket'
}
const storySpots=new Map(collection.flatMap(item=>item.frames.map((f,i)=>[item.book.id+i,f.spots])))
export function spreadSpots(id){
  if(storySpots.has(id))return storySpots.get(id).map(s=>s.slice())
  const group=spreads[id.replace(/[0-9]/g,'')]
  if(!group)return []
  const rows=group[Number(id.match(/[0-9]+/)[0])]
  const items=rows.map(([name,x,y,s])=>{
    const key=objectNames[name]||name
    if(key==='pip'){x-=54*s;y+=19*s}
    if(['redHat','surprise'].includes(name))y-=100*s
    if(name==='sunflower'||name==='bud')y-=80*s
    const flat=['plate','rock','soil','puddle','stick','tracks'].includes(key)
    const w=Math.max(100,Math.min(292,(flat?282:218)*s))
    const h=Math.max(95,Math.min(300,(flat?105:225)*s))
    return [key,x,y,w,h]
  })
  const pair=items.slice().sort((a,b)=>a[2]-b[2])
  const first=pair[0]
  const second=pair.find(el=>Math.abs(el[1]-first[1])>160&&el[0]!==first[0])
  if(first)first.push(74,first[0]==='window'?22:62)
  if(second)second.push(second[0]==='plant'?68:36,70)
  return items
}
