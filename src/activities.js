// Play the recorded sounds in order, keeping vowel teams together.
// The queue preserves every sound even when a child swipes very quickly.
let sweep=null
function soundLinks(){
  return `<span>Sound it out</span> ${book().sounds.map(w=>`<button data-act="sound" data-id="${w}" aria-label="Sound out ${w}">${blends[w].map(c=>`<b>${c}</b>`).join('')}</button>`).join('')}`
}
function soundBoard(){
  return `<div class="blend-board">
    <p>Tap a sound, then slide across.</p>
    <div class="sound-tiles">${blends[phonicsWord].map((c,i)=>`<button data-act="piece" data-piece="${i}" data-id="${i}" aria-label="Sound ${i+1}, ${c}"><span lang="en">${c}</span><i></i></button>`).join('')}</div>
    <div class="trail" aria-hidden="true">${pic(book().long?book().stamp:'pip')}<i></i>${icon('next',21)}</div>
    <div class="actions"><button class="pill" data-act="model">${icon('play',16)}Blend</button>
    <button class="green pill" data-act="whole">${icon('speaker',22)}<b lang="en">${phonicsWord}</b></button></div>
    <button class="more-word" data-act="nextsound">Next word ${icon('next',16)}</button></div>`
}
function piece(w,i,done){
  const tile=$('[data-piece="'+i+'"]')
  tile?.classList.add('playing-sound')
  play('sound-'+blends[w][i],()=>{
    tile?.classList.remove('playing-sound')
    done()
  })
}
function hearTile(i){
  stop()
  piece(phonicsWord,i,stop)
}
function blend(w,done,whole){
  let i=0
  function next(){
    if(i<blends[w].length)piece(w,i++,()=>later(next,whole?80:155))
    else if(whole){
      $('[data-act="whole"]')?.classList.add('talking')
      play(w,done)
    }else done()
  }
  next()
}
function continueSweep(){
  if(!sweep||sweep.busy)return
  const state=sweep
  if(state.next<=state.upto){
    state.busy=true
    piece(phonicsWord,state.next++,()=>{
      state.busy=false
      if(sweep===state)continueSweep()
    })
  }else if(state.released){
    sweep=null
    if(state.start===0&&state.upto===blends[phonicsWord].length-1){
      $('[data-act="whole"]').classList.add('talking')
      later(()=>play(phonicsWord,stop),140)
    }else stop()
  }
}
document.addEventListener('pointerdown',e=>{
  const tile=e.target.closest('[data-act="piece"]')
  if(!tile||!e.isPrimary||e.button!==0)return
  stop()
  const i=Number(tile.dataset.id)
  sweep={id:e.pointerId,start:i,next:i,upto:i,busy:false,released:false}
  tile.setPointerCapture(e.pointerId)
  continueSweep()
})
document.addEventListener('pointermove',e=>{
  if(!sweep||e.pointerId!==sweep.id||sweep.released)return
  const row=$('.sound-tiles')?.getBoundingClientRect()
  if(!row||e.clientY<row.top-40||e.clientY>row.bottom+40)return
  for(const tile of $$('[data-act="piece"]')){
    if(e.clientX>=tile.getBoundingClientRect().left+5)sweep.upto=Math.max(sweep.upto,+tile.dataset.id)
  }
  continueSweep()
})
document.addEventListener('pointerup',e=>{
  if(!sweep||e.pointerId!==sweep.id)return
  sweep.released=true
  suppress=true
  continueSweep()
})
document.addEventListener('pointercancel',()=>{if(sweep)stop()})

function invite(){
  if(!$('.reader')||panel.open)return
  stop()
  $('.stage').classList.add('waiting')
  $('.wonder').classList.add('talking')
  $('.trans').classList.add('talking')
  play(book().id+'-ask-'+page,()=>later(stop,500))
}
function burst(el){
  const stage=el.closest('.stage')
  if(!stage||!prefs.motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const box=el.getBoundingClientRect(),r=stage.getBoundingClientRect()
  for(let i=0;i<12;i++){
    const speck=document.createElement('i')
    const angle=i*Math.PI/6
    speck.className='spark'
    speck.style.cssText='left:'+(box.left+box.width/2-r.left)+'px;top:'+(box.top+box.height/2-r.top)+'px;background:'+['#ffee88','#ffffff','#ffbd23'][i%3]
    stage.appendChild(speck)
    speck.animate([{transform:'translate(0px,0px) scale(0.2)',opacity:0},{opacity:1,offset:.2},{transform:'translate('+Math.cos(angle)*95+'px,'+(Math.sin(angle)*84-18)+'px) rotate(130deg) scale(1.1)',opacity:0}],{duration:820,easing:'ease-out'}).onfinish=()=>speck.remove()
  }
}
function details(id){
  const coords=(x,y,c)=>`<i class="scenery ${c}" style="--x:${x};--y:${y}"></i>`
  if(id==='foxlight7')return coords(604,243,'light-code')
  if(id==='foxlight6')return coords(605,302,'light-code')
  if(id==='picnic3')return `<div class="rolling">${pic('apple')}</div>`
  if(id==='night7')return `<div class="blanket">${pic('leaf')}</div>`
  if(id==='night3'||id==='night6')return coords(id==='night3'?880:889,268,'lantern')
  if(id==='night5')return coords(848,274,'lantern door-glow')
  if(id==='rain5')return [[430,110],[668,47],[852,153],[350,254],[595,129]].map(([x,y],j)=>coords(x,y,'twinkle t'+j)).join('')
  if(['rain1','rain2','rain3'].includes(id))return Array.from({length:22},(_,i)=>`<i class="drizzle" style="left:${(i*37+4)%100}%;animation-delay:-${i*.178}s;animation-duration:${1.1+(i%7)*.11}s"></i>`).join('')
  if(id.startsWith('night'))return [[291,102],[564,42],[809,115],[235,258],[940,72],[453,201],[677,119]].map(([x,y],i)=>coords(x,y,'twinkle t'+i)).join('')
  return ''
}

// The rainbow is painted around (615,343). Follow it in either direction.
// Keep a trace on the arc separate from horizontal page gestures.
let trace=null
function markArc(e){
  const scene=trace.target.closest('.scene')
  const rect=scene.getBoundingClientRect()
  const portrait=matchMedia('(max-width:650px) and (orientation:portrait)').matches
  const x=(e.clientX-rect.left)/rect.width*(portrait?980:1200)+(portrait?110:0)
  const y=(e.clientY-rect.top)/rect.height*(portrait?810:520)-(portrait?150:0)
  const dx=x-615,dy=343-y,radius=Math.hypot(dx,dy)
  if(radius<99||radius>385||dy<0)return
  const n=Math.round(Math.atan2(dy,dx)*16/Math.PI)
  if(scene.querySelector('[data-spark="'+n+'"]'))return
  const a=n/16*Math.PI
  const spark=document.createElement('i')
  spark.className='scenery trail-star'
  spark.dataset.spark=n
  spark.style.setProperty('--x',615+233*Math.cos(a))
  spark.style.setProperty('--y',343-233*Math.sin(a))
  scene.appendChild(spark)
  if(scene.querySelectorAll('.trail-star').length===11){
    scene.classList.add('traced')
    burst(trace.target)
    say('rainbow')
  }
}
document.addEventListener('pointerdown',e=>{
  const target=e.target.closest('.spot[data-id=rainbow]')
  if(!target||!e.isPrimary||e.button!==0)return
  target.setPointerCapture(e.pointerId)
  stop()
  trace={target,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}
  markArc(e)
})
document.addEventListener('pointermove',e=>{
  if(!trace||trace.id!==e.pointerId)return
  if(Math.hypot(e.clientX-trace.x,e.clientY-trace.y)>9)trace.moved=true
  if(trace.moved)markArc(e)
})
document.addEventListener('pointerup',e=>{
  if(!trace||trace.id!==e.pointerId)return
  if(trace.moved)suppress=true
  trace=null
})
document.addEventListener('pointercancel',()=>{trace=null})

// A short visual reply to a child's tap. These effects are decorative and do
// not replace the spoken word, change reading progress or start a timer.
function respondToClue(button,key){
 if(!prefs.motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const water=key==='puddle'||key==='drop'||(book().id==='silver'&&key==='moon')
 const noisy=['drum','bell','sound','sneeze'].includes(key)
 if(!water&&!noisy){
   if(['lamp','magnet','star','flame','wing','key','egg','feather'].includes(key))burst(button)
   return
 }
 for(let n=0;n<3;n++){
   const ring=document.createElement('span')
   ring.className='clue-ring'
   button.append(ring)
   const tall=water?.36:1
   const motion=ring.animate([{transform:'translate(-50%,-50%) scale(.17,'+(.17*tall)+')',opacity:0},{opacity:.94,offset:.28},{transform:'translate(-50%,-50%) scale(1.15,'+(1.15*tall)+')',opacity:0}],{delay:n*170,duration:930,easing:'ease-out'})
   motion.onfinish=motion.oncancel=()=>ring.remove()
 }
}
