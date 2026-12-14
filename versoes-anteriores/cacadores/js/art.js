'use strict';
/* ===== Personagens em camadas ===== */
const CW=32,CH=40;
const ARMC={tunica:'#5f8a6a',couro:'#6e4f33',placas:'#a9b5c4',manto:'#33407e',casaco:'#20272f',avental:'#6b4a33',veste:'#7a6a9a',farda:'#2b4a7a'};
function pose(anim,f){
 if(anim==='walk')return{b:[0,-1,0,-1][f],ph:[0,1,0,-1][f],atk:-1};
 if(anim==='attack')return{b:f===1?1:0,ph:0,atk:f};
 if(anim==='hurt')return{b:1,ph:0,atk:-1,hurt:1};
 return{b:f,ph:0,atk:-1};
}
function geo(d,P){
 const b=P.b,side=d==='right';let arms,legs;
 const T=side?{x:13,y:18+b,w:6,h:8}:{x:12,y:18+b,w:8,h:8};
 if(!side){
  const wh=P.atk>=0?[[21,12+b],[20,25+b],[21,23+b]][P.atk]:[20,24+b-P.ph];
  arms=[{sx:10,sy:19+b,hx:10,hy:24+b+P.ph},{sx:20,sy:19+b,hx:wh[0],hy:wh[1],wpn:1}];
  const lu=P.ph===1?2:0,ru=P.ph===-1?2:0;
  legs=[{hip:13,foot:13,top:26,bot:32-lu,bx:12},{hip:17,foot:17,top:26,bot:32-ru,bx:17}];
 }else{
  const wh=P.atk>=0?[[12,12+b],[21,22+b],[20,24+b]][P.atk]:[15+2*P.ph,24+b];
  arms=[{sx:14,sy:19+b,hx:14-2*P.ph,hy:24+b,far:1},{sx:15,sy:19+b,hx:wh[0],hy:wh[1],wpn:1}];
  legs=[{hip:14,foot:14-2*P.ph,top:26,bot:32,bx:14-2*P.ph,far:1},{hip:16,foot:16+2*P.ph,top:26,bot:32,bx:16+2*P.ph}];
 }
 return{T,arms,legs,b,side};
}
function armSeg(g,a,col,from=0,to=1){
 const n=Math.max(Math.abs(a.hx-a.sx),Math.abs(a.hy-a.sy),1);
 for(let i=Math.floor(from*n);i<=Math.round(to*n);i++){const t=i/n;g.r(Math.round(a.sx+(a.hx-a.sx)*t),Math.round(a.sy+(a.hy-a.sy)*t),2,2,col)}
}
function legRows(g,lg,y0,y1,col){for(let y=y0;y<=y1;y++){const t=(y-lg.top)/Math.max(1,lg.bot-lg.top);g.r(Math.round(lg.hip+(lg.foot-lg.hip)*t),y,2,1,col)}}
function drawLeg(g,lg,pants,boot,side){
 legRows(g,lg,lg.top,lg.bot,pants);
 if(side){g.r(lg.foot,lg.bot+1,3,2,boot);g.r(lg.foot,lg.bot+3,4,1,boot)}
 else g.r(lg.bx,lg.bot+1,3,3,boot);
}
function eye(g,x,y,L,P){
 const iris=L.glow?L.aff:(L.eyeC||'#3a2b4a'),lash='#1a1220';
 if(P.hurt){g.r(x,y+1,2,1,lash);return}
 g.r(x,y,2,1,lash);g.p(x,y+1,iris);g.p(x+1,y+1,'#fbf8f0');g.r(x,y+2,2,1,L.glow?lt(L.aff,.25):dk(iris,.8));
}
function L_body(g,d,P,L){
 const G=geo(d,P),s=L.skin,sd=dk(s,.82),shirt='#7d7a72',pants=L.pants||'#3a3442',boot='#2d221c',side=G.side;
 for(const lg of G.legs)if(lg.far)drawLeg(g,lg,dk(pants,.8),dk(boot,.8),side);
 for(const a of G.arms)if(a.far){armSeg(g,a,sd);armSeg(g,a,dk(shirt,.8),0,.45)}
 for(const lg of G.legs)if(!lg.far)drawLeg(g,lg,pants,boot,side);
 const T=G.T;g.r(T.x,T.y,T.w,T.h,shirt);g.r(T.x+T.w-1,T.y,1,T.h,dk(shirt,.85));
 g.r(15,17+G.b,2,1,sd);
 const y0=7+G.b;
 g.r(12,y0,8,1,s);g.r(11,y0+1,10,8,s);g.r(12,y0+9,8,1,sd);
 if(d==='down'){
  g.r(20,y0+2,1,7,sd);g.r(10,y0+4,1,2,s);g.r(21,y0+4,1,2,sd);
  eye(g,13,y0+4,L,P);eye(g,17,y0+4,L,P);
  if(L.beard){g.r(12,y0+7,8,3,L.hairC);g.r(13,y0+8,6,2,dk(L.hairC,.8))}else{g.r(15,y0+8,2,1,dk(s,.68));g.p(12,y0+7,lt('#e88a7a',.3));g.p(19,y0+7,lt('#e88a7a',.3))}
  if(L.marks){g.p(12,y0+6,L.aff);g.p(19,y0+6,L.aff)}
 }else if(d==='up'){g.r(10,y0+4,1,2,sd);g.r(21,y0+4,1,2,sd)}
 else{g.r(11,y0+2,1,7,sd);g.r(14,y0+4,2,2,sd);eye(g,18,y0+4,L,P);g.p(19,y0+8,dk(s,.68));g.p(21,y0+5,s);if(L.beard)g.r(16,y0+7,5,3,L.hairC);if(L.marks)g.p(17,y0+6,L.aff)}
 for(const a of G.arms)if(!a.far){armSeg(g,a,s);armSeg(g,a,shirt,0,.45)}
}
function L_armor(g,d,P,L){
 const G=geo(d,P),T=G.T,A=L.armor,c=L.armorC||ARMC[A],sh=dk(c,.76),hl=lt(c,.22),gold=L.trim||'#d8b04a',belt='#4a3020';
 const sl={tunica:.45,couro:.8,placas:.8,manto:.85,casaco:.8,avental:.45,veste:.85,farda:.8}[A];
 for(const a of G.arms)if(a.far)armSeg(g,a,sh,0,sl);
 if(A==='placas')for(const lg of G.legs)legRows(g,lg,lg.top+3,lg.bot,lg.far?sh:c);
 if(A==='casaco'&&d==='up')for(let k=0;k<6;k++)g.r(T.x,T.y+8+k,T.w,1,k===5?sh:c);
 if(A==='casaco'&&G.side)for(let k=0;k<6;k++)g.r(T.x-1-(k>>1)-Math.abs(P.ph)*(k>>2),T.y+8+k,3,1,c);
 g.r(T.x,T.y,T.w,T.h,c);g.r(T.x+T.w-1,T.y,1,T.h,sh);g.r(T.x,T.y,1,T.h,hl);
 if(A!=='manto'&&A!=='veste'){g.r(T.x,T.y+6,T.w,1,belt);if(d==='down')g.r(15,T.y+6,2,1,gold)}
 if(A==='tunica'||A==='avental'){g.r(T.x,T.y+8,T.w,1,c);if(d==='down'){g.p(15,T.y,L.skin);g.p(16,T.y,L.skin)}}
 if(A==='avental'&&d!=='up'){g.r(G.side?T.x+2:T.x+1,T.y+2,G.side?4:T.w-2,9,'#4a3a2c');g.r(G.side?T.x+2:T.x+1,T.y+2,G.side?4:T.w-2,1,'#5d4a38')}
 if(A==='couro'){
  if(!G.side)for(let i=0;i<6;i++)g.p(T.x+1+i,T.y+i,sh);
  if(G.side)g.r(14,T.y-1,4,3,sh);else{g.r(9,T.y-1,3,3,sh);g.r(20,T.y-1,3,3,sh)}
  if(d==='down'){g.r(T.x,T.y+8,2,4,c);g.r(T.x+T.w-2,T.y+8,2,4,sh)}
 }
 if(A==='placas'){
  g.r(T.x+1,T.y+3,T.w-2,1,sh);g.r(T.x+1,T.y+1,2,1,'#e6edf5');
  if(G.side){g.r(13,T.y-1,5,3,c);g.r(13,T.y-1,5,1,'#e6edf5')}
  else{g.r(9,T.y-1,4,3,c);g.r(9,T.y-1,4,1,'#e6edf5');g.r(19,T.y-1,4,3,c);g.r(19,T.y-1,4,1,'#e6edf5');g.r(19,T.y+1,4,1,sh)}
  if(d==='down')g.r(15,T.y+2,2,2,gold);
 }
 if(A==='manto'||A==='veste'){
  if(d==='down')g.r(15,T.y,2,T.h,gold);
  for(let k=0;k<8;k++){const yy=T.y+8+k-G.b,ex=Math.floor(k/3),sw=k>4?P.ph:0;g.r(T.x-ex+sw,yy,T.w+ex*2,1,k===7?gold:(k%3===2?sh:c))}
  if(d==='up')g.r(15,T.y,2,3,gold);
 }
 if(A==='farda'){if(d==='down'){g.r(14,T.y,4,1,gold);g.r(15,T.y+1,2,4,gold);g.r(T.x+1,T.y+1,1,1,gold);g.r(T.x+T.w-2,T.y+1,1,1,gold)}
  if(!G.side){g.r(9,T.y-1,4,2,gold);g.r(19,T.y-1,4,2,gold)}}
 if(A==='casaco'){
  const trim=L.trim||'#c23a5e';
  if(d==='down'){
   g.r(15,T.y,2,T.h,'#151b21');g.r(14,T.y,1,T.h,trim);g.r(17,T.y,1,T.h,trim);
   g.r(11,T.y-2,2,3,c);g.r(19,T.y-2,2,3,sh);
   for(let k=0;k<6;k++){const yy=T.y+8+k;g.r(T.x,yy,2,1,c);g.r(T.x+T.w-2,yy,2,1,sh)}
  }else if(d==='up'){g.r(11,T.y-2,10,2,c);g.r(15,T.y+8,2,6,sh)}
  else{g.r(17,T.y-2,2,3,c);g.r(T.x+T.w-1,T.y,1,T.h,trim)}
 }
 for(const a of G.arms)if(!a.far){
  armSeg(g,a,c,0,sl);if(A==='placas'||A==='couro')armSeg(g,a,A==='placas'?'#e6edf5':sh,sl-.15,sl);
  if(A==='casaco')armSeg(g,a,'#1b1f24',.82,1);
  if(A==='manto'||A==='veste')armSeg(g,a,gold,sl,sl);
 }
}
function L_cape(g,d,P,L){
 if(!L.cape)return;const c=L.cape,sh=dk(c,.72),b=P.b,ph=P.ph;
 if(d==='down'){for(let y=18+b;y<=31;y++)g.r(9,y,14,1,y>28?sh:c)}
 else if(d==='up'){
  for(let y=17+b,k=0;y<=31;y++,k++){const w=12+(k>8?2:0),x=10-(k>8?1:0)+(k>10?ph:0);g.r(x,y,w,1,c);g.p(x+3,y,sh);g.p(x+w-4,y,sh)}
  g.r(9+ph,32,14,1,sh);g.r(11,17+b,10,1,lt(c,.18));
 }else{for(let y=18+b,k=0;y<=31;y++,k++){const bk=Math.floor(k*.4)+(ph?Math.floor(k/4):0);g.r(12-bk,y,3+bk,1,k%4===3?sh:c)}}
}
function L_hair(g,d,P,L){
 if(L.bald)return;
 const c=L.hairC,sh=dk(c,.7),hl=lt(c,.4),y=5+P.b,H=L.hair;
 g.r(12,y,8,1,c);g.r(11,y+1,10,1,c);g.r(10,y+2,12,2,c);
 if(d==='down'){
  const fr=[2,3,2,1,2,3,2,1,2,3,2,2];for(let x=10;x<22;x++)g.r(x,y+4,1,fr[x-10],x>17?sh:c);
  g.r(10,y+4,1,6,c);g.r(21,y+4,1,6,sh);g.r(13,y+1,4,1,hl);g.p(12,y+2,hl);
 }else if(d==='up'){g.r(10,y+4,12,8,c);g.r(11,y+12,10,1,sh);g.r(11,y+9,10,3,sh);g.r(13,y+1,5,1,hl)}
 else{g.r(10,y+4,7,7,c);g.r(17,y+4,4,1,c);g.r(18,y+5,3,1,c);g.r(10,y+9,5,2,sh);g.r(13,y+1,5,1,hl)}
 if(H==='espetado'){
  for(const sx of[11,14,17,20]){g.r(sx,y-1,2,1,c);g.p(sx+(d==='right'?-1:0),y-2,c)}
  if(d==='right'){g.r(8,y+2,2,2,c);g.p(7,y+3,c);g.r(8,y+5,2,2,sh);g.p(7,y+6,sh)}
  else{g.p(9,y+3,c);g.p(8,y+2,c);g.p(22,y+3,sh);g.p(23,y+2,sh)}
 }
 if(H==='longo'){
  if(d==='down'){g.r(9,y+4,2,13,c);g.r(21,y+4,2,13,sh)}
  else if(d==='up'){g.r(10,y+12,12,7,c);g.r(10,y+17,12,2,sh)}
  else{g.r(9,y+4,5,14,c);g.r(9,y+14,5,4,sh)}
 }
 if(H==='rabo'){
  const sw=P.ph;
  if(d==='down')g.r(22,y+3,2,8,sh);
  else if(d==='up'){g.r(15,y+11,2,9,c);g.r(14+sw,y+16,3,4,sh);g.r(15,y+11,2,1,'#d8b04a')}
  else{g.r(7-sw,y+4,3,3,c);g.r(6-sw,y+7,3,7,c);g.r(6-sw,y+11,3,3,sh);g.p(9,y+4,'#d8b04a')}
 }
}
function L_head(g,d,P,L){
 const y=5+P.b,y0=7+P.b,H=L.head;if(!H)return;
 if(H==='capuz'){
  const c=L.hoodC||'#3f6b3a',sh=dk(c,.72),hl=lt(c,.2);
  if(d==='down'){g.r(12,y-1,8,1,c);g.r(10,y,12,3,c);g.r(13,y,5,1,hl);g.r(9,y+3,2,10,c);g.r(21,y+3,2,10,sh);g.r(10,y+3,12,1,sh);g.r(9,y+12,14,2,c)}
  else if(d==='up'){g.r(12,y-1,8,1,c);g.r(10,y,12,13,c);g.r(10,y+9,12,4,sh);g.r(13,y,5,1,hl);g.r(15,y+13,2,3,sh)}
  else{g.r(12,y-1,7,1,c);g.r(10,y,11,3,c);g.r(9,y+3,7,10,c);g.r(9,y+8,6,5,sh);g.r(19,y+1,2,3,sh);g.r(13,y,5,1,hl);g.r(9,y+12,10,2,c)}
 }else if(H==='chapeu'){
  const c=L.hatC||'#3b2d6b',sh=dk(c,.7),gold=L.trim||'#d8b04a',tilt=d==='right'?-1:1;
  g.r(d==='right'?8:7,y+3,d==='right'?16:18,2,c);g.r(d==='right'?8:7,y+4,d==='right'?16:18,1,sh);g.r(10,y+2,12,1,gold);
  for(let k=0;k<7;k++){const w=Math.max(2,Math.round(10-k*1.35)),x=16-Math.ceil(w/2)+(k>3?(k-3)*tilt:0);g.r(x,y+1-k,w,1,k%3===2?sh:c)}
  g.p(16+4*tilt,y-6,gold);
 }else if(H==='mascara'){
  const c=L.maskC||'#7a1f2e',sh=dk(c,.72),ph=P.ph;
  if(d==='down'){g.r(11,y0+7,10,3,c);g.r(11,y0+7,10,1,lt(c,.15));g.r(21,y0+9,2,6+Math.abs(ph),sh)}
  else if(d==='up'){g.r(11,y0+8,10,2,c);g.r(15,y0+8,2,2,sh);g.r(14+ph,y0+10,2,6,c);g.r(17-ph,y0+10,2,5,sh)}
  else{g.r(15,y0+7,7,3,c);g.r(9-ph,y0+8,6,2,c);g.r(7-ph,y0+9,3,2,sh)}
 }else if(H==='elmo'){
  const c='#9aa6b6',sh=dk(c,.7);
  if(d==='down'){g.r(11,y,10,5,c);g.r(10,y+2,12,3,c);g.r(11,y+4,10,1,sh);g.r(15,y-2,2,3,'#c23a3a')}
  else if(d==='up'){g.r(10,y,12,9,c);g.r(10,y+7,12,2,sh);g.r(15,y-2,2,3,'#c23a3a')}
  else{g.r(10,y,11,5,c);g.r(10,y+4,7,5,c);g.r(12,y-2,3,3,'#c23a3a')}
 }
}
const ANG={down:{i:-70,a:[-125,75,35]},up:{i:-70,a:[105,-85,-55]},right:{i:-50,a:[-145,20,50]}};
function L_weapon(g,d,P,L){
 const W=L.weapon;if(!W)return;
 const G=geo(d,P),a=G.arms.find(x=>x.wpn),gx=a.hx+1,gy=a.hy+1;
 const deg=P.atk>=0?ANG[d].a[P.atk]:ANG[d].i+P.ph*6,r=deg*Math.PI/180,ux=Math.cos(r),uy=Math.sin(r),px=-uy,py=ux;
 const at=(t,o=0)=>[gx+ux*t+px*o,gy+uy*t+py*o];
 const blade=L.bladeC||'#e6ecf3';
 if(W==='espada'){
  g.line(...at(-3),...at(-1),'#5a3a22');g.p(...at(-4),'#d8b04a');
  g.line(...at(0,-2),...at(0,2),'#d8b04a');
  g.line(...at(1),...at(12),blade);g.line(...at(2,1),...at(11,1),dk(blade,.62));
 }else if(W==='cajado'){
  g.line(...at(-7),...at(10),'#6b4a2a');g.p(...at(10,-1),'#d8b04a');g.p(...at(10,1),'#d8b04a');
  const[ox,oy]=at(12);g.r(Math.round(ox)-1,Math.round(oy)-1,3,3,L.aff);g.p(Math.round(ox)-1,Math.round(oy)-1,'#ffffff');
 }else if(W==='martelo'){
  g.line(...at(-2),...at(8),'#6a4428');for(let o=-2;o<=2;o++)g.line(...at(7,o),...at(10,o),'#8d939c');
 }else if(W==='arco'){
  const face={down:90,up:-90,right:0}[d],aim=(P.atk>=0?face:(d==='right'?25:0))*Math.PI/180,ax=Math.cos(aim),ay=Math.sin(aim),bx=-ay,by=ax;
  const pull=P.atk===0?3:P.atk===1?0:1,cx=gx+ax*2,cy=gy+ay*2;
  for(let t=-6;t<=6;t++){const bend=2.5*(1-(t/6)**2);g.p(cx+bx*t+ax*bend,cy+by*t+ay*bend,Math.abs(t)>4?'#b07c45':'#7a4f2a')}
  g.line(cx+bx*-6,cy+by*-6,cx-ax*pull,cy-ay*pull,'#efe9da');g.line(cx-ax*pull,cy-ay*pull,cx+bx*6,cy+by*6,'#efe9da');
  if(P.atk===0){g.line(cx-ax*pull,cy-ay*pull,cx+ax*6,cy+ay*6,'#d9cfb8');g.p(cx+ax*7,cy+ay*7,'#cfd8e3')}
 }else if(W==='adagas'){
  const dag=(hx,hy,dg)=>{const rr=dg*Math.PI/180,vx=Math.cos(rr),vy=Math.sin(rr);g.line(hx-vx*2,hy-vy*2,hx,hy,'#3a2a20');g.p(hx-vy,hy+vx,'#9a9aa5');g.p(hx+vy,hy-vx,'#9a9aa5');g.line(hx+vx,hy+vy,hx+vx*6,hy+vy*6,blade)};
  dag(gx,gy,deg);
  const o=G.arms.find(x=>!x.wpn);if(d!=='up'||true)dag(o.hx+1,o.hy+1,P.atk===1?-60:100);
 }
}
const LAYERS={body:L_body,armor:L_armor,cape:L_cape,hair:L_hair,head:L_head,weapon:L_weapon};
const ORDER={down:['cape','body','armor','hair','head','weapon'],up:['weapon','body','armor','cape','hair','head'],right:['cape','body','armor','hair','head','weapon']};
const ANIMS={idle:2,walk:4,attack:3,hurt:1};
function renderFrame(L,d,anim,f,only){
 const c=mk(CW,CH),g=painter(c.getContext('2d')),P=pose(anim,f),dd=d==='left'?'right':d;
 for(const n of ORDER[dd])if(!only||only===n)LAYERS[n](g,dd,P,L);
 let out=c;if(d==='left')out=mirror(c);
 return outline(out);
}
const _fc=new Map();
function frames(L){
 const k=JSON.stringify(L);let F=_fc.get(k);
 if(!F){F={};for(const d of['down','up','right','left']){F[d]={};for(const a in ANIMS){F[d][a]=[];for(let f=0;f<ANIMS[a];f++)F[d][a].push(renderFrame(L,d,a,f))}}_fc.set(k,F)}
 return F;
}

/* ===== Monstros ===== */
function wolfSpr(f){
 const c=mk(30,22),g=painter(c.getContext('2d')),B='#7b808c',S='#4f535e',H='#a7acb6',D='#2f323a',a=f?1:-1;
 g.r(9-a,14,2,6,S);g.r(20+a,14,2,6,S);
 g.line(5,10,1,6+f,B);g.p(0,5+f,H);g.p(1,5+f,H);
 ellipsePix(g,13,11,9,4.5,(dx,dy)=>dy<-.35?H:dy>.4?S:B);
 for(let x=7;x<20;x+=2)g.p(x,7,S);
 ellipsePix(g,22,8,5,4,(dx,dy)=>dx+dy<-.5?H:B);
 g.r(26,8,3,3,B);g.p(28,8,D);g.r(26,10,3,1,S);
 g.r(20,3,2,2,S);g.r(23,3,2,2,B);g.p(23,2,B);
 g.p(24,7,'#ffd34a');
 g.r(7+a,14,2,7,B);g.r(18-a,14,2,7,B);g.r(7+a,20,3,1,D);g.r(18-a,20,3,1,D);
 return outline(c,'#141519');
}
function shroomSpr(f){
 const c=mk(18,20),g=painter(c.getContext('2d')),sq=f?1:0;
 g.r(6,10+sq,6,7-sq,'#e9dcc0');g.r(10,10+sq,2,7-sq,'#c9b994');g.r(5,17,3,1,'#a89870');g.r(10,17,3,1,'#a89870');
 g.p(7,13,'#1b1020');g.p(10,13,'#1b1020');g.r(8,15,2,1,'#8a6a5a');
 ellipsePix(g,9,8+sq,8+sq,5.5-sq*.5,(dx,dy)=>dy>.45?null:dy>.15?'#7a2a2a':dx+dy<-.4?'#d4564a':'#b23a35');
 g.r(5,5+sq,2,2,'#f3e6cf');g.p(11,4+sq,'#f3e6cf');g.r(12,7+sq,2,1,'#f3e6cf');g.p(3,8+sq,'#f3e6cf');
 return outline(c,'#160c0c');
}
function boarSpr(f){
 const c=mk(42,30),g=painter(c.getContext('2d')),B='#5a3a2a',D='#3b261b',H='#7a5038',l=f?1:-1;
 g.r(9-l,20,4,7,D);g.r(25+l,20,4,7,D);
 ellipsePix(g,18,15,14,8,(dx,dy)=>dy<-.4?H:dy>.45?D:B);
 for(let x=7;x<27;x+=3)g.line(x,8,x-1,4,'#2a1a12');
 ellipsePix(g,31,16,7,6,(dx,dy)=>dx+dy<-.5?H:B);
 g.r(36,16,5,5,'#8a5a44');g.p(39,17,'#2a1a12');g.p(39,19,'#2a1a12');
 g.p(35,21,'#efe5cf');g.p(36,20,'#efe5cf');g.p(37,19,'#efe5cf');g.p(37,18,'#efe5cf');
 g.r(32,13,2,1,'#ff4a3a');g.r(28,8,3,3,D);
 g.line(13,11,19,15,'#8a5a44');
 g.r(7+l,20,4,8,B);g.r(23-l,20,4,8,B);g.r(7+l,27,4,1,'#1c120c');g.r(23-l,27,4,1,'#1c120c');
 return outline(c,'#120c08');
}
function impSpr(f){
 const c=mk(22,20),g=painter(c.getContext('2d')),cy=f?12:11,rx=f?7:6,ry=f?5:6;
 g.r(2,cy-4,3,4,'#26152f');g.p(1,cy-5,'#26152f');g.p(4,cy-6,'#26152f');
 ellipsePix(g,11,cy,rx,ry,(dx,dy)=>dx+dy<-.6?'#5d3a72':dy>.45?'#25142e':'#3c2349');
 const hy=cy-ry;g.p(8,hy,'#e4d8bf');g.p(7,hy-1,'#e4d8bf');g.p(13,hy,'#e4d8bf');g.p(14,hy-1,'#e4d8bf');
 g.r(12,cy-1,2,1,'#ff5148');g.r(15,cy-1,2,1,'#ff5148');
 g.r(13,cy+2,4,1,'#14070f');g.p(14,cy+2,'#f1e7d2');g.p(16,cy+2,'#f1e7d2');
 g.r(8,cy+ry,2,1,'#25142e');g.r(13,cy+ry,2,1,'#25142e');
 return outline(c,'#0d0610');
}
function bruteSpr(f){
 const c=mk(32,34),g=painter(c.getContext('2d')),B='#2f2236',S='#1c1322',H='#4a3757',K='#ff3b7a',l=f?1:-1;
 g.r(10+l,25,4,6,S);g.r(17-l,25,4,6,S);g.r(9+l,31,6,2,'#150e19');g.r(16-l,31,6,2,'#150e19');
 g.r(7,14,4,11,S);
 ellipsePix(g,15,18,10,9,(dx,dy)=>dx+dy<-.7?H:dy>.5?S:B);
 ellipsePix(g,23,10,5,4.5,(dx,dy)=>dx+dy<-.6?H:B);
 g.line(20,7,18,3,'#d9ccb0');g.p(17,2,'#d9ccb0');g.line(25,6,27,2,'#d9ccb0');g.p(28,1,'#d9ccb0');
 g.r(24,9,2,1,'#ff5050');g.r(27,9,1,1,'#ff5050');
 g.r(23,13,5,1,'#120a16');g.p(24,14,'#efe3cc');g.p(26,14,'#efe3cc');
 g.r(20,16,5,10+f,B);g.r(20,16,1,10,H);g.p(20,27+f,'#d9ccb0');g.p(22,27+f,'#d9ccb0');g.p(24,27+f,'#d9ccb0');
 g.line(10,14,14,20,K);g.line(14,20,12,24,K);g.line(17,12,19,16,K);
 return outline(c,'#0a060c');
}
function guardSpr(f){
 const c=mk(56,58),g=painter(c.getContext('2d')),B='#4a4458',S='#2c2836',H='#6a6380',K='#ff4fd0',l=f?1:-1;
 g.r(16+l,42,8,12,S);g.r(32-l,42,8,12,S);g.r(15+l,53,10,3,'#1a1720');g.r(31-l,53,10,3,'#1a1720');
 const shard=(x,y,h,col)=>{for(let k=0;k<h;k++){const w=Math.max(1,Math.round((h-k)/h*4));g.r(x-Math.floor(w/2),y-k,w,1,k<2?dk(col,.7):col)}g.p(x,y-h+1,'#ffd9f6')};
 shard(13,20,10,'#b04bff');shard(43,20,10,'#b04bff');shard(9,24,7,'#8a2fd1');shard(47,24,7,'#8a2fd1');
 g.r(6,22,8,18,S);g.r(6,22,2,18,H);g.r(42,22,8,18,B);g.r(48,22,2,18,S);
 g.r(5,39,10,7,B);g.r(41,39,10,7,B);g.r(5,39,10,1,H);g.r(41,39,10,1,H);
 ellipsePix(g,28,30,16,14,(dx,dy)=>dx+dy<-.7?H:dy>.5?S:B);
 g.line(18,26,24,32,K);g.line(24,32,21,38,K);g.line(36,22,33,30,K);g.line(38,34,34,40,dk(K,.8));
 ellipsePix(g,28,30,4,4,(dx,dy)=>dx*dx+dy*dy<.3?'#ffffff':K);
 ellipsePix(g,28,13,7,6,(dx,dy)=>dx+dy<-.6?H:B);
 g.line(22,10,17,3,'#d9ccb0');g.line(17,3,16,6,'#d9ccb0');g.line(34,10,39,3,'#d9ccb0');g.line(39,3,40,6,'#d9ccb0');
 g.r(24,13,3,1,K);g.r(30,13,3,1,K);g.r(25,17,6,1,'#140e18');
 return outline(c,'#09070c');
}
const MSPR={};
function buildMonsterArt(){
 const def={lobo:[wolfSpr,15,21],cogumelo:[shroomSpr,9,18],javali:[boarSpr,21,28],diabrete:[impSpr,11,18],brutamonte:[bruteSpr,16,33],guardiao:[guardSpr,28,56]};
 for(const k in def){const[fn,ax,ay]=def[k];const fr=[fn(0),fn(1)];MSPR[k]={fr,frL:fr.map(mirror),ax,ay}}
}

/* ===== Cenário ===== */
function treeSpr(v){
 const c=mk(40,48),g=painter(c.getContext('2d'));
 g.r(17,30,6,15,'#5b3b25');g.r(21,30,2,15,'#3f2818');g.r(15,43,10,2,'#4a2f1d');
 const pal=v===1?['#163a2d','#1f5039','#2c6744','#4c8a55']:v===2?['#4a2a18','#7a3f1f','#b5602a','#e0954a']:['#1f4a2c','#2e6b3a','#4a8f45','#7cb85a'];
 if(v!==1){const C=[[20,15,12],[11,22,8],[29,22,8],[20,25,9]];
  for(let y=0;y<38;y++)for(let x=0;x<40;x++){if(!C.some(([cx,cy,r])=>(x-cx)**2+(y-cy)**2<=r*r))continue;
   const nx=(x-20)/14,ny=(y-18)/14,b=-(nx*.6+ny*.8)+(vnoise(x/3+v*9,y/3)-.5)*.7+(hash(x,y)-.5)*.2;
   g.p(x,y,pal[b>.5?3:b>.05?2:b>-.4?1:0])}}
 else{for(let t=0;t<4;t++){const ay=2+t*7,hw=6+t*3;for(let y=ay;y<=ay+11;y++){const w=Math.round((y-ay)/11*hw);
   for(let x=20-w;x<=20+w;x++){const b=(20-x)/(hw+1)*.9-(y-ay)/12*.5+(hash(x,y)-.5)*.3;g.p(x,y,pal[b>.45?3:b>0?2:b>-.45?1:0])}}}}
 return outline(c,'#0e1f17');
}
function houseSpr(W,roof,wall='#d8cbb0',banner){
 const H=60,c=mk(W,H),g=painter(c.getContext('2d')),beam='#5a3a24',st='#77767f',stS='#5b5a63',m=W/2;
 g.r(6,30,W-12,26,wall);g.r(W-18,30,12,26,dk(wall,.87));
 g.r(6,30,W-12,2,beam);g.r(6,30,2,26,beam);g.r(W-8,30,2,26,beam);g.r(m-1,30,2,26,beam);
 if(W>70){g.r(Math.round(W*.25)-1,30,2,26,beam);g.r(Math.round(W*.75)-1,30,2,26,beam)}
 g.line(8,50,13,34,beam);g.line(W-9,50,W-14,34,beam);
 g.r(5,52,W-10,5,st);for(let x=8;x<W-6;x+=6)g.p(x,54,stS);g.r(5,56,W-10,1,stS);
 g.r(m-5,40,10,16,'#4a2c1a');g.r(m-4,39,8,1,'#4a2c1a');g.r(m-1,41,1,15,'#36200f');g.p(m+2,48,'#d8b04a');g.r(m-6,39,1,17,beam);g.r(m+5,39,1,17,beam);
 const wins=W>70?[12,W*.25+6,W*.75-16,W-22]:[11,W-21];
 for(let wx of wins){wx=Math.round(wx);g.r(wx,36,10,8,beam);g.r(wx+1,37,8,6,'#ffcf6b');g.r(wx+5,37,1,6,beam);g.r(wx+1,40,8,1,beam);g.r(wx+1,37,3,1,'#fff1c2')}
 for(let y=4;y<=31;y++){const k=(y-4)/27,w=Math.round(W-24+k*20),x=Math.round(m-w/2),dark=(y-4)%4===3;
  g.r(x,y,w,1,dark?dk(roof,.72):roof);g.r(x,y,Math.round(w*.42),1,dark?dk(roof,.85):lt(roof,.14));
  if(!dark)for(let xx=x+((y>>2)&1)*3;xx<x+w;xx+=6)g.p(xx,y,dk(roof,.8))}
 g.r(13,3,W-26,2,dk(roof,.58));g.r(4,31,W-8,1,'#2a1d16');g.r(8,32,W-16,1,'#8f846c');
 g.r(W-22,0,7,10,st);g.r(W-21,0,5,1,'#2b2b30');g.r(W-17,1,2,9,stS);
 if(banner){for(const bx of[Math.round(W*.25)-4,Math.round(W*.75)-4]){g.r(bx,32,8,14,banner);g.r(bx,32,8,1,'#d8b04a');g.p(bx+3,38,'#d8b04a');g.p(bx+4,38,'#d8b04a');g.p(bx+3,39,'#fff1c2');g.r(bx,46,3,1,banner);g.r(bx+5,46,3,1,banner)}
  g.r(m-14,33,28,6,'#3a2616');g.r(m-13,34,26,4,'#6b4a2a');for(let i=0;i<10;i++)g.p(m-11+i*2.4,36,'#e8dcc0')}
 return outline(c,'#17110d');
}
function pedestalSpr(){const c=mk(32,24),g=painter(c.getContext('2d'));
 g.r(4,16,24,6,'#6c6b75');g.r(4,16,24,1,'#9a99a3');g.r(4,21,24,1,'#4d4c56');g.r(24,16,4,6,'#5b5a64');
 g.r(8,10,16,6,'#7a7984');g.r(8,10,16,1,'#a8a7b1');g.r(21,10,3,6,'#64636d');
 g.r(11,3,10,7,'#8a8994');g.r(11,3,10,1,'#b9b8c2');g.r(19,3,2,7,'#6a6973');
 for(const[x,y]of[[13,6],[15,7],[17,6],[12,13],[19,13]])g.p(x,y,'#7fe8ff');
 return outline(c,'#16151b')}
function crystalSpr(a='#c8fbff',b='#eaffff',d='#3fb6d9',o='#0e3a4a'){const c=mk(12,18),g=painter(c.getContext('2d'));
 for(let y=0;y<16;y++){const w=y<6?Math.round((y+1)/6*5):Math.round((16-y)/10*5);for(let x=6-w;x<6+w;x++)g.p(x,y+1,x<5?a:x===5?b:d)}
 return outline(c,o)}
function torchSpr(){const c=mk(8,26),g=painter(c.getContext('2d'));
 g.r(3,6,2,20,'#5b3b25');g.r(4,6,1,20,'#3f2818');g.r(1,4,6,2,'#3b3b42');g.r(1,2,1,2,'#3b3b42');g.r(6,2,1,2,'#3b3b42');
 return outline(c,'#141214')}
function forgeSpr(){const c=mk(30,30),g=painter(c.getContext('2d'));
 g.r(3,8,24,20,'#6c6b75');g.r(3,8,24,2,'#9a99a3');for(let y=12;y<28;y+=4)for(let x=3+(y%8?0:3);x<27;x+=6)g.r(x,y,1,4,'#4d4c56');
 g.r(9,16,12,10,'#2a1410');g.r(10,18,10,8,'#ff7a2a');g.r(11,20,8,6,'#ffc04a');g.r(13,22,4,4,'#fff0a0');
 g.r(10,0,10,8,'#5b5a64');g.r(10,0,10,1,'#8a8994');
 return outline(c,'#141218')}
function anvilSpr(){const c=mk(16,12),g=painter(c.getContext('2d'));
 g.r(1,2,14,3,'#5d636e');g.r(1,2,14,1,'#9aa2ae');g.r(0,2,2,2,'#5d636e');g.r(5,5,6,3,'#454a53');g.r(3,8,10,3,'#3a3e46');
 return outline(c,'#121317')}
function stallSpr(awn='#b8402f'){const c=mk(40,34),g=painter(c.getContext('2d'));
 g.r(4,8,2,24,'#5b3b25');g.r(34,8,2,24,'#5b3b25');
 g.r(2,20,36,10,'#7a5236');g.r(2,20,36,2,'#9a6c48');
 for(const[x,col]of[[6,'#e05a4a'],[10,'#f0c04a'],[14,'#8ac25a'],[20,'#7fe8ff'],[25,'#e05a4a'],[30,'#c38aff']]){g.r(x,17,3,3,col);g.p(x,17,lt(col,.5))}
 for(let x=1;x<39;x++)for(let y=2;y<9;y++)g.p(x,y,((x>>2)&1)?awn:'#efe3c8');
 for(let x=1;x<39;x+=4)g.r(x,9,2,2,awn);
 return outline(c,'#17110d')}
function boardSpr(){const c=mk(26,30),g=painter(c.getContext('2d'));
 g.r(3,10,2,20,'#5b3b25');g.r(21,10,2,20,'#5b3b25');g.r(1,2,24,18,'#6b4a2a');g.r(1,2,24,2,'#8a6238');g.r(2,4,22,15,'#4e3620');
 for(const[x,y,col]of[[4,6,'#ffd24a'],[11,5,'#5aa7ff'],[17,7,'#5fd17a'],[5,12,'#ff9a3c'],[12,12,'#b77bff'],[18,13,'#5fd17a']]){g.r(x,y,5,5,lt(col,.35));g.r(x,y,5,1,col);g.p(x+2,y+2,'#6b5a40')}
 return outline(c,'#17110d')}
function nodeSpr(kind,full){const c=mk(18,14),g=painter(c.getContext('2d'));
 if(kind==='erva'){g.r(6,7,6,6,'#2e6b3a');g.p(4,9,'#3f8a45');g.p(13,9,'#3f8a45');g.line(9,12,7,5,'#3f8a45');g.line(9,12,12,4,'#3f8a45');g.line(9,12,9,3,'#4a9a4a');
  if(full){for(const[x,y]of[[7,4],[12,3],[9,2],[5,7],[13,6]]){g.p(x,y,'#8ff3ff');g.p(x+1,y,'#d8ffff')}}}
 else{ellipsePix(g,9,9,8,5,(dx,dy)=>dx+dy<-.5?'#9a99a3':dy>.3?'#4d4c56':'#75747e');
  if(full)for(const[x,y]of[[5,7],[9,6],[12,9],[7,10],[13,6]]){g.p(x,y,'#e8a04a');g.p(x+1,y,'#ffe0a0')}else g.r(4,10,10,3,'#4d4c56')}
 return outline(c,'#121214')}
function rockSpr(v){const c=mk(16,12),g=painter(c.getContext('2d'));
 ellipsePix(g,8,7,7-v,5-v*.5,(dx,dy)=>dx+dy<-.5?'#8a8994':dy>.3?'#4d4c56':'#6c6b75');return outline(c,'#141418')}
function signSpr(){const c=mk(20,22),g=painter(c.getContext('2d'));g.r(9,8,2,14,'#5b3b25');g.r(1,2,18,8,'#8a6238');g.r(1,2,18,1,'#a87a48');g.line(4,6,15,6,'#3a2616');g.line(4,6,6,4,'#3a2616');g.line(4,6,6,8,'#3a2616');return outline(c,'#17110d')}
function bannerSpr(col){const c=mk(14,40),g=painter(c.getContext('2d'));g.r(6,0,2,40,'#5b3b25');g.r(0,2,14,2,'#3b3b42');g.r(1,4,12,20,col);g.r(1,4,12,1,lt(col,.3));g.r(1,24,4,3,col);g.r(9,24,4,3,col);g.r(5,10,4,4,'#ffd9f6');g.p(6,11,col);return outline(c,'#120c14')}
function brazierSpr(){const c=mk(14,16),g=painter(c.getContext('2d'));g.r(5,8,4,8,'#3b3b42');g.r(1,4,12,5,'#4d4c56');g.r(1,4,12,1,'#75747e');return outline(c,'#0c0b0f')}
function chestSpr(open){const c=mk(18,14),g=painter(c.getContext('2d'));g.r(1,5,16,9,'#7a4a24');g.r(1,5,16,1,'#a66a36');g.r(1,9,16,1,'#d8b04a');g.r(8,8,2,3,'#d8b04a');
 if(open){g.r(1,0,16,4,'#5a3418');g.r(3,5,12,2,'#ffe08a')}else{g.r(1,1,16,4,'#8a5428');g.r(1,1,16,1,'#b8783e')}return outline(c,'#140c06')}
const ART={};
function buildArt(){
 buildMonsterArt();
 Object.assign(ART,{trees:[treeSpr(0),treeSpr(1),treeSpr(2)],pedestal:pedestalSpr(),crystal:crystalSpr(),crystalP:crystalSpr('#f0c8ff','#ffffff','#9a3fd1','#2a0e3a'),torch:torchSpr(),forge:forgeSpr(),anvil:anvilSpr(),
  stall:stallSpr(),board:boardSpr(),erva:[nodeSpr('erva',0),nodeSpr('erva',1)],minerio:[nodeSpr('min',0),nodeSpr('min',1)],rocks:[rockSpr(0),rockSpr(2)],sign:signSpr(),bannerP:bannerSpr('#6b2fa0'),brazier:brazierSpr(),chest:[chestSpr(0),chestSpr(1)]});
}
