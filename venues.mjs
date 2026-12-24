import {ridge,woodland,cloudMap} from './landscape.mjs';
import * as T from './vendor/three.module.min.js';
import {batch} from './riding.mjs';
export const venues=['Akademia Sandry','Hala treningowa','Stadion Grand Prix','Polana w lesie','Przełęcz górska','Dziedziniec stadniny','Brzeg jeziora','Pola i wiatraki','Arena nocna','Finał mistrzostw'];
// Decorations stay outside the measured ring. The same layout remains comparable.
export function venue(w,id){
 if(w.venueId===id)return;
 if(w.extra){
   w.scene.remove(w.extra);
   const resources=new Set();
   w.extra.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.isMesh){resources.add(o.material);resources.add(o.geometry)}});
   resources.forEach(o=>o.dispose());
 }
 const g=w.extra=new T.Group();w.scene.add(g);w.venueId=id;
 w.rotors=[];
 const mats=new Map(),cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,9);
 function shape(geo,color,x,y,z,a,b,c,parent=g){
  if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.83}));
  const m=new T.Mesh(geo,mats.get(color));m.scale.set(a,b,c);m.position.set(x,y,z);parent.add(m);return m
 }
 const box=(...args)=>shape(cube,...args),peak=(...args)=>shape(cone,...args);
 let seed=41;const rng=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
 if(id===1){
  for(const s of [-1,1]){
   box(0x986047,s*45,6,0,1,12,110);box(0xb28160,0,6,s*54,90,12,1);
   box(0x493733,s*23,17,0,48,.5,112).rotation.z=-s*.22;
   for(let i=-48;i<=48;i+=8){
    box(0x473b30,s*44.4,6,i,.4,12,.5);
    box(0xd0ecee,s*44.35,8,i+3,.3,4,5);
    box(0xffe6ba,s*20,13,i,14,.2,.6);
   }
  }
 }
 if([2,8,9].includes(id)){
  for(const s of [-1,1])for(let i=-3;i<=3;i++){
   for(let j=0;j<7;j++){
    box(j%2?0x28485c:0xeddda9,i*12,j*.55+.6,s*(55+j),11.9,1,1.3);
    for(let k=0;k<15;k++)box([0xb64136,0xd39841,0x243b52,0xaec6be][Math.floor(rng()*4)],i*12+k*.74-5.3,j*.55+1.4,s*(55+j),.44,.68,.45);
   }
   box(0x323d44,i*12,6,s*62,.12,7,.12);
   box(id===9?0xf8c34a:0xbf3838,i*12+1.2,9,s*62,2.4,1.2,.12);
  }
  for(const s of [-1,1])for(const x of [-39,39]){
   box(0x364244,x,9,s*54,.48,18,.48);
   for(let j=-2;j<=2;j++)box(0xfff9d4,x+j*1.35,18,s*54,1.2,2,.42);
  }
 }
 if(id!==1)ridge(g,id===4,id===6?143:99);
 if(id===3){
   const forest=[];
   for(let i=0;i<230;i++){
     const a=rng()*Math.PI*2,r=72+rng()*24;
     forest.push({x:r*Math.sin(a),z:r*Math.cos(a),height:7+rng()*10,radius:.35,birch:i%5===0});
   }
   woodland(g,forest);
 }
 if(id===5)for(const s of [-1,1])for(let i=-3;i<=3;i++){
   box(0xdcbf91,i*12,4,s*67,11.9,8,9);
   box(0x774338,i*12,8,s*67,12,1,10);
   box(0x482f26,i*12,2.3,s*62.4,4,4.6,.25);
   peak(0x5c4235,i*12,10,s*67,7,4,7);
 }
 if(id===6){
   box(0x478ca0,0,.03,-97,170,.1,80);
   for(let i=0;i<70;i++)box(0xb4dcce,rng()*142-71,.09,-59-rng()*70,1+rng()*5,.02,.22);
 }
 if(id===7)for(const x of [-30,30]){
   peak(0xf4deac,x,7,-73,5,21,5);
   const rotor=new T.Group();rotor.position.set(x,14,-70);g.add(rotor);w.rotors.push(rotor);
   for(let j=0;j<2;j++)box(0x673f27,0,0,0,18,1,.4,rotor).rotation.z=j*Math.PI/2;
 }
 batch(g);
}
export function horizon(w,sun,time){
 if(!w.dome){
   const shader=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
    uniforms:{uCloud:{value:cloudMap()},uSky:{value:new T.Color()},uTop:{value:new T.Color()},uSun:{value:new T.Vector3()}},
    vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 dir;uniform sampler2D uCloud;uniform vec3 uSky,uTop,uSun;
    void main(){vec3 d=normalize(dir);float l=max(dot(d,uSun),0.);
    vec3 col=mix(uSky,uTop,smoothstep(.0,.68,d.y));
    col+=vec3(1.,.79,.52)*(.36*pow(l,38.)+1.1*smoothstep(.999,.9995,l));
    float clouds=texture2D(uCloud,vec2(.5)+d.xz*.485/(.99+d.y*.55)).r;
    col=mix(col,uSky*1.14+vec3(.11),smoothstep(.26,.88,clouds)*smoothstep(.01,.24,d.y)*.86);
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`});
   w.dome=new T.Mesh(new T.SphereGeometry(290,28,16),shader);w.dome.renderOrder=-100;w.scene.add(w.dome);
 }
 w.dome.position.copy(w.camera.position);
 const u=w.dome.material.uniforms;
 u.uSky.value.copy(w.scene.background);
 u.uTop.value.set(({dawn:0x587bb0,day:0x387fb7,night:0x080f28,sunset:0x774966})[time]);
 u.uSun.value.copy(sun.position).sub(sun.target.position).normalize();
}
