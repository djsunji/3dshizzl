// Rechenkern ohne Bild (auch mit node prüfbar, siehe pruefen.js): Wellen, Schwimmlage und Kentern der H145 auf ihren Notschwimmern,
// Anflug und Aufsetzen auf dem Wasser, Ausstieg unter Wasser und in die Rettungsinseln.
// Auftrieb: Körper in Würfel geteilt, daraus für jede Rollage und Eintauchtiefe Volumen und Hebelarm. Wellen: Summe aus fünf Zügen, die Länge wächst mit der
// Höhe (Verhältnis wie im Seegangsspektrum der nördlichen Nordsee, Hs 6 m bei Tz 7.9 s). Brecher drücken seitlich gegen die Zelle.
// Lehrwerte, keine Herstellerangaben: Grösse und Lage der Schwimmer, Schwerpunkthöhe, Trägheit, Kraft der Brecher, Zeiten beim Ausstieg, Atem anhalten.
// Koordinaten: x nach vorn, y nach oben, z nach rechts, Ursprung unter dem Mast auf Höhe der Kufen (m). Rollen phi > 0: rechte Seite sinkt.
const G = 9.81, RHO = 1025, KTM = 0.514444, FTM = 0.3048, FPM = 196.85, D2 = Math.PI / 180;
const clampR = (v, a, b) => Math.max(a, Math.min(b, v)), lerpR = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => { const t = clampR((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rndR = s => { s = (s * 7919 + 13) % 2147483647; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

/* ---------- Wellen ---------- */
// Züge bei Hs = 1 m: Richtung zur Laufrichtung, Länge, Höhe. Bei Hs h: Höhe × h, Länge × h (6 / h)^0.45, kleine Seen sind also flacher.
const WZ = [[0.08, 19, 0.51], [-0.3, 14, 0.47], [0.42, 11, 0.33], [-0.7, 8, 0.23], [0.25, 5.5, 0.14]], WM = 0.4658, NW = 6;
// Liste für Rechnung und Bild: [kx, kz, w, Höhe, Phase]. dir = Laufrichtung der Wellen (0 = nach +x, 90° = nach +z), sw = Höhe einer zusätzlichen langen Dünung, sdir ihre Richtung
function mkSea(hs, dir, seed, sw, sdir) {
  const R = rndR(seed || 1), L = [], h = Math.max(0.12, hs); for (const [a, l, c] of WZ) { const k = 2 * Math.PI / (l * h * Math.pow(6 / h, 0.45)), w = Math.sqrt(G * k), b = dir * D2 + a; L.push([k * Math.cos(b), k * Math.sin(b), w, c * h, R() * 6.2832]); }
  const k = 2 * Math.PI / 80, b = (sdir || 0) * D2; L.push([k * Math.cos(b), k * Math.sin(b), Math.sqrt(G * k), (sw || 0) / 0.8647, 0]); return L;
}
function seaH(W, x, z, t) { let h = 0; for (const [kx, kz, w, c, p] of W) if (c > 0) h += (Math.exp(Math.sin(kx * x + kz * z - w * t + p) - 1) - WM) * c; return h; }
// Höhe, Neigung nach vorn und nach rechts, über die Grösse des Hubschraubers gemittelt
function seaS(W, x, z, t, bx, bz) { bx = bx || 2.2; bz = bz || 2; const a = seaH(W, x + bx, z, t), b = seaH(W, x - bx, z, t), c = seaH(W, x, z + bz, t), d = seaH(W, x, z - bz, t); return [(a + b + c + d) / 4, Math.atan((a - b) / (2 * bx)), Math.atan((c - d) / (2 * bz))]; }
const tzOf = hs => 7.9 * Math.pow(hs / 6, 0.275);
const SEAS = [[1.25, 3, 'slight'], [2.5, 4, 'moderate'], [4, 5, 'rough'], [6, 6, 'very rough'], [9, 7, 'high']], seaState = hs => hs < 0.5 ? [2, 'smooth'] : (SEAS.find(s => hs <= s[0]) || SEAS[4]).slice(1);

/* ---------- Auftrieb ---------- */
const HK = { m: 3500, gy: 1.62, I: 5600, D: 13.54, mtom: 3800 };
const FLT = { y: 0.34, z: 1.52, r: 0.43, V: 2.4, x: [1.35, -1.0], len: 2.2 }, HIF = { y: 2.7, z: 0.8, r: 0.46, V: 1.3, x: -0.1, len: 2.2 };
// Halbe Rumpfbreite nach Höhe (aus h145/src/js/10-zelle.js, vereinfacht)
const halfB = y => y < 0.45 || y > 2.46 ? 0 : 0.86 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(y - 1.4) / (y < 1.4 ? 0.95 : 1.06), 2.9)), 1 / 2.9);
const CFG = { all: { n: 'Floats inflated' }, fail: { n: 'One chamber burst' }, none: { n: 'No floats' }, high: { n: 'Extra floats up high' } };
function parts(cfg) {
  const A = [], B = [], cyl = (y, z, r, V) => { const n = 9, P = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = ((i + 0.5) / n * 2 - 1) * r, b = ((j + 0.5) / n * 2 - 1) * r; if (a * a + b * b < r * r) P.push([y + a, z + b]); } for (const [p, q] of P) A.push([p, q, V / P.length]); };
  if (cfg !== 'none') { cyl(FLT.y, -FLT.z, FLT.r, FLT.V); cyl(FLT.y, FLT.z, FLT.r, FLT.V * (cfg === 'fail' ? 0.77 : 1)); } if (cfg === 'high') { cyl(HIF.y, -HIF.z, HIF.r, HIF.V); cyl(HIF.y, HIF.z, HIF.r, HIF.V); }
  const dy = 0.07, dz = 0.12; for (let y = 0.45 + dy / 2; y < 2.46; y += dy) { const b = halfB(y); for (let z = -b + dz / 2; z < b; z += dz) { if (y < 0.93) A.push([y, z, dy * dz * 2.9]); else { A.push([y, z, dy * dz * 3.6 * 0.09]); B.push([y, z, dy * dz * 3.6 * 0.86]); } } }
  for (let z = -0.42; z < 0.5; z += 0.14) for (let y = 2.5; y < 3.1; y += 0.12) A.push([y, z, 0.32 / 35]);      // Triebwerke und Getriebe
  return [A, B];
}
const NP = 120, ND = 110, D0 = -2.6, DD = 0.06, TBC = {};
// Tafeln über Rollage und Wasserhöhe über dem Schwerpunkt: Volumen und Volumen × Hebelarm; A trägt immer, B (Luft in der Kabine) verschwindet beim Volllaufen
function tab(cfg) {
  if (TBC[cfg]) return TBC[cfg]; const mk = E => { const V = new Float64Array(NP * ND), M = new Float64Array(NP * ND); for (let i = 0; i < NP; i++) { const p = i / NP * 2 * Math.PI, c = Math.cos(p), s = Math.sin(p); for (const [y0, z, v] of E) { const y = y0 - HK.gy, h = y * c - z * s, a = y * s + z * c, k = clampR(Math.ceil((h - D0) / DD), 0, ND - 1); V[i * ND + k] += v; M[i * ND + k] += v * a; } for (let k = 1; k < ND; k++) { V[i * ND + k] += V[i * ND + k - 1]; M[i * ND + k] += M[i * ND + k - 1]; } } return { V, M }; };
  const [A, B] = parts(cfg); return TBC[cfg] = { A: mk(A), B: mk(B) };
}
const _o = [0, 0];
function hyd(cfg, phi, d, air) {
  const T = tab(cfg), u = ((phi / (2 * Math.PI)) % 1 + 1) % 1 * NP, i = Math.floor(u) % NP, j = (i + 1) % NP, a = u - Math.floor(u), q = clampR((d - D0) / DD, 0, ND - 1.001), k = Math.floor(q), b = q - k; let V = 0, M = 0;
  for (const [X, w] of [[T.A, 1], [T.B, air]]) { if (!w) continue; for (const [Y, s] of [[X.V, 0], [X.M, 1]]) { const v = (Y[i * ND + k] * (1 - b) + Y[i * ND + k + 1] * b) * (1 - a) + (Y[j * ND + k] * (1 - b) + Y[j * ND + k + 1] * b) * a; if (s) M += v * w; else V += v * w; } }
  _o[0] = V; _o[1] = M; return _o;
}
// Ruhige See: Wasserhöhe über dem Schwerpunkt, bei der das Gewicht getragen wird, und Hebelarm (m, > 0 richtet auf). null = geht unter
function rest(cfg, phi, air, m) { const need = (m || HK.m) / RHO; if (hyd(cfg, phi, 4, air)[0] < need) return null; let a = D0, b = 4; for (let i = 0; i < 30; i++) { const c = (a + b) / 2; if (hyd(cfg, phi, c, air)[0] < need) a = c; else b = c; } const h = hyd(cfg, phi, (a + b) / 2, air); return { d: (a + b) / 2, gz: h[1] / h[0], by: 0 }; }
const GZC = {};
function gzCurve(cfg, air) { const k = cfg + (air || 0); if (GZC[k]) return GZC[k]; const o = []; for (let a = 0; a <= 180; a += 3) { const r = rest(cfg, a * D2, air || 0); o.push([a, r ? r.gz : NaN]); } return GZC[k] = o; }
// Winkel, ab dem sich der Hubschrauber nicht mehr aufrichtet, und stabile Lagen
function vanish(cfg) { const c = gzCurve(cfg); for (let i = 1; i < c.length; i++) if (c[i - 1][1] > 0.001 && c[i][1] <= 0.001) return lerpR(c[i - 1][0], c[i][0], c[i - 1][1] / (c[i - 1][1] - c[i][1])); return 180; }
function settle(cfg) { const c = gzCurve(cfg); for (let i = Math.ceil(vanish(cfg) / 3) + 1; i < c.length - 1; i++) if (c[i][1] <= 0 && c[i + 1][1] > 0) return lerpR(c[i][0], c[i + 1][0], c[i][1] / (c[i][1] - c[i + 1][1])); return 180; }
const gzMax = cfg => gzCurve(cfg).reduce((a, b) => b[1] > a[1] ? b : a, [0, -9]);
// Schwerpunkt des verdrängten Wassers in Weltachsen gegen den Schwerpunkt: [hoch, seitlich]
const PRC = {};
function buoy(cfg, phi, d, air) { let V = 0, Y = 0, Z = 0; const [A, B] = PRC[cfg] || (PRC[cfg] = parts(cfg)), c = Math.cos(phi), s = Math.sin(phi); for (const [E, w] of [[A, 1], [B, air]]) for (const [y0, z, v] of E) { const y = y0 - HK.gy, h = y * c - z * s; if (h < d) { V += v * w; Y += v * w * h; Z += v * w * (y * s + z * c); } } return V > 0 ? [Y / V, Z / V, V] : [0, 0, 0]; }

/* ---------- Schwimmen und Kentern ---------- */
const RK = { cB: 1000, dur: 0.8, zeta: 0.3 };
// Ein Schritt Rollen und Heben. q: { phi, p, y (Schwerpunkt über dem Mittelwasser), v, air }, w = [Höhe, Neigung vorn, Neigung rechts], vw = Hebegeschwindigkeit des Wassers, Mx = Moment
function rollStep(q, cfg, w, vw, Mx, dt) {
  const al = -w[2], d = w[0] - q.y, [V, M] = hyd(cfg, q.phi - al, d, q.air), under = clampR(V / (HK.m / RHO), 0, 1.4), om = Math.sqrt(HK.m * G * 1.4 / HK.I);
  q.p += ((-RHO * G * M + Mx) / HK.I - 2 * RK.zeta * om * (0.35 + 0.65 * under) * q.p) * dt; q.phi += q.p * dt;
  q.v += ((RHO * V - HK.m) * G / (HK.m * 1.35) - 2.2 * under * (q.v - vw)) * dt; q.y += q.v * dt;
}
const capAng = q => Math.abs(((q.phi / D2 + 180) % 360 + 360) % 360 - 180);
// Kenterwahrscheinlichkeit in 5 Minuten (Monte Carlo): unregelmässige See quer, mit Brechern an hohen Kämmen
function pCap(cfg, hs, n, bea, seed0) {
  let c = 0; const dt = 0.025, sb = Math.pow(Math.abs(Math.sin((bea === undefined ? 90 : bea) * D2)), 1.5);
  for (let i = 0; i < n; i++) {
    const s = (seed0 || 100) + i, W = mkSea(hs, bea === undefined ? 90 : bea, s), R = rndR(s + 5000), q = { phi: 0, p: 0, y: seaH(W, 0, 0, 0) + 1.1, v: 0, air: 0.2 }; let h1 = 0, h2 = 0, br = null, cap = false;
    for (let t = 0; t < 300 && !cap; t += dt) {
      const w = seaS(W, 0, 0, t), vw = (w[0] - h1) / dt; if (h1 > h2 && h1 > w[0] && h1 > 0.3 * hs && R() < 0.12) br = [t, h1 * (0.5 + 0.9 * R() * R())]; h2 = h1; h1 = w[0];
      let M = 0; if (br) { const u = (t - br[0]) / RK.dur; if (u > 1) br = null; else M = RK.cB * br[1] * br[1] * Math.sin(Math.PI * u) * sb * Math.max(0.3, Math.cos(q.phi)); }
      rollStep(q, cfg, w, t ? clampR(vw, -6, 6) : 0, M, dt); if (capAng(q) > 100) cap = true;
    }
    if (cap) c++;
  }
  return c / n;
}

/* ---------- Ein Ablauf ---------- */
// kind: cru Reiseflug mit gepackten Schwimmern | dit Notwasserung | flo Schwimmen | esc gekentert, Ausstieg unter Wasser | evac Umsteigen in die Inseln
const KIND = { cru: { react: ['pack', 'infl'] }, dit: { react: ['power', 'auto'] }, flo: { react: ['ride', 'brk'] }, esc: { react: ['ok', 'belt', 'jacket'] }, evac: { react: ['ok'] } };
const FDEF = { kind: 'dit', react: 'power', cfg: 'all', hs: 1, bea: 90, sw: 0, swd: 'along', brk: 3, seed: 3, flt: 'air', temp: 10, ebs: true };
const CHAN = ['s', 'h', 'us', 'w', 'pit', 'phi', 'nr', 'fl', 'air', 'eta', 'brk', 'as'], DT = 0.05;
const VFL = 80;                                                       // höchste Fahrt für das Aufblasen (KIAS) bei diesem Schwimmersatz
const SWD = { along: 90, into: 180, lee: 0 };                        // Laufrichtung der Dünung gegen den Kurs
const TMAX = { cru: 24, dit: 75, flo: 48, esc: 62, evac: 66 };
function sim(o) {
  const R = { o, T: [], PH: [], ev: {}, dt: DT, tTD: null, tBr: null, tCap: null, end: null }, fly = o.kind === 'dit' || o.kind === 'cru', sd = SWD[o.swd] === undefined ? 90 : SWD[o.swd];
  for (const c of CHAN) R[c] = []; const seed = o.seed || 1, bea = o.kind === 'dit' || o.kind === 'cru' ? 118 : o.bea, W = R.W = mkSea(o.hs, bea, seed, o.sw, sd);
  const auto = o.kind === 'dit' && o.react === 'auto', noFl = o.cfg === 'none', q = { phi: 0, p: 0, y: 0, v: 0, air: fly ? 1 : 0.45 }, f = { s: 0, h: 0, us: 0, w: 0, pit: 0, pr: 0, wet: !fly, nr: fly ? 100 : 0, fl: fly ? 0 : noFl ? 0 : 1, ph: '' };
  const set = (p, t) => { if (f.ph !== p) { f.ph = p; if (R.ev[p] === undefined) R.ev[p] = t; } };
  if (o.kind === 'cru') { f.h = 90; f.us = 60 * KTM; set('cru', 0); if (o.react === 'infl') f.fl = 0; }
  else if (o.kind === 'dit') { if (auto) { f.h = 130; f.us = 33; f.w = -8.6; f.s = -560; set('glide', 0); } else { f.h = 34; f.us = 24; f.s = -420; set('app', 0); } if (o.flt === 'pre') f.fl = 1; }
  else { q.y = seaH(W, 0, 0, 0) - (rest(o.cfg, 0, q.air) || { d: 0.4 }).d; set('float', 0); }
  if (o.ph0) W[5][4] = o.ph0;
  let e0 = seaH(W, f.s, 0, 0), h1 = 0, h2 = 0, br = null, tFl = null, tStop = null; const n = TMAX[o.kind] / DT, SUB = 2, dt = DT / SUB;
  const rec = t => { const e = seaH(W, f.s, 0, t), v = { s: f.s, h: f.wet ? q.y - HK.gy : f.h, us: f.us, w: f.wet ? q.v : f.w, pit: f.pit, phi: q.phi, nr: f.nr, fl: f.fl, air: q.air, eta: e, brk: br ? Math.sin(Math.PI * clampR((t - br[0]) / RK.dur, 0, 1)) * br[1] : 0, as: f.us }; R.T.push(t); R.PH.push(f.ph); for (const c of CHAN) R[c].push(v[c]); };
  rec(0);
  for (let i = 1; i <= n; i++) {
    for (let k = 0; k < SUB; k++) {
      const t = (i - 1) * DT + (k + 1) * dt, w = seaS(W, f.s, 0, t), vw = clampR((w[0] - e0) / dt - 0, -9, 9); e0 = w[0];
      /* Schwimmer aufblasen */
      const go = o.kind === 'cru' ? o.react === 'infl' && t > 4 : o.kind === 'dit' && !noFl && (o.flt === 'air' ? f.h < (auto ? 75 : 16) && f.us < VFL * KTM : o.flt === 'late' ? f.wet && t > R.tTD + 1.5 : f.wet); if (go && tFl === null) { tFl = t; R.tFl = t; } if (tFl !== null) f.fl = Math.min(1, (t - tFl) / 2.6);
      const cfg = f.fl < 0.5 ? 'none' : o.cfg;
      if (!f.wet) {
        let ax = 0, aw = 0, tp = 0;
        if (o.kind === 'cru') { tp = -0.03; }
        else if (auto) {
          if (f.ph === 'glide') { ax = (33 - f.us) * 0.4; aw = (-8.6 - f.w) * 1; if (f.h < 42) set('flare', t); }
          if (f.ph === 'flare') { const u = sst(0, 1.4, t - R.ev.flare); tp = 0.3 * u; ax = -3.8 * u; aw = (-Math.max(0.7, f.h * 0.28) - f.w) * 1.5; if (f.us < 9 || f.h < 2.6) set('level', t); }
          if (f.ph === 'level') { tp = 0.03; ax = -1.4; aw = (-Math.max(1.3, f.h * 0.45) - f.w) * 1.6; }
        } else {
          const D = -f.s; if (f.ph === 'app') { const vt = D > 0 ? Math.min(24, 1.4 + Math.sqrt(2 * 0.7 * D)) : 1.4; ax = clampR((vt - f.us) * 1.1, -1.5, 1); tp = f.us > 3 ? 0.05 : 0.02; const ht = 3.2 + (o.sw ? o.sw * 0.5 : o.hs * 0.4) + Math.max(0, D) * 0.075; aw = clampR(((ht - f.h) * 0.7 - f.w) * 1.4, -2, 2); if (D < 1.2) set('settle', t); }
          if (f.ph === 'settle') { tp = 0.02; ax = (1.2 - f.us) * 0.8; aw = (-0.75 - f.w) * 1.2; }
        }
        f.us = Math.max(0.3, f.us + ax * dt); f.w += aw * dt; f.s += f.us * dt; f.h += f.w * dt; f.pit += (tp - f.pit) * 2.2 * dt;
        const low = f.fl > 0.5 ? FLT.y - FLT.r * f.fl : 0; if (o.kind === 'dit' && f.h + low <= w[0]) {
          R.tTD = t; R.vn = Math.max(0, vw + f.us * Math.tan(w[1]) * 0 - f.w); R.slp = w[1] / D2; R.slr = w[2] / D2; R.vTD = f.us; R.wTD = -f.w; R.uTD = t; f.wet = true; q.y = f.h + HK.gy; q.v = f.w; set('touch', t); f.pr = 0.28 * Math.max(0, Math.sin(w[1])) * f.us * 0.35 - (cfg === 'none' ? 0.02 : 0.05) * f.us * Math.max(0, 1 - Math.abs(f.pit) * 6); R.flTD = f.fl; }
      } else {
        const tS = o.kind === 'dit' ? t - R.tTD : t; f.us = Math.max(0, f.us - (0.09 * f.us * f.us + 0.5 * f.us) * dt); f.s += f.us * dt;
        f.nr = o.kind === 'dit' ? 100 * (1 - sst(2, 22, tS)) : o.kind === 'evac' ? 34 * (1 - sst(0, 9, t)) : 0; if (o.kind === 'dit' && tS > 5) set('float', t);
        f.pr += (-7 * (f.pit - Math.sin(w[1]) * 0.85 * Math.max(0, Math.cos(q.phi))) - 2.4 * f.pr) * dt; f.pit += f.pr * dt;
        // Volllaufen: aufrecht dringt langsam Wasser ein, gekentert schnell
        const dn = capAng(q), wl = w[0] - q.y; q.air = Math.max(0, q.air - (dn > 70 ? 0.32 : cfg === 'none' && wl > -0.75 ? 0.035 : 0.004) * dt);
        let M = 0; if (o.kind === 'flo' && o.react === 'brk' || o.kind === 'esc') { if (!R.tBr && t > (o.kind === 'esc' ? 2 : 5) && w[0] > 0.12 * o.hs && h1 > w[0] && h1 >= h2) { br = [t, o.brk]; R.tBr = t; R.brH = o.brk; } h2 = h1; h1 = w[0]; }
        if (br) { const u = (t - br[0]) / RK.dur; if (u > 1) br = null; else M = RK.cB * br[1] * br[1] * Math.sin(Math.PI * u) * Math.pow(Math.abs(Math.sin(bea * D2)), 1.5) * Math.max(0.3, Math.cos(q.phi)); }
        if (cfg === 'none' && o.kind !== 'esc') M += 260 * Math.max(0, tS - 3);        // ohne Schwimmer legt sich der Hubschrauber mit schwerem Dach um
        rollStep(q, cfg, w, vw, M, dt); if (q.y < -14) { q.y = -14; q.v = 0; }
        if (R.tCap === null && dn > 100) { R.tCap = t; set('cap', t); } if (R.tSunk === undefined && q.y < w[0] - 2.4) { R.tSunk = t; set('sink', t); }
        if (dn < 100) R.phM = Math.max(R.phM || 0, dn);
      }
    }
    rec(i * DT);
  }
  R.end = R.tSunk !== undefined ? 'sunk' : R.tCap !== null ? 'cap' : 'up'; return R;
}
const FLC = new Map();
function flight(o0) {
  const o = Object.assign({}, FDEF, o0), key = JSON.stringify(o); if (FLC.has(key)) return FLC.get(key);
  let R; if (o.kind === 'dit' && o.sw > 0) {   // Lage der Dünung: der ruhige Anflug trifft den Kamm oder Rücken, quer zur Dünung zeigt der Lehrfall die steigende Flanke
    let best = -1e9; for (let i = 0; i < 12; i++) { const r = sim(Object.assign({}, o, { ph0: 0.01 + i / 12 * 6.283 })), k = r.tTD === null ? -99 : o.swd === 'into' ? r.slp : o.swd === 'lee' ? -r.slp * 0.2 - r.vn : -Math.abs(r.slr) - r.vn * 2 + (o.react === 'auto' ? 0 : r.eta[Math.round(r.tTD / DT)]); if (k > best) { best = k; R = r; } } }
  else R = sim(o);
  R.n = R.T.length; R.last = R.T[R.n - 1]; if (o.kind === 'dit') { R.vImp = Math.hypot(R.wTD, 0) + R.vTD * Math.max(0, Math.sin((R.slp || 0) * D2)); R.last = Math.min(R.last, R.tTD + 34); R.n = Math.round(R.last / DT) + 1; }
  if (o.kind === 'esc') escape(R); if (o.kind === 'evac') evac(R); if (FLC.size > 80) FLC.clear(); FLC.set(key, R); return R;
}
function stateAt(R, t) { const f = clampR(t / R.dt, 0, R.n - 1), i = Math.min(R.n - 2, Math.floor(f)), k = f - i, h = { t, ph: R.PH[Math.min(R.n - 1, Math.round(f))] }; for (const c of CHAN) h[c] = lerpR(R[c][i], R[c][i + 1], k); return h; }

/* ---------- Menschen ---------- */
// Sitze der H145 (h145/src/js/10-zelle.js): zwei Piloten, eine Reihe gegen, eine in Flugrichtung. ex: Ausstieg, side: Seite, nach: wartet auf diese Person
const SEATS = [
  { n: 'Pilot', x: 1.86, z: 0.4, d: 1, ex: 'cr', side: 1 }, { n: 'Co-pilot', x: 1.86, z: -0.4, d: 1, ex: 'cl', side: -1 },
  { n: 'Front right', x: 1.0, z: 0.5, d: -1, ex: 'ar', side: 1 }, { n: 'Front middle', x: 1.0, z: 0, d: -1, ex: 'al', side: -1, nach: 4 }, { n: 'Front left', x: 1.0, z: -0.5, d: -1, ex: 'al', side: -1 },
  { n: 'Rear right', x: -0.55, z: 0.55, d: 1, ex: 'br', side: 1 }, { n: 'Rear middle', x: -0.55, z: 0, d: 1, ex: 'br', side: 1, nach: 5 }, { n: 'Rear left', x: -0.55, z: -0.55, d: 1, ex: 'bl', side: -1 }];
const EXIT = { c: [2.16, 1.78], a: [0.98, 1.78], b: [-0.26, 1.77] };       // Mitte der Öffnungen (x, y) nach Reihe
const ME = 5;                                                       // hinten rechts: dieser Platz macht in den Lektionen den Fehler
const breath = T => clampR(10 + T, 11, 45);                         // Atem anhalten nach Wassertemperatur (s): 15 s bei 5 °C, 20 s bei 10 °C
// Zeiten nach dem Untertauchen (s): warten, Fenster öffnen, Gurt lösen, hinaus, an die Oberfläche
const TE = { wait: 4.5, win: 4, belt: 2, out: 4.5, up: 4, over: 5.5, lost: 16 };
function plan(o) {
  const P = SEATS.map((s, i) => { const e = { i, s, wait: TE.wait }; if (s.nach === undefined) { e.win = e.wait + TE.win; e.belt = e.win + TE.belt; e.over = e.belt; e.out = e.belt + TE.out; } return e; });
  if (o.kind === 'esc' && o.react === 'belt') { const e = P[ME]; e.belt = 1.2; e.lost = TE.lost; e.win = e.wait + TE.lost + TE.win; e.over = e.win; e.out = e.win + TE.out; }
  if (o.kind === 'esc' && o.react === 'jacket') { const e = P[ME]; e.jack = 3; e.stuck = true; e.out = e.belt + 22; }
  for (const e of P) if (e.s.nach !== undefined) { const f = P[e.s.nach]; e.win = f.win; e.belt = (f.stuck ? f.belt + 1.5 : f.out - 1.5) + 0; e.belt = Math.max(e.belt, e.wait + 2); e.over = e.belt + TE.over; e.out = e.over + TE.out; if (f.stuck) { e.out += 6; } }
  const bh = breath(o.temp); for (const e of P) { e.surf = e.out + TE.up; e.air = o.ebs ? bh + 60 : bh; e.late = e.surf > e.air; } return P;
}
// Kopf über Wasser in der Schwimmlage nach dem Kentern? (für die seitliche Schwimmlage mit hohen Schwimmern)
function escape(R) { const o = R.o; R.t0 = R.tCap === null ? 6 : R.tCap - 0.6; R.P = plan(o); R.sd = o.cfg === 'high'; if (R.sd) { const h = stateAt(R, R.last - 1); R.P.forEach(e => { const y = 2.0 - HK.gy, H = h.h + HK.gy + y * Math.cos(h.phi) - e.s.z * Math.sin(h.phi); e.dry = H > h.eta - 0.05; if (e.dry) e.late = false; }); } R.last = Math.min(R.last, R.t0 + Math.max(...R.P.map(e => e.surf)) + 5); R.n = Math.round(R.last / DT) + 1; }
// Umsteigen: Rotor steht, Inseln auf, je Seite nacheinander
const EVT = { rotor: 9, raft: 11, open: 14, first: 16, gap: 6.5 }, EVO = { 1: [5, 6, 2, 0], '-1': [7, 4, 3, 1] };
function evac(R) { R.t0 = 0; R.ev.rotor = EVT.rotor; R.ev.raft = EVT.raft; R.ev.open = EVT.open; R.P = SEATS.map((s, i) => { const sd = EVO[1].includes(i) ? 1 : -1, k = EVO[sd].indexOf(i), t = EVT.first + k * EVT.gap + (sd < 0 ? 1.6 : 0); return { i, s, sd, k, go: t, door: t + 4, in: t + 7.5 }; }); R.last = Math.max(...R.P.map(p => p.in)) + 14; R.ev.cut = R.last - 11; }
if (typeof module !== 'undefined') module.exports = { G, RHO, KTM, FTM, FPM, mkSea, seaH, seaS, tzOf, seaState, HK, FLT, HIF, CFG, tab, hyd, rest, gzCurve, vanish, settle, gzMax, buoy, pCap, RK, KIND, FDEF, CHAN, DT, VFL, flight, stateAt, SEATS, EXIT, ME, breath, TE, plan, EVT, EVO, clampR, lerpR, sst, D2 };
