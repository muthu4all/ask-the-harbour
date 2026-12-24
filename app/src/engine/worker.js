import { simulate } from './sim.js';
import { runJob } from './planner.js';
self.onmessage = (e) => {
  const { id, kind, cfg, job } = e.data;
  try {
    if (kind === 'job') { self.postMessage({ id, out: runJob(job) }); return; }
    const r = simulate(cfg);
    const c = r.rec, buf = {};
    buf.paths = Float32Array.from(c.paths); buf.pathOff = Uint32Array.from(c.pathOff);
    for (const k of ['trLeg', 'yLift', 'qLift', 'moves', 'qMove', 'qDown']) buf[k] = Float64Array.from(c[k]);
    r.rec = { ...c, ...buf };
    self.postMessage({ id, out: r }, Object.values(buf).map((b) => b.buffer));
  } catch (err) { self.postMessage({ id, error: String(err && err.stack || err) }); }
};
