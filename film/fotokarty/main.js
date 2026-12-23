const $=id=>document.getElementById(id),num=n=>String(n).padStart(3,'0'),pos=i=>(i%3)*50+'% '+Math.floor(i/3)*50+'%',norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ł','l')
const scales=[[1.4,1.8,2,2.8,3.5,4,5.6,8,11,16,22],[-30,-25,-20,-15,-10,-8,-6,-5,-4,-3,-2,-1,2,4,8,15,30,60,125,160,200,250,320,400,500,640,800,1000,1250,1600,2000,2500,3200,4000,8000],[50,100,200,400,640,800,1600,3200,6400,12800,25600],Array.from({length:86},(_,i)=>2000+i*100)]
let db={},only=false,results=[],c,v
try{db=JSON.parse(localStorage.fotokarty1||'{}')}catch{}
db.likes??=[];db.mine??={}
function save(){try{localStorage.fotokarty1=JSON.stringify(db);return true}catch{alert('Brak dostępu do pamięci. Zmiany pozostaną tylko do zamknięcia strony.');return false}}
const time=t=>t<0?-t:1/t,fmt=(n,i)=>[ 'f/'+n,(n<0?-n:'1/'+n)+' s',String(n),n+' K'][i]
const featured=[91,61,16,161,1,46,51,106,176]
const ordered=[...cards].sort((a,b)=>(featured.indexOf(a.id)+1||999)-(featured.indexOf(b.id)+1||999))
groups.forEach(g=>$('category').add(new Option(g,g)))
function list(){
let cat=$('category').value,query=norm($('q').value.trim())
results=ordered.filter(x=>(!only||db.likes.includes(x.id))&&(!cat||cat===x.cat)&&norm(x.name+' '+x.cat+' '+num(x.id)).includes(query))
$('favorites').classList.toggle('on',only)
$('favorites').textContent=(only?'★ ':'☆ ')+'Ulubione'+(db.likes.length?' '+db.likes.length:'')
$('count').textContent=results.length+' / 180'
$('list').innerHTML=results.map(x=>'<button class="item '+(x===c?'active':'')+'" onclick="openCard('+x.id+')"><span class="thumb" style="--p:'+pos(x.im)+'"></span><span>'+x.name+'<small>'+num(x.id)+' · '+x.cat+(db.likes.includes(x.id)?' ★':'')+'</small></span></button>').join('')||'<p>Brak kart. Wyczyść filtry lub dodaj kartę gwiazdką.</p>'
}
function filters(){$('q').value='';$('category').value='';list()}
$('q').oninput=$('category').onchange=list
$('clear').onclick=()=>{only=false;filters()}
$('favorites').onclick=()=>{only=!only;filters();if(only)$('side').classList.add('open')}
$('browse').onclick=()=>{only=false;filters();$('side').classList.add('open')}
$('close').onclick=()=>$('side').classList.remove('open')
function openCard(id){
c=cards[id-1]||cards[90];let {name,cat,kind:k,base,im}=c
v=[...(db.mine[id]?.values||base)]
let tripod='TNM'.includes(k),action='CP'.includes(k),af=action?'AF-C':('NM'.includes(k)?'MF':'AF-S'),error=k==='C'?'Rozmycie':k==='P'?'Brak ruchu':tripod?'Za ciemno':'Za jasno'
let steps=[c.tip+'.',tripod?'Rozstaw statyw i wyłącz lampę. Użyj wężyka lub samowyzwalacza.':action?'Włącz zdjęcia seryjne i ciągłe ustawianie ostrości.':'Ustaw pojedyncze zdjęcie. Oprzyj łokcie o tułów.',c.focus,k==='P'?'Kontynuuj obrót także po naciśnięciu spustu.':k==='N'?'Powiększ gwiazdy po zdjęciu. Jeśli są kreskami, skróć czas i podnieś ISO.':action?'Zrób krótką serię i sprawdź ostrość przy powiększeniu 100%.':'Zrób próbę i sprawdź na histogramie, czy jasne partie nie tracą szczegółów.']
$('side').classList.remove('open')
$('card').innerHTML=`<div class="row"><div class="tag">${cat} · ${num(c.id)} / 180</div><div class="actions"><button id="prev" aria-label="Poprzednia karta">‹</button><button id="next" aria-label="Następna karta">›</button><button id="star" aria-label="Ulubiona"></button></div></div><h1>${name}</h1>
<div class="hero" style="--p:${pos(im)};--x:35%"><div id="good" class="scene"></div><div class="cover"><div class="scene" style="filter:${k==='C'?'blur(5px)':k==='P'?'grayscale(.8)':tripod?'brightness(.25)':'brightness(1.9)'}"></div></div><span>${k==='P'?'Słaby kolor':error}</span><span>Ustawienia M</span><div class="divider"><b>‹ ›</b></div><input aria-label="Porównaj symulacje" type="range" min="0" max="100" value="35" oninput="this.parentNode.style.setProperty('--x',this.value+'%')"></div>
<div class="tiny">Symulacja na ilustracji poglądowej · Przesuń linię, by porównać jasność lub wygląd kadru.</div>
<section class="panel"><div class="row"><h2>Ustawienia aparatu</h2><button class="link" id="reset">Przywróć startowe</button></div>
<div class="controls"><div class="dial"><b>M</b></div>${['Przysłona','Czas','ISO'].map((l,i)=>`<label>${l}<output id="o${i}"></output><input type="range" aria-label="${l}" id="r${i}" min="0" max="${scales[i].length-1}"></label>`).join('')}</div>
<div class="meta"><div><small>Ostrość</small>${af}</div><div><small>Balans bieli</small><select id="wb" aria-label="Balans bieli">${scales[3].map(n=>'<option value="'+n+'">'+n+' K</option>').join('')}</select></div><div><small>Obiektyw</small>${c.lens} mm</div></div>
<div class="line"><small id="ev"></small><button class="primary" id="keep">Zapisz ustawienia</button></div><div id="notice" role="status"></div></section>
<section class="panel"><h2>Krok po kroku</h2><div class="steps">${steps.map((s,i)=>'<div class="step"><b>'+(i+1)+'</b>'+s+'</div>').join('')}</div>
<details open><summary>Dlaczego te ustawienia?</summary><p>${c.why}</p></details>
<details><summary>Co poprawić, gdy zdjęcie nie wychodzi?</summary><p><b>Za ciemno?</b> Podnieś ISO z ${base[2]} do ${base[2]*2} lub otwórz przysłonę o jeden stopień, jeśli obiektyw na to pozwala.</p><p><b>Za jasno?</b> ${k==='T'||k==='P'?'Przymknij przysłonę lub zastosuj filtr szary, by zachować długość ekspozycji.':'Skróć czas o połowę i ponownie sprawdź jasne partie.'}</p><p><b>Nieostre?</b> ${k==='P'?'Spróbuj 1/125 s i prowadź aparat bez szarpania.':k==='N'?'Sprawdź ostrość gwiazdy na powiększeniu i skróć ekspozycję.':tripod?'Sprawdź stabilność statywu. Wyzwól migawkę bez dotykania korpusu.':action?'Sprawdź, czy śledzenie trzyma obiekt. Skróć czas i podnieś ISO.':'Sprawdź punkt AF i skróć czas, jeśli poruszasz aparatem.'}</p></details>
<details><summary>Co zabrać i jak ustawić aparat?</summary><p>${tripod?'Statyw, pilot i zapasowy akumulator.':action?'Szybką kartę pamięci i zapasowy akumulator.':'Osłonę przeciwsłoneczną i ściereczkę do obiektywu.'} Ogniskowe podano dla pełnej klatki. Dla podobnego kadru na APS-C podziel je przez 1,5 lub 1,6.</p><p>Wybierz tryb ręczny M i wyłącz Auto ISO. AF-S ustawia ostrość raz, AF-C śledzi ruch, MF oznacza ustawianie ręczne. Wartości są punktem wyjścia. Jeśli obiektyw jest ciemniejszy, zwiększ ISO.</p><p>Podgląd obrazuje w przybliżeniu zmianę jasności. Nie symuluje głębi ostrości, szumu ani balansu bieli. Dziewięć przykładowych ilustracji powtarza się na kartach.</p></details>
<details><summary>Moje notatki</summary><textarea id="note" placeholder="Co sprawdziło się w terenie?" maxlength="2000"></textarea><button id="noteSave">Zapisz z ustawieniami</button></details><div class="line"><small>Zapis lokalny w tej przeglądarce</small><button onclick="print()">Drukuj / PDF</button></div></section>`
function update(msg=''){
v.slice(0,3).forEach((n,i)=>{$('r'+i).value=scales[i].indexOf(n);$('o'+i).textContent=fmt(n,i)})
$('wb').value=v[3]
let ev=Math.log2(time(v[1])/time(base[1])*v[2]/base[2]*(base[0]/v[0])**2)
$('ev').textContent='Tryb M · '+(ev>0?'+':'')+ev.toFixed(1)+' EV względem startu'
$('good').style.filter='brightness('+2**(Math.max(-5,Math.min(5,ev))*.55)+')'
$('notice').textContent=msg
}
$('note').value=db.mine[id]?.note||''
$('note').oninput=()=>$('notice').textContent='Niezapisane zmiany'
$('noteSave').onclick=$('keep').onclick=()=>{db.mine[id]={values:[...v],note:$('note').value};if(save()){update('Zapisano na tym urządzeniu');$('noteSave').textContent='Zapisano'}}
$('reset').onclick=()=>{v=[...base];update('Ustawienia startowe · Zapisz, aby zachować zmianę')}
for(let i=0;i<3;i++)$('r'+i).oninput=e=>{v[i]=scales[i][e.target.value];update('Niezapisane zmiany')}
$('wb').onchange=e=>{v[3]=+e.target.value;update('Niezapisane zmiany')}
function mark(){$('star').textContent=db.likes.includes(id)?'★':'☆';list()}
$('star').onclick=()=>{db.likes=db.likes.includes(id)?db.likes.filter(x=>x!==id):[...db.likes,id];save();mark()}
function move(d){let a=results.includes(c)?results:ordered;openCard(a[(a.indexOf(c)+d+a.length)%a.length].id)}
$('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1)
mark();update(db.mine[id]?'Twoje zapisane ustawienia':'');window.scrollTo(0,0)
}
openCard(91)
