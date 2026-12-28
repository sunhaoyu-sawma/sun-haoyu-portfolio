// Only successful same-origin photos. Never intercept documents, video or range requests.
const prefix='sun-atlas-images-'
const bucket=prefix+'816608418563f755'
const root=new URL('media/',self.registration.scope).href
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==bucket)await caches.delete(k)
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  const req=event.request
  if(req.method!=='GET'||!req.url.startsWith(root)||req.headers.has('range')||
      !/\.(?:webp|jpg|avif)$/.test(req.url)||req.cache==='no-store')return
  event.respondWith((async()=>{
    let cache
    try{
      cache=await caches.open(bucket)
      const hit=await cache.match(req)
      if(hit && req.cache!=='reload')return hit
    }catch{}
    const res=await fetch(req)
    if(cache && res.status===200 && /^image\//.test(res.headers.get('content-type')||'')){
      const copy=res.clone()
      event.waitUntil(cache.put(req,copy).catch(()=>{}))
    }
    return res
  })())
})
