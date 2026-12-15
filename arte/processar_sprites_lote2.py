import sys
from PIL import Image
SRC=sys.argv[1]; OUT=sys.argv[2]
def op(p):return Image.open(SRC+'/'+p).convert('RGBA')
def bbox(im,t=60):return im.split()[3].point(lambda v:255 if v>t else 0).getbbox()
def cells(im,cols,rows=1):
    W,H=im.size;cw,ch=W/cols,H/rows
    return [im.crop((round(c*cw),round(r*ch),round((c+1)*cw),round((r+1)*ch))) for r in range(rows) for c in range(cols)]
def feet_x(fr,bb):
    x0,y0,x1,y1=bb;band=fr.crop((x0,y1-max(2,int((y1-y0)*.1)),x1,y1)).split()[3];px=band.load();t=n=0
    for x in range(band.size[0]):
        for y in range(band.size[1]):
            if px[x,y]>100:t+=x;n+=1
    return x0+(t/n if n else (x1-x0)/2)
def pack(frames,height,name,cellW,cellH,ay,feet=True,ref=None):
    bbs=[bbox(f) for f in frames];r=ref if ref is not None else bbs[0][3]-bbs[0][1];sc=height/r
    sheet=Image.new('RGBA',(cellW*len(frames),cellH))
    for i,(f,b) in enumerate(zip(frames,bbs)):
        ax=feet_x(f,b) if feet else (b[0]+b[2])/2
        g=f.resize((round(f.size[0]*sc),round(f.size[1]*sc)),Image.LANCZOS)
        sheet.alpha_composite(g,(round(i*cellW+cellW/2-ax*sc),round(ay-b[3]*sc)))
    sheet.save(OUT+'/'+name,optimize=True);print(name,sheet.size)
for n,f,h in [('npc_orin.png','03_moradores/orin_idle_v3.png',170),('npc_mara.png','03_moradores/mara_idle_v3.png',165),('npc_lia.png','03_moradores/lia_idle_v2.png',165),('npc_bento.png','03_moradores/bento_idle_v2.png',170)]:
    pack(cells(op(f),4),h,n,190,210,200)
br=cells(op('02_monstros/brutamontes_8_quadros_recorte.png'),8);bb=bbox(br[0])
pack(br,170,'brutamontes.png',260,230,215,ref=bb[3]-bb[1])
gu=cells(op('02_monstros/guardiao_da_fenda_8_quadros.png'),8);gb=bbox(gu[0])
pack(gu,200,'guardiao.png',300,260,245,ref=gb[3]-gb[1])
# retratos: orin, mara, lia, bento, aurel, morvath (atlas v2, 3x2)
at=op('04_retratos/atlas_6_retratos_v2.png');S=160;sheet=Image.new('RGBA',(S*7,S))
for i,c in enumerate(cells(at,3,2)):
    b=bbox(c,20);c=c.crop(b);w,h=c.size;side=min(w,h);c=c.crop(((w-side)//2,0,(w-side)//2+side,side)).resize((S,S),Image.LANCZOS);sheet.alpha_composite(c,(i*S,0))
g0=gu[0].crop(bbox(gu[0]));w,h=g0.size;side=int(w*.62);gc=g0.crop(((w-side)//2,0,(w-side)//2+side,side)).resize((S,S),Image.LANCZOS);sheet.alpha_composite(gc,(6*S,0))
sheet.save(OUT+'/retratos.png',optimize=True);print('retratos',sheet.size)
# objetos do cenário: separar por componentes (colunas vazias) em cada linha
at=op('05_cenario/atlas_9_objetos.png');W,H=at.size
names=[['casa_vermelha','casa_azul','forja'],['arvore','arvore_morta','fonte','poste','cristal_aurora','fenda']]
rows=[at.crop((0,0,W,H//2)),at.crop((0,H//2,W,H))]
for r,row in enumerate(rows):
    a=row.split()[3].point(lambda v:255 if v>40 else 0);px=a.load();cols=[any(px[x,y] for y in range(row.size[1])) for x in range(W)]
    segs=[];x=0
    while x<W:
        if cols[x]:
            s=x
            while x<W and cols[x]:x+=1
            segs.append([s,x])
        else:x+=1
    merged=[]
    for s in segs:
        if merged and s[0]-merged[-1][1]<14:merged[-1][1]=s[1]
        else:merged.append(s)
    merged=[m for m in merged if m[1]-m[0]>30]
    print('linha',r,len(merged),merged)
    for nm,(s,e) in zip(names[r],merged):
        part=row.crop((s,0,e,row.size[1]));part=part.crop(bbox(part,20))
        tw=360 if r==0 else 220;sc=tw/part.size[0];part=part.resize((tw,round(part.size[1]*sc)),Image.LANCZOS)
        part.save(OUT+'/obj_'+nm+'.png',optimize=True);print(nm,part.size)
