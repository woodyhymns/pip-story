// The app may share a GitHub Pages origin with other projects. Keep the cache in our scope.
const prefix='pip-pals-'+self.registration.scope+'-'
const cacheName=prefix+'__VERSION__'
const files=__FILES__
const urls=new Set(files.map(path=>new URL(path,self.registration.scope).href))
async function prime(){
  const cache=await caches.open(cacheName)
  const list=[...urls]
  for(let i=0;i<list.length;i+=6){
    await Promise.all(list.slice(i,i+6).map(async url=>{
      const res=await fetch(url,{cache:'reload'})
      if(res.status!==200)throw Error('Not ready: '+url)
      await cache.put(url,res)
    }))
  }
}
self.addEventListener('install',evt=>evt.waitUntil(prime()))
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
  if(evt.request.method==='GET'&&urls.has(url.href))evt.respondWith(getFile(evt.request,url.href))
})
