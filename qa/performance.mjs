import assert from 'node:assert/strict';
import {FrameMeter,nextRatio} from '../performance.mjs';
let counter=0;
for(const [ms,want] of [[16.6666667,60],[33.3333333,30],[100,10],[200,5],[500,2]]){
 const meter=new FrameMeter(1000);let r;
 for(let i=0;i<1000&&!r;i++)r=meter.push(ms);
 assert.ok(Math.abs(r.fps-want)<.001);assert.equal(r.p95Ms,ms);counter++;
}
const tester=new FrameMeter(1000);for(let i=0;i<19;i++)tester.push(20);
const r=tester.push(800);
assert.ok(r.fps<18&&r.maxMs===800);
assert.ok(nextRatio(1,2,{fps:5,p95Ms:200})<1);
assert.ok(nextRatio(1,2,{fps:60,p95Ms:17})>1);
assert.equal(nextRatio(.65,2,{fps:5,p95Ms:200}),.65);
assert.equal(nextRatio(1,1,{fps:60,p95Ms:17}),1);
assert.equal(nextRatio(1,2,{fps:35,p95Ms:33}),1);
console.log(counter,'known frame-rate windows, slow/stall events and adaptive resolution checks OK');
