// Local coordinates are in metres. The approach also keeps the spawn clear.
export const trailGates = [[0,29],[-17,15],[-25,-9],[-10,-32],[18,-29],[24,-5],[12,21]];
export const trailPath = [[0,41], ...trailGates, trailGates[0]];

export const meadowLoop = [[0,29],[-26,15],[-48,-1],[-92,-33],[-118,-4],[-94,32],[-54,47],[-17,38],[0,29]];

function projection(x, z, ax, az, bx, bz) {
    const dx = bx - ax, dz = bz - az;
    const length2 = dx * dx + dz * dz;
    return length2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / length2)) : 0;
}

export function makeWoodland(random, path = trailPath, valley = false) {
    const trees = [];
    const segments=path.slice(1).map(([x,z],i)=>[...path[i],x,z]);
    function nearPath(x,z,r) {
        return segments.some(([ax,az,bx,bz])=>{
            if(x<Math.min(ax,bx)-r||x>Math.max(ax,bx)+r||z<Math.min(az,bz)-r||z>Math.max(az,bz)+r)return false;
            const t=projection(x,z,ax,az,bx,bz);
            return Math.hypot(x-ax-t*(bx-ax),z-az-t*(bz-az))<r;
        });
    }
    if(valley){
        for(const [ax,az,bx,bz] of segments){
            const length=Math.hypot(bx-ax,bz-az);
            for(let d=5;d<length;d+=7+random()*6){
                const side=(random()<.5?-1:1)*(5.7+3*random());
                const x=ax+((bx-ax)*d-(bz-az)*side)/length,z=az+((bz-az)*d+(bx-ax)*side)/length;
                if(Math.abs(x+30)<8||nearPath(x,z,5.4)||trees.some(tr=>Math.hypot(tr.x-x,tr.z-z)<4.4))continue;
                const height=5+4*random();trees.push({x,z,height,radius:height*.045,birch:random()<.55});
            }
        }
    }
    for (let i = 0; i < 1450; i++) {
        const inner = i < 440;
        const x = (random() - .5) * (inner ? 144 : 476);
        const z = (random() - .5) * (inner ? 156 : 476);
        if (valley && (x > -36 || z > 31)) continue;
        const onPath=nearPath(x,z,4.7);
        const onLoop = !valley && meadowLoop.slice(1).some(([bx,bz], j) => {
            const [ax,az] = meadowLoop[j], t = projection(x,z,ax,az,bx,bz);
            return Math.hypot(x-ax-t*(bx-ax), z-az-t*(bz-az)) < 5;
        });
        if (onLoop || onPath || trees.some(tree => Math.hypot(x - tree.x, z - tree.z) < 4.4)) continue;
        const height = 5 + random() * 5;
        trees.push({ x, z, height, radius: height * 0.045, birch: random() < 0.35 });
    }
    return trees;
}

// Sweep the horse's clearance circle along the entire step, including jumps.
export function hitsTrunk(ax, az, bx, bz, trees) {
    for (const tree of trees) {
        const radius = tree.radius + 1.3;
        if (tree.x < Math.min(ax,bx)-radius || tree.x > Math.max(ax,bx)+radius ||
            tree.z < Math.min(az,bz)-radius || tree.z > Math.max(az,bz)+radius) continue;
        const t = projection(tree.x, tree.z, ax, az, bx, bz);
        const dx = ax + t * (bx - ax) - tree.x, dz = az + t * (bz - az) - tree.z;
        if (dx * dx + dz * dz < radius * radius) return true;
    }
    return false;
}
