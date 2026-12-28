// Use real animation frame intervals, not the capped physics timestep.
export class FrameMeter{
    constructor(windowMs=2500){this.windowMs=windowMs;this.reset()}
    reset(){this.samples=[];this.total=0;this.last=null;}
    push(ms){
        if(!Number.isFinite(ms)||ms<=0)return null;
        this.samples.push(ms);this.total+=ms;
        if(this.total<this.windowMs)return null;
        const sorted=this.samples.slice().sort((a,b)=>a-b),n=sorted.length;
        const median=n%2?sorted[n>>1]:(sorted[n/2-1]+sorted[n/2])/2;
        const result={frames:n,seconds:this.total/1000,fps:1000*n/this.total,
            medianMs:median,p95Ms:sorted[Math.ceil(n*.95)-1],maxMs:sorted[n-1]};
        this.samples=[];this.total=0;this.last=result;return result;
    }
}
// Stronger hysteresis than adapting every frame. Respect device pixel ratio.
export function nextRatio(current,device,measurement){
    const upper=Math.max(.65,Math.min(device,1.45));
    const step=measurement.fps<29||measurement.p95Ms>65?-.12:measurement.fps>53&&measurement.p95Ms<28?.06:0;
    return Math.max(.65,Math.min(upper,Math.round((current+step)*100)/100));
}
