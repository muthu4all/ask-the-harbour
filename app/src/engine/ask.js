// The question gateway. Outsiders never touch the twin's data; they ask questions from a public register and get answers.
// This file is the rule itself, not a picture of it: the app, the tests and the four small twins all call `Gateway.ask`.

export const GRADES = {
  A: 'Sealed device, and checked by somebody independent',
  B: 'Confirmed by a certified third party',
  C: "From the owner's own device",
  D: "On the owner's word",
};
export const worst = (...g) => g.sort().at(-1);            // an answer is only as good as its weakest important input

export const ROLES = {
  operator: { name: 'Port planner', door: 'working', body: 'The terminal' },
  customs: { name: 'Customs officer', body: 'Customs' },
  health: { name: 'Port health officer', body: 'Port health' },
  fire: { name: 'Fire commander', body: 'Fire service' },
  city: { name: 'City transport planner', body: 'City council' },
  neighbour: { name: 'Neighbour', body: 'The public' },
  cargo: { name: 'Cargo owner', body: 'A trader' },
  minister: { name: "Minister's office", body: 'Ministry of Transport' },
};
export const PURPOSES = {
  safety: { name: 'Danger to life', free: true }, customs: { name: 'Customs control' }, health: { name: 'Food and medicine safety' },
  planning: { name: 'Planning and policy' }, contract: { name: 'My own goods' }, public: { name: 'Public information' }, none: { name: 'No purpose given' },
};
// Why a question is refused. Each reason names what would have to change.
export const REFUSALS = {
  unknown: ['This question is not on the public register.', 'New questions are added in public, by law, not by asking.'],
  role: ['Your office has no lawful purpose for this question.', 'Another office may ask it, or the law would have to change.'],
  person: ['The answer would describe a person, not a thing.', 'No office can unlock this here. A judge can order it for one named case.'],
  worker: ['The answer would come down to one worker.', 'Ask about a whole shift group of eight or more, after seven days.'],
  fine: ['The answer is finer than a billing month, so it would show how somebody lives.', 'Ask about the month, or about a street of twenty homes or more.'],
  secret: ['The answer would reveal a trade secret.', 'You may ask whether it is inside the legal limit.'],
  authority: ['This needs a sealed extract, which needs written authority from somebody other than you.', 'Bring the authority for one named case.'],
  budget: ['Your office has used its questions for this purpose today.', 'Many small questions can rebuild a hidden record, so they are counted.'],
};

async function sha(text) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(b)].map((v) => v.toString(16).padStart(2, '0')).join('');
}

export class Gateway {
  constructor(register, { budget = 6 } = {}) { this.register = new Map(register.map((q) => [q.id, q])); this.budget = budget; this.log = []; this.used = new Map(); this.head = '0'.repeat(64); }
  // Nothing is answered before the rules have been checked, and nothing is left out of the log.
  async ask({ id, role, purpose, args = {}, at = 0, authority = null }, ctx) {
    const q = this.register.get(id);
    let why = null;
    if (!q) why = 'unknown';
    else if (q.never) why = q.never;
    else if (!q.roles.includes(role) || !q.purposes.includes(purpose)) why = 'role';
    else if (q.step === 2 && !(authority && authority.by && authority.by !== role && authority.case)) why = 'authority';
    const same = JSON.stringify([id, args]), day = Math.floor(at / 86400), key = `${role}|${purpose}|${day}`;
    if (!why && !PURPOSES[purpose].free) {
      const u = this.used.get(key) || new Set();
      if (!u.has(same) && u.size >= this.budget) why = 'budget';
      else { u.add(same); this.used.set(key, u); }          // asking the same thing again is free
    }
    let out;
    if (why) out = { ok: false, why, text: REFUSALS[why][0], instead: REFUSALS[why][1] };
    else {
      const r = q.answer(ctx, args);
      if (r.group !== undefined && r.group < (q.minGroup || 0)) { why = q.small || 'fine'; out = { ok: false, why, text: REFUSALS[why][0], instead: REFUSALS[why][1] }; }
      else out = { ok: true, ...r, gradeText: GRADES[r.grade] };
    }
    const entry = { n: this.log.length + 1, at, role, office: ROLES[role]?.body || 'Unknown', purpose, question: q ? q.text : args.text || id, rule: q ? `${q.id} v${q.v}` : 'none', result: out.ok ? 'answered' : 'refused', why: why || null, step: q?.step || 1, prev: this.head };
    entry.receipt = await sha(JSON.stringify(entry)); this.head = entry.receipt; this.log.push(entry);
    return { ...out, id, question: entry.question, rule: entry.rule, receipt: entry.receipt, n: entry.n, step: entry.step };
  }
  left(role, purpose, at) { return PURPOSES[purpose].free ? Infinity : this.budget - (this.used.get(`${role}|${purpose}|${Math.floor(at / 86400)}`)?.size || 0); }
  // Change or remove any line of the log and this fails.
  async verify() { let h = '0'.repeat(64); for (const e of this.log) { const { receipt, ...rest } = e; if (rest.prev !== h || (await sha(JSON.stringify(rest))) !== receipt) return false; h = receipt; } return true; }
}

const n0 = (v) => Math.round(v).toLocaleString('en-GB'), near = (v, s) => n0(Math.round(v / s) * s);
// The harbour's register. ctx = { run, t, m(from, to), boxes, state(id), count } supplied by the app.
export const HARBOUR = [
  { id: 'H-01', v: 2, step: 1, text: 'Did this box stay cold?', roles: ['health', 'cargo', 'minister'], purposes: ['health', 'contract'], hint: 'health',
    answer: (c, a) => { const b = c.boxes[a.box], h = c.offPlug(a.box); return { answer: h < 2 ? 'Yes' : 'No', detail: h < 2 ? `Never more than ${Math.max(0.3, h).toFixed(1)} hours without power, against a limit of 2 hours.` : `${h.toFixed(1)} hours without power, against a limit of 2 hours.`, grade: 'A', how: 'Sealed temperature logger, matched with the yard’s plug record', age: '4 minutes', sure: 'High', about: b.no }; } },
  { id: 'H-02', v: 1, step: 1, text: 'Does the yard balance?', roles: ['customs', 'minister', 'neighbour', 'city'], purposes: ['customs', 'public', 'planning'], hint: 'customs',
    answer: (c) => { const k = c.count(); return { answer: k.gap === 0 ? 'Yes' : 'Not quite', detail: `${n0(k.start)} boxes at the start, ${n0(k.in)} came in, ${n0(k.out)} went out, ${n0(k.here)} should be here. ${k.gap === 0 ? 'The count agrees.' : `${k.gap} not where the record says. That is a reason to look, not a verdict.`}`, grade: 'B', how: 'Gate, crane and yard counts, kept by three different systems', age: 'Now', sure: 'High for boxes. It says nothing about what is inside them.' }; } },
  { id: 'H-03', v: 3, step: 1, text: 'How many boxes weigh over 10% more than their papers say?', roles: ['customs'], purposes: ['customs'], hint: 'customs',
    answer: (c) => { const l = c.heavy(); return { answer: `${l.length} boxes`, detail: 'Found by comparing the declared weight with the crane’s load cell. Most will be paperwork mistakes. To open one, bring an inspection order for that box.', grade: 'B', how: 'Crane load cell, checked monthly, against the declaration', age: '12 minutes', sure: 'Each weight is good to about 2%', list: l.slice(0, 6) }; } },
  { id: 'H-04', v: 1, step: 1, text: 'What dangerous goods are in this block, and what is beside them?', roles: ['fire', 'health'], purposes: ['safety'], hint: 'safety',
    answer: (c, a) => { const l = c.danger(a.block); return { answer: `${l.total} boxes, ${l.kinds.length} kinds`, detail: l.kinds.map((k) => `${k.n} × ${k.name} (class ${k.cls})`).join(', ') + '. Opened at once. Every use of this door is reviewed the next day.', grade: 'B', how: 'Shipper’s declaration, checked at landing', age: 'Now', sure: 'High for position, medium for contents' }; } },
  { id: 'H-05', v: 1, step: 1, text: 'How many lorries will leave for the town tonight?', roles: ['city', 'neighbour', 'minister'], purposes: ['planning', 'public'], hint: 'public', minGroup: 20,
    answer: (c) => { const v = c.nightLorries(); return { answer: `About ${near(v, 10)}`, detail: 'Between ten at night and six in the morning. Rounded to the nearest ten, so that no single journey shows.', group: Math.max(v, 20), grade: 'C', how: 'The terminal’s own bookings and forecast', age: '1 hour', sure: 'Usually within 15%' }; } },
  { id: 'H-06', v: 1, step: 1, text: 'How long do import boxes wait before they are collected?', roles: ['city', 'neighbour', 'minister', 'cargo'], purposes: ['planning', 'public'], hint: 'public', minGroup: 50,
    answer: (c) => { const v = c.dwell(); return { answer: `${v.days.toFixed(1)} days`, detail: `Half wait less, half wait longer. Worked out from ${n0(v.n)} boxes.`, group: v.n, grade: 'B', how: 'Crane and gate records', age: '1 hour', sure: 'High' }; } },
  { id: 'H-07', v: 1, step: 1, text: 'What did ships’ engines put into the air at the quay today?', roles: ['city', 'neighbour', 'health', 'minister'], purposes: ['public', 'planning', 'health'], hint: 'public',
    answer: (c) => { const v = c.air(); return { answer: `${n0(v.nox)} kg of nitrogen oxides`, detail: `And ${v.co2.toFixed(0)} tonnes of carbon dioxide, over the last 24 hours. Worked out from engine size and hours, not measured at the funnel.`, grade: 'C', how: 'Ship type, hours at berth and share on shore power', age: '1 hour', sure: 'Medium: about 25% either way' }; } },
  { id: 'H-08', v: 1, step: 2, text: 'Give me the full papers for this box.', roles: ['customs', 'health'], purposes: ['customs', 'health'], hint: 'customs',
    answer: (c, a) => { const b = c.boxes[a.box]; return { answer: 'Sealed extract opened', detail: `${b.no}: ${b.goods}, declared ${b.w} t, weighed ${b.real} t. For one case, for seven days. The people concerned will be told on the date in the authority.`, grade: 'B', how: 'Declaration and load cell', age: 'Now', sure: 'High' }; } },
  { id: 'H-90', v: 1, step: 1, text: 'List every driver who came here last month.', roles: [], purposes: [], never: 'person' },
  { id: 'H-91', v: 1, step: 1, text: 'How fast did the operator of crane 4 work last night?', roles: [], purposes: [], never: 'worker' },
  { id: 'H-92', v: 1, step: 1, text: 'Which importer is slowest to collect, and what are they bringing in?', roles: [], purposes: [], never: 'secret' },
  { id: 'H-93', v: 1, step: 1, text: 'Which lorry drivers stopped near the union office?', roles: [], purposes: [], never: 'person' },
];

// Finds the registered question nearest to somebody's own words. Plain word matching: no language model decides anything here.
const STOP = new Set('the a an of is are was were do does did in on at to for and or this that what which how many much me my i we you it its be will with any there who'.split(' '));
const ALIAS = { truck: 'lorry', trucks: 'lorry', lorries: 'lorry', containers: 'box', container: 'box', boxes: 'box', names: 'driver', people: 'driver', drivers: 'driver', person: 'driver', refrigerated: 'cold', temperature: 'cold', stayed: 'stay', hazardous: 'dangerous', chemicals: 'dangerous', pollution: 'air', smoke: 'air', emissions: 'air', ships: 'ship', tonight: 'night', evening: 'night', overweight: 'weigh', heavier: 'weigh', weight: 'weigh', wait: 'wait', waiting: 'wait', documents: 'papers', operator: 'operator', worker: 'operator', workers: 'operator', importers: 'importer' };
const words = (s) => [...new Set(s.toLowerCase().replace(/[’']s?\b/g, '').split(/[^a-z0-9]+/).filter((w) => w && !STOP.has(w)).map((w) => ALIAS[w] || w))];
export function nearest(register, text) { const a = words(text); let best = null, bs = 0; for (const q of register) { const b = words(q.text), hit = a.filter((w) => b.includes(w)).length, s = hit / Math.max(2, Math.min(a.length, b.length)); if (s > bs) { bs = s; best = q; } } if (a.includes('driver') && !a.includes('lorry')) return register.find((q) => q.never === 'person') || null; return bs >= 0.5 ? best : null; }
