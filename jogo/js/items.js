'use strict';
/* Rank Zero vitrine: equipamentos, cosméticos e a bolsa.
   Equipamento só dá atributos (elmo, ombreiras, arma, armadura, luvas, calças,
   amuleto, dois anéis, cinto, botas e seis relíquias que abrem com o rank).
   O visual do personagem são as peças do Estúdio de sprites: ficam na aba Cosméticos,
   separadas, e não mudam atributos. Cada classe tem o próprio equipamento, visual e conjuntos. */

const RAR=[{n:'Comum',c:'#c8d0cc',k:1},{n:'Incomum',c:'#6fe06f',k:2},{n:'Raro',c:'#4ab8ff',k:3},{n:'Épico',c:'#c07aff',k:3},{n:'Lendário',c:'#ffc23d',k:4}];
const STATN={atk:['Dano','%'],hp:['Vida',''],def:['Defesa','%'],crit:['Crítico','%'],mp:['Mana',''],aspd:['Vel. ataque','%'],regen:['Regeneração','/s']};
const SROLL={atk:[3,6],hp:[8,16],def:[2,4],crit:[1.5,3],mp:[5,10],aspd:[2,5],regen:[.3,.8]};
const SCAP={def:60,crit:50,aspd:40};
/* tipos de item: nome, atributos principais, peso no sorteio */
const ITYPE={head:{n:'Elmo',pri:['hp','def'],w:3},shoulder:{n:'Ombreiras',pri:['def','hp'],w:2},weapon:{n:'Arma',pri:['atk','crit'],w:3},chest:{n:'Armadura',pri:['def','hp'],w:3},
 gloves:{n:'Luvas',pri:['aspd','crit'],w:2},legs:{n:'Calças',pri:['hp','def'],w:2},amulet:{n:'Amuleto',pri:['mp','regen'],w:2},ring:{n:'Anel',pri:['crit','atk'],w:3},
 belt:{n:'Cinto',pri:['hp','regen'],w:2},boots:{n:'Botas',pri:['aspd','def'],w:2},relic:{n:'Relíquia',pri:['atk','crit','hp','def','mp','aspd','regen'],w:0}};
/* posições da janela, como no modelo: seis à esquerda, seis à direita (a última é a poção), seis relíquias embaixo */
const POS_L=['head','shoulder','weapon','chest','gloves','legs'],POS_R=['amulet','ring1','ring2','belt','boots','potion'],POS_B=['relic0','relic1','relic2','relic3','relic4','relic5'];
const POS_ALL=[...POS_L,...POS_R.filter(p=>p!=='potion'),...POS_B];
const typeOf=p=>p.startsWith('ring')?'ring':p.startsWith('relic')?'relic':p;
const posName=p=>p==='potion'?'Poção':p.startsWith('relic')?'Relíquia':ITYPE[typeOf(p)].n;
const relicOpen=i=>rankIdx()>=i;
const SUF={atk:'da Força',hp:'do Vigor',def:'da Guarda',crit:'da Precisão',mp:'do Arcano',aspd:'da Pressa',regen:'da Vida'};
const WNAME={sword:'Espada',great:'Espadão',bow:'Arco',staff:'Cajado'};
const BAG_MAX=30;
let BAG=[],GEAR={},SETS={},LOOT=[],G={},invSel=null,INVTAB='eq',cosLayer='head',pdir=0,ivSide=null;

const rid=()=>Math.random().toString(36).slice(2,10);
const wpick=w=>{let s=w.reduce((a,b)=>a+b,0),r=Math.random()*s;for(let i=0;i<w.length;i++){r-=w[i];if(r<=0)return i}return w.length-1};
const curWic=()=>({leve:'sword',pesada:'great',arco:'bow',magia:'staff'})[(LIB_W[CUR.pecas?.weapon]||{}).est]||'sword';
function itemName(it){return(it.slot==='weapon'?WNAME[it.ic||'sword']:ITYPE[it.slot].n)+' '+SUF[Object.keys(it.st)[0]]}
function rollItem(tier,minR=0,slot){const t=clamp(tier|0,0,6),w=[Math.max(8,50-t*6),30,14+t*3,5+t*2,1+t*1.2],r=Math.max(wpick(w),minR);
 if(!slot){const K=Object.keys(ITYPE).filter(k=>ITYPE[k].w);slot=K[wpick(K.map(k=>ITYPE[k].w))]}
 const S=ITYPE[slot],it={id:rid(),slot,r,lv:t,st:{}};if(slot==='weapon')it.ic=curWic();
 const keys=[pick(S.pri)],all=Object.keys(SROLL);while(keys.length<RAR[r].k){const k=pick(all);if(!keys.includes(k))keys.push(k)}
 const m=(1+t*.5)*(1+r*.15)*(slot==='relic'?.7:1);for(const k of keys){const[a,b]=SROLL[k],v=rnd(a,b)*m;it.st[k]=k==='hp'||k==='mp'?Math.round(v):Math.round(v*10)/10}
 it.nome=itemName(it);return it}
/* som de queda conforme a raridade (com atraso para não embolar vários juntos) */
function dropSnd(r,at=0){setTimeout(()=>snd('drop'+clamp(r|0,0,4)),at*1000)}
const rollRelic=(tier,minR)=>rollItem(tier,Math.max(minR,1),'relic');
const itemPrice=it=>Math.round((it.r+1)*(it.lv+1)*8*(1+(it.ref|0)*.25));
const fmtStat=(k,v)=>`${v>0?'+':''}${String(v).replace('.',',')}${STATN[k][1]} ${STATN[k][0]}`;

/* ---------- atributos ---------- */
const eqOf=k=>GEAR[k]||(GEAR[k]={});
function calcStats(){const S={atk:0,hp:0,def:0,crit:0,mp:0,aspd:0,regen:0},E=eqOf(CLS);
 for(const p in E){const it=E[p];if(!it||(p.startsWith('relic')&&!relicOpen(+p.slice(5))))continue;const st=itemSt(it);for(const k in st)S[k]+=st[k]}
 for(const k in SCAP)S[k]=Math.min(SCAP[k],S[k]);return S}
function refreshStats(){G=calcStats();applyLvl(false);hero.hp=Math.min(hero.hp,hero.mhp);PROG.mp=Math.min(PROG.mp,PROG.mmp)}

/* ---------- loot no chão ---------- */
function lootItem(s){if(s.boss)return;lootMats(s);const tier=s.dz&&DUN?DUN.tier:0;let n=0;
 if(s.mini){n=1}else if(s.dz){n=Math.random()<.07?1:0}else if(s.c==='gold'){n=Math.random()<.3?1:0}else n=Math.random()<.025?1:0;
 for(let i=0;i<n;i++){const it=s.mini?rollItem(tier,1):rollItem(tier),a=rnd(0,TAU);dropSnd(it.r,i*.25);LOOT.push({x:s.x,y:s.y,z:0,h:4,vx:Math.cos(a)*rnd(20,40),vy:Math.sin(a)*rnd(10,22),vz:rnd(70,110),t:0,it})}}
function itemsTick(dt){for(const l of LOOT){l.t+=dt;if(l.vz!==0||l.h>0){l.vz-=320*dt;l.h+=l.vz*dt;l.x+=l.vx*dt;l.y+=l.vy*dt;if(solidHit(l.x,l.y,2)){l.x-=l.vx*dt;l.y-=l.vy*dt;l.vx=l.vy=0}if(l.h<=0){l.h=0;l.vz=Math.abs(l.vz)>40?-l.vz*.35:0;l.vx*=.5;l.vy*=.5}}
  if(l.t>.6&&hero.st!=='dead'&&Math.hypot(hero.x-l.x,hero.y-l.y)<12&&hero.z<.5){if(BAG.length>=BAG_MAX){if(!l.full){l.full=1;nope('Bolsa cheia')}continue}
   l.got=1;BAG.push(l.it);snd('pick');dirty=1;const R=RAR[l.it.r];spawnText(hero.x,hero.y-50,hero.z,l.it.nome,R.c,l.it.r>=3);
   if(l.it.r>=3)toast(R.n+'!',l.it.nome+' · abra a bolsa (I)',R.c);for(let i=0;i<10;i++)P.push({k:'glow',x:l.x+rnd(-4,4),y:l.y-rnd(0,8),z:0,vx:rnd(-20,20),vy:rnd(-40,-10),life:.5,max:.5,c:R.c});renderInv()}}
 LOOT=LOOT.filter(l=>!l.got)}
function drawLoot(l,ox,oy){const x=Math.round(l.x+ox),y=Math.round(l.y+oy-l.h),R=RAR[l.it.r];
 if(l.it.r>=2&&l.h<=0){lx.globalCompositeOperation='lighter';const g=lx.createLinearGradient(0,y-46,0,y);g.addColorStop(0,hexA(R.c,0));g.addColorStop(1,hexA(R.c,.45+.15*Math.sin(T*4)));lx.fillStyle=g;lx.fillRect(x-2,y-46,5,46);lx.globalCompositeOperation='source-over'}
 lx.drawImage(SPR.sh.c,x-3,Math.round(l.y+oy-1));
 pixEllipse(x,y-3,4,3,'#1a1024');pixEllipse(x,y-3,3,2,'#8a5a32');px(x-2,y-4,'#b07a48',2,1);lx.fillStyle='#1a1024';lx.fillRect(x-2,y-7,5,2);lx.fillStyle=R.c;lx.fillRect(x-1,y-7,3,1);
 if(Math.floor(T*3+l.x)%3===0){px(x+3,y-8,'#ffffff')}}

/* ---------- ícones (pixel art própria, 12×12) ---------- */
const PIX={
 head:['....kkkk....','..kknmmnkk..','.kdnnmmnnnk.','.kdnnmmnnnk.','kddnnmmnnndk','kdkkkkkkkkdk','kdkxxxxxxkdk','kdnkkkkkkndk','kddnnrrnnddk','.kddnnnnddk.','..kkkkkkkk..','............'],
 shoulder:['............','....kkkk....','..kkmmmmkk..','.kmmnnnnmmk.','kmnnnrrnnnmk','kdnnnnnnnndk','kkddddddddkk','kgokkkkkkogk','kgok....kogk','.kk......kk.','............','............'],
 sword:['.........kkk','........kwmk','.......kmnk.','......kmnk..','.....kmnk...','.kk.kmnk....','.kgkmnk.....','..kgnk......','..kbgk......','.kbkkgk.....','kbk..kk.....','kk..........'],
 great:['........kkkk','.......kwmmk','......kmmnk.','.....kmmnk..','....kmmnk...','.kk.kmnnk...','.kgkmnnk....','..kggnk.....','..kbggk.....','.kbkkggk....','kbk..kk.....','kk..........'],
 bow:['.......kk...','......kblk..','.....kbk.w..','....kbk..w..','....kbk..w..','...kggk..w..','...kggk..w..','....kbk..w..','....kbk..w..','.....kbk.w..','......kblk..','.......kk...'],
 staff:['.......kkk..','......krwrk.','......krrrk.','.......kkk..','......kbk...','.....kbk....','....kbk.....','...kbk......','..kbk.......','.kbk........','.kk.........','............'],
 chest:['..kk....kk..','.knnk..knnk.','kmmnnkknnmmk','kmnnnmmnnnmk','kkmnnmmnnmkk','.kmnnrrnnmk.','.kmnnmmnnmk.','.kdnnmmnndk.','.kdnnnnnndk.','.kkddddddkk.','..kkkkkkkk..','............'],
 gloves:['...k.k.k....','..klklklk...','..klklklkk..','..kllllllk..','..kllllllklk','..kllllllllk','..klllllllk.','..kbbbbbbk..','..kgggggok..','..knnnnndk..','..kkkkkkkk..','............'],
 legs:['.kkkkkkkkkk.','.kbgggggobk.','.kllllllllk.','.kllllllllk.','.klllkklllk.','.klllkklllk.','.kllk..kllk.','.kllk..kllk.','.kllk..kllk.','.kbbk..kbbk.','.kkkk..kkkk.','............'],
 amulet:['.k........k.','.kg......gk.','..kg....gk..','...kg..gk...','....kggk....','....kook....','...krrrrk...','..krwrrrrk..','..krrrrrrk..','...kqrrqk...','....kkkk....','............'],
 ring:['....kkkk....','...krwrrk...','...krrrrk...','...kkggkk...','..kgokkogk..','.kgk....kgk.','.kgk....kgk.','.kgk....kgk.','..kgokkogk..','...kggggk...','....kkkk....','............'],
 belt:['............','............','kkkkkkkkkkkk','bllkggggkllb','bllkgkkgkllb','bllkgkkgkllb','bllkggggkllb','kkkkkkkkkkkk','............','............','............','............'],
 boots:['...kkkkk....','...klllk....','...klllk....','...klllk....','...kgggk....','...klllk....','...klllkk...','...kllllkk..','..klllllllk.','..kbbbbbbbk.','..kkkkkkkkk.','............'],
 potion:['....kkkk....','....kbbk....','.....kk.....','....krrk....','...krrrrk...','..krwrrrrk..','..krwrrrrk..','..krrrrrrk..','..kqrrrrqk..','...kqqqqk...','....kkkk....','............'],
 relic:['............','.....kk.....','....krrk....','...krwrrk...','..krwrrrrk..','.krrrrrrrrk.','.kqrrrrrrqk.','..kqrrrrqk..','...kqrrqk...','....kqqk....','.....kk.....','............']};
const PIXC={k:'#1a1024',x:'#0c0814',m:'#e4e8ee',n:'#a8b2be',d:'#66707c',w:'#ffffff',l:'#a8703e',b:'#6a4224',g:'#ffd24a',o:'#b8861a'};
const ICACHE={};
function pixIcon(name,gem,ghost){const key=name+gem+(ghost?'g':'');if(ICACHE[key])return ICACHE[key];const A=PIX[name],S=3,c=mk(12*S,12*S),o=c.getContext('2d'),q=gem&&r2h(h2r(gem).map(v=>v*.6));
 for(let y=0;y<12;y++)for(let x=0;x<12;x++){const ch=A[y][x];if(ch==='.')continue;
  o.fillStyle=ghost?(ch==='k'?'rgba(255,255,255,.26)':'rgba(255,255,255,.1)'):ch==='r'?gem:ch==='q'?q:PIXC[ch];o.fillRect(x*S,y*S,S,S)}
 return ICACHE[key]=c}
const iconName=t=>t.slot==='weapon'?t.ic||'sword':t.slot;
function itemIcon(it){const R=RAR[it.r].c;{const n=it.slot==='potion'?'pocao-vida':itemIc32(it),key='p32'+n;if(n&&ICACHE[key])return ICACHE[key];const pc=n&&icon32(n,36);if(pc)return ICACHE[key]=pc}return pixIcon(iconName(it),it.slot==='potion'?'#ff5a6a':R)}
function cloneC(c){const o=mk(c.width,c.height);o.getContext('2d').drawImage(c,0,0);return o}
/* ícones pintados do usuário (icones/pintados): um por tipo e por raridade (Comum → Lendário).
   Se a imagem não abrir, volta o ícone antigo desenhado em código. */
const ICPS={head:['elmo-couro','elmo-couro','elmo-aco','elmo-chifres','elmo-chifres'],shoulder:['escudo-madeira','escudo-madeira','escudo-aco','escudo-azul','escudo-dourado'],
 sword:['espada-madeira','espada-curta','espada-aco','espada-ciano','espada-dourada'],great:['machado','machado-batalha','machado-batalha','espadas-cruzadas','espada-dourada'],
 bow:['arco','arco','arco-flecha','besta','besta'],staff:['bastao-madeira','bastao-madeira','cajado-cristal','cajado-cristal','varinha-estrela'],
 chest:['armadura-couro','armadura-couro','armadura-aco','armadura-aco','armadura-ciano'],gloves:['luvas-couro','luvas-couro','manoplas-aco','manoplas-aco','manoplas-aco'],
 legs:['calca-couro'],amulet:['colar-dentes','colar-dentes','amuleto-cristal','amuleto-cristal','amuleto-cristal'],ring:['anel-prata','anel-prata','anel-azul','anel-azul','anel-ouro'],
 belt:['cinto'],boots:['botas-couro','botas-couro','botas-aco','botas-aco','botas-aco'],relic:['cristal-violeta','gema-ciano','orbe-azul','portal-violeta','coroa'],
 potion:['pocao-vida'],hp:['pocao-vida'],sp:['pocao-mana'],back:['capa-preta'],wings:['asa']};
const icpName=(k,r)=>{const L=ICPS[k];return L?L[Math.min(r|0,L.length-1)]:null};
function picEl(k,r,fb,ghost){const n=icpName(k,r);if(!n)return cloneC(fb);const im=new Image();im.className='ic'+(ghost?' ghost':'');im.alt='';im.draggable=false;
 im.onerror=()=>{const c=cloneC(fb);if(ghost)c.style.opacity='.5';im.replaceWith(c)};im.src='icones/pintados/'+n+'.png';return im}
/* itens: ícone do mapa da sessão Mecânicas (js/icons.js, também pintados) */
const iconEl=it=>cloneC(itemIcon(it));

const potIc=k=>icon32(k==='hp'?'pocao-vida':'pocao-mana',36)||cloneC(pixIcon('potion',POT[k].c));
/* recorta a peça do estúdio pelo que tem pixel e amplia em passos inteiros */
function fitIcon(fr,S){const x=fr.getContext('2d'),D=x.getImageData(0,0,fr.width,fr.height).data;let x0=fr.width,y0=fr.height,x1=-1,y1=-1;
 for(let y=0;y<fr.height;y++)for(let i=0;i<fr.width;i++)if(D[(y*fr.width+i)*4+3]>20){if(i<x0)x0=i;if(i>x1)x1=i;if(y<y0)y0=y;if(y>y1)y1=y}
 const c=mk(S,S),o=c.getContext('2d');if(x1<0)return c;const w=x1-x0+1,h=y1-y0+1,k=Math.max(1,Math.floor(Math.min((S-4)/w,(S-4)/h)));
 o.imageSmoothingEnabled=false;const W=w*k,H=h*k,f=Math.min(1,(S-2)/Math.max(W,H));o.drawImage(fr,x0,y0,w,h,Math.round((S-W*f)/2),Math.round((S-H*f)/2),Math.round(W*f),Math.round(H*f));return c}
const SKC={};
function skinIcon(layer,id,tone){const key=layer+id+'|'+(tone|0);if(SKC[key])return SKC[key];if(!id)return SKC[key]=mk(40,40);
 const co=tone?{[layer]:tone}:null,fr=layer==='weapon'?libFrame({weapon:id},'attack',2,4,['weapon'],co):libFrame({[layer]:id},'idle',layer==='back'||layer==='wings'?1:0,0,[layer],co);return SKC[key]=fitIcon(fr,40)}

/* ---------- equipar, tirar, vender ---------- */
function posFor(it){const E=eqOf(CLS);if(it.slot==='ring')return!E.ring1?'ring1':!E.ring2?'ring2':'ring1';
 if(it.slot==='relic'){const open=POS_B.filter((p,i)=>relicOpen(i));return open.find(p=>!E[p])||open[0]||null}return it.slot}
function equip(it,pos){pos=pos||(invSel&&invSel.pos&&typeOf(invSel.pos)===it.slot?invSel.pos:posFor(it));if(!pos){nope('Relíquias abrem com o rank');toast('Sem espaço de relíquia','Os espaços de relíquia abrem conforme o seu rank de caçador','#ff8a8a');return}
 const E=eqOf(CLS),old=E[pos];E[pos]=it;BAG.splice(BAG.indexOf(it),1);if(old)BAG.push(old);refreshStats();dirty=1;invSel={w:'eq',pos};renderInv()}
function unequip(pos){const E=eqOf(CLS),it=E[pos];if(!it)return;if(BAG.length>=BAG_MAX){nope('Bolsa cheia');return}E[pos]=null;BAG.push(it);refreshStats();dirty=1;invSel={w:'bag',id:it.id};renderInv()}
function sell(it){const i=BAG.indexOf(it);if(i<0)return;BAG.splice(i,1);hero.coins+=itemPrice(it);dirty=1;invSel=null;renderInv()}
/* cosméticos: todas as peças do estúdio ficam liberadas; trocar a arma troca o estilo do golpe */
const COS_L=[['head','Cabeça'],['chest','Peito'],['legs','Pernas']],COS_R=[['back','Costas'],['wings','Asas'],['weapon','Arma']];
const COS_OPT=new Set(['back','wings']);
/* ---------- coleção de skins (protótipo; SKIN_COLECAO=false volta a liberar tudo) ----------
   Cada classe sempre pode usar o próprio visual padrão. As outras peças (cabelos, roupas,
   capas e asas) são ganhas no baú das masmorras e na missão final, ou compradas com moedas do jogo.
   Armas ficam livres porque definem o estilo do golpe. */
const SKIN_COLECAO=true;
const SKIN_FREE=['pl_cabelo','pl_cab_longo','pl_calca','pl_capa'];
const SKIN_R={pl_cab_espetado:1,pl_cab_topete:1,pl_cab_coque:1,pl_cab_rabo:1,pl_cab_tranca:1,pl_gibao:1,pl_capuz_arq:2,pl_tunica_arq:2,pl_aljava:2,pl_chapeu:2,pl_manto:2,
 pl_capuz_sombrio:2,pl_tunica_sombria:2,pl_elmo_cav:2,pl_arm_cav:2,pl_pernas_cav:2,pl_elmo_real:3,pl_arm_real:3,pl_pernas_real:3,pl_asa_morcego:3,pl_asa_anjo:4};
const SKIN_PRECO=[60,150,400,900,2000];
const SKIN_OWN=new Set(SKIN_FREE);let skinPick=null;
const skinR=id=>SKIN_R[id]|0;
const skinLocked=id=>!!(SKIN_COLECAO&&id&&LIB_P[id]&&LIB_P[id].camada!=='weapon'&&!SKIN_OWN.has(id)&&LIBM.classes[CLS]?.pecas[LIB_P[id].camada]!==id);
function grantSkin(minR=0){if(!SKIN_COLECAO)return null;let pool=LIBM.pecas.filter(p=>p.camada!=='body'&&p.camada!=='weapon'&&!SKIN_OWN.has(p.id));
 if(pool.some(p=>skinR(p.id)>=minR))pool=pool.filter(p=>skinR(p.id)>=minR);if(!pool.length)return null;const p=pick(pool),r=skinR(p.id);SKIN_OWN.add(p.id);dirty=1;
 toast('Nova skin: '+pieceShort(p.id),RAR[r].n+' · veja na bolsa (I), aba Cosméticos',RAR[r].c);return p.id}
/* chamados pelo baú da masmorra (nota 0 = S … 3 = C) e pela missão final */
function skinChest(gi){if(Math.random()<[.6,.4,.3,.2][gi|0])grantSkin(gi===0?2:0)}
function skinFinal(){grantSkin(3)}
function buySkin(id){const pr=SKIN_PRECO[skinR(id)];if(hero.coins<pr){nope('Moedas insuficientes');toast('Moedas insuficientes','Esta skin custa '+pr+' moedas','#ff8a8a');return}
 hero.coins-=pr;SKIN_OWN.add(id);dirty=1;snd('coin');skinPick=null;setSkin(LIB_P[id].camada,id)}
function setSkin(layer,id){if(skinLocked(id)){skinPick=id;renderInv();return}skinPick=null;if(id)CUR.pecas[layer]=id;else delete CUR.pecas[layer];if(!id)delete CUR.cores[layer];rebuild();renderInv()}
function setTone(layer,ti){if(ti)CUR.cores[layer]=ti;else delete CUR.cores[layer];rebuild();renderInv()}
/* conjuntos salvos: equipamento + visual, por classe */
const setsOf=k=>SETS[k]||(SETS[k]=[]);
function saveSet(){const L=setsOf(CLS);if(L.length>=6){nope('Máximo de 6 conjuntos');return}const E=eqOf(CLS),eq={};for(const p of POS_ALL)if(E[p])eq[p]=E[p].id;
 L.push({n:'Conjunto '+(L.length+1),eq,pecas:{...CUR.pecas},cores:{...CUR.cores}});dirty=1;renderInv()}
function useSet(i){const S=setsOf(CLS)[i];if(!S)return;const E=eqOf(CLS);let miss=0;
 for(const p of POS_ALL){const want=S.eq[p];if(E[p]&&E[p].id===want)continue;
  if(E[p]){if(BAG.length>=BAG_MAX){miss++;continue}BAG.push(E[p]);E[p]=null}
  if(want){const it=BAG.find(x=>x.id===want);if(it&&typeOf(p)===it.slot){BAG.splice(BAG.indexOf(it),1);E[p]=it}else miss++}}
 CUR.pecas={...S.pecas};CUR.cores={...S.cores};rebuild();refreshStats();ivSide=null;dirty=1;
 toast(S.n+' equipado',miss?miss+' peça(s) não estavam na bolsa':'','#9dffb0');renderInv()}

/* ---------- janela da bolsa ---------- */
function selItem(){if(!invSel)return null;if(invSel.w==='eq')return eqOf(CLS)[invSel.pos]||null;return BAG.find(i=>i.id===invSel.id)||null}
function statRows(it,cmp){const A=itemSt(it),B=cmp?itemSt(cmp):{},keys=new Set([...Object.keys(A),...Object.keys(B)]);
 return[...keys].map(k=>{const v=A[k]||0,o=cmp?(B[k]||0):0,d=Math.round((v-o)*10)/10;
  return`<li>${v?fmtStat(k,v):`<s>${STATN[k][0]}</s>`}${cmp&&d?` <em class="${d>0?'up':'dn'}">${d>0?'▲':'▼'} ${String(Math.abs(d)).replace('.',',')}</em>`:''}</li>`}).join('')}
const slotB=(attrs,it,label,extra='')=>`<button class="isl${it?'':' empty'}${extra}${it?refGlow(it):''}" ${attrs} style="--c:${it?RAR[it.r].c:'#fff2'}" title="${it?refTag(it)+it.nome:label}" aria-label="${it?refTag(it)+it.nome:label+' (vazio)'}">${it&&it.ref?`<i class="rf">+${it.ref}</i>`:''}${it&&it.gems&&it.gems.length?`<u>${it.gems.map(g=>`<em style="background:${GEMS[g].c}"></em>`).join('')}</u>`:''}</button>`;
function detailHTML(it){if(!it)return'';const E=eqOf(CLS),inBag=invSel.w==='bag',cmp=inBag?E[(invSel.pos&&typeOf(invSel.pos)===it.slot&&invSel.pos)||posFor(it)]:null;
 return`<div class="idet"><b style="color:${RAR[it.r].c}">${refTag(it)}${it.nome}</b><span>${RAR[it.r].n} · ${ITYPE[it.slot].n} · masmorra rank ${RANKS[it.lv].r}${socksOf(it)?` · gemas ${(it.gems||[]).length}/${socksOf(it)}`:''}</span>
  <ul>${statRows(it,cmp)}</ul>${cmp?`<small>Comparando com: ${cmp.nome}</small>`:''}
  <div class="ibtn">${inBag?`<button id="iEq">Equipar</button><button id="iSell">Vender · ${itemPrice(it)} moedas</button>`:`<button id="iUn">Tirar</button>`}<button id="iForge">Forja · refino e gemas</button></div></div>`}
function sideEq(){const E=eqOf(CLS),S=calcStats(),it=selItem(),pos=invSel?invSel.pos||null:null;
 const fits=pos&&pos!=='potion'?BAG.filter(b=>b.slot===typeOf(pos)):BAG;
 return`${it?detailHTML(it):pos&&pos!=='potion'?`<div class="idet"><b>${posName(pos)}</b><span>${pos.startsWith('relic')&&!relicOpen(+pos.slice(5))?'Abre no rank '+RANKS[+pos.slice(5)].r+' de caçador.':'Vazio. Escolha abaixo um item da bolsa.'}</span></div>`:''}
 <h3>${pos&&pos!=='potion'?'Na bolsa para '+posName(pos).toLowerCase():'Equipamentos na bolsa'} <small>${fits.length}</small></h3>
 <div class="bagg">${fits.length?fits.map(b=>slotB(`data-bag="${b.id}"`,b,'')).join(''):'<span class="none">Nada aqui ainda. Masmorras deixam equipamento no baú do chefe.</span>'}</div>
 <h3>Atributos</h3><ul class="stl"><li>Nível <b>${PROG.lvl}</b></li><li>Vida <b>${hero.mhp}</b></li><li>Mana <b>${PROG.mmp}</b></li>${Object.keys(STATN).filter(k=>!['hp','mp'].includes(k)).map(k=>`<li>${STATN[k][0]} <b>${S[k]?'+'+String(S[k]).replace('.',','):'0'}${STATN[k][1]}</b></li>`).join('')}</ul>`}
function sideCos(){const L=cosLayer,ids=libPieces(L),cur=CUR.pecas[L]||'',ti=CUR.cores[L]|0,nm=[...COS_L,...COS_R].find(x=>x[0]===L)[1];
 const opts=(COS_OPT.has(L)?['']:[]).concat(ids);
 return`<h3>Visual · ${nm}</h3><div class="skg">${opts.map(id=>`<button class="isl skin${id===cur||id===skinPick?' sel':''}${skinLocked(id)?' lock':''}" data-skin="${id}" style="--c:${id===cur?'#f3d68a':skinLocked(id)?RAR[skinR(id)].c+'88':'#fff3'}" title="${id?LIB_P[id].nome+(skinLocked(id)?' · trancada':''):'Nenhuma'}"><small>${id?pieceShort(id):'nenhuma'}</small></button>`).join('')}</div>
 ${skinPick&&LIB_P[skinPick]?.camada===L?`<div class="skbuy"><b style="color:${RAR[skinR(skinPick)].c}">${pieceShort(skinPick)}</b><span>${RAR[skinR(skinPick)].n} · trancada. Ganhe no baú das masmorras ou compre agora.</span><button data-buyskin="${skinPick}">Comprar · ${SKIN_PRECO[skinR(skinPick)]} moedas</button></div>`:''}
 ${SKIN_COLECAO&&L!=='weapon'?`<p class="note">Coleção: ${libPieces(L).filter(i=>!skinLocked(i)).length}/${libPieces(L).length} liberadas. As trancadas (🔒) saem no baú das masmorras e na missão final.</p>`:''}
 ${L==='weapon'?'<p class="note">A arma do visual também define o estilo do golpe (espada, espadão, arco ou cajado). O dano vem da arma do equipamento.</p>':''}
 <h3>Cor ${cur?'· '+LIB_TONS[ti].n:''}</h3><div class="tones">${cur?LIB_TONS.map((t,i)=>`<button class="tone${i===ti?' sel':''}" data-tone="${i}" title="${t.n}" aria-label="Cor ${t.n}" style="background:${i===0?'conic-gradient(#ff5a5a,#ffd24a,#6fe06f,#4ab8ff,#b06aff,#ff5a5a)':t.dark?'#1c1820':t.light?'#f2efe8':`hsl(${t.h} 70% 55%)`}"></button>`).join(''):'<span class="none">Sem peça nesta parte.</span>'}</div>
 <p class="note">Cosméticos só mudam a aparência. Cada classe guarda o próprio visual.</p>`}
const pieceShort=id=>LIB_P[id].nome.replace(/\s*\(.*\)/,'').replace(/ \+ .*/,'');
function sideItm(){const it=selItem();
 return`<h3>Consumíveis</h3><div class="pots">${['hp','sp'].map(k=>`<div class="pot"><span class="pic" data-pi="${k}"></span><div><b style="color:${POT[k].c}">${POT[k].n}</b><span>Você tem <strong>${ITEMS[k]}</strong> · tecla ${k==='hp'?'Q':'E'}</span></div><button data-buy="${k}">Comprar · ${POT[k].preco}</button></div>`).join('')}</div>
 <h3>Bolsa <small>${BAG.length}/${BAG_MAX}</small></h3><div class="bagg">${Array.from({length:BAG_MAX},(_,i)=>BAG[i]?slotB(`data-bag="${BAG[i].id}"`,BAG[i],''):'<button class="isl empty" disabled aria-hidden="true"></button>').join('')}</div>
 ${matsHTML()}${it&&invSel.w==='bag'?detailHTML(it):'<p class="note">Clique num item para ver os atributos; os da bolsa mostram ▲▼ comparando com o que está equipado. Duplo clique equipa.</p>'}`}
function sideSets(){const L=setsOf(CLS);
 return`<h3>Meus conjuntos · ${CUR.nome}</h3><div class="sets">${L.length?L.map((S,i)=>`<div class="setr"><b>${S.n}</b><span>${Object.keys(S.eq).length} itens · visual salvo</span><button data-use="${i}">Equipar</button><button data-del="${i}" aria-label="Apagar ${S.n}">✕</button></div>`).join(''):'<span class="none">Nenhum conjunto salvo.</span>'}</div>
 <button id="ivSave" class="wide"${L.length>=6?' disabled':''}>Salvar o que estou usando como conjunto</button>
 <p class="note">Um conjunto guarda o equipamento e o visual. Equipar troca tudo de uma vez (os itens precisam estar na bolsa).</p><button id="ivBack" class="wide ghost">Voltar</button>`}
function renderInv(){const box=$('#invBody');if(!box||$('#invV').hidden)return;const E=eqOf(CLS),cos=INVTAB==='cos';
 for(const b of document.querySelectorAll('#invTabs button'))b.setAttribute('aria-selected',b.dataset.tab===INVTAB);
 const eqSlot=p=>{if(p==='potion')return`<button class="isl pot${invSel?.pos==='potion'?' sel':''}" data-pos="potion" style="--c:#ff5a6a" title="Poção de vida (Q)" aria-label="Poções: ${ITEMS.hp}"><i>${ITEMS.hp}</i></button>`;
  const it=E[p],lock=p.startsWith('relic')&&!relicOpen(+p.slice(5));return slotB(`data-pos="${p}"`,it,posName(p)+(lock?' · abre no rank '+RANKS[+p.slice(5)].r:''),(invSel?.w==='eq'&&invSel.pos===p?' sel':'')+(lock?' lock':''))};
 const cosSlot=([l,n])=>`<button class="isl skin${cosLayer===l?' sel':''}" data-cos="${l}" style="--c:${CUR.pecas[l]?'#f3d68a':'#fff2'}" title="${n}: ${CUR.pecas[l]?LIB_P[CUR.pecas[l]].nome:'nenhuma'}"><small>${n}</small></button>`;
 const side=ivSide==='forge'?sideForge():ivSide==='sets'?sideSets():INVTAB==='eq'?sideEq():cos?sideCos():sideItm();
 box.innerHTML=`<div class="iv"><div class="ivf">
  <div class="ivc">${cos?COS_L.map(cosSlot).join(''):POS_L.map(eqSlot).join('')}</div>
  <div class="ivp"><canvas id="ivCv" width="52" height="54" aria-label="Prévia do personagem"></canvas><span class="ivn">${CUR.nome} · Nv ${PROG.lvl}</span>
   <div class="rot"><button id="rotL" aria-label="Girar para a esquerda">↺</button><button id="rotR" aria-label="Girar para a direita">↻</button></div></div>
  <div class="ivc">${cos?COS_R.map(cosSlot).join(''):POS_R.map(eqSlot).join('')}</div>
  <div class="ivb">${cos?'':`${POS_B.map(eqSlot).join('')}`}</div>
  <div class="ivset"><span>Equipar um conjunto</span><button id="ivSets">Meus conjuntos (${setsOf(CLS).length})</button></div>
  <div class="ivq"><button class="isl qk" data-q="hp" title="Poção de vida (Q)"><i>${ITEMS.hp}</i></button><button class="isl qk" data-q="sp" title="Poção de mana (E)"><i>${ITEMS.sp}</i></button><button class="isl qk empty" disabled aria-hidden="true"></button><button class="isl qk empty" disabled aria-hidden="true"></button><button class="qplus" id="ivPlus" aria-label="Comprar poções">+</button></div>
 </div><div class="ivs">${side}</div></div>`;
 const q=s=>box.querySelector(s),qa=s=>box.querySelectorAll(s);
 qa('[data-pos]').forEach(b=>{const p=b.dataset.pos;if(p==='potion')b.prepend(picEl('hp',0,pixIcon('potion','#ff5a6a')));else{const it=E[p],k=p.startsWith('relic')?'relic':p.startsWith('ring')?'ring':p==='weapon'?curWic():p;b.prepend(it?iconEl(it):picEl(k,0,pixIcon(k,null,true),1))}
  b.onclick=()=>{ivSide=null;if(p==='potion'){INVTAB='itm';invSel=null}else invSel={w:'eq',pos:p};renderInv()}});
 qa('[data-cos]').forEach(b=>{const l=b.dataset.cos;b.prepend(CUR.pecas[l]||!ICPS[l]?cloneC(skinIcon(l,CUR.pecas[l],CUR.cores[l])):picEl(l,0,mk(40,40),1));b.onclick=()=>{cosLayer=l;ivSide=null;renderInv()}});
 qa('[data-skin]').forEach(b=>{const id=b.dataset.skin;b.prepend(cloneC(skinIcon(cosLayer,id,id===CUR.pecas[cosLayer]?CUR.cores[cosLayer]:0)));b.onclick=()=>setSkin(cosLayer,id)});
 qa('[data-buyskin]').forEach(b=>b.onclick=()=>buySkin(b.dataset.buyskin));
 qa('[data-tone]').forEach(b=>b.onclick=()=>setTone(cosLayer,+b.dataset.tone));
 qa('[data-bag]').forEach(b=>{const x=BAG.find(i=>i.id===b.dataset.bag);b.prepend(iconEl(x));b.classList.toggle('sel',invSel?.w==='bag'&&invSel.id===x.id);
  b.onclick=()=>{const keep=invSel&&invSel.w==='eq'&&typeOf(invSel.pos)===x.slot?invSel.pos:null;invSel={w:'bag',id:x.id,pos:keep};renderInv()};b.ondblclick=()=>equip(x)});
 qa('[data-q]').forEach(b=>{b.prepend(picEl(b.dataset.q,0,pixIcon('potion',POT[b.dataset.q].c)));b.onclick=()=>{INVTAB='itm';ivSide=null;renderInv()}});
 qa('[data-pi]').forEach(s=>s.appendChild(picEl(s.dataset.pi,0,pixIcon('potion',POT[s.dataset.pi].c))));
 qa('[data-buy]').forEach(b=>b.onclick=()=>{buyPot(b.dataset.buy);renderInv()});
 qa('[data-use]').forEach(b=>b.onclick=()=>useSet(+b.dataset.use));
 qa('[data-del]').forEach(b=>b.onclick=()=>{setsOf(CLS).splice(+b.dataset.del,1);setsOf(CLS).forEach((S,i)=>{if(/^Conjunto \d+$/.test(S.n))S.n='Conjunto '+(i+1)});dirty=1;renderInv()});
 const it=selItem();if(q('#iEq'))q('#iEq').onclick=()=>equip(it);if(q('#iSell'))q('#iSell').onclick=()=>sell(it);if(q('#iUn'))q('#iUn').onclick=()=>unequip(invSel.pos);if(q('#iForge'))q('#iForge').onclick=()=>{ivSide='forge';renderInv();const s=box.querySelector('.ivs');if(s&&isTouch)s.scrollIntoView({block:'start'})};bindForge(box);
 q('#ivSets').onclick=()=>{ivSide=ivSide==='sets'?null:'sets';renderInv()};if(q('#ivSave'))q('#ivSave').onclick=saveSet;if(q('#ivBack'))q('#ivBack').onclick=()=>{ivSide=null;renderInv()};
 q('#ivPlus').onclick=()=>{INVTAB='itm';ivSide=null;renderInv()};
 q('#rotL').onclick=()=>{pdir=(pdir+1)%4};q('#rotR').onclick=()=>{pdir=(pdir+3)%4};drawPreview()}
/* prévia: frente, esquerda, costas, direita; anima parado enquanto a janela está aberta */
const PVIEW=[0,6,4,2];
function drawPreview(){const c=$('#ivCv');if(!c||$('#invV').hidden)return;const o=c.getContext('2d'),A=HS[PVIEW[pdir]]?.idle;if(!A)return;const f=A[Math.floor(performance.now()/160)%A.length];
 o.clearRect(0,0,52,54);o.fillStyle='rgba(10,4,24,.45)';o.beginPath();o.ellipse(26,51,11,3,0,0,TAU);o.fill();o.drawImage(f,-6,-6)}
function previewLoop(){if($('#invV').hidden)return;drawPreview();requestAnimationFrame(previewLoop)}
function openInv(tab){if(!ready)return;if(tab)INVTAB=tab;ivSide=null;$('#invV').hidden=false;PAUSED=true;renderInv();previewLoop();setTimeout(()=>$('#invClose').focus(),0)}
function closeInv(){if($('#invV').hidden)return;$('#invV').hidden=true;PAUSED=anyModal();save()}
document.querySelectorAll('#invTabs button').forEach(b=>b.onclick=()=>{INVTAB=b.dataset.tab;ivSide=null;invSel=null;renderInv()});
$('#invClose').onclick=closeInv;$('#invV').addEventListener('pointerdown',e=>{if(e.target.id==='invV')closeInv()});$('#bBag').addEventListener('click',e=>{e.currentTarget.blur();openInv()});
addEventListener('keydown',e=>{if(e.repeat||!ready)return;if(!$('#invV').hidden){if(e.code==='Escape'||e.code==='KeyI')closeInv();return}
 if(anyModal())return;if(e.target.closest&&e.target.closest('input,select,textarea'))return;if(e.code==='KeyI')openInv()});

/* ---------- salvamento (com conversão das bolsas antigas, quando as peças eram itens) ---------- */
const OLDPOS={ring:'ring1',back:'shoulder'};
function cleanItem(it,slot){slot=OLDPOS[slot]&&slot!=='ring'?OLDPOS[slot]:slot;if(!ITYPE[slot]||!it.st||typeof it.st!=='object')return null;
 const o={id:String(it.id||rid()).slice(0,12),slot,r:clamp(it.r|0,0,4),lv:clamp(it.lv|0,0,6),st:{}};if(slot==='weapon')o.ic=WNAME[it.ic]?it.ic:'sword';
 for(const k in it.st)if(STATN[k])o.st[k]=+it.st[k]||0;if(!Object.keys(o.st).length)return null;o.nome=itemName(o);return cleanForge(o,it)}
function gearSave(){return{bag:BAG,eq:GEAR,sets:SETS,skins:[...SKIN_OWN]}}
function gearLoad(g,fresh){BAG=[];GEAR={};SETS={};SKIN_OWN.clear();SKIN_FREE.forEach(i=>SKIN_OWN.add(i));
 if(g&&Array.isArray(g.skins))g.skins.forEach(i=>LIB_P[i]&&SKIN_OWN.add(i));else if(g)for(const k in CLASSES)for(const l in CLASSES[k].pecas){const i=CLASSES[k].pecas[l];if(LIB_P[i])SKIN_OWN.add(i)}
 if(g){for(const it of g.bag||[]){const c=it&&cleanItem(it,it.slot);if(c&&BAG.length<BAG_MAX)BAG.push(c)}
  for(const k in g.eq||{}){if(!CLASSES[k])continue;const E=eqOf(k);for(const p in g.eq[k]){const it=g.eq[k][p];if(!it)continue;const np=OLDPOS[p]||p;if(!POS_ALL.includes(np))continue;const c=cleanItem(it,it.slot);if(c&&typeOf(np)===c.slot)E[np]=c}}
  for(const k in g.sets||{}){if(!CLASSES[k]||!Array.isArray(g.sets[k]))continue;SETS[k]=g.sets[k].slice(0,6).filter(S=>S&&typeof S==='object').map((S,i)=>{const eq={};for(const p in S.eq||{})if(POS_ALL.includes(p))eq[p]=String(S.eq[p]).slice(0,12);
   const pecas={},cores={};for(const l in S.pecas||{})if(LIB_P[S.pecas[l]]&&LIB_P[S.pecas[l]].camada===l)pecas[l]=S.pecas[l];for(const l in S.cores||{}){const v=S.cores[l]|0;if(v>0&&v<LIB_TONS.length)cores[l]=v}
   return{n:String(S.n||'Conjunto '+(i+1)).slice(0,24),eq,pecas,cores}})}}
 /* presente de boas-vindas para conhecer a bolsa */
 if(fresh){BAG.push(rollItem(0,1,'ring'),rollItem(0,0,'chest'))}}
