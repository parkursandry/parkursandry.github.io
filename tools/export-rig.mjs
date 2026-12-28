// Exports Parkur Sandry's OWN runtime mesh and skin weights for authoring.
// Usage: node tools/export-rig.mjs /tmp/parkur-rig.json
import {writeFileSync,readFileSync} from 'node:fs';
import {surface} from '../anatomy.mjs';
import {foot} from '../stride.mjs';
import {solveDistalLeg,pasternAngle} from '../rig.mjs';
const src=readFileSync(new URL('../game.mjs',import.meta.url),'utf8');
const horses=Function(src.slice(src.indexOf('const horses ='),src.indexOf('const gaits ='))+';return horses')();
const builds=Function(src.slice(src.indexOf('const horseBuilds ='),src.indexOf('function horseLoft('))+';return horseBuilds')();
const build=Function('breedIndex','horseBuilds',src.slice(src.indexOf('    const base=horseBuilds['),src.indexOf('    const root = group(parent);',src.indexOf('    const base=horseBuilds[')))+';return build');
const phases=Function(src.slice(src.indexOf('function legFootfalls'),src.indexOf('function jumpShape'))+';return legFootfalls')();
const plain=ary=>Array.from(ary);
const models=horses.filter(h=>['Luna','Figa','Iskra'].includes(h.name)).map(h=>{
 const b=build(horses.indexOf(h),builds),g=surface(h,b);
 const at=[['body',-1,[0,0,0],[0,.1,-.61*b.length]],
    ['neck',0,[0,.1,-.61*b.length],[0,.1+.74*b.neck,-.61*b.length-.56]],
    ['head',1,[0,.1+.74*b.neck,-.61*b.length-.56],[0,.1+.74*b.neck,-.61*b.length-1.0]]];
 const limbs=[];
 for(const back of [false,true])for(const side of [-1,1]){
    const p=(back?'hind':'fore')+(side<0?'_L':'_R'),i=at.length;
    const x=side*.231*b.barrel,y=-.145*b.legs,z=(back?.655:-.628)*b.length,upper=(back?.60:.55)*b.legs,lower=(back?.58:.588)*b.legs,pastern=.135*b.legs;
    at.push([p+'_upper',0,[x,y,z],[x,y-upper,z]],[p+'_lower',i,[x,y-upper,z],[x,y-upper-lower+pastern,z]],
        [p+'_pastern',i+1,[x,y-upper-lower+pastern,z],[x,y-upper-lower,z]],[p+'_hoof',i+2,[x,y-upper-lower,z],[x,y-upper-lower-.077,z]]);
    limbs.push({upper,lower,pastern,back,standing:(1.33-.145)*b.legs-.077})
 }
 const clips=[];
 for(let gait=1;gait<=3;gait++){
    const cycle=phases(gait,1);
    clips.push({name:['','walk','trot','canter'][gait],frames:Array.from({length:61},(_,i)=>limbs.map((l,k)=>{
        const phase=(1+i/60-cycle[k])%1,[z,lift,flex]=foot(phase,gait,l.back,cycle[k],1,0,h.size);
        const p=solveDistalLeg(l.upper,l.lower,l.pastern,l.back,z,l.standing-lift,pasternAngle(lift,flex,l.back));
        return [p.hip,p.knee,p.pastern,p.hoof+flex+lift*(l.back?-.5:.8)];
    }))});
 }
 return {name:h.name,size:h.size,standing:1.33*b.legs,bones:at,positions:plain(g.attributes.position.array),colors:plain(g.attributes.color.array),
    faces:plain(g.index.array),skinIndex:plain(g.attributes.skinIndex.array),skinWeight:plain(g.attributes.skinWeight.array),clips};
});
writeFileSync(process.argv[2]||'/tmp/parkur-rig.json',JSON.stringify({version:'6.3.0-rc2',models}));
console.log('Exported',models.map(m=>m.name).join(', '),'with',models[0].bones.length,'bones each');
