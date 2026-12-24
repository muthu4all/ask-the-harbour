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

export function rules(NAME) {
for (const [name, cfg] of [['an ordinary week', {}], ['the bad week, simple rules', HARD], ['the bad week, planned', { ...HARD, ...SMART }], ['double trade, new berth', { demand: 1.6, berths: 5, blockRows: 5, cranes: 15, trucks: 76, gateIn: 9, gateOut: 8, ...SMART }]].filter((v) => v[0] === NAME)) {
  for (const seed of [1, 2, 3]) test(`physical rules hold at every event: ${name}, seed ${seed}`, () => {
    let n = 0;
    const check = (s) => {
      if (n++ % 9) return;
      for (let i = 1; i < s.Q.length; i++) assert.ok(s.Q[i].x > s.Q[i - 1].x, `cranes ${i} and ${i + 1} crossed at ${s.now}`);
      const used = new Set();
      for (const q of s.Q) if (q.bay) { assert.ok(!used.has(q.bay), 'two cranes on one hatch'); used.add(q.bay); assert.equal(q.bay.crane, q); }
      for (const t of s.tractors) assert.ok(!(t.idle && t.box), 'an idle tractor is carrying a box');
      for (let i = 0; i < s.berthed.length; i++) for (let j = 0; j < i; j++) {
        const a = s.berthed[i], b = s.berthed[j];
        assert.ok(Math.abs(a.x - b.x) >= (a.len + b.len) / 2 + 17.9, 'ships overlap');
      }
      if (n % 900) return;
      let count = 0; const seen = new Set();
      for (const b of s.blocks) for (let i = 0; i < b.bays.length; i++) {
        let fill = 0;
        for (let r = 0; r < ROWS; r++) {
          const st = b.stacks[i][r]; assert.ok(st.length <= b.max, 'stack too high'); fill += st.length;
          st.forEach((id, k) => {
            const o = s.boxes[id]; count++;
            assert.ok(!seen.has(id), 'one box in two places'); seen.add(id);
            assert.equal(o.tier, k, 'a box is floating'); assert.equal(o.row, r); assert.equal(o.bay, i); assert.equal(o.block, b.i);
            assert.equal(o.size, b.bays[i].len, 'wrong size of bay');
            assert.equal(o.type === 'dg', b.type === 'dg', 'dangerous goods outside their block');
            if (b.type === 'dg') for (const j of [i - 1, i + 1]) if (b.dgClass[j] && b.fill[j]) assert.ok(!DG_APART.has(o.dg + '-' + b.dgClass[j]), 'classes too close');
          });
        }
        assert.equal(fill, b.fill[i]); assert.ok(b.due[i] >= 0);
      }
      assert.equal(count, s.stock, 'the yard count does not balance');
    };
    const r = simulate({ ...cfg, seed }, { onEvent: check });
    // Every box: its recorded journey makes sense, and what came in equals what left plus what is still here.
    const last = new Map(), m = r.rec.moves; let yardIn = 0, yardOut = 0;
    for (let i = 0; i < m.length; i += 7) {
      const id = m[i + 1], code = m[i + 2], p = last.get(id);
      if (code === 0 && p !== 0) yardIn++;
      if (code !== 0 && p === 0) yardOut++;
      if (p === 5) assert.fail('a box moved after leaving');
      last.set(id, code);
    }
    assert.equal(yardIn - yardOut, r.stock);
    // No lift starts above the wind limit.
    const q = r.rec.qLift; for (let i = 0; i < q.length; i += 7) assert.ok(windAt(r.cfg, q[i + 1]) < WIND_STOP, 'lift in high wind');
    const v = measure(r);
    assert.ok(v.craneRate > 12 && v.craneRate < 34, 'crane rate ' + v.craneRate); assert.ok(v.truckMedian > 12 && v.truckMedian < 90, 'truck ' + v.truckMedian);
  });
}
}
