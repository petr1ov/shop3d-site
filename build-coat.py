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
bpy.ops.export_scene.gltf(filepath=str(base/'coat.glb'),export_format='GLB',export_yup=True,export_normals=True,export_materials='EXPORT')
