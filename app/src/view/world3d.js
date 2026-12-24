// Puts the recording on the stage: boxes, cranes, vehicles, ships and trains at the tape's present moment.
import * as THREE from 'three';
import * as B from './build.js';
import { lampLit, uniforms } from './env.js';
import { along } from './tape.js';
import { buildPort } from './port.js';
import { ROWS, ROW_PITCH, BOX, CRANE_LANE } from '../engine/layout.js';
import { windAt, WIND_STOP } from '../engine/sim.js';

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1), UP = new THREE.Vector3(0, 1, 0), COL = new THREE.Color();
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
const ease = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const mix = (a, b, u) => a + (b - a) * u;
const at = (x, y, z, r = 0, sx = 1, sy = 1, sz = 1) => M.compose(P.set(x, y, z), Q.setFromAxisAngle(UP, r), S.set(sx, sy, sz));

export class World {
  constructor(scene) {
    this.scene = scene; this.root = new THREE.Group(); scene.add(this.root);
    const tex = B.containerTextures();
    const extra = { decl: '', uv: '' };
    this.boxMat = lampLit(new THREE.MeshStandardMaterial({ map: tex.map, normalMap: tex.normalMap, normalScale: new THREE.Vector2(0.55, 0.55), roughness: 0.62, metalness: 0.12 }), {
      ao: 0.42, key: 'box',
      extraVertex: { decl: 'attribute float aLine;', uv: 'vMapUv.y -= aLine * 0.125;' },
      extraColor: { decl: '', code: 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.80), mk * (1. - max(uXray, uFlat)));' },
    });
    // the x-ray view drops the paint and keeps the colour that carries the information
    const obc = this.boxMat.onBeforeCompile; this.boxMat.onBeforeCompile = (sh, r) => { obc(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n float mk = clamp((diffuseColor.r - diffuseColor.g) * 2.2 - .35, 0., 1.); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.72), mk); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.80), max(uXray, uFlat));'); };
    this.vc = lampLit(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.58, metalness: 0.15 }), { key: 'mv' });
    this.g40 = B.containerGeo(12.19); this.g20 = B.containerGeo(6.06);
    this.paint = null; this.held = new Map(); this.offset = new Map(); this.hot = -1;
    this.ropes = null;
  }
  // new terminal layout (for example after an expansion)
  build(tape) {
    this.root.clear(); this.tape = tape; const { L, cfg } = tape.run; this.L = L; this.cfg = cfg;
    this.port = buildPort(L, cfg); this.root.add(this.port);
    this.blocks = L.blocks.map((b) => {
      const n40 = b.bays.filter((v) => v.len === 40).length, n20 = b.bays.length - n40, k = ROWS * b.max, idx = [];
      let i40 = 0, i20 = 0; for (const v of b.bays) idx.push(v.len === 40 ? i40++ : i20++);
      const mk = (g, n) => { const geo = g.clone(); geo.setAttribute('aLine', new THREE.InstancedBufferAttribute(new Float32Array(n * k), 1)); const m = new THREE.InstancedMesh(geo, this.boxMat, n * k); m.castShadow = m.receiveShadow = true; m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * k * 3).fill(1), 3); m.userData.block = b.i; for (let i = 0; i < n * k; i++) m.setMatrixAt(i, ZERO); m.ids = new Int32Array(n * k).fill(-1); m.boundingSphere = new THREE.Sphere(new THREE.Vector3((b.x0 + b.x1) / 2, 7, b.z0 + 9), (b.x1 - b.x0) / 2 + 14); this.root.add(m); return m; };
      return { b, idx, m40: mk(this.g40, n40), m20: mk(this.g20, n20) };
    });
    const pool = (geo, n, mat = this.vc, line = false) => { let g = geo; if (line) { g = geo.clone(); g.setAttribute('aLine', new THREE.InstancedBufferAttribute(new Float32Array(n), 1)); } const m = new THREE.InstancedMesh(g, mat, n); m.count = 0; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); if (line) m.ids = new Int32Array(n); this.root.add(m); return m; };
    this.pool = pool;
    this.mv40 = pool(this.g40, 700, this.boxMat, true); this.mv20 = pool(this.g20, 700, this.boxMat, true);
    this.sts = pool(B.craneGeo(), cfg.cranes); this.boom = pool(B.boomGeo(), cfg.cranes); this.trol = pool(B.trolleyGeo(), cfg.cranes);
    const nY = L.blocks.length * cfg.yardCranes; this.rtg = pool(B.rtgGeo(), nY); this.rtgT = pool(B.rtgTrolleyGeo(), nY); this.spr = pool(B.spreaderGeo(), nY + cfg.cranes);
    this.chas = pool(B.chassisGeo(), 700); this.trac = pool(B.tractorGeo(), 160); this.lor = pool(B.lorryGeo(), 560); this.tug = pool(B.tugGeo(), 12);
    this.ropes = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array((nY + cfg.cranes) * 8 * 3), 3)), new THREE.LineBasicMaterial({ color: '#20262a' })); this.ropes.frustumCulled = false; this.root.add(this.ropes);
    const wag = new B.Kit(); wag.box(13.6, 0.35, 2.4, 0, 1.05, 0, '#5a4038'); for (const x of [-5, -3.4, 3.4, 5]) for (const z of [-0.75, 0.75]) wag.cyl(0.42, 0.42, 0.2, x, 0.45, z, '#20262a', 'z', 10); this.wagon = pool(wag.done(), 60);
    const loco = new B.Kit(); loco.box(18, 2.6, 2.7, 0, 2.5, 0, '#1f6a5c').box(4, 1.5, 2.8, 6.8, 4.2, 0, '#1f6a5c').box(4.1, 0.8, 2.6, 6.85, 4.4, 0, '#17242c').box(18.4, 0.6, 2.8, 0, 1.1, 0, '#20262a').box(0.2, 0.8, 2.72, 9.05, 2.0, 0, '#e0a92c'); this.loco = pool(loco.done(), 2);
    this.ships = new Map(); this.shipMeta = new Map();
    this.beacons = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(900 * 3), 3)), new THREE.PointsMaterial({ map: this.port.userData.dot, size: 5, color: '#fff0c8', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); this.beacons.frustumCulled = false; this.root.add(this.beacons);
    this.crew = new Float32Array(200); this.redraw = true;
  }
  setTape(tape) { this.held = new Map(); this.offset.clear(); this.hd = new Map(); this.lastT = undefined; const same = JSON.stringify([tape.run.L.blocks.length, tape.run.cfg.cranes, tape.run.cfg.berths, tape.run.cfg.gateIn]) === (this.sig || ''); this.sig = JSON.stringify([tape.run.L.blocks.length, tape.run.cfg.cranes, tape.run.cfg.berths, tape.run.cfg.gateIn]); if (!same) this.build(tape); else { this.tape = tape; this.cfg = tape.run.cfg; for (const s of this.ships.values()) this.root.remove(s.g); this.ships.clear(); } this.redraw = true; }

  lineOf(o) { return o.id === this.hot ? 7 : o.type === 'reefer' ? 6 : o.line; }
  colorOf(o) {
    if (this.paint) return COL.set(this.paint(o));
    if (o.id === this.hot) return COL.set('#c4482b');
    if (o.type === 'reefer') return COL.set('#dfe2df');
    const h = ((o.id * 2654435761) >>> 0) / 4294967296; COL.set(B.LINE_COLORS[o.line]); return COL.offsetHSL((h - 0.5) * 0.018, (h - 0.5) * 0.10, (((h * 7) % 1) - 0.5) * 0.085);
  }
  slot(o, show) {
    const s = this.tape.state, p = o.id * 5; if (s[p] !== 0) return;
    this.setSlot(s[p + 1], s[p + 2], s[p + 3], s[p + 4], show ? o : null);
  }
  setSlot(bi, bay, row, tier, o) {
    const K = this.blocks[bi], v = K.b.bays[bay], m = v.len === 40 ? K.m40 : K.m20, i = (K.idx[bay] * ROWS + row) * K.b.max + tier;
    if (!o) { m.setMatrixAt(i, ZERO); m.ids[i] = -1; } else {
      const j = ((o.id * 7919) % 13) / 13 - 0.5; m.setMatrixAt(i, at(v.x + j * 0.1, tier * BOX.h + 0.02, K.b.z0 + (row + 0.5) * ROW_PITCH + j * 0.07, 0));
      m.setColorAt(i, this.colorOf(o)); m.geometry.attributes.aLine.setX(i, this.lineOf(o)); m.ids[i] = o.id; m.geometry.attributes.aLine.needsUpdate = true;
    }
    m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true;
  }
  allSlots() {
    for (const K of this.blocks) for (const m of [K.m40, K.m20]) { for (let i = 0; i < m.count; i++) m.setMatrixAt(i, ZERO); m.ids.fill(-1); m.instanceMatrix.needsUpdate = true; }
    const s = this.tape.state, bx = this.tape.boxes; for (let i = 0; i < bx.length; i++) if (s[i * 5] === 0) this.slot(bx[i], true);
  }

  carry(o, x, y, z, r) {                                      // a box off the ground, on wheels or on a hook
    const m = o.size === 40 ? this.mv40 : this.mv20; if (m.count >= 700) return; const i = m.count++;
    m.setMatrixAt(i, at(x, y, z, r)); m.setColorAt(i, this.colorOf(o)); m.geometry.attributes.aLine.setX(i, this.lineOf(o)); m.ids[i] = o.id;
    if (o.id === this.follow) this.followAt = { x, y: y + 1.3, z, r };
  }
  vehicle(pool, x, z, r, color, o) {
    const i = pool.count++; pool.setMatrixAt(i, at(x, 0, z, r)); pool.setColorAt(i, COL.set(color)); const j = this.chas.count++; this.chas.setMatrixAt(j, at(x, 0, z, r));
    if (o && !this.held.has(o.id)) { const c = Math.cos(r), s = Math.sin(r), d = -1.5; this.carry(o, x + c * d, B.DECK, z - s * d, r); }
    if (this.nightish) this.light(x + Math.cos(r) * 9.4, 1.2, z - Math.sin(r) * 9.4);
  }
  light(x, y, z) { if (this.nl < 900) { const a = this.beacons.geometry.attributes.position; a.setXYZ(this.nl++, x, y, z); } }
  rope(i, x, y0, y1, z, half = 0) { const a = this.ropes.geometry.attributes.position; let k = i * 8; for (const dx of [-1.6, 1.6]) for (const dz of [-0.9, 0.9]) { a.setXYZ(k++, x + dx, y0, z + dz); a.setXYZ(k++, x + dx, y1, z + dz); } }

  update(t, real, dt) {
    const T = this.tape, rec = T.rec, L = this.L, boxes = T.boxes; let changed = [];
    const jump = Math.abs(t - (this.lastT ?? -1e9)) > 900; this.lastT = t; this.followAt = null;
    const old = this.oldState ||= new Map();
    const full = T.seek(t, (id) => changed.push(id)) || this.redraw;
    if (full) { this.redraw = false; this.allSlots(); this.where = new Int32Array(boxes.length).fill(-1); for (let i = 0; i < boxes.length; i++) this.note(i); }
    else for (const id of changed) { const w = this.where[id]; if (w >= 0) this.setSlot((w >> 14) & 63, (w >> 7) & 127, (w >> 4) & 7, w & 15, null); }
    if (!full) for (const id of changed) { this.slot(boxes[id], true); this.note(id); }
    this.nightish = uniforms.uNight.value > 0.35; this.nl = 0;
    for (const p of [this.mv40, this.mv20, this.sts, this.boom, this.trol, this.rtg, this.rtgT, this.spr, this.chas, this.trac, this.lor, this.tug, this.wagon, this.loco]) p.count = 0;
    const held = new Map(); this.sprN = 0;
    this.drawShips(t); this.quayCranes(t, held); this.yardCranes(t, held);
    // a box on a hook is not also in its stack
    for (const id of held.keys()) if (!this.held.has(id)) this.slot(boxes[id], false);
    for (const id of this.held.keys()) if (!held.has(id)) this.slot(boxes[id], true);
    this.held = held;
    this.tractors(t, jump, dt); this.lorries(t, jump, dt); this.trains(t);
    if (this.follow >= 0 && !this.followAt) { const s = T.state, p = this.follow * 5, o = boxes[this.follow]; if (s[p] === 0) { const b = L.blocks[s[p + 1]]; this.followAt = { x: b.bays[s[p + 2]].x, y: (s[p + 4] + 0.5) * BOX.h, z: b.z0 + (s[p + 3] + 0.5) * ROW_PITCH, r: 0 }; } else if (s[p] === 2) { const m = this.shipMeta.get(s[p + 1]); if (m && m.pos) this.followAt = { x: m.pos.x, y: 22, z: m.pos.z, r: 0 }; } else if (s[p] === 5) this.followAt = { x: this.port.userData.town.x, y: 8, z: this.port.userData.town.z, r: 0, gone: true }; }
    for (const p of [this.mv40, this.mv20, this.sts, this.boom, this.trol, this.rtg, this.rtgT, this.spr, this.chas, this.trac, this.lor, this.tug, this.wagon, this.loco]) { p.instanceMatrix.needsUpdate = true; if (p.instanceColor) p.instanceColor.needsUpdate = true; if (p.geometry.attributes.aLine) p.geometry.attributes.aLine.needsUpdate = true; }
    this.ropes.geometry.attributes.position.needsUpdate = true; this.ropes.geometry.setDrawRange(0, this.sprN * 8);
    this.beacons.geometry.setDrawRange(0, this.nl); this.beacons.geometry.attributes.position.needsUpdate = true; this.beacons.material.opacity = uniforms.uNight.value;
    const n = uniforms.uNight.value; this.port.userData.glow[0].material.opacity = n * 0.95; this.port.userData.glow[1].material.opacity = n * 0.8; this.port.userData.glow[2].material.opacity = n * (Math.sin(real * 1.4) > 0.72 ? 1 : 0.12);
    for (const b of this.port.userData.blades) b.rotation.z -= dt * (0.25 + uniforms.uWind.value * 1.3);
  }
  note(id) { const s = this.tape.state, p = id * 5; this.where[id] = s[p] === 0 ? (s[p + 1] << 14) | (s[p + 2] << 7) | (s[p + 3] << 4) | s[p + 4] : -1; if (s[p] === 1) this.tape.onTractor.set(s[p + 1], id); else if (s[p] === 3) this.tape.onLorry.set(s[p + 1], id); }

  // ---- ships ----
  shipPose(s, t) {
    const L = this.L, zb = -(s.beam / 2 + 4.5);
    if (s.in === undefined || t < s.in) { if (t < s.arr) return null; const k = s.id % 5; return { x: L.quayLen * 0.12 + k * 460, z: -1750 - (k % 2) * 420 - (s.id % 3) * 110, r: 0.5 + (s.id % 4) * 0.12 }; }
    const berthT = s.in + 75 * 60;
    const path = (u, dir) => {                                 // u: 0 far out, 1 alongside
      const e = ease(u), far = 1 - e, x = s.x + dir * (far ** 1.7) * 1900, z = zb - (1 - ease(Math.min(1, u * 1.0))) ** 1.25 * 1250 - (u < 1 ? ease((1 - u) * 6) * 34 : 0);
      return [x, z];
    };
    if (t < berthT) { const u = (t - s.in) / (75 * 60), a = path(u, 1), b = path(Math.min(1, u + 0.02), 1); const h = Math.atan2(b[1] - a[1], -(b[0] - a[0])) * (1 - ease((u - 0.55) / 0.4)); return { x: a[0], z: a[1], r: u > 0.97 ? 0 : h, tug: 1 }; }
    if (s.out === undefined || t < s.out) return { x: s.x, z: zb, r: 0, moored: 1 };
    const u = 1 - (t - s.out) / (60 * 60); if (u <= 0) return null;
    const a = path(u, -1), b = path(Math.max(0, u - 0.02), -1); const h = Math.atan2(b[1] - a[1], -(b[0] - a[0])) * (1 - ease((u - 0.55) / 0.4));
    return { x: a[0], z: a[1], r: h, tug: u > 0.6 ? 1 : 0 };
  }
  drawShips(t) {
    let n = 0; const A = uniforms.uShips.value, R = uniforms.uShipRot.value; for (let i = 0; i < 10; i++) A[i].set(0, 0, 0, 0);
    const bob = uniforms.uWind.value;
    for (const s of this.tape.run.ships) {
      const p = this.shipPose(s, t); let G = this.ships.get(s.id);
      if (!p) { if (G) { G.g.visible = false; } this.shipMeta.set(s.id, { pos: null }); continue; }
      if (!G) G = this.makeShip(s);
      G.g.visible = true; this.shipMeta.set(s.id, { pos: p });
      const w = p.moored ? 0.12 : 0.5; G.g.position.set(p.x, -3.2 + Math.sin(t * 0.011 + s.id) * 0.35 * bob * w * 2, p.z); G.g.rotation.set(Math.sin(t * 0.013 + s.id * 2) * 0.012 * bob * w * 2, p.r, 0);
      if (n < 10) { A[n].set(p.x, p.z, s.len, s.beam); R[n] = p.r; n++; }
      this.shipCargo(G, s, t);
      if (this.nightish) { const c = Math.cos(p.r), q = Math.sin(p.r); for (let i = 0; i < 9; i++) { const d = (i / 8 - 0.5) * s.len * 0.82, h = G.meta.deck + 5; this.light(p.x + c * d + q * s.beam * 0.48, h, p.z - q * d + c * s.beam * 0.48); } this.light(p.x + c * G.meta.hx, G.meta.deck + G.meta.hh + 10, p.z - q * G.meta.hx); }
      if (p.tug) for (const e of [-1, 1]) { const c = Math.cos(p.r), q = Math.sin(p.r), dx = e * s.len * 0.33, dz = -s.beam / 2 - 15; if (this.tug.count < 12) this.tug.setMatrixAt(this.tug.count++, at(p.x + c * dx + q * dz, -3.0, p.z - q * dx + c * dz, p.r + (e > 0 ? 1.2 : 1.9))); }
    }
    for (let i = 0; i < 2; i++) this.tug.count < 12 && this.tug.setMatrixAt(this.tug.count++, at(this.L.quayLen + 40 + i * 34, -3.0, -16, 0.05));
  }
  makeShip(s) {
    const g = new THREE.Group(), geo = B.shipGeo(s), hull = new THREE.Mesh(geo, this.vc); hull.castShadow = hull.receiveShadow = true; g.add(hull);
    const meta = geo.userData, across = s.across, tiers = s.deck, n = s.bays * across * tiers, gg = this.g40.clone(); gg.setAttribute('aLine', new THREE.InstancedBufferAttribute(new Float32Array(n), 1));
    const m = new THREE.InstancedMesh(gg, this.boxMat, n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); this.root.add(g);
    const step = (s.len * 0.74) / s.bays, G = { g, m, meta, step, across, tiers, shown: new Int16Array(s.bays).fill(-1), base: [] };
    let h = s.id * 7919 + 13; const R = () => ((h = (h * 16807) % 2147483647) / 2147483647);
    for (let b = 0; b < s.bays; b++) {
      const x = ((b + 0.5) / s.bays - 0.5) * s.len * 0.74, gap = Math.abs(x - meta.hx) < step * 0.75 || (s.cls === 'L' && Math.abs(x - meta.fun) < step * 0.6);
      G.base.push(gap ? -1 : Math.floor(across * tiers * (0.52 + R() * 0.34)));
      const narrow = b === 0 ? Math.max(4, across - 6) : b === 1 ? across - 2 : across;
      for (let k = 0; k < across * tiers; k++) { const tier = Math.floor(k / across), c = (k + b * 3) % across, i = b * across * tiers + k, off = c - (across - 1) / 2; const out = Math.abs(off) > narrow / 2; m.setMatrixAt(i, ZERO); const line = Math.floor(R() * 6), rf = R() < 0.06; m.setColorAt(i, rf ? COL.set('#dfe2df') : COL.set(B.LINE_COLORS[line]).offsetHSL(0, (R() - 0.5) * 0.1, (R() - 0.5) * 0.09)); gg.attributes.aLine.setX(i, rf ? 6 : line); (G.pos ||= [])[i] = out ? null : [x, meta.deck + 0.4 + tier * BOX.h, off * 2.52]; }
    }
    this.ships.set(s.id, G); return G;
  }
  deckTop(G, b) { return G.meta.deck + 0.4 + Math.ceil(Math.max(0, G.shown[b]) / G.across) * BOX.h; }
  shipCargo(G, s) {
    let dirty = false; const n = G.across * G.tiers;
    for (let b = 0; b < s.bays; b++) {
      if (G.base[b] < 0) { if (G.shown[b] !== 0) G.shown[b] = 0; continue; }
      const [c] = this.tape.deck(s.id, b); let v = Math.max(0, Math.min(n, Math.round(G.base[b] + c * 0.8)));
      if (v === G.shown[b]) continue; const o = Math.max(0, G.shown[b]); dirty = true;
      if (v > o || G.shown[b] < 0) for (let k = o; k < v; k++) { const i = b * n + k, p = G.pos[i]; if (p) G.m.setMatrixAt(i, at(p[0], p[1], p[2])); } else for (let k = v; k < o; k++) G.m.setMatrixAt(b * n + k, ZERO);
      G.shown[b] = v;
    }
    if (dirty) G.m.instanceMatrix.needsUpdate = true;
  }

  // ---- quay cranes ----
  craneX(i, t) { const T = this.tape, r = T.rec.qMove, k = T.last(T.qm, i, r, 1); if (k < 0) return T.rec.q0[i]; const u = (t - r[k + 1]) / Math.max(1, r[k + 2] - r[k + 1]); return u >= 1 ? r[k + 4] : mix(r[k + 3], r[k + 4], u); }
  quayCranes(t, held) {
    const T = this.tape, r = T.rec.qLift, S0 = B.STS, wind = windAt(T.run.cfg, t); this.craneState ||= [];
    for (let i = 0; i < this.cfg.cranes; i++) {
      const x = this.craneX(i, t), k = T.last(T.ql, i, r, 1), nx = T.next(T.ql, i, r, 1); const c = this.sts.count++; this.sts.setMatrixAt(c, at(x, 0, 0));
      const down = T.rec.qDown.length && this.isDown(i, t), idle = (k < 0 || t - r[k + 2] > 2400) && (nx < 0 || r[nx + 1] - t > 900);
      const want = idle || down || wind >= WIND_STOP ? 1.32 : 0; const cs = (this.craneState[i] ||= { b: want }); cs.b += (want - cs.b) * 0.06; if (Math.abs(want - cs.b) < 0.002) cs.b = want;
      M.makeRotationX(cs.b); M.setPosition(x, S0.boomY, S0.rail0); this.boom.setMatrixAt(this.boom.count++, M);
      this.sts.setColorAt(c, COL.set(down ? '#e08a72' : '#ffffff'));
      let tz = 9, hy = S0.boomY - 9, box = null, sway = 0;
      if (k >= 0 && t <= r[k + 2]) {
        const u = (t - r[k + 1]) / (r[k + 2] - r[k + 1]), o = T.boxes[r[k + 3]], s = T.run.ships.find((v) => v.id === r[k + 5]), G = this.ships.get(r[k + 5]);
        const lane = CRANE_LANE, n = G ? G.across : 12, slot = ((r[k + 3] * 13) % n) - (n - 1) / 2, sz = -((s ? s.beam : 30) / 2 + 4.5) + slot * 2.5, sy = (G ? this.deckTop(G, r[k + 6]) : 24) - 3.2 - BOX.h * 0.5, top = S0.boomY - 6;
        const from = r[k + 4] ? [lane, B.DECK] : [sz, sy], to = r[k + 4] ? [sz, sy] : [lane, B.DECK];
        const clear = Math.min(top, Math.max(sy + 7, 20));
        if (u < 0.08) { tz = from[0]; hy = from[1] + BOX.h; } else if (u < 0.24) { tz = from[0]; hy = mix(from[1], clear, ease((u - 0.08) / 0.16)) + BOX.h; } else if (u < 0.5) { const w = ease((u - 0.22) / 0.28); tz = mix(from[0], to[0], w); hy = clear + BOX.h + Math.sin(w * 3.14) * 2; sway = Math.sin((u - 0.24) * 26) * 0.5; } else if (u < 0.68) { tz = to[0]; hy = mix(clear, to[1], ease((u - 0.5) / 0.18)) + BOX.h; sway = Math.sin((u - 0.24) * 26) * 0.4 * (0.68 - u) * 5; } else if (u < 0.74) { tz = to[0]; hy = to[1] + BOX.h; } else if (u < 0.86) { tz = to[0]; hy = mix(to[1], clear, ease((u - 0.74) / 0.12)) + BOX.h; } else { tz = mix(to[0], from[0], ease((u - 0.84) / 0.16) * 0.9); hy = clear + BOX.h; }
        const drop = u >= 0.7; box = o; held.set(o.id, 1); this.carry(o, x, drop ? to[1] : hy - BOX.h, (drop ? to[0] : tz) + (drop ? 0 : sway), 0);
        cs.z = tz; cs.y = hy;
      } else { cs.z = cs.z ?? tz; cs.y = cs.y ?? hy; const g = want ? 14 : r[k + 4] === 1 || k < 0 ? 6 : 2; cs.z += (g - cs.z) * 0.08; cs.y += (S0.boomY - 10 - cs.y) * 0.08; tz = cs.z; hy = cs.y; }
      this.trol.setMatrixAt(this.trol.count++, at(x, S0.boomY - 0.4, tz)); this.spr.setMatrixAt(this.spr.count++, at(x, hy, tz + sway)); this.rope(this.sprN++, x, S0.boomY - 1, hy + 1, tz);
      if (this.nightish) { this.light(x, 74.6, 8); this.light(x - 3, S0.boomY - 1.6, 14); this.light(x + 3, S0.boomY - 1.6, 26); if (!want) { this.light(x, S0.boomY - 1.6, -20); this.light(x, S0.boomY - 1.6, -44); } }
    }
  }
  isDown(i, t) { const q = this.tape.rec.qDown; for (let k = 0; k < q.length; k += 3) if (q[k] === i && t >= q[k + 1] && t < q[k + 2]) return true; return false; }

  // ---- yard cranes ----
  yardCranes(t, held) {
    const T = this.tape, r = T.rec.yLift, n = this.cfg.yardCranes;
    this.L.blocks.forEach((b, bi) => { for (let c = 0; c < n; c++) {
      const k = T.last(T.yl, bi * 8 + c, r, 2); let x = T.rec.initialCranes[bi][c], z = b.z0 + 8, y = B.RTG.h - 3, st = ((this.ycs ||= {})[bi * 8 + c] ||= { z, y });
      if (k >= 0) {
        const u = (t - r[k + 2]) / Math.max(1, r[k + 3] - r[k + 2]); x = u >= 1 ? r[k + 5] : mix(r[k + 4], r[k + 5], ease(u));
        if (r[k + 6] !== -9 && u <= 1) {
          const pos = (row, tier) => (row < 0 ? [b.laneZ, B.DECK] : [b.z0 + (row + 0.5) * ROW_PITCH, tier * BOX.h]), a = pos(r[k + 6], r[k + 7]), d = pos(r[k + 8], r[k + 9]), o = T.boxes[r[k + 10]], hi = B.RTG.h - 5.2;
          if (u < 0.1) { z = mix(st.z, a[0], ease(u / 0.1)); y = hi; } else if (u < 0.24) { z = a[0]; y = mix(hi, a[1], ease((u - 0.1) / 0.14)); } else if (u < 0.40) { z = a[0]; y = mix(a[1], hi, ease((u - 0.26) / 0.14)); } else if (u < 0.64) { z = mix(a[0], d[0], ease((u - 0.40) / 0.24)); y = hi; } else if (u < 0.80) { z = d[0]; y = mix(hi, d[1], ease((u - 0.64) / 0.16)); } else if (u < 0.86) { z = d[0]; y = d[1]; } else { z = d[0]; y = mix(d[1], hi, ease((u - 0.86) / 0.14)); }
          held.set(o.id, 1); const cx = x; if (u < 0.25) this.carry(o, cx, a[1], a[0], 0); else if (u < 0.82) this.carry(o, cx, y, z, 0); else this.carry(o, cx, d[1], d[0], 0);
          if (u > 0.86) st.z = d[0]; st.y = y;
        } else { z = st.z; y = B.RTG.h - 5.2; }
      }
      this.rtg.setMatrixAt(this.rtg.count++, at(x, 0, b.z0)); this.rtgT.setMatrixAt(this.rtgT.count++, at(x, B.RTG.h, z)); this.spr.setMatrixAt(this.spr.count++, at(x, y + BOX.h, z)); this.rope(this.sprN++, x, B.RTG.h, y + BOX.h + 1, z);
      if (this.nightish) { this.light(x - 3.6, B.RTG.h - 1.2, b.z0 - 4); this.light(x + 3.6, B.RTG.h - 1.2, b.z0 + 17); }
    } });
  }

  // ---- tractors and lorries ----
  queueShift(key, target, jump, dt) { const v = this.offset.get(key) ?? target; const n = jump ? target : v + (target - v) * Math.min(1, dt * 3.5); this.offset.set(key, n); return n; }
  tractors(t, jump, dt) {
    const T = this.tape, r = T.rec.trLeg, still = new Map(), out = { x: 0, z: 0, r: 0 }; const N = T.tr.size ? Math.max(...T.tr.keys()) + 1 : 0;
    const carried = T.onTractor, st = T.state;
    for (let i = 0; i < N; i++) {
      const k = T.last(T.tr, i, r, 1); if (k < 0) continue; const [Pp, a, b] = T.path(r[k + 3]), u = Math.min(1, (t - r[k + 1]) / (r[k + 2] - r[k + 1]));
      out.r = this.crew[i]; along(Pp, a, b, u, out); let { x, z } = out; this.crew[i] = out.r; const id = carried.get(i), o = id !== undefined && st[id * 5] === 1 && st[id * 5 + 1] === i ? T.boxes[id] : null;
      if (u >= 1) { const key = Math.round(x / 6) + ',' + Math.round(z); const l = still.get(key) || []; l.push([r[k + 2], i, x, z, out.r, o]); still.set(key, l); continue; }
      this.offset.set('t' + i, 0); this.vehicle(this.trac, x, z, out.r, i % 9 === 0 ? '#e6e4dc' : '#d9a233', o);
    }
    for (const l of still.values()) { l.sort((p, q) => p[0] - q[0]); l.forEach(([, i, x, z, rr, o], n) => { const s = this.queueShift('t' + i, n * 17.5, jump, dt); const c = Math.cos(rr), q = Math.sin(rr); this.vehicle(this.trac, x - c * s + (n === 0 ? 1.5 * c : 0), z + q * s, rr, i % 9 === 0 ? '#e6e4dc' : '#d9a233', o); }); }
  }
  lorries(t, jump, dt) {
    const T = this.tape, L = this.L, out = { x: 0, z: 0, r: 0 }, wait = [], still = new Map(), W = ['#e9e7df', '#b9c1c4', '#8a3c2c', '#2c4a5e', '#d2c9b2', '#4c5b55', '#c99a3a'];
    for (const i of T.lorries()) {
      const k = T.rec.trucks[i]; if (t < k.arr || (k.exit !== undefined && t > k.exit + 200)) continue;
      const box = T.boxes[k.box], st = T.state, has = st[k.box * 5] === 3 && st[k.box * 5 + 1] === k.i, o = has ? box : null, col = W[k.color];
      if (k.svc === undefined || t < k.svc) { wait.push([k, o, col]); continue; }
      let j = 0; while (j + 4 < k.legs.length && k.legs[j + 4] <= t) j += 4;
      if (!k.legs.length || t < k.legs[0]) { this.vehicle(this.lor, L.gateInX - 13 + (k.i % this.cfg.gateIn) * 5, L.gateZ + 4, Math.PI / 2, col, o); continue; }
      const lane = L.gateInX - 13 + (k.i % this.cfg.gateIn) * 5;
      const [Pp, a, b] = T.path(k.legs[j + 2]), u = Math.min(1, (t - k.legs[j]) / (k.legs[j + 1] - k.legs[j])); out.r = this.hd?.get(k.i) ?? Math.PI / 2; along(Pp, a, b, u, out); (this.hd ||= new Map()).set(k.i, out.r); let { x, z } = out;
      if (j === 0) { const f = Math.max(0, 1 - Math.abs(z - L.gateZ) / 40); x += (lane - L.gateInX) * f; }
      if (k.exit !== undefined && t > k.exit) { const d = (t - k.exit) * 8, r = -Math.PI / 2; this.vehicle(this.lor, L.gateOutX - 11 + (k.i % this.cfg.gateOut) * 5, L.gateZ + 4 + d, r, col, st[k.box * 5] === 5 && k.kind === 0 ? box : null); continue; }
      if (u >= 1) { const key = Math.round(x / 6) + ',' + Math.round(z), l = still.get(key) || []; l.push([k.legs[j + 1], k.i, x, z, out.r, o, col]); still.set(key, l); continue; }
      this.vehicle(this.lor, x, z, out.r, col, o);
    }
    for (const l of still.values()) { l.sort((p, q) => p[0] - q[0]); l.forEach(([, i, x, z, rr, o, col], n) => { const s = this.queueShift('l' + i, n * 19, jump, dt), c = Math.cos(rr), q = Math.sin(rr), side = Math.abs(z - L.gateZ) < 3 ? 0 : 2.6; this.vehicle(this.lor, x - c * s, z + q * s + side * 0, rr, col, o); }); }
    wait.sort((p, q) => p[0].arr - q[0].arr); const n = this.cfg.gateIn; this.queueLen = wait.length;
    wait.forEach(([k, o, col], i) => { const lane = i % n, deep = Math.floor(i / n), s = this.queueShift('q' + k.i, 14 + deep * 19, jump, dt); const bend = L.gateZ + 68; const z = L.gateZ + s; if (z < bend) this.vehicle(this.lor, L.gateInX - 13 + lane * 5, z, Math.PI / 2, col, o); else this.vehicle(this.lor, L.gateInX + 25 + (z - bend) + lane * 3, bend + 4 - lane * 1.5 + (lane % 2) * 3, Math.PI, col, o); });
    if (this.offset.size > 5000) this.offset.clear();
  }

  // ---- trains ----
  trains(t) {
    const T = this.tape, L = this.L;
    for (const tr of T.rec.trains) {
      const lead = 900; if (t < tr.arr - lead || t > tr.dep + lead) continue;
      let off = 0; if (t < tr.arr) off = -(1 - ease((t - tr.arr + lead) / lead)) * 1500; else if (t > tr.dep) off = -(((t - tr.dep) / lead) ** 2) * 1500;
      const n = this.cfg.trainBoxes, w = L.railLen / n, on = new Map(); tr.on.forEach((id, k) => on.set(k, id)); const un = tr.on.length; for (let i = 0; i < tr.log.length; i += 4) { if (tr.log[i] > t) break; if (tr.log[i + 2] < 0) { for (const [k, id] of on) if (id === tr.log[i + 3]) on.delete(k); } else on.set(100 + tr.log[i + 1], tr.log[i + 3]); }
      this.loco.setMatrixAt(this.loco.count++, at(L.railX0 - 14 + off, 0, L.railZ, 0));
      for (let k = 0; k < n; k++) { const x = L.railX0 + (k + 0.5) * w + off; if (this.wagon.count < 60) this.wagon.setMatrixAt(this.wagon.count++, at(x, 0, L.railZ)); const id = on.get(k) ?? on.get(100 + k); if (id !== undefined) this.carry(T.boxes[id], x, 1.25, L.railZ, 0); }
    }
  }
  recolor(fn) { this.paint = fn; this.redraw = true; }
  // which box is under the pointer
  pick(ray) {
    const list = [this.mv40, this.mv20]; for (const K of this.blocks) list.push(K.m40, K.m20);
    for (const m of [this.mv40, this.mv20]) m.computeBoundingSphere();
    const hit = ray.intersectObjects(list, false)[0]; const cr = ray.intersectObjects([this.sts, this.boom, this.trol, this.rtg, this.rtgT].map((m) => (m.computeBoundingSphere(), m)), false)[0]; const sh = ray.intersectObjects([...this.ships.values()].filter((g) => g.g.visible).map((g) => g.g), true)[0];
    const best = [hit && { d: hit.distance, kind: 'box', id: hit.object.ids[hit.instanceId] }, cr && { d: cr.distance, kind: cr.object === this.sts || cr.object === this.boom || cr.object === this.trol ? 'crane' : 'yardcrane', id: cr.instanceId, cab: cr.object === this.trol || cr.object === this.rtgT }, sh && { d: sh.distance, kind: 'ship', id: [...this.ships].find(([, g]) => g.g === sh.object.parent)?.[0] }].filter(Boolean).sort((a, b) => a.d - b.d)[0];
    return best && best.id >= 0 ? best : null;
  }
}
