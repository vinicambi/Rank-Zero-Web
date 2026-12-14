// Exporta um mapa do Editor de mapas direto para uma pasta (o mesmo conteúdo do "Pacote para o agente").
// Uso: node exportar.js <mapa.json do editor | exemplo:vila | exemplo:deserto | exemplo:mina> <pasta de saída>
// O mapa.json do editor é o que o botão "Salvar JSON" gera (formato interno, campo fmt:'editor-mapas'),
// ou um JSON exportado que tenha o campo "editor".
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
(async()=>{
 const [src,out]=process.argv.slice(2);if(!src||!out){console.log('uso: node exportar.js <mapa.json|exemplo:nome> <pasta>');process.exit(1)}
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:800}});const errs=[];
 p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForFunction(()=>window.RZ_EDITOR,null,{timeout:30000});await p.waitForTimeout(500);
 let m;if(src.startsWith('exemplo:'))m={exemplo:src.slice(8)};else{const j=JSON.parse(fs.readFileSync(src,'utf8'));m=j.editor||j}
 const files=await p.evaluate(async m=>{const E=window.RZ_EDITOR;E.load(m.exemplo?E.samples()[m.exemplo]:m);await new Promise(r=>setTimeout(r,300));
  const fl=await E.packageFiles();return fl.map(f=>({name:f.name,s:typeof f.data==='string'?f.data:null,b:typeof f.data==='string'?null:btoa(Array.from(new Uint8Array(f.data),c=>String.fromCharCode(c)).join(''))}))},m);
 for(const f of files){const fp=path.join(out,f.name);fs.mkdirSync(path.dirname(fp),{recursive:true});fs.writeFileSync(fp,f.s!==null?f.s:Buffer.from(f.b,'base64'))}
 // guarda também o mapa no formato do editor, para reabrir e editar depois
 const ed=await p.evaluate(()=>JSON.stringify({...window.RZ_EDITOR.map,_bs:undefined,_ss:undefined}));fs.writeFileSync(path.join(out,'editor.json'),ed);
 console.log(files.length+1,'arquivos em',out,'erros',errs);await b.close()})();
