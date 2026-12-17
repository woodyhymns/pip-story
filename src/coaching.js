const withOlive=()=>prefs.olive??!!book().long
const pauseHere=()=>lessons[book().id].find(stop=>stop[0]===page)
const teacherKey=()=>'olive-'+book().id+page
let coaching=null

function oliveSwitch(){
  return `<button data-act="olive-toggle" role="switch" class="switch olive-toggle" aria-checked="${withOlive()}">Read with Olive<i></i></button>`
}
function syncOlive(){
  $$('.olive-toggle').forEach(el=>el.setAttribute('aria-checked',String(withOlive())))
  const owl=$('.teacher')
  if(owl){owl.classList.toggle('guided',withOlive());owl.querySelector('i').innerHTML=withOlive()?icon('check',13):'?'}
}
function guide(){
  const stopAt=pauseHere()
  coaching={stopAt,state:'think',choices:stopAt?.[2]?shuffled(stopAt.slice(2,4)):[]}
  openPanel('coach')
  preparePictures($('.tutor'),()=>{
    if(panel.open&&modal==='coach')coachSpeak(stopAt?teacherKey():book().id+'-ask-'+page)
  })
}
function coachSpeak(...queue){
  stop()
  const owl=$('.speaking-owl')
  if(!owl)return
  owl.classList.add('talking')
  function advanceClip(){
    if(!queue.length){owl.classList.remove('talking');return}
    const clip=queue.shift()
    $$('.sample,.echo button').forEach(el=>el.classList.toggle('talking',el.dataset.id===clip))
    play(clip,()=>{if(queue.length)later(advanceClip,290);else stop()})
  }
  advanceClip()
}
function repeatInParts(id){
  const parts=echoParts[id]
  if(!parts)return ''
  return `<div class="echo"><span>Try one part at a time</span>${parts.map((part,i)=>`<button data-act="coach-repeat" data-id="${id}-part${i}"><i>${i+1}</i><span lang="en">${part}</span>${icon('speaker',16)}</button>`).join('')}</div>`
}

function coachView(){
  const {state,stopAt,choices}=coaching
  const id=teacherKey(),positive=state==='found',model=state==='model'||positive
  const question=stopAt?stopAt[1]:current()[2]
  const line=positive?stopAt[2][1]:state==='hint'?stopAt[3][1]:model?stopAt?'Here is my idea. What do you think?':'Try reading the page with me.':question
  const clip=positive?id+'-yes':state==='hint'?id+'-no':model?id+'-model':stopAt?id:book().id+'-ask-'+page
  const sample=stopAt?stopAt[4]:current()[0]
  const sampleKey=stopAt?id+'-model':book().id+page
  const starter=stopAt?echoParts[id][0]:''
  const action=choices.length?
    `<div class="coach-choices">${choices.map(([key])=>`<button data-act="guess" data-id="${key}" lang="en">${pic(key)}${key}</button>`).join('')}</div>`:
    `<div class="thinking">${pic('thumb-'+book().id+page)}<div><strong>Tell me your idea.</strong>${starter?'<p class="starter">'+starter.replace(/[.,!]$/,'')+' …</p>':''}<button data-act="idea" class="pill">${icon('speaker',18)}${stopAt?'Hear an example':'Read it with me'}</button></div></div>`
  return `<div class="tutor">
    <button data-act="coach-repeat" data-id="${clip}" class="chat-line">
      <span class="speaking-owl">${pic('olive')}<i>${icon('speaker',17)}</i></span><span>${line}</span>
    </button>
    ${model?`<div class="say-back"><strong>Your turn · Say it aloud</strong><button data-act="coach-repeat" class="sample" data-id="${sampleKey}" lang="en">${icon('speaker',19)}${sample}</button>${repeatInParts(id)}</div>`:action}
    <div class="coach-footer">${oliveSwitch()}<button class="pill green" data-act="keep">${last()?'Finish':'Read on'}${icon('next',16)}</button></div>
  </div>`
}
function redrawCoach(){
  panel.querySelector('.tutor').outerHTML=coachView()
  panel.scrollTop=0
}
function guess(key){
  if(modal!=='coach'||!coaching.stopAt?.[2]||!picturesReady($('.tutor')))return
  const yes=coaching.stopAt[2][0]===key
  coaching.state=yes?'found':'hint'
  const id=teacherKey()
  if(yes){
    redrawCoach()
    coachSpeak(id+'-yes',id+'-model','olive-voice')
  }else{
    $('.chat-line>span:last-child').textContent=coaching.stopAt[3][1]
    $('.chat-line').dataset.id=id+'-no'
    coachSpeak(id+'-no')
  }
}
function giveExample(){
  coaching.state='model'
  redrawCoach()
  coachSpeak(coaching.stopAt?teacherKey()+'-model':book().id+page,'olive-voice')
}
function keepReading(){
  closePanel()
  if(last())openPanel('end')
  else turn(page+1)
}

let shelfLong=false
function library(){
  return `<div class="shelf-tabs"><button data-act="shelf-tab" data-id="short" aria-pressed="${!shelfLong}">Short stories</button><button data-act="shelf-tab" data-id="long" aria-pressed="${shelfLong}">Longer stories</button></div>
    <div class="shelf-list">${books.map((b,i)=>{
      if(!!b.long!==shelfLong)return ''
      const artPage=b.id==='night'?3:b.id==='beat'?8:b.id==='seed'?8:0
      return `<div class="shelf-item ${i===episode?'chosen':''}">
        <button class="cover" data-act="choose" data-id="${i}">
          ${pic('thumb-'+b.id+artPage)}<span><small>Book ${i+1} · ${b.pages.length} pages</small><b>${b.title}</b><em>${['Food & sharing','Kindness','Bedtime','A rescue','Music & feelings','How plants grow','A science mystery','Looking for wind','An ocean mystery','A picture puzzle'][i]||b.genre}</em></span>${icon('next',20)}
        </button>
        <div class="leaves">${b.pages.map((p,j)=>`<button aria-label="${b.title}, page ${j+1}" data-act="jump" data-id="${i}-${j}" class="${i===episode&&j===page?'chosen-page':''}">${pic('thumb-'+b.id+j)}<b>${j+1}</b></button>`).join('')}</div>
      </div>`
    }).join('')}</div>`
}
function storyOrder(){
  const {choices,placed}=task()
  const prompt=quiz.solved?'You told the story!':placed.length?'What happened next?':'What happened first?'
  return `<div class="task timeline">
    <div class="question"><button class="circle listen-again" data-act="ask" aria-label="Hear the instructions">${icon('speaker',28)}</button><h1>${prompt}</h1></div>
    <div class="order-pictures">${choices.map(n=>{
      const num=placed.indexOf(n)+1
      return `<button data-act="order" data-id="${n}" ${num?'disabled':''} aria-label="${book().pages[n][0]}">${pic('thumb-'+book().id+n)}${num?'<span>'+num+'</span>':''}</button>`
    }).join('')}</div>
    <div class="feedback" role="status">${quiz.solved?`<button class="pill green" data-act="advance">Finish ${icon('next',18)}</button>`:task().retry?'Look for an earlier clue.':'Tap the pictures in story order.'}</div>
  </div>`
}
function orderPicture(n){
  const q=task()
  if(mode!=='game'||panel.open||!q||q.type!=='order'||quiz.solved||q.placed.includes(n)||!picturesReady($('.task')))return
  stop()
  if(book().order[q.placed.length]!==n){
    $('.feedback').textContent='Look for an earlier clue.';play('olive-look');return
  }
  q.placed.push(n)
  const chosen=$('.order-pictures button[data-id="'+n+'"]')
  chosen.disabled=true
  chosen.insertAdjacentHTML('beforeend','<span>'+q.placed.length+'</span>')
  $('.feedback').textContent='Tap the pictures in story order.'
  $('.timeline h1').textContent=q.placed.length===3?'You told the story!':'What happened next?'
  if(q.placed.length===3){quiz.solved=true;record();topBar();markSolved()}
  play(book().id+n,()=>later(()=>{
    if(quiz.solved)play('olive-solve',()=>later(advance,600))
    else play('olive-next')
  },300))
}
