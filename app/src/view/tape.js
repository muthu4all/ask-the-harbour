// Reads the engine's recording at any moment. Moving forward is cheap; jumping back starts from the nearest snapshot.
export class Tape {
  constructor(run) {
    this.run = run; const rec = (this.rec = run.rec); this.boxes = rec.boxes; const n = (this.n = rec.boxes.length);
    this.state = new Int32Array(n * 5).fill(-1);                 // place code, a, bay, row, tier
    this.m = rec.moves; this.k = 0; this.t = -Infinity; this.keys = [];
    this.onTractor = new Map(); this.onLorry = new Map();
    const every = 3 * 3600; let next = rec.T0;
    const m = this.m;
    for (let i = 0; i < m.length; i += 7) {
      while (m[i] >= next) { this.keys.push([next, i, this.state.slice()]); next += every; }
      this.put(m, i);
    }
    while (next <= rec.END + every) { this.keys.push([next, m.length, this.state.slice()]); next += every; }
    this.state.set(this.keys[0][2]); this.k = this.keys[0][1];
    const group = (arr, w, key) => { const o = new Map(); for (let i = 0; i < arr.length; i += w) { const g = key(i); let l = o.get(g); if (!l) o.set(g, (l = [])); l.push(i); } return o; };
    this.tr = group(rec.trLeg, 5, (i) => rec.trLeg[i]); this.yl = group(rec.yLift, 11, (i) => rec.yLift[i] * 8 + rec.yLift[i + 1]);
    this.ql = group(rec.qLift, 7, (i) => rec.qLift[i]); this.qm = group(rec.qMove, 5, (i) => rec.qMove[i]);
    this.cur = new Map();
    // cargo moves by ship and hatch, to raise and lower the deck stacks
    this.cargo = new Map();
    for (let i = 0; i < rec.qLift.length; i += 7) { const s = rec.qLift[i + 5], key = s * 64 + rec.qLift[i + 6]; let l = this.cargo.get(key); if (!l) this.cargo.set(key, (l = { t: [], d: [] })); l.t.push(rec.qLift[i + 2]); l.d.push(rec.qLift[i + 4] ? 1 : -1); }
    for (const l of this.cargo.values()) { const o = l.t.map((_, i) => i).sort((a, b) => l.t[a] - l.t[b]); l.t = o.map((i) => l.t[i]); l.d = o.map((i) => l.d[i]); let c = 0; l.c = l.d.map((d) => (c += d)); l.min = Math.min(0, ...l.c); }
    // lorries present in each quarter of an hour
    this.slot = []; const Q = 900;
    rec.trucks.forEach((k, i) => { const a = Math.floor((k.arr - rec.T0) / Q), b = Math.floor(((k.exit ?? rec.END) + 240 - rec.T0) / Q); for (let s = a; s <= b; s++) (this.slot[s] ||= []).push(i); });
  }
  put(m, i) { const p = m[i + 1] * 5, s = this.state; s[p] = m[i + 2]; s[p + 1] = m[i + 3]; s[p + 2] = m[i + 4]; s[p + 3] = m[i + 5]; s[p + 4] = m[i + 6]; }
  // moves to time t; calls changed(id) for each box that moved, or returns true if everything must be redrawn
  seek(t, changed) {
    let full = false; const m = this.m;
    if (t < this.t || t - this.t > 4 * 3600) {
      let j = 0; while (j < this.keys.length - 1 && this.keys[j + 1][0] <= t) j++;
      this.state.set(this.keys[j][2]); this.k = this.keys[j][1]; full = true;
      this.cur.clear();
    }
    this.t = t;
    while (this.k < m.length && m[this.k] <= t) { this.put(m, this.k); if (!full && changed) changed(m[this.k + 1]); this.k += 7; }
    if (full) this.rebuildCarriers();
    return full;
  }
  rebuildCarriers() {}
  // the last record that began at or before t in a list ordered by start time
  last(map, key, arr, off) {
    const l = map.get(key); if (!l) return -1;
    let i = this.cur.get(map) ?? 0; const t = this.t;
    let lo = 0, hi = l.length - 1, r = -1;
    while (lo <= hi) { const mid = (lo + hi) >> 1; if (arr[l[mid] + off] <= t) { r = mid; lo = mid + 1; } else hi = mid - 1; }
    return r < 0 ? -1 : l[r];
  }
  next(map, key, arr, off) { const l = map.get(key); if (!l) return -1; let lo = 0, hi = l.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (arr[l[mid] + off] <= this.t) lo = mid + 1; else hi = mid; } return lo < l.length ? l[lo] : -1; }
  deck(ship, bay) { const l = this.cargo.get(ship * 64 + bay); if (!l) return [0, 0]; let lo = 0, hi = l.t.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (l.t[mid] <= this.t) lo = mid + 1; else hi = mid; } return [lo ? l.c[lo - 1] : 0, l.min]; }
  lorries() { return this.slot[Math.floor((this.t - this.rec.T0) / 900)] || []; }
  path(id) { const o = this.rec.pathOff; return [this.rec.paths, o[id], o[id + 1]]; }
  // everything that happened to one box
  history(id) { const out = [], m = this.m; for (let i = 0; i < m.length; i += 7) if (m[i + 1] === id) out.push({ t: m[i], code: m[i + 2], a: m[i + 3], bay: m[i + 4], row: m[i + 5], tier: m[i + 6] }); return out; }
}

// A point part-way along a path, with the heading taken a little ahead and behind so that trailers cut corners.
export function along(P, a, b, f, out) {
  let total = 0; for (let i = a + 2; i < b; i += 2) total += Math.hypot(P[i] - P[i - 2], P[i + 1] - P[i - 1]);
  const at = (s) => { s = Math.max(0, Math.min(total, s)); for (let i = a + 2; i < b; i += 2) { const l = Math.hypot(P[i] - P[i - 2], P[i + 1] - P[i - 1]); if (s <= l || i >= b - 2) { const u = l ? Math.min(1, s / l) : 0; return [P[i - 2] + (P[i] - P[i - 2]) * u, P[i - 1] + (P[i + 1] - P[i - 1]) * u]; } s -= l; } return [P[a], P[a + 1]]; };
  if (b - a < 4 || total < 0.1) { out.x = P[a]; out.z = P[a + 1]; return out; }
  // pull away, cruise, brake
  const e = Math.min(0.3, 26 / total), v = 1 / (1 - e); const d = f < e ? (v * f * f) / (2 * e) : f > 1 - e ? 1 - (v * (1 - f) * (1 - f)) / (2 * e) : v * (f - e / 2);
  const s = d * total, p = at(s - 5.5), q = at(s + 5.5), c = at(s);
  const hx = q[0] - p[0], hz = q[1] - p[1];
  out.x = c[0] * 0.5 + (p[0] + q[0]) * 0.25; out.z = c[1] * 0.5 + (p[1] + q[1]) * 0.25;
  if (hx * hx + hz * hz > 0.5) out.r = Math.atan2(-hz, hx);
  return out;
}
