'use strict';
/* Rank Zero vitrine: masmorras instanciadas.
   O portal do campo é só a entrada. Lá dentro há salas em fila, ligadas por corredores:
   os monstros já estão nas salas e acordam quando o caçador entra; a porta de trás
   se fecha (sala trancada) e as duas abrem quando a sala fica limpa. A última sala
   tem o chefe, que avisa os golpes com marcas vermelhas no chão e chama reforços.
   Um cronômetro dá a nota (S, A, B, C) e o baú do fim paga conforme a nota. */

const TS=16;
let DUN=null,TELE=[],FADE=null;
/* temas: chão, rejunte, parede, topo da parede, detalhe */
const DTHEME={
 musgo:{fl:'#5b605a',gr:'#2c302d',wa:'#6a6f66',wd:'#3e423c',cap:'#24272a',ac:'#5f8a3c',lt:'255,190,120'},
 lava:{fl:'#4a3a36',gr:'#221816',wa:'#5a4540',wd:'#33231f',cap:'#1d1514',ac:'#ff7a2a',lt:'255,150,80'},
 vazio:{fl:'#433d52',gr:'#1e1a28',wa:'#544b66',wd:'#2e2840',cap:'#17141f',ac:'#a06aff',lt:'190,140,255'},
 gelo:{fl:'#56677a',gr:'#26303c',wa:'#6a7d92',wd:'#3a4858',cap:'#1a222c',ac:'#bff0ff',lt:'170,225,255'}};
const TIER_THEME=['musgo','lava','vazio','gelo','vazio','lava','vazio'];
/* modificadores de rank, no estilo das chaves míticas: deixam a corrida mais difícil e pagam mais */
const AFFIX={
 vigor:{n:'Vigor',d:'monstros com +35% de vida'},
 furia:{n:'Fúria',d:'monstros causam +25% de dano'},
 inquietos:{n:'Inquietos',d:'monstros atacam mais rápido'},
 explosivos:{n:'Explosivos',d:'monstros explodem ao morrer: saia do círculo'}};
const GRADES=[{g:'S',c:'#ffd24a',m:1.5},{g:'A',c:'#ff8a3a',m:1.25},{g:'B',c:'#4ab8ff',m:1},{g:'C',c:'#c8d0cc',m:.8}];
const parTime=tier=>60+dRoomsN(tier)*22+tier*6;
const dRoomsN=tier=>tier<2?3:4;
const mmss=s=>{s=Math.max(0,Math.round(s));return(s/60|0)+':'+String(s%60).padStart(2,'0')};
function gradeOf(t,par){return t<=par?0:t<=par*1.4?1:t<=par*2?2:3}
const ri=(a,b)=>a+(Math.random()*(b-a+1)|0);

/* ---------- geração ---------- */
function genDungeon(tier,aff){const T_=PTIER[tier],th=DTHEME[TIER_THEME[tier]],nC=dRoomsN(tier),rooms=[];
 let x=3,cy=0;
 for(let i=0;i<=nC+1;i++){const kind=i===0?'start':i===nC+1?'boss':'fight';
  const w=kind==='start'?10:kind==='boss'?20:ri(13,16),h=kind==='start'?8:kind==='boss'?13:ri(9,11);let y;
  if(i===0)y=0;else{x+=ri(3,5);y=cy-ri(2,h-3)}
  const r={i,kind,x,y,w,h,mobs:[],on:0,clear:kind==='start'};rooms.push(r);
  if(kind!=='boss'){r.cy=y+ri(2,h-3);r.cx=x+w;cy=r.cy}x+=w}
 const minY=Math.min(...rooms.map(r=>r.y)),maxY=Math.max(...rooms.map(r=>r.y+r.h));for(const r of rooms){r.y+=3-minY;if(r.cy!==undefined)r.cy+=3-minY}
 const W=x+3,H=maxY-minY+6,g=new Uint8Array(W*H);
 for(const r of rooms)for(let yy=r.y;yy<r.y+r.h;yy++)for(let xx=r.x;xx<r.x+r.w;xx++)g[yy*W+xx]=1;
 const doors=[];
 for(let i=0;i<rooms.length-1;i++){const a=rooms[i],b=rooms[i+1];for(let xx=a.x+a.w;xx<b.x;xx++)for(let yy=a.cy-1;yy<=a.cy+1;yy++)g[yy*W+xx]=1;
  const col=b.x-1;for(let yy=a.cy-1;yy<=a.cy+1;yy++)g[yy*W+col]=2;
  doors.push({i,col,ty:a.cy-1,x:col*TS+8,y0:(a.cy-1)*TS,y1:(a.cy+2)*TS,open:i===0?1:0,h:i===0?0:1})}
 const D={tier,T:T_,th,aff,W,H,g,pw:W*TS,ph:H*TS,rooms,doors,obj:[],torch:[],t:0,deaths:0,done:0,mobs:[],cur:0,
  par:parTime(tier),boss:null,chest:null,exitP:null};
 const r0=rooms[0];D.spawn=[(r0.x+6)*TS,(r0.y+r0.h/2)*TS+8];D.entry={x:(r0.x+2)*TS+4,y:(r0.y+r0.h/2)*TS+10,armed:0,k:'entry'};
 /* pilares: sólidos, ajudam a fugir dos golpes do chefe */
 for(const r of rooms){if(r.kind==='start')continue;const pts=r.kind==='boss'?[[.22,.28],[.78,.28],[.22,.78],[.78,.78]]:Array.from({length:ri(1,3)},()=>[rnd(.3,.8),rnd(.3,.75)]);
  for(const[px_,py_]of pts){const p={k:'pillar',x:Math.round((r.x+r.w*px_)*TS),y:Math.round((r.y+r.h*py_)*TS),r:6};if(D.obj.some(o=>Math.hypot(o.x-p.x,o.y-p.y)<40))continue;D.obj.push(p)}}
 /* tochas na parede de cima das salas */
 for(const r of rooms)for(let xx=r.x+2;xx<r.x+r.w-1;xx+=5)D.torch.push({x:xx*TS+8,y:(r.y-1)*TS+9,ph:Math.random()*6});
 D.cv=paintDungeon(D);
 /* monstros já postos nas salas, longe da porta de entrada */
 const hpM=aff.includes('vigor')?1.35:1,atM=aff.includes('furia')?1.25:1;
 for(const r of rooms){if(r.kind==='fight'){const n=Math.min(8,4+(tier>>1)+ri(0,2));
   for(let k=0;k<n;k++){let px_,py_,ok=0;for(let tries=0;tries<30&&!ok;tries++){px_=(r.x+rnd(r.w*.35,r.w-1.5))*TS;py_=(r.y+rnd(1.4,r.h-1))*TS;ok=!D.obj.some(o=>Math.hypot(o.x-px_,o.y-py_)<14)&&!r.mobs.some(m=>Math.hypot(m.x-px_,m.y-py_)<14)}
    r.mobs.push(dMob(D,r,pick(T_.kinds),px_,py_,false,hpM,atM))}}
  const nf=rooms.length-2;if(r.kind==='fight'&&(r.i===nf||(tier>=3&&nf>=3&&r.i===Math.ceil(nf/2)))){const ks=T_.kinds.filter(k=>k!=='pink'),kd=pick(ks.filter(k=>k+'K'!==T_.boss))||pick(ks)||'teal';
   const m=dMob(D,r,kd+'K',(r.x+r.w*.72)*TS,(r.y+r.h*.5)*TS,false,hpM,atM);m.big=1;m.mini=1;m.nm=MININ[kd]||'Guardião';m.hp=m.mhp=Math.round(m.mhp*4.2);m.atk=Math.round(m.atk*1.4);m.xp*=4;
   if(r.mobs.length>3)r.mobs.pop();r.mobs.push(m);r.mini=m}
  if(r.kind==='boss'){const b=dMob(D,r,T_.boss,(r.x+r.w*.62)*TS,(r.y+r.h*.5)*TS,true,hpM,atM);r.mobs.push(b);D.boss=b}
  D.mobs.push(...r.mobs)}
 return D}
const MININ={teal:'Guardião do musgo',lava:'Guardião de brasa',void:'Guardião do vazio',ice:'Guardião de gelo'};
function dMob(D,r,c,x,y,boss,hpM,atM){const T_=D.T,t=D.tier;
 const s={i:-1,x,y,z:0,c,big:boss,st:'idle',t:0,cd:rnd(.4,2),fr:0,ft:rnd(0,1),air:0,face:1,flash:0,vx:0,vy:0,dead:0,dt:0,portal:1,dz:1,room:r.i,home:[x,y],aggro:0,boss:boss?1:0,
  atk:Math.round(T_.atk*(boss?1.6:1)*atM),xp:Math.round((boss?90:16)*(1+t*.6))};
 s.hp=s.mhp=Math.round((boss?680:60)*T_.hp*hpM);return s}

/* ---------- pintura do mapa (uma vez por masmorra) ---------- */
function paintDungeon(D){const{W,H,g,th}=D,pw=D.pw,ph=D.ph,c=mk(pw,ph),o=c.getContext('2d'),img=o.createImageData(pw,ph),P=img.data;
 const fl=h2r(th.fl),gr=h2r(th.gr),wa=h2r(th.wa),wd=h2r(th.wd),cap=h2r(th.cap),ac=h2r(th.ac),seed=Math.random()*1e4|0;
 const isF=(tx,ty)=>tx>=0&&ty>=0&&tx<W&&ty<H&&g[ty*W+tx]>0;
 const near=(tx,ty)=>{for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(isF(tx+i,ty+j))return true;return false};
 const put=(i,c,k)=>{P[i]=clamp(c[0]*k,0,255);P[i+1]=clamp(c[1]*k,0,255);P[i+2]=clamp(c[2]*k,0,255);P[i+3]=255};
 const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
 const theme=TIER_THEME[D.tier];
 for(let y=0;y<ph;y++)for(let x=0;x<pw;x++){const tx=x>>4,ty=y>>4,lx_=x&15,ly=y&15,i=(y*pw+x)*4,n=hash2(x,y,seed)*.08-.04;
  if(isF(tx,ty)){/* lajes de pedra: cada laje com tom próprio, rejunte escuro, lascas */
   let k=1+(hash2(tx,ty,seed+1)-.5)*.16+n;let col=fl;
   if(lx_===0||ly===0)col=mix(fl,gr,.75);else if(lx_===15||ly===15)k*=.9;else if(lx_===1||ly===1)k*=1.07;
   if(hash2(x>>1,y>>1,seed+2)<.012)col=gr;
   const f=fbm(x/26,y/26,seed+3,3);
   if(theme==='musgo'&&f>.6)col=mix(col,ac,clamp((f-.6)*4,0,.7));
   if(theme==='gelo'&&f>.58)col=mix(col,ac,clamp((f-.58)*3,0,.55));
   if(theme==='vazio'&&f>.64)col=mix(col,ac,.18);
   if(theme==='lava'&&Math.abs(fbm(x/18,y/18,seed+4,3)-.5)<.011){col=ac;k=1.15}
   /* sombra embaixo da parede de cima e junto das paredes do lado */
   if(!isF(tx,ty-1)&&ly<5)k*=.55+ly*.09;if(!isF(tx-1,ty)&&lx_<3)k*=.7+lx_*.1;if(!isF(tx+1,ty)&&lx_>12)k*=.7+(15-lx_)*.1;
   put(i,col,k);continue}
  if(isF(tx,ty+1)){/* face da parede: tijolos */
   const row=ly>>2,off=(row&1)*6,bx=(x+off)%12,mortar=(ly&3)===0||bx===0;let k=1+n+(hash2((x+off)/12|0,row+ty*4,seed+5)-.5)*.18;
   let col=mortar?wd:wa;if(ly===0||ly===1)col=mix(wa,[255,255,255],.12);if(ly>13)k*=.72;
   if(theme==='musgo'&&ly>9&&hash2(x,ty,seed+6)<.35)col=mix(col,ac,.55);
   put(i,col,k);continue}
  if(near(tx,ty)){let k=1+n*1.5;const edge=isF(tx,ty+1)||isF((x+1)>>4,ty)&&lx_===15||isF((x-1)>>4,ty)&&lx_===0;
   put(i,cap,edge?1.6:k);continue}
  P[i]=7;P[i+1]=6;P[i+2]=10;P[i+3]=255}
 o.putImageData(img,0,0);
 /* detalhes do chão: ossos, entulho, runas */
 const R=seeded(seed);
 for(const r of D.rooms){const n=Math.round(r.w*r.h/18);for(let k=0;k<n;k++){const x=Math.round((r.x+.5+R()*(r.w-1))*TS),y=Math.round((r.y+.6+R()*(r.h-1))*TS),t=R();
  if(t<.4){o.fillStyle='#d8d0bc';o.fillRect(x,y,5,1);o.fillRect(x-1,y-1,2,1);o.fillRect(x+4,y-1,2,1);o.fillRect(x-1,y+1,2,1);o.fillRect(x+4,y+1,2,1)}
  else if(t<.75){o.fillStyle=th.gr;for(let j=0;j<4;j++)o.fillRect(x+(R()*6|0),y+(R()*3|0),2,1+(R()*2|0))}
  else{o.globalAlpha=.35;o.strokeStyle=th.ac;o.beginPath();o.ellipse(x+.5,y+.5,6,3,0,0,TAU);o.stroke();o.globalAlpha=1}}}
 /* estandartes na parede da sala do chefe */
 const b=D.rooms[D.rooms.length-1];for(const fx of[.3,.7]){const x=Math.round((b.x+b.w*fx)*TS),y=(b.y-1)*TS+1;o.fillStyle='#1a1024';o.fillRect(x-5,y,11,16);o.fillStyle='#5a1a2a';o.fillRect(x-4,y+1,9,12);o.fillStyle='#7a2a3a';o.fillRect(x-4,y+1,2,12);o.fillStyle=RANKS[D.tier].c;o.fillRect(x-4,y+1,9,1);o.fillRect(x-1,y+4,3,4);o.fillRect(x,y+3,1,6);o.fillStyle='#5a1a2a';o.fillRect(x-4,y+13,2,2);o.fillRect(x+3,y+13,2,2);o.fillRect(x-1,y+13,3,1)}
 return c}
/* pilar de pedra (desenhado uma vez por tema) */
const PILL={};
function pillarSpr(th){if(PILL[th.wa])return PILL[th.wa];const c=mk(18,36),o=c.getContext('2d');
 const f=(x,y,w,h,col)=>{o.fillStyle=col;o.fillRect(x,y,w,h)};
 f(2,30,14,5,'#1a1024');f(3,31,12,3,th.wd);f(4,5,10,27,'#1a1024');f(5,6,8,25,th.wa);f(5,6,2,25,'#ffffff22');f(11,6,2,25,th.wd);
 for(let y=10;y<30;y+=6)f(5,y,8,1,th.wd);f(2,1,14,6,'#1a1024');f(3,2,12,4,th.wa);f(3,2,12,1,'#ffffff30');return PILL[th.wa]=c}

/* ---------- entrar e sair ---------- */
function fadeTo(cb){if(FADE)return;FADE={t:0,cb,did:0};hero.go=null;hero.tgt=null}
function fadeTick(dt){if(!FADE)return;FADE.t+=dt;if(FADE.t>=.3&&!FADE.did){FADE.did=1;FADE.cb()}if(FADE.t>=.75)FADE=null}
function fadeAlpha(){if(!FADE)return 0;const t=FADE.t;return t<.3?t/.3:Math.max(0,1-(t-.3)/.45)}
function enterDungeon(){const p=PORTAL;if(!p||DUN||FADE)return;
 fadeTo(()=>{const D=genDungeon(p.tier,p.aff||[]);D.field={slimes,LOOT,coins,x:p.x,y:p.y+14};DUN=D;slimes=D.mobs;LOOT=[];coins=[];SHOTS=[];TELE=[];P=[];FX=[];
  Object.assign(hero,{x:D.spawn[0],y:D.spawn[1],z:0,tgt:null,go:null,pend:-1,st:'move'});camX=hero.x-VW/2;camY=hero.y-VH/2;AUTO.run=null;
  toast(`Camada ${D.tier+1} · ${MAPS[MAP].layers[D.tier].n}`,`${D.rooms.length-2} salas + chefe · nota S em ${mmss(D.par)}`,RANKS[D.tier].c)})}
function leaveDungeon(win){const D=DUN;if(!D)return;
 fadeTo(()=>{/* o que ficou no chão vai para a bolsa */let n=0;for(const l of LOOT)if(BAG.length<BAG_MAX){BAG.push(l.it);n++}
  if(n)toast('Itens recolhidos',n+' ite'+(n>1?'ns foram':'m foi')+' para a bolsa','#9dffb0');
  const F=D.field;slimes=F.slimes;LOOT=F.LOOT;coins=F.coins;SHOTS=[];TELE=[];P=[];FX=[];DUN=null;
  Object.assign(hero,{x:F.x,y:F.y,z:0,tgt:null,go:null,pend:-1,st:'move'});camX=hero.x-VW/2;camY=hero.y-VH/2;AUTO.run=null;
  if(win&&PORTAL){PORTAL.st='closing';PORTAL.t=0}$('#boss').hidden=true;dirty=1;save()})}

/* ---------- colisão dentro da masmorra ---------- */
function dWalk(tx,ty){const D=DUN;if(tx<0||ty<0||tx>=D.W||ty>=D.H)return false;const v=D.g[ty*D.W+tx];if(v===1)return true;if(v!==2)return false;
 const d=D.doors.find(d=>d.col===tx&&ty>=d.ty&&ty<d.ty+3);return!d||d.open}
function dSolid(x,y,r){for(const o of DUN.obj)if(o.r&&Math.hypot(x-o.x,(y-o.y)*1.3)<o.r+r)return true;
 return!dWalk(Math.floor((x-r)/TS),Math.floor(y/TS))||!dWalk(Math.floor((x+r)/TS),Math.floor(y/TS))||!dWalk(Math.floor(x/TS),Math.floor((y-r*.6)/TS))||!dWalk(Math.floor(x/TS),Math.floor((y+2)/TS))}
const roomAt=(x,y,m=0)=>DUN.rooms.find(r=>x>=r.x*TS+m&&x<=(r.x+r.w)*TS-m&&y>=r.y*TS+m*.5&&y<=(r.y+r.h)*TS-2);

/* ---------- lógica ---------- */
function dungeonTick(dt){fadeTick(dt);const D=DUN;if(!D)return;
 if(!D.done)D.t+=dt;
 for(const d of D.doors){const tg=d.open?0:1;d.h+=(tg-d.h)*Math.min(1,dt*7)}
 /* entrar numa sala acorda os monstros e tranca a porta de trás */
 const h=hero,r=h.st!=='dead'&&roomAt(h.x,h.y,20);
 if(r&&!r.on&&!r.clear){r.on=1;D.cur=r.i;for(const m of r.mobs)m.aggro=1;const back=D.doors[r.i-1];if(back){back.open=0;dust(back.x,(back.y0+back.y1)/2,6)}
  shake=Math.max(shake,2);
  D.seen=Math.max(D.seen||0,r.i);
  if(r.kind==='boss'){alertBan('boss','⚠ Chefe ⚠',D.T.bn,'Fique fora das marcas vermelhas no chão');snd('boss');$('#boss').hidden=false}
  else if(r.mini){alertBan('mini','Mini-chefe',r.mini.nm,'Um guardião protege esta sala');snd('mini')}
  else toast(`Sala ${r.i} de ${D.rooms.length-2}`,'A porta se fechou: derrote todos os monstros',RANKS[D.tier].c)}
 for(const rr of D.rooms)if(rr.on&&!rr.clear&&rr.mobs.every(m=>m.dead)){rr.clear=1;
  for(const d of[D.doors[rr.i-1],D.doors[rr.i]])if(d&&!d.open){d.open=1;snd('door');for(let k=0;k<10;k++)P.push({k:'glow',x:d.x+rnd(-3,3),y:rnd(d.y0,d.y1),z:0,vx:rnd(-10,10),vy:rnd(-40,-10),life:.6,max:.6,c:'#9dffb0'})}
  if(rr.kind==='fight')toast('Sala limpa!','A próxima porta se abriu','#9dffb0')}
 /* a sala acorda junto se um monstro apanhar de longe */
 for(const m of D.mobs)if(m.aggro&&!m.dead){const rr=D.rooms[m.room];if(!rr.on&&!rr.clear){for(const o of rr.mobs)o.aggro=1}}
 /* marcas do chefe e das explosões */
 for(const t of TELE){t.t+=dt;if(t.t>=t.max&&!t.hit){t.hit=1;teleHit(t)}}TELE=TELE.filter(t=>t.t<t.max+.25);
 /* tochas soltam faíscas */
 if(Math.random()<dt*6){const t=pick(D.torch);P.push({k:'glow',x:t.x+rnd(-1,1),y:t.y-4,z:0,vx:rnd(-4,4),vy:rnd(-24,-10),life:.6,max:.6,c:pick(['#ffb050','#ffd890'])})}
 /* baú e portais */
 if(D.chest&&!D.chest.open&&h.st!=='dead'&&Math.hypot(h.x-D.chest.x,h.y-D.chest.y)<16)openChest();
 const E=D.entry,de=Math.hypot(h.x-E.x,h.y-E.y);if(de>26)E.armed=1;if(E.armed&&de<9&&h.st!=='dead'&&!D.done){E.armed=0;leaveDungeon(false);toast('Você saiu da masmorra','O portal continua aberto no campo','#c8d0cc')}
 if(D.exitP&&Math.hypot(h.x-D.exitP.x,h.y-D.exitP.y)<10&&h.st!=='dead')leaveDungeon(true)}
function teleHit(t){const h=hero,dx=(h.x-t.x)/t.r,dy=(h.y-t.y)/(t.r*.55);snd('boom');
 FX.push({k:'ring',x:t.x,y:t.y,r:t.r*.4,grow:t.r*5,life:.22,max:.22,c:t.c||'#ff6a4a'});dust(t.x,t.y,6);shake=Math.max(shake,t.r>40?4:2.5);
 for(let i=0;i<10;i++){const a=rnd(0,TAU),q=rnd(0,1);P.push({k:'glow',x:t.x+Math.cos(a)*t.r*q,y:t.y+Math.sin(a)*t.r*.55*q,z:0,vx:0,vy:rnd(-40,-15),life:.4,max:.4,c:t.c||'#ff8a5a'})}
 if(dx*dx+dy*dy<=1&&h.z<.5)hurtHero({x:t.x,y:t.y,atk:t.dmg})}
function tele(x,y,r,max,dmg,c){TELE.push({x,y,r,max,t:0,dmg,c})}

/* chefe: pulo esmagador, chuva de gosma e onda em volta dele; chama reforços em 50% e 25% */
function bossAI(s,dt){const D=DUN;if(!D||!(s.boss||s.mini)||!s.aggro||s.dead)return false;
 if(s.leap){const L=s.leap;L.t+=dt;const p=Math.min(1,L.t/L.max);s.x=lerp(L.x0,L.x1,p);s.y=lerp(L.y0,L.y1,p);s.air=Math.sin(p*Math.PI)*42;s.fr=p<.15?4:p<.85?6:8;
  if(p>=1){s.leap=null;s.air=0;s.st='idle';s.cd=.6;dust(s.x,s.y,10)}return true}
 if(s.boss&&!s.sum1&&s.hp<s.mhp*.5){s.sum1=1;summon(s,3);toast(D.T.bn+' chama reforços!','',RANKS[D.tier].c)}
 if(s.boss&&!s.sum2&&s.hp<s.mhp*.25){s.sum2=1;s.enr=1;summon(s,2);toast(D.T.bn+' está furioso!','Os ataques ficam mais rápidos','#ff6a6a')}
 if((s.stun||0)>0||(s.frz||0)>0||s.st==='hurt')return false;
 s.bt=(s.bt??(s.mini?3:2.4))-dt;if(s.bt>0)return false;s.bt=s.mini?4.2:s.enr?2.5:3.4;const h=hero,d=Math.hypot(h.x-s.x,h.y-s.y),col=slimeCol(s.c);
 const opts=['slam','rain'];if(d<80&&!s.mini)opts.push('nova','nova');const k=pick(opts);
 if(k==='slam'){let tx=h.x,ty=h.y;if(dSolid(tx,ty,6)){tx=s.x;ty=s.y}const T_=s.enr?.85:1.05;tele(tx,ty,s.mini?24:30,T_,Math.round(s.atk*1.5),col);s.leap={x0:s.x,y0:s.y,x1:tx,y1:ty,t:0,max:T_};s.st='leap';s.face=tx<s.x-3?0:tx>s.x+3?2:1}
 else if(k==='rain'){const n=s.mini?3:s.enr?5:4;for(let i=0;i<n;i++){const a=rnd(0,TAU),q=i?rnd(18,46):0;let x=h.x+Math.cos(a)*q,y=h.y+Math.sin(a)*q*.6;if(dSolid(x,y,4)){x=h.x;y=h.y}tele(x,y,18,.95+i*.18,s.atk,col)}}
 else tele(s.x,s.y,62,1.25,Math.round(s.atk*1.2),col);
 return false}
function summon(s,n){const D=DUN,r=D.rooms[s.room];for(let i=0;i<n;i++){const a=i/n*TAU,x=s.x+Math.cos(a)*30,y=s.y+Math.sin(a)*20;
 const m=dMob(D,r,pick(D.T.kinds),dSolid(x,y,4)?s.x:x,dSolid(x,y,4)?s.y:y,false,D.aff.includes('vigor')?1.35:1,D.aff.includes('furia')?1.25:1);m.aggro=1;m.st='spawn';m.t=0;m.fr=8;r.mobs.push(m);D.mobs.push(m);slimes.push(m);
 FX.push({k:'ring',x:m.x,y:m.y,r:4,grow:90,life:.3,max:.3,c:slimeCol(s.c)})}shake=Math.max(shake,3)}
function dunKill(s){const D=DUN;if(!D)return;rotEv('dkill');if(s.mini)rotEv('mini');if(s.boss)rotEv('boss');
 if(D.aff.includes('explosivos')&&!s.boss)tele(s.x,s.y,22,1.1,Math.round(s.atk*.9),'#ff8a3a');
 if(s.mini){const r=D.rooms[s.room];alertBan('down','Mini-chefe derrotado',s.nm,'');snd('win');shake=Math.max(shake,3)}
 if(s.boss){D.done=1;for(const m of D.mobs)if(!m.dead&&m!==s){m.hp=0;killSlime(m,0,0)}TELE=[];$('#boss').hidden=true;
  const r=D.rooms[s.room];after(.9,()=>{if(DUN!==D)return;D.chest={k:'chest',x:Math.round((r.x+r.w*.5)*TS),y:Math.round((r.y+r.h*.5)*TS),open:0,t:0};
   FX.push({k:'ring',x:D.chest.x,y:D.chest.y,r:4,grow:140,life:.35,max:.35,c:'#ffe28a'});dust(D.chest.x,D.chest.y,8)});
  alertBan('win','Chefe derrotado',D.T.bn,'Abra o baú: a recompensa depende da nota');snd('win')}}
/* baú do fim: nota pelo tempo, mortes custam 20 s */
function openChest(){const D=DUN,C=D.chest;C.open=1;C.t=0;const tt=D.t+D.deaths*20,gi=gradeOf(tt,D.par),G_=GRADES[gi],T_=D.T,am=1+D.aff.length*.15;
 const rp=Math.round(T_.rp*G_.m*am),xp=Math.round(T_.xp*G_.m),co=Math.round(T_.co*G_.m*am),r0=rankIdx(),items=[];
 const nI=[3,2,2,1][gi],minR=[2,1,1,0][gi];for(let i=0;i<nI;i++)items.push(rollItem(D.tier,i?Math.max(0,minR-1):minR));
 if(Math.random()<[1,.5,.25,.12][gi])items.push(rollRelic(D.tier,gi===0?1:0));
 HUNT.rp+=rp;HUNT.closed++;const best=HUNT.best[D.tier];D.first=best===undefined;if(best===undefined||gi<best)HUNT.best[D.tier]=gi;hero.coins+=co;ITEMS.hp+=2;ITEMS.sp+=1;chestMats(gi,D.tier,C.x,C.y);
 snd('chest');items.forEach((it,i)=>dropSnd(it.r,.45+i*.3));if(typeof skinChest==='function')skinChest(gi);
 for(const it of items){if(BAG.length<BAG_MAX)BAG.push(it);else{const a=rnd(0,TAU);LOOT.push({x:C.x,y:C.y+6,z:0,h:4,vx:Math.cos(a)*30,vy:Math.sin(a)*16,vz:90,t:0,it})}}
 gainXP(xp,C.x,C.y-10);rotEv('grade',gi);qEvent('portal');const r1=rankIdx();
 for(let i=0;i<30;i++)P.push({k:'glow',x:C.x+rnd(-6,6),y:C.y-rnd(4,12),z:0,vx:rnd(-40,40),vy:rnd(-90,-30),life:rnd(.6,1.1),max:1.1,c:pick(['#ffe28a','#ffffff',G_.c])});
 sfx({k:'pillar',x:C.x,y:C.y,w:12,max:.8,c:'255,226,138'});shake=Math.max(shake,3);
 const r=D.rooms[D.rooms.length-1];D.exitP={k:'exit',x:(r.x+r.w-3)*TS,y:Math.round((r.y+r.h*.5)*TS)+8};
 D.result={gi,tt,rp,xp,co,items,up:r1>r0?r1:-1};dirty=1;save();after(.7,()=>{if(DUN===D)openResult()});
 qEvent('rank',r1)}
function dunDeath(){const D=DUN;D.deaths++;TELE=[];const r=D.rooms[D.cur];
 /* a sala em luta volta ao começo: monstros curados e em casa, porta de trás aberta */
 if(r&&r.on&&!r.clear){r.on=0;for(const m of r.mobs){if(m.dead)continue;m.aggro=0;m.hp=m.mhp;m.x=m.home[0];m.y=m.home[1];m.leap=null;m.air=0;m.st='idle';m.sum1=m.sum2=m.enr=0}
  r.mobs=r.mobs.filter(m=>!m.dead||!m.boss);const back=D.doors[r.i-1];if(back)back.open=1;$('#boss').hidden=true}
 return D.spawn}

/* ---------- janela de resultado ---------- */
function openResult(){const D=DUN,R_=D.result;if(!R_)return;$('#dgTitle').textContent='Resultado da masmorra';const G_=GRADES[R_.gi],box=$('#dgBody');
 box.innerHTML=`<div class="dgres"><div class="grade" style="--c:${G_.c}">${G_.g}</div><div><b>${RIFT.n} · camada ${D.tier+1} concluída</b>
  <span>Tempo ${mmss(D.t)}${D.deaths?` + ${D.deaths*20} s de quedas`:''} · nota S em ${mmss(D.par)}</span>
  ${D.aff.length?`<span>Modificadores: ${D.aff.map(a=>AFFIX[a].n).join(', ')} (+${D.aff.length*15}% recompensa)</span>`:''}</div></div>
  <ul class="dgrw"><li>+${R_.rp} pontos de rank</li><li>+${R_.xp} EXP</li><li>+${R_.co} moedas</li><li>+2 poções de vida, +1 de mana</li>
  ${R_.items.map(it=>`<li style="color:${RAR[it.r].c}">${it.nome} <small>${RAR[it.r].n}</small></li>`).join('')}</ul>
  ${R_.up>=0?`<p class="dgup" style="--c:${RANKS[R_.up].c}">Novo rank: <b>${RANKS[R_.up].r}</b>! A Associação liberou masmorras mais fortes.</p>`:''}
  ${D.first?`<blockquote class="story"><b>Camada ${D.tier+1} · ${MAPS[MAP].layers[D.tier].n}</b>${MAPS[MAP].layers[D.tier].t}</blockquote>`:''}
  ${D.first&&allLayers()&&!HUNT.maps[MAP]?`<p class="dgup" style="--c:#ff8a8a">Todas as camadas concluídas! O núcleo da fenda ficou exposto. Abra a Associação (B) e aceite a missão final ${MAPS[MAP].story.de||"do"} ${MAPS[MAP].story.by}.</p>`:''}
  <p class="note">A saída apareceu na sala do chefe. Nota S: termine dentro do tempo; A até 40% a mais; B até o dobro.</p>`;
 $('#dgV').hidden=false;PAUSED=true;setTimeout(()=>$('#dgOk').focus(),0)}
function closeResult(){if($('#dgV').hidden)return;$('#dgV').hidden=true;PAUSED=anyModal()}
$('#dgOk').onclick=closeResult;$('#dgV').addEventListener('pointerdown',e=>{if(e.target.id==='dgV')closeResult()});
addEventListener('keydown',e=>{if(!$('#dgV').hidden&&(e.code==='Escape'||e.code==='Enter')){e.preventDefault();closeResult()}});

/* ---------- desenho ---------- */
function dunGround(ox,oy){lx.drawImage(DUN.cv,Math.round(ox),Math.round(oy))}
/* tochas: suporte de ferro e chama animada, sempre atrás de quem anda */
function dunWall(ox,oy){for(const t of DUN.torch){const x=Math.round(t.x+ox),y=Math.round(t.y+oy);if(x<-10||x>VW+10||y<-20||y>VH+10)continue;
 px(x-1,y,'#1a1024',3,4);px(x,y+1,'#6a5a4a',1,2);const f=Math.floor(T*10+t.ph*3)%3;
 lx.globalCompositeOperation='lighter';const g=lx.createRadialGradient(x+.5,y-3,0,x+.5,y-3,14);g.addColorStop(0,'rgba(255,170,80,.35)');g.addColorStop(1,'rgba(255,170,80,0)');lx.fillStyle=g;lx.fillRect(x-14,y-17,29,28);lx.globalCompositeOperation='source-over';
 px(x-1,y-3-f%2,'#ff7a2a',3,3);px(x,y-5-f,'#ffb84a',1,3);px(x,y-2,'#fff2b8',1,1)}}
function dunObjs(L,vis){const D=DUN;for(const o of D.obj)if(vis(o.x,o.y))L.push([o.y,11,o]);for(const d of D.doors){L.push([d.y0+3,11,{k:'door',d,pt:0}],[d.y1-2,11,{k:'door',d,pt:1}])}
 if(D.chest)L.push([D.chest.y,11,D.chest]);L.push([D.entry.y,11,D.entry]);if(D.exitP)L.push([D.exitP.y,11,D.exitP])}
function drawDunObj(e,ox,oy){const D=DUN;
 if(e.k==='pillar'){const s=pillarSpr(D.th);lx.drawImage(s,Math.round(e.x+ox-9),Math.round(e.y+oy-33));return}
 if(e.k==='door'){/* barreira: dois pilarzinhos de pedra e uma cortina de energia que some quando a sala fica limpa */
  const d=e.d,x=Math.round(d.x+ox),hh=Math.round(26*d.h),c=d.open?'159,255,176':'255,74,74';
  if(hh>1&&!e.pt){lx.globalCompositeOperation='lighter';for(let y=d.y0+3;y<d.y1-2;y++){const Y=Math.round(y+oy),w=(Math.sin(y*.7+T*9)+1)*.5;
    lx.fillStyle=`rgba(${c},${(.18+.22*w)*d.h})`;lx.fillRect(x-2,Y-hh,5,hh);if((y+Math.floor(T*20))%7===0){lx.fillStyle=`rgba(255,255,255,${.5*d.h})`;lx.fillRect(x-1,Y-hh+((y*13+Math.floor(T*30))%hh),1,2)}}
   lx.globalCompositeOperation='source-over'}
  {const py=e.pt?d.y1-2:d.y0+3,Y=Math.round(py+oy);px(x-3,Y-27,'#1a1024',7,28);px(x-2,Y-26,D.th.wa,5,26);px(x-2,Y-26,'#ffffff30',5,1);px(x+1,Y-25,D.th.wd,1,25);px(x-1,Y-18,d.open?'#9dffb0':'#ff4a4a',3,2)}
  return}
 if(e.k==='chest'){const x=Math.round(e.x+ox),y=Math.round(e.y+oy);lx.drawImage(SPR.sh.b,x-(SPR.sh.b.width>>1),y-(SPR.sh.b.height>>1));
  if(!e.open){lx.globalCompositeOperation='lighter';lx.globalAlpha=.25+.15*Math.sin(T*4);pixEllipse(x,y-6,14,10,'#ffd24a');lx.globalAlpha=1;lx.globalCompositeOperation='source-over'}
  px(x-9,y-11,'#1a1024',19,12);px(x-8,y-10,'#8a5a32',17,10);px(x-8,y-6,'#6a4224',17,1);px(x-8,y-10,'#b07a48',17,1);px(x-9,y-11,'#1a1024',1,12);
  for(const bx of[-6,5])px(x+bx,y-10,'#d8b04a',2,10);
  if(e.open){px(x-9,y-18,'#1a1024',19,7);px(x-8,y-17,'#b07a48',17,5);px(x-7,y-12,'#ffe28a',15,2)}else{px(x-9,y-15,'#1a1024',19,5);px(x-8,y-14,'#b07a48',17,3);px(x-1,y-9,'#ffe28a',3,3)}return}
 if(e.k==='entry'||e.k==='exit'){const col=e.k==='exit'?'#ffe28a':'#c8d0cc';drawPortal({x:e.x,y:e.y,tier:D.tier,st:'open',t:9,col},ox,oy)}}
function drawTele(ox,oy){for(const t of TELE){if(t.hit)continue;const p=Math.min(1,t.t/t.max),x=Math.round(t.x+ox),y=Math.round(t.y+oy),rx=Math.round(t.r),ry=Math.round(t.r*.55);
 lx.globalAlpha=.16+p*.1;pixEllipse(x,y,rx,ry,'#ff2a2a');lx.globalAlpha=.32;if(p>.05)pixEllipse(x,y,Math.max(1,Math.round(rx*p)),Math.max(1,Math.round(ry*p)),'#ff5a3a');lx.globalAlpha=1;
 ellipseRing(x,y,rx,ry,p>.75&&Math.floor(T*16)%2?'#ffffff':'#ff4a3a',.95)}}
function dunLights(){const D=DUN,L=[];for(const t of D.torch)L.push([t.x,t.y-3,64,D.th.lt,.85]);
 if(D.chest)L.push([D.chest.x,D.chest.y-8,50,'255,220,120',.8]);L.push([D.entry.x,D.entry.y-20,50,'200,200,255',.7]);if(D.exitP)L.push([D.exitP.x,D.exitP.y-20,60,'255,230,150',.9]);
 for(const t of TELE)if(!t.hit)L.push([t.x,t.y,t.r+10,'255,80,60',.5]);return L}
/* próximo objetivo para a seta da borda: a porta aberta, o baú ou a saída */
function dunGoal(){const D=DUN;if(D.exitP)return[D.exitP.x,D.exitP.y,'#ffe28a'];if(D.chest&&!D.chest.open)return[D.chest.x,D.chest.y,'#ffe28a'];
 const r=D.rooms.find(r=>!r.clear);if(!r)return null;if(r.on){const m=r.mobs.find(m=>!m.dead);return m?[m.x,m.y,'#ff8a8a']:null}const d=D.doors[r.i-1];return d?[d.x+12,(d.y0+d.y1)/2,RANKS[D.tier].c]:null}
function dunHud(){const D=DUN,el=$('#pstat');const fight=D.rooms.filter(r=>r.kind==='fight'),cl=fight.filter(r=>r.clear).length,tt=D.t+D.deaths*20,gi=gradeOf(tt,D.par),G_=GRADES[gi];
 const left=D.mobs.filter(m=>!m.dead&&D.rooms[m.room].on).length,b=D.boss;
 el.innerHTML=`<b style="color:${RANKS[D.tier].c}">Masmorra ${RANKS[D.tier].r}</b>${D.done?'Concluída':D.rooms[D.rooms.length-1].on?'Chefe':`Salas ${cl}/${fight.length}`} · <i class="tm" style="color:${G_.c}">${mmss(tt)} ${G_.g}</i><span>${left&&!D.done?left+' monstros':''}</span>`;
 dunMap();if(b&&!$('#boss').hidden){$('#bossN').textContent=D.T.bn;$('#bossI').style.width=Math.max(0,b.hp/b.mhp*100).toFixed(1)+'%'}}

/* ---------- alertas grandes na tela: chefe, mini-chefe, vitória ---------- */
let ALT=0;
function alertBan(k,t,n,sub){const el=$('#alert');if(!el)return;clearTimeout(ALT);
 el.className='';void el.offsetWidth;el.className='on '+k;el.innerHTML=`<i></i><b>${t}</b><em>${n||''}</em>${sub?`<span>${sub}</span>`:''}<i></i>`;el.hidden=false;
 ALT=setTimeout(()=>{el.className='';el.hidden=true},k==='boss'?3200:2600)}

/* ---------- minimapa da masmorra: só mostra o que já foi visto ---------- */
function dunMap(){const D=DUN,cv=$('#mmap');if(!D||!cv)return;const k=2,W=D.W*k,H=D.H*k;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
 const o=cv.getContext('2d');o.clearRect(0,0,W,H);o.fillStyle='#0a0810cc';o.fillRect(0,0,W,H);
 const seen=Math.min(D.rooms.length-1,(D.seen||0)+1),lim=D.rooms[seen].x+D.rooms[seen].w+1,last=D.rooms.length-1;
 /* chão visto */
 for(let ty=0;ty<D.H;ty++)for(let tx=0;tx<Math.min(lim,D.W);tx++){const v=D.g[ty*D.W+tx];if(!v)continue;
  const r=D.rooms.find(r=>tx>=r.x&&tx<r.x+r.w&&ty>=r.y&&ty<r.y+r.h);
  o.fillStyle=!r?'#4a5450':r.i===D.cur?'#9fb8ac':r.kind==='boss'?'#7a3646':r.clear||r.kind==='start'?'#3f6a52':'#5c6862';o.fillRect(tx*k,ty*k,k,k)}
 /* sala do chefe sempre marcada, mesmo antes de ver */
 const B=D.rooms[last];o.strokeStyle='#ff5a6a';o.lineWidth=1;o.strokeRect(B.x*k+.5,B.y*k+.5,B.w*k-1,B.h*k-1);
 const bx=(B.x+B.w/2)*k,by=(B.y+B.h/2)*k;o.fillStyle='#ff5a6a';o.fillRect(bx-3,by-1,6,2);o.fillRect(bx-1,by-3,2,6);
 /* portas */
 for(const d of D.doors){if(d.col>lim)continue;o.fillStyle=d.open?'#7dff9a':'#ff4a4a';o.fillRect(d.col*k,d.ty*k,k,3*k)}
 /* monstros nas salas acordadas, mini-chefe maior */
 for(const m of D.mobs){if(m.dead||!D.rooms[m.room].on)continue;const s=m.boss||m.mini?4:2;o.fillStyle=m.boss?'#ff3a4a':m.mini?'#ffb03a':'#ff8a8a';o.fillRect(Math.round(m.x/TS*k-s/2),Math.round(m.y/TS*k-s/2),s,s)}
 if(D.chest&&!D.chest.open){o.fillStyle='#ffe28a';o.fillRect(D.chest.x/TS*k-2,D.chest.y/TS*k-2,4,4)}
 if(D.exitP){o.fillStyle='#c89aff';o.fillRect(D.exitP.x/TS*k-2,D.exitP.y/TS*k-2,4,4)}
 /* herói pisca */
 const hx=hero.x/TS*k,hy=hero.y/TS*k;const X=Math.round(hx),Y=Math.round(hy);o.fillStyle='#1a1024';o.fillRect(X-4,Y-4,8,8);o.fillStyle=(T*4|0)%2?'#ffffff':'#7dffb0';o.fillRect(X-3,Y-3,6,6)}
