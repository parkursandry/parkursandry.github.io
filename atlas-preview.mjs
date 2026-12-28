import {points,faces,rgb} from './assets/horse/atlas-ai/preview.mjs';
function bytes(s){return Uint8Array.from(atob(s),c=>c.charCodeAt(0))}
export function atlasGeometry(T){
 const p=bytes(points), f=bytes(faces), c=bytes(rgb), pv=new DataView(p.buffer),fv=new DataView(f.buffer);
 const pos=new Float32Array(p.length/2), indices=new Uint16Array(f.length/2),col=new Float32Array(c.length);
 for(let i=0;i<pos.length;i++)pos[i]=pv.getInt16(i*2,true)/10000;
 for(let i=0;i<indices.length;i++)indices[i]=fv.getUint16(i*2,true);
 for(let i=0;i<c.length;i++){const x=c[i]/255;col[i]=x<=.04045?x/12.92:((x+.055)/1.055)**2.4}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(new T.BufferAttribute(indices,1));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
export function createAtlasPreview(T){
 return new T.Mesh(atlasGeometry(T),new T.MeshStandardMaterial({vertexColors:true,roughness:.91,metalness:0,side:T.DoubleSide}));
}
