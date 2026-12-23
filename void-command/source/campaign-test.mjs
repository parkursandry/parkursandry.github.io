import {start,step,travel,idx,maxHull,escort,energy} from './sim.ts'
import {chapter,trade,quote,claim,assignments} from './campaign.ts'
import {install,presets} from './shipyard.ts'
import assert from 'node:assert/strict'
function test(seed,d){
 let s=start(8,0,d,seed),u=s.stock
 let b=presets(8,3);b.power[8]=false;b.power[11]=true
 assert(install(s,b,true));assert(energy(s)>=0)
 for(let sector=0;sector<20;sector++)for(let i of [15,16]){
 let f=idx(s)
 for(let [j,n] of [[1,6],[0,5],[4,2],[2,2]]){
 while(!s.enemy&&u[j]<n&&s.money>=quote(s,j))trade(s,j,1)
 }
 if(s.money>=150&&s.fleet.length<5){s.money-=150;s.fleet.push(escort(s.fleet.length+1))}
 if(s.hull<maxHull(s)-15&&u[2]>=2){s.hull=Math.min(maxHull(s),s.hull+25);u[2]-=2}
 for(let k of [3,6,0,1])if(u[5]>s.level[k]&&s.level[k]<10){u[5]-=++s.level[k];if(k===0)s.hull+=10}
 s.weapon=3;s.fleet.forEach((f,j)=>{if(f.hp<30&&s.money>=25){f.hp=60;s.money-=25}f.order=j<2?1:0})
 travel(s,sector*16+i)
 if(s.choice==='port')s.choice=''
 if(s.choice==='chapter')chapter(s,0)
 for(let k=0;k<2000&&s.enemy&&!s.end;k++){
 if(s.choice==='peace')s.choice=''
 step(s,.05)
 }
 if(s.choice==='final'){assert.equal(s.chapters.length,10);assert(s.signals>=3);return 1}
 if(s.enemy||s.end||idx(s)===f)return 0
 for(let k=0;k<350;k++)step(s,.05)
 }
 return 0
}
let stats=[]
for(let d=0;d<5;d++)stats.push(Array.from({length:20},(_,i)=>test(i+1,d)).reduce((a,b)=>a+b,0))
console.log('Campaigns reaching final decision out of 20 per level',stats)
assert(stats[0]>0)
