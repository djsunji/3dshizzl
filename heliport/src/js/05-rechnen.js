// Rechenkern des Heliports (ohne Bild, auch mit node prüfbar): Masse der Hubschrauber, Flächen nach ICAO Anhang 14 Band II, Hindernisse, HAPI,
// Leuchtfeuer und die Flugwege. Meter und Sekunden; x = Anflugrichtung (der Hauptanflug kommt aus −x), z nach rechts, Höhe über der Aufsetzfläche.
const FTM = 0.3048, KTM = 0.514444, clampR = (x, a, b) => Math.min(b, Math.max(a, x)), lerpR = (a, b, t) => a + (b - a) * t, RAD = Math.PI / 180;
// D = grösste Länge mit drehenden Rotoren, RD = Hauptrotordurchmesser = grösste Breite, m = höchste Abflugmasse (t)
const HELI = {
  r44: { n: 'R44', D: 11.66, RD: 10.06, m: 1.134 }, h125: { n: 'H125', D: 12.94, RD: 10.69, m: 2.25 },
  h145: { n: 'H145', D: 13.54, RD: 10.8, m: 3.8 }, uh60: { n: 'UH-60L', D: 19.76, RD: 16.36, m: 9.98 },
};
const SITES = { field: { n: 'Heliport on the ground', below: 0 }, deck: { n: 'Hospital roof', below: 32 } };
const RTOD = 120;                                    // Startabbruchstrecke für Leistungsklasse 1 am Boden (Lehrwert)
// Flächen aus D: o = { site, cls }
function dims(k, o) {
  const h = HELI[k], D = h.D, el = o && o.site === 'deck', lang = !!o && o.cls === 1 && !el, fato = 1.5 * D, sa = Math.max(3, 0.25 * D);
  return { D, RD: h.RD, fato, len: lang ? Math.max(RTOD, fato) : fato, lang, sa, saMin: 0.25 * D < 3, tlof: (el ? 1 : 0.83) * D, circle: 0.5 * D, stand: 1.2 * D, prot: 0.4 * D, ground: 1.5 * h.RD, air: 2 * h.RD, dval: Math.round(D), mass: (Math.round(h.m * 10) / 10).toFixed(1), hw: fato / 2 + sa,
    x0: -fato / 2 - sa, x1: (lang ? Math.max(RTOD, fato) - fato / 2 : fato / 2) + sa };
}
/* ---------- Anflug- und Abflugflächen (Tabelle 4-1) ---------- */
const CAT = { A: { L: 3386, s: [[3386, 0.045]] }, B: { L: 1075, s: [[245, 0.08], [830, 0.16]] }, C: { L: 1220, s: [[1220, 0.125]] } };
function surfH(cat, s) { let h = 0; for (const [l, g] of CAT[cat].s) { const d = clampR(s, 0, l); h += d * g; s -= d; if (s <= 0) break; } return h; }
const surfW = (d, night, s) => { const w0 = 2 * d.hw, w1 = Math.max(w0, (night ? 10 : 7) * d.RD); return Math.min(w1, w0 + 2 * (night ? 0.15 : 0.1) * Math.max(0, s)); };
// Mittellinie der Fläche: gerade oder mit einer Kurve. CURV: gerades Stück, Radius, Winkel (Grad)
const CURV = { L: 305, R: 280, a: 62 };
function mid(s, curve) {                             // [Weg nach aussen, seitlich, Richtung in rad]
  if (!curve || s <= CURV.L) return [s, 0, 0]; const u = Math.min(s - CURV.L, CURV.R * CURV.a * RAD), a = u / CURV.R, x = CURV.L + CURV.R * Math.sin(a), y = CURV.R * (1 - Math.cos(a)), r = s - CURV.L - u;
  return [x + r * Math.cos(a), y + r * Math.sin(a), a];
}
const curveOk = (L, R) => R >= 270 && L + R >= 575;
// Fläche k: 'app' (nach −x) oder 'dep' (gap Grad gegenüber dem Anflug); Winkel nach aussen, gemessen von +x gegen +z
const outA = (k, gap) => k === 'app' ? Math.PI : Math.PI - gap * RAD;
function surfPt(d, k, o, s, q) {                     // Weltpunkt auf der Fläche: s nach aussen, q −1 … 1 quer
  const a = outA(k, o.gap), r0 = k === 'app' ? -d.x0 : o.gap === 180 ? d.x1 : d.hw, [u, v, e] = mid(s, k === 'app' && o.curve), w = surfW(d, o.night, s) / 2 * q, U = r0 + u - Math.sin(e) * w, W = v + Math.cos(e) * w;
  return [Math.cos(a) * U - Math.sin(a) * W, surfH(o.cat, s), Math.sin(a) * U + Math.cos(a) * W];
}
// Hindernis (Welt x, z, Höhe h) gegen eine Fläche: null = nicht darunter, sonst Weg, erlaubte Höhe, Abstand
function check1(d, k, o, x, z, h) {
  const a = outA(k, o.gap), r0 = k === 'app' ? -d.x0 : o.gap === 180 ? d.x1 : d.hw, U = Math.cos(a) * x + Math.sin(a) * z - r0, W = -Math.sin(a) * x + Math.cos(a) * z; let s = U, q = W;
  if (k === 'app' && o.curve && U > CURV.L) { const c = Math.atan2(U - CURV.L, CURV.R - W), am = CURV.a * RAD; if (c < am) { s = CURV.L + CURV.R * c; q = CURV.R - Math.hypot(U - CURV.L, CURV.R - W); } else { const [x1, y1] = mid(CURV.L + CURV.R * am, true), p = U - x1, r = W - y1; s = CURV.L + CURV.R * am + p * Math.cos(am) + r * Math.sin(am); q = -p * Math.sin(am) + r * Math.cos(am); } }
  if (s < 0 || s > CAT[o.cat].L || Math.abs(q) > surfW(d, o.night, s) / 2) return null; const f = surfH(o.cat, s); return { s, q, free: f, clr: f - h };
}
function checkObst(d, o, x, z, h) {
  const inR = d.lang ? x > d.x0 && x < d.x1 && Math.abs(z) < d.hw : Math.hypot(x, z) < d.hw; if (inR) return { zone: 'sa', clr: -h, free: 0 };
  const L = ['app', 'dep'].map(k => ({ k, r: check1(d, k, o, x, z, h) })).filter(e => e.r).sort((a, b) => a.r.clr - b.r.clr); return L.length ? { zone: L[0].k, clr: L[0].r.clr, free: L[0].r.free, s: L[0].r.s } : { zone: null, clr: null, free: null };
}
// Mindestabstand FATO zu Piste bei gleichzeitigem Betrieb (Tabelle 3-1), Masse in kg
const sepRwy = kg => kg < 3175 ? 60 : kg < 5760 ? 120 : kg < 100000 ? 180 : 250;
/* ---------- Lichter ---------- */
const GP = { A: 5, B: 9, C: 10.8 };                    // Anflugwinkel, der über der Fläche bleibt (Grad, Lehrwert)
const HAPI = { on: 45 / 60, low: 15 / 60 };          // Breite der Sektoren (Grad)
function hapi(e, set) { const d = e - set; return d > HAPI.on / 2 ? ['fg', 'Flashing green', 'Above'] : d >= -HAPI.on / 2 ? ['g', 'Green', 'On slope'] : d >= -HAPI.on / 2 - HAPI.low ? ['r', 'Red', 'Slightly below'] : ['fr', 'Flashing red', 'Below']; }
// Leuchtfeuer: vier kurze weisse Blitze (Morse H) in 0.8 s, dann 1.2 s dunkel
const BEAC = { per: 2, f: [0, 0.8 / 3, 1.6 / 3, 0.8] };
const beacon = t => { const u = ((t % BEAC.per) + BEAC.per) % BEAC.per; return BEAC.f.some(f => u >= f && u < f + 0.07); };
// Anflugbefeuerung: Abstand vom FATO-Rand, seitlich, blitzt
const APPL = [[30, 0, 0], [60, 0, 0], [90, 0, 0], [90, -9, 0], [90, -4.5, 0], [90, 4.5, 0], [90, 9, 0], [120, 0, 1], [150, 0, 1], [180, 0, 1], [210, 0, 1]];
const nLights = (diam, gap, min) => Math.max(min, Math.ceil(Math.PI * diam / gap - 1e-6));
/* ---------- Flüge ---------- */
const STANDS = [[40, 58], [-40, 58]], ZT = 58;
const smooth = t => { t = clampR(t, 0, 1); return t * t * (3 - 2 * t); };
// kind: app | dep | taxi | pad | stand; gp = Anflugwinkel, dev = Abweichung (Grad), curve, gap
function flight(o) {
  const dt = 0.05, d = dims(o.heli, o), C = { x: [], h: [], z: [], psi: [], pt: [], rol: [], v: [], nr: [], r: [] }, T = [], P = []; let t = 0;
  const put = (x, h, z, psi, v, nr, r, ph) => { C.x.push(x); C.h.push(h); C.z.push(z); C.psi.push(psi); C.v.push(v); C.nr.push(nr === undefined ? 100 : nr); C.r.push(r || 0); T.push(t); P.push(ph); t += dt; };
  if (o.kind === 'app') {
    let r = o.from || 900; const hov = 1.6, g = o.gp + (o.dev || 0), ri = -d.x0, ra = o.site === 'deck' ? 11.6 : 0.4 * d.hw, rq = o.site === 'deck' ? 11.6 : d.hw + 4;   // ra, rq: Lage des HAPI, der Pilot fliegt dessen Winkel
    while (r > 0.05) { const v = Math.min(27, Math.sqrt(2 * 0.62 * r) + 0.5), s = r - ri, [u, w, e] = s > 0 ? mid(s, o.curve) : [s, 0, 0], q = smooth((r - 60) / 200), a = lerpR(o.gp, g, q), li = Math.hypot(Math.max(0, r - ra), rq) * Math.tan(a * RAD) - 1.1, kb = smooth((r - 10) / 40); put(-(ri + u), hov * (1 - kb) + li * kb, -w, e, v, 100, r, 'app'); r -= v * dt; }   // nach aussen links im Bild: z = −w
    for (let i = 0; i < 40; i++) put(0, hov, 0, 0, 0, 100, 0, 'hover'); for (let i = 0; i < 70; i++) put(0, hov * (1 - smooth(i / 69)), 0, 0, 0, 100, 0, 'land'); for (let i = 0; i < 60; i++) put(0, 0, 0, 0, 0, 100, 0, 'down');
  } else if (o.kind === 'dep') {
    const a = outA('dep', o.gap), tg = Math.tan((o.gp + 3.5) * RAD); for (let i = 0; i < 20; i++) put(0, 0, 0, 0, 0, 100, 0, 'down'); for (let i = 0; i < 60; i++) put(0, 2.4 * smooth(i / 59), 0, a * smooth(i / 59), 0, 100, 0, 'hover');
    let r = 0, v = 0; while (r < 900) { v = Math.min(29, v + 1.7 * dt); r += v * dt; const e = Math.max(0, r - 12); put(Math.cos(a) * r, 2.4 + e * e / (e + 22) * tg, Math.sin(a) * r, a, v, 100, r, 'climb'); }
  } else if (o.kind === 'taxi') {
    const [sx, sz] = STANDS[0], W = [[0, 0], [0, ZT - 9], [9, ZT], [sx, sz]], hov = 1.8; for (let i = 0; i < 20; i++) put(0, hov, 0, 0, 0, 100, 0, 'hover'); for (let i = 0; i < 60; i++) put(0, hov, 0, Math.PI / 2 * smooth(i / 59), 0, 100, 0, 'hover');
    const L1 = ZT - 9, L2 = 9 * Math.PI / 2, L3 = sx - 9, LL = L1 + L2 + L3; let s = 0; while (s < LL - 0.03) { const v = Math.min(5, 0.4 + s * 0.35 + 0.02, Math.sqrt(2 * 0.45 * (LL - s)) + 0.3); s = Math.min(LL, s + v * dt); let x, z, p; if (s < L1) { x = 0; z = s; p = Math.PI / 2; } else if (s < L1 + L2) { const b = (s - L1) / 9; x = 9 - 9 * Math.cos(b); z = L1 + 9 * Math.sin(b); p = Math.PI / 2 - b; } else { x = 9 + s - L1 - L2; z = ZT; p = 0; } put(x, hov, z, p, v, 100, 0, 'taxi'); }
    for (let i = 0; i < 70; i++) put(sx, hov * (1 - smooth(i / 69)), sz, 0, 0, 100, 0, 'land'); for (let i = 0; i < 60; i++) put(sx, 0, sz, 0, 0, 100, 0, 'down');
  } else { const st = o.kind === 'stand'; for (let i = 0; i < 400; i++) put(st ? STANDS[0][0] : 0, 0, st ? STANDS[0][1] : 0, 0, 0, st ? 0 : 100, 0, 'down'); }
  const n = T.length, gl = (A, w) => { const B = A.slice(); for (let i = 0; i < n; i++) { let q = 0, m = 0; for (let k = -w; k <= w; k += 2) { const j = clampR(i + k, 0, n - 1); q += A[j]; m++; } B[i] = q / m; } return B; };
  // Nicklage aus der Beschleunigung, Querlage aus der Drehung
  const pt = [], rol = []; for (let i = 0; i < n; i++) { const a = i ? (C.v[i] - C.v[i - 1]) / dt : 0, w = i ? (C.psi[i] - C.psi[i - 1]) / dt : 0; pt.push(clampR(-a / 9.81 * 0.9 - C.v[i] * 0.0012, -0.2, 0.14)); rol.push(clampR(w * C.v[i] / 9.81, -0.4, 0.4)); }
  C.pt = gl(pt, 24); C.rol = gl(rol, 24); return Object.assign(C, { T, P, n, dt, end: T[n - 1], kind: o.kind });
}
function stateAt(F, t) { const u = clampR(t / F.dt, 0, F.n - 1), i = Math.min(F.n - 2, Math.floor(u)), f = u - i, o = { ph: F.P[Math.round(u)] }; for (const k of ['x', 'h', 'z', 'psi', 'pt', 'rol', 'v', 'nr', 'r']) o[k] = lerpR(F[k][i], F[k][i + 1], f); return o; }
if (typeof module !== 'undefined') module.exports = { FTM, HELI, SITES, dims, CAT, surfH, surfW, mid, CURV, curveOk, surfPt, check1, checkObst, sepRwy, GP, HAPI, hapi, beacon, BEAC, APPL, nLights, flight, stateAt, STANDS, outA };
