'use strict';
/* Utilidades, cores e o renderizador 3D -> pixel art */
const $=s=>document.querySelector(s);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],TAU=Math.PI*2;
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function h2r(h){h=h.replace('#','');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
function r2h(c){return'#'+c.map(v=>clamp(Math.round(v),0,255).toString(16).padStart(2,'0')).join('')}
function rgb2hsl(r,g,b){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h/=6}return[h,s,l]}
function hsl2rgb(h,s,l){h=((h%1)+1)%1;if(!s)return[l*255,l*255,l*255];const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q,f=t=>{t=((t%1)+1)%1;return 255*(t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p)};return[f(h+1/3),f(h),f(h-1/3)]}
function hueTo(h,t,a){const d=((t-h+1.5)%1)-.5;return h+Math.sign(d)*Math.min(Math.abs(d),a)}
/* Rampa de cores com desvio de matiz: sombras puxam para o azul/roxo, luzes para o amarelo */
function ramp(hex,n=5,mid=2,step=.12){const[h,s,l]=rgb2hsl(...h2r(hex)),out=[];for(let i=0;i<n;i++){const k=i-mid,hh=k<0?hueTo(h,.7,-k*.035):hueTo(h,.13,k*.028),ll=clamp(l+k*step*(k<0?1.05:.8),.05,.97),ss=clamp(k<0?s*(1+(-k)*.05):s*(1-k*.1),0,1);out.push(hsl2rgb(hh,ss,ll).map(Math.round))}return out}
function hash2(x,y,s=0){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1442695041)|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296}
function vn(x,y,s=0){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);return lerp(lerp(hash2(xi,yi,s),hash2(xi+1,yi,s),u),lerp(hash2(xi,yi+1,s),hash2(xi+1,yi+1,s),u),v)}
function fbm(x,y,s=0,o=3){let v=0,a=.5,f=1,n=0;for(let i=0;i<o;i++){v+=vn(x*f,y*f,s+i*31)*a;n+=a;a*=.5;f*=2.03}return v/n}
function seeded(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const norm3=(x,y,z)=>{const l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l]};
const add3=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul3=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];

/* ---------- Renderizador ----------
   Cada sprite é um modelo feito de esferas, elipsoides, cápsulas e caixas.
   Para cada pixel um raio é lançado; a luz vira 4 tons de uma rampa,
   com sombra projetada, brilho especular, linhas internas e contorno colorido. */
const PITCH=.52,CP=Math.cos(PITCH),SP=Math.sin(PITCH);
const LW=(()=>{const v=[-.55,.72,.5],l=Math.hypot(...v);return v.map(x=>x/l)})();
const S3=(c,r,m,o)=>Object.assign({t:0,c,r,m},o),E3=(c,R,m,o)=>Object.assign({t:1,c,R,m},o),C3=(a,b,r,m,o)=>Object.assign({t:2,a,b,r,m},o),B3=(c,hs,m,o)=>Object.assign({t:3,c,hs,m},o);
function M(hex,o={}){const st=o.step||.12,d=ramp(hex,7,4,st)[0],k=[26,16,36];return Object.assign({r:ramp(hex,5,2,st),ol:d.map((v,i)=>Math.round(v+(k[i]-v)*.55))},o)}
function isect(p,ox,oy,oz,dx,dy,dz){
 switch(p.t){
 case 0:{const cx=ox-p.c[0],cy=oy-p.c[1],cz=oz-p.c[2],b=cx*dx+cy*dy+cz*dz,c=cx*cx+cy*cy+cz*cz-p.r*p.r,h=b*b-c;return h<0?-1:-b-Math.sqrt(h)}
 case 1:{const R=p.R,cx=(ox-p.c[0])/R[0],cy=(oy-p.c[1])/R[1],cz=(oz-p.c[2])/R[2],ex=dx/R[0],ey=dy/R[1],ez=dz/R[2],a=ex*ex+ey*ey+ez*ez,b=cx*ex+cy*ey+cz*ez,c=cx*cx+cy*cy+cz*cz-1,h=b*b-a*c;return h<0?-1:(-b-Math.sqrt(h))/a}
 case 2:{const a=p.a,b=p.b,bax=b[0]-a[0],bay=b[1]-a[1],baz=b[2]-a[2],oax=ox-a[0],oay=oy-a[1],oaz=oz-a[2],r2=p.r*p.r;
  const baba=bax*bax+bay*bay+baz*baz,bard=bax*dx+bay*dy+baz*dz,baoa=bax*oax+bay*oay+baz*oaz,rdoa=dx*oax+dy*oay+dz*oaz,oaoa=oax*oax+oay*oay+oaz*oaz;
  const A=baba-bard*bard;
  if(A>1e-9){const B=baba*rdoa-baoa*bard,C=baba*oaoa-baoa*baoa-r2*baba,h=B*B-A*C;if(h<0)return-1;
   const t=(-B-Math.sqrt(h))/A,y=baoa+t*bard;if(y>0&&y<baba)return t;
   const cx=y<=0?oax:ox-b[0],cy=y<=0?oay:oy-b[1],cz=y<=0?oaz:oz-b[2],bb=dx*cx+dy*cy+dz*cz,cc=cx*cx+cy*cy+cz*cz-r2,hh=bb*bb-cc;return hh>0?-bb-Math.sqrt(hh):-1}
  let best=-1;for(const e of[a,b]){const cx=ox-e[0],cy=oy-e[1],cz=oz-e[2],bb=dx*cx+dy*cy+dz*cz,cc=cx*cx+cy*cy+cz*cz-r2,hh=bb*bb-cc;if(hh>0){const t=-bb-Math.sqrt(hh);if(t>0&&(best<0||t<best))best=t}}return best}
 case 3:{const c=p.c,hs=p.hs;let tn=-1e9,tf=1e9;const o=[ox-c[0],oy-c[1],oz-c[2]],d=[dx,dy,dz];
  for(let k=0;k<3;k++){if(Math.abs(d[k])<1e-9){if(Math.abs(o[k])>hs[k])return-1;continue}let t1=(-hs[k]-o[k])/d[k],t2=(hs[k]-o[k])/d[k];if(t1>t2){const q=t1;t1=t2;t2=q}if(t1>tn)tn=t1;if(t2<tf)tf=t2;if(tn>tf)return-1}
  return tf<0?-1:tn}}
}
function nrm(p,x,y,z){
 switch(p.t){
 case 0:return[(x-p.c[0])/p.r,(y-p.c[1])/p.r,(z-p.c[2])/p.r];
 case 1:{const R=p.R;return norm3((x-p.c[0])/(R[0]*R[0]),(y-p.c[1])/(R[1]*R[1]),(z-p.c[2])/(R[2]*R[2]))}
 case 2:{const a=p.a,b=p.b,bax=b[0]-a[0],bay=b[1]-a[1],baz=b[2]-a[2],pax=x-a[0],pay=y-a[1],paz=z-a[2],h=clamp((pax*bax+pay*bay+paz*baz)/(bax*bax+bay*bay+baz*baz),0,1);return norm3(pax-h*bax,pay-h*bay,paz-h*baz)}
 case 3:{const qx=(x-p.c[0])/p.hs[0],qy=(y-p.c[1])/p.hs[1],qz=(z-p.c[2])/p.hs[2],ax=Math.abs(qx),ay=Math.abs(qy),az=Math.abs(qz);return ax>ay&&ax>az?[Math.sign(qx),0,0]:ay>az?[0,Math.sign(qy),0]:[0,0,Math.sign(qz)]}}
}
function render3d(P,w,h,ox,oy,yaw,sc=1){
 const cy=Math.cos(yaw),sy=Math.sin(yaw),d0=CP*sy,d1=-SP,d2=-CP*cy;
 const L0=LW[0]*cy-LW[2]*sy,L1=LW[1],L2=LW[0]*sy+LW[2]*cy;
 const hl=Math.hypot(L0-d0,L1-d1,L2-d2),H0=(L0-d0)/hl,H1=(L1-d1)/hl,H2=(L2-d2)/hl;
 const N=P.length,bb=new Float32Array(N*4);
 for(let i=0;i<N;i++){const p=P[i];let pts,rr;if(p.t===2){pts=[p.a,p.b];rr=p.r}else{pts=[p.c];rr=p.t===0?p.r:p.t===1?Math.max(p.R[0],p.R[1],p.R[2]):Math.hypot(p.hs[0],p.hs[1],p.hs[2])}
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const q of pts){const wx=q[0]*cy+q[2]*sy,wz=-q[0]*sy+q[2]*cy,sx=ox+wx*sc,syy=oy-(q[1]*CP-wz*SP)*sc;if(sx<x0)x0=sx;if(sx>x1)x1=sx;if(syy<y0)y0=syy;if(syy>y1)y1=syy}
  rr*=sc;bb[i*4]=x0-rr-1;bb[i*4+1]=x1+rr+1;bb[i*4+2]=y0-rr-1;bb[i*4+3]=y1+rr+1}
 const n=w*h,pid=new Int16Array(n).fill(-1),dep=new Float32Array(n),tone=new Int8Array(n),mats=new Array(n),cols=new Array(n);
 for(let py=0;py<h;py++){const syy=(oy-(py+.5))/sc,Oy=CP*syy+100*SP,Oz=-SP*syy+100*CP;
  for(let px=0;px<w;px++){const sx=(px+.5-ox)/sc,o0=sx*cy-Oz*sy,o1=Oy,o2=sx*sy+Oz*cy;
   let best=1e9,bi=-1;
   for(let i=0;i<N;i++){const k=i*4;if(px<bb[k]||px>bb[k+1]||py<bb[k+2]||py>bb[k+3])continue;
    const t=isect(P[i],o0,o1,o2,d0,d1,d2);
    if(t>0&&t<best){if(P[i].keep&&!P[i].keep(o0+d0*t,o1+d1*t,o2+d2*t))continue;best=t;bi=i}}
   if(bi<0)continue;
   const idx=py*w+px,p=P[bi],hx=o0+d0*best,hy=o1+d1*best,hz=o2+d2*best;
   let nm=nrm(p,hx,hy,hz),m=p.m;
   if(m.facet){const a=Math.round(Math.atan2(nm[0],nm[2])/(Math.PI/3))*(Math.PI/3),yy=nm[1]>.42?.62:nm[1]<-.42?-.62:0,k=Math.sqrt(1-yy*yy);nm=[Math.sin(a)*k,yy,Math.cos(a)*k]}
   const df=nm[0]*L0+nm[1]*L1+nm[2]*L2,v=df*.5+.5;
   let t=v<.3?0:v<.52?1:v<.76?2:3,col=null;
   if(m.tex){const r=m.tex(hx,hy,hz,nm,p);if(r){if(r.c)col=r.c;if(r.m)m=r.m;if(r.d)t+=r.d}}
   if(!col){
    let sh=false;
    if(!m.emit&&df>-.15){const s0=hx+nm[0]*.7,s1=hy+nm[1]*.7,s2=hz+nm[2]*.7;for(let j=0;j<N;j++){if(j===bi||P[j].ns)continue;if(isect(P[j],s0,s1,s2,L0,L1,L2)>0){sh=true;break}}}
    if(sh)t--;
    if(m.spec&&!sh&&nm[0]*H0+nm[1]*H1+nm[2]*H2>m.spec)t=4;
    if(m.emit)t=Math.max(t,m.emit);
    col=m.r[clamp(t,0,4)]}
   pid[idx]=bi;dep[idx]=best;tone[idx]=clamp(t,0,4);mats[idx]=m;cols[idx]=col}}
 /* linhas internas: onde uma parte passa na frente de outra */
 const fin=cols.slice();
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(pid[i]<0)continue;
  for(const j of[i-w,i-1,i+1,i+w]){if((j===i-1&&x===0)||(j===i+1&&x===w-1)||j<0||j>=n||pid[j]<0)continue;
   const gap=dep[i]-dep[j];if(gap>2.2&&(mats[j]!==mats[i]||gap>5)){const m=mats[i];fin[i]=m.ol;break}}}
 /* contorno externo colorido (mais claro no lado iluminado) */
 const img=new ImageData(w,h),D=img.data;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;let c=fin[i];
  if(!c){let best=1e9,bj=-1,lit=false;for(const[j,l]of[[i+w,1],[i+1,1],[i-w,0],[i-1,0]]){if((j===i-1&&x===0)||(j===i+1&&x===w-1)||j<0||j>=n||pid[j]<0)continue;if(dep[j]<best){best=dep[j];bj=j;lit=l}}
   if(bj>=0){const m=mats[bj];c=m.noOl?null:m.ol}}
  if(c){D[i*4]=c[0];D[i*4+1]=c[1];D[i*4+2]=c[2];D[i*4+3]=255}}
 const cv=mk(w,h);cv.getContext('2d').putImageData(img,0,0);return cv;
}
