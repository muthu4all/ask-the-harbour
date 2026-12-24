// node print.mjs in.html out.pdf [in out ...]
import { spawn } from 'node:child_process'; import { mkdtempSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join, resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const chrome = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', a = process.argv.slice(2);
await Promise.all(Array.from({ length: a.length / 2 }, async (_, i) => {
  const port = 9520 + i, c = spawn(chrome, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'pdf-'))}`, pathToFileURL(resolve(a[i * 2])).href], { stdio: 'ignore' });
  let t; for (let k = 0; k < 60 && !t; k++) { await new Promise((r) => setTimeout(r, 250)); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((v) => v.type === 'page'); } catch {} }
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r)); let id = 0; const w = new Map(); ws.onmessage = (e) => { const m = JSON.parse(e.data); w.get(m.id)?.(m); };
  const send = (method, params = {}) => new Promise((r) => { w.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  await send('Runtime.evaluate', { expression: 'document.fonts.ready.then(()=>new Promise(r=>setTimeout(r,500)))', awaitPromise: true });
  const r = await send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true, generateDocumentOutline: true, generateTaggedPDF: true }); writeFileSync(a[i * 2 + 1], Buffer.from(r.result.data, 'base64')); console.log(a[i * 2 + 1]); c.kill();
}));
process.exit();
