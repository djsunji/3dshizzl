// Rechenkern: Gelände (bern-data.js), das erfundene Verfahren «ILS or LOC RWY 14» über dem echten Gelände um Bern-Belp, Mindesthöhen
// aus dem Gelände, Minima, die Flüge als Zeitreihe und die Fragen. Ohne Browser prüfbar: node anflugkarte/src/pruefen.js
// Lage in km: x nach Osten, z nach Süden, Ursprung = Schwelle 14 (LV95 2 604 104 / 1 196 332). Höhen in ft über Meer, Gelände in km.
const FTK = 0.0003048, NM = 1.852, KTM = 0.514444, G0 = 9.81;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const _cl = (v, a, b) => Math.max(a, Math.min(b, v)), _D = Math.PI / 180;
const w180 = a => ((a + 180) % 360 + 360) % 360 - 180, w360 = a => (a % 360 + 360) % 360;
const sstep = (a, b, v) => { const u = _cl((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

/* ---------- Gelände ---------- */
const GEO = (typeof window !== 'undefined' ? window : globalThis).BERNLAND;
function unpack(o) {
  const s = typeof atob === 'function' ? atob(o.b) : Buffer.from(o.b, 'base64').toString('latin1'), n = o.n, H = new Float32Array(n * n), I = new Int32Array(n * n); let k = 0;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const p = i && j ? I[j * n + i - 1] + I[(j - 1) * n + i] - I[(j - 1) * n + i - 1] : i ? I[j * n + i - 1] : j ? I[(j - 1) * n + i] : 0; let d = s.charCodeAt(k++);
    if (d === 127) { d = (s.charCodeAt(k) << 8 | s.charCodeAt(k + 1)) - 32768; k += 2; } else if (d > 127) d -= 256;
    I[j * n + i] = p + d;
  }
  for (let i = 0; i < n * n; i++) H[i] = I[i] / 1000;
  return { H, n, x0: o.x0, z0: o.z0, d: o.d };
}
const bil = (R, x, z) => { const u = _cl((x - R.x0) / R.d, 0, R.n - 1.001), v = _cl((z - R.z0) / R.d, 0, R.n - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * R.n + i; return (R.H[k] * (1 - a) + R.H[k + 1] * a) * (1 - b) + (R.H[k + R.n] * (1 - a) + R.H[k + R.n + 1] * a) * b; };
const HI = unpack(GEO.in), HO = unpack(GEO.out);
const IN = { x0: HI.x0, z0: HI.z0, x1: HI.x0 + (HI.n - 1) * HI.d, z1: HI.z0 + (HI.n - 1) * HI.d };
const inside = (x, z) => x > IN.x0 && x < IN.x1 && z > IN.z0 && z < IN.z1;
// Rand: innen und aussen gleich hoch (aussen 500 m, innen 80 m)
for (let j = 0; j < HI.n; j++) for (let i = 0; i < HI.n; i++) { const e = Math.min(i, j, HI.n - 1 - i, HI.n - 1 - j); if (e > 12) continue; const c = j * HI.n + i; HI.H[c] += (bil(HO, HI.x0 + i * HI.d, HI.z0 + j * HI.d) - HI.H[c]) * (1 - e / 12); }
const hAt = (x, z) => inside(x, z) ? bil(HI, x, z) : bil(HO, x, z);
const gFt = (x, z) => hAt(x, z) / FTK;

/* ---------- Richtungen: rechtweisend (T) und missweisend (M), Missweisung 3° Ost ---------- */
const VAR = 3, CRS = 137, TRK = CRS + VAR;                        // Kurs des Endanflugs: 137° M = 140° T
const dirT = t => ({ x: Math.sin(t * _D), z: -Math.cos(t * _D) });
const at = (d, brgT) => { const u = dirT(brgT); return { x: u.x * d * NM, z: u.z * d * NM }; };   // Ort in d NM und Peilung (T) von der Schwelle
const FIN = dirT(TRK + 180), SID = dirT(TRK + 90);                // vom Platz in den Anflug hinaus; nach rechts in Anflugrichtung
const along = (s, l) => ({ x: FIN.x * s * NM + SID.x * (l || 0) * NM, z: FIN.z * s * NM + SID.z * (l || 0) * NM });
const sOf = (x, z) => (x * FIN.x + z * FIN.z) / NM, lOf = (x, z) => (x * SID.x + z * SID.z) / NM;
const dme = (x, z) => Math.hypot(x, z) / NM;

/* ---------- Das Verfahren ---------- */
const PR = {
  adElev: 1674, thr: 1660, rdh: 50, gp: 3, lda: 1530, rwy: 1730, freq: '110.10', id: 'IBX',
  arcR: 12, sorux: 47, lead: 324, arcMin: 5000, iaf: 6000, fap: 8.8, fapAlt: 4500, sdf: 5, sdfAlt: 3000, mapt: 1, hold: 6000,
  maTurn: 2300, maAlt: 6000, maKt: 185, maGrad: 4,
  obs: 1800,                                                       // höchstes Hindernis unter dem ILS-Endanflug, das zählt (ft)
};
const FPNM = Math.tan(PR.gp * _D) * NM / FTK;                      // ft je NM auf dem Gleitweg (318)
const gpAlt = d => PR.thr + PR.rdh + d * FPNM, gpDist = ft => (ft - PR.thr - PR.rdh) / FPNM;
const FIX = { SORUX: at(PR.arcR, PR.sorux + VAR), NEBAR: along(PR.arcR), FAP: along(PR.fap), SDF: along(PR.sdf), MAPT: along(PR.mapt) };
const CATS = ['A', 'B', 'C', 'D'], VATS = { A: [0, 90], B: [91, 120], C: [121, 140], D: [141, 165] };
const catOf = v => v < 91 ? 'A' : v < 121 ? 'B' : v < 141 ? 'C' : v < 166 ? 'D' : 'E';
const HL = { A: 130, B: 142, C: 150, D: 161 };                     // Höhenverlust beim Durchstarten (PANS-OPS, Druckhöhenmesser)
const up10 = v => Math.ceil(v / 10 - 1e-9) * 10, up50 = v => Math.ceil(v / 50) * 50, up100 = v => Math.ceil(v / 100) * 100;
// Sicht nach Höhe (EASA, AMC5 CAT.OP.MPA.110): [ab DH, volle Anflugbefeuerung, ohne]
const RVRT = [[200, 550, 1200], [241, 550, 1300], [251, 600, 1300], [281, 650, 1400], [301, 700, 1400], [321, 800, 1500], [581, 2000, 2700]];
function rvr(dh, cat, npa) { const r = RVRT.filter(q => dh >= q[0]).pop(), cap = npa ? (cat < 'C' ? 1500 : 2400) : 9999; return { full: Math.min(r[1], cap), out: Math.min(r[2], cap) }; }
const MIN = {};
for (const c of CATS) {
  const da = up10(PR.obs + HL[c]), dh = da - PR.thr, mda = 2250, mdh = mda - PR.thr, circ = { A: [2630, 1500], B: [2790, 1600], C: [3480, 2400], D: [3500, 3600] }[c];
  MIN[c] = { da, dh, r: rvr(dh, c), mda, mdh, m: rvr(mdh, c, true), cda: circ[0], cdh: circ[0] - PR.adElev, cv: circ[1] };
}
// Sektoren der MSA: Peilung ZUR Station (M) von … bis …, Höhe
const MSA = [{ a: 60, b: 250, ft: 6400, n: 'north' }, { a: 250, b: 5, ft: 14300, n: 'south-east' }, { a: 5, b: 60, ft: 9900, n: 'south-west' }];
const inSec = (b, a, c) => w360(b - a) <= w360(c - a);
const msaAt = (x, z) => { const to = w360(Math.atan2(-x, z) / _D - VAR); return MSA.find(m => inSec(to, m.a, m.b)); };
// Höchster Punkt in einem Gebiet (Test je Punkt), Schrittweite in km
function peak(x0, x1, z0, z1, st, f) { let m = { ft: 0, x: 0, z: 0 }; for (let z = z0; z <= z1; z += st) for (let x = x0; x <= x1; x += st) { if (!f(x, z)) continue; const h = gFt(x, z); if (h > m.ft) m = { ft: h, x, z }; } return m; }
// Abstand zum Strahl von der Station in Peilung b (T)
const rayD = (x, z, b) => { const u = dirT(b), a = x * u.x + z * u.z; return a < 0 ? 99 : Math.abs(x * u.z - z * u.x) / NM; };
// Punkte, die der Sektor k decken muss: 25 NM und 5 NM Rand
const msaZone = m => (x, z) => { const r = dme(x, z); if (r > 30) return false; const to = w360(Math.atan2(-x, z) / _D - VAR); return inSec(to, m.a, m.b) || r <= 5 || Math.min(rayD(x, z, m.a + VAR + 180), rayD(x, z, m.b + VAR + 180)) <= 5; };
// Schutzraum des LOC im Endanflug: halbe Breite (NM) bei s NM vor der Schwelle
const locHalf = s => Math.min(2, 0.15 + Math.tan(15 * _D) * Math.max(0, s));
const inLoc = (x, z, a, b) => { const s = sOf(x, z); return s >= a && s <= b && Math.abs(lOf(x, z)) <= locHalf(s); };

/* ---------- Kälte: angezeigte Höhe und wahre Höhe (4 % je 10 °C unter ISA, von der Platzhöhe aus) ---------- */
const isaT = ft => 15 - 1.98 * ft / 1000;
const coldErr = (ind, oat) => (ind - PR.adElev) * 0.004 * (isaT(PR.adElev) - oat);      // so viel fliegt man zu tief (ft)
const trueFt = (ind, oat) => ind - coldErr(ind, oat);

/* ---------- Bahnen am Boden: Punkte alle 60 m mit Richtung ---------- */
const STEP = 0.06;
function pathMaker(x, z, trk) {
  const P = [{ x, z, trk, bank: 0 }]; let c = { x, z, trk };
  const o = {
    P, mark: {},
    here() { return c; },
    straight(d) { const n = Math.max(1, Math.round(d / STEP)), u = dirT(c.trk), x0 = c.x, z0 = c.z; for (let i = 1; i <= n; i++) P.push({ x: x0 + u.x * d * i / n, z: z0 + u.z * d * i / n, trk: c.trk, bank: 0 }); c = { x: x0 + u.x * d, z: z0 + u.z * d, trk: c.trk }; return o; },
    turn(r, deg) { const s = Math.sign(deg), L = Math.abs(deg) * _D * r, n = Math.max(2, Math.round(L / STEP)), q = dirT(c.trk + 90 * s), cx = c.x + q.x * r, cz = c.z + q.z * r, t0 = c.trk; for (let i = 1; i <= n; i++) { const t = t0 + deg * i / n, w = dirT(t - 90 * s); P.push({ x: cx + w.x * r, z: cz + w.z * r, trk: w360(t), r: r * s }); } const e = P[P.length - 1]; c = { x: e.x, z: e.z, trk: w360(t0 + deg) }; return o; },
    // Kurve bis zum Direktkurs auf einen Punkt
    turnTo(r, side, q) { let lo = 5, hi = 355; const err = d => { const u = dirT(c.trk + 90 * side), cx = c.x + u.x * r, cz = c.z + u.z * r, t = c.trk + side * d, w = dirT(t - 90 * side), x = cx + w.x * r, z = cz + w.z * r; return w180(Math.atan2(q.x - x, -(q.z - z)) / _D - t) * side; }; let b = 180; for (let d = lo; d < hi; d += 0.5) if (Math.abs(err(d)) < 0.6) { b = d; break; } o.turn(r, side * b); const h = o.here(); c.trk = w360(Math.atan2(q.x - h.x, -(q.z - h.z)) / _D); return o.straight(Math.hypot(q.x - h.x, q.z - h.z)); },
    set(k) { o.mark[k] = P.length - 1; return o; },
  };
  return o;
}
const RT1 = 1.3 * NM, RMA = 2.05 * NM;                              // Kurvenradien: Eindrehen, Fehlanflug (185 kt, 15°)
function buildPath(o) {
  let m;
  if (o.route === 'hold') {                                         // eine Runde in der Warteschleife über NEBAR, dann hinein
    const a = along(PR.arcR + 2.2); m = pathMaker(a.x, a.z, TRK).set('start'); m.straight(2.2 * NM).set('hold').turn(RT1, 180).straight(3 * NM).turn(RT1, 180).straight(3 * NM).set('nebar');
  } else {                                                          // SORUX, DME-Bogen, Eindrehen auf den LOC
    const b = PR.sorux + VAR, a = at(PR.arcR + 4.5, b), R = PR.arcR * NM, r = RT1, f1 = Math.asin(r / (R + r)) / _D, d1 = Math.sqrt((R + r) ** 2 - r * r), f2 = Math.asin(r / (R - r)) / _D, d2 = Math.sqrt((R - r) ** 2 - r * r);
    m = pathMaker(a.x, a.z, w360(b + 180)).set('start'); m.straight((PR.arcR + 4.5) * NM - d1).set('sorux').turn(r, 90 - f1);
    const ang = w360(b - (TRK - 180)) - f1 - f2; m.turn(R, -ang).set('lead').turn(r, -(90 + f2)).straight(d2 - (PR.arcR - 1.15) * NM > 0 ? d2 - (PR.arcR - 1.15) * NM : 0.01).set('nebar');
  }
  const h = m.here(), s0 = sOf(h.x, h.z), ga = o.end === 'ga', sGa = o.app === 'ils' ? gpDist(o.dec) : PR.mapt;
  if (!ga) { m.straight((s0 + 0.16) * NM).set('td').straight(1.12).set('stop'); }
  else { m.straight((s0 - sGa) * NM).set('ga'); const g = o.grad || 10, lvl = o.dec, dT = Math.max(0.3, (PR.maTurn - lvl) / (g / 100 * NM / FTK) + 0.25); m.straight(dT * NM).set('turn').turnTo(RMA, -1, FIX.NEBAR).set('end'); }
  return m;
}

/* ---------- Flug: Bahn, Höhe und Fahrt als Zeitreihe (0.5 s) ---------- */
const DT = 0.5, VAT = 131;
const tasOf = (ias, ft) => ias * (1 + ft / 1000 * 0.0155);
function fly(o) {
  const M0 = buildPath(o), P = M0.P, mk = M0.mark, n = P.length, S = P.map(p => sOf(p.x, p.z)), fin = mk.nebar, ga = mk.ga === undefined ? 1e9 : mk.ga, D = [0]; for (let i = 1; i < n; i++) D.push(D[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z));
  // angezeigte Höhe entlang der Bahn (Gleitweg, Stufen oder CDFA)
  const ind = new Float64Array(n), G = o.grad || 10;
  const fpk = (a, k) => a - k * FPNM * 0.95 / NM;                    // Sinken mit knapp 3°
  let a = o.route === 'hold' ? PR.hold : PR.iaf + 1000;
  for (let i = 0; i < n; i++) {
    const d = i ? D[i] - D[i - 1] : 0, s = S[i];
    if (i >= ga) { a = Math.min(PR.maAlt, a + (i - ga < 5 ? 0 : d * G / 100 / FTK)); if (i === ga) a -= o.app === 'ils' ? 40 : 0; }
    else if (mk.td !== undefined && i >= mk.td) a = PR.thr;
    else if (i < fin) { const lim = i < (mk.sorux || 0) ? PR.iaf : o.route === 'hold' ? (i < mk.hold + 60 ? PR.hold : PR.fapAlt) : i > mk.lead && s < PR.arcR + 0.02 && Math.hypot(P[i].x, P[i].z) < PR.arcR * NM - 0.1 ? PR.fapAlt : PR.arcMin; a = Math.max(lim, fpk(a, d)); }
    else if (o.app === 'loc' && o.tech === 'step') { const lim = s > PR.fap ? PR.fapAlt : s > PR.sdf ? PR.sdfAlt : o.dec; a = Math.max(lim, a - d * (s > PR.fap ? FPNM * 0.95 : 480) / NM); if (o.end !== 'ga' && s < gpDist(o.dec)) a = Math.min(a, Math.max(PR.thr, gpAlt(s))); }
    else a = s > PR.fap ? Math.max(PR.fapAlt, fpk(a, d)) : Math.max(PR.thr, o.app === 'loc' && o.end === 'ga' ? Math.max(o.dec, gpAlt(s)) : gpAlt(s));
    ind[i] = a;
  }
  // kurz vor dem Aufsetzen abfangen
  if (mk.td !== undefined) for (let i = fin; i < mk.td; i++) { const s = S[i]; if (s < 0.05) ind[i] = PR.thr + (gpAlt(0.05) - PR.thr) * Math.pow(_cl((s + 0.16) / 0.21, 0, 1), 1.6); }
  const cold = o.oat !== undefined && o.oat < 0 && o.app === 'loc', W = o.W || { wd: 0, ws: 0 }, wt = dirT(W.wd + 180);
  // Fahrt
  const tgt = i => { const s = S[i]; if (i >= ga) return i < ga + 20 ? VAT + 5 : 160; if (mk.td !== undefined && i >= mk.td) { const u = (D[i] - D[mk.td]) / 1.12; return Math.max(5, Math.sqrt(Math.max(0, 1 - u)) * (VAT - 8)); } if (i < fin) return i < fin - 40 ? 210 : 190; return s > PR.fap + 0.5 ? 180 : s > 4 ? 160 : VAT + 5 * sstep(1, 3, s); };
  const R = { T: [], X: [], Z: [], FT: [], IND: [], G: [], TRK: [], HDG: [], BANK: [], IAS: [], GS: [], VS: [], PH: [], S: [], mark: {}, o }; let ias = tgt(0), k = 0, t = 0;
  const L = D[n - 1]; const inv = Object.entries(mk).sort((x, y) => x[1] - y[1]);
  for (let q = 0; q <= L + 1e-9;) {
    while (k < n - 2 && D[k + 1] <= q) k++; const u = _cl((q - D[k]) / (D[k + 1] - D[k] || 1), 0, 1), p0 = P[k], p1 = P[k + 1], x = p0.x + (p1.x - p0.x) * u, z = p0.z + (p1.z - p0.z) * u, i0 = ind[k] + (ind[k + 1] - ind[k]) * u, trk = w360(p0.trk + w180(p1.trk - p0.trk) * u);
    const td = mk.td !== undefined && k >= mk.td, v = tgt(k); ias = td ? v : ias + _cl(v - ias, -1.1 * DT, 1.6 * DT);
    const tas = tasOf(ias, i0), e = dirT(trk), wa = (wt.x * e.x + wt.z * e.z) * W.ws, wc = (wt.x * -e.z + wt.z * e.x) * W.ws, gs = td ? ias : Math.max(60, Math.sqrt(Math.max(0, tas * tas - wc * wc)) + wa), r = p1.r || 0;
    const bank = r ? Math.atan((gs * KTM) ** 2 / (G0 * r * 1000)) / _D : 0; let ph = 'start'; for (const [nm, i] of inv) if (k >= i) ph = nm;
    const g = gFt(x, z); R.T.push(t); R.X.push(x); R.Z.push(z); R.IND.push(i0); R.FT.push(cold ? Math.max(trueFt(i0, o.oat), i0 <= PR.thr + 60 ? i0 : 0) : i0); R.G.push(g); R.TRK.push(trk); R.HDG.push(td ? trk : w360(trk - Math.asin(_cl(wc / tas, -0.5, 0.5)) / _D)); R.BANK.push(bank); R.IAS.push(ias); R.GS.push(gs); R.PH.push(ph); R.S.push(sOf(x, z));
    if (R.mark[ph] === undefined) R.mark[ph] = R.T.length - 1; q += gs * KTM * DT / 1000; t += DT;
  }
  // Querlage und Steigrate glätten
  for (const [A, w] of [[R.BANK, 7]]) { const B = A.slice(); for (let i = 0; i < A.length; i++) { let s = 0, m = 0; for (let j = -w; j <= w; j++) if (B[i + j] !== undefined) { s += B[i + j]; m++; } A[i] = s / m; } }
  for (let i = 0; i < R.T.length; i++) { const a = Math.max(0, i - 3), b = Math.min(R.T.length - 1, i + 3); R.VS.push((R.IND[b] - R.IND[a]) / ((b - a) * DT) * 60); }
  return R;
}
const rod = gs => gs * FPNM / 60;                                    // Sinkrate auf dem Gleitweg (ft/min)
const tMapt = gs => (PR.fap - PR.mapt) / gs * 3600;                  // Zeit FAF bis MAPt (s)

/* ---------- Fehlanflug: Freiheit über dem Gelände bei einem Steiggradienten (%) ---------- */
function maCheck(g, dec) {
  // Start des Steigens bei der tiefsten Höhe (DA minus Höhenverlust), Streifen ± 0.3 NM am Anfang, bis 1 NM später
  const m = buildPath({ route: 'hold', app: 'ils', end: 'ga', dec, grad: g }), P = m.P, i0 = m.mark.ga, ft0 = dec - 150; let d = 0, w = { mar: 1e9 }; const L = [];
  for (let i = i0; i < P.length; i += 2) {
    if (i > i0) d += Math.hypot(P[i].x - P[i - 2].x, P[i].z - P[i - 2].z); const ft = Math.min(PR.maAlt, ft0 + Math.max(0, d - 0.5) * g / 100 / FTK), e = dirT(P[i].trk + 90), hw = Math.min(1, 0.2 + d / NM * 0.12) * NM; let h = 0;
    for (let q = -1; q <= 1.001; q += 0.25) h = Math.max(h, gFt(P[i].x + e.x * hw * q, P[i].z + e.z * hw * q)); const mar = ft - h; L.push({ d, x: P[i].x, z: P[i].z, ft, h, mar }); if (mar < w.mar) w = L[L.length - 1];
  }
  return { worst: w, L };
}
