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
 await snap('phone');
 await click('photo');await click('next-horse');await click('in-saddle');await snap('barn');await click('leave-yard');
 assert.equal(await page.locator('#horses button').count(),10);
 await click('season-start');await page.waitForTimeout(600);await snap('season');assert.ok(await page.locator('#ride-exit').isVisible());await click('ride-exit');await click('panel-menu');
 await click('horse-title');await page.waitForTimeout(500);await snap('herd');
 await click('horse-9'); 
 await page.evaluate(()=>{document.querySelector('#farm-name').value='Topaz'});
 await click('nickname');await click('expand');
 await click('equipment') ;await page.evaluate(()=>{for(const id of ['hair','vest','gloves','boots','helmet']){const e=document.getElementById('gear-'+id);e.value='1';e.dispatchEvent(new Event('change'))}});
 await click('open-editor');await click('generate');
 await click('stash');await click('editor-empty');await click('restore');
 assert.equal(await page.locator('#editor-list li').count(),9);
 await click('editor-save');
 await page.evaluate(()=>{for(let [id,v] of [['weather','snow'],['daytime','sunset'],['quality','low']]){const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('change'))}});
 await page.evaluate(()=>{const e=document.getElementById('venue');for(let i=1;i<=9;i++){e.value=String(i);e.dispatchEvent(new Event('change'))}});
 await click('play');await page.keyboard.press('ArrowUp');await page.waitForTimeout(1800);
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
 for(const mode of ['valley','trail','pony']){await click(mode+'-mode');await click('play');await page.waitForTimeout(450);if(mode==='valley')await snap('phone-valley');assert.ok(await page.locator('#ride-exit').isVisible());await click('ride-exit');await click('panel-menu')}
 assert.deepEqual(errors,[]);
 console.log('Mobile and offline smoke OK');
 }finally{await browser.close()}
})()
