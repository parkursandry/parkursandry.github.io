import {makeTack,syncTackLOD} from './tack.mjs';
import {riderFace,ridingHat,character,coatShape} from './rider.mjs';
import {foot,headMotion,jumpLeg,impulse,stanceDuration} from './stride.mjs';
import {plantedTarget,reachDrop,solveContact} from './contact-ik.mjs';
import {sand as sandFinish,photo as terrainPhoto} from './materials.mjs';
import {woodland,soil,verges,perimeter,fenceDetails,ridge} from './landscape.mjs';
import {bindHorse,syncHorseLOD,mane,tailHair,timber} from './anatomy.mjs';
import {contact,fenceShade,ground as shadeGround} from './finish.mjs';
import {eventCard,pacer,yard} from './series.mjs';
import {archive,sample,routeKey,trackCoach} from './academy.mjs';
import { onlineName, beginRank, endRank } from './rank.mjs';
import * as valley from './cross-country.mjs';
import { trailGates, trailPath, meadowLoop, makeWoodland, hitsTrunk } from './woodland.mjs';

import {venues,venue,horizon} from './venues.mjs';
import * as Three from './vendor/three.module.min.js';
import {batch,sky,quality,padInput,railPose,breeds,generate,readLayout,feedback,rivals} from './riding.mjs';
const classic=new URLSearchParams(location.search).has('classic');
const diagnostics=new URLSearchParams(location.search).has('diagnostics');
const T = classic ? (() => {
// Small WebGL renderer used when the Three.js package is unavailable at build time.
const DoubleSide = 2, SRGBColorSpace = 'srgb', RepeatWrapping = 1000, PCFShadowMap = 1, ACESFilmicToneMapping = 4;
class Vector3 {
  constructor(x=0,y=0,z=0) { this.set(x,y,z); }
  set(x,y,z) { Object.assign(this,{x,y,z}); return this; }
  clone() { return new Vector3(this.x,this.y,this.z); }
  sub(v) { return this.set(this.x-v.x,this.y-v.y,this.z-v.z); }
  lerp(v,t) { return this.set(this.x+(v.x-this.x)*t,this.y+(v.y-this.y)*t,this.z+(v.z-this.z)*t); }
  length() { return Math.hypot(this.x,this.y,this.z); }
  normalize() { const n=this.length() || 1; return this.set(this.x/n,this.y/n,this.z/n); }
  cross(v) { return new Vector3(this.y*v.z-this.z*v.y,this.z*v.x-this.x*v.z,this.x*v.y-this.y*v.x); }
  dot(v) { return this.x*v.x+this.y*v.y+this.z*v.z; }
}
class Quaternion {
  constructor() { this.x=0; this.y=0; this.z=0; this.w=1; }
  setFromUnitVectors(a,b) {
    let c = a.cross(b), w = a.dot(b)+1;
    if (w < 1e-6) { c = new Vector3(1,0,0); w = 0; }
    const n=Math.hypot(c.x,c.y,c.z,w)||1;
    Object.assign(this,{x:c.x/n,y:c.y/n,z:c.z/n,w:w/n});
  }
}
class Object3D {
  constructor() { this.position=new Vector3(); this.rotation=new Vector3(); this.scale=new Vector3(1,1,1); this.quaternion=new Quaternion(); this.children=[]; this.visible=true; }
  add(node) { this.children.push(node); }
  remove(node) { const i=this.children.indexOf(node); if(i>=0)this.children.splice(i,1); }
  clear() { this.children.length=0; }
  traverse(cb) { cb(this); this.children.forEach(child=>child.traverse(cb)); }
}
class Group extends Object3D {}
class Scene extends Group {}
class Color {
  constructor(color) { this.rgb=[(color>>16&255)/255,(color>>8&255)/255,(color&255)/255]; }
}
class Fog {
  constructor(color,near,far) { Object.assign(this,{color:new Color(color),near,far}); }
}
class HemisphereLight extends Object3D {}
class DirectionalLight extends Object3D {
  constructor() { super(); this.shadow={camera:{},mapSize:new Vector3()}; }
}
class PerspectiveCamera extends Object3D {
  constructor(fov,aspect,near,far) { super(); Object.assign(this,{fov,aspect,near,far,target:new Vector3()}); }
  updateProjectionMatrix() {}
  lookAt(v,y,z) { this.target=typeof v==='number'?new Vector3(v,y,z):v.clone(); }
}
class MeshStandardMaterial {
  constructor(options) { Object.assign(this,options); this.rgb=new Color(options.color??0xffffff).rgb; }
  dispose() {}
}
class MeshBasicMaterial extends MeshStandardMaterial {
  constructor(options) { super(options); this.unlit=true; }
}
class CanvasTexture {
  constructor(canvas) { this.canvas=canvas; this.repeat=new Vector3(1,1,1); }
  dispose() { if(this.handle && this.gl)this.gl.deleteTexture(this.handle); }
}
class Mesh extends Object3D {
  constructor(geometry,material) { super(); Object.assign(this,{geometry,material}); }
}
class Geometry {
  constructor(type) { this.type=type; this.data=[]; }
  triangle(points,normals,uv=[[0,0],[1,0],[1,1]]) {
    points.forEach((v,i)=>this.data.push(...v,...normals[i],...uv[i]));
  }
  quad(a,b,c,d,normal) {
    this.triangle([a,b,c],[normal,normal,normal]);
    this.triangle([a,c,d],[normal,normal,normal],[[0,0],[1,1],[0,1]]);
  }
  dispose() { if(this.buffer && this.gl)this.gl.deleteBuffer(this.buffer); }
}
class Float32BufferAttribute {
  constructor(array,itemSize) { this.array=new Float32Array(array); this.itemSize=itemSize; }
}
class BufferGeometry extends Geometry {
  constructor() { super('BufferGeometry'); this.attributes={}; }
  setAttribute(name,attribute) {
    this.attributes[name]=attribute;
    const {position,normal,uv}=this.attributes;
    if(position && normal && uv) {
      this.data=[];
      for(let p=0,t=0;p<position.array.length;p+=3,t+=2) {
        this.data.push(position.array[p],position.array[p+1],position.array[p+2],
          normal.array[p],normal.array[p+1],normal.array[p+2],uv.array[t],uv.array[t+1]);
      }
    }
    return this;
  }
}
class PlaneGeometry extends Geometry {
  constructor(w=1,h=1) {
    super('PlaneGeometry');
    this.quad([-w/2,-h/2,0],[w/2,-h/2,0],[w/2,h/2,0],[-w/2,h/2,0],[0,0,1]);
  }
}
class BoxGeometry extends Geometry {
  constructor() {
    super('BoxGeometry');
    const a=-0.5,b=0.5;
    this.quad([a,a,b],[b,a,b],[b,b,b],[a,b,b],[0,0,1]);
    this.quad([b,a,a],[a,a,a],[a,b,a],[b,b,a],[0,0,-1]);
    this.quad([b,a,b],[b,a,a],[b,b,a],[b,b,b],[1,0,0]);
    this.quad([a,a,a],[a,a,b],[a,b,b],[a,b,a],[-1,0,0]);
    this.quad([a,b,b],[b,b,b],[b,b,a],[a,b,a],[0,1,0]);
    this.quad([a,a,a],[b,a,a],[b,a,b],[a,a,b],[0,-1,0]);
  }
}
class SphereGeometry extends Geometry {
  constructor(radius=1,cols=16,rows=11) {
    super('SphereGeometry');
    function point(i,j) {
      const theta=2*Math.PI*i/cols, phi=Math.PI*j/rows;
      return [Math.sin(phi)*Math.cos(theta),Math.cos(phi),Math.sin(phi)*Math.sin(theta)];
    }
    for(let i=0;i<cols;i++) for(let j=0;j<rows;j++) {
      const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1);
      for(const tri of [[a,b,c],[a,c,d]]) this.triangle(tri.map(p=>p.map(x=>x*radius)),tri);
    }
  }
}
class CylinderGeometry extends Geometry {
  constructor(top=1,bottom=1,h=1,n=12) {
    super('CylinderGeometry');
    for(let i=0;i<n;i++) {
      const a=2*Math.PI*i/n,b=2*Math.PI*(i+1)/n;
      const u=[Math.cos(a),0,Math.sin(a)],v=[Math.cos(b),0,Math.sin(b)];
      const p=[u[0]*bottom,-h/2,u[2]*bottom],q=[v[0]*bottom,-h/2,v[2]*bottom];
      const r=[v[0]*top,h/2,v[2]*top],s=[u[0]*top,h/2,u[2]*top];
      this.triangle([p,q,r],[u,v,v]); this.triangle([p,r,s],[u,v,u]);
      this.triangle([[0,h/2,0],s,r],[[0,1,0],[0,1,0],[0,1,0]]);
      this.triangle([[0,-h/2,0],p,q],[[0,-1,0],[0,-1,0],[0,-1,0]]);
    }
  }
}
const identity=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
function times(a,b) {
  const c=new Float32Array(16);
  for(let col=0;col<4;col++) for(let row=0;row<4;row++) {
    c[4*col+row]=a[row]*b[4*col]+a[4+row]*b[4*col+1]+a[8+row]*b[4*col+2]+a[12+row]*b[4*col+3];
  }
  return c;
}
function model(node) {
  const {x,y,z}=node.rotation, {x:sx,y:sy,z:sz}=node.scale;
  const a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),d=Math.sin(y),e=Math.cos(z),f=Math.sin(z);
  const m=new Float32Array([
    c*e,a*f+b*d*e,b*f-a*d*e,0, -c*f,a*e-b*d*f,b*e+a*d*f,0, d,-b*c,a*c,0, 0,0,0,1,
  ]);
  const {x:i,y:j,z:k,w}=node.quaternion;
  const q=(i||j||k)?times(m,new Float32Array([
    1-2*(j*j+k*k),2*(i*j+k*w),2*(i*k-j*w),0, 2*(i*j-k*w),1-2*(i*i+k*k),2*(j*k+i*w),0,
    2*(i*k+j*w),2*(j*k-i*w),1-2*(i*i+j*j),0, 0,0,0,1,
  ])):m;
  for(let n=0;n<3;n++) { q[n]*=sx; q[n+4]*=sy; q[n+8]*=sz; }
  q[12]=node.position.x; q[13]=node.position.y; q[14]=node.position.z;
  return q;
}
function cameraMatrix(camera) {
  const backward=camera.position.clone().sub(camera.target).normalize();
  const right=new Vector3(0,1,0).cross(backward).normalize();
  const up=backward.cross(right);
  const view=new Float32Array([
    right.x,up.x,backward.x,0, right.y,up.y,backward.y,0, right.z,up.z,backward.z,0,
    -right.dot(camera.position),-up.dot(camera.position),-backward.dot(camera.position),1,
  ]);
  const f=1/Math.tan(camera.fov*Math.PI/360), {near,far}=camera;
  return times(new Float32Array([f/camera.aspect,0,0,0,0,f,0,0,0,0,(far+near)/(near-far),-1,0,0,2*near*far/(near-far),0]),view);
}
const vertexSource = `#version 300 es
in vec3 position;
in vec3 normal;
in vec2 uv;
in vec4 instanceCol0;
in vec4 instanceCol1;
in vec4 instanceCol2;
in vec4 instanceCol3;
uniform mat4 model;
uniform mat4 viewProjection;
uniform vec2 repeatUV;
uniform bool instanced;
out vec3 normalW;
out vec2 uvW;
out float distanceW;
void main() {
  mat4 transform = instanced ? model * mat4(instanceCol0, instanceCol1, instanceCol2, instanceCol3) : model;
  gl_Position = viewProjection * transform * vec4(position,1.0);
  normalW = normalize(transpose(inverse(mat3(transform))) * normal);
  uvW = uv * repeatUV;
  distanceW = gl_Position.w;
}`;
const fragmentSource = `#version 300 es
precision mediump float;
uniform vec3 color;
uniform vec3 fog;
uniform vec2 range;
uniform bool mapped;
uniform bool unlit;
uniform sampler2D diffuse;
in vec3 normalW;
in vec2 uvW;
in float distanceW;
out vec4 outColor;
void main() {
  vec3 n = normalize(normalW);
  float light = unlit ? 1.0 : 0.73 + 0.32 * max(0.0,dot(n,normalize(vec3(-0.49,0.83,0.31)))) + 0.075 * n.y;
  vec3 paint = color * (mapped ? texture(diffuse,uvW).rgb : vec3(1.0)) * light;
  outColor = vec4(mix(paint,fog,smoothstep(range.x,range.y,distanceW)),1.0);
}`;
function shader(gl,type,source) {
  const result=gl.createShader(type);
  gl.shaderSource(result,source); gl.compileShader(result);
  if(!gl.getShaderParameter(result,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(result));
  return result;
}
class WebGLRenderer {
  constructor({canvas,antialias,preserveDrawingBuffer}) {
    this.domElement=canvas;
    const gl=canvas.getContext('webgl2',{antialias,preserveDrawingBuffer,alpha:false});
    if(!gl)throw new Error('WebGL 2 unavailable');
    this.gl=gl;
    const program=gl.createProgram();
    gl.attachShader(program,shader(gl,gl.VERTEX_SHADER,vertexSource));
    gl.attachShader(program,shader(gl,gl.FRAGMENT_SHADER,fragmentSource));
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    this.uniform=Object.fromEntries(['model','viewProjection','repeatUV','color','fog','range','mapped','unlit','instanced'].map(name=>[name,gl.getUniformLocation(program,name)]));
    this.attributes=['position','normal','uv'].map(name=>gl.getAttribLocation(program,name));
    this.instanceAttributes=['instanceCol0','instanceCol1','instanceCol2','instanceCol3'].map(name=>gl.getAttribLocation(program,name));
    this.scenery=new WeakMap();
    this.whiteTexture=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,this.whiteTexture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    gl.enable(gl.DEPTH_TEST);
    this.ratio=1;
    this.shadowMap={};
  }
  setPixelRatio(ratio) { this.ratio=ratio; }
  getPixelRatio() { return this.ratio; }
  setSize(w,h) { this.domElement.width=Math.floor(w*this.ratio); this.domElement.height=Math.floor(h*this.ratio); }
  bakeScenery(root) {
    const gl=this.gl, groups=new Map();
    function collect(node,parent) {
      if(!node.visible)return;
      const transform=times(parent,model(node));
      if(node instanceof Mesh) {
        if(!groups.has(node.geometry))groups.set(node.geometry,new Map());
        const byMaterial=groups.get(node.geometry);
        if(!byMaterial.has(node.material))byMaterial.set(node.material,[]);
        byMaterial.get(node.material).push(transform);
      }
      node.children.forEach(child=>collect(child,transform));
    }
    root.children.forEach(child=>collect(child,identity));
    const batches=[];
    for(const [geometry,byMaterial] of groups) for(const [material,transforms] of byMaterial) {
      const matrices=new Float32Array(transforms.length*16);
      transforms.forEach((transform,i)=>matrices.set(transform,i*16));
      const buffer=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,matrices,gl.STATIC_DRAW);
      batches.push({geometry,material,buffer,count:transforms.length});
    }
    this.scenery.set(root,batches);
  }
  bindGeometry(geometry) {
    const gl=this.gl;
    if(!geometry.buffer) {
      geometry.gl=gl;
      geometry.buffer=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,geometry.buffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(geometry.data),gl.STATIC_DRAW);
    } else gl.bindBuffer(gl.ARRAY_BUFFER,geometry.buffer);
    this.attributes.forEach((index,i)=>{
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index,i===2?2:3,gl.FLOAT,false,32,i*12);
    });
  }
  bindMaterial(material) {
    const gl=this.gl, u=this.uniform;
    gl.uniform3fv(u.color,material.rgb);
    gl.uniform1i(u.unlit,Number(!!material.unlit));
    gl.uniform1i(u.mapped,Number(!!material.map));
    const tex=material.map;
    if(!tex) {
      gl.bindTexture(gl.TEXTURE_2D,this.whiteTexture);
      gl.uniform2f(u.repeatUV,1,1);
      return;
    }
    if(!tex.handle) {
      tex.gl=gl;
      tex.handle=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,tex.handle);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tex.canvas);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,tex.wrapS===RepeatWrapping?gl.REPEAT:gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,tex.wrapT===RepeatWrapping?gl.REPEAT:gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
    } else gl.bindTexture(gl.TEXTURE_2D,tex.handle);
    gl.uniform2f(u.repeatUV,tex.repeat.x,tex.repeat.y);
  }
  render(scene,camera) {
    const gl=this.gl, u=this.uniform;
    const sky=scene.background?.rgb??[0.75,0.83,0.81];
    gl.viewport(0,0,this.domElement.width,this.domElement.height);
    gl.clearColor(...sky,1);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(u.viewProjection,false,cameraMatrix(camera));
    gl.uniform3fv(u.fog,scene.fog?.color.rgb??sky);
    gl.uniform2f(u.range,scene.fog?.near??1000,scene.fog?.far??2000);
    const batches=new Map(), baked=this.scenery, scenery=[];
    function collect(node,parent) {
      if(!node.visible)return;
      const transform=times(parent,model(node));
      const instances=baked.get(node);
      if(instances) { scenery.push({transform,instances}); return; }
      if(node instanceof Mesh) {
        const key=node.geometry;
        if(!batches.has(key))batches.set(key,[]);
        batches.get(key).push([node.material,transform]);
      }
      node.children.forEach(child=>collect(child,transform));
    }
    collect(scene,identity);
    gl.uniform1i(u.instanced,1);
    for(const {transform,instances} of scenery) {
      gl.uniformMatrix4fv(u.model,false,transform);
      let geometry=null;
      for(const batch of instances) {
        if(geometry!==batch.geometry) { geometry=batch.geometry; this.bindGeometry(geometry); }
        this.bindMaterial(batch.material);
        gl.bindBuffer(gl.ARRAY_BUFFER,batch.buffer);
        this.instanceAttributes.forEach((index,i)=>{
          gl.enableVertexAttribArray(index);
          gl.vertexAttribPointer(index,4,gl.FLOAT,false,64,i*16);
          gl.vertexAttribDivisor(index,1);
        });
        gl.drawArraysInstanced(gl.TRIANGLES,0,geometry.data.length/8,batch.count);
      }
    }
    for(const index of this.instanceAttributes) {
      gl.vertexAttribDivisor(index,0);
      gl.disableVertexAttribArray(index);
    }
    gl.uniform1i(u.instanced,0);
    for(const [geometry,instances] of batches) {
      this.bindGeometry(geometry);
      let previous;
      for(const [material,transform] of instances) {
        if(previous!==material) {
          previous=material;
          this.bindMaterial(material);
        }
        gl.uniformMatrix4fv(u.model,false,transform);
        gl.drawArrays(gl.TRIANGLES,0,geometry.data.length/8);
      }
    }
  }
}

return { Vector3, Object3D, Group, Scene, Color, Fog, HemisphereLight, DirectionalLight, PerspectiveCamera, MeshStandardMaterial, MeshBasicMaterial, CanvasTexture, Mesh, Float32BufferAttribute, BufferGeometry, PlaneGeometry, BoxGeometry, SphereGeometry, CylinderGeometry, WebGLRenderer, DoubleSide, SRGBColorSpace, RepeatWrapping, PCFShadowMap, ACESFilmicToneMapping };
})() : Three;
const horses = [
    {
        name: 'Luna',
        coat: 'Siwa',
        description: 'Spokojna i wyrozumiała przy najeździe.',
        color: 0xc3bdb3,
        mane: 0x77716c,
        accel: 3.8,
        turn: 1.65,
        tolerance: 1.22,
        pace: 0.96,
        size: 1.05,
        stride: 1.02
    },
    {
        name: 'Kasztan',
        coat: 'Kasztanowaty',
        description: 'Równy rytm i przewidywalne wybicie.',
        color: 0xa05130,
        mane: 0x4c261c,
        accel: 4.5,
        turn: 1.79,
        tolerance: 1,
        pace: 1,
        size: 1.06,
        stride: 1
    },
    {
        name: 'Orion',
        coat: 'Kary',
        description: 'Szybki, zwrotny i wymagający na przeszkodach.',
        color: 0x342d32,
        mane: 0x19191e,
        accel: 5.3,
        turn: 1.95,
        tolerance: 0.83,
        pace: 1.08,
        size: 1.10,
        stride: 1.09
    },
    {
        name: 'Atlas',
        coat: 'Duży gniady',
        description: 'Długa foula galopu. Potrzebuje więcej miejsca na zakręcie.',
        color: 0x71412d,
        mane: 0x251a19,
        accel: 3.5,
        turn: 1.43,
        tolerance: 1.15,
        pace: 1.03,
        size: 1.24,
        stride: 1.20
    },
    {
        name: 'Nela',
        coat: 'Duża bułana',
        description: 'Wysoka klacz, dobrze trzyma tempo na długim najeździe.',
        color: 0xc3a470,
        mane: 0x392b2c,
        accel: 4,
        turn: 1.53,
        tolerance: 1.08,
        pace: 1.02,
        size: 1.18,
        stride: 1.13
    },
    {
        name: 'Figa',
        coat: 'Kucyk',
        description: 'Mała, zwrotna i z krótszą foulą galopu.',
        color: 0xd4a15f,
        mane: 0xe9d2a3,
        accel: 5.5,
        turn: 2.26,
        tolerance: 1.19,
        pace: 0.91,
        size: 0.76,
        stride: 0.78
    }
];
horses.push(
 {name:'Iskra',coat:'Gniada',description:'Czuła na pomoce, zwinna na ciasnych zakrętach.',color:0x9b4726,mane:0x241914,accel:5.25,turn:2.08,tolerance:1.04,pace:1.06,size:.94,stride:.96},
 {name:'Hektor',coat:'Kary',description:'Mocny skok i długa, regularna foula.',color:0x36302f,mane:0x221f23,accel:3.64,turn:1.51,tolerance:1.11,pace:1.04,size:1.09,stride:1.14},
 {name:'Perła',coat:'Izabelowata',description:'Delikatna, łatwo wraca do równowagi.',color:0xd9ae69,mane:0xffe6b5,accel:4.29,turn:1.89,tolerance:1.17,pace:.99,size:1.01,stride:1},
 {name:'Rubin',coat:'Ciemnogniady',description:'Szybki, wymaga precyzyjnego najazdu.',color:0x683328,mane:0x24191a,accel:5.1,turn:1.76,tolerance:.93,pace:1.12,size:1.04,stride:1.09});
const gaits = [
    'Stój',
    'Stęp',
    'Kłus',
    'Galop'
];
const backingLimit = 8;
const backingSpeed = 0.55; // metres per second
const speeds = [
    0,
    1.8,
    3.7,
    7.3
];
const tempos = [
    'Skrócone',
    'Robocze',
    'Wydłużone'
];
const tempoMultipliers = [
    0.85,
    1,
    1.12
];
const arenaLimits = {
    x: 43,
    z: 52
};
const heights = [
    60,
    70,
    80,
    90,
    100,
    110,
    120,
    130,
    140
];
const specs = {
    poles: {
        name: 'Drągi',
        height: 0.1,
        depth: 2.4,
        width: 4.8,
        speed: 2.3,
        lead: 0,
        arc: 0
    },
    cross: {
        name: 'Krzyżak',
        height: 0.65,
        depth: 0.24,
        width: 4.8,
        speed: 2.6,
        lead: 2.1,
        arc: 0.95
    },
    vertical: {
        name: 'Stacjonata',
        height: 1.0,
        depth: 0.26,
        width: 4.6,
        speed: 3,
        lead: 2.4,
        arc: 1.22
    },
    oxer: {
        name: 'Okser',
        height: 1.12,
        depth: 1.4,
        width: 4.6,
        speed: 5,
        lead: 3.0,
        arc: 1.48
    },
    wall: {
        name: 'Mur',
        height: 1.24,
        depth: 0.65,
        width: 4.6,
        speed: 5,
        lead: 3.05,
        arc: 1.55
    },
    water: {
        name: 'Rów z wodą',
        height: 0.15,
        depth: 2.8,
        width: 5,
        speed: 5.4,
        lead: 3.55,
        arc: 1.12
    },
    gate: {
        name: 'Bramka',
        height: 0.9,
        depth: 0.3,
        width: 4.7,
        speed: 3,
        lead: 2.45,
        arc: 1.24
    },
    planks: {
        name: 'Deski',
        height: 0.9,
        depth: 0.25,
        width: 4.5,
        speed: 3,
        lead: 2.45,
        arc: 1.24
    },
    triple: {
        name: 'Triplebar',
        height: 1.12,
        depth: 1.9,
        width: 4.7,
        speed: 5.1,
        lead: 3.25,
        arc: 1.48
    },
    liverpool: {
        name: 'Liverpool',
        height: 0.9,
        depth: 0.85,
        width: 4.7,
        speed: 3.15,
        lead: 2.55,
        arc: 1.24
    }
};
const gate = (x, z, a = 0)=>({
        x,
        z,
        a
    });
const obstacle = (kind, num, x, z, a = 0, lead = specs[kind].lead)=>({
        ...gate(x, z, a),
        kind,
        num,
        lead
    });
const gd = (x, z, degrees)=>gate(x, z, degrees * Math.PI / 180);
const od = (kind, num, x, z, degrees)=>obstacle(kind, num, x, z, degrees * Math.PI / 180);
const courses = [
    {
        title: 'Pierwsze skoki',
        description: 'Szerokie łuki i bramki',
        speed: 250,
        start: gd(-23, 38, 0),
        finish: gd(-3, 37, 260),
        obstacles: [
            od('poles', '1', -23, 24, 0),
            od('cross', '2', -23, 3, 0),
            od('vertical', '3', 1, -28, 62),
            od('vertical', '4', 24, -6, 164),
            od('cross', '5', 17, 24, 215)
        ]
    },
    {
        title: 'Rytm i zakręty',
        description: 'Przekątne i oksery',
        speed: 285,
        start: gd(-29, 34, 15),
        finish: gd(23, 36, 155),
        obstacles: [
            od('cross', '1', -25, 19, 15),
            od('vertical', '2', -13, -15, 28),
            od('oxer', '3', 18, -28, 105),
            od('vertical', '4', 25, 10, 192),
            od('oxer', '5', -14, 21, 309),
            od('vertical', '6', 3, -1, 112)
        ]
    },
    {
        title: 'Wielki parkur',
        description: 'Mur, szereg i szerokie skoki',
        speed: 325,
        start: gd(-30, 30, 13),
        finish: gd(26, 34, 127),
        obstacles: [
            od('vertical', '1', -26, 12, 13),
            od('oxer', '2', -14, -25, 42),
            od('wall', '3', 20, -23, 125),
            od('water', '4', 20, 12, 225),
            od('vertical', '5', -18, 18, 315),
            od('vertical', '6A', -6, 1, 118),
            od('oxer', '6B', 3.7, 6.15, 118)
        ]
    }
];
const ring = [
    [
        -28,
        24,
        0
    ],
    [
        -28,
        2,
        0
    ],
    [
        -16,
        -26,
        48
    ],
    [
        10,
        -33,
        99
    ],
    [
        27,
        -13,
        157
    ],
    [
        24,
        9,
        195
    ],
    [
        21.15,
        19.63,
        195
    ],
    [
        6,
        34,
        257
    ],
    [
        -16,
        29,
        296
    ],
    [
        -12,
        8,
        24
    ],
    [
        0,
        -11,
        42
    ],
    [
        18,
        -22,
        38
    ]
];
const loop = [
    [
        24,
        24,
        -12
    ],
    [
        25,
        4,
        -26
    ],
    [
        18,
        -20,
        -44
    ],
    [
        -6,
        -32,
        -98
    ],
    [
        -28,
        -16,
        -169
    ],
    [
        -27,
        8,
        -176
    ],
    [
        -26.2,
        19.4,
        -176
    ],
    [
        -10,
        34,
        108
    ],
    [
        13,
        30,
        45
    ],
    [
        10,
        9,
        -38
    ],
    [
        -4,
        -8,
        -41
    ],
    [
        -16,
        -21,
        -47
    ]
];
const eventPlans = [
    {
        title: 'Otwarcie sezonu',
        venue: 'Parkur klubowy',
        height: 60,
        grid: ring,
        layout: 0,
        line: [
            [
                0,
                'cross'
            ],
            [
                1,
                'gate'
            ],
            [
                2,
                'vertical'
            ],
            [
                3,
                'planks'
            ],
            [
                4,
                'oxer'
            ],
            [
                5,
                'vertical'
            ],
            [
                6,
                'cross'
            ],
            [
                7,
                'cross'
            ],
            [
                8,
                'gate'
            ],
            [
                9,
                'planks'
            ],
            [
                10,
                'vertical'
            ],
            [
                11,
                'gate'
            ]
        ]
    },
    {
        title: 'Puchar Stajni',
        venue: 'Rytm na przekątnych',
        height: 70,
        grid: loop,
        layout: 0,
        line: [
            [
                0,
                'vertical'
            ],
            [
                1,
                'planks'
            ],
            [
                2,
                'oxer'
            ],
            [
                3,
                'gate'
            ],
            [
                4,
                'wall'
            ],
            [
                5,
                'vertical'
            ],
            [
                6,
                'cross'
            ],
            [
                7,
                'cross'
            ],
            [
                8,
                'oxer'
            ],
            [
                9,
                'gate'
            ],
            [
                10,
                'planks'
            ],
            [
                11,
                'vertical'
            ]
        ]
    },
    {
        title: 'Memoriał Podków',
        venue: 'Pierwszy szereg',
        height: 80,
        grid: ring,
        layout: 1,
        line: [
            [
                0,
                'gate'
            ],
            [
                1,
                'vertical'
            ],
            [
                2,
                'oxer'
            ],
            [
                3,
                'planks'
            ],
            [
                4,
                'wall'
            ],
            [
                5,
                'vertical',
                '6A'
            ],
            [
                6,
                'oxer',
                '6B'
            ],
            [
                7,
                'cross'
            ],
            [
                8,
                'gate'
            ],
            [
                9,
                'vertical'
            ],
            [
                10,
                'triple'
            ],
            [
                11,
                'vertical'
            ]
        ]
    },
    {
        title: 'Próba Galopu',
        venue: 'Szerokie przeszkody',
        height: 90,
        grid: loop,
        layout: 2,
        line: [
            [
                0,
                'planks'
            ],
            [
                1,
                'oxer'
            ],
            [
                2,
                'vertical'
            ],
            [
                3,
                'triple'
            ],
            [
                4,
                'gate'
            ],
            [
                5,
                'vertical',
                '6A'
            ],
            [
                6,
                'oxer',
                '6B'
            ],
            [
                7,
                'liverpool'
            ],
            [
                8,
                'vertical'
            ],
            [
                9,
                'wall'
            ],
            [
                10,
                'planks'
            ],
            [
                11,
                'oxer'
            ]
        ]
    },
    {
        title: 'Półfinał Pucharu',
        venue: 'Mur, liverpool i szereg',
        height: 100,
        grid: ring,
        layout: 5,
        line: [
            [
                0,
                'vertical'
            ],
            [
                1,
                'oxer'
            ],
            [
                2,
                'planks'
            ],
            [
                3,
                'wall'
            ],
            [
                4,
                'liverpool'
            ],
            [
                5,
                'vertical',
                '6A'
            ],
            [
                6,
                'oxer',
                '6B'
            ],
            [
                7,
                'gate'
            ],
            [
                8,
                'triple'
            ],
            [
                9,
                'vertical'
            ],
            [
                10,
                'planks'
            ],
            [
                11,
                'oxer'
            ]
        ]
    },
    {
        title: 'Finał Pucharu Sandry',
        venue: 'Finał sezonu',
        height: 110,
        grid: loop,
        layout: 7,
        line: [
            [
                0,
                'oxer'
            ],
            [
                1,
                'gate'
            ],
            [
                2,
                'wall'
            ],
            [
                3,
                'triple'
            ],
            [
                4,
                'vertical'
            ],
            [
                5,
                'vertical',
                '6A'
            ],
            [
                6,
                'oxer',
                '6B'
            ],
            [
                7,
                'planks'
            ],
            [
                8,
                'liverpool'
            ],
            [
                9,
                'oxer'
            ],
            [
                10,
                'gate'
            ],
            [
                11,
                'triple'
            ]
        ]
    }
];
function nationalSpeed(height) {
    return height <= 90 ? 325 : 350;
}
const cupEvents = eventPlans.map(({ title, venue, height, grid, layout, line })=>{
    const speed = nationalSpeed(height);
    let number = 0;
    const obstacles = line.map(([point, kind, combined])=>{
        if (!combined?.endsWith('B')) number++;
        return {
            ...od(kind, combined ?? String(number), ...grid[point]),
            height
        };
    });
    const first = obstacles[0], last = obstacles.at(-1);
    const start = {
        ...atDistance(first, -10),
        a: first.a
    };
    const finish = {
        ...atDistance(last, 12),
        a: last.a
    };
    const base = {
        title,
        description: venue,
        start,
        finish,
        obstacles,
        speed
    };
    const course = placeCourse(base, height, layout);
    const after = course.obstacles.findIndex((ob)=>ob.num === '7') + 1;
    const lastFirst = course.obstacles[after - 1];
    const firstSecond = course.obstacles[after];
    const phaseLine = makePhaseGate(lastFirst, firstSecond);
    const firstCourse = {
        ...course,
        finish: phaseLine,
        obstacles: course.obstacles.slice(0, after)
    };
    const secondCourse = {
        ...course,
        start: phaseLine,
        obstacles: course.obstacles.slice(after)
    };
    course.phase = {
        after,
        line: phaseLine,
        allowed: [
            courseTime(firstCourse, speed),
            courseTime(secondCourse, speed)
        ]
    };
    return {
        title,
        height,
        course,
        count: number
    };
});
const training = {
    title: 'Trening',
    description: 'Swobodna jazda',
    start: gate(0, 40),
    finish: gate(0, -35),
    obstacles: [
        obstacle('poles', '1', 0, 29),
        obstacle('cross', '2', 0, 12),
        obstacle('vertical', '3', 0, -9),
        obstacle('oxer', '4', -19, 8),
        obstacle('wall', '5', -19, -15),
        obstacle('water', '6', 19, -15),
        obstacle('vertical', '7A', 19, 16),
        obstacle('oxer', '7B', 19, 5),
        obstacle('gate', '8', -12, -32, 0.5),
        obstacle('planks', '9', 7, -27, -0.5),
        obstacle('triple', '10', 23, -38, -1.05)
    ]
};
const bounds = arenaLimits;
function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}
function specFor(ob) {
    const spec = ob.span ? {...specs[ob.kind],width:ob.span}:specs[ob.kind];
    if (!ob.height || ob.kind === 'poles' || ob.kind === 'water') return spec;
    const height = ob.height / 100;
    const speed = ob.kind === 'oxer' || ob.kind === 'triple' ? 4.65 + height * 0.45 : height <= 0.8 ? 2.65 + (height - 0.6) * 2 : 3.35 + (height - 0.8) * 4.8;
    const maxDepth = ob.kind === 'oxer' ? height <= 0.9 ? 0.9 : height <= 1.05 ? 1.1 : height <= 1.15 ? 1.3 : height <= 1.25 ? 1.4 : 1.6 : ob.kind === 'triple' ? height <= 0.9 ? 1.1 : height <= 1.05 ? 1.3 : height <= 1.15 ? 1.5 : height <= 1.25 ? 1.6 : height <= 1.35 ? 1.7 : 1.8 : spec.depth;
    return {
        ...spec,
        height,
        depth: Math.min(spec.depth, maxDepth),
        speed,
        arc: height + 0.33
    };
}
function atDistance(g, distance) {
    return {
        x: g.x + Math.sin(g.a) * distance,
        z: g.z - Math.cos(g.a) * distance
    };
}
function routePoints(course) {
    const points = [
        course.start
    ];
    course.obstacles.forEach((ob, i)=>{
        const straight = ob.num.endsWith('B') ? 3 : ob.kind === 'poles' ? 4 : 7;
        points.push(...course.turns?.[i] ?? [], {
            ...atDistance(ob, -straight),
            a: ob.a
        }, ob, {
            ...atDistance(ob, ob.num.endsWith('A') ? 3 : 5),
            a: ob.a
        });
        if (course.phase?.after === i + 1) points.push(course.phase.line);
    });
    points.push(...course.turns?.[course.obstacles.length] ?? [], {
        ...atDistance(course.finish, -6),
        a: course.finish.a
    }, course.finish);
    return points;
}
function makeCourse(index, height, layout, official = false) {
    if (!official) return placeCourse(courses[index], height, layout);
    const count = height <= 90 ? 8 : height <= 115 ? 9 : 10;
    const combination = index === 2;
    const grid = index === 1 ? loop : ring;
    const patterns = [
        [
            'cross',
            'gate',
            'vertical',
            'planks',
            'oxer',
            'vertical',
            'cross',
            'vertical',
            'wall',
            'gate'
        ],
        [
            'vertical',
            'planks',
            'oxer',
            'gate',
            'vertical',
            'wall',
            'oxer',
            'vertical',
            'cross',
            'triple'
        ],
        [
            'vertical',
            'triple',
            'wall',
            'gate',
            height >= 130 ? 'water' : 'liverpool',
            'vertical',
            'oxer',
            'planks',
            'oxer',
            'gate',
            'triple'
        ]
    ];
    const obstacles = grid.slice(0, count + Number(combination)).map((pos, i)=>{
        const number = combination && i >= 5 ? i === 5 ? '6A' : i === 6 ? '6B' : String(i) : String(i + 1);
        return od(patterns[index][i], number, ...pos);
    });
    const first = obstacles[0], last = obstacles.at(-1);
    const course = placeCourse({
        ...courses[index],
        speed: nationalSpeed(height),
        obstacles,
        start: {
            ...atDistance(first, -10),
            a: first.a
        },
        finish: {
            ...atDistance(last, 10),
            a: last.a
        }
    }, height, layout);
    return course;
}
function routedDistance(course) {
    const points = routePoints(course);
    return Math.round(points.slice(1).reduce((sum, point, i)=>sum + Math.hypot(point.x - points[i].x, point.z - points[i].z), 0));
}
function courseTime(course, speed) {
    return Math.ceil(routedDistance(course) * 60 / speed);
}
function placeCourse(base, height, layout) {
    const version = layout % 8;
    const angle = [
        0,
        0.16,
        Math.PI - 0.18,
        Math.PI + 0.29
    ][Math.floor(version / 2)];
    const mirror = version % 2 ? -1 : 1;
    const transform = (g, salt = 0)=>{
        const x = g.x * mirror + (version ? Math.sin(version * 1.6 + salt) * 1.7 : 0);
        const z = g.z + (version ? Math.cos(version * 1.5 + salt) * 1.5 : 0);
        return {
            ...g,
            x: x * Math.cos(angle) - z * Math.sin(angle),
            z: x * Math.sin(angle) + z * Math.cos(angle),
            a: g.a * mirror + angle
        };
    };
    const placed = base.obstacles.map((ob, i)=>transform({
            ...ob,
            height
        }, ob.num.endsWith('B') ? i : i + 1));
    const turns = Object.fromEntries(Object.entries(base.turns ?? {}).map(([i, gates])=>[
            i,
            gates.map((g)=>transform(g))
        ]));
    const first = placed[0], last = placed.at(-1);
    const course = {
        ...base,
        start: measureGate(first, placed, true),
        finish: measureGate(last, placed, false),
        obstacles: placed,
        turns,
        layout: version
    };
    const distance = routedDistance(course);
    return {
        ...course,
        distance,
        allowed: Math.ceil(distance * 60 / base.speed)
    };
}
function measureGate(ob, obstacles, start) {
    const distances = [
        10,
        12,
        8,
        7,
        13,
        14,
        6.5
    ];
    for (const angle of [
        0,
        0.22,
        -0.22,
        0.42,
        -0.42,
        0.58,
        -0.58
    ])for (const distance of distances){
        const heading = ob.a + angle;
        const gate = {
            ...atDistance({
                ...ob,
                a: heading
            }, start ? -distance : distance),
            a: heading
        };
        const widthX = 5.2 * Math.abs(Math.cos(gate.a)), widthZ = 5.2 * Math.abs(Math.sin(gate.a));
        if (Math.abs(gate.x) + widthX > arenaLimits.x || Math.abs(gate.z) + widthZ > arenaLimits.z) continue;
        const approach = Array.from({
            length: 17
        }, (_, i)=>atDistance(gate, (start ? -6 : -6.5) + i * 0.5));
        const obstructed = obstacles.some((other)=>other !== ob && approach.some((point)=>{
                const p = local(point, other), spec = specFor(other);
                return Math.abs(p.side) < spec.width / 2 + 0.65 && Math.abs(p.along) < spec.depth / 2 + 1.05;
            }));
        if (!obstructed) return gate;
    }
    return {
        ...atDistance(ob, start ? -10 : 10),
        a: ob.a
    };
}
function makePhaseGate(last, next) {
    const dx = next.x - last.x, dz = next.z - last.z;
    const separation = Math.hypot(dx, dz);
    const distance = clamp(separation - 12, 6, 14);
    const straight = {
        ...atDistance(last, distance),
        a: last.a
    };
    if (Math.hypot(straight.x - next.x, straight.z - next.z) <= 15) return straight;
    const a = Math.atan2(dx, -dz);
    const middle = clamp(separation / 2, 6, 15);
    const start = atDistance(last, 3);
    const aim = atDistance(next, -4);
    const heading = Math.atan2(aim.x - start.x, -(aim.z - start.z));
    const point = atDistance({
        ...last,
        a
    }, middle);
    return {
        ...point,
        a: heading
    };
}
function combinationGap(a, b) {
    return local(b, a).along - (specFor(a).depth + specFor(b).depth) / 2;
}
function fitCourse(course, horse, surface) {
    const obstacles = course.obstacles.map((ob)=>({
            ...ob
        }));
    for(let i = 1; i < obstacles.length; i++){
        const b = obstacles[i], a = obstacles[i - 1];
        if (!/^[0-9]+[BC]$/.test(b.num)) continue;
        const gap = combinationGap(a, b) < 9 ? 7.6 : 10.5;
        const strideGap = gap * (horse.name === 'Figa' ? 0.79 : 1);
        const depth = (specFor(a).depth + specFor(b).depth) / 2;
        Object.assign(b, atDistance(a, strideGap + depth), {
            a: a.a
        });
    }
    const fitted = {
        ...course,
        obstacles,
        surface
    };
    if (course.speed) {
        const last = obstacles.at(-1);
        fitted.start = measureGate(obstacles[0], obstacles, true);
        fitted.finish = measureGate(last, obstacles, false);
        fitted.distance = routedDistance(fitted);
        fitted.allowed = courseTime(fitted, course.speed);
        if (course.phase) {
            const { after } = course.phase;
            const line = makePhaseGate(obstacles[after - 1], obstacles[after]);
            fitted.phase = {
                ...course.phase,
                line,
                allowed: [
                    courseTime({
                        ...fitted,
                        phase: undefined,
                        finish: line,
                        obstacles: obstacles.slice(0, after)
                    }, course.speed),
                    courseTime({
                        ...fitted,
                        phase: undefined,
                        start: line,
                        obstacles: obstacles.slice(after)
                    }, course.speed)
                ]
            };
        }
    }
    return fitted;
}
function competitionFormat(course, format) {
    if (format === 'special') {
        const example = cupEvents[3].course;
        return {
            ...example,
            title: 'Dwufazowy specjalny',
            phase: {
                ...example.phase,
                special: true
            }
        };
    }
    if (format !== 'jump-off') return course;
    const eligible = course.obstacles.filter((ob)=>!/[ABC]$/.test(ob.num));
    const obstacles = eligible.filter((_, i)=>i !== 1 && (eligible.length <= 7 || i !== 3)).map((ob, i)=>({
            ...ob,
            num: String(i + 1)
        }));
    const first = obstacles[0], last = obstacles.at(-1);
    const round = {
        ...course,
        title: 'Rozgrywka',
        phase: undefined,
        obstacles,
        isJumpOff: true,
        start: measureGate(first, obstacles, true),
        finish: measureGate(last, obstacles, false),
        jumpOff: undefined
    };
    return {
        ...course,
        jumpOff: {
            ...round,
            distance: routedDistance(round),
            allowed: courseTime(round, course.speed)
        }
    };
}
function practiceCourse(obstacles) {
    return {
        ...training,
        obstacles: obstacles.map((ob, i)=>({
                ...ob,
                num: String(i + 1)
            }))
    };
}
function warmupCourse(course) {
    const obstacles = course.obstacles.slice(0, 2).map((ob, index) => ({
        ...ob,
        ...gate(index === 0 ? -11 : 12, index === 0 ? 12 : 4)
    }));
    return { ...practiceCourse(obstacles), title: 'Rozprężalnia', surface: course.surface };
}
const lessons = [
    {
        title: 'Równy galop',
        task: 'Utrzymaj galop przez 5 sekund. Jedź prosto lub po szerokim łuku.',
        group: []
    },
    {
        title: 'Drągi w kłusie',
        task: 'Przejedź przez drągi równym kłusem, bez naciskania Skoku.',
        group: [
            'poles'
        ]
    },
    {
        title: 'Skróć i wydłuż foulę',
        task: 'W galopie jedź po 2 sekundy foulą skróconą i wydłużoną. Użyj Q i E lub przycisków tempa.',
        group: []
    },
    {
        title: 'Szereg',
        task: 'Pokonaj A i B bez zrzutki. Przygotuj tempo przed A i jedź dalej po lądowaniu.',
        group: [
            'vertical',
            'oxer'
        ]
    },
    {
        title: 'Zakręt przed skokiem',
        task: 'Na okser najedź po łuku. Półparadą uporządkuj galop, wyprostuj konia i skocz bez zrzutki.',
        group: [
            'oxer'
        ]
    }
];
function lessonCourse(index, horse, surface) {
    const lesson = lessons[index];
    const obstacles = lesson.group.map((kind, i)=>({
            ...obstacle(kind, lesson.group.length === 2 ? '1' + (i ? 'B' : 'A') : '1', 0, 17 - i * (horse.name === 'Figa' ? 7.95 : 9.5)),
            height: horse.name === 'Figa' ? 65 : 75
        }));
    return {
        ...training,
        title: lesson.title,
        description: lesson.task,
        obstacles,
        surface,
        start: gate(index === 4 ? -15 : 0, 37, index === 4 ? 0.50 : 0)
    };
}
function local(point, g) {
    const x = point.x - g.x, z = point.z - g.z;
    return {
        side: x * Math.cos(g.a) + z * Math.sin(g.a),
        along: x * Math.sin(g.a) - z * Math.cos(g.a)
    };
}
function crossing(before, after, line, width) {
    if (before.along >= line || after.along < line) return false;
    const t = (line - before.along) / (after.along - before.along);
    return Math.abs(before.side + (after.side - before.side) * t) < width / 2;
}
const groundSteps = [
    [],
    [
        0.01,
        0.26,
        0.51,
        0.76
    ],
    [
        0.02,
        0.52
    ],
    [
        0.04,
        0.24,
        0.39
    ]
];
function legFootfalls(gait, lead) {
    if (gait === 3) return lead > 0 ? [
        0.24,
        0.39,
        0.04,
        0.24
    ] : [
        0.39,
        0.24,
        0.24,
        0.04
    ];
    return gait === 2 ? [
        0.02,
        0.52,
        0.52,
        0.02
    ] : [
        0.26,
        0.76,
        0.01,
        0.51
    ];
}
function jumpShape(phase) {
    const p = clamp(phase, 0, 1);
    return 4 * p * (1 - p);
}
function clearanceRows(ob) {
    const { height, depth } = specFor(ob);
    switch(ob.kind){
        case 'cross':
            return [
                [
                    -0.015,
                    height + 0.04,
                    0,
                    0.18
                ],
                [
                    0.035,
                    height + 0.04,
                    1,
                    -0.18
                ]
            ];
        case 'oxer':
            return [
                [
                    -depth / 2,
                    height + 0.01,
                    1,
                    0
                ],
                [
                    depth / 2,
                    height + 0.07,
                    2,
                    0
                ]
            ];
        case 'triple':
            return [
                [
                    -depth / 2,
                    height * 0.48 + 0.07,
                    0,
                    0
                ],
                [
                    0,
                    height * 0.74 + 0.07,
                    1,
                    0
                ],
                [
                    depth / 2,
                    height,
                    2,
                    0
                ]
            ];
        case 'wall':
        case 'liverpool':
            return [
                [
                    0,
                    height,
                    0,
                    0
                ]
            ];
        case 'planks':
        case 'gate':
            return [
                [
                    0,
                    height,
                    1,
                    0
                ]
            ];
        default:
            return [
                [
                    -depth / 2,
                    height + 0.01,
                    1,
                    0
                ]
            ];
    }
}
const woodlandTrees = makeWoodland(seeded(41));
const valleyTrees = makeWoodland(seeded(19), valley.clearPath, true);
function inShallows(point) { return valley.inRiver(point.x, point.z) && valley.atFord(point.z); }
class Ride {
    clearedNatural = new Set();
    energy = 1;
    readiness = 1;
    jumpConfidence = 1;
    horse;
    course;
    warmup;
    official;
    realistic;
    x;
    z;
    a;
    speed = 0;
    gait = 0;
    tempo = 1;
    y = 0;
    pitch = 0;
    index = 0;
    penalties = 0;
    refusals = 0;
    time = 0;
    startClock = 45;
    startedGate = false;
    sinceObstacle = 0;
    phaseIndex = 0;
    firstPhase = null;
    waitingForRebuild = 0;
    rebuilding = null;
    restartClockAt = null;
    lastFault = '';
    stage;
    flight = null;
    blocked = null;
    events = [];
    traces = [];
    judge = [];
    elapsed = 0;
    rhythm = 0;
    balance = 1;
    lead = 1;
    bend = 0;
    recovery = 0;
    halfHalts = 0;
    strideTravel = 0;
    strideHistory = [];
    rhythmGait = 0;
    commandTime = 0;
    queuedJump = false;
    halfHaltTime = 0;
    leadRequested = false;
    turnSinceStraight = 0;
    turnGrace = 0;
    dropped = new Map();
    constructor(horse, courseIndex, options){
        this.horse = horse;
        this.warmup = options?.warmup ?? (!options?.event && courseIndex < 0);
        this.realistic = Boolean(options?.realistic);
        const course = options?.event ?? (this.warmup ? options?.practice ? practiceCourse(options.practice) : training : options ? makeCourse(courseIndex, options.height ?? 80, options.layout ?? 0, options.official) : courses[courseIndex]);
        this.official = !this.warmup && Boolean(options?.official || course.phase);
        this.course = course;
        this.stage = this.warmup ? 'riding' : 'ready';
        const start = this.course.start;
        this.x = start.x - Math.sin(start.a) * 6;
        this.z = start.z + Math.cos(start.a) * 6;
        this.a = start.a;
    }
    get next() {
        return this.atPhaseLine ? undefined : this.course.obstacles[this.index];
    }
    get atPhaseLine() {
        return this.phaseIndex === 0 && this.index === this.course.phase?.after;
    }
    get allowed() {
        return this.course.phase?.allowed[this.phaseIndex] ?? this.course.allowed;
    }
    get timeFaults() {
        return this.allowed ? Math.max(0, Math.ceil((Math.round(this.time * 100) / 100 - this.allowed) / (this.official && !this.course.isJumpOff ? 4 : 1))) : 0;
    }
    get totalPenalties() {
        return this.penalties + this.timeFaults + (this.course.phase?.special && this.phaseIndex === 1 ? this.firstPhase?.penalties ?? 0 : 0);
    }
    get over() {
        return this.stage === 'finished' || this.stage === 'eliminated' || this.stage === 'not-qualified';
    }
    get strideLength() {
        if (this.gait !== 3) return 0;
        return this.realistic ? this.speed / this.cadence : 3.45 * this.horse.stride * tempoMultipliers[this.tempo];
    }
    get cadence() {
        return 2.0 * this.horse.pace / this.horse.stride;
    }
    get collected() {
        return this.halfHaltTime > 0;
    }
    get pacePerMinute() {
        return Math.round(this.speed * 60);
    }
    get targetSpeed() {
        const surface = this.realistic && this.course.surface === 'wet' ? 0.97 : 1;
        if (this.course.valley && inShallows(this)) return Math.min(2, speeds[this.gait]);
        const slopeFactor=this.course.valley?clamp(1-valley.grade(this.x,this.z,this.a)*.72,.78,1.16):1;
        let approachFactor = 1;
        if (this.temperament && !this.fords && valley.atFord(this.z)) {
            const distance = Math.abs(this.x - valley.riverX(this.z));
            const proximity = clamp((17-distance)/12,0,1);
            const reaction = {energiczny:.12, odważny:0, spokojny:-.06, zrównoważony:-.08, cierpliwy:-.1, wesoły:.06};
            approachFactor += (reaction[this.temperament] || 0)*proximity;
        }
        return approachFactor * (.78+.22*this.energy) * slopeFactor * speeds[this.gait] * this.horse.pace * this.readiness * tempoMultipliers[this.tempo] * surface * (this.collected ? 0.84 : 1);
    }
    backRemaining = 0;
    backBudget = backingLimit;
    wasBacking = false;
    changeGait(by) {
        if(by<0 && this.gait===0){
            if(this.backRemaining>0){this.backRemaining=0;return;}
            if(!this.over && !this.flight && !this.queuedJump && !this.waitingForRebuild && this.speed===0 && !this.backRemaining){
                this.backRemaining=this.backBudget;
                if(this.backRemaining<.05)this.backRemaining=0;
            }
            return;
        }
        if(by>0 && this.backRemaining>0){this.backRemaining=0;return;}
        this.gait = clamp(this.gait + by, 0, 3);
    }
    changeTempo(by) {
        this.tempo = clamp(this.tempo + by, 0, 2);
    }
    halfHalt() {
        if (!this.flight && this.gait >= 2 && this.speed > 2) {
            if (!this.collected) this.halfHalts++;
            this.halfHaltTime = 0.78;
        }
    }
    switchLead() {
        if (!this.realistic || this.gait !== 3 || this.flight) return;
        this.leadRequested = true;
        this.applyLeadChange();
    }
    applyLeadChange() {
        if (this.leadRequested && this.gait === 3 && this.balance > 0.6 && this.rhythm >= 0.56) {
            this.lead *= -1;
            this.leadRequested = false;
            this.notice(this.lead > 0 ? 'Galop z prawej nogi' : 'Galop z lewej nogi');
        }
    }
    jumpLead(ob) {
        const spec = specFor(ob);
        return ob.lead + (this.speed - (spec.speed > 4 ? 7.3 : 3.7)) * 0.12 + (spec.height - specs[ob.kind].height) * 0.32 + (this.horse.stride - 1) * 0.44;
    }
    notice(message) {
        this.events.push({
            type: 'notice',
            message
        });
    }
    eliminate(message) {
        this.lastFault = message;
        this.stage = 'eliminated';
        this.judge.push({
            phase: this.phaseIndex,
            text: 'Eliminacja: ' + message,
            points: 0,
            seconds: 0
        });
        this.events.push({
            type: 'bell',
            message: 'Eliminacja. ' + message
        });
    }
    refuse(ob, reason, displaced = false, faultType = 'Odmowa skoku') {
        this.retryObstacle=ob;
        const previousTrace = this.traces.at(-1);
        if (previousTrace?.at !== this.elapsed || previousTrace.obstacle !== ob) {
            const angle = Math.acos(clamp(Math.cos(this.a - ob.a), -1, 1));
            this.traces.push({
                obstacle: ob,
                at: this.elapsed,
                approach: this.strideHistory.slice(),
                angle: angle * 180 / Math.PI,
                takeoff: -local(this, ob).along,
                balance: this.balance,
                result: faultType + ' · ' + reason,
                contacts: []
            });
        }
        this.speed = 0;
        this.gait = 0;
        this.leadRequested = false;
        this.blocked = ob;
        this.lastFault = reason;
        this.queuedJump = false;
        this.turnGrace = 5;
        this.notice(reason + ' · Ponów najazd');
        if (this.warmup || this.stage !== 'riding' || ob !== this.next) return;
        if (this.restartClockAt === ob && !displaced) this.restartClockAt = null;
        this.refusals++;
        const eliminationThreshold = this.official && (ob.height ?? 80) <= 125 ? 3 : 2;
        if (this.refusals >= eliminationThreshold) {
            this.eliminate('Przekroczona liczba nieposłuszeństw');
            return;
        }
        const points = this.refusals === 1 ? 4 : 8;
        this.penalties += points;
        if (this.refusals === 2) this.sinceObstacle = 0;
        this.judge.push({
            phase: this.phaseIndex,
            obstacle: ob.num,
            text: faultType + (displaced ? ' i odbudowa' : ''),
            points,
            seconds: displaced ? 6 : 0
        });
        if (this.official && /[B-Z]$/.test(ob.num)) {
            const first = this.course.obstacles.findIndex((item)=>item.num === ob.num.replace(/[B-Z]$/, 'A'));
            if (first >= 0) this.index = first;
        }
        if (this.official && displaced) {
            this.events.push({
                type: 'rail',
                obstacle: ob
            });
            this.waitingForRebuild = 2.8;
            this.rebuilding = ob;
            this.restartClockAt = this.next ?? ob;
            this.time += 6;
            this.events.push({
                type: 'bell',
                message: 'Nieposłuszeństwo. ' + (points === 4 ? 'Cztery punkty karne' : 'Osiem punktów karnych') + ' i sześć sekund korekty. Czekaj na dzwonek.'
            });
        } else this.events.push({
            type: 'voice',
            message: (this.refusals === 1 ? 'Pierwsze' : 'Drugie') + ' nieposłuszeństwo. ' + points + ' punktów karnych.'
        });
        if (this.next !== ob) this.notice('Powtórz cały szereg od ' + this.next?.num);
    }
    pass(ob, fault, message, reported = false) {
        this.retryObstacle=ob;
        if (ob.natural && !fault) this.clearedNatural.add(ob.natural);
        this.events.push({
            type: 'pass',
            obstacle: ob,
            fault
        });
        if (fault && !reported) this.events.push({
            type: 'rail',
            obstacle: ob
        });
        if (this.warmup) {
            this.notice(message || (fault ? 'Zrzutka' : 'Dobry przejazd'));
            this.index = (this.course.obstacles.indexOf(ob) + 1) % this.course.obstacles.length;
        } else if (this.stage === 'riding' && ob === this.next) {
            this.sinceObstacle = 0;
            if (fault) {
                this.penalties += 4;
                this.judge.push({
                    phase: this.phaseIndex,
                    obstacle: ob.num,
                    text: ob.kind === 'water' ? message || 'Błąd na rowie z wodą' : 'Zrzutka',
                    points: 4,
                    seconds: 0
                });
                this.notice(ob.kind === 'water' ? 'Lądowanie w rowie · +4 pkt' : 'Błąd na przeszkodzie · +4 pkt');
                this.events.push({
                    type: 'voice',
                    message: ob.kind === 'water' ? 'Błąd na rowie z wodą. Cztery punkty karne.' : 'Zrzutka. Cztery punkty karne.'
                });
            }
            this.index++;
            if (this.atPhaseLine && this.penalties > 0 && !this.course.phase?.special) this.events.push({
                type: 'bell',
                message: 'Zakończ przejazd na mecie pierwszej fazy.'
            });
        } else if (this.stage === 'riding') {
            if (this.official) this.eliminate(this.atPhaseLine ? 'Pominięta linia mety pierwszej fazy' : 'Przeszkoda pokonana w złej kolejności');
            else this.notice(this.next ? 'Wróć do przeszkody ' + this.next.num : 'Jedź do mety');
        }
    }
    jump() {
        this.tryJump(false);
    }
    tryJump(fromQueue) {
        if (this.flight || this.over || this.backRemaining>0) return;
        const candidates = this.course.obstacles.filter((ob)=>{
            const p = local(this, ob);
            const facing = Math.cos(this.a - ob.a);
            return (p.along <= 0.2 && p.along >= -8 || this.official && facing < -0.75 && p.along > 0.2 && p.along < 5) && Math.abs(p.side) < specFor(ob).width / 2 + 1.2;
        }).sort((a, b)=>Math.abs(local(this, a).along) - Math.abs(local(this, b).along));
        const ob = candidates[0];
        if (!ob) return;
        if (this.waitingForRebuild > 0) {
            this.eliminate('Próba skoku przed sygnałem do wznowienia');
            return;
        }
        if (this.blocked === ob) return;
        if (ob.kind === 'poles') {
            if (this.warmup) this.notice('Drągi przejedź kłusem');
            return;
        }
        const spec = specFor(ob);
        const p = local(this, ob);
        const cos = Math.cos(this.a - ob.a);
        const angle = Math.acos(clamp(cos, -1, 1));
        const lineSide = p.side - p.along * Math.tan(this.a - ob.a);
        const distance = -p.along;
        const preferred = this.jumpLead(ob);
        const error = distance - preferred;
        const tolerance = this.horse.tolerance * this.jumpConfidence * (.72+.28*this.energy);
        if (this.official && Math.abs(distance) <= preferred + 1.35 * tolerance) {
            if (!this.startedGate) {
                this.eliminate('Skok bez prawidłowego przekroczenia linii startu');
                return;
            }
            if (cos < -0.75 && distance < 0 && this.speed >= spec.speed) {
                this.eliminate('Skok w przeciwnym kierunku');
                return;
            }
        }
        if (distance > preferred + 2.15 * tolerance) {
            if (this.warmup) this.notice('Za wcześnie');
            return;
        }
        const trace = {
            obstacle: ob,
            at: this.elapsed,
            approach: this.strideHistory.slice(),
            angle: angle * 180 / Math.PI,
            takeoff: distance,offset:error,entrySpeed:this.speed,
            balance: this.balance,
            result: 'Czysty skok',
            contacts: []
        };
        const reject = (reason, displaced = false, faultType = 'Odmowa skoku')=>{
            this.traces.push({
                ...trace,
                result: faultType + ' · ' + reason
            });
            this.refuse(ob, reason, displaced, faultType);
        };
        if (this.speed < spec.speed || this.realistic && this.balance < 0.33) return reject('Brak impulsu lub równowagi');
        if (angle > 0.60 * tolerance || Math.abs(lineSide) > spec.width / 2 - 0.28) return reject('Wyprostuj najazd', false, this.realistic ? 'Wyłamanie' : 'Odmowa skoku');
        if (distance < Math.max(spec.depth / 2 + 0.18, preferred - 1.65 * tolerance)) return reject('Za późno', distance <= spec.depth / 2 + 0.55);
        if (this.realistic && this.gait === 3 && !fromQueue && this.speed > 0.1) {
            const wait = (0.78 - this.rhythm + 1) % 1 / this.cadence;
            if (wait > 0.04 && distance - this.speed * wait > preferred - 0.65 * tolerance) {
                this.queuedJump = true;
                this.commandTime = Math.min(0.52, wait);
                return;
            }
        }
        const weak = this.realistic && this.balance < 0.58;
        const short = weak && error > 0.2 && distance > spec.depth / 2 + 1.2;
        const travel = 2 * preferred + (spec.depth > 1 ? 0.75 : 0.35) - (this.realistic && weak ? 0.42 : 0);
        const fault = !this.realistic && (Math.abs(error) > 0.95 * tolerance || angle > 0.33 * tolerance || Math.abs(lineSide) > spec.width / 2 - 0.68);
        if (this.restartClockAt === ob) this.restartClockAt = null;
        const arc = this.realistic ? spec.arc * (0.73 + 0.28 * this.balance) : spec.arc * (fault ? 0.82 : 1);
        if (short && !fromQueue) {
            this.queuedJump = true;
            this.commandTime = Math.min(0.18, (distance - spec.depth / 2 - 0.75) / this.speed);
            this.notice('Koń dokłada krótką foulę');
            return;
        }
        this.flight = {
            t: 0,
            duration: travel / this.speed,
            speed: this.speed,
            arc,
            obstacle: ob,
            crossed: false,
            fault,
            hit: [],
            trace,
            message: fault ? angle > 0.33 * tolerance ? 'Wyprostuj najazd' : error > 0 ? 'Trochę za wcześnie' : 'Trochę za późno' : ''
        };
        this.traces.push(trace);
        this.events.push({
            type: 'takeoff',
            obstacle: ob
        });
    }
    flightContact(flight, ob, before, after, dt) {
        const { width, depth } = specFor(ob);
        if (Math.abs(after.side) > width / 2) return;
        const yaw = this.a - ob.a;
        for (const [offset, lateral, foot] of [
            [
                0.59,
                -0.22,
                'lewe przednie'
            ],
            [
                0.59,
                0.22,
                'prawe przednie'
            ],
            [
                -0.60,
                -0.22,
                'lewe tylne'
            ],
            [
                -0.60,
                0.22,
                'prawe tylne'
            ]
        ]){
            const reach = (offset * Math.cos(yaw) - lateral * Math.sin(yaw)) * this.horse.size;
            const sideways = (offset * Math.sin(yaw) + lateral * Math.cos(yaw)) * this.horse.size;
            if (Math.abs(after.side + sideways) > width / 2) continue;
            if (ob.kind === 'water') {
                const p = flight.t / flight.duration;
                const landing = depth / 2 - (after.along + reach);
                if (p > 0.69 && landing >= -0.07 && after.along + reach >= -depth / 2 && jumpShape(p) * flight.arc <= 0.20) {
                    if (!flight.water) {
                        this.events.push({
                            type: 'splash',
                            obstacle: ob
                        });
                        flight.water = true;
                        flight.message = landing <= 0.07 ? 'Ślad kopyta na taśmie' : 'Kopyto w wodzie';
                        flight.trace?.contacts.push(flight.message + ' · ' + foot);
                    }
                }
                continue;
            }
            for (const [line, height, rail, slope] of clearanceRows(ob)){
                if (flight.hit.includes(rail) || this.dropped.get(ob)?.has(rail)) continue;
                if (before.along + reach >= line || after.along + reach < line) continue;
                const fraction = (line - before.along - reach) / (after.along - before.along);
                const p = (flight.t - dt * (1 - fraction)) / flight.duration;
                const side = before.side + (after.side - before.side) * fraction + sideways;
                const clearance = jumpShape(p) * flight.arc + 0.08 * Math.sin(Math.PI * clamp(p, 0, 1));
                const contact = height + slope * side - clearance;
                if (contact < -0.045 || Math.abs(side) >= width / 2) continue;
                const falls = contact > 0.055;
                if (falls) {
                    flight.hit.push(rail);
                    if (!this.dropped.has(ob)) this.dropped.set(ob, new Set());
                    this.dropped.get(ob).add(rail);
                }
                this.events.push({
                    type: falls ? 'rail' : 'touch-rail',
                    obstacle: ob,
                    rail
                });
                const contactNote = (falls ? 'Strącenie' : 'Muśnięcie') + ' drąga ' + (rail + 1) + ' · ' + foot + ' kopyto';
                if (!flight.trace?.contacts.includes(contactNote)) flight.trace?.contacts.push(contactNote);
            }
        }
    }
    advanceRhythm(dt) {
        const gait = this.gait;
        if (gait !== this.rhythmGait) {
            this.rhythmGait = gait;
            if (gait !== 3) this.leadRequested = false;
            this.rhythm = 0;
            this.strideTravel = 0;
            this.strideHistory = [];
        }
        if (gait === 0 || this.speed < 0.25) return;
        const travel = this.speed * dt;
        const advance = gait === 3 && this.realistic ? this.cadence * dt : travel / (gait === 1 ? 1.55 : gait === 2 ? 2.1 : this.strideLength);
        const end = this.rhythm + advance;
        this.strideTravel += travel;
        if (end >= 1) {
            const remainder = travel * (end - 1) / advance;
            this.strideHistory.push(this.strideTravel - remainder);
            if (this.strideHistory.length > 3) this.strideHistory.shift();
            this.strideTravel = remainder;
        }
        if (this.realistic) groundSteps[gait].forEach((offset, foot)=>{
            if ((offset > this.rhythm ? offset : offset + 1) <= end) this.events.push({
                type: 'hoof',
                foot: foot + (this.lead < 0 ? 1 : 0)
            });
        });
        this.rhythm = end % 1;
        this.applyLeadChange();
    }
    step(dt, steer) {
        if (this.over) return;
        this.elapsed += dt;
        this.energy=clamp(this.energy+dt*(this.speed>6?-.0028/this.horse.size:this.speed<2?.007:.0004),.52,1);
        if (this.warmup && !this.flight && this.dropped.size) for (const ob of this.dropped.keys()){
            if (Math.hypot(this.x - ob.x, this.z - ob.z) > 5) {
                this.dropped.delete(ob);
                this.events.push({
                    type: 'rebuild',
                    obstacle: ob
                });
            }
        }
        this.halfHaltTime = Math.max(0, this.halfHaltTime - dt);
        this.turnGrace = Math.max(0, this.turnGrace - dt);
        this.recovery = Math.max(0, this.recovery - dt * 1.8);
        if (this.waitingForRebuild > 0) {
            this.waitingForRebuild = Math.max(0, this.waitingForRebuild - dt);
            if (this.waitingForRebuild === 0) {
                this.sinceObstacle = 0;
                if (this.rebuilding) {
                    this.events.push({
                        type: 'rebuild',
                        obstacle: this.rebuilding
                    });
                    this.dropped.delete(this.rebuilding);
                }
                this.rebuilding = null;
                this.events.push({
                    type: 'bell',
                    message: 'Przeszkoda odbudowana. Możesz wznowić przejazd.'
                });
            }
            return;
        }
        if (this.official && this.stage === 'ready') {
            this.startClock = Math.max(0, this.startClock - dt);
            if (this.startClock === 0) {
                this.stage = 'riding';
                this.notice('Zegar ruszył. Przekrocz linię startu.');
            }
        }
        if (this.stage === 'riding' && !this.warmup) {
            if (!this.restartClockAt) this.time += dt;
            this.sinceObstacle += dt;
            if (this.official && this.sinceObstacle > 45) {
                this.eliminate('Przekroczono 45 sekund na kolejną przeszkodę lub metę');
                return;
            }
        }
        this.wasBacking=this.backRemaining>0;
        const before = {
            x: this.x,
            z: this.z
        };
        if (this.queuedJump && (this.commandTime -= dt) <= 0) {
            this.queuedJump = false;
            this.tryJump(true);
        }
        const flight = this.flight;
        if (flight) {
            flight.t = Math.min(flight.duration, flight.t + dt);
            const phase = flight.t / flight.duration;
            this.y = jumpShape(phase) * flight.arc;
            this.pitch = Math.sin(phase * Math.PI * 2) * 0.36;
        } else if(!this.wasBacking) {
            const target = this.targetSpeed;
            this.speed += clamp(target - this.speed, -7 * dt, this.horse.accel * dt);
            const turnRate = this.horse.turn / (1 + this.speed * 0.086);
            if (this.realistic) {
                if (this.gait === 3 && this.rhythmGait !== 3 && Math.abs(steer) > 0.1) this.lead = steer > 0 ? 1 : -1;
                const wet = this.course.surface === 'wet' ? 1.15 : 1;
                const mismatch = this.gait === 3 && steer * this.lead < -0.1 ? 1.23 : 1;
                const load = Math.abs(steer) * Math.pow(this.speed / 7.3, 1.6) * mismatch * wet / Math.sqrt(this.horse.turn / 1.79);
                const desiredBalance = clamp(1 - load * 0.6 - Math.abs(target - this.speed) * 0.075 - this.recovery * 0.30 + (this.collected ? 0.17 : 0), 0.22, 1);
                this.balance += (desiredBalance - this.balance) * Math.min(1, dt * (this.collected ? 5 : 2.7));
                this.bend += (steer - this.bend) * Math.min(1, dt * (this.collected ? 7 : 4));
                const turning = this.bend * turnRate * dt * (0.75 + 0.25 * this.balance) * (this.speed > 0.2 ? 1 : 0.35);
                this.a += turning;
                this.turnSinceStraight = Math.abs(this.bend) > 0.24 && this.speed > 1.2 ? this.turnSinceStraight + turning : this.turnSinceStraight * Math.max(0, 1 - dt * 4);
                if (this.official && this.startedGate && this.next && this.turnGrace === 0 && Math.abs(this.turnSinceStraight) >= 5.85) {
                    this.turnSinceStraight = 0;
                    this.refuse(this.next, 'Wolta podczas przebiegu', false, 'Niedozwolona wolta');
                }
            } else this.a += steer * turnRate * dt * (this.speed > 0.15 ? 1 : 0.6);
            this.advanceRhythm(dt);
        }
        const bounds = this.course.trail ? valley.limits : arenaLimits;
        const distance=this.wasBacking ? -Math.min(this.backRemaining,backingSpeed*dt) : this.speed*dt;
        this.x = clamp(this.x + Math.sin(this.a) * distance, -bounds.x, bounds.x);
        this.z = clamp(this.z - Math.cos(this.a) * distance, -bounds.z, bounds.z);
        const deepWater = this.course.valley && valley.inRiver(this.x,this.z) && !valley.atFord(this.z);
        if (deepWater || (this.course.trail && hitsTrunk(before.x, before.z, this.x, this.z, this.course.valley ? valleyTrees : woodlandTrees))) {
            this.x = before.x;
            this.z = before.z;
            this.speed = 0;
            this.gait = 0;
        }
        if(this.wasBacking){
            const stopped=this.course.obstacles.some(ob=>{
                const spec=specFor(ob), p=local(this,ob), old=local(before,ob);
                const clearance=q=>Math.max(Math.abs(q.side)-spec.width/2-.3,Math.abs(q.along)-spec.depth/2-.72);
                return clearance(p)<=0 && clearance(p)<clearance(old);
            });
            if(stopped){this.x=before.x;this.z=before.z;}
            const moved=Math.hypot(this.x-before.x,this.z-before.z);
            this.backBudget=Math.max(0,this.backBudget-moved);
            this.backRemaining=moved<.00001?0:Math.max(0,this.backRemaining+distance);
            this.rhythm=(1+this.rhythm-moved/.8)%1;
            // A backward step cannot cross a scoring line or clear a rail.
            before.x=this.x;before.z=this.z;
        }
        if (this.blocked) {
            const p = local(this, this.blocked);
            if (Math.abs(p.side) > 3.7 || p.along < -6) this.blocked = null;
        }
        if (!this.startedGate && !this.warmup && crossing(local(before, this.course.start), local(this, this.course.start), 0, 10)) {
            this.stage = 'riding';
            this.startedGate = true;
            this.notice('Start');
        }
        for (const ob of this.course.obstacles){
            if (this.over) break;
            const spec = specFor(ob);
            const start = local(before, ob), end = local(this, ob);
            if (flight?.obstacle === ob) {
                if (crossing(start, end, 0, spec.width - 0.4)) flight.crossed = true;
                if (this.realistic) this.flightContact(flight, ob, start, end, dt);
            } else if (ob.kind === 'poles') {
                if (crossing(start, end, spec.depth / 2, spec.width) && !flight) {
                    const fault = this.gait !== 2 || this.speed < 2.4 || this.speed > 4.7;
                    this.pass(ob, fault, fault ? 'Przejedź drągi równym kłusem' : 'Dobry rytm na drągach');
                }
            } else if (crossing(start, end, -spec.depth / 2 - 0.72, spec.width + 0.5) || crossing({
                side: start.side,
                along: -start.along
            }, {
                side: end.side,
                along: -end.along
            }, -spec.depth / 2 - 0.72, spec.width + 0.5)) {
                this.x = before.x;
                this.z = before.z;
                if (this.blocked !== ob) {
                    if (this.restartClockAt === ob) this.restartClockAt = null;
                    this.refuse(ob, 'Odmowa skoku', this.speed > 5.2);
                } else {
                    this.speed = 0;
                    this.gait = 0;
                }
            }
        }
        if (this.over) return;
        if (flight && flight.t >= flight.duration) {
            this.flight = null;
            this.y = 0;
            this.pitch = 0;
            this.events.push({
                type: 'land',
                obstacle: flight.obstacle ?? undefined
            });
            if (this.realistic) {
                this.recovery = clamp(0.32 + (1 - this.balance) * 0.65 + Math.abs(steer) * 0.2, 0.32, 0.85);
                if (Math.abs(steer) > 0.18 && this.balance > 0.5) this.lead = steer > 0 ? 1 : -1;
                this.rhythm = 0.02;
                this.strideTravel = 0;
            }
            if (flight.obstacle) {
                const ob = flight.obstacle;
                const p = local(this, ob);
                const cleared = p.along > specs[ob.kind].depth / 2 && flight.crossed;
                const fault = flight.fault || !cleared || flight.hit.length > 0 || Boolean(flight.water);
                if (flight.trace) flight.trace.result = flight.water ? flight.message : !cleared ? 'Niepełny skok' : fault ? 'Zrzutka' : 'Czysty skok';
                if (flight.crossed && (cleared || ob.kind === 'water')) this.pass(ob, fault, flight.message, this.realistic);
                else if (this.warmup) this.notice('Wyląduj za przeszkodą');
            }
        }
        if (this.over) return;
        if(!this.wasBacking && this.backBudget<backingLimit){
            this.backBudget=Math.min(backingLimit,this.backBudget+Math.hypot(this.x-before.x,this.z-before.z));
        }
        if (this.stage === 'riding' && this.allowed && this.time > this.allowed * 2) {
            this.eliminate('Przekroczony limit czasu');
            return;
        }
        const split = this.course.phase;
        if (split && this.atPhaseLine && crossing(local(before, split.line), local(this, split.line), 0, 10)) {
            this.firstPhase = {
                time: this.time,
                penalties: this.penalties + this.timeFaults
            };
            if (this.firstPhase.penalties > 0 && !split.special) {
                this.stage = 'not-qualified';
                if (this.penalties === 0) this.events.push({
                    type: 'bell',
                    message: 'Przekroczona norma czasu. Bez awansu.'
                });
                else this.events.push({
                    type: 'voice',
                    message: 'Koniec pierwszej fazy. Brak awansu.'
                });
                return;
            }
            this.phaseIndex = 1;
            this.time = 0;
            this.penalties = 0;
            this.sinceObstacle = 0;
            this.notice(split.special ? 'Druga faza · punkty obu faz sumują się' : 'Czysta pierwsza faza · jedź dalej');
            this.events.push({
                type: 'voice',
                message: split.special ? 'Druga faza na czas. Punkty obu faz sumują się.' : 'Czysty przejazd. Druga faza na czas.'
            });
        }
        if (!this.warmup && this.stage === 'riding' && crossing(local(before, this.course.finish), local(this, this.course.finish), 0, 10)) {
            if (!this.next) this.stage = 'finished';
            else this.notice('Wróć do przeszkody ' + this.next.num);
        }
    }
}
function approachGate(ride) {
    if (ride.over) return;
    if (ride.warmup) return ride.next;
    if (!ride.startedGate) return ride.course.start;
    if (ride.atPhaseLine) return ride.course.phase.line;
    return ride.next ?? ride.course.finish;
}
function approachCue(ride) {
    const gate = approachGate(ride);
    if (!gate) return;
    const { side, along } = local(ride, gate);
    const correction = along > 0.6 || Math.abs(side) > 4 && along > -8;
    const lead = ride.next === gate && ride.next?.num.endsWith('B') ? 6 : 12;
    const staging = atDistance(gate, correction ? -lead : 0);
    const dx = clamp(staging.x, -bounds.x + 2, bounds.x - 2) - ride.x;
    const dz = clamp(staging.z, -bounds.z + 2, bounds.z - 2) - ride.z;
    const bearing = Math.atan2(dx, -dz) - ride.a;
    return {
        angle: Math.atan2(Math.sin(bearing), Math.cos(bearing)),
        distance: Math.hypot(dx, dz),
        correction
    };
}

const saddles = [
    {
        name: 'Skokowe · czarne',
        leather: 0x292a2b,
        edge: 0x57524c,
        seat: 0.37,
        flap: 0.35
    },
    {
        name: 'Wszechstronne · kasztanowe',
        leather: 0x713b27,
        edge: 0xb2734a,
        seat: 0.43,
        flap: 0.41
    },
    {
        name: 'Treningowe · koniakowe',
        leather: 0xa06037,
        edge: 0xe7ae71,
        seat: 0.43,
        flap: 0.45
    }
];
const saddlecloths = [
    {
        name: 'Szałwia',
        fill: 0x849e8b,
        edge: 0xd7e6cb
    },
    {
        name: 'Burgund',
        fill: 0x7d3148,
        edge: 0xe9b2b1
    },
    {
        name: 'Granat',
        fill: 0x304c73,
        edge: 0xc5d5e8
    },
    {
        name: 'Kremowy',
        fill: 0xe5d3b3,
        edge: 0xaf794e
    },
    {
        name: 'Grafit',
        fill: 0x3e4650,
        edge: 0xb5c2c7
    }
];
const riderOutfits = [
    {
        name: 'Butelkowa zieleń i krem',
        jacket: 0x36554e,
        breeches: 0xe9ddd0,
        trim: 0xbec891
    },
    {
        name: 'Burgund i biel',
        jacket: 0x87314b,
        breeches: 0xefebe0,
        trim: 0xe5b597
    },
    {
        name: 'Granat i jasny szary',
        jacket: 0x3a5478,
        breeches: 0xc5cbd2,
        trim: 0x9ec1d2
    },
    {
        name: 'Terakota i piaskowy',
        jacket: 0xa65c48,
        breeches: 0xd0b795,
        trim: 0xffc7a6
    },
    {
        name: 'Szary i czarny',
        jacket: 0x68757e,
        breeches: 0x383c45,
        trim: 0xc6d1d6
    }
];
const accessories={
 helmet:['Grafit','Granat','Bordo','Szmaragd'],hair:['Pod kaskiem','Kucyk • kasztan','Warkocz • blond','Krótkie • ciemne'],
 gloves:['Brąz','Czerń','Biel'],boots:['Brąz','Czerń','Koniak'],vest:['Bez kamizelki','Grafit','Granat','Bordo']
};
const accentGear=[0x222b30,0x18365b,0x7d263a,0x176457];
const defaultEquipment = {
    saddle: 0,
    cloth: 0,
    outfit: 0
};
function normalizeEquipment(value) {
    const index = (n, length)=>typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < length ? n : 0;
    return {
        ...Object.fromEntries(Object.entries(accessories).map(([key,list])=>[key,index(value?.[key],list.length)])),
        saddle: index(value?.saddle, saddles.length),
        cloth: index(value?.cloth, saddlecloths.length),
        outfit: index(value?.outfit, riderOutfits.length)
    };
}

const effectDesigns = {
    'hoof-indoor': {
        duration: 0.19,
        voices: 4,
        wave: (t, n, g, k)=>0.41 * Math.sin(t * (480 + 25 * k)) * Math.exp(-44 * t) + 0.24 * g * Math.exp(-35 * t) + 0.13 * n * Math.exp(-140 * t)
    },
    'hoof-wet': {
        duration: 0.26,
        voices: 4,
        wave: (t, n, g, k)=>0.31 * Math.sin(t * (550 + 25 * k)) * Math.exp(-37 * t) + (0.32 * g + 0.23 * n) * Math.exp(-27 * Math.abs(t - 0.027))
    },
    hoof: {
        duration: 0.21,
        voices: 6,
        wave: (t, n, g, k)=>0.43 * Math.sin(2 * Math.PI * (112 + k * 7) * t / (1 + t * 11)) * Math.exp(-37 * t) + (0.32 * g + 0.11 * n) * Math.exp(-26 * t) + 0.11 * n * Math.exp(-160 * t)
    },
    landing: {
        duration: 0.34,
        voices: 4,
        wave: (t, n, g, k)=>0.52 * Math.sin(2 * Math.PI * (76 + k * 5) * t / (1 + t * 9)) * Math.exp(-22 * t) + 0.29 * g * Math.exp(-13 * t) + 0.18 * n * Math.exp(-37 * Math.abs(t - 0.045))
    },
    takeoff: {
        duration: 0.28,
        voices: 3,
        wave: (t, n, g, k)=>(0.22 * n + 0.25 * g) * Math.exp(-19 * t) + 0.24 * Math.sin(t * (480 + 23 * k)) * Math.exp(-28 * t)
    },
    rail: {
        duration: 0.65,
        voices: 4,
        wave: (t, n, g, k)=>{
            const knock = (at, volume)=>{
                const age = t - at;
                return age < 0 ? 0 : volume * (0.47 * Math.sin(age * (2340 + k * 63)) + 0.28 * Math.sin(age * (1211 + k * 71)) + 0.25 * n) * Math.exp(-32 * age);
            };
            return knock(0, 0.62) + knock(0.13, 0.32) + knock(0.32, 0.17) + 0.04 * g * Math.exp(-9 * t);
        }
    },
    water: {
        duration: 0.55,
        voices: 3,
        wave: (t, n, g, k)=>(0.32 * n + 0.34 * g) * Math.exp(-11 * t) * (0.75 + 0.25 * Math.sin(t * (149 + k * 12)))
    },
    tack: {
        duration: 0.19,
        voices: 4,
        wave: (t, n, g, k)=>0.21 * g * Math.sin(Math.PI * Math.min(1, t / 0.18)) * Math.exp(-5 * t) + 0.12 * Math.sin(t * (850 + k * 88)) * n * Math.exp(-22 * Math.abs(t - 0.07))
    },
    breath: {
        duration: 0.5,
        voices: 4,
        wave: (t, n, g, k)=>(0.77 * g + 0.13 * n) * Math.sin(Math.PI * Math.min(1, t / 0.49)) * (0.67 + 0.33 * Math.sin(t * (73 + k * 11)))
    },
    neigh: {
        duration: 1.15,
        voices: 2,
        wave: (t, n, g, k)=>{
            const bend = 2 * Math.PI * ((270 + k * 20) * t + 45 * Math.sin(Math.PI * t) * t);
            return (0.42 * Math.sin(bend + 0.26 * Math.sin(t * 61)) + 0.16 * Math.sin(bend * 2.01) + 0.13 * g) * Math.sin(Math.PI * Math.min(1, t / 1.15)) * (0.5 + 0.5 * Math.abs(Math.sin(t * 17)));
        }
    },
    applause: {
        duration: 2,
        voices: 2,
        wave: (t, n, g, k)=>{
            const cluster = (time, rate)=>Math.exp(-19 * (time * rate % 1));
            const clusters = cluster(t, 11.6 + k) + cluster(t + 0.37, 17.4 - k) + cluster(t + 0.82, 9.2);
            return (0.6 * n + 0.4 * g) * clusters * Math.pow(Math.sin(Math.PI * t / 2), 0.85) * 0.26;
        }
    }
};
const hoofBeatOffsets = [
    [],
    [
        0.01,
        0.26,
        0.51,
        0.76
    ],
    [
        0.02,
        0.52
    ],
    [
        0.04,
        0.24,
        0.39
    ]
];
class ArenaSound {
    context;
    master;
    crowd;
    library = new Map();
    running = false;
    enabled = true;
    crowdEnabled = true;
    footPhase = 0;
    lastGait = 0;
    hoofNumber = 0;
    breathClock = 0;
    idleClock = 0;
    start() {
        if (!this.enabled) return;
        try {
            if (!this.context) {
                this.context = new AudioContext();
                const ctx = this.context;
                this.master = ctx.createGain();
                this.crowd = ctx.createGain();
                this.master.gain.value = this.enabled ? 0.83 : 0;
                this.crowd.gain.value = 0;
                if(ctx.createStereoPanner){
                    this.spatial=ctx.createStereoPanner();
                    this.crowd.connect(this.spatial).connect(this.master);
                }else this.crowd.connect(this.master);
                this.master.connect(ctx.destination);
                this.startCrowdLoop(ctx, this.crowd);
            }
            if (this.context.state === 'suspended') void this.context.resume().catch(()=>undefined);
        } catch  {}
    }
    startCrowdLoop(ctx, target) {
        const crowdBuffer = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate);
        const data = crowdBuffer.getChannelData(0);
        let hiss = 0, bass = 0;
        for(let i = 0; i < data.length; i++){
            const seconds = i / ctx.sampleRate;
            hiss = hiss * 0.82 + (Math.random() * 2 - 1) * 0.18;
            bass = bass * 0.975 + hiss * 0.025;
            const chatter = Math.sin(seconds * 163 * Math.PI * 2) * Math.sin(seconds * 2.8);
            const envelope = Math.min(1, i / 600, (data.length - i) / 600);
            data[i] = envelope * (hiss * 0.35 + bass * (0.55 + 0.25 * Math.sin(seconds * 4)) + bass * chatter * 0.28);
        }
        const source = ctx.createBufferSource(), tone = ctx.createBiquadFilter();
        tone.type = 'lowpass';
        tone.frequency.value = 1250;
        source.buffer = crowdBuffer;
        source.loop = true;
        source.connect(tone).connect(target);
        source.start();
    }
    settings(enabled, crowdEnabled, riding) {
        this.enabled = enabled;
        this.crowdEnabled = crowdEnabled;
        this.running = riding;
        const ctx = this.context;
        if (!ctx || !this.master) return;
        this.master.gain.setTargetAtTime(enabled ? 0.83 : 0, ctx.currentTime, 0.045);
        if (!riding || !crowdEnabled) this.crowd?.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
    }
    reset() {
        this.footPhase = 0;
        this.lastGait = 0;
        this.hoofNumber = 0;
        this.breathClock = 0;
        this.idleClock = 0;
    }
    play(effect, volume = 1, pan = 0) {
        const ctx = this.context;
        if (!this.enabled || !ctx || !this.master || ctx.state !== 'running') return;
        if (effect === 'applause' && !this.crowdEnabled) return;
        if (!this.library.has(effect)) {
            const design = effectDesigns[effect];
            this.library.set(effect, Array.from({
                length: design.voices
            }, (_, k)=>{
                const sample = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * design.duration), ctx.sampleRate);
                const data = sample.getChannelData(0);
                let grit = 0;
                for(let i = 0; i < data.length; i++){
                    const n = Math.random() * 2 - 1;
                    grit = grit * 0.79 + n * 0.21;
                    const taper = Math.min(1, i / 18, (data.length - i) / 250);
                    data[i] = taper * design.wave(i / ctx.sampleRate, n, grit, k);
                }
                return sample;
            }));
        }
        const sounds = this.library.get(effect);
        const source = ctx.createBufferSource(), gain = ctx.createGain();
        source.buffer = sounds[Math.floor(Math.random() * sounds.length)];
        source.playbackRate.value = 0.92 + Math.random() * 0.17;
        gain.gain.value = volume;
        source.connect(gain);
        if (pan && typeof ctx.createStereoPanner === 'function') {
            const stereo = ctx.createStereoPanner();
            stereo.pan.value = pan;
            gain.connect(stereo).connect(this.master);
        } else gain.connect(this.master);
        source.start();
    }
    bell(repeated = false) {
        const ctx = this.context;
        if (!this.enabled || !ctx || !this.master) return;
        if (ctx.state === 'suspended') {
            void ctx.resume().then(()=>{
                if (ctx.state === 'running' && this.running) this.bell(repeated);
            }).catch(()=>undefined);
            return;
        }
        if (ctx.state !== 'running') return;
        for (const delay of repeated ? [
            0,
            0.25,
            0.54
        ] : [
            0
        ])for (const [frequency, volume] of [
            [
                748,
                0.075
            ],
            [
                1841,
                0.025
            ],
            [
                2497,
                0.012
            ]
        ]){
            const at = ctx.currentTime + delay, tone = ctx.createOscillator(), envelope = ctx.createGain();
            tone.frequency.value = frequency;
            envelope.gain.setValueAtTime(volume, at);
            envelope.gain.exponentialRampToValueAtTime(0.001, at + 0.3);
            tone.connect(envelope).connect(this.master);
            tone.start(at);
            tone.stop(at + 0.33);
        }
    }
    hoof(surface, gait, foot, heavy = false) {
        const sound = surface === 'indoor' ? 'hoof-indoor' : surface === 'wet' ? 'hoof-wet' : 'hoof';
        this.play(sound, heavy ? 0.48 : gait === 3 ? 0.31 : gait === 2 ? 0.25 : 0.16, foot % 2 ? -0.22 : 0.22);
        if (foot % 3 === 0 && !heavy) this.play('tack', 0.12);
    }
    update(dt, speed, gait, stride, airborne, standDistance, warmup, synced = false, surface = 'sand') {
        const ctx = this.context;
        if (!this.enabled || !this.running || !ctx || ctx.state !== 'running') return;
        const crowdLevel = this.crowdEnabled && !warmup ? 0.019 + 0.075 / (1 + standDistance / 14) : 0;
        const crowdGain = this.crowd?.gain;
        if (crowdGain && Math.abs(crowdGain.value - crowdLevel) > 0.004) crowdGain.setTargetAtTime(crowdLevel, ctx.currentTime, 0.18);
        if (gait !== this.lastGait || airborne) this.footPhase = 0;
        this.lastGait = gait;
        if (airborne) return;
        if (speed < 0.25 || !gait) {
            this.idleClock += dt;
            if (this.idleClock > 8) {
                this.play('neigh', 0.085);
                this.idleClock = 0;
            }
            return;
        }
        this.idleClock = 0;
        const strideMeters = gait === 3 ? stride : gait === 2 ? 2.1 : 1.55;
        const from = this.footPhase, to = from + speed * dt / strideMeters;
        this.footPhase = to % 1;
        for (const offset of hoofBeatOffsets[gait]){
            const beat = offset > from ? offset : offset + 1;
            if (beat > to) continue;
            const foot = this.hoofNumber++;
            if (!synced) this.hoof(surface, gait, foot);
        }
        this.breathClock += dt;
        if (this.breathClock > (gait === 3 ? 1.7 : 3.25)) {
            this.play('breath', gait === 3 ? 0.19 : 0.12);
            this.breathClock = 0;
        }
    }
}


const margin = 3;
function mapCoordinates(canvas, x, z) {
    const scale = Math.min(canvas.width / ((bounds.x + margin) * 2), canvas.height / ((bounds.z + margin) * 2));
    return {
        x: canvas.width / 2 + x * scale,
        y: canvas.height / 2 + z * scale,
        scale
    };
}
function mapPoint(canvas, event) {
    const frame = canvas.getBoundingClientRect();
    const origin = mapCoordinates(canvas, 0, 0);
    return {
        x: ((event.clientX - frame.left) * canvas.width / frame.width - origin.x) / origin.scale,
        z: ((event.clientY - frame.top) * canvas.height / frame.height - origin.y) / origin.scale
    };
}
function drawMap(canvas, course, options) {
    const ctx = canvas.getContext('2d');
    const ratio = canvas.width / 224, center = mapCoordinates(canvas, 0, 0);
    const xy = (g)=>mapCoordinates(canvas, g.x, g.z);
    ctx.fillStyle = '#283b32';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const edge = xy({
        x: -bounds.x,
        z: -bounds.z
    });
    ctx.fillStyle = '#d7bd94';
    ctx.fillRect(edge.x, edge.y, bounds.x * center.scale * 2, bounds.z * center.scale * 2);
    if (options.edit) {
        ctx.strokeStyle = '#695a4440';
        ctx.lineWidth = ratio * 0.6;
        for(let x = -40; x <= 40; x += 10){
            ctx.beginPath();
            ctx.moveTo(xy({
                x,
                z: 0
            }).x, edge.y);
            ctx.lineTo(xy({
                x,
                z: 0
            }).x, canvas.height - edge.y);
            ctx.stroke();
        }
        for(let z = -50; z <= 50; z += 10){
            ctx.beginPath();
            ctx.moveTo(edge.x, xy({
                x: 0,
                z
            }).y);
            ctx.lineTo(canvas.width - edge.x, xy({
                x: 0,
                z
            }).y);
            ctx.stroke();
        }
    }
    if (course.allowed||options.edit) {
        if (options.route !== false) {
            const points = routePoints(course).map(xy);
            ctx.strokeStyle = '#635440';
            ctx.lineWidth = ratio;
            ctx.setLineDash([
                3 * ratio,
                2 * ratio
            ]);
            ctx.beginPath();
            points.forEach((point, i)=>{
                if (!i) ctx.moveTo(point.x, point.y);
                else ctx.lineTo(point.x, point.y);
            });
            ctx.stroke();
            ctx.setLineDash([]);
        }
        const gates = [
            [
                course.start,
                'S',
                '#215d4e'
            ],
            [
                course.finish,
                'M',
                '#9c4938'
            ]
        ];
        if (course.phase) gates.push([
            course.phase.line,
            'II',
            '#355982'
        ]);
        for (const [gate, label, color] of gates){
            const { x, y } = xy(gate);
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(x, y, 7 * ratio, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.font = 'bold ' + 9 * ratio + 'px system-ui';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, x, y);
        }
    }
    course.obstacles.forEach((ob)=>{
        const { x, y } = xy(ob), spec = specFor(ob);
        const highlighted = options.selected?.num === ob.num || options.next === ob;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(ob.a);
        const w = spec.width * center.scale;
        ctx.strokeStyle = highlighted ? '#236749' : '#4f4437';
        ctx.fillStyle = ob.kind === 'water' ? '#3d8d9f' : highlighted ? '#236749' : '#695142';
        ctx.lineWidth = highlighted ? 2 * ratio : ratio;
        ctx.fillRect(-w / 2, -ratio * 1.6, w, ratio * 3.2);
        ctx.fillStyle = '#fff8ed';
        ctx.fillRect(-w / 2 - ratio, -ratio * 2.4, ratio * 2.3, ratio * 4.8);
        ctx.fillStyle = '#a64132';
        ctx.fillRect(w / 2, -ratio * 2.4, ratio * 2.3, ratio * 4.8);
        ctx.beginPath();
        ctx.moveTo(0, ratio * 12);
        ctx.lineTo(0, ratio * 4.5);
        ctx.lineTo(-ratio * 2.7, ratio * 7.5);
        ctx.moveTo(0, ratio * 4.5);
        ctx.lineTo(ratio * 2.7, ratio * 7.5);
        ctx.stroke();
        ctx.restore();
        ctx.font = (highlighted ? 'bold ' : '') + 9 * ratio + 'px system-ui';
        ctx.fillStyle = highlighted ? '#16452f' : '#332c21';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const label = xy(atDistance(ob, 4));
        ctx.fillText(ob.num, label.x, label.y);
    });
    if (options.player) {
        const player = xy(options.player);
        ctx.save();
        ctx.translate(player.x, player.y);
        ctx.rotate(options.player.a);
        ctx.fillStyle = '#27548b';
        ctx.strokeStyle = '#fff6db';
        ctx.lineWidth = ratio;
        ctx.beginPath();
        ctx.moveTo(0, -6 * ratio);
        ctx.lineTo(4 * ratio, 4 * ratio);
        ctx.lineTo(-4 * ratio, 4 * ratio);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }
}




const materials = new Map();
function matte(color) {
    if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({
        color,
        roughness: 0.87
    }));
    return materials.get(color);
}
const cube = new T.BoxGeometry();
const round = new T.SphereGeometry(1, 16, 11);
const tube = new T.CylinderGeometry(1, 1, 1, 16);
const wood = 0x69513e, cream = 0xe9ddd0, dark = 0x303d38, brass = 0xf0cd75;
function mesh(parent, geometry, color, x, y, z, sx, sy, sz) {
    const m = new T.Mesh(geometry, matte(color));
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
}
const box = (g, c, x, y, z, w, h, d)=>mesh(g, cube, c, x, y, z, w, h, d);
const oval = (g, c, x, y, z, w, h, d)=>mesh(g, round, c, x, y, z, w, h, d);
function group(parent, x = 0, y = 0, z = 0) {
    const node = new T.Group();
    node.position.set(x, y, z);
    parent.add(node);
    return node;
}
function beam(parent, c, from, to, radius) {
    const delta = to.clone().sub(from);
    const midpoint = from.clone().lerp(to, 0.5);
    const m = mesh(parent, tube, c, midpoint.x, midpoint.y, midpoint.z, radius, delta.length(), radius);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize());
    return m;
}
const v = (x, y, z)=>new T.Vector3(x, y, z);
const horseBuilds = [
    {
        barrel: 1.01,
        length: 1,
        neck: 1.02,
        head: 1,
        legs: 1,
        muzzle: 0x726564,
        white: 0.10,
        socks: [
            false,
            false,
            false,
            true
        ]
    },
    {
        barrel: 0.97,
        length: 1.02,
        neck: 1,
        head: 1.03,
        legs: 1.02,
        muzzle: 0x715048,
        white: 0.32,
        socks: [
            false,
            true,
            true,
            false
        ]
    },
    {
        barrel: 0.93,
        length: 1.05,
        neck: 1.07,
        head: 0.97,
        legs: 1.05,
        muzzle: 0x393336,
        white: 0.06,
        socks: [
            false,
            false,
            false,
            false
        ]
    },
    {
        barrel: 1.13,
        length: 1.09,
        neck: 1.01,
        head: 1.05,
        legs: 1.02,
        muzzle: 0x49332b,
        white: 0.08,
        socks: [
            false,
            false,
            false,
            false
        ]
    },
    {
        barrel: 1.01,
        length: 1.07,
        neck: 1.08,
        head: 0.97,
        legs: 1.055,
        muzzle: 0x76604d,
        white: 0.01,
        socks: [
            false,
            false,
            false,
            false
        ]
    },
    {
        barrel: 1.15,
        length: 0.93,
        neck: 0.90,
        head: 1.04,
        legs: 0.88,
        muzzle: 0x8e695c,
        white: 0.21,
        socks: [
            true,
            false,
            false,
            true
        ]
    }
];
function horseLoft(rings, sides = 32) {
    const positions = [], normals = [], uv = [];
    const subdivisions = classic ? 4 : 6;
    const rowCount = (rings.length - 1) * subdivisions;
    const sample = (row, column)=>{
        const n = Math.min(rowCount, Math.max(0, row)) / subdivisions;
        const i = Math.min(rings.length - 2, Math.floor(n));
        const t = n - i;
        const ring = rings[i].map((a, k)=>{
            const b = rings[i + 1][k];
            if (classic && k === 0) return a + (b - a) * t;
            const before = rings[Math.max(0, i - 1)][k], after = rings[Math.min(rings.length - 1, i + 2)][k];
            const start = (b - before) * 0.5;
            const end = (after - a) * 0.5;
            return a + start * t + (3 * (b - a) - 2 * start - end) * t * t + (2 * (a - b) + start + end) * t * t * t;
        });
        const theta = column / sides * Math.PI * 2;
        const y = Math.sin(theta);
        return v(Math.cos(theta) * Math.max(0.002, ring[2]), ring[1] + y * Math.max(0.002, y > 0 ? ring[3] : ring[4]), ring[0]);
    };
    const points = Array.from({
        length: rowCount + 1
    }, (_, row)=>Array.from({
            length: sides + 1
        }, (_, column)=>{
            const point = sample(row, column);
            const circle = sample(row, column + 1).sub(sample(row, column - 1));
            const along = sample(row + 1, column).sub(sample(row - 1, column));
            return {
                point,
                normal: circle.cross(along).normalize()
            };
        }));
    const write = (row, col)=>{
        const { point, normal } = points[row][col];
        positions.push(point.x, point.y, point.z);
        normals.push(normal.x, normal.y, normal.z);
        uv.push(col / sides, row / rowCount);
    };
    if(!classic){
        const index=[];
        for(let row=0;row<=rowCount;row++)for(let col=0;col<=sides;col++){
            write(row,col);
            if(row===rowCount||col===sides)continue;
            const a=row*(sides+1)+col,b=a+sides+1;
            index.push(a,a+1,b+1,a,b+1,b);
        }
        return new T.BufferGeometry().setIndex(index)
            .setAttribute('position',new T.Float32BufferAttribute(positions,3))
            .setAttribute('normal',new T.Float32BufferAttribute(normals,3))
            .setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    }
    for(let row = 0; row < rowCount; row++)for(let col = 0; col < sides; col++){
        write(row, col);
        write(row, col + 1);
        write(row + 1, col + 1);
        write(row, col);
        write(row + 1, col + 1);
        write(row + 1, col);
    }
    return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(positions, 3)).setAttribute('normal', new T.Float32BufferAttribute(normals, 3)).setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
}
const barrelGeometry = horseLoft([
    [
        -0.94,
        0.06,
        0.015,
        0.015,
        0.015
    ],
    [
        -0.84,
        0.06,
        0.23,
        0.26,
        0.24
    ],
    [
        -0.63,
        0.09,
        0.34,
        0.40,
        0.38
    ],
    [
        -0.42,
        0.07,
        0.365,
        0.36,
        0.405
    ],
    [
        -0.10,
        0.02,
        0.375,
        0.375,
        0.37
    ],
    [
        0.20,
        0.018,
        0.342,
        0.365,
        0.34
    ],
    [
        0.43,
        0.045,
        0.36,
        0.37,
        0.36
    ],
    [
        0.68,
        0.085,
        0.39,
        0.365,
        0.385
    ],
    [
        0.87,
        0.085,
        0.31,
        0.28,
        0.27
    ],
    [
        1.01,
        0.10,
        0.15,
        0.14,
        0.13
    ],
    [
        1.067,
        0.14,
        0.01,
        0.015,
        0.018
    ]
]);
const neckGeometry = horseLoft([
    [
        -0.66,
        0.70,
        0.016,
        0.015,
        0.02
    ],
    [
        -0.53,
        0.73,
        0.11,
        0.095,
        0.145
    ],
    [
        -0.38,
        0.58,
        0.139,
        0.195,
        0.245
    ],
    [
        -0.19,
        0.385,
        0.197,
        0.27,
        0.335
    ],
    [
        0.0,
        0.16,
        0.245,
        0.31,
        0.43
    ],
    [
        0.18,
        0.04,
        0.27,
        0.26,
        0.34
    ],
    [
        0.32,
        0.045,
        0.215,
        0.22,
        0.25
    ],
    [
        0.42,
        0.08,
        0.025,
        0.025,
        0.025
    ]
]);
const headGeometry = horseLoft([
    [
        -0.53,
        -0.013,
        0.01,
        0.024,
        0.025
    ],
    [
        -0.47,
        0.0,
        0.097,
        0.066,
        0.073
    ],
    [
        -0.37,
        0.0,
        0.124,
        0.085,
        0.090
    ],
    [
        -0.23,
        0.016,
        0.103,
        0.091,
        0.103
    ],
    [
        -0.08,
        0.027,
        0.116,
        0.105,
        0.147
    ],
    [
        0.07,
        0.027,
        0.155,
        0.131,
        0.166
    ],
    [
        0.20,
        0.06,
        0.137,
        0.136,
        0.105
    ],
    [
        0.29,
        0.052,
        0.035,
        0.062,
        0.05
    ],
    [
        0.33,
        0.048,
        0.003,
        0.005,
        0.005
    ]
]);
const earGeometry = horseLoft([
    [
        0,
        0,
        0.029,
        0.027,
        0.029
    ],
    [
        0.053,
        0,
        0.056,
        0.029,
        0.033
    ],
    [
        0.126,
        0,
        0.042,
        0.023,
        0.027
    ],
    [
        0.194,
        0.004,
        0.017,
        0.011,
        0.013
    ],
    [
        0.22,
        0.005,
        0.002,
        0.002,
        0.002
    ]
], 12);
const hoofGeometry = horseLoft([
    [
        -0.126,
        -0.045,
        0.005,
        0.006,
        0.008
    ],
    [
        -0.102,
        -0.038,
        0.060,
        0.045,
        0.041
    ],
    [
        -0.05,
        -0.021,
        0.083,
        0.067,
        0.055
    ],
    [
        0.015,
        -0.018,
        0.079,
        0.069,
        0.058
    ],
    [
        0.072,
        -0.022,
        0.060,
        0.058,
        0.054
    ],
    [
        0.094,
        -0.043,
        0.008,
        0.01,
        0.01
    ]
], 14);
const crestGeometry = horseLoft([
    [
        -0.59,
        0.79,
        0.009,
        0.013,
        0.018
    ],
    [
        -0.48,
        0.80,
        0.063,
        0.086,
        0.04
    ],
    [
        -0.33,
        0.72,
        0.082,
        0.08,
        0.055
    ],
    [
        -0.12,
        0.57,
        0.087,
        0.077,
        0.065
    ],
    [
        0.11,
        0.40,
        0.069,
        0.066,
        0.056
    ],
    [
        0.28,
        0.29,
        0.018,
        0.026,
        0.025
    ]
], 12);
const tailGeometry = horseLoft([
    [
        -0.06,
        0.0,
        0.029,
        0.023,
        0.029
    ],
    [
        0.025,
        -0.035,
        0.082,
        0.060,
        0.065
    ],
    [
        0.13,
        -0.22,
        0.12,
        0.11,
        0.13
    ],
    [
        0.25,
        -0.48,
        0.105,
        0.15,
        0.15
    ],
    [
        0.36,
        -0.78,
        0.081,
        0.16,
        0.17
    ],
    [
        0.49,
        -1.02,
        0.05,
        0.10,
        0.105
    ],
    [
        0.61,
        -1.13,
        0.003,
        0.007,
        0.008
    ]
], 14);
const shoulderGeometry = horseLoft([
    [
        -0.20,
        -0.02,
        0.003,
        0.01,
        0.01
    ],
    [
        -0.09,
        -0.01,
        0.095,
        0.14,
        0.12
    ],
    [
        0.08,
        -0.018,
        0.123,
        0.154,
        0.121
    ],
    [
        0.27,
        -0.012,
        0.108,
        0.122,
        0.097
    ],
    [
        0.45,
        0.007,
        0.073,
        0.074,
        0.069
    ],
    [
        0.63,
        0.014,
        0.065,
        0.067,
        0.071
    ],
    [
        0.72,
        0.014,
        0.003,
        0.009,
        0.009
    ]
], 16);
const haunchGeometry = horseLoft([
    [
        -0.20,
        0.0,
        0.003,
        0.013,
        0.019
    ],
    [
        -0.09,
        -0.048,
        0.13,
        0.191,
        0.13
    ],
    [
        0.10,
        -0.054,
        0.164,
        0.22,
        0.14
    ],
    [
        0.29,
        -0.067,
        0.134,
        0.157,
        0.12
    ],
    [
        0.48,
        -0.036,
        0.089,
        0.090,
        0.095
    ],
    [
        0.65,
        0.006,
        0.070,
        0.067,
        0.067
    ],
    [
        0.74,
        0.01,
        0.003,
        0.01,
        0.01
    ]
], 16);
const cannonGeometry = horseLoft([
    [
        -0.079,
        0.008,
        0.003,
        0.01,
        0.01
    ],
    [
        -0.032,
        0.011,
        0.064,
        0.076,
        0.067
    ],
    [
        0.068,
        0.016,
        0.064,
        0.074,
        0.059
    ],
    [
        0.19,
        0.005,
        0.044,
        0.051,
        0.046
    ],
    [
        0.405,
        -0.003,
        0.048,
        0.052,
        0.046
    ],
    [
        0.56,
        -0.008,
        0.058,
        0.062,
        0.054
    ],
    [
        0.615,
        -0.011,
        0.044,
        0.048,
        0.040
    ],
    [
        0.65,
        -0.011,
        0.004,
        0.008,
        0.008
    ]
], 14);
const padGeometry = horseLoft([
    [
        -0.40,
        0.12,
        0.005,
        0.011,
        0.011
    ],
    [
        -0.345,
        0.116,
        0.028,
        0.21,
        0.12
    ],
    [
        -0.20,
        0.103,
        0.034,
        0.25,
        0.15
    ],
    [
        0.055,
        0.118,
        0.036,
        0.237,
        0.173
    ],
    [
        0.275,
        0.132,
        0.036,
        0.208,
        0.18
    ],
    [
        0.375,
        0.144,
        0.031,
        0.167,
        0.165
    ],
    [
        0.432,
        0.159,
        0.01,
        0.096,
        0.122
    ],
    [
        0.458,
        0.18,
        0.003,
        0.005,
        0.005
    ]
], 14);
const flapGeometry = horseLoft([
    [
        -0.285,
        0.16,
        0.004,
        0.007,
        0.009
    ],
    [
        -0.243,
        0.147,
        0.037,
        0.13,
        0.14
    ],
    [
        -0.14,
        0.15,
        0.048,
        0.19,
        0.179
    ],
    [
        0.015,
        0.151,
        0.047,
        0.189,
        0.177
    ],
    [
        0.13,
        0.185,
        0.04,
        0.186,
        0.15
    ],
    [
        0.23,
        0.255,
        0.018,
        0.10,
        0.065
    ],
    [
        0.25,
        0.289,
        0.004,
        0.01,
        0.01
    ]
], 12);
const coatMaterials = new Map();
function horseCoat(horse, build, part) {
    const key = horse.name + '/' + part;
    const reused = coatMaterials.get(key);
    if (reused) return reused;
    const canvas = document.createElement('canvas');
    canvas.width = 384;
    canvas.height = 288;
    const ctx = canvas.getContext('2d');
    const rng = seeded(107 + horses.indexOf(horse) * 17);
    const bodyColor = [
        horse.color >> 16 & 255,
        horse.color >> 8 & 255,
        horse.color & 255
    ];
    const muzzle = [
        build.muzzle >> 16 & 255,
        build.muzzle >> 8 & 255,
        build.muzzle & 255
    ];
    const pixels=ctx.createImageData(384,288);
    for(let y = 0; y < 288; y++)for(let x = 0; x < 384; x++){
        const v = 1 - y / 287, u = x / 384;
        const vertical = Math.sin(u * Math.PI * 2);
        const cheek = part === 'head' ? Math.max(0, 1 - v / 0.36) : 0;
        const grain = (rng() - 0.5) * 6 + Math.sin(x * 1.7 + y * .21 + Math.sin(y*.045)*3) * 2.4 + Math.sin(u*19+v*12)*2;
        const dapple = horse.name === 'Luna' && part === 'barrel' ? 9 * Math.cos(x * 0.107 + Math.sin(y * 0.13)) * Math.cos(y * 0.13) : 0;
        const stripe = part === 'head' && v > 0.24 && v < 0.87 && Math.abs(u - 0.25 - Math.sin(v * 17) * 0.003) < build.white * 0.22 * Math.sin((v - 0.24) / 0.63 * Math.PI) * (build.white < 0.12 && v < 0.60 ? 0 : 1);
        const flank = Math.cos(2*Math.PI*u);
        const contour = part==='barrel'
            ? flank*flank*(.09*Math.cos(v*12-1.6)-.095*Math.exp(-((v-.64)**2)*130)-.09*Math.exp(-((v-.34)**2)*90))
            : .036*Math.cos(v*15+vertical*3);
        const tint = bodyColor.map((c, i)=>stripe ? 221 - i * 7 + grain : Math.max(0, (c * (1 - cheek) + muzzle[i] * cheek) * (0.94 + 0.16 * vertical + contour) + grain + dapple));
        const idx=(y*384+x)*4;
        pixels.data[idx]=tint[0];pixels.data[idx+1]=tint[1];pixels.data[idx+2]=tint[2];pixels.data[idx+3]=255;
    }
    ctx.putImageData(pixels,0,0);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    const material = new T.MeshStandardMaterial({
        color: 0xffffff,
        map,
        roughness: part==='head'?.54:.61
    });
    if(!classic){
        map.anisotropy=4;
        material.bumpMap=map;
        material.bumpScale=.003;
    }
    coatMaterials.set(key, material);
    return material;
}
function mixHorseColor(base, tint, weight) {
    return [
        16,
        8,
        0
    ].reduce((color, shift)=>color | Math.round((base >> shift & 255) * (1 - weight) + (tint >> shift & 255) * weight) << shift, 0);
}
function poseGroundLeg(leg, reach, lift, rise) {
    const { hip, knee, hoof, upper, lower } = leg;
    const down = Math.max(0.35, leg.standing + rise - lift);
    const distance = Math.min(upper + lower - 0.002, Math.hypot(reach, down));
    const kneeAngle = Math.acos(Math.max(-1, Math.min(1, (distance * distance - upper * upper - lower * lower) / (2 * upper * lower)))) * (leg.back ? 1 : -1);
    hip.rotation.x = Math.atan2(-reach, down) - Math.atan2(lower * Math.sin(kneeAngle), upper + lower * Math.cos(kneeAngle));
    knee.rotation.x = kneeAngle;
    hoof.rotation.x = -hip.rotation.x - kneeAngle + lift * (leg.back ? -0.5 : 0.8);
}
function animateGroundLeg(leg, cycle, contact, gait, strength, rise, stride=0, size=1) {
    const phase = ((cycle - contact) % 1 + 1) % 1;
    const [reach,lift,flex]=foot(phase,gait,leg.back,contact,strength,stride,size);
    poseGroundLeg(leg,reach,lift,rise);
    leg.hoof.rotation.x+=flex;
}
function parentPoint(node, point) {
    const { x, y, z } = node.rotation;
    const sx = point.x * node.scale.x, sy = point.y * node.scale.y, sz = point.z * node.scale.z;
    const ax = Math.cos(z) * sx - Math.sin(z) * sy;
    const ay = Math.sin(z) * sx + Math.cos(z) * sy;
    const bx = Math.cos(y) * ax + Math.sin(y) * sz;
    const bz = -Math.sin(y) * ax + Math.cos(y) * sz;
    return v(bx + node.position.x, Math.cos(x) * ay - Math.sin(x) * bz + node.position.y, Math.sin(x) * ay + Math.cos(x) * bz + node.position.z);
}
function joint(segment,from,to){
    const d=to.clone().sub(from);
    segment.position.set((from.x+to.x)/2,(from.y+to.y)/2,(from.z+to.z)/2);
    segment.scale.y=d.length();
    segment.quaternion.setFromUnitVectors(v(0,1,0),d.normalize());
}
function poseReins(model) {
    for (const [i, rein] of model.reins.entries()){
        const side = i ? 1 : -1;
        const limb=model.limbs[i], lean=Math.max(0,-model.rider.rotation.x);
        const follow=.047*Math.sin(model.neck.rotation.x);
        const hand=v(side*(.205+.049*lean),.31+.085*lean-follow,-.31-.148*lean+follow);
        // Keep the forearm aimed towards the bit as the hip closes.
        const shoulder=character.male?.211:.188;
        const elbow=v(side*(shoulder+.028),.34+.086*lean,.011-.068*lean);
        joint(limb.upper,v(side*shoulder,.57,-.013),elbow);
        joint(limb.lower,elbow,hand);
        limb.glove.rotation.x=.32+.23*lean;
        limb.foot.rotation.x=.113+.085*lean;
        limb.glove.position.set(hand.x,hand.y,hand.z);
        limb.elbow.position.set(elbow.x,elbow.y,elbow.z);
        const hip=parentPoint(model.rider,v(side*.124,.121,0));
        const knee=v(side*.421*model.width,.315+.058*lean,-.155-.073*lean);
        const ankle=v(side*.447*model.width,-.022,.094);
        joint(limb.thigh,hip,knee);joint(limb.calf,knee,ankle);
        limb.knee.position.set(knee.x,knee.y,knee.z);
        const from = parentPoint(model.rider, hand);
        const to = parentPoint(model.neck, parentPoint(model.head, v(side * 0.139, -0.061, -0.327)));
        const guide=from.clone().lerp(to,.55);
        const midline=parentPoint(model.neck,v(0,.45,-.26)).x;
        guide.x=midline+side*Math.max(.237*model.width,side*(guide.x-midline));
        guide.y-=.036*(1-lean);
        joint(rein.children[0],from,guide);
        joint(rein.children[1],guide,to);
    }
}
let santaMode=false;
function santaToday() {
    return new Intl.DateTimeFormat('sv-SE', {
        timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit'
    }).format(new Date()).endsWith('-12-06');
}
const limbShapes=classic?null:[
    [[0,-.806],[.40,-.79],[.73,-.74],[.95,-.66],[1.08,-.55],[1.11,-.44],[1.08,-.28],[1.02,-.13],[.91,.15],[.86,.42],[.79,.52]],
    [[1.14,-.52],[1.11,-.26],[1,.04],[.79,.35],[.86,.48],[.85,.51]],
    [[1.09,-.56],[1.15,-.36],[1.12,-.22],[.98,.14],[.86,.33],[.91,.5]],
    [[1.19,-.52],[1.21,-.46],[1.08,-.42],[1.14,-.18],[1.1,.04],[.83,.34],[.93,.52]]
].map(points=>new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),16));
const bitShape=classic?null:new T.TorusGeometry(.032,.005,7,24);
function horseModel(parent, horse, clothing = defaultEquipment) {
const festive=santaMode&&santaToday();
    const breedIndex=horses.indexOf(horse);
    const base=horseBuilds[[0,1,2,3,4,5,4,3,0,2][breedIndex]]??horseBuilds[1];
    const build=breedIndex<6?base:{...base,...[
        {barrel:.965,neck:1.04,legs:1.015,length:.97},
        {barrel:1.075,neck:1.06,legs:1.045,length:1.07},
        {barrel:.99,neck:1.01,legs:1.035,length:1.015},
        {barrel:.975,neck:1.075,legs:1.04,length:1.03}
    ][breedIndex-6]};
    const root = group(parent);
    root.scale.set(horse.size, horse.size, horse.size);
    const standingHeight = 1.33 * build.legs;
    const bone=(parent,x,y,z)=>{
        if(classic)return group(parent,x,y,z);
        const joint=new T.Bone();joint.position.set(x,y,z);parent.add(joint);return joint;
    };
    const body = bone(root, 0, standingHeight);
    const c = horse.color, m = horse.mane;
    const saddle = saddles[clothing.saddle], cloth = saddlecloths[clothing.cloth], outfit = festive ? {jacket:0xb51d29,trim:0xfff6e5,breeches:0xb51d29} : riderOutfits[clothing.outfit];
    if(classic){
        const hide = mesh(body, barrelGeometry, c, 0, 0, 0, build.barrel, 1, build.length);
        hide.material = horseCoat(horse, build, 'barrel');
    }
    const neck = bone(body, 0, 0.10, -0.61 * build.length);
    if(classic){
        const neckSkin = mesh(neck, neckGeometry, c, 0, 0, 0, build.barrel, build.neck, 1);
        neckSkin.material = horseCoat(horse, build, 'neck');
    mesh(neck, crestGeometry, m, 0, 0, 0, horse.name === 'Figa' ? 1.33 : 1, build.neck, 1);
    }
    neck.locks=[];
    const neckLocks = !classic ? 0 : horse.name === 'Figa' ? 15 : 11;
    for(let i = 0; i < neckLocks; i++){
        const t = i / neckLocks;
        const strand = oval(neck, i % 3 === 0 ? mixHorseColor(m, 0xe5d3b1, 0.10) : m, 0.053 + 0.09 * t, (0.66 - t * 0.37) * build.neck, -0.49 + t * 0.74, 0.042, 0.13 + (horse.name === 'Figa' ? 0.04 : 0), 0.078);
        neck.locks.push(strand);strand.rotation.set(0.35 - t * 0.30, 0, 0.23);
    }
    const head = bone(neck, 0, 0.74 * build.neck, -0.56);
    head.scale.set(build.head, build.head, build.head);
    head.rotation.x = -.67;
    if(classic){
        const headSkin = mesh(head, headGeometry, c, 0, 0, 0, 1, 1, 1);
        headSkin.material = horseCoat(horse, build, 'head');
    }
    const ears = [];
    const bridleColor = saddle.leather;
    head.blinks=[];
    const darkEye = horse.name === 'Luna' ? 0x292321 : 0x2a1812;
    head.breath=[];
    for (const side of [
        -1,
        1
    ]){
        const eyeLid = oval(head, mixHorseColor(c, 0x241816, 0.38), side * 0.141, 0.093, 0.028, 0.02, 0.028, 0.048);
        eyeLid.rotation.x = -0.18;head.blinks.push(eyeLid);
        oval(head, darkEye, side * 0.155, 0.094, 0.025, 0.013, 0.019, 0.033);
        oval(head, 0x171310, side*.166,.094,.024,.003,.009,.023);
        oval(head, 0xe7d8bd, side*.168,.102,.016,.002,.0028,.006);
        oval(head, 0xb9a388, side * 0.165, 0.104, 0.008, 0.0035, 0.0065, 0.007);
        const ear = group(head, side * 0.077, 0.102, 0.158);
        ear.rotation.x = 0.63;
        ear.rotation.z = -side * 0.17;
        ear.scale.y=.89;
        mesh(ear, earGeometry, c, 0, 0, 0, 1, 1, 1).rotation.x = -Math.PI / 2;
        oval(ear, mixHorseColor(build.muzzle, 0xc98d78, 0.24), 0, 0.103, -0.022, 0.032, 0.067, 0.012).rotation.x = 0.13;
        ears.push(ear);
        const nostril = oval(head, mixHorseColor(build.muzzle, 0x2b211f, 0.35), side * 0.109, 0.033, -0.426, 0.021, 0.032, 0.05);
        nostril.rotation.y = side * 0.40;
        head.breath.push(nostril);
        oval(head, 0x2b211f, side * 0.12, 0.037, -0.43, 0.014, 0.021, 0.036).rotation.y = side * 0.40;
        beam(head, mixHorseColor(build.muzzle, 0x291e1a, 0.50), v(side * 0.076, -0.055, -0.478), v(side * 0.105, -0.057, -0.327), 0.007);
        beam(head, bridleColor, v(side * 0.113, 0.118, 0.156), v(side * 0.164, 0.015, 0.09), 0.012);
        beam(head, bridleColor, v(side * 0.164, 0.015, 0.09), v(side * 0.139, -0.061, -0.327), 0.012);
        beam(head, bridleColor, v(side * 0.122, -0.075, -0.322), v(side * 0.115, 0.055, -0.343), 0.013);
        beam(head, bridleColor, v(side * 0.115, 0.055, -0.343), v(0, 0.089, -0.35), 0.014);
        beam(head, bridleColor, v(side * 0.113, 0.118, 0.156), v(0, 0.174, 0.136), 0.016);
        oval(head, 0xbab6a5, side * 0.131, -0.061, -0.327, 0.01, 0.025, 0.026);
        oval(head, bridleColor, side * 0.139, -0.061, -0.327, 0.008, 0.013, 0.014);
    }
    if(!classic)mane(neck,head,horse,build);
    else for(let i = 0; i < (horse.name === 'Figa' ? 5 : 3); i++){
        oval(head, m, (i - 1) * 0.03 - 0.025, 0.177 - i * 0.009, 0.091 - i * 0.033, 0.032, 0.038, horse.name === 'Figa' ? 0.15 : 0.091).rotation.y = -0.22 - i * 0.12;
    }
    if(festive){for(const side of [-1,1]){
const a=v(side*.105,.25,.19),b=v(side*.20,.44,.20),d=v(side*.30,.65,.24);
beam(head,0x85552f,a,b,.027);beam(head,0x85552f,b,d,.024);beam(head,0x85552f,d,v(side*.32,.81,.24),.017);
beam(head,0x85552f,b,v(side*.36,.48,.12),.018);beam(head,0x85552f,d,v(side*.46,.72,.16),.016);beam(head,0x85552f,d,v(side*.22,.77,.12),.015);}
beam(head,0xc62030,v(-.12,.25,.19),v(.12,.25,.19),.022);}
    const tail = group(body, 0, 0.235, 0.98 * build.length);
    if(!classic){
        tailHair(tail,horse);
        tail.scale.y=build.legs;
    }else{
    mesh(tail, tailGeometry, m, 0, 0, 0, horse.name === 'Figa' ? 1.17 : 1, 1, 1);
    for (const side of [
        -1,
        1
    ])mesh(tail, tailGeometry, mixHorseColor(m, side > 0 ? 0xd5c4a0 : 0x211c22, 0.19), 0.063 * side, -0.009, -0.008, 0.40, 0.94, 1.04).rotation.y = side * 0.14;
    for(let i=0;i<5;i++){
        const side=(i-2)*.028;
        mesh(tail, tailGeometry, mixHorseColor(m,i%2?0xc6ac86:0x211c22,.13),side,-.018,.012,.16,.91+i*.018,1.02).rotation.y=side*1.5;
    }
    }
    const legs = [];
    for (const back of [
        false,
        true
    ])for (const side of [
        -1,
        1
    ]){
        const upper = (back ? 0.60 : 0.55) * build.legs, lower = (back ? 0.58 : 0.588) * build.legs;
        const standing = (1.33 - 0.145) * build.legs - 0.077;
        const z = (back ? 0.655 : -0.628) * build.length;
        const hip = bone(body, side * 0.231 * build.barrel, -0.145 * build.legs, z);
        const knee = bone(hip, 0, -upper, 0);
        const hoof = bone(knee, 0, -lower, 0);
        const sock = build.socks[Number(back) * 2 + Number(side === 1)];
        const points = horse.name === 'Atlas' || horse.name === 'Nela' ? mixHorseColor(c, m, 0.56) : mixHorseColor(c, m, 0.16);
        if(classic){
        mesh(hip, back ? haunchGeometry : shoulderGeometry, mixHorseColor(c, m, 0.11), 0, 0.04, 0, build.barrel, 1, upper / 0.60).rotation.x = Math.PI / 2;
        mesh(knee, cannonGeometry, points, 0, 0.028, 0, 1, 1, lower / 0.59).rotation.x = Math.PI / 2;
        if (sock) oval(knee, 0xe0d5c4, 0, -lower * 0.78, -0.004, 0.060, lower * 0.22, 0.061);
        oval(hoof, sock ? 0xe2d5be : points, 0, 0.058, 0.003, 0.064, 0.085, 0.069).rotation.x = -0.18;
    }
    mesh(hoof, hoofGeometry, sock ? 0x8e7967 : 0x3f3534, 0, 0, -0.025, 1, 1, 1);
        oval(hoof, 0x77736a, 0,-.037,-.025,.071,.012,.084);
        const leg = {
            hip,
            knee,
            hoof,
            side,
            back,
            upper,
            lower,
            standing,
            z
        };
        legs.push(leg);
    }
    const fittedTack=classic?null:makeTack(body,build,saddle,cloth);
    if(classic){
    oval(body, saddle.leather, 0, 0.43, 0.03, 0.27 * build.barrel, 0.074, saddle.seat);
    oval(body, saddle.edge, 0, 0.48, 0.255, 0.212, 0.069, 0.13);
    for (const side of [
        -1,
        1
    ]){
        const width = build.barrel;
        mesh(body, padGeometry, cloth.edge, side * 0.35 * width, 0.065, 0.055, 1, 1, 1).rotation.z = side * 0.24;
        mesh(body, padGeometry, cloth.fill, side * 0.359 * width, 0.077, 0.055, 0.95, 0.90, 0.90).rotation.z = side * 0.24;
        mesh(body, flapGeometry, saddle.edge, side * 0.389 * width, 0.107, -0.059, 0.92, saddle.flap / 0.36, 1);
        mesh(body, flapGeometry, saddle.leather, side * 0.403 * width, 0.118, -0.061, 0.93, saddle.flap / 0.38, 0.91);
        beam(body, saddle.edge, v(side * 0.419 * width, 0.36, -0.057), v(side * 0.442 * width, -0.052, 0.051), 0.015);
        for(let i=0;i<3;i++){
            const z=-.19+i*.17;
            beam(body, mixHorseColor(cloth.fill,cloth.edge,.36),v(side*.378*width,.15,z),v(side*.378*width,-.035,z+.10),.004);
        }
        const stirrup = group(body, side * 0.447 * width, -0.077, 0.052);
        beam(stirrup, 0xb5afa5, v(0, 0.105, 0), v(0, -0.015, -0.065), 0.010);
        beam(stirrup, 0xb5afa5, v(0, 0.105, 0), v(0, -0.015, 0.059), 0.01);
        box(stirrup, 0x7f8882, 0, -0.019, -0.004, 0.071, 0.025, 0.14);
    }
    }
    if(!classic){
        for(const side of [-1,1]){
            const ring=new T.Mesh(bitShape,matte(0xd0b575));
            ring.rotation.y=Math.PI/2;ring.position.set(side*.14,-.061,-.327);head.add(ring);
            oval(head,0xcab081,side*.169,.015,.09,.009,.016,.016);
        }
    }
    const rider = group(body, 0, 0.49, 0.03);
    const reins = [],limbs=[];
    const male=character.male,skin=parseInt(character.skin.slice(1),16);
    const strand=[character.hair,0x743c27,0xd3a05d,0x30231d][clothing.hair||0];
    const helmet=accentGear[clothing.helmet||0],boot=[0x342c28,0x161b23,0x7f442b][clothing.boots||0];
    const glove=[0x322826,0x11151c,0xeee9da][clothing.gloves||0];
    if(clothing.vest)oval(rider,accentGear[clothing.vest-1],0,.44,0,.255,.30,.162);
    const hair=group(rider,0,.82,.055);
    if(clothing.hair===1||clothing.hair===2){
        const braid=clothing.hair===2;
        for(let i=0;i<9;i++){
            const t=i/8;
            oval(hair,strand,braid?(i%2?.012:-.012):.009*Math.sin(5*t),-.30*t,.037+.113*Math.sin(t*1.6),.046-.022*t,.061-.018*t,.048-.018*t).rotation.x=-.32;
        }
        oval(hair,helmet,0,-.041,.053,.052,.022,.048);
    }
    if(!classic){
        oval(rider,outfit.breeches,0,.117,.012,.194,.117,.139);
        oval(rider,outfit.jacket,0,.22,.006,.196,.137,.139);
        oval(rider,0x382e27,0,.176,.005,.203,.04,.145);
        box(rider,brass,0,.175,-.144,.047,.035,.01);
        oval(rider,skin,0,.692,-.032,.077,.106,.074);

        for(let j=0;j<4;j++)oval(rider,brass,.021,.34+j*.074,-.153,.008,.008,.005);
    }
    if(!classic){
        mesh(rider,coatShape(male),outfit.jacket,0,0,-.008,1,1,male?.63:.694);
        for(const side of [-1,1]){
            beam(rider,outfit.trim,v(side*.092,.325,-.121),v(side*.166,.34,-.081),.004);
        }
    }else oval(rider, outfit.jacket, 0, 0.43, -0.015, 0.24, 0.33, 0.14);
    oval(rider, outfit.trim, 0, 0.675, -0.053, 0.091, 0.035, 0.083);
    if(!classic){
        for(const side of [-1,1]){
            oval(rider,outfit.jacket,side*.078,.572,-.135,.037,.089,.016).rotation.z=-side*.43;
            beam(rider,outfit.trim,v(side*.107,.638,-.149),v(side*.006,.476,-.163),.004);
        }
    }
    box(rider, outfit.trim, 0, 0.416, -0.15, 0.006, 0.145, 0.012);
    if(classic)oval(rider, 0xd8a987, 0, 0.82, -0.055, 0.128, 0.155, 0.13);
    if(festive){
oval(rider,0xfff6e5,0,.91,-.067,.16,.045,.16);
const hat=new T.Mesh(new T.CylinderGeometry(0,.145,.28,24),new T.MeshStandardMaterial({color:0xb51d29,roughness:.85}));hat.position.set(.035,1.055,-.055);hat.rotation.z=-.28;rider.add(hat);
oval(rider,0xfff6e5,.074,1.19,-.055,.055,.055,.055);oval(rider,0xfff6e5,0,.73,-.155,.10,.105,.055);
oval(rider,0x242323,0,.30,-.015,.247,.043,.15);box(rider,0xe5b34d,0,.30,-.164,.075,.065,.022);
}else if(classic){oval(rider,helmet,0,.91,-.067,.15,.12,.15);oval(rider,helmet,0,.88,-.164,.128,.029,.142);}
    for (const side of [
        -1,
        1
    ]){
        const dummy=()=>v(0,1,0);
        const link=(parent,color,radius)=>beam(parent,color,v(0,0,0),dummy(),radius);
        limbs.push({
          upper:link(rider,outfit.jacket,.071),lower:link(rider,outfit.jacket,.055),
          glove:oval(rider,glove,0,0,0,.056,.046,.069),
          elbow:oval(rider,outfit.jacket,0,0,0,.07,.07,.07),
          thigh:link(body,outfit.breeches,.096),calf:link(body,boot,.069),
          knee:oval(body,outfit.breeches,0,0,0,.092,.091,.092),
          foot:oval(body,boot,side*.447*build.barrel,-.04,.018,.07,.056,.144)
        });
        if(!classic){
            const limb=limbs.at(-1);
            [limb.upper,limb.lower,limb.thigh,limb.calf].forEach((part,i)=>part.geometry=limbShapes[i]);
        }
        if(!festive){
          if(classic)oval(rider,0x382519,side*.054,.811,-.169,.012,.008,.009);
          oval(rider,skin,side*.112,.806,-.043,.014,.028,.018);
          if(!classic){
              if(side===1)oval(rider,strand,0,.833,.022,.114,.104,.082);
              oval(rider,strand,side*.091,.858,-.021,.031,.053,.077);
              oval(rider,strand,side*.065,.814,.026,.046,.069,.069);
          }
          if(classic)beam(rider,helmet,v(side*.121,.89,-.086),v(side*.077,.727,-.12),.007);
        }
        const rein=group(body);
        for(let piece=0;piece<2;piece++)beam(rein,saddle.leather,v(0,0,0),v(0,1,0),.011);
        reins.push(rein);
    }
    // Stabilise the gaze as the torso folds over a fence.
    const gaze=group(rider,0,.687,-.03);
    if(!classic){
        if(!festive)ridingHat(gaze,helmet);
        for(const node of [...rider.children]){
            if(node===gaze||node.position.y<.715)continue;
            node.position.sub(gaze.position);gaze.add(node);
        }
    }
    const model = {
        width:build.barrel,blinkRider:classic?null:riderFace(gaze),gaze,hair,root,limbs,
        body,
        rider,
        neck,
        head,
        ears,
        tail,
        legs,
        reins,
        standingHeight,fittedTack
    };
    if(!classic){bindHorse(model,horse,build);syncTackLOD(model)}
    if(!classic)head.rotation.x=-.91;
    for(const leg of legs)poseGroundLeg(leg,0,0,0);
    poseReins(model);
    return model;
}
function legsVisible(model,visible){
    for(const limb of model.limbs)for(const key of ['thigh','calf','knee','foot'])limb[key].visible=visible;
}
function lighting(scene) {
    scene.add(new T.HemisphereLight(0xffefd9, 0x91a999, 2.45));
    const sun = new T.DirectionalLight(0xffe6c1, 2.45);
    sun.position.set(-29, 56, 20);
    sun.castShadow = true;
    Object.assign(sun.shadow.camera, {
        left: -60,
        right: 60,
        top: 62,
        bottom: -62,
        near: 0.5,
        far: 150
    });
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.normalBias = 0.035;
    scene.add(sun);
}
function placard(text, bg, fg, width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = Math.round(256 * height / width);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#e0cf9d';
    ctx.lineWidth = 6;
    ctx.strokeRect(7, 7, canvas.width - 14, canvas.height - 14);
    ctx.fillStyle = fg;
    ctx.font = /^\d/.test(text) ? 'bold '+Math.floor(Math.min(canvas.height*.81,350/text.length))+'px sans-serif' : 'bold ' + Math.floor(Math.min(canvas.height * 0.67, 340 / text.length)) + 'px Georgia';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, canvas.height * 0.52);
    const tex = new T.CanvasTexture(canvas);
    tex.colorSpace = T.SRGBColorSpace;
    return new T.Mesh(new T.PlaneGeometry(width, height), new T.MeshBasicMaterial({
        map: tex,
        side: T.DoubleSide
    }));
}
function seeded(seed) {
    return ()=>(seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
}
function sign(parent, text, x, y, z, width, height) {
    const label = placard(text, '#294237', '#f7e7c7', width, height);
    label.position.set(x, y, z);
    parent.add(label);
}
function flowerBox(parent, x, z, accent, width = 1.1) {
    box(parent, 0x684d39, x, 0.15, z, width, 0.3, 0.51);
    box(parent, 0x473d2d, x, 0.305, z, width * 0.91, 0.038, 0.41);
    for(let i = -1; i <= 1; i++){
        const offset = i * width * 0.28;
        oval(parent, 0x557147, x + offset, 0.42, z, 0.16, 0.15, 0.14);
        oval(parent, i ? accent : 0xf2dda4, x + offset, 0.53, z + 0.025, 0.083, 0.074, 0.085);
    }
}
function grandstand(parent, x, z, facing, random) {
    const stand = group(parent, x, 0, z);
    stand.rotation.y = facing;
    const colors = [
        0x476c63,
        0xaf6959,
        0x4c5f77,
        0xc3aa73,
        0x716079
    ];
    for(let row = 0; row < 3; row++){
        const height = 0.4 + row * 0.59, offset = -row * 1.02;
        box(stand, 0x918777, 0, height / 2, offset, 13.2, height, 1.12);
        box(stand, 0xc0ad8e, 0, height + 0.21, offset - 0.11, 12.6, 0.15, 0.58);
        for(let seat = -5; seat <= 5; seat++){
            if (random() < 0.35) continue;
            const personX = seat * 1.06 + random() * 0.24;
            const color = colors[Math.floor(random() * colors.length)];
            const skin = random() > 0.35 ? 0xd8ad8c : 0xa5795e;
            box(stand, 0x333632, personX, height + 0.28, offset + 0.26, 0.31, 0.29, 0.23);
            oval(stand, color, personX, height + 0.6, offset, 0.25, 0.34, 0.15);
            oval(stand, skin, personX, height + 0.97, offset + 0.025, 0.127, 0.153, 0.13);
        }
    }
    for (const column of [
        -6.5,
        6.5
    ]){
        box(stand, dark, column, 2.43, 0.39, 0.18, 4.86, 0.18);
        box(stand, dark, column, 2.43, -2.54, 0.18, 4.86, 0.18);
    }
    box(stand, 0x466459, 0, 4.86, -1.08, 14.2, 0.25, 4.1).rotation.x = 0.08;
    box(stand, 0x304c40, 0, 4.67, 1, 14.2, 0.31, 0.12);
    box(stand, 0xac987b, 0, 0.044, 1.43, 15, 0.08, 1.4);
    flowerBox(stand, -6.4, 1.28, 0xcb776a);
    flowerBox(stand, 6.4, 1.28, 0xf3c165);
}
function animatedSpectator(parent, z, jacket) {
    const person = group(parent, 47.15, 0, z);
    person.rotation.y = -Math.PI / 2;
    box(person, dark, 0, 0.45, 0, 0.3, 0.9, 0.24);
    oval(person, jacket, 0, 1.17, 0, 0.26, 0.39, 0.17);
    oval(person, 0xc89270, 0, 1.67, 0, 0.13, 0.16, 0.13);
    const arm = group(person, 0.24, 1.45, 0);
    oval(arm, jacket, 0, -0.22, 0, 0.081, 0.26, 0.082);
    oval(arm, 0xc89270, 0, -0.47, 0, 0.07, 0.088, 0.069);
    return arm;
}
function dressArena(parent, random) {
    const promenade = 0xbaa586;
    box(parent, promenade, 46.5, -0.035, 0, 4.5, 0.05, 106);
    box(parent, promenade, -46.5, -0.035, 0, 4.5, 0.05, 106);
    box(parent, promenade, 0, -0.035, -56.2, 96, 0.05, 5.7);
    box(parent, promenade, 0, -0.035, 62, 7.5, 0.05, 18);
    grandstand(parent, 50, -24, -Math.PI / 2, random);
    grandstand(parent, 50, 0, -Math.PI / 2, random);
    grandstand(parent, 50, 24, -Math.PI / 2, random);
    const jury = group(parent, -45.9, 0, -12);
    jury.rotation.y = Math.PI / 2;
    box(jury, 0xcdb89d, 0, 1.41, -0.95, 6.3, 2.83, 2.48);
    box(jury, 0x4e6a62, 0, 2.96, -0.86, 6.9, 0.16, 3.1).rotation.x = 0.13;
    box(jury, 0x3e5553, 0, 1.95, 0.32, 4.6, 0.88, 0.07);
    for (const pane of [
        -2.3,
        0,
        2.3
    ])box(jury, cream, pane, 1.95, 0.37, 0.09, 0.95, 0.08);
    sign(jury, 'SĘDZIOWIE', 0, 1.11, 0.37, 4.1, 0.62);
    flowerBox(jury, -2.7, 0.75, 0xb86e73);
    flowerBox(jury, 2.7, 0.75, 0xb86e73);
    for (const x of [
        -45,
        45
    ])for (const z of [
        -38,
        -18,
        1,
        19,
        38
    ]){
        const flag = group(parent, x, 0, z);
        flag.rotation.y = x < 0 ? 1.3 : -1.3;
        box(flag, 0x80776b, 0, 1.87, 0, 0.085, 3.74, 0.085);
        box(flag, z > 0 ? 0x9b624e : 0x3f7666, 0.49, 3.12, 0.02, 0.96, 1.16, 0.065);
        box(flag, brass, 0.49, 2.56, 0.024, 0.96, 0.075, 0.076);
        flowerBox(parent, x, z - 1.2, z > 0 ? 0xdf805d : 0xe7be69, 1.35);
    }
    for (const x of [
        -19,
        0,
        19
    ]){
        const board = group(parent, x, 0, -54.7);
        box(board, wood, -2.8, 0.69, -0.12, 0.15, 1.4, 0.15);
        box(board, wood, 2.8, 0.69, -0.12, 0.15, 1.4, 0.15);
        box(board, 0x3b5848, 0, 1.03, -0.11, 6.2, 0.93, 0.14);
        sign(board, x === 0 ? 'PUCHAR SANDRY' : 'PARKUR SANDRY', 0, 1.03, 0, 5.8, 0.8);
    }
    for (const x of [
        -7,
        7
    ])for (const z of [
        54.6,
        60.2
    ])flowerBox(parent, x, z, 0xb77586, 1.65);
    for (const [x, z] of [
        [
            -33,
            -60
        ],
        [
            -31,
            -58
        ],
        [
            -33,
            -58
        ],
        [
            32,
            -62
        ],
        [
            34,
            -61
        ],
        [
            31,
            -62
        ]
    ]){
        box(parent, 0xc4a255, x, 0.45, z, 1.4, 0.9, 0.92);
        for (const tie of [
            -0.39,
            0.39
        ])box(parent, 0x796846, x + tie, 0.45, z, 0.035, 0.93, 0.94);
    }
}
function buildWoodland(scene, countryside = false) {
    const random = seeded(97);
    const size = valley.size;
    const floor = document.createElement('canvas');
    floor.width = floor.height = 1024;
    const ctx = floor.getContext('2d');
    ctx.scale(floor.width / size, floor.height / size);
    ctx.translate(size / 2, size / 2);
    ctx.fillStyle = '#56613b';
    ctx.fillRect(-size/2, -size/2, size, size);
    if (countryside) valley.paintValley(ctx, random);
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.beginPath();
    const route=countryside?valley.route:trailPath;
    const [[sx,sz],[tx,tz]]=route, approach=14/Math.hypot(tx-sx,tz-sz);
    ctx.moveTo(sx+(sx-tx)*approach,sz+(sz-tz)*approach);
    route.forEach(([x,z])=>ctx.lineTo(x,z));
    for (const [width,color] of [[6.5,'#777344'],[4.7,'#99845d'],[3.2,'#a58c65']]) {
        ctx.lineWidth = width;
        ctx.strokeStyle = color;
        ctx.stroke();
    }
    for (let i=0; i<26000; i++) {
        ctx.fillStyle = i % 2 ? '#3a332c42' : '#d9c79a42';
        ctx.fillRect(random()*size-size/2, random()*size-size/2, .12+random()*.48, .12);
    }
    if (countryside) valley.paintRiver(ctx);
    else {
        ctx.beginPath();
        meadowLoop.forEach(([x,z],i)=>i ? ctx.lineTo(x,z) : ctx.moveTo(x,z));
        ctx.strokeStyle='#93905d';ctx.lineWidth=3.4;ctx.stroke();
    }
    let geometry=new T.PlaneGeometry(size,size);
    if(countryside){
        geometry=new T.BufferGeometry();
        const point=(x,z)=>[x,valley.elevation(x,z),z];
        const normal=([x,,z])=>{
            const dx=(valley.elevation(x+1,z)-valley.elevation(x-1,z))*.5;
            const dz=(valley.elevation(x,z+1)-valley.elevation(x,z-1))*.5;
            const length=Math.hypot(dx,1,dz);return [-dx/length,1/length,-dz/length];
        };
        const xyz=[],normals=[],uv=[];
        const tri=points=>{for(const pt of points){xyz.push(...pt);normals.push(...normal(pt));uv.push(.5+pt[0]/size,.5-pt[2]/size)}};
        for(let x=-size/2;x<size/2;x+=5)for(let z=-size/2;z<size/2;z+=5){
            const a=point(x,z),b=point(x+5,z),c=point(x+5,z+5),d=point(x,z+5);
            tri([a,d,c]);tri([a,c,b]);
        }
        geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
        geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
        geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    }
    const ground = new T.Mesh(geometry,
        new T.MeshStandardMaterial({ map: new T.CanvasTexture(floor) }));
    ground.material.map.colorSpace=T.SRGBColorSpace;
    if(!classic){
        soil(ground.material);ground.receiveShadow=true;
        ground.material.map.anisotropy=4;
        verges(scene,countryside?valley.route:trailPath,countryside?valley.elevation:()=>0,countryside?valley.inRiver:null);
    }
    if(!countryside)ground.rotation.x = -Math.PI / 2;
    scene.add(ground);
    if (countryside) {
        for(let i=0; i<600; i++) {
            const x=random()*93+2, z=random()*145-65;
            if(valley.route.some(([ax,az],j) => {
                if (!j) return false;
                const [bx,bz]=valley.route[j-1], dx=bx-ax, dz=bz-az;
                const t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1);
                return Math.hypot(x-ax-t*dx,z-az-t*dz)<4;
            })) continue;
            box(scene,i%3 ? 0xc4a65f : 0xa38e49,x,valley.elevation(x,z)+.22,z,.12,.44,.13);
        }
    }
    if(!classic){
        woodland(scene,countryside?valleyTrees:woodlandTrees,countryside?valley.elevation:undefined);
        ridge(scene,false,215);
        return;
    }
    const pine = new T.CylinderGeometry(0.08,1,1,8);
    for (const {x,z,height:h,radius:r,birch} of (countryside ? valleyTrees : woodlandTrees)) {
        const base=countryside?valley.elevation(x,z):0;
        mesh(scene,tube,birch ? 0xbfb59b : 0x674e39,x,base+h*.37,z,r,h*.74,r);
        if (birch) {
            for (let i=0; i<3; i++) {
                const a=random()*Math.PI*2;
                oval(scene,i%2 ? 0x75934c : 0x648548,x+Math.cos(a)*.85,base+h*(.64+i*.12),z+Math.sin(a)*.85,h*.21,h*.23,h*.2);
            }
        } else {
            for (let i=0; i<3; i++) {
                const spread=h*(.26-i*.048);
                mesh(scene,pine,i%2 ? 0x456d4d : 0x345c43,x,base+h*(.52+i*.17),z,spread,h*.46,spread);
            }
        }
    }
}
function buildArena(scene) {
    const random = seeded(562);
    const turf=box(scene,0x76935b,0,-.29,0,470,.45,470);
    turf.castShadow=false;
    if(!classic)turf.material=new T.MeshStandardMaterial({map:terrainPhoto('aerial_grass_rock-Diffuse',32),color:0xc2ecac,roughness:.97});
    const sand = box(scene, 0xffffff, 0, -0.10, 0, 88, 0.19, 106);
    sand.castShadow = false;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#c9ac85';
    ctx.fillRect(0, 0, 512, 512);
    for(let i = 0; i < 42000; i++){
        ctx.fillStyle = random() < 0.5 ? '#e5cbaa55' : '#85694338';
        ctx.fillRect(random() * 512, random() * 512, 0.6 + random() * 2.5, 0.4 + random());
    }
    const sandRng=seeded(9128);
    for(let row=0;row<64;row++){
        ctx.fillStyle=row%8===0?'#73543a17':'#73543a09';
        ctx.fillRect(0,row*8,512,1.3);
    }
    for(let i=0;i<230;i++){
        ctx.save();ctx.translate(sandRng()*512,sandRng()*512);ctx.rotate(sandRng()*6.28);
        ctx.beginPath();ctx.ellipse(0,0,3.8,4.7,0,0,Math.PI*1.26);
        ctx.lineWidth=1.6;ctx.strokeStyle='#583b2424';ctx.stroke();ctx.restore();
    }
    const tex = new T.CanvasTexture(canvas);
    tex.colorSpace = T.SRGBColorSpace;
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(10, 12);
    if(!classic)tex.anisotropy=4;
    const plane = new T.Mesh(new T.PlaneGeometry(88, 106), new T.MeshStandardMaterial({
        map: tex,
        roughness: 1
    }));
    if(!classic)sandFinish(plane.material);
    plane.rotation.x = -Math.PI / 2;
    plane.receiveShadow = true;
    scene.add(plane);
    const railColor = 0xc4ad8b;
    for (const x of [
        -44,
        44
    ]){
        for(let z = -52; z <= 52; z += 4)box(scene, wood, x, 0.65, z, 0.19, 1.3, 0.19);
        for (const y of [
            0.46,
            0.93
        ])box(scene, railColor, x, y, 0, 0.11, 0.13, 106);
    }
    for (const z of [
        -53,
        53
    ]){
        for(let x = -44; x <= 44; x += 4)if (z < 0 || Math.abs(x) >= 4) box(scene, wood, x, 0.65, z, 0.19, 1.3, 0.19);
        for (const y of [
            0.46,
            0.93
        ]){
            if (z < 0) box(scene, railColor, 0, y, z, 88, 0.13, 0.11);
            else for (const x of [
                -24,
                24
            ])box(scene, railColor, x, y, z, 40, 0.13, 0.11);
        }
    }
    for (const x of [
        -4,
        4
    ])box(scene, wood, x, 1.38, 53, 0.27, 2.8, 0.27);
    box(scene, wood, 0, 2.72, 53, 8.3, 0.22, 0.3);
    const gateSign = placard('PARKUR SANDRY', '#253e34', '#f7e7c7', 5.2, 0.75);
    gateSign.position.set(0, 2.68, 52.83);
    scene.add(gateSign);
    dressArena(scene, random);
    for (const x of [
        -22,
        5,
        28
    ]){
        const barn = group(scene, x, 0, -65 - random() * 5);
        box(barn, 0xc3aa86, 0, 2.05, 0, 12, 4.1, 7.5);
        for(let i=-12;i<=12;i++){
            const h=1.89-.147*Math.abs(i);
            box(barn,0x784c35,i*.49,4.08+h*.5,0,.5,h,7.44);
            box(barn,0x4a3b30,i*.49,4.1+h*.5,3.737,.046,h,.05);
        }
        box(barn,0x493729,0,4.06,3.8,12.4,.15,.23);
        box(barn,0x4d3025,0,6.01,0,12.98,.17,.27);
        for (const dir of [
            -1,
            1
        ])box(barn, 0x684d45, 0, 4.96, dir * 2.05, 13, 0.24, 4.75).rotation.x = dir * 0.44;
        for (const i of [
            -4,
            0,
            4
        ]){
            box(barn, wood, i, 1.23, 3.78, 1.55, 2.45, 0.09);
            box(barn, dark, i, 2.03, 3.84, 0.95, 0.58, 0.05);
            box(barn, 0x5d4938, i, 1.24, 3.84, 1.61, 0.08, 0.08);
            box(barn, brass, i + 0.46, 1.34, 3.85, 0.12, 0.08, 0.05);
        }
        box(barn, 0xb09e82, 0, 0.075, 4.28, 12.4, 0.15, 1.25);
        sign(barn, 'STAJNIA', 0, 3.23, 3.82, 4.1, 0.67);
        for(const x of [-5.7,-2,2,5.7]){
            box(barn,0x76513b,x,2.0,3.83,.14,4,.13);
        }
        for(const x of [-4,0,4]){
            for(const dx of [-.30,0,.30])box(barn,0xb7a58b,x+dx,2.03,3.88,.035,.58,.035);
            beam(barn,0x9b7750,v(x-.70,.22,3.86),v(x+.70,1.19,3.86),.045);
        }
        for(const x of [-5,5]){
            flowerBox(barn,x,4.7,0xb66b62,.95);
            box(barn,0x493d30,x,2.9,3.93,.19,.32,.22);
            box(barn,0xe8c58a,x,2.9,4.06,.12,.19,.035);
        }
        for(const x of [-3,3]){
            box(barn,0x4d6358,x,3.35,-3.78,1.6,.8,.08);
            box(barn,0xc8ae8a,x,3.35,-3.84,.07,.8,.07);
        }
    }
    if(!classic){perimeter(scene);return;}
    for(let i = 0; i < 84; i++){
        let x = random() * 196 - 98, z = random() * 192 - 113;
        if (Math.abs(x) < 49 && z > -76 && z < 60) x += x < 0 ? -52 : 52;
        const tree = group(scene, x, 0, z);
        const h = 2.7 + random() * 5;
        box(tree, wood, 0, h * 0.32, 0, 0.27, h * 0.64, 0.28);
        for(let j = 0; j < 3; j++)oval(tree, [
            0x537a52,
            0x648853,
            0x839457
        ][j], (j - 1) * 0.9, h * (0.65 + j * 0.11), 0, h * 0.30, h * 0.30, h * 0.27);
        for(let k=0;k<3;k++){
            const a=k*2.094+i*.37;
            oval(tree,[0x466b43,0x719454,0x8a9e60][k],Math.cos(a)*h*.19,h*(.70+k*.045),Math.sin(a)*h*.19,h*.18,h*.19,h*.18);
        }
    }
    const landscapeRng=seeded(912);
    for(let i=0;i<36;i++){
        const x=(i%2?1:-1)*(57+landscapeRng()*12), z=-51+landscapeRng()*110;
        oval(scene,0x52734a,x,.35,z,.65+landscapeRng()*.6,.45,.65);
        oval(scene,0x6c874f,x+.35,.48,z+.25,.55,.42,.55);
    }
    for(let i = 0; i < 13; i++){
        const hill = oval(scene, [
            0x78966c,
            0x8eaa7f,
            0x73917b
        ][i % 3], (i - 6) * 23, -5, -127 - random() * 42, 27 + random() * 34, 11 + random() * 12, 24);
        hill.castShadow = false;
    }
}
function gateAt(parent, g, title) {
    const root = group(parent, g.x, 0, g.z);
    root.rotation.y = -g.a;
    const color = title === 'START' ? 0x3e7561 : title === 'FAZA I / II' ? 0x426580 : 0x8a483b;
    for(let i = -10; i < 10; i++)box(root, i % 2 ? color : cream, (i + 0.5) * 0.5, 0.015, 0, 0.5, 0.029, 0.24);
    for (const x of [
        -5.15,
        5.15
    ]){
        box(root, color, x, 0.7, 0, 0.16, 1.4, 0.16);
        box(root, x < 0 ? 0xffffff : 0xdd4239, x + 0.16, 1.83, 0, 0.34, 0.23, 0.05);
        box(root, color, x, 1.65, 0, 0.045, 0.44, 0.045);
        const label = placard(title, title === 'START' ? '#31574a' : title === 'FAZA I / II' ? '#38566e' : '#743c31', '#fff3de', title === 'FAZA I / II' ? 2.1 : 1.65, 0.52);
        label.position.set(x, 1.38, 0.03);
        root.add(label);
    }
}
const obstacleColors = {
    poles: 0x4a806f,
    cross: 0xcc8660,
    vertical: 0x65819a,
    oxer: 0x4e8a73,
    wall: 0xa4553f,
    water: 0x58a5b1,
    gate: 0x726081,
    planks: 0xb0814b,
    triple: 0x48719e,
    liverpool: 0x397d8d
};
// One cached painted cylinder per colour. Falling bars retain their own pivot.
const railFinishes=new Map();
function enamel(color){
    if(railFinishes.has(color))return railFinishes.get(color);
    const c=document.createElement('canvas');c.width=128;c.height=1152;
    const g=c.getContext('2d');
    for(let i=0;i<9;i++){
        g.fillStyle='#'+(i%2?cream:color).toString(16).padStart(6,'0');
        g.fillRect(0,i*128,128,128);
        if(i%2===0)for(const y of [8,115]){
            g.fillStyle='#fff4d8';g.fillRect(0,i*128+y,128,4);
        }
    }
    for(let i=0;i<610;i++){
        g.fillStyle=i%3?'#44322814':'#fffcec2c';
        g.fillRect((i*73)%128,(i*i*31+i*51)%1152,1,6+(i%21));
    }
    for(const y of [0,1140]){g.fillStyle='#38453f';g.fillRect(0,y,128,12)}
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const finish=new T.MeshStandardMaterial({map,roughness:.55});
    railFinishes.set(color,finish);return finish;
}
function obstacleAt(parent, ob) {
    const spec = specFor(ob), color = obstacleColors[ob.kind];
    const root = group(parent, ob.x, ob.natural ? valley.elevation(ob.x,ob.z) : 0, ob.z);
    root.rotation.y = -ob.a;
    if (ob.natural) {
        if (ob.terrainKind === 'log') {
            beam(root,0x63492e,v(-spec.width/2,.29,0),v(spec.width/2,.29,0),.29);
            beam(root,0x8a7148,v(-.8,.38,0),v(-1.2,.58,.3),.08);
        } else {
            box(root,0x4f4434,0,.022,0,spec.width,.045,spec.depth);
            for(const side of [-1,1]) box(root,0x947c55,0,.044,side*spec.depth/2,spec.width,.08,.21);
        }
        for(const side of [-1,1]) box(root,side<0?0xf3e8c9:0xbd4c37,side*(spec.width/2+.2),.47,0,.12,.94,.12);
        return {root,halo:group(root),bars:[]};
    }
    const railGroups = [];
    function rail(y, z, angle = 0) {
        const bar = group(root, 0, y, z);
        bar.rotation.z = angle;
        if(!classic){
            const pole=new T.Mesh(tube,enamel(color));pole.scale.set(.07,spec.width,.07);
            pole.castShadow=true;pole.receiveShadow=true;pole.rotation.z=Math.PI/2;bar.add(pole);
        }else for(let i = -4; i <= 4; i++){
            const piece = mesh(bar, tube, i % 2 ? cream : color, i * spec.width / 9, 0, 0, 0.07, spec.width / 9 + 0.003, 0.07);
            piece.rotation.z = Math.PI / 2;
        }
        railGroups.push(bar);
    }
    function plank(y, thickness, color) {
        const bar = group(root, 0, y, 0);
        box(bar, color, 0, 0, 0, spec.width, thickness, 0.095);
        for (const x of [
            -0.31,
            0.31
        ])box(bar, cream, x * spec.width, 0, 0.052, spec.width * 0.08, thickness, 0.015);
        railGroups.push(bar);
    }
    if (ob.kind === 'poles') for (const z of [
        -1.12,
        0,
        1.12
    ])rail(0.075, z);
    else if (ob.kind === 'cross') {
        rail(spec.height, 0.015, 0.18);
        rail(spec.height, -0.035, -0.18);
    } else if (ob.kind === 'wall') {
        for(let row = 0; row < 5; row++)for(let col = 0; col < 8; col++){
            box(root, col % 3 ? color : 0xbb7357, (col - 3.5) * spec.width / 8, spec.height * (row + 0.5) / 5, 0, spec.width / 8 - 0.026, spec.height / 5 - 0.016, 0.57 - row * 0.025);
        }
        rail(spec.height - 0.05, 0);
    } else if (ob.kind === 'water') {
        box(root, 0x397d8d, 0, 0.014, 0, spec.width, 0.023, spec.depth);
        for(let i = 0; i < 13; i++)box(root, i % 2 ? 0x73bdc4 : 0x5099ad, Math.sin(i * 5.7) * 1.6, 0.03, (i - 6) * 0.2, 0.65 + i % 4 * 0.45, 0.008, 0.04);
        box(root, cream, 0, 0.06, -spec.depth / 2, spec.width, 0.1, 0.11);
    } else if (ob.kind === 'liverpool') {
        box(root, 0x397d8d, 0, 0.02, 0, spec.width, 0.034, spec.depth);
        box(root, 0x76b8c2, 0, 0.04, -0.17, spec.width * 0.84, 0.008, 0.06);
        box(root, cream, 0, 0.056, spec.depth / 2, spec.width, 0.08, 0.07);
        rail(spec.height - 0.07, 0);
    } else if (ob.kind === 'gate') {
        for(let i = -4; i <= 4; i++)box(root, cream, i * spec.width / 10, spec.height * 0.49, 0, 0.14, spec.height * 0.72, 0.13);
        plank(spec.height * 0.21, 0.13, color);
        plank(spec.height - 0.062, 0.124, color);
    } else if (ob.kind === 'planks') {
        plank(spec.height * 0.38, 0.15, color);
        plank(spec.height - 0.08, 0.16, color);
    } else if (ob.kind === 'triple') {
        rail(spec.height * 0.48, spec.depth / 2);
        rail(spec.height * 0.74, 0);
        rail(spec.height - 0.07, -spec.depth / 2);
    } else {
        rail(0.38, spec.depth / 2);
        rail(spec.height - 0.06, spec.depth / 2);
        if (ob.kind === 'oxer') rail(spec.height, -spec.depth / 2);
    }
    const rows = ob.kind === 'triple' ? [
        spec.depth / 2,
        0,
        -spec.depth / 2
    ] : ob.kind === 'oxer' || ob.kind === 'water' ? [
        spec.depth / 2,
        -spec.depth / 2
    ] : [
        0
    ];
    for (const side of [
        -1,
        1
    ])for (const z of rows){
        const x = side * (spec.width / 2 + 0.04);
        const h = Math.max(0.37, spec.height + (ob.kind === 'cross' ? 0.45 : 0.24));
        box(root, color, x, 0.07, z, 0.48, 0.14, 0.72);
        box(root, cream, x, h / 2, z, 0.16, h, 0.18);
        box(root, color, x, h - 0.12, z, 0.18, 0.36, 0.19);
        box(root, dark, x, h + 0.2, z, 0.045, 0.43, 0.045);
        if(classic)box(root, side === -1 ? 0xffffff : 0xdd4239, x + 0.16, h + 0.32, z, 0.34, 0.20, 0.042);
    }
    if (ob.kind !== 'poles' && ob.kind !== 'water') for (const side of [
        -1,
        1
    ]){
        const x = side * (spec.width / 2 + 0.42);
        const height = Math.min(1.05, spec.height + 0.27);
        box(root, color, x, height * 0.51, 0, 0.5, height, 0.14);
        box(root, cream, x, height * 0.67, 0.077, 0.36, 0.078, 0.035);
        box(root, cream, x, height * 0.29, 0.077, 0.36, 0.055, 0.035);
    }
    const label = placard(String(ob.num), '#102921', '#ffffff', 1, 0.79);
    label.position.set(-spec.width / 2 - 0.67, 0.48, spec.depth / 2 + 0.45);
    if(!classic)box(root,0x273b31,label.position.x,.48,label.position.z-.034,1.023,.814,.06);
    root.add(label);
    const halo = box(root, brass, -spec.width / 2 - 0.67, 0.021, spec.depth / 2 + 0.48, 1.35, 0.035, 0.90);
    const bars = railGroups.map((bar)=>({
            bar,
            y: bar.position.y,
            z: bar.position.z,
            angle: bar.rotation.z,
            fall: null,
            shake: 0
        }));
    return {
        root,
        halo,
        bars
    };
}
class World {
    renderer;
    scene = new T.Scene();
    camera = new T.PerspectiveCamera(54, 1, 0.1, 340);
    track = new T.Group();
    obstacles = new Map();
    horse;
    phase = 0;
    target = new T.Vector3();
    shadow;
    markers = [];
    takeoff;
    crowdArms = [];
    crowdTime = 0;
    particles = [];
    constructor(canvas){
        this.renderer = new T.WebGLRenderer({
            canvas,
            antialias: true,
            preserveDrawingBuffer: true
        });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, matchMedia('(pointer:coarse)').matches ? 1.15 : 1.5));
        if(!classic){this.renderer.bakeScenery=batch;quality(this)}
        this.renderer.shadowMap.enabled = false;
        this.renderer.shadowMap.type = T.PCFShadowMap;
        this.renderer.toneMapping = T.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.03;
        this.scene.background = new T.Color(0xc5dcd5);
        this.scene.fog = new T.Fog(0xc5dcd5, 77, 220);
        lighting(this.scene);
        const scenery = this.arenaScenery = group(this.scene);
        buildArena(scenery);
        this.renderer.bakeScenery?.(scenery);
        this.spectators = group(this.scene);
        this.crowdArms = [
            [
                -18,
                0x7d3148
            ],
            [
                5,
                0x304c73
            ],
            [
                30,
                0xb68253
            ]
        ].map(([z, color])=>animatedSpectator(this.spectators, z, color));
        this.scene.add(this.track);
    }
    portraits(canvases) {
        const studio = new T.Scene();
        lighting(studio);
        const camera = new T.PerspectiveCamera(31, 320 / 142, 0.1, 30);
        camera.position.set(6.65, 2.22, -2.35);
        this.renderer.setSize(320, 142, false);
        const backgrounds = [
            0x657a70,
            0x8d755f,
            0x626e79,
            0x836951,
            0x7b8570,
            0x917d69,0x59716c,0x92705d,0x526576,0x796570
        ];
        canvases.forEach((canvas, i)=>{
            const model = horseModel(studio, horses[i]);
            model.rider.visible = false;legsVisible(model,false);
            model.reins.forEach((rein)=>{
                rein.visible = false;
            });
            camera.lookAt(0, model.standingHeight * horses[i].size * 0.96, -0.12);
            const shade = oval(studio, mixHorseColor(backgrounds[i], 0x211c22, 0.37), 0.09, -0.009, 0.02, horses[i].size * 0.57, 0.012, horses[i].size * 1.39);
            shade.castShadow = false;
            studio.background = new T.Color(backgrounds[i]);
            this.renderer.render(studio, camera);
            canvas.getContext('2d')?.drawImage(this.renderer.domElement, 0, 0, canvas.width, canvas.height);
            model.skin?.skeleton.dispose();studio.remove(model.root);
            studio.remove(shade);
        });
    }
    panorama(canvas) {
        const camera = new T.PerspectiveCamera(42, canvas.width / canvas.height, 0.1, 340);
        camera.position.set(45, 17.5, 47);
        camera.lookAt(3, 0.5, -12);
        this.renderer.setSize(canvas.width, canvas.height, false);
        this.renderer.render(this.scene, camera);
        canvas.getContext('2d')?.drawImage(this.renderer.domElement, 0, 0, canvas.width, canvas.height);
    }
    equipmentPortrait(canvas, horse, clothing, portraitAngle=null) {
        const studio = new T.Scene();
        lighting(studio);
        studio.background = new T.Color(0x596f63);
        const mannequin=horseModel(studio, horse, clothing);
        const camera = new T.PerspectiveCamera(33, canvas.width / canvas.height, 0.1, 30);
        camera.position.set(6.8, 2.9, -2.9);
        camera.lookAt(0, horse.size * 1.39, -0.05);
        if(portraitAngle!==null){
            mannequin.root.rotation.y=portraitAngle*Math.PI/180;
            const target=mannequin.gaze.getWorldPosition(new T.Vector3());
            target.y+=.068*horse.size;
            camera.position.copy(target);camera.position.z+=1.045*horse.size;
            camera.lookAt(target);studio.background=new T.Color(0x697f75);
            const rim=new T.DirectionalLight(0xffe6bf,1.3);
            rim.position.set(3,3,-4);studio.add(rim);
        }
        this.renderer.setSize(canvas.width, canvas.height, false);
        this.renderer.render(studio, camera);
        canvas.getContext('2d')?.drawImage(this.renderer.domElement, 0, 0, canvas.width, canvas.height);
        mannequin.skin?.skeleton.dispose();
    }
    setRide(ride, clothing = defaultEquipment) {
        this.paceMaterial?.dispose();this.paceMaterial=null;this.referenceModel?.ghostMaterial?.dispose();this.referenceModel=null;
        this.track.traverse((node)=>{
            node.skeleton?.dispose();
            if(node.isInstancedMesh)node.dispose();
            if (node instanceof T.Mesh && !node.isInstancedMesh && node.geometry.type === 'PlaneGeometry' && node.material.map) {
                node.material.map.dispose();
                node.material.dispose();
                node.geometry.dispose();
            }
        });
        this.track.clear();
        this.particles = [];
        this.obstacles.clear();
        this.horse = horseModel(this.track, ride.horse, clothing);
        this.companion = (ride.pacer || ride.previous?.samples?.length && el('ghost').checked || challenge?.title==='Spacer z kucykiem') ? horseModel(this.track, ride.previous ? ride.horse : horses[5], clothing) : null;
        this.ghostCycle = 0;
        if(this.companion) {
            this.companion.root.visible=false;
            if(ride.pacer&&!classic){
                const m=this.paceMaterial=new Three.MeshBasicMaterial({color:0x50cbd6,transparent:true,opacity:.26,depthWrite:false});
                this.companion.root.traverse(n=>{if(n.isMesh)n.material=m});
            }
            if(ride.previous) sign(this.companion.root,'REKORD',0,3,0,.9,.32);
        }
        ride.course.checkpoints?.forEach(([x, z], index) => {
            if(ride.course.valley){
                const g=valley.gates[index], posts=group(this.track,x,valley.elevation(x,z),z);
                posts.rotation.y=-g.angle;
                for(const side of [-1,1]){
                    const offset=side*3.2;
                    const base=valley.elevation(x+offset*Math.cos(g.angle),z+offset*Math.sin(g.angle))-posts.position.y;
                    box(posts,0x684931,offset,base+.7,0,.16,1.4,.16);
                    box(posts,side<0?0xfff7df:0xcf4633,offset,base+1.28,0,.28,.35,.22);
                    if(side===1)sign(posts,String(index+1),offset,base+1.75,0,.8,.5);
                }
                return;
            }
            if (challenge?.delivery && index===meadowLoop.length-1) return;
            const color = ride.course.trail ? 0x7d542d : 0xe9aa48;
            box(this.track, color, x - 2, 0.8, z, 0.16, 1.6, 0.16);
            box(this.track, color, x + 2, 0.8, z, 0.16, 1.6, 0.16);
            const marker=challenge?.delivery ? ({0:'BAZA',1:'LAS',4:'PACZKA',7:'ŁĄKA'}[index] || '•') : String(index+1);
            sign(this.track, marker, x + 2, 1.8, z, 0.6, 0.45);
        });
        if (ride.course.valley && !this.valley) {
            this.valley = group(this.scene);
            buildWoodland(this.valley, true);
            this.renderer.bakeScenery(this.valley);
        }
        if (this.valley) this.valley.visible = Boolean(ride.course.valley);
        if (ride.course.trail && !ride.course.valley && !this.woodland) {
            this.woodland = group(this.scene);
            buildWoodland(this.woodland);
            this.renderer.bakeScenery(this.woodland);
        }
        if (this.woodland) this.woodland.visible = Boolean(ride.course.trail && !ride.course.valley);
        this.spectators.visible = this.arenaScenery.visible = !ride.course.trail;
        if (!ride.course.trail && ride.course.surface && ride.course.surface !== 'sand') {
            const wet = ride.course.surface === 'wet';
            box(this.track, wet ? 0x9e785b : 0xaf9675, 0, -0.023, 0, 87.6, 0.052, 105.5).castShadow = false;
            if (wet) for (const [x, z] of [
                [
                    -30,
                    42
                ],
                [
                    31,
                    24
                ],
                [
                    35,
                    -36
                ],
                [
                    -32,
                    -40
                ],
                [
                    12,
                    -43
                ]
            ]){
                oval(this.track, 0x748385, x, 0.008, z, 2.2, 0.003, 1.15).castShadow = false;
            }
        }
        this.shadow = !classic ? (this.shadow || contact(this.scene)) : oval(this.track, 0x9c805e, 0, 0.008, 0, 0.78, 0.012, 1.21);
        this.shadow.castShadow = false;
        this.takeoff = box(this.track, 0x6bb78b, 0, 0.019, 0, 3.6, 0.024, 0.12);
        this.takeoff.castShadow = false;
        this.markers = [];
        for(let i = 0; i < 5; i++){
            const arrow = group(this.track);
            box(arrow, i < 2 ? 0xf2bb54 : 0xd6ac60, -0.34, 0.024, 0, 0.14, 0.032, 0.9).rotation.y = -0.88;
            box(arrow, i < 2 ? 0xf2bb54 : 0xd6ac60, 0.34, 0.024, 0, 0.14, 0.032, 0.9).rotation.y = 0.88;
            this.markers.push(arrow);
        }
        if(!classic){
            fenceShade(this.track,ride.course.obstacles,specFor);
            fenceDetails(this.track,ride.course.obstacles,specFor);
        }
        for (const ob of ride.course.obstacles)this.obstacles.set(ob, obstacleAt(this.track, ob));
        if (!ride.warmup || (practice&&ride.course.title===training.title&&!ride.course.trail)) {
            gateAt(this.track, ride.course.start, 'START');
            if (ride.course.phase) gateAt(this.track, ride.course.phase.line, 'FAZA I / II');
            gateAt(this.track, ride.course.finish, 'META');
        }
        this.phase = 0;
        if(!classic)for(const o of this.obstacles.values()){
            for(const bar of o.bars)batch(bar.bar);
        }
    }
    rail(ob, index, touch = false) {
        const bars = this.obstacles.get(ob)?.bars;
        const visual = index === undefined ? bars?.at(-1) : bars?.[index];
        if (!visual || visual.fall !== null) return;
        if (touch) visual.shake = 0.30;
        else visual.fall = 0;
    }
    setRailTime(ob, index, seconds) {
        const bars = this.obstacles.get(ob)?.bars;
        const part = index === undefined ? bars?.at(-1) : bars?.[index];
        if (part) part.fall = Math.min(1.15, seconds);
    }
    rebuild(ob) {
        for (const part of this.obstacles.get(ob)?.bars ?? []){
            part.bar.position.set(0, part.y, part.z);
            part.bar.rotation.set(0, 0, part.angle);
            part.fall = null;
            part.shake = 0;
        }
    }
    hoofEffect(ride, surface, heavy = false, foot = 0) {
        if (surface === 'indoor') return;
        const wet = surface === 'wet' || (ride.course.valley && inShallows(ride));
        const count = heavy ? 7 : 2;
        const side = (foot % 2 ? 0.29 : -0.29) * ride.horse.size;
        const fore = (foot < 2 ? 0.56 : -0.56) * ride.horse.size;
        for(let i = 0; i < count && this.particles.length < 36; i++){
            const x = ride.x + Math.cos(ride.a) * side + Math.sin(ride.a) * fore + (Math.random() - 0.5) * 0.38;
            const z = ride.z + Math.sin(ride.a) * side - Math.cos(ride.a) * fore + (Math.random() - 0.5) * 0.38;
            const speck = oval(this.track, wet ? 0x9bced9 : 0xd9b991, x, 0.04, z, 0.10, 0.07, 0.10);
            speck.castShadow = false;
            this.particles.push({
                mesh: speck,
                age: 0,
                x,
                z,
                wet
            });
        }
    }
    draw(ride, dt, wide, snap = false, aids = true, guide = true, cameraMode = 'ride') {
        const model = this.horse;
        if (!model) return;
        const canvas = this.renderer.domElement;
        const width = canvas.clientWidth || innerWidth, height = canvas.clientHeight || innerHeight;
        const ratio = this.renderer.getPixelRatio();
        if (Math.abs(canvas.width - width * ratio) >= 1 || Math.abs(canvas.height - height * ratio) >= 1) {
            this.renderer.setSize(width, height, false);
            this.camera.aspect = width / height;
            this.camera.updateProjectionMatrix();
        }
        this.camera.aspect = width / Math.max(1,height);
        this.camera.updateProjectionMatrix();
        this.phase = ride.rhythm * 2 * Math.PI;
        const strength = ride.backRemaining>0 ? .65 : Math.min(1, ride.speed / (ride.gait === 1 ? 1.4 : 3));
        const pulse=ride.flight||ride.backRemaining>0?0:strength*impulse(ride.rhythm,ride.gait);
        const bounce = ride.flight ? 0 : -.012*pulse+strength*(ride.gait===3?.055*Math.cos(this.phase+.9)-.042:Math.cos(this.phase*2)*(ride.gait===2?.034:.014)-.023);
        if(this.companion){
            if(ride.pacer)ride.ghostPose=ride.pacer(ride.time);
            const escort=challenge?.title==='Spacer z kucykiem';
            const pose=escort?[0,ride.x-2.6*Math.sin(ride.a)+1.3*Math.cos(ride.a),ride.z+2.6*Math.cos(ride.a)+1.3*Math.sin(ride.a),ride.a]:ride.ghostPose;
            this.companion.root.visible=!!pose;
            if(pose){this.companion.root.position.set(pose[1],(ride.course.valley?valley.elevation(pose[1],pose[2]):0)+(pose[5] || 0),pose[2]);this.companion.root.rotation.y=-pose[3];
                const speed = escort ? ride.speed : (pose[4] || 0);
                const gait = escort && ride.backRemaining>0 ? 1 : escort ? ride.gait : speed > 5 ? 3 : speed > 2.6 ? 2 : 1;
                const offsets = legFootfalls(gait,ride.lead);
                const amplitude = escort && ride.backRemaining>0 ? .65 : Math.min(1,speed / (gait === 1 ? 1.4 : 3));
                if (!escort) this.ghostCycle = (this.ghostCycle + dt * speed / (gait===1?1.55:gait===2?2.1:3.45)) % 1;
                const cycle = escort ? ride.rhythm + .18 : this.ghostCycle;
                this.companion.legs.forEach((leg,i)=>animateGroundLeg(leg,cycle,offsets[i],gait,amplitude,0));}
        }
        const altitude=(x,z)=>ride.course.valley?valley.elevation(x,z):0;
        const baseY=altitude(ride.x,ride.z);
        model.root.position.set(ride.x, baseY+ride.y, ride.z);
        const fromSaddle=cameraMode==='rider'||cameraMode==='hooves';
        model.root.visible = cameraMode !== 'walk';
        model.neck.visible=!classic||!fromSaddle;model.rider.visible=!fromSaddle;legsVisible(model,!fromSaddle);
        model.reins.forEach(rein=>rein.visible=!fromSaddle);
        model.root.rotation.y = -ride.a;
        this.shadow?.position.set(ride.x, baseY+0.008, ride.z);
        if (classic && this.shadow) this.shadow.rotation.y = -ride.a;
        model.body.position.y = model.standingHeight + bounce;
        if(model.skin)model.skin.morphTargetInfluences[0]=.5+.5*Math.sin(ride.elapsed*1.72);
        model.body.rotation.x = (ride.course.valley?Math.atan(valley.grade(ride.x,ride.z,ride.a)):0) + ride.pitch + Math.sin(this.phase) * strength * 0.025;
        model.body.rotation.z = ride.bend * strength * -0.17;
        model.neck.rotation.x = .019*pulse + .012*Math.sin(ride.elapsed*1.72) + headMotion(ride.rhythm,ride.backRemaining>0?1:ride.gait)*strength + ride.pitch * 0.22 - ride.recovery * 0.08;
        model.neck.rotation.y = -ride.bend * 0.16;
        const wind=el('weather').value==='wind'?.16:.025;
        model.neck.locks.forEach((lock,i)=>{
            if(classic){lock.rotation.z=.23+wind*Math.sin(ride.elapsed*5+i*.47);return}
            const phase=this.phase-.7-i*.36;
            lock.morphTargetInfluences[0]=strength*(.44+.29*Math.sin(phase))+wind*1.6;
            lock.morphTargetInfluences[1]=(.1+wind+strength*.73)*Math.cos(phase+ride.elapsed*1.2);
        });
        const transition = Math.max(-1, Math.min(1, (ride.targetSpeed - ride.speed) / 2));
        const lift = ride.flight ? Math.sin(Math.PI * ride.flight.t / ride.flight.duration) : 0;
        model.neck.rotation.x-=.21*lift;
        const breath=(.5+.5*Math.sin(ride.elapsed*1.72+this.phase*.5))*(.04+.13*strength);
        for(const n of model.head.breath){n.scale.y=.032*(1+breath);n.scale.z=.05*(1+.6*breath)}
        const blink=Math.max(0,1-Math.abs(ride.elapsed%4.7-3.1)*9);
        for(const lid of model.head.blinks)lid.scale.x=.020+.014*blink;
        model.head.rotation.x = -.91 + lift * .44 + .028*Math.sin(this.phase+.52)*strength - transition * 0.055;
        model.ears.forEach((ear, i)=>{
            ear.rotation.y = (i?1:-1)*(.09+.46*Math.pow(Math.max(0,Math.sin(ride.elapsed*1.53+i*2.7)),6)*(1-lift));
            ear.rotation.x = 0.63 - lift * 0.37 + Math.sin(ride.elapsed * 2.3 + i * 1.4) * 0.10;
        });
        const seat=ride.gait===2?.103:ride.gait>=3?.157:.045;
        const forward=ride.flight?Math.sin(Math.PI*Math.min(1,ride.flight.t/ride.flight.duration))**1.25:0;
        model.rider.rotation.x = -seat*strength -.52*forward + (1-forward)*Math.sin(this.phase*(ride.gait===2?2:1)-.37)*strength*.052 - transition*.064+ride.recovery*.082;
        model.rider.rotation.x+=.028*pulse;
        model.rider.rotation.z=-.064*ride.bend+.018*strength*Math.sin(this.phase);
        model.blinkRider?.(ride.elapsed,lift,ride.stage==='finished'?1:0);
        model.gaze.rotation.x=-.76*model.rider.rotation.x-.57*model.body.rotation.x;
        const target=ride.next;
        const aim=target?Math.atan2(target.x-ride.x,ride.z-target.z)-ride.a:0;
        model.gaze.rotation.y=-ride.bend*.18-(target&&Math.cos(aim)>.62?.29*Math.sin(aim)*(1-lift):0);
        model.rider.position.y = 0.49-.009*pulse + lift * .083 + (ride.gait===2 ? strength*(1-lift)*.038*(1-Math.cos(this.phase*2-.37)):0);
        poseReins(model);
        this.crowdTime += dt;
        this.crowdArms.forEach((arm, i)=>{
            const cycle = (this.crowdTime + i * 2.8) % 12;
            const wave = ride.stage === 'finished' ? 1 : Math.max(0, Math.sin(Math.PI * Math.min(1, cycle / 2.5)));
            arm.rotation.z = ride.warmup ? 0.12 : 0.12 + wave * (1.7 + 0.4 * Math.sin(cycle * 10));
        });
        model.hair.rotation.x=-lift*.5+strength*.23*Math.sin(this.phase);
        model.tail.rotation.z = Math.sin(ride.elapsed * 4.5) * (0.045 + strength * 0.16);
        model.tail.rotation.x = -strength * 0.17 - lift * 0.21;
        if(!classic)for(let i=0;i<5;i++){
            const strand=model.tail.children[i];
            strand.rotation.z=(i-2)*.034+(.025+.065*strength)*Math.sin(ride.elapsed*5.2-i*.57);
            strand.rotation.x=-.04*strength*Math.sin(this.phase-i*.55);
        }
        const animatedGait = ride.backRemaining>0 ? 1 : ride.gait;
        const contacts = legFootfalls(animatedGait, ride.lead);
        const motion=ride.backRemaining>0?-1:animatedGait===3?3*ride.lead:animatedGait;
        const changed=model.motion!==undefined&&motion!==model.motion;
        model.motion=motion;
        // Plant the visible hoof in world space while it bears weight. A
        // small bounded release allows tight turns and prevents impossible IK.
        const useContact=!classic&&!ride.flight;
        let targets=[];
        if(useContact){
            model.body.updateWorldMatrix(true,false);
            let required=0;
            const size=ride.horse.size,still=strength<.025;
            for(const [i,leg] of model.legs.entries()){
                const phase=(1+ride.rhythm-contacts[i])%1;
                const stride=ride.backRemaining>0?.8:ride.strideLength;
                const [reach,lift,flex]=still?[0,0,0]:foot(phase,animatedGait,leg.back,contacts[i],strength,stride,size);
                const support=still||phase<=stanceDuration(animatedGait,leg.back,contacts[i]);
                const localX=leg.hip.position.x*size,localZ=(leg.z+reach)*size;
                const nominal={x:ride.x+Math.cos(ride.a)*localX-Math.sin(ride.a)*localZ,z:ride.z+Math.sin(ride.a)*localX+Math.cos(ride.a)*localZ};
                const plant=plantedTarget(leg.contactAnchor,nominal,support,snap||changed||still||!leg.contactSupport,.22*size);
                leg.contactAnchor=plant.anchor;leg.contactSupport=support;
                const {x,z}=plant.point;
                const grade=ride.course.valley?Math.atan(valley.grade(x,z,ride.a)):0;
                // The hoof pivot sits just above the sole. Terrain slope rotates the hoof below.
                const point=v(x,altitude(x,z)+size*(.077*Math.cos(grade)+lift),z);
                const local=model.body.worldToLocal(point.clone()).sub(leg.hip.position);
                if(support)required=Math.max(required,reachDrop(local.x,local.y,local.z,leg.upper,leg.lower));
                targets.push({point,support,flex,lift,grade});
            }
            const drop=Math.min(.14,required);
            model.contactDrop=snap?drop:Math.max(drop,(model.contactDrop||0)*Math.exp(-Math.max(0,dt)*12));
            model.body.position.y-=model.contactDrop;
            model.body.updateWorldMatrix(true,false);
        }else{
            model.contactDrop=0;
            for(const leg of model.legs){leg.contactAnchor=null;leg.contactSupport=false;leg.lastContactPoint=null;}
        }
        let maxContactGap=0,maxContactSlip=0,supportCount=0;
        for (const [i, leg] of model.legs.entries()){
            const { hip, knee, hoof, back } = leg;
            if(useContact){
                const target=targets[i],local=model.body.worldToLocal(target.point.clone()).sub(hip.position);
                const solution=solveContact(local.x,local.y,local.z,leg.upper,leg.lower,back);
                hip.rotation.set(solution.pitch,0,solution.roll,'ZXY');
                knee.rotation.x=solution.knee;
                if(target.support){
                    const desired=new T.Quaternion().setFromEuler(new T.Euler(target.grade,-ride.a,0,'YXZ'));
                    hoof.quaternion.copy(knee.getWorldQuaternion(new T.Quaternion()).invert().multiply(desired));
                    const actual=hoof.getWorldPosition(v(0,0,0));
                    maxContactGap=Math.max(maxContactGap,Math.abs(actual.y-target.point.y));
                    if(leg.lastContactPoint&&!snap&&!changed)maxContactSlip=Math.max(maxContactSlip,Math.hypot(actual.x-leg.lastContactPoint.x,actual.z-leg.lastContactPoint.z));
                    leg.lastContactPoint=actual;supportCount++;
                }else{
                    hoof.rotation.set(-solution.pitch-solution.knee+target.lift*(back?-.5:.8)+target.flex+target.grade-model.body.rotation.x,0,-solution.roll);
                    leg.lastContactPoint=null;
                }
                leg.blend=null;
                continue;
            }
            if(!classic){hip.rotation.z=0;hoof.rotation.z=0;hoof.rotation.y=0;}
            if(changed)leg.blend={angles:[hip.rotation.x,knee.rotation.x,hoof.rotation.x],time:0};
            if(snap||ride.flight)leg.blend=null;
            const p = ride.flight ? ride.flight.t / ride.flight.duration : 0;
            if (ride.flight) {
                const [h,k,f]=jumpLeg(p,back,ride.lead>0?i%2===1:i%2===0);
                poseGroundLeg(leg,0,0,0);
                const envelope=Math.min(1,p*6,(1-p)*6);
                const weight=envelope*envelope*(3-2*envelope);
                const neutral=[hip.rotation.x+h,knee.rotation.x+k,hoof.rotation.x+f];
                animateGroundLeg(leg,ride.rhythm,contacts[i],animatedGait,strength,0,ride.strideLength,ride.horse.size);
                [hip,knee,hoof].forEach((part,j)=>part.rotation.x+=(neutral[j]-part.rotation.x)*weight);
                continue;
            }
            const phase=(1+ride.rhythm-contacts[i])%1;
            const [reach,stepHeight,flex]=foot(phase,animatedGait,back,contacts[i],strength,ride.strideLength,ride.horse.size);
            const localX=hip.position.x*ride.horse.size,localZ=(leg.z+reach)*ride.horse.size;
            const X=ride.x+Math.cos(ride.a)*localX-Math.sin(ride.a)*localZ;
            const Z=ride.z+Math.sin(ride.a)*localX+Math.cos(ride.a)*localZ;
            const groundRise=(altitude(X,Z)-baseY)/ride.horse.size;
            const tilt=model.body.rotation.x;
            const vertical=groundRise-model.body.position.y+.077+stepHeight;
            const depth=leg.z+reach;
            const localDown=hip.position.y-(vertical*Math.cos(tilt)+depth*Math.sin(tilt))
                + Math.sin(model.body.rotation.z)*hip.position.x;
            const reachZ=depth*Math.cos(tilt)-vertical*Math.sin(tilt)-leg.z;
            poseGroundLeg(leg,reachZ,stepHeight,localDown-leg.standing+stepHeight);
            const grade=ride.course.valley?Math.atan(valley.grade(X,Z,ride.a)):0;
            hoof.rotation.x+=flex+grade-tilt;
            if(leg.blend){
                const t=Math.min(1,(leg.blend.time+=dt)/.16);
                const weight=t*t*(3-2*t);
                [hip,knee,hoof].forEach((part,j)=>part.rotation.x=leg.blend.angles[j]*(1-weight)+part.rotation.x*weight);
                if(t>=1)leg.blend=null;
            }
        }
        for (const [ob, visual] of this.obstacles){
            visual.halo.visible = guide && ob === ride.next;
            for (const part of visual.bars){
                if (part.fall === null) {
                    if (part.shake > 0) {
                        part.shake = Math.max(0, part.shake - dt);
                        part.bar.rotation.z = part.angle + Math.sin(part.shake * 90) * part.shake * 0.13;
                    }
                    continue;
                }
                part.fall = Math.min(1.15, part.fall + dt);
                const t = part.fall;
                const fall=railPose(part.y,part.angle,t);
                part.bar.position.y=fall.y;
                part.bar.position.z = part.z - Math.min(0.75, t * 1.5);
                part.bar.rotation.y = Math.min(0.25, t * 0.48);
                part.bar.rotation.z = fall.angle;
                if (!ride.realistic && cameraMode === 'ride' && dt > 0 && ride.warmup && !ride.flight && t >= 1.15 && Math.hypot(ride.x - ob.x, ride.z - ob.z) > 5) this.rebuild(ob);
            }
        }
        this.particles = this.particles.filter((particle)=>{
            particle.age += dt;
            if (particle.age >= 0.44) {
                this.track.remove(particle.mesh);
                return false;
            }
            const y = particle.wet ? Math.max(0.025, particle.age * 1.6 - 4 * particle.age ** 2) : particle.age * 0.36;
            particle.mesh.position.set(particle.x, altitude(particle.x,particle.z)+y, particle.z);
            const size = 0.10 * Math.max(0.05, 1 - particle.age / 0.44);
            particle.mesh.scale.set(size, size * 0.7, size);
            return true;
        });
        const approach = approachGate(ride);
        this.markers.forEach((arrow, i)=>{
            arrow.visible = false;
            if (!guide || !approach) return;
            if (approach === ride.next && ride.next?.num.endsWith('B') && i >= 2) return;
            const position = atDistance(approach, -[
                3.8,
                6.3,
                9.2,
                12.5,
                16.4
            ][i]);
            if (Math.abs(position.x) > 42 || Math.abs(position.z) > 51) return;
            arrow.visible = true;
            arrow.position.set(position.x, altitude(position.x,position.z), position.z);
            arrow.rotation.y = -approach.a;
        });
        const sin = Math.sin(ride.a), cos = Math.cos(ride.a);
        const narrow = width < height;
        const distance = (wide ? 12 : 8.5) + (narrow ? 3 : 0);
        const cameraPosition = v(ride.x - sin * distance, (wide ? 7.8 : 4.8) + ride.y * 0.85, ride.z + cos * distance);
        const cameraTarget = v(ride.x + sin * (wide ? 3.5 : 2.7), 1.5 + ride.y * 0.65, ride.z - cos * (wide ? 3.5 : 2.7));
        const mobileRide=touchDevice && view==='ride';
        if(mobileRide && !fromSaddle && cameraMode!=='side'){
            const behind=distance+(narrow?1.45:1.8), ahead=(wide?6:4.4)+Math.min(2,ride.speed*.2);
            cameraPosition.set(ride.x-sin*behind,(wide?8.1:5.4)+ride.y*.8,ride.z+cos*behind);
            cameraTarget.set(ride.x+sin*ahead,1.05+ride.y*.6,ride.z-cos*ahead);
        }
        if (fromSaddle) {
            const eyeHeight = ride.y + model.standingHeight * ride.horse.size + 1.15;
            const bob = Math.sin(this.phase) * strength * 0.045;
            cameraPosition.set(ride.x, eyeHeight + bob, ride.z);
            cameraTarget.set(ride.x + sin * 12, eyeHeight + ride.pitch * 2 - (mobileRide ? .95 : 1.6), ride.z - cos * 12);
            if(cameraMode==='hooves'){
                const side=.58*ride.horse.size;
                cameraPosition.x+=cos*side;cameraPosition.z+=sin*side;
                const ahead=mobileRide?(narrow?4.4:5.4):.95;
                cameraTarget.set(ride.x+sin*ahead+cos*side*.5,ride.y+.25,ride.z-cos*ahead+sin*side*.5);
            }
            if (this.shadow) this.shadow.visible = true;
        } else if (cameraMode === 'walk') {
            cameraPosition.set(ride.x, 1.67 + Math.sin(ride.elapsed * 9) * (ride.speed > 0 ? 0.025 : 0), ride.z);
            cameraTarget.set(ride.x + sin * 12, 1.55, ride.z - cos * 12);
            if (this.shadow) this.shadow.visible = false;
        } else {
            if (this.shadow) this.shadow.visible = true;
            if (cameraMode === 'side') {
                const behind=mobileRide?6:1, side=mobileRide && narrow?6.5:9;
                cameraPosition.set(ride.x+cos*side-sin*behind,(mobileRide?4.6:3.3)+ride.y*.4,ride.z+sin*side+cos*behind);
                const ahead=mobileRide?(narrow?1.9:4):1.5;
                cameraTarget.set(ride.x+sin*ahead,1.1+ride.y*.3,ride.z-cos*ahead);
            }
        }
        cameraPosition.y+=baseY;
        cameraTarget.y+=fromSaddle?altitude(cameraTarget.x,cameraTarget.z):baseY;
        cameraPosition.y=Math.max(cameraPosition.y,altitude(cameraPosition.x,cameraPosition.z)+.65);
        if (['drone','tv','top','stand'].includes(cameraMode)){
            const x=ride.x,z=ride.z;
            cameraTarget.set(x,baseY+ride.y+1.3,z);
            if(cameraMode==='drone') cameraPosition.set(x-11*sin+6*cos,14+ride.y*.2,z+11*cos+6*sin);
            if(cameraMode==='top') cameraPosition.set(x,28,z+.2);
            if(cameraMode==='tv') cameraPosition.set(Math.round(x/24)*24+13,5.8,Math.round(z/24)*24+9);
            if(cameraMode==='stand') cameraPosition.set(38,11,z*.8);
            cameraPosition.y+=baseY;
        }
        if(cameraMode==='orbit'){
            const a=Number(el('orbit').value)*Math.PI/180,d=Number(el('zoom').value);
            cameraPosition.set(ride.x+d*Math.sin(a),baseY+ride.y+2.6,ride.z+d*Math.cos(a));
            cameraTarget.set(ride.x,baseY+ride.y+1.4,ride.z);
        }
        this.renderer.toneMappingExposure=cameraMode==='orbit'?Number(el('ev').value):1.03;
        const blend = snap || (fromSaddle && this.lastView!==cameraMode) ? 1 : 1 - Math.exp(-dt * 8);

        if (this.takeoff) {
            const ob = ride.next;
            this.takeoff.visible = Boolean(aids && ride.warmup && ob && ob.kind !== 'poles' && local(ride, ob).along < 0);
            if (ob && this.takeoff.visible) {
                const lead = ride.jumpLead(ob);
                this.takeoff.position.set(ob.x - Math.sin(ob.a) * lead, 0.019, ob.z + Math.cos(ob.a) * lead);
                this.takeoff.position.y+=altitude(this.takeoff.position.x,this.takeoff.position.z);
                this.takeoff.rotation.y = -ob.a;
            }
        }
        this.lastView=cameraMode;
        if(!ride.course.trail && ['ride','wide'].includes(cameraMode)){const edge=Math.max(Math.abs(cameraPosition.x)-43,Math.abs(cameraPosition.z)-52,0);cameraPosition.y+=Math.min(3,edge*.7)}
        this.camera.position.lerp(cameraPosition, blend);
        if (mobileRide && !fromSaddle && ride.course.trail) {
            // Pull the camera toward the horse before a canopy blocks the view.
            const camera = this.camera.position;
            const dx = camera.x - ride.x, dz = camera.z - ride.z;
            const distance = Math.hypot(dx, dz);
            if (distance > 1) {
                let clear = distance;
                for (const tree of (ride.course.valley ? valleyTrees : woodlandTrees)) {
                    const tx = tree.x - ride.x, tz = tree.z - ride.z;
                    const along = (tx * dx + tz * dz) / distance;
                    const across = Math.abs(tx * dz - tz * dx) / distance;
                    const radius = tree.height * .26 + .65;
                    if (along <= 0 || along > distance + radius || across >= radius) continue;
                    clear = Math.min(clear, Math.max(1, along - Math.sqrt(radius * radius - across * across)));
                }
                camera.x = ride.x + dx * clear / distance;
                camera.z = ride.z + dz * clear / distance;
            }
        }
        this.target.lerp(cameraTarget, blend);
        this.camera.lookAt(this.target);
        if(!classic){
            sky(this,ride,dt);
            // Do not change the mesh while airborne. Pixel ratio changes are already averaged by sky().
            if(!ride.flight){
                syncHorseLOD(model,this.q,this.renderer.getPixelRatio(),touchDevice);
                syncHorseLOD(this.companion,this.q,this.renderer.getPixelRatio(),touchDevice);
                syncTackLOD(model);syncTackLOD(this.companion);
            }
            shadeGround(this.shadow,model,Math.max(0,ride.y),ride.course.valley?valley.elevation:null,this.renderer.shadowMap.enabled);
            venue(this,arenaVenue);
            this.extra.visible=!ride.course.trail;
            for(const rotor of this.rotors)rotor.rotation.z=ride.elapsed*(el('weather').value==='wind'?1.3:.38);
            horizon(this,this.scene.children.find(n=>n.isDirectionalLight),el('daytime').value);
            if(view==='replay'&&width<660){
                const shift=Math.min(height*.21,el('replay-panel').offsetHeight*.44);
                this.camera.setViewOffset(width,height,0,shift,width,height);
             }else if(mobileRide&&narrow&&cameraMode==='ride'){
                this.camera.setViewOffset(width,height,0,height*.078,width,height);
            }else if(this.camera.view?.enabled)this.camera.clearViewOffset();
        }
        this.renderer.render(this.scene, this.camera);
        if(!classic){
            canvas.dataset.contactSupport=String(supportCount);
            canvas.dataset.contactGapMm=String(Math.round(maxContactGap*1000));
            canvas.dataset.contactSlipMm=String(Math.round(maxContactSlip*1000));
        }
        if(!classic&&snap){canvas.dataset.calls=this.renderer.info.render.calls;canvas.dataset.meshDetail=model.meshDetail;canvas.dataset.meshTriangles=String(model.skin.geometry.index.count/3);canvas.dataset.tackLod=model.fittedTack.userData.detail;canvas.dataset.tackTriangles=String(model.fittedTack.children.reduce((sum,m)=>sum+m.geometry.index.count/3,0));}
        if(diagnostics&&!classic){
            const output=document.getElementById('ride-diagnostics');
            const now=performance.now(),active=view==='ride'&&!snap&&dt>0;
            output.hidden=!active;
            if(active){
                const frames=this.diagnosticFrames??(this.diagnosticFrames=[]);
                const interval=now-(this.diagnosticLast??now);
                if(interval>0&&interval<1000){frames.push(interval);if(frames.length>120)frames.shift();}
                this.diagnosticLast=now;
                if(frames.length>=10&&now-(this.diagnosticRefresh||0)>500){
                    const sorted=[...frames].sort((a,b)=>a-b),p95=sorted[Math.ceil(sorted.length*.95)-1];
                    const fps=1000/(frames.reduce((sum,n)=>sum+n,0)/frames.length);
                    const gap=Number(canvas.dataset.contactGapMm),slip=Number(canvas.dataset.contactSlipMm);
                    output.textContent=`FPS ${fps.toFixed(1)} · P95 ${p95.toFixed(1)} ms
LOD ${model.meshDetail} · ${model.skin.geometry.index.count/3} trójkątów
Podparcie ${supportCount}/4 · błąd celu ${gap} mm
Przesuw kopyta/klatkę ${slip} mm`;
                    this.diagnosticRefresh=now;
                }
            }else{this.diagnosticFrames=[];this.diagnosticLast=null;}
        }
    }
}






const el = (id)=>document.getElementById(id);
const arena = el('arena');
const menu = el('menu'), hud = el('hud'), overlay = el('overlay');
const audioToggle = el('audio'), aidToggle = el('aids');
const voiceToggle = el('voice');
const playerNameInput = el('player-name');
const playerNameKey = 'parkur-sandry-player-name-v1';
const crowdToggle = el('crowd'), routeToggle = el('route-guide');
const equipmentDetails = el('equipment');
const gearFields = {
    ...Object.fromEntries(Object.keys(accessories).map(key=>[key,el('gear-'+key)])),
    saddle: el('gear-saddle'),
    cloth: el('gear-cloth'),
    outfit: el('gear-outfit')
};
const gearKey = 'parkur-sandry-equipment-v1';
const equipmentByHorse = {};
const soundscape = new ArenaSound();
const notice = el('notice');
const primary = el('panel-primary');
const touch = el('touch'), map = el('ride-map');
const editor = el('editor'), editorMap = el('editor-map');
const heightSelect = el('height'), editorKind = el('editor-kind'), editorHeight = el('editor-height');
const formatSelect = el('format'), lessonSelect = el('lesson');
const surfaceSelect = el('surface'), styleSelect = el('ride-style');
const gentleControls = el('gentle-controls');
const keys = new Set();
const touches = new Map();
const left = [
    'KeyA',
    'ArrowLeft'
], right = [
    'KeyD',
    'ArrowRight'
];
const faster = [
    'KeyW',
    'ArrowUp'
], slower = [
    'KeyS',
    'ArrowDown'
];
const controls = new Set([
    ...left,
    ...right,
    ...faster,
    ...slower,
    'Space',
    'KeyC',
    'KeyR',
    'KeyQ',
    'KeyE',
    'KeyF',
    'KeyG',
    'KeyM',
    'Escape'
]);
let arenaVenue = 0;
let horseIndex = 0, courseIndex = 0, competition = false, height = 60;
let activePlayerName = 'Gość';
let cupMode = false, activeCupRound = -1;
let cupHistory = [];
const cupKey = 'parkur-sandry-cup-pzj-v1';
let view = 'menu';
let ride = new Ride(horses[0], 0);
let ridePurpose = 'main';
let activeLesson = -1, lessonProgress = [
    0,
    0
], cleanLessonParts = new Set();
let walkMark = null, walkMeters = 0;
const replayFields = [
    'x',
    'z',
    'a',
    'y',
    'pitch',
    'speed',
    'gait',
    'tempo',
    'lead',
    'rhythm',
    'recovery',
    'bend',
    'backRemaining'
];
let recording = [], railRecording = [];
let replayRide = null, replayAt = 0, replayIndex = 0, replayPlaying = false, replaySide = true;
let replayReturn = 'result';
let baseRound = null, jumpOffCourse;
const layouts = courses.map(()=>-1);
const layoutsKey = 'parkur-sandry-layouts-v2';
const touchDevice = matchMedia('(pointer:coarse)').matches;
let wide = false, hintTime = 0, mapClock = 0, phoneHelpTime = 0, showMap = !touchDevice;
const cameraModes = ['ride','wide','side','rider','hooves','drone','tv','top','stand'];
let cameraIndex = 0;
function cycleCamera(){cameraIndex=(cameraIndex+1)%cameraModes.length;wide=cameraModes[cameraIndex]==='wide';const names=['Kamera zza konia','Kamera szeroka','Kamera boczna','Widok jeźdźca','Z siodła · spojrzenie na kopyta','Dron','Transmisja','Z góry','Trybuny'];showNotice(names[cameraIndex],1.4)}
const gatesKey='parkur-editor-gates-v1';
function gates(data){
    const parse=(v,fallback)=>v&&Number.isFinite(v.x)&&Number.isFinite(v.z)&&Number.isFinite(v.a)&&Math.abs(v.x)<=36&&Math.abs(v.z)<=44?gate(v.x,v.z,v.a):{...fallback};
    return {start:parse(data?.start,training.start),finish:parse(data?.finish,training.finish)};
}
let savedGates=gates(),editGates=gates();
try{savedGates=gates(JSON.parse(localStorage.getItem(gatesKey)))}catch{}
const practiceKey = 'parkur-sandry-practice-v2';
let practice;
let draft = [], selected = -1, direction = 0, editMode = 'add';
const records = {};
const recordKey = 'parkur-sandry-records-pzj-v1';
const nextLayout = ()=>(layouts[courseIndex] + 1) % 8;
const drivingSimulation = ()=>styleSelect.value === 'simulation';
function ground() {
    if (surfaceSelect.value === 'indoor') return 'indoor';
    return surfaceSelect.value === 'wet' || el('weather').value === 'rain' ? 'wet' : 'sand';
}
const chosenFormat = ()=>formatSelect.value || 'standard';
const lessonIndex = ()=>lessonSelect.value ? Number(lessonSelect.value) : -1;
const resultKey = (layout)=>[
        courseIndex,
        height,
        layout,
        ...drivingSimulation() ? [
            'sim'
        ] : [],
        ...ground() === 'sand' ? [] : [
            ground()
        ],
        ...chosenFormat() === 'standard' ? [] : [
            chosenFormat()
        ],
        ...ridePurpose === 'jump-off' ? [
            'rozgrywka'
        ] : []
    ].join('/');
const clearControls = ()=>{
    if(ride)ride.backRemaining=0;
    keys.clear();
    touches.clear();
    touch.querySelectorAll('.held').forEach((button)=>button.classList.remove('held'));
};
function cleanPlayerName(value = '') {
    return value.trim().replace(/\s+/gu, ' ').slice(0, playerNameInput.maxLength || 28).trim();
}
function savePlayerName() {
    const name = cleanPlayerName(playerNameInput.value);
    playerNameInput.value = name;
    try {
        localStorage.setItem(playerNameKey, name);
    } catch  {}
    return name;
}
try {
    playerNameInput.value = onlineName() || cleanPlayerName(localStorage.getItem(playerNameKey) ?? '');
} catch  {}
playerNameInput.addEventListener('change', savePlayerName);
try {
    const saved = JSON.parse(localStorage.getItem(recordKey) ?? '{}');
    for (const [k, r] of Object.entries(saved ?? {})){
        if (r && Number.isFinite(r.time) && r.time >= 0 && Number.isFinite(r.penalties) && r.penalties >= 0) records[k] = r;
    }
    const savedCup = JSON.parse(localStorage.getItem(cupKey) ?? 'null');
    if (Array.isArray(savedCup)) cupHistory = savedCup.slice(0, cupEvents.length).filter((r)=>r && Number.isFinite(r.time) && r.time >= 0 && Number.isFinite(r.penalties) && r.penalties >= 0);
    const savedLayouts = JSON.parse(localStorage.getItem(layoutsKey) ?? 'null');
    if (Array.isArray(savedLayouts)) courses.forEach((_, i)=>{
        if (Number.isInteger(savedLayouts[i]) && savedLayouts[i] >= 0 && savedLayouts[i] < 8) layouts[i] = savedLayouts[i];
    });
    const savedPractice = JSON.parse(localStorage.getItem(practiceKey) ?? 'null');
    if (Array.isArray(savedPractice)) practice = savedPractice.filter((ob)=>ob && Object.hasOwn(specs, ob.kind) && Number.isFinite(ob.a) && Math.abs(ob.x) < bounds.x && Math.abs(ob.z) < bounds.z).slice(0, 20).map((ob)=>({
            ...obstacle(ob.kind, '', ob.x, ob.z, ob.a),
            span:[2.8,3.5,4.2].includes(ob.span)?ob.span:0,
            height: heights.includes(ob.height ?? 0) ? ob.height : 60
        }));
    audioToggle.checked = localStorage.getItem('parkur-sound') !== 'off';
    voiceToggle.checked = localStorage.getItem('parkur-voice') !== 'off';
    aidToggle.checked = localStorage.getItem('parkur-aids') !== 'off';
    crowdToggle.checked = localStorage.getItem('parkur-crowd') !== 'off';
    routeToggle.checked = localStorage.getItem('parkur-route-guide') !== 'off';
    const savedEquipment = JSON.parse(localStorage.getItem(gearKey) ?? '{}');
    for (const horse of horses)equipmentByHorse[horse.name] = normalizeEquipment(savedEquipment?.[horse.name]);
} catch  {}
function pref(key, value) {
    try {
        localStorage.setItem(key, value ? 'on' : 'off');
    } catch  {}
}
audioToggle.addEventListener('change', ()=>{
    pref('parkur-sound', audioToggle.checked);
    syncSound();
    if (audioToggle.checked) soundscape.start();
});
crowdToggle.addEventListener('change', ()=>{
    pref('parkur-crowd', crowdToggle.checked);
    syncSound();
});
routeToggle.addEventListener('change', ()=>{
    pref('parkur-route-guide', routeToggle.checked);
    updateHud();
    if (view === 'pause') world.draw(ride, 0, wide, false, aidToggle.checked, showGuides());
});
aidToggle.addEventListener('change', ()=>pref('parkur-aids', aidToggle.checked));
voiceToggle.addEventListener('change', ()=>{
    pref('parkur-voice', voiceToggle.checked);
    if (voiceToggle.checked) announce('Spiker włączony.');
    else window.speechSynthesis?.cancel();
});
function pressed(id, value) {
    el(id).setAttribute('aria-pressed', String(value));
}
function timeText(seconds) {
    const hundredths = Math.round(seconds * 100);
    return Math.floor(hundredths / 6000) + ':' + String(Math.floor(hundredths / 100) % 60).padStart(2, '0') + ',' + String(hundredths % 100).padStart(2, '0');
}
function announce(message) {
    if (!voiceToggle.checked || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    try {
        const speaker = window.speechSynthesis;
        const phrase = new SpeechSynthesisUtterance(message);
        const polish = speaker.getVoices().find((voice)=>/^pl(?:-|$)/i.test(voice.lang));
        if (polish) phrase.voice = polish;
        phrase.lang = 'pl-PL';
        phrase.rate = 0.91;
        speaker.cancel();
        speaker.speak(phrase);
    } catch  {}
}
function storeCup() {
    try {
        localStorage.setItem(cupKey, JSON.stringify(cupHistory));
    } catch  {}
}
function updateCupBoard() {
    const completed = cupHistory.length === cupEvents.length;
    el('cup-points').textContent = cupHistory.length + ' / ' + cupEvents.length + ' ukończone';
    el('cup-events').replaceChildren(...cupEvents.map((event, i)=>{
        const row = document.createElement('li'), label = document.createElement('strong'), detail = document.createElement('small');
        const past = cupHistory[i];
        label.textContent = event.title;
        detail.textContent = event.height + ' cm · ' + event.count + ' przeszkód' + (past ? ' · II faza ' + past.penalties + ' pkt' : '');
        row.className = past ? 'done' : i === cupHistory.length ? 'current' : '';
        row.append(label, detail);
        return row;
    }));
    el('cup-reset').hidden = !completed;
}
let world;
function syncSound() {
    soundscape.settings(audioToggle.checked, crowdToggle.checked, view === 'ride');
}
function selectedEquipment() {
    return normalizeEquipment(equipmentByHorse[horses[horseIndex].name]);
}
function showEquipment() {
    if (equipmentDetails.open && world) world.equipmentPortrait(el('equipment-view'), horses[horseIndex], selectedEquipment());
}
function configureEquipment() {
    const choices = {
        ...Object.fromEntries(Object.entries(accessories).map(([key,list])=>[key,list.map(name=>({name}))])),
        saddle: saddles,
        cloth: saddlecloths,
        outfit: riderOutfits
    };
    for (const key of [
        ...Object.keys(accessories),
        'saddle',
        'cloth',
        'outfit'
    ]){
        const field = gearFields[key];
        choices[key].forEach((option, i)=>field.add(new Option(option.name, String(i))));
        field.onchange = ()=>{
            equipmentByHorse[horses[horseIndex].name] = normalizeEquipment({
                ...selectedEquipment(),
                [key]: Number(field.value)
            });
            try {
                localStorage.setItem(gearKey, JSON.stringify(equipmentByHorse));
            } catch  {}
            backdrop();
        };
    }
    equipmentDetails.addEventListener('toggle', ()=>{
        if (equipmentDetails.open && view === 'menu') backdrop();
    });
}
function selectedCourse(layout) {
    const horse = horses[horseIndex], surface = ground();
    if (!competition) {
        const lesson = lessonIndex();
        return lesson >= 0 ? lessonCourse(lesson, horse, surface) : {
            ...(practice?{...practiceCourse(practice),...savedGates}:training),
            surface
        };
    }
    const base = cupMode ? cupEvents[Math.min(cupHistory.length, cupEvents.length - 1)].course : makeCourse(courseIndex, height, layout, true);
    const course = drivingSimulation() ? fitCourse(base, horse, surface) : {
        ...base,
        surface
    };
    if (cupMode) return course;
    const formatted = competitionFormat(course, chosenFormat());
    return chosenFormat() === 'special' ? fitCourse(formatted, horse, surface) : formatted;
}
const challengeRoutes = {
    valley: {title:'Dolina Wisłoka', points:valley.stops},
    trail: { title: 'Leśna pętla', points: trailGates },
    pony: { title: 'Slalom pony games', points: [[0, 29], [-5, 19], [5, 9], [-5, -1], [5, -11], [-5, -21], [0, -32]] }
};
// One rider level (250 XP) opens the next competition height.
const riderXP = () => Number(el('career-summary').dataset.xp) || 0;
const requiredXP = cm => Math.max(0, (cm - 60) / 10 * 250);
const lockedHeight = cm => requiredXP(cm) > riderXP();
const heightHint = cm => cm + ' cm od ' + requiredXP(cm) + ' XP · brakuje ' + (requiredXP(cm) - riderXP()) + ' XP';
const duelHeight = rows => Math.max(0, ...rows.filter(([kind]) => kind !== 'poles' && kind !== 'water').map(row => row[4]));

function contestHeight() {
    if (cupMode) return cupEvents[Math.min(cupHistory.length, cupEvents.length - 1)].height;
    return chosenFormat() === 'special' ? cupEvents[3].height : height;
}

function refreshLicences() {
    const next = heights.find(lockedHeight);
    el('rider-licence').textContent = 'Doświadczenie jeźdźca: ' + riderXP() + ' XP. ' +
        (next ? 'Kolejna wysokość: ' + heightHint(next) + '.' : 'Wszystkie wysokości odblokowane.');
    for (const option of heightSelect.options) {
        const cm = Number(option.value);
        option.disabled = lockedHeight(cm);
        option.textContent = cm + ' cm' + (option.disabled ? ' · od ' + requiredXP(cm) + ' XP' : '');
    }
    const special = formatSelect.querySelector('[value="special"]');
    special.disabled = lockedHeight(cupEvents[3].height);
    special.textContent = 'Dwufazowy specjalny · 90 cm' + (special.disabled ? ' · od 750 XP' : '');
    for (const cm of [60,90]) {
        const button = el('week' + cm);
        button.disabled = !weekendInfo().open || lockedHeight(cm);
        button.textContent = 'Weekend · ' + cm + ' cm' + (lockedHeight(cm) ? ' · od ' + requiredXP(cm) + ' XP' : '');
    }
    const locked = competition && lockedHeight(contestHeight());
    if (locked) {
        el('play').disabled = true;
        el('play-label').textContent = heightHint(contestHeight());
    }
    el('open-warmup').disabled = locked;
    el('walk-warmup').disabled = locked;
    el('walk-start').disabled = locked;
    const invite = el('club-invite');
    if (invite) {
        const cm = Number(invite.dataset.height);
        invite.disabled = lockedHeight(cm);
        invite.textContent = invite.disabled ? heightHint(cm) : 'Przyjmij wyzwanie znajomych';
    }
}

let club=null;
function weekendInfo() {
    const date=new Date(new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw'}).format(new Date())+'T00:00:00Z');
    const day=date.getUTCDay();
    date.setUTCDate(date.getUTCDate()-(day+2)%7);
    return {open:[0,5,6].includes(day),date:date.toISOString().slice(0,10),seed:Math.floor(date.getTime()/604800000)};
}
function clubCourse() {
    if(club.type==='series')return {...makeCourse(club.idx%3,club.height,club.seed%8,true),surface:'sand',title:club.title+' • '+club.city};
    if(club.type==='duel'){
        const obs=club.rows.map(([kind,x,z,a,h,span],i)=>({...obstacle(kind,String(i+1),x,z,a),height:h,span}));
        return {...practiceCourse(obs),...gates(club.lines),title:'Wyzwanie znajomych',surface:club.surface};
    }
    return {...makeCourse(0,club.height || 60,club.seed%8,true),surface:'sand',
        title:club.type==='week'?'Puchar weekendowy · '+club.height+' cm':'Trójbój · skoki'};
}
function launchClub(event){
    const cm = event.type === 'duel' ? duelHeight(event.rows) : event.height || 60;
    if (lockedHeight(cm)) return;
    event.riderHorse ??= horseIndex;
    const terrain=event.type==='tri' && event.phase===1;
    el(terrain?'valley-mode':'arena-mode').click();
    el('training').click();
    club=event;
    start();
}
function parseDuel(token){
    if(!token || token.length>7000) return;
    try{
        const [rows,surface,sim,horse,lines]=JSON.parse(atob(token));
        if(!Array.isArray(rows)||!rows.length||rows.length>20||!['sand','wet','indoor'].includes(surface)||
           typeof sim!=='boolean'||!Number.isInteger(horse)||!horses[horse])return;
        if(rows.some(r=>!Array.isArray(r)||![5,6].includes(r.length)||(r.length===6&&![0,2.8,3.5,4.2].includes(r[5]))||!Object.hasOwn(specs,r[0])||!r.slice(1).every(Number.isFinite)||
            Math.abs(r[1])>=bounds.x||Math.abs(r[2])>=bounds.z||!heights.includes(r[4])))return;
        return {type:'duel',rows,surface,sim,horse,token,lines:gates(lines)};
    }catch{}
}
function clubPanel(result){
    const retry=el('retry-obstacle');
    retry.hidden=result || !ride.warmup || !!challenge || !!club || !ride.retryObstacle;
    el('next-phase').hidden=true;
    const out=el('club-result');
    out.hidden=true;
    if(!result || !club || ride.stage!=='finished')return;
    const score={time:ride.time,faults:ride.totalPenalties};
    if(club.type==='series'){
        const rows=rivals(ride.course,ride.time,ride.totalPenalties);
        out.textContent=seasonCard.finish(club,rows,ride.horse.name);
        out.hidden=false;return;
    }
    if(club.type==='tri'){
        club.scores[club.phase]=score;
        const sum=club.scores.reduce((a,b)=>({time:a.time+b.time,faults:a.faults+b.faults}),{time:0,faults:0});
        out.textContent='Próba '+(club.phase+1)+' z 3 · łącznie '+sum.faults+' pkt karnych · '+timeText(sum.time);
        if(club.phase<2){el('next-phase').hidden=false;el('next-phase').textContent=club.phase===0?'Jedź w teren':'Jedź na parkur';}
    }else{
        const key='parkur-club-'+(club.type==='week'?club.date+'-'+club.height:club.token);
        let best=score;
        try{
            const old=JSON.parse(localStorage.getItem(key));
            if(old && (old.faults<score.faults||old.faults===score.faults&&old.time<score.time))best=old;
            localStorage.setItem(key,JSON.stringify(best));
        }catch{}
        out.textContent=(club.type==='week' && score.faults===0?'Rozeta za czysty przejazd. ':'')+'Twój rekord na tej trasie · '+best.faults+' pkt · '+timeText(best.time);
    }
    out.hidden=false;
}
function configureClub(){
    const picker = el('club-horse');
    horses.forEach((horse, i) => picker.add(new Option(horse.name, String(i))));
    picker.value = String(horseIndex);
    picker.onchange = () => el('horse-' + picker.value).click();
    window.addEventListener('parkur:xp', () => { if (world) selection(); });
    for(const h of [60,90]){
        const info=weekendInfo(),button=el('week'+h);
        button.disabled=!info.open;
        button.onclick=()=>{
            const w=weekendInfo();if(!w.open)return;
            launchClub({type:'week',height:h,...w});
        };
    }
    el('club-note').textContent='Od piątku do niedzieli wszyscy jadą ten sam parkur. W trójboju jeden koń przechodzi ujeżdżenie, teren i skoki.';
    el('three-phase').onclick=()=>launchClub({type:'tri',phase:0,scores:[],seed:0});
    el('next-phase').onclick=()=>{if(club?.type==='tri' && club.phase<2)launchClub({...club,phase:club.phase+1});};
    el('retry-obstacle').onclick=()=>{
        const ob=ride.retryObstacle;
        if(!ob || !ride.warmup || challenge || club)return;
        const pos=atDistance(ob,-13);
        Object.assign(ride,{x:clamp(pos.x,-bounds.x,bounds.x),z:clamp(pos.z,-bounds.z,bounds.z),a:ob.a,gait:0,speed:0,flight:null,y:0,pitch:0,blocked:null,queuedJump:false});
        ride.dropped.delete(ob);world.rebuild(ob);resume();
        showNotice('Najedź prosto. '+(ob.kind==='poles'?'Utrzymaj równy kłus.':'Ustal galop przed przeszkodą.'),4);
    };
    const packCourse=()=>btoa(JSON.stringify([draft.map(o=>[o.kind,o.x,o.z,o.a,o.height||60,o.span||0]),ground(),drivingSimulation(),horseIndex,editGates]));
    async function playDuel(duel){
        const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(duel.token)));
        duel.board='duel-'+Array.from(digest.slice(0,16),x=>x.toString(16).padStart(2,'0')).join('');
        launchClub(duel);
    }
    el('editor-play-duel').onclick=()=>{
        const duel=parseDuel(packCourse());
        if(!duel){editorRefresh('Dodaj co najmniej jedną przeszkodę.');return;}
        if(lockedHeight(duelHeight(duel.rows))){editorRefresh(heightHint(duelHeight(duel.rows)));return;}
        closeEditor(false);void playDuel(duel);
    };
    el('editor-share').onclick=async()=>{
        if(!draft.length){editorRefresh('Dodaj co najmniej jedną przeszkodę.');return;}
        const token=packCourse();
        const url=new URL('https://parkursandry.github.io/');url.searchParams.set('wyzwanie',token);
        const input=el('duel-url');input.hidden=false;input.value=url.href;input.select();
        try{if(navigator.share)await navigator.share({title:'Wyzwanie w Parkurze Sandry',url:url.href});else await navigator.clipboard.writeText(url.href);}
        catch{}editorRefresh('Link do Twojej trasy jest gotowy.');
    };
    const duel=parseDuel(new URLSearchParams(location.search).get('wyzwanie'));
    if(duel){
        const btn=document.createElement('button');btn.className='primary';btn.textContent='Przyjmij wyzwanie · '+duel.rows.length+' przeszkód';
        btn.id='club-invite';btn.dataset.height=String(duelHeight(duel.rows));
        el('club-note').before(btn);
        el('club-horse').closest('details').open=true;
        el('mode-title').closest('details').open=true;
        btn.onclick=()=>playDuel(duel);
    }
    refreshLicences();
}

let challenge = null;
function challengeTick(dt) {
    if (!challenge || ride.over) return;
    ride.time += dt;
    if(ride.wasBacking){challenge.previous={x:ride.x,z:ride.z};return;}
    if (ride.course.trail && Math.max(Math.abs(ride.x),Math.abs(ride.z))>210 && !ride.edgeWarned) {
        showNotice('Skraj lasu. Zawróć w stronę strzałki.',4);ride.edgeWarned=true;
    }
    if (Math.max(Math.abs(ride.x),Math.abs(ride.z))<198) ride.edgeWarned=false;
    if (ride.samples && (!ride.samples.length || ride.time-ride.samples.at(-1)[0]>=.5) && ride.samples.length<14400)
        ride.samples.push([+ride.time.toFixed(2),+ride.x.toFixed(2),+ride.z.toFixed(2),+ride.a.toFixed(2),+ride.speed.toFixed(2),+ride.y.toFixed(2)]);
    if (ride.previous?.samples?.length && el('ghost').checked) {
        const samples=ride.previous.samples;
        let i=ride.ghostIndex || 0;
        while(i+1<samples.length && samples[i+1][0]<=ride.time)i++;
        ride.ghostIndex=i;
        const a=samples[i], b=samples[i+1] || a;
        const t=clamp((ride.time-a[0])/(b[0]-a[0] || 1),0,1), yaw=b[3]-a[3];
        ride.ghostPose=ride.time<=ride.previous.time?[ride.time,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,
            a[3]+Math.atan2(Math.sin(yaw),Math.cos(yaw))*t,a[4],(a[5] || 0)+((b[5] || 0)-(a[5] || 0))*t]:null;
    }
    if (challenge.delivery && challenge.index===1 && !challenge.direction) {
        const near=([x,z])=>Math.hypot(ride.x-x,ride.z-z)<2.8;
        if (near(meadowLoop[1])) challenge.direction='przez las';
        else if (near(meadowLoop.at(-2))) {
            challenge.direction='skrajem łąki';
            challenge.points=[...meadowLoop].reverse();
        } else return;
    }
    const [x, z] = challenge.points[challenge.index];
    if(ride.course.valley){
        const gate={x,z,a:valley.gates[challenge.index].angle};
        const previous=challenge.previous || ride.course.start;
        challenge.previous={x:ride.x,z:ride.z};
        if(!crossing(local(previous,gate),local(ride,gate),0,6.4))return;
    } else if (Math.hypot(ride.x - x, ride.z - z) > 2.8) return;
    if (ride.course.valley) {
        const required = valley.gates[challenge.index].id;
        if (required && !ride.clearedNatural.has(required)) {
            if (hintTime <= 0) showNotice('Wróć przed przeszkodę i przeskocz ją czysto.');
            return;
        }
    }
    if (club?.type==='tri' && club.phase===0) {
        const target=challenge.index===challenge.points.length-1?0:1;
        if (ride.gait!==target || (!target && ride.speed>.15)) {
            if(ride.gait>target+1 && challenge.faultAt!==challenge.index){
                ride.penalties+=1;challenge.faultAt=challenge.index;
                showNotice('Za szybki chód · 1 pkt karny');
            }
            return;
        }
    }
    if (ride.course.valley && challenge.index===valley.fordIndex && !club && ride.gait>2){if(hintTime<=0)showNotice('Przejazd przez bród. Zwolnij do kłusa lub stępa.');return;}
    if (challenge.title==='Spacer z kucykiem' && ride.gait>1) return;
    let split='';
    if(ride.splits){
        const old=ride.previous?.splits?.[challenge.index];
        if(Number.isFinite(old)) split=' · '+(ride.time>=old?'+':'−')+Math.abs(ride.time-old).toFixed(1)+' s';
        ride.splits.push(ride.time);
        if(challenge.index===valley.fordIndex) { ride.fords++; window.dispatchEvent(new CustomEvent('parkur:ford',{detail:{horse:ride.horse.name}})); }
    }
    if(ride.course.valley && challenge.index===valley.fordIndex-1 && !club)
        split+=ride.fords?' · Koń pamięta ten bród.':(ride.temperament==='energiczny'?' · Koń przyspiesza na widok wody. Skróć tempo.':ride.temperament==='odważny'?' · Koń pewnie podchodzi do wody.':' · Pierwszy bród. Poprowadź konia spokojnie.');
    if(club?.type==='tri' && club.phase===0) ride.training.figures++;
    if(ride.course.valley && challenge.index===valley.fordIndex) ride.training.terrainClears++;
    challenge.index++;
    if (challenge.index === challenge.points.length) ride.stage = 'finished';
    else if(challenge.delivery && challenge.index===1) showNotice('Wybierz drogę do przesyłki. Przejedź przez bramkę LAS albo ŁĄKA.',6);
    else if(challenge.delivery && challenge.index===5) showNotice('Przesyłka odebrana. Wróć drugą stroną polany.',5);
    else showNotice('Punkt ' + challenge.index + ' z ' + challenge.points.length + ' zaliczony'+split);
}
function showGuides() {
    return routeToggle.checked && (!ride.realistic || ride.warmup);
}
function selectedTerrain(){
    return ['valley','trail','pony'].find(id=>el(id+'-mode').getAttribute('aria-pressed')==='true');
}
function updateStartLabel(){
    let label='Wjedź na padok';
    if(cupMode) label=cupHistory.length>=cupEvents.length?'Puchar zakończony':'Jedź rundę '+(cupHistory.length+1)+' z '+cupEvents.length;
    else if(competition) label='Wystartuj w konkursie';
    else {
        const terrain=selectedTerrain();
        if(terrain==='valley') label='Wyjedź nad Wisłok';
        else if(terrain==='pony') label='Rozpocznij slalom';
        else if(terrain==='trail') label=({classic:'Wyjedź w teren',meadow:'Rusz przez polanę',delivery:'Jedź po przesyłkę',escort:'Wyrusz z kucykiem'})[el('itinerary').value];
        else if(lessonIndex()>=0) label='Rozpocznij lekcję';
        else if(practice?.length) label='Przejedź własny parkur';
    }
    el('play-label').textContent=label;
}
function selection() {
    for(let i = 0; i < horses.length; i++)pressed('horse-' + i, horseIndex === i);
    for(let i = 0; i < courses.length; i++)pressed('course-' + i, courseIndex === i);
    const horse = horses[horseIndex];
    const kit = selectedEquipment();
    for (const key of [
        ...Object.keys(accessories),
        'saddle',
        'cloth',
        'outfit'
    ])gearFields[key].value = String(kit[key]);
    el('horse-detail').textContent = horse.description+' '+breeds[horseIndex]+' · '+[8,9,10,11,7,6,8,9,7,10][horseIndex]+' lat · '+horse.coat.toLowerCase()+' · tempo '+Math.round(horse.pace*100)+'% · zwrotność '+Math.round(horse.turn*40)+'%.';

    window.dispatchEvent(new CustomEvent('parkur:horse',{detail:{horse:horse.name,index:horseIndex}}));
    pressed('training', !competition && !cupMode);
    pressed('competition', competition && !cupMode);
    pressed('cup', cupMode);
    el('courses').hidden = !competition || cupMode;
    el('cup-board').hidden = !cupMode;
    el('open-editor').hidden = competition || lessonIndex() >= 0;
    el('lesson-label').hidden = competition;
    el('format-label').hidden = !competition || cupMode;
    el('competition-prep').hidden = !competition || cupMode && cupHistory.length >= cupEvents.length;
    el('height-label').hidden = !competition || cupMode || chosenFormat() === 'special';
    el('courses').hidden = !competition || cupMode || chosenFormat() === 'special';
    const play = el('play');
    play.disabled = cupMode && cupHistory.length >= cupEvents.length;
    updateStartLabel();
    if(!world)play.disabled=true;
    el('club-horse').value=String(horseIndex);
    refreshLicences();
    if (cupMode) updateCupBoard();
    const layout = nextLayout();
    const course = selectedCourse(layout);
    if (competition) {
        const preview = course.obstacles.slice(0, 2).map(ob => specs[ob.kind].name + ' ' + Math.round(specFor(ob).height * 100) + ' cm');
        el('warmup-preview').textContent = 'Na rozprężalni: ' + preview.join(' i ') + '.';
    }
    const record = records[resultKey(layout)];
    el('mode-detail').textContent = cupMode ? 'Tabela A. Do drugiej fazy przechodzisz tylko po czystej pierwszej. W drugiej liczą się punkty karne i czas.' : competition ? (chosenFormat() === 'special' ? 'Punkty obu faz i czas drugiej fazy. ' : chosenFormat() === 'jump-off' ? 'Czysty przejazd otwiera rozgrywkę. ' : '') + course.distance + ' m · ' + course.speed + ' m/min · norma ' + timeText(course.phase?.allowed[0] ?? course.allowed) + (record ? ' · rekord ' + record.penalties + ' pkt / ' + timeText(record.time) : '') : lessonIndex() >= 0 ? lessons[lessonIndex()].task : practice ? 'Własny układ · ' + practice.length + ' przeszkód' : 'Zacznij od drągów i krzyżaka. Ćwicz we własnym tempie.';
}
function backdrop() {
    if(!world)return;
    arena.setAttribute('aria-label','Widok padoku w 3D');
    delete arena.dataset.scene;
    delete arena.dataset.course;
    ride = new Ride(horses[horseIndex], competition ? courseIndex : -1, {
        event: selectedCourse(nextLayout()),
        warmup: !competition
    });
    ride.x = 8;
    ride.z = 33;
    ride.a = -0.18;
    world.setRide(ride, selectedEquipment());
    showEquipment();
    world.draw(ride, 0, true, true, false, false);
}
function start(purpose = 'main') {
    if(!world)return;
    if (cupMode && cupHistory.length >= cupEvents.length) {
        toMenu();
        return;
    }
    if (purpose === 'jump-off' && !jumpOffCourse) return;
    if (competition && lockedHeight(contestHeight())) { toMenu(); return; }
    finishTraining();
    ridePurpose = purpose;
    nextCoachAt = 0;
    const mode = selectedTerrain();
    let route = mode && purpose === 'main' && !competition ? challengeRoutes[mode] : null;
    if (mode==='trail' && route && el('itinerary').value!=='classic')
        route={title:el('itinerary').value==='escort'?'Spacer z kucykiem':'Przez polanę',points:meadowLoop};
    if (route && mode==='trail' && el('itinerary').value==='delivery')
        route={title:'Przesyłka na polanę',points:meadowLoop,delivery:true};
    if (club?.type==='tri' && club.phase===0) route={title:'Trójbój · ujeżdżenie',points:[[0,23],[8,14],[0,6],[-8,14],[0,23],[0,12]]};
    challenge = route ? { ...route, index: 0 } : null;
    activeLesson = !club && !competition && !challenge ? lessonIndex() : -1;
    lessonProgress = [
        0,
        0
    ];
    cleanLessonParts = new Set();
    recording = [];
    railRecording = [];
    el('walk-panel').hidden = true;
    el('replay-panel').hidden = true;
    el('lesson-progress').hidden = activeLesson < 0;
    if (activeLesson >= 0) {
        el('lesson-name').textContent = lessons[activeLesson].title;
        el('lesson-task').textContent = lessons[activeLesson].task;
        el('lesson-meter').value = 0;
    }
    activePlayerName = onlineName() || savePlayerName() || 'Gość';
    view = 'ride';
    el('ride-exit').hidden=false;
    syncSound();
    soundscape.start();
    soundscape.reset();
    menu.hidden = true;
    overlay.hidden = true;
    hud.hidden = false;
    touch.hidden = false;
    notice.hidden = true;
    clearControls();
    hintTime = 0;
    phoneHelpTime = touchDevice ? 5 : 0;
    el('phone-help').hidden = !phoneHelpTime;
    if (competition && !cupMode && purpose === 'main') {
        layouts[courseIndex] = nextLayout();
        try {
            localStorage.setItem(layoutsKey, JSON.stringify(layouts));
        } catch  {}
    }
    activeCupRound = cupMode && purpose === 'main' ? cupHistory.length : -1;
    const event = club && !challenge ? {} : challenge ? { ...practiceCourse([]), title: challenge.title, start: gate(0, 35), checkpoints: challenge.points, trail: mode === 'trail', surface: ground() } :
        purpose === 'warmup' ? warmupCourse(selectedCourse(nextLayout())) : purpose === 'jump-off' ? jumpOffCourse : selectedCourse(layouts[courseIndex]);
    if (club && !challenge) Object.assign(event,clubCourse());
    if (challenge && mode === 'valley') {
        event.trail = event.valley = true;
        const [[x,z],[nx,nz]] = valley.route;
        event.start = gate(x,z,Math.atan2(nx-x,z-nz));
        event.obstacles = valley.gates.filter(g=>g.jump).map((g,i)=>({
            ...obstacle(g.kind==='log'?'vertical':'water',String(i+1),...g.jump,g.angle),
            natural:g.id,terrainKind:g.kind,height:60
        }));
    }
    if (purpose === 'main') {
        baseRound = null;
        jumpOffCourse = event.jumpOff;
    }
    ride = new Ride(horses[club?.riderHorse ?? horseIndex], competition ? courseIndex : -1, {
        event,
        warmup: purpose === 'warmup' || (!competition && (!club || !!challenge)),
        official: (!!club && !challenge || competition) && purpose !== 'warmup',
        realistic: club ? (club.sim ?? true) : drivingSimulation() || activeLesson >= 0
    });
    const format = activeCupRound >= 0 ? 'cup' : purpose === 'jump-off' ? 'final' : chosenFormat();
    const track = challenge ? mode : competition && purpose !== 'warmup'
        ? ['arena',activeCupRound >= 0 ? activeCupRound : format === 'special' ? 0 : courseIndex,
           event.obstacles.find(ob=>ob.height)?.height || height,event.layout ?? 0,format].join('-') : null;
    const rankedTrack=club?.type==='duel'?club.board:club?.type==='week'?'week-'+club.date+'-'+club.height:
        !club && !(mode==='trail' && el('itinerary').value!=='classic') && (track==='valley'?valley.board:track);
    ride.rankRun=beginRank(rankedTrack && [rankedTrack,ride.realistic?'sim':'assist',event.surface||ground()].join(':'));
    ride.training={seconds:0,metres:0,climb:0,clean:0,attempts:0,terrainClears:0,figures:0,transitions:0,lastGait:0,lastTransition:0};
    el('training-feedback').hidden=true;
    const preparation = { horse: ride.horse.name, readiness: 1, jumpConfidence: 1 };
    window.dispatchEvent(new CustomEvent('parkur:start', { detail: preparation }));
    ride.readiness = club ? 1 : preparation.readiness;
    ride.jumpConfidence = club ? 1 : preparation.jumpConfidence;
    if(club?.type==='series'&&el('pacer').checked){
        const reference=rivals(event,0,0).find(r=>r.name.startsWith('Maja'));
        ride.pacer=pacer(routePoints(event),event,reference.time);
    }
    if (ride.course.valley && !club) {
        ride.ghostKey='parkur-valley-hills-best-'+horseIndex+'-'+ride.realistic+'-'+event.surface;
        try { ride.previous=JSON.parse(localStorage.getItem(ride.ghostKey)); } catch {}
        ride.samples=[];ride.splits=[];ride.fords=preparation.fords || 0;ride.temperament=preparation.temperament;
    }
    recordPose(true);
    document.querySelectorAll('.contest-only').forEach((cell)=>{
        cell.hidden = ride.warmup && !challenge;
    });
    world.setRide(ride, selectedEquipment());
    world.draw(ride, 0, wide, true, aidToggle.checked, showGuides());
    const scene=world.valley?.visible?'valley':world.woodland?.visible?'trail':
        world.arenaScenery.visible && world.extra?.visible?'arena-'+world.venueId:'classic';
    arena.dataset.scene=scene;
    arena.dataset.course=ride.course.title;
    arena.setAttribute('aria-label',scene.startsWith('arena-')?venues[world.venueId]+' · '+ride.course.title:ride.course.title);
    updateHud();
    updateMap();
    if (ride.warmup && aidToggle.checked) showNotice(touchDevice ? 'Chód + rusza konia · Skok daje sygnał do wybicia' : 'W lub ↑ zmienia chód · spacja rozpoczyna skok', 4);
    if (!ride.warmup) {
        showNotice(activePlayerName + ' · masz 45 sekund na start', 4);
        soundscape.bell();
        announce('Na parkurze: ' + activePlayerName + '. Koń: ' + ride.horse.name + '. Masz czterdzieści pięć sekund na start.');
    } else announce('Trening. Na padoku: ' + activePlayerName + '. Koń: ' + ride.horse.name + '.');
    arena.tabIndex = -1;
    arena.focus({
        preventScroll: true
    });
}
function showNotice(message, seconds = 2.25) {
    notice.textContent = message;
    notice.hidden = false;
    hintTime = seconds;
}
function updateHud() {
    const write = (id, value)=>{
        const node = el(id);
        if (node.textContent !== value) node.textContent = value;
    };
    const slowButton=el('gait-down');
    const canBack=ride.gait===0 && ride.speed===0;
    write('gait-down',ride.backRemaining>0?'Zatrzymaj':canBack?'Cofnij':'Chód −');
    slowButton.disabled=canBack && !ride.backRemaining && ride.backBudget<.05;
    slowButton.setAttribute('aria-label',ride.backRemaining>0?'Zatrzymaj cofanie':canBack?'Cofnij powoli do ośmiu metrów':'Zwolnij chód');
    write('gait', (ride.energy<.8?'Siły '+Math.round(ride.energy*100)+'% · ':'')+(ride.backRemaining>0?'Cofanie · 2 km/h':gaits[ride.gait]) + (ride.speed > 0.1 ? ' · ' + (ride.speed * 3.6).toFixed(1).replace('.', ',') + ' km/h' : ''));
    el('speed-meter').value = (ride.backRemaining>0 ? backingSpeed : ride.speed) * 3.6;
    write('pace', ride.gait ? ride.pacePerMinute + ' m/min · ' + tempos[ride.tempo].toLowerCase() + (ride.strideLength ? ' · foula ' + ride.strideLength.toFixed(1).replace('.', ',') + ' m' : '') : '');
    const next = ride.next;
    write('next', !ride.warmup && !ride.startedGate ? 'Start' : next ? next.num + ' · ' + specs[next.kind].name : ride.warmup ? 'Swobodna jazda' : ride.atPhaseLine ? 'Meta fazy I' : 'Meta');
    if(ride.warmup&&!ride.official&&showGuides()&&next&&!ride.flight&&!challenge&&next.kind!=='poles'){
        const {side,along}=local(ride,next),angle=ride.a-next.a;
        if(along<0&&along>-15&&Math.cos(angle)>.8){
            const offset=side-along*Math.tan(angle),left=-along-ride.jumpLead(next);
            const margin=.65*ride.horse.tolerance*ride.jumpConfidence*(.72+.28*ride.energy);
            write('pace',Math.abs(offset)>.55?(offset>0?'Celuj w lewo':'Celuj w prawo'):
                left < -margin?'Miń i ponów najazd':ride.speed<specFor(next).speed?'Zwiększ tempo':
                left<=margin?'Teraz skok':'Do wybicia '+left.toFixed(1).replace('.',',')+' m');
        }
    }
    if(ride.course.trail&&!ride.over&&challenge&&!ride.flight){
        const grade=ride.course.valley?Math.round(100*valley.grade(ride.x,ride.z,ride.a)):0;
        const metres=Math.round(ride.training?.metres||0);
        write('pace',metres+' m trasy'+(Math.abs(grade)>2?(grade>0?' · podjazd ':' · zjazd ')+Math.abs(grade)+'%':''));
    }
    let cue = showGuides() ? approachCue(ride) : undefined;
    if (challenge && !ride.over) {
        const [x, z] = challenge.points[challenge.index];
        const dx = x - ride.x;
        const dz = z - ride.z;
        cue = { angle: Math.atan2(dx, -dz) - ride.a, distance: Math.hypot(dx, dz) };
    }
    const choosingRoad=challenge?.delivery && challenge.index===1 && !challenge.direction;
    el('route-cue').hidden = !cue || choosingRoad;
    if (cue) {
        el('route-arrow').style.transform = 'rotate(' + cue.angle + 'rad)';
        write('route-distance', (cue.correction ? 'Najazd · ' : '') + Math.round(cue.distance) + ' m');
    }
    write('clock-label', ride.stage === 'ready' ? 'DO STARTU' : ride.course.phase ? 'FAZA ' + (ride.phaseIndex ? 'II' : 'I') + ' · CZAS' : 'CZAS / NORMA');
    write('time', ride.stage === 'ready' ? Math.ceil(ride.startClock) + ' s' : timeText(ride.time) + (ride.allowed ? ' / ' + timeText(ride.allowed) : ''));
    el('time').classList.toggle('over-time', ride.timeFaults > 0);
    write('penalty', ride.totalPenalties + ' pkt');
    if (challenge) {
        write('next', Math.min(challenge.index + 1, challenge.points.length) + ' / ' + challenge.points.length + ' · ' + (ride.course.valley ? valley.stopNames[Math.min(challenge.index,challenge.points.length-1)] : challenge.title==='Spacer z kucykiem'?'prowadź stępem':club?.type==='tri' && club.phase===0?(challenge.index===valley.fordIndex?'zatrzymanie':'koło stępem'):'punkt trasy'));
        if(challenge.delivery) write('next',choosingRoad?'Wybierz bramkę: LAS lub ŁĄKA':challenge.index===0?'Start w bazie':challenge.index<=4?'Odbierz przesyłkę · '+challenge.direction:'Zawieź przesyłkę do bazy');
        write('clock-label', 'CZAS');
    }
    el('balance').hidden = !ride.realistic || ride.gait < 2;
    if (ride.realistic && ride.gait >= 2) write('balance', (ride.balance >= 0.75 ? 'Równowaga' : ride.balance >= 0.53 ? 'Ustaw galop' : 'Brak równowagi') + (ride.gait === 3 ? ride.lead > 0 ? ' · prawa' : ' · lewa' : '') + (ride.collected ? ' · półparada' : ''));
}
function updateMap() {
    const wrap = el('ride-map-wrap');
    wrap.hidden = view !== 'ride' || !showMap;
    if (!wrap.hidden && ride.course.trail) {
        const span=Math.max(110,Math.abs(ride.x)+12,Math.abs(ride.z)+12, ...(challenge?.points || []).flat().map(n=>Math.abs(n)+10));
        const ctx=map.getContext('2d'), scale=Math.min(map.width,map.height)/(2*span);
        ctx.save();ctx.fillStyle='#596f48';ctx.fillRect(0,0,map.width,map.height);
        ctx.translate(map.width/2,map.height/2);ctx.scale(scale,scale);
        if(ride.course.valley) valley.paintRiver(ctx);ctx.beginPath();
        (ride.course.valley ? valley.route : challenge?.points || trailPath).forEach(([x,z],i)=>i?ctx.lineTo(x,z):ctx.moveTo(x,z));
        ctx.strokeStyle='#e8c783';ctx.lineWidth=2;ctx.stroke();
        const dot=(x,z,color)=>{ctx.beginPath();ctx.arc(x,z,3,0,2*Math.PI);ctx.fillStyle=color;ctx.fill();};
        if(challenge && !ride.over) dot(...challenge.points[challenge.index],'#ffce3d');
        if (challenge?.delivery && challenge.index===1 && !challenge.direction) dot(...meadowLoop.at(-2),'#ffce3d');
        if (ride.ghostPose) dot(ride.ghostPose[1],ride.ghostPose[2],'#8cedff');
        dot(ride.x,ride.z,'white');ctx.restore();return;
    }
    if (!wrap.hidden) drawMap(map, ride.course, {
        next: showGuides() ? ride.next : undefined,
        player: ride,
        route: showGuides()
    });
}
el('ride-exit').onclick = () => {
    clearControls();
    if(view === 'ride') panel(false);
    else if(view === 'walk') toMenu();
    else if(view === 'replay') {closeReplay();toMenu();}
};
function finishTraining(finished=false) {
    if(!ride?.training)return;
    const log=ride.training;
    ride.training=null;
    if(log.metres<1)return;
    const detail={...log, horse:ride.horse.name,finished,terrain:!!ride.course.trail,valley:!!ride.course.valley,woodland:!!ride.course.trail&&!ride.course.valley&&challenge?.title==='Leśna pętla',course:ride.course.title,
        time:ride.time||ride.elapsed,competition:ride.official,penalties:ride.totalPenalties,height:ride.course.obstacles[0]?.height||height};
    window.dispatchEvent(new CustomEvent('parkur:finish',{detail}));
}
window.addEventListener('pagehide',event=>{if(!event.persisted)finishTraining();});
function toMenu() {
    finishTraining();
    club = null;
    challenge = null;
    ridePurpose = 'main';
    el('walk-panel').hidden = true;
    el('replay-panel').hidden = true;
    el('lesson-progress').hidden = true;
    window.speechSynthesis?.cancel();
    view = 'menu';
    el('ride-exit').hidden=true;
    syncSound();
    overlay.hidden = true;
    hud.hidden = true;
    touch.hidden = true;
    el('phone-help').hidden = true;
    notice.hidden = true;
    menu.hidden = false;
    updateMap();
    selection();
    backdrop();
    el('horse-' + horseIndex).focus();
}
function panel(isResult) {
    const report=feedback(ride.traces)+trackCoach(ride.traces);
    el('coach-summary').textContent=report;el('coach-summary').hidden=!report;
    el('race').hidden=!(isResult&&ride.official&&ride.stage==='finished'&&!ride.course.phase);
    if(!el('race').hidden)el('race-card').textContent=rivals(ride.course,ride.time,ride.totalPenalties).map((r,i)=>(i+1)+'. '+r.name+' · '+r.points+' pkt · '+r.time.toFixed(2)+' s').join('\n');
    el('lesson-progress').hidden = true;
    el('open-replay').hidden = recording.length < 2;
    el('warmup-start').hidden = ridePurpose !== 'warmup' || isResult;
    el('judge-report').hidden = !isResult;
    view = isResult ? 'result' : 'pause';
    el('ride-exit').hidden=true;
    syncSound();
    clearControls();
    overlay.hidden = false;
    touch.hidden = true;
    el('phone-help').hidden = true;
    updateMap();
    el('stats').hidden = !isResult;
    el('result-player').hidden = !isResult;
    const isCup = activeCupRound >= 0;
    el('record').hidden = !isResult || isCup;
    el('cup-result').hidden = !isResult || !isCup;
    el('panel-retry').hidden = isResult;
    el('preferences').hidden = isResult;
    el('aid-label').hidden = !ride.warmup;
    if (isResult) el('panel').append(el('panel-menu'));
    else el('panel-title').after(el('panel-menu'));
    el('panel-label').textContent = ride.course.title.toLocaleUpperCase('pl');
    if (isResult) {
        const finish = ride.stage === 'finished';
        const time = ride.time, penalties = ride.totalPenalties;
        if(finish && !club && ride.samples?.length && (!ride.previous || time<ride.previous.time)){
            try{localStorage.setItem(ride.ghostKey,JSON.stringify({time,samples:ride.samples,splits:ride.splits}));}catch{}
        }
        if (finish) endRank(ride.rankRun,time,penalties);
        finishTraining(finish);
        recordPose(true);
        if (finish && ridePurpose === 'main' && jumpOffCourse && penalties === 0) baseRound = {
            time,
            penalties
        };
        const key = resultKey(ride.course.layout ?? 0), previous = records[key];
        const best = !club && !challenge && !isCup && finish && (!previous || penalties < previous.penalties || penalties === previous.penalties && time < previous.time);
        const cupScore = {
            time,
            penalties
        };
        if (isCup && finish && activeCupRound === cupHistory.length) {
            cupHistory.push(cupScore);
            storeCup();
        }
        if (best) {
            records[key] = {
                time,
                penalties
            };
            try {
                localStorage.setItem(recordKey, JSON.stringify(records));
            } catch  {}
        }
        const record = records[key];
        el('result-player').textContent = activePlayerName + ' · ' + ride.horse.name;
        el('panel-title').textContent = finish ? 'Parkur ukończony' : ride.stage === 'not-qualified' ? 'Bez awansu do fazy II' : 'Eliminacja';
        el('panel-detail').textContent = finish ? (isCup ? cupEvents[activeCupRound].height : ride.course.obstacles[0]?.height ?? height) + ' cm' : ride.stage === 'not-qualified' ? 'Punkty karne w pierwszej fazie kończą przejazd na pierwszej mecie.' : ride.lastFault + '.';
        el('result-time').textContent = timeText(time) + (ride.allowed ? ' / ' + timeText(ride.allowed) : '');
        el('result-penalty').textContent = penalties + ' pkt' + (ride.timeFaults ? ' · ' + ride.timeFaults + ' za czas' : '');
        if (challenge) {
            el('panel-title').textContent = 'Trasa ukończona';
            el('panel-detail').textContent = challenge.points.length + ' zaliczonych punktów';
            el('result-time').textContent = timeText(time);
            el('record').hidden = true;
        }
        el('record').textContent = best ? 'Nowy rekord tego układu i wysokości' : record ? 'Rekord parkuru · ' + record.penalties + ' pkt · ' + timeText(record.time) : 'Rekord pojawi się po ukończeniu parkuru.';
        if (isCup) {
            el('cup-result').textContent = 'Runda ' + (activeCupRound + 1) + ' z ' + cupEvents.length + (finish ? ' · faza I 0 pkt · faza II ' + penalties + ' pkt' : ' · ukończ obie fazy, aby odblokować dalszą rundę');
            primary.textContent = !finish ? 'Powtórz rundę' : cupHistory.length < cupEvents.length ? 'Jedź kolejną rundę' : 'Zobacz klasyfikację';
            if (finish && cupHistory.length < cupEvents.length && lockedHeight(contestHeight())) {
                el('cup-result').textContent += ' · ' + heightHint(contestHeight());
                primary.textContent = 'Wróć do menu';
            }
        } else primary.textContent = baseRound && ridePurpose === 'main' ? 'Wjedź do rozgrywki' : 'Jedź nowy układ';
        el('judge-notes').replaceChildren(...judgeReport());
        if (finish) soundscape.play('applause', penalties === 0 ? 0.64 : 0.39);
        const outcome = finish ? 'Parkur ukończony.' : ride.stage === 'not-qualified' ? 'Bez awansu do drugiej fazy.' : 'Eliminacja. ' + ride.lastFault + '.';
        const spokenTime = time.toFixed(2).replace('.', ',');
        announce(activePlayerName + '. ' + outcome + ' Czas w sekundach: ' + spokenTime + '. ' + (penalties === 0 ? 'Bez punktów karnych.' : 'Punkty karne: ' + penalties + '.'));
    } else {
        el('panel-title').textContent = 'Pauza';
        el('panel-detail').textContent = touchDevice ? 'Przytrzymaj strzałkę, żeby skręcać. Po zatrzymaniu dotknij Cofnij, aby zrobić krok w tył.' : 'W / S lub ↑ / ↓ — chód · S lub ↓ ze stójki — krok w tył · A / D lub ← / → — skręt · Q / E — tempo · spacja — skok · C — kamera · M — mapa';
        primary.textContent = 'Wróć do jazdy';
    }
    clubPanel(isResult);
    primary.focus({
        preventScroll: true
    });
}
function resume() {
    el('lesson-progress').hidden = activeLesson < 0;
    view = 'ride';
    el('ride-exit').hidden=false;
    syncSound();
    soundscape.start();
    overlay.hidden = true;
    touch.hidden = false;
    clearControls();
    updateMap();
    arena.focus({
        preventScroll: true
    });
}
function judgeReport() {
    const text = ride.judge.map((entry)=>(ride.course.phase ? 'Faza ' + (entry.phase ? 'II' : 'I') + ' · ' : '') + (entry.obstacle ? entry.obstacle + ' · ' : '') + entry.text + (entry.points ? ' · +' + entry.points + ' pkt' : '') + (entry.seconds ? ' · +' + entry.seconds + ' s' : ''));
    if (ride.firstPhase) text.unshift('Faza I · ' + timeText(ride.firstPhase.time) + ' · ' + ride.firstPhase.penalties + ' pkt');
    if (ride.timeFaults && (!ride.firstPhase || ride.phaseIndex === 1)) text.push('Przekroczona norma czasu · +' + ride.timeFaults + ' pkt');
    if (ridePurpose === 'jump-off' && baseRound) text.unshift('Przejazd podstawowy · ' + timeText(baseRound.time) + ' · ' + baseRound.penalties + ' pkt');
    if (!text.length) text.push('Przejazd bez kar.');
    return text.map((message)=>{
        const item = document.createElement('li');
        item.textContent = message;
        return item;
    });
}
function recordPose(force = false) {
    if (!force && ride.elapsed - (recording.at(-1)?.at ?? -1) < 0.05) return;
    const frame = {
        at: ride.elapsed,
        pose: replayFields.map((key)=>ride[key]),
        flight: ride.flight ? {
            ...ride.flight,
            hit: []
        } : null
    };
    if (recording.at(-1)?.at === frame.at) recording[recording.length - 1] = frame;
    else recording.push(frame);
    if (recording.length > 7200) {
        recording.splice(0, 1200);
        railRecording = railRecording.filter((event)=>event.at >= recording[0].at);
    }
}
function positionReplayRails(at) {
    const railState = new Map();
    for (const event of railRecording){
        if (event.at > at) break;
        if (event.rebuild) railState.delete(event.ob);
        else {
            if (!railState.has(event.ob)) railState.set(event.ob, new Map());
            railState.get(event.ob).set(event.index, at - event.at);
        }
    }
    for (const ob of ride.course.obstacles)world.rebuild(ob);
    for (const [ob, parts] of railState)for (const [index, time] of parts)world.setRailTime(ob, index, time);
}
function replayRange(){
    const trace=ride.traces[Number(el('replay-attempt').value)];
    const start=recording[0].at,end=recording.at(-1).at;
    if(!trace||!el('jump-loop').checked)return [start,end,false];
    const a=Math.max(start,trace.at-2.5),b=Math.min(end,trace.at+2.25);
    return b>a?[a,b,true]:[start,end,false];
}
function drawReplay(dt = 0) {
    if (!replayRide || recording.length < 2) return;
    const [start,end,loop]=replayRange();
    if (replayPlaying) {
        if(replayAt<start||replayAt>end)replayAt=start;
        replayAt = Math.min(end, replayAt + dt * Number(el('replay-rate').value));
        if (replayAt >= end){if(loop)replayAt=start;else toggleReplay(false)}
    }
    while(replayIndex > 0 && recording[replayIndex].at > replayAt)replayIndex--;
    while(replayIndex < recording.length - 1 && recording[replayIndex + 1].at <= replayAt)replayIndex++;
    const base = recording[replayIndex], next = recording[replayIndex + 1] ?? base;
    const mix = next.at === base.at ? 0 : (replayAt - base.at) / (next.at - base.at);
    for (const [i, key] of replayFields.entries()){
        const delta = next.pose[i] - base.pose[i];
        replayRide[key] = key === 'gait' || key === 'tempo' || key === 'lead' ? base.pose[i] : key === 'rhythm' ? (1 + base.pose[i] + (base.pose[replayFields.indexOf('backRemaining')]>0 ? -((1-delta)%1) : (delta+1)%1)*mix) % 1 : base.pose[i] + delta * mix;
    }
    replayRide.elapsed=replayAt;
    replayRide.flight = base.flight ? {...base.flight,t:Math.min(base.flight.duration,base.flight.t+replayAt-base.at)} : null;
    positionReplayRails(replayAt);
    compareAt(replayAt);
    world.draw(replayRide, 0, true, true, false, false, el('angle').value || (replaySide ? 'side' : 'ride'));
    el('replay-seek').value = String(replayAt);
}
function toggleReplay(play) {
    replayPlaying = play;
    el('replay-play').textContent = play ? 'Wstrzymaj' : 'Odtwórz';
}
function replayAttempt(seek = false) {
    const trace = ride.traces[Number(el('replay-attempt').value)];
    if (!trace || trace.at < recording[0].at) {
        el('replay-metrics').textContent = 'W tym nagraniu nie ma prób skoku.';
        el('replay-contact').textContent = '';
        return;
    }
    const lengths = trace.approach.map((value)=>value.toLocaleString('pl-PL', {
            maximumFractionDigits: 2
        })).join(' / ');
    el('replay-metrics').textContent = 'Foule w metrach: ' + (lengths || 'brak pełnej fouli') + ' · kąt ' + Math.round(trace.angle) + '° · wybicie ' + trace.takeoff.toLocaleString('pl-PL', {
        maximumFractionDigits: 2
    }) + ' m · równowaga ' + Math.round(trace.balance * 100) + '%';
    el('replay-contact').textContent = trace.result + (trace.contacts.length ? ' · ' + trace.contacts.join(' · ') : '');
    if (seek) {
        replayAt = el('jump-loop').checked?replayRange()[0]:Math.max(recording[0].at, trace.at - 1);
        drawReplay();
    }
}
let reference,referenceKey;
function compareAt(t){
    if(!reference||!world.referenceModel)return;
    const pose=sample(reference.frames,t),m=world.referenceModel;
    m.root.visible=!!pose&&el('show-reference').checked;
    if(!m.root.visible)return;
    const [,x,z,a,speed,y,pitch,rhythm,gait]=pose;
    m.root.position.set(x,y+(ride.course.valley?valley.elevation(x,z):0),z);
    m.root.rotation.y=-a;m.body.rotation.x=pitch;
    const walk=Math.round(gait);
    const offsets=legFootfalls(walk,1);
    m.legs.forEach((leg,i)=>animateGroundLeg(leg,rhythm,offsets[i],walk,Math.min(1,speed/3),0));
    el('reference-note').textContent=reference.horse+' · odstęp '+Math.hypot(x-replayRide.x,z-replayRide.z).toFixed(1)+' m · tempo '+Math.round(speed*60)+' m/min';
}
el('show-reference').onchange=()=>{el('reference-note').textContent='';drawReplay()};
el('store-reference').onclick=async()=>{
    const frames=recording.map(({at,pose:p})=>[at,p[0],p[1],p[2],p[5],p[3],p[4],p[9],p[6]]);
    try{await archive(referenceKey,{horse:ride.horse.name,frames});el('reference-note').textContent='Wzorzec zapisany. Porównasz go w następnej powtórce tej trasy.'}
    catch{el('reference-note').textContent='Nie udało się zapisać wzorca na urządzeniu.'}
};
function openReplay() {
    if (recording.length < 2 || view !== 'result' && view !== 'pause') return;
    replayReturn = view;
    view = 'replay';
    el('ride-exit').hidden=false;
    replayRide = new Ride(ride.horse, -1, {
        event: ride.course,
        warmup: ride.warmup,
        realistic: ride.realistic
    });
    world.setRide(replayRide, selectedEquipment());
    reference=null;world.referenceModel=null;
    el('reference-note').textContent='Zapisz wzorzec, aby porównać dwie jazdy po tej trasie.';
    const current=replayRide;
    referenceKey=routeKey(ride.course,onlineName()||'guest');
    archive(referenceKey).then(saved=>{
        if(!saved||current!==replayRide||view!=='replay'||classic)return;
        reference=saved;
        const m=world.referenceModel=horseModel(world.track,horses.find(h=>h.name===saved.horse)||ride.horse);
        const material=new Three.MeshBasicMaterial({color:0x5deadd,transparent:true,opacity:.23,depthWrite:false});
        m.root.traverse(n=>{if(n.isMesh)n.material=material});
        m.ghostMaterial=material;drawReplay();
    }).catch(()=>{el('reference-note').textContent='Porównanie niedostępne w tej przeglądarce.'});
    overlay.hidden = hud.hidden = true;
    el('replay-panel').hidden = false;
    notice.hidden=true;el('phone-help').hidden=true;
    const seek = el('replay-seek'), attempts = el('replay-attempt');
    seek.min = String(recording[0].at);
    seek.max = String(recording.at(-1).at);
    attempts.replaceChildren();
    const firstAttempt = ride.traces.findIndex((trace)=>trace.at >= recording[0].at);
    ride.traces.forEach((trace, i)=>{
        if (firstAttempt >= 0 && i >= firstAttempt) attempts.add(new Option(trace.obstacle.num + ' · ' + timeText(trace.at) + ' · ' + trace.result, String(i)));
    });
    attempts.disabled = firstAttempt < 0;
    el('jump-loop').checked=false;el('jump-loop').disabled=attempts.disabled;
    if (!attempts.disabled) attempts.value = String(firstAttempt);
    replayAt = recording[0].at;
    replayIndex = 0;
    el('replay-camera').textContent = replaySide ? 'Widok zza konia' : 'Kamera z boku';
    toggleReplay(false);
    replayAttempt();
    drawReplay();
    el('replay-play').focus();
}
function closeReplay() {
    if(capture?.state==="recording")capture.stop();
    toggleReplay(false);
    replayRide = null;
    view = replayReturn;
    el('ride-exit').hidden=true;
    el('replay-panel').hidden = true;
    overlay.hidden = hud.hidden = false;
    world.setRide(ride, selectedEquipment());
    positionReplayRails(ride.elapsed);
    world.draw(ride, 0, wide, true, aidToggle.checked, showGuides());
    el('open-replay').focus();
}
function drawWalk() {
    const course = ride.course;
    const selected = course.obstacles[Number(el('walk-target').value) || 0];
    if (selected) {
        const index = course.obstacles.indexOf(selected);
        const previous = course.obstacles[index - 1];
        const sameNumber = previous && /[BC]$/.test(selected.num) && previous.num.slice(0, -1) === selected.num.slice(0, -1);
        el('walk-distance').textContent = Math.hypot(ride.x - selected.x, ride.z - selected.z).toFixed(1).replace('.', ',') + ' m do przeszkody' + (sameNumber ? ' · odstęp w szeregu ' + combinationGap(previous, selected).toFixed(1).replace('.', ',') + ' m' : '');
    }
    el('walk-measure').textContent = walkMark ? 'Przebyta odległość ' + walkMeters.toFixed(1).replace('.', ',') + ' m · ok. ' + Math.round(walkMeters / 0.75) + ' kroków po 75 cm' : 'Zaznacz początek, aby zmierzyć linię krokami.';
    drawMap(el('walk-map'), course, {
        selected,
        player: ride,
        route: false
    });
    world.draw(ride, 0, true, true, false, false, 'walk');
}
function moveWalker(distance, turn, dt) {
    ride.a += turn;
    const x = clamp(ride.x + Math.sin(ride.a) * distance, -bounds.x, bounds.x);
    const z = clamp(ride.z - Math.cos(ride.a) * distance, -bounds.z, bounds.z);
    if (walkMark) walkMeters += Math.hypot(x - ride.x, z - ride.z);
    Object.assign(ride, {
        x,
        z,
        speed: dt ? Math.abs(distance) / dt : 0,
        elapsed: ride.elapsed + dt
    });
    drawWalk();
}
function openWalk() {
    if (!competition || cupMode && cupHistory.length >= cupEvents.length) return;
    view = 'walk';
    el('ride-exit').hidden=false;
    clearControls();
    walkMark = null;
    walkMeters = 0;
    const course = selectedCourse(nextLayout());
    ride = new Ride(horses[horseIndex], courseIndex, {
        event: course
    });
    world.setRide(ride, selectedEquipment());
    menu.hidden = true;
    el('walk-panel').hidden = false;
    el('walk-course').textContent = course.title + ' · ' + course.distance + ' m · ' + course.speed + ' m/min';
    const target = el('walk-target');
    target.replaceChildren();
    course.obstacles.forEach((ob, i)=>{
        target.add(new Option(ob.num + ' · ' + specs[ob.kind].name, String(i)));
    });
    target.value = '0';
    drawWalk();
    el('walk-forward').focus();
}
function lessonTick(dt) {
    if (activeLesson < 0 || el('lesson-meter').value >= 1) return;
    const steady = ride.gait === 3 && ride.speed >= 3.8 && ride.balance >= 0.73 && !ride.flight;
    let progress = 0;
    if (activeLesson === 0) {
        lessonProgress[0] = steady ? lessonProgress[0] + dt : 0;
        progress = lessonProgress[0] / 5;
    } else if (activeLesson === 2) {
        if (steady && ride.tempo !== 1) {
            const direction = ride.tempo === 0 ? 0 : 1;
            lessonProgress[direction] = Math.min(2, lessonProgress[direction] + dt);
        }
        progress = (lessonProgress[0] + lessonProgress[1]) / 4;
    } else if (activeLesson === 4) {
        if (ride.gait === 3 && Math.abs(ride.bend) > 0.21 && !ride.flight) lessonProgress[0] += dt;
        progress = Number(lessonProgress[0] >= 0.45) * 0.25 + Number(ride.halfHalts > 0) * 0.25 + Number(cleanLessonParts.size > 0) * 0.5;
    } else progress = cleanLessonParts.size / lessons[activeLesson].group.length;
    el('lesson-meter').value = Math.min(1, progress);
    if (progress >= 1) {
        el('lesson-task').textContent = 'Zadanie ukończone. Następną lekcję wybierzesz w menu.';
        announce('Lekcja ukończona.');
        if(ride.training)ride.training.figures++;
        finishTraining(true);
    }
}
let nextCoachAt = 0;
function coachTick() {
    if (!ride.warmup || !ride.realistic || !aidToggle.checked || ride.flight ||
        hintTime > 0 || ride.elapsed < nextCoachAt || ride.speed < 1) return;
    const cue = approachCue(ride);
    if (!cue || cue.distance > 22) return;
    let message;
    if (cue.correction || Math.abs(cue.angle) > 0.42) {
        message = 'Wyprostuj najazd i kieruj konia na środek przeszkody.';
    } else if (ride.gait === 3 && ride.balance < 0.65) {
        message = 'Ustabilizuj galop półparadą i utrzymaj równy rytm.';
    } else if (ride.next?.kind === 'poles' && ride.gait > 2) {
        message = 'Przejdź do kłusa przed drągami.';
    }
    if (!message) return;
    nextCoachAt = ride.elapsed + 8;
    showNotice(message, 4);
    announce(message);
}
function editorMode(mode) {
    editMode = mode;
    pressed('editor-add', mode === 'add');
    pressed('editor-move', mode === 'move');
    if (mode === 'add') selected = -1;
    editorRefresh(mode === 'move' ? 'Wybierz przeszkodę i dotknij nowego miejsca.' : 'Dotknij planu, aby dodać przeszkodę.');
}
function editorRefresh(message) {
    const copy = {...practiceCourse(draft),...editGates};
    if(draft[selected])el('span').value=String(draft[selected].span||0);
    el('distance').textContent=draft.length+' / 20 przeszkód · między środkami: '+Math.round(draft.slice(1).reduce((sum,o,i)=>sum+Math.hypot(o.x-draft[i].x,o.z-draft[i].z),0))+' m';
    const item = draft[selected];
    if (item) {
        editorKind.value = item.kind;
        editorHeight.value = String(item.height ?? 60);
    }
    editorHeight.disabled = [
        'poles',
        'water'
    ].includes(editorKind.value);
    el('editor-remove').disabled = !item;
    el('editor-earlier').disabled = selected <= 0;
    el('editor-later').disabled = selected < 0 || selected >= draft.length - 1;
    el('editor-direction').textContent = 'Kierunek najazdu · ' + (Math.round((item?.a ?? direction) * 180 / Math.PI) % 360 + 360) % 360 + '°';
    el('editor-list').replaceChildren(...draft.map((ob, i)=>{
        const row = document.createElement('li'), button = document.createElement('button');
        button.textContent = specs[ob.kind].name + (ob.kind === 'poles' || ob.kind === 'water' ? '' : ' · ' + (ob.height ?? 60) + ' cm');
        button.setAttribute('aria-pressed', String(i === selected));
        button.onclick = ()=>{
            selected = i;
            direction = ob.a;
            editorMode('move');
            el('editor-list').children[i]?.querySelector('button')?.focus();
        };
        row.append(button);
        return row;
    }));
    if (message) el('editor-message').textContent = message;
    drawMap(editorMap, copy, {
        selected: copy.obstacles[selected],
        edit: true,
        direction
    });
}
function openEditor() {
    editGates=gates(savedGates);
    view = 'editor';
    menu.inert = true;
    editor.hidden = false;
    draft = (practice ?? training.obstacles).map((ob)=>({
            ...ob,
            height: ob.height ?? 60
        }));
    direction = 0;
    editorKind.value = 'vertical';
    editorHeight.value = '60';
    editorMode('add');
    editorKind.focus();
}
function closeEditor(save) {
    if (save) {
        practice = draft.map((ob)=>({
                ...ob
            }));
        try {
            savedGates=gates(editGates);localStorage.setItem(gatesKey,JSON.stringify(savedGates));localStorage.setItem(practiceKey, JSON.stringify(practice));
        } catch  {}
        selection();
        backdrop();
    }
    view = 'menu';
    el('ride-exit').hidden=true;
    editor.hidden = true;
    menu.inert = false;
    el('open-editor').focus();
}
function configureEditor() {
    el('open-editor').onclick = openEditor;
    el('editor-save').onclick = ()=>closeEditor(true);
    el('editor-cancel').onclick = ()=>closeEditor(false);
    el('editor-add').onclick = ()=>editorMode('add');
    el('editor-move').onclick = ()=>editorMode('move');
    el('editor-remove').onclick = ()=>{
        if (selected >= 0) draft.splice(selected, 1);
        editorMode('add');
    };
    el('editor-default').onclick = ()=>{
        editGates=gates();draft = training.obstacles.map((ob)=>({
                ...ob,
                height: 60
            }));
        direction = 0;
        editorMode('add');
    };
    el('editor-empty').onclick = ()=>{
        draft = [];
        direction = 0;
        editorMode('add');
    };
    editorKind.onchange = ()=>{
        const ob = draft[selected];
        if (ob) Object.assign(ob, {
            kind: editorKind.value,
            lead: specs[editorKind.value].lead
        });
        editorRefresh();
    };
    editorHeight.onchange = ()=>{
        if (draft[selected]) draft[selected].height = Number(editorHeight.value);
        editorRefresh();
    };
    for (const [id, delta] of [
        [
            'editor-left',
            -1
        ],
        [
            'editor-right',
            1
        ]
    ]){
        el(id).onclick = ()=>{
            direction = (draft[selected]?.a ?? direction) + delta * Math.PI / 12;
            if (draft[selected]) draft[selected].a = direction;
            editorRefresh();
        };
    }
    for (const [id, delta] of [
        [
            'editor-earlier',
            -1
        ],
        [
            'editor-later',
            1
        ]
    ]){
        el(id).onclick = ()=>{
            if (!draft[selected] || !draft[selected + delta]) return;
            [draft[selected], draft[selected + delta]] = [
                draft[selected + delta],
                draft[selected]
            ];
            selected += delta;
            editorRefresh();
        };
    }
    for(const key of ['start','finish'])el('place-'+key).onclick=()=>{editMode=key;editorRefresh('Dotknij planu, aby ustawić '+(key==='start'?'start':'metę')+'. Kierunek wybierzesz strzałkami obrotu.');selected=-1};
    let drag=null;
    editorMap.addEventListener('pointerdown',e=>{
        if(e.button!==0||['start','finish'].includes(editMode))return;
        const p=mapPoint(editorMap,e);
        const i=draft.findIndex(o=>Math.hypot(p.x-o.x,p.z-o.z)<3.2);
        if(i<0)return;
        selected=i;direction=draft[i].a;
        drag={id:e.pointerId,x:draft[i].x,z:draft[i].z};editorMap.setPointerCapture(e.pointerId);editorMode('move');
    });
    editorMap.addEventListener('pointermove',e=>{
        if(!drag||drag.id!==e.pointerId||!draft[selected])return;
        const p=mapPoint(editorMap,e);
        if(Math.abs(p.x)>39||Math.abs(p.z)>47||Math.hypot(p.x,p.z-46)<5||draft.some((o,i)=>i!==selected&&Math.hypot(o.x-p.x,o.z-p.z)<5))return;
        Object.assign(draft[selected],p);
        const course={...practiceCourse(draft),...editGates};
        drawMap(editorMap,course,{selected:course.obstacles[selected],edit:true,direction});
    });
    editorMap.addEventListener('pointercancel',()=>{if(drag&&draft[selected])Object.assign(draft[selected],{x:drag.x,z:drag.z});drag=null;editorRefresh()});
    editorMap.addEventListener('pointerup', (event)=>{
        if(drag){drag=null;editorRefresh('Wybrano przeszkodę '+(selected+1));return}
        if (event.button !== 0) return;
        const p = mapPoint(editorMap, event);
        if(['start','finish'].includes(editMode)){
            if(Math.abs(p.x)>36||Math.abs(p.z)>44||draft.some(o=>Math.hypot(o.x-p.x,o.z-p.z)<5))return editorRefresh('Odsuń linię od przeszkód i krawędzi.');
            editGates[editMode]=gate(p.x,p.z,direction);editorMode('add');return;
        }
        if (Math.abs(p.x) > bounds.x - 4 || Math.abs(p.z) > bounds.z - 5 || Math.hypot(p.x, p.z - 46) < 5) {
            editorRefresh('Zostaw miejsce przy ogrodzeniu i wejściu na padok.');
            return;
        }
        const index = draft.findIndex((ob)=>Math.hypot(p.x - ob.x, p.z - ob.z) < 3.2);
        if (index >= 0) {
            selected = index;
            direction = draft[index].a;
            editorMode('move');
            return;
        }
        if (draft.some((ob, i)=>i !== selected && Math.hypot(p.x - ob.x, p.z - ob.z) < 5)) {
            editorRefresh('Odsuń przeszkodę od sąsiedniej co najmniej o 5 m.');
            return;
        }
        if (editMode === 'move') {
            if (!draft[selected]) {
                editorRefresh('Najpierw wybierz przeszkodę.');
                return;
            }
            Object.assign(draft[selected], p);
            editorRefresh('Przesunięto przeszkodę ' + (selected + 1) + '.');
        } else {
            if (draft.length >= 20) {
                editorRefresh('Na padoku mieści się maksymalnie 20 przeszkód.');
                return;
            }
            const ob = obstacle(editorKind.value, '', p.x, p.z, direction);
            draft.push({
                ...ob,span:Number(el('span').value),
                height: Number(editorHeight.value)
            });
            editorRefresh('Dodano przeszkodę ' + draft.length + '.');
        }
    });
}
function configureTouch() {
    const actions = {
        faster: ()=>ride.changeGait(1),
        slower: ()=>ride.changeGait(-1),
        jump: ()=>ride.jump(),
        shorter: ()=>ride.changeTempo(-1),
        longer: ()=>ride.changeTempo(1),
        camera: ()=>{
            cycleCamera();
        },
        map: ()=>{
            showMap = !showMap;
            updateMap();
        },
        pause: ()=>panel(false),
        collect: ()=>ride.halfHalt(),
        lead: ()=>ride.switchLead()
    };
    touch.querySelectorAll('[data-action]').forEach((button)=>{
        const action = button.dataset.action;
        let quickTap = -1000;
        if (action === 'jump') button.addEventListener('pointerdown', (event)=>{
            if (view !== 'ride' || event.pointerType !== 'touch') return;
            event.preventDefault();
            quickTap = performance.now();
            actions.jump();
        });
        button.onclick = (event)=>{
            if (view === 'ride' && !(action === 'jump' && event?.detail && performance.now() - quickTap < 500)) actions[action]?.();
        };
    });
    touch.querySelectorAll('[data-hold]').forEach((button)=>{
        button.addEventListener('pointerdown', (event)=>{
            if (view !== 'ride' || event.button > 0) return;
            event.preventDefault();
            button.setPointerCapture(event.pointerId);
            touches.set(event.pointerId, Number(button.dataset.hold));
            button.classList.add('held');
        });
        const release = (event)=>{
            touches.delete(event.pointerId);
            button.classList.remove('held');
        };
        for (const type of [
            'pointerup',
            'pointercancel',
            'lostpointercapture'
        ])button.addEventListener(type, release);
    });
}
function init() {
    lessons.forEach((lesson, i)=>lessonSelect.add(new Option(lesson.title, String(i))));
    for (const value of heights){
        for (const select of [
            heightSelect,
            editorHeight
        ])select.add(new Option(value + ' cm', String(value)));
    }
    for (const [kind, spec] of Object.entries(specs))editorKind.add(new Option(spec.name, kind));
    heightSelect.value = String(height);
    heightSelect.onchange = ()=>{
        height = Number(heightSelect.value);
        selection();
        backdrop();
    };
    const horseCards = horses.map((horse, i)=>{
        const button = document.createElement('button');
        button.id = 'horse-' + i;
        button.className = 'horse';
        button.innerHTML = '<canvas width="320" height="142" aria-hidden="true"></canvas><span class="name"></span><span class="coat"></span>';
        button.querySelector('.name').textContent = horse.name;
        button.querySelector('.coat').textContent = breeds[i];button.title=horse.coat+' · '+horse.description;
        button.onclick = ()=>{
            horseIndex = i;
            selection();
            backdrop();
        };
        el('horses').append(button);
        return button.querySelector('canvas');
    });
    for (const [i, course] of courses.entries()){
        const button = document.createElement('button');
        button.id = 'course-' + i;
        button.className = 'course';
        button.innerHTML = '<strong></strong><span></span>';
        button.querySelector('strong').textContent = course.title;
        button.querySelector('span').textContent = course.description;
        button.onclick = ()=>{
            courseIndex = i;
            selection();
            backdrop();
        };
        el('courses').append(button);
    }
    try {
        world = new World(arena);
    } catch (error) {console.error(error.stack);
        menu.dataset.noGraphics='true';
    }
    if(world){
        const stable=document.querySelector('.stable-card');
        const reveal=()=>{if(stable.open){stable.removeEventListener('toggle',reveal);world.portraits(horseCards);world.draw(ride,0,true,true,false,false)}};
        stable.addEventListener('toggle',reveal);reveal();
    }
    configureEquipment();
const santaButton=el('santa-event');
function refreshSanta(){const available=santaToday();santaButton.hidden=!available;if(!available&&santaMode){santaMode=false;if(view==='menu')backdrop();}santaButton.setAttribute('aria-pressed',String(santaMode));el('santa-label').textContent=santaMode?'Wróć do zwykłego stroju':'Dziś Mikołajki – jedź jak Święty Mikołaj!';}
santaButton.addEventListener('click',()=>{if(!santaToday())return;santaMode=!santaMode;refreshSanta();backdrop();});refreshSanta();setInterval(refreshSanta,1000);document.addEventListener('visibilitychange',refreshSanta);
    configureEditor();
    configureTouch();
    el('training').onclick = ()=>{
        competition = false;
        cupMode = false;
        selection();
        backdrop();
    };
    el('competition').onclick = ()=>{
        competition = true;
        cupMode = false;
        selection();
        backdrop();
    };
    el('cup').onclick = ()=>{
        competition = true;
        cupMode = true;
        selection();
        backdrop();
    };
    el('cup-reset').onclick = ()=>{
        cupHistory = [];
        storeCup();
        selection();
        backdrop();
    };
    for (const select of [
        formatSelect,
        lessonSelect,
        surfaceSelect,
        styleSelect
    ])select.onchange = ()=>{
        selection();
        backdrop();
    };
    el('itinerary').addEventListener('change',updateStartLabel);
    window.addEventListener('parkur:terrain',updateStartLabel);
    lessonSelect.addEventListener('change',()=>{if(lessonIndex()>=0)el('arena-mode').click();});
    el('play').onclick = ()=>start();
    el('panel-retry').onclick = ()=>start(ridePurpose);
    el('panel-menu').onclick = toMenu;
    primary.onclick = ()=>{
        if (view === 'pause') resume();
        else start(baseRound && ridePurpose === 'main' ? 'jump-off' : 'main');
    };
    el('open-walk').onclick = openWalk;
    el('open-warmup').onclick = ()=>start('warmup');
    el('walk-warmup').onclick = ()=>start('warmup');
    el('walk-start').onclick = ()=>start();
    el('walk-exit').onclick = toMenu;
    el('walk-left').onclick = ()=>moveWalker(0, -0.22, 0);
    el('walk-right').onclick = ()=>moveWalker(0, 0.22, 0);
    el('walk-forward').onclick = ()=>moveWalker(0.75, 0, 0);
    el('walk-backward').onclick = ()=>moveWalker(-0.75, 0, 0);
    el('walk-mark').onclick = ()=>{
        walkMark = {
            x: ride.x,
            z: ride.z
        };
        walkMeters = 0;
        drawWalk();
    };
    el('walk-target').onchange = drawWalk;
    el('warmup-start').onclick = ()=>start();
    el('open-replay').onclick = openReplay;
    el('replay-exit').onclick = closeReplay;
    el('replay-play').onclick = ()=>{
        if (!replayPlaying && replayAt >= recording.at(-1).at) replayAt = recording[0].at;
        toggleReplay(!replayPlaying);
    };
    el('replay-camera').onclick = ()=>{
        el('angle').value='';el('lens').hidden=true;replaySide = !replaySide;
        el('replay-camera').textContent = replaySide ? 'Widok zza konia' : 'Kamera z boku';
        drawReplay();
    };
    el('replay-seek').oninput = ()=>{
        replayAt = Number(el('replay-seek').value);
        drawReplay();
    };
    el('jump-loop').onchange=()=>{
        if(el('jump-loop').checked){replayAttempt(true);toggleReplay(true)}
    };
    el('replay-attempt').onchange = ()=>replayAttempt(true);
    selection();
    backdrop();
    if(!world)return;
    world.draw(ride, 0, true, true, false, false);
    requestAnimationFrame(frame);
}
window.addEventListener('keydown', (event)=>{
    const code = event.code;
    if (view === 'walk' || view === 'replay') {
        if (code === 'Escape') {
            event.preventDefault();
            if (view === 'walk') toMenu();
            else closeReplay();
            return;
        }
        if (view === 'walk' && [
            ...left,
            ...right,
            ...faster,
            ...slower
        ].includes(code) && document.activeElement?.tagName !== 'SELECT') {
            event.preventDefault();
            keys.add(code);
        }
        return;
    }
    if (view === 'editor') {
        if (code === 'Escape') {
            event.preventDefault();
            closeEditor(false);
        }
        return;
    }
    if (view === 'menu') return;
    if ((view === 'pause' || view === 'result') && code === 'Tab') {
        const focusable = [
            ...el('panel').querySelectorAll('button, input')
        ].filter((item)=>item.offsetParent);
        const first = focusable[0], last = focusable.at(-1);
        if (event.shiftKey && document.activeElement === first && last) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }
    if (view==='menu'||!world||!controls.has(code)) return;
    if (view !== 'ride' && code !== 'Escape' && code !== 'KeyR') return;
    event.preventDefault();
    keys.add(code);
    if (event.repeat) return;
    if (code === 'Escape') {
        if (view === 'ride') panel(false);
        else if (view === 'pause') resume();
    } else if (code === 'KeyR') start(ridePurpose);
    else if (faster.includes(code)) ride.changeGait(1);
    else if (slower.includes(code)) ride.changeGait(-1);
    else if (code === 'Space') ride.jump();
    else if (code === 'KeyC') cycleCamera();
    else if (code === 'KeyQ') ride.changeTempo(-1);
    else if (code === 'KeyE') ride.changeTempo(1);
    else if (code === 'KeyF') ride.halfHalt();
    else if (code === 'KeyG') ride.switchLead();
    else if (code === 'KeyM') {
        showMap = !showMap;
        updateMap();
    }
});
window.addEventListener('keyup', (e)=>keys.delete(e.code));
window.addEventListener('blur', ()=>{
    clearControls();
    if (view === 'ride') panel(false);
});
window.addEventListener('resize', ()=>{
    if (view === 'walk') drawWalk();
    else if (view === 'replay') drawReplay();
    else if (view !== 'ride' && world) world.draw(ride, 0, view === 'menu' || wide, true, view !== 'menu' && aidToggle.checked, view !== 'menu' && showGuides());
});
let lastFrame = 0, accumulator = 0;
const stepSize = 1 / 120;
function frame(stamp) {
    const dt = lastFrame ? Math.min((stamp - lastFrame) / 1000, 0.1) : 0;
    lastFrame = stamp;
    if (view === 'ride') {
        accumulator += dt;
        const pad=padInput(ride);
        const keyboardSteer = pad + Number(right.some((code)=>keys.has(code))) - Number(left.some((code)=>keys.has(code)));
        const touchScale = gentleControls.checked && ride.realistic ? 0.70 : 1;
        const steer = clamp([
            ...touches.values()
        ].reduce((sum, value)=>sum + value * touchScale, keyboardSteer), -1, 1);
        while(accumulator >= stepSize){
            const x=ride.x,z=ride.z;
            if(styleSelect.value==='beginner'&&ride.warmup&&!ride.flight&&ride.speed>2&&!ride.waitingForRebuild){
                for(const ob of ride.course.obstacles){
                    if(ob.kind==='poles'||ride.blocked===ob||ride.speed<specFor(ob).speed)continue;
                    const p=local(ride,ob);
                    if(Math.abs(p.side)<1.2&&Math.cos(ride.a-ob.a)>.94&&Math.abs(p.along+ride.jumpLead(ob))<.07){ride.jump();break}
                }
            }
            ride.step(stepSize, steer);
            const distance=Math.hypot(ride.x-x,ride.z-z), log=ride.training;
            if(log && distance>.0001){
                log.metres+=distance;
                log.seconds+=stepSize;
                if(ride.course.valley) log.climb+=Math.max(0,valley.elevation(ride.x,ride.z)-valley.elevation(x,z));
                if(ride.gait!==log.lastGait){
                    if(log.metres-log.lastTransition>=5){log.transitions++;log.lastTransition=log.metres;}
                    log.lastGait=ride.gait;
                }
            }
            accumulator -= stepSize;
        }
        for (const event of ride.events.splice(0)){
            if (event.type === 'notice' && (!ride.warmup || aidToggle.checked)) showNotice(event.message);
            if (event.type === 'notice' && ride.warmup && aidToggle.checked) announce(event.message);
            if (event.type === 'voice' && event.message) announce(event.message);
            if (event.type === 'bell') {
                soundscape.bell(ride.stage === 'eliminated');
                if (event.message) {
                    showNotice(event.message, 4);
                    announce(event.message);
                }
            }
            if ((event.type === 'rail' || event.type === 'touch-rail') && event.obstacle) {
                world.rail(event.obstacle, event.rail, event.type === 'touch-rail');
                if (event.type === 'rail') railRecording.push({
                    at: ride.elapsed,
                    ob: event.obstacle,
                    index: event.rail
                });
                soundscape.play(event.obstacle.kind === 'water' ? 'water' : 'rail', event.type === 'rail' ? 0.52 : 0.15);
            }
            if (event.type === 'rebuild' && event.obstacle) {
                world.rebuild(event.obstacle);
                railRecording.push({
                    at: ride.elapsed,
                    ob: event.obstacle,
                    rebuild: true
                });
            }
            if(event.type==='pass' && ride.training){
                ride.training.attempts++;
                if(!event.fault){
                    ride.training.clean++;
                    if(event.obstacle?.natural)ride.training.terrainClears++;
                }
            }
            if (event.type === 'pass' && activeLesson >= 0 && event.obstacle) {
                if (event.fault || activeLesson === 3 && event.obstacle.num === '1B' && !cleanLessonParts.has('1A')) cleanLessonParts.clear();
                else cleanLessonParts.add(event.obstacle.num);
            }
            if (event.type === 'hoof') {
                soundscape.hoof(ride.course.surface ?? 'sand', ride.gait, event.foot ?? 0);
                world.hoofEffect(ride, ride.course.surface ?? 'sand', false, event.foot ?? 0);
            }
            if (event.type === 'splash') {
                soundscape.play('water', 0.55);
                world.hoofEffect(ride, 'wet', true);
            }
            if (event.type === 'takeoff') soundscape.play('takeoff', 0.39);
            if (event.type === 'land') {
                const surface = ride.course.surface ?? 'sand';
                soundscape.play('landing', 0.42);
                soundscape.hoof(surface, ride.gait, 0, true);
                world.hoofEffect(ride, surface, true);
            }
        }
        const standDistance = ride.course.trail ? Infinity : Math.hypot(ride.x - 50, Math.max(0, Math.abs(ride.z) - 26));
        if(soundscape.spatial)soundscape.spatial.pan.setTargetAtTime(.8*Math.cos(ride.a),soundscape.context.currentTime,.12);
        soundscape.update(dt, ride.speed, ride.gait, ride.strideLength, !!ride.flight, standDistance, ride.warmup, ride.realistic, ride.course.surface);
        recordPose();
        lessonTick(dt);
        challengeTick(dt);
        coachTick();
        if (hintTime > 0 && (hintTime -= dt) <= 0) notice.hidden = true;
        if (phoneHelpTime > 0 && (phoneHelpTime -= dt) <= 0) el('phone-help').hidden = true;
        updateHud();
        mapClock += dt;
        if (mapClock >= 0.1) {
            updateMap();
            mapClock = 0;
        }
        world.draw(ride, dt, wide, false, aidToggle.checked, showGuides(), cameraModes[cameraIndex] === 'wide' ? 'ride' : cameraModes[cameraIndex]);
        if (ride.over) panel(true);
    } else {
        accumulator = 0;
        if (view === 'walk' && keys.size) {
            const direction = Number(faster.some((code)=>keys.has(code))) - Number(slower.some((code)=>keys.has(code)));
            const turn = Number(right.some((code)=>keys.has(code))) - Number(left.some((code)=>keys.has(code)));
            moveWalker(direction * dt * 1.65, turn * dt * 1.5, dt);
        }
        if (view === 'replay' && replayPlaying) drawReplay(dt);
    }
    requestAnimationFrame(frame);
}
const seasonCard=eventCard({owner:onlineName,locked:lockedHeight,launch:entry=>{
    arenaVenue=Number(entry.scene);
    el('venue').value=String(arenaVenue);
    el('daytime').value=entry.scene===8?'night':'day';
    el('daytime').dispatchEvent(new Event('change'));
    launchClub(entry);
}});
window.addEventListener('parkur:xp',seasonCard.render);
window.addEventListener('parkur:profile',seasonCard.render);
venues.forEach((v,i)=>el('venue').add(new Option(v,String(i))));
const venuePicker=el('venue');
const excursionOption=new Option('Wybierz parkur','');
excursionOption.disabled=true;
venuePicker.add(excursionOption);
try {
    const saved=Number(localStorage.getItem('parkur-scene'));
    if(Number.isInteger(saved)&&venues[saved])arenaVenue=saved;
} catch {}
function syncVenue(){
    // Leaving the previous venue selected would swallow a repeat selection on mobile.
    excursionOption.hidden=!selectedTerrain();
    venuePicker.value=excursionOption.hidden?String(arenaVenue):'';
}
syncVenue();
window.addEventListener('parkur:terrain',syncVenue);
venuePicker.onchange=()=>{
    if(!venuePicker.value)return;
    arenaVenue=Number(venuePicker.value);
    if(selectedTerrain())el('arena-mode').click();
    try{localStorage.setItem('parkur-scene',String(arenaVenue))}catch{}
    if(arenaVenue===8){el('daytime').value='night';el('daytime').dispatchEvent(new Event('change'))}
    else backdrop();
};
init();
function download(blob,filename){
    if(!blob)return;
    const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=filename;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
for(const id of ['angle','orbit','zoom','ev'])el(id).oninput=()=>{el('lens').hidden=el('angle').value!=='orbit';drawReplay()};
for(const id of ['swap','compact']){
    const box=el(id);
    try{box.checked=localStorage.getItem('parkur-'+id)==='yes'}catch{}
    box.onchange=()=>{document.body.classList.toggle(id,box.checked);try{localStorage.setItem('parkur-'+id,box.checked?'yes':'no')}catch{}};
    box.onchange();
}
el('shot').onclick=()=>arena.toBlob(b=>download(b,'Parkur-Sandry-'+Date.now()+'.png'));
el('span').onchange=()=>{if(draft[selected]){draft[selected].span=Number(el('span').value);editorRefresh()}};
let layoutsSaved=[];
try{const rows=JSON.parse(localStorage.getItem('parkur-layout-library'));if(Array.isArray(rows))layoutsSaved=rows.filter(r=>typeof r?.title==='string').slice(0,30)}catch{}
function listLayouts(){el('stash-list').replaceChildren(...layoutsSaved.map((r,i)=>new Option(r.title,String(i))));el('restore').disabled=!layoutsSaved.length}
listLayouts();
el('stash').onclick=()=>{
    if(!draft.length||layoutsSaved.length>=30)return editorRefresh('Dodaj przeszkody. Limit biblioteki to 30 układów.');
    const title=el('layout-title').value.trim()||'Trasa '+(layoutsSaved.length+1);
    const rows=[{title,lines:gates(editGates),layout:draft.map(({kind,x,z,a,height=60,span=0})=>({kind,x,z,a,height,span}))},...layoutsSaved];
    try{localStorage.setItem('parkur-layout-library',JSON.stringify(rows));layoutsSaved=rows;listLayouts();editorRefresh('Zapisano na urządzeniu.')}catch{editorRefresh('Brak miejsca na zapis.')}
};
el('restore').onclick=()=>{
    try{const rec=layoutsSaved[Number(el('stash-list').value)];applyLayout(readLayout(JSON.stringify(rec.layout),Object.keys(specs),heights),rec.lines)}catch{editorRefresh('Nie można odczytać trasy.')}
};
el('generate').onclick=()=>applyLayout(generate());
function applyLayout(rows,lines){
    editGates=gates(lines);
    draft=rows.map(o=>({...obstacle(o.kind,'',o.x,o.z,o.a),span:o.span||0,height:o.height}));
    selected=-1;editorMode('add');editorRefresh('Gotowe. Zapisz układ, aby zachować zmiany.');
}
el('download-layout').onclick=()=>{
    if(!draft.length)return editorRefresh('Dodaj przeszkodę.');
    download(new Blob([JSON.stringify({lines:editGates,layout:draft.map(({kind,x,z,a,height=60,span=0})=>({kind,x,z,a,height,span}))})],{type:'application/json'}),'Parkur.json');
};
el('upload-layout').onclick=()=>el('layout-file').click();
el('layout-file').onchange=async e=>{
    const file=e.target.files[0];if(!file)return;
    try{if(file.size>20000)throw Error();const data=JSON.parse(await file.text());applyLayout(readLayout(JSON.stringify(data.layout||data),Object.keys(specs),heights),data.lines)}
    catch{editorRefresh('Nieprawidłowy plik parkuru. Zachowano układ.')}finally{e.target.value=''}
};
if(classic){el('quality').disabled=true;el('venue').disabled=true;}
else if(world){
    try{el('quality').value=localStorage.getItem('parkur-detail')||'auto'}catch{}
    el('quality').onchange=()=>{try{localStorage.setItem('parkur-detail',el('quality').value)}catch{}quality(world);backdrop()};
    for(const id of ['daytime','weather'])el(id).addEventListener('change',()=>backdrop());
}
let youngster=null;
window.addEventListener('parkur:young',({detail})=>{
    if(!world||classic)return;
    youngster=detail;previousHorse=-1;
    stableDialog.classList.add('junior');
    choice.value=String(detail.coat);choice.disabled=true;
    for(const id of ['next-horse','prev-horse','in-saddle','portrait','choose-yard'])el(id).disabled=true;
    stableDialog.showModal();yardDraw();
});
const stableDialog=el('yard'),stableCanvas=el('yard-view'),choice=el('yard-horse');
horses.forEach((h,i)=>choice.add(new Option(h.name,String(i))));
let room,subject,previousHorse,queued=false,atlasPreview,atlasMode=false,atlasLoading=false;
el('atlas-compare').onclick=async()=>{
    if(classic||youngster||horses[Number(choice.value)].name!=='Atlas'||atlasLoading)return;
    const button=el('atlas-compare'),status=el('atlas-status');
    if(atlasMode){atlasMode=false;yardDraw();return}
    if(!atlasPreview){
        atlasLoading=true;button.disabled=true;status.hidden=false;status.textContent='Wczytywanie modelu 3D…';
        try{const {createAtlasPreview}=await import('./atlas-preview.mjs');atlasPreview=createAtlasPreview(T)}
        catch{status.textContent='Nie udało się wczytać modelu. Spróbuj ponownie.';return}
        finally{atlasLoading=false;button.disabled=false}
    }
    if(stableDialog.open&&!youngster&&horses[Number(choice.value)].name==='Atlas'){atlasMode=true;yardDraw()}
};
function yardDraw(){
    if(!world||!stableDialog.open)return;
    const i=Number(choice.value),horse=horses[i];
    if(!room){
        room=new T.Scene();room.background=new T.Color(0xc3dadb);lighting(room);
        const barn=group(room);yard(T,barn,box,oval,mesh,tube);
        if(!classic){
            room.shade=contact(room);
            const rim=new T.DirectionalLight(0xffedcc,1.35);
            rim.position.set(3,4,-5);room.add(rim);
            room.fog=new T.FogExp2(0xf8e7c9,.041);
        }
        if(!classic){
            batch(barn);timber(barn);
            woodland(room,Array.from({length:18},(_,i)=>({x:(i%9-4)*3.1,z:i<9?-14:14,height:5+Math.sin(i)*1.5,radius:.18,birch:i%3})));
        }
    }
    if(i!==previousHorse||!subject){
        if(subject){subject.skin?.skeleton.dispose();room.remove(subject.root)}
        subject=horseModel(room,horse,normalizeEquipment(equipmentByHorse[horse.name]));
        if(youngster){
            // Keep the offspring out of the roster and its mesh cache.
            const {body,neck,head,tail,legs}=subject;
            for(const child of body.children)if(![subject.skin,neck,tail,...legs.map(l=>l.hip)].includes(child))child.visible=false;
            for(const child of head.children)if(child.geometry===bitShape||child.geometry?.type==='CylinderGeometry')child.visible=false;
            const size=.61+.085*youngster.age;
            subject.root.scale.set(size*.91,size,size*.89);
            head.scale.multiplyScalar(1.13-.03*youngster.age);
            tail.scale.multiplyScalar(.57+.11*youngster.age);
            subject.skin.material=subject.skin.material.clone();
            subject.skin.material.color.lerp(new T.Color(horses[youngster.coat===youngster.sire?youngster.mare:youngster.sire].color),.32);
            subject.junior=true;
        }
        previousHorse=i;
    }
    const eligible=!classic&&!youngster&&horse.name==='Atlas';
    if(!eligible)atlasMode=false;
    const ai=Boolean(eligible&&atlasMode&&atlasPreview);
    el('atlas-controls').hidden=!eligible;
    el('atlas-compare').textContent=ai?'Wróć do modelu gry':'Porównaj model TripoSR';
    el('atlas-compare').setAttribute('aria-pressed',String(ai));
    el('atlas-status').hidden=!ai;
    if(ai)el('atlas-status').textContent='Rekonstrukcja statyczna: 21 999 trójkątów. Brak riggingu i pełnego ogona – niedopuszczona do jazdy.';
    subject.root.visible=!ai;
    if(atlasPreview){
        atlasPreview.visible=ai;
        if(ai){if(atlasPreview.parent!==room)room.add(atlasPreview);atlasPreview.scale.setScalar(horse.size);atlasPreview.rotation.y=Number(el('yard-angle').value)*Math.PI/180}
    }
    stableCanvas.dataset.model=ai?'triposr':'game';
    stableCanvas.dataset.tack=(!ai&&subject.fittedTack&&!youngster)?'fitted':'legacy';
    stableCanvas.dataset.tackLod=subject.fittedTack?.userData.detail||'';
    const show=!ai&&!youngster&&el('in-saddle').checked;
    subject.rider.visible=show;legsVisible(subject,show);subject.reins.forEach(r=>r.visible=show);
    subject.root.rotation.y=Number(el('yard-angle').value)*Math.PI/180;
    if(room.shade)shadeGround(room.shade,subject,0,null);
    el('yard-heading').textContent=youngster?youngster.name+' · '+['Źrebię','Roczniak','Dwulatek','Trzylatek'][youngster.age]:horse.name+' · '+breeds[i];
    const camera=new T.PerspectiveCamera(36,stableCanvas.width/stableCanvas.height,.1,80);
    camera.position.set(0,1.65,Number(el('yard-zoom').value)/10);
    camera.lookAt(0,(show?1.46:1.19)*horse.size,0);
    if(youngster){camera.position.y=1.1;camera.position.z*=subject.root.scale.y;camera.lookAt(0,subject.root.scale.y*1.14,0)}
    subject.blinkRider?.(0,0,.84);
    if(!ai&&!youngster&&el('portrait').checked){
        const target=subject.gaze.getWorldPosition(new T.Vector3());
        target.y+=.04*horse.size;
        camera.position.set(target.x,target.y+.05, target.z+horse.size*Number(el('yard-zoom').value)/47);
        camera.lookAt(target);
    }
    const renderer=world.renderer;
    renderer.setSize(stableCanvas.width,stableCanvas.height,false);renderer.render(room,camera);
    stableCanvas.getContext('2d').drawImage(renderer.domElement,0,0,stableCanvas.width,stableCanvas.height);
}
function yardSchedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;yardDraw()})}
el('photo').onclick=()=>{if(!world)return;choice.value=String(horseIndex);previousHorse=-1;stableDialog.showModal();yardDraw()};
stableDialog.onclose=()=>{
    atlasMode=false;
    if(youngster){
        if(subject?.junior)subject.skin.material.dispose();
        stableDialog.classList.remove('junior');
        youngster=null;previousHorse=-1;choice.disabled=false;
        for(const id of ['next-horse','prev-horse','in-saddle','portrait','choose-yard'])el(id).disabled=false;
    }
    if(world&&view==='menu')backdrop()
};
el('leave-yard').onclick=()=>stableDialog.close();
el('choose-yard').onclick=()=>{el('horse-'+choice.value).click();stableDialog.close()};
el('prev-horse').onclick=()=>{choice.selectedIndex=(choice.selectedIndex+horses.length-1)%horses.length;yardDraw()};
el('next-horse').onclick=()=>{choice.selectedIndex=(choice.selectedIndex+1)%horses.length;yardDraw()};
for(const id of ['yard-horse','yard-angle','yard-zoom'])el(id).oninput=yardSchedule;
let previousView;
el('portrait').oninput=()=>{
    if(el('portrait').checked){
        previousView=[el('yard-angle').value,el('in-saddle').checked,el('yard-zoom').value];
        el('yard-angle').value=-155;el('in-saddle').checked=true;
    }else if(previousView){
        el('yard-angle').value=previousView[0];el('in-saddle').checked=previousView[1];el('yard-zoom').value=previousView[2];
    }
    yardSchedule();
};
el('in-saddle').oninput=()=>{
    if(!el('in-saddle').checked&&el('portrait').checked){
        el('portrait').checked=false;el('yard-angle').value=previousView?.[0]??-65;
        if(previousView)el('yard-zoom').value=previousView[2];
    }
    yardSchedule();
};
stableCanvas.onpointerdown=e=>{stableCanvas.setPointerCapture(e.pointerId);stableCanvas.start=[e.clientX,Number(el('yard-angle').value)]};
stableCanvas.onpointermove=e=>{if(!stableCanvas.hasPointerCapture(e.pointerId))return;const [x,v]=stableCanvas.start;el('yard-angle').value=((e.clientX-x+v+1980)%360)-180;yardSchedule()};
el('yard-shot').onclick=()=>stableCanvas.toBlob(blob=>download(blob,'Stajnia-'+(youngster?.name||horses[choice.selectedIndex].name)+'.png'));
window.addEventListener('parkur:portrait',e=>{
    if(!world)return;
    const {canvas,angle,changed}=e.detail;
    if(changed)previousHorse=-1;
    world.equipmentPortrait(canvas,horses[horseIndex],selectedEquipment(),angle);
    world.draw(ride,0,true,true,false,false);
});
const movie=el('movie');let capture;
if(arena.captureStream&&window.MediaRecorder){
    movie.hidden=false;
    movie.onclick=()=>{
        if(capture?.state==='recording'){capture.stop();return}
        let stream;
        try{
            stream=arena.captureStream(25);
            const recorder=capture=new MediaRecorder(stream),chunks=[];
            recorder.ondataavailable=e=>chunks.push(e.data);
            recorder.onstop=()=>{
                stream.getTracks().forEach(t=>t.stop());movie.textContent='Nagraj';
                download(new Blob(chunks,{type:recorder.mimeType}),'Przejazd.'+(recorder.mimeType.includes('mp4')?'mp4':'webm'));
            };
            recorder.start();movie.textContent='Zakończ';toggleReplay(true);
            setTimeout(()=>{if(recorder.state==='recording')recorder.stop()},60000);
        }catch{stream?.getTracks().forEach(t=>t.stop());movie.textContent='Brak obsługi nagrania';movie.disabled=true}
    };
}
configureClub();


if ('serviceWorker' in navigator) {
    const workers = navigator.serviceWorker;
    const safeToReload = () => view === 'menu' || view === 'result';
    let controller = workers.controller;
    let reloadPending = false;
    workers.addEventListener('controllerchange', () => {
        reloadPending ||= Boolean(controller && workers.controller !== controller);
        controller = workers.controller;
    });
    workers.register('./sw.js', { updateViaCache: 'none' }).then(registration => {
        if(!registration)return;
        const applyUpdate = () => {
            if (!safeToReload()) return;
            if (reloadPending) {
                reloadPending = false;
                location.reload();
                return;
            }
            if (workers.controller) registration.waiting?.postMessage('activate');
        };
        const checkForUpdate = () => {
            if (!document.hidden) registration.update().catch(() => {});
        };
        setInterval(applyUpdate, 500);
        setInterval(checkForUpdate, 60_000);
        document.addEventListener('visibilitychange', checkForUpdate);
        applyUpdate();
        checkForUpdate();
    }).catch(console.warn);
}
