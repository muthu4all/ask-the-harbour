// Seventy-two hours on one strip: ships at their berths, the storm, the nights and the decisions. Drag to move through time.
import { H } from '../engine/world.js';
export class Timeline {
  constructor(el, onSeek) {
    this.el = el; this.c = el.querySelector('canvas'); this.x = this.c.getContext('2d'); let down = false; const at = (e) => { const b = this.c.getBoundingClientRect(); onSeek(Math.max(0, Math.min(72, ((e.clientX - b.left) / b.width) * 72)) * H); };
    this.c.addEventListener('pointerdown', (e) => { down = true; try { this.c.setPointerCapture(e.pointerId); } catch {} at(e); }); this.c.addEventListener('pointermove', (e) => down && at(e)); this.c.addEventListener('pointerup', () => (down = false)); this.c.addEventListener('pointercancel', () => (down = false));
    this.c.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1, PageDown: 6, PageUp: -6 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); onSeek(Math.max(0, Math.min(72, this.t / H + d)) * H); } });
  }
  draw(run, t, { marks = [], from = null, other = null } = {}) {
    this.t = t; const d = Math.min(2, devicePixelRatio || 1), W = this.c.clientWidth, h = this.c.clientHeight; if (!W) return; if (this.c.width !== Math.round(W * d) || this.c.height !== Math.round(h * d)) { this.c.width = W * d; this.c.height = h * d; }
    const x = this.x, css = getComputedStyle(document.body), v = (k) => css.getPropertyValue(k).trim(), X = (s) => (s / (72 * H)) * W, ink = v('--ink'), mut = v('--ink2'), mag = v('--mag'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, h); x.font = '11px "B612",sans-serif'; x.textBaseline = 'middle';
    const top = 13, lanes = run.cfg.berths, lh = (h - top - 1) / lanes;
    x.fillStyle = v('--shade'); for (let k = 0; k < 4; k++) { const a = Math.max(0, k * 24 - 5.3), b = Math.min(72, k * 24 + 6.2); if (a < 72) x.fillRect(X(a * H), top, X((b - a) * H), h - top); }
    if (run.cfg.storm) { const { from: a, to: b } = run.cfg.storm; x.save(); x.beginPath(); x.rect(X(a * H), top, X((b - a) * H), h - top); x.clip(); x.fillStyle = v('--blue'); x.globalAlpha = 0.2; x.fillRect(X(a * H), top, X((b - a) * H), h - top); x.globalAlpha = 0.5; x.strokeStyle = v('--blue'); x.lineWidth = 1; for (let i = X(a * H) - 80; i < X(b * H) + 10; i += 9) { x.beginPath(); x.moveTo(i, h); x.lineTo(i + 46, top); x.stroke(); } x.restore(); x.globalAlpha = 1; }
    for (const s of run.ships) {
      if (s.in === undefined) continue; const lane = Math.min(lanes - 1, Math.floor((s.x / run.L.quayLen) * lanes)), a = X(Math.max(0, s.in)), b = X(Math.min(72 * H, s.out ?? 72 * H)), y = top + lane * lh + 1.5; if (b <= 0 || a > W) continue;
      x.fillStyle = s.cls === 'L' ? '#2C6487' : s.cls === 'M' ? '#1F6A5C' : '#7a6640'; x.globalAlpha = s.in > t ? 0.62 : 0.95; x.fillRect(a, y, Math.max(2, b - a - 1), lh - 3); x.globalAlpha = 1; if (b - a > 40 && lh > 9) { x.save(); x.beginPath(); x.rect(a, y, b - a - 4, lh); x.clip(); x.fillStyle = '#fff'; x.fillText(s.name, a + 5, y + (lh - 3) / 2 + 0.5); x.restore(); }
    }
    x.fillStyle = mut; for (let k = 0; k <= 72; k += W < 600 ? 12 : 6) { const p = X(k * H), day = k % 24 === 0; x.fillStyle = day ? ink : mut; x.fillRect(p, day ? 0 : 8, 1, day ? h : 5); if (k < 72) x.fillText(day ? `Day ${k / 24 + 1}` : `${k % 24}:00`, p + 4, 6); }
    for (const m of marks) { const p = X(m.t); x.fillStyle = m.reh ? mag : ink; x.beginPath(); x.moveTo(p, top + 7); x.lineTo(p - 5, top - 1); x.lineTo(p + 5, top - 1); x.fill(); x.fillRect(p - 0.5, top, 1, h - top); }
    if (from !== null) { x.strokeStyle = mag; x.setLineDash([5, 4]); x.lineWidth = 2; x.strokeRect(X(from), top, W - X(from) - 1, h - top - 1); x.setLineDash([]); }
    const p = X(t); x.fillStyle = v('--red'); x.fillRect(p - 1.25, 0, 2.5, h); x.beginPath(); x.arc(p, 6, 5, 0, 7); x.fill();
    this.c.setAttribute('aria-valuemin', 0); this.c.setAttribute('aria-valuemax', 72); this.c.setAttribute('aria-valuenow', Math.round(t / H));
  }
}
