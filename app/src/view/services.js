// What lies under the ground: power, water, drains and data. Shown only in the chart view, drawn over everything.
import * as THREE from 'three';
import { AISLE, QUAY_ROAD } from '../engine/layout.js';
export const SERVICES = { power: ['Electricity', '#c98a00', '11,000-volt ring, eight substations, a separate feed for the cold block'], water: ['Fresh water', '#2C6487', 'One main from the town, hydrants every 90 metres, a meter at each berth'], drain: ['Rain and drains', '#1F6A5C', 'Yard drains to two oil separators, then to one licensed outfall'], data: ['Data and sensors', '#A12A68', 'Fibre to every mast; 214 sensors, 9 of them due for a check'] };
export function buildServices(L, only) {
  const g = new THREE.Group(), flow = [], z1 = L.yardZ1 + 8;
  const dash = (v) => { const d = new Uint8Array(64 * 4); for (let i = 0; i < 64; i++) d.set(i < 40 ? [255, 255, 255, 255] : [255, 255, 255, 90], i * 4); const t = new THREE.DataTexture(d, 64, 1); t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true; t.userData = { v }; flow.push(t); return t; };
  const add = (kind, w, y, v, lines) => { if (only && !only.includes(kind)) return; const tex = dash(v), pos = [], uv = [], idx = [];
    for (const [a, b, c, d] of lines) { const n = Math.hypot(c - a, d - b), dx = ((d - b) / n) * w, dz = (-(c - a) / n) * w, k = pos.length / 3; pos.push(a - dx, y, b - dz, a + dx, y, b + dz, c - dx, y, d - dz, c + dx, y, d + dz); uv.push(0, 0, 0, 1, n / 34, 0, n / 34, 1); idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: SERVICES[kind][1], map: tex, transparent: true, depthTest: false, side: THREE.DoubleSide, toneMapped: false, fog: false })); m.renderOrder = 20; m.frustumCulled = false; g.add(m); };
  const A = L.aisles, x0 = A[0], x1 = A.at(-1), Q = L.quayLen;
  add('power', 1.5, 1, 0.0006, [[x0 + 5, 30, x1, 30], [x1, 30, x1, z1], [x1, z1, x0 + 5, z1], [x0 + 5, z1, x0 + 5, 30], ...A.slice(1, -1).map((a) => [a + 5, 30, a + 5, z1]), [L.gateInX, z1, L.gateInX, L.gateZ + 160]]);
  add('water', 1.2, 1, 0.0004, [[L.gateOutX + 24, L.gateZ + 160, L.gateOutX + 24, z1 + 6], [x0 - 4, z1 + 6, x1 + 6, z1 + 6], ...A.map((a) => [a - 4, z1 + 6, a - 4, 6]), [10, 6, Q - 10, 6]]);
  add('drain', 1.2, 1, 0.0003, [...L.blocks.filter((b) => b.col === 0).flatMap((b) => [[x1 - 6, b.laneZ, x0 - 9, b.laneZ]]), [x0 - 9, z1 - 12, x0 - 9, QUAY_ROAD], [x0 - 9, QUAY_ROAD, x0 - 9, -30]]);
  add('data', 0.7, 1, 0.0012, [...A.map((a) => [a, QUAY_ROAD + 12, a, z1 + 14]), [x0, z1 + 14, x1, z1 + 14], [x0, QUAY_ROAD + 12, x1, QUAY_ROAD + 12]]);
  g.userData.flow = flow; return g;
}
