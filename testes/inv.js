const {chromium,devices}=require('playwright');const S='./capturas/';
(async()=>{const b=await chromium.launch();const errs=[];const p=await b.newPage({viewport:{width:1366,height:820}});
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForFunction(()=>ready,null,{timeout:90000});await p.evaluate(()=>localStorage.clear());
await p.reload();await p.waitForFunction(()=>ready,null,{timeout:90000});await p.waitForTimeout(400);
await p.evaluate(()=>{HUNT.rp=320;for(const s of Object.keys(ITYPE))BAG.push(rollItem(2,(Math.random()*5)|0,s));BAG.push(rollRelic(3,2))});
await p.keyboard.press('KeyI');await p.waitForTimeout(400);await p.screenshot({path:S+'iv1.png'});
await p.click('[data-pos="head"]');await p.waitForTimeout(150);await p.click('.ivs [data-bag]');await p.waitForTimeout(150);await p.screenshot({path:S+'iv2.png'});
const b4=await p.evaluate(()=>hero.mhp);await p.click('#iEq');await p.waitForTimeout(150);
console.log('mhp',b4,'->',await p.evaluate(()=>hero.mhp),'eq',await p.evaluate(()=>Object.keys(eqOf(CLS)).filter(k=>eqOf(CLS)[k])));
// relíquia
await p.click('[data-pos="relic0"]');await p.waitForTimeout(150);const rb=await p.$('.ivs [data-bag]');if(rb){await rb.dblclick();}await p.waitForTimeout(150);
console.log('relic',await p.evaluate(()=>!!eqOf(CLS).relic0),await p.evaluate(()=>JSON.stringify(G)));
await p.click('#rotR');await p.waitForTimeout(200);await p.screenshot({path:S+'iv3.png'});
await p.click('#invTabs [data-tab="cos"]');await p.waitForTimeout(300);await p.screenshot({path:S+'iv4.png'});
await p.click('[data-cos="chest"]');await p.waitForTimeout(150);const pc=await p.evaluate(()=>CUR.pecas.chest);
await p.click('.skg [data-skin]:nth-child(5)');await p.waitForTimeout(200);await p.click('.tones [data-tone="6"]');await p.waitForTimeout(250);
console.log('skin',pc,'->',await p.evaluate(()=>[CUR.pecas.chest,CUR.cores.chest]));await p.screenshot({path:S+'iv5.png'});
await p.click('#ivSets');await p.waitForTimeout(150);await p.click('#ivSave');await p.waitForTimeout(150);await p.screenshot({path:S+'iv6.png'});
// muda tudo e volta pelo conjunto
await p.evaluate(()=>{unequip('head');CUR.pecas.chest='pl_peito_espadachim'in LIB_P?'pl_peito_espadachim':Object.keys(LIB_P).find(k=>LIB_P[k].camada==='chest');delete CUR.cores.chest;rebuild();renderInv()});
await p.click('[data-use="0"]');await p.waitForTimeout(200);
console.log('set',await p.evaluate(()=>({head:!!eqOf(CLS).head,chest:CUR.pecas.chest,tone:CUR.cores.chest})));
await p.click('#invTabs [data-tab="itm"]');await p.waitForTimeout(300);await p.screenshot({path:S+'iv7.png'});
await p.keyboard.press('Escape');await p.waitForTimeout(200);
// salvar e recarregar
await p.evaluate(()=>save());await p.reload();await p.waitForFunction(()=>ready,null,{timeout:90000});await p.waitForTimeout(300);
console.log('reload',await p.evaluate(()=>({bag:BAG.length,eq:Object.keys(eqOf(CLS)).filter(k=>eqOf(CLS)[k]),sets:setsOf(CLS).length,chest:CUR.pecas.chest,best:JSON.stringify(HUNT)})));
// celular
const m=await b.newContext({...devices['iPhone 13']});const q=await m.newPage();q.on('pageerror',e=>errs.push('m:'+e.message));
await q.goto('http://127.0.0.1:8765/index.html');await q.waitForFunction(()=>ready,null,{timeout:90000});await q.waitForTimeout(300);
await q.evaluate(()=>{for(const s of Object.keys(ITYPE))BAG.push(rollItem(1,1,s));openInv()});await q.waitForTimeout(400);await q.screenshot({path:S+'ivm1.png'});
await q.evaluate(()=>{INVTAB='cos';renderInv()});await q.waitForTimeout(300);await q.screenshot({path:S+'ivm2.png',fullPage:false});
await q.evaluate(()=>{closeInv();openPortal(0);hero.x=PORTAL.x;hero.y=PORTAL.y+3});await q.waitForFunction(()=>!!DUN,null,{timeout:8000});await q.waitForTimeout(900);await q.screenshot({path:S+'ivm3.png'});
await b.close();console.log('erros',errs)})();
