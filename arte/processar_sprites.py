import sys
from PIL import Image
SRC=sys.argv[1]; OUT=sys.argv[2]
def bbox(im):
    a=im.split()[3].point(lambda v:255 if v>60 else 0);return a.getbbox()
def cells(path,rows,cols):
    im=Image.open(path).convert('RGBA');W,H=im.size;cw,ch=W/cols,H/rows
    return [[im.crop((round(c*cw),round(r*ch),round((c+1)*cw),round((r+1)*ch))) for c in range(cols)] for r in range(rows)]
def feet_x(fr,bb):
    x0,y0,x1,y1=bb;band=fr.crop((x0,y1-int((y1-y0)*.12),x1,y1)).split()[3];px=band.load();tot=0;n=0
    for x in range(band.size[0]):
        for y in range(band.size[1]):
            if px[x,y]>100:tot+=x;n+=1
    return x0+(tot/n if n else (x1-x0)/2)
def pack(frames,anchors,scale,cellW,cellH,ay,name):
    sheet=Image.new('RGBA',(cellW*len(frames),cellH))
    for i,(fr,(ax,by)) in enumerate(zip(frames,anchors)):
        f=fr.resize((round(fr.size[0]*scale),round(fr.size[1]*scale)),Image.LANCZOS)
        sheet.alpha_composite(f,(round(i*cellW+cellW/2-ax*scale),round(ay-by*scale)))
    sheet.save(OUT+'/'+name,optimize=True);print(name,sheet.size)
TH=170  # altura do corpo em px na folha final
walk=cells(SRC+'/heroi/caminhada_8_quadros.png',2,4)
fr=[f for r in walk for f in r];bbs=[bbox(f) for f in fr]
sc=TH/(bbs[0][3]-bbs[0][1])
anch=[(feet_x(f,b),b[3]) for f,b in zip(fr,bbs)]
pack(fr,anch,sc,180,210,200,'heroi_andar.png')
atk=cells(SRC+'/heroi/ataque_4_quadros_v2.png',1,4)[0];abb=[bbox(f) for f in atk]
sca=TH/(abb[3][3]-abb[0][1])*1.0
# âncora: centro da célula menos deslocamento do corpo; pés = fundo do quadro de preparação
ancA=[(f.size[0]*0.42,max(b[3] for b in abb)) for f,b in zip(atk,abb)]
pack(atk,ancA,sca,300,250,235,'heroi_ataque.png')
imp=cells(SRC+'/monstro/voo_4_quadros_v2.png',1,4)[0];ib=[bbox(f) for f in imp]
sci=120/max(b[3]-b[1] for b in ib)
ancI=[((b[0]+b[2])/2,b[3]) for b in ib]
pack(imp,ancI,sci,170,150,140,'diabrete.png')
ref=Image.open(SRC+'/heroi/referencia_frontal.png').convert('RGBA')
face=ref.crop((230,0,870,640)).resize((192,192),Image.LANCZOS);bg=Image.new('RGBA',(192,192));bg.alpha_composite(face);bg.save(OUT+'/heroi_retrato.png',optimize=True)
print('ok',sc,sca,sci)
