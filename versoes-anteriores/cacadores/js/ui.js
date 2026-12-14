'use strict';
const isTouch=matchMedia('(pointer:coarse)').matches;
let modalTab=null,ctxTab=null,dlgOpen=false,selItem=null,selMon='cogumelo';
function uiBlocking(){return !!modalTab||dlgOpen||!running}
function paused(){return !!modalTab||dlgOpen}

/* ---------- ícones ---------- */
const ICON={};
function icon(key){
 if(ICON[key])return ICON[key];
 const c=mk(16,16),g=painter(c.getContext('2d'));const[k,arg]=key.split(':');
 if(k==='weapon'){const w=arg;
  if(w==='espadachim'){g.line(3,13,12,4,'#e6ecf3');g.line(4,13,13,4,'#8b97a8');g.line(3,9,7,13,'#d8b04a');g.line(1,15,3,13,'#5a3a22')}
  else if(w==='arqueiro'){for(let t=-6;t<=6;t++)g.p(8+2.5*(1-(t/6)**2)*-1+3,8+t,'#a8743f');g.line(10,2,10,14,'#efe9da')}
  else if(w==='mago'){g.line(3,14,11,4,'#6b4a2a');g.r(10,1,4,4,'#c3a6ff');g.p(10,1,'#fff')}
  else{g.line(2,13,7,8,'#dfe6ee');g.line(9,13,14,8,'#dfe6ee');g.p(2,14,'#3a2a20');g.p(9,14,'#3a2a20')}}
 else if(k==='armor'){g.r(3,3,10,11,'#a9b5c4');g.r(3,3,10,2,'#e6edf5');g.r(6,3,4,2,'#2a2a33');g.r(1,3,2,5,'#8a96a8');g.r(13,3,2,5,'#8a96a8');g.r(3,10,10,1,'#4a3020')}
 else if(k==='acc'){ellipsePix(g,8,9,5,5,(dx,dy)=>dx*dx+dy*dy<.35?null:'#d8b04a');g.r(6,2,4,3,'#7fe8ff');g.p(6,2,'#fff')}
 else if(k==='mat'){
  if(arg==='erva'){g.line(8,14,8,5,'#3f8a45');g.line(8,10,4,6,'#3f8a45');g.line(8,9,12,5,'#3f8a45');g.r(7,3,3,3,'#8ff3ff');g.r(3,5,2,2,'#8ff3ff');g.r(11,4,2,2,'#8ff3ff')}
  else if(arg==='minerio'){ellipsePix(g,8,9,6,5,(dx,dy)=>dx+dy<-.4?'#9a99a3':'#6c6b75');g.r(5,7,2,2,'#e8a04a');g.r(9,10,2,2,'#e8a04a');g.p(10,6,'#ffe0a0')}
  else if(arg==='pelagem'){ellipsePix(g,8,9,6,4,(dx,dy)=>dy<0?'#a7acb6':'#7b808c');for(let x=3;x<14;x+=2)g.p(x,13,'#7b808c')}
  else if(arg==='essencia'){ellipsePix(g,8,9,4,5,(dx,dy)=>dx*dx+dy*dy<.3?'#ffd9f6':'#ff4fd0');g.p(8,2,'#ff4fd0');g.p(7,3,'#ff4fd0')}
  else if(arg==='fragmento'){for(let y=0;y<10;y++){const w=y<4?y+1:10-y;g.r(8-Math.floor(w/2),3+y,w,1,y<5?'#fff0a0':'#ffd24a')}}
  else if(arg==='pocao'){g.r(6,2,4,3,'#c9b994');g.r(4,5,8,9,'#ff5a6a');g.r(4,5,8,2,'#ffb0b8');g.r(5,7,2,4,'#ffd0d4')}}
 else if(k==='gem'){const col=GEMS[arg].c;for(let y=0;y<10;y++){const w=y<4?(y+1)*2:(10-y)*1.6;g.r(Math.round(8-w/2),3+y,Math.round(w),1,y<3?lt(col,.5):y>6?dk(col,.7):col)}}
 outline(c,'#0e0a10');return ICON[key]=c.toDataURL();
}
function itemIcon(it){return it.slot==='weapon'?icon('weapon:'+S.cls):icon(it.slot)}

/* ---------- HUD ---------- */
function uiAll(){uiSkillbar();uiHUD();uiTracker();uiMapName()}
function uiMapName(){$('#area').textContent=map?map.name:''}
function uiHUD(){
 if(!S||!pl)return;const r=rankOf(S.lvl);
 $('#hRk').textContent=RANKS[r];$('#hRk').style.background=RANKC[r];$('#hName').textContent=`${S.name} · Nv ${S.lvl} ${CLASSES[S.cls].n}`;
 $('#hpI').style.width=(100*pl.hp/ST.mhp).toFixed(1)+'%';$('#hpT').textContent=`${Math.ceil(pl.hp)}/${ST.mhp}`;
 $('#mpI').style.width=(100*pl.mp/ST.mmp).toFixed(1)+'%';$('#mpT').textContent=`${Math.floor(pl.mp)}/${ST.mmp}`;
 $('#xpI').style.width=(100*S.xp/xpNeed(S.lvl)).toFixed(1)+'%';
 $('#gold').textContent=$('#hGold').textContent=fmt(S.gold);
 const C=CLASSES[S.cls];
 document.querySelectorAll('#bar [data-sk]').forEach(b=>{const i=+b.dataset.sk,id=C.skills[i],SK=SKILLS[id],cd=pl.cd[id]||0,lock=S.lvl<SK.lvl;
  b.style.setProperty('--cd',(SK.cd?cd/SK.cd:0)*100+'%');b.classList.toggle('lock',lock);b.classList.toggle('nomp',pl.mp<SK.mp)});
 const db=$('#bar [data-act=dash]');db.style.setProperty('--cd',(pl.dashCd/1.2*100)+'%');
 const pb=$('#bar [data-act=pot]');pb.style.setProperty('--cd',(pl.potCd/6*100)+'%');pb.querySelector('b').textContent=S.mats.pocao;
}
function uiSkillbar(){
 const C=CLASSES[S.cls],keys=isTouch?['','','','']:['J','1','2','3'];
 $('#bar').innerHTML=C.skills.map((id,i)=>{const SK=SKILLS[id];return`<button data-sk="${i}" class="${i?'':'big'}" title="${esc(SK.n)}: ${esc(SK.d)}" aria-label="${esc(SK.n)}"><span class="ic">${esc(SK.n)}</span>${keys[i]?`<kbd>${keys[i]}</kbd>`:''}${SK.lvl>1?`<em>Nv ${SK.lvl}</em>`:''}</button>`}).join('')+
  `<button data-act="dash" aria-label="Esquiva"><span class="ic">Esquiva</span>${isTouch?'':'<kbd>Shift</kbd>'}</button><button data-act="pot" aria-label="Poção"><span class="ic">Poção <b>0</b></span>${isTouch?'':'<kbd>Q</kbd>'}</button>`;
}
function uiTracker(){
 if(!S)return;const rows=[];
 const mq=MAIN[S.q.main.i];if(mq)rows.push(['main',mq.t,S.q.main.state==='ready'?`Volte a ${NPCDEF[mq.giver].n}`:mq.obj.n?`${mq.d} ${Math.min(S.q.main.prog,mq.obj.n)}/${mq.obj.n}`:mq.d,mq.obj.type==='level'?`${Math.min(S.lvl,mq.obj.n)}/${mq.obj.n}`:'']);
 for(const id in S.q.side){const s=S.q.side[id],D=SIDE[id];if(s.state==='active')rows.push(['side',D.t,`${Math.min(s.prog,D.obj.n)}/${D.obj.n}`]);else if(s.state==='ready')rows.push(['side',D.t,`Volte a ${NPCDEF[D.giver].n}`])}
 {const L=S.q.daily.list,done=L.filter(e=>e.claimed).length,rd=L.find(e=>!e.claimed&&e.prog>=dailyDef(e.id).obj.n),nx=L.find(e=>!e.claimed);
 if(rd)rows.push(['daily',`Diárias ${done}/${L.length}`,`${dailyDef(rd.id).t}: pronta, resgate em Missões`]);else if(nx){const D=dailyDef(nx.id);rows.push(['daily',`Diárias ${done}/${L.length}`,`${D.t} ${nx.prog}/${D.obj.n}`])}}
 const w=S.q.weekly.list.find(e=>!e.claimed);if(w){const D=weeklyDef(w.id);rows.push(['weekly',D.t,w.prog>=D.obj.n?'Pronta: resgate em Missões (L)':`${w.prog}/${D.obj.n}`])}
 if(EVENT_ON&&!S.q.event.claimed)rows.push(['event',EVENT.n,S.q.event.prog>=EVENT.obj.n?'Pronto: fale com Corvin':`${S.q.event.prog}/${EVENT.obj.n}`]);
 $('#tracker').innerHTML=rows.slice(0,6).map(([k,t,p])=>`<div class="tq" style="--q:${QC[k]}"><i>${QI[k]}</i><div><b>${esc(t)}</b><span>${esc(p)}</span></div></div>`).join('');
}
function uiInteract(it){const b=$('#bInt');if(!b)return;if(it){b.hidden=false;b.textContent=it.label}else b.hidden=true}
let bannerT=0;
function banner(t,sub){const b=$('#banner');b.innerHTML=`<b>${esc(t)}</b>${sub?`<span>${esc(sub)}</span>`:''}`;b.classList.add('on');clearTimeout(bannerT);bannerT=setTimeout(()=>b.classList.remove('on'),2800)}
function areaBanner(n){const a=$('#areaB');a.textContent=n;a.classList.remove('on');void a.offsetWidth;a.classList.add('on')}
function toast(t,col='#e9e2cf',big){
 const box=$('#toasts'),d=document.createElement('div');d.className='toast'+(big?' big':'');d.style.setProperty('--c',col);d.textContent=t;box.appendChild(d);
 while(box.children.length>5)box.firstChild.remove();setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),400)},big?5200:3400);
}

/* ---------- Diálogo NPC ---------- */
function openNPC(id){
 const D=NPCDEF[id];let text='',btns=[];
 const mq=MAIN[S.q.main.i];
 if(mq&&mq.giver===id&&mq.obj.type==='talk'){text=mq.talk;giveReward(mq.rw);advanceMain();const nx=MAIN[S.q.main.i];text+=`\n\n${QI.main} Nova missão: ${nx.t}. ${nx.talk||nx.d}`}
 else if(mq&&mq.giver===id&&S.q.main.state==='ready'){text=mq.done||'Muito bem.';giveReward(mq.rw);advanceMain();const nx=MAIN[S.q.main.i];if(nx&&nx.obj.type!=='none')text+=`\n\n${QI.main} Nova missão: ${nx.t}. ${nx.talk||nx.d}`;else if(nx)text+=`\n\n${nx.d}`}
 else{
  for(const sid in SIDE){const SD=SIDE[sid];if(SD.giver!==id)continue;const s=S.q.side[sid];
   if(s&&s.state==='ready'){text=SD.done;s.state='done';giveReward(SD.rw);break}
   if(!s&&S.lvl>=SD.lvl){text=SD.talk;btns.push([`${QI.side} Aceitar: ${SD.t}`,()=>{S.q.side[sid]={state:'active',prog:0};toast(`${QI.side} Missão aceita: ${SD.t}`,QC.side);uiTracker();saveSoon();closeDlg()},'side']);break}
  }
  if(!text)text={varo:mq&&S.q.main.state==='active'?`${mq.t}: ${mq.d}`:'Fique atento aos portais, caçador.',
   lyra:'Aqui ficam as diárias e os contratos semanais da Associação. As diárias renovam à meia-noite e os contratos toda segunda.',
   brunna:'Traga minério e eu deixo seu equipamento mais forte. Três fragmentos viram uma gema.',
   teo:'Poções fresquinhas e compro o que você achar pelo caminho!',
   ilsa:'O Cristal guarda a Bênção do Deus Protetor. Enquanto ele brilhar, Aurelia resiste.',
   corvin:EVENT_ON?(S.q.event.claimed?'Você já honrou a Lua Rubra. Volte no próximo evento!':`A Lua Rubra está no céu por mais ${eventDaysLeft()} dias. ${EVENT.d} A recompensa é a Aura Rubra.`):'Nenhum evento agora.'}[id];
 }
 if(id==='lyra')btns.push(['Ver missões',()=>{closeDlg();openModal('missoes')},'daily']);
 if(id==='brunna')btns.push(['Abrir forja',()=>{closeDlg();openModal('forja','forja')}]);
 if(id==='teo')btns.push(['Abrir loja',()=>{closeDlg();openModal('loja','loja')}]);
 if(id==='corvin'&&EVENT_ON&&!S.q.event.claimed&&S.q.event.prog>=EVENT.obj.n)btns.push([`${QI.event} Receber recompensa`,()=>{claimRepeat('event');closeDlg()},'event']);
 btns.push(['Fechar',closeDlg]);
 $('#dlgN').textContent=D.n;$('#dlgR').textContent=D.role;$('#dlgT').textContent=text;
 const pv=$('#dlgP').getContext('2d');pv.clearRect(0,0,32,40);pv.drawImage(frames(npcLook(id)).down.idle[0],0,0);
 const bx=$('#dlgB');bx.innerHTML='';btns.forEach(([t,fn,q])=>{const b=document.createElement('button');b.textContent=t;if(q)b.style.setProperty('--q',QC[q]),b.classList.add('qb');b.onclick=fn;bx.appendChild(b)});
 $('#dlg').hidden=false;dlgOpen=true;bx.firstChild?.focus();
 const n=map.npcs.find(n=>n.id===id);if(n)n.dir=Math.abs(pl.x-n.x)>Math.abs(pl.y-n.y)?(pl.x>n.x?'right':'left'):(pl.y>n.y?'down':'up');
}
function advanceMain(){S.q.main.i=Math.min(MAIN.length-1,S.q.main.i+1);S.q.main.prog=0;S.q.main.state='active';checkLevelQuest();uiTracker();saveSoon()}
function closeDlg(){$('#dlg').hidden=true;dlgOpen=false;cv.focus?.()}

/* ---------- Modal ---------- */
const TABS=[['personagem','Personagem','C'],['inventario','Inventário','I'],['missoes','Missões','L'],['conquistas','Conquistas','O'],['bestiario','Bestiário','B'],['passe','Passe','P']];
function openModal(tab,ctx){if(ctx!==undefined)ctxTab=ctx;else if(tab!=='forja'&&tab!=='loja'&&!['forja','loja'].includes(modalTab))ctxTab=null;modalTab=tab;$('#modal').hidden=false;renderModal()}
function closeModal(){modalTab=null;ctxTab=null;$('#modal').hidden=true;selItem=null;saveSoon()}
function renderModal(){
 const tabs=[...TABS];if(ctxTab==='forja')tabs.push(['forja','Forja','']);if(ctxTab==='loja')tabs.push(['loja','Loja','']);
 $('#mTabs').innerHTML=tabs.map(([id,n,k])=>`<button role="tab" aria-selected="${id===modalTab}" data-tab="${id}">${n}${k&&!isTouch?` <kbd>${k}</kbd>`:''}</button>`).join('');
 const body=$('#mBody');body.innerHTML=({personagem:tabChar,inventario:tabInv,missoes:tabQuests,conquistas:tabAch,bestiario:tabBest,passe:tabPass,forja:tabForge,loja:tabShop}[modalTab])();
 afterRender();
}
function bar(p,col){return`<div class="pb"><i style="width:${clamp(p*100,0,100).toFixed(1)}%;background:${col}"></i></div>`}
function statRows(){const r=[['Vida',ST.mhp],['Mana',ST.mmp],['Ataque',ST.atk],['Defesa',ST.def],['Crítico',Math.round(ST.crit*100)+'%'],['Velocidade',ST.spd]];if(ST.dmg)r.push(['Dano extra','+'+Math.round(ST.dmg*100)+'%']);if(ST.xp)r.push(['XP extra','+'+Math.round(ST.xp*100)+'%']);if(ST.drop)r.push(['Drop extra','+'+Math.round(ST.drop*100)+'%']);return r}
function tabChar(){
 const C=CLASSES[S.cls],ab=achBonus(),own=t=>S.cos.owned.filter(id=>COSM[id].t===t);
 const sel=(t,label,cur)=>`<h3>${label}</h3><div class="chips">${[['','Padrão'],...own(t).map(id=>[id,COSM[id].n])].map(([id,n])=>`<button data-cos="${t}" data-v="${id}" aria-pressed="${cur===id}">${esc(n)}</button>`).join('')}</div>`;
 return`<div class="cols"><div><canvas id="charPv" width="32" height="40" class="pvBig"></canvas><p class="big">${esc(S.name)}</p><p class="muted">${C.n} · Nível ${S.lvl} · Rank ${RANKS[rankOf(S.lvl)]}</p>
 <p class="muted">XP ${fmt(S.xp)}/${fmt(xpNeed(S.lvl))}</p></div>
 <div><h3>Atributos</h3><dl class="stats">${statRows().map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>
 <h3>Bônus permanentes da conta</h3><p class="muted">${Object.keys(ab).length?esc(statTxt(ab)):'Complete conquistas para ganhar bônus permanentes.'}</p>
 <h3>Habilidades</h3><ul class="sk">${C.skills.map(id=>{const k=SKILLS[id];return`<li class="${S.lvl<k.lvl?'off':''}"><b>${esc(k.n)}</b> ${k.mp?`· ${k.mp} mana `:''}${k.cd>1?`· ${k.cd}s`:''} ${S.lvl<k.lvl?`· nível ${k.lvl}`:''}<br><span>${esc(k.d)}</span></li>`}).join('')}</ul></div>
 <div>${sel('cape','Capa',S.cos.cape)}${sel('aura','Aura',S.cos.aura)}${sel('title','Título',S.cos.title)}
 <h3>Jogo</h3><p class="muted">O progresso é salvo sozinho.</p><button id="toTitle">Voltar à tela inicial</button></div></div>`;
}
function itemCard(it,actions){
 const s=itemStats(it),slotN={weapon:'Arma',armor:'Armadura',acc:'Acessório'}[it.slot];
 return`<div class="card" style="--r:${RAR[it.rar].c}"><div class="ct"><img src="${itemIcon(it)}" alt=""><div><b>${esc(it.name)}${it.ref?` +${it.ref}`:''}</b><span>${RAR[it.rar].n} · ${slotN} · nível ${it.lvl} · poder ${itemPower(it)}</span></div></div>
 <ul>${Object.entries(s).map(([k,v])=>`<li>${STATN[k]}: ${k==='crit'?(v*100).toFixed(1)+'%':v}</li>`).join('')}</ul>
 ${it.sock?`<div class="socks">${Array.from({length:it.sock},(_,i)=>it.gems[i]?`<img src="${icon('gem:'+it.gems[i])}" alt="${GEMS[it.gems[i]].n}" title="${GEMS[it.gems[i]].n}">`:'<i title="Encaixe vazio"></i>').join('')}</div>`:''}
 <div class="row">${actions||''}</div></div>`;
}
function tabInv(){
 const slots=['weapon','armor','acc'],sn={weapon:'Arma',armor:'Armadura',acc:'Acessório'};
 const it=selItem&&(S.inv.find(i=>i.uid===selItem)||slots.map(s=>S.eq[s]).find(i=>i&&i.uid===selItem));
 const equipped=it&&slots.some(s=>S.eq[s]===it);
 const cur=it&&!equipped?S.eq[it.slot]:null;
 return`<div class="cols inv"><div><h3>Equipado</h3><div class="eq">${slots.map(s=>{const e=S.eq[s];return`<button data-it="${e?e.uid:''}" class="slot" style="--r:${e?RAR[e.rar].c:'#2e443c'}" ${e?'':'disabled'}>${e?`<img src="${itemIcon(e)}" alt="">`:''}<span>${sn[s]}${e?`<br><b>${esc(e.name)}${e.ref?' +'+e.ref:''}</b>`:'<br>vazio'}</span></button>`}).join('')}</div>
  <h3>Materiais</h3><div class="mats">${Object.keys(MATS).map(k=>`<div><img src="${icon('mat:'+k)}" alt=""><span>${MATS[k].n}</span><b>${S.mats[k]||0}</b></div>`).join('')}${Object.keys(GEMS).map(k=>`<div><img src="${icon('gem:'+k)}" alt=""><span>${GEMS[k].n}</span><b>${S.gems[k]}</b></div>`).join('')}<div><span>Ouro</span><b>${fmt(S.gold)}</b></div></div></div>
 <div><h3>Bolsa ${S.inv.length}/40</h3><div class="grid">${S.inv.map(i=>`<button data-it="${i.uid}" class="cell${i.uid===selItem?' on':''}" style="--r:${RAR[i.rar].c}" title="${esc(i.name)}"><img src="${itemIcon(i)}" alt="${esc(i.name)}">${i.ref?`<em>+${i.ref}</em>`:''}</button>`).join('')||'<p class="muted" style="grid-column:1/-1">Derrote monstros e feche portais para achar equipamentos.</p>'}</div></div>
 <div>${it?itemCard(it,equipped?'':`<button data-equip="${it.uid}" class="pri">Equipar</button>`)+(cur?`<h3>Comparar com o equipado</h3>${itemCard(cur)}`:''):'<p class="muted">Selecione um item para ver detalhes.</p>'}</div></div>`;
}
function qRow(kind,t,d,prog,n,act){return`<div class="qr" style="--q:${QC[kind]}"><i>${QI[kind]}</i><div><b>${esc(t)}</b><span>${esc(d)}</span>${n?bar(prog/n,QC[kind])+`<small>${Math.min(prog,n)}/${n}</small>`:''}</div>${act||''}</div>`}
function tabQuests(){
 const mq=MAIN[S.q.main.i],h=[];
 h.push(`<h3 style="color:${QC.main}">${QI.main} Principal</h3>`);
 if(mq)h.push(qRow('main',mq.t,S.q.main.state==='ready'?`Concluída: volte a ${NPCDEF[mq.giver].n}.`:mq.d,mq.obj.type==='level'?S.lvl:S.q.main.prog,mq.obj.n||0));
 h.push(`<h3 style="color:${QC.side}">${QI.side} Secundárias</h3>`);
 let any=0;for(const id in SIDE){const s=S.q.side[id],D=SIDE[id];if(!s){if(S.lvl>=D.lvl){any=1;h.push(qRow('side',D.t,`Disponível com ${NPCDEF[D.giver].n}.`,0,0))}continue}if(s.state==='done')continue;any=1;h.push(qRow('side',D.t,s.state==='ready'?`Concluída: volte a ${NPCDEF[D.giver].n}.`:D.d,s.prog,D.obj.n))}
 if(!any)h.push('<p class="muted">Nenhuma no momento.</p>');
 const now=new Date(),mid=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1),hrs=Math.ceil((mid-now)/36e5);
 h.push(`<h3 style="color:${QC.daily}">${QI.daily} Diárias <small>renovam em ${hrs}h</small></h3>`);
 S.q.daily.list.forEach((e,i)=>{const D=dailyDef(e.id);h.push(qRow('daily',D.t,D.d+' Recompensa: '+rwTxt(D.rw),e.prog,D.obj.n,e.claimed?'<span class="ok">Resgatada</span>':e.prog>=D.obj.n?`<button data-claim="daily" data-i="${i}" class="pri">Resgatar</button>`:''))});
 h.push(`<h3 style="color:${QC.weekly}">${QI.weekly} Semanais <small>contratos da Associação</small></h3>`);
 S.q.weekly.list.forEach((e,i)=>{const D=weeklyDef(e.id);h.push(qRow('weekly',D.t,D.d+' Recompensa: '+rwTxt(D.rw),e.prog,D.obj.n,e.claimed?'<span class="ok">Resgatada</span>':e.prog>=D.obj.n?`<button data-claim="weekly" data-i="${i}" class="pri">Resgatar</button>`:''))});
 h.push(`<h3 style="color:${QC.event}">${QI.event} Evento: ${EVENT.n} <small>termina em ${eventDaysLeft()} dias</small></h3>`);
 h.push(qRow('event',EVENT.t,EVENT.d+' Recompensa: '+rwTxt(EVENT.rw),S.q.event.prog,EVENT.obj.n,S.q.event.claimed?'<span class="ok">Resgatada</span>':S.q.event.prog>=EVENT.obj.n?`<button data-claim="event" class="pri">Resgatar</button>`:''));
 return`<div class="ql">${h.join('')}</div>`;
}
function rwTxt(rw){const p=[];if(rw.gold)p.push(rw.gold+' ouro');if(rw.mat)p.push(rw.mat[1]+' '+MATS[rw.mat[0]].n);if(rw.gem)p.push('1 gema');if(rw.cos)p.push(COSM[rw.cos].n);if(rw.pass)p.push(rw.pass+' XP de passe');return p.join(', ')}
function tabAch(){
 const ab=achBonus(),done=ACH.filter(a=>S.ach[a.id]).length;
 return`<p class="lead">${done} de ${ACH.length} conquistas · bônus permanentes da conta: <b>${Object.keys(ab).length?esc(statTxt(ab)):'nenhum ainda'}</b></p>
 <div class="al">${ACH.map(a=>{const v=Math.min(a.v(S),a.goal),ok=S.ach[a.id];return`<div class="ar${ok?' done':''}"><div><b>${esc(a.n)}</b><span>${esc(a.d)}</span>${bar(v/a.goal,ok?'#ffb347':'#7fe8ff')}<small>${fmt(v)}/${fmt(a.goal)}</small></div><em>${esc(statTxt(a.rw))}</em></div>`}).join('')}</div>`;
}
function tabBest(){
 const keys=Object.keys(MONS),M=MONS[selMon],n=S.st.k[selMon]||0;
 return`<div class="cols best"><div class="bgrid">${keys.map(k=>{const c=S.st.k[k]||0;return`<button data-mon="${k}" class="${k===selMon?'on':''}"><canvas data-mpv="${k}" width="56" height="58"></canvas><span>${c?esc(MONS[k].n):'???'}</span><small>${c} derrotados</small></button>`}).join('')}</div>
 <div class="bd">${n?`<h3>${esc(M.n)}</h3><p>${esc(M.d)}</p><dl class="stats"><dt>Nível</dt><dd>${M.lvl}</dd><dt>Vida</dt><dd>${M.hp}</dd><dt>Ataque</dt><dd>${M.atk}</dd><dt>Onde</dt><dd>${M.cat==='fenda'?'Portais':'Bosque de Vellmar'}</dd><dt>Derrotados</dt><dd>${n}</dd></dl>
  <h3>Saque</h3><p class="muted">${n>=BEST_TIERS[1]?M.drops.map(([k,c])=>`${k==='item'?'Equipamento':MATS[k].n} (${c>=1?'garantido':Math.round(c*100)+'%'})`).join(', '):'Derrote 25 para revelar.'}</p>
  <h3>Níveis de estudo</h3><ul class="tiers">${BEST_TIERS.map((t,i)=>`<li class="${n>=t?'ok':''}">${t} derrotados: ${['ficha do monstro','revela o saque e +5% de dano contra ele','+10% de dano contra ele'][i]}</li>`).join('')}</ul>`:'<h3>???</h3><p class="muted">Derrote este monstro uma vez para registrá-lo no bestiário.</p>'}</div></div>`;
}
function tabPass(){
 const lv=Math.min(PASS_LV,Math.floor(S.pass.xp/PASS_XP)),into=S.pass.xp-lv*PASS_XP;
 const rw=r=>r.gold?`${r.gold} ouro`:r.mat?`${r.n} ${MATS[r.mat].n}`:r.gem?'Gema':r.cos?COSM[r.cos].n:r.item?`Arma ${RAR[r.item].n.toLowerCase()}`:'';
 const cell=(track,i)=>{const r=PASS[track][i],got=S.pass[track==='free'?'cf':'ce'].includes(i),can=lv>=i+1&&(track==='free'||S.pass.elite);
  return`<div class="pc ${track}${got?' got':''}${r.cos?' cos':''}"><span>${esc(rw(r))}</span>${got?'<small>Resgatado</small>':can?`<button data-pass="${track}" data-i="${i}" class="pri">Resgatar</button>`:`<small>${track==='elite'&&!S.pass.elite?'Elite':'Nível '+(i+1)}</small>`}</div>`};
 return`<div class="ph"><div><h3>Temporada 1: Fendas Rubras</h3><p class="muted">Ganhe XP de passe com missões e portais. Nível ${lv}/${PASS_LV}${lv<PASS_LV?` · ${into}/${PASS_XP} XP`:''}</p>${bar(lv>=PASS_LV?1:into/PASS_XP,'#ffb347')}</div>
 <div class="elite">${S.pass.elite?'<b>Passe de Elite ativo</b>':'<button id="eliteBtn" class="pri">Ativar Passe de Elite (simulação)</button><small>Demonstração: ativa de graça. No jogo final seria uma compra pela loja oficial.</small>'}</div></div>
 <div class="pscroll" tabindex="0"><div class="ptrack"><div class="plab"><span>Nível</span><span>Gratuito</span><span>Elite</span></div>${Array.from({length:PASS_LV},(_,i)=>`<div class="pcol${lv>=i+1?' reach':''}"><b>${i+1}</b>${cell('free',i)}${cell('elite',i)}</div>`).join('')}</div></div>`;
}
function tabForge(){
 const items=[...['weapon','armor','acc'].map(s=>S.eq[s]).filter(Boolean),...S.inv];
 const it=items.find(i=>i.uid===selItem)||items[0];if(it)selItem=it.uid;
 let ref='';if(it){const n=it.ref;if(n>=10)ref='<p>Refino máximo alcançado.</p>';else{const cost={min:n+1,gold:40*(n+1),ess:n>=5?n-4:0},rate=REFINE_RATE[n];
  ref=`<p>Próximo: <b>+${n+1}</b> · chance ${Math.round(rate*100)}% · custo ${cost.min} Minério, ${cost.gold} ouro${cost.ess?`, ${cost.ess} Essência`:''}</p><p class="muted">Cada nível de refino aumenta os atributos base em 8%. Se falhar, só os materiais são perdidos. A partir de +7 a arma brilha.</p>
  <button id="doRef" class="pri" ${S.mats.minerio>=cost.min&&S.gold>=cost.gold&&S.mats.essencia>=cost.ess?'':'disabled'}>Refinar</button>`}}
 const free=it&&it.gems.length<it.sock;
 return`<div class="cols"><div><h3>Escolha o item</h3><div class="grid">${items.map(i=>`<button data-fit="${i.uid}" class="cell${i.uid===selItem?' on':''}" style="--r:${RAR[i.rar].c}" title="${esc(i.name)}"><img src="${itemIcon(i)}" alt="${esc(i.name)}">${i.ref?`<em>+${i.ref}</em>`:''}</button>`).join('')}</div></div>
 <div>${it?itemCard(it):''}<h3>Refino</h3>${ref}<p class="muted">Você tem ${S.mats.minerio} Minério, ${S.mats.essencia} Essência e ${fmt(S.gold)} ouro.</p></div>
 <div><h3>Criar gema</h3><p class="muted">3 Fragmentos + 50 ouro. Você tem ${S.mats.fragmento} fragmentos.</p><div class="chips">${Object.keys(GEMS).map(g=>`<button data-craft="${g}" ${S.mats.fragmento>=3&&S.gold>=50?'':'disabled'}><img src="${icon('gem:'+g)}" alt="">${GEMS[g].n}<small>${GEMS[g].t}</small></button>`).join('')}</div>
 <h3>Engastar no item</h3>${it?(it.sock?`<p class="muted">Encaixes: ${it.gems.length}/${it.sock}. Itens raros têm 1 encaixe, épicos 2 e lendários 3.</p>${free?`<div class="chips">${Object.keys(GEMS).map(g=>`<button data-sock="${g}" ${S.gems[g]>0?'':'disabled'}><img src="${icon('gem:'+g)}" alt="">${GEMS[g].n} (${S.gems[g]})</button>`).join('')}</div>`:'<p>Todos os encaixes estão ocupados.</p>'}`:'<p class="muted">Este item não tem encaixes. Itens raros ou melhores têm.</p>'):''}</div></div>`;
}
function tabShop(){
 const sell=S.inv;
 return`<div class="cols"><div><h3>Comprar</h3><div class="shop"><div><img src="${icon('mat:pocao')}" alt=""><span>Poção de Vida<small>cura 35% da vida · você tem ${S.mats.pocao}</small></span><button data-buy="1" ${S.gold>=15?'':'disabled'}>1 por 15</button><button data-buy="5" ${S.gold>=70?'':'disabled'}>5 por 70</button></div></div>
 <h3>Vender materiais</h3><div class="shop">${['pelagem','erva','minerio'].map(k=>`<div><img src="${icon('mat:'+k)}" alt=""><span>${MATS[k].n}<small>você tem ${S.mats[k]} · ${k==='pelagem'?6:4} ouro cada</small></span><button data-sellm="${k}" ${S.mats[k]>0?'':'disabled'}>Vender 1</button></div>`).join('')}</div></div>
 <div><h3>Vender equipamentos</h3><button id="sellCommon" ${sell.some(i=>i.rar===0&&!i.ref)?'':'disabled'}>Vender todos os comuns sem refino</button>
 <div class="sl">${sell.map(i=>`<div style="--r:${RAR[i.rar].c}"><img src="${itemIcon(i)}" alt=""><span><b>${esc(i.name)}${i.ref?' +'+i.ref:''}</b><small>${RAR[i.rar].n} · poder ${itemPower(i)}</small></span><button data-sell="${i.uid}">${itemPrice(i)} ouro</button></div>`).join('')||'<p class="muted">Nada para vender.</p>'}</div></div></div>`;
}
function afterRender(){
 const pv=$('#charPv');if(pv){const c=pv.getContext('2d');c.clearRect(0,0,32,40);c.drawImage(frames(pl.L).down.idle[0],0,0)}
 document.querySelectorAll('[data-mpv]').forEach(c=>{const k=c.dataset.mpv,A=MSPR[k],img=A.fr[0],x=c.getContext('2d'),s=Math.max(1,Math.floor(Math.min(56/img.width,58/img.height)));x.imageSmoothingEnabled=false;
  x.drawImage(img,(56-img.width*s)/2,(58-img.height*s)/2,img.width*s,img.height*s);if(!S.st.k[k]){x.globalCompositeOperation='source-in';x.fillStyle='#1b2622';x.fillRect(0,0,56,58);x.globalCompositeOperation='source-over'}});
}
function equip(uid){const i=S.inv.findIndex(x=>x.uid===uid);if(i<0)return;const it=S.inv[i];S.inv.splice(i,1);if(S.eq[it.slot])S.inv.push(S.eq[it.slot]);S.eq[it.slot]=it;recalc();toast(`Equipado: ${it.name}`,RAR[it.rar].c);saveSoon()}
function onModalClick(e){
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.tab){modalTab=d.tab;selItem=null;renderModal();return}
 if(d.it){selItem=+d.it;renderModal();return}
 if(d.equip){equip(+d.equip);renderModal();return}
 if(d.claim){claimRepeat(d.claim,+d.i);renderModal();return}
 if(d.mon){selMon=d.mon;renderModal();return}
 if(d.pass){const tr=d.pass,i=+d.i,key=tr==='free'?'cf':'ce';if(!S.pass[key].includes(i)){S.pass[key].push(i);passReward(PASS[tr][i])}renderModal();return}
 if(b.id==='eliteBtn'){S.pass.elite=1;toast('Passe de Elite ativado (simulação)','#ffb347');saveSoon();renderModal();return}
 if(d.cos!==undefined){S.cos[d.cos]=d.v;recalc();saveSoon();renderModal();return}
 if(b.id==='toTitle'){closeModal();doSave();running=false;showTitle(snapshotSave());return}
 if(d.fit){selItem=+d.fit;renderModal();return}
 if(b.id==='doRef'){const it=[...['weapon','armor','acc'].map(s=>S.eq[s]).filter(Boolean),...S.inv].find(i=>i.uid===selItem);if(!it)return;const n=it.ref,cost={min:n+1,gold:40*(n+1),ess:n>=5?n-4:0};
  if(S.mats.minerio<cost.min||S.gold<cost.gold||S.mats.essencia<cost.ess)return;S.mats.minerio-=cost.min;S.gold-=cost.gold;S.mats.essencia-=cost.ess;
  if(Math.random()<REFINE_RATE[n]){it.ref++;S.st.refMax=Math.max(S.st.refMax,it.ref);toast(`Refino bem-sucedido: ${it.name} +${it.ref}`,'#7dff9a');burst(pl.x,pl.y-14,'#ffe07a',30,60,.8)}else toast('O refino falhou. Os materiais foram perdidos.','#ff6b6b');
  recalc();checkAch();saveSoon();renderModal();return}
 if(d.craft){if(S.mats.fragmento>=3&&S.gold>=50){S.mats.fragmento-=3;S.gold-=50;S.gems[d.craft]++;toast(`Gema criada: ${GEMS[d.craft].n}`,GEMS[d.craft].c);saveSoon()}renderModal();return}
 if(d.sock){const it=[...['weapon','armor','acc'].map(s=>S.eq[s]).filter(Boolean),...S.inv].find(i=>i.uid===selItem);if(it&&it.gems.length<it.sock&&S.gems[d.sock]>0){S.gems[d.sock]--;it.gems.push(d.sock);S.st.gems++;toast(`${GEMS[d.sock].n} engastado em ${it.name}`,GEMS[d.sock].c);recalc();checkAch();saveSoon()}renderModal();return}
 if(d.buy){const n=+d.buy,c=n===5?70:15;if(S.gold>=c){S.gold-=c;S.mats.pocao+=n;saveSoon()}renderModal();return}
 if(d.sellm){const k=d.sellm;if(S.mats[k]>0){S.mats[k]--;S.gold+=k==='pelagem'?6:4;saveSoon()}renderModal();return}
 if(d.sell){const i=S.inv.findIndex(x=>x.uid===+d.sell);if(i>=0){S.gold+=itemPrice(S.inv[i]);S.inv.splice(i,1);saveSoon()}renderModal();return}
 if(b.id==='sellCommon'){let g=0;S.inv=S.inv.filter(i=>{if(i.rar===0&&!i.ref){g+=itemPrice(i);return false}return true});S.gold+=g;toast(`Vendido por ${g} ouro`,'#ffd24a');saveSoon();renderModal();return}
}

/* ---------- Título e criação ---------- */
let createState={cls:'espadachim',skin:SKINS[0],hair:'espetado',hairC:HAIRC[0][0],name:''};
function showTitle(save){
 $('#title').hidden=false;$('#create').hidden=true;$('#gameUI').hidden=true;
 const c=$('#contBtn');c.hidden=!save;if(save)c.querySelector('small').textContent=`${save.name} · ${CLASSES[save.cls]?.n||''} nível ${save.lvl}`;
 c.onclick=()=>{S=migrate(save);beginPlay()};
 $('#newBtn').onclick=()=>{if(save){$('#confirm').hidden=false}else openCreate()};
}
function beginPlay(){$('#title').hidden=true;$('#create').hidden=true;$('#gameUI').hidden=false;
 for(const k in maps)delete maps[k];startGame();}
function openCreate(){$('#title').hidden=true;$('#create').hidden=false;$('#confirm').hidden=true;renderCreate();$('#cName').focus()}
function createLook(cls){const C=CLASSES[cls];return Object.assign({},C.look,{skin:createState.skin,hair:createState.hair,hairC:createState.hairC,aff:C.aff})}
function renderCreate(){
 $('#cClasses').innerHTML=Object.entries(CLASSES).map(([k,C])=>`<button data-cls="${k}" aria-pressed="${k===createState.cls}" style="--a:${C.aff}"><canvas data-cpv="${k}" width="32" height="40"></canvas><b>${C.n}</b><span>${C.role}</span></button>`).join('');
 const C=CLASSES[createState.cls];
 $('#cInfo').innerHTML=`<h3>${C.n}</h3><p>${esc(C.desc)}</p><dl class="stats"><dt>Vida</dt><dd>${C.base.hp}</dd><dt>Mana</dt><dd>${C.base.mp}</dd><dt>Ataque</dt><dd>${C.base.atk}</dd><dt>Defesa</dt><dd>${C.base.def}</dd><dt>Crítico</dt><dd>${Math.round(C.base.crit*100)}%</dd></dl>
  <ul class="sk">${C.skills.map(id=>`<li><b>${SKILLS[id].n}</b>${SKILLS[id].lvl>1?` · nível ${SKILLS[id].lvl}`:''}<br><span>${SKILLS[id].d}</span></li>`).join('')}</ul>`;
 const sw=(arr,key)=>arr.map(([v,n])=>`<button class="sw" data-ck="${key}" data-v="${v}" aria-label="${n}" title="${n}" aria-pressed="${createState[key]===v}" style="--c:${v}"><i></i></button>`).join('');
 $('#cSkin').innerHTML=sw(SKINS.map((s,i)=>[s,'Tom '+(i+1)]),'skin');
 $('#cHair').innerHTML=HAIRS.map(h=>`<button data-ck="hair" data-v="${h.v}" aria-pressed="${createState.hair===h.v}">${h.n}</button>`).join('');
 $('#cHairC').innerHTML=sw(HAIRC,'hairC');
}
let cpvF=0;
setInterval(()=>{if($('#create').hidden)return;cpvF=(cpvF+1)%16;document.querySelectorAll('[data-cpv]').forEach(c=>{const k=c.dataset.cpv,sel=k===createState.cls,F=frames(createLook(k)),x=c.getContext('2d');x.clearRect(0,0,32,40);
 x.drawImage(sel?F[['down','right','up','left'][Math.floor(cpvF/4)]].walk[cpvF%4]:F.down.idle[cpvF>>3&1],0,0)})},140);

/* ---------- Ligações ---------- */
function bindUI(){
 $('#mBody').addEventListener('click',onModalClick);$('#mTabs').addEventListener('click',onModalClick);
 $('#mClose').onclick=closeModal;
 $('#menuBtns').addEventListener('click',e=>{const b=e.target.closest('[data-open]');if(b)openModal(b.dataset.open)});
 $('#cClasses').addEventListener('click',e=>{const b=e.target.closest('[data-cls]');if(b){createState.cls=b.dataset.cls;renderCreate()}});
 $('#create').addEventListener('click',e=>{const b=e.target.closest('[data-ck]');if(b){createState[b.dataset.ck]=b.dataset.v;renderCreate()}});
 $('#cForm').addEventListener('submit',e=>{e.preventDefault();const n=$('#cName').value.trim().slice(0,14)||'Caçador';
  S=newSave(n,createState.cls,{skin:createState.skin,hair:createState.hair,hairC:createState.hairC});starterGear();beginPlay();
  setTimeout(()=>banner(`Bem-vindo a Aurelia, ${n}`,'Fale com o Comandante Varo, marcado com ★'),3300)});
 $('#cBack').onclick=()=>showTitle(loadLocal());
 $('#confYes').onclick=()=>{try{localStorage.removeItem(SAVE_KEY)}catch(e){}openCreate()};
 $('#confNo').onclick=()=>{$('#confirm').hidden=true};
 $('#bar').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();if(b.dataset.sk!==undefined)useSkill(+b.dataset.sk);else if(b.dataset.act==='dash')dodge();else potion()});
 $('#bInt').addEventListener('pointerdown',e=>{e.preventDefault();doInteract()});
 addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT')return;
  if(e.code==='Escape'){if(modalTab)closeModal();else if(dlgOpen)closeDlg();return}
  const tab=TABS.find(t=>'Key'+t[2]===e.code);
  if(tab&&running&&!dlgOpen){e.preventDefault();if(modalTab===tab[0])closeModal();else openModal(tab[0]);return}
  if(!running||modalTab||dlgOpen)return;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)){if(e.target.tagName==='BUTTON'&&e.code==='Space')return;e.preventDefault()}
  K.add(e.code);
  if(e.repeat)return;
  if(e.code==='Space'||e.code==='KeyJ')useSkill(0);
  else if(e.code==='Digit1'||e.code==='KeyK')useSkill(1);
  else if(e.code==='Digit2'||e.code==='KeyU')useSkill(2);
  else if(e.code==='Digit3'||e.code==='KeyH')useSkill(3);
  else if(e.code==='ShiftLeft'||e.code==='ShiftRight')dodge();
  else if(e.code==='KeyQ')potion();
  else if(e.code==='KeyE'||e.code==='KeyF'||e.code==='Enter')doInteract();
 });
 addEventListener('keyup',e=>K.delete(e.code));addEventListener('blur',()=>K.clear());
 let held=0;setInterval(()=>{if(running&&!uiBlocking()&&(K.has('Space')||K.has('KeyJ')||held))useSkill(0)},120);
 cv.addEventListener('pointerdown',e=>{if(!running)return;
  if(e.pointerType==='touch'){const r=stage.getBoundingClientRect();joy={id:e.pointerId,x0:e.clientX-r.left,y0:e.clientY-r.top,vx:0,vy:0};cv.setPointerCapture(e.pointerId)}
  else{held=1;useSkill(0)}});
 cv.addEventListener('pointermove',e=>{if(!joy||e.pointerId!==joy.id)return;const r=stage.getBoundingClientRect();let dx=(e.clientX-r.left-joy.x0)/40,dy=(e.clientY-r.top-joy.y0)/40;const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m}joy.vx=dx;joy.vy=dy});
 const end=e=>{held=0;if(joy&&e.pointerId===joy.id)joy=null};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);addEventListener('pointerup',()=>held=0);
 $('#dlg').addEventListener('keydown',e=>{if(e.code==='Escape')closeDlg()});
}
function boot(data){
 buildArt();resize();const ro=new ResizeObserver(resize);ro.observe(stage);bindUI();
 let save=loadLocal();if(data&&data.S&&(!save||data.S.t>=save.t))save=data.S;
 showTitle(save);requestAnimationFrame(t=>{last=t;loop(t)});
 initCloud(s=>{if(!running&&(!save||s.t>save.t)){save=s;showTitle(save)}});
 window.claude?.hot?.snapshot?.(()=>({S:snapshotSave()}));
 addEventListener('pagehide',()=>{if(running)doSave()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)doSave()});
}
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
