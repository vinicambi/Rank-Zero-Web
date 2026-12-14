'use strict';
/* Rank Zero: cenário em pixel art 2D, no mesmo traço dos personagens.
   Formas chapadas com 3 ou 4 tons, luz de cima à esquerda, contorno escuro por fora
   e linhas internas mais suaves (o tom mais escuro do próprio material). */
const sp=(w,h)=>({w,h,parts:[]});
function sPart(S,z,sw=1){const P=part(z,S.w,S.h,sw);P.soft=1;S.parts.push(P);return P}
const sDone=S=>compose(S.parts,S.w,S.h);
function setT(P,x,y,m,t){if(x<0||y<0||x>=P.w||y>=P.h)return;const i=y*P.w+x;P.m[i]=m.id;P.t[i]=t}
/* aglomerados de folhas: cada bola tem luz própria; onde uma bola da frente cobre outra, nasce uma linha escura */
function blobs(P,list,m,seed,hi=.08){
 for(const[cx,cy,r]of list)for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++){if(x<0||y<0||x>=P.w||y>=P.h)continue;
  const nx=(x+.5-cx)/r,ny=(y+.5-cy)/r,d=Math.hypot(nx,ny*1.04);if(d>1)continue;const i=y*P.w+x,l=-(nx*.5+ny*.86);
  let t=l>.36?3:l>-.22?2:1;const h=hash2(x,y,seed);if(t===3&&h<hi)t=4;else if(t===2&&h<.05)t=3;else if(t===1&&h<.04)t=2;
  if(d>1-1.25/r&&P.m[i]>=0)t=(nx*.5+ny*.86)>-.3?0:1;P.m[i]=m.id;P.t[i]=t}}
/* deixa o topo plano mais claro: dá cara de laje, como nas pedras empilhadas */
function slabTop(P,depth,m){for(let x=0;x<P.w;x++){let yt=-1;for(let y=0;y<P.h;y++)if(P.m[y*P.w+x]>=0){yt=y;break}if(yt<0)continue;
  for(let k=0;k<=depth+1;k++){const y=yt+k,i=y*P.w+x;if(y>=P.h||P.m[i]<0)break;P.t[i]=k===0?4:k<=depth?3:1;if(m)P.m[i]=m.id}}}
function outlineC(c,col){const w=c.width,h=c.height,x=c.getContext('2d'),d=x.getImageData(0,0,w,h),D=d.data,o=new Uint8ClampedArray(D),A=(i,j)=>i>=0&&j>=0&&i<w&&j<h&&D[(j*w+i)*4+3]>0;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(j*w+i)*4;if(D[k+3])continue;if(A(i-1,j)||A(i+1,j)||A(i,j-1)||A(i,j+1)){o[k]=col[0];o[k+1]=col[1];o[k+2]=col[2];o[k+3]=255}}
 d.data.set(o);x.putImageData(d,0,0);return c}

/* árvores: 0 redonda, 1 pinheiro, 2 outono */
function treeSpr(seed,kind){const S=sp(72,80),R=seeded(seed*7+1),j=a=>(R()-.5)*a;
 const bark=mat('#7b5236',.1),T=sPart(S,0,2);
 if(kind===1){poly(T,[[33,75],[39,75],[38.5,62],[33.5,62]],bark)}
 else{poly(T,[[32,75],[40,75],[39,52],[33,52]],bark);poly(T,[[28,76],[33,69],[34,76]],bark);poly(T,[[44,76],[39,69],[38,76]],bark);
  for(let y=58;y<72;y++)if(hash2(35,y,seed)<.6)setT(T,35,y,bark,1);seg(T,[38,58],[44,52],1,bark)}
 const leaf=mat(kind===2?'#e58b36':kind===1?'#2f8a5e':'#4f9f46',.1),C=sPart(S,1);
 if(kind===1){for(let i=3;i>=0;i--){const ty=26+i*10,w=8+i*4.6,pts=[[36,ty-12]];for(let x=36+w,k=0;x>=36-w;x-=3,k++)pts.push([x,ty+5+(k%2?2:0)]);
   area(C,36-w-1,ty-13,36+w+1,ty+8,(x,y)=>pip(x,y,pts),leaf,-1);
   for(let y=Math.floor(ty-13);y<=ty+8;y++)for(let x=Math.floor(36-w-1);x<=36+w+1;x++){const i=y*C.w+x;if(x<0||y<0||x>=C.w||y>=C.h||!pip(x+.5,y+.5,pts))continue;
    const nx=(x+.5-36)/w,ed=!pip(x+.5,y+3.5,pts);let t=nx<-.3?3:nx<.35?2:1;if(t===3&&hash2(x,y,seed)<.1)t=4;if(ed&&i>=0)t=t===3?2:1;C.t[i]=t;C.m[i]=leaf.id}}
  /* linhas entre as camadas do pinheiro */
  for(let i=0;i<3;i++){const ty=26+i*10,w=8+i*4.6;for(let x=Math.ceil(36-w);x<=36+w;x++){const k=Math.round((36+w-x)/3),y=Math.round(ty+5+(k%2?2:0))+1;const q=y*C.w+x;if(C.m[q]>=0)C.t[q]=0}}}
 else{const L=[[36+j(3),21+j(2),12],[24+j(2),30+j(2),11],[48+j(2),30+j(2),11],[36,33,13],[24+j(2),43,10],[48+j(2),43,10],[36+j(2),46,11]];
  blobs(C,L,leaf,seed,.1);
  for(let y=52;y<62;y++)for(let x=30;x<44;x++){const i=y*T.w+x;if(T.m[i]>=0&&C.m[i]<0)T.t[i]=y<57?0:Math.min(T.t[i]<0?1:T.t[i],1)}
  if(kind===2)for(let k=0;k<6;k++){const x=20+R()*32|0,y=14+R()*34|0;if(C.m[y*C.w+x]>=0)setT(C,x,y,mat('#f6c45a',.1),3)}}
 return sDone(S)}
function bushSpr(seed,fl){const S=sp(36,26),R=seeded(seed),C=sPart(S,0),m=mat('#55a64a',.1);
 blobs(C,[[12,15,6.5],[24,15,6.5],[18,10,7],[11,19,5],[25,19,5],[18,17,7]],m,seed,.12);
 if(fl)for(let k=0;k<7;k++){const x=8+R()*20|0,y=7+R()*12|0;if(C.m[y*36+x]>=0){const f=mat(k%2?'#ff8fb8':'#fff1f4',.08);setT(C,x,y,f,2);setT(C,x+1,y,f,3)}}
 return sDone(S)}
function rockSpr(seed,v){const S=sp(36,26),R=seeded(seed),m=mat('#a9a29a',.1),moss=mat('#6aa84a',.1);
 const A=sPart(S,0,2),w=11+R()*3,h=9+R()*2;poly(A,[[18-w,23],[18-w-1,18],[18-w+3,23-h],[18+w-3,23-h-1],[18+w,18],[18+w-1,23]],m);slabTop(A,2);
 for(let y=0;y<26;y++)for(let x=0;x<36;x++){const i=y*36+x;if(A.m[i]>=0&&A.t[i]<0&&hash2(x>>2,y,seed)<.08)A.t[i]=1}
 if(v!==2){const B=sPart(S,1,2),w2=6+R()*2,cx=18+(R()-.5)*6;poly(B,[[cx-w2,16],[cx-w2+2,9],[cx+w2-2,8],[cx+w2,15]],m);slabTop(B,2);
  if(v===1)for(let x=0;x<36;x++){let yt=-1;for(let y=0;y<26;y++)if(B.m[y*36+x]>=0){yt=y;break}if(yt>=0){setT(B,x,yt,moss,3);if(hash2(x,1,seed)<.5)setT(B,x,yt+1,moss,2)}}}
 return sDone(S)}
/* ruínas */
function stoneDetail(P,seed){for(let y=0;y<P.h;y++)for(let x=0;x<P.w;x++){const i=y*P.w+x;if(P.m[i]<0||P.t[i]>=0)continue;if(hash2(x>>1,y>>1,seed)<.05)P.t[i]=1}}
function moss(P,m,seed,amt=.5){for(let x=0;x<P.w;x++){let yt=-1;for(let y=0;y<P.h;y++)if(P.m[y*P.w+x]>=0){yt=y;break}if(yt<0||hash2(x>>1,0,seed)>amt)continue;
  const n=1+Math.floor(hash2(x,2,seed)*3);for(let k=0;k<n;k++)setT(P,x,yt+k,m,k===0?3:2)}}
function pillarSpr(broken){const S=sp(40,50),st=mat('#bdb5aa',.09),mo=mat('#6aa84a',.1);
 const B=sPart(S,0,2);poly(B,[[10,47],[10,41],[12,39],[28,39],[30,41],[30,47]],st);slabTop(B,1);
 const Sh=sPart(S,1,2),top=broken?24:12;
 if(broken)poly(Sh,[[13,40],[13,top+2],[16,top-1],[19,top+3],[22,top-3],[25,top+1],[27,top-1],[27,40]],st);else poly(Sh,[[13,40],[13,top],[27,top],[27,40]],st);
 for(let y=top;y<40;y++){for(const x of[17,21,25])if(Sh.m[y*40+x]>=0)setT(Sh,x,y,st,1);for(const x of[14,18,22])if(Sh.m[y*40+x]>=0)setT(Sh,x,y,st,3)}
 if(broken)slabTop(Sh,1);stoneDetail(Sh,3);
 if(!broken){const C=sPart(S,2,2);poly(C,[[10,13],[10,9],[12,7],[28,7],[30,9],[30,13]],st);slabTop(C,1);moss(C,mo,5,.55);seg(C,[12,13],[12,15],.6,mo)}
 else{moss(Sh,mo,9,.4);const Rb=sPart(S,3,2);poly(Rb,[[29,47],[30,43],[34,42],[37,44],[36,47]],st);slabTop(Rb,1)}
 /* trepadeira */
 const V=sPart(S,4);for(let y=broken?top+4:14;y<38;y++){const x=Math.round(14+Math.sin(y*.45)*1.3);setT(V,x,y,mo,(y&1)?2:3);if(y%4===0)setT(V,x+1,y,mo,3)}
 return sDone(S)}
function archSpr(){const S=sp(72,56),st=mat('#bdb5aa',.09),mo=mat('#6aa84a',.1);
 for(const cx of[21,51]){const B=sPart(S,0,2);poly(B,[[cx-7,51],[cx-7,46],[cx-5,44],[cx+5,44],[cx+7,46],[cx+7,51]],st);slabTop(B,1);
  const P=sPart(S,1,2);poly(P,[[cx-5,45],[cx-5,15],[cx+5,15],[cx+5,45]],st);for(let y=15;y<45;y++){setT(P,cx-2,y,st,3);setT(P,cx+2,y,st,1)}
  for(let y=22;y<45;y+=8)for(let x=cx-5;x<=cx+5;x++)if(P.m[y*72+x]>=0)setT(P,x,y,st,1);stoneDetail(P,cx)}
 const L=sPart(S,2,2);poly(L,[[8,18],[8,9],[11,6],[61,6],[64,9],[64,18]],st);poly(L,[[32,19],[32,3],[40,3],[40,19]],st);slabTop(L,1);
 for(const x of[18,26,46,54])for(let y=8;y<18;y++)if(L.m[y*72+x]>=0)setT(L,x,y,st,1);for(let x=33;x<40;x++)setT(L,x,10,mat('#62d6f0',.12),x===36?4:3);
 stoneDetail(L,7);moss(L,mo,11,.6);for(const x of[13,15,58,60])for(let y=18;y<18+((x*7)%5)+2;y++)setT(L,x,y,mo,2);
 return sDone(S)}
function plinthSpr(){const S=sp(32,22),st=mat('#b7aea3',.09);
 const A=sPart(S,0,2);poly(A,[[2,20],[2,15],[4,13],[28,13],[30,15],[30,20]],st);slabTop(A,1);
 const B=sPart(S,1,2);poly(B,[[6,15],[6,9],[8,7],[24,7],[26,9],[26,15]],st);slabTop(B,1);
 const g=mat('#62d6f0',.12);for(const[x,y]of[[12,11],[13,12],[14,11],[18,11],[19,12],[20,11],[16,10],[16,12]])setT(B,x,y,g,3);
 return sDone(S)}
/* cristal: o brilho corre pelas faces em vez de girar */
function crystalSpr(fr){const S=sp(28,36),m=mat('#5fd3f0',.13),sh=[[[14,3],[19.5,10],[19.5,25],[14,30],[8.5,25],[8.5,10]],[[6,15],[9,19],[8.5,28],[4,27],[3,19]],[[22,16],[25,20],[24.5,28],[20,29],[19.5,20]]];
 sh.forEach((pts,n)=>{const P=sPart(S,n?-1:0);const cx=pts[0][0];
  area(P,0,0,28,36,(x,y)=>pip(x,y,pts),m);
  for(let y=0;y<36;y++)for(let x=0;x<28;x++){const i=y*28+x;if(P.m[i]<0)continue;const dx=x+.5-cx;let t=dx<-1.5?3:dx<1.5?2:1;
   const b=((x+y*.6-fr*6)%34+34)%34;if(b<2.2)t=4;else if(b<4&&t<3)t++;if(y<pts[0][1]+5&&dx<1)t=Math.max(t,3);P.t[i]=t}});
 return sDone(S)}
function dummySpr(a){const S=sp(44,50),px=22,py=47,c=Math.cos(a),s=Math.sin(a),r=([x,y])=>[px+(x-px)*c-(y-py)*s,py+(x-px)*s+(y-py)*c];
 const wood=mat('#8a5a36',.1),straw=mat('#dcb468',.1),rope=mat('#7a4a2c',.1),sack=mat('#d8c08c',.08),red=mat('#d8483e',.1),ink=mat('#3a2630');
 const P=sPart(S,0,1);seg(P,r([22,47]),r([22,16]),1.6,wood);
 const A=sPart(S,1);seg(A,r([10,25]),r([34,25]),1.4,wood);for(const x of[10,34])ell(A,r([x,25]),2,2,straw);
 const B=sPart(S,2,2);ell(B,r([22,30]),6.5,8.5,straw);for(const yy of[24,35]){const q=r([22,yy]);recolor(B,(x,y)=>Math.abs(y+.5-q[1]-(x+.5-q[0])*Math.tan(a))<.8,rope,2)}
 ell(B,r([22,29]),2.6,2.6,red,2);put(B,...r([22,29]),mat('#fff3ea'),3);
 const H=sPart(S,3,2);ell(H,r([22,14]),5.6,5.3,sack);const e=r([22,14]);for(const[dx,dy]of[[-3,-1],[-2,0],[-3,0],[-2,-1],[2,-1],[3,0],[2,0],[3,-1]])put(H,e[0]+dx,e[1]+dy,ink,2);
 for(const dx of[-1,0,1])put(H,e[0]+dx,e[1]+3,ink,2);
 return sDone(S)}
function fenceSpr(){const S=sp(52,30),w=mat('#9a6a42',.1);
 const Rl=sPart(S,0);seg(Rl,[4,13],[48,13],1.3,w);seg(Rl,[4,20],[48,20],1.3,w);
 for(const x of[6,26,46]){const P=sPart(S,1,2);poly(P,[[x-2,26],[x-2,9],[x,6],[x+2,9],[x+2,26]],w);put(P,x,13,mat('#5a3a26'),2);put(P,x,20,mat('#5a3a26'),2)}
 return sDone(S)}
function signSpr(){const S=sp(24,28),w=mat('#9a6a42',.1),b=mat('#c79a62',.09);
 const P=sPart(S,0,2);seg(P,[12,26],[12,12],1.3,w);
 const B=sPart(S,1,2);poly(B,[[3,5],[17,5],[21.5,9.5],[17,14],[3,14]],b);for(const y of[8,11])for(let x=6;x<16;x++)if((x+y)%5)setT(B,x,y,b,1);
 return sDone(S)}
function coinSpr(rx){const S=sp(12,12),g=mat('#f2c14a',.11),P=sPart(S,0);ell(P,[6,6],Math.max(.7,rx),3.6,g);if(rx>2)for(let y=4;y<8;y++)setT(P,6,y,g,4);return sDone(S)}
