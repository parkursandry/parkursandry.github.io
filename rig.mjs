// Renderer-only articulated rig. Units: metres in horse-local coordinates.
// Coefficients are authored approximations; they are not fitted mocap data.
import {solveLeg} from './stride.mjs';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function pasternAngle(lift,flex,back){
    return clamp((back?.25:.34)+.48*flex+.36*lift,-.21,.69);
}
// Maintain the same hoof endpoint while articulating the pastern separately.
export function solveDistalLeg(upper,lower,pastern,back,reach,down,angle){
    const distal=Math.max(.001,Math.min(lower-.002,pastern));
    const direction=Math.atan2(-reach,down),distance=Math.hypot(reach,down);
    const max=upper+lower-distal-.002;
    const c=(distance*distance+distal*distal-max*max)/(2*Math.max(distance*distal,1e-10));
    const spread=Math.acos(clamp(c,-1,1));
    const a=clamp(clamp(angle,direction-spread,direction+spread),-.75,.9);
    const p=solveLeg(upper,lower-distal,back,reach+distal*Math.sin(a),down-distal*Math.cos(a));
    return {hip:p.hip,knee:p.knee,pastern:a-p.hip-p.knee,hoof:-a,
        reach:p.reach-distal*Math.sin(a),down:p.down+distal*Math.cos(a)};
}
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]);
const mul=(a,n)=>a.map(v=>v*n),dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);
const norm=a=>Math.hypot(...a);
const unit=a=>mul(a,1/(norm(a)||1));
// Two rigid segments via a plane defined by the joint guide. Clamp only
// unreachable targets, guaranteeing lengths and keeping the endpoint on a
// reachable stirrup/hand even when the torso changes its angle.
export function solveLimb(origin,target,guide,upper,lower){
    const delta=sub(target,origin),len=norm(delta),axis=len>1e-8?unit(delta):[0,-1,0];
    const distance=clamp(len,Math.abs(upper-lower)+.0001,upper+lower-.0001);
    let ortho=sub(sub(guide,origin),mul(axis,dot(sub(guide,origin),axis)));
    if(norm(ortho)<1e-7){const ref=Math.abs(axis[0])<.9?[1,0,0]:[0,0,1];ortho=sub(ref,mul(axis,dot(ref,axis)))}
    const along=(upper*upper-lower*lower+distance*distance)/(2*distance);
    const height=Math.sqrt(Math.max(0,upper*upper-along*along));
    return {joint:add(origin,add(mul(axis,along),mul(unit(ortho),height))),
        end:add(origin,mul(axis,distance)),clamped:Math.abs(distance-len)>1e-8};
}
// Exactly four skin influences accepted by Three.js. All weights normalized.
export function skinInfluences(entries){
    const chosen=entries.filter(([,w])=>w>0).sort((a,b)=>b[1]-a[1]).slice(0,4);
    const sum=chosen.reduce((n,[,w])=>n+w,0);
    if(!sum)return [[0,1],[0,0],[0,0],[0,0]];
    const normalized=chosen.map(([id,w])=>[id,w/sum]);
    while(normalized.length<4)normalized.push([0,0]);
    return normalized;
}

// Authored regional shape variations: distinct visual builds, not a certified
// breed classification. Region weights fade to zero near moving joints.
export const bodyTypes={sport:{chest:1.04,croup:1.035,flank:.95,withers:1.025},
    compact:{chest:1.10,croup:1.08,flank:1.04,withers:.97},
    refined:{chest:.94,croup:.96,flank:.92,withers:1.015}};
const horseTypes={Luna:'sport',Kasztan:'sport',Orion:'compact',Atlas:'sport',Nela:'sport',Figa:'compact',Iskra:'refined',Hektor:'sport',Perła:'refined',Rubin:'refined'};
export function regionalShape(name,x,y,z){
    const type=bodyTypes[horseTypes[name]||'sport'];
    const region=(cy,cz,ry,rz)=>Math.exp(-(((y-cy)/ry)**2+((z-cz)/rz)**2));
    const chest=region(.02,-.40,.22,.19),croup=region(.09,.70,.23,.21),flank=region(-.03,.31,.22,.20),withers=region(.34,-.25,.17,.22);
    return [x*(1+(type.chest-1)*chest+(type.croup-1)*croup+(type.flank-1)*flank),y+.30*(type.withers-1)*withers,z];
}
