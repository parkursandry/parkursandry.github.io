import * as T from './vendor/three.module.min.js';

// Tapered locks with the pivot at the root, so wind moves the tips first.
function lockGeometry(){
  const p=[], indices=[], colors=[];
  for(let j=0;j<=16;j++){
    const t=j/16, r=Math.pow(1-t,.66)*(.65+.4*Math.sin(Math.PI*t));
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8, k=.84+.11*Math.cos(5*a)+.05*Math.cos(7*a);
      p.push(.055*Math.sin(Math.PI*t)+.042*r*Math.cos(a),-t,.08*t*t+.052*r*Math.sin(a));
      colors.push(k,k,k);
      const n=j*16+i,m=j*16+(i+1)%16;
      if(j<16)indices.push(n,m,n+16,m,m+16,n+16);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);geo.computeVertexNormals();return geo;
}
const locks=lockGeometry(), hairMaterials=new Map();
export function mane(neck,color,build,long){
  const count=long?18:14;
  for(let i=0;i<count;i++){
    const t=i/(count-1), key=color+'/'+(i%4);
    if(!hairMaterials.has(key)){
      const tint=new T.Color(color).lerp(new T.Color(0xdac597),[.012,.045,0,.026][i%4]);
      hairMaterials.set(key,new T.MeshStandardMaterial({color:tint,vertexColors:true,roughness:.69}));
    }
    const strand=new T.Mesh(locks,hairMaterials.get(key));
    strand.position.set(.042+.084*Math.sin(Math.PI*t*.83),(.832-.35*t-.18*t*t)*build.neck,-.49+.71*t);
    strand.scale.set(1,(long?.39:.287)*(.88+.13*Math.sin(i*2.7)),1.18);
    strand.rotation.set(-.04-.095*t,0,.34+.24*t);
    strand.rest=strand.rotation.z;
    neck.add(strand);neck.locks.push(strand);
  }
}

// A single transparent plane for the body, plus small contact patches at the feet.
const pad=document.createElement('canvas');pad.width=pad.height=128;
const ctx=pad.getContext('2d'), gradient=ctx.createRadialGradient(64,64,0,64,64,64);
for(const [r,a] of [[0,1],[.35,.76],[.7,.26],[1,0]])gradient.addColorStop(r,'rgba(255,255,255,'+a+')');
ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);
const mask=new T.CanvasTexture(pad), plane=new T.PlaneGeometry();
export function contact(parent){
  const root=new T.Group();parent.add(root);
  for(let i=0;i<5;i++){
    const mesh=new T.Mesh(plane,new T.MeshBasicMaterial({map:mask,color:0x261913,transparent:true,depthWrite:false,toneMapped:false}));
    mesh.rotation.x=-Math.PI/2;root.add(mesh);
  }
  return root;
}
const pt=new T.Vector3(),normal=new T.Vector3(),up=new T.Vector3(0,1,0);
export function ground(root,model,height,surface,subdued=false){
  const size=model.root.scale.x, {x,z}=model.root.position;
  const y=surface?surface(x,z):0;
  root.position.set(x,y+.012,z);
  if(surface){
    normal.set(surface(x-.5,z)-surface(x+.5,z),1,surface(x,z-.5)-surface(x,z+.5)).normalize();
    root.quaternion.setFromUnitVectors(up,normal);
  }else root.quaternion.identity();
  const body=root.children[0], spread=size*(1+.25*height);
  body.rotation.order='YXZ';body.rotation.y=model.root.rotation.y;
  body.scale.set(1.86*spread,3.8*spread,1);
  body.material.opacity=(subdued?.23:.48)/(1+height*1.6);
  model.root.updateMatrixWorld(true);
  for(let i=0;i<4;i++){
    const foot=root.children[i+1];
    pt.set(0,-.077,-.025).applyMatrix4(model.legs[i].hoof.matrixWorld);
    root.worldToLocal(pt);
    foot.visible=pt.y<.34;
    if(!foot.visible)continue;
    foot.position.set(pt.x,.002,pt.z);
    foot.scale.set(.44*size,.44*size,1);
    foot.material.opacity=.64*Math.max(0,1-Math.max(0,pt.y)/.34);
  }
}

// All jump bases share one draw call. Use a separate geometry so course
// cleanup never disposes the shared hoof texture.
const bases=new T.PlaneGeometry(), baseMat=new T.MeshBasicMaterial({
  transparent:true,depthWrite:false,color:0x40260e,map:mask,opacity:.37
});
export function fenceShade(track,obstacles,specFor){
  const list=obstacles.filter(o=>!o.natural);
  if(!list.length)return;
  const patches=new T.InstancedMesh(bases,baseMat,list.length*3);
  const pivot=new T.Object3D(), stamp=new T.Object3D();
  pivot.add(stamp);stamp.rotation.x=-Math.PI/2;
  let index=0;
  for(const ob of list){
    const {width,depth}=specFor(ob);
    pivot.position.set(ob.x,.009,ob.z);pivot.rotation.y=-ob.a;
    for(const side of [-1,0,1]){
      stamp.position.x=side*width*.5;
      stamp.scale.set(side?1.32:width*1.52,(depth||0)+(side?1.65:1.04),1);
      pivot.updateMatrixWorld(true);
      patches.setMatrixAt(index++,stamp.matrixWorld);
    }
  }
  track.add(patches);
}
