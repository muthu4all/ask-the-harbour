// Turns a run into the numbers people argue about. Every figure can be traced to a formula here.
import { quantile, mean } from './util.js';
import { H } from './world.js';

// Invented prices, used only to weigh one kind of trouble against another. They are shown and can be changed in the app.
export const PRICES = { truckHour: 48, rehandle: 32, nightTruck: 9, plugHour: 60, missedRail: 210, rolled: 180, waitFactor: 0.7 };

export function measure(run, from = 0, to = run.END) {
  const { series: S, T0 } = run;
  const a = Math.max(0, Math.round((from - T0) / H)), b = Math.min(S.stock.length, Math.round((to - T0) / H));
  const hrs = Math.max(1, b - a);
  const sum = (k) => { let v = 0; for (let i = a; i < b; i++) v += S[k][i]; return v; };
  const trucks = run.truckLog.filter((r) => r[0] >= from && r[0] < to);
  const times = trucks.map((r) => r[1]).sort((x, y) => x - y);
  const gate = trucks.map((r) => r[2]).sort((x, y) => x - y);
  const over = (s, k0, k1) => { // hours of [k0, k1] that fall in the window
    const p = Math.max(from, s[k0] ?? Infinity), q = Math.min(to, s[k1] ?? to);
    return Math.max(0, q - p) / H;
  };
  let wait = 0, berth = 0, shipCost = 0, shipHours = 0;
  const stays = [], tardy = [];
  for (const s of run.ships) {
    const w = over(s, 'arr', 'in'), g = s.in === undefined ? 0 : over(s, 'in', 'gone');
    wait += w; berth += g; shipHours += w + g; shipCost += (w * PRICES.waitFactor + g) * s.rate;
    if (s.gone >= from && s.gone < to) stays.push((s.gone - s.arr) / H);
    // Work not finished by the end of the window still counts, at the pace of three cranes.
    if (s.arr < to && !(s.done < to)) tardy.push(s.left / 75);
  }
  const unfinished = tardy.reduce((p, v) => p + v, 0);
  shipCost += unfinished * 1100;
  const qMoves = sum('qMoves'), qHours = sum('qHours');
  const outs = sum('outs'), reh = sum('rehandles');
  const e = run.cfg.electricYard;
  const km = sum('tractorKm'), yc = sum('ycMoves');
  const dieselL = (km * 1.15 + yc * 1.5) * (1 - e);
  const kwh = qMoves * 6.5 + (km * 1.6 + yc * 5) * e + sum('reefers') * 3.2 + sum('shoreKwh');
  let peak = 0;
  for (let i = a; i < b; i++) peak = Math.max(peak, S.qMoves[i] * 6.5 + (S.tractorKm[i] * 1.6 + S.ycMoves[i] * 5) * e + S.reefers[i] * 3.2 + S.shoreKwh[i]);
  const grid = run.cfg.gridCO2 ?? 0.45;
  const co2Ship = sum('auxKwh') * 0.69 / 1000, co2Yard = dieselL * 2.68 / 1000, co2Grid = (kwh * grid) / 1000, co2Truck = sum('truckKm') * 1.05 / 1000;
  const truckHours = times.reduce((p, v) => p + v, 0) / 60;
  const stuck = sum('gateQueue');
  const cost = {
    ships: shipCost,
    hauliers: truckHours * PRICES.truckHour,
    terminal: reh * PRICES.rehandle + sum('missedRail') * PRICES.missedRail + km * 2.1,
    cargo: sum('plugLost') * PRICES.plugHour + sum('rolled') * PRICES.rolled,
    neighbours: sum('nightTrucks') * PRICES.nightTruck,
  };
  cost.total = cost.ships + cost.hauliers + cost.terminal + cost.cargo + cost.neighbours;
  return {
    hrs, arrivals: run.ships.filter((s) => s.arr >= from - 12 * H && s.arr < to).length, qMoves, craneRate: qHours ? qMoves / qHours : 0,
    shipHours, wait, berth, stay: mean(stays), shipsSailed: stays.length, unfinished,
    truckMedian: quantile(times, 0.5), truckP90: quantile(times, 0.9), gateP90: quantile(gate, 0.9), trucks: trucks.length, stuck,
    rehandles: reh, outs, rehandlesPerBox: outs ? reh / outs : 0,
    fill: mean(Array.from(S.stock.slice(a, b))) / run.totalCap, fillMax: Math.max(...S.stock.slice(a, b)) / run.totalCap,
    plugLost: sum('plugLost'), missedRail: sum('missedRail'), rolled: sum('rolled'), nightTrucks: sum('nightTrucks'), inspected: sum('inspected'),
    dieselL, kwh, gridPeak: peak, co2Ship, co2Yard, co2Grid, co2Truck, co2: co2Ship + co2Yard + co2Grid + co2Truck,
    berthAir: sum('auxKwh') * 0.0105,     // kg of nitrogen oxides from ships' generators at the quay
    cost,
  };
}
