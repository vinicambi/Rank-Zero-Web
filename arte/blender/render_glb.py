# Renderiza um modelo .glb (com ou sem animação) como sprites do jogo: cel shading sobre a textura, contorno de tinta,
# câmera isométrica (30 graus, igual ao losango 2:1 do jogo) e 8 direções.
#   python render_glb.py MODELO.glb SAIDA_DIR [n_quadros] [rot_base_graus] [prefixo]
import bpy, math, sys, os
from mathutils import Vector

GLB, OUT = sys.argv[1], sys.argv[2]
NQ = int(sys.argv[3]) if len(sys.argv) > 3 else 1
ROT0 = math.radians(float(sys.argv[4])) if len(sys.argv) > 4 else 0
PRE = sys.argv[5] if len(sys.argv) > 5 else 'q'
RES = int(os.environ.get('RES', '256'))
os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 12; sc.cycles.use_denoising = False
sc.cycles.max_bounces = 0; sc.cycles.transparent_max_bounces = 16
sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = RES
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.view_settings.view_transform = 'Standard'

bpy.ops.import_scene.gltf(filepath=GLB)
objs = [o for o in sc.objects]
meshes = [o for o in objs if o.type == 'MESH']
arm = next((o for o in objs if o.type == 'ARMATURE'), None)
tops = [o for o in objs if o.parent is None]

# raiz para girar e normalizar tamanho (altura 2, pés no chão)
raiz = bpy.data.objects.new('raiz', None); sc.collection.objects.link(raiz)
for o in tops: o.parent = raiz
bpy.context.view_layer.update()
def caixa():
    bpy.context.view_layer.update(); pts = []
    for m in meshes:
        ev = m.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = ev.to_mesh()
        pts += [m.matrix_world @ v.co for v in me.vertices]; ev.to_mesh_clear()
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts))); return lo, hi
lo, hi = caixa(); h = hi.z - lo.z; esc = 2.0 / h
raiz.scale = (esc, esc, esc); bpy.context.view_layer.update()
lo, hi = caixa(); raiz.location = (-(lo.x + hi.x) / 2, -(lo.y + hi.y) / 2, -lo.z)

LUZ = Vector((-0.45, -0.55, 0.7)).normalized()
def toon(m):
    """troca a saída do material por: cor da textura x tons de luz (3 degraus), emissão pura"""
    if not m or not m.node_tree: return
    nt = m.node_tree; out = next((n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'), None)
    bsdf = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    if not out or not bsdf: return
    base = bsdf.inputs['Base Color']; cor_src = base.links[0].from_socket if base.links else None
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    dot = nt.nodes.new('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'; dot.inputs[1].default_value = LUZ
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -1; mr.inputs['From Max'].default_value = 1
    ramp = nt.nodes.new('ShaderNodeValToRGB'); ramp.color_ramp.interpolation = 'CONSTANT'
    e = ramp.color_ramp.elements; e[0].position = 0; e[0].color = (.58, .56, .68, 1); e[1].position = .6; e[1].color = (1, 1, 1, 1)
    hi_ = e.new(.92); hi_.color = (1.18, 1.16, 1.1, 1)
    mul = nt.nodes.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs['Factor'].default_value = 1
    if cor_src: nt.links.new(cor_src, mul.inputs['A'])
    else: mul.inputs['A'].default_value = base.default_value
    em = nt.nodes.new('ShaderNodeEmission')
    nt.links.new(geo.outputs['Normal'], dot.inputs[0]); nt.links.new(dot.outputs['Value'], mr.inputs['Value'])
    nt.links.new(mr.outputs['Result'], ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'], mul.inputs['B'])
    nt.links.new(mul.outputs['Result'], em.inputs['Color'])
    for l in list(out.inputs['Surface'].links): nt.links.remove(l)
    nt.links.new(em.outputs[0], out.inputs['Surface'])
contorno_m = bpy.data.materials.new('contorno'); contorno_m.use_nodes = True; nt = contorno_m.node_tree; nt.nodes.clear()
g_ = nt.nodes.new('ShaderNodeNewGeometry'); mx = nt.nodes.new('ShaderNodeMixShader'); em_ = nt.nodes.new('ShaderNodeEmission')
em_.inputs['Color'].default_value = (.015, .012, .03, 1); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); o_ = nt.nodes.new('ShaderNodeOutputMaterial')
nt.links.new(g_.outputs['Backfacing'], mx.inputs['Fac']); nt.links.new(em_.outputs[0], mx.inputs[1]); nt.links.new(tr.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], o_.inputs['Surface'])
ESP = float(os.environ.get('CONTORNO', '0.012'))
for m in meshes:
    for s in m.material_slots: toon(s.material)
    m.data.materials.append(contorno_m)
    sol = m.modifiers.new('contorno', 'SOLIDIFY'); sol.thickness = ESP / esc; sol.offset = 1; sol.use_flip_normals = True
    sol.material_offset = len(m.data.materials) - 1; sol.use_rim = False
    for p in m.data.polygons: p.use_smooth = True

# câmera isométrica
ELEV = math.radians(30)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.data.ortho_scale = float(os.environ.get('ZOOM', '2.6'))
cam.location = (0, -math.cos(ELEV) * 10, math.sin(ELEV) * 10 + 1.0); cam.rotation_euler = (math.pi / 2 - ELEV, 0, 0)

def dir_tela(i):
    vx = math.sin(math.radians(45 * i)); vy = math.cos(math.radians(45 * i))
    gx, gy = vx, -vy / math.sin(ELEV); return math.atan2(gx, -gy)

act = arm.animation_data.action if arm and arm.animation_data and arm.animation_data.action else None
f0, f1 = (act.frame_range if act else (1, 1))
print('acao', act.name if act else None, f0, f1)
for d in range(8):
    raiz.rotation_euler = (0, 0, ROT0 + dir_tela(d))
    for q in range(NQ):
        sc.frame_set(int(round(f0 + (f1 - f0) * q / max(1, NQ))) if act else 1)
        sc.render.filepath = f'{OUT}/{PRE}_{d}_{q:02d}.png'; bpy.ops.render.render(write_still=True)
print('ok')
