function duration(s){
 if(s<0.25)return '1/'+Math.round(1/s)+' s'
 if(s<60)return (+s.toFixed(2)).toLocaleString('pl')+' s'
 const t=Math.round(s)
 return Math.floor(t/60)+' min '+t%60+' s'
}
function calc(){
 const f=+$('mm').value, crop=+$('sensor').value, d=1000*+$('dist').value
 const h=f*f*crop/(.03*v[0]), near=d*h/(h+d-f),far=d>=h+f?Infinity:d*h/(h-d+f)
 const metres=x=>isFinite(x)?(x/1000).toLocaleString('pl',{maximumFractionDigits:3})+' m':'∞'
 $('depth').textContent=f>=4&&f<=2000&&d>f&&d>=50&&Number.isFinite(d)?
 'Zakres ostrości '+metres(near)+' – '+metres(far)+' • Hiperfokalna '+metres(h+f)+' • Kąt widzenia jak '+Math.round(f*crop)+' mm na pełnej klatce.':'Sprawdź ogniskową i odległość.'
 const seconds=time(v[1])*2**+$('nd').value
 $('ndout').textContent=fmt(v[1],1)+' → '+duration(seconds)+(seconds>30?' • Sprawdź tryb Bulb lub Time.':'')
}
function setupTools(id){
 $('example').onchange=e=>openCard(+e.target.value)
 for(const key of ['mm','dist','sensor','nd'])$(key).oninput=calc
 $('photo').onchange=async e=>{
 const file=e.target.files[0],out=$('metadata')
 if(!file)return
 const snapshot=v.slice()
 try{
 const raw=await file.slice(0,1024*1024).arrayBuffer()
 const a=EXIF.readFromBinaryFile(raw)||{}
 const data=[+a.FNumber,+a.ExposureTime,+a.ISOSpeedRatings,+a.FocalLength]
 const parts=data.map((n,i)=>n>0&&Number.isFinite(n)?['f/'+n,duration(n),'ISO '+n,+n.toFixed(1)+' mm'][i]:'').filter(Boolean)
 if(!parts.length)throw Error()
 out.textContent=parts.join(' • ')
 if(data.slice(0,3).every(n=>n>0&&isFinite(n))){
 const delta=Math.log2(data[1]/time(snapshot[1])*data[2]/snapshot[2]*(snapshot[0]/data[0])**2)
 out.textContent+=' — '+(delta>0?'+':'')+delta.toFixed(1)+' EV względem suwaków w chwili odczytu, przy tym samym świetle.'
 }
 }catch{out.textContent='Brak czytelnych ustawień. Wybierz oryginalny plik JPEG z danymi EXIF.'}
 }
}

function setupPreview(base){
 const frame=$('frame'),button=$('compare'),wipe=$('wipe')
 let split=false,held=false,pointer=null,start=0,skip=false,demo=true,match=false
 const formatEV=e=>(e>0?'+':'')+(Math.abs(e)<.05?0:e).toFixed(1).replace('.',',')+' EV'
 function position(){
  frame.style.setProperty('--x',wipe.value+'%')
  $('before').hidden=!held&&+wipe.value<23
  $('after').hidden=held||split&&+wipe.value>77
 }
 function paint(){
  frame.classList.toggle('split',split&&!held)
  frame.classList.toggle('held',held)
  wipe.hidden=!split||held
  button.setAttribute('aria-pressed',String(split))
  button.textContent=held?'Puść, by wrócić':split?'Zakończ':'Porównaj'
  $('instruction').textContent=held?(demo?'Przykład ciemniejszy o 1 EV. Zwolnij, żeby wrócić.':'Ustawienia startowe. Zwolnij, żeby wrócić.') :
   match?'Jasność i balans bieli są takie same. Porównaj liczby lub zmień ISO.':
   split?(demo?'Przykład −1 EV po lewej, start po prawej. Przesuń linię.':'Po lewej start, po prawej Twoje ustawienia. Przesuń linię.') :
   demo?'Dotknij, by zobaczyć przykład −1 EV, lub zmień ustawienia.':'Dotknij, by podzielić kadr. Przytrzymaj, by zobaczyć start.'
  const settings=held?base:v
  $('reading').textContent=held&&demo?'Symulacja −1 EV':settings.slice(0,3).map(fmt).map((x,i)=>i===2?'ISO '+x:x).join('   ·   ')+'   ·   '+settings[3]+' K'
  position()
 }
 function toggle(){split=!split;wipe.value=50;paint()}
 wipe.oninput=position
 button.oncontextmenu=e=>e.preventDefault()
 button.onpointerdown=e=>{
  if(e.button!==0||pointer!==null)return
  pointer=e.pointerId;start=performance.now();skip=false
  try{button.setPointerCapture(pointer)}catch{}
  held=true;paint()
 }
 function release(e){
  if(pointer===null||e?.pointerId!=null&&pointer!==e.pointerId)return
  pointer=null;held=false;skip=true
  if(e?.type==='pointerup'&&performance.now()-start<320)toggle()
  else paint()
 }
 button.onpointerup=button.onpointercancel=button.onlostpointercapture=release
 button.onblur=()=>release()
 window.onblur=()=>release()
 document.onvisibilitychange=()=>{if(document.hidden)release()}
 button.onkeydown=()=>{skip=false}
 button.onclick=e=>{if(!skip)toggle();skip=false}
 return ev=>{
  demo=v.every((val,i)=>val===base[i])
  match=!demo&&Math.abs(ev)<.05&&v[3]===base[3]
  $('before').textContent=demo?'Przykład −1 EV':'Start'
  $('after').textContent=demo?'Start':formatEV(ev)+'  ·  '+v[3]+' K'
  $('reference').style.filter=demo?'brightness(.65)':'none'
  $('good').style.filter='brightness('+2**(Math.max(-5,Math.min(5,ev))*.55)+')'
  const shift=Math.log2(v[3]/base[3])
  $('temperature').style.background=shift>0?'#ff9b37':'#3e94ff'
  $('temperature').style.opacity=Math.min(.58,Math.abs(shift)*.62)
  paint()
 }
}
