// Rechenkern ohne Bild (auch mit node prüfbar, siehe pruefen.js): Atmosphäre, Leistungsbedarf und -angebot, Flugwege als Zeitreihe.
// Der Hubschrauber ist ein Massenpunkt mit Rotorschub. Der «Pilot» verlangt Beschleunigungen; reicht die Leistung nicht, sinkt der Schub
// und damit der Flugweg. Kurz hilft die Drehenergie des Rotors (NR fällt). So entstehen Durchsacken, Startabbruch und Steigflug von selbst.
// Masse und Leistungen: veröffentlichte Werte des BK117 D-3 (H145) und AS350 B3e (H125); Entscheidungspunkte, Geschwindigkeiten und der
// Leistungsbedarf sind Lehrwerte, keine Werte aus dem Flughandbuch.
// Koordinaten: x in Startrichtung (m), h Kufen über der Startfläche (m), u und w Geschwindigkeit über Grund (m/s).
const G = 9.81, RHO0 = 1.225, KTM = 0.514444, FTM = 0.3048;
const clampR = (v, a, b) => Math.max(a, Math.min(b, v)), lerpR = (a, b, t) => a + (b - a) * t;
const HELI = {
  h145: { n: 'H145', R: 5.4, om: 40.1, J: 2300, prof: 137, kap: 1.12, f: 1.05, mtom: 3800, m0: 3500, D: 13.64, y0: 3.3, two: true,
    gear: { aeo: 838, mcp: 653, o30: 662, o2: 574, oc: 441 }, eng: { aeo: 667, mcp: 575, o30: 800, o2: 775, oc: 710 } },   // kW; aeo und mcp: Getriebe für beide zusammen, Triebwerk je eines
  h125: { n: 'H125', R: 5.35, om: 40.8, J: 1500, prof: 108, kap: 1.16, f: 1.05, mtom: 2370, m0: 2100, D: 12.94, y0: 3.1, two: false,
    gear: { aeo: 500, mcp: 466 }, eng: { aeo: 632, mcp: 543 } },
};
const VTOSS = 45, VY = 65, H35 = 35 * FTM, H15 = 15 * FTM, H200 = 200 * FTM, H1000 = 1000 * FTM;

/* ---------- Atmosphäre ---------- */
function atmo(pa, oat) {
  const de = Math.pow(1 - 6.87559e-6 * pa, 5.25588), th = (oat + 273.15) / 288.15, sig = de / th;
  return { pa, oat, de, th, sig, rho: RHO0 * sig, da: (1 - Math.pow(sig, 1 / 4.25588)) / 6.87559e-6, isa: 15 - 1.98 * pa / 1000 };
}
/* Grenzleistung (kW) je Einstufung: Getriebe oder Triebwerk (fällt mit Dichte und Temperatur) */
function pLim(H, at, r) {
  const k = Math.min(1.12, at.de * Math.pow(at.th, -1.9)), two = H.two && (r === 'aeo' || r === 'mcp') ? 2 : 1;
  return Math.min(H.gear[r], H.eng[r] * k * two);
}
/* Bodeneffekt: Anteil der induzierten Leistung. ge = Höhe über dem Boden unter dem Rotor; schwindet mit der Fahrt */
function geK(H, ge, ua, vh) { const z = Math.max(0, ge) + H.y0, q = Math.min(0.42, Math.pow(H.R / (4 * z), 2) * 3.4); return 1 - q / (1 + Math.pow(ua / vh, 2)); }
/* Leistungsbedarf (kW) für Schub nach vorn X und nach oben Z (N) bei Luftgeschwindigkeit ua und Steigen w */
function pReq(H, at, X, Z, ua, w, ge, nr) {
  const n = (nr === undefined ? 100 : nr) / 100, Th = Math.max(50, Math.hypot(X, Z)), A = Math.PI * H.R * H.R, vh = Math.sqrt(Th / (2 * at.rho * A));
  const Vn = (X * ua + Z * w) / Th, Vt2 = Math.max(0, ua * ua + w * w - Vn * Vn); let vi = vh;
  for (let i = 0; i < 9; i++) vi = 0.5 * (vi + vh * vh / Math.sqrt(Vt2 + (Vn + vi) * (Vn + vi) + 0.02 * vh * vh));
  const cl = Th / (H.m0 * G) / (at.sig * n * n);      // Blattbelastung: in dünner Luft und bei tiefer Drehzahl brauchen die Blätter mehr Anstellwinkel
  const prof = H.prof * at.sig * n * n * n * (0.6 + 0.4 * Math.min(4, cl * cl)) * (1 + 4.65 * Math.pow(ua / (H.om * H.R * n), 2)), ind = H.kap * Th * vi * geK(H, ge, ua, vh) / 1000 / Math.max(0.7, n);
  return { sum: prof + ind + Th * Vn / 1000 + 14 * n * n * n + 0.04 * ind, prof, ind, axial: Th * Vn / 1000 };
}
const drag = (H, at, ua) => 0.5 * at.rho * H.f * ua * Math.abs(ua);
/* Gleichgewicht: Leistung im Horizontalflug, Steigen (m/s) bei gegebener Leistung */
function pLevel(H, at, m, ua, w, ge) { return pReq(H, at, drag(H, at, ua), m * G, ua, w || 0, ge === undefined ? 99 : ge).sum; }
function climbAt(H, at, m, ua, P) { let a = -30, b = 25; for (let i = 0; i < 40; i++) { const c = (a + b) / 2; if (pLevel(H, at, m, ua, c) > P) b = c; else a = c; } return (a + b) / 2; }
const FPM = 196.85;
/* Steigen auf einem Triebwerk (ft/min): erster Abschnitt VTOSS mit 2-Minuten-Leistung, zweiter VY mit Dauerleistung */
function seg1(m, pa, oat) { const H = HELI.h145, at = atmo(pa + 200, oat - 0.4); return climbAt(H, at, m, VTOSS * KTM / Math.sqrt(at.sig), pLim(H, at, 'o2')) * FPM; }
function seg2(m, pa, oat) { const H = HELI.h145, at = atmo(pa + 1000, oat - 2); return climbAt(H, at, m, VY * KTM / Math.sqrt(at.sig), pLim(H, at, 'oc')) * FPM; }
const solveM = f => { let a = 1800, b = 6000; if (f(a) < 0) return a; for (let i = 0; i < 30; i++) { const c = (a + b) / 2; if (f(c) >= 0) a = c; else b = c; } return a; };
/* Grösste Massen: Schweben ohne und mit Bodeneffekt, beide Steigforderungen, WAT (die kleinste davon, höchstens MTOM) */
function hogeM(pa, oat, r) { const H = HELI.h145, at = atmo(pa, oat); return solveM(m => pLim(H, at, r || 'aeo') - pLevel(H, at, m, 0, 0)); }
function higeM(pa, oat, r) { const H = HELI.h145, at = atmo(pa, oat); return solveM(m => pLim(H, at, r || 'aeo') - pLevel(H, at, m, 0, 0, 1.5)); }
function watM(pa, oat) { const a = solveM(m => seg1(m, pa, oat) - 100), b = solveM(m => seg2(m, pa, oat) - 150); return { s1: a, s2: b, m: Math.min(a, b, HELI.h145.mtom), by: Math.min(a, b) > HELI.h145.mtom ? 'mtom' : a < b ? 's1' : 's2' }; }

/* ---------- Plätze und Verfahren ---------- */
// field: lange FATO am Flugplatz. pad: Landeplatz im Wald. deck: Dachlandeplatz, 32 m über der Strasse.
const SITES = {
  field: { n: 'Aerodrome', fato: [-20, 380], land: 60, below: 0, obst: [{ x: 960, h: 19, n: 'Trees' }, { x: 1520, h: 46, n: 'Crane' }] },
  pad: { n: 'Forest helipad', fato: [-13, 13], land: 0, below: 0, obst: [{ x: 45, h: 15, n: 'Trees' }, { x: 150, h: 18, n: 'Trees' }, { x: 420, h: 22, n: 'Power line' }] },
  deck: { n: 'Hospital roof', fato: [-13, 13], land: 0, below: 32, obst: [{ x: 330, h: -6, n: 'Buildings' }, { x: 900, h: 34, n: 'Tower block' }] },
};
// Entscheidungspunkte (Lehrwerte): Höhe über der Startfläche in ft, Fahrt in kt, Lage x (m)
const TDP = { field: { ft: 30, kt: 35 }, pad: { ft: 120, x: -16 }, deck: { ft: 40, x: -4 } };
const LDP = { field: { ft: 100, kt: 40, ang: 8 }, pad: { ft: 130, kt: 25, ang: 12 }, deck: { ft: 110, kt: 25, ang: 10 } };

/* ---------- Ein Flug ---------- */
// o: { heli, site, op: 'to' | 'ldg', cls: 1 | 2 | 3, mass, pa, oat, hw (Gegenwind kt), fail: null | Sekunden bezogen auf den Entscheidungspunkt
//      (0 = Ausfall wird genau am TDP oder LDP erkannt; negativ = früher), act: 'auto' | 'reject' | 'go', failT: absolute Zeit }
const PHN = { hover: 'Hover check', acc: 'Accelerating', back: 'Climbing backwards', vert: 'Vertical climb', dep: 'After the TDP', climb: 'Climb', fail: 'Engine failure', rej: 'Rejected take-off', go1: 'Continued: to VTOSS', go2: 'First segment', go3: 'Accelerating to VY', go4: 'Second segment', end: 'Level at 1,000 ft', app: 'Approach', dec: 'After the LDP', bal1: 'Balked landing', land: 'Landing', oland: 'One-engine landing', auto: 'Autorotation', flare: 'Flare', forced: 'Forced landing', stop: 'On the ground' };
function flySim(o) {
  o = Object.assign({ heli: 'h145', site: 'field', op: 'to', cls: 1, mass: 3500, pa: 0, oat: 15, hw: 0, fail: null, failT: null, act: 'auto' }, o);
  const H = HELI[o.heli], st = SITES[o.site], at0 = atmo(o.pa, o.oat), at = at0, m = o.mass, W = m * G, dt = 0.04, wind = o.hw * KTM, V1 = VTOSS * KTM, V2 = VY * KTM;
  const R = { o, T: [], X: [], H: [], U: [], W: [], NR: [], P: [], Q1: [], Q2: [], PT: [], PH: [], RT: [], dt, ev: {}, tFail: null, tRec: null, tDP: null };
  const ld = o.op === 'ldg', dp = ld ? LDP[o.site] : TDP[o.site], hd = dp.ft * FTM;
  let x = 0, h = 1.5, u = 0, w = 0, nr = 100, ph = 'hover', t = 0, tp = 0, fx = 0, cap = 0, sup = 0, th = 0, ground = false, failed = false, rec = false, tO = 0, hits = 0, vtd = 0;
  const p2 = o.cls > 1 && !ld, slope = Math.tan((dp.ang || 6) * Math.PI / 180);
  if (ld) { h = Math.max(105, hd * 2.6); u = V2 * 0.85 - wind; x = st.land - h / slope; w = -u * slope; ph = 'app'; }
  const H2 = H.two, tF0 = o.failT !== null ? o.failT : null, set = p => { if (ph !== p) { ph = p; tp = t; if (R.ev[p] === undefined) R.ev[p] = t; } };
  R.ev[ph] = 0;
  const ge = (X, Hh) => o.site === 'deck' && Math.abs(X) > 14 ? Hh + st.below : Hh;
  const atDP = () => ld ? h <= hd : o.site === 'field' ? h >= hd - 0.05 && (u + wind) * Math.sqrt(at.sig) >= dp.kt * KTM - 0.05 : h >= hd - 0.05;
  const onFato = X => X > st.fato[0] - 1 && X < st.fato[1] + 1;
  cap = pLim(H, at, 'aeo'); sup = pLevel(H, at, m, u + wind, w, ge(x, h));
  const tMax = 420;
  let rating = 'aeo', mode = '', preT = null;
  while (t < tMax) {
    const ua = u + wind, ias = ua * Math.sqrt(at.sig);
    /* Entscheidungspunkt und Triebwerksausfall */
    if (R.tDP === null && atDP() && !failed) { R.tDP = t; R.xDP = x; R.hDP = h; }
    if (R.tDP === null && atDP() && failed && ph !== 'rej') { R.tDP = t; R.xDP = x; R.hDP = h; }
    if (!failed && tF0 !== null && t >= tF0) { failed = true; R.tFail = t; R.xF = x; R.hF = h; R.uF = ua; tO = t; }
    if (failed && !rec && t >= R.tFail + 1) {
      rec = true; R.tRec = t; R.xR = x; R.hR = h;
      if (!H2) mode = 'auto'; else if (ld) mode = o.act === 'go' ? 'bal' : 'oland'; else mode = o.act === 'go' ? 'go' : o.act === 'forced' ? 'forced' : 'rej';
      if (mode === 'rej' && o.site !== 'field' && x > 9) mode = 'forced';      // zu spät: das Dach oder der Platz liegt schon hinter uns
      R.mode = mode; set(mode === 'go' ? 'go1' : mode === 'bal' ? 'bal1' : mode === 'auto' ? 'auto' : mode);
    }
    /* Wunsch des Piloten: Beschleunigung vorwärts ax, Steigen wd */
    let ax = 0, wd = 0, kw = 1.6, azLo = -5, axr = 5;
    const vto = u + wind;
    if (ground) { ax = -Math.sign(u) * Math.min(Math.abs(u) / dt, 2.2); wd = 0; }
    else if (ph === 'hover') { wd = (1.5 - h); ax = (0 - u); if (t - tp > 3) set(o.site === 'field' || p2 ? 'acc' : o.site === 'pad' ? 'back' : 'vert'); }
    else if (ph === 'acc') { const vD = dp.kt * KTM / Math.sqrt(at.sig), tg = p2 ? V2 : vD; ax = 1.7 * clampR((tg + 3 - vto) * 0.6, 0, 1); const hs = p2 ? 1.5 + Math.max(0, vto - 9) * 0.75 : 1.5 + Math.max(0, vto - 7) / (vD - 7) * (hd - 1.5 + 0.7); wd = (hs - h) * 1.1 + 0.2; if (p2 && vto > V1) set('dep'); else if (!p2 && R.tDP !== null) set('dep'); }
    else if (ph === 'back') { wd = 2.2 * clampR((h - 1) / 3, 0.3, 1); const xt = dp.x * Math.pow(clampR((h - 3) / (hd - 3), 0, 1), 0.9); ax = clampR((xt - x) * 0.35 - u * 1.1, -0.9, 0.9); if (R.tDP !== null) set('dep'); }
    else if (ph === 'vert') { wd = 1.6; const xt = dp.x * clampR((h - 1.5) / (hd - 1.5), 0, 1); ax = clampR((xt - x) * 0.5 - u * 1.3, -0.8, 0.8); if (R.tDP !== null) set('dep'); }
    else if (ph === 'dep') { ax = vto < V1 ? 2.3 : 1.3 * clampR((V2 - vto) * 0.5, -1, 1); wd = vto < V1 * 0.6 ? 0.6 : vto < V1 ? 2 : 5; if (vto > V2 - 1) set('climb'); }
    else if (ph === 'climb') { ax = clampR((V2 - vto) * 0.5, -1, 1); wd = h > H1000 - 12 ? (H1000 - h) * 0.4 : 6; if (h > H1000 - 1.5) set('end'); }
    else if (ph === 'end') { ax = clampR((V2 + 5 - vto) * 0.3, -1, 1); wd = (H1000 - h) * 0.5; if (t - tp > 6) break; }
    else if (ph === 'go1') { const lo = o.site === 'deck' ? (x < 24 ? H15 + 1.2 : -20) : H15 + 1; ax = 2.7; if (ias > V1 - 2.5) ax = 1.1 * clampR((V1 + 0.6 - ias) * 0.9, 0, 1); wd = ias > V1 ? 5 : h < lo + 4 ? (lo + 1 - h) * 0.9 : ias > V1 * 0.75 ? 0.6 : o.site === 'deck' && x > 22 ? -3.2 : -1.5; if (ias >= V1 && w > 0.4) { set('go2'); if (R.hV === undefined) { R.xV = x; R.hV = h; } } }
    else if (ph === 'go2') { ax = clampR((V1 + 0.5 - ias) * 0.8, -1.2, 1.2); wd = 6; if (h >= H200) set('go3'); }
    else if (ph === 'go3') { ax = 1.0 * clampR((V2 + 0.6 - ias) * 0.8, 0, 1); wd = clampR((H200 + 2 - h) * 0.6, 0, 1); if (ias >= V2) { set('go4'); R.x4 = x; } }
    else if (ph === 'go4') { if (o.quick) break; ax = clampR((V2 - ias) * 0.6, -1, 1); wd = h > H1000 - 6 ? (H1000 - h) * 0.4 : 6; if (h > H1000 - 1.5) set('end'); }
    else if (ph === 'rej') {
      if (o.site === 'field') { ax = u > 3.4 ? -2.6 * clampR((t - R.tRec) / 1.2, 0.15, 1) : -u * 0.7; const hf = u > 4 ? 1.7 : -0.4; wd = clampR((hf - h) * 0.85, -2.6, 0.8); if (h < 1.4 && u < 4) wd = -0.55; }
      else { ax = clampR(((0 - x) * 0.42 - u * 1.15), -1.8, 1.8); const v = h > 9 ? 5.2 : 0.45 + h * 0.5; wd = -Math.min(v, 5.2); kw = 2.4; azLo = -4; }
    }
    else if (ph === 'forced') { const nw = u > 4; ax = h > 14 ? clampR((V1 * 0.8 - vto) * 0.5, -1, 1.2) : u > 5 ? -2.3 : -u * 0.8; wd = h > 14 ? -4.5 : clampR((((nw && u > 9) ? 1.4 : -0.4) - h) * 0.8, -3, 0.3); if (h < 1.6 && u < 9) wd = -0.6; kw = 2.2; }
    else if (ph === 'auto') { ax = clampR((V2 * 0.95 - vto) * 0.6, -1.5, 1.8); wd = -14; kw = 3; azLo = -6.5; if (h < 28) set('flare'); }
    else if (ph === 'flare') { ax = vto > 11 ? -3.3 : 0; wd = -0.7 - Math.max(0, h - 1.0) * 0.5; kw = 2.6; }
    else if (ph === 'app' || ph === 'dec' || ph === 'land') {
      const X = st.land - x, vA = dp.kt * KTM, vx = Math.sqrt(Math.max(0, 2 * 0.62 * Math.max(0, X))), far = Math.max(1, (hd / slope));
      const vt = ph === 'app' ? Math.max(vA, Math.min(V2 * 0.85, vA + (h - hd) * 0.2)) - wind : Math.min(vA - wind, Math.max(0.0, vx * Math.min(1, (vA - wind) / Math.sqrt(2 * 0.62 * far))));
      ax = clampR((vt - u) * 1.0, -1.7, 1.2); const hp = ph === 'land' ? -1 : 1.5 + Math.max(0, X) * slope * (hd - 1.5) / hd; wd = ph === 'land' ? -0.7 : -u * slope + (hp - h) * 0.6;
      if (ph === 'app' && R.tDP !== null) set('dec'); if (ph === 'dec' && X < 0.9 && h < 2.3) set('land'); if (ph !== 'app' && X < 1) ax = clampR(X * 0.5 - u * 1.2, -1.2, 1.2);
    }
    else if (ph === 'bal1') { const lo = o.site === 'deck' ? (x > -18 && x < 22 ? H15 + 1.5 : -14) : H15 + 3; ax = 2.5; if (ias > V1 - 2.5) ax = 1.1 * clampR((V1 + 0.6 - ias) * 0.9, 0, 1); wd = ias > V1 ? 5 : clampR((lo + 5 - h) * 0.6, -1.5, 2); if (ias >= V1 && w > 0.4) { set('go2'); R.xV = x; R.hV = h; } }
    else if (ph === 'oland') { const X = st.land + (o.site === 'field' ? 30 : 0) - x, run = o.site === 'field'; const vx = Math.sqrt(2 * 0.95 * Math.max(0, X)); ax = clampR((Math.min(dp.kt * KTM - wind, vx) - u) * 1.3, -2.2, 0.8); const hp = Math.max(0, X) * slope * (run ? 1.1 : 1); wd = clampR(-u * slope + (hp + 0.3 - h) * 0.7, -4.6, 0.5); if (h < 4) wd = Math.max(wd, -0.55 - h * 0.4); if (h < 1.6 && X < 3) wd = -0.6; kw = 2.4; if (X < 1.2) ax = clampR(X * 0.5 - u * 1.4, -1.5, 1.5); }
    /* Neigung folgt dem Knüppel mit Verzug */
    ax = clampR(ax, -4.5, 3.4); fx += clampR(ax - fx, -axr * dt * 0.9, axr * dt * 0.9);
    let az = ground ? 0 : clampR((wd - w) * kw, azLo, ph === 'flare' ? 6 : 3.2);
    /* Leistungsangebot */
    const cushion = ph === 'flare' || (ph === 'rej' || ph === 'oland' || ph === 'forced') && h < 5.5;
    rating = !failed ? (ph === 'climb' || ph === 'app' || ph === 'end' ? 'mcp' : 'aeo') : !H2 ? '0' : ph === 'go4' || ph === 'end' ? 'oc' : ph === 'go2' || ph === 'go3' ? 'o2' : t - R.tFail < 30 ? 'o30' : 'o2';
    const lim = rating === '0' ? 0 : pLim(H, at, rating);
    if (failed) { const drop = pLim(H, at, 'aeo') / (H2 ? 2 : 1); cap = !H2 ? Math.max(0, cap - 900 * dt) : (cap > lim ? Math.max(lim, cap - 700 * dt) : Math.min(lim, cap + 520 * dt)); if (failed && H2 && t - R.tFail < dt * 1.5) cap = Math.min(cap, Math.max(sup * 0.5 + 90, drop * 0.75)); }
    else cap = lim;
    const nMin = cushion ? (ph === 'flare' ? 66 : 76) : ph === 'auto' ? 97 : ph === 'fail' || (failed && !rec) ? 90 : 95.5, extra = failed ? clampR((nr - nMin) / 2.5, 0, 1) * (cushion ? 420 : 210) : 0, avail = cap + extra;
    const need = a => pReq(H, at, m * fx + drag(H, at, ua), Math.max(0, m * (G + a)), ua, w + a * dt * 0.5, ge(x, h), nr).sum;
    let P = ground ? 0 : need(az);
    if (!ground && P > avail) { let a = -7, b = az; if (need(a) < avail) { for (let i = 0; i < 16; i++) { const c = (a + b) / 2; if (need(c) > avail) b = c; else a = c; } } az = a; P = need(az); }
    if (ground) { P = 70; }
    /* Drehzahl: Energiebilanz des Rotors */
    const sp = Math.min(cap, Math.max(0, P + (100 - nr) * 45)); sup += (sp - sup) * Math.min(1, dt * 8);
    const om = H.om * nr / 100; nr = clampR(nr + (sup - P) * 1000 / (H.J * om) / H.om * 100 * dt, 55, ph === 'auto' || ph === 'flare' ? 106 : 101.5);
    if (!failed) nr = Math.max(nr, 99);
    /* aufzeichnen */
    if (R.T.length === 0 || Math.round(t / dt) % 2 === 0) {
      const p1 = failed ? Math.max(0, 1 - (t - R.tFail) / 0.7) * sup * 0.5 : sup / (H2 ? 2 : 1), q = (H.gear.aeo / (H2 ? 2 : 1)) / 100;
      R.T.push(t); R.X.push(x); R.H.push(h); R.U.push(u); R.W.push(w); R.NR.push(nr); R.P.push(P); R.Q1.push(H2 ? p1 / q : sup / q); R.Q2.push(H2 ? (failed ? sup - p1 : p1) / q : 0); R.PH.push(failed && !rec ? 'fail' : ph); R.RT.push(rating);
      th += ((ground ? 0 : -Math.atan2(fx * m + drag(H, at, ua) * 0.8, Math.max(0.35 * W, m * (G + az)))) - th) * 0.5; R.PT.push(th);
    }
    /* Bewegung */
    u += fx * dt; if (ground) { u = Math.max(0, u); fx = Math.abs(u) < 0.05 ? 0 : fx; } w += az * dt; x += u * dt; h += w * dt; t += dt;
    const base = o.site === 'deck' && (x < -14 || x > 14) ? -st.below : 0;
    if (h <= base && !ground) { vtd = -w; h = base; w = 0; ground = true; fx = 0; R.tTD = t; R.xTD = x; R.vTD = vtd; R.uTD = u; ph = 'stop'; tp = t; R.ev.stop = t; }
    if (ground) { h = base; w = 0; if (Math.abs(u) < 0.06) { u = 0; if (R.xEnd === undefined) { R.xEnd = x; R.tEnd = t; } if (t - (R.tEnd || t) > 3) break; } }
  }
  const n = R.T.length; R.n = n; R.end = R.T[n - 1]; R.vy2 = seg2(m, o.pa, o.oat); R.vy1 = seg1(m, o.pa, o.oat);
  /* Auswertung: tiefster Punkt nach dem Ausfall, Startstrecken, Abstand zu Hindernissen */
  if (R.tFail !== null && (R.mode === 'go' || R.mode === 'bal')) {
    let lo = 1e9, k = 0, i0 = 0; for (let i = 0; i < n; i++) { if (R.T[i] < R.tRec) { i0 = i; continue; } if (R.PH[i] === 'go3' || R.PH[i] === 'go4') break; if (R.H[i] < lo) { lo = R.H[i]; k = i; } }
    R.hMin = lo; R.xMin = R.X[k]; R.iMin = k; let hi = -1e9; for (let i = i0; i <= k; i++) hi = Math.max(hi, R.H[i]); R.drop = Math.max(0, hi - lo);
    for (let i = k; i < n; i++) if (R.H[i] >= (o.site === 'deck' ? -99 : H35) && (R.U[i] + wind) * Math.sqrt(at.sig) >= V1 - 0.05 && R.W[i] > 0) { R.todr = R.X[i]; R.iTod = i; break; }
    if (o.site === 'deck') { let e = 1e9; for (let i = i0; i < n; i++) if (R.X[i] > 5 && R.X[i] < 23) e = Math.min(e, R.H[i]); R.edge = e; }
    R.clear = st.obst.map(b => { for (let i = 1; i < n; i++) if (R.X[i] >= b.x) return R.H[i] - b.h; return null; });
    R.crash = R.vTD !== undefined || R.clear.some(c => c !== null && c < 0);
  }
  if (R.xEnd !== undefined && (R.mode === 'rej')) R.rtodr = R.xEnd + 8;                 // dazu das Heck vor dem Rotor: Platz bis zur vorderen Spitze
  R.inFato = R.xEnd === undefined ? null : onFato(R.xEnd); R.soft = R.vTD === undefined ? null : R.vTD < 2.2;
  return R;
}
/* Fertiger Flug mit Ausfall bezogen auf den Entscheidungspunkt: erst den normalen Flug rechnen, dann die Zeit einsetzen */
const NORM = new Map(), FLC = new Map();
const keyOf = o => JSON.stringify([o.heli, o.site, o.op, o.cls, o.mass, o.pa, o.oat, o.hw, o.fail, o.act, o.failT]);
function flight(o) {
  o = Object.assign({ heli: 'h145', site: 'field', op: 'to', cls: 1, mass: 3500, pa: 0, oat: 15, hw: 0, fail: null, failT: null, act: 'auto' }, o);
  const k = keyOf(o); if (FLC.has(k)) return FLC.get(k);
  const b = keyOf(Object.assign({}, o, { fail: null, act: 'auto', failT: null })); if (!NORM.has(b)) { if (NORM.size > 60) NORM.clear(); NORM.set(b, flySim(Object.assign({}, o, { fail: null, failT: null, act: 'auto' }))); }
  const N = NORM.get(b); let R = N;
  if (o.fail !== null || o.failT !== null) {
    const tf = Math.max(0.6, o.failT !== null ? o.failT : (N.tDP === null ? 8 : N.tDP) - 1 + o.fail); let act = o.act;
    // Entscheidung: Klasse 1 nach TDP oder LDP, Klasse 2 nach DPATO, sonst was verlangt ist
    if (act === 'auto') { const past = o.failT !== null ? N.tDP !== null && tf + 1 >= N.tDP - 0.03 : o.fail >= 0; act = o.op === 'ldg' ? (past ? 'reject' : 'go') : o.cls === 1 || !H2of(o) ? (past ? 'go' : 'reject') : tf >= classPoints(o).tD ? 'go' : tf <= classPoints(o).tB ? 'reject' : 'forced'; }
    R = flySim(Object.assign({}, o, { failT: tf, act })); if (R.tDP === null) { R.xDP = N.xDP; R.hDP = N.hDP; }
  }
  if (FLC.size > 80) FLC.clear(); FLC.set(k, R); return R;
}
const H2of = o => HELI[o.heli].two;
/* Klasse 2: DPATO = ab hier gelingt der Weiterflug mit einem Triebwerk (35 ft Abstand). Bis tB gelingt die Landung zurück auf den Platz.
   Dazwischen liegt über feindlichem Gelände die Risikozeit (exposure time). Aus einer Reihe von Ausfallzeiten gerechnet. */
const CLP = new Map();
function classPoints(o) {
  const k = JSON.stringify([o.site, o.mass, o.pa, o.oat, o.hw]); if (CLP.has(k)) return CLP.get(k);
  const p = Object.assign({}, o, { cls: 2, fail: null, failT: null, act: 'auto', op: 'to' }), N = flySim(p), st = SITES[o.site]; let tD = null, tB = 0;
  const okGo = tf => { const R = flySim(Object.assign({}, p, { failT: tf, act: 'go', quick: true })); return !R.crash && R.hMin !== undefined && (o.site === 'deck' ? R.edge > H15 - 0.2 && R.clear.every(c => c === null || c >= H35) && R.hMin > -st.below + H35 + 8 : R.hMin >= H15 - 0.1 && R.clear.every(c => c === null || c >= H35)); };
  const okBack = tf => { const i = Math.min(N.n - 1, Math.round(tf / (N.T[1] - N.T[0]))); return N.X[i] < (o.site === 'field' ? 170 : 3.5) && N.H[i] < 12; };
  { let b = 14; while (b > 0.9 && okGo(b - 0.8)) b -= 0.8; let a = b - 0.8; for (let i = 0; i < 4; i++) { const c = (a + b) / 2; if (okGo(c)) b = c; else a = c; } tD = b; }      // von oben her: der letzte Zeitpunkt, an dem es nicht reicht
  for (let tf = 0.6; tf <= tD; tf += 0.1) if (okBack(tf)) tB = tf; else break;
  const at = tt => { const i = Math.min(N.n - 1, Math.round(tt / (N.T[1] - N.T[0]))); return [N.X[i], N.H[i], (N.U[i] + o.hw * KTM) / KTM]; }, r = { tD, tB: Math.min(tB, tD), exp: Math.max(0, tD - tB), D: at(tD), B: at(tB) }; if (CLP.size > 60) CLP.clear(); CLP.set(k, r); return r;
}
/* Zustand zur Zeit t (linear zwischen den Punkten) */
function stateAt(R, t) {
  const d = R.T[1] - R.T[0], f = clampR(t / d, 0, R.n - 1), i = Math.min(R.n - 2, Math.floor(f)), k = f - i, g = a => lerpR(a[i], a[i + 1], k);
  return { t, i, x: g(R.X), h: g(R.H), u: g(R.U), w: g(R.W), nr: g(R.NR), p: g(R.P), q1: g(R.Q1), q2: g(R.Q2), pt: g(R.PT), ph: R.PH[Math.min(R.n - 1, Math.round(f))], rt: R.RT[Math.min(R.n - 1, Math.round(f))] };
}
/* Höhen-Fahrt-Diagramm: Grenzhöhe des Sperrbereichs (ft) für einen einmotorigen Hubschrauber, Form aus der Theorie, Werte Lehrwerte */
const HV = { up: k => { const m = clampR((k - 1900) / 470, 0, 1); return [[0, 420 + 190 * m], [15, 390 + 180 * m], [30, 300 + 150 * m], [42 + 6 * m, 180 + 80 * m], [48 + 7 * m, 90 + 30 * m]]; }, lo: k => { const m = clampR((k - 1900) / 470, 0, 1); return [[0, 10], [15, 13], [30, 22], [42 + 6 * m, 48], [48 + 7 * m, 90 + 30 * m]]; } };
function hvIn(kt, ft, mass) { const f = (L, v) => { for (let i = 1; i < L.length; i++) if (v <= L[i][0]) return lerpR(L[i - 1][1], L[i][1], (v - L[i - 1][0]) / (L[i][0] - L[i - 1][0])); return null; }; const a = f(HV.lo(mass), kt), b = f(HV.up(mass), kt); return a !== null && ft > a && ft < b; }
if (typeof module !== 'undefined') module.exports = { HELI, atmo, pLim, pReq, pLevel, climbAt, seg1, seg2, hogeM, higeM, watM, SITES, TDP, LDP, flySim, flight, classPoints, stateAt, hvIn, HV, KTM, FTM, VTOSS, VY, H35, H15, H200, H1000 };
