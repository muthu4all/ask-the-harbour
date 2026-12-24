// Answerable Twins 1.0: the checker.
// It has no dependencies and runs the same in Node and in a browser. `check(file, schema)` returns two lists:
//   problems  the file breaks a rule of the framework, so it may not call itself an Answerable Twin;
//   looks     the file is honest and something in it deserves a visit. A look is never a verdict.

export const GRADES = 'ABCD';
export const worst = (grades) => [...grades].sort().at(-1);
export const LOOK_AT = 3; // a gap is worth a look when it is more than three times the combined doubt

// Every rule the checker enforces: what it says, and which protection or panel motion it comes from.
export const RULES = {
  SHAPE: ['The file has the right shape: known fields, known units of time, nothing missing.', 'Format'],
  'ID-1': ['No two records share an id.', 'Format'],
  'ID-2': ['Every id that is mentioned exists.', 'Format'],
  'NEVER-1': ['No twin of a person, of a shelter, or of what is said and decided in a protected place.', 'What stays out'],
  'NEVER-2': ['No faces, voices, health, belief, politics, union membership, birthplace, visitor lists or predictions about people.', 'What stays out'],
  'FACT-1': ['A fact cannot be received before it was observed.', 'Two clocks'],
  'FACT-2': ['A number has a unit and a stated doubt.', 'Motion 2'],
  'FACT-3': ['A correction points at the older fact, about the same property of the same thing, and does not remove it.', 'Facts are never rubbed out'],
  'FACT-4': ['Facts about how somebody lives are controlled by the occupier. Facts about work are controlled by the worker.', 'S5, motion 4'],
  'FACT-5': ['Fine readings about living or working carry a date on which they are deleted.', 'S9'],
  'RULE-1': ['A rule passes its own test cases.', 'Tested code calculates'],
  'ASK-1': ['Whoever asks a question did not approve it.', 'Three separate offices'],
  'ASK-2': ['A question about how somebody lives covers a month or more, or a group of at least twenty homes.', 'S4'],
  'ASK-3': ['A question about work covers a group of at least eight and waits seven days.', 'S6, motion 8'],
  'ASK-4': ['A question about a person is never answered. A forbidden question has no askers.', 'S1'],
  'ASK-5': ['A compulsory question names its law. No question is compulsory for a home or a small firm.', 'I3, I2'],
  'ASK-6': ['A question that can be asked has askers, purposes, a legal basis, and says what may happen afterwards.', 'S2, I1'],
  'DOOR-1': ['Every use of the working door has an end, and no right to use the data again.', 'Motion 7'],
  'LOG-1': ['Each line of the log is sealed to the one before it.', 'S7'],
  'LOG-2': ['Only registered questions are answered, by the right office, for a registered purpose, before the question ends.', 'S1, S2'],
  'LOG-3': ['A sealed extract or an inspection has written authority from another office, for one case, still in date.', 'Motion 1'],
  'LOG-4': ['An answer takes the grade of its weakest input, and the age of its oldest.', 'Motion 2'],
  'LOG-5': ['Doubt travels: an answer built on a disputed or stale fact says so.', 'S8'],
  'LOG-6': ['No office went over its daily number of different questions for one purpose. Danger to life is not counted.', 'S3'],
  'LOG-7': ['A refusal gives a reason and says what may be asked instead.', 'A refusal is an answer'],
  'LOG-8': ['Delayed notice has one named place, an end date, and approval from another office.', 'Motion 9, S7'],
  'LOG-9': ['Break glass is used for danger to life only, and somebody reviews it.', 'Motion 1'],
  'LOG-10': ['A group answer covers at least the group that the question demands.', 'S4, S6'],
  'GOV-1': ['Homes and small firms join by choice, and the paper route costs the same.', 'I2, motion 6'],
  'GOV-2': ['Corrections have a deadline. If it is missed, the person’s version stands for homes and small firms; at large sites the fact is marked disputed.', 'I5'],
  'GOV-3': ['The independent body and the approver are not among the askers.', 'I4'],
  'GOV-4': ['A compulsory programme has a law and a date on which it ends unless renewed.', 'I3, I7'],
  'GOV-5': ['A custodian lets you leave with everything, and does not look across its customers.', 'Custodians'],
  'LEVEL-1': ['The level is earned: parts and connections for 1, dated facts for 2, questions and governance for 3.', 'Levels'],
  'LEVEL-2': ['Level 4 needs a published comparison with what really happened.', 'Levels'],
  'LEVEL-3': ['Level 5 needs a named person and a way to stop it.', 'Levels'],
  'SAFE-1': ['Large sites and public buildings that answer questions have an agreed safety sheet.', 'Break glass'],
};

// ---- a small reader of JSON Schema: just the words that our schema uses ----
const typeOf = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);
export function shape(value, schema, root = schema, path = '') {
  if (schema.$ref) return shape(value, schema.$ref.split('/').slice(1).reduce((o, k) => o[k], root), root, path);
  const out = [], bad = (m) => out.push(`${path || 'the file'} ${m}`), t = typeOf(value);
  if ('const' in schema && value !== schema.const) bad(`must be ${JSON.stringify(schema.const)}`);
  if (schema.enum && !schema.enum.includes(value)) bad(`must be one of ${schema.enum.join(', ')}`);
  if (schema.type) {
    const ok = [schema.type].flat().some((w) => w === t || (w === 'integer' && t === 'number' && Number.isInteger(value)));
    if (!ok) { bad(`must be ${[schema.type].flat().join(' or ')}, not ${t}`); return out; }
  }
  if (t === 'string') {
    if (schema.minLength && value.length < schema.minLength) bad('is empty');
    if (schema.maxLength && value.length > schema.maxLength) bad('is too long');
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) bad(`is not written the right way: ${value.slice(0, 40)}`);
  }
  if (t === 'number' && 'minimum' in schema && value < schema.minimum) bad(`must be at least ${schema.minimum}`);
  if (t === 'array') {
    if (schema.minItems && value.length < schema.minItems) bad(`needs at least ${schema.minItems}`);
    if (schema.items) value.forEach((v, i) => out.push(...shape(v, schema.items, root, `${path}[${i}]`)));
  }
  if (t === 'object') {
    for (const k of schema.required || []) if (!Object.hasOwn(value, k)) bad(`has no "${k}"`);
    for (const [k, v] of Object.entries(value)) {
      const s = schema.properties && Object.hasOwn(schema.properties, k) ? schema.properties[k] : null;
      if (s) out.push(...shape(v, s, root, path ? `${path}.${k}` : k));
      else if (schema.additionalProperties === false) bad(`has an unknown field "${k}"`);
    }
  }
  return out;
}

// ---- the log: each line is sealed to the one before it ----
const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v);
export const canonical = (v) => JSON.stringify(sorted(v));
export async function fingerprint(v) {
  const b = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(canonical(v)));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
export const FIRST = '0'.repeat(64);
export async function seal(log) {
  let prev = FIRST; const out = [];
  for (const [i, e] of log.entries()) { const { receipt, ...rest } = e, line = { ...rest, n: i + 1, prev }; prev = await fingerprint(line); out.push({ ...line, receipt: prev }); }
  return out;
}

// ---- the arithmetic of trust ----
const both = (...m) => Math.hypot(...m.filter(Boolean).map((v) => v.doubt));
export function handover(flow) { // my "out" must equal your "in", within the doubt of both scales
  if (!flow.received) return null;
  const gap = flow.sent.quantity - flow.received.quantity, doubt = both(flow.sent, flow.received);
  return { gap, doubt, times: doubt ? Math.abs(gap) / doubt : gap ? Infinity : 0 };
}
export function balance(b) { // what was here, plus what came in, less what went out, should be what is here now
  const gap = b.opening.quantity + b.in.quantity - b.out.quantity - b.closing.quantity - (b.knownLoss?.quantity || 0), doubt = both(b.opening, b.in, b.out, b.closing, b.knownLoss);
  return { gap, doubt, times: doubt ? Math.abs(gap) / doubt : gap ? Infinity : 0 };
}
export function running(balances) { // a little hidden every month leaves a trail in one direction
  const r = balances.map(balance), gap = r.reduce((s, v) => s + v.gap, 0), doubt = Math.hypot(...r.map((v) => v.doubt));
  return { gap, doubt, times: doubt ? Math.abs(gap) / doubt : gap ? Infinity : 0 };
}
export const obeys = (check, v) => (check.is === 'at-most' ? v <= check.limit : check.is === 'at-least' ? v >= check.limit : v === check.limit);

const SPANS = ['moment', 'hour', 'day', 'week', 'month', 'year'];
const NO_TWIN = /\b(person|people|driver|worker|resident|tenant|patient|child|visitor|shelter|refuge|confessional|newsroom conversation|union meeting)\b/i;
const NEVER_IN = /\b(face|faces|facial|voice|voices|health|illness|diagnosis|religion|belief|politic\w*|union|birthplace|nationality|migration|ethnic\w*|visitors?|guests?|predict\w*|mood)\b/i;
const at = (s) => Date.parse(s), day = (s) => new Date(at(s)).toISOString().slice(0, 10), n1 = (v) => (Number.isFinite(v) ? v.toFixed(1) : 'many');

export async function check(file, schema) {
  const problems = [], looks = [], no = (rule, where, text) => problems.push({ rule, where, text }), look = (where, text) => looks.push({ where, text });
  for (const m of shape(file, schema)) no('SHAPE', m.split(' ')[0], m);
  if (problems.length) return { ok: false, problems, looks }; // no sense in reading on

  const { twin, governance: g, things, facts = [], flows = [], balances = [], rules = [], questions = [], workingDoor = [], safetySheet, log = [] } = file;
  const by = (l) => new Map(l.map((v) => [v.id, v])), T = by(things), F = by(facts), R = by(rules), Q = new Map(questions.map((q) => [`${q.id}@${q.version}`, q]));
  const guarded = twin.class === 'home' || twin.class === 'small';

  for (const [name, l] of Object.entries({ things, facts, flows, balances, workingDoor })) { const seen = new Set(); for (const v of l) { if (seen.has(v.id)) no('ID-1', v.id, `Two records in ${name} are called ${v.id}.`); seen.add(v.id); } }
  for (const [name, l] of Object.entries({ rules, questions })) { const seen = new Set(); for (const v of l) { const k = `${v.id} version ${v.version}`; if (seen.has(k)) no('ID-1', v.id, `Two records in ${name} are called ${k}.`); seen.add(k); } }
  const need = (map, id, where) => { if (id !== undefined && !map.has(id)) no('ID-2', where, `${where} mentions ${id}, which is not in the file.`); };
  for (const t of things) { need(T, t.partOf, t.id); (t.connectedTo || []).forEach((c) => need(T, c, t.id)); }
  for (const f of facts) { need(T, f.thing, f.id); need(F, f.supersedes, f.id); }
  for (const f of flows) { need(T, f.from, f.id); need(T, f.to, f.id); }
  for (const b of balances) need(T, b.inside, b.id);
  for (const q of questions) need(R, q.rule, q.id);

  if (NO_TWIN.test(twin.kind)) no('NEVER-1', twin.id, `This framework has no twin of a “${twin.kind}”.`);
  for (const t of things) if (NO_TWIN.test(t.type)) no('NEVER-1', t.id, `${t.id} is a “${t.type}”. A twin holds things, not people.`);
  for (const f of facts) if (NEVER_IN.test(f.property)) no('NEVER-2', f.id, `“${f.property}” may not be in any twin.`);
  for (const w of workingDoor) for (const p of w.fields) if (NEVER_IN.test(p)) no('NEVER-2', w.id, `“${p}” may not leave by the working door either.`);

  for (const f of facts) {
    if (at(f.receivedAt) < at(f.observedAt)) no('FACT-1', f.id, `${f.id} was received before it was observed. Check the clocks.`);
    if (typeof f.value === 'number' && (f.unit === undefined || f.doubt === undefined)) no('FACT-2', f.id, `${f.id} is a number without ${f.unit === undefined ? 'a unit' : 'a stated doubt'}.`);
    const old = f.supersedes && F.get(f.supersedes);
    if (old && (old.thing !== f.thing || old.property !== f.property || at(old.receivedAt) > at(f.receivedAt))) no('FACT-3', f.id, `${f.id} says that it corrects ${old.id}, which is about something else or is newer.`);
    if ((f.about === 'use' && f.answeredBy.role !== 'occupier') || (f.about === 'work' && f.answeredBy.role !== 'worker')) no('FACT-4', f.id, `${f.id} shows how somebody ${f.about === 'use' ? 'lives' : 'works'}, and the ${f.answeredBy.role} holds the key.`);
    if (f.about !== 'thing' && f.deleteAfter === undefined) no('FACT-5', f.id, `${f.id} is a reading about somebody’s ${f.about === 'use' ? 'life' : 'work'} and has no date for deleting it.`);
  }
  for (const r of rules) for (const t of r.tests) if (obeys(r.check, t.value) !== t.passes) no('RULE-1', r.id, `${r.id} fails its own test: ${t.value} should ${t.passes ? 'pass' : 'fail'}.`);

  for (const q of questions) {
    if (q.askers.includes(q.approvedBy)) no('ASK-1', q.id, `${q.approvedBy} approved a question that it also asks.`);
    if (q.never || q.about === 'person') { if (!q.never || q.askers.length) no('ASK-4', q.id, `${q.id} ${q.never ? 'is forbidden and still has askers' : 'is about a person and is not marked as never answered'}.`); continue; }
    if (q.about === 'use' && !(SPANS.indexOf(q.finest) >= SPANS.indexOf('month')) && !(q.minGroup >= 20)) no('ASK-2', q.id, `${q.id} would show how one household lives.`);
    if (q.about === 'work' && !(q.minGroup >= 8 && q.delayDays >= 7)) no('ASK-3', q.id, `${q.id} would come down to one worker or a very small crew, or to last night.`);
    if (q.compulsory && (guarded || !q.law)) no('ASK-5', q.id, guarded ? `${q.id} is compulsory in the twin of a ${twin.class === 'home' ? 'home' : 'small firm'}.` : `${q.id} is compulsory and names no law.`);
    if (!q.askers.length || !q.purposes.length || !q.legalBasis || !q.afterwards) no('ASK-6', q.id, `${q.id} does not say who may ask, why, on what basis, or what may follow.`);
  }
  for (const w of workingDoor) if (w.mayReuse || at(w.until) <= at(w.from)) no('DOOR-1', w.id, w.mayReuse ? `${w.recipient} may use the data again for something else.` : `${w.id} ends before it begins.`);

  const used = new Map(); let prev = FIRST, chain = true;
  for (const e of log) {
    const { receipt, ...rest } = e, where = `log ${e.n}`, q = Q.get(`${e.question.id}@${e.question.version}`), a = e.answer;
    if (chain && (e.prev !== prev || (await fingerprint(rest)) !== receipt)) { no('LOG-1', where, `Line ${e.n} of the log, or the one before it, has been changed or removed.`); chain = false; }
    prev = receipt;
    if (e.result === 'refused') { if (!e.refusal || a) no('LOG-7', where, `Line ${e.n} refuses without a reason, or refuses and answers.`); }
    else if (!a || !q || q.never || !q.askers.includes(e.asker.office) || !q.purposes.includes(e.purpose) || e.step !== q.step || at(e.at) > at(`${q.endsOn}T23:59:59Z`)) no('LOG-2', where, `Line ${e.n} was answered, and ${!q ? 'the question is not on the register' : q.never ? 'the question is never answered' : !a ? 'there is no answer in it' : !q.askers.includes(e.asker.office) ? `${e.asker.office} may not ask it` : !q.purposes.includes(e.purpose) ? `“${e.purpose}” is not a registered purpose` : e.step !== q.step ? 'the step is not the registered one' : 'the question had ended'}.`);
    if (e.result === 'answered' && e.step > 1 && !e.breakGlass && (!e.authority || e.authority.by === e.asker.office || at(e.authority.until) < at(e.at))) no('LOG-3', where, `Line ${e.n} opened a sealed extract or an inspection, and ${!e.authority ? 'nobody signed for it' : e.authority.by === e.asker.office ? 'the asker signed for it' : 'the authority had run out'}.`);
    if (a) {
      const inputs = a.from.map((id) => F.get(id) || flows.find((v) => v.id === id) || balances.find((v) => v.id === id)); a.from.forEach((id, i) => { if (!inputs[i]) no('ID-2', where, `Line ${e.n} rests on ${id}, which is not in the file.`); });
      const f = inputs.filter((v) => v && v.grade && v.observedAt), grades = inputs.filter(Boolean).flatMap((v) => v.grade || [v.sent, v.received, v.opening, v.in, v.out, v.closing, v.knownLoss].filter(Boolean).map((m) => m.grade).filter(Boolean)), oldest = f.length ? Math.min(...f.map((v) => at(v.observedAt))) : null;
      if ((grades.length && worst(grades) !== a.grade) || (oldest !== null && at(a.asOf) > oldest)) no('LOG-4', where, grades.length && worst(grades) !== a.grade ? `Line ${e.n} claims grade ${a.grade}. Its weakest input is ${worst(grades)}.` : `Line ${e.n} looks fresher than its oldest input.`);
      if ((f.some((v) => v.disputed) && !a.disputed) || (f.some((v) => at(v.goodUntil) < at(e.at)) && !a.stale)) no('LOG-5', where, `Line ${e.n} rests on a ${f.some((v) => v.disputed) && !a.disputed ? 'disputed' : 'stale'} fact and does not say so.`);
      if (q?.minGroup && !(a.group >= q.minGroup)) no('LOG-10', where, `Line ${e.n} covers ${a.group ? `a group of ${a.group}` : 'an unstated group'}. The question demands ${q.minGroup}.`);
      if (a.recalled) look(where, `This answer was recalled: ${a.recalled}`);
    }
    if (g && e.purpose !== 'safety' && e.result === 'answered') {
      const k = `${e.asker.office}|${e.purpose}|${day(e.at)}`, u = used.get(k) || new Set(); u.add(`${e.question.id}|${e.question.of || ''}`); used.set(k, u);
      if (u.size === g.questionsPerDay + 1) no('LOG-6', where, `${e.asker.office} went over ${g.questionsPerDay} different questions for “${e.purpose}” in one day.`);
    }
    if (e.notice.told === 'delayed' && (!e.notice.place || !e.notice.until || !e.notice.approvedBy || e.notice.approvedBy === e.asker.office)) no('LOG-8', where, `Line ${e.n} was hidden without ${!e.notice.place ? 'naming one place' : !e.notice.until ? 'an end date' : 'approval from another office'}.`);
    if (e.breakGlass && (e.purpose !== 'safety' || !e.reviewedBy || e.reviewedBy === e.asker.office)) no('LOG-9', where, `Line ${e.n} broke the glass ${e.purpose !== 'safety' ? 'and nobody was in danger' : 'and nobody else reviewed it'}.`);
  }

  if (g) {
    if (guarded && (!g.voluntary || !g.paperRoute.samePrice)) no('GOV-1', 'governance', !g.voluntary ? 'This twin is compulsory for a home or a small firm.' : 'The paper route costs more than the twin. That is a fine for refusing.');
    if ((g.correction.ifMissed === 'their-version-stands') !== guarded) no('GOV-2', 'governance', guarded ? 'If the deadline is missed, the person’s version has to stand.' : 'A large site could win by flooding the office with corrections. Mark the fact as disputed.');
    const offices = new Set(questions.flatMap((q) => q.askers)); for (const w of [g.approver, g.independentBody]) if (offices.has(w)) no('GOV-3', 'governance', `${w} is also an asker.`);
    if (!g.voluntary && (!g.law || !g.renewBy)) no('GOV-4', 'governance', 'A compulsory twin needs a law and a date on which it ends unless renewed.');
    if (g.custodian && (!g.custodian.canMove || g.custodian.looksAcrossCustomers)) no('GOV-5', 'governance', g.custodian.canMove ? `${g.custodian.name} looks across its customers.` : `You cannot leave ${g.custodian.name}.`);
  }
  const linked = things.length > 1 && things.some((t) => t.partOf || t.connectedTo?.length);
  if ((twin.level >= 1 && !linked) || (twin.level >= 2 && !facts.length) || (twin.level >= 3 && (!questions.some((q) => !q.never) || !g))) no('LEVEL-1', twin.id, `Level ${twin.level} is claimed, and ${!linked ? 'nothing is connected' : !facts.length ? 'there are no dated facts' : 'there are no questions or no governance'}.`);
  if (twin.level >= 4 && !twin.backtest) no('LEVEL-2', twin.id, 'Level 4 is claimed without a comparison with what really happened.');
  if (twin.level >= 5 && !twin.stop) no('LEVEL-3', twin.id, 'Level 5 is claimed, and nobody can stop it.');
  if (twin.level >= 3 && !guarded && !safetySheet) no('SAFE-1', twin.id, 'There is no agreed safety sheet for the fire service.');

  // Things worth a look. None of these makes a file wrong, and none of them says who did what.
  for (const f of flows) {
    const h = handover(f); if (!h) { if (f.end) look(f.id, `${f.what}: sent, and nobody has confirmed receiving it.`); continue; }
    if (h.times > LOOK_AT) look(f.id, `${f.what}: ${Math.abs(Math.round(h.gap)).toLocaleString('en-GB')} ${f.unit} ${h.gap > 0 ? 'missing' : 'too much'} at the handover, ${n1(h.times)} times the doubt of both scales. Send somebody to look.`);
    const a = T.get(f.from)?.controlledBy, b = T.get(f.to)?.controlledBy; if (a && a === b) look(f.id, `${f.what}: both ends belong to ${a}, so their agreement proves little.`);
  }
  for (const b of balances) { const r = balance(b); if (r.times > LOOK_AT) look(b.id, `${b.what}: the books miss ${Math.round(Math.abs(r.gap)).toLocaleString('en-GB')} ${b.unit}, ${n1(r.times)} times the doubt.`); if (!b.outsideAnchor) look(b.id, `${b.what}: no outside record is used, so two false numbers could balance.`); }
  const sets = new Map(); for (const b of balances) { const k = `${b.inside}|${b.what}|${b.unit}`; sets.set(k, [...(sets.get(k) || []), b]); }
  for (const l of sets.values()) if (l.length > 2) { const r = running(l); if (r.times > LOOK_AT) look(l.at(-1).id, `${l[0].what}: small gaps add up to ${Math.round(Math.abs(r.gap)).toLocaleString('en-GB')} ${l[0].unit} over ${l.length} periods, ${n1(r.times)} times the doubt. Check the scales first.`); }
  const newer = new Set(facts.map((f) => f.supersedes)); for (const f of facts) if (!newer.has(f.id) && at(f.goodUntil) < at(twin.asOf)) look(f.id, `${f.property} is older than it should be.`);
  return { ok: !problems.length, problems, looks };
}
