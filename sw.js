// Prend toujours la dernière version en ligne ; sans réseau, ouvre la dernière version gardée.
const CACHE='mon-velo';
const FICHIERS=['./','manifest.json','logo-192.png','logo-512.png'];
self.addEventListener('install',ev=>{ev.waitUntil(caches.open(CACHE).then(c=>c.addAll(FICHIERS)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',ev=>ev.waitUntil(self.clients.claim()));
self.addEventListener('fetch',ev=>{
 const u=new URL(ev.request.url);
 if(ev.request.method!=='GET'||u.origin!==location.origin)return;
 ev.respondWith(fetch(ev.request,{cache:'no-cache'}).then(r=>{
  if(r.ok){const copie=r.clone();ev.waitUntil(caches.open(CACHE).then(c=>c.put(u.pathname,copie)));}
  return r;
 }).catch(()=>caches.match(u.pathname).then(r=>r||Response.error())));
});
