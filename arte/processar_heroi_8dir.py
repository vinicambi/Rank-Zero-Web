# Herói em 8 direções (lote5): parado 8x8, andar 8x10, correr 8x12.
# Linhas: S, SE, E, NE, N, NW, W, SW. Saída: células 300x250, pés na linha 232, altura do corpo 170.
import sys,statistics
import numpy as np
from PIL import Image
SRC=sys.argv[1];OUT=sys.argv[2]
CW,CH,AY,BODY=300,250,232,170
def info(f):
    a=np.array(f)[:,:,3]>90;ys=np.where(a.any(1))[0];top,bot=ys.min(),ys.max()
    band=a[top+int((bot-top)*.42):top+int((bot-top)*.62)];xs=np.where(band)[1]
    feet=np.where(a[bot-int((bot-top)*.08):bot+1].any(0))[0]
    return top,bot,xs.mean(),feet.max()-feet.min()
ORD=[0,1,2,3,4,5,6,7];SWAP=[0,1,2,5,4,3,6,7]   # na folha de andar, NE e NW vieram trocadas
for name,src,cols,perm in [('h3_parado','9.webp',8,ORD),('h3_andar','8.webp',10,SWAP),('h3_correr','7.webp',12,ORD)]:
    im=Image.open(SRC+'/'+src).convert('RGBA');W,H=im.size;cw,ch=W/cols,H/8
    out=Image.new('RGBA',(CW*cols,CH*8))
    for r in range(8):
        sr=perm[r];fr=[im.crop((round(j*cw),round(sr*ch),round((j+1)*cw),round((sr+1)*ch))) for j in range(cols)]
        inf=[info(f) for f in fr]
        hgt=statistics.median([b-t for t,b,_,_ in inf]);SC=BODY/hgt
        base=statistics.median([b for _,b,_,_ in inf]);cx=statistics.median([x for _,_,x,_ in inf])
        jit=max(abs(x-cx) for _,_,x,_ in inf)
        if r in (2,6):print(name,'linha',r,'abertura dos pés',[int(i[3]) for i in inf])
        for j,f in enumerate(fr):
            ax=inf[j][2] if jit>4 else cx
            g=f.resize((round(f.size[0]*SC),round(f.size[1]*SC)),Image.LANCZOS)
            out.alpha_composite(g,(round(j*CW+CW/2-ax*SC),round(r*CH+AY-base*SC)))
    out.save(OUT+'/'+name+'.webp',quality=90,alpha_quality=100,method=6);print(name,out.size)
