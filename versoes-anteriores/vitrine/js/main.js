'use strict';
/* Vitrine: carregamento, jogo, efeitos e desenho */
const SPR={},SL={},SMR={};let HS=[],ready=false;
const cv=$('#c'),ctx=cv.getContext('2d'),stage=$('#stage');
const lo=mk(320,180),lx=lo.getContext('2d'),rc=mk(320,180),rx=rc.getContext('2d'),dark=mk(320,180),dkx=dark.getContext('2d');
let SC=3,VW=320,VH=180,DPR=1,vign=null,camX=0,camY=0,T=0,hitstop=0,shake=0,night=0,nightTo=0,slow=false;
function resize(){DPR=Math.min(devicePixelRatio||1,3);const w=stage.clientWidth*DPR,h=stage.clientHeight*DPR;SC=Math.max(2,Math.floor(Math.min(w,h)/250));VW=Math.ceil(w/SC);VH=Math.ceil(h/SC);
 for(const c of[lo,rc,dark]){c.width=VW;c.height=VH}cv.width=VW*SC;cv.height=VH*SC;cv.style.width=VW*SC/DPR+'px';cv.style.height=VH*SC/DPR+'px';
 vign=mk(VW,VH);const v=vign.getContext('2d'),g=v.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*.35,VW/2,VH/2,Math.max(VW,VH)*.78);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(10,12,34,.42)');v.fillStyle=g;v.fillRect(0,0,VW,VH)}
const tintC=mk(96,96),tintX=tintC.getContext('2d');
function tinted(img,col){tintX.clearRect(0,0,96,96);tintX.globalCompositeOperation='source-over';tintX.drawImage(img,0,0);tintX.globalCompositeOperation='source-in';tintX.fillStyle=col;tintX.fillRect(0,0,96,96);tintX.globalCompositeOperation='source-over';return tintC}
function swayFrames(base,pivot){return[-1,0,1].map(k=>{if(!k)return base;const c=mk(base.width,base.height),x=c.getContext('2d');for(let y=0;y<base.height;y++){const off=y<pivot?Math.round(k*1.7*(pivot-y)/pivot):0;x.drawImage(base,0,y,base.width,1,off,y,base.width,1)}return c})}
function cloudTex(){const P=128,c=mk(P,P),img=new ImageData(P,P),D=img.data,pn=(x,y,f,s)=>{const X=x*f/P,Y=y*f/P,xi=Math.floor(X),yi=Math.floor(Y),xf=X-xi,yf=Y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),h=(a,b)=>hash2(((a%f)+f)%f,((b%f)+f)%f,s);return lerp(lerp(h(xi,yi),h(xi+1,yi),u),lerp(h(xi,yi+1),h(xi+1,yi+1),u),v)};
 for(let y=0;y<P;y++)for(let x=0;x<P;x++){const v=pn(x,y,4,1)*.6+pn(x,y,8,2)*.3+pn(x,y,16,3)*.1,i=(y*P+x)*4,a=v>.62?.16:v>.56?.08:0;D[i]=12;D[i+1]=34;D[i+2]=52;D[i+3]=a*255}
 c.getContext('2d').putImageData(img,0,0);const c2=mk(256,256),x2=c2.getContext('2d');x2.imageSmoothingEnabled=false;x2.drawImage(c,0,0,256,256);return c2}

/* ---------- carregamento em etapas (com barra de progresso) ---------- */
function makeTasks(){
 const Q=[];
 Q.push(buildTerrain);
 Q.push(()=>{SPR.tree=[[3,0],[0,1],[9,2],[54,0]].map(([s,k])=>swayFrames(render3d(treePrims(s,k),72,80,36,74,0),56))});
 Q.push(()=>{SPR.bush=[1,2,3].map(s=>render3d(bushPrims(s*7,s===2),36,26,18,22,0));SPR.rock=[1,2,3].map(s=>render3d(rockPrims(s*13),36,26,18,22,.4*s))});
 Q.push(()=>{SPR.pillar=render3d(pillarPrims(0),40,50,20,46,.35);SPR.pillarB=render3d(pillarPrims(1),40,50,20,46,.6);SPR.arch=render3d(archPrims(),72,56,36,50,0);SPR.plinth=render3d(plinthPrims(),32,22,16,18,.4)});
 Q.push(()=>{SPR.crystal=[0,1,2,3,4,5].map(k=>render3d(crystalPrims(),28,36,14,32,k*Math.PI/18));SPR.fence=render3d(fencePrims(),52,30,26,24,0);SPR.sign=render3d(signPrims(),24,28,12,24,-.3);SPR.coin=[0,.8,1.35,2.2].map(a=>render3d(coinPrims(),12,12,6,10,a))});
 Q.push(()=>{SPR.dummy=[-3,-2,-1,0,1,2,3].map(k=>render3d(dummyPrims(k*.1),44,50,22,46,.2))});
 Q.push(()=>{SPR.clump=[0,1,2].map(ty=>[-2,-1,0,1,2].map(l=>clumpSpr(ty,l,0)));SPR.cut=clumpSpr(0,0,1);SPR.bfly=['#ffd84a','#7fd8ff','#ff9ad1'].map(c=>[butterflySpr(c,1),butterflySpr(c,0)]);
  SPR.sh={s:shadowSpr(9,3),m:shadowSpr(7,3),b:shadowSpr(13,4),c:shadowSpr(3,1)};SPR.cloud=cloudTex()});
 for(const c of['teal','pink','gold'])Q.push(()=>{SL[c]=[-.5,0,.5].map(y=>SLF.map((_,k)=>render3d(slimePrims(SM[c],k,c==='gold'),44,42,22,36,y)))});
 Q.push(()=>{for(const ty of[1,2,3]){SMR[ty]=[];for(let d=0;d<8;d++){const p=d*Math.PI/4;SMR[ty][d]=[0,1,2].map(f=>smearSpr(Math.atan2(Math.cos(p),Math.sin(p)),ty,f))}}SMR[4]=[0,1,2].map(f=>smearSpr(-Math.PI/2,4,f))});
 for(let d=0;d<8;d++){HS[d]={};for(const an in HANIM){HS[d][an]=[];for(let f=0;f<HANIM[an];f++)Q.push(()=>{HS[d][an][f]=render3d(heroPrims(heroPose(an,f)),HCW,HCH,HOX,HOY,d*Math.PI/4,HSC)})}}
 Q.push(()=>{placeObjects();bakeShadow(dummy.x+4,dummy.y+1,10,4)});
 Q.push(colorize);
 return Q;
}
function boot(){
 resize();new ResizeObserver(resize).observe(stage);
 const Q=makeTasks(),total=Q.length;let i=0;const bar=$('#ldBar'),txt=$('#ldTxt');
 const step=()=>{const t0=performance.now();while(i<total&&performance.now()-t0<14)Q[i++]();const p=i/total;bar.style.width=(p*100).toFixed(1)+'%';
  txt.textContent=p<.06?'Esculpindo o terreno…':p<.2?'Plantando árvores e ruínas…':p<.92?'Desenhando a caçadora em 8 direções…':'Pintando o mundo…';
  if(i<total)requestAnimationFrame(step);else{initWorld();ready=true;$('#loading').classList.add('done');setTimeout(()=>$('#loading').remove(),700)}};
 requestAnimationFrame(step);requestAnimationFrame(loop);
}

/* ---------- entidades ---------- */
const hero={x:400,y:478,z:0,dir:4,anim:'idle',f:0,ft:0,st:'move',t:0,combo:0,hit:0,queued:0,atkBuf:0,hp:100,mhp:100,inv:0,flash:0,vx:0,vy:0,dashCd:0,ghT:0,stepT:0,coins:0,charged:0,fx:0,fy:-1,smear:null,d0:0};
const dummy={x:318,y:332,z:0,tilt:0,tv:0,acc:0,accT:0,flash:0};
const SPAWNS=[[470,300],[560,330],[650,292],[720,385],[470,520],[262,322],[118,476]];
let slimes=[],coins=[],bflies=[],flies=[],P=[],FX=[],texts=[],ghosts=[];const combo={n:0,t:0};
function newSlime(i){const sp=SPAWNS[i],c=i===3?'gold':i%2?'pink':'teal';const s={i,x:sp[0]+rnd(-12,12),y:sp[1]+rnd(-8,8),z:0,c,big:c==='gold',st:'spawn',t:0,cd:rnd(.5,2),fr:8,ft:rnd(0,1),air:0,face:1,flash:0,vx:0,vy:0,dead:0,dt:0};s.hp=s.mhp=s.big?150:60;
 for(let k=0;k<10;k++)P.push({k:'px',x:s.x+rnd(-6,6),y:s.y,z:rnd(0,4),vx:rnd(-30,30),vy:rnd(-12,12),vz:rnd(40,90),life:.6,max:.6,c:pick(['#7a5a3e','#5fae46','#8fcf6a'])});return s}
function initWorld(){slimes=SPAWNS.map((_,i)=>newSlime(i));
 for(let i=0;i<7;i++)bflies.push({x:rnd(120,700),y:rnd(260,540),h:rnd(10,20),tx:0,ty:0,t:0,ph:rnd(0,9),c:i%3,vx:0,vy:0});
 for(let i=0;i<34;i++){const lvl=Math.random()<.35;flies.push({x:rnd(20,780),y:lvl?rnd(30,190):rnd(250,590),ph:rnd(0,9),h:rnd(4,16)})}}

/* ---------- entrada ---------- */
const keys=new Set(),pressed=new Set(),released=new Set();let joy=null,tAtk=false,tSp=false,tSpP=false,tDash=false;
addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();if(!e.repeat)pressed.add(e.code);keys.add(e.code)});
addEventListener('keyup',e=>{keys.delete(e.code);released.add(e.code)});addEventListener('blur',()=>keys.clear());
const act={};
function readInput(){act.atk=pressed.has('KeyJ')||pressed.has('KeyZ')||tAtk;act.dash=pressed.has('Space')||pressed.has('ShiftLeft')||pressed.has('ShiftRight')||pressed.has('KeyL')||tDash;
 act.spPress=pressed.has('KeyK')||pressed.has('KeyX')||tSpP;act.spHeld=keys.has('KeyK')||keys.has('KeyX')||tSp;tAtk=tDash=tSpP=false;pressed.clear();released.clear()}
function moveVec(){if(joy&&(joy.vx||joy.vy)){const m=Math.hypot(joy.vx,joy.vy);return m<.2?null:[joy.vx/Math.max(1,m),joy.vy/Math.max(1,m)]}
 let x=0,y=0;if(keys.has('KeyA')||keys.has('ArrowLeft'))x--;if(keys.has('KeyD')||keys.has('ArrowRight'))x++;if(keys.has('KeyW')||keys.has('ArrowUp'))y--;if(keys.has('KeyS')||keys.has('ArrowDown'))y++;
 if(!x&&!y)return null;const m=Math.hypot(x,y);return[x/m,y/m]}
const dirOf=(x,y)=>((Math.round(Math.atan2(x,y)/(Math.PI/4))%8)+8)%8;

/* ---------- colisão e níveis de altura ---------- */
function solidHit(x,y,r){for(const o of OBJ){if(Math.abs(o.x-x)>40||Math.abs(o.y-y)>30)continue;if(o.r&&Math.hypot(x-o.x,(y-o.y)*1.3)<o.r+r)return true;if(o.solids)for(const s of o.solids)if(Math.hypot(x-o.x-s[0],(y-o.y-s[1])*1.3)<s[2]+r)return true}
 return Math.hypot(x-dummy.x,(y-dummy.y)*1.3)<6+r}
function levelAt(x,y,zc,sl){if(x<6||x>MW-6||y<28||y>MH-4)return null;
 if(inStairs(x,y))return sl?null:stairZ(y);
 const pl=inPlat(x,y);if(pl){if(zc<.5||sl)return null}else{if(zc>.5)return null;if(WAT[(y|0)*MW+(x|0)])return null}
 if(solidHit(x,y,sl?5:3))return null;return pl?1:0}
function moveEnt(e,dx,dy,sl){const tryM=(nx,ny)=>{const z=levelAt(nx,ny,e.z,sl);if(z===null)return false;if(inStairs(e.x,e.y)&&!inStairs(nx,ny)&&Math.abs(z-e.z)>.3)return false;e.x=nx;e.y=ny;e.z=z;return true};
 if(!tryM(e.x+dx,e.y+dy))if(!tryM(e.x+dx,e.y))tryM(e.x,e.y+dy)}

/* ---------- efeitos ---------- */
function dust(x,y,n,z=0){for(let i=0;i<n;i++)P.push({k:'dust',x:x+rnd(-3,3),y:y+rnd(-1,1),z:z*CH,r:rnd(1,2.2),gr:rnd(5,9),vx:rnd(-12,12),vy:rnd(-4,4),life:rnd(.35,.55),max:.5,c:'#e8dcc0'})}
function spark(x,y,big){for(let i=0;i<(big?9:6);i++){const a=rnd(0,TAU);P.push({k:'spark',x,y,a,len:rnd(5,big?13:9),life:.16,max:.16,c:i%2?'#ffffff':'#ffe17a'})}
 FX.push({k:'burst',x,y,r:2,life:.12,max:.12,big})}
function spawnText(x,y,z,s,c,big){texts.push({x:x+rnd(-4,4),y,z,s,c,big,t:0})}
function ghost(){const h=hero;ghosts.push({img:HS[h.dir][h.anim][h.f],x:h.x-HOX,y:h.y-h.z*CH-HOY,k:h.y-h.z*CH-.1,life:.26})}

/* ---------- combate ---------- */
function targets(){const L=slimes.filter(s=>!s.dead&&s.st!=='spawn');L.push(dummy);return L}
function startAtk(c){const h=hero;let best=null,bd=62;for(const t of targets()){const d=Math.hypot(t.x-h.x,t.y-h.y);if(d<bd&&Math.abs((t.z||0)-h.z)<.5){bd=d;best=t}}
 const mv=moveVec();if(best)h.dir=dirOf(best.x-h.x,best.y-h.y);else if(mv)h.dir=dirOf(mv[0],mv[1]);
 const a=h.dir*Math.PI/4;h.fx=Math.sin(a);h.fy=Math.cos(a);Object.assign(h,{st:'atk',combo:c,t:0,hit:0,queued:0});h.smear={type:c,dir:h.dir,t:0}}
function startDash(mv){const h=hero;if(mv)h.dir=dirOf(mv[0],mv[1]);const a=h.dir*Math.PI/4;Object.assign(h,{st:'dash',t:0,vx:Math.sin(a)*300,vy:Math.cos(a)*300,dashCd:.45,inv:.22,ghT:0,anim:'dash',f:0,smear:null});dust(h.x,h.y,4,h.z)}
function startSpin(){const h=hero;Object.assign(h,{st:'spin',t:0,hit:0,d0:h.dir});h.smear={type:4,dir:0,t:0}}
function damage(t,mult,ux,uy,kb){let d=rnd(11,15)*mult;const crit=Math.random()<.16;if(crit)d*=1.6;d=Math.round(d);
 const hy=t===dummy?22:t.big?14:10;spark(t.x,t.y-(t.z||0)*CH-hy,crit);spawnText(t.x,t.y-hy-8,t.z||0,String(d),crit?'#ffd54a':mult>1.5?'#ffe9b0':'#ffffff',crit||mult>1.5);
 combo.n++;combo.t=2.4;
 if(t===dummy){dummy.flash=.1;dummy.tv+=(ux>=0?1:-1)*(2.5+mult*2);dummy.acc+=d;dummy.accT=3;return}
 t.hp-=d;t.flash=.12;t.st='hurt';t.t=0;t.vx=ux*kb;t.vy=uy*kb;t.air=0;
 const col=t.c==='teal'?'#7ff0dc':t.c==='pink'?'#ffb0d2':'#ffe08a';for(let i=0;i<5;i++)P.push({k:'drop',x:t.x,y:t.y,z:hy,vx:ux*rnd(30,80)+rnd(-30,30),vy:uy*rnd(20,50)+rnd(-15,15),vz:rnd(40,100),life:.7,max:.7,c:col});
 if(t.hp<=0)killSlime(t,ux,uy)}
function killSlime(s,ux,uy){s.dead=1;s.dt=0;const col=s.c==='teal'?'#6fe6d0':s.c==='pink'?'#ff9cc6':'#ffd56a';
 for(let i=0;i<18;i++)P.push({k:'drop',x:s.x,y:s.y,z:8,vx:rnd(-90,90)+ux*40,vy:rnd(-45,45)+uy*25,vz:rnd(60,150),life:rnd(.6,1),max:1,c:col});
 FX.push({k:'puddle',x:s.x,y:s.y,r:s.big?11:8,life:2.2,max:2.2,c:col});FX.push({k:'ring',x:s.x,y:s.y,r:4,grow:120,life:.28,max:.28,c:'#ffffff'});
 for(let i=0,n=s.big?6:2+(Math.random()*2|0);i<n;i++)coins.push({x:s.x,y:s.y,z:6,vx:rnd(-50,50),vy:rnd(-30,30),vz:rnd(80,140),t:0});
 hitstop=Math.max(hitstop,.07);shake=Math.max(shake,2.4)}
function cutGrass(x,y,z,R,fa,cone){for(const g of GR){if(g.cut||g.ty===2||Math.abs(g.z-z)>.5)continue;const dx=g.x-x,dy=g.y-y,d=Math.hypot(dx,dy);if(d>R)continue;
 if(cone<3&&d>6&&Math.abs(((Math.atan2(dy,dx)-fa)+Math.PI*3)%TAU-Math.PI)>cone)continue;g.cut=1;g.re=rnd(18,28);
 for(let i=0;i<6;i++)P.push({k:'leaf',x:g.x+rnd(-3,3),y:g.y,z:rnd(2,8),vx:rnd(-50,50)+dx*.8,vy:rnd(-20,20),vz:rnd(40,110),life:rnd(.6,1.1),max:1.1,c:pick(['#8fd468','#6fbf4f','#b8ec8a']),ph:rnd(0,6)})}}
function doHit(c){const h=hero,R=c===3?46:37,cone=c===3?1.95:1.4,fa=Math.atan2(h.fy,h.fx);let any=false;
 for(const t of targets()){const dx=t.x-h.x,dy=t.y-h.y,d=Math.hypot(dx,dy);if(d>R+(t.big?6:0)||Math.abs((t.z||0)-h.z)>.5)continue;
  if(d>8&&Math.abs(((Math.atan2(dy,dx)-fa)+Math.PI*3)%TAU-Math.PI)>cone)continue;any=true;damage(t,c===3?1.8:c===2?1.15:1,d?dx/d:h.fx,d?dy/d:h.fy,c===3?220:125)}
 cutGrass(h.x,h.y,h.z,R,fa,cone);if(any){hitstop=Math.max(hitstop,c===3?.09:.045);shake=Math.max(shake,c===3?3.4:1.6)}}
function doSpin(){const h=hero;let any=false;for(const t of targets()){const dx=t.x-h.x,dy=t.y-h.y,d=Math.hypot(dx,dy);if(d>52||Math.abs((t.z||0)-h.z)>.5)continue;any=true;damage(t,2.3,d?dx/d:0,d?dy/d:1,250)}
 cutGrass(h.x,h.y,h.z,52,0,9);FX.push({k:'ring',x:h.x,y:h.y-h.z*CH,r:6,grow:190,life:.32,max:.32,c:'#ffe7a0'},{k:'ring',x:h.x,y:h.y-h.z*CH,r:2,grow:120,life:.36,max:.36,c:'#ffffff'});
 for(let i=0;i<16;i++){const a=rnd(0,TAU);P.push({k:'px',x:h.x+Math.cos(a)*10,y:h.y+Math.sin(a)*6,z:2,vx:Math.cos(a)*rnd(60,120),vy:Math.sin(a)*rnd(30,60),vz:rnd(50,120),life:.7,max:.7,c:pick(['#8a6a48','#a7896a','#6fbf4f'])})}
 hitstop=Math.max(hitstop,any?.11:.05);shake=Math.max(shake,4.5)}
function hurtHero(s){const h=hero;if(h.inv>0||h.st==='dash')return;const d=s.big?14:8;h.hp-=d;const dx=h.x-s.x,dy=h.y-s.y,l=Math.hypot(dx,dy)||1;
 Object.assign(h,{st:'hurt',t:0,vx:dx/l*150,vy:dy/l*150,flash:.15,inv:.9,smear:null});shake=Math.max(shake,2.6);hitstop=Math.max(hitstop,.06);spawnText(h.x,h.y-50,h.z,'-'+d,'#ff6b7a',false);
 if(h.hp<=0){h.hp=h.mhp;spawnText(h.x,h.y-62,h.z,'Recuperada!','#9dffb0',true)}}

/* ---------- atualização ---------- */
function setAnim(an,spd,n,dt){const h=hero;if(h.anim!==an){h.anim=an;h.f=0;h.ft=0}h.ft+=dt;if(h.ft>spd){h.ft-=spd;h.f=(h.f+1)%n}}
function updHero(dt){
 const h=hero,mv=moveVec();h.inv-=dt;h.flash=Math.max(0,h.flash-dt);h.dashCd-=dt;h.atkBuf-=dt;h.hp=Math.min(h.mhp,h.hp+dt*2.5);if(act.atk)h.atkBuf=.24;
 if(h.smear){h.smear.t+=dt;if(h.smear.t>(h.smear.type===4?.3:.17))h.smear=null}
 switch(h.st){
 case'move':
  if(act.dash&&h.dashCd<=0){startDash(mv);break}
  if(act.spPress){h.st='charge';h.t=0;h.charged=0;h.anim='charge';h.f=0;break}
  if(h.atkBuf>0){h.atkBuf=0;startAtk(1);break}
  if(mv){h.dir=dirOf(mv[0],mv[1]);moveEnt(h,mv[0]*96*dt,mv[1]*96*dt);setAnim('run',.075,6,dt);h.stepT-=dt;if(h.stepT<=0){h.stepT=.23;dust(h.x+rnd(-2,2),h.y+1,1,h.z)}}
  else setAnim('idle',.24,4,dt);break;
 case'atk':{h.t+=dt;const fin=h.combo===3,dur=fin?.42:.3,f=h.t<.07?0:h.t<(fin?.2:.15)?1:2;h.anim='a'+h.combo;h.f=f;
  if(f>=1&&!h.hit){h.hit=1;doHit(h.combo)}
  if(h.t<.12){const sp=fin?165:115;moveEnt(h,h.fx*sp*dt,h.fy*sp*dt)}
  if(h.atkBuf>0&&h.t>.08&&h.combo<3){h.queued=1;h.atkBuf=0}
  if(act.dash&&h.dashCd<=0&&h.t>.12){startDash(mv);break}
  if(h.t>=dur){if(h.queued)startAtk(h.combo+1);else{h.st='move';h.anim='idle'}}break}
 case'dash':h.t+=dt;moveEnt(h,h.vx*dt,h.vy*dt);h.ghT-=dt;if(h.ghT<=0){h.ghT=.028;ghost()}if(h.t>=.17){h.st='move';dust(h.x,h.y,3,h.z)}break;
 case'charge':h.t+=dt;h.anim='charge';h.f=Math.floor(h.t*7)%2;if(mv)h.dir=dirOf(mv[0],mv[1]);
  if(h.t>.5&&!h.charged){h.charged=1;FX.push({k:'ring',x:h.x,y:h.y-h.z*CH,r:20,grow:-50,life:.25,max:.25,c:'#ffe7a0'});h.flash=.08}
  if(Math.random()<dt*(h.charged?45:20)){const a=rnd(0,TAU),r=rnd(16,26);P.push({k:'aura',x:h.x+Math.cos(a)*r,y:h.y-h.z*CH+Math.sin(a)*r*.5,z:rnd(4,26),life:.4,max:.4,c:h.charged?'#ffe7a0':'#bff6ff'})}
  if(!act.spHeld){if(h.charged)startSpin();else startAtk(1)}break;
 case'spin':h.t+=dt;h.dir=(h.d0+Math.floor(h.t/.028))%8;h.anim='a2';h.f=1;if(!h.hit&&h.t>.04){h.hit=1;doSpin()}if(h.t>.33){h.st='move';h.anim='idle'}break;
 case'hurt':h.t+=dt;moveEnt(h,h.vx*dt,h.vy*dt);h.vx*=Math.pow(.004,dt);h.vy*=Math.pow(.004,dt);h.anim='hurt';h.f=0;if(h.t>.3)h.st='move';break}
}
function updSlime(s,dt){
 if(s.dead){s.dt+=dt;if(s.dt>4.5)Object.assign(s,newSlime(s.i));return}
 s.flash=Math.max(0,s.flash-dt);s.ft+=dt;const dx=hero.x-s.x,dy=hero.y-s.y,d=Math.hypot(dx,dy);
 if(s.st==='spawn'){s.t+=dt;s.fr=s.t<.25?8:4;if(s.t>.45){s.st='idle';s.cd=rnd(.6,1.5)}return}
 if(s.st==='hurt'){s.t+=dt;moveEnt(s,s.vx*dt,s.vy*dt,true);s.vx*=Math.pow(.01,dt);s.vy*=Math.pow(.01,dt);s.fr=9;if(s.t>.32){s.st='idle';s.cd=rnd(.25,.6)}return}
 if(s.st==='idle'){s.fr=Math.floor(s.ft*6)%4;s.cd-=dt;if(s.cd<=0){let tx,ty;
  if(d<120&&hero.z<.5){const k=Math.min(d,40)/(d||1);tx=dx*k;ty=dy*k}else{const a=rnd(0,TAU);tx=Math.cos(a)*22;ty=Math.sin(a)*16}
  Object.assign(s,{st:'hop',t:0,hx:tx,hy:ty,landed:0});s.face=tx<-3?0:tx>3?2:1}}
 if(s.st==='hop'){const Tt=s.big?.72:.6;s.t+=dt;const p=s.t/Tt;
  if(p<.2)s.fr=4;else if(p<.82){const q=(p-.2)/.62;s.fr=q<.3?5:q<.7?6:7;moveEnt(s,s.hx*dt/(Tt*.62),s.hy*dt/(Tt*.62),true);s.air=Math.sin(q*Math.PI)*(s.big?9:12)}
  else{s.fr=8;s.air=0;if(!s.landed){s.landed=1;dust(s.x,s.y+1,s.big?4:2);if(s.big)shake=Math.max(shake,1.2);if(Math.hypot(hero.x-s.x,hero.y-s.y)<(s.big?17:12)&&hero.z<.5)hurtHero(s)}}
  if(p>=1){s.st='idle';s.cd=d<120?rnd(.3,.7):rnd(.9,2.2)}}
}
function wind(x,y){return Math.sin(T*1.3+x*.025+y*.012)*.75+Math.sin(T*.47+x*.011)*.4}
function update(dt){
 readInput();T+=dt;night=lerp(night,nightTo,Math.min(1,dt*1.5));
 updHero(dt);for(const s of slimes)updSlime(s,dt);
 dummy.tv+=(-dummy.tilt*70-dummy.tv*7)*dt;dummy.tilt+=dummy.tv*dt;dummy.flash=Math.max(0,dummy.flash-dt);dummy.accT-=dt;if(dummy.accT<=0)dummy.acc=0;
 combo.t-=dt;if(combo.t<=0)combo.n=0;shake=Math.max(0,shake-dt*14);
 for(const g of GR){if(g.cut){g.re-=dt;if(g.re<=0)g.cut=0;continue}let tg=wind(g.x,g.y)*1.3;const ddx=g.x-hero.x,ddy=g.y-hero.y,d=Math.hypot(ddx,ddy*1.5);if(d<13&&Math.abs(g.z-hero.z)<.5)tg+=Math.sign(ddx||1)*2.4*(1-d/13);for(const s of slimes)if(!s.dead&&Math.abs(g.x-s.x)<12&&Math.abs(g.y-s.y)<8)tg+=Math.sign(g.x-s.x||1)*1.8;g.lean+=(tg-g.lean)*Math.min(1,dt*12)}
 for(const c of coins){c.t+=dt;if(c.t<.7){c.vz-=320*dt;c.z+=c.vz*dt;if(c.z<0){c.z=0;c.vz=-c.vz*.45;c.vx*=.6;c.vy*=.6}c.x+=c.vx*dt;c.y+=c.vy*dt}
  else{const dx=hero.x-c.x,dy=hero.y-c.y,d=Math.hypot(dx,dy),sp=60+(c.t-.7)*500;c.x+=dx/d*Math.min(d,sp*dt);c.y+=dy/d*Math.min(d,sp*dt);c.z=lerp(c.z,10,dt*5);if(d<6){c.got=1;hero.coins++;for(let i=0;i<4;i++)P.push({k:'glow',x:hero.x+rnd(-5,5),y:hero.y-20,z:0,vx:rnd(-20,20),vy:rnd(-40,-10),life:.4,max:.4,c:'#ffe07a'})}}}
 coins=coins.filter(c=>!c.got);
 for(const b of bflies){b.t-=dt;b.ph+=dt;const dx=b.x-hero.x,dy=b.y-hero.y,d=Math.hypot(dx,dy);if(b.t<=0||d<34){b.t=rnd(1.5,4);const fl=d<34;b.tx=fl?b.x+dx/d*70:b.x+rnd(-60,60);b.ty=fl?b.y+dy/d*50:b.y+rnd(-40,40);b.tx=clamp(b.tx,30,770);b.ty=clamp(b.ty,240,580)}
  b.vx+=((b.tx-b.x)*.8-b.vx)*dt*2;b.vy+=((b.ty-b.y)*.8-b.vy)*dt*2;b.x+=b.vx*dt+Math.sin(b.ph*3)*.3;b.y+=b.vy*dt;b.h=14+Math.sin(b.ph*2.3)*5}
 for(const p of P){p.life-=dt;if(p.k==='spark'){p.len*=.82;continue}if(p.k==='dust'){p.r+=p.gr*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;continue}
  if(p.k==='aura'){const hx=hero.x,hy=hero.y-hero.z*CH;p.x+=(hx-p.x)*dt*7;p.y+=(hy-p.y)*dt*7;p.z+=(14-p.z)*dt*4;continue}
  p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.vz!==undefined){p.vz-=(p.k==='leaf'?140:300)*dt;p.z+=p.vz*dt;if(p.k==='leaf'){p.vx*=Math.pow(.2,dt);p.vz=Math.max(p.vz,-22)}if(p.z<0){p.z=0;p.vz*=-.3;p.vx*=.5;p.vy*=.5}}}
 P=P.filter(p=>p.life>0);for(const f of FX){f.life-=dt;if(f.grow)f.r+=f.grow*dt;if(f.k==='burst')f.r+=dt*90}FX=FX.filter(f=>f.life>0);
 for(const t of texts)t.t+=dt;texts=texts.filter(t=>t.t<.9);for(const g of ghosts)g.life-=dt;ghosts=ghosts.filter(g=>g.life>0);
 if(Math.random()<dt*1.2&&night<.5){const tr=pick(OBJ.filter(o=>o.k==='tree'));if(tr)P.push({k:'leaf',x:tr.x+rnd(-16,16),y:tr.y+rnd(2,10),z:rnd(30,46)+tr.z*CH,vx:rnd(6,20),vy:rnd(-2,4),vz:-8,life:4,max:4,c:pick(tr.fr===SPR.tree[2]?['#f0a04a','#e07a34']:['#8fd468','#6fbf4f']),ph:rnd(0,6)})}
 if(Math.random()<dt*3){const c=OBJ.find(o=>o.k==='crystal');P.push({k:'glow',x:c.x+rnd(-8,8),y:c.y-CH-rnd(8,24),z:0,vx:rnd(-4,4),vy:rnd(-14,-6),life:1.2,max:1.2,c:pick(['#9ff4ff','#d8b4ff'])})}
}

/* ---------- desenho ---------- */
function px(x,y,c,w=1,h=1){lx.fillStyle=c;lx.fillRect(Math.round(x),Math.round(y),w,h)}
function ellipseRing(cx,cy,r,ry,col,a){lx.globalAlpha=a;lx.fillStyle=col;const n=Math.max(16,r*2.4|0);for(let i=0;i<n;i++){const t=i/n*TAU;lx.fillRect(Math.round(cx+Math.cos(t)*r),Math.round(cy+Math.sin(t)*ry),1,1)}lx.globalAlpha=1}
function pixEllipse(cx,cy,rx,ry,col){lx.fillStyle=col;for(let y=-ry;y<=ry;y++){const k=Math.floor(rx*Math.sqrt(Math.max(0,1-(y/(ry+.5))**2)));lx.fillRect(Math.round(cx-k),Math.round(cy+y),k*2+1,1)}}
function drawSprite(img,x,y,flash,alpha){if(alpha!==undefined)lx.globalAlpha=alpha;lx.drawImage(img,Math.round(x),Math.round(y));if(flash>0){lx.globalAlpha=Math.min(1,flash*8)*(alpha??1);lx.drawImage(tinted(img,'#ffffff'),0,0,img.width,img.height,Math.round(x),Math.round(y),img.width,img.height)}lx.globalAlpha=1}
function drawHero(ox,oy){const h=hero,F=HS[h.dir][h.anim]?.[h.f]||HS[h.dir].idle[0],bx=h.x+ox,by=h.y-h.z*CH+oy;
 const sm=h.smear;let simg=null;if(sm){const fr=sm.type===4?Math.min(2,Math.floor(sm.t/.1)):sm.t<.05?0:sm.t<.1?1:2;simg=sm.type===4?SMR[4][fr]:SMR[sm.type][sm.dir][fr]}
 const front=sm&&(sm.type===4||![3,4,5].includes(sm.dir));
 if(simg&&!front)lx.drawImage(simg,Math.round(bx-simg.width/2),Math.round(by-16-simg.height/2));
 let a=1;if(h.inv>0&&h.st!=='hurt'&&h.st!=='dash'&&Math.floor(T*24)%2)a=.55;
 drawSprite(F,bx-HOX,by-HOY,h.flash+(h.st==='charge'&&h.charged&&Math.floor(T*10)%3===0?.06:0),a);
 if(simg&&front){lx.globalCompositeOperation='lighter';lx.globalAlpha=.35;lx.drawImage(simg,Math.round(bx-simg.width/2),Math.round(by-16-simg.height/2));lx.globalCompositeOperation='source-over';lx.globalAlpha=1;lx.drawImage(simg,Math.round(bx-simg.width/2),Math.round(by-16-simg.height/2))}}
function slimeImg(s){return SL[s.c][s.face][s.fr]}
function drawList(ox,oy){
 const L=[],vis=(x,y)=>x+ox>-90&&x+ox<VW+90&&y+oy>-40&&y+oy<VH+100;
 for(const o of OBJ)if(vis(o.x,o.y-o.z*CH))L.push([o.y-o.z*CH,0,o]);
 for(const g of GR)if(vis(g.x,g.y-g.z*CH))L.push([g.y-g.z*CH,1,g]);
 for(const s of slimes)if(!s.dead)L.push([s.y,2,s]);
 L.push([dummy.y,3,dummy],[hero.y-hero.z*CH+.5,4,hero]);
 for(const c of coins)L.push([c.y,5,c]);for(const b of bflies)L.push([b.y,6,b]);for(const g of ghosts)L.push([g.k,7,g]);
 L.sort((a,b)=>a[0]-b[0]);
 const hsx=hero.x,hsy=hero.y-hero.z*CH;
 for(const[k,t,e]of L){
  if(t===0){const sy=e.y-e.z*CH+oy;
   if(e.k==='tree'){const w=wind(e.x,e.y),img=e.fr[w>.5?2:w<-.5?0:1],behind=hsy<e.y-e.z*CH&&Math.abs(hsx-e.x)<26&&hsy>e.y-e.z*CH-64;drawSprite(img,e.x+ox-e.ax,sy-e.ay,0,behind?.5:1)}
   else if(e.k==='crystal'){drawSprite(e.spr,e.x+ox-e.ax,sy-e.ay);const bob=Math.round(Math.sin(T*2)*1.5),cx=e.x+ox,cy=sy-20+bob;
    lx.globalCompositeOperation='lighter';const g=lx.createRadialGradient(cx,cy,0,cx,cy,26);const a=.22+.08*Math.sin(T*3)+night*.25;g.addColorStop(0,`rgba(120,230,255,${a})`);g.addColorStop(1,'rgba(120,230,255,0)');lx.fillStyle=g;lx.fillRect(cx-26,cy-26,52,52);lx.globalCompositeOperation='source-over';
    drawSprite(SPR.crystal[Math.floor(T*7)%6],cx-14,cy-20)}
   else drawSprite(e.spr,e.x+ox-e.ax,sy-e.ay)}
  else if(t===1){const img=e.cut?SPR.cut:SPR.clump[e.ty][clamp(Math.round(e.lean),-2,2)+2];lx.drawImage(img,Math.round(e.x+ox-7),Math.round(e.y-e.z*CH+oy-25))}
  else if(t===2){const img=slimeImg(e);drawSprite(img,e.x+ox-22,e.y+oy-36-e.air,e.flash)}
  else if(t===3){const img=SPR.dummy[clamp(Math.round(dummy.tilt/.1),-3,3)+3];drawSprite(img,dummy.x+ox-22,dummy.y+oy-46,dummy.flash)}
  else if(t===4)drawHero(ox,oy);
  else if(t===5)lx.drawImage(SPR.coin[Math.floor(T*10+e.x)%4],Math.round(e.x+ox-6),Math.round(e.y+oy-10-e.z));
  else if(t===6){const img=SPR.bfly[e.c][Math.floor(e.ph*9)%2];lx.drawImage(img,Math.round(e.x+ox-3),Math.round(e.y+oy-e.h))}
  else if(t===7){lx.globalAlpha=e.life/.26*.55;lx.drawImage(tinted(e.img,'#7fe8ff'),0,0,HCW,HCH,Math.round(e.x+ox),Math.round(e.y+oy),HCW,HCH);lx.globalAlpha=1}
 }}
function drawReflections(ox,oy){const[bx,by,bw,bh]=pondBox;if(bx+ox>VW||bx+bw+ox<0||by+oy>VH||by+bh+oy<-40)return;
 rx.clearRect(0,0,VW,VH);const refl=(img,x,fy,ax,ay)=>{rx.save();rx.translate(Math.round(x+ox),Math.round(fy+oy));rx.scale(1,-1);rx.drawImage(img,-ax,-ay);rx.restore()};
 const near=(x,y)=>x>bx-40&&x<bx+bw+40&&y>by-50&&y<by+bh;
 for(const o of OBJ)if(o.k==='tree'&&near(o.x,o.y))refl(o.fr[1],o.x,o.y,o.ax,o.ay);
 for(const g of GR)if(g.ty===2&&near(g.x,g.y))refl(SPR.clump[2][clamp(Math.round(g.lean),-2,2)+2],g.x,g.y,7,25);
 for(const s of slimes)if(!s.dead&&near(s.x,s.y))refl(slimeImg(s),s.x,s.y+s.air,22,36);
 if(near(hero.x,hero.y)&&hero.z<.5)refl(HS[hero.dir][hero.anim]?.[hero.f]||HS[hero.dir].idle[0],hero.x,hero.y,HOX,HOY);
 rx.globalCompositeOperation='destination-in';rx.drawImage(wmaskC,Math.round(ox),Math.round(oy));rx.globalCompositeOperation='source-over';
 lx.globalAlpha=.3;const y0=Math.max(0,by+oy|0),y1=Math.min(VH,by+bh+oy|0);for(let y=y0;y<y1;y++)lx.drawImage(rc,0,y,VW,1,Math.round(Math.sin(y*.8+T*3)*.9),y,VW,1);lx.globalAlpha=1}
function drawParticles(ox,oy){
 for(const p of P){const a=clamp(p.life/p.max,0,1),x=p.x+ox,y=p.y+oy-(p.z||0);
  if(p.k==='dust'){lx.globalAlpha=a*.7;pixEllipse(x,y-1,Math.round(p.r),Math.max(1,Math.round(p.r*.6)),p.c)}
  else if(p.k==='spark'){lx.globalAlpha=1;lx.fillStyle=p.c;for(let i=0;i<p.len;i++)lx.fillRect(Math.round(x+Math.cos(p.a)*(i+2)),Math.round(y+Math.sin(p.a)*(i+2)*.8),1,1)}
  else if(p.k==='drop'){lx.globalAlpha=1;px(x,y,p.c,2,2);px(x,y,'#ffffff')}
  else if(p.k==='leaf'){lx.globalAlpha=Math.min(1,a*3);px(x+Math.sin(p.life*6+p.ph)*2,y,p.c,Math.sin(p.life*9+p.ph)>0?2:1,1)}
  else if(p.k==='aura'||p.k==='glow'){lx.globalCompositeOperation='lighter';lx.globalAlpha=a;px(x,y,p.c);lx.globalAlpha=a*.35;px(x-1,y-1,p.c,3,3);lx.globalCompositeOperation='source-over'}
  else{lx.globalAlpha=Math.min(1,a*2);px(x,y,p.c,1,1)}}
 lx.globalAlpha=1}
function drawFXGround(ox,oy){for(const f of FX){const a=f.life/f.max,x=f.x+ox,y=f.y+oy;
 if(f.k==='puddle'){lx.globalAlpha=Math.min(1,a*2)*.55;pixEllipse(x,y,Math.round(f.r*(1+.2*(1-a))),Math.round(f.r*.4),f.c);lx.globalAlpha=1}
 else if(f.k==='ring'){ellipseRing(x,y,Math.max(1,f.r),Math.max(1,f.r*.5),f.c,a);ellipseRing(x,y,Math.max(1,f.r-2),Math.max(1,(f.r-2)*.5),f.c,a*.5)}}}
function drawFXTop(ox,oy){for(const f of FX)if(f.k==='burst'){const a=f.life/f.max,x=f.x+ox,y=f.y+oy;lx.globalCompositeOperation='lighter';lx.globalAlpha=a;pixEllipse(x,y,Math.round(f.r*.5),Math.round(f.r*.5),'#fff6c8');lx.globalCompositeOperation='source-over';ellipseRing(x,y,f.r,f.r,'#ffffff',a);lx.globalAlpha=1}}
function render(){
 if(!ready){ctx.fillStyle='#0d1512';ctx.fillRect(0,0,cv.width,cv.height);return}
 const tx=clamp(hero.x-VW/2,0,Math.max(0,MW-VW)),ty=clamp(hero.y-hero.z*CH-22-VH/2,0,Math.max(0,MH-VH));camX+=(tx-camX)*.14;camY+=(ty-camY)*.14;
 if(MW<VW)camX=-(VW-MW)/2;if(MH<VH)camY=-(VH-MH)/2;
 const sx=shake?Math.round(rnd(-1,1)*shake):0,sy=shake?Math.round(rnd(-1,1)*shake):0,ox=-Math.round(camX)+sx,oy=-Math.round(camY)+sy;
 lx.imageSmoothingEnabled=false;lx.fillStyle='#16241c';lx.fillRect(0,0,VW,VH);
 lx.drawImage(groundC,ox,oy);lx.drawImage(waterFr[Math.floor(T*5)%8],pondBox[0]+ox,pondBox[1]+oy);drawReflections(ox,oy);
 lx.drawImage(platC,ox,oy);
 // sombras dinâmicas
 const sh=(img,x,y)=>lx.drawImage(img,Math.round(x+ox-(img.width>>1)),Math.round(y+oy-(img.height>>1)));
 sh(SPR.sh.s,hero.x+1,hero.y-hero.z*CH);for(const s of slimes)if(!s.dead)sh(s.big?SPR.sh.b:s.air>6?SPR.sh.m:SPR.sh.s,s.x,s.y);for(const c of coins)sh(SPR.sh.c,c.x,c.y);for(const b of bflies)sh(SPR.sh.c,b.x,b.y);
 drawFXGround(ox,oy);drawList(ox,oy);drawParticles(ox,oy);drawFXTop(ox,oy);
 // sombra das nuvens
 const cw=256,cx0=(((-(camX+T*9))%cw)+cw)%cw-cw,cy0=(((-(camY+T*4))%cw)+cw)%cw-cw;lx.globalAlpha=1-night*.8;for(let y=cy0;y<VH;y+=cw)for(let x=cx0;x<VW;x+=cw)lx.drawImage(SPR.cloud,Math.round(x),Math.round(y));lx.globalAlpha=1;
 // raios de sol
 const day=1-night;if(day>.05){lx.globalCompositeOperation='lighter';for(let i=0;i<3;i++){const x0=((i*170+T*5)%(VW+260))-130,a=(.045+.03*Math.sin(T*.6+i*2))*day,g=lx.createLinearGradient(x0,0,x0+VH*.55,VH);g.addColorStop(0,`rgba(255,240,190,${a})`);g.addColorStop(1,'rgba(255,240,190,0)');lx.fillStyle=g;lx.beginPath();lx.moveTo(x0,0);lx.lineTo(x0+34,0);lx.lineTo(x0+34+VH*.55,VH);lx.lineTo(x0+VH*.55,VH);lx.fill()}lx.globalCompositeOperation='source-over'}
 // noite
 if(night>.02){dkx.globalCompositeOperation='source-over';dkx.clearRect(0,0,VW,VH);dkx.fillStyle=`rgba(10,14,44,${.74*night})`;dkx.fillRect(0,0,VW,VH);dkx.globalCompositeOperation='destination-out';
  const lights=[];const cr=OBJ.find(o=>o.k==='crystal');lights.push([cr.x,cr.y-cr.z*CH-20,120,'120,230,255',.9]);lights.push([hero.x,hero.y-hero.z*CH-16,70,'255,210,150',.75]);
  for(const s of slimes)if(!s.dead)lights.push([s.x,s.y-8-s.air,24,s.c==='teal'?'110,240,220':s.c==='pink'?'255,140,200':'255,210,110',.6]);
  for(const f of flies){const x=f.x+Math.sin(T*.7+f.ph)*10,y=f.y+Math.cos(T*.5+f.ph)*6-f.h;lights.push([x,y,14,'230,255,140',.5*(.5+.5*Math.sin(T*3+f.ph))])}
  for(const p of P)if(p.k==='glow'||p.k==='aura')lights.push([p.x,p.y-(p.z||0),10,'255,255,255',.4]);
  for(const[x,y,r,c,a]of lights){const X=x+ox,Y=y+oy;if(X<-r||X>VW+r||Y<-r||Y>VH+r)continue;const g=dkx.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(1,'rgba(0,0,0,0)');dkx.fillStyle=g;dkx.fillRect(X-r,Y-r,r*2,r*2)}
  dkx.globalCompositeOperation='source-over';lx.drawImage(dark,0,0);
  lx.globalCompositeOperation='lighter';for(const[x,y,r,c,a]of lights){const X=x+ox,Y=y+oy;if(X<-r||X>VW+r||Y<-r||Y>VH+r)continue;const rr=r*.45,g=lx.createRadialGradient(X,Y,0,X,Y,rr);g.addColorStop(0,`rgba(${c},${.22*a*night})`);g.addColorStop(1,`rgba(${c},0)`);lx.fillStyle=g;lx.fillRect(X-rr,Y-rr,rr*2,rr*2)}
  lx.globalAlpha=night;for(const f of flies){const x=f.x+Math.sin(T*.7+f.ph)*10+ox,y=f.y+Math.cos(T*.5+f.ph)*6-f.h+oy;if(Math.sin(T*3+f.ph)>-.3){lx.fillStyle='#f4ffb0';lx.fillRect(Math.round(x),Math.round(y),1,1)}}lx.globalAlpha=1;lx.globalCompositeOperation='source-over'}
 lx.drawImage(vign,0,0);
 ctx.imageSmoothingEnabled=false;ctx.drawImage(lo,0,0,VW*SC,VH*SC);
 // textos nítidos por cima
 ctx.textAlign='center';ctx.lineJoin='round';
 for(const t of texts){const k=t.t,pop=k<.08?1.7-k/.08*.7:1,a=k>.6?1-(k-.6)/.3:1;const fs=Math.round(SC*(t.big?7.6:5.4)*pop);ctx.font=`800 ${fs}px Inter,system-ui,sans-serif`;
  const X=(t.x+ox)*SC,Y=(t.y-t.z*CH+oy-k*14)*SC;ctx.globalAlpha=a;ctx.lineWidth=Math.max(2,SC*1.4);ctx.strokeStyle='#1a1024';ctx.strokeText(t.s,X,Y);ctx.fillStyle=t.c;ctx.fillText(t.s,X,Y)}
 ctx.globalAlpha=1;
 if(dummy.accT>0){const X=(dummy.x+ox)*SC,Y=(dummy.y+oy-58)*SC;ctx.font=`700 ${Math.round(SC*4)}px Inter,system-ui,sans-serif`;ctx.lineWidth=SC;ctx.strokeStyle='#1a1024';const s=`Dano total ${dummy.acc}`;ctx.strokeText(s,X,Y);ctx.fillStyle='#ffe9b0';ctx.fillText(s,X,Y)}
 if(combo.n>1){const X=cv.width-SC*32,Y=SC*62,pop=1+Math.max(0,combo.t-2.2)*2;ctx.textAlign='right';ctx.font=`800 ${Math.round(SC*13*pop)}px Inter,system-ui,sans-serif`;ctx.lineWidth=SC*1.6;ctx.strokeStyle='#1a1024';ctx.strokeText(combo.n,X,Y);ctx.fillStyle=combo.n>=10?'#ffd54a':'#ffffff';ctx.fillText(combo.n,X,Y);
  ctx.font=`800 ${Math.round(SC*4.4)}px Inter,system-ui,sans-serif`;ctx.lineWidth=SC;ctx.strokeText('ACERTOS',X,Y+SC*6);ctx.fillStyle='#bff6ff';ctx.fillText('ACERTOS',X,Y+SC*6)}
 if(joy){const x0=joy.x0*DPR,y0=joy.y0*DPR;ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=2*DPR;ctx.beginPath();ctx.arc(x0,y0,42*DPR,0,TAU);ctx.stroke();ctx.fillStyle='rgba(127,232,255,.45)';ctx.beginPath();ctx.arc(x0+joy.vx*42*DPR,y0+joy.vy*42*DPR,17*DPR,0,TAU);ctx.fill()}
}
let last=performance.now(),hudT=0;
function loop(now){requestAnimationFrame(loop);let dt=Math.min(.05,(now-last)/1000);last=now;
 try{if(ready){if(slow)dt*=.3;if(hitstop>0){hitstop-=dt;dt*=.04}update(dt);hudT-=dt;if(hudT<=0){hudT=.1;$('#hpI').style.width=(hero.hp/hero.mhp*100).toFixed(1)+'%';$('#coins').textContent=hero.coins}}render()}catch(e){if(!loop.e){loop.e=1;console.error(e)}}}

/* ---------- interface ---------- */
$('#bNight').onclick=e=>{nightTo=nightTo?0:1;e.currentTarget.textContent=nightTo?'Dia':'Noite';e.currentTarget.blur()};
$('#bSlow').onclick=e=>{slow=!slow;e.currentTarget.setAttribute('aria-pressed',slow);e.currentTarget.blur()};
$('#bView').onclick=e=>{e.currentTarget.blur();openViewer()};
$('#vClose').onclick=()=>{$('#viewer').hidden=true;clearInterval(openViewer.iv)};
addEventListener('keydown',e=>{if(e.code==='Escape'&&!$('#viewer').hidden)$('#vClose').click()});
function cvsOf(img,s){const c=mk(img.width,img.height);c.getContext('2d').drawImage(img,0,0);c.style.width=img.width*s+'px';c.style.height=img.height*s+'px';return c}
function openViewer(){const v=$('#vBody');v.innerHTML='';const s=innerWidth<700?2:3;
 const sec=(t,d)=>{const h=document.createElement('section');h.innerHTML=`<h3>${t}</h3><p>${d}</p>`;const row=document.createElement('div');row.className='vrow';h.appendChild(row);v.appendChild(h);return row};
 const r1=sec('8 direções','O mesmo modelo girado: cada direção é calculada, não desenhada à mão.');for(let d=0;d<8;d++)r1.appendChild(cvsOf(HS[[4,5,6,7,0,1,2,3][d]].idle[0],s));
 const anim=(row,frames,ms)=>{const c=mk(HCW,HCH),x=c.getContext('2d');c.style.width=HCW*s+'px';c.style.height=HCH*s+'px';row.appendChild(c);let i=0;const tick=()=>{x.clearRect(0,0,HCW,HCH);x.drawImage(frames[i%frames.length],0,0);i++};tick();return[tick,ms]};
 const r2=sec('Animações','Corrida (6 quadros), combo de 3 golpes, investida e carga do giro.');
 const ticks=[anim(r2,HS[1].run,90),anim(r2,[...HS[1].a1,...HS[1].a2,...HS[1].a3,HS[1].idle[0]],110),anim(r2,[...HS[6].run],90),anim(r2,[HS[2].dash[0],HS[2].charge[0],HS[2].charge[1],HS[2].hurt[0]],260)];
 const r3=sec('Criaturas e cenário','Slimes com brilho e olhos, árvores com folhagem em camadas, ruínas e cristal facetado.');
 for(const c of['teal','pink','gold'])r3.appendChild(cvsOf(SL[c][1][0],s));for(const t of SPR.tree)r3.appendChild(cvsOf(t[1],s>2?2:s));r3.appendChild(cvsOf(SPR.pillar,s));r3.appendChild(cvsOf(SPR.crystal[0],s));r3.appendChild(cvsOf(SPR.dummy[3],s));
 $('#viewer').hidden=false;let tt=0;clearInterval(openViewer.iv);openViewer.iv=setInterval(()=>{tt+=30;for(const[f,ms]of ticks)if(tt%ms<30)f()},30)}
/* toque */
const isTouch=matchMedia('(pointer:coarse)').matches;if(isTouch)document.documentElement.classList.add('touch');
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){const r=stage.getBoundingClientRect();joy={id:e.pointerId,x0:e.clientX-r.left,y0:e.clientY-r.top,vx:0,vy:0};cv.setPointerCapture(e.pointerId)}else if(e.button===0)tAtk=true});
cv.addEventListener('pointermove',e=>{if(!joy||e.pointerId!==joy.id)return;const r=stage.getBoundingClientRect();let dx=(e.clientX-r.left-joy.x0)/42,dy=(e.clientY-r.top-joy.y0)/42;const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m}joy.vx=dx;joy.vy=dy});
const jEnd=e=>{if(joy&&e.pointerId===joy.id)joy=null};cv.addEventListener('pointerup',jEnd);cv.addEventListener('pointercancel',jEnd);
$('#tAtk').addEventListener('pointerdown',e=>{e.preventDefault();tAtk=true});
$('#tDash').addEventListener('pointerdown',e=>{e.preventDefault();tDash=true});
$('#tSp').addEventListener('pointerdown',e=>{e.preventDefault();tSp=true;tSpP=true});
for(const ev of['pointerup','pointercancel','pointerleave'])$('#tSp').addEventListener(ev,()=>{tSp=false});
boot();
