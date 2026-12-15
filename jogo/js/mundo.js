/* Rank Zero — mundo: texturas do chão, objetos do cenário e geração dos mapas. */
'use strict';
/* chão: 0 grama,1 grama2,2 flores,3 terra,4 pedra,5 água,6 areia,7 roxo,8 roxo2,9 piso da fenda,10 piso2,11 piso com lava
   objetos: 1 árvore,2 árvore morta,3 pedra,4 arbusto,5 casa(âncora 2x2),6 parte da casa,7 fonte,8 fenda (entrada),9 cristal roxo,
   10 poste,11 parede da fenda,12 portal de saída,13 bigorna,14 braseiro,15 Cristal da Aurora */
const SOLID=new Set([1,2,3,4,5,6,7,8,9,10,11,13,14,15]);
const FLOOR_COL=['#5cb85a','#5cb85a','#5cb85a','#d1a467','#c9c2d6','#3d8ee8','#ecd59c','#5b3a7a','#583676','#3b3350','#363049','#3b3350'];

/* ---------- texturas ---------- */
let TILES=[];
function tileCanvas(type,v){
  const r=seeded(7+type*131+v*17);
  const c=document.createElement('canvas');c.width=Math.ceil((TW+2)*DPR);c.height=Math.ceil((TH+2)*DPR);
  const g=c.getContext('2d');g.scale(DPR,DPR);g.translate(1,1);
  g.beginPath();g.moveTo(TW/2,-.7);g.lineTo(TW+.9,TH/2);g.lineTo(TW/2,TH+.7);g.lineTo(-.9,TH/2);g.closePath();g.save();g.clip();
  g.fillStyle=FLOOR_COL[type];g.fillRect(-2,-2,TW+4,TH+4);
  const dot=(x,y,rx,ry,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()};
  const z=TW/64;
  if(type<=2){
    for(let i=0;i<5;i++)dot(r()*TW,r()*TH,(6+r()*8)*z,(3+r()*3)*z,r()<.5?'#64c262':'#54ad52');
    g.strokeStyle='#3f9a4a';g.lineWidth=1.2*z;
    for(let i=0;i<7;i++){const x=r()*TW,y=r()*TH;g.beginPath();g.moveTo(x,y);g.lineTo(x-2*z,y-4*z);g.moveTo(x,y);g.lineTo(x+1.5*z,y-4.5*z);g.stroke()}
    if(type===2)for(let i=0;i<4;i++){const x=TW*.2+r()*TW*.6,y=TH*.25+r()*TH*.5,col=['#ff8fb8','#fff27a','#ffffff','#9fd0ff'][Math.floor(r()*4)];
      for(let k=0;k<4;k++)dot(x+Math.cos(k*1.57)*1.6*z,y+Math.sin(k*1.57)*.9*z,1.4*z,1*z,col);dot(x,y,1*z,.8*z,'#ffb020')}
  }else if(type===3){for(let i=0;i<14;i++)dot(r()*TW,r()*TH,(1+r()*2)*z,(.7+r()*1.2)*z,r()<.5?'#b98c52':'#e2bb80');
    for(let i=0;i<2;i++)dot(r()*TW,r()*TH,2.2*z,1.4*z,'#9a9494')}
  else if(type===4){g.strokeStyle='#a9a1bb';g.lineWidth=1*z;
    for(let k=1;k<4;k++){g.beginPath();g.moveTo(TW/2-k*TW/8,k*TH/8);g.lineTo(TW-k*TW/8,TH/2+k*TH/8);g.stroke();g.beginPath();g.moveTo(TW/2+k*TW/8,k*TH/8);g.lineTo(k*TW/8,TH/2+k*TH/8);g.stroke()}
    for(let i=0;i<5;i++)dot(r()*TW,r()*TH,1.2*z,.8*z,'#ddd8e8')}
  else if(type===5){const o=v%2?6*z:0;g.strokeStyle='#8fd0ff';g.lineWidth=1.6*z;
    for(let i=0;i<4;i++){const x=(i*17*z+o)%TW,y=TH*.2+i*TH*.2;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+4*z,y-2*z,x+8*z,y);g.stroke()}
    dot(TW*.3,TH*.4,3*z,1.2*z,'#5aa4f0')}
  else if(type===6){for(let i=0;i<14;i++)dot(r()*TW,r()*TH,1.2*z,.8*z,r()<.5?'#d9c085':'#f7e7b8')}
  else if(type===7||type===8){for(let i=0;i<5;i++)dot(r()*TW,r()*TH,(6+r()*8)*z,(3+r()*3)*z,r()<.5?'#663f86':'#4e2f6a');
    g.strokeStyle='#ff5cf0';g.lineWidth=1*z;if(r()<.5){let x=r()*TW*.6+TW*.2,y=r()*TH*.6+TH*.2;g.beginPath();g.moveTo(x,y);for(let k=0;k<3;k++){x+=(r()-.5)*10*z;y+=(1+r()*3)*z;g.lineTo(x,y)}g.stroke()}
    if(r()<.7)dot(r()*TW,r()*TH,1.2*z,1.2*z,'#ff9cf5')}
  else{g.strokeStyle='#2c2640';g.lineWidth=1*z;
    for(let k=1;k<3;k++){g.beginPath();g.moveTo(TW/2-k*TW/6,k*TH/6);g.lineTo(TW-k*TW/6,TH/2+k*TH/6);g.stroke()}
    for(let i=0;i<6;i++)dot(r()*TW,r()*TH,(1+r()*2)*z,(.7+r()*1.2)*z,r()<.5?'#2c2640':'#4a4264');
    if(type===11){g.strokeStyle='#ff6b2d';g.lineWidth=2*z;let x=TW*.2,y=TH*.5;g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++){x+=TW*.13;y+=(r()-.5)*TH*.35;g.lineTo(x,y)}g.stroke();
      g.strokeStyle='#ffd26b';g.lineWidth=.8*z;g.stroke()}}
  g.restore();return c}
function buildTiles(){TILES=[];for(let t=0;t<12;t++)TILES[t]=[0,1,2].map(v=>tileCanvas(t,v))}

/* ---------- objetos ---------- */
function drawTree(x,y,v,T){const z=Z;shadowAt(x+4*z,y,22*z);
  cx.beginPath();cx.rect(x-4*z,y-26*z,8*z,26*z);fillOut('#7a4a2a');cx.fillStyle='#5a3420';cx.fillRect(x+1*z,y-25*z,2.5*z,24*z);
  const sway=Math.sin(T*1.3+x*.05)*1.5*z,cols=v%3===2?['#1d7f6a','#28a184','#4cc79e']:['#1f6e3a','#2f8f4a','#46b35c'];
  cx.beginPath();cx.arc(x+sway,y-44*z,20*z,0,7);cx.arc(x-12*z+sway,y-34*z,13*z,0,7);cx.arc(x+12*z+sway,y-35*z,13*z,0,7);fillOut(cols[0],2.2);
  cx.fillStyle=cols[1];cx.beginPath();cx.arc(x-3*z+sway,y-46*z,15*z,0,7);cx.arc(x-12*z+sway,y-36*z,9*z,0,7);cx.fill();
  cx.fillStyle=cols[2];cx.beginPath();cx.arc(x-7*z+sway,y-51*z,7*z,0,7);cx.fill();
  if(v%3===1){cx.fillStyle='#ff4d5e';for(const [a,b] of [[6,-40],[-10,-32],[2,-52],[13,-33]]){cx.beginPath();cx.arc(x+a*z+sway,y+b*z,2.4*z,0,7);cx.fill()}}}
function drawDead(x,y,T){const z=Z;shadowAt(x+3*z,y,16*z);cx.lineCap='round';
  for(const [w,c] of [[8,OUT],[5,'#4a2b4a']]){cx.strokeStyle=c;cx.lineWidth=w*z;line(x,y,x,y-30*z);line(x,y-22*z,x-12*z,y-36*z);line(x,y-28*z,x+11*z,y-42*z);line(x+5*z,y-35*z,x+15*z,y-34*z)}
  cx.globalCompositeOperation='lighter';glow(x-12*z,y-37*z,6*z,PINK,.6+Math.sin(T*3+x)*.3);glow(x+11*z,y-43*z,5*z,PINK,.6);cx.globalCompositeOperation='source-over'}
function drawRock(x,y){const z=Z;shadowAt(x+2*z,y,14*z);cx.beginPath();cx.moveTo(x-13*z,y);cx.quadraticCurveTo(x-14*z,y-14*z,x-2*z,y-16*z);cx.quadraticCurveTo(x+13*z,y-15*z,x+13*z,y);cx.closePath();fillOut('#8d8aa0');
  cx.fillStyle='#b4b1c6';cx.beginPath();cx.ellipse(x-4*z,y-10*z,5*z,3*z,0,0,7);cx.fill()}
function drawBush(x,y){const z=Z;shadowAt(x+2*z,y,14*z);cx.beginPath();cx.arc(x-6*z,y-8*z,8*z,0,7);cx.arc(x+5*z,y-9*z,9*z,0,7);cx.arc(x,y-14*z,8*z,0,7);fillOut('#2f8f4a');
  cx.fillStyle='#46b35c';cx.beginPath();cx.arc(x-3*z,y-15*z,4*z,0,7);cx.fill();cx.fillStyle='#ff4d5e';for(const [a,b] of [[-7,-7],[6,-11],[1,-4]]){cx.beginPath();cx.arc(x+a*z,y+b*z,2*z,0,7);cx.fill()}}
function drawCrystal(x,y,T,col1='#b05cff',col2='#ff7ad9',col3='#d68bff',gl=VIO){const z=Z;shadowAt(x,y,12*z);
  const sh=(dx,h,w,col)=>{cx.beginPath();cx.moveTo(x+dx*z-w*z,y);cx.lineTo(x+dx*z,y-h*z);cx.lineTo(x+dx*z+w*z,y);cx.closePath();fillOut(col,1.8)};
  sh(-7,18,4,col1);sh(6,14,4,col2);sh(0,28,5,col3);
  cx.globalCompositeOperation='lighter';glow(x,y-14*z,18*z,gl,.45+Math.sin(T*2+x)*.15);cx.globalCompositeOperation='source-over'}
function drawLamp(x,y,T){const z=Z;shadowAt(x,y,8*z);cx.beginPath();cx.rect(x-2*z,y-34*z,4*z,34*z);fillOut('#3a3456',1.6);
  cx.beginPath();cx.rect(x-6*z,y-44*z,12*z,10*z);fillOut('#ffe9a8',1.8);
  cx.globalCompositeOperation='lighter';glow(x,y-39*z,22*z,GOLD,.55+Math.sin(T*5)*.05);cx.globalCompositeOperation='source-over'}
const P3=(gx,gy,h)=>[isoX(gx,gy),isoY(gx,gy)-h];
function poly(pts,fill,lw=2){cx.beginPath();cx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)cx.lineTo(pts[i][0],pts[i][1]);cx.closePath();fillOut(fill,lw)}
function drawHouse(gx,gy,v){
  const h=TH*2.1,rh=TH*1.7,A=(a,b,c)=>P3(gx+a,gy+b,c);
  cx.fillStyle='rgba(20,30,60,.25)';cx.beginPath();cx.moveTo(...A(0,2,0));cx.lineTo(...A(2,2,0));cx.lineTo(...A(2.6,2.3,0));cx.lineTo(...A(.6,2.6,0));cx.fill();
  poly([A(0,2,0),A(2,2,0),A(2,2,h),A(0,2,h)],v===2?'#c9a27a':'#d9c4a0');
  poly([A(2,2,0),A(2,0,0),A(2,0,h),A(2,2,h)],v===2?'#e0bc90':'#f4e6c8');
  poly([A(.7,2,0),A(1.3,2,0),A(1.3,2,h*.6),A(.7,2,h*.6)],'#8a4b2a');
  poly([A(2,.5,h*.4),A(2,1.1,h*.4),A(2,1.1,h*.75),A(2,.5,h*.75)],'#7fc8ff');cx.strokeStyle=GOLD;cx.lineWidth=1.5;line(...A(2,.8,h*.4),...A(2,.8,h*.75));
  const roofs=v===1?['#3a7be0','#2a5cb8']:v===2?['#5a5a6a','#44444f']:['#e0505a','#b83a48'];
  const ap1=A(1,.55,h+rh),ap2=A(1,1.45,h+rh);
  poly([A(-.15,-.15,h),A(2.15,-.15,h),ap1],roofs[1]);
  poly([A(-.15,-.15,h),A(-.15,2.15,h),ap2,ap1],roofs[1]);
  poly([A(-.15,2.15,h),A(2.15,2.15,h),ap2],roofs[1]);
  poly([A(2.15,2.15,h),A(2.15,-.15,h),ap1,ap2],roofs[0]);
  cx.strokeStyle='rgba(255,255,255,.35)';cx.lineWidth=2;line(...ap1,...ap2);
  if(v===2){const c=A(1.6,.4,h+rh*.6);cx.beginPath();cx.rect(c[0]-5*Z,c[1]-26*Z,10*Z,26*Z);fillOut('#6a6070',1.6);
    cx.globalCompositeOperation='lighter';glow(c[0],c[1]-30*Z,10*Z,'#ff9b3d',.5+Math.sin(now()*7)*.15);cx.globalCompositeOperation='source-over'}}
function drawFountain(x,y,T){const z=Z;
  cx.beginPath();cx.ellipse(x,y-4*z,26*z,13*z,0,0,7);fillOut('#c9c2d6',2.2);
  cx.fillStyle='#a9a1bb';cx.fillRect(x-26*z,y-4*z,52*z,6*z);cx.beginPath();cx.ellipse(x,y+2*z,26*z,13*z,0,0,Math.PI);cx.fillStyle='#a9a1bb';cx.fill();cx.strokeStyle=OUT;cx.lineWidth=2;cx.stroke();
  cx.beginPath();cx.ellipse(x,y-5*z,20*z,9*z,0,0,7);cx.fillStyle='#4aa0f0';cx.fill();
  cx.beginPath();cx.rect(x-3*z,y-26*z,6*z,20*z);fillOut('#d9d3e6',1.6);
  cx.strokeStyle='#bfe6ff';cx.lineWidth=2*z;for(let k=-1;k<=1;k+=2){cx.beginPath();cx.moveTo(x,y-26*z);cx.quadraticCurveTo(x+k*12*z,y-36*z,x+k*16*z,y-8*z);cx.stroke()}
  cx.globalCompositeOperation='lighter';glow(x,y-26*z,8*z,CYAN,.5+Math.sin(T*6)*.2);cx.globalCompositeOperation='source-over'}
function drawRift(x,y,T,col1=VIO,col2=PINK,core='#1a0830'){const z=Z;
  cx.globalCompositeOperation='lighter';glow(x,y-30*z,70*z,col1,.6);cx.globalCompositeOperation='source-over';
  cx.beginPath();cx.ellipse(x,y-30*z,14*z,32*z,0,0,7);fillOut(core,3);
  cx.save();cx.translate(x,y-30*z);cx.scale(.45,1);cx.lineCap='round';
  for(let i=0;i<5;i++){const a=T*(2+i*.3)+i*1.25;cx.strokeStyle=i%2?col2:col1;cx.lineWidth=4*z;cx.beginPath();cx.arc(0,0,(34+i*5)*z,a,a+1.6);cx.stroke()}cx.restore()}
function drawAnvil(x,y){const z=Z;shadowAt(x,y,14*z);cx.beginPath();cx.rect(x-5*z,y-12*z,10*z,12*z);fillOut('#4a4a5a',1.8);
  cx.beginPath();cx.moveTo(x-14*z,y-18*z);cx.lineTo(x+16*z,y-18*z);cx.lineTo(x+10*z,y-12*z);cx.lineTo(x-10*z,y-12*z);cx.closePath();fillOut('#6a6a80',1.8)}
function drawBrazier(x,y,T){const z=Z;shadowAt(x,y,10*z);cx.beginPath();cx.moveTo(x-10*z,y-16*z);cx.lineTo(x+10*z,y-16*z);cx.lineTo(x+5*z,y);cx.lineTo(x-5*z,y);cx.closePath();fillOut('#3a3456',1.8);
  const f=Math.sin(T*12+x)*2*z;cx.beginPath();cx.moveTo(x-8*z,y-16*z);cx.quadraticCurveTo(x-4*z,y-30*z-f,x,y-34*z-f);cx.quadraticCurveTo(x+4*z,y-28*z,x+8*z,y-16*z);cx.closePath();fillOut('#ff9b3d',1.5);
  cx.fillStyle='#ffe27a';cx.beginPath();cx.ellipse(x,y-21*z,3*z,5*z,0,0,7);cx.fill();
  cx.globalCompositeOperation='lighter';glow(x,y-24*z,26*z,'#ff9b3d',.6);cx.globalCompositeOperation='source-over'}
function drawAuroraStone(x,y,T,lit){const z=Z;shadowAt(x,y,16*z);
  cx.beginPath();cx.ellipse(x,y-3*z,18*z,9*z,0,0,7);fillOut('#c9c2d6',2);
  cx.beginPath();cx.moveTo(x-8*z,y-4*z);cx.lineTo(x-5*z,y-34*z);cx.lineTo(x,y-46*z);cx.lineTo(x+5*z,y-34*z);cx.lineTo(x+8*z,y-4*z);cx.closePath();fillOut(lit?'#fff3c4':'#bfe9ff',2);
  cx.fillStyle='rgba(255,255,255,.7)';cx.beginPath();cx.moveTo(x-3*z,y-8*z);cx.lineTo(x-2*z,y-34*z);cx.lineTo(x,y-40*z);cx.lineTo(x,y-8*z);cx.closePath();cx.fill();
  cx.globalCompositeOperation='lighter';glow(x,y-26*z,(lit?60:30)*z,lit?GOLD:CYAN,.5+Math.sin(T*2)*.15);cx.globalCompositeOperation='source-over'}
function drawWall(gx,gy,alpha){
  const h=TH*1.55,A=(a,b,c)=>P3(gx+a,gy+b,c);if(alpha<1)cx.globalAlpha=alpha;
  poly([A(0,1,0),A(1,1,0),A(1,1,h),A(0,1,h)],'#2a2540',1.5);
  poly([A(1,1,0),A(1,0,0),A(1,0,h),A(1,1,h)],'#353052',1.5);
  poly([A(0,0,h),A(1,0,h),A(1,1,h),A(0,1,h)],'#58507c',1.5);
  cx.strokeStyle='rgba(255,92,240,.25)';cx.lineWidth=1.5;line(...A(.2,1,h*.3),...A(.6,1,h*.55));
  cx.globalAlpha=1}

/* ---------- mapas ---------- */
function makeMap(id,w,h){return {id,w,h,fl:new Uint8Array(w*h),ob:new Uint8Array(w*h),fv:new Uint8Array(w*h),draw:new Uint8Array(w*h),zones:[],npcs:[],name:'',dark:null}}
const MI=(m,x,y)=>y*m.w+x;
function solidCell(m,x,y){if(x<0||y<0||x>=m.w||y>=m.h)return true;const i=MI(m,x,y);return m.fl[i]===5||SOLID.has(m.ob[i])||m.npcs.some(n=>Math.floor(n.x)===x&&Math.floor(n.y)===y)}
function solidAtM(m,x,y){return solidCell(m,Math.floor(x),Math.floor(y))}

function genVale(seed){
  const R=seeded(seed),rr=(a,b)=>a+R()*(b-a),m=makeMap('vale',48,44);m.name='Vale da Alvorada';
  const I=(x,y)=>MI(m,x,y),set=(x,y,f,o)=>{if(x<0||y<0||x>=m.w||y>=m.h)return;const i=I(x,y);if(f!=null)m.fl[i]=f;if(o!=null)m.ob[i]=o};
  const roadY=x=>9+Math.round(Math.sin((x-16)*.2)*1.5);
  for(let i=0;i<m.w*m.h;i++){const r=R();m.fl[i]=r<.12?2:r<.5?1:0;m.fv[i]=Math.floor(R()*6)}
  for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++)if(x>=35&&y<=22){const k=Math.min(1,(x-34)/3)*Math.min(1,(23-y)/3);if(R()<k)m.fl[I(x,y)]=R()<.5?7:8}
  for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){const d=((x-25)/5.2)**2+((y-32)/3.8)**2;if(d<1)m.fl[I(x,y)]=5;else if(d<1.5)m.fl[I(x,y)]=6}
  for(let x=15;x<=45;x++){const y=roadY(x);set(x,y,3);set(x,y+1,3)}
  for(let y=15;y<=27;y++){set(9,y,3);set(10,y,3)}
  for(let y=3;y<=15;y++)for(let x=3;x<=15;x++)set(x,y,4);
  for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){
    const i=I(x,y),f=m.fl[i];
    if(x<2||y<2||x>=m.w-2||y>=m.h-2){m.ob[i]=f>=7?2:1;continue}
    if(f>=3&&f<=6)continue;
    if(x<=16&&y<=16)continue;
    if(x>=14&&Math.abs(y-roadY(x)-.5)<=2)continue;
    if(x>=8&&x<=11&&y<=28)continue;
    const r=R();
    if(f>=7){if(r<.06)m.ob[i]=2;else if(r<.1)m.ob[i]=9;else if(r<.12)m.ob[i]=3}
    else{const band=y<5||x<4;if(r<(band?.3:.065))m.ob[i]=1;else if(r<(band?.32:.085))m.ob[i]=4;else if(r<(band?.33:.095))m.ob[i]=3}
  }
  const house=(x,y,v)=>{set(x,y,null,5);set(x+1,y,null,6);set(x,y+1,null,6);set(x+1,y+1,null,6);m.fv[I(x,y)]=v};
  house(4,3,0);house(11,3,2);house(3,10,1);
  set(9,8,null,15);set(6,13,null,7);set(13,6,null,13);
  for(const [x,y] of [[3,7],[15,4],[8,15],[15,14]])set(x,y,null,10);
  const fx=43,fy=roadY(43);for(let y=fy-2;y<=fy+2;y++)for(let x=fx-2;x<=fx+2;x++)set(x,y,7,0);set(fx,fy-1,null,8);
  m.rift={x:fx+.5,y:fy-.5};
  m.start={x:9.5,y:12.5};m.fromRift={x:fx-1.5,y:fy+.5};
  m.npcs=[{id:'orin',x:9.5,y:10.5,nome:'Ancião Orin'},{id:'mara',x:13.5,y:7.5,nome:'Ferreira Mara'},{id:'lia',x:5.5,y:15.5,nome:'Lia'},{id:'bento',x:15.5,y:11.5,nome:'Guarda Bento'}];
  m.zones=[{x0:18,y0:3,x1:33,y1:40,tipos:['diabrete'],n:9,resp:8},{x0:36,y0:3,x1:45,y1:20,tipos:['diabrete','brutamontes','brutamontes'],n:6,resp:9}];
  m.flowerSpots=[];for(let k=0;k<40&&m.flowerSpots.length<7;k++){const x=Math.floor(rr(18,33)),y=Math.floor(rr(4,40));if(!solidCell(m,x,y)&&m.fl[I(x,y)]<=2)m.flowerSpots.push({x:x+.5,y:y+.5})}
  m.bg=['#2a6f8a','#163a5c'];
  finishDraw(m);return m}

function genFenda(seed){
  const R=seeded(seed),ri2=(a,b)=>a+Math.floor(R()*(b-a+1)),m=makeMap('fenda',36,36);m.name='Fenda do Abismo';m.dark='fenda';
  const I=(x,y)=>MI(m,x,y);
  for(let i=0;i<m.w*m.h;i++){m.fl[i]=9;m.ob[i]=11;m.fv[i]=Math.floor(R()*6)}
  const rooms=[[3,3,5+ri2(0,1),5+ri2(0,1)],[13+ri2(0,1),3,6+ri2(0,2),6],[3,14+ri2(0,1),6,6+ri2(0,2)],[14,13+ri2(0,1),7,7],[23,23,10,10]];
  const carve=(x0,y0,w,h)=>{for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){if(x<1||y<1||x>=m.w-1||y>=m.h-1)continue;const i=I(x,y);m.ob[i]=0;const r=R();m.fl[i]=r<.08?11:r<.5?10:9}};
  for(const r of rooms)carve(...r);
  const center=r=>[Math.floor(r[0]+r[2]/2),Math.floor(r[1]+r[3]/2)];
  const corr=(a,b)=>{const [x0,y0]=center(a),[x1,y1]=center(b);let x=x0,y=y0;while(x!==x1){carve(x,y,2,2);x+=Math.sign(x1-x)}while(y!==y1){carve(x,y,2,2);y+=Math.sign(y1-y)}carve(x,y,2,2)};
  corr(rooms[0],rooms[1]);corr(rooms[0],rooms[2]);corr(rooms[1],rooms[3]);corr(rooms[2],rooms[3]);corr(rooms[3],rooms[4]);
  const [sx,sy]=center(rooms[0]);m.start={x:sx+.5,y:sy+1.5};m.ob[I(sx-1,sy-1)]=12;m.exit={x:sx-.5,y:sy-.5};
  for(const r of rooms){const c=[[r[0],r[1]],[r[0]+r[2]-1,r[1]],[r[0],r[1]+r[3]-1]];for(const [x,y] of c)if(R()<.8&&m.ob[I(x,y)]===0)m.ob[I(x,y)]=14}
  for(let k=0;k<10;k++){const r=rooms[1+Math.floor(R()*4)],x=r[0]+Math.floor(R()*r[2]),y=r[1]+Math.floor(R()*r[3]);if(m.ob[I(x,y)]===0&&Math.hypot(x-28,y-28)>3)m.ob[I(x,y)]=9}
  m.zones=[1,2,3].map(k=>{const r=rooms[k];return {x0:r[0],y0:r[1],x1:r[0]+r[2]-1,y1:r[1]+r[3]-1,tipos:['sombra','sombra','carcereiro'],n:k===3?5:4,resp:0}});
  const b=rooms[4];m.bossAt={x:b[0]+b[2]/2,y:b[1]+b[3]/2};m.bossRoom={x0:b[0],y0:b[1],x1:b[0]+b[2]-1,y1:b[1]+b[3]-1};
  m.bg=['#0b0818','#05030c'];
  finishDraw(m);return m}

function finishDraw(m){for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){const i=MI(m,x,y);if(m.ob[i]!==11){m.draw[i]=1;continue}
  let near=false;for(let dy=-1;dy<=1&&!near;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy;if(nx>=0&&ny>=0&&nx<m.w&&ny<m.h&&m.ob[MI(m,nx,ny)]!==11){near=true;break}}m.draw[i]=near?1:0}}
