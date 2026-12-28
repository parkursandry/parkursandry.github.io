"""Initial GLB admission check. Does not certify anatomy or animation quality."""
import argparse, json, sys, hashlib
from pathlib import Path
import bpy
from mathutils import Vector
p=argparse.ArgumentParser()
p.add_argument('file', type=Path)
p.add_argument('--kind', choices=['horse','rider','prop'], required=True)
p.add_argument('--source', required=True)
p.add_argument('--license', required=True)
p.add_argument('--report', type=Path, required=True)
a=p.parse_args(sys.argv[sys.argv.index('--')+1:])
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(a.file.resolve()))
meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']
rigs=[o for o in bpy.context.scene.objects if o.type=='ARMATURE']
triangles=0
points=[]
issues=[]
skinned=0
for o in meshes:
    o.data.calc_loop_triangles()
    triangles+=len(o.data.loop_triangles)
    points.extend(o.matrix_world @ Vector(v) for v in o.bound_box)
    if not o.data.uv_layers: issues.append(f'{o.name}: missing UV')
    if not o.data.materials: issues.append(f'{o.name}: missing material')
    if any(m.type=='ARMATURE' and m.object for m in o.modifiers) and o.vertex_groups:
        skinned+=1
if not meshes: issues.append('No meshes')
if triangles>60000 and a.kind in ('horse','rider'): issues.append('Above initial 60k triangle budget')
if a.kind in ('horse','rider') and not (rigs and skinned): issues.append('Missing armature or skinned mesh')
if a.kind in ('horse','rider') and not bpy.data.actions: issues.append('No animation actions; needs motion review')
bounds=[round(max(v[i] for v in points)-min(v[i] for v in points),4) for i in range(3)] if points else []
report={'file':a.file.name,'sha256':hashlib.sha256(a.file.read_bytes()).hexdigest(),'source':a.source,'licenseDeclaration':a.license,'kind':a.kind,'triangles':triangles,'boundsMetersXYZ':bounds,'meshCount':len(meshes),'rigBones':[len(o.data.bones) for o in rigs],'skinnedMeshes':skinned,'actions':[x.name for x in bpy.data.actions],'issues':issues,'status':'needs_correction' if issues else 'awaiting_manual_anatomy_and_motion_review'}
a.report.write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report))
