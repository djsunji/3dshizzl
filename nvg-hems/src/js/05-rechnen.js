// Rechenkern (auch mit node prüfbar): Licht der Nacht, Verstärkung der Brille, Sehschärfe, Wetterminima, Flüge und Handsteuerung.
// Welt: 1 Einheit = 1 m, x nach Osten, z nach Süden, y nach oben. Spital bei (0, 0), Deck 32 m; Unfallstelle bei SITE.
const FTM = 0.3048, KTM = 0.514444, NMM = 1852, G0 = 9.81;
const clampR = (x, a, b) => Math.max(a, Math.min(b, x)), lerpR = (a, b, k) => a + (b - a) * k, sst = (a, b, x) => { const t = clampR((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const DECK = 32, SITE = { x: 6500, z: -700 }, D145 = 13.54;
const LINE = { x: 5600, h: 45, sp: 320, z0: -2400, z1: 2400, sag: 9 }, MASTS = [{ x: 3300, z: -420, h: 130, art: 'led' }, { x: 3300, z: 380, h: 130, art: 'bulb' }], POLES = { x: 6592, h: 11 };

/* ---------- Licht der Nacht (Millilux) ---------- */
// phase: beleuchteter Anteil 0 … 1, el: Mondhöhe in Grad, cl: Bewölkung 0 … 1, town: Stadtschein in mlx
function moonMlx(phase, el) { return el <= 0 ? 0 : 250 * Math.pow(phase, 3.2) * Math.pow(Math.sin(el * Math.PI / 180), 1.15); }
function lux(o) { const cl = o.cl || 0, m = moonMlx(o.phase, o.el) * (1 - 0.93 * cl), s = 1 * (1 - 0.85 * cl), t = (o.town || 0); return { moon: m, star: s, town: t, sum: m + s + t }; }
const MINLX = 1.5;                                  // empfohlenes Minimum für die Planung (GM zu SPA.NVIS)
// Sehschärfe 20/x: Brille etwa 20/40 bei gutem Licht, 20/80 bei Sternenlicht (DOT/FAA/RD-94/21); blosses Auge nachts 20/200 und schlechter
function acuity(E) { const P = [[0.05, 170], [0.1, 140], [1, 80], [10, 45], [30, 40], [1000, 40]]; return interp(P, E); }
function acuityEye(E) { return interp([[0.05, 600], [1, 400], [10, 300], [100, 200], [250, 160], [1000, 120]], E); }
function interp(P, E) { const e = Math.log10(clampR(E, P[0][0], P[P.length - 1][0])); for (let i = 1; i < P.length; i++) { const a = Math.log10(P[i - 1][0]), b = Math.log10(P[i][0]); if (e <= b + 1e-9) return lerpR(P[i - 1][1], P[i][1], (e - a) / (b - a)); } return P[P.length - 1][1]; }
// Verstärkung im Bild: hält die Helligkeit gleich, bis die Röhre am Anschlag ist; helle Lampen im Blickfeld regeln sie zurück
const GMAX = 105, GTAR = 0.62;
function gainOf(E, glare) { const a = E / 100 * 0.42; return Math.min(GMAX, GTAR / Math.max(1e-6, a + (glare || 0))); }
const noiseOf = (E, glare) => clampR(0.34 * Math.pow(Math.max(0.05, E), -0.55), 0.012, 0.55);
// Empfindlichkeit: Wellenlänge in nm → 0 … 1. Brille mit Klasse-B-Filter 665 … 930 nm, Auge am Tag 400 … 700 nm
const sensN = l => sst(650, 690, l) * (1 - sst(880, 935, l)), sensE = l => Math.exp(-Math.pow((l - 555) / 45, 2) / 1.0);
const SRC = { led: ['Red LED', l => Math.exp(-Math.pow((l - 625) / 9, 2))], bulb: ['Red light bulb', l => sst(600, 640, l) * (0.35 + 0.65 * sst(600, 900, l))], blue: ['Blue LED', l => Math.exp(-Math.pow((l - 465) / 12, 2))], leaf: ['Leaves', l => 0.05 + 0.1 * Math.exp(-Math.pow((l - 550) / 35, 2)) + 0.75 * sst(685, 745, l)] };
function seen(k, w) { let a = 0, b = 0; for (let l = 380; l <= 1000; l += 2) { const s = SRC[k][1](l); a += s * w(l); b += s; } return a / b; }

/* ---------- HEMS-Wetterminima, Leistungsklasse 1 und 2 (SPA.HEMS.120) ---------- */
// Nacht: Wolkenuntergrenze 1,200 ft; Sicht 2,500 m mit zwei Piloten, 3,000 m mit einem Piloten (und technischem Besatzungsmitglied)
function minima(o) {
  if (o.night) return { base: 1200, vis: o.pilots === 2 ? 2500 : 3000, enr: 1000 };
  const c = o.base; if (c >= 500) return { base: 500, vis: null, enr: null }; if (c >= 400) return { base: 400, vis: o.pilots === 2 ? 1000 : 2000, enr: null }; return { base: 300, vis: o.pilots === 2 ? 2000 : 3000, enr: null };
}
const wxOk = o => { const m = minima(o); return o.base >= m.base && (m.vis === null ? o.vis >= 1500 : o.vis >= m.vis); };
const siteSize = night => night ? [4 * D145, 2 * D145] : [2 * D145, 2 * D145];

/* ---------- Flüge: Weg aus Punkten, Geschwindigkeit und Höhe über den Weg, daraus Zeit, Querlage und Neigung ---------- */
function curve(P) {                                  // Catmull-Rom, auf gleichmässige Schritte von 5 m verteilt
  const R = [], n = P.length, at = i => P[clampR(i, 0, n - 1)]; for (let i = 0; i < n - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), L = Math.hypot(c[0] - b[0], c[1] - b[1]), m = Math.max(2, Math.ceil(L / 3)), ta = Math.pow(Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, 0.5), tb = Math.pow(L || 1, 0.5), tc = Math.pow(Math.hypot(d[0] - c[0], d[1] - c[1]) || 1, 0.5);
    for (let k = 0; k < m; k++) { const u = k / m, f = j => { const m1 = tb * ((b[j] - a[j]) / ta - (c[j] - a[j]) / (ta + tb) + (c[j] - b[j]) / tb), m2 = tb * ((c[j] - b[j]) / tb - (d[j] - b[j]) / (tb + tc) + (d[j] - c[j]) / tc), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * b[j] + (u3 - 2 * u2 + u) * (i === 0 ? c[j] - b[j] : m1) + (-2 * u3 + 3 * u2) * c[j] + (u3 - u2) * (i === n - 2 ? c[j] - b[j] : m2); }; R.push([f(0), f(1)]); } }
  R.push(P[n - 1].slice()); const s = [0]; for (let i = 1; i < R.length; i++) s.push(s[i - 1] + Math.hypot(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1])); const len = s[s.length - 1]; let j = 0;
  const pos = q => { q = clampR(q, 0, len); if (s[j] > q) j = 0; while (j < s.length - 2 && s[j + 1] < q) j++; const k = (q - s[j]) / Math.max(1e-6, s[j + 1] - s[j]); return [lerpR(R[j][0], R[j + 1][0], k), lerpR(R[j][1], R[j + 1][1], k)]; };
  return { len, pos, dir: q => { const a = pos(q - 12), b = pos(q + 12); return Math.atan2(b[1] - a[1], b[0] - a[0]); }, near: (x, z, from) => { let b = 0, m = 1e9; for (let q = from || 0; q <= len; q += 5) { const p = pos(q), d = Math.hypot(p[0] - x, p[1] - z); if (d < m) { m = d; b = q; } } return b; } };
}
const tabl = (L, s) => { if (s <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (s <= L[i][0]) return lerpR(L[i - 1][1], L[i][1], sst(0, 1, (s - L[i - 1][0]) / Math.max(1e-6, L[i][0] - L[i - 1][0]))); return L[L.length - 1][1]; };
const tabLin = (L, s) => { if (s <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (s <= L[i][0]) return lerpR(L[i - 1][1], L[i][1], (s - L[i - 1][0]) / Math.max(1e-6, L[i][0] - L[i - 1][0])); return L[L.length - 1][1]; };
const ROUTE = [[0, 0], [260, 0], [900, -60], [2000, -40], [3300, -20], [4300, -330], [5300, -930], [6100, -1110], [6500, -1120], [6797, -997], [6920, -700], [6797, -403], [6500, -280], [5900, -260], [5250, -262], [5020, -480], [5230, -696], [5600, -700], [6100, -700], [6500, -700]];
const KINDS = { mission: 1, roof: 1, site: 1, imc: 1, fail: 1, hand: 1, lab: 1 };
const DT = 0.1;
function flight(o) {
  o = Object.assign({ kind: 'mission', react: 'norm' }, o); const R = { o, dt: DT, T: [], x: [], z: [], h: [], v: [], w: [], psi: [], bank: [], pit: [], PH: [], s: [], ev: {} };
  const add = (t, x, z, h, v, w, psi, bank, pit, ph, s) => { R.T.push(t); R.x.push(x); R.z.push(z); R.h.push(h); R.v.push(v); R.w.push(w); R.psi.push(psi); R.bank.push(bank); R.pit.push(pit); R.PH.push(ph); R.s.push(s); if (R.ev[ph] === undefined) R.ev[ph] = t; };
  if (o.kind === 'roof' || o.kind === 'lab' || o.kind === 'site') { const a = o.kind === 'site'; for (let t = 0; t <= 60; t += DT) add(t, a ? SITE.x : 0, a ? SITE.z : 0, a ? 0 : DECK, 0, 0, 0, 0, 0, 'park', 0); return end(R); }
  const air = o.kind === 'imc' || o.kind === 'fail', P = air ? (o.react === 'back' ? [[1200, -40], [2600, -30], [3500, -20], [4050, 60], [4330, 330], [4200, 700], [3700, 860], [2600, 860], [900, 860]] : [[1200, -40], [3000, -30], [6000, -20], [9000, -10], [11000, 0]]) : ROUTE, C = curve(P), len = C.len;
  let V, H, phs; const kt = KTM;
  if (air) { const wolke = 5000 - 1200;                       // Weg bis zur Wolkenbank
    if (o.react === 'back') { V = [[0, 62], [1300, 62], [2100, 42], [len, 60]]; H = [[0, 300], [len, 300]]; phs = [[0, 'cruise'], [2050, 'turn'], [C.near(3700, 860), 'home']]; }
    else if (o.kind === 'imc') { V = [[0, 62], [wolke - 200, 62], [wolke + 700, 41], [len, 41]]; H = [[0, 300], [wolke + 350, 300], [len, 300 + (len - wolke - 350) * 0.19]]; phs = [[0, 'cruise'], [wolke, 'inside'], [wolke + 350, 'climb']]; }
    else { V = [[0, 62], [1500, 62], [2300, 46], [len, 46]]; H = [[0, 300], [1650, 300], [5200, 760], [len, 760]]; phs = [[0, 'cruise'], [1300, 'dark'], [1650, 'climb'], [5200, 'home']]; } }
  else { const orb = C.near(6500, -1120), base = C.near(5900, -260, orb), fin = C.near(5300, -699, base);
    V = [[0, 2], [60, 9], [300, 31], [1200, 62], [orb - 900, 62], [orb - 100, 33], [base, 33], [fin, 31], [len - 750, 26], [len - 260, 14], [len - 60, 4.5], [len, 0.9]];
    H = [[0, DECK + 9], [90, DECK + 14], [400, 85], [2300, 300], [orb - 1500, 300], [orb - 150, 150], [base, 150], [fin, 140]]; const gs = 140 / (len - fin); H.push([len - 40, 6], [len, 4]); void gs;
    phs = [[0, 'dep'], [420, 'climb'], [2300, 'cruise'], [orb - 1500, 'descent'], [orb, 'recon'], [base, 'base'], [fin, 'final'], [len - 260, 'short']]; R.sF = fin; }
  const hAtS = s => tabLin(H, s); let t = 0, s = 0, v = 0, x0 = P[0][0], z0 = P[0][1], bank = 0, pit = 0, vp = 0;
  if (!air) { for (; t < 5; t += DT) add(t, 0, 0, DECK, 0, 0, 0, 0, 0, 'ready', 0); for (let k = 0; k < 60; k++, t += DT) add(t, 0, 0, DECK + 9 * sst(0, 6, k * DT), 0, 9 / 6, 0, 0, 0.02, 'lift', 0); }
  else { v = vp = tabl(V, 0); }
  let hp = air ? H[0][1] : DECK + 9, psi0 = C.dir(0), lh = hp, n = 0;
  while (s < len - 0.05 && n++ < 9000) {
    const vt = tabl(V, s), am = 2.2; v += clampR(vt - v, -am * DT, am * DT); if (v < 0.9) v = 0.9; s = Math.min(len, s + v * DT); t += DT;
    const [x, z] = C.pos(s), psi = C.dir(s); let dp = psi - psi0; dp -= Math.round(dp / (2 * Math.PI)) * 2 * Math.PI; psi0 += dp; const bt = Math.atan(v * dp / DT / G0); bank += (clampR(bt, -0.5, 0.5) - bank) * 0.09; const acc = (v - vp) / DT; vp = v; pit += (clampR(-acc * 0.055, -0.13, 0.13) - pit) * 0.06;
    // Höhe geglättet, damit die Knicke der Tabelle nicht spürbar sind
    const ht = hAtS(s); lh += (ht - lh) * 0.09; const w = (lh - hp) / DT; hp = lh; let ph = phs[0][1]; for (const [a, b] of phs) if (s >= a) ph = b; add(t, x, z, lh, v, w, psi0, bank, pit, ph, s);
  }
  if (!air) { const hl = lh, pe = psi0; for (let k = 1; k <= 60; k++) { t += DT; add(t, SITE.x, SITE.z, hl * (1 - sst(0, 6, k * DT)), 0, -hl / 6, pe, 0, 0.02 * (1 - k / 60), 'land', s); } for (let k = 0; k < 60; k++) { t += DT; add(t, SITE.x, SITE.z, 0, 0, 0, pe, 0, 0, 'down', s); } }
  return end(R);
}
function end(R) { R.n = R.T.length; R.last = R.T[R.n - 1]; return R; }
const CH = ['x', 'z', 'h', 'v', 'w', 'psi', 'bank', 'pit', 's'];
function stateAt(R, t) { const q = clampR(t / R.dt, 0, R.n - 1), i = Math.min(R.n - 2, Math.floor(q)), k = q - i, o = { t, ph: R.PH[Math.min(R.n - 1, Math.round(q))] }; for (const c of CH) o[c] = lerpR(R[c][i], R[c][i + 1], k); return o; }

/* ---------- Selbst fliegen: Quer- und Höhenbefehl, Loslassen heisst geradeaus und Höhe halten ---------- */
function handNew() { return { t: 0, x: 1500, z: -40, h: 300, v: 55, vt: 55, w: 0, psi: 0, bank: 0, pit: 0, ph: 'hand', end: null, line: false, minLine: null }; }
function lineH(z) { const u = ((z - LINE.z0) % LINE.sp + LINE.sp) % LINE.sp / LINE.sp; return LINE.h - 4 * LINE.sag * u * (1 - u); }
function handStep(s, c, dt, hAt) {      // c: { x: −1 … 1 quer, y: −1 … 1 steigen, v: −1 … 1 schneller }
  if (s.end) return s; s.t += dt; s.vt = clampR(s.vt + c.v * 9 * dt, 8, 67); s.v += clampR(s.vt - s.v, -2.6 * dt, 2.6 * dt); const vk = clampR(s.v / 30, 0.45, 1); s.bank += (c.x * 0.5 * vk - s.bank) * Math.min(1, 2 * dt); s.psi += G0 * Math.tan(s.bank) / Math.max(12, s.v) * dt; s.w += (c.y * 6 - s.w) * Math.min(1, 1.6 * dt); s.pit += (clampR(-(s.vt - s.v) * 0.02, -0.12, 0.12) + 0.02 * c.y - s.pit) * Math.min(1, 1.5 * dt);
  const x0 = s.x; s.x += Math.cos(s.psi) * s.v * dt; s.z += Math.sin(s.psi) * s.v * dt; s.h += s.w * dt; const g = hAt ? hAt(s.x, s.z) : 0;
  if ((x0 - LINE.x) * (s.x - LINE.x) <= 0 && s.z > LINE.z0 && s.z < LINE.z1) { const over = s.h - LINE.h; s.minLine = over; if (s.h < LINE.h + 3 && s.h > lineH(s.z) - 6) { s.end = 'wire'; return s; } if (over < 30) s.near = true; }
  for (const m of MASTS) if (Math.hypot(s.x - m.x, s.z - m.z) < 26 && s.h < m.h + 6) { s.end = 'mast'; return s; }
  if (s.h - g < 1.5) { s.end = 'ground'; return s; }
  const d = Math.hypot(s.x - SITE.x, s.z - SITE.z); if (d < 160 && s.h < 75 && s.v < 21) { s.end = 'site'; return s; } if (Math.hypot(s.x - 4000, s.z) > 7500 || Math.abs(s.z) > 3200) s.end = 'lost'; return s;
}
if (typeof module !== 'undefined') module.exports = { FTM, KTM, NMM, DECK, SITE, D145, LINE, MASTS, POLES, moonMlx, lux, MINLX, acuity, acuityEye, gainOf, noiseOf, GMAX, sensN, sensE, SRC, seen, minima, wxOk, siteSize, flight, stateAt, handNew, handStep, lineH, ROUTE, KINDS };
