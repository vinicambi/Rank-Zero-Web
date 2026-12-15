# Ren no estilo vetor (lote8): 21 folhas de 8 quadros, diagonais frente-direita e costas-direita.
# Gera img/ren_frente.webp (11 linhas) e img/ren_costas.webp (10 linhas): células 320x300, pés na linha 270,
# corpo em pé com 200 de altura. Também gera img/heroi_retrato.png a partir do close da ficha.
#   python3 -I arte/processar_ren_vetor.py arte/originais/lote8 jogo/img
import sys
from collections import deque
import numpy as np
from PIL import Image
SRC,OUT=sys.argv[1],sys.argv[2]
CW,CH,AY,BASE=320,300,270,200/1133
ANIM=['parado','andar','correr','golpe1','golpe2','giro','estocada','dano_derrota','beber_pocao','vitoria','poder_aurora']
NUM={'parado':'03','andar':'01','correr':'02','golpe1':'04','golpe2':'05','giro':'06','estocada':'07','dano_derrota':'08','beber_pocao':'09','vitoria':'10','poder_aurora':'11'}
# tamanho relativo de cada folha (o gerador desenhou cada uma numa escala), calibrado a olho pela cabeça
ESC={'frente':{'parado':1,'andar':.90,'correr':.74,'golpe1':.62,'golpe2':.70,'giro':.53,'estocada':.57,'dano_derrota':.58,'beber_pocao':.97,'vitoria':.82,'poder_aurora':.64},
     'costas':{'parado':1,'andar':.91,'correr':.70,'golpe1':.58,'golpe2':.57,'giro':.50,'estocada':.55,'dano_derrota':.53,'beber_pocao':1.0,'vitoria':.76}}
FIXO=set()   # tudo centralizado pelo tronco (o gerador não espaçou os quadros por igual)

def cortes(al):
    W=al.shape[1];cw=W/8;col=(al>40).sum(0);c=[0]
    for j in range(1,8):
        x0=int(j*cw-90);x1=int(j*cw+90);c.append(x0+int(np.argmin(col[x0:x1])))
    return c+[W]

def componentes(m):
    lab=np.zeros(m.shape,np.int32);n=0;H,W=m.shape;areas=[]
    for y,x in zip(*np.nonzero(m)):
        if lab[y,x]:continue
        n+=1;lab[y,x]=n;q=deque([(y,x)]);a=0
        while q:
            cy,cx=q.popleft();a+=1
            for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
                ny,nx=cy+dy,cx+dx
                if 0<=ny<H and 0<=nx<W and m[ny,nx] and not lab[ny,nx]:lab[ny,nx]=n;q.append((ny,nx))
        areas.append(a)
    return lab,areas

def limpar(a):
    """tira a sombra pintada no chão e os pedacinhos do quadro vizinho encostados nas bordas"""
    a=a.copy();r,g,b,al=[a[:,:,i].astype(int) for i in range(4)]
    mx=np.maximum(np.maximum(r,g),b);mn=np.minimum(np.minimum(r,g),b);lum=(r+g+b)/3
    ys=np.where((al>200).any(1))[0]
    if len(ys):
        bot=ys.max();low=np.zeros(al.shape,bool);low[max(0,bot-int((bot-ys.min())*.25)):]=True
        sombra=low&(al>0)&((mx-mn)<48)&(lum>135)&(b<=r+3)   # sombra pintada: bege claro opaco
        a[sombra,3]=0
    al=a[:,:,3];S=3;small=al[::S,::S]>30
    lab,areas=componentes(small)
    if areas:
        big=int(np.argmax(areas))+1;W=small.shape[1];keep=np.zeros(small.shape,bool)
        for i,ar in enumerate(areas,1):
            yy,xx=np.nonzero(lab==i)
            borda=xx.min()<=1 or xx.max()>=W-2
            if i==big or not (borda and ar<areas[big-1]*.2):keep|=lab==i
        full=np.repeat(np.repeat(keep,S,0),S,1)[:al.shape[0],:al.shape[1]]
        # margem de 1 célula para não comer o antisserrilhado
        full=full|np.roll(full,S,0)|np.roll(full,-S,0)|np.roll(full,S,1)|np.roll(full,-S,1)
        a[~full,3]=0
    return a

def espada(a):
    r,g,b=[a[:,:,i].astype(int) for i in range(3)]
    return (b>170)&(g>160)&(b>r+25)

def tronco_x(a):
    al=a[:,:,3]>200;m=al&~espada(a);ys=np.where(m.any(1))[0]
    if not len(ys):return a.shape[1]/2
    t,bt=ys.min(),ys.max();band=m[t+int((bt-t)*.25):t+int((bt-t)*.5)];xs=np.nonzero(band)[1]
    return xs.mean() if len(xs) else a.shape[1]/2

for vista in ('frente','costas'):
    anims=[k for k in ANIM if k in ESC[vista]]
    out=Image.new('RGBA',(CW*8,CH*len(anims)))
    for row,an in enumerate(anims):
        im=np.array(Image.open(f'{SRC}/{NUM[an]}_{an}_{vista}_direita.webp').convert('RGBA'))
        W=im.shape[1];c=cortes(im[:,:,3]);s=BASE/ESC[vista][an]
        frames=[limpar(im[:,c[j]:c[j+1]]) for j in range(8)]
        bots=[];
        for f in frames:
            ys=np.where((f[:,:,3]>200).any(1))[0];bots.append(ys.max() if len(ys) else 0)
        base=float(np.median(bots))
        if an in FIXO:off=np.median([c[j]+tronco_x(f)-(j+.5)*W/8 for j,f in enumerate(frames[:2])])
        for j,f in enumerate(frames):
            ax=((j+.5)*W/8+off-c[j]) if an in FIXO else tronco_x(f)
            g=Image.fromarray(f);g=g.resize((max(1,round(g.size[0]*s)),max(1,round(g.size[1]*s))),Image.LANCZOS)
            cell=Image.new('RGBA',(CW,CH));cell.alpha_composite(g,(round(CW/2-ax*s),round(AY-base*s)))
            out.alpha_composite(cell,(j*CW,row*CH))
        print(vista,an,'ok')
    out.save(f'{OUT}/ren_{vista}.webp',quality=90,alpha_quality=100,method=6)
    print('salvo',vista,out.size)

# retrato: close do rosto na ficha
fi=Image.open(f'{SRC}/00_ficha_personagem_ren.webp').convert('RGBA');W,H=fi.size
reg=np.array(fi)[:H//2,int(W*.8):];al=reg[:,:,3]>40;ys=np.where(al.any(1))[0];xs=np.where(al.any(0))[0]
x0,y0,x1,y1=int(W*.8)+xs.min(),ys.min(),int(W*.8)+xs.max(),ys.max();side=max(x1-x0,y1-y0)
cxm=(x0+x1)//2;ret=fi.crop((cxm-side//2,y0,cxm+side//2,y0+side)).resize((180,180),Image.LANCZOS)
ret.save(f'{OUT}/heroi_retrato.png',optimize=True);print('retrato ok')

# pose de frente (primeira figura da ficha): usada quando ele fica parado alguns segundos
fa=np.array(fi);colv=(fa[:,:,3]>40).sum(0);x=int(np.argmax(colv>0));vazio=0
while x<len(colv)-1 and vazio<12:   # anda até achar um vão vazio depois da primeira figura
    x+=1;vazio=vazio+1 if colv[x]==0 else 0
fr0=limpar(fa[:,:x])
ys=np.where((fr0[:,:,3]>200).any(1))[0];alt=ys.max()-ys.min();s=200/alt
g=Image.fromarray(fr0);g=g.resize((round(g.size[0]*s),round(g.size[1]*s)),Image.LANCZOS)
cell=Image.new('RGBA',(CW,CH));cell.alpha_composite(g,(round(CW/2-tronco_x(fr0)*s),round(AY-ys.max()*s)))
cell.save(f'{OUT}/ren_pose_frente.webp',quality=92,alpha_quality=100,method=6);print('pose frente ok',alt)
