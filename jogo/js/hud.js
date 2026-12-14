'use strict';
/* Rank Zero: HUD (sessão HUD).
   - barra de vida/mana/EXP no topo, com selo de nível e rank, rastro de dano e números centralizados;
   - rastreador de missões compacto (missão + contrato/masmorra + minimapa), recolhe e expande com um toque;
   - ícones pintados do usuário (jogo/icones/pintados/) nos botões de poção, combo e auxiliar.
   Não muda as regras do jogo: só embrulha hudTick() e extraSlots() e lê o estado (PROG, hero, DUN).
   Carregado depois de dungeon.js e antes de portals.js (que chama boot()). */

/* ---------- ícones pintados nos botões da barra (o desenho em código fica de reserva) ---------- */
const HUD_ICO={xHp:['pocao-vida'],xSp:['pocao-mana'],xCb:['brancos/espadas-cruzadas','#ffd27a'],xAux:['engrenagem']};
function hudIcon(btn,f,tint){const old=btn.querySelector('canvas');if(!old)return;const im=new Image();
 im.onload=()=>{const N=72,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),pd=N*.1;x.drawImage(im,pd,pd,N-2*pd,N-2*pd);
  if(tint){x.globalCompositeOperation='source-atop';x.fillStyle=tint;x.fillRect(0,0,N,N)}c.className='png';old.replaceWith(c)};
 im.src='icones/pintados/'+f+'.png'}
const _hudExtra=extraSlots;
extraSlots=function(box){_hudExtra(box);for(const id in HUD_ICO){const b=box.querySelector('#'+id);if(b)hudIcon(b,...HUD_ICO[id])}};

/* ---------- rastreador de missões ---------- */
const TRK={min:null,q:-1,qv:-1,pop:0};
function trkInit(){const t=$('#trk');if(!t)return;let saved=null;try{saved=localStorage.getItem('rz_trk')}catch(e){}
 TRK.min=saved===null?isTouch:saved==='1';t.classList.toggle('min',TRK.min);
 $('#trkH').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();TRK.min=!TRK.min;t.classList.toggle('min',TRK.min);$('#trkH').setAttribute('aria-expanded',String(!TRK.min));try{localStorage.setItem('rz_trk',TRK.min?'1':'0')}catch(e){}})}
function questVal(q){return q.ev==='lvl'?PROG.lvl:q.ev==='rank'?Math.min(q.n,rankIdx()):Math.min(q.n,Math.floor(PROG.qv))}
function trkFloat(txt,c){const t=$('#trk');if(!t)return;const f=document.createElement('i');f.className='tf';f.textContent=txt;f.style.color=c;f.style.left=t.offsetLeft+12+'px';f.style.top=t.offsetTop+t.offsetHeight+4+'px';stage.appendChild(f);setTimeout(()=>f.remove(),1300)}
function trkTick(){const t=$('#trk');if(!t)return;
 const q=questAt(PROG.q),v=questVal(q),pc=Math.min(100,v/q.n*100);
 const Q=$('#trkQ');if(!Q.firstChild)Q.innerHTML='<img src="icones/pintados/pergaminho.png" alt=""><div><b>Missão</b><span class="tt"></span><div class="pb"><i></i></div></div><em></em>';
 Q.querySelector('.tt').textContent=q.t;Q.querySelector('em').textContent=v+'/'+q.n;Q.querySelector('.pb i').style.width=pc+'%';
 /* aviso animado: avançou ou terminou */
 if(TRK.q>=0&&PROG.q>TRK.q){t.classList.remove('done');void t.offsetWidth;t.classList.add('done');trkFloat('Missão concluída!','#9dffb0');setTimeout(()=>t.classList.remove('done'),1600)}
 else if(TRK.q===PROG.q&&v>TRK.qv&&TRK.qv>=0){Q.classList.remove('bump');void Q.offsetWidth;Q.classList.add('bump');if(TRK.min||q.ev!=='dummy')trkFloat('+'+(v-TRK.qv>=1?Math.round(v-TRK.qv):1)+' · '+q.t,'#f3d68a')}
 TRK.q=PROG.q;TRK.qv=v;
 /* contrato / masmorra */
 const P=$('#pstat'),has=!!P.textContent.trim();t.classList.toggle('hasp',has);
 const pb=$('#pBar');if(DUN){const fight=DUN.rooms.filter(r=>r.kind==='fight'),cl=fight.filter(r=>r.clear).length;pb.hidden=false;pb.firstChild.style.width=(DUN.done?100:cl/Math.max(1,fight.length)*100)+'%'}else pb.hidden=true;
 /* resumo para quando está recolhido */
 const sum=$('#trkS');let s;
 if(DUN){const fight=DUN.rooms.filter(r=>r.kind==='fight'),cl=fight.filter(r=>r.clear).length,tm=P.querySelector('.tm');s=`<b style="color:${RANKS[DUN.tier].c}">Masmorra</b> ${DUN.done?'concluída':DUN.rooms[DUN.rooms.length-1].on?'chefe':cl+'/'+fight.length+' salas'}${tm?' · '+tm.outerHTML:''}`}
 else if(has){s=`<b style="color:#ff9a9a">Fenda</b> ${P.querySelector('b')?P.querySelector('b').textContent:''}`}
 else s=`<b>Missão</b> ${v}/${q.n} · ${q.t}`;
 if(!TRK.min)s='<b style="color:#e8c46a">Missões</b>';
 if(sum.innerHTML!==s)sum.innerHTML=s;
 $('#trkN').textContent=has?'2':'1'}

/* ---------- barra do topo: rastro de dano, nível, brilho ao tomar dano ---------- */
const HB={hp:-1,lvl:0};
const _hudTick=hudTick;
hudTick=function(){_hudTick();const h=hero,pc=Math.max(0,h.hp/h.mhp*100);
 $('#hpTr').style.width=pc.toFixed(1)+'%';
 if(HB.hp>=0&&h.hp<HB.hp-.5){const b=$('#hud .hb.hp');b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit')}
 $('#hud .hb.hp').classList.toggle('low',pc<30);HB.hp=h.hp;
 const L=$('#lvl');if(+L.textContent!==PROG.lvl){L.textContent=PROG.lvl;if(HB.lvl&&PROG.lvl>HB.lvl){const s=$('#hud .seal');s.classList.remove('up');void s.offsetWidth;s.classList.add('up')}HB.lvl=PROG.lvl}
 $('#xpT').textContent=Math.floor(PROG.xp)+' / '+xpNeed(PROG.lvl)+' EXP';
 trkTick();
 /* os avisos grandes e o painel do celular ficam abaixo do HUD e do rastreador */
 const tk=$('#trk'),hd=$('#hud');if(tk)tk.style.top=hd.offsetTop+hd.offsetHeight+8+'px';const bot=Math.max(hd.offsetTop+hd.offsetHeight,tk&&tk.offsetParent?tk.offsetTop+tk.offsetHeight:0);stage.style.setProperty('--hudB',bot+8+'px')};

trkInit();
