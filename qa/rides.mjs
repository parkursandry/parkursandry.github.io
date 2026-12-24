import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generate,readLayout,railPose,rivals,feedback} from '../riding.mjs';
import * as valley from '../cross-country.mjs';
import {trailGates,trailPath,meadowLoop,makeWoodland,hitsTrunk} from '../woodland.mjs';
const src=readFileSync(new URL('../game.mjs',import.meta.url),'utf8');
const core=src.slice(src.indexOf('function seeded('),src.indexOf('function sign('))+src.slice(src.indexOf('const horses ='),src.indexOf('function approachGate'));
const {Ride,horses,specs,heights}=Function('valley','trailGates','trailPath','meadowLoop','makeWoodland','hitsTrunk',core+';return {Ride,horses,specs,heights}')(valley,trailGates,trailPath,meadowLoop,makeWoodland,hitsTrunk);
assert.equal(horses.length,10);
let count=0;
for(const horse of horses)for(let k=0;k<12;k++){
    const r=new Ride(horse,k%3,{height:heights[k%9],layout:k%8,realistic:k%2===0,official:true});
    r.changeGait(1);
    for(let i=0;i<720;i++){
        if(i===200||i===400)r.changeGait(1);
        if(i===510)r.jump();
        r.step(1/120,i>400?(k-6)*.075:0);
        assert.ok([r.x,r.z,r.speed,r.a,r.y].every(Number.isFinite));
    }
    assert.ok(r.elapsed>0);
    const results=rivals(r.course,70,0);
    assert.equal(results.length,6);
    assert.ok(results.every(row=>Number.isFinite(row.time+row.points)));
    count++;
}
for(let i=0;i<100;i++){
    const layout=generate();
    assert.deepEqual(readLayout(JSON.stringify(layout),Object.keys(specs),heights),layout);
    assert.throws(()=>readLayout('[{"kind":"bad"}]',Object.keys(specs),heights));
    const fall=railPose(.6+i/100,.12,1.15);
    assert.ok(Math.abs(fall.y-.075)<.001);
}
assert.equal(feedback([]),'');
console.log(count,'simulations + 100 layout and rail checks OK');
for(const [height,limit] of [[120,3],[130,2]]){
 const r=new Ride(horses[0],0,{height,official:true,layout:0});
 r.stage='riding';r.startedGate=true;
 for(let n=1;n<=limit;n++){
   r.refuse(r.next,'test');
   if(n<limit){assert.equal(r.penalties,n===1?4:12);assert.equal(r.over,false)}
   else assert.equal(r.stage,'eliminated');
 }
}
console.log('Refusal thresholds OK');
const {pacer,standings}=await import('../series.mjs');
const seriesCourse=new Ride(horses[0],0,{height:60,official:true,layout:0}).course;
const pace=pacer([seriesCourse.start,...seriesCourse.obstacles,seriesCourse.finish],seriesCourse,60);
for(let t=0;t<=60;t+=.1)assert.ok(pace(t).every(Number.isFinite));
const totals=standings(Array.from({length:9},()=>({rows:rivals(seriesCourse,10,0)})));
assert.equal(totals[0].points,108);
console.log('Pacer and standings OK');
const {eventCard}=await import('../series.mjs');
const records=new Map(),elements=new Map();let issued=0,entry;
globalThis.localStorage={getItem:k=>records.get(k),setItem:(k,v)=>records.set(k,v)};
globalThis.document={
 getElementById(id){if(!elements.has(id))elements.set(id,{replaceChildren(){}});return elements.get(id)},
 createElement:()=>({})
};
globalThis.window={dispatchEvent:e=>{if(e.type==='parkur:round')issued++}};
const card=eventCard({owner:()=>null,locked:()=>false,launch:event=>{entry=event}});
for(let i=0;i<9;i++){
 elements.get('season-start').onclick();
 assert.equal(entry.idx,i);
 for(let j=0;j<2;j++)card.finish(entry,rivals(seriesCourse,10,0),'Luna');
 assert.equal(issued,i+1);
}
assert.ok(elements.get('season-cups').textContent.includes('miejsce 1'));
elements.get('season-start').onclick();
assert.ok(elements.get('season-label').textContent.includes('Sezon 2'));
console.log('Nine rounds, archive, next season, no duplicate awards OK');
for(const horse of horses){
    const test=new Ride(horse,-1);
    for(const by of [1,1,1,-1,-1,-1]){
        const before=test.gait;
        test.changeGait(by);
        assert.equal(test.gait,before+by);
        for(let i=0;i<150;i++)test.step(1/120,0);
        assert.ok(Number.isFinite(test.rhythm));
    }
    assert.equal(test.speed,0);
    const {x,z}=test;
    test.changeGait(-1);
    assert.ok(test.backRemaining>0);
    for(let i=0;i<90;i++)test.step(1/120,0);
    assert.ok(Math.hypot(x-test.x,z-test.z)>.1);
    test.changeGait(-1);
    assert.equal(test.backRemaining,0);
    assert.equal(test.speed,0);
}
console.log('10 transitions, halts and reverse sequences OK');
import {advance} from '../stud.mjs';
const medal={counts:Array(8).fill(0),metres:0};
const attempt={seconds:50,metres:501,clean:2,transitions:3,woodland:true};
advance(medal,attempt);
assert.deepEqual(medal.counts,[0,3,2,500,0,0,0,0]);
advance(medal,{...attempt,woodland:false,valley:true,metres:810});
assert.deepEqual(medal.counts,[0,6,4,500,800,0,0,0]);
const official={...attempt,woodland:false,competition:true,penalties:0,height:120};
advance(medal,official);
assert.deepEqual(medal.counts.slice(-3),[0,0,0]);
advance(medal,{...official,finished:true,penalties:4});
assert.deepEqual(medal.counts.slice(-3),[1,0,0]);
advance(medal,{...official,finished:true,height:90});
assert.deepEqual(medal.counts.slice(-3),[1,1,0]);
advance(medal,{...official,finished:true});
assert.deepEqual(medal.counts,[0,6,5,500,800,1,1,1]);
console.log('Badge thresholds and unfinished competition OK');
