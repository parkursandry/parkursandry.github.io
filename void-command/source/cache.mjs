import fs from 'node:fs'
let files=['./',...fs.readdirSync('dist',{recursive:true}).filter(x=>fs.statSync('dist/'+x).isFile()&&x!='sw.js')]
fs.writeFileSync('dist/sw.js',`const key='void-command-${Date.now()}',files=${JSON.stringify(files)};
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('void-command-')&&k!=key).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(key).then(c=>e.request.mode==='navigate'?fetch(e.request,{cache:'no-store'}).catch(()=>c.match('./index.html')):c.match(e.request).then(r=>r||fetch(e.request))))})`)
