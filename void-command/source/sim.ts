import {world,zone} from './campaign.ts'
import {retrofit,tickFit} from './shipyard.ts'
import {rooms,ships,places,roles,gun,groups,sectors,tactics} from './data.ts'
export const arr=(n,f)=>Array.from({length:n},(_,i)=>f(i))
export const clamp=(n,m=100)=>Math.min(m,Math.max(0,n))
export const rand=s=>((s.r=Math.imul(s.r,1664525)+1013904223>>>0)/4294967296)
export const pick=(s,n)=>Math.floor(rand(s)*n)
export function crew(i){
 let home=[6,1,0,5,2,9,10,3,8][i]
 return {name:['Ada','Leon','Yuri','Lina','Kai','Ida','Tao','Ewa','Zen'][i],i,home,pos:home,to:home,hp:100,morale:80,xp:0,walk:0,auto:true}
}
export function start(ship=0,mode=0,d=1,seed=1,layout=null){
 let s:any={v:1,r:seed,seed,ship,mode,d,sector:0,node:0,time:0,travel:0,route:['Helios 01'],log:[],events:[],level:arr(10,()=>0),rep:arr(8,()=>0),money:120+(ship==4?180:0)+(mode==5?240:0),stock:[16+(ship==5?8:0),10+(ship==6?20:0),6,0,20,ship==11?10:2,0],layout:layout||arr(17,i=>(i+ship*3)%17),team:arr(4,crew),fleet:arr((ship==8?1:0)+(mode==6?2:0),i=>escort(i)),rescued:0,frags:0,signals:0,hull:ship==1?180:120,shield:ship==10?80:40,weapon:[0,5,2,1,0,6,3,0,7,1,5,9][ship],owned:[0,3],heat:0,cd:0,auto:true,cloak:0,cool:0,enemy:null,visited:{0:true},owners:arr(320,()=>0),systems:arr(17,i=>({hp:100,air:100,fire:0,on:![8,10,11,15,16].includes(i),vent:false,inv:0})),end:'',message:'',quest:null,range:0}
 retrofit(s);if(ship===8)s.systems[8].on=true;s.owned=[...new Set([...s.owned,s.weapon])]
 s.galaxy=arr(320,i=>{s.owners[i]=pick(s,8);return {type:i%16===0?0:i%16===15?3:pick(s,12),x:65+(i%16%4)*156+pick(s,48),y:45+Math.floor(i%16/4)*87+pick(s,32),price:[8,5,9,18,4,28,58].map(v=>Math.round(v*(.6+rand(s))))}})
 log(s,'Wyprawa rozpoczęta • '+ships[ship])
 if([2,3,4,7].includes(mode))battle(s)
 return s
}
export function escort(i){return {name:ships[i%12],captain:['Noa','Sol','Mika','Dan','Rio'][i%5],hp:60,order:0}}
export const idx=s=>s.sector*16+s.node
export const on=(s,i)=>s.systems[i].on&&s.systems[i].hp>0
export const maxHull=s=>120+60*(s.ship==1?1:0)+10*s.level[0]+s.fit.hull
export const cap=s=>40+(s.ship==10?40:0)+s.fit.shield
export const energy=s=>12+(s.ship===0?2:0)+s.level[2]+s.fit.surplus-Math.ceil((100-s.systems[0].hp)/20)-s.systems.filter((a,i)=>i&&a.on).length
export function log(s,t){s.message=t;s.log.unshift(t);s.log.length=Math.min(100,s.log.length)}
export function battle(s,boss=false){
 let p=1+.27*s.d+.045*s.sector+(s.mode==2||s.mode==4?.1:.052)*s.frags
 let hp=Math.round((boss?135:62)*p)
 s.enemy={name:boss?'Strażnik szczeliny':['Widmo','Harpiа','Korsarz','Hydra','Kraken','Cerber','Osa'][pick(s,7)],boss,hp,max:hp,shield:18*p,sys:[100,100,100,100],target:0,ai:pick(s,7),cd:s.mode==7?10:4,rate:Math.max(2.4,4.6-.48*s.d),damage:(8+pick(s,6))*p*(s.mode==7?.45:1),age:0,jam:0,board:0,offer:false}
 s.range=pick(s,4)+1;s.cd=1;log(s,'Kontakt • '+s.enemy.name+' / '+tactics[s.enemy.ai])
}
export function hit(s,i,damage){
 let a=s.systems[i];s.hull=clamp(s.hull-damage*(1-s.fit.ext.resist/100)*(s.d==0?.74:1)*(s.build.parts[0]==2?.9:1),maxHull(s));a.hp=clamp(a.hp-damage*2.7*(s.build.plates.includes(i)?.45:1)*(s.build.parts[3]==3?.65:1))
 if(rand(s)<.24)a.fire=1
 while(energy(s)<0){let j=s.systems.map(x=>x.on).lastIndexOf(true);if(j<1)break;s.systems[j].on=false;log(s,'Spadek mocy • wyłączono '+rooms[j])}
}
export function fire(s){
 let e=s.enemy,w=s.weapon,[d,t,h,a,b,c]=gun[w]
 if(s.build.parts[2]==3)h*=.85; if(!e||s.cd>0||s.heat+h>100||!on(s,3)||s.stock[1]<a||a&&!on(s,12)||(w==7&&!on(s,8)))return false
 s.stock[1]-=a;s.heat+=h;s.cd=t*(on(s,6)?1-.06*s.build.levels[6]:1)*(a&&on(s,11)?1-.07*s.build.levels[11]:1)*(s.ship==3?.78:1)*(on(s,11)&&a?.68:1)*(station(s,3)?.85:1)
 s.shot=s.time
 if(rand(s)>c+(on(s,7)?.05+s.fit.accuracy:0)-(e.sys[2]?s.range*.025:0)){log(s,'Chybiony strzał');return true}
 d*=s.fit.damage;d*=1+s.level[3]*.1+(s.ship==9&&w<3?.25:0)+(w==7?s.level[8]*.15+s.build.levels[8]*.15:0)
 if(w==2&&e.shield)d*=2;if(w==6)e.jam=2.2
 let x=Math.min(e.shield,d*(1-b));e.shield-=x;d-=x;e.hp-=d;e.sys[e.target]=clamp(e.sys[e.target]-d*4)
 if(e.sys[1]<=0)e.shield=0
 return true
}
function station(s,i){return s.team.some(c=>c.pos==i&&c.hp>0)}
export function finish(s,t){s.end=t;log(s,t)}
export function win(s,capture=false){
 let e=s.enemy
 if(!e)return
 if(capture&&s.fleet.length<5)s.fleet.push(escort(s.frags+2))
 s.explosion=s.time;s.frags++;s.enemy=null;s.money+=48+s.fit.ext.loot+5*s.level[9];s.stock[5]+=2;s.stock[0]+=2;s.stock[1]+=s.build.levels[12]+s.fit.ext.ammo;s.stock[2]+=s.build.parts[6]==3?4:2;if(!e.boss)s.rep[s.owners[idx(s)]]-=1;if(s.rep[s.owners[idx(s)]]<0)s.pacts[s.owners[idx(s)]]=0;if(s.rep[s.owners[idx(s)]]<=-3)s.bounty=(s.bounty||0)+15
 s.team.forEach(c=>{if(c.hp>0)c.xp=clamp(c.xp+9);c.to=c.home;c.morale=clamp(c.morale+5)})
 s.systems.forEach(a=>a.inv=0);log(s,'Sektor zabezpieczony • odzyskano zapasy')
 if(s.mode==3)finish(s,'Zwycięstwo w bitwie')
 else if(s.mode==7)finish(s,'Szkolenie ukończone')
 else if(s.mode==4&&s.frags>=5)finish(s,'Wyzwanie dnia ukończone')
 else if(e.boss&&s.sector==19)s.choice='final'
 else if(s.mode==2||s.mode==4)s.choice='wave'
}
export function path(s,from,to){
 let q=[[from]],seen=new Set<number>();let cost=a=>a.reduce((n,j)=>n+1+(s.systems[j].air<15?18:0)+(s.systems[j].fire?5:0),0)
 while(q.length){q.sort((a,b)=>cost(a)-cost(b));let a=q.shift();if(seen.has(a.at(-1)))continue;seen.add(a.at(-1));let i=s.layout.indexOf(a.at(-1));if(a.at(-1)==to)return a
 for(let k of [i-1,i+1,i+6,i-6]){let j=s.layout[k];if(j==null||seen.has(j)||Math.abs(i%6-k%6)>1)continue;q.push([...a,j])}}
 return [from]
}
export function step(s,dt){
 if(s.end||s.choice)return
 s.time+=dt;tickFit(s,dt);let levels=s.build.levels;s.cd=Math.max(0,s.cd-dt);s.heat=clamp(s.heat-dt*(5+s.level[4]+s.fit.cool));s.cool-=dt;s.cloak-=dt
 if(on(s,2))s.shield=clamp(s.shield+dt*(1.55+s.fit.regen+.45*s.level[1]+(station(s,2)?.5:0)),cap(s))
 if(on(s,14)&&!s.enemy)for(let c of s.team)c.morale=clamp(c.morale+dt*(.3+levels[14]*.5))
 if(s.ship==7)s.hull=clamp(s.hull+.18*dt,maxHull(s))
 s.systems.forEach((a,i)=>{
 a.air=clamp(a.air+dt*(a.vent&&on(s,9)?-40-levels[9]*15:(on(s,4)?6+2*levels[4]:-3)-(a.fire?9:0)-(a.hp<=0?10:0)))
 if(a.inv>0){if(a.air<10)a.inv=clamp(a.inv-dt*9);a.hp=clamp(a.hp-3*dt);s.hull-=.28*dt}
 if(a.fire){if(a.air<10)a.fire=0;else{a.hp=clamp(a.hp-3*dt);s.hull-=.38*dt;if(rand(s)<dt*.018){let k=s.layout.indexOf(i),adj=[k-6,k+6,k-1,k+1].filter(n=>n>=0&&n<17&&Math.abs(n%6-k%6)<=1);let j=s.layout[adj[pick(s,adj.length)]];if(j!=null&&s.systems[j].air>15)s.systems[j].fire=1}}}
 })
 for(let c of s.team){
 if(c.hp<=0||s.enemy?.board>0&&s.enemy.squad===s.team.indexOf(c))continue
 let a=s.systems[c.pos]
 c.hp=clamp(c.hp+dt*((c.track==2?.75*c.rank:0)+(c.pos==5&&on(s,5)?10+s.level[7]+4*levels[5]+(s.fit.pair[2]?5:0):0)-(a.air<15?10:0)-a.fire*2-(a.inv>0?4:0)))
 if(c.hp<=0){log(s,'Utrata członka załogi • '+c.name);continue}
 if(c.auto&&c.walk<=0){
 let target=s.systems.findIndex((b,j)=>(b.fire||b.inv>0||b.hp<99)&&!b.vent&&!s.team.some(k=>k!==c&&k.hp&&k.to==j))
 if(c.hp<30&&on(s,5))c.to=5
 else if(!a.fire&&!a.inv&&a.hp>=99&&!(c.pos==5&&c.hp<90))c.to=target>=0?target:c.home
 }
 if(c.to!=c.pos){if(!c.walk)c.next=path(s,c.pos,c.to)[1]??c.to;c.walk+=dt;if(c.walk>=.56){c.pos=c.next;c.walk=0}continue}
 c.walk=0;let skill=(1+c.xp/150+(c.track==0?.32*c.rank:0))*(c.morale*.005+.6)
 if(a.inv>0)a.inv=clamp(a.inv-dt*(c.i==5?32:13)*(1+(c.track==1?.5*c.rank:0))*skill)
 else if(a.fire){a.fire=clamp(a.fire-dt*.42,1)}
 else if(a.hp<100)a.hp=clamp(a.hp+dt*(c.i==2||c.i==4?10:5)*(1+s.level[5]*.15)*skill)
 else continue
 c.xp=clamp(c.xp+dt)
 }
 let e=s.enemy
 if(e){
 e.age+=dt
 if(e.age>90&&!e.overload){e.overload=true;log(s,'Burza radiacyjna • obie osłony wygasają')}
 if(e.overload){e.shield=0;s.shield=0;e.hp-=dt*1.8;s.hull-=dt*1.8}
 e.jam-=dt;e.cd-=dt
 if(s.auto&&!fire(s)&&gun[s.weapon][3]>s.stock[1])s.weapon=0
 for(let f of s.fleet)if(f.hp>0&&on(s,13)){if(f.order==0)e.hp-=dt*s.fit.escort*(1.5+s.level[8]*.3+.5*(f.rank||0))*(s.formation==1?1.35:1);if(f.order==1)s.shield=clamp(s.shield+dt*(1.6+.5*(f.rank||0))*(s.formation==2?1.35:1),cap(s));if(f.order==2)f.hp=clamp(f.hp+dt*(2+(f.rank||0)),60)}
 if(e.board>0){e.hp-=(3+2*levels[15])*dt;e.board-=dt
 if(e.squad!=null){let c=s.team[e.squad];if(c.hp>0){c.hp=clamp(c.hp-dt*1.8);e.sys[e.target]=clamp(e.sys[e.target]-dt*(6+(c.rank||0)*2));c.xp=clamp(c.xp+dt)}else e.board=0}
 if(e.board<=0){e.squad=null;log(s,'Abordaż zakończony')}}
 if(e.intent==null){
 let priorities=[[3,0,1],[2,11,3],[0,2,3,7],[12,9,4],[1,6,2],[0,3,4],[13,8,2]][e.ai]
 let smart=priorities.filter(i=>on(s,i)).sort((a,b)=>s.systems[a].hp-s.systems[b].hp)
 e.intent=smart.length&&rand(s)<.75?smart[0]:pick(s,17)
 if(e.ai==2&&s.shield>10)e.intent=2
 if(e.ai==6&&s.fleet.length)e.intent=13
 }
 if(e.ai===1&&e.hp<e.max*.5&&e.sys[1]>0)e.shield=Math.min(45,e.shield+dt*.7)
 if(e.ai===3&&e.age>22&&!e.raid){e.raid=true;s.systems[9].inv=40;log(s,'Piraci w śluzie')}
 if(e.boss&&e.hp<e.max*.5&&!e.phase){e.phase=2;e.shield+=25;e.rate*=.8;log(s,'Strażnik przełącza zasilanie na działa')}
 if(e.sys[1]>0&&!e.overload)e.shield=Math.min(45,e.shield+dt*(e.ai==1?1.5:.65))
 let j=e.sys.indexOf(Math.min(...e.sys));e.sys[j]=clamp(e.sys[j]+dt*(e.ai==1?5:2))
 if(!e.boss&&e.hp<e.max*.22&&e.ai==4&&!e.offer){e.offer=true;s.choice='peace'}
 if(e.cd<=0&&e.jam<=0&&e.sys[0]>0){
 e.cd=e.rate*(e.sys[0]<50?1.8:1)*(e.ai==0?.83:1)
 let i=e.intent??pick(s,17);e.intent=null;s.incoming=s.time;s.impact=i
 if(s.cloak<=0&&rand(s)>(on(s,1)?.09+s.fit.dodge+s.level[6]*.025+(station(s,1)?.06:0):0)){
 let d=e.damage*(.8+rand(s)*.5)*(e.ai==5&&e.hp<e.max/2?1.6:1)*(e.ai==6?1.12:1)
 let x=Math.min(d,s.shield);s.shield-=x;d-=x
 if(d>0){hit(s,i,d);log(s,'Trafienie • '+rooms[i]);if(s.fleet.length)s.fleet[pick(s,s.fleet.length)].hp-=d}
 if(e.ai==3&&rand(s)<.35)s.systems[i].inv=45
 }else log(s,'Unik')
 }
 if(e.hp<=0){s.choice='';win(s)}
 }
 if(s.hull<=0||!s.team.some(c=>c.hp>0)){s.choice='';finish(s,'Utracono statek')}
}
export function fuel(s,n){let f=idx(s);return s.build.parts[1]==2&&s.travel%3==2?0:Math.floor(n/16)!=s.sector?1:Math.ceil((Math.abs(n%4-f%4)+Math.abs(Math.floor(n/4)-Math.floor(f/4)))/2)}
export function travel(s,n){
 if(s.enemy||s.choice||s.end||n<0||n>319||!on(s,1)||!on(s,6))return
 let from=idx(s),dist=Math.abs(n%4-from%4)+Math.abs(Math.floor(n/4)-Math.floor(from/4))
 if(n===from||Math.floor(n/16)!=s.sector&&!(n==from+1&&s.node==15))return
 let cost=fuel(s,n)
 if(s.stock[0]<cost){log(s,'Brak paliwa • wezwij dostawę w porcie');return}
 s.stock[0]-=cost;s.node=n%16;s.sector=Math.floor(n/16);s.warp=s.time;s.travel++;if(s.quest&&s.quest.n/16<s.sector)s.quest=null;s.route.push(sectors[s.sector]+' '+(s.node+1))
 let food=Math.ceil((s.rescued+s.team.length)/(s.build.parts[6]==2?16:8))
 if(s.stock[4]<food){s.team.forEach(c=>c.morale=clamp(c.morale-12));s.hull-=4}
 s.stock[4]=Math.max(0,s.stock[4]-food)
 if(on(s,10)&&!s.visited[n])s.stock[5]+=1+s.fit.study
 world(s);if(zone(s)==0)s.shield=Math.max(0,s.shield-12);if(zone(s)==1)s.stock[4]+=2;if(zone(s)==4)s.hull=clamp(s.hull+6,maxHull(s));if(s.rep[s.owners[n]]>=4&&cost>0&&!s.visited[n])s.stock[0]++
 if(s.quest&&s.quest.n==n){s.money+=s.quest.reward;s.rep[s.owners[n]]+=3;s.quest=null;log(s,'Dostarczono ładunek')}
 let type=s.galaxy[n].type
 if(s.hull<=0){finish(s,'Brak żywności • utracono statek');return}
 if(s.pacts[s.owners[n]]==2)s.shield=cap(s)
 if(s.mode==0&&s.node===0&&[1,3,5,7,9,11,13,15,17,19].includes(s.sector)&&!s.chapters.includes(s.sector)){s.choice='chapter';return}
 if(s.visited[n]){log(s,'Powrót • '+places[type]);return}
 s.visited[n]=true;log(s,sectors[s.sector]+' • '+places[type])
 if(s.node==15&&s.sector==19)battle(s,true)
 else if(s.bounty>0&&rand(s)<.18){battle(s);s.enemy.name="Łowca nagród";s.bounty=0}
 else if(type==3||type==8||s.rep[s.owners[n]]< -3&&s.embargo[s.owners[n]]<s.travel)battle(s)
 else if(type==0)s.choice='port'
 else s.choice='event'
}
