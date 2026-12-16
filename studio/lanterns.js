// A child can choose a star with one tap, or draw any path through the sky.
function lanterns(host,lib){
  const list=lib.books.slice(0,10)
  const wide=[[8,47],[19,15],[32,22],[38,57],[25,86],[53,82],[60,34],[73,14],[91,46],[80,83]]
  const tall=[[13,38],[32,12],[64,11],[86,33],[58,39],[34,55],[14,81],[43,90],[72,87],[87,62]]
  const star='<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M44 9Q50 -1 56 9L69 29L92 35Q102 37 95 46L79 65L80 89Q79 98 69 94L49 85L27 94Q17 97 18 86L20 63L4 45Q-1 36 9 34L32 29Z" stroke-width="2.5" stroke-linejoin="round"/></svg>'
  const scatter=Array.from({length:117},(_,i)=>{
    const x=(i*367+43)%997,y=(i*i*49+27*i+4)%537
    const scale=i%8===0?1:.35+(i%4)*.1
    return '<g transform="translate('+x+' '+y+') scale('+scale+')" opacity="'+(.38+(i%5)*.13)+'">'+
      (i%5?'<circle r="2.2" fill="#d5f4ff"/>':'<path d="M0 -9Q1 -1 7 0Q1 1 0 9Q-1 1 -7 0Q-1 -1 0 -9" fill="#fff3b4"/>')+'</g>'
  }).join('')
  const pines=Array.from({length:57},(_,i)=>{
    const x=i*18,y=520-76*Math.pow((x-500)/500,2),s=.47+(i*13%21)/27
    return '<path transform="translate('+x+' '+y+') scale('+s+')" d="M-21 40L-8 4L-16 7L-5 -21H-10L0 -54L11 -20L6 -21L17 10L10 8L23 43Z"/>'
  }).join('')
  const route=(points,cls)=>'<svg aria-hidden="true" class="ln-map '+cls+'" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="'+points.slice(0,list.length).join(' ')+'" vector-effect="non-scaling-stroke"/><polyline class="ln-path" vector-effect="non-scaling-stroke"/></svg>'
  host.innerHTML=`<section class="ln-sky" aria-label="Story constellation">
    <svg class="ln-wild" aria-hidden="true" viewBox="0 0 1000 560" preserveAspectRatio="none">
      ${scatter}
      <path d="M-10 393Q150 433 212 479Q526 361 1010 410V566H-10Z" fill="#375691" opacity=".7"/>
      <path d="M-10 449Q449 374 745 476L1010 382V566H-10Z" fill="#232e67"/>
      <g fill="#111d46">${pines}<path d="M-10 457Q490 573 1010 458V565H-10Z"/></g>
      <path d="M-10 482Q225 444 409 524Q780 445 1012 527V567H-10Z" fill="#091935"/>
    </svg>
    <div class="ln-moon">${lib.pic('moon')}</div>
    <svg class="ln-comet" aria-hidden="true" viewBox="0 0 180 94">
      <path d="M164 4Q94 6 19 62Q116 14 164 4" fill="#80beee" opacity=".48"/>
      <path d="M148 1Q86 10 23 58M108 23Q64 35 27 64" stroke="#feefbf" stroke-width="2" fill="none"/>
      <path fill="#ffd374" d="M23 45L29 57L45 60L33 70L35 85L21 78L9 84L11 69L1 59L16 57Z"/>
    </svg>
    <div class="ln-caption"><strong>Wish on a story</strong><span>Tap a star or trace your own path.</span></div>
    <div class="ln-orbit" role="group" aria-label="Pick a star">
      ${route(wide,'ln-wide')}${route(tall,'ln-tall')}
      ${list.map((b,i)=>`<button class="ln-star" data-star="${i}" style="--lx:${wide[i][0]}%;--ly:${wide[i][1]}%;--mx:${tall[i][0]}%;--my:${tall[i][1]}%;--turn:${i%2?-10:8}deg" aria-label="Choose ${b.title}" title="${b.title}">${star}${lib.pic(b.stamp)}</button>`).join('')}
    </div>
    <button class="ln-read" data-act="open-book"><span class="ln-cover"></span><span class="ln-title" aria-live="polite"></span><span class="ln-cta">Read <svg width="13" height="16" aria-hidden="true" viewBox="0 0 13 16"><path fill="currentColor" d="M0 2Q0 0 2 1L12 7Q14 8 12 9L2 15Q0 16 0 14Z"/></svg></span></button>
  </section>`
  const orbit=host.querySelector('.ln-orbit'),read=host.querySelector('.ln-read'),stars=[...orbit.querySelectorAll('.ln-star')]
  let chosen=-1,trail=[],drag=null
  function choose(n){
    if(!list[n]||n===chosen)return
    chosen=n
    const item=list[n]
    read.dataset.id=item.id
    read.setAttribute('aria-label','Read '+item.title)
    read.querySelector('.ln-title').textContent=item.title
    read.querySelector('.ln-cover').innerHTML=lib.pic('cover-'+item.id)
    trail=trail.filter(i=>i!==n).concat(n)
    stars.forEach((s,i)=>{
      s.setAttribute('aria-pressed',String(i===n))
      s.classList.toggle('ln-visited',trail.includes(i))
    })
    orbit.querySelectorAll('.ln-path').forEach((p,i)=>p.setAttribute('points',trail.map(j=>(i?tall:wide)[j]).join(' ')))
  }
  function probe(e){
    let nearest=-1,distance=Infinity
    stars.forEach((s,i)=>{
      const r=s.getBoundingClientRect()
      const d=Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)
      if(d<distance&&d<r.width*.65){nearest=i;distance=d}
    })
    if(nearest!==-1)choose(nearest)
  }
  orbit.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    drag=e.pointerId
    orbit.setPointerCapture(e.pointerId)
    probe(e)
  })
  orbit.addEventListener('pointermove',e=>{if(e.pointerId===drag)probe(e)})
  orbit.addEventListener('lostpointercapture',()=>{drag=null})
  orbit.addEventListener('click',e=>{
    const target=e.target.closest('.ln-star')
    if(target)choose(+target.dataset.star)
  })
  choose(Math.max(0,list.findIndex(b=>b.id==='night')))
}
