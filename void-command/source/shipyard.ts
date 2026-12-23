import {validFrame,frameStats,sortie} from './frame.ts'
import {empty,validRack,rackStats,tickHardware} from './hardware.ts'
import {gun,rooms} from './data.ts'
export const grades=['Standard','Mk II','Mk III','Mk IV']
export const effects=['+2 mocy','+3% uniku','+10 osłon','+9% obrażeń','+2 O₂/s','+4 leczenia/s','−6% czasu ładowania','+3% celności','+15% siły dronów','+15 tempa wentylacji','+1 badanie za skok','−7% ładowania rakiet','+1 rakieta za zwycięstwo','+15% siły eskorty','+0,5 morale/s','+2 obrażeń abordażu/s','+2 s maskowania']
export const parts=[
 ['Poszycie',['Stop bazowy','Ceramika','Wolfram','Grafen'],['Standard','+24 HP','+55 HP, −10% strat kadłuba','+18 HP, +4% uniku']],
 ['Napęd',['Impulsowy','Wektorowy','Dalekiego zasięgu','Dopalacz'],['Standard','+8% uniku','Co trzeci skok bez paliwa','+12% uniku, +8 t udźwigu']],
 ['Chłodzenie',['Radiator','Ciekły azot','Kriogenika','Wymiennik'],['Standard','+3°C/s','+6°C/s','+4°C/s i −15% ciepła strzału']],
 ['System obrony',['Deflektor','Kopuła','Regenerator','Pola lokalne'],['Standard','+25 osłon','+1,8 osłon/s','−35% uszkodzeń modułów']],
 ['Automatyka',['Podstawowa','Serwis','Straż pożarna','Ratownik'],['Standard','Naprawia jeden moduł','Automatyczne gaszenie','Leczy załogę poza ambulatorium']],
 ['Rdzeń',['Fuzja','Podwójny','Antymateria','Kompaktowy'],['Standard','+3 mocy','+6 mocy','+2 mocy, +12 t udźwigu']],
 ['Ładownia',['Kontener','Rafineria','Kapsuły','Recykler'],['Standard','+2 rudy przy wydobyciu','O połowę mniej żywności','+2 części po bitwie']]
]
const weights=[[0,8,19,4],[0,6,5,8],[0,4,10,7],[0,8,5,4],[0,5,4,6],[0,6,12,2],[0,5,7,9]]
const costs=[[0,4,8,6],[0,5,6,8],[0,3,7,6],[0,5,6,5],[0,5,4,5],[0,5,9,7],[0,3,4,4]]
const power=[[0,0,0,0],[0,1,1,2],[0,1,2,1],[0,2,1,1],[0,1,1,1],[0,0,0,0],[0,0,0,0]]
export const bonds=[[0,3,'Zasilanie dział','+12% obrażeń'],[1,6,'Sterowanie bezpośrednie','+5% uniku'],[4,5,'Obieg medyczny','+5 leczenia/s'],[0,2,'Magistrala tarcz','+1 regeneracji/s'],[7,11,'Namierzanie','+6% celności'],[8,13,'Rój eskorty','+25% siły floty'],[10,12,'Analizator próbek','+1 badanie za skok']]
export const paints=['#64efdc','#ff8e52','#b49aff','#ffe573','#69adff','#ff647b']
export function base(ship=0,layout=null){
 return {ship,rack:empty(),layout:layout?.slice()||Array.from({length:17},(_,i)=>(i+ship*3)%17),levels:Array(17).fill(0),parts:Array(7).fill(0),aux:[-1,-1],paint:ship%6,plates:[],power:Array.from({length:17},(_,i)=>!(ship==8?[10,11,14,15,16]:[8,10,11,15,16]).includes(i)),name:''}
}
export function validBuild(b){
 let ints=(a,n,max,min=0)=>Array.isArray(a)&&a.length===n&&a.every(i=>Number.isInteger(i)&&i>=min&&i<=max)
 return !!b&&validFrame(b.frame)&&(b.wing===undefined||[0,1,2].includes(b.wing))&&validRack(b.rack)&&ints([b.ship],1,11)&&ints(b.layout,17,16)&&new Set(b.layout).size==17&&ints(b.levels,17,3)&&ints(b.parts,7,3)&&ints(b.aux,2,9,-1)&&ints([b.paint],1,5)&&Array.isArray(b.plates)&&b.plates.length<=5&&ints(b.plates,b.plates.length,16)&&new Set(b.plates).size==b.plates.length&&Array.isArray(b.power)&&b.power.length===17&&b.power[0]&&b.power.every(v=>typeof v=='boolean')&&typeof b.name=='string'&&/^[\p{L}\d .-]{0,20}$/u.test(b.name)
}
export function calc(b){
 let l=b.levels,p=b.parts,aux=b.aux.filter(i=>i>=0),pair=bonds.map(([x,y])=>{let i=b.layout.indexOf(x),j=b.layout.indexOf(y);return Math.abs(i%6-j%6)+Math.abs(Math.floor(i/6)-Math.floor(j/6))===1})
 let sum=(a,f)=>a.reduce((n,x,i)=>n+f(x,i),0)
 let price=sum(p,(x,i)=>costs[i][x])+sum(l,x=>[0,2,5,9][x])+sum(aux,x=>3+Math.floor(x/3))+b.plates.length*2
 let weight=sum(p,(x,i)=>weights[i][x])+sum(l,x=>x)+sum(aux,x=>4+Math.floor(x/3))+b.plates.length*3
 let limit=[58,82,50,48,90,64,69,62,78,56,74,63][b.ship]+(p[1]==3?8:0)+(p[5]==3?12:0)
 let surplus=2*l[0]+[0,3,6,2][p[5]]-sum(p,(x,i)=>power[i][x])-aux.length*2
 let frame=frameStats(b.frame),ext=rackStats(b.rack)
 price+=frame.cost;weight+=frame.mass;limit+=frame.lift;surplus-=frame.power
 ext.hull+=frame.hp;ext.shield+=frame.shield;ext.damage+=frame.damage;ext.dodge+=frame.evade
 price+=ext.cost;weight+=ext.mass;surplus-=ext.draw;return {frame,ext,price,weight,limit,surplus,pair,hull:ext.hull+[0,24,55,18][p[0]],shield:ext.shield+10*l[2]+(p[3]==1?25:0),dodge:ext.dodge/100+.03*l[1]+[0,.08,0,.12][p[1]]+(pair[1]?.05:0)+(p[0]==3?.04:0)-weight/limit*.055,damage:1+ext.damage/100+l[3]*.09+(pair[0]?.12:0),cool:ext.cool+[0,3,6,4][p[2]],repair:p[4],regen:ext.regen+(p[3]==2?1.8:0)+(pair[3]?1:0),accuracy:ext.accuracy/100+l[7]*.03+(pair[4]?.06:0),study:l[10]+Number(pair[6]),escort:1+.15*l[13]+(pair[5]?.25:0)}
}
export function preview(b,s=null){
 let v=calc(b),total=12+(b.ship==0?2:0)+(s?.level[2]||0)+v.surplus-Math.ceil((100-(s?.systems[0].hp??100))/20)
 let free=total-b.power.filter(Boolean).length+1
 let budget=s?.yardBudget??24
 let due=Math.max(0,v.price-budget),cost=due*12,spares=Math.ceil(due/4)
 let errors=v.frame.errors.slice()
 if(v.frame.fighters&&!b.power[13])errors.push('Włącz hangar w Zasilaniu.')
 if(v.frame.fighters&&b.wing===2&&!b.power[2])errors.push('Obrona wymaga osłon.')
 if(v.weight>v.limit)errors.push('Przekroczony udźwig o '+(v.weight-v.limit)+' t')
 if(free<0)errors.push('Brakuje '+(-free)+' mocy. Rozbuduj reaktor lub wyłącz część systemów.')
 if(!b.power[2]&&(v.ext.shield||v.ext.regen))errors.push('Włącz generator osłon w Zasilaniu.')
 if(![0,1,4,6].every(i=>b.power[i]))errors.push('Do startu włącz rdzeń, silniki, tlen i mostek.')
 if(!s&&due)errors.push('Przekroczony budżet o '+due+' pkt. Wyprawa pozwala dokupić punkty.')
 if(s&&(cost>s.money||spares>s.stock[2]))errors.push('Za mało kredytów lub części.')
 if(s?.enemy||s?.choice||s?.end)errors.push('Przebudowa dostępna po zakończeniu starcia.')
 return {...v,total,free,budget,cost,spares,due,errors}
}
export function install(s,b,initial=false){
 if(!validBuild(b)||b.ship!==s.ship)return false
 let v=preview(b,initial?null:s)
 if(v.errors.length)return false
 let old=s.fit||{hull:0,shield:0}
 s.money-=v.cost;s.stock[2]-=v.spares;s.yardBudget=v.budget+v.due
 let oldMax=120+(s.ship===1?60:0)+10*s.level[0]+old.hull
 s.hull=Math.max(1,Math.round(s.hull/oldMax*(oldMax+v.hull-old.hull)*100)/100)
 s.shield=Math.min(40+(s.ship===10?40:0)+v.shield,Math.max(0,s.shield+v.shield-old.shield))
 if(!b.frame)s.outside=false;else if(initial||!s.build?.frame)s.outside=true
 s.build=structuredClone(b);s.layout=b.layout.slice();s.fit=calc(b);s.systems.forEach((a,i)=>a.on=b.power[i]);if(!b.power[2])s.shield=0
 s.turrets=b.aux.map((w,i)=>({w,cd:initial?1+i:Math.max(s.turrets?.[i]?.cd||0,1),target:i+1,enabled:true}));return true
}
export function retrofit(s){
 if(!validBuild(s.build)){s.build=base(s.ship,s.layout);s.build.power=s.systems.map(a=>!!a.on);s.yardBudget=24}
 s.build.rack??=empty();s.fit=calc(s.build);s.turrets??=[];s.yardBudget??=24;s.pacts??=Array(8).fill(0);s.embargo??=Array(8).fill(0);s.chapters??=[];s.storyPath??=0;s.news??=[];s.formation??=0;s.turrets.forEach(t=>t.enabled??=true)
}
export function presets(ship,i){
 let b=base(ship)
 if(i==0)return b
 if(i==1){b.parts[2]=1;b.levels[0]=2;b.levels[3]=2;b.aux=[0,2];b.plates=[3];b.power[14]=false;b.power[9]=false}
 if(i==2){b.parts[0]=2;b.parts[3]=1;b.levels[2]=2;b.levels[0]=1;b.plates=[0,2]}
 if(i==3){b.parts[1]=2;b.parts[6]=2;b.parts[4]=1;b.levels[0]=1;b.levels[10]=2;b.power[10]=true;b.power[11]=false}
 return b
}
export function tickFit(s,dt){
 sortie(s,dt);tickHardware(s,dt);let v=s.fit,l=s.build.levels
 if(v.repair==1){let a=s.systems.find(a=>a.hp<100&&!a.fire);if(a)a.hp=Math.min(100,a.hp+dt*2)}
 if(v.repair==2)for(let a of s.systems)a.fire=Math.max(0,a.fire-dt*.24)
 if(v.repair==3)for(let c of s.team)if(c.hp>0)c.hp=Math.min(100,c.hp+dt*1.6)
 let e=s.enemy
 if(!e||!s.systems[3].hp||!s.systems[3].on||s.systems[0].hp<15)return
 for(let a of s.turrets){
 if(a.w<0||!a.enabled)continue
 a.cd=Math.max(0,a.cd-dt);if(a.cd>0)continue
 let [d,t,h,ammo,bypass]=gun[a.w]
 if(s.heat+h*.46>100||s.stock[1]<ammo||ammo&&(!s.systems[12].on||!s.systems[12].hp)||a.w==7&&(!s.systems[8].on||!s.systems[8].hp))continue
 s.stock[1]-=ammo;s.heat+=h*.46;a.cd=t*1.42;a.at=s.time
 d*=.54*v.damage;if(a.w==2&&e.shield>0)d*=2;if(a.w==6)e.jam=Math.max(.85,e.jam)
 let x=Math.min(e.shield,d*(1-bypass));e.shield-=x;e.hp-=d-x;e.sys[a.target]=Math.max(0,e.sys[a.target]-(d-x)*3)
 }
}
