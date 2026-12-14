# Turn PixelLab results into the map editor's asset bank: terrain sheets (4x4, bit layout) + one object atlas + metadata
import sys,os,json,base64,io,glob
import numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pl import req
import urllib.request
R=json.load(open('res_m1.json'));R.update(json.load(open('res_m3.json')));OUT='bank';os.makedirs(OUT+'/obj',exist_ok=True)
def b64(im):
    b=io.BytesIO();im.save(b,'PNG',optimize=True);return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
# ---------- terrains ----------
TERR=[('terra','Terra batida',True),('pedra','Calçamento de pedra',True),('agua','Água',False),('areia','Areia',True),('flores','Grama com flores',True),('interior','Piso de pedra (interior)',True)]
def tiles_of(tsid):
    ts=req('GET','/tilesets/'+tsid);T={}
    for t in ts['tileset']['tiles']:
        c=t['corners'];T[tuple(c[x] for x in('NW','NE','SW','SE'))]=np.array(Image.open(io.BytesIO(base64.b64decode(t['image']['base64']))).convert('RGBA'))
    return T
mean=lambda a:a[:,:,:3].reshape(-1,3).mean(0)
pairs={}
for key,name,walk in TERR:
    r=R['ts_'+key]
    if r.get('status')!='completed':print('skip',key);continue
    pairs[key]=tiles_of(r['submit']['tileset_id'])
canon=None;out=[]
def sheet(T,hub_label):
    other='upper' if hub_label=='lower' else 'lower';S=np.zeros((64,64,4),np.uint8)
    for idx in range(16):
        bits=[(idx>>3)&1,(idx>>2)&1,(idx>>1)&1,idx&1];k=tuple(other if b else hub_label for b in bits)
        S[(idx//4)*16:(idx//4)*16+16,(idx%4)*16:(idx%4)*16+16]=T[k]
    return S
G=None
for key,name,walk in TERR:
    if key not in pairs:continue
    T=pairs[key];lo=T[('lower',)*4];up=T[('upper',)*4]
    if key=='interior':
        hub='lower' if (mean(lo)[0]-mean(lo)[2])>(mean(up)[0]-mean(up)[2]) else 'upper'   # warmer = wood
    else:
        green=lambda a:mean(a)[1]-(mean(a)[0]+mean(a)[2])/2
        hub='lower' if green(lo)>green(up) else 'upper'
        if key=='flores':hub='lower' if mean(lo)[1]>mean(up)[1] else 'upper'
    S=sheet(T,hub)
    full=S[0:16,0:16].copy()
    if key!='interior' and G is None:G=full.copy()
    if key=='interior':WOOD=full.copy()
    # hub-coloured pixels become transparent: the base terrain (or another terrain) shows through the edges
    pal=set(map(tuple,full[:,:,:3].reshape(-1,3)))
    for idx in range(16):
        ty,tx=(idx//4)*16,(idx%4)*16;t=S[ty:ty+16,tx:tx+16]
        m=np.array([[tuple(t[y,x,:3]) in pal for x in range(16)] for y in range(16)])
        if idx==15:m[:]=False
        t[m,3]=0
    out.append({'id':key,'name':name,'hub':'madeira' if key=='interior' else 'grama','walk':walk,'sheet':b64(Image.fromarray(S))})
    Image.fromarray(S).resize((256,256),Image.NEAREST).save(f'{OUT}/t_{key}.png')
# base (hub) terrains as full tiles
grass=G;wood=WOOD if 'interior' in pairs else None
bases=[{'id':'grama','name':'Grama','walk':True,'tile':b64(Image.fromarray(grass))}]
if wood is not None:bases.append({'id':'madeira','name':'Piso de madeira','walk':True,'tile':b64(Image.fromarray(wood))})
# ---------- objects ----------
META={ # id: (nome, categoria, chão?, colisão (fração da largura, altura px), luz (cor, raio) ou None)
 'arvore_carvalho':('Carvalho','Natureza',0,(.28,8),None),'arvore_pinheiro':('Pinheiro','Natureza',0,(.25,8),None),
 'arbusto':('Arbusto','Natureza',0,(.7,8),None),'rocha_grande':('Rocha grande','Natureza',0,(.8,12),None),'pedras':('Pedrinhas','Natureza',1,None,None),
 'flores':('Flores','Natureza',1,None,None),'tufo_grama':('Tufo de grama','Natureza',1,None,None),'toco':('Toco','Natureza',0,(.7,8),None),
 'cogumelos':('Cogumelos','Natureza',1,None,None),'tronco':('Tronco caído','Natureza',0,(.9,10),None),'abobora':('Abóbora','Natureza',0,(.7,8),None),
 'poste_rua':('Poste de rua','Luz',0,(.3,6),('#ffbf66',120)),'lanterna_poste':('Poste com lanterna','Luz',0,(.3,6),('#ffb050',100)),
 'tocha':('Tocha','Luz',0,(.4,6),('#ff9a3c',90)),'fogueira':('Fogueira','Luz',0,(.7,14),('#ff8a2a',150)),
 'barril':('Barril','Vila',0,(.8,10),None),'caixa':('Caixote','Vila',0,(.9,12),None),'cerca':('Cerca','Vila',0,(1,6),None),
 'banco':('Banco','Vila',0,(.9,8),None),'poco':('Poço','Vila',0,(.8,20),None),'barraca':('Barraca de feira','Vila',0,(.85,22),None),
 'placa':('Placa','Vila',0,(.3,6),None),'carroca':('Carroça','Vila',0,(.8,14),None),'feno':('Fardo de feno','Vila',0,(.85,10),None),
 'casa_chale':('Chalé','Construções',0,(.86,34),('#ffc070',70)),'casa_loja':('Loja de dois andares','Construções',0,(.86,36),('#ffc070',70)),
 'taverna':('Taverna','Construções',0,(.86,44),('#ffb860',90)),
 'mesa':('Mesa redonda','Interior',0,(.8,12),None),'cadeira':('Cadeira','Interior',0,(.6,8),None),'banqueta':('Banqueta','Interior',0,(.5,6),None),
 'estante':('Estante','Interior',0,(.9,12),None),'cama':('Cama','Interior',0,(.9,30),None),'lareira':('Lareira','Luz',0,(.9,16),('#ff8a2a',140)),
 'vela':('Velas','Luz',0,(.5,6),('#ffcf7a',70)),'tapete':('Tapete','Interior',1,None,None),'lampiao_teto':('Lampião pendurado','Luz',0,None,('#ffc46a',110)),
 'balcao':('Balcão','Interior',0,(1,12),None),'parede_pedra':('Muro de pedra','Construções',0,(1,10),None),'janela_luz':('Janela acesa','Luz',0,(1,8),('#ffc070',80)),
 'casa_adobe':('Casa de adobe','Deserto',0,(.86,34),None),'muro_arenito':('Muro de arenito','Deserto',0,(1,8),None),'barraca_tecido':('Barraca de feira (tecido)','Deserto',0,(.85,20),None),
 'cordao_lanternas':('Cordão de lanternas','Deserto',0,(.2,4),('#ffc46a',120)),'lanterna_pendurada':('Lanterna pendurada','Deserto',0,(.4,5),('#ffc46a',90)),'palmeira':('Palmeira','Deserto',0,(.22,8),None),
 'cacto':('Cacto','Deserto',0,(.6,6),None),'jarros_barro':('Jarros de barro','Deserto',0,(.8,10),None),'caixotes_tapete':('Caixotes com tapete','Deserto',0,(.9,12),None),
 'estandarte':('Estandarte','Deserto',0,(.3,5),None),'catavento':('Catavento','Deserto',0,(.3,5),None),'canos_metal':('Canos de metal','Deserto',0,(1,8),None),
 'bau_madeira':('Baú','Deserto',0,(.9,10),None),'escada_madeira':('Degraus de madeira','Deserto',0,None,None),'arbusto_seco':('Arbusto seco','Deserto',0,(.6,6),None),
 'pinaculo_rocha':('Pináculo de rocha','Ermo',0,(.7,12),None),'arvore_morta':('Árvore morta','Ermo',0,(.25,8),None),'rachadura_lava':('Rachadura de lava','Ermo',1,None,('#ff7a2a',90)),
 'gerador_sucata':('Gerador de sucata','Ermo',0,(.86,22),None),'barreira_metal':('Barreira de metal','Ermo',0,(1,6),None),'pedregulho_vermelho':('Pedregulho vermelho','Ermo',0,(.8,12),None),
 'coluna_quebrada':('Coluna quebrada','Ermo',0,(.7,8),None),
 'cristais_roxos':('Cristais roxos','Mina',0,(.7,10),('#b46bff',100)),'cristal_grande':('Cristal grande','Mina',0,(.6,12),('#ff5ad8',140)),'minerio_brilhante':('Monte de minério brilhante','Mina',0,(.85,30),('#ff9a3a',170)),
 'perfuratriz':('Máquina de cristal','Mina',0,(.8,40),('#ff9a3a',110)),'carrinho_mina':('Carrinho de mina','Mina',0,(.8,10),None),'barris_metal':('Barris de metal','Mina',0,(.85,10),None),
 'planta_brilhante':('Planta brilhante','Mina',0,(.5,5),('#ff7ad0',60)),'casa_mineiro':('Casa de mineiro','Mina',0,(.86,32),('#ffc070',80)),'antena':('Antena','Mina',0,(.4,6),None),
 'poste_neon':('Poste de neon','Mina',0,(.4,5),('#3ff0ff',120)),'tochas_cristal':('Tocha de cristal','Mina',0,(.4,5),('#6fb8ff',95))}
objs=[];ims=[]
for k,(nm,cat,flat,col,light) in META.items():
    r=R.get('ob_'+k)
    if not r or r.get('status')!='completed':print('skip obj',k);continue
    f=f'{OUT}/obj/{k}.png'
    if not os.path.exists(f):
        m=req('GET','/map-objects/'+r['submit']['object_id']);rq=urllib.request.Request(m['download_url'],headers={'Authorization':'Bearer dummy'})
        open(f,'wb').write(urllib.request.urlopen(rq,timeout=120).read())
    im=Image.open(f).convert('RGBA');a=np.array(im);ys,xs=np.where(a[:,:,3]>0)
    im=im.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1));a=np.array(im);h,w=a.shape[:2]
    o={'id':k,'name':nm,'cat':cat,'w':w,'h':h,'flat':bool(flat)}
    if col:o['col']=[round(w*col[0]),col[1]]
    if light:
        # light point = centre of the brightest warm pixels; offset from the anchor (bottom centre)
        L=(0.3*a[:,:,0]+0.59*a[:,:,1]+0.11*a[:,:,2]);warm=(a[:,:,3]>0)&(L>175)&(a[:,:,0]>=a[:,:,2]+30) if int(light[0][1:3],16)>int(light[0][5:7],16) else np.zeros(L.shape,bool)
        if warm.sum()<3:warm=(a[:,:,3]>0)&(L>=np.percentile(L[a[:,:,3]>0],95))
        yy,xx=np.where(warm);o['light']={'dx':round(float(xx.mean())-w/2),'dy':round(float(yy.mean())-h),'c':light[0],'r':light[1],'i':0.9,'f':1 if k in('tocha','fogueira','lareira','vela','rachadura_lava','tochas_cristal') else 0}
    objs.append(o);ims.append(im)
# shelf-pack the atlas
order=sorted(range(len(objs)),key=lambda i:-ims[i].height);W=768;x=y=sh=0;pos={}
for i in order:
    w,h=ims[i].size
    if x+w>W:x=0;y+=sh+1;sh=0
    pos[i]=(x,y);x+=w+1;sh=max(sh,h)
H=y+sh;atlas=Image.new('RGBA',(W,H))
for i,(px,py) in pos.items():atlas.paste(ims[i],(px,py));objs[i]['x']=px;objs[i]['y']=py
atlas.save(f'{OUT}/atlas.png')
def tiles3(k):
    ts=json.load(open(f'{OUT}/ts3/{k}.json'));T={}
    for t in ts['tileset']['tiles']:
        c=t['corners'];T[tuple(c[x] for x in('NW','NE','SW','SE'))]=np.array(Image.open(io.BytesIO(base64.b64decode(t['image']['base64']))).convert('RGBA'))
    return T
for tid,tname,k,lab in [('deserto','Areia do deserto','ts_deserto','lower'),('terra_vermelha','Terra vermelha','ts_ermo','lower'),('musgo_roxo','Musgo roxo','ts_mina','upper')]:
    T=tiles3(k);out.append({'id':tid,'name':tname,'hub':'grama','walk':True,'tex':True,'sheet':b64(Image.fromarray(T[(lab,)*4]))})
for tid,tname,k,hub,hl in [('arenito','Lajes de arenito','ts_deserto','deserto','lower'),('calcada_vermelha','Pedras vermelhas','ts_ermo','terra_vermelha','lower'),('pedra_roxa','Pedra roxa','ts_mina','musgo_roxo','upper')]:
    T=tiles3(k);S=sheet(T,hl);full=S[0:16,0:16].copy();pal=set(map(tuple,full[:,:,:3].reshape(-1,3)))
    for idx in range(15):
        ty,tx=(idx//4)*16,(idx%4)*16;t=S[ty:ty+16,tx:tx+16];m=np.array([[tuple(t[y,x,:3]) in pal for x in range(16)] for y in range(16)]);t[m,3]=0
    out.append({'id':tid,'name':tname,'hub':hub,'walk':True,'sheet':b64(Image.fromarray(S))});Image.fromarray(S).resize((256,256),Image.NEAREST).save(f'{OUT}/t_{tid}.png')
json.dump({'bases':bases,'terrains':out,'objects':{'atlas':b64(atlas),'list':objs}},open(f'{OUT}/bank.json','w'))
print('terrains',[t['id'] for t in out],'objects',len(objs),'atlas',atlas.size,os.path.getsize(f'{OUT}/bank.json'))
