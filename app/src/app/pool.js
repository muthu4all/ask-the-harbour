// A small team of background workers. The page never freezes while futures are being tried.
export class Pool {
  constructor() {
    const phone = matchMedia('(pointer:coarse)').matches, n = Math.max(2, Math.min(phone ? 3 : 8, (navigator.hardwareConcurrency || 4) - 2));
    this.idle = []; this.todo = []; this.wait = new Map(); this.id = 0;
    for (let i = 0; i < n; i++) this.add();
  }
  add() {
    const w = new Worker(new URL('../engine/worker.js', import.meta.url), { type: 'module' });
    w.onmessage = (e) => { const p = this.wait.get(e.data.id); this.wait.delete(e.data.id); this.idle.push(w); this.next(); e.data.error ? p.no(new Error(e.data.error)) : p.yes(e.data.out); };
    w.onerror = (e) => { e.preventDefault(); for (const [k, p] of this.wait) if (p.w === w) { this.wait.delete(k); p.no(new Error(e.message || 'A background worker stopped')); } this.add(); };
    this.idle.push(w); this.next();
  }
  next() { while (this.idle.length && this.todo.length) { const w = this.idle.pop(), j = this.todo.shift(); j.w = w; this.wait.set(j.msg.id, j); w.postMessage(j.msg); } }
  send(msg, first) { return new Promise((yes, no) => { const j = { msg: { ...msg, id: ++this.id }, yes, no }; first ? this.todo.unshift(j) : this.todo.push(j); this.next(); }); }
  full(cfg) { return this.send({ kind: 'full', cfg }, true); }                                  // a recorded run, to be played in 3D
  run(jobs, tick) { return Promise.all(jobs.map((job) => this.send({ kind: 'job', job }).then((m) => (tick && tick(), m)))); }
}
