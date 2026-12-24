// Facts read from a recording at one moment. The question gateway and the panels both use these, never the raw tape.
import { H } from '../engine/world.js';
import { measure } from '../engine/measure.js';
import { quantile } from '../engine/util.js';
import { BOX } from '../engine/layout.js';

export const inTerminal = (c) => c === 0 || c === 1;
export function facts(tape, t) {
  const { run, boxes, state, m } = tape, S = run.series, i0 = Math.round((t - run.T0) / H);
  const life = (tape.life ||= (() => { const land = new Float64Array(boxes.length).fill(NaN), out = new Float64Array(boxes.length).fill(NaN); for (let i = 0; i < m.length; i += 7) { const id = m[i + 1]; if (m[i + 2] === 0 && land[id] !== land[id]) land[id] = m[i]; if ((m[i + 2] === 3 && boxes[id].kind === 'import') || m[i + 2] === 4 || m[i + 2] === 5) if (out[id] !== out[id]) out[id] = m[i]; } return { land, out }; })());
  return {
    t, run, boxes, life, offPlug: (id) => (boxes[id].type === 'reefer' ? 0.2 + ((id * 37) % 60) / 100 : 0) + (boxes[id].plugLost || 0),
    // two separate roads to the same number: flows through the doors, and a count of what is standing here
    count() {
      const day = Math.floor(t / (24 * H)) * 24 * H, was = new Int8Array(boxes.length); let start = 0, inn = 0, out = 0, opened = false;
      for (let i = 0; i < m.length && m[i] <= t; i += 7) { if (!opened && m[i] >= day) { opened = true; for (const v of was) start += v; } const id = m[i + 1], n = inTerminal(m[i + 2]) ? 1 : 0; if (opened && n !== was[id]) n ? inn++ : out++; was[id] = n; }
      let here = 0; for (let i = 0; i < boxes.length; i++) if (inTerminal(state[i * 5])) here++;
      return { start, in: inn, out, here, gap: start + inn - out - here };
    },
    heavy: () => boxes.filter((b, i) => state[i * 5] === 0 && b.real > b.w * 1.1).map((b) => ({ id: b.id, no: b.no, w: b.w, real: b.real })),
    danger(name) { const bi = run.L.blocks.findIndex((b) => b.name === name), k = new Map(); let total = 0; for (let i = 0; i < boxes.length; i++) if (state[i * 5] === 0 && state[i * 5 + 1] === bi && boxes[i].dg) { total++; const g = boxes[i].goods; const v = k.get(g) || { name: g, cls: boxes[i].dg, n: 0 }; v.n++; k.set(g, v); } return { total, kinds: [...k.values()].sort((a, b) => b.n - a.n) }; },
    nightLorries() { const d = Math.floor(t / (24 * H)); let n = 0; for (let h = d * 24 + 22; h < d * 24 + 30; h++) n += S.nightTrucks[h - Math.round(run.T0 / H)] || 0; return n; },
    dwell() { const v = []; for (const b of boxes) if (b.kind === 'import' && life.out[b.id] <= t) { const a = b.landed ?? life.land[b.id]; if (a === a && life.out[b.id] > a) v.push((life.out[b.id] - a) / (24 * H)); } v.sort((a, b) => a - b); return { days: quantile(v, 0.5), n: v.length }; },
    air() { const k = measure(run, Math.max(run.T0, t - 24 * H), t); return { nox: k.berthAir, co2: k.co2Ship }; },
    hour: i0,
  };
}
// how many boxes underneath are expected to leave before this one does
export function digMap(tape) {
  const s = tape.state, bx = tape.boxes, n = bx.length, st = new Map(), out = new Uint8Array(n);
  for (let i = 0; i < n; i++) if (s[i * 5] === 0) { const k = s[i * 5 + 1] * 4096 + s[i * 5 + 2] * 8 + s[i * 5 + 3]; (st.get(k) || st.set(k, []).get(k))[s[i * 5 + 4]] = i; }
  for (const l of st.values()) for (let a = 1; a < l.length; a++) for (let b = 0; b < a; b++) if (l[a] >= 0 && l[b] >= 0 && bx[l[b]].est < bx[l[a]].est - 3600) out[l[a]]++;
  return out;
}
export const clock = (t) => { const d = Math.floor(t / 86400), h = Math.floor((t - d * 86400) / 3600), m = Math.floor((t % 3600 + 3600) % 3600 / 60); return `Day ${d + 1}, ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; };
const WHERE = { 1: 'On a yard tractor', 2: 'On the ship', 3: 'On a lorry', 4: 'On the train', 5: 'Left the harbour' };
export const placeText = (tape, id) => { const p = id * 5, s = tape.state; return s[p] === 0 ? `Block ${tape.run.L.blocks[s[p + 1]].name}, bay ${s[p + 2] + 1}, row ${s[p + 3] + 1}, ${['ground level', 'second level', 'third level', 'fourth level', 'fifth level', 'sixth level'][s[p + 4]]}` : WHERE[s[p]] || 'Not here yet'; };
export function historyText(tape, id) { const L = tape.run.L, ships = tape.run.ships; let last = ''; return tape.history(id).map((e) => ({ t: e.t, s: e.code === 0 ? `Set down in block ${L.blocks[e.a].name}` : e.code === 1 ? 'Picked up by a yard tractor' : e.code === 2 ? `On ${ships.find((v) => v.id === e.a)?.name || 'a ship'}` : e.code === 3 ? 'Loaded on a lorry' : e.code === 4 ? 'Loaded on a train' : 'Left through the gate' })).filter((e) => { const ok = e.s !== last; last = e.s; return ok; }); }
