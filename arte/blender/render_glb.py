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
arm = next((o for o in objs if o.type == 'ARMATURE'), None)
for o in [o for o in objs if o.type == 'MESH' and arm and o.parent is not arm and not any(m.type == 'ARMATURE' for m in o.modifiers)]:
    bpy.data.objects.remove(o)   # esferas de exibição de ossos que vêm no arquivo
objs = [o for o in sc.objects]
meshes = [o for o in objs if o.type == 'MESH']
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
if arm: arm.data.pose_position = 'REST'   # mede o tamanho com ele em pé (posição de repouso)
lo, hi = caixa(); h = hi.z - lo.z; esc = 2.0 / h
raiz.scale = (esc, esc, esc); bpy.context.view_layer.update()
lo, hi = caixa(); raiz.location = (-(lo.x + hi.x) / 2, -(lo.y + hi.y) / 2, -lo.z)
if arm: arm.data.pose_position = 'POSE'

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
    e = ramp.color_ramp.elements; e[0].position = 0; e[0].color = (.78, .76, .9, 1); e[1].position = .55; e[1].color = (1.12, 1.1, 1.1, 1)
    hi_ = e.new(.9); hi_.color = (1.35, 1.32, 1.25, 1)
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

# adaga (feita aqui) presa no osso da mão direita, só nas animações de ataque
if os.environ.get('ADAGA') and arm and 'R_Hand' in arm.data.bones:
    def cor(nome, rgb):
        m = bpy.data.materials.new(nome); m.use_nodes = True
        p = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); p.inputs['Base Color'].default_value = rgb; toon(m); return m
    M_lam = cor('lamina', (.75, .8, .95, 1)); M_fer = cor('ferro', (.08, .07, .12, 1)); M_ros = cor('roxo', (.35, .12, .65, 1)); M_cab = cor('cabo', (.12, .08, .08, 1))
    adaga = bpy.data.objects.new('adaga', None); sc.collection.objects.link(adaga)
    adaga.parent = arm; adaga.parent_type = 'BONE'; adaga.parent_bone = 'R_Hand'
    def parte(op, mat_, loc, esc=(1, 1, 1), **kw):
        op(location=(0, 0, 0), **kw); o = bpy.context.object; o.scale = esc
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=True); o.location = loc
        o.data.materials.append(mat_); o.parent = adaga
        o.data.materials.append(contorno_m); so = o.modifiers.new('contorno', 'SOLIDIFY'); so.thickness = .004; so.offset = 1; so.use_flip_normals = True; so.material_offset = 1; so.use_rim = False
        return o
    E = float(os.environ.get('ADAGA_ESC', '1.0'))
    parte(bpy.ops.mesh.primitive_cylinder_add, M_cab, (0, 0, 0), (E, E, E), radius=.011, depth=.055, vertices=10)
    parte(bpy.ops.mesh.primitive_uv_sphere_add, M_ros, (0, 0, -.032 * E), (E, E, E), radius=.013, segments=10, ring_count=6)
    parte(bpy.ops.mesh.primitive_cube_add, M_fer, (0, 0, .032 * E), (.026 * E, .009 * E, .008 * E))
    parte(bpy.ops.mesh.primitive_cone_add, M_lam, (0, 0, .105 * E), (.42 * E, 1 * E, 1 * E), radius1=.02, radius2=0, depth=.14, vertices=4)
    r = [math.radians(float(v)) for v in os.environ.get('ADAGA_ROT', '0,0,0').split(',')]
    adaga.rotation_euler = r; adaga.location = [float(v) for v in os.environ.get('ADAGA_LOC', '0,0,0').split(',')]

# câmera isométrica
ELEV = math.radians(float(os.environ.get('ELEV', '30')))
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.data.ortho_scale = float(os.environ.get('ZOOM', '2.6'))
cam.location = (0, -math.cos(ELEV) * 10, math.sin(ELEV) * 10 + 1.0); cam.rotation_euler = (math.pi / 2 - ELEV, 0, 0)
cam.data.shift_y = float(os.environ.get('SHIFT', '0'))

from bpy_extras.object_utils import world_to_camera_view
bpy.context.view_layer.update(); _p = world_to_camera_view(sc, cam, Vector((0, 0, 0))); _h = world_to_camera_view(sc, cam, Vector((0, 0, 2)))
print('ancora_pes', round(_p.x * RES, 1), round((1 - _p.y) * RES, 1), 'altura_px', round((_h.y - _p.y) * RES, 1))
def dir_tela(i):
    vx = math.sin(math.radians(45 * i)); vy = math.cos(math.radians(45 * i))
    gx, gy = vx, -vy / math.sin(ELEV); return math.atan2(gx, -gy)

act = arm.animation_data.action if arm and arm.animation_data and arm.animation_data.action else None
def fcurves_de(act):
    if hasattr(act, 'fcurves') and len(getattr(act, 'fcurves', [])): return list(act.fcurves)
    fc = []
    for ly in getattr(act, 'layers', []):
        for st in ly.strips:
            for cb in st.channelbags: fc += list(cb.fcurves)
    return fc
AMP = os.environ.get('AMPLIA')   # ex.: "Thigh:1.8,Calf:1.6,Upperarm:2.2,Forearm:1.5,Spine:1.4,Hip:1.5"
if AMP and act:
    # exagera o movimento: multiplica o ângulo de cada rotação (em relação ao repouso) dos ossos escolhidos
    from mathutils import Quaternion
    fat = dict((k, float(v)) for k, v in (p.split(':') for p in AMP.split(',')))
    grupos = {}
    for fc in fcurves_de(act):
        if fc.data_path.endswith('.rotation_quaternion') or (fc.data_path.endswith('.location') and '"Hip"' in fc.data_path):
            grupos.setdefault(fc.data_path, {})[fc.array_index] = fc
    for path, fcs in grupos.items():
        osso = path.split('"')[1]
        fator = next((v for k, v in fat.items() if osso.endswith(k) or osso == k), None)
        if not fator: continue
        if path.endswith('.location'):   # sobe e desce do quadril
            if 2 in fcs:
                kp = fcs[2].keyframe_points; m = sum(k.co[1] for k in kp) / len(kp)
                for k in kp: v = m + (k.co[1] - m) * fator; k.co[1] = v; k.handle_left[1] = v; k.handle_right[1] = v
                fcs[2].update()
            continue
        if len(fcs) != 4: continue
        n = len(fcs[0].keyframe_points)
        qs = [Quaternion([fcs[i].keyframe_points[k].co[1] for i in range(4)]) for k in range(n)]
        # pose média do ciclo (o esqueleto de repouso é em T; amplificar a partir dele giraria demais)
        m = Quaternion((0, 0, 0, 0))
        for q in qs:
            if q.dot(qs[0]) < 0: q = -q
            m = Quaternion((m[0] + q[0], m[1] + q[1], m[2] + q[2], m[3] + q[3]))
        m.normalize()
        for k in range(n):
            d = m.inverted() @ qs[k]; ax, an = d.to_axis_angle()
            q2 = m @ Quaternion(ax, an * fator)
            for i in range(4):
                kp = fcs[i].keyframe_points[k]; kp.co[1] = q2[i]; kp.handle_left[1] = q2[i]; kp.handle_right[1] = q2[i]
        for fc in fcs.values(): fc.update()
    print('amplificado', AMP)
CAB = float(os.environ.get('CABECA', '0'))
if CAB and act:
    # levanta a cabeça em todos os quadros: multiplica a rotação do osso Head por um giro fixo
    from mathutils import Quaternion
    off = Quaternion(Vector([float(v) for v in os.environ.get('CABECA_EIXO', '1,0,0').split(',')]), math.radians(CAB))
    fcs = {fc.array_index: fc for fc in fcurves_de(act) if fc.data_path == 'pose.bones["Head"].rotation_quaternion'}
    if len(fcs) == 4:
        n = len(fcs[0].keyframe_points)
        for k in range(n):
            q = Quaternion([fcs[i].keyframe_points[k].co[1] for i in range(4)]) @ off
            for i in range(4): fcs[i].keyframe_points[k].co[1] = q[i]; fcs[i].keyframe_points[k].handle_left[1] = q[i]; fcs[i].keyframe_points[k].handle_right[1] = q[i]
        for fc in fcs.values(): fc.update()
        print('cabeca levantada', CAB, 'em', n, 'quadros')
    else: print('sem curvas da cabeca', len(fcs))
f0, f1 = (act.frame_range if act else (1, 1))
print('acao', act.name if act else None, f0, f1)
if act and os.environ.get('CICLO') and arm:
    # acha o tamanho de um ciclo (o arquivo pode ter vários): pose dos pés e mãos em relação ao quadril que mais se repete
    ossos = [b for b in ('L_Foot', 'R_Foot', 'L_Hand', 'R_Hand') if b in arm.pose.bones]
    def pose_em(fr):
        sc.frame_set(fr); bpy.context.view_layer.update(); hp = arm.pose.bones['Hip'].head
        return [arm.pose.bones[b].head - hp for b in ossos]
    a0 = int(round(f0)); P0 = pose_em(a0); dist = []
    for L in range(8, int(f1 - f0) + 1):
        P = pose_em(a0 + L); dist.append((sum((p - q).length for p, q in zip(P, P0)), L))
    # primeiro mínimo bem baixo (ciclo completo, mesmo pé na frente)
    base = max(d for d, _ in dist)
    # primeiro mínimo local bem abaixo do máximo = um ciclo completo (mesmo pé na frente)
    mins = [(dist[i][1], dist[i][0]) for i in range(1, len(dist) - 1) if dist[i][0] <= dist[i - 1][0] and dist[i][0] <= dist[i + 1][0] and dist[i][0] < base * .35]
    if mins:
        L = mins[0][0]; f1 = f0 + L; print('ciclo', L, 'quadros')
for d in range(8):
    raiz.rotation_euler = (0, 0, ROT0 + dir_tela(d))
    for q in range(NQ):
        if act:
            t = f0 + (f1 - f0) * q / max(1, NQ); sc.frame_set(int(t), subframe=t - int(t))   # passo exato, sem arredondar
        else: sc.frame_set(1)
        if arm and 'Hip' in arm.pose.bones:   # quadril sempre no centro (anima no lugar)
            raiz.location.x = raiz.location.y = 0; bpy.context.view_layer.update()
            hp = arm.matrix_world @ arm.pose.bones['Hip'].head
            raiz.location.x -= hp.x; raiz.location.y -= hp.y
        sc.render.filepath = f'{OUT}/{PRE}_{d}_{q:02d}.png'; bpy.ops.render.render(write_still=True)
print('ok')
