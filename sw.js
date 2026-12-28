const C='trainingslog-v3';
const OUD=['trainingslog-v1','trainingslog-v2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./manifest.json','./apple-touch-icon.png','./icon-192.png'].map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  const k=await caches.keys();
  await Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)));
  await self.clients.claim();
  // Versie 1 en 2 herladen zichzelf niet na een update, dus dat doen we hier.
  if(k.some(x=>OUD.includes(x)))for(const w of await self.clients.matchAll({type:'window'}))w.navigate(w.url).catch(()=>{});
})())});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith((async()=>{
    const c=await caches.open(C),page=e.request.mode==='navigate';
    const hit=await c.match(e.request);
    const net=fetch(page?new Request(e.request.url,{cache:'no-cache'}):e.request).then(r=>{if(r&&(r.ok||r.type==='opaque'))c.put(e.request,r.clone());return r});
    if(!hit)return net;
    net.catch(()=>{});
    if(!page)return hit;
    // De pagina zelf: eerst het netwerk, met de opgeslagen versie bij slecht of geen bereik.
    return Promise.race([net.then(r=>r.ok?r:hit,()=>hit),new Promise(k=>setTimeout(()=>k(hit),2500))]);
  })());
});
