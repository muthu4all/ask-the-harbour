// The harbour engine: a discrete-event simulation. settings in, a full recording out.
// It never reads the clock, never uses Math.random and knows nothing about graphics.
// The same settings and seed always give the same recording.
import { Heap, clamp } from './util.js';
import {
  DEFAULTS, buildLayout, AISLE, CRANE_LANE, ROWS,
  routeCraneToBlock, routeBlockToCrane, routeBlockToBlock, routeToPoint, reverse, length,
} from './layout.js';
import { makeTrade, dwellFor, visitTime, DG_APART, H, DAY } from './world.js';

const SPEED = 6.2;            // vehicles inside the terminal, m/s
const CRANE_SPEED = 0.75;     // a quay crane rolling along its rails, m/s
const YC_SPEED = 2.1;         // a yard crane rolling along its block, m/s
const CRANE_GAP = 32;         // closest two quay cranes may work, m
const YC_GAP = 26;            // closest two yard cranes may work, m
export const WIND_STOP = 18;  // quay cranes stop, m/s
export const WIND_SEA = 15;   // no ship movements, m/s
const TIDE = 12.42 * H;

export function windAt(cfg, t) {
  const h = t / H;
  let w = 5.5 + 2.2 * Math.sin(h / 5.3 + cfg.seed) + 1.3 * Math.sin(h / 1.9 + 2 * cfg.seed);
  if (cfg.storm) {
    const { from, to, peak } = cfg.storm, up = 2.5;
    const f = clamp((h - from) / up, 0, 1) * clamp((to - h) / up, 0, 1);
    w += (peak - w) * f * f * (3 - 2 * f);
  }
  return Math.max(0.5, w);
}
export const tideAt = (t) => 1.9 + 1.6 * Math.cos((2 * Math.PI * (t - 4 * H)) / TIDE);

export function simulate(userCfg = {}, opts = {}) {
  const C = { ...DEFAULTS, ...userCfg };
  const recording = opts.record !== false;
  const L = buildLayout(C);
  const trade = makeTrade(C);
  const { ships, boxes, luck } = trade;
  const T0 = trade.start, END = Math.min(C.hours, C.until ?? Infinity) * H;
  const heap = new Heap();
  let now = T0;
  const at = (t, fn) => { if (t <= END + 60) heap.push(t < now ? now : t, fn); };

  // ---- the recording ----------------------------------------------------------------------------------------------
  const rec = {
    cfg: C, T0, END,
    paths: [], pathOff: [0],                    // flat x,z points
    trLeg: [], yLift: [], qLift: [], moves: [], // see the pushes below for the fields
    qMove: [], qDown: [], shipEv: [], trucks: [], trains: [], notes: [],
  };
  const path = (p) => {
    if (!recording) return -1;
    for (const v of p) rec.paths.push(v);
    rec.pathOff.push(rec.paths.length);
    return rec.pathOff.length - 2;
  };
  const note = (kind, text, extra) => { if (recording) rec.notes.push({ t: now, kind, text, ...extra }); };
  // Where a box is: place codes 0 yard slot, 1 on a tractor, 2 on a ship, 3 on a road lorry, 4 on a train, 5 gone inland
  const place = (b, code, a = -1, c = -1, d = -1, e = -1) => {
    if (recording) rec.moves.push(now, b.id, code, a, c, d, e);
  };

  // ---- measures ---------------------------------------------------------------------------------------------------
  const HRS = Math.round(END / H) + 24, hi = (t) => clamp(Math.floor((t - T0) / H), 0, HRS - 1);
  const S = {};
  for (const k of ['qMoves', 'qHours', 'rehandles', 'outs', 'gateIn', 'nightTrucks', 'tractorKm', 'truckKm', 'ycMoves', 'plugLost',
    'shoreKwh', 'auxKwh', 'missedRail', 'stock', 'reefers', 'waitingShips', 'cranesIdle', 'berthed', 'gateQueue', 'rolled', 'inspected']) S[k] = new Float64Array(HRS);
  const truckLog = [];                          // [exit time, minutes in all, minutes at the gate, 0 pick up / 1 drop, arrival]
  const add = (k, v) => { S[k][hi(now)] += v; };
  const addSpan = (k, a, b, v) => {             // spread v per hour over [a, b]
    a = Math.max(a, T0); b = Math.min(b, END);
    while (a < b) { const e = Math.min(b, T0 + (hi(a) + 1) * H); S[k][hi(a)] += (v * (e - a)) / H; if (e <= a) break; a = e; }
  };

  // ---- the yard ---------------------------------------------------------------------------------------------------
  const blocks = L.blocks.map((b) => ({
    ...b, stacks: b.bays.map(() => Array.from({ length: ROWS }, () => [])),
    fill: b.bays.map(() => 0), due: b.bays.map(() => 0), dgClass: b.bays.map(() => 0),
    count: 0, dueAll: 0, byShip: new Map(), cap: b.bays.length * ROWS * b.max, jobs: [],
    cranes: Array.from({ length: C.yardCranes }, (_, i) => ({ i, x: b.x0 + ((i + 0.5) / C.yardCranes) * (b.x1 - b.x0), tx: 0, busy: false, until: 0 })),
  }));
  for (const b of blocks) for (const c of b.cranes) c.tx = c.x;
  const initialCranes = recording ? blocks.map((b) => b.cranes.map((c) => c.x)) : null;
  const totalCap = blocks.reduce((s, b) => s + b.cap, 0);
  let stock = 0, reefers = 0;

  const bayOk = (b, i, box) => {
    if (b.bays[i].len !== box.size) return false;
    if (b.fill[i] + b.due[i] >= ROWS * b.max - (b.max - 1)) return false;
    if (b.type === 'dg') {
      if (b.dgClass[i] && b.dgClass[i] !== box.dg) return false;
      for (const j of [i - 1, i + 1]) if (b.dgClass[j] && DG_APART.has(b.dgClass[j] + '-' + box.dg)) return false;
    }
    return true;
  };
  // How much trouble a box would be on top of this stack: 0 none, 1 it blocks something leaving sooner.
  const stackCost = (st, box, max) => {
    if (st.length >= max) return 99;
    if (!st.length) return 0.32;
    let least = Infinity;
    for (const id of st) {
      const o = boxes[id];
      const e = o.shipOut >= 0 && o.shipOut === box.shipOut ? box.est + 1 : o.est;
      if (e < least) least = e;
    }
    return least < box.est ? 1 + Math.min(0.4, (box.est - least) / (12 * DAY)) : Math.min(0.3, (least - box.est) / (8 * DAY));
  };
  const chooseRow = (b, bay, box, notRow = -1) => {
    let best = -1, bc = Infinity;
    for (let r = 0; r < ROWS; r++) {
      const st = b.stacks[bay][r];
      if (r === notRow || st.length >= b.max) continue;
      const c = C.yardPolicy === 'smart' ? stackCost(st, box, b.max) * 10 + st.length * 0.1 : st.length + r * 0.01;
      if (c < bc) { bc = c; best = r; }
    }
    return best;
  };
  const wantType = (box) => (box.type === 'reefer' || box.type === 'dg' || box.type === 'empty' ? box.type : 'dry');

  function chooseBay(box, fromX, fromSea) {
    const type = wantType(box);
    let best = null, bc = Infinity;
    const seaSide = box.kind !== 'import';
    for (const b of blocks) {
      if (b.type !== type) continue;
      const fill = (b.count + b.dueAll) / b.cap;
      if (fill > 0.93) continue;
      const dist = Math.abs((b.x0 + b.x1) / 2 - fromX) + (fromSea ? b.laneZ : L.gateZ - b.laneZ);
      let c = dist / SPEED + b.jobs.length * 55 + Math.max(0, fill - 0.72) * 1500;
      if (type === 'dry' && seaSide !== b.row < 2) c += 150;   // outbound near the ships, inbound near the gate
      if (C.yardPolicy === 'smart' && box.shipOut >= 0) c += (b.byShip.get(box.shipOut) || 0) * 1.6;   // spread one ship's boxes over several blocks
      if (c < bc) { bc = c; best = b; }
    }
    if (!best) {
      for (const b of blocks) {
        const ok = type === 'dg' ? b.type === 'dg' : b.type === 'dry' || b.type === type || b.type === 'empty';
        if (ok && (!best || (b.count + b.dueAll) / b.cap < (best.count + best.dueAll) / best.cap)) best = b;
      }
    }
    return pickBay(best, box, fromX);
  }
  function pickBay(b, box, fromX) {
    let bay = -1, bc = Infinity;
    for (let i = 0; i < b.bays.length; i++) {
      if (!bayOk(b, i, box)) continue;
      let c;
      if (C.yardPolicy === 'smart') {
        c = 9;
        for (let r = 0; r < ROWS; r++) { const v = stackCost(b.stacks[i][r], box, b.max); if (v < c) c = v; }
        c = c * 10 + b.due[i] * 1.4 + Math.max(0, b.fill[i] - 9) * (box.shipOut >= 0 ? 0.28 : 0) + Math.abs(b.bays[i].x - fromX) * 0.0015;
      } else c = b.fill[i] + b.due[i] + luck.u(box.id, 40) * 2 + Math.abs(b.bays[i].x - fromX) * 0.004;
      if (c < bc) { bc = c; bay = i; }
    }
    if (bay < 0 && b.type === 'dg') {           // no bay is lawful: use the emptiest that keeps classes apart, else wait outside
      for (let i = 0; i < b.bays.length; i++) if (b.bays[i].len === box.size && !b.fill[i] && !b.due[i]) { bay = i; break; }
    }
    if (bay < 0) {
      for (const o of blocks) {
        if (o === b || (o.type === 'dg') !== (b.type === 'dg') || (o.type === 'reefer' && box.type !== 'reefer')) continue;
        for (let i = 0; i < o.bays.length; i++) if (bayOk(o, i, box)) return { b: o, bay: i };
      }
      return null;
    }
    return { b, bay };
  }
  const reserve = (slot, box) => { slot.b.due[slot.bay]++; slot.b.dueAll++; if (slot.b.type === 'dg') slot.b.dgClass[slot.bay] = box.dg; };
  function putDown(b, bay, row, box) {
    const st = b.stacks[bay][row];
    box.block = b.i; box.bay = bay; box.row = row; box.tier = st.length;
    if (box.shipOut >= 0) b.byShip.set(box.shipOut, (b.byShip.get(box.shipOut) || 0) + 1);
    st.push(box.id); b.fill[bay]++; b.count++; stock++;
    if (box.type === 'reefer') { reefers++; if (b.type !== 'reefer') box.offPlug = now; }
    if (b.type === 'dg') b.dgClass[bay] = box.dg;
    place(box, 0, b.i, bay, row, box.tier);
  }
  function lift(b, bay, row) {
    const st = b.stacks[bay][row], box = boxes[st.pop()];
    if (box.shipOut >= 0) b.byShip.set(box.shipOut, (b.byShip.get(box.shipOut) || 1) - 1);
    b.fill[bay]--; b.count--; stock--;
    if (b.type === 'dg' && !b.fill[bay] && !b.due[bay]) b.dgClass[bay] = 0;
    if (box.type === 'reefer') {
      reefers--;
      if (box.offPlug !== undefined) { const h = (now - box.offPlug) / H; box.plugLost += h; addSpan('plugLost', box.offPlug, now, 1); box.offPlug = undefined; }
    }
    box.row = box.tier = -1;
    return box;
  }

  // Yard cranes. A job is {out, box, x, bay, cls, t, done}. Two cranes share a block and cannot pass each other.
  function yardJob(b, job) { job.t = now; job.x = b.bays[job.bay].x; b.jobs.push(job); yardWork(b); }
  function yardWork(b) {
    for (let guard = 0; guard < 4; guard++) {
      if (!b.jobs.length) return;
      let bi = -1, bc = null, best = Infinity;
      for (const c of b.cranes) {
        if (c.busy) continue;
        for (let i = 0; i < b.jobs.length; i++) {
          const j = b.jobs[i];
          let ok = true;
          for (const o of b.cranes) if (o !== c && o.busy && (o.i < c.i ? j.x < o.tx + YC_GAP : j.x > o.tx - YC_GAP)) ok = false;
          if (!ok) continue;
          const s = Math.abs(c.x - j.x) / YC_SPEED - (now - j.t) * 0.6 - (C.quayFirst && j.cls === 0 ? 900 : 0) - (j.cls === 2 ? 200 : 0);
          if (s < best) { best = s; bi = i; bc = c; }
        }
      }
      if (bi < 0) return;
      const job = b.jobs[bi]; b.jobs.splice(bi, 1);
      runYard(b, bc, job);
    }
  }
  function runYard(b, c, job) {
    for (const o of b.cranes) if (o !== c && !o.busy) {     // an idle neighbour makes room
      const x = o.i < c.i ? Math.min(o.x, job.x - YC_GAP) : Math.max(o.x, job.x + YC_GAP);
      if (x !== o.x) { if (recording) rec.yLift.push(b.i, o.i, now, now + Math.abs(x - o.x) / YC_SPEED, o.x, x, -9, 0, 0, 0, -1); o.x = o.tx = x; }
    }
    const go = Math.abs(c.x - job.x) / YC_SPEED + 4;
    if (recording && go > 5) rec.yLift.push(b.i, c.i, now, now + go, c.x, job.x, -9, 0, 0, 0, -1);
    c.busy = true; c.x = c.tx = job.x;
    let t = now + go;
    const hoist = (id, k) => luck.around(76, 0.16, id, 60 + k, now) * (1 + Math.max(0, windAt(C, now) - 14) * 0.03);
    if (job.out) at(t, () => digOut(b, c, job, 0, hoist));
    else at(t, () => {
      const row = chooseRow(b, job.bay, job.box);
      const d = hoist(job.box.id, 1), tier = b.stacks[job.bay][row].length;
      if (recording) rec.yLift.push(b.i, c.i, now, now + d, c.x, c.x, -1, 0, row, tier, job.box.id);
      at(now + d, () => {
        b.due[job.bay]--; b.dueAll--;
        putDown(b, job.bay, row, job.box);
        add('ycMoves', 1); c.busy = false; job.done(); yardWork(b);
      });
    });
  }
  function digOut(b, c, job, k, hoist) {
    const box = job.box, st = b.stacks[job.bay][box.row];
    if (st[st.length - 1] !== box.id) {                      // something is on top: move it aside first
      const top = boxes[st[st.length - 1]], from = box.row, ft = st.length - 1;
      const row = chooseRow(b, job.bay, top, from);
      if (row < 0) { at(now + 300, () => digOut(b, c, job, k, hoist)); return; }
      const d = hoist(top.id, 100 + k + job.box.id % 97), tt = b.stacks[job.bay][row].length;
      if (recording) rec.yLift.push(b.i, c.i, now, now + d, c.x, c.x, from, ft, row, tt, top.id);
      at(now + d, () => {
        const m = lift(b, job.bay, from); putDown(b, job.bay, row, m);
        add('rehandles', 1); add('ycMoves', 1);
        digOut(b, c, job, k + 1, hoist);
      });
      return;
    }
    const d = hoist(box.id, 2);
    if (recording) rec.yLift.push(b.i, c.i, now, now + d, c.x, c.x, box.row, box.tier, -1, 0, box.id);
    at(now + d, () => {
      lift(b, job.bay, box.row);
      add('outs', 1); add('ycMoves', 1); c.busy = false; job.done(); yardWork(b);
    });
  }

  // ---- tractors ---------------------------------------------------------------------------------------------------
  const tractors = [];
  function addTractors(n, home) {
    for (let i = 0; i < n; i++) tractors.push({ i: tractors.length, home, x: L.quayLen * (0.2 + (0.6 * i) / n), z: 40, atBlock: null, bx: 0, box: null, idle: true, task: null });
  }
  const RAIL = 100;
  addTractors(C.trucks, -1); addTractors(6, RAIL);
  function legCrane(tr, q) {
    const p = tr.atBlock ? routeBlockToCrane(L, tr.atBlock, tr.bx, q.x)
      : tr.z > L.yardZ1 ? [tr.x, tr.z, tr.x, L.backRoad, L.aisles[1], L.backRoad, L.aisles[1], 61, q.x - 24, 61, q.x, CRANE_LANE]
        : [tr.x, tr.z, tr.x + 16, CRANE_LANE + 12, tr.x + 20, 57, q.x - 24, 57, q.x - 16, CRANE_LANE + 12, q.x, CRANE_LANE];
    tr.atBlock = null; tr.x = q.x; tr.z = CRANE_LANE;
    return p;
  }
  function legBlock(tr, b, bx) {
    const p = tr.atBlock ? routeBlockToBlock(L, tr.atBlock, tr.bx, b, bx)
      : tr.z > L.yardZ1 ? reverse(routeToPoint(L, b, bx, tr.x, tr.z)) : routeCraneToBlock(L, tr.x, b, bx);
    tr.atBlock = b; tr.bx = bx; tr.x = bx; tr.z = b.laneZ;
    return p;
  }
  function legRail(tr, x) {
    const p = tr.atBlock ? routeToPoint(L, tr.atBlock, tr.bx, x, L.railZ - 9)
      : tr.z > L.yardZ1 ? [tr.x, tr.z, x, L.railZ - 9]
        : [tr.x, tr.z, tr.x + 20, 57, L.aisles[1], 57, L.aisles[1], L.backRoad, x, L.backRoad, x, L.railZ - 9];
    tr.atBlock = null; tr.x = x; tr.z = L.railZ - 9;
    return p;
  }
  function drive(tr, p, then) {
    const m = length(p), d = m / SPEED + 12;
    add('tractorKm', m / 1000);
    if (recording) rec.trLeg.push(tr.i, now, now + d, path(p), tr.box ? tr.box.id : -1);
    at(now + d, then);
  }

  // ---- quay cranes and ships --------------------------------------------------------------------------------------
  const Q = Array.from({ length: C.cranes }, (_, i) => ({
    i, x: ((i + 0.5) / C.cranes) * L.quayLen, ship: null, bay: null, busy: false, down: false, waiting: [], coming: 0, calls: 0, moves: 0, reach: 0,
  }));
  if (recording) rec.q0 = Q.map((q) => q.x);
  const berthed = [];
  let queue = [];
  let tugs = C.tugs, pilots = C.pilots, channelFree = T0;

  function bayPlan(s) {
    const R = [];
    for (let i = 0; i < s.bays; i++) R.push(0.35 + luck.u(s.id * 50 + i, 7));
    const sum = R.reduce((a, b) => a + b, 0);
    s.bayList = R.map((_, i) => ({ i, ship: s, off: ((i + 0.5) / s.bays - 0.5) * s.len * 0.74, dis: [], load: [], asked: 0, inflight: 0, arrived: [], crane: null, open: false }));
    const deal = (list, key) => {
      let k = 0, acc = 0;
      for (let i = 0; i < s.bays; i++) {
        acc += (R[i] / sum) * list.length;
        const end = i === s.bays - 1 ? list.length : Math.round(acc);
        while (k < end) s.bayList[i][key].push(list[k++]);
      }
    };
    deal(s.dis, 'dis'); deal(s.load, 'load');
    for (const b of s.bayList) { b.nDis = b.dis.length; b.nLoad = b.load.length; }
  }
  const left = (b) => b.dis.length + b.load.length + b.inflight;
  const shipLeft = (s) => s.bayList.reduce((a, b) => a + left(b), 0);

  function arrive(s) {
    s.t = { arr: now }; s.state = 'anchor'; queue.push(s); note('ship', `${s.name} has reached the anchorage`, { ship: s.id });
    tryBerth();
  }
  function findSpot(s) {
    const gaps = [], sorted = [...berthed].sort((a, b) => a.x - b.x);
    let e = 6;
    for (const o of sorted) { gaps.push([e, o.x - o.len / 2 - 18]); e = o.x + o.len / 2 + 18; }
    gaps.push([e, L.quayLen - 6]);
    let best = null;
    for (const [a, b] of gaps) {
      const w = b - a;
      if (w < s.len) continue;
      if (!best || (C.berthPolicy === 'fit' ? w < best.w : false)) best = { w, x: a + s.len / 2, hug: a };
    }
    if (!best) return null;
    return best.x;
  }
  let berthPoll = false;
  function tryBerth() {
    let again = false;
    const order = C.berthPolicy === 'fit' ? [...queue].sort((a, b) => a.t.arr + a.moves * 9 - (b.t.arr + b.moves * 9)) : [...queue];
    for (const s of order) {
      const x = findSpot(s);
      const calm = windAt(C, now) < WIND_SEA, tide = !s.deep || tideAt(now) > 1.5;
      if (x !== null && calm && tide && tugs >= 2 && pilots >= 1 && now >= channelFree) {
        queue = queue.filter((q) => q !== s);
        s.x = x; s.state = 'moving'; berthed.push(s); tugs -= 2; pilots--; channelFree = now + 25 * 60;
        s.t.in = now;
        const d = 75 * 60;
        at(now + d, () => {
          tugs += 2; pilots++; s.state = 'alongside'; s.t.berth = now;
          note('ship', `${s.name} is alongside`, { ship: s.id });
          bayPlan(s); assign(); tryBerth(); tryLeave();
        });
        again = true; break;
      }
      if (x !== null && C.berthPolicy !== 'fit') break;       // first come, first served: nobody overtakes
      if (C.berthPolicy !== 'fit') break;
    }
    if (again) return tryBerth();
    if (queue.length && !berthPoll) { berthPoll = true; at(now + 600, () => { berthPoll = false; tryBerth(); }); }
  }
  function finished(s) {
    if (s.t.done || shipLeft(s) > 0 || Q.some((q) => q.ship === s && q.busy)) return;
    s.t.done = now; s.state = 'ready';
    for (const q of Q) if (q.ship === s) { q.ship = null; q.bay = null; }
    note('ship', `${s.name} has finished cargo`, { ship: s.id });
    assign(); at(now + 40 * 60, tryLeave);
  }
  let leavePoll = false;
  function tryLeave() {
    let waiting = false;
    for (const s of berthed) {
      if (s.state !== 'ready' || now < s.t.done + 40 * 60) { if (s.state === 'ready') waiting = true; continue; }
      if (windAt(C, now) < WIND_SEA && tugs >= 1 && pilots >= 1 && now >= channelFree && (!s.deep || tideAt(now) > 1.2)) {
        s.state = 'leaving'; tugs--; pilots--; channelFree = now + 25 * 60; s.t.out = now;
        at(now + 15 * 60, () => { berthed.splice(berthed.indexOf(s), 1); tryBerth(); });
        at(now + 60 * 60, () => {
          tugs++; pilots++; s.state = 'gone'; s.t.gone = now;
          const hrs = (s.t.done - s.t.berth) / H;
          S.shoreKwh[hi(now)] += 0;
          addSpan('shoreKwh', s.t.berth, s.t.out, s.aux * C.shorePower); addSpan('auxKwh', s.t.berth, s.t.out, s.aux * (1 - C.shorePower));
          s.berthHours = hrs; note('ship', `${s.name} has sailed`, { ship: s.id });
          tryBerth(); tryLeave();
        });
        return tryLeave();
      }
      waiting = true;
    }
    if (waiting && !leavePoll) { leavePoll = true; at(now + 600, () => { leavePoll = false; tryLeave(); }); }
  }

  // Give every ship its cranes. Cranes share one pair of rails, so their order along the quay never changes.
  function assign() {
    const live = berthed.filter((s) => s.state === 'alongside' && shipLeft(s) > 0).sort((a, b) => a.x - b.x);
    const avail = Q.filter((q) => !q.down);
    if (!live.length) { poke(); return; }
    const want = live.map(() => 0), cap = live.map((s) => {
      const open = s.bayList.filter((b) => left(b) > 0).length;
      return Math.min(s.want, C.maxCranesPerShip, Math.max(1, Math.ceil(open * 0.6)));
    });
    for (let k = 0; k < avail.length; k++) {
      let bi = -1, bv = -1;
      live.forEach((s, i) => {
        if (want[i] >= cap[i]) return;
        const v = want[i] === 0 ? 1e9 : shipLeft(s) / want[i];
        if (v > bv) { bv = v; bi = i; }
      });
      if (bi < 0) break;
      want[bi]++;
    }
    const slots = [];
    live.forEach((s, i) => { for (let k = 0; k < want[i]; k++) slots.push({ s, x: s.x + ((k + 0.5) / want[i] - 0.5) * s.len * 0.7 }); });
    const n = avail.length, m = slots.length, D = Array.from({ length: m + 1 }, () => new Float64Array(n + 1).fill(1e12));
    for (let j = 0; j <= n; j++) D[0][j] = 0;
    const cost = (sl, q) => Math.abs(q.x - sl.x) - (q.ship === sl.s ? (q.bay ? 900 : 300) : 0);
    for (let i = 1; i <= m; i++) for (let j = i; j <= n; j++) D[i][j] = Math.min(D[i][j - 1], D[i - 1][j - 1] + cost(slots[i - 1], avail[j - 1]));
    const got = new Map();
    for (let i = m, j = n; i > 0; j--) if (D[i][j] !== D[i][j - 1]) { got.set(avail[j - 1], slots[i - 1].s); i--; }
    for (const q of avail) {
      const s = got.get(q) || null;
      if (q.ship !== s) {
        if (q.bay && q.bay.crane === q) q.bay.crane = null;
        q.bay = null; q.ship = s;
      }
    }
    poke();
  }
  let poked = false;
  function poke() { if (poked) return; poked = true; at(now, () => { poked = false; for (const q of Q) craneNext(q); feed(); }); }

  function roll(q, x) {
    const d = Math.abs(x - q.x) / CRANE_SPEED;
    if (d < 0.5) return 0;
    if (recording) rec.qMove.push(q.i, now, now + d, q.x, x);
    q.x = x; return d;
  }
  // Can crane q work at x? Idle neighbours are pushed along; busy ones are not.
  function room(q, x, doIt) {
    for (const dir of [-1, 1]) {
      let edge = x;
      for (let j = q.i + dir; j >= 0 && j < Q.length; j += dir) {
        const o = Q[j];
        const okx = dir < 0 ? o.x <= edge - CRANE_GAP : o.x >= edge + CRANE_GAP;
        if (okx) break;
        if (o.busy || (o.bay && !o.down)) return false;
        const nx = edge + dir * CRANE_GAP;
        if (nx < -40 || nx > L.quayLen + 40) return false;
        if (doIt) roll(o, nx);
        edge = nx;
      }
    }
    return true;
  }
  function pickShipBay(q) {
    const s = q.ship, mates = Q.filter((o) => o.ship === s && !o.down), r = mates.indexOf(q), n = mates.length;
    const free = s.bayList.filter((b) => left(b) > 0 && !b.crane);
    if (!free.length) return null;
    const all = s.bayList.filter((b) => left(b) > 0), tot = all.reduce((a, b) => a + left(b), 0);
    let acc = 0, best = null, bc = Infinity;
    for (const b of all) {
      const mid = (acc + left(b) / 2) / tot; acc += left(b);
      if (b.crane) continue;
      const seg = clamp(Math.floor(mid * n), 0, n - 1);
      const c = Math.abs(seg - r) * 1000 + (b.open ? -400 : 0) + Math.abs(s.x + b.off - q.x);
      if (c < bc && room(q, s.x + b.off, false)) { bc = c; best = b; }
    }
    return best;
  }
  function release(q) { if (q.waiting.length) for (const tr of q.waiting.splice(0)) free(tr); }
  function craneNext(q) {
    if (q.busy || q.down) return;
    if (!q.ship) { release(q); return; }
    if (q.ship.state !== 'alongside') return;
    if (q.bay && left(q.bay) === 0) { q.bay.crane = null; q.bay = null; finished(q.ship); if (!q.ship) { release(q); return; } }
    if (!q.bay) {
      const b = pickShipBay(q);
      if (!b) {
        if (!q.ship.bayList.some((v) => left(v) > 0 && !v.crane)) { q.ship = null; release(q); }
        return;
      }
      room(q, q.ship.x + b.off, true);
      q.bay = b; b.crane = q;
      const far = Math.abs(q.ship.x + b.off - q.x) > 4, team = far ? q.waiting.splice(0) : [];
      const d = roll(q, q.ship.x + b.off) + (b.open ? 60 : luck.around(9 * 60, 0.3, q.ship.id * 50 + b.i, 9, now));  // hatch covers and lashings
      b.open = true; q.busy = true;
      for (const tr of team) sendEmpty(tr, q);
      at(now + d, () => { q.busy = false; craneNext(q); });
      feed(); poke();
      return;
    }
    if (windAt(C, now) >= WIND_STOP) { if (!q.stopped) { q.stopped = true; at(now + 600, () => { q.stopped = false; craneNext(q); }); } return; }
    const b = q.bay, slow = 1 + Math.max(0, windAt(C, now) - 11) * 0.045;
    if (b.dis.length) {
      const tr = q.waiting.shift();
      if (!tr) { feed(); return; }
      const box = boxes[b.dis.pop()];
      const d = luck.around(103, 0.2, box.id, 21, now) * slow;
      hoist(q, box, 0, d, () => {
        tr.box = box; box.landed = now; place(box, 1, tr.i); toYard(tr);
        if (!q.ship) return;
      });
      feed();
      return;
    }
    const tr = b.arrived.shift();
    if (tr) {
      const box = tr.box, d = luck.around(103, 0.2, box.id, 22, now) * slow;
      hoist(q, box, 1, d, () => { b.inflight--; tr.box = null; place(box, 2, b.ship.id, b.i, 1); free(tr); });
      feed();
      return;
    }
    feed();
  }
  function hoist(q, box, dir, d, end) {
    q.busy = true;
    if (recording) rec.qLift.push(q.i, now, now + d, box.id, dir, q.ship.id, q.bay.i);
    add('qMoves', 1); q.moves++;
    at(now + d, () => { q.busy = false; end(); craneNext(q); });
  }

  // Which boxes a crane still needs tractors for: 1 an empty one to unload, 2 a box to fetch from the yard, 0 nothing.
  function need(q) {
    if (!q.bay || q.down || !q.ship) return 0;
    const b = q.bay, line = q.coming + q.waiting.length + b.inflight;
    if (line >= C.lookahead) return 0;
    if (b.dis.length > q.coming + q.waiting.length) return 1;
    if (b.load.length) return 2;
    if (q.ship.bayList.some((v) => !v.crane && v.dis.length) && q.coming + q.waiting.length < 2) return 1;
    return 0;
  }
  function free(tr) {
    if (tr.home === RAIL && !C.pooled) { tr.idle = true; railFeed(); return; }
    // Tractors that finished under a crane can serve it again without moving.
    tr.idle = true; feed(); if (C.pooled) railFeed();
  }
  let feeding = false, crewKey = 0;
  function feed() {
    if (feeding) return;
    let any = false;
    for (let i = 0; i < tractors.length; i++) if (tractors[i].idle && (C.pooled || tractors[i].home !== RAIL)) { any = true; break; }
    if (!any) return;
    feeding = true;
    const working = Q.filter((q) => q.bay && !q.down && q.ship);
    if (!C.pooled && working.length) {                         // each working crane keeps its own team
      let key = tractors.length;
      for (const q of working) key = key * 31 + q.i + 1;
      if (key !== crewKey) {
        crewKey = key;
        const team = tractors.filter((t) => t.home !== RAIL), per = team.length / working.length;
        team.forEach((t, i) => { t.crew = working[Math.min(working.length - 1, Math.floor(i / per))].i; });
      }
    }
    for (let guard = 0; guard < 400; guard++) {
      if (!tractors.some((t) => t.idle)) break;
      let bq = null, bt = null, bk = 0, best = Infinity;
      for (const q of working) {
        const k = need(q);
        if (!k) continue;
        const line = q.coming + q.waiting.length + q.bay.inflight;
        let near = null, nd = Infinity;
        for (let i = 0; i < tractors.length; i++) {
          const tr = tractors[i];
          if (!tr.idle || (!C.pooled && (tr.crew !== q.i || tr.home === RAIL))) continue;
          const d = Math.abs(tr.x - q.x) + Math.abs(tr.z - CRANE_LANE);
          if (d < nd) { nd = d; near = tr; }
        }
        if (!near) continue;
        const s = line * 420 + nd / SPEED;
        if (s < best) { best = s; bq = q; bt = near; bk = k; }
      }
      if (!bq) break;
      if (bk === 1) sendEmpty(bt, bq); else fetch(bt, bq);
    }
    feeding = false;
  }
  function sendEmpty(tr, q) {
    tr.idle = false;
    const reach = () => {
      q.coming--;
      if (!q.ship || q.down || !need1(q)) { free(tr); return; }
      q.waiting.push(tr); craneNext(q);
    };
    q.coming++;
    if (!tr.atBlock && tr.z === CRANE_LANE && Math.abs(tr.x - q.x) < 3) { at(now + 15, reach); return; }
    drive(tr, legCrane(tr, q), reach);
  }
  const need1 = (q) => q.bay || (q.ship && shipLeft(q.ship) > 0);
  function blockers(id) {
    const o = boxes[id];
    if (o.block < 0 || o.row < 0) return 99;
    return blocks[o.block].stacks[o.bay][o.row].length - 1 - o.tier;
  }
  function fetch(tr, q) {
    const b = q.bay;
    let bi = -1, bc = Infinity;
    for (let i = b.load.length - 1, k = 0; i >= 0 && k < 24; i--, k++) {
      const o = boxes[b.load[i]], v = blockers(b.load[i]);
      if (v === 99 || o.booked) continue;
      const c = v * 60 + (tr.atBlock ? Math.abs(blocks[o.block].x0 - tr.atBlock.x0) + Math.abs(blocks[o.block].z0 - tr.atBlock.z0) : 0) * 0.05;
      if (c < bc) { bc = c; bi = i; }
    }
    if (bi < 0) {                                              // none of these has reached the yard: leave them for the next ship
      const n = b.load.length; b.load.length = 0; add('rolled', n); b.ship.rolled = (b.ship.rolled || 0) + n;
      at(now + 1, () => craneNext(q)); return;
    }
    const box = boxes[b.load[bi]]; b.load.splice(bi, 1); b.inflight++; box.booked = true;
    tr.idle = false;
    const blk = blocks[box.block];
    drive(tr, legBlock(tr, blk, blk.bays[box.bay].x), () => yardJob(blk, {
      out: true, box, bay: box.bay, cls: 0,
      done: () => {
        tr.box = box; place(box, 1, tr.i);
        const c = b.crane || q;
        drive(tr, legCrane(tr, c), () => { b.arrived.push(tr); if (b.crane) craneNext(b.crane); else poke(); });
      },
    }));
  }
  // Medicine is collected by arrangement: its haulier has already said when it can come, so that part is known, not luck.
  const known = (box) => (box.goods === 'Medicines' ? -Infinity : now);
  function toYard(tr) {
    const box = tr.box;
    box.held = box.kind === 'import' && luck.u(box.id, 30, now) < C.inspect;
    const slot = chooseBay(box, tr.x, true);
    if (!slot) { at(now + 900, () => toYard(tr)); return; }    // the yard is full: the tractor waits, and so does the crane
    if (box.kind === 'tranship') giveShip(box);
    let dw = 0;
    if (box.kind === 'import') {
      dw = dwellFor(luck.u(box.id, 31, known(box)), C);
      box.est = now + dw * Math.exp(0.35 * luck.n(box.id, 32, now));
    }
    reserve(slot, box);
    drive(tr, legBlock(tr, slot.b, slot.b.bays[slot.bay].x), () => yardJob(slot.b, {
      out: false, box, bay: slot.bay, cls: 0,
      done: () => { tr.box = null; free(tr); if (box.kind === 'import') planExit(box, dw); },
    }));
  }
  function giveShip(box) {
    for (const s of ships) {
      if (s.arr < now + 14 * H || !s.wantTranship || s.bayList) continue;
      s.wantTranship--; s.load.push(box.id); box.shipOut = s.id; box.est = s.eta; return;
    }
    box.est = now + 5 * DAY;
  }

  // ---- road lorries and the gate ----------------------------------------------------------------------------------
  const visits = new Map();
  const gateQ = [], outQ = [], scanQ = [];
  let gateBusy = 0, outBusy = 0, scanBusy = 0;
  function planExit(box, dw) {
    if (box.mode === 'rail') { railWait.push(box.id); return; }
    let day = Math.floor((now + dw) / DAY);
    const k = known(box), u1 = luck.u(box.id, 33, k), u2 = luck.u(box.id, 34, k);
    let t = visitTime(day, u1, u2, C);
    while (t < now + 1.5 * H) t = visitTime(++day, u1, u2, C);
    book(box, day, 0);
  }
  function book(box, day, kind) {
    const k = box.goods === 'Medicines' ? -Infinity : day * DAY, u1 = box.u1 ?? luck.u(box.id, 33, k), u2 = box.u2 ?? luck.u(box.id, 34, k);
    const v = { box, day, kind, u1, u2, tok: 0 };
    visits.set(box.id, v); schedule(v);
  }
  function schedule(v) {
    const tok = ++v.tok;
    let t = visitTime(v.day, v.u1, v.u2, C);
    if (t < now) t = now + v.u1 * H;
    if (t > END) return;
    at(t, () => { if (v.tok !== tok) return; visits.delete(v.box.id); lorry(v.box, v.kind); });
  }
  let lorries = 0;
  function lorry(box, kind) {
    const k = { i: lorries++, box: box.id, kind, arr: now, legs: [], color: box.id % 7 };
    if (recording) rec.trucks.push(k);
    if (kind === 0) box.booked = true;
    if (kind === 1) place(box, 3, k.i);
    gateQ.push({ k, box }); gateIn();
  }
  const gateShut = () => C.gateDown && now >= C.gateDown.from * H && now < C.gateDown.to * H;
  function gateIn() {
    while (gateBusy < C.gateIn && gateQ.length && !gateShut()) {
      const { k, box } = gateQ.shift();
      gateBusy++; k.svc = now;
      const d = luck.around(115, 0.3, box.id, 51, now);
      at(now + d, () => { gateBusy--; add('gateIn', 1); enter(k, box); gateIn(); });
    }
  }
  function ldrive(k, p, then) {
    const m = length(p), d = m / 4.6 + 14;
    add('truckKm', m / 1000);
    if (recording) k.legs.push(now, now + d, path(p), k.load ? k.box : -1);
    at(now + d, then);
  }
  function enter(k, box) {
    k.inT = now; k.load = k.kind === 1;
    let blk, bay;
    if (k.kind === 1) {
      const slot = chooseBay(box, L.gateInX, false);
      if (!slot) { at(now + 900, () => enter(k, box)); return; }
      reserve(slot, box); blk = slot.b; bay = slot.bay;
    } else { blk = blocks[box.block]; bay = box.bay; }
    const bx = blk.bays[bay].x;
    ldrive(k, reverse(routeToPoint(L, blk, bx, L.gateInX, L.gateZ)), () => {
      k.atYard = now;
      at(now + luck.around(210, 0.3, box.id, 55, now), () => yardJob(blk, {   // twist-locks, seal check, positioning
        out: k.kind === 0, box, bay, cls: 1,
        done: () => {
          k.served = now; k.load = k.kind === 0;
          if (k.kind === 0) place(box, 3, k.i);
          at(now + luck.around(170, 0.3, box.id, 56, now), () => {
          if (box.held && k.kind === 0) ldrive(k, routeToPoint(L, blk, bx, L.scanX, L.scanZ), () => { scanQ.push({ k, box }); scan(); });
          else ldrive(k, routeToPoint(L, blk, bx, L.gateOutX, L.gateZ), () => leave(k, box));
          });
        },
      }));
    });
  }
  function scan() {
    while (scanBusy < C.scanners && scanQ.length) {
      const { k, box } = scanQ.shift(); scanBusy++;
      k.scan = now;
      const d = luck.around(8 * 60, 0.25, box.id, 52, now) + (luck.u(box.id, 53, now) < 0.06 ? 50 * 60 : 0);
      at(now + d, () => {
        scanBusy--; add('inspected', 1); scan();
        ldrive(k, [L.scanX, L.scanZ, L.gateOutX, L.scanZ, L.gateOutX, L.gateZ], () => leave(k, box));
      });
    }
  }
  function leave(k, box) { outQ.push({ k, box }); goOut(); }
  function goOut() {
    while (outBusy < C.gateOut && outQ.length) {
      const { k, box } = outQ.shift(); outBusy++;
      at(now + luck.around(60, 0.3, box.id, 54, now), () => {
        outBusy--; k.exit = now;
        if (k.kind === 0) { place(box, 5); box.left = now; }
        const hour = (now / H) % 24;
        truckLog.push([now, (now - k.arr) / 60, (k.svc - k.arr) / 60, k.kind, k.arr]);
        if (((hour % 24) + 24) % 24 >= 22 || ((hour % 24) + 24) % 24 < 6) add('nightTrucks', 1);
        goOut();
      });
    }
  }

  // ---- rail -------------------------------------------------------------------------------------------------------
  const railWait = [], railIn = [];
  let train = null, trainNo = 0;
  function trainArrive() {
    const every = 24 / C.trainsPerDay;
    const n = trainNo++;
    train = { i: n, arr: now, dep: now + Math.min(5, every - 0.7) * H, unload: [], want: C.trainBoxes, loading: 0, loaded: 0, off: 0, handler: [0, 0], arrived: [], slots: [] };
    while (railIn.length && train.unload.length < C.trainBoxes) train.unload.push(railIn.shift());
    if (recording) rec.trains.push({ i: n, arr: now, dep: train.dep, on: train.unload.slice(), log: [] });
    const me = train;
    at(train.dep, () => {
      if (train !== me) return;
      if (me.loading > 0) add('missedRail', me.loading);
      for (const tr of me.arrived.splice(0)) railBack(tr);
      for (const id of me.unload) railIn.unshift(id);
      if (recording) rec.trains[me.i].dep = now;
      train = null;
    });
    at(now + every * H, trainArrive);
    railFeed();
  }
  const wagonX = (k) => L.railX0 + ((k % C.trainBoxes) + 0.5) * (L.railLen / C.trainBoxes);
  function railBack(tr) {                                      // the train has gone: the box goes back into the yard
    const box = tr.box, slot = chooseBay(box, tr.x, false);
    if (!slot) { at(now + 900, () => railBack(tr)); return; }
    box.booked = false; reserve(slot, box);
    drive(tr, legBlock(tr, slot.b, slot.b.bays[slot.bay].x), () => yardJob(slot.b, { out: false, box, bay: slot.bay, cls: 2, done: () => { tr.box = null; railWait.unshift(box.id); free(tr); } }));
  }
  function railFeed() {
    if (!train) return;
    const T = train;
    for (const tr of tractors) {
      if (!tr.idle || (!C.pooled && tr.home !== RAIL)) continue;
      if (C.pooled && tr.home !== RAIL && T.unload.length + Math.min(railWait.length, T.want - T.loading - T.loaded) < 8) continue;
      if (T.unload.length && now < T.dep - 1500) {
        const box = boxes[T.unload.pop()], k = T.off++;
        tr.idle = false;
        drive(tr, legRail(tr, wagonX(k)), () => railLift(T, () => {
          tr.box = box; place(box, 1, tr.i); if (recording) rec.trains[T.i].log.push(now, k, -1, box.id);
          const slot = chooseBay(box, tr.x, false);
          if (!slot) { tr.box = null; free(tr); return; }
          reserve(slot, box);
          drive(tr, legBlock(tr, slot.b, slot.b.bays[slot.bay].x), () => yardJob(slot.b, { out: false, box, bay: slot.bay, cls: 2, done: () => { tr.box = null; free(tr); } }));
        }));
      } else if (railWait.length && T.loading + T.loaded < T.want && now < T.dep - 2400) {
        const box = boxes[railWait.shift()];
        if (box.block < 0 || box.row < 0) continue;
        T.loading++; tr.idle = false; box.booked = true;
        const blk = blocks[box.block], k = T.loading + T.loaded - 1;
        drive(tr, legBlock(tr, blk, blk.bays[box.bay].x), () => yardJob(blk, {
          out: true, box, bay: box.bay, cls: 2,
          done: () => {
            tr.box = box; place(box, 1, tr.i);
            drive(tr, legRail(tr, wagonX(k)), () => {
              if (train !== T) { railBack(tr); return; }
              T.arrived.push(tr);
              railLift(T, () => {
                const i = T.arrived.indexOf(tr);
                if (i < 0) return;                             // it missed the train and is already on its way back
                T.arrived.splice(i, 1); T.loading--; T.loaded++; tr.box = null;
                place(box, 4, T.i, k); if (recording) rec.trains[T.i].log.push(now, k, 1, box.id);
                free(tr);
              });
            });
          },
        }));
      }
    }
  }
  function railLift(T, then) {                                 // two reach stackers serve the train
    const i = T.handler[0] <= T.handler[1] ? 0 : 1;
    const s = Math.max(now, T.handler[i]), d = 105;
    T.handler[i] = s + d; at(s + d, then);
  }

  // ---- hourly readings --------------------------------------------------------------------------------------------
  function reading() {
    const h = hi(now);
    S.stock[h] = stock; S.reefers[h] = reefers; S.waitingShips[h] = queue.length; S.gateQueue[h] = gateQ.length;
    S.berthed[h] = berthed.filter((s) => s.state === 'alongside' || s.state === 'ready').length;
    S.qHours[h] = Q.filter((q) => q.bay).length;
    if (opts.onHour) opts.onHour({ now, blocks, boxes, Q, stock, berthed, queue, tractors, ships });
    at(now + H, reading);
  }

  // ---- start ------------------------------------------------------------------------------------------------------
  for (const [, id] of trade.prefill) {
    const box = boxes[id], slot = chooseBay(box, L.quayLen * luck.u(id, 41), true);
    if (!slot) { box.lost = true; continue; }
    const row = chooseRow(slot.b, slot.bay, box);
    putDown(slot.b, slot.bay, row, box);
  }
  for (const s of ships) for (const id of s.dis) place(boxes[id], 2, s.id, -1, 0);
  for (const [, id] of trade.prefill) {
    const box = boxes[id];
    if (box.kind !== 'import' || box.lost) continue;
    if (box.mode === 'rail') railWait.push(id); else book(box, box.day, 0);
  }
  for (const v of trade.inbound) {
    const box = boxes[v.box];
    if (box.mode === 'rail') at(v.day * DAY + box.u1 * 20 * H, () => railIn.push(box.id));
    else book(box, v.day, 1);
  }
  for (const s of ships) if (!s.ghost && s.arr <= END) at(s.arr, () => arrive(s));
  at(T0 + 2 * H, trainArrive);
  if (C.craneDown) {
    const { crane, from, to } = C.craneDown;
    at(from * H, () => {
      const q = Q[crane]; q.down = true;
      if (q.bay) { q.bay.crane = null; q.bay = null; }
      q.ship = null;
      for (const tr of q.waiting.splice(0)) free(tr);
      if (recording) rec.qDown.push(crane, now, to * H);
      note('alarm', `Crane ${crane + 1} has failed`, { crane });
      assign();
    });
    at(to * H, () => { Q[crane].down = false; note('good', `Crane ${crane + 1} is back in service`, { crane }); assign(); });
  }
  if (C.storm) {
    let told = 0;
    for (let h = C.storm.from; h <= C.storm.to + 1; h += 1 / 6) at(h * H, () => {
      const w = windAt(C, now);
      if (w >= WIND_STOP && !told) { told = 1; note('alarm', `Wind ${w.toFixed(0)} m/s: quay cranes stop`); }
      if (w < WIND_STOP && told === 1) { told = 2; note('good', 'Wind has dropped: quay cranes restart'); }
      poke();
    });
  }
  if (C.gateDown) at(C.gateDown.to * H + 1, gateIn);
  // Decisions taken during the run. Everything before each one is identical to the run without it.
  for (const ch of C.changes || []) at(ch.t, () => {
    Object.assign(C, ch.set);
    if (ch.set.trucks !== undefined) { const have = tractors.filter((t) => t.home !== RAIL).length; if (ch.set.trucks > have) addTractors(ch.set.trucks - have, -1); }
    if ('appointments' in ch.set || 'truckBan' in ch.set) for (const v of visits.values()) schedule(v);
    assign(); tryBerth(); gateIn(); railFeed(); for (const b of blocks) yardWork(b);
  });
  at(T0, reading);

  let steps = 0;
  while (heap.n && heap.peek() <= END) {
    now = heap.peek(); heap.pop()(); steps++;
    if (opts.onEvent) opts.onEvent({ now, blocks, boxes, Q, stock, C, tractors, ships, berthed, steps });
  }
  now = END;
  for (const s of ships) if (s.t && s.t.berth !== undefined && s.t.out === undefined) {
    addSpan('shoreKwh', s.t.berth, END, s.aux * C.shorePower); addSpan('auxKwh', s.t.berth, END, s.aux * (1 - C.shorePower));
  }
  for (const b of blocks) for (const bay of b.stacks) for (const st of bay) for (const id of st) if (boxes[id].offPlug !== undefined) addSpan('plugLost', boxes[id].offPlug, END, 1);

  const out = {
    cfg: C, L, T0, END, steps, watched: opts.watch === undefined ? undefined : boxes[opts.watch]?.left, series: S, truckLog, totalCap, stock,
    ships: ships.filter((s) => s.t).map((s) => ({
      id: s.id, name: s.name, cls: s.cls, className: s.className, len: s.len, beam: s.beam, bays: s.bays, across: s.across, deck: s.deck, eta: s.eta, moves: s.moves,
      nDis: s.dis.length, nLoad: s.load.length, x: s.x, rate: s.rate, aux: s.aux, rolled: s.rolled || 0, left: s.bayList ? shipLeft(s) : s.moves, ...s.t,
      bayMoves: s.bayList ? s.bayList.map((b) => [b.off, b.nDis, b.nLoad]) : null,
    })),
    coming: ships.filter((s) => !s.t && !s.ghost).map((s) => ({ id: s.id, name: s.name, cls: s.cls, className: s.className, len: s.len, eta: s.eta, arr: s.arr, moves: s.moves })),
  };
  if (recording) { rec.initialCranes = initialCranes; rec.boxes = boxes; out.rec = rec; }
  return out;
}
