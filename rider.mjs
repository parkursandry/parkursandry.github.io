import * as T from './vendor/three.module.min.js';
const bell=x=>Math.exp(-x*x);
function profile(x,y){
    return .011*bell(x/.013)*bell((y+.001)/.043)+.016*bell(x/.014)*bell((y+.025)/.013)
        +.006*bell((Math.abs(x)-.012)/.008)*bell((y+.029)/.008)
        -.005*bell((Math.abs(x)-.042)/.028)*bell((y-.009)/.013)
        +.006*bell((Math.abs(x)-.054)/.029)*bell((y+.019)/.028)
        +.006*bell(x/.029)*bell((y+.054)/.009)
        +.008*bell(x/.039)*bell((y+.104)/.023)
        +.003*bell((Math.abs(x)-.042)/.021)*bell((y-.017)/.005);
}
function face(){
    const pos=[],uv=[],idx=[],rows=70,n=112;
    for(let j=0;j<=rows;j++){
        const f=j/rows,y=.15*Math.sin((f-.5)*Math.PI),r=Math.sin(Math.PI*f);
        for(let i=0;i<=n;i++){
            const a=(i/n-.5)*2*Math.PI;
            const x=.116*r*Math.sin(a)*(1-.13*bell((y+.105)/.053));
            const z=-.126*r*Math.cos(a)-Math.max(0,Math.cos(a))*profile(x,y)-.022*bell((y+.115)/.053);
            pos.push(x,y,z);uv.push(i/n,f);
            const k=j*(n+1)+i;
            if(j<rows&&i<n)idx.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2);
        }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    g.morphTargetsRelative=true;
    g.morphAttributes.position=[0,1].map(mode=>{
        const values=new Float32Array(pos.length);
        for(let i=0;i<pos.length;i+=3){
            const x=Math.abs(pos[i]),y=pos[i+1];
            if(pos[i+2]>-.06)continue;
            const corners=bell((x-.025)/.016)*bell((y+.052)/.012);
            const brow=bell((x-.039)/.023)*bell((y-.033)/.016);
            values[i+1]=mode?-.005*brow:.006*corners+.002*brow;
            values[i+2]=mode?-.001*brow:-.003*corners;
        }
        return new T.BufferAttribute(values,3);
    });
    return g;
}
function complexion(closed){
    const c=document.createElement('canvas');c.width=1024;c.height=640;
    const b=c.getContext('2d');b.fillStyle='#dca482';b.fillRect(0,0,c.width,c.height);b.translate(512,320);
    function wash(x,y,r,color){
        const gradient=b.createRadialGradient(x,y,0,x,y,r);gradient.addColorStop(0,color);gradient.addColorStop(1,'#c6866100');
        b.fillStyle=gradient;b.fillRect(x-r,y-r,2*r,2*r);
    }
    function arc(path,color,width){
        b.lineWidth=width;b.lineCap='round';b.strokeStyle=color;b.stroke(new Path2D(path));
    }
    function dot(x,y,r,c){b.fillStyle=c;b.beginPath();b.arc(x,y,r,0,Math.PI*2);b.fill()}
    wash(0,26,170,'#ffd7af');
    wash(0,90,35,'#994d402e');wash(0,23,15,'#fff6dcb0');
    for(const s of [-1,1]){
        b.save();b.scale(s,1);
        wash(90,37,62,'#cd685e60');wash(61,-16,48,'#8e483689');
        arc('M 28 -43 Q 58 -62 93 -41','#613e2d',6);
        if(closed<1){
            const outline=new Path2D('M 32 -9 Q 56 ' + (-35+39*closed) + ' 86 -14 Q 57 4 32 -9');
            b.fillStyle='#f8eadd';b.fill(outline);b.save();b.clip(outline);
            dot(57,-14,12,'#332621');dot(57,-13,10,'#78513a');dot(57,-14,6,'#211d1e');dot(54,-18,2.8,'#fff');b.restore();
            arc('M 32 -9 Q 56 ' + (-35+39*closed) + ' 87 -14 L 92 -17','#432b26',3);
        }else arc('M 32 -9 Q 63 4 87 -14','#432b26',3);
        arc('M 34 -7 Q 58 10 84 -12','#ae705450',2);
        for(let i=0;i<15;i++)arc('M '+(32+i*4)+' '+(-46-6*Math.sin(i*.22))+' l 5 -3','#39211673',1.25);
        arc('M 33 -21 Q 57 -43 83 -22','#a060474f',2);
        for(let i=0;i<8;i++)dot(35+i*6,20+Math.sin(i*12.7+s)*8,1.1+i%3*.28,'#9f573856');
        arc('M 9 42 Q 15 38 20 41','#9b5744',2.8);
        b.restore();
    }
    const lips=new Path2D('M -36 69 Q -6 70 0 68 Q 7 70 36 69 Q 0 96 -36 69');
    b.fillStyle='#b46156';b.fill(lips);
    arc('M -36 69 Q 0 80 36 69','#803f39',2.2);
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    return new T.MeshStandardMaterial({map:tex,roughness:.72});
}
const shape=face(),lids=[0,.35,.72,1].map(complexion);
export function riderFace(gaze){
    const head=new T.Mesh(shape,lids[0]);
    head.position.set(0,.133,-.025);
    head.castShadow=true;head.receiveShadow=true;gaze.add(head);
    return (elapsed,focus=0,smile=0)=>{
        head.morphTargetInfluences[0]=smile;
        head.morphTargetInfluences[1]=focus;
        const t=elapsed%11.8;
        const delta=t<4?t-2.7:t<8?t-6.02:t-10.95;
        const blink=Math.max(0,1-Math.abs(delta)/(delta<0?.082:.15));
        head.material=lids[Math.round(3*blink)];
    };
}

const dome=new T.SphereGeometry(1,48,20,0,Math.PI*2,0,Math.PI*.526);
const brim=new T.SphereGeometry(1,40,15);
const seam=new T.TorusGeometry(1,.026,7,48);
const helmetMaterials=new Map();
export function ridingHat(gaze,color){
    for(const geometry of straps)gaze.add(new T.Mesh(geometry,leather));
    if(!helmetMaterials.has(color))helmetMaterials.set(color,new T.MeshStandardMaterial({color,roughness:.43,side:T.DoubleSide}));
    const mat=helmetMaterials.get(color);
    const shell=new T.Mesh(dome,mat);
    shell.position.set(0,.202,-.025);shell.scale.set(.141,.129,.153);shell.rotation.x=.112;gaze.add(shell);
    const peak=new T.Mesh(brim,mat);
    peak.position.set(0,.204,-.152);peak.scale.set(.12,.011,.088);peak.rotation.x=-.028;gaze.add(peak);
    const edge=new T.Mesh(seam,mat);edge.position.set(0,.194,-.026);
    edge.rotation.x=Math.PI/2+.112;edge.scale.set(.141,.153,.143);gaze.add(edge);
}

const straps=[-1,1].map(s=>new T.TubeGeometry(new T.CatmullRomCurve3([
    [.125,.212,-.054],[.119,.155,-.063],[.109,.102,-.075],
    [.088,.054,-.082],[.052,.008,-.080],[0,-.013,-.078]
].map(([x,y,z])=>new T.Vector3(x*s,y,z))),24,.006,8,false));
const leather=new T.MeshStandardMaterial({color:0x251d1a,roughness:.7});
