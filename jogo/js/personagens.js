/* Rank Zero — personagens: esqueleto do herói, monstros, moradores e retratos. */
'use strict';
const PAL_IMP={wing:'#4a2290',limb:'#8a4be0',tip:'#ff7ad9',hi:'#c49bff',body:'#6a2fd0',belly:'#f0b8ff',horn:'#ff9b3d',eye:'#fff27a'};
const PAL_BRUTE={dark:'#9e1f3d',mid:'#b8294a',hi:'#ff6b7d',belly:'#ffc2a0',horn:'#3a1b2e',eye:'#fff27a',arm:'#e0405a'};
const PALS={
  sombra:{wing:'#141a3a',limb:'#2e3a7a',tip:'#ff4d6d',hi:'#6a7ae0',body:'#232a6a',belly:'#9aa6f0',horn:'#d8deff',eye:'#ff4d6d'},
  carcereiro:{dark:'#2a2440',mid:'#3d3560',hi:'#6a5fa0',belly:'#b8a8e8',horn:'#ff7ad9',eye:'#7fe9ff',arm:'#4a4078'},
  guardiao:{dark:'#1a1030',mid:'#2e1a50',hi:'#7a40b8',belly:'#ff5cf0',horn:'#0d0818',eye:'#ff4d6d',arm:'#3a2066'}
};
const WEAP={blade:'#e9f7ff',edge:'#8fdcff',glow:'rgba(127,233,255,.35)'};
function setWeapon(n){if(n===1){WEAP.blade='#fff6d6';WEAP.edge='#ffc83d';WEAP.glow='rgba(255,200,61,.45)'}else{WEAP.blade='#e9f7ff';WEAP.edge='#8fdcff';WEAP.glow='rgba(127,233,255,.35)'}}

/* ---------- animação por esqueleto ---------- */
const BASE={lean:.04,head:0,hipY:0,lift:0,uaF:.3,faF:1,sw:.9,uaB:-.25,faB:.7,thF:.12,shF:-.12,thB:-.12,shB:-.15};
const CLIPS={
  slash:{dur:.36,hitAt:.13,keys:[
    [0,{uaF:3.5,faF:.4,sw:.3,lean:-.15,thF:.25,shF:-.25,uaB:.4}],
    [.08,{uaF:3.6,faF:.5,sw:.3,lean:-.18,thF:.25,shF:-.25,uaB:.5}],
    [.14,{uaF:.7,faF:.1,sw:.6,lean:.32,thF:.65,shF:-.55,thB:-.55,uaB:-.9},1],
    [.36,{uaF:-.1,faF:.45,sw:.6,lean:.15,thF:.4,shF:-.35,thB:-.35,uaB:-.5}]]},
  slash2:{dur:.36,hitAt:.13,keys:[
    [0,{uaF:-.9,faF:.5,sw:.4,lean:.2,thF:.4,shF:-.5,uaB:.6,hipY:3}],
    [.08,{uaF:-1,faF:.6,sw:.4,lean:.24,thF:.45,shF:-.6,uaB:.6,hipY:4}],
    [.14,{uaF:2.7,faF:.1,sw:.5,lean:-.12,thF:.3,shF:-.1,thB:-.4,uaB:-.8,hipY:-2},1],
    [.36,{uaF:2.2,faF:.4,sw:.7,lean:-.05,thF:.2,shF:-.15,uaB:-.4}]]},
  spin:{dur:.5,hitAt:.14,keys:[
    [0,{uaF:-1.2,faF:.3,sw:.2,lean:-.2,hipY:5,thF:.6,shF:-1,thB:-.3,shB:-.6}],
    [.1,{uaF:1.6,faF:0,sw:0,lean:.1,hipY:-4,uaB:-1.5,faB:0,thF:.3,shF:-.2,thB:-.3},1],
    [.38,{uaF:1.6,faF:0,sw:0,lean:.1,hipY:-4,uaB:-1.5,faB:0,thF:.3,shF:-.2,thB:-.3}],
    [.5,{uaF:.6,faF:.6,sw:.8}]]},
  thrust:{dur:.55,hitAt:.21,keys:[
    [0,{uaF:-1,faF:1.5,sw:.6,lean:-.22,thF:.35,shF:-.3,thB:-.2,uaB:.5}],
    [.16,{uaF:-1.1,faF:1.6,sw:.6,lean:-.25,thF:.4,shF:-.35,thB:-.2,uaB:.6}],
    [.21,{uaF:1.55,faF:0,sw:0,lean:.38,thF:.95,shF:-.75,thB:-.85,shB:-.2,uaB:-1.3,faB:.2,hipY:4},1],
    [.55,{uaF:1.5,faF:.05,sw:0,lean:.3,thF:.85,shF:-.7,thB:-.75,uaB:-1.2,hipY:3}]]},
  cast:{dur:1.05,hitAt:.72,keys:[
    [0,{hipY:9,thF:.8,shF:-1.5,thB:.5,shB:-1.3,lean:.25,uaF:-.6,faF:1,uaB:-.8}],
    [.18,{lift:-46,hipY:0,uaF:3.1,faF:0,sw:0,uaB:2.9,faB:0,thF:-.15,shF:-.4,thB:-.35,shB:-.7,lean:-.15},1],
    [.6,{lift:-52,hipY:0,uaF:3.15,faF:0,sw:0,uaB:2.95,faB:0,thF:-.1,shF:-.5,thB:-.3,shB:-.8,lean:-.18}],
    [.72,{lift:0,hipY:8,uaF:.9,faF:.1,sw:.6,lean:.45,thF:.9,shF:-1.3,thB:-.6,shB:-.5,uaB:-1},1],
    [1.05,{hipY:4,uaF:.6,faF:.4,sw:.7,lean:.25,thF:.6,shF:-.9,thB:-.3}]]},
  hurt:{dur:.26,keys:[[0,{lean:-.4,head:-.35,uaF:-.4,faF:.8,uaB:-.9,hipY:2}],[.26,{}]]}
};
const ease=t=>1-(1-t)**3, smooth=t=>t*t*(3-2*t);
function sampleClip(c,t){
  const ks=c.keys;let i=0;while(i<ks.length-2&&t>ks[i+1][0])i++;
  const [t0,a]=ks[i],[t1,b,e]=ks[i+1];const u=clamp((t-t0)/((t1-t0)||1),0,1),k=e?ease(u):smooth(u);
  const o={};for(const key in BASE){const va=a[key]??BASE[key],vb=b[key]??BASE[key];o[key]=lerp(va,vb,k)}return o;
}
function locoPose(h,T){
  const o={...BASE};
  if(h.moving){const p=h.walk,sn=Math.sin(p),cs=Math.cos(p);
    o.lean=.14;o.hipY=-Math.abs(cs)*2.6;o.thF=sn*.65;o.shF=-.15-Math.max(0,-cs)*.9;o.thB=-sn*.65;o.shB=-.15-Math.max(0,cs)*.9;
    o.uaB=-.2-sn*.55;o.uaF=.35+sn*.2;o.head=-.05;
  }else{o.hipY=Math.sin(T*3)*1;o.uaF=.3+Math.sin(T*3)*.05;o.head=Math.sin(T*1.5)*.05;o.uaB=-.25+Math.sin(T*3+1)*.05}
  return o;
}

/* ---------- desenho do herói ---------- */
const HC={skin:'#ffd2a6',skinD:'#e7a57a',hair:'#2a3a8f',hairH:'#5d7cf0',tunic:'#2f7bf0',tunicD:'#1f56b8',tunicH:'#7db0ff',pants:'#2a3170',pantsD:'#1c2150',boot:'#8a4b2a',bootD:'#5e301a',cape:'#18b6a4',capeD:'#0e8079',scarf:'#ff4d5e',blade:'#e9f7ff'};
function seg(len,w,col,hi){
  cx.strokeStyle=OUT;cx.lineWidth=w+4;line(0,0,0,len);
  cx.strokeStyle=col;cx.lineWidth=w;line(0,0,0,len);
  if(hi){cx.strokeStyle=hi;cx.lineWidth=Math.max(1.2,w*.28);line(-w*.22,1,-w*.22,len-1)}
}
function leg(x,th,sh,c1,c2,hi){
  cx.save();cx.translate(x,0);cx.rotate(-th);seg(14,7.5,c1,hi);cx.translate(0,14);cx.rotate(-sh);seg(13,6.5,c2,hi?'#c27a4a':null);
  cx.fillStyle=c2;cx.strokeStyle=OUT;cx.lineWidth=2.2;cx.beginPath();cx.ellipse(3,14,6,3.6,0,0,7);cx.fill();cx.stroke();
  cx.restore();
}
function drawHero(px,py,s){
  const h=hero,Q=h.pose,T=now();
  let sx=h.face;
  if(h.clip&&h.clip.name==='spin'){const p=clamp((h.clip.t-.1)/.3,0,1);let c=Math.cos(p*6.283);if(Math.abs(c)<.12)c=c<0?-.12:.12;sx*=c}
  cx.save();cx.translate(px,py);
  const sh=1/(1-Q.lift/90);
  cx.fillStyle='rgba(20,40,30,.35)';cx.beginPath();cx.ellipse(0,0,20*s/sh,6*s/sh,0,0,7);cx.fill();
  cx.translate(0,Q.lift*s);cx.scale(sx*s,s);cx.lineCap='round';cx.lineJoin='round';
  const hipY=-27+Q.hipY;
  const shx=Math.sin(Q.lean)*21,shy=hipY-Math.cos(Q.lean)*21;
  const flow=Math.sin(T*5)*3-(h.moving?9:0)-(h.clip?7:0);
  cx.beginPath();cx.moveTo(shx+2,shy+1);cx.quadraticCurveTo(shx-15,shy+6,shx-22+flow,hipY+19+Math.sin(T*5+1)*2);
  cx.lineTo(shx-9+flow*.5,hipY+23);cx.quadraticCurveTo(shx-6,hipY+8,shx-2,hipY+2);cx.closePath();
  cx.fillStyle=HC.cape;cx.fill();cx.strokeStyle=OUT;cx.lineWidth=2.5;cx.stroke();
  cx.strokeStyle=GOLD;cx.lineWidth=2.4;line(shx-21+flow,hipY+18,shx-9+flow*.5,hipY+22);
  cx.save();cx.translate(0,hipY);cx.rotate(Q.lean);
  cx.save();cx.translate(-1,-20);cx.rotate(-Q.uaB);seg(11,6,HC.tunicD);cx.translate(0,11);cx.rotate(-Q.faB);seg(10,5,HC.skinD);
  cx.fillStyle=HC.bootD;cx.strokeStyle=OUT;cx.lineWidth=2;cx.beginPath();cx.arc(0,10,3.4,0,7);cx.fill();cx.stroke();cx.restore();
  cx.restore();
  cx.save();cx.translate(0,hipY);leg(-2,Q.thB,Q.shB,HC.pantsD,HC.bootD);cx.restore();
  cx.save();cx.translate(0,hipY);cx.rotate(Q.lean);
  const sw=Math.sin(T*6)*3-(h.moving?6:0);
  cx.beginPath();cx.moveTo(-2,-21);cx.quadraticCurveTo(-12,-22+sw*.3,-20+sw,-17+Math.sin(T*6+1)*2);cx.lineTo(-18+sw,-13);cx.quadraticCurveTo(-10,-17,-2,-17);cx.closePath();
  cx.fillStyle=HC.scarf;cx.fill();cx.strokeStyle=OUT;cx.lineWidth=2;cx.stroke();
  cx.beginPath();cx.moveTo(-7,5);cx.lineTo(-8,-19);cx.quadraticCurveTo(0,-25,8,-19);cx.lineTo(8,5);cx.quadraticCurveTo(0,9,-7,5);cx.closePath();
  cx.fillStyle=HC.tunic;cx.fill();cx.strokeStyle=OUT;cx.lineWidth=2.5;cx.stroke();
  cx.fillStyle=HC.tunicD;cx.beginPath();cx.moveTo(-6,4);cx.lineTo(-7,-18);cx.quadraticCurveTo(-3,-21,-1,-21);cx.lineTo(-2,6);cx.closePath();cx.fill();
  cx.fillStyle=GOLD;cx.strokeStyle=OUT;cx.lineWidth=2;cx.beginPath();cx.rect(-8,-2,16,4);cx.fill();cx.stroke();
  cx.beginPath();cx.moveTo(1,-15);cx.lineTo(4,-11);cx.lineTo(1,-7);cx.lineTo(-2,-11);cx.closePath();cx.fill();cx.stroke();
  cx.restore();
  cx.save();cx.translate(0,hipY);leg(2,Q.thF,Q.shF,HC.pants,HC.boot,'#4a55a8');cx.restore();
  cx.save();cx.translate(0,hipY);cx.rotate(Q.lean);
  cx.save();cx.translate(1,-22);cx.rotate(Q.head);
  cx.fillStyle=HC.skin;cx.strokeStyle=OUT;cx.lineWidth=2.5;cx.beginPath();cx.arc(1,-8,9,0,7);cx.fill();cx.stroke();
  cx.beginPath();cx.moveTo(-9,-5);cx.lineTo(-17,-9);cx.lineTo(-10,-12);cx.lineTo(-16,-19);cx.lineTo(-5,-16);cx.lineTo(-4,-24);cx.lineTo(3,-18);cx.lineTo(11,-21);cx.lineTo(9,-13);cx.lineTo(13,-10);cx.lineTo(5,-11);cx.quadraticCurveTo(-2,-8,-6,-1);cx.closePath();
  cx.fillStyle=HC.hair;cx.fill();cx.stroke();
  cx.strokeStyle=HC.hairH;cx.lineWidth=1.8;line(-3,-16,3,-17);line(-12,-11,-6,-12);
  cx.fillStyle='#fff';cx.strokeStyle=OUT;cx.lineWidth=1.4;cx.beginPath();cx.ellipse(6.2,-7.5,2.4,3.1,0,0,7);cx.fill();cx.stroke();
  cx.fillStyle='#16b7e8';cx.beginPath();cx.arc(7,-7.3,1.5,0,7);cx.fill();
  cx.strokeStyle=OUT;cx.lineWidth=1.5;line(6,-2,8.5,-2.4);
  if(awaken>0||h.clip&&h.clip.name!=='hurt'){cx.globalCompositeOperation='lighter';glow(7,-7.5,8,CYAN,.9);cx.globalCompositeOperation='source-over'}
  cx.restore();
  cx.save();cx.translate(1,-19);cx.rotate(-Q.uaF);seg(11,6.5,HC.tunic,HC.tunicH);
  cx.fillStyle=GOLD;cx.strokeStyle=OUT;cx.lineWidth=2.2;cx.beginPath();cx.arc(0,1,5.2,0,7);cx.fill();cx.stroke();
  cx.translate(0,11);cx.rotate(-Q.faF);seg(10,5,HC.skin,'#fff0dd');
  cx.fillStyle=HC.boot;cx.beginPath();cx.arc(0,10,3.6,0,7);cx.fill();cx.stroke();
  cx.translate(0,10);cx.rotate(-Q.sw);
  cx.strokeStyle=OUT;cx.lineWidth=5;line(0,-5,0,4);cx.strokeStyle='#7a4220';cx.lineWidth=3;line(0,-5,0,4);
  const on=h.clip&&h.clip.name!=='hurt'||awaken>0;
  if(on){cx.globalCompositeOperation='lighter';cx.strokeStyle=WEAP.glow;cx.lineWidth=14;line(0,8,0,42);cx.globalCompositeOperation='source-over'}
  cx.beginPath();cx.moveTo(-2.8,5);cx.lineTo(2.8,5);cx.lineTo(2.4,37);cx.lineTo(0,44);cx.lineTo(-2.4,37);cx.closePath();
  cx.fillStyle=WEAP.blade;cx.fill();cx.strokeStyle=OUT;cx.lineWidth=2;cx.stroke();
  cx.strokeStyle=on?'#ffffff':WEAP.edge;cx.lineWidth=1.3;line(0,7,0,39);
  cx.strokeStyle=OUT;cx.lineWidth=6;line(-7,4.5,7,4.5);cx.strokeStyle=GOLD;cx.lineWidth=3.4;line(-7,4.5,7,4.5);
  cx.fillStyle=GOLD;cx.strokeStyle=OUT;cx.lineWidth=1.6;cx.beginPath();cx.arc(0,-6,2.4,0,7);cx.fill();cx.stroke();
  cx.restore();
  cx.restore();
  cx.restore();
}

/* ---------- monstros ---------- */
function drawMob(m,px,py,s0){
  if(!m.brute&&SPR.diab&&drawImpSpr(m,px,py,s0))return;
  if(m.brute&&drawBruteSpr(m,px,py,s0/(m.d.escala||1)))return;
  const T=now(),C=m.pal||(m.brute?PAL_BRUTE:PAL_IMP),s=s0*(m.spawn>0?1-m.spawn/.6:1)*(m.dead?Math.max(0,m.dying/.45):1);
  if(s<=.02)return;
  const r=m.r,fl=m.flash>0,F=c=>fl?'#ffffff':c;
  cx.save();cx.translate(px,py);
  cx.fillStyle='rgba(20,40,30,.35)';cx.beginPath();cx.ellipse(0,0,r*1.15*s,r*.32*s,0,0,7);cx.fill();
  if(hero.target===m){cx.save();cx.scale(1,.32);cx.rotate(T*2);cx.setLineDash([9,7]);cx.strokeStyle='#ffffff';cx.lineWidth=3;cx.beginPath();cx.arc(0,0,(r+14)*s,0,7);cx.stroke();cx.restore()}
  let sy=1+Math.sin(m.bob)*.06,sxx=1;
  if(m.wind>0){sy+=.14;sxx=.88}
  if(m.smash>0){sy-=.2;sxx=1.18}
  if(m.sq>0){sy-=.25*m.sq;sxx+=.25*m.sq}
  cx.scale(m.face*s*sxx,s*sy);cx.lineJoin='round';cx.lineCap='round';cx.strokeStyle=OUT;cx.lineWidth=2.5;
  if(!m.brute){
    const hov=-r*.5+Math.sin(m.bob*.5)*3,fl2=Math.sin(T*16+m.bob)*r*.5;
    cx.save();cx.translate(0,hov);
    cx.fillStyle=F(C.wing);
    for(const k of [1,.7]){cx.beginPath();cx.moveTo(-r*.3,-r*1.2);cx.lineTo(-r*1.9*k,-r*2+fl2);cx.lineTo(-r*1.45*k,-r*1.25+fl2*.4);cx.lineTo(-r*1.8*k,-r*.7+fl2*.5);cx.lineTo(-r*.45,-r*.75);cx.closePath();cx.fill();cx.stroke()}
    cx.strokeStyle=OUT;cx.lineWidth=4;cx.beginPath();cx.moveTo(-r*.8,-r*.5);cx.quadraticCurveTo(-r*1.6,-r*.2,-r*1.5,-r*.9);cx.stroke();
    cx.strokeStyle=F(C.limb);cx.lineWidth=2;cx.stroke();
    cx.fillStyle=F(C.tip);cx.strokeStyle=OUT;cx.lineWidth=2;cx.beginPath();cx.moveTo(-r*1.5,-r*.9);cx.lineTo(-r*1.75,-r*1.2);cx.lineTo(-r*1.3,-r*1.15);cx.closePath();cx.fill();cx.stroke();
    const g=cx.createRadialGradient(-r*.3,-r*1.4,2,0,-r,r*1.2);g.addColorStop(0,fl?'#fff':C.hi);g.addColorStop(1,fl?'#fff':C.body);
    cx.fillStyle=g;cx.lineWidth=2.5;cx.beginPath();cx.ellipse(0,-r,r,r*1.02,0,0,7);cx.fill();cx.stroke();
    cx.fillStyle=F(C.belly);cx.beginPath();cx.ellipse(r*.3,-r*.72,r*.48,r*.42,0,0,7);cx.fill();
    cx.fillStyle=F(C.horn);
    for(const x of [-r*.35,r*.35]){cx.beginPath();cx.moveTo(x-r*.18,-r*1.85);cx.lineTo(x+r*.05,-r*2.5);cx.lineTo(x+r*.25,-r*1.8);cx.closePath();cx.fill();cx.stroke()}
    cx.fillStyle=C.eye;cx.beginPath();cx.ellipse(r*.5,-r*1.15,r*.3,r*.34,0,0,7);cx.fill();cx.stroke();
    cx.fillStyle='#e8173c';cx.beginPath();cx.arc(r*.6,-r*1.12,r*.13,0,7);cx.fill();
    cx.fillStyle='#fff';cx.beginPath();cx.moveTo(r*.45,-r*.6);cx.lineTo(r*.55,-r*.42);cx.lineTo(r*.65,-r*.6);cx.closePath();cx.fill();cx.lineWidth=1.5;cx.stroke();
    const reach=m.wind>0?-r*.4:m.smash>0?r*.5:0;
    cx.strokeStyle=OUT;cx.lineWidth=5;cx.beginPath();cx.moveTo(r*.6,-r*.9);cx.lineTo(r*1.15+reach,-r*.55);cx.stroke();
    cx.strokeStyle=F(C.limb);cx.lineWidth=2.6;cx.stroke();
    cx.restore();
    if(m.wind>0){cx.globalCompositeOperation='lighter';glow(r*.55,hov-r*1.15,r*.8,RED,.9);cx.globalCompositeOperation='source-over'}
  }else{
    const up=m.wind>0?1:0,sm=m.smash>0?1:0;
    cx.fillStyle=F(C.dark);
    cx.beginPath();cx.ellipse(-r*.45,-r*.25,r*.32,r*.3,0,0,7);cx.fill();cx.stroke();
    cx.save();cx.translate(-r*.6,-r*1.35);cx.rotate(up?.9:-.3+Math.sin(m.bob)*.1);
    cx.strokeStyle=OUT;cx.lineWidth=r*.45;line(0,0,0,r*.85);cx.strokeStyle=F(C.mid);cx.lineWidth=r*.32;line(0,0,0,r*.85);cx.restore();
    const g=cx.createLinearGradient(0,-r*2.1,0,0);g.addColorStop(0,fl?'#fff':C.hi);g.addColorStop(1,fl?'#fff':C.mid);
    cx.fillStyle=g;cx.strokeStyle=OUT;cx.lineWidth=3;
    cx.beginPath();cx.moveTo(-r*.9,-r*.3);cx.quadraticCurveTo(-r*1.25,-r*1.7,-r*.3,-r*2.05);cx.quadraticCurveTo(r*.9,-r*2.15,r*1,-r*1.2);cx.quadraticCurveTo(r*.95,-r*.35,r*.6,-r*.25);cx.closePath();cx.fill();cx.stroke();
    cx.fillStyle=F(C.belly);cx.beginPath();cx.ellipse(r*.25,-r*.85,r*.5,r*.45,0,0,7);cx.fill();
    cx.fillStyle=F(C.mid);cx.beginPath();cx.ellipse(r*.35,-r*.22,r*.32,r*.26,0,0,7);cx.fill();cx.stroke();
    cx.fillStyle=F(C.horn);
    for(const [x,d] of [[-r*.4,-1],[r*.45,1]]){cx.beginPath();cx.moveTo(x-r*.15,-r*1.95);cx.quadraticCurveTo(x+d*r*.5,-r*2.6,x+d*r*.25,-r*2.9);cx.quadraticCurveTo(x+d*r*.2,-r*2.4,x+r*.2,-r*1.9);cx.closePath();cx.fill();cx.stroke()}
    for(const x of [r*.25,r*.65]){cx.fillStyle=C.eye;cx.beginPath();cx.ellipse(x,-r*1.5,r*.14,r*.11,0,0,7);cx.fill();cx.lineWidth=1.6;cx.stroke()}
    cx.fillStyle='#fff8e8';cx.lineWidth=1.6;
    for(const x of [r*.35,r*.75]){cx.beginPath();cx.moveTo(x-r*.08,-r*1.15);cx.lineTo(x,-r*1.45);cx.lineTo(x+r*.08,-r*1.15);cx.closePath();cx.fill();cx.stroke()}
    cx.save();cx.translate(r*.65,-r*1.35);cx.rotate(up?2.8:sm?-.2:.25+Math.sin(m.bob)*.1);
    cx.strokeStyle=OUT;cx.lineWidth=r*.5;line(0,0,0,r*.9);cx.strokeStyle=F(C.arm);cx.lineWidth=r*.36;line(0,0,0,r*.9);
    cx.fillStyle=F(C.arm);cx.strokeStyle=OUT;cx.lineWidth=2.5;cx.beginPath();cx.arc(0,r*.95,r*.3,0,7);cx.fill();cx.stroke();
    cx.fillStyle='#f3e3c3';for(const a of [-.5,0,.5]){cx.beginPath();cx.moveTo(Math.sin(a)*r*.25-3,r*1.15);cx.lineTo(Math.sin(a)*r*.45,r*1.45);cx.lineTo(Math.sin(a)*r*.25+3,r*1.15);cx.closePath();cx.fill();cx.lineWidth=1.5;cx.stroke()}
    cx.restore();
    if(up){cx.globalCompositeOperation='lighter';glow(r*.45,-r*1.5,r*.7,RED,1);cx.globalCompositeOperation='source-over'}
  }
  cx.restore();
  if(!m.boss&&!m.dead&&m.hp<m.max&&m.spawn<=0){const w=38*s0,y=py-r*(m.brute?3:2.9)*s0-8;
    cx.fillStyle=OUT;cx.fillRect(px-w/2-2,y-2,w+4,8);cx.fillStyle=RED;cx.fillRect(px-w/2,y,w*Math.max(0,m.hp/m.max),4)}
}

/* ---------- moradores ---------- */
function shadowAt(x,y,rx){cx.fillStyle='rgba(20,30,60,.28)';cx.beginPath();cx.ellipse(x,y,rx,rx*.45,0,0,7);cx.fill()}
function fillOut(fill,lw=2){cx.fillStyle=fill;cx.fill();cx.strokeStyle=OUT;cx.lineWidth=lw;cx.stroke()}
function drawPerson(x,y,T,look,face=1){
  const z=Z*(look.small?.72:.9),b=Math.sin(T*2+x*.01)*1.1*z;
  shadowAt(x,y,13*z);cx.save();cx.translate(x,y);cx.scale(face,1);cx.lineJoin='round';cx.lineCap='round';
  cx.strokeStyle=OUT;cx.lineWidth=7*z;line(-4*z,0,-4*z,-16*z);line(4*z,0,4*z,-16*z);
  cx.strokeStyle=look.legs||'#3a3456';cx.lineWidth=4.5*z;line(-4*z,-1*z,-4*z,-16*z);line(4*z,-1*z,4*z,-16*z);
  cx.beginPath();cx.moveTo(-9*z,-14*z);cx.lineTo(-8*z,-36*z+b);cx.quadraticCurveTo(0,-41*z+b,8*z,-36*z+b);cx.lineTo(9*z,-14*z);cx.quadraticCurveTo(0,-11*z,-9*z,-14*z);cx.closePath();fillOut(look.body,2.2);
  if(look.apron){cx.beginPath();cx.moveTo(-6*z,-15*z);cx.lineTo(-5*z,-30*z+b);cx.lineTo(5*z,-30*z+b);cx.lineTo(6*z,-15*z);cx.closePath();fillOut(look.apron,1.6)}
  cx.fillStyle=GOLD;cx.fillRect(-9*z,-21*z,18*z,3*z);
  const arm=(ax,ang)=>{cx.save();cx.translate(ax,-33*z+b);cx.rotate(ang);cx.strokeStyle=OUT;cx.lineWidth=7*z;line(0,0,0,14*z);cx.strokeStyle=look.body;cx.lineWidth=4.5*z;line(0,0,0,9*z);cx.strokeStyle=look.skin||'#ffd2a6';line(0,9*z,0,14*z);cx.restore()};
  arm(-8*z,.25+Math.sin(T*2)*.05);
  if(look.spear){cx.strokeStyle=OUT;cx.lineWidth=4.5*z;line(11*z,2*z,11*z,-62*z);cx.strokeStyle='#8a5a32';cx.lineWidth=2.6*z;line(11*z,2*z,11*z,-62*z);
    cx.beginPath();cx.moveTo(11*z,-72*z);cx.lineTo(14*z,-62*z);cx.lineTo(8*z,-62*z);cx.closePath();fillOut('#dfe6f0',1.5)}
  if(look.hammer){cx.save();cx.translate(10*z,-22*z+b);cx.rotate(-.6+Math.sin(T*3)*.08);cx.strokeStyle=OUT;cx.lineWidth=4.5*z;line(0,0,0,-18*z);cx.strokeStyle='#8a5a32';cx.lineWidth=2.6*z;line(0,0,0,-18*z);cx.beginPath();cx.rect(-6*z,-25*z,12*z,8*z);fillOut('#8d8aa0',1.6);cx.restore()}
  arm(8*z,-.2-Math.sin(T*2)*.05);
  cx.beginPath();cx.arc(0,-45*z+b,8.5*z,0,7);fillOut(look.skin||'#ffd2a6',2);
  const hy=-45*z+b;
  if(look.hair==='capacete'){cx.beginPath();cx.arc(0,hy-2*z,9.5*z,Math.PI,0);cx.lineTo(10*z,hy+1*z);cx.lineTo(-10*z,hy+1*z);cx.closePath();fillOut('#aeb8c8',2);cx.fillStyle='#d8e0ec';cx.fillRect(-2*z,hy-11*z,4*z,10*z);cx.fillStyle=RED;cx.beginPath();cx.ellipse(0,hy-12*z,3*z,2*z,0,0,7);cx.fill()}
  else if(look.hair==='lenco'){cx.beginPath();cx.arc(0,hy-1*z,9.5*z,Math.PI*1.05,-.05);cx.closePath();fillOut('#e0405a',2);cx.beginPath();cx.moveTo(-8*z,hy-4*z);cx.lineTo(-15*z,hy+2*z);cx.lineTo(-11*z,hy+4*z);cx.closePath();fillOut('#e0405a',1.6);
    cx.beginPath();cx.moveTo(-9*z,hy);cx.quadraticCurveTo(-12*z,hy+10*z,-6*z,hy+12*z);cx.lineTo(-6*z,hy+2*z);cx.closePath();fillOut(look.hc||'#e2622a',1.6)}
  else if(look.hair==='marias'){cx.beginPath();cx.arc(0,hy-2*z,9.5*z,Math.PI*1.02,-.02);cx.closePath();fillOut(look.hc||'#7a4a2a',2);for(const d of [-1,1]){cx.beginPath();cx.arc(d*11*z,hy+2*z,4*z,0,7);fillOut(look.hc||'#7a4a2a',1.6)}}
  else{cx.beginPath();cx.arc(0,hy-2*z,9.5*z,Math.PI*1.05,-.05);cx.closePath();fillOut(look.hc||'#5a3a20',2)}
  cx.fillStyle=OUT;cx.fillRect(2*z,hy-1*z,2*z,2.4*z);cx.fillRect(-4*z,hy-1*z,2*z,2.4*z);
  if(look.blush){cx.fillStyle='rgba(255,120,140,.5)';cx.beginPath();cx.arc(5*z,hy+3*z,2*z,0,7);cx.arc(-5*z,hy+3*z,2*z,0,7);cx.fill()}
  cx.restore()}
function drawElder(x,y,T){const z=Z*.95,b=Math.sin(T*2)*1.2*z;shadowAt(x,y,14*z);
  cx.lineJoin='round';cx.lineCap='round';
  cx.strokeStyle=OUT;cx.lineWidth=5*z;line(x-13*z,y,x-13*z,y-58*z);cx.strokeStyle='#8a5a32';cx.lineWidth=3*z;line(x-13*z,y,x-13*z,y-58*z);
  cx.beginPath();cx.moveTo(x-11*z,y);cx.lineTo(x-8*z,y-34*z+b);cx.quadraticCurveTo(x,y-40*z+b,x+8*z,y-34*z+b);cx.lineTo(x+11*z,y);cx.closePath();fillOut('#f4efe6',2.2);
  cx.fillStyle='#ffe9a8';cx.fillRect(x-2*z,y-34*z+b,4*z,34*z-b);cx.fillStyle=GOLD;cx.fillRect(x-11*z,y-4*z,22*z,3*z);
  cx.beginPath();cx.arc(x,y-44*z+b,8*z,0,7);fillOut('#ffd2a6');
  cx.beginPath();cx.moveTo(x-6*z,y-42*z+b);cx.quadraticCurveTo(x,y-26*z+b,x+6*z,y-42*z+b);cx.closePath();fillOut('#ffffff',1.5);
  cx.beginPath();cx.arc(x,y-46*z+b,9.5*z,Math.PI*1.05,Math.PI*1.95);cx.lineTo(x+9*z,y-40*z+b);cx.lineTo(x+10*z,y-36*z+b);cx.strokeStyle=OUT;cx.lineWidth=2;cx.fillStyle='#f4efe6';cx.fill();cx.stroke();
  cx.fillStyle=OUT;cx.fillRect(x-4*z,y-46*z+b,2*z,2*z);cx.fillRect(x+2*z,y-46*z+b,2*z,2*z);
  cx.beginPath();cx.arc(x-10*z,y-30*z+b,3.2*z,0,7);fillOut('#ffd2a6',1.5);
  cx.globalCompositeOperation='lighter';glow(x-13*z,y-61*z,12*z,CYAN,.8+Math.sin(T*4)*.2);cx.globalCompositeOperation='source-over';
  cx.beginPath();cx.moveTo(x-13*z,y-67*z);cx.lineTo(x-9*z,y-61*z);cx.lineTo(x-13*z,y-55*z);cx.lineTo(x-17*z,y-61*z);cx.closePath();fillOut('#7fe9ff',1.5)}
const LOOKS={
  bento:{body:'#5a6a8a',legs:'#2a3170',hair:'capacete',spear:true},
  mara:{body:'#7a5a3a',apron:'#4a3426',legs:'#3a2a20',hair:'lenco',hc:'#e2622a',hammer:true,skin:'#f2c094'},
  lia:{body:'#ff8fb8',legs:'#7a4a6a',hair:'marias',hc:'#7a4a2a',small:true,blush:true},
  aldeao:{body:'#5cae8a',legs:'#3a3456',hc:'#3a2a1a'}
};

/* ---------- retratos dos diálogos ---------- */
function portrait(g,id,T){
  const S=g.canvas.width;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,S,S);g.scale(S/100,S/100);g.lineJoin='round';g.lineCap='round';
  const P=(f)=>{g.fillStyle=f;g.fill();g.strokeStyle=OUT;g.lineWidth=2.5;g.stroke()};
  const bgc={aurel:['#ffe9a8','#e0a020'],morvath:['#4a1030','#12041a'],narrador:['#3a3466','#1d1838'],guardiao:['#3a1050','#0d0818']}[id]||['#5a7cf0','#22308a'];
  const gr=g.createRadialGradient(50,40,5,50,50,60);gr.addColorStop(0,bgc[0]);gr.addColorStop(1,bgc[1]);g.fillStyle=gr;g.fillRect(0,0,100,100);
  if(id==='heroi'&&SPR.retrato){g.drawImage(SPR.retrato,0,0,100,100);return}
  if(SPR.retratos&&RET[id]!==undefined){g.drawImage(SPR.retratos,RET[id]*160,0,160,160,0,0,100,100);return}
  const head=(skin)=>{g.beginPath();g.ellipse(50,56,20,23,0,0,7);P(skin)};
  const eyes=(c,y=56)=>{g.fillStyle='#fff';g.beginPath();g.ellipse(42,y,4,5,0,0,7);g.ellipse(58,y,4,5,0,0,7);g.fill();g.fillStyle=c;g.beginPath();g.arc(43,y+1,2.4,0,7);g.arc(59,y+1,2.4,0,7);g.fill()};
  const body=(c)=>{g.beginPath();g.moveTo(18,100);g.quadraticCurveTo(22,78,50,76);g.quadraticCurveTo(78,78,82,100);g.closePath();P(c)};
  if(id==='aurel'){g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=3;g.beginPath();g.arc(50,48,38,0,7);g.stroke();g.lineWidth=1.5;g.beginPath();g.arc(50,48,44,0,7);g.stroke();
    body('#fff6d6');g.fillStyle=GOLD;g.fillRect(46,76,8,24);head('#ffe2b8');g.beginPath();g.moveTo(28,60);g.quadraticCurveTo(26,28,50,26);g.quadraticCurveTo(74,28,72,60);g.quadraticCurveTo(66,40,50,38);g.quadraticCurveTo(34,40,28,60);P('#ffffff');
    g.beginPath();g.moveTo(40,30);g.lineTo(50,16);g.lineTo(60,30);P(GOLD);g.fillStyle=GOLD;g.beginPath();g.ellipse(42,57,4,4.5,0,0,7);g.ellipse(58,57,4,4.5,0,0,7);g.fill();g.fillStyle='#fff';g.fillRect(41,55,2,2);g.fillRect(57,55,2,2)}
  else if(id==='morvath'){body('#1a0a22');g.beginPath();g.moveTo(30,60);g.quadraticCurveTo(26,24,50,22);g.quadraticCurveTo(74,24,70,60);g.quadraticCurveTo(70,84,50,86);g.quadraticCurveTo(30,84,30,60);P('#140818');
    for(const d of [-1,1]){g.beginPath();g.moveTo(50+d*12,30);g.quadraticCurveTo(50+d*34,14,50+d*30,2);g.quadraticCurveTo(50+d*26,18,50+d*20,34);g.closePath();P('#3a1b2e')}
    g.fillStyle=RED;g.beginPath();g.moveTo(36,54);g.lineTo(46,58);g.lineTo(36,60);g.closePath();g.moveTo(64,54);g.lineTo(54,58);g.lineTo(64,60);g.closePath();g.fill();
    g.globalCompositeOperation='lighter';const r1=g.createRadialGradient(41,57,0,41,57,12);r1.addColorStop(0,'rgba(255,77,109,.8)');r1.addColorStop(1,'rgba(255,77,109,0)');g.fillStyle=r1;g.fillRect(28,44,26,26);const r2=g.createRadialGradient(59,57,0,59,57,12);r2.addColorStop(0,'rgba(255,77,109,.8)');r2.addColorStop(1,'rgba(255,77,109,0)');g.fillStyle=r2;g.fillRect(46,44,26,26);g.globalCompositeOperation='source-over'}
  else if(id==='orin'){body('#f4efe6');g.fillStyle='#ffe9a8';g.fillRect(46,76,8,24);head('#ffd2a6');g.beginPath();g.moveTo(32,62);g.quadraticCurveTo(50,104,68,62);g.quadraticCurveTo(50,70,32,62);P('#ffffff');
    g.beginPath();g.moveTo(26,70);g.quadraticCurveTo(24,26,50,24);g.quadraticCurveTo(76,26,74,70);g.lineTo(68,70);g.quadraticCurveTo(70,40,50,38);g.quadraticCurveTo(30,40,32,70);g.closePath();P('#f4efe6');g.fillStyle=OUT;g.fillRect(40,52,5,3);g.fillRect(55,52,5,3)}
  else if(id==='heroi'){body(HC.tunic);g.beginPath();g.moveTo(30,74);g.lineTo(70,74);g.lineTo(66,82);g.lineTo(34,82);g.closePath();P(HC.scarf);head(HC.skin);
    g.beginPath();g.moveTo(26,58);g.lineTo(16,40);g.lineTo(30,42);g.lineTo(24,24);g.lineTo(40,32);g.lineTo(44,14);g.lineTo(54,30);g.lineTo(68,18);g.lineTo(66,34);g.lineTo(82,36);g.lineTo(72,46);g.quadraticCurveTo(60,38,44,44);g.quadraticCurveTo(32,48,30,62);g.closePath();P(HC.hair);
    g.strokeStyle=HC.hairH;g.lineWidth=2;g.beginPath();g.moveTo(40,34);g.lineTo(52,32);g.stroke();eyes('#16b7e8',58)}
  else if(id==='bento'){body('#5a6a8a');head('#ffd2a6');g.beginPath();g.arc(50,48,22,Math.PI,0);g.lineTo(73,54);g.lineTo(27,54);g.closePath();P('#aeb8c8');g.fillStyle='#d8e0ec';g.fillRect(47,26,6,26);eyes('#5a3a20',62);g.strokeStyle=OUT;g.lineWidth=2;g.beginPath();g.moveTo(44,72);g.lineTo(56,72);g.stroke()}
  else if(id==='mara'){body('#7a5a3a');g.beginPath();g.moveTo(28,58);g.quadraticCurveTo(22,90,36,92);g.lineTo(36,60);g.closePath();P('#e2622a');head('#f2c094');g.beginPath();g.arc(50,48,22,Math.PI*1.03,-.03);g.closePath();P('#e0405a');eyes('#3a7a3a',58);g.strokeStyle=OUT;g.lineWidth=2;g.beginPath();g.arc(50,68,5,.2,Math.PI-.2);g.stroke()}
  else if(id==='lia'){body('#ff8fb8');for(const d of [-1,1]){g.beginPath();g.arc(50+d*26,58,9,0,7);P('#7a4a2a')}head('#ffd2a6');g.beginPath();g.arc(50,50,22,Math.PI*1.02,-.02);g.closePath();P('#7a4a2a');eyes('#5a3a20',60);g.fillStyle='rgba(255,120,140,.5)';g.beginPath();g.arc(36,68,4,0,7);g.arc(64,68,4,0,7);g.fill()}
  else if(id==='guardiao'){g.beginPath();g.moveTo(14,100);g.quadraticCurveTo(14,40,50,34);g.quadraticCurveTo(86,40,86,100);g.closePath();P('#2e1a50');
    for(const d of [-1,1]){g.beginPath();g.moveTo(50+d*14,40);g.quadraticCurveTo(50+d*40,24,50+d*36,6);g.quadraticCurveTo(50+d*30,26,50+d*22,44);g.closePath();P('#0d0818')}
    g.fillStyle='#ff5cf0';g.beginPath();g.ellipse(50,84,16,10,0,0,7);g.fill();g.fillStyle=RED;g.beginPath();g.ellipse(40,58,5,3,0,0,7);g.ellipse(60,58,5,3,0,0,7);g.fill();g.fillStyle='#fff8e8';g.beginPath();g.moveTo(40,68);g.lineTo(43,78);g.lineTo(46,68);g.moveTo(54,68);g.lineTo(57,78);g.lineTo(60,68);g.fill()}
  else{g.fillStyle=GOLD;g.beginPath();g.arc(50,50,14,0,7);g.fill();g.strokeStyle=GOLD;g.lineWidth=4;for(let i=0;i<8;i++){const a=i*Math.PI/4;g.beginPath();g.moveTo(50+Math.cos(a)*22,50+Math.sin(a)*22);g.lineTo(50+Math.cos(a)*32,50+Math.sin(a)*32);g.stroke()}}
}

/* ---------- sprites desenhados (imagens geradas pelo usuário, em img/) ---------- */
const SPR={};
function whiteOf(i){const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);return c}
function sombrio(i){const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);
  try{const d=g.getImageData(0,0,c.width,c.height),a=d.data;for(let k=0;k<a.length;k+=4){const r=a[k],gg=a[k+1],b=a[k+2];a[k]=r*.35+b*.1;a[k+1]=gg*.45+b*.25;a[k+2]=Math.min(255,b*.95+r*.35)}g.putImageData(d,0,0)}catch(e){}return c}
function loadSpr(k,src){const i=new Image();i.onload=()=>{SPR[k]=i;if(k==='diab'){SPR.diabW=whiteOf(i);SPR.diabS=sombrio(i);SPR.diabSW=SPR.diabW}};i.src=src}
/* folhas antigas do herói (heroi_andar/mov/ataque, h2, h3, h4) não são mais carregadas: o Ren vetor substitui todas */loadSpr('diab','img/diabrete.png');loadSpr('retrato','img/heroi_retrato.png');
let lastHX=0,lastHY=0;
function drawHeroAny(px,py,s){if(SPR.h3d_parado&&SPR.h3d_andar)return drawHero8(px,py,s);cx.fillStyle='rgba(20,30,60,.3)';cx.beginPath();cx.ellipse(px,py,22*s,7*s,0,0,7);cx.fill();return;   // enquanto o herói 3D carrega, só a sombra
  if(SPR.p_t1&&SPR.p_arm&&SPR.p_right)drawHero7(px,py,s);else if(SPR.renF&&SPR.renC)drawHero5(px,py,s);else if(SPR.h2mov&&SPR.h2atk)drawHero2(px,py,s);else if(SPR.andar)drawHeroSpr(px,py,s);else drawHero(px,py,s)}
function drawHeroSpr(px,py,s){
  const h=hero,T=now(),k=96*s/170,sdy=py-lastHY,sdx=px-lastHX;lastHX=px;lastHY=py;
  if(h.moving&&Math.abs(sdy)>.15&&Math.abs(sdy)>Math.abs(sdx)*.25)h.back=sdy<0;
  let img=SPR.andar,white=SPR.andarW,cw=180,ay=200,f=0,sx=h.face,ox=0,oy=0,rot=0,ghost=false;const c=h.clip,lift=h.pose.lift*s;
  if(c&&c.name!=='hurt'&&SPR.ataque){img=SPR.ataque;white=SPR.ataqueW;cw=300;ay=224;const hit=c.c.hitAt??.15,t=c.t;
    if(c.name==='cast'){f=t<.62?0:t<.8?2:3;if(t>=.62&&t<.8)ghost=true}
    else if(c.name==='spin'){const p=clamp((t-.1)/.3,0,1);f=t<.1?0:p<1?1+Math.floor(p*6)%2:3;let cc=Math.cos(p*6.283);if(Math.abs(cc)<.15)cc=cc<0?-.15:.15;if(p>0&&p<1){sx*=cc;ghost=true}}
    else{f=t<hit*.7?0:t<hit+.04?1:t<hit+.15?2:3;
      const lunge=c.name==='thrust'?14:9;if(f===0)ox=-3*s*h.face;else if(f<3){ox=lunge*s*h.face;ghost=true}else ox=lunge*.5*s*h.face;
      if(f===0)rot=-.05*h.face;else if(f===2)rot=.06*h.face}}
  else if(SPR.mov){img=SPR.mov;white=SPR.movW;
    if(!h.moving){f=h.back?1:2}
    if(h.moving){const ph=h.walk*.8;f=Math.floor(ph)%6+(h.run?12:0);oy=-Math.abs(Math.sin(ph*Math.PI/3))*(h.run?1.6:.9)*s;rot=h.run?.045*h.face:0;
      const step=Math.floor(ph/3);if(step!==h.lastStep){h.lastStep=step;const fx2=px-h.face*6*s;for(let i=0;i<(h.run?8:4);i++)parts.push(P(fx2+rand(-6,6)*s,py-rand(0,3),rand(-30,30)-h.face*(h.run?50:20),rand(-40,-10),rand(.3,.55),rand(2.5,4.5)*s,'#e9dcc0',60,true));play('step')}}
    if(h.back)f+=6}
  else{
    if(h.moving){const ph=h.walk*.72;f=Math.floor(ph)%4;oy=-Math.abs(Math.sin(ph*Math.PI))*3.2*s;rot=.05*h.face;
      const step=Math.floor(ph*.5);if(step!==h.lastStep){h.lastStep=step;const fx2=px-h.face*6*s;for(let i=0;i<5;i++)parts.push(P(fx2+rand(-6,6)*s,py-rand(0,3),rand(-30,30)-h.face*20,rand(-40,-10),rand(.3,.55),rand(2.5,4.5)*s,'#e9dcc0',60,true));play('step')}}
    if(h.back)f+=4}
  if(c&&c.name==='hurt'){rot=-.12*h.face;ox=-5*s*h.face}
  const sh=1/(1-Math.min(0,lift)/(90*s));cx.fillStyle='rgba(20,30,60,.32)';cx.beginPath();cx.ellipse(px+ox*.5,py,22*s/sh,7*s/sh,0,0,7);cx.fill();
  if(G.weapon||awaken>0){cx.globalCompositeOperation='lighter';glow(px,py-40*s+lift,(awaken>0?90:40)*s,GOLD,awaken>0?.5:.18);cx.globalCompositeOperation='source-over'}
  const idle=!h.moving&&!c,br=idle?1+Math.sin(T*2.6)*.024:1,stretch=(c&&c.name!=='hurt'&&f===1&&img===SPR.ataque)?1.04:1;if(idle){rot=Math.sin(T*1.3)*.012;ox+=Math.sin(T*1.3)*.6*s}
  const draw=(src,dx,alpha,mode)=>{cx.save();cx.globalAlpha=alpha;if(mode)cx.globalCompositeOperation=mode;cx.translate(px+ox+dx,py+lift+oy);cx.rotate(rot);cx.scale(sx*k*stretch*(2-br),k*br/stretch);
    cx.drawImage(src,f*cw,0,cw,src.height,-cw/2,-ay,cw,src.height);cx.restore()};
  if(ghost&&!calm){draw(img,-16*s*h.face,.22,'lighter');draw(img,-8*s*h.face,.3,'lighter')}
  const blink=h.hurt>0&&Math.floor(h.hurt*30)%2;draw(blink&&white?white:img,0,1,null);
  if(h.hurt>.2&&white)draw(white,0,.5,null)}
function drawImpSpr(m,px,py,s0){
  const img=m.pal?SPR.diabS:SPR.diab;if(!img)return false;
  const T=now(),s=s0*(m.spawn>0?1-m.spawn/.6:1)*(m.dead?Math.max(0,m.dying/.45):1);if(s<=.02)return true;
  const k=62*s/120,hov=-16*s+Math.sin(T*4+m.bob)*3*s,f=Math.floor(T*10+m.bob*3)%4;
  cx.fillStyle='rgba(20,30,60,.3)';cx.beginPath();cx.ellipse(px,py,16*s,5*s,0,0,7);cx.fill();
  if(hero.target===m){cx.save();cx.translate(px,py);cx.scale(1,.32);cx.rotate(T*2);cx.setLineDash([9,7]);cx.strokeStyle='#ffffff';cx.lineWidth=3;cx.beginPath();cx.arc(0,0,30*s,0,7);cx.stroke();cx.restore()}
  let sy=1,sxx=1;if(m.wind>0){sy=1.12;sxx=.9}if(m.smash>0){sy=.85;sxx=1.15}if(m.sq>0){sy-=.2*m.sq;sxx+=.2*m.sq}
  cx.save();cx.translate(px,py+hov);cx.scale((m.face>0?-1:1)*k*sxx,k*sy);
  cx.drawImage((m.flash>0||m.dead)?SPR.diabW:img,f*170,0,170,150,-85,-140,170,150);cx.restore();
  if(m.wind>0){cx.globalCompositeOperation='lighter';glow(px+(m.face>0?6:-6)*s,py+hov-44*s,20*s,RED,.9);cx.globalCompositeOperation='source-over'}
  if(!m.dead&&m.hp<m.max&&m.spawn<=0){const w=38*s0,y=py+hov-80*s0;cx.fillStyle=OUT;cx.fillRect(px-w/2-2,y-2,w+4,8);cx.fillStyle=RED;cx.fillRect(px-w/2,y,w*Math.max(0,m.hp/m.max),4)}
  return true}

/* ---------- moradores, brutamontes, chefe, retratos e cenário (imagens) ---------- */
for(const [k,src] of [['orin','npc_orin'],['mara','npc_mara'],['lia','npc_lia'],['bento','npc_bento'],['retratos','retratos'],
  ['o_casa0','obj_casa_vermelha'],['o_casa1','obj_casa_azul'],['o_casa2','obj_forja'],['o_arvore','obj_arvore'],['o_morta','obj_arvore_morta'],
  ['o_fonte','obj_fonte'],['o_poste','obj_poste'],['o_cristal','obj_cristal_aurora'],['o_fenda','obj_fenda']])loadSpr(k,'img/'+src+'.png');
(function(){for(const [k,src] of [['brute','brutamontes'],['guard','guardiao']]){const i=new Image();i.onload=()=>{SPR[k]=i;SPR[k+'W']=whiteOf(i);if(k==='brute')SPR.bruteS=sombrio(i)};i.src='img/'+src+'.png'}
  const a=new Image();a.onload=()=>{SPR.andarW=whiteOf(a)};a.src='img/heroi_andar.png';const mvi=new Image();mvi.onload=()=>{SPR.movW=whiteOf(mvi)};mvi.src='img/heroi_mov.png';const b=new Image();b.onload=()=>{SPR.ataqueW=whiteOf(b)};b.src='img/heroi_ataque.png'})();
const RET={orin:0,mara:1,lia:2,bento:3,aurel:4,morvath:5,guardiao:6};
function drawNpcSpr(n,x,y,T,face){const img=SPR[n.id];if(!img)return false;
  const small=n.id==='lia',k=(small?70:92)*Z/170*.95,f=Math.floor(T*3.2+n.x)%4;
  cx.fillStyle='rgba(20,30,60,.3)';cx.beginPath();cx.ellipse(x,y,(small?14:19)*Z,(small?5:6)*Z,0,0,7);cx.fill();
  cx.save();cx.translate(x,y);cx.scale(face*k,k);cx.drawImage(img,f*190,0,190,210,-95,-200,190,210);cx.restore();
  if(n.id==='orin'){cx.globalCompositeOperation='lighter';glow(x+face*30*Z*.9,y-80*Z*.95,14*Z,CYAN,.5+Math.sin(T*4)*.2);cx.globalCompositeOperation='source-over'}
  return true}
function drawBruteSpr(m,px,py,s0){
  const big=m.boss,img=big?SPR.guard:(m.pal?SPR.bruteS:SPR.brute);if(!img)return false;
  const T=now(),s=s0*(m.spawn>0?1-m.spawn/.6:1)*(m.dead?Math.max(0,m.dying/(big?1.2:.45)):1);if(s<=.02)return true;
  const cw=big?300:260,ch=big?260:230,ay=big?245:215,base=big?200:170,k=(big?150:100)*s/base;
  const mv=Math.hypot(m.x-(m.lx??m.x),m.y-(m.ly??m.y))>.002;m.lx=m.x;m.ly=m.y;
  let f=0;if(m.wind>0)f=m.wind>m.d.wind*.5?4:5;else if(m.smash>0)f=m.smash>.12?6:7;else if(mv)f=Math.floor(T*7+m.bob)%4;
  cx.fillStyle='rgba(20,30,60,.32)';cx.beginPath();cx.ellipse(px,py,(big?60:32)*s,(big?18:10)*s,0,0,7);cx.fill();
  if(hero.target===m&&!big){cx.save();cx.translate(px,py);cx.scale(1,.32);cx.rotate(T*2);cx.setLineDash([9,7]);cx.strokeStyle='#ffffff';cx.lineWidth=3;cx.beginPath();cx.arc(0,0,44*s,0,7);cx.stroke();cx.restore()}
  let sy=1+(mv?0:Math.sin(T*2.4+m.bob)*.015),sxx=1;if(m.sq>0){sy-=.15*m.sq;sxx+=.15*m.sq}
  cx.save();cx.translate(px,py);cx.scale((m.face>0?-1:1)*k*sxx,k*sy);
  cx.drawImage((m.flash>0||m.dead)?(big?SPR.guardW:SPR.bruteW):img,f*cw,0,cw,ch,-cw/2,-ay,cw,ch);cx.restore();
  if(m.wind>0){cx.globalCompositeOperation='lighter';glow(px,py-(big?120:70)*s,(big?60:30)*s,RED,.6);cx.globalCompositeOperation='source-over'}
  if(!big&&!m.dead&&m.hp<m.max&&m.spawn<=0){const w=44*s0,y=py-112*s0;cx.fillStyle=OUT;cx.fillRect(px-w/2-2,y-2,w+4,8);cx.fillStyle=RED;cx.fillRect(px-w/2,y,w*Math.max(0,m.hp/m.max),4)}
  return true}
/* objetos do cenário: tamanho em larguras de losango (TW) e âncora na base */
const OBJS={1:['o_arvore',1.45,.30],2:['o_morta',1.4,.30],7:['o_fonte',1.5,.42],10:['o_poste',.62,.18],15:['o_cristal',1.5,.42],8:['o_fenda',1.15,.25]};
function drawObjSpr(o,x,y,gx,gy,v,T){
  if(o===13&&SPR.o_casa2)return true;
  if(o===5){const img=SPR['o_casa'+(v%3)];if(!img)return false;const w=TW*2.35,h=img.height*w/img.width,bx=isoX(gx+2,gy+2),by=isoY(gx+2,gy+2);
    cx.drawImage(img,bx-w/2,by-h+TH*.32,w,h);return true}
  const d=OBJS[o];if(!d)return false;const img=SPR[d[0]];if(!img)return false;
  const sc=(o===1||o===2)?(.9+((gx*7+gy*13)%5)*.05):1,w=TW*d[1]*sc,h=img.height*w/img.width,fl=(o===1||o===2)&&(gx+gy)%2;
  if(o===8){const b=Math.sin(T*2)*3*Z;cx.globalCompositeOperation='lighter';glow(x,y-h*.45,w*.9,VIO,.5);cx.globalCompositeOperation='source-over';cx.drawImage(img,x-w/2,y-h+TH*d[2]+b,w,h);return true}
  cx.save();cx.translate(x,y+TH*d[2]);if(fl)cx.scale(-1,1);cx.drawImage(img,-w/2,-h,w,h);cx.restore();
  if(o===10){cx.globalCompositeOperation='lighter';glow(x+w*.32,y-h*.62+TH*d[2],22*Z,GOLD,.55);cx.globalCompositeOperation='source-over'}
  if(o===15&&G.cristal){cx.globalCompositeOperation='lighter';glow(x,y-h*.5,60*Z,GOLD,.5+Math.sin(T*2)*.15);cx.globalCompositeOperation='source-over'}
  return true}

/* ---------- herói v2 (folhas completas de 24 quadros cada) ---------- */
// for(const [k,src] of [['h3parado','h3_parado.webp'],['h3andar','h3_andar.webp'],['h3correr','h3_correr.webp'],['h4lado','h4_andar_lado.webp'],['h2mov','h2_mov'],['h2acao','h2_acao'],['h2atk','h2_atk'],['h2extra','h2_extra']])loadSpr(k,'img/'+(src.includes('.')?src:src+'.png'));
const tmpC=document.createElement('canvas');tmpC.width=300;tmpC.height=250;const tmpG=tmpC.getContext('2d');
/* deformação do tronco: a arte gerada tem cabeça e tronco parados; aqui o corpo acima do quadril
   desce no apoio do pé, sobe na passada, inclina ao correr e a cabeça balança com atraso */
const HIP=178,ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const WCON=[61.5,61.5,20.5,49,58,47,20.5,47,64,62.5].map(v=>(v-20.5)/43.5);
const WT=[],WH=[],FT=[];{let acc=0;for(let y=250;y>=0;y--){WT[y]=ss(HIP+10,HIP-32,y);WH[y]=ss(128,98,y);acc+=WT[y];FT[y]=acc}}
function drawHero2(px,py,s){
  const h=hero,T=now(),k=96*s/170,sdy=py-lastHY,sdx=px-lastHX;lastHX=px;lastHY=py;
  if(h.moving&&Math.abs(sdy)>.15&&Math.abs(sdy)>Math.abs(sdx)*.25)h.back=sdy<0;
  const c=h.clip;let img=SPR.h2mov,f=0,row=0,ghost=false,sx=h.face;
  let bob=0,hb=0,lean=0,sway=0,lift=0,shad=1;
  /* 8 direções: S, SE, E, NE, N, NW, W, SW (pelo movimento na tela) */
  h.svx=(h.svx||0)*.7+sdx*.3;h.svy=(h.svy||0)*.7+sdy*.3;if(h.dir===undefined)h.dir=1;
  if(h.moving&&Math.hypot(h.svx,h.svy)>.3){const a=Math.atan2(h.svy,h.svx)*57.2958;h.dir=((Math.round((90-a)/45)%8)+8)%8}
  else if(!h.moving){const df=[0,1,1,1,0,-1,-1,-1][h.dir],db=h.dir>=3&&h.dir<=5;if((df&&df!==h.face)||db!==!!h.back)h.dir=h.face>0?(h.back?3:1):(h.back?5:7)}
  const D8=!!(SPR.h3parado&&SPR.h3andar&&SPR.h3correr),DS=[0,.7,1,.7,0,-.7,-1,-.7][h.dir];
  const prog=(t,d)=>Math.min(5,Math.floor(clamp(t/d,0,.999)*6));
  if(h.dead>0){img=SPR.h2acao;const p=1-h.dead/1.9;f=12+(p<.12?0:Math.min(5,2+Math.floor((p-.12)/.88*4)))}
  else if(c&&c.name==='hurt'){img=SPR.h2acao;f=12+(c.t<.12?0:1);lean=-.08}
  else if(c){const t=c.t,hit=c.c.hitAt??.15;
    if(c.name==='slash'||c.name==='slash2'){
      if(h.back){img=SPR.h2extra;f=6}else{img=SPR.h2atk;f=c.name==='slash'?0:6}
      const k2=t<.03?0:t<hit*.85?1:t<hit+.03?2:t<hit+.1?3:t<hit+.18?4:5;f+=k2;ghost=(k2===2||k2===3);
      lean=k2===1?-.06:k2===2||k2===3?.1:0;bob=k2===3?3:0}
    else if(c.name==='spin'){img=SPR.h2atk;f=12+prog(t,c.c.dur);ghost=f>13&&f<17}
    else if(c.name==='thrust'){img=SPR.h2atk;const k2=t<.06?0:t<.17?1:t<hit?2:t<.33?3:t<.46?4:5;f=18+k2;ghost=k2===2||k2===3;lean=k2===1?-.08:k2===2||k2===3?.14:0}
    else if(c.name==='cast'){img=SPR.h2extra;f=t<.12?0:t<.25?1:t<.62?2:t<.72?3:t<.95?4:5;ghost=f===3||f===4}}
  else if(h.moving&&D8){const ph=h.walk*.8/6,TAU=6.2832;row=h.dir;sx=1;
    if(h.run){img=SPR.h3correr;const u=(ph*12)%12;f=Math.floor(u);const con=.5+.5*Math.cos(TAU*u/6),lag=Math.cos(TAU*(u-.9)/6);
      bob=8*con-3;hb=2.5*lag;lean=.2*DS;sway=3*Math.sin(TAU*u/12)*DS;lift=-5*(1-con);shad=.82+.18*con;var stp=Math.floor(u/6)}
    else if(SPR.h4lado&&h.dir!==0&&h.dir!==4){   /* andar de lado novo (espada nas costas, braços balançando, cabeça sobe e desce) */
      img=SPR.h4lado;row=0;sx=h.dir>4?-1:1;const u=(ph*8)%8;f=Math.floor(u);
      hb=.7*Math.cos(TAU*(u-.7)/4);lean=.03;var stp=Math.floor(u/4)}
    else{img=SPR.h3andar;const u=(ph*10)%10;f=Math.floor(u);const a0=WCON[f],a1=WCON[(f+1)%10],con=a0+(a1-a0)*(u-f),u2=(u+9.3)%10,b0=WCON[Math.floor(u2)],b1=WCON[(Math.floor(u2)+1)%10],lag=b0+(b1-b0)*(u2-Math.floor(u2));
      bob=5*con-2;hb=1.6*(lag-.5);lean=.05*DS;sway=2*Math.sin(TAU*u/10)*DS;var stp=Math.floor((u+1)/5)%2}
    if(stp!==h.lastStep){h.lastStep=stp;const fx2=px-h.face*6*s;for(let q=0;q<(h.run?8:4);q++)parts.push(P(fx2+rand(-6,6)*s,py-rand(0,3),rand(-30,30)-h.face*(h.run?50:20),rand(-40,-10),rand(.3,.55),rand(2.5,4.5)*s,'#e9dcc0',60,true));play('step')}}
  else if(h.moving){const ph=h.walk*.8,i=Math.floor(ph)%6,TAU=6.2832;
    let off=.5;
    if(h.run&&!h.back){img=SPR.h2acao;f=i;off=2.5}else{img=SPR.h2mov;f=(h.back?18:12)+i}
    const con=.5+.5*Math.cos(TAU*(ph-off)/3),lag=Math.cos(TAU*(ph-off-.45)/3);
    if(h.run){bob=9*con-3;hb=3*lag;lean=h.back?.1:.2;sway=4*Math.sin(TAU*(ph-off)/6);lift=-6*(1-con);shad=.8+.2*con}
    else{bob=5*con-2;hb=1.8*lag;lean=.05;sway=2.5*Math.sin(TAU*(ph-off)/6)}
    const step=Math.floor((ph-off+1.5)/3);if(step!==h.lastStep){h.lastStep=step;const fx2=px-h.face*6*s;for(let q=0;q<(h.run?8:4);q++)parts.push(P(fx2+rand(-6,6)*s,py-rand(0,3),rand(-30,30)-h.face*(h.run?50:20),rand(-40,-10),rand(.3,.55),rand(2.5,4.5)*s,'#e9dcc0',60,true));play('step')}}
  else if(h.pot>0){img=SPR.h2extra;f=12+prog(.9-h.pot,.9)}
  else if(h.vict>0){img=SPR.h2acao;f=18+Math.floor(T*7)%6}
  else if(D8){img=SPR.h3parado;row=h.dir;sx=1;f=Math.floor(T*7)%8;bob=.8*Math.sin(T*2.6);hb=.4*Math.sin(T*2.6-.8)}
  else{img=SPR.h2mov;f=(h.back?6:0)+Math.floor(T*6)%6;bob=1.3*Math.sin(T*2.6);hb=.6*Math.sin(T*2.6-.8)}
  if(!img)return drawHeroSpr(px,py,s);
  cx.fillStyle='rgba(20,30,60,.32)';cx.beginPath();cx.ellipse(px,py,22*s*shad,7*s*shad,0,0,7);cx.fill();
  if(G.weapon||awaken>0){cx.globalCompositeOperation='lighter';glow(px,py-40*s,(awaken>0?90:40)*s,GOLD,awaken>0?.5:.18);cx.globalCompositeOperation='source-over'}
  const deform=!calm&&(bob||hb||lean||sway);
  const DX=y=>lean*FT[y]+sway*WT[y],DY=y=>bob*WT[y]+hb*WH[y];
  const srcY=row*250;
  const blit=(src,srcX,dx,alpha,mode,sy0=srcY)=>{cx.save();cx.globalAlpha=alpha;if(mode)cx.globalCompositeOperation=mode;
    cx.translate(px+dx,py+lift*k);cx.scale(sx*k,k);cx.translate(-150,-232);
    if(!deform){cx.drawImage(src,srcX,sy0,300,250,0,0,300,250);cx.restore();return}
    const yb=HIP+10;cx.drawImage(src,srcX,sy0+yb,300,250-yb,0,yb,300,250-yb);
    for(let y0=yb-6;y0>-6;y0-=6){const a=Math.max(0,y0),b=y0+6,hS=b-a;if(hS<=0)continue;
      const xt=DX(a),xb=DX(b),yt=DY(a),ybb=DY(b),cc=(xb-xt)/hS,d=1+(ybb-yt)/hS;
      cx.save();cx.transform(1,0,cc,d,xt-cc*a,yt-(d-1)*a);cx.drawImage(src,srcX,sy0+a,300,hS+2,0,a,300,hS+2);cx.restore()}
    cx.restore()};
  if(ghost&&!calm){blit(img,f*300,-16*s*h.face,.2,'lighter');blit(img,f*300,-8*s*h.face,.28,'lighter')}
  const blink=h.hurt>0&&Math.floor(h.hurt*30)%2;
  blit(img,f*300,0,1,null);
  if(blink||h.hurt>.2){tmpG.clearRect(0,0,300,250);tmpG.globalCompositeOperation='source-over';tmpG.drawImage(img,f*300,srcY,300,250,0,0,300,250);tmpG.globalCompositeOperation='source-in';tmpG.fillStyle='#fff';tmpG.fillRect(0,0,300,250);
    blit(tmpC,0,0,blink?.85:.45,null,0)}}

/* ---------- Ren no estilo vetor (lote8): 2 diagonais (frente/costas), espelhadas para a esquerda ----------
   linhas: 0 parado, 1 andar, 2 correr, 3 golpe1, 4 golpe2, 5 giro, 6 estocada, 7 dano/derrota, 8 poção, 9 vitória, 10 poder (só frente)
   células 320x300, pés na linha 270, corpo em pé com 200 de altura */
/* Ren vetor: não carregado (o herói 3D substitui) */
const tmp5=document.createElement('canvas');tmp5.width=320;tmp5.height=300;const tmp5g=tmp5.getContext('2d');
function brilhoEspada(px,py,s,face,n,cor){for(let q=0;q<n;q++)parts.push(P(px+face*rand(8,26)*s,py-rand(50,80)*s,rand(-60,60),rand(-90,-20),rand(.3,.6),rand(2,4.5)*s,cor||(Math.random()<.5?GOLD:'#bfefff'),-30))}
function drawHero5(px,py,s){
  const h=hero,T=now(),k=112*s/200,sdy=py-lastHY,sdx=px-lastHX;lastHX=px;lastHY=py;
  if(h.moving&&Math.abs(sdy)>.15&&Math.abs(sdy)>Math.abs(sdx)*.25)h.back=sdy<0;
  const c=h.clip,atk=c&&c.name!=='hurt';let row=0,f=0,usaF=false;
  const lin=(t,d,n=8)=>Math.min(n-1,Math.floor(clamp(t/d,0,.999)*n));
  // espada de luz: surge num brilho no começo do golpe e se desfaz em faíscas no fim
  if(c!==h._clip5){if(atk&&!calm)brilhoEspada(px,py,s,h.face,10);else if(!c&&h._atk5&&!calm)brilhoEspada(px,py,s,h.face,7,'#bfefff');h._clip5=c;h._atk5=atk}
  if(h.dead>0){row=7;const p=1-h.dead/1.9;f=p<.08?1:Math.min(7,2+Math.floor(p/.7*6))}
  else if(c&&c.name==='hurt'){row=7;f=c.t<.12?0:1}
  else if(c){const t=c.t,hit=c.c.hitAt??.15,d=c.c.dur;
    if(c.name==='slash'){row=3;f=t<hit*.4?0:t<hit*.8?1:t<hit?2:t<hit+.05?3:t<hit+.1?4:5+lin(t-hit-.1,d-hit-.1,3)}
    else if(c.name==='slash2'){row=4;f=t<hit*.33?0:t<hit*.66?1:t<hit-.01?2:t<hit+.04?3:t<hit+.1?4:5+lin(t-hit-.1,d-hit-.1,3)}
    else if(c.name==='spin'){row=5;f=lin(t,d)}
    else if(c.name==='thrust'){row=6;f=t<.07?0:t<.14?1:t<hit?2:t<hit+.06?3:t<hit+.12?4:5+lin(t-hit-.12,d-hit-.12,3)}
    else if(c.name==='cast'){row=10;usaF=true;f=t<.25?0:t<.45?1:t<.58?2:t<hit?3:t<hit+.08?4:t<hit+.18?5:t<.95?6:7}}
  else if(h.moving){const u=(h.walk*.8/6*8)%8;f=Math.floor(u);row=h.run?2:1;
    const stp=Math.floor(u/4);if(stp!==h.lastStep){h.lastStep=stp;const fx2=px-h.face*6*s;for(let q=0;q<(h.run?8:4);q++)parts.push(P(fx2+rand(-6,6)*s,py-rand(0,3),rand(-30,30)-h.face*(h.run?50:20),rand(-40,-10),rand(.3,.55),rand(2.5,4.5)*s,'#e9dcc0',60,true));play('step')}}
  else if(h.pot>0){row=8;f=lin(.9-h.pot,.9)}
  else if(h.vict>0){row=9;f=Math.min(7,Math.floor((1.5-h.vict)/1.2*8))}
  else{row=0;f=Math.floor(T*7)%8}
  const img=(h.back&&!usaF)?SPR.renC:SPR.renF;
  cx.fillStyle='rgba(20,30,60,.3)';cx.beginPath();cx.ellipse(px,py,24*s,8*s,0,0,7);cx.fill();
  if(G.weapon||awaken>0){cx.globalCompositeOperation='lighter';glow(px,py-50*s,(awaken>0?95:42)*s,GOLD,awaken>0?.5:.16);cx.globalCompositeOperation='source-over'}
  const sx=f*320,sy=row*300;
  cx.save();cx.translate(px,py);cx.scale(h.face*k,k);cx.drawImage(img,sx,sy,320,300,-160,-270,320,300);
  const blink=h.hurt>0&&Math.floor(h.hurt*30)%2;
  if(blink||h.hurt>.2){tmp5g.clearRect(0,0,320,300);tmp5g.globalCompositeOperation='source-over';tmp5g.drawImage(img,sx,sy,320,300,0,0,320,300);tmp5g.globalCompositeOperation='source-in';tmp5g.fillStyle='#fff';tmp5g.fillRect(0,0,320,300);
    cx.globalAlpha=blink?.8:.4;cx.drawImage(tmp5,-160,-270)}
  cx.restore()}

/* ---------- TESTE: esqueleto do herói (os movimentos por código) vestido com as peças da bancada ----------
   coordenadas em pixels das peças originais; as imagens estão reduzidas pela metade (desenho com o dobro) */
if(false)for(const n of ['SE','NE','t1','t6','arm','right','left','cape','scarf','sword'])loadSpr('p_'+n,'img/pecas/ren_'+n+'.webp');
const PJ={
  perna:{img:'right',hip:[62.3,26],knee:[62.3,149]},
  pernaT:{img:'left',flip:1,hip:[115.7,26],knee:[115.7,164.5]},
  braco:{img:'arm',flip:1,sh:[98,44],el:[57,143],hand:[70,248]},   // peças desenhadas para a esquerda: espelhadas
  tronco:{img:'t1',hip:[118,238],neck:[112,40],shF:[48,108],shB:[180,95]},
  troncoC:{img:'t6',hip:[80,238],neck:[85,40],shF:[118,108],shB:[30,100]},
  cabeca:{img:'SE',neck:[190,282]},cabecaC:{img:'NE',neck:[150,282]},
  capa:{img:'cape',top:[187,12]},cachecol:{img:'scarf',no:[325,62]},espada:{img:'sword',grip:[80,112]}
};
function pecaReg(img,sx,sy,sw,sh,jx,jy,flip){const I=SPR['p_'+img];if(!I)return;if(flip){cx.save();cx.scale(-1,1)}cx.drawImage(I,sx/2,sy/2,sw/2,sh/2,sx-jx,sy-jy,sw,sh);if(flip)cx.restore()}
function pecaToda(img,jx,jy,esc=1){const I=SPR['p_'+img];if(I)cx.drawImage(I,-jx*esc,-jy*esc,I.width*2*esc,I.height*2*esc)}
/* osso em 2 partes (coxa/canela ou braço/antebraço) a partir de uma imagem com a junta no meio */
function osso2(P,a1,a2,j0,j1,fim,naMao){const I=SPR['p_'+P.img];if(!I)return;const W=I.width*2,H=I.height*2,fl=P.flip?-1:1;
  const r1=fl*Math.atan2(P[j1][0]-P[j0][0],P[j1][1]-P[j0][1]),L1=Math.hypot(P[j1][0]-P[j0][0],P[j1][1]-P[j0][1]);
  cx.save();cx.rotate(-a1);cx.save();cx.rotate(r1);pecaReg(P.img,0,0,W,P[j1][1]+10,P[j0][0],P[j0][1],P.flip);cx.restore();
  cx.translate(0,L1);cx.rotate(-a2);
  const r2=fim?fl*Math.atan2(P[fim][0]-P[j1][0],P[fim][1]-P[j1][1]):0;
  cx.save();cx.rotate(r2);pecaReg(P.img,0,P[j1][1]-14,W,H-(P[j1][1]-14),P[j1][0],P[j1][1],P.flip);cx.restore();
  if(naMao&&fim){cx.translate(0,Math.hypot(P[fim][0]-P[j1][0],P[fim][1]-P[j1][1]));naMao()}
  cx.restore()}
function drawHero7(px,py,s){
  const h=hero,Q=h.pose,T=now(),U=s*100/760,costas=!!h.back;
  let sx=h.face;
  if(h.clip&&h.clip.name==='spin'){const p=clamp((h.clip.t-.1)/.3,0,1);let c=Math.cos(p*6.283);if(Math.abs(c)<.12)c=c<0?-.12:.12;sx*=c}
  const shd=1/(1-Q.lift/90);cx.fillStyle='rgba(20,40,30,.32)';cx.beginPath();cx.ellipse(px,py,22*s/shd,7*s/shd,0,0,7);cx.fill();
  if(G.weapon||awaken>0){cx.globalCompositeOperation='lighter';glow(px,py-46*s,(awaken>0?95:40)*s,GOLD,awaken>0?.5:.16);cx.globalCompositeOperation='source-over'}
  cx.save();cx.translate(px,py+Q.lift*s);cx.scale(sx*U,U);
  const TR=costas?PJ.troncoC:PJ.tronco,CB=costas?PJ.cabecaC:PJ.cabeca,hipY=-262+Q.hipY*10;
  const flow=Math.sin(T*5)*.06+(h.moving?.25:0)+(h.clip?.15:0);
  const emTronco=(x,y)=>{cx.translate(0,hipY);cx.rotate(Q.lean);cx.translate(x-TR.hip[0],y-TR.hip[1])};
  const espadaOn=h.clip&&h.clip.name!=='hurt'||awaken>0;
  // capa e cachecol atrás
  cx.save();emTronco(TR.neck[0]-55,TR.neck[1]+55);cx.rotate(.12+flow*.7);pecaToda('cape',187,12,.95);cx.restore();
  cx.save();emTronco(TR.neck[0]-10,TR.neck[1]+30);cx.rotate(-.15+flow*.8+Math.sin(T*7)*.05);pecaToda('scarf',325,62,.62);cx.restore();
  // braço de trás e perna de trás
  cx.save();emTronco(TR.shB[0],TR.shB[1]);osso2(PJ.braco,Q.uaB,Q.faB,'sh','el','hand');cx.restore();
  cx.save();cx.translate(-16,hipY);osso2(PJ.pernaT,Q.thB,Q.shB,'hip','knee');cx.restore();
  // tronco, perna da frente, cabeça
  cx.save();cx.translate(0,hipY);cx.rotate(Q.lean);pecaToda(TR.img,TR.hip[0],TR.hip[1]);cx.restore();
  cx.save();cx.translate(16,hipY);osso2(PJ.perna,Q.thF,Q.shF,'hip','knee');cx.restore();
  cx.save();emTronco(TR.neck[0],TR.neck[1]);cx.rotate(Q.head);pecaToda(CB.img,CB.neck[0],CB.neck[1]);cx.restore();
  // braço da frente com a espada (a espada só aparece nos golpes)
  cx.save();emTronco(TR.shF[0],TR.shF[1]);
  osso2(PJ.braco,Q.uaF,Q.faF,'sh','el','hand',espadaOn?()=>{cx.rotate(-Q.sw);cx.rotate(Math.PI/2);
    if(!calm){cx.globalCompositeOperation='lighter';cx.globalAlpha=.5;pecaToda('sword',80,112,.62);cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
    pecaToda('sword',80,112,.6)}:null);
  cx.restore();
  cx.restore()}

/* ---------- herói 3D: modelo do Tripo renderizado no Blender (arte/blender), 8 direções de verdade ----------
   folhas em img/h3d/<animação>.webp: linhas = direções (S, SE, E, NE, N, NW, W, SW), colunas = quadros, células 256x256,
   pés no ponto (128,231), personagem em pé com ~183 px de altura (câmera a 22 graus, cabeça levantada) */
const H3D={parado:16,andar:16,correr:16,golpe:8,dano:6,queda:8,comemora:8,mergulho:8};
for(const n in H3D)loadSpr('h3d_'+n,'img/h3d/'+n+'.webp');
const h3dTmp=document.createElement('canvas');h3dTmp.width=h3dTmp.height=256;const h3dTg=h3dTmp.getContext('2d');
function dirTela8(dx,dy){return((Math.round((90-Math.atan2(dy,dx)*57.2958)/45)%8)+8)%8}
function drawHero8(px,py,s){
  const h=hero,T=now(),k=104*s/183,AY=231,sdy=py-lastHY,sdx=px-lastHX;lastHX=px;lastHY=py;
  h.svx=(h.svx||0)*.7+sdx*.3;h.svy=(h.svy||0)*.7+sdy*.3;if(h.dir===undefined)h.dir=0;
  const c=h.clip,atk=c&&c.name!=='hurt';
  if(h.moving&&Math.hypot(h.svx,h.svy)>.3)h.dir=dirTela8(h.svx,h.svy);
  else if(atk&&h.target&&!h.target.dead)h.dir=dirTela8(isoX(h.target.x,h.target.y)-isoX(h.x,h.y),isoY(h.target.x,h.target.y)-isoY(h.x,h.y));
  else if(!h.moving&&(h.face!==h._f8||!!h.back!==h._b8)){const df=[0,1,1,1,0,-1,-1,-1][h.dir],db=h.dir>=3&&h.dir<=5;if((df&&df!==h.face)||db!==!!h.back)h.dir=h.face>0?(h.back?3:1):(h.back?5:7)}
  h._f8=h.face;h._b8=!!h.back;
  const lin=(t,dur,n)=>Math.min(n-1,Math.floor(clamp(t/dur,0,.999)*n));
  let a='parado',f=0,d=h.dir;
  if(h.dead>0){a='queda';f=Math.min(7,Math.floor((1-h.dead/1.9)/.75*8))}
  else if(c&&c.name==='hurt'){a='dano';f=lin(c.t,c.c.dur,6)}
  else if(c&&c.name==='spin'){a='golpe';f=lin(c.t,c.c.dur,8);d=(h.dir+Math.floor(clamp(c.t/c.c.dur,0,.999)*8))%8}   // giro: passa pelas 8 direções
  else if(c&&c.name==='thrust'){a='mergulho';f=lin(c.t,c.c.dur,8)}
  else if(c&&c.name==='cast'){a='comemora';f=lin(c.t,c.c.dur,8)}
  else if(atk){a='golpe';f=lin(c.t,c.c.dur,8)}
  else if(h.moving){a=h.run?'correr':'andar';f=Math.floor(h.walk*.8/10*16)%16}   // 16 quadros = 1 ciclo de 2 passos
  else if(h.vict>0){a='comemora';f=lin(1.5-h.vict,1.5,8)}
  else{a='parado';f=Math.floor(T*9)%16}
  if((a==='andar'||a==='correr')&&f!==h._pf8&&(f===0||f===8)){for(let q=0;q<(h.run?8:4);q++)parts.push(P(px+rand(-8,8)*s,py-rand(0,3),rand(-30,30),rand(-40,-10),rand(.3,.55),rand(2.5,4.5)*s,'#e9dcc0',60,true));play('step')}
  h._pf8=f;
  if(c!==h._clip8){if(atk&&!calm)brilhoEspada(px,py,s,h.face,8,'#c9a6ff');h._clip8=c}
  const img=SPR['h3d_'+a]||SPR.h3d_parado;
  cx.fillStyle='rgba(20,30,60,.3)';cx.beginPath();cx.ellipse(px,py,22*s,7*s,0,0,7);cx.fill();
  if(G.weapon||awaken>0){cx.globalCompositeOperation='lighter';glow(px,py-50*s,(awaken>0?95:40)*s,GOLD,awaken>0?.5:.16);cx.globalCompositeOperation='source-over'}
  cx.drawImage(img,f*256,d*256,256,256,px-128*k,py-AY*k,256*k,256*k);
  const blink=h.hurt>0&&Math.floor(h.hurt*30)%2;
  if(blink||h.hurt>.2){h3dTg.globalCompositeOperation='source-over';h3dTg.clearRect(0,0,256,256);h3dTg.drawImage(img,f*256,d*256,256,256,0,0,256,256);
    h3dTg.globalCompositeOperation='source-in';h3dTg.fillStyle='#fff';h3dTg.fillRect(0,0,256,256);
    cx.save();cx.globalAlpha=blink?.8:.4;cx.drawImage(h3dTmp,px-128*k,py-AY*k,256*k,256*k);cx.restore()}}
