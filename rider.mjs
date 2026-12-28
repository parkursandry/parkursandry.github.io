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
function face(style){
    const pos=[],uv=[],idx=[],rows=70,n=112;
    for(let j=0;j<=rows;j++){
        const f=j/rows,y=.15*Math.sin((f-.5)*Math.PI),r=Math.sin(Math.PI*f);
        for(let i=0;i<=n;i++){
            const a=(i/n-.5)*2*Math.PI;
            const x=.116*r*Math.sin(a)*(1-style.jaw*bell((y+.105)/.053));
            const z=-.126*r*Math.cos(a)-Math.max(0,Math.cos(a))*profile(x,y)-.022*bell((y+.115)/.053);
            pos.push(x*style.width,y*(style.male?.973:.938),z-style.nose*bell(x/.018)*bell((y+.024)/.028)*Math.max(0,Math.cos(a)));uv.push(i/n,f);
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
function complexion(closed,a){
    const c=document.createElement('canvas');c.width=768;c.height=480;
    const b=c.getContext('2d');b.scale(.75,.75);b.fillStyle=a.skin;b.fillRect(0,0,1024,640);b.translate(512,320);
    function wash(x,y,r,color){
        const gradient=b.createRadialGradient(x,y,0,x,y,r);gradient.addColorStop(0,color);gradient.addColorStop(1,'#c6866100');
        b.fillStyle=gradient;b.fillRect(x-r,y-r,2*r,2*r);
    }
    function arc(path,color,width){
        b.lineWidth=width;b.lineCap='round';b.strokeStyle=color;b.stroke(new Path2D(path));
    }
    function dot(x,y,r,c){b.fillStyle=c;b.beginPath();b.arc(x,y,r,0,Math.PI*2);b.fill()}
    wash(0,26,170,'#ffd7af36');
    wash(0,-95,156,'#36170e54');
    if(a.beard){
        b.save();
        b.clip(new Path2D('M -172 -55 Q -132 16 -106 41 Q -74 82 -42 62 Q 0 42 42 62 Q 74 82 106 41 Q 132 16 172 -55 L 210 310 L -210 310 Z'));
        b.fillStyle='#291c18'+a.beard;b.fillRect(-220,-80,440,360);
        for(let i=0;i<3200;i++){
            const x=Math.sin(99.53*i)*161,y=(i*57.17)%230-20;
            b.fillStyle='#21191162';b.fillRect(x,y,1,2.4);
        }
        b.restore();
    }
    for(let i=0;i<2800;i++)dot(150*Math.sin(i*12.23),i*1.83%250-100,.62,i%2?'#ffffff19':'#40291818');
    wash(0,90,35,'#994d402e');wash(0,23,15,'#fff6dc45');
    for(const s of [-1,1]){
        b.save();b.scale(s,1);
        wash(90,37,62,'#cd685e60');wash(61,-16,48,'#8e483689');
        arc(a.male?'M 26 -41 Q 56 -49 93 -40':'M 28 -42 Q 58 -57 93 -41',a.brow,a.male?9:5);
        if(closed<1){
            const outline=new Path2D('M 32 -9 Q 56 ' + (-35+39*closed) + ' 86 -14 Q 57 4 32 -9');
            b.fillStyle='#f8eadd';b.fill(outline);b.save();b.clip(outline);
            dot(57,-14,12,'#332621');dot(57,-13,10,a.iris);dot(57,-14,6,'#211d1e');dot(54,-18,2.8,'#fff');b.restore();
            arc('M 32 -9 Q 56 ' + (-35+39*closed) + ' 87 -14 L 92 -17','#432b26',3);
        }else arc('M 32 -9 Q 63 4 87 -14','#432b26',3);
        arc('M 34 -7 Q 58 10 84 -12','#ae705450',2);
        for(let i=0;i<15;i++)arc('M '+(32+i*4)+' '+(-46-6*Math.sin(i*.22))+' l 5 -3','#39211673',1.25);
        arc('M 33 -21 Q 57 -43 83 -22','#a060474f',2);
        for(let i=0;i<a.freckles;i++)dot(35+i*4,20+Math.sin(i*12.7+s)*8,1.1+i%3*.28,'#71351f72');
        arc('M 9 42 Q 15 38 20 41','#9b5744',2.8);
        b.restore();
    }
    const lips=new Path2D('M -41 69 Q -15 64 -8 65 L 0 68 L 8 65 Q 15 64 41 69 Q 0 92 -41 69');
    b.fillStyle=a.male?'#984f43':'#aa504d';b.fill(lips);
    arc('M -41 69 Q 0 77 41 69','#803f39',2.2);
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    return new T.MeshStandardMaterial({map:tex,roughness:.72});
}
// Original characters. No portrait or identifying data from the reference sets.
export const characters=[
 ['Sandra','#dc9f7d','#69402e','#70502e',.16,.98,.002,10,'',0x542c1d],
 ['Maja','#f0b690','#875230','#4e7362',.11,.94,.005,16,'',0xa45226],
 ['Lena','#ae6d4d','#39251f','#4e3822',.19,1.02,.001,0,'',0x291e1a],
 ['Julia','#edb78f','#92653f','#456780',.09,1,.003,0,'',0xb28345],
 ['Adam','#cd9070','#39271c','#5a412b',.015,1.055,.006,0,'31',0x372520],
 ['Filip','#ebb48c','#724d33','#527887',.045,1.02,.003,8,'',0x855634],
 ['Leon','#995b3f','#302120','#391f16',-.03,1.06,.004,0,'69',0x211916],
 ['Michał','#dda580','#47281e','#415b45',.06,1.04,.008,0,'19',0x49322a],
 ['Zofia','#f3c4a4','#775643','#5c7883',.13,1.01,.003,7,'',0x745038],
 ['Nadia','#a97856','#392724','#57422e',.08,.96,.006,0,'',0x251d1a],
 ['Oskar','#e6a980','#704535','#61704a',.025,.99,.004,12,'25',0x68422b],
 ['Aleksander','#b67c56','#362820','#3c3028',.01,1.08,.007,0,'45',0x302721]
].map(([name,skin,brow,iris,jaw,width,nose,freckles,beard,hair],id)=>({name,skin,brow,iris,jaw,width,nose,freckles,beard,hair,male:(id>=4&&id<=7)||id>=10,id}));
const key='parkur-avatar-v1';
export let character=characters[0];
try{character=characters[Number(localStorage.getItem(key))]||characters[0]}catch{}
export function chooseCharacter(id){
    if(!characters[id])return false;
    character=characters[id];
    try{localStorage.setItem(key,String(id));return true}catch{return false}
}
const faces=new Map();
export function riderFace(gaze){
    const a=character;
    if(!faces.has(a))faces.set(a,{shape:face(a),lids:[0,.35,.72,1].map(n=>complexion(n,a))});
    const {shape,lids}=faces.get(a);
    const head=new T.Mesh(shape,lids[0]);
    head.position.set(0,.14,-.025);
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
    for(const s of [-1,1]){
        const vent=new T.Mesh(brim,leather);
        vent.position.set(s*.05,.262,-.147);vent.rotation.x=.59;
        vent.scale.set(.008,.025,.004);gaze.add(vent);
    }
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

const coats=new Map();
export function coatShape(male){
    if(!coats.has(male)){
        const curve=new T.SplineCurve([[0,.19],[.192,.21],[.178,.32],[.199,.46],[.209,.56],[.19,.603],[.093,.66],[0,.659]].map(([x,y])=>new T.Vector2(x*(male?1.09:1),y)));
        coats.set(male,new T.LatheGeometry(curve.getPoints(42),40));
    }
    return coats.get(male);
}
