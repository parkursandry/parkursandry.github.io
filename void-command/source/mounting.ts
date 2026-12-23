import {hardware,part,empty} from './hardware.ts'
import {anchor} from './hull.ts'
import {preview} from './shipyard.ts'
export const toolsState=()=>({slot:0,mirror:false,swap:false,before:false,pulse:false,clear:false,group:0})
const icon=i=>'<i class="kit" style="background-position:'+i%4*100/3+'% '+Math.floor(i/4)*100/3+'%"></i>'
const btn=(a,t,c='',off=false)=>'<button data-a="yard:'+a+'" class="'+c+'" '+(off?'disabled':'')+'>'+t+'</button>'
const coords=i=>(i<5?'L':'P')+(i%5+1)
const labels=['Ochrona','Napęd i moc','Walka','Wsparcie']
const categories=[[0,1,2,3],[4,5,6,14],[7,8,9,15],[10,11,12,13]]
export function patchMount(b,ui,k,i){
 b.rack??=empty()
 let slot=ui.slot,other=(slot+5)%10
 let at=b.rack[slot]
 if(k==='relocate'){[b.rack[slot],b.rack[i]]=[b.rack[i],b.rack[slot]];ui.slot=i;ui.swap=false;return}
 if(k==='removeAll'){b.rack=empty();ui.clear=false;return}
 let x=k==='equip'?{id:i,rank:at?.id===i?at.rank:1}:k==='rank'?{id:at.id,rank:i}:null
 b.rack[slot]=x
 if(ui.mirror)b.rack[other]=x?{...x}:null
}
export function assembly(b,start,s,ui,small=false){
 let selected=ui.slot,r=ui.before?start:b,v=preview(r,s),rack=r.rack||empty(),x=rack[selected],p=x&&part(x),sym=ui.mirror,active=x=>x?'sel':''
 let html='<div class="assembly '+(small?'mini':'')+'"><div class="pad"><div class="padbar"><small>'+(ui.before?'PRZED ZMIANAMI':'KADŁUB • '+rack.filter(Boolean).length+'/10')+'</small>'+btn('before',ui.before?'Pokaż projekt':'Przed',active(ui.before))+btn('pulse','Test trafienia')+'</div><div class="platform"><canvas id="hullview" width="1260" height="720"></canvas>'
 if(!small&&!ui.before)rack.forEach((a,i)=>{
 let [X,Y]=anchor(i)
 html+='<button draggable="'+!!a+'" data-bay="'+i+'" data-a="yard:socket:'+i+'" class="socket '+(a?'occupied ':'')+(i===selected?'chosen ':'')+(sym&&(i+5)%10==selected?'paired':'')+'" style="left:'+X/8.4+'%;top:'+Y/4.8+'%" aria-label="Gniazdo '+coords(i)+' '+(a?hardware[a.id].name:'wolne')+'"><span>'+coords(i)+'</span>'+(a?'':'+')+'</button>'
 })
 let hull=(r.ship==1?180:120)+v.hull+10*(s?.level[0]||0),shield=r.power[2]?(r.ship==10?80:40)+v.shield:0
 let dealt=Math.max(0,100-shield)*(1-v.ext.resist/100)*(r.parts[0]===2?.9:1)
 html+='</div><div class="padstats"><span>Kadłub <b>'+hull+'</b></span><span>Osłona <b>'+shield+'</b></span><span>Redukcja <b>'+Math.round((1-(1-v.ext.resist/100)*(r.parts[0]===2?.9:1))*100)+'%</b></span><span>Pary <b>'+v.ext.pairs+'</b></span></div>'
 if(ui.pulse)html+='<p class="testresult">Próba 100 obrażeń bez regeneracji • tarcza przejęła '+Math.min(100,shield)+' • kadłub straciłby '+Number(dealt.toFixed(1)).toLocaleString('pl-PL')+' HP.</p>'
 if(!small)html+='<div class="workbar">'+btn('mirror',sym?'Parami ✓':'Montaż parami',active(sym),ui.before)+btn('carry',ui.swap?'Anuluj ruch':'Przenieś',active(ui.swap),!x||ui.before)+btn('remove','Demontuj','',!x||ui.before)+btn(ui.clear?'removeAll':'checkclear',ui.clear?'Potwierdź demontaż':'Zdejmij wszystko','danger',ui.before||!rack.some(Boolean))+'</div><p>'+(ui.swap?'Wskaż gniazdo docelowe. Zajęte części zamienią się miejscami.':sym?'Montaż, demontaż i zmiana poziomu obejmują obie burty. Każda para daje +0,5°C/s chłodzenia.':'Wybierz gniazdo na statku i dotknij części. Montaż w zajętym gnieździe zastępuje poprzedni element.')+'</p>'
 html+='</div>'
 if(!small){
 html+='<div class="stock"><div class="moduleInfo">'+(p?icon(x.id):'<strong>+</strong>')+'<div><small>GNIAZDO '+coords(selected)+(sym?' + '+coords((selected+5)%10):'')+'</small><h3>'+(p?p.name:'Wybierz część')+'</h3><span>'+(p?'+'+(p.key==='power'?-p.draw:p.value)+' '+p.unit+' • '+p.cost+' pkt • '+p.mass+' t • '+(p.draw>0?'−':p.draw<0?'+':'')+Math.abs(p.draw)+' mocy':'Montaż w wybranym gnieździe')+'</span></div></div>'
 if(p)html+='<div class="tier">'+[1,2,3].map(n=>btn('rank:'+n,'Mk '+['I','II','III'][n-1],active(x.rank===n),ui.before)).join('')+'</div>'
 html+='<div class="groups">'+labels.map((n,i)=>btn('group:'+i,n,active(ui.group===i))).join('')+'</div><div class="inventory">'+categories[ui.group].map(i=>{
 let a=hardware[i]
 return '<button draggable="true" data-part="'+i+'" data-a="yard:equip:'+i+'" class="'+active(x?.id===i)+'" '+(ui.before?'disabled':'')+'>'+icon(i)+'<span>'+a.name+'<small>+'+a.value+' '+a.unit+'</small><small>'+a.cost+' pkt · '+a.mass+' t · '+(a.draw<0?'+':a.draw?'−':'')+Math.abs(a.draw)+' mocy</small></span></button>'
 }).join('')+'</div><small>Limity dodatków • redukcja 35%, unik 20%, celność 25%.</small></div>'
 }
 return html+'</div>'
}
