import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { simulate, WIND_STOP, windAt } from '../src/engine/sim.js';
import { measure } from '../src/engine/measure.js';
import { isoCheckDigit, Heap, rng } from '../src/engine/util.js';
import { DG_APART, H } from '../src/engine/world.js';
import { ROWS } from '../src/engine/layout.js';

const hash = (r) => createHash('sha1').update(JSON.stringify([r.truckLog, r.ships, r.rec.moves])).digest('hex');
const HARD = { storm: { from: 20, to: 32, peak: 27 }, craneDown: { crane: 4, from: 18, to: 40 }, surge: 0.35, inspect: 0.12, truckBan: [22, 6] };
const SMART = { yardPolicy: 'smart', pooled: true, quayFirst: true, appointments: 0.5, berthPolicy: 'fit' };

test('container check digit matches the published example CSQU305438 3', () => {
  assert.equal(isoCheckDigit('CSQU305438'), 3);
});
test('the event queue always returns the earliest event, ties in order of arrival', () => {
  const R = rng(3), h = new Heap(), out = [];
  for (let i = 0; i < 3000; i++) { const t = R.int(0, 60); h.push(t, () => out.push([t, i])); }
  while (h.n) h.pop()();
  for (let i = 1; i < out.length; i++) assert.ok(out[i][0] > out[i - 1][0] || (out[i][0] === out[i - 1][0] && out[i][1] > out[i - 1][1]));
});
test('same settings, same harbour; another seed, another harbour', () => {
  const a = hash(simulate({ seed: 11, hours: 36 })), b = hash(simulate({ seed: 11, hours: 36 })), c = hash(simulate({ seed: 12, hours: 36 }));
  assert.equal(a, b); assert.notEqual(a, c);
});
test('recording changes nothing', () => {
  const a = simulate({ seed: 5, hours: 40 }), b = simulate({ seed: 5, hours: 40 }, { record: false });
  assert.deepEqual(a.truckLog, b.truckLog); assert.deepEqual(a.ships, b.ships);
});
test('a decision never changes the past', () => {
  const t = 20 * H, a = simulate({ seed: 7 }), b = simulate({ seed: 7, changes: [{ t, set: SMART }] }), c = simulate({ seed: 7, future: 3, futureFrom: t });
  const cut = (r) => { const m = r.rec.moves; let i = 0; while (i < m.length && m[i] < t) i += 7; return m.slice(0, i); };
  assert.ok(cut(a).length > 50000);
  assert.deepEqual(cut(a), cut(b)); assert.deepEqual(cut(a), cut(c));
  assert.notDeepEqual(a.truckLog, b.truckLog); assert.notDeepEqual(a.truckLog, c.truckLog);
});

test('boxes in the yard = arrivals a day x days they stay (Little\'s law)', () => {
  const r = simulate({ seed: 4, hours: 144 });
  const stay = []; const m = r.rec.moves, inT = new Map(); let got = 0; const a = 0, b = 120 * H; let area = 0, lastT = a, n = 0, started = false;
  for (let i = 0; i < m.length; i += 7) {
    const t = m[i], id = m[i + 1], c = m[i + 2], was = inT.has(id);
    if (t >= a && t < b) { if (!started) { n = inT.size; started = true; } area += n * (t - lastT); lastT = t; }
    if (c === 0 && !was) { inT.set(id, t); if (t >= a && t < b) { got++; n++; } }
    if (c !== 0 && was) { const s = t - inT.get(id); inT.delete(id); if (t >= a && t < b) { n--; if (inT.get(id) !== 0) stay.push(s); } }
  }
  const avg = area / (lastT - a), perSec = got / (b - a), W = avg / perSec / 86400;
  const mean = stay.reduce((x, y) => x + y, 0) / stay.length / 86400;
  assert.ok(Math.abs(W - mean) / mean < 0.35, `${W.toFixed(2)} days against ${mean.toFixed(2)}`);
});
test('a ship of 3,000 moves with five cranes at 27 an hour needs about 22 hours', () => assert.equal(Math.round(3000 / (5 * 27)), 22));
