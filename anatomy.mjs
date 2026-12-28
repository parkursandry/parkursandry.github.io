import * as T from './vendor/three.module.min.js';
import {createNoise2D} from './vendor/simplex-noise.mjs';
import {points,faces} from './assets/horse/full.mjs';
import * as lowMesh from './assets/horse/low.mjs';
import * as midMesh from './assets/horse/mid.mjs';

const decode=str=>Uint8Array.from(atob(str),ch=>ch.charCodeAt(0)).buffer;
const sourceMesh={xyz:new Int16Array(decode(points)),triangles:new Uint16Array(decode(faces))};
const mobileMesh={xyz:new Int16Array(decode(lowMesh.points)),triangles:new Uint16Array(decode(lowMesh.faces))};
const balancedMesh={xyz:new Int16Array(decode(midMesh.points)),triangles:new Uint16Array(decode(midMesh.faces))};
const meshes={full:sourceMesh,mid:balancedMesh,low:mobileMesh};
const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const caches={full:new Map(),mid:new Map(),low:new Map()};
let patternSeed=133;
const fleck=createNoise2D(()=>((patternSeed=Math.imul(patternSeed,1664525)+1013904223>>>0)/4294967296));
const fur=new Uint8Array(256*256*4);
let seed=438;
for(let i=0;i<fur.length;i+=4){
    seed=Math.imul(seed,1664525)+1013904223|0;
    const c=227+(seed>>>27)*.73+5*Math.sin(i*.17+Math.sin((i%1024)*.03));
    fur.set([c,c,c,255],i);
}
const grain=new T.DataTexture(fur,256,256);
grain.wrapS=grain.wrapT=T.RepeatWrapping;
grain.minFilter=T.LinearMipMapLinearFilter;grain.magFilter=T.LinearFilter;
grain.generateMipmaps=true;grain.needsUpdate=true;

// Bind coordinates are relative to the centre of the rib cage. Blend the
// shoulder and thigh gradually into the trunk while keeping the cannon rigid.
export function surface(horse,b,detail='full'){
    const mode=Object.hasOwn(meshes,detail)?detail:'full';
    const cache=caches[mode],{xyz,triangles}=meshes[mode];
    if(cache.has(horse))return cache.get(horse);
    const geo=new T.BufferGeometry(),pos=[],colors=[],bones=[],weights=[],uv=[];
    const roots=new T.Color(horse.mane).multiplyScalar(.64);
    const base=new T.Color(horse.color),muzzle=new T.Color(b.muzzle),sock=new T.Color(0xf1e8da);
    const C=Math.cos(.67),S=Math.sin(.67);
    for(let i=0;i<xyz.length;i+=3){
        const x=xyz[i]*.0001,y=xyz[i+1]*.0001,z=xyz[i+2]*.0001;
        const back=z>0,leg=(back?2:0)+(x>0?1:0),j=back?-.745:-.695;
        const hy=(y-.84)*C-(z+1.17)*S, hz=(y-.84)*S+(z+1.17)*C;
        const head=smooth(-.90,-1.14,z)*smooth(.25,.55,y);
        // Round the poll into the crest. The old surface had a 17 cm step.
        const crown=smooth(-1.22,-1.02,z)*smooth(-.865,-.902,z);
        const high=smooth(.74,1.05,y);
        const trim=crown*high*(.088+.69*(z+1.02)+.52*x*x);
        const nasal=smooth(-.42,-.25,hz)*smooth(.04,-.10,hz)*head;
        const cheek=head*Math.exp(-(((hy+.028)/.115)**2+((hz-.04)/.109)**2));
        const socket=head*Math.exp(-(((hy-.093)/.038)**2+((hz-.024)/.06)**2));
        const neck=Math.max(head,smooth(.13,.66,y)*smooth(-.32,-.87,z));
        const limb=smooth(.04,-.52,y)*smooth(.26,.555,Math.abs(z))*smooth(.04,.147,Math.abs(x));
        const knee=smooth(j+.133,j-.131,y),foot=smooth(j-.405,j-.55,y);
        if(limb>0){
            const n=3+leg*3;
            bones.push(0,n,n+1,n+2);
            weights.push(1-limb,limb*(1-knee),limb*(knee-foot),limb*foot);
        }else{
            bones.push(0,1,2,0);weights.push(1-neck,neck-head,head,0);
        }
        const stretch=1+(b.legs-1)*smooth(-.04,-.57,y);
        const bulge=(cy,cz,ry,rz)=>Math.exp(-(((y-cy)/ry)**2+((z-cz)/rz)**2));
        const muscle=.057*bulge(-.03,.72,.24,.28)+.047*bulge(-.03,-.57,.28,.18)
            -.031*bulge(-.07,.33,.2,.17)+.038*bulge(-.51,.7,.15,.13)
            -.028*bulge(.04,-.36,.19,.09)+.055*bulge(.37,-.81,.18,.16);
        pos.push(x*(b.barrel+(b.head-b.barrel)*head)*(1+muscle-.047*nasal-.053*cheek-.036*socket),
            y*stretch-trim+.009*nasal*smooth(.018,.11,hy)+neck*(Math.min(y,.84)-.1)*(b.neck-1)+head*(y-.84)*(b.head-1),
            z*b.length+neck*(z+.61)*(1-b.length)+head*(z+1.17)*(b.head-1));
        const color=base.clone();
        const dapple=horse.name==='Luna'?.075*fleck((z+x)*10,y*12)+.045*fleck(x*3+y*3,z*4):0;
        const flank=Math.exp(-((z-.37)**2)*22-((y+.08)**2)*11);
        const contour=1+.065*Math.cos(z*8+y*3)+.17*Math.sin(y*5)+dapple-.14*flank+1.6*muscle
            -.12*bulge(.31,0,.16,.41)-.13*bulge(-.38,-.55,.09,.16)+.035*fleck(y*29,z*26);
        color.multiplyScalar((contour-.24*socket+.084*cheek-.057*nasal)*(1-.39*smooth(-.31,-.96,y)));
        if(head>.4){
            color.lerp(muzzle,smooth(-.235,-.44,hz));
            const width=b.white*.156*Math.sin(Math.PI*smooth(-.41,.155,hz));
            if(hy>.065&&hz<.155&&hz>-.41)color.lerp(sock,smooth(width+.009,width-.005,Math.abs(x+.004*Math.sin(hz*32)))*smooth(.01,.09,b.white));
        }
        // Dark undercoat follows the skin even at maximum neck flexion.
        const crest=smooth(-1.22,-1.12,z)*smooth(-.30,-.45,z)*smooth(.33,.46,y)
            *smooth(.23,.36,y+.65*(z+.34))*smooth(.084,.023,Math.abs(x));
        if(crest>0)color.lerp(roots,crest);
        if(b.socks[leg])color.lerp(sock,smooth(-.989,-1.019,y+.025*Math.sin(z*41+x*20)));
        colors.push(color.r,color.g,color.b);
        uv.push(z*.86+.26*x,y*2.7+.23*Math.sin(z*3)+x*.46);
    }
    for(const [name,data,size] of [['position',pos,3],['color',colors,3],['skinWeight',weights,4],['uv',uv,2]])
        geo.setAttribute(name,new T.Float32BufferAttribute(data,size));
    geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4));
    geo.setIndex(new T.BufferAttribute(triangles,1));
    // Local surface fairing, once per horse. Keep nostrils, lips and limbs sharp.
    const coords=geo.attributes.position.array,sum=new Float32Array(pos.length),degree=new Uint16Array(pos.length/3);
    for(let pass=0;pass<5;pass++){
        sum.fill(0);degree.fill(0);
        for(let i=0;i<triangles.length;i+=3)for(let k=0;k<3;k++){
            const a=triangles[i+k],b=triangles[i+(k+1)%3];degree[a]++;degree[b]++;
            for(let d=0;d<3;d++){sum[a*3+d]+=coords[b*3+d];sum[b*3+d]+=coords[a*3+d]}
        }
        for(let i=0;i<coords.length;i+=3){
            if(!degree[i/3])continue;
            const w=.48*smooth(.42,.81,pos[i+1])*smooth(-1.65,-1.42,pos[i+2]);
            for(let j=i;j<i+3;j++)coords[j]+=w*(sum[j]/degree[i/3]-coords[j]);
        }
    }
    geo.computeVertexNormals();
    // Average adjacent normals without moving the surface or joint weights.
    const norm=geo.attributes.normal,acc=new Float32Array(norm.array.length);
    for(let i=0;i<triangles.length;i+=3)for(let k=0;k<3;k++){
        const a=triangles[i+k]*3,b=triangles[i+(k+1)%3]*3;
        for(let j=0;j<3;j++){
            acc[a+j]+=norm.array[b+j];acc[b+j]+=norm.array[a+j];
        }
    }
    for(let i=0;i<acc.length;i++)norm.array[i]+=acc[i]*.063;
    geo.normalizeNormals();
    const breath=new Float32Array(pos.length);
    for(let i=0;i<pos.length;i+=3){
        const y=pos[i+1],z=pos[i+2];
        const amount=Math.exp(-y*y*13-z*z*6);
        breath[i]=pos[i]*amount*.022;
        breath[i+1]=Math.min(y,0)*amount*.014;
    }
    geo.morphTargetsRelative=true;
    geo.morphAttributes.position=[new T.BufferAttribute(breath,3)];
    cache.set(horse,geo);return geo;
}
const coat=new T.MeshPhysicalMaterial({vertexColors:true,map:grain,roughness:.44,sheen:.53,sheenColor:0xe6d4bb,sheenRoughness:.65});
export function bindHorse(model,horse,build){
    const {body,neck,head,legs}=model;
    const joints=[body,neck,head,...legs.flatMap(l=>[l.hip,l.knee,l.hoof])];
    const quality=globalThis.document?.getElementById('quality')?.value||'auto';
    const detail=chooseHorseLOD(quality,1,globalThis.matchMedia?.('(pointer:coarse)').matches??false);
    const skin=new T.SkinnedMesh(surface(horse,build,detail),coat);
    skin.castShadow=skin.receiveShadow=true;skin.frustumCulled=false;
    body.add(skin);
    body.updateWorldMatrix(true,true);
    skin.bind(new T.Skeleton(joints));
    model.skin=skin;
    model.meshDetail=detail;
    model.horseAsset={horse,build};
}
// Hysteresis preserves detail until a meaningful resolution change; never changes the skeleton.
export function chooseHorseLOD(quality,ratio,mobile,current){
    if(quality==='low')return 'low';
    if(quality==='balanced')return 'mid';
    if(quality==='high'||quality==='ultra')return 'full';
    if(!current)return mobile?'mid':'full';
    if(current==='low')return ratio>=1.05?'mid':'low';
    if(current==='full')return ratio<.93?'mid':'full';
    if(ratio<.79)return 'low';
    if(ratio>=(mobile?1.38:1.15))return 'full';
    return 'mid';
}
export function syncHorseLOD(model,quality,ratio,mobile){
    if(!model?.skin||!model.horseAsset)return false;
    const next=chooseHorseLOD(quality,ratio,mobile,model.meshDetail);
    if(next===model.meshDetail)return false;
    const breath=model.skin.morphTargetInfluences?.[0]??0;
    const {horse,build}=model.horseAsset;
    model.skin.geometry=surface(horse,build,next);
    model.skin.updateMorphTargets();
    model.skin.morphTargetInfluences[0]=breath;
    model.meshDetail=next;
    return true;
}

// Tapered bundles, grouped so a swish propagates across the tail.
const tresses=new Map(),silk=new T.MeshStandardMaterial({vertexColors:true,roughness:.48,side:T.DoubleSide});
export function tailHair(parent,horse){

    const count=5;
    for(let i=0;i<count;i++){
        const key=horse.name+'/tail'+i;

        let geo=tresses.get(key);
        if(!geo){
            const pos=[],rgb=[],index=[];
            for(let h=0;h<19;h++){
                const n=i*23+h, a=n*2.39996, phase=Math.sin(n*15.3), r=Math.sqrt((h+.5)/19);
                const tint=new T.Color(horse.mane).multiplyScalar(.69+.26*Math.cos(n*16)).lerp(new T.Color(0xe4cc9d),.021+.019*phase);
                for(let j=0;j<=16;j++){
                    const u=j/16, tuft=(1-u**4)*(.89+.11*Math.cos(4*u+a));
                    const radius=.019*tuft;
                    const x=(.045+.074*Math.sin(u*2.65))*r*Math.cos(a)+u*.018*Math.sin(7*u+a);
                    const y=-u*(1.245+.11*phase);
                    const z=.29*(1-Math.exp(-4*u))+.16*u*u+.092*r*Math.sin(a)*(.4+u)+.025*Math.sin(u*6+a)*u;
                    const start=pos.length/3;
                    for(let k=0;k<6;k++){
                        const b=k*Math.PI/3,brightness=(.74+.23*Math.sin(b*2+a))*(.79+.31*u);
                        pos.push(x+radius*Math.cos(b),y,z+radius*Math.sin(b));
                        rgb.push(tint.r*brightness,tint.g*brightness,tint.b*brightness);
                        const l=start+k,m=start+(k+1)%6;
                        if(j<16)index.push(l,m,l+6,m,m+6,l+6);
                    }
                }
            }
            geo=new T.BufferGeometry();geo.setIndex(index);
            geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
            geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();
            tresses.set(key,geo);
        }
        const band=new T.Mesh(geo,silk);
        parent.add(band);
    }
}
export function timber(root){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
    const c=canvas.getContext('2d'),img=c.createImageData(512,512);
    for(let y=0;y<512;y++)for(let x=0;x<512;x++){
        const i=(y*512+x)*4;
        const w=x+4*Math.sin(y*.013+x*.04)+Math.sin(y*.035+x*.07);
        seed=(Math.imul(seed,1664525)+1013904223)|0;
        const l=215+12*Math.sin(w*.8)+9*Math.sin(w*2.4)+(seed>>>28)-(x%64<2?60:0);
        img.data.set([l,l,l,255],i);
    }
    c.putImageData(img,0,0);
    const map=new T.CanvasTexture(canvas);map.anisotropy=4;
    const wood=new Map();
    root.traverse(n=>{
        if(!n.isMesh||!n.material.color)return;
        const id=n.material.color.getHex();
        if(![0x5d3926,0xab734a,0x27463e,0x967353,0xa07b59].includes(id))return;
        if(!wood.has(id)){
            const material=n.material.clone();material.map=map;material.bumpMap=map;material.bumpScale=.003;
            wood.set(id,material);
        }
        n.material=wood.get(id);
    });
}
// Vertex roots stay fixed. Only the free ends sweep back and ripple.
const combed=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
const styles={
    Luna:[.283,.11],Kasztan:[.23,.12],Orion:[.411,.16],Atlas:[.224,.09],
    Nela:[.263,.08],Figa:[.423,.15],Iskra:[.35,.17],Hektor:[.216,.1],
    Perła:[.323,.15],Rubin:[.202,.09]
};
function fringe(horse,front){
    const key=horse.name+(front?'/forelock':'/crest');
    if(tresses.has(key))return tresses.get(key);
    const [length,sweep]=styles[horse.name]||[.27,.1];
    const pos=[],rgb=[],idx=[],wind=[],flutter=[];
    const color=new T.Color(horse.mane);
    const count=front?75:336,steps=12;
    const seed=horse.name.charCodeAt(0)*.91;
    for(let i=0;i<count;i++){
        const a=i*2.39996+seed,h=Math.sin(a*7.7),v=Math.sin(a*.84);
        const t=(i+.5+.31*h)/count,layer=(i%3)/2;
        const reverse=!front&&i%3===0;
        const root=-.564+t*.816;
        const ridge=.958-.679*t+.098*t*t+.034*Math.sin(6.28*t);
        const base=pos.length/3,shade=.63+.29*h+.075*v;
        const tint=color.clone().lerp(new T.Color(0xc9a66e),.009+.021*layer).multiplyScalar(shade);
        const span=length*(.83+.10*Math.sin(t*21+seed)+.08*v+.07*h+.17*layer)*(.66+.34*Math.sin(Math.PI*t));
        for(let j=0;j<=steps;j++){
            const u=j/steps,lift=Math.sin(Math.PI*u),arc=1-Math.exp(-7*u);
            const width=(front?.0033:.0093)*(.82+.26*layer)*(1-u**2.5)+.00012;
            const x=front?(t-.5)*(.082+.033*lift-.014*u)+.037*u+.012*lift*v+.018*Math.sin(5*u)*lift:
                (-.023*(1-arc)+(.119+.06*layer)*arc+.036*u+.014*Math.sin(8*u+9*t)*lift+.008*v)*(reverse?-.91:1);
            const y=front?.123+.078*arc-.069*u*u+.009*layer+.004*v*lift:
                ridge+.019*(1-arc)+.04*Math.sin(Math.PI*Math.min(1,2.6*u))-.014*(1-layer)-u*span*(reverse?.48+.18*Math.sin(t*10)+.11*h:1);
            const z=front?.198-(.28+.07*(length/.42)+.041*v+.05*layer-.061*t)*u:
                root+sweep*u+.014*lift*Math.sin(t*18+2*u)+.016*h*u+.006*v;
            for(const sign of [-1,1]){
                pos.push(x+(front?sign*width:0),y-(front?0:sign*width*.66),z+(front?0:sign*width));
                const light=(.65+.35*arc+.16*lift)*(1+sign*.16);
                rgb.push(tint.r*light,tint.g*light,tint.b*light);
                wind.push((front?.013:.032)*u*u,.024*u*u,(front?.009:.067)*u*u);
                flutter.push(.013*Math.sin(t*13+3*u)*u,.026*u*Math.sin(12*t+u*3),.032*u*Math.cos(15*t+u));
            }
            const n=base+2*j;
            if(j<steps)idx.push(n,n+1,n+2,n+1,n+3,n+2);
        }
    }
    const geo=new T.BufferGeometry();
    geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    geo.morphTargetsRelative=true;
    geo.morphAttributes.position=[wind,flutter].map(a=>new T.Float32BufferAttribute(a,3));
    geo.computeVertexNormals();geo.computeBoundingSphere();tresses.set(key,geo);return geo;
}
export function mane(neck,head,horse,build){
    for(const front of [false,true]){
        const lock=new T.Mesh(fringe(horse,front),combed);
        if(!front)lock.scale.set(build.barrel,build.neck,1);
        (front?head:neck).add(lock);
        neck.locks.push(lock);
    }
}
