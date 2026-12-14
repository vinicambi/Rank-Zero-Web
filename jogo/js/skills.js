'use strict';
/* Rank Zero vitrine: nível e experiência, mana, 4 habilidades por classe (teclas 1 a 4),
   efeitos de estado nos monstros, missões, morte e salvamento no navegador. */

/* ---------- progressão ---------- */
const PROG={lvl:1,xp:0,mp:50,mmp:50,q:0,qv:0};
const xpNeed=l=>30+l*l*12;
let EV=[],SFX=[],dirty=0,saveT=0,nopeT=0,tSk=-1;
Object.assign(hero,{buf:{fury:0,bless:0,guard:0,veil:0},cds:[0,0,0,0],pend:-1});
function dmgMul(){return(1+.08*(PROG.lvl-1))*(hero.buf.bless>0?1.3:1)*(1+(G.atk||0)/100)}
function applyLvl(full){hero.mhp=100+(PROG.lvl-1)*12+(G.hp||0);PROG.mmp=50+(PROG.lvl-1)*6+(G.mp||0);if(full){hero.hp=hero.mhp;PROG.mp=PROG.mmp}}
function gainXP(n,x,y,z=0){if(n<=0)return;PROG.xp+=n;spawnText(x,y-24,z,'+'+n+' EXP','#9fe6ff',false);
 while(PROG.xp>=xpNeed(PROG.lvl)){PROG.xp-=xpNeed(PROG.lvl);PROG.lvl++;applyLvl(true);lvlFX();snd('lvl');qEvent('lvl',PROG.lvl)}dirty=1}
function lvlFX(){const h=hero,y=h.y-h.z*CH;FX.push({k:'ring',x:h.x,y,r:4,grow:170,life:.5,max:.5,c:'#ffe28a'},{k:'ring',x:h.x,y,r:2,grow:110,life:.6,max:.6,c:'#ffffff'});
 sfx({k:'pillar',x:h.x,y,w:12,max:.8,c:'255,226,138'});for(let i=0;i<26;i++)P.push({k:'glow',x:h.x+rnd(-10,10),y:y-rnd(0,30),z:0,vx:rnd(-12,12),vy:rnd(-60,-20),life:rnd(.6,1.1),max:1.1,c:pick(['#ffe28a','#ffffff','#fff2b8'])});
 spawnText(h.x,y-52,0,'NÍVEL '+PROG.lvl,'#ffe28a',true);toast('Nível '+PROG.lvl+'!','Vida e mana cheias · dano +8%','#ffe28a')}

/* ---------- missões ---------- */
const QUESTS=[
 {t:'Derrote 5 slimes',n:5,ev:'kill',xp:40,co:10},
 {t:'Cause 300 de dano no boneco de treino',n:300,ev:'dummy',xp:30,co:5},
 {t:'Use 6 habilidades (teclas 1 a 4)',n:6,ev:'skill',xp:40,co:10},
 {t:'Derrote o slime dourado',n:1,ev:'gold',xp:80,co:25},
 {t:'Alcance o nível 5',n:5,ev:'lvl',xp:0,co:60},
 {t:'Conclua uma masmorra (quadro da Associação, tecla B)',n:1,ev:'portal',xp:50,co:20},
 {t:'Alcance o rank E de caçador',n:1,ev:'rank',xp:80,co:30}];
function questAt(i){if(i<QUESTS.length)return QUESTS[i];const k=i-QUESTS.length+1;return{t:`Derrote ${10+k*5} slimes`,n:10+k*5,ev:'kill',xp:60+k*20,co:20+k*5}}
function qEvent(ev,v=1){const q=questAt(PROG.q);if(q.ev!==ev)return;PROG.qv=ev==='lvl'||ev==='rank'?v:PROG.qv+v;dirty=1;if(PROG.qv<q.n)return;
 PROG.q++;PROG.qv=0;hero.coins+=q.co;toast('Missão concluída','+'+(q.xp?q.xp+' EXP · ':'')+q.co+' moedas','#9dffb0');gainXP(q.xp,hero.x,hero.y-20,hero.z);
 const nq=questAt(PROG.q);if(nq.ev==='lvl')qEvent('lvl',PROG.lvl);if(nq.ev==='rank')qEvent('rank',rankIdx())}

/* ---------- habilidades ---------- */
function after(t,f){EV.push({t,f})}
function sfx(o){SFX.push(Object.assign({life:o.max},o))}
function areaHit(x,y,z,R,mult,kb,o){let n=0;for(const t of targets()){if(Math.abs((t.z||0)-z)>.5)continue;const dx=t.x-x,dy=t.y-y,d=Math.hypot(dx,dy);if(d>R+(t.big?6:0))continue;n++;damage(t,mult,d?dx/d:0,d?dy/d:1,kb,o)}
 cutGrass(x,y,z,R*.8,0,9);return n}
function slash(t,a,c){sfx({k:'slash',x:t.x,y:t.y-(t.z||0)*CH-(t===dummy?16:8),a,r:13,max:.18,c})}
function hitOne(t,mult,kb,o){if(!targetable(t))return 0;const h=hero,dx=t.x-h.x,dy=t.y-h.y,d=Math.hypot(dx,dy)||1;const n=damage(t,mult,dx/d,dy/d,kb,o);hitstop=Math.max(hitstop,.05);shake=Math.max(shake,2);return n}
function rushTo(h,t,fx){Object.assign(h,{st:'rush',t:0,rt:t,rfx:fx,ghT:0,smear:null,inv:.3});dust(h.x,h.y,3,h.z)}
function shotAt(t,o){const h=hero,a=Math.atan2(t.y-h.y,t.x-h.x)+(o.da||0),sp=o.sp||330;
 SHOTS.push({k:'bow',x:h.x+Math.cos(a)*7,y:h.y+Math.sin(a)*4,z:h.z,hgt:15,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:o.life||.8,big:false,c:1,hit:new Set(),tg:o.pierce?null:t,mult:o.mult,pierce:o.pierce})}
function heal(n){const h=hero,v=Math.min(h.mhp-h.hp,Math.round(n));h.hp+=v;spawnText(h.x,h.y-44,h.z,'+'+Math.max(0,v),'#9dffb0',false)}
function puff(x,y,n,cols){for(let i=0;i<n;i++)P.push({k:'glow',x:x+rnd(-8,8),y:y-rnd(0,24),z:0,vx:rnd(-20,20),vy:rnd(-40,-8),life:rnd(.4,.8),max:.8,c:pick(cols)})}
function blink(h,ux,uy,dist){const x0=h.x,y0=h.y;ghost();for(let i=0;i<dist/3;i++)moveEnt(h,ux*3,uy*3);puff(x0,y0,10,['#9ff4ff','#d8b4ff']);puff(h.x,h.y,10,['#9ff4ff','#ffffff']);FX.push({k:'ring',x:h.x,y:h.y-h.z*CH,r:14,grow:-40,life:.25,max:.25,c:'#bff6ff'})}

/* cada classe: nome, ícone, cor, mana, recarga (s), alcance (0 = sem alvo), texto, efeito.
   go: começa um movimento próprio; inst: acontece na hora; os outros tocam o golpe e soltam o efeito no quadro do impacto. */
const SKILLS={
 espadachim:[
  {n:'Giro',ico:'swirl',c:'#ffd27a',mp:10,cd:3,need:0,d:'Gira a espada e acerta todos em volta.',go:h=>startSpin()},
  {n:'Corte duplo',ico:'xslash',c:'#ffd27a',mp:12,cd:4,need:28,d:'Dois cortes rápidos no alvo.',fx:(h,t)=>{hitOne(t,1.5,30);slash(t,-.6,'#fff3c4');after(.13,()=>{hitOne(t,1.5,30);slash(t,.6,'#ffd27a')})}},
  {n:'Investida',ico:'rush',c:'#ffd27a',mp:14,cd:6,need:130,d:'Avança até o alvo e atordoa.',go:(h,t)=>rushTo(h,t,(h,t)=>{hitOne(t,2,80,{stun:1.2});slash(t,0,'#ffffff');shake=Math.max(shake,3.5)})},
  {n:'Fúria',buf:'fury',ico:'flame',c:'#ff8a5a',mp:20,cd:18,need:0,inst:1,d:'Ataques quase duas vezes mais rápidos por 8 s.',fx:h=>{h.buf.fury=8;puff(h.x,h.y-h.z*CH,16,['#ff8a5a','#ffd27a'])}}],
 cavaleiro:[
  {n:'Golpe de escudo',ico:'shield',c:'#9fc4ff',mp:10,cd:5,need:28,d:'Pancada que atordoa o alvo por 2 s.',fx:(h,t)=>{hitOne(t,1.3,60,{stun:2});FX.push({k:'burst',x:t.x,y:t.y-(t.z||0)*CH-10,r:3,life:.18,max:.18})}},
  {n:'Terremoto',ico:'quake',c:'#d8b27a',mp:16,cd:7,need:0,d:'Bate no chão: dano e atordoamento em volta.',fx:h=>{const y=h.y-h.z*CH;areaHit(h.x,h.y,h.z,48,1.6,120,{stun:.8});
    FX.push({k:'ring',x:h.x,y,r:4,grow:200,life:.3,max:.3,c:'#e8c48a'},{k:'ring',x:h.x,y,r:2,grow:130,life:.4,max:.4,c:'#ffffff'});dust(h.x,h.y,14,h.z);shake=Math.max(shake,5);hitstop=Math.max(hitstop,.08)}},
  {n:'Muralha',buf:'guard',ico:'wall',c:'#9fc4ff',mp:18,cd:16,need:0,inst:1,d:'Recebe 70% menos dano por 6 s.',fx:h=>{h.buf.guard=6;FX.push({k:'ring',x:h.x,y:h.y-h.z*CH,r:24,grow:-60,life:.3,max:.3,c:'#bfe0ff'})}},
  {n:'Avanço do escudo',ico:'rush',c:'#9fc4ff',mp:14,cd:8,need:130,d:'Avança e derruba quem estiver perto do alvo.',go:(h,t)=>rushTo(h,t,(h,t)=>{areaHit(t.x,t.y,t.z||0,24,1.4,150,{stun:1.5});FX.push({k:'ring',x:t.x,y:t.y-(t.z||0)*CH,r:4,grow:120,life:.25,max:.25,c:'#bfe0ff'});shake=Math.max(shake,4)})}],
 paladino:[
  {n:'Cura',cura:1,ico:'cross',c:'#9dffb0',mp:18,cd:6,need:0,inst:1,d:'Recupera 35% da vida.',fx:h=>{heal(h.mhp*.35);sfx({k:'pillar',x:h.x,y:h.y-h.z*CH,w:9,max:.6,c:'150,255,180'});puff(h.x,h.y-h.z*CH,18,['#9dffb0','#ffffff'])}},
  {n:'Martelo sagrado',ico:'hammer',c:'#ffe28a',mp:14,cd:5,need:140,d:'Luz cai sobre o alvo e quem estiver perto.',fx:(h,t)=>{const x=t.x,y=t.y,z=t.z||0;sfx({k:'pillar',x,y:y-z*CH,w:10,max:.5,c:'255,226,138'});after(.12,()=>{areaHit(x,y,z,24,2,60,{stun:.6});FX.push({k:'ring',x,y:y-z*CH,r:4,grow:120,life:.25,max:.25,c:'#ffe28a'});shake=Math.max(shake,3)})}},
  {n:'Bênção',buf:'bless',ico:'star',c:'#ffe28a',mp:20,cd:18,need:0,inst:1,d:'Dano +30% por 10 s.',fx:h=>{h.buf.bless=10;puff(h.x,h.y-h.z*CH,18,['#ffe28a','#ffffff'])}},
  {n:'Julgamento',ico:'sun',c:'#ffe28a',mp:30,cd:14,need:0,d:'Pilares de luz em volta, depois uma explosão sagrada.',fx:h=>{const x=h.x,y=h.y,z=h.z;for(let i=0;i<8;i++)after(i*.05,()=>{const a=i/8*TAU;sfx({k:'pillar',x:x+Math.cos(a)*34,y:y+Math.sin(a)*18-z*CH,w:6,max:.45,c:'255,226,138'})});
    after(.45,()=>{areaHit(x,y,z,62,2.4,160);FX.push({k:'ring',x,y:y-z*CH,r:6,grow:240,life:.32,max:.32,c:'#fff2b8'});shake=Math.max(shake,5);hitstop=Math.max(hitstop,.09)})}}],
 sombrio:[
  {n:'Passo sombrio',ico:'moon',c:'#c79bff',mp:12,cd:5,need:140,d:'Surge atrás do alvo com um golpe crítico.',go:(h,t)=>{const dx=t.x-h.x,dy=t.y-h.y,d=Math.hypot(dx,dy)||1;puff(h.x,h.y-h.z*CH,12,['#c79bff','#3a2050']);ghost();
    const nx=t.x+dx/d*12,ny=t.y+dy/d*12;if(!solidHit(nx,ny,3)){h.x=nx;h.y=ny}h.dir=dirOf(t.x-h.x,t.y-h.y);puff(h.x,h.y-h.z*CH,12,['#c79bff','#ffffff']);
    Object.assign(h,{st:'cast',t:.34*LIB_HIT.a1/HS[0].a1.length,hit:0,cast:{fx:(h,t)=>{hitOne(t,2.2,40,{crit:1});slash(t,-.4,'#c79bff')},tg:t}})}},
  {n:'Drenar vida',cura:1,ico:'heart',c:'#ff7aa8',mp:14,cd:6,need:120,d:'Rouba vida do alvo.',fx:(h,t)=>{const n=hitOne(t,1.6,20);heal(n);for(let i=0;i<14;i++){const sx=t.x+rnd(-6,6),sy=t.y-(t.z||0)*CH-rnd(4,16),ty=h.y-h.z*CH-18;P.push({k:'glow',x:sx,y:sy,z:0,vx:(h.x-sx)*rnd(1.6,2.6),vy:(ty-sy)*rnd(1.6,2.6),life:.4,max:.4,c:pick(['#ff7aa8','#c79bff'])})}}},
  {n:'Véu',buf:'veil',ico:'eye',c:'#c79bff',mp:16,cd:14,need:0,inst:1,d:'Fica invisível por 5 s; o próximo golpe é crítico.',fx:h=>{h.buf.veil=5;for(const s of slimes)if(s.st==='hop')s.st='idle';puff(h.x,h.y-h.z*CH,20,['#3a2050','#c79bff','#1a1024'])}},
  {n:'Morcegos',ico:'bat',c:'#c79bff',mp:26,cd:12,need:140,d:'Uma nuvem de morcegos morde tudo em volta do alvo.',fx:(h,t)=>{const x=t.x,y=t.y,z=t.z||0;sfx({k:'bats',x,y:y-z*CH,max:2.1});for(let i=0;i<5;i++)after(.2+i*.4,()=>areaHit(x,y,z,30,.7,15))}}],
 arqueiro:[
  {n:'Tiro duplo',ico:'arrow2',c:'#b6f08a',mp:8,cd:2.5,need:160,d:'Duas flechas fortes de uma vez.',fx:(h,t)=>{shotAt(t,{mult:1.3,da:-.07});shotAt(t,{mult:1.3,da:.07})}},
  {n:'Chuva de flechas',ico:'rain',c:'#b6f08a',mp:18,cd:8,need:160,d:'Flechas caem do céu na área do alvo.',fx:(h,t)=>{const x=t.x,y=t.y,z=t.z||0;FX.push({k:'ring',x,y:y-z*CH,r:30,life:1.6,max:1.6,c:'#b6f08a'});
    for(let w=0;w<6;w++)after(w*.25,()=>{for(let i=0;i<6;i++){const a=rnd(0,TAU),r=rnd(0,28);sfx({k:'afall',x:x+Math.cos(a)*r,y:y+Math.sin(a)*r*.5-z*CH,max:rnd(.14,.24)})}after(.18,()=>areaHit(x,y,z,30,.6,10))})}},
  {n:'Flecha perfurante',ico:'arrow',c:'#b6f08a',mp:14,cd:6,need:170,d:'Atravessa todos em linha.',fx:(h,t)=>{shotAt(t,{mult:2.2,pierce:1,sp:430,life:.7});shake=Math.max(shake,1.5)}},
  {n:'Salto para trás',ico:'back',c:'#b6f08a',mp:8,cd:5,need:0,inst:1,d:'Pula para longe do inimigo mais perto.',fx:h=>{const n=targetable(h.tgt)?h.tgt:nearest(),keep=h.tgt;if(n)h.dir=dirOf(h.x-n.x,h.y-n.y);startDash(null);h.tgt=keep;h.inv=.4}}],
 mago:[
  {n:'Raio',ico:'bolt',c:'#9ff4ff',mp:10,cd:2.5,need:150,d:'Um raio cai no alvo na hora.',fx:(h,t)=>{const y=t.y-(t.z||0)*CH;const pts=[];for(let k=0;k<=12;k++)pts.push([t.x+(k&&k<12?rnd(-5,5):0),y-140+k*140/12]);sfx({k:'bolt',pts,max:.22});hitOne(t,2,20,{stun:.4});FX.push({k:'burst',x:t.x,y:y-6,r:3,life:.2,max:.2})}},
  {n:'Nova de gelo',ico:'snow',c:'#9ff4ff',mp:18,cd:9,need:0,d:'Congela todos em volta por 2,5 s.',fx:h=>{const y=h.y-h.z*CH;areaHit(h.x,h.y,h.z,52,1.2,60,{frz:2.5});FX.push({k:'ring',x:h.x,y,r:4,grow:210,life:.3,max:.3,c:'#bff6ff'},{k:'ring',x:h.x,y,r:2,grow:150,life:.36,max:.36,c:'#ffffff'});
    for(let i=0;i<24;i++){const a=rnd(0,TAU);P.push({k:'glow',x:h.x+Math.cos(a)*10,y:y+Math.sin(a)*5,z:0,vx:Math.cos(a)*rnd(60,130),vy:Math.sin(a)*rnd(30,65),life:.5,max:.5,c:pick(['#bff6ff','#ffffff','#62e3ff'])})}}},
  {n:'Meteoro',ico:'fire',c:'#ff9a4a',mp:30,cd:12,need:160,d:'Uma pedra em chamas cai no alvo: muito dano em área.',fx:(h,t)=>{const x=t.x,y=t.y,z=t.z||0;FX.push({k:'ring',x,y:y-z*CH,r:38,life:.75,max:.75,c:'#ff9a4a'});sfx({k:'meteor',x,y:y-z*CH,max:.7});
    after(.7,()=>{areaHit(x,y,z,38,3,180);FX.push({k:'ring',x,y:y-z*CH,r:6,grow:240,life:.3,max:.3,c:'#ffd27a'},{k:'burst',x,y:y-z*CH-6,r:6,life:.25,max:.25});
     for(let i=0;i<26;i++){const a=rnd(0,TAU);P.push({k:'px',x,y,z:4,vx:Math.cos(a)*rnd(40,120),vy:Math.sin(a)*rnd(20,60),vz:rnd(60,160),life:.8,max:.8,c:pick(['#ff9a4a','#ffd27a','#5a3a2a'])})}shake=Math.max(shake,6);hitstop=Math.max(hitstop,.1)})}},
  {n:'Teleporte',ico:'star',c:'#d8b4ff',mp:10,cd:4,need:0,inst:1,d:'Some e aparece mais à frente.',fx:h=>{const mv=moveVec(),a=h.dir*Math.PI/4,ux=mv?mv[0]:Math.sin(a),uy=mv?mv[1]:Math.cos(a);blink(h,ux,uy,72)}}]};
const SKL=()=>SKILLS[CLS]||SKILLS.espadachim;
function nope(s){if(nopeT>0)return;nopeT=.5;spawnText(hero.x,hero.y-46,hero.z,s,'#c8d0cc',false)}
function trySkill(i){const h=hero,sk=SKL()[i];if(!sk||!['move','atk'].includes(h.st))return;
 if(h.cds[i]>0){nope('Recarregando');return}if(PROG.mp<sk.mp){nope('Sem mana');return}
 let t=null;if(sk.need){t=targetable(h.tgt)?h.tgt:nearest();if(!t){nope('Sem alvo');return}
  const d=Math.hypot(t.x-h.x,t.y-h.y);if(d>sk.need+(t.big?6:0)||Math.abs((t.z||0)-h.z)>.5){h.tgt=t;h.go=null;h.pend=i;if(h.st==='atk')h.st='move';return}}
 castSkill(i,t)}
function castSkill(i,t){const h=hero,sk=SKL()[i];snd('cast');PROG.mp-=sk.mp;h.cds[i]=sk.cd;h.pend=-1;qEvent('skill');
 spawnText(h.x,h.y-46,h.z,sk.n,sk.c,false);
 if(t){h.tgt=t;h.dir=dirOf(t.x-h.x,t.y-h.y);h.aim=Math.atan2(t.y-h.y,t.x-h.x)}
 if(sk.go){sk.go(h,t);return}if(sk.inst){sk.fx(h,t);return}
 Object.assign(h,{st:'cast',t:0,hit:0,cast:{fx:sk.fx,tg:t},smear:null})}

/* ---------- atualização ---------- */
function skillTick(dt){const h=hero,B=h.buf;for(const k in B)B[k]=Math.max(0,B[k]-dt);for(let i=0;i<4;i++)h.cds[i]=Math.max(0,h.cds[i]-dt);nopeT-=dt;
 if(h.st!=='dead')PROG.mp=Math.min(PROG.mmp,PROG.mp+dt*(2+PROG.lvl*.25));
 for(const e of EV)e.t-=dt;const due=EV.filter(e=>e.t<=0);EV=EV.filter(e=>e.t>0);for(const e of due)e.f();
 for(const f of SFX)f.life-=dt;SFX=SFX.filter(f=>f.life>0);
 const y=h.y-h.z*CH;
 if(B.fury>0&&Math.random()<dt*22)P.push({k:'aura',x:h.x+rnd(-8,8),y:y+rnd(-2,2),z:rnd(0,8),life:.4,max:.4,c:pick(['#ff8a5a','#ffd27a'])});
 if(B.bless>0&&Math.random()<dt*14)P.push({k:'glow',x:h.x+rnd(-9,9),y:y-rnd(4,30),z:0,vx:0,vy:-18,life:.6,max:.6,c:'#ffe28a'});
 autoTick(dt);
 saveT-=dt;if(dirty&&saveT<=0){saveT=2;dirty=0;save()}}
/* um passo do herói nos estados novos; devolve true se cuidou do estado */
function skillState(h,dt){
 if(h.st==='cast'){h.t+=dt;const n=HS[0].a1.length,f=Math.min(n-1,Math.floor(h.t/.34*n));h.anim='a1';h.f=f;
  if(f>=LIB_HIT.a1&&!h.hit){h.hit=1;h.cast.fx(h,h.cast.tg)}if(h.st==='cast'&&h.t>=.34){h.st='move';h.anim='idle';h.f=0}return true}
 if(h.st==='rush'){h.t+=dt;const t=h.rt;if(!targetable(t)){h.st='move';return true}const dx=t.x-h.x,dy=t.y-h.y,d=Math.hypot(dx,dy)||1;h.dir=dirOf(dx,dy);h.anim='dash';h.f=0;
  h.ghT-=dt;if(h.ghT<=0){h.ghT=.03;ghost()}
  if(d<16||h.t>.5){Object.assign(h,{st:'cast',t:.34*LIB_HIT.a1/HS[0].a1.length,hit:0,cast:{fx:h.rfx,tg:t}});return true}
  const sp=Math.min(360*dt,d-14);moveEnt(h,dx/d*sp,dy/d*sp);return true}
 if(h.st==='dead'){h.t+=dt;h.anim='hurt';h.f=0;if(h.t>2.8){const sp=DUN?dunDeath():[400,478];Object.assign(h,{x:sp[0],y:sp[1],z:0,st:'move',inv:1.5,tgt:null,go:null});h.hp=h.mhp;PROG.mp=PROG.mmp;
   FX.push({k:'ring',x:h.x,y:h.y,r:20,grow:-50,life:.4,max:.4,c:'#ffffff'});sfx({k:'pillar',x:h.x,y:h.y,w:8,max:.5,c:'255,255,255'})}return true}
 return false}
function heroDown(){const h=hero;h.hp=0;Object.assign(h,{st:'dead',t:0,tgt:null,go:null,pend:-1,smear:null});for(const k in h.buf)h.buf[k]=0;
 shake=Math.max(shake,4);toast('Você caiu!',DUN?'Voltando à entrada da masmorra · +20 s no tempo':'Voltando ao ponto de partida…','#ff8a8a')}

/* ---------- desenho dos efeitos ---------- */
function pline(x0,y0,x1,y1,c,w=1){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))|0;lx.fillStyle=c;for(let i=0;i<=n;i++){const t=n?i/n:0;lx.fillRect(Math.round(x0+(x1-x0)*t-(w>>1)),Math.round(y0+(y1-y0)*t-(w>>1)),w,w)}}
function drawSkillGround(ox,oy){const h=hero;if(h.buf.guard>0){const x=Math.round(h.x+ox),y=Math.round(h.y-h.z*CH+oy),r=13+Math.sin(T*6)*.7;ellipseRing(x,y,r,r*.5,'#bfe0ff',.9);ellipseRing(x,y,r-2,(r-2)*.5,'#6fa8ff',.5)}
 if(h.buf.fury>0){const x=Math.round(h.x+ox),y=Math.round(h.y-h.z*CH+oy);ellipseRing(x,y,10,5,'#ff8a5a',.5+.3*Math.sin(T*12))}}
function drawSkillFX(ox,oy){for(const f of SFX){const a=clamp(f.life/f.max,0,1),p=1-a,x=f.x+ox,y=(f.y??0)+oy;
  if(f.k==='pillar'){lx.globalCompositeOperation='lighter';const w=Math.max(1,Math.round(f.w*(a<.3?a/.3:1))),g=lx.createLinearGradient(0,y-110,0,y);g.addColorStop(0,`rgba(${f.c},0)`);g.addColorStop(1,`rgba(${f.c},${.75*a})`);lx.fillStyle=g;lx.fillRect(Math.round(x-w/2),Math.round(y-110),w,110);
   lx.fillStyle=`rgba(255,255,255,${a})`;lx.fillRect(Math.round(x),Math.round(y-100),1,100);lx.globalCompositeOperation='source-over'}
  else if(f.k==='bolt'){for(let i=1;i<f.pts.length;i++){const[a0,b0]=f.pts[i-1],[a1,b1]=f.pts[i];pline(a0+ox,b0+oy,a1+ox,b1+oy,'#3fb6e8',3)}for(let i=1;i<f.pts.length;i++){const[a0,b0]=f.pts[i-1],[a1,b1]=f.pts[i];pline(a0+ox,b0+oy,a1+ox,b1+oy,a>.5?'#ffffff':'#bff6ff',1)}}
  else if(f.k==='slash'){const n=14;for(let i=0;i<n;i++){const t=f.a-1+i/(n-1)*2,r=f.r*(.85+.15*Math.sin(i/(n-1)*Math.PI));lx.globalAlpha=a;lx.fillStyle=i>2&&i<n-3?'#ffffff':f.c;lx.fillRect(Math.round(x+Math.cos(t)*r),Math.round(y+Math.sin(t)*r*.6),2,2)}lx.globalAlpha=1}
  else if(f.k==='afall'){const z=60*a;pline(x,y-z-6,x,y-z,'#4a3020');px(x,y-z,'#ffffff');if(a<.15)px(x-1,y,'#e8dcc0',3,1)}
  else if(f.k==='meteor'){const sx=x+80*(1-p),sy=y-160*(1-p);for(let i=1;i<6;i++){lx.globalAlpha=.5-i*.08;pixEllipse(sx+i*4,sy-i*8,Math.max(1,4-i/2|0),Math.max(1,4-i/2|0),'#ff9a4a')}lx.globalAlpha=1;
   pixEllipse(sx,sy,5,5,'#3a1a10');pixEllipse(sx,sy,4,4,'#ff6a2a');pixEllipse(sx-1,sy-1,2,2,'#ffd27a');if(Math.random()<.6)P.push({k:'glow',x:sx-ox,y:sy-oy,z:0,vx:rnd(10,30),vy:rnd(-40,-10),life:.3,max:.3,c:pick(['#ff9a4a','#ffd27a'])})}
  else if(f.k==='bats'){const fl=Math.min(1,a*4,(1-a)*6);for(let i=0;i<7;i++){const t=T*4+i*TAU/7,r=10+8*Math.sin(T*3+i),bx=Math.round(x+Math.cos(t)*r*fl),by=Math.round(y-12+Math.sin(t)*r*.5*fl+Math.sin(T*9+i)*2),w=Math.floor(T*14+i)%2;
   lx.fillStyle='#1a1024';lx.fillRect(bx-1,by,3,2);lx.fillRect(bx-3,by-(w?1:0),2,1);lx.fillRect(bx+2,by-(w?1:0),2,1);lx.fillStyle='#ff5a7a';lx.fillRect(bx,by,1,1)}}}}
function drawSlimeState(e,ox,oy){if(e.frz>0){lx.globalAlpha=.55;lx.drawImage(tinted(slimeImg(e),'#bff6ff'),0,0,44,44,Math.round(e.x+ox-22),Math.round(e.y+oy-36-e.air),44,44);lx.globalAlpha=1;
  if(Math.random()<.05)P.push({k:'glow',x:e.x+rnd(-6,6),y:e.y-rnd(2,10),z:0,vx:0,vy:-8,life:.4,max:.4,c:'#ffffff'})}
 if(e.stun>0){const y=Math.round(e.y+oy-(e.big?26:19));for(let i=0;i<3;i++){const t=T*6+i*TAU/3;px(e.x+ox+Math.cos(t)*6,y+Math.sin(t)*2,i?'#ffe28a':'#ffffff')}}}

/* ---------- ícones das habilidades (pixel art 9×9, contorno automático) ---------- */
const ICONS={
 swirl:['..#####..','.#.....#.','#..###..#','#.#...#.#','#.#.#.#.#','#.#..#..#','#..#...#.','.#..###..','..#......'],
 xslash:['......+#.','.....+#..','....+#..+','...+#..+#','..+#..+#.','.+#..+#..','+#..+#...','#..+#....','..+#.....'],
 rush:['....#....','....##...','#.#.###..','....####.','#.#.#####','....####.','#.#.###..','....##...','....#....'],
 flame:['....#....','...##....','...###.#.','..####.#.','.##++###.','.#++++##.','##+++++##','.#+++++#.','..#####..'],
 shield:['.#######.','#+++#+++#','#+++#+++#','#########','#+++#+++#','.#++#++#.','.#++#++#.','..#+#+#..','...###...'],
 wall:['#.#.#.#.#','#########','#++#++#+#','#########','#+#++#++#','#########','#++#++#+#','#########','.........'],
 quake:['....#....','...###...','..#.#.#..','....#....','.........','#########','#.#..#..#','.#.#.#.#.','#...#...#'],
 cross:['...###...','...#+#...','...#+#...','####+####','#+++++++#','####+####','...#+#...','...#+#...','...###...'],
 hammer:['.#######.','.#+++++#.','.#######.','....#....','....#....','....#....','....#....','....#....','...###...'],
 star:['....#....','...#+#...','...#+#...','####+####','.#+++++#.','..#+++#..','.#+#.#+#.','.##...##.','.........'],
 sun:['#...#...#','.#..#..#.','...###...','..#+++#..','####+####','..#+++#..','...###...','.#..#..#.','#...#...#'],
 moon:['...####..','..##.....','.##......','.##......','.##......','.##......','.##......','..##.....','...####..'],
 heart:['.##...##.','#++#.#++#','#+++#+++#','#+++++++#','.#+++++#.','..#+++#..','...#+#...','....#....','.........'],
 eye:['.........','..#####..','.#.....#.','#..###..#','#..#+#..#','#..###..#','.#.....#.','..#####..','.........'],
 bat:['.........','#.......#','##.#.#.##','###+++###','#########','.###+###.','..#...#..','.........','.........'],
 arrow2:['....#....','...###...','..#.#.#..','....#..#.','....#.###','....##.#.','....#..#.','....#..#.','.......#.'],
 rain:['.#...#...','.#...#..#','.#...#..#','###.###.#','.#...#.##','.........','#...#...#','.#.#.#.#.','..#...#..'],
 arrow:['.....####','......+##','.....+#.#','....+#..#','...+#....','..+#.....','.+#......','##.......','#........'],
 back:['...#.....','..##.....','.#######.','#####++#.','.######+#','..##...+#','...#...+#','.......+#','....####.'],
 bolt:['....####.','...###...','..###....','.######..','....###..','...###...','..##.....','.##......','#........'],
 snow:['....#....','.#..#..#.','..#.#.#..','...###...','#########','...###...','..#.#.#..','.#..#..#.','....#....'],
 fire:['.......#.','......#..','.....#..#','..###.#..','.#+++#...','#+++++#..','#+++++#..','.#+++#...','..###....']};
/* ícones do usuário (jogo/icones/): PNG por cima do desenho em código, que fica de reserva se a imagem não carregar.
   chave = nome da habilidade (sk.n) ou do botão; valor = [arquivo, tingir?] (tingir = silhueta branca pintada com a cor do botão) */
const ICON_PNG={
 'Giro':'pixel32/corte_circular','Corte duplo':'pixel32/corte_duplo','Investida':'pixel32/investida','Fúria':'pixel32/furia_selvagem',
 'Golpe de escudo':'pixel32/impacto','Terremoto':'pixel32/cataclismo_arcano','Muralha':'pixel32/fortificacao','Avanço do escudo':'pixel32/golpe_rapido',
 'Cura':'pixel32/escudo_sagrado','Martelo sagrado':'pixel32/golpe_paladino','Bênção':'pixel32/barreira_magica','Julgamento':'pixel32/lamina_justa',
 'Passo sombrio':'pixel32/passo_evasivo','Drenar vida':'pixel32/dreno_sombrio','Véu':'pixel32/pacto_sombrio',
 'Tiro duplo':'pixel32/disparo_duplo','Chuva de flechas':'pixel32/chuva_flechas','Flecha perfurante':'pixel32/flecha_perfurante','Salto para trás':'pixel32/tiro_falcao',
 'Raio':'pixel32/descarga_eletrica','Nova de gelo':'pixel32/lanca_gelo','Meteoro':'pixel32/meteoro_arcano','Teleporte':'pixel32/explosao_arcana',
 xHp:'valenhurst/pocao_hp',xSp:'valenhurst/pocao_mp',xCb:['pintados/brancos/espadas-cruzadas',1],xAux:'pintados/engrenagem'};
const ICON_IMG={};
function iconImg(f){if(!ICON_IMG[f]){const im=new Image();im.src='icones/'+f+'.png';ICON_IMG[f]=im}return ICON_IMG[f]}
function iconPaint(c,f,tint,col){const im=iconImg(f),go=()=>{if(!im.naturalWidth)return;const px=f.startsWith('pixel32/'),N=px?64:72;c.width=c.height=N;const x=c.getContext('2d');
  x.imageSmoothingEnabled=!px;x.clearRect(0,0,N,N);const pd=px?0:N*.12;x.drawImage(im,pd,pd,N-2*pd,N-2*pd);if(tint){x.globalCompositeOperation='source-atop';x.fillStyle=col;x.fillRect(0,0,N,N);x.globalCompositeOperation='source-over'}c.classList.add('png')};
 if(im.complete)go();else im.addEventListener('load',go,{once:true})}
function iconFor(key,name,col){const c=iconCanvas(name,col),m=ICON_PNG[key];if(m){const[f,t]=Array.isArray(m)?m:[m,0];iconPaint(c,f,t,col)}return c}
function iconCanvas(name,col){const G=ICONS[name]||ICONS.star,S=3,c=mk(11*S,11*S),x=c.getContext('2d'),on=(i,j)=>G[j]&&G[j][i]&&G[j][i]!=='.';
 const lt=col.replace('#',''),mix=k=>Math.round(parseInt(lt.substr(k,2),16)*.35+255*.65).toString(16).padStart(2,'0'),light='#'+mix(0)+mix(2)+mix(4);
 for(let j=-1;j<10;j++)for(let i=-1;i<10;i++){let v=on(i,j);if(!v){let n=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(on(i+a,j+b))n=1;if(!n)continue;x.fillStyle='#140c1c'}else x.fillStyle=G[j][i]==='+'?light:col;x.fillRect((i+1)*S,(j+1)*S,S,S)}
 return c}

/* ---------- interface: barra de habilidades, HUD, avisos ---------- */
function buildSkillBar(){const box=$('#skills');box.innerHTML='';SKL().forEach((sk,i)=>{const b=document.createElement('button');b.className='sk';b.dataset.i=i;
  b.title=`${sk.n} (${i+1}) · ${sk.mp} de mana · recarga ${String(sk.cd).replace('.',',')} s\n${sk.d}`;b.setAttribute('aria-label',`${sk.n}, tecla ${i+1}`);
  b.appendChild(iconFor(sk.n,sk.ico,sk.c));b.insertAdjacentHTML('beforeend',`<b class="k">${i+1}</b><small class="m">${sk.mp}</small><i class="cd"></i><em class="cs"></em>`);
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();tSk=i});box.appendChild(b)});extraSlots(box)}
function hudTick(){const h=hero,hd=$('#hud');stage.style.setProperty('--hudB',hd.offsetTop+hd.offsetHeight+8+'px');$('#hpI').style.width=(h.hp/h.mhp*100).toFixed(1)+'%';$('#mpI').style.width=(PROG.mp/PROG.mmp*100).toFixed(1)+'%';$('#xpI').style.width=(PROG.xp/xpNeed(PROG.lvl)*100).toFixed(1)+'%';
 $('#hpT').textContent=Math.ceil(h.hp)+'/'+h.mhp;$('#mpT').textContent=Math.floor(PROG.mp)+'/'+PROG.mmp;$('#lvl').textContent='Nv '+PROG.lvl;$('#coins').textContent=h.coins;
 const q=questAt(PROG.q);$('#quest').innerHTML=`<b>Missão</b>${q.t}<span>${q.ev==='lvl'?PROG.lvl:q.ev==='rank'?Math.min(q.n,rankIdx()):Math.min(q.n,Math.floor(PROG.qv))}/${q.n}</span>`;
 const L=SKL();document.querySelectorAll('#skills .sk:not(.x)').forEach((b,i)=>{const sk=L[i],cd=h.cds[i];b.querySelector('.cd').style.height=(cd>0?cd/sk.cd*100:0)+'%';b.querySelector('.cs').textContent=cd>0?(cd<1?cd.toFixed(1):Math.ceil(cd)):'';
  b.classList.toggle('low',PROG.mp<sk.mp);b.classList.toggle('pend',h.pend===i)});
 const bf=[];if(h.buf.fury>0)bf.push(['Fúria',h.buf.fury,'#ff8a5a']);if(h.buf.bless>0)bf.push(['Bênção',h.buf.bless,'#ffe28a']);if(h.buf.guard>0)bf.push(['Muralha',h.buf.guard,'#9fc4ff']);if(h.buf.veil>0)bf.push(['Véu',h.buf.veil,'#c79bff']);
 $('#bufs').innerHTML=bf.map(([n,t,c])=>`<span style="--c:${c}">${n} ${Math.ceil(t)}</span>`).join('');autoHud();portalHud()}
/* avisos em fila: um de cada vez */
const TQ=[];let toastOn=0;function toast(a,b,c){TQ.push([a,b,c]);if(!toastOn)nextToast()}
function nextToast(){const n=TQ.shift();if(!n){toastOn=0;return}toastOn=1;const t=$('#toast'),[a,b,c]=n;t.querySelector('b').textContent=a;t.querySelector('b').style.color=c||'#f3d68a';t.querySelector('span').textContent=b||'';
 t.classList.remove('on');void t.offsetWidth;t.classList.add('on');setTimeout(()=>{t.classList.remove('on');setTimeout(nextToast,300)},TQ.length?1500:2400)}

/* ---------- salvamento ---------- */
const SAVE_K='rz_vitrine_v1';
function save(){try{const looks={};for(const k in CLASSES)looks[k]={pecas:CLASSES[k].pecas,cores:CLASSES[k].cores||{}};
 localStorage.setItem(SAVE_K,JSON.stringify({cls:CLS,lvl:PROG.lvl,xp:PROG.xp,q:PROG.q,qv:PROG.qv,coins:hero.coins,looks,auto:autoSave(),hunt:{rp:HUNT.rp,closed:HUNT.closed,best:HUNT.best,maps:HUNT.maps},gear:gearSave()}))}catch(e){}}
function loadSave(){let s=null;try{s=JSON.parse(localStorage.getItem(SAVE_K)||'null')}catch(e){}
 if(s){Object.assign(PROG,{lvl:Math.max(1,s.lvl|0),xp:Math.max(0,+s.xp||0),q:Math.max(0,s.q|0),qv:Math.max(0,+s.qv||0)});hero.coins=Math.max(0,s.coins|0);if(CLASSES[s.cls])CLS=s.cls;
  for(const k in s.looks||{}){const c=CLASSES[k];if(!c)continue;const L=s.looks[k];
   for(const l in L.pecas||{}){const id=L.pecas[l];if(id===''||(LIB_P[id]&&LIB_P[id].camada===l))if(l!=='body'||id)c.pecas[l]=id}
   c.cores={};for(const l in L.cores||{}){const v=L.cores[l]|0;if(v>0&&v<LIB_TONS.length)c.cores[l]=v}}
  autoLoad(s.auto);if(s.hunt){HUNT.rp=Math.max(0,s.hunt.rp|0);HUNT.closed=Math.max(0,s.hunt.closed|0);HUNT.best={};for(const k in s.hunt.best||{}){const v=s.hunt.best[k]|0;if(PTIER[k]&&v>=0&&v<4)HUNT.best[k]=v}HUNT.maps={};for(const k in s.hunt.maps||{}){const v=s.hunt.maps[k];if(MAPS[k]&&(v==='core'||v==='done'))HUNT.maps[k]=v}riftSync()}}
 gearLoad(s&&s.gear,!s);G=calcStats();applyLvl(true)}
function resetSave(){try{localStorage.removeItem(SAVE_K)}catch(e){}location.reload()}
/* boot() é chamado no fim de auto.js, depois de todos os scripts */
