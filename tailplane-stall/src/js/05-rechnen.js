// Rechnungen (auch mit node prüfbar): Längsbewegung einer DHC-6 Twin Otter mit vereistem Höhenleitwerk. Anströmwinkel am Leitwerk (Abwind
// von Flügel und Klappen, Fahrt, Schub, Nickdrehung), Ablösung an der Unterseite, Höhenruderkraft am Horn, Überziehen des Flügels zum
// Vergleich, Pilot mit richtiger und falscher Technik, Beurteilung.
// Grundlage: NASA/FAA Tailplane Icing Program (NASA/TP-2000-209908, TM-1999-208901, -208902, -208849, TM-2000-210356): Masse und Masse der
// Flosse, Leitwerkswinkel je Klappe, Fahrt und Schub, Verlust an Auftrieb und kritischem Winkel je Eisform, der Flug mit dem Abriss bei
// 85 kt. Dazwischen und danach sind die Werte geglättete Lehrwerte, keine Herstellerdaten.
// Vorzeichen: at = Anströmwinkel des Leitwerks in Grad (negativ = Luft kommt von oben), de = Höhenruder in Grad (+ = Hinterkante hoch,
// ziehen), F = Kraft am Horn in N (+ = ziehen), CT = Schubbeiwert T/(q S).
const G0 = 9.80665, KT = 0.514444, FT = 0.3048, RD = Math.PI / 180, RHO0 = 1.225, LBF = 4.44822;
const lim_ = (v, a, b) => v < a ? a : v > b ? b : v, sgn_ = v => v < 0 ? -1 : 1, ss_ = (x, a, b) => { const u = lim_((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const rhoAt = h => RHO0 * Math.pow(1 - 2.25577e-5 * Math.max(0, h), 4.2559), tasOf = (kt, h) => kt * KT * Math.sqrt(RHO0 / rhoAt(h)), iasOf = (V, h) => V * Math.sqrt(rhoAt(h) / RHO0) / KT;

const AC = { n: 'DHC-6 Twin Otter', m: 4760, S: 39.02, c: 1.98, b: 19.81, St: 9.14, ct: 1.45, lt: 7.95, VH: 0.94, SE: 0.234, Iy: 34000, zT: 0.9, CLa: 4.6, e: 0.8, A: 10.06, UP: 26, DN: 14, cg: 0.22, FMAX: 760, QR: 1171 };
// Klappen 0, 10, 20, 30, 40°: Nullauftrieb, Widerstand, Überziehwinkel des Flügels, Leitwerkswinkel bei α = 0 und CT = 0.1, Steigung mit α,
// Wirkung des Schubs auf den Leitwerkswinkel (Grad je CT), verlangter Beiwert des Leitwerks bei α = ar
const FL = [0, 10, 20, 30, 40], TAB = {
  CL0: [0.30, 0.67, 1.00, 1.30, 1.55], CD0: [0.036, 0.046, 0.062, 0.090, 0.130], ast: [16, 14.5, 13, 12, 11],
  a0: [-1.6, -7.2, -9.0, -11.0, -12.0], k: [0.32, 0.55, 0.36, 0.22, 0.20], gT: [32, 70, 34, 34, 34], ct: [-0.12, -0.30, -0.42, -0.55, -0.62], ar: [5, 2, 0, -1, -1] };
const tab = (n, f) => { const x = lim_(f, 0, 40) / 10, i = Math.min(3, Math.floor(x)), u = x - i, t = TAB[n]; return t[i] + (t[i + 1] - t[i]) * u; };
// Eis an der Flossennase. A = kritischer Winkel (Betrag, Ruder neutral) am Flugzeug, dcl = Verlust am grössten Beiwert, da = Verlust am
// kritischen Winkel im Windkanal (Tabelle 1 der NASA-Übersicht)
const ICE = {
  clean: { n: 'Clean tail', s: 'No ice', A: 22, dcl: 0, da: 0 }, inter: { n: 'Inter-cycle ice', s: 'Left over between two boot cycles', A: 19, dcl: 30, da: 2.3 },
  boot: { n: 'Failed-boot ice', s: '22 minutes with the boots off', A: 12.6, dcl: 41, da: 7.3 }, horn: { n: 'Horn ice', s: 'Glaze ice with two horns', A: 10.3, dcl: 50, da: 9.5 } };
const critAt = (ice, de) => -(ICE[ice].A - 0.13 * de);                                   // Ziehen wölbt das Profil: etwas früherer Abriss, aber viel mehr Abtrieb
const tailAt = (a, f, CT, qr, V, on) => tab('a0', f) + tab('k', f) * a - tab('gT', f) * (CT - 0.1) + qr * AC.lt / V / RD;   // a in Grad
// Ablösung: bub = Blase an der Unterseite (0 … 1, vor dem Abriss), x = Abriss (0 … 1)
const bubOf = (at, cr) => ss_(-at, -cr - 5, -cr), sepOf = (at, cr) => ss_(-at, -cr - 0.2, -cr + 2.8);
const cltOf = (at, de, bub, x) => (-0.04 + 0.054 * at) * (1 - 0.2 * bub - 0.36 * x) - 0.04 * de * (1 - 0.2 * x);
// Luftkräfte ohne Leitwerk
const alphaSt = (f, wi) => tab('ast', f) - (wi ? 5 : 0);
function wing(a, f, wi) {
  const st = alphaSt(f, wi), s0 = tab('CL0', f), k = AC.CLa * RD, w = 2.5; let cl = s0 + k * a, x = 0;
  if (a > st - w) { const u = a - (st - w), pk = s0 + k * (st - w); cl = a < st ? pk + k * (u - u * u / (2 * w)) : Math.max(0.6 * (pk + k * w / 2), pk + k * w / 2 - (a - st) * 0.075); x = ss_(a, st - 0.5, st + 4); }
  if (a < -14) cl = s0 - k * 14 + (a + 14) * 0.02; return { cl, x, st };
}
const dragC = (cl, f, a, st) => tab('CD0', f) + cl * cl / (Math.PI * AC.A * AC.e) + (a > st - 1 ? (a - st + 1) * 0.022 : 0);
const cmWB = (a, f, cl, CT, cg, x) => 0.045 + AC.VH * tab('ct', f) - 0.010 * (lim_(a, -30, 16) - tab('ar', f)) - 0.021 * Math.min(0, a + 10) - AC.zT / AC.c * CT + cl * (cg - 0.22) - 0.16 * x;
// Kraft am Horn: Ruderausschlag gegen die Trimmung, dazu der Sog der abgelösten Strömung an der Unterseite, der das Ruder nach unten zieht
const KD = 12, sepF = (bub, x) => 130 * bub + 400 * x, forceOf = (de, tr, bub, x, q) => q / AC.QR * (KD * (de - tr) + sepF(bub, x));
const thrMax = V => Math.min(15500, 640000 / Math.max(V, 20)), idleT = V => -350;

/* ---------- Gleichgewicht: gegeben Fahrt, Klappen, Schub, Eis, Schwerpunkt ---------- */
function solve(o) {
  const f = o.f || 0, ice = o.ice || 'clean', h = o.h === undefined ? 900 : o.h, V = tasOf(o.kt, h), q = 0.5 * rhoAt(h) * V * V, CL = AC.m * G0 / (q * AC.S), CT = o.CT === undefined ? 0.1 : o.CT, cg = o.cg || AC.cg;
  let a = (CL - tab('CL0', f)) / (AC.CLa * RD); const w = wing(a, f, o.wi), at = tailAt(a, f, CT, 0, V); let de = 0, bub = 0, x = 0, need = 0;
  need = cmWB(a, f, CL, CT, cg, 0) / AC.VH;
  for (let i = 0; i < 60; i++) { const cr = critAt(ice, de); bub = bubOf(at, cr); x = sepOf(at, cr); const e = cltOf(at, de, bub, x) - need; de = lim_(de + e / 0.04 * 0.6, -AC.DN - 5, AC.UP + 10); }
  const cr = critAt(ice, de), clt = cltOf(at, de, bub, x), D = q * AC.S * dragC(CL, f, a, w.st), T = CT * q * AC.S;
  return { a, at, de, bub, x, cr, mar: at - cr, clt, need, q, V, kt: o.kt, f, CT, ice, cg, h, Lt: clt * q * AC.St, W: AC.m * G0, Lw: AC.m * G0 - clt * q * AC.St, gam: Math.asin(lim_((T - D) / (AC.m * G0), -0.5, 0.5)) / RD, F: forceOf(de, o.tr === undefined ? de - sepF(bub, x) / KD : o.tr, bub, x, q), wst: a > w.st, wmar: w.st - a, st: x > 0.35 };
}
// Fahrt, bei der der Flügel überzieht (1 g)
function vsOf(f, wi) { let lo = 30, hi = 140; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, q = 0.5 * RHO0 * (m * KT) ** 2, st = alphaSt(f, wi); if (AC.m * G0 / (q * AC.S) > wing(st, f, wi).cl) lo = m; else hi = m; } return hi; }

/* ---------- Zustand und ein Schritt ---------- */
function newPlane(o) {
  o = o || {}; const f = o.f || 0, h = (o.ft === undefined ? 3000 : o.ft) * FT, V = tasOf(o.kt, h), q = 0.5 * rhoAt(h) * V * V, gam = o.gam === undefined ? -3 : o.gam;
  let CT = o.CT; if (CT === undefined) { const CL = AC.m * G0 / (q * AC.S), a = (CL - tab('CL0', f)) / (AC.CLa * RD); CT = dragC(CL, f, a, 90) + CL * Math.sin(gam * RD); }
  const r = solve({ kt: o.kt, f, CT, ice: o.ice, h, wi: o.wi, cg: o.cg }), T = CT * q * AC.S, s = { A: AC, ice: o.ice || 'clean', wi: !!o.wi, cg: o.cg || AC.cg, pos: [0, h, 0], V, q, gam: (o.CT === undefined ? gam : r.gam) * RD, qr: 0, a: r.a * RD, de: r.de, tr: r.de - sepF(r.bub, r.x) / KD, f, fT: f, T, lever: 0, t: 0, n: 1, kt: o.kt, at: r.at, cr: r.cr, bub: r.bub, x: r.x, xw: 0, F: 0, clt: r.clt, CT, vd: 0, ap: !!o.ap, apOff: 0, pull: 0, ds: 0 };
  s.lever = lim_((T - idleT(V)) / (thrMax(V) - idleT(V)), 0, 1); s.th = s.gam + s.a; fill(s); return s;
}
function fill(s) { const c = Math.cos(s.th), n = Math.sin(s.th); s.R = [c, -n, 0, n, c, 0, 0, 0, 1]; s.vv = s.V * Math.sin(s.gam); s.Lt = s.clt * s.q * AC.St; s.mar = s.at - s.cr; }
// u: { de: verlangter Ausschlag, F: grösste Kraft der Hand, lever, f: Klappenstellung }
function step(s, u, dt) {
  s.t += dt; const h = s.pos[1], rho = rhoAt(h), V = Math.max(18, s.V), q = 0.5 * rho * V * V, W = AC.m * G0, k = q / AC.QR; s.q = q; s.kt = iasOf(V, h);
  if (u.f !== undefined) s.fT = u.f; s.f += lim_(s.fT - s.f, -1.6 * dt, (u.fr || 3.2) * dt);
  if (u.lever !== undefined) s.lever += lim_(u.lever - s.lever, -1.2 * dt, 0.9 * dt); const Tc = idleT(V) + (thrMax(V) - idleT(V)) * s.lever; s.T += (Tc - s.T) * Math.min(1, dt / 0.7); const CT = s.CT = s.T / (q * AC.S);
  /* Ruder: die Hand hält, soweit ihre Kraft reicht; sonst zieht der Sog der Ablösung das Ruder nach unten */
  const Fm = u.F === undefined ? AC.FMAX : u.F, sep = sepF(s.bub, s.x), mid = s.tr - sep / KD, d = Fm / k / KD, tgt = lim_(lim_(u.de, mid - d, mid + d), -AC.DN, AC.UP); s.torn = u.de - tgt > 1.5;
  s.de += lim_((tgt - s.de) * Math.min(1, dt / 0.08), -45 * dt, 45 * dt);
  /* Leitwerk */
  const a = s.a / RD; s.at = tailAt(a, s.f, CT, s.qr, V); s.cr = critAt(s.ice, s.de); const bt = bubOf(s.at, s.cr), xt = sepOf(s.at - (s.x > 0.4 ? 0.8 : 0), s.cr);
  s.bub += (bt - s.bub) * Math.min(1, dt / 0.12); s.x += (xt - s.x) * Math.min(1, dt / (xt > s.x ? 0.16 : 0.4)); s.clt = cltOf(s.at, s.de, s.bub, s.x);
  // Pulsieren der Blase: rüttelt am Horn, nicht an der Zelle
  s.buf = (s.bub > 0.35 ? (s.bub - 0.35) * 70 * (1 + s.x) : 0) * (Math.sin(s.t * 23) + 0.6 * Math.sin(s.t * 37 + 1)) * 0.7; s.F = forceOf(s.de, s.tr, s.bub, s.x, q) + s.buf * k;
  /* Kräfte */
  const w = wing(a, s.f, s.wi), qS = q * AC.S; s.xw = w.x; s.cl = w.cl; s.sw = a > w.st - 2.5; const L = qS * (w.cl + (s.clt - tab('ct', s.f)) * AC.SE), D = qS * dragC(w.cl, s.f, a, w.st), cm = cmWB(a, s.f, w.cl, CT, s.cg, w.x) - AC.VH * s.clt - s.qr * AC.c / V * 5;
  s.n = (L * Math.cos(s.a) + D * Math.sin(s.a)) / W; s.D = D; const Vd = (s.T * Math.cos(s.a) - D) / AC.m - G0 * Math.sin(s.gam), gd = (L + s.T * Math.sin(s.a) - W * Math.cos(s.gam)) / (AC.m * V); s.vd = Vd;
  s.qr += qS * AC.c * cm / AC.Iy * dt; s.V = Math.max(18, V + Vd * dt); s.gam += gd * dt; s.th += s.qr * dt; s.a = lim_(s.th - s.gam, -0.5, 0.6); s.th = s.gam + s.a;
  s.pos[0] += s.V * Math.cos(s.gam) * dt; s.pos[1] += s.V * Math.sin(s.gam) * dt; fill(s); return s;
}

/* ---------- Vorführungen ---------- */
// kind: 'tail' oder 'wing' (wer überzieht); ev(s, o): was vor dem Abriss geschieht; back = Klappen für das Ausleiten
const SCN = {
  flap: { n: 'Flaps to 40 on approach', s: '85 kt, failed-boot ice', kind: 'tail', ini: { ft: 1700, kt: 85, f: 20, ice: 'boot' }, back: 20, ev(s, o) { o.say = s.t < 4 ? 'Approach, flaps 20' : 'Flaps 20 to 40'; if (s.t > 4) o.f = s.tgt || 40; } },
  power: { n: 'Power up with full flaps', s: 'The NASA test flight, 7,300 ft', kind: 'tail', ini: { ft: 7300, kt: 85, f: 40, ice: 'boot', CT: 0.01 }, back: 20, ev(s, o) { o.hold = 85; o.CT = s.t < 5 ? 0.01 : Math.min(0.2, 0.01 + (s.t - 5) * 0.011); o.say = s.t < 5 ? 'Flaps 40, idle' : 'Power up slowly, speed held'; } },
  speed: { n: 'Too fast with flaps', s: 'Flaps 20, horn ice, 75 kt and faster', kind: 'tail', ini: { ft: 4200, kt: 75, f: 20, ice: 'horn' }, back: 10, ev(s, o) { o.g = s.t < 4 ? -3 : -3 - Math.min(7, (s.t - 4) * 1.1); o.CT = s.t < 4 ? undefined : 0.16; o.say = s.t < 4 ? 'Approach, flaps 20, 75 kt' : 'Nose lower, speed builds up'; } },
  ap: { n: 'Autopilot hides it', s: 'Autopilot on, flaps to 40', kind: 'tail', ini: { ft: 1900, kt: 85, f: 20, ice: 'boot', ap: true }, back: 20, ev(s, o) { o.say = !s.ap ? 'Autopilot gives up' : s.t < 4 ? 'Autopilot flies the approach' : 'Flaps 40, nobody feels the yoke'; if (s.t > 4) o.f = 40; } },
  final: { n: 'Same ice, other flaps', s: 'Failed-boot ice, 85 kt', kind: 'tail', hide: true, ini: { ft: 1700, kt: 85, f: 10, ice: 'boot' }, back: 10, ev(s, o) { o.f = s.t > 4 ? s.tgt || 10 : 10; o.say = 'Flaps ' + (s.t > 4 ? s.tgt || 10 : 10); } },
  wing: { n: 'Wing stall', s: 'Ice on the wing, too slow', kind: 'wing', ini: { ft: 2000, kt: 82, f: 10, wi: true, ice: 'inter', gam: -2 }, back: 10, ev(s, o) { o.g = -1; o.CT = s.t < 2 ? undefined : 0.0; o.say = s.t < 3 ? 'Approach, flaps 10' : s.sw ? 'Slow: airframe shakes, stall warning' : 'Power low, speed falls'; } },
};
const TECH = { ok: 'Right recovery', wrong: 'Wrong recovery', late: 'Four seconds late', none: 'Hands off' };
function startScn(id, over) { const s = newPlane(Object.assign({}, SCN[id].ini, over || {})); s.scn = id; s.tgt = over && over.tgt; return s; }
const newPilot = tech => ({ tech: tech || 'ok', i: null, k: 0, say: '', t0: 0, o: {} });
// Regler auf eine Bahn (γ in Grad), Ausgang Ruder in Grad
function onPath(s, P, g, dt, up) { if (P.i === null) { P.i = s.de; } const kq = lim_(AC.QR / s.q, 0.4, 1.8), w = lim_((g - s.gam / RD) * 0.8, -4, up || 4) - s.qr / RD; P.i = lim_(P.i + w * dt * 2.6 * kq, -AC.DN, AC.UP); return P.i + w * 1.1 * kq; }
const leverFor = (s, CT) => lim_((CT * s.q * AC.S - idleT(s.V)) / (thrMax(s.V) - idleT(s.V)), 0, 1), onSpeed = (s, P, kt) => lim_((P.lv === undefined ? (P.lv = s.lever) : (P.lv = lim_(P.lv + ((kt - s.kt) * 0.004 - s.vd * 0.05) / 60 * 4, 0, 1))) + (kt - s.kt) * 0.02 - s.vd * 0.06, 0, 1);
// Im normalen Flug trimmt der Pilot die Kraft langsam weg
const retrim = (s, dt) => { if (s.x < 0.2) s.tr += lim_(s.de + sepF(s.bub, s.x) / KD - s.tr, -3, 3) * dt * 0.25; };
const calmLever = (s, P, v, dt) => (P.lc = P.lc === undefined ? s.lever : P.lc + lim_(v - P.lc, -0.12 * dt, 0.12 * dt));
const stalled = s => { const w = SCN[s.scn] && SCN[s.scn].kind === 'wing'; return w ? s.a / RD > alphaSt(s.f, s.wi) - 0.3 : s.x > 0.45; };
// Pilot: Schritt k 0 vorher, 1 erkennen, 2 Horn, 3 Leistung, 4 Klappen, 5 abfangen, 6 fertig
function pilotStep(s, P, dt) {
  const C = SCN[s.scn], o = { de: 0, F: AC.FMAX, say: '', k: P.k }, T = P.tech, wing_ = C.kind === 'wing';
  if (!P.st && (stalled(s) || s.dead)) { P.st = s.t; P.k = 1; P.f0 = s.f; } const te = P.st ? s.t - P.st : -1;
  if (te < 0) {
    C.ev(s, o); let g = o.g === undefined ? (C.ini.gam === undefined ? -3 : C.ini.gam) : o.g;
    if (o.hold) g = Math.asin(lim_(o.CT - dragC(s.cl === undefined ? 1.02 : AC.m * G0 / (s.q * AC.S), s.f, 0, 90), -0.3, 0.3)) / RD + lim_((s.kt - o.hold) * 0.5, -2, 2);
    o.de = onPath(s, P, g, dt); o.lever = o.CT !== undefined ? leverFor(s, o.CT) : onSpeed(s, P, C.ini.kt); o.F = s.ap ? 170 : 460; if (s.ap && Math.abs(s.F) > 172 && s.t > 4) { s.ap = false; s.apOff = s.t; } return o;
  }
  if (s.ap) { s.ap = false; s.apOff = s.t; }
  const re = T === 'late' ? 4 : 0.9;
  if (T === 'none' || te < re) { o.say = wing_ ? 'Stall! The nose drops' : 'The yoke runs forward, the nose drops'; o.de = P.k0 === undefined ? (P.k0 = s.de) : P.k0; o.F = wing_ && T !== 'none' ? 300 : 60; o.lever = s.lever; if (T === 'none') o.say = 'Nobody holds the yoke'; return o; }
  const k = te - re, mv = v => { P.d = P.d === undefined ? s.de : P.d + lim_(v - P.d, -38 * dt, 38 * dt); return P.d; };
  if (T === 'wrong') {
    if (wing_) { o.k = 2; o.say = k < 6 ? 'Pulls, power back, flaps up' : 'The wing stays stalled'; o.de = mv(AC.UP); o.lever = 0; o.f = 0; }
    else { o.k = 2; o.say = k < 3 ? 'Pushes and adds full power' : 'Faster and steeper'; o.de = mv(-9); o.lever = 1; }
    return o;
  }
  if (wing_) {
    P.low = P.low || s.a / RD < alphaSt(s.f, s.wi) - 4 && k > 0.8;
    if (!P.low) { o.k = 2; o.say = k < 1.2 ? 'Push: lower the angle of attack' : 'Full power, wings level'; o.de = mv(-6); o.lever = k > 0.8 ? 1 : s.lever; P.i = null; }
    else { const fast = s.kt > 86; o.k = 5; o.say = fast ? 'Speed is back, climb gently' : 'Let the speed build up'; const g = fast ? 3 : -5; o.de = onPath(s, P, P.g = P.g === undefined ? s.gam / RD : P.g + lim_(g - P.g, -4 * dt, 3.5 * dt), dt); o.lever = 0.9; const am = alphaSt(s.f, s.wi) - 3.5; if (s.a / RD + s.qr / RD * 0.5 > am) { o.de = Math.min(o.de, s.de - (s.a / RD + s.qr / RD * 0.5 - am) * 1.2); P.i = Math.min(P.i, o.de); } }
    return o;
  }
  // Leitwerk: ziehen, Leistung zurück, Klappen zurück; danach sanft abfangen, ohne den Flügel zu überziehen
  P.free = P.free || s.at > s.cr + 1.5 && k > 0.6; o.f = k > 0.9 ? C.back : undefined; o.lever = P.free && s.gam > -6 * RD ? leverFor(s, 0.1) : 0;
  if (!P.free) { o.k = k < 0.6 ? 2 : k < 1.2 ? 3 : 4; o.say = ['', '', 'Pull the yoke back, hard', 'Power back', 'Flaps back to ' + C.back][o.k]; o.de = mv(21); P.i = null; }
  else { const g = s.gam > -4 * RD || P.lev ? (P.lev = true, 0) : 2; o.k = Math.abs(s.gam) < 3 * RD ? 6 : 5; o.say = o.k === 6 ? 'Level. Keep the flaps where they are' : 'Ease the pull, do not stall the wing'; const mg = s.kt < 78 ? 2 : 5; o.de = lim_(onPath(s, P, Math.min(g, s.gam / RD + mg), dt), -AC.DN, 22); const am = alphaSt(s.f, s.wi) - 4, ap_ = s.a / RD + s.qr / RD * 0.35; if (ap_ > am) { o.de = Math.min(o.de, s.de - (ap_ - am) * 1.2); P.i = lim_(P.i, -4, o.de); } o.lever = s.gam > -8 * RD ? onSpeed(s, P, 85) : 0; }
  return o;
}
function flyPilot(s, P, dt) { const o = pilotStep(s, P, dt); P.o = o; P.k = Math.max(P.k, o.k || 0); P.say = o.say; return o; }

/* ---------- Feste Abläufe (Lektionen) ---------- */
const RUNS = {
  flapseq: { n: 'Flaps 0 to 40', ini: { ft: 3400, kt: 85, f: 0 }, end: 60 }, flapice: { n: 'Flaps 0 to 40 with ice', ini: { ft: 3400, kt: 85, f: 0, ice: 'inter' }, end: 60 },
  push: { n: 'Pushover, iced tail', ini: { ft: 6000, kt: 75, f: 20, ice: 'boot', gam: 0 }, end: 26 }, pushclean: { n: 'Pushover, clean tail', ini: { ft: 6000, kt: 75, f: 20, gam: 0 }, end: 26 },
  safe: { n: 'Flaps 10 all the way', ini: { ft: 2600, kt: 90, f: 10, ice: 'boot' }, end: 60 },
};
function startRun(id) { const s = newPlane(RUNS[id].ini); s.run = id; s.scn = ''; return s; }
function runInput(s, P, dt) {
  const t = s.t, o = { F: AC.FMAX }; P.k = 0;
  if (s.run === 'flapseq' || s.run === 'flapice') { const f = [0, 10, 20, 30, 40][Math.min(4, Math.max(0, Math.floor((t - 2) / 11) + (t > 2 ? 1 : 0)))]; o.f = f; o.fr = 1.4; P.say = Math.abs(s.f - f) > 0.3 ? 'Flaps to ' + f : 'Flaps ' + f; o.de = onPath(s, P, -3, dt); o.lever = calmLever(s, P, onSpeed(s, P, 85), dt); retrim(s, dt); }
  else if (s.run === 'safe') { P.say = 'Flaps 10: the tail stays far from its limit'; o.de = onPath(s, P, -3, dt); o.lever = calmLever(s, P, onSpeed(s, P, 90), dt); retrim(s, dt); }
  else {
    // Schieben: erst Fahrt holen, 1.5 g ziehen, dann bis nahe 0 g drücken, dann zurück
    if (P.lv0 === undefined) P.lv0 = s.lever; o.lever = P.lv0; const F0 = s.F; if (t < 5) { P.say = 'Shallow dive for speed'; o.de = onPath(s, P, -9, dt); P.d = o.de; } else if (t < 8.2) { P.say = 'Pull up'; o.de = onPath(s, P, 14, dt, 14); P.d = o.de; } else if (t < 11.2) { P.say = s.x > 0.3 ? 'The push force has turned into a pull' : 'Push towards zero g'; P.d += lim_(P.d0 === undefined ? (P.d0 = s.tr - 9, 0) : P.d0 - P.d, -30 * dt, 30 * dt); o.de = P.d; } else { if (t < 13.5) { P.say = s.x > 0.2 ? 'Pull to stop the pitch-down' : 'Back to level'; P.i = s.de; P.d += lim_(s.tr + (s.x > 0.2 ? 20 : 7) - P.d, -40 * dt, 40 * dt); o.de = P.d; if (s.gam > -4 * RD) P.i = s.de; if (s.x > 0.2) o.lever = 0; } else { P.say = 'Back to level'; o.de = onPath(s, P, 0, dt); } }
  }
  P.o = o; return o;
}

/* ---------- Beurteilung ---------- */
const newLog = s => ({ h0: s.pos[1], hSt: 0, hMin: s.pos[1], hMax: s.pos[1], ktMax: s.kt, thMin: s.th, Fmax: 0, atMin: s.at, st: 0, rec: 0, ok: 0, t: 0, crash: false, wst: 0, pull: 0, push: 0, pw: 0 });
function logStep(L, s, u, dt) {
  L.t = s.t; const h = s.pos[1]; if (!L.st && stalled(s)) { L.st = s.t; L.hSt = h; L.hMin = h; L.f0 = s.f; L.lv = s.lever; }
  L.hMin = Math.min(L.hMin, h); L.hMax = Math.max(L.hMax, h); L.ktMax = Math.max(L.ktMax, s.kt); L.thMin = Math.min(L.thMin, s.th); L.Fmax = Math.max(L.Fmax, Math.abs(s.F)); L.atMin = Math.min(L.atMin, s.at);
  if (L.st && !L.rec) { const te = s.t - L.st, wg = SCN[s.scn] && SCN[s.scn].kind === 'wing'; if (!L.pull && s.de > (wg ? 14 : 8)) L.pull = te + 0.01; if (!L.push && s.de < s.tr - 5 && !s.torn && te > 0.3) L.push = te + 0.01; if (!L.up && s.lever > Math.max(0.6, L.lv + 0.12)) L.up = te + 0.01; if (!L.idle && s.lever < Math.max(0.08, L.lv - 0.18)) L.idle = te + 0.01; if (!L.fb && s.fT < L.f0 - 6) L.fb = te + 0.01; if (!wg && s.a / RD > alphaSt(s.f, s.wi)) L.wst += dt; }
  const good = L.st && !stalled(s) && s.x < 0.15 && s.a / RD < alphaSt(s.f, s.wi) - 1 && s.gam > -4.5 * RD && s.kt > 58 && s.t > L.st + 1.5; L.ok = good ? L.ok + dt : 0; if (!L.rec && L.ok > 1.5) L.rec = s.t; return L;
}
const GND = 120 * FT, tooFar = s => s.pos[1] < GND || s.th < -80 * RD || s.kt > 200;
const lostFt = L => L.st ? Math.max(0, Math.round((L.hSt - L.hMin) / FT / 10) * 10) : 0;
function judge(L, s, ref) {
  const w = SCN[s.scn].kind === 'wing', o = [], rec = !!L.rec && !L.crash, lost = lostFt(L), sec = v => v < 1 ? 'at once' : 'after ' + Math.round(v) + ' s', f = v => Math.round(v).toLocaleString('en-US');
  if (w) { o.push([L.push && L.push < 4, L.push ? 'Pushed ' + sec(L.push) : 'Never pushed to lower the angle of attack']); o.push([L.up && L.up < 6, L.up ? 'Power added ' + sec(L.up) : 'No power added']); o.push([!L.fb, L.fb ? 'Flaps retracted: stall speed went up' : 'Flaps left alone']); }
  else { o.push([L.pull && L.pull < 4, L.pull ? 'Yoke pulled back ' + sec(L.pull) : 'Yoke never pulled back firmly']); o.push([L.fb && L.fb < 6, L.fb ? 'Flaps back ' + sec(L.fb) : 'Flaps left extended']); o.push([!L.up, L.up ? 'Power added: that loads the tail more' : 'No extra power']); o.push([L.wst < 0.6, L.wst < 0.6 ? 'Wing not stalled in the pull-out' : 'Pulled too long: the wing stalled too']); }
  o.push([rec && lost < Math.max(500, ref * 1.7), rec ? 'Height lost ' + f(lost) + ' ft (by the book ' + f(ref) + ' ft)' : L.crash ? 'Not recovered' : 'Not back in steady flight']); return { rec, lost, list: o, ok: o.every(q => q[0]) };
}
function flyScn(id, tech, T, over) { const s = startScn(id, over), P = newPilot(tech), L = newLog(s), dt = 1 / 120, path = []; let k = 0; for (let t = 0; t < (T || 70); t += dt) { const u = flyPilot(s, P, dt); step(s, u, dt); logStep(L, s, u, dt); if (k++ % 60 === 0) path.push([t, s.pos[1] / FT, s.kt, s.gam / RD, s.th / RD, s.a / RD, s.at, s.cr, s.x, s.de, s.F, s.n, s.f, s.CT, P.say]); if (tooFar(s)) { L.crash = true; break; } if (L.rec && s.t > L.rec + 6) break; } return { s, L, P, path }; }
function flyRun(id, T) { const s = startRun(id), P = newPilot(), L = newLog(s), dt = 1 / 120, path = []; let k = 0; for (let t = 0; t < (T || RUNS[id].end); t += dt) { const u = runInput(s, P, dt); step(s, u, dt); logStep(L, s, u, dt); if (k++ % 60 === 0) path.push([t, s.pos[1] / FT, s.kt, s.gam / RD, s.th / RD, s.a / RD, s.at, s.cr, s.x, s.de, s.F, s.n, s.f, s.CT, P.say]); } return { s, L, P, path }; }
if (typeof module !== 'undefined') module.exports = { G0, KT, FT, RD, LBF, AC, FL, TAB, ICE, tab, critAt, tailAt, bubOf, sepOf, cltOf, wing, alphaSt, forceOf, thrMax, solve, vsOf, newPlane, step, SCN, TECH, RUNS, startScn, startRun, newPilot, flyPilot, runInput, flyScn, flyRun, newLog, logStep, judge, lostFt, tooFar, stalled, sepF };
