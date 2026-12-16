// A pocket carnival. Each turn draws one book from a shuffled bag.
function machine(host,lib){
  const colors=['#ffb749','#bca2f5','#fa8a81','#7ad2a0','#f7db52','#6ac7e4']
  const centers=[[136,122],[210,111],[280,145],[82,182],[163,192],[236,181],[320,206],[117,245],[199,252],[271,243]]
  const balls=centers.map(([x,y],i)=>{
    const b=lib.books[i%lib.books.length]
    return '<i style="left:'+x/4+'%;top:'+y/5.2+'%;--tilt:'+((i*31)%40-20)+'deg;--paint:'+colors[i%colors.length]+';--wait:'+(i%4)*.036+'s">'+lib.pic(b.stamp)+'</i>'
  }).join('')
  host.innerHTML=`<section class="storypop" aria-label="Story Pop">
    <div class="sp-toy">
      <svg class="sp-shell" viewBox="0 0 400 520" aria-hidden="true">
        <ellipse cx="201" cy="498" rx="193" ry="16" fill="#195e5740"/>
        <path d="M83 276C-11 224 13 75 125 45Q200 20 275 45C387 75 411 224 317 276Z" fill="#fff6bc" stroke="#276869" stroke-width="7"/>
        <path d="M88 270C3 208 34 71 143 54H257C366 71 397 208 312 270Z" fill="#9ddcca" stroke="#61b9b2" stroke-width="8"/>
        <g stroke="#256165" stroke-width="6" stroke-linejoin="round">
          <path fill="#ed5143" d="M64 262H336L367 476H33Z"/>
          <rect x="43" y="257" width="314" height="33" rx="14" fill="#ff825c"/>
          <rect x="22" y="456" width="356" height="40" rx="16" fill="#d73938"/>
          <path d="M100 79Q95 8 200 8Q305 8 300 79Z" fill="#ff5c49"/>
          <rect x="81" y="60" width="238" height="27" rx="13" fill="#ffc636"/>
        </g>
        <path d="M52 270H341M103 69H299M45 469H348M75 303L59 437" stroke="#fff3a6" stroke-width="7" opacity=".52" stroke-linecap="round"/>
        <path d="M323 311L343 450H309Z" fill="#b1293280"/>
        <rect x="95" y="404" width="210" height="49" rx="15" fill="#ffc13b" stroke="#8b2f28" stroke-width="5"/>
        <rect x="108" y="413" width="184" height="29" rx="9" fill="#572a36"/>
        <path d="M147 428H253V449L243 445L234 450L224 445L214 450L204 445L194 450L184 445L174 450L165 445L157 451L147 446Z" fill="#fffbdc"/>
        <path d="M124 356Q131 367 144 361M134 354L145 361L141 374" stroke="#fff5d4" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <g fill="#ffda49">
          <path d="M298 321L304 337L318 344L305 351L298 369L291 351L277 344L291 337Z"/>
          <path d="M319 306L323 314L331 317L323 322L319 330L315 322L307 317L315 314Z"/>
        </g>
        <g fill="#ffcf6c"><circle cx="58" cy="478" r="6"/><circle cx="342" cy="478" r="6"/></g>
      </svg>
      <span class="sp-brand">Story Pop!</span>
      <div class="sp-balls" aria-hidden="true">${balls}</div>
      <svg class="sp-glint" aria-hidden="true" viewBox="0 0 400 520">
        <path d="M84 87Q52 111 50 155M50 177L52 187M329 96Q346 109 351 129" fill="none" stroke="#fffdf5" stroke-opacity=".72" stroke-linecap="round" stroke-width="12"/>
      </svg>
      <span class="sp-turn">Turn<br>me!</span>
      <button class="sp-handle" aria-label="Turn the knob for a surprise book"><span></span></button>
    </div>
    <div class="sp-result" aria-live="polite"></div>
  </section>`
  const root=host.querySelector('.storypop')
  const handle=root.querySelector('.sp-handle')
  const result=root.querySelector('.sp-result')
  let bag=[], last=''
  function draw(){
    if(!bag.length)bag=lib.books.slice()
    let i=Math.floor(Math.random()*bag.length)
    if(bag[i].id===last&&bag.length>1)i=(i+1)%bag.length
    const book=bag.splice(i,1)[0]
    last=book.id
    root.classList.remove('sp-open')
    void root.offsetWidth
    result.innerHTML=`<article class="sp-ticket">
      <strong>Out pops…</strong>
      <button class="sp-read" data-act="open-book" data-id="${book.id}" aria-label="Read ${book.title}">${lib.pic('cover-'+book.id,book.title)}<span>Read it!</span></button>
      <button class="sp-again">Spin again</button>
    </article>`
    root.classList.add('sp-open')
    result.querySelector('.sp-again').onclick=draw
    result.querySelector('.sp-read').focus({preventScroll:true})
  }
  handle.onclick=draw
  handle.onpointerdown=e=>handle.setPointerCapture(e.pointerId)
}
