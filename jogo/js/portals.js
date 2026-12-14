'use strict';
/* Rank Zero vitrine: Associação dos Caçadores, rank e portais.
   O caçador pega um contrato no quadro da Associação e um portal se abre no campo.
   O portal leva a uma masmorra instanciada (dungeon.js); concluir dá pontos de rank
   (F, E, D, C, B, A, S) conforme a nota do cronômetro. */

const RANKS=[{r:'F',rp:0,c:'#c8d0cc'},{r:'E',rp:100,c:'#6fe06f'},{r:'D',rp:300,c:'#4ab8ff'},{r:'C',rp:700,c:'#b06aff'},{r:'B',rp:1500,c:'#ff8a3a'},{r:'A',rp:3000,c:'#ff4a5a'},{r:'S',rp:6000,c:'#ffd24a'}];
const HUNT={rp:0,closed:0,best:{},maps:{}};
const rankIdx=()=>{let i=0;RANKS.forEach((R,j)=>{if(HUNT.rp>=R.rp)i=j});return i};
/* um contrato por rank de portal: monstros, chefe, força e recompensa */
const PTIER=[
 {kinds:['teal','pink'],boss:'tealK',bn:'Rei slime',hp:1,atk:8,rp:40,xp:70,co:20},
 {kinds:['pink','lava'],boss:'lavaK',bn:'Rei de lava',hp:1.7,atk:11,rp:70,xp:120,co:35},
 {kinds:['lava','void'],boss:'voidK',bn:'Rei do vazio',hp:2.6,atk:15,rp:120,xp:200,co:55},
 {kinds:['void','ice'],boss:'iceK',bn:'Rei de gelo',hp:3.8,atk:20,rp:200,xp:320,co:80},
 {kinds:['ice','lava','void'],boss:'voidK',bn:'Rei do vazio ancestral',hp:5.5,atk:26,rp:320,xp:500,co:120},
 {kinds:['void','lava','ice'],boss:'lavaK',bn:'Coração de lava',hp:8,atk:33,rp:500,xp:800,co:180},
 {kinds:['void','ice','lava'],boss:'voidK',bn:'Senhor do portal',hp:12,atk:42,rp:800,xp:1300,co:260}];
/* um portal por mapa, fixo, com história: cada contrato desce uma camada da mesma fenda.
   Quando chegarem mapas novos, cada um entra aqui com o próprio portal e as próprias camadas. */
const MAPS={lago:{n:'Bosque do Lago Velho',rift:{x:560,y:340,n:'Fenda do Lago Velho'},
 lore:'Aqui se abriu a primeira fenda do reino. A Associação dos Caçadores ergueu o posto de contratos ao lado dela e vigia cada camada que desperta. Ninguém sabe o que existe no fundo.',
 layers:[
  {n:'O Musgo',t:'Os primeiros caçadores só acharam slimes. Mas no fundo da sala um deles usava coroa. Alguém o coroou.'},
  {n:'As Brasas',t:'Mais fundo, o chão esquenta. As coroas são forjadas aqui, numa lava que não existe no nosso mundo.'},
  {n:'O Eco',t:'As paredes repetem vozes de caçadores que nunca voltaram. A Associação jura que são só ecos.'},
  {n:'O Frio',t:'O gelo guarda corpos de outra época, com armaduras que levam o brasão da antiga Associação.'},
  {n:'A Raiz',t:'A fenda não foi aberta de fora para dentro. Foi aberta daqui de baixo, há séculos.'},
  {n:'O Coração',t:'Um coração bate no centro das brasas. A cada batida, um portal se abre em algum mapa do reino.'},
  {n:'O Senhor',t:'Ele te reconhece. Diz que todo caçador de rank zero já esteve aqui antes, e que você também vai voltar.'}],
 /* história do mapa: quem pede ajuda e como termina. Textos provisórios, prontos para a história definitiva. */
 story:{by:'Conselho de Lago Velho',who:'Regente Aldric',
  letter:'Ao caçador enviado pela Associação: a Fenda do Lago Velho cresce a cada lua. A guarda do Conselho desceu três vezes e não voltou. Nossos magos não conseguem fechá-la por fora: o que a mantém aberta está lá no fundo. Pedimos que desça camada por camada até o núcleo e destrua a fenda antes que ela engula o bosque.',
  call:'Você chegou ao fundo. Volte à fenda no campo: o núcleo está exposto. Entre nele e destrua a fenda de uma vez.',
  end:'O núcleo se parte com um som de vidro. A fenda se fecha sobre si mesma e o bosque fica em silêncio pela primeira vez em anos. O Conselho escreve seu nome no livro dos seladores. Mas, no mesmo instante, os vigias da Associação mandam notícias: outras fendas se abriram em outros mapas do reino.',
  scar:'No lugar da fenda ficou uma cicatriz. Ela ainda guarda o eco das camadas: dá para descer de novo para treinar e buscar equipamento.',
  rw:{rp:600,xp:1500,co:400}}}};
/* Feira do deserto: mapa de teste vindo do Editor de mapas (exemplo do editor). Textos provisórios. */
MAPS.deserto={n:'Feira do Deserto',ed:'mapas/deserto/',cor:'#ffb45a',rift:{x:640,y:410,n:'Fenda da Areia Rubra'},board:{x:392,y:236},inicio:[390,470],
 spawns:[[120,380],[250,440],[520,450],[690,300],[110,190],[560,205],[300,60]],
 lore:'Uma fenda se abriu na terra vermelha ao lado da feira. Os mercadores não arredam pé: dizem que o calor dela espanta os ladrões.',
 layers:MAPS.lago.layers,
 story:{by:'Guilda dos Mercadores',who:'Mestra Zahra',letter:'Caçador: a fenda ao lado da feira cresce toda noite. Desça até o núcleo e destrua a fenda antes que ela engula o mercado.',
  call:'Você chegou ao fundo. Volte à fenda na terra vermelha e destrua o núcleo.',end:'A fenda se fecha e a areia volta a ser só areia. A feira comemora a noite inteira.',
  scar:'No lugar da fenda ficou uma cicatriz quente. Os ecos das camadas continuam lá para treino.',rw:MAPS.lago.story.rw}};
let MAP='lago';
const RIFT={...MAPS[MAP].rift,st:'dormant',tier:0,t:9};
const BOARD={x:438,y:250};
/* estado da história por mapa: nada = contrato do Conselho, 'core' = missão final, 'done' = fenda destruída */
const riftDone=()=>HUNT.maps[MAP]==='done',allLayers=()=>PTIER.every((_,i)=>HUNT.best[i]!==undefined);
function riftSync(){const m=HUNT.maps[MAP];RIFT.st=m==='done'?'scar':m==='core'?'core':'dormant'}
function acceptFinal(){if(!allLayers()||HUNT.maps[MAP])return;HUNT.maps[MAP]='core';riftSync();closeAssoc();save();snd('boss');
 alertBan('boss','Missão final',`Destrua a ${RIFT.n}`,'O núcleo está exposto: siga a seta e entre nele')}
function destroyRift(){if(RIFT.st!=='core')return;RIFT.st='breaking';RIFT.bt=0;snd('rift');shake=Math.max(shake,6);hero.go=null;hero.tgt=null}
function riftTick(dt){const R_=RIFT;
 if(R_.st==='core'){if(Math.random()<dt*18){const a=rnd(0,TAU);P.push({k:'glow',x:R_.x+Math.cos(a)*14,y:R_.y-22+Math.sin(a)*22,z:0,vx:-Math.cos(a)*18,vy:-Math.sin(a)*22-8,life:.6,max:.6,c:pick(['#ff3a4a','#ffb0a0','#ffffff'])})}
  if(!PORTAL&&hero.st!=='dead'&&Math.hypot(hero.x-R_.x,hero.y-R_.y)<10)destroyRift()}
 else if(R_.st==='breaking'){R_.bt+=dt;shake=Math.max(shake,2+R_.bt*1.5);
  if(Math.random()<dt*40){const a=rnd(0,TAU);P.push({k:'glow',x:R_.x,y:R_.y-22,z:0,vx:Math.cos(a)*rnd(40,140),vy:Math.sin(a)*rnd(40,140)-30,life:.8,max:.8,c:pick(['#ff3a4a','#ffffff','#d8b4ff'])})}
  if(Math.random()<dt*4)FX.push({k:'ring',x:R_.x,y:R_.y,r:4,grow:160,life:.3,max:.3,c:'#ff6a7a'});
  if(R_.bt>2.4)riftEnd()}}
function riftEnd(){const M=MAPS[MAP],S=M.story,w=S.rw,R_=RIFT;HUNT.maps[MAP]='done';riftSync();
 FX.push({k:'ring',x:R_.x,y:R_.y,r:6,grow:420,life:.5,max:.5,c:'#ffffff'});sfx({k:'pillar',x:R_.x,y:R_.y,w:22,max:1.2,c:'255,226,138'});shake=Math.max(shake,8);hitstop=Math.max(hitstop,.12);
 for(let i=0;i<60;i++){const a=rnd(0,TAU);P.push({k:'glow',x:R_.x,y:R_.y-20,z:0,vx:Math.cos(a)*rnd(60,200),vy:Math.sin(a)*rnd(40,160),life:rnd(.7,1.3),max:1.3,c:pick(['#ffe28a','#ffffff','#ff8a9a'])})}
 const r0=rankIdx(),items=[rollItem(6,4),rollItem(6,3),rollRelic(6,2)];HUNT.rp+=w.rp;hero.coins+=w.co;gainXP(w.xp,R_.x,R_.y-30);
 for(const it of items){if(BAG.length<BAG_MAX)BAG.push(it);else{const a=rnd(0,TAU);LOOT.push({x:R_.x,y:R_.y+6,z:0,h:4,vx:Math.cos(a)*30,vy:Math.sin(a)*16,vz:90,t:0,it})}}
 items.forEach((it,i)=>dropSnd(it.r,1+i*.35));alertBan('win','Fenda destruída',R_.n,S.by+' agradece');snd('win');dirty=1;save();qEvent('rank',rankIdx());
 after(1.6,()=>{const box=$('#dgBody');$('#dgTitle').textContent='Fim do capítulo · '+M.n;
  box.innerHTML=`<blockquote class="story"><b>${S.by}</b>${S.end}<i>— ${S.who}</i></blockquote>
  <ul class="dgrw"><li>+${w.rp} pontos de rank</li><li>+${w.xp} EXP</li><li>+${w.co} moedas</li>${items.map(it=>`<li style="color:${RAR[it.r].c}">${it.nome} <small>${RAR[it.r].n}</small></li>`).join('')}</ul>
  ${rankIdx()>r0?`<p class="dgup" style="--c:${RANKS[rankIdx()].c}">Novo rank: <b>${RANKS[rankIdx()].r}</b>!</p>`:''}<p class="note">${S.scar}</p>`;
  $('#dgV').hidden=false;PAUSED=true;setTimeout(()=>$('#dgOk').focus(),0)})}
function riftLook(p){if(p.st==='dormant')return[.45,'#8a7aa8'];if(p.st==='core')return[.85+.07*Math.sin(T*6),'#ff3a4a'];if(p.st==='scar')return[.32,'#5e5670'];
 if(p.st==='breaking'){const k=p.bt/2.4;return[.85+k*.6+Math.sin(T*40)*.08*k,k>.6?'#ffffff':'#ff6a7a']}return null}
let PORTAL=null;
const hexA=(h,a)=>{const n=parseInt(h.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${a})`};

/* ---------- portal de entrada ---------- */
/* o contrato abre uma fenda no campo; dela não sai nada: o caçador entra e a masmorra é só dele */
function rollAff(tier){const n=tier>=5?2:tier>=2?1:0,K=Object.keys(AFFIX),out=[];while(out.length<n){const k=pick(K);if(!out.includes(k))out.push(k)}return out}
function openPortal(tier){if(RIFT.st==='core'||RIFT.st==='breaking')return;if(PORTAL&&PORTAL.st!=='closing'){toast('Já há um portal aberto','Termine ou abandone o atual primeiro','#ff8a8a');return}if(tier>rankIdx()+1||DUN)return;
 const{x,y}=RIFT;
 PORTAL={x,y,tier,T:PTIER[tier],st:'open',t:0,aff:rollAff(tier)};closeAssoc();
 toast(riftDone()?`Eco da camada ${tier+1}`:`${RIFT.n} desperta`,`Camada ${tier+1}: ${MAPS[MAP].layers[tier].n} · siga a seta e entre`,RANKS[tier].c)}
function portalTick(dt){dungeonTick(dt);if(!DUN)riftTick(dt);const p=PORTAL;if(!p)return;p.t+=dt;
 if(p.st==='closing'){if(p.t>1.2)PORTAL=null;return}
 if(DUN)return;
 if(Math.random()<dt*14){const a=rnd(0,TAU);P.push({k:'glow',x:p.x+Math.cos(a)*12,y:p.y-22+Math.sin(a)*20,z:0,vx:-Math.cos(a)*14,vy:-Math.sin(a)*20-6,life:.6,max:.6,c:pick([RANKS[p.tier].c,'#ffffff','#d8b4ff'])})}
 if(p.t>.8&&hero.st!=='dead'&&Math.hypot(hero.x-p.x,hero.y-p.y)<9)enterDungeon()}
function abandonPortal(){const p=PORTAL;if(!p)return;if(DUN){leaveDungeon(false)}PORTAL=null;closeAssoc();toast('Portal abandonado','Nenhuma recompensa','#c8d0cc')}
const onGate=(wx,wy)=>PORTAL&&!DUN&&PORTAL.st==='open'&&Math.abs(wx-PORTAL.x)<13&&wy>PORTAL.y-44&&wy<PORTAL.y+4;

/* ---------- desenho ---------- */
function drawPortalGround(ox,oy){if(DUN)return;const p=PORTAL||RIFT,lk=p===RIFT&&riftLook(p),sc=lk?lk[0]:p.st==='closing'?Math.max(.45,1-p.t/1.2):Math.max(.45,Math.min(1,p.t));
 const x=Math.round(p.x+ox),y=Math.round(p.y+oy);lx.globalAlpha=.45*sc;pixEllipse(x,y,Math.round(16*sc),Math.round(6*sc),'#120a20');lx.globalAlpha=1;
 ellipseRing(x,y,18*sc,7*sc,lk?lk[1]:RANKS[p.tier].c,(p.st==='dormant'||p.st==='scar'?.25:.5)+.3*Math.sin(T*4))}
function drawPortal(p,ox,oy){const dz=p.k===undefined&&!DUN,lk=p===RIFT&&riftLook(p),sc=lk?lk[0]:p.st==='closing'?(dz?Math.max(.45,1-p.t/1.2):Math.max(0,1-p.t/1.2)):dz?Math.max(.45,Math.min(1,p.t)):Math.min(1,p.t);if(sc<=0)return;const col=lk?lk[1]:p.col||RANKS[p.tier].c,x=Math.round(p.x+ox),
 rx=Math.max(1,Math.round(11*sc)),ry=Math.max(1,Math.round(20*sc)),cy=Math.round(p.y+oy-ry-2);
 lx.globalCompositeOperation='lighter';const g=lx.createRadialGradient(x,cy,0,x,cy,ry+12);g.addColorStop(0,hexA(col,.35));g.addColorStop(1,hexA(col,0));lx.fillStyle=g;lx.fillRect(x-ry-12,cy-ry-12,(ry+12)*2,(ry+12)*2);lx.globalCompositeOperation='source-over';
 const red=p===RIFT&&(p.st==='core'||p.st==='breaking');pixEllipse(x,cy,rx+1,ry+1,'#0c0616');pixEllipse(x,cy,rx,ry,red?'#4a0a1a':'#24103e');pixEllipse(x,cy+Math.round(ry*.15),Math.max(1,rx-3),Math.max(1,ry-6),red?'#8a1a2a':'#3a1a5e');
 lx.globalCompositeOperation='lighter';for(let i=0;i<46;i++){const r=((i*37)%46)/46,a=T*(2.2+r)+i*2.4;lx.globalAlpha=.75*(1-r*.4);lx.fillStyle=i%3?col:'#ffffff';lx.fillRect(Math.round(x+Math.cos(a)*rx*r),Math.round(cy+Math.sin(a)*ry*r),1,1)}
 lx.globalAlpha=1;lx.globalCompositeOperation='source-over';ellipseRing(x,cy,rx+1,ry+1,col,1);ellipseRing(x,cy,rx+2,ry+2,'#ffffff',.35+.2*Math.sin(T*5))}
/* seta na borda da tela apontando para o portal fora de vista */
function drawPortalArrow(ox,oy){let gx,gy,gc;if(DUN){const g=dunGoal();if(!g)return;[gx,gy,gc]=g}else{const p=PORTAL&&PORTAL.st!=='closing'?PORTAL:RIFT.st==='core'?RIFT:null;if(!p)return;gx=p.x;gy=p.y;gc=p===RIFT?'#ff3a4a':RANKS[p.tier].c}const x=gx+ox,y=gy-20+oy,m=14;if(x>m&&x<VW-m&&y>m&&y<VH-m)return;
 const cx=VW/2,cy=VH/2,a=Math.atan2(y-cy,x-cx),k=Math.min((VW/2-m)/Math.abs(Math.cos(a)||1e-6),(VH/2-m)/Math.abs(Math.sin(a)||1e-6)),ax=cx+Math.cos(a)*k,ay=cy+Math.sin(a)*k,b=Math.sin(T*6)*1.5;
 const pt=(d,s)=>[Math.round(ax+Math.cos(a)*(d+b)-Math.sin(a)*s),Math.round(ay+Math.sin(a)*(d+b)+Math.cos(a)*s)];
 for(const[c,o]of[['#1a1024',1],[gc,0]]){lx.fillStyle=c;for(let d=-6;d<=4;d++){const w=Math.max(0,(4-d)*.6)+o;for(let s=-w;s<=w;s++){const[px_,py_]=pt(d,s);lx.fillRect(px_,py_,1,1)}}}}
function drawWorldText(ox,oy){ctx.textAlign='center';const lab=(x,y,s,c,sz=4)=>{ctx.font=`800 ${Math.round(SC*sz)}px Inter,system-ui,sans-serif`;ctx.lineWidth=Math.max(2,SC*1.1);ctx.strokeStyle='#1a1024';ctx.strokeText(s,x*SC,y*SC);ctx.fillStyle=c;ctx.fillText(s,x*SC,y*SC)};
 if(DUN){const D=DUN;lab(D.entry.x+ox,D.entry.y+oy-48,D.done?'Saída':'Sair (sem recompensa)','#c8d0cc',3.4);if(D.exitP)lab(D.exitP.x+ox,D.exitP.y+oy-48,'Saída · voltar ao campo','#ffe28a',3.8);
  if(D.chest&&!D.chest.open)lab(D.chest.x+ox,D.chest.y+oy-24,'Baú do chefe','#ffe28a',3.8);return}
 const near=Math.hypot(hero.x-BOARD.x,hero.y-BOARD.y)<70;lab(BOARD.x+ox,BOARD.y+oy-30,near?'Associação · clique ou B':'Associação','#f3d68a',near?4:3.6);
 const p=PORTAL;if(p&&p.st!=='closing')lab(p.x+ox,p.y+oy-48,`${RIFT.n} · camada ${p.tier+1} · entre`,RANKS[p.tier].c);else if(RIFT.st==='core'||RIFT.st==='breaking')lab(RIFT.x+ox,RIFT.y+oy-46,'Núcleo da fenda · entre para destruir','#ff8a8a',4);else if(RIFT.st==='scar')lab(RIFT.x+ox,RIFT.y+oy-28,'Cicatriz da fenda · ecos','#a89cc0',3.4);else lab(RIFT.x+ox,RIFT.y+oy-32,`${RIFT.n} · selada`,'#b8a8d8',3.4)}
const onBoard=(wx,wy)=>Math.abs(wx-BOARD.x)<11&&wy>BOARD.y-28&&wy<BOARD.y+3||!PORTAL&&(RIFT.st==='dormant'||RIFT.st==='scar')&&Math.abs(wx-RIFT.x)<12&&wy>RIFT.y-34&&wy<RIFT.y+4;

/* ---------- Associação ---------- */
function rankLine(){const i=rankIdx(),R=RANKS[i],N=RANKS[i+1];return N?`${HUNT.rp-R.rp}/${N.rp-R.rp} pontos para o rank ${N.r}`:'Rank máximo'}
function renderAssoc(){const box=$('#asBody');if(!box||$('#asV').hidden)return;const ri=rankIdx(),R=RANKS[ri],N=RANKS[ri+1],pct=N?(HUNT.rp-R.rp)/(N.rp-R.rp)*100:100,p=PORTAL&&PORTAL.st!=='closing'?PORTAL:null;
 const mn=k=>({teal:'verdes',pink:'rosas',lava:'de lava',void:'do vazio',ice:'de gelo'})[k];
 const M=MAPS[MAP],S=M.story,ms=HUNT.maps[MAP],nd=PTIER.filter((_,i)=>HUNT.best[i]!==undefined).length,fin=RIFT.st==='core'||RIFT.st==='breaking';
 const quest=ms==='done'?`<div class="qcard done"><b>Capítulo concluído · ${RIFT.n} destruída</b><span>${S.scar}</span></div>`
  :fin?`<div class="qcard fin"><b>Missão final · destrua a fenda</b><span>${S.call}</span></div>`
  :`<div class="qcard"><b>Pedido do ${S.by}</b><blockquote class="story letter">${S.letter}<i>— ${S.who}</i></blockquote><div class="xb big"><i style="width:${(nd/PTIER.length*100).toFixed(1)}%;background:#c8a8ff"></i></div>
   <span>Camadas concluídas: ${nd}/${PTIER.length}${nd<PTIER.length?' · desça até o fundo para expor o núcleo':''}</span>${allLayers()?`<button id="asFin" class="fin">Aceitar a missão final: destruir a fenda</button>`:''}</div>`;
 box.innerHTML=quest+`<div class="mapc"><b>${M.n} · ${RIFT.n}</b><p>${M.lore}</p><small>Cada contrato desce uma camada da fenda: salas, chefe e baú. Quanto mais rápido, melhor a nota.</small></div>
 <div class="rkcard"><span class="rkb" style="--c:${R.c}">${R.r}</span><div><b>Caçador rank ${R.r}</b><div class="xb big"><i style="width:${pct.toFixed(1)}%;background:${R.c}"></i></div><small>${rankLine()} · masmorras concluídas: ${HUNT.closed}</small></div></div>
 ${p?`<div class="pcard on" style="--c:${RANKS[p.tier].c}"><b>Camada ${p.tier+1} · ${M.layers[p.tier].n} aberta</b><span>${DUN?'Você está lá dentro':'Entre na fenda no campo (siga a seta)'}${p.aff.length?' · '+p.aff.map(a=>AFFIX[a].n+': '+AFFIX[a].d).join(' · '):''}</span><button id="asAb">Abandonar</button></div>`:''}
 <h3>${ms==='done'?'Ecos da fenda (treino e equipamento)':'Camadas da fenda'}</h3>
 <div class="plist">${PTIER.map((T_,i)=>{const lock=i>ri+1,hard=i===ri+1,b=HUNT.best[i],na=i>=5?2:i>=2?1:0;return`<div class="pcard${lock?' lock':''}" style="--c:${RANKS[i].c}">
  <span class="rkb sm" style="--c:${RANKS[i].c}">${RANKS[i].r}</span><div class="pi"><b>${ms==='done'?'Eco · ':''}Camada ${i+1} · ${M.layers[i].n} <small>${T_.bn}</small>${hard&&!lock?' <em>difícil</em>':''}${b!==undefined?` <em class="best" style="--c:${GRADES[b].c}">melhor ${GRADES[b].g}</em>`:''}</b><span>${dRoomsN(i)} salas + chefe · monstros ${T_.kinds.map(mn).join(', ')} · S em ${mmss(parTime(i))}${na?` · ${na} modificador${na>1?'es':''}`:''}</span>
  <span class="lore">${b!==undefined?'“'+M.layers[i].t+'”':'História: conclua a camada para descobrir.'}</span>
  <span class="rw">+${T_.rp} rank · +${T_.xp} EXP · +${T_.co} moedas · baú (nota S ×1,5)</span></div>
  <button data-open="${i}"${lock||p||fin?' disabled':''}>${lock?'Requer rank '+RANKS[i-1].r:fin?'Missão final ativa':p?'Fenda aberta':ms==='done'?'Descer no eco':'Despertar'}</button></div>`}).join('')}</div>`;
 box.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openPortal(+b.dataset.open));const ab=$('#asAb');if(ab)ab.onclick=abandonPortal;const fb=$('#asFin');if(fb)fb.onclick=acceptFinal}
function openAssoc(){if(!ready)return;$('#asV').hidden=false;PAUSED=true;renderAssoc();setTimeout(()=>$('#asClose').focus(),0)}
function closeAssoc(){if($('#asV').hidden)return;$('#asV').hidden=true;PAUSED=anyModal();save()}
$('#asClose').onclick=closeAssoc;$('#asV').addEventListener('pointerdown',e=>{if(e.target.id==='asV')closeAssoc()});
$('#rnk').addEventListener('click',openAssoc);
addEventListener('keydown',e=>{if(e.repeat||!ready)return;if(!$('#asV').hidden){if(e.code==='Escape'||e.code==='KeyB')closeAssoc();return}
 if(anyModal())return;if(e.target.closest&&e.target.closest('input,select,textarea'))return;if(e.code==='KeyB')openAssoc()});
function portalHud(){document.documentElement.classList.toggle('indun',!!DUN);const ri=rankIdx(),R=RANKS[ri],b=$('#rnk');b.textContent='Rank '+R.r;b.style.setProperty('--c',R.c);b.title='Associação dos Caçadores (B) · '+rankLine();
 if(DUN){dunHud();return}const p=PORTAL,el=$('#pstat');if(RIFT.st==='core'&&!p){el.innerHTML=`<b style="color:#ff8a8a">Missão final</b>Destrua o núcleo da ${RIFT.n} (siga a seta)`;return}if(!p||p.st==='closing'){el.innerHTML='';return}
 el.innerHTML=`<b style="color:${RANKS[p.tier].c}">${RIFT.n} · camada ${p.tier+1}</b>Entre na fenda (siga a seta)<span>${p.aff.length?p.aff.map(a=>AFFIX[a].n).join(', '):''}</span>`}

boot();
