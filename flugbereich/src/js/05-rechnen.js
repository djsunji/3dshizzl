// Rechenkern ohne Bild: Grenzen des Flugbereichs (V-n-Diagramm nach CS-23), Böenlast, Kurvenflug und die Flugbahnen
// für das Bild. Läuft auch in node (node flugbereich/src/pruefen.js). Geschwindigkeiten in kt (EAS ≈ IAS in tiefer Höhe),
// Massen in kg, Höhen in ft, Wege in m. Lehrwerte nahe einer Cessna 172S, keine Herstellerdaten.
const KT = 0.514444, G0 = 9.80665, FT = 0.3048, RHO0 = 1.225, D2R = Math.PI / 180;
const AC = {
  mMax: 1157, mMin: 800,   // Höchstmasse 2,550 lb; leicht: eine Person, wenig Kraftstoff
  S: 16.2, c: 1.49, a: 4.6, // Flügelfläche m², mittlere Flügeltiefe m, Auftriebsanstieg je rad (ganzes Flugzeug)
  vs1: 53, vs0: 48,        // Überziehgeschwindigkeit bei Höchstmasse: Klappen eingefahren und 30° (EAS)
  negK: 0.56,              // |CL min| ÷ CL max: im Rückenflug trägt der gewölbte Flügel schlechter
  vc: 129, vd: 181, vne: 163, vno: 129, vfe: 85,
  alt: 3000,               // Höhe der Flüge im Bild (ft), für die Luftdichte in der Böenformel
};
const CATS = {
  normal: { n: 'Normal', np: 3.8, nn: -1.52 },
  utility: { n: 'Utility', np: 4.4, nn: -1.76 },
};
const FLAPS = { np: 2.0, nn: 0 };
const ULT = 1.5;           // Bruchlast = 1.5 × Grenzlast
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sstep = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;

/* ---------- Atmosphäre ---------- */
function rho(ft) { return RHO0 * Math.pow(1 - 6.8756e-6 * ft, 4.2559); }

/* ---------- Grenzen ---------- */
const vs = (m, flaps) => (flaps ? AC.vs0 : AC.vs1) * Math.sqrt(m / AC.mMax);
const vsNeg = m => AC.vs1 * Math.sqrt(m / AC.mMax) / Math.sqrt(AC.negK);
const lim = (cat, flaps) => flaps ? FLAPS : CATS[cat] || CATS.normal;
const va = (m, cat) => vs(m) * Math.sqrt(lim(cat).np);
// Grösstes Lastvielfaches, das der Flügel bei V liefern kann (positiv und negativ)
const nMax = (V, m, flaps) => Math.pow(V / vs(m, flaps), 2);
const nMin = (V, m) => -Math.pow(V / vsNeg(m), 2);
// Grenzlast bei V: positiv bis VD gleich, negativ von VC linear auf 0 bei VD (CS 23.333)
function nLim(V, o) {
  const L = lim(o.cat, o.flaps);
  if (o.flaps) return { p: L.np, n: 0 };
  const n = V <= AC.vc ? L.nn : lerp(L.nn, 0, clamp((V - AC.vc) / (AC.vd - AC.vc), 0, 1));
  return { p: L.np, n };
}
// Böe nach CS 23.341: n = 1 ± Kg·ρ0·Ude·V·a / (2·W/S), Ude in ft/s (EAS), V in kt (EAS)
function gust(V, ude, m, ft) {
  const ws = m * G0 / AC.S, r = rho(ft === undefined ? AC.alt : ft);
  const mu = 2 * ws / (r * AC.c * AC.a * G0), kg = 0.88 * mu / (5.3 + mu);
  return kg * RHO0 * ude * FT * V * KT * AC.a / (2 * ws);
}
// Wo liegt der Punkt (V, n)? ok, stall (Flügel liefert das nicht), limit (über Grenzlast), ult (über Bruchlast), vd (schneller als VD)
function zone(V, n, o) {
  const L = nLim(V, o);
  if (V > AC.vd + 0.01) return 'vd';
  if (o.flaps && V > AC.vfe + 0.01) return 'vfe';
  if (n > nMax(V, o.m, o.flaps) + 1e-6 || n < nMin(V, o.m) - 1e-6) return 'stall';
  if (n > L.p * ULT + 1e-6 || n < Math.min(L.n, -0.01) * ULT - 1e-6) return 'ult';
  if (n > L.p + 1e-6 || n < L.n - 1e-6) return 'limit';
  return 'ok';
}
// Umriss des Diagramms für das Zeichnen: Liste [V, n]
function envelope(o) {
  const L = lim(o.cat, o.flaps), vmax = o.flaps ? AC.vfe : AC.vd, pts = [];
  const vA = vs(o.m, o.flaps) * Math.sqrt(L.np);
  for (let V = 0; V <= vA; V += 1) pts.push([V, nMax(V, o.m, o.flaps)]);
  pts.push([vA, L.np], [vmax, L.np]);
  if (o.flaps) { pts.push([vmax, 0], [0, 0]); return pts; }
  pts.push([AC.vd, 0], [AC.vc, L.nn]);
  const vN = vsNeg(o.m) * Math.sqrt(-L.nn);
  pts.push([vN, L.nn]);
  for (let V = Math.floor(vN); V >= 0; V -= 1) pts.push([V, nMin(V, o.m)]);
  return pts;
}

/* ---------- Kurvenflug ---------- */
// V in kt (TAS ≈ EAS), Querlage in Grad
function turn(V, bank, m) {
  const p = bank * D2R, n = 1 / Math.cos(p), v = V * KT;
  const r = v * v / (G0 * Math.tan(Math.max(1e-6, p))), w = G0 * Math.tan(p) / v;
  return { n, r, rate: w / D2R, t360: 2 * Math.PI / Math.max(1e-9, w), vsT: vs(m) * Math.sqrt(n), stall: V < vs(m) * Math.sqrt(n) - 1e-6 };
}
// Grösste Querlage im Horizontalflug bei V: begrenzt durch Überziehen oder Grenzlast
const maxBank = (V, m, cat) => Math.acos(1 / Math.max(1, Math.min(nMax(V, m), lim(cat).np))) / D2R;

/* ---------- Flugbahnen ---------- */
// Ergebnis: { dur, pts: [{ t, x, y, z, psi, th, ph, n, v, aoa, k, warn }] } alle 1/30 s.
// x vorn, y oben, z rechts (Anfang); psi Kurs (rad, + nach rechts), th Längsneigung, ph Querlage (+ rechts hängend).
// k: Phase für die Ansage, warn: '', 'stall', 'limit', 'ult'.
const DT = 1 / 30;
function aoaOf(n, V, m) { const q = 0.5 * RHO0 * Math.pow(V * KT, 2), cl = n * m * G0 / (q * AC.S); return (cl / AC.a) / D2R + 0; }
function fly(o) {
  if (o.mode === 'turn') return flyTurn(o);
  if (o.mode === 'spin') return flySpin(o);
  if (o.mode === 'gust') return flyGust(o);
  return flyPull(o);
}
// Hochziehen oder Drücken auf das gewählte Lastvielfache, dann zurück in den Horizontalflug
function flyPull(o) {
  const V = o.V, v = V * KT, nA = nMax(V, o.m, o.flaps), nB = nMin(V, o.m), nT = o.n, pts = [];
  const want = clamp(nT, nB, nA), stall = nT > nA + 1e-6 || nT < nB - 1e-6;
  let x = 0, y = 0, g = 0, t = 0, ph = 'level', hold = 0, st = 0, n = 1, wob = 0;
  const zz = zone(V, want, o);
  while (t < 12) {
    let nc = 1, k = 'level';
    if (t < 1.5) nc = 1;
    else if (ph === 'level') { ph = 'ramp'; }
    if (ph === 'ramp') { const u = sstep(t, 1.5, 2.3); nc = lerp(1, want, u); k = 'ramp'; if (u >= 1) { ph = stall ? 'stall' : 'hold'; hold = 0; st = 0; } }
    else if (ph === 'hold') { nc = want; k = 'hold'; hold += DT; if (hold > 2.6 || Math.abs(g) > 32 * D2R) ph = 'back'; }
    else if (ph === 'stall') { st += DT; nc = lerp(want, nT > 1 ? 0.45 : 1.3, sstep(st, 0, 0.5)); k = 'stall'; wob = st < 1.6 ? 1 : Math.max(0, 1 - (st - 1.6) * 2); if (st > 1.4) ph = 'back'; }
    else if (ph === 'back') { nc = clamp(Math.cos(g) + (v / G0) * (-g / 1.3), Math.max(nB * 0.8, -0.5), Math.min(nA * 0.85, 2.2)); k = Math.abs(g) < 1.5 * D2R && t > 5 ? 'level' : 'back'; if (st) wob = Math.max(0, wob - DT * 2); }
    if (t < 1.5) nc = 1;
    n += (nc - n) * Math.min(1, DT * 9);
    g += G0 * (n - Math.cos(g)) / v * DT;
    x += v * Math.cos(g) * DT; y += v * Math.sin(g) * DT;
    const a = ph === 'stall' || (st && wob > 0) ? 16 + 4 * wob : clamp(aoaOf(n, V, o.m), -14, 15);
    const w = wob * (Math.sin(t * 31) * 0.6 + Math.sin(t * 23) * 0.4);
    const roll = st ? (nT > 1 ? -1 : 1) * 14 * D2R * sstep(st, 0.2, 1.1) * (1 - sstep(t, 4.5, 6.5)) : 0;
    const warn = (ph === 'stall' || (st && wob > 0.2)) ? 'stall' : zz !== 'ok' && zz !== 'stall' && Math.abs(n - want) < Math.abs(want - 1) * 0.35 ? zz : '';
    pts.push({ t, x, y, z: 0, psi: 0, th: g + a * D2R * 0.9 + w * 0.02, ph: roll + w * 0.04, n, v: V, aoa: a, k: warn === 'stall' ? 'stall' : k, warn });
    t += DT;
  }
  return { dur: 12, pts, want, stall, zone: stall ? 'stall' : zz };
}
// Senkrechte Böe (1 − cos über 25 Flügeltiefen) bei konstanter Fahrt
function flyGust(o) {
  const V = o.V, v = V * KT, dn = gust(V, o.ude, o.m) * (o.down ? -1 : 1), nA = nMax(V, o.m), nB = nMin(V, o.m), pts = [];
  const L = 25 * AC.c, x0 = v * 3, peak = 1 + dn, cap = clamp(peak, nB, nA), stall = peak > nA + 1e-6 || peak < nB - 1e-6;
  let x = 0, y = 0, g = 0, t = 0, n = 1, st = 0;
  const zz = stall ? 'stall' : zone(V, peak, o);
  while (t < 8) {
    const s = x - x0, u = s > 0 && s < L ? 0.5 * (1 - Math.cos(2 * Math.PI * s / L)) : 0;
    let nn = 1 + (cap - 1) * u;
    if (stall && u > 0.85) st = Math.max(st, 0.01);
    if (st) st += DT;
    if (st > 0 && st < 1.2) nn = Math.min(nn, lerp(cap, 0.7, sstep(st, 0, 0.35)));
    n = nn;
    g += G0 * (n - Math.cos(g)) / v * DT - g * DT * 0.8;
    x += v * Math.cos(g) * DT; y += v * Math.sin(g) * DT;
    const wob = st > 0 && st < 1.4 ? 1 - st / 1.4 : 0, w = wob * Math.sin(t * 29);
    const warn = st > 0 && st < 1.3 ? 'stall' : u > 0.6 && zz !== 'ok' && zz !== 'stall' ? zz : '';
    const a = clamp(aoaOf(n, V, o.m), -14, 15) + (st > 0 && st < 1.3 ? 4 : 0);
    pts.push({ t, x, y, z: 0, psi: 0, th: g + aoaOf(1, V, o.m) * D2R + w * 0.03, ph: w * 0.05, n, v: V, aoa: a, k: s < 0 ? 'before' : s < L ? 'in' : 'after', warn, gu: u * (o.down ? -1 : 1) });
    t += DT;
  }
  return { dur: 8, pts, x0, L, dn, peak, stall, zone: zz };
}
// Waagrechte Kurve mit fester Querlage; überzieht, wenn V unter VS·√n liegt
function flyTurn(o) {
  const V = o.V, v = V * KT, B = o.bank * D2R, T = turn(V, o.bank, o.m), pts = [];
  const dur = Math.min(90, 3.5 + T.t360 + 1.5), nA = nMax(V, o.m);
  let x = 0, y = 0, z = 0, psi = 0, t = 0, st = 0, vy = 0;
  const lz = zone(V, T.n, o);
  while (t < dur) {
    let bank = B * sstep(t, 1.2, 3.5), n = 1 / Math.cos(bank), warn = '', k = t < 1.2 ? 'level' : t < 3.5 ? 'roll' : 'turn';
    if (n > nA) { st = st || t; n = nA; }
    if (st) { const u = t - st; k = 'stall'; warn = u < 3 ? 'stall' : ''; bank = lerp(B, B + 25 * D2R, sstep(u, 0, 1)) * (1 - sstep(u, 2.2, 4)); n = lerp(nA, 0.9, sstep(u, 0, 0.6)); vy = lerp(0, -14, sstep(u, 0, 1.5)) * (1 - sstep(u, 3, 5)); if (u > 5) k = 'level'; }
    else if (lz === 'limit' || lz === 'ult') { if (t > 3) warn = lz; }
    const w = bank ? G0 * Math.tan(bank) / v * (st ? 0.7 : 1) : 0;
    psi += w * DT; x += v * Math.cos(psi) * DT; z += v * Math.sin(psi) * DT; y += vy * DT;
    const a = st && t - st < 3 ? 17 : clamp(aoaOf(n, V, o.m), -10, 15), wob = st && t - st < 2.5 ? Math.sin(t * 27) * (1 - (t - st) / 2.5) : 0;
    pts.push({ t, x, y, z, psi, th: (st ? lerp(a, -12, sstep(t - st, 0.2, 1.4)) * (1 - sstep(t - st, 3, 5)) : a * 0.85) * D2R, ph: bank + wob * 0.05, n, v: V, aoa: a, k, warn });
    t += DT;
  }
  return { dur, pts, T, zone: T.stall ? 'stall' : lz, cx: 0, cz: T.r };
}
// Trudeln nach links und Ausleiten (PARE), oder Spiralsturz und Ausleiten
const SPIN_EV = [
  [0, 'slow', 'Power idle, nose up', 'Speed falls towards the stall.'],
  [4.2, 'stall', 'Stall and full left rudder', 'One wing drops, the aircraft yaws left.'],
  [5.4, 'incip', 'Incipient spin', 'Rotation builds up, the nose goes down.'],
  [8.4, 'dev', 'Developed spin', 'Steady rotation: low speed, high sink rate, both wings stalled.'],
  [17, 'rec', 'P · A · R · E', 'Power idle, ailerons neutral, full right rudder, then elevator forward.'],
  [19.6, 'dive', 'Rotation stops', 'Rudder neutral. The aircraft is in a steep dive.'],
  [20.4, 'pull', 'Pull out', 'Smoothly back to level, watch speed and g.'],
  [24.5, 'lvl', 'Level flight', ''],
];
const SPIRAL_EV = [
  [0, 'lvl0', 'Level turn, 30° bank', '90 kt, pilot distracted.'],
  [3, 'creep', 'Bank creeps steeper', 'Nose drops, speed and g grow.'],
  [9, 'spir', 'Spiral dive', 'Not stalled: speed high and rising, steep bank, high g.'],
  [14, 'rec', 'Power idle, wings level', 'Roll level first; pulling in the bank only tightens the spiral.'],
  [16.5, 'pull', 'Pull out', 'Then ease out of the dive, within the g limit.'],
  [21, 'lvl', 'Level flight', ''],
];
function flySpin(o) {
  const spiral = o.spin === 'spiral', EV = spiral ? SPIRAL_EV : SPIN_EV, dur = spiral ? 24 : 27.5, pts = [];
  let x = 0, y = 0, z = 0, psi = 0, t = 0, g = 0, vv = (spiral ? 90 : 62) * KT;
  const phase = t => { let k = EV[0][1]; for (const e of EV) if (t >= e[0]) k = e[1]; return k; };
  while (t < dur) {
    let om, gam, bank, pitch, n, k = phase(t), a = 6, warn = '';
    if (!spiral) {
      // Fahrt: 62 → 50 kt bis zum Überziehen; im Trudeln um 55 kt; beim Ausleiten im Sturz bis gegen 100 kt
      const inSpin = sstep(t, 4.4, 8.2) * (1 - sstep(t, 17.3, 19.4));
      om = -2.1 * inSpin;                                                      // rad/s, links
      gam = (t < 18.4 ? lerp(0, -62, sstep(t, 4.6, 8.0)) : t < 20.4 ? lerp(-62, -68, sstep(t, 18.4, 19.8)) : lerp(-68, 0, sstep(t, 20.4, 24.2))) * D2R;
      const vt = t < 4.4 ? lerp(62, 50, sstep(t, 0, 4.4)) : t < 17.5 ? lerp(50, 56, sstep(t, 5, 8)) + 3 * Math.sin(t * 2.1) * inSpin : t < 21 ? lerp(56, 98, sstep(t, 17.5, 21.5)) : lerp(98, 85, sstep(t, 21.5, 27));
      vv = vt * KT;
      // Im Trudeln ist die Bahn fast senkrecht, die Längsachse aber nur rund 50° nach unten: grosser Anstellwinkel
      a = t < 4.4 ? lerp(6, 15, sstep(t, 0, 4.2)) : t < 17.5 ? lerp(15, 32, sstep(t, 4.4, 8)) : lerp(32, 4, sstep(t, 17.5, 19.6));
      bank = (-lerp(0, 28, sstep(t, 4.3, 7.2)) * (1 - sstep(t, 17.6, 19.8)) - 6 * Math.sin(t * 2.1) * inSpin) * D2R;
      pitch = gam + a * D2R;
      n = t < 4.4 ? 1 : t < 17.5 ? lerp(1, 1.15, inSpin) : t < 20.4 ? lerp(1.1, 0.7, sstep(t, 17.6, 19.6)) : 1 + 1.9 * Math.sin(Math.PI * clamp((t - 20.4) / 3.9, 0, 1));
      if (t > 4.2 && t < 17.5) warn = 'stall';
      if (t >= 5.4) psi += om * DT;
      else if (t >= 4.2) psi += -0.3 * sstep(t, 4.2, 5.4) * DT;
      const vh = vv * Math.cos(gam);
      x += vh * Math.cos(psi) * DT; z += vh * Math.sin(psi) * DT; y += vv * Math.sin(gam) * DT;
      pts.push({ t, x, y, z, psi, th: pitch, ph: bank, n, v: vt, aoa: a, k, warn, om });
    } else {
      const bk = t < 14 ? lerp(30, 62, sstep(t, 2.5, 10)) : lerp(62, 0, sstep(t, 14, 16.3));
      gam = t < 14 ? lerp(0, -38, sstep(t, 3, 11)) : t < 16.5 ? -38 : lerp(-38, 0, sstep(t, 16.5, 20.5));
      const vt = t < 15 ? lerp(90, 150, sstep(t, 3, 14.5)) : lerp(150, 100, sstep(t, 16, 23.5));
      vv = vt * KT; bank = bk * D2R; gam *= D2R;
      n = t < 14 ? 1 / Math.cos(bank) * Math.cos(gam) * 1.05 : t < 16.5 ? lerp(2.1, 1.1, sstep(t, 14, 15)) : 1 + 1.5 * Math.sin(Math.PI * clamp((t - 16.5) / 4.2, 0, 1));
      a = clamp(aoaOf(n, vt, o.m || AC.mMax), 0, 12);
      om = G0 * Math.tan(bank) / vv * Math.cos(gam);
      psi -= om * DT;
      const vh = vv * Math.cos(gam);
      x += vh * Math.cos(psi) * DT; z += vh * Math.sin(psi) * DT; y += vv * Math.sin(gam) * DT;
      pts.push({ t, x, y, z, psi, th: gam + a * D2R, ph: -bank, n, v: vt, aoa: a, k, warn, om: -om });
    }
    t += DT;
  }
  return { dur, pts, EV, spiral };
}
function at(F, t) {
  const P = F.pts, i = clamp(Math.floor(t / DT), 0, P.length - 2), u = clamp(t / DT - i, 0, 1), a = P[i], b = P[i + 1], r = {};
  for (const k in a) r[k] = typeof a[k] === 'number' ? a[k] + (b[k] - a[k]) * u : a[k];
  return r;
}

if (typeof module !== 'undefined') module.exports = { KT, G0, FT, AC, CATS, FLAPS, ULT, rho, vs, vsNeg, va, nMax, nMin, nLim, gust, zone, envelope, turn, maxBank, fly, at, SPIN_EV, SPIRAL_EV, DT, lim };
