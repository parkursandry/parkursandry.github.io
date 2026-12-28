import assert from 'node:assert/strict';
import {surface,bindHorse,syncHorseLOD,chooseHorseLOD} from '../anatomy.mjs';
import * as T from '../vendor/three.module.min.js';
import {characters,chooseCharacter,character} from '../rider.mjs';
import * as midSource from '../assets/horse/mid.mjs';
import * as fullSource from '../assets/horse/full.mjs';
import * as lowSource from '../assets/horse/low.mjs';
import {foot,headMotion,jumpLeg,impulse} from '../stride.mjs';
import {readFileSync} from 'node:fs';
const report=JSON.parse(readFileSync(new URL('../assets/horse/audit.json',import.meta.url)));
const horse={name:'Luna',color:0x9b6244,mane:0x392215};
const build={muzzle:0x674634,barrel:1,head:1,length:1,legs:1,neck:1,white:.4,socks:[true,false,false,true]};
for(const detail of ['full','mid','low']){
  const geo=surface(horse,build,detail);
  const a=geo.attributes, n=a.position.count;
  assert.equal(geo.index.count/3,detail==='full'?report.repaired.triangles:report.lods[detail].triangles);
  assert.ok([...geo.index.array].every(i=>i<n));
  for(const name of ['position','normal','color','skinWeight','skinIndex','uv']){
    assert.equal(a[name].count,n);
    assert.ok(a[name].array.every(Number.isFinite));
  }
  assert.equal(geo.morphAttributes.position[0].count,n);
  for(let i=0;i<n;i++){
    const w=Array.from(a.skinWeight.array.slice(i*4,i*4+4));
    assert.ok(w.every(v=>v>=-1e-6&&v<=1+1e-6));
    assert.ok(Math.abs(w.reduce((a,b)=>a+b,0)-1)<1e-5);
    assert.ok(a.skinIndex.array.slice(i*4,i*4+4).every(v=>v<15));
  }
  geo.computeBoundingBox();
  assert.ok(geo.boundingBox.max.y>geo.boundingBox.min.y);
  console.log(detail,n,'vertices;',geo.index.count/3,'triangles; indices, attributes, weights and morph targets OK');
}
assert.ok(report.lods.low.eligible);
assert.ok(report.lods.low.triangles/report.source.triangles<.36);
for(let gait=1;gait<=3;gait++){
  for(const back of [false,true])for(const offset of [0,.5]){
    const f=p=>foot(p,gait,back,offset,1,1.8,1);
    for(let i=0;i<=1000;i++){
      const p=i/1000;assert.ok(f(p).every(Number.isFinite));
      assert.ok(f(p)[1]>=0);
      assert.ok(Number.isFinite(headMotion(p,gait)));
      assert.ok(Number.isFinite(impulse(p,gait)));
      assert.ok(jumpLeg(p,back,Boolean(offset)).every(Number.isFinite));
    }
    const a=f(0),b=f(1);assert.ok(a.every((v,i)=>Math.abs(v-b[i])<1e-8));
  }
}
console.log('12 gait combinations × 1001 phase samples; continuity, finite values and nonnegative hoof lift OK');

for(const [detail,data] of Object.entries({full:fullSource,mid:midSource,low:lowSource})){
  const coords=new Int16Array(Uint8Array.from(atob(data.points),c=>c.charCodeAt(0)).buffer);
  const faces=new Uint16Array(Uint8Array.from(atob(data.faces),c=>c.charCodeAt(0)).buffer);
  const edges=new Map();
  for(let i=0;i<faces.length;i+=3){
    const [a,b,c]=faces.slice(i,i+3);
    const u=[0,1,2].map(j=>coords[b*3+j]-coords[a*3+j]);
    const v=[0,1,2].map(j=>coords[c*3+j]-coords[a*3+j]);
    assert.ok([u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]].some(x=>x!==0));
    for(const [x,y] of [[a,b],[b,c],[c,a]]){
      const k=Math.min(x,y)+':'+Math.max(x,y);edges.set(k,(edges.get(k)||0)+1);
    }
  }
  assert.ok([...edges.values()].every(n=>n===2));
  console.log(detail,'quantized mesh: every triangle has area; every edge has two faces');
}
const sw=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
const precache=JSON.parse(sw.match(/const FILES=(\[[^;]+\])/)[1]);
assert.ok(precache.includes('./assets/horse/full.mjs')&&precache.includes('./assets/horse/low.mjs')&&precache.includes('./assets/horse/mid.mjs'));
for(const path of precache)if(path!=='./')readFileSync(new URL('../'+path,import.meta.url));
console.log(precache.length,'offline precache paths available');

assert.equal(chooseHorseLOD('auto',1,true),'mid');
assert.equal(chooseHorseLOD('auto',1,false),'full');
assert.equal(chooseHorseLOD('auto',.78,true,'mid'),'low');
assert.equal(chooseHorseLOD('auto',1.01,true,'low'),'low');
assert.equal(chooseHorseLOD('auto',1.06,true,'low'),'mid');
assert.equal(chooseHorseLOD('auto',1.20,true,'mid'),'mid');
assert.equal(chooseHorseLOD('auto',1.39,true,'mid'),'full');
assert.equal(chooseHorseLOD('balanced',2,false),'mid');
const body=new T.Bone(),neck=new T.Bone(),head=new T.Bone();
body.add(neck);neck.add(head);
const legs=Array.from({length:4},()=>{const hip=new T.Bone(),knee=new T.Bone(),hoof=new T.Bone();body.add(hip);hip.add(knee);knee.add(hoof);return {hip,knee,hoof}});
const model={body,neck,head,legs};bindHorse(model,horse,build);
const skeleton=model.skin.skeleton;model.skin.morphTargetInfluences[0]=.61;
for(const [q,detail] of [['balanced','mid'],['low','low'],['high','full']]){
 assert.equal(syncHorseLOD(model,q,1,true),true);
 assert.equal(model.meshDetail,detail);assert.equal(model.skin.skeleton,skeleton);
 assert.equal(model.skin.morphTargetInfluences[0],.61);
}
assert.equal(syncHorseLOD(model,'high',2,false),false);
assert.equal(characters.length,12);assert.equal(characters.filter(c=>c.male).length,6);
assert.equal(characters.filter(c=>!c.male).length,6);
assert.deepEqual(characters.slice(0,8).map(c=>c.name),['Sandra','Maja','Lena','Julia','Adam','Filip','Leon','Michał']);
globalThis.localStorage={setItem:(k,v)=>assert.equal(v,'9')};assert.ok(chooseCharacter(9));assert.equal(character.name,'Nadia');
console.log('LOD switching preserves skeleton and breathing; 12 avatars, old ID mapping intact');

const {plantedTarget,reachDrop,solveContact,forwardContact}=await import('../contact-ik.mjs');
let worst=0,dropBefore=0,dropAfter=0,samples=0;
for(const back of [false,true])for(const scale of [.88,1,1.055])for(let x=-.16;x<=.161;x+=.04)for(let z=-.55;z<=.551;z+=.025){
    const upper=(back?.60:.55)*scale,lower=(back?.58:.588)*scale;
    const down=1.185*scale-.077;
    const raw=forwardContact(solveContact(x,-down,z,upper,lower,back),upper,lower);
    const drop=Math.min(.14,reachDrop(x,-down,z,upper,lower));
    const corrected=forwardContact(solveContact(x,-down+drop,z,upper,lower,back),upper,lower);
    dropBefore+=Math.abs(raw.y+down);dropAfter+=Math.abs(corrected.y+down-drop);
    const error=Math.hypot(corrected.x-x,corrected.y+down-drop,corrected.z-z);
    worst=Math.max(worst,error);samples++;
    assert.ok(Number.isFinite(error));
    assert.ok(error<.08);
}
assert.ok(dropAfter<dropBefore*.15);
const planted=plantedTarget({x:1,z:2},{x:1.04,z:2.05},true);
assert.deepEqual(planted.point,{x:1,z:2});
assert.equal(plantedTarget(planted.anchor,{x:1.1,z:2},false).anchor,null);
assert.ok(Math.abs(plantedTarget({x:1,z:2},{x:1.7,z:2},true).point.x-1.45)<1e-9);
console.log('Contact IK:',samples,'targets; mean vertical error', (1000*dropBefore/samples).toFixed(2),'→',(1000*dropAfter/samples).toFixed(2),'mm; maximum residual', (1000*worst).toFixed(2),'mm');
// Confirm mathematical forward solution matches the actual Three.js bones.
for(const back of [false,true])for(const x of [-.14,0,.14])for(const z of [-.45,-.2,0,.2,.45]){
    const hip=new T.Bone(),knee=new T.Bone(),hoof=new T.Bone(),upper=.60,lower=.58;
    hip.add(knee);knee.add(hoof);knee.position.y=-upper;hoof.position.y=-lower;
    const goal=solveContact(x,-1.04,z,upper,lower,back),expected=forwardContact(goal,upper,lower);
    hip.rotation.set(goal.pitch,0,goal.roll,'ZXY');knee.rotation.x=goal.knee;
    const actual=hoof.getWorldPosition(new T.Vector3());
    assert.ok(actual.distanceTo(new T.Vector3(expected.x,expected.y,expected.z))<1e-8);
}
console.log('30 real Three.js three-bone IK transforms match analytic solution');
