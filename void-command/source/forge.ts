import {blocks,frameStats} from './frame.ts'
const btn=(a,t,on=false,d=false)=>'<button data-a="yard:'+a+'" class="'+(on?'sel':'')+'" '+(d?'disabled':'')+'>'+t+'</button>'
export const forgeUI=()=>({z:0,brush:1,sym:true,all:false})
export function forge(b,u){
 let a=b.frame,v=frameStats(a),p=blocks[u.brush],z=u.z
 let html='<div class="assembly forge"><div class="pad"><div class="padbar"><small>'+(a?'RUFA　 /　 DZIÓB →':'PROJEKT KADŁUBA')+'</small>'
 if(a)html+=[0,1,2].map(i=>btn('floor:'+i,'P'+(i+1)+' · '+a.slice(77*i,77*i+77).filter(Boolean).length,!u.all&&z===i)).join('')+btn('allFloors','Całość',u.all)
 html+='</div><div class="platform"><canvas id="hullview" width="1260" height="720"></canvas>'
 if(a&&!u.all){
 html+='<div class="matrix">'
 a.slice(z*77,z*77+77).forEach((x,j)=>{let i=z*77+j
 html+='<button aria-label="'+String.fromCharCode(65+Math.floor(j/11))+(1+j%11)+' '+(x?blocks[x].name:'puste')+'" data-a="yard:tile:'+i+'" class="'+(v.bad.includes(i)?'badcell':'')+'" '+(x===9?'disabled':'')+'>'+(x?'':'+')+'</button>'})
 html+='</div>'
 }
 html+='</div>'
 if(a)html+='<div class="padstats"><span>Sekcje <b>'+a.filter(Boolean).length+'</b></span><span>Pokłady <b>'+v.decks+'</b></span><span>Myśliwce <b>'+v.fighters+'</b></span><span>HP <b>+'+v.hp+'</b></span></div><div class="workbar">'+btn('sym',u.sym?'Symetria ✓':'Symetria',u.sym)+btn('brush:0','Gumka',!u.brush)+(z?btn('cloneFloor','Kopiuj z P'+z,false,u.all):'')+btn('original','Fabryczny')+'</div><p>'+(u.all?'Widok wszystkich pokładów. Wybierz P1, P2 lub P3, aby edytować.':'Wybierz część i dotknij pola. Przyciemnione sekcje leżą na innym pokładzie. Kopiowanie wypełnia tylko puste pola.')+'</p>'
 else html+='<p>Zbuduj statek wokół mostka lub wybierz gotowy kształt i zmień go. Zachowasz specjalizację wybranej jednostki i jej wyposażenie.</p>'
 html+='</div><div class="stock"><div class="groups">'+['Od podstaw','Ścigacz','Lotniskowiec','Pancernik'].map((n,i)=>btn('shape:'+i,n)).join('')+'</div>'
 if(a){
 html+='<div class="blueinfo"><b>'+p.name+'</b> · '+p.info+'<br>30 pierwszych sekcji poszycia i skrzydeł bez opłat. Dalej 1 pkt za każde rozpoczęte 4.</div><div class="builder">'
 html+=blocks.slice(1,9).map((q,i)=>btn('brush:'+(i+1),'<canvas width="96" height="88" data-icon="'+(i+1)+'"></canvas><span>'+q.name+'<small>'+q.cost+' pkt · '+q.mass+' t'+(q.power?' · '+(q.power<0?'+':'−')+Math.abs(q.power)+' ⚡':'')+'</small></span>',u.brush===i+1)).join('')+'</div>'
 if(v.fighters)html+='<h3>Eskadra • '+v.fighters+(v.fighters<5?' maszyny':' maszyn')+'</h3><div class="tier">'+['Szturm','Nalot','Obrona'].map((n,i)=>btn('wing:'+i,n,(b.wing||0)===i)).join('')+'</div><p>'+['Obchodzą połowę tarczy i niszczą działa.','Zadają 4 obrażenia na maszynę.','Odnawiają 3 pkt osłon na maszynę.'][b.wing||0]+' Start co 6 s przy sprawnym hangarze.</p>'
 }else html+='<h2>Trzy pokłady</h2><p>Każdy pokład ma 11 × 7 pól. Łącz elementy bokami lub ustawiaj je bezpośrednio nad sobą. Dodaj silnik z wolnym wylotem w lewo i minimum sześć sekcji poszycia lub skrzydeł.</p><p>W zakładce Montaż dołożysz wyposażenie zewnętrzne. Każdą zmianę możesz cofnąć.</p>'
 return html+'</div></div>'
}
export function tile(c,id,x,y,color,t,flip=false,engine=true,bow=false){
 c.save();c.translate(x,y);if(flip)c.scale(1,-1)
 const rect=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)},poly=(k,...pts)=>{c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fillStyle=k;c.fill()},disc=(r,k)=>{c.beginPath();c.arc(0,0,r,0,7);c.fillStyle=k;c.fill()}
 let metal=c.createLinearGradient(-7,-29,6,29)
 ;['#edffff','#869fb0','#475c71','#b7c8ce','#506275'].forEach((k,i)=>metal.addColorStop(i/4,k))
 let black='#102137',steel='#3e556a'
 if(bow&&id===1){
 poly(black,-34,-30,-7,-30,34,-5,34,5,-7,30,-34,30)
 poly(metal,-32,-27,-9,-27,31,-4,31,4,-9,27,-32,27)
 poly(steel,-31,-20,22,0,-31,20)
 poly(color,-23,-10,11,0,-23,10,-16,0)
 }else if(id===2){
 poly(black,-34,-29,-9,-29,34,10,34,30,-34,30)
 poly(metal,-32,-26,-10,-26,31,11,31,27,-32,27)
 poly(steel,-28,-19,18,22,-28,22);poly(color,-31,-18,9,23,2,23,-31,-9)
 }else{
 rect(-34,-30,68,60,black)
 poly(metal,-32,-21,-25,-28,26,-28,32,-21,32,22,25,28,-27,28,-32,21)
 rect(-30,-18,60,36,steel);rect(-28,-16,56,32,black)
 for(let i of [-1,1]){rect(-21,i*23-2,15,3,black);rect(14,i*23-2,9,3,color)}
 if(id===1||id===7){
 rect(-26,-15,52,30,metal);rect(-22,-12,44,24,id===7?'#72523d':'#50687c')
 for(let j=-15;j<=15;j+=6)rect(j,-9,3,18,id===7?'#eba463':black)
 }
 if(id===3){
 if(engine){poly('#4addff80',-26,-16,-89+9*Math.sin(t*17),0,-26,16);poly('#bcffff',-26,-10,-57,0,-26,10)}
 for(let j=0;j<6;j++)rect(-31+j*9,-16+j,7,32-j*2,j?metal:engine?'#7bffff':steel)
 }
 if(id===4){for(let j of [-1,1]){rect(-25,j*13,50,2,'#ffb549');poly('#d5eeff',-15,j*6-5,13,j*6,-15,j*6+5,-9,j*6);rect(-16,j*6-1,6,2,color)}}
 if(id===5||id===8){disc(24,black);disc(21,metal);disc(17,id===5?'#ff8b38':'#4cbcff');disc(12,black);disc(8+2*Math.sin(t*4),'#d9ffff')}
 if(id===6){disc(21,black);disc(17,metal);for(let i of [-1,1]){rect(-7,7*i-5,45,10,black);rect(-6,7*i-3,42,6,metal);rect(33,7*i-3,4,6,'#ff9952')}}
 if(id===9){poly(metal,-28,-21,18,-18,35,0,18,18,-28,21,-16,0);poly(black,-12,-15,14,-12,26,0,14,12,-12,15,0,0);poly(color,0,-10,12,-9,20,0,12,9,0,10,6,0)}
 }
 c.restore()
}
export function drawFrame(c,a,color,t,z=-1,engine=true){
 if(!a)return
 for(let level of z<0?[0,1,2]:[0,1,2].filter(i=>i!==z).concat(z)){
 c.save();c.globalAlpha*=z<0||level===z?1:.25
 let off=z<0?level*6:0
 for(let j=0;j<77;j++){
 let id=a[77*level+j];if(!id)continue
 let x=80+j%11*68+off,y=60+Math.floor(j/11)*60-off
 if(level&&z<0){c.fillStyle='#061322';c.fillRect(x-39,y-24,68,60)}
 tile(c,id,x,y,color,t,j>=44,engine,j%11===10||!a[77*level+j+1])
 }
 c.restore()
 }
}
