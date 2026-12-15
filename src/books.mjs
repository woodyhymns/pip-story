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
  }
]
export const blends={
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
export const extras=['Pip','cloud','ladybug','sun','leaf','flower','bee','basket','rabbit','rainbow','rain','picnic','apple','pear','blueberries','door','home','moon','star','grass','bug','light','firefly','night','sleep','path','paws','red','yellow','one','two','three']
export function scripts(){
  const entries={...prompts}
  for(const b of books) b.pages.forEach(([line],i)=>{
    entries[b.id+i]=line
    for (const token of line.split(' ')) entries[word(token)]=word(token)
  })
  for(const w of extras)entries[word(w)]=w
  entries.a="uh"
  return entries
}
