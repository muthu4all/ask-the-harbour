// Everything invented about this harbour's trade: ships, lines, boxes and goods.
import { rng, isoNumber } from './util.js';

export const H = 3600, DAY = 24 * H;

export const SHIP_CLASSES = {
  F: { name: 'Feeder', len: 172, beam: 28, bays: 8, across: 10, deck: 4, moves: [420, 620], want: 2, deep: false, aux: 550, rate: 700 },
  M: { name: 'Regional', len: 268, beam: 38, bays: 13, across: 14, deck: 5, moves: [900, 1300], want: 3, deep: false, aux: 1300, rate: 1400 },
  L: { name: 'Ocean', len: 366, beam: 51, bays: 18, across: 19, deck: 7, moves: [1900, 2500], want: 5, deep: true, aux: 2200, rate: 2900 },
};

const NAMES = {
  F: ['Little Tern', 'Sandpiper', 'Grey Plover', 'Kittiwake', 'Oystercatcher', 'Dunlin', 'Turnstone', 'Whimbrel', 'Redshank', 'Sanderling', 'Curlew', 'Greenshank'],
  M: ['Calla Strait', 'Copper Meridian', 'Long Horizon', 'Amber Passage', 'Quiet Latitude', 'Paper Lantern', 'Second Harvest', 'Tidal Ledger'],
  L: ['Northern Constellation', 'Patient Giant', 'Open Hand', 'Seven Harbours', 'Common Thread', 'Great Circle'],
};
// Owner codes are invented for this harbour.
export const LINES = [
  { code: 'ASK', name: 'Askance Line', color: 0 }, { code: 'QVX', name: 'Quillon Vex', color: 1 },
  { code: 'ZHB', name: 'Zephyr & Holt', color: 2 }, { code: 'XNR', name: 'Xanner Ocean', color: 3 },
  { code: 'WQD', name: 'Wending Quay', color: 4 }, { code: 'JXO', name: 'Juxon Marine', color: 5 },
];
const GOODS = {
  dry: ['Machine parts', 'Solar panels', 'Garments', 'Furniture', 'School books', 'Bicycles', 'Steel fittings', 'Aluminium ingot', 'Tyres', 'Coffee', 'Rice', 'Floor tiles', 'Hospital beds', 'Toys', 'Paper reels', 'Kitchenware', 'Car parts', 'Timber boards', 'Water pumps', 'Copper cable'],
  reefer: ['Fresh fruit', 'Frozen fish', 'Dairy', 'Cut flowers', 'Vegetables', 'Frozen meat', 'Medicines'],
  dg: [['Paint', 3], ['Solvents', 3], ['Lithium batteries', 9], ['Pool chemicals', 5], ['Cleaning acids', 8], ['Aerosols', 2]],
  empty: ['Empty'],
};
// Class pairs that must not sit in neighbouring bays (a simplified version of the real segregation tables).
export const DG_APART = new Set(['3-5', '5-3', '2-5', '5-2', '5-8', '8-5', '2-3', '3-2']);

// One random number per (thing, purpose). Two plans that differ only in a decision meet the same luck.
export function makeLuck(cfg) {
  const base = cfg.seed >>> 0, alt = (cfg.seed + (cfg.future || 0) * 7919) >>> 0;
  const from = cfg.futureFrom ?? Infinity;
  const u = (id, salt, t = -Infinity) => {
    let h = (t >= from ? alt : base) ^ Math.imul(id + 1, 0x9e3779b1) ^ Math.imul(salt + 11, 0x85ebca6b);
    h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
    return ((h >>> 0) + 0.5) / 4294967296;
  };
  const n = (id, salt, t) => Math.sqrt(-2 * Math.log(u(id, salt, t))) * Math.cos(2 * Math.PI * u(id, salt + 5003, t));
  const around = (m, s, id, salt, t) => m * Math.exp(s * n(id, salt, t) - (s * s) / 2);
  return { u, n, around };
}

const PROFILE = [1, 1, 1, 1, 1, 2, 4, 7, 8, 8, 7, 6, 5, 6, 7, 7, 6, 5, 4, 3, 2, 2, 1, 1];
const FLAT = [0.6, 0.6, 0.6, 0.6, 0.7, 0.9, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.9, 0.8, 0.7, 0.6];
const inBan = (h, ban) => ban && (ban[0] < ban[1] ? h >= ban[0] && h < ban[1] : h >= ban[0] || h < ban[1]);
function sampleHour(w, u, ban) {
  let s = 0;
  for (let h = 0; h < 24; h++) if (!inBan(h, ban)) s += w[h];
  let v = u * s;
  for (let h = 0; h < 24; h++) {
    if (inBan(h, ban)) continue;
    if (v < w[h]) return h + v / w[h];
    v -= w[h];
  }
  return 23.99;
}
// The moment a lorry turns up on a given day, under the booking and night-ban rules in force.
export function visitTime(day, u1, u2, cfg) {
  const booked = u2 < cfg.appointments;
  let h;
  if (booked) h = sampleHour(FLAT, u1, cfg.truckBan);
  else {
    h = sampleHour(PROFILE, u1, null);
    if (inBan(h, cfg.truckBan)) {               // turned away: they wait and arrive in a bunch when the ban lifts
      const end = cfg.truckBan[1];
      h = (h > end ? 24 : 0) + end + (u2 - cfg.appointments) * 1.5;
    }
  }
  return (day * 24 + h) * H;
}

export function makeTrade(cfg) {
  const R = rng(cfg.seed * 31 + 5);
  const luck = makeLuck(cfg);
  const start = -24 * H;
  const boxes = [];
  let serial = 100000 + (cfg.seed * 7717) % 500000;

  const newBox = (kind, type) => {
    const id = boxes.length;
    const line = R.int(0, LINES.length - 1);
    const size = type === 'reefer' ? (R() < 0.88 ? 40 : 20) : R() < 0.585 ? 40 : 20;
    let goods = 'Empty', dg = 0, tare = size === 40 ? 3.8 : 2.3;
    if (type === 'dg') { const g = R.pick(GOODS.dg); goods = g[0]; dg = g[1]; } else goods = R.pick(GOODS[type]);
    const load = type === 'empty' ? 0 : R.range(size === 40 ? 6 : 5, size === 40 ? 26 : 24);
    serial += R.int(1, 17);
    const b = {
      id, no: isoNumber(LINES[line].code, serial % 1000000), line, size, type, goods, dg, kind,
      w: +(tare + load).toFixed(1), real: 0, mode: R() < cfg.railShare ? 'rail' : 'road',
      shipIn: -1, shipOut: -1, est: 0, block: -1, bay: -1, row: -1, tier: -1, held: false, plugLost: 0, hero: false,
    };
    // About one box in 150 weighs a good deal more than its papers say.
    b.real = +(R() < 0.0066 && type !== 'empty' ? b.w * R.range(1.12, 1.3) : b.w * R.range(0.99, 1.01)).toFixed(1);
    boxes.push(b);
    return b;
  };
  const cargoType = () => { const u = R(); return u < 0.044 ? 'reefer' : u < 0.068 ? 'dg' : 'dry'; };

  // Ships: a repeating mix, spaced so that the moves add up to the day's trade.
  const perDay = 3500 * cfg.demand;
  const mix = ['L', 'F', 'M', 'F', 'M', 'F', 'M', 'L', 'M', 'F'];
  const ships = [];
  const seen = { F: 0, M: 0, L: 0 };
  let t = start - 20 * H, k = cfg.seed % mix.length;
  const endGen = (cfg.hours + 110) * H;
  while (t < endGen) {
    const cls = mix[k++ % mix.length], c = SHIP_CLASSES[cls];
    let moves = Math.round(R.range(...c.moves));
    const eta = t;
    const id = ships.length;
    const nm = NAMES[cls][(seen[cls]++ + cfg.seed) % NAMES[cls].length];
    ships.push({ ...c, id, name: nm, cls, className: c.name, eta, moves, dis: [], load: [], bayList: null });
    t += (moves / perDay) * DAY;
  }
  for (const s of ships) {
    const j = luck.n(s.id, 1, s.eta) * 1.6 * H;
    s.arr = Math.max(start, s.eta + Math.max(-3 * H, Math.min(6 * H, j)));
    if (cfg.lateShip && cfg.lateShip.id === s.id) s.arr = Math.max(s.arr, cfg.lateShip.at) + cfg.lateShip.by * H;
  }

  // Outbound boxes arrive over the days before their ship.
  const inbound = [];                          // {t, box} by road or rail, before the ship sails
  const prefill = [];
  for (const s of ships) {
    const nDis = Math.round(s.moves * R.range(0.44, 0.56));
    const nLoad = s.moves - nDis;
    if (s.arr > cfg.hours * H + 2 * H) s.ghost = true;
    if (!s.ghost) for (let i = 0; i < nDis; i++) {
      const u = R();
      const type = u < 0.035 ? 'empty' : cargoType();
      let surge = false;
      const b = newBox(R() < 0.2 ? 'tranship' : 'import', type);
      b.shipIn = s.id; b.surge = surge; s.dis.push(b.id);
    }
    for (let i = 0; i < nLoad; i++) {
      const u = R();
      if (u < 0.2) { s.wantTranship = (s.wantTranship || 0) + 1; continue; }
      const empty = u < 0.42;
      const b = newBox('export', empty ? 'empty' : cargoType());
      b.shipOut = s.id; b.est = s.eta;
      const lead = empty ? R.range(0.6, 4.8) : 0.45 + 3 * R() ** 1.3;
      const at = s.eta - lead * DAY;
      const day = Math.floor(at / DAY);
      b.u1 = R(); b.u2 = R();
      if ((day + 1) * DAY <= start) { prefill.push([at, b.id]); s.load.push(b.id); b.pre = true; }
      else if (day * 24 < cfg.hours + 24) { inbound.push({ day, box: b.id }); s.load.push(b.id); }
      else boxes.pop();
    }
  }
  // Transhipment already waiting in the yard for ships due in the first days; later ones are matched as they land.
  for (const s of ships) {
    if (!s.wantTranship || s.ghost) continue;
    const share = Math.max(0, Math.min(1, 1.15 - (s.eta - start) / (3.4 * DAY)));
    const n = Math.round(s.wantTranship * share);
    for (let i = 0; i < n; i++) {
      const b = newBox('tranship', cargoType());
      b.shipOut = s.id; b.est = s.eta; b.pre = true; s.load.push(b.id);
      prefill.push([start - R() * 2.5 * DAY, b.id]);
    }
    s.wantTranship -= n;
  }
  // Imports still in the yard from earlier ships: replay the last nine days of landings and keep what has not left.
  const landed = perDay * 0.5 * 0.8;
  const nPast = Math.round(landed * 9);
  for (let i = 0; i < nPast; i++) {
    const at = start - R() * 9 * DAY;
    const dwell = dwellFor(R(), cfg);
    const day = Math.floor((at + dwell) / DAY);
    const u1 = R(), u2 = R(), type = R() < 0.035 ? 'empty' : cargoType();
    const v = visitTime(day, u1, u2, cfg);
    if (v < start + H) continue;
    const b = newBox('import', type);
    b.pre = true; b.day = day; b.u1 = u1; b.u2 = u2; b.landed = at;
    b.est = at + dwell * Math.exp(0.35 * R.normal());
    prefill.push([at, b.id]);
  }
  // Drawn last, so that a surge never disturbs the luck of anything before it.
  // Extra boxes on every ship arriving after the surge begins.
  if (cfg.surge > 0) for (const s of ships) {
    if (s.ghost || s.arr < (cfg.surgeFrom ?? 12 * H)) continue;
    const extra = Math.round(s.dis.length * cfg.surge);
    for (let i = 0; i < extra; i++) {
      const b = newBox('import', cargoType());
      b.shipIn = s.id; s.dis.push(b.id); s.moves++;
    }
  }
  prefill.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return { ships, boxes, inbound, prefill, luck, start };
}

// Days a box waits for its lorry. Charging sooner pulls the tail in; `freeDays` is the lever.
export function dwellFor(u, cfg) {
  const z = Math.sqrt(2) * erfinv(2 * u - 1);
  let d = 2.35 * Math.exp(0.52 * z);
  const f = cfg.freeDays;
  if (d > f) d = f + (d - f) * 0.45;
  return Math.max(0.35, Math.min(9, d)) * DAY;
}
function erfinv(x) {
  const a = 0.147, l = Math.log(1 - x * x), p = 2 / (Math.PI * a) + l / 2;
  return Math.sign(x) * Math.sqrt(Math.sqrt(p * p - l / a) - p);
}
