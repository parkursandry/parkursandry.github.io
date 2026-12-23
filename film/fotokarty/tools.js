function duration(s){
 if(s<0.5)return '1/'+Math.round(1/s)+' s'
 if(s<60)return +s.toFixed(2)+' s'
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
 const compare=$('compare'),scene=$('good')
 compare.onpointerdown=e=>{compare.setPointerCapture(e.pointerId);scene.classList.add('original')}
 compare.onlostpointercapture=compare.onblur=compare.onkeyup=()=>scene.classList.remove('original')
 compare.onkeydown=e=>{if([' ','Enter'].includes(e.key))scene.classList.add('original')}
 $('photo').onchange=async e=>{
 const file=e.target.files[0],out=$('metadata')
 if(!file)return
 try{
 const raw=await file.slice(0,1024*1024).arrayBuffer()
 const a=EXIF.readFromBinaryFile(raw)||{}
 const data=[+a.FNumber,+a.ExposureTime,+a.ISOSpeedRatings,+a.FocalLength]
 const parts=data.map((n,i)=>n>0&&Number.isFinite(n)?['f/'+n,duration(n),'ISO '+n,+n.toFixed(1)+' mm'][i]:'').filter(Boolean)
 if(!parts.length)throw Error()
 out.textContent=parts.join(' • ')
 if(data.slice(0,3).every(n=>n>0&&isFinite(n))){
 const delta=Math.log2(data[1]/time(v[1])*data[2]/v[2]*(v[0]/data[0])**2)
 out.textContent+=' — '+(delta>0?'+':'')+delta.toFixed(1)+' EV względem suwaków w chwili odczytu, przy tym samym świetle.'
 }
 }catch{out.textContent='Brak czytelnych ustawień. Wybierz oryginalny plik JPEG z danymi EXIF.'}
 }
}
