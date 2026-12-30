/* keeps the pages and games you opened for the next visit; the newest version always comes from the network first */
const CACHE='dt-__VERSION__';
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['/offline.html','/assets/site.css','/assets/archivo.woff2'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||r.headers.has('range'))return;e.respondWith(fetch(r).then(x=>{if(x.ok&&x.status===200){const c=x.clone();caches.open(CACHE).then(k=>k.put(r,c)).catch(()=>{})}return x}).catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||(r.mode==='navigate'?caches.match('/offline.html'):Response.error()))))});
