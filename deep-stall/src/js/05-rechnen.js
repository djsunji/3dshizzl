// Rechnungen (auch mit node prüfbar): Längsbewegung eines Flugzeugs mit T-Leitwerk (CRJ900) und eines mit tiefem Leitwerk (A321neo) bis weit
// über den Strömungsabriss hinaus. Nickmoment, Ruderwirkung und Trimmung über dem Anstellwinkel, Rüttler und Drücker, Bremsschirm am Heck,
// Piloten mit richtiger und falscher Technik, Beurteilung.
// Grundlage: Nickmoment eines zweistrahligen Flugzeugs mit T-Leitwerk aus dem Windkanal der NASA (Cunningham u. a. 2018, Bild 24 und 25; Fläche,
// Spannweite und Flügeltiefe fast wie beim CRJ900), der Abriss liegt nach der dortigen Rechnung für die wahre Grösse bei 16 Grad statt 10.
// Dämpfung und Trägheit nach NASA TN D-3370 (Powers 1966), Wirkungsgrad des Leitwerks nach NASA TM X-56882 (Taylor und Ray 1965).
// Masse, Auftrieb, Widerstand, Schub, Grenzen der Warnung und alles beim A321neo sind Lehrwerte, keine Herstellerdaten.
// Vorzeichen: de = Höhenruder in Grad (+ = Hinterkante hoch, ziehen, Nase hoch), st = Trimmung der Flosse in Grad (+ = Nase hoch), Winkel des
// Zustands im Bogenmass, a in Tabellen in Grad.
const G0 = 9.80665, KT = 0.514444, FT = 0.3048, RD = Math.PI / 180, RHO0 = 1.225;
const lim_ = (v, a, b) => v < a ? a : v > b ? b : v, sgn_ = v => v < 0 ? -1 : 1, ss_ = (x, a, b) => { const u = lim_((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, mix_ = (a, b, u) => a + (b - a) * u;
const rhoAt = h => RHO0 * Math.pow(1 - 2.25577e-5 * lim_(h, 0, 11000), 4.2559), iasOf = (V, h) => V * Math.sqrt(rhoAt(h) / RHO0) / KT, tasOf = (kt, h) => kt * KT * Math.sqrt(RHO0 / rhoAt(h));

const PL = {
  T: { k: 'T', n: 'CRJ900', tail: 'T-tail', m: 30000, S: 70.6, c: 3.37, Iy: 1.25e6, zT: 1.2, Tm: 105000, Ti: 5000, UP: 20, DN: 20, SMAX: 10, SMIN: -1, lt: 15.2, zt: 4.4 },
  L: { k: 'L', n: 'A321neo', tail: 'low tail', m: 74000, S: 122.4, c: 4.2, Iy: 4.4e6, zT: -1.3, Tm: 230000, Ti: 12000, UP: 20, DN: 20, SMAX: 10, SMIN: -1, lt: 17.5, zt: 1.5 } };
/* ---------- Tabellen über dem Anstellwinkel (Schwerpunkt 40 % der Flügeltiefe) ---------- */
const AT = [-8, 0, 4, 8, 12, 15, 16, 17, 18, 20, 22, 24, 26, 28, 30, 35, 40, 45, 50, 55, 60];
const TB = {
  // Ruder neutral, Flosse 0
  cm0: [0.29, 0.14, 0.066, -0.008, -0.082, -0.137, -0.14, -0.12, -0.07, 0.01, 0.015, 0.01, 0.01, 0.01, 0.01, 0.005, -0.06, -0.27, -0.42, -0.51, -0.57],
  // Wirkung von 20 Grad Ruder nach unten (drücken) und nach oben (ziehen), von 10 Grad Flosse
  dn: [0.57, 0.56, 0.57, 0.55, 0.53, 0.53, 0.53, 0.52, 0.50, 0.46, 0.39, 0.33, 0.28, 0.24, 0.20, 0.145, 0.17, 0.18, 0.14, 0.09, 0.07],
  up: [0.49, 0.57, 0.56, 0.57, 0.58, 0.57, 0.57, 0.57, 0.57, 0.54, 0.47, 0.40, 0.35, 0.30, 0.26, 0.205, 0.21, 0.26, 0.28, 0.24, 0.24],
  st: [0.35, 0.51, 0.55, 0.58, 0.59, 0.58, 0.57, 0.56, 0.54, 0.48, 0.42, 0.36, 0.32, 0.29, 0.26, 0.215, 0.21, 0.24, 0.21, 0.14, 0.15],
  lcm: [0.29, 0.14, 0.066, -0.008, -0.082, -0.137, -0.155, -0.175, -0.195, -0.235, -0.27, -0.305, -0.335, -0.36, -0.385, -0.45, -0.51, -0.57, -0.63, -0.69, -0.74],
  leta: [1, 1, 1, 1, 1, 1, 1, 0.99, 0.98, 0.95, 0.92, 0.88, 0.85, 0.82, 0.78, 0.70, 0.68, 0.66, 0.65, 0.64, 0.62] };
const tab = (n, a) => { const t = TB[n], x = lim_(a, AT[0], AT[AT.length - 1]); let i = 0; while (i < AT.length - 2 && x > AT[i + 1]) i++; const u = (x - AT[i]) / (AT[i + 1] - AT[i]); return t[i] + (t[i + 1] - t[i]) * u; };
const ASTALL = 16, ASHAKE = 12.5, APUSH = 15;                                          // Abriss, Rüttler, Drücker (Lehrwerte)
const sepOf = a => ss_(a, 14.5, 22);                                                   // abgerissener Teil des Flügels
const clOf = a => a < -10 ? -0.75 : a < 13 ? 0.10 + 0.085 * a : a < 16 ? 1.205 + 0.085 * ((a - 13) - (a - 13) * (a - 13) / 6) : a < 22 ? 1.3325 - 0.26 * ss_(a, 16, 22) : a < 42 ? 1.0725 + 0.03 * ss_(a, 22, 40) : 1.1025 - 0.014 * (a - 42);
const cdOf = (a, cl) => mix_(0.024 + 0.046 * cl * cl, 0.05 + cl * Math.tan(lim_(a, 0, 70) * RD) * 1.02, sepOf(a));
const effOf = (k, a) => k === 'L' ? tab('leta', a) : lim_((tab('dn', a) + tab('up', a)) / 1.10, 0, 1);   // Wirkungsgrad des Leitwerks
const wakeOf = (k, a) => k === 'L' ? 0 : lim_((1 - effOf(k, a)) / 0.68, 0, 1);                           // 1 = Leitwerk ganz im Nachlauf
// Nickmoment ohne Schub, Dämpfung und Schirm
function cmOf(k, a, de, st, cg) {
  const low = k === 'L', e = low ? tab('leta', a) : 1, cl = clOf(a), cn = cl * Math.cos(a * RD) + cdOf(a, cl) * Math.sin(a * RD), d = de / 20;
  return (low ? tab('lcm', a) : tab('cm0', a)) + (low ? 0.56 * e * d : d < 0 ? tab('dn', a) * d : tab('up', a) * d) + (low ? 0.57 * e : tab('st', a)) * st / 10 + cn * (cg - 0.40);
}
// Ruder ohne Hydraulik (Hilfsruder): im Nachlauf fehlt der Staudruck, die Luft von unten hält das Ruder oben
const pushMax = (P, drv, a) => drv === 'tab' && P.k === 'T' ? mix_(P.DN, -8, ss_(a, 20, 31)) : P.DN;
const cmq = a => a < 20 ? -15 : a < 35 ? -15 * (35 - a) / 15 : a < 40 ? 0 : a < 50 ? -28 * (a - 40) / 10 : -28, CMAD = -10;
/* ---------- Gleichgewichte: Anstellwinkel, bei denen das Nickmoment null ist ---------- */
function trims(k, de, st, cg) { const o = []; let p = cmOf(k, 0, de, st, cg); for (let a = 0.25; a <= 60; a += 0.25) { const c = cmOf(k, a, de, st, cg); if (p > 0 !== c > 0) o.push({ a: a - 0.25 * Math.abs(c) / (Math.abs(c) + Math.abs(p) || 1), stable: c < p }); p = c; } return o; }
// Grösstes und kleinstes Moment zwischen 20 und 50 Grad bei vollem Drücken: >= 0 heisst gefangen
function escape(k, st, cg, drv) { let w = -9, at = 0; for (let a = 20; a <= 50; a += 0.5) { const c = cmOf(k, a, -pushMax(PL[k], drv, a), st, cg); if (c > w) { w = c; at = a; } } return { cm: w, a: at, locked: w > -0.012 }; }
// Stetiger Sinkflug ohne Schub bei gegebenem Anstellwinkel
function glide(k, a, h) { const P = PL[k], cl = clOf(a), cd = cdOf(a, cl), cr = Math.hypot(cl, cd), V = Math.sqrt(2 * P.m * G0 / (rhoAt(h) * P.S * cr)), g = -Math.atan2(cd, Math.max(0.05, cl)); return { V, gam: g, th: a * RD + g, vv: V * Math.sin(g), kt: iasOf(V, h), cl, cd }; }
const vsOf = P => Math.sqrt(2 * P.m * G0 / (RHO0 * P.S * clOf(ASTALL))) / KT;

/* ---------- Zustand und ein Schritt ---------- */
function trimFor(k, a, cg, de) { let lo = -4, hi = 14; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (cmOf(k, a, de || 0, m, cg) > 0) hi = m; else lo = m; } return (lo + hi) / 2; }
function newPlane(o) {
  o = o || {}; const P = PL[o.pl || 'T'], h = (o.ft || 12000) * FT, kt = o.kt || vsOf(P) * 1.3, V = tasOf(kt, h), q = 0.5 * rhoAt(h) * V * V, cl = P.m * G0 / (q * P.S), a = (cl - 0.10) / 0.085, cg = o.cg || 0.40, D = q * P.S * cdOf(a, cl), st = o.st === undefined ? trimFor(P.k, a, cg) - P.zT * D / (q * P.S * P.c) * -1.6 : o.st;
  const s = { P, pl: P.k, cg, drv: o.drv || 'hyd', pus: o.pus !== false && P.k === 'T', pos: [0, h, 0], V, q, gam: 0, a: a * RD, th: a * RD, qr: 0, ad: 0, de: 0, st, T: D, lever: lim_((D - P.Ti) / (thrMax(P, h) - P.Ti), 0, 1), t: 0, kt, n: 1, sh: false, pu: false, puN: 0, puA: 0, chute: 0, chT: 0, gone: false, wk: 0, x: 0, gd: 0 };
  s.kt0 = kt; fill(s); return s;
}
const thrMax = (P, h) => P.Tm * Math.pow(rhoAt(h) / RHO0, 0.8);
function fill(s) { const c = Math.cos(s.th), n = Math.sin(s.th); s.R = [c, -n, 0, n, c, 0, 0, 0, 1]; s.vv = s.V * Math.sin(s.gam); const a = s.a / RD; s.eff = effOf(s.pl, a); s.wk = wakeOf(s.pl, a); s.x = sepOf(a); }
// u: { de: verlangtes Ruder, st: Trimmrate (-1 Nase runter … 1), lever, chute: 'out' | 'cut', fight: Pilot zieht gegen den Drücker }
function step(s, u, dt) {
  const P = s.P, h = s.pos[1], rho = rhoAt(h), V = Math.max(25, s.V), q = 0.5 * rho * V * V, W = P.m * G0, a = s.a / RD, qS = q * P.S; s.t += dt; s.q = q; s.kt = iasOf(V, h);
  if (u.lever !== undefined) s.lever += lim_(lim_(u.lever, 0, 1) - s.lever, -0.8 * dt, 0.8 * dt); if (u.st) s.st = lim_(s.st + u.st * 0.55 * dt, P.SMIN, P.SMAX);
  // Rüttler und Drücker: der Drücker kommt früher, wenn der Winkel schnell wächst, und lässt unter 10 Grad oder bei halber Last wieder los
  const lead = a + lim_(s.ad / RD, 0, 8) * 0.35; s.sh = s.pus && (a > ASHAKE || s.sh && a > ASHAKE - 0.7);
  if (s.pus) { if (!s.pu && lead > APUSH) { s.pu = true; s.puN++; s.puA = s.t; } else if (s.pu && (a < 10 || s.n < 0.5 && a < 14)) s.pu = false; } else s.pu = false;
  let want = u.de || 0; if (s.pu && !u.fight) want = Math.min(want, -14); const cap = pushMax(P, s.drv, a); s.cap = cap; s.want = want; want = lim_(want, -cap, P.UP); s.de += lim_(want - s.de, -28 * dt, 28 * dt); if (s.de < -cap) s.de = -cap;
  // Triebwerke im Nachlauf verlieren Schub
  const Tm = thrMax(P, h) * (P.k === 'T' ? 1 - 0.8 * ss_(a, 18, 28) : 1), Tc = P.Ti + (Tm - P.Ti) * s.lever; s.T += (Tc - s.T) * Math.min(1, dt / 1.6);
  // Bremsschirm am Heck: öffnet in 1.5 s, zieht in Windrichtung
  if (u.chute === 'out' && !s.chute) { s.chute = 1; s.chT = s.t; } if (u.chute === 'cut' && s.chute === 1) { s.chute = 2; s.gone = true; }
  const ch = s.chute === 1 ? ss_(s.t - s.chT, 0.4, 1.9) : 0, Fc = 9 * ch * q; s.ch = ch;
  const cl = clOf(a), cd = cdOf(a, cl), L = qS * cl, D = qS * cd + Fc, cm = cmOf(s.pl, a, s.de, s.st, s.cg) + (cmq(a) * s.qr + CMAD * s.ad) * P.c / (2 * V) - P.zT * s.T / (qS * P.c) - Fc * Math.sin(s.a) * (P.lt + 2.5) / (qS * P.c);
  s.cl = cl; s.cd = cd; s.cm = cm; s.n = (L * Math.cos(s.a) + D * Math.sin(s.a)) / W; const Vd = (s.T * Math.cos(s.a) - D) / P.m - G0 * Math.sin(s.gam), gd = (L + s.T * Math.sin(s.a) - W * Math.cos(s.gam)) / (P.m * V);
  s.vd = Vd; s.gd = gd; s.qr += qS * P.c * cm / P.Iy * dt; s.V = Math.max(25, V + Vd * dt); s.gam += gd * dt; s.th += s.qr * dt; const a1 = lim_(s.th - s.gam, -0.3, 1.15); s.ad += ((a1 - s.a) / dt - s.ad) * Math.min(1, dt / 0.08); s.a = a1; s.th = s.gam + s.a; if (s.a >= 1.15 || s.a <= -0.3) s.qr = gd;
  s.pos[0] += s.V * Math.cos(s.gam) * dt; s.pos[1] += s.V * Math.sin(s.gam) * dt; fill(s); return s;
}

/* ---------- Vorführungen ---------- */
// pull: bis zu diesem Anstellwinkel zieht der Pilot; back: was die richtige Technik ausser Drücken noch braucht
const SCN = {
  shaker: { n: 'React to the shaker', s: 'The normal case: stall warning, push', pull: 12.5, ini: { ft: 12000, cg: 0.34 } },
  pusher: { n: 'The pusher fires', s: 'The pilot ignores the shaker', pull: 30, ini: { ft: 12000, cg: 0.36 } },
  deep: { n: 'Into the deep stall', s: 'Test flight, pusher switched off', pull: 26, ini: { ft: 18000, cg: 0.40, pus: false } },
  tab: { n: 'Elevator without hydraulics', s: 'Tab-driven, as on early jets', pull: 26, ini: { ft: 18000, cg: 0.40, pus: false, drv: 'tab' } },
  trim: { n: 'Trim runs nose-up', s: 'The stabiliser keeps moving', pull: 26, back: 'trim', ini: { ft: 18000, cg: 0.40, pus: false } },
  chute: { n: 'Tail parachute', s: 'The last way out on a test flight', pull: 26, back: 'chute', ini: { ft: 18000, cg: 0.40, pus: false, drv: 'tab' } },
  low: { n: 'Low tail, same pull', s: 'A321neo, for comparison', pull: 26, ini: { pl: 'L', ft: 12000, cg: 0.34, pus: false } },
};
const TECH = { ok: 'Right recovery', late: 'Reacts late', wrong: 'Keeps pulling', none: 'Lets go of the column' };
function startScn(id, over) { const s = newPlane(Object.assign({}, SCN[id].ini, over || {})); s.scn = id; return s; }
const newPilot = tech => ({ tech: tech || 'ok', i: null, k: 0, say: '', o: {} });
// Regler auf eine Bahn (γ in Grad): Ruder in Grad; mx = höchster erlaubter Anstellwinkel
function onPath(s, P, g, dt, mx) {
  if (P.i === null) P.i = s.de; const kq = lim_(6500 / s.q, 0.35, 2.2), w = lim_((g - s.gam / RD) * 0.55, -3, 3) - s.qr / RD; let e = w; const over = s.a / RD + s.qr / RD * 0.8 - (mx || 99); if (over > 0) e = Math.min(e, -over * 1.2);
  P.i = lim_(P.i + e * dt * 1.9 * kq, -s.P.DN, s.P.UP); return lim_(P.i + e * 2.0 * kq, -s.P.DN, s.P.UP);
}
// Regler auf einen Anstellwinkel (Grad)
function onAoa(s, P, aT, dt) { if (P.i === null) P.i = s.de; const kq = lim_(6500 / s.q, 0.35, 2.2), e = lim_(aT - s.a / RD, -6, 6) * 0.9 - (s.qr - s.gd) / RD * 0.9; P.i = lim_(P.i + e * dt * 1.2 * kq, -s.P.DN, s.P.UP); return lim_(P.i + e * 2.4 * kq, -s.P.DN, s.P.UP); }
const isStalled = s => s.a / RD > ASTALL + 0.5, isDeep = s => s.a / RD > 27;
const EV = s => SCN[s.scn].pull <= ASHAKE ? s.a / RD > ASHAKE : SCN[s.scn].ini.pus !== false ? s.puN > 0 : isStalled(s);     // ab hier zählt die Uhr
// Schritte k: 0 vorher, 1 erkennen, 2 drücken, 3 Trimmung, 4 Schirm, 5 Schub und Fahrt, 6 abfangen, 7 fertig
function pilotStep(s, P, dt) {
  const C = SCN[s.scn], o = { de: 0, say: '', k: P.k }, T = P.tech, a = s.a / RD; if (!P.ev && EV(s)) { P.ev = s.t; P.k = 1; } const te = P.ev ? s.t - P.ev : -1, mv = (v, r) => { P.d = P.d === undefined ? s.de : P.d + lim_(v - P.d, -(r || 25) * dt, (r || 25) * dt); P.i = null; return P.d; };
  if (te < 0) {
    // Leerlauf, Höhe halten: die Fahrt sinkt, der Pilot zieht immer mehr
    o.lever = s.t < 3 ? s.lever : 0; o.say = s.t < 3 ? 'Level flight, ' + Math.round(s.kt) + ' kt' : s.sh ? 'Stick shaker: the pilot keeps pulling' : 'Thrust idle, height held: speed falls'; o.de = onPath(s, P, 0, dt); if (C.pull > 13 && a > 12.5) { o.de = Math.max(o.de, mv(a < 15 ? 12 : 7, 5)); P.i = P.d; o.say = s.sh ? 'Stick shaker: the pilot keeps pulling' : 'He pulls on, past the stall'; } if (C.back === 'trim' && a > 8) { o.st = 1; o.say = 'The trim runs nose-up'; }
    // Beim Langsamerwerden trimmt der Pilot nach, wie im normalen Flug
    if (C.pull > 13 && C.back !== 'trim' && s.t > 3 && a < 12.5 && s.st < (s.pl === 'T' && !s.pus ? 3 : 1.5)) o.st = 0.3; return o;
  }
  const re = T === 'late' ? (C.pull > 13 ? s.pus ? 3 : s.pl === 'T' ? C.back === 'trim' ? 24 : 15 : 6 : 6) : s.drv === 'tab' ? 5 : 0.8;
  if (te < re) { o.say = s.pu && T !== 'wrong' ? 'Stick pusher: the column moves forward' : !isStalled(s) ? 'Shaker: the wing is close to its stall' : isDeep(s) ? 'The nose keeps rising' : 'The wing has stalled'; o.de = T === 'ok' && te > 0.4 && s.pu ? 0 : C.pull < 13 ? onPath(s, P, 0, dt) : mv(a > 18 ? 0 : 8, 12); o.lever = 0; if (T === 'late' && s.pus) o.fight = C.pull > 13; if (C.back === 'trim') o.st = 1; return o; }
  const k = te - re;
  if (T === 'none') { P.k = 1; if (a < 9 && s.kt > 150) { o.say = 'The nose has dropped by itself'; o.de = onPath(s, P, Math.min(1, s.gam / RD + 5), dt, 10.5); o.lever = 0.6; o.k = 6; P.low = true; return o; } o.say = isDeep(s) ? 'Nobody pushes: it settles in the deep stall' : 'Column released'; o.de = mv(0); o.lever = 0; if (C.back === 'trim') o.st = 1; return o; }
  if (T === 'wrong') { o.k = 1; o.fight = true; o.de = mv(20, 6); o.lever = k > 1 ? 1 : 0; o.say = isDeep(s) ? 'Full power and full pull: trapped' : s.pu ? 'He pulls against the pusher' : 'Pulls and adds power'; if (C.back === 'trim') o.st = 1; return o; }
  if (C.back === 'chute') {
    // Prüfflug: erst drücken, dann der Schirm
    if (!P.low) { o.de = mv(-20); o.lever = 0; if (k < 5) { o.k = 2; o.say = k < 1.5 ? 'Full push' : 'The elevator does not follow'; } else { o.k = 4; o.chute = 'out'; o.say = s.ch < 0.6 ? 'Tail parachute out' : 'It pulls the tail up, the nose falls'; } if (a < 20 && a + lim_(s.qr / RD, -20, 0) * 0.55 < 9.5) P.low = true; if (!P.low) return o; }
    if (s.chute === 1) { o.k = 4; o.de = lim_(onAoa(s, P, 6, dt), -9, 9); P.i = lim_(P.i, -9, 9); if (s.kt > 150) o.chute = 'cut'; o.say = 'Out of the stall: cut the parachute'; return o; }
  }
  P.low = P.low || k > 0.3 && a < 15 && a + lim_(s.qr / RD, -20, 0) * 0.45 < 9.5;
  if (!P.low) { const st = !s.noTrim && (C.back === 'trim' || T === 'late' && k > 7); o.k = 2; o.de = mv(-20); o.lever = 0.15; o.say = k < 1.4 ? 'Push: lower the angle of attack' : s.drv === 'tab' && s.de > -8 ? 'Full push, but the elevator stays up' : isDeep(s) ? 'Hold the full push. Be patient' : 'Hold the push until the wing flies'; if (st && (T === 'ok' ? k > 0.5 : k > 6)) { o.st = -1; o.k = 3; o.say = 'Trim nose-down as well'; } return o; }
  // Der Flügel trägt wieder: Fahrt holen, dann sanft abfangen
  const vr = vsOf(s.P) * 1.22; if (s.kt > vr) P.fast = true; const fast = P.fast, near = s.gam > -4 * RD; if (P.i === null) P.i = 0; o.k = near && fast ? 7 : fast ? 6 : 5;
  o.lever = !fast ? 1 : s.kt > vr * 1.12 ? 0.05 : 0.6; if (near) o.lever = s.kt > vr * 1.1 ? 0.35 : 0.8; if (C.back === 'trim' && s.st > trimFor(s.pl, 6, s.cg)) o.st = -1;
  o.say = o.k === 7 ? 'Level flight. Well above the stall speed' : fast ? 'Raise the nose gently, stay below the shaker' : 'Wing flies again: thrust, let the speed build up';
  o.de = near && fast ? onPath(s, P, 1, dt, 10.5) : onAoa(s, P, fast ? 10 : 6, dt); return o;
}
function flyPilot(s, P, dt) { const o = pilotStep(s, P, dt); P.o = o; P.k = Math.max(P.k, o.k || 0); P.say = o.say; return o; }

/* ---------- Beurteilung ---------- */
const newLog = s => ({ h0: s.pos[1], hSt: 0, hMin: s.pos[1], hMax: s.pos[1], aMax: s.a, vMin: 0, thMin: s.th, thMax: s.th, ev: 0, rec: 0, ok: 0, t: 0, crash: false, deep: 0, thDeep: null });
function logStep(L, s, u, dt) {
  L.t = s.t; const h = s.pos[1], a = s.a / RD; if (!L.ev && EV(s)) { L.ev = s.t; L.hSt = L.hMin = h; L.lv = s.lever; }
  L.hMin = Math.min(L.hMin, h); L.hMax = Math.max(L.hMax, h); L.aMax = Math.max(L.aMax, s.a); L.vMin = Math.min(L.vMin, s.vv); L.thMin = Math.min(L.thMin, s.th); L.thMax = Math.max(L.thMax, s.th); if (isDeep(s)) L.deep += dt; if (L.deep > 6) L.thDeep = s.th;
  if (L.ev && !L.rec) { const te = s.t - L.ev; if (!L.push && s.want < -9 && !s.pu) L.push = te + 0.01; if (s.want < -9 && !s.pu) L.held = (L.held || 0) + dt; if (u.fight && s.pu) L.fight = (L.fight || 0) + dt; if (!L.up && s.lever > 0.7) { L.up = te + 0.01; L.upA = a; } if (!L.trim && u.st < 0) L.trim = te + 0.01; if (s.chute) L.ch = true; if (s.gone) L.cut = true; if (L.under && a > ASTALL + 0.5) L.second = true; if (te > 2 && a < 10) L.under = true; }
  const good = L.ev && a < ASHAKE && s.gam > -3 * RD && s.kt > vsOf(s.P) * 1.12 && s.chute !== 1; L.ok = good ? L.ok + dt : 0; if (!L.rec && L.ok > 1.5) L.rec = s.t; return L;
}
const GND = 1000 * FT, tooFar = s => s.pos[1] < GND || s.kt > 335;
const lostFt = L => L.ev ? Math.max(0, Math.round((L.hSt - L.hMin) / FT / 50) * 50) : 0;
function judge(L, s, ref) {
  const C = SCN[s.scn], o = [], rec = !!L.rec && !L.crash, lost = lostFt(L), sec = v => v < 1.2 ? 'at once' : 'after ' + Math.round(v) + ' s', f = v => Math.round(v).toLocaleString('en-US'), pus = SCN[s.scn].ini.pus !== false;
  if (pus && C.pull > 13) o.push([!L.fight, L.fight ? 'Pulled against the pusher' : 'Let the pusher work']); else o.push([L.push && L.push < 3, L.push ? 'Pushed ' + sec(L.push) : 'Never pushed firmly']);
  if (C.back === 'trim') o.push([!!L.trim, L.trim ? 'Trimmed nose-down' : 'Trim left nose-up']); if (C.back === 'chute' && L.ch) o.push([!!L.cut, L.cut ? 'Parachute cut away afterwards' : 'Parachute still attached']); if (s.scn === 'deep' || s.scn === 'low') o.push([L.aMax < 27 * RD, L.aMax < 27 * RD ? 'Stayed out of the deep stall' : 'Reached ' + Math.round(L.aMax / RD) + '° angle of attack']); if (rec) o.push([!L.second, L.second ? 'Pulled too early: second stall' : 'No second stall']);
  o.push([rec && lost <= Math.max(1200, ref * 1.5), rec ? 'Height lost ' + f(lost) + ' ft (by the book ' + f(ref) + ' ft)' : L.crash ? 'Not recovered' : 'Not back in steady flight']); return { rec, lost, list: o, ok: o.every(q => q[0]) };
}
function flyScn(id, tech, T, over) { const s = startScn(id, over), P = newPilot(tech), L = newLog(s), dt = 1 / 60, path = []; let k = 0; for (let t = 0; t < (T || 120); t += dt) { const u = flyPilot(s, P, dt); step(s, u, dt); logStep(L, s, u, dt); if (k++ % 30 === 0) path.push([s.t, s.pos[1] / FT, s.kt, s.gam / RD, s.th / RD, s.a / RD, s.de, s.st, s.n, s.vv / FT * 60, s.cm, s.eff, s.pu ? 1 : 0, P.say]); if (tooFar(s)) { L.crash = true; break; } if (L.rec && s.t > L.rec + 6) break; } return { s, L, P, path }; }
if (typeof module !== 'undefined') module.exports = { G0, KT, FT, RD, PL, AT, TB, tab, ASTALL, ASHAKE, APUSH, sepOf, clOf, cdOf, effOf, wakeOf, cmOf, pushMax, trims, escape, glide, vsOf, trimFor, newPlane, step, SCN, TECH, startScn, newPilot, flyPilot, flyScn, newLog, logStep, judge, lostFt, tooFar, rhoAt, isDeep, isStalled };
