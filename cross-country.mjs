// Simplified geometry of OSM way 222285916, scaled to one third.
// © OpenStreetMap contributors, ODbL 1.0. Terrain features are game design.
export const route = [[0,0],[2,3],[24,19],[26,22],[26,24],[13,51],[-7,93],[-8,95],[27,124],[49,124],[69,143],[97,112],[118,90],[122,89],[133,97],[137,99]].map(([x,z])=>[x-66,z-70]);
export const clearPath = [[-70,-76], ...route];
export const stops = [route[2],route[5],[-65,9],route[7],route[8],route[9],route[10],[24,50],route[12],route.at(-1)];
export const stopNames = ['Leśny dukt','Najazd na pień','Przeskocz pień','Skraj lasu','Łąka przed brodem','Przejedź przez bród','Miedza między polami','Przeskocz rów','Polna droga','Meta'];
export const riverX = z => -30 + 2*Math.sin((z-54)*0.055);
export const inRiver = (x,z) => Math.abs(x-riverX(z)) < 3.4;
export const atFord = z => Math.abs(z-54) <= 4;
export const size = 480;
export const limits = {x:220,z:220};

export function paintValley(ctx,random) {
    ctx.fillStyle='#799450';ctx.fillRect(-size/2,-size/2,size,size);
    ctx.fillStyle='#536941';ctx.fillRect(-115,-115,86,147);
    for(let row=0;row<5;row++) {
        const z=-109+row*45;
        ctx.fillStyle=['#b8a057','#9d854f','#b99f62'][row%3];
        ctx.fillRect(1,z,111,41);
        ctx.strokeStyle='#826f4290';ctx.lineWidth=.2;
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
