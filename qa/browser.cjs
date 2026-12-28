const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});
 try{
 const errors=[];
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 page.setDefaultTimeout(150000);
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)});
 await page.route('https://**',r=>r.abort());
 const click=id=>page.evaluate(id=>document.getElementById(id).click(),id);
 const snap=name=>page.screenshot({path:name+'.png'});
 // Hold back the layout module to reproduce a cold start on a slow connection.
 let release;
 const delayed=new Promise(resolve=>{release=resolve});
 await page.route('**/lobby.mjs',async route=>{await delayed;await route.continue()},{times:1});
 const navigation=page.goto(process.env.URL||'http://127.0.0.1:8212/');
 try{
    await page.locator('#menu > details.accordion').first().waitFor({state:'attached',timeout:15000});
    await page.locator('#startup').waitFor({state:'visible',timeout:10000});
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))));
    assert.equal(await page.locator('#menu').isVisible(),false);
    assert.equal(await page.locator('#menu').evaluate(e=>e.inert),true);
    assert.equal(await page.locator('#menu :visible').count(),0);
    await snap('phone-start');
 }finally{release()}
 await navigation;
 assert.equal(await page.locator('#startup').count(),0);
 assert.equal(await page.locator('#ride-diagnostics').isHidden(),true);
 assert.equal(await page.locator('#menu').evaluate(e=>e.inert),false);
 console.log('Cold start with delayed lobby OK');
 await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
 const tap=async selector=>{
    const loc=page.locator(selector);
    await loc.waitFor({state:'visible',timeout:12000});
    await loc.tap({timeout:15000});
 };
 const tile=area=>tap('[data-tile="'+area+'"]');
 const tab=async label=>{
    await page.locator('.room-nav').getByRole('button',{name:label,exact:true}).tap({timeout:12000});
    assert.equal(await page.locator('.room-nav [aria-pressed=true]').textContent(),label);
 };
 const menu=()=>tap('.lobby-bar .return');
 const single=async selector=>{
    assert.equal(await page.locator('#menu > .room:visible').count(),1);
    assert.ok(await page.locator(selector).isVisible(),selector);
    assert.ok(await page.locator('#menu').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
 };
 await page.locator('.deck').waitFor({state:'visible',timeout:12000});
 assert.equal(await page.locator('.deck button').count(),6);
 assert.equal(await page.locator('#menu > .room:visible').count(),0);
 await snap('phone');
 await tap('.topline .soft-link');await single('#player-name');await menu();
 await tile('settings');await single('#quality');await tab('Sterowanie');await single('.room:visible .help-intro');await tab('Zasady');await menu();
 await tile('star');await single('#career-summary');await tab('Historia');await single('#period');await tab('Kontrakt');await single('#sponsor');await menu();
 await tile('barn');await single('#horses');await tab('Opieka');await single('#horse-welfare');await tab('Rozwój');await single('#horse-skills');await tab('Konie');
 await click('photo');await page.selectOption('#yard-horse','3');
 await page.locator('#atlas-compare').waitFor({state:'visible'});await click('atlas-compare');
 await page.waitForFunction(()=>document.querySelector('#yard-view').dataset.model==='triposr');
 assert.equal(await page.locator('#atlas-compare').getAttribute('aria-pressed'),'true');
 await snap('atlas-triposr');await click('atlas-compare');
 assert.equal(await page.locator('#yard-view').getAttribute('data-model'),'game');
 assert.equal(await page.locator('#yard-view').getAttribute('data-tack'),'fitted');
 assert.ok(['full','low'].includes(await page.locator('#yard-view').getAttribute('data-tack-lod')));
 await click('next-horse');await click('in-saddle');await snap('barn');await click('leave-yard');
 assert.equal(await page.locator('#horses button').count(),10);
 await menu();await tile('award');await single('#format');await tab('Puchar');await single('#cup-board');
 await tab('Klub');await single('#club-horse');await tab('Sezon');await single('#season-start');
 assert.ok(await page.locator('#play').isHidden());
 await tap('#season-start');await page.waitForTimeout(600);await snap('season');assert.ok(await page.locator('#ride-exit').isVisible());await click('ride-exit');await click('panel-menu');
 await tile('barn');await single('#horses');await page.waitForTimeout(500);await snap('herd');
 await tap('#horse-9');await tab('Ośrodek');await single('#farm-name'); 
 await page.evaluate(()=>{document.querySelector('#farm-name').value='Topaz'});
 await click('nickname');await click('expand');
 await menu();await tile('gear');await single('.character-preview');
 assert.equal(await page.locator('[data-avatar]').count(),6);
 await tap('[data-avatar="9"]');assert.equal(await page.evaluate(()=>localStorage.getItem('parkur-avatar-v1')),'9');
 await tap('[data-room=avatar] .avatar-buttons:first-child button:nth-child(2)');
 await tap('[data-avatar="6"]');
 assert.equal(await page.locator('[data-avatar="6"]').getAttribute('aria-pressed'),'true');
 assert.equal(await page.evaluate(()=>localStorage.getItem('parkur-avatar-v1')),'6');
 await tap('[data-room=avatar] .avatar-buttons:first-child button:first-child');
 assert.equal(await page.locator('[data-avatar="9"]').getAttribute('aria-pressed'),'true');
 await tap('[data-avatar="0"]');assert.equal(await page.locator('[data-avatar="0"]').getAttribute('aria-pressed'),'true');
 await tab('Sprzęt konia');await single('#gear-saddle');assert.ok(await page.locator('#gear-helmet').isHidden());
 await tab('Strój');await single('#gear-helmet');assert.ok(await page.locator('#gear-saddle').isHidden());await page.evaluate(()=>{for(const id of ['hair','vest','gloves','boots','helmet']){const e=document.getElementById('gear-'+id);e.value='1';e.dispatchEvent(new Event('change'))}});
 await menu();await tile('ride');await tab('Edytor');await single('#open-editor');
 await tap('#open-editor');await click('generate');
 await click('stash');await click('editor-empty');await click('restore');
 assert.equal(await page.locator('#editor-list li').count(),9);
 await click('editor-save');
 await page.evaluate(()=>{for(let [id,v] of [['weather','snow'],['daytime','sunset'],['quality','low']]){const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('change'))}});
 await page.evaluate(()=>{const e=document.getElementById('venue');for(let i=1;i<=9;i++){e.value=String(i);e.dispatchEvent(new Event('change'))}});
 await tap('#play');await page.keyboard.press('ArrowUp');await page.waitForTimeout(1800);
 await snap('phone-ride');await click('ride-exit');await click('open-replay');
 assert.ok(await page.locator('#replay-panel').isVisible());
 await click('store-reference');await page.waitForTimeout(300);await click('replay-exit');await click('open-replay');await page.waitForTimeout(500);assert.ok((await page.locator('#reference-note').textContent()).includes('odstęp'));
 await page.selectOption('#angle','drone');await snap('phone-replay');
 await click('replay-exit');await click('panel-menu');
 await page.context().setOffline(true);
 await page.reload();
 assert.equal(await page.locator('#startup').count(),0);
 assert.equal(await page.locator('.deck button:visible').count(),6);
 assert.ok(await page.locator('#play').isEnabled());
 assert.equal(await page.locator('#horse-9 .name').textContent(),'Topaz');
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('parkur-sandry-practice-v2')).length),9);
 const leave=async()=>{await click('ride-exit');await click('panel-menu');await page.locator('.deck').waitFor({state:'visible',timeout:12000})};
 const checkRide=async(scene,title)=>{
    await page.locator('#ride-exit').waitFor({state:'visible',timeout:12000});
    const rendered=await page.locator('#arena').evaluate(e=>({...e.dataset}));
    assert.equal(rendered.scene,scene,title);
    assert.ok(Number(rendered.calls)>0);
    assert.equal(rendered.meshDetail,'low');
    assert.equal(Number(rendered.meshTriangles),10422);
    assert.equal(rendered.tackLod,'low');
    assert.equal(Number(rendered.tackTriangles),3872);
    assert.ok(Number.isFinite(Number(rendered.contactGapMm)));
    assert.ok(Number(rendered.contactSupport)>=0&&Number(rendered.contactSupport)<=4);
    assert.ok(Number.isFinite(Number(rendered.contactSlipMm)));
    if(title)assert.equal(rendered.course,title);
    console.log('Ride OK',scene,rendered.course);
 };
 const play=async(scene,title)=>{await tap('#play');await checkRide(scene,title);await leave()};
 const trip=async id=>{await tile('ride');await tab('Wyprawy');await single('#trail-mode');await tap('#'+id+'-mode')};
 const selectArena=async id=>{
    await tab('Sceneria');
    await page.selectOption('#venue',String(id));
    assert.equal(await page.locator('#arena-mode').getAttribute('aria-pressed'),'true');
    const chosen=await page.locator('#venue option:checked').textContent();
    assert.ok((await page.locator('.launch-meta').textContent()).includes(chosen));
    assert.ok(!(await page.locator('#play-label').textContent()).includes('Wisłok'));
 };
 await trip('valley');await tab('Sceneria');await page.selectOption('#weather','rain');
 assert.equal(await page.inputValue('#venue'),'');
 await tap('#play');await checkRide('valley','Dolina Wisłoka');await snap('phone-valley');await leave();
 await tile('ride');await selectArena(2);await tap('#play');await checkRide('arena-2');await snap('phone-grand-prix');await leave();
 await page.reload();await page.locator('.deck').waitFor({state:'visible',timeout:12000});
 assert.equal(await page.inputValue('#venue'),'2');
 await play('arena-2');
 await trip('valley');await play('valley','Dolina Wisłoka');
 await tile('ride');await tab('Sceneria');assert.equal(await page.inputValue('#venue'),'');
 await selectArena(2);await play('arena-2');
 for(const [id,title] of Object.entries({classic:'Leśna pętla',meadow:'Przez polanę',delivery:'Przesyłka na polanę',escort:'Spacer z kucykiem'})){
    await trip('trail');await page.selectOption('#itinerary',id);await play('trail',title);
 }
 await trip('pony');await play('arena-2','Slalom pony games');
 for(const id of [0,1,3,4,5,6,7,8,9]){
    await tile('ride');await selectArena(id);await play('arena-'+id);
 }
 const lessons=await page.locator('#lesson option').evaluateAll(list=>list.filter(x=>x.value).map(x=>[x.value,x.textContent]));
 assert.equal(lessons.length,5);
 for(const [id,title] of lessons){
    await tile('ride');await page.selectOption('#lesson',id);await play('arena-9',title);
 }
 await tile('award');await tap('#open-walk');await tap('#walk-warmup');await checkRide('arena-9');
 await click('ride-exit');await tap('#warmup-start');await checkRide('arena-9');await leave();
 await tile('award');await tab('Puchar');await play('arena-9');
 await page.setViewportSize({width:1280,height:800});
 await trip('valley');await selectArena(2);await play('arena-2');
 assert.deepEqual(errors,[]);
 console.log('Mobile and offline smoke OK');
 }finally{await browser.close()}
})()
