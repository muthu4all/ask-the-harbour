// Five invented twins that follow the framework, and one broken copy for every rule.
// node examples.mjs writes them to examples/good and examples/broken. The tests use the same source.
import { seal, RULES } from './answerable.mjs';

const T = (d, h = '08:00') => `2026-11-${String(d).padStart(2, '0')}T${h}:00Z`, LATER = '2027-12-31', FAR = '2036-01-01T00:00:00Z';
const fact = (id, thing, property, value, unit, doubt, seen, how, grade, party, role, more = {}) => ({ id, thing, about: 'thing', property, value, ...(unit ? { unit, doubt } : {}), observedAt: seen, receivedAt: seen, goodUntil: FAR, how, grade, answeredBy: { party, role }, ...more });
const m = (quantity, doubt, grade, by) => ({ quantity, doubt, ...(grade ? { grade } : {}), ...(by ? { by } : {}) });
const never = (id, text, about, why, instead) => ({ id, version: 1, text, about, step: 1, askers: [], purposes: [], approvedBy: 'Question office', endsOn: LATER, never: { why, instead } });
const q = (id, version, text, askers, purposes, legalBasis, more = {}) => ({ id, version, text, about: 'thing', step: 1, askers, purposes, legalBasis, approvedBy: 'Question office', endsOn: LATER, afterwards: 'a-person-looks', ...more });
const asked = (at, person, office, purpose, legalBasis, id, version, rest) => ({ at, asker: { person, office }, purpose, legalBasis, question: { id, version }, step: 1, notice: { told: 'at-once' }, ...rest });
const small = (law) => ({ approver: 'Question office', independentBody: 'Office of the Twin Commissioner', voluntary: true, paperRoute: { samePrice: true, days: 10 }, correction: { days: 14, ifMissed: 'their-version-stands' }, compensation: 'Paid for harm from a wrong or unlawful answer, without proving intent.', questionsPerDay: 6, ...law });
const large = (law) => ({ approver: 'Question office', independentBody: 'Office of the Twin Commissioner', voluntary: false, law: 'Harbour and Industry Records Act (invented)', renewBy: '2031-12-31', paperRoute: { samePrice: true, days: 10 }, correction: { days: 14, ifMissed: 'marked-disputed' }, compensation: 'Paid for harm from a wrong or unlawful answer, without proving intent.', questionsPerDay: 6, ...law });
const REFUSED = { why: 'The answer would describe a person, not a thing.', instead: 'A judge can order it for one named case.' };

export async function good() {
  const home = {
    answerable: '1.0',
    twin: { id: 'home-14', name: 'Number 14', kind: 'home', class: 'home', level: 3, asOf: T(3), invented: true, goodFor: ['new connections', 'repairs', 'permits'] },
    governance: small({ custodian: { name: 'Harbour Town Custodians', canMove: true, looksAcrossCustomers: false } }),
    things: [{ id: 'house', type: 'building', validFrom: '1998-05-01' }, { id: 'supply', type: 'electricity connection', partOf: 'house', connectedTo: ['transformer-7'] }, { id: 'transformer-7', type: 'street transformer', controlledBy: 'Town Electric' }, { id: 'drain', type: 'drain', partOf: 'house', connectedTo: ['sewer'] }, { id: 'sewer', type: 'public sewer', controlledBy: 'Town Water' }, { id: 'fence', type: 'fence', partOf: 'house' }],
    facts: [
      fact('f-limit', 'supply', 'supply limit', 9, 'kW', 0, T(1), 'Supply contract', 'B', 'The owner', 'owner'),
      fact('f-peak', 'supply', 'highest load this month', 5.7, 'kW', 0.1, T(2), 'Sealed meter, checked by the supplier', 'A', 'The occupier', 'occupier', { about: 'use', goodUntil: '2026-12-02T08:00:00Z', deleteAfter: '2027-01-02T08:00:00Z' }),
      fact('f-fence', 'fence', 'distance inside the plot edge', 0.12, 'm', 0.03, '2024-06-11T09:00:00Z', 'Land survey', 'B', 'The owner', 'owner'),
      fact('f-floor-1', 'house', 'floor area', 131, 'm2', 4, '2019-03-02T10:00:00Z', 'Old scan. It counted the shed as a bedroom.', 'D', 'The owner', 'owner'),
      fact('f-floor-2', 'house', 'floor area', 118, 'm2', 1, '2026-10-20T10:00:00Z', 'Measured again after a correction', 'B', 'The owner', 'owner', { supersedes: 'f-floor-1' }),
    ],
    rules: [{ id: 'R-supply', version: 1, words: 'The highest load of a home may not be above its supply limit.', authority: 'Town Electric', effectiveFrom: '2020-01-01', check: { property: 'highest load this month', is: 'at-most', limit: 9, unit: 'kW' }, tests: [{ value: 5.7, passes: true }, { value: 9, passes: true }, { value: 12.7, passes: false }] }],
    questions: [
      q('S-01', 1, 'Is this home’s highest load within its supply limit?', ['Town Electric'], ['planning', 'contract'], 'Supply contract, clause 4', { about: 'use', finest: 'month', rule: 'R-supply' }),
      q('S-02', 1, 'How much could this street move to after midnight?', ['Town Electric'], ['planning'], 'Network planning duty', { about: 'use', finest: 'hour', minGroup: 20, afterwards: 'nothing' }),
      never('S-90', 'Was power used in this home at 2 a.m. on Tuesday?', 'use', 'The answer is finer than a billing month, so it would show how somebody lives.', 'Ask about the month, or about a street of twenty homes or more.'),
    ],
    log: await seal([
      asked(T(3, '08:05'), 'R. Osei', 'Town Electric', 'contract', 'Supply contract, clause 4', 'S-01', 1, { result: 'answered', answer: { says: 'Yes', how: 'Sealed meter, checked by the supplier', grade: 'B', asOf: T(1), sure: 'High', from: ['f-limit', 'f-peak'] } }),
      asked(T(3, '08:06'), 'R. Osei', 'Town Electric', 'planning', 'None given', 'S-90', 1, { result: 'refused', refusal: { why: 'The answer is finer than a billing month, so it would show how somebody lives.', instead: 'Ask about the month, or about a street of twenty homes or more.' } }),
    ]),
  };
  const shop = {
    answerable: '1.0',
    twin: { id: 'corner-shop', name: 'The corner shop', kind: 'shop', class: 'small', level: 3, asOf: T(9), invented: true },
    governance: small(),
    things: [{ id: 'shop', type: 'shop' }, { id: 'cabinet', type: 'cold cabinet', partOf: 'shop' }, { id: 'shelf', type: 'shelves', partOf: 'shop' }],
    facts: [
      fact('f-cold', 'cabinet', 'warmest this week', 4, 'Cel', 0.5, T(9, '07:50'), 'The cabinet’s own thermometer', 'C', 'The shopkeeper', 'operator', { goodUntil: T(16) }),
      fact('f-licence', 'shop', 'food licence', 'valid until 2027-03-31', null, null, T(1), 'Town register', 'B', 'The shopkeeper', 'operator'),
    ],
    balances: [{ id: 'stock-week', inside: 'shop', what: 'Items on the shelves', unit: 'items', from: T(2), to: T(9), opening: m(420, 5, 'C'), in: m(1300, 2, 'B'), out: m(1268, 1, 'C'), closing: m(438, 5, 'C'), knownLoss: m(14, 1, 'D'), outsideAnchor: 'The wholesaler’s delivery notes' }],
    questions: [
      q('S-03', 1, 'Was the cold cabinet cold enough all week?', ['Port health'], ['health'], 'Food safety law'),
      q('S-04', 1, 'Does the stock add up?', ['Insurer'], ['contract'], 'The shop’s own policy'),
      never('S-91', 'What did this shop take each day this month?', 'secret', 'The answer would reveal a trade secret.', 'You may ask whether it is inside the legal limit.'),
    ],
    log: await seal([asked(T(9, '08:10'), 'L. Marchetti', 'Port health', 'health', 'Food safety law', 'S-03', 1, { result: 'answered', answer: { says: 'Yes, between 1 and 4 degrees', how: 'The cabinet’s own thermometer', grade: 'C', asOf: T(9, '07:50'), sure: 'Medium: last checked five months ago', from: ['f-cold'] } })]),
  };
  const lorry = {
    answerable: '1.0',
    twin: { id: 'lorry-0412', name: 'Lorry 0412', kind: 'vehicle', class: 'small', level: 3, asOf: T(9), invented: true },
    governance: small(),
    things: [{ id: 'lorry', type: 'lorry' }, { id: 'axle-3', type: 'axle', partOf: 'lorry' }, { id: 'tyre-3l', type: 'tyre', partOf: 'axle-3' }],
    facts: [
      fact('f-axle', 'axle-3', 'load on the axle', 9.6, 't', 0.05, T(9, '06:40'), 'Weighbridge', 'B', 'The haulier', 'operator', { goodUntil: T(10) }),
      fact('f-tyre', 'tyre-3l', 'tread depth', 4.1, 'mm', 0.2, T(3), 'Test station', 'B', 'The haulier', 'operator'),
      fact('f-permit', 'lorry', 'road permit', 'valid until 2026-12-20', null, null, T(3), 'Permit office', 'B', 'The haulier', 'operator'),
    ],
    rules: [{ id: 'R-axle', version: 4, words: 'No axle may carry more than ten tonnes on this road.', authority: 'City council', effectiveFrom: '2024-01-01', check: { property: 'load on the axle', is: 'at-most', limit: 10, unit: 't' }, tests: [{ value: 10, passes: true }, { value: 10.1, passes: false }] }],
    questions: [q('S-05', 1, 'Is this vehicle fit and allowed on the road today?', ['City council', 'Customs'], ['planning', 'customs'], 'Road traffic law', { rule: 'R-axle' }), never('S-92', 'Where was this vehicle on Sunday?', 'person', REFUSED.why, REFUSED.instead)],
    log: await seal([asked(T(9, '08:20'), 'D. Aho', 'City council', 'planning', 'Road traffic law', 'S-05', 1, { result: 'answered', answer: { says: 'Yes', how: 'Weighbridge and test station', grade: 'B', asOf: T(3), sure: 'High', from: ['f-axle', 'f-tyre', 'f-permit'] } })]),
  };
  const factory = {
    answerable: '1.0',
    twin: { id: 'casting-shop', name: 'The casting shop', kind: 'factory', class: 'large', level: 3, asOf: T(30), invented: true },
    governance: large(),
    things: [{ id: 'works', type: 'factory', controlledBy: 'Casting Shop Ltd' }, { id: 'furnace', type: 'melting furnace', partOf: 'works' }, { id: 'treatment', type: 'waste treatment works', controlledBy: 'Clear Metals Ltd' }],
    facts: [fact('f-power', 'works', 'power for each tonne', 1071, 'kW.h/t', 55, T(30, '07:00'), 'Sealed meter, checked by the supplier', 'A', 'The works manager', 'operator')],
    flows: [{ id: 'dross-1130', from: 'works', to: 'treatment', what: 'Dross, licensed waste', unit: 'kg', start: T(27, '09:10'), end: T(27, '13:40'), sent: m(5022, 26, 'A', 'The works weighbridge'), received: m(4990, 26, 'A', 'The treatment works’ weighbridge') }],
    balances: [{ id: 'metal-nov', inside: 'works', what: 'Aluminium', unit: 'kg', from: T(1), to: T(30), opening: m(18497, 270, 'C'), in: m(99014, 110, 'B'), out: m(96312, 448, 'C'), closing: m(20153, 335, 'C'), knownLoss: m(300, 100, 'D'), outsideAnchor: 'The metal supplier’s delivery record' }],
    questions: [
      q('S-06', 1, 'Does the waste sent match the waste received?', ['Environment office', 'The public'], ['environment', 'public'], 'Waste law', { compulsory: true, law: 'Harbour and Industry Records Act (invented), section 9' }),
      never('S-93', 'How much metal do you lose in every casting?', 'secret', 'The answer would reveal a trade secret.', 'You may ask whether the loss is inside the legal limit.'),
    ],
    safetySheet: { shutOffs: ['Gas valve, north wall by gate 2', 'Main switch, control room'], dangerousStock: ['Molten aluminium, up to 12 t', 'Chlorine tablets, 80 kg, store C'], exits: ['North gate', 'South gate', 'Yard door'], headcount: 'Turnstile count, number only', gatheringPoint: 'Car park, east side', agreedOn: '2026-10-01' },
    log: await seal([asked(T(30, '09:00'), 'P. Nair', 'Environment office', 'environment', 'Waste law', 'S-06', 1, { result: 'answered', answer: { says: 'Yes', how: 'Two sealed weighbridges, owned by different firms', grade: 'A', asOf: T(27, '13:40'), sure: 'High', from: ['dross-1130'] } })]),
  };
  const box = 'Box MRDU 418207 3';
  const harbour = {
    answerable: '1.0',
    twin: { id: 'the-harbour', name: 'The harbour', kind: 'harbour', class: 'large', level: 4, asOf: T(12), invented: true, goodFor: ['berth plans', 'yard plans', 'gate bookings', 'cold boxes'], backtest: { comparedWith: 'One simulated day that the planner had not seen', days: 1, typicalError: 'Slowest tenth of lorry visits: 49 minutes forecast, 60 minutes happened' } },
    governance: large({ questionsPerDay: 3 }),
    things: [{ id: 'harbour', type: 'container terminal', controlledBy: 'The terminal' }, { id: 'berth-2', type: 'berth', partOf: 'harbour' }, { id: 'crane-4', type: 'quay crane', partOf: 'berth-2' }, { id: 'block-c', type: 'yard block', partOf: 'harbour' }, { id: 'box-3', type: 'cold container', name: box, partOf: 'block-c' }, { id: 'town-store', type: 'pharmacy stockroom', controlledBy: 'The town pharmacy' }],
    facts: [
      fact('f-weight', 'box-3', 'gross weight', 28.7, 't', 0.025, T(12, '02:31'), 'Weighbridge, last checked in March', 'B', 'The terminal', 'operator'),
      fact('f-offplug', 'box-3', 'longest time without power', 0.3, 'h', 0.02, T(12, '07:56'), 'Sealed temperature logger', 'A', 'The cargo owner', 'owner', { goodUntil: T(12, '20:00') }),
      fact('f-crane', 'crane-4', 'lifts this shift', 141, '1', 0, T(12, '06:00'), 'Crane log', 'B', 'The shift', 'worker', { about: 'work', deleteAfter: '2026-12-12T06:00:00Z' }),
      fact('f-count', 'harbour', 'boxes in the yard', 4286, '1', 3, T(12, '07:00'), 'Gate, crane and yard counts, kept by three systems', 'B', 'The terminal', 'operator', { goodUntil: T(13) }),
    ],
    balances: [{ id: 'yard-day', inside: 'harbour', what: 'Boxes in the yard', unit: 'boxes', from: T(11), to: T(12), opening: m(4310, 1, 'B'), in: m(1902, 1, 'B'), out: m(1926, 1, 'B'), closing: m(4286, 1, 'B'), outsideAnchor: 'The ships’ own loading lists' }],
    questions: [
      q('H-01', 2, 'Did this box stay cold?', ['Port health', 'Cargo owner'], ['health', 'contract'], 'Medicines law, or the cargo contract'),
      q('H-02', 1, 'Does the yard balance?', ['Customs', 'The public'], ['customs', 'public'], 'Customs law'),
      q('H-04', 1, 'What dangerous goods are in this block, and what is beside them?', ['Fire service'], ['safety'], 'Fire law'),
      q('H-08', 1, 'Give me the full papers for this box.', ['Customs'], ['customs'], 'Customs law', { step: 2 }),
      q('H-09', 1, 'How many lifts did the night shift make last week?', ['Port safety office'], ['public'], 'Port safety law', { about: 'work', minGroup: 8, delayDays: 7, afterwards: 'nothing' }),
      never('H-90', 'List every driver who came here last month.', 'person', REFUSED.why, REFUSED.instead),
    ],
    workingDoor: [{ id: 'g-1', recipient: 'Hillside Haulage', job: `Collect ${box}`, fields: ['box number', 'block and row', 'gross weight', 'gate time'], from: T(12, '06:00'), until: T(12, '18:00'), mayReuse: false }],
    safetySheet: { shutOffs: ['Main switch, substation 1', 'Fuel valve, quay store'], dangerousStock: ['Listed by block, live, on the fire service’s screen'], exits: ['Gate 1', 'Gate 2', 'Quay steps'], headcount: 'Gate count, number only', gatheringPoint: 'Lorry park, west side', agreedOn: '2026-09-15' },
    log: await seal([
      asked(T(12, '08:02'), 'L. Marchetti', 'Port health', 'health', 'Medicines law', 'H-01', 2, { question: { id: 'H-01', version: 2, of: box }, result: 'answered', answer: { says: 'Yes', how: 'Sealed temperature logger, matched with the plug record', grade: 'A', asOf: T(12, '07:56'), sure: 'High', from: ['f-offplug'] } }),
      asked(T(12, '08:15'), 'J. Whitlock', 'Customs', 'customs', 'Customs law', 'H-08', 1, { question: { id: 'H-08', version: 1, of: box }, step: 2, result: 'answered', authority: { by: 'Harbour magistrate', case: 'HM-2026-118', until: T(19) }, notice: { told: 'delayed', place: box, approvedBy: 'Harbour magistrate', until: T(26) }, answer: { says: 'Sealed extract opened for one case', how: 'Declaration and weighbridge', grade: 'B', asOf: T(12, '02:31'), sure: 'High', from: ['f-weight'] } }),
      asked(T(12, '08:40'), 'A. Visitor', 'Ministry of Transport', 'planning', 'None given', 'H-90', 1, { result: 'refused', refusal: REFUSED }),
    ]),
  };
  return { home, shop, lorry, factory, harbour };
}

// One change that breaks each rule: [which twin to copy, what to change, whether the log is sealed again afterwards]
const Fa = (t, id) => t.facts.find((v) => v.id === id), Qu = (t, id) => t.questions.find((v) => v.id === id);
export const BREAKS = {
  SHAPE: ['home', (t) => { t.facts[0].grade = 'A+'; }],
  'ID-1': ['home', (t) => { t.things.push({ id: 'drain', type: 'second drain', partOf: 'house' }); }],
  'ID-2': ['harbour', (t) => { t.facts[0].thing = 'box-9'; }],
  'NEVER-1': ['harbour', (t) => { t.things.push({ id: 'd-17', type: 'lorry driver', partOf: 'harbour' }); }],
  'NEVER-2': ['shop', (t) => { t.facts.push({ ...t.facts[1], id: 'f-x', property: 'faces at the till', value: 'on camera 2' }); }],
  'FACT-1': ['harbour', (t) => { Fa(t, 'f-weight').receivedAt = T(12, '02:11'); }],
  'FACT-2': ['harbour', (t) => { delete Fa(t, 'f-weight').doubt; }],
  'FACT-3': ['home', (t) => { Fa(t, 'f-floor-2').supersedes = 'f-fence'; }],
  'FACT-4': ['home', (t) => { Fa(t, 'f-peak').answeredBy = { party: 'The landlord', role: 'owner' }; }],
  'FACT-5': ['home', (t) => { delete Fa(t, 'f-peak').deleteAfter; }],
  'RULE-1': ['lorry', (t) => { t.rules[0].check.limit = 100; }],
  'ASK-1': ['factory', (t) => { Qu(t, 'S-06').approvedBy = 'Environment office'; }],
  'ASK-2': ['home', (t) => { Qu(t, 'S-01').finest = 'hour'; }],
  'ASK-3': ['harbour', (t) => { Qu(t, 'H-09').minGroup = 2; }],
  'ASK-4': ['harbour', (t) => { Qu(t, 'H-90').askers = ['Ministry of Transport']; }],
  'ASK-5': ['home', (t) => { Object.assign(Qu(t, 'S-02'), { compulsory: true, law: 'Smart Homes Act (invented)' }); }],
  'ASK-6': ['shop', (t) => { delete Qu(t, 'S-04').legalBasis; }],
  'DOOR-1': ['harbour', (t) => { t.workingDoor[0].mayReuse = true; }],
  'LOG-1': ['harbour', (t) => { t.log[2].asker.office = 'Nobody in particular'; }, false],
  'LOG-2': ['harbour', (t) => { t.log[0].asker.office = 'Insurer'; }],
  'LOG-3': ['harbour', (t) => { t.log[1].authority.by = 'Customs'; }],
  'LOG-4': ['home', (t) => { t.log[0].answer.grade = 'A'; }],
  'LOG-5': ['shop', (t) => { t.facts[0].disputed = true; }],
  'LOG-6': ['harbour', (t) => { const e = t.log[0]; t.log.push(...[1, 2, 3].map((n) => ({ ...e, question: { ...e.question, of: `Box ${n}` } }))); }],
  'LOG-7': ['harbour', (t) => { delete t.log[2].refusal; }],
  'LOG-8': ['harbour', (t) => { delete t.log[1].notice.until; }],
  'LOG-9': ['harbour', (t) => { Object.assign(t.log[1], { breakGlass: true, reviewedBy: 'Office of the Twin Commissioner' }); }],
  'LOG-10': ['home', (t) => { t.log.push({ ...t.log[0], question: { id: 'S-02', version: 1 }, purpose: 'planning', answer: { ...t.log[0].answer, says: '60 kW', group: 6 } }); }],
  'GOV-1': ['shop', (t) => { t.governance.paperRoute.samePrice = false; }],
  'GOV-2': ['factory', (t) => { t.governance.correction.ifMissed = 'their-version-stands'; }],
  'GOV-3': ['harbour', (t) => { t.governance.independentBody = 'Customs'; }],
  'GOV-4': ['factory', (t) => { delete t.governance.renewBy; }],
  'GOV-5': ['home', (t) => { t.governance.custodian.looksAcrossCustomers = true; }],
  'LEVEL-1': ['lorry', (t) => { for (const v of t.things) delete v.partOf; }],
  'LEVEL-2': ['harbour', (t) => { delete t.twin.backtest; }],
  'LEVEL-3': ['harbour', (t) => { t.twin.level = 5; }],
  'SAFE-1': ['factory', (t) => { delete t.safetySheet; }],
};
export async function broken(all, id) { const [from, change, again = true] = BREAKS[id], t = structuredClone(all[from]); change(t); if (again && t.log) t.log = await seal(t.log); return t; }

if (typeof process !== 'undefined' && process.argv?.[1]?.endsWith('examples.mjs')) {
  const { writeFileSync, mkdirSync } = await import('node:fs'); const here = new URL('./examples/', import.meta.url), all = await good();
  for (const d of ['good', 'broken']) mkdirSync(new URL(`${d}/`, here), { recursive: true });
  const put = (p, v) => writeFileSync(new URL(p, here), JSON.stringify(v, null, 2) + '\n');
  for (const [k, v] of Object.entries(all)) put(`good/${k}.json`, v);
  for (const id of Object.keys(RULES)) put(`broken/${id}.json`, await broken(all, id));
  console.log(`${Object.keys(all).length} good, ${Object.keys(RULES).length} broken`);
}
