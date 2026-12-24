// The long view. The same engine is run for later years, with more trade, under four different choices.
export const YEARS = [2027, 2030, 2033, 2036, 2040];
export const CHOICES = [
  { id: 'none', name: 'Change nothing', text: 'Same quay, same cranes, same rules', cost: 0, cfg: {} },
  { id: 'rules', name: 'Run it better', text: 'Share tractors, stack by leaving time, spread the bookings, shorter free storage', cost: 14, cfg: { yardPolicy: 'smart', pooled: true, berthPolicy: 'fit', appointments: 0.6, freeDays: 2.5, lookahead: 6 } },
  { id: 'cranes', name: 'More machines', text: 'Four more quay cranes, twenty-four tractors, three gate lanes', cost: 95, cfg: { cranes: 14, trucks: 74, gateIn: 9, gateOut: 7 } },
  { id: 'yard', name: 'Better rules and a larger yard', text: 'The better rules, plus one more row of blocks behind the yard', cost: 120, cfg: { yardPolicy: 'smart', pooled: true, berthPolicy: 'fit', appointments: 0.6, freeDays: 2.5, lookahead: 6, blockRows: 5, trucks: 60, gateIn: 8, gateOut: 7 } },
  { id: 'berth', name: 'A new berth', text: 'Better rules, larger yard, 325 metres more quay and five more cranes', cost: 430, cfg: { yardPolicy: 'smart', pooled: true, berthPolicy: 'fit', appointments: 0.6, freeDays: 2.5, lookahead: 6, cranes: 15, trucks: 80, gateIn: 10, gateOut: 8, berths: 5, blockRows: 5 } },
];
export const demandIn = (year, growth) => (1 + growth / 100) ** (year - 2026);
export const futureCfg = (base, choice, year, growth, seed) => ({ seed, hours: 72, shorePower: base.shorePower, electricYard: base.electricYard, ...choice.cfg, demand: demandIn(year, growth) });
// What "coping" means here, and which limit gives way first.
export function verdict(m) {
  const waits = m.wait / Math.max(1, m.arrivals);
  const limits = [['The yard is full', m.fillMax, 0.82], ['Ships queue for a berth', waits, 9], ['Lorries queue at the gate', m.truckP90, 95]];
  const broken = limits.filter(([, v, l]) => v > l).sort((a, b) => b[1] / b[2] - a[1] / a[2]);
  const strain = Math.max(...limits.map(([, v, l]) => v / l));
  return { state: broken.length ? 'full' : strain > 0.85 ? 'tight' : 'copes', first: broken[0]?.[0] || null, strain, waits };
}
