// The harbour's geometry, in metres. x runs along the quay, z runs inland, y is up. The quay edge is z = 0.
// Both the engine (travel distances) and the 3D view read this file, so what you see is what is simulated.

export const BOX = { w: 2.44, h: 2.59, l20: 6.06, l40: 12.19 };
export const ROW_PITCH = 2.9;
export const ROWS = 6;
export const BLOCK_ROWS_Z = 38;       // distance between neighbouring rows of blocks
export const QUAY_ROAD = 54;          // centre of the road behind the cranes
export const CRANE_LANE = 17;         // where trucks stop under the crane
export const YARD_Z0 = 82;
export const BAY40 = 12.8, BAY20 = 6.6;
export const N40 = 17, N20 = 12;      // bays in one block
export const BLOCK_LEN = N40 * BAY40 + N20 * BAY20;
export const AISLE = 26;

export const DEFAULTS = {
  seed: 7, hours: 72,
  berths: 4,            // each berth is 325 m of quay
  cranes: 10,           // ship-to-shore cranes
  blockCols: 4, blockRows: 4,
  yardCranes: 2,        // per block
  trucks: 48,           // terminal tractors
  gateIn: 6, gateOut: 5,
  trainsPerDay: 3, trainBoxes: 44, railShare: 0.09,
  tugs: 4, pilots: 3,
  demand: 1,            // 1 = today's trade
  // how the terminal is run
  pooled: false,        // tractors shared between cranes
  yardPolicy: 'nearest',// 'nearest' | 'smart'
  quayFirst: false,     // yard cranes serve the ship before the gate
  lookahead: 4,         // tractors called ahead per crane
  maxCranesPerShip: 4,
  berthPolicy: 'fcfs',  // 'fcfs' | 'fit'
  appointments: 0,      // 0..1 share of road trucks moved out of the peaks
  // rules
  inspect: 0.04,        // share of imports that go through the scanner
  scanners: 1,
  truckBan: null,       // [fromHour, toHour] pairs
  freeDays: 4,          // free storage before charges begin
  shorePower: 0.25,     // share of berth time on shore power
  electricYard: 0.2,    // share of yard equipment that is electric
  // events
  storm: null,          // {from, to, peak}: hours, hours, metres per second
  craneDown: null,      // {crane, from, to}
  surge: 0,             // extra share of import boxes on ships from hour 12
  gateDown: null,       // {from, to}
};

export function buildLayout(c) {
  const quayLen = c.berths * 325;
  const cols = c.blockCols + Math.max(0, c.berths - 4);
  const colPitch = BLOCK_LEN + AISLE;
  const x0 = (quayLen - (cols * colPitch - AISLE)) / 2;
  const blocks = [];
  const big = cols * c.blockRows >= 20;      // a larger yard needs a second cold block, and so on
  for (let r = 0; r < c.blockRows; r++) {
    for (let k = 0; k < cols; k++) {
      let type = 'dry', max = 5;
      if (r === c.blockRows - 1 && k === 0) { type = 'dg'; max = 3; }
      else if (r === c.blockRows - 1 && k === cols - 1) { type = 'empty'; max = 6; }
      else if (r === 1 && k === 1) { type = 'reefer'; max = 4; }
      else if (big && r === c.blockRows - 1 && k === 1) { type = 'dg'; max = 3; }
      else if (big && r === c.blockRows - 2 && k === cols - 1) { type = 'empty'; max = 6; }
      else if (big && r === 1 && k === 3) { type = 'reefer'; max = 4; }
      const bays = [];
      let x = x0 + k * colPitch;
      const [n40, n20] = type === 'reefer' ? [21, 4] : [N40, N20];
      for (let i = 0; i < n40; i++) { bays.push({ x: x + BAY40 / 2, len: 40 }); x += BAY40; }
      for (let i = 0; i < n20; i++) { bays.push({ x: x + BAY20 / 2, len: 20 }); x += BAY20; }
      const z = YARD_Z0 + r * BLOCK_ROWS_Z;
      blocks.push({
        i: blocks.length, col: k, row: r, type, max,
        name: String.fromCharCode(65 + r) + (k + 1),
        x0: x0 + k * colPitch, x1: x0 + k * colPitch + BLOCK_LEN,
        z0: z, laneZ: z - 3.6, bays,
      });
    }
  }
  const yardZ1 = YARD_Z0 + c.blockRows * BLOCK_ROWS_Z;
  const railZ = yardZ1 + 22;
  const gateZ = railZ + 58;
  const aisles = [];
  for (let k = 0; k <= cols; k++) aisles.push(x0 - AISLE / 2 + k * colPitch);
  return {
    quayLen, cols, blocks, x0, colPitch, aisles, yardZ1, railZ, gateZ,
    backRoad: yardZ1 + 2,
    gateInX: x0 + (cols - 1) * colPitch - 30, gateOutX: x0 + (cols - 1) * colPitch + 60,
    scanX: x0 + (cols - 1) * colPitch + 132, scanZ: gateZ - 24,
    railX0: x0 + 20, railLen: Math.min(640, cols * colPitch - 80),
    parkZ: yardZ1 + 40,
  };
}

export const rowZ = (block, r) => block.z0 + ROW_PITCH * (r + 0.5);
export const tierY = (k) => BOX.h * k;

// Routes are drawn on the terminal's own roads: quay road, cross aisles, block lanes, back road.
function pushPt(p, x, z) {
  const n = p.length;
  if (n >= 2 && Math.abs(p[n - 2] - x) < 0.5 && Math.abs(p[n - 1] - z) < 0.5) return;
  p.push(x, z);
}
const nearestAisle = (L, xa, xb) => {
  let best = L.aisles[0], d = Infinity;
  for (const a of L.aisles) {
    const v = Math.abs(a - xa) + Math.abs(a - xb);
    if (v < d) { d = v; best = a; }
  }
  return best;
};

export function routeCraneToBlock(L, cx, b, bx) {
  const a = nearestAisle(L, cx, bx < (b.x0 + b.x1) / 2 ? b.x0 - AISLE / 2 : b.x1 + AISLE / 2);
  const p = [cx, CRANE_LANE];
  pushPt(p, cx + 16, CRANE_LANE + 12); pushPt(p, cx + 24, QUAY_ROAD);
  const side = Math.abs(b.x0 - AISLE / 2 - a) < Math.abs(b.x1 + AISLE / 2 - a) ? b.x0 - AISLE / 2 : b.x1 + AISLE / 2;
  pushPt(p, side, QUAY_ROAD); pushPt(p, side, b.laneZ); pushPt(p, bx, b.laneZ);
  return p;
}
export function routeBlockToCrane(L, b, bx, cx) {
  const p = [bx, b.laneZ];
  const l = b.x0 - AISLE / 2, r = b.x1 + AISLE / 2;
  const side = Math.abs(bx - l) + Math.abs(cx - l) < Math.abs(bx - r) + Math.abs(cx - r) ? l : r;
  pushPt(p, side, b.laneZ); pushPt(p, side, QUAY_ROAD + 7); pushPt(p, cx - 24, QUAY_ROAD + 7);
  pushPt(p, cx - 16, CRANE_LANE + 12); pushPt(p, cx, CRANE_LANE);
  return p;
}
export function routeBlockToBlock(L, a, ax, b, bx) {
  const p = [ax, a.laneZ];
  if (a === b) { pushPt(p, bx, b.laneZ); return p; }
  if (a.row === b.row && a.col === b.col) { pushPt(p, bx, b.laneZ); return p; }
  const l = a.x0 - AISLE / 2, r = a.x1 + AISLE / 2;
  const side = Math.abs(ax - l) + Math.abs(bx - l) < Math.abs(ax - r) + Math.abs(bx - r) ? l : r;
  pushPt(p, side, a.laneZ); pushPt(p, side, b.laneZ); pushPt(p, bx, b.laneZ);
  return p;
}
export function routeToPoint(L, a, ax, x, z) { // block lane to a point behind the yard
  const p = [ax, a.laneZ];
  const l = a.x0 - AISLE / 2, r = a.x1 + AISLE / 2;
  const side = Math.abs(ax - l) + Math.abs(x - l) < Math.abs(ax - r) + Math.abs(x - r) ? l : r;
  pushPt(p, side, a.laneZ); pushPt(p, side, L.backRoad); pushPt(p, x, L.backRoad); pushPt(p, x, z);
  return p;
}
export function reverse(p) {
  const o = [];
  for (let i = p.length - 2; i >= 0; i -= 2) o.push(p[i], p[i + 1]);
  return o;
}
export function length(p) {
  let d = 0;
  for (let i = 2; i < p.length; i += 2) d += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]);
  return d;
}
