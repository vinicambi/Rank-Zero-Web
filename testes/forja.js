// forja: refino +1..+10, falha, gemas, salvar/recarregar. Computador e celular.
const {chromium,devices}=require('playwright');const S='./capturas/';
(async()=>{const b=await chromium.launch();const errs=[];
for(const mob of [0,1]){const ctx=await b.newContext(mob?{...devices['iPhone 13']}:{viewport:{width:1366,height:820}});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForFunction(()=>ready,null,{timeout:90000});await p.evaluate(()=>localStorage.clear());
await p.reload();await p.waitForFunction(()=>ready,null,{timeout:90000});await p.waitForTimeout(400);
console.log('novo jogo mat',await p.evaluate(()=>JSON.stringify(MAT)));
await p.evaluate(()=>{hero.coins=99999;MAT.po=400;MAT.frag=30;GEMI.rubi=2;const it=rollItem(3,4,'weapon');BAG.push(it);equip(it,'weapon')});
await p.evaluate(()=>openInv('eq'));await p.waitForTimeout(200);
await p.click('[data-pos="weapon"]');await p.waitForTimeout(150);await p.click('#iForge');await p.waitForTimeout(200);
await p.screenshot({path:S+`forja${mob}a.png`});
const r=await p.evaluate(()=>{const it=eqOf(CLS).weapon,a=G.atk;Math.random=(()=>{let i=0;return()=>.01})();for(let i=0;i<10;i++)refine(it);return[it.ref,a,G.atk]});
console.log('refino com sorte',r);
const f=await p.evaluate(()=>{const it=eqOf(CLS).weapon;it.ref=8;Math.random=()=>.99;refine(it);return it.ref});console.log('falha no +8 ->',f);
await p.evaluate(()=>{const it=eqOf(CLS).weapon;socketGem(it,'rubi');craftGem('topazio');socketGem(it,'topazio')});await p.waitForTimeout(200);
await p.screenshot({path:S+`forja${mob}b.png`});
const before=await p.evaluate(()=>JSON.stringify([eqOf(CLS).weapon.ref,eqOf(CLS).weapon.gems,MAT]));
await p.evaluate(()=>{closeInv();save()});await p.reload();await p.waitForFunction(()=>ready,null,{timeout:90000});
const after=await p.evaluate(()=>JSON.stringify([eqOf(CLS).weapon.ref,eqOf(CLS).weapon.gems,MAT]));console.log('salvo',before===after,after,'moedas',await p.evaluate(()=>hero.coins));
await p.evaluate(()=>openInv('itm'));await p.waitForTimeout(200);await p.screenshot({path:S+`forja${mob}c.png`});await ctx.close()}
console.log('erros',errs);await b.close()})();
