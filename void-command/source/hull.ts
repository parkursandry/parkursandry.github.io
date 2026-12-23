import {drawFrame} from './forge.ts'
import {paints} from './shipyard.ts'
const sprites=typeof Image==="undefined"?{}:new Image(),ships=typeof Image==="undefined"?{}:new Image()
sprites.src='./kit.webp';ships.src='./fleet.webp'
export function anchor(i){
 let x=[142,278,414,550,686][i%5],y=[127,92,81,91,129][i%5]
 return [x,i>=5?480-y:y]
}
function ring(c,x,y,rx,ry,col,l=2){
 c.strokeStyle=col;c.lineWidth=l;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.stroke()
}
function shine(c,x,y,r,color){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function item(c,id,x,y,size,reverse=false){
 if(!sprites.naturalWidth)return
 c.save();c.translate(x,y);if(reverse)c.scale(1,-1)
 let u=sprites.width/4,v=sprites.height/4
 c.drawImage(sprites,id%4*u+2,Math.floor(id/4)*v+2,u-4,v-4,-size/2,-size/2,size,size)
 c.restore()
}
export function outer(c,b,t,shield,live=false,lance=false){
 c.save();let color=paints[b.paint],rack=b.rack||[],extra=rack.some(x=>x?.id===0||x?.id===1)||b.parts[3]||b.levels[2]
 if(shield>0&&(!live||extra)){
 c.save();c.globalAlpha=.38+.25*shield
 let r=live?424:401,v=live?238:219
 let field=c.createRadialGradient(0,0,.7,0,0,1)
 field.addColorStop(0,'#1dbbff00');field.addColorStop(.9,extra?'#2aa8ff22':'#1199ff11');field.addColorStop(1,extra?'#4edcff8a':'#0088ff44')
 c.save();c.translate(420,240);c.scale(r,v);c.fillStyle=field;c.beginPath();c.arc(0,0,1,0,7);c.fill();c.restore()
 ring(c,420,240,r,v,'#67d9ff',extra?3:1.6)
 if(extra){c.setLineDash([22,9]);c.lineDashOffset=-t*19;ring(c,420,240,r-8,v-7,'#acf2ff',2);c.setLineDash([])}
 c.restore()
 }
 for(let [i,a] of rack.entries()){
 if(!a)continue
 let [x,y]=anchor(i),side=i>=5?1:-1
 if(live){x=[121,245,368,499,689][i%5];y=240+side*(i%5==4?150:177)}
 let size=(live?42:66)+a.rank*6
 c.save()
 c.fillStyle='#192e3d';c.strokeStyle='#77939e';c.lineWidth=2
 let end=live?20:Math.abs(240-y)-26
 c.fillRect(x-13,Math.min(y,y-side*end),26,end);c.strokeRect(x-13,Math.min(y,y-side*end),26,end)
 c.fillStyle='#536978';for(let j=8;j<end;j+=10)c.fillRect(x-10,y-j*side,20,3)
 if(a.id==4)shine(c,x-size*.47,y,size*.56,'#5aefff')
 if(a.id==0||a.id==1){shine(c,x,y,size*.85,'#36c6ffba');if(shield>0)ring(c,x,y,size*.5+3*Math.sin(t*4),'#65dfff',2)}
 c.shadowColor='#03070c';c.shadowBlur=6;item(c,a.id,x,y,size,side>0);c.shadowBlur=0
 if(a.id==6)shine(c,x,y,19,'#ffb65ebd')
 if(a.id==7){c.beginPath();c.moveTo(x,y);c.arc(x,y,size*.54,t*2,t*2+.6);c.fillStyle='#8cffff44';c.fill()}
 if(a.id==15&&lance){c.strokeStyle='#67faff';c.lineWidth=4;c.beginPath();c.moveTo(x+20,y);c.lineTo(899,212);c.stroke();shine(c,x+28,y,44,'#ffffff')}
 c.fillStyle=color;for(let j=0;j<a.rank;j++)c.fillRect(x-10+j*8,y-side*(size*.46),6,4)
 c.restore()
 }
 c.restore()
}
export function renderHull(el,b,v,run,impact=0,layer=null){
 if(!el)return
 let c=el.getContext('2d'),start=performance.now(),last=0
 function frame(now){
 if(!el.isConnected||!el.closest('dialog')?.open)return
 requestAnimationFrame(frame)
 if(document.hidden||now-last<40)return
 last=now;let t=now/1000,age=(now-start)/1000,col=paints[b.paint]
 c.setTransform(1.5,0,0,1.5,0,0);c.clearRect(0,0,840,480);let bg=c.createRadialGradient(420,215,5,420,215,460);bg.addColorStop(0,'#153346');bg.addColorStop(1,'#040c16');c.fillStyle=bg;c.fillRect(0,0,840,480)
 c.strokeStyle='#8aeaff10';c.lineWidth=1;c.beginPath()
 for(let x=0;x<=840;x+=30){c.moveTo(x,0);c.lineTo(x,480)}
 for(let y=0;y<=480;y+=30){c.moveTo(0,y);c.lineTo(840,y)}c.stroke()
 if(b.frame)drawFrame(c,b.frame,col,t,layer??-1,b.power[1])
 if(!b.frame){
 c.save();c.globalCompositeOperation='screen'
 for(let i of [-1,1])if(b.power[1]){shine(c,117,240+25*i,58+Math.sin(t*8)*4,col);if(b.parts[1])shine(c,83,240+25*i,46,col)}
 if(ships.naturalWidth){let u=ships.width/3,h=ships.height/4;c.drawImage(ships,b.ship%3*u,Math.floor(b.ship/3)*h,u,h,74,70,692,340)}
 c.restore()
 }
 if(layer===null||!b.frame){
 for(let [j,n] of b.parts.entries())if(n){
 let [x,y]=[[525,240],[173,240],[301,240],[420,240],[367,204],[366,274],[246,240]][j]
 item(c,[[2,2,3,2],[4,4,4,4],[5,5,5,5],[0,0,1,0],[10,10,10,13],[6,6,6,6],[11,11,13,11]][j][n],x,y,52+n*7)
 if(j==0)for(let k of [-1,1])item(c,n===2?3:2,505,240+k*48,50)
 }
 for(let id of b.plates){let j=b.layout.indexOf(id);item(c,2,240+(j%6)*68,186+Math.floor(j/6)*54,43)}
 b.aux.forEach((w,i)=>{if(w>=0)item(c,[3,4,8].includes(w)?9:w==7?10:w==9?15:8,496,i?320:160,74,i===1)})
 let shield=b.power[2]?1:0
 outer(c,b,t,shield)
 if(impact&&age<2.8){
 let k=Math.floor(age/.65),u=age/.65-k,x=shield?811:706
 c.lineWidth=5;c.strokeStyle='#ffc879';c.beginPath();c.moveTo(880-(880-x)*Math.min(u*3,1),240);c.lineTo(930-(880-x)*Math.min(u*3,1),240);c.stroke()
 if(u>.3){shine(c,x,240,90*(1-u),shield?'#8cffff':'#ffa85c');ring(c,x,240,8+u*24,15+u*60,shield?'#63e8ff':'#ffb064',3)}
 }
 }
 if(age<.58){c.fillStyle='#90fff735';c.fillRect(0,480*age/.58,840,2)}
 }
 frame(start)
}
