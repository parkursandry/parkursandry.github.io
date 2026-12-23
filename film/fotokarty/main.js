const $=id=>document.getElementById(id),num=n=>String(n).padStart(3,'0'),norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ł','l')
const scales=[[1.4,1.8,2,2.2,2.5,2.8,3.2,3.5,4,4.5,5,5.6,6.3,7.1,8,9,10,11,13,14,16,18,20,22],[-30,-25,-20,-15,-10,-8,-6,-5,-4,-3,-2,-1,2,4,8,15,20,25,30,40,50,60,80,100,125,160,200,250,320,400,500,640,800,1000,1250,1600,2000,2500,3200,4000,8000],[50,100,125,160,200,250,320,400,500,640,800,1000,1250,1600,2000,2500,3200,4000,5000,6400,8000,10000,12800,16000,20000,25600],Array.from({length:86},(_,i)=>2000+i*100)]
let db={},only=false,results=[],c,v
try{db=JSON.parse(localStorage.fotokarty1||'{}')}catch{}
db.likes??=[];db.mine??={}
function save(){try{localStorage.fotokarty1=JSON.stringify(db);return true}catch{alert('Brak dostępu do pamięci. Zmiany pozostaną tylko do zamknięcia strony.');return false}}
const time=t=>t<0?-t:1/t,fmt=(n,i)=>[ 'f/'+n,(n<0?-n:'1/'+n)+' s',String(n),n+' K'][i]
const ordered=guides
const groupFor=id=>guides[Math.floor((id-1)/5)]
const img=i=>'url(field-'+Math.floor(i/12)+'.webp)'
const point=i=>[0,50,100][i%3]+'% '+[0,33.3333,66.6667,100][Math.floor(i%12/3)]+'%'
const inGroup=(g,x)=>g.examples.some(a=>x(a.id))
groups.forEach(g=>$('category').add(new Option(g,g)))
function list(){
let cat=$('category').value,query=norm($('q').value.trim())
results=ordered.filter(x=>(!only||inGroup(x,id=>db.likes.includes(id)))&&(!cat||cat===x.cat)&&norm([x.title,x.cat,x.light,num(x.i+1),x.lens,x.kind==='C'?'ruch sport AF-C':x.kind==='P'?'panoramowanie ruch':'', 'TNML'.includes(x.kind)?'statyw':'', x.i===10?'konie jeździectwo parkur':x.i===9?'siatkówka sport hala':x.i===18?'astro astrofotografia gwiazdy':'',...x.examples.map(a=>a.name)].join(' ')).includes(query))
$('favorites').classList.toggle('on',only)
$('favorites').textContent=(only?'★ ':'☆ ')+'Ulubione'+(db.likes.length?' '+guides.filter(g=>inGroup(g,id=>db.likes.includes(id))).length:'')
for(const t of ['prev','next'])$(t).disabled=!results.length||results.length===1&&results[0]===c
$('count').textContent=results.length+' / '+guides.length
$('list').innerHTML=results.map(x=>'<button class="item '+(x===c?'active':'')+'" onclick="choose('+x.id+')"><span class="thumb" style="--p:'+point(x.i)+';--img:'+img(x.i)+'"></span><span>'+x.title+'<small>'+fmt(x.base[0],0)+' · '+fmt(x.base[1],1)+' · ISO '+x.base[2]+(inGroup(x,id=>db.likes.includes(id))?' ★':'')+'</small></span></button>').join('')||'<p>Brak kart. Wyczyść filtry lub dodaj kartę gwiazdką.</p>'
}
function filters(){$('q').value='';$('category').value='';list()}
$('q').oninput=$('category').onchange=list
$('clear').onclick=()=>{only=false;filters()}
$('favorites').onclick=()=>{only=!only;filters();$('side').classList.add('open')}
$('browse').onclick=()=>{list();$('side').classList.add('open')}
$('close').onclick=()=>$('side').classList.remove('open')
function choose(id){
const g=groupFor(id),q=norm($('q').value.trim())
const eligible=g.examples.filter(a=>!only||db.likes.includes(a.id))
openCard((eligible.find(a=>q&&norm(a.name).includes(q))||eligible[0]||g).id)
}
function openCard(id){
c=groupFor(id)
let {title:name,cat,kind:k,base,i}=c
v=[...(db.mine[id]?.values||base)]
let tripod='TNML'.includes(k),action='CP'.includes(k),af=action?'AF-C':('NMHL'.includes(k)?'MF':'AF-S')
let steps=[id===c.id?c.advice:cards[id-1].tip+".",tripod?'Rozstaw statyw i wyłącz lampę. Użyj wężyka lub samowyzwalacza.':action?'Włącz zdjęcia seryjne i ciągłe ustawianie ostrości.':'Ustaw pojedyncze zdjęcie. Oprzyj łokcie o tułów.',c.focus,k==='P'?'Kontynuuj obrót także po naciśnięciu spustu.':i===20?'Jeżeli zorza traci kształt, skróć czas i skoryguj ISO.':k==='N'?'Powiększ gwiazdy po zdjęciu. Jeśli są kreskami, skróć czas i podnieś ISO.':action?'Zrób krótką serię i sprawdź ostrość przy powiększeniu 100%.':'Zrób próbę i sprawdź na histogramie, czy jasne partie nie tracą szczegółów.']
$('side').classList.remove('open')
$('card').innerHTML=`<div class="row"><div class="tag">${cat} · ${num(i+1)} / 036</div><div class="actions"><button id="prev" aria-label="Poprzednia karta">‹</button><button id="next" aria-label="Następna karta">›</button><button id="star" aria-label="Ulubiony przykład"></button></div></div><h1>${name}</h1><div id="chosen">Przykład · ${cards[id-1].name}${db.mine[id]?" · Własne ustawienia":""}</div>
<div class="viewer">
<div class="hero" id="frame" style="--img:${img(i)};--p:${point(i)};--x:50%">
<div id="good" class="scene"><div id="temperature"></div></div>
<div class="cover"><div class="scene" id="reference"></div></div>
<div class="divider"><b>‹ ›</b></div>
<div class="badge left" id="before"></div><div class="badge right" id="after"></div>
<input type="range" id="wipe" aria-label="Granica porównania" min="0" max="100" value="50" hidden>
</div>
<div class="filmbar"><div><div class="location">${c.light}</div><div id="reading"></div></div>
<button id="compare" aria-pressed="false" aria-controls="frame" aria-describedby="instruction">Porównaj</button></div>
<div id="instruction" role="status"></div>
</div>
<section class="panel camera">
<div class="row"><h2>Ustawienia aparatu</h2><button class="link" id="reset">Przywróć startowe</button></div>
<div class="controls"><div class="dial"><b>M</b></div>${['Przysłona','Czas','ISO'].map((l,i)=>`<label>${l}<output id="o${i}"></output><input type="range" aria-label="${l}" id="r${i}" min="0" max="${scales[i].length-1}"></label>`).join('')}</div>
<div class="meta"><div><small>Ostrość</small>${af}</div><div><small>Balans bieli</small><select id="wb" aria-label="Balans bieli">${scales[3].map(n=>'<option value="'+n+'">'+n+' K</option>').join('')}</select></div><div><small>Obiektyw</small>${c.lens} mm</div></div>
<div class="fineprint">Ilustracja AI · Symulacja jasności i balansu bieli</div><div id="hint"></div><div class="line"><small id="ev"></small><button class="primary" id="keep">Zapisz ustawienia</button></div><div id="notice" role="status"></div></section>
<section class="panel examples"><label class="example">Przykład<select id="example" aria-label="Przykład">${c.examples.map(a=>'<option value="'+a.id+'" '+(a.id===id?'selected':'')+'>'+a.name+(db.likes.includes(a.id)?' ★':'')+(db.mine[a.id]?' • zapis':'')+'</option>').join('')}</select></label><p id="tip">${id===c.id?cards[id-1].tip+".":c.advice}</p>
<small>Ustawienia startowe dotyczą techniki. Każdy przykład ma osobny zapis i gwiazdkę.</small></section><section class="panel tools"><h2>Narzędzia w terenie</h2>
<details><summary>Odczytaj ustawienia ze zdjęcia</summary><p>Wybierz oryginalny JPEG. Zdjęcie pozostaje na urządzeniu.</p><input type="file" id="photo" accept=".jpg,.jpeg,image/jpeg"><p id="metadata" role="status"></p><small>Odczyt za pomocą <a href="https://github.com/exif-js/exif-js">Exif.js</a> · <a href="LICENSE-exif.txt">MIT</a></small></details>
<details><summary>Głębia ostrości i ogniskowa</summary>
<label>Matryca<select id="sensor"><option value="1">Pełna klatka</option><option value="1.5">APS-C ×1,5</option><option value="1.6">APS-C ×1,6</option><option value="2">Micro 4/3</option></select></label>
<div class="pair"><label>Ogniskowa (mm)<input type="number" id="mm" min="4" max="2000" value="${c.mm}"></label><label>Odległość (m)<input type="number" id="dist" step="any" min="0.05" value="${cat==='Makro'?0.45:cat==='Portret'?3:10}"></label></div>
<p id="depth"></p><small>Podaj rzeczywistą ogniskową. Obliczenie orientacyjne dla cienkiej soczewki, krążek rozproszenia 0,03 mm podzielony przez mnożnik matrycy. Przy makro wynik może być niedokładny.</small></details>
<details><summary>Filtr ND i czas naświetlania</summary><p>Ustaw suwakiem czas zmierzony bez filtra. Zachowaj przysłonę i ISO.</p><select aria-label="Filtr ND" id="nd">${[1,2,3,4,5,6,7,8,9,10,11,12,15,16].map(n=>'<option value="'+n+'" '+(n===6?'selected':'')+'>ND'+(n===10?1000:2**n)+' · '+n+' EV</option>').join('')}</select><p id="ndout"></p></details>
</section>
<section class="panel"><h2>Krok po kroku</h2><div class="steps">${steps.map((s,i)=>'<div class="step"><b>'+(i+1)+'</b>'+s+'</div>').join('')}</div>
<details open><summary>Dlaczego te ustawienia?</summary><p>${c.why}</p></details>
<details><summary>Co poprawić, gdy zdjęcie nie wychodzi?</summary><p><b>Za ciemno?</b> Podnieś ISO z ${base[2]} do ${base[2]*2} lub otwórz przysłonę o jeden stopień, jeśli obiektyw na to pozwala.</p><p><b>Za jasno?</b> ${k==='T'||k==='P'?'Przymknij przysłonę lub zastosuj filtr szary, by zachować długość ekspozycji.':'Skróć czas o połowę i ponownie sprawdź jasne partie.'}</p><p><b>Nieostre?</b> ${k==='P'?'Spróbuj 1/125 s i prowadź aparat bez szarpania.':k==='N'?'Sprawdź ostrość gwiazdy na powiększeniu i skróć ekspozycję.':tripod?'Sprawdź stabilność statywu. Wyzwól migawkę bez dotykania korpusu.':action?'Sprawdź, czy śledzenie trzyma obiekt. Skróć czas i podnieś ISO.':'Sprawdź punkt AF i skróć czas, jeśli poruszasz aparatem.'}</p></details>
<details><summary>Co zabrać i jak ustawić aparat?</summary><p>${tripod?'Statyw, pilot i zapasowy akumulator.':action?'Szybką kartę pamięci i zapasowy akumulator.':'Osłonę przeciwsłoneczną i ściereczkę do obiektywu.'} Ogniskowe podano dla pełnej klatki. Dla podobnego kadru na APS-C podziel je przez 1,5 lub 1,6.</p><p>Wybierz tryb ręczny M i wyłącz Auto ISO. AF-S ustawia ostrość raz, AF-C śledzi ruch, MF oznacza ustawianie ręczne. Wartości są punktem wyjścia. Jeśli obiektyw jest ciemniejszy, zwiększ ISO.</p><p>Podgląd na ilustracji AI przybliża jasność i temperaturę barwową. Nie symuluje ruchu, głębi ostrości ani szumu. </p></details>
<details><summary>Moje notatki</summary><textarea id="note" placeholder="Co sprawdziło się w terenie?" maxlength="2000"></textarea><button id="noteSave">Zapisz z ustawieniami</button></details><div class="line"><small>Zapis lokalny w tej przeglądarce</small><button onclick="print()">Drukuj / PDF</button></div></section>`
function update(msg=''){
v.slice(0,3).forEach((n,i)=>{$('r'+i).value=scales[i].indexOf(n);$('o'+i).textContent=fmt(n,i)})
$('wb').value=v[3]
let ev=Math.log2(time(v[1])/time(base[1])*v[2]/base[2]*(base[0]/v[0])**2)
$('ev').textContent='Tryb M · '+(ev>0?'+':'')+ev.toFixed(1)+' EV względem startu'
preview(ev)
$('notice').textContent=msg
calc()
const target=v[2]*2**(-ev)
const closest=scales[2].reduce((a,b)=>Math.abs(Math.log2(b/target))<Math.abs(Math.log2(a/target))?b:a)
$('hint').textContent=Math.abs(ev)<.12?'Punkt wyjścia • '+c.light+'. Sprawdź histogram po zdjęciu próbnym.':(ev>0?'Jaśniej':'Ciemniej')+' niż na starcie. '+(target<50||target>25600?'Aby wrócić do jasności startowej, zmień też czas lub przysłonę.':'Dla jasności startowej przy tej przysłonie i czasie wybierz ISO ≈ '+closest+'.')

}
const preview=setupPreview(base)
setupTools(id)
$('note').value=db.mine[id]?.note||''
$('note').oninput=()=>$('notice').textContent='Niezapisane zmiany'
$('noteSave').onclick=$('keep').onclick=()=>{db.mine[id]={values:[...v],note:$('note').value};if(save()){$('chosen').textContent='Przykład · '+cards[id-1].name+' · Własne ustawienia';refreshOptions();update('Zapisano na tym urządzeniu');$('noteSave').textContent='Zapisano'}}
$('reset').onclick=()=>{v=[...base];update('Ustawienia startowe · Zapisz, aby zachować zmianę')}
for(let i=0;i<3;i++)$('r'+i).oninput=e=>{v[i]=scales[i][e.target.value];update('Niezapisane zmiany')}
$('wb').onchange=e=>{v[3]=+e.target.value;update('Niezapisane zmiany')}
function refreshOptions(){for(const o of $('example').options){const n=+o.value;o.textContent=cards[n-1].name+(db.likes.includes(n)?' ★':'')+(db.mine[n]?' • zapis':'')}}
function mark(){refreshOptions();$('star').setAttribute('aria-pressed',String(db.likes.includes(id)));$('star').textContent=db.likes.includes(id)?'★':'☆';list()}
$('star').onclick=()=>{db.likes=db.likes.includes(id)?db.likes.filter(x=>x!==id):[...db.likes,id];save();mark()}
function move(d){if(results.length)choose(results.includes(c)?results[(results.indexOf(c)+d+results.length)%results.length].id:results[0].id)}
$('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1)
mark();update(db.mine[id]?'Twoje zapisane ustawienia':'');window.scrollTo(0,0);const active=$('list').querySelector('.active');if(active)$('list').scrollTop=active.offsetTop-$('list').clientHeight/2
}
openCard(1)
