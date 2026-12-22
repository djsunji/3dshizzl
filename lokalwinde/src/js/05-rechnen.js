// Rechenkern des Modells «Local Winds & Turbulence» (auch mit node prüfbar, siehe ../pruefen.js): Tagesgang von Sonne und Temperatur,
// Land- und Seewind als geschlossene Zirkulation, Hang- und Talwind, Thermik, allgemeiner Wind in der Reibungsschicht, Wirbel hinter
// Hallen, Turbulenzflüge mit Lastvielfachem, Übungsfragen.
// Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden (Nord = −z). Das Meer liegt im Osten. Höhen in ft über Meer; Höhen werden im
// Bild doppelt so hoch gezeichnet (VX), damit die flachen Schichten sichtbar sind. Uhrzeiten sind Ortszeit im Sommer.
const FTK = 0.0003048, VX = 2, Y0 = 0.392, D2R = Math.PI / 180, KMH = 1.852;
const w360 = a => ((a % 360) + 360) % 360, w180 = a => { const b = w360(a); return b > 180 ? b - 360 : b; };
const clampN = (v, a, b) => Math.max(a, Math.min(b, v)), mixN = (a, b, u) => a + (b - a) * u;
const ss = (a, b, x) => { const u = clampN((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const hh = h => ((h % 24) + 24) % 24;
function rng(s) { s = (s % 2147483646) + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

/* ---------- Gelände: Grundmasse, die Bild und Rechnung teilen ---------- */
// Flugplatz: Piste 09/27, 2,600 m, genau Ost-West. THR_FT gehört zum gezeichneten Mass (THR_FT · FTK = Bildhöhe der Piste).
const THR_FT = 1400, RWY_LEN = 2.6, RWY_TRK = 270, THR = { x: RWY_LEN / 2, z: 0 }, THR27 = THR, THR09 = { x: -RWY_LEN / 2, z: 0 };
const FIELD_Y = THR_FT * FTK, FIELD_FT = (FIELD_Y - Y0) / (FTK * VX);      // Platzhöhe rund 57 ft
function rwyDist(x, z) { return Math.hypot(x - clampN(x, THR09.x, THR27.x), z); }
// Küste: x der Uferlinie; im Shader (24-natur.js) steht dieselbe Formel
const coastX = z => 9 + 0.7 * Math.sin(z * 0.31 + 0.6) + 0.35 * Math.sin(z * 0.77 + 2) + 0.12 * Math.sin(z * 2.1) + 3 * Math.sin(z * 0.045);

/* ---------- Sonne und Temperatur ---------- */
const SUNRISE = 5.8, SUNSET = 20.2, NOON = 13, LAT = 43 * D2R, DEC = 18 * D2R;
function sunAt(h) {   // Richtung zur Sonne: x Ost, y oben, z Süd
  const H = (h - NOON) / 24 * 2 * Math.PI, sl = Math.sin(LAT), cl = Math.cos(LAT), sd = Math.sin(DEC), cd = Math.cos(DEC);
  return { x: -cd * Math.sin(H), y: sl * sd + cl * cd * Math.cos(H), z: -(cl * sd - sl * cd * Math.cos(H)) };
}
const T_MIN = 15, T_MAX = 28, T_SEA = 20;
function tLand(h) {   // tiefste Temperatur kurz nach Sonnenaufgang, höchste um 15:30
  h = hh(h); const a = 6.3, b = 15.5;
  if (h >= a && h <= b) return mixN(T_MIN, T_MAX, 0.5 - 0.5 * Math.cos((h - a) / (b - a) * Math.PI));
  const u = (h > b ? h - b : h + 24 - b) / (24 - b + a); return mixN(T_MAX, T_MIN, ss(0, 0.62, u) * 0.86 + 0.14 * u);
}
const tSea = h => T_SEA + 0.4 * Math.sin((hh(h) - 11) / 24 * 2 * Math.PI);
const DEW = 16;                                                             // Taupunkt über Land
const cloudBase = h => Math.max(0, (tLand(h) - DEW) * 400);                   // ft: 400 ft je °C Spread

/* ---------- Allgemeiner Wind in der Reibungsschicht ---------- */
// mix(h): 0 in der Nacht (Inversion, Boden abgekoppelt), 1 am Nachmittag (gut durchmischt)
const mixing = h => { h = hh(h); return ss(7.5, 11.5, h) * (1 - ss(17.5, 21, h)); };
function genWind(ft, h, wd, ws, sea) {   // ft über Grund
  const m = sea ? 0.8 : mixing(h), s = sea ? 0.7 : mixN(0.25, 0.6, m), back = sea ? 10 : mixN(45, 25, m), top = mixN(1000, 2000, m), f = Math.sqrt(clampN(ft / top, 0, 1));
  const jet = sea ? 0 : 0.45 * (1 - m) * Math.exp(-Math.pow((ft - 1100) / 420, 2));
  return { wd: w360(wd - back * (1 - f)), ws: ws * (s + (1 - s) * f + jet) };
}
const inversionTop = h => 1000 * (1 - mixing(h));

/* ---------- Land- und Seewind ---------- */
// offshore: Anteil des allgemeinen Winds vom Land aufs Meer (kt, West = positiv). Ab etwa 7 kt bremst er die Front, um 12 kt bleibt sie an der Küste.
const offshore = (wd, ws) => -ws * Math.sin(wd * D2R);
// ein starker allgemeiner Wind aus jeder Richtung (ab etwa 14 kt) lässt keine eigene Zirkulation zu
function seaCell(h, off, ws) {
  h = hh(h); off = off || 0; const hold = Math.max(ss(6, 12, off), ss(13, 20, ws || 0)), late = clampN((off - 4) * 0.12, 0, 2), on = 9.8 + late;
  const U = 13 * ss(on, 14.5 + late, h) * (1 - ss(17.5, 20.6, h)) * (1 - 0.9 * hold);
  const D = -2 + (h > on ? 19 * Math.pow(clampN((h - on) / 6.4, 0, 1), 0.85) : 0) * (1 - hold);
  if (U > 0.05) return { on: 'sea', U, D, L: 14, Z: 3 * (900 + 900 * ss(10, 15, h)), veer: 45 * ss(11, 18, h) };
  const V = (1 - ss(10, 18, ws || 0)) * 5 * (h > 12 ? ss(22, 25.5, h) : 1 - ss(6.5, 9, h)); if (V > 0.05) return { on: 'land', U: -V, D: 9, L: 7, Z: 3 * 450, veer: 0 };
  return { on: '', U: 0, D: -2, L: 10, Z: 2700, veer: 0 };
}
// Stromfunktion: A(d) steigt auf See langsam an und fällt an der Front rasch ab, F(η) hat unten den Seewind und darüber den schwächeren
// Rückstrom. d: Abstand von der Küste ins Land (km). u: kt landeinwärts, w: kt aufwärts, cool: Anteil Meeresluft
const FT0 = 0.65;                                                             // Breite der Front (km)
function cellAt(C, d, ft) {
  const z = ft / C.Z; if (!C.U || z >= 1 || z < 0) return { u: 0, w: 0, cool: 0 };
  const a0 = -C.L, a1 = Math.min(-1, C.D - 1), A = ss(a0, a1, d) * (1 - ss(C.D - FT0, C.D + FT0, d)), e = 0.01, B = q => ss(a0, a1, q) * (1 - ss(C.D - FT0, C.D + FT0, q));
  const dA = (B(d + e) - B(d - e)) / (2 * e), F = z * (1 - z) * (1 - z), g = (1 - z) * (1 - 3 * z);
  const head = 1 + 0.45 * Math.exp(-Math.pow((d - C.D + 1.1) / 0.9, 2)), top = C.Z / 3 * head;
  return { u: C.U * A * g, w: -C.U * dA * F * C.Z * FTK, cool: C.on === 'sea' ? (1 - ss(top * 0.85, top * 1.1, ft)) * (1 - ss(C.D - 0.25, C.D + 0.25, d - 0.5 * ft / C.Z)) : 0 };
}
/* ---------- Wind am Flugplatz (Boden) ---------- */
function vec(wd, ws) { return { x: -Math.sin(wd * D2R) * ws, z: Math.cos(wd * D2R) * ws }; }   // Wind aus wd als Bewegung
function toWind(x, z) { return { ws: Math.hypot(x, z), wd: w360(Math.atan2(-x, z) / D2R) }; }
function cellVec(C, u) { const a = (C.U > 0 ? C.veer : 0) * D2R; return { x: -u * Math.cos(a), z: -u * Math.sin(a) }; }   // rechtsdrehend: aus Ost, später aus Südost
function fieldWind(h, wd, ws) {
  const C = seaCell(h, offshore(wd, ws), ws), c = cellAt(C, coastX(0), 30), q = cellVec(C, c.u), g = genWind(30, h, wd, ws * (1 - 0.7 * c.cool)), v = vec(g.wd, g.ws), r = toWind(q.x + v.x, q.z + v.z);
  return { ...r, gust: Math.round(r.ws * (1 + 0.6 * mixing(h) + 0.1)), cool: c.cool, sea: c.cool > 0.5 };
}
const runwayFor = w => Math.cos((w.wd - 90) * D2R) * w.ws > 0 ? '09' : '27';
const headOn = (rwy, wd, ws) => ws * Math.cos((wd - rwy) * D2R), crossOn = (rwy, wd, ws) => ws * Math.sin((wd - rwy) * D2R);

/* ---------- Berge ---------- */
const slopeUp = h => { h = hh(h); return 7 * ss(7.5, 12, h) * (1 - ss(16.5, 19, h)); };               // Hangaufwind (kt)
const slopeDn = h => { h = hh(h); return 4 * (h > 12 ? ss(18.8, 21, h) : 1 - ss(6.5, 8, h)); };        // Hangabwind (kt)
const valleyU = h => { h = hh(h); return 12 * ss(10.5, 14.5, h) * (1 - ss(18, 21, h)) - 7 * (h > 12 ? ss(21.8, 25, h) : 1 - ss(7, 9.5, h)); };   // + talauf
// Kaltluftsee und Talnebel: 0 … 1
const coldPool = h => { h = hh(h); return h > 12 ? ss(20.5, 27, h) : mixN(0.55, 1, ss(0, 5, h)) * (1 - ss(8, 10, h)); };
// Talenge: Wind × Verhältnis der Querschnitte (Kontinuität), im Modell höchstens doppelt
const narrows = (w, w0) => clampN(Math.pow(w0 / w, 0.7), 0.8, 2.1);

/* ---------- Thermik ---------- */
const thermW = h => { h = hh(h); return 650 * ss(8.5, 13.5, h) * (1 - ss(16.5, 19.5, h)); };            // ft/min im Kern
const thermTop = h => { h = hh(h); return Math.max(300, Math.min(cloudBase(h) + 100, 5200 * ss(7.5, 13, h))) * (1 - 0.6 * ss(18, 20.5, h)); };
const hasCu = h => { h = hh(h); return ss(10.3, 12, h) * (1 - ss(18, 19.8, h)); };
const plume = (r, R) => { const q = (r / R) * (r / R); return Math.exp(-q * 1.6) - 0.28 * Math.exp(-Math.pow(r / R - 1.7, 2) * 3); };   // Aufwind innen, Sinken aussen

/* ---------- Turbulenz ---------- */
// Lastvielfaches einer Böe (Pratt): Δn = K · U · V · a / (498 · W/S), C172S bei 2,550 lb
const WS_LB = 2550 / 174, LIFT_A = 4.6, KG = 0.62, VA = 105, VNO = 129, VS1 = 48;
const gustG = (fps, kias) => KG * fps * kias * LIFT_A / (498 * WS_LB);
const SEV = [[0.15, 'Smooth', '#38bdf8'], [0.5, 'Light', '#22c55e'], [1.0, 'Moderate', '#f59e0b'], [9, 'Severe', '#ef4444']];
const sevOf = dn => SEV.find(s => dn < s[0]);
// Wirbel hinter einem Hindernis der Höhe H im Abstand s (gleiche Einheit), y Höhe: Windverlust 0 … 1 und Unruhe 0 … 1
function wake(s, y, off, H, W) {
  if (s < -1 * H) return { def: 0, tu: 0 }; const n = s / H, top = H * (1.1 + 0.09 * Math.max(0, n)), lat = 1 - ss(W * 0.5, W * 0.5 + H * (0.6 + 0.12 * Math.max(0, n)), Math.abs(off)), v = 1 - ss(top * 0.6, top * 1.5, y);
  const fall = n < 2 ? ss(-1, 1, n) : Math.exp(-(n - 2) / 14); return { def: 0.75 * fall * lat * v, tu: fall * lat * v };
}
const HANGAR = { h: 0.0186, x0: -0.98, x1: -0.66, z: -0.292 };                 // drei Hallen nördlich der Piste, 18.6 m hoch
// ruhiges Rauschen aus Sinuswellen
function wobble(t, seed, f) { let s = 0; for (let k = 0; k < 4; k++) s += Math.sin(t * f * (1 + k * 0.83) * 2 * Math.PI + seed * (k + 1) * 2.39) / (1 + k * 0.45); return s / 2.1; }

/* ---------- Flüge durch die unruhige Luft (Cessna 172S) ---------- */
// Jeder Flug: X, Z, FT (Bildhöhe Y separat, YD), HDG, IAS, W (ft/s), N (Lastvielfaches), GU (Wind längs), PH
const RIDES = { cross: 'Across the plain', front: 'Through the sea breeze front', app: 'Approach behind the hangars', jet: 'Take-off at dawn', demo: 'Turbulence scale' };
const RDT = 0.1;
const THERMALS = [[-4.6, -9.6, 0.5, 'field'], [-2.4, -6.9, 0.45, 'town'], [1.2, -5.0, 0.5, 'town'], [3.9, -3.2, 0.5, 'town'], [-6.3, -4.4, 0.45, 'field'], [-8.2, -7.6, 0.5, 'field'], [0.3, -11.2, 0.5, 'field'], [3.6, -12.4, 0.5, 'field'], [5.6, -9.6, 0.45, 'town'], [-3.4, -13.4, 0.5, 'town'], [-6.4, -12.6, 0.5, 'field'], [6.2, -5.6, 0.45, 'field'], [-5.2, -1.6, 0.42, 'town'], [1.4, -15.0, 0.5, 'field']];
const LAKE = { x: 2.2, z: -8.2, a: 1.25, b: 0.62, rot: 0.35, y: 0.402 };
function thermAt(x, z, ft, h, off, ws) {   // ft/min, ohne Aufwind in der Meeresluft
  const k = thermW(h), top = thermTop(h); if (k < 5 || ft > top * 1.15) return 0; let s = 0;
  const C = seaCell(h, off || 0, ws), cool = cellAt(C, coastX(z) - x, Math.min(ft, 300)).cool;
  for (const t of THERMALS) { const r = Math.hypot(x - t[0], z - t[1]); if (r < t[2] * 3) s += plume(r, t[2]); }
  const v = ss(0, 0.25, ft / top) * (1 - ss(0.9, 1.12, ft / top)); return s * k * (0.35 + 0.65 * v) * (1 - ss(1.02, 1.15, ft / top)) * (1 - 0.92 * cool);
}
function ride(kind, o) {
  o = Object.assign({ h: 14, wd: 270, ws: 4, alt: 2000, ias: 105, sev: 1, seed: 3 }, o);
  const R = { kind, T: [], X: [], Z: [], FT: [], YD: [], HDG: [], IAS: [], W: [], N: [], GU: [], GRD: [], PH: [], BANK: [] }, off = offshore(o.wd, o.ws), end = { cross: 200, front: 130, app: 62, jet: 130, demo: 40 }[kind];
  const C = seaCell(o.h, off, o.ws); let x, z, hdg = 90, ft = o.alt, ias = o.ias, yd = null, dFT = 0, vz = 0;
  if (kind === 'cross') { const dx = 9.2, dz = -8.6, L = Math.hypot(dx, dz); hdg = w360(Math.atan2(dx, -dz) / D2R); x = -6.9; z = -2.9; R.dir = { x: dx / L, z: dz / L }; }
  if (kind === 'front') { hdg = 270; z = -4.2; x = coastX(z) - C.D + 3.2; }
  if (kind === 'app') { hdg = 90; z = 0; ias = 65; }
  if (kind === 'jet') { hdg = 90; z = 0; x = THR09.x + 0.35; ias = 0; ft = FIELD_FT; }
  if (kind === 'demo') { hdg = 80; x = -4; z = -8; ft = 3000; }
  let gPrev = 0;
  for (let i = 0; i <= end / RDT; i++) {
    const t = i * RDT; let w = 0, gu = 0, tas = ias * (1 + 0.02 * ft / 1000), ph = kind, grd = false, climb = 0, bank = 0;
    if (kind === 'cross' || kind === 'demo' || kind === 'front') {
      const v = tas * KMH / 3600 * RDT * (kind === 'cross' ? 1.15 : 1); x += Math.sin(hdg * D2R) * v; z -= Math.cos(hdg * D2R) * v;
      if (kind === 'demo') { w = o.sev * (wobble(t, o.seed, 0.55) * 7.2 + wobble(t, o.seed + 7, 1.3) * 3.4); }
      else {
        const top = thermTop(o.h), th = thermAt(x, z, ft, o.h, off, o.ws), q = 1 - ss(0.98, 1.08, ft / top); w = th / 60 * 1.5 + q * thermW(o.h) / 650 * (wobble(t, 5, 0.5) * 5.4 + wobble(t, 11, 1.4) * 2.6) * (1 - 0.85 * cellAt(C, coastX(z) - x, ft).cool);
        if (kind === 'front') { const s = coastX(z) - x - C.D, k = Math.exp(-Math.pow(s / 0.45, 2)) * (ft < C.Z / 3 * 1.8 ? 1 : 0.15) * C.U / 13; w += k * (9 + 8 * wobble(t, 3, 0.7)); ph = s < -0.6 ? 'cool' : s < 0.6 ? 'line' : 'warm'; const c = cellAt(C, coastX(z) - x, ft); gu = c.u * 1.0; }
      }
      const vv = (kind === 'demo' ? 0.2 : 0.35) * w; vz += (vv - vz) * 0.03; dFT += vz * RDT - dFT * 0.004; bank = wobble(t, 21, 0.3) * Math.min(14, Math.abs(w) * 1.1);
      yd = null;
    } else if (kind === 'app') {
      // 3°, Aufsetzpunkt 330 m hinter der Schwelle 09; Höhen hier im wahren Massstab gezeichnet
      const g0 = genWind(100, o.h, o.wd, o.ws), hw = headOn(90, g0.wd, g0.ws), gs = 68 - hw, xT = THR09.x + 0.33, d = (end - 9 - t) * gs * KMH / 3600; x = xT - d;
      const agl = d > 0 ? d * Math.tan(3 * D2R) : 0; ft = FIELD_FT + agl / FTK; yd = FIELD_Y + agl + 0.0012;
      const xw = Math.abs(crossOn(90, g0.wd, g0.ws)), north = Math.cos(o.wd * D2R) > 0.3, W = wake(-HANGAR.z, agl, x - (HANGAR.x0 + HANGAR.x1) / 2, HANGAR.h, HANGAR.x1 - HANGAR.x0), k = north ? W.tu : 0, air = 0.12 + 0.3 * mixing(o.h) * Math.min(1, g0.ws / 15);
      w = xw * (k * 3.6 + air * 0.9) * (wobble(t, 4, 0.8) * 0.75 + wobble(t, 9, 1.9) * 0.4); gu = -xw * W.def * (north ? 1 : 0); ph = d <= 0 ? 'land' : k > 0.25 ? 'wake' : 'final';
      ias = d > 0 ? 65 + xw * (k * 0.5 + 0.08) * wobble(t, 15, 0.5) : Math.max(0, 62 + d * 1000 / 7); if (d < 0) { w = 0; } bank = d > 0 ? -xw * 0.35 + xw * k * wobble(t, 6, 0.45) * 0.9 : 0; grd = d <= 0;
    } else {   // jet: Rollen, Steigen durch die Inversion mit Windsprung
      const roll = 21; if (t < roll) { ias = 58 * t / roll * 1.0; x += ias * KMH / 3600 * RDT; ph = 'roll'; grd = true; }
      else {
        const agl = ft - FIELD_FT, a = genWind(agl, o.h, o.wd, o.ws), b = genWind(agl + 40, o.h, o.wd, o.ws), hw = headOn(90, a.wd, a.ws), dh = headOn(90, b.wd, b.ws) - hw, roc = 720 * (1 + clampN((ias - 74) * 0.03, -0.7, 0.4));
        ft += roc / 60 * RDT; gu = hw; ias += dh * roc / 60 * RDT / 40 - (ias - 74) * 0.012 * 1; const inv = Math.exp(-Math.pow((agl - 650) / 420, 2)); w = inv * (1 - mixing(o.h)) * o.ws / 20 * (wobble(t, 8, 0.6) * 9 + wobble(t, 2, 1.5) * 4); x += (ias - hw) * KMH / 3600 * RDT; ph = agl < 200 ? 'climb' : agl < 1250 ? 'shear' : 'above';
      }
    }
    const lp = gPrev + (w - gPrev) * 0.55; gPrev = lp; const dn = grd ? 0 : gustG(lp, Math.max(40, ias)), F = ft + (kind === 'app' || kind === 'jet' ? 0 : dFT);
    R.T.push(t); R.X.push(x); R.Z.push(z); R.FT.push(F); R.YD.push(yd === null ? Y0 + F * FTK * VX : yd); R.HDG.push(hdg); R.IAS.push(ias); R.W.push(w); R.N.push(1 + dn); R.GU.push(gu); R.GRD.push(grd); R.PH.push(ph); R.BANK.push(bank);
  }
  R.max = Math.max(...R.N.map(n => Math.abs(n - 1))); return R;
}
// Stärke der letzten 4 Sekunden
function sevAt(R, i) { let m = 0; for (let k = Math.max(0, i - 40); k <= i; k++) m = Math.max(m, Math.abs(R.N[k] - 1)); return m; }

/* ---------- Fragen: [Thema, Frage, Antworten (erste ist richtig), Begründung] ---------- */
const QBANK = [
  ['coast', 'On a clear summer day with little general wind, when is the sea breeze strongest?', ['In the afternoon, about 14:00 to 17:00', 'At sunrise', 'Around midnight', 'Just after sunset'], 'The sea breeze follows the temperature difference between land and sea, which is greatest in the afternoon.'],
  ['coast', 'What causes the sea breeze?', ['The land heats up faster than the sea', 'The sea heats up faster than the land', 'The tide', 'The rotation of the Earth'], 'Warm air over land expands. Pressure falls at the surface over land, and cooler sea air flows in.'],
  ['coast', 'Where is the surface pressure lower during a sea breeze?', ['Over the land', 'Over the sea', 'It is equal everywhere', 'Exactly at the coastline'], 'Air flows out aloft over the land, so the pressure at the surface falls there. The surface wind blows from high to low.'],
  ['coast', 'Compared with the sea breeze, the land breeze is …', ['weaker and shallower', 'stronger and deeper', 'equal in strength', 'stronger but shallower'], 'The temperature difference is smaller at night, and stable air over land keeps the flow shallow.'],
  ['coast', 'Which direction does a land breeze blow?', ['From the land to the sea, at night', 'From the sea to the land, at night', 'From the land to the sea, in the afternoon', 'Along the coast all day'], 'At night the land is cooler than the sea, so the circulation reverses.'],
  ['coast', 'A runway 09/27 lies near the coast, with the sea to the east. Morning wind 260°/4 kt. What do you expect in the afternoon?', ['Easterly wind, runway 09', 'Westerly wind, runway 27', 'No wind', 'Northerly wind, crosswind'], 'The sea breeze blows from the sea, here from the east.'],
  ['coast', 'What do you notice when a sea breeze front passes the airfield?', ['A sudden wind shift and a drop in temperature', 'A sudden rise in temperature', 'Heavy rain for hours', 'Nothing at the surface'], 'Behind the front lies cool, moist sea air, and the wind blows from the sea.'],
  ['coast', 'In the northern hemisphere, the sea breeze during the day …', ['veers, until it blows partly along the coast', 'backs, until it blows partly along the coast', 'keeps its direction', 'turns to blow offshore by noon'], 'The Coriolis force acts to the right of the flow. The longer the breeze blows, the more it veers.'],
  ['coast', 'Where do you expect a line of cumulus on a sea breeze day?', ['Along the sea breeze front, over land', 'Over the cool sea', 'Exactly over the beach all day', 'In the return flow above 5,000 ft'], 'The cool air lifts the warm land air at the front. The sea and the air behind the front stay mostly clear.'],
  ['coast', 'Which general wind can stop a sea breeze from coming inland?', ['A strong offshore wind', 'A calm', 'A light onshore wind', 'A light wind along the coast'], 'A strong wind from the land holds the front at the coast or offshore.'],
  ['mount', 'An anabatic wind blows …', ['up a slope heated by the sun', 'down a slope cooled at night', 'from sea to land', 'down from a glacier'], 'Anabatic = upwards. The warm air next to the slope rises along it.'],
  ['mount', 'A katabatic wind is caused by …', ['cooling of the air on a slope', 'heating of the valley floor', 'the wind above the summits', 'a warm front'], 'Cooled air is denser and drains down the slope.'],
  ['mount', 'Clear summer afternoon, weak general wind. The wind on the valley floor blows …', ['up the valley', 'down the valley', 'across the valley', 'not at all'], 'Valley wind: from the valley up towards the mountains, by day.'],
  ['mount', 'The mountain wind blows …', ['down the valley at night', 'up the valley at night', 'down the valley in the afternoon', 'up the slope in the morning'], 'Local winds are named after where they come from: the mountain wind comes from the mountains.'],
  ['mount', 'Which wind is normally stronger?', ['The valley wind by day', 'The mountain wind at night', 'Both are equal', 'It depends on the season only'], 'Solar heating by day drives a deeper and stronger flow than cooling at night.'],
  ['mount', 'Why is the risk of fog high on a valley floor in the early morning?', ['Cold air drains down and collects there', 'Warm air rises there', 'The valley wind is strongest', 'The pressure is lowest'], 'Katabatic flow fills the valley with cold air. If it cools to its dew point, fog forms.'],
  ['mount', 'The wind blows through a narrowing valley. In the narrow part …', ['speed rises and static pressure falls', 'speed falls and static pressure rises', 'speed and pressure rise', 'nothing changes'], 'Venturi effect: the same air has to pass a smaller section, so it flows faster, and the static pressure falls.'],
  ['mount', 'In a strong Venturi flow your altimeter, set to the QNH of the region, may …', ['over-read', 'under-read', 'stay exact', 'show zero'], 'The local pressure is lower, so the altimeter shows too much: you are lower than indicated.'],
  ['therm', 'Over which surface does the strongest thermal form on a sunny day?', ['A dry ploughed field or a town', 'A lake', 'A wet meadow', 'Dense forest at noon'], 'Dry, dark or built-up ground heats up most. Water and moist ground heat up slowly.'],
  ['therm', 'You cruise at 2,000 ft below fair-weather cumulus in bumpy air. What helps?', ['Climb above the cloud tops', 'Descend to 1,000 ft', 'Accelerate', 'Fly directly under the clouds'], 'Convective turbulence reaches from the ground to the cloud tops. Above them the air is mostly smooth.'],
  ['therm', 'When is thermal turbulence strongest?', ['In the early afternoon', 'Before sunrise', 'At midnight', 'One hour after sunset'], 'The ground is then warmest and the lower atmosphere most unstable.'],
  ['therm', 'On final you cross a hot ploughed field, then a cool lake. How does the aircraft react?', ['First pushed above, then drawn below the glide path', 'First below, then above', 'It stays on the glide path', 'It rolls left, then right'], 'Air rises over the warm field and sinks over the cool water.'],
  ['ground', 'Typical change of the surface wind from night to early afternoon (northern hemisphere, no fronts)?', ['It veers and gets stronger', 'It backs and gets stronger', 'It veers and gets weaker', 'It backs and gets weaker'], 'By day, mixing brings down the stronger and veered wind from above.'],
  ['ground', 'After sunset the surface wind over land normally …', ['backs and gets weaker', 'veers and gets stronger', 'veers and gets weaker', 'keeps its strength'], 'The inversion cuts the surface off from the wind above, and friction turns it towards lower pressure.'],
  ['ground', 'Where is the nocturnal low-level jet found?', ['Near the top of the surface inversion', 'At the tropopause', 'At 10 ft above the ground', 'Inside a thermal'], 'Above the inversion the air no longer feels friction and speeds up, often around 1,000 ft.'],
  ['ground', 'You climb through a surface inversion into a suddenly stronger tailwind. What happens first?', ['Airspeed and climb performance drop', 'Airspeed rises', 'Nothing changes', 'The aircraft climbs better'], 'By inertia the ground speed stays for a moment. More tailwind means less airspeed.'],
  ['ground', 'Compared with land, the surface wind over the sea is …', ['stronger and less backed', 'weaker and more backed', 'stronger and more backed', 'weaker and less backed'], 'There is less friction over the sea: about 70 % of the 2,000 ft wind and 10° backed, against about 50 % and 30° over land.'],
  ['turb', 'Mechanical turbulence is caused by …', ['wind over obstacles and rough ground', 'heating of the ground', 'cooling of the ground', 'the exhaust of aircraft'], 'Friction and obstacles break the flow up into eddies. More wind and rougher ground give more turbulence.'],
  ['turb', 'Severe turbulence means changes of the accelerometer reading of more than …', ['1.0 g', '0.2 g', '0.5 g', '2.5 g'], 'ICAO: moderate 0.5 to 1.0 g, severe more than 1.0 g, measured at the centre of gravity.'],
  ['turb', 'The best speed in severe turbulence in a light aircraft is …', ['at or below VA, with a constant attitude', 'VNE', 'just above the stall speed', 'VNO plus 10 kt'], 'At or below VA the wing stalls before the limit load is exceeded. Keep a margin to the stall.'],
  ['turb', 'At half the speed, the same sharp gust gives about …', ['half the load change', 'twice the load change', 'the same load change', 'a quarter of the load change'], 'The load change from a sharp gust grows in proportion to the airspeed.'],
  ['turb', 'A METAR shows 18015G27KT. What does G27 mean?', ['Gusts of 27 kt, at least 10 kt above the mean', 'Ground wind 27 kt', 'Mean wind of 27 kt', 'Gusts 27 kt above the mean'], 'The gust group is given when the maximum exceeds the 10-minute mean by 10 kt or more.'],
  ['turb', 'The difference between a gust and a squall is …', ['a squall lasts for minutes, a gust only seconds', 'a gust lasts longer', 'a squall is weaker', 'they are the same'], 'A squall is a sudden increase that lasts at least one minute. A gust is over in seconds.'],
  ['turb', 'Where is turbulence most likely on a windy day at an airfield?', ['Downwind of hangars and trees', 'Upwind of the hangars', 'High above the hangars', 'In the middle of the apron only'], 'Eddies form in the lee and drift with the wind, often over the runway.'],
];
function makeQuestion(R, type, last) {
  const pool = QBANK.filter(q => (!type || q[0] === type) && q[1] !== last), q = pool[Math.floor(R() * pool.length)], a = q[2].slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return { type: q[0], q: q[1], a, c: a.indexOf(q[2][0]), why: q[3] };
}
if (typeof module !== 'undefined' && module.exports) module.exports = { FTK, VX, Y0, FIELD_FT, FIELD_Y, coastX, sunAt, SUNRISE, SUNSET, tLand, tSea, cloudBase, mixing, genWind, offshore, seaCell, cellAt, fieldWind, runwayFor, headOn, crossOn, slopeUp, slopeDn, valleyU, coldPool, narrows, thermW, thermTop, hasCu, thermAt, THERMALS, LAKE, gustG, sevOf, wake, ride, RIDES, sevAt, QBANK, makeQuestion, rng, w180, w360 };
