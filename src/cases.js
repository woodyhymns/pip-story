// Optional clue hunting. Each find is scoped by story and page, independent
// of the reading bookmark, vocabulary quizzes and a grown-up's subtitle setting.
const caseBooks=books.filter(b=>b.caseNo)
const noteId=(b,n)=>b.id+'-clue-'+n
function findCount(b){
 return b.clues.filter(({page})=>prefs.finds.includes(noteId(b,page))).length
}
function caseStrip(ids){
 const candidates=ids.map(id=>books.findIndex(b=>b.id===id)).filter(i=>books[i].caseNo)
 if(!candidates.length||intent!=='story')return ''
 const active=candidates.includes(prefs.episode)&&!placeOf(prefs.episode).complete
 const i=active?prefs.episode:(candidates.find(k=>!placeOf(k).complete)??candidates[0])
 const b=books[i]
 const action=placeOf(i).resume?'Continue':candidates.every(k=>placeOf(k).complete)?'Read again':'Case '+b.caseNo
 return `<div class="case-series">
 <span>${pic('glass')}Detective Fox <em>5 cases</em></span>
 <button data-act="series" data-id="${b.id}" aria-label="${action}. ${b.title}">${icon('play',16)} ${action}</button>
 </div>`
}
function notebookButton(){
 if(!book().caseNo)return ''
 return `<button data-act="notebook" class="case-notes" aria-label="My casebook, ${findCount(book())} of 3 clues">${pic('glass')}<b>${findCount(book())}/3</b></button>`
}
function clueHint(){
 const b=book()
 if(!b.caseNo)return
 const found=b.clues.find(c=>c.page===page)
 if(!found)return
 const spot=$('.spot[data-id="'+found.key+'"]')
 if(!spot)return
 spot.classList.add('evidence')
 spot.setAttribute('aria-label','Explore the '+found.key)
 if(prefs.finds.includes(noteId(b,page)))spot.classList.add('logged')
}
function takeNote(el,key){
 const b=book()
 if(!b.caseNo||!el.classList.contains('evidence'))return null
 const clue=b.clues.find(item=>item.page===page&&item.key===key)
 if(!clue)return null
 const id=noteId(b,page)
 if(!prefs.finds.includes(id)){
  prefs.finds.push(id)
  save()
  el.classList.add('logged')
  $('.case-notes').outerHTML=notebookButton()
  burst(el)
 }
 return id
}
function notebook(){
 const b=book()
 return `<div class="case-paper"><h3>Case ${b.caseNo} · ${b.title}</h3>
   <p>${findCount(b)===3?'Three clues! What do they tell us?':'Follow the golden rings. Tap a picture to collect a clue.'}</p>
   ${b.clues.map(({page:n,line},i)=>{
    const id=noteId(b,n),got=prefs.finds.includes(id)
    return `<div class="case-entry">
      <button data-act="visit" data-id="${n}">${got?pic('thumb-'+b.id+n):'<i>?</i>'}
        <span><small>${got?'Clue '+(i+1):'Look on page '+(n+1)}</small>${got?line:'Find a clue'}</span>${icon('next',17)}</button>
      ${got?`<button class="circle" data-act="practice" data-id="${id}" aria-label="Listen to clue ${i+1}">${icon('speaker',19)}</button>`:''}
    </div>`
   }).join('')}</div>`
}
function nextCaseButton(){
 if(!book().caseNo||book().caseNo===caseBooks.length)return ''
 return `<button class="next-case" data-act="another"><span>Next case</span>${books[episode+1].title} ${icon('next',17)}</button>`
}
