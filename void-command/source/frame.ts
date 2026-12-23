export const blocks=[
 ['Gumka',0,0,0,'Usuwa sekcję'],
 ['Poszycie',0,1,0,'+1 HP'],
 ['Skrzydło',0,1,0,'+1% uniku • maks. 8%'],
 ['Silnik',2,3,1,'+24 t udźwigu • wolny wylot w lewo'],
 ['Hangar',4,4,1,'2 myśliwce • maks. 4 hangary'],
 ['Reaktor',2,5,-3,'+3 mocy'],
 ['Bateria',3,4,1,'+6% siły dział • maks. 6 baterii'],
 ['Bastion',2,5,0,'+14 HP'],
 ['Deflektor',2,2,1,'+12 osłony'],
 ['Mostek',0,0,0,'Rdzeń konstrukcji']
].map(([name,cost,mass,power,info])=>({name,cost,mass,power,info}))
export function pattern(n){
 let a=Array(231).fill(0)
 let rows=[
 ['','','','.....9'],
 ['','..2','.32211','3111591161','.32211','..2'],
 ['.22','.3112','.141111','3115591111','.141111','.3112','.22'],
 ['.2222','.311111','.111111711','31111911116','.111111711','.311111','.2222']
 ][n]
 rows.forEach((s,y)=>[...s].forEach((x,i)=>a[y*11+i]=+x||0))
 if(n===3){for(let j of [27,38,49])a[77+j]=1;a[115]=5;a[37]=5;a[192]=6}
 return a
}
export function validFrame(a){
 return a===undefined||Array.isArray(a)&&a.length===231&&a[38]===9&&a.every((x,i)=>Number.isInteger(x)&&x>=0&&(i===38||x<9))
}
export function edit(a,i,id,pair){
 for(let j of pair?[i,i-i%77+66-Math.floor(i%77/11)*11+i%11]:[i])if(j!==38)a[j]=id
}
export function frameStats(a){
 let count=Array(10).fill(0),errors=[],mass=0,cost=0,power=0,bad=[],decks=0
 if(a){
 let seen=new Set([38])
 for(let i of seen)for(let j of [i-77,i+77,i%11?i-1:-1,i%11<10?i+1:-1,i%77>=11?i-11:-1,i%77<66?i+11:-1])if(a[j])seen.add(j)
 a.forEach((x,i)=>{
 if(!x)return
 decks=Math.max(decks,1+Math.floor(i/77));count[x]++;let p=blocks[x];mass+=p.mass;cost+=p.cost;power+=p.power
 if(!seen.has(i))bad.push(i)
 if(x===3&&a.slice(i-i%11,i).some(Boolean)){bad.push(i);if(!errors.includes('Odsłoń wylot silnika po lewej.'))errors.push('Odsłoń wylot silnika po lewej.')}
 })
 if(seen.size!==count.reduce((a,b)=>a+b))errors.push('Połącz czerwone sekcje z mostkiem bokiem lub pionowo między pokładami.')
 if(count[1]+count[2]<6)errors.push("Dodaj co najmniej 6 sekcji poszycia lub skrzydeł.")
 if(!count[3])errors.push('Dodaj silnik po lewej stronie.')
 if(count[4]>4||count[6]>6)errors.push('Limit 4 hangarów i 6 baterii.')
 if(bad.length)errors.push('Sprawdź pokład '+[...new Set(bad.map(j=>1+Math.floor(j/77)))].join(', ')+'.')
 cost+=Math.ceil(Math.max(0,count[1]+count[2]-30)/4)
 }
 return {count,errors,bad,decks,mass,cost,power,lift:24*count[3],fighters:2*count[4],hp:count[1]+14*count[7],shield:12*count[8],damage:6*count[6],evade:Math.min(count[2],8)}
}
export function sortie(s,dt){
 let n=s.fit.frame.fighters,e=s.enemy
 if(!n||!e||!s.systems[13].on||s.systems[13].hp<=0||s.systems[0].hp<15)return
 e.wingCD=(e.wingCD??2.5)-dt
 if(e.wingCD>0)return
 e.wingCD=6;e.wingAt=s.time
 let d=n*s.fit.escort*(s.build.wing===1?4:3)
 if(s.build.wing===2){if(!s.systems[2].on||s.systems[2].hp<=0)return;s.shield=Math.min(40+(s.ship===10?40:0)+s.fit.shield,s.shield+d);return}
 let hit=Math.min(e.shield,d*(s.build.wing===1?1:.5));e.shield-=hit;e.hp-=d-hit
 if(s.build.wing===0||!s.build.wing)e.sys[0]=Math.max(0,e.sys[0]-n*2)
}
