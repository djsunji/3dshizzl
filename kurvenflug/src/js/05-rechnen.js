// Rechenkern: Atmosphäre, Kurvenformeln, Flugzeugdaten, ein Zeitschritt für alle Flugzeuge (Autopilot, Drehbuch oder eigene Hand),
// Aufstellung der Vergleiche, Bewertung beim Selberfliegen, Übungsfragen. Ohne Browser prüfbar: node kurvenflug/src/pruefen.js
// Lage in km: x nach Osten, z nach Süden. Winkel in Grad, Fahrt in m/s (V = wahre Fahrt), Höhe in ft. Rechtskurve = Querlage positiv.
const FTK = 0.0003048, KTM = 0.514444, G0 = 9.80665, _D = Math.PI / 180, RHO0 = 1.225, A0 = 340.294, P0 = 101325;
const _cl = (v, a, b) => Math.max(a, Math.min(b, v)), w180 = a => ((a + 180) % 360 + 360) % 360 - 180, w360 = a => (a % 360 + 360) % 360;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const sstep = (a, b, v) => { const u = _cl((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

/* ---------- Atmosphäre ---------- */
const theta = ft => Math.max(0.7519, 1 - 6.8756e-6 * ft), delta = ft => ft < 36089 ? Math.pow(theta(ft), 5.2559) : 0.22336 * Math.exp((36089 - ft) / 20806);
const sigma = ft => delta(ft) / theta(ft), aOf = ft => A0 * Math.sqrt(theta(ft));
const tasOf = (ias, ft) => { const c = ias * KTM / A0, qc = Math.pow(1 + 0.2 * c * c, 3.5) - 1, M = Math.sqrt(5 * (Math.pow(qc / delta(ft) + 1, 2 / 7) - 1)); return M * aOf(ft) / KTM; };   // kt → kt
const iasOf = (tas, ft) => { const M = tas * KTM / aOf(ft), qc = (Math.pow(1 + 0.2 * M * M, 3.5) - 1) * delta(ft); return A0 * Math.sqrt(5 * (Math.pow(qc + 1, 2 / 7) - 1)) / KTM; };

/* ---------- Kurvenformeln (Horizontalflug, koordiniert) ---------- */
const nOf = b => 1 / Math.cos(b * _D), bankOf = n => Math.acos(1 / n) / _D;
const radius = (tas, b) => Math.pow(tas * KTM, 2) / (G0 * Math.tan(Math.abs(b) * _D));          // m, tas in kt
const rateOf = (tas, b) => G0 * Math.tan(b * _D) / (tas * KTM) / _D;                             // Grad je Sekunde
const bankFor = (tas, rate) => Math.atan(rate * _D * tas * KTM / G0) / _D;                      // Querlage für eine Drehrate
const ruleBank = tas => tas / 10 + 7;                                                          // Faustregel Rate one

/* ---------- Flugzeuge ----------
   Cessna 172S: Handbuch (48 KIAS ohne Klappen, 105 KIAS VA, +3.8 g). A321neo und F/A-18C: Lehrwerte für Widerstand, Auftrieb und Schub,
   Lastgrenzen 2.5 g und 7.5 g (Schweizer Luftwaffe). cla: Auftriebsanstieg je Grad, a0: Nullauftrieb, cy: Seitenkraft je rad Schiebewinkel. */
const TYPES = {
  c172: { n: 'Cessna 172', m: 1157, S: 16.17, cd0: 0.034, k: 0.0566, clm: 1.88, cla: 0.0803, a0: 3, cy: 0.33, nmax: 3.8, roll: 24, span: 11, len: 8.3, vmin: 40, vmax: 160 },
  a321: { n: 'A321neo', m: 75000, S: 122.6, cd0: 0.022, k: 0.040, clm: 1.45, cla: 0.096, a0: 2, cy: 0.7, nmax: 2.5, roll: 8, span: 35.8, len: 44.5, vmin: 140, vmax: 340 },
  f18: { n: 'F/A-18C', m: 16000, S: 37.16, cd0: 0.021, k: 0.13, clm: 1.6, cla: 0.066, a0: 0, cy: 0.8, nmax: 7.5, roll: 90, span: 12.3, len: 17.1, vmin: 120, vmax: 550 },
};
const thrust = (T, V, ft) => { const s = sigma(ft), M = V / aOf(ft); return T === TYPES.c172 ? Math.min(2300, 0.74 * 134200 * (1.132 * s - 0.132) / V) : T === TYPES.a321 ? 286000 * Math.pow(s, 0.8) * (1 - 0.45 * Math.min(0.85, M)) : 158000 * Math.pow(s, 0.8); };
const nStall = (T, V, ft) => 0.5 * RHO0 * sigma(ft) * V * V * T.S * T.clm / (T.m * G0);
const dragG = (T, V, ft, n, sl) => { const q = 0.5 * RHO0 * sigma(ft) * V * V, cl = n * T.m * G0 / (q * T.S), b = (sl || 0) * _D; return q * T.S * (T.cd0 + T.k * cl * cl + 0.9 * b * b) / (T.m * G0); };   // Widerstand in g
const alphaOf = (T, V, ft, n) => n * T.m * G0 / (0.5 * RHO0 * sigma(ft) * V * V * T.S) / T.cla - T.a0;
const vStall = (T, n, ft) => iasOf(Math.sqrt(2 * T.m * G0 * Math.max(0.05, n) / (RHO0 * sigma(ft) * T.S * T.clm)) / KTM, ft);   // KIAS beim Lastvielfachen n
const nSust = (T, V, ft) => { const q = 0.5 * RHO0 * sigma(ft) * V * V, cd = thrust(T, V, ft) / (q * T.S) - T.cd0; return cd <= 0 ? 0 : Math.min(Math.sqrt(cd / T.k) * q * T.S / (T.m * G0), nStall(T, V, ft), T.nmax); };   // hält Fahrt und Höhe
const nTop = (T, V, ft) => Math.min(T.nmax, nStall(T, V, ft));
const vCorner = (T, ft) => vStall(T, T.nmax, ft);
const sideG = (T, V, ft, sl) => T.cy * sl * _D * 0.5 * RHO0 * sigma(ft) * V * V * T.S / (T.m * G0);   // Seitenkraft in g, nach rechts positiv; sl > 0: Nase rechts der Bahn

/* ---------- Ein Flugzeug: Zustand s, Befehl c, Drehbuch f(s, c, dt) ---------- */
function plane(type, o) {
  const T = TYPES[type], ft = o.ft === undefined ? 4000 : o.ft, V = tasOf(o.ias || 100, ft) * KTM, bank = o.bank || 0;
  const s = Object.assign({ type, T, x: 0, z: 0, ft, hdg: 0, gam: 0, V, bank, sl: 0, n: nOf(bank), y: 0, rate: 0, vs: 0, a: 0, trk: o.hdg || 0, gs: V / KTM, gu: 0, gv: 0, stall: false, t: 0, turned: 0 }, o.s, { hdg: o.hdg || 0, x: o.x || 0, z: o.z || 0 });
  s.c = Object.assign({ bank, sl: 0, V, pw: 'hold', power: 0.6, pull: 'level', nfix: 1, gam: 0, nose: 2.5, ft0: ft, rr: 0 }, o.c); s.f = o.f || null; s.col = o.col || '#e0257a'; s.name = o.name || T.n; s.cx = o.cx; s.a = alphaOf(T, V, ft, s.n); s.sl = s.c.sl;
  return s;
}
function step(s, W, dt) {
  const T = s.T, c = s.c; if (s.f) s.f(s, c, dt, W); s.t += dt; const g = G0, cg = Math.cos(s.gam * _D);
  s.sl += _cl(c.sl - s.sl, -7 * dt, 7 * dt); s.y = sideG(T, s.V, s.ft, s.sl);
  const top = nStall(T, s.V, s.ft), cb = Math.cos(s.bank * _D), sb = Math.sin(s.bank * _D); let n;
  if (c.pull === 'fix') n = c.nfix;
  else if (c.pull === 'nose') { s.nose = s.nose === undefined ? c.nose : s.nose + _cl(c.nose - s.nose, -4 * dt, 4 * dt); const al = (s.nose - s.gam) / Math.max(0.2, cb); n = (al + T.a0) * T.cla * top / T.clm; }
  else { const gt = c.pull === 'level' ? _cl((c.ft0 - s.ft) * 0.02, -6, 6) : c.gam; n = (cg + _cl(gt - s.gam, -8, 8) * _D * s.V / g * 1.2 + s.y * sb) / Math.max(0.12, cb); }
  if (c.pull !== 'nose' && !c.free) n = Math.min(n, T.nmax * 1.02);
  if (n > top * 1.0005 && !s.stall) { s.stall = true; s.ts = s.t; } else if (s.stall && n < top * 0.93 && !c.spin) s.stall = false;
  if (s.stall) n = Math.min(n, top) * 0.86;
  s.n += (n - s.n) * Math.min(1, dt * 9); if (!s.stall) s.n = Math.min(s.n, top);
  // Rollen: im Überziehen kippt das Flugzeug zu der Seite, auf die es giert
  const rr = c.rr || T.roll; let p = _cl((c.bank - s.bank) * 2.2, -rr, rr);
  if (s.stall) { const d = Math.abs(s.sl) > 2.5 ? Math.sign(s.sl) : 0; s.pr = (s.pr || 0) + (d * 55 - (s.pr || 0)) * Math.min(1, dt * 1.6); p = d ? s.pr : p * 0.3; } else s.pr = 0;
  s.bank += p * dt;
  s.gam += _cl(g / s.V * (s.n * Math.cos(s.bank * _D) - s.y * Math.sin(s.bank * _D) - cg) / _D, -40, 40) * dt; s.gam = _cl(s.gam, -80, 60);
  s.rate = g / (s.V * Math.max(0.25, cg)) * (s.n * Math.sin(s.bank * _D) + s.y * Math.cos(s.bank * _D)) / _D;
  const h0 = s.hdg; s.hdg = w360(s.hdg + s.rate * dt); s.turned += s.rate * dt;
  const D = dragG(T, s.V, s.ft, s.n, s.sl) * (s.stall ? 1.6 : 1); let ac;
  if (c.pw === 'hold') ac = _cl((c.V - s.V) * 0.5, -3, 3); else ac = (c.power * thrust(T, s.V, s.ft) / (T.m * g) - D - Math.sin(s.gam * _D)) * g;
  const V0 = s.V; s.V = Math.max(12, s.V + ac * dt);
  const hm = (h0 + s.rate * dt / 2) * _D, vh = (V0 + s.V) / 2 * cg, w = W && W.ws ? W.ws * KTM : 0, wu = -Math.sin((W ? W.wd : 0) * _D) * w, wv = Math.cos((W ? W.wd : 0) * _D) * w;
  s.gu = Math.sin(hm) * vh + wu; s.gv = -Math.cos(hm) * vh + wv; s.x += s.gu * dt / 1000; s.z += s.gv * dt / 1000; s.gs = Math.hypot(s.gu, s.gv) / KTM; s.trk = w360(Math.atan2(s.gu, -s.gv) / _D);
  const vz = (V0 + s.V) / 2 * Math.sin(s.gam * _D); s.ft += vz * dt / 1000 / FTK; s.vs = vz * 196.85; s.a = _cl(alphaOf(T, s.V, s.ft, s.stall ? s.n / 0.62 : s.n), -6, s.stall ? 26 : 22);
  return s;
}
// Ablesewerte
const ballOf = s => -Math.atan2(s.y, Math.max(0.2, s.n)) / _D;                                     // Ausschlag der Kugel in Grad, rechts positiv
const tasKt = s => s.V / KTM, iasKt = s => iasOf(s.V / KTM, s.ft), radOf = s => Math.abs(s.rate) < 0.05 ? Infinity : s.V * Math.cos(s.gam * _D) / (Math.abs(s.rate) * _D);
const centre = s => { const R = radOf(s) / 1000, d = Math.sign(s.rate) * R; return { x: s.x + Math.cos(s.hdg * _D) * d, z: s.z + Math.sin(s.hdg * _D) * d, R }; };
// Flügelspitzen: Fahrt innen und aussen (kt), Unterschied im Anstellwinkel bei 75 % der Halbspannweite (Grad)
function tips(s) {
  const w = s.rate * _D, cb = Math.cos(s.bank * _D), h = s.T.span / 2, vh = s.V * Math.cos(s.gam * _D), dv = Math.abs(w) * h * cb;
  const y = 0.75 * h * cb * Math.abs(w), vz = s.V * Math.sin(s.gam * _D), da = u => Math.atan2(vz, u) / _D;
  return { vi: (vh - dv) / KTM, vo: (vh + dv) / KTM, inner: (da(vh) - da(vh - y)) * cb, outer: (da(vh) - da(vh + y)) * cb };   // + : mehr Anstellwinkel als in der Mitte
}

/* ---------- Drehbücher ---------- */
// Kreis um einen festen Punkt am Boden: Querlage nach der Fahrt über Grund
const aroundPoint = (px, pz, Rm) => (s, c, dt, W) => {
  const w = (W.ws || 0) * KTM, wu = -Math.sin(W.wd * _D) * w, wv = Math.cos(W.wd * _D) * w, u = Math.sin(s.hdg * _D) * s.V + wu, v = -Math.cos(s.hdg * _D) * s.V + wv, G = Math.hypot(u, v);
  const dx = (s.x - px) * 1000, dz = (s.z - pz) * 1000, r = Math.hypot(dx, dz), out = (u * dx + v * dz) / r, an = G * G / Rm + (r - Rm) * 0.012 + out * 0.22, cs = Math.max(0.5, Math.cos((Math.atan2(u, -v) / _D - s.hdg) * _D));
  c.bank = _cl(Math.atan(an / cs / G0) / _D, 2, 60);
};
// Auf einen Kurs ausrollen: Beginn an einem Punkt, Ausleiten mit Vorhalt
const turnTo = (z0, hdg, bank) => (s, c) => { if (!s.on && s.z <= z0) s.on = 1; if (!s.on) return; const e = w180(hdg - s.hdg), lead = Math.abs(s.rate) * Math.abs(s.bank) / s.T.roll * 0.55; if (s.on === 1 && Math.abs(e) < lead) s.on = 2; c.bank = s.on === 1 ? Math.sign(e || 1) * bank : _cl(e * 2, -8, 8); };
// Steilspirale: Kurve ohne Ziehen, dann eine von zwei Reaktionen
const spiral = fix => (s, c, dt) => {
  c.free = true; const ph = s.ph || 'turn'; c.pw = 'free';
  if (ph === 'turn') { c.power = 0.72; c.pull = 'level'; c.bank = 40; if (s.t > 4) { s.ph = 'away'; } }
  else if (ph === 'away') { c.pull = 'fix'; c.nfix = 1.06; c.bank = Math.min(62, c.bank + 1.6 * dt); if (iasKt(s) > 133) { s.ph = fix; s.t1 = s.t; } }
  else if (ph === 'pull') { c.nfix = Math.min(3.9, c.nfix + 0.9 * dt); c.bank = Math.min(78, c.bank + 3.2 * dt); if (s.t - s.t1 > 9) s.end = 1; }
  else if (ph === 'roll') { c.power = 0; c.bank = 0; c.nfix = 1; if (Math.abs(s.bank) < 8) { s.ph = 'ease'; } }
  else if (ph === 'ease') { c.power = 0; c.bank = 0; c.pull = 'gam'; c.gam = Math.min(0, s.gam + 6); c.nfix = 2; if (s.gam > -1.5) { s.ph = 'done'; s.t1 = s.t; c.ft0 = s.ft; } }
  else if (ph === 'done') { c.pull = 'level'; c.power = iasKt(s) > 105 ? 0.2 : 0.62; if (s.t - s.t1 > 6) s.end = 1; }
};
// Überziehen in der Kurve: Fahrt fällt, das Höhenruder hält dagegen; danach kippt das Flugzeug je nach Schiebewinkel
const stallTurn = () => (s, c, dt) => { c.pw = 'free'; if (!s.stall) { c.power = 0.05; c.pull = 'gam'; c.gam = Math.min(1.5, (s.t - 2) * 0.35 - 1); } else { c.spin = true; if (s.t - s.ts > 3.4) s.end = 1; } };

/* ---------- Aufstellung: aus den Einstellungen eine Liste von Flugzeugen ---------- */
const HOME = { x: -4.55, z: 4.35 }, MID = { x: -3.2, z: 3.2 }, COLS = ['#38a3ff', '#3ddc7f', '#ffb21e', '#ff5a6a'];
// auf einem Kreis um cx, cz an der Stelle az (Peilung vom Mittelpunkt)
const onRing = (cx, cz, Rkm, az) => ({ x: cx + Rkm * Math.sin(az * _D), z: cz - Rkm * Math.cos(az * _D), hdg: w360(az + 90) });
function fleet(S) {
  const L = [], add = (t, ias, bank, ft, pos, o) => { const p = plane(t, Object.assign({ ias, bank, ft }, pos, o)); L.push(p); return p; }, Rk = (t, ias, ft, b) => radius(tasOf(ias, ft), b) / 1000;
  const start = { x: HOME.x - 0.55, z: HOME.z, hdg: 0 };
  switch (S.cmp) {
    case 'bank': [15, 30, 45, 60].forEach((b, i) => add('c172', S.ias, b, S.ft, start, { col: COLS[i], name: b + '°' })); break;
    case 'speed': [80, 100, 120].forEach((v, i) => add('c172', v, S.bank, S.ft, start, { col: COLS[i], name: v + ' kt' })); break;
    case 'race': [70, 100, 130].forEach((v, i) => add('c172', v, S.bank, S.ft, onRing(HOME.x, HOME.z, Rk('c172', v, S.ft, S.bank), 270), { col: COLS[i], name: v + ' kt' })); break;
    case 'mass': { const R = Rk('a321', 250, S.ft, S.bank); add('f18', 250, S.bank, S.ft, onRing(MID.x, MID.z, R, 292), { col: COLS[2] }); add('a321', 250, S.bank, S.ft, onRing(MID.x, MID.z, R, 270), { col: COLS[1] }); break; }
    case 'rate': [['c172', 80], ['c172', 120], ['a321', 180], ['a321', 250]].forEach(([t, v], i) => { const b = bankFor(tasOf(v, S.ft), 3); add(t, v, b, S.ft, onRing(MID.x, MID.z, Rk(t, v, S.ft, b), 270), { col: COLS[i], name: v + ' kt' }); }); break;
    case 'alt': [4000, 20000, 35000].forEach((ft, i) => add('a321', 250, 25, ft, onRing(MID.x + 3, MID.z - 3, Rk('a321', 250, ft, 25), 270), { col: COLS[i], name: ['4,000 ft', 'FL 200', 'FL 350'][i] })); break;
    case 'best': [['c172', 0], ['a321', 2], ['f18', 1]].forEach(([t, i]) => { const T = TYPES[t], v = vCorner(T, S.ft) * 1.01, b = bankOf(T.nmax); add(t, v, b, S.ft, start, { col: COLS[i] }); }); break;
    case 'lead': { const R = Rk('a321', 250, S.ft, 25), h = S.dh, roll = tasOf(250, S.ft) * KTM * 25 / TYPES.a321.roll / 2000, d = R * Math.tan(h / 2 * _D) + roll, z = LEADP.z; add('a321', 250, 0, S.ft, { x: LEADP.x, z: z + d + 1.6, hdg: 0 }, { col: COLS[1], name: 'Turns early', f: turnTo(z + d, h, 25) }); add('a321', 250, 0, S.ft, { x: LEADP.x, z: z + d + 1.6, hdg: 0 }, { col: COLS[3], name: 'Turns at the point', f: turnTo(z, h, 25) }); break; }
    case 'wind': { const R = radius(tasOf(S.ias, S.ft), 28), p = HOME; if (S.wmode === 'point') add('c172', S.ias, 28, S.ft, onRing(p.x, p.z, R / 1000, 270), { f: aroundPoint(p.x, p.z, R) }); else add('c172', S.ias, 28, S.ft, onRing(p.x, p.z, R / 1000, 270)); break; }
    case 'spiral': add('c172', 100, 40, 5400, { x: HOME.x, z: HOME.z, hdg: 0 }, { f: spiral(S.fix) }); break;
    case 'stall': add('c172', 62, 30, 2500, { x: -4.9, z: 5.2, hdg: 0 }, { f: stallTurn(), c: { sl: S.ball * 9 } }); break;
    default: {
      const T = TYPES[S.type], ft = S.ft, b = S.bank * S.dir; let R = S.bank ? Rk(S.type, S.ias, ft, S.bank) : 0; if (S.type === 'c172' && R > 3) R = 0;
      const q = S.type === 'c172' ? HOME : MID; add(S.type, S.ias, b, ft, R ? { x: q.x - R * S.dir, z: q.z, hdg: 0 } : { x: q.x, z: q.z, hdg: 0 }, { c: { sl: S.ball * S.dir * 9, pw: S.pw === 'hold' ? 'hold' : 'free', power: S.pw === 'full' ? 1 : S.pw === 'cruise' ? levelPower(T, tasOf(S.ias, ft) * KTM, ft) : 0, pull: S.climb ? 'gam' : S.pull, gam: S.climb, nfix: S.nfix } });
    }
  }
  return L;
}
const LEADP = { x: -4.2, z: 0 };
const levelPower = (T, V, ft) => dragG(T, V, ft, 1) * T.m * G0 / thrust(T, V, ft);                   // Leistung für den Geradeausflug

/* ---------- Selber fliegen: Aufgaben und Bewertung ---------- */
const TASKS = {
  steep: { n: 'Steep turn', s: '360° right with 45° of bank', bank: 45, dt: 0 },
  rate: { n: 'Rate one turn', s: '360° right in 2 minutes', bank: 0, dt: 120 },
  free: { n: 'Free flight', s: 'No task, all values', bank: 0, dt: 0 },
};
function newManual(task, W) { const p = plane('c172', { ias: 100, ft: 4000, hdg: 0, x: HOME.x - 0.3, z: HOME.z + 0.6, c: { pw: 'free', pull: 'nose', rr: 20 } }); p.c.power = levelPower(p.T, p.V, p.ft); p.c.nose = p.nose = alphaOf(p.T, p.V, p.ft, 1); p.task = task; p.J = { on: false, done: false, ft: 0, ias: 0, bank: [99, -99], t0: 0, stall: false, ball: 0 }; return p; }
function judge(p) {                                    // läuft bei jedem Schritt mit
  const J = p.J, K = TASKS[p.task]; if (J.done || p.task === 'free') return J; if (!J.on) { if (p.bank > 5) { J.on = true; J.t0 = p.t; J.h0 = p.hdg; p.turned = 0; } else { p.turned = 0; return J; } }
  J.ft = Math.max(J.ft, Math.abs(p.ft - 4000)); J.ias = Math.max(J.ias, Math.abs(iasKt(p) - 100)); J.ball = Math.max(J.ball, Math.abs(ballOf(p))); if (p.stall) J.stall = true;
  if (p.turned > 45 && p.turned < 325) { J.bank[0] = Math.min(J.bank[0], p.bank); J.bank[1] = Math.max(J.bank[1], p.bank); }
  if (p.turned > 300 && Math.abs(p.bank) < 3 || p.turned > 420 || p.turned < -60 || p.t - J.t0 > 260) {
    J.done = true; J.time = p.t - J.t0; J.off = p.turned - 360;
    J.rows = [['Height', Math.round(J.ft / 10) * 10 + ' ft off', J.ft <= 150], ['Speed', Math.round(J.ias) + ' kt off', J.ias <= 15], ['Roll-out heading', Math.round(Math.abs(J.off)) + '° off', Math.abs(J.off) <= 10]];
    if (K.bank) J.rows.splice(1, 0, ['Bank', J.bank[1] < -90 ? '–' : Math.round(J.bank[0]) + '° to ' + Math.round(J.bank[1]) + '°', J.bank[0] >= K.bank - 6 && J.bank[1] <= K.bank + 6]); if (K.dt) J.rows.push(['Time', Math.round(J.time) + ' s', Math.abs(J.time - K.dt) <= 12]); if (J.stall) J.rows.push(['Stall', 'yes', false]);
    J.ok = J.rows.every(r => r[2]);
  }
  return J;
}

/* ---------- Übungsfragen: [Thema, Frage, [richtig, falsch, falsch, falsch], Begründung] ---------- */
const QBANK = [
  ['forces', 'Which force makes an aircraft follow a curved path in a balanced level turn?', ['The horizontal part of the lift', 'The side force on the rudder', 'The extra thrust', 'The centrifugal force'], 'Bank tilts the lift. Its horizontal part points to the centre of the turn.'],
  ['forces', 'You roll into a level turn and keep the angle of attack and the speed. What happens?', ['The aircraft starts to descend', 'It keeps its height', 'It climbs', 'The load factor doubles'], 'Lift stays the same but tilts, so its vertical part is smaller than the weight.'],
  ['forces', 'What is the load factor in a level turn with 60° of bank?', ['2.0', '1.15', '1.41', '1.73'], '1 ÷ cos 60° = 2.'],
  ['forces', 'What is the load factor in a level turn with 45° of bank?', ['1.41', '1.15', '1.73', '2.0'], '1 ÷ cos 45° = 1.41.'],
  ['forces', 'By how much does the stall speed rise in a level turn with 45° of bank?', ['About 19 %', 'About 7 %', 'About 41 %', 'About 100 %'], 'Stall speed rises with the square root of the load factor: √1.41 = 1.19.'],
  ['forces', 'The stall speed with wings level is 100 kt. What is it at a load factor of 1.5?', ['122 kt', '111 kt', '150 kt', '141 kt'], '100 × √1.5 = 122 kt.'],
  ['forces', 'Two aircraft fly level turns with the same bank. One is twice as heavy. How do the load factors compare?', ['They are equal', 'The heavy one has twice as much', 'The heavy one has half as much', 'It depends on the wing area'], 'In a level turn the load factor depends only on the bank angle.'],
  ['radius', 'Bank stays the same and true airspeed doubles. What happens to the turn radius?', ['It becomes four times as large', 'It doubles', 'It stays the same', 'It halves'], 'Radius = V² ÷ (g × tan bank).'],
  ['radius', 'Bank stays the same and true airspeed doubles. What happens to the rate of turn?', ['It halves', 'It doubles', 'It stays the same', 'It becomes a quarter'], 'Rate = g × tan bank ÷ V.'],
  ['radius', 'An A321neo and an F/A-18C fly at the same true airspeed with the same bank. Which has the smaller radius?', ['Neither, both are equal', 'The lighter F/A-18C', 'The A321neo, it has more lift', 'The one with more thrust'], 'Mass does not appear in the formula.'],
  ['radius', 'You climb and keep the same indicated airspeed and bank. What happens to the turn radius?', ['It grows, because TAS grows', 'It shrinks, because the air is thinner', 'It stays the same', 'It grows, because the mass falls'], 'The radius depends on true airspeed.'],
  ['radius', 'What is a rate one turn?', ['3° per second', '1° per second', '6° per second', '360° in 1 minute'], '3° per second gives 360° in 2 minutes.'],
  ['radius', 'Two aircraft fly rate one turns at 100 kt and at 200 kt TAS. How do the radii compare?', ['The fast one is twice as wide', 'The fast one is four times as wide', 'They are equal', 'The fast one is half as wide'], 'At the same rate, radius = V ÷ rate, so it grows in step with the speed.'],
  ['radius', 'An aircraft turns 090° right at rate one. How long does it take?', ['30 seconds', '45 seconds', '60 seconds', '90 seconds'], '90° ÷ 3° per second = 30 s.'],
  ['radius', 'You circle with constant bank and airspeed in a steady wind. What does the track over the ground look like?', ['A row of loops drifting downwind', 'A perfect circle', 'An ellipse around a fixed point', 'A circle drifting upwind'], 'In the air it is a circle, and the air moves with the wind.'],
  ['radius', 'You want a true circle around a point on the ground in wind. Where do you need the most bank?', ['Flying downwind, highest ground speed', 'Flying upwind, lowest ground speed', 'The same bank everywhere', 'Only in the crosswind parts'], 'Highest ground speed needs the most inward pull.'],
  ['ball', 'In a right turn the ball lies on the right. What does it tell you?', ['The aircraft slips: too little rate for the bank', 'The aircraft skids: too much rate for the bank', 'The turn is balanced', 'The bank is too small for the rate'], 'Ball inside the turn = slip. More right rudder or less bank.'],
  ['ball', 'In a left turn the ball lies on the right. What do you do?', ['Press the right pedal', 'Press the left pedal', 'Increase power', 'Pull back'], 'Step on the ball. The aircraft skids: the ball is outside the turn.'],
  ['ball', 'What is a skidding turn?', ['Too much rate of turn for the bank angle', 'Too little rate of turn for the bank angle', 'A turn without any rudder', 'A turn with 30° of bank'], 'In a skid the nose points into the turn and the ball moves outwards.'],
  ['ball', 'You stall in a skidding right turn. Which way does the aircraft roll?', ['To the right, under the bottom', 'To the left, over the top', 'It does not roll', 'It pitches up'], 'It rolls the way it yaws. In a skid that is into the turn, towards the ground.'],
  ['ball', 'A turn coordinator shows a rate one turn. What do you know about the bank angle?', ['Nothing directly, it depends on TAS', 'It is 15°', 'It is 25°', 'It is 30°'], 'The instrument shows rate of turn, and at first rate of roll, not bank.'],
  ['ball', 'Which instrument part shows whether the turn is balanced?', ['The ball', 'The needle or small aircraft', 'The heading indicator', 'The vertical speed indicator'], 'The ball lies along the apparent weight. Centred means balanced.'],
  ['steep', 'You hold height and power in a steep turn. What does the speed do?', ['It falls, because induced drag rises', 'It rises, because the nose is higher', 'It stays the same', 'It falls, because parasite drag rises'], 'More lift means more induced drag: it rises with the square of the load factor.'],
  ['steep', 'Induced drag at 60° of bank, compared with level flight at the same speed?', ['4 times', '2 times', '1.4 times', 'The same'], 'The load factor is 2, induced drag grows with its square.'],
  ['steep', 'In a level turn the bank tends to increase by itself. Why?', ['The outer wing is faster and lifts more', 'The inner wing is heavier', 'The inner aileron stalls', 'The propeller pulls to the inside'], 'The outer wing flies a larger circle in the same time.'],
  ['steep', 'In a climbing turn, which wing has the larger angle of attack?', ['The outer wing', 'The inner wing', 'Both have the same', 'It depends on the wind'], 'The outer wing climbs a flatter spiral. This adds to the overbanking tendency.'],
  ['steep', 'In a descending turn, which wing has the larger angle of attack?', ['The inner wing', 'The outer wing', 'Both have the same', 'It depends on the mass'], 'The inner wing descends a steeper spiral. This works against the overbanking.'],
  ['steep', 'You are in a spiral dive, speed is rising. What comes first?', ['Reduce power and roll wings level', 'Pull back firmly', 'Press full opposite rudder', 'Lower the flaps'], 'Pulling with bank only tightens the spiral and raises the load factor.'],
  ['limit', 'At which speed is the rate of turn highest?', ['Where the stall line meets the limit load factor', 'At maximum speed', 'At best glide speed', 'At the 1 g stall speed'], 'Below it the wing stalls first, above it the structure is the limit. The speed is VA.'],
  ['limit', 'What limits the turn below VA?', ['The stall', 'The limit load factor', 'The mass', 'The bank indicator'], 'Below VA the wing stalls before the limit load factor is reached.'],
  ['limit', 'What limits a steady turn in which height and speed stay constant?', ['The available thrust or power', 'The rudder travel', 'The wing span', 'The wind'], 'Induced drag must be balanced by thrust.'],
  ['limit', 'An airliner holds at 250 KIAS. Which bank does it use in the hold?', ['25° or rate one, whichever needs less bank', '45°', 'Always rate one', '10°'], 'At this speed rate one would need more than 30°, so 25° applies.'],
  ['limit', 'You turn 90° onto a new track with a radius of 2 NM. How early do you start, without wind and roll time?', ['2 NM before the point', '1 NM before the point', 'Over the point', '4 NM before the point'], 'Lead = R × tan (half the turn angle) = 2 × tan 45° = 2 NM.'],
];
const R5 = v => Math.round(v / 5) * 5, uniq = (ok, L, f) => { const out = [f(ok)]; for (const v of L) { const t = f(v); if (!out.includes(t) && out.length < 4) out.push(t); } return out; };
const QGEN = [
  r => { const v = 80 + 10 * Math.floor(r() * 13), b = ruleBank(v); return ['radius', `Rule of thumb: which bank gives a rate one turn at ${v} kt TAS?`, uniq(b, [b - 7, b + 7, b * 1.6, b - 12], x => Math.round(x) + '°'), `${v} ÷ 10 + 7 = ${Math.round(b)}°.`]; },
  r => { const a = [15, 30, 45, 60][Math.floor(r() * 4)], v = 50 + 10 * Math.floor(r() * 8), x = v * Math.sqrt(nOf(a)); return ['forces', `Stall speed with wings level: ${v} kt. What is it in a level turn with ${a}° of bank?`, uniq(x, [v * nOf(a) + 4, v, v * Math.sqrt(nOf(Math.min(70, a + 15))), v * 1.6, v * 0.9], q => Math.round(q) + ' kt'), `${v} × √${nOf(a).toFixed(2)} = ${Math.round(x)} kt.`]; },
  r => { const d = [60, 120, 150, 180, 210, 270][Math.floor(r() * 6)], t = d / 3; return ['radius', `How long does a turn through ${d}° take at rate one?`, uniq(t, [t * 2, t / 2, t + 15, t * 1.5], q => Math.round(q) + ' s'), `${d} ÷ 3 = ${t} seconds.`]; },
  r => { const n = [1.2, 1.3, 1.5, 1.8, 2.5, 3][Math.floor(r() * 6)], b = bankOf(n); return ['forces', `Load factor in a level turn: ${n.toFixed(1)}. What is the bank angle?`, uniq(b, [b - 12, b + 9, 90 - b, b / 2], q => Math.round(q) + '°'), `cos bank = 1 ÷ ${n.toFixed(1)}, so the bank is ${Math.round(b)}°.`]; },
];
function makeQuestion(R, type, last) {
  let q; for (let i = 0; i < 40; i++) { q = R() < 0.3 ? QGEN[Math.floor(R() * QGEN.length)](R) : QBANK[Math.floor(R() * QBANK.length)]; if ((!type || q[0] === type) && q[1] !== last) break; q = null; } if (!q) { const pool = QBANK.filter(x => (!type || x[0] === type) && x[1] !== last); q = pool[Math.floor(R() * pool.length)]; }
  const a = q[2].slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return { type: q[0], q: q[1], a, c: a.indexOf(q[2][0]), ok: q[2][0], why: q[3] };
}
if (typeof module !== 'undefined' && module.exports) module.exports = { FTK, KTM, G0, TYPES, sigma, tasOf, iasOf, nOf, bankOf, radius, rateOf, bankFor, ruleBank, thrust, nStall, dragG, vStall, nSust, nTop, vCorner, plane, step, ballOf, iasKt, tasKt, radOf, centre, tips, fleet, levelPower, newManual, judge, LEADP, HOME, QBANK, QGEN, makeQuestion, rng, w180, w360, alphaOf };
