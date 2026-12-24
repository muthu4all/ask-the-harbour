// The planner. It tries plans on simulated futures, keeps the best, then marks the winners again on futures it has not seen.
// It is never shown the future that will actually be played: that one is future 0, and the planner starts at 1.
import { simulate, windAt, WIND_STOP } from './sim.js';
import { measure } from './measure.js';
import { mean } from './util.js';
import { H } from './world.js';

export const PARTIES = ['ships', 'hauliers', 'terminal', 'cargo', 'neighbours'];
export const PARTY_NAMES = { ships: 'Shipping lines', hauliers: 'Road hauliers', terminal: 'The terminal', cargo: 'Cargo owners', neighbours: 'Neighbours' };

export const LEVERS = {
  yardPolicy: { smart: 'Stack each box by when it is expected to leave' },
  pooled: { true: 'Share every tractor between all the cranes' },
  quayFirst: { true: 'Yard cranes serve ships before lorries', false: 'Yard cranes take whoever has waited longest' },
  berthPolicy: { fit: 'Let a small ship go first when a large one cannot berth' },
  lookahead: { 3: 'Call fewer tractors ahead', 6: 'Call more tractors ahead' },
  maxCranesPerShip: { 3: 'No more than three cranes on one ship', 5: 'Up to five cranes on one ship' },
  appointments: { 0.4: 'Move two in five lorry visits out of the rush', 0.7: 'Move seven in ten lorry visits out of the rush' },
  trucks: { 60: 'Hire twelve more tractors' },
};
export const describe = (set) => Object.entries(set).map(([k, v]) => LEVERS[k]?.[v]).filter(Boolean);

export function runJob(job) {
  const r = simulate(job.cfg, { record: false, watch: job.watch?.box });
  const m = measure(r, job.from, job.to);
  if (job.set && job.set.trucks) m.cost.terminal += (job.set.trucks - (job.base || 48)) * 34 * (job.to - job.from) / H;   // hired tractors and drivers
  m.cost.total = PARTIES.reduce((a, k) => a + m.cost[k], 0);
  if (job.watch) { m.watch = r.watched !== undefined && r.watched < job.watch.by; }     // did one box we care about get away in time?
  return m;
}
// The moment the wind will stop the cranes, if a storm is forecast after `now`.
export function stormAt(cfg, now) { if (cfg.storm) for (let t = now; t < cfg.hours * H; t += 600) if (windAt(cfg, t) >= WIND_STOP) return t; return null; }
export function jobFor(cfg, now, set, future, span = 36, watch = null) {
  const until = Math.min(cfg.hours, now / H + span);
  const changes = [...(cfg.changes || []), ...(set ? [{ t: now, set }] : [])];
  return { cfg: { ...cfg, changes, future, futureFrom: now, until }, from: now, to: until * H, set, base: cfg.trucks, watch };
}
const score = (m, w) => PARTIES.reduce((a, k) => a + m.cost[k] * (w[k] ?? 1), 0);

const S = { yardPolicy: 'smart' }, P = { pooled: true }, Q = { quayFirst: true }, B = { berthPolicy: 'fit' };
const FIRST = [
  S, P, Q, B, { appointments: 0.4 }, { trucks: 60 }, { maxCranesPerShip: 5 },
  { ...S, ...P }, { ...S, ...P, ...B }, { ...S, ...P, ...Q }, { ...S, ...P, ...Q, ...B }, { ...S, ...P, ...B, appointments: 0.4 },
  { ...S, ...P, ...Q, ...B, appointments: 0.4 }, { ...S, ...B, appointments: 0.7 },
];
const key = (s) => JSON.stringify(Object.entries(s).sort());

// run(jobs, onDone) must return the measures in the same order. The app gives it a pool of workers, the tests a plain loop.
export async function plan(cfg, now, run, { weights = {}, futures = 4, fresh = 10, span = 36, watch = null, onProgress = () => {} } = {}) {
  const seen = new Map(), by = watch === null ? null : stormAt(cfg, now), watching = by === null ? null : { box: watch, by };
  let done = 0, total = (FIRST.length + 1) * futures + 7 * futures + 4 * fresh;
  const tick = () => onProgress(++done / total, done);
  const evalAll = async (sets, ks) => {
    const jobs = [];
    for (const s of sets) for (const k of ks) jobs.push(jobFor(cfg, now, s, k, span, watching));
    const res = await run(jobs, tick);
    return sets.map((s, i) => ({ set: s, runs: res.slice(i * ks.length, (i + 1) * ks.length) }));
  };
  const ks = Array.from({ length: futures }, (_, i) => i + 1);
  for (const e of await evalAll([null, ...FIRST], ks)) seen.set(e.set ? key(e.set) : 'none', e);
  const avg = (e, w) => mean(e.runs.map((m) => score(m, w)));
  const rank = (w) => [...seen.values()].filter((e) => e.set).sort((a, b) => avg(a, w) - avg(b, w));
  const nights = avg({ runs: seen.get('none').runs }, { ships: 0, hauliers: 0, terminal: 0, cargo: 0 }) * 1.06;
  const quiet = (e) => avg(e, { ships: 0, hauliers: 0, terminal: 0, cargo: 0 }) <= nights;
  const few = (e) => Object.keys(e.set).length <= 2;
  // Second look: small changes around the best plan so far, and around the best that keeps the nights quiet.
  const near = [];
  const around = (top, list, n) => {
    for (const v of list) {
      const s = { ...top, ...v };
      if (n > 0 && !seen.has(key(s)) && !near.some((o) => key(o) === key(s))) { near.push(s); n--; }
    }
  };
  around(rank(weights)[0].set, [{ lookahead: 6 }, { trucks: 60 }, { appointments: 0.7 }, { maxCranesPerShip: 5 }, Q, B], 4);
  around(rank(weights).find(quiet).set, [{ lookahead: 6 }, { trucks: 60 }, { maxCranesPerShip: 5 }, Q, B], 3);
  for (const e of await evalAll(near, ks)) seen.set(key(e.set), e);
  // Three plans, each sparing somebody different, so that the choice stays with a person.
  const picks = [], take = (id, name, aim, ok) => {
    const e = rank(weights).find((c) => ok(c) && !picks.some((p) => key(p.set) === key(c.set)));
    if (e) picks.push({ id, name, aim, set: e.set });
  };
  take('port', 'Best for the whole port', 'the lowest total cost, whoever bears it', () => true);
  take('quiet', 'Quiet nights', 'the best plan that adds no night lorries', quiet);
  take('few', 'Fewest changes', 'the best plan with at most two changes for the crews', few);
  const test = Array.from({ length: fresh }, (_, i) => 1001 + i);
  const res = await evalAll([null, ...picks.map((p) => p.set)], test);
  const base = res[0].runs;
  return {
    now, span, tried: seen.size - 1, simulations: done, fresh,
    baseline: summary(base), watch: watching && { ...watching, away: base.filter((m) => m.watch).length },
    plans: picks.map((p, i) => compare(p, res[i + 1].runs, base, weights)),
  };
}
const KEYS = ['shipHours', 'wait', 'unfinished', 'truckMedian', 'truckP90', 'rehandlesPerBox', 'craneRate', 'fillMax', 'plugLost', 'nightTrucks', 'co2', 'qMoves', 'gridPeak'];
export const summary = (runs) => ({
  ...Object.fromEntries(KEYS.map((k) => [k, mean(runs.map((m) => m[k]))])),
  cost: Object.fromEntries([...PARTIES, 'total'].map((k) => [k, mean(runs.map((m) => m.cost[k]))])),
});
export function compare(p, runs, base, weights = {}) {
  const parties = {};
  for (const k of PARTIES) {
    const d = runs.map((m, i) => m.cost[k] - base[i].cost[k]).sort((a, b) => a - b);
    parties[k] = { mean: mean(d), lo: d[Math.floor(d.length * 0.1)], hi: d[Math.ceil(d.length * 0.9) - 1], rel: mean(d) / Math.max(1, mean(base.map((m) => m.cost[k]))) };
  }
  const tot = runs.map((m, i) => 1 - score(m, weights) / score(base[i], weights));
  return {
    ...p, steps: describe(p.set), parties, summary: summary(runs),
    away: runs.filter((m) => m.watch).length, gain: mean(tot), gainLo: Math.min(...tot), gainHi: Math.max(...tot), better: tot.filter((v) => v > 0).length, of: runs.length,
    losers: PARTIES.filter((k) => parties[k].rel > 0.03 && parties[k].mean > 150),
  };
}
