const {chromium}=require('playwright');const S='./capturas/';
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];const p=await b.newPage({viewport:{width:1366,height:820}});
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForFunction(()=>ready,null,{timeout:90000});
await p.mouse.click(683,700);await p.waitForTimeout(200);
console.log('audio',await p.evaluate(()=>AU.ctx&&AU.ctx.state));
await p.evaluate(()=>{for(const k of ['coin','hit','crit','kill','hurt','cast','pot','pick','door','boom','lvl','chest','boss','mini','win','rift','drop0','drop1','drop2','drop3','drop4'])snd(k);$('#bMin').click();HUNT.rp=3000;hero.hp=hero.mhp=99999});
await p.evaluate(()=>openPortal(3));console.log('portal',await p.evaluate(()=>!!PORTAL));await p.waitForTimeout(1000);await p.evaluate(()=>{hero.inv=3;hero.st='move';hero.x=PORTAL.x;hero.y=PORTAL.y+3});await p.waitForFunction(()=>!!DUN,null,{timeout:8000});await p.waitForTimeout(900);
console.log('minis',await p.evaluate(()=>DUN.rooms.filter(r=>r.mini).map(r=>r.i+':'+r.mini.nm+':'+r.mini.c+':'+r.mini.mhp)),await p.evaluate(()=>DUN.rooms.length));
// vai para a sala do mini
const mi=await p.evaluate(()=>DUN.rooms.find(r=>r.mini).i);
await p.evaluate(i=>{for(const r of DUN.rooms)if(r.i<i&&r.i>0){r.on=1;r.clear=1;for(const m of r.mobs){m.dead=1}DUN.doors[r.i].open=1;DUN.doors[r.i-1].open=1}const r=DUN.rooms[i];hero.x=(r.x+3)*TS;hero.y=(r.y+r.h/2)*TS},mi);
await p.waitForTimeout(500);console.log('alert',await p.evaluate(()=>$('#alert').className+' | '+$('#alert').textContent));
await p.screenshot({path:S+'st1.png'});await p.waitForTimeout(2500);
await p.screenshot({path:S+'st1b.png'});
console.log('miniAI',await p.evaluate(()=>{const m=DUN.rooms.find(r=>r.mini).mini;return{tele:TELE.length,bt:m.bt,st:m.st}}));
await p.evaluate(()=>{const m=DUN.rooms.find(r=>r.mini).mini;m.hp=1;damage(m,5,1,0,0)});await p.waitForTimeout(400);
console.log('alert2',await p.evaluate(()=>$('#alert').className+' | '+$('#alert').textContent));
// sala do chefe
await p.evaluate(()=>{const L=DUN.rooms.length-1;for(const r of DUN.rooms)if(r.i>0&&r.i<L){r.on=1;r.clear=1;for(const m of r.mobs)m.dead=1}for(const d of DUN.doors)d.open=1;const r=DUN.rooms[L];hero.x=(r.x+3)*TS;hero.y=(r.y+r.h/2)*TS});
await p.waitForTimeout(600);console.log('dbg',await p.evaluate(()=>{const L=DUN.rooms.length-1,r=DUN.rooms[L];const ra=roomAt(hero.x,hero.y,20);return{hx:hero.x,hy:hero.y,r:[r.x,r.y,r.w,r.h,r.cy],ra:ra&&ra.i,on:r.on,st:hero.st,cur:DUN.cur,torchNaN:DUN.torch.some(t=>!isFinite(t.x+t.y))}}));console.log('alert3',await p.evaluate(()=>$('#alert').className+' | '+$('#alert').textContent));await p.screenshot({path:S+'st2.png'});
await p.evaluate(()=>{DUN.boss.hp=1;damage(DUN.boss,5,1,0,0)});await p.waitForTimeout(1500);
console.log('alert4',await p.evaluate(()=>$('#alert').className+' | '+$('#alert').textContent));
await p.evaluate(()=>{hero.x=DUN.chest.x;hero.y=DUN.chest.y+4});await p.waitForTimeout(1500);await p.screenshot({path:S+'st3.png'});
// final: completa todas as camadas
await p.evaluate(()=>{closeResult();for(let i=0;i<7;i++)HUNT.best[i]=1;leaveDungeon(true)});await p.waitForTimeout(1600);
await p.evaluate(()=>openAssoc());await p.waitForTimeout(300);await p.screenshot({path:S+'st4.png'});
await p.click('#asFin');await p.waitForTimeout(500);console.log('rift',await p.evaluate(()=>RIFT.st+' '+HUNT.maps.lago+' '+$('#pstat').textContent));
await p.evaluate(()=>{hero.x=RIFT.x-90;hero.y=RIFT.y+20});await p.waitForTimeout(800);await p.screenshot({path:S+'st5.png'});
await p.evaluate(()=>{hero.x=RIFT.x;hero.y=RIFT.y+2});await p.waitForTimeout(1300);await p.screenshot({path:S+'st6.png'});
await p.waitForTimeout(3500);await p.screenshot({path:S+'st7.png'});
console.log('fim',await p.evaluate(()=>({st:RIFT.st,m:HUNT.maps,dg:!$('#dgV').hidden,t:$('#dgTitle').textContent})));
await p.evaluate(()=>{closeResult();save()});await p.reload();await p.waitForFunction(()=>ready,null,{timeout:90000});
console.log('reload',await p.evaluate(()=>RIFT.st+' '+JSON.stringify(HUNT.maps)));
await p.evaluate(()=>{$('#bMin').click();openAssoc()});await p.waitForTimeout(300);await p.screenshot({path:S+'st8.png'});
await b.close();console.log('erros',errs)})();
