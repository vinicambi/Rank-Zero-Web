'use strict';
function baseMap(id,name,W,H){return{id,name,W,H,ground:null,objs:[],solids:[],lights:[],grid:null,exits:[],npcs:[],nodes:[],spawners:[],mons:[],bots:[],drops:[],portals:[],night:.5,safe:0,spawn:{x:W/2,y:H/2}}}
function addSolid(m,x,y,w,h){m.solids.push({x,y,w,h})}
function addSpr(m,spr,x,y,ax,ay,extra){const o=Object.assign({spr,x,y,ax,ay},extra||{});m.objs.push(o);return o}
function hitSolid(m,x,y,r){
 for(const s of m.solids)if(x+r>s.x&&x-r<s.x+s.w&&y>s.y&&y-3<s.y+s.h)return true;
 if(m.grid){const T=16;for(const[px,py]of[[x-r,y-3],[x+r,y-3],[x-r,y],[x+r,y]]){const tx=Math.floor(px/T),ty=Math.floor(py/T);if(ty<0||tx<0||ty>=m.gh||tx>=m.gw||!m.grid[ty][tx])return true}}
 return x<r+2||y<6||x>m.W-r-2||y>m.H-2;
}
function paintGround(W,H,fn){
 const c=mk(W,H),x=c.getContext('2d'),id=x.createImageData(W,H),D=id.data;
 for(let y=0;y<H;y++)for(let xx=0;xx<W;xx++){const col=fn(xx,y),i=(y*W+xx)*4;D[i]=col[0];D[i+1]=col[1];D[i+2]=col[2];D[i+3]=255}
 x.putImageData(id,0,0);return c;
}
const PAL={
 grass:['#2c5531','#376637','#437540','#55874a'].map(hexRgb),grassB:['#356236','#41733c','#4f8545','#64994f'].map(hexRgb),
 dirt:['#6b5136','#7d6040','#8f7150'].map(hexRgb),stone:['#66666f','#75747e','#83828b','#93919a'].map(hexRgb),mortar:hexRgb('#45444e'),
 dfloor:['#211b29','#28212f','#2f2737','#372e40'].map(hexRgb),dmort:hexRgb('#16111b')
};
function grassCol(x,y,P){const n=vnoise(x/14,y/14)*.6+vnoise(x/40,y/40)*.4+(hash(x,y)-.5)*.22;return P[clamp(Math.floor(n*4),0,3)]}
function dirtCol(x,y){const n=vnoise(x/6,y/6)*.7+(hash(x,y)-.5)*.3;return PAL.dirt[clamp(Math.floor(n*3),0,2)]}
function cobble(x,y){const row=Math.floor(y/6),off=(row&1)*5,ci=Math.floor((x+off)/10);
 if(y%6===0||(x+off)%10===0)return PAL.mortar;const n=hash(ci,row)*.7+(y%6<2?.3:0);return PAL.stone[clamp(Math.floor(n*4),0,3)]}
function decorate(c,zoneFn,n){
 const g=painter(c.getContext('2d'));
 for(let i=0;i<n;i++){const x=Math.floor(rnd(2,c.width-2)),y=Math.floor(rnd(2,c.height-2)),z=zoneFn(x,y);
  if(z==='g'){if(Math.random()<.2){g.p(x,y,pick(['#f4e27a','#f3f0e6','#e88fb5','#9fc6ff']));g.p(x,y+1,'#1f4224')}
   else{g.p(x,y,'#244a29');g.p(x+2,y,'#244a29');g.p(x+1,y+1,'#244a29');g.p(x+1,y-1,'#6c9c57')}}
  else if(z==='d'&&Math.random()<.5){g.p(x,y,'#a48a68');g.p(x+1,y+1,'#4e3a26')}}
}
function placeTrees(m,ok,n,tries,variants=[0,0,1]){
 const tp=[];
 for(let i=0;i<tries&&tp.length<n;i++){const x=Math.round(rnd(14,m.W-14)),y=Math.round(rnd(40,m.H-6));
  if(!ok(x,y)||tp.some(([a,b])=>Math.hypot(a-x,b-y)<20)||hitSolid(m,x,y,10))continue;tp.push([x,y])}
 for(const[x,y]of tp){addSpr(m,ART.trees[pick(variants)],x,y,20,45);addSolid(m,x-4,y-5,8,5)}
}

/* ---------- Cidade ---------- */
function genCity(){
 const W=768,H=576,m=baseMap('city','Aurelia · Cidade da Associação',W,H);m.safe=1;m.night=.55;
 const PX=384,PY=300;
 const zone=(x,y)=>{const d=Math.hypot(x-PX,(y-PY)*1.15),n=vnoise(x/9,y/9)*6;
  if(d<100+n)return'p';
  if((Math.abs(y-PY)<20+n*.5&&x>PX)||(Math.abs(x-PX)<18+n*.5&&y>150)||(Math.abs(y-PY)<16+n*.5&&x<PX&&x>110))return'r';
  if(Math.abs(y-(H-96))<12&&x>90&&x<W-90)return'r';
  return'g'};
 m.ground=paintGround(W,H,(x,y)=>{const z=zone(x,y);return z==='g'?grassCol(x,y,PAL.grass):cobble(x,y)});
 decorate(m.ground,(x,y)=>zone(x,y)==='g'?'g':'x',900);
 const g=painter(m.ground.getContext('2d'));
 // muralhas
 g.r(0,0,W,34,'#5d5c66');
 for(let y=12;y<34;y++)for(let x=0;x<W;x++){const row=Math.floor((y-12)/5),off=(row&1)*6;g.p(x,y,(y-12)%5===0||(x+off)%12===0?'#4a4954':((hash(Math.floor((x+off)/12),row)>.5)?'#77767f':'#6c6b75'))}
 for(let x=0;x<W;x+=12){g.r(x,0,8,10,'#83828b');g.r(x,0,8,2,'#a3a2ab');g.r(x+6,0,2,10,'#5d5c66')}
 g.r(0,32,W,2,'#2a2930');
 g.r(0,0,14,H,'#5d5c66');g.r(12,0,2,H,'#3f3e47');g.r(0,0,2,H,'#83828b');
 g.r(W-14,0,14,262,'#5d5c66');g.r(W-14,338,14,H-338,'#5d5c66');g.r(W-14,0,2,262,'#3f3e47');g.r(W-14,338,2,H-338,'#3f3e47');
 g.r(0,H-16,W,16,'#5d5c66');g.r(0,H-16,W,2,'#83828b');
 addSolid(m,0,0,W,36);addSolid(m,0,0,14,H);addSolid(m,0,H-14,W,14);addSolid(m,W-14,0,14,262);addSolid(m,W-14,338,14,H-338);
 const tower=(()=>{const c=mk(28,50),t=painter(c.getContext('2d'));t.r(2,10,24,40,'#6c6b75');t.r(2,10,4,40,'#83828b');t.r(22,10,4,40,'#55545e');
  for(let y=14;y<50;y+=6)t.r(2,y,24,1,'#4d4c56');for(let x=0;x<28;x+=7)t.r(x,4,5,7,'#83828b');t.r(10,22,8,10,'#2a2930');t.r(12,24,4,6,'#ffcf6b');return outline(c,'#141418')})();
 addSpr(m,tower,W-14,264,14,50);addSpr(m,tower,W-14,350,14,50);addSolid(m,W-28,252,28,14);addSolid(m,W-28,338,28,14);
 m.lights.push({x:W-14,y:240,r:30,i:.8,c:'#ffb85a'},{x:W-14,y:326,r:30,i:.8,c:'#ffb85a'});
 m.exits.push({x:W-16,y:262,w:20,h:76,to:'field',tx:34,ty:480,label:'Bosque de Vellmar'});
 // Associação
 const assoc=houseSpr(104,'#2f4fa3','#d8cbb0','#2f4fa3');addSpr(m,assoc,PX,150,52,57);addSolid(m,PX-48,124,96,26);
 m.lights.push({x:PX-36,y:133,r:26,i:.8,c:'#ffb85a'},{x:PX+36,y:133,r:26,i:.8,c:'#ffb85a'});
 for(const[x,y,rf]of[[170,175,'#8a3b2e'],[600,175,'#4b5a6e'],[150,505,'#4b5a6e'],[620,505,'#7a4a2a']]){addSpr(m,houseSpr(64,rf),x,y,32,57);addSolid(m,x-28,y-26,56,26);
  m.lights.push({x:x-16,y:y-17,r:26,i:.8,c:'#ffb85a'},{x:x+16,y:y-17,r:26,i:.8,c:'#ffb85a'})}
 addSpr(m,ART.forge,112,300,15,28,{forge:1});addSolid(m,98,282,28,18);m.lights.push({x:112,y:288,r:60,i:.95,c:'#ff8a3a',flick:1});
 addSpr(m,ART.anvil,146,318,8,11);addSolid(m,139,312,14,6);
 addSpr(m,ART.stall,250,468,20,32);addSolid(m,232,458,36,10);
 addSpr(m,ART.board,462,172,13,29);addSolid(m,452,166,20,6);
 m.objs.push({shrine:1,x:PX,y:PY+6});addSolid(m,PX-12,PY-2,24,8);m.lights.push({x:PX,y:PY-28,r:100,i:.95,c:'#7fe8ff'});
 for(const a of[.785,2.356,3.927,5.498]){const x=Math.round(PX+Math.cos(a)*100),y=Math.round(PY+6+Math.sin(a)*86);addSpr(m,ART.torch,x,y,4,25,{torch:1});addSolid(m,x-2,y-2,4,3)}
 addSpr(m,ART.bannerP,662,262,7,40);addSpr(m,ART.bannerP,662,346,7,40);addSolid(m,658,258,8,4);addSolid(m,658,342,8,4);
 m.lights.push({x:662,y:240,r:30,i:.7,c:'#c04bff'},{x:662,y:324,r:30,i:.7,c:'#c04bff'});
 placeTrees(m,(x,y)=>zone(x,y)==='g'&&(y<90||y>H-60||x<60||x>W-70||(x>240&&x<300&&y>360&&y<430)||(x>480&&x<540&&y>380)),26,800,[0,0,2]);
 const npos={varo:[PX,170],lyra:[490,182],brunna:[150,336],teo:[250,488],ilsa:[328,336],corvin:[690,282]};
 for(const k in npos)m.npcs.push({id:k,x:npos[k][0],y:npos[k][1],dir:'down'});
 m.spawn={x:PX,y:PY+60};
 return m;
}

/* ---------- Bosque ---------- */
function genField(){
 const W=1280,H=960,m=baseMap('field','Bosque de Vellmar',W,H);m.night=.32;
 const py=x=>480+Math.sin(x/90)*30;
 const zone=(x,y)=>{const n=vnoise(x/9,y/9)*8;if(Math.hypot(x-1060,(y-480)*1.1)<105+n)return'd';if(Math.abs(y-py(x))<15+n*.7&&x<1000)return'd';return'g'};
 m.ground=paintGround(W,H,(x,y)=>zone(x,y)==='g'?grassCol(x,y,PAL.grassB):dirtCol(x,y));
 decorate(m.ground,zone,3200);
 m.exits.push({x:0,y:440,w:12,h:80,to:'city',tx:730,ty:300,label:'Aurelia'});
 addSpr(m,ART.sign,46,452,10,21);addSolid(m,44,448,4,4);
 m.spawners=[{k:'cogumelo',x:250,y:320,r:80,max:4,t:0,resp:7},{k:'cogumelo',x:290,y:660,r:80,max:4,t:0,resp:7},
  {k:'lobo',x:610,y:300,r:100,max:5,t:0,resp:8},{k:'lobo',x:650,y:690,r:100,max:5,t:0,resp:8},{k:'lobo',x:880,y:200,r:90,max:3,t:0,resp:10},
  {k:'javali',x:1060,y:480,r:20,max:1,t:2,resp:60}];
 const clearOK=(x,y)=>zone(x,y)==='g'&&zone(x,y-12)==='g'&&Math.hypot(x-1060,y-480)>150&&!m.spawners.some(s=>Math.hypot(s.x-x,s.y-y)<s.r*.55)&&!(x<90&&Math.abs(y-480)<70);
 const tp=[];for(let x=12;x<W;x+=rnd(18,26))for(const y of[rnd(30,48),rnd(H-14,H-4)])if(clearOK(x,y))tp.push([x,y]);
 for(let y=60;y<H-20;y+=rnd(18,26))for(const x of[rnd(10,26),rnd(W-26,W-10)])if(clearOK(x,y)&&!(x<40&&Math.abs(y-480)<60))tp.push([x,y]);
 for(const[x,y]of tp){addSpr(m,ART.trees[Math.random()<.35?1:0],Math.round(x),Math.round(y),20,45);addSolid(m,x-4,y-5,8,5)}
 placeTrees(m,clearOK,150,3000,[0,0,1,2]);
 for(let i=0;i<40;i++){const x=rnd(30,W-30),y=rnd(40,H-20);if(zone(x,y)==='g'&&!hitSolid(m,x,y,8)){const v=Math.random()<.5?0:1;addSpr(m,ART.rocks[v],Math.round(x),Math.round(y),8,11);if(!v)addSolid(m,x-5,y-4,10,4)}}
 const place=(kind,n)=>{let c=0;for(let i=0;i<600&&c<n;i++){const x=Math.round(rnd(80,W-60)),y=Math.round(rnd(60,H-30));
  if(zone(x,y)!=='g'||hitSolid(m,x,y,10)||m.nodes.some(o=>Math.hypot(o.x-x,o.y-y)<60))continue;
  m.nodes.push({kind,x,y,full:1,t:0});c++}};
 place('erva',14);place('minerio',10);
 for(const n of m.nodes)if(n.kind==='minerio')addSolid(m,n.x-6,n.y-4,12,4);
 m.spawn={x:40,y:480};
 return m;
}
function findFree(m,x0,y0,x1,y1,r,away){
 for(let i=0;i<200;i++){const x=rnd(x0,x1),y=rnd(y0,y1);if(hitSolid(m,x,y,r)||hitSolid(m,x,y-18,r))continue;if(away&&away.some(a=>Math.hypot(a.x-x,a.y-y)<a.r))continue;return{x:Math.round(x),y:Math.round(y)}}
 return null;
}

/* ---------- Masmorra (portal) ---------- */
function genDungeon(rank){
 const T=16,GH=40,rooms=[],n=4+Math.min(rank,2);let cx=3;
 for(let i=0;i<n;i++){const boss=i===n-1,w=boss?17:irnd(10,13),h=boss?14:irnd(8,11),y=irnd(4,GH-h-4);rooms.push({x:cx,y,w,h,boss});cx+=w+irnd(4,6)}
 const GW=cx+3,grid=[];for(let y=0;y<GH;y++)grid.push(new Array(GW).fill(0));
 const carve=(x,y,w,h)=>{for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(yy>0&&xx>0&&yy<GH-1&&xx<GW-1)grid[yy][xx]=1};
 for(const r of rooms){carve(r.x,r.y,r.w,r.h);r.cx=r.x+Math.floor(r.w/2);r.cy=r.y+Math.floor(r.h/2)}
 for(let i=0;i<n-1;i++){const a=rooms[i],b=rooms[i+1],mx=Math.floor((a.x+a.w+b.x)/2);
  carve(a.x+a.w-1,a.cy-1,mx-(a.x+a.w)+3,3);carve(mx-1,Math.min(a.cy,b.cy)-1,3,Math.abs(a.cy-b.cy)+3);carve(mx-1,b.cy-1,b.x-mx+2,3)}
 const W=GW*T,H=GH*T,m=baseMap('dungeon',`Fenda rank ${RANKS[rank]}`,W,H);m.night=.82;m.grid=grid;m.gw=GW;m.gh=GH;m.rank=rank;m.rooms=rooms;
 const isF=(x,y)=>y>=0&&x>=0&&y<GH&&x<GW&&grid[y][x]===1;
 m.ground=paintGround(W,H,(x,y)=>{const tx=Math.floor(x/T),ty=Math.floor(y/T);
  if(isF(tx,ty)){const lx=x%T,ly=y%T,cell=hash(tx,ty);if(lx===0||ly===0)return PAL.dmort;const n=cell*.6+vnoise(x/5,y/5)*.4+(hash(x,y)-.5)*.15;return PAL.dfloor[clamp(Math.floor(n*4),0,3)]}
  if(isF(tx,ty+1)){const ly=y%T,lx=x%T,row=Math.floor(ly/4),off=(row&1)*4;if(ly<2)return hexRgb('#4a4060');if(ly%4===0||(lx+off)%8===0)return hexRgb('#1d1726');return hash(Math.floor((x+off)/8),ty*4+row)>.5?hexRgb('#3a3148'):hexRgb('#332b40')}
  const n=hash(x>>2,y>>2);return n>.8?hexRgb('#120d17'):hexRgb('#0d0a11')});
 const g=painter(m.ground.getContext('2d'));
 for(let i=0;i<GW*GH/3;i++){const tx=irnd(0,GW-1),ty=irnd(0,GH-1);if(isF(tx,ty)&&Math.random()<.3){const x=tx*T+irnd(2,13),y=ty*T+irnd(2,13);g.p(x,y,'#5a2a6a');g.p(x+1,y,'#7a3a8a');if(Math.random()<.3)g.p(x,y+1,'#c04bff')}}
 for(const r of rooms){
  for(const[dx,dy]of[[1,1],[r.w-2,1],[1,r.h-2],[r.w-2,r.h-2]]){if(Math.random()<.6){const x=(r.x+dx)*T+8,y=(r.y+dy)*T+14;addSpr(m,ART.crystalP,x,y,6,17,{glow:'#d27bff'});m.lights.push({x,y:y-8,r:44,i:.8,c:'#c04bff'})}}
  for(let tx=r.x+2;tx<r.x+r.w-2;tx+=4){if(!isF(tx,r.y-1)&&Math.random()<.6){const x=tx*T+8,y=r.y*T-2;addSpr(m,ART.brazier,x,y+4,7,12,{torch:1,ty:-10});m.lights.push({x,y:y-8,r:52,i:.9,c:'#ff8a3a',flick:1})}}
 }
 const r0=rooms[0];m.spawn={x:r0.x*T+40,y:r0.cy*T+8};
 m.entry={x:r0.x*T+22,y:r0.cy*T+10};
 m.objs.push({exitPortal:1,x:m.entry.x,y:m.entry.y,col:'#7fe8ff',label:'Saída'});
 return m;
}
