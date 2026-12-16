// The app may share a GitHub Pages origin with other projects. Keep the cache in our scope.
const prefix='pip-pals-'+self.registration.scope+'-'
const cacheName=prefix+'__VERSION__'
const packs=__PACKS__
const root=self.registration.scope
const urls=new Set(packs.flatMap(p=>p.files.map(([path])=>new URL(path,root).href)))
const types={webp:'image/webp',mp3:'audio/mpeg',woff2:'font/woff2',png:'image/png',webmanifest:'application/manifest+json',html:'text/html; charset=utf-8'}
async function getPack(pack){
  for(let i=0;i<3;i++){
    const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),60000)
    try{
      const response=await fetch(new URL(pack.path,root),{signal:abort.signal,cache:i?'reload':'default',priority:'low'})
      if(response.status!==200)throw Error('Bundle unavailable')
      const body=await response.arrayBuffer()
      const sha=await crypto.subtle.digest('SHA-256',body)
      const actual=Array.from(new Uint8Array(sha),b=>b.toString(16).padStart(2,'0')).join('')
      if(actual!==pack.digest)throw Error('Incomplete bundle')
      return body
    }catch(error){
      if(i===2)throw error
      await new Promise(resolve=>setTimeout(resolve,800*(i+1)))
    }finally{clearTimeout(timeout)}
  }
}
async function prime(){
  const cache=await caches.open(cacheName)
  let next=0
  async function worker(){
    while(next<packs.length){
      const pack=packs[next++]
      const body=await getPack(pack)
      let offset=0
      for(const [path,size] of pack.files){
        const type=types[path.split('.').pop()]
        await cache.put(new URL(path,root).href,new Response(body.slice(offset,offset+size),{headers:{'Content-Type':type,'Content-Length':String(size)}}))
        offset+=size
      }
    }
  }
  await Promise.all([worker(),worker(),worker()])
}

self.addEventListener('install',evt=>evt.waitUntil(prime().then(()=>self.skipWaiting())))
self.addEventListener('activate',evt=>evt.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
  await self.clients.claim()
})()))
async function getFile(request,url){
  const cache=await caches.open(cacheName)
  const response=await cache.match(url)
  if(!response)return fetch(request)
  const range=request.headers.get('range')
  if(!range||!url.endsWith('.mp3'))return response
  const slice=/^bytes=(\d+)-(\d*)$/i.exec(range)
  if(!slice)return response
  const bytes=await response.arrayBuffer()
  const from=Number(slice[1]),to=slice[2]?Math.min(+slice[2],bytes.byteLength-1):bytes.byteLength-1
  if(from>to)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+bytes.byteLength}})
  return new Response(bytes.slice(from,to+1),{status:206,headers:{
    'Content-Type':'audio/mpeg','Content-Length':String(to-from+1),'Accept-Ranges':'bytes',
    'Content-Range':'bytes '+from+'-'+to+'/'+bytes.byteLength
  }})
}
self.addEventListener('fetch',evt=>{
  const url=new URL(evt.request.url)
  url.search=''
  url.hash=''
  if(url.href===root+'bookshelf.html'||url.href===root+'games.html')url.pathname=new URL(root).pathname
  if(url.href===root||url.href===root+'studio/')url.pathname+='index.html'
  if(evt.request.method==='GET'&&urls.has(url.href))evt.respondWith(getFile(evt.request,url.href))
})
