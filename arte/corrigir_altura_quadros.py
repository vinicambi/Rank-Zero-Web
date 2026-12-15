import sys,statistics
from PIL import Image
P=sys.argv[1];s=Image.open(P).convert('RGBA');CW,CH=180,210
fr=[s.crop((i*CW,0,(i+1)*CW,CH)) for i in range(24)]
bb=[f.split()[3].point(lambda v:255 if v>80 else 0).getbbox() for f in fr]
out=Image.new('RGBA',s.size)
for g in range(4):
    idx=range(g*6,g*6+6);tops=[bb[i][1] for i in idx]
    alvo=statistics.median([t for t in tops if t<45]) if g>=2 else statistics.median(tops)
    for i in idx:
        dy=round(alvo-bb[i][1]) if g<2 else (round(alvo-bb[i][1]) if bb[i][1]>45 else round(alvo-bb[i][1]))
        out.alpha_composite(fr[i],(i*CW,dy))
        print(i,'dy',dy)
out.save(P,optimize=True)
# quadro mais "parado": pés mais juntos (faixa de baixo mais estreita)
def spread(f):
    b=f.split()[3].point(lambda v:255 if v>80 else 0);bx=b.getbbox();band=b.crop((0,bx[3]-14,CW,bx[3])).getbbox();return band[2]-band[0]
o2=Image.open(P)
for g,nm in [(0,'frente'),(1,'costas')]:
    sp=[(spread(o2.crop((i*CW,0,(i+1)*CW,CH))),i) for i in range(g*6,g*6+6)];print(nm,'parado =',min(sp)[1],sp)
