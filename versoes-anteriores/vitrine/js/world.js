'use strict';
/* Mundo: campo baixo, planalto com penhasco, escada, lago, trilha e praça de ruínas */
const MW=800,MH=600,CH=28,STX=400,STY=212,STW=11,PLZ=[400,108],PC=[612,462];
const RG={grass:ramp('#5fae46',6,3,.065),dirt:ramp('#d4b27e',5,2,.06),water:ramp('#3c94d8',5,2,.075),bank:ramp('#7a5a3e',4,2,.09),cob:ramp('#b9b2a6',5,2,.08),
 stone:ramp('#b0a9a2',5,2,.085),rock:ramp('#a28d7c',6,3,.085),fw:ramp('#f3f1ea',4,2,.1),fy:ramp('#f4cf3f',4,2,.1),fp:ramp('#f28bb6',4,2,.1),fb:ramp('#7da6f2',4,2,.1),lily:ramp('#4f9a3c',4,2,.1)};
const RL=Object.keys(RG),RI={};RL.forEach((k,i)=>RI[k]=i);
const ySA=new Int16Array(MW),RID=new Uint8Array(MW*MH),TN=new Int8Array(MW*MH),WAT=new Uint8Array(MW*MH),WD=new Uint8Array(MW*MH),PE=new Float32Array(MW*MH).fill(99);
const inPlat=(x,y)=>y<ySA[clamp(x|0,0,MW-1)];
const inStairs=(x,y)=>Math.abs(x-STX)<=STW&&y>=STY-12&&y<=STY+14;
const stairZ=y=>clamp((STY+14-y)/26,0,1);
const OBJ=[],GR=[];let groundC,platC,wmaskC,waterFr=[],pondBox;

function spline(pts,step){const out=[];for(let i=0;i<pts.length-1;i++){const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(pts.length-1,i+2)],n=Math.ceil(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/step);
 for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t,f=(a,b,c,d)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3);out.push([f(p0[0],p1[0],p2[0],p3[0]),f(p0[1],p1[1],p2[1],p3[1])])}}out.push(pts[pts.length-1]);return out}
function stampPath(pts,wd){for(const p of spline(pts,1.5)){const r=Math.ceil(wd+7),px=Math.round(p[0]),py=Math.round(p[1]);for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const x=px+dx,y=py+dy;if(x<0||y<0||x>=MW||y>=MH)continue;const e=Math.hypot(x-p[0],y-p[1])-wd,i=y*MW+x;if(e<PE[i])PE[i]=e}}}
function cobble(x,y){const cs=6.5,gx=Math.floor(x/cs),gy=Math.floor(y/cs);let d1=1e9,d2=1e9,id=0;for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){const cx=(gx+k+hash2(gx+k,gy+j,70))*cs,cy=(gy+j+hash2(gx+k,gy+j,71))*cs,d=Math.hypot(x-cx,y-cy);if(d<d1){d2=d1;d1=d;id=hash2(gx+k,gy+j,72)}else if(d<d2)d2=d}return[d2-d1,id]}
const BAY=[0,.5,.75,.25];

function buildTerrain(){
 for(let x=0;x<MW;x++){let v=206+15*Math.sin(x/95+1)+7*Math.sin(x/41+.3)+6*(fbm(x/28,3.1,7,2)-.5);const d=Math.abs(x-STX);if(d<64){const k=clamp((d-18)/46,0,1);v=lerp(STY,v,k*k*(3-2*k))}ySA[x]=Math.round(v)}
 for(let y=380;y<550;y++)for(let x=470;x<770;x++){const dx=(x-PC[0])/108,dy=(y-PC[1])/56;if(dx*dx+dy*dy+.4*(fbm(x/22,y/22,5,2)-.5)<1)WAT[y*MW+x]=1}
 // distância até a margem
 const q=new Int32Array(MW*MH);let qh=0,qt=0;
 for(let y=1;y<MH-1;y++)for(let x=1;x<MW-1;x++){const i=y*MW+x;if(WAT[i]&&(!WAT[i-1]||!WAT[i+1]||!WAT[i-MW]||!WAT[i+MW])){WD[i]=1;q[qt++]=i}}
 while(qh<qt){const i=q[qh++];for(const j of[i-1,i+1,i-MW,i+MW])if(WAT[j]&&!WD[j]){WD[j]=Math.min(30,WD[i]+1);q[qt++]=j}}
 stampPath([[330,612],[342,540],[368,470],[388,400],[398,320],[400,262],[400,STY+16]],11);
 stampPath([[394,385],[450,392],[505,404],[530,410]],8);
 stampPath([[384,445],[320,440],[262,415],[226,396]],7.5);
 stampPath([[400,STY-14],[400,176],[401,150]],10);
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=y*MW+x,plat=y<ySA[x];let r,t;
  if(WAT[i]){let bank=0;for(let k=1;k<=5;k++)if(y-k>=0&&!WAT[(y-k)*MW+x]){bank=k;break}
   if(bank){r=RI.bank;t=bank<=2?2:bank<=4?1:0}else{r=RI.water;const d=WD[i];t=d<=2?3:d<=5?2:d<=11?1:0;if(vn(x/10,y/2.4,8)>.7)t++}}
  else{const pe=PE[i]+(vn(x/7,y/7,9)-.5)*3.2,pd=Math.hypot(x-PLZ[0],(y-PLZ[1])*1.15)-46+(vn(x/9,y/9,10)-.5)*5;
   if(plat&&pd<0){const[e,id]=cobble(x,y);r=RI.cob;t=e<1.1?0:2+(id<.25?-1:id>.72?1:0);if(pd>-3&&e>=1.1)t=1}
   else if(pe<0){r=RI.dirt;t=2+Math.round((fbm(x/12,y/12,4,2)-.5)*3+(BAY[(x&1)+(y&1)*2]-.375)*.5);if(pe>-1.6)t--;else if(pe<-6&&vn(x/3,y/3,12)>.74)t++}
   else{r=RI.grass;const g=fbm(x/70,y/70,1,2)*.5+fbm(x/15,y/15,2,2)*.38+vn(x/3,y/3,3)*.12+(plat?.04:0)+(BAY[(x&1)+(y&1)*2]-.375)*.05;t=Math.round(3.1+(g-.5)*7.5);if(pe<1.7)t--}
   if(!plat){const dy=y-ySA[x];if(dy<3)t-=2;else if(dy<8)t-=1}
   else{const dy=ySA[x]-1-y;if(dy===0)t=r===RI.grass?5:t+1;else if(dy<3)t++}}
  RID[i]=r;TN[i]=t}
 // margem molhada
 for(let y=1;y<MH-1;y++)for(let x=1;x<MW-1;x++){const i=y*MW+x;if(!WAT[i]&&(WAT[i+MW]||WAT[i-1]||WAT[i+1])){RID[i]=RI.bank;TN[i]=3}}
 const R=seeded(11);
 // tufos
 for(let n=0;n<7500;n++){const x=2+R()*(MW-4)|0,y=3+R()*(MH-5)|0,i=y*MW+x;if(RID[i]!==RI.grass)continue;const b=TN[i];
  const set=(xx,yy,dt)=>{const j=yy*MW+xx;if(RID[j]===RI.grass)TN[j]=clamp(b+dt,0,5)};set(x,y-2,2);set(x-1,y-1,1);set(x+1,y-1,1);set(x,y,-1)}
 // flores
 const FC=[RI.fw,RI.fy,RI.fp,RI.fb];
 for(let n=0;n<70;n++){const cx=R()*MW,cy=R()*MH,fc=FC[R()*4|0],k=3+R()*6|0;for(let j=0;j<k;j++){const x=cx+(R()-.5)*22|0,y=cy+(R()-.5)*14|0;if(x<2||y<3||x>MW-3||y>MH-3)continue;const i=y*MW+x;if(RID[i]!==RI.grass||RID[i+2*MW]!==RI.grass)continue;
  const p=(xx,yy,rid,t)=>{const q=yy*MW+xx;RID[q]=rid;TN[q]=t};p(x,y+2,RI.grass,1);p(x,y+1,RI.grass,2);p(x-1,y,fc,2);p(x+1,y,fc,2);p(x,y-1,fc,3);p(x,y+1,fc,1);p(x,y,fc===RI.fy?RI.fp:RI.fy,3)}}
 // pedrinhas
 for(let n=0;n<500;n++){const x=2+R()*(MW-4)|0,y=2+R()*(MH-4)|0,i=y*MW+x;if(RID[i]!==RI.dirt)continue;TN[i]=4;if(RID[i+1]===RI.dirt)TN[i+1]=3;if(RID[i+MW]===RI.dirt)TN[i+MW]=0}
 // vitórias-régias
 for(let n=0,k=0;n<6&&k<300;k++){const x=500+R()*230|0,y=420+R()*90|0,i=y*MW+x;if(!WAT[i]||WD[i]<6||RID[i]!==RI.water)continue;n++;const rx=4+R()*2|0,ry=3,na=R()*TAU;
  for(let dy=-ry;dy<=ry;dy++)for(let dx=-rx;dx<=rx;dx++){const e=(dx/(rx+.5))**2+(dy/(ry+.5))**2;if(e>1)continue;const a=Math.atan2(dy,dx);if(Math.abs(((a-na+Math.PI*3)%TAU)-Math.PI)<.35&&e>.1)continue;
   const j=(y+dy)*MW+x+dx;RID[j]=RI.lily;TN[j]=e>.7?(dy>0?0:1):dx+dy<0?3:2}
  if(n===2){for(const[dx,dy]of[[0,-1],[-1,-1],[1,-1],[0,-2]]){const j=(y+dy)*MW+x+dx;RID[j]=RI.fp;TN[j]=dy===-2?3:2}}}
}
function okSpot(x,y,minD,lvl){
 if(x<8||y<8||x>MW-8||y>MH-4)return false;const plat=inPlat(x,y);if(lvl===0&&plat||lvl===1&&!plat)return false;
 if(lvl===0&&y-ySA[x|0]<14)return false;if(lvl===1&&ySA[x|0]-y<10)return false;
 if(Math.abs(x-STX)<36&&Math.abs(y-STY)<44)return false;if(PE[(y|0)*MW+(x|0)]<7)return false;
 for(let dy=-10;dy<=10;dy+=5)for(let dx=-12;dx<=12;dx+=6){const j=(clamp(y+dy,0,MH-1)|0)*MW+(clamp(x+dx,0,MW-1)|0);if(WAT[j])return false}
 if(lvl===1&&Math.hypot(x-PLZ[0],(y-PLZ[1])*1.15)<64)return false;
 for(const o of OBJ)if(Math.hypot(o.x-x,o.y-y)<minD+(o.rad||0))return false;return true}
function bakeShadow(cx,cy,rx,ry){for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){if(x<0||y<0||x>=MW||y>=MH)continue;const e=((x-cx)/rx)**2+((y-cy)/ry)**2;if(e>1)continue;if(e>.8&&BAY[(x&1)+(y&1)*2]>.4)continue;const i=y*MW+x;if(RID[i]===RI.water)continue;TN[i]-=e<.45?2:1}}
function addObj(o){OBJ.push(o);if(o.sh)bakeShadow(o.x+o.sh[2],o.y+o.sh[3],o.sh[0],o.sh[1]);return o}
function placeObjects(){
 const R=seeded(23);
 // ruínas e cristal na praça
 for(const[deg,br]of[[200,0],[236,0],[304,0],[340,0],[160,1],[22,1]]){const a=deg*Math.PI/180;addObj({k:'pillar',x:PLZ[0]+Math.cos(a)*60,y:PLZ[1]+Math.sin(a)*44,z:1,spr:br?SPR.pillarB:SPR.pillar,ax:20,ay:46,r:7,rad:10,sh:[11,5,6,1]})}
 addObj({k:'arch',x:PLZ[0],y:PLZ[1]-50,z:1,spr:SPR.arch,ax:36,ay:50,r:0,rad:20,sh:[26,5,7,1],solids:[[-15,0,6],[15,0,6]]});
 addObj({k:'crystal',x:PLZ[0],y:PLZ[1],z:1,spr:SPR.plinth,ax:16,ay:18,r:10,rad:14,sh:[12,5,4,1]});
 const trees=(n,lvl,gen,minD)=>{for(let c=0,k=0;c<n&&k<900;k++){const[x,y]=gen();if(!okSpot(x,y,minD,lvl))continue;c++;const v=lvl===1?(R()<.45?2:R()<.3?3:R()<.5?0:1):(R()<.25?2:R()<.2?3:R()<.5?0:1);addObj({k:'tree',x,y,z:lvl,fr:SPR.tree[v],ax:36,ay:74,r:6,rad:16,sh:[21,8,10,2]})}};
 trees(15,1,()=>[20+R()*760,22+R()*175],30);
 trees(24,0,()=>{const s=R();return s<.3?[10+R()*60,250+R()*340]:s<.6?[R()*800,545+R()*55]:s<.85?[742+R()*55,240+R()*300]:[470+R()*300,250+R()*70]},28);
 for(let c=0,k=0;c<16&&k<600;k++){const lvl=R()<.35?1:0,x=R()*MW,y=lvl?20+R()*180:240+R()*350;if(!okSpot(x,y,18,lvl))continue;c++;addObj({k:'bush',x,y,z:lvl,spr:SPR.bush[R()*3|0],ax:18,ay:22,r:7,rad:8,sh:[10,4,3,1]})}
 for(let c=0,k=0;c<11&&k<600;k++){const lvl=R()<.4?1:0,x=R()*MW,y=lvl?20+R()*180:240+R()*350;if(!okSpot(x,y,18,lvl))continue;c++;addObj({k:'rock',x,y,z:lvl,spr:SPR.rock[R()*3|0],ax:18,ay:22,r:7,rad:8,sh:[10,4,3,1]})}
 addObj({k:'fence',x:340,y:292,z:0,spr:SPR.fence,ax:26,ay:24,r:0,rad:14,sh:[18,3,3,1],solids:[[-16,0,3],[0,0,3],[16,0,3]]});
 addObj({k:'sign',x:438,y:250,z:0,spr:SPR.sign,ax:12,ay:24,r:3,rad:6,sh:[6,2,2,1]});
 // grama alta
 const patch=(cx,cy,Rr,lvl)=>{for(let y=cy-Rr;y<=cy+Rr;y+=6)for(let x=cx-Rr;x<=cx+Rr;x+=7){const jx=x+(hash2(x,y,90)-.5)*5,jy=y+(hash2(x,y,91)-.5)*4;
  if(Math.hypot(jx-cx,(jy-cy)*1.25)/Rr+(vn(jx/14,jy/14,92)-.5)*.5>1)continue;if(inPlat(jx,jy)!==(lvl===1))continue;if(lvl===0&&jy-ySA[jx|0]<6||lvl===1&&ySA[jx|0]-jy<5)continue;
  if(PE[(jy|0)*MW+(jx|0)]<2||WAT[(jy|0)*MW+(jx|0)]||inStairs(jx,jy))continue;if(OBJ.some(o=>Math.hypot(o.x-jx,o.y-jy)<(o.r||4)+6))continue;GR.push({x:jx,y:jy,z:lvl,ty:hash2(x,y,93)<.14?1:0,lean:0,cut:0})}};
 patch(150,390,72,0);patch(240,560,38,0);patch(690,330,40,0);patch(530,565,32,0);patch(215,118,48,1);patch(612,125,44,1);
 for(let a=0;a<TAU;a+=.2){let x=PC[0],y=PC[1];for(let k=0;k<160;k++){x+=Math.cos(a);y+=Math.sin(a)*.55;if(!WAT[(y|0)*MW+(x|0)])break}x+=Math.cos(a)*3;y+=Math.sin(a)*2;
  if(hash2(a*100|0,1,94)<.6&&!WAT[(y|0)*MW+(x|0)]&&PE[(y|0)*MW+(x|0)]>2)GR.push({x,y,z:0,ty:2,lean:0,cut:0})}
}
function stairPix(x,sy){const top=STY-12-CH,rel=sy-top,i=Math.floor(rel/6),r=rel%6,ax=Math.abs(x-STX);
 if(ax>=12)return RG.stone[ax===13?0:(r===0?0:1)];let t=r<2?3:r===2?2:r<5?1:0;if(r<2&&x-STX<=-9)t=4;if(hash2(x>>1,i,80)<.08&&r<2)t--;return RG.stone[clamp(t,0,4)]}
function facePix(x,k){const lip=2+Math.floor(vn(x/3.2,0,20)*3.6);
 if(k<lip)return RG.grass[k===0?3:k===lip-1?0:1];
 const vh=vn(x/2.2,1,21);if(vh>.8&&k<lip+Math.floor((vh-.8)*70))return RG.grass[(k+x)%3===0?3:1];
 let t=3;const s=fbm(x/15,k/3.4,22,2);if(s>.6)t=4;else if(s<.4)t=2;
 const led=(k+Math.floor(vn(x/9,4,23)*5))%7;if(led===0)t=4;else if(led===1)t=Math.min(t,2);
 const cx=Math.round((vn(k/3,x>>3,24)-.5)*2);if(vn((x+cx)/2.3,0,25)>.86&&k>lip+1)t=1;
 if(k===lip)t=1;else if(k===lip+1)t--;if(k>=CH-5)t--;if(k>=CH-2)t--;return RG.rock[clamp(t,0,5)]}
function colorize(){
 const col=i=>{const r=RG[RL[RID[i]]];return r[clamp(TN[i],0,r.length-1)]};
 groundC=mk(MW,MH);platC=mk(MW,MH);wmaskC=mk(MW,MH);
 const gI=new ImageData(MW,MH),pI=new ImageData(MW,MH),wI=new ImageData(MW,MH),G=gI.data,Pd=pI.data,Wd=wI.data;
 const put=(A,i,c)=>{A[i*4]=c[0];A[i*4+1]=c[1];A[i*4+2]=c[2];A[i*4+3]=255};
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=y*MW+x;
  if(y>=ySA[x]){if(Math.abs(x-STX)<=13&&y<=STY+14)put(G,i,stairPix(x,y));else put(G,i,col(i))}
  if(RID[i]===RI.water)Wd[i*4+3]=255}
 for(let x=0;x<MW;x++){const e=ySA[x];
  for(let y=CH;y<e;y++)put(Pd,(y-CH)*MW+x,col(y*MW+x));
  for(let k=0;k<CH;k++)put(Pd,(e-CH+k)*MW+x,facePix(x,k));
  if(Math.abs(x-STX)<=13)for(let sy=STY-12-CH;sy<STY;sy++)put(Pd,sy*MW+x,stairPix(x,sy))}
 groundC.getContext('2d').putImageData(gI,0,0);platC.getContext('2d').putImageData(pI,0,0);wmaskC.getContext('2d').putImageData(wI,0,0);
 // água animada (8 quadros em loop)
 let x0=1e9,y0=1e9,x1=0,y1=0;for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)if(WAT[y*MW+x]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 pondBox=[x0,y0,x1-x0+1,y1-y0+1];
 for(let f=0;f<8;f++){const ph=f/8*TAU,c=mk(pondBox[2],pondBox[3]),img=new ImageData(pondBox[2],pondBox[3]),D=img.data;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*MW+x;if(RID[i]!==RI.water)continue;const j=((y-y0)*pondBox[2]+(x-x0))*4;
   if(WD[i]===1){if(Math.sin(x*.45+y*.3+ph)>.25){D[j]=232;D[j+1]=248;D[j+2]=255;D[j+3]=230}continue}
   const v=Math.sin(x*.3+y*.85+ph)+.6*Math.sin(x*.13-y*.5+2*ph)+(vn(x/5,y/3,40)-.5)*1.6;
   if(v>1.3){const c2=RG.water[4];D[j]=c2[0];D[j+1]=c2[1];D[j+2]=c2[2];D[j+3]=v>1.5?255:150}}
  c.getContext('2d').putImageData(img,0,0);waterFr.push(c)}
}
