const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os');
(async()=>{const ud=fs.mkdtempSync(path.join(os.tmpdir(),'bk')),port=9477,ch=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--remote-debugging-port='+port,'--user-data-dir='+ud,'--no-first-run','file:///'+path.resolve('book.html').replace(/\\/g,'/')],{stdio:'ignore'});
let ws;for(let i=0;i<60&&!ws;i++){try{const p=(await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(q=>q.type==='page');if(p)ws=new WebSocket(p.webSocketDebuggerUrl)}catch{}if(!ws)await new Promise(r=>setTimeout(r,250))}
await new Promise(r=>ws.onopen=r);let n=0;const w={};ws.onmessage=e=>{const m=JSON.parse(e.data);if(w[m.id])w[m.id](m)};const call=(method,params={})=>new Promise(r=>{w[++n]=r;ws.send(JSON.stringify({id:n,method,params}))});
for(let i=0;i<100;i++){const r=await call('Runtime.evaluate',{expression:"document.title==='Ask the Harbour'&&document.readyState==='complete'&&[...document.images].every(i=>i.complete&&i.naturalWidth)"});if(r.result.result.value)break;await new Promise(r=>setTimeout(r,200))}
await call('Runtime.evaluate',{expression:'document.fonts.ready.then(()=>1)',awaitPromise:true});
const r=await call('Page.printToPDF',{preferCSSPageSize:true,printBackground:true,generateDocumentOutline:true,generateTaggedPDF:true});if(!r.result){console.error(JSON.stringify(r).slice(0,400));process.exit(1)}
fs.writeFileSync('../ask-the-harbour.pdf',Buffer.from(r.result.data,'base64'));ws.close();ch.kill();process.exit(0)})()
