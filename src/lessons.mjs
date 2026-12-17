import {collection} from './tales.mjs'
// A prompt, two possible answers with different feedback, and a speaking model.
// A question without choices invites an open prediction. It never grades speech.
export const lessons={
  picnic:[
    [2,'I counted one, then two. How many berries did you count?',
      ['three','Three! You counted each berry just once.'],['two','Two are in front. Can you spot one behind them?'],
      'I can see three blueberries.'],
    [4,'Why did the apple stop rolling?',null,null,'I think the rabbit caught it with two soft paws.']
  ],
  rain:[
    [1,'Bee needs a roof. Which would work better?',
      ['leaf','A big leaf can keep the rain off Bee.'],['rain','Rain is what made Bee wet! Look for something wide.'],
      'Bee can hide under a leaf.'],
    [3,'What would you say to invite Bee under your roof?',null,null,'Come and sit with me, Bee!']
  ],
  night:[
    [2,'Is that really a star? What do you think it might be?',null,null,'I think it might be a little bug.'],
    [5,'Which little friend made the path bright?',
      ['bug','Yes! Each bug carried a tiny light.'],['rabbit','Rabbit has soft paws. We need a friend that glows.'],
      'The bugs showed Pip the way home.']
  ],
  hat:[
    [2,'Did you notice how the hat landed? What else can float like that?',
      ['boat','Exactly. The hat has a hollow middle, just like a boat.'],['rock','A rock sinks in this pond. What could carry a passenger?'],
      'The hat floats like a boat.'],
    [4,'Mouse cannot swim. What could carry Mouse to the shore?',
      ['hat','You put two clues together! The hat floats, and Mouse fits inside.'],['rock','The rock is safe for now. But can it move across the pond?'],
      'Mouse can ride in the hat because it floats.'],
    [7,'What would you say if you were Mouse? Start with, Thank you for...',null,null,'Thank you for pulling me out of the pond!']
  ],
  beat:[
    [3,'Listen to the beat. What do you think Frog wants to do?',null,null,'I think Frog wants to play with the band.'],
    [5,'Frog likes the music, but the drum is too loud. What could Rabbit use?',
      ['feather','A soft feather! Rabbit could brush the drum instead of hitting it.'],['stick','A hard stick makes a sharp sound. Can you find something softer?'],
      'I would use a feather to make a softer sound.'],
    [7,'Your turn to sing. Can you make a low sound and then a high one?',null,null,'First I sing low. Then I sing high. Now you try!']
  ],
  seed:[
    [2,'Pip expects a light. Do you think Grandma meant real sunshine?',null,null,'Maybe Grandma meant something yellow, like the sun.'],
    [4,'It is time to plant the seed. Where could its roots grow?',
      ['soil','Soft soil gives roots room to grow and holds water for the seed.'],['bag','The bag kept it safe, but it was dry. Where could the roots spread out?'],
      'The seed needs water and a place to grow.'],
    [8,'Now I see why Grandma called it sunshine! Can you explain the secret?',null,null,'The seed became a flower that looks like the sun.']
  ],
  case:[
    [3,'Detective, can we be sure Mouse came inside? Pick the clue that makes you doubt it.',
      ['window','Right. The window was shut. Paw prints outside do not prove Mouse came in.'],['mouse','We know Mouse was nearby. Look again at the way into the room.'],
      'I am not sure it was Mouse, because the window was shut.'],
    [5,'Think about the wet plate. What do you think happened to the missing star?',null,null,'My guess is that the ice turned into water. How could we check?'],
    [6,'Let’s make a fair test. What should we change, the sunshine or the plates?',
      ['sun','Yes. Use matching plates and equal stars. Change only the sunlight.'],['plate','Different plates might warm up differently. Let’s keep the plates the same.'],
      'One star is in the sun. The other is in the shade.'],
    [8,'Tell me your evidence. Try starting with, I know the ice melted because...',null,null,'I know the ice melted because the puddle grew as the star got smaller.']
  ],
  kite:[
    [3,'Look at that ribbon. If a breeze came along, what would it move most easily?',
      ['ribbon','A light ribbon can flutter even in a gentle breeze.'],['rock','That rock is heavy. Which one is lighter?'],
      'The ribbon will move because it is light.'],
    [5,'How do you know the wind is blowing? Give me two clues.',null,null,'The grass is bending and the flag is flapping.'],
    [7,'Can you tell me how to spot something invisible?',null,null,'I can see what the wind moves.']
  ],
  shell:[
    [2,'Take me back to the beginning. Where did Nori first see the shell?',
      ['coral','Right between two pink corals. Now it is somewhere else!'],['plant','That is where it was at lunchtime. Think back to the pink shapes.'],
      'First it was by the coral. Then it moved.'],
    [4,'The shell is moving, but the leaf is still. What is your theory?',null,null,'Maybe something is hiding inside the shell.'],
    [6,'Two eyes and a pair of claws. Which animal fits both clues?',
      ['crab','Yes, a crab has claws. What a clever way to carry a house!'],['octopus','Nori has eight soft arms. Look for a pair of hard pincers.'],
      'I think it is a crab because I can see claws.']
  ],
  dot:[
    [2,'Let’s read the pictures like a map. Which clue comes first?',
      ['bridge','The bridge comes first. The clock is next.'],['moon','The moon is the last picture. Start on the left.'],
      'First the bridge, then the clock, then the moon.'],
    [5,'Both towers have golden roofs. Which detail tells Dot where to go?',
      ['clock','The clock matches the middle picture on the label.'],['bell','A bell can tell us the time too. What did the picture show?'],
      'I would follow the clock because it matches the label.'],
    [8,'The train crossed the same bridge as Dot. What might be waiting at the end?',null,null,'Maybe the train will stop at a little blue door.']
  ]
}
// Each split is a natural place to pause, with its own spoken recording.
for(const {book,stops} of collection)lessons[book.id]=stops
const cuts={
  ...Object.fromEntries(collection.flatMap(item=>item.breaks)),
  kite3:[4],kite5:[4],kite7:[3],shell2:[6],shell4:[3],shell6:[6],dot2:[3,6],dot5:[5],dot8:[5],
  picnic2:[3],picnic4:[2,6],rain1:[3],rain3:[3],night2:[2,5],night5:[4],
  hat2:[3],hat4:[3,6],hat7:[2,5],beat3:[4],beat5:[5],beat7:[4,8],
  seed2:[3,5],seed4:[4],seed8:[5],case3:[4,7],case5:[3,9],case6:[6],case8:[5,9]
}
export const echoParts=Object.fromEntries(Object.entries(lessons).flatMap(([id,stops])=>stops.map(([page,,,,model])=>{
  const words=model.split(' '),key=id+page
  const ends=[0,...cuts[key],words.length]
  return ['olive-'+key,ends.slice(1).map((end,i)=>words.slice(ends[i],end).join(' '))]
})))

export const coachLines={
  ...Object.fromEntries(Object.entries(echoParts).flatMap(([id,parts])=>parts.map((part,i)=>[id+'-part'+i,part.replace(/,$/,'')]))),
  'olive-welcome':'Hi, I’m Olive! Let’s read together.',
  'olive-voice':'Now you try. You can use your own words.',
  'olive-order':'Can you put these pictures in story order? Tap what happened first.',
  'olive-next':'What happened next?',
  'olive-look':'Look again. What had to happen before that?',
  'olive-solve':'That’s the whole story! You put the clues together.',
  ...Object.fromEntries(Object.entries(lessons).flatMap(([id,stops])=>stops.flatMap(([page,q,yes,no,model])=>{
    const key='olive-'+id+page
    return [[key,q],[key+'-model',model],...(yes?[[key+'-yes',yes[1]],[key+'-no',no[1]]]:[])]
  })))
}
