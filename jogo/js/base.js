/* Rank Zero — base: tela, utilitários, cores, sons.
   Os arquivos js/ são scripts comuns carregados em ordem e compartilham o escopo global. */
'use strict';
const $=s=>document.querySelector(s);
const cv=$('#cv'),cx=cv.getContext('2d');
let W=0,H=0,DPR=1,Z=1,TW=64,TH=32,camX=0,camY=0;
const rand=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rand(a,b+1));
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const now=()=>performance.now()/1000;
const GOLD='#ffc83d',CYAN='#7fe9ff',RED='#ff4d6d',VIO='#b05cff',PINK='#ff7ad9',WHITE='#fff6e0',OUT='#1d1838';
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let awaken=0;
const isoX=(x,y)=>(x-y)*TW/2,isoY=(x,y)=>(x+y)*TH/2;
function seeded(s){return ()=>(s=(s*16807)%2147483647)/2147483647}

/* ---------- som ---------- */
let ac=null,master=null,nbuf=null,muted=false;
function audio(){
  if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.45;master.connect(ac.destination);
    nbuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}catch(e){ac=null}}
  if(ac&&ac.state==='suspended')ac.resume().catch(()=>{});
}
function tone(type,f0,f1,dur,vol,delay=0){
  const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();
  o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.05);
}
function noise(dur,vol,f0,f1,q=1,delay=0){
  const t=ac.currentTime+delay,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
  s.buffer=nbuf;f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+dur+.05);
}
const SFX={
  swing(){noise(.13,.3,3800,700,.9)},
  hit(c){tone('sine',170,45,.16,.55);noise(.07,.35,2600,1100,1.2);if(c){tone('square',990,495,.14,.1);tone('triangle',1480,1480,.12,.08,.03)}},
  kill(){tone('square',520,90,.25,.12);noise(.25,.3,1600,250,.7);tone('triangle',1320,1980,.09,.07,.12);tone('triangle',1760,2640,.09,.06,.2)},
  ring(){noise(.36,.4,6000,500,.6);tone('triangle',660,1320,.22,.12);tone('sine',110,50,.3,.4)},
  beam(){tone('sawtooth',220,880,.38,.14);tone('sine',440,1760,.42,.12);noise(.45,.18,7000,1800,.5)},
  charge(){tone('sine',200,800,.5,.12);noise(.5,.1,1000,6000,.6)},
  awaken(){tone('sine',90,28,1.4,.7);noise(1.1,.28,8000,250,.4);[523,659,784,1047,1319].forEach((f,i)=>tone('triangle',f,f,1,.09,i*.07))},
  lvl(){[523,659,784,1047,1319,1568].forEach((f,i)=>tone('square',f,f,.2,.07,i*.065))},
  hurt(){tone('square',150,70,.14,.12);noise(.08,.15,900,400,1)},
  xp(){tone('triangle',1400,2100,.07,.05)},
  smash(){tone('sine',90,35,.3,.5);noise(.2,.3,500,120,.8)}
};
function play(n,a){if(ac&&!muted)try{SFX[n](a)}catch(e){}}

/* ---------- brilho ---------- */
const gc={};
function sprite(col){let c=gc[col];if(c)return c;c=document.createElement('canvas');c.width=c.height=64;
  const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,col);gr.addColorStop(.22,col+'bb');gr.addColorStop(.55,col+'26');gr.addColorStop(1,col+'00');
  g.fillStyle=gr;g.fillRect(0,0,64,64);return gc[col]=c}
function glow(x,y,r,col,a=1){if(r<=0)return;cx.globalAlpha=clamp(a,0,1);cx.drawImage(sprite(col),x-r,y-r,r*2,r*2);cx.globalAlpha=1}
function line(x0,y0,x1,y1){cx.beginPath();cx.moveTo(x0,y0);cx.lineTo(x1,y1);cx.stroke()}

SFX.coin=function(){tone('triangle',1568,2093,.08,.06);tone('triangle',2093,2637,.1,.05,.06)};
SFX.potion=function(){[523,784,1047].forEach((f,i)=>tone('sine',f,f*1.5,.18,.08,i*.06));noise(.3,.08,2000,6000,.5)};
SFX.talk=function(){[660,880,740].forEach((f,i)=>tone('square',f,f,.05,.04,i*.06))};
SFX.portal=function(){tone('sine',200,60,.9,.3);noise(.9,.2,3000,200,.5);[392,330,262].forEach((f,i)=>tone('triangle',f,f,.25,.07,i*.12))};
SFX.boss=function(){tone('sawtooth',70,40,1.4,.25);tone('sine',55,30,1.6,.5);noise(1.2,.2,300,80,.6)};
SFX.warn=function(){tone('square',440,440,.08,.05);tone('square',440,440,.08,.05,.15)};
SFX.quest=function(){[523,659,784,1047].forEach((f,i)=>tone('triangle',f,f,.25,.08,i*.09))};
SFX.ui=function(){tone('triangle',900,1200,.05,.05)};
SFX.blip=function(f){const v=f*(0.94+Math.random()*.12);tone(f<250?'sawtooth':'square',v,v*.92,.045,f<250?.035:.022)};
SFX.step=function(){noise(.05,.05,900,500,1.5)};
