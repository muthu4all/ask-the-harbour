// Four small twins: a house, a shop, a vehicle and a factory. Same records, same gateway, far less machinery.
import { rng } from './util.js';

// ---- the house: can it take a car charger? ----
export const APPLIANCES = { lights: ['Lights', 0.3], fridge: ['Fridge', 0.15], cooker: ['Cooker', 3.0], heater: ['Water heater', 2.5], cooling: ['Cooling or heating', 2.2], washer: ['Washing machine', 1.2] };
const SHAPE = {                                                // share of each appliance's rating, hour by hour
  lights: [1, 1, 1, 1, 1, 2, 5, 5, 2, 1, 1, 1, 1, 1, 1, 1, 2, 5, 9, 10, 10, 9, 6, 2], fridge: Array(24).fill(5),
  cooker: [0, 0, 0, 0, 0, 0, 2, 5, 1, 0, 0, 2, 4, 1, 0, 0, 0, 3, 8, 7, 1, 0, 0, 0], heater: [0, 0, 0, 0, 1, 4, 8, 7, 3, 1, 0, 0, 0, 0, 0, 0, 1, 2, 3, 4, 5, 3, 1, 0],
  cooling: [6, 5, 5, 4, 4, 4, 3, 2, 2, 2, 3, 4, 5, 6, 7, 7, 7, 8, 9, 9, 9, 8, 8, 7], washer: [0, 0, 0, 0, 0, 0, 0, 0, 4, 6, 4, 1, 0, 0, 0, 0, 0, 0, 0, 2, 2, 0, 0, 0],
};
export function house({ charger = false, when = 'evening', limit = 9 } = {}) {
  const load = Array.from({ length: 24 }, (_, h) => Object.keys(APPLIANCES).reduce((a, k) => a + (APPLIANCES[k][1] * SHAPE[k][h]) / 10, 0));
  const hours = when === 'evening' ? [18, 19, 20, 21] : [0, 1, 2, 3], base = load.slice();
  if (charger) for (const h of hours) load[h] += 7;
  const peak = Math.max(...load), at = load.indexOf(peak);
  return { load, base, peak, at, limit, ok: peak <= limit };
}
// Forty homes on one transformer. Each evening charger looks harmless alone.
export function street({ chargers = 0, when = 'evening', homes = 40, limit = 160 } = {}) {
  const R = rng(21), load = Array(24).fill(0);
  for (let i = 0; i < homes; i++) { const s = R.int(-1, 1), f = R.range(0.55, 1.05), b = house().base; for (let h = 0; h < 24; h++) load[(h + s + 24) % 24] += b[h] * f * 0.72; }
  for (let i = 0; i < chargers; i++) {
    const start = when === 'evening' ? 18 + R.int(0, 1) : when === 'cheap' ? 0 : (23 + ((i * 3) % 9)) % 24;       // 'cheap': everybody starts at midnight; 'turns': they take turns
    const len = when === 'turns' ? 3 : 4; for (let k = 0; k < len; k++) load[(start + k) % 24] += 7;
  }
  const peak = Math.max(...load); return { load, peak, limit, ok: peak <= limit, homes };
}

// ---- the shop: does the stock add up? ----
export function shop({ theft = 0, waste = 14, miscount = 0 } = {}) {
  const open = 420, bought = 1300, sold = 1268, real = open + bought - sold - waste - theft, counted = real + miscount;
  const expected = open + bought - sold - waste, gap = expected - counted, sigma = Math.sqrt(6 ** 2 + 5 ** 2);           // counting error and till mistakes
  return { open, bought, sold, waste, counted, expected, gap, sigma, z: gap / sigma, flag: Math.abs(gap / sigma) > 3 };
}

// ---- the vehicle: is it fit to be on the road today? ----
export function vehicle({ axle = 9.6, tyre = 4.1, zone = true, permitDays = 41 } = {}) {
  const checks = [
    { k: 'Weight on the heaviest axle', v: `${axle.toFixed(1)} t`, rule: 'No more than 10.5 t', ok: axle <= 10.5 }, { k: 'Tyre tread', v: `${tyre.toFixed(1)} mm`, rule: 'At least 1.6 mm', ok: tyre >= 1.6 },
    { k: 'Road permit', v: permitDays > 0 ? `${permitDays} days left` : 'Expired', rule: 'In date', ok: permitDays > 0 }, { k: 'Clean-air zone', v: zone ? 'Meets the standard' : 'Does not meet it', rule: 'Engine class 6 or electric', ok: zone },
  ]; return { checks, ok: checks.every((c) => c.ok) };
}

// ---- the factory: a small casting shop for one month, in kilograms ----
// The meters read the true amount with their own error. The gap is never tidied away: it is what the twin is for.
export function factory({ output = 84, cheat = 'none', month = 4 } = {}) {
  const R = rng(100 + month), e = (s) => s * R.normal() * 0.6, k = output / 84;
  const t = { open: 18000, bought: 98300 * k + 700, product: 84000 * k, turnings: 7200 * k, dross: 5000 * k, vapour: 300 * k }; t.close = t.open + t.bought - t.product - t.turnings - t.dross - t.vapour;
  const s = { open: 270, bought: 110, product: 420 * k, turnings: 144 * k, dross: 60, close: 335 };
  const say = { ...t }; let tipped = 0, sold = 0;
  if (cheat === 'dump') tipped = 700;                                   // some waste never arrives at the treatment works
  if (cheat === 'offbook') { sold = 6000; say.product -= sold; }        // castings sold without an invoice
  if (cheat === 'both') { sold = 6000; say.product -= sold; say.bought -= sold * 1.12; say.dross -= 0; }   // and the metal for them bought off the books too
  if (cheat === 'collude') tipped = 700;                                // lorry and treatment works sign for what never came
  const m = { open: say.open + e(s.open), bought: say.bought + e(s.bought), product: say.product + e(s.product), turnings: say.turnings + e(s.turnings), dross: say.dross + e(s.dross), close: (cheat === 'both' ? t.close + sold * 0.0 - 0 : t.close) + e(s.close) };
  if (cheat === 'both') m.close = say.open + say.bought - say.product - say.turnings - say.dross - t.vapour + e(s.close);
  const sigma = Math.sqrt(Object.values(s).reduce((a, v) => a + v * v, 0)), gap = m.open + m.bought - m.product - m.turnings - m.dross - m.close - 300 * k;
  const sent = m.dross, received = t.dross - tipped + (cheat === 'collude' ? tipped : 0) + 25 * R.normal() * 0.5, hs = Math.sqrt(25 ** 2 + 25 ** 2 + (s.dross / 6) ** 2);
  const energy = 165000 * k + 90000 * k, perTonne = energy / (m.product / 1000), usual = 3036;
  const supplier = t.bought + (cheat === 'both' ? 0 : 0);
  const tests = [
    { id: 'balance', name: 'Factory balance', text: 'What came in, against what went out and what is left', z: gap / sigma, gap, unit: 'kg' },
    { id: 'handover', name: 'Waste handover', text: 'What the factory sent, against what the treatment works weighed', z: (sent - received) / hs, gap: sent - received, unit: 'kg' },
    { id: 'energy', name: 'Energy for each tonne', text: 'Power used, against what this much product usually needs', z: (perTonne - usual) / 55, gap: perTonne - usual, unit: 'kWh/t' },
    { id: 'supplier', name: 'Supplier’s record', text: 'Metal the supplier says it delivered, against metal booked in', z: (supplier - m.bought) / 160, gap: supplier - m.bought, unit: 'kg' },
  ].map((v) => ({ ...v, flag: Math.abs(v.z) > 3 }));
  return { m, sigma, gap, tests, caught: tests.filter((v) => v.flag).map((v) => v.id), co2: { gas: 165000 * k * 0.18 / 1000, power: 90000 * k * 0.5 / 1000, metal: 100 * k * 4 }, energy, k };
}
export const CHEATS = { none: ['An honest month', ''], dump: ['Tip some waste on the way', 'Caught at the handover, invisible inside the factory.'], offbook: ['Sell castings without an invoice', 'The factory’s own books no longer add up.'], both: ['Hide the sales and the metal behind them', 'The books balance perfectly. Only outsiders’ records give it away.'], collude: ['Waste firm and lorry sign for what never came', 'Missed by every test here. Only a surprise visit finds it.'] };

// The questions these four will answer, and will not. Same gateway as the harbour.
export const SMALL = [
  { id: 'S-01', v: 1, step: 1, twin: 'house', text: 'Is this home’s highest load within its supply limit?', roles: ['city', 'cargo'], purposes: ['planning', 'contract'], answer: (c) => ({ answer: c.house.ok ? 'Yes' : 'No', detail: c.house.ok ? 'The highest load this month stayed under the limit. The readings themselves stay in the house.' : 'With this charger in the evening it would go over. Charging after midnight would fit.', grade: 'A', how: 'Sealed meter, checked by the supplier', age: 'This month', sure: 'High' }) },
  { id: 'S-02', v: 1, step: 1, twin: 'house', text: 'How much could this street move to after midnight?', roles: ['city'], purposes: ['planning'], minGroup: 20, answer: (c) => ({ answer: `${Math.round(c.street.shift / 10) * 10} kW`, detail: `A total for ${c.street.homes} homes. No single home can be seen in it.`, group: c.street.homes, grade: 'A', how: 'Sealed meters, added together before anyone sees them', age: 'This month', sure: 'High' }) },
  { id: 'S-90', v: 1, step: 1, twin: 'house', text: 'Was power used in this home at 2 a.m. on Tuesday?', never: 'fine', roles: [], purposes: [] },
  { id: 'S-03', v: 1, step: 1, twin: 'shop', text: 'Was the cold cabinet cold enough all week?', roles: ['health'], purposes: ['health'], answer: () => ({ answer: 'Yes', detail: 'Between 1 and 4 degrees all week, apart from two door openings.', grade: 'C', how: 'The cabinet’s own thermometer', age: '10 minutes', sure: 'Medium: last checked 5 months ago' }) },
  { id: 'S-04', v: 1, step: 1, twin: 'shop', text: 'Does the stock add up?', roles: ['customs', 'cargo'], purposes: ['customs', 'contract'], answer: (c) => ({ answer: c.shop.flag ? 'There is a gap worth a look' : 'Yes, within counting error', detail: c.shop.flag ? `${Math.round(c.shop.gap)} items are missing. Spoiled goods not written down, a miscount and theft all look the same from here.` : 'The gap is smaller than the usual counting error.', grade: 'C', how: 'Till, delivery notes and a shelf count', age: '1 day', sure: 'Medium' }) },
  { id: 'S-91', v: 1, step: 1, twin: 'shop', text: 'What did this shop take each day this month?', never: 'secret', roles: [], purposes: [] },
  { id: 'S-05', v: 1, step: 1, twin: 'vehicle', text: 'Is this vehicle fit and allowed on the road today?', roles: ['city', 'customs', 'fire'], purposes: ['planning', 'safety', 'customs'], answer: (c) => ({ answer: c.vehicle.ok ? 'Yes' : 'No', detail: c.vehicle.ok ? 'Weight, tyres, permit and clean-air standard all pass.' : c.vehicle.checks.filter((v) => !v.ok).map((v) => `${v.k}: ${v.v}`).join('. ') + '.', grade: 'B', how: 'Weighbridge and test station', age: '6 days', sure: 'High' }) },
  { id: 'S-92', v: 1, step: 1, twin: 'vehicle', text: 'Where was this vehicle on Sunday?', never: 'person', roles: [], purposes: [] },
  { id: 'S-06', v: 1, step: 1, twin: 'factory', text: 'Does the waste sent match the waste received?', roles: ['health', 'neighbour', 'city'], purposes: ['health', 'public', 'planning'], answer: (c) => { const t = c.factory.tests[1]; return { answer: t.flag ? `No: ${Math.round(t.gap)} kg is missing` : 'Yes', detail: t.flag ? 'Two independent scales disagree by far more than their error. An inspector is named to look. Nobody is fined by this answer.' : 'Two independent scales agree within their error.', grade: 'A', how: 'Two sealed weighbridges, owned by different firms', age: '2 days', sure: 'High' }; } },
  { id: 'S-93', v: 1, step: 1, twin: 'factory', text: 'How much metal do you lose in every casting?', never: 'secret', roles: [], purposes: [] },
];

// ---- a draft rule, tried privately by forty homes: each answers for itself, and only the total leaves the street ----
export function rainRule(litres = 20, homes = 40) {
  const R = rng(77); let fail = 0, cost = 0; for (let i = 0; i < homes; i++) { const roof = R.range(55, 170), tank = R() < 0.3 ? 0 : R.range(500, 5200), need = roof * litres; if (tank < need) { fail++; cost += 120 + (need - tank) * 0.22; } }
  return { homes, fail, each: fail ? cost / fail : 0, cost };
}
