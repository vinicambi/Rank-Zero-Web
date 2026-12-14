'use strict';
/* Rank Zero: HISTÓRIA. Todos os textos de lore ficam aqui, separados do código.
   Para trocar um texto, mude só este arquivo. Textos marcados "rascunho" são provisórios:
   o usuário vai mandar a história aprofundada. Ver HISTORIA-E-DESIGN.md. */

/* o mundo (base dada pelo usuário; nomes ainda são rascunho) */
const LORE={
 deuses:{
  ruina:{n:'Deus da Ruína',t:'Quer acabar com a humanidade. Abre portais pelo mundo, cheios de monstros.'},
  protetor:{n:'Deus Protetor',t:'Quer salvar a humanidade. Deu parte do próprio poder aos humanos para que se defendam: são os caçadores.'}},
 associacao:'A Associação dos Caçadores organiza os despertos, registra cada um num rank e distribui os contratos. Cada país tem a sua.',
 ranks:'Todo caçador começa sem rank e sobe de F até S conforme o poder cresce nele.'
};

/* história de cada mapa: o portal fixo, as camadas e quem pede ajuda.
   Um mapa novo = uma entrada nova aqui (e o resto em MAPS, portals.js). */
const HIST={
 lago:{
  lore:'Aqui se abriu a primeira fenda do reino. A Associação dos Caçadores ergueu o posto de contratos ao lado dela e vigia cada camada que desperta. Ninguém sabe o que existe no fundo.',
  /* cada camada revela o texto na primeira vez que é concluída */
  layers:[
   {n:'O Musgo',t:'Os primeiros caçadores só acharam slimes. Mas no fundo da sala um deles usava coroa. Alguém o coroou.'},
   {n:'As Brasas',t:'Mais fundo, o chão esquenta. As coroas são forjadas aqui, numa lava que não existe no nosso mundo.'},
   {n:'O Eco',t:'As paredes repetem vozes de caçadores que nunca voltaram. A Associação jura que são só ecos.'},
   {n:'O Frio',t:'O gelo guarda corpos de outra época, com armaduras que levam o brasão da antiga Associação.'},
   {n:'A Raiz',t:'A fenda não foi aberta de fora para dentro. Foi aberta daqui de baixo, há séculos.'},
   {n:'O Coração',t:'Um coração bate no centro das brasas. A cada batida, um portal se abre em algum mapa do reino.'},
   {n:'O Senhor',t:'Ele te reconhece. Diz que todo caçador de rank zero já esteve aqui antes, e que você também vai voltar.'}],
  /* de = 'do' ou 'da' antes do nome de quem pede ("Pedido da Guilda") */
  story:{by:'Conselho de Lago Velho',de:'do',who:'Regente Aldric',
   letter:'Ao caçador enviado pela Associação: a Fenda do Lago Velho cresce a cada lua. A guarda do Conselho desceu três vezes e não voltou. Nossos magos não conseguem fechá-la por fora: o que a mantém aberta está lá no fundo. Pedimos que desça camada por camada até o núcleo e destrua a fenda antes que ela engula o bosque.',
   call:'Você chegou ao fundo. Volte à fenda no campo: o núcleo está exposto. Entre nele e destrua a fenda de uma vez.',
   end:'O núcleo se parte com um som de vidro. A fenda se fecha sobre si mesma e o bosque fica em silêncio pela primeira vez em anos. O Conselho escreve seu nome no livro dos seladores. Mas, no mesmo instante, os vigias da Associação mandam notícias: outras fendas se abriram em outros mapas do reino.',
   scar:'No lugar da fenda ficou uma cicatriz. Ela ainda guarda o eco das camadas: dá para descer de novo para treinar e buscar equipamento.'}},
 /* Feira do Deserto (mapa vindo do Editor de mapas). Rascunho: liga com o "coração" do Lago Velho. */
 deserto:{
  lore:'Uma fenda se abriu na terra vermelha ao lado da feira, na mesma noite em que a do Lago Velho se fechou. Os mercadores não arredam pé: dizem que o calor dela espanta os ladrões.',
  layers:[
   {n:'A Areia',t:'A areia da fenda é vermelha como a de fora, mas é morna ao toque, como se alguém tivesse acabado de levantar dali.'},
   {n:'O Mercado Perdido',t:'Bancas de pedra, balanças, moedas que nenhum reino cunhou. Uma feira inteira afundou aqui antes da nossa existir.'},
   {n:'A Sede',t:'Os caçadores contam que, nesta camada, a água dos cantis some. Não evapora: some. Algo lá embaixo bebe.'},
   {n:'O Vidro',t:'O calor transformou a areia em vidro. Nos reflexos, você vê o Lago Velho, e a cicatriz que deixou lá.'},
   {n:'A Rota',t:'Uma estrada de pedra liga esta fenda às outras por baixo da terra. As fendas não nascem sozinhas: são ramos da mesma coisa.'},
   {n:'A Batida',t:'O coração que você ouviu no Lago Velho bate de novo aqui, mais perto. Foi ele que trouxe a fenda para a feira.'},
   {n:'O Guardião da Rota',t:'Ele guarda a estrada de baixo. Diz que cada fenda fechada só ensina o coração a bater mais forte.'}],
  story:{by:'Guilda dos Mercadores',de:'da',who:'Mestra Zahra',
   letter:'Caçador: a fenda ao lado da feira cresce toda noite e já engoliu duas carroças com tudo dentro. Os mercadores pagam bem, mas pagam a quem resolve. Desça até o núcleo e destrua a fenda antes que ela engula o mercado.',
   call:'Você chegou ao fundo. Volte à fenda na terra vermelha: o núcleo está exposto. Entre nele e destrua a fenda.',
   end:'O núcleo racha e a areia volta a ser só areia. A feira comemora a noite inteira. Mas a Mestra Zahra te chama em particular: os mapas da guilda mostram outras feiras, em outros reinos, com fendas que se abriram na mesma noite.',
   scar:'No lugar da fenda ficou uma cicatriz quente. Os ecos das camadas continuam lá para treino.'}}
};
