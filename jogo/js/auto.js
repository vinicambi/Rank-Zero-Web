'use strict';
/* Rank Zero vitrine: poções e Auxiliar.
   - Poções de vida (Q) e de mana (E), compradas com moedas ou achadas nos slimes.
   - Regras automáticas: "se a vida/mana ficar abaixo de X%, usar tal poção ou habilidade",
     checadas em ordem de prioridade, como um painel de cura automática.
   - Combo: com o combo no clique ligado (R), as habilidades da sequência saem no monstro escolhido e repetem quando a recarga acaba.
   O Auxiliar não joga sozinho: o único uso automático é de poções e habilidades de cura. */

const ITEMS={hp:3,sp:3};
const POT={hp:{n:'Poção de vida',c:'#ff5a6a',preco:15},sp:{n:'Poção de mana',c:'#4a9aff',preco:15}};
const AUTO={on:true,armed:true,cfg:{},run:null,potCd:0,ruleT:0};
let PAUSED=false;
const anyModal=()=>['#auxV','#invV','#asV','#dgV'].some(s=>{const e=$(s);return e&&!e.hidden});
const POTS_DEF=[{c:'hp',p:35,a:'php'},{c:'sp',p:20,a:'psp'}];
const AUTO_DEF={
 espadachim:{rules:POTS_DEF,combo:[3,2,1,0]},
 cavaleiro:{rules:POTS_DEF,combo:[3,0,1]},
 paladino:{rules:[{c:'hp',p:55,a:'s0'},{c:'hp',p:30,a:'php'},{c:'sp',p:20,a:'psp'}],combo:[2,1,3]},
 sombrio:{rules:[{c:'hp',p:50,a:'s1'},{c:'hp',p:30,a:'php'},{c:'sp',p:20,a:'psp'}],combo:[0,1,3]},
 arqueiro:{rules:POTS_DEF,combo:[0,1,2]},
 mago:{rules:[{c:'hp',p:35,a:'php'},{c:'sp',p:25,a:'psp'}],combo:[0,2,1]}};
/* buffs automáticos: por padrão renova os buffs da classe, menos o Véu (que deixa invisível) */
function buffDefaults(C,cls){if(C.buffs)return C;C.buffs={};(SKILLS[cls]||[]).forEach((s,i)=>{if(s.buf&&s.buf!=='veil')C.buffs[i]=true});C.buffCombat=true;return C}
const acfg=()=>buffDefaults(AUTO.cfg[CLS]||(AUTO.cfg[CLS]=JSON.parse(JSON.stringify(AUTO_DEF[CLS]||AUTO_DEF.espadachim))),CLS);

/* ---------- poções ---------- */
function usePot(k,quiet){const h=hero;if(h.st==='dead')return false;if(ITEMS[k]<=0){if(!quiet)nope('Sem '+POT[k].n.toLowerCase());return false}
 if(AUTO.potCd>0)return false;if(k==='hp'?h.hp>=h.mhp:PROG.mp>=PROG.mmp){if(!quiet)nope(k==='hp'?'Vida cheia':'Mana cheia');return false}
 ITEMS[k]--;AUTO.potCd=1;snd('pot');dirty=1;const y=h.y-h.z*CH;
 if(k==='hp')heal(h.mhp*.4);else{const v=Math.min(PROG.mmp-PROG.mp,Math.round(PROG.mmp*.45));PROG.mp+=v;spawnText(h.x,h.y-44,h.z,'+'+v,'#9fd0ff',false)}
 for(let i=0;i<14;i++)P.push({k:'glow',x:h.x+rnd(-8,8),y:y-rnd(2,26),z:0,vx:rnd(-8,8),vy:rnd(-40,-15),life:.6,max:.6,c:pick(k==='hp'?['#ff5a6a','#ffb0b8','#ffffff']:['#4a9aff','#9fd0ff','#ffffff'])});
 return true}
function buyPot(k){if(hero.coins<POT[k].preco){nope('Moedas insuficientes');toast('Moedas insuficientes','Cada poção custa '+POT[k].preco+' moedas','#ff8a8a');return}hero.coins-=POT[k].preco;ITEMS[k]++;dirty=1;renderAux()}
/* slimes às vezes deixam poções; o dourado sempre */
function dropLoot(s){if(!s.big&&Math.random()>.22)return;const k=Math.random()<.55?'hp':'sp';ITEMS[k]++;dirty=1;spawnText(s.x,s.y-34,0,'+1 '+POT[k].n,POT[k].c,false)}

/* ---------- combo ---------- */
/* Combo no clique: com ele ligado (R liga e desliga), cada vez que VOCÊ escolhe um monstro
   (clique, toque, J ou botão Alvo) as habilidades da sequência saem nele e voltam a sair
   sempre que a recarga acaba, enquanto aquele monstro for o alvo. Não troca de monstro
   sozinho: morreu o alvo, o combo para até você escolher outro. Buff já ativo é pulado. */
function comboStart(t){const cb=acfg().combo;if(!cb.length||hero.st==='dead'||!targetable(t))return;AUTO.run={i:0,tg:t}}
function pickTarget(t){setTarget(t);if(AUTO.armed)comboStart(t)}
function comboToggle(){AUTO.armed=!AUTO.armed;if(!AUTO.armed)AUTO.run=null;dirty=1;
 if(AUTO.armed&&!acfg().combo.length){toast('Combo vazio','Monte a sequência no Auxiliar (botão ⚙ ou H)','#ff8a8a');return}
 toast(AUTO.armed?'Combo no clique: ligado':'Combo no clique: desligado',AUTO.armed?'Clique num monstro: as habilidades saem e repetem quando a recarga acaba':'Clicar num monstro volta a só atacar',AUTO.armed?'#ffd27a':'#c8d0cc');renderAux()}
function comboTick(){const r=AUTO.run;if(!r)return;const h=hero,cb=acfg().combo;
 if(h.st==='dead'||moveVec()||!cb.length||!targetable(r.tg)||h.tgt!==r.tg){AUTO.run=null;return}
 if(!['move','atk'].includes(h.st)||h.pend>=0)return;
 /* a partir do próximo passo, solta a primeira habilidade pronta; nenhuma pronta, o herói bate normal */
 for(let n=0;n<cb.length;n++){const j=(r.i+n)%cb.length,k=cb[j],sk=SKL()[k];
  if(!sk||h.cds[k]>0||PROG.mp<sk.mp||(sk.buf&&h.buf[sk.buf]>0))continue;
  r.i=j+1;trySkill(k);return}}

/* ---------- regras automáticas ---------- */
function rulesTick(){const h=hero;if(!AUTO.on||h.st==='dead')return;
 for(const r of acfg().rules){const v=r.c==='hp'?h.hp/h.mhp*100:PROG.mp/PROG.mmp*100;if(v>=r.p)continue;
  if(r.a==='php'||r.a==='psp'){if(usePot(r.a==='php'?'hp':'sp',true))return;continue}
  const k=+r.a.slice(1),sk=SKL()[k];if(!sk||!sk.cura||h.cds[k]>0||PROG.mp<sk.mp||!['move','atk'].includes(h.st))continue;
  if(sk.need&&!(targetable(h.tgt)&&Math.hypot(h.tgt.x-h.x,h.tgt.y-h.y)<=sk.need+6))continue;
  trySkill(k);if(h.cds[k]>0)return}
 /* depois das curas: renova o buff que acabou */
 const C=acfg();if(C.buffCombat&&!targetable(h.tgt))return;
 SKL().forEach((sk,k)=>{if(!sk.buf||!C.buffs[k]||h.buf[sk.buf]>0||h.cds[k]>0||PROG.mp<sk.mp||!['move','atk'].includes(h.st))return;trySkill(k)})}
function autoTick(dt){AUTO.potCd=Math.max(0,AUTO.potCd-dt);AUTO.ruleT-=dt;if(AUTO.ruleT<=0){AUTO.ruleT=.2;rulesTick()}comboTick()}

/* ---------- barra: poções, combo e auxiliar ---------- */
Object.assign(ICONS,{
 potion:['...###...','...#+#...','...#+#...','..#+++#..','.#+++++#.','.#######.','.##+####.','.#######.','..#####..'],
 combo:['.#...#...','.##..##..','.###.###.','.####.###','.###.###.','.##..##..','.#...#...','.........','.........'],
 gear:['...#.#...','.#######.','.##+++##.','###+.+###','.#+...+#.','###+.+###','.##+++##.','.#######.','...#.#...']});
function extraSlots(box){const sep=document.createElement('i');sep.className='sep';box.appendChild(sep);
 const add=(id,ico,col,key,title,fn)=>{const b=document.createElement('button');b.className='sk x';b.id=id;b.title=title;b.setAttribute('aria-label',title);b.appendChild(iconCanvas(ico,col));
  b.insertAdjacentHTML('beforeend',`<b class="k">${key}</b><small class="m"></small><i class="cd"></i>`);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();fn()});box.appendChild(b)};
 add('xHp','potion','#ff5a6a','Q','Poção de vida (Q): recupera 40% da vida',()=>usePot('hp'));
 add('xSp','potion','#4a9aff','E','Poção de mana (E): recupera 45% da mana',()=>usePot('sp'));
 add('xCb','combo','#ffd27a','R','Combo no clique (R liga e desliga): ao clicar num monstro, as habilidades saem e repetem quando a recarga acaba',comboToggle);
 add('xAux','gear','#cfd6d0','H','Auxiliar (H): poções e cura automáticas, montar combo',openAux)}
function autoHud(){const s=(id,t)=>{const e=$(id);if(e)e.querySelector('.m').textContent=t};s('#xHp',ITEMS.hp);s('#xSp',ITEMS.sp);
 const cd=AUTO.potCd;for(const id of['#xHp','#xSp']){const e=$(id);if(!e)continue;e.querySelector('.cd').style.height=cd>0?cd*100+'%':'0';e.classList.toggle('low',ITEMS[id==='#xHp'?'hp':'sp']<=0)}
 const cb=$('#xCb');if(cb){cb.classList.toggle('run',!!AUTO.run);cb.classList.toggle('on',AUTO.armed);cb.querySelector('.m').textContent=AUTO.armed?'ON':'OFF'}
 const ax=$('#xAux');if(ax){ax.classList.toggle('on',AUTO.on);ax.querySelector('.m').textContent=AUTO.on?'ON':'OFF'}}

/* ---------- janela do Auxiliar ---------- */
function actOpts(sel){const L=SKL();const o=[['php','Poção de vida'],['psp','Poção de mana'],...L.map((sk,i)=>sk.cura?['s'+i,(i+1)+' · '+sk.n]:null).filter(Boolean)];return o.map(([v,n])=>`<option value="${v}"${v===sel?' selected':''}>${n}</option>`).join('')}
function skOpts(sel){return SKL().map((sk,i)=>`<option value="${i}"${i===sel?' selected':''}>${i+1} · ${sk.n}</option>`).join('')}
function renderAux(){const box=$('#auxBody');if(!box||$('#auxV').hidden)return;const C=acfg(),L=SKL();
 box.innerHTML=`
 <div class="arow top"><label class="sw2"><input type="checkbox" id="aOn"${AUTO.on?' checked':''}><span></span> Poções, curas e buffs automáticos <b>${AUTO.on?'ligados':'desligados'}</b></label></div>
 <p>O Auxiliar não joga por você: sozinho, ele só usa poções${L.some(s=>s.cura)?', '+L.filter(s=>s.cura).map(s=>s.n).join(', '):''}${L.some(s=>s.buf)?' e renova os buffs marcados abaixo':''}. O resto é com você.</p>
 <h3>Cura automática (em ordem de prioridade)</h3>
 <p>A primeira regra que valer é usada.${L.some(s=>s.cura)?' Ex.: vida abaixo de 50% → '+L.find(s=>s.cura).n+'; abaixo de 30% → poção.':' Ex.: vida abaixo de 35% → poção de vida.'}</p>
 <div id="aRules">${C.rules.map((r,i)=>`<div class="arow" data-i="${i}">
  <select data-f="c" aria-label="Condição"><option value="hp"${r.c==='hp'?' selected':''}>Vida abaixo de</option><option value="sp"${r.c==='sp'?' selected':''}>Mana abaixo de</option></select>
  <input type="range" data-f="p" min="5" max="95" step="5" value="${r.p}" aria-label="Porcentagem"><output>${r.p}%</output>
  <span class="ar">→</span><select data-f="a" aria-label="Ação">${actOpts(r.a)}</select>
  <button class="del" data-del="${i}" aria-label="Apagar regra">✕</button></div>`).join('')}</div>
 ${C.rules.length<6?'<button class="add" id="aAddR">+ Regra</button>':''}
 <h3>Buffs automáticos</h3>
 ${L.some(s=>s.buf)?`<p>Quando o buff acaba, ele é usado de novo assim que recarregar e houver mana.</p>
 <div class="bufs">${L.map((sk,i)=>sk.buf?`<label class="chk bf"><input type="checkbox" data-buf="${i}"${C.buffs[i]?' checked':''}> <b style="color:${sk.c}">${i+1} · ${sk.n}</b> <span>${sk.d}</span></label>`:'').join('')}</div>
 <label class="chk"><input type="checkbox" id="aBufC"${C.buffCombat?' checked':''}> Só renovar quando eu tiver um alvo (economiza mana andando)</label>`
 :'<p>Esta classe não tem habilidades de buff.</p>'}
 <h3>Combo no clique</h3>
 <div class="arow top"><label class="sw2"><input type="checkbox" id="aArm"${AUTO.armed?' checked':''}><span></span> Combo no clique <b>${AUTO.armed?'ligado':'desligado'}</b> <small>(tecla R)</small></label></div>
 <p>Ligado: quando você clica num monstro (ou usa J / Alvo), as habilidades saem nesta ordem nele e voltam a sair assim que a recarga acaba, enquanto ele for o seu alvo. Entre uma e outra o herói ataca normal. Buff ainda ativo é pulado. Ele nunca escolhe alvo sozinho.</p>
 <div id="aCombo" class="chain">${C.combo.map((k,i)=>`<div class="step" data-i="${i}"><em>${i+1}º</em><select data-f="k" aria-label="Passo ${i+1}">${skOpts(k)}</select>
  <button class="mv" data-up="${i}" aria-label="Mover para antes"${i?'':' disabled'}>◀</button><button class="del" data-delc="${i}" aria-label="Apagar passo">✕</button></div>`).join('')}
  ${C.combo.length<8?'<button class="add" id="aAddC">+ Passo</button>':''}</div>
 <h3>Poções</h3>
 <div class="pots">${['hp','sp'].map(k=>`<div class="pot"><b style="color:${POT[k].c}">${POT[k].n}</b><span>Você tem <strong>${ITEMS[k]}</strong> · tecla ${k==='hp'?'Q':'E'}</span><button data-buy="${k}">Comprar · ${POT[k].preco} moedas</button></div>`).join('')}</div>
 <p class="coins">Moedas: <strong>${hero.coins}</strong>. Slimes às vezes deixam poções; o dourado sempre.</p>
 <p class="note">Classe atual: <strong>${CUR.nome}</strong>. Cada classe guarda as próprias regras e o próprio combo.</p>`;
 const save_=()=>{dirty=1};
 $('#aOn').onchange=e=>{AUTO.on=e.target.checked;save_();renderAux()};
 box.querySelectorAll('[data-buf]').forEach(c=>c.onchange=e=>{const i=+c.dataset.buf;if(e.target.checked)C.buffs[i]=true;else delete C.buffs[i];save_()});
 {const bc=$('#aBufC');if(bc)bc.onchange=e=>{C.buffCombat=e.target.checked;save_()}}
 $('#aArm').onchange=e=>{AUTO.armed=e.target.checked;if(!AUTO.armed)AUTO.run=null;save_();renderAux()};
 box.querySelectorAll('#aRules .arow').forEach(row=>{const r=C.rules[+row.dataset.i];
  row.querySelector('[data-f=c]').onchange=e=>{r.c=e.target.value;save_()};
  const rg=row.querySelector('[data-f=p]');rg.oninput=e=>{r.p=+e.target.value;row.querySelector('output').textContent=r.p+'%';save_()};
  row.querySelector('[data-f=a]').onchange=e=>{r.a=e.target.value;save_()}});
 box.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{C.rules.splice(+b.dataset.del,1);save_();renderAux()});
 const ar=$('#aAddR');if(ar)ar.onclick=()=>{C.rules.push({c:'hp',p:50,a:'php'});save_();renderAux()};
 box.querySelectorAll('#aCombo .step').forEach(st=>{const i=+st.dataset.i;st.querySelector('select').onchange=e=>{C.combo[i]=+e.target.value;save_()}});
 box.querySelectorAll('[data-delc]').forEach(b=>b.onclick=()=>{C.combo.splice(+b.dataset.delc,1);AUTO.run=null;save_();renderAux()});
 box.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{const i=+b.dataset.up;[C.combo[i-1],C.combo[i]]=[C.combo[i],C.combo[i-1]];save_();renderAux()});
 const ac=$('#aAddC');if(ac)ac.onclick=()=>{C.combo.push(0);save_();renderAux()};
 box.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>buyPot(b.dataset.buy))}
function openAux(){$('#auxV').hidden=false;PAUSED=true;$('#auxTitle').textContent='Auxiliar · '+CUR.nome;renderAux();setTimeout(()=>$('#auxClose').focus(),0)}
function closeAux(){$('#auxV').hidden=true;PAUSED=anyModal();save()}
$('#auxClose').onclick=closeAux;$('#auxV').addEventListener('pointerdown',e=>{if(e.target.id==='auxV')closeAux()});

/* teclas: Q e E poções, R combo, H auxiliar (ignoradas enquanto se mexe num campo) */
addEventListener('keydown',e=>{if(e.repeat||!ready)return;
 if(!$('#auxV').hidden){if(e.code==='Escape'||(e.code==='KeyH'&&!e.target.closest?.('select')))closeAux();return}
 if(anyModal())return;if(e.target.closest&&e.target.closest('input,select,textarea'))return;
 if(e.code==='KeyQ')usePot('hp');else if(e.code==='KeyE')usePot('sp');else if(e.code==='KeyR')comboToggle();else if(e.code==='KeyH')openAux()});

/* salvamento junto com o resto do progresso */
function autoSave(){return{items:{...ITEMS},on:AUTO.on,armed:AUTO.armed,cfg:AUTO.cfg}}
function autoLoad(s){if(!s)return;if(s.items){ITEMS.hp=Math.max(0,s.items.hp|0);ITEMS.sp=Math.max(0,s.items.sp|0)}if(typeof s.on==='boolean')AUTO.on=s.on;if(typeof s.armed==='boolean')AUTO.armed=s.armed;
 const ok=c=>c&&Array.isArray(c.rules)&&Array.isArray(c.combo);for(const k in s.cfg||{}){const c=s.cfg[k];if(!CLASSES[k]||!ok(c))continue;const L=SKILLS[k]||[];
  AUTO.cfg[k]={rules:c.rules.filter(r=>['hp','sp'].includes(r.c)&&(/^(php|psp)$/.test(r.a)||(/^s[0-3]$/.test(r.a)&&L[+r.a[1]]?.cura))).slice(0,6).map(r=>({c:r.c,p:clamp(r.p|0,5,95),a:r.a})),combo:c.combo.map(v=>v|0).filter(v=>v>=0&&v<4).slice(0,8)};
  if(c.buffs&&typeof c.buffs==='object'){const b={};for(const i in c.buffs)if(c.buffs[i]&&L[+i]?.buf)b[+i]=true;AUTO.cfg[k].buffs=b;AUTO.cfg[k].buffCombat=!!c.buffCombat}}}

/* boot() é chamado no fim de portals.js, depois de todos os scripts */
