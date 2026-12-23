// Rechenkern: Gelände und Mindesthöhen (Grid MORA) der Alpen, Atmosphäre, Kabinendruck mit Loch, Besatzung und Sauerstoff, Notabstieg
// einer A321neo Schritt für Schritt, Verkehr auf der Strecke, Fragen. Ohne Browser prüfbar: node emergency-descent/src/pruefen.js
// Lage in km: x nach Osten, z nach Süden, x = (Länge − 8.5) · KX, z = −(Breite − 46.5) · KZ. Höhen in ft, Wege in NM, Zeit in s.
const FTM = 0.3048, NMK = 1.852, LON0 = 8.5, LAT0 = 46.5, KX = 76.63, KZ = 111.2, KT = 0.514444, G0 = 9.80665;
const _cl = (v, a, b) => Math.max(a, Math.min(b, v)), _D = Math.PI / 180;
const w360 = a => (a % 360 + 360) % 360, w180 = a => ((a + 180) % 360 + 360) % 360 - 180;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const ll = (lat, lon) => ({ x: (lon - LON0) * KX, z: -(lat - LAT0) * KZ });
const up100 = f => Math.ceil(f / 100 - 1e-6) * 100;
const F0 = n => Math.round(n).toLocaleString('en-US');

/* ---------- Gelände ---------- */
const HG = (() => {
  const o = (typeof window !== 'undefined' ? window : globalThis).ALPEN, s = typeof atob === 'function' ? atob(o.b) : Buffer.from(o.b, 'base64').toString('latin1');
  const n = o.nx, m = o.nz, I = new Int32Array(n * m), H = new Float32Array(n * m); let k = 0;
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const c = j * n + i, p = i && j ? I[c - 1] + I[c - n] - I[c - n - 1] : i ? I[c - 1] : j ? I[c - n] : 0; let d = s.charCodeAt(k++);
    if (d === 127) { d = (s.charCodeAt(k) << 8 | s.charCodeAt(k + 1)) - 32768; k += 2; } else if (d > 127) d -= 256;
    I[c] = p + d; H[c] = I[c] * o.u;
  }
  return { H, nx: n, nz: m, x0: o.x0, z0: o.z0, d: o.d };
})();
function hM(x, z) {   // Meter über Meer
  const u = _cl((x - HG.x0) / HG.d, 0, HG.nx - 1.001), v = _cl((z - HG.z0) / HG.d, 0, HG.nz - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * HG.nx + i, H = HG.H;
  return (H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + HG.nx] * (1 - a) + H[k + HG.nx + 1] * a) * b;
}
const gFt = (x, z) => hM(x, z) / FTM;

/* ---------- Strecke: gerade von Nord nach Süd über die höchsten Alpen (erfunden) ---------- */
const NL = { x: ll(0, 7.90).x, z: ll(47.88, 0).z }, SL = { x: ll(0, 8.0).x, z: ll(44.95, 0).z };
const RLEN = Math.hypot(SL.x - NL.x, SL.z - NL.z) / NMK, RHDG = Math.atan2(SL.x - NL.x, NL.z - SL.z) / _D;
const rtAt = s => ({ x: NL.x + (SL.x - NL.x) * s / RLEN, z: NL.z + (SL.z - NL.z) * s / RLEN });
const APT = { zrh: { ...ll(47.458, 8.548), n: 'Zurich' }, mxp: { ...ll(45.63, 8.723), n: 'Milan' } };
const WHERE = { north: { s: 28, n: 'Before the Alps' }, mid: { s: 62, n: 'Over the Alps' }, south: { s: 128, n: 'Behind the main ridge' } };   // NM ab Beginn der Strecke

/* ---------- Grid MORA: Felder von 30' × 30', höchster Punkt + 1,000 ft, über 5,000 ft Gelände + 2,000 ft, auf 100 ft aufgerundet ---------- */
const GRID = (() => {
  const L = [], M = {}; for (let la = 44.5; la < 48.5; la += 0.5) for (let lo = 6.5; lo < 10.5; lo += 0.5) {
    const a = ll(la + 0.5, lo), b = ll(la, lo + 0.5), x0 = Math.max(a.x, HG.x0), x1 = Math.min(b.x, HG.x0 + (HG.nx - 1) * HG.d), z0 = Math.max(a.z, HG.z0), z1 = Math.min(b.z, HG.z0 + (HG.nz - 1) * HG.d); if (x1 - x0 < 8 || z1 - z0 < 8) continue;
    let m = 0; const i0 = Math.ceil((x0 - HG.x0) / HG.d), i1 = Math.floor((x1 - HG.x0) / HG.d), j0 = Math.ceil((z0 - HG.z0) / HG.d), j1 = Math.floor((z1 - HG.z0) / HG.d); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) m = Math.max(m, HG.H[j * HG.nx + i]);
    const top = m / FTM, c = { la, lo, x0: a.x, x1: b.x, z0: a.z, z1: b.z, top, alt: up100(top + (top > 5000 ? 2000 : 1000)) }; L.push(c); M[la + '|' + lo] = c;
  }
  return { L, M };
})();
function gridAt(x, z) { const la = Math.floor((46.5 - z / KZ) * 2) / 2, lo = Math.floor((LON0 + x / KX) * 2) / 2; return GRID.M[la + '|' + lo] || null; }
const moraAt = (x, z) => { const c = gridAt(x, z); return c ? c.alt : 0; };
// Höhe, unter die die Besatzung hier nicht sinkt: höchste Grid MORA auf den nächsten 8 NM, 5 NM links und rechts, mindestens 10,000 ft
function floorAt(x, z, hdg) { const s = Math.sin(hdg * _D), c = -Math.cos(hdg * _D); let m = 10000; for (let d = 0; d <= 8; d += 2) for (const q of [-5, 0, 5]) m = Math.max(m, moraAt(x + (s * d - c * q) * NMK, z + (c * d + s * q) * NMK)); return m; }

/* ---------- Atmosphäre und Geschwindigkeiten (ISA, kompressibel) ---------- */
const isa = ft => { const h = ft * FTM, T = h < 11000 ? 288.15 - 0.0065 * h : 216.65, p = h < 11000 ? 101325 * Math.pow(T / 288.15, 5.25588) : 22632.06 * Math.exp(-G0 * (h - 11000) / (287.053 * 216.65)); return { T, p, rho: p / (287.053 * T), a: Math.sqrt(1.4 * 287.053 * T) }; };
const casM = (cas, ft) => { const qc = 101325 * (Math.pow(1 + 0.2 * Math.pow(cas * KT / 340.294, 2), 3.5) - 1), p = isa(ft).p; return Math.sqrt(5 * (Math.pow(qc / p + 1, 1 / 3.5) - 1)); };
const mCas = (m, ft) => { const p = isa(ft).p, qc = p * (Math.pow(1 + 0.2 * m * m, 3.5) - 1); return 340.294 / KT * Math.sqrt(5 * (Math.pow(qc / 101325 + 1, 1 / 3.5) - 1)); };
const casTas = (cas, ft) => casM(cas, ft) * isa(ft).a / KT, tasCas = (tas, ft) => mCas(tas * KT / isa(ft).a, ft);
function crossover(cas, m) { let a = 5000, b = 45000; for (let i = 0; i < 40; i++) { const c = (a + b) / 2; if (casM(cas, c) < m) a = c; else b = c; } return a; }
const pAt = ft => isa(ft).p / 100;                                              // hPa
const altAt = p => { let a = -3000, b = 60000; for (let i = 0; i < 40; i++) { const c = (a + b) / 2; if (pAt(c) > p) a = c; else b = c; } return a; };

/* ---------- Kabine: Druckkörper 310 m³ (wie in druckkabine/), Zapfluft, Leck, Auslassventil, Loch ---------- */
const CAB = { V: 310, T: 290, inflow: 1.6, leak: 0.0026, ofv: 0.087, alt: 8000, warn: 10000, drop: 14000 };
// bang: lauter Knall, Schaden an der Zelle vermutet; fast: schneller Druckabfall
const LEAK = { seal: { n: 'Door seal leaks', A: 0.021, bang: 0, fast: 0, kind: 'Slow' }, valve: { n: 'Outflow valve fails open', A: 0.087, bang: 0, fast: 1, kind: 'Rapid' }, window: { n: 'Cabin window lost', A: 0.09, bang: 1, fast: 1, kind: 'Rapid' }, door: { n: 'Cargo door lost', A: 2.2, bang: 1, fast: 1, kind: 'Explosive' } };
function orifice(A, pi, po) { if (A <= 0 || pi <= po) return 0; const P = pi * 100, r = po / pi, G = 1.4; return 0.8 * A * P * (r <= 0.5283 ? Math.sqrt(G / (287.05 * CAB.T)) * Math.pow(2 / (G + 1), (G + 1) / (2 * (G - 1))) : Math.sqrt(2 * G / (287.05 * CAB.T * (G - 1)) * (Math.pow(r, 2 / G) - Math.pow(r, (G + 1) / G)))); }
function cabStep(pc, h, hole, dt) {
  const po = pAt(h), k = 287.05 * CAB.T / CAB.V / 100, n = hole > 0.5 ? 40 : hole > 0 ? 6 : 2, d = dt / n, want = pAt(Math.min(CAB.alt, h));
  for (let i = 0; i < n; i++) {
    const out = orifice(CAB.leak + hole, pc, po), need = CAB.inflow - out - (want - pc) / k / 4, ofv = _cl(need, 0, orifice(CAB.ofv, pc, po));     // Auslassventil hält 8,000 ft, solange es kann
    let dp = (CAB.inflow - out - ofv) * k * d; if (hole && pc > po && pc + dp < po) dp = po - pc; pc = Math.max(pc + dp, po - 20); if (pc < po) pc = po; if (!hole || h < CAB.alt) pc = Math.min(pc, Math.max(want, pc < want ? want : pc));
  }
  return pc;
}

/* ---------- Mensch: Zeit bis zur Handlungsunfähigkeit (TUC) ohne Maske, bei schnellem Druckabfall halbiert ---------- */
const TUC = [[14000, 7200], [18000, 1500], [22000, 600], [25000, 240], [28000, 165], [30000, 90], [35000, 45], [40000, 17], [43000, 10], [50000, 9]];
function tuc(ca) { if (ca < 14000) return Infinity; for (let i = 1; i < TUC.length; i++) if (ca <= TUC[i][0]) { const [a, x] = TUC[i - 1], [b, y] = TUC[i], u = (ca - a) / (b - a); return Math.exp(Math.log(x) + (Math.log(y) - Math.log(x)) * u); } return 9; }

/* ---------- Flugzeug: Lehrwerte in der Grössenordnung einer A321neo, 75 t ---------- */
const AC = { S: 122.4, cd0: 0.0225, k: 0.043, m: 75, mach: 0.78, mmo: 0.82, vmo: 350, sb: 0.030, gear: 0.030, vle: 280, idle: 5.5, sfc: 0.0165 };
const SPD = { max: { m: 0.81, v: 335 } };                                        // bei Schaden: Anzeige vom Augenblick des Schadens halten (v0)
function dragN(tas, ft, o) { const A = isa(ft), v = tas * KT, q = 0.5 * A.rho * v * v, cl = AC.m * 1000 * G0 / (q * AC.S), M = v / A.a; return q * AC.S * (AC.cd0 + AC.k * cl * cl + 12 * Math.pow(Math.max(0, M - 0.74), 3) + (o.sb || 0) * AC.sb + (o.gear || 0) * AC.gear); }
const idleN = ft => AC.idle * 1000 * (1 - 0.35 * _cl(ft / 40000, 0, 1));
const range = (ft, cas) => { const t = casTas(cas, ft), ff = dragN(t, ft, {}) / 1000 * AC.sfc * 3600; return { tas: t, ff, sr: t / ff * 1000 }; };   // kg/h und NM je t

/* ---------- Verkehr auf derselben Strecke: [Name, Flugfläche, Richtung, NM vor uns im Augenblick des Lochs] ---------- */
const TRAF = [['T1', 370, -1, 9], ['T2', 350, 1, 1.5], ['T3', 330, -1, 20], ['T4', 310, 1, 2]];
const trPos = (o, i, t) => { const [, fl, d, a] = TRAF[i], s = WHERE[o.at].s + a + d * casTas(mCas(0.78, fl * 100), fl * 100) * (t - TEV) / 3600, p = rtAt(s); return { x: p.x, z: p.z, s, h: fl * 100, hdg: w360(RHDG + (d < 0 ? 180 : 0)) }; };

/* ---------- Flug Schritt für Schritt ----------
   st: Zustand; c: Befehle { mask, desc, idle, spd:'max'|'dam', sb, gear, alt:'mora'|'100', lat:'on'|'off'|'back' } */
const TEV = 15, DT = 0.25;
function newState(o) {
  const h = o.fl * 100, cas = mCas(AC.mach, h), s = WHERE[o.at].s - casTas(cas, h) * TEV / 3600, p = rtAt(s);
  return { t: 0, x: p.x, z: p.z, hdg: RHDG, bank: 0, h, cas, tas: casTas(cas, h), gs: 0, vs: 0, mach: AC.mach, pitch: 2.5, sb: 0, gear: 0, thr: 0, pc: pAt(CAB.alt), ca: CAB.alt, dose: 0, mask: 0, out: 0, drop: 0, o2: o.oxy * 60, floor: floorAt(p.x, p.z, RHDG), fuel: 0, dist: 0, ph: 'crz', v0: cas, low: 0, turn: 0, warn: 0 };
}
function lateral(st, c, o, dt) {
  // Sollkurs: auf der Strecke, 45° weg und parallel in 5 NM Abstand, oder umkehren; unten direkt zum Flugplatz
  let want = RHDG; const nx = Math.cos(RHDG * _D), nz = Math.sin(RHDG * _D), off = ((st.x - NL.x) * nx + (st.z - NL.z) * nz) / NMK, dir = c.lat, right = -1;                 // off: + rechts von Süden aus gesehen ist Westen
  const lat = off * (nx < 0 ? 1 : -1) * right * -1;
  if (dir === 'off') want = RHDG + _cl((5 - lat) * 22, -45, 45); else if (dir === 'back') { if (!st.turn && Math.abs(w180(st.hdg - RHDG - 180)) > 4) want = w360(st.hdg + 60); else { st.turn = 1; want = RHDG + 180; } }
  // Ende der Strecke im Süden: über der Po-Ebene nach Osten, Richtung Mailand
  if (!st.div && dir !== 'back' && (st.east || st.z > SL.z - 4 * NMK)) { st.east = 1; want = 85; }
  if (!st.div && dir === 'back' && st.turn && (st.east || st.z < NL.z + 6 * NMK)) { st.east = 1; want = 90; }                    // am Nordrand ebenso
  if (st.div) { const A = APT[c.lat === 'back' ? 'zrh' : 'mxp']; want = Math.atan2(A.x - st.x, st.z - A.z) / _D; }
  const e = w180(want - st.hdg), b = _cl(e * 1.6, -30, 30); st.bank += _cl(b - st.bank, -6 * dt, 6 * dt); st.hdg = w360(st.hdg + G0 * Math.tan(st.bank * _D) / (st.tas * KT) / _D * dt); st.lat = lat;
}
function step(st, c, o) {
  const dt = DT, m = AC.m * 1000, A = isa(st.h), L_ = LEAK[o.leak], hole = st.t < TEV ? 0 : L_.A * (L_.fast ? 1 : _cl((st.t - TEV) / 240, 0, 1));   // die Dichtung gibt über vier Minuten nach
  st.pc = cabStep(st.pc, st.h, hole, dt); st.ca = altAt(st.pc);
  if (st.ca > CAB.warn && !st.warn) st.warn = st.t; if (st.ca >= CAB.drop && !st.drop) st.drop = st.t; if (st.drop && st.t > st.drop + 6) st.o2 = Math.max(0, st.o2 - dt);
  if (c.mask && !st.out) st.mask = 1; if (!st.mask) st.dose = Math.min(1, st.dose + dt / tuc(st.ca) * (LEAK[o.leak].fast ? 2 : 1) * (st.t > TEV ? 1 : 0)); if (st.dose >= 1 && !st.out && !st.mask) st.out = st.t;
  const F = floorAt(st.x, st.z, st.hdg); st.floor = F; const tgt = c.alt === '100' ? 10000 : F;
  if (st.div || c.desc) lateral(st, c, o, dt); else if (Math.abs(st.bank) > 0.1) lateral(st, { lat: 'on' }, o, dt);
  st.sb += _cl((c.sb && st.ph === 'desc' ? 1 : 0) - st.sb, -0.5 * dt, 0.5 * dt); st.gear += _cl((c.gear && st.cas < AC.vle + 5 && c.desc ? 1 : st.gear && c.gear && st.ph === 'desc' ? 1 : 0) - st.gear, -0.12 * dt, 0.12 * dt);
  const v = st.tas * KT, W = m * G0, D = dragN(st.tas, st.h, st), T0 = idleN(st.h); let tv = casTas(st.v0, st.h), sinD = 0, thr;
  const dh = st.h - tgt, on = c.desc && dh > 30;
  if (c.desc) {
    if (c.spd === 'max') tv = Math.min(SPD.max.m * A.a / KT, casTas(SPD.max.v, st.h)); if (c.spd !== 'max' || c.gear) tv = casTas(Math.min(c.gear ? AC.vle - 10 : 999, st.v0), st.h);
    if (!on || st.ph === 'lvl') tv = Math.min(tv, casTas(st.h > 10500 ? 300 : 280, st.h));
  } else tv = AC.mach * A.a / KT;
  if (on) {
    st.ph = 'desc'; const a = _cl((tv - st.tas) * KT * 0.05, -0.6, 0.6), Tn = c.idle ? T0 : 0.55 * dragN(st.tas, st.h, {}); let sI = _cl((D - Tn) / W + a / G0, 0, 0.2); const cap = (dh * 5 + 150) * FTM / 60 / v; if (sI > cap) { sI = cap; st.cap = 1; } else st.cap = 0; sinD = sI; thr = Tn;
    if (st.cap) thr = _cl(D - W * sI + m * _cl((tv - st.tas) * KT * 0.1, -1, 0.3), T0, 120000);
  } else {
    if (c.desc && st.ph !== 'crz') st.ph = 'lvl'; sinD = c.desc ? _cl(dh * 0.05 * FTM / v, -0.035, 0.03) : 0; thr = _cl(D - W * sinD + m * _cl((tv - st.tas) * KT * 0.1, -1, 0.3), T0, 170000 * Math.pow(A.rho / 1.225, 0.7));
    if (c.desc && st.h < 10150 && F <= 10000 && !st.div && !c.auto) st.div = st.t;
  }
  const vsT = -v * sinD / FTM * 60; st.vs += _cl(vsT - st.vs, -650 * dt, 650 * dt); const s = st.vs * FTM / 60 / v;
  st.tas += (thr - D - W * s) / m * dt / KT; st.h += st.vs / 60 * dt; st.cas = tasCas(st.tas, st.h); st.mach = st.tas * KT / isa(st.h).a; st.thr = thr; st.idle = thr < T0 * 1.05;
  st.gs = Math.sqrt(Math.max(1, st.tas * st.tas - Math.pow(st.vs / 101.27, 2))); const d = st.gs * dt / 3600; st.dist += d; st.x += Math.sin(st.hdg * _D) * d * NMK; st.z -= Math.cos(st.hdg * _D) * d * NMK;
  st.fuel += thr / 1000 * AC.sfc * dt; st.ang = Math.asin(_cl(s, -0.5, 0.5)) / _D; st.pitch = st.ang + (c.spd === 'max' && st.ph === 'desc' ? 1 : 2.5); st.g = Math.max(0, gFt(st.x, st.z)); st.mora = moraAt(st.x, st.z); if (c.desc && st.h < st.mora - 100) st.low += dt; if (st.h < st.g + 100) st.crash = 1;
  st.t += dt; const S_ = APT[c.lat === 'back' ? 'zrh' : 'mxp'];
  if (st.div && Math.hypot(S_.x - st.x, S_.z - st.z) < 14 * NMK && st.t - st.div > 30 || st.crash || st.t > 2400 || ((st.z > SL.z + 20 || st.z < NL.z - 15 || st.x > 130) && st.t > TEV + 60)) st.done = 1;
  return st;
}

/* ---------- Vorbereitete Flüge: die Besatzung handelt nach Plan ----------
   o: { leak, at, fl, react: s bis zur Maske | 'none', spd, sb, gear, alt, lat, idle, auto, oxy } */
const DEFO = { leak: 'valve', at: 'south', fl: 390, react: 5, spd: 'max', sb: 1, gear: 0, alt: 'mora', lat: 'on', idle: 1, auto: 0, oxy: 15 }, OKEY = Object.keys(DEFO);
function policy(st, o, ev) {
  const L = LEAK[o.leak], c = { mask: 0, desc: 0, spd: o.spd, sb: o.sb, gear: o.gear, alt: o.alt, lat: o.lat, idle: o.idle };
  if (!ev.note && (L.bang ? st.t >= TEV + 1.5 : st.warn)) ev.note = st.t;
  if (ev.note && o.react !== 'none' && st.t >= ev.note + o.react && !st.out && !ev.mask) ev.mask = st.t;
  if (ev.mask) { c.mask = 1; if (st.t >= ev.mask + 9) { if (!ev.desc) ev.desc = st.t; } }
  if (o.auto && ev.note && !ev.mask && !ev.desc && st.ca > CAB.drop) { if (!ev.cd) ev.cd = st.t; if (st.t >= ev.cd + 15) ev.desc = ev.auto = st.t; }
  if (ev.desc) { c.desc = 1; if (ev.auto) Object.assign(c, { sb: 1, idle: 1, spd: 'max', alt: 'mora', auto: 1 }); if (!ev.call && st.t > ev.desc + 12 && !ev.auto) ev.call = st.t; }
  return c;
}
const KEEP = ['t', 'x', 'z', 'hdg', 'bank', 'h', 'cas', 'tas', 'gs', 'vs', 'mach', 'pitch', 'sb', 'gear', 'ca', 'dose', 'mask', 'o2', 'floor', 'mora', 'g', 'thr', 'dist', 'lat', 'out', 'drop'];
const newSeries = o => ({ o, n: 0, A: Object.fromEntries(KEEP.map(k => [k, []])), PH: [], ev: {} });
function push(R, st) { for (const k of KEEP) R.A[k].push(st[k] || 0); R.PH.push(st.ph); R.n++; R.st = st; }
const flMemo = {};
function fly(o) {
  o = { ...DEFO, ...o }; const key = OKEY.map(k => o[k]).join('|'); if (flMemo[key]) return flMemo[key];
  const st = newState(o), R = newSeries(o), ev = R.ev; st.g = Math.max(0, gFt(st.x, st.z)); st.mora = moraAt(st.x, st.z); push(R, st); while (!st.done) { for (let i = 0; i < 4; i++) step(st, policy(st, o, ev), o); push(R, st); }
  marks(R); return flMemo[key] = R;
}
// Zeitpunkte und Kennzahlen eines Flugs
function marks(R) {
  const A = R.A, f = g => { for (let i = 0; i < R.n; i++) if (g(i)) return i; return -1; }, ev = R.ev, st = R.st, r = {};
  r.warn = f(i => A.ca[i] > CAB.warn); r.drop = f(i => A.ca[i] >= CAB.drop); r.out = st.out || 0; const i0 = ev.desc ? Math.ceil(ev.desc) : -1; r.i0 = i0; r.max = Math.max(...A.ca);
  r.lvl = i0 < 0 ? -1 : f(i => i > i0 + 20 && R.PH[i] === 'lvl'); r.t10 = f(i => i > TEV + 5 && A.h[i] < 10150); r.b14 = r.drop < 0 ? -1 : f(i => i > r.drop && A.ca[i] < CAB.drop); r.b10 = r.warn < 0 ? -1 : f(i => i > r.warn && A.ca[i] < 10150);
  r.a25 = A.ca.filter(v => v > 25000).length; r.a14 = A.ca.filter(v => v > CAB.drop).length; r.o2 = st.o2; r.noO2 = A.ca.filter((v, i) => v > CAB.drop && A.o2[i] <= 0).length; r.low = st.low; r.crash = !!st.crash;
  r.dist = r.lvl > 0 ? A.dist[r.lvl] - A.dist[i0] : 0; r.time = r.lvl > 0 ? r.lvl - i0 : 0; r.rate = r.time ? (A.h[i0] - A.h[r.lvl]) / r.time * 60 : 0;
  r.tr = TRAF.map((q, k) => { const i = f(j => j > TEV && A.h[j] < q[1] * 100); if (i < 0) return null; const p = trPos(R.o, k, i); return { i, d: Math.hypot(p.x - A.x[i], p.z - A.z[i]) / NMK }; });
  return R.r = r;
}
// Höchste Flughöhe nach Sauerstoffvorrat der Fluggäste: bis zum Ende des Generators frei, danach 14,000 ft, nach weiteren 30 min 10,000 ft
const o2Top = (t, min) => t < min * 60 ? 39000 : t < (min + 30) * 60 ? 14000 : 10000;
