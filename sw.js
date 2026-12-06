const CACHE='parkur-2.4.4-r1'; const FILES=["./", "./index.html", "./game.css", "./stable-yard.webp", "./tack-room.webp", "./game.mjs", "./rank.mjs", "./woodland.mjs", "./cross-country.mjs", "./share.mjs", "./progression.mjs", "./stable-sync.mjs", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('message',e=>{if(e.data==='activate')self.skipWaiting();});
self.addEventListener('activate',e=>e.waitUntil((async()=>{await self.clients.claim();})()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return; e.respondWith((async()=>{const c=await caches.open(CACHE); return await c.match(e.request,{ignoreSearch:true})|| (e.request.mode==='navigate'?await c.match('./index.html'):fetch(e.request));})());});
