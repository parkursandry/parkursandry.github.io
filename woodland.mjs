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
    for (let i = 0; i < 1450; i++) {
        const inner = i < 440;
        const x = (random() - .5) * (inner ? 144 : 476);
        const z = (random() - .5) * (inner ? 156 : 476);
        if (valley && (x > -36 || z > 31)) continue;
        const onPath = path.slice(1).some(([bx, bz], index) => {
            const [ax, az] = path[index];
            const t = projection(x, z, ax, az, bx, bz);
            return Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)) < 4.7;
        });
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
