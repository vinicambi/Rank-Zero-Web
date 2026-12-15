import sys
from PIL import Image
SRC,OUT,GIF=sys.argv[1],sys.argv[2],sys.argv[3]
im=Image.open(SRC).convert('RGBA');W,H=im.size;cw,ch=W/6,H/4
fr=[im.crop((round(c*cw),round(r*ch),round((c+1)*cw),round((r+1)*ch))) for r in range(4) for c in range(6)]
def bb(f):return f.split()[3].point(lambda v:255 if v>80 else 0).getbbox()
def feet_x(f,b):
    x0,y0,x1,y1=b;band=f.crop((x0,y1-int((y1-y0)*.1),x1,y1)).split()[3];px=band.load();t=n=0
    for x in range(band.size[0]):
        for y in range(band.size[1]):
            if px[x,y]>100:t+=x;n+=1
    return x0+(t/n if n else (x1-x0)/2)
bbs=[bb(f) for f in fr]
hs=[b[3]-b[1] for b in bbs[:6]];ref=sorted(hs)[len(hs)//2];sc=170/ref
CW,CH,AY=180,210,200
sheet=Image.new('RGBA',(CW*24,CH))
# âncora x: centro do tronco = média da coluna de pixels opacos na faixa do peito (40%-60% da altura)
def body_x(f,b):
    x0,y0,x1,y1=b;yy0=y0+int((y1-y0)*.4);yy1=y0+int((y1-y0)*.6);band=f.crop((x0,yy0,x1,yy1)).split()[3];px=band.load();t=n=0
    for x in range(band.size[0]):
        for y in range(0,band.size[1],2):
            if px[x,y]>120:t+=x;n+=1
    return x0+(t/n if n else (x1-x0)/2)
for i,(f,b) in enumerate(zip(fr,bbs)):
    ax=body_x(f,b);g=f.resize((round(f.size[0]*sc),round(f.size[1]*sc)),Image.LANCZOS)
    sheet.alpha_composite(g,(round(i*CW+CW/2-ax*sc),round(AY-b[3]*sc)))
sheet.save(OUT,optimize=True);print('sheet',sheet.size,'scale',sc)
frames=[]
for row,label in [(0,'andar frente'),(1,'andar costas'),(2,'correr frente'),(3,'correr costas')]:
    for rep in range(3):
        for c in range(6):
            k=row*6+c;bg=Image.new('RGBA',(CW,CH),(92,184,90,255))
            from PIL import ImageDraw
            d=ImageDraw.Draw(bg);d.ellipse((CW/2-30,AY-8,CW/2+30,AY+6),fill=(40,60,50,90))
            bg.alpha_composite(sheet.crop((k*CW,0,(k+1)*CW,CH)));frames.append(bg.convert('P',palette=Image.ADAPTIVE))
frames[0].save(GIF,save_all=True,append_images=frames[1:],duration=[110 if i<36 else 75 for i in range(len(frames))],loop=0,disposal=2)
print('gif',len(frames))
