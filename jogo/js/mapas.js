'use strict';
/* Mapas feitos no Editor de mapas (editor-mapas/).
   Cada mapa é uma pasta em jogo/mapas/<id>/ com o pacote que o editor exporta:
   mapa.json (objetos, luzes, ambiente, alturas, celulas), terreno.png (chão pronto) e objetos/<peça>.png.
   Um mapa do editor entra no jogo como uma entrada de MAPS (portals.js) com o campo ed:'mapas/<id>/'.
   Quando um mapa desses está ativo, EM guarda tudo dele; DUN (masmorra) continua por cima de tudo. */
let EM=null;const EMC={};
const EMT=16;
const emHex=(h,a)=>{const n=parseInt(h.slice(1),16);return a===undefined?`${n>>16},${n>>8&255},${n&255}`:`rgba(${n>>16},${n>>8&255},${n&255},${a})`};
const emImg=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('Não achei '+src));i.src=src});
function emFlip(img){const c=mk(img.width,img.height),x=c.getContext('2d');x.translate(img.width,0);x.scale(-1,1);x.drawImage(img,0,0);return c}

async function emLoad(dir){
 if(EMC[dir])return EMC[dir];
 const J=await (await fetch(dir+'mapa.json')).json(),T_=J.bloco||EMT;
 const imgs={},flips={};await Promise.all(J.pecas.map(async p=>{if(p.arquivo)imgs[p.id]=await emImg(dir+p.arquivo)}));
 const ground=await emImg(dir+'terreno.png'),pw=J.largura*T_,ph=J.altura*T_;
 const P={};for(const p of J.pecas)P[p.id]=p;
 const objs=[],flat=[],lights=[];
 for(const o of J.objetos){const p=P[o.peca],im=imgs[o.peca];if(!p||!im)continue;const k=o.escala||1,dw=Math.round(p.largura*k),dh=Math.round(p.altura*k);
  let img=im;if(o.espelhar)img=flips[o.peca]||(flips[o.peca]=emFlip(im));
  const e={k:'ed',id:p.id,cat:p.categoria,x:o.x,y:o.y,img,dw,dh,tall:dh>44&&!p.no_chao,
   col:p.colisao&&o.bloqueia&&!p.no_chao?{x:o.x-p.colisao.largura*k/2,y:o.y-p.colisao.altura*k,w:p.colisao.largura*k,h:p.colisao.altura*k}:null,
   ponte:p.ponte?{x0:o.x-dw/2+dw*.04,x1:o.x-dw/2+dw*.96,y0:o.y-dh+dh*.22,y1:o.y-dh+dh*.92}:null};
  (p.no_chao?flat:objs).push(e);
  if(o.luz)lights.push({x:o.luz.x,y:o.luz.y,c:o.luz.cor,r:o.luz.alcance,i:o.luz.forca,f:o.luz.tremula,ph:lights.length*1.7})}
 for(const l of J.luzes||[])lights.push({x:l.x,y:l.y,c:l.cor,r:l.alcance,i:l.forca,f:l.tremula,ph:lights.length*1.7});
 // chão com as sombras dos objetos já pintadas (como no editor)
 const g=mk(pw,ph),gx=g.getContext('2d');gx.imageSmoothingEnabled=false;gx.drawImage(ground,0,0);gx.fillStyle='rgba(10,6,20,.26)';
 for(const o of objs){if(o.cat==='Construções'||o.ponte)continue;const w=Math.min(20*(o.dw/(P[o.id].largura||1)),o.dw*.36+2);gx.beginPath();gx.ellipse(o.x,o.y-1.5,w,Math.max(2.5,w*.34),0,0,7);gx.fill()}
 // grade de colisão: -1 bloqueado, 0..3 altura, 100+10·baixo+cima = escada
 const cw=J.largura,ch=J.altura,cells=new Int16Array(cw*ch);
 if(J.celulas)for(let y=0;y<ch;y++)for(let x=0;x<cw;x++)cells[y*cw+x]=J.celulas[y][x];
 const amb=J.ambiente||{cor:'#ffffff',escuridao:0};
 return EMC[dir]={dir,J,T:T_,pw,ph,ground:g,objs,flat,lights,cells,cw,ch,amb,bridges:objs.filter(o=>o.ponte).map(o=>o.ponte),inicio:J.inicio};
}

/* ---------- colisão (igual ao modo "Testar" do editor) ---------- */
const emLv=c=>c<0?null:c>=100?[Math.floor((c-100)/10),(c-100)%10]:[c];
function emCellLv(cx,cy){if(cx<0||cy<0||cx>=EM.cw||cy>=EM.ch)return null;return emLv(EM.cells[cy*EM.cw+cx])}
function emLevels(x,y){return emCellLv(Math.floor(x/EM.T),Math.floor((y-.5)/EM.T))||[0]}
function emOnBridge(x0,y0,x1,y1){for(const b of EM.bridges)if(x0>=b.x0&&x1<=b.x1&&y0>=b.y0&&y1<=b.y1)return true;return false}
function emSolid(x0,y0,x1,y1,lv){const E=EM,T_=E.T;
 if(x0<0||y0<0||x1>E.pw||y1>E.ph)return true;
 if(!emOnBridge(x0,y0,x1,y1))for(let y=Math.floor(y0/T_);y<=Math.floor((y1-.01)/T_);y++)for(let x=Math.floor(x0/T_);x<=Math.floor((x1-.01)/T_);x++){
  const L=emCellLv(x,y);if(!L)return true;if(lv&&!L.some(v=>lv.includes(v)))return true}
 for(const o of E.objs){const c=o.col;if(c&&x1>c.x&&x0<c.x+c.w&&y1>c.y&&y0<c.y+c.h)return true}
 return false}
/* move uma entidade: caixa de 10×4 px no pé (slimes um pouco maiores) */
function emMove(e,dx,dy,sl){const hw=sl?6:5,hh=sl?5:4,lv=emLevels(e.x,e.y);
 const ok=(nx,ny)=>!emSolid(nx-hw,ny-hh,nx+hw,ny,lv)&&(!sl||!emSlimeBlock(nx,ny));
 const tryM=(nx,ny)=>{if(!ok(nx,ny))return false;e.x=nx;e.y=ny;e.z=0;return true};
 if(!tryM(e.x+dx,e.y+dy))if(!tryM(e.x+dx,e.y))tryM(e.x,e.y+dy)}
/* slimes não sobem nem descem escada */
function emSlimeBlock(x,y){const L=emCellLv(Math.floor(x/EM.T),Math.floor((y-.5)/EM.T));return !L||L.length>1}
function emSolidPt(x,y,r){return emSolid(x-r,y-r*.6,x+r,y+r*.2,null)}
/* um ponto livre perto de (x,y), para nascer monstro, herói ou loot */
function emFree(x,y,lv){for(let r=0;r<200;r+=6)for(let a=0;a<TAU;a+=r?6/r:7){const px_=x+Math.cos(a)*r,py=y+Math.sin(a)*r*.7;if(!emSolid(px_-6,py-5,px_+6,py,lv||null))return[px_,py]}return[x,y]}

/* ---------- desenho ---------- */
function emGround(ox,oy){const E=EM;lx.drawImage(E.ground,Math.round(ox),Math.round(oy))}
function emObjs(L,vis){for(const o of EM.objs)if(vis(o.x,o.y-o.dh*.5))L.push([o.y,12,o])}
function emDrawObj(o,ox,oy){
 // objeto alto na frente do herói fica meio transparente para o herói aparecer
 const hx=hero.x,hy=hero.y,behind=o.tall&&hy<o.y-2&&hy>o.y-o.dh+10&&Math.abs(hx-o.x)<o.dw*.36;
 if(behind)lx.globalAlpha=.55;lx.drawImage(o.img,Math.round(o.x+ox-o.dw/2),Math.round(o.y+oy-o.dh),o.dw,o.dh);lx.globalAlpha=1}
const emLC=mk(8,8),emLX=emLC.getContext('2d');
function emFlick(L){if(!L.f)return 1;const t=T*1000,p=L.ph;return 1+.05*Math.sin(t*.011+p)+.035*Math.sin(t*.027+p*2.3)+.02*Math.sin(t*.061+p)}
/* luz do mapa: ambiente misturado ao branco pela escuridão, luzes somadas, multiplica a cena; brilho por cima */
function emLight(ox,oy){const E=EM,k=E.amb.escuridao||0;if(k<=.01)return;
 if(emLC.width!==VW||emLC.height!==VH){emLC.width=VW;emLC.height=VH}
 const n=parseInt(E.amb.cor.slice(1),16),ar=255+((n>>16)-255)*k,ag=255+((n>>8&255)-255)*k,ab=255+((n&255)-255)*k,X=emLX;
 X.globalCompositeOperation='source-over';X.fillStyle=`rgb(${ar|0},${ag|0},${ab|0})`;X.fillRect(0,0,VW,VH);X.globalCompositeOperation='lighter';
 for(const L of E.lights){const fk=emFlick(L),r=L.r*fk,x=L.x+ox,y=L.y+oy;if(x<-r||y<-r||x>VW+r||y>VH+r)continue;const i=L.i*fk,gr=X.createRadialGradient(x,y,0,x,y,r);
  gr.addColorStop(0,emHex(L.c,Math.min(1,i)));gr.addColorStop(.35,emHex(L.c,Math.min(1,i*.6)));gr.addColorStop(.7,emHex(L.c,i*.2));gr.addColorStop(1,emHex(L.c,0));X.fillStyle=gr;X.fillRect(x-r,y-r,2*r,2*r)}
 lx.globalCompositeOperation='multiply';lx.drawImage(emLC,0,0);lx.globalCompositeOperation='screen';
 for(const L of E.lights){const fk=emFlick(L),r=L.r*.32*fk,x=L.x+ox,y=L.y+oy;if(x<-r||y<-r||x>VW+r||y>VH+r)continue;const gr=lx.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,emHex(L.c,.32*k*L.i));gr.addColorStop(1,emHex(L.c,0));lx.fillStyle=gr;lx.fillRect(x-r,y-r,2*r,2*r)}
 lx.globalCompositeOperation='source-over'}
/* à noite, as luzes do mapa também abrem buracos no escuro */
function emNightLights(out){if(!EM)return;for(const L of EM.lights)out.push([L.x,L.y,L.r*.8,emHex(L.c),.85])}

/* ---------- trocar de mapa ---------- */
const MAP_K='rz_mapa';
function mapW(){return EM?EM.pw:MW}
function mapH(){return EM?EM.ph:MH}
/* coloca o mundo no mapa atual (herói, monstros, fenda, quadro da Associação, bichinhos) */
function emApply(){const D=MAPS[MAP],E=EM;
 Object.assign(RIFT,D.rift);Object.assign(BOARD,D.board||{x:438,y:250});
 if(E){const i0=D.inicio||E.inicio,s=Array.isArray(i0)?i0:i0&&isFinite(i0.x)?[i0.x,i0.y]:[E.pw/2,E.ph/2];[hero.x,hero.y]=emFree(s[0],s[1]);hero.z=0;
  SPAWNS.length=0;for(const sp of D.spawns||[])SPAWNS.push(emFree(sp[0],sp[1],emLevels(sp[0],sp[1])));
  if(D.dummy)Object.assign(dummy,{x:D.dummy[0],y:D.dummy[1]});else Object.assign(dummy,{x:-9999,y:-9999})}
 else{Object.assign(hero,{x:400,y:478,z:0});SPAWNS.length=0;SPAWNS.push(...SPAWNS0);Object.assign(dummy,{x:318,y:332})}
 hero.go=null;hero.tgt=null;camX=hero.x-VW/2;camY=hero.y-VH/2;
 bflies.length=0;flies.length=0;const w=mapW(),h=mapH();
 if(!E||D.bichos!==false){for(let i=0;i<7;i++)bflies.push({x:rnd(60,w-60),y:rnd(E?60:260,h-60),h:rnd(10,20),tx:0,ty:0,t:0,ph:rnd(0,9),c:i%3,vx:0,vy:0});
  for(let i=0;i<(E?24:34);i++)flies.push({x:rnd(20,w-20),y:rnd(30,h-10),ph:rnd(0,9),h:rnd(4,16)})}
 riftSync()}
const SPAWNS0=[];
/* escolhe o mapa ao abrir o jogo: ?mapa=<id> na URL, senão o último salvo, senão o padrão */
async function mapBoot(){SPAWNS0.push(...SPAWNS);let id=null;
 try{id=new URLSearchParams(location.search).get('mapa')}catch(e){}
 if(!id||!MAPS[id]){try{id=localStorage.getItem(MAP_K)}catch(e){}}
 if(!id||!MAPS[id])id=MAP;
 MAP=id;EM=MAPS[id].ed?await emLoad(MAPS[id].ed):null}
/* viagem entre mapas (com escurecer da tela) */
async function goMap(id){if(!MAPS[id]||DUN||FADE)return false;const D=MAPS[id];let E=null;
 try{E=D.ed?await emLoad(D.ed):null}catch(e){console.error(e);toast('Não consegui abrir o mapa',D.n,'#ff8a8a');return false}
 if(PORTAL&&!DUN)PORTAL=null;
 fadeTo(()=>{MAP=id;EM=E;slimes=[];LOOT=[];coins=[];SHOTS=[];P=[];FX=[];emApply();slimes=SPAWNS.map((_,i)=>newSlime(i));try{localStorage.setItem(MAP_K,id)}catch(e){}
  toast(D.n,D.rift?.n||'',D.cor||'#f3d68a');save()});return true}
/* botão nas Opções para viajar entre os mapas (provisório, até existirem saídas/portões nos mapas) */
function mapButton(){const n=$('#bNight');if(!n||$('#bMapa'))return;const b=document.createElement('button');b.id='bMapa';b.className=n.className;n.after(b);
 const next=()=>{const K=Object.keys(MAPS);return K[(K.indexOf(MAP)+1)%K.length]},lab=()=>{b.textContent='Ir para: '+MAPS[next()].n};lab();
 b.onclick=async e=>{e.currentTarget.blur();if(DUN){toast('Saia da masmorra primeiro','','#c8d0cc');return}if(await goMap(next()))setTimeout(lab,400)}}
