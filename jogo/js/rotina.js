/* ---------- contratos diários e semanais (quadro da Associação) ----------
   Diárias (verde ↻): 3 sorteadas por dia, iguais para o dia inteiro; completar as 3 libera um bônus.
   Semanais (laranja ◆): 3 por semana (semana começa na segunda).
   Eventos vêm de qEvent (kill, skill, gold, portal…) e de dungeon.js (dkill, mini, boss, grade).
   Textos e números ficam aqui, fáceis de trocar. */
const ROT_D=[
 {id:'d_caca',ic:'espadas-cruzadas',t:'Limpeza do bosque',d:'Derrote 40 monstros',ev:'kill',n:40,co:60,xp:.12,hp:2},
 {id:'d_fenda',ic:'portal-violeta',t:'Contenção',d:'Derrote 25 monstros dentro da fenda',ev:'dkill',n:25,co:70,xp:.14,sp:2},
 {id:'d_camada',ic:'pergaminho',t:'Patrulha de fendas',d:'Conclua 2 camadas da fenda',ev:'portal',n:2,co:90,xp:.18,hp:1,sp:1},
 {id:'d_mini',ic:'caveira',t:'Caça aos guardiões',d:'Derrote 2 mini-chefes',ev:'mini',n:2,co:80,xp:.16,hp:2},
 {id:'d_nota',ic:'estrela',t:'Serviço limpo',d:'Tire nota A ou S numa camada',ev:'gradeA',n:1,co:80,xp:.15,sp:2},
 {id:'d_ouro',ic:'saco-moedas',t:'Brilho no mato',d:'Derrote 2 slimes dourados',ev:'gold',n:2,co:70,xp:.12,hp:1,sp:1},
 {id:'d_skill',ic:'raio',t:'Treino de técnica',d:'Use 40 habilidades',ev:'skill',n:40,co:50,xp:.1,sp:2}];
const ROT_W=[
 {id:'w_camadas',ic:'portal-violeta',t:'Contrato: selar fendas',d:'Conclua 10 camadas da fenda',ev:'portal',n:10,co:400,xp:.6,item:3},
 {id:'w_caca',ic:'machado-batalha',t:'Contrato: caça grossa',d:'Derrote 300 monstros',ev:'kill',n:300,co:300,xp:.45,hp:5,sp:5},
 {id:'w_chefes',ic:'coroa',t:'Contrato: guardiões',d:'Derrote 8 mini-chefes',ev:'mini',n:8,co:300,xp:.45,item:2},
 {id:'w_s',ic:'trofeu',t:'Contrato: perfeição',d:'Tire nota S 3 vezes',ev:'gradeS',n:3,co:350,xp:.5,item:3}];
const ROT_BONUS={ic:'presente',t:'Bônus do dia',d:'Conclua as 3 diárias',co:120,item:2};
const rotIco=(ic,sym)=>`<span class="rsym"><img src="icones/pintados/${ic}.png" alt="" onerror="this.remove()"><i>${sym}</i></span>`;
const ROT_C={d:'#5fd17a',w:'#ff9a3c'};
const ROT={dk:'',wk:'',d:[],w:[],bonus:0};

function rotDay(t=Date.now()){const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function rotWeek(t=Date.now()){const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return'w'+rotDay(d.getTime())}
function rotHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rotPick(pool,n,key){let s=rotHash(key);const r=()=>{s=Math.imul(s^s>>>15,2246822507)+0x9e3779b9>>>0;return s/4294967296};
 const L=pool.map(q=>q.id);for(let i=L.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L.slice(0,n)}
/* troca de dia/semana: sorteia de novo e zera */
function rotSync(){const dk=rotDay(),wk=rotWeek();let ch=0;
 if(ROT.dk!==dk){ROT.dk=dk;ROT.d=rotPick(ROT_D,3,dk).map(id=>({id,v:0,ok:0}));ROT.bonus=0;ch=1}
 if(ROT.wk!==wk){ROT.wk=wk;ROT.w=rotPick(ROT_W,3,wk).map(id=>({id,v:0,ok:0}));ch=1}
 if(ch){dirty=1;rotBadge()}return ch}
const rotDef=(k,id)=>(k==='d'?ROT_D:ROT_W).find(q=>q.id===id);
function rotEv(ev,v=1){if(!ROT.dk)return;rotSync();const evs=[ev];if(ev==='grade'){evs.length=0;if(v<=1)evs.push('gradeA');if(v===0)evs.push('gradeS');v=1}
 for(const k of['d','w'])for(const e of ROT[k]){const D=rotDef(k,e.id);if(!D||e.ok||!evs.includes(D.ev)||e.v>=D.n)continue;
  e.v=Math.min(D.n,e.v+v);dirty=1;if(e.v>=D.n){toast(k==='d'?'↻ Diária pronta':'◆ Semanal pronta',D.t+' · resgate na Associação (B)',ROT_C[k]);snd('coin')}}
 rotBadge();if(!$('#asV').hidden)renderAssoc()}
const rotReady=()=>ROT.d.some(e=>!e.ok&&e.v>=rotDef('d',e.id).n)||ROT.w.some(e=>!e.ok&&e.v>=rotDef('w',e.id).n)||rotBonusReady();
const rotBonusReady=()=>!ROT.bonus&&ROT.d.length&&ROT.d.every(e=>e.ok);
function rotBadge(){const b=$('#rnk');if(b)b.classList.toggle('rdy',!!rotReady())}
/* prêmio: moedas crescem com o nível, EXP é uma fração do nível atual */
function rotPrize(D){const L=PROG.lvl;return{co:Math.round(D.co*(1+L*.08)),xp:Math.round((D.xp||0)*xpNeed(L)),hp:D.hp||0,sp:D.sp||0,item:D.item}}
function rotPrizeTxt(D){const p=rotPrize(D),a=[p.co+' moedas'];if(p.xp)a.push(p.xp+' EXP');if(p.hp)a.push('poção de vida ×'+p.hp);if(p.sp)a.push('poção de mana ×'+p.sp);if(p.item)a.push('item '+RAR[p.item].n+' ou melhor');return a.join(' · ')}
function rotGive(D,color){const p=rotPrize(D);if(p.item!==undefined&&BAG.length>=BAG_MAX){nope('Bolsa cheia: libere um espaço para resgatar');return 0}
 hero.coins+=p.co;ITEMS.hp+=p.hp;ITEMS.sp+=p.sp;let it=null;if(p.item!==undefined){it=rollItem(Math.max(rankIdx(),p.item),p.item);BAG.push(it);dropSnd(it.r,.3)}
 snd('chest');if(p.xp)gainXP(p.xp,hero.x,hero.y-20,hero.z);toast('Resgatado: '+D.t,rotPrizeTxt(D)+(it?' → '+itemName(it):''),color);dirty=1;return 1}
function rotClaim(k,i){const e=ROT[k][i],D=e&&rotDef(k,e.id);if(!D||e.ok||e.v<D.n)return;if(!rotGive(D,ROT_C[k]))return;e.ok=1;rotBadge();save();renderAssoc()}
function rotClaimBonus(){if(!rotBonusReady())return;if(!rotGive(ROT_BONUS,ROT_C.d))return;ROT.bonus=1;rotBadge();save();renderAssoc()}
function rotLeft(){const n=new Date(),m=new Date(n);m.setHours(24,0,0,0);const s=(m-n)/1000;return Math.floor(s/3600)+'h '+String(Math.floor(s%3600/60)).padStart(2,'0')+'min'}
function rotLeftW(){const n=new Date(),m=new Date(n);m.setHours(0,0,0,0);m.setDate(m.getDate()+(7-(m.getDay()+6)%7));const d=Math.floor((m-n)/864e5);return d?d+(d>1?' dias':' dia'):rotLeft()}
function rotHtml(){rotSync();const row=(k,e,i)=>{const D=rotDef(k,e.id),pr=Math.min(1,e.v/D.n),rd=!e.ok&&e.v>=D.n;
  return`<div class="pcard ctr${e.ok?' got':''}" style="--c:${ROT_C[k]}">${rotIco(D.ic,k==='d'?'↻':'◆')}<div class="pi"><b>${D.t}</b><span>${D.d} · ${e.v}/${D.n}</span>
  <div class="xb"><i style="width:${(pr*100).toFixed(1)}%;background:${ROT_C[k]}"></i></div><span class="rw">${rotPrizeTxt(D)}</span></div>
  <button data-rot="${k}${i}"${rd?'':' disabled'}>${e.ok?'Resgatado':rd?'Resgatar':'Em andamento'}</button></div>`};
 const nd=ROT.d.filter(e=>e.ok).length,bR=rotBonusReady();
 return`<h3 style="color:${ROT_C.d}">↻ Contratos do dia <small>renovam em ${rotLeft()}</small></h3><div class="plist">${ROT.d.map((e,i)=>row('d',e,i)).join('')}
  <div class="pcard ctr bonus${ROT.bonus?' got':''}" style="--c:${ROT_C.d}">${rotIco(ROT_BONUS.ic,'★')}<div class="pi"><b>${ROT_BONUS.t}</b><span>${ROT_BONUS.d} · ${nd}/3 resgatadas</span><span class="rw">${rotPrizeTxt(ROT_BONUS)}</span></div>
  <button id="rotB"${bR?'':' disabled'}>${ROT.bonus?'Resgatado':bR?'Resgatar':'Em andamento'}</button></div></div>
 <h3 style="color:${ROT_C.w}">◆ Contratos da semana <small>renovam em ${rotLeftW()}</small></h3><div class="plist">${ROT.w.map((e,i)=>row('w',e,i)).join('')}</div>`}
function rotBind(box){box.querySelectorAll('[data-rot]').forEach(b=>b.onclick=()=>rotClaim(b.dataset.rot[0],+b.dataset.rot.slice(1)));const bb=$('#rotB');if(bb)bb.onclick=rotClaimBonus}
function rotSave(){return{dk:ROT.dk,wk:ROT.wk,d:ROT.d,w:ROT.w,bonus:ROT.bonus}}
function rotLoad(s){const ok=(k,L)=>Array.isArray(L)?L.filter(e=>e&&rotDef(k,e.id)).map(e=>({id:e.id,v:Math.max(0,+e.v||0),ok:e.ok?1:0})):[];
 if(s){ROT.dk=String(s.dk||'');ROT.wk=String(s.wk||'');ROT.d=ok('d',s.d);ROT.w=ok('w',s.w);ROT.bonus=s.bonus?1:0;if(ROT.d.length!==3)ROT.dk='';if(ROT.w.length!==3)ROT.wk=''}
 rotSync();rotBadge()}
/* virou o dia com o jogo aberto */
setInterval(()=>{if(ready&&rotSync()){toast('↻ Novos contratos','Diárias renovadas na Associação (B)',ROT_C.d);if(!$('#asV').hidden)renderAssoc()}},30000);
