'use strict';
/* Rank Zero: corpo base anatômico (cabeça menor, ~32 px de altura).
   Cada membro é uma cápsula que afina; a luz vem de cima à esquerda e o tom de cada
   pixel sai da normal da superfície, então o volume fica arredondado e suave.
   Linhas internas (onde um membro passa na frente do outro) usam o tom mais escuro da pele. */
const SKIN2={r:['#59393e','#a4796f','#c89f88','#dabba1','#e9d0b6'],o:'#2c1e2c'};
const MATR={};
function matR(pal){const key=pal.r.join()+pal.o;if(MATR[key])return MATR[key];const h=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
 const m={id:MATS.length,r:pal.r.map(h),o:h(pal.o)};MATS.push(m);return MATR[key]=m}
const B2L=(()=>{const l=[-.6,-.52,.62],n=Math.hypot(...l);return l.map(v=>v/n)})();
function tone2(nx,ny,nz,dim){const i=nx*B2L[0]+ny*B2L[1]+nz*B2L[2];let t=i>.9?4:i>.52?3:i>.08?2:i>-.3?1:0;if(t===0&&!dim)t=1;if(dim)t=Math.max(0,t-1);return t}
/* cápsula afinada com sombreado pela normal */
function capN(P,a,b,r0,r1,m,dim){const R=Math.max(r0,r1);
 const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;
 const x0=Math.max(0,Math.floor(Math.min(a[0],b[0])-R)),x1=Math.min(P.w-1,Math.ceil(Math.max(a[0],b[0])+R)),y0=Math.max(0,Math.floor(Math.min(a[1],b[1])-R)),y1=Math.min(P.h-1,Math.ceil(Math.max(a[1],b[1])+R));
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const px=x+.5,py=y+.5;let t=l?((px-a[0])*dx+(py-a[1])*dy)/l:0;t=t<0?0:t>1?1:t;
  const cx=a[0]+dx*t,cy=a[1]+dy*t,r=r0+(r1-r0)*t,ox=px-cx,oy=py-cy,d=Math.hypot(ox,oy);if(d>r)continue;
  const nx=ox/(r+.35),ny=oy/(r+.35),nz=Math.sqrt(Math.max(0,1-nx*nx-ny*ny));const k=y*P.w+x;P.m[k]=m.id;P.t[k]=tone2(nx,ny,nz,dim)}}
/* forma qualquer já preenchida: sombreado "almofada" pela largura de cada linha e coluna */
function pillow(P,m,sy=.65,dim){const W=P.w,H=P.h;
 for(let y=0;y<H;y++){let a=-1,b=-1;for(let x=0;x<W;x++)if(P.m[y*W+x]===m.id){if(a<0)a=x;b=x}if(a<0)continue;
  for(let x=a;x<=b;x++){const i=y*W+x;if(P.m[i]!==m.id)continue;let c=-1,e=-1;for(let yy=0;yy<H;yy++)if(P.m[yy*W+x]===m.id){if(c<0)c=yy;e=yy}
   const nx=(x-(a+b)/2)/((b-a)/2+1),ny=(y-(c+e)/2)/((e-c)/2+1)*sy,nz=Math.sqrt(Math.max(0,1-nx*nx-ny*ny));P.t[i]=tone2(nx,ny,nz,dim)}}}
function polyF(P,pts,m){poly(P,pts,m,0)}

/* pose do corpo base: usa as mesmas poses das classes, em escala do corpo mais alto */
function pose2(an,f){const o=pose(an,f,'none'),S=(q,sx=.98)=>[q[0]*sx,q[1]*1.12,q[2]*1.1];
 return{...o,RH:S(o.RH),LH:S(o.LH),RF:S(o.RF,.85),LF:S(o.LF,.85)}}

function buildBody2(an,f,v,eye='#8f84e8'){
 const o=pose2(an,f),sk=matR(SKIN2),parts=[];const bob=o.bob,hipY=13.2+o.hipY,lean=o.lean;
 const zAt=y=>lean*.6*Math.max(0,(y-hipY)/(22-hipY));
 /* pernas */
 for(const s of[1,-1]){const H=[s*1.75,hipY-.3,0],F=s>0?o.RF:o.LF,[K,F2]=ik(H,F,5.9,5.7,[0,0,1]),h=PJ(H,v),k=PJ(K,v),a=PJ(F2,v);
  const zz=(h[2]+k[2]+a[2])/3-1.2,P=part(zz);P.soft=1;const dim=v===2&&zz<-1.5;
  capN(P,h,k,1.95,1.35,sk,dim);capN(P,k,a,1.3,.95,sk,dim);
  const fa=PJ([F2[0],F2[1]-.2,F2[2]-.2],v),fb=PJ([F2[0],F2[1]-.4,F2[2]+1.4],v);capN(P,fa,fb,v===2?1:1.3,v===2?.85:1.2,sk,dim);parts.push(P)}
 /* tronco e pescoço */
 {const P=part(0);P.soft=1;
  const rings=[[22.5+bob,3.4,1.6,1.7],[20.4+bob,3.7,2.1,1.8],[18.2+bob,3.1,1.7,1.5],[16.4,2.9,1.5,1.5],[14.4+o.hipY*.6,3.3,1.6,2.0],[12.4+o.hipY,2.6,1.3,1.6]];
  const A=[],B=[];for(const[y,w,df,db]of rings){const z=zAt(y);
   if(v===2){A.push(PJ([0,y,z+df],v));B.push(PJ([0,y,z-db],v))}else{A.push(PJ([w,y,z],v));B.push(PJ([-w,y,z],v))}}
  polyF(P,A.concat(B.reverse()),sk);pillow(P,sk,.55);
  const ny=PJ([0,22.4+bob,zAt(22.4)],v),nh=PJ([0,25+bob,lean*.9],v);capN(P,nh,ny,1,1.15,sk);
  /* peito e barriga: sombras leves que dão anatomia */
  if(v===0){const c=PJ([0,19.2+bob,zAt(19.2)],v);put(P,c[0]+1,c[1],sk,1);put(P,c[0]+2,c[1],sk,1);put(P,c[0]-2,c[1],sk,2);put(P,c[0],c[1]+3,sk,1)}
  if(v===1){const c=PJ([0,20+bob,zAt(20)],v);for(let k=0;k<4;k++)put(P,c[0],c[1]+k,sk,k?1:2)}
  if(v===2){const c=PJ([0,19.6+bob,zAt(19.6)+1.8],v);put(P,c[0]-.6,c[1],sk,1)}
  parts.push(P)}
 /* braços */
 const bias=v===0?.5:v===1?-.3:0,ch=[0,21.6+bob,zAt(21.6)];
 for(const s of[1,-1]){const Sh=[s*4.3,ch[1]-.3,ch[2]],Hn=s>0?o.RH:o.LH,Hb=[Hn[0],Hn[1]+bob,Hn[2]],[E,H2]=ik(Sh,Hb,4,3.8,[s*.35,-.1,-1]),a=PJ(Sh,v),e=PJ(E,v),h=PJ(H2,v);
  const zz=(a[2]+e[2]+h[2])/3+bias,P=part(zz);P.soft=1;const dim=v===2&&zz<-1.5;
  capN(P,a,a,1.45,1.45,sk,dim);capN(P,a,e,1.3,1.05,sk,dim);capN(P,e,h,1.05,.85,sk,dim);capN(P,h,h,1.15,1.15,sk,dim);parts.push(P)}
 /* cabeça: ovo careca com olhos grandes */
 const ph=PJ([0,28+bob,lean],v),hc=[Math.floor(ph[0])+.5,Math.floor(ph[1])+.5];
 {const P=part(ph[2]+.2);P.soft=1;const rx=v===2?3.7:3.6,ry=4.15,ox=v===2?.3:0;
  area(P,hc[0]-5,hc[1]-5,hc[0]+5,hc[1]+5,(x,y)=>{const dx=x-hc[0]-ox,dy=y-hc[1],w=rx*(dy>0?1-dy*.07:1);return Math.abs(dx/w)**2+Math.abs(dy/ry)**(dy<0?2.6:2)<=1},sk);
  for(let y=0;y<P.h;y++)for(let x=0;x<P.w;x++){const i=y*P.w+x;if(P.m[i]!==sk.id)continue;const dx=(x+.5-hc[0]-ox)/(rx+.4),dy=(y+.5-hc[1])/(ry+.4),nz=Math.sqrt(Math.max(0,1-dx*dx-dy*dy));P.t[i]=tone2(dx,dy,nz)}
  const k=Math.floor(hc[0]),r=Math.floor(hc[1]),hx=c=>matR({r:[c,c,c,c,c],o:c}),
   ir=hx(eye),ir2=hx(mixHex(eye,'#ffffff',.45)),wh=hx('#f3f0ff'),wh2=hx('#d9d4f2'),br=sk;
  const eyeAt=(x,inner)=>{put(P,x+(inner?0:1),r+1,ir,2);put(P,x+(inner?0:1),r+2,ir2,2);put(P,x+(inner?1:0),r+1,wh2,2);put(P,x+(inner?1:0),r+2,wh,2);put(P,x,r,br,0);put(P,x+1,r,br,0)};
  if(v===0){eyeAt(k-2,false);eyeAt(k+1,true);put(P,k,r+3,sk,1)}
  if(v===2){put(P,k+1,r,br,0);put(P,k+2,r,br,0);put(P,k+1,r+1,wh2,2);put(P,k+1,r+2,wh,2);put(P,k+2,r+1,ir,2);put(P,k+2,r+2,ir2,2);put(P,k-1,r+1,sk,1);put(P,k-1,r+2,sk,1)}
  if(v===1){put(P,k,r+3,sk,1)}
  parts.push(P)}
 return compose(parts)}
function mixHex(a,b,t){const h=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),A=h(a),B=h(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}
function buildBody2Hero(){const V=[{},{},{}];
 for(const an in HANIM)for(let v=0;v<3;v++){V[v][an]=[];for(let f=0;f<HANIM[an];f++)V[v][an][f]=buildBody2(an,f,v)}
 const W={};for(const an in V[2])W[an]=V[2][an].map(flipC);
 return[0,2,2,2,1,3,3,3].map(m=>m===3?W:V[m])}
