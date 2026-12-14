// Teste dos mapas do editor: abre ?mapa=deserto, confere colisão, escada, objetos e troca de mapa.
const {chromium}=require('playwright');const S='./capturas/';
(async()=>{const b=await chromium.launch();const errs=[];const p=await b.newPage({viewport:{width:1366,height:820}});
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('http://127.0.0.1:8765/index.html?mapa=deserto');await p.waitForFunction(()=>ready,null,{timeout:90000});await p.waitForTimeout(800);
console.log('mapa',await p.evaluate(()=>[MAP,!!EM,EM&&EM.pw,EM&&EM.ph,hero.x|0,hero.y|0,slimes.length,EM.objs.length,EM.lights.length]));
await p.evaluate(()=>{for(const s of slimes)s.dead=1;hero.hp=hero.mhp=99999});
await p.screenshot({path:S+'mapa1.png'});
// anda para o norte até o paredão: tem de parar antes
const walk=async(dx,dy,ms)=>{await p.evaluate(([dx,dy])=>{hero.go=null},[dx,dy]);const k=dy<0?'KeyW':dy>0?'KeyS':dx<0?'KeyA':'KeyD';await p.keyboard.down(k);await p.waitForTimeout(ms);await p.keyboard.up(k);await p.waitForTimeout(100);return p.evaluate(()=>[hero.x|0,hero.y|0,emLevels(hero.x,hero.y)])};
await p.evaluate(()=>{hero.x=200;hero.y=200});console.log('norte (deve parar no paredão)',await walk(0,-1,2500));
// pela escada (coluna x≈352-384, y≈128-160) sobe para o nível de cima
await p.evaluate(()=>{hero.x=368;hero.y=180});console.log('escada (deve subir)',await walk(0,-1,2500));
await p.screenshot({path:S+'mapa2.png'});
console.log('colisão com palmeira/cacto',await p.evaluate(()=>EM.objs.filter(o=>o.col).length));
// troca de mapa
await p.evaluate(()=>goMap('lago'));await p.waitForTimeout(1500);console.log('voltou',await p.evaluate(()=>[MAP,!!EM,hero.x|0,hero.y|0,slimes.length]));
await p.screenshot({path:S+'mapa3.png'});
await p.evaluate(()=>goMap('deserto'));await p.waitForTimeout(1500);await p.evaluate(()=>{nightTo=1});await p.waitForTimeout(2500);await p.screenshot({path:S+'mapa4.png'});
console.log('erros',errs);await b.close()})();
