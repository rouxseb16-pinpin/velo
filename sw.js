// Prend toujours la dernière version en ligne. Sans réseau, ou s'il est trop lent, ouvre la version gardée.
const CACHE='mon-velo-2';
const FICHIERS=['./','manifest.json','logo-192.png','logo-512.png'];
self.addEventListener('install',ev=>{ev.waitUntil(caches.open(CACHE).then(c=>c.addAll(FICHIERS.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',ev=>ev.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',ev=>{
 const u=new URL(ev.request.url);
 if(ev.request.method!=='GET'||u.origin!==location.origin)return;
 const reseau=fetch(ev.request,{cache:'no-cache'}).then(async r=>{
  if(r.ok){const c=await caches.open(CACHE);await c.put(u.pathname,r.clone());}
  return r;
 });
 ev.waitUntil(reseau.catch(()=>{}));
 ev.respondWith((async()=>{
  const garde=await caches.match(u.pathname);
  if(!garde)return reseau;
  const lent=new Promise(res=>setTimeout(()=>res(garde),4000));
  return Promise.race([reseau.then(r=>r.ok?r:garde,()=>garde),lent]);
 })());
});
