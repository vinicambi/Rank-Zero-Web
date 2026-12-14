'use strict';
/* ===== Estado ===== */
let S=null,ST={},map=null,pl=null;
const maps={};
let projs=[],parts=[],fx=[],texts=[],tele=[],timers=[];
let time=0,shake=0,hitstop=0,camX=0,camY=0,running=false,fadeA=0,fadeDir=0,fadeCb=null,interact=null,gather=null,fieldRet=null;
const DV={down:[0,1],up:[0,-1],right:[1,0],left:[-1,0]};
const SAVE_KEY='cacadores_fenda_v1';
const EVENT_ON=true;

function newSave(name,cls,look){
 const s={v:1,name,cls,look,lvl:1,xp:0,gold:30,hp:null,mp:null,uid:0,
  inv:[],eq:{weapon:null,armor:null,acc:null},mats:{erva:0,minerio:0,pelagem:0,essencia:0,fragmento:0,pocao:5},gems:{rubi:0,esmeralda:0,safira:0,topazio:0},
  q:{main:{i:0,prog:0,state:'active'},side:{},daily:{key:'',list:[]},weekly:{key:'',list:[]},event:{prog:0,claimed:0}},
  st:{k:{},kills:0,portals:0,erva:0,minerio:0,gems:0,refMax:0,dailies:0,goldTotal:0},
  ach:{},pass:{xp:0,elite:0,cf:[],ce:[]},cos:{owned:[],cape:'',aura:'',title:''},map:'city',pos:null,t:Date.now()};
 return s;
}
function starterGear(){
 const w=genItem(1,0,'weapon',true),a=genItem(1,0,'armor',true);S.eq.weapon=w;S.eq.armor=a;
}
/* ===== Itens e atributos ===== */
function genItem(lvl,minRar=0,slot,plain){
 slot=slot||pick(['weapon','weapon','armor','armor','acc']);
 const r=Math.random()-(ST.drop||0)*.5;let rar=plain?0:r<.03?3:r<.12?2:r<.36?1:0;rar=Math.max(rar,minRar);
 const mult=[1,1.3,1.65,2.1][rar],tier=clamp(Math.floor(lvl/4),0,2);
 const it={uid:++S.uid,slot,rar,lvl,ref:0,sock:rar,gems:[],base:{}};
 if(slot==='weapon'){it.name=WNAMES[S.cls][tier];it.base.atk=Math.round((4+lvl*1.6)*mult)}
 else if(slot==='armor'){it.name=ANAMES[tier];it.base.def=Math.round((2+lvl*.9)*mult);it.base.hp=Math.round((8+lvl*4)*mult)}
 else{it.name=CNAMES[tier];it.base.crit=+((.01+.003*lvl)*mult).toFixed(3);it.base.hp=Math.round((4+lvl*2)*mult)}
 return it;
}
function itemStats(it){const o={},f=1+.08*it.ref;for(const k in it.base)o[k]=k==='crit'?it.base[k]*f:Math.round(it.base[k]*f);for(const g of it.gems){const s=GEMS[g].st;for(const k in s)o[k]=(o[k]||0)+s[k]}return o}
function itemPrice(it){return Math.round((6+it.lvl*3)*(1+it.rar*1.6)*(1+it.ref*.2))}
function itemPower(it){const s=itemStats(it);return Math.round((s.atk||0)*3+(s.def||0)*2.5+(s.hp||0)*.3+(s.mp||0)*.3+(s.crit||0)*300)}
function rankOf(l){return l>=25?5:l>=20?4:l>=15?3:l>=10?2:l>=5?1:0}
function xpNeed(l){return Math.round(60*Math.pow(l,1.6))}
function achBonus(){const o={};for(const a of ACH)if(S.ach[a.id])for(const k in a.rw)o[k]=(o[k]||0)+a.rw[k];return o}
function recalc(){
 const C=CLASSES[S.cls],l=S.lvl-1;
 const o={mhp:C.base.hp+C.grow.hp*l,mmp:C.base.mp+C.grow.mp*l,atk:C.base.atk+C.grow.atk*l,def:C.base.def+C.grow.def*l,crit:C.base.crit,spd:C.base.spd,dmg:0,xp:0,drop:0};
 const add=s=>{for(const k in s){if(k==='hp')o.mhp+=s[k];else if(k==='mp')o.mmp+=s[k];else o[k]=(o[k]||0)+s[k]}};
 for(const s of['weapon','armor','acc'])if(S.eq[s])add(itemStats(S.eq[s]));
 add(achBonus());
 o.mhp=Math.round(o.mhp);o.mmp=Math.round(o.mmp);o.atk=Math.round(o.atk);o.def=Math.round(o.def);
 ST=o;if(pl){pl.hp=Math.min(pl.hp,ST.mhp);pl.mp=Math.min(pl.mp,ST.mmp);pl.L=playerLook();pl.wglow=(S.eq.weapon?.ref||0)>=7}
}
function playerLook(){
 const C=CLASSES[S.cls],r=rankOf(S.lvl),cape=S.cos.cape?COSM[S.cos.cape].v:C.look.cape,aff=S.cos.aura?COSM[S.cos.aura].v:C.aff;
 return Object.assign({},C.look,{skin:S.look.skin,hair:S.look.hair,hairC:S.look.hairC,cape,aff,marks:r>=3,glow:r>=4});
}
function plAff(){return pl?.L?.aff||'#7fe8ff'}

/* ===== Salvamento ===== */
let saveTimer=0,dbRef=null,uidRef=null;
function saveSoon(){clearTimeout(saveTimer);saveTimer=setTimeout(doSave,1500)}
function snapshotSave(){if(!S)return null;if(pl){S.hp=Math.round(pl.hp);S.mp=Math.round(pl.mp);if(map&&map.id!=='dungeon'){S.map=map.id;S.pos={x:Math.round(pl.x),y:Math.round(pl.y)}}}S.t=Date.now();return S}
let dbBusy=false,dbAgain=false;
async function doSave(){
 const s=snapshotSave();if(!s)return;
 try{localStorage.setItem(SAVE_KEY,JSON.stringify(s))}catch(e){}
 if(dbRef&&uidRef){if(dbBusy){dbAgain=true;return}dbBusy=true;
  try{await dbRef.doc('data/users/'+uidRef+'/save').set({json:JSON.stringify(s),t:s.t})}catch(e){}
  dbBusy=false;if(dbAgain){dbAgain=false;doSave()}}
}
function loadLocal(){try{const j=localStorage.getItem(SAVE_KEY);return j?JSON.parse(j):null}catch(e){return null}}
async function initCloud(onFound){
 try{
  if(!window.claude?.use)return;
  const u=await window.claude.use('user'),db=await window.claude.use('db');if(!u||!db)return;
  uidRef=await u.id();dbRef=db;if(!uidRef)return;
  const to=new Promise(r=>setTimeout(()=>r(null),10000));
  const snap=await Promise.race([db.doc('data/users/'+uidRef+'/save').get(),to]);
  if(snap&&snap.exists){const d=snap.data();if(d&&d.json){const s=JSON.parse(d.json);onFound(s)}}
 }catch(e){}
}
function migrate(s){
 const base=newSave(s.name,s.cls,s.look);
 for(const k in base)if(s[k]===undefined)s[k]=base[k];
 for(const k in base.mats)if(s.mats[k]===undefined)s.mats[k]=0;
 for(const k in base.st)if(s.st[k]===undefined)s.st[k]=base.st[k];
 for(const k in base.q)if(!s.q[k])s.q[k]=base.q[k];
 return s;
}

/* ===== Mapas ===== */
function getMap(id){if(!maps[id]){maps[id]=id==='city'?genCity():genField();if(id==='field')prefillField(maps[id]);spawnBots(maps[id])}return maps[id]}
function gotoMap(id,x,y,dmap){
 fadeTo(()=>{
  map=id==='dungeon'?dmap:getMap(id);
  pl.x=x??map.spawn.x;pl.y=y??map.spawn.y;pl.act=null;pl.dash=null;gather=null;
  projs=[];parts=[];fx=[];texts=[];tele=[];timers=[];
  camX=pl.x-VW/2;camY=pl.y-VH/2;
  if(id!=='dungeon'){S.map=id;S.pos={x:pl.x,y:pl.y}}
  areaBanner(map.name);uiMapName();saveSoon();
  if(id==='field'&&!map.portals.length)map.portalT=Math.min(map.portalT??6,6);
 });
}
function fadeTo(cb){fadeDir=1;fadeCb=cb}
function prefillField(m){for(const s of m.spawners){s.alive=0;if(s.k!=='javali')for(let i=0;i<s.max;i++)spawnFrom(m,s)}m.portalT=6}
function spawnFrom(m,s){const p=findFree(m,s.x-s.r,s.y-s.r,s.x+s.r,s.y+s.r,8);if(!p)return;const mo=makeMon(s.k,p.x,p.y,0);mo.spn=s;mo.hx=s.x;mo.hy=s.y;s.alive++;m.mons.push(mo)}
function makeMon(k,x,y,sc){
 const M=MONS[k],hpM=1+sc*.9,atkM=1+sc*.55;
 return{kind:'m',k,x,y,hx:x,hy:y,lvl:M.lvl+sc*3,hp:Math.round(M.hp*hpM),mhp:Math.round(M.hp*hpM),atk:M.atk*atkM,def:M.def*(1+sc*.4),sp:M.sp,r:M.r,reach:M.reach,aggro:M.aggro,
  dir:-1,f:0,ft:Math.random()*.3,flash:0,kx:0,ky:0,st:'idle',t:0,atkCd:1,spCd:3,slowT:0,stunT:0,poT:0,poD:0,poTick:0,spawnT:.4,boss:M.boss,sc,wt:0,wx:x,wy:y,summ:0,pat:0}
}
function spawnBots(m){
 if(m.id==='dungeon')return;const n=m.id==='city'?5:3;
 for(let i=0;i<n;i++){const cls=pick(Object.keys(CLASSES)),C=CLASSES[cls],lvl=irnd(3,24),r=rankOf(lvl);
  const p=findFree(m,m.id==='city'?200:80,m.id==='city'?200:120,m.id==='city'?580:900,m.id==='city'?460:860,6)||m.spawn;
  const L=Object.assign({},C.look,{skin:pick(SKINS),hair:pick(HAIRS).v,hairC:pick(HAIRC)[0],aff:C.aff,marks:r>=3,glow:r>=4});
  if(Math.random()<.4)L.cape=pick(['#9b2335','#2f4fa3','#24202c','#d8d2c4']);
  m.bots.push({kind:'b',name:pick(BOT_NAMES),cls,lvl,rank:r,L,x:p.x,y:p.y,dir:'down',anim:'idle',f:0,ft:0,r:5,wt:rnd(0,3),wx:p.x,wy:p.y,atkCd:0,act:0})}
}

/* ===== Jogador ===== */
function makePlayer(){
 pl={kind:'p',x:0,y:0,dir:'down',anim:'idle',f:0,ft:0,act:null,cd:{},dash:null,dashCd:0,inv:0,hurtT:0,flash:0,hp:1,mp:1,calm:9,potCd:0,r:5,dead:0,L:null,regT:0};
 recalc();pl.hp=S.hp??ST.mhp;pl.mp=S.mp??ST.mmp;if(pl.hp<=0)pl.hp=ST.mhp;
}
function faceTo(e,dx,dy){if(Math.abs(dx)+Math.abs(dy)<.01)return;e.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up')}
function moveEnt(e,dx,dy){
 const steps=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/4)||1,sx=dx/steps,sy=dy/steps;let moved=false;
 for(let i=0;i<steps;i++){if(!hitSolid(map,e.x+sx,e.y,e.r)){e.x+=sx;moved=true}if(!hitSolid(map,e.x,e.y+sy,e.r)){e.y+=sy;moved=true}}
 return moved;
}
function liveMons(){return map.mons.filter(m=>!m.dead&&m.spawnT<=0)}
function nearestMon(x,y,maxd){let b=null,bd=maxd;for(const m of liveMons()){const d=Math.hypot(m.x-x,m.y-y);if(d<bd){bd=d;b=m}}return b}
function aim(range){
 const t=nearestMon(pl.x,pl.y,range);
 if(t){const dx=t.x-pl.x,dy=(t.y-4)-(pl.y-4),d=Math.hypot(dx,dy)||1;faceTo(pl,dx,dy);return[dx/d,dy/d,t]}
 return[...DV[pl.dir],null];
}
function pact(dur,hitAt,fn,o){pl.act=Object.assign({t:dur,dur,hitAt,fn,done:0},o||{})}
function useSkill(i){
 if(!pl||pl.dead||pl.dash||!S||uiBlocking())return;
 const id=CLASSES[S.cls].skills[i],SK=SKILLS[id];
 if(pl.act&&!(pl.act.basic&&pl.act.t<.06))return;
 if(S.lvl<SK.lvl){toast(`${SK.n}: libera no nível ${SK.lvl}`);return}
 if((pl.cd[id]||0)>0)return;
 if(pl.mp<SK.mp){addText(pl.x,pl.y-40,'Sem mana','#7fb6ff');return}
 if(gather)gather=null;
 if(SKFN[id]()===false)return;
 pl.mp-=SK.mp;pl.cd[id]=SK.cd;
}
function slash(x,y,ux,uy,r,col,wide){fx.push({t:'slash',x,y,ang:Math.atan2(uy,ux),r,c:col||plAff(),life:.2,max:.2,wide})}
function meleeArc(cx,cy,ux,uy,reach,dot,fn){for(const m of liveMons()){const dx=m.x-cx,dy=(m.y-6)-cy,d=Math.hypot(dx,dy);if(d<reach+m.r&&(d<8||(dx*ux+dy*uy)/d>dot))fn(m)}}
function circleHit(x,y,R,fn){for(const m of liveMons())if(Math.hypot(m.x-x,m.y-6-y)<R+m.r)fn(m)}
function shoot(kind,ux,uy,mult,o){projs.push(Object.assign({kind,x:pl.x+ux*6,y:pl.y-12+uy*4,vx:ux*(kind==='orb'?190:kind==='dagger'?230:260),vy:uy*(kind==='orb'?190:kind==='dagger'?230:260),life:.8,mult,hit:new Set(),from:'p'},o||{}))}
function after(t,fn){timers.push({t,fn})}
function rot(ux,uy,a){const c=Math.cos(a),s=Math.sin(a);return[ux*c-uy*s,ux*s+uy*c]}
function aheadPoint(range,dist){const[ux,uy,t]=aim(range);return t?[t.x,t.y-4]:[pl.x+ux*dist,pl.y-4+uy*dist]}
function blink(ux,uy,len){let lx=pl.x,ly=pl.y;for(let s=4;s<=len;s+=4){const nx=pl.x+ux*s,ny=pl.y+uy*s;if(hitSolid(map,nx,ny,pl.r))break;lx=nx;ly=ny}
 burst(pl.x,pl.y-12,plAff(),16,50,.5);pl.x=lx;pl.y=ly;burst(pl.x,pl.y-12,plAff(),16,50,.5);pl.inv=Math.max(pl.inv,.2)}
const SKFN={
 corte(){const[ux,uy]=aim(46);pact(.3,.2,()=>{slash(pl.x+ux*8,pl.y-10+uy*6,ux,uy,13);meleeArc(pl.x+ux*4,pl.y-10+uy*4,ux,uy,24,.05,m=>hitMon(m,1,{kb:[ux,uy]}))},{basic:1})},
 investida(){const[ux,uy]=aim(110);pact(.22,.21,()=>{});pl.dash={t:.18,vx:ux*320,vy:uy*320,hit:new Set(),mult:1.6};pl.inv=Math.max(pl.inv,.25);fx.push({t:'trail',life:.25,max:.25})},
 giro(){pact(.36,.18,()=>{circleHit(pl.x,pl.y-8,40,m=>{const d=Math.hypot(m.x-pl.x,m.y-pl.y)||1;hitMon(m,2.2,{kb:[(m.x-pl.x)/d,(m.y-pl.y)/d]})});fx.push({t:'ring',x:pl.x,y:pl.y-4,r:40,c:plAff(),life:.35,max:.35});addShake(2)})},
 sismico(){const[ux,uy]=aim(80);pact(.46,.26,()=>{const hit=new Set();for(let i=1;i<=5;i++)after(i*.05,()=>{const x=pl.x+ux*i*17,y=pl.y-4+uy*i*17;fx.push({t:'quake',x,y,life:.4,max:.4,c:plAff()});burst(x,y,'#c9b994',6,40,.4,0);
   circleHit(x,y,18,m=>{if(hit.has(m))return;hit.add(m);hitMon(m,3.5,{stun:1.2,kb:[ux,uy]})})});addShake(4)})},
 flecha(){const[ux,uy]=aim(190);pact(.28,.16,()=>shoot('arrow',ux,uy,1),{basic:1})},
 triplo(){const[ux,uy]=aim(190);pact(.3,.16,()=>{for(const a of[-.22,0,.22]){const[vx,vy]=rot(ux,uy,a);shoot('arrow',vx,vy,.9)}})},
 salto(){const[ux,uy]=aim(160);pl.dash={t:.2,vx:-ux*250,vy:-uy*250};pl.inv=Math.max(pl.inv,.45);burst(pl.x,pl.y-6,'#c9b994',8,40,.4,0)},
 chuva(){const[tx,ty]=aheadPoint(170,70);pact(.35,.2,()=>{fx.push({t:'mark',x:tx,y:ty,r:40,c:plAff(),life:1.6,max:1.6});
  for(let i=0;i<6;i++)after(.15+i*.24,()=>{for(let k=0;k<5;k++)fx.push({t:'arrowfall',x:tx+rnd(-34,34),y:ty+rnd(-16,16),life:.18,max:.18});circleHit(tx,ty,40,m=>hitMon(m,.7,{quiet:1}))})})},
 orbe(){const[ux,uy]=aim(180);pact(.3,.15,()=>shoot('orb',ux,uy,1.1,{aoe:14}),{basic:1})},
 nova(){pact(.34,.14,()=>{circleHit(pl.x,pl.y-8,46,m=>hitMon(m,1.5,{slow:2.5}));fx.push({t:'ring',x:pl.x,y:pl.y-4,r:46,c:'#bff4ff',life:.45,max:.45});burst(pl.x,pl.y-8,'#dff8ff',30,90,.6);addShake(2)})},
 lampejo(){let[ux,uy]=DV[pl.dir];const mv=moveVec();if(mv[0]||mv[1]){const d=Math.hypot(...mv);ux=mv[0]/d;uy=mv[1]/d}blink(ux,uy,64)},
 meteoro(){const[tx,ty]=aheadPoint(170,70);pact(.42,.2,()=>{fx.push({t:'meteor',x:tx,y:ty,life:.7,max:.7});fx.push({t:'mark',x:tx,y:ty,r:46,c:'#ff8a4a',life:.7,max:.7});
  after(.7,()=>{circleHit(tx,ty,48,m=>hitMon(m,4.2,{quiet:1}));fx.push({t:'ring',x:tx,y:ty,r:48,c:'#ff8a4a',life:.4,max:.4});burst(tx,ty,'#ff8a4a',40,110,.8);burst(tx,ty,'#ffe08a',20,70,.6);addShake(5);hitstop=.06})})},
 punhal(){const[ux,uy]=aim(40);pact(.2,.1,()=>{slash(pl.x+ux*7,pl.y-10+uy*5,ux,uy,9);meleeArc(pl.x+ux*4,pl.y-10+uy*4,ux,uy,19,0,m=>hitMon(m,.8))},{basic:1})},
 sombrio(){const t=nearestMon(pl.x,pl.y,120);if(!t){addText(pl.x,pl.y-40,'Sem alvo','#ff9ab0');return false}
  const dx=t.x-pl.x,dy=t.y-pl.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,nx=t.x+ux*(t.r+9),ny=t.y+uy*(t.r+9);
  burst(pl.x,pl.y-12,'#3a1a3a',18,50,.5,0);if(!hitSolid(map,nx,ny,pl.r)){pl.x=nx;pl.y=ny}burst(pl.x,pl.y-12,plAff(),14,50,.5);faceTo(pl,-ux,-uy);
  pact(.22,.12,()=>{slash(t.x,t.y-8,-ux,-uy,11);hitMon(t,1.8)});pl.inv=Math.max(pl.inv,.25)},
 veneno(){const[ux,uy]=aim(170);pact(.24,.12,()=>shoot('dagger',ux,uy,.6,{poison:1}))},
 danca(){pl.inv=Math.max(pl.inv,1);pact(.95,.9,()=>{});for(let i=0;i<6;i++)after(.05+i*.15,()=>{const a=rnd(0,6.28);slash(pl.x+Math.cos(a)*10,pl.y-10+Math.sin(a)*8,Math.cos(a),Math.sin(a),12);circleHit(pl.x,pl.y-8,34,m=>hitMon(m,.7,{quiet:i<5}))})}
};
function dodge(){
 if(!pl||pl.dead||pl.dash||pl.dashCd>0||uiBlocking())return;
 let[ux,uy]=DV[pl.dir];const mv=moveVec();if(mv[0]||mv[1]){const d=Math.hypot(...mv);ux=mv[0]/d;uy=mv[1]/d}
 pl.dash={t:.16,vx:ux*280,vy:uy*280};pl.dashCd=1.2;pl.inv=Math.max(pl.inv,.3);pl.act=null;burst(pl.x,pl.y-4,'#c9b994',6,30,.3,0);
}
function potion(){
 if(!pl||pl.dead||uiBlocking())return;
 if(S.mats.pocao<=0){toast('Sem poções. Compre com o Mercador Teo.');return}
 if(pl.potCd>0||pl.hp>=ST.mhp)return;
 S.mats.pocao--;pl.potCd=6;const h=Math.round(ST.mhp*.35);pl.hp=Math.min(ST.mhp,pl.hp+h);addText(pl.x,pl.y-40,'+'+h,'#7dff9a');burst(pl.x,pl.y-12,'#7dff9a',18,40,.7);uiHUD();saveSoon();
}

/* ===== Dano ===== */
function bestBonus(k){const n=S.st.k[k]||0;return n>=100?.1:n>=25?.05:0}
function hitMon(m,mult,o={}){
 if(m.dead)return;
 let d=ST.atk*mult*rnd(.9,1.1)*(1+ST.dmg+bestBonus(m.k));d=Math.max(1,d-m.def*.5);
 const crit=Math.random()<ST.crit;if(crit)d*=1.7;d=Math.round(d);
 m.hp-=d;m.flash=.1;m.tag=1;
 if(o.kb&&!m.boss&&m.st!=='charge'){m.kx=o.kb[0]*130;m.ky=o.kb[1]*130}
 if(o.slow)m.slowT=o.slow;if(o.stun)m.stunT=m.boss?.25:o.stun;if(o.poison){m.poT=4;m.poD=ST.atk*.45}
 addText(m.x,m.y-MSPR[m.k].ay+4,String(d),crit?'#ffe07a':'#ffffff',crit);
 burst(m.x,m.y-8,plAff(),5,60,.35);
 if(!o.quiet){hitstop=Math.max(hitstop,crit?.06:.03);addShake(crit?2.5:1.2)}
 if(m.st==='idle'||m.st==='return')m.st='chase';
 if(m.hp<=0)killMon(m);
}
function botHit(m,d){if(m.dead)return;m.hp-=d;m.flash=.08;addText(m.x,m.y-MSPR[m.k].ay+4,String(d),'#b9c6bd',false);if(m.hp<=0)killMon(m)}
function killMon(m){
 m.dead=1;m.deadT=0;const M=MONS[m.k];
 burst(m.x,m.y-8,M.cat==='fenda'?'#2a1533':'#3a3a3a',16,50,.8,0,-20);burst(m.x,m.y-8,M.cat==='fenda'?'#ff3b7a':'#ffffff',8,60,.5);
 if(m.spn)m.spn.alive--;
 if(m.tag){
  let xp=M.xp*(1+m.sc*.8);const diff=S.lvl-m.lvl;if(diff>4)xp*=Math.max(.2,1-(diff-4)*.2);gainXP(Math.round(xp));
  dropLoot(m);
  const first=!S.st.k[m.k];S.st.k[m.k]=(S.st.k[m.k]||0)+1;S.st.kills++;
  if(first)toast(`Bestiário: ${M.n} descoberto`,'#7fe8ff');
  if(S.st.k[m.k]===25||S.st.k[m.k]===100)toast(`Bestiário: ${M.n} nível ${S.st.k[m.k]===25?2:3} · +${S.st.k[m.k]===25?5:10}% de dano contra ele`,'#7fe8ff');
  questEvent('kill',m.k,M.cat);checkAch();
 }
 if(m.k==='guardiao'&&map.id==='dungeon')onBossDead(m);
 saveSoon();
}
function hurtPlayer(raw,src){
 if(!pl||pl.inv>0||pl.dead)return;
 const d=Math.max(1,Math.round(raw*rnd(.9,1.1)*60/(60+ST.def)));
 pl.hp-=d;pl.hurtT=.2;pl.flash=.1;pl.calm=0;addShake(2.2);addText(pl.x,pl.y-38,String(d),'#ff6b6b',false);
 if(gather)gather=null;
 if(pl.hp<=0){pl.hp=0;pl.dead=2.4;pl.act=null;pl.dash=null;burst(pl.x,pl.y-12,plAff(),40,70,1);banner('Você caiu','A Bênção te leva de volta ao Cristal de Aurelia')}
}

/* ===== Loot ===== */
function dropLoot(m){
 const M=MONS[m.k],gm=1+m.sc*.5;
 spawnDrop(m.x,m.y,{kind:'gold',n:Math.round(irnd(M.gold[0],M.gold[1])*gm)});
 for(const[k,ch]of M.drops){
  let c=ch*(1+ST.drop);const n=Math.floor(c)+(Math.random()<c%1?1:0);
  for(let i=0;i<n;i++){if(k==='item')spawnDrop(m.x,m.y,{kind:'item',item:genItem(Math.max(1,m.lvl),m.boss?1:0)});else spawnDrop(m.x,m.y,{kind:'mat',mat:k,n:1})}
 }
}
function spawnDrop(x,y,o){const a=rnd(0,6.28),s=rnd(20,55);map.drops.push(Object.assign({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.6,z:0,vz:-70,t:0},o))}
function pickup(dp){
 if(dp.kind==='gold'){S.gold+=dp.n;S.st.goldTotal+=dp.n;addText(pl.x,pl.y-30,`+${dp.n} ouro`,'#ffd24a',false)}
 else if(dp.kind==='mat'){S.mats[dp.mat]=(S.mats[dp.mat]||0)+dp.n;addText(pl.x,pl.y-30,`+${dp.n} ${MATS[dp.mat].n}`,MATS[dp.mat].c,false)}
 else{if(S.inv.length>=40){addText(pl.x,pl.y-30,'Inventário cheio','#ff6b6b');return false}S.inv.push(dp.item);toast(`${RAR[dp.item.rar].n}: ${dp.item.name}`,RAR[dp.item.rar].c);
  if(dp.item.rar>=2)burst(pl.x,pl.y-14,RAR[dp.item.rar].c,30,60,.8)}
 checkAch();uiHUD();saveSoon();return true;
}

/* ===== Progressão ===== */
function gainXP(n){
 n=Math.round(n*(1+ST.xp));S.xp+=n;addText(pl.x,pl.y-46,`+${n} XP`,'#a9f2ff',false);
 let up=false;while(S.xp>=xpNeed(S.lvl)){S.xp-=xpNeed(S.lvl);S.lvl++;up=true}
 if(up){const oldR=pl.L?rankOf(S.lvl-1):0;recalc();pl.hp=ST.mhp;pl.mp=ST.mmp;fx.push({t:'pillar',x:pl.x,y:pl.y,c:plAff(),life:1.3,max:1.3});burst(pl.x,pl.y-14,plAff(),50,110,1);addShake(3);
  const r=rankOf(S.lvl);banner(`Nível ${S.lvl}!`,r>rankOf(S.lvl-1)?`Promovido a Rank ${RANKS[r]}: a Bênção ficou mais forte`:'Atributos aumentados');
  const nl=CLASSES[S.cls].skills.find(id=>SKILLS[id].lvl===S.lvl);if(nl)toast(`Nova habilidade: ${SKILLS[nl].n}`,'#ffe07a');
  checkLevelQuest();checkAch()}
 uiHUD();
}
function addPass(n){const before=Math.min(PASS_LV,Math.floor(S.pass.xp/PASS_XP));S.pass.xp+=n;const after=Math.min(PASS_LV,Math.floor(S.pass.xp/PASS_XP));if(after>before)toast(`Passe da Temporada: nível ${after}`,'#ffb347')}
function grantCos(id){if(!S.cos.owned.includes(id)){S.cos.owned.push(id);toast(`Visual desbloqueado: ${COSM[id].n}`,'#ffb347')}}
function giveReward(rw){
 const parts=[];
 if(rw.xp){gainXP(rw.xp)}
 if(rw.gold){S.gold+=rw.gold;S.st.goldTotal+=rw.gold;parts.push(`${rw.gold} ouro`)}
 if(rw.mat){S.mats[rw.mat[0]]+=rw.mat[1];parts.push(`${rw.mat[1]} ${MATS[rw.mat[0]].n}`)}
 if(rw.item!==undefined){const it=genItem(Math.max(2,S.lvl),rw.item);S.inv.push(it);parts.push(it.name)}
 if(rw.gem){const g=pick(Object.keys(GEMS));S.gems[g]++;parts.push(GEMS[g].n)}
 if(rw.cos)grantCos(rw.cos);
 if(rw.pass){addPass(rw.pass);parts.push(`${rw.pass} XP de passe`)}
 if(parts.length)toast('Recompensa: '+parts.join(', '),'#ffd24a');
 checkAch();recalc();uiHUD();saveSoon();
}
function passReward(r){
 if(r.gold){S.gold+=r.gold;S.st.goldTotal+=r.gold;toast(`+${r.gold} ouro`,'#ffd24a')}
 if(r.mat){S.mats[r.mat]+=r.n;toast(`+${r.n} ${MATS[r.mat].n}`,MATS[r.mat].c)}
 if(r.gem){const g=pick(Object.keys(GEMS));S.gems[g]++;toast(`+1 ${GEMS[g].n}`,GEMS[g].c)}
 if(r.cos)grantCos(r.cos);
 if(r.item){const it=genItem(Math.max(3,S.lvl),r.item,'weapon');S.inv.push(it);toast(`${RAR[it.rar].n}: ${it.name}`,RAR[it.rar].c)}
 checkAch();saveSoon();
}
function checkAch(){
 let any=false;
 for(const a of ACH)if(!S.ach[a.id]&&a.v(S)>=a.goal){S.ach[a.id]=1;any=true;toast(`Conquista: ${a.n} · bônus permanente ${statTxt(a.rw)}`,'#ffb347',1);burst(pl.x,pl.y-14,'#ffb347',24,60,.8)}
 if(any){recalc();uiHUD()}
}

/* ===== Missões ===== */
function hashStr(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function dayKey(){const d=new Date();return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`}
function weekKey(){const d=new Date(),day=(d.getDay()+6)%7,m=new Date(d.getFullYear(),d.getMonth(),d.getDate()-day);return`${m.getFullYear()}-${m.getMonth()+1}-${m.getDate()}`}
function eventDaysLeft(){const d=new Date(),end=new Date(d.getFullYear(),d.getMonth()+1,1);return Math.max(1,Math.ceil((end-d)/864e5))}
function refreshRepeatables(){
 const dk=dayKey();if(S.q.daily.key!==dk){const r=seeded(hashStr(dk+S.name));const pool=DAILY_POOL.map(q=>q.id);const ids=[];while(ids.length<3){const id=pool[Math.floor(r()*pool.length)];if(!ids.includes(id))ids.push(id)}
  const had=S.q.daily.key;S.q.daily={key:dk,list:ids.map(id=>({id,prog:0,claimed:0}))};if(had)toast('Novas missões diárias disponíveis',QC.daily)}
 const wk=weekKey();if(S.q.weekly.key!==wk){S.q.weekly={key:wk,list:WEEKLY.map(q=>({id:q.id,prog:0,claimed:0}))}}
}
const dailyDef=id=>DAILY_POOL.find(q=>q.id===id),weeklyDef=id=>WEEKLY.find(q=>q.id===id);
function objMatch(o,type,key,cat){if(o.type!==type)return false;if(type==='kill')return o.mon==='any'||o.mon===key||(o.mon==='fenda'&&cat==='fenda');if(type==='gather')return o.mat===key;return type==='portal'}
function questEvent(type,key,cat){
 const mq=MAIN[S.q.main.i];
 if(mq&&S.q.main.state==='active'&&objMatch(mq.obj,type,key,cat)){S.q.main.prog++;if(S.q.main.prog>=mq.obj.n){S.q.main.state='ready';toast(`${QI.main} ${mq.t}: concluída · volte a ${NPCDEF[mq.giver].n}`,QC.main)}}
 for(const id in S.q.side){const s=S.q.side[id],D=SIDE[id];if(s.state==='active'&&objMatch(D.obj,type,key,cat)){s.prog++;if(s.prog>=D.obj.n){s.state='ready';toast(`${QI.side} ${D.t}: concluída · volte a ${NPCDEF[D.giver].n}`,QC.side)}}}
 for(const e of S.q.daily.list){const D=dailyDef(e.id);if(D&&e.prog<D.obj.n&&objMatch(D.obj,type,key,cat)){e.prog++;if(e.prog>=D.obj.n)toast(`${QI.daily} Diária pronta: ${D.t}`,QC.daily)}}
 for(const e of S.q.weekly.list){const D=weeklyDef(e.id);if(D&&e.prog<D.obj.n&&objMatch(D.obj,type,key,cat)){e.prog++;if(e.prog>=D.obj.n)toast(`${QI.weekly} Semanal pronta: ${D.t}`,QC.weekly)}}
 if(EVENT_ON&&!S.q.event.claimed&&S.q.event.prog<EVENT.obj.n&&objMatch(EVENT.obj,type,key,cat)){S.q.event.prog++;if(S.q.event.prog>=EVENT.obj.n)toast(`${QI.event} Evento concluído: fale com o Arauto Corvin`,QC.event)}
 uiTracker();
}
function checkLevelQuest(){const mq=MAIN[S.q.main.i];if(mq&&mq.obj.type==='level'&&S.q.main.state==='active'&&S.lvl>=mq.obj.n){S.q.main.state='ready';toast(`${QI.main} ${mq.t}: concluída · volte a ${NPCDEF[mq.giver].n}`,QC.main)}uiTracker()}
function claimRepeat(kind,i){
 const e=kind==='event'?S.q.event:S.q[kind].list[i],D=kind==='daily'?dailyDef(e.id):kind==='weekly'?weeklyDef(e.id):EVENT;
 if(!D||e.claimed||e.prog<D.obj.n)return;e.claimed=1;if(kind==='daily')S.st.dailies++;giveReward(D.rw);uiTracker();
}
function npcMarker(id){
 const mq=MAIN[S.q.main.i];
 if(mq&&mq.giver===id&&mq.obj.type!=='none'){if(S.q.main.state==='ready'||mq.obj.type==='talk')return['?',QC.main]}
 for(const sid in SIDE){const D=SIDE[sid],s=S.q.side[sid];if(D.giver!==id)continue;if(s&&s.state==='ready')return['?',QC.side];if(!s&&S.lvl>=D.lvl)return['!',QC.side]}
 if(id==='lyra'&&(S.q.daily.list.some(e=>!e.claimed&&e.prog>=dailyDef(e.id).obj.n)||S.q.weekly.list.some(e=>!e.claimed&&e.prog>=weeklyDef(e.id).obj.n)))return['?',QC.daily];
 if(id==='corvin'&&EVENT_ON&&!S.q.event.claimed)return[S.q.event.prog>=EVENT.obj.n?'?':'!',QC.event];
 return null;
}

/* ===== Portais ===== */
function updatePortals(dt){
 if(map.id!=='field')return;
 map.portalT-=dt;const max=EVENT_ON?3:2;
 if(map.portalT<=0){map.portalT=EVENT_ON?28:42;if(map.portals.length<max){
  const p=findFree(map,380,110,1200,880,18,[...map.portals.map(o=>({x:o.x,y:o.y,r:140})),{x:pl.x,y:pl.y,r:90}]);
  if(p){const rk=S.lvl>=6&&Math.random()<.45?1:0,cracks=[];for(let k=0;k<7;k++){let x=0,y=0,a=k/7*6.283+rnd(-.3,.3);const pts=[[0,0]];for(let s=0;s<4;s++){a+=rnd(-.6,.6);x+=Math.cos(a)*rnd(5,9);y+=Math.sin(a)*rnd(2,4);pts.push([x,y])}cracks.push(pts)}
   map.portals.push({x:p.x,y:p.y,rank:rk,st:'crack',t:0,life:180,cracks,s:0,portal:1});toast(`Um portal de rank ${RANKS[rk]} se abriu no bosque`,'#ff8ab5')}}}
 for(let i=map.portals.length-1;i>=0;i--){const p=map.portals[i];p.t+=dt;
  if(p.st==='crack'){if(p.t>1.2){p.st='open';p.t=0;if(Math.hypot(p.x-pl.x,p.y-pl.y)<260)addShake(3)}}
  else if(p.st==='open'){p.s=Math.min(1,p.s+dt*1.6);p.life-=dt;
   if(Math.random()<dt*28){const a=rnd(0,6.283),r=rnd(16,26);parts.push({x:p.x+Math.cos(a)*r,y:p.y-18+Math.sin(a)*r*1.4,tx:p.x,ty:p.y-18,life:.7,max:.7,c:pick(['#ff3b7a','#b04bff','#ff8ab5']),add:1,sz:1,suck:1})}
   if(p.life<=0){p.st='closing';p.t=0;for(let k=0;k<4+p.rank*2;k++){const m=makeMon(k<4?'diabrete':'brutamonte',p.x+rnd(-20,20),p.y+rnd(-10,10),p.rank);m.hx=p.x;m.hy=p.y;m.st='chase';map.mons.push(m)}
    toast('Um portal transbordou! Monstros invadiram o bosque','#ff6b6b')}}
  else if(p.st==='closing'){p.s=Math.max(0,1-p.t);if(p.t>=1)map.portals.splice(i,1)}
 }
}
function enterPortal(p){
 fieldRet={x:p.x,y:p.y+14,portal:p};
 const d=genDungeon(p.rank);populateDungeon(d);d.fromPortal=p;
 gotoMap('dungeon',d.spawn.x,d.spawn.y,d);
 setTimeout(()=>banner(`Fenda rank ${RANKS[p.rank]}`,'Derrote o Guardião da Fenda para selar o portal'),700);
}
function populateDungeon(d){
 const T=16;d.rooms.forEach((r,i)=>{if(i===0)return;
  if(r.boss){const m=makeMon('guardiao',r.cx*T+8,r.cy*T+8,d.rank);m.spawnT=0;d.mons.push(m);d.boss=m;return}
  const n=3+d.rank+irnd(0,1);for(let k=0;k<n;k++){const x=(r.x+irnd(1,r.w-2))*T+8,y=(r.y+irnd(1,r.h-2))*T+12,ty=Math.random()<.22+d.rank*.12?'brutamonte':'diabrete';const m=makeMon(ty,x,y,d.rank);m.spawnT=0;m.aggro=Math.min(m.aggro,110);d.mons.push(m)}});
}
function onBossDead(m){
 const r=map.rooms[map.rooms.length-1];map.objs.push({exitPortal:1,x:r.cx*16+8,y:r.cy*16+20,col:'#ffffff',label:'Selar portal',seal:1});
 tele=[];projs=projs.filter(p=>p.from!=='m');for(const o of map.mons)if(!o.dead&&o!==m){o.hp=0;o.tag=0;killMon(o)}
 banner('Guardião derrotado!','Entre no portal de luz para selar a fenda');S.st.k.guardiao=S.st.k.guardiao||0;
}
function leaveDungeon(seal){
 const p=fieldRet?.portal;
 if(seal){S.st.portals++;questEvent('portal');addPass(20);if(p){p.st='closing';p.t=0}checkAch();
  setTimeout(()=>banner('Portal selado!','A Associação registrou sua vitória'),700)}
 const f=getMap('field');gotoMap('field',fieldRet?.x??f.spawn.x,fieldRet?.y??f.spawn.y);fieldRet=null;
}

/* ===== Entrada ===== */
const K=new Set();let joy=null;
function moveVec(){
 if(joy)return[joy.vx,joy.vy];
 return[(K.has('KeyD')||K.has('ArrowRight')?1:0)-(K.has('KeyA')||K.has('ArrowLeft')?1:0),(K.has('KeyS')||K.has('ArrowDown')?1:0)-(K.has('KeyW')||K.has('ArrowUp')?1:0)];
}
function doInteract(){
 if(!interact||uiBlocking()||!pl||pl.dead)return;
 const it=interact;
 if(it.type==='npc')openNPC(it.id);
 else if(it.type==='node'){gather={node:it.node,t:0,dur:1}}
 else if(it.type==='portal')enterPortal(it.p);
 else if(it.type==='exit'){if(it.o.seal)leaveDungeon(true);else leaveDungeon(false)}
}

/* ===== Atualização ===== */
function addText(x,y,str,col,big){let n=0;for(const t of texts)if(t.t<.5&&Math.abs(t.x-x)<24&&Math.abs(t.y0-y)<4)n++;texts.push({x,y:y-n*8,y0:y,str,col,big,t:0})}
function addShake(v){if(!RM)shake=Math.max(shake,v)}
function burst(x,y,col,n,sp=50,life=.5,add=1,grav=0){for(let i=0;i<n;i++){const a=rnd(0,6.283),s=rnd(.3,1)*sp;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rnd(.5,1)*life,max:life,c:col,add,grav,sz:Math.random()<.3?2:1})}}

function updatePlayer(dt){
 for(const k in pl.cd)pl.cd[k]=Math.max(0,pl.cd[k]-dt);
 pl.dashCd=Math.max(0,pl.dashCd-dt);pl.potCd=Math.max(0,pl.potCd-dt);pl.inv=Math.max(0,pl.inv-dt);pl.hurtT=Math.max(0,pl.hurtT-dt);pl.flash=Math.max(0,pl.flash-dt);pl.calm+=dt;
 if(pl.dead){pl.dead-=dt;if(pl.dead<=0){pl.dead=0;pl.hp=ST.mhp;pl.mp=ST.mmp;const c=getMap('city');if(map.id==='dungeon')fieldRet=null;gotoMap('city',c.spawn.x,c.spawn.y)}return}
 pl.regT+=dt;if(pl.regT>.5){pl.regT=0;if(pl.calm>5)pl.hp=Math.min(ST.mhp,pl.hp+ST.mhp*.012);pl.mp=Math.min(ST.mmp,pl.mp+ST.mmp*(pl.calm>5?.02:.008))}
 if(map.safe){pl.hp=Math.min(ST.mhp,pl.hp+ST.mhp*.1*dt);pl.mp=Math.min(ST.mmp,pl.mp+ST.mmp*.1*dt)}
 let[mx,my]=uiBlocking()?[0,0]:moveVec();let m=Math.hypot(mx,my);if(m>1){mx/=m;my/=m;m=1}
 if(gather&&m>.2)gather=null;
 if(gather){gather.t+=dt;faceTo(pl,gather.node.x-pl.x,gather.node.y-pl.y);if(gather.t>=gather.dur){const n=gather.node;n.full=0;n.t=35;const k=n.kind,q=1+(Math.random()<.25?1:0);
  S.mats[k]+=q;S.st[k]+=q;addText(pl.x,pl.y-30,`+${q} ${MATS[k].n}`,MATS[k].c);burst(n.x,n.y-6,MATS[k].c,14,40,.6);for(let i=0;i<q;i++)questEvent('gather',k);checkAch();saveSoon();gather=null}}
 if(pl.dash){const d=pl.dash;d.t-=dt;moveEnt(pl,d.vx*dt,d.vy*dt);if(Math.random()<.6)parts.push({x:pl.x+rnd(-3,3),y:pl.y-rnd(4,20),vx:0,vy:0,life:.25,max:.25,c:plAff(),add:1,sz:2});
  if(d.hit)circleHit(pl.x,pl.y-8,16,mo=>{if(d.hit.has(mo))return;d.hit.add(mo);hitMon(mo,d.mult,{kb:[d.vx/320,d.vy/320]})});if(d.t<=0)pl.dash=null}
 if(pl.act){const a=pl.act;a.t-=dt;if(!a.done&&a.t<=a.hitAt){a.done=1;a.fn()}if(a.t<=0)pl.act=null}
 if(m>.15&&!pl.dash&&!gather){const sp=ST.spd*(pl.act?.4:1);moveEnt(pl,mx*sp*dt,my*sp*dt);if(!pl.act)faceTo(pl,mx,my)}
 const anim=pl.hurtT>0?'hurt':pl.act?'attack':(m>.15||pl.dash)?'walk':'idle';
 if(anim!==pl.anim){pl.anim=anim;pl.ft=0;pl.f=0}pl.ft+=dt;
 if(anim==='attack'){const k=1-pl.act.t/pl.act.dur;pl.f=k<.35?0:k<.7?1:2}
 else if(anim==='walk'){if(pl.ft>.12){pl.ft=0;pl.f=(pl.f+1)%4}}else if(anim==='idle'){if(pl.ft>.55){pl.ft=0;pl.f^=1}}else pl.f=0;
 for(const e of map.exits)if(pl.x>e.x&&pl.x<e.x+e.w&&pl.y>e.y&&pl.y<e.y+e.h&&!fadeDir){gotoMap(e.to,e.tx,e.ty);return}
 // interação
 interact=null;let bd=1e9;
 const cand=(d,o)=>{if(d<bd){bd=d;interact=o}};
 for(const n of map.npcs){const d=Math.hypot(n.x-pl.x,n.y-pl.y);if(d<28)cand(d,{type:'npc',id:n.id,label:`Falar com ${NPCDEF[n.id].n}`,x:n.x,y:n.y-40})}
 for(const n of map.nodes)if(n.full){const d=Math.hypot(n.x-pl.x,n.y-pl.y);if(d<22)cand(d,{type:'node',node:n,label:`Coletar ${MATS[n.kind].n}`,x:n.x,y:n.y-18})}
 for(const p of map.portals)if(p.st==='open'){const d=Math.hypot(p.x-pl.x,p.y-pl.y);if(d<28)cand(d,{type:'portal',p,label:`Entrar no portal rank ${RANKS[p.rank]}`,x:p.x,y:p.y-46})}
 for(const o of map.objs)if(o.exitPortal){const d=Math.hypot(o.x-pl.x,o.y-pl.y);if(d<24)cand(d,{type:'exit',o,label:o.seal?'Selar portal e sair':'Sair da fenda',x:o.x,y:o.y-44})}
 uiInteract(interact);
 const R=rankOf(S.lvl);
 if(R>=1&&Math.random()<dt*(2+R*5))parts.push({x:pl.x+rnd(-7,7),y:pl.y-rnd(0,6),vx:rnd(-3,3),vy:-rnd(12,22+R*6),life:rnd(.6,1.1),max:1.1,c:Math.random()<.3?'#ffffff':plAff(),add:1,sz:R>=4&&Math.random()<.4?2:1});
 if(pl.wglow&&Math.random()<dt*14){const[hx,hy]=pl.dir==='left'?[-6,-14]:pl.dir==='right'?[6,-14]:[5,-14];parts.push({x:pl.x+hx+rnd(-4,4),y:pl.y+hy+rnd(-6,4),vx:0,vy:-8,life:.6,max:.6,c:'#ffe07a',add:1,sz:1})}
}
function updateMon(m,dt){
 if(m.dead){m.deadT+=dt;return}
 if(m.spawnT>0){m.spawnT-=dt;return}
 m.flash=Math.max(0,m.flash-dt);m.atkCd-=dt;m.spCd-=dt;m.slowT=Math.max(0,m.slowT-dt);m.stunT=Math.max(0,m.stunT-dt);
 if(m.poT>0){m.poT-=dt;m.poTick+=dt;if(m.poTick>=.5){m.poTick=0;const d=Math.max(1,Math.round(m.poD*.5));m.hp-=d;m.flash=.05;addText(m.x,m.y-MSPR[m.k].ay+4,String(d),'#9dff6a',false);parts.push({x:m.x+rnd(-4,4),y:m.y-10,vx:0,vy:-10,life:.5,max:.5,c:'#9dff6a',add:1,sz:1});if(m.hp<=0){killMon(m);return}}}
 if(Math.abs(m.kx)+Math.abs(m.ky)>2){moveEnt(m,m.kx*dt,m.ky*dt);const k=Math.exp(-9*dt);m.kx*=k;m.ky*=k}
 m.ft+=dt;const M=MONS[m.k];if(m.ft>(m.k==='lobo'?.14:m.k==='guardiao'?.4:.22)){m.ft=0;m.f^=1}
 if(m.stunT>0)return;
 const sp=m.sp*(m.slowT>0?.5:1)*(m.boss&&m.hp<m.mhp*.3?1.3:1),d=Math.hypot(pl.x-m.x,pl.y-m.y);
 const toward=(tx,ty,s)=>{const dx=tx-m.x,dy=ty-m.y,dd=Math.hypot(dx,dy);if(dd>1){moveEnt(m,dx/dd*s*dt,dy/dd*s*dt);if(Math.abs(dx)>2)m.dir=dx>0?1:-1}};
 switch(m.st){
  case'idle':
   if(!pl.dead&&d<m.aggro&&!map.safe){m.st='chase';break}
   m.wt-=dt;if(m.wt<=0){m.wt=rnd(1.5,4);m.wx=m.hx+rnd(-40,40);m.wy=m.hy+rnd(-30,30)}
   if(Math.hypot(m.wx-m.x,m.wy-m.y)>3)toward(m.wx,m.wy,sp*.35);break;
  case'return':toward(m.hx,m.hy,sp*1.4);m.hp=Math.min(m.mhp,m.hp+m.mhp*.3*dt);if(Math.hypot(m.hx-m.x,m.hy-m.y)<8)m.st='idle';break;
  case'chase':{
   if(pl.dead||(!m.boss&&(d>m.aggro*2.4||Math.hypot(m.x-m.hx,m.y-m.hy)>340))){m.st='return';break}
   if(special(m,d))break;
   if(d<m.reach&&m.atkCd<=0){m.st='wind';m.t=m.boss?.5:.35;m.atkCd=1.15+rnd(0,.4);break}
   if(d>m.reach*.8)toward(pl.x,pl.y,sp);else if(Math.abs(pl.x-m.x)>2)m.dir=pl.x>m.x?1:-1;break}
  case'wind':m.t-=dt;if(m.t<=0){if(Math.hypot(pl.x-m.x,pl.y-m.y)<m.reach+8)hurtPlayer(m.atk);slashM(m);m.st='chase'}break;
  case'cast':m.t-=dt;if(m.t<=0)m.st='chase';break;
  case'charge':{m.t-=dt;const ox=m.x,oy=m.y;moveEnt(m,m.cv[0]*230*dt,m.cv[1]*230*dt);if(Math.random()<.7)burst(m.x,m.y-2,'#8a7150',2,20,.4,0);
   if(!m.hitP&&Math.hypot(pl.x-m.x,pl.y-m.y)<m.r+8){m.hitP=1;hurtPlayer(m.atk*1.5)}
   if(m.t<=0||(Math.abs(m.x-ox)+Math.abs(m.y-oy)<.5)){m.st='cast';m.t=.6;addShake(2)}break}
 }
}
function slashM(m){const ux=pl.x-m.x,uy=pl.y-m.y,d=Math.hypot(ux,uy)||1;fx.push({t:'slash',x:m.x+ux/d*8,y:m.y-8+uy/d*6,ang:Math.atan2(uy,ux),r:m.boss?18:10,c:'#ff4a5a',life:.18,max:.18})}
function special(m,d){
 if(m.spCd>0)return false;
 if(m.k==='javali'&&d>40&&d<150){const ux=(pl.x-m.x)/d,uy=(pl.y-m.y)/d;m.cv=[ux,uy];m.st='cast';m.t=.8;m.spCd=5.5;m.hitP=0;m.dir=ux>0?1:-1;
  tele.push({kind:'l',x:m.x,y:m.y,ang:Math.atan2(uy,ux),len:150,w:20,t:0,max:.8,fn:()=>{m.st='charge';m.t=.62}});return true}
 if(m.k==='brutamonte'&&d<44){m.st='cast';m.t=.9;m.spCd=5;tele.push({kind:'c',x:m.x,y:m.y,r:36,t:0,max:.85,fn:()=>{if(!m.dead&&Math.hypot(pl.x-m.x,pl.y-m.y)<40)hurtPlayer(m.atk*1.4);fx.push({t:'ring',x:m.x,y:m.y,r:36,c:'#ff4a5a',life:.3,max:.3});burst(m.x,m.y,'#8a7150',14,60,.5,0);addShake(2.5)}});return true}
 if(m.k==='guardiao'&&d<260){
  if(!m.summ&&m.hp<m.mhp*.6||m.summ===1&&m.hp<m.mhp*.3){m.summ++;m.st='cast';m.t=1;m.spCd=2;banner('O Guardião chama reforços!','');
   for(let i=0;i<3;i++){const a=i/3*6.28,mm=makeMon(i===2?'brutamonte':'diabrete',m.x+Math.cos(a)*40,m.y+Math.sin(a)*30,map.rank||0);mm.st='chase';if(hitSolid(map,mm.x,mm.y,mm.r)){mm.x=m.x;mm.y=m.y+20}map.mons.push(mm)}return true}
  const p=m.pat++%2;m.st='cast';
  if(p===0){m.t=1.2;m.spCd=4.5;tele.push({kind:'c',x:m.x,y:m.y,r:74,t:0,max:1.15,fn:()=>{if(!m.dead&&Math.hypot(pl.x-m.x,pl.y-m.y)<78)hurtPlayer(m.atk*1.3);fx.push({t:'ring',x:m.x,y:m.y,r:74,c:'#ff4fd0',life:.4,max:.4});burst(m.x,m.y-20,'#ff4fd0',40,120,.7);addShake(4)}})}
  else{m.t=1;m.spCd=4;for(let w=0;w<2;w++)after(.2+w*.45,()=>{if(m.dead)return;for(let i=0;i<12;i++){const a=i/12*6.283+w*.26;projs.push({kind:'morb',x:m.x,y:m.y-24,vx:Math.cos(a)*95,vy:Math.sin(a)*95,life:2.4,from:'m',dmg:m.atk*.8})}})}
  return true}
 return false;
}
function updateBots(dt){
 for(const b of map.bots){
  b.atkCd-=dt;b.act=Math.max(0,b.act-dt);let mx=0,my=0;
  if(map.id==='field'){if(!b.tg||b.tg.dead){b.tg=null;let bd=150;for(const m of liveMons()){if(m.boss)continue;const d=Math.hypot(m.x-b.x,m.y-b.y);if(d<bd){bd=d;b.tg=m}}}}
  if(b.tg){const dx=b.tg.x-b.x,dy=b.tg.y-b.y,d=Math.hypot(dx,dy),rch=b.cls==='arqueiro'||b.cls==='mago'?70:16;
   if(d>rch){mx=dx/d;my=dy/d}else{faceTo(b,dx,dy);if(b.atkCd<=0){b.atkCd=.8;b.act=.3;
    if(rch>20)projs.push({kind:b.cls==='mago'?'orb':'arrow',x:b.x+dx/d*6,y:b.y-12,vx:dx/d*220,vy:dy/d*220,life:.6,from:'b',dmg:Math.round(4+b.lvl*.8),hit:new Set()});
    else after(.12,()=>{if(b.tg&&!b.tg.dead&&Math.hypot(b.tg.x-b.x,b.tg.y-b.y)<24){slashBot(b);botHit(b.tg,Math.round(4+b.lvl*.8))}})}}}
  else{b.wt-=dt;if(b.wt<=0){b.wt=rnd(2,6);const p=findFree(map,b.x-140,b.y-100,b.x+140,b.y+100,6);if(p){b.wx=p.x;b.wy=p.y}b.idle=Math.random()<.35}
   if(!b.idle){const dx=b.wx-b.x,dy=b.wy-b.y,d=Math.hypot(dx,dy);if(d>4){mx=dx/d*.55;my=dy/d*.55}}}
  const m=Math.hypot(mx,my);if(m>.1){const ox=b.x,oy=b.y;moveEnt(b,mx*62*dt,my*62*dt);if(!b.act)faceTo(b,mx,my);if(Math.abs(b.x-ox)+Math.abs(b.y-oy)<.05)b.wt=0}
  const anim=b.act>0?'attack':m>.1?'walk':'idle';if(anim!==b.anim){b.anim=anim;b.ft=0;b.f=0}b.ft+=dt;
  if(anim==='attack'){const k=1-b.act/.3;b.f=k<.35?0:k<.7?1:2}else if(anim==='walk'){if(b.ft>.13){b.ft=0;b.f=(b.f+1)%4}}else if(b.ft>.6){b.ft=0;b.f^=1}
  if(b.rank>=1&&Math.random()<dt*(1+b.rank*3))parts.push({x:b.x+rnd(-7,7),y:b.y-rnd(0,6),vx:0,vy:-rnd(12,24),life:.8,max:.8,c:b.L.aff,add:1,sz:1});
 }
}
function slashBot(b){const[ux,uy]=DV[b.dir];fx.push({t:'slash',x:b.x+ux*8,y:b.y-10+uy*6,ang:Math.atan2(uy,ux),r:11,c:b.L.aff,life:.18,max:.18})}
function updateProjs(dt){
 for(const p of projs){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(p.kind==='orb'||p.kind==='morb')parts.push({x:p.x+rnd(-1,1),y:p.y+rnd(-1,1),vx:0,vy:0,life:.25,max:.25,c:p.kind==='morb'?'#ff4fd0':plAff(),add:1,sz:1});
  if(hitSolid(map,p.x,p.y+10,1)&&map.grid){p.life=0;if(p.aoe)explode(p);continue}
  if(p.from==='m'){if(!pl.dead&&Math.hypot(pl.x-p.x,pl.y-12-p.y)<8){hurtPlayer(p.dmg);p.life=0;burst(p.x,p.y,'#ff4fd0',8,40,.4)}continue}
  for(const m of liveMons()){if(p.hit.has(m))continue;if(Math.hypot(m.x-p.x,m.y-8-p.y)<m.r+5){p.hit.add(m);
   if(p.from==='b'){botHit(m,p.dmg);p.life=0;break}
   hitMon(m,p.mult,p.poison?{poison:1,quiet:1}:{kb:[p.vx/260,p.vy/260]});if(p.aoe)explode(p);if(!p.pierce){p.life=0;break}}}
 }
 projs=projs.filter(p=>p.life>0);
}
function explode(p){burst(p.x,p.y,plAff(),14,60,.4);fx.push({t:'ring',x:p.x,y:p.y+6,r:p.aoe,c:plAff(),life:.25,max:.25});circleHit(p.x,p.y+6,p.aoe,m=>{if(!p.hit.has(m)){p.hit.add(m);hitMon(m,p.mult*.6,{quiet:1})}})}
function update(dt){
 time+=dt;shake=Math.max(0,shake-dt*12);
 if(fadeDir){fadeA+=fadeDir*dt*4;if(fadeDir>0&&fadeA>=1){fadeA=1;const cb=fadeCb;fadeCb=null;fadeDir=-1;cb&&cb()}else if(fadeDir<0&&fadeA<=0){fadeA=0;fadeDir=0}}
 if(!map||!pl)return;
 for(const t of timers)t.t-=dt;const due=timers.filter(t=>t.t<=0);timers=timers.filter(t=>t.t>0);for(const t of due)t.fn();
 updatePlayer(dt);
 for(const m of map.mons)updateMon(m,dt);
 map.mons=map.mons.filter(m=>!(m.dead&&m.deadT>.05));
 updateBots(dt);updateProjs(dt);updatePortals(dt);
 for(const s of map.spawners){if(s.alive<s.max){s.t-=dt;if(s.t<=0){s.t=s.resp;spawnFrom(map,s)}}}
 for(const n of map.nodes)if(!n.full){n.t-=dt;if(n.t<=0)n.full=1}
 for(const t of tele){t.t+=dt;if(t.t>=t.max&&!t.done){t.done=1;t.fn()}}tele=tele.filter(t=>!t.done);
 for(const dp of map.drops){dp.t+=dt;if(dp.t<.45){dp.x+=dp.vx*dt;dp.y+=dp.vy*dt;dp.vz+=260*dt;dp.z=Math.min(0,dp.z+dp.vz*dt)}else{const d=Math.hypot(pl.x-dp.x,pl.y-6-dp.y);if(d<56&&!pl.dead){dp.x+=(pl.x-dp.x)*Math.min(1,dt*7);dp.y+=(pl.y-6-dp.y)*Math.min(1,dt*7)}if(d<9&&!dp.gone){if(pickup(dp))dp.gone=1}}}
 map.drops=map.drops.filter(d=>!d.gone);
 for(const p of parts){p.life-=dt;if(p.suck){p.x+=(p.tx-p.x)*dt*4;p.y+=(p.ty-p.y)*dt*4}else{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.95;p.vy=p.vy*.95+(p.grav||0)*dt}}
 parts=parts.filter(p=>p.life>0);if(parts.length>1200)parts.splice(0,parts.length-1200);
 for(const f of fx)f.life-=dt;fx=fx.filter(f=>f.life>0);
 for(const t of texts)t.t+=dt;texts=texts.filter(t=>t.t<.95);
 if(map.night>.3&&map.id!=='dungeon'&&Math.random()<dt*2.5)parts.push({x:camX+rnd(0,VW),y:camY+rnd(0,VH),vx:rnd(-6,6),vy:rnd(-6,6),life:rnd(2,4),max:4,c:'#d8ff8a',add:1,sz:1});
 if(map.id==='dungeon'&&Math.random()<dt*6)parts.push({x:camX+rnd(0,VW),y:camY+VH+4,vx:rnd(-4,4),vy:-rnd(8,20),life:rnd(3,6),max:6,c:pick(['#c04bff','#ff4fd0']),add:1,sz:1});
}

/* ===== Render ===== */
const cv=document.getElementById('c'),ctx=cv.getContext('2d'),stage=document.getElementById('stage');
const lo=mk(320,180),lx=lo.getContext('2d'),light=mk(320,180),lg=light.getContext('2d');
let SC=3,VW=320,VH=180,DPR=1;
function resize(){DPR=Math.min(devicePixelRatio||1,3);const w=stage.clientWidth*DPR,h=stage.clientHeight*DPR;SC=Math.max(1,Math.floor(Math.min(w,h)/230));VW=Math.ceil(w/SC);VH=Math.ceil(h/SC);
 lo.width=light.width=VW;lo.height=light.height=VH;cv.width=VW*SC;cv.height=VH*SC;cv.style.width=VW*SC/DPR+'px';cv.style.height=VH*SC/DPR+'px'}
const tintC=mk(64,64),tx=tintC.getContext('2d'),rimC=mk(40,48),rx2=rimC.getContext('2d');
function tinted(img,col){tx.clearRect(0,0,64,64);tx.globalCompositeOperation='source-over';tx.drawImage(img,0,0);tx.globalCompositeOperation='source-in';tx.fillStyle=col;tx.fillRect(0,0,64,64);tx.globalCompositeOperation='source-over';return tintC}
function rim(img,col,sp){rx2.globalCompositeOperation='source-over';rx2.clearRect(0,0,40,48);const t=tinted(img,col);
 for(let dx=-sp;dx<=sp;dx++)for(let dy=-sp;dy<=sp;dy++){if(!dx&&!dy||Math.abs(dx)+Math.abs(dy)>sp)continue;rx2.globalAlpha=Math.abs(dx)+Math.abs(dy)>1?.45:1;rx2.drawImage(t,0,0,CW,CH,4+dx,4+dy,CW,CH)}
 rx2.globalAlpha=1;rx2.globalCompositeOperation='destination-out';rx2.drawImage(img,4,4);rx2.globalCompositeOperation='source-over';return rimC}
function drawImg(img,x,y,flash){lx.drawImage(img,x,y);if(flash>0){const t=tinted(img,'#ffffff');lx.globalAlpha=.85;lx.drawImage(t,0,0,img.width,img.height,x,y,img.width,img.height);lx.globalAlpha=1}}
function glow(x,y,r,col,a){if(a<=.01||r<1)return;const g=lx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(col,a));g.addColorStop(1,rgba(col,0));lx.fillStyle=g;lx.fillRect(x-r,y-r,r*2,r*2)}
function charImg(e){const F=frames(e.L);return F[e.dir][e.anim]?.[e.f]||F[e.dir].idle[0]}
const npcL={};function npcLook(id){return npcL[id]||(npcL[id]=Object.assign({aff:'#7fe8ff'},NPCDEF[id].look))}

function render(){
 if(!map||!pl){ctx.fillStyle='#0b1210';ctx.fillRect(0,0,cv.width,cv.height);return}
 const tx0=clamp(pl.x-VW/2,0,Math.max(0,map.W-VW)),ty0=clamp(pl.y-12-VH/2,0,Math.max(0,map.H-VH));
 camX+=(tx0-camX)*.2;camY+=(ty0-camY)*.2;if(map.W<VW)camX=-(VW-map.W)/2;if(map.H<VH)camY=-(VH-map.H)/2;
 const sx=shake?Math.round(rnd(-1,1)*shake):0,sy=shake?Math.round(rnd(-1,1)*shake):0,ox=Math.round(-camX)+sx,oy=Math.round(-camY)+sy;
 const inV=(x,y,m=60)=>x+ox>-m&&x+ox<VW+m&&y+oy>-m&&y+oy<VH+m*1.5;
 lx.globalCompositeOperation='source-over';lx.globalAlpha=1;lx.imageSmoothingEnabled=false;
 lx.fillStyle=map.id==='dungeon'?'#0d0a11':'#0b1210';lx.fillRect(0,0,VW,VH);lx.drawImage(map.ground,ox,oy);
 // marcas no chão
 for(const p of map.portals){const k=p.st==='crack'?Math.min(1,p.t/1.2):p.st==='closing'?1-p.t:1;lx.fillStyle='rgba(10,4,12,.55)';lx.beginPath();lx.ellipse(p.x+ox,p.y+oy,24*k+2,8*k+1,0,0,6.283);lx.fill();
  lx.strokeStyle='#1a0a14';lx.lineWidth=1;for(const c of p.cracks){lx.beginPath();for(let i=0;i<c.length;i++){const[a,b]=c[i];i?lx.lineTo(p.x+ox+a*k*1.4,p.y+oy+b*k*1.4):lx.moveTo(p.x+ox,p.y+oy)}lx.stroke()}}
 for(const t of tele){const k=t.t/t.max;lx.save();lx.translate(t.x+ox,t.y+oy);
  if(t.kind==='c'){lx.fillStyle='rgba(255,40,70,.16)';lx.beginPath();lx.ellipse(0,0,t.r,t.r*.55,0,0,6.283);lx.fill();lx.fillStyle='rgba(255,40,70,.3)';lx.beginPath();lx.ellipse(0,0,t.r*k,t.r*.55*k,0,0,6.283);lx.fill();lx.strokeStyle='rgba(255,90,110,.8)';lx.lineWidth=1;lx.beginPath();lx.ellipse(0,0,t.r,t.r*.55,0,0,6.283);lx.stroke()}
  else{lx.rotate(t.ang);lx.fillStyle='rgba(255,40,70,.16)';lx.fillRect(0,-t.w/2,t.len,t.w);lx.fillStyle='rgba(255,40,70,.32)';lx.fillRect(0,-t.w/2,t.len*k,t.w);lx.strokeStyle='rgba(255,90,110,.8)';lx.strokeRect(0,-t.w/2,t.len,t.w)}
  lx.restore()}
 for(const f of fx)if(f.t==='mark'){const k=f.life/f.max;lx.strokeStyle=rgba(f.c,.7*k+.2);lx.lineWidth=1;lx.beginPath();lx.ellipse(f.x+ox,f.y+oy,f.r,f.r*.55,0,0,6.283);lx.stroke();lx.fillStyle=rgba(f.c,.12);lx.fill()}
 for(const n of map.nodes)if(n.full&&interact?.node===n){lx.strokeStyle='rgba(255,255,255,.6)';lx.beginPath();lx.ellipse(n.x+ox,n.y+oy,10,4,0,0,6.283);lx.stroke()}
 // sombras
 lx.fillStyle='rgba(6,10,8,.38)';
 const shadow=(x,y,w)=>{lx.beginPath();lx.ellipse(Math.round(x+ox),Math.round(y+oy-1),w,2.5,0,0,6.283);lx.fill()};
 if(!pl.dead)shadow(pl.x,pl.y,7);for(const b of map.bots)if(inV(b.x,b.y))shadow(b.x,b.y,7);for(const n of map.npcs)shadow(n.x,n.y,7);
 for(const m of map.mons)if(!m.dead&&m.spawnT<=0&&inV(m.x,m.y))shadow(m.x,m.y,m.r+3);
 // ordenados
 const list=[];
 for(const o of map.objs)if(inV(o.x,o.y))list.push(o);
 for(const n of map.nodes)if(inV(n.x,n.y))list.push(n);
 for(const n of map.npcs)if(inV(n.x,n.y))list.push(n);
 for(const b of map.bots)if(inV(b.x,b.y))list.push(b);
 for(const m of map.mons)if(!m.dead&&inV(m.x,m.y))list.push(m);
 for(const p of map.portals)list.push(p);
 for(const d of map.drops)if(inV(d.x,d.y))list.push(d);
 if(!pl.dead)list.push(pl);
 list.sort((a,b)=>a.y-b.y);
 for(const o of list){const X=Math.round(o.x+ox),Y=Math.round(o.y+oy);
  if(o.spr)lx.drawImage(o.spr,X-o.ax,Y-o.ay);
  else if(o.shrine){lx.drawImage(ART.pedestal,X-16,Y-22);lx.drawImage(ART.crystal,X-6,Y-46+Math.round(Math.sin(time*2)*2))}
  else if(o.kind==='p'||o.kind==='b')drawImg(charImg(o),X-16,Y-36,o.flash||0);
  else if(o.id&&NPCDEF[o.id]){const e={L:npcLook(o.id),dir:o.dir,anim:'idle',f:Math.floor(time*1.8+o.x)%2};drawImg(charImg(e),X-16,Y-36,0)}
  else if(o.kind==='m'){const A=MSPR[o.k],img=(o.dir>0?A.fr:A.frL)[o.f];
   if(o.spawnT>0){const k=1-o.spawnT/.4;lx.globalAlpha=k;lx.drawImage(img,X-A.ax,Y-A.ay*k,img.width,img.height*k);lx.globalAlpha=1}
   else{const wob=(o.st==='wind'||o.st==='cast')?Math.round(Math.sin(time*60)):0;drawImg(img,X-A.ax+wob,Y-A.ay,o.flash);if(o.stunT>0){for(let i=0;i<3;i++){const a=time*6+i*2.1;lx.fillStyle='#ffe07a';lx.fillRect(Math.round(X+Math.cos(a)*6),Math.round(Y-A.ay-3+Math.sin(a)*2),1,1)}}}}
  else if(o.portal&&o.cracks){if(o.s>0){const s=o.s,cx=X,cy=Y-18;lx.fillStyle='#12041a';lx.beginPath();lx.ellipse(cx,cy,10*s+.5,18*s+.5,0,0,6.283);lx.fill();lx.strokeStyle='#6d1640';lx.lineWidth=2;lx.stroke();lx.lineWidth=1;
   for(let k=0;k<4;k++){const dir=k%2?1:-1,a0=time*2.2*dir+k*1.6,f=.85-k*.18;lx.strokeStyle=['#c22d6b','#8a3fd1','#ff6aa0','#5e1aa0'][k];lx.beginPath();lx.ellipse(cx,cy,10*s*f,18*s*f,0,a0,a0+2.3);lx.stroke()}}}
  else if(o.exitPortal){const cx=X,cy=Y-18,c=o.col;lx.fillStyle=rgba(c,.25);lx.beginPath();lx.ellipse(cx,cy,10,18,0,0,6.283);lx.fill();lx.lineWidth=1;
   for(let k=0;k<3;k++){const a0=time*2*(k%2?1:-1)+k*2,f=1-k*.22;lx.strokeStyle=rgba(k?c:'#ffffff',.9);lx.beginPath();lx.ellipse(cx,cy,10*f,18*f,0,a0,a0+2.6);lx.stroke()}}
  else if(o.kind!==undefined&&MATS[o.kind]&&o.t!==undefined&&o.full!==undefined){lx.drawImage(ART[o.kind][o.full?1:0],X-9,Y-12)}
  else if(o.vz!==undefined){const yy=Y+Math.round(o.z);
   if(o.kind==='gold'){lx.fillStyle='#8a6a10';lx.fillRect(X-2,yy-4,4,4);lx.fillStyle='#ffd24a';lx.fillRect(X-1,yy-4,3,3);lx.fillStyle='#fff3b0';lx.fillRect(X-1,yy-4,1,1)}
   else if(o.kind==='mat'){const c=MATS[o.mat].c;lx.fillStyle='#120e14';lx.fillRect(X-2,yy-5,5,5);lx.fillStyle=c;lx.fillRect(X-1,yy-4,3,3)}
   else{const c=RAR[o.item.rar].c;lx.fillStyle='#120e14';lx.fillRect(X-3,yy-7,7,7);lx.fillStyle=c;lx.fillRect(X-2,yy-6,5,5);lx.fillStyle='#fff';lx.fillRect(X-2,yy-6,1,1)}}
 }
 // barras de vida
 for(const m of map.mons)if(!m.dead&&m.hp<m.mhp&&m.spawnT<=0&&inV(m.x,m.y)&&!m.boss){const A=MSPR[m.k],X=Math.round(m.x+ox)-8,Y=Math.round(m.y+oy)-A.ay-5;lx.fillStyle='#14070f';lx.fillRect(X-1,Y-1,18,4);lx.fillStyle='#ff3b5c';lx.fillRect(X,Y,Math.ceil(16*m.hp/m.mhp),2)}
 // projéteis
 for(const p of projs){const X=Math.round(p.x+ox),Y=Math.round(p.y+oy);
  if(p.kind==='arrow'){const d=Math.hypot(p.vx,p.vy),ux=p.vx/d,uy=p.vy/d;lx.strokeStyle='#e8dcc0';lx.lineWidth=1;lx.beginPath();lx.moveTo(X-ux*6,Y-uy*6);lx.lineTo(X,Y);lx.stroke();lx.fillStyle='#cfd8e3';lx.fillRect(X,Y,1,1)}
  else if(p.kind==='dagger'){lx.fillStyle='#dfe6ee';lx.fillRect(X-1,Y-1,3,3);lx.fillStyle='#9dff6a';lx.fillRect(X,Y,1,1)}}
 // luz
 const lights=[];
 for(const l of map.lights)lights.push({x:l.x+ox,y:l.y+oy,r:l.r+(l.flick?Math.sin(time*13+l.x)*3:0),i:l.i,c:l.c});
 for(const o of map.objs)if(o.torch)lights.push({x:o.x+ox,y:o.y+oy-27,r:58+Math.sin(time*13+o.x)*3,i:.9,c:'#ff9a3c'});
 for(const p of map.portals)lights.push({x:p.x+ox,y:p.y+oy-16,r:30+60*Math.max(p.s,p.st==='crack'?p.t/2.4:0),i:.95,c:'#ff2f6e'});
 for(const o of map.objs)if(o.exitPortal)lights.push({x:o.x+ox,y:o.y+oy-18,r:70,i:.9,c:o.col});
 if(!pl.dead)lights.push({x:pl.x+ox,y:pl.y+oy-12,r:40+rankOf(S.lvl)*9,i:.75,c:plAff()});
 for(const b of map.bots)lights.push({x:b.x+ox,y:b.y+oy-12,r:22+b.rank*7,i:.5,c:b.L.aff});
 for(const n of map.npcs)lights.push({x:n.x+ox,y:n.y+oy-12,r:26,i:.45,c:'#ffd9a0'});
 for(const f of fx)if(f.t==='pillar'||f.t==='ring'||f.t==='meteor')lights.push({x:f.x+ox,y:f.y+oy,r:f.t==='pillar'?90:f.t==='ring'?f.r:50,i:f.life/f.max,c:f.c||'#ff8a4a'});
 for(const p of projs)if(p.kind==='orb'||p.kind==='morb')lights.push({x:p.x+ox,y:p.y+oy,r:20,i:.6,c:p.kind==='morb'?'#ff4fd0':plAff()});
 const night=map.night;
 if(night>0){lg.globalCompositeOperation='source-over';lg.clearRect(0,0,VW,VH);lg.fillStyle=`rgba(8,10,32,${.8*night})`;lg.fillRect(0,0,VW,VH);lg.globalCompositeOperation='destination-out';
  for(const l of lights){if(l.x<-l.r||l.x>VW+l.r||l.y<-l.r||l.y>VH+l.r)continue;const g=lg.createRadialGradient(l.x,l.y,0,l.x,l.y,l.r);g.addColorStop(0,`rgba(0,0,0,${l.i})`);g.addColorStop(.5,`rgba(0,0,0,${l.i*.6})`);g.addColorStop(1,'rgba(0,0,0,0)');lg.fillStyle=g;lg.fillRect(l.x-l.r,l.y-l.r,l.r*2,l.r*2)}
  lx.drawImage(light,0,0)}
 lx.globalCompositeOperation='lighter';
 for(const l of lights){if(l.x<-l.r||l.x>VW+l.r||l.y<-l.r||l.y>VH+l.r)continue;glow(l.x,l.y,l.r*.75,l.c,(.05+.15*night)*l.i)}
 // auras
 const aura=(e,R,aff)=>{const X=Math.round(e.x+ox),Y=Math.round(e.y+oy),pul=.5+.5*Math.sin(time*4+e.x);
  if(R>=2){lx.strokeStyle=rgba(aff,.25+.2*pul);lx.lineWidth=1;lx.beginPath();lx.ellipse(X,Y-1,9+R,3+R*.4,0,0,6.283);lx.stroke()}
  if(R>=5){lx.strokeStyle=rgba(aff,.55);lx.beginPath();lx.ellipse(X,Y-1,19,7,0,0,6.283);lx.stroke();for(let i=0;i<8;i++){const a=time*1.5+i*.785;lx.fillStyle=rgba(aff,.9);lx.fillRect(Math.round(X+Math.cos(a)*19),Math.round(Y-1+Math.sin(a)*7),1,1)}}
  if(R>=3){lx.globalAlpha=(R>=5?.95:R>=4?.8:.6)*(.65+.35*pul);lx.drawImage(rim(charImg(e),aff,R>=4?2:1),X-20,Y-40);lx.globalAlpha=1}
  if(R>=4&&e.dir!=='up'){const ex=e.dir==='down'?[-2,2]:e.dir==='right'?[3]:[-3];for(const k of ex)glow(X+k,Y-23,4,aff,.8)}};
 if(!pl.dead)aura(pl,rankOf(S.lvl),plAff());for(const b of map.bots)if(inV(b.x,b.y))aura(b,b.rank,b.L.aff);
 if(pl.inv>0&&!pl.dead&&pl.dash){lx.globalAlpha=.5;lx.drawImage(rim(charImg(pl),'#ffffff',1),Math.round(pl.x+ox)-20,Math.round(pl.y+oy)-40);lx.globalAlpha=1}
 for(const m of map.mons)if(!m.dead&&m.spawnT<=0&&inV(m.x,m.y)){const A=MSPR[m.k];if(MONS[m.k].cat==='fenda'||m.k==='javali')glow(Math.round(m.x+ox)+m.dir*3,Math.round(m.y+oy)-A.ay+(m.k==='guardiao'?14:9),m.k==='guardiao'?16:6,m.k==='guardiao'?'#ff4fd0':'#ff3040',.3+.4*night)}
 for(const p of map.portals){const X=p.x+ox,Y=p.y+oy,kk=p.st==='crack'?Math.min(1,p.t/1.2):p.s;lx.strokeStyle=rgba('#ff3b7a',.6*kk);lx.lineWidth=1;
  for(const c of p.cracks){lx.beginPath();for(let i=0;i<c.length;i++){const[a,b]=c[i];i?lx.lineTo(X+a*kk*1.4,Y+b*kk*1.4):lx.moveTo(X,Y)}lx.stroke()}
  if(p.s>0){glow(X,Y-18,30*p.s,'#ff2f6e',.45);glow(X,Y-18,12*p.s,'#d27bff',.5)}}
 for(const o of map.objs){if(!inV(o.x,o.y))continue;const X=o.x+ox,Y=o.y+oy;
  if(o.shrine)glow(X,Y-40+Math.sin(time*2)*2,16,'#7fe8ff',.55);
  if(o.torch){const fy=Y+(o.ty||-27);for(let i=0;i<3;i++){const h=[5,4,2][i]+Math.floor(Math.random()*2);lx.fillStyle=['#ff5a1a','#ff9a3c','#ffe08a'][i];lx.fillRect(Math.round(X)-1+(i?Math.round(Math.random()*.6):0),Math.round(fy)+1-h,3-i,h)}glow(X,fy-1,8,'#ffb050',.6)}
  if(o.glow)glow(X,Y-9,10,o.glow,.45);if(o.exitPortal)glow(X,Y-18,22,o.col,.4);if(o.forge)glow(X,Y-8,14,'#ff8a3a',.5)}
 for(const n of map.nodes)if(n.full&&n.kind==='erva'&&inV(n.x,n.y))glow(n.x+ox,n.y+oy-8,7,'#8ff3ff',.35+.15*Math.sin(time*3+n.x));
 for(const d of map.drops)if(d.kind==='item'&&d.item.rar>=1&&inV(d.x,d.y)){const c=RAR[d.item.rar].c;glow(d.x+ox,d.y+oy-4,8,c,.6);if(d.item.rar>=2){lx.fillStyle=rgba(c,.35);lx.fillRect(Math.round(d.x+ox),Math.round(d.y+oy)-30,1,26)}}
 for(const p of projs){const X=p.x+ox,Y=p.y+oy;if(p.kind==='orb'){glow(X,Y,5,plAff(),.9);lx.fillStyle='#ffffff';lx.fillRect(Math.round(X),Math.round(Y),1,1)}if(p.kind==='morb'){glow(X,Y,5,'#ff4fd0',.9);lx.fillStyle='#ffd9f6';lx.fillRect(Math.round(X)-1,Math.round(Y)-1,2,2)}}
 for(const f of fx){const X=f.x+ox,Y=f.y+oy,k=f.life/f.max;
  if(f.t==='slash'){const sw=(1-k)*2.2-1.1,b=f.ang;lx.strokeStyle=rgba(f.c,.9*k);lx.lineWidth=2;lx.beginPath();lx.arc(X,Y,f.r,b+sw-.9,b+sw+.5);lx.stroke();lx.strokeStyle=rgba('#ffffff',.8*k);lx.lineWidth=1;lx.beginPath();lx.arc(X,Y,f.r-1,b+sw-.6,b+sw+.3);lx.stroke()}
  else if(f.t==='ring'){const r=f.r*(1-k*k*.9+.1);lx.strokeStyle=rgba(f.c,.9*k);lx.lineWidth=2;lx.beginPath();lx.ellipse(X,Y,r,r*.5,0,0,6.283);lx.stroke();glow(X,Y,r,f.c,.25*k)}
  else if(f.t==='pillar'){const w=Math.max(1,Math.round(10*k));lx.fillStyle=rgba(f.c,.55*k);lx.fillRect(Math.round(X-w/2),0,w,Y);lx.fillStyle=rgba('#ffffff',.6*k);lx.fillRect(Math.round(X-w/4),0,Math.max(1,w/2),Y);glow(X,Y-6,40,f.c,.5*k)}
  else if(f.t==='quake'){lx.strokeStyle=rgba(f.c,.8*k);lx.lineWidth=1;lx.beginPath();lx.ellipse(X,Y,14*(1.3-k),6*(1.3-k),0,0,6.283);lx.stroke()}
  else if(f.t==='arrowfall'){lx.strokeStyle=rgba('#ffffff',.9);lx.beginPath();lx.moveTo(X,Y-24*k);lx.lineTo(X,Y-24*k-6);lx.stroke();if(k<.3)glow(X,Y,4,plAff(),.6)}
  else if(f.t==='meteor'){const h=(k)*110;glow(X+h*.4,Y-h,10,'#ff8a4a',.9);lx.fillStyle='#ffe08a';lx.fillRect(Math.round(X+h*.4)-1,Math.round(Y-h)-1,3,3);for(let i=1;i<6;i++){lx.fillStyle=rgba('#ff6a2a',.5-i*.08);lx.fillRect(Math.round(X+(h+i*6)*.4),Math.round(Y-h-i*6),2,2)}}
 }
 for(const p of parts){const a=Math.min(1,p.life/p.max*1.5);if(p.add){lx.globalCompositeOperation='lighter';lx.fillStyle=rgba(p.c,a)}else{lx.globalCompositeOperation='source-over';lx.fillStyle=rgba(p.c,a*.85)}lx.fillRect(Math.round(p.x+ox),Math.round(p.y+oy),p.sz,p.sz)}
 lx.globalCompositeOperation='source-over';
 const vg=lx.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*.35,VW/2,VH/2,Math.max(VW,VH)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,`rgba(0,0,8,${.25+.25*night})`);lx.fillStyle=vg;lx.fillRect(0,0,VW,VH);
 if(pl.hp<ST.mhp*.3&&!pl.dead){lx.fillStyle=`rgba(160,0,20,${.12+.08*Math.sin(time*5)})`;lx.fillRect(0,0,VW,VH)}
 // tela final
 ctx.imageSmoothingEnabled=false;ctx.drawImage(lo,0,0,VW*SC,VH*SC);
 ctx.textAlign='center';ctx.lineJoin='round';const fs=Math.round(12*DPR);
 const label=(x,y,parts,size=fs,w=700)=>{ctx.font=`${w} ${size}px Inter,system-ui,sans-serif`;const ws=parts.map(p=>ctx.measureText(p[0]).width),tot=ws.reduce((a,b)=>a+b,0);let cx=x-tot/2;ctx.textAlign='left';ctx.lineWidth=3*DPR;ctx.strokeStyle='rgba(5,8,7,.9)';
  parts.forEach((p,i)=>{ctx.strokeText(p[0],cx,y);ctx.fillStyle=p[1];ctx.fillText(p[0],cx,y);cx+=ws[i]});ctx.textAlign='center'};
 if(!pl.dead){label((pl.x+ox)*SC,(pl.y+oy-39)*SC,[[RANKS[rankOf(S.lvl)]+' ',RANKC[rankOf(S.lvl)]],[S.name,'#fff6df']]);if(S.cos.title)label((pl.x+ox)*SC,(pl.y+oy-39)*SC-fs*1.15,[[COSM[S.cos.title].n,'#ffb347']],Math.round(10*DPR),600)}
 for(const b of map.bots)if(inV(b.x,b.y))label((b.x+ox)*SC,(b.y+oy-39)*SC,[[RANKS[b.rank]+' ',RANKC[b.rank]],[b.name,'#cdd6d0']]);
 for(const n of map.npcs){const D=NPCDEF[n.id],X=(n.x+ox)*SC,Y=(n.y+oy-39)*SC;label(X,Y,[[D.n,'#ffe9b8']]);label(X,Y+fs*1.05,[[D.role,'#a9b8ae']],Math.round(10*DPR),600);
  const mk2=npcMarker(n.id);if(mk2){const bob=Math.sin(time*4)*3*DPR;label(X,Y-fs*1.2+bob,[[mk2[0],mk2[1]]],Math.round(20*DPR),800)}}
 for(const p of map.portals)if(p.s>0){const X=(p.x+ox)*SC,Y=(p.y+oy-42)*SC;label(X,Y,[[`Portal rank ${RANKS[p.rank]}`,'#ff8ab5']]);if(p.st==='open'){const s=Math.max(0,Math.ceil(p.life));label(X,Y+fs*1.1,[[`transborda em ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`,'#d9a9c0']],Math.round(10*DPR),600)}}
 for(const o of map.objs)if(o.exitPortal)label((o.x+ox)*SC,(o.y+oy-42)*SC,[[o.label,'#dff8ff']]);
 for(const e of map.exits){const X=(clamp(e.x+e.w/2,14,map.W-14)+ox)*SC,Y=(e.y+e.h/2+oy)*SC;label(X+(e.x<10?40:-40)*DPR,Y,[[(e.x<10?'← ':'')+e.label+(e.x<10?'':' →'),'#e9e2cf']],Math.round(11*DPR),600)}
 if(map.id==='city'){label((384+ox)*SC,(316+oy)*SC,[['Cristal do Protetor','#a9f2ff']],Math.round(10*DPR),600)}
 if(interact&&!pl.dead)label((interact.x+ox)*SC,(interact.y+oy)*SC-fs*(interact.type==='npc'?2.4:0),[[(isTouch?'':'E · ')+interact.label,'#ffffff']],Math.round(12*DPR),700);
 if(gather){const X=(pl.x+ox)*SC,Y=(pl.y+oy-46)*SC,w=40*DPR;ctx.fillStyle='rgba(0,0,0,.7)';ctx.fillRect(X-w/2,Y,w,5*DPR);ctx.fillStyle='#8ff3ff';ctx.fillRect(X-w/2,Y,w*gather.t/gather.dur,5*DPR)}
 for(const t of texts){const a=1-Math.max(0,t.t-.55)/.4,sz=Math.round((t.big?19:14)*DPR*(t.t<.08?1.3:1));ctx.globalAlpha=clamp(a,0,1);ctx.font=`800 ${sz}px Inter,system-ui,sans-serif`;const X=(t.x+ox)*SC,Y=(t.y+oy-t.t*22)*SC;ctx.lineWidth=4*DPR;ctx.strokeStyle='#120a10';ctx.strokeText(t.str,X,Y);ctx.fillStyle=t.col;ctx.fillText(t.str,X,Y)}
 ctx.globalAlpha=1;
 const boss=map.mons.find(m=>m.boss&&!m.dead&&m.st!=='idle'&&m.st!=='return');
 if(boss){const w=Math.min(cv.width*.6,520*DPR),X=(cv.width-w)/2,Y=cv.height-(isTouch?190:86)*DPR;ctx.fillStyle='rgba(8,4,10,.8)';ctx.fillRect(X-2*DPR,Y-2*DPR,w+4*DPR,14*DPR);ctx.fillStyle='#ff3b6b';ctx.fillRect(X,Y,w*Math.max(0,boss.hp)/boss.mhp,10*DPR);
  ctx.font=`700 ${Math.round(13*DPR)}px Inter,sans-serif`;ctx.textAlign='center';ctx.lineWidth=3*DPR;ctx.strokeStyle='#000';ctx.strokeText(MONS[boss.k].n,cv.width/2,Y-6*DPR);ctx.fillStyle='#ffd9e4';ctx.fillText(MONS[boss.k].n,cv.width/2,Y-6*DPR)}
 if(joy){const x0=joy.x0*DPR,y0=joy.y0*DPR;ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=2*DPR;ctx.beginPath();ctx.arc(x0,y0,40*DPR,0,6.283);ctx.stroke();ctx.fillStyle='rgba(127,232,255,.45)';ctx.beginPath();ctx.arc(x0+joy.vx*40*DPR,y0+joy.vy*40*DPR,16*DPR,0,6.283);ctx.fill()}
 if(fadeA>0){ctx.fillStyle=`rgba(5,6,10,${fadeA})`;ctx.fillRect(0,0,cv.width,cv.height)}
}

/* ===== Laço ===== */
let last=performance.now(),hudT=0;
function loop(now){
 let dt=Math.min(.05,(now-last)/1000);last=now;
 if(hitstop>0){hitstop-=dt;dt*=.06}
 requestAnimationFrame(loop);
 try{if(running&&!paused())update(dt);
 render();hudT-=dt;if(hudT<=0&&running){hudT=.1;uiHUD()}}catch(e){if(!loop.err){loop.err=1;console.error(e)}}
}
function startGame(){
 refreshRepeatables();makePlayer();
 map=getMap(S.map==='field'?'field':'city');
 const p=S.pos&&!hitSolid(map,S.pos.x,S.pos.y,5)?S.pos:map.spawn;pl.x=p.x;pl.y=p.y;camX=pl.x-VW/2;camY=pl.y-VH/2;
 running=true;checkLevelQuest();checkAch();uiAll();areaBanner(map.name);saveSoon();
 if(!window._repT)window._repT=setInterval(()=>{if(running){refreshRepeatables();uiTracker()}},60000);
}
