// «Fly»: selbst sinken. Der Rechenkern läuft in Schritten von einer Sekunde mit den Befehlen aus dem Menü; am Ende wird mit dem
// Leerlaufprofil verglichen, das am richtigen Punkt beginnt.
const GAME = { o: { tw: 0 }, st: null, pr: null, tod: 0, over: false, c: null, n: 0, show: false, rnd: rng((Date.now() & 0xffff) + 11) };
const pick1 = a => a[Math.floor(GAME.rnd() * a.length)];
function newGame(o) {
  o = GAME.o = o || { fl: pick1([290, 310, 330, 350, 370, 390]), cas: 300, m: pick1([60, 64, 68, 72, 76]), w: pick1([-40, -20, 0, 0, 20, 40]), ai: 0, rt: 'std' }; o.tw = o.w; o.rt = 'std'; o.high = o.low = '';
  const pr = GAME.pr = profile(o); o.lead = o.lead || 26 + GAME.rnd() * 16; o.s0 = RT.std.L - Math.min(RT.std.L - 1, pr.tod + o.lead); GAME.st = newState(o); GAME.st.gs = GAME.st.tas + windAt(o.tw, GAME.st.h); GAME.tod = 0; GAME.over = false; GAME.c = { m: 'lvl', vs: 1000, cas: 300, sb: 0, gear: 0 }; GAME.n++; GAME.res = null; GAME.run = false; GAME.cas0 = 300; callMsg = null;
  const R = newSeries({ ...o, tod: 0 }, pr); push(R, GAME.st, R.o, pr); step(GAME.st, GAME.c, o, pr, 1); push(R, GAME.st, R.o, pr); FL = R; FL_KEY = 'game'; S.t = 0; S.said = {}; flHooks.forEach(f => f(R)); acUpdate();
}
function gameStep() {
  const G = GAME, R = FL; while (!G.over && R.n - 1 < S.t + 1) { step(G.st, G.c, G.o, G.pr, 1); push(R, G.st, R.o, G.pr); if (G.st.done || R.n > 6000 || !G.tod && R.D[R.n - 1] < 45) { G.over = true; G.res = gameRes(); G.n++; } }
}
function gameRes() {
  const G = GAME, r = report(FL), ideal = report(fly({ ...G.o, high: 'none', low: 'vs' })), p = plan({ fl: G.o.fl, alt: ELEV, dv: 110, w: G.o.w * WAVG }), late = !G.tod; let sb = 0; for (const x of FL.A.sb) sb += x ? 1 : 0;
  return { late, ok: !FL.go && !late, tod: G.tod, best: G.pr.tod, rule: p.sum, sb, fuel: late ? 0 : r.fuel - ideal.fuel, gate: FL.gate };
}
function gameCmd(k, v) {
  const c = GAME.c; if (GAME.over || !c) return;
  if (k === 'go' && !GAME.run) { GAME.run = true; S.rate = 10; }
  else if (k === 'go') { if (!GAME.tod) { S.rate = 20; GAME.tod = S.ac.d; c.m = 'idle'; say('green', Math.round(S.ac.d) + ' NM to go', 'Top of descent'); } } else if (k === 'm') { if (GAME.tod) c.m = v; } else if (k === 'cas') { c.cas = +v; if (S.ac.d > GAME.pr.tod - 25) GAME.cas0 = +v; } else if (k === 'sb') c.sb = c.sb ? 0 : 1; else if (k === 'gear') c.gear = c.gear ? 0 : 1;
  if (k === 'go') GAME.n++; S.play = true; syncUi();
}
const showPlan = () => S.mode === 'game' ? GAME.show || GAME.over : S.plan;
