// Cost, tonnes and continuous reactor draw at each mount.
export const hardware=[
 ['Emiter osłon',3,4,1,'shield',18,'pkt osłony'],
 ['Kondensator',3,3,1,'regen',.8,'osłony/s'],
 ['Pancerz ciężki',3,8,0,'hull',26,'HP kadłuba'],
 ['Płyta ablacyjna',4,5,0,'resist',5,'% redukcji strat'],
 ['Dysza sterująca',3,4,1,'dodge',4,'% uniku'],
 ['Radiator',2,3,0,'cool',2,'°C/s chłodzenia'],
 ['Mikroreaktor',4,6,-2,'power',2,'mocy'],
 ['Radar daleki',2,2,1,'accuracy',4,'% celności'],
 ['Wzmacniacz dział',4,4,1,'damage',9,'% siły dział'],
 ['Podajnik rakiet',3,3,0,'ammo',2,'rakiety po walce'],
 ['Dron serwisowy',4,4,1,'mend',1.8,'HP modułu/s'],
 ['Kontener odzysku',2,4,0,'loot',10,'kr po walce'],
 ['Projektor maskujący',4,3,1,'cloak',2,'s maskowania'],
 ['Kapsuła medyczna',3,4,1,'heal',.6,'HP załogi/s'],
 ['Panel słoneczny',3,2,-1,'power',1,'mocy'],
 ['Lanca pulsacyjna',5,5,2,'beam',8,'obrażeń co 5 s']
].map(([name,cost,mass,draw,key,value,unit])=>({name,cost,mass,draw,key,value,unit}))
export const empty=()=>Array(10).fill(null)
export function validRack(r){
 return r===undefined||Array.isArray(r)&&r.length===10&&r.every(x=>x===null||x&&Number.isInteger(x.id)&&x.id>=0&&x.id<hardware.length&&Number.isInteger(x.rank)&&x.rank>=1&&x.rank<=3)
}
export function part(x){
 let p=hardware[x.id],n=x.rank-1
 return {...p,value:Math.round(p.value*(1+.5*n)*100)/100,cost:p.cost+[0,2,5][n],mass:p.mass+n,draw:p.draw<0?-Math.floor(-p.draw*(1+n*.5)):p.draw+(n==2&&p.draw?1:0)}
}
export function rackStats(r=empty()){
 let h={cost:0,mass:0,draw:0,shield:0,regen:0,hull:0,resist:0,dodge:0,cool:0,power:0,accuracy:0,damage:0,ammo:0,mend:0,loot:0,cloak:0,heal:0,beam:0,pairs:0}
 for(let [i,x] of r.entries())if(x){
 let p=part(x);h.mass+=p.mass;h.draw+=p.draw;h.cost+=p.cost;h[p.key]+=p.value
 if(i<5&&r[i+5]?.id===x.id)h.pairs++
 }
 h.cool+=h.pairs*.5
 h.resist=Math.min(35,h.resist);h.dodge=Math.min(20,h.dodge);h.accuracy=Math.min(25,h.accuracy)
 h.ammo=Math.floor(h.ammo);h.beam=Math.round(h.beam)
 return h
}
export function tickHardware(s,dt){
 let h=s.fit.ext
 if(h.mend){let a=s.systems.find(a=>a.hp<100&&!a.fire);if(a)a.hp=Math.min(100,a.hp+h.mend*dt)}
 if(h.heal)for(let c of s.team)if(c.hp>0)c.hp=Math.min(100,c.hp+h.heal*dt)
 if(h.beam&&s.enemy&&s.systems[3].hp&&s.systems[3].on&&s.systems[0].hp>10){
 s.lanceCD=Math.max(0,(s.lanceCD??2)-dt)
 if(s.lanceCD<=0&&s.heat<=90){s.lanceCD=5;s.lanceAt=s.time;s.heat+=10;let e=s.enemy,block=Math.min(e.shield,h.beam);e.shield-=block;e.hp-=h.beam-block}
 }
}
