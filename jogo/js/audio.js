'use strict';
/* Rank Zero vitrine: sons gerados na hora (Web Audio), sem arquivos.
   Moeda sobe de tom quando você pega várias seguidas; golpe tem peso; cada raridade
   de equipamento tem o próprio som de queda, do "tic" do comum ao estrondo do lendário. */
const AU={ctx:null,master:null,on:true,last:{},coinN:0,coinT:0};
try{AU.on=localStorage.getItem('rz_som')!=='off'}catch(e){}
function auInit(){if(AU.ctx){if(AU.ctx.state==='suspended')AU.ctx.resume();return}
 const C=window.AudioContext||window.webkitAudioContext;if(!C)return;AU.ctx=new C();AU.master=AU.ctx.createGain();AU.master.gain.value=AU.on?.55:0;
 /* um eco curto dá brilho aos sons de raridade alta */
 AU.dly=AU.ctx.createDelay(1);AU.dly.delayTime.value=.13;AU.fb=AU.ctx.createGain();AU.fb.gain.value=.32;AU.wet=AU.ctx.createGain();AU.wet.gain.value=.5;
 AU.dly.connect(AU.fb);AU.fb.connect(AU.dly);AU.dly.connect(AU.wet);AU.wet.connect(AU.master);AU.master.connect(AU.ctx.destination)}
for(const ev of['pointerdown','keydown','touchstart'])addEventListener(ev,auInit,{passive:true});
function auSet(on){AU.on=on;try{localStorage.setItem('rz_som',on?'on':'off')}catch(e){}if(AU.master)AU.master.gain.value=on?.55:0}
/* uma nota: tipo de onda, frequência (pode deslizar), volume, ataque e queda */
function tone(f,o={}){const A=AU.ctx;if(!A)return;const t=A.currentTime+(o.at||0),os=A.createOscillator(),g=A.createGain();os.type=o.w||'sine';
 os.frequency.setValueAtTime(f,t);if(o.to)os.frequency.exponentialRampToValueAtTime(Math.max(20,o.to),t+(o.sl||o.d||.2));
 const v=o.v??.3,a=o.a??.005,d=o.d??.18;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+a+d);
 os.connect(g);g.connect(AU.master);if(o.echo)g.connect(AU.dly);os.start(t);os.stop(t+a+d+.05)}
function noise(o={}){const A=AU.ctx;if(!A)return;const t=A.currentTime+(o.at||0),d=o.d??.12,n=Math.ceil(A.sampleRate*(d+.05)),b=A.createBuffer(1,n,A.sampleRate),D=b.getChannelData(0);
 for(let i=0;i<n;i++)D[i]=Math.random()*2-1;const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=b;f.type=o.ft||'lowpass';f.frequency.setValueAtTime(o.f||1800,t);if(o.fto)f.frequency.exponentialRampToValueAtTime(o.fto,t+d);
 g.gain.setValueAtTime(o.v??.25,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f);f.connect(g);g.connect(AU.master);s.start(t);s.stop(t+d+.05)}
const NOTE=n=>440*Math.pow(2,(n-69)/12);
/* sons do jogo; o mesmo som não repete em menos de "gap" segundos */
const SND={
 coin:()=>{const k=Math.min(AU.coinN,10),b=NOTE(84+k);tone(b,{w:'square',v:.07,d:.06});tone(b*1.335,{w:'square',v:.07,d:.16,at:.05,echo:1})},
 hit:()=>{noise({f:2400,fto:300,d:.07,v:.22});tone(150,{w:'triangle',to:55,v:.32,d:.09})},
 crit:()=>{noise({f:5000,fto:500,d:.1,v:.28});tone(190,{w:'triangle',to:50,v:.4,d:.14});tone(NOTE(88),{w:'square',v:.05,d:.08,at:.02})},
 kill:()=>{tone(520,{w:'sine',to:90,v:.25,d:.16});noise({f:900,fto:200,d:.15,v:.16,at:.02});tone(NOTE(79),{w:'triangle',v:.08,d:.12,at:.07})},
 hurt:()=>{tone(110,{w:'sawtooth',to:60,v:.2,d:.16});noise({f:700,d:.1,v:.15})},
 cast:()=>{noise({ft:'bandpass',f:500,fto:3000,d:.22,v:.18});tone(NOTE(72),{w:'triangle',to:NOTE(84),v:.08,d:.18})},
 pot:()=>{for(let i=0;i<4;i++)tone(300+i*90,{w:'sine',to:500+i*120,v:.1,d:.07,at:i*.06})},
 pick:()=>{noise({f:1200,d:.06,v:.12});tone(NOTE(76),{w:'triangle',v:.12,d:.1,at:.03});tone(NOTE(83),{w:'triangle',v:.1,d:.14,at:.08})},
 door:()=>{noise({f:300,fto:80,d:.5,v:.3});tone(70,{w:'sawtooth',to:45,v:.12,d:.45})},
 boom:()=>{noise({f:900,fto:60,d:.35,v:.35});tone(90,{w:'sine',to:35,v:.45,d:.32})},
 lvl:()=>{[72,76,79,84].forEach((n,i)=>tone(NOTE(n),{w:'square',v:.08,d:.2,at:i*.09,echo:1}));tone(NOTE(88),{w:'triangle',v:.14,d:.7,at:.38,echo:1})},
 chest:()=>{noise({f:600,fto:200,d:.25,v:.2});[67,71,74,79,83].forEach((n,i)=>tone(NOTE(n),{w:'triangle',v:.12,d:.3,at:.15+i*.07,echo:1}))},
 boss:()=>{for(let i=0;i<3;i++){tone(NOTE(45),{w:'sawtooth',v:.16,d:.32,at:i*.42});tone(NOTE(46),{w:'sawtooth',v:.12,d:.32,at:i*.42+.02})}tone(55,{w:'sine',to:30,v:.4,d:1.2})},
 mini:()=>{for(let i=0;i<2;i++)tone(NOTE(57),{w:'square',v:.1,d:.18,at:i*.26});tone(NOTE(52),{w:'triangle',v:.12,d:.4,at:.5})},
 win:()=>{[60,64,67,72,76,79,84].forEach((n,i)=>tone(NOTE(n),{w:'square',v:.07,d:.25,at:i*.07,echo:1}));tone(NOTE(84),{w:'triangle',v:.16,d:1.1,at:.5,echo:1})},
 rift:()=>{noise({f:2000,fto:40,d:2.2,v:.35});tone(220,{w:'sawtooth',to:30,v:.25,d:2.2});[84,79,76,72,67].forEach((n,i)=>tone(NOTE(n),{w:'sine',v:.1,d:.5,at:1.6+i*.1,echo:1}))},
 /* quedas de equipamento, uma por raridade */
 drop0:()=>{tone(NOTE(60),{w:'triangle',v:.14,d:.08});noise({f:1500,d:.05,v:.08})},
 drop1:()=>{tone(NOTE(79),{w:'triangle',v:.16,d:.25,echo:1})},
 drop2:()=>{tone(NOTE(81),{w:'sine',v:.18,d:.3,echo:1});tone(NOTE(88),{w:'sine',v:.16,d:.4,at:.09,echo:1});noise({ft:'highpass',f:6000,d:.25,v:.05,at:.05})},
 drop3:()=>{[74,78,81,86].forEach((n,i)=>tone(NOTE(n),{w:'triangle',v:.15,d:.45,at:i*.08,echo:1}));noise({ft:'highpass',f:7000,d:.6,v:.06,at:.1})},
 drop4:()=>{tone(55,{w:'sine',to:40,v:.45,d:.6});noise({f:500,fto:60,d:.4,v:.22});
  [72,76,79,84,88,91].forEach((n,i)=>tone(NOTE(n),{w:'square',v:.07,d:.5,at:.12+i*.07,echo:1}));[84,88,91].forEach(n=>tone(NOTE(n),{w:'triangle',v:.1,d:1.4,at:.6,echo:1}));noise({ft:'highpass',f:8000,d:1.2,v:.07,at:.5})}};
const GAP={hit:.05,crit:.05,coin:.035,kill:.06,hurt:.1,drop0:.05,drop1:.05,pick:.05,boom:.08};
function snd(k){if(!AU.on||!AU.ctx||AU.ctx.state!=='running')return;const now=AU.ctx.currentTime;if(now-(AU.last[k]||-9)<(GAP[k]??.02))return;AU.last[k]=now;
 if(k==='coin'){AU.coinN=now-AU.coinT<.6?AU.coinN+1:0;AU.coinT=now}try{SND[k]()}catch(e){}}
