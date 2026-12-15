# Ren por camadas (lote9, "Ren-Bancada"): peças do corpo + transformações por quadro, 8 direções.
# Entrada: rig_raw.json (clipes e camadas extraídos da bancada) e a pasta com as peças (PNG por nome).
# Saída: jogo/img/ren_rig.webp (atlas das peças, reduzido), jogo/img/ren_fx.webp (efeitos) e jogo/js/ren_rig.js (dados).
#   python3 -I arte/processar_ren_rig.py arte/originais/lote9/rig_raw.json.gz arte/originais/lote9/pecas jogo
import sys,json,gzip,os
from PIL import Image
RAW,PARTS,OUT=sys.argv[1],sys.argv[2],sys.argv[3]
F=0.45   # redução das peças (elas são desenhadas a ~0,38 do tamanho e a tela mostra ~0,3 da bancada)
R=json.load(gzip.open(RAW) if RAW.endswith('.gz') else open(RAW))
imgs={n[:-4]:Image.open(os.path.join(PARTS,n)).convert('RGBA') for n in os.listdir(PARTS) if n.endswith('.png') and not n.startswith('__')}
# regiões usadas (nome + retângulo de origem)
regs={};order=[]
def reg(name,sx,sy,sw,sh):
    k=(name,sx,sy,sw,sh)
    if k not in regs:regs[k]=len(order);order.append(k)
    return regs[k]
def mul(m,n):  # m*n (matrizes 2D afins a,b,c,d,e,f)
    a,b,c,d,e,f=m;A,B,C,D,E,G=n
    return [a*A+c*B,b*A+d*B,a*C+c*D,b*C+d*D,a*E+c*G+e,b*E+d*G+f]
L={}
for cid,frames in R['layers'].items():
    out=[]
    for fr in frames:
        flat=[]
        for l in fr:
            name=l[0];m=l[1:7];args=l[7:]
            if len(args)==4:sx,sy,sw,sh=0,0,imgs[name].size[0],imgs[name].size[1];dx,dy,dw,dh=args
            else:sx,sy,sw,sh,dx,dy,dw,dh=args
            sw,sh=max(1,sw),max(1,sh)
            # desenhar a região (sw x sh) no retângulo de destino = translate(dx,dy)*scale(dw/sw,dh/sh); peça no atlas está reduzida por F
            mm=mul(m,[dw/sw/F,0,0,dh/sh/F,dx,dy])
            flat+= [reg(name,round(sx),round(sy),round(sw),round(sh))]+[round(v,4) for v in mm[:4]]+[round(v,1) for v in mm[4:]]
        out.append(flat)
    L[cid]=out
# atlas (prateleiras)
boxes=[]
for name,sx,sy,sw,sh in order:
    im=imgs[name].crop((sx,sy,sx+sw,sy+sh));im=im.resize((max(1,round(sw*F)),max(1,round(sh*F))),Image.LANCZOS);boxes.append(im)
W=1024;x=y=rowh=0;pos=[]
for im in sorted(range(len(boxes)),key=lambda i:-boxes[i].size[1]):
    w,h=boxes[im].size
    if x+w+2>W:x=0;y+=rowh+2;rowh=0
    pos.append((im,x,y));x+=w+2;rowh=max(rowh,h)
H=y+rowh;atlas=Image.new('RGBA',(W,H))
P=[None]*len(boxes)
for i,x,y in pos:atlas.alpha_composite(boxes[i],(x,y));P[i]=[x,y,boxes[i].size[0],boxes[i].size[1]]
atlas.save(f'{OUT}/img/ren_rig.webp',quality=92,alpha_quality=100,method=6)
fx=Image.open(os.path.join(PARTS,'__fx.png')).convert('RGBA');fx.resize((1024,512),Image.LANCZOS).save(f'{OUT}/img/ren_fx.webp',quality=90,alpha_quality=100,method=6)
clips={}
for cid,c in R['clips'].items():
    imp=next((i for i,f in enumerate(c['frames']) if 'impact' in f['ev']),-1)
    e={'n':c['count'],'ms':[round(f['ms']) for f in c['frames']],'loop':c['loop'],'imp':imp}
    if imp>=0:
        e['hand']=[[round(v) for v in f['so'].get('handR',[384,450])] for f in c['frames']]
        e['tip']=[[round(v) for v in f['so'].get('tip',f['so'].get('handR',[384,450]))] for f in c['frames']]
    e['step']=[i for i,f in enumerate(c['frames']) if any(s.startswith('step') for s in f['ev'])]
    clips[cid]=e
js='/* Ren por camadas: gerado por arte/processar_ren_rig.py. R=regiões do atlas [x,y,w,h]; L[clipe][quadro]=[região,a,b,c,d,e,f,...] na tela da bancada 768x768 com pés em (384,576) */\n'
js+='const RIG='+json.dumps({'R':P,'C':clips,'L':L},separators=(',',':'))+';\n'
open(f'{OUT}/js/ren_rig.js','w').write(js)
print('regiões',len(order),'atlas',atlas.size,'js',len(js)//1024,'KB')
# retrato: cabeça de frente
hd=imgs['S'];b=hd.getbbox();hd=hd.crop(b);w,h=hd.size;side=max(w,h);sq=Image.new('RGBA',(side,side));sq.alpha_composite(hd,((side-w)//2,(side-h)//2))
sq.resize((180,180),Image.LANCZOS).save(f'{OUT}/img/heroi_retrato.png',optimize=True);print('retrato ok')
