# Ren em 3D estilizado, feito só por código no Blender (bpy), renderizado como desenho (cel shading + contorno).
# Uso: python ren3d.py SAIDA_DIR [modo]   (modo: "pose" = algumas fotos de teste; "folhas" = todas as animações em 8 direções)
import bpy, math, sys, os
from mathutils import Vector, Euler

OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/ren3d'
MODO = sys.argv[2] if len(sys.argv) > 2 else 'pose'
os.makedirs(OUT, exist_ok=True)
TAU = math.tau

# ---------------- cena ----------------
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'
sc.cycles.samples = 12
sc.cycles.use_denoising = False
sc.cycles.max_bounces = 0
sc.cycles.transparent_max_bounces = 12
sc.render.film_transparent = True
sc.render.resolution_x = sc.render.resolution_y = 256
sc.render.image_settings.file_format = 'PNG'
sc.render.image_settings.color_mode = 'RGBA'
sc.view_settings.view_transform = 'Standard'

LUZ = Vector((-0.45, -0.55, 0.7)).normalized()   # de cima, à esquerda e da frente

def hexc(h, f=1.0):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [min(1, (v ** 2.2) * f) for v in c] + [1]

MATS = {}
def mat(nome, cor, escuro=0.55, claro=1.25):
    """cel shading: 3 tons pela direção da normal em relação à luz (emissão pura, sem luzes na cena)"""
    if nome in MATS: return MATS[nome]
    m = bpy.data.materials.new(nome); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    dot = nt.nodes.new('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'; dot.inputs[1].default_value = LUZ
    ramp = nt.nodes.new('ShaderNodeValToRGB'); ramp.color_ramp.interpolation = 'CONSTANT'
    e = ramp.color_ramp.elements
    e[0].position = 0.0; e[0].color = hexc(cor, escuro)
    e[1].position = 0.62; e[1].color = hexc(cor, 1.0)
    hi = e.new(0.93); hi.color = hexc(cor, claro)
    # -1..1 -> 0..1
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -1; mr.inputs['From Max'].default_value = 1
    em = nt.nodes.new('ShaderNodeEmission'); out = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(geo.outputs['Normal'], dot.inputs[0]); nt.links.new(dot.outputs['Value'], mr.inputs['Value'])
    nt.links.new(mr.outputs['Result'], ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'], em.inputs['Color'])
    nt.links.new(em.outputs['Emission'], out.inputs['Surface'])
    MATS[nome] = m; return m

def mat_contorno():
    if 'contorno' in MATS: return MATS['contorno']
    m = bpy.data.materials.new('contorno'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    geo = nt.nodes.new('ShaderNodeNewGeometry'); mix = nt.nodes.new('ShaderNodeMixShader')
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (0.02, 0.02, 0.05, 1)
    tr = nt.nodes.new('ShaderNodeBsdfTransparent'); out = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(geo.outputs['Backfacing'], mix.inputs['Fac']); nt.links.new(em.outputs[0], mix.inputs[1]); nt.links.new(tr.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs['Surface']); MATS['contorno'] = m; return m

def contorno(ob, esp=0.018):
    ob.data.materials.append(mat_contorno())
    s = ob.modifiers.new('contorno', 'SOLIDIFY'); s.thickness = esp; s.offset = 1; s.use_flip_normals = True
    s.material_offset = len(ob.data.materials) - 1; s.use_rim = False

# ---------------- ossos (empties) ----------------
def osso(nome, pai, loc):
    e = bpy.data.objects.new(nome, None); bpy.context.collection.objects.link(e)
    e.parent = pai; e.location = loc; e.rotation_mode = 'XYZ'; e.empty_display_size = .05; return e

def peca(ob, pai, cor, esp=0.018, suave=True):
    ob.data.materials.append(cor)
    if suave:
        for p in ob.data.polygons: p.use_smooth = True
    if esp: contorno(ob, esp)
    bpy.context.view_layer.update()
    mw = ob.matrix_world.copy(); ob.parent = pai; ob.matrix_world = mw
    return ob

def esfera(loc, esc, seg=24):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, location=loc); o = bpy.context.object; o.scale = esc; return o
def cilindro(loc, r, d, rot=(0, 0, 0), v=20):
    bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=d, location=loc, rotation=rot); return bpy.context.object
def cone(loc, r1, r2, d, rot=(0, 0, 0), v=12):
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r1, radius2=r2, depth=d, location=loc, rotation=rot); return bpy.context.object
def caixa(loc, esc, bevel=0.04):
    bpy.ops.mesh.primitive_cube_add(location=loc); o = bpy.context.object; o.scale = esc
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = o.modifiers.new('bv', 'BEVEL'); b.width = bevel; b.segments = 3; return o

def aplicar(o):
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True); o.select_set(False)

C = dict(cabelo='#25307f', pele='#ffd2a6', tunica='#2d3c96', calca='#1f2554', capa='#1aa39c', ouro='#f2b63a',
         cachecol='#e0393f', couro='#7a4626', bota='#8a5530', olho='#16b7e8', branco='#ffffff', preto='#141420', lamina='#d8f3ff')
M = {k: mat(k, v) for k, v in C.items()}
M['olho'] = mat('olhoF', C['olho'], .8, 1.1); M['branco'] = mat('brancoF', C['branco'], .9, 1.0); M['preto'] = mat('pretoF', C['preto'], 1, 1)
M['lamina'] = mat('laminaF', C['lamina'], .75, 1.15)

# frente do personagem = -Y, direita dele = -X (olhando de frente, a direita dele fica à esquerda da tela)
raiz = osso('raiz', None, (0, 0, 0))
quadril = osso('quadril', raiz, (0, 0, .62))
tronco = osso('tronco', quadril, (0, 0, .02))
cabeca = osso('cabeca', tronco, (0, 0, .5))
B = {}
for lado, sx in (('D', -1), ('E', 1)):
    om = osso('ombro' + lado, tronco, (sx * .2, 0, .42))
    co = osso('cotovelo' + lado, om, (0, 0, -.22))
    mao = osso('mao' + lado, co, (0, 0, -.2))
    cx_ = osso('coxa' + lado, quadril, (sx * .1, 0, -.02))
    ca = osso('canela' + lado, cx_, (0, 0, -.28))
    pe = osso('pe' + lado, ca, (0, 0, -.27))
    B[lado] = dict(ombro=om, cotovelo=co, mao=mao, coxa=cx_, canela=ca, pe=pe)

def W(o):  # posição mundial de um osso (no repouso)
    bpy.context.view_layer.update(); return o.matrix_world.translation.copy()

# ---- tronco: túnica, cinto, sol no peito ----
t = cilindro(W(tronco) + Vector((0, 0, .24)), .2, .46); t.scale = (1, .78, 1); aplicar(t)
bm = t.data
for v in bm.vertices:   # afina na cintura e abre um pouco na barra
    z = v.co.z; f = 1 + (-.12 if z > .1 else (.08 if z < -.15 else 0)); v.co.x *= f; v.co.y *= f
peca(t, tronco, M['tunica'])
cin = cilindro(W(tronco) + Vector((0, 0, .1)), .205, .07); cin.scale = (1, .8, 1); aplicar(cin); peca(cin, tronco, M['couro'], .012)
fiv = caixa(W(tronco) + Vector((0, -.165, .1)), (.045, .02, .035), .01); peca(fiv, tronco, M['ouro'], .01)
sol = cilindro(W(tronco) + Vector((0, -.158, .3)), .055, .02, rot=(math.pi / 2, 0, 0), v=16); peca(sol, tronco, M['ouro'], .01, False)
for i in range(8):
    a = i / 8 * TAU; r = cone(W(tronco) + Vector((math.cos(a) * .085, -.152, .3 + math.sin(a) * .085)), .022, 0, .05, rot=(math.pi / 2, 0, 0), v=4)
    r.rotation_euler = (math.pi / 2, -a + math.pi / 2, 0); peca(r, tronco, M['ouro'], .006, False)
barra = cilindro(W(tronco) + Vector((0, 0, -.005)), .215, .025); barra.scale = (1, .8, 1); aplicar(barra); peca(barra, tronco, M['ouro'], .01)
bolsa = caixa(W(tronco) + Vector((.2, -.06, .02)), (.05, .07, .06), .02); peca(bolsa, tronco, M['couro'], .01)

# ---- cabeça: grande (chibi), olhos, cabelo espetado ----
hc = W(cabeca) + Vector((0, 0, .3))
cab = esfera(hc, (.33, .3, .32)); peca(cab, cabeca, M['pele'], .02)
def adesivo(x, z, w, h, cor, camada, rot=0):
    """disco achatado colado na superfície do rosto (olhos, sobrancelhas, boca)"""
    bpy.ops.mesh.primitive_circle_add(vertices=28, radius=1, fill_type='NGON', location=hc + Vector((x, -.6, z)), rotation=(math.pi / 2, rot, 0))
    o = bpy.context.object; o.scale = (w, h, 1); aplicar(o)
    sw = o.modifiers.new('cola', 'SHRINKWRAP'); sw.target = cab; sw.wrap_method = 'PROJECT'; sw.use_project_y = True; sw.use_negative_direction = True; sw.use_positive_direction = True
    sw.offset = .004 + camada * .003
    peca(o, cabeca, cor, None, False); return o
for sx in (-1, 1):
    adesivo(sx * .125, -.04, .085, .105, M['preto'], 0)        # contorno do olho
    adesivo(sx * .125, -.04, .072, .092, M['branco'], 1)
    adesivo(sx * .118, -.055, .055, .075, M['olho'], 2)
    adesivo(sx * .115, -.05, .028, .042, M['preto'], 3)
    adesivo(sx * .1 + .018, -.02, .016, .016, M['branco'], 4)
    adesivo(sx * .13, .1, .08, .016, M['cabelo'], 1, -sx * .25)   # sobrancelha
    orelha = esfera(hc + Vector((sx * .325, -.02, -.05)), (.04, .06, .07), 12); peca(orelha, cabeca, M['pele'], .012)
adesivo(0, -.17, .03, .008, M['preto'], 1)   # boca
# cabelo: casca + pontas
casca = esfera(hc + Vector((0, .04, .06)), (.36, .35, .34))
for v in casca.data.vertices:   # a frente fica acima da testa: o rosto aparece
    if v.co.y < -.15 and v.co.z < .5: v.co.z = .5 + (v.co.z - .5) * .08
    if v.co.y < .3 and abs(v.co.x) > .82 and v.co.z < .1: v.co.z = .1   # costeletas curtas
peca(casca, cabeca, M['cabelo'], .02)
import random; random.seed(7)
for i in range(20):
    th = random.uniform(-.75, .75) * math.pi + math.pi; ph = random.uniform(.1, 1.0) * math.pi / 2
    d = Vector((math.sin(th) * math.cos(ph), math.cos(th) * math.cos(ph) * .8 + .25, math.sin(ph) + .25)).normalized()
    base = hc + Vector((0, .04, .06)) + d * .3; L = random.uniform(.14, .26)
    c = cone(base + d * L / 2, random.uniform(.08, .11), 0, L, v=8)
    c.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); peca(c, cabeca, M['cabelo'], .016, False)
for sx, ang in ((-1, .45), (-.35, .1), (.35, -.15), (1, -.45)):   # franja caindo na testa
    c = cone(hc + Vector((sx * .14, -.27, .2)), .06, 0, .13, v=8); c.rotation_euler = (math.radians(-155), ang, 0); peca(c, cabeca, M['cabelo'], .014, False)

# ---- braços: manga, braço, luva ----
for lado in 'DE':
    b = B[lado]; sx = -1 if lado == 'D' else 1
    om = W(b['ombro']); co = W(b['cotovelo']); mao = W(b['mao'])
    manga = esfera(om + Vector((0, 0, -.03)), (.1, .1, .11)); peca(manga, b['ombro'], M['tunica'])
    braco = cilindro((om + co) / 2, .055, .22); peca(braco, b['ombro'], M['pele'], .014)
    ant = cilindro((co + mao) / 2 + Vector((0, 0, .02)), .052, .18); peca(ant, b['cotovelo'], M['pele'], .014)
    pun = cilindro(mao + Vector((0, 0, .07)), .07, .06); peca(pun, b['cotovelo'], M['ouro'], .012)
    luva = esfera(mao, (.085, .08, .09)); peca(luva, b['mao'], M['couro'], .016)
# ---- pernas: calça e botas ----
for lado in 'DE':
    b = B[lado]
    cx0 = W(b['coxa']); ca = W(b['canela']); pe = W(b['pe'])
    cox = cilindro((cx0 + ca) / 2, .085, .3); peca(cox, b['coxa'], M['calca'])
    can = cilindro((ca + pe) / 2 + Vector((0, 0, .05)), .075, .2); peca(can, b['canela'], M['calca'])
    bot = cilindro(ca + Vector((0, 0, -.16)), .09, .2); peca(bot, b['canela'], M['bota'], .016)
    aba = cilindro(ca + Vector((0, 0, -.05)), .1, .05); peca(aba, b['canela'], M['ouro'], .012)
    pe_ = caixa(pe + Vector((0, -.06, .05)), (.08, .14, .055), .04); peca(pe_, b['pe'], M['bota'], .016)

# ---- espada (só nos golpes) ----
esp = osso('espada', B['D']['mao'], (0, 0, 0))
lam = caixa(W(esp) + Vector((0, -.42, 0)), (.03, .38, .008), .006); peca(lam, esp, M['lamina'], .012, False)
gua = caixa(W(esp) + Vector((0, -.05, 0)), (.11, .025, .03), .012); peca(gua, esp, M['ouro'], .012)
cab_ = cilindro(W(esp) + Vector((0, .05, 0)), .025, .12, rot=(math.pi / 2, 0, 0)); peca(cab_, esp, M['couro'], .01)
pom = esfera(W(esp) + Vector((0, .12, 0)), (.035, .035, .035), 12); peca(pom, esp, M['ouro'], .01)
ESPADA = [lam, gua, cab_, pom] + [c for c in esp.children]

# ---- capa e cachecol: malhas que eu deformo a cada quadro ----
def faixa(nome, pts_w, cor):
    me = bpy.data.meshes.new(nome); o = bpy.data.objects.new(nome, me); bpy.context.collection.objects.link(o)
    me.from_pydata(pts_w, [], []); return o
CAPA_N = (7, 6)   # colunas x linhas
capa = bpy.data.objects.new('capa', bpy.data.meshes.new('capa')); bpy.context.collection.objects.link(capa)
def malha_grade(o, nx, ny):
    vs = [(0, 0, 0)] * (nx * ny); fs = []
    for j in range(ny - 1):
        for i in range(nx - 1): fs.append((j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i))
    o.data.from_pydata(vs, [], fs); o.data.update()
malha_grade(capa, *CAPA_N); capa.data.materials.append(mat('capaM', C['capa'], .6, 1.2)); contorno(capa, .016)
capa_b = bpy.data.objects.new('capaBorda', bpy.data.meshes.new('cb')); bpy.context.collection.objects.link(capa_b)
CACH_N = (2, 9)
cach = bpy.data.objects.new('cachecol', bpy.data.meshes.new('cach')); bpy.context.collection.objects.link(cach)
malha_grade(cach, *CACH_N); cach.data.materials.append(M['cachecol']); contorno(cach, .014)
gola = cilindro(W(tronco) + Vector((0, 0, .5)), .17, .09); gola.scale = (1, .9, 1); aplicar(gola); peca(gola, tronco, M['cachecol'], .016)
for o in (capa, cach):
    s = o.modifiers.new('esp', 'SOLIDIFY'); s.thickness = .012; o.modifiers.move(len(o.modifiers) - 1, 0)

def atualizar_tecidos(t, vel, balanco):
    """capa presa nos ombros caindo pelas costas; cachecol saindo do pescoço; ambos com atraso e vento"""
    bpy.context.view_layer.update()
    mw = tronco.matrix_world
    nx, ny = CAPA_N; vs = []
    for j in range(ny):
        v = j / (ny - 1)
        for i in range(nx):
            u = i / (nx - 1) - .5
            ang = u * 2.3
            larg = .22 + v * .14
            x = math.sin(ang) * larg
            y = .05 + math.cos(ang) * larg * .55 + v * (.08 + vel * .55) + v * v * balanco * .15
            z = .44 - v * .56 + v * v * vel * .18
            y += math.sin(t * 6 + u * 3 + v * 2) * .02 * v
            vs.append(mw @ Vector((x, y, z)))
    me = capa.data
    for k, p in enumerate(vs): me.vertices[k].co = capa.matrix_world.inverted() @ p
    me.update()
    nx, ny = CACH_N; vs = []
    for j in range(ny):
        v = j / (ny - 1)
        for i in range(nx):
            w = (i - .5) * .1 * (1 - v * .4)
            x = -.12 + w * .3 - v * .05
            y = .12 + v * (.35 + vel * .3)
            z = .5 - v * (.3 - vel * .2) + math.sin(t * 7 + v * 4) * .04 * v + w
            vs.append(mw @ Vector((x + math.sin(t * 5 + v * 3) * .03 * v, y, z)))
    me = cach.data
    for k, p in enumerate(vs): me.vertices[k].co = cach.matrix_world.inverted() @ p
    me.update()

# ---------------- câmera isométrica (igual ao jogo: losango 2:1 -> 30 graus) ----------------
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); bpy.context.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2.5
ELEV = math.radians(30); AZ = math.radians(-90)   # câmera olhando para +Y; "baixo da tela" = -Y no chão
dist = 10
cam.location = (math.cos(AZ) * math.cos(ELEV) * dist, math.sin(AZ) * math.cos(ELEV) * dist, math.sin(ELEV) * dist + 1.0)
cam.rotation_euler = (math.pi / 2 - ELEV, 0, AZ + math.pi / 2)
cam.data.shift_y = 0.0

def dir_tela(i):
    """8 direções do jogo (S, SE, E, NE, N, NW, W, SW) -> ângulo no chão, corrigindo o achatamento da câmera"""
    a = math.radians(90 - 45 * i)          # 0=S (para baixo), sentido anti-horário na tela visto como no jogo
    sx, sy = math.cos(math.radians(-90 + 45 * i) + 0), 0
    vx = math.sin(math.radians(45 * i)); vy = math.cos(math.radians(45 * i))   # tela: x direita, y para baixo
    gx, gy = vx, -vy / math.sin(ELEV)      # chão: x direita, y "para longe da câmera"
    return math.atan2(gx, -gy)             # rotação em Z para a frente (-Y) apontar para (gx, gy)

# ---------------- poses ----------------
def zera():
    for o in bpy.data.objects:
        if o.type == 'EMPTY' and o is not raiz: o.rotation_euler = (0, 0, 0)
    quadril.location = (0, 0, .62); raiz.location = (0, 0, 0)

def R(o, x=0, y=0, z=0): o.rotation_euler = (x, y, z)

def pose(nome, p, t):
    """p = fase 0..1 da animação"""
    zera(); vel = 0; bal = 0; espada = False
    if nome == 'parado':
        s = math.sin(p * TAU)
        quadril.location.z = .62 - .008 + s * .008; R(tronco, .04 + s * .015); R(cabeca, .1 - s * .02, 0, .04)
        for lado, k in (('D', 1), ('E', -1)):
            R(B[lado]['ombro'], .1 + s * .03, k * -.12, 0); R(B[lado]['cotovelo'], -.35 - s * .05)
            R(B[lado]['coxa'], 0, k * -.04); R(B[lado]['canela'], 0, 0)
        bal = s * .3
    elif nome in ('andar', 'correr'):
        run = nome == 'correr'; a = p * TAU; s = math.sin(a); c = math.cos(a)
        amp = .75 if run else .5
        quadril.location.z = .62 - (.06 if run else .025) + abs(c) * (.07 if run else .03)
        R(quadril, 0, 0, s * (.18 if run else .1)); R(tronco, (.32 if run else .1) + abs(s) * .04, 0, -s * (.3 if run else .18))
        R(cabeca, -(.12 if run else -.06), 0, s * .08)
        for lado, k in (('D', 1), ('E', -1)):
            ph = s * k
            R(B[lado]['coxa'], -ph * amp - (.15 if run else 0), 0, 0)
            kne = max(0, math.sin(a * k + (1.4 if k > 0 else 1.4 + math.pi))) if False else max(0, -math.cos(a + (0 if k > 0 else math.pi)))
            R(B[lado]['canela'], kne * (1.4 if run else .75), 0, 0)
            R(B[lado]['pe'], -kne * .3, 0, 0)
            R(B[lado]['ombro'], ph * (1.1 if run else .7), k * -.15, 0)
            R(B[lado]['cotovelo'], -(1.5 if run else .45) - max(0, ph) * .3, 0, 0)
        vel = .9 if run else .45; bal = s
    elif nome == 'golpe':
        espada = True
        # 0-.3 preparação, .3-.45 corte, .45-1 volta
        if p < .3: k = math.sin(p / .3 * math.pi / 2); ang = -2.4 * k; tor = .5 * k
        elif p < .45: k = (p - .3) / .15; k = 1 - (1 - k) ** 3; ang = -2.4 + 4.0 * k; tor = .5 - 1.3 * k
        else: k = (p - .45) / .55; k = k * k * (3 - 2 * k); ang = 1.6 - 1.2 * k; tor = -.8 + .8 * k
        R(quadril, 0, 0, tor * .5); R(tronco, .15, 0, tor * .6)
        R(B['D']['ombro'], -1.3, 0, ang * .6); R(B['D']['cotovelo'], -.3 - abs(ang) * .1); R(B['D']['mao'], 0, 0, 0)
        R(B['E']['ombro'], .3, .3, -tor * .3); R(B['E']['cotovelo'], -1.2)
        R(B['D']['coxa'], -.5); R(B['D']['canela'], .45); R(B['E']['coxa'], .35); R(B['E']['canela'], .3)
        quadril.location.z = .58; vel = .3; bal = tor
    for o in ESPADA: o.hide_render = not espada
    atualizar_tecidos(t, vel, bal)

ANIM = {'parado': (12, 1.6), 'andar': (12, .9), 'correr': (12, .62), 'golpe': (10, .5)}

def render(caminho):
    sc.render.filepath = caminho; bpy.ops.render.render(write_still=True)

if MODO == 'pose':
    for i, (nome, p, d) in enumerate([('parado', 0, 0), ('parado', 0, 1), ('andar', .1, 1), ('correr', .2, 2), ('andar', .3, 3), ('andar', .1, 4), ('golpe', .4, 1), ('golpe', .1, 7)]):
        raiz.rotation_euler = (0, 0, dir_tela(d)); pose(nome, p, p); render(f'{OUT}/pose_{i}.png')
else:
    for nome, (n, dur) in ANIM.items():
        for d in range(8):
            raiz.rotation_euler = (0, 0, dir_tela(d))
            for f in range(n):
                p = f / n; pose(nome, p, p * dur); render(f'{OUT}/{nome}_{d}_{f:02d}.png')
print('ok')
