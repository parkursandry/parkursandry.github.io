// The first woodland approach follows the simplified local track. The extension is fictional.
export const size=480;
export const limits={x:220,z:220};
export const riverX=z=>-30+2*Math.sin((z-54)*.055);
export const inRiver=(x,z)=>Math.abs(x-riverX(z))<3.4;
export const atFord=z=>Math.abs(z-54)<=4;

// Each section ends beyond its numbered gate, leaving room to land and turn.
const start=[-66,-70];
const sections=[
    [-40,-49,'Leśny dukt'],[-54,-18,'Pień na dukcie','log'],[-76,17,'Zakręt w lesie'],
    [-62,54,'Łąka przed brodem'],[-45,54,'Najazd na bród'],[-12,54,'Bród'],
    [17,88,'Wjazd na grzbiet'],[58,99,'Pień na grzbiecie','log'],[95,75,'Punkt widokowy'],
    [117,42,'Zjazd do sadu'],[86,12,'Rów przy sadzie','ditch'],[46,-17,'Dolna ścieżka'],
    [16,-52,'Przy olszynie'],[43,-85,'Rów przy miedzy','ditch'],[98,-74,'Górna miedza'],
    [114,-40,'Zakręt na skarpie'],[82,-9,'Pień na skarpie','log'],[53,25,'Skrzyżowanie ścieżek'],
    [19,11,'Przy zagajniku'],[5,-19,'Wąwóz'],[30,-33,'Rów w wąwozie','ditch'],
    [75,-46,'Łąka za wąwozem'],[105,-17,'Meta']
];
const nodes=[start,...sections.map(([x,z])=>[x,z])];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export const gates=sections.map(([x,z,name,kind],i)=>{
    const a=nodes[i],b=[x,z], len=Math.hypot(x-a[0],z-a[1]);
    const angle=Math.atan2(x-a[0],a[1]-z);
    return {point:mix(a,b,1-Math.min(5,len*.17)/len),angle,name,kind,
        jump:kind?mix(a,b,.43):null,id:kind && kind+'-'+i};
});
export const stops=gates.map(g=>g.point);
export const stopNames=gates.map(g=>g.name);
export const fordIndex=5;
export const route=[start];
for(let i=1;i<nodes.length-1;i++){
    const pivot=nodes[i],near=(other)=>mix(pivot,other,Math.min(.17,5/Math.hypot(other[0]-pivot[0],other[1]-pivot[1])));
    const a=near(nodes[i-1]),b=near(nodes[i+1]);
    for(let j=0;j<=5;j++){const t=j/5;route.push(mix(mix(a,pivot,t),mix(pivot,b,t),t));}
}
route.push(nodes.at(-1));
export const clearPath=[[-72,-75],...route];
function hill(x,z,cx,cz,rx,rz,height){
    return height*Math.exp(-(((x-cx)/rx)**2+((z-cz)/rz)**2));
}
function land(x,z){
    const bank=Math.min(1,Math.max(0,(Math.abs(x-riverX(z))-4)/25));
    return bank*bank*(3-2*bank)*(hill(x,z,66,88,48,40,13)+hill(x,z,94,-65,43,31,10)+hill(x,z,-66,-28,32,40,5));
}
// Level each landing and take-off area, blending it back into the hillside.
const jumps=gates.filter(g=>g.jump).map(({jump:[x,z]})=>({x,z,y:land(x,z)}));
export function elevation(x,z){
    const y=land(x,z);
    for(const p of jumps){
        if(Math.abs(x-p.x)>12||Math.abs(z-p.z)>12)continue;
        const d=Math.hypot(x-p.x,z-p.z);
        if(d<12){const t=Math.min(1,Math.max(0,(d-6)/6));return p.y+(y-p.y)*t*t*(3-2*t);}
    }
    return y;
}
export function grade(x,z,a){
    const dx=Math.sin(a),dz=-Math.cos(a);
    return (elevation(x+dx,z+dz)-elevation(x-dx,z-dz))*.5;
}

export const board="duel-d5f6b2e1b5b3020e4ea95a3e40ecc6c0";

export function paintValley(ctx,random) {
    ctx.fillStyle='#799450';ctx.fillRect(-size/2,-size/2,size,size);
    ctx.fillStyle='#536941';ctx.fillRect(-115,-115,86,147);
    for(let row=0;row<5;row++) {
        const z=-109+row*45;
        ctx.fillStyle=['#a7984d','#617a3e','#859343'][row%3];
        ctx.fillRect(1,z,111,41);
        ctx.strokeStyle=row%3?'#3f582b8c':'#826f4290';ctx.lineWidth=.48;
        for(let x=2;x<111;x+=2){ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(x,z+41);ctx.stroke();}
    }
    for(let i=0;i<1700;i++) {
        const x=random()*68-96,z=random()*63+32;
        ctx.fillStyle=i%3?'#e8d68b':'#e7dac9';ctx.fillRect(x,z,.22,.2);
    }
}
export function paintRiver(ctx) {
    ctx.beginPath();
    for(let z=-240;z<=240;z++) z===-240?ctx.moveTo(riverX(z),z):ctx.lineTo(riverX(z),z);
    for(const [width,color] of [[8.4,'#887e5b'],[6.8,'#4d8891'],[3.5,'#477c87']]) {
        ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
    }
    ctx.fillStyle='#88b3a5';ctx.fillRect(-33.2,50,6.4,8);
    ctx.fillStyle='#cbc298';
    for(let i=0;i<26;i++)ctx.fillRect(-33+(i*1.43)%6,50+(i*1.77)%8,.35,.17);
}
