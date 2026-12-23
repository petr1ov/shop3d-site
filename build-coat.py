"""Run blender -b -t 4 --python build-coat.py with Node installed."""
import bpy, bmesh, json, subprocess, pathlib
base=pathlib.Path(__file__).resolve().parent
src=(base/'drape.js').read_text().split('// A mass-spring')[0]
src=src.replace('surface(44,43,sleeve)','surface(44,43,sleeve,8)')
points,indices=json.loads(subprocess.check_output(['node','-e',src+';console.log(JSON.stringify([pts,faces]))']))
bpy.ops.wm.read_factory_settings(use_empty=True)
verts=[(x,-z,-y) for x,y,z,*_ in points]
faces=[(a,c,b) for a,b,c in zip(*[iter(indices)]*3)]
mesh=bpy.data.meshes.new('Storm shell')
mesh.from_pydata(verts,[],faces)
obj=bpy.data.objects.new('Drizzle',mesh)
bpy.context.collection.objects.link(obj)
bpy.context.view_layer.objects.active=obj
obj.select_set(True)
for n,name in enumerate(['Shell','Hanger','Trim','Stitch','Flaps','Snap','Enamel','Lining','Sleeve']):
 mat=bpy.data.materials.new(name)
 mat.diffuse_color=[(.96,.48,.018,1),(.028,.018,.016,1),(.83,.38,.01,1),(.25,.09,.01,1),(.99,.57,.02,1),(.83,.58,.16,1),(.96,.86,.67,1),(.24,.08,.01,1),(.96,.48,.018,1)][n]
 mat.roughness=.26
 mesh.materials.append(mat)
for face in mesh.polygons:
 face.material_index=points[face.vertices[0]][6]
 face.use_smooth=True
bm=bmesh.new()
bm.from_mesh(mesh)
bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.00003)
bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
bm.to_mesh(mesh)
bm.free()
smooth=obj.modifiers.new('Tailoring','SMOOTH')
smooth.factor=.34
smooth.iterations=2
bpy.ops.object.modifier_apply(modifier=smooth.name)
dec=obj.modifiers.new('Web','DECIMATE')
dec.ratio=.59
dec.delimit={'MATERIAL'}
bpy.ops.object.modifier_apply(modifier=dec.name)
# MANNEQUIN
# Turned display form and boots, built in the same coordinate system as the shell.
import math
pieces=[]
def lathe(name,rings):
 verts=[]; faces=[]
 for j,(y,x,z,w,d) in enumerate(rings):
  for k in range(32):
   a=k*math.pi/16
   verts.append((x+w*math.sin(a),-z-d*math.cos(a),-y))
   if j:
    i=j*32+k; n=j*32+(k+1)%32
    faces.append((i-32,i,n,n-32))
 m=bpy.data.meshes.new(name)
 m.from_pydata(verts,[],faces)
 o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o)
 if not bpy.data.materials.get(name):bpy.data.materials.new(name)
 m.materials.append(bpy.data.materials[name])
 for f in m.polygons:f.use_smooth=True
 bpy.context.view_layer.objects.active=o
 mod=o.modifiers.new('Finish','SUBSURF');mod.levels=1
 bpy.ops.object.modifier_apply(modifier=mod.name)
 pieces.append(o)
lathe('Form',[(y,0,z,w,d) for y,z,w,d in [(-.223,0,0,0),(-.21,0,.075,.07),(-.17,0,.114,.107),(-.079,0,.122,.122),(.005,.01,.102,.108),(.057,.047,.053,.068),(.069,.04,.02,.03),(.059,0,.065,.057),(.135,0,.069,.064),(.189,0,.139,.085),(.22,0,.152,.084),(.33,0,.141,.074),(.36,0,0,0)]])
for s in [-1,1]:
 def limb(name,rows):lathe(name,[(y,s*x,z,w,d) for y,x,z,w,d in rows])
 limb('Form',[(.69,.302,.037,.04,.035),(.76,.324,.04,.038,.032),(.793,.326,.058,.036,.049),(.846,.33,.063,.026,.036),(.878,.328,.074,0,0)])
 limb('Form',[(.81,.10,0,.066,.068),(.968,.10,0,.061,.053),(1.06,.103,0,.051,.05),(1.155,.105,-.01,.05,.055),(1.31,.106,0,.04,.04)])
 limb('Boot',[(1.126,.106,0,0,0),(1.126,.106,0,.071,.076),(1.14,.106,0,.073,.08),(1.16,.106,0,.064,.073),(1.29,.106,0,.055,.066),(1.32,.106,.046,.067,.115),(1.342,.106,.064,.072,.142),(1.396,.106,.064,.075,.144),(1.403,.106,.064,.066,.14),(1.404,.106,.064,0,0)])
bpy.ops.object.select_all(action='SELECT')
bpy.context.view_layer.objects.active=obj
bpy.ops.object.join()
bpy.ops.export_scene.gltf(filepath=str(base/'coat.glb'),export_format='GLB',export_yup=True,export_normals=True,export_materials='EXPORT')
