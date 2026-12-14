const {chromium,devices}=require('playwright');const S='./capturas/';
(async()=>{const b=await chromium.launch();const errs=[];
for(const mob of [0,1]){const ctx=await b.newContext(mob?{...devices['iPhone 13']}:{viewport:{width:1366,height:820}});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForFunction(()=>ready,null,{timeout:90000});
const r=await p.evaluate(()=>{const ids=ROT.d.map(e=>e.id);
 // força um conjunto conhecido de diárias
 ROT.d=['d_caca','d_mini','d_nota'].map(id=>({id,v:0,ok:0}));
 for(let i=0;i<40;i++)qEvent('kill');rotEv('mini');rotEv('mini');rotEv('grade',1);
 const c0=hero.coins,bag0=BAG.length;openAssoc();
 const ready1=rotReady();rotClaim('d',0);rotClaim('d',1);rotClaim('d',2);const bonusReady=rotBonusReady();rotClaimBonus();
 rotEv('grade',0);rotEv('grade',0);
 return{ids,ready1,bonusReady,coins:hero.coins-c0,bag:BAG.length-bag0,d:ROT.d,bonus:ROT.bonus,w:ROT.w}});
console.log(mob?'celular':'pc',JSON.stringify(r));
await p.waitForTimeout(400);await p.screenshot({path:S+'rot'+(mob?'_cel':'_pc')+'.png'});
await p.evaluate(()=>{const el=$('#asBody');el.scrollTop=0;el.parentElement.scrollTop=0});
if(!mob){// salvar, recarregar, virar o dia
 await p.evaluate(()=>{closeAssoc();save()});await p.reload();await p.waitForFunction(()=>ready,null,{timeout:90000});
 console.log('recarregou',await p.evaluate(()=>JSON.stringify({dk:ROT.dk,bonus:ROT.bonus,ok:ROT.d.map(e=>e.ok)})));
 console.log('virou dia',await p.evaluate(()=>{ROT.dk='2000-1-1';rotSync();return JSON.stringify({bonus:ROT.bonus,d:ROT.d,badge:$('#rnk').className})}));
 await p.evaluate(()=>{for(let i=0;i<5;i++)qEvent('skill');ROT.d[0].v=rotDef('d',ROT.d[0].id).n;rotBadge()});
 await p.waitForTimeout(300);await p.screenshot({path:S+'rot_hud.png',clip:{x:0,y:0,width:420,height:260}});}
await ctx.close()}
console.log('erros',errs);await b.close()})();
