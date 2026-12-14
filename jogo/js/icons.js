'use strict';
/* Ícones pintados enviados pelo usuário (icones/pintados/, 128×128), desenhados reduzidos com suavização em alta qualidade.
   Carregam em segundo plano; enquanto não carregam (ou se faltar algum), o jogo usa os ícones desenhados em código.
   Mapas: SKICON (habilidade → ícone) e IT_IC (item por raridade: Comum, Incomum, Raro, Épico, Lendário).
   Quando chegarem os ícones próprios das habilidades (skill-<nome>.png), basta trocar os nomes em SKICON. */
const ICP={};
/* habilidades: provisórios parecidos até chegarem os skill-<nome>.png */
const SKICON={'Giro':'espadas-cruzadas','Corte duplo':'adagas-cruzadas','Investida':'espada-aco','Fúria':'machado-batalha',
 'Golpe de escudo':'escudo-azul','Terremoto':'martelo','Muralha':'escudo-aco','Avanço do escudo':'lanca',
 'Cura':'coracao','Martelo sagrado':'escudo-dourado','Bênção':'estrela','Julgamento':'sol',
 'Passo sombrio':'adaga','Drenar vida':'gota','Véu':'capuz','Morcegos':'fumaca',
 'Tiro duplo':'arco-flecha','Chuva de flechas':'aljava','Flecha perfurante':'besta','Salto para trás':'asa',
 'Raio':'raio','Nova de gelo':'floco-neve','Meteoro':'chama','Teleporte':'portal-violeta'};
/* itens: um ícone por raridade (índice 0 = Comum … 4 = Lendário). Ombreiras ficam com o desenho em código. */
const IT_IC={
 sword:['espada-madeira','espada-curta','espada-aco','espada-ciano','espada-dourada'],
 great:['machado','machado','machado-batalha','maca-espinhos','espada-dourada'],
 bow:['arco','arco','arco-flecha','arco-flecha','besta'],
 staff:['bastao-madeira','bastao-madeira','cajado-cristal','orbe-azul','varinha-estrela'],
 head:['elmo-couro','elmo-couro','elmo-aco','elmo-chifres','coroa'],
 chest:['armadura-couro','armadura-couro','armadura-aco','armadura-ciano','armadura-ciano'],
 gloves:['luvas-couro','luvas-couro','manoplas-aco','manoplas-aco','manoplas-aco'],
 legs:['calca-couro','calca-couro','calca-couro','calca-couro','calca-couro'],
 boots:['botas-couro','botas-couro','botas-aco','botas-aco','botas-aco'],
 amulet:['colar-dentes','colar-dentes','amuleto-cristal','amuleto-cristal','amuleto-cristal'],
 ring:['anel-prata','anel-prata','anel-azul','anel-ouro','anel-ouro'],
 belt:['cinto','cinto','cinto','cinto','cinto'],
 relic:['cristal-violeta','cristal-violeta','cristal-violeta','gema-ciano','gema-ciano']};
const ICP_EXTRA=['pocao-vida','pocao-mana'];
const ICP_N=[...new Set([...Object.values(SKICON),...Object.values(IT_IC).flat(),...ICP_EXTRA])];
let ICP_left=ICP_N.length;
for(const n of ICP_N){const im=new Image();im.onload=()=>{ICP[n]=im;icpDone()};im.onerror=icpDone;im.src='icones/pintados/'+n+'.png'}
function icpDone(){if(--ICP_left>0)return;
 /* tudo carregado: limpa os caches e redesenha o que já estava na tela */
 if(typeof ICACHE==='object')for(const k in ICACHE)delete ICACHE[k];
 if(typeof ready!=='undefined'&&ready){try{buildSkillBar();renderInv();if(typeof renderAux==='function')renderAux()}catch(e){}}}
/* devolve um canvas S×S com o ícone pintado reduzido (suave), ou null se não houver */
function icon32(n,S=36){const im=n&&ICP[n];if(!im)return null;const c=mk(S,S),o=c.getContext('2d');
 o.imageSmoothingEnabled=true;o.imageSmoothingQuality='high';o.drawImage(im,0,0,S,S);return c}
function itemIc32(it){const r=clamp(it.r|0,0,4),k=it.slot==='weapon'?(it.ic||'sword'):it.slot;return IT_IC[k]?IT_IC[k][r]:null}
