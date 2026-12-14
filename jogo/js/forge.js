'use strict';
/* Rank Zero: forja (refino +1 a +10 e gemas).
   Refino: cada nível aumenta os atributos do item em 8%. Custa moedas e Pedra de refino.
   Até +3 nunca falha; depois a chance cai. Falhar perde o material; a partir de +7 o item também cai 1 nível.
   Gemas: itens Raros têm 1 encaixe, Épicos 2, Lendários 3. Três Fragmentos + moedas viram uma gema.
   Materiais caem nas masmorras (monstros, mini-chefes e baú). */

const FMATS={po:{n:'Pedra de refino',c:'#c8d4e0'},frag:{n:'Fragmento de gema',c:'#ffe07a'}};
const GEMS={rubi:{n:'Rubi',c:'#ff4a5a',st:{atk:4}},esmeralda:{n:'Esmeralda',c:'#4aff8a',st:{hp:30}},safira:{n:'Safira',c:'#4a9aff',st:{mp:20}},
 topazio:{n:'Topázio',c:'#ffd24a',st:{crit:2}},ametista:{n:'Ametista',c:'#b06aff',st:{def:2}},quartzo:{n:'Quartzo',c:'#e8f4ff',st:{aspd:3}}};
const REF_MAX=10,REF_RATE=[1,1,1,.9,.8,.65,.5,.4,.3,.2],REF_STEP=.08;
const SOCKS=[0,0,1,2,3];
let MAT={po:0,frag:0},GEMI={},FSTAT={refMax:0,gems:0,refOk:0};
const refCost=it=>{const n=it.ref|0;return{co:Math.round((25+(it.lv|0)*15)*(n+1)),po:n+1+(n>=6?n-5:0)}};
const gemCost={frag:3,co:60};
const socksOf=it=>SOCKS[it.r]||0;
/* atributos efetivos do item: base × refino + gemas */
function itemSt(it){const o={},f=1+REF_STEP*(it.ref|0);for(const k in it.st){const v=it.st[k]*f;o[k]=k==='hp'||k==='mp'?Math.round(v):Math.round(v*10)/10}
 for(const g of it.gems||[]){const s=GEMS[g]?.st;if(s)for(const k in s)o[k]=Math.round(((o[k]||0)+s[k])*10)/10}return o}
const refTag=it=>it.ref?'+'+it.ref+' ':'';
const refGlow=it=>it.ref>=7?' glow':'';

/* ---------- ícones de gema e material (pixel art própria) ---------- */
PIX.gem=['............','....kkkk....','...kwrrrk...','..kwrrrrrk..','.krrrrrrrrk.','.kqrrrrrrqk.','..kqrrrrqk..','...kqrrqk...','....kqqk....','.....kk.....','............','............'];
PIX.dust=['............','............','.....k......','....krk.....','...krwrk..k.','....krk..krk','.k...k....k.','krk.....k...','.k.....krk..','..kk....k...','.krrk.......','..kk........'];
const gemIcon=g=>cloneC(pixIcon('gem',GEMS[g].c));
const matIcon=k=>icon32(k==='po'?'pedra_refino':'nucleo_glim',32)||cloneC(pixIcon(k==='po'?'dust':'gem',FMATS[k].c));

/* ---------- ações ---------- */
function canRefine(it){if(!it)return'';if((it.ref|0)>=REF_MAX)return'Refino máximo';const c=refCost(it);if(hero.coins<c.co)return'Moedas insuficientes';if(MAT.po<c.po)return'Pedras de refino insuficientes';return''}
function refine(it){const why=canRefine(it);if(why){nope(why);return}const c=refCost(it),n=it.ref|0;hero.coins-=c.co;MAT.po-=c.po;
 if(Math.random()<REF_RATE[n]){it.ref=n+1;FSTAT.refOk++;FSTAT.refMax=Math.max(FSTAT.refMax,it.ref);snd(it.ref>=7?'lvl':'crit');
  toast('Refino bem-sucedido!',it.nome+' agora é +'+it.ref,'#9dffb0');forgeFx('#ffe07a')}
 else{let msg='O material foi perdido.';if(n>=7){it.ref=n-1;msg='O item caiu para +'+it.ref+'.'}snd('hurt');toast('O refino falhou',msg,'#ff8a8a');forgeFx('#ff5a5a')}
 refreshStats();dirty=1;renderInv();if(typeof achCheck==='function')achCheck()}
function craftGem(g){if(MAT.frag<gemCost.frag){nope('Faltam fragmentos');return}if(hero.coins<gemCost.co){nope('Moedas insuficientes');return}
 MAT.frag-=gemCost.frag;hero.coins-=gemCost.co;GEMI[g]=(GEMI[g]||0)+1;snd('pick');toast('Gema criada',GEMS[g].n,GEMS[g].c);dirty=1;renderInv()}
function socketGem(it,g){if(!it||!(GEMI[g]>0))return;it.gems=it.gems||[];if(it.gems.length>=socksOf(it)){nope('Sem encaixe livre');return}
 GEMI[g]--;it.gems.push(g);FSTAT.gems++;snd('crit');toast(GEMS[g].n+' engastado',it.nome,GEMS[g].c);refreshStats();dirty=1;renderInv();if(typeof achCheck==='function')achCheck()}
const UNSOCK=40;
function unsocket(it,i){if(!it||!it.gems||!it.gems[i])return;if(hero.coins<UNSOCK){nope('Moedas insuficientes');return}hero.coins-=UNSOCK;const g=it.gems.splice(i,1)[0];GEMI[g]=(GEMI[g]||0)+1;snd('pick');refreshStats();dirty=1;renderInv()}
function forgeFx(c){for(let i=0;i<24;i++)P.push({k:'glow',x:hero.x+rnd(-8,8),y:hero.y-rnd(4,20),z:0,vx:rnd(-40,40),vy:rnd(-80,-20),life:rnd(.4,.9),max:.9,c})}

/* ---------- materiais que caem ---------- */
function gainMat(k,n,x,y){if(!n)return;MAT[k]=(MAT[k]||0)+n;dirty=1;if(x!=null)spawnText(x,y-30,0,'+'+n+' '+FMATS[k].n,FMATS[k].c)}
function gainGem(g,x,y){GEMI[g]=(GEMI[g]||0)+1;dirty=1;if(x!=null)spawnText(x,y-40,0,GEMS[g].n+'!',GEMS[g].c,1);dropSnd(3)}
/* monstro morto: chamado pelo lootItem */
function lootMats(s){if(s.boss)return;const t=s.dz&&DUN?DUN.tier:0;
 if(s.mini){gainMat('po',3+t,s.x,s.y);gainMat('frag',1+(t>>1),s.x,s.y-8);return}
 if(s.dz){if(Math.random()<.35)gainMat('po',1+(Math.random()<t*.1?1:0),s.x,s.y);if(Math.random()<.04+t*.01)gainMat('frag',1,s.x,s.y)}
 else if(s.c==='gold'&&Math.random()<.3)gainMat('po',1,s.x,s.y)}
/* baú do chefe: pela nota (0 = S) */
function chestMats(gi,tier,x,y){gainMat('po',[6,4,3,2][gi]+tier*2,x,y);gainMat('frag',[3,2,1,1][gi]+(tier>>1),x,y-10);
 if(Math.random()<[.5,.3,.15,.08][gi]+tier*.04)gainGem(pick(Object.keys(GEMS)),x,y)}

/* ---------- painel da forja (lado direito da bolsa) ---------- */
function sideForge(){const it=selItem();if(!it)return`<h3>Forja</h3><p class="note">Escolha um item (equipado ou na bolsa) e toque em Forja.</p><button id="ivBack" class="wide ghost">Voltar</button>`;
 const n=it.ref|0,c=refCost(it),why=canRefine(it),sk=socksOf(it),gs=it.gems||[],nxt={...it,ref:Math.min(REF_MAX,n+1)};
 const stars=Array.from({length:REF_MAX},(_,i)=>`<i class="${i<n?'on':''}${i>=7?' hi':''}"></i>`).join('');
 return`<h3>Forja · refino</h3><div class="idet"><b style="color:${RAR[it.r].c}">${refTag(it)}${it.nome}</b><div class="rstar">${stars}</div>
  ${n<REF_MAX?`<ul>${Object.keys(itemSt(it)).map(k=>{const a=itemSt(it)[k],b=itemSt(nxt)[k],d=Math.round((b-a)*10)/10;return`<li>${fmtStat(k,a)}${d?` <em class="up">▲ ${String(d).replace('.',',')}</em>`:''}</li>`}).join('')}</ul>
  <span>Próximo: <b>+${n+1}</b> · chance <b style="color:${REF_RATE[n]>=.8?'#9dffb0':REF_RATE[n]>=.5?'#ffd24a':'#ff8a8a'}">${Math.round(REF_RATE[n]*100)}%</b> · custo <b>${c.co}</b> moedas e <b>${c.po}</b> Pedra de refino</span>
  ${n>=7?'<small style="color:#ff8a8a">Se falhar, o item cai 1 nível de refino.</small>':n>=3?'<small>Se falhar, só o material é perdido.</small>':'<small>Até +3 nunca falha.</small>'}
  <div class="ibtn"><button id="fRef"${why?' disabled':''}>${why||'Refinar'}</button></div>`:'<span>Refino máximo alcançado.</span>'}</div>
 <h3>Gemas <small>${gs.length}/${sk} encaixes</small></h3>
 ${sk?`<div class="gsk">${Array.from({length:sk},(_,i)=>gs[i]?`<button class="isl gs" data-un="${i}" style="--c:${GEMS[gs[i]].c}" title="Tirar ${GEMS[gs[i]].n} (${UNSOCK} moedas)" data-gem="${gs[i]}"></button>`:'<button class="isl empty gs" disabled aria-label="Encaixe vazio"></button>').join('')}</div>
  ${gs.length<sk?`<div class="gpick">${Object.keys(GEMS).map(g=>`<button data-sock="${g}"${GEMI[g]>0?'':' disabled'} title="${GEMS[g].n}: ${fmtStat(Object.keys(GEMS[g].st)[0],Object.values(GEMS[g].st)[0])}"><span data-gem="${g}"></span>${GEMI[g]|0}</button>`).join('')}</div><p class="note">Toque numa gema para engastar. Tocar numa gema já engastada tira ela de volta (${UNSOCK} moedas).</p>`:'<p class="note">Todos os encaixes estão ocupados. Toque numa gema para tirar.</p>'}`
  :'<p class="note">Este item não tem encaixe. Raros têm 1, Épicos 2 e Lendários 3.</p>'}
 ${matsHTML()}<button id="ivBack" class="wide ghost">Voltar</button>`}
function matsHTML(){return`<h3>Materiais</h3><div class="mats">${Object.keys(FMATS).map(k=>`<div><span data-mat="${k}"></span>${FMATS[k].n}<b>${MAT[k]|0}</b></div>`).join('')}</div>
 <h3>Criar gema <small>${gemCost.frag} fragmentos + ${gemCost.co} moedas</small></h3>
 <div class="gpick">${Object.keys(GEMS).map(g=>`<button data-craft="${g}"${MAT.frag>=gemCost.frag&&hero.coins>=gemCost.co?'':' disabled'} title="${GEMS[g].n}: ${fmtStat(Object.keys(GEMS[g].st)[0],Object.values(GEMS[g].st)[0])}"><span data-gem="${g}"></span>${GEMS[g].n} <small>${GEMI[g]|0}</small></button>`).join('')}</div>`}
function bindForge(box){const it=selItem(),qa=s=>box.querySelectorAll(s);
 qa('[data-gem]').forEach(s=>s.prepend(gemIcon(s.dataset.gem)));qa('[data-mat]').forEach(s=>s.appendChild(matIcon(s.dataset.mat)));
 const r=box.querySelector('#fRef');if(r)r.onclick=()=>refine(it);
 qa('[data-sock]').forEach(b=>b.onclick=()=>socketGem(it,b.dataset.sock));qa('[data-un]').forEach(b=>b.onclick=()=>unsocket(it,+b.dataset.un));
 qa('[data-craft]').forEach(b=>b.onclick=()=>craftGem(b.dataset.craft))}

/* ---------- salvamento ---------- */
function forgeSave(){return{mat:MAT,gem:GEMI,st:FSTAT}}
function forgeLoad(f,fresh){MAT={po:0,frag:0};GEMI={};FSTAT={refMax:0,gems:0,refOk:0};
 if(f){for(const k in FMATS)MAT[k]=Math.max(0,(f.mat&&f.mat[k])|0);for(const g in GEMS)if(f.gem&&f.gem[g]>0)GEMI[g]=f.gem[g]|0;for(const k in FSTAT)FSTAT[k]=Math.max(0,(f.st&&f.st[k])|0)}
 if(fresh){MAT.po=6;MAT.frag=3}}
function cleanForge(o,it){o.ref=clamp(it.ref|0,0,REF_MAX);o.gems=(Array.isArray(it.gems)?it.gems:[]).filter(g=>GEMS[g]).slice(0,socksOf(o));return o}
