/* Rank Zero — dados: monstros, falas, cenas da história e missões. Texto do jogo fica todo aqui. */
'use strict';
const MOBS={
  diabrete:{nome:'Diabrete',brute:false,r:16,rad:.3,hp:34,dmg:5,spd:1.9,xp:12,ouro:[2,5],reach:.9,cd:1.3,wind:.35},
  brutamontes:{nome:'Brutamontes',brute:true,r:28,rad:.45,hp:120,dmg:11,spd:1.2,xp:35,ouro:[8,14],reach:1.1,cd:1.9,wind:.55},
  sombra:{nome:'Diabrete Sombrio',brute:false,r:17,rad:.3,hp:62,dmg:8,spd:2.05,xp:22,ouro:[4,8],reach:.9,cd:1.2,wind:.32,pal:'sombra'},
  carcereiro:{nome:'Carcereiro do Abismo',brute:true,r:30,rad:.5,hp:210,dmg:15,spd:1.15,xp:60,ouro:[14,22],reach:1.15,cd:1.9,wind:.55,pal:'carcereiro'},
  guardiao:{nome:'Guardião da Fenda',brute:true,boss:true,r:30,rad:.9,escala:1.9,hp:1100,dmg:16,spd:.85,xp:400,ouro:[150,150],reach:1.7,cd:2.2,wind:.6,pal:'guardiao'}
};
const SKILLS=[
  {id:'giro',nome:'Giro Radiante',desc:'Gira com a espada e acerta todos em volta.',cd:3,como:'Desperta na noite do ataque'},
  {id:'lanca',nome:'Lança da Aurora',desc:'Um raio de luz que atravessa os inimigos em linha.',cd:6,nivel:3},
  {id:'despertar',nome:'Despertar',desc:'Colunas de luz caem sobre todos os inimigos perto.',cd:14,nivel:5}
];
const ATRIB=[
  {id:'for',nome:'Força',desc:'Mais dano com a espada'},
  {id:'agi',nome:'Agilidade',desc:'Ataca e anda mais rápido, mais críticos'},
  {id:'vit',nome:'Vitalidade',desc:'Mais vida'},
  {id:'luz',nome:'Luz',desc:'Magias mais fortes e recarga menor'}
];

/* ---------- cenas ---------- */
const N=t=>({who:'narrador',nome:'',txt:t});
const CENAS={
  abertura:()=>[
    {bg:'cosmos'},
    N('Há mil anos, dois deuses dividiam o mundo.'),
    {who:'aurel',nome:'Aurel, Deus da Aurora',txt:'Enquanto houver luz, os humanos terão um amanhã.'},
    {who:'morvath',nome:'Morvath, Senhor do Abismo',txt:'Toda luz se apaga. Todo amanhã termina em mim.'},
    N('Aurel venceu a guerra e selou Morvath nas profundezas. Mas nenhum selo dura para sempre.'),
    N('Hoje, o selo racha. As rachaduras viraram fendas, e delas os monstros voltaram.'),
    {who:'aurel',nome:'Aurel, Deus da Aurora',txt:'Já não tenho força para lutar sozinho. Então darei a minha luz a vocês.'},
    N('Quem recebe a luz vira um Desperto. Cada Desperto ganha um Rank, de E até S, que mede o seu poder para sempre.'),
    {bg:null},
    N('Vila da Alvorada. Hoje é o dia da Cerimônia do Despertar de {nome}.')
  ],
  cerimonia:()=>[
    {who:'orin',nome:'Ancião Orin',txt:'{nome}! Chegou a sua vez. Coloque a mão no Cristal da Aurora.'},
    {do:'cristal'},
    N('O cristal brilha com força... e se apaga de uma vez.'),
    {who:'orin',nome:'Ancião Orin',txt:'Isso... eu nunca vi. O cristal não marcou Rank nenhum. Nem E.'},
    {who:'bento',nome:'Guarda Bento',txt:'Rank zero? Ha! Até a cabra da Lia tem mais poder que isso!'},
    {who:'orin',nome:'Ancião Orin',txt:'Chega, Bento. {nome}, vá descansar. Amanhã a gente entende isso melhor.'},
    {do:'noite'},
    N('Naquela noite, a terra tremeu.'),
    {who:'morvath',nome:'Uma voz no escuro',txt:'Encontrei você, pequena luz. Antes que cresça... eu te apago.'},
    {who:'orin',nome:'Ancião Orin',txt:'Diabretes na vila! Quem puder lutar, lute! {nome}, cuidado!'}
  ],
  despertar:()=>[
    {do:'flash'},
    {who:'aurel',nome:'Aurel, Deus da Aurora',txt:'{nome}. Rank zero não é o fim da escala. É o começo de uma escala que não tem fim.'},
    {who:'aurel',nome:'Aurel, Deus da Aurora',txt:'Os outros recebem um poder que nunca muda. O seu cresce a cada luta. Esse é o Coração da Aurora.'},
    {do:'status'},
    {do:'dia'},
    {who:'orin',nome:'Ancião Orin',txt:'Você... salvou a vila. Que luz foi aquela, {nome}?'}
  ],
  posNoite:()=>[
    {who:'orin',nome:'Ancião Orin',txt:'Os monstros vieram do leste. No fim da estrada, onde a terra ficou roxa, abriu-se uma Fenda do Abismo.'},
    {who:'orin',nome:'Ancião Orin',txt:'Enquanto ela estiver aberta, os ataques não vão parar. Alguém precisa entrar e fechar o seu coração.'},
    {who:'orin',nome:'Ancião Orin',txt:'Mas você ainda é fraco. Cace nos campos até o nível 4. Cada monstro derrotado deixa o seu Coração mais forte.'},
    {who:'orin',nome:'Ancião Orin',txt:'E fale com a Mara, a ferreira, e com a pequena Lia. Elas precisam de ajuda.'}
  ],
  chefeIntro:()=>[
    {who:'guardiao',nome:'Guardião da Fenda',txt:'Então você é a luz que o mestre procura. Pequena demais.'},
    {who:'guardiao',nome:'Guardião da Fenda',txt:'Vou arrancar o seu Coração e levar até o Abismo!'}
  ],
  chefeFim:()=>[
    {do:'flash'},
    N('O Guardião cai. O coração da fenda se parte em mil pedaços de luz.'),
    {who:'morvath',nome:'Morvath, Senhor do Abismo',txt:'Então é você... o Rank Zero. Interessante.'},
    {who:'morvath',nome:'Morvath, Senhor do Abismo',txt:'Fechar uma fenda não muda nada. Existem centenas. Cresça, pequena luz. Vou gostar de apagar você quando estiver brilhando.'},
    {who:'aurel',nome:'Aurel, Deus da Aurora',txt:'Não dê ouvidos a ele, {nome}. Cada fenda fechada é uma vila salva. Siga em frente.'}
  ]
};

/* ---------- conversas com os moradores ---------- */
function falas(id){
  const q=G.q,s=G.q.side;
  if(id==='orin'){
    if(q.main==='falar_orin')return {cena:'cerimonia',depois:()=>iniciarNoite()};
    if(q.main==='noite')return [{who:'orin',nome:'Ancião Orin',txt:'Não pare agora! Ainda há diabretes na vila!'}];
    if(q.main==='pos_noite')return {cena:'posNoite',depois:()=>{setMain(G.lvl>=4?'ir_fenda':'treinar');s.mara=s.mara||0;s.lia=s.lia||0}};
    if(q.main==='treinar')return [{who:'orin',nome:'Ancião Orin',txt:`Você está no nível ${G.lvl}. Chegue ao nível 4 antes de entrar na fenda. Os campos estão cheios de diabretes.`}];
    if(q.main==='ir_fenda'||q.main==='fenda'||q.main==='chefe')return [{who:'orin',nome:'Ancião Orin',txt:'A fenda fica no fim da estrada, a leste. Lá dentro é escuro, mas a sua luz ilumina o caminho.'}];
    return [{who:'orin',nome:'Ancião Orin',txt:'Você fechou a fenda, {nome}. A vila inteira fala de você. Mas sinto que é só o começo.'}];
  }
  if(id==='bento'){
    if(['falar_orin'].includes(q.main))return [{who:'bento',nome:'Guarda Bento',txt:'Hoje é a cerimônia, né? Vai lá, o Ancião está na praça, perto do cristal.'}];
    if(q.main==='noite')return [{who:'bento',nome:'Guarda Bento',txt:'São muitos! Eu seguro o portão, você limpa a vila!'}];
    return [{who:'bento',nome:'Guarda Bento',txt:'Desculpa pelo que eu disse na cerimônia. Rank zero ou não, você salvou a minha pele.'}];
  }
  if(id==='mara'){
    if(['falar_orin','noite'].includes(q.main))return [{who:'mara',nome:'Ferreira Mara',txt:'A forja está fechada hoje, querido. É dia de cerimônia!'}];
    if(!s.mara)return [{who:'mara',nome:'Ferreira Mara',txt:'Você é o tal Rank Zero, né? Essa espada de ferro não vai aguentar o que vem por aí.'},
      {who:'mara',nome:'Ferreira Mara',txt:'Me traga 8 chifres de diabrete. Com eles eu forjo a Espada da Alvorada para você.'},
      {do:()=>{s.mara=1;G.items.chifre=G.items.chifre||0;toast('Nova missão: chifres para a Mara');play('quest');salvar()}}];
    if(s.mara===1&&(G.items.chifre||0)<8)return [{who:'mara',nome:'Ferreira Mara',txt:`Você tem ${G.items.chifre||0} de 8 chifres. Os diabretes dos campos deixam cair quando são derrotados.`},loja()];
    if(s.mara===1)return [{who:'mara',nome:'Ferreira Mara',txt:'Oito chifres! Me dá um minuto...'},{do:'forja'},
      {who:'mara',nome:'Ferreira Mara',txt:'Pronto: a Espada da Alvorada. Ela brilha dourada quando você luta. Cuide bem dela!'},
      {do:()=>{s.mara=2;G.items.chifre-=8;G.weapon=1;setWeapon(1);G.gold+=30;toast('Espada da Alvorada! Dano +6');play('lvl');salvar()}}];
    return [{who:'mara',nome:'Ferreira Mara',txt:'Essa espada está fazendo bonito, hein?'},loja()];
  }
  if(id==='lia'){
    if(['falar_orin','noite'].includes(q.main))return [{who:'lia',nome:'Lia',txt:'Você vai fazer a cerimônia hoje? Eu quero ser Rank S quando crescer!'}];
    if(!s.lia)return [{who:'lia',nome:'Lia',txt:'A minha mãe ficou doente depois do ataque. O Ancião disse que as Flores da Aurora curam qualquer coisa.'},
      {who:'lia',nome:'Lia',txt:'Elas brilham nos campos, depois da estrada. Você pega 5 para mim? Por favor!'},
      {do:()=>{s.lia=1;G.items.flor=G.items.flor||0;criarFlores();toast('Nova missão: Flores da Aurora');play('quest');salvar()}}];
    if(s.lia===1&&(G.items.flor||0)<5)return [{who:'lia',nome:'Lia',txt:`Você já achou ${G.items.flor||0} de 5 flores! Elas brilham bem forte, não tem como errar.`}];
    if(s.lia===1)return [{who:'lia',nome:'Lia',txt:'Cinco flores! A mamãe vai ficar boa! Toma, ela pediu para te dar isso.'},
      {do:()=>{s.lia=2;G.items.flor-=5;G.potions+=2;ganharXp(80);toast('+2 Poções de Luz');play('quest');salvar()}}];
    return [{who:'lia',nome:'Lia',txt:'A mamãe já está melhor! Quando eu crescer, quero ser forte igual a você.'}];
  }
  return [];
}
function loja(){return {who:'mara',nome:'Ferreira Mara',txt:'Quer uma Poção de Luz? Custa 20 de ouro.',choices:[
  {label:'Comprar (20 ouro)',fn:()=>{if(G.gold>=20){G.gold-=20;G.potions++;play('coin');toast('+1 Poção de Luz');salvar()}else toast('Ouro insuficiente')}},
  {label:'Agora não',fn:()=>{}}]}}

const OBJETIVO={
  falar_orin:()=>'Fale com o Ancião Orin, na praça',
  noite:()=>`Defenda a vila: diabretes ${G.q.noite}/6`,
  pos_noite:()=>'Fale com o Ancião Orin',
  treinar:()=>`Fique mais forte nos campos: nível ${G.lvl}/4`,
  ir_fenda:()=>'Entre na Fenda do Abismo, no fim da estrada a leste',
  fenda:()=>'Encontre o coração da fenda',
  chefe:()=>'Derrote o Guardião da Fenda',
  fim:()=>'Capítulo 1 concluído! Explore à vontade'
};
