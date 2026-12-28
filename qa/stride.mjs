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
import {readFileSync} from 'node:fs';
import {jumpLeg} from '../stride.mjs';
const src=readFileSync(new URL('../game.mjs',import.meta.url),'utf8');
const timing=Function(src.slice(src.indexOf('function legFootfalls'),src.indexOf('function jumpShape'))+';return legFootfalls')();
for(const gait of [1,2,3]){
 const suspension=[];
 for(const lead of [-1,1]){
    let air=0;
    const contacts=timing(gait,lead);
    for(let i=0;i<1000;i++){
        const legs=contacts.map((c,k)=>foot((1+i/1000-c)%1,gait,k>=2,c,1,0,1));
        if(legs.every(l=>l[1]>1e-8))air++;
    }
    assert.equal(air>0,gait!==1);
    suspension.push(air);
 }
 assert.equal(suspension[0],suspension[1]);
 console.log('gait',gait,'air per 1000',suspension);
}
for(const back of [false,true])for(const lead of [false,true]){
 let prev=jumpLeg(0,back,lead);
 for(let i=1;i<=240;i++){
    const pose=jumpLeg(i/240,back,lead);
    assert.ok(pose.every((v,k)=>Math.abs(v-prev[k])<.055));
    prev=pose;
 }
 assert.ok(prev.every(v=>Math.abs(v)<1e-8));
}
console.log('960 jump samples OK');
import {impulse} from '../stride.mjs';
for(const gait of [1,2,3]){
 const values=Array.from({length:1001},(_,i)=>impulse(i/1000,gait));
 assert.ok(Math.max(...values.map(Math.abs))>.99&&Math.min(...values)<-.2&&Math.max(...values)>.2);
 assert.ok(Math.abs(values[0]-values.at(-1))<1e-8);
 assert.ok(values.every((v,i)=>!i||Math.abs(v-values[i-1])<.08));
}
console.log('Three IMU pulse loops OK');

// Verify contact-target travel against displacement at low speed and while
// backing, before terrain transforms and reach constraints.
import {visualTravel,solveLeg} from '../stride.mjs';
let cases=0,unclipped=0,oldError=0,newError=0;
for(const [gait,speed,backing] of [[1,.7,false],[1,1.8,false],[2,1.5,false],[2,3.7,false],[1,0,true]]){
 for(const back of [false,true])for(const size of [.86,1,1.15]){
    const travel=visualTravel(gait,speed,3.45,backing);
    const strength=backing?.65:Math.min(1,speed/(gait===1?1.4:3));
    const phase=.1,delta=.1;
    const old=(foot(phase+delta,gait,back,.04,strength,0,size)[0]-foot(phase,gait,back,.04,strength,0,size)[0])*size;
    const improved=(foot(phase+delta,gait,back,.04,strength,travel.stride,size,travel.weight)[0]-foot(phase,gait,back,.04,strength,travel.stride,size,travel.weight)[0])*size;
    const expected=travel.stride*delta;
    oldError+=Math.abs(expected-old);newError+=Math.abs(expected-improved);
    // The existing anatomical reach cap can still limit the target.
    const stance=gait===1?(back?.60:.62):(back?.405:.415);
    const capped=Math.min(expected,.525*2*size/stance*delta);
    assert.ok(Math.abs(capped-improved)<1e-10);
    if(Math.abs(expected-capped)<1e-10)unclipped++;
    cases++;
 }
}
assert.equal(visualTravel(0,0,0).weight,0);
assert.equal(visualTravel(1,.25,0).weight,0);
let ik=0,oldMax=0,newMax=0;
for(const back of [false,true])for(const scale of [.85,1,1.1]){
 const U=(back?.60:.55)*scale,L=(back?.58:.588)*scale;
 for(let down=.4;down<U+L-.01;down+=.025)for(let reach=-.8;reach<=.8;reach+=.05){
    const p=solveLeg(U,L,back,reach,down);
    const y=U*Math.cos(p.hip)+L*Math.cos(p.hip+p.knee);
    const z=-U*Math.sin(p.hip)-L*Math.sin(p.hip+p.knee);
    assert.ok(Math.abs(y-down)<1e-10);
    assert.ok(Math.abs(z-p.reach)<1e-10);
    const oldY=down*Math.min(1,(U+L-.002)/Math.hypot(reach,down));
    oldMax=Math.max(oldMax,Math.abs(down-oldY));
    newMax=Math.max(newMax,Math.abs(down-y));ik++;
 }
}
assert.ok(newError<oldError);
console.log(cases,'straight stance target checks,',unclipped,'unclipped; aggregate slide error before/after:',oldError.toFixed(5),newError.toFixed(5),'m');
console.log(ik,'two-bone IK checks, max vertical target error before/after:',oldMax.toFixed(5),newMax.toFixed(5),'m');
