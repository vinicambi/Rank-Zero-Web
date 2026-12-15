/* Rank Zero — jogo: estado salvo, combate, inimigos, chefe, missões e salvamento. */
'use strict';
const SAVE_KEY='rankzero.save.v1';
function novoEstado(nome){return {v:1,t:0,name:nome||'Ren',lvl:1,xp:0,pts:0,attr:{for:5,agi:5,vit:5,luz:5},gold:0,potions:3,items:{},weapon:0,
  skills:{giro:false},q:{main:'falar_orin',noite:0,side:{mara:0,lia:0},bossIntro:false},map:'vale',x:9.5,y:12.5,seed:Math.floor(Math.random()*1e6)+1,
  night:false,bossDead:false,flores:[],kills:0,cristal:false}}
let G=novoEstado();
const ST={
  maxHp:()=>80+G.attr.vit*10+G.lvl*8,
  atk:()=>6+G.attr.for*1.6+G.lvl*1.5+(G.weapon?6:0),
  mag:()=>8+G.attr.luz*2.2+G.lvl*1.5,
  atkCd:()=>.6*(1-Math.min(.35,(G.attr.agi-5)*.02)),
  spd:()=>3.2+(G.attr.agi-5)*.05,
  crit:()=>Math.min(.4,.06+(G.attr.agi-5)*.01),
  cdr:()=>Math.min(.4,(G.attr.luz-5)*.02)
};
const hero={x:9.5,y:12.5,hp:130,face:1,atk:0,walk:0,moving:false,target:null,path:[],goal:null,repath:0,hurt:0,clip:null,combo:0,kx:0,ky:0,inv:0,dead:0,pot:0,vict:0};
hero.pose={...BASE};
const MAPS={};let M=null;
let mobs=[],parts=[],fx=[],nums=[],resp=[],warns=[],pickups=[];
let trauma=0,hitstop=0,slow=0,flash=0,banner=null,boss=null,bossBarOn=false,saveTimer=0,autoT=20;
const cds=[0,0,0],CDB=[3,6,14];
const P=(x,y,vx,vy,life,size,col,g=0,solid=false)=>({x,y,vx,vy,life,max:life,size,col,g,solid});
const shake=v=>{if(!calm)trauma=Math.min(1,trauma+v)};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const SC=()=>Z*.85;
const solid=(x,y)=>solidAtM(M,x,y);
function scrFace(dx,dy){const s=dx-dy;return Math.abs(s)<.05?0:(s>0?1:-1)}
function startClip(name,onHit){hero.clip={name,t:0,c:CLIPS[name],onHit,fired:false};if(name!=='hurt')hero.back=false}
const skillOn=i=>i===0?G.skills.giro:i===1?G.lvl>=3:G.lvl>=5;

/* ---------- mapas ---------- */
function getMap(id){if(!MAPS[id])MAPS[id]=id==='vale'?genVale(G.seed):genFenda(G.seed+7);return MAPS[id]}
function loadMap(id,pos){
  M=getMap(id);G.map=id;mobs=[];resp=[];warns=[];fx=[];parts=[];pickups=[];boss=null;bossBarOn=false;
  const p=pos||M.start;Object.assign(hero,{x:p.x,y:p.y,target:null,path:[],goal:null,kx:0,ky:0});
  for(const z of M.zones)for(let i=0;i<z.n;i++)spawnIn(z,false);
  if(id==='fenda'&&!G.bossDead){boss=spawnMob('guardiao',M.bossAt.x,M.bossAt.y,null);boss.awake=false;boss.sumT=8;boss.slamT=3}
  if(id==='vale'&&G.q.main==='noite')for(let i=G.q.noite;i<6;i++)spawnNight();
  if(id==='vale'&&G.q.side.lia===1)criarFlores();
  camX=isoX(hero.x,hero.y);camY=isoY(hero.x,hero.y);buildMini()}
function criarFlores(){if(G.map!=='vale')return;pickups=pickups.filter(p=>p.kind!=='flor');
  M.flowerSpots.forEach((s,i)=>{if(!G.flores.includes(i))pickups.push({kind:'flor',x:s.x,y:s.y,idx:i})})}

/* ---------- inimigos ---------- */
function spawnMob(tipo,x,y,z){const d=MOBS[tipo];
  const m={tipo,d,x,y,z,r:d.r,rad:d.rad,max:d.hp,hp:d.hp,spd:d.spd,dmg:d.dmg,brute:d.brute,boss:!!d.boss,pal:d.pal?PALS[d.pal]:null,
    flash:0,kx:0,ky:0,cd:rand(.6,1.6),wind:0,smash:0,bob:rand(0,6),face:-1,dead:false,dying:0,spawn:.6,sq:0,wander:rand(0,2),wx:x,wy:y};
  mobs.push(m);const sx=isoX(x,y),sy=isoY(x,y);for(let i=0;i<12;i++)parts.push(P(sx,sy-16,rand(-80,80),rand(-120,0),rand(.3,.7),rand(3,5),i%2?PINK:VIO,200));return m}
function spawnIn(z,far){for(let t=0;t<60;t++){const x=rand(z.x0,z.x1+1),y=rand(z.y0,z.y1+1);if(solid(x,y))continue;if(dist({x,y},hero)<(far?8:4))continue;
  return spawnMob(z.tipos[ri(0,z.tipos.length-1)],x,y,z)}}
function spawnNight(){for(let t=0;t<80;t++){const a=rand(0,6.28),x=9.5+Math.cos(a)*rand(5,8),y=9.5+Math.sin(a)*rand(5,8);if(solid(x,y)||dist({x,y},hero)<3)continue;const m=spawnMob('diabrete',x,y,null);m.noite=true;return}}
function headPos(m){const s=SC()*(m.d.escala||1);return [isoX(m.x,m.y),isoY(m.x,m.y)-m.r*1.2*s*1.1]}
function hit(m,base,o={}){
  if(m.dead||(m.boss&&!m.awake))return;
  const crit=Math.random()<(o.crit??ST.crit()),d=Math.round(base*rand(.88,1.12)*(crit?2:1));
  m.hp-=d;m.flash=.1;m.sq=1;
  if(!m.boss){const dx=m.x-hero.x,dy=m.y-hero.y,l=Math.hypot(dx,dy)||1,kb=o.kb??2.5;m.kx+=dx/l*kb;m.ky+=dy/l*kb}
  const [hx,hy]=headPos(m);
  for(let i=0;i<(crit?16:9);i++)parts.push(P(hx,hy,rand(-200,200),rand(-260,40),rand(.25,.5),rand(3,5),i%3?GOLD:WHITE,600));
  for(let i=0;i<5;i++)parts.push(P(hx,hy,rand(-120,120),rand(-200,-60),rand(.4,.7),rand(2.5,4),m.brute?(m.pal?m.pal.mid:'#c9304d'):(m.pal?m.pal.body:'#8a4be0'),900,true));
  nums.push({x:hx+rand(-8,8),y:hy-m.r*SC(),txt:crit?d+'!':''+d,t:0,col:crit?GOLD:'#ffffff',big:crit});
  hitstop=Math.max(hitstop,crit?.09:.05);shake(crit?.3:.15);play('hit',crit);
  if(m.boss&&!m.raiva&&m.hp<m.max*.4){m.raiva=true;banner={txt:'O GUARDIÃO SE ENFURECE',t:0,small:true};play('boss');shake(.6)}
  if(m.hp<=0)kill(m)}
function kill(m){
  m.dead=true;m.dying=m.boss?1.2:.45;play('kill');shake(m.boss?1:.2);G.kills++;
  const [hx,hy]=headPos(m),n=m.boss?80:20;
  for(let i=0;i<n;i++){const a=rand(0,6.28),v=rand(80,m.boss?520:300);parts.push(P(hx,hy,Math.cos(a)*v,Math.sin(a)*v-80,rand(.5,1.1),rand(3,6),m.brute?(m.pal?m.pal.mid:'#e0405a'):(m.pal?m.pal.body:'#9a5cf0'),700,true))}
  for(let i=0;i<14;i++){const a=rand(0,6.28),v=rand(60,240);parts.push(P(hx,hy,Math.cos(a)*v,Math.sin(a)*v-60,rand(.4,.8),rand(3,6),i%2?PINK:GOLD,100))}
  fx.push({k:'ring',x:m.x,y:m.y,r0:6,r1:m.boss?200:56,t:0,d:.5,col:PINK});
  if(hero.target===m)hero.target=null;
  const ouro=ri(m.d.ouro[0],m.d.ouro[1]);G.gold+=ouro;nums.push({x:hx+14,y:hy-6,txt:'+'+ouro+' ouro',t:-.15,col:GOLD,small:true});setTimeout(()=>play('coin'),160);
  if(Math.random()<.07){G.potions++;toast('+1 Poção de Luz')}
  if(m.tipo==='diabrete'&&G.q.side.mara===1&&Math.random()<.55){G.items.chifre=(G.items.chifre||0)+1;toast(`Chifre de diabrete ${Math.min(8,G.items.chifre)}/8`)}
  if(m.z&&m.z.resp)resp.push({t:m.z.resp,z:m.z});
  ganharXp(m.d.xp);
  if(m.noite&&G.q.main==='noite'){G.q.noite++;if(G.q.noite>=6){setTimeout(()=>rodarCena('despertar',()=>{G.skills.giro=true;G.night=false;setMain('pos_noite');toast('Habilidade nova: Giro Radiante')}),900)}}
  if(m.boss){G.bossDead=true;bossBarOn=false;setTimeout(()=>rodarCena('chefeFim',()=>{setMain('fim');mostrarFimCapitulo()}),1400)}
  salvarDepois()}
function ganharXp(v){
  G.xp+=v;nums.push({x:isoX(hero.x,hero.y),y:isoY(hero.x,hero.y)-100*SC(),txt:'+'+v+' XP',t:0,col:CYAN,small:true});setTimeout(()=>play('xp'),120);
  while(G.xp>=need(G.lvl)){
    G.xp-=need(G.lvl);G.lvl++;G.pts+=3;hero.hp=ST.maxHp();hero.vict=1.5;banner={txt:'NÍVEL '+G.lvl,t:0};flash=.35;play('lvl');
    toast(`Nível ${G.lvl}! +3 pontos de atributo no menu`);
    if(G.lvl===3)setTimeout(()=>toast('Habilidade nova: Lança da Aurora'),1200);
    if(G.lvl===5)setTimeout(()=>toast('Habilidade nova: Despertar'),1200);
    fx.push({k:'ring',x:hero.x,y:hero.y,r0:16,r1:140,t:0,d:.6,col:GOLD});
    const sx=isoX(hero.x,hero.y),sy=isoY(hero.x,hero.y);
    for(let i=0;i<50;i++)parts.push(P(sx+rand(-24,24),sy-rand(0,50),rand(-70,70),rand(-340,-100),rand(.6,1.3),rand(3,6),i%3?GOLD:WHITE,-40))}
  if(G.q.main==='treinar'&&G.lvl>=4)setMain('ir_fenda')}
const need=l=>Math.floor(40*l**1.5);
function hurtHero(d,src){
  if(hero.inv>0)return;
  hero.hp-=d;hero.hurt=.3;shake(.22);play('hurt');if(!hero.clip)startClip('hurt');
  nums.push({x:isoX(hero.x,hero.y),y:isoY(hero.x,hero.y)-80*SC(),txt:'-'+d,t:0,col:RED});
  fx.push({k:'claw',x:hero.x,y:hero.y,t:0,d:.22});
  if(!hero.target&&!hero.path.length&&src&&!src.boss)hero.target=src;
  if(hero.hp<=0){hero.hp=0;hero.dead=1.9;hero.inv=99;hero.clip=null;hero.target=null;hero.path=[];play('boss')}}
function renascer(){const perda=Math.floor(G.gold*.1);G.gold-=perda;hero.dead=0;
  loadMap(G.map,G.map==='fenda'?M.start:getMap('vale').start);hero.hp=ST.maxHp();hero.inv=2;
  banner={txt:'A LUZ TE ERGUE',t:0,small:true};flash=.6;if(perda)toast(`Você perdeu ${perda} de ouro`)}
function usarPocao(){if(hero.dead>0)return;if(G.potions<=0){toast('Sem poções. A Mara vende na forja.');return}if(hero.hp>=ST.maxHp()){toast('A vida já está cheia');return}
  G.potions--;hero.pot=.9;const cura=Math.round(ST.maxHp()*.45);hero.hp=Math.min(ST.maxHp(),hero.hp+cura);play('potion');
  nums.push({x:isoX(hero.x,hero.y),y:isoY(hero.x,hero.y)-80*SC(),txt:'+'+cura,t:0,col:'#7dff9a'});
  const sx=isoX(hero.x,hero.y),sy=isoY(hero.x,hero.y);for(let i=0;i<24;i++)parts.push(P(sx+rand(-14,14),sy-rand(0,40),rand(-20,20),rand(-120,-40),rand(.5,1),rand(2,4),i%2?'#7dff9a':WHITE,-30))}
function nearest(r=99){let b=null,bd=r;for(const m of mobs)if(!m.dead&&m.spawn<=0&&!(m.boss&&!m.awake)){const d=dist(hero,m);if(d<bd){bd=d;b=m}}return b}

/* ---------- caminho ---------- */
const D8=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
function pathTo(sx,sy,tx,ty,near){
  const MW=M.w,MH=M.h,a=Math.floor(sx),b=Math.floor(sy),gx=Math.floor(tx),gy=Math.floor(ty);
  const goal=(x,y)=>near?Math.max(Math.abs(x-gx),Math.abs(y-gy))<=near:x===gx&&y===gy;
  if(goal(a,b))return [{x:near?sx:tx,y:near?sy:ty}];
  const prev=new Int32Array(MW*MH).fill(-1),s=b*MW+a,q=[s];prev[s]=s;let head=0;
  while(head<q.length){const c=q[head++],x=c%MW,y=(c/MW)|0;
    for(const [dx,dy] of D8){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const n=ny*MW+nx;if(prev[n]!==-1||solidCell(M,nx,ny))continue;
      if(dx&&dy&&(solidCell(M,x+dx,y)||solidCell(M,x,y+dy)))continue;prev[n]=c;
      if(goal(nx,ny)){const out=[];let k=n;while(k!==s){out.push({x:k%MW+.5,y:((k/MW)|0)+.5});k=prev[k]}out.reverse();if(!near)out[out.length-1]={x:tx,y:ty};return out}
      q.push(n)}}
  return []}
function moveSlide(e,dx,dy,r=.22){const nx=e.x+dx;if(!solid(nx+Math.sign(dx)*r,e.y))e.x=nx;const ny=e.y+dy;if(!solid(e.x,ny+Math.sign(dy)*r))e.y=ny}

/* ---------- magias ---------- */
function skill(i){if(hero.dead>0)return;
  audio();if(modo!=='jogo')return;
  if(!skillOn(i)){const s=SKILLS[i];toast(s.nivel?`${s.nome}: libera no nível ${s.nivel}`:`${s.nome}: ${s.como}`);return}
  if(cds[i]>0)return;cds[i]=CDB[i]*(1-ST.cdr());const h=hero;
  const t=h.target&&!h.target.dead?h.target:nearest(7);
  if(t&&i<2){const f=scrFace(t.x-h.x,t.y-h.y);if(f)h.face=f}
  h.path=[];h.goal=null;
  if(i===0){play('swing');
    startClip('spin',()=>{fx.push({k:'ring',x:h.x,y:h.y,r0:20,r1:150*Z,t:0,d:.38,col:GOLD,slash:true});play('ring');shake(.32);
      const sx=isoX(h.x,h.y),sy=isoY(h.x,h.y)-20*SC();
      for(let k=0;k<36;k++){const a=k/36*6.28;parts.push(P(sx+Math.cos(a)*30,sy+Math.sin(a)*15,Math.cos(a)*380,Math.sin(a)*190,rand(.3,.5),rand(3,5),k%2?GOLD:WHITE))}
      for(const m of mobs)if(!m.dead&&m.spawn<=0&&dist(h,m)<2.3+m.rad)hit(m,ST.atk()*.6+ST.mag()*.9,{kb:5})});
  }else if(i===1){play('charge');
    startClip('thrust',()=>{const tt=h.target&&!h.target.dead?h.target:nearest(8);
      let dx,dy;if(tt&&scrFace(tt.x-h.x,tt.y-h.y)!==-h.face){dx=tt.x-h.x;dy=tt.y-h.y}else{dx=h.face;dy=-h.face}
      const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;let len=0;while(len<8&&!solid(h.x+dx*(len+.3),h.y+dy*(len+.3)))len+=.25;
      fx.push({k:'beam',x0:h.x,y0:h.y,x1:h.x+dx*len,y1:h.y+dy*len,t:0,d:.45});play('beam');shake(.38);
      for(let k=0;k<36;k++){const q=rand(0,len);parts.push(P(isoX(h.x+dx*q,h.y+dy*q),isoY(h.x+dx*q,h.y+dy*q)-36*SC(),rand(-40,40),rand(-90,20),rand(.3,.7),rand(2,4),k%2?CYAN:WHITE,-30))}
      for(const m of mobs){if(m.dead||m.spawn>0)continue;const mx=m.x-h.x,my=m.y-h.y,al=mx*dx+my*dy,pp=Math.abs(-mx*dy+my*dx);
        if(al>0&&al<len+.5&&pp<.75+m.rad)hit(m,ST.mag()*1.9,{kb:6})}});
  }else{
    awaken=1.9;slow=.5;play('awaken');banner={txt:'DESPERTAR',t:0};
    const sx=isoX(h.x,h.y),sy=isoY(h.x,h.y);
    for(let n=0;n<40;n++){const a=rand(0,6.28);parts.push(P(sx+Math.cos(a)*80,sy-30+Math.sin(a)*40,-Math.cos(a)*150,-Math.sin(a)*80-60,rand(.4,.7),rand(3,6),n%2?GOLD:WHITE))}
    startClip('cast',()=>{flash=.7;shake(1);play('smash');
      fx.push({k:'ring',x:h.x,y:h.y,r0:20,r1:240*Z,t:0,d:.5,col:GOLD,slash:true});
      let k=0;for(const m of mobs)if(!m.dead&&dist(h,m)<6)fx.push({k:'pillar',m,t:-(.05+k++*.08),d:.55});
      for(let n=0;n<60;n++){const a=rand(0,6.28),v=rand(100,420);parts.push(P(sx,sy-20,Math.cos(a)*v,Math.sin(a)*v*.5-100,rand(.6,1.2),rand(3,7),n%2?GOLD:WHITE,-60))}})}}

/* ---------- missões ---------- */
function setMain(step){G.q.main=step;play('quest');toast(OBJETIVO[step]());salvar()}
function iniciarNoite(){G.night=true;G.q.noite=0;setMain('noite');for(let i=0;i<6;i++)spawnNight()}
function interagiveis(){const out=[];
  for(const n of M.npcs)out.push({x:n.x,y:n.y,tipo:'npc',n,label:'Falar'});
  if(M.rift)out.push({x:M.rift.x,y:M.rift.y,tipo:'fenda',label:'Entrar'});
  if(M.exit)out.push({x:M.exit.x,y:M.exit.y,tipo:'saida',label:'Sair'});
  if(M.id==='vale'&&!G.cristal)out.push({x:9.5,y:8.5,tipo:'cristal',label:'Tocar'});
  return out}
function maisPerto(){let b=null,bd=1.8;for(const o of interagiveis()){const d=dist(hero,o);if(d<bd){bd=d;b=o}}return b}
function interagir(o){
  hero.path=[];hero.goal=null;
  if(o.tipo==='npc'){const f=scrFace(o.x-hero.x,o.y-hero.y);if(f)hero.face=f;hero.back=(o.x+o.y)<(hero.x+hero.y)-.3;const r=falas(o.n.id);play('talk');
    if(Array.isArray(r))rodarPassos(r,null);else rodarCena(r.cena,r.depois)}
  else if(o.tipo==='fenda'){
    if(['falar_orin','noite','pos_noite','treinar'].includes(G.q.main)||G.lvl<4){rodarPassos([N('Uma força escura empurra você para trás. Você ainda não está pronto: chegue ao nível 4.')],null);return}
    play('portal');flash=.6;loadMap('fenda');if(G.q.main==='ir_fenda')setMain('fenda');banner={txt:'FENDA DO ABISMO',t:0,small:true};salvar()}
  else if(o.tipo==='saida'){play('portal');flash=.6;loadMap('vale',getMap('vale').fromRift);banner={txt:'VALE DA ALVORADA',t:0,small:true};salvar()}
  else if(o.tipo==='cristal'){rodarPassos([N('O Cristal da Aurora brilha baixinho. Fale com o Ancião Orin para começar a cerimônia.')],null)}}

/* ---------- salvar ---------- */
let nuvem=null,nuvemId=null;
function dadosSalvos(){return {...G,t:Date.now(),x:+hero.x.toFixed(2),y:+hero.y.toFixed(2)}}
function salvar(){if(modo==='titulo')return;const d=dadosSalvos();
  try{localStorage.setItem(SAVE_KEY,JSON.stringify(d))}catch(e){}
  if(nuvem&&nuvemId)nuvem.doc('data/users/'+nuvemId+'/save').set(d).catch(()=>{nuvem=null})}
function salvarDepois(){if(saveTimer<=0)saveTimer=2.5}
function lerLocal(){try{const s=localStorage.getItem(SAVE_KEY);return s?JSON.parse(s):null}catch(e){return null}}
async function conectarNuvem(){
  try{if(!window.claude||!window.claude.use)return null;
    const [db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);if(!db||!user)return null;
    const id=await user.id();if(!id)return null;nuvem=db;nuvemId=id;
    const snap=await Promise.race([db.doc('data/users/'+id+'/save').get(),new Promise(r=>setTimeout(()=>r(null),8000))]);
    return snap&&snap.exists?snap.data():null}catch(e){return null}}
function carregar(d){
  G={...novoEstado(d.name),...JSON.parse(JSON.stringify(d))};G.q.side=G.q.side||{mara:0,lia:0};G.items=G.items||{};G.flores=G.flores||[];
  setWeapon(G.weapon);for(const k in MAPS)delete MAPS[k];
  loadMap(G.map==='fenda'?'fenda':'vale',G.map==='fenda'?null:{x:d.x,y:d.y});
  if(G.map==='vale'&&solid(hero.x,hero.y)){hero.x=M.start.x;hero.y=M.start.y}
  hero.hp=ST.maxHp()}

/* ---------- atualização ---------- */
function update(dt){
  const h=hero,T=now();h.hurt=Math.max(0,h.hurt-dt);h.inv=Math.max(0,h.inv-dt);
  if(h.target&&h.target.dead)h.target=null;
  h.moving=false;h.run=false;
  if(h.clip){const c=h.clip;c.t+=dt;if(!c.fired&&c.c.hitAt!==undefined&&c.t>=c.c.hitAt){c.fired=true;c.onHit&&c.onHit()}if(c.t>=c.c.dur)h.clip=null}
  if(h.dead>0){h.dead-=dt;if(h.dead<=0)renascer()}
  h.pot=Math.max(0,(h.pot||0)-dt);h.vict=Math.max(0,(h.vict||0)-dt);
  const busy=(h.clip&&h.clip.name!=='hurt')||h.dead>0,sp0=ST.spd();
  const mv=moveInput();
  if(mv&&!busy){h.path=[];h.target=null;h.goal=null;
    const gx=mv.x+2*mv.y,gy=2*mv.y-mv.x,l=Math.hypot(gx,gy)||1,sp=sp0*mv.m*(mv.m>.85?1.45:1)*dt;h.run=mv.m>.85;moveSlide(h,gx/l*sp,gy/l*sp);h.moving=true;if(Math.abs(mv.x)>.1)h.face=mv.x>0?1:-1}
  else if(!busy){
    if(h.target){const t=h.target,d=dist(h,t),reach=1.05+t.rad;
      if(d<=reach){h.path=[];const f=scrFace(t.x-h.x,t.y-h.y);if(f)h.face=f;
        if(h.atk<=0&&!h.clip){h.atk=ST.atkCd();const tg=t,dir=h.combo++%2?-1:1;play('swing');
          startClip(dir>0?'slash':'slash2',()=>{fx.push({k:'arc',face:h.face,dir,t:0,d:.2});if(dist(h,tg)<=reach+.4)hit(tg,ST.atk())})}}
      else{h.repath-=dt;if(h.repath<=0||!h.path.length){h.repath=.3;h.path=pathTo(h.x,h.y,t.x,t.y,1);if(h.path.length)h.path[h.path.length-1]={x:t.x,y:t.y}}}}
    else if(h.goal){if(dist(h,h.goal)<1.5){const g=h.goal;h.goal=null;h.path=[];interagir(g)}
      else if(!h.path.length)h.path=pathTo(h.x,h.y,h.goal.x,h.goal.y,1)}
    if(h.path.length){const n=h.path[0],dx=n.x-h.x,dy=n.y-h.y,d=Math.hypot(dx,dy),run=h.path.length>4||(h.target&&dist(h,h.target)>3.5),sp=sp0*(run?1.45:1)*dt;h.run=run;
      if(d<=sp){if(!solid(n.x,n.y)){h.x=n.x;h.y=n.y}h.path.shift()}else{moveSlide(h,dx/d*sp,dy/d*sp);h.moving=true;const f=scrFace(dx,dy);if(f)h.face=f}
      if(h.target&&dist(h,h.target)<=1.05+h.target.rad)h.path=[]}
  }
  if(h.kx||h.ky){moveSlide(h,h.kx*dt,h.ky*dt);h.kx*=Math.pow(.01,dt);h.ky*=Math.pow(.01,dt)}
  h.atk-=dt;if(h.moving)h.walk+=dt*11*(sp0/3.2)*(h.run?1.25:1);
  if(!(h.dead>0))h.hp=Math.min(ST.maxHp(),h.hp+(1.5+G.attr.vit*.15)*dt);
  const tgt=h.clip?sampleClip(h.clip.c,h.clip.t):locoPose(h,T),rate=h.clip?1:Math.min(1,dt*14);
  for(const k in BASE)h.pose[k]+=(tgt[k]-h.pose[k])*rate;
  if(Math.random()<dt*(awaken>0?60:2+G.lvl)){const sx=isoX(h.x,h.y),sy=isoY(h.x,h.y);parts.push(P(sx+rand(-10,10),sy-rand(0,24),rand(-10,10),rand(-60,-30),rand(.6,1.2),rand(2,3.5),G.weapon?GOLD:CYAN,-20))}
  for(const p of pickups)if(!p.got&&dist(h,p)<.8){p.got=true;if(p.kind==='flor'){G.flores.push(p.idx);G.items.flor=(G.items.flor||0)+1;play('coin');toast(`Flor da Aurora ${Math.min(5,G.items.flor)}/5`);salvarDepois()}}
  pickups=pickups.filter(p=>!p.got);

  for(const m of mobs){
    if(m.dead){m.dying-=dt;continue}
    if(m.spawn>0){m.spawn-=dt;continue}
    m.flash=Math.max(0,m.flash-dt);m.sq=Math.max(0,m.sq-dt*6);m.smash=Math.max(0,m.smash-dt);m.bob+=dt*(m.brute?3:8);
    if(m.kx||m.ky){moveSlide(m,m.kx*dt,m.ky*dt);m.kx*=Math.pow(.01,dt);m.ky*=Math.pow(.01,dt)}
    const d=dist(m,h),reach=m.d.reach;
    if(m.boss){if(!m.awake){if(!G.q.bossIntro&&d<7.5){G.q.bossIntro=true;setMain('chefe');hero.target=null;rodarCena('chefeIntro',()=>{m.awake=true;bossBarOn=true;play('boss');shake(.5)})}else if(G.q.bossIntro&&d<9){m.awake=true;bossBarOn=true}continue}
      const rate=m.raiva?1.5:1;m.slamT-=dt*rate;m.sumT-=dt*rate;
      if(m.slamT<=0){m.slamT=3.4;m.wind=.9;play('warn');for(let k=0;k<(m.raiva?3:1);k++){const ox=k?rand(-2.2,2.2):0,oy=k?rand(-2.2,2.2):0;warns.push({x:h.x+ox,y:h.y+oy,r:1.6,t:0,d:1,dmg:m.dmg+8})}}
      if(m.sumT<=0){m.sumT=13;play('portal');for(let k=0;k<(m.raiva?3:2);k++){const a=rand(0,6.28),x=m.x+Math.cos(a)*2,y=m.y+Math.sin(a)*2;if(!solid(x,y))spawnMob('sombra',x,y,null)}}}
    if(m.wind<=0){const f=scrFace(h.x-m.x,h.y-m.y);if(f)m.face=f}
    if(m.wind>0){m.wind-=dt;if(m.wind<=0){m.smash=.25;if(m.brute){play('smash');shake(m.boss?.3:.15)}if(!m.boss&&d<reach+.5)hurtHero(m.dmg+Math.floor(G.lvl/2),m);if(m.boss&&d<reach+.6)hurtHero(m.dmg,m)}}
    else if((d<6.5||m.boss)&&d>reach){const dx=h.x-m.x,dy=h.y-m.y;moveSlide(m,dx/d*m.spd*(m.raiva?1.4:1)*dt,dy/d*m.spd*(m.raiva?1.4:1)*dt,m.rad*.6)}
    else if(d<=reach){m.cd-=dt;if(m.cd<=0){m.cd=m.d.cd;m.wind=m.d.wind}}
    else if(m.z){m.wander-=dt;if(m.wander<=0){m.wander=rand(1.5,3.5);m.wx=clamp(m.x+rand(-2,2),m.z.x0,m.z.x1+1);m.wy=clamp(m.y+rand(-2,2),m.z.y0,m.z.y1+1)}
      const dx=m.wx-m.x,dy=m.wy-m.y,l=Math.hypot(dx,dy);if(l>.1){moveSlide(m,dx/l*m.spd*.4*dt,dy/l*m.spd*.4*dt);const f=scrFace(dx,dy);if(f)m.face=f}}
  }
  mobs=mobs.filter(m=>!(m.dead&&m.dying<=0));
  const live=mobs.filter(m=>!m.dead);
  for(let i=0;i<live.length;i++){const a=live[i];
    {const dx=a.x-h.x,dy=a.y-h.y,d=Math.hypot(dx,dy)||1,mn=a.rad+.35;if(d<mn){moveSlide(a,dx/d*(mn-d),dy/d*(mn-d))}}
    for(let j=i+1;j<live.length;j++){const b=live[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,mn=a.rad+b.rad;
      if(d<mn){const p=(mn-d)/2/d;if(!a.boss)moveSlide(a,-dx*p,-dy*p);if(!b.boss)moveSlide(b,dx*p,dy*p)}}}
  for(const r of resp)r.t-=dt;
  for(const r of resp.filter(r=>r.t<=0)){spawnIn(r.z,true);resp.splice(resp.indexOf(r),1)}
  for(const w of warns){w.t+=dt;if(!w.done&&w.t>=w.d){w.done=true;fx.push({k:'ring',x:w.x,y:w.y,r0:10,r1:w.r*TW*.7,t:0,d:.4,col:'#ff5cf0',slash:true});shake(.4);play('smash');
    const sx=isoX(w.x,w.y),sy=isoY(w.x,w.y);for(let k=0;k<24;k++){const a=rand(0,6.28);parts.push(P(sx,sy,Math.cos(a)*rand(80,260),Math.sin(a)*rand(40,130)-60,rand(.4,.8),rand(3,6),k%2?'#ff5cf0':VIO,300,k%3===0))}
    if(dist(hero,w)<w.r)hurtHero(w.dmg,null)}}
  warns=warns.filter(w=>w.t<w.d+.2);
  for(let i=0;i<3;i++)cds[i]=Math.max(0,cds[i]-dt);
  for(const f of fx){f.t+=dt;if(f.k==='pillar'&&!f.done&&f.t>=0){f.done=true;flash=Math.max(flash,.2);
    if(!f.m.dead){hit(f.m,ST.mag()*2.8,{crit:.5,kb:3});fx.push({k:'ring',x:f.m.x,y:f.m.y,r0:10,r1:80*Z,t:0,d:.4,col:GOLD})}}}
  fx=fx.filter(f=>f.t<f.d);
  stepParts(dt);
  if(saveTimer>0){saveTimer-=dt;if(saveTimer<=0)salvar()}
  autoT-=dt;if(autoT<=0){autoT=20;salvar()}
}
function stepParts(dt){for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;p.vx*=1-3*dt;p.life-=dt}
  parts=parts.filter(p=>p.life>0);if(parts.length>700)parts.splice(0,parts.length-700);
  for(const n of nums)n.t+=dt;nums=nums.filter(n=>n.t<.9)}
