// Rechenkern: Normatmosphäre (ISA) bis 32 km, wirkliche Säule mit Abweichung, Druckhöhe, Dichtehöhe mit Feuchte, Leistung der
// Cessna 172S aus den Tabellen des Handbuchs (Start 2,550 lb kurze Piste, bestes Steigen), Start und Steigflug in Samedan auf
// echtem Gelände (samedan-data.js), Übungsfragen. Ohne Browser prüfbar: node isa/src/pruefen.js
// Lage in km: x nach Osten, z nach Süden, Ursprung LV95 2 784 000 / 1 154 000. Höhen in ft über Meer, Gelände in km.
const FTK = 0.0003048, KTM = 0.514444, G0 = 9.80665, RL = 287.053;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const _cl = (v, a, b) => Math.max(a, Math.min(b, v)), _D = Math.PI / 180;
const w180 = a => ((a + 180) % 360 + 360) % 360 - 180, w360 = a => (a % 360 + 360) % 360;
const lerp2 = (a, b, u) => a + (b - a) * u;
const sstep = (a, b, v) => { const u = _cl((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
/* ---------- Gelände ---------- */
const GEO = (typeof window !== 'undefined' ? window : globalThis).SAMEDAN;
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
// Piste Samedan (aus dem Luftbild): Südwestende (Schwelle 03) und Nordostende (Schwelle 21), 1,840 m, fällt nach Nordosten 0.4 %
const RW = { sw: { x: 3.145, z: -1.758, y: 1.7107 }, ne: { x: 3.989, z: -3.408, y: 1.7033 }, ft: 5600 };
(function flach() {
  const a = RW.sw, b = RW.ne, dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz);
  for (let j = 0; j < HI.n; j++) for (let i = 0; i < HI.n; i++) {
    const x = HI.x0 + i * HI.d, z = HI.z0 + j * HI.d, t = ((x - a.x) * dx + (z - a.z) * dz) / L, q = Math.abs((x - a.x) * dz - (z - a.z) * dx) / L;
    if (t < -0.25 || t > L + 0.25 || q > 0.24) continue;
    const k = (1 - sstep(0.1, 0.22, q)) * sstep(-0.24, -0.05, t) * (1 - sstep(L + 0.05, L + 0.24, t)), c = j * HI.n + i; HI.H[c] += (a.y + (b.y - a.y) * _cl(t / L, 0, 1) - HI.H[c]) * k;
  }
  for (let j = 0; j < HI.n; j++) for (let i = 0; i < HI.n; i++) { const e = Math.min(i, j, HI.n - 1 - i, HI.n - 1 - j); if (e > 12) continue; const c = j * HI.n + i; HI.H[c] += (bil(HO, HI.x0 + i * HI.d, HI.z0 + j * HI.d) - HI.H[c]) * (1 - e / 12); }
})();
const hAt = (x, z) => Math.abs(x) < 16 && Math.abs(z) < 16 ? bil(HI, x, z) : bil(HO, x, z);
const gFt = (x, z) => hAt(x, z) / FTK;
const RWL = Math.hypot(RW.ne.x - RW.sw.x, RW.ne.z - RW.sw.z);

/* ---------- Normatmosphäre: T in °C, p in hPa, r in kg/m³; Höhe in ft (geopotentiell) ---------- */
const P0 = 1013.25, R0 = 1.225, TROP = 36089, STR2 = 65617, KELV = 273.15;
// Schichten einer Säule: Boden t0, Abnahme bis zur Tropopause (km), dort gleich bis 20 km, dann +1 °C/km
function column(o) {
  o = o || {}; const t0 = o.t0 === undefined ? 15 : o.t0, tk = o.trop || 11, tT = o.tT === undefined ? t0 - 6.5 * tk : o.tT, p0 = o.p0 || P0, L = (t0 - tT) / tk / 1000, T0 = t0 + KELV, TT = tT + KELV;
  const pT = p0 * Math.pow(TT / T0, G0 / RL / L), hk = Math.max(20, tk + 3), pS = pT * Math.exp(-G0 * (hk - tk) * 1000 / RL / TT);
  const at = ft => {
    const m = ft * 0.3048; let T, p;
    if (m <= tk * 1000) { T = T0 - L * m; p = p0 * Math.pow(T / T0, G0 / RL / L); } else if (m <= hk * 1000) { T = TT; p = pT * Math.exp(-G0 * (m - tk * 1000) / RL / TT); } else { T = TT + (m / 1000 - hk); p = pS * Math.pow(T / TT, -G0 / RL / 0.001); }
    return { t: T - KELV, p, r: p * 100 / RL / T };
  };
  return { at, t0, tT, trop: tk / FTK, p0, hOf: p => { let a = -3000, b = 110000; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; at(m).p > p ? a = m : b = m; } return (a + b) / 2; } };
}
const ISA = column();
const isaT = ft => ISA.at(ft).t;
const paOf = (elev, qnh) => elev + ISA.hOf(qnh);                                       // Druckhöhe aus der Höhe und dem QNH (rund 27 ft je hPa, bei 1013 hPa)
const eSat = t => 6.112 * Math.exp(17.62 * t / (243.12 + t));                          // hPa, Magnus
const rhoOf = (pa, t, rh) => { const p = ISA.at(pa).p, e = (rh || 0) / 100 * eSat(t); return (p - 0.378 * e) * 100 / RL / (t + KELV); };
const tVirt = (pa, t, rh) => { const p = ISA.at(pa).p, e = (rh || 0) / 100 * eSat(t); return (t + KELV) / (1 - 0.378 * e / p) - KELV; };
const daRule = (pa, t) => pa + 120 * (t - (15 - 2 * pa / 1000));                        // Faustregel
const daOf = (pa, t, rh) => { const r = rhoOf(pa, t, rh); let a = -15000, b = 60000; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; ISA.at(m).r > r ? a = m : b = m; } return (a + b) / 2; };
const ftPerHpa = ft => { const a = ISA.at(ft); return RL * (a.t + KELV) / G0 / a.p / 0.3048; };
const sigma = (pa, t, rh) => rhoOf(pa, t, rh) / R0;
const tasOf = (ias, pa, t, rh) => ias / Math.sqrt(sigma(pa, t, rh));

/* ---------- Cessna 172S: Tabellen aus dem Handbuch (Information Manual 172S Nav III, Bilder 5-5 und 5-6), 2,550 lb ---------- */
const TO_T = [0, 10, 20, 30, 40], TO_R = [[860, 925, 995, 1070, 1150], [940, 1010, 1090, 1170, 1260], [1025, 1110, 1195, 1285, 1380], [1125, 1215, 1310, 1410, 1515], [1235, 1335, 1440, 1550, 1660], [1355, 1465, 1585, 1705, 1825], [1495, 1615, 1745, 1875, 2010], [1645, 1785, 1920, 2065, 2215], [1820, 1970, 2120, 2280, 2450]];
const TO_50 = [[1465, 1575, 1690, 1810, 1945], [1600, 1720, 1850, 1990, 2135], [1755, 1890, 2035, 2190, 2355], [1925, 2080, 2240, 2420, 2605], [2120, 2295, 2480, 2685, 2880], [2345, 2545, 2755, 2975, 3205], [2605, 2830, 3075, 3320, 3585], [2910, 3170, 3440, 3730, 4045], [3265, 3575, 3880, 4225, 4615]];
const RC_T = [-20, 0, 20, 40], RC = [[855, 785, 710, 645], [760, 695, 625, 560], [685, 620, 555, 495], [575, 515, 450, 390], [465, 405, 345, 285], [360, 300, 240, 180], [255, 195, 135, 75], [122, 62, 2, -58]];   // 12,000 ft bei 40 °C und die Zeile 14,000 ft ergänzt: dort bleiben bei ISA 100 ft/min (Dienstgipfelhöhe)
const VR = 51, V50 = 56, VY = 74, MTOM = 2550;
function tab(A, dh, T, h, t) {   // zweifach linear, am Rand geradlinig weiter
  const i = _cl(Math.floor(h / dh), 0, A.length - 2), dt = T[1] - T[0], j = _cl(Math.floor((t - T[0]) / dt), 0, T.length - 2), u = h / dh - i, v = (t - T[j]) / dt;
  return lerp2(lerp2(A[i][j], A[i][j + 1], v), lerp2(A[i + 1][j], A[i + 1][j + 1], v), u);
}
const SINK = 650;                                                                       // ft/min Sinken ohne Motor bei 74 kt: für den Einfluss der Masse
const rocAt = (pa, t, lb) => { const r = tab(RC, 2000, RC_T, pa, t), k = MTOM / (lb || MTOM); return (r + SINK) * k - SINK / Math.sqrt(k); };
const massK = lb => Math.pow((lb || MTOM) / MTOM, 2.3);
const windK = hw => hw >= 0 ? 1 - 0.1 * hw / 9 : 1 - 0.1 * hw / 2;                       // Handbuch: −10 % je 9 kt Gegenwind, +10 % je 2 kt Rückenwind
const rollAt = (pa, t, lb, hw) => tab(TO_R, 1000, TO_T, pa, t) * massK(lb) * windK(hw || 0);
const over50 = (pa, t, lb, hw) => tab(TO_50, 1000, TO_T, pa, t) * massK(lb) * windK(hw || 0);
// Höhe, in der noch «need» ft/min bleiben (dT = Abweichung von ISA)
const ceilOf = (need, dT, lb) => { let a = -2000, b = 30000; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; rocAt(m, isaT(m) + dT, lb) > need ? a = m : b = m; } return (a + b) / 2; };
// Leistung (kW) über der TAS: nötig (Polare) und verfügbar (Motor fällt mit der Dichte, Gagg-Ferrar); passt auf rund 50 ft/min zum Handbuch
const PWR = {
  need: (tasKt, sg, lb) => { const v = tasKt * KTM, q = 0.5 * R0 * sg * v * v, W = (lb || MTOM) * 4.4482, cl = W / q / 16.2; return q * 16.2 * (0.031 + 0.058 * cl * cl) * v / 1000; },
  engine: sg => 134 * (1.132 * sg - 0.132), eta: tasKt => _cl(0.59 + (tasKt * KTM - 38) * 0.013, 0.35, 0.77),
  have: (tasKt, sg) => PWR.engine(sg) * PWR.eta(tasKt),
};

/* ---------- Wege im Engadin (Talweg) ---------- */
// Weg glatt (Catmull-Rom), Punkte alle 50 m, off = Versatz nach rechts (km oder Funktion des Anteils)
function road(P, off) {
  const out = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 0.05));
    for (let k = 0; k < n; k++) { const t = k / n, f = q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); out.push({ x: f(0), z: f(1) }); } }
  const l = P[P.length - 1]; out.push({ x: l[0], z: l[1] }); if (!off) return out;
  return out.map((p, i) => { const a = out[Math.max(0, i - 6)], b = out[Math.min(out.length - 1, i + 6)], L = Math.hypot(b.x - a.x, b.z - a.z) || 1, o = typeof off === 'function' ? off(p) : off; return { x: p.x - (b.z - a.z) / L * o, z: p.z + (b.x - a.x) / L * o }; });
}

const _ra = u => [RW.ne.x + (RW.sw.x - RW.ne.x) * u, RW.ne.z + (RW.sw.z - RW.ne.z) * u];
const WAYS = {
  // 21: nach Südwesten, bergauf über den See von St. Moritz und die Oberengadiner Seen nach Maloja
  21: road([_ra(0.02), _ra(0.25), _ra(0.5), _ra(0.75), _ra(1), _ra(1.25), [2.3, -0.4], [1.8, 0.3], [1.3, 1.1], [0.75, 2.0], [0.1, 2.9], [-0.7, 3.75], [-1.6, 4.5], [-2.35, 5.4], [-2.9, 6.6], [-3.8, 7.6], [-5.0, 8.6], [-6.4, 9.8], [-8.2, 11.1], [-9.6, 11.9], [-10.4, 12.4]]),
  // 03: nach Nordosten, talab über La Punt und Zuoz
  '03': road([_ra(0.98), _ra(0.75), _ra(0.5), _ra(0.25), _ra(0), _ra(-0.25), [4.7, -4.6], [5.3, -5.8], [6.3, -7.0], [7.6, -8.2], [9.0, -9.3], [10.4, -10.6], [11.8, -12.0], [12.6, -13.0], [13.3, -14.2]]),
};
const LAKE = { x: 0.8, z: 2.0, ft: 5800 };                                              // See von St. Moritz, 1,768 m
for (const k in WAYS) { const W = WAYS[k]; let s = 0; W.forEach((p, i) => { if (i) s += Math.hypot(p.x - W[i - 1].x, p.z - W[i - 1].z); p.s = s; }); W.L = s; }
function wayAt(k, s) { const W = WAYS[k]; let a = 0, b = W.length - 1; while (b - a > 1) { const m = (a + b) >> 1; W[m].s <= s ? a = m : b = m; } const u = _cl((s - W[a].s) / (W[b].s - W[a].s), 0, 1); return { x: lerp2(W[a].x, W[b].x, u), z: lerp2(W[a].z, W[b].z, u) }; }

/* ---------- Start und Steigflug als Zeitreihe: { pa0, dT, rh, lb, hw, dir } ----------
   Die Leistung kommt aus den Tabellen bei Druckhöhe und Temperatur, die Bahn liegt immer in Samedan. pa0 = Druckhöhe am Platz.   */
const DT = 0.5, LAPSE = 1.98;
function takeoff(o) {
  const W = WAYS[o.dir], R = { S: [], X: [], Z: [], FT: [], G: [], HDG: [], BANK: [], IAS: [], TAS: [], GS: [], VS: [], PH: [], hit: -1, lift: 0, i50: -1, iLake: -1 };
  const el = gFt(W[0].x, W[0].z), hw = o.hw || 0, t0 = o.t, atv = dh => { const t = t0 - LAPSE * dh / 1000; return tVirt(o.pa0 + dh, t, o.rh); };
  const roll = rollAt(o.pa0, atv(0), o.lb, hw), d50 = over50(o.pa0, atv(0), o.lb, hw); R.roll = roll; R.d50 = d50;
  const vk = Math.sqrt((o.lb || MTOM) / MTOM);
  let s = W[0].s, ft = el, ias = 0, gs = 0, vs = 0, ph = 'to', s0 = s, h50 = 0, lastB = 0, near = 9;
  const vLof = tasOf(VR * vk, o.pa0, atv(0)) - hw, acc = Math.pow(vLof * KTM, 2) / (2 * roll * 0.3048);
  for (let k = 0; k < 4000; k++) {
    const p = wayAt(o.dir, s), q = wayAt(o.dir, s + 0.12), b = wayAt(o.dir, Math.max(0, s - 0.12)), g = gFt(p.x, p.z), dh = ft - el, tv = atv(Math.max(0, dh));
    const hdg = Math.atan2(q.x - b.x, -(q.z - b.z)) / _D, h1 = Math.atan2(wayAt(o.dir, s + 0.3).x - p.x, -(wayAt(o.dir, s + 0.3).z - p.z)) / _D, h0 = Math.atan2(p.x - wayAt(o.dir, Math.max(0, s - 0.3)).x, -(p.z - wayAt(o.dir, Math.max(0, s - 0.3)).z)) / _D;
    const tas = ph === 'to' ? gs + hw : tasOf(ias, o.pa0 + dh, tv), kap = w180(h1 - h0) * _D / 300, bk = ph === 'to' || s < s0 + 1.9 ? 0 : Math.atan(Math.pow(tas * KTM, 2) * kap / G0) / _D; lastB += _cl(bk - lastB, -4, 4);
    if (ph === 'to') ias = tas * Math.sqrt(sigma(o.pa0, atv(0)));
    R.S.push(s - s0); R.X.push(p.x); R.Z.push(p.z); R.FT.push(ph === 'to' ? g : ft); R.G.push(g); R.HDG.push(w360(hdg)); R.BANK.push(lastB); R.IAS.push(ias); R.TAS.push(tas); R.GS.push(gs); R.VS.push(ph === 'to' ? 0 : vs); R.PH.push(ph);
    { const d = Math.hypot(p.x - LAKE.x, p.z - LAKE.z); if (d < near && d < 0.8) { near = d; R.iLake = k; } }
    if (ph !== 'to' && s - s0 > 2.6 && ft - g < 60) { R.hit = k; break; }
    if (s >= W.L - 0.05) break;
    if (ph === 'to') { ft = g; const v1 = gs + acc * DT / KTM, ds = (gs + v1) / 2 * KTM * DT / 1000; if (s + ds - s0 >= roll * FTK) { ph = 'lift'; R.lift = k + 1; ias = VR * vk; gs = vLof; ft = g; } else gs = v1; s += ds; continue; }
    if (ph === 'lift') {   // bis 50 ft: Strecke aus der Tabelle
      const D = (d50 - roll) * FTK, u = _cl((s - s0 - roll * FTK) / D, 0, 1); ias = lerp2(VR, V50, u) * vk; gs = tasOf(ias, o.pa0, atv(0)) - hw; const v = lerp2(0.35, 1.65, u); vs = 50 * v / (D * 1000 / (gs * KTM)) * 60;
      if (u >= 1 || ft - el >= 50) { ph = 'climb'; R.i50 = k; }
    } else { const up = rocAt(o.pa0 + dh, tv, o.lb); ias += _cl(VY * vk - ias, 0, 0.8 * DT); vs += _cl(up * (0.75 + 0.25 * sstep(V50 * vk, VY * vk, ias)) - vs, -60, 60); gs = tasOf(ias, o.pa0 + dh, tv) - hw; }
    s += gs * KTM * DT / 1000; ft += vs / 60 * DT;
  }
  const n = R.X.length, i = Math.min(n - 1, R.i50 + 120); R.vs0 = R.VS[i]; R.grad = R.VS[i] / R.GS[i] * 60;   // ft je NM
  R.lakeH = R.iLake >= 0 ? R.FT[R.iLake] - LAKE.ft : null; return R;
}

/* ---------- Fragen: [Thema, Frage, [richtig, falsch …], Begründung]; dazu gerechnete Fragen ---------- */
const QBANK = [
  ['isa', 'Which values define ISA at mean sea level?', ['15 °C, 1013.25 hPa, 1.225 kg/m³', '0 °C, 1000 hPa, 1.0 kg/m³', '15 °C, 1000 hPa, 1.225 kg/m³', '20 °C, 1013.25 hPa, 1.225 kg/m³'], 'These three values are the base of the standard atmosphere.'],
  ['isa', 'At which height is the tropopause in ISA?', ['36,090 ft (11 km)', '30,000 ft', '65,617 ft (20 km)', '50,000 ft'], '11 km, or 36,090 ft. The temperature there is −56.5 °C.'],
  ['isa', 'What is the ISA temperature at FL410?', ['−56.5 °C', '−67 °C', '−50 °C', '−82 °C'], 'Above 36,090 ft the temperature stays at −56.5 °C, up to 65,617 ft.'],
  ['isa', 'Which statement about ISA is right?', ['The air is dry', 'Relative humidity is 50 %', 'It is the average of the day in Europe', 'The lapse rate is 3 °C per 1,000 ft'], 'ISA contains no water vapour. The lapse rate is 1.98 °C per 1,000 ft.'],
  ['isa', 'Where is the real tropopause highest?', ['Over the tropics', 'Over the poles', 'Over the mid-latitudes', 'It is the same everywhere'], 'About 16 to 18 km over the tropics, about 8 km over the poles.'],
  ['isa', 'Where are the lowest temperatures at the tropopause?', ['Over the equator', 'Over the poles', 'At 45° latitude', 'They are the same everywhere'], 'The tropical tropopause is much higher, so the air cools for longer, to about −75 to −80 °C.'],
  ['pres', 'At which altitude is the pressure half of the sea level value, about?', ['18,000 ft', '10,000 ft', '25,000 ft', '36,000 ft'], '500 hPa lies near 18,300 ft in ISA.'],
  ['pres', 'At which altitude is the density half of the sea level value, about?', ['22,000 ft', '18,000 ft', '10,000 ft', '40,000 ft'], 'Density falls more slowly than pressure, because the air also gets colder.'],
  ['pres', 'How does the height of 1 hPa change with altitude?', ['It increases', 'It decreases', 'It stays at 27 ft', 'It halves every 18,000 ft'], '27 ft at sea level, about 50 ft near 18,000 ft, about 90 ft at the tropopause.'],
  ['pres', 'Which law links pressure, density and temperature of the air?', ['p = ρ × R × T', 'p = ρ × T ÷ R', 'ρ = p × T', 'p + ½ρv² = constant'], 'The gas law. Same pressure and higher temperature means lower density.'],
  ['pres', 'The pressure stays the same and the air gets warmer. The density …', ['decreases', 'increases', 'stays the same', 'first increases, then decreases'], 'ρ = p ÷ (R × T): T is below the line.'],
  ['da', 'Density altitude is …', ['pressure altitude corrected for temperature', 'elevation corrected for QNH', 'the altitude shown with QNH set', 'true altitude above ground'], 'It is the altitude in ISA where the air has the density you have now.'],
  ['da', 'When are pressure altitude and density altitude the same?', ['At ISA temperature', 'With QNH 1013', 'At sea level only', 'At 0 °C'], 'The correction depends only on the deviation from ISA.'],
  ['da', 'What does more humidity do at the same pressure and temperature?', ['Density altitude rises a little', 'Density altitude falls a little', 'Nothing', 'Pressure altitude rises'], 'Water vapour is lighter than dry air: 18 against 29 g/mol.'],
  ['da', 'Which day gives the highest density altitude at one aerodrome?', ['Low QNH, hot, humid', 'High QNH, hot, dry', 'Low QNH, cold, dry', 'High QNH, cold, humid'], 'Low pressure, high temperature and water vapour all make the air thinner.'],
  ['c172', 'Same IAS, higher density altitude. What happens to TAS?', ['It is higher', 'It is lower', 'It is the same', 'It halves'], 'Thinner air needs more speed for the same dynamic pressure: about 2 % per 1,000 ft.'],
  ['c172', 'Why does a normally aspirated engine lose power with density altitude?', ['Less air enters the cylinders', 'The fuel burns more slowly', 'The oil gets thinner', 'The propeller turns too fast'], 'Each intake stroke takes in the same volume but less mass of air.'],
  ['c172', 'Rate of climb depends on …', ['excess power divided by weight', 'excess thrust divided by weight', 'lift divided by drag', 'indicated airspeed only'], 'Excess thrust sets the climb angle, excess power sets the rate.'],
  ['c172', 'Before take-off at a high aerodrome, what do you do with the mixture (C172S, above 3,000 ft)?', ['Lean it for maximum RPM at full throttle', 'Leave it full rich', 'Lean it until the engine stops', 'Set idle cut-off'], 'The handbook asks for it above 3,000 ft. Full rich in thin air costs power.'],
  ['c172', 'What is the rate of climb at the absolute ceiling?', ['0 ft/min', '100 ft/min', '300 ft/min', '500 ft/min'], 'Zero at the absolute ceiling, 100 ft/min at the service ceiling of a light aircraft.'],
  ['c172', 'What does higher mass do to the climb?', ['Rate and angle get worse', 'Only the rate gets worse', 'Only the angle gets worse', 'Nothing, if IAS is the same'], 'Less excess power and thrust, and more weight to lift.'],
];
const _f = n => Math.round(n).toLocaleString('en-US'), _s = v => String(v).replace('-', '−');
const CALC = [
  ['isa', R => { const h = 2000 * (1 + Math.floor(R() * 15)), t = 15 - h / 500; return [`What is the ISA temperature at ${_f(h)} ft, about?`, [t, t + 6, t - 6, t - 13].map(v => _s(v) + ' °C'), `15 − 2 × ${h / 1000} = ${_s(t)} °C.`]; }],
  ['isa', R => { const f = 60 + 20 * Math.floor(R() * 13), i = 15 - f / 5, d = [-15, -10, -5, 5, 10, 15][Math.floor(R() * 6)], t = i + d, n = v => 'ISA ' + (v < 0 ? '−' : '+') + Math.abs(v); return [`FL${String(f).padStart(3, '0')}, OAT ${_s(t)} °C. What is the deviation from ISA, about?`, [n(d), n(-d), n(d > 0 ? d + 7 : d - 7), n(d > 0 ? -d - 7 : 7 - d)], `ISA here: 15 − 2 × ${f / 10} = ${_s(i)} °C. ${_s(t)} minus ${i < 0 ? '(' + _s(i) + ')' : i} = ${_s(d)} °C.`]; }],
  ['da', R => { const e = 500 * (1 + Math.floor(R() * 12)), q = 1013 + [-20, -15, -10, 10, 15, 20][Math.floor(R() * 6)], p = e + (1013 - q) * 27, o = e - (1013 - q) * 27; return [`Elevation ${_f(e)} ft, QNH ${q}. What is the pressure altitude, about (27 ft per hPa)?`, [p, o, e, p + (p > o ? 600 : -600)].map(v => _s(_f(v)) + ' ft'), `1013 − ${q} = ${_s(1013 - q)} hPa × 27 ft = ${_s(_f((1013 - q) * 27))} ft. A lower QNH means a higher pressure altitude.`]; }],
  ['da', R => { const p = 1000 * (1 + Math.floor(R() * 9)), i = 15 - 2 * p / 1000, d = 5 * (1 + Math.floor(R() * 5)), a = p + 120 * d; return [`Pressure altitude ${_f(p)} ft, OAT ${_s(i + d)} °C. What is the density altitude, about?`, [a, p, p - 120 * d, p + 120 * (i + d === d ? d + 8 : Math.max(1, d + i > d ? d + i : d + 8))].map(v => _s(_f(v)) + ' ft'), `ISA is ${_s(i)} °C, so ISA +${d}. ${d} × 120 = ${_f(120 * d)} ft. Together ${_f(a)} ft.`]; }],
  ['c172', R => { const h = 2000 * (1 + Math.floor(R() * 5)), v = 80 + 10 * Math.floor(R() * 4), t = Math.round(v * (1 + 0.02 * h / 1000)); return [`IAS ${v} kt at a density altitude of ${_f(h)} ft. What is the TAS, about?`, [t, v, 2 * v - t, Math.round(v * (1 + 0.05 * h / 1000))].map(x => x + ' kt'), `About 2 % per 1,000 ft: ${2 * h / 1000} % of ${v} is ${t - v} kt.`]; }],
  ['c172', R => { const r = [200, 250, 300, 350, 400][Math.floor(R() * 5)], g = [60, 75, 90][Math.floor(R() * 3)], a = r / g * 60; return [`Rate of climb ${r} ft/min, ground speed ${g} kt. How many feet do you gain per NM?`, [a, r * g / 60, a / 2, a * 2].map(x => _f(x) + ' ft').map((x, i, A) => A.indexOf(x) === i ? x : _f(a * 3) + ' ft'), `${g} kt is ${g / 60} NM per minute. ${r} ÷ ${g / 60} = ${_f(a)} ft per NM.`]; }],
];
function makeQuestion(R, type, last) {
  for (let n = 0; n < 40; n++) {
    let q; if (R() < 0.45) { const c = CALC.filter(c => !type || c[0] === type); if (!c.length) continue; const k = c[Math.floor(R() * c.length)], v = k[1](R); q = [k[0], ...v]; } else { const pool = QBANK.filter(q => !type || q[0] === type); q = pool[Math.floor(R() * pool.length)]; }
    if (q[1] === last || new Set(q[2]).size < 4) continue;
    const a = q[2].slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return { type: q[0], q: q[1], a, c: a.indexOf(q[2][0]), why: q[3] };
  }
}
if (typeof module !== 'undefined' && module.exports) module.exports = { FTK, KTM, hAt, gFt, RW, RWL, column, ISA, isaT, paOf, daOf, daRule, rhoOf, tVirt, eSat, ftPerHpa, sigma, tasOf, rocAt, rollAt, over50, ceilOf, PWR, WAYS, wayAt, takeoff, LAKE, QBANK, CALC, makeQuestion, rng, RC, RC_T, TO_R, TO_50, TROP };
