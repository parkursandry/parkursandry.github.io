import assert from 'node:assert/strict';
import {foot,headMotion} from '../stride.mjs';
let n=0;
for(const gait of [1,2,3])for(const back of [false,true])for(const contact of [.04,.24,.39])for(const size of [.86,1,1.15]){
 const sample=t=>foot(t,gait,back,contact,1,0,size);
 assert.ok(sample(0).every((v,k)=>Math.abs(v-sample(1)[k])<1e-10));
 let prev=sample(0);
 for(let i=1;i<=240;i++){
    const cur=sample(i/240);
    assert.ok(cur.every(Number.isFinite));
    assert.ok(cur[1]>=0&&cur[1]<.35);
    assert.ok(cur.every((v,k)=>Math.abs(v-prev[k])<.05));
    assert.ok(Math.abs(headMotion(i/240,gait))<.1);
    prev=cur;n++;
 }
 for(let i=0;i<24;i++)assert.ok(foot(i/24,gait,back,contact,0,0,size).every(v=>v===0));
}
console.log(n,'gait samples OK');
