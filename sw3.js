// Fonctionnement hors ligne : les fichiers sont gardés sur le téléphone dès la première ouverture.
// Version : modifier CACHE à chaque mise à jour de l'appli.
const CACHE='bp3-v1';
const FILES=['./index3.html','./manifest3.webmanifest','./icon3-192.png','./icon3-512.png'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.indexOf('bp3-')===0&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
// Le cache répond tout de suite (même sans réseau) ; la copie se met à jour en arrière-plan.
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin!==location.origin)return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>{
    const net=fetch(e.request).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return r}).catch(()=>hit);
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}
    return net;
  }));
});
