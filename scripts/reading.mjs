// Keep the printed words intact. The extra punctuation only directs a spoken reading.
const performances = {
  picnic:['Ava','-7%','+2Hz',{
    0:'One red apple… in it goes!',1:'One yellow pear… in it goes!',2:'Three blueberries… in they go!',3:'Wait! Out rolls the apple!',5:'One little picnic… room for two!'
  }],
  rain:['Ava','-8%','+3Hz',{
    1:'“Drip, drop! Rain on my head!”',2:'Pip finds a leaf… a roof for one.',3:'“Scoot over, Pip! Room for two!”',5:'A rainbow… room for everyone!'
  }],
  night:['Ava','-11%','-3Hz',{
    0:'Up comes the moon… down goes the sun.',1:'“Which way is home, Pip?”',2:'A star… in the grass?',4:'One little light… then two… then three!',6:'One last blink for Pip…'
  }],
  hat:['Andrew','-17%','+1Hz',{
    1:'A gust of wind lifted it… right off his head!',4:'The water was rising… and Mouse could not swim.',8:'When Rabbit put his hat back on… two tiny ears popped out!'
  }],
  beat:['Brian','-16%','+1Hz',{
    2:'Bee began to hum… but something was still missing.',4:'Whenever the music stopped… the little foot stopped too.',8:'This time, when Frog sang… the whole forest sang back!'
  }],
  seed:['Ava','-9%','-2Hz',{
    1:'She said he could keep a little piece of sunshine… in his pocket.',2:'All winter long, Pip waited for a golden glow… but the bag stayed dark.',6:'One morning… a green shoot pushed up between two little stones!',8:'A bright yellow sunflower opened above him, as round as the sun!'
  }],
  case:['Andrew','-16%','-1Hz',{
    1:'When he came back, the star was gone… but the plate was wet.',2:'Pip found tiny paw prints outside. Had Mouse climbed in through the window?',5:'Inside were six more stars… made of water that had frozen into ice.',8:'The warm sunshine had melted the ice! Nobody had taken the star!',10:'By morning the star was back… and Rabbit had made one for Mouse, too.'
  }],
  kite:['Ava','-12%','+1Hz',{
    2:'How could Mia find the wind… if she could not see it?',5:'At the top, the grass bent low… and a blue flag flapped!',6:'Mia lifted her kite into the breeze… and slowly let out the string.'
  }],
  shell:['Andrew','-16%','-1Hz',{
    2:'By lunchtime… the shell was under a tall green plant.',4:'The leaf stayed still… but the shell crept closer to a rock.',6:'Two eyes peeked out of the shell… Then out came a pair of claws!',7:'A little hermit crab was taking his house for a walk!'
  }],
  dot:['Brian','-18%','+1Hz',{
    2:'Only three pictures were left… a bridge, a clock, and a moon.',5:'One tower had a bell… but the other had a clock.',9:'At the little blue door stood a tiny toy robot… just like Dot!'
  }]
}
export function direction(book){
  const [speaker,rate,pitch,score]=performances[book.id]||['Ava','-8%','+0Hz',{}]
  return {speaker,rate,pitch,text:book.pages.map(([printed],i)=>score[i]||printed).join(' ')}
}
export function expression(id){
  const repeat=/-part\d+$|-model$/.test(id)
  const question=/-ask-|-question$|-talk$/.test(id)
  const hint=/-no$/.test(id)
  const praise=/^good-|^correct$|^cheer$|-yes$/.test(id)
  const rate=repeat?'-12%':question?'-8%':hint?'-7%':praise?'-3%':'-6%'
  const pitch=question?'+2Hz':praise?'+3Hz':hint?'-2Hz':'+0Hz'
  return {speaker:'Emma',rate,pitch}
}
