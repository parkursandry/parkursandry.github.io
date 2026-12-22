const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});
 try{
 const p=await b.newPage({viewport:{width:930,height:680}});
 const errors=[];p.setDefaultTimeout(120000);
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)});
 await p.route('https://**',r=>r.abort());
 await p.addInitScript(()=>{
   if(!localStorage.getItem('parkur-stable-v3/guest')){
    localStorage.setItem('parkur-sandry-profile-v2',JSON.stringify({xp:925,coins:411,selected:'Figa',horses:{Figa:{trust:72}},medals:['Rozeta']}));
    localStorage.setItem('parkur-sandry-practice-v2',JSON.stringify([{x:0,z:0,a:0,kind:'vertical',height:70}]));
   }
 });
 const url=process.env.URL||'http://127.0.0.1:8212/';
 const legacy=Buffer.from(JSON.stringify([[['vertical',0,0,0,60]],'sand',false,2])).toString('base64');
 await p.goto(url+'?wyzwanie='+encodeURIComponent(legacy));
 assert.equal(await p.locator('#club-invite').count(),1);
 assert.equal(await p.locator('#career-horse').inputValue(),'Figa');
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('parkur-stable-v3/guest')).state);
 const a=await state();
 assert.equal(a.xp,925);assert.equal(a.coins,411);assert.equal(a.horses.Figa.trust,72);assert.equal(Object.keys(a.horses).length,10);
 const click=id=>p.evaluate(id=>document.getElementById(id).click(),id);
 await click('buy-horse');assert.equal((await state()).coins,331);await click('buy-horse');assert.equal((await state()).coins,391);
 await click('open-editor');assert.equal(await p.locator('#editor-list li').count(),1);
 await p.locator('#editor-list button').first().evaluate(e=>e.click());
 await p.selectOption('#span','4.2');
 await click('editor-share');const target=new URL(await p.locator('#duel-url').inputValue());
 const token=target.searchParams.get('wyzwanie');
 assert.equal(JSON.parse(Buffer.from(token,'base64').toString())[0][0][5],4.2);
 await p.goto(url+'?wyzwanie='+encodeURIComponent(token));assert.equal(await p.locator('#club-invite').count(),1);
 await click('club-invite');await p.waitForTimeout(1000);assert.ok(await p.locator('#ride-exit').isVisible());
 assert.deepEqual(errors,[]);console.log('Guest migration, market, old and new invitations OK');
 }finally{await b.close()}
})()
