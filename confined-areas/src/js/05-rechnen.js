// Rechenkern ohne Bild (auch mit node prüfbar, siehe pruefen.js): Hubschrauber als Massepunkt mit Leistungsgrenze, dazu Gelände, Bäume und Wind.
// Der Schub ist durch die Leistung begrenzt: Schwebehöhe, Fahrt, Steigen und der Wind von unten oder oben ändern, was übrig bleibt.
// Veröffentlicht sind Rotor, höchste Masse und Leistungsgrenzen, beim R44 auch die Schwebehöhen, an denen die Rechnung geeicht ist.
// Leermasse H125, Windfeld, Bahnen, Zeiten und der Einbruch bei schnellem Sinken sind Lehrwerte, keine Angaben aus einem Flughandbuch.
// Koordinaten eines Flugs: s nach vorn (Landerichtung), l nach rechts, h Kufen über dem Aufsetzpunkt (m), Geschwindigkeiten in m/s.
const G = 9.81, RHO0 = 1.225, KTM = 0.514444, FTM = 0.3048, FPM = 196.85, D2 = Math.PI / 180;
const clampR = (v, a, b) => Math.max(a, Math.min(b, v)), lerpR = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => { const t = clampR((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// R Rotor, D Länge über alles, hub Rotor über den Kufen, tr Heckrotor (hinter dem Mast, Höhe, Radius), eye Auge des Piloten
const HD = {
  r44: { n: 'R44', R: 5.03, D: 11.65, tip: 215, sig: 0.0322, cd: 0.0098, kap: 1.15, eta: 0.75, f: 0.95, hub: 3.15, tr: [-5.87, 1.93, 0.74], nose: 2.6, eye: [1.18, 1.52, 0.29], m0: 800, m1: 1134, m: 1050 },
  h125: { n: 'H125', R: 5.345, D: 12.94, tip: 216, sig: 0.0625, cd: 0.0095, kap: 1.15, eta: 0.885, f: 1.3, hub: 3.3, tr: [-6.05, 1.95, 0.93], nose: 2.9, eye: [1.56, 1.98, 0.4], m0: 1500, m1: 2370, m: 2000 },
};
for (const k in HD) HD[k].A = Math.PI * HD[k].R ** 2;

/* ---------- Gelände: bewaldetes Hügelland mit der Lichtung, ein felsiger Gipfel mit Grat, ferne Berge ---------- */
const hsh = (i, j) => { let h = (Math.floor(i) * 374761393 + Math.floor(j) * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerpR(lerpR(hsh(i, j), hsh(i + 1, j), u), lerpR(hsh(i, j + 1), hsh(i + 1, j + 1), u), v); };
const PK = { x: 1700, z: -2700, h: 900 }, GR = { x: PK.x + 330, z: PK.z };        // Gipfel, Landeplatz auf dem Grat östlich davon
const RIVER = z => -760 + 70 * Math.sin(z * 0.0031) + 30 * Math.sin(z * 0.0083 + 1);
// Lichtung: abgerundetes Rechteck, 130 m lang (s −45 … 85), 56 m breit. Abstand zum Rand (aussen +)
const CLR = { a: -45, b: 85, w: 28, r: 20 };
const clrD = (s, l) => { const c = (CLR.a + CLR.b) / 2, L = (CLR.b - CLR.a) / 2, e = 2.6 * (vnoise(s * 0.09 + 7, l * 0.09 + 3) - 0.5), x = Math.abs(s - c) - L + CLR.r, y = Math.abs(l) - CLR.w + CLR.r; return Math.hypot(Math.max(0, x), Math.max(0, y)) + Math.min(0, Math.max(x, y)) - CLR.r + e; };
const LEIT = 122;                                                                  // Schneise mit der Freileitung quer vor der Lichtung (s)
const gipfel = d => d < 8 ? 0 : d < 90 ? 1.159 * (d - 8) * (d - 8) / (d - 2) : d < 400 ? 88.6 + (d - 90) * 0.72 : 311.8 + 640 * (1 - Math.exp(-(d - 400) / 1030));
function hAt(x, z) {                                                               // Höhe über dem Aufsetzpunkt der Lichtung (m); x nach Osten, z nach Süden
  const rg = (f, a, b) => 1 - Math.abs(2 * vnoise(x * f + a, z * f + b) - 1), R0 = Math.hypot(x, z), eben = sst(110, 420, Math.max(R0, 0)), n = vnoise(x * 0.0032 + 40, z * 0.0032 + 12), kl = vnoise(x * 0.03, z * 0.03) - 0.5;
  const tal = sst(60, 420, Math.abs(x - RIVER(z))), fern = Math.max(sst(3600, 6400, x), sst(1500, 4200, -x), sst(5600, 10500, Math.abs(z)));
  let h = eben * (-46 + 92 * n + 34 * (rg(0.0016, 3, 8) - 0.5)) * (0.25 + 0.75 * tal) - 62 * (1 - tal) * eben + 0.7 * kl * (0.25 + eben * 6) + fern * (240 + 900 * rg(0.00042, 31, 7) ** 2 + 420 * rg(0.0011, 5, 17) ** 2 + 110 * rg(0.0034, 8, 2));
  // Gipfel und Grat: Höhe über dem Hügelland, unten auslaufend
  const px = x - PK.x, pz = z - PK.z, w = Math.atan2(pz, px), dg = Math.hypot(px, pz), d = dg * (1 + 0.14 * sst(30, 260, dg) * (Math.sin(w * 3 + 1) * 0.6 + Math.sin(w * 7 + 2) * 0.4)); if (dg > 5200) return h;
  const u = px, gu = PK.h - 62 - 0.16 * Math.max(0, u - 200) + 40 * (1 - sst(40, 200, u)) - 0.0011 * Math.max(0, u - 700) ** 2, gd = Math.max(0, Math.abs(pz) - 5 - 3 * Math.abs(u - 330 < 40 && u - 330 > -40 ? 0 : 0)), grat = u > 20 ? gu - (gd < 160 ? 0.95 * gd : 152 + 0.62 * (gd - 160)) : -1e9;
  let p = Math.max(PK.h - gipfel(d), grat); const frei = Math.min(sst(9, 60, dg), sst(12, 60, Math.hypot(x - GR.x, z - GR.z))), k1 = rg(0.021, 2, 9), k2 = rg(0.058, 7, 3), hoch = sst(40, 300, p); p += frei * hoch * (17 * (k1 - 0.62) + 7 * (k2 - 0.6)); const nah = Math.min(dg, Math.hypot(x - GR.x, z - GR.z)); if (nah < 95 && nah > 8.5) p += sst(8.5, 21, nah) * sst(95, 60, nah) * (3.4 * (rg(0.105, 4, 1) - 0.62) + 1.5 * (rg(0.27, 1, 6) - 0.6)); if (p <= 0) return h;
  const mix = sst(0, 240, p); return h * (1 - mix) + p + 0.12 * kl * (1 - frei);
}
/* Orte: Ursprung und Landerichtung */
const SITE = { clr: { x: 0, z: 0, hdg: 360 }, pin: { x: PK.x, z: PK.z, hdg: 360 }, ridL: { x: GR.x, z: GR.z, hdg: 360 }, rid: { x: GR.x, z: GR.z, hdg: 270 } };
function siteW(site, s, l) { const O = SITE[site], a = O.hdg * D2, fx = Math.sin(a), fz = -Math.cos(a); return [O.x + fx * s - fz * l, O.z + fz * s + fx * l]; }
const Y0 = {}; for (const k in SITE) Y0[k] = hAt(SITE[k].x, SITE[k].z);
const groundR = (site, s, l) => { const p = siteW(site, s, l); return hAt(p[0], p[1]) - Y0[site]; };

/* ---------- Bäume am Rand der Lichtung und der tote Baum darin (dieselbe Liste zeichnet 27-natur.js) ---------- */
const DEAD = { s: 21, l: -6.7, h: 4.6, r: 0.55 };
const EDGE = (() => { const L = []; for (let i = -24; i <= 38; i++) for (let j = -16; j <= 16; j++) { const s = i * 4.4 + 4.2 * (hsh(i, j) - 0.5), l = j * 4.4 + (i % 2 ? 2.2 : 0) + 4.2 * (hsh(j, i + 50) - 0.5), d = clrD(s, l); if (d < 1.6 || d > 34 || Math.abs(s - LEIT) < 9) continue; L.push({ s, l, f: d < 9 ? 0.86 + 0.14 * hsh(i + 9, j) : 0.76 + 0.24 * hsh(i + 9, j), a: hsh(i, j + 9), b: 0.95 + 0.3 * hsh(i + 3, j + 3), d }); } return L; })();
const kron = (h, b, y) => y >= h ? 0 : 0.2 * h * b * Math.pow(clampR(1 - y / h, 0, 1), 0.8) + 0.1;   // Radius der Krone auf der Höhe y
// Kleinster Abstand (m) von Rotor und Heck zu den Bäumen; negativ = Berührung
function treeGap(H, Ht, s, l, h, psi) {
  let rot = 99, heck = 99; const c = Math.cos(psi), q = Math.sin(psi), tx = s + H.tr[0] * c, tl = l + H.tr[0] * q, yR = h + H.hub, yT = h + H.tr[1] - H.tr[2], one = (S, L, hh, rad) => {
    const d = Math.hypot(S - s, L - l); if (d > H.R + 45) return; { const y = Math.max(yR, 0), r = rad(Math.min(y, hh)), dh = d - H.R - (y < hh ? r : 0), dv = yR - hh; rot = Math.min(rot, dv > 0 ? Math.hypot(Math.max(0, dh), dv) : dh); }
    { let k = clampR(((S - s) * c + (L - l) * q), H.tr[0] - H.tr[2], H.nose); const ax = s + k * c, al = l + k * q, y = k < -2 ? h + 1.0 + 0.0 * k : h, dd = Math.hypot(S - ax, L - al) - 0.35, r = y < hh ? rad(y) : 0, dv = y - hh; const g = dv > 0 ? Math.hypot(Math.max(0, dd), dv) : dd - r; heck = Math.min(heck, g); } };
  if (s < CLR.a - 60 || s > LEIT + 60 || Math.abs(l) > 90) return [99, 99];
  for (const t of EDGE) one(t.s, t.l, t.f * Ht, y => kron(t.f * Ht, t.b, y)); one(DEAD.s, DEAD.l, DEAD.h, y => 0.45 * (1 - 0.5 * y / DEAD.h)); return [rot, heck];
}
// Sieht der Pilot den Aufsetzpunkt über die Bäume am hinteren Rand hinweg?
const seesSpot = (H, Ht, s, h) => s > CLR.a - 2 || (h + H.eye[1]) * (CLR.a - 1) / (s + H.eye[0]) > Ht;

/* ---------- Atmosphäre und Leistung ---------- */
function atmo(pa, oat) { const de = Math.pow(1 - 6.87559e-6 * pa, 5.25588), th = (oat + 273.15) / 288.15, sig = de / th; return { pa, oat, de, th, sig, rho: RHO0 * sig, da: (1 - Math.pow(sig, 1 / 4.25588)) / 6.87559e-6 }; }
// Verfügbare Leistung am Rotorgetriebe (kW): R44 II gedrosselt auf 245 hp, darüber Vollgas; H125 Getriebegrenze, darüber die Turbine
const R44P = { max: 182.7, ft: 0, k: 0 };
const pAv = (H, at) => H === HD.r44 ? Math.min(R44P.max, R44P.ft * (at.sig - R44P.k)) : Math.min(535, 710 * at.de * Math.pow(at.th, -1.9));
// Bodeneffekt: Anteil der induzierten Leistung, der bleibt. z = Rotor über Boden (Cheeseman und Bennett), klingt mit der Fahrt aus
const igeQ = (H, z) => { const q = H.R / (4 * Math.max(z, H.R * 0.5)); return q * q * 1.87; };
const igeF = (q, V) => 1 - q / (1 + (V / 7.5) ** 2);
// Leistung (kW) für Schub Th (N): Fahrt V, Steigen gegen die Luft w, Bodeneffekt q
function pReq(H, at, Th, V, w, q) { const v0 = Math.sqrt(Math.max(Th, 1) / (2 * at.rho * H.A)), a = V * V / 2, vi = Math.sqrt(Math.max(0, -a + Math.sqrt(a * a + v0 ** 4))), mu = V / H.tip, prof = at.rho * H.A * H.tip ** 3 * H.sig * H.cd / 8 * (1 + 4.65 * mu * mu); return Math.max(20, (H.kap * Th * vi * igeF(q || 0, V) + prof + 0.5 * at.rho * H.f * V ** 3 + Th * w) / 1000 / H.eta); }
// Grösster Schub (N) bei der Leistung P
function thMax(H, at, P, V, w, q) { let a = 0, b = 60000; for (let i = 0; i < 24; i++) { const c = (a + b) / 2; if (pReq(H, at, c, V, w, q) <= P) a = c; else b = c; } return a; }
const hogeM = (H, at) => thMax(H, at, pAv(H, at), 0, 0, 0) / G, higeM = (H, at, z) => thMax(H, at, pAv(H, at), 0, 0, igeQ(H, H.hub + (z === undefined ? 0.6 : z))) / G;
{ // Eichung R44 II an den Schwebehöhen bei 1134 kg: 4500 ft ohne und 8950 ft mit Bodeneffekt (Prospekt Robinson)
  const H = HD.r44, W = 1134 * G, isa = p => atmo(p, 15 - 0.0019812 * p), A = isa(4500), B = isa(8950), pa = pReq(H, A, W, 0, 0, 0), pb = pReq(H, B, W, 0, 0, igeQ(H, H.hub + 0.6)); R44P.ft = (pa - pb) / (A.sig - B.sig); R44P.k = A.sig - pa / R44P.ft; R44P.pa = pa; R44P.pb = pb;
}
const vi0 = (H, at, M) => Math.sqrt(M * G / (2 * at.rho * H.A));

/* ---------- Wind: k = Anteil des freien Winds, w = Luft nach oben (m/s) ---------- */
const demarc = kt => 2 + 0.55 * kt;                                                // Winkel der Trennlinie hinter dem Gipfel (°), Lehrwert
function windAt(site, s, l, h, o) {
  const ws = o.ws * KTM; if (ws <= 0) return { k: 0, w: 0 };
  if (site === 'clr') {
    const z = h / o.H, d = clrD(s, l), innen = sst(6, -6, d), W = o.H, k = lerpR(sst(0.85, 1.7, z), lerpR(0.22, 1, sst(0.55, 1.6, z)), innen), q = Math.exp(-((l / 34) ** 4));
    const ab = -0.24 * Math.exp(-(((s - CLR.b + 1.5 * W) / (1.7 * W)) ** 2) - (((z - 0.85) / 0.6) ** 2)), auf = 0.2 * Math.exp(-(((s - CLR.a) / (1.1 * W)) ** 2) - (((z - 1.05) / 0.55) ** 2)); return { k, w: ws * (ab + auf) * q };
  }
  const a = o.wd * D2, x = -(s * Math.cos(a) + l * Math.sin(a)), y = -s * Math.sin(a) + l * Math.cos(a), rid = site !== 'pin';   // x = Weg hinter den Kamm (mit dem Wind)
  let X = x, B = 1, Q = 1; if (rid) { const n = site === 'rid' ? Math.sin(a) : Math.cos(a); X = site === 'rid' ? -l * Math.sign(n || 1) : -s; Q = Math.abs(n); } else B = Math.exp(-((y / (48 + 0.12 * Math.max(0, x))) ** 2));
  if (X < 0) { const u = Math.exp(-(((X + 45) / 95) ** 2)) * Math.exp(-Math.max(0, h) / 60) * (rid ? 1 : Math.exp(-((y / 110) ** 2))); return { k: 1 + 0.15 * sst(-60, 0, X) * Math.exp(-Math.max(0, h) / 40), w: 0.24 * ws * Q * u }; }
  const zl = X * Math.tan(demarc(o.ws * (rid ? Q : 1)) * D2), t = (zl - h) / (6 + 0.12 * X), lee = sst(-0.35, 0.75, t) * sst(5, 38, X) * B; return { k: lerpR(1.1, 0.45, lee), w: -0.6 * ws * Q * lee * Math.exp(-X / 420) + 0.24 * 0.8 * ws * Q * (1 - lee) * Math.exp(-X / 16) * Math.exp(-Math.max(0, h) / 60) };
}

/* ---------- Bahnen ---------- */
const HOV = 1.6;                                                                    // Schwebehöhe der Kufen
// Gleitwinkel über die hinteren Bäume zum Aufsetzpunkt, 4 m Luft unter dem Heck
const clrAng = (Ht, d) => Math.atan((Ht + 4 - HOV) / (d - 8)) / D2;
const KIND = {
  park: { site: 'clr', react: [] },
  recce: { site: 'clr', react: ['forest', 'summit'] },
  land: { site: 'clr', react: ['single', 'double', 'vert', 'dummy', 'flat', 'sink'] },
  turn: { site: 'clr', react: ['tail', 'mast', 'box'] },
  dep: { site: 'clr', react: ['tower', 'early', 'run'] },
  pin: { site: 'pin', react: ['steep', 'offset', 'low', 'press'] },
  pdep: { site: 'pin', react: ['level', 'climb', 'dive'] },
  ridge: { site: 'rid', react: ['along', 'lee'] },
};
const siteK = (k, r) => k === 'recce' && r === 'summit' ? 'pin' : k === 'ridge' && r === 'lee' ? 'ridL' : KIND[k].site;
const FDEF = { kind: 'land', react: 'single', heli: 'r44', m: 1000, pa: 2500, oat: 15, ws: 8, H: 16, hand: null };
const CHAN = ['s', 'l', 'h', 'us', 'ul', 'w', 'psi', 'pit', 'rol', 'P', 'as', 'wa', 'ga', 'gt', 'th', 'hog'];
const DT = 0.05;
const wdOf = (k, r) => k === 'pin' && r === 'offset' ? 45 : k === 'ridge' && r === 'along' ? 45 : 0;
function mkSim(o0) {
  const o = Object.assign({}, FDEF, o0), H = HD[o.heli], site = o.hand ? (o.hand === 'peak' ? 'pin' : 'clr') : siteK(o.kind, o.react), at = atmo(o.pa, o.oat), M = o.m, pa = pAv(H, at), Ht = o.H; o.wd = o.hand ? 0 : wdOf(o.kind, o.react);
  const R = { o, H, site, at, M, pa, T: [], PH: [], dt: DT, ev: {}, end: null, hog: hogeM(H, at), hig: higeM(H, at), gapMin: 99, heckMin: 99, pMax: 0, sMax: 0 }; for (const c of CHAN) R[c] = [];
  const gr = (s, l) => groundR(site, s, l), wind = (s, l, h) => windAt(site, s, l, h, o), wx = Math.cos(o.wd * D2) * o.ws * KTM, wy = Math.sin(o.wd * D2) * o.ws * KTM; R.gr = gr;
  const s = { s: 0, l: 0, h: 0, us: 0, ul: 0, w: 0, fs: 0, fl: 0, Tz: M * G, psi: 0, pit: 0, rol: 0, P: 0, ph: '', tp: 0, t: 0, gnd: false, waf: 0, ps: 0 }, cmd = { x: 0, y: 0, z: 0 };
  const set = q => { if (s.ph !== q) { s.ph = q; s.tp = s.t; if (R.ev[q] === undefined) R.ev[q] = s.t; } }, since = () => s.t - s.tp, end = e => { if (R.end === null) { R.end = e; R.tEnd = s.t; } };
  const k = o.kind, r = o.react, spot = site === 'clr' ? 0 : 0, ORB = { R: 265, c: site === 'clr' ? 20 : 0, h: 500 * FTM, v: 60 * KTM };
  R.ang = o.hand ? 0 : k === 'land' ? (r === 'flat' ? 11 : clrAng(Ht, -CLR.a)) : k === 'pin' ? (r === 'steep' ? demarc(o.ws) + 5 : r === 'offset' ? 8 : 2.5) : k === 'ridge' ? (r === 'along' ? 8 : 2.5) : 0; R.dem = site === 'clr' ? 0 : demarc(o.ws);
  // Anflugbahn: Höhe der Kufen über dem Aufsetzpunkt an der Stelle s
  const tg = Math.tan(R.ang * D2), H0 = 52, dG = k === 'land' ? Math.max(40, (H0 - HOV) / Math.max(0.05, tg)) : 0, sD = CLR.a - 4, hD = Ht + 6;
  const path = x => { const d = Math.max(0, -x); if (k === 'land') { if (r === 'double') return x < sD ? hD + (sD - x) * Math.tan(8 * D2) : Math.max(HOV, HOV + (hD - HOV) * clampR(-(x + 4) / -(sD + 4), 0, 1)); if (r === 'vert') return hD + 1 + Math.max(0, d - 12) * Math.tan(7 * D2); if (r === 'sink') return d > 44 ? Math.max(76, 0) : 76; return Math.min(H0, HOV + d * tg); } return HOV + d * tg; }; R.path = path;
  /* Anfang */
  if (o.hand) { const c = o.hand === 'clr'; s.s = c ? -150 : -230; s.h = c ? 46 : 42; s.us = 9; set('hand'); }
  else if (k === 'park') { s.h = 0; s.gnd = true; set('ground'); }
  else if (k === 'recce') { s.s = ORB.c; s.l = -ORB.R; s.h = ORB.h; s.us = ORB.v; set('orbit'); }
  else if (k === 'turn') { s.s = 20; s.h = HOV; set('hover'); }
  else if (k === 'dep') { s.s = r === 'early' ? 34 : r === 'run' ? -31 : -20; s.h = HOV; set('hover'); }
  else if (k === 'pdep') { s.s = 1.5; s.h = HOV; set('hover'); }
  else { s.s = k === 'land' ? -430 : r === 'steep' ? -330 : -450; s.h = path(s.s); if (k === 'land' && r === 'sink') s.h = 76; s.us = k === 'land' ? 45 * KTM : Math.min(50 * KTM, 3 / tg); set('fin'); }
  s.psi = 0; let lim = 0, luft = 0, w0;
  const srv = (g, x, u, vm, am) => clampR((clampR((g - x) * 0.45, -vm, vm) - u) * 1.0, -am, am);
  function pilot() {
    const c = { s: 0, l: 0, w: 0, psi: null }, hold = (S, L, v, a) => { c.s = srv(S, s.s, s.us, v || 1.2, a || 0.9); c.l = srv(L, s.l, s.ul, v || 1.2, a || 0.9); }, height = (h, v, g) => { c.w = clampR((h - s.h) * (g || 0.7), -(v || 2), v || 2); }, go = (v, w) => { c.s = clampR((v - s.us) * 0.5, -1.6, 1.6); c.l = clampR(-s.ul * 0.6 - s.l * 0.03, -0.8, 0.8); c.w = w; };
    switch (s.ph) {
      case 'orbit': { const dx = s.s - ORB.c, d = Math.hypot(dx, s.l), v = Math.hypot(s.us, s.ul), tx = -s.l / d, tl = dx / d, a = v * v / d + (d - ORB.R) * 0.06 + (s.us * dx + s.ul * s.l) / d * 0.35; c.s = -dx / d * a + tx * (ORB.v - v) * 0.4; c.l = -s.l / d * a + tl * (ORB.v - v) * 0.4; c.psi = Math.atan2(s.ul, s.us); height(ORB.h, 1.5); if (since() > 2 * Math.PI * ORB.R / ORB.v) end('ok'); break; }
      /* Anflug auf der Bahn */
      case 'fin': {
        const d = -s.s, g = path(s.s), gl = k === 'land' ? r === 'double' ? (s.s < sD ? Math.tan(8 * D2) : s.s < -4 ? (hD - HOV) / -(sD + 4) : 0) : r === 'vert' ? (d > 12 ? Math.tan(7 * D2) : 0) : r === 'sink' ? 0 : g < H0 - 0.05 ? tg : 0 : tg; let v = Math.sqrt(2 * 0.62 * Math.max(0, d)) * 0.98; const steil = gl > 0 ? 1.95 / gl : 99;   // höchstens 450 ft/min unter 30 kt
        v = Math.min(v, (k === 'land' ? 45 : 50) * KTM); if (k === 'land') { const dd = r === 'double' ? Math.max(0, sD - 6 - s.s) : r === 'vert' || r === 'sink' ? 1e3 : Math.max(0, d - dG); v = Math.min(v, Math.sqrt(steil * steil + 2 * 0.7 * dd)); if (r === 'sink') v = Math.min(v, Math.sqrt(9 + 2 * 0.75 * Math.max(0, d - 26))); } else v = Math.min(v, 3 / Math.max(0.05, gl), Math.sqrt(steil ** 2 + 2 * 0.6 * Math.max(0, d - 110)));
        c.s = clampR((v - s.us) * 0.9 - (v > 0.5 && d > 1 ? 0.3 : 0), -1.7, 0.7); c.l = clampR(-s.ul * 0.9 - s.l * 0.12, -0.9, 0.9); c.w = clampR(-gl * s.us + (g - s.h) * 0.55, s.as < 16 && r !== 'sink' ? o.ws > 22 ? -1.5 : r === 'double' ? -1.9 : -2.3 : -3.4, 2.4);
        if (k === 'land') {
          if (r === 'dummy' && s.s > -78) set('around'); if (r === 'sink' && d < 26) set('drop'); if (r === 'vert' && d < 1.2 && Math.abs(s.us) < 0.6) set('hogh');
          if (['single', 'double', 'vert'].includes(r) && s.h < g - 5 && s.s < 10 && lim > 1) { R.weak = true; set('around'); }
        } else if (s.h < g - 3.5 && lim > 0.4 && r !== 'press') { set('escape'); }
        if (r !== 'vert' && r !== 'sink' && d < 1.2 && Math.abs(s.us) < 0.7) set('hov'); break;
      }
      case 'around': go(60 * KTM, s.h < Ht + 9 && s.s < CLR.b + 4 ? 3 : 4); if (since() > 13) end(R.weak ? 'weak' : 'ok'); break;
      case 'escape': { c.l = clampR((20 - s.ul) * 0.5, -1.2, 3.2); c.s = clampR((-14 - s.us) * 0.4, -2.2, 0); c.w = -2.5 * sst(2, 5, since()) * sst(16, 9, since()); c.psi = Math.atan2(s.ul, s.us); if (since() > 13) end('escape'); break; }
      case 'hogh': hold(0, 0); height(path(0), 1.5); if (since() > 3) set('down'); break;
      case 'down': hold(0, 0); c.w = s.h > 6 ? -1.5 : -clampR((s.h - HOV + 0.3) * 0.4, 0.2, 1.5); if (s.h < HOV + 0.15) set('hov'); break;
      case 'drop': hold(0, 0, 3, 1.4); c.w = s.h > 30 ? -8 : 0.5; break;
      case 'hov': hold(0, 0); height(HOV, 1); if (since() > 4) set('touch'); break;
      case 'touch': hold(0, 0, 0.4, 0.5); c.w = -0.35; break;
      case 'hover': {
        hold(k === 'dep' ? (r === 'early' ? 34 : r === 'run' ? -31 : -20) : k === 'turn' ? 20 : 1.5, 0); height(HOV, 1); c.psi = 0; if (since() > (k === 'turn' ? 2.5 : 3.5)) set(k === 'turn' ? 'swing' : k === 'dep' ? (r === 'tower' ? 'up' : 'dash') : r === 'climb' ? 'vup' : 'edge'); break; }
      /* Drehen in der Lichtung */
      case 'swing': {
        const t = since(), h = r === 'box' ? HOV : HOV + 0.5; height(h, 1);
        if (r === 'mast') { const a = 180 * D2 * sst(0, 16, t); hold(20, 0); c.psi = a; if (t > 19) end('ok'); }
        else if (r === 'tail') { const a = 180 * D2 * sst(0, 22, t), L = -H.tr[0], q = [20 - L + L * Math.cos(a), L * Math.sin(a)]; c.s = clampR(((q[0] - s.s) * 1.2 - s.us) * 1.6, -1.6, 1.6); c.l = clampR(((q[1] - s.l) * 1.2 - s.ul) * 1.6, -1.6, 1.6); c.psi = a; if (t > 26) end('ok'); }
        else { const a = 90 * D2 * (sst(15, 23, t)), L = 13 * sst(0, 13, t); c.s = srv(20, s.s, s.us, 1.2, 0.9); c.l = clampR(((L - s.l) * 1.2 - s.ul) * 1.6, -1.6, 1.6); c.psi = a; if (t > 27) end('ok'); } break;
      }
      /* Start aus der Lichtung */
      case 'up': hold(-20, 0, 1, 0.8); c.w = 4; if (s.h > Ht + 5) set('trans'); if (since() > 4 && s.w < 0.45 && s.h < Ht + 5) { luft += DT; if (luft > 1.6) { R.weak = true; set('back'); } } else luft = 0; break;
      case 'back': hold(-20, 0, 1, 0.8); c.w = s.h > 6 ? -1.4 : -clampR(s.h * 0.35, 0.3, 1.4); break;
      case 'trans': go(60 * KTM, s.us < 9 ? 1.4 : 3.6); if (since() > 14) end('ok'); break;
      case 'dash': if (r === 'early') { c.s = 1.7; c.w = s.s < 62 ? 1.1 : 3; c.l = -s.ul - s.l * 0.1; } else { const e = s.us + wx * 0.4; c.s = since() < 20 && e < 13 ? 1.75 : clampR((13 - s.us) * 0.5, -0.5, 1.4); c.l = -s.ul - s.l * 0.1; if (e < 9.2) height(HOV + 0.3, 0.6); else { c.w = 5.5; c.s = clampR((10.5 - s.us) * 0.5, -0.9, 0.6); if (R.ev.etl === undefined) R.ev.etl = s.t; if (s.h > Ht + 8) set('trans'); } } if (since() > 25) end('ok'); break;
      /* Start vom Gipfel */
      case 'edge': c.l = -s.ul - s.l * 0.1; c.s = clampR((60 * KTM - s.us) * 0.5, -1, since() < 1.5 ? 0.9 : 1.9); if (r === 'level') { height(HOV + 1.2, 1.2); if (s.us + wx > 52 * KTM) c.w = 4.5; } else { const g = s.h - gr(s.s, s.l); c.w = clampR(-s.us * 0.85 * sst(3, 14, s.s) + (9 - g) * 0.25 * sst(20, 50, s.s), -11, 2); if (s.us > 24) c.s = 0; } if (since() > (r === 'level' ? 20 : 16)) end('ok'); break;
      case 'vup': hold(1.5, 0, 1, 0.8); c.w = 2.2; if (s.h > 32) set('trans'); if (since() > 26) end('ok'); break;
      case 'hand': c.s = 2.4 * cmd.y - 0.12 * s.us; c.l = 2.4 * cmd.x - 0.2 * s.ul; c.w = cmd.z * 3; break;
      case 'ground': break;
    }
    return c;
  }
  let gT = 0, tot = false;
  function step() {
    if (R.end !== null && !o.hand && s.t > R.tEnd + (['tree', 'hard', 'slope', 'tail'].includes(R.end) ? 4 : 3)) return false; const dt = DT;
    if (tot) { s.t += dt; return true; } const c = pilot(), W = wind(s.s, s.l, s.h), vs = s.us + wx * W.k, vl = s.ul + wy * W.k, V = Math.hypot(vs, vl), g = gr(s.s, s.l), lee = W.w < -0.12 * o.ws * KTM ? 1 : 0;
    /* Wind: Böen im Lee; ein Wechsel der Strömung hebt oder senkt den Hubschrauber, bevor der Pilot nachregelt */
    const bo = lee * o.ws * KTM * 0.1 * (Math.sin(s.t * 2.3) + 0.7 * Math.sin(s.t * 3.7 + 1)), wa = W.w + bo; s.waf += (wa - s.waf) * dt / 1.6;
    /* Polster am Boden: gemittelt über die Rotorfläche, am Gipfel fällt der Boden daneben ab */
    let q = 0; if (s.h - g < 26) { for (let i = 0; i < 9; i++) { const a = i * 0.785, rr = i === 8 ? 0 : 0.72 * H.R; q += igeQ(H, s.h + H.hub - gr(s.s + rr * Math.cos(a), s.l + rr * Math.sin(a))) / 9; } }
    if (s.ph !== 'ground') {
      const kf = dt / (0.32 + dt); s.fs += (clampR(c.s, -3.6, 3.6) - s.fs) * kf; s.fl += (clampR(c.l, -4.2, 4.2) - s.fl) * kf;
      const az = clampR((c.w - s.w) * 1.3, -2.6, 2.4), hor = Math.hypot(s.fs, s.fl) * M, Tm = thMax(H, at, pa * (o.hand ? 1 : 1), V, s.w - W.w, q), Tv = Math.sqrt(Math.max(0, Tm * Tm - hor * hor));
      /* Wirbelring: wenig Fahrt, schnelles Sinken gegen die Luft, Leistung am Rotor */
      const vi = vi0(H, at, M), sink = -(s.w - W.w), ring = sst(0.42, 0.75, sink / vi) * (1 - sst(1.5, 1.9, sink / vi)) * sst(17, 9, V); R.ring = Math.max(R.ring || 0, ring);
      const want = M * (G + az), T = Math.min(want, Tv) * (1 - 0.24 * ring); lim = want > Tv * 1.002 ? lim + dt : Math.max(0, lim - 2 * dt); s.Tz += (T - s.Tz) * dt / (0.22 + dt);
      const steig = (wa - s.waf) * 0.75; s.w += (s.Tz / M - G + steig) * dt; s.us += s.fs * dt; s.ul += s.fl * dt; s.s += s.us * dt; s.l += s.ul * dt; s.h += s.w * dt; s.P = Math.min(pa, pReq(H, at, Math.hypot(s.Tz, hor), V, s.w - W.w, q)); if (want > Tv) s.P = pa;
      if (c.psi !== null) { let d = c.psi - s.psi; d = Math.atan2(Math.sin(d), Math.cos(d)); s.psi += clampR(d * 3, -1.2, 1.2) * dt; }
    } else { gT += dt; s.P += (0.3 * pa - s.P) * dt * 1.2; s.Tz += (0.1 * M * G - s.Tz) * dt * 1.4; s.pit *= 0.95; s.rol *= 0.95; if (gT > 3 && k !== 'park') end(R.weak ? 'weak' : 'ok'); }
    const cp = Math.cos(s.psi), sp = Math.sin(s.psi), dg = 0.5 * at.rho * H.f * V * V / M, af = s.fs * cp + s.fl * sp + dg, ar = s.fl * cp - s.fs * sp; if (s.ph !== 'ground') { s.pit += (-Math.atan2(af, G) - s.pit) * Math.min(1, dt * 6); s.rol += (Math.atan2(ar, G) - s.rol) * Math.min(1, dt * 6); }
    /* Berührungen */
    const g1 = gr(s.s, s.l); if (s.h <= g1 + 0.02 && s.ph !== 'ground') {
      R.vT = -s.w; R.sT = Math.hypot(s.us, s.ul); R.off = Math.hypot(s.s, s.l); s.h = g1; const flach = Math.max(...[[4, 0], [-4, 0], [0, 4], [0, -4]].map(([a, b]) => Math.abs(gr(s.s + a, s.l + b) - g1))) < 1.6;
      if (R.vT > 2.6 || !flach || R.sT > 3) { end(!flach ? 'slope' : 'hard'); tot = true; } else { set('ground'); s.us = s.ul = s.fs = s.fl = 0; } s.w = 0; }
    let ga = [99, 99]; if (site === 'clr') { ga = treeGap(H, Ht, s.s, s.l, s.h, s.psi); R.gapMin = Math.min(R.gapMin, ga[0]); R.heckMin = Math.min(R.heckMin, ga[1]); if (Math.min(...ga) < 0 && !tot) { R.hit = ga[0] < ga[1] ? 'rotor' : 'tail'; R.tHit = s.t; end(k === 'turn' ? 'tail' : 'tree'); tot = true; } }
    s.ga = ga; s.as = V; s.wa = wa; s.hog = pReq(H, at, M * G, 0, 0, q); if (s.ph !== 'ground') R.pMax = Math.max(R.pMax, s.P / pa); s.t += dt; if (s.t > 0.3) R.sMax = Math.max(R.sMax, -s.w); return true;
  }
  const rec = () => { R.T.push(s.t); R.PH.push(s.ph); const v = { s: s.s, l: s.l, h: s.h, us: s.us, ul: s.ul, w: s.w, psi: s.psi, pit: s.pit, rol: s.rol, P: s.P, as: s.as === undefined ? Math.hypot(s.us + wx, s.ul + wy) : s.as, wa: s.wa || 0, ga: s.ga ? s.ga[0] : 99, gt: s.ga ? s.ga[1] : 99, th: s.Tz, hog: s.hog || 0 }; for (const c of CHAN) R[c].push(v[c]); };
  return { o, R, s, cmd, step, rec, lim: () => lim };
}
const TMAX = 130, FLC = new Map();
function flight(o0) {
  const o = Object.assign({}, FDEF, o0), k = JSON.stringify(o); if (FLC.has(k)) return FLC.get(k); const Q = mkSim(o), R = Q.R; Q.rec(); while (Q.s.t < (o.kind === 'park' ? 20 : TMAX)) { const go = Q.step(); if (!go) break; Q.rec(); }
  R.n = R.T.length; R.last = R.T[R.n - 1]; if (R.end === null) R.end = o.kind === 'park' ? 'ok' : 'time'; if (R.tEnd === undefined) R.tEnd = R.last; if (FLC.size > 60) FLC.clear(); FLC.set(k, R); return R;
}
function stateAt(R, t) { const f = clampR(t / R.dt, 0, R.n - 1), i = Math.max(0, Math.min(R.n - 2, Math.floor(f))), k = f - i, h = { t, ph: R.PH[Math.min(R.n - 1, Math.round(f))] }; for (const c of CHAN) h[c] = c === 'psi' && Math.abs(R[c][i + 1] - R[c][i]) > 3 ? R[c][i] : lerpR(R[c][i], R[c][i + 1], k); return h; }
if (typeof module !== 'undefined') module.exports = { HD, KIND, CHAN, SITE, CLR, EDGE, DEAD, LEIT, Y0, PK, GR, G, KTM, FTM, FPM, D2, HOV, R44P, hAt, clrD, groundR, siteW, siteK, treeGap, kron, seesSpot, clrAng, atmo, pAv, pReq, igeQ, thMax, hogeM, higeM, demarc, windAt, mkSim, flight, stateAt, FDEF, wdOf };
