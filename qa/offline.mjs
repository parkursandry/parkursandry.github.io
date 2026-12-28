import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {dirname,resolve,relative} from 'node:path';
const root=new URL('../',import.meta.url).pathname;
const text=readFileSync(root+'sw.js','utf8');
const files=JSON.parse(text.match(/const FILES=(\[[^\]]+\])/)[1]);
const cached=new Set(files.map(x=>resolve(root,x)));
for(const f of files)assert.ok(existsSync(resolve(root,f)),f);
const visited=new Set();
function visit(path){
 if(visited.has(path))return;
 visited.add(path);assert.ok(cached.has(path),'offline missing '+relative(root,path));
 const src=readFileSync(path,'utf8');
 for(const match of src.matchAll(/(?:from\s*|import\s*\(\s*|import\s*)['"](\.\.?\/[^'"]+)['"]/g)){
    const child=resolve(dirname(path),match[1]);visit(child);
 }
}
for(const f of ['game.mjs','lobby.mjs'])visit(resolve(root,f));
assert.ok(visited.has(resolve(root,'rig.mjs'))&&visited.has(resolve(root,'performance.mjs')));
console.log(visited.size,'transitive module paths in offline cache,',files.length,'static cache files exist');
