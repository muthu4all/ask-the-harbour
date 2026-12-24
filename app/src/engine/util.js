// Small deterministic helpers. Nothing here touches the clock, the network or Math.random.

export function rng(seed) {
  let a = seed >>> 0 || 1;
  const f = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.range = (lo, hi) => lo + (hi - lo) * f();
  f.int = (lo, hi) => Math.floor(lo + (hi - lo + 1) * f());
  f.pick = (arr) => arr[Math.floor(f() * arr.length)];
  f.normal = () => {
    const u = 1 - f(), v = f();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  // Mean m with a right tail: most moves are near the mean, a few take much longer.
  f.around = (m, spread = 0.18) => m * Math.exp(spread * f.normal() - (spread * spread) / 2);
  f.weighted = (pairs) => {
    let s = 0;
    for (const p of pairs) s += p[1];
    let u = f() * s;
    for (const p of pairs) if ((u -= p[1]) <= 0) return p[0];
    return pairs[pairs.length - 1][0];
  };
  return f;
}

// Binary heap ordered by time, then by insertion, so equal times never depend on the heap's shape.
export class Heap {
  constructor() { this.t = []; this.s = []; this.f = []; this.n = 0; this.seq = 0; }
  push(t, fn) {
    let i = this.n++;
    const s = this.seq++, T = this.t, S = this.s, F = this.f;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (T[p] < t || (T[p] === t && S[p] < s)) break;
      T[i] = T[p]; S[i] = S[p]; F[i] = F[p]; i = p;
    }
    T[i] = t; S[i] = s; F[i] = fn;
  }
  peek() { return this.n ? this.t[0] : Infinity; }
  pop() {
    const T = this.t, S = this.s, F = this.f;
    const top = F[0];
    const n = --this.n;
    const t = T[n], s = S[n], f = F[n];
    T.length = S.length = F.length = n;
    if (n) {
      let i = 0;
      for (;;) {
        let c = 2 * i + 1;
        if (c >= n) break;
        if (c + 1 < n && (T[c + 1] < T[c] || (T[c + 1] === T[c] && S[c + 1] < S[c]))) c++;
        if (T[c] > t || (T[c] === t && S[c] > s)) break;
        T[i] = T[c]; S[i] = S[c]; F[i] = F[c]; i = c;
      }
      T[i] = t; S[i] = s; F[i] = f;
    }
    return top;
  }
}

// ISO 6346 container numbers: 4 letters, 6 digits, 1 check digit.
const LV = {};
{
  let v = 10;
  for (const ch of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
    if (v % 11 === 0) v++;
    LV[ch] = v++;
  }
}
export function isoCheckDigit(first10) {
  let sum = 0;
  for (let i = 0; i < 10; i++) {
    const c = first10.charCodeAt(i);
    sum += (c > 64 ? LV[first10[i]] : c - 48) << i;
  }
  return (sum % 11) % 10;
}
export function isoNumber(owner, serial) {
  const s = owner + 'U' + String(serial).padStart(6, '0');
  return s + isoCheckDigit(s);
}

export const quantile = (sorted, q) => {
  if (!sorted.length) return 0;
  const p = (sorted.length - 1) * q, i = Math.floor(p);
  return sorted[i] + (sorted[Math.min(i + 1, sorted.length - 1)] - sorted[i]) * (p - i);
};
export const mean = (a) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0);
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
