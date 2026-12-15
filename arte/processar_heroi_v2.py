import sys,statistics
from PIL import Image
I='/tmp/claude-0/-home-user-rank-zero-web/390705cd-5799-522d-ae57-ae45e914f2fd/images/%d.webp';OUT=sys.argv[1]
def load(n):return Image.open(I%n).convert('RGBA')
def cells(im,r=4,c=6):
    W,H=im.size;cw,ch=W/c,H/r;return [[im.crop((round(j*cw),round(i*ch),round((j+1)*cw),round((i+1)*ch))) for j in range(c)] for i in range(r)]
def bb(f):return f.split()[3].point(lambda v:255 if v>90 else 0).getbbox()
def chest_x(f,b):
    x0,y0,x1,y1=b;band=f.crop((x0,y0+int((y1-y0)*.42),x1,y0+int((y1-y0)*.62))).split()[3];px=band.load();t=n=0
    for x in range(band.size[0]):
        for y in range(0,band.size[1],2):
            if px[x,y]>120:t+=x;n+=1
    return x0+(t/n if n else (x1-x0)/2)
sheets={n:cells(load(n)) for n in (2,3,4,5)}
ref=bb(sheets[2][0][0]);SC=170/(ref[3]-ref[1]);print('escala',SC,'cell',sheets[2][0][0].size)
CW,CH,AY=300,250,232
def pack(rows,name,modes):
    out=Image.new('RGBA',(CW*24,CH));k=0
    for row,mode in zip(rows,modes):
        bbs=[bb(f) for f in row]
        base=statistics.median([b[3] for b in bbs]);cx0=statistics.median([chest_x(f,b) for f,b in zip(row,bbs)])
        tops=[b[1] for b in bbs];mt=statistics.median(tops)
        for f,b in zip(row,bbs):
            if mode=='loop':   # pés no chão, peito centralizado, cabeça no mesmo nível
                ax=chest_x(f,b);ay=b[3]+(mt-b[1])*0.75-(0)  # 75% de correção da cabeça
                ay=b[3]-((b[1]-mt)*0.75)
            else:              # ação: mantém a posição desenhada dentro da célula (pulos, avanços)
                ax=cx0;ay=base
            g=f.resize((round(f.size[0]*SC),round(f.size[1]*SC)),Image.LANCZOS)
            out.alpha_composite(g,(round(k*CW+CW/2-ax*SC),round(AY-ay*SC)));k+=1
    out.save(OUT+'/'+name,optimize=True);print(name,out.size)
s2,s3,s4,s5=sheets[2],sheets[3],sheets[4],sheets[5]
pack(s2,'h2_mov.png',['loop']*4)                       # parado F, parado C, andar F, andar C
pack(s3,'h2_acao.png',['loop','loop','acao','acao'])   # correr F, correr C, dano+derrota, vitória
pack(s4,'h2_atk.png',['acao']*4)                       # golpe1, golpe2, giro, lança
pack(s5,'h2_extra.png',['acao','acao','loop','loop'])  # despertar, golpe costas, poção, falar
r=load(6);S=180;sheet=Image.new('RGBA',(S*6,S))
for i,c in enumerate([x for row in cells(r,2,3) for x in row]):
    b=c.split()[3].getbbox();c=c.crop(b);w,h=c.size;side=min(w,h);c=c.crop((max(0,(w-side)//2),0,max(0,(w-side)//2)+side,side)).resize((S,S),Image.LANCZOS);sheet.alpha_composite(c,(i*S,0))
sheet.save(OUT+'/h2_retratos.png',optimize=True)
sheet.crop((0,0,S,S)).save(OUT+'/heroi_retrato.png',optimize=True);print('retratos ok')
