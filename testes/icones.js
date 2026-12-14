// ícones pixel32 nas skills, itens e forja (computador e celular)
const {chromium,devices}=require('playwright');const S='./capturas/';
(async()=>{const b=await chromium.launch();const errs=[];
for(const mob of [0,1]){const ctx=await b.newContext(mob?{...devices['iPhone 13']}:{viewport:{width:1366,height:820}});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForFunction(()=>ready,null,{timeout:90000});await p.waitForTimeout(800);
console.log('carregados',await p.evaluate(()=>Object.keys(IC32).length),'skills p32',await p.evaluate(()=>document.querySelectorAll('#skills canvas.p32').length));
await p.screenshot({path:S+`ic${mob}a.png`});
await p.evaluate(()=>{for(const s of Object.keys(ITYPE))for(const r of [0,2,4])BAG.push(rollItem(2,r,s));BAG.length=30;openInv('itm')});await p.waitForTimeout(300);
await p.screenshot({path:S+`ic${mob}b.png`,fullPage:false});await ctx.close()}
console.log('erros',errs);await b.close()})();
