import {mountMarket} from './academy.mjs';
import {api,onlineName} from './rank.mjs';
import {stableStore,rebase} from './stable-sync.mjs';
const KEY='parkur-sandry-profile-v2';
const horseNames=['Luna','Kasztan','Orion','Atlas','Nela','Figa','Iskra','Hektor','Perła','Rubin'];
const defaults=()=>({version:2,farm:0,xp:0,coins:120,rides:0,wins:0,medals:[],selected:'Luna',mode:'arena',weather:'clear',daytime:'day',horses:Object.fromEntries(horseNames.map((name,i)=>[name,{hunger:82,thirst:84,grooming:75,hooves:78,tacked:false,trust:35+i*4,fitness:42+i*3,skill:30+i*5,temperament:['spokojny','zrównoważony','energiczny','cierpliwy','odważny','wesoły','czujna','opanowany','łagodna','żywiołowy'][i]}])),history:[]});
function normalize(data){
    const base=defaults();
    const result={...base,...data,horses:{}};
    for(const name of horseNames){
        const h={...base.horses[name],seconds:0,metres:0,rides:0,precision:15,courage:20,recent:[],...data?.horses?.[name]};
        if(!data?.horses?.[name]?.recent){
            const previous=(data?.history||[]).filter(r=>r.horse===name);
            h.recent=previous.slice(-6);h.rides=previous.length;
        }
        result.horses[name]=h;
    }
    return result;
}
function stored(key){try{return JSON.parse(localStorage.getItem(key));}catch{return null;}}
let state,store,owner;
const save=()=>store.save();
const $=id=>document.getElementById(id);
const level=()=>Math.floor(state.xp/250)+1;
const rank=()=>['Szkółka','Treningi','Pierwsze zawody','Liga regionalna','Liga krajowa','Zawody międzynarodowe','Puchar świata','Finał mistrzostw','Własny ośrodek'][Math.min(8,level()-1)];
const clamp=n=>Math.max(0,Math.min(100,Math.round(n)));
function horse(){return state.horses[state.selected]||state.horses.Luna}
function meter(label,value){value=Math.round(Number(value)||0);return `<div><small>${label}</small><strong>${value}%</strong><meter min="0" max="100" value="${value}"></meter></div>`}
function season(){const m=new Date().getMonth()+1;if(m===12)return {name:'Zimowy Festiwal',text:'Świąteczne przejazdy i podwójne doświadczenie w grudniu.',bonus:2};if(m>=6&&m<=8)return {name:'Letni Puchar',text:'Wakacyjny sezon terenowy: dodatkowe punkty za czyste przejazdy.',bonus:1.4};if(m===10)return {name:'Jesienny Rajd',text:'Jesienne dekoracje i wyzwanie odwagi konia.',bonus:1.3};return {name:'Wiosenna Akademia',text:'Sezon treningowy: szybszy rozwój zaufania.',bonus:1.2}}
const trainingLabels={fitness:'Kondycja',skill:'Technika skoku',precision:'Dokładność',courage:'Pewność w terenie'};
const fmt=n=>Number(n).toLocaleString('pl-PL',{maximumFractionDigits:1});
const duration=sec=>sec<60?Math.floor(sec)+' s':Math.floor(sec/60)+' min';
const picker=$('career-horse');
picker.replaceChildren(...horseNames.map(n=>new Option(n,n)));
function chooseHorse(name){$('horse-'+horseNames.indexOf(name))?.click();}
picker.onchange=()=>chooseHorse(picker.value);
const market=mountMarket($,()=>state,save,render);
function render(){
    market();
    const summaryBox=$('career-summary'), xp=String(state.xp);
    if(summaryBox.dataset.xp!==xp){
        summaryBox.dataset.xp=xp;
        window.dispatchEvent(new Event('parkur:xp'));
    }
    const h=horse();
    $('discipline').value=String(h.plan||0);
    $('fitness-plan').textContent='Regeneracja '+Math.round(h.rest??100)+'% · wykonane cele '+(h.goals||0)+' · premia za cel 10 XP';
    $('recover').disabled=(h.rest??100)>=100||state.coins<5;
    picker.value=state.selected;
    $('patron').textContent=state.contract===1?'Kontrakt • Złota Podkowa · 12 monet za zawody bez kar':state.contract===2?'Kontrakt • Leśny Szlak · 6 monet za teren od 1 km':'Wybierz wirtualnego sponsora. Możesz go zmienić przed kolejną jazdą.';
    $('sponsor').textContent=state.contract===1?'Wybierz Leśny Szlak':'Wybierz Złotą Podkowę';
    const farm=Math.min(4,state.farm||0),cost=(farm+1)*100;
    $('farm-name').value=h.nickname||'';
    $('farm-summary').textContent=(h.nickname||state.selected)+' · '+['Szkółka','Stajnia z padokiem','Ujeżdżalnia','Klub sportowy','Ośrodek mistrzowski'][farm]+' · premia do XP '+farm*5+'%';
    $('expand').textContent=farm===4?'Pełna rozbudowa':'Rozbuduj · '+cost+' monet';
    $('expand').disabled=farm===4||state.coins<cost;
    for(const [i,n] of horseNames.entries()){
        const label=$('horse-'+i)?.querySelector('.name');
        if(label)label.textContent=state.horses[n].nickname||n;
    }
    const summary=[['Poziom',level()],['Ranga',rank()],['Doświadczenie',state.xp+' XP'],['Monety',state.coins],['Przejazdy',state.rides],['Do awansu',level()*250-state.xp+' XP']];
    $('career-summary').replaceChildren(...summary.map(([label,value])=>{
        const cell=document.createElement('div'),small=document.createElement('small'),strong=document.createElement('strong');
        small.textContent=label;strong.textContent=value;cell.append(small,strong);return cell;
    }));
    $('horse-welfare').innerHTML=meter('Sytość',h.hunger)+meter('Nawodnienie',h.thirst)+meter('Czystość',h.grooming)+meter('Kopyta',h.hooves)+meter('Zaufanie',h.trust);
    $('horse-skills').innerHTML=Object.entries(trainingLabels).map(([key,label])=>meter(label,h[key])).join('');
    $('horse-work').textContent=state.selected+' · '+h.temperament+' · '+duration(h.seconds)+' w ruchu · '+fmt(h.metres/1000)+' km · przejazdy: '+h.rides;
    $('stable-stats').textContent=state.selected+' · kondycja '+fmt(h.fitness)+'% · skoki '+fmt(h.skill)+'% · teren '+fmt(h.courage)+'%';
    $('horse-history').replaceChildren(...(h.recent.length?[...h.recent].reverse():[null]).map(row=>{
        const li=document.createElement('li');
        li.textContent=row?new Date(row.at).toLocaleDateString('pl-PL')+' · '+row.course+' · '+(row.note||duration(row.time)):'Pierwszy trening jeszcze przed Wami.';
        return li;
    }));
    $('horse-overview').replaceChildren(...horseNames.map(name=>{
        const li=document.createElement('li'),btn=document.createElement('button'),h=state.horses[name];
        btn.textContent=name+' · skoki '+fmt(h.skill)+'% · teren '+fmt(h.courage)+'% · '+duration(h.seconds);
        btn.onclick=()=>{chooseHorse(name);picker.focus();};li.append(btn);return li;
    }));
    $('career-achievements').textContent=state.medals.length?state.medals.join(' · '):'Pierwszy medal czeka w zawodach.';
    $('season-event').textContent=season().name+' · '+season().text;
    renderRanking();
}
function refreshState(){
    state=store.state;
    if(!$('menu').hidden && horseNames.includes(state.selected) && $('horse-'+horseNames.indexOf(state.selected))?.getAttribute('aria-pressed')!=='true')chooseHorse(state.selected);
    render();
}
function oldStable(){return stored('parkur-stable-v3/guest')?.state || stored(KEY);}
function importAvailable(){
    const previous=oldStable();
    return !!owner && !state.importedStable && !stored('parkur-stable-imported') && !!previous && (previous.rides>0 || !!stored(KEY) || previous.coins!==120);
}
function openStable(){
    store?.close();owner=onlineName();$('last-training').hidden=true;$('care-message').textContent='';
    store=stableStore({name:owner,initial:!owner && stored(KEY)?normalize(stored(KEY)):normalize(defaults()),normalize,api,onChange:refreshState,
        onStatus:text=>{$('stable-status').textContent=text;$('stable-import').hidden=!importAvailable();}});
    $('stable-status').textContent=owner?'Stajnia gracza '+owner:'Stajnia gościa · zapis na tym urządzeniu';
    $('stable-import').hidden=true;refreshState();void store.sync();
}
$('stable-import').onclick=()=>{
    if(!importAvailable())return;
    const imported=rebase(normalize(defaults()),normalize(oldStable()),state);
    Object.assign(state,imported,{importedStable:true});
    localStorage.setItem('parkur-stable-imported',JSON.stringify(owner));
    $('stable-import').hidden=true;refreshState();save();
};
window.addEventListener('parkur:profile',openStable);
window.addEventListener('online',()=>store.sync());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)store.sync();});
setInterval(()=>{if(!document.hidden)store.sync();},60000);
openStable();
function renderRanking() {
    const days=Number($('period').value),start=new Date();start.setHours(0,0,0,0);start.setDate(start.getDate()-days+1);
    const entries = state.history.filter(r=>!days||r.at>=start.getTime()).reverse().map(result => {
        const item = document.createElement('li');
        item.textContent = `${result.course} · ${result.horse} · ${result.penalties} pkt · ${result.time.toFixed(2).replace('.', ',')} s`;
        return item;
    });
    $('ai-ranking').replaceChildren(...entries);
}
const costs={feed:8,water:0,groom:0,hooves:4,tack:0};
document.querySelectorAll('[data-care]').forEach(btn=>btn.onclick=()=>{const action=btn.dataset.care,h=horse(),cost=costs[action];if(state.coins<cost){$('care-message').textContent='Brakuje monet. Zdobądź je podczas jazdy.';return}state.coins-=cost;if(action==='feed')h.hunger=clamp(h.hunger+22);if(action==='water')h.thirst=clamp(h.thirst+25);if(action==='groom')h.grooming=clamp(h.grooming+28);if(action==='hooves')h.hooves=clamp(h.hooves+30);if(action==='tack')h.tacked=!h.tacked;h.trust=clamp(h.trust+2);window.dispatchEvent(new CustomEvent('parkur:care',{detail:{name:state.selected,action}}));$('care-message').textContent=action==='tack'?(h.tacked?'Koń jest osiodłany i gotowy.':'Zdjęto sprzęt po jeździe.'):'Opieka wykonana. Zaufanie konia wzrosło.';render();save()});
function mode(value) {
    state.mode = value;
    for (const id of ['valley','trail', 'pony', 'arena']) {
        $(id + '-mode').setAttribute('aria-pressed', String(id === value));
    }
    const descriptions = {
        arena: 'Klasyczny parkur, lekcje i zawody.',
        valley: 'Przejeżdżaj między białym słupkiem po lewej a czerwonym po prawej. Za brodem czekają wzgórza, krzyżujące się ścieżki, trzy pnie i trzy rowy na całej trasie.',
        trail: 'Między bramkami możesz zjechać w las. Strzałka prowadzi z powrotem na szlak.',
        pony: 'Slalom na czas. Przejedź między słupkami każdej bramki po kolei.'
    };
    $('special-mode-detail').textContent = descriptions[value];
    $('trail-choice').hidden = value !== 'trail';
    $('ghost-option').hidden = value !== 'valley';
    if (value !== 'arena') $('training').click();
    window.dispatchEvent(new Event('parkur:terrain'));
    if (value === 'pony') $('horse-5')?.click();
    save();
}
['valley','trail','pony','arena'].forEach(x=>$(x+'-mode').onclick=()=>mode(x));
function environment() {
    document.body.classList.remove(`weather-${state.weather}`, `daytime-${state.daytime}`);
    state.weather = $('weather').value;
    state.daytime = $('daytime').value;
    document.body.classList.add(`weather-${state.weather}`, `daytime-${state.daytime}`);
    $('surface').dispatchEvent(new Event('change'));
    save();
}
$('weather').value=state.weather;$('daytime').value=state.daytime;$('weather').onchange=environment;$('daytime').onchange=environment;environment();mode(state.mode);
window.addEventListener('parkur:horse',e=>{if(state.selected!==e.detail.horse){state.selected=e.detail.horse;render();save();}});
window.addEventListener('parkur:start', ({ detail }) => {
    const horse = state.horses[detail.horse];
    if (!horse) return;
    const energy = (horse.hunger + horse.thirst + horse.fitness) / 300;
    const preparation = (horse.trust + horse.skill + horse.hooves + horse.grooming) / 400;
    detail.fords=horse.fords || 0;
    detail.temperament=horse.temperament;
    detail.readiness = 0.87 + energy * 0.10 + (horse.rest??100)*.0005;
    detail.jumpConfidence = 0.92 + preparation * 0.16 + (horse.tacked ? 0.03 : 0);

});
window.addEventListener('parkur:finish',({detail:d})=>{
    const h=state.horses[d.horse];if(!h||!d.seconds)return;
    const goal=[d.metres>=500,d.clean>=3,d.transitions>=6][h.plan||0];
    h.rest=clamp((h.rest??100)-d.metres/125-d.attempts*.4);
    if(goal){h.goals=(h.goals||0)+1;state.xp+=10}
    const gains={
        fitness:d.metres/(d.terrain?340:620)+d.climb/40,
        skill:d.attempts*.09+d.clean*.42,
        precision:d.transitions*.08+d.figures*.38,
        courage:d.terrain?d.metres/950+d.terrainClears*.65:0
    };
    const changes=[];
    for(const [key,amount] of Object.entries(gains)){
        const before=h[key];h[key]=Math.min(100,before+amount);
        if(h[key]-before>=.05)changes.push(trainingLabels[key]+' +'+fmt(h[key]-before));
    }
    h.seconds+=d.seconds;h.metres+=d.metres;h.rides++;
    const clean=d.finished && !d.penalties;
    const xp=Math.max(1,Math.round((d.seconds/12+d.clean*2+(d.finished?12:0)+(clean?6:0))*season().bonus*(1+.05*Math.min(4,state.farm||0))*(h.purchased===true?1.05:1)));
    state.xp+=xp;state.coins+=Math.max(1,Math.round(xp/4));state.rides++;
    h.trust=Math.min(100,h.trust+d.seconds/200+(clean?.5:0));
    h.hunger=Math.max(0,h.hunger-d.seconds/80);h.thirst=Math.max(0,h.thirst-d.seconds/60);
    if(clean && d.competition){
        state.wins++;
        const medal=d.height>=120?'🏆 Grand Prix':d.height>=90?'🥇 Złoto':'🥈 Rozeta';
        if(!state.medals.includes(medal))state.medals.push(medal);
    }
    const premium=state.contract===1&&clean&&d.competition?12:state.contract===2&&d.terrain&&d.metres>=1000?6:0;
    state.coins+=premium;
    const note=(goal?'Cel treningu +10 XP · ':'')+(premium?'Premia +'+premium+' monet · ':'')+duration(d.seconds)+' w ruchu'+(d.attempts?' · czyste przeszkody: '+d.clean+'/'+d.attempts:'')+(changes.length?' · '+changes.join(', '):'');
    const row={id:crypto.randomUUID(),at:Date.now(),horse:d.horse,course:d.course,time:d.time,penalties:d.penalties,note};
    h.recent=[...h.recent,row].slice(-6);state.history=[...state.history,row].slice(-20);
    $('training-feedback').hidden=false;$('training-feedback').textContent=d.horse+' · '+note;
    $('care-message').textContent=d.horse+' · '+note;
    $('last-training').textContent=d.horse+' · '+note;$('last-training').hidden=false;
    render();save();
});
render();

window.addEventListener('parkur:ford',({detail})=>{
    const h=state.horses[detail.horse];
    if(h){h.fords=(h.fords || 0)+1;save();}
});

function expandFarm(){
    const n=state.farm||0,cost=100*(n+1);
    if(n>=4||state.coins<cost)return;
    state.coins-=cost;state.farm=n+1;render();save();
}
$('expand').onclick=expandFarm;
$('nickname').onclick=()=>{
    const nickname=$('farm-name').value.trim().slice(0,18);
    horse().nickname=nickname;render();save();
};

$('period').onchange=renderRanking;
$('sponsor').onclick=()=>{state.contract=state.contract===1?2:1;render();save()};

$('discipline').onchange=()=>{horse().plan=Number($('discipline').value);save()};
$('recover').onclick=()=>{
 const h=horse();if(state.coins<5||(h.rest??100)>=100)return;
 state.coins-=5;h.rest=clamp(h.rest+25);render();save();
};

window.addEventListener('parkur:round',()=>{state.xp+=250;render();save()});
