// The current keeps every fish within reach. Catch one to see its story.
function tidepool(host, lib) {
  const spots = [
    [10,27,16,14,-14],[26,14,46,10,10],[29,43,13,39,-7],
    [12,68,14,61,14],[30,82,21,83,-11],[74,15,81,14,-8],
    [90,32,87,39,10],[71,47,86,61,-15],[87,72,78,83,13],[67,84,50,89,5]
  ]
  const paints = [
    ['#ffb724','#f46726'],['#8bdae9','#438bcd'],['#ef91c0','#b65492'],
    ['#ffe485','#ed8b2f'],['#b9e680','#44bd9f'],['#ff8876','#e6444a'],
    ['#ebafe9','#9963c5'],['#70dedf','#278bb6'],['#ffb845','#eb5e54'],['#ffe78c','#f37543']
  ]
  const stamps = { picnic:'apple',rain:'rainbow',night:'moon',hat:'hat',beat:'drum',seed:'sunflower',case:'ice',kite:'kite',shell:'octopus',dot:'robot' }
  const order = lib.books.slice()
  let selected = order.find(b=>b.id==='shell') || order[0]
  const fish = (b,i) => {
    const [main,fin]=paints[i%paints.length]
    return `<button type="button" data-catch="${b.id}" aria-label="Catch ${b.title}" title="${b.title}" class="tp-fish">
      <span class="tp-scale"><svg viewBox="0 0 160 120" fill="${main}" aria-hidden="true">
        <path d="M48 42Q8 10 4 18L9 51 17 61 6 73 1 104Q19 109 55 80M50 30Q74 -2 107 4L101 25M65 94Q68 115 94 117L104 95" fill="${fin}"/>
        <path d="M23 41L41 57M17 84L40 65" stroke="#fff3b6" stroke-width="4" stroke-linecap="round"/>
        <path d="M26 61C37 -7 148 -5 157 58C161 119 47 130 26 61"/>
        <path d="M43 65Q85 101 149 72Q103 138 43 65" fill="#fff7ca" opacity=".38"/>
        <circle cx="123" cy="48" r="11" fill="#fffaea"/><circle cx="126" cy="48" r="8" fill="#292134"/><circle cx="128" cy="45" r="2.5" fill="white"/>
        <ellipse cx="117" cy="69" rx="8" ry="5" fill="#f97163"/><path d="M133 63q6 8 14 -1" fill="none" stroke="#352036" stroke-width="3.8" stroke-linecap="round"/>
        <circle cx="74" cy="61" r="40" fill="#fff7d6"/><circle cx="74" cy="61" r="37" stroke="${fin}" stroke-width="2" fill="none" stroke-dasharray="4 6"/>
      </svg>${lib.pic(stamps[b.id]||b.stamp,'','tp-cargo')}</span></button>`
  }
  const kelp = side=>`<aside aria-hidden="true" class="tp-reef tp-${side}">${lib.pic('plant')}${lib.pic('coral')}${lib.pic('plant')}${lib.pic('shell')}</aside>`
  const air = Array.from({length:40},(_,i)=>`<i style="left:${(i*67+13)%100}%;top:${(i*i*13+i*43)%97}%;width:${3+i%5*4}px"></i>`).join('')
  host.innerHTML=`<div class="tp-basin">
    <svg class="tp-current" aria-hidden="true" viewBox="0 0 1080 560" preserveAspectRatio="none">
      <path d="M0 0H1080V47Q870 71 616 36T0 54Z" fill="#61d5d0"/>
      <path d="M0 34Q225 -4 450 33T900 31T1310 20" stroke="#c8f5dc" stroke-width="6" fill="none" opacity=".6"/>
      <path d="M130 0H191L568 500ZM329 0H499L546 440ZM540 0H590L556 385ZM740 0H935L563 500Z" fill="#d2fff7" opacity=".12"/>
      <path d="M0 464Q213 434 512 521Q782 582 1080 392V560H0Z" fill="#065674"/>
      <path d="M0 534Q232 486 463 536Q811 575 1080 498V560H0Z" fill="#efc574"/>
      <path d="M0 515Q192 552 438 542T1080 553V560H0Z" fill="#ffe2a3"/>
    </svg>
    ${lib.pic('grain','','tp-paper')}
    <div class="tp-air" aria-hidden="true">${air}</div>
    ${kelp('west')}${kelp('east')}
    <div class="tp-tools"><span>Tap a fish to catch a story.</span>
      <button type="button" class="tp-swirl" title="Change the tide">
        <svg viewBox="0 0 28 28" width="22" height="22" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" aria-hidden="true"><path d="M23 19a10 10 0 1 1 0-11q5 10-7 12q-9 0-7-8q4-7 9 0q1 4-4 4"/></svg>
        <span>Swirl</span>
      </button>
    </div>
    <div class="tp-water">
      ${order.map(fish).join('')}
      <div class="tp-port" aria-live="polite"></div>
    </div>
  </div>`
  const pond=host.querySelector('.tp-basin')
  const port=pond.querySelector('.tp-port')
  let tide=0
  function flow(){
    pond.querySelectorAll('.tp-fish').forEach((el,i)=>{
      const pos=(i+tide)%spots.length
      const [x,y,mx,my,a]=spots[pos]
      el.style.cssText=`--fx:${x}%;--fy:${y}%;--mx:${mx}%;--my:${my}%;--tilt:${a}deg;--dir:${pos<5?1:-1}`
      el.setAttribute('aria-pressed',String(order[i]===selected))
    })
    port.innerHTML=`<button type="button" data-act="open-book" data-id="${selected.id}" aria-label="Read ${selected.title}">
      ${lib.pic('cover-'+selected.id,selected.title)}<b>Read <span aria-hidden="true">›</span></b>
    </button>`
  }
  pond.addEventListener('click',e=>{
    const target=e.target.closest('[data-catch]')
    if(target)selected=order.find(b=>b.id===target.dataset.catch)
    else if(e.target.closest('.tp-swirl')){
      tide=(tide+3)%spots.length
      selected=order[(order.indexOf(selected)+3)%order.length]
    }else return
    flow()
  })
  flow()
}
