// CPU-only pictures of the app: node shot.mjs out.png "query" [w h]; several at once by repeating "--"
import { spawn } from 'node:child_process'; import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const base = process.env.BASE || 'http://localhost:5188/'; const jobs = process.argv.slice(2).join('\n').split('\n--\n').map((s) => s.split('\n'));
await Promise.all(jobs.map(async ([out, q, w = '1280', h = '720'], i) => {
  const dir = mkdtempSync(join(tmpdir(), 'shot-')), port = +(process.env.PORT0 || 9400) + i;
  const c = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-gpu', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, `--window-size=${w},${h}`, 'about:blank'], { stdio: 'ignore' });
  try {
    let tab; for (let k = 0; k < 60 && !tab; k++) { await new Promise((r) => setTimeout(r, 250)); try { tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((v) => v.type === 'page'); } catch {} }
    const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r)); let id = 0; const wait = new Map(), errs = [];
    ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) wait.get(m.id)?.(m.result || m); else if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); else if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) errs.push(m.params.args.map((a) => a.value || a.description).join(' ').slice(0, 900)); };
    const send = (method, params = {}) => new Promise((r) => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: +w, height: +h, deviceScaleFactor: +(process.env.DSF || 1), mobile: false }); const t0 = Date.now(); await send('Page.navigate', { url: base + '?' + q });
    let ok = false; for (let k = 0; k < 220 && !ok; k++) { await new Promise((r) => setTimeout(r, 400)); const v = await send('Runtime.evaluate', { expression: 'document.title==="ready"' }); ok = v.result?.value; if (errs.length && k > 25) break; }
    const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 90 }); writeFileSync(out, Buffer.from(s.data, 'base64')); const inf = await send('Runtime.evaluate', { expression: 'window.__info' });
    console.log(out, ok ? 'ok' : 'NOT READY', Date.now() - t0 + 'ms', inf.result?.value, errs.slice(0, 3).join('\n')); ws.close();
  } finally { c.kill(); await new Promise((r) => setTimeout(r, 400)); try { rmSync(dir, { recursive: true, force: true }); } catch {} }
}));
process.exit();
