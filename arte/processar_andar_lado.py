# Andar de lado (lote6): 8 quadros, espada nas costas. Corrige o cabo da espada que some nos quadros 1, 5 e 6
# e gera img/h4_andar_lado.webp (8 células de 300x250, pés na linha 232, corpo 170).
import sys
import numpy as np
from PIL import Image
SRC,OUT=sys.argv[1],sys.argv[2]
im=Image.open(SRC).convert('RGBA');A=np.array(im)
SEG=[(3,215),(253,464),(524,710),(750,965),(1002,1215),(1253,1465),(1524,1710),(1751,1965)]
fr=[A[:,s-3:s+215].copy() for s,e in SEG]          # mesma largura para todos
def head(a):   # topo do cabelo e borda de trás da cabeça (para alinhar o cabo)
    m=a[:,:,3]>90;ys=np.where(m.any(1))[0];t=ys.min();band=m[t+40:t+100];xs=np.where(band.any(0))[0];return t,xs.min()
def hilt_mask(a):
    r,g,b,al=[a[:,:,i].astype(int) for i in range(4)]
    box=np.zeros(al.shape,bool);t,x=head(a);box[t+95:t+175,max(0,x-50):x+45]=True
    col=(al>90)&(r>g)&(g>b)&((r-g)<90)&(g>45)&(b<120)
    m=col&box
    d=m.copy()
    for _ in range(3):d=d|np.roll(d,1,0)|np.roll(d,-1,0)|np.roll(d,1,1)|np.roll(d,-1,1)
    dark=(al>90)&((r+g+b)<230)&(b<=r+12)
    return (m|(d&dark))&box
REF={0:6,4:6,5:6}
for dst,src in REF.items():
    s=fr[src];m=hilt_mask(s);ts,xs=head(s);td,xd=head(fr[dst]);dy,dx=td-ts,xd-xs
    patch=np.zeros_like(s);patch[m]=s[m];patch=np.roll(np.roll(patch,dy,0),dx,1)
    t=fr[dst];r,g,b=[t[:,:,i].astype(int) for i in range(3)];al=t[:,:,3]
    protege=(al>90)&(((b>r+15)&(r+g+b<600))|((r>200)&(g>140)&(b>100)))   # cabelo e pele ficam na frente do cabo
    patch[protege]=0;base=Image.fromarray(t);base.alpha_composite(Image.fromarray(patch));fr[dst]=np.array(base)
info=[]
for a in fr:
    m=a[:,:,3]>90;ys=np.where(m.any(1))[0];band=m[ys.min()+int((ys.max()-ys.min())*.42):ys.min()+int((ys.max()-ys.min())*.62)]
    info.append((ys.min(),ys.max(),np.where(band)[1].mean()))
norm=np.median([b-t for t,b,_ in info if b>350]);SC=170/norm;base=np.median([b for _,b,_ in info]);cx=np.median([x for _,_,x in info])
out=Image.new('RGBA',(300*8,250))
for i,a in enumerate(fr):
    t,b,x=info[i];hop=(base-b)*.4          # mantém só 40% do "pulinho" desenhado nos quadros altos
    g=Image.fromarray(a);g=g.resize((round(g.size[0]*SC),round(g.size[1]*SC)),Image.LANCZOS)
    out.alpha_composite(g,(round(i*300+150-cx*SC),round(232-(b+hop)*SC)))
out.save(OUT,quality=92,alpha_quality=100,method=6);print('ok',SC)
