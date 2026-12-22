// Rechenkern: Gelände (alpen-data.js), zwei Luftstrassen, Korridore, MOCA, MEA (mit Funkempfang über das echte Gelände), MORA,
// Grid MORA, MSA, Höhenmesserfehler und die Flüge. Ohne Browser prüfbar: node mindesthoehen/src/pruefen.js
// Lage in km: x nach Osten, z nach Süden, x = (Länge − 8.5) · KX, z = −(Breite − 46.5) · KZ. Höhen in ft über Meer.
const FTM = 0.3048, NMK = 1.852, LON0 = 8.5, LAT0 = 46.5, KX = 76.63, KZ = 111.2, VAR = 3;
const _cl = (v, a, b) => Math.max(a, Math.min(b, v)), _D = Math.PI / 180;
const w360 = a => (a % 360 + 360) % 360, w180 = a => ((a + 180) % 360 + 360) % 360 - 180;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const ll = (lat, lon) => ({ x: (lon - LON0) * KX, z: -(lat - LAT0) * KZ });
const latOf = z => LAT0 - z / KZ, lonOf = x => LON0 + x / KX;
const up100 = f => Math.ceil(f / 100 - 1e-6) * 100;
const nm = (a, b) => Math.hypot(a.x - b.x, a.z - b.z) / NMK;
const trkT = (a, b) => w360(Math.atan2(b.x - a.x, a.z - b.z) / _D);      // rechtweisend
const trkM = (a, b) => w360(trkT(a, b) - VAR);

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
// höchster Rasterpunkt im Rechteck, für den test(x, z) stimmt
function maxIn(x0, x1, z0, z1, test) {
  const g = HG, i0 = Math.max(0, Math.ceil((x0 - g.x0) / g.d)), i1 = Math.min(g.nx - 1, Math.floor((x1 - g.x0) / g.d)), j0 = Math.max(0, Math.ceil((z0 - g.z0) / g.d)), j1 = Math.min(g.nz - 1, Math.floor((z1 - g.z0) / g.d));
  let b = -1, bx = 0, bz = 0;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const h = g.H[j * g.nx + i]; if (h <= b) continue; const x = g.x0 + i * g.d, z = g.z0 + j * g.d; if (test && !test(x, z)) continue; b = h; bx = x; bz = z; }
  return { ft: b / FTM, m: b, x: bx, z: bz };
}
// Abstand quer und entlang der Strecke a → b (km)
function rel(a, b, x, z) { const L = Math.hypot(b.x - a.x, b.z - a.z), ux = (b.x - a.x) / L, uz = (b.z - a.z) / L, dx = x - a.x, dz = z - a.z; return { s: dx * ux + dz * uz, q: Math.abs(dx * uz - dz * ux), L }; }
function corridorMax(a, b, halfNm, round) {   // round: auch ein Kreis um beide Enden (Route MORA)
  const w = halfNm * NMK, t = (x, z) => { const r = rel(a, b, x, z); if (r.s >= 0 && r.s <= r.L) return r.q <= w; return round && Math.min(Math.hypot(x - a.x, z - a.z), Math.hypot(x - b.x, z - b.z)) <= w; };
  return maxIn(Math.min(a.x, b.x) - w, Math.max(a.x, b.x) + w, Math.min(a.z, b.z) - w, Math.max(a.z, b.z) + w, t);
}
// Regel im ganzen Modell: 1,000 ft über dem höchsten Punkt bis 5,000 ft, darüber 2,000 ft; auf 100 ft aufgerundet
const margin = ft => ft > 5000 ? 2000 : 1000;
const minAlt = ft => up100(ft + margin(ft));

/* ---------- Funkfeuer, Punkte, Luftstrassen (alle Namen erfunden) ---------- */
const P = {
  ALB: { ...ll(47.35, 8.49), vor: 1, f: '113.35' }, LOM: { ...ll(45.55, 8.85), vor: 1, f: '115.80' }, RHO: { ...ll(46.21358, 7.53171), vor: 1, f: '112.45' }, RAE: { ...ll(46.82, 9.393), vor: 1, f: '116.10' },
};
{ const a = P.ALB, b = P.LOM, L = nm(a, b), at = d => ({ x: a.x + (b.x - a.x) * d / L, z: a.z + (b.z - a.z) * d / L }); P.ROTSE = at(14); P.ENGLO = at(24); P.GOTAR = at(44); P.VERZA = at(64); P.LUVIO = at(82); }
{ const g = P.GOTAR, on = (a, b, d) => { const L = nm(a, b); return { x: a.x + (b.x - a.x) * d / L, z: a.z + (b.z - a.z) * d / L }; }; P.ALETS = on(P.RHO, g, 24); P.SURSE = on(g, P.RAE, 18); }
for (const k in P) P[k].id = k;
P.ENGLO.cr = P.VERZA.cr = P.GOTAR.cr = 1;   // Pflichtmeldepunkte
const VORMAST = 40;                          // ft über Grund
for (const k in P) P[k].g = gFt(P[k].x, P[k].z);
// Mindesthöhe (ft) am Ort (x, z), ab der die Sichtlinie zum Funkfeuer frei ist: 4/3-Erdradius, Gelände dazwischen
const RE43 = 6371 * 4 / 3;
function losFt(v, x, z) {
  const L = Math.hypot(x - v.x, z - v.z), h0 = (v.g + VORMAST) * FTM / 1000; if (L < 1) return v.g; const n = Math.max(8, Math.ceil(L / 0.35)); let m = -9, at = 0;
  for (let i = 2; i < n; i++) { const s = L * i / n, h = hM(v.x + (x - v.x) * i / n, v.z + (z - v.z) * i / n) / 1000 - s * s / (2 * RE43), k = (h - h0) / s; if (k > m) { m = k; at = s; } }
  const e = (h0 + Math.max(m, 0) * L + L * L / (2 * RE43)) * 1000 / FTM; return Math.max(e, gFt(x, z));
}
const losBlock = (v, x, z) => { const L = Math.hypot(x - v.x, z - v.z), h0 = (v.g + VORMAST) * FTM / 1000, n = Math.ceil(L / 0.35); let m = -9, k0 = 2; for (let i = 2; i < n; i++) { const s = L * i / n, k = (hM(v.x + (x - v.x) * i / n, v.z + (z - v.z) * i / n) / 1000 - s * s / (2 * RE43) - h0) / s; if (k > m) { m = k; k0 = i; } } return { x: v.x + (x - v.x) * k0 / n, z: v.z + (z - v.z) * k0 / n }; };

/* ---------- Luftstrassen: Teilstücke mit MOCA, MEA und Route MORA ---------- */
// cop: Abstand (NM) vom ersten Funkfeuer, an dem auf das zweite umgeschaltet wird
const RT = {
  W12: { id: 'W12', fx: ['ALB', 'ROTSE', 'ENGLO', 'GOTAR', 'VERZA', 'LUVIO', 'LOM'], va: 'ALB', vb: 'LOM', cop: 50 },
  W47: { id: 'W47', fx: ['RHO', 'ALETS', 'GOTAR', 'SURSE', 'RAE'], va: 'RHO', vb: 'RAE', cop: 0 },
};
RT.W47.cop = nm(P.RHO, P.GOTAR);
const lin = (a, b, u) => ({ x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u });
for (const k in RT) {
  const r = RT[k]; r.d = [0]; for (let i = 1; i < r.fx.length; i++) r.d.push(r.d[i - 1] + nm(P[r.fx[i - 1]], P[r.fx[i]])); r.L = r.d[r.d.length - 1];
  r.at = d => { let i = 0; while (i < r.fx.length - 2 && d > r.d[i + 1]) i++; const a = P[r.fx[i]], b = P[r.fx[i + 1]]; return { ...lin(a, b, (d - r.d[i]) / (r.d[i + 1] - r.d[i])), i }; };
  r.vorAt = d => d <= r.cop ? r.va : r.vb;
  r.seg = r.fx.slice(1).map((n, i) => {
    const a = P[r.fx[i]], b = P[n], hi = corridorMax(a, b, 5), lo = corridorMax(a, b, 10, true), moca = minAlt(hi.ft), mora = minAlt(lo.ft); let rec = 0;
    for (let q = 0; q <= 40; q++) { const d = r.d[i] + (r.d[i + 1] - r.d[i]) * q / 40, p = r.at(d); rec = Math.max(rec, losFt(P[d <= r.cop + 1e-6 && !(i > 0 && r.d[i] >= r.cop - 1e-6) ? r.va : r.vb], p.x, p.z)); }
    return { r: k, i, a, b, L: r.d[i + 1] - r.d[i], trk: trkM(a, b), hi, lo, moca, mora, rec, mea: Math.max(moca, up100(rec)) };
  });
}
// Mindesthöhe beim Überflug eines Punktes (MCA): das nächste Teilstück liegt höher
for (const k in RT) RT[k].seg.forEach((s, i, S) => { s.mca = S[i + 1] && S[i + 1].mea > s.mea ? S[i + 1].mea : 0; });

/* ---------- Grid MORA: Felder von 1° × 1° ---------- */
const CELLS = [];
for (const la of [47, 46, 45]) for (const lo of [7, 8, 9]) { const a = ll(la + 1, lo), b = ll(la, lo + 1), hi = maxIn(a.x, b.x - 1e-6, a.z, b.z - 1e-6); CELLS.push({ la, lo, x0: a.x, x1: b.x, z0: a.z, z1: b.z, hi, alt: minAlt(hi.ft) }); }
const cellAt = (x, z) => CELLS.find(c => x >= c.x0 && x < c.x1 && z >= c.z0 && z < c.z1) || null;
const NAMES = [['Dufourspitze', 45.9369, 7.8668], ['Dom', 46.0940, 7.8589], ['Finsteraarhorn', 46.5372, 8.1262], ['Piz Bernina', 46.3822, 9.9081], ['Dammastock', 46.6433, 8.4211], ['Weisshorn', 46.1014, 7.7161]].map(([n, a, o]) => ({ n, ...ll(a, o) }));
const peakName = p => { const q = NAMES.find(n => Math.hypot(n.x - p.x, n.z - p.z) < 1.1); return q ? q.n : ''; };

/* ---------- MSA: 25 NM um ein Funkfeuer, zwei Sektoren, 1,000 ft über dem höchsten Punkt ---------- */
const brgM = (v, x, z) => w360(Math.atan2(x - v.x, v.z - z) / _D - VAR);
const inSec = (b, f, t) => f < t ? b >= f && b < t : b >= f || b < t;
const MSA = {};
for (const v of ['ALB', 'LOM']) MSA[v] = [[270, 90], [90, 270]].map(([f, t]) => { const c = P[v], w = 25 * NMK, hi = maxIn(c.x - w, c.x + w, c.z - w, c.z + w, (x, z) => Math.hypot(x - c.x, z - c.z) <= w && inSec(brgM(c, x, z), f, t)); return { v, f, t, hi, alt: up100(hi.ft + 1000) }; });

/* ---------- Höhenmesser: angezeigte und wahre Höhe (PANS-OPS: 30 ft je hPa, 4 % je 10 °C, Wind über Bergen nach Bernoulli) ---------- */
const STN = 1400;                                                 // Höhe der Station, die das QNH misst
const windErr = ws => 0.127 * ws * ws;                            // Tabelle: 20 kt 53 ft, 40 kt 201 ft, 60 kt 455 ft, 80 kt 812 ft
function trueFt(ind, o, mount) { return ind + (o.fl ? (o.qnh - 1013) * 30 : 0) + Math.max(0, ind - STN) * 0.004 * o.dT - (mount ? windErr(o.ws || 0) : 0); }
function needInd(M, o, mount) { const c = 0.004 * o.dT; return (M - (o.fl ? (o.qnh - 1013) * 30 : 0) + STN * c + (mount ? windErr(o.ws || 0) : 0)) / (1 + c); }
// tiefste Flugfläche der Halbkreisregel (magnetischer Weg 000–179: ungerade, 180–359: gerade), IFR bis FL410
function levelFor(ft, trk) { const odd = w360(trk) < 180; let f = Math.ceil(ft / 1000 - 1e-6); if ((f % 2 === 1) !== odd) f++; return f * 10; }

/* ---------- Flüge: Reihe über die Strecke (alle 0.25 NM) ---------- */
const DS = 0.25;
const DIRECT = { a: 'LOM', b: 'RHO' };
function mkPath(o) {   // Punkte { x, z, hdg, r, i (Teilstück), d (NM auf der Strecke) }
  const out = [], add = (x, z, hdg, r, i, d) => out.push({ x, z, hdg, r, i, d });
  if (o.mode === 'direct') { const a = P[DIRECT.a], b = P[DIRECT.b], L = nm(a, b), h = trkT(a, b); for (let d = 0; d <= L; d += DS) { const p = lin(a, b, d / L); add(p.x, p.z, h, '', -1, d); } return out; }
  const R = RT[o.mode === 'w47' ? 'W47' : 'W12'];
  for (let d = 0; d <= R.L; d += DS) { const p = R.at(d), s = R.seg[p.i]; add(p.x, p.z, trkT(s.a, s.b), R.id, p.i, d); }
  return out;
}
function racetrack(p) {   // eine Warteschleife rechts: 1.25 NM Radius, 4 NM Schenkel; beginnt und endet im Punkt
  const L = [], h = p.hdg * _D, f = { x: Math.sin(h), z: -Math.cos(h) }, r = { x: Math.cos(h), z: Math.sin(h) }, R = 1.25, leg = 4, put = (u, v, hd) => L.push({ ...p, x: p.x + (f.x * u + r.x * v) * NMK, z: p.z + (f.z * u + r.z * v) * NMK, hdg: w360(hd), hold: 1 }), arc = Math.PI * R;
  for (let s = DS; s <= arc; s += DS) { const a = s / R; put(Math.sin(a) * R, R - Math.cos(a) * R, p.hdg + a / _D); }
  for (let s = 0; s < leg; s += DS) put(-s, 2 * R, p.hdg + 180);
  for (let s = 0; s <= arc; s += DS) { const a = s / R; put(-leg - Math.sin(a) * R, R + Math.cos(a) * R, p.hdg + 180 + a / _D); }
  for (let s = DS; s <= leg; s += DS) put(-leg + s, 0, p.hdg);
  return L;
}
const START5 = 5000;
function fly(o) {   // o: { mode, alt, fl, qnh, dT, ws, grad, hold, at, use }
  let path = mkPath(o); const F = { X: [], Z: [], HDG: [], BANK: [], IND: [], TRUE: [], G: [], D: [], SEG: [], PH: [], hit: -1, r: path[0].r, mode: o.mode };
  const mount = (r, i, x, z) => r ? RT[r].seg[i].hi.ft > 5000 : (cellAt(x, z) || { hi: { ft: 0 } }).hi.ft > 5000;
  const push = (p, ind, ph) => { const g = gFt(p.x, p.z), t = trueFt(ind, o, mount(p.r, p.i, p.x, p.z)); F.X.push(p.x); F.Z.push(p.z); F.HDG.push(p.hdg); F.BANK.push(0); F.IND.push(ind); F.TRUE.push(t); F.G.push(g); F.D.push(p.d); F.SEG.push(p.i); F.PH.push(p.hold ? 'hold' : ph); if (t < g + 30 && F.hit < 0) F.hit = F.X.length - 1; };
  if (o.mode === 'climb') {
    let a = START5; const step = o.grad * DS; let k = 0;
    for (let i = 0; i < path.length; i++) {
      const p = path[i], top = o.alt; push(p, a, a < top ? 'climb' : 'level');
      const nx = path[i + 1]; if (o.hold && nx && nx.i > p.i && RT.W12.seg[nx.i].mea > a + step) { while (a < RT.W12.seg[nx.i].mea && k++ < 12) for (const q of racetrack(p)) { a = Math.min(top, a + step); push(q, a, 'hold'); } }
      a = Math.min(top, a + step);
    }
  } else if (o.mode === 'dep') {
    let a = 35000, down = false;   // 6,000 ft/min bei rund 7 NM/min
    for (const p of path) {
      if (p.d >= o.at) down = true; push(p, a, !down ? 'cruise' : a > depTarget(p, o.use) + 1 ? 'desc' : 'low');
      if (down) a = Math.max(a - 860 * DS * (a - depTarget(p, o.use) > 1500 || a > 20000 ? 1 : 0.6), Math.min(a, depTarget(p, o.use)));
    }
  } else for (const p of path) push(p, o.alt, 'cruise');
  for (let i = 0; i < F.X.length; i++) { let t = 0; for (let q = -4; q < 4; q++) { const a = F.HDG[_cl(i + q, 0, F.X.length - 1)], b = F.HDG[_cl(i + q + 1, 0, F.X.length - 1)]; t += w180(b - a); } F.BANK[i] = _cl(t / 8 / DS * 0.55, -25, 25); }
  if (F.hit >= 0) for (const k of ['X', 'Z', 'HDG', 'BANK', 'IND', 'TRUE', 'G', 'D', 'SEG', 'PH']) F[k].length = F.hit + 1;
  F.n = F.X.length; return F;
}
// Ziel nach Druckverlust: 10,000 ft oder die Mindesthöhe hier und auf den nächsten 6 NM, was höher ist
function depTarget(p, use) {
  let m = 10000; const R = RT.W12; for (let q = 0; q <= 6; q += 3) { const d = Math.min(R.L, p.d + q), e = R.at(d); if (use === 'grid') { const c = cellAt(e.x, e.z); if (c) m = Math.max(m, c.alt); } else m = Math.max(m, R.seg[e.i].mora); } return m;
}
// Mindesthöhen am Ort: MOCA, MEA, Route MORA nur auf der Luftstrasse
function minsAt(r, i, x, z) { const c = cellAt(x, z), s = r ? RT[r].seg[i] : null; return { moca: s ? s.moca : 0, mea: s ? s.mea : 0, mora: s ? s.mora : 0, grid: c ? c.alt : 0 }; }

/* ---------- Prüfung einer Strecke: welche Fläche reicht? ---------- */
function planRows(o) {   // o: { route: W12 | W47 | direct, by: mea | mora | grid, qnh, dT, ws, fl }
  if (o.route === 'direct') {
    const a = P[DIRECT.a], b = P[DIRECT.b], seen = []; for (let u = 0; u <= 1; u += 0.005) { const p = lin(a, b, u), c = cellAt(p.x, p.z); if (c && !seen.includes(c)) seen.push(c); }
    return seen.map(c => { const mt = c.hi.ft > 5000; return { n: `Grid ${c.la}°N ${String(c.lo).padStart(3, '0')}°E`, min: c.alt, mt, ind: needInd(c.alt, o, mt), cell: c }; });
  }
  return RT[o.route].seg.map(s => { const mt = s.hi.ft > 5000, m = o.by === 'grid' ? Math.max(...[0.02, 0.5, 0.98].map(u => { const p = lin(s.a, s.b, u); return cellAt(p.x, p.z).alt; })) : s[o.by]; return { n: s.a.id + ' – ' + s.b.id, min: m, mt, ind: needInd(m, o, mt), seg: s }; });
}
function plan(o) { const rows = planRows(o), trk = o.route === 'direct' ? trkM(P[DIRECT.a], P[DIRECT.b]) : RT[o.route].seg[0].trk, need = Math.max(...rows.map(r => r.ind)); return { rows, trk, need, fl: levelFor(need, trk) }; }

/* ---------- Fragen ---------- */
// [Thema, Frage, [richtig, falsch, falsch, falsch], Begründung]
const QBANK = [
  ['def', 'Which altitude guarantees both obstacle clearance and reception of the navigation aids on an airway segment?', ['MEA', 'MOCA', 'Grid MORA', 'MSA'], 'The MEA covers reception of the navigation facilities, ATS communications, airspace structure and obstacle clearance.'],
  ['def', 'What does the MOCA guarantee on its segment?', ['Obstacle clearance', 'Reception of all beacons', 'Radar contact', 'Separation from other IFR traffic'], 'MOCA = minimum obstacle clearance altitude. Reception is only part of the MEA.'],
  ['def', 'How can MEA and MOCA of one segment be related?', ['MEA is equal to or higher than MOCA', 'MEA is always 1,000 ft higher', 'MEA is lower than MOCA', 'They are never equal'], 'The MEA includes obstacle clearance and adds reception and airspace. It can be equal, never lower.'],
  ['def', 'How wide is the area behind a Route MORA?', ['10 NM either side of the route', '5 NM either side', '25 NM either side', '1 NM either side'], 'Route MORA: 10 NM either side of the centreline and a 10 NM radius beyond the ends.'],
  ['def', 'Which area does one Grid MORA value normally cover?', ['One field between lines of latitude and longitude', 'A circle of 25 NM', 'The airway only', 'A whole FIR'], 'One value per field of the graticule, usually 1° by 1°.'],
  ['def', 'An MSA gives at least which clearance, and within which distance?', ['1,000 ft within 25 NM', '2,000 ft within 10 NM', '500 ft within 25 NM', '1,000 ft within 10 NM'], 'At least 300 m (1,000 ft) above all objects in a sector of 46 km (25 NM) radius.'],
  ['def', 'What is the MCA at a fix?', ['The lowest altitude at which you may cross the fix towards the higher segment', 'The highest altitude at the fix', 'The altitude for the holding only', 'The altitude for radio contact with approach'], 'Minimum crossing altitude: it is set where the next segment needs more height.'],
  ['def', 'What does MRA stand for on a route chart?', ['Minimum reception altitude', 'Minimum route altitude', 'Maximum radar altitude', 'Minimum radar altitude'], 'The lowest altitude at which the intersection can be determined with the signals of the beacons.'],
  ['def', 'What does MAA stand for?', ['Maximum authorised altitude', 'Minimum area altitude', 'Minimum approach altitude', 'Maximum approach altitude'], 'The highest usable altitude or flight level of the segment.'],
  ['def', 'The ICAO area minimum altitude (AMA) is meant for flight in…', ['instrument meteorological conditions', 'visual meteorological conditions only', 'the traffic circuit', 'the upper airspace only'], 'AMA: the minimum altitude to be used in IMC that gives the minimum obstacle clearance within the area.'],
  ['rule', 'IFR en route over high terrain, no altitude published by the State. Which clearance do you need?', ['2,000 ft above the highest obstacle within 8 km', '1,000 ft above the highest obstacle within 8 km', '2,000 ft above the ground below you', '500 ft above the highest obstacle within 5 NM'], 'SERA.5015: 600 m (2,000 ft) over high terrain or in mountainous areas, elsewhere 300 m (1,000 ft), within 8 km of the estimated position.'],
  ['rule', 'IFR en route over flat land, no published altitude. Which clearance do you need?', ['1,000 ft above the highest obstacle within 8 km', '2,000 ft above the highest obstacle within 8 km', '500 ft above the ground', '1,000 ft above the ground below you'], 'SERA.5015: 300 m (1,000 ft) above the highest obstacle within 8 km of the estimated position.'],
  ['rule', 'ATC clears you «direct» and you leave the airway. Which value on the route chart protects you now?', ['Grid MORA', 'MEA of the airway', 'MOCA of the airway', 'MAA'], 'MEA and MOCA are valid only on the airway. Off the route use the Grid MORA (or a vectoring altitude under radar).'],
  ['rule', 'You fly at the MOCA, below the MEA. What may you lose?', ['The signal of the navigation aids', 'Obstacle clearance', 'The transponder code', 'The QNH'], 'Down to the MOCA the obstacles are cleared, but reception is only assured from the MEA up.'],
  ['rule', 'Where do you change from one VOR to the next if the chart shows no change-over point?', ['At the midpoint between the two', 'Directly over the first VOR', 'Over the second VOR', 'At any compulsory reporting point'], 'Without a COP symbol the change is at the midpoint, or where the route turns.'],
  ['rule', 'Your climb is too weak to reach the MCA before the fix. What do you do?', ['Climb in a holding or ask for a longer way before the fix', 'Cross the fix lower and keep climbing', 'Cross the fix with a higher rate of descent', 'Set 1013 hPa'], 'The MCA has to be reached at the fix. Until then stay over the lower segment.'],
  ['rule', 'Pressure loss at FL350 over the Alps. To which altitude do you descend first?', ['10,000 ft or the minimum altitude, whichever is higher', '10,000 ft in every case', 'The transition altitude', 'FL250'], 'Oxygen asks for 10,000 ft, the terrain may ask for more: the higher one wins until lower terrain is reached.'],
  ['alt', 'You fly FL130, QNH is 990 hPa. Compared with the altitude above mean sea level you are…', ['about 700 ft lower than 13,000 ft', 'about 700 ft higher than 13,000 ft', 'exactly at 13,000 ft', 'about 2,300 ft lower than 13,000 ft'], '23 hPa × 30 ft = 690 ft. Low pressure: the true height is lower.'],
  ['alt', 'The air is 20 °C colder than ISA. Your height above the station is 10,000 ft on the altimeter. The error is about…', ['800 ft, you are lower', '800 ft, you are higher', '200 ft, you are lower', '2,000 ft, you are higher'], '4 % for each 10 °C: 8 % of 10,000 ft = 800 ft. Cold air: lower than indicated.'],
  ['alt', 'Which combination is the most dangerous near a minimum altitude?', ['Low pressure and cold air', 'High pressure and warm air', 'Low pressure and warm air', 'High pressure and cold air'], 'Both make the true height lower than the flight level says.'],
  ['alt', 'Strong wind blows across a mountain ridge. What can happen above the crest?', ['Local pressure falls and the altimeter reads too high', 'Local pressure rises and the altimeter reads too low', 'Nothing, the static port compensates', 'Only the airspeed indicator is wrong'], 'Bernoulli: the faster air has lower pressure. The altimeter shows more than you have.'],
  ['alt', 'What is the lowest usable flight level?', ['The lowest FL whose true height is still above the minimum altitude with today’s pressure', 'Always the transition level', 'The FL equal to the MEA in ISA', 'FL100'], 'It depends on the QNH (and temperature) of the day.'],
  ['chart', 'A chart shows «161» with a small last digit in the middle of a 1° field. It means…', ['16,100 ft', '1,610 ft', 'FL161', '161 m'], 'Grid MORA values are printed in thousands (large) and hundreds (small) of feet.'],
  ['chart', 'A filled triangle at a fix on the route chart means…', ['compulsory reporting point', 'reporting point on request', 'VOR station', 'obstacle'], 'Filled = compulsory, open = on request.'],
  ['chart', 'In which reference are the tracks printed along a VOR airway?', ['Magnetic', 'True', 'Grid', 'Compass'], 'VOR radials are magnetic, so the tracks of these airways are magnetic too.'],
  ['chart', 'A Grid MORA value is followed by «±». What does it tell you?', ['The accuracy is doubtful', 'The value changes with the QNH', 'It is valid by day only', 'Add 1,000 ft in winter'], 'The survey data of that field are thought to be incomplete or uncertain.'],
  ['chart', 'Route chart value «14000a» in the Jeppesen style. What is it?', ['A Route MORA', 'An MEA', 'A Grid MORA', 'An MSA'], 'The small «a» marks the Route MORA.'],
];
const QT0 = ['def', 'rule', 'alt', 'chart', 'calc'];
function shuffle(R, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const F0 = n => Math.round(n).toLocaleString('en-US');
function calcQ(R) {   // gerechnete Fragen
  const k = Math.floor(R() * 4), pick = a => a[Math.floor(R() * a.length)], mk = (q, ok, alt, why) => { const a = [ok]; for (const x of alt) if (!a.includes(x) && a.length < 4) a.push(x); for (let i = 1; a.length < 4; i++) if (!a.includes(ok + i * 300)) a.push(ok + i * 300); return { q, a: a.map(x => F0(x) + ' ft'), why }; };
  if (k === 0) { const h = 1500 + Math.floor(R() * 120) * 100 + pick([20, 40, 60, 80]), m = minAlt(h); return mk(`Highest terrain in the area: ${F0(h)} ft. Which MORA is printed (1,000 ft up to 5,000 ft, 2,000 ft above, rounded up)?`, m, [m + (h > 5000 ? -1000 : 1000), up100(h), m - 100], `${F0(h)} + ${F0(margin(h))} = ${F0(h + margin(h))}, rounded up to ${F0(m)} ft.`); }
  if (k === 1) { const q = 978 + Math.floor(R() * 32), f = pick([110, 130, 150, 170]), e = (1013 - q) * 30, t = f * 100 - e; return mk(`FL${f}, QNH ${q} hPa. What is your altitude (30 ft per hPa, no temperature error)?`, t, [f * 100 + e, f * 100, t - 500], `1013 − ${q} = ${1013 - q} hPa × 30 ft = ${F0(e)} ft lower.`); }
  if (k === 2) { const d = pick([10, 15, 20, 25]), H = pick([5000, 8000, 10000, 12000]), e = H * 0.004 * d; return mk(`ISA −${d} °C, altimeter reading ${F0(H)} ft above the station that gives the QNH. How large is the temperature error?`, e, [e * 2, e / 2, e + 250], `4 % per 10 °C: ${(d * 0.4).toFixed(0)} % of ${F0(H)} ft = ${F0(e)} ft, and you are lower.`); }
  const g = pick([200, 250, 300, 400]), d = pick([8, 10, 12, 15, 20]), a0 = pick([5000, 6000, 7000]); return mk(`You leave ${F0(a0)} ft and climb ${g} ft per NM. Which altitude do you have at a fix ${d} NM ahead?`, a0 + g * d, [a0 + g * d / 2, g * d, a0 + g * d + 1000], `${g} × ${d} = ${F0(g * d)} ft, plus ${F0(a0)} ft. Compare it with the MCA of the fix.`);
}
function makeQuestion(R, type, last) {
  if (type === 'calc' || (!type && R() < 0.25)) { let c = calcQ(R); if (c.q === last) c = calcQ(R); const ok = c.a[0], a = shuffle(R, c.a.slice()); return { type: 'calc', q: c.q, a, c: a.indexOf(ok), why: c.why }; }
  const pool = QBANK.filter(q => (!type || q[0] === type) && q[1] !== last), q = pool[Math.floor(R() * pool.length)], a = shuffle(R, q[2].slice()); return { type: q[0], q: q[1], a, c: a.indexOf(q[2][0]), why: q[3] };
}
if (typeof module !== 'undefined' && module.exports) module.exports = { P, RT, CELLS, MSA, nm, trkM, trkT, corridorMax, minAlt, margin, up100, losFt, maxIn, gFt, hM, ll, fly, plan, planRows, trueFt, needInd, windErr, levelFor, cellAt, minsAt, peakName, QBANK, makeQuestion, rng, depTarget, w180, HG };
