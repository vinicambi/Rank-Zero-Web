'use strict';
/* Rank Zero: personagens em camadas, pixel art 2D com contorno escuro.
   Um esqueleto 3D simples dá a posição de cada junta. Cada peça (perna, tronco,
   braço, cabeça, cabelo, chapéu, arma) vira uma camada 2D com contorno próprio.
   A ordem das camadas sai da profundidade, então muda sozinha com a direção. */
const DW=64,DH=64,DOX=32,DOY=56,DK=.3,INK=[26,16,36];
const HANIM={idle:4,run:6,a1:3,a2:3,a3:3,dash:1,charge:2,hurt:1},HCW=DW,HCH=DH,HOX=DOX,HOY=DOY;
const mixC=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
const MATS=[],MATC={};
function mat(hex,step=.1){const k=hex+step;if(MATC[k])return MATC[k];const r=ramp(hex,5,2,step),m={id:MATS.length,r,o:mixC(r[0],INK,.62)};MATS.push(m);return MATC[k]=m}

/* ---------- camadas ---------- */
function part(z,w=DW,h=DH,sw=1){return{z,w,h,sw,m:new Int16Array(w*h).fill(-1),t:new Int8Array(w*h).fill(-1)}}
function put(P,x,y,m,t=-1){x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=P.w||y>=P.h)return;const i=y*P.w+x;P.m[i]=m.id;P.t[i]=t}
function area(P,x0,y0,x1,y1,f,m,t=-1){x0=Math.max(0,Math.floor(x0));y0=Math.max(0,Math.floor(y0));x1=Math.min(P.w-1,Math.ceil(x1));y1=Math.min(P.h-1,Math.ceil(y1));
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(f(x+.5,y+.5)){const i=y*P.w+x;P.m[i]=m.id;P.t[i]=t}}
function dseg(px,py,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;let t=l?((px-a[0])*dx+(py-a[1])*dy)/l:0;t=t<0?0:t>1?1:t;return Math.hypot(px-a[0]-dx*t,py-a[1]-dy*t)}
function seg(P,a,b,r,m,t){area(P,Math.min(a[0],b[0])-r,Math.min(a[1],b[1])-r,Math.max(a[0],b[0])+r,Math.max(a[1],b[1])+r,(x,y)=>dseg(x,y,a,b)<=r,m,t)}
function ell(P,c,rx,ry,m,t,p=2){area(P,c[0]-rx,c[1]-ry,c[0]+rx,c[1]+ry,(x,y)=>Math.abs((x-c[0])/rx)**p+Math.abs((y-c[1])/ry)**p<=1,m,t)}
function pip(x,y,pts){let c=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const a=pts[i],b=pts[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function poly(P,pts,m,t){const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);area(P,Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys),(x,y)=>pip(x,y,pts),m,t)}
function recolor(P,f,m,t=-1){for(let y=0;y<P.h;y++)for(let x=0;x<P.w;x++){const i=y*P.w+x;if(P.m[i]>=0&&f(x,y)){P.m[i]=m.id;P.t[i]=t}}}
function hull(pts){pts=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];
 for(const p of pts){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}
 for(let i=pts.length-1;i>=0;i--){const p=pts[i];while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}
 up.pop();lo.pop();return lo.concat(up)}
/* junta as camadas: primeiro o contorno escuro de cada peça (que vira linha interna
   quando passa por cima de outra), depois o preenchimento com luz vinda de cima à esquerda */
function compose(parts,w=DW,h=DH){
 const img=new ImageData(w,h),D=img.data,set=(i,c)=>{D[i*4]=c[0];D[i*4+1]=c[1];D[i*4+2]=c[2];D[i*4+3]=255};
 parts.sort((a,b)=>a.z-b.z);
 for(const P of parts){const M=P.m,has=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&M[y*w+x]>=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(M[i]>=0)continue;
   const j=has(x,y+1)?i+w:has(x,y-1)?i-w:has(x-1,y)?i-1:has(x+1,y)?i+1:-1;if(j>=0)set(i,P.soft&&D[i*4+3]?MATS[M[j]].r[0]:MATS[M[j]].o)}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(M[i]<0)continue;let t=P.t[i];
   if(t<0){const sh=!has(x+1,y)||!has(x,y+1)||(P.sw>1&&!has(x+2,y)),li=!has(x-1,y)||!has(x,y-1);t=sh?1:li?3:2}
   set(i,MATS[M[i]].r[t])}}
 const c=mk(w,h);c.getContext('2d').putImageData(img,0,0);return c}
function flipC(c){const o=mk(c.width,c.height),x=o.getContext('2d');x.translate(c.width,0);x.scale(-1,1);x.drawImage(c,0,0);return o}

/* ---------- esqueleto ---------- */
/* v: 0 = frente (sul), 1 = costas (norte), 2 = lado (leste). x = direita do personagem, y = cima, z = frente */
function PJ(p,v){const[x,y,z]=p;return v===0?[DOX-x,DOY-y+z*DK,z]:v===1?[DOX+x,DOY-y-z*DK,-z]:[DOX+z,DOY-y+x*DK,x]}
function ik(A,B,l1,l2,H){let u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],d=Math.hypot(...u)||1e-3;u=u.map(v=>v/d);const dm=l1+l2-.05;if(d>dm){d=dm;B=[A[0]+u[0]*d,A[1]+u[1]*d,A[2]+u[2]*d]}
 const a=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-a*a)),k=H[0]*u[0]+H[1]*u[1]+H[2]*u[2];let p=[H[0]-u[0]*k,H[1]-u[1]*k,H[2]-u[2]*k];const pl=Math.hypot(...p)||1;p=p.map(v=>v/pl);
 return[[A[0]+u[0]*a+p[0]*h,A[1]+u[1]*a+p[1]*h,A[2]+u[2]*a+p[2]*h],B]}

/* poses: mãos e pés em 3D; cotovelos e joelhos saem da cinemática inversa */
function pose(an,f,kind){
 const o={hipY:0,bob:0,lean:0,tail:0,RH:[5.3,12.6,.8],LH:[-5.3,12.6,.8],RF:[2,1.5,0],LF:[-2,1.5,0],w:[.3,-.8,.5],lw:null,pull:0};
 if(kind==='dagger')o.lw=[-.3,-.8,.5];
 if(kind==='bow'){o.w=null;o.lw=[-.12,.96,.25]}
 if(kind==='staff'){o.RH=[6,13.6,2.2];o.w=[.14,.95,.36]}
 const step=()=>{o.RF=[2,1.5,2.6];o.LF=[-2,1.5,-2.2]};
 if(an==='idle'){o.bob=f>=2?-1:0;o.tail=f>=2?.4:0}
 else if(an==='run'){const p=f/6*TAU,s=Math.sin(p),c=Math.cos(p);
  o.RF=[2,1.5+Math.max(0,s)*2.6,c*3.6];o.LF=[-2,1.5+Math.max(0,-s)*2.6,-c*3.6];o.bob=f%3===0?-1:0;o.lean=1.4;o.tail=-.5-.5*Math.abs(c);
  o.RH=[5.1,13.2,-c*3.2];o.LH=[-5.1,13.2,c*3.2];
  if(kind==='sword')o.w=[.25,-.45,-.86];
  if(kind==='staff'){o.RH=[5.8,13.8,2.2-c];o.w=[.14,.95,.3]}
  if(kind==='bow'){o.LH=[-5.1,13.4,1.2+c];o.lw=[-.12,.96,.1]}}
 else if(an==='dash'){o.lean=3;o.hipY=-.5;o.RF=[2,3.4,-4.6];o.LF=[-2,1.5,3];o.RH=[5,15,-4];o.LH=[-5,15,-4];o.tail=-1.4;
  if(o.w)o.w=kind==='staff'?[.1,.5,-.86]:[.2,-.3,-.93];if(o.lw)o.lw=kind==='bow'?[-.2,.9,-.4]:[-.2,-.3,-.93]}
 else if(an==='charge'){o.hipY=-1;o.bob=-1+(f?-.0:0);o.lean=1;o.tail=f?-.3:-.6;o.RF=[2.6,1.5,1.5];o.LF=[-2.6,1.5,-1.5];
  if(kind==='staff'){o.RH=[3.5,22.5,1.5];o.w=[0,1,.1];o.LH=[-4,16.5,3.5]}
  else if(kind==='bow'){o.LH=[-4,18,6.5];o.RH=[-1,18.5,2.6];o.lw=[0,.98,.2];o.pull=1}
  else{o.RH=[5,12,-3];o.w=[.3,-.15,-.94];o.LH=kind==='dagger'?[-5,12,-3]:[-4,14.5,3.5];if(o.lw)o.lw=[-.3,-.15,-.94]}}
 else if(an==='hurt'){o.lean=-2;o.RH=[6.5,15.5,-1.5];o.LH=[-6.5,15.5,-1.5];o.tail=.8;if(o.w)o.w=[.6,.5,-.62];if(o.lw&&kind==='dagger')o.lw=[-.6,.5,-.62]}
 else{const c=+an[1];
  if(kind==='bow'){
   if(f===0){o.LH=[-4,18.5,6.8];o.RH=[-1,19,2.4];o.lw=[0,.98,.2];o.pull=1;o.lean=c===3?-.8:0}
   else if(f===1){o.LH=[-4,18.5,6.8];o.RH=[2.5,19.2,-1.5];o.lw=[0,.98,.2];o.lean=.6}
   else{o.LH=[-2.5,16,5.5];o.RH=[4.5,15.5,0];o.lw=[-.1,.97,.25]}
   if(c===3)step()}
  else if(kind==='staff'){
   if(c===3){if(f===0){o.RH=[2,25.5,0];o.LH=[-1,24.5,0];o.w=[0,1,-.1]}else{o.RH=[1.5,15,7];o.LH=[-1,15.5,6.2];o.w=[0,.3,.95];o.lean=2.4;o.hipY=-1;step()}}
   else if(f===0){o.RH=[4.5,20,1];o.w=[.1,.85,-.5];o.LH=[-4,15,3]}
   else if(f===1){o.RH=[3,17,7];o.w=[0,.45,.9];o.LH=[-4,16,4];o.lean=1.6;step()}
   else{o.RH=[4,15,5];o.w=[0,.75,.66];o.lean=1;step()}}
  else{ /* espada e adagas */
   const T={1:[[[6,18,-1.5],[.35,.7,-.6],.5],[[-1,14.5,6],[-.85,0,.52],2],[[-4.5,13,3.5],[-.6,-.45,-.65],1.5]],
            2:[[[-3,14,4],[-.85,.2,.45],1],[[6,14.5,5.5],[.9,.05,.42],2],[[7,13,.5],[.5,-.45,-.74],1.5]],
            3:[[[1.5,27,-1],[0,.55,-.84],-.5],[[1,14,7.5],[0,-.42,.91],3],[[1,10.5,6.5],[0,-.95,.3],3]]}[c][f];
   o.RH=T[0];o.w=T[1];o.lean=T[2];if(f)step();
   if(c===3){o.LH=[T[0][0]-2.5,T[0][1]-.5,T[0][2]-.5];if(f){o.hipY=f===1?-1:-1.5;o.RF=[2,1.5,3.5];o.LF=[-2,1.5,-3]}}
   else o.LH=kind==='dagger'?(f===1?[-4,15,4.5]:[-5,14,2.5]):[-4.5,14,f?3:1.5];
   if(kind==='dagger'){o.lw=c===3?[-o.w[0],o.w[1],o.w[2]]:[-.25,-.15,.95];if(c===3)o.LH=[-o.RH[0],o.RH[1],o.RH[2]]}}}
 return o}

/* ---------- classes (aparência original de Rank Zero) ---------- */
const CLASSES={
 espadachim:{nome:'Espadachim',kind:'sword',hair:'curto',hairC:'#4a332c',eye:'#9a86e0',top:'#3d3739',trim:'#d9a84a',skirt:'curta',skirtC:'#3d3739',flaps:'#a8302f',pants:'#2b2729',boots:'#6a4532',glove:'#6a4532',hat:null,scarf:'#b8302f',backSword:1,strap:'#5b3a29'},
 arqueira:{nome:'Arqueira',kind:'bow',hair:'rabo',hairC:'#f0c75e',eye:'#2fb36a',top:'#4f9a4a',trim:'#8a5a34',skirt:'curta',pants:'#9a7650',boots:'#4a3326',hat:'capuz',hatC:'#3e7a44',quiver:1},
 mago:{nome:'Mago',kind:'staff',hair:'longo',hairC:'#dcdff2',eye:'#b07aff',top:'#6b4bc4',trim:'#f0c24e',skirt:'longa',pants:'#3b2f63',boots:'#3b2f63',hat:'chapeu',hatC:'#5839ad'},
 assassino:{nome:'Assassino',kind:'dagger',hair:'curto',hairC:'#3b3352',eye:'#ffcf4a',top:'#2f3a5c',trim:'#d23c44',skirt:'curta',pants:'#262c42',boots:'#1d2030',hat:'capuz',hatC:'#252e4b',mask:'#d23c44',glove:'#1d2030'}};
const SKIN='#f4c39c';
const BASE_DOLL={nome:'Corpo base',kind:'none',noWeapon:1,noBelt:1,hair:'nenhum',hairC:SKIN,eye:'#6b5bd6',top:SKIN,trim:SKIN,pants:SKIN,boots:SKIN,skirt:null,hat:null};

/* cabelo, chapéu e máscara: máscaras em pixels relativos ao centro da cabeça */
function headMask(dx,dy,v){return v===2?((dx-.3)/5.3)**2+(dy/5.25)**2<=1.15:(dx/5.6)**2+(dy/5.25)**2<=1.15}
function hairFront(st,v,dx,dy){
 const cap=v===2?((dx+.8)/6.2)**2+((dy+.8)/6.1)**2<=1:(dx/6.3)**2+((dy+.8)/6.2)**2<=1;if(!cap)return false;
 if(v===1)return dy<=2||(dy===3&&(dx&1)===0);
 if(v===0){if(dy<=-2)return true;if(dy===-1)return((dx+30)%3)!==0||st==='longo';return Math.abs(dx)>=4&&dy<=(st==='curto'?2:4)}
 if(dy<=-2)return true;if(dx<=-1)return dy<=(st==='curto'?2:3);if(dx<=0)return dy<=0;return dy===-1&&dx<=2}
const SPIKES={0:[[[-5,-4],[-7,-7.5],[-2.5,-5.5]],[[-3,-5],[-1.5,-9],[.5,-5.5]],[[0,-5.5],[2.5,-8.5],[3.5,-5]],[[3,-5],[6.5,-6.5],[5.5,-2.5]]],
 2:[[[-6,-2],[-9.5,-4],[-5.5,-5]],[[-4,-5],[-5.5,-9],[-1,-5.5]],[[-1,-5.5],[1.5,-8.5],[2.5,-5]],[[2,-5],[5.5,-6],[4.5,-3]]]};
function drawHair(C,v,hc,tail,zf,zb,parts){
 if(C.hair==='nenhum')return;
 const m=mat(C.hairC,.11),F=part(zf),st=C.hair;
 area(F,hc[0]-10,hc[1]-10,hc[0]+10,hc[1]+10,(x,y)=>hairFront(st,v,Math.floor(x-hc[0]),Math.floor(y-hc[1])),m);
 if(st==='curto'&&C.hat!=='capuz'){const sp=SPIKES[v===1?0:v];for(const t of sp)poly(F,t.map(p=>[hc[0]+(v===1?-p[0]:p[0]),hc[1]+p[1]]),m)}
 if(st==='rabo'&&!C.hat)ell(F,[hc[0]+(v===2?-1:0),hc[1]-6.2],2.2,1.6,m);
 parts.push(F);
 if(st==='longo'){const B=v===1?F:part(zb),sw=tail*.8;
  if(v===2)poly(B,[[hc[0]-1,hc[1]-3],[hc[0]-6.5,hc[1]-3],[hc[0]-7+sw,hc[1]+9],[hc[0]-4+sw,hc[1]+10],[hc[0]-1,hc[1]+4]],m);
  else area(B,hc[0]-7,hc[1]-3,hc[0]+7,hc[1]+11,(x,y)=>{const dx=Math.floor(x-hc[0]),dy=Math.floor(y-hc[1]);return dy>=-3&&Math.abs(dx)<=6-(dy>7?(dy-7)*1.6:0)&&dy<=10-((dx+20)%3===0?1:0)},m);
  if(B!==F)parts.push(B)}
 if(st==='rabo'){const sw=tail*1.2;
  if(v===2){const B=part(zb);poly(B,[[hc[0]-5,hc[1]-4],[hc[0]-8.5,hc[1]-2],[hc[0]-9.5+sw,hc[1]+4],[hc[0]-8+sw,hc[1]+9],[hc[0]-6.8+sw*.5,hc[1]+4],[hc[0]-5,hc[1]]],m);put(B,hc[0]-6.5,hc[1]-2,mat(C.trim),2);parts.push(B)}
  else if(v===1){poly(F,[[hc[0]-1.6,hc[1]+1],[hc[0]+1.6,hc[1]+1],[hc[0]+1.2+sw*.4,hc[1]+9],[hc[0]+sw*.5,hc[1]+10.5],[hc[0]-1.2+sw*.4,hc[1]+9]],m);area(F,hc[0]-1.5,hc[1]+1,hc[0]+1.5,hc[1]+1.9,()=>true,mat(C.trim),2)}}}
function drawHat(C,v,hc,tail,z,parts){
 if(!C.hat)return;const m=mat(C.hatC,.11),P=part(z),L=(dx,dy)=>[hc[0]+dx,hc[1]+dy];
 if(C.hat==='capuz'){
  if(v===0)area(P,hc[0]-8,hc[1]-8,hc[0]+8,hc[1]+7,(x,y)=>{const dx=x-hc[0],dy=y-hc[1],out=(dx/7.1)**2+((dy+.5)/6.9)**2<=1||(dy>=1&&dy<=6.5&&Math.abs(dx)<=7-(dy-1)*.3),hole=(dx/4.9)**2+((dy-1.4)/4.7)**2<=1;return out&&!hole},m);
  else if(v===1){ell(P,L(0,-.5),7.1,6.9,m);poly(P,[L(-3.5,4),L(3.5,4),L(tail*.6,9.5)],m);area(P,hc[0]-7,hc[1],hc[0]+7,hc[1]+6.5,(x,y)=>Math.abs(x-hc[0])<=7-(y-hc[1]-1)*.3,m)}
  else{area(P,hc[0]-9,hc[1]-8,hc[0]+8,hc[1]+7,(x,y)=>{const dx=x-hc[0],dy=y-hc[1],out=((dx+.9)/6.9)**2+((dy+.5)/6.9)**2<=1||(dy>=1&&dy<=6.5&&dx>=-6.5&&dx<=2.5),hole=((dx-3.2)/4.3)**2+((dy-1.3)/4.7)**2<=1;return out&&!hole},m);
   poly(P,[L(-5.5,0),L(-10+tail*.8,5.5),L(-5,5)],m)}}
 else{ /* chapéu de mago, com a ponta caída */
  const s=v===1?-1:1;
  if(v===2){poly(P,[L(-4.6,-4.6),L(4.2,-4.6),L(1,-11),L(-5+tail*.4,-15.5),L(-2.6,-10.5)],m);ell(P,L(-.4,-4),8.4,2.2,m)}
  else{poly(P,[L(-4.8,-4.6),L(4.8,-4.6),L(2.2*s,-11),L(5.5*s+tail*.4,-15.5),L(-.2*s,-11.5)],m);ell(P,L(0,-4),8.7,2.3,m)}
  const g=mat(C.trim,.1);recolor(P,(x,y)=>Math.floor(y-hc[1])===-7,g)}
 parts.push(P)}

/* ---------- arma ---------- */
function drawWeapon(kind,H,w,v,z,parts,pull,RH){
 {const l=Math.hypot(...w)||1;w=w.map(q=>q/l)}
 const P=part(z),p=q=>PJ(q,v),A=(k)=>[H[0]+w[0]*k,H[1]+w[1]*k,H[2]+w[2]*k];
 const steel=mat('#d3dbea',.09),gold=mat('#e9b949'),wood=mat('#7b4f30'),grip=mat('#5a3624');
 if(kind==='sword'||kind==='dagger'){const L=kind==='sword'?14:7.5,s0=p(A(-2.2)),s1=p(A(1)),g=p(A(1.6)),b0=p(A(2)),b1=p(A(L-2)),tip=p(A(L));
  seg(P,s0,s1,.75,grip);ell(P,p(A(-2.6)),1.1,1.1,gold);
  let dx=b1[0]-b0[0],dy=b1[1]-b0[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const gw=kind==='sword'?2.6:1.8;
  seg(P,[g[0]-dy*gw,g[1]+dx*gw],[g[0]+dy*gw,g[1]-dx*gw],.75,gold);
  seg(P,b0,b1,kind==='sword'?1.05:.8,steel);seg(P,b1,tip,.6,steel)}
 else if(kind==='staff'){const a=p(A(-9)),b=p(A(17));seg(P,a,b,.8,wood);ell(P,p(A(16)),1.6,1.2,gold);
  const O=part(z+.05),oc=p(A(19.2));ell(O,oc,2.4,2.4,mat('#62e3ff',.13));put(O,oc[0]-1,oc[1]-1,mat('#62e3ff',.13),4);parts.push(O)}
 else if(kind==='bow'){const f=[0,0,1],pts=[];for(let i=-4;i<=4;i++){const t=i/4;pts.push(p([H[0]+w[0]*7.2*t+f[0]*2.4*(1-t*t),H[1]+w[1]*7.2*t,H[2]+w[2]*7.2*t+f[2]*2.4*(1-t*t)]))}
  const str=mat('#f1e9d6',.06);
  if(pull){const r=p(RH);seg(P,pts[0],r,.45,str);seg(P,pts[8],r,.45,str);const ar=mat('#c8ced9');seg(P,r,pts[4],.5,ar)}else seg(P,pts[0],pts[8],.45,str);
  for(let i=0;i<8;i++)seg(P,pts[i],pts[i+1],.85,wood);ell(P,pts[4],1,1.2,grip)}
 parts.push(P)}

/* ---------- um quadro ---------- */
function buildFrame(C,an,f,v,raw){
 const o=pose(an,f,C.kind),parts=[],sk=mat(SKIN,.09),top=mat(C.top,.11),tr=mat(C.trim,.1),pa=mat(C.pants,.1),bo=mat(C.boots,.1);
 const hip=[0,12+o.hipY,0],ch=[0,20+o.bob,o.lean*.6],hd=[0,26.5+o.bob,o.lean],up=q=>[q[0],q[1]+o.bob,q[2]];
 const RH=up(o.RH),LH=up(o.LH);
 /* pernas */
 for(const s of[1,-1]){const H=[s*2,hip[1]-.5,0],F=s>0?o.RF:o.LF,[K,F2]=ik(H,F,5.4,5.3,[0,0,1]),h=PJ(H,v),k=PJ(K,v),a=PJ(F2,v);
  const P=part((h[2]+k[2]+a[2])/3-1.2);seg(P,h,k,1.35,pa);seg(P,k,a,1.25,pa);
  seg(P,PJ([F2[0],F2[1]+2.4,F2[2]-.2],v),PJ([F2[0],F2[1]-.2,F2[2]+1.3],v),1.3,bo);parts.push(P)}
 const marks=[parts.length];
 /* tronco */
 {const P=part(0,DW,DH,2),pts=[];for(const sx of[-1,1])for(const sz of[-1,1]){pts.push(PJ([ch[0]+sx*4.1,ch[1],ch[2]+sz*2.1],v),PJ([sx*3.5,hip[1],sz*1.9],v))}
  seg(P,PJ(ch,v),PJ([hd[0],hd[1]-4,hd[2]],v),1,sk);poly(P,hull(pts),top);
  const ys=pts.map(q=>q[1]),tTop=Math.min(...ys),cx=PJ(ch,v)[0],by=Math.floor(PJ(hip,v)[1])-1;
  const belt=C.kind==='dagger'?tr:mat(C.kind==='bow'?'#8a5a34':'#4a2f22',.1);
  if(!C.noBelt)recolor(P,(x,y)=>y>=by-1&&y<=by,belt);
  if(C.strap&&v!==2){const sg=v===0?1:-1,st=mat(C.strap,.1);recolor(P,(x,y)=>y<by-1&&y>tTop&&Math.abs(sg*(x+.5-cx)+(y-tTop)*.85-3.2)<.9,st);
   if(v===0){const yy=Math.floor(tTop+3.4);put(P,cx+sg*.3-.5,yy,tr,3);put(P,cx+sg*.3+.5,yy,tr,2)}}
  if(v===0){if(C.shirt)recolor(P,(x,y)=>y<tTop+4&&Math.abs(x+.5-cx)<1.7-(y-tTop)*.3,mat(C.shirt,.07));
   if(C.kind==='staff')recolor(P,(x,y)=>Math.abs(x+.5-cx)<1,tr);
   if(C.kind==='bow')recolor(P,(x,y)=>y<by-1&&Math.abs((x+.5-cx)+(y-tTop)*.85-3.2)<.9,mat('#8a5a34'))}
  if(v===1&&C.kind==='bow')recolor(P,(x,y)=>y<by-1&&Math.abs((x+.5-cx)-(y-tTop)*.85+3.2)<.9,mat('#8a5a34'));
  if(v===0&&C.kind==='sword')put(P,cx-.5,by,tr,3);
  parts.push(P)}
 marks.push(parts.length);
 /* saia / casaco / manto */
 if(C.skirt){const lg=C.skirt==='longa',hy=lg?2.6:8,R=lg?5.6:4.5,Rz=lg?3.2:2.7,pts=[];
  for(const sx of[-1,1])for(const sz of[-1,1])pts.push(PJ([sx*3.6,hip[1]+.5,sz*2],v),PJ([sx*R,hy,sz*Rz+(lg?0:-.4)],v));
  const P=part(2.6,DW,DH,2),hu=hull(pts);poly(P,hu,C.skirtC?mat(C.skirtC,.1):top);const yb=Math.max(...hu.map(q=>q[1]));
  if(!C.skirtC)recolor(P,(x,y)=>y>=Math.floor(yb)-1,tr);
  if(C.flaps){const cx=PJ(hip,v)[0],fm=mat(C.flaps,.1);recolor(P,(x,y)=>v===2?x+.5<cx:Math.abs(x+.5-cx)>=1.6,fm);if(v!==2)recolor(P,(x,y)=>Math.abs(x+.5-cx)<1.6&&y>=Math.floor(yb)-1,pa)}
  if(v===0&&C.kind==='sword'){const cx=PJ(hip,v)[0];recolor(P,(x,y)=>Math.abs(x+.5-cx)<1,pa,1)}
  if(v===0&&C.kind==='staff'){const cx=PJ(hip,v)[0];recolor(P,(x,y)=>Math.abs(x+.5-cx)<1,tr)}
  parts.push(P)}
 /* aljava nas costas */
 if(C.quiver){const P=part(PJ([0,0,-3.2],v)[2]),a=PJ([ch[0]+2.5,ch[1]+3,ch[2]-3],v),b=PJ([ch[0]-2.5,ch[1]-6,ch[2]-3],v);seg(P,a,b,1.4,mat('#7a4a2c'));
  for(const k of[-1,0,1])put(P,a[0]+k,a[1]-2,mat('#f2f2f2'),k?2:3);parts.push(P)}
 /* bainha nas costas, na diagonal; a espada fica nela quando não está atacando */
 const sheathed=C.backSword&&(an==='idle'||an==='run'||an==='hurt');
 if(C.backSword){const a3=[ch[0]+4.6,ch[1]+2.6,ch[2]-2.6],b3=[ch[0]-3.8,hip[1]-2,-2.6],P=part(PJ([0,ch[1],ch[2]-2.6],v)[2]),a=PJ(a3,v),b=PJ(b3,v);
  seg(P,a,b,1.1,mat('#4a2e24',.1));seg(P,PJ([b3[0]+.6,b3[1]+1,b3[2]],v),b,1.15,mat('#c9a04a',.1));
  if(sheathed){const g=PJ([a3[0]+.6,a3[1]+1,a3[2]],v),h0=PJ([a3[0]+1.6,a3[1]+3.4,a3[2]],v);let dx=h0[0]-g[0],dy=h0[1]-g[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
   seg(P,[g[0]-dy*2.2,g[1]+dx*2.2],[g[0]+dy*2.2,g[1]-dx*2.2],.7,mat('#e9b949'));seg(P,g,h0,.75,mat('#7a3b2a'));ell(P,PJ([a3[0]+2,a3[1]+4.3,a3[2]],v),1.1,1.1,mat('#e9b949'))}
  parts.push(P)}
 /* cachecol: gola em volta do pescoço e uma ponta que voa para trás */
 if(C.scarf){const m=mat(C.scarf,.1),P=part(v===1?PJ(hd,v)[2]+.55:PJ(hd,v)[2]+.1,DW,DH,2),nk=PJ([hd[0],ch[1]+.4,ch[2]],v);
  if(v===2)ell(P,[nk[0]+.3,nk[1]+.3],3,1.6,m);else{ell(P,[nk[0],nk[1]+.4],4.8,1.6,m);poly(P,[[nk[0]-3.5,nk[1]+1],[nk[0]+3.5,nk[1]+1],[nk[0]+1,nk[1]+3.2],[nk[0]-1,nk[1]+3.2]],m)}
  recolor(P,(x,y)=>y===Math.floor(nk[1]),m,1);parts.push(P);
  const T=part(v===0?-1:v===1?3:-.4),sw=o.tail*1.4;
  if(v===2)poly(T,[[nk[0]-2,nk[1]-.5],[nk[0]-6+sw,nk[1]+2-sw*.5],[nk[0]-5.5+sw,nk[1]+5.5-sw*.3],[nk[0]-1.5,nk[1]+2]],m);
  else{const sx=v===0?-1:1;poly(T,[[nk[0]+sx*.5,nk[1]+1],[nk[0]+sx*3,nk[1]+1],[nk[0]+sx*(3.4+sw*.4),nk[1]+8],[nk[0]+sx*(1.2+sw*.4),nk[1]+8.6]],m)}
  parts.push(T)}
 marks.push(parts.length);
 /* braços */
 const bias=v===0?.5:v===1?-.3:0;
 for(const s of[1,-1]){const Sh=[ch[0]+s*4.4,ch[1]-.8,ch[2]],Hn=s>0?RH:LH,[E,H2]=ik(Sh,Hn,4,3.9,[s*.35,-.1,-1]),a=PJ(Sh,v),e=PJ(E,v),h=PJ(H2,v);
  const P=part((a[2]+e[2]+h[2])/3+bias),gl=C.glove?mat(C.glove,.1):sk;seg(P,a,e,1.05,top);seg(P,e,h,1,C.glove?gl:top);ell(P,h,1.25,1.25,gl);
  if(C.pauldron&&s>0){ell(P,[a[0],a[1]-.6],2,1.5,mat('#a9b4c8',.1))}
  parts.push(P);
  /* arma na mão */
  const W=C.noWeapon||(s>0&&sheathed)?null:s>0?o.w:o.lw;if(W){const hd2=PJ(H2,v)[2],tip=PJ([H2[0]+W[0]*8,H2[1]+W[1]*8,H2[2]+W[2]*8],v)[2];drawWeapon(C.kind,H2,W,v,(hd2+tip)/2+bias-.15,parts,o.pull,RH)}}
 marks.push(parts.length);
 /* cabeça */
 const ph=PJ(hd,v),hc=[Math.floor(ph[0])+.5,Math.floor(ph[1])+.5],hz=ph[2]+.2;
 {const P=part(hz),k=Math.floor(hc[0]),r=Math.floor(hc[1]);
  if(v===2)ell(P,[hc[0]+.3,hc[1]],5.3,5.25,sk,-1,3);else ell(P,hc,5.6,5.25,sk,-1,3);
  const ed=mat('#2a1a3c'),ir=mat(C.eye,.1),bl=mat('#f39a9a',.06);
  if(v===0){for(const ex of[k-2,k+2]){put(P,ex,r+1,ir,1);put(P,ex,r+2,ir,3)}put(P,k-4,r+3,bl,2);put(P,k+4,r+3,bl,2)}
  if(v===2){put(P,k+3,r+1,ir,1);put(P,k+3,r+2,ir,3);put(P,k+2,r+3,bl,2);put(P,k,r+2,sk,1)}
  parts.push(P)}
 if(C.mask&&v!==1){const P=part(hz+.05),m=mat(C.mask,.1);area(P,hc[0]-7,hc[1]+1,hc[0]+7,hc[1]+6,(x,y)=>{const dx=Math.floor(x-hc[0]),dy=Math.floor(y-hc[1]);return dy>=4&&headMask(dx,dy,v)&&(v===0||dx>=0)},m);parts.push(P)}
 if(C.mask){const sw=o.tail;if(v===2){const P=part(-.2),m=mat(C.mask,.1);seg(P,[hc[0]-3,hc[1]+4],[hc[0]-9+sw,hc[1]+6.5-sw*.6],1.1,m);seg(P,[hc[0]-3,hc[1]+5],[hc[0]-8+sw,hc[1]+9-sw*.5],1,m);parts.push(P)}
  if(v===1){const P=part(hz+.5),m=mat(C.mask,.1);seg(P,[hc[0],hc[1]+4],[hc[0]+1+sw*.5,hc[1]+10],1.1,m);seg(P,[hc[0]-1,hc[1]+4],[hc[0]-2.5+sw*.5,hc[1]+9],1,m);parts.push(P)}}
 marks.push(parts.length);
 drawHair(C,v,hc,o.tail,hz+.1,v===2?-.1:PJ([hd[0],hd[1],hd[2]-4],v)[2],parts);
 marks.push(parts.length);
 drawHat(C,v,hc,o.tail,hz+.2,parts);
 if(raw){marks.push(parts.length);return{parts,marks}}
 return compose(parts)}

/* todas as animações nas 8 direções: frente, costas, lado e o lado espelhado */
function buildHero(C){const V=[{},{},{}];
 for(const an in HANIM)for(let v=0;v<3;v++){V[v][an]=[];for(let f=0;f<HANIM[an];f++)V[v][an][f]=buildFrame(C,an,f,v)}
 const W={};for(const an in V[2])W[an]=V[2][an].map(flipC);
 return[0,2,2,2,1,3,3,3].map(m=>m===3?W:V[m])}

/* ---------- slimes no mesmo traço ---------- */
const SLC={teal:'#43cdb4',pink:'#ff7fb0',gold:'#ffc23d',lava:'#ff6a3a',void:'#8a5cff',ice:'#7fd6ff'};
/* c pode terminar em K (rei): maior e com coroa, usado como chefe de portal */
function slimeSpr(c,face,k){const king=c.endsWith('K'),base=king?c.slice(0,-1):c,s=SLF[k],g=base==='gold'?1.32:king?1.6:1,m=mat(SLC[base],.11),P=part(0,44,42,2);
 const rx=7.2*g*Math.sqrt(s.sq),ry=5.8*g/s.sq,cx=22,cy=36.5-ry;
 area(P,cx-rx-1,cy-ry-1,cx+rx+1,36,(x,y)=>Math.abs((x-cx)/rx)**2.3+Math.abs((y-cy)/ry)**(y>cy?3.2:2)<=1,m);
 const hx=Math.floor(cx-rx*.5),hy=Math.floor(cy-ry*.5);put(P,hx,hy,m,4);put(P,hx+1,hy,m,4);put(P,hx,hy+1,m,4);put(P,hx+3,hy-1,m,3);
 const ex=Math.round(cx+(face-1)*1.6),ey=Math.round(cy+ry*.12),ed=mat('#2a1a3c'),bl=mat('#ff9cc0',.06);
 if(s.hurt){for(const[sx,d]of[[-3,1],[2,-1]]){put(P,ex+sx,ey,ed,2);put(P,ex+sx+d,ey+1,ed,2);put(P,ex+sx,ey+2,ed,2)}}
 else{for(const sx of[-3,2]){put(P,ex+sx,ey,ed,2);put(P,ex+sx,ey+1,ed,2)}put(P,ex-5,ey+2,bl,2);put(P,ex+4,ey+2,bl,2);put(P,ex-1,ey+2,ed,2);put(P,ex,ey+2,ed,2)}
 const parts=[P];
 if(king){const C=part(1,44,42),cm=mat('#ffc23d',.12),y0=Math.round(cy-ry);for(let x=-3;x<=3;x++){put(C,cx+x,y0,cm,1);put(C,cx+x,y0-1,cm,2)}
  for(const x of[-3,0,3]){put(C,cx+x,y0-2,cm,3);put(C,cx+x,y0-3,cm,4)}put(C,cx,y0-1,mat('#ff4a6a',.1),3);parts.push(C)}
 if(base==='lava'||base==='void'){const sp=mat(base==='lava'?'#ffd27a':'#d8c4ff',.08);put(P,cx+rx*.35,cy+ry*.1,sp,4);put(P,cx-rx*.55,cy+ry*.35,sp,4);put(P,cx+rx*.55,cy-ry*.35,sp,3)}
 if(c==='gold'){const L=part(1,44,42),gm=mat('#5cbf4c',.12);seg(L,[cx,cy-ry+1],[cx+1,cy-ry-2],.7,gm);ell(L,[cx+3,cy-ry-3],2.6,1.5,gm);ell(L,[cx-2,cy-ry-2.5],1.8,1.2,gm);parts.push(L)}
 return compose(parts,44,42)}
