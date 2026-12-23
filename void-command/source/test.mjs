import {start,step,travel,path,idx} from './sim.ts'
import assert from 'node:assert/strict'
let stats=[0,0,0,0,0],stalls=0
for(let i=0;i<1000;i++){
 let s=start(i%12,3,i%5,i+1)
 for(let j=0;j<2400&&!s.end;j++){
 if(s.choice==='peace')s.choice=''
 step(s,.1)
 }
 if(!s.end)stalls++
 if(s.hull>0&&s.end)stats[s.d]++
 assert(Number.isFinite(s.hull))
}
console.log({stats,stalls});assert(!stalls)
let s=start()
for(let i=0;i<17;i++)for(let j=0;j<17;j++)assert.equal(path(s,i,j).at(-1),j)
for(let i=0;i<20;i++){s.stock[0]=100;travel(s,i*16+15);assert.equal(idx(s),i*16+15);s.enemy=null;s.choice='';if(i<19){travel(s,i*16+16);s.choice=""}}
for(let m=0;m<8;m++)for(let ship=0;ship<12;ship++){
 let a=start(ship,m,1,132),b=JSON.parse(JSON.stringify(a))
 for(let i=0;i<200;i++){step(a,.05);step(b,.05)}
 assert.deepEqual(a,b);assert.equal(a.galaxy.length,320)
}
let z=start();z.systems[1].fire=1;z.systems[1].vent=true;z.systems[1].hp=50
for(let i=0;i<60;i++)step(z,.05)
assert.equal(z.systems[1].fire,0)
z.systems[1].vent=false
for(let i=0;i<400;i++)step(z,.05)
assert.equal(z.systems[1].hp,100)
console.log('96 round trips, crew, damage, routes OK')
import {base,presets,preview,install,retrofit,validBuild} from './shipyard.ts'
import {chapter,trade} from './campaign.ts'
for(let ship=0;ship<12;ship++)for(let i=0;i<4;i++){
 let b=presets(ship,i),r=start(ship),p=preview(b)
 assert.deepEqual(p.errors,[],ship+' / '+i)
 assert(install(r,b,true));assert.equal(r.fit.price,p.price)
 let copy=JSON.parse(JSON.stringify(r));retrofit(copy);assert.deepEqual(copy,r)
}
let old=start();delete old.build;delete old.fit;delete old.turrets;delete old.yardBudget;retrofit(old);assert.equal(old.yardBudget,24)
let b=base();b.parts.fill(3);b.levels.fill(3);let backup=structuredClone(old);assert(!install(old,b));assert.deepEqual(old,backup)
b=base();b.layout[0]=1;assert(!validBuild(b))
b=presets(0,1);let a=start(0,3);assert(install(a,b,true));step(a,.01);assert(a.turrets.length===2)
for(let i=0;i<50;i++)step(a,.05)
assert(a.turrets.every(x=>x.at>0))
for(let i=0;i<10;i++)for(let k=0;k<2;k++){let s=start();s.choice='chapter';s.sector=1+i*2;chapter(s,k);let snap=JSON.stringify(s);chapter(s,k);assert.equal(JSON.stringify(s),snap);assert(!s.choice)}
for(let i=0;i<7;i++){let s=start();trade(s,i,1);trade(s,i,-1);assert(s.money<=120)}
console.log('48 builds, migration, atomic refit, turrets, 20 decisions and trade OK')
import {trial} from './trials.ts'
let ref=presets(0,1),before=JSON.stringify(ref);assert.deepEqual(trial(ref,null),trial(ref,null));assert.equal(JSON.stringify(ref),before)
console.log('Ship simulator deterministic, no modifications')
import {patchMount,toolsState} from './mounting.ts'
import {hardware,validRack,rackStats} from './hardware.ts'
import {cap,hit} from './sim.ts'
let hullTests=0
for(let ship=0;ship<12;ship++)for(let id=0;id<hardware.length;id++)for(let rank=1;rank<=3;rank++){
 let b=base(ship);b.rack[0]={id,rank};b.levels[0]=2
 let run=start(ship);assert(install(run,b,true));assert(Number.isFinite(run.fit.ext.draw));assert(energy(run)>=0)
 let copy=JSON.parse(JSON.stringify(run));retrofit(copy);assert.deepEqual(run,copy)
 hullTests++
}
function energy(s){return preview(s.build,s).free}
let aurora=start(),build=base(),ui=toolsState();ui.mirror=true
patchMount(build,ui,'equip',0);assert(install(aurora,build,true));assert.equal(cap(aurora),76)
patchMount(build,ui,'rank',3);assert.equal(preview(build).free,-1);assert(!install(aurora,build));assert.equal(aurora.shield,76)
ui.slot=2;patchMount(build,ui,'equip',6);assert(install(aurora,build));assert.equal(cap(aurora),112);assert.equal(aurora.fit.ext.pairs,2)
patchMount(build,ui,'relocate',4);assert.equal(build.rack[4].id,6);assert.equal(build.rack[2],null)
patchMount(build,ui,'removeAll');assert.equal(rackStats(build.rack).cost,0)
assert(!validRack([{id:88,rank:9}]))
delete aurora.build.rack;retrofit(aurora);assert.equal(aurora.build.rack.length,10)
let plated=start();build.rack[1]={id:3,rank:3};assert(install(plated,build));hit(plated,0,10);assert.equal(plated.hull,111)
console.log(hullTests,'mount and save combinations, paired shields, rejection, movement and armor OK')
import {pattern,edit,frameStats,sortie} from './frame.ts'
import {battle} from './sim.ts'
for(let i=0;i<12;i++)for(let j=1;j<=3;j++){
 let b=base(i);b.frame=pattern(j)
 assert.deepEqual(preview(b).errors,[])
 let s=start(i);assert(install(s,b,true))
 let copy=JSON.parse(JSON.stringify(s));retrofit(copy)
 assert.deepEqual(copy.fit,s.fit);assert(copy.outside);battle(copy)
 for(let t=0;t<1000&&copy.enemy&&!copy.end;t++){if(copy.choice==='peace')copy.choice='';step(copy,.1)}
 assert(!copy.enemy||copy.end)
}
for(let wing of [0,1,2]){
 let s=start(),b=base();b.frame=pattern(2);b.wing=wing;assert(install(s,b,true));battle(s)
 s.shield=0;s.systems[13].on=false;sortie(s,3);assert.equal(s.enemy.wingAt,undefined)
 s.systems[13].on=true;sortie(s,3)
 if(wing===2)assert(s.shield>0)
 else if(wing===1)assert(s.enemy.shield<18)
 else assert(s.enemy.hp<s.enemy.max)
}
{
 let b=base();b.frame=pattern(0);assert(preview(b).errors.length)
 edit(b.frame,27,2,true);assert.equal(b.frame[49],2)
 edit(b.frame,38,1,true);assert.equal(b.frame[38],9)
 b.frame=pattern(2);b.frame[230]=1;assert(frameStats(b.frame).bad.includes(230))
 b.frame[230]=0;b.frame[11]=1;assert(frameStats(b.frame).bad.includes(12))
 b.frame[0]=10;assert(!validBuild(b))
}
console.log("36 custom hulls, flights, saves, 3 squadron orders and invalid frame checks OK")
