import {photo} from './materials.mjs';
import * as T from './vendor/three.module.min.js';
import {createNoise2D} from './vendor/simplex-noise.mjs';
function random(seed){
    return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
const noise=createNoise2D(random(131));
const tau=2*Math.PI;
function paint(size,draw){
    const c=document.createElement('canvas');c.width=c.height=size;
    draw(c.getContext('2d'),size);
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
    tex.anisotropy=2;return tex;
}
function canopy(pine){
    const rnd=random(pine?183:914);
    return paint(512,c=>{
        // Fine twigs and overlapping bursts of leaves, with gaps for skylight.
        function sprig(x,y,a,l,depth){
            const X=x+Math.sin(a)*l,Y=y-Math.cos(a)*l;
            c.strokeStyle=depth>1?'#584638':'#564f2c';
            c.lineWidth=depth*1.35+.7;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
            if(depth){
                for(let i=-1;i<=1;i++)sprig(X,Y,a+i*(.43+.46*rnd())+.32*(rnd()-.5),l*(.55+.18*rnd()),depth-1);
            }
            if(depth>1)return;
            for(let i=0;i<42;i++){
                const k=rnd(),b=a+(rnd()-.5)*3.1,d=rnd()*(pine?29:38);
                const px=X+(x-X)*k+Math.sin(b)*d,py=Y+(y-Y)*k-Math.cos(b)*d;
                c.fillStyle='hsl('+(pine?104+rnd()*18:71+rnd()*26)+','+(23+rnd()*24)+'%,'+(12+(1-py/512)*25+rnd()*17)+'%)';
                c.beginPath();c.ellipse(px,py,pine?2:4+rnd()*3,7+rnd()*8,b,0,tau);c.fill();
            }
        }
        for(let i=0;i<15;i++)sprig(256,263,i*tau/15,13+64*rnd(),3);
        for(let i=0;i<7;i++)sprig(256,252,i*tau/7,14,2);
    });
}
const leaf=[false,true].map(p=>new T.MeshLambertMaterial({emissive:0x111607,map:canopy(p),side:T.DoubleSide,alphaTest:.39,alphaToCoverage:true}));
const shade=new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.43,map:paint(128,c=>{
    const g=c.createRadialGradient(64,64,2,64,64,64);
    g.addColorStop(0,'#1a2013');g.addColorStop(.55,'#1a201387');g.addColorStop(1,'#1a201300');c.fillStyle=g;c.fillRect(0,0,128,128);
})});
const bark=new T.MeshStandardMaterial({roughness:1,map:paint(256,c=>{
    const r=random(837);
    c.fillStyle='#efe7de';c.fillRect(0,0,256,256);
    for(let i=0;i<510;i++){
        const x=r()*256,y=r()*256;c.strokeStyle=i%3?'#3a302638':'#fff4dc96';
        c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+r()*12-6,y+23,x+r()*9-4,y+r()*85);c.lineWidth=.5+r()*3;c.stroke();
    }
})});
const board=new T.PlaneGeometry(),stem=new T.CylinderGeometry(.56,1,1,7);
const grass=new T.MeshLambertMaterial({side:T.DoubleSide,alphaTest:.42,map:paint(256,c=>{
    const r=random(71);
    for(let i=0;i<240;i++){
        const x=r()*256,h=(r()*166+30)*Math.sin(Math.PI*x/256)**.65,lean=r()*45-22;
        c.fillStyle='hsl('+(62+r()*28)+',36%,'+(29+h*.09+r()*12)+'%)';
        c.beginPath();c.moveTo(x,256);c.quadraticCurveTo(x+lean*.2,256-h*.7,x+lean,256-h);c.lineTo(x+4,256);c.fill();
    }
})});
function batch(parent,geo,mat,rows){
    if(!rows.length)return;
    // Divide large woods into patches so off-camera trees are culled.
    if(rows.length>3100){
        const groups=new Map();
        for(const row of rows){
            const m=row[0].elements,key=Math.floor(m[12]/104)+','+Math.floor(m[14]/104);
            if(!groups.has(key))groups.set(key,[]);
            groups.get(key).push(row);
        }
        if(groups.size>1){
            for(const patch of groups.values())batch(parent,geo,mat,patch);
            return;
        }
    }
    const mesh=new T.InstancedMesh(geo,mat,rows.length);
    rows.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);if(color)mesh.setColorAt(i,color)});
    if(mat===painted||mat===fabric)mesh.castShadow=true;
    parent.add(mesh);
}
export function woodland(root,trees,ground=()=>0){
    const rng=random(838),flora=random(116),o=new T.Object3D(),axis=new T.Vector3(0,1,0),boughs=[],broad=[],needles=[],patches=[],blades=[];
    function place(list,x,y,z,w,h,angle,tilt,color){
        o.position.set(x,y,z);o.scale.set(w,h,1);o.rotation.set(tilt,angle,0,'YXZ');o.updateMatrix();
        list.push([o.matrix.clone(),color]);
    }
    function limb(x,y,z,dx,dy,dz,r,c){
        const d=new T.Vector3(dx,dy,dz);
        o.scale.set(r,d.length(),r);o.position.set(x+dx/2,y+dy/2,z+dz/2);
        o.quaternion.setFromUnitVectors(axis,d.normalize());o.updateMatrix();boughs.push([o.matrix.clone(),c]);
    }
    for(const {x,z,height:baseHeight,radius:r,birch} of trees){
        const h=baseHeight*(.91+.2*flora());
        const y=ground(x,z),a=rng()*tau,wood=new T.Color(birch?0xb7ab90:0x5b4431);
        const tint=new T.Color().setHSL((birch?.19:.26)+rng()*.05,.29,.62+rng()*.28);
        limb(x,y-.14,z,.045*h*Math.cos(a),h*.87,.045*h*Math.sin(a),r,wood);
        if(flora()>.48){
            for(let j=0;j<4;j++){
                const v=a+j*1.53,X=x+Math.sin(v)*.84,Z=z+Math.cos(v)*.84;
                const H=.65+flora()*.9;
                place(broad,X,ground(X,Z)+.28*H,Z,1.56*H,H,v,-.15,new T.Color(0xc3ca84));
            }
        }
        place(patches,x,y+.015,z,h*.97,h*.83,0,-Math.PI/2);
        const n=birch?10:12;
        for(let i=0;i<n;i++){
            const t=i/n,b=a+i*2.4,spread=h*(birch?.16+.085*rng():.18*(1-t)+.025);
            const dx=Math.cos(b)*spread,dz=Math.sin(b)*spread;
            const Y=y+h*(.39+t*.51),w=h*(birch?.59:.72-.45*t);
            if(i%2===0)limb(x+.045*h*t*Math.cos(a),Y-.085*h,z+.045*h*t*Math.sin(a),dx,.115*h,dz,r*.33,wood);
            place(birch?broad:needles,x+dx,Y+.055*h,z+dz,w,w*(birch?.94:.64),b+(i%2?.54:0),rng()*.8-.4,tint);
        }
        for(let i=0;i<3;i++)place(birch?broad:needles,x,y+h*.89,z,h*(birch?.47:.19),h*.35,i*1.05,0,tint);
        for(let i=0;i<4;i++){
            const X=x+Math.sin(a+i*1.57)*1.25,Z=z+Math.cos(a+i*1.57)*1.25;
            place(blades,X,ground(X,Z)+.20,Z,1.9,.55+rng()*.25,i*.88+a,0);
        }
    }
    batch(root,stem,bark,boughs);batch(root,board,leaf[0],broad);batch(root,board,leaf[1],needles);
    batch(root,board,shade,patches);batch(root,board,grass,blades);
}
export function perimeter(root){
    const rng=random(41),trees=[],rows=[];
    for(let i=0;i<270;i++){
        const a=i*2.4,dist=.92+rng()*.76;
        let x=Math.cos(a)*68*dist,z=Math.sin(a)*78*dist;
        if(Math.abs(x)<47&&z<0)z=Math.min(-78,z);
        const h=5+rng()*10;
        trees.push({x,z,radius:h*.034,height:h,birch:i%4!==0});
    }
    woodland(root,trees);
    const o=new T.Object3D();
    for(let i=0;i<1350;i++){
        const side=i%2?-1:1,west=i%4<2;
        const x=west?side*(44.7+rng()*1.7):rng()*88-44,z=west?rng()*106-53:side*(53.6+rng()*1.4);
        if(z>52&&Math.abs(x)<5)continue;
        o.position.set(x,.06,z);o.rotation.y=rng()*tau;o.scale.set(1.7,.28+rng()*.3,1);o.updateMatrix();
        rows.push([o.matrix.clone()]);
    }
    batch(root,board,grass,rows);
}
export function ridge(root,mountains=false,radius=101){
    const v=[],colors=[],idx=[],count=224;
    for(let row=0;row<=26;row++)for(let i=0;i<=count;i++){
        const a=i*tau/count,r=radius+row*3.1,x=r*Math.sin(a),z=r*Math.cos(a);
        const relief=.55+.23*noise(x*.017,z*.017)+.115*noise(x*.049,z*.049)+.034*noise(x*.15,z*.15);
        const y=-2+Math.min(row/12,1)*(mountains?84:30)*relief;
        v.push(x,y,z);
        const c=new T.Color(mountains?0x54605c:0x426443).lerp(new T.Color(0x899275),relief);
        if(mountains)c.lerp(new T.Color(0xf0f4ff),T.MathUtils.smoothstep(y+noise(x*.1,z*.1)*5,39,48));
        colors.push(c.r,c.g,c.b);
        const n=row*(count+1)+i;
        if(row&&i)idx.push(n-1,n-count-2,n,n,n-count-2,n-count-1);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(idx);geo.computeVertexNormals();
    root.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1})));
}

const block=new T.BoxGeometry(),flower=new T.IcosahedronGeometry(1,0),painted=new T.MeshStandardMaterial({roughness:.62});
const stoneMaterial=new T.MeshStandardMaterial({roughness:1});
const pennant=new T.PlaneGeometry(.37,.21,10,3);
const cloth=pennant.attributes.position;
for(let i=0;i<cloth.count;i++){
    const t=(cloth.getX(i)+.185)/.37;
    cloth.setY(i,cloth.getY(i)-.038*t+.016*Math.sin(t*7));
    cloth.setZ(i,.051*Math.sin(t*7)*t);
}
pennant.computeVertexNormals();
const fabric=new T.MeshBasicMaterial({side:T.DoubleSide,toneMapped:false});
export function fenceDetails(parent,obstacles,specFor){
    const boxes=[],caps=[],flags=[],rng=random(744);
    const pivot=new T.Object3D(),o=new T.Object3D();pivot.add(o);
    function put(list,c,x,y,z,w,h,d,angle=0){
        o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.z=angle;
        pivot.updateMatrixWorld(true);list.push([o.matrixWorld.clone(),new T.Color(c)]);
    }
    for(const ob of obstacles){
        if(ob.natural)continue;
        const spec=specFor(ob),r=spec.width/2+.04;
        const h=Math.max(.37,spec.height+(ob.kind==='cross'?.45:.24));
        const rows=ob.kind==='triple'?[spec.depth/2,0,-spec.depth/2]:['oxer','water'].includes(ob.kind)?[spec.depth/2,-spec.depth/2]:[0];
        pivot.position.set(ob.x,0,ob.z);pivot.rotation.y=-ob.a;
        for(const s of [-1,1]){
            for(const z of rows){
                put(flags,s===1?0xe01527:0xffffff,s*r+.224,h+.32,z,1.2,1.22,1);
                put(caps,0xb9924b,s*r,h+.442,z,.042,.042,.042);
                for(const k of [-1,1]){
                    put(boxes,0xb89c67,s*r,h-.26,z+k*.097,.187,.028,.018);
                    for(let j=.24;j<h-.31;j+=.13)put(caps,0x423e37,s*r,j,z+k*.091,.017,.017,.006);
                }
            }
            if(['poles','water'].includes(ob.kind))continue;
            const x=(r+.38)*s,H=Math.min(1.05,spec.height+.27);
            put(boxes,0xe6dcc0,x,H+.012,0,.56,.05,.22);
            for(const dir of [-1,1]){
                put(boxes,0xf7eccf,x+dir*.222,H/2,0,.038,H,.17);
                put(boxes,0x65402b,x,.105,dir*.249,.67,.21,.31);
                put(boxes,0x95623c,x,.202,dir*.249,.71,.038,.34);
                for(let j=0;j<17;j++){
                    const X=x+(rng()-.5)*.6,z=dir*(.18+rng()*.16),y=.26+rng()*.074;
                    put(caps,j%2?0x29552f:0x507138,X,y,z,.114,.093,.092);
                    put(caps,[0xffd989,0xfff1de,0xc33555,0xeb695e][j%4],X,y+.072,z,.056,.052,.059);
                }
            }
        }
    }
    batch(parent,block,painted,boxes);batch(parent,flower,painted,caps);batch(parent,pennant,fabric,flags);
}
export function cloudMap(){
    return paint(512,(ctx,n)=>{
        const img=ctx.createImageData(n,n);
        for(let y=0;y<n;y++)for(let x=0;x<n;x++){
            let f=0;
            for(let i=1;i<=16;i*=2)f+=noise(x*i/92,y*i/92)/i;
            const k=(y*n+x)*4;
            img.data[k]=img.data[k+1]=img.data[k+2]=Math.min(255,154+f*97);img.data[k+3]=255;
        }
        ctx.putImageData(img,0,0);
    });
}

// Grass tufts follow both sides of the trail, leaving the measured lane clear.
export function verges(parent,path,elevation,wet){
    const rows=[],blooms=[],stones=[],o=new T.Object3D(),rnd=random(319),seed=random(942),grit=random(663);
    for(let i=1;i<path.length;i++){
        const [ax,az]=path[i-1],[bx,bz]=path[i],dx=bx-ax,dz=bz-az,d=Math.hypot(dx,dz);
        for(let j=0;j<d*2;j++){
            const t=rnd(),s=(rnd()>.5?1:-1)*(2.84+3*rnd())/d;
            const x=ax+t*dx+s*dz,z=az+t*dz-s*dx;
            if(wet?.(x,z))continue;
            const h=.23+rnd()*.32;
            o.position.set(x,elevation(x,z)+h*.34,z);
            o.scale.set(.55+rnd()*.62,h,1);o.rotation.set(0,rnd()*tau,0);
            const yaw=o.rotation.y,dx2=Math.cos(yaw)*.5,dz2=-Math.sin(yaw)*.5;
            o.rotation.order="YXZ";o.rotation.z=Math.atan(elevation(x+dx2,z+dz2)-elevation(x-dx2,z-dz2));o.updateMatrix();
            rows.push([o.matrix.clone(),new T.Color().setHSL(.19+.035*noise(x*.17,z*.17),.25,.78+.11*seed())]);
            // Tiny native pebbles outside the lane, with irregular clustered
            // distribution and muted earthy colours. Cosmetic, not obstacles.
            if(grit()<.24&&noise(x*.09,z*.09)>-.1){
                const u=x+(grit()-.5)*.24,v=z+(grit()-.5)*.24;
                if(!wet?.(u,v)){
                    const r=.035+.06*grit();
                    o.position.set(u,elevation(u,v)+r*.26,v);
                    o.rotation.set(grit()*.19,grit()*tau,grit()*.23);
                    o.scale.set(r*(1.1+.5*grit()),r*.47,r*.84);o.updateMatrix();
                    stones.push([o.matrix.clone(),new T.Color().setHSL(.075+.035*grit(),.13+.14*grit(),.31+.22*grit())]);
                }
            }
            if(seed()<.09 && noise(x*.073,z*.073)>.05){
                const hue=seed()<.4?0xf9cb59:0xfff1de;
                for(let k=0;k<6;k++){
                    const u=x+.46*(seed()-.5),v=z+.46*(seed()-.5);
                    if(wet?.(u,v))continue;
                    o.position.set(u,elevation(u,v)+h*(.34+.23*seed()),v);
                    o.scale.set(.036,.024,.036);o.updateMatrix();
                    blooms.push([o.matrix.clone(),new T.Color(hue)]);
                }
            }
        }
    }
    batch(parent,flower,stoneMaterial,stones);
    batch(parent,flower,painted,blooms);
    batch(parent,board,grass,rows);
}

let detail;
export function soil(material){
    if(!detail){
        detail=paint(512,(c,n)=>{
            const rng=random(826),img=c.createImageData(n,n);
            for(let y=0;y<n;y++)for(let x=0;x<n;x++){
                const w=x*7/n,h=y*7/n;
                const f=noise(w,h)*.47+noise(w*4,h*4)*.26+noise(w*11,h*11)*.19;
                const mask=Math.min(1,x/20,y/20,(n-x)/20,(n-y)/20);
                const d=132+mask*88*f+74*(rng()-.5),k=(y*n+x)*4;
                img.data.set([d,d,d,255],k);
            }
            c.putImageData(img,0,0);
            for(let j=0;j<8000;j++){
                c.fillStyle=j%3?'#26190846':'#eecfae80';
                c.save();c.translate(rng()*n,rng()*n);c.rotate(rng()*tau);
                c.fillRect(0,0,1.3,1+6*rng());c.restore();
            }
        });
        detail.colorSpace=T.NoColorSpace;detail.wrapS=detail.wrapT=T.RepeatWrapping;
    }
    material.onBeforeCompile=shader=>{
        shader.uniforms.uDetail={value:detail};
        shader.uniforms.uTrail={value:photo('park_dirt-Diffuse')};
        shader.uniforms.uGrass={value:photo('aerial_grass_rock-Diffuse')};
        shader.uniforms.uForest={value:photo('forrest_ground_01-Diffuse')};
        shader.fragmentShader='uniform sampler2D uDetail,uTrail,uGrass,uForest;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
            #include <map_fragment>
            float closeSoil=texture2D(uDetail,vMapUv*47.).r;
            float distantSoil=texture2D(uDetail,vMapUv.yx*6.4).r;
            vec3 base=diffuseColor.rgb;
            float water=smoothstep(.01,.1,base.b-base.r);
            float track=smoothstep(.015,.13,base.r-base.g);
            vec3 dirt=texture2D(uTrail,vMapUv*131.).rgb;
            vec3 turf=texture2D(uGrass,vMapUv*48.).rgb;
            vec3 litter=texture2D(uForest,vMapUv*89.).rgb;
            vec3 organic=mix(turf,litter,smoothstep(.33,.56,distantSoil));
            vec3 surface=mix(organic*vec3(.49,.91,.44),dirt*1.22,track);
            diffuseColor.rgb=mix(base,surface,.49*(1.-water))*(.44+.88*closeSoil+.31*distantSoil);
        `);
    };
}
