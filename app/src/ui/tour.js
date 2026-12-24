// The opening and the two-minute tour. Every step drives the real tools; nothing here is a film.
import { VIEWS } from '../app/stage.js';
import { ask, leaves } from './panels.js';
import { clock } from '../app/facts.js';
const $ = (s) => document.querySelector(s), H = 3600;
export class Tour {
  constructor(A) { this.A = A; this.i = -1; }
  intro() {
    const A = this.A, e = $('#intro'); this.on = 'intro'; this.hideNames = true; e.classList.remove('hide'); $('#bottom').classList.add('hide'); $('#rail').classList.add('hide');
    e.innerHTML = `<div class="in"><h1>Ask the Harbour</h1><p>A working twin of a harbour. Twelve thousand boxes, ten cranes and one storm on its way. Rehearse what comes next, and ask it anything. Some things it will not tell you.</p><div class="f"><button class="btn go" data-do="tour">Show me, in two minutes</button><button class="btn" data-do="explore">Let me explore</button></div></div>`;
    A.t = 6.35 * H; A.speed = 60; Object.assign(A.stage.c, { x: 430, z: 40, yaw: 3.95, pitch: 0.12, dist: 560 }); A.stage.fly({ x: 560, z: 50, yaw: 3.55, pitch: 0.2, dist: 760 }, 24000);
    const n = $('#intro p'); n.textContent = n.textContent.replace('Twelve thousand', words(A.live.run.stock));
  }
  leave() { const e = $('#intro'); e.style.opacity = 0; setTimeout(() => e.classList.add('hide'), 600); this.on = null; this.hideNames = false; $('#bottom').classList.remove('hide'); $('#rail').classList.remove('hide'); }
  explore() { this.leave(); this.A.stage.fly(VIEWS.sea); this.A.ui(); }
  async start() { const A = this.A; if (this.on === 'intro') this.leave(); if (A.twins.on) A.twins.close(); A.tool = null; A.setLayer('none'); A.reh = null; A.showing = 'live'; if (A.decisions.length) await A.reset(); this.go(0); }
  get steps() {
    const A = this.A, S = A.stage; return [
      { h: 'Every box has a twin', p: 'This harbour is a live record of itself: each box, crane, lorry and cable, where it is, and what should happen next.', do: () => { A.t = 7 * H; A.speed = 300; S.letGo(); A.select(-1, false); S.fly({ x: 600, z: 40, yaw: 3.45, pitch: 0.2, dist: 560 }, 4000); } },
      { h: 'One of them is medicine', p: () => `It is for a small town. The forecast has it ashore after midnight, too late for tomorrow’s lorry, so it leaves on ${clock(leaves(A.live, A.hero) || 72 * H).toLowerCase()}. Follow the pointer.`, do: () => { A.t = 32.5 * H; A.speed = 60; A.select(A.hero); S.fly({ dist: 150, pitch: 0.4, yaw: 3.7 }, 3500); } },
      { h: 'Tomorrow, eight in the morning', p: 'Wind above 18 metres a second. The cranes lift their arms and wait. Ships queue behind them.', do: () => { S.letGo(); A.t = 36.5 * H; A.speed = 300; S.fly({ ...VIEWS.sea, dist: 620, yaw: 3.85, pitch: 0.13 }, 3000); } },
      { h: 'So rehearse it today', p: 'Back to eight o’clock this morning. The planner is trying over a hundred futures now, and will mark its best ideas on futures it has never seen.', do: () => { A.t = 8 * H; A.speed = 0; A.tool = 'plan'; A.panel(); S.fly({ x: 640, z: 120, yaw: 3.6, pitch: 0.5, dist: 700 }); return this.plan(); }, wait: true },
      { h: 'Three plans, and who pays', p: () => { const p = A.lastPlan?.plans[0]; return p ? `The strongest cuts the port’s total trouble by about ${(p.gain * 100).toFixed(0)}%. Look at the red bars: it does so by sending more lorries past homes at night. Every plan here must name its losers.` : 'Every plan must name its losers.'; }, do: async () => { A.tool = 'plan'; await this.use('port'); A.t = 14 * H; A.speed = 300; A.tool = 'plan'; A.panel(); S.fly({ ...VIEWS.quay, dist: 340 }); } },
      { h: 'A quieter plan', p: () => { const r = A.lastPlan, p = r?.plans.find((v) => v.id === 'quiet'), w = r?.watch; return `This one adds no night lorries, and the gain is smaller. ${w && p ? `The medicine is away before the storm in ${p.away} of ${p.of} futures it had not seen, against ${w.away} of ${p.of} if nothing changes. ` : ''}Which plan is right is a human decision, so the screen does not choose.`; }, do: async () => { await this.use('quiet'); A.tool = 'find'; const v = leaves(A.reh, A.hero); A.t = (v || 30 * H) - 700; A.speed = 60; A.select(A.hero); A.panel(); S.fly({ dist: 90, pitch: 0.3 }); } },
      { h: 'Now you are the visitor', p: 'You have a good reason: the storm is close and a driver may be in danger. You ask for a list of everybody who came here last month.', do: async () => { S.letGo(); A.role = 'minister'; A.purpose = 'safety'; A.tool = 'ask'; A.speed = 0; A.panel(); S.fly(VIEWS.gate); await new Promise((r) => setTimeout(r, S.still ? 0 : 2600)); if (this.i === 6) await ask(A, 'H-90'); } },
      { h: 'It says no, and writes down that you asked', p: 'The answer would describe people, not things. The refusal is part of the design. A harbour that could tell you that could tell anybody.', do: () => {} },
      { h: 'The same idea fits a house', p: 'A house, a shop, a lorry, a factory: each can answer a fair question without handing over its life. Homes come last, and only if their people choose.', do: () => { A.twins.open('house'); } },
      { h: 'It is yours now', p: 'Break something, change a law, or walk through the year 2036. Nothing you do here can hurt anybody. That is the point of a rehearsal.', do: () => { A.twins.close(); A.tool = null; A.drop(); A.select(-1, false); A.t = 8 * H; A.speed = 60; A.panel(); S.fly(VIEWS.sea); }, last: true },
    ];
  }
  plan() { const A = this.A; return A.plan(true).then((r) => { r.key = A.planKey(); A.lastPlan = r; if (this.on === 'tour') A.panel(); }); }
  async use(id) { const A = this.A; if (!A.lastPlan) { A.t = 8 * H; await this.plan(); } const p = A.lastPlan.plans.find((v) => v.id === id) || A.lastPlan.plans[0]; A.reh = null; A.showing = 'live'; A.t = A.lastPlan.now; await A.rehearse(p.name, {}, p.set, { planId: p.id }); }
  async go(i) {
    this.i = i; this.on = 'tour'; const st = this.steps, s = st[i], c = $('#cap'); if (!s) return this.end(); c.classList.remove('hide'); $('#bottom').classList.toggle('hide', innerWidth < 820);
    const draw = (ready) => { c.innerHTML = `<h2>${s.h}</h2><p>${typeof s.p === 'function' ? s.p() : s.p}</p><div class="f"><div class="dots" aria-hidden="true">${st.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div>${s.last ? '' : '<button class="btn small" data-tour="end">Leave the tour</button>'}<button class="btn go" data-tour="${s.last ? 'end' : 'next'}" ${ready ? '' : 'disabled'}>${s.last ? 'Start exploring' : ready ? 'Next' : 'Working'}</button></div>`; for (const b of c.querySelectorAll('[data-tour]')) b.onclick = () => (b.dataset.tour === 'next' ? this.go(i + 1) : this.end()); };
    draw(false); try { await s.do(); } catch (e) { console.error(e); } if (this.i === i && this.on === 'tour') { draw(true); this.A.ui(); if (!matchMedia('(pointer:coarse)').matches) c.querySelector('.go')?.focus({ preventScroll: true }); }
  }
  end() { this.on = null; this.i = -1; $('#cap').classList.add('hide'); $('#bottom').classList.remove('hide'); if (this.A.twins.on) this.A.twins.close(); this.A.ui(); }
  tick() {}
}
const words = (n) => ({ 5: 'Five thousand', 6: 'Six thousand', 7: 'Seven thousand', 8: 'Eight thousand', 9: 'Nine thousand', 10: 'Ten thousand', 11: 'Eleven thousand', 12: 'Twelve thousand' })[Math.round(n / 1000)] || 'Thousands of';
