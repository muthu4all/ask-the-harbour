import '@fontsource/barlow-condensed/500.css'; import '@fontsource/barlow-condensed/600.css'; import '@fontsource/b612/400.css'; import '@fontsource/b612/700.css'; import '@fontsource/b612-mono/400.css'; import './ui/style.css';
import { Stage, VIEWS } from './app/stage.js'; import { Pool } from './app/pool.js'; import { Tape } from './view/tape.js'; import { uniforms } from './view/env.js'; import { buildServices, SERVICES } from './view/services.js';
import { H } from './engine/world.js'; import { DEFAULTS } from './engine/layout.js'; import { WIND_STOP, tideAt } from './engine/sim.js'; import { measure } from './engine/measure.js'; import { plan as makePlan, PARTIES, PARTY_NAMES } from './engine/planner.js';
import { Gateway, HARBOUR } from './engine/ask.js'; import { facts, digMap, clock, placeText } from './app/facts.js'; import { Timeline } from './ui/timeline.js'; import { PANELS, LAYERS, KPIS, act, esc } from './ui/panels.js'; import { Twins } from './ui/twinsview.js'; import { Tour } from './ui/tour.js';

const $ = (s) => document.querySelector(s), q = new URLSearchParams(location.search), still = q.has('still');
export const START = { seed: 7, hours: 72, storm: { from: 32, to: 43, peak: 27 } }, SPEEDS = [[0, 'Pause'], [60, '1 min/s'], [300, '5 min/s'], [1200, '20 min/s']];

const A = (window.app = {
  t: 6.6 * H, speed: 60, live: null, reh: null, showing: 'live', tool: null, layer: 'none', sel: -1, names: true, decisions: [], plans: new Map(), gridCO2: 0.45, gateway: new Gateway(HARBOUR), role: 'health', purpose: 'health', results: [], hero: -1, weights: {}, future: null, growth: 4, recalled: false,
  stage: null, pool: new Pool(), H,
  get cur() { return A.showing === 'reh' && A.reh ? A.reh : A.live; },
  facts() { return facts(A.cur.tape, A.t); },
});

// ---- runs ----
async function load(cfg) { const run = await A.pool.full(cfg); return { cfg, run, tape: new Tape(run) }; }
A.busy = (s) => { $('#busy').classList.toggle('hide', !s); if (s) $('#busy').textContent = s; };
function put(r) { r.tape.t = -Infinity; A.stage.world.setTape(r.tape); services(); paint(); A.stage.world.redraw = true; A.stage.wake(1500); A.kkey = null; }
// Try something from this moment on. Nothing before this moment changes, and nothing is decided yet.
A.rehearse = async (label, patch = {}, set = null, extra = {}) => {
  const from = Math.round(A.t), base = A.reh && !A.reh.future ? A.reh : A.live, cfg = { ...base.cfg, ...patch, changes: [...(base.cfg.changes || []), ...(set ? [{ t: from, set }] : [])] };
  A.busy('Working out the next three days'); try { const r = await load(cfg); const parts = [...(A.reh && !A.reh.future ? A.reh.parts : []), label]; A.reh = { ...r, parts, label: parts.join(' + '), from: Math.min(from, base === A.reh ? A.reh.from : Infinity), ...extra }; A.showing = 'reh'; put(A.reh); A.ui(); return A.reh; } catch (e) { A.say('That run could not be finished. Please try again.'); console.error(e); } finally { A.busy(); }
};
A.decide = () => { if (!A.reh || A.reh.future) return; A.live = { cfg: A.reh.cfg, run: A.reh.run, tape: A.reh.tape }; A.decisions.push({ t: A.reh.from, label: A.reh.label, at: A.t }); A.reh = null; A.showing = 'live'; A.kkey = null; A.ui(); A.stage.wake(); };
A.drop = () => { if (!A.reh) return; const fut = A.reh.future; A.reh = null; A.showing = 'live'; put(A.live); if (fut) A.stage.fly(VIEWS.sea); A.ui(); };
A.show = (w) => { if (w === A.showing || (w === 'reh' && !A.reh)) return; A.showing = w; put(A.cur); A.ui(); };
A.openFuture = async (cfg, label) => { A.busy(`Building ${label}`); try { const r = await load(cfg); A.reh = { ...r, parts: [label], label, from: 0, future: true }; A.showing = 'reh'; put(A.reh); A.stage.fly({ ...VIEWS.above, pitch: 0.55, yaw: 3.6, dist: 1300, x: r.run.L.quayLen / 2 }); A.ui(); } finally { A.busy(); } };
A.reset = async () => { A.decisions = []; A.reh = null; A.showing = 'live'; A.busy('Starting again'); A.live = await load(START); A.t = 8 * H; A.speed = 60; put(A.live); A.busy(); A.ui(); };
A.say = (s) => { A.busy(s); setTimeout(() => A.busy(), 3200); };
// ---- the planner ----
A.planKey = () => JSON.stringify([A.live.cfg, Math.round(A.t / 600), A.weights]);
A.plan = async (quiet) => {
  const key = A.planKey(); if (A.plans.has(key)) return A.plans.get(key); const now = Math.round(A.t / 600) * 600; A.planning = { key, f: 0, n: 0 };
  const p = makePlan({ ...DEFAULTS, ...A.live.cfg }, now, (j, k) => A.pool.run(j, k), { span: 48, watch: A.hero, weights: A.weights, onProgress: (f, n) => { A.planning = { key, f, n }; if (A.tool === 'plan') { const b = $('#prog'); if (b) { b.value = f; $('#progt').textContent = `${n} futures tried`; } } } });
  A.plans.set(key, p); try { const r = await p; A.plans.set(key, r); return r; } catch (e) { A.plans.delete(key); throw e; } finally { A.planning = null; if (!quiet || A.tool === 'plan') A.panel(); }
};
// ---- what is measured ----
A.window = () => (A.reh && !A.reh.future ? [A.reh.from, Math.min(72 * H, A.reh.from + 48 * H)] : (() => { const a = Math.min(48, Math.max(0, Math.floor(A.t / H))) * H; return [a, a + 24 * H]; })());
A.measure = (r) => { const [a, b] = A.window(); r.run.cfg.gridCO2 = A.gridCO2; return measure(r.run, a, b); };
A.ship = (id) => A.cur.run.ships.find((s) => s.id === id);
A.shipDone = (s) => { const T = A.cur.tape; let n = 0; for (let b = 0; b < s.bays; b++) { const l = T.cargo.get(s.id * 64 + b); if (l) { let lo = 0, hi = l.t.length; while (lo < hi) { const m = (lo + hi) >> 1; if (l.t[m] <= A.t) lo = m + 1; else hi = m; } n += lo; } } return Math.min(1, n / Math.max(1, s.moves)); };

// ---- layers ----
function paint() {
  const w = A.stage.world, L = LAYERS.find((l) => l.id === A.layer), on = A.layer !== 'none'; A.xray = on ? 1 : 0;
  if (!on) { w.recolor(null); return; }
  const T = A.cur.tape; T.seek(A.t); w.redraw = true; const dig = A.layer === 'way' ? digMap(T) : null; w.recolor((o) => (o.id === w.hot ? '#d8452c' : L.color(o, { t: A.t, dig, H }))); A.paintAt = A.t;
}
function services() { const p = A.stage.world.port, old = p.userData.services; if (old) { p.remove(old); p.userData.services = null; } if (A.layer === 'under') { const s = buildServices(A.cur.run.L, A.under); p.add(s); p.userData.services = s; } }
A.setLayer = (id) => { A.layer = id; services(); paint(); A.stage.wake(1500); A.panel(); };
A.services = () => { services(); A.stage.wake(1500); };
A.select = (id, follow = true) => { A.sel = id; const w = A.stage.world; w.hot = id; if (follow && id >= 0) A.stage.follow(id); else w.redraw = true; A.stage.wake(1500); };

// ---- interface ----
const ICON = { find: '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>', layers: '<path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5"/>', plan: '<path d="M4 20V9m0 4h7l4-7h5M11 13l4 6h5"/>', break: '<path d="m13 2-7 12h6l-2 8 8-12h-6z"/>', rules: '<path d="M12 3v18M5 7h14M5 7l-3 7h6zm14 0-3 7h6zM8 21h8"/>', future: '<path d="M4 20V14m5 6V11m5 9V8m5 12V4"/>', ask: '<path d="M4 4h16v12H10l-5 4v-4H4zM9.5 8.5a2.5 2 0 1 1 2.5 2.4v1"/>', twins: '<path d="m4 11 8-7 8 7v9H4zM10 20v-6h4v6"/>' };
const TOOLS = [['find', 'Find a box'], ['layers', 'Layers'], ['plan', 'Make a plan'], ['break', 'Break it'], ['rules', 'Try a rule'], ['future', 'Next 14 years'], ['ask', 'Ask'], ['twins', 'Other twins']];
$('#rail').innerHTML = TOOLS.map(([k, n]) => `<button data-tool="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>${n}</button>`).join('');
$('#top').innerHTML = `<span class="brand">Ask the Harbour</span><span class="inv">Invented harbour, invented data. Not checked against any real port.</span><span class="sp"></span><span id="wx"></span><span id="clock"></span><span class="seg" role="group" aria-label="Speed">${SPEEDS.map(([v, n]) => `<button data-speed="${v}">${v ? n : '<span aria-label="Pause">❚❚</span>'}</button>`).join('')}</span><button class="btn small" data-do="tour">Tour</button><button class="btn small" data-do="about">About</button>`;
A.open = (tool) => { if (tool === 'twins') { A.twins.open(); return; } A.tool = A.tool === tool ? null : tool; A.panel(); A.ui(); };
A.panel = () => { const d = $('#drawer'), P = A.tool && PANELS[A.tool]; d.classList.toggle('hide', !P); document.body.classList.toggle('dr', !!P); A.stage.wantShift = P && innerWidth > 1100 ? 190 : 0; if (P) { const y = d.dataset.tool === A.tool ? d.scrollTop : 0, f = document.activeElement?.id; d.innerHTML = `<button class="x" data-do="close" aria-label="Close">✕</button>` + P(A); d.dataset.tool = A.tool; d.scrollTop = y; if (f && d.querySelector('#' + CSS.escape(f))) d.querySelector('#' + CSS.escape(f)).focus(); } for (const b of document.querySelectorAll('#rail button')) b.classList.toggle('on', b.dataset.tool === A.tool); A.stage.wake(); };
A.tidy = () => { const d = $('#drawer'), h = `<button class="x" data-do="close" aria-label="Close">✕</button>` + PANELS[A.tool](A); if (d.contains(document.activeElement) && /INPUT|SELECT/.test(document.activeElement.tagName)) return; if (h !== A.lastHtml) { const id = document.activeElement?.dataset?.act; A.lastHtml = h; const y = d.scrollTop; d.innerHTML = h; d.scrollTop = y; if (id) d.querySelector(`[data-act="${id}"]`)?.focus({ preventScroll: true }); } };
A.ui = () => {
  document.body.classList.toggle('reh', A.showing === 'reh' && !!A.reh); for (const b of document.querySelectorAll('[data-speed]')) b.classList.toggle('on', +b.dataset.speed === A.speed); const a = $('#acts');
  a.innerHTML = A.reh ? (A.reh.future ? `<b class="magc">You are looking at ${esc(A.reh.label)}</b><span class="sp"></span><button class="btn small" data-do="drop">Back to today</button>` : `<b class="magc">Rehearsal: ${esc(A.reh.label)}</b><span class="mut">Nothing is decided yet.</span><span class="sp"></span><span class="seg"><button data-do="live" class="${A.showing === 'live' ? 'on' : ''}">As it stands</button><button data-do="reh" class="${A.showing === 'reh' ? 'on' : ''}">Rehearsal</button></span><button class="btn small mag" data-do="decide">Decide: do it</button><button class="btn small" data-do="drop">Drop it</button>`)
    : `${A.decisions.length ? `<b>Decided:</b> ${A.decisions.map((d) => `<span>${clock(d.t)}: ${esc(d.label)}</span>`).join(' · ')}<span class="sp"></span><button class="btn small" data-do="reset">Start again</button>` : `<span class="mut">Drag to turn, right-drag to move, scroll to come closer, click a box to ask about it.</span><span class="sp"></span>`}${Object.entries({ sea: 'Sea', quay: 'Quay', yard: 'Yard', gate: 'Gate', town: 'Town', above: 'Above' }).map(([k, n]) => `<button class="chip" data-view="${k}">${n}</button>`).join('')}`;
  A.kkey = null; if (A.tool) A.panel();
};
function kpis() {
  const [a, b] = A.window(), key = [a, b, A.showing, A.reh?.label, A.gridCO2].join(); if (key === A.kkey || !A.live) return; A.kkey = key; const cmp = A.reh && !A.reh.future && A.showing === 'reh', m = A.measure(A.cur), o = cmp ? A.measure(A.live) : null; A.m = m; A.mo = o;
  $('#kpis').innerHTML = `<div class="cap">${cmp ? 'Against today’s plan' : 'Forecast'}<br>${clock(a).replace('Day', 'day')} to ${clock(b).replace('Day', 'day')}</div>` + KPIS.map((k, i) => { const v = k.get(m), d = o ? v - k.get(o) : 0, big = o && Math.abs(d) >= k.min; return `<button data-kpi="${i}" title="How is this worked out?"><span class="v">${k.fmt(v)}</span>${big ? `<span class="d ${d < 0 ? 'yes' : 'no'}">${d < 0 ? '▼' : '▲'} ${k.fmt(Math.abs(d))}</span>` : ''}<div class="n">${k.name}</div></button>`; }).join('');
}
const TL = new Timeline($('#tl'), (t) => { A.t = t; A.kkey = null; A.stage.wake(1500); });
addEventListener('click', async (e) => {
  const b = e.target.closest('button,[data-act]'); if (!b) return; const d = b.dataset;
  if (d.tool) A.open(d.tool); else if (d.speed) { A.speed = +d.speed; A.ui(); } else if (d.view) { A.stage.following >= 0 && A.stage.letGo(); A.stage.fly(VIEWS[d.view]); } else if (d.kpi) { A.kpi = +d.kpi; A.tool = 'kpi'; A.panel(); }
  else if (d.do) ({ close: () => { A.tool = null; A.panel(); }, tour: () => A.tour.start(), about: () => A.open('about'), decide: A.decide, drop: A.drop, live: () => A.show('live'), reh: () => A.show('reh'), reset: A.reset, explore: () => A.tour.explore() })[d.do]?.();
  else if (d.act && b.tagName === 'BUTTON') act(A, d.act, d, b);
});
addEventListener('input', (e) => { const d = e.target.dataset; if (d.act) act(A, d.act, { ...d, live: true, v: e.target.value }, e.target); }); addEventListener('change', (e) => { const d = e.target.dataset; if (d.act) act(A, d.act, { ...d, done: true, v: e.target.type === 'checkbox' ? e.target.checked : e.target.value }, e.target); });
addEventListener('submit', (e) => { e.preventDefault(); const f = e.target; act(A, f.dataset.act, { v: f.querySelector('input[type=text]')?.value || '', done: true }, f); });
addEventListener('keydown', (e) => { if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); A.speed = A.speed ? 0 : 60; A.ui(); } else if (e.key === 'Escape') { if (A.twins.on) A.twins.close(); else { A.tool = null; A.panel(); } } else if (e.target.tagName !== 'CANVAS' || !e.target.closest('#tl')) A.stage.key(e.key) && e.preventDefault(); });

// ---- names floating over ships, and the tag on the chosen box ----
const LB = $('#labels'), lbs = []; Object.assign(LB.style, { position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 2 });
function labels() {
  let n = 0; const S = A.stage, W = S.world, set = (xy, html, cls = '') => { let l = lbs[n]; if (!l) { l = document.createElement('div'); LB.append(l); lbs[n] = l; } n++; if (l._h !== html) { l.innerHTML = html; l._h = html; } l.className = 'lb ' + cls; l.style.transform = `translate(${xy[0].toFixed(1)}px,${xy[1].toFixed(1)}px) translate(-50%,-100%)`; l.style.display = ''; };
  const right = !$('#drawer').classList.contains('hide') && S.w > 820 ? 480 : 70, hid = (p) => p[0] < (S.w > 820 ? 170 : 60) || p[0] > S.w - right || p[1] < 84 || p[1] > S.h - 200;
  if (A.names && A.tour?.hideNames !== true && S.c.dist < 1700) { for (const s of A.cur.run.ships) { const p = W.shipMeta.get(s.id)?.pos; if (!p) continue; const xy = S.toScreen(p.x, 62, p.z); if (!xy || hid(xy)) continue; const f = A.shipDone(s), st = p.moored ? (f >= 0.995 ? 'finished' : `${Math.round(f * 100)}% done`) : p.tug ? (s.in !== undefined && A.t < s.in + 5000 ? 'coming in' : 'leaving') : 'waiting for a berth'; set(xy, `<b>${esc(s.name)}</b> ${st}`); }
    if (A.layer === 'under') for (const [k, x, z] of [['power', 660, 30], ['water', 330, 6], ['drain', -5, 150], ['data', 660, 246]]) if (!A.under || A.under.includes(k)) { const xy = S.toScreen(x, 2, z); if (xy && !hid(xy)) set(xy, `<b style="color:${SERVICES[k][1]}">●</b> ${SERVICES[k][0]}`); } }
  for (let i = n; i < lbs.length; i++) lbs[i].style.display = 'none';
  const f = A.sel >= 0 && W.follow === A.sel && W.followAt, tag = $('#tag'), xy = f && S.toScreen(f.x, f.y + 4, f.z); tag.classList.toggle('hide', !xy); if (xy) { tag.style.left = xy[0] + 'px'; tag.style.top = xy[1] - 16 + 'px'; const b = A.cur.tape.boxes[A.sel], txt = `${A.tool === 'ask' ? 'The box you are asking about' : A.sel === A.hero ? 'Medicine for a small town' : b.goods}: ${f.gone ? 'gone through the gate' : placeText(A.cur.tape, A.sel).toLowerCase()}`; if (tag._t !== txt) tag.textContent = tag._t = txt; }
}
A.stageReady = null;
// ---- the loop ----
let last = performance.now(), uiAt = 0, wasNight = null;
function tick(now) {
  if (!still) requestAnimationFrame(tick); if (!A.live || !A.stage) return; const dt = Math.min(0.25, (now - last) / 1000), playing = A.speed > 0 && A.t < 72 * H;
  if (still) uniforms.uXray.value = A.xray || 0; if (!A.stage.frame(now, A.t, A.cur.run, playing, dt)) return; last = now;
  if (playing && !still) A.t = Math.min(72 * H, A.t + dt * A.speed);
  uniforms.uXray.value += ((A.xray || 0) - uniforms.uXray.value) * (still ? 1 : Math.min(1, dt * 5)); uniforms.uFlat.value = A.xray || 0; if (Math.abs(uniforms.uXray.value - (A.xray || 0)) > 0.01) A.stage.wake();
  if ((A.layer === 'way' || A.layer === 'when') && Math.abs(A.t - A.paintAt) > 1800) paint();
  labels(); A.tour?.tick(now);
  if (now - uiAt > 160 || still) { uiAt = now; const h = A.stage.hour, w = A.stage.wind, night = h < 6 || h > 18.9; if (night !== wasNight) { document.body.classList.toggle('night', night); wasNight = night; } $('#clock').textContent = clock(A.t); $('#wx').innerHTML = `Wind <b class="${w >= WIND_STOP ? 'no' : ''}">${w.toFixed(0)} m/s</b> &nbsp; Tide ${tideAt(A.t).toFixed(1)} m`; kpis(); const c = A.cur; TL.draw(c.run, A.t, { marks: [...A.decisions, ...(A.reh && !A.reh.future ? [{ t: A.reh.from, reh: true }] : [])], from: A.showing === 'reh' && A.reh && !A.reh.future ? A.reh.from : null }); if (['find', 'ship', 'crane'].includes(A.tool) && now - (A.freshAt || 0) > 900) { A.freshAt = now; A.tidy(); } }
}
// ---- links that carry a scenario: only known, checked values are read ----
export function link() { const o = { c: A.live.cfg.changes || [], s: A.live.cfg.storm, k: A.live.cfg.craneDown, u: A.live.cfg.surge, uf: A.live.cfg.surgeFrom, g: A.live.cfg.gateDown, t: Math.round(A.t) }; return location.origin + location.pathname + '#s=' + encodeURIComponent(btoa(JSON.stringify(o))); }
A.link = link;
function readLink() {
  const m = /#s=([^&]+)/.exec(location.hash); if (!m) return null; try {
    const o = JSON.parse(atob(decodeURIComponent(m[1]))), num = (v, a, b) => (typeof v === 'number' && v >= a && v <= b ? v : undefined), cfg = { ...START }, span = (s, keys) => (s && keys.every((k) => num(s[k], 0, 72) !== undefined) ? Object.fromEntries(keys.map((k) => [k, s[k]])) : null);
    cfg.storm = o.s === null ? null : span(o.s, ['from', 'to', 'peak']) || START.storm; const k = span(o.k, ['crane', 'from', 'to']); if (k && k.crane < 10) cfg.craneDown = { ...k, crane: Math.floor(k.crane) }; const g = span(o.g, ['from', 'to']); if (g) cfg.gateDown = g; if (num(o.u, 0, 1)) { cfg.surge = o.u; cfg.surgeFrom = num(o.uf, 0, 72 * 3600) ?? 0; }
    const OK = { yardPolicy: ['smart', 'nearest'], pooled: [true, false], quayFirst: [true, false], berthPolicy: ['fit', 'fcfs'] }, N = { appointments: [0, 1], trucks: [30, 90], lookahead: [2, 8], maxCranesPerShip: [2, 6], inspect: [0, 0.3], freeDays: [1, 9], shorePower: [0, 1], electricYard: [0, 1] };
    cfg.changes = (Array.isArray(o.c) ? o.c.slice(0, 12) : []).map((c) => { const set = {}; for (const [k2, v] of Object.entries(c.set || {})) { if (OK[k2]?.includes(v)) set[k2] = v; else if (N[k2] && num(v, ...N[k2]) !== undefined) set[k2] = v; else if (k2 === 'truckBan' && (v === null || (Array.isArray(v) && v.length === 2 && v.every((h) => num(h, 0, 24) !== undefined)))) set[k2] = v; } return { t: num(c.t, 0, 72 * 3600) ?? 0, set }; });
    return { cfg, t: num(o.t, 0, 72 * 3600) ?? 8 * H };
  } catch { return null; }
}
// ---- begin ----
async function begin() {
  await Promise.all(['600 80px "Barlow Condensed"', '400 20px "B612"', '400 20px "B612 Mono"'].map((f) => document.fonts.load(f))).catch(() => {});
  try { A.stage = new Stage($('#stage'), { still, scale: Math.min(2, +q.get('scale') || 0), calm: q.has('calm') }); } catch (e) { console.error(e); $('#cover').innerHTML = '<div style="max-width:30em;text-align:center">This browser cannot draw in three dimensions. Please try a recent Chrome, Edge, Firefox or Safari on a computer.</div>'; return; }
  const from = readLink(), run = load(from ? from.cfg : START); A.twins = new Twins($('#twin'), A); A.tour = new Tour(A); A.live = await run; if (from) { A.t = from.t; A.decisions = A.live.cfg.changes.map((c) => ({ t: c.t, label: 'from the shared link' })); }
  const bx = A.live.tape.boxes; A.hero = bx[7687]?.goods === 'Medicines' ? 7687 : bx.findIndex((b) => b.goods === 'Medicines' && b.kind === 'import' && b.shipIn >= 0);
  A.stage.onPick = (p) => { if (!p) return; if (p.kind === 'box') { if (A.tool === 'ask') { A.select(p.id, false); A.panel(); } else { A.select(p.id); A.tool = 'find'; A.panel(); A.ui(); } } else if (p.kind === 'crane' || p.kind === 'yardcrane') { A.thing = p; A.tool = 'crane'; A.panel(); } else if (p.kind === 'ship') { A.thing = p; A.tool = 'ship'; A.panel(); } }; A.stage.onLetGo = () => {};
  put(A.live); A.ui(); if (!from && !still && !q.has('go')) A.tour.intro(); $('#cover').style.opacity = 0; setTimeout(() => $('#cover').remove(), still ? 0 : 750);
  if (still) { A.draw = (n = 24) => { A.speed = A.speed || 0; for (let i = 0; i < n; i++) { last = performance.now() - 100; const w = A.stage.world; if (i < n - 1) { A.stage.place(performance.now(), 0.1); w.update(A.t - (n - i) * 0.1, 1, 0.1); } else tick(performance.now()); } }; if (import.meta.env.DEV && q.has('js')) await (0, eval)(`(async(A,H)=>{${q.get('js')}})`)(A, H); A.draw(); window.__info = JSON.stringify(A.stage.r.info.render); document.title = 'ready'; }
  else requestAnimationFrame(tick);
}
begin();
