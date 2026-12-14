'use strict';
/* Ícones em pixel art 32×32 enviados pelo usuário (icones/pixel32/).
   Carregam em segundo plano; enquanto não carregam (ou se falharem), o jogo usa os ícones desenhados em código. */
const IC32={},IC32_N=['arco_cristal','arco_sombra','arco_treino','armadilha_espinhos','armadura_cristal','armadura_sombra','barreira_magica','bastao_treino','bola_fogo',
 'botas_cristal','botas_novato','cajado_cristal','cajado_sombra','cajado_treino','calca_cristal','calca_novato','cataclismo_arcano','chapeu_novato','chuva_flechas',
 'corte_circular','corte_duplo','corte_rapido','corte_treino','descarga_eletrica','disparo_duplo','disparo_preciso','dreno_sombrio','elmo_cristal','escudo_sagrado',
 'espada_cristal','espada_sombra','espada_treino','explosao_arcana','flecha_certeira','flecha_perfurante','fortificacao','furia_selvagem','gel','golpe_paladino',
 'golpe_rapido','impacto','investida','lamina_justa','lamina_suprema','lanca_gelo','luvas_cristal','luvas_novato','meteoro_arcano','nucleo_cristal','nucleo_glim',
 'nucleo_lunari','nucleo_sombra','pacto_sombrio','passo_evasivo','pedra_refino','pocao_hp','pocao_mp','tempestade_elemental','tiro_cacador','tiro_falcao','tunica_novato'];
/* pintados (128×128) só para o que não tem versão em pixel: amuleto, anéis e cinto */
const ICP_N=['amuleto-cristal','colar-dentes','anel-prata','anel-azul','anel-ouro','cinto'];
let IC32_left=IC32_N.length+ICP_N.length;
for(const n of IC32_N){const im=new Image();im.onload=()=>{IC32[n]=im;ic32Done()};im.onerror=ic32Done;im.src='icones/pixel32/'+n+'.png'}
for(const n of ICP_N){const im=new Image();im.onload=()=>{IC32['p:'+n]=im;ic32Done()};im.onerror=ic32Done;im.src='icones/pintados/'+n+'.png'}
function ic32Done(){if(--IC32_left>0)return;
 /* tudo carregado: limpa os caches e redesenha o que já estava na tela */
 if(typeof ICACHE==='object')for(const k in ICACHE)delete ICACHE[k];
 if(typeof ready!=='undefined'&&ready){try{buildSkillBar();renderInv();if(typeof renderAux==='function')renderAux()}catch(e){}}}
/* devolve um canvas S×S com o ícone ampliado em passo inteiro, ou null se não houver */
function icon32(n,S=36){const im=IC32[n];if(!im)return null;const c=mk(S,S),o=c.getContext('2d');
 if(n.startsWith('p:')){o.imageSmoothingEnabled=true;o.imageSmoothingQuality='high';o.drawImage(im,1,1,S-2,S-2);return c}
 o.imageSmoothingEnabled=false;
 const k=Math.max(1,Math.floor(S/32)),W=32*k;o.drawImage(im,(S-W)>>1,(S-W)>>1,W,W);return c}
/* skills: nome da habilidade → ícone */
const SKICON={'Giro':'corte_circular','Corte duplo':'corte_duplo','Investida':'investida','Fúria':'furia_selvagem',
 'Golpe de escudo':'fortificacao','Terremoto':'impacto','Muralha':'barreira_magica','Avanço do escudo':'golpe_rapido',
 'Cura':'escudo_sagrado','Martelo sagrado':'golpe_paladino','Bênção':'passo_evasivo','Julgamento':'lamina_suprema',
 'Passo sombrio':'pacto_sombrio','Drenar vida':'dreno_sombrio','Véu':'nucleo_sombra','Morcegos':'tiro_falcao',
 'Tiro duplo':'disparo_duplo','Chuva de flechas':'chuva_flechas','Flecha perfurante':'flecha_perfurante','Salto para trás':'tiro_cacador',
 'Raio':'descarga_eletrica','Nova de gelo':'lanca_gelo','Meteoro':'bola_fogo','Teleporte':'tempestade_elemental'};
/* itens: conjunto pela raridade (Comum/Incomum = treino/novato, Raro = cristal, Épico/Lendário = sombra) */
function itemIc32(it){const r=it.r|0,set=r>=3?'sombra':r>=2?'cristal':'treino';
 if(it.slot==='weapon'){const ic=it.ic||'sword';if(ic==='great')return r>=3?'lamina_suprema':r>=2?'lamina_justa':'golpe_paladino';
  const b={sword:'espada',bow:'arco',staff:'cajado'}[ic]||'espada';return b+'_'+set}
 if(it.slot==='relic')return['nucleo_lunari','nucleo_lunari','nucleo_glim','nucleo_cristal','nucleo_sombra'][r];
 if(it.slot==='amulet')return r>=2?'p:amuleto-cristal':'p:colar-dentes';
 if(it.slot==='ring')return r>=3?'p:anel-ouro':r>=2?'p:anel-azul':'p:anel-prata';
 if(it.slot==='belt')return'p:cinto';
 const nov={head:'chapeu_novato',chest:'tunica_novato',gloves:'luvas_novato',legs:'calca_novato',boots:'botas_novato'}[it.slot];if(!nov)return null;
 if(r<2)return nov;if(it.slot==='head')return'elmo_cristal';if(it.slot==='chest')return r>=3?'armadura_sombra':'armadura_cristal';
 return{gloves:'luvas_cristal',legs:'calca_cristal',boots:'botas_cristal'}[it.slot]}
