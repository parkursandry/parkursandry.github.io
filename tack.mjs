import * as T from './vendor/three.module.min.js';
import {parts} from './assets/tack/fit.mjs';
import {parts as lowParts} from './assets/tack/fit-low.mjs';
const geometry=new Map(),materials=new Map();
const unpack=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
export function tackGeometry(role,detail='full'){
 const key=detail+':'+role;
 if(geometry.has(key))return geometry.get(key);
 const data=(detail==='low'?lowParts:parts)[role],p=unpack(data.p),f=unpack(data.f),a=unpack(data.c);
 const pv=new DataView(p.buffer),fv=new DataView(f.buffer);
 const xyz=new Float32Array(p.length/2),ind=new Uint16Array(f.length/2),rgb=new Float32Array(a.length*3);
 for(let i=0;i<xyz.length;i++)xyz[i]=pv.getInt16(i*2,true)/10000;
 for(let i=0;i<ind.length;i++)ind[i]=fv.getUint16(i*2,true);
 for(let i=0;i<a.length;i++)rgb.fill(a[i]/255,i*3,i*3+3);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(xyz,3));g.setAttribute('color',new T.BufferAttribute(rgb,3));g.setIndex(new T.BufferAttribute(ind,1));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();geometry.set(key,g);return g;
}
function material(role,color){
 const key=role+':'+color;
 if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color,vertexColors:true,
   roughness:role==='metal'?.32:role==='pad'||role==='binding'||role==='tread'?.82:.50,
   metalness:role==='metal'?.83:0}));
 return materials.get(key);
}
// The saddle is fitted to the same neutral base skin used for the ten horses.
// Each horse's barrel and trunk length transform the equipment consistently.
export function makeTack(body,build,saddle,cloth){
 const root=new T.Group();root.name='Parkur fitted English tack';root.userData.detail='full';root.scale.set(build.barrel,1,build.length);body.add(root);
 const palette={pad:cloth.fill,binding:cloth.edge,seat:saddle.leather,flaps:saddle.leather,girth:saddle.leather,metal:0xb8bfc1,tread:0x363b3e,straps:saddle.edge};
 for(const [role,color] of Object.entries(palette)){
   const m=new T.Mesh(tackGeometry(role),material(role,color));m.name=role;m.castShadow=m.receiveShadow=true;
   // The three existing saddle IDs retain individual seat depth and flap length.
   if(role==='seat')m.scale.z=1+(saddle.seat/.37-1)*.65;
   if(role==='flaps'){const f=1+(saddle.flap/.35-1)*.56;m.scale.y=f;m.position.y=.30*(1-f)}
   root.add(m);
 }
 return root;
}

export function syncTackLOD(model){
 const root=model?.fittedTack;if(!root)return false;
 const next=model.meshDetail==='full'?'full':'low';
 if(root.userData.detail===next)return false;
 for(const m of root.children)m.geometry=tackGeometry(m.name,next);
 root.userData.detail=next;return true;
}
