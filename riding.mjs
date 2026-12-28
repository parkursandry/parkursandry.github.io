import * as T from './vendor/three.module.min.js';
export const breeds=['Wielkopolski','Małopolski','Fryzyjski','Holsztyński','Hanowerski','Kuc sportowy','Arabski','KWPN','Selle Français','Pełna krew'];
const value=id=>document.getElementById(id)?.value;
export function batch(root){
  root.updateMatrixWorld(true);
  const inverse=root.matrixWorld.clone().invert(), sets=new Map();
  root.traverse(n=>{
    if(!n.isMesh||n.isInstancedMesh||n.material.map||n.children.length)return;
    const k=n.geometry.uuid+n.material.uuid;
    if(!sets.has(k))sets.set(k,[]);
    sets.get(k).push(n);
  });
  for(const list of sets.values()){
    if(list.length<3)continue;
    const first=list[0],mesh=new T.InstancedMesh(first.geometry,first.material,list.length);
    mesh.receiveShadow=true;
    mesh.castShadow=first.castShadow&&first.geometry.type==="CylinderGeometry";
    list.forEach((m,i)=>{mesh.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inverse,m.matrixWorld));m.removeFromParent()});
    root.add(mesh);
  }
}
export function quality(w){
  const level=value('quality')||'auto';
  const ratios={low:.72,balanced:1,auto:matchMedia('(pointer:coarse)').matches?1.2:1.3,high:1.6,ultra:2};
  w.renderer.setPixelRatio(Math.min(devicePixelRatio,ratios[level]));
  w.q=level;w.times=0;w.frames=0;
}
const light={day:[0xa4c5dc,0xffefd9,1.63,3.04],sunset:[0xf6c29d,0xffb278,1.55,2.65],night:[0x283b61,0xc3deff,1.84,1.92],dawn:[0xd6c6d6,0xffd0ab,1.8,1.9]};
export function sky(w,r,dt){
  if(w.q!==value('quality'))quality(w);
  if(dt>0&&w.q==='auto'){
    w.times+=dt;w.frames++;
    if(w.times>3){
      const fps=w.frames/w.times,ratio=w.renderer.getPixelRatio();
      const next=Math.max(.65,Math.min(devicePixelRatio,1.45,ratio+(fps<28?-.12:fps>54?.08:0)));
      if(next!==ratio)w.renderer.setPixelRatio(next);
      w.times=w.frames=0;
    }
  }
  const time=value('daytime')||'day', weather=value('weather'), scene=w.scene;
  if(w.skyKey!==time+weather+w.q){
    w.skyKey=time+weather+w.q;
    const [bg,hue,hemi,intensity]=light[time]||light.day;
    const sun=scene.children.find(n=>n.isDirectionalLight);
    sun.color.set(hue);sun.intensity=intensity*(weather==='rain'?.56:1);
    const fill=scene.children.find(n=>n.isHemisphereLight);
    fill.color.set(time==='sunset'?0xffdfc4:weather==='rain'?0xe1e6fd:0xfff5e5);
    fill.groundColor.set(time==='night'?0x394252:0x9a8b70);
    sun.position.set(time==='dawn'?48:-34,time==='sunset'?17:54,23);
    w.sun=sun;w.sunOffset=sun.position.clone();
    if(!sun.target.parent)scene.add(sun.target);
    Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:.5,far:115});
    sun.shadow.normalBias=.018;sun.shadow.bias=-.00015;
    scene.children.find(n=>n.isHemisphereLight).intensity=hemi;
    scene.background.set(bg);
    if(['fog','rain','snow'].includes(weather))scene.background.lerp(new T.Color(0x9caab1),.54);
    scene.fog.color.copy(scene.background);
    scene.fog.near=weather==='fog'?10:weather==='rain'?25:40;scene.fog.far=weather==='fog'?78:weather==='rain'?137:186;
    w.renderer.shadowMap.enabled=['high','ultra'].includes(w.q)||w.q==='auto'&&w.renderer.getPixelRatio()>=1;
    if(w.renderer.shadowMap.enabled)sun.shadow.camera.updateProjectionMatrix();
  }
  if(w.q==='auto'){
    const ratio=w.renderer.getPixelRatio();
    if(ratio<.94)w.renderer.shadowMap.enabled=false;
    if(ratio>=1.15)w.renderer.shadowMap.enabled=true;
  }
  w.sun.target.position.set(r.x,w.horse.root.position.y-r.y,r.z);
  w.sun.position.copy(w.sunOffset).add(w.sun.target.position);
  if(!w.flakes){
    const points=Float32Array.from({length:1800},()=>Math.random()*36-18);
    w.flakes=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(points,3)),new T.PointsMaterial({transparent:true,opacity:.67,depthWrite:false}));
    scene.add(w.flakes);
  }
  const f=w.flakes;
  f.visible=['snow','rain'].includes(weather);
  if(f.visible){
    const rain=weather==='rain',t=r.elapsed||0;
    f.material.size=rain?.035:.092;
    f.position.set(r.x+Math.sin(t)*.7,r.y+4-(t*(rain?13:2))%12,r.z);
  }
}
export function railPose(y,a,t){
  const end=sign=>{
    const h=Math.max(0,y-.075+sign*1.6*Math.sin(a)),v=sign*.51;
    const impact=Math.sqrt(v*v+19.62*h),contact=(v+impact)/9.81;
    if(t<contact)return h+v*t-4.905*t*t;
    const d=t-contact;return Math.max(0,.29*impact*d-4.905*d*d);
  };
  const l=end(-1),r=end(1);
  return {y:.075+(r+l)/2,angle:Math.asin(Math.max(-1,Math.min(1,(r-l)/3.2)))};
}
let buttons=[];
export function padInput(ride){
  let p;try{p=navigator.getGamepads?.()?.[0]}catch{}
  if(!p){buttons=[];return 0}
  const keys=p.buttons.map(b=>b.pressed);
  for(const i of [0,5,4,12,13])if(keys[i]&&!buttons[i]){
    if(i===0)ride.jump();else ride.changeGait(i===5||i===12?1:-1);
  }
  buttons=keys;
  const x=p.axes[0]||0;
  return Math.abs(x)>.16?x:Number(!!keys[15])-Number(!!keys[14]);
}
export function generate(random=Math.random){
  const kinds=['cross','vertical','oxer','gate','wall','planks','liverpool'];
  const line=[];
  for(let col=0;col<3;col++){
    const flip=col===1;
    for(let i=0;i<3;i++){
      const kind=kinds[Math.floor(random()*kinds.length)];
      line.push({kind,x:(col===0?0:col===1?22:-22)+Math.round(random()*4)-2,z:(flip?-1:1)*(23-i*22)+Math.round(random()*4)-2,a:flip?Math.PI:0,height:60+10*Math.floor(random()*4)});
    }
  }
  return line;
}
export function readLayout(text,allowed,heights){
  if(text.length>20000)throw Error();
  const data=JSON.parse(text);
  if(!Array.isArray(data)||!data.length||data.length>20)throw Error();
  return data.map(({kind,x,z,a,height,span})=>{
    if(!allowed.includes(kind)||![x,z,a].every(Number.isFinite)||Math.abs(x)>=43||Math.abs(z)>=52||!heights.includes(height))throw Error();
    return {kind,x,z,a,height,...([2.8,3.5,4.2].includes(span)?{span}:{})};
  });
}
export function feedback(traces){
  if(!traces.length)return '';
  const avg=traces.reduce((n,t)=>n+t.angle,0)/traces.length;
  const misses=traces.filter(t=>t.result!=='Czysty skok'||t.contacts.length);
  const t=misses.at(-1)||traces.at(-1);
  const advice=t.angle>12?'Wyprostuj najazd przed odbiciem.':t.balance<.5?'Uspokój tempo przed przeszkodą.':Number.isFinite(t.offset)&&Math.abs(t.offset)>.3?(t.offset>0?'Odbij się bliżej przeszkody.':'Zacznij skok wcześniej.'):'Utrzymaj rytm na ostatnich foulach.';
  return 'Trener · liczba prób: '+traces.length+' · średni kąt '+avg.toFixed(1)+'°\nPrzeszkoda '+t.obstacle.num+' · '+t.result+' · odbicie '+t.takeoff.toFixed(2)+' m. '+advice;
}
export function rivals(course,time,penalties){
  const roster=[['Maja','Szelest',.97,.1],['Olga','Lotos',1.04,.04],['Leo','Tornado',.91,.16],['Iga','Sen',1.09,.025],['Olek','Piorun',.93,.13]];
  let seed=course.obstacles.reduce((s,o)=>s+Math.round(o.x*7+o.z*31+(o.height||60)),1000)>>>0;
  const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const scores=roster.map(([name,horse,factor,risk])=>{
    const sec=(course.allowed||course.distance*60/350||80)*factor*(.93+.09*rng());
    return {name:name+' / '+horse,time:sec,points:course.obstacles.filter(()=>rng()<risk).length*4+Math.max(0,Math.ceil(sec-(course.allowed||sec)))};
  });
  scores.push({name:'Twój przejazd',time,points:penalties});
  return scores.sort((a,b)=>a.points-b.points||a.time-b.time);
}
