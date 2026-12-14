'use strict';
/* Modelos: herói, slimes, boneco de treino, árvores, ruínas, cristal... */
const LASH=h2r('#1b1c30'),IRIS0=h2r('#2b4c98'),IRIS1=h2r('#5ea6f2'),SHINE=[255,255,255],BLUSH=h2r('#f2a294'),MOUTH=h2r('#a04d47');
const HM={skin:M('#f3c6a0',{step:.1}),hair:M('#8a5434',{step:.12}),tunic:M('#3a66cc',{step:.11}),shirt:M('#eef2f7',{step:.08}),trim:M('#e2b547',{spec:.92}),pants:M('#3a4159'),boot:M('#7b4b2c'),glove:M('#5f3c28'),belt:M('#4c301f'),gold:M('#e8b842',{spec:.9}),scarf:M('#dc4a3e'),steel:M('#d2dde8',{spec:.85,step:.1}),plate:M('#94a8c2',{spec:.9})};
HM.skin.tex=(x,y,z,n,p)=>{
 if(!p.head)return null;const qx=x-p.c[0],qy=y-p.c[1],qz=z-p.c[2],u=Math.atan2(qx,qz),v=qy/p.r;
 for(const s of[-1,1]){const du=(u-s*.37)*s;
  if(Math.abs(du)<.18&&v>-.46&&v<.05){if(v>-.07)return{c:LASH};if(v>-.24)return{c:du<-.01&&v>-.19?SHINE:IRIS0};return{c:IRIS1}}
  if(Math.abs(du-.05)<.09&&v>-.6&&v<-.51)return{c:BLUSH}}
 if(Math.abs(u)<.08&&v<-.55&&v>-.64)return{c:MOUTH};
 return null};
HM.hair.tex=(x,y,z,n)=>n[1]>.42&&n[1]<.6&&n[2]>-.1?{d:1}:null;
HM.tunic.tex=(x,y,z,n,p)=>{if(!p.c)return null;const qy=y-p.c[1];if(p.torso){if(qy<-5)return{m:HM.trim};const qx=x-p.c[0],qz=z-p.c[2];if(Math.abs(qx+qy*.8)<1.15)return{m:HM.belt};if(Math.abs(qx)<2.4&&qz>2&&qy>-5)return{m:HM.shirt}}if(p.skirt&&qy<-1)return{m:HM.trim};return null};
HM.belt.tex=(x,y,z,n,p)=>p.belt&&n[2]>.8&&Math.abs(n[0])<.32?{m:HM.gold}:null;

function heroPrims(o){
 const P=[],m=HM,bob=o.bob||0,lean=o.lean||0,U=v=>[v[0],v[1]+bob,v[2]+lean*Math.max(0,v[1]-10)/40];
 for(const s of[1,-1]){const f=s>0?o.lf:o.rf;P.push(E3([f[0],f[1],f[2]+1],[3,2.8,4.2],m.boot));P.push(C3(U([s*3.2,13,0]),[f[0],f[1]+2.4,f[2]-.6],2.75,m.pants))}
 P.push(E3(U([0,13.2,.1]),[7.9,3.6,6],m.tunic,{skirt:1}));
 P.push(E3(U([0,14.6,0]),[7.5,1.9,5.7],m.belt,{belt:1}));
 P.push(E3(U([0,20.5,0]),[7.3,7.4,5.5],m.tunic,{torso:1}));
 P.push(E3(U([-7.8,25,0]),[3.9,2.8,4.1],m.plate));
 for(const s of[1,-1]){const h=U(s>0?o.lh:o.rh);P.push(C3(U([s*7.7,24.5,0]),h,2.25,m.tunic));P.push(S3(h,2.6,m.glove))}
 P.push(E3(U([0,27.6,.2]),[6.4,2.6,5.8],m.scarf));
 const tl=U(o.tail);P.push(C3(U([1.6,27,-4.8]),tl,1.9,m.scarf));
 const hc=U([o.tilt||0,36.4,0]);P.push(S3(hc,10.5,m.skin,{head:1}));
 const hs=add3(hc,[0,1.2,-1.4]);P.push(S3(hs,11.1,m.hair,{keep:(x,y,z)=>y-hs[1]>lerp(-9,3.3,clamp((z-hs[2]+3)/9,0,1))}));
 const H=(x,y,z)=>add3(hc,[x,y,z]);
 P.push(S3(H(-5.6,4.6,7.3),3.9,m.hair),S3(H(-1.6,5.5,8.4),4,m.hair),S3(H(2.6,5.3,8.3),4,m.hair),S3(H(6.2,4,7),3.6,m.hair));
 P.push(C3(H(-8.6,2,1.2),H(-9.2,-5.5,1.6),2.1,m.hair),C3(H(8.6,2,1.2),H(9.2,-5,1.4),2,m.hair));
 P.push(C3(H(0,6.5,-6),H(0,1.5,-14),3.2,m.hair),C3(H(-4.5,4.5,-6),H(-5.8,-2,-11.6),2.5,m.hair),C3(H(4.5,4.5,-6),H(5.8,-1.6,-11.6),2.5,m.hair),C3(H(1,10.6,-1),H(3,15,-3.5),1.3,m.hair));
 if(o.sd){const h=U(o.rh),D=norm3(...o.sd);let Pp=cross3(D,[0,1,0]);if(Math.hypot(...Pp)<.2)Pp=[1,0,0];Pp=norm3(...Pp);const at=k=>add3(h,mul3(D,k));
  P.push(C3(at(3.2),at(20.5),1.05,m.steel,{ns:1}),C3(add3(at(2.3),mul3(Pp,3.4)),add3(at(2.3),mul3(Pp,-3.4)),1.05,m.gold,{ns:1}),C3(at(-2.2),at(1.7),.95,m.belt,{ns:1}),S3(at(-2.9),1.2,m.gold,{ns:1}))}
 return P;
}
const nv=(x,y,z)=>norm3(x,y,z);
const BASE={bob:0,lean:0,lf:[3.2,2.8,0],rf:[-3.2,2.8,0],lh:[8.7,15.6,1.2],rh:[-8.7,15.6,1.8],sd:[-.22,-.45,.86],tail:[2.4,20.5,-8.6],tilt:0};
const ATK={
 a1:[{rh:[-9,22,-2],sd:nv(-.6,.55,-.6),lean:-.5},{rh:[-1,18,9.5],sd:nv(.92,.05,.4),lean:2},{rh:[6,16,6],sd:nv(.55,-.25,-.8),lean:1.2}],
 a2:[{rh:[5,20,5],sd:nv(.8,.35,-.45),lean:0},{rh:[-2,18,9.5],sd:nv(-.95,.05,.3),lean:2},{rh:[-9,16.5,3],sd:nv(-.6,-.15,-.78),lean:1.2}],
 a3:[{rh:[-3,31,-1],sd:nv(0,.72,-.7),lean:-1.5},{rh:[-1,17,10],sd:nv(0,-.2,.98),lean:3},{rh:[-1,11,9],sd:nv(0,-.5,.86),lean:2.5}]};
function heroPose(an,f){
 const o=JSON.parse(JSON.stringify(BASE));
 if(an==='idle'){const a=f/4*TAU,s=Math.sin(a);o.bob=s*.55;o.lh[1]+=s*.35;o.rh[1]+=s*.35;o.tail=[2.4+Math.sin(a+1)*1.1,20.5+s*.4,-8.6]}
 else if(an==='run'){const a=f/6*TAU,s=Math.sin(a),c=Math.cos(a);o.lean=3.2;o.bob=(1-Math.abs(s))*1.3-.5;
  o.lf=[3.2,2.8+Math.max(0,c)*3,5.5*s];o.rf=[-3.2,2.8+Math.max(0,-c)*3,-5.5*s];o.lh=[8.9,16.8,-4.8*s];o.rh=[-8.9,16.8,4.8*s];o.sd=nv(-.25,-.3,-.92);o.tail=[3.2+s*1.5,24,-12]}
 else if(ATK[an]){const k=ATK[an][f];Object.assign(o,{lean:k.lean,rh:k.rh,sd:k.sd,lf:[3.4,2.8,-3],rf:[-3.4,2.8,3.6],lh:[8.8,17.2,-1.5],tail:[3.5,22.5,-10.5]})}
 else if(an==='dash')Object.assign(o,{lean:6,bob:-1.2,lf:[3.2,3.4,-5.5],rf:[-3.2,4.4,4.5],lh:[9.2,18.5,-6.5],rh:[-9.2,18.5,-6.5],sd:nv(-.2,-.08,-.98),tail:[4,26.5,-13.5]});
 else if(an==='charge')Object.assign(o,{lean:1.6,bob:-2.4+f*.4,lf:[4.2,2.8,-2.5],rf:[-4.2,2.8,3.2],lh:[7.4,16,4],rh:[-8.2,13,-5.2],sd:nv(-.35,-.12,-.93),tail:[3.5+f,22,-10]});
 else if(an==='hurt')Object.assign(o,{lean:-3.4,bob:-.6,tilt:1.6,lh:[9.8,19.5,-2],rh:[-9.8,19.5,-1],sd:nv(-.3,-.55,.78)});
 return o;
}
const HANIM={idle:4,run:6,a1:3,a2:3,a3:3,dash:1,charge:2,hurt:1},HCW=96,HCH=96,HOX=48,HOY=82,HSC=1.18;

/* Slimes */
const SM={teal:M('#4fd6c0',{spec:.86,step:.11}),pink:M('#ff86b8',{spec:.86,step:.11}),gold:M('#ffc94d',{spec:.86,step:.11}),leaf:M('#5cb84a')};
const slimeTex=(x,y,z,n,p)=>{
 if(!p.body)return null;const qx=(x-p.c[0])/p.R[0],qy=(y-p.c[1])/p.R[1],qz=(z-p.c[2])/p.R[2],u=Math.atan2(qx,qz);
 for(const s of[-1,1]){const du=u-s*.36;
  if(p.hurt){if(Math.abs(du)<.17&&Math.abs(qy-.12-du*s*.5)<.08)return{c:LASH}}
  else if(Math.abs(du)<.12&&qy>-.14&&qy<.4){if(qy>.24&&du*s<0)return{c:SHINE};return{c:LASH}}}
 if(!p.hurt&&Math.abs(u)<.1&&qy>-.36&&qy<-.24)return{c:MOUTH};
 if(n[1]<-.3)return{d:1};return null};
for(const k of['teal','pink','gold'])SM[k].tex=slimeTex;
const SLF=[{sq:1},{sq:1.06},{sq:1.1},{sq:1.04},{sq:1.32},{sq:.74},{sq:.86},{sq:.82},{sq:1.38},{sq:1.22,hurt:1}];
function slimePrims(m,k,big){const s=SLF[k],g=big?1.35:1,rx=9.5*g*Math.sqrt(s.sq),ry=7.6*g/s.sq,rz=8.6*g*Math.sqrt(s.sq),top=ry*2;
 return[E3([0,ry,0],[rx,ry,rz],m,{body:1,hurt:s.hurt}),C3([0,top-1.5,-.5],[.5,top+2.6,-1],.75,SM.leaf,{ns:1}),E3([2.6,top+2.9,-1],[2.7,.9,1.5],SM.leaf,{ns:1})]}

/* Cenário */
const TM={bark:M('#7a5134'),leaf:M('#4f9e3f',{step:.11}),leafB:M('#3f8a3f',{step:.11}),autumn:M('#e08a34',{step:.11}),pine:M('#2f7a52',{step:.11}),
 rock:M('#9b968f',{step:.1}),moss:M('#6aa84a'),stone:M('#b8b0a4',{step:.09}),wood:M('#a8743f'),straw:M('#e0c069',{step:.1}),burlap:M('#c9a77a'),red:M('#d94a3d'),
 crys:M('#59e3ff',{emit:1,spec:.8,facet:1,step:.14}),crysP:M('#b27bff',{emit:1,spec:.8,facet:1,step:.14}),gold:M('#f0c040',{spec:.8}),berry:M('#d8455a',{spec:.9})};
const leafTex=(x,y,z)=>{const n=vn(x*.33,y*.33+z*.21,55);return n>.63?{d:1}:n<.32?{d:-1}:null};
for(const k of['leaf','leafB','autumn','pine'])TM[k].tex=leafTex;
TM.leafB.tex=(x,y,z)=>hash2(Math.round(x*.7),Math.round(y*.7)+Math.round(z*.7)*17,61)<.07?{m:TM.berry}:leafTex(x,y,z);
TM.rock.tex=(x,y,z,n)=>n[1]>.55&&vn(x*.3,z*.3,62)>.42?{m:TM.moss}:(vn(x*.5,y*.5+z*.3,63)>.7?{d:-1}:null);
TM.stone.tex=(x,y,z,n)=>{if(n[1]>.9&&vn(x*.35,z*.35,64)>.48)return{m:TM.moss};const yy=((y%6)+6)%6;if(n[1]<.9&&yy<.8)return{d:-1};if(n[1]<.9&&Math.abs(((x+z+Math.floor(y/6)*4)%9+9)%9)<.7)return{d:-1};return null};
TM.wood.tex=(x,y,z)=>vn(x*.2,y*1.3+z*.2,65)>.66?{d:-1}:null;
TM.straw.tex=(x,y,z,n,p)=>{const qy=y-p.c[1];if(Math.abs(qy-2)<.8||Math.abs(qy+3.5)<.8)return{m:TM.wood};return vn(x*.9,y*.25,66)>.62?{d:1}:null};
TM.burlap.tex=(x,y,z,n,p)=>{const qx=x-p.c[0],qy=y-p.c[1],qz=z-p.c[2];if(qz>0){const d=Math.hypot(qx,qy*1.1);if(d<1.4||d>2.7&&d<3.8)return{m:TM.red}}return null};

function treePrims(seed,kind){const r=seeded(seed),P=[],bark=TM.bark,leaf=kind===2?TM.autumn:TM.leaf;
 P.push(C3([0,0,0],[0,20,0],3.4,bark),C3([0,1.5,0],[5,0,2],1.6,bark),C3([0,1.5,0],[-4.5,0,1.5],1.6,bark),C3([0,1.2,0],[1,0,-5],1.5,bark));
 if(kind===1){for(let i=0;i<5;i++){const y=15+i*7.4,R=15.5-i*2.7;P.push(E3([(r()-.5)*1.2,y,0],[R,4.4,R],TM.pine))}P.push(S3([0,52,0],2.6,TM.pine))}
 else{P.push(C3([0,14,0],[6,25,1],1.8,bark),C3([0,16,0],[-6,24,-1],1.8,bark));const cy=33;P.push(S3([0,cy,0],12,leaf));
  for(let i=0;i<9;i++){const a=r()*TAU,rr=6+r()*7;P.push(S3([Math.cos(a)*rr*1.12,cy+(r()-.35)*12,Math.sin(a)*rr*.8],7+r()*4,leaf))}P.push(S3([(r()-.5)*4,cy+10,-1],9,leaf))}
 return P}
function bushPrims(seed,berries){const r=seeded(seed),P=[];for(let i=0;i<5;i++)P.push(S3([(r()-.5)*13,4.5+r()*3,(r()-.5)*7],4.6+r()*2.2,berries?TM.leafB:TM.leaf));return P}
function rockPrims(seed){const r=seeded(seed),P=[E3([0,4,0],[7.5+r()*2,5+r()*1.5,6],TM.rock)];for(let i=0;i<2;i++)P.push(E3([(r()-.5)*12,2.5,(r()-.2)*6],[3.5+r()*2,2.6+r()*1.4,3.5],TM.rock));return P}
function pillarPrims(broken){const P=[B3([0,1.5,0],[6.6,1.5,6.6],TM.stone)];
 if(broken){P.push(B3([0,7.5,0],[4.6,4.5,4.6],TM.stone),B3([.8,13.2,.4],[3.6,1.4,3.6],TM.stone),B3([9,1.5,4],[2.4,1.5,2],TM.stone),B3([-8,1.2,6],[1.8,1.2,1.6],TM.stone))}
 else P.push(B3([0,12,0],[4.6,9,4.6],TM.stone),B3([0,22.6,0],[6.2,1.6,6.2],TM.stone));return P}
function archPrims(){const P=[];for(const s of[-1,1])P.push(B3([s*15,1.5,0],[5.4,1.5,5.4],TM.stone),B3([s*15,13,0],[4,10,4],TM.stone));P.push(B3([0,25.5,0],[21,2.5,5],TM.stone),B3([0,29,0],[6,1.2,4],TM.stone));return P}
function plinthPrims(){return[B3([0,2,0],[9,2,9],TM.stone),B3([0,5,0],[6.5,1.2,6.5],TM.stone)]}
function crystalPrims(){return[E3([0,13,0],[4.2,9.5,4.2],TM.crys),E3([6,8,1],[1.8,4,1.8],TM.crysP),E3([-5.5,9,-1],[1.6,3.6,1.6],TM.crys)]}
function dummyPrims(a){const R=v=>{const c=Math.cos(a),s=Math.sin(a);return[v[0]*c-v[1]*s,v[0]*s+v[1]*c,v[2]]};
 return[B3([0,1,0],[5.5,1,5.5],TM.wood),C3([0,0,0],R([0,30,0]),1.7,TM.wood),E3(R([0,21,0]),[6,7.5,5],TM.straw),C3(R([-10,24.5,0]),R([10,24.5,0]),1.8,TM.wood),S3(R([0,33.5,0]),5,TM.burlap)]}
function fencePrims(){const P=[];for(const x of[-16,0,16])P.push(B3([x,6,0],[1.7,6,1.7],TM.wood));P.push(B3([0,9,0],[18,1,1],TM.wood),B3([0,4.5,0],[18,1,1],TM.wood));return P}
function signPrims(){return[B3([0,7,0],[1.3,7,1.3],TM.wood),B3([0,13.5,.6],[8,3.6,.9],TM.wood),B3([3,13.5,1.6],[3,.6,.2],TM.stone)]}
function coinPrims(){return[E3([0,4,0],[3.2,3.2,1],TM.gold)]}

/* ---------- Sprites 2D: grama alta, borboletas, sombras, rastros de golpe ---------- */
function clumpSpr(ty,lean,cut){
 const c=mk(15,27),x=c.getContext('2d'),g=RG.grass,P=(px,py,col)=>{x.fillStyle=r2h(col);x.fillRect(px,py,1,1)},bx=7,by=25;
 x.fillStyle='rgba(20,40,20,.35)';x.fillRect(bx-4,by,9,1);
 const bl=ty===2?[[-2,17],[0,22],[2,16],[-1,13],[1,19]]:cut?[[-3,3],[-1,4],[1,3],[3,4],[0,2]]:[[-5,8],[-3,12],[0,15],[2,11],[5,8],[-1,10],[1,14],[4,6],[-4,5]];
 for(const[ox,h]of bl){let lx=0;for(let k=0;k<h;k++){const f=k/h,px=bx+ox+Math.round(lean*Math.pow(f,1.6)*2.2*(h/11)+(ox<0?-f*.8:ox>0?f*.8:0));
  const col=ty===2?(k<h*.4?h2r('#4a7a3a'):h2r('#7aa65a')):f<.3?g[1]:f<.65?g[3]:f<.9?g[4]:g[5];P(px,by-k,col);if(k===h-1)lx=px}
  if(ty===2&&h>15){x.fillStyle='#6b4528';x.fillRect(lx,by-h-1,2,4);x.fillStyle='#8e5f38';x.fillRect(lx,by-h-1,1,2)}
  if(ty===1&&h>=10){P(lx,by-h,RG.fy[2]);P(lx,by-h-1,RG.fy[3])}}
 return c}
function butterflySpr(col,open){const c=mk(7,5),x=c.getContext('2d'),r=ramp(col,4,2,.12);x.fillStyle=r2h(r[2]);
 if(open){x.fillRect(0,0,3,2);x.fillRect(4,0,3,2);x.fillStyle=r2h(r[1]);x.fillRect(1,2,2,2);x.fillRect(4,2,2,2);x.fillStyle=r2h(r[3]);x.fillRect(0,0,1,1);x.fillRect(6,0,1,1)}
 else{x.fillRect(2,0,3,3);x.fillStyle=r2h(r[1]);x.fillRect(2,3,3,1)}
 x.fillStyle='#2a2030';x.fillRect(3,1,1,3);return c}
function shadowSpr(rx,ry){const w=rx*2+1,h=ry*2+1,c=mk(w,h),x=c.getContext('2d');x.fillStyle='rgba(12,30,30,.32)';
 for(let y=-ry;y<=ry;y++){const k=Math.floor(rx*Math.sqrt(1-(y/(ry+.5))**2));x.fillRect(rx-k,y+ry,k*2+1,1)}return c}
const FL=.58;
function smearSpr(fa,type,fr){
 const R=type===3?40:type===4?42:31,w=R*2+10,h=Math.ceil(R*2*FL)+10,c=mk(w,h),img=new ImageData(w,h),D=img.data;
 const spin=type===4,span=spin?TAU:type===3?4:2.8,sg=type===2?1:-1,a0=spin?fa:fa-sg*span/2;
 const lead=[.5,1,1][fr],tail=[.5,.75,.4][fr];
 const pal=type>=3?[[255,252,230],[255,214,120],[255,148,64]]:[[255,255,255],[196,246,255],[80,196,240]];
 for(let py=0;py<h;py++)for(let px=0;px<w;px++){const gx=px-w/2,gz=(py-h/2)/FL,r=Math.hypot(gx,gz);if(r>R||r<R-16)continue;
  const ang=Math.atan2(gz,gx);let rel=((ang-a0)*sg)%TAU;if(rel<0)rel+=TAU;const a=rel/span;if(a>1)continue;
  if(a>lead||a<lead-tail)continue;const s=(a-(lead-tail))/tail,th=(type===3?11:type===4?9:8.5)*Math.pow(Math.sin(Math.PI*clamp(spin?.5:a,0,1)),.7)*(.3+.7*s)+1.2;
  if(r<R-th)continue;const q=(R-r)/th;if(s<.3&&((px+py)&1))continue;if(fr===2&&s<.6&&((px^py)&1))continue;
  const k=s<.2?2:q<.32&&s>.35?0:q<.65?1:2,col=pal[k],i=(py*w+px)*4;D[i]=col[0];D[i+1]=col[1];D[i+2]=col[2];D[i+3]=k===2?200:255}
 c.getContext('2d').putImageData(img,0,0);return c}
