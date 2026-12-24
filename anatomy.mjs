import * as T from './vendor/three.module.min.js';
import {createNoise2D} from './vendor/simplex-noise.mjs';
import {points,faces} from './warmblood.mjs';

const decode=str=>Uint8Array.from(atob(str),ch=>ch.charCodeAt(0)).buffer;
const xyz=new Int16Array(decode(points)), triangles=new Uint16Array(decode(faces));
const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const cache=new Map();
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
function surface(horse,b){
    if(cache.has(horse))return cache.get(horse);
    const geo=new T.BufferGeometry(),pos=[],colors=[],bones=[],weights=[],uv=[];
    const base=new T.Color(horse.color),muzzle=new T.Color(b.muzzle),sock=new T.Color(0xf1e8da);
    const C=Math.cos(.67),S=Math.sin(.67);
    for(let i=0;i<xyz.length;i+=3){
        const x=xyz[i]*.0001,y=xyz[i+1]*.0001,z=xyz[i+2]*.0001;
        const back=z>0,leg=(back?2:0)+(x>0?1:0),j=back?-.745:-.695;
        const hy=(y-.84)*C-(z+1.17)*S, hz=(y-.84)*S+(z+1.17)*C;
        const head=smooth(-.9,-1.15,z)*smooth(.28,.62,y);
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
        pos.push(x*(b.barrel+(b.head-b.barrel)*head)*(1+muscle),
            y*stretch+neck*(Math.min(y,.84)-.1)*(b.neck-1)+head*(y-.84)*(b.head-1),
            z*b.length+neck*(z+.61)*(1-b.length)+head*(z+1.17)*(b.head-1));
        const color=base.clone();
        const dapple=horse.name==='Luna'?.075*fleck((z+x)*10,y*12)+.045*fleck(x*3+y*3,z*4):0;
        const flank=Math.exp(-((z-.37)**2)*22-((y+.08)**2)*11);
        const contour=1+.065*Math.cos(z*8+y*3)+.17*Math.sin(y*5)+dapple-.14*flank+1.6*muscle
            -.12*bulge(.31,0,.16,.41)-.13*bulge(-.38,-.55,.09,.16)+.035*fleck(y*29,z*26);
        color.multiplyScalar(contour*(1-.39*smooth(-.31,-.96,y)));
        if(head>.4){
            color.lerp(muzzle,smooth(-.235,-.44,hz));
            const width=b.white*.156*Math.sin(Math.PI*smooth(-.41,.155,hz));
            if(hy>.065&&hz<.155&&hz>-.41)color.lerp(sock,smooth(width+.009,width-.005,Math.abs(x+.004*Math.sin(hz*32)))*smooth(.01,.09,b.white));
        }
        if(b.socks[leg])color.lerp(sock,smooth(-.989,-1.019,y+.025*Math.sin(z*41+x*20)));
        colors.push(color.r,color.g,color.b);
        uv.push(z*.86+.26*x,y*2.7+.23*Math.sin(z*3)+x*.46);
    }
    for(const [name,data,size] of [['position',pos,3],['color',colors,3],['skinWeight',weights,4],['uv',uv,2]])
        geo.setAttribute(name,new T.Float32BufferAttribute(data,size));
    geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4));
    geo.setIndex(new T.BufferAttribute(triangles,1));geo.computeVertexNormals();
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
    const skin=new T.SkinnedMesh(surface(horse,build),coat);
    skin.castShadow=skin.receiveShadow=true;skin.frustumCulled=false;
    body.add(skin);
    body.updateWorldMatrix(true,true);
    skin.bind(new T.Skeleton(joints));
    model.skin=skin;
}

// Tapered bundles, grouped so a swish propagates across the tail.
const tresses=new Map(),silk=new T.MeshStandardMaterial({vertexColors:true,roughness:.48,side:T.DoubleSide});
export function hairBands(parent,horse,tail){
    const count=tail?5:10;
    for(let i=0;i<count;i++){
        const key=horse.name+'/'+tail+i;
        const t=i/(count-1);
        let geo=tresses.get(key);
        if(!geo){
            const pos=[],rgb=[],index=[];
            for(let h=0;h<(tail?19:11);h++){
                const n=i*23+h, a=n*2.39996, phase=Math.sin(n*15.3), r=Math.sqrt((h+.5)/(tail?19:11));
                const tint=new T.Color(horse.mane).multiplyScalar(.69+.26*Math.cos(n*16)).lerp(new T.Color(0xe4cc9d),.021+.019*phase);
                for(let j=0;j<=16;j++){
                    const u=j/16, tuft=(1-u**4)*(.89+.11*Math.cos(4*u+a));
                    const radius=(tail?.022:.015)*tuft;
                    const x=tail?(.045+.074*Math.sin(u*2.65))*r*Math.cos(a)+u*.018*Math.sin(7*u+a):
                        (.082+.086*t)*u+.083*Math.sin(Math.PI*u)+.022*r*Math.cos(a)+.012*u*Math.sin(10*u+a);
                    const y=tail?-u*(1.245+.11*phase):
                        -u*((horse.name==='Figa'?.41:.293)+.055*phase)-.016*Math.cos(a)+.024*r*(1-u);
                    const z=tail?.29*(1-Math.exp(-4*u))+.16*u*u+.092*r*Math.sin(a)*(.4+u)+.025*Math.sin(u*6+a)*u:
                        .062*r*Math.sin(a)+.074*u+.021*u*Math.sin(7*u+a);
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
        if(!tail){
            band.position.set(.028,.841-.35*t-.079*t*t,-.451+.59*t);
            band.rotation.z=band.rest=.105+.061*t;
            parent.locks.push(band);
        }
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
