import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import * as T from '../vendor/three.module.min.js';
import {surface} from '../anatomy.mjs';
import {tackGeometry,makeTack,syncTackLOD} from '../tack.mjs';
const audit=JSON.parse(readFileSync(new URL('../assets/tack/audit.json',import.meta.url)));
const code=readFileSync(new URL('../game.mjs',import.meta.url),'utf8');
const builds=vm.runInNewContext(code.match(/const horseBuilds = (\[[\s\S]*?\n\]);/)[1]);
const names=['Luna','Kasztan','Orion','Atlas','Nela','Figa','Iskra','Hektor','Perła','Rubin'];
const variants=[
 {barrel:.965,neck:1.04,legs:1.015,length:.97},
 {barrel:1.075,neck:1.06,legs:1.045,length:1.07},
 {barrel:.99,neck:1.01,legs:1.035,length:1.015},
 {barrel:.975,neck:1.075,legs:1.04,length:1.03}
];
const styles=[{leather:0x292a2b,edge:0x57524c,seat:.37,flap:.35},{leather:0x713b27,edge:0xb2734a,seat:.43,flap:.41},{leather:0xa06037,edge:0xe7ae71,seat:.43,flap:.45}];
const cloth={fill:0x849e8b,edge:0xd7e6cb};
for(const [detail,roles] of [['full',audit.parts],['low',audit.low_parts]])for(const [role,st] of Object.entries(roles)){
 const g=tackGeometry(role,detail),p=g.attributes.position.array,idx=g.index.array;
 assert.equal(g.attributes.position.count,st.vertices);
 assert.equal(idx.length/3,st.triangles);
 assert.ok(g.attributes.normal.array.every(Number.isFinite));
 assert.ok(g.attributes.color.array.every(Number.isFinite));
 assert.ok(idx.every(i=>i<st.vertices));
 const edges=new Map();
 for(let i=0;i<idx.length;i+=3){
  const [a,b,c]=idx.slice(i,i+3),u=new T.Vector3().fromArray(p,b*3).sub(new T.Vector3().fromArray(p,a*3)),v=new T.Vector3().fromArray(p,c*3).sub(new T.Vector3().fromArray(p,a*3));
  assert.ok(u.cross(v).lengthSq()>1e-14,role+' degenerate after quantization');
  for(const [x,y] of [[a,b],[b,c],[c,a]]){const k=Math.min(x,y)+':'+Math.max(x,y);edges.set(k,(edges.get(k)||0)+1)}
 }
 assert.ok([...edges.values()].every(n=>n===2));
}
assert.ok(audit.triangles<9000);assert.ok(audit.low_triangles<4500);
let samples=0,penetrations=0,deepest=0,min=Infinity,lowSamples=0,lowPen=0,lowMin=Infinity;
const ray=new T.Raycaster(),pad=tackGeometry('pad').attributes.position;
for(let i=0;i<names.length;i++){
 const build={...builds[[0,1,2,3,4,5,4,3,0,2][i]],...(variants[i-6]||{})};
 const horse={name:names[i],color:0x79482d,mane:0x33231a};
 const skin=new T.Mesh(surface(horse,build,'mid'),new T.MeshBasicMaterial({side:T.DoubleSide}));
 const proxy=new T.Mesh(tackGeometry('pad','low'),new T.MeshBasicMaterial({side:T.DoubleSide}));proxy.scale.set(build.barrel,1,build.length);proxy.updateMatrixWorld(true);
 for(const saddle of styles){
   const b=new T.Group(),t=makeTack(b,build,saddle,cloth);
   assert.equal(t.children.length,8);assert.ok(t.children.every(m=>m.isMesh&&m.material.vertexColors));
   assert.equal(t.scale.x,build.barrel);
   assert.equal(t.scale.z,build.length);
   const model={fittedTack:t,meshDetail:'low'},previous=t.children.map(m=>m.material);assert.ok(syncTackLOD(model));assert.equal(t.userData.detail,'low');assert.ok(t.children.every((m,j)=>m.material===previous[j]));model.meshDetail='full';assert.ok(syncTackLOD(model));
 }
 // Outer layer of pad, same exact width and length transform as in game's horse model.
 for(let k=pad.count/2;k<pad.count;k+=5){
   const p=new T.Vector3().fromBufferAttribute(pad,k);p.x*=build.barrel;p.z*=build.length;
   const o=new T.Vector3(0,0,p.z),d=p.clone().sub(o);const target=d.length();
   ray.set(o,d.normalize());const hit=ray.intersectObject(skin,false)[0];
   assert.ok(hit,'cross section ray missing');
   const gap=target-hit.distance;samples++;min=Math.min(min,gap);if(gap<0){penetrations++;deepest=Math.max(deepest,-gap)}
   const j=k-pad.count/2,row=Math.floor(j/23),col=j%23;
   if(row>1&&row<21&&col>1&&col<21){const low=ray.intersectObject(proxy,false).at(-1);assert.ok(low,'low pad interior ray missing');const delta=low.distance-hit.distance;lowSamples++;lowMin=Math.min(lowMin,delta);if(delta<0)lowPen++;}
 }
}
console.log('Tack:',audit.triangles,'full and',audit.low_triangles,'low triangles, 8 closed components; 30 horse/style combinations; neutral pad outer surface:',samples,'ray samples,',penetrations,'intersections; minimum clearance',(min*1000).toFixed(1),'mm, deepest',(deepest*1000).toFixed(1),'mm');
assert.ok(deepest<.012,'outer pad penetration too deep');
assert.ok(penetrations/samples<.05,'too many outer pad intersections');

console.log('Mobile pad: ',lowSamples,'interior ray samples,',lowPen,'intersections, minimum clearance',(1000*lowMin).toFixed(1),'mm');assert.equal(lowPen,0);
