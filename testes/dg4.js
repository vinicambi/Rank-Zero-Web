const {chromium}=require('playwright');const S='./capturas/';
(async()=>{const b=await chromium.launch();const errs=[];const p=await b.newPage({viewport:{width:1366,height:820}});
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForFunction(()=>ready,null,{timeout:90000});
// save antigo: itens visuais com peça e anel equipado na chave 'ring'
await p.evaluate(()=>{localStorage.setItem('rz_vitrine_v1',JSON.stringify({cls:'espadachim',lvl:4,xp:0,q:5,qv:0,coins:200,hunt:{rp:350,closed:3},gear:{bag:[{id:'a1',slot:'back',r:2,lv:1,st:{def:3},peca:'pl_capa',tone:2},{id:'a2',slot:'legs',r:1,lv:0,st:{hp:9},peca:'x'}],eq:{espadachim:{ring:{id:'a3',slot:'ring',r:3,lv:1,st:{crit:3,atk:4}},chest:{id:'a4',slot:'chest',r:0,lv:0,st:{def:2},peca:'pl_gibao'}}}}}))});
await p.reload();await p.waitForFunction(()=>ready,null,{timeout:90000});await p.waitForTimeout(400);
console.log('migr',await p.evaluate(()=>({bag:BAG.map(i=>i.slot+':'+i.nome),eq:Object.entries(eqOf('espadachim')).filter(e=>e[1]).map(e=>e[0]+':'+e[1].nome),G:JSON.stringify(G),rank:rankIdx()})));
await p.evaluate(()=>{$('#bMin').click();HUNT.best={0:1,1:0}});await p.keyboard.press('KeyB');await p.waitForTimeout(300);await p.screenshot({path:S+'as1.png'});
await p.click('[data-open="2"]');await p.waitForTimeout(300);
await p.evaluate(()=>{hero.x=PORTAL.x;hero.y=PORTAL.y+3});await p.waitForFunction(()=>!!DUN,null,{timeout:8000});await p.waitForTimeout(900);
console.log('tema',await p.evaluate(()=>TIER_THEME[DUN.tier]+' '+DUN.aff));
// luta de verdade: entra na sala 1 e deixa o combo atacar
const pc=await p.evaluate(()=>{const a=DUN.rooms[0];return{x:(a.x+a.w-1)*TS,y:(a.cy+.5)*TS}});await p.evaluate(g=>{hero.go=g},pc);await p.waitForTimeout(2200);
const pt=await p.evaluate(()=>{const r=DUN.rooms[1];return{x:(r.x+2.5)*TS,y:(DUN.rooms[0].cy+.5)*TS}});await p.evaluate(g=>{hero.go=g},pt);await p.waitForTimeout(1600);
await p.evaluate(()=>{hero.hp=hero.mhp=5000});
for(let k=0;k<20;k++){await p.evaluate(()=>{if(!targetable(hero.tgt)){const n=nearest();if(n)pickTarget(n)}});await p.waitForTimeout(700);if(k===3)await p.screenshot({path:S+'dg9.png'})}
console.log('luta',await p.evaluate(()=>({clear:DUN.rooms[1].clear,left:DUN.rooms[1].mobs.filter(m=>!m.dead).length,hp:hero.hp,door:DUN.doors[1].open,t:DUN.t|0})));
await p.screenshot({path:S+'dg10.png'});
await b.close();console.log('erros',errs)})();
