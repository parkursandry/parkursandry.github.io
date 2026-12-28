"""Original English jumping tack fitted by ray-casting the existing horse mesh.
Run blender -b -t 2 -P tools/blender_tack.py. No external geometry or textures.
Coordinates in metres: x lateral, y vertical, z rearward (Three.js).
"""
import bpy,bmesh,base64,struct,json,re,math
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from pathlib import Path
from math import sin,cos,pi,sqrt
ROOT=Path(__file__).resolve().parents[1]; OUT=ROOT/'assets/tack';OUT.mkdir(exist_ok=True)
s=(ROOT/'assets/horse/full.mjs').read_text()
def decode(name,fmt): return list(struct.iter_unpack(fmt,base64.b64decode(re.search(r'export const '+name+r'="([^"]+)"',s)[1])))
v=[Vector(tuple(x/10000 for x in p)) for p in decode('points','<hhh')]
f=decode('faces','<HHH'); bvh=BVHTree.FromPolygons(v,f,all_triangles=True)
def fit(a,z,clear):
    d=Vector((sin(a),cos(a),0));p,n,ix,dist=bvh.ray_cast(Vector((0,0,z)),d,4)
    if p is None: raise ValueError((a,z))
    return p+d*clear
def bcoord(p):return (p[0],-p[2],p[1])
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
parts={}; colors={'pad':(.27,.40,.32),'binding':(.65,.76,.55),'seat':(.075,.052,.045),'flaps':(.11,.072,.045),'girth':(.13,.085,.055),'metal':(.54,.56,.58),'tread':(.055,.058,.06),'straps':(.08,.055,.04)}
metal={'metal'}
def add(role,verts,faces,shade=None):
    a=parts.setdefault(role, [[],[],[]]);off=len(a[0]);a[0].extend([tuple(p) for p in verts]);a[1].extend([tuple(i+off for i in q) for q in faces]);a[2].extend(shade or [1]*len(verts))
def shell(role,fn,m,n):
    # Two distinct skins, closed at the rim. Each role is a union of closed pieces.
    pos=[];sh=[]; faces=[];count=(m+1)*(n+1)
    for layer in (0,1):
        for i in range(m+1):
            for j in range(n+1):
                p,c=fn(i/m,j/n,layer);pos.append(p);sh.append(c)
    for i in range(m):
        for j in range(n):
            k=i*(n+1)+j;a=k;b=k+1;c=k+n+2;d=k+n+1
            faces += [(a,b,c,d),(d+count,c+count,b+count,a+count)]
    rim=list(range(n+1))+[i*(n+1)+n for i in range(1,m+1)]+[m*(n+1)+j for j in range(n-1,-1,-1)]+[i*(n+1) for i in range(m-1,0,-1)]
    for a,b in zip(rim,rim[1:]+rim[:1]):faces.append((b,a,a+count,b+count))
    add(role,pos,faces,sh)
def tube(role,path,r=.009,ns=8,closed=True):
    points=[Vector(p) for p in path];pos=[];faces=[]
    for i,p in enumerate(points):
        tangent=(points[(i+1)%len(points)]-points[(i-1)%len(points)]).normalized() if closed else (points[min(i+1,len(points)-1)]-points[max(i-1,0)]).normalized()
        axis=Vector((1,0,0)) if abs(tangent.x)<.85 else Vector((0,1,0))
        n=tangent.cross(axis).normalized();b=tangent.cross(n)
        pos.extend([p+r*(cos(2*pi*j/ns)*n+sin(2*pi*j/ns)*b) for j in range(ns)])
    for i in range(len(points) if closed else len(points)-1):
        for j in range(ns): faces.append((i*ns+j,i*ns+(j+1)%ns,((i+1)%len(points))*ns+(j+1)%ns,((i+1)%len(points))*ns+j))
    if not closed:faces.extend([tuple(range(ns-1,-1,-1)),tuple(range((len(points)-1)*ns,len(points)*ns))])
    add(role,pos,faces)
def pad_uv(u,w,layer):
    a=(u*2-1)*1.93
    end=.46-.07*(abs(u*2-1)**5)
    z=(w*2-1)*end-.035
    # diamond quilt: padded cells with subtly recessed stitching.
    q=abs(sin(pi*(u*11+w*10))*sin(pi*(u*11-w*10)))
    thickness=.013+.006*q
    return fit(a,z,.013+thickness*layer),(.89+.11*q if layer else .92)
shell('pad',pad_uv,22,22)
rim=[(0,j/16) for j in range(17)]+[(i/16,1) for i in range(1,17)]+[(1,j/16) for j in range(15,-1,-1)]+[(i/16,0) for i in range(15,0,-1)]
tube('binding',[pad_uv(u,w,1)[0] for u,w in rim],.007,6)
def seat_uv(u,w,layer):
    z=-.285+.62*w
    width=.105+.105*(sin(pi*w)**.75)+.034*w
    x=(2*u-1)*width
    edge=abs(2*u-1)
    top=.469+.077*math.exp(-((w-.025)/.19)**2)+.087*math.exp(-((w-.96)/.18)**2)-.075*edge**2
    bottom=fit(math.asin(min(.94,max(-.94,x/.38))),z,.033).y
    # Front and rear rise, a shallow concave seat, softly rounded lateral edges.
    top=max(top,bottom+.025)
    return (x,bottom+(top-bottom)*layer,z),(.88+.12*(1-edge**2))
shell('seat',seat_uv,14,20)
def flap_uv(side,u,w,layer):
    a=side*(.46+1.23*u)
    zfront=-.30-.065*sin(pi*u);zrear=.25-.14*u
    z=zfront+(zrear-zfront)*w+.015*cos(pi*w)*sin(pi*u)
    bulge=.019+.016*math.exp(-((w-.19)/.19)**2)*sin(pi*u)
    return fit(a,z,.035+bulge*layer),(.85+.15*sin(pi*w))
for side in [-1,1]:
    shell('flaps',lambda u,w,l:flap_uv(side,u,w,l),12,12)
    # Piping along front and lower edges, knee roll as a raised padded strip.
    path=[flap_uv(side,i/22,.045,1)[0] for i in range(23)]+[flap_uv(side,1,j/20,1)[0] for j in range(1,21)]
    tube('straps',path,.006,6,False)
    def knee(u,w,l):
        a=side*(.64+.88*u);z=-.281+.094*w+.045*u
        return fit(a,z,.057+(.012+.031*sin(pi*u)*sin(pi*w))*l),.96
    shell('flaps',knee,10,6)
    # Stirrup leather as a flat curved leather ribbon, reaching existing boot position.
    def strap(u,w,l):
        y=.27-.36*u;x=side*(.34+.107*u);z=.052+(w-.5)*.032
        return (x+side*.006*l,y,z),.89+.10*w
    shell('straps',strap,6,2)
    # Continuous metal iron, with rounded upper arch and flat tread.
    x=side*.447;cy=-.076;cz=.052
    outline=[(-.065,-.032),(-.071,.029),(-.056,.086),(-.028,.116),(0,.124),(.028,.116),(.056,.086),(.071,.029),(.065,-.032)]
    tube('metal',[(x,cy+y,cz+z) for z,y in outline],.009,10)
    # broad, solid ribbed tread
    def tread(u,w,l):
        return (x+(u-.5)*.069,cy-.039+.015*l,cz+(w-.5)*.135),.65+.35*(.5+.5*cos(w*2*pi*9))
    shell('tread',tread,2,12)
# Under-belly girth following actual chest, rather than a torus passing into the ribcage.
def girth(u,w,l):
    a=.80+(2*pi-1.6)*u;z=-.255+(w-.5)*.105
    return fit(a,z,.014+.011*l),.82+.18*sin(pi*w)
shell('girth',girth,28,5)
report={'blender':bpy.app.version_string,'source':'original Parkur horse skin, fitted by ray casting','units':'m','parts':{}}
objects=[];runtime={}
for role,(points,faces,shade) in parts.items():
    mesh=bpy.data.meshes.new(role);mesh.from_pydata([bcoord(p) for p in points],[],faces);mesh.update()
    bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bmesh.ops.triangulate(bm,faces=list(bm.faces))
    stats={'vertices':len(bm.verts),'triangles':len(bm.faces),'nonmanifold_edges':sum(not e.is_manifold for e in bm.edges),'degenerate_faces':sum(f.calc_area()<1e-10 for f in bm.faces)}
    assert stats['nonmanifold_edges']==0 and stats['degenerate_faces']==0,(role,stats)
    bm.to_mesh(mesh);bm.free();mesh.update()
    # Vertex order retained by bmesh without topology modifications except triangulation.
    a=mesh.color_attributes.new(name='COLOR_0',type='FLOAT_COLOR',domain='POINT')
    for i,c in enumerate(shade):a.data[i].color=(*[c*k for k in colors[role]],1)
    for p in mesh.polygons:p.use_smooth=True
    obj=bpy.data.objects.new(role,mesh);bpy.context.collection.objects.link(obj);objects.append(obj)
    mat=bpy.data.materials.new(role);mat.diffuse_color=(*colors[role],1);mat.use_nodes=True
    bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*colors[role],1)
    vc=mat.node_tree.nodes.new('ShaderNodeVertexColor');vc.layer_name='COLOR_0';mat.node_tree.links.new(vc.outputs['Color'],bs.inputs['Base Color'])
    bs.inputs['Metallic'].default_value=.82 if role in metal else 0
    bs.inputs['Roughness'].default_value=.32 if role in metal else .76 if role in ('pad','binding','tread') else .47
    obj.data.materials.append(mat)
    mesh.calc_loop_triangles()
    data=b''.join(struct.pack('<hhh',round(p.co.x*10000),round(p.co.z*10000),round(-p.co.y*10000)) for p in mesh.vertices)
    idx=b''.join(struct.pack('<HHH',*f.vertices) for f in mesh.loop_triangles)
    enc=lambda b:base64.b64encode(b).decode()
    runtime[role]={'p':enc(data),'f':enc(idx),'c':enc(bytes(round(s*255) for s in shade))}
    report['parts'][role]=stats
(OUT/'fit.mjs').write_text('// Original Blender-generated tack geometry. Do not edit by hand.\nexport const parts='+json.dumps(runtime,separators=(',',':'))+';\n')
bpy.ops.object.select_all(action='DESELECT')
for o in objects:o.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(OUT/'jump-tack.glb'),export_format='GLB',use_selection=True,export_yup=True)
report['glb_bytes']=(OUT/'jump-tack.glb').stat().st_size
report['triangles']=sum(p['triangles'] for p in report['parts'].values())
# Independent mobile LOD. Retain the same 8 material groups and transforms.
low_objects=[];low={};report['low_parts']={}
for source in objects:
    role=source.name;o=source.copy();o.data=source.data.copy();o.name=role+'-low';bpy.context.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    mod=o.modifiers.new('Mobile LOD','DECIMATE');mod.ratio=.42 if role not in ('metal','binding') else .65;mod.use_collapse_triangulate=True
    bpy.ops.object.modifier_apply(modifier=mod.name);mesh=o.data;mesh.calc_loop_triangles()
    bm=bmesh.new();bm.from_mesh(mesh)
    st={'vertices':len(bm.verts),'triangles':len(mesh.loop_triangles),'nonmanifold_edges':sum(not e.is_manifold for e in bm.edges),'degenerate_faces':sum(f.calc_area()<1e-10 for f in bm.faces)}
    bm.free();assert st['nonmanifold_edges']==0 and st['degenerate_faces']==0,(role,st)
    report['low_parts'][role]=st
    data=b''.join(struct.pack('<hhh',round(p.co.x*10000),round(p.co.z*10000),round(-p.co.y*10000)) for p in mesh.vertices)
    idx=b''.join(struct.pack('<HHH',*f.vertices) for f in mesh.loop_triangles)
    col=bytes(round(max(0,min(1,d.color[0]/colors[role][0]))*255) for d in mesh.color_attributes['COLOR_0'].data)
    low[role]={'p':enc(data),'f':enc(idx),'c':enc(col)};low_objects.append(o)
(OUT/'fit-low.mjs').write_text('// Original Blender-generated mobile tack geometry.\nexport const parts='+json.dumps(low,separators=(',',':'))+';\n')
bpy.ops.object.select_all(action='DESELECT')
for o in low_objects:o.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(OUT/'jump-tack-low.glb'),export_format='GLB',use_selection=True,export_yup=True)
report['low_triangles']=sum(p['triangles'] for p in report['low_parts'].values())
report['low_glb_bytes']=(OUT/'jump-tack-low.glb').stat().st_size
for o in low_objects:bpy.data.objects.remove(o,do_unlink=True)
(OUT/'audit.json').write_text(json.dumps(report,indent=2)+'\n')
# Check both GLBs can actually reimport, not just export.
for name in ['jump-tack.glb','jump-tack-low.glb']:
    before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=str(OUT/name))
    new=set(bpy.data.objects)-before
    assert len([o for o in new if o.type=='MESH'])==len(objects)
    for o in new:bpy.data.objects.remove(o,do_unlink=True)
# Review view: original horse skin plus new tack, cropped to back.
horse_mesh=bpy.data.meshes.new('horse reference');horse_mesh.from_pydata([bcoord(p) for p in v],[],f);horse_mesh.update()
horse=bpy.data.objects.new('horse reference',horse_mesh);bpy.context.collection.objects.link(horse)
mat=bpy.data.materials.new('bay coat');mat.diffuse_color=(.25,.11,.056,1);horse_mesh.materials.append(mat)
for p in horse_mesh.polygons:p.use_smooth=True
scene=bpy.context.scene
bpy.ops.object.camera_add(location=(3.6,1.2,1.9));camera=bpy.context.object;camera.rotation_euler=(Vector((0,0,.12))-camera.location).to_track_quat('-Z','Y').to_euler()
camera.data.type='ORTHO';camera.data.ortho_scale=2;scene.camera=camera
scene.render.engine='BLENDER_WORKBENCH';scene.display.shading.light='STUDIO';scene.display.shading.color_type='MATERIAL';scene.display.shading.show_cavity=True;scene.display.shading.show_shadows=True
scene.display.shading.background_type='WORLD';scene.world.color=(.13,.13,.13)
scene.render.resolution_x=850;scene.render.resolution_y=650;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.filepath=str(OUT/'review.png')
bpy.ops.render.render(write_still=True)
print(json.dumps(report,indent=2))
