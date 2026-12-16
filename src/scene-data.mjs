// Each row is a paper cutout, its center, scale and optional rotation.
// The same coordinates place the touch targets on both versions of a spread.
export const spreads={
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
  laugh:'pip',gasp:'pip',granny:'grandma',redHat:'hat',surprise:'hat',bunny:'rabbit',float:'hat',ride:'mouse',
  worried:'mouse',wave:'mouse',sing:'frog',cover:'frog',sticks:'stick',can:'water',roots:'seed',bud:'plant',
  tray:'ice',latch:'window',pitcher:'water',pocket:'pocket'
}
export function spreadSpots(id){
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
  if(second)second.push(36,70)
  return items
}
