// Rechenkern: Gelände (bardufoss-data.js), Höhenmesser in kalter Luft, das erfundene Verfahren «RNP RWY 28» über dem echten Gelände von
// Bardufoss, Korrekturen, Flug als Zeitreihe. Ohne Browser prüfbar: node cold-temperature/src/pruefen.js
// Lage in km: x nach Osten, z nach Süden (Gitter UTM 33N), Ursprung = Schwelle 28. Höhen in ft über Meer, Gelände in km.
const FTK = 0.0003048, NM = 1.852, KTM = 0.514444;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const _cl = (v, a, b) => Math.max(a, Math.min(b, v)), _D = Math.PI / 180;
const w180 = a => ((a + 180) % 360 + 360) % 360 - 180;
const sstep = (a, b, v) => { const u = _cl((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

/* ---------- Gelände ---------- */
const GEO = (typeof window !== 'undefined' ? window : globalThis).BARDUFOSS;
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
const kmAt = (x, z) => inside(x, z) ? bil(HI, x, z) : bil(HO, x, z);      // Höhe in km, nicht überhöht
const gFt = (x, z) => kmAt(x, z) / FTK;

/* ---------- Luft: was der Höhenmesser in kalter Luft zeigt ---------- */
// Formel aus ICAO Doc 8168 (PANS-OPS): Zuschlag für eine gewünschte Höhe H über der Station (ft), Stationshöhe el (ft), t = Temperatur am Platz (°C).
// Die Tabelle von ICAO, EASA und FAA ist diese Formel für einen Platz auf Meereshöhe, aufgerundet auf 10 ft.
const L0 = 0.00198, isaT = ft => 15 - L0 * ft;
const coldAdd = (H, el, t) => { const t0 = t + L0 * el; return H * (15 - t0) / (273 + t0 - 0.5 * L0 * (H + el)); };
const up10 = v => Math.ceil(v / 10 - 1e-6) * 10, up100 = v => Math.ceil(v / 100 - 1e-6) * 100, near10 = v => Math.round(v / 10) * 10;
const tabAdd = (H, t) => t >= 15 ? 0 : up10(coldAdd(H, 0, t));
const TT = [0, -10, -20, -30, -40, -50], TH_ = [200, 300, 400, 500, 1000, 1500, 2000, 3000, 4000, 5000];
const ruleAdd = (H, el, t) => H * 0.004 * (isaT(el) - t);                  // Faustregel: 4 % je 10 °C unter ISA
// angezeigte Höhe über dem Platz -> wahre Höhe. inv = Bodeninversion: 15 °C wärmer in 1,500 ft, darüber gleich weiter
const INV = 15, INVH = 1500;
const tReal = (H, el, t, inv) => t - L0 * H + (inv ? (INV + L0 * INVH) * _cl(H / INVH, 0, 1) : 0);
function indH(H, el, t, inv) { if (!inv) return H + coldAdd(H, el, t); let I = 0; const n = 60, d = H / n; for (let i = 0; i < n; i++) { const h = (i + 0.5) * d; I += d * (273.15 + isaT(el + I)) / (273.15 + tReal(h, el, t, true)); } return I; }
function trueH(I, el, t, inv) { if (I <= 0) return I; let H = I; for (let k = 0; k < 7; k++) H = H * I / Math.max(1, indH(H, el, t, inv)); return H; }

/* ---------- Das Verfahren ---------- */
const PR = { el: 250, rdh: 50, gp: 3, ax: 106.1, fin: 102, rwy: 2.85,       // Platz und Schwelle 250 ft; Piste und Endanflug hinaus (Gitter)
  iaf: 15, ifx: 12, iafAlt: 4000, faf: 9, fafAlt: 2500, sdf: 4.5, sdfAlt: 1600, mapt: 0.6, mda: 1070, maAlt: 4500, msa: 6600, da: 500, minT: -25 };
// Mindesthöhen, die man korrigiert: Schlüssel, Name, Höhe (ft), gilt von … bis … NM vor der Schwelle, Hindernisfreiheit
const FX = [
  { k: 'ini', n: 'FROST to KULDE', s: 'initial', ft: PR.iafAlt, a: PR.iaf, b: PR.ifx, moc: 984 }, { k: 'faf', n: 'KULDE to NORDA', s: 'intermediate, FAF', ft: PR.fafAlt, a: PR.ifx, b: PR.faf, moc: 492 },
  { k: 'sdf', n: 'NORDA to TINDE', s: 'step-down fix', ft: PR.sdfAlt, a: PR.faf, b: PR.sdf, moc: 246 }, { k: 'mda', n: 'MDA', s: 'after TINDE', ft: PR.mda, a: PR.sdf, b: PR.mapt, moc: 246 }, { k: 'ma', n: 'Missed approach', s: 'climb to', ft: PR.maAlt, a: -9, b: -12, moc: 984 }];
const FXK = Object.fromEntries(FX.map(f => [f.k, f]));
const addFor = (ft, t) => t >= 15 ? 0 : Math.max(0, up10(coldAdd(ft - PR.el, PR.el, t)));       // Zuschlag, auf 10 ft aufgerundet
const trueFt = (ind, t, inv) => PR.el + trueH(ind - PR.el, PR.el, t, inv), indFt = (ft, t, inv) => ft <= PR.el ? ft : PR.el + indH(ft - PR.el, PR.el, t, inv);
const dir = b => ({ x: Math.sin(b * _D), z: -Math.cos(b * _D) }), F = dir(PR.fin), FS = dir(PR.fin + 90), R0 = dir(PR.ax), RS = dir(PR.ax + 90);
const along = (s, l) => { const L = (l || 0) * NM; if (s >= 0) return { x: F.x * s * NM + FS.x * L, z: F.z * s * NM + FS.z * L }; return { x: R0.x * s * NM + RS.x * L, z: R0.z * s * NM + RS.z * L }; };
const FPNM = Math.tan(PR.gp * _D) * NM / FTK, gpAlt = s => PR.el + PR.rdh + s * FPNM, gpDist = ft => (ft - PR.el - PR.rdh) / FPNM;
const HALF = 0.95;                                                         // halbe Breite des Schutzraums (NM), vereinfacht
// höchster Boden im Schutzraum je 0.05 NM, dazu Boden genau unter der Bahn
const PRF = { d: 0.05, s0: -12, top: [], x: [], z: [], mid: [] };
for (let i = 0; i <= 560; i++) { const s = PRF.s0 + i * PRF.d; let m = -1, q = null; for (let l = -HALF; l <= HALF + 1e-6; l += 0.05) { if (s < 0.9 && Math.abs(l) > 0.16 + 0.27 * Math.abs(s) + 0.05) continue; const p = along(s, l), f = gFt(p.x, p.z); if (f > m) { m = f; q = p; } } PRF.top.push(m); PRF.x.push(q.x); PRF.z.push(q.z); const c = along(s); PRF.mid.push(gFt(c.x, c.z)); }
const pIdx = s => _cl(Math.round((s - PRF.s0) / PRF.d), 0, PRF.top.length - 1), topAt = s => PRF.top[pIdx(s)], midAt = s => PRF.mid[pIdx(s)];
function peakIn(a, b) { let k = pIdx(a); for (let i = pIdx(a); i <= pIdx(b); i++) if (PRF.top[i] > PRF.top[k]) k = i; return { ft: PRF.top[k], x: PRF.x[k], z: PRF.z[k], s: PRF.s0 + k * PRF.d }; }
const HILL = peakIn(PR.sdf, PR.faf), RIDGE = peakIn(PR.faf, PR.ifx), KNOLL = peakIn(PR.mapt, PR.sdf);
const vpa = t => Math.atan((trueH(6 * FPNM, PR.el, t) / 6) * FTK / NM) / _D;       // wahrer Winkel eines 3°-Pfads nach Höhenmesser

/* ---------- Flug: Reihe über den Weg (0.02 NM), Zeit dazu ---------- */
// o: { app: 'lnav' | 'vnav' | 'ils', t: °C, inv, corr, adds: { faf: ft … } (eigene Zuschläge), comp (Temperaturausgleich des FMS), end: 'land' | 'ga' }
const DS = 0.02, S0 = 14.4;
function fly(o) {
  const A = f => o.adds ? (o.adds[f.k] || 0) : o.corr ? addFor(f.ft, o.t) : 0, L = {}; for (const f of FX) L[f.k] = f.ft + A(f);
  const vn = o.app === 'vnav', path = vn || o.app === 'ils', dec = o.app === 'lnav' ? L.mda : PR.da + (o.adds ? (o.adds.mda || 0) : o.corr ? addFor(PR.da, o.t) : 0);
  if (vn && !o.comp && o.t >= PR.minT && !o.adds) L.faf = PR.fafAlt;                // Baro-VNAV in den Grenzen der Karte: FAF nicht korrigieren (EASA)
  const R = { T: [], S: [], X: [], Z: [], FT: [], IND: [], G: [], PH: [], GS: [], IAS: [], VS: [], TRK: [], mark: {}, L, dec, o }, ga = o.end === 'ga';
  let ind = L.ini, on = false, t = 0, vis = false, up = false;
  for (let s = S0; s >= (ga ? -11.5 : -1.7) - 1e-9; s -= DS) {
    let ft, ph; const gs = up ? 170 : s > 9 ? 190 : s > 5.5 ? 165 : s > 0 ? 140 : _cl(140 * Math.sqrt(Math.max(0.002, 1 + s / 1.55)), 6, 140);
    if (up) { ind = Math.min(L.ma, ind + 620 * DS * sstep(0, 0.12, R.S[R.mark.ga] - s)); ft = trueFt(ind, o.t, o.inv); ph = 'ga'; }
    else if (s > PR.faf || (path && !on)) {
      const lim = s > PR.ifx ? L.ini : L.faf; ind = Math.max(lim, ind - 640 * DS); ft = trueFt(ind, o.t, o.inv); ph = s > PR.ifx ? 'ini' : s > PR.faf ? 'int' : 'fin';
      if (path && s < PR.faf + 0.6) { const g = gpAlt(s); if (vn && !o.comp ? ind >= g : ft >= g) on = true; }
    }
    if (on && !up) { ph = 'fin'; const g = gpAlt(s); if (vn && !o.comp) { ind = g; ft = trueFt(g, o.t, o.inv); } else { ft = g; ind = indFt(g, o.t, o.inv); } if (ga && ind <= dec) up = true; }
    else if (!up && s <= PR.faf && !path) {
      const lim = s > PR.sdf ? L.sdf : L.mda; ph = 'fin'; if (!vis) { ind = Math.max(lim, ind - 640 * DS); ft = trueFt(ind, o.t, o.inv); if (!ga && s < PR.sdf && ft >= gpAlt(s)) vis = true; } if (vis) { ft = gpAlt(s); ind = indFt(ft, o.t, o.inv); }
      if (ga && s <= PR.mapt) up = true;
    }
    if (!up && s < 0.14) { const g0 = PR.el + 58 * Math.pow(_cl((s + 0.17) / 0.31, 0, 1), 1.7), b = sstep(0.14, 0.02, s); ft = ft * (1 - b) + g0 * b; if (s <= -0.17) { ft = PR.el; ph = 'td'; } ind = indFt(ft, o.t, o.inv); }
    // Endanflug liegt 4° neben der Pistenachse: kurz vor der Schwelle einschwenken
    const p = along(s), q = { x: R0.x * s * NM, z: R0.z * s * NM }, u = ga ? 0 : sstep(1.6, 0.3, s), m = ga && s < 0 ? { x: F.x * s * NM, z: F.z * s * NM } : { x: p.x + (q.x - p.x) * u, z: p.z + (q.z - p.z) * u }, n = R.T.length;
    if (up && R.mark.ga === undefined) R.mark.ga = n; if (R.mark[ph] === undefined) R.mark[ph] = n;
    R.T.push(t); R.S.push(s); R.X.push(m.x); R.Z.push(m.z); R.FT.push(ft); R.IND.push(ind); R.G.push(gFt(m.x, m.z)); R.PH.push(ph); R.GS.push(gs); R.IAS.push(Math.min(gs, ph === 'td' ? gs : 999)); t += DS / gs * 3600;
  }
  const n = R.T.length; for (let i = 0; i < n; i++) { const a = Math.max(0, i - 6), b = Math.min(n - 1, i + 6); R.VS.push((R.FT[b] - R.FT[a]) / (R.T[b] - R.T[a]) * 60); R.TRK.push((Math.atan2(R.X[b] - R.X[a], -(R.Z[b] - R.Z[a])) / _D + 360) % 360); }
  // Smooth: Knicke im Höhenverlauf runden
  for (const Q of [R.FT, R.IND]) { const C = Q.slice(); for (let i = 5; i < n - 5; i++) if (R.S[i] > 0.4 || ga) { let m = 0; for (let j = -5; j <= 5; j++) m += C[i + j]; Q[i] = m / 11; } }
  return R;
}
// kleinster Abstand zum höchsten Boden im Schutzraum zwischen a und b NM (nur im eigentlichen Anflug)
function minClear(R, a, b) { let m = { c: 1e9 }; for (let i = 0; i < R.S.length; i++) { const s = R.S[i]; if (s < a || s > b) continue; const c = R.FT[i] - topAt(s); if (c < m.c) m = { c, s, i }; } return m; }
// Bewertung eigener Zuschläge: zu tief, richtig (bis 100 ft zu viel), zu hoch
function judge(k, add, t) { const f = FXK[k], x = coldAdd(f.ft - PR.el, PR.el, t); return add < x - 5 ? 'low' : add > x + 105 ? 'high' : 'ok'; }
if (typeof module !== 'undefined') module.exports = { PR, FX, FXK, HILL, RIDGE, KNOLL, coldAdd, tabAdd, TT, TH_, ruleAdd, isaT, indH, trueH, trueFt, indFt, addFor, up10, up100, near10, fly, minClear, judge, vpa, gpAlt, gpDist, topAt, midAt, along, gFt, rng, FPNM, HALF, _cl };
