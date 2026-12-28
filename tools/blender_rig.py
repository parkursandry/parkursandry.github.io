"""Build editable Blender project and GLB from the ORIGINAL Parkur horse skin.
Usage: blender -b --python tools/blender_rig.py -- /tmp/parkur-rig.json /tmp/parkur-rig
This is an authoring preview, without saddle, rider, mane, gameplay or scene.
"""
import bpy,json,sys,math,os
from mathutils import Vector,Quaternion
source,out=sys.argv[sys.argv.index('--')+1:]
data=json.load(open(source,encoding='utf8'))
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def point(p):return (p[0],-p[2],p[1])
def chunks(a,n):return [a[i:i+n] for i in range(0,len(a),n)]
for ix,m in enumerate(data['models']):
    arm=bpy.data.armatures.new(m['name']+'_skeleton')
    rig=bpy.data.objects.new(m['name']+'_rig',arm);bpy.context.collection.objects.link(rig)
    rig.show_in_front=True;rig.location=(4.0*(ix-1),0,m['standing']*m['size']);rig.scale=(m['size'],)*3
    bpy.context.view_layer.objects.active=rig;rig.select_set(True);bpy.ops.object.mode_set(mode='EDIT')
    eb=[]
    for name,parent,h,t in m['bones']:
        b=arm.edit_bones.new(name);b.head=point(h);b.tail=point(t)
        if parent>=0:b.parent=eb[parent]
        eb.append(b)
    bpy.ops.object.mode_set(mode='OBJECT');rig.select_set(False)
    mesh=bpy.data.meshes.new(m['name']+'_skin')
    mesh.from_pydata([point(p) for p in chunks(m['positions'],3)],[],chunks(m['faces'],3));mesh.update()
    obj=bpy.data.objects.new(m['name']+'_skin',mesh);bpy.context.collection.objects.link(obj)
    obj.parent=rig
    for p in mesh.polygons:p.use_smooth=True
    attr=mesh.color_attributes.new(name='Coat',type='FLOAT_COLOR',domain='POINT')
    for i,c in enumerate(chunks(m['colors'],3)):attr.data[i].color=(*c,1)
    mat=bpy.data.materials.new(m['name']+'_coat');mat.use_nodes=True
    color=mat.node_tree.nodes.new('ShaderNodeVertexColor');color.layer_name='Coat'
    bsdf=mat.node_tree.nodes.get('Principled BSDF');bsdf.inputs['Roughness'].default_value=.5
    mat.node_tree.links.new(color.outputs['Color'],bsdf.inputs['Base Color']);obj.data.materials.append(mat)
    groups=[obj.vertex_groups.new(name=b[0]) for b in m['bones']]
    for i,(ids,weights) in enumerate(zip(chunks(m['skinIndex'],4),chunks(m['skinWeight'],4))):
        for j,w in zip(ids,weights):
            if w>0:groups[j].add([i],w,'REPLACE')
    mod=obj.modifiers.new('Skin — 19 bones','ARMATURE');mod.object=rig;mod.use_deform_preserve_volume=False
    rig.animation_data_create()
    actions=[]
    for clip in m['clips']:
        action=bpy.data.actions.new(m['name']+'_'+clip['name']);rig.animation_data.action=action
        for frame,legs in enumerate(clip['frames'],1):
            for i,angles in enumerate(legs):
                for j,angle in enumerate(angles):
                    bone=rig.pose.bones[m['bones'][3+i*4+j][0]]
                    axis=bone.bone.matrix_local.to_3x3().inverted()@Vector((1,0,0))
                    bone.rotation_mode='QUATERNION';bone.rotation_quaternion=Quaternion(axis,angle)
                    bone.keyframe_insert('rotation_quaternion',frame=frame,group=bone.name)
        action.use_fake_user=True
        actions.append(action)
    rig.animation_data.action=actions[0]
    # NLA stashes the other cycles for glTF export while keeping one active.
    for action in actions[1:]:
        track=rig.animation_data.nla_tracks.new();track.name=action.name;track.strips.new(action.name,1,action);track.mute=True
    print(m['name'],len(mesh.vertices),len(mesh.polygons),'bones',len(arm.bones),'actions',len(actions))
    assert len(arm.bones)==19 and len(mesh.vertices)==14902
scene=bpy.context.scene;scene.frame_start=1;scene.frame_end=61;scene.render.fps=30;scene.frame_set(15)
# Check evaluated mesh coordinates before export.
deps=bpy.context.evaluated_depsgraph_get()
for obj in [o for o in scene.objects if o.type=='MESH']:
    e=obj.evaluated_get(deps);me=e.to_mesh()
    assert len(me.vertices)==14902 and all(math.isfinite(x) for v in me.vertices for x in v.co)
    e.to_mesh_clear()
bpy.ops.wm.save_as_mainfile(filepath=out+'.blend',compress=True)
bpy.ops.export_scene.gltf(filepath=out+'.glb',export_format='GLB',export_animations=True,export_animation_mode='ACTIONS',export_yup=True)
print('OUTPUT:',out+'.blend',out+'.glb')
