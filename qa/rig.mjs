import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../vendor/three.module.min.js';
import {solveLeg,foot} from '../stride.mjs';
import {solveDistalLeg,solveLimb,pasternAngle,regionalShape} from '../rig.mjs';
import {surface,bindHorse} from '../anatomy.mjs';
const src=readFileSync(new URL('../game.mjs',import.meta.url),'utf8');
// Run the actual production function, not an independent copy. This catches
// renderer-only failures that the Ride simulations cannot catch.
const poseGroundLeg=Function('solveLeg','solveDistalLeg','pasternAngle',src.slice(src.indexOf('function poseGroundLeg('),src.indexOf('function animateGroundLeg('))+';return poseGroundLeg')(solveLeg,solveDistalLeg,pasternAngle);
const mk=()=>new T.Bone();
let n=0,error=0,clipped=0;
for(const back of [false,true])for(const scale of [.88,1,1.055]){
 const U=(back?.60:.55)*scale,L=(back?.58:.588)*scale,P=.135*scale;
 const hip=mk(),knee=mk(),fetlock=mk(),hoof=mk();
 hip.add(knee);knee.position.y=-U;knee.add(fetlock);fetlock.position.y=-L+P;fetlock.add(hoof);hoof.position.y=-P;
 const standing=(1.33-.145)*scale-.077;
 for(let gait=1;gait<=3;gait++)for(let i=0;i<240;i++){
    const [reach,lift,flex]=foot(i/240,gait,back,.04,1,0,scale);
    const down=Math.max(.35,standing-lift);
    const pose=solveDistalLeg(U,L,P,back,reach,down,pasternAngle(lift,flex,back));
    poseGroundLeg({hip,knee,fetlock,hoof,upper:U,lower:L,pastern:P,standing,back},reach,lift,0,flex);
    const actual=hoof.getWorldPosition(new T.Vector3());
    error=Math.max(error,Math.abs(actual.z-pose.reach),Math.abs(actual.y+pose.down));
    assert.ok(Math.abs(actual.z-pose.reach)<1e-10&&Math.abs(actual.y+pose.down)<1e-10);
    if(Math.hypot(pose.reach-reach,pose.down-down)>1e-5)clipped++;
    assert.ok([hip,knee,fetlock,hoof].every(b=>Number.isFinite(b.rotation.x)));n++;
 }
 // classic renderer path must also work
 poseGroundLeg({hip,knee,hoof,upper:U,lower:L,standing,back},0,0,0);
 assert.ok(Number.isFinite(hoof.rotation.x));
}
console.log(n,'actual renderer pose / Three.js world endpoint checks; max matrix error',error,'limited targets',clipped);
// Constant segment lengths over the entire rider range of motion.
let arms=0,legs=0,clamps=0;
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
for(const side of [-1,1])for(let i=0;i<=100;i++)for(const width of [.93,1,1.15]){
 const lean=i/100*.65;
 const S=[side*.188,.57,-.013],H=[side*(.205+.049*lean),.31+.085*lean,-.31-.148*lean],E=[side*.216,.34+.086*lean,.011-.068*lean];
 const a=solveLimb(S,H,E,.27,.31);
 assert.ok(Math.abs(distance(S,a.joint)-.27)<1e-10&&Math.abs(distance(a.joint,a.end)-.31)<1e-10);
 if(a.clamped)clamps++;
 else assert.ok(distance(a.end,H)<1e-10);arms++;
 const hip=[side*.124,.49+.121*Math.cos(lean),.03-.121*Math.sin(lean)],ankle=[side*.447*width,-.022,.094],guide=[side*.421*width,.315+.058*lean,-.155-.073*lean];
 const leg=solveLimb(hip,ankle,guide,.425,.42);
 assert.ok(Math.abs(distance(hip,leg.joint)-.425)<1e-10&&Math.abs(distance(leg.joint,leg.end)-.42)<1e-10);
 assert.ok(distance(leg.end,ankle)<1e-8);legs++;
}
console.log(arms,'arm and',legs,'leg length checks; arm targets clamped',clamps);
// Verify actual 14,902-vertex skin for three silhouettes and the 19-bone rig.
const builds=Function(src.slice(src.indexOf('const horseBuilds ='),src.indexOf('function horseLoft('))+';return horseBuilds')();
const shapes=['Luna','Figa','Iskra'];let vertices=0;
for(const [i,name] of shapes.entries()){
 const b=builds[[0,5,4][i]], horse={name,color:0x9b4726,mane:0x241914};
 const geo=surface(horse,b),w=geo.attributes.skinWeight,j=geo.attributes.skinIndex;
 assert.equal(geo.attributes.position.count,14902);
 for(let k=0;k<w.count;k++){const a=[w.getX(k),w.getY(k),w.getZ(k),w.getW(k)],ids=[j.getX(k),j.getY(k),j.getZ(k),j.getW(k)];
    assert.ok(Math.abs(a.reduce((n,x)=>n+x,0)-1)<1e-6&&a.every(x=>x>=0));
    assert.ok(ids.every(id=>id>=0&&id<19));vertices++}
 const root=new T.Group(),body=mk(),neck=mk(),head=mk();root.add(body);body.add(neck);neck.add(head);
 neck.position.set(0,.1,-.61*b.length);head.position.set(0,.74*b.neck,-.56);head.rotation.x=-.67;head.scale.setScalar(b.head);
 const legs=[];for(const back of [false,true])for(const side of [-1,1]){
    const hip=mk(),knee=mk(),fetlock=mk(),hoof=mk(),upper=(back?.60:.55)*b.legs,lower=(back?.58:.588)*b.legs,pastern=.135*b.legs;
    hip.position.set(side*.231*b.barrel,-.145*b.legs,(back?.655:-.628)*b.length);body.add(hip);hip.add(knee);knee.add(fetlock);fetlock.add(hoof);knee.position.y=-upper;fetlock.position.y=-lower+pastern;hoof.position.y=-pastern;
    legs.push({hip,knee,fetlock,hoof,upper,lower,pastern,standing:(1.33-.145)*b.legs-.077,back})
 }
 const model={body,neck,head,legs};bindHorse(model,horse,b);
 assert.equal(model.skin.skeleton.bones.length,19);
 for(const leg of legs)poseGroundLeg(leg,.1,.05,0);
 root.updateMatrixWorld(true);model.skin.skeleton.update();
 let max=0;for(let k=0;k<geo.attributes.position.count;k+=11){
    const pos=new T.Vector3().fromBufferAttribute(geo.attributes.position,k);model.skin.applyBoneTransform(k,pos);
    assert.ok([pos.x,pos.y,pos.z].every(Number.isFinite));max=Math.max(max,pos.length());
 }
 assert.ok(max<3);
 model.skin.skeleton.dispose();
}
assert.notDeepEqual(regionalShape('Figa',.3,0,-.4),regionalShape('Iskra',.3,0,-.4));
console.log(vertices,'normalized skin vertices, 3 silhouettes, skeleton matrices and deformation OK');
