// Masmorra a partir de um mapa do editor e visão no celular.
const {chromium,devices}=require('playwright');const S='./capturas/';
(async()=>{const b=await chromium.launch();const errs=[];const c=await b.newContext({...devices['iPhone 13']});const p=await c.newPage();
p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8765/index.html?mapa=deserto');await p.waitForFunction(()=>ready,null,{timeout:90000});await p.waitForTimeout(800);
await p.screenshot({path:S+'mapa_cel.png'});
await p.evaluate(()=>{HUNT.rp=3000;hero.hp=hero.mhp=99999;openPortal(0)});await p.waitForTimeout(1200);
await p.evaluate(()=>{hero.inv=3;hero.st='move';hero.x=PORTAL.x;hero.y=PORTAL.y+3});await p.waitForFunction(()=>!!DUN,null,{timeout:8000});await p.waitForTimeout(900);
console.log('na masmorra',await p.evaluate(()=>[!!DUN,MAP,!!EM]));
await p.evaluate(()=>leaveDungeon(false));await p.waitForTimeout(1500);
console.log('voltou',await p.evaluate(()=>[!!DUN,MAP,hero.x|0,hero.y|0]));await p.screenshot({path:S+'mapa_cel2.png'});
console.log('erros',errs);await b.close()})();
