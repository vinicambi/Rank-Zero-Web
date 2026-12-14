const {chromium,devices}=require('playwright');const S='./capturas/';
(async()=>{const b=await chromium.launch();const errs=[];
const m=await b.newContext({...devices['iPhone 13']});const q=await m.newPage();q.on('pageerror',e=>errs.push(e.message));q.on('console',x=>{if(x.type()==='error')errs.push(x.text())});
await q.goto('http://127.0.0.1:8765/index.html');await q.waitForFunction(()=>ready,null,{timeout:90000});await q.evaluate(()=>localStorage.clear());await q.reload();await q.waitForFunction(()=>ready,null,{timeout:90000});await q.waitForTimeout(500);
await q.evaluate(()=>{const s=slimes.find(s=>!s.dead);hero.x=s.x-30;hero.y=s.y;s.hp=s.mhp*.5});await q.waitForTimeout(600);await q.screenshot({path:S+'m1.png'});
await q.evaluate(()=>{hero.x=RIFT.x-20;hero.y=RIFT.y+30});await q.waitForTimeout(800);await q.screenshot({path:S+'m2.png'});
console.log(await q.evaluate(()=>{openPortal(0);Object.assign(hero,{st:'move',inv:3,x:PORTAL.x,y:PORTAL.y+3});return [PORTAL.st,PAUSED,hero.st,anyModal()]}));await q.waitForTimeout(1500);console.log(await q.evaluate(()=>[PORTAL.st,PORTAL.t,hero.x,hero.y,hero.st,!!DUN]));await q.waitForFunction(()=>!!DUN,null,{timeout:8000});await q.waitForTimeout(800);
const pc=await q.evaluate(()=>{const a=DUN.rooms[0];return{x:(a.x+a.w-1)*TS,y:(a.cy+.5)*TS}});await q.evaluate(g=>{hero.go=g},pc);await q.waitForTimeout(2000);
const pt=await q.evaluate(()=>{const r=DUN.rooms[1];return{x:(r.x+2.5)*TS,y:(DUN.rooms[0].cy+.5)*TS}});await q.evaluate(g=>{hero.go=g},pt);await q.waitForTimeout(1500);
await q.evaluate(()=>{const n=nearest();if(n)pickTarget(n)});await q.waitForTimeout(700);await q.screenshot({path:S+'m3.png'});
// combo repete
await q.evaluate(()=>{window.__n=[];const o=castSkill;castSkill=function(i,t){__n.push(i);return o.apply(this,arguments)}});const cd=[];for(let k=0;k<14;k++){await q.evaluate(()=>{if(!targetable(hero.tgt)){const n=nearest();if(n)pickTarget(n)};hero.hp=hero.mhp;PROG.mp=PROG.mmp});await q.waitForTimeout(700);}
console.log('skills usadas em ~10s',await q.evaluate(()=>__n.join(',')),'combo',await q.evaluate(()=>acfg().combo.join(',')));
await q.evaluate(()=>{const b=DUN.boss;hero.x=b.x-60;hero.y=b.y;DUN.rooms.forEach(r=>{if(r.kind==='fight'){r.clear=1;r.on=1}});DUN.doors.forEach(d=>d.open=1)});await q.waitForTimeout(3000);await q.screenshot({path:S+'m4.png'});
await q.evaluate(()=>{for(const r of DUN.rooms)for(const m of r.mobs)if(!m.dead){m.hp=1;damage(m,5,1,0,0)}});await q.waitForTimeout(1500);await q.evaluate(()=>{hero.x=DUN.chest.x;hero.y=DUN.chest.y+8});await q.waitForTimeout(1500);await q.screenshot({path:S+'m5.png'});
await q.click('#dgOk');await q.evaluate(()=>{hero.x=DUN.exitP.x;hero.y=DUN.exitP.y});await q.waitForTimeout(1500);await q.keyboard.press('KeyB').catch(()=>{});await q.evaluate(()=>openAssoc());await q.waitForTimeout(400);await q.screenshot({path:S+'m6.png'});
await b.close();console.log('erros',errs)})();
