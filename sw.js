// Prima la rete, così gli aggiornamenti arrivano da soli; senza rete, o se è lenta, la copia salvata.
const C='m365-v2',F=['./','logica.js','sfide.js','figtree.woff2','manifest.webmanifest','icona-180.png','icona-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('m365-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const k=e.request.mode==='navigate'?'./':e.request.url;
  const rete=fetch(e.request.mode==='navigate'?new Request(e.request.url,{cache:'no-cache'}):e.request,e.request.mode==='navigate'?undefined:{cache:'no-cache'}).then(async r=>{if(r.ok&&!r.redirected){const x=r.clone();await(await caches.open(C)).put(k,x)}return r});
  e.waitUntil(rete.catch(()=>{}));
  const copia=()=>caches.match(k);
  e.respondWith(Promise.race([rete,new Promise(ok=>setTimeout(ok,2500)).then(async()=>await copia()||rete)]).catch(async()=>await copia()||Response.error()));
});
