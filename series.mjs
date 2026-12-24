export const stages=[
 ['Szkółka Sandry','Luboń',60,0],['Debiut w hali','Poznań',60,1],['Turniej klubowy','Sopot',70,6],
 ['Puchar regionu','Rzeszów',80,3],['Mistrzostwa kraju','Warszawa',90,2],['Runda alpejska','Innsbruck',100,4],
 ['Puchar Europy','Wiedeń',110,5],['Półfinał nocny','Paryż',120,8],['Finał światowy','Genewa',130,9]
];
export function standings(rounds){
 const totals=new Map();
 for(const race of rounds){
  race.rows.forEach((r,place)=>{
   const last=totals.get(r.name)||{name:r.name,points:0,wins:0,time:0};
   last.points+=[12,9,7,5,3,1][place];last.wins+=Number(place===0);last.time+=r.time;
   totals.set(r.name,last);
  });
 }
 return Array.from(totals.values()).sort((a,b)=>b.points-a.points||b.wins-a.wins||a.time-b.time);
}
export function eventCard({owner,locked,launch}){
 const $=id=>document.getElementById(id);
 const key=()=> 'parkur-season-v1/'+(owner()||'guest');
 const blank=()=>({year:1,rounds:[],cups:[]});
 const read=()=>{try{const s=JSON.parse(localStorage.getItem(key()));return Array.isArray(s?.rounds)&&s.rounds.length<=9?s:blank()}catch{return blank()}};
 const persist=s=>{try{localStorage.setItem(key(),JSON.stringify(s));return true}catch{return false}};
 function render(){
    const s=read(),i=s.rounds.length,next=stages[i],board=standings(s.rounds);
    $('season-label').textContent='Sezon '+s.year+' · '+(next?'etap '+(i+1)+' z 9':'ukończony');
    $('season-race').textContent=next?next[0]+' · '+next[1]+' · '+next[2]+' cm':'Końcowa klasyfikacja';
    $('season-start').disabled=!!next&&locked(next[2]);
    $('season-start').textContent=!next?'Rozpocznij kolejny sezon':locked(next[2])?'Od '+((next[2]-60)*25)+' XP':'Startuj w rundzie';
    $('season-chart').replaceChildren(...board.map((row,j)=>{
       const item=document.createElement('li');
       item.textContent=(j+1)+'. '+(row.name==='Twój przejazd'?'Ty':row.name)+' · '+row.points+' pkt';
       if(row.name==='Twój przejazd')item.className='mine';
       return item;
    }));
    $('season-cups').textContent=s.cups.slice(-5).map(c=>'Sezon '+c.year+' • miejsce '+c.position).join('   ');
    $('season-history').textContent=s.rounds.map((r,j)=>stages[j][1]+' • '+r.horse+' • '+(r.rows.findIndex(t=>t.name==='Twój przejazd')+1)+'. miejsce').join('\n');
 }
 $('season-start').onclick=()=>{
    const s=read(),idx=s.rounds.length;
    if(idx===9){if(persist({...s,year:s.year+1,rounds:[]}))render();return}
    const [title,city,height,scene]=stages[idx];if(locked(height))return;
    launch({title,city,scene,height,type:'series',year:s.year,idx,seed:s.year*7+idx,profile:key()});
 };
 function finish(event,rows,horse){
    const s=read();if(event.profile!==key())return 'Profil zmienił się w czasie przejazdu.';
    if(s.year!==event.year||s.rounds.length!==event.idx)return 'Powtórka poza klasyfikacją.';
    s.rounds.push({rows,horse});
    const position=standings(s.rounds).findIndex(r=>r.name==='Twój przejazd')+1;
    if(s.rounds.length===9)s.cups.push({year:s.year,position});
    if(!persist(s))return 'Brak miejsca na zapis sezonu.';
    window.dispatchEvent(new Event('parkur:round'));
    render();
    const place=rows.findIndex(r=>r.name==='Twój przejazd')+1;
    return (['Złoto','Srebro','Brąz'][place-1]||place+'. miejsce')+' • '+event.city+' · +250 XP · pozycja w sezonie: '+position+'.';
 }
 render();return {render,finish};
}
// Piecewise arc length parameterization uses the actual approach axis of each fence.
export function pacer(nodes,course,seconds){
 let total=0;const path=[],jumps=[];
 for(const point of nodes){
    const last=path.at(-1),d=last?Math.hypot(last.x-point.x,last.z-point.z):0;
    if(last&&d<.01)continue;
    total+=d;path.push({x:point.x,z:point.z,s:total});
    if(course.obstacles.includes(point)&&point.kind!=='poles')jumps.push({s:total,h:(point.height||70)/100+.27});
 }
 function at(distance){
    let i=1;while(i<path.length-1&&path[i].s<distance)i++;
    const a=path[i-1],b=path[i],u=Math.min(1,Math.max(0,(distance-a.s)/(b.s-a.s)));
    return {x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u};
 }
 return t=>{
    if(t<0||t>seconds)return null;
    const dist=t/seconds*total,a=at(dist),f=at(dist+1.6),b=at(dist-1.6);
    const jump=jumps.find(j=>Math.abs(j.s-dist)<2.9);
    const y=jump?jump.h*(1-((dist-jump.s)/2.9)**2):0;
    return [t,a.x,a.z,Math.atan2(f.x-b.x,b.z-f.z),total/seconds,y];
 };
}
export function yard(T,stage,box,oval,mesh,cylinder){
 const pine=0x5d3926,oak=0xab734a,slate=0x27463e,iron=0x303d38,cream=0xe6d4ab;
 box(stage,0xb69167,0,-.08,0,24,.16,24);
 for(let i=0;i<28;i++)box(stage,i%2?0x967353:0xa07b59,0,-.035,(i-14)*.55,5,.075,.54);
 for(const side of [-1,1]){
    for(let i=-2;i<=2;i++){
      const z=4*i;
      box(stage,slate,side*4,2,z,3.8,4,3.94);
      box(stage,oak,side*2,1.08,z, .22,2.2,3.9);
      box(stage,pine,side*1.95,2.2,z,.24,.14,3.95);
      box(stage,cream,side*1.95,3.48,z,.24,.12,3.95);
      for(let j=-4;j<=4;j++)box(stage,iron,side*1.92,2.84,z+j*.4,.04,1.17,.04);
      box(stage,pine,side*1.85,2.25,z+1.93,.26,4.5,.24);
      box(stage,slate,side*1.84,.92,z,.14,1.74,2.26);
      for(const sign of [-1,1])box(stage,oak,side*1.74,.94,z,.08,.105,2.7).rotation.x=.64*sign;
      box(stage,0xd7b567,side*1.72,1.93,z,.08,.28,.84);
      // Recessed door panels, bolt plates, studs and slide latch.
      for(let j=-5;j<=5;j++)box(stage,0x203831,side*1.762,.93,z+.19*j,.019,1.64,.012);
      for(const y of [.36,1.56]){
          box(stage,iron,side*1.69,y,z-.89,.038,.105,.52);
          for(const d of [-1.04,-.78])oval(stage,0xc0ad89,side*1.658,y,z+d,.023,.024,.024);
      }
      box(stage,pine,side*1.727,1.783,z,.12,.064,2.29);
      box(stage,iron,side*1.67,1.56,z+1.12,.08,.09,.39);
      box(stage,0xc3b194,side*1.62,1.56,z+1.085,.042,.052,.32);
      for(const d of [-.35,.35])oval(stage,iron,side*1.674,1.93,z+d,.012,.017,.017);
      for(let j=-3;j<=3;j++)box(stage,pine,side*1.81,3.994,z+.55*j,.17,.84,.026);
      box(stage,pine,0,4.4,z+1.93,5,.21,.23);
      box(stage,0xffedc4,0,4.21,z+1.93,1.8,.1,.18);
    }
    for(let i=0;i<3;i++){
      box(stage,0xc7994f,side*1.23,.29+i*.58,8.6,.9,.57,1.27);
      for(const dz of [-.35,.35])box(stage,0x755539,side*1.23,.31+i*.58,8.6+dz,.915,.58,.04);
    }
    box(stage,slate,side*1.6,4.9,0,3.9,.2,21).rotation.z=-side*.33;
    box(stage,0x46603f,0,-.23,side*16,80,.36,20);
    if(!T.InstancedMesh)for(let i=0;i<11;i++)oval(stage,0x5b7950,(i-5)*2.1,1.3,side*14,2,2+i%3,2);
 }
 if(cylinder)mesh(stage,cylinder,0x45646d,-1.28,.27,-2.7,.34,.52,.34);
}
