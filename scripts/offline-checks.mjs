// Page-context tests against an actual controlling worker. A slice is valid
// only if its headers AND every byte equal the corresponding original range.
export async function offlineChecks({audio,image,seed}){
  const cache=await caches.open((await caches.keys()).find(k=>k.startsWith('pip-pals-')))
  const errors=[]
  const same=(a,b)=>a.length===b.length&&a.every((n,i)=>n===b[i])
  const bytes=async r=>new Uint8Array(await r.arrayBuffer())
  const get=(path,range)=>fetch(path,{cache:'no-store',headers:range?{Range:'bytes='+range}:{}})
  const clip='audio/kite2.mp3',art='art/bridge.webp'
  let state=seed
  const rand=n=>Math.floor((state=(Math.imul(1664525,state)+1013904223)>>>0)*n/4294967296)
  const n=audio.length
  const ranges=[['0-0',0,0],['0-',0,n-1],[n+'-',n,n-1],['8-3',8,3],['-0',n,n-1],['-'+(n+1),0,n-1],['-1',n-1,n-1]]
  for(let i=0;i<64;i++){
    const a=rand(n+4),b=1+rand(n)
    if(i%3===0)ranges.push(['-'+b,n-b,n-1])
    else if(i%3===1)ranges.push([a+'-',a,n-1])
    else ranges.push([a+'-'+(a+b),a,Math.min(a+b,n-1)])
  }
  let matched=0
  for(const [range,a,b] of ranges){
    const r=await get(clip,range)
    const expected=a>b?'bytes */'+n:'bytes '+a+'-'+b+'/'+n
    const actual=await bytes(r)
    if(r.status===(a>b?416:206)&&r.headers.get('content-range')===expected&&
      (a>b?actual.length===0:+r.headers.get('content-length')===b-a+1&&same(actual,audio.slice(a,b+1))))matched++
    else errors.push('range '+range+' returned '+r.status+' '+r.headers.get('content-range'))
  }
  const corrupt=async path=>{
    const src=await cache.match(path),data=await bytes(src)
    data[7]^=127
    await cache.put(path,new Response(data,{headers:src.headers}))
  }
  await corrupt(clip)
  const fixed=await get(clip,'0-24')
  if(fixed.status!==206||!same(await bytes(fixed),audio.slice(0,25)))errors.push('bad slice after equal-size damage')
  if(!same(await bytes(await cache.match(clip)),audio))errors.push('damaged MP3 persisted')
  await cache.delete(clip)
  const retry=await get(clip,'4-7')
  if(retry.status!==206||!same(await bytes(retry),audio.slice(4,8)))errors.push('missing file range not repaired')
  const whole=await cache.match(clip)
  if(!whole||whole.status!==200||!same(await bytes(whole),audio))errors.push('missing MP3 not fully restored')
  for(const mode of ['short','changed']){
    const bad=await get(art+'?picture-retry='+mode)
    if(bad.status!==503)errors.push('accepted '+mode+' image response')
    if(!same(await bytes(await cache.match(art)),image))errors.push('overwrote good art')
  }
  await corrupt(art)
  const r=await get(art+'?picture-retry=good')
  if(!same(await bytes(r),image)||!same(await bytes(await cache.match(art)),image))errors.push('image retry did not persist')
  return {seed,matched,total:ranges.length,errors}
}
