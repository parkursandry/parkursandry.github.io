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
 await page.goto(process.env.URL||'http://127.0.0.1:8212/');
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
 await click('photo');await click('next-horse');await click('in-saddle');await snap('barn');await click('leave-yard');
 assert.equal(await page.locator('#horses button').count(),10);
 await menu();await tile('award');await single('#format');await tab('Puchar');await single('#cup-board');
 await tab('Klub');await single('#club-horse');await tab('Sezon');await single('#season-start');
 assert.ok(await page.locator('#play').isHidden());
 await tap('#season-start');await page.waitForTimeout(600);await snap('season');assert.ok(await page.locator('#ride-exit').isVisible());await click('ride-exit');await click('panel-menu');
 await tile('barn');await single('#horses');await page.waitForTimeout(500);await snap('herd');
 await tap('#horse-9');await tab('Ośrodek');await single('#farm-name'); 
 await page.evaluate(()=>{document.querySelector('#farm-name').value='Topaz'});
 await click('nickname');await click('expand');
 await menu();await tile('gear');await single('#gear-saddle');assert.ok(await page.locator('#gear-helmet').isHidden());
 await tab('Strój jeźdźca');await single('#gear-helmet');assert.ok(await page.locator('#gear-saddle').isHidden());await page.evaluate(()=>{for(const id of ['hair','vest','gloves','boots','helmet']){const e=document.getElementById('gear-'+id);e.value='1';e.dispatchEvent(new Event('change'))}});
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
 assert.ok(await page.locator('#play').isEnabled());
 assert.equal(await page.locator('#horse-9 .name').textContent(),'Topaz');
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('parkur-sandry-practice-v2')).length),9);
 for(const mode of ['valley','trail','pony']){await tile('ride');await tab('Wyprawy');await single('#trail-mode');await tap('#'+mode+'-mode');await tap('#play');await page.waitForTimeout(450);if(mode==='valley')await snap('phone-valley');assert.ok(await page.locator('#ride-exit').isVisible());await click('ride-exit');await click('panel-menu')}
 assert.deepEqual(errors,[]);
 console.log('Mobile and offline smoke OK');
 }finally{await browser.close()}
})()
