// Rechenkern des Modells «Circling & Visual Approach» (auch mit node prüfbar, siehe ../pruefen.js): Flugplatz Waldau (erfunden),
// Schutzbereich nach PANS-OPS (Radius, MOC, tiefste OCH), Hindernisse, Minima nach EASA, Flüge als Zeitreihe (Circling, Durchstarten,
// Visual Approach, Platzrunde) mit Kurvenradius, Wind und Zeitnahme, Übungsfragen.
// Bild und Rechnung: 1 Einheit = 1 km, x nach Osten, z nach Süden (Nord = −z), Höhen in ft. Richtungen rechtweisend.
const NMK = 1.852, FTK = 0.0003048, G0 = 9.80665, KT = 0.514444, D2R = Math.PI / 180;
const w360 = a => ((a % 360) + 360) % 360;
const w180 = a => { const b = w360(a); return b > 180 ? b - 360 : b; };
const r3 = a => String(Math.round(w360(a)) % 360 || 360).padStart(3, '0');
function dirT(t) { const r = t * D2R; return { x: Math.sin(r), z: -Math.cos(r) }; }
function brgT(a, b) { return w360(Math.atan2(b.x - a.x, -(b.z - a.z)) / D2R); }
const dist = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);
const add = (p, d, L) => ({ x: p.x + d.x * L, z: p.z + d.z * L });
const clampN = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- Flugplatz ---------- */
// Waldau (erfunden): Piste 09/27, 2,600 m, 1,400 ft, genau Ost-West. Berge im Süden und Westen, Flachland im Norden und Osten.
const THR_FT = 1400, TCH = 50, GPA = 3, RWY_LEN = 2.6;
const THR27 = { x: RWY_LEN / 2, z: 0 }, THR09 = { x: -RWY_LEN / 2, z: 0 };
// für das Gelände (aus pbn/): Schwelle und Richtung der Hauptpiste
const THR = THR27, RWY_TRK = 270;
const NORMA = { x: 4, z: -15, ft: 5000 };                    // Wegpunkt am Ende des Fehlanflugs
const MA_TURN_FT = 2400;                                     // Fehlanflug: 270° bis 2,400 ft, dann rechts direkt NORMA, 5,000 ft
const ILS_DA = 1600;                                         // ILS 27: DA 200 ft über der Schwelle

/* ---------- Kategorien und Schutzbereich (ICAO Doc 8168) ---------- */
// vat: Schwellengeschwindigkeit; ias: Höchstgeschwindigkeit beim Circling; seg: gerades Stück (NM); moc und och in ft;
// visI: Sicht für die Auslegung (km); mdh und visE: Mindestwerte nach EASA (AMC zu CAT.OP.MPA.110), für E nicht festgelegt
const CATS = {
  A: { vat: 'below 91', ias: 100, seg: 0.3, moc: 295, och: 394, visI: 1.9, mdh: 400, visE: 1500, c: '#16a34a', ex: 'Cessna 172' },
  B: { vat: '91–120', ias: 135, seg: 0.4, moc: 295, och: 492, visI: 2.8, mdh: 500, visE: 1600, c: '#1d6fe0', ex: 'Dash 8-400' },
  C: { vat: '121–140', ias: 180, seg: 0.5, moc: 394, och: 591, visI: 3.7, mdh: 600, visE: 2400, c: '#7c3aed', ex: 'A321neo' },
  D: { vat: '141–165', ias: 205, seg: 0.6, moc: 394, och: 689, visI: 4.6, mdh: 700, visE: 3600, c: '#e8590c', ex: 'Boeing 777-9' },
};
const CATK = ['A', 'B', 'C', 'D'];
// TAS für 1,000 ft über Meer bei ISA + 15, dazu 25 kt Wind aus jeder Richtung (gerundet wie in der Tabelle des Doc 8168)
const catTas = k => CATS[k].ias * 1.0567 + 25;
// Kurvenradius (NM): 20° Querneigung oder 3°/s, je nachdem, was weniger Querneigung braucht (grösserer Radius)
const rBank = (kt, b) => Math.pow(kt * KT, 2) / (G0 * Math.tan(b * D2R)) / 1852;
const rRate1 = kt => kt * KT / (3 * D2R) / 1852;
const catTurnR = k => Math.max(rBank(catTas(k), 20), rRate1(catTas(k)));
const catR = k => 2 * catTurnR(k) + CATS[k].seg;             // Radius ab jeder Schwelle: 2 r + gerades Stück
// veröffentlichte Tabellenwerte (NM), damit wird gezeichnet
const CAT_R = { A: 1.68, B: 2.66, C: 4.20, D: 5.28 };
// Abstand zur Piste (Strecke zwischen den Schwellen), km; der Schutzbereich ist die Menge mit Abstand ≤ R
function rwyDist(x, z) { const u = clampN(x, THR09.x, THR27.x); return Math.hypot(x - u, z); }
const areaMargin = (x, z, k) => CAT_R[k] * NMK - rwyDist(x, z);   // > 0 innerhalb (km)
// Umriss: Halbkreise um beide Schwellen, mit Tangenten verbunden; half: nur Nordteil (Süden ausgeschlossen)
function areaOutline(k, half, n) {
  const R = CAT_R[k] * NMK, P = []; n = n || 48;
  for (let i = 0; i <= n; i++) { const a = i / n * 90 * D2R; P.push({ x: THR27.x + Math.cos(a) * R, z: -Math.sin(a) * R }); }
  for (let i = 0; i <= n; i++) { const a = (90 + i / n * 90) * D2R; P.push({ x: THR09.x + Math.cos(a) * R, z: -Math.sin(a) * R }); }
  if (half) return P;
  for (let i = 0; i <= n; i++) { const a = (180 + i / n * 90) * D2R; P.push({ x: THR09.x + Math.cos(a) * R, z: -Math.sin(a) * R }); }
  for (let i = 0; i <= n; i++) { const a = (270 + i / n * 90) * D2R; P.push({ x: THR27.x + Math.cos(a) * R, z: -Math.sin(a) * R }); }
  return P;
}

/* ---------- Hindernisse ---------- */
// höchstes Hindernis je Ring im Norden (Oberkante in ft über Meer). Das Gelände bleibt im Bild überall darunter (Kappe in 25-gelaende.js).
// Südlich der Piste steigt der Bergfuss an: SOUTH ist die höchste Stelle im Südteil je Kategorie (runder Wert der Karte).
const OBST = [
  { id: 'silo', n: 'Silo', x: 0.7, z: -1.95, ft: 1560, cat: 'A' },
  { id: 'tower', n: 'Lookout tower', x: -3.7, z: -3.5, ft: 1690, cat: 'B' },
  { id: 'mast', n: 'Radio mast', x: 2.9, z: -6.1, ft: 1880, cat: 'C' },
  { id: 'wind', n: 'Wind turbine', x: -5.6, z: -7.6, ft: 2110, cat: 'D' },
];
const SOUTH = { A: 2050, B: 3300, C: 4900, D: 5900 };
const obstIn = k => OBST.filter(o => areaMargin(o.x, o.z, k) >= 0);
const topObst = k => obstIn(k).reduce((a, b) => (b.ft > a.ft ? b : a));
const up10 = v => Math.ceil(v / 10 - 1e-9) * 10;
// OCA = höchstes Hindernis + MOC, aber nicht tiefer als die tiefste OCH der Kategorie; excl: Süden für das Circling gesperrt
function oca(k, excl) { const top = excl === false ? Math.max(topObst(k).ft, SOUTH[k]) : topObst(k).ft; return Math.max(up10(top + CATS[k].moc), up10(THR_FT + CATS[k].och)); }
// MDA des Betreibers: höchster Wert aus OCH, Tabellenwert der EASA und DA des vorangehenden ILS
function mda(k, excl) { return Math.max(oca(k, excl), THR_FT + CATS[k].mdh, ILS_DA); }
const mdh = (k, excl) => mda(k, excl) - THR_FT;
// Visual manoeuvring with prescribed track: nur Hindernisse im schmalen Korridor zählen (Silo und Turm)
const VPT_HALF = 1.8;                                        // km beidseits der vorgeschriebenen Bahn (Kategorie C)
const VPT_MDA = up10(OBST[1].ft + CATS.C.moc);

/* ---------- Wind und Kurven ---------- */
const turnR = (kt, bank) => Math.pow(kt * KT, 2) / (G0 * Math.tan(bank * D2R)) / 1000;   // km
function windVec(wd, ws) { const d = dirT(wd + 180); return { x: d.x * ws, z: d.z * ws }; }
function forTrack(trk, tas, wd, ws) {
  const s = (ws || 0) * Math.sin((wd - trk) * D2R) / tas, wca = Math.asin(clampN(s, -0.95, 0.95)) / D2R;
  return { hdg: w360(trk + wca), wca, gs: tas * Math.cos(wca * D2R) - (ws || 0) * Math.cos((wd - trk) * D2R) };
}
const tasOf = (ias, ft) => ias * (1 + 0.02 * ft / 1000);
const headwind = (rwyTrk, wd, ws) => ws * Math.cos((wd - rwyTrk) * D2R);
// Zeit ab querab der Schwelle: 3 s je 100 ft über der Schwelle, bei Rückenwind im Gegenanflug kürzer (hier 0.5 s je kt)
const abeamTime = (hft, tail) => Math.max(6, 3 * hft / 100 - 0.5 * (tail || 0));

/* ---------- Fliegen: Schrittfolge → Zeitreihe ---------- */
// Schritt: { ph, ias, bank, lat: { k: 'line', q, t, L } | { k: 'trk', t, d } | { k: 'hdg', t, d } | { k: 'fix', f }, alt: { to, fpm } | nichts,
//   until: (s, seit) => bool, max (s), cfg: { gear, conf } }.  d: 'L' oder 'R' erzwingt die Drehrichtung.
const DT = 0.25, ROLL = 5;
function newRec() { return { T: [], X: [], Z: [], FT: [], HDG: [], TRK: [], BANK: [], IAS: [], GS: [], PH: [], ST: [], GEAR: [], CONF: [], marks: {} }; }
function push(R, s) { R.T.push(s.t); R.X.push(s.x); R.Z.push(s.z); R.FT.push(s.ft); R.HDG.push(s.hdg); R.TRK.push(s.trk); R.BANK.push(s.bank); R.IAS.push(s.ias); R.GS.push(s.gs); R.PH.push(s.ph); R.ST.push(s.since); R.GEAR.push(s.gear); R.CONF.push(s.conf); }
function fly(steps, s0, env, R) {
  R = R || newRec(); const s = Object.assign({ t: 0, bank: 0, gs: 0, gear: 0, conf: 0 }, s0), w = windVec(env.wd, env.ws); let step = 0;
  if (s.trk === undefined) s.trk = s.hdg;
  for (const st of steps) {
    s.ph = st.ph; s.since = 0; if (st.cfg) { s.gear = st.cfg.gear; s.conf = st.cfg.conf; } R.marks[st.ph] = R.marks[st.ph] === undefined ? s.t : R.marks[st.ph];
    let forced = st.lat.d ? (st.lat.d === 'R' ? 1 : -1) : 0;
    const h0 = s.hdg;
    for (let i = 0; i < (st.max || 900) / DT; i++) {
      const tas = tasOf(s.ias, s.ft); let want;
      const L = st.lat;
      if (L.k === 'line') {
        const n = dirT(L.t + 90), xt = (s.x - L.q.x) * n.x + (s.z - L.q.z) * n.z, a = clampN(Math.atan(xt / (L.L || 1.2)) / D2R, -45, 45);
        want = forTrack(w360(L.t - a), tas, env.wd, env.ws).hdg;
      } else if (L.k === 'fix') want = forTrack(brgT(s, L.f), tas, env.wd, env.ws).hdg;
      else if (L.k === 'hdg') want = L.t;
      else want = forTrack(L.t, tas, env.wd, env.ws).hdg;
      let e = w180(want - s.hdg);
      if (forced) { if (Math.abs(e) < 12 || (Math.sign(e) !== forced && Math.abs(w180(s.hdg - h0)) > 25 && Math.abs(e) < 60)) forced = 0; else e = forced * (e * forced > 0 ? Math.abs(e) : 360 - Math.abs(e)); }
      const tgt = clampN(e * 1.6, -(st.bank || 25), st.bank || 25);
      s.bank += clampN(tgt - s.bank, -ROLL * DT, ROLL * DT);
      const v = tas * KT; s.hdg = w360(s.hdg + G0 * Math.tan(s.bank * D2R) / v / D2R * DT);
      const d = dirT(s.hdg), gx = d.x * tas + w.x, gz = d.z * tas + w.z;
      s.gs = Math.hypot(gx, gz); s.trk = brgT({ x: 0, z: 0 }, { x: gx, z: gz });
      s.x += gx * KT * DT / 1000; s.z += gz * KT * DT / 1000;
      if (st.ias) s.ias += clampN(st.ias - s.ias, -1.0 * DT, 1.6 * DT);
      if (st.alt) { const f = st.alt.fpm / 60 * DT; s.ft += clampN(st.alt.to - s.ft, -f, f); }
      s.t += DT; s.since += DT; push(R, s);
      if (st.until && st.until(s, s.since)) break;
    }
  }
  R.end = s; return R;
}
const phaseOf = (R, i) => R.PH[i];
// Bogenlänge und Höhe: ab «from» sinkt das Flugzeug auf dem 3°-Pfad, gemessen am Weg bis zur Schwelle
function descend(R, iThr, from, slope) {
  let d = 0; const n = R.X.length, D = new Array(n).fill(0);
  for (let i = iThr - 1; i >= 0; i--) { d += Math.hypot(R.X[i + 1] - R.X[i], R.Z[i + 1] - R.Z[i]); D[i] = d; }
  for (let i = 0; i < n; i++) { if (i > iThr) { R.FT[i] = THR_FT + TCH; continue; } const g = THR_FT + TCH + D[i] * (slope || Math.tan(GPA * D2R)) / FTK; if (i >= from) R.FT[i] = Math.min(R.FT[i], g); }
  R.DTG = D; return R;
}
const nearestThr = (R, thr, i0) => { let b = i0 || 0, bd = 1e9; for (let i = i0 || 0; i < R.X.length; i++) { const d = Math.hypot(R.X[i] - thr.x, R.Z[i] - thr.z); if (d < bd) { bd = d; b = i; } } return b; };
const cutAt = (R, n) => { for (const k of ['T', 'X', 'Z', 'FT', 'HDG', 'TRK', 'BANK', 'IAS', 'GS', 'PH', 'ST', 'GEAR', 'CONF']) R[k].length = n; return R; };
// Ausrollen auf der Piste (Richtung t), ab dem letzten Punkt; gleitet von der Schwelle auf den Boden
function rollout(R, t, o) {
  o = o || {}; const n = R.X.length - 1, d = dirT(t); let x = R.X[n], z = R.Z[n], ft = R.FT[n], gs = R.GS[n], tt = R.T[n], since = 0;
  const gear = R.GEAR[n], conf = R.CONF[n], flare = o.flare || 0.38, x0 = x, h0 = R.HDG[n]; let go = 0;
  R.marks.land = tt;
  while (gs > (o.stop || 12) && since < 90) {
    const k = clampN(go / flare, 0, 1); ft = THR_FT + TCH * (1 - k) * (1 - 0.3 * k); if (k >= 1) gs -= (o.dec || 3.6) * DT;
    const dl = gs * KT * DT / 1000; go += dl; x += d.x * dl; z += d.z * dl - z * 0.03; tt += DT; since += DT;
    push(R, { t: tt, x, z, ft, hdg: w360(h0 + w180(t - h0) * k), trk: t, bank: 0, ias: gs, gs, ph: 'land', since, gear, conf });
  }
  return R;
}

/* ---------- Circling: Anflug auf 27, Kreis nach Norden, Landung auf 09 ---------- */
// o: wd, ws, corr (Wind ausgleichen), cat, ias, bank, brk (Zeit nach dem Ausdrehen, s), tAb (Zeit ab querab, s; sonst Regel),
//    level (MDA), ga: null | 'dw' | 'base' | { t }, vpt
const CIRC = { cfgApp: { gear: 1, conf: 3 }, cfgFin: { gear: 1, conf: 4 }, cfgGa: { gear: 0, conf: 2 } };
function flyCircling(o) {
  o = Object.assign({ wd: 90, ws: 15, corr: true, ias: 150, bank: 25, brk: 30, level: mda('C'), ga: null, vis: 99 }, o);
  const env = { wd: o.wd, ws: o.ws }, M = o.level, aal = M - THR_FT, k = o.corr ? 'trk' : 'hdg';
  const sG = add(THR27, dirT(90), 17);                       // Beginn 9.2 NM vor der Schwelle 27
  const gsFt = x => THR_FT + TCH + (x - THR27.x) * Math.tan(GPA * D2R) / FTK;
  // Rückenwind im Gegenanflug (Kurs 270) = Gegenwind auf der Piste 09
  const tail = headwind(90, o.wd, o.ws), tAb = o.tAb !== undefined ? o.tAb : o.corr ? abeamTime(aal, tail) : 3 * aal / 100;
  // nötiger Abstand des Gegenanflugs: Kurvendurchmesser, dazu die Abdrift nach Süden während der halben Kreisbahn, etwas Reserve
  const vF = tasOf(140, M), rF = turnR(vF, o.bank), need = 2 * rF + Math.max(-0.6, windVec(o.wd, o.ws).z * KT / 1000 * Math.PI * rF * 1000 / (vF * KT)) + 0.3;
  const slow = o.fast ? o.ias : 0;
  const st = [
    { ph: 'app', ias: o.ias + 15, bank: 25, lat: { k: 'line', q: THR27, t: 270 }, cfg: { gear: 0, conf: 2 }, until: s => gsFt(s.x) <= M + 900 },
    { ph: 'app', ias: o.ias, bank: 25, lat: { k: 'line', q: THR27, t: 270 }, cfg: CIRC.cfgApp, until: s => gsFt(s.x) <= M && s.x - THR27.x <= o.vis * 0.97 },
    { ph: 'break', ias: o.ias, bank: o.bank, lat: { k, t: 315, d: 'R' }, until: s => Math.abs(w180(s.trk - 315)) < 6 || (k === 'hdg' && Math.abs(w180(s.hdg - 315)) < 3) },
    { ph: 'break', ias: o.ias, bank: o.bank, lat: { k, t: 315 }, until: (s, n) => o.corr && !o.fast ? n > 8 && -s.z + turnR(s.gs, o.bank) * 0.293 + s.gs * KT / 1000 * 1.6 >= need : n >= o.brk },
    { ph: 'dw', ias: o.ias, bank: o.bank, lat: { k, t: 270, d: 'L' }, until: s => s.x <= THR09.x },
    { ph: 'time', ias: slow || o.ias - 6, bank: o.bank, lat: { k, t: 270 }, until: (s, n) => n >= tAb },
    // zuerst Richtung Queranflug; im richtigen Abstand zur Pistenachse eindrehen (Radius plus Rollzeit)
    { ph: 'base', ias: slow || 140, bank: o.bank, lat: { k: 'trk', t: 180, d: 'L' }, cfg: CIRC.cfgFin, until: s => { const r = turnR(s.gs, o.bank), a = w180(s.trk - 90); return a <= 95 && a > 0 && -s.z <= r * (1 - Math.cos(a * D2R)) + s.gs * KT / 1000 * 1.2 * Math.sin(a * D2R); }, max: 120 },
    { ph: 'base', ias: slow || 138, bank: o.bank, lat: { k: 'trk', t: 90, d: 'L' }, until: s => Math.abs(w180(s.trk - 90)) < 25, max: 90 },
    { ph: 'final', ias: slow ? slow - 40 : 136, bank: o.bank, lat: { k: 'line', q: THR09, t: 90, L: 0.7 }, until: s => s.x >= THR09.x, max: 200 },
  ];
  const R = fly(st, { x: sG.x, z: 0, ft: gsFt(sG.x), hdg: forTrack(270, tasOf(o.ias, 3000), o.wd, o.ws).hdg, ias: o.ias + 25 }, env);
  // Höhe: Gleitweg bis zur MDA, dann waagrecht; ab der Kurve zum Endanflug auf dem 3°-Weg zur Schwelle 09
  const iB = R.PH.indexOf('break'), iBase = R.PH.indexOf('base');
  for (let i = 0; i < R.X.length; i++) R.FT[i] = i < iB ? Math.max(M, gsFt(R.X[i])) : M;
  const iT = R.X.length - 1; descend(R, iT, R.PH.indexOf('time'));
  R.tBrk = R.T[R.PH.indexOf('dw')] - R.T[iB]; R.tAb = tAb; R.iBase = iBase; R.level = M; R.rwy = '09'; R.kind = 'circ'; R.o = o;
  R.overshoot = Math.max(0, ...R.Z.filter((z, i) => i >= iBase));
  R.missed = R.PH[iT] === 'final' && (R.X[iT] < THR09.x - 0.05 || Math.abs(R.Z[iT]) > 0.06);
  R.finalLen = (() => { for (let i = iT; i > iBase; i--) if (Math.abs(R.BANK[i]) > 4 || Math.abs(R.Z[i]) > 0.09) return Math.max(0, (THR09.x - R.X[i]) / NMK); return 0; })();
  // ohne Windkorrektur oder zu schnell: gerät die Endkurve über die Pistenachse in den gesperrten Sektor, startet die Crew durch
  R.over = R.Z.findIndex((z, i) => i >= iBase && z > 0.45);
  let ga = null; if (R.over > 0 && !o.ga) ga = R.T[R.over];
  if (o.ga === 'dw') ga = R.T[R.PH.indexOf('dw')] + 10; else if (o.ga === 'base') { const j = R.BANK.findIndex((b, i) => i > iBase && w180(R.TRK[i] - 90) < 100); ga = R.T[j]; } else if (o.ga && o.ga.t !== undefined) ga = o.ga.t;
  if (ga === null) return rollout(R, 90);
  const ov = R.overshoot; if (o.ga) R.overshoot = 0; else R.auto = true; R.ovNom = ov; return goAround(R, ga, o, env);
}
// Durchstarten aus dem Circling: Steigkurve zur Landepiste hin, über den Flugplatz, dann auf den Fehlanflug (270° bis 2,400 ft, NORMA)
function goAround(R, tGa, o, env) {
  let n = R.T.findIndex(t => t >= tGa); if (n < 1) n = R.T.length - 1;
  const s0 = { t: R.T[n], x: R.X[n], z: R.Z[n], ft: R.FT[n], hdg: R.HDG[n], trk: R.TRK[n], bank: R.BANK[n], ias: R.IAS[n], gs: R.GS[n], gear: 1, conf: 3 }, ph0 = R.PH[n];
  cutAt(R, n + 1); R.gaT = R.T[n]; R.gaFrom = ph0;
  const up = { to: NORMA.ft, fpm: 2200 }, b = 25, st = [];
  const toNorma = [
    { ph: 'ma', ias: 185, bank: b, lat: { k: 'fix', f: NORMA, d: ph0 === 'base' || ph0 === 'final' ? 'L' : 'R' }, alt: up, cfg: { gear: 0, conf: 1 }, until: s => dist(s, NORMA) < 0.7, max: 400 }];
  if (ph0 === 'app') st.push({ ph: 'ga', ias: 165, bank: b, lat: { k: 'line', q: THR27, t: 270 }, alt: up, cfg: CIRC.cfgGa, until: s => s.ft >= MA_TURN_FT && s.x < THR27.x });
  else if (s0.x < THR09.x - 0.2 || ph0 === 'base' || ph0 === 'final') {
    // aus der Endkurve: weiter nach links zur Landepiste, in Richtung 090 über den Platz
    st.push({ ph: 'ga', ias: 160, bank: b, lat: { k: 'trk', t: 90, d: 'L' }, alt: up, cfg: CIRC.cfgGa, until: s => Math.abs(w180(s.trk - 90)) < 30, max: 120 },
      { ph: 'ga', ias: 165, bank: b, lat: { k: 'line', q: { x: 0, z: 0 }, t: 90, L: 1 }, alt: up, cfg: CIRC.cfgGa, until: s => s.x >= -0.2 && s.ft >= MA_TURN_FT, max: 120 });
    toNorma[0].lat.d = 'L';
  } else {
    // aus dem Gegenanflug: links zur Piste, über den Platz, rechts auf den Fehlanflugkurs 270
    st.push({ ph: 'ga', ias: 160, bank: b, lat: { k: 'trk', t: 185, d: 'L' }, alt: up, cfg: CIRC.cfgGa, until: s => -s.z <= turnR(s.gs, b) * 1.05 + s.gs * KT / 1000 * 2, max: 120 },
      { ph: 'ga', ias: 165, bank: b, lat: { k: 'line', q: THR09, t: 270, L: 1 }, alt: up, cfg: CIRC.cfgGa, until: s => s.ft >= MA_TURN_FT && Math.abs(w180(s.trk - 270)) < 15, max: 150 });
    toNorma[0].lat.d = 'R';
  }
  fly([...st, ...toNorma], s0, env, R); R.kind = 'circ'; R.isGa = true; return R;
}
/* ---------- Visual Approach auf 27 aus Norden, daneben der ganze Weg über das ILS ---------- */
const VIS0 = { x: 9.6, z: -24, ft: 5000 };
function flyVisual(o) {
  o = Object.assign({ wd: 270, ws: 8, hot: false }, o); const env = { wd: o.wd, ws: o.ws }, xb = 9.2;
  const st = [
    { ph: 'v1', ias: 210, bank: 25, lat: { k: 'line', q: { x: xb, z: 0 }, t: 180 }, until: s => s.z > -11 },
    { ph: 'vbase', ias: o.hot ? 200 : 170, bank: 25, lat: { k: 'line', q: { x: xb, z: 0 }, t: 180 }, cfg: { gear: 0, conf: 2 }, until: s => -s.z <= turnR(s.gs, 25) + s.gs * KT / 1000 * 2.2 },
    { ph: 'vfinal', ias: o.hot ? 185 : 150, bank: 25, lat: { k: 'trk', t: 270, d: 'R' }, cfg: { gear: 1, conf: 3 }, until: s => Math.abs(w180(s.trk - 270)) < 20 },
    { ph: 'vfinal', ias: o.hot ? 165 : 138, bank: 25, lat: { k: 'line', q: THR27, t: 270, L: 0.9 }, cfg: { gear: 1, conf: 4 }, until: s => s.x <= THR27.x, max: 300 },
  ];
  const R = fly(st, { x: VIS0.x, z: VIS0.z, ft: VIS0.ft, hdg: 180, ias: 220 }, env), iT = R.X.length - 1;
  descend(R, iT, 0);
  // zu hoch und zu schnell: bleibt 900 ft über dem Pfad und holt nur langsam auf
  if (o.hot) for (let i = 0; i < iT; i++) { const d = R.DTG[i], g = THR_FT + TCH + d * Math.tan(GPA * D2R) / FTK; R.FT[i] = Math.min(VIS0.ft, g + 900 * clampN(d / 7, 0, 1)); }
  R.kind = 'vis'; R.rwy = '27'; R.o = o;
  if (o.hot) { const i5 = R.FT.findIndex((f, i) => i > 200 && f <= THR_FT + 500); if (i5 > 0) { const s0 = { t: R.T[i5], x: R.X[i5], z: R.Z[i5], ft: R.FT[i5], hdg: R.HDG[i5], trk: R.TRK[i5], bank: 0, ias: R.IAS[i5], gs: R.GS[i5] }; cutAt(R, i5 + 1); R.gaT = R.T[i5]; R.isGa = true;
    fly([{ ph: 'ga', ias: 165, bank: 25, lat: { k: 'line', q: THR27, t: 270 }, alt: { to: 4000, fpm: 2200 }, cfg: { gear: 0, conf: 2 }, until: s => s.ft >= MA_TURN_FT && s.x < 0 }, { ph: 'ma', ias: 185, bank: 25, lat: { k: 'fix', f: NORMA, d: 'R' }, alt: { to: 4000, fpm: 2000 }, cfg: { gear: 0, conf: 0 }, until: s => dist(s, NORMA) < 0.7, max: 400 }], s0, env, R); return R; } }
  return rollout(R, 270);
}
// Der veröffentlichte Weg: nach Osten zum ILS, Endanflug ab 10 NM (nur als Linie zum Vergleich)
function ilsRoute() {
  const P = [{ x: VIS0.x, z: VIS0.z, ft: 5000 }, { x: 24, z: -9, ft: 5000 }, { x: 24, z: -4, ft: 5000 }], c = { x: 19.8, z: -4.2 }, r = 4.2;
  for (let a = 0; a <= 90; a += 6) P.push({ x: c.x + r * Math.cos(a * D2R), z: c.z + r * Math.sin(a * D2R), ft: 5000 });
  for (let x = 19; x >= THR27.x; x -= 0.5) P.push({ x, z: 0, ft: Math.min(5000, THR_FT + TCH + (x - THR27.x) * Math.tan(GPA * D2R) / FTK) });
  P.push({ x: THR27.x, z: 0, ft: THR_FT + TCH }); let d = 0; for (let i = 1; i < P.length; i++) d += dist(P[i - 1], P[i]);
  return { P, nm: d / NMK };
}
/* ---------- Platzrunde (C172) auf 09, links, 1,000 ft über dem Platz ---------- */
const CIRC_FT = THR_FT + 1000;
function flyCircuit(o) {
  o = Object.assign({ wd: 90, ws: 8 }, o); const env = { wd: o.wd, ws: o.ws }, zD = -1.75;
  const s0 = { x: THR09.x + 0.08, z: 0, ft: THR_FT, hdg: 90, ias: 6, gear: 1, conf: 1 }, R = newRec();
  // Startlauf
  let x = s0.x, v = 6, t = 0; while (v < 60) { v += 2.6 * DT * (1 - v / 160); x += Math.max(0, v - headwind(90, o.wd, o.ws)) * KT * DT / 1000; t += DT; push(R, { t, x, z: 0, ft: THR_FT, hdg: 90, trk: 90, bank: 0, ias: v, gs: v, ph: 'to', since: t, gear: 1, conf: 1 }); }
  R.marks.to = 0;
  const up = { to: CIRC_FT, fpm: 750 }, rr = s => turnR(s.gs, 20) + s.gs * KT / 1000 * 1.6;
  const st = [
    { ph: 'up', ias: 76, bank: 20, lat: { k: 'line', q: THR09, t: 90, L: 0.4 }, alt: up, until: s => s.ft >= THR_FT + 550 },
    { ph: 'cw', ias: 78, bank: 20, lat: { k: 'trk', t: 0, d: 'L' }, alt: up, until: s => s.z - rr(s) <= zD },
    { ph: 'down', ias: 95, bank: 20, lat: { k: 'trk', t: 270, d: 'L' }, alt: up, until: s => Math.abs(w180(s.trk - 270)) < 20 },
    { ph: 'down', ias: 95, bank: 20, lat: { k: 'line', q: { x: 0, z: zD }, t: 270, L: 0.5 }, alt: up, until: s => s.x <= THR09.x - 1.15 },
    { ph: 'cbase', ias: 75, bank: 20, lat: { k: 'trk', t: 180, d: 'L' }, until: s => -s.z <= rr(s) },
    { ph: 'cfinal', ias: 68, bank: 20, lat: { k: 'trk', t: 90, d: 'L' }, until: s => Math.abs(w180(s.trk - 90)) < 20 },
    { ph: 'cfinal', ias: 65, bank: 20, lat: { k: 'line', q: THR09, t: 90, L: 0.35 }, until: s => s.x >= THR09.x },
  ];
  fly(st, { t, x, z: 0, ft: THR_FT, hdg: 90, ias: 62, gear: 1, conf: 1 }, env, R);
  const iT = R.X.length - 1, i0 = R.PH.indexOf('cbase'); { const iA = R.X.findIndex((v, i) => i >= R.PH.indexOf('down') && v <= THR09.x); descend(R, iT, 1e9); descend(R, iT, iA, (CIRC_FT - THR_FT - TCH) * FTK / R.DTG[iA]); }   // Sinkflug ab querab der Schwelle
  R.kind = 'vfr'; R.rwy = '09'; R.o = o; R.iBase = i0;
  return rollout(R, 90, { flare: 0.2, dec: 2.4 });
}
// Lesen der Zeitreihe zur Zeit t
function at(R, t) {
  const n = R.T.length, u = clampN((t - R.T[0]) / DT, 0, n - 1), i = Math.min(n - 2, Math.floor(u)), f = u - i, L = k => R[k][i] + (R[k][i + 1] - R[k][i]) * f, A = k => w360(R[k][i] + w180(R[k][i + 1] - R[k][i]) * f);
  return { i, x: L('X'), z: L('Z'), ft: L('FT'), hdg: A('HDG'), trk: A('TRK'), bank: L('BANK'), ias: L('IAS'), gs: L('GS'), ph: R.PH[i], since: L('ST'), gear: R.GEAR[i], conf: R.CONF[i], vs: (R.FT[Math.min(n - 1, i + 4)] - R.FT[Math.max(0, i - 4)]) / ((Math.min(n - 1, i + 4) - Math.max(0, i - 4)) * DT) * 60 };
}
const PHN = {
  app: 'ILS approach 27', break: 'Break: 45° off', dw: 'Downwind', time: 'Timing past abeam', base: 'Turn to final', final: 'Final 09', land: 'Landing', ga: 'Go-around', ma: 'Missed approach',
  v1: 'Visual, direct to base', vbase: 'Right base 27', vfinal: 'Final 27', to: 'Take-off', up: 'Upwind leg', cw: 'Crosswind leg', down: 'Downwind leg', cbase: 'Base leg', cfinal: 'Final',
};

/* ---------- Übungsfragen: erste Antwort ist richtig, wird gemischt ---------- */
const QBANK = [
  ['area', 'What is the maximum speed for visual manoeuvring (circling) for a category C aeroplane?', ['180 kt', '135 kt', '205 kt', '160 kt'], 'PANS-OPS: A 100, B 135, C 180, D 205, E 240 kt IAS.'],
  ['area', 'What is the maximum speed for visual manoeuvring (circling) for a category B aeroplane?', ['135 kt', '100 kt', '180 kt', '120 kt'], 'PANS-OPS: A 100, B 135, C 180, D 205, E 240 kt IAS.'],
  ['area', 'What is the maximum speed for visual manoeuvring (circling) for a category D aeroplane?', ['205 kt', '180 kt', '240 kt', '165 kt'], 'PANS-OPS: A 100, B 135, C 180, D 205, E 240 kt IAS.'],
  ['area', 'How is the visual manoeuvring (circling) area drawn?', ['Arcs centred on each usable runway threshold, joined by tangents', 'One circle around the aerodrome reference point', 'A rectangle around the runway', 'A sector from the final approach fix'], 'The arcs start at every threshold that can be used; the radius depends on the aircraft category.'],
  ['area', 'The radius of the circling area depends mainly on …', ['the aircraft category (speed), wind and bank angle', 'the runway length', 'the type of instrument approach', 'the runway lighting'], 'PANS-OPS uses the category speed, 25 kt of wind and 20° bank (or 3°/s if that needs less bank).'],
  ['area', 'Which bank angle does PANS-OPS use for the circling area?', ['20° average, or the bank for 3°/s if that is less', '25° always', '30°', '15° always'], '20° or rate one, whichever needs less bank.'],
  ['area', 'Which wind does PANS-OPS assume for the circling area?', ['25 kt throughout the turn', 'No wind', '10 kt headwind', 'The forecast wind'], '±25 kt from any direction are included in the turn radius.'],
  ['area', 'The aircraft category for approach is based on …', ['the speed at threshold (Vat) at maximum landing mass', 'the wake turbulence category', 'the maximum take-off mass', 'the number of engines'], 'Vat = 1.3 VS0 or 1.23 VS1g in landing configuration at maximum certificated landing mass.'],
  ['area', 'A category C aeroplane has a threshold speed of …', ['121 to 140 kt', '91 to 120 kt', '141 to 165 kt', '166 to 210 kt'], 'A below 91, B 91–120, C 121–140, D 141–165, E 166–210 kt.'],
  ['area', 'You must circle faster than the maximum speed of your category. What applies?', ['Use the circling minima of the higher category', 'Nothing changes', 'Fly the pattern lower', 'Increase the bank to 40°'], 'The protected area is only valid up to the category speed. Faster means a larger area and a higher OCA/H.'],
  ['min', 'What is the minimum obstacle clearance (MOC) in the circling area for categories A and B?', ['90 m (295 ft)', '120 m (394 ft)', '75 m (246 ft)', '300 m (984 ft)'], 'A and B 90 m, C and D 120 m, E 150 m.'],
  ['min', 'What is the minimum obstacle clearance (MOC) in the circling area for categories C and D?', ['120 m (394 ft)', '90 m (295 ft)', '150 m (492 ft)', '60 m (197 ft)'], 'A and B 90 m, C and D 120 m, E 150 m.'],
  ['min', 'Which minimum descent height does EASA give at least for circling in category C?', ['600 ft', '400 ft', '500 ft', '700 ft'], 'EASA table: A 400, B 500, C 600, D 700 ft. A higher published OCH always counts.'],
  ['min', 'Which minimum visibility does EASA give at least for circling in category C?', ['2,400 m', '1,500 m', '3,600 m', '800 m'], 'A 1,500 m, B 1,600 m, C 2,400 m, D 3,600 m.'],
  ['min', 'Which minimum visibility does EASA give at least for circling in category D?', ['3,600 m', '2,400 m', '5,000 m', '1,600 m'], 'A 1,500 m, B 1,600 m, C 2,400 m, D 3,600 m.'],
  ['min', 'The MDH for circling is the highest of …', ['the published circling OCH, the table value for the category and the DH/MDH of the preceding approach', 'the ceiling and the table value', 'only the ILS decision height', 'the OCH and the circuit height'], 'All three are compared and the highest is used.'],
  ['min', 'A sector with a prominent obstacle may be left out of the circling area when …', ['circling in that sector is prohibited on the chart', 'the obstacle is lit', 'the visibility is above 5 km', 'the crew knows the aerodrome'], 'The sector must lie outside the final and missed approach areas, and the chart must prohibit circling there.'],
  ['fly', 'When may you leave the MDA/H during circling?', ['With visual reference to the runway environment, and in a position to land with a normal descent', 'As soon as the runway is seen', 'On downwind abeam the threshold', 'When the ground is in sight'], 'Keep the MDA/H until the landing threshold is in sight, obstacle clearance is assured and a normal descent to land is possible.'],
  ['fly', 'What is circling (visual manoeuvring)?', ['The visual phase after an instrument approach, to land on a runway not suitable for a straight-in approach', 'A holding pattern', 'A VFR circuit without clearance', 'A radar vectoring pattern'], 'It is the last part of an instrument approach. The flight stays IFR.'],
  ['fly', 'Which timing past abeam the landing threshold is a common technique?', ['About 3 s per 100 ft of height, corrected for wind', '1 min always', '3 s per 1,000 ft', 'No timing is needed'], 'Example: 900 ft gives about 27 s in still air. With a tailwind on downwind the time is shorter.'],
  ['fly', 'With a strong wind blowing you towards the runway on downwind and no correction, the turn to final will …', ['overshoot the centreline', 'undershoot the centreline', 'be unaffected', 'need less bank'], 'The downwind leg gets too close, so there is not enough room for the turn.'],
  ['fly', 'Your turn to final overshoots into a sector where circling is prohibited. What do you do?', ['Go around', 'Increase the bank to 45°', 'Descend to see the runway better', 'Continue, the area includes a margin'], 'Obstacle clearance is not protected there. Go around instead of steepening the turn close to the ground.'],
  ['fly', 'With a prescribed track (VPT) the pilot …', ['follows the published track by visual reference to ground features', 'chooses any track inside the area', 'follows the ILS', 'flies radar vectors'], 'Visual manoeuvring using a prescribed track is published where clear ground features exist and circling freely is not desirable.'],
  ['ma', 'You lose sight of the runway while circling on downwind. What is the first action?', ['An initial climbing turn towards the landing runway', 'A climb straight ahead', 'A turn away from the runway', 'Level flight for 30 s'], 'Climb and turn towards the landing runway, then overhead the aerodrome, then join the missed approach.'],
  ['ma', 'Which missed approach do you follow when circling is discontinued?', ['The one of the instrument approach flown before', 'The one of the landing runway', 'A VFR departure', 'There is none'], 'The missed approach of the instrument approach just flown. The turn towards the runway keeps you inside the protected area.'],
  ['ma', 'Why is the go-around turn made towards the landing runway?', ['To stay in the protected area until on the missed approach track', 'To see the tower', 'To save fuel', 'Because left turns are standard'], 'Obstacles outside the area are not covered by the circling OCA/H.'],
  ['vis', 'Who may fly a visual approach?', ['An IFR flight', 'Only VFR flights', 'Only aircraft of category A', 'Only special VFR flights'], 'ICAO: an approach by an IFR flight when all or part of an instrument procedure is not completed and the approach is flown with visual reference to terrain.'],
  ['vis', 'What is the lowest RVR for a visual approach in EASA commercial air transport?', ['800 m', '550 m', '1,500 m', '5,000 m'], 'For a visual approach the RVR should not be less than 800 m.'],
  ['vis', 'When can ATC clear a visual approach?', ['The pilot can keep visual reference to terrain, and the ceiling is high enough or the pilot is reasonably sure of landing visually', 'Only in CAVOK', 'Only if there is no ILS', 'Only if the pilot cancels IFR'], 'Doc 4444: ceiling at or above the beginning of the initial approach segment, or the pilot reports reasonable assurance that the visual approach and landing can be completed.'],
  ['vis', 'During a visual approach in controlled airspace, separation from other IFR traffic is …', ['still provided by ATC, unless you are told to keep your own separation from traffic in sight', 'always up to the pilot', 'not provided', 'provided by TCAS'], 'You stay IFR. ATC may ask a succeeding aircraft to follow and maintain own separation once it reports the preceding one in sight.'],
  ['vis', 'By which height should a visual approach in VMC be stabilised at the latest?', ['500 ft above the aerodrome', '50 ft', '1,500 ft', '100 ft'], 'Usual limits: 1,000 ft in IMC and 500 ft in VMC. Not stabilised: go around.'],
  ['cir', 'In which direction are turns made in an aerodrome traffic circuit unless told otherwise?', ['To the left', 'To the right', 'Towards the mountains', 'Away from the sun'], 'SERA.3225: turns to the left when approaching for landing and after take-off, unless otherwise indicated or instructed.'],
  ['cir', 'The leg of the circuit parallel to the runway, opposite to the landing direction, is called …', ['downwind', 'upwind', 'base', 'crosswind'], 'Upwind, crosswind, downwind, base, final.'],
  ['cir', 'After which leg do you turn to final in a standard circuit?', ['Base', 'Crosswind', 'Downwind', 'Upwind'], 'Downwind, then base, then final.'],
];
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function makeQuestion(R, type, last) {
  let pool = QBANK.filter(q => (!type || q[0] === type) && q[1] !== last); const q = pool[Math.floor(R() * pool.length)], order = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return { type: q[0], q: q[1], a: order.map(i => q[2][i]), c: order.indexOf(0), why: q[3] };
}
if (typeof module !== 'undefined') module.exports = { NMK, FTK, w360, w180, dirT, brgT, dist, CATS, CATK, CAT_R, catTas, catTurnR, catR, rwyDist, areaMargin, areaOutline, OBST, SOUTH, topObst, oca, mda, mdh, VPT_MDA, THR_FT, THR09, THR27, NORMA, turnR, forTrack, abeamTime, flyCircling, flyVisual, flyCircuit, ilsRoute, at, QBANK, makeQuestion, rng, CIRC_FT, DT, PHN };
