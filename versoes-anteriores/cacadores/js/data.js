'use strict';
const GAME_NAME='Caçadores da Fenda';
const QC={main:'#ffd24a',side:'#5aa7ff',daily:'#5fd17a',weekly:'#ff9a3c',event:'#b77bff'};
const QN={main:'Principal',side:'Secundária',daily:'Diária',weekly:'Semanal',event:'Evento'};
const QI={main:'★',side:'!',daily:'↻',weekly:'◆',event:'✦'};
const RAR=[{n:'Comum',c:'#c9cfd4'},{n:'Raro',c:'#5aa7ff'},{n:'Épico',c:'#c07bff'},{n:'Lendário',c:'#ffb347'}];
const RANKS=['E','D','C','B','A','S'];
const RANKC=['#a3adb2','#79c27a','#5aa7ea','#b48cff','#ffa94a','#ff5d5d'];
const SKINS=['#f3cfa6','#dba477','#a9724b','#6b4530'];
const HAIRS=[{v:'espetado',n:'Espetado'},{v:'curto',n:'Curto'},{v:'longo',n:'Longo'},{v:'rabo',n:'Rabo de cavalo'}];
const HAIRC=[['#2b2433','Preto'],['#e9e4da','Prateado'],['#b8402f','Ruivo'],['#3d5fc4','Azul'],['#dcb04a','Loiro'],['#6e4429','Castanho']];

const CLASSES={
 espadachim:{n:'Espadachim',role:'Linha de frente',desc:'Muita vida e defesa. Avança contra os inimigos e acerta vários de uma vez.',
  look:{armor:'placas',head:'',weapon:'espada',cape:'#2f4fa3'},aff:'#7fe8ff',
  base:{hp:150,mp:40,atk:14,def:9,crit:.05,spd:70},grow:{hp:13,mp:3,atk:2.2,def:1.3},
  skills:['corte','investida','giro','sismico']},
 arqueiro:{n:'Arqueiro',role:'Ataque à distância',desc:'Ataca de longe, mantém distância com saltos e cobre áreas com chuva de flechas.',
  look:{armor:'couro',head:'capuz',weapon:'arco',cape:''},aff:'#86ffb5',
  base:{hp:110,mp:50,atk:13,def:5,crit:.1,spd:76},grow:{hp:9,mp:4,atk:2.2,def:.8},
  skills:['flecha','triplo','salto','chuva']},
 mago:{n:'Mago',role:'Magia em área',desc:'Pouca vida, muito dano. Congela grupos e derruba meteoros.',
  look:{armor:'manto',head:'chapeu',weapon:'cajado',cape:''},aff:'#c3a6ff',
  base:{hp:95,mp:90,atk:16,def:4,crit:.06,spd:70},grow:{hp:7,mp:8,atk:2.6,def:.6},
  skills:['orbe','nova','lampejo','meteoro']},
 assassino:{n:'Assassino',role:'Dano rápido',desc:'Golpes rápidos e críticos. Aparece atrás do alvo e envenena.',
  look:{armor:'casaco',head:'mascara',weapon:'adagas',cape:''},aff:'#ff6b8a',
  base:{hp:105,mp:50,atk:13,def:5,crit:.18,spd:82},grow:{hp:8,mp:4,atk:2.3,def:.8},
  skills:['punhal','sombrio','veneno','danca']}
};
const SKILLS={
 corte:{n:'Corte',d:'Golpe em arco à frente.',mp:0,cd:.42,lvl:1,basic:1},
 investida:{n:'Investida',d:'Avança e corta todos no caminho (160%).',mp:8,cd:4,lvl:1},
 giro:{n:'Giro de Lâmina',d:'Gira acertando tudo ao redor (220%).',mp:14,cd:7,lvl:3},
 sismico:{n:'Golpe Sísmico',d:'Onda de choque à frente (350%) que atordoa.',mp:22,cd:12,lvl:6},
 flecha:{n:'Flecha',d:'Disparo à distância, mira o inimigo mais próximo.',mp:0,cd:.5,lvl:1,basic:1},
 triplo:{n:'Tiro Triplo',d:'Três flechas em leque (90% cada).',mp:8,cd:3.5,lvl:1},
 salto:{n:'Salto Evasivo',d:'Salta para trás e fica intocável por um instante.',mp:6,cd:5,lvl:3},
 chuva:{n:'Chuva de Flechas',d:'Área à frente recebe 6 golpes de 70%.',mp:20,cd:11,lvl:6},
 orbe:{n:'Orbe Arcano',d:'Orbe mágico que explode no alvo.',mp:0,cd:.55,lvl:1,basic:1},
 nova:{n:'Nova de Gelo',d:'Explosão ao redor (150%) que deixa lentos.',mp:14,cd:6,lvl:1},
 lampejo:{n:'Lampejo',d:'Teleporta uma curta distância à frente.',mp:10,cd:5,lvl:3},
 meteoro:{n:'Meteoro',d:'Meteoro cai no alvo após um instante (420%).',mp:30,cd:12,lvl:6},
 punhal:{n:'Punhal',d:'Golpes rápidos de curto alcance.',mp:0,cd:.26,lvl:1,basic:1},
 sombrio:{n:'Passo Sombrio',d:'Surge atrás do inimigo mais próximo e golpeia (180%).',mp:10,cd:5,lvl:1},
 veneno:{n:'Lâmina Venenosa',d:'Arremessa adaga que envenena por 4 s.',mp:8,cd:4,lvl:3},
 danca:{n:'Dança das Lâminas',d:'Seis golpes rápidos ao redor, sem receber dano.',mp:22,cd:11,lvl:6}
};

const MONS={
 cogumelo:{n:'Cogumelo Saltitante',lvl:1,hp:32,atk:6,def:1,sp:30,r:6,reach:13,aggro:70,xp:9,gold:[1,3],cat:'campo',
  drops:[['erva',.25],['item',.04]],d:'Fungo do bosque que ganhou vida com a energia que vaza das fendas. Ataca quem pisa perto.'},
 lobo:{n:'Lobo Cinzento',lvl:2,hp:48,atk:8,def:2,sp:52,r:7,reach:14,aggro:95,xp:14,gold:[2,5],cat:'campo',
  drops:[['pelagem',.45],['item',.06]],d:'Caçam em grupo. Desde que os portais surgiram, ficaram maiores e mais agressivos.'},
 javali:{n:'Javali Ancião',lvl:6,hp:520,atk:17,def:6,sp:38,r:12,reach:20,aggro:130,xp:180,gold:[30,50],cat:'campo',boss:1,
  drops:[['pelagem',1],['fragmento',.6],['item',1]],d:'Senhor do bosque. Investe em linha reta: saia do caminho quando o chão marcar.'},
 diabrete:{n:'Diabrete da Fenda',lvl:4,hp:52,atk:9,def:2,sp:46,r:5,reach:13,aggro:130,xp:18,gold:[3,6],cat:'fenda',
  drops:[['essencia',.35],['item',.06]],d:'Criatura menor do Deus da Ruína. Sai em bandos pelos portais.'},
 brutamonte:{n:'Brutamonte Corrompido',lvl:6,hp:170,atk:17,def:6,sp:26,r:8,reach:18,aggro:130,xp:45,gold:[6,12],cat:'fenda',
  drops:[['essencia',.7],['minerio',.4],['item',.12]],d:'Golpeia o chão com força. A área marcada em vermelho é o aviso.'},
 guardiao:{n:'Guardião da Fenda',lvl:8,hp:1500,atk:21,def:8,sp:30,r:16,reach:26,aggro:400,xp:420,gold:[60,110],cat:'fenda',boss:1,
  drops:[['essencia',5],['fragmento',2.5],['item',1],['item',.6]],d:'Mantém o portal aberto. Pulsos, rajadas de orbes e reforços: derrote-o para selar a fenda.'}
};
const BEST_TIERS=[1,25,100];
const MATS={erva:{n:'Erva Lunar',c:'#8ff3ff'},minerio:{n:'Minério de Ferro',c:'#e8a04a'},pelagem:{n:'Pelagem de Lobo',c:'#a7acb6'},essencia:{n:'Essência de Fenda',c:'#ff5fd0'},fragmento:{n:'Fragmento de Gema',c:'#ffe07a'},pocao:{n:'Poção de Vida',c:'#ff6b6b'}};
const GEMS={rubi:{n:'Rubi',c:'#ff4a5a',st:{atk:3},t:'+3 Ataque'},esmeralda:{n:'Esmeralda',c:'#4aff8a',st:{hp:25},t:'+25 Vida'},safira:{n:'Safira',c:'#4a9aff',st:{mp:15},t:'+15 Mana'},topazio:{n:'Topázio',c:'#ffd24a',st:{crit:.02},t:'+2% Crítico'}};
const WNAMES={espadachim:['Espada Curta','Espada de Ferro','Lâmina do Caçador'],arqueiro:['Arco Curto','Arco de Teixo','Arco do Vigia'],mago:['Cajado de Carvalho','Cajado Rúnico','Cetro da Fenda'],assassino:['Adagas Simples','Adagas Gêmeas','Presas Noturnas']};
const ANAMES=['Couraça de Recruta','Armadura de Caçador','Armadura da Associação'];
const CNAMES=['Anel de Cobre','Amuleto da Bênção','Anel Rúnico'];
const REFINE_RATE=[1,1,1,.9,.8,.65,.5,.4,.3,.2];
const PASS_LV=20,PASS_XP=100;
const COSM={
 capa_aurora:{t:'cape',n:'Capa da Aurora',v:'#e9e2cf'},capa_rubra:{t:'cape',n:'Capa Rubra',v:'#9b2335'},capa_celeste:{t:'cape',n:'Capa Celeste',v:'#3d7fd6'},
 aura_brasa:{t:'aura',n:'Aura de Brasa',v:'#ff8a4a'},aura_rubra:{t:'aura',n:'Aura Rubra',v:'#ff3b6b'},aura_eterea:{t:'aura',n:'Aura Etérea',v:'#e8f6ff'},
 tit_pioneiro:{t:'title',n:'Pioneiro da Temporada'},tit_lenda:{t:'title',n:'Lenda das Fendas'},tit_selador:{t:'title',n:'Selador de Fendas'}
};
const PASS={
 free:[{gold:100},{mat:'pocao',n:3},{mat:'minerio',n:5},{mat:'erva',n:5},{mat:'fragmento',n:2},{gold:200},{mat:'essencia',n:3},{mat:'pocao',n:5},{mat:'minerio',n:8},{cos:'capa_aurora'},
  {gold:300},{mat:'fragmento',n:3},{mat:'essencia',n:5},{mat:'pocao',n:5},{gem:1},{gold:400},{mat:'minerio',n:12},{mat:'fragmento',n:4},{mat:'essencia',n:6},{cos:'tit_pioneiro'}],
 elite:[{cos:'capa_rubra'},{gold:300},{mat:'fragmento',n:3},{gem:1},{cos:'aura_brasa'},{mat:'minerio',n:10},{gold:500},{gem:1},{mat:'essencia',n:8},{cos:'aura_eterea'},
  {gold:600},{gem:1},{mat:'fragmento',n:6},{mat:'pocao',n:10},{item:2},{gold:800},{gem:1},{mat:'essencia',n:10},{item:3},{cos:'capa_celeste'}]
};

/* Missões. obj: kill(mon|any|fenda) gather(mat) portal level boss talk */
const MAIN=[
 {id:'m1',t:'Registro na Associação',d:'Fale com o Comandante Varo, na frente da Associação de Caçadores.',obj:{type:'talk',npc:'varo'},giver:'varo',rw:{xp:40,gold:30,pass:60},
  talk:'Então você é o novo desperto. O Deus Protetor te deu poder, mas poder sem treino não fecha portal nenhum. Seu nome está no registro. Comece pelo Bosque de Vellmar, saindo pelo portão leste.'},
 {id:'m2',t:'Primeira caçada',d:'Derrote 6 Lobos Cinzentos no Bosque de Vellmar.',obj:{type:'kill',mon:'lobo',n:6},giver:'varo',rw:{xp:120,gold:40,pass:80,mat:['pocao',3]},
  talk:'Os lobos estão atacando as carroças da estrada. Derrote seis deles e volte aqui.',done:'Bom trabalho. Você se move como caçador. A Sábia Ilsa precisa de ajuda: os feridos da última fenda precisam de ervas.'},
 {id:'m3',t:'Remédio para os feridos',d:'Colete 4 Ervas Lunares no bosque e fale com a Sábia Ilsa.',obj:{type:'gather',mat:'erva',n:4},giver:'ilsa',rw:{xp:150,gold:40,pass:80,mat:['pocao',3]},
  talk:'As Ervas Lunares brilham em azul. Aperte E perto delas para colher.',done:'O brilho delas vem da mesma energia do Cristal. O Comandante quer falar com você: uma fenda se abriu no bosque.'},
 {id:'m4',t:'A primeira fenda',d:'Entre em um portal no Bosque de Vellmar e derrote o Guardião para selá-lo.',obj:{type:'portal',n:1},giver:'varo',rw:{xp:300,gold:80,pass:100,mat:['fragmento',2]},
  talk:'Portais se abrem pelo bosque, e o Deus da Ruína manda monstros por eles. Se ninguém fechar a tempo, eles transbordam. Entre, derrote o Guardião e o portal se fecha.',done:'Você voltou inteiro, e a fenda está selada. É assim que se protege uma cidade.'},
 {id:'m5',t:'O peso do rank',d:'Alcance o nível 5 e volte ao Comandante Varo.',obj:{type:'level',n:5},giver:'varo',rw:{xp:200,gold:100,pass:100,mat:['essencia',3]},
  talk:'Caçadores sobem de rank conforme a Bênção cresce neles. Chegue ao nível 5 para ser promovido ao rank D.',done:'Rank D. Agora a Bênção começa a aparecer em você: repare no brilho ao seu redor.'},
 {id:'m6',t:'O Javali Ancião',d:'Derrote o Javali Ancião na clareira leste do bosque.',obj:{type:'kill',mon:'javali',n:1},giver:'varo',rw:{xp:400,gold:150,pass:150,item:2},
  talk:'Algo corrompeu o Javali Ancião, o senhor do bosque. Ele vive na clareira leste. Quando o chão ficar vermelho na frente dele, saia do caminho.',done:'O bosque está mais calmo. Mas a corrupção dele veio de algum lugar. Isso fica para o próximo capítulo.'},
 {id:'m7',t:'Fim do capítulo 1',d:'Capítulo 2 em breve. Continue fechando portais e evoluindo.',obj:{type:'none'},giver:'varo',rw:{}}
];
const SIDE={
 s1:{t:'Ferro para a forja',d:'Colete 5 Minérios de Ferro nas rochas do bosque para a Ferreira Brunna.',obj:{type:'gather',mat:'minerio',n:5},giver:'brunna',lvl:1,rw:{xp:120,gold:60,pass:50,mat:['fragmento',1]},
  talk:'Minha forja está parada. Os veios de minério ficam nas rochas com pontos laranja. Traga cinco que eu te ensino a refinar.',done:'Ótimo ferro! Agora você pode refinar equipamentos comigo. Cada refino deixa o item mais forte, mas pode falhar.'},
 s2:{t:'Pelagens para o inverno',d:'Derrote 10 Lobos Cinzentos para o Mercador Teo.',obj:{type:'kill',mon:'lobo',n:10},giver:'teo',lvl:2,rw:{xp:160,gold:120,pass:50},
  talk:'O inverno vem aí e pelagem de lobo vale ouro. Derrote dez lobos e eu pago bem.',done:'Negócio fechado! Volte sempre, caçador.'},
 s3:{t:'Esporos instáveis',d:'Derrote 8 Cogumelos Saltitantes para a Sábia Ilsa.',obj:{type:'kill',mon:'cogumelo',n:8},giver:'ilsa',lvl:1,rw:{xp:110,gold:40,pass:50,mat:['fragmento',2]},
  talk:'Os cogumelos do bosque estão absorvendo energia das fendas. Derrote oito para eu estudar os esporos.',done:'Os esporos brilham igual às gemas. Fique com estes fragmentos: a Brunna transforma três deles em uma gema.'}
};
const DAILY_POOL=[
 {id:'d_kill',t:'Limpeza do bosque',d:'Derrote 15 monstros.',obj:{type:'kill',mon:'any',n:15},rw:{gold:50,mat:['minerio',2],pass:60}},
 {id:'d_erva',t:'Colheita do dia',d:'Colete 5 Ervas Lunares.',obj:{type:'gather',mat:'erva',n:5},rw:{gold:40,mat:['pocao',2],pass:60}},
 {id:'d_min',t:'Ferro para a Associação',d:'Colete 5 Minérios de Ferro.',obj:{type:'gather',mat:'minerio',n:5},rw:{gold:40,mat:['essencia',1],pass:60}},
 {id:'d_portal',t:'Patrulha de fendas',d:'Feche 1 portal.',obj:{type:'portal',n:1},rw:{gold:80,mat:['fragmento',1],pass:60}},
 {id:'d_lobo',t:'Matilha',d:'Derrote 10 Lobos Cinzentos.',obj:{type:'kill',mon:'lobo',n:10},rw:{gold:50,mat:['minerio',3],pass:60}},
 {id:'d_fenda',t:'Contenção',d:'Derrote 12 criaturas da fenda.',obj:{type:'kill',mon:'fenda',n:12},rw:{gold:60,mat:['essencia',2],pass:60}}
];
const WEEKLY=[
 {id:'w_portal',t:'Contrato: selar fendas',d:'Feche 5 portais esta semana.',obj:{type:'portal',n:5},rw:{gold:300,mat:['fragmento',3],pass:250}},
 {id:'w_boss',t:'Contrato: Guardiões',d:'Derrote o Guardião da Fenda 2 vezes.',obj:{type:'kill',mon:'guardiao',n:2},rw:{gold:250,gem:1,pass:250}},
 {id:'w_kill',t:'Contrato: caça grossa',d:'Derrote 120 monstros.',obj:{type:'kill',mon:'any',n:120},rw:{gold:300,mat:['essencia',6],pass:250}}
];
const EVENT={id:'ev_lua',n:'Lua Rubra',t:'Noite da Lua Rubra',d:'Derrote 40 criaturas da fenda. Durante o evento, portais aparecem com mais frequência.',obj:{type:'kill',mon:'fenda',n:40},rw:{cos:'aura_rubra',gold:200,pass:200}};

const ACH=[
 {id:'a_cog',n:'Micólogo',d:'Derrote 20 Cogumelos Saltitantes',goal:20,v:S=>S.st.k.cogumelo||0,rw:{hp:20}},
 {id:'a_lobo',n:'Caçador de Lobos',d:'Derrote 25 Lobos Cinzentos',goal:25,v:S=>S.st.k.lobo||0,rw:{atk:2}},
 {id:'a_kill',n:'Mão Firme',d:'Derrote 150 monstros',goal:150,v:S=>S.st.kills,rw:{dmg:.03}},
 {id:'a_javali',n:'Fim da Lenda',d:'Derrote o Javali Ancião',goal:1,v:S=>S.st.k.javali||0,rw:{atk:3}},
 {id:'a_portal3',n:'Selador',d:'Feche 3 portais',goal:3,v:S=>S.st.portals,rw:{def:3}},
 {id:'a_portal10',n:'Guardião das Fendas',d:'Feche 10 portais',goal:10,v:S=>S.st.portals,rw:{crit:.02}},
 {id:'a_boss3',n:'Quebra-Fendas',d:'Derrote o Guardião da Fenda 3 vezes',goal:3,v:S=>S.st.k.guardiao||0,rw:{dmg:.05}},
 {id:'a_erva',n:'Herbalista',d:'Colete 20 Ervas Lunares',goal:20,v:S=>S.st.erva,rw:{mp:15}},
 {id:'a_min',n:'Minerador',d:'Colete 20 Minérios de Ferro',goal:20,v:S=>S.st.minerio,rw:{def:2}},
 {id:'a_ref',n:'Mãos de Ferreiro',d:'Refine um equipamento até +5',goal:5,v:S=>S.st.refMax,rw:{atk:3}},
 {id:'a_gem',n:'Joalheiro',d:'Engaste 3 gemas',goal:3,v:S=>S.st.gems,rw:{crit:.01}},
 {id:'a_lvl',n:'Veterano',d:'Alcance o nível 10',goal:10,v:S=>S.lvl,rw:{hp:30}},
 {id:'a_daily',n:'Disciplina',d:'Complete 10 missões diárias',goal:10,v:S=>S.st.dailies,rw:{xp:.05}},
 {id:'a_best',n:'Enciclopédia Viva',d:'Descubra os 6 monstros do bestiário',goal:6,v:S=>Object.keys(MONS).filter(k=>S.st.k[k]).length,rw:{drop:.05}},
 {id:'a_gold',n:'Bolsos Cheios',d:'Junte 1.000 de ouro ao longo do jogo',goal:1000,v:S=>S.st.goldTotal,rw:{drop:.03}}
];
const STATN={atk:'Ataque',def:'Defesa',hp:'Vida',mp:'Mana',crit:'Crítico',dmg:'Dano',xp:'XP',drop:'Drop'};
function statTxt(o){return Object.entries(o).map(([k,v])=>(['crit','dmg','xp','drop'].includes(k)?`+${Math.round(v*100)}% ${STATN[k]}`:`+${v} ${STATN[k]}`)).join(', ')}

const NPCDEF={
 varo:{n:'Comandante Varo',role:'Associação de Caçadores',look:{skin:'#a9724b',hair:'curto',hairC:'#d9d4c7',armor:'farda',head:'',weapon:'',cape:'#2f4fa3',beard:1,pants:'#2a2a33'}},
 lyra:{n:'Lyra',role:'Quadro de missões',look:{skin:'#f3cfa6',hair:'rabo',hairC:'#b8402f',armor:'farda',head:'',weapon:'',cape:'',pants:'#2a2a33'}},
 brunna:{n:'Brunna',role:'Ferreira: refino e gemas',look:{skin:'#dba477',hair:'curto',hairC:'#2b2433',armor:'avental',head:'',weapon:'martelo',cape:''}},
 teo:{n:'Teo',role:'Mercador',look:{skin:'#f3cfa6',hair:'curto',hairC:'#6e4429',armor:'tunica',armorC:'#8a5a2a',head:'',weapon:'',cape:'',beard:1}},
 ilsa:{n:'Sábia Ilsa',role:'Guardiã do Cristal',look:{skin:'#6b4530',hair:'longo',hairC:'#e9e4da',armor:'veste',head:'',weapon:'cajado',cape:'#d8d2c4',aff:'#7fe8ff'}},
 corvin:{n:'Arauto Corvin',role:'Evento: Lua Rubra',look:{skin:'#dba477',hair:'longo',hairC:'#2b2433',armor:'veste',armorC:'#5a1f6b',head:'',weapon:'',cape:'#2a0f30',trim:'#ff3b6b'}}
};
const BOT_NAMES=['Kael','Mira','Doran','Sena','Rurik','Tali','Bram','Vex','Nyra','Orin','Lia','Caio','Iris','Juno'];
