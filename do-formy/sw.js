const nameCache='do-formy-2-5-0',assets=['index.html','form.webmanifest','form.svg','rock.mp3','pulse.mp3','drive.mp3']
const link=f=>new URL(f,self.registration.scope).href
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(nameCache)
 await Promise.all(assets.map(async f=>{
 let r=await fetch(link(f),{cache:'reload'})
 if(!r.ok||r.status===206)throw Error('offline '+f)
 await c.put(link(f),r)
 }))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(let k of await caches.keys())if(k.startsWith('do-formy-')&&k!==nameCache)await caches.delete(k)
 await self.clients.claim()
})()))
async function serve(req,file){
 const c=await caches.open(nameCache),url=link(file)
 if(file==='index.html'){
 try{let res=await fetch(req,{cache:'no-store'});if(res.ok){await c.put(url,res.clone());return res}}catch{}
 }
 let res=await c.match(url)
 if(!res)return fetch(req)
 let range=req.headers.get('range')
 if(!range||!file.endsWith('.mp3'))return res
 const m=/^bytes=(\d*)-(\d*)$/.exec(range)
 if(!m)return res
 const body=await res.arrayBuffer(),n=body.byteLength,first=m[1]?+m[1]:Math.max(0,n-Number(m[2])),last=m[1]&&m[2]?Math.min(+m[2],n-1):n-1
 if(first>last)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}})
 return new Response(body.slice(first,last+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Length':last-first+1,'Accept-Ranges':'bytes','Content-Range':'bytes '+first+'-'+last+'/'+n}})
}
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url)
 if(req.method!=='GET'||!u.href.startsWith(self.registration.scope))return
 const file=u.pathname.slice(new URL(self.registration.scope).pathname.length)||'index.html'
 if(assets.includes(file))e.respondWith(serve(req,file))
})