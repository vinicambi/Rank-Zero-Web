/* Rank Zero — laço principal e início. */
'use strict';
let last=performance.now(),mmT=0;
function frame(t){
  const rdt=Math.min(.05,(t-last)/1000);last=t;
  try{
    if(modo==='jogo'){let dt=rdt;if(hitstop>0){hitstop-=rdt;dt=0}else if(slow>0){slow-=rdt;dt=rdt*.35}if(dt>0)update(dt)}
    else stepParts(rdt);
    trauma=Math.max(0,trauma-rdt*1.6);flash=Math.max(0,flash-rdt*2.2);awaken=Math.max(0,awaken-rdt);
    if(banner){banner.t+=rdt;if(banner.t>1.8)banner=null}
    tickCena(rdt);render();if(modo!=='titulo')hud();
    mmT-=rdt;if(mmT<=0){mmT=.2;drawMini(now())}
  }catch(e){console.error(e)}
  requestAnimationFrame(frame)}
function iniciar(){
  resize();G=novoEstado();loadMap('vale');hero.hp=ST.maxHp();atualizarTitulo();
  new ResizeObserver(resize).observe(cv);requestAnimationFrame(frame);
  conectarNuvem().then(d=>{if(d&&(!salvo||d.t>salvo.t)){salvo=d;if(modo==='titulo')atualizarTitulo()}});
  addEventListener('visibilitychange',()=>{if(document.hidden&&modo!=='titulo')salvar()})}
iniciar();
