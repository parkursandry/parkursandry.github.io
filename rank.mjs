import {board as valleyBoard} from './cross-country.mjs';
const API = 'https://ranking-parkuru-sandry.flowyfox259.chatgpt.site';
const $ = id => document.getElementById(id);
const key = 'parkur-online-profile-v1';
let profile;
try { profile = JSON.parse(localStorage.getItem(key)); } catch {}
let recent = valleyBoard+':sim:sand', page = 0, requestNumber = 0;

async function api(path, body, token=profile?.token) {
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
async function refresh(list=false) {
    const n=++requestNumber, sel=$('rank-board');
    try {
        if(list) {
            const {boards}=await api('/boards');if(n!==requestNumber)return;
            const choice=sel.value||recent;
            sel.replaceChildren(...[...new Set([choice,recent,valleyBoard+':sim:sand','valley:sim:sand','trail:sim:sand','pony:sim:sand','arena-0-60-0-standard:sim:sand',...boards])].map(b=>new Option(label(b),b)));
            sel.value=choice;
        }
        const data=await api('/table?board='+encodeURIComponent(sel.value)+'&page='+page);
        if(n!==requestNumber)return;
        $('rank-rows').replaceChildren(...data.rows.map(r=>{
            const tr=document.createElement('tr');
            for(const val of [r.place,r.name,r.faults,seconds(r.ms)]){const cell=document.createElement('td');cell.textContent=val;tr.append(cell);}
            return tr;
        }));
        $('rank-note').textContent=data.total?(place(data)||'Liczba graczy: '+data.total):'Jeszcze nikt nie ukończył tej trasy w tej kategorii.';
        $('rank-prev').disabled=page===0;$('rank-next').disabled=(page+1)*25>=data.total;
    } catch(e){if(n===requestNumber){$('rank-rows').replaceChildren();$('rank-note').textContent=errorText(e);}}
}
$('rank-board').onchange=()=>{page=0;refresh();};
$('rank-refresh').onclick=()=>refresh(true);
$('rank-prev').onclick=()=>{if(page){page--;refresh();}};
$('rank-next').onclick=()=>{page++;refresh();};
document.querySelector('.ranking-card').addEventListener('toggle',e=>{if(e.target.open){page=0;refresh(true);}});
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
