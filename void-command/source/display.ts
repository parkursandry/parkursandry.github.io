import {drawFrame} from './forge.ts'
import {outer} from './hull.ts'
import {paints} from './shipyard.ts'
const tiles=new Image(),fleet=new Image()
tiles.src='./rooms.webp';fleet.src='./fleet.webp'
import Phaser from 'phaser'
import {short,ships} from './data.ts'
import {on,cap} from './sim.ts'
export const colors=['#73edff','#ffbf6a','#ad97ff','#81ff87','#ffe671','#ff7585','#ccd4ff','#e38fd6','#fff']
export function display(state,tap){
 let game=new Phaser.Game({type:Phaser.CANVAS,width:1000,height:580,parent:'space',transparent:true,banner:false,audio:{noAudio:true},scene:{
 create(){let tex=this.textures.createCanvas('deck',1000,580);this.add.image(0,0,'deck').setOrigin(0);this.tex=tex
 this.input.on('pointerdown',p=>{if(state()?.outside&&state()?.build.frame)return;let x=Math.floor((p.x-104)/104),y=Math.floor((p.y-174)/86);if(x>=0&&x<6&&y>=0&&y<3&&y*6+x<17)tap(state().layout[y*6+x])})},
 update(t,delta){if(document.hidden||this.lastPaint&&t-this.lastPaint<(document.querySelector('dialog[open]')?200:30))return;this.lastPaint=t;if(!this.tex||!state())return;paint(this.tex.context,state(),t/1000);this.tex.refresh()}
 }})
 return game
}
function paint(c,s,t){
 let rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)},circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()},poly=(a,col)=>{c.fillStyle=col;c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();c.fill()},txt=(x,y,str,col='#d8edf8',size=16)=>{c.font='bold '+size+'px monospace';c.textAlign='center';c.fillStyle=col;c.fillText(str,x,y)},beam=(x,y,X,Y,col,w=2)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()},glow=(x,y,r,col)=>{let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');circle(x,y,r,g)}
 c.clearRect(0,0,1000,580)
 for(let i=0;i<320;i++)circle((i*73.42-t*(2+i%8)+1e7)%1000,(i*i*3.13)%580,i%5*.29+.2,i%3?'#9bbada99':'#fff')
 let g=c.createRadialGradient(990,370,15,990,370,250);g.addColorStop(0,'#06101a');g.addColorStop(.85,'#0d2135');g.addColorStop(.98,['#315a75','#704536','#235a57'][s.sector%3]);g.addColorStop(1,'#93b7c8');circle(990,370,250,g)
 let accent=paints[s.build.paint]
 c.save();if(s.cloak>0)c.globalAlpha=.5
 if(s.outside&&s.build.frame){
 c.save();c.translate(11,64);drawFrame(c,s.build.frame,accent,t,-1,on(s,1));c.restore()
 }else{
 for(let k of [-1,1]){
 c.save();c.translate(0,304);c.scale(1,k)
 let wing=[190,218,172,184,226,194,204,182,221,177,223,191][s.ship]
 poly([78,4,60,158,172,wing,432,wing-34,502,169,688,153,807,66,828,0], '#263c50')
 poly([86,12,74,148,185,wing-10,440,wing-47,511,154,678,143,799,57,817,0],'#8ba1ac')
 poly([129,129,160,wing-16,402,wing-45,500,130],'#435b6c')
 if(s.ship%3==1){poly([132,137,142,wing+5,338,wing-15,371,145],'#384d5d');for(let q=0;q<7;q++){rect(162+q*24,158,20,wing-172,'#14283b');rect(163+q*24,159,18,wing-178,'#77929f')}}
 if(s.ship%3==2)poly([220,156,111,225,506,158,411,152],'#5b7791')
 if(s.ship>=6){poly([470,141,522,184,713,147,663,129],'#607e8f');rect(542,149,106,9,'#172a3d');rect(576,151,53,4,accent)}
 for(let j=0;j<20;j++)rect(187+j*10,wing-32-j,6,9,j%4?'#142738':accent)
 for(let i=0;i<2;i++){let y=53+i*94
 rect(52,y-20,110,43,'#122637');rect(61,y-17,88,34,'#5f7386')
 for(let j=0;j<6;j++)rect(67+j*11,y-15,4,31,'#33495d')
 if(on(s,1)){glow(51,y,52,accent);poly([53,y-11,6+10*Math.sin(t*21+i),y,53,y+11],accent);rect(48,y-12,7,24,'#edffff')}
 }
 for(let i=0;i<6;i++)rect(486+i*30,135,22,6,i%2?accent:'#314556')
 poly([702,80,778,48,806,5,735,5], '#122939');rect(749,16,30,10,accent);c.restore()}
 rect(95,165,640,276,'#132234')
 let drawCrew=[];s.layout.forEach((id,j)=>{
 let x=104+j%6*104,y=174+Math.floor(j/6)*86,a=s.systems[id]
 rect(x,y,100,82,'#607587');rect(x+2,y+2,96,78,a.fire?'#873219':a.air<25?'#522948':a.hp<70?'#643934':a.on?'#1e3949':'#14222f')
 for(let k=0;k<4;k++)rect(x+8+k*22,y+29,19,30,'#09131d55')
 if(tiles.naturalWidth){
 let u=tiles.width/4,v=tiles.height/4;c.globalAlpha=a.fire?.21:a.on?.88:.26;c.drawImage(tiles,(id%4)*u,Math.floor(id%16/4)*v,u,v,x+2,y+2,96,78);c.globalAlpha=1
 if(s.build.plates.includes(id)){c.strokeStyle='#ffbe77';c.lineWidth=3;c.strokeRect(x+2,y+2,96,78)}
 }
 rect(x+7,y+6,86,20,'#031521cc');txt(x+50,y+21,short[id],a.on?'#e1faff':'#8297a4',15)
 rect(x+9,y+70,82,4,'#0a1a29');rect(x+9,y+70,.82*a.hp,4,a.hp<70?'#ff8b67':accent)
 rect(x+98,y+34,8,15,'#96b2bf');rect(x+42,y+80,16,6,'#96b2bf')
 if(!tiles.naturalWidth&&!s.team.some(v=>v.hp&&v.pos==id&&!(s.enemy?.board>0&&s.team[s.enemy.squad]===v))){
 let cx=x+50,cy=y+48,k=a.on?accent:'#567080'
 if(id%4==0){circle(cx,cy,17,'#11212b');circle(cx,cy,13,'#416070');circle(cx,cy,9,'#0e2431');circle(cx,cy,5,k);if(a.on)glow(cx,cy,19,accent+'66')}
 if(id%4==1){for(let z=-1;z<=1;z++){rect(cx+z*18-6,cy-14,12,28,'#0b1924');rect(cx+z*18-4,cy-10,8,17,'#3b5f6e');rect(cx+z*18-3,cy+6,6,3,k)}}
 if(id%4==2){for(let z=-1;z<=1;z++)for(let n=-1;n<=1;n++){rect(cx+z*16-6,cy+n*10-4,12,8,'#304d5d');rect(cx+z*16-4,cy+n*10-2,5,2,k)}}
 if(id%4==3){circle(cx,cy,14,'#5b7788');circle(cx,cy,9,'#132533');let angle=s.enemy?Math.atan2(279-y-48,910-x-50):Math.sin(t*.7)*.4;for(let z of [-4,4])beam(cx,cy+z,cx+25*Math.cos(angle),cy+z+25*Math.sin(angle),k,3)}
 }
 if(s.build.levels[id])for(let n=0;n<s.build.levels[id];n++)rect(x+7+n*9,y+62,6,4,accent)
 if(a.fire){for(let z=0;z<12;z++){let u=(s.time*1.6+z*.13)%1;circle(x+40+z*2+Math.sin(z*12+u*5)*11,y+52-42*u,3+6*u,'rgba(110,115,130,'+((1-u)*.6)+')')}glow(x+48,y+47,42,'#ff7600');for(let k=0;k<7;k++)circle(x+20+k*9,y+50-10*Math.sin(k+t*10),5,'#ffb53b')}
 if(a.inv>0)txt(x+84,y+49,'⚔','#ff7061',22)
 if(a.air<60)txt(x+50,y+66,Math.floor(a.air)+'%','#ff9ad7',13)
 drawCrew.push(()=>s.team.filter(v=>v.hp&&v.pos==id&&!(s.enemy?.board>0&&s.team[s.enemy.squad]===v)).forEach((v,k)=>{let X=x+19+k%4*20,Y=y+41+14*Math.floor(k/4)+Math.sin(t*4+v.i)*1.5;if(v.walk&&v.next!=null){let q=s.layout.indexOf(v.next),u=Math.min(1,v.walk/.56);X+=(104+q%6*104+22-X)*u;Y+=(174+Math.floor(q/6)*86+42-Y)*u}
 let stride=v.walk?Math.sin(s.time*24)*3:0
 circle(X,Y+3,13,'#0009');rect(X-7,Y+5,5,8+stride,colors[v.i]);rect(X+2,Y+5,5,8-stride,colors[v.i]);rect(X-11,Y,22,6,colors[v.i]);circle(X,Y,10,'#0b1720');circle(X,Y,8,colors[v.i]);rect(X-6,Y-3,12,5,'#192732');rect(X-3,Y-2,5,2,'white');if(v.to!=v.pos)circle(X+7,Y-8,3,'white')}))
 })
 drawCrew.forEach(f=>f())
 }
 for(let [i,a] of s.turrets.entries())if(a.w>=0){
 let y=i?460:144;circle(598,y,16,'#102132');circle(598,y,12,accent);beam(598,y,632,y+(i?-15:15),'#9bb2bf',9)
 if(s.time-a.at<.3){beam(630,y+(i?-15:15),903,280,'#ffc471',3);glow(632,y,36,'#ffb566')}
 }
 c.save();c.translate(11,64);outer(c,s.build,t,s.shield/cap(s),true,s.time-s.lanceAt<.32);c.restore()
 if(s.shield>0){c.strokeStyle='rgba(87,224,255,'+(.12+.37*s.shield/cap(s))+')';c.lineWidth=3;c.beginPath();c.ellipse(431,304,421,235,0,0,7);c.stroke()}
 c.restore();txt(426,78,(s.build.name||ships[s.ship]).toUpperCase()+'   /   '+String(s.sector+1).padStart(2,'0'),accent,19)
 let e=s.enemy
 if(e){
 if(on(s,13)&&s.systems[0].hp>=15)for(let i=0;i<s.fit.frame.fighters;i++){
 let k=i%2?1:-1,x=550+180*Math.cos(s.time*1.1+i*.7),y=290+k*(170+42*Math.sin(s.time*1.1+i*.7))
 c.save();c.translate(x,y);c.rotate(Math.atan2(278-y,905-x));glow(-12,0,16,accent);poly([-14,-10,17,0,-14,10,-7,0],'#e1f3fc');rect(-14,-2,18,4,accent);c.restore()
 if(s.time-e.wingAt<.32)beam(x,y,s.build.wing===2?430:905,278,s.build.wing===2?'#5affce':'#ffce78',2)
 }
 if(e.board>0){let f=1-(e.board%1);beam(489,310,901,279,'#bf9aff66',6);glow(489+412*f,310-31*f,15,'#ebd4ff');txt(904,365,'ABORDAŻ '+Math.ceil(e.board),'#d0a6ff',15)}
 if(s.time-s.incoming<.45&&s.shield>0){c.beginPath();c.ellipse(431,304,423,236,0,-.8,.8);c.lineWidth=7;c.strokeStyle='#89faff';c.stroke();glow(837,302,70,'#36e8ff')}
  if(fleet.naturalWidth){let row=(e.ai+(e.boss?5:0))%12;c.save();c.translate(909,278+Math.sin(t)*6);c.rotate(Math.PI);c.globalCompositeOperation='screen';c.drawImage(fleet,row%3*fleet.width/3,Math.floor(row/3)*fleet.height/4,fleet.width/3,fleet.height/4,-95,-53,190,106);c.restore();if(e.shield>0){c.beginPath();c.ellipse(907,278,96,58,0,0,Math.PI*2);c.strokeStyle='#f4866f77';c.lineWidth=2;c.stroke()}}else{
 c.save();c.translate(912,279+Math.sin(t)*9);c.scale(.88,1)
 for(let k of [-1,1]){c.save();c.scale(1,k);poly([-68,0,38,-80-e.ai*4,100,-64,51,-13,82,4],'#a96e56');poly([-45,0,37,-65,70,-58,30,-15,66,0],'#3e2d38');rect(30,-55,13,39,'#ec774b');glow(80,-45,28,'#ff6847');c.restore()}
 rect(-60,-11,138,22,'#251824');rect(-40,-4,78,8,'#ff7a56');c.restore()
 }txt(909,135,e.name,'#ffac80',19);rect(846,148,133,5,'#3b2530');rect(846,148,133*Math.max(0,e.hp/e.max),5,'#ff865d')
 if(s.time-s.shot<.23){beam(793,303,898,281,accent,5);glow(898,281,59,'#fff')}
 if(s.time-s.incoming<.24){let j=s.layout.indexOf(s.impact),x=s.shield>0?844:153+j%6*104,y=s.shield>0?302:215+Math.floor(j/6)*86;beam(881,281,x,y,'#ff7d46',3);glow(x,y,60,'#ff964a');for(let z=0;z<22;z++){let f=(s.time-s.incoming)*280;beam(x+Math.cos(z)*f,y+Math.sin(z)*f,x+Math.cos(z)*(f+8),y+Math.sin(z)*(f+8),'#ffdf84',2)}}
 }
 if(s.time-s.explosion<1.6){let u=s.time-s.explosion;glow(899,270,120*(1-u/1.6),'#ffb045');for(let i=0;i<50;i++)circle(899+Math.cos(i)*u*(45+i),270+Math.sin(i)*u*(45+i),4-2*u,i%2?'#ff8b38':'#ffdfae')}
 if(s.time-s.warp<1){let u=s.time-s.warp;for(let i=1;i<95;i++){let x=i*157%1000,y=i*31%580;beam(x,y,x+(1-u)*110,y,'#b4fcff99',1)}}
 s.fleet.forEach((f,i)=>{if(f.hp>0&&fleet.naturalWidth){let row=Math.max(0,ships.indexOf(f.name)),x=130+126*i,y=13+(s.formation==1?i*6:s.formation==2?Math.abs(2-i)*9:4);c.save();c.globalCompositeOperation='screen';c.drawImage(fleet,row%3*fleet.width/3,Math.floor(row/3)*fleet.height/4,fleet.width/3,fleet.height/4,x,y,94,46);c.restore();rect(x+5,y+46,84*f.hp/60,2,['#ff967a','#72ddfe','#71ffad'][f.order])}})
 txt(424,563,s.outside&&s.build.frame?'WIDOK KADŁUBA  /  '+s.fit.frame.decks+' POKŁ.':'WYBIERZ MODUŁ  /  INSPEKCJA I ROZKAZY','#8eadc4',15)
}
