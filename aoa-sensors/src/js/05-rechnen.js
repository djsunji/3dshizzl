// Rechnungen ohne Bild: Anströmung am Bug, Fühler und ihre Fehler, Abstimmung der drei Quellen, Flug in der Längsebene mit
// Schutz bei hohem Anstellwinkel (Airbus) und mit einem Trimmsystem, das nur einer Fahne glaubt (Prinzip MCAS). Winkel in Grad,
// sonst SI. Läuft auch in node (pruefen.js). Alle Flugwerte sind Lehrwerte, keine Herstellerdaten.
const RAD = Math.PI / 180, G0 = 9.80665, FT_ = 0.3048, KT_ = 0.514444;
const clip = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, u) => a + (b - a) * u;

/* ---------- Anströmung am Bug ---------- */
// Querströmung um einen Zylinder: an der Haut ist sie doppelt so stark wie weit draussen. Die Fahnen sitzen VEL Grad unter der
// Rumpfmitte: aus dem Anstellwinkel wird dort 2·cos(VEL) mal so viel, Schieben hebt links und senkt rechts (Wind von rechts).
const VEL = 35, KUP = 2 * Math.cos(VEL * RAD), KBE = 2 * Math.sin(VEL * RAD);
// side: −1 links, +1 rechts. beta > 0: Wind kommt von rechts.
const localAoA = (a, beta, side) => KUP * a - side * KBE * beta;
const bodyFrom = loc => loc / KUP;

/* ---------- Fühler ---------- */
// fault: ok, stuck (steht fest), bent (verbogen), snap (abgebrochen, nur das Gegengewicht zieht), cal (falsch eingestellt)
const BENT = 5, CAL = 21, SNAP = 75;
function readVane(fault, a, mem) { return fault === 'stuck' ? mem : fault === 'bent' ? a + BENT : fault === 'cal' ? a + CAL : fault === 'snap' ? SNAP : a; }

/* ---------- Abstimmung ---------- */
// one: eine Quelle, niemand vergleicht. two: zwei Quellen, bei mehr als 5.5° Unterschied schaltet die Funktion ab.
// three: mittlerer Wert zählt; wer mehr als LIM davon abweicht, fliegt raus, der Rest wird gemittelt.
const LIM = 2, SPLIT = 5.5;
function vote(design, v, off) {
  off = off || [];
  if (design === 'one') return { out: v[0], used: [0], rej: [], alert: false };
  if (design === 'two') { const d = Math.abs(v[0] - v[1]); return d > SPLIT ? { out: null, used: [], rej: [], alert: true } : { out: (v[0] + v[1]) / 2, used: [0, 1], rej: [], alert: false }; }
  const on = [0, 1, 2].filter(i => !off.includes(i)); if (on.length < 3) return { out: on.length ? v[on[0]] : null, used: on.slice(0, 1), rej: off.slice(), alert: true, lost: true };
  const s = v.slice().sort((a, b) => a - b), m = s[1], used = [], rej = []; v.forEach((x, i) => (Math.abs(x - m) > LIM ? rej : used).push(i));
  return { out: used.reduce((a, i) => a + v[i], 0) / used.length, used, rej, alert: rej.length > 0 };
}

/* ---------- Atmosphäre ---------- */
function air(h) { const T0 = 288.15, L = 0.0065; const T = h < 11000 ? T0 - L * h : 216.65, p = h < 11000 ? 101325 * Math.pow(T / T0, 5.25588) : 22632 * Math.exp(-(h - 11000) / 6341.6); return { T, p, rho: p / (287.053 * T), a: Math.sqrt(1.4 * 287.053 * T) }; }
const casOf = (V, h) => { const A = air(h), M = V / A.a, qc = A.p * (Math.pow(1 + 0.2 * M * M, 3.5) - 1); return Math.sqrt(5 * (Math.pow(qc / 101325 + 1, 2 / 7) - 1)) * 340.294 / KT_; };
function tasOf(kt, h) { let a = 20, b = 330; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; casOf(m, h) < kt ? a = m : b = m; } return (a + b) / 2; }

/* ---------- Flugzeuge ---------- */
const AC = {
  a321: { m: 72000, S: 123, T: 240000, clean: { a0: 2.4, cla: 5.3, as: 12.5, cd0: 0.021, k: 0.043 }, full: { a0: 14.5, cla: 5.2, as: 15, cd0: 0.095, k: 0.046 } },
  b737: { m: 60000, S: 105, T: 210000, clean: { a0: 2.2, cla: 5.3, as: 13.5, cd0: 0.023, k: 0.045 } },
};
const pg = M => 1 / Math.sqrt(1 - Math.pow(Math.min(M, 0.8), 2));
const stallA = (c, M) => c.a0 > 10 ? c.as : mix(c.as, 5.6, clip((M - 0.3) / 0.5, 0, 1));                     // Abriss: mit Mach kleiner
const protA = (c, M) => c.a0 > 10 ? 12 : mix(9.6, 3.0, clip((M - 0.3) / 0.47, 0, 1));                          // Beginn des Schutzes
const maxA = (c, M) => protA(c, M) + (c.a0 > 10 ? 1.8 : mix(1.8, 0.75, clip((M - 0.3) / 0.47, 0, 1)));          // mehr gibt der Schutz nicht her
const warnA = (c, M) => stallA(c, M) - 0.5;                                                                       // Überziehwarnung
const clAt = (c, a, M) => { const as = stallA(c, M), f = c.cla * pg(M) * RAD; return a <= as ? f * (a + c.a0) : f * (as + c.a0) * Math.max(0.45, 1 - 0.055 * (a - as)); };
function alphaFor(s, n) { const c = s.c, A = air(s.h), q = 0.5 * A.rho * s.V * s.V; return n * s.ac.m * G0 / (q * s.ac.S * c.cla * pg(s.V / A.a) * RAD) - c.a0; }

/* ---------- Situationen ---------- */
// t0: wann es losgeht (die Fahnen klemmen), end: spätestes Ende (s)
const SCN = {
  prot: { n: 'Healthy sensors', s: 'Full back stick, protection holds', ac: 'a321', conf: 'clean', kt: 185, ft: 10000, lev: 0.05, freeze: [], t0: 4, end: 42, ok: 'pullall', bad: 'pullall' },
  one: { n: 'One vane stuck', s: 'Climb, the computers vote it out', ac: 'a321', conf: 'clean', kt: 280, ft: 18000, lev: 0.9, vv: 1600, freeze: [0], at: 4.6, t0: 0, end: 40, ok: 'watch', bad: 'watch' },
  fast: { n: 'Two vanes stuck, climbing', s: 'The nose drops by itself', ac: 'a321', conf: 'clean', kt: 281, ft: 23500, lev: 0.95, vv: 1500, freeze: [0, 1], at: 4.3, t0: 0, end: 85, ok: 'adr', bad: 'pull' },
  slow: { n: 'Two vanes stuck, slowing down', s: 'The protection never comes', ac: 'a321', conf: 'full', kt: 142, ft: 4000, lev: 0.0, vv: 0, freeze: [0, 1], at: 4.2, t0: 0, end: 45, ok: 'card', bad: 'wait' },
  mcas: { n: 'One sensor drives the trim', s: '21° too high after take-off', ac: 'b737', conf: 'clean', kt: 235, ft: 4500, lev: 0.62, vv: 900, freeze: [], cal: 21, t0: 6, end: 100, ok: 'cutout', bad: 'fight', alt: 'compare' },
};
const TECH = { pullall: 'Full back stick', watch: 'Autopilot stays on', adr: 'Two ADRs off', pull: 'Only pull', card: 'Stops at the card speed', wait: 'Waits for the protection', cutout: 'Trim back, then cut out', fight: 'Only pull', compare: 'New software' };
const CARD = 116, SELECT_VREF = 142;                                  // Karte: kleinste erlaubte Fahrt im Versuch (kt)
function newSim(id, tech, cal) {
  const C = SCN[id], ac = AC[C.ac], c = ac[C.conf], h = C.ft * FT_, V = tasOf(C.kt, h);
  const s = { id, tech: tech || C.ok, ac, c, C, V, h, x: 0, t: 0, gam: (C.vv || 0) * FT_ / 60 / V / RAD, q: 0, thr: 0, lev: C.lev, y: 0, law: C.ac === 'b737' ? 'manual' : 'normal', prot: false, sens: [0, 0, 0], frz: [null, null, null], off: [], ap: id !== 'prot' && id !== 'slow', cut: false, dih: 0, mc: { on: false, left: 0, wait: 0, n: 0 }, tsw: 0, F: 0, hist: [], h0: h, stallT: 0, warn: false, done: false, ending: '', first: { drop: null, off: null }, say: null, step: 0, hMax: h, lost: 0 };
  s.a = alphaFor(s, 1); s.th = s.a + s.gam; s.thr = trimThr(s); s.lev0 = s.thr / thrMax(s); if (C.vv === undefined || id === 'mcas') s.lev = s.lev0; sense(s); return s;
}
const thrMax = s => s.ac.T * Math.pow(air(s.h).rho / 1.225, 0.75) * (1 - 0.28 * s.V / air(s.h).a);
function drag(s) { const A = air(s.h), q = 0.5 * A.rho * s.V * s.V, cl = clAt(s.c, s.a, s.V / A.a), as = stallA(s.c, s.V / A.a); return q * s.ac.S * (s.c.cd0 + s.c.k * cl * cl + (s.a > as ? 0.014 * (s.a - as) : 0)); }
const trimThr = s => clip(drag(s) + s.ac.m * G0 * Math.sin(s.gam * RAD), 0, thrMax(s));
function sense(s) {
  const C = s.C, on = s.t >= C.t0; for (let i = 0; i < 3; i++) { if (on && C.freeze.includes(i) && s.frz[i] === null) s.frz[i] = C.at || s.a; s.sens[i] = s.frz[i] === null ? s.a : s.frz[i]; }
  if (C.cal && on) s.sens[0] = s.a + C.cal;
  const M = s.M = s.V / air(s.h).a; s.kt = casOf(s.V, s.h); s.vote = s.id === 'mcas' ? vote(s.tech === 'compare' ? 'two' : 'one', s.sens) : vote('three', s.sens, s.off);
  s.am = s.vote.out; s.ap_ = protA(s.c, M); s.ax = maxA(s.c, M); s.as = stallA(s.c, M); s.aw = warnA(s.c, M);
  s.warn = s.id === 'mcas' ? s.sens[0] > s.aw : Math.max(...s.sens.filter((_, i) => !s.off.includes(i))) > s.aw;       // die Warnung nimmt den höchsten Wert
  s.dis = s.id === 'mcas' && Math.abs(s.sens[0] - s.sens[1]) > 10;
}
// Ein Zeitschritt. inp: { y: −1 (drücken) … +1 (ziehen), lev: 0 … 1, trim: +1 Nase hoch / −1 Nase tief }
function step(s, inp, dt) {
  if (s.done) return; s.t += dt; s.y = clip(inp.y, -1, 1); s.lev += clip(inp.lev - s.lev, -dt * 0.8, dt * 0.8); s.tsw = inp.trim || 0; const A = air(s.h), q = 0.5 * A.rho * s.V * s.V, n = q * s.ac.S * clAt(s.c, s.a, s.V / A.a) / (s.ac.m * G0), gd = G0 / s.V * (n - Math.cos(s.gam * RAD)) / RAD;
  sense(s); let qc; const dadn = s.ac.m * G0 / (q * s.ac.S * s.c.cla * pg(s.M) * RAD);
  const follow = nT => gd + 1.3 * (nT - n) * dadn;
  if (s.law === 'normal') {
    if (!s.prot && s.am !== null && s.am > s.ap_) { s.prot = true; s.ap = false; if (s.first.drop === null) s.first.drop = s.t; } else if (s.prot && (s.am < s.ap_ - 0.25 || s.y < -0.5)) s.prot = false;
    if (s.prot) { const tgt = s.ap_ + (s.ax - s.ap_) * Math.max(0, s.y); qc = clip((s.C.freeze.length ? 1.5 : 1.1) * (tgt - s.am), -3, 2) + (s.C.freeze.length ? 0 : gd * 0.9); }
    else qc = follow(Math.cos(s.gam * RAD) + s.y * (s.y > 0 ? 1.0 : 0.8));
  } else if (s.law === 'alternate') qc = follow(Math.cos(s.gam * RAD) + s.y * (s.y > 0 ? 0.9 : 0.8));
  else {
    // Handtrimmung: die Flosse verschiebt das Gleichgewicht, die Säule hält dagegen, bei hoher Fahrt mit weniger Wirkung
    const m = s.mc, sys = s.am !== null && s.am > 11 && !s.cut && !s.ap;
    if (s.tsw && !s.cut) { s.dih = clip(s.dih - s.tsw * 0.2 * dt, -1, 6); if (m.on) { m.on = false; } m.wait = 5; }
    else if (m.on) { const d = Math.min(m.left, 0.27 * dt); s.dih = clip(s.dih + d, -1, 6); m.left -= d; if (m.left <= 0 || !sys) { m.on = false; m.wait = 5; } }
    else if (sys) { m.wait -= dt; if (m.wait <= 0) { m.on = true; m.left = 2.5; m.n++; if (s.first.drop === null) s.first.drop = s.t; } }
    if (s.t >= s.C.t0 + 2) s.ap = false; const auth = 3.7 * Math.pow(250 / Math.max(120, s.kt), 1.25), e = s.y * auth - s.dih; qc = follow(Math.cos(s.gam * RAD) + clip(e * 0.3, -1.1, 0.9)); s.F = Math.round(s.y * 110);
  }
  if (s.a > s.as) { qc -= 0.9 * (s.a - s.as); s.stallT += dt; }                                        // Abriss: die Nase fällt
  s.q += (clip(qc, -6, 5) - s.q) * (1 - Math.exp(-dt / 0.45)); s.th += s.q * dt; s.thr += (Math.max(0.03, s.lev) * thrMax(s) - s.thr) * (1 - Math.exp(-dt / 1.6));
  s.V = Math.max(40, s.V + ((s.thr * Math.cos(s.a * RAD) - drag(s)) / s.ac.m - G0 * Math.sin(s.gam * RAD)) * dt); s.gam += (gd + s.thr * Math.sin(s.a * RAD) / (s.ac.m * s.V) / RAD) * dt;
  s.a = s.th - s.gam; s.vv = s.V * Math.sin(s.gam * RAD); s.h += s.vv * dt; s.x += s.V * Math.cos(s.gam * RAD) * dt; s.n = n; s.hMax = Math.max(s.hMax, s.h); s.lost = Math.max(s.lost, (s.hMax - s.h) / FT_);
  if (s.t >= (s.hist.length ? s.hist[s.hist.length - 1].t : -1) + 0.25) s.hist.push({ t: s.t, p: [s.x, s.h, 0], th: s.th, a: s.a, am: s.am, prot: s.ap_, max: s.ax, st: s.as, kt: s.kt, h: s.h, vv: s.vv, dih: s.dih, y: s.y, w: s.a > s.as, d: s.prot && s.C.freeze.length > 0 || s.dih > 1.2 });
  finish(s);
}
function finish(s) {
  const E = (k) => { s.done = true; s.ending = k; };
  if (s.h < 120) E('ground'); else if (s.id === 'mcas' && s.vv < -75 && s.gam < -22) E('dive'); else if (s.stallT > 9) E('stall'); else if (s.id === 'fast' && s.lost > 4500) E('lost'); else if (s.t >= s.C.end) E(s.stallT > 1.5 ? 'stall' : s.lost > 1500 && s.id !== 'prot' ? 'lost' : 'ok');
}

/* ---------- Piloten ---------- */
// Drehbücher: geben Säule, Schub und Knöpfe. say: [Art, kurzer Satz] für die Ansage im Bild.
function pilot(s, P) {
  const C = s.C, t = s.t - C.t0, o = { y: 0, lev: s.lev, trim: 0 }, pathHold = (g, k) => clip((g - s.gam) * (k || 0.25) - (s.q) * 0.05, -1, 1); P.m = P.m || {}; const m = P.m; let say = null;
  if (s.tech === 'pullall') { const u = clip(t / 9, 0, 1); o.y = t < 0 ? 0 : u; o.lev = t < 0 ? s.lev0 : 0; say = t < 0 ? ['blue', 'Level at 185 kt'] : s.prot ? ['green', s.y > 0.95 && s.a > s.ax - 0.4 ? 'Full back stick: it stops at alpha max' : 'Protection takes over'] : ['blue', 'Idle, pilot pulls all the way']; }
  else if (s.tech === 'watch') { o.y = pathHold(C.vv * FT_ / 60 / s.V / RAD); o.lev = clip(s.lev + (C.kt - s.kt) * 0.004, 0.3, 1); say = ['green', 'Vane 1 is stuck. Vanes 2 and 3 agree']; }
  else if (s.id === 'fast') {
    const gC = C.vv * FT_ / 60 / s.V / RAD; if (s.first.drop === null) { o.y = pathHold(gC); say = ['amber', 'Two vanes are stuck at 4.3°']; }
    else { const d = s.t - s.first.drop; if (d < 6) { say = ['red', 'Autopilot off, nose goes down']; } else if (s.tech === 'pull') { o.y = pathHold(Math.max(0.3, Math.min(s.gam, 2)), 0.45); say = ['red', s.y > 0.95 ? 'Full back stick is not enough' : 'Pulling holds it, for now']; o.lev = s.y > 0.98 && d > 30 ? 0.2 : 0.95; }
      else if (d < 13) { o.y = pathHold(Math.max(0, s.gam), 0.45); say = ['amber', 'Holding level needs a constant pull']; } else { if (!s.off.length) { P.adr = 1; } if (m.lv === undefined && s.gam > -0.1) m.lv = 1; o.y = pathHold(0, 0.3); o.lev = clip(s.lev + (C.kt - s.kt) * 0.003, 0.2, 0.9); say = d < 17 ? ['amber', 'Two ADRs off'] : ['green', 'Alternate law. The stick works again']; } }
  } else if (s.id === 'slow') {
    if (s.tech === 'card' && s.kt < CARD + 1) m.rec = 1; if (s.tech === 'wait' && s.stallT > 2.5) m.rec = 1;
    if (!m.rec) { o.y = pathHold(0, 0.35); o.lev = 0; say = s.t < 3 ? ['blue', 'Level, thrust idle'] : s.warn ? ['red', 'Stall warning from vane 3'] : s.kt > CARD + 4 ? ['amber', 'Slowing down. Two vanes stay at 4°'] : ['red', 'The protection should be here']; }
    else { o.lev = 1; const dA = s.a - (s.as - 4.5); o.y = s.stallT > 0 && s.a > s.aw - 1 ? -0.8 : s.kt < 128 ? clip(-dA * 0.3, -0.7, 0.2) : pathHold(1.5, 0.2); if (s.tech === 'card') { o.y = s.kt < 125 ? clip(-0.12 - s.gam * 0.12, -0.4, 0.3) : pathHold(1.5, 0.2); } if (s.kt > 138) o.lev = clip(s.lev - 0.02, 0.45, 1); say = s.kt < 125 ? ['green', s.tech === 'card' ? 'Card speed reached: thrust, nose down' : 'Nose down, thrust'] : ['green', 'Flying away']; }
  } else {
    const want = s.t < 45 ? C.vv * FT_ / 60 / s.V / RAD : 0, auth = 3.7 * Math.pow(250 / Math.max(120, s.kt), 1.25); o.lev = s.tech === 'fight' ? s.lev0 * 1.25 : clip(s.lev + (C.kt - s.kt) * 0.003, 0.1, 0.8);
    o.y = clip(s.dih / auth + clip((want - s.gam) * 0.25, -0.6, 0.6), -1, 1);
    if (t < 0) say = ['blue', 'Climbing after take-off, flaps up']; else if (s.first.drop === null) say = s.tech === 'compare' ? ['green', 'Both vanes compared: trim stays off'] : ['amber', 'Stick shaker on the left only'];
    else if (s.tech === 'cutout') { const n = s.mc.n; if (!m.cut) { if (s.mc.on && s.dih > 1.4 && n >= 1) m.back = 1; if (m.back) { o.trim = 1; if (s.dih < 0.12) { P.cut = 1; m.cut = 1; o.trim = 0; } } say = m.back ? ['amber', 'Trim switch: nose up'] : ['red', 'The trim runs nose down']; } else say = ['green', 'Trim cut out. Trim by hand from now on']; }
    else { if (!s.mc.on && s.mc.wait > 3.2 && s.dih > 1.2) o.trim = 0; say = s.mc.on ? ['red', 'Nose-down trim, activation ' + s.mc.n] : ['amber', 'Pause of 5 seconds']; if (s.y > 0.97) say = ['red', 'Pulling with full force']; }
  }
  s.say = say; return o;
}
function doBtn(s, k) { if (k === 'adr' && s.id !== 'mcas') { s.off = [0, 1]; if (s.law === 'normal') s.law = 'alternate'; s.prot = false; s.first.off = s.t; } if (k === 'cut') { s.cut = !s.cut; if (s.cut) { s.mc.on = false; s.first.off = s.t; } } }
function advanceDemo(s, P, dt) { const o = pilot(s, P); if (P.adr && !s.off.length) doBtn(s, 'adr'); if (P.cut) { P.cut = 0; doBtn(s, 'cut'); } step(s, o, dt); }
function flyAll(id, tech) { const s = newSim(id, tech), P = {}; while (!s.done && s.t < 400) advanceDemo(s, P, 0.05); return s; }
// Urteil nach einem eigenen Flug
function verdict(s) {
  const f = Math.round(s.lost / 50) * 50, L = [];
  if (s.id === 'fast') { L.push([s.off.length > 0, s.off.length ? s.first.drop === null || s.first.off < s.first.drop ? 'Two ADRs off before the nose could drop' : `Two ADRs off, ${Math.round(s.first.off - s.first.drop)} s after the nose dropped` : 'The two ADRs stayed on'], [s.lost < 1500, `${f.toLocaleString('en-US')} ft lost`], [s.stallT < 0.5, s.stallT < 0.5 ? 'Never stalled' : 'Stalled on the way']); }
  else if (s.id === 'slow') { const m = Math.min(...s.hist.map(h => h.kt)); L.push([m > CARD - 6, `Slowest speed ${Math.round(m)} kt, the card says ${CARD} kt`], [s.stallT < 0.5, s.stallT < 0.5 ? 'No stall' : `Stalled for ${Math.round(s.stallT)} s`]); }
  else if (s.id === 'mcas') { L.push([s.cut, s.cut ? 'Trim cut out' : 'The trim was never cut out'], [s.dih < 1, `Stabiliser ${Math.abs(s.dih).toFixed(1)}° ${s.dih < 0 ? 'nose up' : 'nose down'} at the end`], [s.lost < 1500, `${f.toLocaleString('en-US')} ft lost`]); }
  else if (s.id === 'prot') L.push([s.stallT < 0.3, 'The aircraft did not stall'], [Math.max(...s.hist.map(h => h.a - h.max)) < 1.2, `Highest angle of attack ${Math.max(...s.hist.map(h => h.a)).toFixed(1)}°`]);
  else L.push([s.lost < 1500, s.lost < 1500 ? 'One bad sensor changed nothing' : `${f.toLocaleString('en-US')} ft lost`]);
  return { ok: L.every(l => l[0]) && ['ok', ''].includes(s.ending), list: L };
}

/* ---------- Übung: Welche Fahne lügt? ---------- */
// Geradeaus ohne Schräglage und Wind von oben oder unten: Anstellwinkel = Längsneigung − Bahnwinkel. ans: 0, 1, 2 (die eine) oder 3 (zwei gleiche lügen)
function randomPanel(R) {
  const path = Math.round(mix(-4, 7, R())), a = Math.round(mix(20, 80, R())) / 10, pitch = Math.round((a + path) * 10) / 10, k = Math.floor(R() * 4), off = () => (R() < 0.5 && a > 5 ? -1 : 1) * mix(3, 9, R()), j = () => Math.round((R() - 0.5) * 3) / 10, v = [a + j(), a + j(), a + j()];
  if (k < 3) v[k] = a + off(); else { const g = Math.floor(R() * 3), o = off(); v.forEach((_, i) => { if (i !== g) v[i] = a + o + j() / 2; }); }
  return { path, a, pitch, ans: k, v: v.map(x => Math.round(x * 10) / 10) };
}
if (typeof module !== 'undefined' && module.exports) module.exports = { KUP, KBE, localAoA, bodyFrom, readVane, vote, air, casOf, tasOf, SCN, TECH, newSim, step, sense, advanceDemo, flyAll, verdict, randomPanel, doBtn, protA, maxA, stallA, AC, CARD, FT_ };
