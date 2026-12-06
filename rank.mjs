import {board as valleyBoard} from './cross-country.mjs';
const API = 'https://ranking-parkuru-sandry.flowyfox259.chatgpt.site';
const $ = id => document.getElementById(id);
const key = 'parkur-online-profile-v1';
let profile;
try { profile = JSON.parse(localStorage.getItem(key)); } catch {}
let recent = valleyBoard+':sim:sand', page = 0, requestNumber = 0;

export async function api(path, body, token=profile?.token) {
    const headers = {};
    if (token) headers['X-Parkur-Session'] = 'Bearer ' + token;
    if (body) headers['Content-Type'] = 'application/json';
    const res = await fetch(API+path,{method:body?'POST':'GET',headers,body:body?JSON.stringify(body):undefined,cache:'no-store',signal:AbortSignal.timeout(15000)});
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Nie udało się połączyć z rankingiem.');
    return data;
}
function errorText(e) {return e instanceof TypeError || /timeout|json/i.test(e.name+' '+e.message) ? 'Brak połączenia z rankingiem. Spróbuj ponownie.' : e.message;}
function showProfile() {
    const name=$('player-name');
    name.readOnly=!!profile;
    if(profile) name.value=profile.name;
    $('rank-register').hidden=!!profile;
    $('rank-restore').hidden=!!profile;
    $('rank-secret').hidden=!profile?.code;
    $('rank-code').textContent=profile?.code || '';
}
function saveProfile(data) {
    profile=data;
    showProfile();
    window.dispatchEvent(new Event("parkur:profile"));
    try { localStorage.setItem(key,JSON.stringify(data)); }
    catch { $('rank-status').textContent='Profil działa do zamknięcia gry. Zapisz kod odzyskiwania.';return; }
    $('rank-status').textContent='Grasz w rankingu jako '+data.name+'.';
}
function profileAction(button,action) {
    button.onclick=async()=>{
        button.disabled=true;
        try { await action(); } catch(e){$('rank-status').textContent=errorText(e);}
        finally {button.disabled=false;}
    };
}
profileAction($('rank-register'),async()=>{
    saveProfile(await api('/players',{name:$('player-name').value},null));
    $('rank-secret').open=true;
});
profileAction($('rank-recover'),async()=>{
    const code=$('rank-input-code').value.replace(/[\s-]/g,'').toLowerCase();
    const data=await api('/recover',{code},null);
    saveProfile({...data,code});$('rank-input-code').value='';
});
showProfile();
const routeNames={valley:'Dolina Wisłoka · dawna trasa',trail:'Leśna pętla',pony:'Pony games'};
function label(board) {
    const [route,style,surface]=board.split(':');
    const [,idx,height,layout,format]=route.split('-');
    const kind=route.slice(('arena-'+idx+'-'+height+'-'+layout+'-').length);
    const cup=['Otwarcie sezonu','Puchar Stajni','Memoriał Podków','Próba Galopu','Półfinał Pucharu','Finał Pucharu Sandry'];
    const name=route===valleyBoard?'Dolina Wisłoka · wzgórza':route.startsWith("week-")?"Weekend "+route.slice(5,15)+" · "+route.split("-").at(-1)+" cm":route.startsWith("duel-")?"Wyzwanie znajomych · "+route.slice(5,11):routeNames[route] || ((format==='cup'?cup[idx]:['Pierwsze skoki','Rytm i zakręty','Wielki parkur'][idx])||'Konkurs')+' · '+height+' cm · układ '+(+layout+1)+' · '+({cup:'puchar',final:'rozgrywka',special:'dwie fazy','jump-off':'kwalifikacje',standard:'konkurs'}[kind]||'konkurs');
    return name+' · '+(style==='sim'?'symulacja':'asysta')+' · '+({sand:'piasek',wet:'mokre',indoor:'hala'}[surface]);
}
const seconds=ms=>(ms/1000).toLocaleString('pl-PL',{minimumFractionDigits:2,maximumFractionDigits:2})+' s';
function place(data) {
    const m=data.mine;if(!m)return '';
    const a=data.above;
    let msg='Twoje miejsce: '+m.place+' z '+data.total+'.';
    if(a) msg+=a.faults===m.faults?' Do miejsca wyżej brakuje '+seconds(m.ms-a.ms)+'.':' Zawodnik wyżej ma o '+(m.faults-a.faults)+' pkt karnych mniej.';
    return msg;
}
const venueNames={valley:'Dolina Wisłoka',trail:'Leśna pętla',pony:'Pony games',arena:'Parkur',week:'Puchar weekendowy',duel:'Wyzwania znajomych'};
function venueOf(board){
    const route=board.split(':')[0];
    return route===valleyBoard?'valley':route.split('-')[0];
}
const venues=$('rank-venue'),boards=$('rank-board');
venues.replaceChildren(new Option('Ranking ogólny','all'),...Object.entries(venueNames).map(([id,name])=>new Option(name,id)));
let known=[];
function setBoards(){
    const previous=boards.value,venue=venues.value;
    const available=[...new Set([recent,valleyBoard+':sim:sand','valley:sim:sand','trail:sim:sand','pony:sim:sand','arena-0-60-0-standard:sim:sand',...known])].filter(b=>venueOf(b)===venue);
    $('rank-variant').hidden=venue==='all';
    boards.replaceChildren(new Option('Wszystkie warianty · punkty',''),...available.map(b=>new Option(label(b),b)));
    if(available.includes(previous))boards.value=previous;
}
function scoreDetails(row){
    const detail=document.createElement('details'),summary=document.createElement('summary');
    summary.textContent=row.name;detail.append(summary);
    const list=document.createElement('ul');
    for(const p of row.parts){
        const item=document.createElement('li');
        item.textContent=label(p.board)+' · '+p.points+' pkt';
        list.append(item);
    }
    detail.append(list);return detail;
}
async function refresh(list=false){
    const n=++requestNumber,venue=venues.value;
    const note=$('rank-note'),body=$('rank-rows'),head=$('rank-columns');
    const ranked=()=>venue==='all'||!boards.value;
    const heading=()=>{
        head.replaceChildren(...(ranked()?['Miejsce','Gracz i jego wyniki','Punkty']:['Miejsce','Gracz','Kary','Czas']).map(name=>{
            const h=document.createElement('th');h.textContent=name;return h;
        }));
    };
    body.replaceChildren();$('rank-mine').replaceChildren();note.textContent='Pobieranie wyników…';heading();
    $('rank-prev').disabled=$('rank-next').disabled=true;
    try{
        if(list && venue!=='all'){
            const result=await api('/boards');if(n!==requestNumber)return;
            known=result.boards;setBoards();heading();
        }
        const aggregate=ranked();
        const data=await api(aggregate?'/league?venue='+venue+'&page='+page:'/table?board='+encodeURIComponent(boards.value)+'&page='+page);
        if(n!==requestNumber)return;
        for(const r of data.rows){
            const tr=document.createElement('tr');
            for(const value of aggregate?[r.place,scoreDetails(r),r.points]:[r.place,r.name,r.faults,seconds(r.ms)]){
                const td=document.createElement('td');td.append(value instanceof Node?value:document.createTextNode(String(value)));tr.append(td);
            }
            body.append(tr);
        }
        note.textContent=!data.total?'Jeszcze nikt nie ukończył przejazdu w tej klasyfikacji.':aggregate?
            (data.mine?'Twoje miejsce: '+data.mine.place+' z '+data.total+' · '+data.mine.points+' pkt. ':'')+'Dotknij pseudonimu, żeby zobaczyć źródła punktów.':
            (place(data)||'Liczba graczy: '+data.total);
        if(aggregate && data.mine){
            const mine=scoreDetails(data.mine);mine.firstChild.textContent='Moje punkty · '+data.mine.points;
            $('rank-mine').append(mine);
        }
        $('rank-prev').disabled=page===0;$('rank-next').disabled=(page+1)*25>=data.total;
    }catch(e){if(n===requestNumber){note.textContent=errorText(e);$('rank-prev').disabled=page===0;}}
}
venues.onchange=()=>{page=0;setBoards();refresh(true);};
boards.onchange=()=>{page=0;refresh();};
$('rank-refresh').onclick=()=>refresh(true);
$('rank-prev').onclick=()=>{if(page){page--;refresh();}};
$('rank-next').onclick=()=>{page++;refresh();};
document.querySelector('.ranking-card').addEventListener('toggle',e=>{if(e.target.open){page=0;refresh(true);}});
setBoards();
let activeRun;
export function beginRank(board) {
    activeRun=null;
    $('rank-result').textContent='';$('rank-retry').hidden=true;
    if(!board)return null;
    recent=board;
    if(!profile)return null;
    const token=profile.token;
    const ticket=api('/start',{board},token).then(d=>d.id,()=>null);
    activeRun={ticket,token};
    return activeRun;
}
export async function endRank(run,time,penalties) {
    if(!run || run.sending || run.done)return;
    run.sending=true;
    const out=$('rank-result'),retry=$('rank-retry');
    const id=await run.ticket;
    if(run!==activeRun)return;
    if(!id){out.textContent='Przejazd poza rankingiem. Przy starcie zabrakło połączenia.';run.sending=false;return;}
    out.textContent='Zapisywanie wyniku…';
    try {
        const data=await api('/finish',{id,ms:Math.round(time*1000),faults:penalties},run.token);
        run.done=true;if(run!==activeRun)return;out.textContent=place(data);retry.hidden=true;
    } catch(e){if(run!==activeRun)return;out.textContent=errorText(e);retry.hidden=false;retry.onclick=()=>endRank(run,time,penalties);}
    finally{run.sending=false;}
}
export const onlineName=()=>profile?.name;
