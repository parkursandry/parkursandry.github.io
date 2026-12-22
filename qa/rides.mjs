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
