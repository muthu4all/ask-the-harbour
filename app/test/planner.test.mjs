import test from 'node:test'; import assert from 'node:assert/strict';
test('the plans say how often one watched box gets away before the storm', async () => {
  const { jobFor, stormAt, runJob } = await import('../src/engine/planner.js'), { DEFAULTS } = await import('../src/engine/layout.js'), H = 3600;
  const cfg = { ...DEFAULTS, seed: 7, hours: 72, storm: { from: 32, to: 43, peak: 27 } }, by = stormAt(cfg, 8 * H);
  assert.ok(by > 32 * H && by < 35 * H, 'the cranes stop soon after the storm begins'); assert.equal(stormAt({ ...cfg, storm: null }, 0), null);
  const best = { yardPolicy: 'smart', pooled: true, quayFirst: true, berthPolicy: 'fit', appointments: 0.4, lookahead: 6 }, w = { box: 7687, by };
  assert.equal(runJob(jobFor(cfg, 8 * H, best, 2001, 48, w)).watch, true); assert.equal(runJob(jobFor(cfg, 8 * H, null, 2003, 48, w)).watch, false, 'and sometimes it does not');
});
