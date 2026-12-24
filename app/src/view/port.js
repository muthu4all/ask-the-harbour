// The parts of the harbour that do not move: quay, yard surface, paint, buildings, lamps, town and hills.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Kit, paint } from './build.js';
import { lampLit, uniforms } from './env.js';
import { ROW_PITCH, ROWS, AISLE, QUAY_ROAD } from '../engine/layout.js';
import { rng } from '../engine/util.js';

const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0.02, ...o });

function noiseTex(size, draw, repeat, srgb = true) {
  const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
const asphalt = () => noiseTex(1024, (x, n) => {
  const R = rng(5); x.fillStyle = '#5d6163'; x.fillRect(0, 0, n, n);
  for (let i = 0; i < 26000; i++) { const v = R(); x.fillStyle = `rgba(${v > 0.5 ? '235,235,225' : '18,20,22'},${0.04 + R() * 0.09})`; x.fillRect(R() * n, R() * n, 1 + R() * 2, 1 + R() * 2); }
  for (let i = 0; i < 60; i++) { const a = R() * n, b = R() * n, r = 30 + R() * 150, g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, `rgba(${R() > 0.4 ? '20,22,24' : '200,196,180'},${0.05 + R() * 0.07})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(a - r, b - r, 2 * r, 2 * r); }
  x.strokeStyle = 'rgba(20,22,24,.35)'; x.lineWidth = 2; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(0, (i * n) / 4); x.lineTo(n, (i * n) / 4); x.moveTo((i * n) / 4, 0); x.lineTo((i * n) / 4, n); x.stroke(); }
}, 1);

const flat = (w, d, x, y, z, color, ry = 0) => { const g = new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2); if (ry) g.rotateY(ry); return paint(g.translate(x, y, z), color); };
const letterTex = (names) => {                             // block names, painted large on the ground
  const c = document.createElement('canvas'); c.width = 1024; c.height = 128 * Math.ceil(names.length / 8); const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.font = '600 118px "Barlow Condensed", "Arial Narrow", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  names.forEach((s, i) => x.fillText(s, (i % 8) * 128 + 64, Math.floor(i / 8) * 128 + 70));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};

export function lampMasts(L) {
  const m = [];
  for (const a of L.aisles) for (let z = 74; z < L.yardZ1 + 10; z += 76) m.push([a + 7, z]);
  for (let x = 60; x < L.quayLen; x += 130) m.push([x, 66]);
  for (let x = L.railX0; x < L.railX0 + L.railLen; x += 110) m.push([x, L.railZ + 12]);
  for (let i = -1; i < 4; i++) m.push([L.gateInX + i * 45, L.gateZ - 40]);
  return m;
}
function lampMap(L, masts) {
  const x0 = -80, z0 = -90, w = L.quayLen + 160, h = L.gateZ + 190, c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const x = c.getContext('2d'); x.fillStyle = '#04060a'; x.fillRect(0, 0, 1024, 512); x.globalCompositeOperation = 'lighter';
  const pool = (X, Z, r, s) => { const a = ((X - x0) / w) * 1024, b = ((Z - z0) / h) * 512, rx = (r / w) * 1024, rz = (r / h) * 512; x.save(); x.translate(a, b); x.scale(rx, rz); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(255,255,255,${s})`); g.addColorStop(0.35, `rgba(255,255,255,${s * 0.45})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); };
  for (const [X, Z] of masts) pool(X, Z, 62, 0.62);
  for (let X = 20; X < L.quayLen; X += 65) { pool(X, 14, 46, 0.42); pool(X, -28, 44, 0.20); }
  pool(L.gateInX + 20, L.gateZ, 70, 0.6);
  const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  uniforms.uLamp.value = t; uniforms.uLampBox.value.set(x0, z0, w, h); uniforms.uQuay.value.set(0, L.quayLen);
}

export function buildPort(L, cfg) {
  const G = new THREE.Group(); G.name = 'port';
  const masts = lampMasts(L); lampMap(L, masts);
  const landMat = lampLit(std({ map: asphalt(), roughness: 0.93 }), { key: 'g' });
  const W = L.quayLen, zEnd = L.gateZ + 60, X0 = Math.min(-60, L.x0 - 80), X1 = Math.max(W + 60, L.blocks[L.cols - 1].x1 + 90);
  const uvm = (g, s) => { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / s, p.getZ(i) / s); return g; };
  const slab = new THREE.Mesh(uvm(new THREE.PlaneGeometry(X1 - X0, zEnd).rotateX(-Math.PI / 2).translate((X0 + X1) / 2, 0, zEnd / 2), 46), landMat); slab.receiveShadow = true; G.add(slab);

  // quay wall, fenders, bollards
  const q = new Kit(), mid = (X0 + X1) / 2;
  q.box(X1 - X0, 9, 3, mid, -4.51, 1.5, '#8d8f8a').box(X1 - X0, 0.35, 1.3, mid, 0.18, 0.65, '#d8b24a');
  for (let x = 12; x < W; x += 15) { q.box(2.2, 3.4, 1.0, x, -1.9, -0.5, '#16191b'); if (Math.round(x / 15) % 2) q.cyl(0.32, 0.42, 0.7, x + 6, 0.6, 1.0, '#20262a'); }
  for (let x = 6; x < W; x += 24) q.box(1.0, 1.1, 0.5, x, 0.6, 7.2, '#6f7b80');
  const add = (geo, mat, cast = true, recv = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; G.add(m); return m; };
  const vc = lampLit(std({ vertexColors: true, roughness: 0.7 }), { key: 'vc' });
  add(q.done(), vc);

  // paint on the ground, all in one draw
  const P = [], white = '#d9d8cf', yel = '#d1a63e', dark = '#3c4042', y = 0.03;
  for (const z of [3.5, 33.5]) { P.push(flat(W, 0.9, W / 2, y, z, dark)); P.push(flat(W, 0.16, W / 2, y + 0.02, z, '#aab0b2')); }
  for (const z of [12, 22, 28]) for (let x = 4; x < W; x += 9) P.push(flat(4, 0.18, x, y, z, white));
  for (const z of [QUAY_ROAD - 4, QUAY_ROAD + 11]) P.push(flat(W + 60, 0.2, W / 2, y, z, white));
  for (let x = -20; x < W + 20; x += 12) P.push(flat(5, 0.18, x, y, QUAY_ROAD + 3.5, yel));
  for (const a of L.aisles) for (const [dx, c] of [[-8, white], [8, white]]) P.push(flat(0.2, L.yardZ1 - 60, a + dx, y, (L.yardZ1 + 66) / 2, c));
  for (const a of L.aisles) for (let z = 66; z < L.yardZ1; z += 12) P.push(flat(0.18, 5, a, y, z, yel));
  P.push(flat(X1 - X0 - 60, 0.2, mid, y, L.backRoad - 7, white), flat(X1 - X0 - 60, 0.2, mid, y, L.backRoad + 8, white));
  const tyre = '#45494a';
  for (const z of [CR(0), CR(1), QUAY_ROAD, QUAY_ROAD + 7, L.backRoad]) for (const d of [-1, 1]) P.push(flat(W + 20, 0.55, W / 2, 0.012, z + d, tyre));
  function CR(i) { return i ? 17.2 : 16.8; }
  for (const b of L.blocks) {
    const len = b.x1 - b.x0, tint = { dry: '#585c5d', reefer: '#5c6f78', dg: '#77604f', empty: '#5e6163' }[b.type];
    P.push(flat(len + 3, ROWS * ROW_PITCH + 1, (b.x0 + b.x1) / 2, 0.016, b.z0 + (ROWS * ROW_PITCH) / 2, tint));
    P.push(flat(len, 0.14, (b.x0 + b.x1) / 2, y, b.laneZ - 2.1, white), flat(len, 0.14, (b.x0 + b.x1) / 2, y, b.laneZ + 1.9, yel));
    for (const d of [-1, 1]) P.push(flat(len, 0.5, (b.x0 + b.x1) / 2, 0.02, b.laneZ + d, tyre));
    for (const z of [b.z0 - 6.2, b.z0 + 19.2]) P.push(flat(len + 14, 1.5, (b.x0 + b.x1) / 2, 0.022, z, '#8b8d88'));
    for (let r = 0; r <= ROWS; r++) P.push(flat(len, 0.1, (b.x0 + b.x1) / 2, y, b.z0 + r * ROW_PITCH - 0.05, '#b9b8ad'));
    for (const bay of b.bays) P.push(flat(0.1, ROWS * ROW_PITCH, bay.x - (bay.len === 40 ? 6.4 : 3.3), y, b.z0 + (ROWS * ROW_PITCH) / 2, '#b9b8ad'));
  }
  // holding park, gate lanes, scanner lane
  for (let i = 0; i < 26; i++) P.push(flat(0.16, 17, L.gateInX - 190 + i * 5, y, L.gateZ - 30, white, 0.35));
  for (let i = 0; i <= cfg.gateIn; i++) P.push(flat(0.2, 70, L.gateInX - 16 + i * 5, y, L.gateZ + 14, white));
  for (let i = 0; i <= cfg.gateOut; i++) P.push(flat(0.2, 50, L.gateOutX - 14 + i * 5, y, L.gateZ + 4, white));
  const paintMat = lampLit(std({ vertexColors: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), { key: 'p' });
  add(mergeGeometries(P), paintMat, false);

  // block names
  const names = L.blocks.map((b) => b.name), lt = letterTex(names), rows = Math.ceil(names.length / 8), LG = [];
  L.blocks.forEach((b, i) => { for (const x of [b.x0 - 6.5, b.x1 + 6.5]) { const g = new THREE.PlaneGeometry(10, 10).rotateX(-Math.PI / 2).rotateY(Math.PI).translate(x, 0.05, b.z0 + 8), u = g.attributes.uv; for (let k = 0; k < 4; k++) u.setXY(k, ((i % 8) + u.getX(k)) / 8, 1 - (Math.floor(i / 8) + 1 - u.getY(k)) / rows); LG.push(g); } });
  add(mergeGeometries(LG), lampLit(std({ map: lt, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }), { key: 'l' }), false);

  // lamp masts and their glow
  const lm = new Kit(); lm.cyl(0.22, 0.5, 34, 0, 17, 0, '#9aa1a4', 'y', 8).box(5.6, 0.3, 0.5, 0, 34, 0, '#8a9094'); for (let i = -2; i <= 2; i++) lm.box(0.8, 0.35, 0.6, i * 1.2, 33.7, 0.3, '#f4efe0');
  const mi = new THREE.InstancedMesh(lm.done(), vc, masts.length), M = new THREE.Matrix4(); masts.forEach(([x, z], i) => mi.setMatrixAt(i, M.makeTranslation(x, 0, z))); mi.castShadow = true; G.add(mi);
  const glow = []; for (const [x, z] of masts) glow.push(x, 33.7, z);
  G.userData.masts = masts;

  // rail
  const r = new Kit(), rx = L.railX0 + L.railLen / 2;
  for (const dz of [0, 5.2]) { r.box(L.railLen + 700, 0.12, 3.0, rx - 260, 0.05, L.railZ + dz, '#77736a'); for (const s of [-0.75, 0.75]) r.box(L.railLen + 700, 0.16, 0.09, rx - 260, 0.2, L.railZ + dz + s, '#7c6a5a'); }
  for (let x = L.railX0 - 600; x < L.railX0 + L.railLen + 80; x += 1.6) r.box(0.24, 0.08, 2.5, x, 0.12, L.railZ, '#5c5650');
  add(r.done(), vc, false);

  // buildings: control tower, offices, workshop, warehouse, gate canopies, scanner, substation, tanks
  const b = new Kit(), wall = '#dcd8cc', glass = '#22333c', roof = '#6d7578', cx = L.gateOutX + 88;
  const windows = (x, y0, z, w, h, d, floors) => { for (let f = 0; f < floors; f++) b.box(w + 0.2, h / floors * 0.42, d + 0.2, x, y0 + (f + 0.55) * (h / floors), z, glass); };
  b.box(12, 34, 12, cx - 300, 17, L.railZ + 44, wall).box(19, 7, 19, cx - 300, 38, L.railZ + 44, glass).box(20.5, 1, 20.5, cx - 300, 42, L.railZ + 44, roof).box(20, 1, 20, cx - 300, 34, L.railZ + 44, wall).cyl(0.15, 0.3, 14, cx - 300, 49, L.railZ + 44, '#c6cacb');
  b.box(62, 15, 18, cx - 360, 7.5, L.railZ + 44, wall); windows(cx - 360, 0, L.railZ + 44, 62, 15, 18, 4); b.box(63, 0.7, 19, cx - 360, 15.3, L.railZ + 44, roof);
  for (let i = 0; i < 9; i++) b.box(5.4, 0.12, 13, cx - 386 + i * 6.4, 16.1, L.railZ + 44, '#1d3550', 0, 0.16);
  b.box(74, 13, 34, cx - 500, 6.5, L.railZ + 46, '#b9c0bf').box(76, 1.0, 36, cx - 500, 13.3, L.railZ + 46, roof); for (let i = 0; i < 6; i++) b.box(8, 8.5, 0.4, cx - 530 + i * 12, 4.3, L.railZ + 28.9, '#5e6b70');
  for (let i = 0; i < 10; i++) b.box(3.2, 0.14, 26, cx - 531 + i * 6.8, 14.2, L.railZ + 46, '#1d3550');
  for (const [gx, n, lab] of [[L.gateInX - 1, cfg.gateIn, 1], [L.gateOutX - 1, cfg.gateOut, 0]]) {
    const w = n * 5 + 6; b.box(w, 1.1, 13, gx, 7.4, L.gateZ, '#e8e4d8').box(w + 0.3, 0.5, 13.3, gx, 6.6, L.gateZ, lab ? '#1f6a5c' : '#2c6487');
    for (let i = 0; i <= n; i++) { b.box(0.5, 6.4, 0.5, gx - w / 2 + 3 + i * 5, 3.4, L.gateZ - 5, '#8a9094').box(0.5, 6.4, 0.5, gx - w / 2 + 3 + i * 5, 3.4, L.gateZ + 5, '#8a9094').box(1.1, 2.4, 2.6, gx - w / 2 + 3 + i * 5, 1.4, L.gateZ, wall); }
  }
  b.box(9, 6.6, 26, L.scanX, 3.3, L.scanZ + 2, '#c9ccca').box(5, 5.0, 26.4, L.scanX, 2.5, L.scanZ + 2, '#1a2126').box(9.4, 0.5, 26.4, L.scanX, 6.9, L.scanZ + 2, '#a12a68');
  b.box(26, 6, 14, cx - 190, 3, L.railZ + 46, '#c4c2b6'); for (let i = 0; i < 4; i++) { b.box(4, 3.6, 5, cx - 199 + i * 6, 1.8, L.railZ + 31, '#78868b'); for (const d of [-1, 0, 1]) b.cyl(0.18, 0.25, 1.6, cx - 199 + i * 6 + d, 4.4, L.railZ + 31, '#7a4332', 'y', 6); }
  for (let i = 0; i < 3; i++) b.cyl(7, 7, 11, cx - 125 + i * 17, 5.5, L.railZ + 46, '#d7d8d2', 'y', 28);
  // fence
  for (let x = X0 + 6; x < X1 - 6; x += 12) if (Math.abs(x - L.gateInX) > 22 && Math.abs(x - L.gateOutX) > 20) b.box(12, 0.07, 0.05, x, 2.6, L.gateZ + 24, '#9aa3a2').box(12, 0.05, 0.04, x, 1.8, L.gateZ + 24, '#9aa3a2').box(12, 0.05, 0.04, x, 1.0, L.gateZ + 24, '#9aa3a2').box(12, 0.05, 0.04, x, 0.3, L.gateZ + 24, '#9aa3a2').box(0.12, 2.8, 0.12, x, 1.4, L.gateZ + 24, '#5d6668');
  // staff cars
  const Rr = rng(8); for (let i = 0; i < 46; i++) { const px = cx - 420 + (i % 23) * 3.1, pz = L.railZ + 62 + Math.floor(i / 23) * 6.4; if (Rr() < 0.8) { const c = Rr.pick(['#b8bcbd', '#3e4950', '#8c3a2c', '#e6e4dc', '#28424f', '#5b6468']); b.box(1.8, 0.75, 4.3, px, 0.7, pz, c).box(1.6, 0.6, 2.2, px, 1.35, pz + 0.2, '#1c2930'); } }
  add(b.done(), vc);

  // land beyond the fence
  const land = new THREE.PlaneGeometry(14000, 6400, 150, 74).rotateX(-Math.PI / 2).translate(mid, 0, zEnd + 3199); const lp = land.attributes.position, lc = new Float32Array(lp.count * 3), R = rng(3), col = new THREE.Color();
  const hill = (x, z) => { const d = Math.max(0, z - zEnd - 1250) / 2600, s = Math.sin(x * 0.0011 + 1) * 0.5 + Math.sin(x * 0.0027 + z * 0.0013) * 0.3 + Math.sin(x * 0.0061 - z * 0.0021 + 2) * 0.14; return Math.max(0, Math.min(1.3, d)) ** 1.35 * (330 + 260 * s); };
  G.userData.hill = hill;
  for (let i = 0; i < lp.count; i++) { const x = lp.getX(i), z = lp.getZ(i), h = z < zEnd + 40 ? -0.25 : hill(x, z) + (z > zEnd + 200 ? (R() - 0.5) * 3 : 0); lp.setY(i, h - 0.2); const f = Math.sin(x * 0.012) * Math.sin(z * 0.017) + (R() - 0.5) * 0.7; col.set(h > 150 ? '#5c6a50' : f > 0.35 ? '#8c8a5d' : f > -0.2 ? '#6b7650' : '#59694a'); lc.set([col.r, col.g, col.b], i * 3); }
  land.setAttribute('color', new THREE.BufferAttribute(lc, 3)); land.computeVertexNormals();
  add(land, lampLit(std({ vertexColors: true, roughness: 1 }), { key: 'e' }), false);
  // shores left and right of the quay, with rock armour
  const sh = new Kit(); for (const [a, bb] of [[X0 - 3000, X0], [X1, X1 + 3000]]) sh.box(bb - a, 8, 700, (a + bb) / 2, -4.25, 350 + 60, '#7d8061');
  for (let i = 0; i < 520; i++) { const left = i % 2, x = left ? X0 - R() * 900 : X1 + R() * 900, s = 1.6 + R() * 2.6; sh.box(s * 1.5, s, s * 1.2, x, -2.2 + R() * 2.4, 58 - R() * 9, R.pick(['#83857f', '#6f726e', '#97978c']), R() * 3, R(), R()); }
  add(sh.done(), lampLit(std({ vertexColors: true, roughness: 1 }), { key: 'e' }), false);
  // breakwater and light
  const bw = new Kit(); for (let i = 0; i < 620; i++) { const u = R(), x = W + 330 - u * 60, z = 40 - u * 900, s = 2.4 + R() * 4; bw.box(s * 1.4, s, s * 1.2, x + (R() - 0.5) * 26, -2.6 + R() * 4.4, z, R.pick(['#83857f', '#6f726e', '#97978c']), R() * 3, R(), R()); }
  bw.cyl(2.3, 3.3, 21, W + 270, 12, -858, '#e8e4d8', 'y', 20).cyl(2.55, 2.75, 4, W + 270, 12, -858, '#b23f26', 'y', 20).cyl(1.9, 1.9, 3.2, W + 270, 24, -858, '#22333c', 'y', 14).cyl(0.2, 2.3, 1.8, W + 270, 26.5, -858, '#b23f26', 'y', 14);
  add(bw.done(), lampLit(std({ vertexColors: true, roughness: 1 }), { key: 'e' }), false);

  // road to the town, the town itself, trees, wind turbines
  const tx = L.gateInX + 40, tz = zEnd + 900, rd = [];
  rd.push(flat(26, 1500, tx - 15, 0.12, zEnd + 700, '#5b5f60'), flat(X1 - X0 + 2600, 18, mid, 0.13, zEnd + 60, '#5b5f60')); for (let z = zEnd + 70; z < zEnd + 1400; z += 14) rd.push(flat(0.35, 6, tx - 15, 0.2, z, white));
  add(mergeGeometries(rd), lampLit(std({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }), { key: 'e' }), false);
  const house = new Kit(); house.box(1, 1, 1, 0, 0.5, 0, '#ffffff'); const hg = house.done(), rg = new THREE.CylinderGeometry(0.001, 0.76, 0.5, 4, 1).rotateY(Math.PI / 4).translate(0, 1.24, 0); paint(rg, '#ffffff');
  const nH = 760, hm = lampLit(std({ vertexColors: true, roughness: 0.95 }), { key: 'e' }), HI = new THREE.InstancedMesh(hg, hm, nH), RI = new THREE.InstancedMesh(rg, hm, nH), litP = [], q4 = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < nH; i++) {
    const a = (R() + R() - 1) * 1500, x = tx + a + (Math.abs(a) < 26 ? 60 : 0), z = tz + (R() + R() - 1) * 720 + 60, tall = Math.hypot(x - tx, z - tz) < 420 && R() < 0.45, w = 9 + R() * 9, d = 8 + R() * 8, h = tall ? 12 + R() * 26 : 5 + R() * 5, base = Math.max(0, hill(x, z)) - 0.4;
    q4.setFromAxisAngle(up, Math.round(R() * 3) * 0.12 + (R() < 0.5 ? 0 : Math.PI / 2)); M.compose(new THREE.Vector3(x, base, z), q4, new THREE.Vector3(w, h, d)); HI.setMatrixAt(i, M); HI.setColorAt(i, col.set(R.pick(['#d8d0bf', '#c7bba6', '#b9b3a6', '#cdbf9f', '#a99f90', '#bfc3bf'])));
    M.compose(new THREE.Vector3(x, base + (tall ? h - 0.9 * h * 0.25 : 0), z), q4, new THREE.Vector3(w * 1.04, tall ? 0.8 : h, d * 1.04)); RI.setMatrixAt(i, M); RI.setColorAt(i, col.set(tall ? '#77797a' : R.pick(['#8b4a38', '#7a4636', '#6b5a50', '#94604a'])));
    for (let k = 0; k < (tall ? 7 : 2); k++) if (R() < 0.75) litP.push(x + (R() - 0.5) * w, base + 1.5 + R() * h * 0.8, z - d / 2 - 0.6);
  }
  for (const m of [HI, RI]) { m.castShadow = false; m.receiveShadow = false; m.frustumCulled = false; G.add(m); }
  const tree = mergeGeometries([paint(new THREE.IcosahedronGeometry(1, 1).scale(1, 1.15, 1).translate(0, 1.5, 0), '#ffffff'), paint(new THREE.IcosahedronGeometry(0.72, 1).translate(0.65, 1.0, 0.3), '#e4e4e4')].map((g) => g.toNonIndexed()));
  const nT = 2600, TI = new THREE.InstancedMesh(tree, lampLit(std({ vertexColors: true, roughness: 1 }), { key: 'e' }), nT);
  for (let i = 0; i < nT; i++) { const belt = i < 700; const x = belt ? X0 - 500 + R() * (X1 - X0 + 1000) : mid + (R() - 0.5) * 9000, z = belt ? zEnd + 80 + R() * 46 : zEnd + 180 + R() ** 1.5 * 3600, s = 2.4 + R() * 3.4; const road = Math.abs(x - tx + 15) < 24; M.compose(new THREE.Vector3(x + (road ? 60 : 0), hill(x, z) - 0.6, z), q4.setFromAxisAngle(up, R() * 6), new THREE.Vector3(s, s * (0.9 + R() * 0.6), s)); TI.setMatrixAt(i, M); TI.setColorAt(i, col.set(R.pick(['#3f5236', '#4b5f3c', '#384a33', '#566a41']))); }
  TI.frustumCulled = false; G.add(TI);
  const tw = new Kit(); tw.cyl(1.4, 2.6, 92, 0, 46, 0, '#e9ebea', 'y', 14).box(3.4, 3.6, 8, 0, 93, 0, '#e9ebea'); const blade = new Kit(); for (let i = 0; i < 3; i++) blade.add(new THREE.BoxGeometry(2.4, 50, 0.4).translate(0, 26, 0).rotateZ((i * 2 * Math.PI) / 3), '#eef0ef'); const bg = blade.done(), tg = tw.done(); G.userData.blades = [];
  for (let i = 0; i < 5; i++) { const x = mid - 1900 + i * 420, z = zEnd + 1700 + (i % 2) * 260, h = hill(x, z), g = new THREE.Group(); g.position.set(x, h, z); g.add(new THREE.Mesh(tg, hm)); const bl = new THREE.Mesh(bg, hm); bl.position.set(0, 93, -5); bl.rotation.z = i; g.add(bl); G.userData.blades.push(bl); G.add(g); }

  // points of light: mast heads, windows, the harbour light
  const dot = document.createElement('canvas'); dot.width = dot.height = 64; const dx = dot.getContext('2d'), gr = dx.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); dx.fillStyle = gr; dx.fillRect(0, 0, 64, 64); const dt = new THREE.CanvasTexture(dot);
  const pts = (arr, size, color) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ map: dt, size, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.frustumCulled = false; G.add(m); return m; };
  G.userData.glow = [pts(glow, 15, '#ffe2b0'), pts(litP, 17, '#ffcf8a'), pts([W + 270, 24, -858], 60, '#ff8a5a')]; G.userData.dot = dt;
  G.userData.town = new THREE.Vector3(tx, 6, tz);
  return G;
}
