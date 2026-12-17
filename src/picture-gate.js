// All picture questions start locked. Use the small, built-in illustrations first,
// with the original file as an independent second source on the web.
const pictureSlots='.choices:not(.print) .choice,.clue,.order-pictures button,.drop,.coach-choices button'
const questionButtons='[data-act=answer],[data-act=order],[data-act=guess],[data-act=ask]'
const nextPaint=()=>new Promise(resolve=>requestAnimationFrame(resolve))
const verifiedSource=new WeakMap()
const pictureSets=new WeakMap()
function visiblePicture(img){
  if(!img?.complete||!img.naturalWidth||!img.naturalHeight)return false
  const box=img.getBoundingClientRect()
  if(box.width<1||box.height<1)return false
  if(img.checkVisibility)return img.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})
  for(let el=img;el;el=el.parentElement){
    const style=getComputedStyle(el)
    if(style.visibility!=='visible'||Number(style.opacity)===0)return false
  }
  return true
}
// A successfully decoded blank placeholder also reports a natural size.
// Sample each new source once, never the user's screen or any external media.
function verifyTile(img){
  if(!hasPictureInk(img,document.createElement('canvas')))throw Error('Blank picture')
  verifiedSource.set(img,img.currentSrc||img.src)
}
function visibleTiles(root){
  const slots=root.querySelectorAll(pictureSlots)
  const original=pictureSets.get(root)
  if(!original)return !slots.length&&!!root.querySelector('.sound-game')
  return slots.length===original.length&&original.every(({slot,img,key,artKey},i)=>
    slot===slots[i]&&slot.dataset.id===key&&slot.querySelector('img')===img&&
    img.dataset.art===artKey&&visiblePicture(img)&&verifiedSource.get(img)===(img.currentSrc||img.src))
}
async function decodePicture(img){
  let timer
  try{
    await Promise.race([
      img.decode(),
      new Promise((_,fail)=>{timer=setTimeout(()=>fail(Error('Picture timeout')),4500)})
    ])
    if(!img.naturalWidth)throw Error('Empty picture')
  }finally{clearTimeout(timer)}
}
// Use the original path on the first fallback. WebKit may reuse an already
// decoded, invalid response for that path even after the network recovers.
// Only a rejected original needs a fresh request on the next attempt.
const rejectedArt=new Set()
let retryNumber=0
function pictureURL(url){
  if(!rejectedArt.has(url)||url.startsWith('data:'))return url
  return url+'?picture-retry='+Date.now()+'-'+(++retryNumber)
}
async function loadPicture(img){
  try{
    await decodePicture(img)
    verifyTile(img)
  }
  catch(error){
    if(!img.isConnected)return
    const fallback=art[img.dataset.art]
    if(!fallback||fallback===img.getAttribute('src'))throw error
    img.src=pictureURL(fallback)
    try{
      await decodePicture(img)
      verifyTile(img)
      rejectedArt.delete(fallback)
    }catch(failure){
      // An aborted request can retry normally. A decoded placeholder must
      // not be reused. Only our built-in relative artwork has a web fallback.
      if(img.isConnected&&(img.naturalWidth||navigator.serviceWorker?.controller))rejectedArt.add(fallback)
      throw failure
    }
  }
}
function pictureFailure(root){
  if(!root?.isConnected)return
  root.dataset.pictures='error'
  root.setAttribute('aria-busy','false')
  root.querySelectorAll(questionButtons).forEach(b=>b.disabled=true)
  if(!root.querySelector('.picture-status'))root.insertAdjacentHTML('beforeend','<div class="picture-status" role="status"></div>')
  root.querySelector('.picture-status').innerHTML=`<span>Some pictures didn’t load.</span>
    <button class="pill green" data-act="retry-pictures">${icon('repeat',19)}Try again</button>`
}
function picturesReady(root){
  if(!root||root.dataset.pictures!=='ready')return false
  if(visibleTiles(root))return true
  stop()
  pictureFailure(root)
  return false
}
async function preparePictures(root,ready){
  const slots=[...root.querySelectorAll(pictureSlots)]
  if(!slots.length){
    root.dataset.pictures='ready'
    ready?.()
    return
  }
  const images=slots.map(slot=>slot.querySelector('img'))
  if(images.some(img=>!img))return pictureFailure(root)
  // Check the same nodes, keys and assignments again at tap time. Iterating
  // only the surviving buttons lets a missing distractor pass unnoticed.
  pictureSets.set(root,slots.map((slot,i)=>({slot,img:images[i],key:slot.dataset.id,artKey:images[i].dataset.art})))
  const buttons=[...root.querySelectorAll(questionButtons)].filter(b=>!b.disabled)
  root.dataset.pictures='loading'
  root.setAttribute('aria-busy','true')
  buttons.forEach(b=>b.disabled=true)
  const status=document.createElement('div')
  status.className='picture-status'
  status.setAttribute('role','status')
  status.textContent='Getting the pictures ready…'
  root.append(status)
  try{
    await Promise.all(images.map(loadPicture))
    await nextPaint()
    if(!root.isConnected)return
    root.dataset.pictures='paint'
    await nextPaint()
    if(!root.isConnected)return
    if(!visibleTiles(root))throw Error('No visible picture')
  }catch{
    pictureFailure(root)
    return
  }
  status.remove()
  root.dataset.pictures='ready'
  root.setAttribute('aria-busy','false')
  buttons.forEach(b=>b.disabled=false)
  if(!document.hidden)ready?.()
}
function retryPictures(){
  if(panel.open&&modal==='coach')guide()
  else if(mode==='game'&&!quiz.solved)game(ask)
}

// Only the current illustration may start narration. A slow page must not start
// talking after a swipe, a pause, a trip to the shelf or a change of book.
function prepareIllustration(stage,id,next){
  const drawing=stage.querySelector('.drawing')
  const scene=stage.querySelector('.scene')
  const status=document.createElement('div')
  status.className='illustration-status'
  status.setAttribute('role','status')
  status.textContent='Opening the page…'
  stage.append(status)
  stage.dataset.illustration='loading'
  scene.inert=true
  drawing.fetchPriority='high'
  const mobile=matchMedia('(max-width:650px) and (orientation:portrait)').matches
  const primary=mobile?art['small-'+id]:art[id]
  const backup=mobile?art[id]:art['small-'+id]
  async function checked(url){
    try{
      await decodePicture(drawing)
      verifyTile(drawing)
    }catch(error){
      if(stage.isConnected&&(drawing.naturalWidth||navigator.serviceWorker?.controller))rejectedArt.add(url)
      throw error
    }
    rejectedArt.delete(url)
  }
  async function show(){
    try{
      try{await checked(primary)}
      catch{
        if(!stage.isConnected)return
        drawing.closest('picture').querySelector('source')?.remove()
        drawing.src=pictureURL(backup)
        await checked(backup)
      }
      await nextPaint()
      if(!stage.isConnected)return
      if(!visiblePicture(drawing))throw Error('No visible scene')
    }catch{
      if(!stage.isConnected)return
      stage.dataset.illustration='error'
      status.innerHTML=`<span>The picture didn’t load.</span><button class="pill green" data-act="retry-page">${icon('repeat',18)}Try again</button>`
      if(active==='opening')stop()
      return
    }
    scene.inert=false
    status.remove()
    stage.dataset.illustration='ready'
    if(next&&prefs.auto){
      const image=new Image()
      image.fetchPriority='low'
      image.src=art[(mobile?'small-':'')+next]
    }
    await nextPaint()
    if(stage.isConnected)stage.dispatchEvent(new Event('illustrated'))
  }
  show()
}
