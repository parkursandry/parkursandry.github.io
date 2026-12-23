const tracks=['score36','score32'].map(n=>{let a=new Audio('./'+n+'.mp3');a.loop=true;a.volume=0;a.preload='none';return a})
const warp=new Audio('./jump.mp3')
let activated=false
export function mix(enemy,volume,unlock=false){
 if(unlock)activated=true
 if(!activated)return
 tracks.forEach((a,i)=>{
 let goal=!document.hidden&&i===Number(enemy)?volume[0]*.005:0
 if(goal&&a.paused)a.play().catch(()=>{})
 a.volume=Math.max(0,Math.min(1,a.volume+(goal-a.volume)*.18))
 if(!goal&&a.volume<.002&&!a.paused)a.pause()
 })
}
export function jump(v){warp.volume=v[1]*.008;warp.currentTime=0;warp.play().catch(()=>{})}
export function fx(ctx,vol,kind,pan=0){
 if(!ctx||vol===0)return
 let t=ctx.currentTime,sec=kind=='boom'?1.55:kind=='hit'?.42:.25,g=ctx.createGain(),p=ctx.createStereoPanner?.()||ctx.createGain()
 if(p.pan)p.pan.value=pan
 g.connect(p);p.connect(ctx.destination)
 g.gain.setValueAtTime(vol*.002,t);g.gain.exponentialRampToValueAtTime(.00001,t+sec)
 let osc=ctx.createOscillator();osc.type=kind=='laser'?'triangle':'sine';osc.frequency.setValueAtTime(kind=='laser'?1450:150,t);osc.frequency.exponentialRampToValueAtTime(kind=='laser'?140:29,t+sec);osc.connect(g);osc.start();osc.stop(t+sec)
 if(kind!='laser'){let b=ctx.createBuffer(1,Math.floor(ctx.sampleRate*sec),ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
 let n=ctx.createBufferSource(),f=ctx.createBiquadFilter();n.buffer=b;f.type='lowpass';f.frequency.setValueAtTime(3600,t);f.frequency.exponentialRampToValueAtTime(95,t+sec);n.connect(f);f.connect(g);n.start()}
}
