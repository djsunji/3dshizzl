// Rechenkern ohne Browser (auch mit node prüfbar, siehe ../pruefen.js): Gelände, Orte, Drohnen, Regeln am Ort, Flugwege aller Szenen,
// Flugbewilligungen als Volumen in Raum und Zeit, Übungsfragen.
// Lage in Metern: x nach Osten, z nach Süden, h über dem Boden der Ebene. Zeit in Sekunden.
const RAD = Math.PI / 180, NM = 1852, KT = NM / 3600, FT = 0.3048;
const clampR = (v, a, b) => Math.max(a, Math.min(b, v)), lerpR = (a, b, u) => a + (b - a) * u;
const sst = (a, b, x) => { const t = clampR((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hshR = (i, j) => { let h = (Math.floor(i) * 374761393 + Math.floor(j) * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnR = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerpR(lerpR(hshR(i, j), hshR(i + 1, j), u), lerpR(hshR(i, j + 1), hshR(i + 1, j + 1), u), v); };

/* ---------- Orte ---------- */
const RW = { x0: -5300, x1: -2700, z: 1700, aim: -3000 };          // Piste 09/27; Aufsetzpunkt der 27 liegt 300 m hinter der Schwelle
const FELD = { x: 3600, z: 2900 };                                  // Wiese mit Pilot, mehr als 5 km von der Piste
const HUEGEL = { x: 4900, z: 3750, h: 118, s: 340 };
const MAST = { x: 3950, z: 3300, h: 140 };
const DORF = { x: 3950, z: 2560, r: 105 };                          // Dorf beim Feld
const SPITAL = { x: 0, z: 0, h: 32 }, STARTP = { x: -50, z: 31, h: 29.5 }, LABOR = { x: 934, z: 18, h: 13 }, TURM = { x: 912, z: 0, h: 66 };
const CTR = { x0: -11500, x1: 6500, z0: -4400, z1: 7800, top: 1370 };  // Kontrollzone, vereinfacht als Rechteck, bis 4,500 ft
const US = { x0: -1050, x1: 1650, z0: -1150, z1: 1150, top: 150 };     // U-space-Luftraum über der Stadt, bis 500 ft
const PLATZ = { x0: -5650, x1: -2350, z0: 1520, z1: 2420 };            // Flugplatzareal
const GEO = [{ id: 'heli', n: 'Hospital helipad', x: 0, z: 0, r: 190, top: 150 }, { id: 'event', n: 'Open-air event', x: 470, z: -470, r: 150, top: 150, temp: true }];
function hAt(x, z) {                              // Höhe des Geländes über der Ebene (m)
  const r = Math.hypot(x, z), q = Math.abs(z - 1700), side = q / (1 + Math.max(0, Math.abs(x) - 4000) * 0.00004);
  const hill = sst(4600, 8200, side + Math.max(0, r - 13500) * 0.7), n = vnR(x * 0.00042 + 11, z * 0.00042 + 4) * 0.65 + vnR(x * 0.0011 + 3, z * 0.0011 + 9) * 0.25 + vnR(x * 0.0032, z * 0.0032) * 0.1;
  const berg = sst(11500, 19000, r) * sst(6500, 12500, q + Math.max(0, r - 16500)), k = 1 - Math.abs(2 * vnR(x * 0.00021 + 31, z * 0.00021 + 7) - 1), k2 = 1 - Math.abs(2 * vnR(x * 0.00055 + 5, z * 0.00055 + 17) - 1), k3 = 1 - Math.abs(2 * vnR(x * 0.0017 + 8, z * 0.0017 + 2) - 1);
  const d = Math.hypot(x - HUEGEL.x, (z - HUEGEL.z) * 0.8) / HUEGEL.s;
  return hill * (40 + 320 * n) + berg * (250 + 1500 * k * k + 620 * k2 * k2 * k + 210 * k3) + (d < 3.2 ? HUEGEL.h * Math.exp(-d * d) * sst(3.2, 2.2, d) : 0);
}
const gpH = x => Math.max(0, (x - RW.aim) * Math.tan(3 * RAD));     // Höhe des 3°-Gleitwegs der 27
const rwyDist = (x, z) => Math.hypot(Math.max(RW.x0 - x, 0, x - RW.x1), z - RW.z);
const inBox = (b, x, z) => x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1;
// Rand der Stadt: negativ = in der Stadt (gleiche Form wie im Boden-Shader)
const stadtR = (x, z) => Math.hypot((x - 330) * 0.62, z * 0.9) - 860 - 380 * (vnR(x * 0.0026 + 8, z * 0.0026) - 0.5);
const dorfD = (x, z) => Math.hypot(x - DORF.x, (z - DORF.z) / 0.8) - DORF.r;

/* ---------- Drohnen: echte Muster (Masse in g, grösste Breite in m, v in m/s) ---------- */
const UA = {
  mini: { n: 'DJI Mini 4 Pro', s: 'Mini 4 Pro', cls: 'C0', g: 249, w: 0.37, v: 12, sub: 'A1' },
  air3: { n: 'DJI Air 3', s: 'Air 3', cls: 'C1', g: 720, w: 0.5, v: 15, sub: 'A1' },
  m3e: { n: 'DJI Mavic 3 Enterprise', s: 'Mavic 3E', cls: 'C2', g: 915, w: 0.5, v: 15, sub: 'A2' },
  m350: { n: 'DJI Matrice 350 RTK', s: 'Matrice 350', cls: 'C3', g: 6470, w: 1.35, v: 17, sub: 'A3' },
  m2: { n: 'Matternet M2', s: 'Matternet M2', cls: '', g: 11500, w: 1.28, v: 10, sub: '' },
};
const kj = (m, v) => 0.5 * m * v * v / 1000;
const arcmin = (w, d) => 2 * Math.atan(w / 2 / Math.max(0.1, d)) / RAD * 60;

/* ---------- Regeln am Ort: was braucht dieser Flug? agl in m ---------- */
// Schweizer Regeln zu Flugplätzen nach BAZL, Unterkategorien nach (EU) 2019/947. a: ok, ask (Bewilligung), no (nicht in der offenen Kategorie)
function check(ty, x, z, agl) {
  const u = UA[ty], L = [], rd = rwyDist(x, z), town = stadtR(x, z), dorf = dorfD(x, z), bvlos = ty === 'm2', heavy = u.g >= 250;
  const add = (a, k, t) => L.push({ a, k, t });
  if (bvlos) add('no', 'Category', 'Specific: beyond visual line of sight');
  else if (agl > 120) add('no', 'Height', 'Above 120 m: not in the open category');
  else add('ok', 'Height', 'Not above 120 m');
  if (!bvlos) {
    const inh = town < 0 || dorf < 0, near = Math.min(town / 0.75, dorf) < 150;
    if (u.sub === 'A3' && near) add('no', 'People', 'A3 needs 150 m to residential areas');
    else if (u.sub === 'A3') add('ok', 'People', 'A3: far from people and houses');
    else if (u.sub === 'A2') add('ok', 'People', inh ? 'A2: 30 m from uninvolved people, 5 m in low-speed mode' : 'A2: keep 30 m from people');
    else add('ok', 'People', ty === 'mini' ? 'A1: never over assemblies' : 'A1: no planned flight over people');
  }
  if (inBox(PLATZ, x, z)) add('ask', 'Aerodrome', 'On the aerodrome: permission for every drone');
  else if (rd <= 5000 && heavy) add('ask', 'Aerodrome', 'Within 5 km, 250 g or more: permission');
  else if (rd <= 5000) add('ok', 'Aerodrome', 'Within 5 km, but below 250 g');
  else if (inBox(CTR, x, z) && heavy && agl > 120) add('ask', 'CTR', 'Above 120 m in the CTR: permission');
  else if (inBox(CTR, x, z)) add('ok', 'CTR', 'In the CTR, not above 120 m');
  else add('ok', 'Aerodrome', 'Outside the CTR and 5 km');
  const us = inBox(US, x, z) && agl <= US.top;
  if (us) add('ask', 'U-space', 'Flight authorisation from a USSP');
  for (const g of GEO) if (Math.hypot(x - g.x, z - g.z) < g.r) add('ask', 'Zone', g.n + (g.temp ? ', temporary' : ''));
  return { L, res: L.some(l => l.a === 'no') ? 'no' : L.some(l => l.a === 'ask') ? 'ask' : 'ok', us, rd };
}

/* ---------- Flugwege ---------- */
// Weg durch Stützpunkte [t, x, h, z]: glatt, ohne Überschwingen der Höhe
function weg(K) {
  const n = K.length, m = K.map((k, i) => [1, 2, 3].map(c => { if (!i || i === n - 1) return 0; const a = (k[c] - K[i - 1][c]) / (k[0] - K[i - 1][0]), b = (K[i + 1][c] - k[c]) / (K[i + 1][0] - k[0]); return a * b <= 0 ? 0 : (c === 2 ? 2 * a * b / (a + b) : (a + b) / 2); }));
  if (K.fly) { [0, n - 1].forEach(i => { const j = i ? n - 2 : 1; [1, 2, 3].forEach(c => { m[i][c - 1] = (K[j][c] - K[i][c]) / (K[j][0] - K[i][0]); }); }); }
  return t => {
    if (t <= K[0][0]) return { x: K[0][1], h: K[0][2], z: K[0][3], vx: K.fly ? m[0][0] : 0, vh: 0, vz: K.fly ? m[0][2] : 0 };
    if (t >= K[n - 1][0]) return { x: K[n - 1][1], h: K[n - 1][2], z: K[n - 1][3], vx: K.fly ? m[n - 1][0] : 0, vh: 0, vz: K.fly ? m[n - 1][2] : 0 };
    let i = 0; while (K[i + 1][0] < t) i++;
    const d = K[i + 1][0] - K[i][0], u = (t - K[i][0]) / d, u2 = u * u, u3 = u2 * u, P = [], Q = [];
    for (let c = 0; c < 3; c++) { const a = K[i][c + 1], b = K[i + 1][c + 1], ma = m[i][c] * d, mb = m[i + 1][c] * d; P.push((2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * ma + (3 * u2 - 2 * u3) * b + (u3 - u2) * mb); Q.push(((6 * u2 - 6 * u) * a + (3 * u2 - 4 * u + 1) * ma + (6 * u - 6 * u2) * b + (3 * u2 - 2 * u) * mb) / d); }
    return { x: P[0], h: P[1], z: P[2], vx: Q[0], vh: Q[1], vz: Q[2] };
  };
}
// Stützpunkte aus Punkten [x, h, z] mit fester Geschwindigkeit ab t0
function takt(P, v, t0) { let t = t0; const K = [[t, ...P[0]]]; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]); t += Math.max(1, d / (Array.isArray(v) ? v[i - 1] : v)); K.push([t, ...P[i]]); } return K; }
const steh = (x, h, z) => () => ({ x, h, z, vx: 0, vh: 0, vz: 0 });
const kreis = (cx, h, cz, r, T, a0) => t => { const w = Math.PI * 2 / T, a = (a0 || 0) + w * t; return { x: cx + Math.cos(a) * r, h, z: cz + Math.sin(a) * r, vx: -Math.sin(a) * r * w, vh: 0, vz: Math.cos(a) * r * w, look: [cx, cz] }; };
// Anflug 27: 140 kt auf dem 3°-Gleitweg, Lage x zur Zeit t
const VAPP = 140 * KT;
const anflug = xs => t => { const x = xs - VAPP * t, h = gpH(x); return x > RW.aim + 40 ? { x, h, z: RW.z, vx: -VAPP, vh: -VAPP * Math.tan(3 * RAD), vz: 0, gear: 1, flap: 1 } : (() => { const tt = (xs - RW.aim - 40) / VAPP, s = t - tt, v = Math.max(8, VAPP - 1.9 * s), d = s < (VAPP - 8) / 1.9 ? VAPP * s - 0.95 * s * s : (VAPP * VAPP - 64) / 3.8 + 8 * (s - (VAPP - 8) / 1.9); return { x: Math.max(RW.x0 + 60, RW.aim + 40 - d), h: 0, z: RW.z, vx: -v, vh: 0, vz: 0, gear: 1, flap: 1, gnd: true }; })(); };
/* Lieferflug des Matternet M2: Spital → Labor, Reiseflug 90 m */
const M2H = 90, M2P = [[STARTP.x, STARTP.h, STARTP.z], [STARTP.x, M2H, STARTP.z], [70, M2H, -230], [640, M2H, -230], [LABOR.x, M2H, LABOR.z], [LABOR.x, LABOR.h, LABOR.z]];
const M2V = [3.5, 8, 8.5, 8, 3], M2K = takt(M2P, M2V, 2), M2T = M2K[M2K.length - 1][0];
const FOTO = [408, 620], FOTOE = [408, -780];                         // Fotoflug quer durch die Stadt (Mavic 3E)
const fotoP = h => [[FOTO[0], 0, FOTO[1]], [FOTO[0], h, FOTO[1]], [FOTOE[0], h, FOTOE[1]], [FOTOE[0], 0, FOTOE[1]]];

/* ---------- Flugbewilligung: Volumen je Teilstück mit Zeitfenster ---------- */
const HALB = 35, HV = 15, PUF = 20;                                   // halbe Breite, halbe Höhe (m), Zeitpuffer (s)
const volumen = K => K.slice(1).map((b, i) => { const a = K[i]; return { a: [a[1], a[2], a[3]], b: [b[1], b[2], b[3]], h0: Math.max(0, Math.min(a[2], b[2]) - HV), h1: Math.max(a[2], b[2]) + HV, t0: a[0] - PUF, t1: b[0] + PUF }; });
function segD(p, q, r, s) {                                          // kleinster Abstand zweier Strecken im Grundriss
  const pd = (P, A, B) => { const dx = B[0] - A[0], dz = B[1] - A[1], l = dx * dx + dz * dz, u = l ? clampR(((P[0] - A[0]) * dx + (P[1] - A[1]) * dz) / l, 0, 1) : 0; return Math.hypot(P[0] - A[0] - u * dx, P[1] - A[1] - u * dz); };
  const o = (A, B, C) => Math.sign((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]));
  if (o(p, q, r) * o(p, q, s) < 0 && o(r, s, p) * o(r, s, q) < 0) return 0; return Math.min(pd(p, r, s), pd(q, r, s), pd(r, p, q), pd(s, p, q));
}
function konflikt(A, B) {                                            // erstes Paar, das sich in Raum und Zeit überschneidet
  for (const a of A) for (const b of B) if (a.t0 < b.t1 && b.t0 < a.t1 && a.h0 < b.h1 && b.h0 < a.h1 && segD([a.a[0], a.a[2]], [a.b[0], a.b[2]], [b.a[0], b.a[2]], [b.b[0], b.b[2]]) < 2 * HALB) return [a, b]; return null;
}
// Antrag des Fotoflugs: Start dt Sekunden nach dem Lieferflug, Höhe h
function antrag(dt, h, prio) { const A = volumen(M2K), KB = takt(fotoP(h), [3.5, 12, 3], 2 + dt), B = volumen(KB), c = konflikt(A, B); return { A, B, KB, c, ok: !c || !!prio, prio: !!prio }; }

/* ---------- Szenen ---------- */
// id: { dur, ops, mk(op, S) → { act: [{ id, ty, f, n }], ev: [[t, Farbe, Titel, Text]] } }; f(t) gibt Lage und Geschwindigkeit, dazu wahlweise on, link, note
const F0 = [FELD.x, FELD.z];
const heliIn = () => { const K = takt([[4300, 260, -40], [2500, 210, -40], [912, 122, -30], [300, 62, -8], [90, 40, 0], [0, 34.2, 0], [0, 32, 0]], [55, 48, 30, 14, 6, 1.4], 0); K.fly = false; return K; };
const HK = heliIn(), HKT = HK[HK.length - 1][0];
const AUSW = { x: -264, z: -210, h: 0 };                              // Ausweichplatz des M2 (Hof, nordwestlich)
const SC = {
  all: { dur: 118, mk() {
    return { act: [
      { id: 'a321', ty: 'a321', n: 'A321neo', f: anflug(2700) },
      { id: 'm2', ty: 'm2', n: 'Matternet M2', f: weg(M2K) },
      { id: 'm350', ty: 'm350', n: 'Matrice 350', f: kreis(TURM.x, 74, TURM.z, 34, 70) },
      { id: 'mini', ty: 'mini', n: 'Mini 4 Pro', f: weg([[0, 560, 40, 760], [25, 640, 55, 800], [55, 700, 45, 720], [85, 600, 60, 690], [118, 560, 40, 760]]) },
      { id: 'h145', ty: 'h145', n: 'H145', f: weg([[0, 0, 32, 0], [48, 0, 32, 0], [58, 0, 48, 0], [74, -260, 85, 20], [100, -1450, 210, 80], [118, -2450, 300, 160]]) }],
    ev: [[1, 'blue', 'Delivery drone departs', 'Blood samples for the laboratory'], [50, 'amber', 'H145 lifts off', 'From the hospital roof'], [24, 'blue', 'A321neo on final', '3° glide path, runway 27']] }; } },
  line: { dur: 40, mk() { const k = ['mini', 'air3', 'm3e', 'm350', 'm2'], X = [-2.5, -1.6, -0.55, 0.9, 2.65]; return { act: k.map((ty, i) => ({ id: ty, ty, n: UA[ty].s, f: t => ({ x: F0[0] + X[i], h: 1.35 + 0.05 * Math.sin(t * 1.1 + i * 2), z: F0[1], vx: 0, vh: 0, vz: 0, hd: 180 }) })), ev: [] }; } },
  sub: { dur: 60, ops: ['a1', 'a2', 'a2s', 'a3'], mk(op) {
    const B = op === 'a3' ? [DORF.x, DORF.z] : [F0[0] + 60, F0[1]], c = { a1: ['mini', weg([[0, F0[0], 30, F0[1] + 18], [15, B[0] - 18, 25, B[1] + 26], [28, B[0] + 22, 25, B[1] + 30], [44, B[0] + 6, 35, B[1] + 55], [60, F0[0], 30, F0[1] + 18]])], a2: ['m3e', kreis(B[0], 22, B[1], 33, 60, 2)], a2s: ['m3e', kreis(B[0], 5, B[1], 7.5, 60, 2)], a3: ['m350', kreis(F0[0] - 40, 45, F0[1] - 40, 90, 60, 1.2)] }[op];
    return { act: [{ id: 'd', ty: c[0], n: UA[c[0]].s, f: c[1] }], ev: op === 'a1' ? [[13, 'amber', 'A single person below', 'Allowed with a C0 drone, but avoid it']] : [], B }; } },
  agl: { dur: 112, ops: ['follow', 'top'], mk(op) {
    const H = HUEGEL, top = hAt(H.x, H.z);
    if (op === 'top') return { act: [{ id: 'd', ty: 'air3', n: 'Air 3', f: t => { const u = clampR((t - 14) / 78, 0, 1), x = H.x - 1140 * u; return { x, h: top + 60 * sst(0, 14, t), z: H.z, vx: u > 0 && u < 1 ? -15 : 0, vh: 0, vz: 0 }; } }], ev: [[2, 'blue', 'Take-off from the hilltop', '60 m above the pilot'], [36, 'red', 'Above 120 m', 'The ground has dropped away']] };
    return { act: [{ id: 'd', ty: 'air3', n: 'Air 3', f: t => { const u = clampR((t - 22) / 84, 0, 1), x = H.x - 1140 + 1200 * u, g = hAt(x, H.z); return { x, h: g + 110 * sst(0, 24, t), z: H.z, vx: u > 0 && u < 1 ? 15 : 0, vh: 0, vz: 0 }; } }], ev: [[24, 'green', '110 m above the ground', 'The drone follows the terrain']] }; } },
  mast: { dur: 70, ops: ['near', 'far'], mk(op) { const r = op === 'far' ? 75 : 16, y = hAt(MAST.x, MAST.z); return { act: [{ id: 'd', ty: 'm350', n: 'Matrice 350', f: t => { const a = 2.4 - t * 0.02, h = y + lerpR(20, 151, sst(2, 48, t)); return { x: MAST.x + Math.cos(a) * r, h, z: MAST.z + Math.sin(a) * r, vx: 0, vh: t > 2 && t < 48 ? 2.8 : 0, vz: 0, look: [MAST.x, MAST.z] }; } }], ev: op === 'far' ? [[37, 'red', 'Above 120 m', 'More than 50 m from the mast']] : [[37, 'green', 'Above 120 m', 'Within 50 m of the mast, requested by its owner']] }; } },
  vlos: { dur: 120, ops: ['mini', 'm3e', 'm350'], mk(op) { return { act: [{ id: 'd', ty: op, n: UA[op].s, f: weg([[0, F0[0] + 8, 2, F0[1] - 2], [8, F0[0] + 25, 20, F0[1] - 5], [70, F0[0] + 640, 70, F0[1] - 120], [74, F0[0] + 640, 70, F0[1] - 120], [114, F0[0] + 240, 45, F0[1] - 46], [120, F0[0] + 230, 45, F0[1] - 46]]) }], ev: [] }; } },
  yield: { dur: 78, ops: ['yes', 'no'], mk(op) {
    const x0 = F0[0] + 2500, dr = op === 'no' ? steh(F0[0] + 100, 80, F0[1] - 10) : weg([[0, F0[0] + 100, 80, F0[1] - 10], [14, F0[0] + 100, 80, F0[1] - 10], [32, F0[0] + 25, 4, F0[1] + 2], [35, F0[0] + 25, 0, F0[1] + 2]]);
    return { act: [{ id: 'd', ty: 'm3e', n: 'Mavic 3E', f: dr }, { id: 'h145', ty: 'h145', n: 'H145', f: t => ({ x: x0 - 60 * t, h: 85, z: F0[1] - 10, vx: -60, vh: 0, vz: 0 }) }], ev: op === 'no' ? [[14, 'amber', 'Helicopter heard', 'The drone stays where it is'], [38, 'red', 'Far too close', 'The helicopter crew never saw it']] : [[14, 'amber', 'Helicopter heard', 'Descend at once'], [35, 'green', 'On the ground', 'The helicopter passes']] }; } },
  zones: { dur: 118, mk() { return { act: [{ id: 'a321', ty: 'a321', n: 'A321neo', f: anflug(5250) }, { id: 'me', ty: 'me', n: 'Your drone', f: null }], ev: [] }; } },
  final: { dur: 52, ops: ['1.2', '2.3', '4'], mk(op) {
    const d = { '1.2': 1200, '2.3': 120 / Math.tan(3 * RAD), '4': 4000 }[op], xd = RW.aim + d, xs = xd + 2900, tm = 2900 / VAPP, h = op === '1.2' ? 55 : 120, hit = op === '2.3';
    return { act: [{ id: 'a321', ty: 'a321', n: 'A321neo', f: anflug(xs) }, { id: 'd', ty: 'm3e', n: 'Mavic 3E', f: t => (hit && t > tm ? { x: xd - 14 * (1 - Math.exp(-(t - tm) * 1.5)), h: Math.max(0, h - 4.2 * (t - tm) * (t - tm)), z: RW.z - 9, vx: 0, vh: -8, vz: 0, tum: t - tm } : { x: xd, h, z: RW.z - (hit ? 9 : 0), vx: 0, vh: 0, vz: 0 }) }], tm, xd, hd: h,
      ev: hit ? [[tm - 6, 'amber', '6 seconds away', 'Still hard to see'], [tm, 'red', 'Collision', 'Wing leading edge']] : [[tm, op === '4' ? 'amber' : 'red', op === '4' ? '90 m below the aircraft' : 'Only a few metres apart', op === '4' ? '4 km before touchdown' : '1.2 km before touchdown']] }; } },
  sight: { dur: 136, mk() {
    const xs = -1000, tg = 16, pg = anflug(xs)(tg), ga = weg(Object.assign([[tg, pg.x, pg.h, RW.z], [tg + 7, pg.x - 500, pg.h + 4, RW.z], [tg + 30, pg.x - 2300, pg.h + 250, RW.z], [tg + 62, pg.x - 5100, 760, RW.z], [tg + 90, pg.x - 7000, 900, RW.z - 1300], [tg + 114, pg.x - 6200, 914, RW.z - 3000]], { fly: true }));
    return { act: [{ id: 'a321', ty: 'a321', n: 'A321neo', f: t => { if (t < tg) return anflug(xs)(t); const p = ga(t); p.gear = t < tg + 14 ? 1 : 0; p.flap = t < tg + 40 ? 0.6 : 0.2; return p; } },
      { id: 'd', ty: 'air3', n: 'Unknown drone', f: weg([[0, -3500, 45, 1660], [20, -3620, 60, 1720], [50, -3420, 40, 1690], [72, -3700, 50, 1640], [106, -3950, 0.2, 2060]]) },
      { id: 'car', ty: 'car', n: 'Airport police', f: weg([[28, -3870, 0, 2020], [42, -3870, 0, 1862], [62, -4080, 0, 1862], [78, -4180, 0, 1862], [96, -4060, 0, 2020], [104, -4000, 0, 2045]]) }],
    ev: [[5, 'amber', 'Drone seen at the runway', 'A crew reports position, height and colour'], [12, 'red', 'Tower stops landings and take-offs', 'Runway 27'], [16, 'amber', 'A321neo goes around', 'On to a holding'], [30, 'blue', 'Is it real?', 'Aerodrome operator and police verify the report'], [106, 'blue', 'Drone on the ground', 'The police look for the remote pilot'], [113, 'amber', 'Runway inspection', 'Search for debris'], [125, 'green', 'Runway open again', 'Closed no longer than needed']] }; } },
  geo: { dur: 100, ops: ['direct', 'around'], mk(op) {
    const P = op === 'direct' ? [[-552, 0, 250], [-552, 90, 250], [-240, 90, 100], [792, 90, -640], [792, 0, -640]] : [[-552, 0, 250], [-552, 90, 250], [60, 90, 270], [560, 90, -190], [792, 90, -640], [792, 0, -640]], K = takt(P, [5, 15, 15, 15, 5], 0);
    if (op === 'direct') { const s = weg([[0, -552, 0, 250], [18, -552, 90, 250], [46, -250, 90, 105], [50, -238, 90, 100], [200, -238, 90, 100]]); return { act: [{ id: 'd', ty: 'm3e', n: 'Mavic 3E', f: s }], P, ev: [[26, 'amber', 'Geo-awareness', 'Zone ahead: hospital helipad'], [48, 'red', 'Stop', 'No permission for this zone']] }; }
    return { act: [{ id: 'd', ty: 'm3e', n: 'Mavic 3E', f: weg(K) }], P, ev: [[20, 'green', 'Route clear of all zones', 'Checked before the flight']] }; } },
  auth: { dur: 206, ops: ['same', 'later', 'low', 'prio'], mk(op, S) {
    const A = S && S.free ? antrag(S.free[0], S.free[1], S.free[2]) : { same: antrag(0, 90), later: antrag(180, 90), low: antrag(0, 45), prio: antrag(0, 90, true) }[op], off = op === 'later' || (S && S.free && S.free[0] > 90) ? 120 : 0, sh = f => t => f(t + off);
    const fly = A.ok, m2 = A.c && A.prio ? steh(...M2P[0]) : sh(weg(M2K));
    return { A, off, act: [{ id: 'm2', ty: 'm2', n: 'Matternet M2', f: m2 }, { id: 'd', ty: 'm3e', n: A.prio ? 'Police drone' : 'Mavic 3E', f: fly ? sh(weg(A.KB)) : steh(FOTO[0], 0, FOTO[1]) }],
      ev: !fly ? [[1, 'red', 'Request rejected', 'Same place, same height, same time']] : A.prio && A.c ? [[1, 'amber', 'Police flight has priority', 'The delivery waits for a new authorisation']] : [[1, 'green', 'Request authorised', 'No conflict in space and time']] }; } },
  traffic: { dur: Math.ceil(HKT) + 14, ops: ['act', 'ignore', 'dark'], mk(op) {
    const down = weg([[0, 912, 74, 34], [16, 912, 74, 34], [19, 922, 74, 36], [40, 926, 15, 36], [45, 926, LABOR.h, 36]]);
    return { act: [{ id: 'h145', ty: 'h145', n: 'H145', f: weg(HK), dark: op === 'dark' }, { id: 'd', ty: 'm350', n: 'Matrice 350', f: op === 'act' ? down : steh(912, 74, 34) }],
      ev: op === 'act' ? [[6, 'amber', 'Traffic information', 'Helicopter inbound to the hospital'], [16, 'blue', 'Remote pilot descends', 'The drone lands on the laboratory roof'], [Math.round(HKT), 'green', 'H145 on the helipad', '']] : op === 'ignore' ? [[6, 'amber', 'Traffic information', 'Helicopter inbound to the hospital'], [62, 'red', 'Drone still in the way', 'Knowing is not enough: give way']] : [[3, 'red', 'Helicopter not conspicuous', 'No signal, so no traffic information'], [62, 'red', 'Surprise', 'Nobody warned the remote pilot']] }; } },
  conf: { dur: Math.ceil(M2T), ops: ['calm', 'gust'], mk(op) {
    const f = weg(M2K), g = t => 105 * sst(84, 96, t) * (1 - sst(104, 120, t)); return { act: [{ id: 'm2', ty: 'm2', n: 'Matternet M2', f: t => { const p = f(t); if (op === 'gust') { p.z += g(t); p.dev = g(t); p.vz += (g(t + 0.1) - g(t - 0.1)) * 5; } return p; } }, { id: 'd', ty: 'air3', n: 'Air 3', f: kreis(480, 60, -20, 25, 60) }],
      ev: op === 'gust' ? [[84, 'amber', 'Strong gust', 'The drone drifts south'], [90, 'red', 'Outside its volume', 'Alert to the operator, to drones nearby and to ATC'], [114, 'green', 'Back inside', '']] : [[8, 'green', 'Conforming', 'Inside the authorised volume']] }; } },
  dar: { dur: 112, ops: ['open', 'closed'], mk(op) {
    const cl = op === 'closed';
    return { cut: 260, act: [{ id: 'h145', ty: 'h145', n: 'H145', f: cl ? weg(Object.assign([[0, -2900, 260, -2000], [42, -1200, 170, -900], [58, -520, 105, -380], [70, -130, 52, -90], [78, -30, 37, -20], [84, 0, 34, 0], [90, 0, 32, 0]], {})) : steh(0, 32, 0) },
      { id: 'd', ty: 'm3e', n: 'Mavic 3E', f: cl ? weg([[0, -420, 80, -330], [18, -400, 80, -330], [24, -380, 70, -330], [42, -360, 0, -330]]) : weg([[0, -420, 80, -330], [30, -220, 80, -420], [60, -420, 80, -520], [90, -600, 80, -400], [112, -420, 80, -330]]) },
      { id: 'm350', ty: 'm350', n: 'Matrice 350', f: kreis(TURM.x, 74, TURM.z, 34, 70) }],
      ev: cl ? [[10, 'amber', 'Rescue flight inbound', 'ATC limits the U-space airspace'], [14, 'red', 'Western part closed', 'USSPs tell their operators'], [42, 'green', 'Drones on the ground', 'East of the line, work goes on'], [90, 'green', 'H145 on the helipad', 'The airspace opens again']] : [[4, 'green', 'U-space airspace open', 'Both parts in use']] }; } },
  lost: { dur: 208, ops: ['cont', 'chute'], mk(op) {
    const f = weg(M2K), tl = 48; if (op === 'chute') { const tc = 56, p0 = f(tc); return { tl, act: [{ id: 'm2', ty: 'm2', n: 'Matternet M2', f: t => { if (t <= tc) return Object.assign(f(t), { nolink: t > tl }); const s = t - tc, h = Math.max(0.1, p0.h - 6 * Math.min(s, 1.5) - Math.max(0, s - 1.5) * 4); return { x: lerpR(p0.x, 120, clampR(s / 21.7, 0, 1)), h, z: lerpR(p0.z, -210, clampR(s / 21.7, 0, 1)), vx: 0, vh: h > 0.2 ? -4 : 0, vz: 0, chute: sst(0.2, 1.4, s), nolink: true, dead: true }; } }], ev: [[tl, 'red', 'C2 link lost', 'No commands, no telemetry'], [tc, 'red', 'Second failure', 'Motors off, parachute out']] }; }
    const K = [[0, ...M2P[0]]].concat(M2K), P = [[STARTP.x, STARTP.h, STARTP.z]]; const p1 = f(tl + 5), R = takt([[p1.x, p1.h, p1.z], [240, M2H, -300], [-200, M2H, -300], [AUSW.x, M2H, AUSW.z], [AUSW.x, 0, AUSW.z]], [6, 8, 7, 3], tl + 12), k2 = weg([[tl + 5, p1.x, p1.h, p1.z]].concat(R.slice(0, 1).map(q => [q[0], p1.x + 12, p1.h, p1.z]), R.slice(1)));
    return { tl, act: [{ id: 'm2', ty: 'm2', n: 'Matternet M2', f: t => Object.assign(t < tl + 5 ? f(t) : k2(t), { nolink: t > tl }) }], ev: [[tl, 'red', 'C2 link lost', 'No commands, no telemetry'], [tl + 6, 'amber', 'Contingency procedure', 'Programmed before the flight'], [Math.round(R[R.length - 1][0]), 'green', 'Landed at the alternate site', '']] }; } },
};
/* Übungsfragen: [Frage, Antworten (die erste stimmt), Begründung, Szene] */
const RULEQ = [
  ['Up to which height above the ground may a drone normally fly in the open category?', ['120 m', '150 m', '300 m', '50 m'], '120 m from the closest point of the surface of the earth.', 'agl:follow'],
  ['A mast is 140 m high. How high may a drone fly within 50 m of it, if the owner of the mast asks for the flight?', ['155 m', '120 m', '140 m', '190 m'], 'Obstacles taller than 105 m: up to 15 m above the obstacle, within 50 m horizontally.', 'mast:near'],
  ['Which class of drone may fly in subcategory A2?', ['C2', 'C0 only', 'C3', 'C4'], 'A2 is made for C2 drones below 4 kg.', 'sub:a2'],
  ['How far must a C2 drone stay from uninvolved people in A2, without low-speed mode?', ['30 m', '5 m', '50 m', '150 m'], '30 m horizontally, 5 m with low-speed mode on.', 'sub:a2'],
  ['How far must a drone in A3 stay from residential areas?', ['150 m', '30 m', '50 m', '500 m'], 'At least 150 m from residential, commercial, industrial and recreational areas.', 'sub:a3'],
  ['A parcel drone flies beyond the visual line of sight of its pilot. Which category?', ['Specific', 'Open A1', 'Open A3', 'No category'], 'The open category requires visual line of sight.', 'all:'],
  ['A helicopter approaches at low height. What does the remote pilot of a drone do?', ['Give way: descend or land at once', 'Hold the position', 'Climb above the helicopter', 'Switch on the lights only'], 'Unmanned aircraft keep clear of manned aircraft and stop the flight if there is a risk.', 'yield:yes'],
  ['Who may fly a drone in U-space airspace?', ['Operators who use the U-space services', 'Only the police', 'Only certified drones', 'Nobody'], 'All drone flights there are subject to the mandatory U-space services.', 'all:'],
  ['Which of these is a mandatory U-space service?', ['Flight authorisation', 'Weather information', 'Conformance monitoring', 'Radar vectoring'], 'Mandatory: network identification, geo-awareness, flight authorisation, traffic information.', 'auth:later'],
  ['Which two U-space services may a State add?', ['Weather and conformance monitoring', 'Traffic information and geo-awareness', 'Radar and ILS', 'ATIS and VOLMET'], 'They are required only if the State decides so after its risk assessment.', 'conf:gust'],
  ['Who provides U-space services to drone operators?', ['U-space service providers (USSP)', 'The tower', 'The aerodrome operator', 'The drone manufacturer'], 'USSPs are certified. They exchange data with ATS and with each other.', 'all:'],
  ['Two operators with the same priority request the same volume at the same time. Who gets it?', ['The one who asked first', 'The heavier drone', 'The faster drone', 'Both'], 'Equal priority: first come, first served.', 'auth:same'],
  ['What does dynamic airspace reconfiguration do?', ['ATC limits the U-space airspace for a time, to keep drones and manned aircraft apart', 'It changes the class of a TMA for a season', 'It moves the runway in use', 'It raises the drones above the helicopter'], 'It applies to U-space airspace inside controlled airspace.', 'dar:closed'],
  ['A VFR helicopter crosses U-space airspace without an air traffic control service. What must it do?', ['Make itself electronically conspicuous all the time', 'Fly above FL100', 'File a drone flight plan', 'Nothing special'], 'SERA.6005(c): continuously electronically conspicuous to the U-space service providers.', 'traffic:dark'],
  ['Which data does network identification contain?', ['Position, height, course and speed of the drone, and the position of the remote pilot', 'The name and address of the remote pilot', 'The video of the camera', 'Only the colour of the drone'], 'Also the operator registration number, the serial number, the emergency status and a time stamp.', 'all:id'],
  ['You see a drone on final approach. What do you do first?', ['Fly the aircraft and tell ATC position, height and description', 'Wait for the landing and write a letter', 'Descend below the glide path', 'Switch off the landing lights'], 'ATC warns other crews and starts the drone procedure. File an occurrence report after the flight.', 'final:4'],
  ['A drone is reported near the runway. Which statement is right?', ['Closure is a last resort and as short as possible', 'The airport always stays closed for 24 hours', 'Only the crew may close the runway', 'Reports without a photo are ignored'], 'EASA guidance: verify, assess the threat, keep closures to a minimum.', 'sight:'],
  ['What is a remotely piloted aircraft (RPA)?', ['An unmanned aircraft piloted from a remote pilot station', 'Every balloon without a crew', 'An airliner with an autopilot', 'A satellite'], 'RPA is a subset of unmanned aircraft. The system with station and C2 link is the RPAS.', 'all:'],
  ['What is the C2 link?', ['The data link for command and control of the unmanned aircraft', 'The voice channel to the tower', 'The link between two USSPs', 'The camera signal'], 'Command and control link between aircraft and remote pilot station.', 'lost:cont'],
  ['Switzerland: a 900 g drone, 4 km from the runway, 40 m above the ground. What is needed?', ['Permission of the aerodrome or ATS unit', 'Nothing', 'A transponder', 'A second pilot'], 'Within 5 km of the runway, 250 g or more: permission at any height.', 'zones:'],
  ['At night a drone in the open category needs', ['a green flashing light', 'a red rotating beacon', 'a white strobe and navigation lights', 'no light'], 'The green flashing light separates it from manned aircraft at night.', 'all:'],
  ['Which drone may fly over a crowd at a festival in the open category?', ['None', 'C0', 'C1', 'C2'], 'Flights over assemblies of people are never allowed in the open category.', 'geo:around'],
];
const wahl = (a, r) => a[Math.min(a.length - 1, (r() * a.length) | 0)];
const CALCQ = [
  r => { const d = wahl([1, 1.5, 2, 2.5, 3, 4], r), h = Math.round(d * 1000 * Math.tan(3 * RAD) / 5) * 5; return { q: `An aircraft is on a 3° glide path, ${d.toFixed(1)} km before touchdown. How high is it, roughly?`, a: [h + ' m', Math.round(h / 2 / 5) * 5 + ' m', h * 2 + ' m', h * 3 + ' m'], why: `${d * 1000} m × tan 3° = ${Math.round(d * 1000 * Math.tan(3 * RAD))} m. A drone at 120 m can meet the glide path 2.3 km out.`, sc: d < 2 ? 'final:1.2' : d < 3.2 ? 'final:2.3' : 'final:4' }; },
  r => { const v = wahl([120, 140, 160], r), d = wahl([300, 500, 800], r), t = d / (v * KT); return { q: `You see a drone ${d} m ahead and approach at ${v} kt. How much time is left?`, a: [t.toFixed(1) + ' s', (t * 3).toFixed(1) + ' s', (t / 3).toFixed(1) + ' s', (t * 6).toFixed(1) + ' s'], why: `${v} kt = ${Math.round(v * KT)} m/s. ${d} m ÷ ${Math.round(v * KT)} m/s = ${t.toFixed(1)} s.`, sc: 'final:2.3' }; },
  r => { const m = wahl([0.9, 1.2, 4], r), v = wahl([140, 250], r), e = kj(m, v * KT), f = x => (x < 10 ? x.toFixed(1) : Math.round(x)) + ' kJ'; return { q: `A drone of ${m} kg hits an aircraft flying ${v} kt. The drone hovers. How large is the impact energy?`, a: [f(e), f(e / 4), f(e * 3), f(e * 8)], why: `½ × ${m} kg × (${Math.round(v * KT)} m/s)² = ${f(e)}. Twice the speed gives four times the energy.`, sc: 'final:2.3' }; },
  r => { const H = wahl([110, 125, 150, 180], r); return { q: `An owner asks for an inspection of a chimney ${H} m high. What is the maximum height above the ground, close to the chimney, in the open category?`, a: [H + 15 + ' m', '120 m', H + ' m', H + 50 + ' m'], why: `Taller than 105 m: ${H} + 15 = ${H + 15} m, within 50 m horizontally.`, sc: 'mast:near' }; },
];
function whereQ(r) {                                                // zufälliger Ort: allowed, permission oder not open
  const ty = wahl(['mini', 'air3', 'm3e', 'm350'], r), [x, z, wo] = wahl([[-3900, 1900, 'on the aerodrome'], [FELD.x, FELD.z, 'in a field 6 km from the runway'], [900, 2700, 'in a field 4 km from the runway'], [3300, 1300, 'in a field outside the town, 6 km from the runway'], [6000, 1000, 'in a field in the CTR, 9 km from the runway']], r), h = wahl([40, 80, 110, 140], r), c = check(ty, x, z, h);
  const A = ['Yes, in the open category without permission', 'Only with permission of the aerodrome or ATS unit', 'No, not in the open category'], i = c.res === 'ok' ? 0 : c.res === 'ask' ? 1 : 2;
  return { q: `Switzerland: a ${UA[ty].n} (${UA[ty].g >= 1000 ? (UA[ty].g / 1000).toFixed(1) + ' kg' : UA[ty].g + ' g'}, ${UA[ty].cls}) ${wo}, ${h} m above the ground. May it fly?`, a: [A[i], ...A.filter((_, k) => k !== i)], why: c.L.filter(l => l.a === c.res && c.res !== 'ok').map(l => l.t).concat(c.res === 'ok' ? c.L.map(l => l.t) : []).join('. ') + '.', sc: 'zones:', me: { ty, x, z, h } };
}
if (typeof module !== 'undefined') module.exports = { hAt, gpH, rwyDist, inBox, stadtR, dorfD, UA, kj, arcmin, check, weg, takt, volumen, konflikt, antrag, SC, M2K, M2T, HK, HKT, RULEQ, CALCQ, whereQ, VAPP, KT, RAD, CTR, US, PLATZ, GEO, FELD, MAST, HUEGEL, DORF, RW, TURM, LABOR, HALB };
