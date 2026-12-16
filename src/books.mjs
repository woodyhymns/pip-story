// Each page pairs its spoken line with a picture word and an action for Together mode.
export const books = [
  {
    id:'picnic',title:'Pip’s Picnic', theme:'clover',
    pages:[
      ['One red apple. In it goes!', 'apple', 'Can you find the apple?'],
      ['One yellow pear. In it goes!', 'pear', 'Can you find the pear?'],
      ['Three blueberries. In they go!', 'blueberries', 'Can you count the blueberries?'],
      ['Wait! Out rolls the apple!', 'apple', 'Can you stop the apple?'],
      ['Two soft paws stop the apple.', 'apple', 'Whose paws are those?'],
      ['One little picnic. Room for two!', 'picnic', 'Who will share the picnic?']
    ],
    words:['apple','pear','blueberries','rabbit','leaf','picnic'],
    targets:['apple','pear','blueberries'],
    sounds:['red','in','stop'],
    question:['Who stops the apple?', 'rabbit','bee','pip'],
    reminder:'What would you pack for a picnic?',
    talk:'Find a basket. Take turns naming a snack and packing it. Say “In it goes!” each time.',
    stamp:'picnic'
  },
  {
    id:'rain',title:'Room for Two',theme:'lagoon',
    pages:[
      ['A flower makes a fine bed.', 'flower', 'Can you find the sleepy bee?'],
      ['Drip, drop! Rain on my head!', 'rain', 'Where could Bee hide?'],
      ['Pip finds a leaf. A roof for one.', 'leaf', 'Can you find the leaf?'],
      ['Scoot over, Pip! Room for two!', 'pip', 'Can you help Bee stay dry?'],
      ['Out peeks the sun.', 'sun', 'Where is the sun?'],
      ['A rainbow! Room for everyone!', 'rainbow', 'Can you trace the rainbow?']
    ],
    words:['flower','bee','rain','leaf','sun','rainbow'],
    targets:['flower','leaf','sun'],
    sounds:['sun','bee','rain'],
    question:['What keeps Bee dry?', 'leaf','flower','rainbow'],
    reminder:'How could you make a roof for two?',
    talk:'Make a little roof with your hands. Invite someone to tuck two fingers under it. Is there room for one more?',
    stamp:'rainbow'
  },
  {
    id:'night',title:'One Little Light',theme:'midnight',
    pages:[
      ['Up comes the moon. Down goes the sun.', 'moon', 'Can you find the moon?'],
      ['Which way is home, Pip?', 'home', 'Which path would you take?'],
      ['A star in the grass?', 'star', 'Can you find a tiny light?'],
      ['Blink, blink! A little bug!', 'bug', 'Can you make the bug glow?'],
      ['One little light. Then two. Then three!', 'light', 'Light up all three bugs.'],
      ['A path of lights, all the way home.', 'home', 'Can you find the door?'],
      ['One last blink for Pip.', 'blink', 'Can you blink back?'],
      ['Two sleepy eyes blink back.', 'blink', 'Can you tuck Pip in?']
    ],
    words:['moon','star','bug','grass','home','door'],
    targets:['moon','star','bug'],
    sounds:['moon','star','bug'],
    question:['Who lights the way home?', 'bug','rabbit','bee'],
    reminder:'How would you say good night without a sound?',
    talk:'Take turns blinking a secret message. Try one slow blink, two quick blinks, then close your eyes together.',
    stamp:'bug'
  },
  {
    id:'hat',title:'The Hat Boat',theme:'pond',long:true,
    pages:[
      ['Rabbit wore his favorite red hat to the pond.', 'hat', 'What color is the hat?'],
      ['A gust of wind lifted it right off his head!', 'wind', 'Where will the hat land?'],
      ['The hat landed upside down and floated like a boat.', 'boat', 'What keeps the hat afloat?'],
      ['Across the pond, a little mouse waved from a rock.', 'mouse', 'Why is Mouse waving?'],
      ['The water was rising, and Mouse could not swim.', 'water', 'What could Mouse ride in?'],
      ['When the hat drifted close, Mouse jumped inside.', 'hat', 'How does Mouse feel now?'],
      ['Pip spotted a long stick that could reach the hat.', 'stick', 'Can you find the stick?'],
      ['Rabbit used the stick to pull Mouse safely to shore.', 'rabbit', 'How did Rabbit help?'],
      ['When Rabbit put his hat back on, two tiny ears popped out!', 'ears', 'Who came along for the ride?']
    ],
    words:['hat','pond','mouse','rock','stick','boat'],
    targets:['hat','mouse','stick'],sounds:['hat','pond','boat'],
    question:['What helped Rabbit reach across the water?', 'stick','rock','leaf'],
    reminder:'What else could Mouse use as a boat?',
    talk:'Try a leaf and a little stone in a bowl of water with a grown-up. Which one would you pick for Mouse?',
    stamp:'hat',order:[1,5,8]
  },
  {
    id:'beat',title:'The Missing Beat',theme:'music',long:true,
    pages:[
      ['Pip and Rabbit were getting ready for the forest concert.', 'concert', 'Who is getting ready to play?'],
      ['Rabbit beat a drum while Pip tapped two sticks together.', 'drum', 'Can you tap along?'],
      ['Bee began to hum, but something was still missing.', 'bee', 'What sound does Bee make?'],
      ['Behind a tall fern, a little frog was tapping one foot.', 'frog', 'Who is hiding in the leaves?'],
      ['Whenever the music stopped, the little foot stopped too.', 'foot', 'Why might Frog be hiding?'],
      ['Frog wanted to join in, but the drum was too loud.', 'drum', 'How could Rabbit help?'],
      ['Instead of banging the drum, Rabbit brushed it with a feather.', 'feather', 'What makes the drum softer?'],
      ['As the music grew softer, Frog hopped out and sang one low note.', 'frog', 'Can you hum a low note?'],
      ['This time, when Frog sang, the whole forest sang back.', 'forest', 'What changed for Frog?']
    ],
    words:['drum','frog','feather','stick','fern','bee'],
    targets:['drum','frog','feather'],sounds:['drum','tap','frog'],
    question:['What made the drum quiet enough for Frog to sing?', 'feather','stick','fern'],
    reminder:'How could you make a quiet concert at home?',
    talk:'Take turns tapping a rhythm. Play it loudly, then softly. Try leaving a little silence for the other person to fill.',
    stamp:'drum',order:[1,3,8]
  },
  {
    id:'seed',title:'A Pocket of Spring',theme:'spring',long:true,
    pages:[
      ['Just before winter, Grandma gave Pip a tiny seed in a paper bag.', 'seed', 'What could be inside the seed?'],
      ['She said he could keep a little piece of sunshine in his pocket.', 'pocket', 'How could sunshine fit in there?'],
      ['All winter long, Pip waited for a golden glow, but the bag stayed dark.', 'bag', 'Why did Pip expect a glow?'],
      ['When the snow melted, he opened the bag and found the same little seed.', 'snow', 'What could help the seed change?'],
      ['Perhaps the sunshine was waiting for him to plant it in the soil.', 'soil', 'Where should Pip put the seed?'],
      ['Each morning he watered the soil, even when there was nothing to see.', 'soil', 'What was happening underground?'],
      ['One morning, a green shoot pushed up between two little stones.', 'shoot', 'Can you find the new shoot?'],
      ['By summer, the plant was so tall that Pip had to look straight up.', 'plant', 'What might open at the top?'],
      ['A bright yellow sunflower opened above him, as round as the sun.', 'sunflower', 'What did Grandma mean by sunshine?'],
      ['When the petals fell, Pip packed a little sunshine for each of his friends.', 'sunshine', 'What did Pip put in the bags?']
    ],
    words:['seed','bag','snow','shoot','sunflower','sun'],
    targets:['seed','snow','sunflower'],sounds:['seed','sun','leaf'],
    question:['What could Pip give his friends so they could grow their own sunshine?', 'seed','snow','rock'],
    reminder:'What do you think your own little seed might become?',
    talk:'Plant a seed together. Draw the soil on the first day and look again in a week. Tell someone what changed.',
    stamp:'sunflower',order:[2,6,9]
  },
  {
    id:'case',title:'The Missing Star',theme:'frost',long:true,
    pages:[
      ['Rabbit left a little star on a blue plate by the window.', 'star', 'Look closely. What do you notice?'],
      ['When he came back, the star was gone, but the plate was wet.', 'plate', 'What did the star leave behind?'],
      ['Pip found tiny paw prints outside. Had Mouse climbed in through the window?', 'mouse', 'Do the tracks prove it was Mouse?'],
      ['The window was still shut, and the tracks stopped at the glass.', 'window', 'What is missing on the inside?'],
      ['Pip asked where the star came from. Rabbit pointed to the freezer.', 'freezer', 'What can a freezer do to water?'],
      ['Inside were six more stars, made of water that had frozen into ice.', 'ice', 'What happens when ice gets warm?'],
      ['Pip put two ice stars on plates, one in sunshine and one in shade.', 'shade', 'Which star will change faster?'],
      ['As the star in the sun got smaller, the puddle around it grew bigger.', 'puddle', 'Where is the water coming from?'],
      ['The warm sunshine had melted the ice. Nobody had taken the star!', 'ice', 'Which clue helped you solve the case?'],
      ['That night, Rabbit poured the water into a star mold and put it in the freezer.', 'water', 'What will they find in the morning?'],
      ['By morning the star was back, and Rabbit had made one for Mouse, too.', 'star', 'Can you explain the mystery to Mouse?']
    ],
    words:['star','plate','window','mouse','ice','puddle'],
    targets:['plate','ice','puddle'],sounds:['sun','star','wet'],
    question:['What changed the ice into a puddle?', 'sun','mouse','plate'],
    reminder:'How would you test your idea with two ice cubes?',
    talk:'With a grown-up, put two equal ice cubes on matching plates. Put one in the sun and one in the shade. Predict, watch and compare. What stays the same?',
    stamp:'ice',order:[1,6,10]
  }
]
export const blends={
  wet:['w','e','t'], hat:['h','a','t'], pond:['p','o','n','d'], boat:['b','oa','t'],
  drum:['d','r','u','m'], tap:['t','a','p'], frog:['f','r','o','g'], seed:['s','ee','d'],
  red:['r','e','d'], in:['i','n'], stop:['s','t','o','p'],
  sun:['s','u','n'], bee:['b','ee'], rain:['r','ai','n'],
  moon:['m','oo','n'], star:['s','t','ar'], bug:['b','u','g'],
  pip:['p','i','p'], leaf:['l','ea','f']
}
export const word = token => token.replace(/[^a-zA-Z]/g, '').toLowerCase()
export const prompts = {
  retry:'Listen and try again.', correct:'You got it!', cheer:'Hooray! Great job!',
  match:'Tap the word.', blend:'Slide your finger across the sounds.', soundtask:'Which word do these sounds make?',
  'good-1':'That’s it!', 'good-2':'Well done!', 'good-3':'You found it!',
  'hint-berries':'Tap each blueberry.', 'hint-apple':'Quick! Tap the apple!', 'hint-leaf':'Tap the leaf to help Bee.',
  'hint-glow':'Tap the three little bugs.', 'hint-sleep':'Tap Pip to tuck him in.',
  'hint-poem':'Can you say it with me?', 'one-more':'One more time!',
  ...Object.fromEntries(books[0].targets.map(w=>['pack-'+w, 'Put the '+w+' in the basket.'])),
  ...Object.fromEntries(books.flatMap(book => [
    [book.id+'-question',book.question[0]], [book.id+'-talk',book.reminder],
    ...book.pages.map((p,i)=>[book.id+'-ask-'+i,p[2]]),
    ...book.targets.map(w=>['find-'+w, 'Find the '+w+'.'])
  ]))
}
export const extras=['tracks','paw','stick','rabbit','water','freezer','Pip','cloud','ladybug','sun','leaf','flower','bee','basket','rabbit','rainbow','rain','picnic','apple','pear','blueberries','door','home','moon','star','grass','bug','light','firefly','night','sleep','path','paws','red','yellow','one','two','three']
export function scripts(){
  const entries={...prompts}
  for(const b of books) b.pages.forEach(([line],i)=>{
    entries[b.id+i]=line
    for (const token of line.split(' ')) entries[word(token)]=word(token)
  })
  for(const w of [...extras,...books.flatMap(b=>b.words),...Object.keys(blends)])entries[word(w)]=w
  entries.pip='Pip'
  entries.a="uh"
  return entries
}
