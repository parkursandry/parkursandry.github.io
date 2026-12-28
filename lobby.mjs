import {character,characters,chooseCharacter} from './rider.mjs';
import {installStud} from './stud.mjs';import {onlineName} from './rank.mjs';
// Keep the game's controls and event listeners intact. Each control has one home.
const $=id=>document.getElementById(id),menu=$('menu'),q=s=>menu.querySelector(s)
const node=(tag,cls='',text='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=text;return el}
const button=(text,action,cls='')=>{const b=node('button',cls,text);b.type='button';b.onclick=action;return b}
const symbols={
 ride:'M3 19h18M5 19l2-7-2-3 6-6 2 4 6 4-2 4-5-1-2 5M10 9h.1',
 barn:'M2 21V10l4-5 6-3 6 3 4 5v11H2Zm6 0v-9h8v9M8 12l8 9m0-9-8 9m3-14h2',
 award:'M7 3h10v6a5 5 0 0 1-10 0V3ZM7 5H3v2q0 5 5 5m9-7h4v2q0 5-5 5m-4 2v6m-5 1h10',
 gear:'M3 10a9 9 0 0 1 18 2v2H3Zm0 4H1m5 0 3 6h6l3-6M12 3v4',
 star:'m12 2 3 6.5 7 1-5 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5-5 7-1z',
 settings:'M3 6h5m5 0h8M3 18h10m5 0h3M3 12h10m5 0h3M8 4h5v4H8zM13 10h5v4h-5zM13 16h5v4h-5z',
 person:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 7 0 0 1 16 0',
 back:'m15 5-7 7 7 7',next:'m9 6 6 6-6 6',home:'m2 11 10-9 10 9m-17-2v12h14V9M10 21v-7h4v7'
}
function icon(name){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true')
 const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',symbols[name]);svg.append(path);return svg
}
const original=[...menu.querySelectorAll(':scope > details.accordion')]
const [series,profile,stable,academy,world,ranking,contest,equipment,controls,rules]=original
const hero=q('.yard-sign'),top=q('.topline'),footer=q('.menu-footer'),version=q('.game-version')
const sections={
 ride:['Jazda','Trening i wyprawy',[['pad','Padok'],['trail','Wyprawy'],['scene','Sceneria'],['build','Edytor']]],
 barn:['Stajnia','Konie i opieka',[['choose','Konie'],['care','Opieka'],['fitness','Rozwój'],['farm','Ośrodek'],['nursery','Hodowla']]],
 award:['Zawody','Konkursy i puchary',[['contest','Konkurs'],['cup','Puchar'],['series','Sezon'],['club','Klub']]],
 gear:['Postać i sprzęt','Jeździec, strój, siodło',[['avatar','Postać'],['rider','Strój'],['tack','Sprzęt konia']]],
 star:['Kariera','Postępy i wyniki',[['career','Postępy'],['badges','Odznaki'],['history','Historia'],['ranking','Ranking'],['contract','Kontrakt']]],
 settings:['Ustawienia','Gra i pomoc',[['game','Opcje gry'],['keys','Sterowanie'],['rules','Zasady']]],
 person:['Profil jeźdźca','',[['profile','Profil']]]
}
const pages={},newPages=[]
function page(key,...children){
 const box=node('section','room');box.dataset.room=key
 box.append(...children);newPages.push(box);pages[key]=box;return box
}
const field=id=>$(id).closest('label'),studio=id=>$(id).closest('.studio')
const title=t=>node('h3','room-title',t),note=t=>node('p','room-note',t)
const goto=(text,area,tab)=>button(text,()=>open(area,tab),'soft-link')
const weather=q('.world-options'),modes=q('.feature-modes'),rideOptions=q('.contest-card .ride-options')
const horsePicker=field('career-horse'),horseTraining=q('.academy-card .horse-fold')
const status=$('stable-status'),money=node('span','balance')
const careMsg=$('care-message'),graphics=field('quality'),photo=$('photo')
const rankHeading=$('career-achievements').previousElementSibling
const historyText=$('career-achievements').nextElementSibling
const gearLabels=[...equipment.querySelectorAll('.equipment-fields label')]
const season=$('season-event'),club=q('.club-events')
const modeInfo=$('mode-detail'),riderLicence=$('rider-licence')
const arenaMode=$('arena-mode'),training=$('training'),comp=$('competition'),cup=$('cup')
const trainingOptions=node('div','ride-options')
const hiddenModes=node('div');hiddenModes.hidden=true;hiddenModes.append(training,comp,cup,arenaMode)
trainingOptions.append($('lesson-label'),field('surface'))
const pad=page('pad',title('Trening na padoku'),trainingOptions,modeInfo,goto('Zmień scenerię i pogodę','ride','scene'))
page('trail',title('Wybierz wyprawę'),modes,$('trail-choice'),$('ghost-option'),$('special-mode-detail'),goto('Pogoda i pora dnia','ride','scene'))
const tripHint=node('p','mode-detail')
tripHint.textContent='Wybierz parkur, aby zakończyć wyprawę. Możesz też zmienić samą pogodę lub porę dnia.'
page('scene',field('venue'),tripHint,weather,season)
page('build',title('Własny parkur'),note('Ustaw przeszkody, wczytaj zapisany układ lub wygeneruj nowy. Po zapisaniu wrócisz do jazdy.'),$('open-editor'))
pages.choose=stable
stable.querySelector('.accordion-body').prepend(photo)
const care=page('care',$('horse-welfare'),q('.care-actions'),careMsg)
const fitness=page('fitness',$('fitness-plan'),studio('discipline'),$('horse-work'),$('horse-skills'),$('horse-history').closest('details'),horseTraining)
const farm=page('farm',$('farm-summary'),studio('farm-name'),studio('buy-horse'),$('horse-overview').closest('details'))
const eventBox=contest.querySelector('.accordion-body');eventBox.querySelector('.modes').hidden=true
q('.config-heading').remove()
eventBox.prepend(rideOptions);eventBox.append(modeInfo,$('competition-prep'))
pages.contest=pages.cup=contest
pages.series=series
page('club',club);club.open=true
pages.tack=pages.rider=equipment
page('career',$('career-summary'),rankHeading,$('career-achievements'),$('last-training'),riderLicence)
page('history',historyText,field('period'),$('ai-ranking'))
pages.ranking=ranking
page('contract',title('Sponsor'),$('patron'),$('sponsor'))
const performanceReport=node('p','room-note','Wydajność: brak pomiaru. Rozpocznij jazdę na co najmniej 3 sekundy.');performanceReport.id='performance-report';
page('game',graphics,performanceReport,field('ride-style'),field('gentle-controls'),version)
pages.keys=controls;pages.rules=rules;pages.profile=profile
profile.querySelector('.accordion-body').append(status,$('stable-import'))
const studioPage=page('avatar')
const preview=node('canvas','character-preview')
preview.width=620;preview.height=398;preview.setAttribute('role','img')
const turns=node('div','avatar-buttons'),sex=node('div','avatar-buttons'),options=node('div','avatar-options')
const caption=node('p','avatar-status')
let yaw=162
const last=[0,4]
last[Number(character.male)]=character.id
const avatarShortcut=goto('Zmień postać','gear','avatar')
function previewRider(changed=false){
 const a=character
 avatarShortcut.textContent='Postać · '+a.name
 preview.setAttribute('aria-label','Portret 3D · '+a.name)
 for(const [i,b] of [...sex.children].entries())b.setAttribute('aria-pressed',String(i===Number(a.male)))
 for(const b of turns.children)b.setAttribute('aria-pressed',String((b.dataset.angle===''?null:Number(b.dataset.angle))===yaw))
 for(const [i,b] of [...options.children].entries()){
   const item=characters[i+Number(a.male)*4]
   b.textContent=item.name;b.dataset.avatar=item.id
   b.setAttribute('aria-pressed',String(item===a))
   b.style.setProperty('--swatch',item.skin)
 }
 window.dispatchEvent(new CustomEvent('parkur:portrait',{detail:{canvas:preview,angle:yaw,changed}}))
}
function pick(id){
 const saved=chooseCharacter(id)
 last[Number(character.male)]=id
 caption.textContent=character.name+(saved?' · wybrano dla wszystkich koni':' · wybór na czas tej sesji')
 previewRider(true)
}
for(const [i,label] of ['Kobieta','Mężczyzna'].entries())sex.append(button(label,()=>pick(last[i])))
for(let i=0;i<4;i++)options.append(button('',e=>pick(Number(e.currentTarget.dataset.avatar))))
for(const [label,angle] of [['Przód',180],['Półprofil',142],['Profil',90],['Sylwetka',null]]){
 const b=button(label,()=>{yaw=angle;previewRider()});b.dataset.angle=angle===null?'':angle;turns.append(b)
}
caption.setAttribute('aria-live','polite');caption.textContent=character.name+' · jedna postać dla wszystkich koni'
studioPage.append(sex,preview,turns,options,caption,goto('Dobierz strój i fryzurę','gear','rider'))
avatarShortcut.textContent='Postać · '+character.name
profile.querySelector('.accordion-body').prepend(avatarShortcut)
const badges=page('badges'),nursery=page('nursery')
const common=node('div','horse-context');common.append(horsePicker,money)
const bar=node('div','lobby-bar'),heading=node('h2','lobby-title'),nav=node('nav','room-nav')
heading.tabIndex=-1;nav.setAttribute('aria-label','Zakładki')
const back=button('Menu',home,'return');back.prepend(icon('back'))
bar.append(back,heading)
const deck=node('nav','deck');deck.setAttribute('aria-label','Menu główne')
const personal=goto('Profil','person');personal.prepend(icon('person'))
top.querySelector('span:nth-child(2)').textContent='KLUB JEŹDZIECKI'
top.insertBefore(personal,$('share-game'))
const saddle=button('',()=>open('barn','choose'),'saddle')
const horseName=node('strong'),horseLine=node('span'),horseText=node('span')
horseText.append(node('small','','Wybrany koń'),horseName)
saddle.append(icon('ride'),horseText,node('span','edit-horse','Zmień'),icon('next'))
const deckButtons={}
for(const [id,[name,hint]] of Object.entries(sections)){
 if(id==='person')continue
 const tile=button('',()=>open(id),'tile')
 tile.dataset.tile=id
 const text=node('span');text.append(node('strong','',name),node('small','',hint))
 tile.append(icon(id),text);deck.append(tile);deckButtons[id]=tile
}
const line=node('div','launch-meta')
const changeHorse=button('',()=>open('barn','choose'))
line.append(changeHorse,horseLine);footer.prepend(line)
const warning=note('Do jazdy potrzebna jest obsługa WebGL. Możesz nadal przeglądać menu i zajmować się końmi.')
warning.classList.add('graphics-warning')
const offlineGraphics=menu.dataset.noGraphics==='true'
warning.hidden=!offlineGraphics
if(offlineGraphics){
 for(const id of ['photo','open-editor','open-walk','open-warmup','season-start','week60','week90','three-phase','club-invite','play']){
 const b=$(id);if(!b)continue;b.disabled=true;b.inert=true
 }
}
const returnToRide=button('Wróć do jazdy',()=>pressed('cup')?open('award','cup'):pressed('competition')?open('award','contest'):open('ride',currentRide()),'resume-choice')
const homeElements=[hero,top,$('share-message'),$('share-link'),saddle,deck,$('santa-event')]
const hub=node('div','hub');hub.append(...homeElements)
menu.prepend(hub,bar,nav,common,warning,hiddenModes)
footer.before(...newPages,returnToRide)
for(const card of original){card.removeAttribute('name');card.classList.add('room');card.open=false;card.hidden=true}
menu.classList.add('lobby')
let active='',tab='',lastButton=null
const pressed=id=>$(id).getAttribute('aria-pressed')==='true'
const terrain=()=>['trail','valley','pony'].find(id=>pressed(id+'-mode'))
const currentRide=()=>terrain()?'trail':'pad'
function refresh(){
 const name=q('.horse[aria-pressed=true] .name')?.textContent||$('career-horse').value||'Wybierz konia'
 horseName.textContent=name;deckButtons.gear.querySelector('small').textContent=character.name+' · strój i siodło';changeHorse.textContent=name+' · zmień'
 const where=terrain()
 tripHint.hidden=!where
 const destination=where==='trail'?$('itinerary').selectedOptions[0].textContent:where?$(where+'-mode').textContent:$('venue').disabled?'Padok':$('venue').selectedOptions[0]?.textContent
 const activity=pressed('cup')?'Puchar Sandry':pressed('competition')?'Konkurs':!where&&$('lesson').value?'Lekcja':''
 horseLine.textContent=[activity,destination].filter(Boolean).join(' · ')
 money.textContent=($('career-summary').children[3]?.querySelector('strong')?.textContent||'0')+' monet'
}
function home(){
 const previous=lastButton;active='';tab='';display()
 previous?.focus({preventScroll:true});menu.scrollTop=0
}
function open(area,which){
 if(!active)lastButton=area==='person'?personal:deckButtons[area]
 active=area
 tab=which||(area==='ride'?currentRide():area==='award'&&pressed('cup')?'cup':sections[area][2][0][0])
 if(['pad','build','contest','cup'].includes(tab)){
   if(terrain())arenaMode.click()
   if(tab==='build'&&$('lesson').value){$('lesson').value='';$('lesson').dispatchEvent(new Event('change'))}
   if(tab==='contest')comp.click()
   else if(tab==='cup')cup.click()
   else training.click()
 }
 if(tab==='trail'&&(!terrain()||!pressed('training')))$( (terrain()||'trail')+'-mode').click()
 if(tab==='pad')pad.insertBefore(modeInfo,pad.lastElementChild)
 if(tab==='contest'||tab==='cup')eventBox.insertBefore(modeInfo,$('competition-prep'))
 if(tab==='tack'||tab==='rider')gearLabels.forEach((l,i)=>l.hidden=(i<2)!==(tab==='tack'))
 display()
 if(tab==='avatar'){preview.hidden=offlineGraphics;previewRider()}
 heading.focus({preventScroll:true});menu.scrollTop=0
}
function display(){
 const start=!active,shown=pages[tab];warning.hidden=!offlineGraphics||!start&&!['ride','award'].includes(active)
 menu.dataset.area=active||'home';menu.dataset.tab=tab
 hub.hidden=!start;bar.hidden=start;nav.hidden=start||active==='person'
 common.hidden=![care,fitness,farm,badges].includes(shown)
 for(const p of [...original,...newPages]){
   const selected=p===shown
   p.hidden=!selected
   if(p.tagName==='DETAILS'&&p.open!==selected)p.open=selected
 }
 if(!start){
   const [label,,items]=sections[active];heading.textContent=label
   nav.replaceChildren(...items.map(([id,text])=>{
    const b=button(text,()=>open(active,id));b.setAttribute('aria-pressed',String(tab===id));return b
   }))
 }
 footer.hidden=!start&&!['pad','trail','scene','build','contest','cup'].includes(tab)
 returnToRide.hidden=!['choose','care','fitness','farm','tack','rider','avatar'].includes(tab)
 refresh()
}
menu.addEventListener('change',()=>queueMicrotask(refresh))
menu.addEventListener('click',()=>queueMicrotask(refresh))
window.addEventListener('parkur:horse',()=>queueMicrotask(refresh))
new MutationObserver(refresh).observe($('career-summary'),{childList:true})
new MutationObserver(()=>{if(!menu.hidden)home()}).observe(menu,{attributes:true,attributeFilter:['hidden']})
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&active&&!menu.hidden&&!menu.inert&&!document.querySelector('dialog[open]')){e.preventDefault();home()}
})
if($('club-invite'))open('award','club');else display()

// Reveal the completed layout in one paint, including direct club invitations.
menu.inert=false
document.documentElement.removeAttribute('data-starting')
document.getElementById('startup')?.remove()
installStud(onlineName,badges,nursery,mode=>{
 if(mode==='care')return open('barn','care')
 if(mode==='contest')return open('award','contest')
 if(mode==='pad')return open('ride','pad')
 if(mode==='trail'){$('itinerary').value='classic';$('itinerary').dispatchEvent(new Event('change'))}
 $(mode+'-mode').click()
 open('ride','trail')
},offlineGraphics||new URLSearchParams(location.search).has('classic'))
