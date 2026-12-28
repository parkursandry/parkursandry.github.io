// Normalised visual keys, hand-fitted to Muybridge's lateral sequences.
// Time zero is the hoof strike of this limb. No position from the renderer
// feeds back into the ride simulation, timing, contacts or official score.
const profiles=[
    null,
    {stance:[.62,.60],peak:[.126,.113],swing:[0,.18,.52,.86,1,.91,.65,.32,.11,0],fold:[0,.20,.63,.94,1,.76,.39,.09,0,0]},
    {stance:[.415,.405],peak:[.25,.211],swing:[0,.19,.53,.9,1,.81,.48,.18,.04,0],fold:[0,.25,.71,1,.93,.58,.21,.03,0,0]},
    {stance:[.32,.30],peak:[.317,.251],swing:[0,.18,.39,.61,.8,.97,1,.79,.43,.13,.035,0],fold:[0,.18,.43,.74,.98,1,.78,.39,.12,.02,0,0]}
];
// Monotone cubic interpolation, flat tangents at all extrema.
function curve(keys,t){
    if(t>=1)return keys.at(-1);
    const u=t*(keys.length-1),i=Math.min(keys.length-2,Math.floor(u)),f=u-i;
    const a=keys[i],b=keys[i+1],d=b-a;
    const left=a-(keys[i-1]??a),right=(keys[i+2]??b)-b;
    const l=left*d>0?2*left*d/(left+d):0,r=right*d>0?2*right*d/(right+d):0;
    return a+f*(l+f*(3*d-2*l-r+f*(l+r-2*d)));
}
export function foot(phase,gait,back,contact,strength,stride,size,travelWeight=strength){
    const g=profiles[gait]||profiles[1],idx=+back;
    const lead=gait===3&&contact>(back?.12:.30);
    const stance=g.stance[idx]+(lead?.021:0);
    const metres=stride>0?stride:gait===3?3.45:gait===2?2.1:1.55;
    const reach=Math.min(.525,metres*stance/(2*size))*travelWeight;
    if(phase<=stance)return [reach*(2*phase/stance-1),0,-.095*strength*Math.sin(Math.PI*phase/stance)**2];
    const t=(phase-stance)/(1-stance),arc=curve(g.swing,t),flex=curve(g.fold,t);
    const p=t*t*(3-2*t);
    const sweep=1-2*p+.115*Math.sin(2*Math.PI*t);
    const lift=g.peak[idx]*arc*strength*(lead?1.055:1);
    return [reach*sweep,lift,flex*strength*(back?-.31:.62)];
}
// Renderer only. Rhythm is distance-driven for walk/trot/backing; matching
// that distance reduces artificial sliding in the straight-line stance target.
export function visualTravel(gait, speed, canterStride, backing=false){
    if(backing)return {stride:.8,weight:1};
    if(!gait||speed<=.25)return {stride:0,weight:0};
    const t=Math.min(1,(speed-.25)/.25);
    return {stride:gait===1?1.55:gait===2?2.1:canterStride,weight:t*t*(3-2*t)};
}

// Two-bone sagittal IK with vertical priority. Previously clipping radial
// distance shortened both axes, lifting the sole on a reachable ground plane.
// Clip horizontal reach first, preserving requested height whenever possible.
export function solveLeg(upper,lower,back,reach,down){
    const max=upper+lower-.002;
    const min=Math.abs(upper-lower)+.002;
    const y=Math.min(max,Math.max(min,down));
    const maxX=Math.sqrt(Math.max(0,max*max-y*y));
    const z=Math.max(-maxX,Math.min(maxX,reach));
    const d2=z*z+y*y;
    const knee=Math.acos(Math.max(-1,Math.min(1,(d2-upper*upper-lower*lower)/(2*upper*lower))))*(back?1:-1);
    const hip=Math.atan2(-z,y)-Math.atan2(lower*Math.sin(knee),upper+lower*Math.cos(knee));
    return {hip,knee,reach:z,down:y};
}

// Vertical head excursion, sampled once per stride, not once per frame.
const nod=[
    [0,0],[.1,.64,.98,.44,-.54,-1,-.38,.29,.86,.54,-.58,-.92,.1],
    [0,.45,.79,.16,-.52,-.72,0,.45,.79,.16,-.52,-.72,0],
    [.69,.93,.81,.34,-.16,-.77,-1,-.71,-.34,.04,.32,.56,.69]
];
export function headMotion(phase,gait){
    const k=nod[gait]||nod[0],n=k.length-1,u=(phase-Math.floor(phase))*n;
    const i=Math.floor(u),t=u-i,a=k[i],b=k[i+1];
    const l=(b-k[(i+n-1)%n])*.5,r=(k[(i+2)%n]-a)*.5;
    return (a+t*(l+t*(3*(b-a)-2*l-r+t*(l+r-2*(b-a)))))*[0,.062,.032,.087][gait];
}

// Visual-only jump envelope. Each pair folds and extends at a different time.
export function jumpLeg(t,back,leading){
    const p=Math.max(0,Math.min(1,t));
    const u=p+(leading?1:-1)*.041*Math.sin(Math.PI*p);
    const tuck=curve(back?[0,.015,.11,.44,.88,1,.79,.29,0]:[0,.38,.84,1,.98,.79,.32,.045,0],u);
    const trail=back?curve([0,.55,.72,.24,0,0,0],u):0;
    const extend=back?0:curve([0,0,0,0,.06,.33,.79,.86,0],u);
    return [(back?-.55:1.04)*tuck-.73*trail+.27*extend,
        (back?.63:-1.55)*tuck+.3*trail+.15*extend,
        (back?-.32:.46)*tuck-.39*extend];
}

import {pulses} from './imu.mjs';
// Normalised resultant acceleration, phase-locked for secondary motion only.
export function impulse(phase,gait){
    const row=pulses[gait]||pulses[0];
    const x=(phase-(gait===3?.04:.02))*(gait===3?1:2);
    const u=(x-Math.floor(x))*row.length,i=Math.floor(u),t=u-i;
    return row[i]+(row[(i+1)%row.length]-row[i])*t;
}
