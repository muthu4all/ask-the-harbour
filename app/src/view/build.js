// Shapes made in code, in metres. Colours live on the vertices so that a whole crane is one draw.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const tmp = new THREE.Color();
export function paint(g, color) {
  tmp.set(color);
  const n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = tmp.r; a[i * 3 + 1] = tmp.g; a[i * 3 + 2] = tmp.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  if (g.index === null) { const ix = Array.from({ length: n }, (_, i) => i); g.setIndex(ix); }
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color', 'uv'].includes(k)) g.deleteAttribute(k);
  return g;
}
export class Kit {
  constructor() { this.g = []; }
  add(g, color) { this.g.push(paint(g, color)); return this; }
  box(w, h, d, x, y, z, color, ry = 0, rx = 0, rz = 0) {
    const g = new THREE.BoxGeometry(w, h, d);
    if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry);
    return this.add(g.translate(x, y, z), color);
  }
  cyl(r0, r1, h, x, y, z, color, axis = 'y', seg = 14) {
    const g = new THREE.CylinderGeometry(r0, r1, h, seg);
    if (axis === 'x') g.rotateZ(Math.PI / 2); if (axis === 'z') g.rotateX(Math.PI / 2);
    return this.add(g.translate(x, y, z), color);
  }
  // A straight member between two points, for bracing and stays.
  bar(a, b, t, color, flat = t) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
    const g = new THREE.BoxGeometry(t, flat, L);
    const m = new THREE.Matrix4().lookAt(new THREE.Vector3(), d, Math.abs(d.y) / L > 0.98 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0));
    g.applyMatrix4(m); const c = A.add(B).multiplyScalar(0.5);
    return this.add(g.translate(c.x, c.y, c.z), color);
  }
  rail(a, b, color = '#c9b45a', h = 1.1) {           // a handrail: the ruler the eye uses for size
    const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.round(L / 2.4));
    this.bar([a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], 0.07, color); this.bar([a[0], a[1] + h * 0.55, a[2]], [b[0], b[1] + h * 0.55, b[2]], 0.05, color);
    for (let i = 0; i <= n; i++) { const f = i / n, x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, z = a[2] + (b[2] - a[2]) * f; this.box(0.06, h, 0.06, x, y + h / 2, z, color); }
    return this;
  }
  done() { const m = mergeGeometries(this.g, false); this.g = []; m.computeBoundingSphere(); return m; }
}

// ---- containers -----------------------------------------------------------------------------------------------------
export const LINE_COLORS = ['#7d3327', '#264560', '#4d6a5d', '#a9803a', '#80888c', '#2d676b'];
const LINE_NAMES = ['ASKANCE', 'QUILLON VEX', 'ZEPHYR & HOLT', 'XANNER', 'WENDING QUAY', 'JUXON'];
const CODES = ['ASKU', 'QVXU', 'ZHBU', 'XNRU', 'WQDU', 'JXOU'];

// One picture holds every livery: eight rows, each with a long side, doors, a front end and a roof.
export function containerTextures() {
  const W = 2048, H = 2048, R = 256, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  const n = document.createElement('canvas'); n.width = W; n.height = R; const nx = n.getContext('2d');
  for (let r = 0; r < 8; r++) {
    const y = r * R;
    x.fillStyle = '#e9e9e9'; x.fillRect(0, y, W, R);
    // pressed ribs
    for (let i = 0; i < 1024; i += 1024 / 44) {
      const w = 1024 / 44;
      x.fillStyle = 'rgba(0,0,0,.20)'; x.fillRect(i, y, w * 0.18, R); x.fillStyle = 'rgba(0,0,0,.10)'; x.fillRect(i + w * 0.18, y, w * 0.34, R); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(i + w * 0.52, y, w * 0.14, R);
    }
    for (let i = 1536; i < 2048; i += 14) { x.fillStyle = 'rgba(0,0,0,.09)'; x.fillRect(i, y, 6, R); }
    for (let i = 1280; i < 1536; i += 18) { x.fillStyle = 'rgba(0,0,0,.13)'; x.fillRect(i, y, 8, R); }
    // rust and road dirt
    let s = 77 + r * 13; const q = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 240; i++) { x.fillStyle = `rgba(${70 + q() * 40},${35 + q() * 20},15,${0.03 + q() * 0.10})`; const h = 4 + q() * 60; x.fillRect(q() * W, y + q() * R, 1 + q() * 3, h * 0.6); }
    const g = x.createLinearGradient(0, y, 0, y + R); g.addColorStop(0, 'rgba(255,255,255,.08)'); g.addColorStop(0.7, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,12,6,.34)'); x.fillStyle = g; x.fillRect(0, y, W, R);
    // frame
    x.fillStyle = 'rgba(0,0,0,.30)';
    for (const [a, w] of [[0, 1024], [1024, 256], [1280, 256]]) { x.fillRect(a, y, w, 7); x.fillRect(a, y + R - 11, w, 11); x.fillRect(a, y, 9, R); x.fillRect(a + w - 9, y, 9, R); }
    // doors: two leaves and four locking bars
    x.fillStyle = 'rgba(0,0,0,.42)'; x.fillRect(1150, y + 6, 4, R - 14);
    for (const b of [1060, 1112, 1186, 1240]) { x.fillStyle = 'rgba(0,0,0,.30)'; x.fillRect(b + 3, y + 8, 3, R - 20); x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(b, y + 8, 4, R - 20); x.fillStyle = 'rgba(30,30,30,.8)'; x.fillRect(b - 7, y + 150, 18, 6); }
    if (r < 6) {
      const pale = r === 3 ? 'rgba(30,26,20,.88)' : 'rgb(255,60,255)';
      x.fillStyle = pale; x.textBaseline = 'middle'; x.textAlign = 'left';
      x.font = `600 ${LINE_NAMES[r].length > 9 ? 62 : 84}px "Barlow Condensed", "Arial Narrow", sans-serif`; x.fillText(LINE_NAMES[r], 56, y + 132, 400);
      x.font = '600 30px "B612 Mono", monospace'; x.fillText(CODES[r] + ' 417032 7', 560, y + 46); x.font = '500 22px "B612 Mono", monospace'; x.fillText('45G1', 560, y + 76);
      x.font = '600 24px "B612 Mono", monospace'; x.fillText(CODES[r], 1168, y + 44); x.fillText('417032', 1168, y + 70); x.font = '14px "B612 Mono", monospace';
      for (let k = 0; k < 4; k++) x.fillText(['MAX GR 30480', 'TARE  3830', 'NET  26650', 'CU.CAP 76.3'][k], 1166, y + 104 + k * 18);
      if (r === 0 || r === 4) { x.beginPath(); x.arc(880, y + 128, 52, 0, 7); x.lineWidth = 12; x.strokeStyle = pale; x.stroke(); }
      if (r === 1 || r === 5) { x.beginPath(); x.moveTo(830, y + 176); x.lineTo(880, y + 78); x.lineTo(930, y + 176); x.lineWidth = 14; x.strokeStyle = pale; x.stroke(); }
      if (r === 2) { x.fillRect(830, y + 118, 110, 14); x.fillRect(830, y + 146, 70, 14); }
    }
    if (r === 6) {                                       // refrigerated: smooth white panels and a cooling unit
      x.fillStyle = '#eef0ee'; x.fillRect(0, y, 1024, R); x.fillStyle = 'rgba(0,0,0,.10)'; for (let i = 0; i < 1024; i += 128) x.fillRect(i, y, 2, R);
      x.fillStyle = '#c9ccca'; x.fillRect(0, y + R - 12, 1024, 12); x.fillRect(0, y, 1024, 7);
      x.fillStyle = '#2c6487'; x.font = '600 80px "Barlow Condensed", sans-serif'; x.textBaseline = 'middle'; x.fillText('COLD CHAIN', 60, y + 130); x.font = '600 30px "B612 Mono", monospace'; x.fillText('ASKU 417032 7', 560, y + 46);
      x.fillStyle = '#d5d8d6'; x.fillRect(1280, y, 256, R); x.fillStyle = '#3a4146'; x.fillRect(1306, y + 24, 204, 96); x.beginPath(); x.fillStyle = '#565f64'; x.arc(1360, y + 72, 38, 0, 7); x.arc(1456, y + 72, 38, 0, 7); x.fill();
      x.fillStyle = '#8b9296'; x.fillRect(1306, y + 136, 120, 92); x.fillStyle = '#20262a'; x.fillRect(1440, y + 142, 66, 40);
    }
    if (r === 7) { x.fillStyle = 'rgb(255,60,255)'; x.font = '600 84px "Barlow Condensed", sans-serif'; x.textBaseline = 'middle'; x.fillText('ASK ME', 60, y + 130); x.font = '600 30px "B612 Mono", monospace'; x.fillText('ASKU 417032 7', 560, y + 46); }
  }
  // ribs as a surface-direction map
  nx.fillStyle = 'rgb(128,128,255)'; nx.fillRect(0, 0, W, R);
  for (let i = 0; i < 1024; i += 1024 / 44) { const w = 1024 / 44; nx.fillStyle = 'rgb(56,128,220)'; nx.fillRect(i, 0, w * 0.2, R); nx.fillStyle = 'rgb(200,128,220)'; nx.fillRect(i + w * 0.5, 0, w * 0.2, R); }
  const make = (cv, srgb) => { const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
  return { map: make(c, true), normalMap: make(n, false) };
}
// A box with its faces mapped onto the top row of that picture. The long side of a 20 ft box uses the first half.
export function containerGeo(len) {
  const w = 2.44, h = 2.59, g = new THREE.BoxGeometry(len, h, w).translate(0, h / 2, 0), uv = g.attributes.uv;
  const V0 = 1 - 1 / 8, V = 1 / 8, side = len > 8 ? 0.5 : 0.25;
  const map = [[0.5, 0.125], [0.625, 0.125], [0.75, 0.25 * (len > 8 ? 1 : 0.5)], [0.75, 0.1], [0, side], [0, side]];   // +x doors, -x front, roof, floor, +z, -z
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, map[f][0] + uv.getX(k) * map[f][1], V0 + uv.getY(k) * V); }
  return g;
}

// ---- ship-to-shore crane --------------------------------------------------------------------------------------------
export const STS = { rail0: 3.5, rail1: 33.5, boomY: 46, out: 62, back: 20, half: 9 };
export function craneGeo() {
  const k = new Kit(), S = STS, A = '#c9ced0', D = '#aeb6b9', Y = '#e0a92c', dark = '#3b454a';
  const X = S.half;
  for (const x of [-X, X]) {
    for (const z of [S.rail0, S.rail1]) {
      k.box(1.5, S.boomY - 2, 1.7, x, S.boomY / 2 + 1, z, A);
      for (let i = 0; i < 4; i++) k.cyl(0.42, 0.42, 0.5, x + (i - 1.5) * 1.35, 0.5, z, dark, 'z', 10);
      k.box(6.4, 1.1, 1.0, x, 1.5, z, Y);
    }
    k.box(1.3, 1.8, S.rail1 - S.rail0, x, 15.5, (S.rail0 + S.rail1) / 2, A);
    k.bar([x, 16, S.rail0], [x, S.boomY - 2, (S.rail0 + S.rail1) / 2 + 2], 0.8, D); k.bar([x, 16, S.rail1], [x, S.boomY - 2, (S.rail0 + S.rail1) / 2 + 2], 0.8, D);
  }
  for (const z of [S.rail0, S.rail1]) { k.box(X * 2, 2, 1.5, 0, 14.6, z, A); k.box(X * 2 + 1.4, 1.7, 1.4, 0, S.boomY - 1, z, A); }
  // main girders behind the hinge
  for (const x of [-3.1, 3.1]) k.box(1.2, 2.4, S.rail1 + S.back - S.rail0 + 2, x, S.boomY + 1, (S.rail0 + S.rail1 + S.back) / 2 - 1, A);
  for (let z = 6; z < S.rail1 + S.back; z += 7) k.box(6.2, 0.7, 0.7, 0, S.boomY + 1.9, z, D);
  // A-frame and stays
  const top = [0, 74, 8];
  for (const x of [-1, 1]) {
    k.bar([x * X, S.boomY, S.rail0], [x * 2.6, top[1], top[2]], 1.0, A); k.bar([x * X, S.boomY, 20], [x * 2.6, top[1], top[2]], 0.8, D);
    k.bar([x * 2.6, top[1], top[2]], [x * 3.1, S.boomY + 2, S.rail1 + S.back - 3], 0.35, dark);
  }
  k.box(6.4, 1.4, 1.6, 0, top[1], top[2], A);
  // machine house
  k.box(8.6, 5.4, 14, 0, S.boomY + 5.2, S.rail1 + 5, '#e7e5dc'); k.box(8.8, 0.5, 14.4, 0, S.boomY + 8.1, S.rail1 + 5, dark);
  for (let i = 0; i < 4; i++) k.box(0.2, 1.4, 2, 4.35, S.boomY + 5.6, S.rail1 + i * 3.2, dark);
  k.rail([-3.8, S.boomY + 2.4, S.rail0], [-3.8, S.boomY + 2.4, S.rail1 + S.back - 2], Y); k.rail([3.8, S.boomY + 2.4, S.rail0], [3.8, S.boomY + 2.4, S.rail1 - 3], Y);
  // stairs up one leg
  for (let i = 0; i < 9; i++) { const y0 = 2 + i * 4.8, s = i % 2 ? 1 : -1; k.bar([X + 1.7, y0, S.rail1 - s * 2.4], [X + 1.7, y0 + 4.8, S.rail1 + s * 2.4], 0.25, Y, 0.9); k.box(1.8, 0.15, 1.6, X + 1.7, y0 + 4.8, S.rail1 + s * 3, Y); }
  k.box(2.4, 2.8, 3, -X - 1.6, 3.2, S.rail1, '#e7e5dc');
  return k.done();
}
export function boomGeo() {                                 // pivots at the seaward legs; the origin is the hinge
  const k = new Kit(), A = '#c9ced0', D = '#aeb6b9', L = STS.out + STS.rail0, R = '#b23f26';
  for (const x of [-3.1, 3.1]) { k.box(1.2, 2.4, L - 7, x, 1, -(L - 7) / 2, A); k.box(1.21, 2.42, 7, x, 1, -(L - 3.5), R); }
  for (let z = 4; z < L; z += 7) k.box(6.2, 0.7, 0.7, 0, 1.9, -z, D);
  for (const x of [-3.8, 3.8]) k.rail([x, 2.3, -1], [x, 2.3, -L + 1], '#e0a92c');
  for (const x of [-2.6, 2.6]) { k.bar([x, 28 - 0, 4.5], [x, 2.4, -L * 0.52], 0.32, '#3b454a'); k.bar([x, 28, 4.5], [x, 2.4, -L + 6], 0.32, '#3b454a'); }
  return k.done();
}
export function trolleyGeo() { const k = new Kit(); k.box(5.6, 1.1, 5, 0, -0.4, 0, '#3b454a').box(2.3, 2.5, 2.8, 4.2, -2.4, 1, '#e7e5dc').box(2.34, 1.4, 2.0, 4.2, -2.5, -0.6, '#1c2b33'); return k.done(); }
export function spreaderGeo() { const k = new Kit(); k.box(11.9, 0.35, 0.5, 0, 0.3, -0.9, '#e0a92c').box(11.9, 0.35, 0.5, 0, 0.3, 0.9, '#e0a92c').box(3.6, 0.7, 2.3, 0, 0.7, 0, '#3b454a'); for (const x of [-5.9, 5.9]) k.box(0.4, 0.5, 2.44, x, 0.25, 0, '#e0a92c'); return k.done(); }

// ---- yard crane -----------------------------------------------------------------------------------------------------
export const RTG = { z0: -6.2, z1: 19.2, h: 20.5 };       // measured from the first row of the block
export function rtgGeo() {
  const k = new Kit(), Y = '#dba63a', D = '#8f9599', dark = '#2c3438';
  for (const z of [RTG.z0, RTG.z1]) {
    for (const x of [-3.6, 3.6]) k.box(0.75, RTG.h - 1.6, 0.9, x, RTG.h / 2 + 1, z, Y);
    k.box(12.4, 1.0, 1.1, 0, 1.75, z, Y);
    for (const x of [-5.2, -3.6, 3.6, 5.2]) k.cyl(0.78, 0.78, 0.6, x, 0.78, z, dark, 'z', 14);
    k.bar([-3.6, 10, z], [3.6, RTG.h - 0.6, z], 0.3, D); k.box(7.2, 0.5, 0.5, 0, 10, z, D);
  }
  for (const x of [-3.6, 3.6]) k.box(0.9, 1.6, RTG.z1 - RTG.z0 + 1.6, x, RTG.h, (RTG.z0 + RTG.z1) / 2, Y);
  k.box(6.6, 2.4, 1.9, 0, 3.7, RTG.z1 + 1.3, '#e7e5dc'); k.box(2, 1.2, 0.3, 1.6, 3.8, RTG.z1 + 2.3, dark);
  k.rail([-4.2, RTG.h + 0.8, RTG.z0], [-4.2, RTG.h + 0.8, RTG.z1], '#dba63a');
  return k.done();
}
export function rtgTrolleyGeo() { const k = new Kit(); k.box(6.8, 0.9, 2.6, 0, 0.6, 0, '#3b454a').box(1.7, 2.1, 1.9, 2.5, -1.2, 1.5, '#e7e5dc').box(1.74, 1.1, 1.2, 2.5, -1.3, 0.9, '#1c2b33'); return k.done(); }

// ---- vehicles. Forward is +x; the box sits on the trailer at y = 1.45 -------------------------------------------------
export const DECK = 1.45;
export function chassisGeo() { const k = new Kit(), D = '#2b3236'; k.box(12.3, 0.28, 0.5, -1.5, 1.28, -0.55, D).box(12.3, 0.28, 0.5, -1.5, 1.28, 0.55, D); for (const x of [-7.4, -4.4, -1.4, 1.6, 4.4]) k.box(0.25, 0.22, 2.44, x, 1.3, 0, D); for (const x of [-6.6, -5.3, -4.0]) for (const z of [-0.95, 0.95]) k.cyl(0.5, 0.5, 0.55, x, 0.5, z, '#15191b', 'z', 12); k.box(0.15, 0.4, 2.3, -7.75, 0.95, 0, '#a33a24'); return k.done(); }
export function tractorGeo() { const k = new Kit(), Y = '#ffffff', D = '#2b3236'; k.box(5.0, 0.4, 1.0, 6.0, 0.95, 0, D).box(1.55, 1.75, 1.5, 7.35, 2.05, -0.42, Y).box(1.57, 0.85, 1.3, 7.38, 2.45, -0.42, '#1c2b33').box(1.6, 0.7, 2.3, 7.6, 1.05, 0, Y).box(0.3, 0.3, 0.3, 7.2, 3.1, -0.42, '#e89b2a').box(0.12, 0.25, 0.3, 8.42, 1.1, -0.8, '#fff6d8').box(0.12, 0.25, 0.3, 8.42, 1.1, 0.8, '#fff6d8'); for (const [x, z] of [[7.4, -1], [7.4, 1], [4.6, -0.95], [4.6, 0.95]]) k.cyl(0.52, 0.52, 0.5, x, 0.52, z, '#15191b', 'z', 12); return k.done(); }
export function lorryGeo() { const k = new Kit(), W = '#ffffff'; k.box(6.2, 0.35, 1.0, 6.3, 0.9, 0, '#2b3236').box(2.15, 2.5, 2.44, 8.2, 2.15, 0, W).box(0.5, 0.75, 2.3, 7.4, 3.65, 0, W, 0, 0, 0.35).box(0.08, 0.95, 2.2, 9.3, 2.65, 0, '#17242c').box(1.0, 0.8, 2.47, 8.55, 2.7, 0, '#17242c').box(0.1, 0.7, 2.0, 9.3, 1.35, 0, '#3a4347').box(0.12, 0.28, 0.4, 9.34, 1.05, -0.9, '#fff6d8').box(0.12, 0.28, 0.4, 9.34, 1.05, 0.9, '#fff6d8').cyl(0.32, 0.32, 1.4, 5.6, 0.75, 1.1, '#9ca3a6', 'x', 10); for (const [x, z] of [[8.2, -1.02], [8.2, 1.02], [4.7, -0.95], [4.7, 0.95]]) k.cyl(0.52, 0.52, 0.5, x, 0.52, z, '#15191b', 'z', 12); return k.done(); }

// ---- ships. The bow points to -x; the hull is lofted through stations along its length ---------------------------------
export function shipGeo(s) {
  const L = s.len, B = s.beam, D = 14 + (L - 172) * 0.055, draft = 7 + (L - 172) * 0.03;
  const hull = { F: '#5b2a22', M: '#22384a', L: '#1d2a30' }[s.cls], k = new Kit();
  const N = 48, M = 14, pos = [], idx = [], col = [], c1 = new THREE.Color(hull), c2 = new THREE.Color('#6b2b22'), c3 = new THREE.Color('#d9dad4');
  for (let i = 0; i <= N; i++) {
    const u = i / N, x = (u - 0.5) * L;
    const bow = Math.min(1, u / 0.2), st = Math.min(1, (1 - u) / 0.12);
    for (let j = 0; j <= M; j++) {
      const top = D - draft + (u < 0.13 ? (0.13 - u) * 32 : 0), y = j < 6 ? [-draft, -draft * 0.75, -draft * 0.4, 0.45, 1.2, 1.35][j] : 1.35 + (top - 1.35) * ((j - 5) / (M - 5)), v = Math.min(1, (y + draft) / (top + draft));
      const flare = 0.55 + 0.45 * v;                                                     // finer low down, fuller at deck
      let w = (B / 2) * Math.pow(Math.sin((Math.min(1, bow * (0.62 + 0.38 * v) ) * Math.PI) / 2), 0.85) * Math.min(1, 0.72 + 0.28 * Math.min(1, v * 3.2));
      w *= Math.pow(st, 0.28 * (1.25 - v)) * (u > 0.88 ? 0.90 + 0.1 * st : 1) * (bow < 1 ? flare + (1 - flare) * bow : 1);
      const rake = u < 0.13 ? (0.13 - u) * (1 - v) * L * 0.18 : 0;
      for (const z of [-w, w]) { pos.push(x + rake, y, z); const c = y < 0.8 ? c2 : y < 1.6 ? c3 : c1; col.push(c.r, c.g, c.b); }
    }
  }
  const at = (i, j, s2) => (i * (M + 1) + j) * 2 + s2;
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { idx.push(at(i, j, 0), at(i, j + 1, 0), at(i + 1, j, 0), at(i + 1, j, 0), at(i, j + 1, 0), at(i + 1, j + 1, 0)); idx.push(at(i, j, 1), at(i + 1, j, 1), at(i, j + 1, 1), at(i + 1, j, 1), at(i + 1, j + 1, 1), at(i, j + 1, 1)); }
  for (let i = 0; i < N; i++) idx.push(at(i, M, 0), at(i, M, 1), at(i + 1, M, 0), at(i + 1, M, 0), at(i, M, 1), at(i + 1, M, 1));
  for (let j = 0; j < M; j++) idx.push(at(N, j, 0), at(N, j + 1, 0), at(N, j, 1), at(N, j, 1), at(N, j + 1, 0), at(N, j + 1, 1));
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  g.computeVertexNormals(); g = g.toNonIndexed();
  { const p = g.attributes.position, c = g.attributes.color; for (let i = 0; i < p.count; i += 3) { const y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3; const q = y < 0.45 ? c2 : y < 1.21 ? c3 : c1; for (let k = 0; k < 3; k++) c.setXYZ(i + k, q.r, q.g, q.b); } } g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i));
  k.g.push(g);
  const deck = D - draft, W = '#e4e3da', dk = '#5a4038', hx = L * (s.cls === 'L' ? -0.17 : 0.33), fun = L * (s.cls === 'L' ? 0.31 : 0.33);
  k.box(L * 0.86, 0.5, B * 0.97, L * 0.03, deck + 0.1, 0, dk);
  // accommodation block and bridge wings
  const hh = 16 + s.deck * 2.7, hw = B * 0.62;
  k.box(12, hh, hw, hx, deck + hh / 2, 0, W);
  for (let f = 0; f < Math.floor(hh / 2.9); f++) { for (let z = -hw * 0.44; z <= hw * 0.44; z += 2.3) k.box(12.1, 1.0, 1.15, hx, deck + 2 + f * 2.9, z, '#2a363c');
    for (let x = -4.5; x <= 4.5; x += 2.2) k.box(1.1, 1.0, hw + 0.1, hx + x, deck + 2 + f * 2.9, 0, '#2a363c'); k.box(12.5, 0.2, hw + 0.8, hx, deck + 0.9 + f * 2.9, 0, '#c9c8bf'); }
  k.box(8, 3, B * 0.99, hx - 1, deck + hh + 1.5, 0, W); k.box(8.1, 1.3, B * 0.97, hx - 1, deck + hh + 1.9, 0, '#17242c'); k.cyl(0.25, 0.45, 9, hx, deck + hh + 7.5, 0, W); k.box(0.5, 0.4, 6, hx, deck + hh + 9, 0, W);
  // funnel
  k.box(9, hh * 0.62, B * 0.2, fun + (s.cls === 'L' ? 0 : 11), deck + hh * 0.31, 0, W); k.box(6, 7, B * 0.15, fun + (s.cls === 'L' ? 0 : 11), deck + hh * 0.62 + 3, 0, hull); k.box(6.1, 2, B * 0.152, fun + (s.cls === 'L' ? 0 : 11), deck + hh * 0.62 + 3.6, 0, '#e0a92c');
  // lashing bridges between the cargo bays, and bow gear
  const step = (L * 0.74) / s.bays;
  for (let i = 0; i <= s.bays; i++) { const x = (i / s.bays - 0.5) * L * 0.74; if (Math.abs(x - hx) < step * 0.6) continue; k.box(0.6, 5.6, 0.5, x, deck + 2.8, -B * 0.485, '#8a9094').box(0.6, 5.6, 0.5, x, deck + 2.8, B * 0.485, '#8a9094').box(0.7, 0.35, B * 0.97, x, deck + 5.5, 0, '#8a9094'); }
  k.cyl(0.3, 0.5, 11, -L * 0.455, deck + 8, 0, W); k.box(9, 1.2, 6, -L * 0.44, deck + 2.5, 0, '#8a9094');
  for (const z of [-1, 1]) k.rail([-L * 0.3, deck + 0.4, z * B * 0.49], [L * 0.44, deck + 0.4, z * B * 0.49], '#d9dad4', 1.2);
  const out = k.done(); out.userData = { deck, hx, fun, hh, D, draft }; return out;
}
export function tugGeo() { const k = new Kit(); const g = new THREE.CylinderGeometry(5.4, 4.4, 4.6, 20).scale(2.6, 1, 1); k.add(g.translate(0, 0.6, 0), '#1f3d38'); k.box(24, 0.7, 10, 0, 3, 0, '#7a4332').box(8, 4.4, 6.4, -2, 5.4, 0, '#e4e3da').box(5, 2.6, 5, -2.6, 8.6, 0, '#e4e3da').box(5.1, 1.2, 4.8, -2.6, 8.9, 0, '#17242c').cyl(0.7, 0.8, 4, 3.4, 6, 0, '#b23f26').cyl(0.12, 0.2, 8, -2, 13, 0, '#e4e3da'); return k.done(); }
