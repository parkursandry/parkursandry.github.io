// One reference round per profile and course. No account data leaves the device.
export function routeKey(course,owner){
 return JSON.stringify([owner,course.title,course.surface,course.start,course.finish,course.obstacles.map(o=>[o.kind,o.x,o.z,o.a,o.height,o.span])]);
}
let database;
function connect(){
 return database??=new Promise((resolve,reject)=>{
  const req=indexedDB.open('parkur-academy',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('comparisons');
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
 });
}
export async function archive(key,record){
 const db=await connect();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('comparisons',record?'readwrite':'readonly');
  const store=tx.objectStore('comparisons');
  const req=record?store.put(record,key):store.get(key);
  tx.oncomplete=()=>resolve(req.result);
  tx.onabort=()=>reject(tx.error);
 });
}
export function sample(frames,t){
 if(!frames?.length||t<frames[0][0]||t>frames.at(-1)[0])return null;
 let lo=0,hi=frames.length-1;
 while(hi-lo>1){let mid=(lo+hi)>>1;if(frames[mid][0]<=t)lo=mid;else hi=mid}
 const a=frames[lo],b=frames[hi],u=(t-a[0])/(b[0]-a[0]||1);
 return a.map((n,i)=>n+(b[i]-n)*u);
}
export function mountMarket($,get,save,render){
 const update=()=>{
    const s=get(),h=s.horses[s.selected];
    const owned=h.purchased===true;
    $('buy-horse').textContent=owned?'Sprzedaj za 60 monet':'Kup za 80 monet';
    $('buy-horse').disabled=!owned&&s.coins<80;
    $('ownership').textContent=(owned?'Własny koń · premia +5% XP':'Koń klubowy · dostępny do jazdy')+' · '+s.coins+' monet';
 };
 $('buy-horse').onclick=()=>{
    const s=get(),h=s.horses[s.selected];
    if(h.purchased!==true&&s.coins<80)return;
    h.purchased=h.purchased!==true;s.coins+=h.purchased?-80:60;
    render();save();
 };
 return update;
}
export function trackCoach(traces){
 const points=traces.filter(t=>Number.isFinite(t.offset));
 if(points.length<2)return '';
 const avg=points.reduce((s,t)=>s+Math.abs(t.offset),0)/points.length;
 const hardest=points.reduce((a,b)=>Math.abs(a.offset)>Math.abs(b.offset)?a:b);
 const speed=points.reduce((s,t)=>s+t.entrySpeed,0)/points.length;
 return '\nŚrednie tempo najazdu '+Math.round(speed*60)+' m/min. Średni błąd odbicia '+avg.toFixed(2)+' m. Największa różnica przy '+hardest.obstacle.num+' • '+Math.abs(hardest.offset).toFixed(2)+' m '+(hardest.offset>0?'za wcześnie.':'za późno.');
}
