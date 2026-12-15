/* Rank Zero — desenho: mundo isométrico, efeitos, luz (noite e fenda) e fundos das cenas. */
'use strict';
const dk=document.createElement('canvas'),dkc=dk.getContext('2d');
let cenaBg=null;
function drawFx(){
  const s=SC();
  for(const p of parts)if(p.solid){const k=p.life/p.max;cx.fillStyle=p.col;cx.beginPath();cx.arc(p.x,p.y,p.size*Math.min(1,k*1.5),0,7);if(p.col==='#e9dcc0'){cx.globalAlpha=Math.min(1,k*1.4)*.75;cx.fill();cx.globalAlpha=1}else{cx.strokeStyle=OUT;cx.lineWidth=1.5;cx.fill();cx.stroke()}}
  cx.globalCompositeOperation='lighter';cx.lineCap='round';
  for(const f of fx){
    if(f.t<0)continue;const p=clamp(f.t/f.d,0,1);
    if(f.k==='arc'){const h=hero;cx.save();cx.translate(isoX(h.x,h.y),isoY(h.x,h.y)-34*s);cx.scale(f.face*s,s*(f.dir>0?1:-1));
      const a0=-1.8,a1=1.3,e=a0+(a1-a0)*Math.min(1,p*1.8),st=Math.max(a0,e-2),al=1-p,c1=G.weapon?GOLD:'#9fe8ff',c2=G.weapon?'#ffe28a':'#cff6ff';
      for(const [w,c,a] of [[22,c1,.25],[10,c2,.7],[3,'#ffffff',1]]){cx.globalAlpha=a*al;cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();cx.arc(0,0,54,st,e);cx.stroke()}
      cx.globalAlpha=1;cx.restore()}
    else if(f.k==='ring'){const r=f.r0+(f.r1-f.r0)*(1-(1-p)**3);cx.save();cx.translate(isoX(f.x,f.y),isoY(f.x,f.y));cx.scale(1,.5);
      for(const [w,a] of [[f.slash?22:12,.3],[f.slash?7:4,.85]]){cx.globalAlpha=a*(1-p);cx.strokeStyle=f.col;cx.lineWidth=w;cx.beginPath();cx.arc(0,0,r,0,7);cx.stroke()}
      if(f.slash){cx.globalAlpha=1-p;cx.strokeStyle='#fff';cx.lineWidth=3;for(let i=0;i<3;i++){const a=i*2.09+p*5;cx.beginPath();cx.arc(0,0,r*.85,a,a+1.3);cx.stroke()}}
      cx.globalAlpha=1;cx.restore()}
    else if(f.k==='beam'){const w=1-p*p,x0=isoX(f.x0,f.y0),y0=isoY(f.x0,f.y0)-38*s,x1=isoX(f.x1,f.y1),y1=isoY(f.x1,f.y1)-38*s;
      for(const [lw,c,a] of [[50,CYAN,.28],[22,CYAN,.6],[8,'#ffffff',1]]){cx.globalAlpha=a*w;cx.strokeStyle=c;cx.lineWidth=lw*w*Z+1;line(x0,y0,x1,y1)}
      cx.globalAlpha=1;glow(x0,y0,60*w*Z,CYAN);glow(x1,y1,40*w*Z,WHITE)}
    else if(f.k==='pillar'){const m=f.m,x=isoX(m.x,m.y),y=isoY(m.x,m.y),w=(1-p)**.6;
      for(const [lw,c,a] of [[80,GOLD,.3],[34,'#ffe28a',.75],[12,'#ffffff',1]]){cx.globalAlpha=a*w;cx.strokeStyle=c;cx.lineWidth=lw*w*Z+1;line(x,y-2000,x,y)}
      cx.globalAlpha=1;glow(x,y,100*w*Z,GOLD)}
    else if(f.k==='claw'){const x=isoX(f.x,f.y),y=isoY(f.x,f.y)-40*s;cx.strokeStyle=RED;cx.globalAlpha=1-p;cx.lineWidth=4;
      for(let i=-1;i<=1;i++)line(x-18+i*8,y-18,x+14+i*8,y+16);cx.globalAlpha=1}
    else if(f.k==='click'){const x=isoX(f.x,f.y),y=isoY(f.x,f.y),k=1-p;cx.globalAlpha=k;cx.strokeStyle='#ffffff';cx.lineWidth=2.5;
      cx.beginPath();cx.moveTo(x,y-TH/2*k);cx.lineTo(x+TW/2*k,y);cx.lineTo(x,y+TH/2*k);cx.lineTo(x-TW/2*k,y);cx.closePath();cx.stroke();cx.globalAlpha=1}
  }
  for(const p of parts)if(!p.solid){const k=p.life/p.max;glow(p.x,p.y,p.size*2.4*k+1,p.col,k*1.5)}
  cx.globalCompositeOperation='source-over'}
function drawWarns(T){for(const w of warns){const p=clamp(w.t/w.d,0,1),x=isoX(w.x,w.y),y=isoY(w.x,w.y),R=w.r*TW*.7;
  cx.save();cx.translate(x,y);cx.scale(1,.5);cx.fillStyle=`rgba(255,40,90,${.12+.18*p})`;cx.beginPath();cx.arc(0,0,R,0,7);cx.fill();
  cx.fillStyle=`rgba(255,40,90,${.35})`;cx.beginPath();cx.arc(0,0,R*p,0,7);cx.fill();cx.strokeStyle='#ff4d6d';cx.lineWidth=3;cx.setLineDash([10,8]);cx.lineDashOffset=-T*40;cx.beginPath();cx.arc(0,0,R,0,7);cx.stroke();cx.restore()}}
function drawPickups(T){for(const p of pickups){const x=isoX(p.x,p.y),y=isoY(p.x,p.y),b=Math.sin(T*3+p.x)*3;
  cx.globalCompositeOperation='lighter';glow(x,y-14*Z+b,26*Z,GOLD,.7);cx.globalCompositeOperation='source-over';
  cx.strokeStyle='#2f8f4a';cx.lineWidth=3*Z;line(x,y,x,y-12*Z+b);
  for(let k=0;k<5;k++){const a=k/5*6.28+T;cx.beginPath();cx.ellipse(x+Math.cos(a)*5*Z,y-16*Z+b+Math.sin(a)*3*Z,4*Z,2.6*Z,a,0,7);fillOut('#fff3a8',1.2)}
  cx.beginPath();cx.arc(x,y-16*Z+b,3*Z,0,7);fillOut(GOLD,1.2)}}

function render(){
  const T=now(),h=hero,s=SC();
  if(cenaBg){drawCosmos(T);return}
  const hx=isoX(h.x,h.y),hy=isoY(h.x,h.y)-30*s;
  if(modo==='titulo'){camX=isoX(16+Math.sin(T*.08)*6,14+Math.cos(T*.06)*5);camY=isoY(16+Math.sin(T*.08)*6,14+Math.cos(T*.06)*5)}
  else{camX+=(hx-camX)*.15;camY+=(hy-camY)*.15}
  const sh=calm?0:trauma*trauma*14,ox=rand(-1,1)*sh,oy=rand(-1,1)*sh;
  cx.setTransform(DPR,0,0,DPR,0,0);
  const bgG=cx.createLinearGradient(0,0,0,H);bgG.addColorStop(0,M.bg[0]);bgG.addColorStop(1,M.bg[1]);cx.fillStyle=bgG;cx.fillRect(0,0,W,H);
  const offX=Math.round(W/2-camX+ox),offY=Math.round(H/2-camY+oy);
  cx.translate(offX,offY);
  const vx0=camX-W/2-TW,vx1=camX+W/2+TW,vy0=camY-H/2-TH*3,vy1=camY+H/2+TH*6,wf=Math.floor(T*2)%2;
  const dr=[],lights=[];
  const hd=h.x+h.y,hsx=isoX(h.x,h.y);
  for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++){
    const sx=isoX(x,y),sy=isoY(x,y);if(sx<vx0||sx>vx1||sy<vy0||sy>vy1)continue;
    const i=MI(M,x,y);if(!M.draw[i])continue;const f=M.fl[i],o=M.ob[i];
    if(o!==11||M.id!=='fenda')cx.drawImage(TILES[f][f===5?wf:M.fv[i]%3],sx-TW/2-1,sy-1,TW+2,TH+2);
    if(o&&o!==6)dr.push({k:o===5?x+y+2.6:x+y+1,o,x,y,v:M.fv[i]});
    const cxw=isoX(x+.5,y+.5),cyw=isoY(x+.5,y+.5);
    if(M.dark||G.night){if(o===10)lights.push([cxw,cyw-39*Z,130*Z]);else if(o===14)lights.push([cxw,cyw-24*Z,150*Z]);else if(o===9)lights.push([cxw,cyw-14*Z,70*Z]);
      else if(o===15)lights.push([cxw,cyw-26*Z,170*Z]);else if(o===8||o===12)lights.push([cxw,cyw-30*Z,140*Z]);else if(f===11&&!o)lights.push([cxw,cyw,42*Z]);else if(o===7)lights.push([cxw,cyw-20*Z,60*Z])}}
  for(const m of mobs)dr.push({k:m.x+m.y,m});
  for(const n of M.npcs)dr.push({k:n.x+n.y,npc:n});
  dr.push({k:hd+.01,hero:1});
  dr.sort((a,b)=>a.k-b.k);
  drawWarns(T);drawPickups(T);
  for(const d of dr){
    if(d.o){const x=isoX(d.x+.5,d.y+.5),y=isoY(d.x+.5,d.y+.5),o=d.o;
      if(drawObjSpr(o,x,y,d.x,d.y,d.v,T))continue;
      if(o===1)drawTree(x,y,d.v,T);else if(o===2)drawDead(x,y,T);else if(o===3)drawRock(x,y);else if(o===4)drawBush(x,y);
      else if(o===5)drawHouse(d.x,d.y,d.v%3);else if(o===7)drawFountain(x,y,T);else if(o===8)drawRift(x,y,T);else if(o===9)drawCrystal(x,y,T);else if(o===10)drawLamp(x,y,T);
      else if(o===11){const near=d.x+d.y>hd&&d.x+d.y<hd+5&&Math.abs(isoX(d.x+.5,d.y+.5)-hsx)<TW*1.6;drawWall(d.x,d.y,near?.32:1)}
      else if(o===12)drawRift(x,y,T,GOLD,'#ffffff','#fff3c4');else if(o===13)drawAnvil(x,y);else if(o===14)drawBrazier(x,y,T);else if(o===15)drawAuroraStone(x,y,T,G.cristal)}
    else if(d.m)drawMob(d.m,isoX(d.m.x,d.m.y),isoY(d.m.x,d.m.y),s*(d.m.d.escala||1));
    else if(d.npc){const n=d.npc,x=isoX(n.x,n.y),y=isoY(n.x,n.y),f=hero.x-hero.y>n.x-n.y?1:-1;if(drawNpcSpr(n,x,y,T,f))continue;if(n.id==='orin')drawElder(x,y,T);else drawPerson(x,y,T,LOOKS[n.id]||LOOKS.aldeao,f)}
    else if(modo!=='titulo')drawHeroAny(isoX(h.x,h.y),isoY(h.x,h.y),s)}
  if(awaken>0){const k=awaken>1.6?(1.9-awaken)/.3:Math.min(1,awaken/.5);
    cx.fillStyle=`rgba(20,8,50,${.55*k})`;cx.fillRect(camX-W,camY-H,W*2,H*2);
    cx.globalCompositeOperation='lighter';glow(hx,hy-10*s,150*s,GOLD,.75*k);cx.globalCompositeOperation='source-over';
    drawHeroAny(isoX(h.x,h.y),isoY(h.x,h.y),s)}
  drawFx();
  if(M.dark||G.night){
    if(modo!=='titulo')lights.push([hx,hy,(M.dark?150:170)*Z*(1+awaken*.8)+Math.sin(T*9)*3]);
    for(const f of fx)if(f.t>=0){const p=clamp(f.t/f.d,0,1);if(f.k==='beam')lights.push([isoX((f.x0+f.x1)/2,(f.y0+f.y1)/2),isoY((f.x0+f.x1)/2,(f.y0+f.y1)/2),260*Z*(1-p)]);else if(f.k==='pillar')lights.push([isoX(f.m.x,f.m.y),isoY(f.m.x,f.m.y),200*Z*(1-p)]);else if(f.k==='ring')lights.push([isoX(f.x,f.y),isoY(f.x,f.y),f.r1*(1-p)])}
    for(const w of warns)lights.push([isoX(w.x,w.y),isoY(w.x,w.y),w.r*TW*.8]);
    for(const p of pickups)lights.push([isoX(p.x,p.y),isoY(p.x,p.y),60*Z]);
    escuro(lights,offX,offY,M.dark?.9:.72,M.dark?'6,3,16':'10,14,44')}
  cx.textAlign='center';cx.lineJoin='round';
  for(const n of nums){if(n.t<0)continue;const p=n.t/.9,pop=n.t<.1?1+(.1-n.t)*5:1,sz=(n.big?28:n.small?14:20)*pop;
    cx.font=`900 ${sz}px Cinzel, Georgia, serif`;cx.globalAlpha=1-p*p;const y=n.y-p*40;
    cx.lineWidth=5;cx.strokeStyle=OUT;cx.strokeText(n.txt,n.x,y);cx.fillStyle=n.col;cx.fillText(n.txt,n.x,y)}
  cx.globalAlpha=1;
  if(modo!=='titulo'){cx.font='700 13px Inter, sans-serif';cx.lineWidth=4;
    for(const n of M.npcs){const x=isoX(n.x,n.y),y=isoY(n.x,n.y)-(n.id==='lia'?52:70)*Z;cx.strokeStyle=OUT;cx.strokeText(n.nome,x,y);cx.fillStyle='#fff2a8';cx.fillText(n.nome,x,y);
      if(temNovidade(n.id)){const yy=y-24+Math.sin(T*5)*3;cx.font='900 24px Cinzel, Georgia, serif';cx.lineWidth=5;cx.strokeText('!',x,yy);cx.fillStyle=GOLD;cx.fillText('!',x,yy);cx.font='700 13px Inter, sans-serif';cx.lineWidth=4}}
    const tg=h.target;if(tg&&!tg.dead&&!tg.boss){const sc2=s*(tg.d.escala||1),x=isoX(tg.x,tg.y),y=isoY(tg.x,tg.y)-tg.r*(tg.brute?3:2.9)*sc2-18;cx.strokeStyle=OUT;cx.strokeText(tg.d.nome,x,y);cx.fillStyle='#ffb3c0';cx.fillText(tg.d.nome,x,y)}}
  cx.setTransform(DPR,0,0,DPR,0,0);
  const vg=cx.createRadialGradient(W/2,H/2,Math.min(W,H)*.45,W/2,H/2,Math.max(W,H)*.8);vg.addColorStop(0,'rgba(20,10,50,0)');vg.addColorStop(1,'rgba(20,10,50,.4)');cx.fillStyle=vg;cx.fillRect(0,0,W,H);
  if(h.hurt>0){cx.fillStyle=`rgba(255,30,60,${h.hurt*.3})`;cx.fillRect(0,0,W,H)}
  if(flash>0){cx.fillStyle=`rgba(255,248,230,${Math.min(.85,flash)})`;cx.fillRect(0,0,W,H)}
  if(banner){const p=banner.t/1.8,a=p<.15?p/.15:p>.7?(1-p)/.3:1,base=banner.small?30:52,sz=Math.min(base,W/(banner.txt.length*.72+1))*(1+(1-Math.min(1,p*6))*.3);
    cx.globalAlpha=a;cx.globalCompositeOperation='lighter';glow(W/2,H*.3,Math.min(W,600)*.45,GOLD,.45);cx.globalCompositeOperation='source-over';
    cx.font=`900 ${sz}px Cinzel, Georgia, serif`;cx.lineWidth=8;cx.strokeStyle=OUT;cx.strokeText(banner.txt,W/2,H*.3+sz*.35);cx.fillStyle=GOLD;cx.fillText(banner.txt,W/2,H*.3+sz*.35);cx.globalAlpha=1}
}
function escuro(lights,offX,offY,alpha,rgb){
  const w=Math.ceil(W/2),h2=Math.ceil(H/2);if(dk.width!==w||dk.height!==h2){dk.width=w;dk.height=h2}
  dkc.globalCompositeOperation='source-over';dkc.clearRect(0,0,w,h2);dkc.fillStyle=`rgba(${rgb},${alpha})`;dkc.fillRect(0,0,w,h2);
  dkc.globalCompositeOperation='destination-out';
  for(const [x,y,r] of lights){const sx=(x+offX)/2,sy=(y+offY)/2,rr=r/2;if(rr<=1||sx<-rr||sy<-rr||sx>w+rr||sy>h2+rr)continue;
    const g=dkc.createRadialGradient(sx,sy,0,sx,sy,rr);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.5,'rgba(0,0,0,.8)');g.addColorStop(1,'rgba(0,0,0,0)');dkc.fillStyle=g;dkc.fillRect(sx-rr,sy-rr,rr*2,rr*2)}
  cx.save();cx.setTransform(DPR,0,0,DPR,0,0);cx.drawImage(dk,0,0,W,H);cx.restore()}
const estrelas=Array.from({length:120},()=>({x:Math.random(),y:Math.random(),s:Math.random()*1.6+.3,p:Math.random()*6}));
function drawCosmos(T){
  cx.setTransform(DPR,0,0,DPR,0,0);const g=cx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#1b1850');g.addColorStop(.5,'#0d0a24');g.addColorStop(1,'#2a0818');cx.fillStyle=g;cx.fillRect(0,0,W,H);
  for(const e of estrelas){cx.globalAlpha=.4+.6*Math.abs(Math.sin(T*1.5+e.p));cx.fillStyle='#fff';cx.fillRect(e.x*W,e.y*H,e.s,e.s)}cx.globalAlpha=1;
  const ax=W*.27,ay=H*.36,R=Math.min(W,H)*.16;cx.globalCompositeOperation='lighter';glow(ax,ay,R*3.2,GOLD,.6);glow(ax,ay,R*1.4,'#fff3c4',.9);cx.globalCompositeOperation='source-over';
  cx.strokeStyle='rgba(255,230,160,.8)';cx.lineWidth=3;cx.beginPath();cx.arc(ax,ay,R*1.15+Math.sin(T)*3,0,7);cx.stroke();cx.lineWidth=1.5;cx.beginPath();cx.arc(ax,ay,R*1.45,T*.3,T*.3+5);cx.stroke();
  for(let i=0;i<16;i++){const a=i/16*6.283+T*.1;cx.beginPath();cx.moveTo(ax+Math.cos(a)*R*1.6,ay+Math.sin(a)*R*1.6);cx.lineTo(ax+Math.cos(a)*R*2.1,ay+Math.sin(a)*R*2.1);cx.stroke()}
  const bx=W*.75,by=H*.42;cx.globalCompositeOperation='lighter';glow(bx,by,R*3,'#ff2050',.45);cx.globalCompositeOperation='source-over';
  cx.save();cx.translate(bx,by);cx.scale(1,.55);cx.fillStyle='#12040c';cx.beginPath();cx.arc(0,0,R*1.2,0,7);cx.fill();cx.strokeStyle='#ff4d6d';cx.lineWidth=3;cx.stroke();
  cx.fillStyle='#ff4d6d';cx.beginPath();cx.ellipse(0,0,R*.22,R*.9,0,0,7);cx.fill();cx.fillStyle='#ffd0d8';cx.beginPath();cx.ellipse(0,0,R*.06,R*.6,0,0,7);cx.fill();cx.restore();
  for(let i=0;i<6;i++){const a=T*.4+i;cx.strokeStyle=`rgba(255,77,109,${.25+.15*Math.sin(T+i)})`;cx.lineWidth=2;cx.beginPath();cx.arc(bx,by,R*(1.5+i*.18),a,a+1.2);cx.stroke()}}
function temNovidade(id){const q=G.q,s=q.side;
  if(id==='orin')return q.main==='falar_orin'||q.main==='pos_noite';
  if(id==='mara')return !['falar_orin','noite'].includes(q.main)&&(!s.mara||(s.mara===1&&(G.items.chifre||0)>=8));
  if(id==='lia')return !['falar_orin','noite'].includes(q.main)&&(!s.lia||(s.lia===1&&(G.items.flor||0)>=5));
  return false}
