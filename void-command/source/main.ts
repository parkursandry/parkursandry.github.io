import {version} from './package.json'
import {assignments,ready,claim,awards,phenomena,zone} from './campaign.ts'
import * as Y from './shipyard.ts'
import {yard,model,turrets} from './dock.ts'
import {mix,fx,jump} from './audio.ts'
import {episodes,branches,outcomes,chapter,quote,trade} from './campaign.ts'
import './style.css'
import * as D from './data.ts'
import * as S from './sim.ts'
import {display,colors} from './display.ts'
const $=id=>document.getElementById(id) as any,root=$('root'),m=$('modal'),num=Math.ceil
let s:any,game,ship=0,mode=0,d=1,seed=Date.now()>>>0,speed=1,page='',selected=-1,swap=-1,layout=null,last=0,autoSave=0,db,ctx,flash,tab=0,history=[],unlocks=[],slot=0
let volume=JSON.parse(localStorage.getItem('vc.vol')||'[20,45,38]')
const B=(str,action,cl='',disabled=false)=>'<button data-a="'+action+'" class="'+cl+'" '+(disabled?'disabled':'')+'>'+str+'</button>',grid=x=>'<div class="grid">'+x+'</div>',row=x=>'<div class="row">'+x+'</div>',line=x=>'<div class="line">'+x+'</div>',bar=(x,y)=>'<div class="bar"><i style="width:'+S.clamp(x/y*100)+'%"></i></div>',list=(a,f)=>a.map(f).join(''),sel=x=>x?'sel':'',logo='<div class="brand"><img src="./icon.svg"> VOID COMMAND</div>'
function sound(f=440,k=1,l=.12){
 try{ctx??=new AudioContext();if(ctx.state=='suspended')ctx.resume();let a=ctx.createOscillator(),v=ctx.createGain();a.type=k==1?'triangle':'sine';a.frequency.value=f;v.gain.value=volume[k]*.001;v.gain.exponentialRampToValueAtTime(.00001,ctx.currentTime+l);a.connect(v).connect(ctx.destination);a.start();a.stop(ctx.currentTime+l)}catch{}
}
setInterval(()=>mix(!!s?.enemy,volume),120)
function toast(t){clearTimeout(flash);let el=$('toast');el.textContent=t;flash=setTimeout(()=>el.textContent='',2600)}
async function store(k,v=undefined){
 if(!db)return v===undefined?JSON.parse(localStorage.getItem('vc.'+k)||'null'):localStorage.setItem('vc.'+k,JSON.stringify(v))
 return new Promise((ok,no)=>{let r=db.transaction('runs',v===undefined?'readonly':'readwrite').objectStore('runs');let a=v===undefined?r.get(k):r.put(v,k);a.onsuccess=()=>ok(a.result);a.onerror=()=>no(a.error)})
}
async function save(k=0){if(!s)return;let copy=structuredClone(s);try{if(!k){let old=await store(0);if(old)await store(6,old)}await store(k,copy)}catch{toast('Nie udało się zapisać gry')}}
function popup(title,body,close=true){m.innerHTML='<header><h2>'+title+'</h2>'+(close?B('Zamknij ×','close'):'')+'</header>'+body;if(!m.open)m.showModal();if(!m.classList.contains('wide'))m.scrollTop=0}
function hide(){m.classList.remove('wide');m.close();page='';if(s)refresh()}
function home(){
 ship=plan.ship;layout=plan.layout.slice();
 if(game){game.destroy(true);game=null}s=null;hide()
 root.innerHTML='<div class="home"><header><div class="brand"><img src="./icon.svg"> KORPUS EKSPEDYCYJNY</div>'+B('⚙  Ustawienia','settings')+'</header><section><div><h1><span>VOID</span>COMMAND</h1><div class="tag">Ostatnia ekspedycja</div><div class="release">Wersja <b>'+version+'</b></div></div><div class="menu">'+B('Nowa ekspedycja','new','primary')+B('Kontynuuj','load:0','',!history[0])+B('Stocznia orbitalna','hangar')+B('Akademia kapitana','academy')+'</div></section><footer>'+row(B('Zapisy','saves')+B('Encyklopedia','info')+B('Osiągnięcia','awards'))+'<small>ORBITA ZIEMI　 /　 2487</small></footer></div>'
}
function setup(){
 page='new'
 popup('Nowa ekspedycja','<p>Rok 2487. Gasną bramy międzygwiezdne. Odnajdź źródło zakłóceń w sektorze 20 i zdecyduj o losie odciętych kolonii.</p>'+grid(list(D.modes,(a,i)=>B(a,'mode:'+i,sel(i==mode))))+'<p>'+['Ocal kolonie. Zbierz sygnały z ruin i dotrzyj do Źródła.','Wybieraj własną trasę i badaj anomalie.','Przetrwaj kolejne fale ataków.','Jeden pojedynek. Bez odwrotu.','Pięć fal. Wspólne ziarno świata na dziś.','Zgromadź 1200 kredytów.','Dowódź dwiema eskortami i dotrzyj do Źródła.','Pokonaj drona szkoleniowego.'][mode]+'</p><h3>Poziom trudności</h3>'+row(list(D.levels,(a,i)=>B(a,'diff:'+i,sel(i==d))))+'<h3>Statek i numer galaktyki</h3>'+row(B(D.ships[ship]+' • Stocznia','hangar')+'<input type="number" aria-label="Numer galaktyki" id="seed" value="'+(mode==4?today():seed)+'" '+(mode==4?'disabled':'')+'>')+'<p>'+D.spec[ship]+' • Start zastąpi automatyczny zapis. Ręczne zapisy pozostaną.</p>'+B('Rozpocznij misję →','go','primary'))
}
function today(){return Number(new Date().toISOString().slice(0,10).replaceAll('-',''))}
let plan=Y.base()
const dock=yard({modal:m,popup,hide,getRun:()=>s,guns,done:b=>{
 if(s){if(Y.install(s,b)){S.log(s,'Montaż zakończony • '+s.yardBudget+' pkt stoczni');save();hide()}return}
 plan=b;ship=b.ship;layout=b.layout.slice();setup()
}})
function hangar(){
 if(s){let b=structuredClone(s.build);b.power=s.systems.map(a=>a.on);dock.open(b);return}
 popup('Hangar • wybierz kadłub','<p>Każdy kadłub ma osobny udźwig i specjalizację. Wybierz jednostkę, aby otworzyć konstruktor. Masz 24 punkty na start.</p>'+B('Zbuduj od podstaw','custom','primary')+'<p>Albo wybierz model i otwórz zakładkę Kadłub.</p><div class="catalog">'+list(D.ships,(n,i)=>B(model(i)+n+'<small>'+D.spec[i]+' • '+Y.calc(Y.base(i)).limit+' t</small>','ship:'+i,sel(i===plan.ship)))+'</div>')
}
function begin(run){
 s=run;Y.retrofit(s);speed=s.enemy?0:1;selected=-1;m.close();page=''
 root.innerHTML='<div class="game"><header>'+logo+'<div id="loc"></div>'+row(B('Zapisy','saves')+B('Menu','menu'))+'</header><div class="stats" id="stats"></div><nav>'+list(['Mapa','Systemy','Załoga','Stocznia','Handel','Badania','Flota','Frakcje','Dziennik','☰'],(n,i)=>B(n,['map','systems','team','hangar','shop','tech','fleet','rep','journal','menu'][i]))+'</nav><div class="deck"><div class="screen"><div id="space"></div><div class="note" id="note"></div></div><section class="side" id="side"></section></div><div class="crew" id="crew"></div><footer><small id="timer"></small><span id="msg"></span><div class="row" id="clock"></div></footer></div>'
 game=display(()=>s,tap);clock=performance.now();refresh();save()
 if(mode==7&&!s.end&&!s.choice)popup('Akademia • pierwsza bitwa','<p>Masz aktywną pauzę. Wybierz cel „Uzbrojenie”, potem 1× na dole ekranu. Działa strzelają automatycznie. Przed kolejnym strzałem możesz zmienić cel.</p><p>Gdy pojawi się pożar, wybierz osobę pod statkiem i wskaż pomieszczenie. W zakładce Załoga włącz ponownie automat. Pauza działa także pod spacją.</p>'+B('Na mostek','close','primary'))
}
let clock=performance.now()
setInterval(()=>{
 let now=performance.now(),dt=(now-clock)/1000;clock=now
 if(s&&dt>0)advance(Math.min(dt,2))
},40)
function advance(dt){
 if(!s||m.open||s.end||document.hidden||!speed)return
 let shot=s.shot,hit=s.incoming,explosion=s.explosion,fire=s.systems.some(a=>a.fire)
 for(let n=dt*speed;n>0;n-=.05)S.step(s,Math.min(n,.05))
 if(!fire&&s.systems.some(a=>a.fire)){sound(730,2,.52);S.log(s,'Pożar • '+D.rooms[s.systems.findIndex(a=>a.fire)])}
 if(shot!==s.shot)fx(ctx,volume[1],'laser',.45)
 if(hit!==s.incoming)fx(ctx,volume[2],'hit',-.4);if(s.explosion!==explosion)fx(ctx,volume[1],'boom',.55)
 if(s.mode==5&&s.money>=1200)S.finish(s,'Imperium handlowe')
 if((autoSave+=dt)>8){save();autoSave=0}
 if((last+=dt)>.24||s.choice||s.end){last=0;refresh()}
}
function set(id,html){let el=$(id);if(el&&el._prev!==html){el.innerHTML=html;el._prev=html}}
function awardCheck(){
 if(!s)return
 let plus=awards.filter(([n,desc,f])=>!unlocks.includes(n)&&f(s)).map(a=>a[0])
 if(plus.length){unlocks.push(...plus);try{localStorage.setItem('vc.awards',JSON.stringify(unlocks))}catch{};toast('Osiągnięcie • '+plus.join(', '))}
}
function refresh(){
 if(!s||m.open)return
 awardCheck();if(s.mode===5&&s.money>=1200&&!s.end)S.finish(s,'Imperium handlowe');if(s.end){end();return}
 if(s.choice){event();return}
 let e=s.enemy,w=s.weapon
 set('loc','<b>'+(s.build.name||D.ships[s.ship])+'</b>　'+D.sectors[s.sector]+' / '+(s.node+1))
 set('stats',list(['Kadłub','Osłona','Wolna moc','Paliwo','Rakiety','Kredyty','Żywność','Ocaleni'],(a,i)=>'<div><small>'+a+'</small>'+[num(s.hull)+'/'+S.maxHull(s),num(s.shield),S.energy(s),s.stock[0],s.stock[1],s.money,s.stock[4],s.rescued][i]+'</div>'))
 set('note',(!speed?'Ⅱ PAUZA　':'')+(selected>=0?'Wskaż cel dla '+s.team[selected].name:D.sectors[s.sector].toUpperCase()+'　 /　 '+D.places[s.galaxy[S.idx(s)].type]))
 set('crew',list(s.team,(c,i)=>B('<span style="background:'+colors[c.i]+'"></span>'+c.name+' '+num(c.hp)+'%','select:'+i,sel(i===selected),!c.hp)))
 set('msg',s.message)
 set('timer',String(Math.floor(s.time/60)).padStart(2,'0')+':'+String(Math.floor(s.time%60)).padStart(2,'0'))
 set('clock',list([0,.5,1,2,4],n=>B(n?n+'×':'Ⅱ','speed:'+n,sel(n===speed))))
 let guns='<h3>'+D.weapons[w]+'　<small>'+Math.max(0,s.cd).toFixed(1)+' s • '+num(s.heat)+'°</small></h3>'+bar(s.heat,100)+row(B(s.auto?'Auto ✓':'Ręcznie','auto')+B('Ogień','fire','primary',!e)+B('Broń','guns'))
 let ui=e?'<small>WROGI KONTAKT / '+D.tactics[e.ai]+'</small><div class="threat">'+(e.intent!=null&&S.on(s,7)?'Cel wroga • '+D.short[e.intent]+' / '+Math.max(0,e.cd).toFixed(1)+' s':'Skanowanie…')+'</div><h2>'+e.name+'　'+num(e.hp)+' HP</h2>'+bar(e.hp,e.max)+'<small>Osłona '+num(e.shield)+' • Dystans '+s.range+' AU</small><h3>Cel ostrzału</h3>'+grid(list(['Uzbrojenie','Osłony','Napęd','Mostek'],(a,i)=>B(a+' '+num(e.sys[i])+'%','target:'+i,sel(i==e.target))))+guns+'<br>'+grid(B('Maskowanie','cloak')+B('Abordaż','board')+B('Odwrót','escape','danger',s.mode==3||s.mode==2||s.mode==4||e.boss)+B('Rozmowa','talk')):'<small>NAWIGACJA / '+(s.sector+1)+' Z 20</small><h2>'+D.sectors[s.sector]+' • '+(s.node+1)+'</h2><p>'+D.places[s.galaxy[S.idx(s)].type]+' · '+D.groups[s.owners[S.idx(s)]]+'</p>'+B('Wyznacz kurs →','map','primary')+'<p>'+(s.quest?'Kontrakt • punkt '+(s.quest.n%16+1):s.node==15?'Brama dostępna. Otwórz mapę.':'Dotrzyj do bramy w punkcie 16. Zbadaj ruiny i uratuj mieszkańców kolonii.')+'</p>'+row(B('Napraw kadłub','repair'))+guns
 if(D.gun[w][3]&&!S.on(s,12))ui+='<p><em>Brak zasilania magazynu</em></p>';if(s.systems.some(a=>a.fire||a.inv>0||a.air<15))ui+=row(...[s.systems.map((a,i)=>a.fire||a.inv>0||a.air<15?B((a.fire?'Pożar':a.inv>0?'Intruz':'Brak tlenu')+' • '+D.short[i],'room:'+i,'danger'):'').join('')]);if(e?.board>0)ui+='<p>Abordaż • '+num(e.board)+' s</p>';if(!S.on(s,3)||w==7&&!S.on(s,8))ui+='<p><em>Włącz '+(w==7?'drony':'działa')+' w Systemach.</em></p>'
 if(!e)ui+=row(B('Galaktyka','galaxy')+B(s.mission?'Kontrakt • '+(s.mission.deadline-s.travel):'Misje','missions'))+(zone(s)>=0?'<p><em>'+phenomena[zone(s)]+'</em></p>':'')+'<div class="refit">'+model(s.ship)+'<small>STOCZNIA • '+s.fit.price+'/'+s.yardBudget+' PKT</small>'+B('Rozbuduj statek','hangar','primary')+'<small>Moduły zewnętrzne • '+s.build.rack.filter(Boolean).length+'/10</small>'+'</div>'
 else if(s.turrets.some(t=>t.w>=0))ui+='<small>'+s.turrets.filter(t=>t.w>=0).map(t=>D.weapons[t.w]+' '+(t.enabled?t.cd.toFixed(1)+' s':'WYŁ.')).join(' / ')+'</small>'
 if(s.build.frame)ui=row(B(s.outside?'Pokaż wnętrze':'Widok kadłuba','outside')+(s.fit.frame.fighters?'<small>Eskadra ×'+s.fit.frame.fighters+' · '+(!S.on(s,13)||s.systems[0].hp<15?'Brak zasilania':e?Math.ceil(e.wingCD??2.5)+' s':'Gotowa')+'</small>':''))+ui
 set('side',ui)
}
function tap(id){if(m.open)return;if(selected>=0){let c=s.team[selected];c.auto=false;c.to=id;S.log(s,c.name+' → '+D.rooms[id]);selected=-1;refresh()}else room(id)}
function room(i){
 let a=s.systems[i];page='room'
 popup(D.rooms[i],'<p>Stan '+num(a.hp)+'% • Tlen '+num(a.air)+'% • '+(a.fire?'Pożar':a.inv?'Intruz':'Temperatura '+num(20+(i==3?s.heat:0))+'°C')+'</p>'+bar(a.hp,100)+row(B(a.on?'Odłącz prąd':'Włącz prąd','power:'+i,'',!i)+B(a.vent?'Zamknij śluzę':'Odpowietrz','vent:'+i,'danger')+B('Napraw • 1 część','fix:'+i,'',!s.stock[2]||a.hp>=100))+'<h3>Wyślij załogę</h3>'+grid(list(s.team,(c,k)=>B(c.name+' · '+D.short[c.pos],'send:'+k+':'+i,'',!c.hp)))+'<p>Odpowietrzenie gasi ogień, ale grozi uduszeniem załogi. Zamknij śluzę po ugaszeniu.</p>'+B('Wszystkie systemy','systems'))
}
function systems(){page='systems';popup('Systemy • wolna moc '+S.energy(s),'<p>Wyłącz zbędny moduł, aby uwolnić jednostkę energii. Wybierz nazwę modułu, aby zobaczyć stan i wydać rozkazy.</p>'+list(s.systems,(a,i)=>line(B(D.rooms[i]+' '+num(a.hp)+'%','room:'+i)+'<small>O₂ '+num(a.air)+'% '+(a.fire?'🔥':'')+(a.inv?'⚔':'')+'</small>'+B(a.on?'WŁ.':'WYŁ.','power:'+i,sel(a.on),!i))))}
function portrait(c){let tone=['#da9875','#ae7159','#f6cdb1','#73b0c1'][c.i%4];return '<svg width="48" height="48" viewBox="0 0 48 48" style="float:left;margin-right:12px"><circle cx="24" cy="24" r="23" fill="#243b4c"/><path d="M5 41L18 33H30L43 41L38 47H10Z" fill="'+colors[c.i]+'"/><path d="M12 14Q24 -2 36 14L34 30L27 36H21L14 30Z" fill="'+tone+'"/><path d="M11 20V10L19 5H30L37 10V19L30 13L16 16Z" fill="'+['#352938','#97754f','#312425'][c.i%3]+'"/><path d="M15 22H21M27 22H33M21 30H27" stroke="#181923" stroke-width="2"/></svg>'}
function team(){popup('Załoga • '+s.team.filter(c=>c.hp).length+' na służbie',list(s.team,(c,i)=>'<div class="box">'+portrait(c)+'<b style="color:'+colors[c.i]+'">'+c.name+'</b> • '+D.roles[c.i]+' • '+D.rooms[c.pos]+'<br><small>'+['Ziemianin','Marsjanin','Kolonista','Asterianin'][c.i%4]+' • '+['Opanowanie','Refleks','Precyzja'][c.i%3]+' • '+(c.service||0)+' skoków</small>'+'<p>Zdrowie '+num(c.hp)+'% • Morale '+num(c.morale)+' • Doświadczenie '+num(c.xp)+'</p>'+row(B((['Technik','Komandos','Medyk'][c.track]||'Specjalizacja')+' • '+(c.rank||0)+'/3','train:'+i,'',!c.hp))+row(B(c.auto?'Automat ✓':'Ręcznie','crew:'+i,sel(c.auto),!c.hp)+B('Tu stanowisko','home:'+i,'',!c.hp)+B('Wróć','back:'+i,'',!c.hp)+B('Wyślij','select:'+i,'',!c.hp))+'</div>')+B('Rekrutuj • 90 kr','hire','',!!s.enemy||s.money<90||s.team.length>=9))}
let dest=0,zoom=1
function academy(i){
 let c=s.team[i],rank=c.rank||0
 popup('Szkolenie • '+c.name,'<p>Doświadczenie '+Math.floor(c.xp)+' / 100 • Stopień '+rank+'/3. Awans kosztuje 20 doświadczenia. Specjalizacja jest stała.</p>'+grid(list(['Technik','Komandos','Medyk'],(n,j)=>B(n+'<small>'+['+32% sprawności napraw','+50% siły w obronie','+0,75 zdrowia/s dla siebie'][j]+'</small>','promote:'+i+':'+j,sel(c.track===j),rank>=3||rank&&c.track!==j||c.xp<20)))+'<br>'+B('Powrót do załogi','team'))
}
function galaxy(){
 popup('Galaktyka • skok '+s.travel,grid(list(D.sectors,(n,i)=>{let owners=s.owners.slice(i*16,i*16+16),f=owners.sort((a,b)=>owners.filter(x=>x===b).length-owners.filter(x=>x===a).length)[0],z=s.zones?.[i];return B((i+1)+' • '+n+'<small>'+D.groups[f]+'<br>'+(z?.until>=s.travel?phenomena[z.kind]:'Stabilny')+'</small>','sector:'+i,sel(i===s.sector))}))+'<h3>Transmisje z sektorów</h3>'+list(s.news.slice(0,6),n=>line(D.sectors[n.sector]+' • '+phenomena[n.kind]+' • '+D.groups[n.source]+(n.old!==n.source?' przejmują punkt '+n.point:' utrzymują pozycję')))+B('Mapa lokalna','map'))
}
function missions(){
 let tasks=['Wygraj dwie bitwy','Ocal przynajmniej jedną osobę','Przekaż 4 rudy','Odkryj sygnał Źródła']
 popup('Misje i kontrakty','<p>Rozdziały kampanii '+s.chapters.length+'/10 • Sygnały '+s.signals+'/3 • Ocaleni '+s.rescued+'</p>'+(s.mission?'<h3>'+s.mission.name+'</h3><p>'+tasks[s.mission.i]+' • Pozostało '+(s.mission.deadline-s.travel)+' skoków.</p>'+B('Odbierz '+s.mission.reward+' kr','claim','primary',!ready(s)):list(assignments(s),a=>line('<span>'+a.name+'<br><small>'+tasks[a.i]+'</small></span>'+B('Przyjmij • '+a.reward+' kr','take:'+a.i))))+'<p>Masz osiem skoków na rozliczenie umowy. Zyskujesz 2 reputacji u zleceniodawcy. Za przekroczenie terminu tracisz 1.</p>'+B('Dziennik','journal'))
}
function map(){
 page='map';let f=S.idx(s),g=s.galaxy,off=s.sector*16,p=g[dest],cost=S.fuel(s,dest)
 let points=S.arr(16,i=>i+off)
 popup('Sektor '+(s.sector+1)+' / 20 • '+D.sectors[s.sector],row(B('Galaktyka','galaxy')+B('Misje','missions'))+'<div style="overflow:auto"><div class="map" style="width:'+zoom*100+'%"><svg viewBox="0 0 660 368">'+list(points,i=>list([i+1,i+4],j=>j>=off+16||j==i+1&&j%4==0?'':'<path stroke="#406578" stroke-dasharray="4 5" d="M'+g[i].x+' '+g[i].y+' L'+g[j].x+' '+g[j].y+'"/>'))+'<path stroke="#69ffdf" stroke-width="2" d="M'+g[f].x+' '+g[f].y+' L'+p.x+' '+p.y+'"/></svg>'+list(points,i=>'<button data-a="dest:'+i+'" class="'+(i==dest?'sel':i%16==15?'gate':'')+'" style="left:'+g[i].x/6.6+'%;top:'+g[i].y/3.68+'%">'+(f==i?'◆ ':s.visited[i]?'✓ ':'')+(i%16+1)+'<br>'+(i%16==15?'Brama':D.places[g[i].type])+'</button>')+'</div></div><p>'+D.places[p.type]+' • '+D.groups[s.owners[dest]]+' • Koszt '+cost+' paliwa • Zapas '+s.stock[0]+'</p>'+row(B('Skok','jump:'+dest,'primary',dest==f||cost>s.stock[0]||!!s.enemy)+B(zoom==1?'Powiększ':'Pomniejsz','zoom')+(s.node==15&&s.sector<19?B('Następny sektor →','jump:'+(f+1),'primary',!!s.enemy):''))+'<p>◆ Twoja pozycja. Wybierz punkt i wykonaj skok. Brama do następnego sektora znajduje się w punkcie 16. '+(s.enemy?'Najpierw zakończ walkę.':'')+'</p>')
}
function price(i){return quote(s,i)}
function shop(){
 let f=S.idx(s),locked=!!s.enemy
 popup('Targowisko • '+s.money+' kr',locked?'<p>W czasie walki usługi stoczni są niedostępne.</p>':'<p>Ceny zależą od popytu, reputacji i umów. Każdy zakup zwiększa lokalną cenę towaru, a sprzedaż ją zmniejsza.</p>'+list(D.goods,(n,i)=>line('<span>'+n+' <b>×'+s.stock[i]+'</b></span>'+B('Kup '+price(i),'buy:'+i,'',s.money<price(i))+B('Sprzedaj '+Math.floor(price(i)*.75),'sell:'+i,'',!s.stock[i])))+'<br>'+row(B('Kadłub +25 • 2 części','repair','',s.stock[2]<2)+B('Uzbrojenie','guns')+B('Flota','fleet')+B('Kontrakt kurierski','quest','',!!s.quest)+B('Przemyt +40 kr','smuggle','',!s.stock[3])+(!s.stock[0]?B('Paliwo ratunkowe • −10 HP','sos','danger'):'')))
}
function guns(){popup('Arsenał • '+s.money+' kr',turrets(s)+list(D.weapons,(w,i)=>{let g=D.gun[i],own=s.owned.includes(i);return line('<span>'+w+'<small>　'+g[0]+' HP / '+g[1]+' s　•　'+g[3]+' rak.</small></span>'+B(own?i==s.weapon?'Aktywna':'Wybierz':(40+i*12)+' kr','gun:'+i,sel(i==s.weapon),!own&&(!!s.enemy||s.money<40+i*12)))})+'<p>Jon rozbija tarcze. EMP opóźnia strzał przeciwnika. Drony wymagają zasilania modułu. Przy przegrzaniu broń czeka na schłodzenie.</p>')}
function research(){popup('Badania • '+s.stock[5]+' pkt',list(D.tech,(a,i)=>line('<span>'+a+' <b>'+s.level[i]+'/10</b></span>'+B('Rozwiń • '+(s.level[i]+1),'level:'+i,'',s.stock[5]<=s.level[i]||s.level[i]>=10)))+'<p>Włącz laboratorium, aby zdobywać punkty przy skokach. Kolejne poziomy kosztują coraz więcej.</p>')}
function fleet(){popup('Flota • '+s.fleet.length+'/5',row(list(['Szyk zwykły','Natarcie +35%','Osłona +35%'],(name,i)=>B(name,'form:'+i,sel(s.formation==i))))+list(s.fleet,(f,i)=>'<h3>'+f.name+' • kpt. '+f.captain+' • '+num(f.hp)+' HP</h3>'+bar(f.hp,60)+row(list(['Atak','Obrona','Naprawa'],(a,j)=>B(a,'order:'+i+':'+j,sel(j==f.order)))+B('Modernizacja '+(f.rank||0)+'/3 • 60 kr','upgrade:'+i,'',!!s.enemy||s.money<60||f.rank>=3)+B('Odbuduj • 25 kr','restore:'+i,'',!!s.enemy||s.money<25)))+'<p>Eskorta może wspierać ostrzał, ładować osłony lub naprawiać własny kadłub. Kolejne jednostki można kupić lub przejąć podczas negocjacji.</p>'+B('Kup eskortę • 150 kr','escort','',s.money<150||!!s.enemy||s.fleet.length>=5))}
function rep(){popup('Dyplomacja • '+s.money+' kr','<p>Umowa handlowa obniża ceny o 12%. Pakt ochronny odnawia osłony przy wejściu na terytorium sojusznika. Zawarcie nowej umowy zastępuje poprzednią. Rozejm wstrzymuje ataki odwetowe na 6 skoków.</p>'+list(D.groups,(n,i)=>'<div class="box"><b>'+n+' • '+s.rep[i]+'</b>　'+(s.embargo[i]>s.travel?'Rozejm':s.rep[i]< -3?'Wojna':['Bez umowy','Handel','Ochrona'][s.pacts[i]])+'<p>'+D.lore[i]+' • '+s.owners.filter(a=>a==i).length+' pól</p>'+row(B('Pomoc +2 • 30 kr','gift:'+i,'',s.money<30)+B('Handel • 25 kr','deal:'+i+':1','',s.money<25||s.rep[i]<2||s.pacts[i]==1)+B('Ochrona • 50 kr','deal:'+i+':2','',s.money<50||s.rep[i]<4||s.pacts[i]==2)+B('Rozejm • 35 kr','deal:'+i+':3','',s.money<35||s.rep[i]>=-3))+'<small>Handel od reputacji 2 • Ochrona od 4</small></div>'))}
const story=['','Z wraku dochodzi słaby sygnał. Akumulator podtrzymuje jeszcze jedną kapsułę.','Kolonia traci atmosferę. Trzy osoby proszą o miejsce na pokładzie.','','Pod powierzchnią asteroidy pulsuje złoże rudy. Wydobycie obciąży kadłub.','Burza jonowa odcina konwój od bramy. Możesz go przeprowadzić kosztem osłon.','Szczelina powtarza ostatnie sekundy lotu. Rejestrator może ustalić jej pochodzenie.','Badacze oferują dokumentację w zamian za dwie porcje żywności.','','Na granicy horyzontu zdarzeń dryfuje sonda. Jej przejęcie uszkodzi kadłub.','W ruinach działa dawny nadajnik. Zawiera współrzędne Źródła.','W dolinie widać opuszczony ogród. Możesz zebrać żywność albo sprzedać współrzędne.']
function event(){
 let a=s.choice,t=s.galaxy[S.idx(s)].type
 if(a=='chapter'){let n=(s.sector-1)/2,c=episodes[n];return popup('Rozdział '+(n+1)+' • '+c[0],'<p>'+c[1]+'</p>'+grid(list(branches[n],(k,i)=>B(c[i+2]+'<small>'+outcomes[k]+'</small>','chapter:'+i))),false)}
 if(a=='port'){s.choice='';shop();return}
 if(a=='wave')return popup('Fala '+s.frags+' zakończona','<p>Załoga odzyskuje 35 punktów kadłuba. Kolejny przeciwnik będzie silniejszy.</p>'+B('Następna fala','wave','primary'),false)
 if(a=='peace')return popup('Negocjacje','<p>Przeciwnik proponuje kapitulację. Możesz przejąć jednostkę lub kontynuować ostrzał.</p>'+row(B('Przejmij','accept','primary',s.fleet.length>=5)+B('Walcz','fight')),false)
 if(a=='final')return popup('Ostatni sygnał','<p>Źródło jest przekaźnikiem zasilanym przez gasnące gwiazdy. Masz '+s.signals+' zapisów sygnału i '+s.rescued+' ocalałych. Trzy zapisy pozwalają odbudować sieć bez zamykania bram.</p>'+row(B('Odbuduj sieć','ending:0','primary',s.signals<3)+B('Zamknij szczelinę','ending:1')+B('Przejmij Źródło','ending:2')),false)
 popup(D.places[t]+' • '+D.groups[s.owners[S.idx(s)]],'<p>'+story[t]+'</p>'+row(B(['','Ratuj • −1 część','Ewakuuj • −2 żywności','','Wydobywaj • −5 HP','Prowadź • −20 osłon','Badaj • −1 paliwa','Wymień • −2 żywności','','Przejmij • −12 HP','Odczytaj sygnał','Zbierz plony'][t],'act','primary',t==1&&!s.stock[2]||[2,7].includes(t)&&s.stock[4]<2||t==6&&!s.stock[0])+B('Sprzedaj dane • 20 kr','skip')),false)
}
function resolve(yes){
 let f=S.idx(s),t=s.galaxy[f].type,u=s.stock;s.choice=''
 if(!yes){s.money+=20;s.rep[s.owners[f]]--;S.log(s,'Sprzedano dane • +20 kr')}
 else{
 s.rep[s.owners[f]]+=2
 if(t==1){u[2]--;s.rescued++}
 if(t==2){u[4]-=2;s.rescued+=3}
 if(t==4){s.hull-=5;u[3]+=s.build.parts[6]==1?7:5}
 if(t==5){s.shield=Math.max(0,s.shield-20);s.money+=55}
 if(t==6){u[0]--;s.signals++;u[5]+=3}
 if(t==7){u[4]-=2;u[5]+=6}
 if(t==9){s.hull-=12;u[6]+=2;s.signals++}
 if(t==10){s.signals++;u[6]++}
 if(t==11)u[4]+=8
 S.log(s,'Misja wykonana • reputacja +2')
 }
 if(s.hull<=0)S.finish(s,'Utracono statek');hide();save()
}
function journal(){return '<p>Galaktyka '+s.seed+' • Zwycięstwa '+s.frags+' • Ocaleni '+s.rescued+' • Sygnały '+s.signals+'</p><div class="box">'+s.route.join(' → ')+'</div>'+list(s.log,a=>line(a))}
function end(){if(!s.recorded){s.recorded=true;unlocks=[...new Set([...unlocks,'Pierwsza ekspedycja',...(s.frags?['Pierwsza wygrana']:[]),...(s.rescued?['Ratownik']:[]),...(s.sector==19?['Na krańcu galaktyki']:[]),...(s.fleet.length>=3?['Admirał floty']:[])])];localStorage.setItem('vc.awards',JSON.stringify(unlocks));save()}popup('Czarna skrzynka • '+s.end,row(B('Menu główne','exit','primary')+B('Powtórz','retry'))+journal(),false)}
async function saves(){
 history=await Promise.all(S.arr(7,i=>store(i)))
 popup('Zapisy ekspedycji',list(history,(r,i)=>line('<span>'+(i==0?'Automatyczny':i==6?'Zapasowy':'Slot '+i)+'<br><small>'+(r?D.ships[r.ship]+' • '+D.sectors[r.sector]+' • '+num(r.hull)+' HP':'Pusty')+'</small></span>'+(s&&i>0&&i<6?B('Zapisz','save:'+i):'')+B('Wczytaj','load:'+i,'',!r)))+'<br>'+row(B('Eksport JSON','export','',!s&&!history[0])+B('Import do slotu 5','import')+'<input id="file" type="file" accept=".json" hidden>'))
}
function valid(r){
 if(!r||r.v!==1||!Number.isInteger(r.seed)||!D.ships[r.ship]||!D.modes[r.mode]||r.galaxy?.length!==320||r.systems?.length!==17||r.layout?.length!==17||!r.team?.length||!r.galaxy[S.idx(r)])return false
 let safe=x=>typeof x==='string'?!/[<>&"']/.test(x):x&&typeof x==='object'?Object.values(x).every(safe):true
 return safe(r)&&Array.isArray(r.route)&&Array.isArray(r.log)&&Array.isArray(r.stock)&&Array.isArray(r.owners)&&r.team.every(c=>Number.isInteger(c.i)&&c.i>=0&&c.i<9)&&r.layout.every(x=>Number.isInteger(x)&&x>=0&&x<17)&&new Set(r.layout).size===17
}
document.addEventListener('change',async e=>{let a=e.target as any;if(a.id=='file'&&a.files[0]){try{if(a.files[0].size>2000000)throw Error();let r=JSON.parse(await a.files[0].text());if(!valid(r))throw Error();await store(5,r);saves()}catch{popup('Błąd','<p>Nieprawidłowy plik zapisu.</p>')}}})
document.addEventListener('input',e=>{let a=e.target as any;if(a.id=='seed')seed=Number(a.value)>>>0;if(a.type=='range'){volume[a.dataset.key]=Number(a.value);localStorage.setItem('vc.vol',JSON.stringify(volume))}})
function info(){popup('Encyklopedia pokładowa','<h3>Stocznia orbitalna</h3><p>Zbuduj własną bryłę w zakładce Kadłub. P1, P2 i P3 to warstwy konstrukcji. Umieść sekcje jedna nad drugą, aby połączyć pokłady. Każdy hangar wysyła dwa myśliwce. Widok kadłuba w locie przełączysz przyciskiem nad nawigacją. Wybierz kadłub i otwórz Montaż. Wskaż gniazdo, wybierz element, a potem poziom. Włącz montaż parami, aby dodać ten sam element po przeciwnej stronie. Dwie zgodne części dają dodatkowe 0,5°C/s chłodzenia. Przyciskiem Przed sprawdzisz stan wyjściowy. Zakładka Projekty zawiera gotowe konfiguracje. Łowca stawia na ostrzał, Twierdza na pancerz, a Badacz na gospodarkę. Na Pokładzie dotknij modułu i wybierz Przenieś, następnie dotknij drugiego pomieszczenia. Poligon porówna projekt z wyjściową wersją w 12 symulacjach. Zmiany wchodzą w życie po zatwierdzeniu.</p><p>Pierwsze 24 punkty są bezpłatne. W czasie wyprawy dodatkowy punkt kosztuje 12 kredytów, a każda rozpoczęta czwórka wymaga części. Demontaż zwraca punkty do puli projektu. Nie naprawia uszkodzonych modułów.</p><h3>Lot</h3><p>Wybierz punkt na mapie. Paliwo i żywność kupisz w stoczni. Skok wymaga sprawnych silników oraz mostka. Zbierz trzy sygnały z anomalii, ruin lub sond i dotrzyj do bramy w sektorze 20.</p><h3>Walka</h3><p>Spacja zatrzymuje czas. Kliknij pokój, aby wyłączyć zasilanie i przekazać je innemu modułowi. Trafienia w reaktor odcinają zasilanie. Do abordażu włącz teleporter, do ukrycia moduł maskowania. Odwrót kosztuje dwa paliwa.</p><h3>Załoga</h3><p>Automat usuwa awarie i leczy rannych. Ręczny rozkaz wyłącza automat danej osoby. Włącz go ponownie w zakładce Załoga. Śluza obniża tlen, co gasi pożar. Zamknij ją po interwencji.</p><h3>Broń</h3>'+list(D.gun,(g,i)=>line(D.weapons[i]+' • obrażenia '+g[0]+' • ładowanie '+g[1]+' s • celność '+num(g[5]*100)+'%')))}
m.oncancel=e=>{e.preventDefault();if(!s?.choice&&!s?.end)hide()}
document.addEventListener('click',async ev=>{
 let a=(ev.target as HTMLElement).closest('button')?.dataset.a
 if(!a)return
 sound(530);mix(!!s?.enemy,volume,true);let [cmd,x,y]=a.split(':'),i=+x,j=+y,u=s?.stock,e=s?.enemy
 switch(cmd){
 case 'yard':dock.act(x,j,Number(a.split(':')[3]));return
 case 'chapter':chapter(s,i);hide();save();return
 case 'deal':s.money-=[0,25,50,35][j];if(j==3)s.embargo[i]=s.travel+6;else s.pacts[i]=j;rep();return
 case 'close':hide();return
 case 'new':if(!m.open){seed=Date.now()>>>0;mode=0}setup();return
 case 'hangar':hangar();return
 case 'custom':dock.open(Y.base(),true);return
 case 'outside':s.outside=!s.outside;refresh();return
 case 'ship':dock.open(i===plan.ship?plan:Y.base(i));return

 case 'mode':mode=i;setup();return
 case 'diff':d=i;setup();return
 case 'academy':mode=7;d=0;ship=0;layout=null;plan=Y.base();break
 case 'go':break
 case 'retry':mode=s.mode;ship=s.ship;seed=s.seed;plan=s.initialPlan||Y.base(ship,s.layout);layout=plan.layout;d=s.d;game.destroy(true);break
 case 'settings':popup('Ustawienia dźwięku',list(['Muzyka','Efekty','Alarmy'],(n,i)=>line(n+'<input type="range" aria-label="'+n+'" min="0" max="100" data-key="'+i+'" value="'+volume[i]+'">'))+'<p>Spacja • pauza　/　Esc • powrót</p>');return
 case 'awards':popup('Osiągnięcia • '+unlocks.length+'/'+awards.length,list(awards,([n,desc])=>line('<span>'+(unlocks.includes(n)?'<b>✓</b>':'○')+' '+n+'<br><small>'+desc+'</small></span>')));return
 case 'galaxy':galaxy();return
 case 'sector':{let z=s.zones?.[i];popup(D.sectors[i],'<p>'+(z?.until>=s.travel?phenomena[z.kind]+' • '+['−12 osłon po skoku','+2 żywności po skoku','Ceny wyższe o 30%','Ruda tańsza o 40%','+6 kadłuba po skoku'][z.kind]:'Brak aktywnych zjawisk')+'</p>'+list(D.groups,(n,k)=>line(n+' • '+s.owners.slice(16*i,16*i+16).filter(x=>x===k).length+' pól'))+B('Galaktyka','galaxy'));return}
 case 'missions':missions();return
 case 'take':s.mission=assignments(s)[i];missions();return
 case 'claim':claim(s);missions();return
 case 'form':s.formation=i;fleet();return
 case 'upgrade':s.money-=60;s.fleet[i].rank=(s.fleet[i].rank||0)+1;fleet();return
 case 'train':academy(i);return
 case 'promote':{let c=s.team[i];c.track=j;c.rank=(c.rank||0)+1;c.xp-=20;academy(i);return}
 case 'raid':e.squad=i;e.board=12;S.log(s,s.team[i].name+' • abordaż');hide();return
 case 'info':info();return
 case 'menu':popup('Mostek',grid(B('Wznów','close','primary')+B('Zapisy','saves')+B('Encyklopedia','info')+B('Dźwięk','settings')+B('Zapisz i wyjdź','exit')+B('Zakończ wyprawę','abandon','danger')));return
 case 'abandon':popup('Zakończyć wyprawę?',B('Tak, zakończ','giveup','danger'));return
 case 'giveup':S.finish(s,'Powrót do bazy');hide();return
 case 'exit':await save();history[0]=s;home();return
 case 'saves':await saves();return
 case 'save':await save(i);await saves();return
 case 'load':{let r=await store(i);if(!valid(r)){popup('Brak poprawnego zapisu',B('Inne zapisy','saves'));return}if(game)game.destroy(true);mode=r.mode;begin(r);return}
 case 'export':{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(s||history[0])],{type:'application/json'}));a.download='void-command.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);return}
 case 'import':$('file').click();return
 case 'speed':speed=i;break
 case 'select':s.outside=false;selected=selected===i?-1:i;hide();return
 case 'send':selected=i;m.close();tap(j);return
 case 'room':room(i);return
 case 'power':{let a=s.systems[i];if(a.on||S.energy(s)>0)a.on=!a.on;else{popup('Brak wolnej mocy','<p>Wyłącz zbędny moduł lub rozbuduj reaktor.</p>'+B('Systemy','systems'));return}if(!S.on(s,2))s.shield=0;let top=m.scrollTop;page=='systems'?systems():room(i);m.scrollTop=top;return}
 case 'vent':s.systems[i].vent=!s.systems[i].vent;hide();return
 case 'fix':u[2]--;s.systems[i].hp=100;room(i);return
 case 'systems':systems();return
 case 'team':team();return
 case 'crew':s.team[i].auto=!s.team[i].auto;team();return
 case 'home':s.team[i].home=s.team[i].pos;team();return
 case 'back':s.team[i].to=s.team[i].home;hide();return
 case 'hire':s.money-=90;s.team.push(S.crew(s.team.length));team();return
 case 'map':dest=S.idx(s);map();return
 case 'dest':dest=i;map();return
 case 'zoom':zoom=zoom==1?1.6:1;map();return
 case 'jump':if(S.fuel(s,i)>s.stock[0]){popup('Brak paliwa',B('Targowisko','shop'));return}if(!S.on(s,1)||!S.on(s,6)){popup('Brak napędu','<p>Przywróć zasilanie i sprawność silników oraz mostka.</p>'+B('Systemy','systems'));return}let trips=s.travel;S.travel(s,i);if(trips!=s.travel)s.team.filter(c=>c.hp).forEach(c=>c.service=(c.service||0)+1);jump(volume);if(s.enemy)speed=0;hide();save();return
 case 'act':case 'skip':resolve(cmd=='act');return
 case 'wave':s.hull=Math.min(S.maxHull(s),s.hull+35);s.choice='';S.battle(s);speed=0;hide();return
 case 'fight':s.choice='';hide();return
 case 'accept':s.choice='';S.win(s,true);hide();return
 case 'ending':s.choice='';s.finale=i;s.log.unshift(['Bramy budzą się kolejno. Kolonie znów słyszą Ziemię.','Szczelina zgasła. Każdy sektor musi odtąd radzić sobie sam.','Flota przejęła sieć. Następny skok każdej jednostki zależy od ciebie.'][i]+' '+(s.storyPath>0?'Ratownicy wracają pod eskortą kolonii.':'Kupcy wyznaczają nowe granice wpływów.'));S.finish(s,['Sieć odrodzona','Kolonie w izolacji','Nowy porządek'][i]);hide();return
 case 'shop':shop();return
 case 'buy':trade(s,i,1);shop();return
 case 'sell':trade(s,i,-1);shop();return
 case 'quest':s.quest={n:s.sector*16+(s.node+5)%16,reward:75};S.log(s,'Dostarcz przesyłkę do punktu '+(s.quest.n%16+1));hide();return
 case 'smuggle':u[3]--;s.money+=40;s.rep[s.owners[S.idx(s)]]-=3;shop();return
 case 'sos':s.hull-=10;u[0]+=2;if(s.hull<=0)S.finish(s,'Utracono statek');hide();return
 case 'repair':if(u[2]>=2&&s.hull<S.maxHull(s)){u[2]-=2;s.hull=Math.min(S.maxHull(s),s.hull+25);S.log(s,'Naprawa kadłuba')}else S.log(s,'Pełny kadłub lub brak dwóch części');hide();return
 case 'guns':guns();return
 case 'gun':if(!s.owned.includes(i)){s.money-=40+i*12;s.owned.push(i)}s.weapon=i;hide();return
 case 'tech':research();return
 case 'level':u[5]-=++s.level[i];if(!i)s.hull+=10;research();return
 case 'fleet':fleet();return
 case 'order':s.fleet[i].order=j;fleet();return
 case 'restore':s.money-=25;s.fleet[i].hp=60;fleet();return
 case 'escort':s.money-=150;s.fleet.push(S.escort(s.fleet.length+1));fleet();return
 case 'rep':rep();return
 case 'gift':s.money-=30;s.rep[i]+=2;rep();return
 case 'journal':popup('Dziennik kapitana',journal());return
 case 'target':if(e)e.target=i;break
 case 'auto':s.auto=!s.auto;break
 case 'fire':if(!speed){S.log(s,'Wznów czas, aby oddać strzał');break}if(!S.fire(s))S.log(s,'Sprawdź zasilanie, amunicję i chłodzenie');else sound(152);break
 case 'cloak':if(!S.on(s,16)||s.cool>0)S.log(s,'Maskowanie wymaga mocy • '+Math.max(0,num(s.cool))+' s');else{s.cloak=s.fit.ext.cloak+(s.ship==2?12:7)+2*s.build.levels[16];s.cool=28;S.log(s,'Kamuflaż aktywny')}break
 case 'board':if(e&&S.on(s,15)&&e.shield<5&&e.board<=0){popup('Abordaż • wybierz członka załogi','<p>Przez 12 s wybrana osoba atakuje wskazany system i traci zdrowie. Nie może w tym czasie pracować na twoim pokładzie.</p>'+grid(list(s.team,(c,k)=>B(c.name+' • '+num(c.hp)+' HP','raid:'+k,'',c.hp<=22))))}else S.log(s,'Włącz teleporter, obniż osłony poniżej 5 i zaczekaj na powrót oddziału');break
 case 'escape':if(u[0]>=2&&S.on(s,1)){u[0]-=2;s.enemy=null;s.systems.forEach(a=>a.inv=0);S.log(s,'Udany odwrót')}else S.log(s,'Potrzebujesz sprawnego napędu i 2 paliwa');break
 case 'talk':if(e&&(e.hp<e.max*.33||e.sys[3]<30)&&!e.boss){s.choice='peace'}else S.log(s,'Odmowa • osłab kadłub lub mostek');break
 }
 if(['go','academy','retry'].includes(cmd)){let run=S.start(ship,mode,d,mode==4?today():seed,layout);if(plan.ship===ship&&Y.install(run,plan,true))run.initialPlan=structuredClone(plan);begin(run)}
 else refresh()
})
document.addEventListener('keydown',e=>{if(e.code=='Space'&&s&&!m.open){e.preventDefault();speed=speed?0:1;refresh()}})
document.addEventListener('visibilitychange',()=>{clock=performance.now();if(document.hidden&&s){speed=0;save();refresh()}})
async function init(){
 try{db=await new Promise((ok,no)=>{let r=indexedDB.open('void-command-1',1);r.onblocked=no;setTimeout(no,3000);r.onupgradeneeded=()=>r.result.createObjectStore('runs');r.onsuccess=()=>ok(r.result);r.onerror=no})}catch{}
 home();try{history[0]=await store(0);unlocks=JSON.parse(localStorage.getItem('vc.awards')||'[]');if(!s&&!m.open)home()}catch{toast('Brak dostępu do zapisów')}
 if(import.meta.env.PROD&&'serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>toast('Tryb offline niedostępny'))
}
init()
