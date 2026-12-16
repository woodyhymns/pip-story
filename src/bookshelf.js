// Book IDs are stable across releases. Shelf order is independent of saved reading progress.
const shelfOrder=['kite','shell','seed','dot','hat','picnic','night','beat','case','rain']
const shelfFilters={all:'All books',short:'Short stories',long:'Longer stories'}
let filter='all',intent='story',shelfScroll=0
const shelfColumns=()=>matchMedia('(max-width: 560px)').matches?2:matchMedia('(max-width: 760px)').matches?3:matchMedia('(max-aspect-ratio:9/10)').matches?4:5
function placeOf(i){
  const b=books[i]
  const page=prefs.pages[i]
  const complete=b.pages.every((_,j)=>prefs.read.includes(b.id+j))
  const resume=page>0&&(!complete||page<b.pages.length-1)
  return {complete,resume,at:resume?page:0}
}
function frontCover(id){
  const i=books.findIndex(b=>b.id===id),b=books[i]
  const {complete,resume,at}=placeOf(i)
  const action=intent==='story'?(resume?'Continue on page '+(at+1):'Read story'):intent==='cards'?'Open words':'Play games'
  const mark=resume?`<span class="ribbon-marker" aria-hidden="true">${at+1}</span>`:complete?`<span class="done-mark">${icon('check',17)}</span>`:''
  return `<button class="volume" data-act="open-book" data-id="${id}" aria-label="${b.title}. ${action}. ${b.pages.length} pages." title="${b.title} · ${action}">
    <span class="binding">${pic('cover-'+id,b.title)}${mark}</span>
  </button>`
}
function paintRows(){
  const ids=shelfOrder.filter(id=>{
    const b=books.find(item=>item.id===id)
    return filter==='all'||(filter==='long')===!!b.long
  })
  const capacity=shelfColumns(),rows=[]
  for(let i=0;i<ids.length;i+=capacity){
    const row=ids.slice(i,i+capacity)
    rows.push(`<div class="wood-row"><div class="book-row">${row.map(frontCover).join('')}</div><div class="board" aria-hidden="true"></div></div>`)
  }
  $('.shelves').innerHTML=rows.join('')
  $('.shelves').dataset.columns=capacity
  $('.shelves').setAttribute('aria-label',ids.length+' books')
}
function home(){
  const heading={story:'My Bookshelf',cards:'Pick a book for words',game:'Pick a book to play'}[intent]
  main.innerHTML=`<section class="library" aria-labelledby="shelf-heading">
    <div class="shelf-heading">
      <h1 id="shelf-heading">${heading}<svg viewBox="0 0 48 46" width="38" height="38" aria-hidden="true"><path d="M6 25L10 2Q14 -1 18 4L11 26ZM17 28L35 8Q41 6 42 15L20 32ZM25 37L46 30L47 38L24 42Z" fill="#f4a925"/></svg></h1>
      <div class="filter-bar" role="group" aria-label="Story length">${Object.entries(shelfFilters).map(([id,label])=>`<button data-act="filter" data-id="${id}" aria-pressed="${id===filter}">${label}</button>`).join('')}</div>
    </div>
    <div class="shelves" role="group"></div>
  </section>`
  paintRows()
}
function refreshRows(){
  if(mode!=='home'||!$('.shelves')||Number($('.shelves').dataset.columns)===shelfColumns())return
  const focus=document.activeElement?.closest('.volume')?.dataset.id
  paintRows()
  if(focus)$('.volume[data-id="'+focus+'"]')?.focus({preventScroll:true})
}
window.addEventListener('resize',refreshRows)
function showShelf(destination='story',restore=false){
  if(panel.open){panel.close();modal=''}
  if(location.hash)history.replaceState(null,'',location.href.split('#')[0])
  intent=destination
  go('home')
  if(restore)window.scrollTo(0,shelfScroll)
}
function chooseVolume(id){
  const index=books.findIndex(b=>b.id===id)
  if(index<0)return
  const {at}=placeOf(index)
  shelfScroll=window.scrollY
  if(intent==='story'){
    history.pushState(null,'','#'+id+(at?'/'+(at+1):''))
    selectBook(index,at,true)
  }else{
    episode=index
    prefs.episode=index
    page=prefs.pages[index]
    save()
    go(intent)
  }
}
function filterShelf(id){
  filter=id
  $$('.filter-bar button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.id===filter)))
  paintRows()
}
