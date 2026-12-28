"""Audit and optimize original TripoSR OBJ; static preview, not production riding mesh.
Usage: blender -b -t 2 -P tools/triposr_atlas.py -- source.obj output_directory
"""
import sys, json, hashlib, base64, struct, math
from pathlib import Path
import bpy, bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree
src,dest=map(Path,sys.argv[sys.argv.index('--')+1:]);dest.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
vs=[];cols=[];fs=[]
for line in src.read_text().splitlines():
    p=line.split()
    if not p: continue
    if p[0]=='v':
        vs.append(tuple(map(float,p[1:4])));cols.append(tuple(map(float,p[4:7])) if len(p)>=7 else (.5,.3,.2))
    if p[0]=='f': fs.append(tuple(int(v.split('/')[0])-1 for v in p[1:]))
mn=[min(v[i] for v in vs) for i in range(3)];mx=[max(v[i] for v in vs) for i in range(3)]
# TripoSR OBJ coordinates X=image horizontal,Y=up,Z=depth; game faces -Z.
# Orient so its head at negative image X points towards negative game Z.
# Blender axes = game X, -game Z, game Y.
scale=2.40/(mx[1]-mn[1]);cx=(mn[0]+mx[0])/2;cz=(mn[2]+mx[2])/2
mesh=bpy.data.meshes.new('Atlas TripoSR source')
mesh.from_pydata([((z-cz)*scale,-(x-cx)*scale,(y-mn[1])*scale) for x,y,z in vs],[],fs);mesh.update()
obj=bpy.data.objects.new('Atlas TripoSR',mesh);bpy.context.collection.objects.link(obj)
# Source colors are sRGB; Blender stores them in linear color space.
attr=mesh.color_attributes.new(name='Color',type='BYTE_COLOR',domain='POINT')
for d,c in zip(attr.data,cols): d.color_srgb=(*c,1)
mesh.color_attributes.active_color=attr
mat=bpy.data.materials.new('TripoSR vertex colour');mat.use_nodes=True
nodes=mat.node_tree.nodes;vc=nodes.new('ShaderNodeVertexColor');vc.layer_name='Color'
mat.node_tree.links.new(vc.outputs['Color'],nodes.get('Principled BSDF').inputs['Base Color'])
nodes.get('Principled BSDF').inputs['Roughness'].default_value=.82;mesh.materials.append(mat)
def select(o):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
def stats(o):
    b=bmesh.new();b.from_mesh(o.data); result={'vertices':len(b.verts),'triangles':sum(len(f.verts)-2 for f in b.faces),'boundary_edges':sum(e.is_boundary for e in b.edges),'nonmanifold_edges':sum(not e.is_manifold for e in b.edges),'degenerate_faces':sum(f.calc_area()<1e-10 for f in b.faces)}
    seen=set();sizes=[]
    for v in b.verts:
        if v in seen:continue
        queue=[v];seen.add(v);count=0
        while queue:
            u=queue.pop();count+=1
            for edge in u.link_edges:
                w=edge.other_vert(u)
                if w not in seen:seen.add(w);queue.append(w)
        sizes.append(count)
    result['components']=len(sizes);result['component_vertices']=sorted(sizes,reverse=True)[:12]
    b.free();return result
def export(o,path):
    select(o)
    for p in o.data.polygons:p.use_smooth=True
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',use_selection=True,export_yup=True)
    return path.stat().st_size
report={'generator':'TripoSR public third-party Space','source_sha256':hashlib.sha256(src.read_bytes()).hexdigest(),'original_obj_color':'vertex RGB','original_uv':False,'original_rig':False,'source':stats(obj),'source_bounds_obj':[mn,mx],'scale_note':'normalized height 2.4m incl. head/ears; not a measured real horse','blender':bpy.app.version_string,'lods':{},'status':'static review only'}
select(obj)
# Correct winding by recalculating normals; keep vertex colours and geometry.
b=bmesh.new();b.from_mesh(obj.data);bmesh.ops.recalc_face_normals(b,faces=list(b.faces));b.to_mesh(obj.data);b.free();obj.data.update()
report['source']['glb_bytes']=export(obj,dest/'atlas-raw.glb')
for name,target in [('mid',22000),('low',10000)]:
    o=obj.copy();o.data=obj.data.copy();bpy.context.collection.objects.link(o);select(o)
    mod=o.modifiers.new('Decimate','DECIMATE');mod.ratio=target/report['source']['triangles'];mod.use_collapse_triangulate=True
    bpy.ops.object.modifier_apply(modifier=mod.name);o.data.calc_loop_triangles()
    report['lods'][name]=stats(o);report['lods'][name]['glb_bytes']=export(o,dest/f'atlas-{name}.glb')
    if name=='mid':
        pos=b''.join(struct.pack('<hhh',round(v.co.x*10000),round(v.co.z*10000),round(-v.co.y*10000)) for v in o.data.vertices)
        face=b''.join(struct.pack('<HHH',*f.vertices) for f in o.data.loop_triangles)
        color=o.data.color_attributes.get('Color')
        rgb=b''.join(bytes(round(max(0,min(1,c))*255) for c in d.color_srgb[:3]) for d in color.data)
        (dest/'preview.mjs').write_text('// TripoSR generated, static review geometry only.\n'+''.join('export const '+key+'="'+base64.b64encode(value).decode()+'";\n' for key,value in [('points',pos),('faces',face),('rgb',rgb)]))
    bpy.data.objects.remove(o,do_unlink=True)
scene=bpy.context.scene
scene.render.engine='BLENDER_WORKBENCH'
scene.display.shading.light='STUDIO';scene.display.shading.color_type='VERTEX';scene.display.shading.show_shadows=True
scene.display.shading.show_cavity=True;scene.display.shading.background_type='WORLD';scene.world=bpy.data.worlds.new('Audit world');scene.world.color=(.17,.17,.17)
scene.render.resolution_x=800;scene.render.resolution_y=650;scene.render.resolution_percentage=100;scene.render.image_settings.file_format='PNG'
bpy.ops.object.camera_add(location=(5,0,1.35));cam=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=3.25;scene.camera=cam
for name,loc in [('side',(5,0,1.35)),('opposite',(-5,0,1.35)),('front',(0,5,1.35)),('threequarter',(5,3,2.4))]:
    cam.location=loc;cam.rotation_euler=(Vector((0,0,1.2))-cam.location).to_track_quat('-Z','Y').to_euler()
    scene.render.filepath=str(dest/f'{name}.png');bpy.ops.render.render(write_still=True)
(dest/'audit.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report))
