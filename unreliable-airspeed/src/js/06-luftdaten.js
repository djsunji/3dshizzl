// Luftdaten (auch mit node prüfbar): drei unabhängige Systeme (Kapitän ADR 1, Copilot ADR 2, Standby ADR 3) mit Gesamtdruck und statischem
// Druck, Verstopfungen und ihre Wirkung auf Fahrt, Höhe und Steigrate, die Abstimmung der Computer, die Situationen (SCN),
// der Startlauf, der Autopilot, die Piloten mit richtiger und falscher Technik, die Beurteilung und die Tafeln zum Üben.
// Die Drücke folgen den Formeln der Normatmosphäre. Zeitkonstanten, Reglerwerte und der Verlauf der Eiskristalle sind Lehrwerte.
const SRC = [{ k: 'capt', n: 'Captain', s: 'CAPT', adr: 'ADR 1', c: '#f0700c' }, { k: 'fo', n: 'First officer', s: 'F/O', adr: 'ADR 2', c: '#2b7cf0' }, { k: 'stby', n: 'Standby', s: 'STBY', adr: 'ADR 3', c: '#8b5cf6' }];
const CLB = 0.8, GH = 3.6;                                              // Schubhebel Steigleistung; Schwerpunkt über Boden am Stand (m)
const hOfP = p => p > 22632 ? 288.15 / 0.0065 * (1 - Math.pow(p / P0, 1 / 5.25588)) : 11000 - 6341.6 * Math.log(p / 22632);
const casOfQ = q => q <= 0 ? 0 : 340.294 * Math.sqrt(5 * (Math.pow(q / P0 + 1, 2 / 7) - 1)) / KT, qOfCas = kt => P0 * (Math.pow(1 + 0.2 * (kt * KT / 340.294) ** 2, 3.5) - 1);
const machOfQ = (q, p) => q <= 0 ? 0 : Math.sqrt(5 * (Math.pow(q / p + 1, 2 / 7) - 1));

/* ---------- Drei Luftdatensysteme ---------- */
// pit: 'ok', 'drain' (Öffnung zu, Ablauf offen), 'all' (Öffnung und Ablauf zu), 'ice' (Eiskristalle, schwankend), 'cover' (Schutzhülle)
// st: 'ok' oder 'taped' (statische Öffnungen zu)
function newAir(s) { const A = { t: 0, vote: { kt: s.kt, out: -1, dis: false }, sys: SRC.map(() => ({ pit: 'ok', st: 'ok', pt: 0, ps: 0, kt: s.kt, h: s.pos[1], vv: s.vv || 0, vd: 0, M: s.M || 0, flag: false, ic: 0 })) }; stepAir(A, s, 0); return A; }
const iceF = (t, i) => lim_(0.1 + 0.13 * Math.sin(1.9 * t + i * 2.1) + 0.1 * Math.sin(4.3 * t + i * 1.3) + 0.06 * Math.sin(9.1 * t + i), 0.012, 0.42);
function stepAir(A, s, dt) {
  const ps = pAt(Math.max(-300, s.pos[1])), qc = qOfCas(Math.max(0, s.kt)); A.t += dt; A.ps = ps; A.qc = qc;
  A.sys.forEach((y, i) => {
    if (y.st === 'ok') y.ps = dt && y.ps ? y.ps + (ps - y.ps) * (1 - Math.exp(-dt / 0.15)) : ps;
    y.ic += lim_((y.pit === 'ice' ? 1 : 0) - y.ic, -dt / 1.5, dt / 0.8);
    if (y.pit === 'ok' || y.pit === 'ice') { const f = 1 + (iceF(A.t, i) - 1) * y.ic, to = ps + qc * f; y.pt = dt && y.pt ? y.pt + (to - y.pt) * (1 - Math.exp(-dt / 0.2)) : to; }
    else if (y.pit === 'drain') y.pt += (ps - y.pt) * (1 - Math.exp(-dt / 3)); else if (y.pit === 'cover') y.pt = ps;                    // 'all': der Druck bleibt eingesperrt
    const q = y.pt - y.ps, kt = casOfQ(q), h = hOfP(y.ps);
    if (dt) { const a = 1 - Math.exp(-dt / 0.5); y.vv += ((h - y.h) / dt - y.vv) * a; y.vd += (lim_((kt - y.kt) * KT / dt, -9, 9) - y.vd) * (1 - Math.exp(-dt / 0.8)); }
    y.kt = kt; y.h = h; y.M = machOfQ(q, y.ps); y.flag = kt < 30;                                                                          // unter 30 kt zeigt der Computer nichts mehr
  });
  vote(A); return A;
}
// Abstimmung wie bei der A320-Familie: weicht einer ab, fliegt er raus; sind alle uneinig, geben die Computer auf
function vote(A) {
  const k = A.sys.map(y => y.kt), ok = (a, b) => Math.abs(k[a] - k[b]) < 16, p = [ok(0, 1), ok(0, 2), ok(1, 2)], n = p.filter(Boolean).length, V = A.vote;
  if (V.dis) { V.kt = k.slice().sort((a, b) => a - b)[1]; return V; }
  if (V.out < 0 && n === 1) { V.pend = (V.pend || 0) + 1; if (V.pend > 60) V.out = p[0] ? 2 : p[1] ? 1 : 0; } else if (V.out < 0) V.pend = 0;
  if (A.sys.every(y => y.flag) && A.t > 1 && !A.gnd) V.dis = true;
  const L = [0, 1, 2].filter(i => i !== V.out); if (n === 0 || V.out >= 0 && !ok(L[0], L[1])) { V.n = (V.n || 0) + 1; if (V.n > 60) V.dis = true; } else V.n = 0;
  V.kt = V.out >= 0 ? (k[L[0]] + k[L[1]]) / 2 : k.slice().sort((a, b) => a - b)[1]; return V;
}

/* ---------- Horizontalflug: Pitch und Schub für eine Fahrt ---------- */
const _lv = {};
function levelFor(ft, kt, conf, gear) {
  const key = [Math.round(ft / 250), Math.round(kt), conf || 0, gear ? 1 : 0].join(); if (_lv[key]) return _lv[key]; const s = newPlane({ ft, kt, conf: conf || 0, gear: !!gear, law: 'altnp' }), Ti = idleT(s);
  return _lv[key] = { th: s.th / RD, lever: lim_((s.thr - Ti) / (thrMax(s) - Ti), 0, 1) };
}
// Erste Werte aus dem Gedächtnis (A320-Familie): 15° und TOGA, 10° und CLB, 5° und CLB
const memItem = ft => ft < 1500 ? { th: 15, lever: 1, n: 'TOGA' } : ft < 10000 ? { th: 10, lever: CLB, n: 'CLB' } : { th: 5, lever: CLB, n: 'CLB' };
const n1Of = l => 22 + 72 * Math.pow(lim_(l, 0, 1), 0.62);                // N1 in %, Lehrwert
const vRef = ft => ft < 10000 ? 250 : ft < 27000 ? 280 : 262;

/* ---------- Situationen ---------- */
// ev: [Zeit, System (0, 1, 2 oder 'x'), 'pit' oder 'st', Zustand]. auto: was der Autopilot fliegt. react: so lange braucht der Pilot nach dem ersten Fehler.
// trust: welcher Quelle man am Schluss glauben darf ('fo+stby', 'fo', 'none'). bad: die typischen Fehler.
const SCN = {
  covers: { n: 'Pitot covers left on', s: 'No speed on the take-off run', ini: { ft: 0, kt: 0 }, roll: true, ev: [[0, 'x', 'pit', 'cover']], t0: 0, trust: 'none', bad: 'go', end: 150, hTo: 4000 },
  climb: { n: "Captain's probe blocked", s: 'His speed grows with height', ini: { ft: 4000, kt: 245, gam: 5 }, lever: CLB, auto: { m: 'climb', v: 250 }, hand: true, ev: [[2, 0, 'pit', 'all']], t0: 2, react: 16, trust: 'fo+stby', src: 2, bad: 'chase', end: 80, hTo: 9000 },
  two: { n: 'Two wrong, one right', s: 'The computers reject the good one', ini: { ft: 5000, kt: 250, gam: 5, law: 'normal' }, lever: CLB, auto: { m: 'climb', v: 250 }, ev: [[2, 0, 'pit', 'all'], [2, 2, 'pit', 'all']], t0: 2, react: 20, trust: 'fo', src: 1, bad: 'auto', end: 85, hTo: 9500 },
  cruise: { n: 'Ice crystals at FL350', s: 'All three jump, autopilot drops out', ini: { ft: 35000, kt: 262 }, auto: { m: 'alt', v: 262 }, ev: [[3, 0, 'pit', 'ice'], [3.4, 1, 'pit', 'ice'], [4.6, 2, 'pit', 'ice'], [38, 0, 'pit', 'ok'], [42, 1, 'pit', 'ok'], [49, 2, 'pit', 'ok']], t0: 3, react: 3, trust: 'none', bad: 'pull', end: 80, endBad: 70, hold: true },
  drain: { n: 'Ice, drain hole open', s: 'All speeds run down to zero', ini: { ft: 20000, kt: 280 }, auto: { m: 'alt', v: 280 }, ev: [[2, 'x', 'pit', 'drain']], t0: 2, react: 4, trust: 'none', bad: 'push', end: 70, hold: true },
  static: { n: 'Static ports taped', s: 'The altimeter stands still', ini: { ft: 4200, kt: 250, gam: -4 }, auto: { m: 'desc', v: 250, fpm: -1900 }, ev: [[1, 'x', 'st', 'taped']], t0: 1, react: 9, trust: 'none', bad: 'believe', end: 95, hTo: 6000 },
  free: { n: 'Pitch and power', s: '', ini: { ft: 10000, kt: 250 }, auto: { m: 'hold', v: 250 }, ev: [], t0: 0, trust: 'none', end: 1e9 },
};
const TECH = { ok: 'Pitch and thrust', stop: 'Reject the take-off', go: 'Noticed too late, fly', chase: 'Chasing the speed', auto: 'Autopilot stays on', pull: 'Stick back', push: 'Nose down, more thrust', believe: 'Trusting the altimeter' };
const okOf = id => id === 'covers' ? 'stop' : 'ok';
function startScn(id, over) {
  const C = SCN[id], o = Object.assign({ law: 'altnp', afloor: false }, C.ini, over || {}), lv = !C.roll && C.ini.gam === undefined ? levelFor(o.ft, o.kt, o.conf) : null, s = newPlane(Object.assign({}, o, C.roll ? { ft: 0, kt: 60 } : {}));
  s.scn = id; s.thrMode = 'man'; s.lever = C.lever !== undefined ? C.lever : lv ? lv.lever : 0.12; s.thr = idleT(s) + (thrMax(s) - idleT(s)) * s.lever; s.act = {}; s.asym = 0; s.dist = 0; s.ap = !C.hand && !C.roll; s.athr = s.ap; s.gearPos = 0; s.confPos = 0; s.t = 0; s.src = 0;
  if (C.roll) { s.roll = { V: 0, th: 0, st: 'run' }; s.conf = 2; s.gear = true; s.gearPos = 1; s.confPos = 2; s.lever = 1; s.pos = [80, GH, 0]; s.v = [0, 0, 0]; s.V = 0; s.kt = 0; s.M = 0; s.R = matOf(0, 0, 0); s.th = s.ph = s.gam = s.a = 0; s.n = 1; s.vv = 0; s.w = [0, 0, 0]; s.thr = thrMax(s); s.cf = cfAt(2, 0); s.buf = 0; s.sw = false; s.de = 0; s.da = 0; s.dr = 0; }
  s.air = newAir(s); s.air.gnd = !!C.roll; s.vt = C.auto ? C.auto.v : 0; return s;
}
function scnEvent(s, id, t) { const A = s.air; for (const e of SCN[id].ev) if (t >= e[0]) { const set = i => { if (A.sys[i][e[2]] !== e[3] && !(e[4] || '').includes(i)) A.sys[i][e[2]] = e[3]; }; if (e.done) continue; if (e[1] === 'x') [0, 1, 2].forEach(set); else set(e[1]); } }

/* ---------- Startlauf: beschleunigen, abbrechen oder drehen und abheben ---------- */
const V1 = 142, VR = 146;
function rollStep(s, dt) {
  const r = s.roll; r.t = (r.t || 0) + dt;
  if (r.st === 'run' || r.st === 'rot') { r.V += (2.55 - 0.00016 * r.V * r.V) * dt; if (r.V > VR * KT) r.st = 'rot'; }
  if (r.st === 'stop') { s.lever = Math.max(0, s.lever - dt * 2); s.sb = Math.min(1, s.sb + dt * 1.4); r.ts = (r.ts || 0) + dt; r.V = Math.max(0, r.V - (r.ts > 0.7 ? 3.4 : -0.6) * dt); }
  if (r.st === 'rot') r.th = Math.min(11, r.th + 3 * dt);
  const V = r.V, kt = V / KT, th = r.th * RD, q = 0.5 * RHO0 * V * V; s.pos[0] += V * dt; s.v = [V, 0, 0]; s.V = Math.max(1, V); s.kt = kt; s.M = V / 340; s.th = th; s.a = th; s.gam = 0; s.R = matOf(0, th, 0); s.pos[1] = GH + Math.sin(th) * 0.6; s.vv = 0; s.vd = r.st === 'stop' ? -3.4 : 2.4; s.de = r.st === 'rot' && r.th < 10 ? 0.16 : 0; s.t += dt; s.cf = cfAt(2, s.M);
  if (r.V > 0 && r.st === 'rot' && q * AF.S * clOf(s.cf, th) > AF.m * G0 * 1.03) {                                         // abheben: weiter mit der vollen Flugrechnung
    const p = s.pos, n = newPlane({ ft: 0, kt, conf: 2, gear: true, law: 'altnp', thr: 'man', gam: 0.3, aoa: r.th }); for (const k of ['v', 'R', 'w', 'a', 'b', 'V', 'q0', 'qt', 'cf', 'M', 'ih', 'th', 'ph', 'gam', 'kt', 'n', 'n0', 'vv', 'L', 'law', 'acf']) s[k] = n[k]; s.w = [0, 0, 2 * RD]; s.pos = p; s.thr = thrMax(s); s.thrMode = 'man'; s.psi = 0; s.roll = null; s.lift = s.t;
  }
  return s;
}

/* ---------- Autopilot und Autothrust: sie glauben den Zahlen der Computer ---------- */
const clampG = (g, cg) => lim_(g, cg - 0.35, cg + 0.35);
const holdPitch = (s, th) => Math.cos(s.gam) + lim_((th * RD - s.th) * 4 - s.w[2] * 2, -0.35, 0.4);
const holdAlt = (s, h, vv) => Math.cos(s.gam) + lim_((h - s.pos[1]) * 0.004 - s.vv * 0.09, -0.35, 0.35);
function autoStep(s, P, C, kt, dt) {
  const a = C.auto || {}, m = a.m, o = { x: lim_(-s.ph / (28 * RD) - s.p * 0.6, -1, 1), lever: s.lever };
  if (P.ai === undefined) { P.ai = s.th / RD; P.li = s.lever; P.h0 = s.pos[1]; }
  if (m === 'climb') { const e = lim_(kt - a.v, -30, 60); P.ai = lim_(P.ai + e * 0.026 * dt, 0, 20); P.thc = lim_(P.ai + e * 0.1, 0, 21); o.nd = holdPitch(s, P.thc); o.lever = CLB; }
  else {                                                                // Höhe oder Sinkrate halten, Schub nach der angezeigten Fahrt
    const e = lim_(a.v - kt, -25, 25); P.li = lim_(P.li + e * 0.0012 * dt, 0, 1); o.lever = lim_(P.li + e * 0.02 - s.vd * 0.12, 0, 1);
    o.nd = m === 'desc' ? Math.cos(s.gam) + lim_((a.fpm * FT / 60 - s.vv) * 0.05, -0.3, 0.3) : holdAlt(s, P.h0);
  }
  return o;
}

/* ---------- Der Pilot ---------- */
const newPilot = tech => ({ tech: tech || 'ok', t: 0, x: 0, y: 0, step: 0, say: '' });
function stickFor(s, nd) { const n0 = s.n0 || 1, np = s.cf.np || 2.5, nn = s.cf.nn; return lim_(nd >= n0 ? (nd - n0) / Math.max(0.2, np - n0) : (nd - n0) / Math.max(0.2, n0 - nn), -1, 1); }
const apOff = s => { if (s.ap || s.athr) { s.ap = false; s.athr = false; if (s.law === 'normal') s.law = 'altnp'; } };
// step: 1 erkennen, 2 trennen, 3 Pitch und Schub, 4 Höhe halten, 5 vergleichen, 6 mit der guten Quelle weiter
function pilotStep(s, P, dt) {
  P.t += dt; const C = SCN[s.scn], T = P.tech, A = s.air, ft = s.pos[1] / FT, tf = P.t - C.t0, see = A.sys[0].kt, o = { x: 0, lever: s.lever, step: 0, say: '' }, lvl = lim_(-s.ph / (28 * RD) - s.p * 0.6, -1, 1); o.x = lvl;
  if (s.roll) { const V = s.roll.V / KT; o.nd = 1; if (T === 'stop' && V > 92) s.roll.st = 'stop'; o.step = s.roll.st === 'stop' ? 6 : V > 78 ? 1 : 0; o.say = s.roll.st === 'stop' ? (s.roll.V > 0.5 ? '“Stop!” Idle, reversers, brakes' : 'Stopped on the runway') : s.roll.st === 'rot' ? 'Rotate to the usual pitch' : V > 78 ? (T === 'stop' ? 'No speed at the check' : 'No speed. Nobody calls it') : ''; o.lever = s.roll.st === 'stop' ? 0 : 1; return o; }
  if (s.ap && A.vote.dis) { apOff(s); P.trip = P.t; }
  const react = C.roll ? 0 : C.react, seen = tf > react || P.trip;
  // Vor dem Erkennen fliegt der Autopilot (oder die Hand nach der eigenen Anzeige)
  if (!seen || T === 'auto') {
    const b = autoStep(s, P, C, s.ap ? A.vote.kt : see, dt); o.nd = b.nd; o.lever = b.lever; o.step = tf > react * 0.6 && T !== 'auto' ? 1 : 0; o.say = o.step ? 'Something does not fit' : '';
    if (T === 'auto' && tf > 6) { o.step = 7; o.say = s.aoaP ? 'Protection stops the climb of the nose' : 'Autopilot raises the nose to slow down'; if (s.aoaP) { s.ap = false; s.athr = false; } } if (s.aoaP || P.prot) { P.prot = true; o.nd = 1; o.lever = CLB; }
    return o;
  }
  if (P.ts === undefined) { P.ts = P.t; P.th0 = s.th / RD; P.lv0 = s.lever; } const u = P.t - P.ts;
  if (T === 'chase') { const e = lim_(see - (C.auto ? C.auto.v : 250), -60, 90); P.thc = lim_((P.thc === undefined ? s.th / RD : P.thc) + lim_(e * 0.03, -1, 1.1) * dt, -8, 21); o.nd = holdPitch(s, P.thc); o.lever = e > 25 ? 0.05 : CLB; o.step = 7; o.say = s.sw ? 'Stall warning ignored: “but I am fast!”' : e > 25 ? '“Too fast!” Nose up, thrust idle' : 'Following the speed tape'; return o; }
  if (T === 'pull') { apOff(s); if (u < 16) P.thc = lim_((P.thc === undefined ? s.th / RD : P.thc) + 1.7 * dt, -5, 17); if (u > 6) s.ih = lim_(s.ih + 0.45 * dt, AF.IH_MIN, AF.IH_MAX); o.nd = s.a > (s.cf.sw + 2) * RD ? 1 + lim_((15 * RD - s.th) * 3, -0.1, 0.8) : holdPitch(s, P.thc); o.lever = 1; o.step = 7; o.say = s.sw ? 'Stall warning, stick stays back' : s.vv > 4 ? 'Stick back: climbing, speed bleeds off' : 'Stick back'; return o; }
  if (T === 'push') { apOff(s); P.thc = lim_((P.thc === undefined ? s.th / RD : P.thc) - 1.5 * dt, -7, 5); o.nd = holdPitch(s, P.thc); o.lever = 1; o.step = 7; o.say = s.kt > vmoAt(s.pos[1]) ? 'Real speed is above VMO' : '“We are stalling!” Nose down, TOGA'; return o; }
  if (T === 'believe') { const ra = s.pos[1] / FT; P.ai = undefined; o.nd = Math.cos(s.gam) + lim_((-2700 * FT / 60 - s.vv) * 0.05, -0.3, 0.3); o.lever = 0.02; o.step = 7; o.say = ra < 1000 ? '“Terrain, pull up!”' : ra < 2500 ? 'Radio altimeter: ' + Math.round(ra / 100) * 100 + ' ft. Ignored' : 'Altimeter frozen, still descending'; return o; }
  // Nach Lehrbuch
  const air = C.roll ? 0 : 0.8;
  if (u < air) { o.nd = holdPitch(s, P.th0); o.step = 1; o.say = '“Unreliable speed!”'; return o; }
  if (s.ap || s.athr || u < air + 0.8) { apOff(s); o.nd = holdPitch(s, P.th0); o.step = 2; o.say = 'Autopilot, flight directors, autothrust off'; return o; }
  if (C.hold) {                                                          // Bahn ist sicher: Pitch und Schub für den Horizontalflug lassen
    const L = levelFor(ft, vRef(ft), s.conf); if (P.h0 === undefined) P.h0 = s.pos[1]; o.nd = lim_(holdAlt(s, P.h0), 0.75, 1.25); o.lever = L.lever; const cl = A.sys.every(y => y.pit === 'ok' && y.ic < 0.05);
    o.step = u < 8 ? 3 : u < 16 ? 4 : cl ? 6 : 5; o.say = u < 8 ? `Hold ${L.th.toFixed(1)}° and ${Math.round(n1Of(L.lever))} % N1` : u < 16 ? 'Altitude is good: stay level' : cl ? 'Speeds agree again. Keep checking' : 'Compare three speeds, table and GPS'; return o;
  }
  const M_ = memItem(ft - (C.elev || 0)), up = C.hTo * FT; if (s.lift && s.t > s.lift + 5) s.gear = false;
  if (!P.lev && s.pos[1] > up - Math.max(0, s.vv) * 6) P.lev = P.t;
  if (!P.lev && (C.roll || u < (s.scn === 'static' ? 99 : 18))) { o.nd = holdPitch(s, M_.th); o.lever = M_.lever; o.step = 3; o.say = `${M_.th}° nose up, thrust ${M_.n}`; return o; }
  if (!P.lev) { P.lev = P.t; } if (P.hl === undefined) P.hl = s.pos[1] + s.vv * 5;
  const v = s.conf ? 185 : 250, L = levelFor(ft, v, s.conf), lu = P.t - P.lev; o.nd = holdAlt(s, P.hl); o.lever = lim_(L.lever + (C.src ? lim_((v - s.kt) * 0.004, -0.15, 0.15) : 0), 0, 1); o.step = lu < 9 ? 4 : lu < 18 ? 5 : 6;
  o.say = lu < 9 ? `Level off: ${L.th.toFixed(1)}°, ${Math.round(n1Of(L.lever))} % N1` : lu < 18 ? (s.scn === 'static' ? 'Height from GPS and radio altimeter' : 'Compare three speeds, table and GPS') : { climb: 'Captain is wrong: switch to ADR 3', two: 'First officer is right: “You have control”', covers: 'No good speed: land with the table', static: 'No good static pressure: table and GPS' }[s.scn]; if (o.step === 6 && C.src !== undefined) s.src = C.src; return o;
}
function flyPilot(s, P, dt) {
  const o = pilotStep(s, P, dt), k = 1 - Math.exp(-dt / 0.16); P.x += (o.x - P.x) * k; P.y += (stickFor(s, o.nd) - P.y) * k; s.lever += lim_(o.lever - s.lever, -0.5 * dt, 0.5 * dt); P.step = o.step; P.say = o.say; return { x: P.x, y: P.y };
}
// Ein Zeitschritt des Ganzen: Flug oder Startlauf, Klappen und Fahrwerk, Luftdaten
function stepAll(s, st, dt) { if (s.roll) rollStep(s, dt); else step(s, st, dt); s.gearPos += lim_((s.gear ? 1 : 0) - s.gearPos, -dt / 8, dt / 8); s.confPos += lim_(s.conf - s.confPos, -dt / 4, dt / 4); stepAir(s.air, s, dt); }

/* ---------- Beurteilung ---------- */
const newLog = s => ({ h0: s.pos[1], hMin: s.pos[1], hMax: s.pos[1], ktMin: 999, ktMax: 0, over: 0, stallT: 0, off: 0, ok: 0, rec: 0, t: 0, raMin: 1e9, gap: 0 });
function logStep(L, s, dt) {
  L.t += dt; if (s.roll) { if (s.roll.st === 'stop' && s.roll.V < 0.5) { L.rec = L.rec || L.t; L.stop = s.pos[0]; } if (s.roll.st === 'stop') L.vStop = L.vStop || s.kt; return L; }
  const C = SCN[s.scn], h = s.pos[1], g = Math.abs(s.air.sys[0].kt - s.kt); L.hMin = Math.min(L.hMin, h); L.hMax = Math.max(L.hMax, h); L.ktMin = Math.min(L.ktMin, s.kt); L.ktMax = Math.max(L.ktMax, s.kt); L.over = Math.max(L.over, s.kt - vmoAt(h)); if (s.a > s.cf.sw * RD) L.stallT += dt; L.gap = Math.max(L.gap, g); L.raMin = Math.min(L.raMin, h - GH);
  if (!s.ap && !s.athr && !L.off && L.t >= C.t0) L.off = L.t;
  const vsw = vAt(s.conf, 'sw', h, 1), good = Math.abs(s.ph) < 12 * RD && Math.abs(s.vv) < 4 && s.kt > vsw * 1.08 && s.kt < vmoAt(h) && !s.ap && !s.athr && s.th < 12 * RD; L.ok = good ? L.ok + dt : 0; if (!L.rec && L.ok > 6 && L.t > C.t0 + 18) L.rec = L.t; return L;
}
function judge(L, id, trust, stopped) {
  const C = SCN[id], o = [], f = v => Math.round(v).toLocaleString('en-US');
  if (C.roll && stopped) { o.push([true, `Stopped from ${Math.round(L.vStop)} kt`]); o.push([L.vStop <= 100, L.vStop <= 100 ? 'Rejected in the low speed range' : L.vStop <= V1 ? 'Rejected late, but before V1' : 'Rejected after V1']); o.push([L.stop < 3000, L.stop < 3000 ? `${f((3000 - L.stop) / 10) * 10 || f(3000 - L.stop)} m of runway left` : 'Beyond the end of the runway']); return { list: o, ok: o.every(q => q[0]), rec: true }; }
  if (!C.roll && !C.hand) o.push([L.off > 0 && L.off - C.t0 < (C.react || 8) + 12, L.off ? `Automation off ${Math.max(0, Math.round(L.off - C.t0))} s after the failure` : 'Automation stayed on']);
  o.push([L.stallT < 0.3, L.stallT < 0.3 ? 'No stall warning' : `Stall warning for ${Math.max(1, Math.round(L.stallT))} s`]); o.push([L.over < 3, L.over < 3 ? 'Real speed stayed below VMO' : `VMO exceeded by ${Math.round(L.over)} kt`]);
  if (id === 'static') o.push([L.raMin > 1000 * FT, `Lowest height above ground ${f(L.raMin / FT / 10) * 10 || f(L.raMin / FT)} ft`]); else if (C.hold) { const d = Math.max(L.hMax - L.h0, L.h0 - L.hMin) / FT; o.push([d < 1000, `Altitude moved by ${f(d)} ft`]); }
  if (trust !== undefined) o.push([trust === C.trust, trust === C.trust ? 'Picked the right source' : 'Trusted the wrong source']); o.push([!!L.rec && !L.crash, L.crash ? 'Flew into the ground' : L.rec ? 'Stable, level flight at the end' : 'Not stable at the end']); o.push([true, `Real speed ${Math.round(L.ktMin)} to ${Math.round(L.ktMax)} kt`]);
  return { list: o, rec: !!L.rec && !L.crash, ok: o.every(q => q[0]) };
}
// Eine Situation mit einer Technik ganz durchfliegen
function flyScn(id, tech, T, every) {
  const s = startScn(id), P = newPilot(tech), L = newLog(s), dt = 1 / 120, path = []; let k = 0;
  for (let t = 0; t < (T || SCN[id].end); t += dt) { scnEvent(s, id, t); const st = flyPilot(s, P, dt); stepAll(s, st, dt); logStep(L, s, dt); if (every && k++ % Math.round(every / dt) === 0) path.push({ t, ft: s.pos[1] / FT, kt: s.kt, i: s.air.sys.map(y => y.kt), hi: s.air.sys[0].h / FT, th: s.th / RD, a: s.a / RD, lv: s.lever, st: P.step, say: P.say, sw: s.sw, ap: s.ap, vv: s.vv / FT * 60 }); if (!s.roll && s.pos[1] < 45 && !s.lift) { L.crash = true; break; } }
  return { s, L, path };
}

/* ---------- Tafeln zum Üben: welche Anzeige ist falsch? ---------- */
// Ergebnis: { ft, th, n1, exp (Fahrt nach Tabelle), kt: [3], a: 'capt' | 'fo' | 'stby' | 'two' | 'all' | 'none', good }
function randomPanel(R) {
  const u = (a, b) => a + (b - a) * R(), ft = [5000, 10000, 15000, 20000, 25000, 30000, 35000][Math.floor(R() * 7)], v = Math.round((ft < 10000 ? u(220, 260) : ft < 30000 ? u(250, 290) : u(250, 268)) / 5) * 5, L = levelFor(ft, v), n = () => v + Math.round(u(-3, 3)), wr = () => v + Math.round((R() < 0.5 ? -1 : 1) * u(38, 90)), r = R(); let kt = [n(), n(), n()], a, good = [0, 1, 2];
  if (r < 0.5) { const i = Math.floor(R() * 3); kt[i] = wr(); a = SRC[i].k; good = [0, 1, 2].filter(q => q !== i); }
  else if (r < 0.74) { const i = Math.floor(R() * 3), w = wr(); kt = [0, 1, 2].map(q => q === i ? n() : w + Math.round(u(-2, 2))); a = 'two'; good = [i]; }
  else if (r < 0.88) { const w = u(45, 80); kt = [v - Math.round(w), v + Math.round(w * 0.9), v - Math.round(w + 42)].sort(() => R() - 0.5); a = 'all'; good = []; } else a = 'none';
  return { ft, v, th: L.th, n1: n1Of(L.lever), lever: L.lever, kt, a, good };
}
const readPanel = p => { const g = [0, 1, 2].filter(i => Math.abs(p.kt[i] - p.v) < 12); return g.length === 3 ? 'none' : g.length === 0 ? 'all' : g.length === 1 ? 'two' : SRC[[0, 1, 2].find(i => !g.includes(i))].k; };
if (typeof module !== 'undefined') module.exports = { FT, KT, RD, G0, SRC, SCN, TECH, CLB, GH, V1, VR, hOfP, pAt, casOfQ, qOfCas, machOfQ, casOf, tasOf, vmoAt, vAt, newPlane, step, newAir, stepAir, vote, levelFor, memItem, n1Of, startScn, scnEvent, stepAll, newPilot, flyPilot, flyScn, judge, newLog, logStep, randomPanel, readPanel, okOf };
