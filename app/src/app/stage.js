// The window onto the harbour: drawing, camera and pointer. It holds itself back on purpose, so that no graphics card is ever run flat out.
import * as THREE from 'three';
import { Env, uniforms } from '../view/env.js';
import { World } from '../view/world3d.js';
import { windAt } from '../engine/sim.js';
import { clamp } from '../engine/util.js';

const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2), lerp = (a, b, u) => a + (b - a) * u;
export const VIEWS = {
  sea: { x: 520, z: 60, yaw: 3.72, pitch: 0.17, dist: 700 }, quay: { x: 560, z: 14, yaw: 4.05, pitch: 0.16, dist: 230 }, yard: { x: 620, z: 140, yaw: 3.5, pitch: 0.42, dist: 330 },
  gate: { x: 905, z: 318, yaw: 4.05, pitch: 0.36, dist: 270 }, town: { x: 700, z: 180, yaw: 0.35, pitch: 0.24, dist: 900 }, above: { x: 650, z: 130, yaw: Math.PI, pitch: 1.25, dist: 1250 },
};
export class Stage {
  constructor(el, { still = false, scale = 0, calm = false } = {}) {
    this.el = el; this.still = still; this.calm = calm;
    const r = (this.r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: still, powerPreference: 'default' }));
    r.shadowMap.enabled = !calm; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false; r.toneMapping = THREE.ACESFilmicToneMapping; el.append(r.domElement);
    this.maxPR = scale || Math.min(devicePixelRatio || 1, matchMedia('(pointer:coarse)').matches ? 1.1 : 1.25); this.pr = this.maxPR; this.minPR = Math.min(0.6, this.maxPR);
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(32, 1, 1, 20000); this.env = new Env(r, this.scene); this.world = new World(this.scene);
    this.c = { ...VIEWS.sea }; this.go = null; this.shift = 0; this.wantShift = 0; this.lastDraw = 0; this.lastShadow = 0; this.busy = 0; this.frames = 0; this.slow = 0; this.fast = 0;
    this.makeRain(); this.pointer(); addEventListener('resize', () => this.size()); this.size();
  }
  size() { const w = this.el.clientWidth || innerWidth, h = this.el.clientHeight || innerHeight; this.w = w; this.h = h; this.r.setPixelRatio(this.pr); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w < h ? 46 : 32; this.wake(); }
  wake(ms = 700) { this.awake = Math.max(this.awake || 0, performance.now() + ms); }
  // ---- camera ----
  fly(v, ms = 2200) { const a = { ...this.c }, b = { ...this.c, ...v }; while (b.yaw - a.yaw > Math.PI) b.yaw -= 2 * Math.PI; while (b.yaw - a.yaw < -Math.PI) b.yaw += 2 * Math.PI; this.go = { a, b, t0: performance.now(), ms: this.still || matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : ms }; this.wake(ms + 400); }
  follow(id, dist = 95) { this.world.follow = this.world.hot = id; this.following = id; this.world.redraw = true; if (id >= 0) { this.fly({ dist, pitch: 0.36 }, 1800); } this.wake(3000); }
  place(now, dt) {
    const c = this.c;
    if (this.go) { const u = clamp((now - this.go.t0) / this.go.ms, 0, 1), e = ease(u), { a, b } = this.go; for (const k of ['x', 'z', 'yaw', 'pitch']) c[k] = lerp(a[k], b[k], e); c.dist = Math.exp(lerp(Math.log(a.dist), Math.log(b.dist), e)) * (1 + Math.sin(e * Math.PI) * Math.min(0.22, Math.hypot(a.x - b.x, a.z - b.z) / 4000)); if (u >= 1) this.go = null; }
    const f = this.following >= 0 && this.world.followAt; let y = 10 * clamp(c.dist / 500, 0.2, 1);
    if (f) { const k = this.still ? 1 : Math.min(1, dt * 3.2); if (this.go) { this.go.b.x = f.x; this.go.b.z = f.z; } else { c.x += (f.x - c.x) * k; c.z += (f.z - c.z) * k; } this.fy = (this.fy ?? y) + (f.y - (this.fy ?? y)) * k; y = this.fy; } else this.fy = undefined;
    c.x = clamp(c.x, -500, 2100); c.z = clamp(c.z, -900, 1300); c.dist = clamp(c.dist, 26, 2600); c.pitch = clamp(c.pitch, 0.04, 1.45);
    const h = Math.cos(c.pitch) * c.dist; this.target = new THREE.Vector3(c.x, y, c.z);
    this.cam.position.set(c.x + Math.sin(c.yaw) * h, Math.max(3.5, y + Math.sin(c.pitch) * c.dist), c.z + Math.cos(c.yaw) * h);
    this.shift += (this.wantShift - this.shift) * (this.still ? 1 : Math.min(1, dt * 4)); if (Math.abs(this.shift) > 1 && this.w > 820) this.cam.setViewOffset(this.w, this.h, this.shift, 0, this.w, this.h); else this.cam.clearViewOffset();
    this.cam.near = Math.max(1, c.dist * 0.02); this.cam.lookAt(this.target); this.cam.updateProjectionMatrix();
  }
  pointer() {
    const el = this.r.domElement, pts = new Map(); let moved = 0, pinch = 0; el.style.touchAction = 'none';
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('pointerdown', (e) => { try { el.setPointerCapture(e.pointerId); } catch {} pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; pinch = 0; this.go = null; });
    el.addEventListener('pointermove', (e) => {
      const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy); const c = this.c;
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) c.dist *= pinch / d; pinch = d; this.pan(dx / 2, dy / 2); }
      else if (e.buttons & 2 || e.shiftKey) this.pan(dx, dy); else { c.yaw -= dx * 0.0045; c.pitch += dy * 0.0036; }
      this.wake();
    });
    const up = (e) => { const had = pts.delete(e.pointerId); if (had && moved < 6 && e.type === 'pointerup' && this.onPick) this.onPick(this.pick(e.clientX, e.clientY), e); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', (e) => { e.preventDefault(); this.go = null; this.c.dist *= Math.exp(clamp(e.deltaY, -160, 160) * 0.0011); this.wake(); }, { passive: false });
  }
  pan(dx, dy) { const c = this.c, k = (c.dist * 1.15) / this.h, s = Math.sin(c.yaw), q = Math.cos(c.yaw); if (this.following >= 0) this.letGo(); c.x += (-dx * q - dy * s) * k; c.z += (dx * s - dy * q) * k; this.wake(); }
  letGo() { this.following = -1; this.world.follow = -1; this.onLetGo && this.onLetGo(); }
  key(k) { const c = this.c, m = { ArrowLeft: () => (c.yaw -= 0.09), ArrowRight: () => (c.yaw += 0.09), ArrowUp: () => (c.pitch += 0.05), ArrowDown: () => (c.pitch -= 0.05), '+': () => (c.dist *= 0.88), '=': () => (c.dist *= 0.88), '-': () => (c.dist *= 1.14), w: () => this.pan(0, 60), s: () => this.pan(0, -60), a: () => this.pan(60, 0), d: () => this.pan(-60, 0) }[k]; if (!m) return false; this.go = null; m(); this.wake(); return true; }
  pick(x, y) { const b = this.r.domElement.getBoundingClientRect(), ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(((x - b.left) / b.width) * 2 - 1, -((y - b.top) / b.height) * 2 + 1), this.cam); return this.world.pick(ray); }
  toScreen(x, y, z) { const v = new THREE.Vector3(x, y, z).project(this.cam); return v.z > 1 ? null : [((v.x + 1) / 2) * this.w, ((1 - v.y) / 2) * this.h]; }
  // ---- rain ----
  makeRain() {
    const n = 1500, p = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const x = Math.random() * 120 - 60, y = Math.random() * 70, z = Math.random() * 120 - 60; p.set([x, y, z, x + 0.9, y + 2.6, z], i * 6); }
    this.rain = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(p, 3)), new THREE.LineBasicMaterial({ color: '#c6d2d8', transparent: true, opacity: 0, depthWrite: false })); this.rain.frustumCulled = false; this.rain.visible = false; this.scene.add(this.rain);
  }
  // ---- one frame ----
  frame(now, t, run, moving, dt) {
    if (document.hidden) return false;
    const live = moving || this.go || now < (this.awake || 0) || this.following >= 0, gap = this.calm ? 300 : live ? 1000 / 40 : 1000 / 4;              // never more than 40 pictures a second; four when nothing happens
    if (!this.still && now - this.lastDraw < gap - 2) return false;
    const spent = now - this.lastDraw; this.lastDraw = now; const T0 = performance.now(), wind = windAt(run.cfg, t), storm = clamp((wind - 11) / 11, 0, 1), h = (((t / 3600) % 24) + 24) % 24;
    uniforms.uTime.value = (uniforms.uTime.value + Math.min(0.1, dt) * 1) % 5000; this.storm = storm; this.wind = wind; this.hour = h;
    this.place(now, dt); this.env.set(h, storm, wind, this.target, this.c.dist * 0.72, now); this.world.update(t, now / 1000, Math.min(0.1, dt)); this.world.port.userData.services && this.services(now);
    this.rain.visible = storm > 0.35 && !uniforms.uXray.value; if (this.rain.visible) { this.rain.material.opacity = 0.34 * storm; const q = this.cam.position; this.rain.position.set(q.x, q.y - 35 - ((now * 0.045) % 20), q.z); }
    if (now - this.lastShadow > (this.go ? 60 : 90) || this.still) { this.r.shadowMap.needsUpdate = true; this.lastShadow = now; }
    if (!this.calm || this.frames < 2 || now - (this.calmAt || 0) > 3000) { this.r.render(this.scene, this.cam); this.calmAt = now; } this.frames++;
    // too slow for this machine: draw fewer dots. Comfortable for a good while: draw a few more.
    if (live && !this.still && !this.calm && this.frames > 20) { if (spent > 62 && spent < 900) { this.slow++; this.fast = 0; } else if (spent < 34) { this.fast++; this.slow = Math.max(0, this.slow - 0.2); } if (this.slow > 14 && this.pr > this.minPR) { this.pr = Math.max(this.minPR, this.pr * 0.82); this.slow = 0; this.size(); } else if (this.fast > 600 && this.pr < this.maxPR) { this.pr = Math.min(this.maxPR, this.pr * 1.1); this.fast = 0; this.size(); } }
    this.cost = performance.now() - T0; return true;
  }
  services(now) { for (const m of this.world.port.userData.services.userData.flow) m.offset.x = -(now * m.userData.v) % 1; }
}
