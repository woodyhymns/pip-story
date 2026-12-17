// No network or permissions are required. Progress is local to this browser.
const $=s=>document.querySelector(s)
const $$=s=>[...document.querySelectorAll(s)]
const main=$('main'),panel=$('dialog'),header=$('header')
const defaults={episode:0,pages:books.map(()=>0),auto:true,chinese:false,speed:1,questions:true,spots:true,finds:[],awards:[],read:[],review:[],rounds:books.map(()=>0),motion:true}
const storeKey='pip-pals-reader-2'
let saved={}
try{saved=JSON.parse(localStorage.getItem(storeKey))||{}}catch{}
const prefs={...defaults,...saved}
if(!books[prefs.episode])prefs.episode=0
for(const k of ['finds','awards','read','review','pages','rounds'])if(!Array.isArray(prefs[k]))prefs[k]=defaults[k]
prefs.pages=books.map((b,i)=>b.pages[prefs.pages[i]]?Number(prefs.pages[i]):0)
prefs.rounds=books.map((b,i)=>Number(prefs.rounds[i])||0)
if(![.7,.85,1,1.2].includes(prefs.speed))prefs.speed=1


const save=()=>{try{localStorage.setItem(storeKey,JSON.stringify(prefs))}catch{}}
let mode='home', episode=prefs.episode, page=prefs.pages[episode], quiz=null, cardList=false
let modal='', full=false, toastTimer
const book=()=>books[episode]
const current=()=>book().pages[page]
const last=()=>page===book().pages.length-1
const labels={story:'Stories',cards:'Words',game:'Games'}
const pretty=w=>['pip','mia','nori','dot'].includes(w)?w[0].toUpperCase()+w.slice(1):w
const maxStars=b=>b.order?9:8
let phonicsWord='',collected=new Set()
function toast(message){
  clearTimeout(toastTimer)
  $('#toast').textContent=message
  $('#toast').classList.add('show')
  toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2500)
}
// Audio and all follow-up tasks share a session. A new tap retires the old one.
const player=new Audio()
player.preload='auto'
let sequence=0,active='',paused=false,delay=0,frame=0,highlight=null
function clearHighlight(){
  highlight?.classList.remove('lit')
  highlight=null
}
function stop(){
  clearCarry()
  sweep=null
  clearListeningCue()
  clearReaderWait()
  $('.stage')?.classList.remove('waiting')
  sequence++
  player.onended=player.onerror=null
  player.pause()
  clearTimeout(delay);cancelAnimationFrame(frame)
  clearHighlight()
  active='';paused=false;cardList=false
  $$('.playing-sound').forEach(n=>n.classList.remove('playing-sound'))
  $$('.talking,.picked').forEach(el=>el.classList.remove('talking','picked'))
  $('.bubble')?.remove()
  syncPlayer()
}
function later(fn,ms){
  clearTimeout(delay)
  const token=sequence
  delay=setTimeout(()=>{if(token===sequence)fn()},ms)
}
function syncPlayer(){
  const b=$('[data-act="play"]')
  if(b){
    const running=(active==='read'||active==='opening')&&!paused
    b.innerHTML=icon(running?'pause':'play',36)
    b.setAttribute('aria-label',running?'Pause':paused?'Resume':'Play story')
  }
  const all=$('[data-act="all"]')
  if(all)all.innerHTML=cardList?icon('pause',17)+'Pause':icon('play',17)+'Play all'
}
function play(id,done,track=false){
  const token=sequence
  let complete=false
  function finish(failed=false){
    if(token!==sequence||complete)return
    complete=true
    clearReaderWait()
    cancelAnimationFrame(frame)
    clearHighlight()
    if(failed){
      if(warmLine?.id===id)warmLine=null
      if(listeningCue){stop();return}
      stop()
      if(track)readerNote('Tap play to hear this page again.')
      else if(mode==='game'&&task()&&!quiz.solved&&$('.feedback')){
        $('.feedback').textContent=task().type==='listen'?'Find the '+task().key+'. Tap the speaker to retry.':'Tap the speaker to try again.'
      }else toast('Tap the speaker to try again.')
      return
    }
    done?.()
  }
  player.onended=player.onerror=null
  player.src=warmLine?.id===id&&warmLine.src?warmLine.src:audio[id]
  player.playbackRate=id.startsWith('sound-')?1:prefs.speed
  if(track)watchReaderWait()
  // An ended event also fires for a playable fragment. Use media time
  // (independent of speed) and allow for the word alignment's rounding.
  const lastWord=track?times[id].at(-1)[1]:cueEnds[id]
  player.onended=()=>finish(lastWord!=null&&!(player.currentTime*1000+100>=lastWord))
  player.onerror=()=>finish(true)
  player.play().catch(()=>{if(!paused)finish(true)})
  if(track){
    const words=$$('.token')
    const tick=()=>{
      if(token!==sequence||complete)return
      const now=player.currentTime*1000
      const idx=times[id].findIndex(([s,e],i)=>now>=s-70 && now<Math.min(e+80,(times[id][i+1]?.[0]??Infinity)-70))
      if(highlight!==words[idx]){
        clearHighlight()
        highlight=words[idx]
        highlight?.classList.add('lit')
      }
      frame=requestAnimationFrame(tick)
    }
    tick()
  }
}
// A slow media request and a deliberate pause between pages need different cues.
let readerWaitTimer
function clearReaderWait(){
  clearTimeout(readerWaitTimer)
  player.onplaying=player.onwaiting=null
  $('.reader-note')?.remove()
}
function readerNote(message){
  const stage=$('.stage')
  if(!stage)return
  let note=stage.querySelector('.reader-note')
  if(!note){
    note=document.createElement('span')
    note.className='reader-note'
    note.setAttribute('role','status')
    stage.append(note)
  }
  note.textContent=message
}
function watchReaderWait(){
  const waiting=()=>{
    clearTimeout(readerWaitTimer)
    readerWaitTimer=setTimeout(()=>{
      if(!paused&&active==='read'&&player.readyState<3)readerNote('Loading audio…')
    },650)
  }
  player.onwaiting=waiting
  player.onplaying=()=>{
    clearTimeout(readerWaitTimer)
    $('.reader-note')?.remove()
  }
  waiting()
}
function say(id,el){
  stop()
  active='single'
  el?.classList.add('talking')
  play(id,()=>later(stop,240))
}
// Leave the listener a little time to think at a question or a reveal.
// These are additional pauses after the narrator's natural breath.
const rests={
  picnic:[850,850,1250,700,980,1800],
  rain:[1150,950,1150,1250,1000,1800],
  night:[1430,1870,1950,1400,1630,1520,2010,2650],
  hat:[1130,760,1330,1080,1670,1010,1190,1300,1900],
  beat:[1100,950,1520,1400,1490,1630,1150,1570,1900],
  seed:[1250,1560,1420,1360,1510,1550,1190,1510,1620,2020],
  case:[1100,1420,1820,1280,1450,1620,1780,1420,1310,1660,2020],
  kite:[940,1120,1730,1160,1060,1360,1120,1800],
  shell:[1060,1310,1550,1660,1370,1540,1020,1350,1900],
  dot:[1110,1010,1670,1110,1220,1300,1460,1240,1560,1950]
}
const restAfterPage=()=>Math.round((rests[book().id]?.[page]??1350)/prefs.speed)

// Warm just one upcoming line while its illustration is loading. Keep speech
// playback on the same unlocked media element on phones.
let warmLine=null
function prepareNextLine(id){
  if(location.protocol==='file:'||!id||!audio[id]||audio[id].startsWith('data:'))return
  if(warmLine?.id===id)return
  const entry={id}
  warmLine=entry
  const discard=()=>{if(warmLine===entry)warmLine=null}
  fetch(audio[id],{priority:'low'}).then(async response=>{
    if(warmLine!==entry)return
    if(response.status!==200)return discard()
    const blob=await response.blob()
    if(blob.size!==lineBytes[id])return discard()
    const reader=new FileReader()
    reader.onerror=reader.onabort=discard
    reader.onload=()=>{if(warmLine===entry)entry.src=reader.result}
    reader.readAsDataURL(blob)
  }).catch(discard) // Ordinary playback still requests the file on demand.
}

function read(one=false){
  stop()
  if($('.stage[data-illustration=error]'))story()
  const stage=$('.stage')
  if(stage?.dataset.illustration==='loading'){
    const token=sequence
    active='opening';syncPlayer()
    stage.addEventListener('illustrated',()=>{
      if(token===sequence&&!panel.open&&!document.hidden)read(one)
    },{once:true})
    return
  }
  active='read';syncPlayer()
  const id=book().id+page
  $('.voice')?.classList.add('talking')
  function narrate(){
    play(id,()=>{
      if(!prefs.read.includes(id)){prefs.read.push(id);save()}
      $('.voice')?.classList.remove('talking')
      if(one){stop();return}
      if(withOlive()&&pauseHere()){later(guide,790);return}
      if(!prefs.auto){stop();if(prefs.questions)later(invite,520);return}
      if(!last())readerNote('Turning the page…')
      later(()=>{
        stop()
        if(last())openPanel('end')
        else turn(page+1)
      },restAfterPage())
    },true)
    if(!one&&!last()&&prefs.auto)prepareNextLine(book().id+(page+1))
  }
  if(!one&&withOlive()&&!prefs.metOlive){
    play('olive-welcome',()=>{prefs.metOlive=true;save();later(narrate,220)})
  }else narrate()
}
function togglePlay(){
  if(active==='opening')return stop()
  if(active!=='read')return read()
  if(paused){
    paused=false
    const token=sequence
    player.play().catch(()=>{if(sequence===token)stop()})
  }else if(player.ended){stop();return}
  else{player.pause();paused=true;$('.reader-note')?.remove()}
  syncPlayer()
}
function point(el,id){
  stop();active='touch'
  let w=word(id)
  el.classList.add('picked')
  const stage=$('.stage')
  const a=el.getBoundingClientRect(),b=stage.getBoundingClientRect()
  const tag=document.createElement('span')
  tag.className='bubble'
  const idNow=book().id+page
  if(el.matches('[data-id=one],[data-id=two],[data-id=three]')){
    if(!collected.has(el)){
      collected.add(el)
      el.dataset.total=String(collected.size)
      el.classList.add('counted')
      el.setAttribute('aria-label','Counted '+collected.size)
    }
    w=['one','two','three'][Number(el.dataset.total)-1]
    if(collected.size===3){
      $('.stage').classList.add('all-found')
      burst(el)
    }
  }
  if(book().genre)respondToClue(el,w)
  if(idNow==='picnic3'&&w==='apple'){
    $('.stage').classList.add('caught')
    w='stop';burst(el)
  }
  if(idNow==='night7'&&w==='pip')$('.stage').classList.toggle('asleep')
  if(idNow==='night3'&&w==='bug')$('.stage').classList.toggle('glowing')
  if(idNow==='rain2'&&w==='leaf')$('.stage').classList.add('shelter')
  if(idNow==='rain5'&&w==='rainbow')burst(el)
  if(idNow==='night5'&&w==='door')$('.stage').classList.add('welcome')
  const clue=takeNote(el,w)
  tag.innerHTML=`<b lang="en">${pretty(w)}</b>`


  tag.style.left=Math.max(70,Math.min(b.width-70,a.left+a.width/2-b.left))+'px'
  const up=a.top-b.top
  tag.style.top=(up>=74?up-8:Math.max(65,a.bottom-b.top+12))+'px'
  tag.classList.toggle('below',up<74)
  stage.append(tag)
  play(w,()=>{
    if(clue)later(()=>play(clue,stop),220)
    else if(idNow==='rain2'&&w==='leaf')later(()=>turn(3),550)
    else later(stop,1100)
  })
}
// Each region is placed on the original 1200 x 520 artwork. Hide only its hint dot when requested.
const regions={
  night0:[['moon',356,114,178,164,78,72],['sun',858,194,166,111],['pip',518,319,213,199,27,70]],
  night1:[['moon',728,97,139,130],['pip',370,278,300,216,28,73],['path',815,373,268,106,52,50]],
  night2:[['star',760,230,174,148,76,52],['grass',787,356,214,104],['pip',342,294,319,258,30,72]],
  night3:[['bug',801,233,327,260,70,68],['pip',292,260,366,240,34,67]],
  night4:[['one',445,128,131,126,28,64],['two',647,221,155,143,29,65],['three',848,330,158,145,29,62],['pip',392,349,210,153],['moon',933,96,135,135]],
  night5:[['door',842,308,125,135,69,68],['home',833,177,279,146],['bug',521,389,143,96,68,38],['pip',354,316,202,169]],
  night6:[['bug',852,245,179,156,72,65],['home',491,148,384,181],['pip',501,341,193,161,28,70]],
  night7:[['pip',483,246,184,175,23,74],['leaf',720,403,532,119],['bug',781,206,79,102,19,25],['moon',862,155,106,110]],

  picnic0:[['basket',966,368,118,122],['apple',764,270,284,288,73,44],['pip',402,255,319,271,30,75],['ladybug',551,446,66,60],['leaf',311,446,300,75],['flower',85,296,88,92]],
  picnic1:[['pear',753,276,219,272,81,58],['pip',390,270,300,258,27,70],['basket',958,360,129,150],['ladybug',551,446,66,60]],
  picnic2:[['one',735,209,162,138,42,62],['two',666,339,143,143,55,57],['three',825,325,159,154,56,53],['pip',357,248,324,272,31,76],['basket',961,351,144,143],['ladybug',551,446,66,60]],
  picnic3:[['apple',780,299,223,235,68,74],['pip',380,190,245,226,26,68]],
  picnic4:[['rabbit',812,222,162,344,81,71],['apple',605,315,213,202,69,58],['pip',332,265,229,198]],
  picnic5:[['rabbit',823,210,173,345,78,68],['picnic',602,297,179,165,60,64],['pip',381,280,219,202],['pear',498,397,78,83],['apple',697,403,90,82],['blueberries',593,407,83,74]],
  rain0:[['bee',703,166,234,193,33,61],['flower',734,365,216,184,65,56],['pip',391,318,211,161]],
  rain1:[['rain',645,120,204,154,47,70],['bee',729,272,206,138,76,64],['pip',394,251,341,238],['flower',886,370,129,137]],
  rain2:[['leaf',753,219,337,229,74,32],['pip',388,280,266,211,30,76],['rain',537,118,119,117]],
  rain3:[['leaf',608,138,500,182,48,48],['bee',716,352,152,127,66,58],['pip',443,328,194,166]],
  rain4:[['sun',704,142,213,194,37,76],['bee',751,314,184,143],['pip',393,296,237,167],['leaf',520,437,197,74]],
  rain5:[['rainbow',615,180,629,304,46,25],['bee',755,307,179,147,74,62],['pip',423,328,228,179]]
}
function spot([key,x,y,w,h,u,v]){
  return `<button data-act="point" data-id="${key}" class="spot" style="--x:${x};--y:${y};--w:${w};--h:${h}" aria-label="Hear ${pretty(key)}">${u&&prefs.spots?`<i style="left:${u}%;top:${v}%"></i>`:''}</button>`
}
function topBar(){
  header.innerHTML=`
    <button class="logo" data-act="home" aria-label="My bookshelf">${pic('logo')}<span>Pip <em>&amp;</em> Pals</span></button>
    <nav>${Object.entries(labels).map(([id,text])=>`<button data-act="go" data-id="${id}" aria-current="${id===(mode==='home'?intent:mode)?'page':'false'}">${icon(id,25)}${id==='story'&&mode!=='home'?'Bookshelf':text}</button>`).join('')}</nav>
    <div class="tools">
      <button data-act="stars" class="stars" aria-label="My stars. ${prefs.awards.length} collected">${pic('star')}<b>${prefs.awards.length}</b></button>
      <button data-act="settings" aria-label="Reading settings" class="circle settings">${icon('settings',24)}</button>
    </div>`
}
function episodeButton(){
  return `<button class="episode" data-act="shelf" aria-label="Choose a story. Now reading ${book().title}">${icon('bookmark',21)}<b>${book().title}</b>${icon('down',17)}</button>`
}
function toggle(id,text){
  return `<button class="switch" role="switch" aria-checked="${prefs[id]}" data-act="toggle" data-id="${id}">${text}<i></i></button>`
}
function progress(){
  return `<div class="progress"><div class="dots">${book().pages.map((p,i)=>`<button data-act="page" data-id="${i}" class="${i<page?'past':i===page?'here':''}" aria-label="Page ${i+1}" aria-current="${page===i?'step':'false'}">${i===page?pic(book().genre||['dot','kite','shell'].includes(book().id)?book().stamp:'logo'):'<i></i>'}</button>`).join('')}</div><b>${page+1}<span> / ${book().pages.length}</span></b></div>`
}
// In the single-file edition a pair of drawings can exceed 400k characters.
// Keep their data URLs out of the HTML parser when turning pages.
function mountDrawing(id,en){
  const picture=$('.scene picture')
  const small=document.createElement('source')
  small.media='(max-width:650px) and (orientation:portrait)'
  small.srcset=pictureURL(art['small-'+id])
  const drawing=new Image()
  drawing.className='drawing'
  drawing.dataset.art=id
  drawing.draggable=false
  drawing.alt=en
  picture.append(small,drawing)
  drawing.src=pictureURL(art[id])
}
function story(){
  const id=book().id+page,[en,key,prompt]=current()
  collected=new Set()
  const spots=book().long?spreadSpots(id):[...regions[id]]
  if(episode===0||(episode===1&&page===0))spots.push(['sun',961,98,140,143])
  const words=en.split(' ').map((token,i)=>{
    const w=word(token)
    const cls=w===key?'focus':''
    return `<button data-act="word" data-id="${w}" class="token ${cls}">${token}</button>`
  }).join(' ')
  main.innerHTML=`<section class="reader ${book().long?'long-read':''}" aria-label="${book().title}">
    <div class="book">
      <div class="stage" data-page="${id}">
        <div class="scene"><picture></picture>${details(id)}${spots.map(spot).join('')}</div>
        ${episodeButton()}${notebookButton()}
        <button data-act="full" class="circle expand" aria-label="${full?'Exit full screen':'Full screen'}">${icon(full?'shrink':'full',23)}</button>
        <svg class="edge" viewBox="0 0 1200 24" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12Q75 1 151 13T301 13 451 13 601 13 751 13 901 13 1051 13 1201 13V25H0Z" fill="#fffefa"/></svg>
      </div>
      <div class="caption">
        <button data-act="voice" class="voice circle" aria-label="Hear this page again">${icon('speaker',26)}</button>
        <div class="lines"><div class="sentence" lang="en">${words}</div>
          <div id="story-translation" lang="zh-Hans" hidden></div>
          <button class="wonder" data-act="wonder" aria-label="Ask a story question">${icon('speaker',17)}<span>${prompt}</span></button>
        </div>
        <button data-act="coach" class="circle trans teacher ${withOlive()?'guided':''}" title="Read with Olive" aria-label="Read with Olive, your story coach">${pic('olive')}<i>${withOlive()?icon('check',13):'?'}</i></button>

      </div>
    </div>
    <div class="controls">
      ${progress()}
      <div class="transport">
        <button data-act="prev" class="circle skip" aria-label="Previous page" ${page===0?'disabled':''}>${icon('prev',28)}</button>
        <button data-act="play" class="circle primary" aria-label="Play story">${icon('play',36)}</button>
        ${last()?`<button data-act="finish" class="circle skip start-game" aria-label="Finish the story">${icon('game',32)}<span>Play</span></button>`:`<button data-act="next" class="circle skip" aria-label="Next page"><span>Next</span>${icon('next',22)}</button>`}
      </div>
      <div class="options">
        <button class="subtitle-toggle" data-act="toggle" data-id="chinese" lang="zh-Hans" aria-controls="story-translation" title="Chinese subtitles"><i>${icon('check',14)}</i>${subtitles.label}</button>
        <button data-act="speed" class="rate" aria-label="Reading speed">${prefs.speed.toFixed(prefs.speed===0.85?2:1)}× ${icon('down',16)}</button>${toggle('auto','Auto-turn')}</div>
    </div>
  </section>`
  mountDrawing(id,en)
  clueHint()
  showSubtitles()
  if(location.hash){
    try{history.replaceState(null,'','#'+book().id+(page?'/'+(page+1):''))}catch{}
  }
  if(location.protocol!=='file:')prepareIllustration($('.stage'),id,last()?null:book().id+(page+1))
}
function turn(i,listen=true){
  if(i<0||i>=book().pages.length)return
  stop()
  page=i;prefs.pages[episode]=i;save()
  story()
  if(listen)read()
}
function render(){
  document.title='Pip & Pals · '+(mode==='home'?'My Bookshelf':book().title)
  document.body.dataset.mode=mode
  document.body.dataset.theme=mode==='home'?'shelf':book().theme
  topBar()
  document.body.classList.toggle('still',!prefs.motion)
  if(mode==='home')home()
  if(mode==='story')story()
  if(mode==='cards')cards()
  if(mode==='game')game(ask)
}
function go(next){
  stop()
  mode=next
  if(mode!=='story'&&full)exitFull()
  if(mode==='game')newRound()
  render()
  window.scrollTo(0,0)
}
function cards(){
  main.innerHTML=`<section class="collection"><div class="collection-head">${episodeButton()}<button data-act="all" class="pill green">${icon('play',17)}Play all</button></div>
    <div class="cards">${book().words.map(key=>`<button class="flash" data-act="card" data-id="${key}">
      ${pic(key)}<div lang="en">${key}</div><i>${icon('speaker',19)}</i>
    </button>`).join('')}</div>
    <div class="word-lab">${soundLinks()}</div>
    <div class="actions"><button class="pill" data-act="go" data-id="story">${icon('story',22)}Story</button><button class="pill green" data-act="go" data-id="game">Play ${icon('next',17)}</button></div>
  </section>`
}
function allCards(){
  if(cardList)return stop()
  stop();cardList=true;syncPlayer()
  const tiles=$$('.flash')
  function next(){
    if(!tiles.length)return stop()
    const tile=tiles.shift();tile.classList.add('talking')
    if(tile.getBoundingClientRect().bottom>innerHeight)tile.scrollIntoView({block:'nearest',behavior:'smooth'})
    play(tile.dataset.id,()=>later(()=>{tile.classList.remove('talking');next()},670))
  }
  next()
}


// Listen for meaning first, then connect the sound to print, then recall an event.
function shuffled(items){
  const copy=items.slice()
  for(let i=copy.length-1;i>0;i--){
    let j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]
  }
  return copy
}
function newRound(){
  const {targets,question,id}=book()
  const questions=['listen','print'].flatMap(type=>shuffled(targets).map(key=>({
    type,key,choices:shuffled(targets),clip:type==='listen'?(episode===0?'pack-':'find-')+key:key
  })))
  const sound=book().sounds[prefs.rounds[episode]%book().sounds.length]
  questions.push({type:'phonics',key:sound,choices:shuffled(book().sounds),clip:'soundtask'})
  questions.push({type:'recall',key:question[1],choices:shuffled(question.slice(1)),clip:id+'-question'})
  if(book().order){
    const original=book().order
    const choices=shuffled(original)
    if(choices.join()===original.join())choices.reverse()
    questions.push({type:'order',key:'story',choices,placed:[],clip:'olive-order'})
  }
  quiz={questions,index:0,wrong:[],solved:false,practice:[]}
}
const task=()=>quiz.questions[quiz.index]
function game(onReady){
  const {questions,index,wrong,solved}=quiz
  if(index===questions.length)return result()
  const {type,key,choices}=task(), print=type==='print', recall=type==='recall'
  const packing=episode===0&&type==='listen'
  const sounds=type==='phonics'
  const help=packing?'Tap a fruit or drag it into the basket.':type==='listen'?'Tap the picture you hear.':print?'Tap the word that matches the picture.':'Tap the speaker to listen again.'
  const prompt=packing?'Pack the picnic':recall?book().question[0]:print?'Find the word':sounds?'Blend the sounds':'Listen and find'
  main.innerHTML=`<section class="playground">
    <div class="collection-head">${episodeButton()}<div class="quiz-progress">${questions.map((q,i)=>`<span class="${i===index?'current':''}">${i<index||i===index&&solved?pic('star'):''}</span>`).join('')}<b>${index+1} / ${questions.length}</b></div></div>
    ${type==='order'?storyOrder():`<div class="task ${packing?'packing':''}">
      <div class="question">
        <button class="listen-again circle" data-act="ask" aria-label="Listen again">${icon('speaker',32)}</button>
        <div><h1 ${recall?'lang="en"':''}>${prompt}</h1></div>
      </div>
      ${packing?packTarget():sounds?'<div class="sound-game">'+blends[key].map((x,i)=>'<span data-piece="'+i+'"></span>').join('')+'</div>':''}
      ${print?`<button data-act="ask" class="clue" aria-label="Hear the word">${pic(key)}</button>`:''}
      <div class="choices ${print||sounds?'print':''}">
        ${choices.map(w=>`<button data-act="answer" data-id="${w}" class="choice ${wrong.includes(w)?'wrong':''} ${solved&&w===key?'right':''}" ${solved||wrong.includes(w)?'disabled':''} aria-label="${pretty(w)}">
          ${print||sounds?`<span lang="en">${w}</span>`:pic(w)}
          ${solved&&w===key?`<i>${icon('check')}</i>`:''}
        </button>`).join('')}
      </div>
      <div class="feedback" role="status">${wrong.length?'Try again':help}</div>
    </div>`}
  </section>`
  preparePictures($('.task'),onReady)
}
// A child can point while the prompt is playing. Show the choice immediately,
// but let the entire word finish before starting feedback or awarding a star.
let listeningCue=null
function clearListeningCue(heard=false){
  const cue=listeningCue
  if(!cue)return
  listeningCue=null
  clearTimeout(cue.timeout)
  cue.tile?.classList.remove('listening-pick')
  // An interrupted prompt must not turn a queued guess into a star. Keep
  // the speaker available and remember any earlier wrong guesses on replay.
  cue.question.needsReplay=!heard
  if(!heard)cue.feedback.closest('.task')?.querySelectorAll('.choice').forEach(b=>b.disabled=true)
  cue.feedback.textContent=heard?cue.help:'Tap the speaker to listen again.'
}
function playListeningCue(question,done){
  const feedback=$('.feedback')
  if(question.needsReplay){
    $$('.choice').forEach(button=>button.disabled=quiz.wrong.includes(button.dataset.id))
    feedback.textContent=episode===0?'Tap a fruit or drag it into the basket.':'Tap the picture you hear.'
  }
  const cue={question,feedback,help:feedback.textContent,tile:null}
  listeningCue=cue
  feedback.textContent='Listen…'
  cue.timeout=setTimeout(()=>{if(listeningCue===cue)stop()},9000)
  play(question.clip,()=>{
    if(listeningCue!==cue)return
    const choice=cue.tile?.dataset.id
    clearListeningCue(true)
    done()
    if(choice&&task()===question)answer(choice)
  })
}
function ask(){
  if(mode!=='game'||panel.open||!task()||quiz.solved||!picturesReady($('.task')))return
  if(listeningCue)return
  stop()
  const b=$('.listen-again')
  b.classList.add('talking')
  const done=()=>b.classList.remove('talking')
  if(task().type==='listen')playListeningCue(task(),done)
  else if(task().type==='phonics')play('soundtask',()=>blend(task().key,done,false))
  else if(task().type==='order'&&task().placed.length)play('olive-next',done)
  else play(task().clip,done)
}
function record(){
  const {key,type}=task()
  const id=book().id+'-'+type+'-'+key
  const star=type==='phonics'?book().id+'-phonics':id
  if(!prefs.awards.includes(star))prefs.awards.push(star)
  if(!quiz.wrong.length)prefs.review=prefs.review.filter(x=>x!==id)
  if(quiz.index===quiz.questions.length-1)prefs.rounds[episode]++
  save()
}
// Keep the decoded tiles mounted after a guess. Selecting a tile must never
// cause the other choices to disappear or make a second network request.
function markSolved(){
  const taskEl=$('.task')
  const activeStar=$('.quiz-progress .current')
  if(activeStar)activeStar.innerHTML=pic('star')
  taskEl.querySelectorAll(questionButtons).forEach(button=>button.disabled=true)
  const lastOne=quiz.index===quiz.questions.length-1
  taskEl.querySelector('.feedback').innerHTML=`${task().type==='order'?'':pic('star')+'<strong lang="en">'+pretty(task().key)+'</strong>'}
    <button class="pill green" data-act="advance">${lastOne?'Finish':'Next'}${icon('next',16)}</button>`
}
function answer(choice){
  if(mode!=='game'||panel.open||!task()||quiz.solved||quiz.wrong.includes(choice)||!picturesReady($('.task')))return
  const selected=$('.choice[data-id="'+choice+'"]')
  if(!selected||selected.disabled)return
  if(listeningCue){
    listeningCue.tile?.classList.remove('listening-pick')
    listeningCue.tile=selected
    selected.classList.add('listening-pick')
    return
  }
  if(task().needsReplay)return
  stop()
  const {key,type}=task()
  if(choice!==key){
    quiz.wrong.push(choice)
    const id=book().id+'-'+type+'-'+key
    if(!prefs.review.includes(id))prefs.review.push(id)
    save()
    if(!quiz.practice.includes(key))quiz.practice.push(key)
    selected.disabled=true
    selected.classList.add('wrong')
    if(type==='listen'){
      selected.insertAdjacentHTML('beforeend','<b class="tried-word" lang="en">'+pretty(choice)+'</b>')
      $('.feedback').textContent='Try again. Listen for the next clue.'
      play(word(choice),()=>later(ask,250))
      return
    }
    $('.feedback').textContent=quiz.wrong.length>1?'Try again · '+key:'Try again'
    play('retry',()=>later(ask,260))
    return
  }
  quiz.solved=true
  record()
  topBar()
  selected.classList.add('right')
  selected.insertAdjacentHTML('beforeend','<i>'+icon('check')+'</i>')
  if($('.drop'))$('.drop').outerHTML=packTarget()
  markSolved()
  play(word(key),()=>later(()=>play(['correct','good-1','good-2','good-3'][quiz.index%4],()=>later(advance,580)),200))
}
function advance(){
  if(!quiz?.solved)return
  stop()
  quiz.index++;quiz.solved=false;quiz.wrong=[]
  game(ask)
  if(!task())play('cheer')
}
function practiceList(words){
  return `<div class="practice">${[...new Set(words)].map(w=>`<button lang="en" data-act="practice" data-id="${word(w)}">${art[word(w)]?pic(word(w)):''}${pretty(w)}${icon('speaker',15)}</button>`).join('')}</div>`
}
function result(){
  main.innerHTML=`<section class="result">
    <div class="prize">${pic('star')}${pic(book().stamp)}${pic('star')}</div>
    <h1>You did it!</h1>
    <div class="trophies">${quiz.questions.map(()=>pic('star')).join('')}</div>
    <p>${quiz.practice.length?'Let’s hear these again.':'Can you teach someone these words?'}</p>
    ${practiceList(quiz.practice.length?quiz.practice:book().targets)}
    <div class="actions"><button class="pill" data-act="go" data-id="game">${icon('repeat',18)}Play again</button>
    <button class="pill green" data-act="another">${episode===books.length-1?'First story':book().caseNo?'Next case':'Next story'}${icon('next',18)}</button></div>
  </section>`
}
function closePanel(){
  if(!panel.open)return
  stop();panel.close();modal=''
  if(mode==='game'&&task()&&!quiz.solved)ask()
}
function offlineStatus(){
  if(location.protocol==='file:')return 'Offline book · All stories included'
  if(!('serviceWorker' in navigator))return 'Online reading'
  return navigator.serviceWorker.controller?'All stories are ready offline.':'Stay online while the books download.'
}
if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if($('.stored'))$('.stored').textContent=offlineStatus()
})
function openPanel(name){
  stop()
  modal=name
  const settings=name==='settings', rates=[.7,.85,1,1.2]
  const headline={notebook:'My casebook',coach:'Read with Olive',shelf:'Pick a story',settings:'Reading settings',stars:'My star garden',speed:'Reading speed',end:'The end',blend:'Sound it out'}[name]
  let body=''
  if(name==='notebook'){
    body=notebook()
  }else if(name==='shelf'){
    shelfLong=!!book().long
    body=library()
  }else if(name==='coach'){
    body=coachView()
  }else if(name==='speed'||settings){
    body=`${settings?'<h3>Reading speed</h3>':''}<div class="rates">${rates.map(s=>`<button aria-pressed="${s===prefs.speed}" data-act="setrate" data-id="${s}">${s}×</button>`).join('')}</div>`
    if(settings)body+=`<div class="setting-list">${oliveSwitch()}${toggle('auto','Turn pages automatically')}${toggle('questions','Ask when I turn pages')}${toggle('spots','Show picture clues')}${toggle('motion','Gentle animation')}</div>
      <p class="note">Olive pauses for puzzles and speaking practice. Tap the owl to invite her in at any time. Tap a word or picture to hear it.</p>
      <p class="note">No microphone or account needed. Progress stays in this browser.</p>
      <p class="note stored" role="status">${offlineStatus()}</p>`
  }else if(name==='stars'){
    body=`<div class="bank">${pic('star')}<b>${prefs.awards.length}</b><small> / ${books.reduce((sum,b)=>sum+maxStars(b),0)}</small></div>`+books.map((b,i)=>{
      const count=prefs.awards.filter(id=>id.startsWith(b.id+'-')).length
      const heard=b.pages.filter((p,j)=>prefs.read.includes(b.id+j)).length
      const review=prefs.review.filter(x=>x.startsWith(b.id+'-')).map(x=>x.split('-').pop())
      return `<section class="report"><h3>${b.title} <span>${count} / ${maxStars(b)} ★</span></h3>
        <p>${heard} / ${b.pages.length} pages heard · ${prefs.rounds[i]} games finished</p>
        ${review.length?'<p>Listen again</p>'+practiceList(review):''}</section>`
    }).join('')+`<p class="note">Each challenge earns one star, even if you try again. A practice word leaves the list when you get that challenge right on the first try.</p>`
  }else if(name==='blend'){
    body=soundBoard()
  }else{
    body=`<div class="reading-end">${pic(book().stamp)}<button class="discussion" data-act="talk">${icon('speaker',22)}<b lang="en">${book().reminder}</b></button>
      <p>${book().talk}</p><div class="actions"><button data-act="restart" class="pill">${icon('repeat',18)}Read again</button>
      <button data-act="go" data-id="game" class="pill green">${icon('game',24)}Let’s play</button></div>${nextCaseButton()}</div>`
  }

  panel.innerHTML=`<div class="dialog-head"><h2 id="panel-title">${headline}</h2><button autofocus class="circle close" data-act="close" aria-label="Close">${icon('close',21)}</button></div>${body}`
  panel.className='panel-'+name
  if(!panel.open)panel.showModal()
  panel.scrollTop=0
  if(name==='end')say(book().id+'-talk',$('.discussion'))
}
function selectBook(i,at=0,explicit=false){
  stop()
  if(panel.open){panel.close();modal=''}
  episode=i;prefs.episode=i;page=at
  if(mode==='story'||explicit){
    prefs.pages[i]=at
    // The root always reopens on the shelf. Keep the browser Back entry,
    // but never turn an ordinary selection into a bookmarked deep link.
    if(!location.hash&&!history.state?.reader)history.pushState({reader:true},'')
  }
  else page=prefs.pages[i]
  save()
  go(explicit?'story':mode)
  if(mode==='story')read()
}
function setFull(on){
  full=on;document.body.classList.toggle('full',on)
  const b=$('[data-act="full"]')
  if(b){b.innerHTML=icon(on?'shrink':'full',23);b.setAttribute('aria-label',on?'Exit full screen':'Full screen')}
}
function exitFull(){
  setFull(false)
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
}
document.addEventListener('fullscreenchange',()=>setFull(!!document.fullscreenElement))
function showSubtitles(){
  const enabled=prefs.chinese===true
  const text=$('#story-translation')
  text.hidden=!enabled
  text.textContent=enabled?subtitles.lines[current()[0]]:''
  $('.subtitle-toggle').setAttribute('aria-pressed',String(enabled))
}
function preference(key){
  prefs[key]=!prefs[key];save()
  document.body.classList.toggle('still',!prefs.motion)
  if(key==='chinese')return showSubtitles()
  if(panel.open){
    if(mode==='story')story()
    if(mode==='cards')cards()
    openPanel(modal)
  }else if(key==='auto'){
    $('[data-id="auto"]').setAttribute('aria-checked',prefs.auto)
    if(!prefs.auto&&active==='read'&&player.ended)stop()
  }
}

// A child can either tap an item or drag it into Pip's basket.
function packTarget(){
  const picked=quiz.index+Number(quiz.solved)
  const mask=quiz.questions.slice(0,picked).reduce((n,q)=>n|(1<<book().targets.indexOf(q.key)),0)
  return `<div class="drop ${quiz.solved?'packed':''}">${pic('bag'+mask,'Picnic basket')}</div>`
}
let carry=null
function clearCarry(){
  if(!carry)return
  carry.ghost?.remove()
  carry.tile.classList.remove('lifting')
  $('.drop')?.classList.remove('over')
  carry=null
}
function overBasket(e){
  const drop=$('.drop')
  if(!drop)return false
  const r=drop.getBoundingClientRect()
  return e.clientX>=r.left-22 && e.clientX<=r.right+22 && e.clientY>=r.top-22 && e.clientY<=r.bottom+24
}
document.addEventListener('pointerdown',e=>{
  const tile=e.target.closest('.packing .choice:not(:disabled)')
  if(!tile||carry||!e.isPrimary||e.button!==0||!picturesReady($('.task')))return
  carry={id:e.pointerId,x:e.clientX,y:e.clientY,tile}
  tile.setPointerCapture(e.pointerId)
})
document.addEventListener('pointermove',e=>{
  if(!carry||carry.id!==e.pointerId)return
  if(!carry.ghost){
    if(Math.hypot(e.clientX-carry.x,e.clientY-carry.y)<9)return
    carry.ghost=carry.tile.querySelector('img').cloneNode()
    carry.ghost.className='held'
    carry.tile.classList.add('lifting')
    document.body.appendChild(carry.ghost)
  }
  carry.ghost.style.left=e.clientX+'px'
  carry.ghost.style.top=e.clientY+'px'
  $('.drop')?.classList.toggle('over',overBasket(e))
})
document.addEventListener('pointerup',e=>{
  if(!carry||carry.id!==e.pointerId)return
  const id=carry.tile.dataset.id, moved=!!carry.ghost, hit=overBasket(e)
  clearCarry()
  if(moved){
    suppress=true
    if(hit)answer(id)
  }
})
document.addEventListener('pointercancel',clearCarry)
window.addEventListener('blur',clearCarry)


let drag=null,suppress=false
document.addEventListener('pointerdown',e=>{
  suppress=false
  if(e.target.closest('.scene')&&!e.target.closest('.spot[data-id=rainbow]'))drag=[e.clientX,e.clientY]
})
document.addEventListener('pointercancel',()=>drag=null)
document.addEventListener('pointerup',e=>{
  if(!drag)return
  let dx=e.clientX-drag[0],dy=e.clientY-drag[1]
  drag=null
  if(Math.abs(dx)>55&&Math.abs(dx)>2*Math.abs(dy)&&mode==='story'){
    suppress=true
    if(dx<0&&last())openPanel('end')
    else turn(page+(dx<0?1:-1))
  }
})
document.addEventListener('click',e=>{
  if(suppress&&e.detail){suppress=false;return}
  if(e.target===panel){
    const a=panel.getBoundingClientRect()
    if(e.clientX<a.left||e.clientX>a.right||e.clientY<a.top||e.clientY>a.bottom)closePanel()
  }
  const b=e.target.closest('button')
  if(!b||b.disabled)return
  const {act,id}=b.dataset
  switch(act){
    case 'home':showShelf('story',mode!=='home');break
    case 'series':
    case 'open-book':chooseVolume(id);break
    case 'notebook':if(book().caseNo)openPanel('notebook');break
    case 'visit':closePanel();turn(+id,false);break
    case 'filter':filterShelf(id);break
    case 'go':
      if(b.closest('nav')&&mode==='home'){showShelf(id);break}
      if(b.closest('nav')&&id==='story'){showShelf('story',true);break}
      if(panel.open){panel.close();modal=''}
      if(mode===id&&id==='story')openPanel('shelf')
      else if(mode===id&&id==='game'&&task())ask()
      else go(id)
      break
    case 'coach':guide();break
    case 'guess':guess(id);break
    case 'coach-repeat':coachSpeak(id);break
    case 'idea':giveExample();break
    case 'keep':keepReading();break
    case 'olive-toggle':
      prefs.olive=!withOlive();save();syncOlive()
      if(!prefs.olive&&modal==='coach')closePanel()
      break
    case 'order':orderPicture(+id);break
    case 'shelf-tab':
      shelfLong=id==='long'
      panel.querySelector('.shelf-tabs').remove()
      panel.querySelector('.shelf-list').outerHTML=library()
      panel.scrollTop=0
      break
    case 'prev':turn(page-1);break
    case 'next':turn(page+1);break
    case 'page':turn(+id);break
    case 'play':togglePlay();break
    case 'voice':read(true);break
    case 'point':point(b,id);break
    case 'word':case 'card':case 'practice':say(id,b);break
    case 'talk':say(book().id+'-talk',b);break
    case 'all':allCards();break
    case 'wonder':invite();break
    case 'sound':phonicsWord=id;openPanel('blend');say('blend');break
    case 'piece':hearTile(+id);break
    case 'whole':say(phonicsWord,b);break
    case 'model':stop();blend(phonicsWord,stop,true);break
    case 'nextsound':phonicsWord=book().sounds[(book().sounds.indexOf(phonicsWord)+1)%book().sounds.length];openPanel('blend');break

    case 'full':
      if(full)exitFull()
      else{setFull(true);document.documentElement.requestFullscreen?.().catch(()=>{})}
      break
    case 'shelf':case 'speed':case 'stars':case 'settings':openPanel(act);break
    case 'finish':openPanel('end');break
    case 'toggle':preference(id);break
    case 'close':closePanel();break
    case 'setrate':
      prefs.speed=+id;save()
      if(mode==='story')story()
      if(modal==='speed')closePanel()
      else openPanel('settings')
      break
    case 'choose':selectBook(+id);break
    case 'jump':selectBook(...id.split('-').map(Number),true);break
    case 'restart':selectBook(episode,0,true);break
    case 'another':selectBook((episode+1)%books.length,0,true);break
    case 'retry-page':read();break
    case 'retry-pictures':retryPictures();break
    case 'answer':answer(id);break
    case 'ask':ask();break
    case 'advance':advance();break
  }
})
panel.addEventListener('cancel',e=>{e.preventDefault();closePanel()})
document.addEventListener('keydown',e=>{
  if(panel.open||mode!=='story'||e.ctrlKey||e.metaKey||e.altKey)return
  if(e.key==='Escape'&&full)exitFull()
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();togglePlay()}
  if(e.key==='ArrowRight'){e.preventDefault();if(last())openPanel('end');else turn(page+1)}
  if(e.key==='ArrowLeft'){e.preventDefault();turn(page-1)}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
window.addEventListener('pagehide',stop)
// A link can open a specific book or page without triggering audio.
function followLink(){
  const [name,number]=location.hash.slice(1).split('/')
  const i=books.findIndex(b=>b.id===name)
  if(i===-1)return false
  const at=Number(number||1)-1
  if(!Number.isInteger(at)||!books[i].pages[at])return false
  stop()
  if(panel.open){panel.close();modal=''}
  mode='story'
  prefs.episode=episode=i
  prefs.pages[i]=page=at
  save()
  render()
  return true
}
window.addEventListener('popstate',event=>{
  if(location.hash)return
  if(event.state?.reader){
    if(panel.open){panel.close();modal=''}
    go('story')
  }else showShelf('story',true)
})
window.addEventListener('hashchange',()=>{
  if(location.hash&&!followLink())showShelf('story',true)
})
if(!followLink()){
  if(location.pathname.endsWith('/games.html'))intent='game'
  if(history.state?.reader||location.hash)history.replaceState(null,'',location.href.split('#')[0])
  render()
}
