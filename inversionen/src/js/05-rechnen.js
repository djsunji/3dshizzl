// Rechenkern des Modells «Inversions & Low-Level Jet» (auch mit node prüfbar, siehe ../pruefen.js). Eine Luftsäule über dem Flugplatz
// wird über einen ganzen Tag gerechnet: Strahlung und Boden, Durchmischung nach der Schichtung, Druckkraft, Coriolis und Reibung. Die
// Bodeninversion und der Low-Level-Jet entstehen daraus von selbst, sie sind nicht von Hand gezeichnet. Dazu fertige Schichtungen für
// die anderen Inversionen, Rauchfahne, Windscherung, Start und Anflug der A321neo und die Übungsfragen.
// Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden, alles im wahren Massstab. Höhen über Grund (AGL) in ft, sonst wie genannt.
const FTK = 0.0003048, D2R = Math.PI / 180, KMH = 1.852, KT = 0.514444, G0 = 9.80665;
const w360 = a => ((a % 360) + 360) % 360, w180 = a => { const b = w360(a); return b > 180 ? b - 360 : b; };
const clampN = (v, a, b) => Math.max(a, Math.min(b, v)), mixN = (a, b, u) => a + (b - a) * u;
const ss = (a, b, x) => { const u = clampN((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
function rng(s) { s = (s % 2147483646) + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

/* ---------- Grundmasse, die Bild und Rechnung teilen ---------- */
const THR_FT = 1400, GPA = 3, RWY_LEN = 2.6, RWY_TRK = 270;                // Piste 09/27, Platzhöhe 1,400 ft
const THR27 = { x: RWY_LEN / 2, z: 0 }, THR09 = { x: -RWY_LEN / 2, z: 0 }, THR = THR27;
function rwyDist(x, z) { return Math.hypot(x - clampN(x, THR09.x, THR27.x), z); }
const FIELD_Y = THR_FT * FTK, STACK = { x: -0.55, z: -1.15, h: 330 };        // Heizwerk nördlich der Piste, Kamin 330 ft hoch
const LAKE = { x: 9.2, z: -5.6, a: 1.9, b: 0.75, rot: 0.5, y: 0.402 };

/* ---------- Sonne: klarer Tag Anfang Oktober auf 47° Nord ---------- */
// Uhrzeit h läuft von Mittag zu Mittag: 12 … 36 (24 = Mitternacht, 30 = 06:00)
const LAT = 47 * D2R, DEC = -5 * D2R, NOON = 12.5, FCOR = 2 * 7.292e-5 * Math.sin(LAT);
function sunAt(h) {
  const H = (h - NOON) / 24 * 2 * Math.PI, sl = Math.sin(LAT), cl = Math.cos(LAT), sd = Math.sin(DEC), cd = Math.cos(DEC);
  return { x: -cd * Math.sin(H), y: sl * sd + cl * cd * Math.cos(H), z: -(cl * sd - sl * cd * Math.cos(H)) };
}
const HALF = Math.acos(-Math.tan(LAT) * Math.tan(DEC)) / Math.PI * 12, SUNSET = NOON + HALF, SUNRISE = NOON + 24 - HALF;
const PERIOD = 2 * Math.PI / FCOR / 3600;                                    // Trägheitsperiode in Stunden
const hh = h => ((h - 12) % 24 + 24) % 24 + 12;

/* ---------- Luftsäule: eindimensionales Grenzschichtmodell ---------- */
// Gitter 12 m bis 1,500 m, Schritt 60 s, implizite Diffusion. K nach Mischungsweg und Richardson-Zahl, am Tag nach w*.
const NZ = 125, DZ = 12, ZM = i => (i + 0.5) * DZ, KARM = 0.4, Z0R = 0.12;
function tri(a, b, c, d, n) { const cp = tri.c || (tri.c = new Float64Array(NZ)); cp[0] = c[0] / b[0]; d[0] /= b[0]; for (let i = 1; i < n; i++) { const m = b[i] - a[i] * cp[i - 1]; cp[i] = c[i] / m; d[i] = (d[i] - a[i] * d[i - 1]) / m; } for (let i = n - 2; i >= 0; i--) d[i] -= cp[i] * d[i + 1]; }
function column(o) {   // o: ws (kt, Wind über der Reibungsschicht), cloud 0 … 1
  const Vg = o.ws * KT, u = new Float64Array(NZ), v = new Float64Array(NZ), th = new Float64Array(NZ), K = new Float64Array(NZ + 1), a = new Float64Array(NZ), b = new Float64Array(NZ), c = new Float64Array(NZ);
  for (let i = 0; i < NZ; i++) { u[i] = Vg; th[i] = 288 + Math.max(0, ZM(i) - 900) * 0.0045; }
  let Ts = 288; const Td0 = 286.5, dt = 60, OUT = [], cl = o.cloud, t0 = 12 - 24, n = 48 * 60, h0 = t0; const dl = Math.log(ZM(0) / Z0R), dlh = Math.log(ZM(0) / (Z0R * 0.1));
  for (let s = 0; s <= n; s++) {
    const h = h0 + s * dt / 3600, el = sunAt(h).y;
    if (h >= 12 - 1e-6 && s % 10 === 0) OUT.push({ u: Float32Array.from(u), v: Float32Array.from(v), th: Float32Array.from(th), K: Float32Array.from(K), Ts });
    // Boden: Strahlung, Wärmestrom in die Luft, Wärme aus der Tiefe
    const U1 = Math.max(0.35, Math.hypot(u[0], v[0])), Rib = G0 / 288 * (th[0] - Ts) * ZM(0) / (U1 * U1), fs = Rib > 0 ? Math.max(0.012, (1 - 2.6 * Math.min(Rib, 0.36)) ** 2.4 / (1 + 6 * Rib)) : Math.sqrt(1 - 16 * Rib), Cd = KARM * KARM / (dl * dl) * Math.max(0.55, fs), Ch = KARM * KARM / (dl * dlh) * Math.max(0.06, fs);
    const sw = el > 0 ? 780 * el * (1 - 0.72 * cl) * (0.55 + 0.45 * ss(0, 0.25, el)) : 0, lw = 82 * (1 - 0.86 * cl), Rn = (sw * 0.8) * 0.8 - lw, H = 1.2 * 1005 * Ch * U1 * (Ts - th[0]);
    const om = 7.292e-5, CG = 1.0e5; Ts += dt * ((Rn - H) / CG - om * (Ts - Td0) * 1.3);
    // Mischung
    let hb = 0; if (H > 4) { const tp = th[0] + 0.4; while (hb < NZ - 2 && th[hb] < tp) hb++; }
    const hm = Math.max(40, hb * DZ), ws3 = Math.max(0, G0 / 288 * H / 1206 * hm), us = Math.sqrt(Cd) * U1;
    for (let i = 1; i < NZ; i++) {
      const z = i * DZ, S2 = ((u[i] - u[i - 1]) ** 2 + (v[i] - v[i - 1]) ** 2) / (DZ * DZ) + 1e-7, Ri = G0 / 288 * (th[i] - th[i - 1]) / DZ / S2, l = KARM * z / (1 + KARM * z / 32), fm = Ri < 0 ? Math.sqrt(1 - 16 * Ri) : Ri < 0.25 ? (1 - 4 * Ri) ** 2 : 0;
      let k = l * l * Math.sqrt(S2) * fm + 0.02; if (H > 4 && z < hm) k = Math.max(k, KARM * Math.cbrt(us ** 3 + 0.6 * ws3) * z * (1 - z / hm) ** 2); K[i] = Math.min(180, k);
    }
    // Coriolis exakt gedreht (Drehung um den geostrophischen Wind), dann Diffusion mit Bodenreibung
    const cr = Math.cos(FCOR * dt), sr = Math.sin(FCOR * dt);
    for (let i = 0; i < NZ; i++) { const p = u[i] - Vg, q = v[i]; u[i] = Vg + p * cr + q * sr; v[i] = q * cr - p * sr; }
    const night = el < 0.05 ? 1 : 0; for (let i = 0; i < NZ; i++) th[i] -= dt / 3600 * (0.045 + night * (1 - cl) * 0.34 * Math.exp(-ZM(i) / 130)) - dt / 3600 * 0.055 * Math.min(1, ZM(i) / 700);
    if (Ts < th[0]) for (let i = 0; i < 14; i++) th[i] += (Ts - th[i]) * dt / 3600 * 0.55 * Math.exp(-ZM(i) / 32) * (1 - 0.8 * cl);   // Strahlungsaustausch nahe am Boden
    const r = dt / (DZ * DZ), mat = sfc => { for (let i = 0; i < NZ; i++) { const kl = i ? K[i] * r : 0, ku = i < NZ - 1 ? K[i + 1] * r : 0; a[i] = -kl; c[i] = -ku; b[i] = 1 + kl + ku + (i ? 0 : sfc); } };
    mat(Cd * U1 * dt / DZ); tri(a, b, c, u, NZ); mat(Cd * U1 * dt / DZ); tri(a, b, c, v, NZ);
    th[0] += H / 1206 * dt / DZ; mat(0); tri(a, b, c, th, NZ);
    for (let i = NZ - 8; i < NZ; i++) { u[i] += (Vg - u[i]) * 0.02; v[i] -= v[i] * 0.02; th[i] += (288 + Math.max(0, ZM(i) - 900) * 0.0045 - th[i]) * 0.02; }
  }
  // Kleine Stufen der Rechnung glätten (der Mischungsweg springt an der Grenze von Ri = 0.25)
  for (const q of OUT) for (const k of ['u', 'v', 'th']) { const A = q[k]; for (let n = 0; n < 5; n++) { let p = A[1]; for (let i = 2; i < NZ - 1; i++) { const m = A[i]; A[i] = 0.25 * p + 0.5 * m + 0.25 * A[i + 1]; p = m; } } }
  return OUT;
}
const COLS = {};
function colOf(ws, cloud) { const k = ws + '|' + cloud; return COLS[k] || (COLS[k] = column({ ws, cloud })); }
// Werte in der Höhe ft über Grund zur Zeit h: t °C, u entlang des Höhenwinds und v links davon (kt), K Austausch
function sample(ws, cloud, h, ft) {
  const C = colOf(ws, cloud), q = clampN((hh(h) - 12) * 6, 0, C.length - 1.001), i = Math.floor(q), f = q - i, A = C[i], B = C[i + 1], z = Math.max(0, ft * 0.3048), y = clampN(z / DZ - 0.5, 0, NZ - 1.001), j = Math.floor(y), g = y - j;
  const m = k => mixN(mixN(A[k][j], A[k][j + 1], g), mixN(B[k][j], B[k][j + 1], g), f), Ts = mixN(A.Ts, B.Ts, f), low = z < DZ / 2 ? Math.log(Math.max(z, Z0R * 1.01) / Z0R) / Math.log(DZ / 2 / Z0R) : 1;
  let th = m('th'); if (z < DZ / 2) th = mixN(Ts, th, Math.log(1 + z * 9) / Math.log(1 + DZ / 2 * 9));
  return { t: th - 273.15 - 0.0098 * z, th, u: m('u') / KT * low, v: m('v') / KT * low, K: m('K') };
}

/* ---------- Schichtungen: die gerechnete Nacht und vier fertige Fälle ---------- */
// t(ft, x) °C, w(ft, x) → [kt, Grad links vom Höhenwind], ht: gezeigte Höhe (ft), wd: Höhenwind. Höhen über dem Boden der Säule.
const FRONT = { x0: -2.6, k: 0.12 }, frontFt = x => Math.max(0, (x - FRONT.x0) * FRONT.k) / FTK;   // Neigung stark übertrieben (echt etwa 1:150)
const pwl = (P, q) => { if (q <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (q <= P[i][0]) return mixN(P[i - 1][1], P[i][1], (q - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[P.length - 1][1]; };
const KINDS = {
  night: { n: 'Radiation inversion', ht: 3000, wd: 280 },
  valley: { n: 'Valley inversion', ht: 3000, wd: 300, h: 31.4, t: f => pwl([[0, -5], [250, -3.6], [700, -0.6], [1400, 4.2], [1700, 4.4], [3000, 2.0], [6000, -3.6]], f), w: f => [pwl([[0, 1], [1300, 2], [2200, 12], [3000, 16]], f), 0] },
  subs: { n: 'Subsidence inversion', ht: 5000, wd: 60, h: 35, t: f => pwl([[0, 2], [2600, -3.4], [3300, 6], [5000, 3], [8000, -2.6]], f), w: f => [pwl([[0, 4], [2600, 9], [3300, 16], [5000, 18]], f), pwl([[0, 30], [3000, 5], [5000, 0]], f)] },
  front: { n: 'Frontal inversion', ht: 5000, wd: 250, h: 37, t: (f, x) => { const b = frontFt(x === undefined ? 0.4 : x), c = -1.6 - 1.6 * f / 1000, w = 7.4 - 1.8 * f / 1000; return b < 1 ? w : mixN(c, w, clampN((f - b + 200) / 400, 0, 1)); }, w: (f, x) => { const b = frontFt(x === undefined ? 0.4 : x), u = b < 1 ? 1 : ss(b - 250, b + 250, f); return [mixN(pwl([[0, 9], [2000, 15]], f), pwl([[0, 22], [2000, 34], [5000, 42]], f), u), mixN(95, 0, u)]; } },
  turb: { n: 'Turbulence inversion', ht: 5000, wd: 270, h: 36, t: f => pwl([[0, 12], [2700, 3.9], [3100, 6.2], [5000, 2.7], [8000, -3.2]], f), w: f => [f < 30 ? 15 * f / 30 : pwl([[30, 15], [300, 21], [1200, 25], [2600, 29], [3200, 38], [5000, 40]], f), pwl([[0, 30], [2700, 16], [3300, 0]], f)] },
};
// Luft in ft über Grund: Temperatur, Windrichtung (woher), Windstärke, Austausch
function airAt(o, ft, x) {   // o: { kind, h, ws, wd, cloud }
  if (o.kind && o.kind !== 'night') { const k = KINDS[o.kind], w = k.w(ft, x); return { t: k.t(ft, x), ws: w[0], wd: w360(k.wd - w[1]), K: 1 }; }
  const s = sample(o.ws, o.cloud, o.h, ft); return { t: s.t, ws: Math.hypot(s.u, s.v), wd: w360(o.wd - Math.atan2(s.v, s.u) / D2R), K: s.K, u: s.u, v: s.v };
}
function vec(wd, ws) { return { x: -Math.sin(wd * D2R) * ws, z: Math.cos(wd * D2R) * ws }; }   // Wind aus wd als Bewegung
const headOn = (trk, wd, ws) => ws * Math.cos((wd - trk) * D2R);
// Inversion: stärkste Zunahme der Temperatur mit der Höhe. dT < 0.7 °C zählt nicht.
function invInfo(o, x) {
  const top = KINDS[o.kind || 'night'].ht; let mn = 1e9, mf = 0, b = { on: false, base: 0, top: 0, dT: 0, t0: 0, t1: 0 };
  for (let f = 6.6; f <= top; f += 25) { const t = airAt(o, f, x).t; if (t < mn) { mn = t; mf = f; } if (t - mn > b.dT + 0.02) b = { on: true, base: mf < 160 ? 0 : mf, top: f, dT: t - mn, t0: mn, t1: t }; }
  b.on = b.dT > 0.7; return b;
}
// Low-Level-Jet: Windmaximum unter 2,000 ft über einer Inversion, das über der Nase wieder um mindestens 1.5 kt abnimmt
function jetInfo(o) {
  let m = 0, mf = 0; for (let f = 100; f <= 2000; f += 25) { const w = airAt(o, f).ws; if (w > m) { m = w; mf = f; } }
  let lo = m; for (let f = mf; f <= 3200; f += 50) lo = Math.min(lo, airAt(o, f).ws); const a = airAt(o, mf);
  return { ft: mf, ws: m, wd: a.wd, on: m - lo >= 1.5 && m >= 10 && mf < 1950 && invInfo(o).on, drop: m - lo };
}
// Windscherung zwischen zwei Höhen als Vektor, in kt je 100 ft; Stufen nach der ICAO-Empfehlung von 1967 (kt je 100 ft)
function shearAt(o, f0, f1, x) { const a = airAt(o, f0, x), b = airAt(o, f1, x), p = vec(a.wd, a.ws), q = vec(b.wd, b.ws); return Math.hypot(p.x - q.x, p.z - q.z) / (f1 - f0) * 100; }
const SHEAR = [[4.5, 'Light', '#22c55e'], [8.5, 'Moderate', '#f5b51e'], [12.5, 'Strong', '#f97316'], [999, 'Severe', '#ef4444']];
const shearOf = k => SHEAR.find(s => k < s[0]);
function maxShear(o) { let m = 0, mf = 0; for (let f = 35; f < 1500; f += 25) { const s = shearAt(o, f, f + 100); if (s > m) { m = s; mf = f + 50; } } return { k: m, ft: mf }; }
function richAt(o, ft, x) { const a = airAt(o, ft - 40, x), b = airAt(o, ft + 40, x), dz = 80 * 0.3048, S2 = (shearAt(o, ft - 40, ft + 40, x) * KT / 30.48) ** 2 + 1e-8, N2 = G0 / 283 * ((b.t - a.t) / dz + 0.0098); return N2 / S2; }

/* ---------- Rauchfahne: Form aus dem Austausch über und unter der Kaminhöhe ---------- */
function plume(o) {
  const at = f => airAt(o, f), y0 = STACK.h, U = Math.max(3, at(y0 + 150).ws) * KT, conv = o.kind === 'night' ? Math.max(0, at(200).K) : 5, still = o.kind === 'valley' ? 0.1 : 5;
  const kd = o.kind === 'night' ? (at(80).K + at(180).K + at(280).K) / 3 : still, ku = o.kind === 'night' ? (at(520).K + at(700).K + at(950).K) / 3 : still;
  const mixed = conv > 25, rise = mixed ? 200 : 130;
  // Schwellen für den Austausch K (m²/s) unter und über der Kaminhöhe: Lehrwerte
  let type = 'Coning'; const h = hh(o.h);
  if (o.kind === 'valley') type = 'Fanning';
  else if (o.kind === 'night' && kd > 12 && ku > 12 && (o.cloud || 0) < 0.5) type = 'Looping'; else if (o.kind === 'night' && h > SUNRISE + 1 && kd > 3.5 && ku < 0.6 * kd) type = 'Fumigation';
  else if (o.kind === 'night' && h > SUNSET - 0.6 && h < SUNSET + 2.5 && ku > 1 && kd < ku) type = 'Lofting'; else if (kd < 4.5 && ku < 2.2) type = 'Fanning';
  return { U, ku, kd, rise, type, loop: type === 'Looping' ? 1 : 0 };
}

/* ---------- Flüge der A321neo: Start und Anflug durch die Scherung ---------- */
const RDT = 0.1, VT_DEP = 155, VT_APP = 142, AIM = 0.33;
function wobble(t, seed, f) { let s = 0; for (let k = 0; k < 4; k++) s += Math.sin(t * f * (1 + k * 0.83) * 2 * Math.PI + seed * (k + 1) * 2.39) / (1 + k * 0.45); return s / 2.1; }
function fly(kind, o) {   // o: Luft und rwy '27' | '09'
  const R = { kind, rwy: o.rwy, T: [], X: [], FT: [], V: [], VS: [], HW: [], EX: [], GRD: [], PH: [], PIT: [], N: [], DEV: [], P0: [] }, trk = o.rwy === '27' ? 270 : 90, s = trk === 270 ? -1 : 1;
  const hwAt = f => { const a = airAt(o, Math.max(5, f)); return headOn(trk, a.wd, a.ws) * KT; }, put = q => { for (const k in q) R[k].push(q[k]); };
  const inv = invInfo(o), jet = jetInfo(o), bump = f => { const k = shearAt(o, Math.max(10, f - 50), f + 50) / 6, r = richAt(o, Math.max(60, f), 0); return clampN(k, 0, 1.6) * (1 - 0.75 * ss(0.3, 1.5, r)); };
  R.inv = inv; R.jet = jet;
  if (kind === 'dep') {
    let x = -s * (RWY_LEN / 2 - 0.12), ft = 0, V = hwAt(20), gam = 0, tL = -1, prev = hwAt(20), ex = 0.125, V0 = V, pg = 0;
    for (let t = 0; t < 130 && ft < 2700; t += RDT) {
      const hw = hwAt(ft), dh = (hw - prev) / RDT; prev = hw; let grd = false, ph = 'roll', n = 0;
      if (tL < 0) { V += 2.15 * RDT; grd = true; if (V > 148 * KT) tL = t; }
      else {
        const u = ss(0, 5, t - tL), cmd = (ex + clampN((V - VT_DEP * KT) * 0.012, -0.085, 0.05)) * u; pg += (cmd - pg) * RDT / 4.5; gam = Math.max(0, pg);
        V += (G0 * (ex - gam) * (u < 1 ? 0.6 : 1) + dh) * RDT; ph = ft < inv.top * 0.12 ? 'climb' : ft < jet.ft ? 'shear' : 'above';
        n = bump(ft) * (wobble(t, 4, 0.5) * 0.14 + wobble(t, 9, 1.3) * 0.07);
      }
      const vs = V * gam; ft += vs * RDT / 0.3048; x += s * (V - hw) * RDT / 1000;
      put({ T: t, X: x, FT: ft, V: V / KT, VS: vs * 196.85, HW: hw / KT, EX: ex, GRD: grd, PH: ph, PIT: grd ? 0 : gam / D2R + 7 * ss(0, 4, t - tL), N: 1 + n, DEV: 0, P0: 0 });
    }
    R.vt = VT_DEP;
  } else {
    const xa = -s * (RWY_LEN / 2 - AIM); let ft = 2300, x = xa - s * ft * FTK / Math.tan(GPA * D2R), V = VT_APP * KT, prev = hwAt(ft), vs = -(V - prev) * Math.tan(GPA * D2R), ex = vs / V, tT = -1;
    for (let t = 0; t < 340; t += RDT) {
      const hw = hwAt(ft), dh = (hw - prev) / RDT; prev = hw; const path = Math.max(0, (xa - x) * s) * Math.tan(GPA * D2R) / FTK, dev = ft - path; let ph = 'shear', n = 0, grd = false;
      if (ft > 28 && tT < 0) {
        V += (G0 * (ex - vs / V) + dh) * RDT; const cmd = clampN(vs / V + (VT_APP * KT - V) * 0.02, -0.11, 0.12); ex += clampN((cmd - ex) / 4.5, -0.02, 0.016) * RDT;
        const want = -(V - hw) * Math.tan(GPA * D2R) - clampN(dev * 0.035, -2.4, 2.4) * 0.5; vs += ((want - vs) / 4 + dh * 0.16) * RDT; ft += vs * RDT / 0.3048; ph = ft > jet.ft + 100 ? 'above' : ft > 60 ? 'shear' : 'low'; n = bump(ft) * (wobble(t, 4, 0.5) * 0.14 + wobble(t, 9, 1.3) * 0.07);
      } else if (ft > 0 && tT < 0) { vs += (-1.1 - vs) * RDT / 1.6; V -= 0.9 * RDT; ft = Math.max(0, ft + vs * RDT / 0.3048); ph = 'flare'; if (ft <= 0) tT = t; }
      else { grd = true; ft = 0; vs = 0; V = Math.max(6, V - 2.1 * RDT); ph = 'land'; if (t - tT > 9) break; }
      x += s * (V - hw) * RDT / 1000;
      put({ T: t, X: x, FT: ft, V: V / KT, VS: vs * 196.85, HW: hw / KT, EX: ex, GRD: grd, PH: ph, PIT: grd ? 0 : vs / V / D2R + 5.6 + (ph === 'flare' ? 1.5 : 0), N: 1 + n, DEV: tT < 0 && ft > 28 ? dev : 0, P0: 0 });
    }
    R.vt = VT_APP;
  }
  R.vmin = 1e9; R.vmax = 0; R.V.forEach((v, i) => { if (!R.GRD[i] && R.PH[i] !== 'flare') { R.vmin = Math.min(R.vmin, v); R.vmax = Math.max(R.vmax, v); } }); return R;
}
/* ---------- Steigen mit einem Triebwerk durch eine Inversion (heisser Platz, 30 °C am Boden) ---------- */
// Schub bis 30 °C begrenzt (flat rated), darüber 1 % weniger je °C (IFALPA/Airbus: 8 bis 12 % je 10 °C). Brutto-Steigwinkel 2. Segment
const PERF = { t0: 30, h: 800, tw: 0.1365, dw: 0.107 };
const perfT = (dT, ft) => dT > 0 ? (ft < PERF.h ? PERF.t0 + dT * ft / PERF.h : PERF.t0 + dT - 2 * (ft - PERF.h) / 1000) : PERF.t0 - 2 * ft / 1000;
const perfThr = t => 1 - 0.01 * Math.max(0, t - PERF.t0), perfGrad = t => (PERF.tw * perfThr(t) - PERF.dw) * 100;
function climbPath(dT) { const P = []; let ft = 35; for (let d = 0; d <= 9; d += 0.05) { P.push([d, ft]); ft += perfGrad(perfT(dT, ft)) / 100 * 50 / 0.3048; } return P; }

/* ---------- Übungsfragen: [Thema, Frage, [richtig, falsch …], Erklärung] ---------- */
const QBANK = [
  ['inv', 'What is an inversion?', ['A layer where temperature rises with height', 'A layer where temperature stays constant with height', 'A layer where pressure rises with height', 'A layer where wind reverses with height'], 'Temperature increases with height. If it stays constant the layer is called isothermal.'],
  ['inv', 'Which conditions favour a strong radiation inversion?', ['Clear sky, long night, light wind', 'Overcast sky, long night, light wind', 'Clear sky, short night, strong wind', 'Overcast sky, short night, strong wind'], 'A clear sky lets the ground lose heat, a long night gives it time, and light wind does not mix the cold air away.'],
  ['inv', 'When is a radiation inversion normally strongest?', ['Around sunrise', 'Around midnight', 'At sunset', 'In the early afternoon'], 'The ground keeps cooling until the first sunlight balances the loss, a little after sunrise.'],
  ['inv', 'How stable is the air in an inversion?', ['Absolutely stable', 'Conditionally unstable', 'Neutral', 'Absolutely unstable'], 'A lifted parcel cools and is at once colder than its surroundings. It sinks back, dry or saturated.'],
  ['inv', 'Smoke rises from a chimney and then spreads out in a thin flat layer. What does this show?', ['Stable air, an inversion', 'Unstable air with thermals', 'Strong turbulence', 'An approaching cold front'], 'Stable air stops vertical motion. The smoke can only spread sideways.'],
  ['inv', 'What usually happens to a radiation inversion after sunrise?', ['It is eaten away from the ground upwards', 'It is eaten away from the top downwards', 'It becomes stronger until noon', 'It moves away with the wind'], 'The sun heats the ground, the ground heats the air, and a mixed layer grows from below.'],
  ['types', 'Which process makes a subsidence inversion?', ['Sinking air in a high warms by compression', 'The ground cools by radiation', 'Warm air slides over cold air at a front', 'Wind mixes the lowest layer'], 'Sinking air warms at 3 °C per 1,000 ft. It stays above the cool layer near the ground and forms a lid.'],
  ['types', 'In a warm front, the cold air lies …', ['below the frontal inversion', 'above the frontal inversion', 'only behind the surface front', 'only in the cirrus layer'], 'Warm air slides up over the wedge of cold air. The temperature rises where you climb through the frontal surface.'],
  ['types', 'Rain from the warm air above a frontal inversion falls into air at −4 °C. What must you expect?', ['Freezing rain', 'Only dry snow', 'Hail', 'Only rime in cloud'], 'The drops cool below 0 °C but stay liquid. They freeze on the aircraft as clear ice.'],
  ['types', 'You are in freezing rain below a frontal inversion. Where is the air above 0 °C?', ['Above you, in the warm air', 'Below you, near the ground', 'Nowhere near', 'Only behind the cold front'], 'The rain was liquid before it fell into the cold air, so there is a warm layer above.'],
  ['types', 'Where does a turbulence inversion form?', ['At the top of the friction layer', 'At the ground', 'At the tropopause only', 'On the axis of a jet stream'], 'Wind mixes the friction layer to a dry adiabatic lapse rate. Its top becomes colder than the air above.'],
  ['types', 'Cold air drains into a valley on a clear night. Where is the warmest place at dawn?', ['Part way up the slope', 'On the valley floor', 'On the river bank', 'On the highest summit in every case'], 'The cold air fills the valley floor. The warm belt lies on the slope at the top of the inversion.'],
  ['jet', 'What is a low-level jet?', ['A band of strong wind in the lowest few thousand feet', 'A jet stream that has sunk to the ground', 'The gust front of a thunderstorm', 'The wind behind a departing aircraft'], 'It is a wind maximum near the ground, at night often just above the inversion.'],
  ['jet', 'Why does the wind above the inversion speed up after sunset?', ['The friction of the ground no longer reaches it', 'The pressure gradient doubles at night', 'The Coriolis force disappears', 'Cold air is lighter'], 'The stable layer cuts the air above off from the ground. Without friction it speeds up and turns.'],
  ['jet', 'During the night the wind above the inversion in the northern hemisphere …', ['veers and can exceed the geostrophic wind', 'backs and always stays weaker than geostrophic', 'keeps its direction and drops to zero', 'blows straight from high to low'], 'This is the inertial oscillation: the wind vector turns clockwise around the geostrophic wind.'],
  ['jet', 'At night the surface wind is calm. The wind at 1,000 ft …', ['can still be strong', 'must be calm too', 'is always from the opposite direction', 'is always weaker than by day'], 'The inversion separates the two layers. Reports give calm wind on the ground and more than 40 kt a little above.'],
  ['jet', 'At which time is a nocturnal low-level jet typically strongest?', ['Between midnight and sunrise', 'Around noon', 'Just before sunset', 'In mid-afternoon'], 'It builds up through the night and is mixed away in the morning.'],
  ['jet', 'Typical height of the core of a nocturnal low-level jet:', ['A few hundred to about 3,000 ft', '10,000 to 15,000 ft', 'Just below the tropopause', 'Less than 30 ft'], 'Most cores lie in the lowest kilometre, often below 1,600 ft.'],
  ['jet', 'Where do you expect the strongest windshear in a nocturnal low-level jet?', ['Between the ground and the core of the jet', 'Only far above the core', 'Exactly in the core', 'At the tropopause'], 'The wind rises from almost calm to the maximum within a few hundred feet, in the inversion.'],
  ['fly', 'You take off into wind and climb through an inversion into a stronger headwind. The IAS at first …', ['rises', 'falls', 'stays constant', 'drops to zero'], 'The air meets the aircraft faster. The airspeed rises until the aircraft has adapted.'],
  ['fly', 'You climb through an inversion into a sudden tailwind. What happens?', ['IAS and climb rate drop', 'IAS and climb rate rise', 'Only the ground speed drops', 'Nothing changes'], 'The aircraft keeps its speed over the ground at first, so the airspeed falls and lift with it.'],
  ['fly', 'On approach the headwind drops from 25 kt at 700 ft to 5 kt on the ground. The aircraft tends to …', ['lose speed and sink below the glide path', 'gain speed and rise above the glide path', 'keep speed and path without any correction', 'turn off the centre line only'], 'Losing headwind lowers IAS and lift. More thrust is needed, in time.'],
  ['fly', 'What does a marked inversion just above the aerodrome do to take-off performance?', ['Thrust and climb gradient get worse in the warm air', 'Climb gradient improves in the warm air', 'Only the landing distance changes', 'Nothing, performance depends on QNH only'], 'Warm air is thinner, and above the flat-rated temperature the engine gives less thrust.'],
  ['fly', 'With a marked inversion, which temperature is the safe choice for take-off performance?', ['The highest temperature in the inversion', 'The surface temperature minus 10 °C', 'The ISA temperature', 'The dew point'], 'The engine-out climb takes place in the warm layer.'],
  ['fly', 'Why is visibility often poor below an inversion?', ['Smoke, dust and moisture are trapped below it', 'Warm air above bends the light away', 'The wind there is too strong', 'The pressure is lower'], 'The lid stops vertical mixing. Everything released near the ground stays there.'],
  ['fly', 'You meet windshear on approach. What do you pass on to ATC?', ['Position, height, and the gain or loss of airspeed', 'Only the word “turbulence”', 'Nothing until after the flight', 'Your fuel state'], 'The next crew needs the height and the effect, for example a loss of 15 kt at 400 ft.'],
  ['fly', 'Which layer above the airport makes the ATIS say “INVERSION OF 14 DEG CELSIUS BTN 2000FT AND 3000FT QNH”?', ['Air that is 14 °C warmer at the top than at the base', 'Air that is 14 °C colder at the top', 'A freezing level at 2,000 ft', 'A cloud layer 14 °C warmer than ISA'], 'The figure is the rise of temperature between the two heights.'],
];
function makeQuestion(R, type, last) {
  const pool = QBANK.filter(q => (!type || q[0] === type) && q[1] !== last), q = pool[Math.floor(R() * pool.length)], a = q[2].slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return { type: q[0], q: q[1], a, c: a.indexOf(q[2][0]), why: q[3] };
}
if (typeof module !== 'undefined' && module.exports) module.exports = { FTK, THR_FT, FIELD_Y, STACK, sunAt, SUNRISE, SUNSET, PERIOD, column, colOf, sample, KINDS, frontFt, airAt, vec, headOn, invInfo, jetInfo, shearAt, SHEAR, shearOf, maxShear, richAt, plume, fly, VT_DEP, VT_APP, PERF, perfT, perfThr, perfGrad, climbPath, QBANK, makeQuestion, rng, w180, w360 };
