import * as T from './vendor/three.module.min.js';
// Local Poly Haven CC0 assets. Neutral texels keep offline upgrades drawable
// if an older cache has not yet finished downloading the photographs.
const maps=new Map();
export function photo(name,repeatX=1,repeatY=repeatX){
    const id=name+'/'+repeatX+'/'+repeatY;
    if(maps.has(id))return maps.get(id);
    const normal=name.endsWith('nor_gl'),linear=normal||name.endsWith('Rough');
    const pixel=document.createElement('canvas');pixel.width=pixel.height=2;
    const ctx=pixel.getContext('2d');ctx.fillStyle=normal?'#8080ff':linear?'#eeeeee':name.startsWith('aerial')?'#75854a':name.startsWith('forrest')?'#604e34':'#af9978';ctx.fillRect(0,0,2,2);
    const tex=new T.Texture(pixel);
    if(!linear)tex.colorSpace=T.SRGBColorSpace;
    tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(repeatX,repeatY);
    tex.anisotropy=4;tex.needsUpdate=true;
    const image=new Image();
    image.onload=()=>{tex.image=image;tex.needsUpdate=true};
    image.src=new URL('./textures/'+name+'.webp',import.meta.url).href;
    maps.set(id,tex);return tex;
}
export function sand(material){
    material.normalMap=photo('sand_01-nor_gl',21,25);
    material.normalScale.set(.52,.52);
    material.roughnessMap=photo('sand_01-Rough',21,25);
    material.onBeforeCompile=shader=>{
        shader.uniforms.uSand={value:photo('sand_01-Diffuse')};
        shader.fragmentShader='uniform sampler2D uSand;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
            #include <map_fragment>
            vec3 grit=texture2D(uSand,vMapUv*vec2(2.1,2.08333)).rgb;
            vec3 broad=texture2D(uSand,vMapUv.yx*.37).rgb;
            diffuseColor.rgb=mix(diffuseColor.rgb,grit*vec3(1.09,1.,.88),.61)*(.79+.49*broad.r);
        `);
    };
}
