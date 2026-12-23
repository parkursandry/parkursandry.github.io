import {start,step,battle} from './sim.ts'
import {install} from './shipyard.ts'
export function trial(b,run){
 let won=0,secs=0,hp=0,stalled=0
 for(let seed=1;seed<=12;seed++){
  let s=start(b.ship,0,2,seed*739)
  s.sector=8;s.yardBudget=run?.yardBudget??24;s.money=99999;s.stock[2]=9999
  if(run){s.weapon=run.weapon;s.level=run.level.slice();s.hull+=10*s.level[0];s.team=structuredClone(run.team);s.fleet=structuredClone(run.fleet);s.formation=run.formation}
  if(!install(s,b))return null
  battle(s)
  for(let n=0;n<900&&s.enemy&&!s.end;n++){
   if(s.choice==='peace')s.choice=''
   step(s,.1)
  }
  if(!s.enemy&&!s.end)won++
  if(s.enemy&&!s.end)stalled++
  secs+=s.time;hp+=Math.max(0,s.hull)
 }
 return {won,seconds:Math.round(secs/12),hp:Math.round(hp/12),stalled}
}
