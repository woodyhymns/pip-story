// All picture questions start locked. Use the small, built-in illustrations first,
// with the original file as an independent second source on the web.
const questionPictures='.choice img,.clue img,.order-pictures img,.drop img,.coach-choices img'
const questionButtons='[data-act=answer],[data-act=order],[data-act=guess],[data-act=ask]'
const nextPaint=()=>new Promise(resolve=>requestAnimationFrame(resolve))
function visiblePicture(img){
  return img.complete && img.naturalWidth>0 && img.naturalHeight>0 &&
    img.clientWidth>0 && img.clientHeight>0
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
async function loadPicture(img){
  try{await decodePicture(img)}
  catch(error){
    if(!img.isConnected)return
    const fallback=art[img.dataset.art]
    if(!fallback||fallback===img.getAttribute('src'))throw error
    img.src=fallback
    await decodePicture(img)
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
  if([...root.querySelectorAll(questionPictures)].every(visiblePicture))return true
  stop()
  pictureFailure(root)
  return false
}
async function preparePictures(root,ready){
  const images=[...root.querySelectorAll(questionPictures)]
  if(!images.length){
    root.dataset.pictures='ready'
    ready?.()
    return
  }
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
    if(!images.every(visiblePicture))throw Error('No visible picture')
    root.dataset.pictures='paint'
    await nextPaint()
    if(!root.isConnected)return
    if(!images.every(visiblePicture))throw Error('No visible picture')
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
