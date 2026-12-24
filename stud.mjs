// Device-only, separate from the synced player profile and official scoring.
const names=['Luna','Kasztan','Orion','Atlas','Nela','Figa','Iskra','Hektor','Perła','Rubin'];
const goals=[
 ['Zgrana para','Wykonaj 3 różne czynności w zakładce Opieka.',3,'care'],
 ['Równy rytm','Zmień chód 6 razy w ruchu, zachowując po 5 m odstępu.',6,'pad'],
 ['Bez zrzutki','Pokonaj czysto 5 przeszkód.',5,'pad'],
 ['Leśny szlak','Przejedź 500 m na leśnej pętli.',500,'trail'],
 ['Dolina Wisłoka','Przejedź łącznie 800 m w dolinie.',800,'valley'],
 ['Debiut','Ukończ konkurs.',1,'contest'],
 ['Złota rozeta','Ukończ konkurs bez punktów karnych.',1,'contest'],
 ['Mistrzostwo','Ukończ konkurs na wysokości co najmniej 120 cm bez kar.',1,'contest']
];
const blank=()=>({care:[],counts:goals.map(()=>0),metres:0});
export function advance(h,d){
    if(!(d.metres>=1&&d.seconds>0))return;
    const finish=d.finished&&d.competition,clear=finish&&d.penalties===0;
    const scores=[0,d.transitions,d.clean,d.woodland?d.metres:0,d.valley?d.metres:0,+finish,+clear,+(clear&&d.height>=120)];
    h.metres+=d.metres;
    scores.forEach((v,i)=>h.counts[i]=Math.min(goals[i][2],h.counts[i]+(Number(v)||0)));
}
export function installStud(owner,book,nursery,go,no3d){
    const $=id=>document.getElementById(id);
    let key,state,volatile=false;
    const current=()=>$('career-horse').value||names[0];
    const record=name=>state.riders[name]??=blank();
    const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));volatile=false}catch{volatile=true}render()};
    const read=()=>{
        key='parkur-stud-6:'+JSON.stringify(owner()||null);
        state={riders:{},young:[]};
        try{const data=JSON.parse(localStorage.getItem(key));if(data?.riders&&Array.isArray(data.young))state=data}catch{volatile=true}
        render();
    };
    const element=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n};
    const action=(text,fn)=>{const b=element('button',text);b.type='button';b.onclick=fn;return b};
    book.classList.add('stud');nursery.classList.add('stud');
    nursery.innerHTML='<h3>Hodowla</h3><div class="parents"><label>Klacz<select id="mare"></select></label><label>Ogier<select id="sire"></select></label></div><label>Imię źrebaka<input maxlength="18" id="foal-name" placeholder="Wpisz imię"></label><button id="new-foal" type="button">Dodaj źrebaka</button><p role="status" id="stud-note"></p><div id="foals"></div>';
    for(const [id,ids] of [['mare',[0,4,5,6,8]],['sire',[1,2,3,7,9]]]){
        for(const i of ids)$(id).add(new Option(names[i],i));
    }
    $('new-foal').onclick=()=>{
        const name=$('foal-name').value.trim(),mare=+$('mare').value,sire=+$('sire').value;
        if(!name||[...names,...state.young.map(f=>f.name)].some(x=>x.toLowerCase()===name.toLowerCase())){
            $('stud-note').textContent='Wpisz imię, którego nie ma jeszcze w stajni.';return
        }
        const coat=(mare+sire+state.young.length)%2?mare:sire;
        state.young.push({name,mare,sire,coat,age:0,walk:0});
        $('foal-name').value='';save();
    };
    function render(){
        const name=current(),h=record(name),won=h.counts.filter((v,i)=>v>=goals[i][2]).length;
        const storage=volatile?'Zapis niedostępny. Postęp tylko do zamknięcia gry.':'Postęp na tym urządzeniu · po zakończeniu jazdy';
        book.replaceChildren(element('h3',name+' · '+won+' z 8 odznak'),element('p',storage));
        goals.forEach(([title,desc,limit,mode],i)=>{
            const row=element('article',''),done=h.counts[i]>=limit;
            const line=element('strong',title+' · '+(done?'Zdobyto':Math.floor(h.counts[i])+' / '+limit));
            const meter=element('progress','');meter.max=limit;meter.value=h.counts[i];meter.setAttribute('aria-label',title);
            row.append(line,meter,element('p',desc));
            if(!done)row.append(action(({care:'Opieka',pad:'Trening',trail:'Las',valley:'Dolina',contest:'Zawody'})[mode],()=>go(mode)));
            book.append(row);
        });
        $('stud-note').textContent=storage+'. Każde 300 m z jednym z rodziców to kolejny etap dorastania. Młode konie pozostają w stajni.';
        const list=$('foals');list.replaceChildren();
        for(const f of [...state.young].reverse()){
            const row=element('article','');
            row.append(element('strong',f.name+' · '+['Źrebię','Roczniak','Dwulatek','Trzylatek'][f.age]),
                element('p',names[f.mare]+' × '+names[f.sire]+' · podobieństwo do konia '+names[f.coat]));
            if(f.age<3){
                const m=element('progress','');m.max=300;m.value=f.walk;m.setAttribute('aria-label','Rozwój');
                row.append(m,element('p',Math.ceil(300-f.walk)+' m do kolejnego etapu'));
            }
            if(!no3d)row.append(action('Zobacz w 3D',()=>window.dispatchEvent(new CustomEvent('parkur:young',{detail:f}))));
            list.append(row);
        }
        $('new-foal').disabled=state.young.length>=12;
        if($('new-foal').disabled)$('stud-note').textContent+=' Wszystkie 12 boksów jest zajętych.';
    }
    window.addEventListener('parkur:profile',read);
    window.addEventListener('parkur:horse',()=>queueMicrotask(render));
    window.addEventListener('parkur:care',({detail:{name,action}})=>{
        const h=record(name);
        if(!h.care.includes(action)){h.care.push(action);h.counts[0]=Math.min(3,h.care.length);save()}
    });
    window.addEventListener('parkur:finish',({detail:d})=>{
        if(!names.includes(d.horse)||!(d.metres>=1&&d.seconds>0))return;
        advance(record(d.horse),d);
        for(const f of state.young)if(f.age<3&&[names[f.mare],names[f.sire]].includes(d.horse)){
            f.walk+=d.metres;
            while(f.walk>=300&&f.age<3){f.walk-=300;f.age++}
        }
        save();
    });
    read();
}
