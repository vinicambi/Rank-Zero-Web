/* Rank Zero — interface: tela inicial, cenas, HUD, menu de status, toque/teclado e fim de capítulo. */
'use strict';
let modo='titulo';
const el=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- avisos ---------- */
function toast(txt){const box=el('toasts'),d=document.createElement('div');d.className='toast';d.textContent=txt;box.appendChild(d);
  while(box.children.length>3)box.firstChild.remove();setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),400)},2600)}

/* ---------- cenas ---------- */
let cena=null;const pg=el('pt').getContext('2d');
function rodarCena(id,depois){rodarPassos(CENAS[id](),depois)}
function rodarPassos(steps,depois){cena={steps,i:-1,depois,txt:'',shown:0,wait:false,choices:false};modo='cena';el('cena').hidden=false;el('hud').classList.add('off');avancar()}
function texto(t){return t.replace(/\{nome\}/g,G.name)}
function avancar(){
  if(!cena||cena.wait||cena.choices)return;
  if(cena.shown<cena.txt.length){cena.shown=cena.txt.length;el('ctxt').textContent=cena.txt;return}
  cena.i++;const st=cena.steps[cena.i];
  if(!st){fimCena();return}
  if(st.bg!==undefined){cenaBg=st.bg;el('cbox').hidden=true;return avancar()}
  if(st.do){if(typeof st.do==='function'){st.do();return avancar()}acaoCena(st.do);return}
  el('cbox').hidden=false;el('cname').textContent=st.nome||'';el('cname').hidden=!st.nome;
  portrait(pg,st.who||'narrador',now());el('cport').classList.toggle('narr',st.who==='narrador');
  cena.txt=texto(st.txt);cena.who=st.who;cena.shown=0;el('ctxt').textContent='';
  const ch=el('cchoices');ch.textContent='';cena.choices=false;
  if(st.choices){cena.choices=true;cena.shown=cena.txt.length;el('ctxt').textContent=cena.txt;
    for(const c of st.choices){const b=document.createElement('button');b.type='button';b.textContent=c.label;b.addEventListener('click',e=>{e.stopPropagation();cena.choices=false;c.fn();avancar()});ch.appendChild(b)}}
  play('talk')}
function acaoCena(k){const c0=cena,go=ms=>{c0.wait=true;setTimeout(()=>{if(cena===c0){c0.wait=false;avancar()}},ms)};el('cbox').hidden=true;
  if(k==='cristal'){G.cristal=true;flash=.9;shake(.5);play('awaken');go(900)}
  else if(k==='noite'){G.night=true;flash=.3;shake(.8);play('boss');go(900)}
  else if(k==='flash'){flash=.9;play('lvl');go(600)}
  else if(k==='dia'){G.night=false;flash=.5;go(500)}
  else if(k==='forja'){let n=0;const t=setInterval(()=>{play('smash');shake(.2);const sx=isoX(13.5,6.5),sy=isoY(13.5,6.5)-20*Z;for(let i=0;i<14;i++)parts.push(P(sx,sy,rand(-160,160),rand(-220,-40),rand(.3,.6),rand(2,4),i%2?GOLD:'#ff9b3d',500));if(++n>=3)clearInterval(t)},280);go(1000)}
  else if(k==='status'){cena.wait=true;el('sistema').hidden=false;el('sisnome').textContent=G.name;play('quest')}
  else go(10)}
el('sistema').addEventListener('click',()=>{el('sistema').hidden=true;if(cena){cena.wait=false;avancar()}});
function fimCena(){const cb=cena.depois;cena=null;cenaBg=null;el('cena').hidden=true;el('hud').classList.remove('off');if(modo==='cena')modo='jogo';if(cb)cb();salvar()}
el('cena').addEventListener('click',()=>{audio();avancar()});
el('cpular').addEventListener('click',e=>{e.stopPropagation();if(!cena||cena.choices)return;cena.wait=false;
  for(let i=cena.i+1;i<cena.steps.length;i++){const st=cena.steps[i];
    if(st.choices){cena.i=i-1;cena.txt='';cena.shown=0;avancar();return}
    if(st.do){if(typeof st.do==='function')st.do();else if(st.do==='cristal')G.cristal=true;else if(st.do==='noite')G.night=true;else if(st.do==='dia')G.night=false}}
  el('sistema').hidden=true;fimCena()});
const VOZ={narrador:440,aurel:660,morvath:150,orin:300,heroi:520,bento:380,mara:470,lia:780,guardiao:130};
function tickCena(dt){if(!cena||cena.shown>=cena.txt.length)return;const a=Math.floor(cena.shown);cena.shown=Math.min(cena.txt.length,cena.shown+dt*48);const b=Math.floor(cena.shown);
  el('ctxt').textContent=cena.txt.slice(0,b);if(Math.floor(b/2)>Math.floor(a/2)&&/\S/.test(cena.txt[b-1]||''))play('blip',VOZ[cena.who]||480)}

/* ---------- tela inicial ---------- */
let salvo=lerLocal();
function atualizarTitulo(){el('bcont').hidden=!salvo;if(salvo){el('bcont').textContent=`Continuar (${salvo.name}, nível ${salvo.lvl})`}}
el('bnovo').addEventListener('click',()=>{audio();play('ui');if(salvo){el('tmain').hidden=true;el('tconf').hidden=false}else{el('tmain').hidden=true;el('tnome').hidden=false;el('nome').focus()}});
el('bsim').addEventListener('click',()=>{play('ui');el('tconf').hidden=true;el('tnome').hidden=false;el('nome').focus()});
el('bnao').addEventListener('click',()=>{play('ui');el('tconf').hidden=true;el('tmain').hidden=false});
el('tnome').addEventListener('submit',e=>{e.preventDefault();audio();
  const nome=(el('nome').value||'').replace(/[^\p{L}\p{N} ]/gu,'').trim().slice(0,12)||'Ren';
  G=novoEstado(nome);for(const k in MAPS)delete MAPS[k];setWeapon(0);loadMap('vale');hero.hp=ST.maxHp();
  el('titulo').hidden=true;modo='jogo';rodarCena('abertura',()=>{toast(OBJETIVO[G.q.main]())});salvar()});
el('bcont').addEventListener('click',()=>{audio();play('ui');carregar(salvo);el('titulo').hidden=true;el('hud').classList.remove('off');modo='jogo';
  banner={txt:M.name.toUpperCase(),t:0,small:true};setTimeout(()=>toast(OBJETIVO[G.q.main]()),600)});

/* ---------- HUD ---------- */
const H$={lv:el('lv'),hpb:el('hpb'),hpt:el('hpt'),xpb:el('xpb'),xpt:el('xpt'),ring:el('ring'),quest:el('quest'),side:el('side'),gold:el('gold'),pot:el('potn'),nm:el('hname'),act:el('act'),actl:el('actl'),menu:el('bmenu'),bb:el('bossbar'),bbf:el('bossfill'),bbt:el('bosstxt'),pb:el('potb')};
const skEls=[0,1,2].map(i=>el('sk'+i));const cache={};
function setT(k,node,v){if(cache[k]!==v){cache[k]=v;node.textContent=v}}
function hud(){
  setT('lv',H$.lv,G.lvl);setT('nm',H$.nm,G.name);
  const mh=ST.maxHp();H$.hpb.style.width=(hero.hp/mh*100).toFixed(1)+'%';setT('hp',H$.hpt,Math.ceil(hero.hp)+' / '+mh);
  const xp=G.xp/need(G.lvl)*100;H$.xpb.style.width=xp.toFixed(1)+'%';H$.ring.style.setProperty('--x',xp.toFixed(1));setT('xp',H$.xpt,'XP '+Math.floor(xp)+'%');
  setT('q',H$.quest,OBJETIVO[G.q.main]());
  const sd=[];if(G.q.side.mara===1)sd.push(`Chifres para a Mara: ${Math.min(8,G.items.chifre||0)}/8`);if(G.q.side.lia===1)sd.push(`Flores para a Lia: ${Math.min(5,G.items.flor||0)}/5`);
  setT('sd',H$.side,sd.join(' · '));H$.side.hidden=!sd.length;
  setT('g',H$.gold,G.gold);setT('p',H$.pot,G.potions);setT('pb',H$.pb,G.potions);
  H$.menu.classList.toggle('dot',G.pts>0);
  const o=modo==='jogo'?maisPerto():null;H$.act.hidden=!o;if(o)setT('act',H$.actl,o.label);
  H$.bb.hidden=!(bossBarOn&&boss&&!boss.dead);if(boss&&bossBarOn){H$.bbf.style.width=(Math.max(0,boss.hp)/boss.max*100).toFixed(1)+'%';H$.bb.classList.toggle('raiva',!!boss.raiva)}
  skEls.forEach((b,i)=>{const on=skillOn(i),c=b.querySelector('.cd'),cd=on?cds[i]:0,full=CDB[i]*(1-ST.cdr());
    b.classList.toggle('lock',!on);c.style.setProperty('--p',on?(cd/full*100).toFixed(1)+'%':'0%');
    const t=!on?(SKILLS[i].nivel?'Nv '+SKILLS[i].nivel:'?'):cd>0?Math.ceil(cd)+'':'';setT('c'+i,c,t);b.classList.toggle('ready',on&&cd<=0)})}

/* ---------- menu de status ---------- */
function abrirMenu(){if(modo!=='jogo')return;play('ui');modo='menu';el('menu').hidden=false;montarMenu()}
function fecharMenu(){el('menu').hidden=true;if(modo==='menu')modo='jogo';salvar()}
function montarMenu(){
  const a=G.attr,box=el('mbody');
  box.innerHTML=`
  <section class="mhead"><div class="rank">0</div><div><h3>${esc(G.name)}</h3><p>Rank <b>Zero</b> · Coração da Aurora · Nível ${G.lvl}</p>
    <div class="mxp"><i style="width:${(G.xp/need(G.lvl)*100).toFixed(1)}%"></i></div><small>${G.xp} / ${need(G.lvl)} XP para o próximo nível</small></div></section>
  <section><h4>Atributos <span class="pts">${G.pts} ponto${G.pts===1?'':'s'} para distribuir</span></h4>
    ${ATRIB.map(t=>`<div class="attr"><div><b>${t.nome}</b><small>${t.desc}</small></div><span class="val">${a[t.id]}</span><button type="button" data-a="${t.id}" ${G.pts?'':'disabled'} aria-label="Aumentar ${t.nome}">+</button></div>`).join('')}
    <div class="derived"><span>Vida <b>${ST.maxHp()}</b></span><span>Ataque <b>${Math.round(ST.atk())}</b></span><span>Magia <b>${Math.round(ST.mag())}</b></span><span>Crítico <b>${Math.round(ST.crit()*100)}%</b></span><span>Recarga <b>-${Math.round(ST.cdr()*100)}%</b></span></div></section>
  <section><h4>Habilidades</h4>${SKILLS.map((s,i)=>`<div class="skl ${skillOn(i)?'':'off'}"><b>${s.nome}</b><small>${skillOn(i)?s.desc:(s.nivel?'Libera no nível '+s.nivel:s.como)}</small></div>`).join('')}</section>
  <section><h4>Itens</h4><div class="inv">
    <span>Ouro <b>${G.gold}</b></span><span>Poções de Luz <b>${G.potions}</b></span><span>Arma <b>${G.weapon?'Espada da Alvorada':'Espada de Ferro'}</b></span>
    ${G.items.chifre?`<span>Chifres de diabrete <b>${G.items.chifre}</b></span>`:''}${G.items.flor?`<span>Flores da Aurora <b>${G.items.flor}</b></span>`:''}</div></section>
  <section><h4>Missões</h4><p class="qm">${esc(OBJETIVO[G.q.main]())}</p>
    ${G.q.side.mara?`<p class="qs ${G.q.side.mara===2?'ok':''}">Mara, a ferreira: 8 chifres de diabrete ${G.q.side.mara===2?'(concluída)':`(${Math.min(8,G.items.chifre||0)}/8)`}</p>`:''}
    ${G.q.side.lia?`<p class="qs ${G.q.side.lia===2?'ok':''}">Lia: 5 Flores da Aurora ${G.q.side.lia===2?'(concluída)':`(${Math.min(5,G.items.flor||0)}/5)`}</p>`:''}</section>`;
  box.querySelectorAll('[data-a]').forEach(b=>b.addEventListener('click',()=>{if(G.pts<=0)return;const k=b.dataset.a;G.attr[k]++;G.pts--;if(k==='vit')hero.hp+=10;play('ui');montarMenu()}))}
el('bmenu').addEventListener('click',abrirMenu);el('mclose').addEventListener('click',fecharMenu);
el('bsave').addEventListener('click',()=>{salvar();toast('Jogo salvo')});

/* ---------- fim do capítulo ---------- */
function mostrarFimCapitulo(){modo='fim';el('fim').hidden=false;el('fstats').textContent=`${G.name} · nível ${G.lvl} · ${G.kills} monstros derrotados · ${G.gold} de ouro`;play('lvl')}
el('fcont').addEventListener('click',()=>{el('fim').hidden=true;modo='jogo';salvar()});

/* ---------- controles ---------- */
const keys={},MOVEK=['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'];
addEventListener('keydown',e=>{if(e.target&&e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();
  if(MOVEK.includes(k)){if(k.startsWith('arrow'))e.preventDefault();keys[k]=true;audio();return}
  if(modo==='cena'&&(k===' '||k==='enter')){e.preventDefault();avancar();return}
  if(modo==='menu'&&(k==='escape'||k==='m')){fecharMenu();return}
  if(modo!=='jogo'||e.repeat)return;
  const s={'1':0,'2':1,'3':2}[k];if(s!==undefined){skill(s);return}
  if(k==='q')usarPocao();else if(k==='m'||k==='tab'){e.preventDefault();abrirMenu()}else if(k==='e'||k===' '){e.preventDefault();const o=maisPerto();if(o)interagir(o);else atacarPerto()}});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
const joyEl=el('joy'),knob=el('knob');let joy=null,joyId=null;
function joyMove(e){const r=joyEl.getBoundingClientRect(),R=r.width/2;let dx=e.clientX-(r.left+R),dy=e.clientY-(r.top+R);const l=Math.hypot(dx,dy);if(l>R*.62){dx*=R*.62/l;dy*=R*.62/l}
  knob.style.transform=`translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`;joy={x:dx/(R*.62),y:dy/(R*.62)}}
joyEl.addEventListener('pointerdown',e=>{e.preventDefault();audio();joyId=e.pointerId;try{joyEl.setPointerCapture(e.pointerId)}catch(_){}joyEl.classList.add('on');joyMove(e)});
joyEl.addEventListener('pointermove',e=>{if(e.pointerId===joyId)joyMove(e)});
const joyEnd=e=>{if(e.pointerId!==joyId)return;joyId=null;joy=null;knob.style.transform='';joyEl.classList.remove('on')};
joyEl.addEventListener('pointerup',joyEnd);joyEl.addEventListener('pointercancel',joyEnd);joyEl.addEventListener('lostpointercapture',joyEnd);
function moveInput(){if(modo!=='jogo')return null;let x=0,y=0;if(joy){x=joy.x;y=joy.y}else{x=(keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0);y=(keys.arrowdown||keys.s?1:0)-(keys.arrowup||keys.w?1:0)}
  const m=Math.hypot(x,y);if(m<.2)return null;return {x:x/m,y:y/m,m:Math.min(1,m)}}
function atacarPerto(){const t=hero.target&&!hero.target.dead?hero.target:nearest(9);if(t){hero.target=t;hero.goal=null;hero.path=[]}}
skEls.forEach((b,i)=>b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();skill(i)}));
skEls.forEach((b,i)=>b.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();skill(i)}}));
el('atk').addEventListener('pointerdown',e=>{e.preventDefault();audio();if(modo==='jogo')atacarPerto()});
el('pot').addEventListener('pointerdown',e=>{e.preventDefault();audio();if(modo==='jogo')usarPocao()});
el('act').addEventListener('pointerdown',e=>{e.preventDefault();audio();const o=maisPerto();if(o&&modo==='jogo')interagir(o)});
el('mute').addEventListener('click',()=>{audio();muted=!muted;const b=el('mute');b.classList.toggle('off',muted);b.setAttribute('aria-label',muted?'Som desligado':'Som ligado')});
cv.addEventListener('pointerdown',e=>{
  audio();if(modo!=='jogo')return;
  const b=cv.getBoundingClientRect(),px=e.clientX-b.left-W/2+camX,py=e.clientY-b.top-H/2+camY,s=SC(),h=hero;
  let best=null,bd=1e9;
  for(const m of mobs){if(m.dead||m.spawn>0)continue;const sc2=s*(m.d.escala||1),mx=isoX(m.x,m.y),my=isoY(m.x,m.y)-m.r*1.1*sc2,d=Math.hypot(px-mx,py-my);if(d<m.r*1.8*sc2+20&&d<bd){bd=d;best=m}}
  if(best){h.target=best;h.goal=null;h.path=[];return}
  for(const o of interagiveis()){const ox=isoX(o.x,o.y),oy=isoY(o.x,o.y)-30*Z;if(Math.hypot(px-ox,py-oy)<34*Z){h.target=null;h.goal=o;h.path=pathTo(h.x,h.y,o.x,o.y,1);return}}
  const a=px/(TW/2),c=py/(TH/2),gx=(a+c)/2,gy=(c-a)/2;
  if(solid(gx,gy))return;
  h.target=null;h.goal=null;h.path=pathTo(h.x,h.y,gx,gy,0);fx.push({k:'click',x:Math.floor(gx)+.5,y:Math.floor(gy)+.5,t:0,d:.35})});

/* ---------- mini-mapa ---------- */
const mm=el('mm'),mmc=mm.getContext('2d');let mmBase=null;
const MMO=[null,'#1f6e3a','#2a1838','#8d8aa0','#2f8f4a','#e0505a','#e0505a','#7fe9ff','#ff5cf0','#b05cff','#ffe9a8','#120c22','#ffc83d','#6a6a80','#ff9b3d','#bfe9ff'];
function buildMini(){mmBase=document.createElement('canvas');mmBase.width=M.w;mmBase.height=M.h;const g=mmBase.getContext('2d');
  for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++){const i=MI(M,x,y);g.fillStyle=MMO[M.ob[i]]||FLOOR_COL[M.fl[i]];g.fillRect(x,y,1,1)}}
function drawMini(T){if(!mmBase)return;const w=240,h=124;if(mm.width!==w){mm.width=w;mm.height=h}
  mmc.setTransform(1,0,0,1,0,0);mmc.clearRect(0,0,w,h);const D=Math.max(M.w,M.h),sc=(h*2-8)/(D*1.414);
  mmc.setTransform(1,0,0,1,w/2,2);mmc.scale(1,.5);mmc.rotate(Math.PI/4);mmc.scale(sc,sc);
  mmc.imageSmoothingEnabled=false;mmc.drawImage(mmBase,0,0);
  if(M.dark){mmc.fillStyle='rgba(0,0,0,.35)';mmc.fillRect(0,0,M.w,M.h)}
  mmc.fillStyle='#ff3b5c';for(const m of mobs)if(!m.dead)mmc.fillRect(m.x-(m.boss?1.5:.5),m.y-(m.boss?1.5:.5),m.boss?3:1,m.boss?3:1);
  mmc.fillStyle='#ffd23d';for(const n of M.npcs)mmc.fillRect(n.x-1,n.y-1,2,2);
  mmc.fillStyle=Math.floor(T*4)%2?'#ffffff':GOLD;mmc.fillRect(hero.x-1.2,hero.y-1.2,2.4,2.4)}

function resize(){DPR=Math.min(2,devicePixelRatio||1);const b=cv.getBoundingClientRect();W=b.width;H=b.height;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);
  const nz=clamp(Math.min(H/600,W/520),.62,1.15);if(Math.abs(nz-Z)>.01||!TILES.length||TILES[0][0].width!==Math.ceil((TW+2)*DPR)){Z=nz;TW=Math.round(64*Z);TH=TW/2;buildTiles()}
  const ps=Math.round(96*Math.min(2,DPR));const pc=el('pt');if(pc.width!==ps){pc.width=ps;pc.height=ps}}
