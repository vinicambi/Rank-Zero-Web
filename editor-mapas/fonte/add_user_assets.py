# Adds the user's own textures (tex terrains, 32 px version) and decorative objects to the editor bank.
# Input: bank/bank_base.json (PixelLab bank) + ../novos (user zips). Output: bank/bank.json, bank/atlas.png, bank/user/*.
import json,base64,io,os,sys
import numpy as np
from PIL import Image
N=sys.argv[1];G=sys.argv[2]   # extracted zips dir, chat images dir
B=json.load(open('bank/bank_base.json'))
def b64(im):
    b=io.BytesIO();im.save(b,'PNG',optimize=True);return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
CAT={'terra':'Campo','pedra':'Campo','agua':'Campo','areia':'Campo','flores':'Campo','interior':'Interior','deserto':'Deserto','arenito':'Deserto',
     'terra_vermelha':'Vulcânico','calcada_vermelha':'Vulcânico','musgo_roxo':'Mina','pedra_roxa':'Mina'}
for t in B['terrains']:t['cat']=CAT.get(t['id'],'Campo')
for b in B['bases']:b['cat']='Interior' if b['id']=='madeira' else 'Campo'
NOMES={'calcamento':'calçamento','transicao':'transição','cristalizacao':'cristalização','vulcanico':'vulcânico','compacta':'compacta'}
FIX={'terra_caminho':'Terra de caminho','areia_deserto':'Areia fina do deserto','calcamento_pedra':'Calçamento de pedras grandes','pavimento_laje':'Pavimento de lajes','transicao_cidade':'Transição para a cidade','trilha_terra':'Trilha de terra','rachaduras_lava':'Rachaduras de lava','rocha_solida':'Rocha sólida','solo_cristais':'Solo com cristais','solo_fungos':'Solo com fungos','solo_mina':'Solo de mina','trilha_pedra':'Trilha de pedra','pavimento_mina':'Pavimento da mina','solo_energizado':'Solo energizado'}
def nome(k):
    if k in FIX:return FIX[k]
    w=[NOMES.get(x,x) for x in k.split('_')];s=' '.join(w);return s[0].upper()+s[1:]
grupos=[('Campo','terra/32x32'),('Deserto','des/32x32'),('Vulcânico','vulc'),('Mina','mina')]
ids=set(t['id'] for t in B['terrains'])|set(b['id'] for b in B['bases'])
os.makedirs('bank/user',exist_ok=True)
add=[]
def put(tid,name,cat,im):
    assert tid not in ids,tid;ids.add(tid)
    im.save(f'bank/user/{tid}.png')
    add.append({'id':tid,'name':name,'hub':'grama','walk':True,'tex':True,'cat':cat,'sheet':b64(im)})
put('grama_viva','Grama viva','Campo',Image.open(f'{G}/40.png').convert('RGBA'))
for cat,d in grupos:
    for f in sorted(os.listdir(f'{N}/{d}')):
        if not f.endswith('_32x32.png'):continue
        k=f[:-len('_32x32.png')];tid=k if k not in ids else k+'_2'
        put(tid,nome(k),cat,Image.open(f'{N}/{d}/{f}').convert('RGBA'))
B['terrains']+=add
# objects: append in a strip under the atlas
at=Image.open(io.BytesIO(base64.b64decode(B['objects']['atlas'].split(',')[1]))).convert('RGBA')
OB=[('cristais_vermelhos','Cristais vermelhos','Mina',(.7,12),('#ff4a5a',110)),('pilha_rochas_grande','Pilha de rochas','Ermo',(.85,14),None)]
ims=[];x=0
for k,nm,cat,col,light in OB:
    im=Image.open(f'{N}/deco/{k}_64x64.png').convert('RGBA');a=np.array(im);ys,xs=np.where(a[:,:,3]>0)
    im=im.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1));w,h=im.size;im.save(f'bank/obj/{k}.png')
    o={'id':k,'name':nm,'cat':cat,'w':w,'h':h,'flat':False,'col':[round(w*col[0]),col[1]],'x':x,'y':at.height+1}
    if light:
        a=np.array(im).astype(float);L=0.3*a[:,:,0]+0.59*a[:,:,1]+0.11*a[:,:,2];m=(a[:,:,3]>0)&(L>=np.percentile(L[a[:,:,3]>0],92))
        yy,xx=np.where(m);o['light']={'dx':round(float(xx.mean())-w/2),'dy':round(float(yy.mean())-h),'c':light[0],'r':light[1],'i':0.9,'f':0}
    ims.append(im);B['objects']['list'].append(o);x+=w+1
H=at.height+1+max(i.height for i in ims);A=Image.new('RGBA',(at.width,H));A.paste(at,(0,0))
for o,im in zip(B['objects']['list'][-len(ims):],ims):A.paste(im,(o['x'],o['y']))
A.save('bank/atlas.png');B['objects']['atlas']=b64(A)
json.dump(B,open('bank/bank.json','w'))
print(len(add),'texturas;',len(B['terrains']),'terrenos;',len(B['objects']['list']),'objetos;',os.path.getsize('bank/bank.json')//1024,'KB')
print([ (t['id'],t['name']) for t in add])
