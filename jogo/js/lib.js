'use strict';
/* Rank Zero: personagens montados com a biblioteca de peças do Estúdio de sprites.
   Cada peça é uma folha PNG (uma linha por direção: frente, costas, direita) e o
   manifesto diz a ordem das camadas. O quadro do estúdio tem o pivô em (32, 58);
   o jogo usa (32, 56), então cada quadro sobe 2 px ao ser montado. */
const LIB={img:{},ready:false};
const LIB_DY=DOY-LIBM.quadro.pivo.y;
const LIB_P={};for(const p of LIBM.pecas)LIB_P[p.id]=p;
/* estilo do ataque e tipo de combate de cada arma */
/* range: alcance em px; aspd: segundos entre ataques; mult: dano; area: o golpe pega quem estiver perto do alvo */
const LIB_W={pl_espada:{est:'leve',kind:'sword',range:22,aspd:.62,mult:1,kb:12},pl_espadao:{est:'pesada',kind:'sword',range:26,aspd:1.05,mult:1.9,kb:35,area:30},
 pl_arco:{est:'arco',kind:'bow',range:140,aspd:.8,mult:1},pl_cajado:{est:'magia',kind:'staff',range:115,aspd:1.2,mult:1.3}};
function loadLib(onStep){const files=new Set();for(const p of LIBM.pecas)for(const k in p.folhas)files.add(p.folhas[k].arquivo);
 let done=0;const all=[...files];
 return Promise.all(all.map(f=>new Promise((ok,bad)=>{const im=new Image();im.onload=()=>{LIB.img[f]=im;done++;onStep&&onStep(done/all.length);ok()};im.onerror=()=>bad(new Error('Não abriu '+f));im.src='lib/'+f}))).then(()=>{LIB.ready=true})}
function libStyle(pecas){const w=pecas.weapon,st=LIBM.estilos[(LIB_W[w]||{}).est||'leve']||{default:'leve'};return a=>st[a]||st.default}
/* folha da peça para a animação, na ordem de busca do manifesto: A@E, A, A@leve */
function libSheet(pid,anim,est){const f=LIB_P[pid]?.folhas;if(!f)return null;
 for(const k of[anim+'@'+est,anim,anim+'@leve'])if(f[k])return{im:LIB.img[f[k].arquivo],file:f[k].arquivo,n:f[k].quadros};
 return f.idle?{im:LIB.img[f.idle.arquivo],file:f.idle.arquivo,n:1,still:1}:null}
/* ---------- troca de cor das peças ----------
   Gira o matiz da peça inteira em volta da cor dominante dela, então os detalhes
   (fivelas, bordados) mudam junto e continuam combinando. Cinzas e metais ficam.
   No corpo (manequim) só mudam as cores do grupo "olhos" do manifesto. */
const LIB_TONS=[{n:'Original'},{n:'Vermelho',h:2},{n:'Laranja',h:26},{n:'Dourado',h:46},{n:'Verde',h:118},{n:'Turquesa',h:176},{n:'Azul',h:218},{n:'Roxo',h:272},{n:'Rosa',h:326},{n:'Preto',dark:1},{n:'Branco',light:1}];
function rgb2hsl(r,g,b){r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2;if(M===m)return[0,0,l];const d=M-m,s=l>.5?d/(2-M-m):d/(M+m);
 const h=M===r?((g-b)/d+(g<b?6:0)):M===g?(b-r)/d+2:(r-g)/d+4;return[h*60,s,l]}
function hsl2rgb(h,s,l){h=((h%360)+360)%360/360;if(!s){const v=Math.round(l*255);return[v,v,v]}const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q,f=t=>{t=(t+1)%1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p};
 return[f(h+1/3),f(h),f(h-1/3)].map(v=>Math.round(v*255))}
const LIB_HUE={},LIB_TC={};
function pieceHue(pid){if(pid in LIB_HUE)return LIB_HUE[pid];const f=LIB_P[pid].folhas,k=f.idle?'idle':Object.keys(f)[0],im=LIB.img[f[k].arquivo],c=mk(im.width,im.height),x=c.getContext('2d');x.drawImage(im,0,0);
 const D=x.getImageData(0,0,c.width,c.height).data,bins=new Float32Array(36);let tot=0;
 for(let i=0;i<D.length;i+=4){if(D[i+3]<128)continue;const[h,s,l]=rgb2hsl(D[i],D[i+1],D[i+2]);if(s<.2||l<.12||l>.9)continue;bins[Math.floor(h/10)%36]+=s;tot+=s}
 let b=0;for(let i=1;i<36;i++)if(bins[i]>bins[b])b=i;return LIB_HUE[pid]=tot?b*10+5:null}
/* contorno do estúdio (manifesto.contorno): cada linha escura que encosta na cor da peça
   vira um tom bem escuro dessa cor (puxado para o violeta); 'preto' = quase preto; 'fixo' = como veio */
const LIB_OL=LIBM.contorno||'tom';
function libOutline(D,w,h,orig){if(LIB_OL==='fixo')return;const isL=v=>(.3*(v>>16)+.59*(v>>8&255)+.11*(v&255))<51,out=[];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!D[i*4+3]||!isL(orig[i]))continue;let n=0,R=0,G=0,B=0,edge=false;
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const X=x+dx,Y=y+dy;
   if(X<0||Y<0||X>=w||Y>=h||!D[(Y*w+X)*4+3]){if(Math.abs(dx)+Math.abs(dy)===1)edge=true;continue}
   const j=Y*w+X;if(isL(orig[j]))continue;n++;R+=D[j*4];G+=D[j*4+1];B+=D[j*4+2]}
  if(!n)continue;let o;if(LIB_OL==='preto')o=[22,17,26];
  else{let[h_,s_,l_]=rgb2hsl(R/n,G/n,B/n);h_+=((((285-h_)%360)+540)%360-180)*.18;
   o=hsl2rgb(h_,Math.min(.85,s_*.75+.12),Math.max(.07,Math.min(.2,l_*.32))*(edge?.82:1))}
  out.push(i,o)}
 for(let k=0;k<out.length;k+=2){const i=out[k],o=out[k+1];D[i*4]=o[0];D[i*4+1]=o[1];D[i*4+2]=o[2]}}
function toneImg(pid,file,ti){const T_=LIB_TONS[ti|0]||LIB_TONS[0];ti=T_===LIB_TONS[0]?0:ti|0;const key=file+'|'+ti+'|'+pid;if(LIB_TC[key])return LIB_TC[key];
 const im=LIB.img[file],c=mk(im.width,im.height),x=c.getContext('2d');x.drawImage(im,0,0);const I=x.getImageData(0,0,c.width,c.height),D=I.data;
 const eyes=LIB_P[pid].camada==='body'?new Set((LIB_P[pid].grupos_de_cor?.olhos||[]).map(h=>h.toLowerCase())):null,dom=pieceHue(pid),hex=i=>((1<<24)|(D[i]<<16)|(D[i+1]<<8)|D[i+2]).toString(16).slice(1);
 const orig=new Int32Array(D.length/4);for(let i=0;i<D.length;i+=4)orig[i/4]=D[i]<<16|D[i+1]<<8|D[i+2];
 for(let i=0;ti&&i<D.length;i+=4){if(!D[i+3])continue;if(eyes&&!eyes.has(hex(i)))continue;let[h,s,l]=rgb2hsl(D[i],D[i+1],D[i+2]);
  if(T_.dark){l=.05+l*.42;s*=.55}else if(T_.light){l=l<.18?l+.12:.42+l*.58;s*=.3}
  else{if(s<.12&&!eyes)continue;h=eyes?T_.h:h+(T_.h-(dom??h));s=Math.max(s,eyes?.5:.28)}
  const[r,g,b]=hsl2rgb(h,s,l);D[i]=r;D[i+1]=g;D[i+2]=b}
 libOutline(D,c.width,c.height,orig);x.putImageData(I,0,0);return LIB_TC[key]=c}
/* um quadro 64×64 com as camadas pedidas (todas, se layers for omitido) */
function libFrame(pecas,anim,row,i,layers,cores){const c=mk(DW,DH),x=c.getContext('2d'),dir=LIBM.linhas[row],est=libStyle(pecas)(anim);
 for(const lay of LIBM.ordem[dir]){if(layers&&!layers.includes(lay))continue;const pid=pecas[lay];if(!pid)continue;const s=libSheet(pid,anim,est);if(!s)continue;
  const j=s.still?0:Math.min(i,s.n-1);x.drawImage(toneImg(pid,s.file,cores?.[lay]|0),j*64,row*64,64,64,0,LIB_DY,64,64)}
 return c}
/* espelho em volta do pivô (coluna 32 fica na coluna 32) */
function flipPivot(c){const o=mk(c.width,c.height),x=o.getContext('2d');x.translate(2*DOX+1,0);x.scale(-1,1);x.drawImage(c,0,0);return o}
/* as animações do jogo a partir das folhas do estúdio */
const LIB_ANIM={idle:['idle',[0,1,2,3]],run:['run',[0,1,2,3,4,5]],a1:['attack',[1,2,3,4,5,6,7]],a2:['attack',[2,3,4,5,6,7]],a3:['attack',[0,1,2,3,4,5,6,7]],
 dash:['run',[1]],charge:['attack',[1,0]],hurt:['idle',[0]]};
const LIB_HIT={a1:2,a2:1,a3:3};
function buildLibHero(pecas,cores){const V=[0,1,2].map(row=>{const o={};for(const an in LIB_ANIM){const[src,fr]=LIB_ANIM[an];o[an]=fr.map(i=>libFrame(pecas,src,row,i,null,cores))}return o});
 const W={};for(const an in V[2])W[an]=V[2][an].map(flipPivot);
 return[0,2,2,2,1,3,3,3].map(m=>m===3?W:V[m])}
/* as classes do jogo passam a ser as do manifesto */
function libClasses(){for(const k in CLASSES)delete CLASSES[k];
 for(const k in LIBM.classes){const c=LIBM.classes[k];CLASSES[k]={nome:c.nome,pecas:{...c.pecas},cores:{},kind:(LIB_W[c.pecas.weapon]||{kind:'sword'}).kind,lib:1}}}
function libPieces(layer){return LIBM.pecas.filter(p=>p.camada===layer).map(p=>p.id)}
