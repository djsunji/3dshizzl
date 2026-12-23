// Rechenkern: Gelände (../mindesthoehen/alpen-data.js), Mindestflughöhen aus dem Gelände, der IFR-Flug mit Funkausfall (Höhe und Tempo nach
// SERA.14083 oder ICAO Annex 2), Warteschleife, Sinkflug und Landung, der Abflug mit und ohne Funkausfallverfahren auf der Karte, der
// VFR-Flug der Cessna 172, die Lichtsignale am Flugplatz (Wege der Flugzeuge) und die Übungsfragen.
// Ohne Browser prüfbar: node funkausfall/src/pruefen.js. Der Flughafen selbst (Netz der Rollwege) kommt aus rollen/ (TX).
// Lage in km: x nach Osten, z nach Süden, x = (Länge − 8.5) · KX, z = −(Breite − 46.5) · KZ. Höhen in ft über Meer.
const XT = typeof TX !== 'undefined' ? TX : require('../../../rollen/src/js/05-rechnen.js');
const FTM = 0.3048, NMK = 1.852, LON0 = 8.5, LAT0 = 46.5, KX = 76.63, KZ = 111.2;
const _cl = (v, a, b) => Math.max(a, Math.min(b, v)), _D = Math.PI / 180;
const w360 = a => (a % 360 + 360) % 360, w180 = a => ((a + 180) % 360 + 360) % 360 - 180;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const ll = (lat, lon) => ({ x: (lon - LON0) * KX, z: -(lat - LAT0) * KZ });
const ip = (T, v) => { if (v <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (v <= T[i][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (v - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return T[T.length - 1][1]; };

/* ---------- Gelände ---------- */
const HG = (() => {
  const o = (typeof window !== 'undefined' ? window : globalThis).ALPEN, s = typeof atob === 'function' ? atob(o.b) : Buffer.from(o.b, 'base64').toString('latin1');
  const n = o.nx, m = o.nz, I = new Int32Array(n * m), H = new Float32Array(n * m); let k = 0;
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const c = j * n + i, p = i && j ? I[c - 1] + I[c - n] - I[c - n - 1] : i ? I[c - 1] : j ? I[c - n] : 0; let d = s.charCodeAt(k++);
    if (d === 127) { d = (s.charCodeAt(k) << 8 | s.charCodeAt(k + 1)) - 32768; k += 2; } else if (d > 127) d -= 256;
    I[c] = p + d; H[c] = I[c] * o.u;
  }
  return { H, nx: n, nz: m, x0: o.x0, z0: o.z0, d: o.d };
})();
function hM(x, z) {   // Meter über Meer
  const u = _cl((x - HG.x0) / HG.d, 0, HG.nx - 1.001), v = _cl((z - HG.z0) / HG.d, 0, HG.nz - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * HG.nx + i, H = HG.H;
  return (H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + HG.nx] * (1 - a) + H[k + HG.nx + 1] * a) * b;
}
const gFt = (x, z) => hM(x, z) / FTM;

/* ---------- Orte ---------- */
const ZRH = { ...ll(47.458, 8.548), el: 1416 }, MXP = { ...ll(45.63, 8.723), el: 768 }, LUZ = { ...ll(47.19, 8.205), hdg: 330 }, BIR = ll(47.4436, 8.2336);
LUZ.el = Math.round(gFt(LUZ.x, LUZ.z));
// Zentralen und Antennen: Mailand und Zürich
const SITE = { zac: ll(47.41, 8.64), mac: ll(45.45, 9.27), mxp: MXP };
// Wegpunkte (erfunden): Strecke von Süden nach Zürich, NUDOR ist der Punkt mit der Warteschleife
const FIX = { ENTRY: { x: -45, z: 186 }, ADRIL: { x: 55, z: 135 }, BREMI: { x: 98, z: 62 }, CORVU: { x: 100, z: -25 }, NUDOR: { x: 60, z: -114 }, DOLVI: { x: -8, z: -74 }, GOTAR: { x: 3, z: -12 }, LIMOR: { x: 11, z: 34 } };
const xz = p => [p.x, p.z];

/* ---------- Weg: Geraden mit Bögen ---------- */
function fillet(P, R, step) {
  const out = [], add = (x, z) => { const l = out[out.length - 1]; if (!l || Math.hypot(x - l[0], z - l[1]) > 1e-5) out.push([x, z]); };
  const line = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / step)); for (let i = 0; i <= n; i++) add(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n); };
  let cur = P[0];
  for (let i = 1; i < P.length; i++) {
    const p = P[i], q = P[i + 1]; if (!q) { line(cur, p); break; }
    const u = [p[0] - P[i - 1][0], p[1] - P[i - 1][1]], v = [q[0] - p[0], q[1] - p[1]], lu = Math.hypot(...u), lv = Math.hypot(...v); u[0] /= lu; u[1] /= lu; v[0] /= lv; v[1] /= lv;
    const cr = u[0] * v[1] - u[1] * v[0], th = Math.atan2(Math.abs(cr), u[0] * v[0] + u[1] * v[1]); if (th < 0.01) { line(cur, p); cur = p; continue; }
    const t = Math.min((R[i] || 4) * Math.tan(th / 2), lu * 0.48, lv * 0.48), r = t / Math.tan(th / 2), s = Math.sign(cr), a = [p[0] - u[0] * t, p[1] - u[1] * t], c = [a[0] - u[1] * r * s, a[1] + u[0] * r * s]; line(cur, a);
    const n = Math.max(2, Math.ceil(r * th / step)), a0 = Math.atan2(a[1] - c[1], a[0] - c[0]); for (let k = 1; k <= n; k++) { const w = a0 + s * th * k / n; add(c[0] + Math.cos(w) * r, c[1] + Math.sin(w) * r); } cur = out[out.length - 1];
  }
  return out;
}

const cumOf = P => { const C = [0]; for (let i = 1; i < P.length; i++) C.push(C[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return C; };
// Spur mit Zusatzwerten je Wegpunkt (Höhe, Tempo …): W = [[x, z, a, b …]], R = Radien. at(s) → { x, z, dx, dz, hdg, turn, v: [a, b …] }
function track(W, R, step) {
  const Q = fillet(W.map(p => [p[0], p[1]]), R, step), C = cumOf(Q), L = C[C.length - 1]; let from = 0;
  const S = W.map((p, i) => { if (!i) return 0; if (i === W.length - 1) return L; let b = from, m = 1e9; for (let q = from; q < Q.length; q++) { const e = Math.hypot(Q[q][0] - p[0], Q[q][1] - p[1]); if (e < m) { m = e; b = q; } else if (e > m + 4 * (R[i] || 0) + 60 * step) break; } from = b; return C[b]; });
  const at = s => { s = _cl(s, 0, L); let a = 0, b = C.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (C[m] <= s) a = m; else b = m; } const u = (s - C[a]) / Math.max(1e-9, C[b] - C[a]), p = Q[a], q = Q[b], o = Q[Math.max(0, a - 2)], e = Q[Math.min(Q.length - 1, b + 2)], l = Math.hypot(e[0] - o[0], e[1] - o[1]) || 1, h = w360(Math.atan2(e[0] - o[0], o[1] - e[1]) / _D), h0 = Math.atan2(q[0] - o[0], o[1] - q[1]) / _D, h1 = Math.atan2(e[0] - p[0], p[1] - e[1]) / _D;
    const v = []; for (let k = 2; k < W[0].length; k++) v.push(ip(S.map((x, i) => [x, W[i][k]]), s)); return { x: p[0] + (q[0] - p[0]) * u, z: p[1] + (q[1] - p[1]) * u, dx: (e[0] - o[0]) / l, dz: (e[1] - o[1]) / l, hdg: h, turn: w180(h1 - h0), v, s }; };
  return { L, at, S, Q, C };
}

/* ---------- Mindestflughöhe aus dem Gelände: höchstes Hindernis im Umkreis von 5 NM um die Strecke, plus 2,000 ft im Gebirge, sonst 1,000 ft ---------- */
const MEMO = {};
function mfaLeg(a, b) {
  const k = [a, b].flat().map(v => v.toFixed(1)).join(); if (MEMO[k]) return MEMO[k]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 1.2)), ux = (b[0] - a[0]) / (L || 1), uz = (b[1] - a[1]) / (L || 1); let m = 0;
  for (let i = -5; i <= n + 5; i++) for (let y = -9.3; y <= 9.31; y += 1.03) m = Math.max(m, gFt(a[0] + ux * L * i / n - uz * y, a[1] + uz * L * i / n + ux * y));
  return MEMO[k] = Math.ceil((m + (m > 3000 ? 2000 : 1000)) / 500 - 1e-9) * 500;
}

/* ---------- Zeiten (s seit 10:00 UTC) und Vorgaben des Fluges ---------- */
const T_FAIL = 120, T_SQ = 240, ETA = 2400, EAT = 3120, FILED = 24000, LANDWIN = 1800, GS_ASG = 320;
const clock = t => { t = Math.floor(t + 1e-6); const m = Math.floor(t / 60); return String(10 + Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const fin28 = 270, tdz = [ZRH.x + 1.4, ZRH.z], fin35 = 350 * _D, tdm = [MXP.x - Math.sin(fin35) * 1.2, MXP.z + Math.cos(fin35) * 1.2], onM = d => [tdm[0] - Math.sin(fin35) * d, tdm[1] + Math.cos(fin35) * d];
const GP = 318;   // ft je NM auf 3°
const VAPP_ = [[0, 138], [2500, 150], [4500, 180], [7000, 220], [10000, 270], [15000, 320], [24000, 410]];
function loop(p, h) {   // Warteschleife links herum, beginnt und endet über dem Punkt
  const L = [], a = h * _D, f = [Math.sin(a), -Math.cos(a)], r = [-Math.cos(a), -Math.sin(a)], R = 4.6, leg = 11, put = (u, v) => L.push([p[0] + f[0] * u + r[0] * v, p[1] + f[1] * u + r[1] * v]);
  put(0, 0); for (let i = 1; i <= 24; i++) { const t = i / 24 * Math.PI; put(Math.sin(t) * R, R - Math.cos(t) * R); } for (let i = 1; i <= 24; i++) put(-leg * i / 24, 2 * R);
  for (let i = 1; i <= 24; i++) { const t = i / 24 * Math.PI; put(-leg - Math.sin(t) * R, R + Math.cos(t) * R); } for (let i = 1; i <= 24; i++) put(-leg + leg * i / 24, 0); return L;
}
// Der Flug, eine Reihe je Sekunde. o: { sc: 'arr' | 'vmc' | 'dep' | 'vfr', win: 20 | 7 (Minuten), surv: Überwachung ja/nein,
// eat: EAT bestätigt, vec: '' | 'lim' | 'no', dct: direkt nach CORVU freigegeben, asg: letzte zugewiesene Flugfläche, pub: Verfahren auf der SID-Karte }
const FDEF = { sc: 'arr', win: 20, surv: true, eat: false, vec: '', dct: false, asg: 120, pub: true };
function routeOf(o) {   // [[Punkte], [Radien], Namen der Punkte]
  const F = FIX, N = [F.ENTRY], nm = ['']; const add = (p, n) => { N.push(Array.isArray(p) ? { x: p[0], z: p[1] } : p); nm.push(n || ''); };
  if (o.sc === 'vmc') { add([-6, 166.1]); add(onM(27)); add(onM(0)); return [N.map(xz), [0, 5, 6, 0], nm]; }
  if (o.sc === 'dep') return [[[tdz[0] - 2.6, ZRH.z], [-9, ZRH.z], xz(F.DOLVI), xz(F.GOTAR), xz(F.LIMOR), [31, 72], [36, 120]], [0, 3.4, 8, 8, 8, 8, 0], ['', '', 'DOLVI', 'GOTAR', 'LIMOR', '', '']];
  if (o.vec) { add([-36.7, 181.8]); if (o.vec === 'lim') add([3, 113]); else { add([-20.6, 154]); add(F.ADRIL, 'ADRIL'); } }
  else if (o.dct) add([-28, 177.3]); else add(F.ADRIL, 'ADRIL');
  if (!o.dct) add(F.BREMI, 'BREMI'); add(F.CORVU, 'CORVU'); add(F.NUDOR, 'NUDOR'); return [N.map(xz), N.map((_, i) => i && i < N.length - 1 ? 7 : 0), nm];
}
function fly(q) {
  const o = Object.assign({}, FDEF, q); if (o.sc === 'vfr') return flyVfr(o);
  const [W, R, names] = routeOf(o), P = fillet(W, R, 0.4), C = cumOf(P), F = { o, X: [], Z: [], FT: [], HDG: [], BANK: [], GS: [], MF: [], PH: [], ev: [], W, names }, ev = (t, k, s, b) => F.ev.push({ t, k, s, b });
  // Mindesthöhe entlang des Weges: je Strecke, lange Strecken in Stücken von höchstens 45 km
  const seg = []; { let acc = 0; for (let i = 1; i < W.length; i++) { const a = W[i - 1], b = W[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 45)); for (let k = 0; k < n; k++) { const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n], q = [a[0] + (b[0] - a[0]) * (k + 1) / n, a[1] + (b[1] - a[1]) * (k + 1) / n]; seg.push({ a: acc, b: acc += L / n, m: mfaLeg(p, q) }); } } const f = C[C.length - 1] / acc; seg.forEach(s => { s.a *= f; s.b *= f; }); }
  const mAt = s => (seg.find(q => s < q.b) || seg[seg.length - 1]).m; F.seg = seg;
  const Lp = C[C.length - 1], need = s => { let m = 0; for (const q of seg) if (q.b > s) m = Math.max(m, q.m - Math.max(0, q.a - s - 0.8) / NMK * 380); return m; };   // rechtzeitig steigen
  F.tF = o.sc === 'dep' ? 60 : T_FAIL; F.tS = o.sc === 'dep' ? 150 : T_SQ; const asg = o.sc === 'dep' ? 5000 : o.asg * 100; F.asg = asg;
  F.t0 = F.tS;          // Beginn der Zeit: 7600 gesetzt (mit Überwachung) oder ausgebliebene Pflichtmeldung über ADRIL (ohne)
  let s = 0, k = 0, alt = o.sc === 'dep' ? ZRH.el + 200 : asg, t = 0, ph = 'enr', gs = o.sc === 'dep' ? 165 : GS_ASG; const fixS = {}; { let from = 0; W.forEach((p, i) => { if (!names[i]) return; let b = from, m = 1e9; for (let q = from; q < P.length; q++) { const e = Math.hypot(P[q][0] - p[0], P[q][1] - p[1]); if (e < m) { m = e; b = q; } } from = b; fixS[names[i]] = C[b]; }); }
  F.fixS = fixS; F.rep = names.find(Boolean);   // erster Punkt mit Meldepflicht
  let noRep = false, loopNo = 0, HL = null, HC = null, hs = 0, AP = null, AC = null, as = 0;
  const rec = (x, z, h, p) => { F.X.push(x); F.Z.push(z); F.FT.push(alt); F.GS.push(gs); F.HDG.push(h); F.MF.push(ph === 'enr' && o.sc !== 'vmc' ? mAt(s) : 0); F.PH.push(p); };
  const on = (P, C, s, k) => { while (k < P.length - 2 && C[k + 1] < s) k++; const u = _cl((s - C[k]) / Math.max(1e-6, C[k + 1] - C[k]), 0, 1), a = P[k], b = P[k + 1]; return { x: a[0] + (b[0] - a[0]) * u, z: a[1] + (b[1] - a[1]) * u, h: w360(Math.atan2(b[0] - a[0], a[1] - b[1]) / _D), k }; };
  const mv = (v, r) => { alt += _cl(v - alt, -r / 60, r / 60); }, sp = (v, a) => { gs += _cl(v - gs, -(a || 1), a || 1); };
  if (o.sc === 'arr' && !o.surv) { F.t0 = 1e9; }
  for (; t < 7200; t++) {
    if (ph === 'enr') {
      const p = on(P, C, s, k); k = p.k; const tN = F.t0 + o.win * 60; let tgt, name;
      if (o.sc === 'vmc') { const left = (Lp - s) / NMK; if (t >= T_SQ + 25) { mv(Math.min(alt, Math.max(MXP.el, MXP.el + left * GP)), 3200); sp(ip(VAPP_, alt)); } name = t < F.tF ? 'ok' : t < F.tS ? 'try' : 'vmc'; }
      else if (o.sc === 'dep') {
        const rel = o.pub && s >= fixS.DOLVI; if (rel && F.tRel === undefined) { F.tRel = t; } if (t >= tN && F.tN === undefined && !o.pub) F.tN = t;
        tgt = rel || (!o.pub && t >= tN) ? FILED : t < F.tS ? asg : Math.max(asg, need(s)); mv(tgt, alt < 10000 ? 2600 : 2000); sp(alt < 9800 ? 240 : ip([[10000, 300], [24000, 430]], alt)); name = t < F.tF ? 'ok' : t < F.tS ? 'try' : rel ? 'chart1' : o.pub ? 'chart' : t >= tN ? 'filed' : tgt > asg ? 'mfa' : 'keep';
      } else {
        if (!o.surv && F.t0 === 1e9 && s >= fixS[F.rep]) { F.t0 = t; ev(t, 'amber', F.rep, 'No position report: time starts'); }
        const fin = t >= tN; tgt = fin ? Math.max(FILED, need(s)) : t < F.tS ? asg : Math.max(asg, need(s)); if (fin && F.tN === undefined) F.tN = t; mv(tgt, alt < 20000 ? 2000 : 1500); sp(fin ? 410 : GS_ASG);
        name = t < F.tF ? 'ok' : t < F.tS ? 'try' : fin ? 'filed' : tgt > asg ? 'mfa' : 'keep';
      }
      if (name === 'mfa' && F.tM === undefined) F.tM = t;
      rec(p.x, p.z, p.h, name); s += gs / 3600 * NMK;
      if (s >= Lp) { if (o.sc !== 'arr') break; ph = 'hold'; F.tFix = t + 1; const h = w360(Math.atan2(W[W.length - 1][0] - W[W.length - 2][0], W[W.length - 2][1] - W[W.length - 1][1]) / _D); F.inb = h; HL = loop(W[W.length - 1], h); HC = cumOf(HL); hs = 0; k = 0; F.tB = o.eat ? EAT : ETA; F.tD = Math.max(F.tB, F.tFix); }
    } else if (ph === 'hold') {
      const p = on(HL, HC, hs, k), des = t >= F.tD; k = p.k; if (!des && t >= F.t0 + o.win * 60) { if (F.tN === undefined) F.tN = t; mv(FILED, 1500); } if (des) mv(6000, 2200); sp(ip([[6000, 220], [14000, 250], [24000, 300]], alt)); rec(p.x, p.z, p.h, des ? 'des' : 'hold'); hs += gs / 3600 * NMK;
      if (hs >= HC[HC.length - 1]) { hs -= HC[HC.length - 1]; k = 0; loopNo++; if (alt < 6050) { ph = 'app'; F.tApp = t; const N = W[W.length - 1], a = F.inb * _D, f = [Math.sin(a), -Math.cos(a)]; AP = fillet([N, [N[0] + f[0] * 5, N[1] + f[1] * 5], [41, ZRH.z], tdz], [0, 3.6, 5, 0], 0.3); AC = cumOf(AP); as = 0; } }
    } else {
      const p = on(AP, AC, as, k), left = (AC[AC.length - 1] - as) / NMK; k = p.k; mv(Math.min(alt, left < 8.3 ? ZRH.el + left * GP : 4000), 1500); if (left < 0.2) alt = ZRH.el + left * GP; sp(left < 5 ? 138 : left < 9 ? 165 : 210, 1.2); rec(p.x, p.z, p.h, 'app'); as += gs / 3600 * NMK; if (as >= AC[AC.length - 1]) break;
    }
  }
  F.tL = t; F.loops = loopNo; if (o.sc !== 'dep') { const n = F.X.length - 1, el = o.sc === 'vmc' ? MXP.el : ZRH.el, h = o.sc === 'vmc' ? 350 : 270; let v = 135, q = 0; const x = F.X[n], z = F.Z[n]; alt = el; ph = 'gnd'; for (let i = 0; i < 40; i++) { v = Math.max(12, v - 3.4); q += v / 3600 * NMK; gs = v; rec(x + Math.sin(h * _D) * q, z - Math.cos(h * _D) * q, h, 'gnd'); } }
  F.n = F.X.length; F.end = F.n - 1; const n = F.n;
  { const B = []; for (let i = 0; i < n; i++) { const a = F.HDG[Math.max(0, i - 4)], b = F.HDG[Math.min(n - 1, i + 4)]; B.push(F.PH[i] === 'gnd' ? 0 : _cl(w180(b - a) / 8 * Math.max(120, F.GS[i]) / 1091 * 60, -25, 25)); } for (let i = 0; i < n; i++) { let a = 0, c = 0; for (let q = -5; q <= 5; q++) if (B[i + q] !== undefined) { a += B[i + q]; c++; } F.BANK.push(a / c); } }
  // Ansagen
  ev(F.tF, 'red', clock(F.tF), 'No answer any more'); if (o.sc === 'vmc') { ev(F.tS, 'amber', 'VMC', 'Squawk 7601'); ev(F.tL, 'green', clock(F.tL), 'Landed: report arrival'); }
  else {
    ev(F.tS, 'amber', clock(F.tS), 'Squawk 7600'); if (F.tM !== undefined) ev(F.tM, 'amber', 'Terrain', 'Climb to the minimum level'); if (F.tN !== undefined) ev(F.tN, 'blue', o.win + ' minutes are over', 'Now the filed level: FL240'); if (F.tRel !== undefined) ev(F.tRel, 'blue', 'DOLVI', 'Chart: climb to the filed level');
    if (o.sc === 'arr') { ev(F.tFix, 'blue', 'NUDOR', F.tD > F.tFix ? 'Hold until ' + clock(F.tD) : 'Descend now'); if (F.tD > F.tFix) ev(F.tD, 'green', o.eat ? 'EAT' : 'ETA', 'Begin the descent'); ev(F.tApp, 'green', 'NUDOR', 'Instrument approach'); ev(F.tL, 'green', clock(F.tL), 'Landed'); }
  }
  F.ev.sort((a, b) => a.t - b.t); return F;
}
/* ---------- Cessna 172: VFR von Birrfeld nach Süden, Funk fällt aus, Landung in Luzern-Beromünster ---------- */
const VWP = [[47.4436, 8.2336, 1500], [47.36, 8.25, 4000], [47.18, 8.32, 4800], [47.09, 8.38, 5000], [47.07, 8.28, 4200], [47.12, 8.25, 3200], [47.19, 8.205, LUZ.el]];
function flyVfr(o) {
  const K = track(VWP.map(([a, b, f]) => { const p = ll(a, b); return [p.x, p.z, f]; }), [0, 2, 3, 1.7, 1.7, 1.2, 0], 0.15), F = { o, X: [], Z: [], FT: [], HDG: [], BANK: [], GS: [], MF: [], PH: [], ev: [], names: [], W: [], fixS: {}, tF: 420, tS: 540 };
  let s = 0, gs = 105, t = 0; F.t0 = F.tS; for (; s < K.L; t++) { const p = K.at(s), left = K.L - s; gs = left < 5 ? 65 + left * 8 : 105; F.X.push(p.x); F.Z.push(p.z); F.FT.push(p.v[0]); F.GS.push(gs); F.HDG.push(p.hdg); F.BANK.push(_cl(p.turn * 1.7, -25, 25)); F.MF.push(0); F.PH.push(t < F.tF ? 'ok' : t < F.tS ? 'try' : 'vfr'); s += gs / 3600 * NMK; }
  F.tL = t; const e = F.X.length - 1; for (let i = 0; i < 30; i++) { const d = Math.min(0.35, i * 0.025); F.X.push(F.X[e] + Math.sin(F.HDG[e] * _D) * d); F.Z.push(F.Z[e] - Math.cos(F.HDG[e] * _D) * d); F.FT.push(LUZ.el); F.GS.push(20); F.HDG.push(F.HDG[e]); F.BANK.push(0); F.MF.push(0); F.PH.push('gnd'); }
  F.n = F.X.length; F.end = F.n - 1; F.ev = [{ t: F.tF, k: 'red', s: clock(F.tF), b: 'No answer any more' }, { t: F.tS, k: 'amber', s: 'VFR', b: 'Squawk 7600, stay in VMC' }, { t: F.tL, k: 'green', s: clock(F.tL), b: 'Landed: report arrival' }]; return F;
}
// Was gerade gilt: [Kurzname, Satz]
const RULE = {
  ok: ['Radio works', 'Normal flight'], try: ['Restore contact', 'Try the other channels'], keep: ['Last assigned level', 'Keep speed and level'], mfa: ['Minimum level', 'Higher than the last assigned'], filed: ['Filed flight plan', 'Level and speed as filed'],
  hold: ['Hold over NUDOR', 'Wait for the time'], des: ['Descend from NUDOR', 'Down in the hold'], app: ['Approach', 'Instrument approach, land'], gnd: ['On the ground', 'Tell ATS that you landed'], vmc: ['Stay in VMC', 'Nearest suitable aerodrome'], vfr: ['Stay in VMC', 'Nearest suitable aerodrome'], chart: ['Chart procedure', '5,000 ft until DOLVI'], chart1: ['Chart procedure', 'Climb to the filed level'],
};

/* ---------- Lichtsignale: Bedeutung und die Szenen am Flugplatz ---------- */
// Lage in m wie in rollen/: x nach Westen (Landerichtung 27), z nach Norden, Piste x 0 … 2800, Rollweg A bei z = −190, Turm (640, −385)
const SIG = Object.fromEntries(XT.LIGHTS.map(l => [l.id, l]));
// W: [x, z, Höhe m, Tempo m/s]; on: Signal von … bis (s); ack: Bestätigung bei (s) oder null; tr: Landung der A321neo ab (s); car: Fahrzeug auf der Piste
const FINAL = [[-1500, 0, 90, 34], [-500, 0, 40, 32], [150, 0, 3, 31], [300, 0, 0, 27]];
const SCN = {
  'air-gs': { W: [[600, 1000, 250, 46], [-1400, 1000, 230, 42], [-2100, 0, 130, 36], ...FINAL, [760, 0, 0, 8], [900, 0, 0, 5], [900, -120, 0, 5]], R: [0, 420, 420, 0, 0, 0, 0, 0, 25, 0], on: [52, 100], ack: null, n: 'Final approach: the light is steady green. Land.' },
  'air-rs': { W: [[1800, 1000, 250, 46], [-900, 1000, 250, 46], [-900, 2100, 250, 46], [1700, 2100, 250, 46], [1700, 1000, 250, 46], [-900, 1000, 250, 46]], R: [0, 500, 500, 500, 500, 0], on: [22, 62], ack: 34, tr: 30, n: 'The A321neo lands first. Keep circling.' },
  'air-gf': { W: [[2900, 0, 170, 42], [3900, 0, 230, 46], [3900, 1000, 250, 46], [-1300, 1000, 230, 44], [-2000, 0, 120, 36], ...FINAL, [760, 0, 0, 8], [900, 0, 0, 5], [900, -120, 0, 5]], R: [0, 430, 430, 420, 420, 0, 0, 0, 0, 0, 25, 0], on: [4, 24], ack: 12, on2: [180, 230], n: 'You had left. Come back into the circuit, the landing clearance follows.' },
  'air-rf': { W: [[-2400, 0, 140, 36], [-900, 0, 62, 34], [-200, 0, 55, 36], [2600, 0, 210, 42], [3500, 900, 260, 46], [3500, 3600, 330, 48]], R: [0, 0, 0, 600, 600, 0], on: [8, 60], ack: null, car: true, n: 'Something is wrong on the ground. Do not land here.' },
  'air-wf': { W: [[600, 1000, 250, 46], [-1400, 1000, 230, 42], [-2100, 0, 130, 36], ...FINAL, [760, 0, 0, 8], [900, 0, 0, 6], [900, -300, 0, 6], [1100, -300, 0, 2]], R: [0, 420, 420, 0, 0, 0, 0, 0, 25, 18, 0], on: [8, 34], ack: 18, n: 'Land here and taxi to the apron. Clearances to land and taxi follow.' },
  'air-py': { W: [[-2400, 0, 140, 36], [-1000, 0, 68, 34], [-300, 0, 60, 36], [2300, 0, 210, 44], [3200, 1000, 250, 46], [600, 1000, 250, 46]], R: [0, 0, 0, 480, 480, 0], on: [10, 34], ack: null, n: 'Whatever you were told before: do not land for the time being.' },
  'gnd-gs': { W: [[14, -95, 0, 0.6], [14, -94, 0, 4], [14, 0, 0, 5], [120, 0, 0, 14], [420, 0, 0, 29], [900, 0, 25, 36], [2400, 0, 170, 40]], R: [0, 0, 30, 0, 0, 0, 0], on: [2, 16], ack: 8, wait: 12, n: 'Line up and go: steady green on the ground is the take-off clearance.' },
  'gnd-rs': { W: [[400, -190, 0, 8], [14, -190, 0, 7], [14, -100, 0, 4], [14, -96, 0, 0.3]], R: [0, 25, 0, 0], on: [44, 72], ack: 66, tr: 34, n: 'Stop. The A321neo is landing.' },
  'gnd-gf': { W: [[900, -330, 0, 0.8], [900, -329, 0, 5], [900, -190, 0, 7], [14, -190, 0, 7], [14, -100, 0, 4], [14, -96, 0, 0.3]], R: [0, 0, 25, 25, 0, 0], on: [2, 16], ack: 8, wait: 12, n: 'Taxi to the holding point and stop there.' },
  'gnd-rf': { W: [[300, 0, 0, 7], [880, 0, 0, 7], [900, 0, 0, 7], [900, -120, 0, 5], [900, -170, 0, 0.4]], R: [0, 0, 25, 0, 0], on: [8, 60], ack: 20, tr: 70, n: 'Leave the runway: another aircraft needs it.' },
  'gnd-wf': { W: [[14, -100, 0, 0.6], [14, -100.8, 0, 3], [14, -190, 0, 6], [900, -190, 0, 8], [900, -329, 0, 5], [900, -330, 0, 0.4]], R: [0, 0, 25, 25, 0, 0], on: [2, 18], ack: 8, wait: 12, n: 'Go back to where you started, here the apron.' },
};
for (const k in SCN) {   // Lage je halbe Sekunde
  const c = SCN[k], K = track(c.W, c.R, 4), L = []; let s = 0; for (let i = 0; i < (c.wait || 0) * 2; i++) L.push(K.at(0)); while (s < K.L && L.length < 1200) { const p = K.at(s); L.push(p); s += Math.max(0.3, p.v[1]) * 0.5; } L.push(K.at(K.L)); c.L = L; c.end = (L.length - 1) / 2 + 4; c.K = K; c.id = k; c.air = k.slice(0, 3) === 'air'; c.sig = k.slice(4);
}
function scnAt(k, t) { const L = SCN[k].L, f = _cl(t * 2, 0, L.length - 1.001), i = Math.floor(f), u = f - i, a = L[i], b = L[i + 1], m = q => a[q] + (b[q] - a[q]) * u; return { x: m('x'), z: m('z'), y: a.v[0] + (b.v[0] - a.v[0]) * u, dx: m('dx'), dz: m('dz'), v: Math.hypot(b.x - a.x, b.z - a.z) * 2, vs: (b.v[0] - a.v[0]) * 2, turn: w180(L[Math.min(L.length - 1, i + 3)].hdg - L[Math.max(0, i - 3)].hdg) / 3 }; }
const sigOn = (k, t) => { const c = SCN[k]; return t >= c.on[0] && t < c.on[1] ? c.sig : c.on2 && t >= c.on2[0] && t < c.on2[1] ? 'gs' : ''; };

/* ---------- Fragen ---------- */
// [Thema, Frage, [richtig, falsch, falsch, falsch], Begründung]
const QBANK = [
  ['first', 'Your radio goes quiet. What do you try first?', ['The previous channel', 'Code 7700', 'A descent into class G', 'Landing at once'], 'First the channel you used before, then another channel suitable for the route.'],
  ['first', 'The previous channel and the other channels for the route do not answer. What is next?', ['Contact ATS or other aircraft by any available means', 'Return to the departure aerodrome', 'Begin the descent', 'Set code 7500'], 'Any means: another aircraft as a relay, data link, satellite voice, even a mobile phone.'],
  ['first', 'Which transponder code stands for a radio communication failure?', ['7600', '7500', '7700', '2000'], '7500 unlawful interference, 7600 radio failure, 7700 emergency.'],
  ['first', 'ATC does not hear you and asks you to press IDENT. You do it. What does the controller know now?', ['Your receiver works', 'Your transmitter works', 'You are in an emergency', 'Your transponder has failed'], 'If the aircraft acts on the instruction, it can hear. Control can go on that way.'],
  ['first', 'An aircraft has lost contact and its crew has not noticed. Which channel is monitored for such cases?', ['121.500 MHz', '123.450 MHz', '118.000 MHz', '156.800 MHz'], 'The emergency channel. Other aircraft and military aircraft also call there.'],
  ['vis', 'VFR flight, radio failure in a controlled zone or on a flight that needs radio. What does the rule say?', ['Stay in VMC, land at the nearest suitable aerodrome and report the arrival', 'Continue to the destination in any case', 'Climb and join an airway', 'Hold for 20 minutes'], 'Stay in VMC, land at the nearest suitable aerodrome, report your arrival by the most expeditious means.'],
  ['vis', 'IFR flight in the EU, radio failure, visual conditions. The pilot decides to stay visual and land at the nearest suitable aerodrome. Which code?', ['7601', '7600', '7700', '7000'], 'Code 7601 since 1 May 2025, SERA.14083. It tells ATC that you are not following the IFR procedure.'],
  ['vis', 'After landing without radio you must…', ['report the arrival to ATS by the fastest means', 'wait for a letter from the authority', 'switch the transponder to 7700', 'file a new flight plan'], 'Otherwise the alerting service starts to look for you. A phone call is enough.'],
  ['vis', 'IFR flight with radio failure in the middle of clouds. Which procedure applies?', ['The IFR procedure: last level, filed plan, destination fix, approach', 'Descend until you see the ground', 'Return to VMC by all means', 'Land at the nearest aerodrome without an approach'], 'In IMC the flight continues in a way that ATC can predict.'],
  ['lvl', 'SERA, IFR in IMC: how long do you keep the last assigned speed and level?', ['20 minutes', '7 minutes', '3 minutes', '30 minutes'], 'SERA.14083: 20 minutes. Then level and speed follow the filed flight plan.'],
  ['lvl', 'ICAO Annex 2, airspace with ATS surveillance: how long do you keep the last assigned speed and level?', ['7 minutes', '20 minutes', '10 minutes', '30 minutes'], 'Annex 2: 7 minutes with a surveillance system, 20 minutes without. SERA uses 20 minutes for both.'],
  ['lvl', 'With surveillance service, SERA counts the 20 minutes from…', ['setting code 7600', 'the last message heard', 'the take-off', 'the next FIR boundary'], 'From 7600 (or the ADS-B failure mode). Without surveillance: from the report you could not make.'],
  ['lvl', 'Without surveillance service, the 20 minutes begin with…', ['the failure to make a required report', 'setting code 7600', 'the estimated time of arrival', 'the last clearance'], 'The missing position report is what ATC notices first.'],
  ['lvl', 'Last assigned level FL140. The minimum flight altitude on the next leg is FL160. What do you do within the 20 minutes?', ['Climb to FL160', 'Stay at FL140', 'Climb to the filed level at once', 'Leave the route'], 'Last assigned level, or the minimum flight altitude if that is higher.'],
  ['lvl', 'What comes after the 20 minutes?', ['Level and speed according to the filed flight plan', 'Descent to the minimum altitude', 'Code 7700', 'A new period of 20 minutes'], 'The filed plan, with all changes that were sent, for example a delay message.'],
  ['rte', 'Radio failure on a radar vector without a stated limit. Where do you go?', ['Back to the route, no later than the next significant point', 'On the vector until the fuel is low', 'Direct to the destination', 'To the nearest hold'], 'Rejoin the last acknowledged route not later than the next significant point, above the minimum altitude.'],
  ['rte', 'You were cleared direct to a point and read it back. Then the radio fails. Which route is valid?', ['The last clearance you received and acknowledged', 'The route of the filed flight plan', 'The shortest route to the alternate', 'The STAR from its first point'], 'Route: the last clearance received and acknowledged. Level after 20 minutes: the filed plan.'],
  ['rte', 'The SID chart shows a radio failure procedure. What do you follow?', ['The chart', 'The general 20 minute rule', 'The filed flight plan at once', 'Whatever is lower'], 'On a SID or STAR the published procedure comes first, where there is one.'],
  ['arr', 'EAT 10:52 received and acknowledged. When do you leave the holding fix downwards?', ['As close as possible to 10:52', 'On arrival over the fix', 'At the ETA', '30 minutes after the EAT'], 'The last expected approach time that you received and acknowledged.'],
  ['arr', 'No expected approach time was given. When do you begin the descent over the fix?', ['At, or as close as possible to, the ETA', 'Immediately in any case', '20 minutes after the ETA', 'When you see the aerodrome'], 'Without an EAT, the estimated time of arrival from the flight plan counts.'],
  ['arr', 'Within which time should you land?', ['Within 30 minutes of the ETA or the EAT, whichever is later', 'Within 20 minutes of code 7600', 'Within 60 minutes of the ETA', 'Within 7 minutes of the fix'], 'If possible, within 30 minutes after the ETA or the last acknowledged EAT, whichever is later.'],
  ['arr', 'Where do you go before the approach?', ['To the designated navigation aid or fix that serves the destination', 'Straight to the final approach', 'To the alternate', 'To the last FIR boundary'], 'Over this fix you hold if necessary and begin the descent.'],
  ['atc', 'ATC sees 7600. What does it assume?', ['That the aircraft follows the published radio failure procedure', 'That the aircraft lands immediately', 'That the aircraft is hijacked', 'That the aircraft returns'], 'Separation of the others is based on this assumption. So fly what everybody expects.'],
  ['atc', 'What does ATC do for the silent aircraft on its route?', ['Keeps other aircraft away from the expected route and levels, and informs the next units', 'Closes the airspace of the country', 'Gives it a new route by light signal', 'Nothing until it lands'], 'All units along the route and the destination get the information.'],
];
function shuffle(R, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

const hm = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
// Rechenaufgaben mit immer neuen Zahlen
function calcQ(R) {
  const n = (a, b) => a + Math.floor(R() * (b - a + 1)), k = n(0, 4), base = n(6, 20) * 60 + n(0, 55);
  if (k === 0) { const m = base; return { q: `Code 7600 set at ${hm(m)}, surveillance service, SERA. Until when do you keep the last assigned level?`, ok: hm(m + 20), w: [hm(m + 7), hm(m + 30), hm(m + 10)], why: `${hm(m)} plus 20 minutes. With the 7 minutes of Annex 2 it would be ${hm(m + 7)}.` }; }
  if (k === 1) { const eta = base, eat = base + n(6, 25), y = R() < 0.5, lim = (y ? eat : eta) + 30; return { q: `ETA over the holding fix ${hm(eta)}. ${y ? `EAT ${hm(eat)}, received and acknowledged.` : 'No expected approach time received.'} By when should you land?`, ok: hm(lim), w: [hm((y ? eta : eta + 10) + (y ? 30 : 30)), hm(lim - 5), hm(lim + 30)], why: `30 minutes after the ${y ? 'EAT, because it is later than the ETA' : 'ETA'}.` }; }
  if (k === 2) { const eta = base, eat = base + n(8, 25), arr = eta - n(2, 6); return { q: `You reach the holding fix at ${hm(arr)}. ETA ${hm(eta)}, EAT ${hm(eat)} received and acknowledged. When do you begin the descent?`, ok: hm(eat), w: [hm(eta), hm(arr), hm(eat + 30)], why: 'An acknowledged EAT comes before the ETA.' }; }
  if (k === 3) { const a = n(8, 13) * 10, m = a + (R() < 0.6 ? n(1, 4) * 10 : -n(1, 4) * 10), f = Math.max(a, m) + n(4, 9) * 10, fl = v => 'FL' + String(v).padStart(3, '0'), up = m > a; return { q: `Last assigned ${fl(a)}, minimum flight level on this leg ${fl(m)}, filed ${fl(f)}. Code 7600 was set ${n(4, 16)} minutes ago (SERA). Which level now?`, ok: fl(Math.max(a, m)), w: [fl(f), fl(Math.min(a, m)), fl(Math.max(a, m) + 20)], why: up ? 'Within the 20 minutes: last assigned level, or the minimum level because it is higher.' : 'Within the 20 minutes: the last assigned level. It is above the minimum.' }; }
  const a = n(9, 15) * 10, f = a + n(5, 10) * 10; return { q: `Last assigned FL${String(a).padStart(3, '0')}, filed FL${f}, minimum level FL${String(a - 20).padStart(3, '0')}. Code 7600 was set ${n(22, 35)} minutes ago (SERA). Which level now?`, ok: 'FL' + f, w: ['FL' + String(a).padStart(3, '0'), 'FL' + String(a - 20).padStart(3, '0'), 'FL' + (f + 10)], why: 'The 20 minutes are over: level and speed of the filed flight plan.' };
}
const QTYPES = ['first', 'vis', 'lvl', 'rte', 'arr', 'atc'];
function sigQ(R) { const ks = Object.keys(SCN), k = ks[Math.floor(R() * ks.length)], c = SCN[k], f = c.air ? 'air' : 'gnd', l = SIG[c.sig], all = XT.LIGHTS.filter(x => x[f] && x.id !== c.sig).map(x => x[f]); return { type: 'sig', scn: k, q: c.air ? 'You are in flight without radio. What does this signal from the tower mean?' : 'You are on the ground without radio. What does this light from the tower mean?', ok: l[f], w: shuffle(R, all).slice(0, 3), why: `${l.n} ${c.air ? 'in flight' : 'on the ground'}: ${l[f].charAt(0).toLowerCase() + l[f].slice(1)}.` }; }
function makeQuestion(R, type, last) {
  let o; const r = R();
  if (type === 'sig' || (!type && r < 0.25)) { let n = 0; do o = sigQ(R); while (o.scn === last && n++ < 9); o.key = o.scn; } else if (type === 'calc' || (!type && r < 0.5)) { o = { type: 'calc', ...calcQ(R) }; o.key = o.q; }
  else { const pool = QBANK.filter(q => (!type || q[0] === type) && q[1] !== last), q = pool[Math.floor(R() * pool.length)]; o = { type: q[0], q: q[1], ok: q[2][0], w: q[2].slice(1), why: q[3], key: q[1] }; }
  const a = shuffle(R, [o.ok, ...o.w]); return Object.assign(o, { a, c: a.indexOf(o.ok) });
}
if (typeof module !== 'undefined' && module.exports) module.exports = { XT, HG, hM, gFt, ll, ZRH, MXP, LUZ, FIX, SITE, fly, routeOf, mfaLeg, track, clock, T_FAIL, T_SQ, ETA, EAT, FILED, LANDWIN, SCN, scnAt, sigOn, SIG, RULE, QBANK, QTYPES, calcQ, sigQ, makeQuestion, rng, NMK, w180, GP };
