"""Reproducible Blender 4.x mesh audit and LOD export; run in repository root.
blender -b -t 2 -P tools/blender_horse.py
The existing Parkur model is the only geometry input. No outside assets.
"""
import base64, json, re, struct, hashlib, math
from pathlib import Path
import bpy, bmesh
from mathutils.bvhtree import BVHTree
from mathutils import Vector

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets' / 'horse'
OUT.mkdir(parents=True, exist_ok=True)
source = (ROOT / 'warmblood.mjs').read_bytes()
def decode(name, fmt):
    data = base64.b64decode(re.search(rb'export const '+name.encode()+rb'="([^"]+)"', source)[1])
    return list(struct.iter_unpack(fmt, data))
points = decode('points','<hhh')
faces = decode('faces','<HHH')
assert all(max(f)<len(points) for f in faces)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
# Three Y-up -> Blender Z-up (preserves handedness).
verts = [(x/10000,-z/10000,y/10000) for x,y,z in points]
mesh = bpy.data.meshes.new('Parkur source')
mesh.from_pydata(verts, [], faces)
mesh.update()
obj = bpy.data.objects.new('Parkur source',mesh)
bpy.context.collection.objects.link(obj)
def select(o):
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active=o
def stats(o):
    b=bmesh.new(); b.from_mesh(o.data)
    result={'vertices':len(b.verts),'triangles':sum(len(f.verts)-2 for f in b.faces),
        'boundary_edges':sum(e.is_boundary for e in b.edges),
        'nonmanifold_edges':sum(not e.is_manifold for e in b.edges),
        'degenerate_faces':sum(f.calc_area()<1e-10 for f in b.faces)}
    b.free()
    return result
def tree(o):
    return BVHTree.FromPolygons([v.co.copy() for v in o.data.vertices],[tuple(p.vertices) for p in o.data.polygons])
def errors(a,b):
    bv=tree(b)
    d=sorted(bv.find_nearest(v.co)[3] for v in a.data.vertices)
    return {'p95_mm':round(d[int(.95*(len(d)-1))]*1000,3),'max_mm':round(d[-1]*1000,3)}
def runtime_mesh(o,name):
    o.data.calc_loop_triangles()
    p=b''.join(struct.pack('<hhh',round(v.co.x*10000),round(v.co.z*10000),round(-v.co.y*10000)) for v in o.data.vertices)
    f=b''.join(struct.pack('<HHH',*tri.vertices) for tri in o.data.loop_triangles)
    (OUT/name).write_text('// Generated from warmblood.mjs with Blender; do not edit.\nexport const points="'+base64.b64encode(p).decode()+'";\nexport const faces="'+base64.b64encode(f).decode()+'";\n')
def export(o,name):
    select(o)
    for p in o.data.polygons:p.use_smooth=True
    bpy.ops.export_scene.gltf(filepath=str(OUT/name),export_format='GLB',use_selection=True,export_yup=True)
    raw=(OUT/name).read_bytes()
    assert raw[:4]==b'glTF' and struct.unpack_from('<I',raw,8)[0]==len(raw)
    return len(raw)
select(obj)
report={'blender':bpy.app.version_string,'source_sha256':hashlib.sha256(source).hexdigest(),
    'source':stats(obj),'lods':{},'units':'metres','validation':'geometry only; no anatomy or animation certification'}
report['source']['glb_bytes']=export(obj,'horse-source.glb')
# Quantisation in the original mesh creates a few zero-area triangles.
# Weld coincident points before LOD generation and check closure again.
b=bmesh.new(); b.from_mesh(obj.data)
bmesh.ops.remove_doubles(b,verts=list(b.verts),dist=.00015)
bmesh.ops.dissolve_degenerate(b,edges=list(b.edges),dist=.00015)
bmesh.ops.triangulate(b,faces=list(b.faces))
b.to_mesh(obj.data);b.free();obj.data.update()
report['repaired']=stats(obj)
report['repaired']['glb_bytes']=export(obj,'horse-repaired.glb')
assert report['repaired']['nonmanifold_edges']==0 and report['repaired']['degenerate_faces']==0
runtime_mesh(obj,'full.mjs')
for name,ratio in [('mid',.60),('low',.35)]:
    o=obj.copy();o.data=obj.data.copy();o.name='Parkur '+name
    bpy.context.collection.objects.link(o);select(o)
    mod=o.modifiers.new('LOD collapse','DECIMATE');mod.ratio=ratio;mod.use_collapse_triangulate=True
    bpy.ops.object.modifier_apply(modifier=mod.name)
    o.data.calc_loop_triangles()
    st=stats(o);st['source_to_lod']=errors(obj,o);st['lod_to_source']=errors(o,obj)
    st['glb_bytes']=export(o,'horse-'+name+'.glb')
    st['eligible']=st['nonmanifold_edges']<=report['source']['nonmanifold_edges'] and st['degenerate_faces']==0 and st['source_to_lod']['p95_mm']<=5 and st['source_to_lod']['max_mm']<=25
    report['lods'][name]=st
    if name=='low' and st['eligible']:
        runtime_mesh(o,'low.mjs')
    bpy.data.objects.remove(o,do_unlink=True)
select(obj)
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'horse-source.blend'))
(OUT/'audit.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
