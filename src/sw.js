// The app may share a GitHub Pages origin with other projects. Keep the cache in our scope.
const prefix='pip-pals-'+self.registration.scope+'-'
const cacheName=prefix+'__VERSION__'
const packs=__PACKS__
const root=self.registration.scope
const files=new Map(packs.flatMap(p=>p.files.map(f=>[new URL(f[0],root).href,f])))
const types={webp:'image/webp',mp3:'audio/mpeg',woff2:'font/woff2',png:'image/png',webmanifest:'application/manifest+json',html:'text/html; charset=utf-8'}
const typeOf=path=>types[path.split('.').pop()]
async function digest(body){
  const sha=await crypto.subtle.digest('SHA-256',body)
  return Array.from(new Uint8Array(sha),b=>b.toString(16).padStart(2,'0')).join('')
}
function fullResponse(path,body){
  return new Response(body,{headers:{'Content-Type':typeOf(path),'Content-Length':String(body.byteLength)}})
}
async function verified(response,[path,size,sha]){
  if(response?.status!==200||response.headers.get('Content-Type')!==typeOf(path))return
  const body=await response.arrayBuffer()
  if(body.byteLength===size&&await digest(body)===sha)return body
}
// A failed install can leave useful files behind. A key alone says nothing
// about its integrity. Only skip a bundle if every entry still matches.
async function reusable(cache,pack){
  for(const file of pack.files){
    try{
      const hit=await cache.match(new URL(file[0],root).href)
      if(!await verified(hit,file)||Number(hit.headers.get('Content-Length'))!==file[1])return false
    }catch{return false}
  }
  return true
}
async function getPack(pack){
  for(let i=0;i<3;i++){
    const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),60000)
    try{
      const response=await fetch(new URL(pack.path,root),{signal:abort.signal,cache:i?'reload':'default',priority:'low'})
      if(response.status!==200)throw Error('Bundle unavailable')
      const body=await response.arrayBuffer()
      if(await digest(body)!==pack.digest)throw Error('Incomplete bundle')
      return body
    }catch(error){
      if(i===2)throw error
      await new Promise(resolve=>setTimeout(resolve,800*(i+1)))
    }finally{clearTimeout(timeout)}
  }
}
async function prime(){
  // Some interrupted WebKit installs leave a named cache with zero visible
  // keys. Recreate only that empty cache so stale entries cannot shadow puts.
  const existed=await caches.has(cacheName)
  let cache=await caches.open(cacheName)
  const resuming=existed&&(await cache.keys()).length>0
  if(existed&&!resuming){
    await caches.delete(cacheName)
    cache=await caches.open(cacheName)
  }
  let next=0
  async function worker(){
    while(next<packs.length){
      const pack=packs[next++]
      if(resuming&&await reusable(cache,pack))continue
      const body=await getPack(pack)
      let offset=0
      for(const [path,size] of pack.files){
        await cache.put(new URL(path,root).href,fullResponse(path,body.slice(offset,offset+size)))
        offset+=size
      }
    }
  }
  await Promise.all([worker(),worker(),worker()])
  const present=new Set((await cache.keys()).map(request=>request.url))
  for(const url of files.keys())if(!present.has(url))throw Error('Missing offline entry')
}

self.addEventListener('install',evt=>evt.waitUntil(prime().then(()=>self.skipWaiting())))
self.addEventListener('activate',evt=>evt.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
  await self.clients.claim()
})()))
// Always recover the whole resource before serving a range. Never persist a
// 206 response, a placeholder, or content belonging to a different build.
const pending=new Map()
async function repair(cache,url,source){
  if(pending.has(url))return pending.get(url)
  const [path,size,sha]=files.get(url)
  const job=(async()=>{
    const response=await fetch(source,{cache:'reload'})
    if(response.status!==200)throw Error('Resource unavailable')
    const body=await response.arrayBuffer()
    if(body.byteLength!==size||await digest(body)!==sha)throw Error('Wrong edition')
    // Existing readers can still play the verified bytes when storage is full.
    try{await cache.put(url,fullResponse(path,body))}catch{}
    return body
  })()
  pending.set(url,job)
  try{return await job}finally{pending.delete(url)}
}
function audioRange(range,bytes){
  const slice=/^bytes=(\d*)-(\d*)$/i.exec(range||'')
  if(!slice||(!slice[1]&&!slice[2]))return fullResponse('clip.mp3',bytes)
  const last=bytes.byteLength-1
  const from=slice[1]?Number(slice[1]):Math.max(0,bytes.byteLength-Number(slice[2]))
  const to=slice[1]&&slice[2]?Math.min(+slice[2],last):last
  if(from>to)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+bytes.byteLength}})
  return new Response(bytes.slice(from,to+1),{status:206,headers:{
    'Content-Type':'audio/mpeg','Content-Length':String(to-from+1),'Accept-Ranges':'bytes',
    'Content-Range':'bytes '+from+'-'+to+'/'+bytes.byteLength
  }})
}
async function getFile(request,url,refresh){
  const cache=await caches.open(cacheName)
  const response=await cache.match(url)
  const file=files.get(url)
  const sound=url.endsWith('.mp3')
  if(response&&!sound&&!refresh)return response
  let body
  if(response&&sound){
    try{body=await verified(response,file)}catch{}
  }
  if(!body){
    try{body=await repair(cache,url,refresh?request.url:url)}
    catch{return new Response(null,{status:503})}
  }
  return sound?audioRange(request.headers.get('range'),body):fullResponse(file[0],body)
}
self.addEventListener('fetch',evt=>{
  const url=new URL(evt.request.url)
  const refresh=url.searchParams.has('picture-retry')&&url.pathname.endsWith('.webp')
  url.search=''
  url.hash=''
  if(url.href===root+'bookshelf.html'||url.href===root+'games.html')url.pathname=new URL(root).pathname
  if(url.href===root||url.href===root+'studio/')url.pathname+='index.html'
  if(evt.request.method==='GET'&&files.has(url.href))evt.respondWith(getFile(evt.request,url.href,refresh))
})
