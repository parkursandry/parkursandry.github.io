import bpy,math,sys
from mathutils import Vector
source,output=sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.open_mainfile(filepath=source)
scene=bpy.context.scene
for i,o in enumerate([o for o in scene.objects if o.type=='ARMATURE']):
    o.location.x=0;o.location.y=(i-1)*3.7
    o.show_in_front=False
bpy.ops.object.camera_add(location=(12,-1.7,3.8))
cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,1.3))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO';cam.data.ortho_scale=12.4;scene.camera=cam
scene.render.engine='BLENDER_WORKBENCH'
scene.display.shading.light='STUDIO';scene.display.shading.color_type='VERTEX'
scene.display.shading.show_shadows=True;scene.display.shading.show_cavity=True
scene.display.shading.cavity_type='BOTH';scene.display.shading.background_type='WORLD';scene.world.color=(.10,.10,.10)
scene.render.resolution_x=1500;scene.render.resolution_y=650;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.filepath=output
scene.frame_set(15)
bpy.ops.render.render(write_still=True)
print('PREVIEW OK')
