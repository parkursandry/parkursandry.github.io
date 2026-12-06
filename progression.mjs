const KEY='parkur-sandry-profile-v2';
const horseNames=['Luna','Kasztan','Orion','Atlas','Nela','Figa'];
const defaults=()=>({version:2,xp:0,coins:120,rides:0,wins:0,medals:[],selected:'Luna',mode:'arena',weather:'clear',daytime:'day',horses:Object.fromEntries(horseNames.map((name,i)=>[name,{hunger:82,thirst:84,grooming:75,hooves:78,tacked:false,trust:35+i*4,fitness:42+i*3,skill:30+i*5,temperament:['spokojny','zrównoważony','energiczny','cierpliwy','odważny','wesoły'][i]}])),history:[]});
function load(){try{const saved=JSON.parse(localStorage.getItem(KEY)||'null');return saved?.version===2?{...defaults(),...saved,horses:{...defaults().horses,...saved.horses}}:defaults()}catch{return defaults()}}
const state=load();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}};
const $=id=>document.getElementById(id);
const level=()=>Math.floor(state.xp/250)+1;
const rank=()=>['Debiutant','Jeździec klubowy','Zawodnik regionalny','Zawodnik krajowy','Grand Prix'][Math.min(4,level()-1)];
const clamp=n=>Math.max(0,Math.min(100,Math.round(n)));
function horse(){return state.horses[state.selected]||state.horses.Luna}
function meter(label,value){return `<div><small>${label}</small><strong>${value}%</strong><meter min="0" max="100" value="${value}"></meter></div>`}
function season(){const m=new Date().getMonth()+1;if(m===12)return {name:'Zimowy Festiwal',text:'Świąteczne przejazdy i podwójne doświadczenie w grudniu.',bonus:2};if(m>=6&&m<=8)return {name:'Letni Puchar',text:'Wakacyjny sezon terenowy: dodatkowe punkty za czyste przejazdy.',bonus:1.4};if(m===10)return {name:'Jesienny Rajd',text:'Jesienne dekoracje i wyzwanie odwagi konia.',bonus:1.3};return {name:'Wiosenna Akademia',text:'Sezon treningowy: szybszy rozwój zaufania.',bonus:1.2}}
function render(){const h=horse(),need=level()*250-state.xp;$('career-summary').innerHTML=`<div><small>Poziom</small><strong>${level()}</strong></div><div><small>Ranga</small><strong>${rank()}</strong></div><div><small>Doświadczenie</small><strong>${state.xp} XP</strong></div><div><small>Monety</small><strong>${state.coins} 🟡</strong></div><div><small>Przejazdy</small><strong>${state.rides}</strong></div><div><small>Do awansu</small><strong>${need} XP</strong></div>`;$('horse-welfare').innerHTML=meter('Sytość',h.hunger)+meter('Nawodnienie',h.thirst)+meter('Czystość',h.grooming)+meter('Kopyta',h.hooves)+meter('Zaufanie',h.trust)+meter('Kondycja',h.fitness)+`<div><small>Umiejętności</small><strong>${h.skill}%</strong></div><div><small>Temperament</small><strong>${h.temperament}</strong></div>`;const ev=season();$('season-event').innerHTML=`<strong>${ev.name}</strong><br>${ev.text}`;$('career-achievements').innerHTML=`<p><strong>Medale:</strong> ${state.medals.length?state.medals.join(' · '):'Pierwszy medal czeka w zawodach.'}</p>`;renderRanking();save()}
function renderRanking() {
    const entries = state.history.slice().reverse().map(result => {
        const item = document.createElement('li');
        item.textContent = `${result.course} · ${result.horse} · ${result.penalties} pkt · ${result.time.toFixed(2).replace('.', ',')} s`;
        return item;
    });
    $('ai-ranking').replaceChildren(...entries);
}
const costs={feed:8,water:0,groom:0,hooves:4,tack:0};
document.querySelectorAll('[data-care]').forEach(btn=>btn.onclick=()=>{const action=btn.dataset.care,h=horse(),cost=costs[action];if(state.coins<cost){$('care-message').textContent='Brakuje monet. Zdobądź je podczas jazdy.';return}state.coins-=cost;if(action==='feed')h.hunger=clamp(h.hunger+22);if(action==='water')h.thirst=clamp(h.thirst+25);if(action==='groom')h.grooming=clamp(h.grooming+28);if(action==='hooves')h.hooves=clamp(h.hooves+30);if(action==='tack')h.tacked=!h.tacked;h.trust=clamp(h.trust+2);$('care-message').textContent=action==='tack'?(h.tacked?'Koń jest osiodłany i gotowy.':'Zdjęto sprzęt po jeździe.'):'Opieka wykonana. Zaufanie konia wzrosło.';render()});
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
window.addEventListener('parkur:horse',e=>{state.selected=e.detail.horse;render()});
window.addEventListener('parkur:start', ({ detail }) => {
    const horse = state.horses[detail.horse];
    if (!horse) return;
    const energy = (horse.hunger + horse.thirst + horse.fitness) / 300;
    const preparation = (horse.trust + horse.skill + horse.hooves + horse.grooming) / 400;
    detail.fords=horse.fords || 0;
    detail.temperament=horse.temperament;
    detail.readiness = 0.92 + energy * 0.10;
    detail.jumpConfidence = 0.92 + preparation * 0.16 + (horse.tacked ? 0.03 : 0);
    horse.hunger = clamp(horse.hunger - 2);
    horse.thirst = clamp(horse.thirst - 3);
    render();
});
window.addEventListener('parkur:finish',e=>{const d=e.detail,h=horse(),care=(h.hunger+h.thirst+h.grooming+h.hooves)/400;const clean=d.finished&&d.penalties===0;let xp=Math.round((d.finished?35:12)+(clean?30:0)+(d.competition?25:0));xp=Math.round(xp*season().bonus*care);state.xp+=xp;state.coins+=Math.max(5,Math.round(xp/4));state.rides++;h.trust=clamp(h.trust+(d.finished?3:1));h.fitness=clamp(h.fitness+2);h.skill=clamp(h.skill+(clean?2:1));h.hunger=clamp(h.hunger-5);h.thirst=clamp(h.thirst-7);if(clean&&d.competition){state.wins++;const medal=d.height>=120?'🏆 Grand Prix':d.height>=90?'🥇 Złoto':'🥈 Rozeta';if(!state.medals.includes(medal))state.medals.push(medal)}state.history.push({horse:d.horse,time:d.time,penalties:d.penalties,course:d.course,at:Date.now()});state.history=state.history.slice(-20);render()});
render();

window.addEventListener('parkur:ford',({detail})=>{
    const h=state.horses[detail.horse];
    if(h){h.fords=(h.fords || 0)+1;save();}
});
