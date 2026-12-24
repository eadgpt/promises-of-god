// Promises of God: offline support
const V='pog-v6',BIBLE='pog-bible',FONT='pog-fonts';
const CORE=['./','index.html','verses.json','manifest.json','icon-192.png','icon-512.png','icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==BIBLE&&k!==FONT).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin===location.origin){
    // network first for the page itself; other files come from the cache at once and are refreshed in the background
    const page=r.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('index.html');
    e.respondWith(caches.open(V).then(async c=>{
      const hit=await c.match(r,{ignoreSearch:true});
      const net=fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res});
      if(page)return net.catch(()=>hit||c.match('./'));
      if(hit){e.waitUntil(net.catch(()=>{}));return hit}
      return net}));
    return}
  if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
    e.respondWith(caches.open(FONT).then(async c=>{const hit=await c.match(r);if(hit)return hit;const res=await fetch(r);if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}));
    return}
  if(u.hostname==='bible-api.com'){
    e.respondWith(caches.open(BIBLE).then(async c=>{const hit=await c.match(r);if(hit)return hit;const res=await fetch(r);if(res.ok)c.put(r,res.clone());return res}))}
});
