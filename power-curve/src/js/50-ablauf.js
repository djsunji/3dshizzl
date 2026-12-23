// Ablauf: Vorführung durch den Piloten, Flug von Hand (Knüppel, Schubhebel, Klappen), waagrechter Flug mit den Reglern, Hinweise und Urteil.
let SIM = null, PIL = null, res = null, U = null;
const cur = () => SIM, userFly = () => S.mode === 'fly' && S.who === 'user', inHand = () => userFly() && U && U.on && S.phase === 'fly';
// Aufgaben für die Hand: t0 = Übernahme nach so vielen Sekunden, end = Ende, vt = Fahrt, ini für eigene Anfänge
const TASK = {
  hold: { n: 'Slow flight', t0: 1.5, end: 95, vt: 52, ini: () => ({ ac: 'c172', kt: 68, ft: 3000, cf: 1 }) },
  sink: { t0: 3, end: 60, vt: 65 }, mush: { t0: 4, end: 60, vt: 62 }, decay: { t0: 1, end: 70, vt: 140 },
};
function reset() {
  res = null; S.t = 0; S.phase = 'fly'; ST.lever = 0; uiDirty = true; lastPanel = 0; acc = 0; recT = 0; const id = S.scn;
  if (id === 'hold') { SIM = newPlane(TASK.hold.ini()); SIM.scn = id; SIM.d = {}; SIM.rate = 1; } else SIM = startScn(id, userFly() ? 'ok' : S.tech);
  if (userFly() && id === 'mush') SIM.d.wait = true; PIL = newPilot(S.tech, SIM); SIM.hist = []; SIM.h0 = SIM.h; SIM.bank = 0; U = { on: false, t: 0, ok: 0, dev: 0, vMin: 999, hMin: 1e9 }; record(SIM);
}
function record(s) { s.hist.push({ t: S.t, kt: s.kt, h: (s.h - s.A.ha) / FT, lv: s.lever * 100, th: s.th / DEG, x: s.x, hm: s.h }); if (s.hist.length > 1500) s.hist.shift(); }
function demo(id, tech) { S.mode = 'fly'; S.who = 'demo'; S.scn = id; S.tech = tech || 'ok'; S.play = true; reset(); syncUi(); }
function hand(id) { S.mode = 'fly'; S.who = 'user'; S.scn = id; S.tech = 'ok'; S.play = true; reset(); syncUi(); }
function replay() { if (S.mode === 'bal') { S.play = true; syncUi(); } else if (S.who === 'user') hand(S.scn); else demo(S.scn, S.tech); }
function takeOver() {}

/* ---------- Waagrechter Flug: die Regler führen, das Bild folgt weich; freigegeben ändert der Schubüberschuss die Fahrt ---------- */
const BS = { v: null, sw: null, free: false, say: '' };
const balCfg = () => ({ ac: BAL.ac, m: BAL.m, cf: BAL.cf, h: BAL.h, bank: BAL.bank, eng: BAL.eng });
function balSet(o) {
  if (o.ac && o.ac !== BAL.ac) { const A = AC[o.ac]; Object.assign(BAL, { ac: o.ac, m: A.m, cf: 0, h: 1000, bank: 0, eng: A.eng, lv: -1, kt: o.ac === 'c172' ? 95 : 280 }); BS.v = null; }
  for (const k in o) if (k !== 'ac') BAL[k] = k === 'y' ? o[k] : +o[k]; BS.sw = null; BS.free = false;
}
const balStd = ac => { const y = BAL.y; BAL.ac = ''; balSet({ ac }); BAL.y = y; };
function balStr(t) { const o = {}; t.split(';').forEach(p => { const [k, v] = p.split('='); o[k] = v; }); return o; }
function balShow(o) { const nu = S.mode !== 'bal'; S.mode = 'bal'; S.phase = 'fly'; S.play = true; res = null; if (o) balSet(o); if (nu) { BS.v = null; S.t = 0; } syncUi(); }
// Fahrt langsam durchfahren (Schub immer passend) oder freigeben (Schub fest)
function sweep(a, b) { balShow({ lv: -1 }); BAL.kt = a; BS.sw = { a, b, t: 0 }; if (BS.v) BS.v.kt = a; }
function letGo() { if (BAL.lv < 0) BAL.lv = clamp(leverLevel(balCfg(), BAL.kt), 0, 1); balShow(); BS.sw = null; BS.free = true; syncUi(); }
const balRate = () => BAL.ac === 'a321' ? 15 : 5;
function balStep(dt) {
  const D = S.play ? dt * S.slow : 0, T_ = balCfg(), A = AC[T_.ac]; let vs = vStall(T_);
  if (BS.sw && D) { BS.sw.t += D; const u = clamp((BS.sw.t - 1.2) / 17, 0, 1); BAL.kt = lerp(BS.sw.a, BS.sw.b, u * u * (3 - 2 * u) * 0.35 + u * 0.65); if (u >= 1) { BS.sw = null; uiDirty = true; } }
  if (!BS.v || BS.v.ac !== T_.ac) { BS.v = Object.assign({ lv: 0 }, T_, { kt: BAL.kt }); BS.v.lv = BAL.lv < 0 ? clamp(leverLevel(T_, Math.max(BAL.kt, vs)), 0, 1) : BAL.lv; SIM = newPlane({ ac: T_.ac, kt: Math.max(BAL.kt, vs), ft: 1000 }); SIM.hist = []; }
  if (BS.free && D) { const df = thrust(T_, BS.v.lv, BAL.kt) - need(T_, Math.max(vs, BAL.kt)), a = df / T_.m / KT * Math.sqrt(sigAt(T_.h)); BAL.kt = clamp(BAL.kt + a * D * balRate(), vs, vEnd(T_)); if (BAL.kt <= vs + 0.01 && a < 0 || Math.abs(a) * balRate() < 0.05 || BAL.kt >= vEnd(T_)) { BS.free = false; uiDirty = true; syncUi(); } }
  const v = BS.v, k = dt ? 1 - Math.exp(-dt / 0.28) : 1; for (const q of ['m', 'cf', 'h', 'bank']) v[q] += (T_[q] - v[q]) * k; v.eng = T_.eng; v.kt += (BAL.kt - v.kt) * (BS.free || BS.sw ? 1 : k); v.lv += ((BAL.lv < 0 ? clamp(leverLevel(v, Math.max(v.kt, vStall(v))), 0, 1) : BAL.lv) - v.lv) * (BAL.lv < 0 ? 1 : k);
  const s = SIM, c = s.c; Object.assign(c, { ac: v.ac, m: v.m, cf: v.cf, h: v.h, bank: v.bank, eng: v.eng, ge: 1, slope: 0 }); vs = vStall(c); const kt = v.kt, f = fOf(A, v.cf), low = kt < vs - 0.4;
  s.kt = kt; s.V = tasOf(kt, v.h); s.f = f; s.dr = drag(c, Math.max(kt, vs)); s.lv = s.lever = v.lv; s.T = thrust(c, v.lv, kt); s.D = s.dr.d; s.n = 1 / Math.cos(v.bank * DEG); s.a = low ? aStall(A, f) : aFor(A, f, s.dr.cl); s.th = s.a; s.gam = 0; s.q = 0; s.vv = 0; s.vd = 0; s.bank = v.bank; s.buf = low ? 0.7 : smooth(vs * 1.06 - kt, 0, vs * 0.06) * 0.5; s.stalled = low; s.x += s.V * D; s.h = Math.max(BAL.ac === 'a321' ? 900 : 500, v.h * FT); s.scn = '';
}

/* ---------- Schritte ---------- */
const HS = 1 / 60; let acc = 0, recT = 0;
function advance(dt) {
  if (S.mode === 'bal') { stickStep(dt, { x: 0, y: 0 }); if (S.play) S.t += dt * S.slow; balStep(dt); return; }
  const s = SIM, hd = inHand(); stickStep(dt, hd ? null : { x: 0, y: PIL.y || 0 }); if (hd) ST.x = 0; if (!S.play) return; acc = Math.min(0.25 * s.rate, acc + dt * S.slow * s.rate);
  while (acc >= HS) {
    acc -= HS; S.t += HS; recT += HS; const h2 = inHand(); let st;
    if (h2) st = { y: ST.y * (s.A.jet ? 0.75 : 0.7), lv: ST.lever }; else { if (S.scn === 'hold') { PIL.alt = 3000; } else SCN[S.scn].run(s, PIL, S.t, s.d); st = fly(s, PIL, HS); PIL.y = st.y; if (userFly() && S.phase === 'fly' && S.t >= TASK[S.scn].t0) handOver(s); }
    flapStep(s, HS); step(s, st, HS); if (h2) watch(s, HS); if (s.hit) { S.play = false; break; } if (S.phase === 'fly' && PIL.end) break;
  }
  if (recT >= 0.12 * s.rate) { recT = 0; record(s); } finish(s);
}
function handOver(s) { U.on = true; U.h0 = s.h; U.t = 0; ST.lever = s.lever; ST.ux = ST.uy = ST.x = ST.y = 0; uiDirty = true; syncUi(); }
const devOf = s => ((s.h - s.A.ha) - (S.scn === 'hold' ? 3000 * FT : gpH(s.x))) / FT;
function watch(s, dt) {
  U.t += dt; U.vMin = Math.min(U.vMin, s.kt); U.hMin = Math.min(U.hMin, s.h); const d = Math.abs(devOf(s)); if (s.stalled) U.st = true;
  if (S.scn === 'hold') { U.dev = Math.max(U.dev, d); const g = Math.abs(s.kt - 52) < 3.2 && d < 100; U.ok = g ? U.ok + dt : 0; U.best = Math.max(U.best || 0, U.ok); }
  if (S.scn === 'mush') U.ok = s.vv > 0.4 && s.kt > 56 ? U.ok + dt : 0;
  if (S.scn === 'decay' && U.t > 16) { U.dev = Math.max(U.dev, d); U.lo = Math.min(U.lo || 999, s.kt); U.hi = Math.max(U.hi || 0, s.kt); }
}
function flap() { const s = SIM; if (!inHand() || s.A.jet) return; const g = s.fl === undefined ? s.c.cf : s.fl; s.fl = g > 0.5 ? 0.33 : g > 0.1 ? 0 : 1; syncUi(); }

/* ---------- Hinweise für die Hand ---------- */
function coach(s) {
  const n = leverLevel(s.c, Math.max(s.kt, vStall(s.c))), vs = s.vv / FT * 60, d = devOf(s), low = s.lever < n - 0.06; if (s.stalled || s.a > aStall(s.A, s.f) - 0.6 * DEG) return ['red', 'Stall: nose down, full power'];
  if (S.scn === 'hold') { if (d < -70) return ['amber', low ? 'Sinking: more throttle' : 'Low: nose up a little']; if (d > 70) return ['amber', 'High: nose down a little']; if (s.kt > 56) return s.lever > n - 0.03 ? ['blue', 'Throttle back a little, nose slowly up'] : ['blue', 'Slowing down: keep the height']; if (s.kt < 49) return ['red', 'Too slow: more throttle, nose down']; return low ? ['amber', 'Now more throttle: ' + pct(n) + ' %'] : ['green', 'Slow flight: hold it']; }
  if (S.scn === 'sink') { if (s.kt < 55) return ['red', 'Full throttle, nose down a little']; if (d < -25) return s.lever < 0.8 ? ['amber', 'Low: throttle first'] : ['amber', 'Now hold the nose a little up']; if (d > 25) return ['amber', 'High: less throttle']; if (s.kt < 61) return ['blue', 'More throttle: 65 kt']; if (s.kt > 71) return ['blue', 'Less throttle: 65 kt']; return ['green', 'On the path: hold 65 kt']; }
  if (S.scn === 'mush') { if (s.lever < 0.97) return ['red', 'Full throttle']; if (s.kt < 57) return ['red', 'Nose down: speed first']; if (vs < 30) return ['amber', 'Now ease the nose up']; return s.kt > 68 ? ['blue', 'Nose up a little'] : ['green', 'It climbs: hold ' + Math.round(s.kt) + ' kt']; }
  if (s.kt < 135) return ['red', 'More thrust now']; if (Math.abs(d) > 45) return ['amber', d > 0 ? 'High: nose down a little' : 'Low: nose up, add thrust']; if (s.kt > 146) return s.lever > 0.12 ? ['blue', 'Thrust back: slow to 140 kt'] : ['blue', 'Slowing down: thrust before 140 kt']; return s.lever < n - 0.03 ? ['amber', 'Thrust to about ' + pct(n) + ' %'] : s.lever > n + 0.05 ? ['blue', 'A little less thrust'] : ['green', 'Stable: 140 kt'];
}

/* ---------- Ende und Urteil ---------- */
function done(s) { S.phase = 'done'; S.tDone = S.t; if (userFly()) res = judge(s); syncUi(); }
function finish(s) {
  if (S.phase === 'done') { if (S.play && (userFly() || s.hit || PIL.halt || S.t > S.tDone + 3 * s.rate)) { S.play = false; syncUi(); } return; }
  if (!userFly()) { if (s.hit || PIL.end || S.t > SCN[S.scn].end * (S.scn === 'gust' && s.A.jet ? 4 : 1)) done(s); return; } if (s.hit) { done(s); return; }
  if (!U.on) return; const id = S.scn, e = TASK[id].end; if (id === 'hold' ? U.ok > 12 || U.t > e || Math.abs(devOf(s)) > 600 : id === 'sink' ? s.x > -25 || U.t > e : id === 'mush' ? U.ok > 9 || U.t > e : U.t > 55 || Math.abs(devOf(s)) > 450) done(s);
}
function judge(s) {
  const id = S.scn, L = [], add = (ok, y, n) => L.push([ok, ok ? y : n]), h = (s.h - s.A.ha) / FT;
  if (id === 'hold') { add(U.ok > 11.9, '52 kt held for 12 s', `Best stretch at 52 kt and 3,000 ft: ${Math.round(U.best || 0)} s of 12`); add(U.dev < 100, `Height within ${Math.round(U.dev)} ft`, `Height off by ${Math.round(U.dev)} ft, limit 100`); }
  if (id === 'sink') { const sh = s.hit && s.xHit < -60; add(!sh, 'You reached the runway', `Down ${Math.round(-(s.xHit || s.x))} m before the runway`); if (!sh) add(Math.abs(devOf(s)) < 45, 'On the glide path at the end', `${Math.round(Math.abs(devOf(s)))} ft ${devOf(s) > 0 ? 'above' : 'below'} the glide path`); add(s.kt > 58 && s.kt < 73, `Speed at the end ${Math.round(s.kt)} kt`, `Speed at the end ${Math.round(s.kt)} kt, aim for 65`); }
  if (id === 'mush') { add(!s.hit, 'No ground contact', 'You flew into the ground'); add(U.ok > 8.9, 'Steady climb on the front side', 'No steady climb reached'); const l = (U.h0 - U.hMin) / FT; add(l < 130, `Height lost: ${fmt(Math.max(0, l))} ft`, `${fmt(l)} ft lost, a direct recovery needs about 70`); }
  if (id === 'decay') { const lo = Math.round(U.lo || s.kt), hi = Math.round(U.hi || s.kt); add(lo >= 134 && hi <= 149 && U.t > 54, `Speed between ${lo} and ${hi} kt`, `Speed ran from ${lo} to ${hi} kt, aim for 140`); add(U.dev < 80 && U.t > 54, `Path within ${Math.round(U.dev)} ft`, `Off the glide path by ${Math.round(Math.max(U.dev, Math.abs(devOf(s))))} ft`); }
  add(!U.st, 'No stall', 'The wing stalled'); return { ok: L.every(q => q[0]), some: L.filter(q => !q[0]).length <= 1 && !s.hit, list: L };
}
