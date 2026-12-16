// Find an entrance by ear before seeing a book cover.
function echo(host,lib){
  const notes=[['dot',0,'robot'],['hat',0,'hat'],['shell',0,'octopus'],['kite',0,'kite'],['rain',0,'flower'],['beat',1,'drum'],['case',0,'plate'],['seed',0,'seed'],['picnic',1,'pear'],['night',3,'bug']]
  let round=0
  const bird=`<svg viewBox="0 0 380 240" aria-hidden="true">
    <path fill="#224d40" d="M335 202Q362 149 364 126Q310 134 301 190Q267 123 228 127Q224 184 290 212L19 236L23 215Z"/>
    <path d="M178 168v46m41-46v42" stroke="#7c4117" stroke-width="8"/>
    <path fill="#e06c2f" d="M142 100L72 167L104 174L82 196L177 177Z"/>
    <path d="M118 88Q106 19 198 28Q269 24 275 101Q294 191 200 195Q125 198 118 88" fill="#ffbd24"/>
    <path fill="#c95827" d="M206 31L180 4L231 29L230 6L251 43Z"/>
    <path fill="#ed7749" d="M204 117Q137 64 113 113Q88 188 204 117"/>
    <circle cx="237" cy="79" r="11" fill="#3d2b26"/><circle cx="240" cy="74" r="3" fill="white"/><ellipse cx="218" cy="105" rx="16" ry="10" fill="#f58345"/>
    <path fill="#bd4420" d="M270 83L325 88L274 108Z"/>
    <g class="chirp" fill="none" stroke-width="8" stroke="#fff2c4" stroke-linecap="round"><path d="M323 68l23-24M343 90l30-4M328 109l28 15"/></g>
  </svg>`
  host.innerHTML=`<section class="sound-woods">
    <div class="forest-back"></div>
    <h2>A little bird told me…</h2><div class="whisper">Tap the bird. What do you hear?</div>
    <button class="songbird" aria-label="Play a clue">${bird}<b>Listen</b></button>
    <div class="echo-answers"></div>
    <div class="echo-footer"><button class="echo-next">Another clue ↻</button></div>
  </section>`
  const birdBtn=host.querySelector('.songbird'),stage=host.querySelector('.echo-answers'),help=host.querySelector('.whisper')
  function listen(){
    const [id,n]=notes[round]
    birdBtn.classList.add('sing')
    birdBtn.querySelector('b').textContent='Listening…'
    lib.listen(id+n,()=>{
      birdBtn.classList.remove('sing')
      birdBtn.querySelector('b').textContent='Listen again'
    })
  }
  function arrange(){
    const [id,n,answer]=notes[round]
    const title=lib.books.find(b=>b.id===id).title
    const choices=[answer,notes[(round+2)%10][2],notes[(round+8)%10][2]]
    choices.push(...choices.splice(0,(round+2)%3))
    help.textContent='Tap the bird. What do you hear?'
    stage.innerHTML=choices.map((w,i)=>`<button class="twig twig-${i}" data-guess="${w}" aria-label="${w}">${lib.pic(w)}</button>`).join('')
    for(const button of stage.querySelectorAll('button'))button.onclick=()=>{
      if(button.dataset.guess===answer){
        lib.hush()
        help.textContent='You caught the story!'
        stage.innerHTML=`<button class="found-story" data-act="open-book" data-id="${id}">${lib.pic('cover-'+id,title)}<span>Read ${title} ›</span></button>`
      }else{button.disabled=true;help.textContent='Listen for another word.';listen()}
    }
  }
  birdBtn.onclick=listen
  host.querySelector('.echo-next').onclick=()=>{round=(round+1)%notes.length;arrange();listen()}
  arrange()
}
