import {forge,forgeUI,tile} from './forge.ts'
import {pattern,edit} from './frame.ts'
import {assembly,patchMount,toolsState} from './mounting.ts'
import {renderHull} from './hull.ts'
import {empty} from './hardware.ts'
import {trial} from './trials.ts'
import * as Y from './shipyard.ts'
import * as D from './data.ts'
export const model=i=>'<span class="model" style="background-position:'+i%3*50+'% '+Math.floor(i/3)*100/3+'%"></span>'
const btn=(a,t,c='',off=false)=>'<button data-a="yard:'+a+'" class="'+c+'" '+(off?'disabled':'')+'>'+t+'</button>',each=(a,f)=>a.map(f).join(''),row=x=>'<div class="row">'+x+'</div>',active=x=>x?'sel':''
const tabs=['Pokład','Wyposażenie','Wieżyczki','Zasilanie','Projekty','Poligon','Montaż','Kadłub']
const ports=['Uzbrojenie','Tarcze','Silniki','Mostek']
export function turrets(s){
 return each(s.turrets,(a,i)=>a.w<0?'':'<div class="box"><b>'+D.weapons[a.w]+' • '+(i?'Prawa':'Lewa')+' burta</b><p>'+a.cd.toFixed(1)+' s do strzału • cel '+ports[a.target]+'</p>'+row(btn('toggle:'+i,a.enabled?'Wyłącz':'Włącz')+each(ports,(p,j)=>btn('aim:'+i+':'+j,p,active(a.target==j))))+'</div>')
}
export function yard({modal,popup,done,getRun,hide,guns}){
 let u=forgeUI(),ui=toolsState(),future=[],b,tab=0,id=0,move=false,part=0,mount=0,stack=[],message='',slots=[],start
 try{slots=JSON.parse(localStorage.getItem('vc.plans')||'[]')}catch{}
 function open(plan,custom=false){
 u=forgeUI()
 b=structuredClone(plan);b.rack??=empty();start=structuredClone(b);ui=toolsState();stack=[];future=[];tab=custom?7:6;if(custom)change(()=>{b.frame=pattern(0)});id=0;move=false;message='';draw(true)
 }
 function change(f){future=[];stack.push(structuredClone(b));if(stack.length>50)stack.shift();f()}
 function draw(top=false){
 let s=getRun(),shown=ui.before?start:b,v=Y.preview(shown,s),l=b.levels[id],pos=modal.scrollTop
 let section=''
 if(tab===0){
 let deck='<div class="schematic">'+each(b.layout,(n,i)=>'<button draggable="true" data-slot="'+n+'" data-a="yard:room:'+n+'" class="'+active(id==n)+' '+(b.plates.includes(n)?'armoured':'')+'"><i style="background-position:'+n%4*100/3+'% '+(Math.floor(n/4)%4)*100/3+'%"></i><span>'+D.short[n]+'</span><small>'+['I','II','III','IV'][b.levels[n]]+(b.power[n]?'':' ○')+'</small></button>')+'</div>'
 section='<div class="two"><div>'+deck+'<p>'+(move?'Wskaż drugie pomieszczenie, aby zamienić je miejscami.':'Wybierz pomieszczenie do rozbudowy. Możesz też przeciągać moduły.')+'</p></div><div class="inspector"><small>MODUŁ '+(id+1)+' / 17</small><h2>'+D.rooms[id]+'</h2><p>'+Y.grades[l]+' • Poziom '+(l+1)+'/4<br>Każdy kolejny poziom daje '+Y.effects[id]+'.</p>'+row(btn('up',l==3?'Maksimum':'Ulepsz +'+[2,3,4][l]+' pkt','primary',l==3)+btn('down','Obniż','',!l))+row(btn('move',move?'Anuluj':'Przenieś',active(move))+btn('plate',b.plates.includes(id)?'Zdejmij pancerz':'Opancerz +2 pkt',active(b.plates.includes(id)),b.plates.length>=5&&!b.plates.includes(id)))+'<small>Płyty '+b.plates.length+'/5 • −55% uszkodzeń modułu</small></div></div><h3>Premie za wspólną ścianę</h3><div class="synergies">'+each(Y.bonds,([x,y,title,e],i)=>btn('focus:'+x,(v.pair[i]?'✓ ':'○ ')+D.short[x]+' + '+D.short[y]+'<small>'+e+'</small>',active(v.pair[i])))+'</div>'
 }
 if(tab===1){
 let opts=Y.parts[part]
 section='<div class="two"><div class="picklist">'+each(Y.parts,([n,a],i)=>btn('part:'+i,n+' <small>'+a[b.parts[i]]+'</small>',active(i==part)))+'</div><div class="picklist">'+each(opts[1],(n,i)=>{let x=structuredClone(b);x.parts[part]=i;let z=Y.preview(x,s);return btn('fit:'+i,n+'<small>'+opts[2][i]+'</small><small>Po montażu • '+z.price+' pkt · '+z.weight+' t · '+z.free+' wolnej mocy</small>',active(i==b.parts[part]))})+'</div></div>'
 }
 if(tab===2)section=row(each(b.aux,(w,i)=>btn('mount:'+i,(i?'Prawa':'Lewa')+' burta • '+(D.weapons[w]||'Pusta'),active(i==mount))))+'<p>Dodatkowe stanowisko wymaga 2 mocy i 4–7 t. Działa automatycznie z 54% siły głównej broni. Cel i zasilanie ogniowe zmienisz w panelu Broń. Rakiety korzystają ze wspólnego magazynu, drony wymagają zasilania.</p><div class="grid">'+btn('gun:-1','Demontuj',active(b.aux[mount]<0))+each(D.weapons,(w,i)=>btn('gun:'+i,w+' • '+(3+Math.floor(i/3))+' pkt<small>'+Math.round(D.gun[i][0]*v.damage*.54)+' HP • '+(D.gun[i][1]*1.42).toFixed(1)+' s • '+D.gun[i][3]+' rak.</small>',active(b.aux[mount]==i)))+'</div>'
 if(tab===3)section='<p>Każdy włączony moduł poza reaktorem zajmuje 1 jednostkę mocy. Wyposażenie i wieżyczki rezerwują moc na stałe. Po trafieniu w rdzeń systemy mogą się wyłączyć.</p>'+row(each(['Lot','Walka','Ratunek'],(n,i)=>btn('profile:'+i,n)))+'<br><div class="grid">'+each(D.rooms,(r,i)=>btn('power:'+i,(b.power[i]?'● ':'○ ')+r,active(b.power[i]),!i))+'</div>'
 if(tab===4)section='<h3>Gotowe konfiguracje</h3><p>Zmieniają wnętrze, wyposażenie i wieżyczki. Zachowują części zewnętrzne.</p>'+row(each(['Fabryczna','Łowca','Twierdza','Badacz'],(n,i)=>btn('preset:'+i,n)))+'<h3>Kolor oznaczeń</h3>'+row(each(Y.paints,(p,i)=>btn('paint:'+i,'<span style="color:'+p+'">'+(i==b.paint?'◉':'●')+'</span>',active(i==b.paint))))+'<h3>Nazwa jednostki</h3><input id="shipname" maxlength="20" value="'+b.name+'" placeholder="'+D.ships[b.ship]+'"><h3>Plany na tym urządzeniu</h3>'+each([0,1,2,3,4],i=>{let k=slots[i],ok=Y.validBuild(k);return '<div class="line"><span>'+(i+1)+' • '+(ok?(k.name||D.ships[k.ship])+' / '+Y.calc(k).price+' pkt':'Pusty')+'</span>'+btn('save:'+i,ok?'Nadpisz':'Zapisz')+btn('load:'+i,'Wczytaj','',!ok||s&&s.ship!==k.ship)+'</div>'})+'<p>W czasie wyprawy możesz wczytać tylko plan swojego kadłuba.</p>'
 if(tab===5){
 let result=v.errors.length?null:trial(b,s)
 section='<h3>Symulator uzbrojenia</h3><p>12 pojedynków na poziomie Kapitan w sektorze 9. Obie konfiguracje walczą z tą samą grupą przeciwników. Symulator przywraca sprawność modułów i uzupełnia zapasy. Nie wydajesz kredytów ani amunicji.</p>'
 if(result){
 let prev=trial(start,s)
 section+='<div class="grid">'+each([prev,result],(a,i)=>a?'<div class="inspector"><small>'+(i?'PROJEKT':'PRZED ZMIANAMI')+'</small><h2>'+a.won+'/12 zwycięstw</h2><p>Średnio '+a.hp+' HP po bitwie<br>Czas walki '+a.seconds+' s<br>Nierozstrzygnięte po 90 s • '+a.stalled+'</p></div>':'')+'</div>'
 }else section+='<p>Usuń błędy montażu przed symulacją.</p>'
 }
 if(tab===7)section=forge(b,u)
 if(tab===6)section=assembly(b,start,s,ui)
 if(tab===1||tab===2)section='<div class="gearPair">'+assembly(b,start,s,ui,true)+'<div>'+section+'</div></div>'
 let title=(shown.name||D.ships[shown.ship])+' • '+D.spec[shown.ship]
 let body='<div class="blueprint"><div class="dockhead">'+model(shown.ship)+'<div><small>'+D.ships[shown.ship].toUpperCase()+' / '+(s?'MODERNIZACJA':'KONSTRUKTOR')+'</small><h3>'+title+'</h3>'+(!s?row(btn('prev','‹ Poprzedni')+btn('next','Następny ›')):'')+'</div><div class="readouts">'+each([['Kadłub',(shown.ship==1?180:120)+v.hull+10*(s?.level[0]||0)],['Osłona',shown.power[2]?(shown.ship==10?80:40)+v.shield:0],['Siła dział',Math.round(100*v.damage)+'%'],['Chłodzenie',5+v.cool+(s?.level[4]||0)+'°/s'],['Unik sprzętu',(v.dodge*100).toFixed(1)+'%'],['Regeneracja',(shown.power[2]?1.55+v.regen+(s?.level[1]||0)*.45:0).toFixed(1)+'/s']],([a,x])=>'<div><small>'+a+'</small><b>'+x+'</b></div>')+'</div></div><div class="docktabs">'+each([7,6,0,1,2,3,4,5],i=>btn('tab:'+i,tabs[i],active(i==tab)))+'</div>'+section+'<div class="dockbottom">'+row('<b>Punkty '+v.price+'/'+v.budget+'</b>　<span>Masa '+v.weight+'/'+v.limit+' t</span>　<span>Wolna moc '+v.free+'</span>')+(s?'<small>Koszt '+v.cost+' kr i '+v.spares+' części • Masz '+s.money+' kr i '+s.stock[2]+' części. Dokupione punkty pozostają w stoczni.</small>':'')+'<div class="err">'+(v.errors.join(' ')||message)+'</div>'+row(btn('undo','Cofnij','',!stack.length)+btn('redo','Ponów','',!future.length)+btn('reset','Od początku')+btn('apply',s?'Zatwierdź montaż':'Zatwierdź projekt →','primary',v.errors.length>0||ui.before))+'</div></div>'
 modal.classList.add('wide');popup('Stocznia orbitalna',body);modal.scrollTop=top?0:pos;renderHull(modal.querySelector("#hullview"),ui.before?start:b,v,s,ui.pulse,tab===7?(u.all?-1:u.z):null)
 for(let el of modal.querySelectorAll('[data-icon]')){let c=el.getContext('2d');c.scale(1.25,1.25);tile(c,+el.dataset.icon,39,35,Y.paints[b.paint],0)}
 }
 modal.addEventListener('input',e=>{if(e.target.id=='shipname'){b.name=e.target.value.replace(/[^\p{L}\d .-]/gu,'');e.target.value=b.name}})
 let source=null
 modal.addEventListener('dragstart',e=>{
 let target=e.target.closest('[data-bay],[data-part]')
 if(target&&!ui.before){source=target.dataset.part!=null?{part:+target.dataset.part}:{bay:+target.dataset.bay};e.dataTransfer.setData('text/plain','moduł')}
 })
 modal.addEventListener('dragend',()=>{source=null;drag=null})
 modal.addEventListener('dragover',e=>{if(source&&e.target.closest('[data-bay]'))e.preventDefault()})
 modal.addEventListener('drop',e=>{
 let el=e.target.closest('[data-bay]');if(!el||!source||ui.before)return;e.preventDefault()
 let k=+el.dataset.bay
 if(source.part!=null){ui.slot=k;act('equip',source.part)}
 else{ui.slot=source.bay;ui.swap=true;act('socket',k)}
 source=null
 })
 let drag
 modal.addEventListener('dragstart',e=>{let el=e.target.closest('[data-slot]');if(el){drag=+el.dataset.slot;e.dataTransfer.setData('text/plain',String(drag))}})
 modal.addEventListener('dragover',e=>{if(e.target.closest('[data-slot]'))e.preventDefault()})
 modal.addEventListener('drop',e=>{let el=e.target.closest('[data-slot]');if(!el||drag==null)return;e.preventDefault();id=drag;drag=null;move=true;act('room',+el.dataset.slot)})
 function act(k,i,j){
 let s=getRun();message='';ui.pulse=false
 if(k!=='removeAll'&&k!=='checkclear')ui.clear=false
 if(k==='pulse'){ui.pulse=true;draw();return}
 if(k==='before'){ui.before=!ui.before;ui.swap=false;draw();return}
 ui.before=false
 if(k==='floor'){u.z=i;u.all=false;draw();return}
 if(k==='allFloors'){u.all=!u.all;draw();return}
 if(k==='sym'){u.sym=!u.sym;draw();return}
 if(k==='brush'){u.brush=i;u.all=false;draw();return}
 if(k==='mirror'){ui.mirror=!ui.mirror;draw();return}
 if(k==='carry'){ui.swap=!ui.swap;draw();return}
 if(k==='checkclear'){ui.clear=true;draw();return}
 if(k==='group'){ui.group=i;draw();return}
 if(k==='socket'){if(ui.swap)change(()=>patchMount(b,ui,'relocate',i));else ui.slot=i;draw();return}
 if(['equip','rank','remove','removeAll'].includes(k)){change(()=>patchMount(b,ui,k,i));ui.swap=false;draw();return}
 if(k==='redo'){if(future.length){stack.push(structuredClone(b));b=future.pop()}ui.swap=false;draw();return}
 if(k=='aim'||k=='toggle'){let a=s.turrets[i];if(k=='aim')a.target=j;else a.enabled=!a.enabled;guns();return}
 if(k=='apply'){if(!Y.validBuild(b)||Y.preview(b,s).errors.length)return;modal.classList.remove('wide');done(structuredClone(b));return}
 if(k=='tab'){ui.swap=false;tab=i;move=false;draw(true);return}
 if(k=='undo'){if(stack.length){future.push(structuredClone(b));b=stack.pop()}ui.swap=false}
 else if(k=='move')move=!move
 else if(k=='focus'){id=i;move=false}
 else if(k=='room'){if(move){change(()=>{let a=b.layout.indexOf(id),z=b.layout.indexOf(i);[b.layout[a],b.layout[z]]=[i,id]});move=false}else id=i}
 else if(k=='part')part=i
 else if(k=='mount')mount=i
 else if(k=='save'){slots[i]=structuredClone(b);try{localStorage.setItem('vc.plans',JSON.stringify(slots));message='Zapisano plan '+(i+1)}catch{message='Brak miejsca na zapis'}}
 else change(()=>{
 if(k==='shape'){b.frame=pattern(i);u=forgeUI();u.all=i>0;b.wing=0}
 if(k==='original'){delete b.frame;delete b.wing;u=forgeUI()}
 if(k==='tile')edit(b.frame,i,u.brush,u.sym)
 if(k==='cloneFloor'&&u.z)for(let j=u.z*77;j<(u.z+1)*77;j++)if(!b.frame[j]&&b.frame[j-77]!==9)b.frame[j]=b.frame[j-77]
 if(k==='wing')b.wing=i
 if(k=='up'||k=='down')b.levels[id]+=k=='up'?1:-1
 if(k=='plate')b.plates=b.plates.includes(id)?b.plates.filter(n=>n!=id):[...b.plates,id]
 if(k=='fit')b.parts[part]=i
 if(k=='gun')b.aux[mount]=i
 if(k=='power')b.power[i]=!b.power[i]
 if(k=='paint')b.paint=i
 if(k=='preset'){let old=b;b=Y.presets(b.ship,i);b.rack=old.rack;b.frame=old.frame;b.wing=old.wing;b.name=old.name;b.paint=old.paint}
 if(k=='profile')b.power=b.power.map((_,n)=>[[0,1,2,3,4,5,6,7,10,12,14],[0,1,2,3,4,6,7,8,11,12,13],[0,1,2,4,5,6,9,13,14,15]][i].includes(n))
 if(k=='reset')b=structuredClone(start)
 if(k=='load'){b=structuredClone(slots[i]);b.rack??=empty()}
 if((k=='prev'||k=='next')&&!s){b.ship=(b.ship+(k=='prev'?11:1))%12;if(b.ship===8)b.power[8]=true}
 })
 draw(k=='focus')
 }
 return {open,act}
}
