// Visual contact model. It never writes to the scoring/physics simulation.
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function plantedTarget(previous,nominal,support,reset=false,limit=.25){
    if(!support)return {point:nominal,anchor:null};
    const old=reset||!previous?nominal:previous;
    const dx=old.x-nominal.x,dz=old.z-nominal.z,d=Math.hypot(dx,dz);
    const scale=d>limit?limit/d:1;
    const anchor={x:nominal.x+dx*scale,z:nominal.z+dz*scale};
    return {point:anchor,anchor};
}
export function reachDrop(dx,dy,dz,upper,lower){
    const limit=upper+lower-.004;
    return Math.max(0,-dy-Math.sqrt(Math.max(.04,limit*limit-dx*dx-dz*dz)));
}
// Hip rotation order ZXY; knees rotate locally in the sagittal plane.
export function solveContact(dx,dy,dz,upper,lower,back){
    const down=Math.max(.15,-dy);
    const roll=clamp(Math.atan2(dx,down),-.32,.32);
    const planarDown=Math.hypot(dx,down);
    const distance=clamp(Math.hypot(dz,planarDown),Math.abs(upper-lower)+.002,upper+lower-.002);
    const knee=Math.acos(clamp((distance*distance-upper*upper-lower*lower)/(2*upper*lower),-1,1))*(back?1:-1);
    const pitch=Math.atan2(-dz,planarDown)-Math.atan2(lower*Math.sin(knee),upper+lower*Math.cos(knee));
    return {pitch,roll,knee};
}
export function forwardContact({pitch,roll,knee},upper,lower){
    const y=-upper*Math.cos(pitch)-lower*Math.cos(pitch+knee);
    return {x:-y*Math.sin(roll),y:y*Math.cos(roll),z:-upper*Math.sin(pitch)-lower*Math.sin(pitch+knee)};
}
