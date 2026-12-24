"""python build.py  ->  lunch-rush.blend and assets.glb"""
import sys,os,bpy; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *; import hero,world
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.name='Lunch Rush assets'; sc.render.fps=30
H=bpy.data.collections.new('Pip (hero)'); sc.collection.children.link(H); rig=hero.build(H); rig.location=(-7,-3,0)
W=bpy.data.collections.new('World'); sc.collection.children.link(W); world.build(W)
out=sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/tmp/out'; os.makedirs(out,exist_ok=True)
S=bpy.data.collections.new('Lights and camera'); sc.collection.children.link(S)
l=bpy.data.objects.new('Sun',bpy.data.lights.new('Sun','SUN')); l.data.energy=3.6; l.data.angle=.03; l.data.color=(1,.93,.82); l.rotation_euler=(.75,.35,.5); S.objects.link(l)
w=bpy.data.worlds.new('Sky'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.42,.72,.95,1); w.node_tree.nodes['Background'].inputs[1].default_value=.9
sc.view_settings.view_transform='Standard'
cam=bpy.data.objects.new('Camera',bpy.data.cameras.new('Camera')); S.objects.link(cam); sc.camera=cam; cam.data.lens=32; cam.location=(6,-20,8); cam.rotation_euler=(1.2,0,.12)
rig.animation_data.action=bpy.data.actions['Idle']
tops=[o for o in bpy.data.objects if o.parent is None and o.type in{'MESH','EMPTY','ARMATURE'}]; keep={o.name:o.location.copy() for o in tops}
for o in tops: o.location=(0,0,0)   # the game wants every asset at the origin
bpy.ops.export_scene.gltf(filepath=out+'/assets.glb',export_format='GLB',export_yup=True,export_apply=True,export_texcoords=False,export_animations=True,export_animation_mode='ACTIONS',
  export_vertex_color='MATERIAL',export_cameras=False,export_lights=False,export_optimize_animation_size=True,export_force_sampling=True,export_skins=True,export_morph=False,export_def_bones=False)
for o in tops: o.location=keep[o.name]
bpy.ops.wm.save_as_mainfile(filepath=out+'/lunch-rush.blend',compress=True)
for o in bpy.data.objects:
    if o.type=='MESH': print(o.name,sum(len(p.vertices)-2 for p in o.data.polygons))
