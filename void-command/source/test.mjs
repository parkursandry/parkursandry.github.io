import {start,step,travel,path,idx} from './sim.ts'
import assert from 'node:assert/strict'
let stats=[0,0,0,0,0],stalls=0
for(let i=0;i<1000;i++){
 let s=start(i%12,3,i%5,i+1)
 for(let j=0;j<2400&&!s.end;j++){
 if(s.choice==='peace')s.choice=''
 step(s,.1)
 }
 if(!s.end)stalls++
 if(s.hull>0&&s.end)stats[s.d]++
 assert(Number.isFinite(s.hull))
}
console.log({stats,stalls});assert(!stalls)
let s=start()
for(let i=0;i<17;i++)for(let j=0;j<17;j++)assert.equal(path(s,i,j).at(-1),j)
for(let i=0;i<20;i++){s.stock[0]=100;travel(s,i*16+15);assert.equal(idx(s),i*16+15);s.enemy=null;s.choice='';if(i<19){travel(s,i*16+16);s.choice=""}}
for(let m=0;m<8;m++)for(let ship=0;ship<12;ship++){
 let a=start(ship,m,1,132),b=JSON.parse(JSON.stringify(a))
 for(let i=0;i<200;i++){step(a,.05);step(b,.05)}
 assert.deepEqual(a,b);assert.equal(a.galaxy.length,320)
}
let z=start();z.systems[1].fire=1;z.systems[1].vent=true;z.systems[1].hp=50
for(let i=0;i<60;i++)step(z,.05)
assert.equal(z.systems[1].fire,0)
z.systems[1].vent=false
for(let i=0;i<400;i++)step(z,.05)
assert.equal(z.systems[1].hp,100)
console.log('96 round trips, crew, damage, routes OK')
