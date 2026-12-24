// node serve.mjs [port]  ->  the built site at http://localhost:5231/ask-the-harbour/ , from a sub-folder, as GitHub Pages does it
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname, join, normalize } from 'node:path';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.pdf': 'application/pdf', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const root = join(import.meta.dirname, 'site'), port = +(process.argv[2] || 5231), at = '/ask-the-harbour';
createServer(async (q, r) => {
  const u = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (!u.startsWith(`${at}/`)) { r.writeHead(u === '/' || u === at ? 302 : 404, { location: `${at}/` }); return r.end(); }
  const f = join(root, normalize(u.slice(at.length)), u.endsWith('/') ? 'index.html' : ''); if (!f.startsWith(root)) { r.writeHead(403); return r.end(); }
  try { const b = await readFile(f); r.writeHead(200, { 'content-type': T[extname(f)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end('not found'); }
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}${at}/`));
