// HUD novo: barra do topo (rastro de dano), rastreador de missões (abrir/fechar, aviso de progresso). Computador e celular.
const {chromium,devices}=require('playwright');const S='./capturas/';
(async()=>{const b=await chromium.launch();const errs=[];
for(const [nome,ctxo] of [['pc',{viewport:{width:1366,height:820}}],['cel',{...devices['iPhone 13']}]]){
 const c=await b.newContext(ctxo);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://127.0.0.1:8765/index.html');await p.waitForFunction(()=>ready,null,{timeout:90000});await p.waitForTimeout(800);
 await p.evaluate(()=>{hero.hp=hero.mhp*.35});await p.waitForTimeout(200);await p.screenshot({path:S+`hn-${nome}-dano.png`});
 await p.waitForTimeout(1200);
 await p.evaluate(()=>{qEvent('kill',1);qEvent('kill',1)});await p.waitForTimeout(250);await p.screenshot({path:S+`hn-${nome}-missao.png`});
 await p.click('#trkH');await p.waitForTimeout(300);await p.screenshot({path:S+`hn-${nome}-trocado.png`});
 const st=await p.evaluate(()=>[TRK.min,$('#trk').className,$('#hpTr').style.width,$('#lvl').textContent]);console.log(nome,st);
 await c.close()}
await b.close();console.log('erros',errs)})();
