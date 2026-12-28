"""Reimport independent GLBs and render same-scale side views (source, mid, low)."""
from pathlib import Path
import bpy
from mathutils import Vector
out=Path(__file__).resolve().parent.parent/'assets'/'horse'
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
for n,name in enumerate(('horse-source.glb','horse-mid.glb','horse-low.glb')):
    before=set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(out/name))
    objects=set(bpy.data.objects)-before
    meshes=[o for o in objects if o.type=='MESH']
    assert len(meshes)==1 and len(meshes[0].data.polygons)>0
    for o in objects:
        if not o.parent:o.location.y+=(n-1)*3.1
    print(name,len(meshes[0].data.vertices),'vertices',len(meshes[0].data.polygons),'polygons')
scene=bpy.context.scene
bpy.ops.object.camera_add(location=(12,0,-.12))
camera=bpy.context.object;camera.rotation_euler=(Vector((0,0,-.12))-camera.location).to_track_quat('-Z','Y').to_euler()
camera.data.type='ORTHO';camera.data.ortho_scale=10.6;scene.camera=camera
scene.render.engine='BLENDER_WORKBENCH'
scene.display.shading.light='STUDIO';scene.display.shading.studiolight_rotate_z=.4
scene.display.shading.color_type='SINGLE';scene.display.shading.single_color=(.63,.40,.25)
scene.display.shading.show_shadows=True;scene.display.shading.show_cavity=True
scene.display.shading.background_type='WORLD';scene.world.color=(.16,.16,.16)
scene.render.resolution_x=1500;scene.render.resolution_y=480;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.filepath=str(out/'comparison.png')
bpy.ops.render.render(write_still=True)
