// Antes e depois dos ícones do usuário na barra de habilidades (todas as classes).
const {chromium}=require('playwright');const S='./capturas/';
(async()=>{const b=await chromium.launch();const errs=[];const p=await b.newPage({viewport:{width:1366,height:820},deviceScaleFactor:2});
p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForFunction(()=>ready,null,{timeout:90000});
const ks=await p.evaluate(()=>Object.keys(SKILLS));const bak=await p.evaluate(()=>JSON.stringify(ICON_PNG));
for(const k of ks){for(const modo of['antes','depois']){
 await p.evaluate(([k,m,bak])=>{for(const x in ICON_PNG)delete ICON_PNG[x];if(m==='depois')Object.assign(ICON_PNG,JSON.parse(bak));setClass(k)},[k,modo,bak]);
 await p.waitForTimeout(400);await (await p.$('#skills')).screenshot({path:S+`ic-${k}-${modo}.png`})}}
await b.close();console.log('classes',ks,'erros',errs)})();
