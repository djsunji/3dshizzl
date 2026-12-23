// Rechenkern: Gelände von Terceira, Atmosphäre, Gleitflug einer A321neo ohne Schub (Energiebilanz Schritt für Schritt), Weg zur Piste mit
// Einteilung (Endanflug, Vollkreis, Fahrwerk), Wasserung, Reichweite, Fragen. Ohne Browser prüfbar: node all-engines-out/src/pruefen.js
// Lage in km: Ursprung Schwelle 33 von Lajes, x nach Osten, z nach Süden. Höhen in ft über Meer, Fahrt als CAS in kt.
const NMK = 1.852, FTM = 0.3048, FTK = 0.0003048, G0 = 9.80665, KT = 0.514444, D2R = Math.PI / 180;
const clampN = (v, a, b) => Math.max(a, Math.min(b, v)), mixN = (a, b, u) => a + (b - a) * u;
const w360 = a => (a % 360 + 360) % 360, w180 = a => ((a + 180) % 360 + 360) % 360 - 180;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const sstep = (a, b, v) => { const u = clampN((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const F0 = n => (Math.round(n) || 0).toLocaleString('en-US').replace('-', '−'), R10 = n => F0(Math.round(n / 10) * 10), R100 = n => F0(Math.round(n / 100) * 100);
const dirT = h => ({ x: Math.sin(h * D2R), z: -Math.cos(h * D2R) });

/* ---------- Gelände ---------- */
function decodeGrid(o) {
  const s = typeof atob === 'function' ? atob(o.b) : Buffer.from(o.b, 'base64').toString('latin1'), n = o.nx, m = o.nz, I = new Int32Array(n * m), H = new Float32Array(n * m); let k = 0;
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const c = j * n + i, p = i && j ? I[c - 1] + I[c - n] - I[c - n - 1] : i ? I[c - 1] : j ? I[c - n] : 0; let d = s.charCodeAt(k++); if (d === 127) { d = (s.charCodeAt(k) << 8 | s.charCodeAt(k + 1)) - 32768; k += 2; } else if (d > 127) d -= 256; I[c] = p + d; H[c] = I[c] * o.u; }
  return { H, nx: n, nz: m, x0: o.x0, z0: o.z0, d: o.d, x1: o.x0 + (n - 1) * o.d, z1: o.z0 + (m - 1) * o.d };
}
const AZ = (typeof window !== 'undefined' ? window : globalThis).AZOREN, TER = decodeGrid(AZ.near), FAR = decodeGrid(AZ.far);
// Senken mitten auf der Insel stehen im Höhenmodell auf 0 und gäben Löcher bis aufs Meer: mit den Nachbarn füllen
(function fuellen({ H, nx, nz }) {
  const sea = new Uint8Array(nx * nz), st = [0], nb = k => [k % nx ? k - 1 : -1, (k + 1) % nx ? k + 1 : -1, k - nx, k + nx].filter(q => q >= 0 && q < nx * nz); sea[0] = 1;
  while (st.length) for (const q of nb(st.pop())) if (!sea[q] && H[q] <= 0.05) { sea[q] = 1; st.push(q); }
  for (let k = 0; k < H.length; k++) if (!sea[k] && H[k] <= 0.05) { const v = nb(k).map(q => H[q]).filter(h => h > 0.05); H[k] = v.length ? v.reduce((a, b) => a + b, 0) / v.length : 1; }
})(TER);
function gridAt(g, x, z) { if (x <= g.x0 || x >= g.x1 || z <= g.z0 || z >= g.z1) return 0; const u = (x - g.x0) / g.d, v = (z - g.z0) / g.d, i = Math.min(g.nx - 2, Math.floor(u)), j = Math.min(g.nz - 2, Math.floor(v)), a = u - i, b = v - j, k = j * g.nx + i, H = g.H; return (H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + g.nx] * (1 - a) + H[k + g.nx + 1] * a) * b; }
const groundFt = (x, z) => Math.max(gridAt(TER, x, z), gridAt(FAR, x, z)) / FTM;

/* ---------- Piste 15/33 von Lajes (AIP Portugal) ---------- */
const RWY_KM = 3.31, TRK33 = 320.73;
const R33 = { id: '33', x: 0, z: 0, ft: 180, ftE: 158, trk: TRK33, d: dirT(TRK33) };
const R15 = { id: '15', x: R33.d.x * RWY_KM, z: R33.d.z * RWY_KM, ft: 158, ftE: 180, trk: TRK33 - 180, d: dirT(TRK33 - 180) };
const RW = { 33: R33, 15: R15 };
const along = (r, x, z) => (x - r.x) * r.d.x + (z - r.z) * r.d.z, aside = (r, x, z) => (z - r.z) * r.d.x - (x - r.x) * r.d.z;   // rechts positiv
const rwyFt = (r, u) => r.ft + (r.ftE - r.ft) * clampN(u / RWY_KM, 0, 1);
const onRwy = (x, z) => { const u = along(R33, x, z); return u > -0.02 && u < RWY_KM && Math.abs(aside(R33, x, z)) < 0.03; };
const floorFt = (x, z) => { const u = along(R33, x, z); return u > -0.35 && u < RWY_KM + 0.35 && Math.abs(aside(R33, x, z)) < 0.17 ? rwyFt(R33, u) : Math.max(0, groundFt(x, z)); };

/* ---------- Atmosphäre und Fahrt ---------- */
function isa(ft) { const h = ft * FTM; if (h < 11000) { const th = 1 - 2.25577e-5 * h; return { p: 101325 * Math.pow(th, 5.25588), T: 288.15 * th }; } return { p: 22632 * Math.exp(-(h - 11000) / 6341.6), T: 216.65 }; }
function tas(cas, ft) { const a = isa(ft), c = cas * KT, q = 101325 * (Math.pow(1 + 0.2 * (c / 340.294) ** 2, 3.5) - 1), M = Math.sqrt(5 * (Math.pow(q / a.p + 1, 2 / 7) - 1)); return M * Math.sqrt(1.4 * 287.053 * a.T); }   // m/s
function casOf(V, ft) { const a = isa(ft), M = V / Math.sqrt(1.4 * 287.053 * a.T), q = a.p * (Math.pow(1 + 0.2 * M * M, 3.5) - 1); return 340.294 * Math.sqrt(5 * (Math.pow(q / 101325 + 1, 2 / 7) - 1)) / KT; }

/* ---------- Flugzeug ohne Schub ---------- */
// Green Dot (beste Gleitzahl) wächst mit der Masse. Die Polare ist auf die drei Zahlen der Airbus-Checkliste gelegt: 2 NM je 1,000 ft bei 280 kt,
// 2.5 NM bei Green Dot, 1.6 NM im Endteil mit Vorflügeln und Fahrwerk. Darin steckt auch der Widerstand der drehenden Triebwerke.
const W0 = 70, LDM = 14.05, RELIGHT = 280;
const vgd = (w, ft) => 2 * w + 80 + Math.max(0, (ft || 0) - 20000) / 1000, vapp = w => Math.round(175 * Math.sqrt(w / 70)), vmin = (w, conf) => (conf > 1.5 ? 142 : conf > 0.5 ? 158 : 190) * Math.sqrt(w / 70);
function dragS(cas, w, conf, gear, n, ft) {
  const r = cas / vgd(w, ft), k = r * r, c = r > 1 ? 0.7 * (1 - Math.exp(-Math.pow((r - 1) / 0.22, 1.5))) : 0, a = (conf < 1 ? conf * 0.35 : 0.35 + (conf - 1) * 0.4) + gear * 0.72;
  return 0.5 * (k * (1 + c + a) + n * n / k);
}
const ldOf = (cas, w, conf, gear, n, ft) => LDM / dragS(cas, w, conf || 0, gear || 0, n || 1, ft || 0);
// ein Schritt: E = h + V²/2g sinkt um Weg / Gleitzahl; die Fahrt folgt der Zielfahrt, der Rest ist Höhe
const DT = 0.5;
function glide(s, tgt, w, n, dt, up, dn) {
  const V = s.V, E = s.h + V * V / (2 * G0) - V * dt / ldOf(s.cas, w, s.conf, s.gear, n, s.h / FTM);
  const c = s.cas + clampN((tgt - s.cas) * 0.12, -(dn || 1.1), up || 0.9) * dt; let h = s.h, Vn = V;
  for (let i = 0; i < 4; i++) { Vn = tas(c, h / FTM); h = mixN(h, E - Vn * Vn / (2 * G0), 0.8); }
  s.vs = (h - s.h) / dt; s.h = h; s.V = Vn; s.cas = c; return s;
}
function flareStep(s, w, floorM, vEnd, dt) {      // Abfangen: Sinkrate nach Höhe, die Fahrt bezahlt
  const E = s.h + s.V * s.V / (2 * G0) - s.V * dt / ldOf(s.cas, w, s.conf, s.gear, 1.05, s.h / FTM), agl = s.h - floorM, slow = s.cas < vEnd ? (vEnd - s.cas) * 0.3 : 0, vs = Math.max(s.vs - 1.2 * dt, -(agl * 0.27 + 1.15 + slow));
  s.vs = vs; s.h += vs * dt; s.V = Math.sqrt(Math.max(400, 2 * G0 * (E - s.h))); s.cas = casOf(s.V, s.h / FTM); return s;
}
// Wind: am Boden ein Drittel, nach oben stärker. wd = Richtung, aus der er kommt, ws = Stärke im Reiseflug
const windK = ft => 0.35 + 0.65 * clampN(ft / 33000, 0, 1);
function windAt(o, ft) { const d = dirT((o.wd || 0) + 180), k = (o.ws || 0) * KT * windK(ft); return { x: d.x * k, z: d.z * k }; }

/* ---------- Tabellen: wie weit und wie lange es aus einer Höhe bei Green Dot reicht (Luftweg) ---------- */
const TAB = {};
function reachTab(w) {
  const key = Math.round(w); if (TAB[key]) return TAB[key]; const s = { h: 41000 * FTM, cas: vgd(w, 41000), conf: 0, gear: 0 }; s.V = tas(s.cas, 41000); const A = []; let d = 0, t = 0;
  while (s.h > 0 && t < 9000) { A.push([s.h / FTM, d, t]); glide(s, vgd(w, s.h / FTM), w, 1, 2); d += s.V * 2 / 1000; t += 2; }
  const Dn = d, Tn = t, N = 206, D = new Float32Array(N + 1), Tt = new Float32Array(N + 1); let j = 0;
  for (let i = N; i >= 0; i--) { const h = i * 200; while (j < A.length - 1 && A[j][0] > h) j++; const a = A[Math.max(0, j - 1)], b = A[j], u = a === b ? 0 : clampN((a[0] - h) / (a[0] - b[0]), 0, 1); D[i] = Dn - mixN(a[1], b[1], u); Tt[i] = Tn - mixN(a[2], b[2], u); }
  D[0] = Tt[0] = 0; return TAB[key] = { d: ft => { const f = clampN(ft / 200, 0, N - 0.001), i = Math.floor(f); return mixN(D[i], D[i + 1], f - i); }, t: ft => { const f = clampN(ft / 200, 0, N - 0.001), i = Math.floor(f); return mixN(Tt[i], Tt[i + 1], f - i); } };
}
const APPR_FT = 900, apprFt = km => APPR_FT * Math.min(1, km / 18.5);   // Höhe, die der letzte Teil mit Vorflügeln und Fahrwerk mehr kostet als Gleiten bei Green Dot
// Kreis der Reichweite auf Meereshöhe: Mitte um den Wind versetzt
function reach(o, x, z, ft, keep) { const T_ = reachTab(o.w), u = Math.max(0, ft - (keep || 0)), t = T_.t(u), k = windAt(o, u * 0.5); return { x: x + k.x * t / 1000, z: z + k.z * t / 1000, r: T_.d(u) }; }
// Höhe, die man an einem Ort braucht, um die Schwelle zu erreichen (mit APPR_FT)
function needFt(o, x, z, r) { r = r || R33; let lo = 0, hi = 41000; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2, q = reach(o, x, z, m); if (Math.hypot(q.x - r.x, q.z - r.z) <= q.r) hi = m; else lo = m; } return hi + r.ft + apprFt(Math.hypot(x - r.x, z - r.z)); }
// Ring in der Höhe ft: von hier reicht es bei Green Dot gerade noch bis zur Schwelle (Mitte um den Wind versetzt)
function ring(o, ft, r) { r = r || R33; const T_ = reachTab(o.w), u = Math.max(0, ft - r.ft - APPR_FT), t = T_.t(u), k = windAt(o, u * 0.5); return { x: r.x - k.x * t / 1000, z: r.z - k.z * t / 1000, r: T_.d(u) }; }

/* ---------- Wege ---------- */
const DS = 0.05;
function mkPath(x, z, h) { return { X: [x], Z: [z], H: [h], x, z, h, len: 0 }; }
function pLine(p, L) { const d = dirT(p.h), n = Math.max(1, Math.round(L / DS)), q = L / n; if (L <= 1e-4) return p; for (let i = 0; i < n; i++) { p.x += d.x * q; p.z += d.z * q; pushP(p, q); } return p; }
function pArc(p, R, deg) { const L = Math.abs(deg) * D2R * R, n = Math.max(1, Math.round(L / DS)), q = deg / n; if (Math.abs(deg) < 0.05) return p; const c = 2 * R * Math.sin(Math.abs(q) * D2R / 2); for (let i = 0; i < n; i++) { const d = dirT(p.h + q / 2); p.x += d.x * c; p.z += d.z * c; p.h = w360(p.h + q); pushP(p, L / n); } return p; }
function pushP(p, q) { p.len += q; p.X.push(p.x); p.Z.push(p.z); p.H.push(p.h); (p.C || (p.C = [0])).push(p.len); }
// kürzester Weg mit Kurven (Dubins, nur Kurve-Gerade-Kurve und die beiden Kehren) von der jetzigen Lage zu einer Lage
function dubins(p, x, z, h, R) {
  const cen = (px, pz, ph, s) => { const d = dirT(ph + 90 * s); return [px + d.x * R, pz + d.z * R]; }, best = { L: 1e9 }, brg = (a, b) => w360(Math.atan2(b[0] - a[0], -(b[1] - a[1])) / D2R), tr = (a, b, s) => { const v = w360((b - a) * s); return v > 359.9 ? 0 : v; };
  for (const a of [1, -1]) for (const b of [1, -1]) {
    const c0 = cen(p.x, p.z, p.h, a), c1 = cen(x, z, h, b), D = Math.hypot(c1[0] - c0[0], c1[1] - c0[1]); let hs, L;
    if (a === b) { hs = brg(c0, c1); L = D; } else { if (D < 2 * R) continue; L = Math.sqrt(D * D - 4 * R * R); hs = w360(brg(c0, c1) + a * Math.atan2(2 * R, L) / D2R); }
    const t0 = tr(p.h, hs, a), t1 = tr(hs, h, b), T_ = L + (t0 + t1) * D2R * R; if (T_ < best.L) Object.assign(best, { L: T_, seg: [['a', t0 * a], ['l', L], ['a', t1 * b]] });
  }
  for (const a of [1, -1]) { const c0 = cen(p.x, p.z, p.h, a), c1 = cen(x, z, h, a), D = Math.hypot(c1[0] - c0[0], c1[1] - c0[1]); if (D >= 4 * R || D < 1e-6) continue;
    for (const sg of [1, -1]) { const m = brg(c0, c1) + sg * Math.acos(D / (4 * R)) / D2R, cm = [c0[0] + dirT(m).x * 2 * R, c0[1] + dirT(m).z * 2 * R], h0 = w360(m + 90 * a), h1 = w360(brg(cm, c1) - 90 * a), t0 = tr(p.h, h0, a), t1 = tr(h0, h1, -a), t2 = tr(h1, h, a), T_ = (t0 + t1 + t2) * D2R * R; if (T_ < best.L) Object.assign(best, { L: T_, seg: [['a', t0 * a], ['a', -t1 * a], ['a', t2 * a]] }); } }
  for (const [k, v] of best.seg) if (k === 'l') pLine(p, v); else pArc(p, R, v); return p;
}
function pathAt(p, s) { const C = p.C, n = C.length - 1; let lo = 0, hi = n; if (s >= C[n]) return { x: p.X[n], z: p.Z[n], h: p.H[n], k: 0 }; while (lo < hi - 1) { const m = (lo + hi) >> 1; if (C[m] <= s) lo = m; else hi = m; } const u = (s - C[lo]) / (C[hi] - C[lo] || 1), dh = w180(p.H[hi] - p.H[lo]); return { x: mixN(p.X[lo], p.X[hi], u), z: mixN(p.Z[lo], p.Z[hi], u), h: w360(p.H[lo] + dh * u), k: dh * D2R / (C[hi] - C[lo] || 1) }; }

/* ---------- Ausgangslage und Weg ---------- */
// o: k 'crz' (Reiseflug) oder 'dep' (nach dem Start), fl, nm, brg (Peilung vom Platz), w (t), wd, ws, spd (std 280 bis FL200, dann Green Dot | gd | fast | slow),
// lose (auto | turn | gear | none), fuel, delay (s), go ('land' | 'sea'), aim (km hinter der Schwelle), late: Abfanghöhe zu tief
const BASE = { k: 'crz', fl: 350, nm: 65, brg: 78, w: W0, wd: 350, ws: 0, spd: 'std', lose: 'auto', fuel: false, delay: 0, go: 'land', aim: 0.75, sea: 'par', gearUp: false };
const PRE = 15, DEPGR = 0.115;                    // Sekunden vor dem Ausfall; Steigwinkel im Abflug
function startPos(o) {
  if (o.k === 'dep') { const d = 1.9 + (o.ft - R33.ft) * FTK / DEPGR; return { x: R33.d.x * d, z: R33.d.z * d, h: TRK33 }; }
  const a = dirT(o.brg), k = keyPt(R33, 8), x = a.x * o.nm * NMK, z = a.z * o.nm * NMK; return { x, z, h: w360(Math.atan2(k.x - x, -(k.z - z)) / D2R) };
}
const keyPt = (r, J) => ({ x: r.x - r.d.x * J * NMK, z: r.z - r.d.z * J * NMK });
const turnR = (kt, ft, bank) => { const v = tas(kt, ft); return v * v / (G0 * Math.tan(bank * D2R)) / 1000; };
// Stellgrössen: J = Länge des Endanflugs (NM), dg = Vorflügel und Fahrwerk so viele NM vor der Schwelle, R = Vollkreis (km, 0 = keiner), leg = gerade Stücke darin
function makePath(o, c) {
  const s = startPos(o), r = RW[o.k === 'dep' ? 15 : 33], p = mkPath(s.x, s.z, s.h), g = vgd(o.w, 0), dep = o.k === 'dep', R = turnR(g + (dep ? 0 : 5), dep ? o.ft * 0.6 : clampN(o.fl * 100 - (o.nm - 8) / 2.15 * 1000, 4000, 20000), dep ? 27 : 24);
  p.C = [0]; pLine(p, tas(dep ? g : 264, dep ? o.ft : o.fl * 100) * PRE / 1000 + (o.delay || 0) * tas(g, dep ? o.ft : o.fl * 100) / 1000);
  const K = keyPt(r, c.J); if (!dep) p.h = w360(Math.atan2(K.x - p.x, -(K.z - p.z)) / D2R); dubins(p, K.x, K.z, r.trk, R); p.sKey = p.len;
  if (c.R) { pArc(p, c.R, -180); pLine(p, c.leg || 0); pArc(p, c.R, -180); pLine(p, c.leg || 0); p.sCirc = p.len; }
  pLine(p, c.J * NMK); p.sThr = p.len; pLine(p, 14); p.r = r; return p;
}
// Wasserung: direkt auf die Insel zu, im letzten Teil auf den gewählten Kurs drehen (längs der Dünung)
const SWELL = 310;                                // Dünung läuft von hier; Kämme liegen quer dazu
function seaPath(o, turnKm) {
  const s = startPos(o), p = mkPath(s.x, s.z, s.h), dep = o.k === 'dep', g = vgd(o.w, 0); p.C = [0];
  pLine(p, tas(dep ? g : 264, dep ? o.ft : o.fl * 100) * PRE / 1000 + (o.delay || 0) * tas(g, 1000) / 1000); if (!dep) { const a = Math.atan2(-p.x, p.z) / D2R; p.h = w360(a); }
  const D = turnKm - p.len, c = [w360(SWELL + 90), w360(SWELL - 90)], q = o.sea === 'across' ? [w360(SWELL), w360(SWELL + 180)] : c, hd = q.sort((a, b) => Math.abs(w180(a - p.h)) - Math.abs(w180(b - p.h)) + (Math.cos((b - (o.wd || 0)) * D2R) - Math.cos((a - (o.wd || 0)) * D2R)) * (o.ws ? 25 : 0))[0];
  if (dep && !(o.delay > 0)) pLine(p, 1); pLine(p, Math.max(0, D)); pArc(p, turnR(g, 2000, 20), w180(hd - p.h)); p.sKey = p.sThr = p.len; p.hd = hd; pLine(p, 60); p.r = null; return p;
}

/* ---------- Flug längs des Weges ---------- */
const cabAlt0 = 7600;
function run(o, p, c, light) {
  const dep = o.k === 'dep', s = { t: 0, s: 0, h: (dep ? o.ft : o.fl * 100) * FTM, cas: dep ? vgd(o.w, 0) : casOf(0.78 * Math.sqrt(1.4 * 287.053 * isa(o.fl * 100).T), o.fl * 100), conf: 0, gear: 0, vs: 0 }; s.V = tas(s.cas, s.h / FTM);
  const h0 = s.h, S = [], P = { go: 0, fo: PRE, rat: PRE + 5 }, sea = !p.r, w = o.w; let ph = 'pre', cab = dep ? 0 : cabAlt0, fl20 = false, kgo = -1e9, roll = null, cT = 0, gT = 0, mx = 0;
  if (dep) s.h -= PRE * s.V * DEPGR;
  for (let i = 0; i < 9000; i++) {
    const q = pathAt(p, s.s), ft = s.h / FTM, V = s.V, bankT = Math.atan(V * V * q.k / 1000 / G0) / D2R, bank = clampN(bankT, -40, 40), n = 1 / Math.cos(bank * D2R), wv = windAt(o, ft), dv = dirT(q.h), hw = wv.x * dv.x + wv.z * dv.z, gs = Math.max(20, V * Math.cos(Math.asin(clampN(s.vs / V, -0.5, 0.5))) + hw);
    const togo = (p.sThr - s.s) / NMK, fl_ = floorFt(q.x, q.z), agl = ft - fl_;
    if (!light) { mx = Math.max(mx, 0); S.push({ t: s.t, x: q.x, z: q.z, ft, trk: q.h, bank, kt: s.cas, gs: gs / KT, vs: s.vs * 60 / FTM, V, conf: s.conf, gear: s.gear, confT: cT, gearT: gT, ph, togo: Math.max(0, togo), cab, hw: hw / KT, n, s: s.s, fl: fl_ }); }
    if (ph === 'pre') { if (s.t >= PRE - 1e-6) ph = 'glide'; else { s.h = dep ? Math.min(h0, s.h + V * DEPGR * DT) : h0; s.vs = dep ? V * DEPGR : 0; } }
    else if (ph === 'glide') {
      const g = vgd(w, ft); let tgt = o.spd === 'gd' ? g : o.spd === 'fast' ? (ft > 7000 ? 320 : g) : o.spd === 'slow' ? 196 * Math.sqrt(w / 70) : ft > 20000 ? RELIGHT : g; if (!fl20 && ft <= 20000 && !dep) { fl20 = true; P.fl200 = s.t; }
      if (P.key === undefined && s.s >= p.sKey - 0.05) P.key = s.t; if (p.sCirc && P.circ === undefined && s.s >= p.sCirc) P.circ = s.t;
      if (P.h10 === undefined && ft <= 10000) P.h10 = s.t; if (P.h3 === undefined && agl <= 3000 && ft < 4000) P.h3 = s.t; if (P.h1 === undefined && agl <= 1000 && ft < 2500) P.h1 = s.t;
      const early = sea ? ft < 2600 : togo < c.dg + 1.4; if (ft < 20000 && early) { cT = Math.max(cT, 1); tgt = Math.min(tgt, mixN(vgd(w, 0), vapp(w), 0.4)); if (P.slat === undefined) P.slat = s.t; } if (sea ? ft < 1900 : togo < c.dg) { cT = 2; tgt = sea ? vapp(w) - 25 : vapp(w); if (!sea) { if (P.gear === undefined) P.gear = s.t; gT = 1; } }
      s.conf += clampN(cT - s.conf, -DT / 14, DT / 14); s.gear += clampN(gT - s.gear, 0, DT / 16);
      glide(s, tgt, w, n, DT); const vsk = -s.vs, agM = s.h - fl_ * FTM; if (agM < Math.max(6, (vsk - 1.15) / 0.27) && agM < 90 && Math.abs(bank) < 12) { ph = 'flare'; P.flare = s.t; }
    } else if (ph === 'flare') { s.conf += clampN(cT - s.conf, -DT / 14, DT / 14); s.gear += clampN(gT - s.gear, 0, DT / 16); flareStep(s, w, fl_ * FTM, vmin(w, s.conf) - (sea ? 14 : 0), DT); }
    else if (ph === 'roll' || ph === 'wet') { s.gs = Math.max(0, s.gs - (ph === 'wet' ? (s.gs > 25 ? 4.6 : 2.2) : 2.3) * DT); s.cas = Math.max(0, casOf(Math.max(1, s.gs - hw), 0)); s.V = Math.max(1, s.gs); s.h = (ph === 'wet' ? 0 : floorFt(q.x, q.z)) * FTM; s.vs = 0; if (s.gs <= 0.5) { P.end = s.t; break; } }
    const adv = (ph === 'roll' || ph === 'wet' ? s.gs : gs) * DT / 1000; s.s += adv; s.t += DT;
    if (ph !== 'pre') cab = dep ? 0 : Math.max(0, Math.min(cab + 640 * DT / 60, Math.max(ft, cab - 900 * DT / 60)));
    if ((ph === 'flare' || ph === 'glide') && s.h <= floorFt(...(e => [e.x, e.z])(pathAt(p, s.s))) * FTM) {
      const e = pathAt(p, s.s), on = onRwy(e.x, e.z), wet = floorFt(e.x, e.z) < 3; roll = { x: e.x, z: e.z, kt: Math.round(s.cas), gs: gs / KT, vs: -s.vs * 60 / FTM, on, wet, bank, u: p.r ? along(p.r, e.x, e.z) : 0, s: s.s, h: e.h, pitch: 0 }; P.td = s.t; s.gs = gs; if (light) return { s: s.s, roll }; ph = on ? 'roll' : wet ? 'wet' : 'roll'; if (!on && !wet) s.gs = gs;
    }
    if (s.t > 4000) break;
  }
  if (light) return { s: s.s, roll };
  const F = { o, c, p, S, P, td: roll, end: S[S.length - 1].t, r: p.r }; smooth(F); return F;
}
// Querlage läuft weich ein und aus, Längslage aus Bahnwinkel und Anstellwinkel
const aoa = (cas, w, conf) => clampN(4.3 * Math.pow(vgd(w, 0) / Math.max(90, cas), 2) + (conf > 1.5 ? -0.3 : conf > 0.5 ? 0.2 : 0.6), 0, 12.5);
function smooth(F) {
  const S = F.S, B = S.map(r => r.bank), k = 8, w = F.o.w; let a = 0; const A = [0]; for (const b of B) A.push(a += b);
  S.forEach((r, i) => { const lo = Math.max(0, i - k), hi = Math.min(S.length, i + k + 1); r.bank = r.ph === 'roll' || r.ph === 'wet' ? 0 : (A[hi] - A[lo]) / (hi - lo); const tn = F.P.td === undefined ? 0 : r.t - F.P.td; r.gam = Math.atan2(r.vs * FTM / 60, Math.max(30, r.V)) / D2R; r.pitch = r.ph === 'roll' ? Math.max(0, 6 - tn * 1.3) : r.ph === 'wet' ? Math.max(1.5, 9.5 - tn * 1.2) : r.ph === 'pre' && F.o.k !== 'dep' ? 2.4 : r.gam + aoa(r.kt, w, r.conf); });
  const P = S.map(r => r.pitch); S.forEach((r, i) => { let q = 0, m = 0; for (let j = Math.max(0, i - 4); j <= Math.min(S.length - 1, i + 4); j++) { q += P[j]; m++; } r.pitch = q / m; });
  const t0 = F.P.fo; for (const r of S) { const e = Math.max(0, r.t - t0); r.on = r.t < t0; r.n1 = r.on ? 0.84 : 0.84 * Math.exp(-e / 5) + clampN(r.kt / 1500, 0, 0.2); r.n2 = r.on ? 0.92 : 0.92 * Math.exp(-e / 7) + clampN(r.kt / 1700, 0, 0.18); r.rat = clampN((e - 2) / 3, 0, 1) * (r.kt > 60 ? 1 : 0.999); }
  if (F.td) F.td.pitch = S.find(r => r.t >= F.P.td - 0.01).pitch;
}
const NUMK = ['x', 'z', 'ft', 'bank', 'kt', 'gs', 'vs', 'conf', 'gear', 'togo', 'cab', 'hw', 'pitch', 'gam', 'n1', 'n2', 'rat', 'fl', 's', 'V'];
function at(F, t) { const S = F.S, f = clampN(t / DT, 0, S.length - 1.0001), i = Math.floor(f), u = f - i, a = S[i], b = S[Math.min(S.length - 1, i + 1)], r = { t: clampN(t, 0, F.end), ph: a.ph, on: a.on, confT: a.confT, gearT: a.gearT, trk: w360(a.trk + w180(b.trk - a.trk) * u) }; for (const k of NUMK) r[k] = mixN(a[k], b[k], u); return r; }

/* ---------- Einteilung: so viel Umweg, dass der Aufsetzpunkt stimmt ---------- */
// Stufen, die nacheinander mehr Höhe kosten. Jede läuft stetig von a nach b
const STEPS = {
  auto: [['short', { J: 2.6, dg: 1.6 }, { J: 5, dg: 4.2 }], ['final', { J: 5, dg: 4.2 }, { J: 9, dg: 5 }], ['gear', { J: 9, dg: 5 }, { J: 10, dg: 9.5 }], ['final', { J: 10, dg: 9.5 }, { J: 15, dg: 9.5 }], ['gear', { J: 15, dg: 9.5 }, { J: 15.5, dg: 15.5 }], ['turn', { J: 6, dg: 5, R: 3.1 }, { J: 8, dg: 5.5, R: 4.6 }], ['hold', { J: 8, dg: 5.5, R: 4.6, leg: 0 }, { J: 8, dg: 5.5, R: 4.6, leg: 40 }]],
  turn: [['turn', { J: 5, dg: 2.5, R: 3.1 }, { J: 8, dg: 5.5, R: 4.6 }], ['hold', { J: 8, dg: 5.5, R: 4.6, leg: 0 }, { J: 8, dg: 5.5, R: 4.6, leg: 40 }]],
  gear: [['gear', { J: 8, dg: 1.6 }, { J: 8, dg: 24 }]], none: [['none', { J: 8, dg: 5 }, { J: 8, dg: 5 }]],
  dep: [['short', { J: 0.9, dg: 0.8 }, { J: 2.5, dg: 2.4 }], ['final', { J: 2.5, dg: 2.4 }, { J: 6, dg: 5.5 }], ['final', { J: 6, dg: 5.5 }, { J: 11, dg: 10.5 }]],
};
const mixC = (a, b, u) => { const c = {}; for (const k in b) c[k] = mixN(a[k] || 0, b[k], u); return c; };
const FCACHE = new Map();
function fly(opt) {
  const o = Object.assign({}, BASE, opt), key = JSON.stringify(o); if (FCACHE.has(key)) return FCACHE.get(key); if (FCACHE.size > 40) FCACHE.delete(FCACHE.keys().next().value);
  const F = plan(o); FCACHE.set(key, F); return F;
}
function plan(o) {
  if (o.k === 'dep' && !o.ft) o.ft = 3000; if (o.go === 'sea') return seaFly(o, 'chosen');
  const L = STEPS[o.k === 'dep' ? 'dep' : o.lose] || STEPS.auto, err = c => { const p = makePath(o, c), q = run(o, p, c, true); return q.s - p.sThr - o.aim; };
  let last = null;
  for (const [nm, a, b] of L) {
    const ea = err(a); if (last === null && ea < -0.5 - (o.aim - 0.25)) break; if (last === null || ea >= -0.02) { const eb = err(b); if (ea >= 0 && eb <= 0 || (ea < 0 && last === null)) { let lo = 0, hi = 1; if (ea > 0) for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; if (err(mixC(a, b, m)) > 0) lo = m; else hi = m; } const c = mixC(a, b, ea <= 0 ? 0 : hi), F = run(o, makePath(o, c), c); F.how = nm; F.res = result(F); return F; } last = [nm, b]; }
  }
  if (last) { const c = last[1], F = run(o, makePath(o, c), c); F.how = last[0]; F.res = result(F); return F; }     // zu hoch, trotz allem
  return seaFly(o, 'short');
}
function seaFly(o, why) {
  let tk = 0; const s = startPos(o), D = Math.hypot(s.x, s.z); { const q = run(o, seaPath(o, 1e3 - 1), { dg: 0 }, true), dir = q.s; tk = Math.max(0.5, dir - (o.k === 'dep' ? 9 : 11)); }
  if (o.k !== 'dep') tk = Math.min(tk, D - 24);  // nie über der Insel
  const F = run(o, seaPath(o, tk), { dg: 0 }); F.how = why; F.res = result(F); return F;
}
function result(F) {
  const d = F.td, e = F.S[F.S.length - 1]; if (!d) return { k: 'air' }; if (d.on) { const stop = Math.round(along(F.r, e.x, e.z) * 1000), left = Math.round(RWY_KM * 1000 - stop); return { k: left >= 0 ? 'ok' : 'over', td: Math.round(d.u * 1000), kt: d.kt, stop, left, vs: d.vs }; }
  if (F.r && d.u > RWY_KM) return { k: 'high', kt: d.kt, vs: d.vs, km: d.u - RWY_KM };
  return d.wet ? { k: 'sea', kt: d.kt, vs: d.vs, km: Math.hypot(d.x, d.z) } : { k: 'land', kt: d.kt, td: Math.round(d.u * 1000), left: Math.round((RWY_KM - d.u) * 1000) };
}
// Gleitstrecke je 1,000 ft im Moment (NM), über Grund
// bei gehaltener Fahrt, damit Abbremsen die Zahl nicht verfälscht
function nmPer1000(r, w) { if (r.vs > -100) return 0; const s = { h: r.ft * FTM, cas: r.kt, conf: r.conf, gear: r.gear, V: tas(r.kt, r.ft) }, h = s.h, V = s.V; glide(s, r.kt, w || W0, 1, 2); return (V + (r.hw || 0) * KT) * 2 / 1852 / ((h - s.h) / 304.8); }
// ruhiger Vergleich: wie weit aus Höhe a nach b mit einer festen Fahrt (Luftweg in NM)
function stretch(cas, w, a, b, conf, gear, hw) { const s = { h: a * FTM, cas: cas === 'gd' ? vgd(w, a) : cas, conf: conf || 0, gear: gear || 0 }; s.V = tas(s.cas, a); let d = 0, t = 0; while (s.h > b * FTM && t < 6000) { glide(s, cas === 'gd' ? vgd(w, s.h / FTM) : cas, w, 1, 1); d += (s.V + (hw || 0) * KT) / 1000; t++; } return { nm: d / NMK, t }; }
// Höhenverlust in einem Vollkreis bei Green Dot aus einer Höhe
function turnLoss(w, ft, bank, conf, gear) { const s = { h: ft * FTM, cas: gear ? vapp(w) : vgd(w, ft), conf: conf || 0, gear: gear || 0 }; s.V = tas(s.cas, ft); let a = 0, t = 0; const n = 1 / Math.cos(bank * D2R); while (a < 360 && t < 1000) { glide(s, gear ? vapp(w) : vgd(w, s.h / FTM), w, n, 0.5); a += G0 * Math.tan(bank * D2R) / s.V / D2R * 0.5; t += 0.5; } return { ft: ft - s.h / FTM, t }; }

/* ---------- Selber fliegen ---------- */
const USTART = { near: { n: 'Above the runway', s: '10,000 ft overhead', x: 0, z: 0, h: 140, ft: 10000 }, east: { n: 'From the east', s: '9,000 ft, 14 NM out', brg: 95, nm: 14, ft: 9000 }, high: { n: 'High on final', s: '6,000 ft, 7 NM out', brg: 140.7, nm: 7, ft: 6000 }, low: { n: 'Low and far', s: '7,500 ft, 14 NM out', brg: 110, nm: 14, ft: 7500 } };
function userStart(k, o) { const u = USTART[k], a = dirT(u.brg || 0), x = u.nm ? a.x * u.nm * NMK : u.x, z = u.nm ? a.z * u.nm * NMK : u.z, K = keyPt(R33, u.nm < 8 ? 2 : 5); const s = { t: 0, x, z, h: u.ft * FTM, cas: vgd(o.w, u.ft), trk: u.h !== undefined ? u.h : w360(Math.atan2(K.x - x, -(K.z - z)) / D2R), bank: 0, conf: 0, gear: 0, vs: -8, tgt: null, bt: 0, cT: 0, gT: 0, ph: 'glide', o, S: [], P: {}, warn: '' }; s.V = tas(s.cas, u.ft); return s; }
function userStep(s, dt) {
  const w = s.o.w, ft0 = s.h / FTM, fl_ = floorFt(s.x, s.z), agM = s.h - fl_ * FTM, over = rwNear(s);
  if (s.ph === 'glide' || s.ph === 'flare') {
    const bt = s.ph === 'flare' ? clampN(s.bt, -8, 8) : s.bt; s.bank += clampN(bt - s.bank, -7 * dt, 7 * dt); s.trk = w360(s.trk + G0 * Math.tan(s.bank * D2R) / s.V / D2R * dt); s.conf += clampN(s.cT - s.conf, -dt / 12, dt / 12); s.gear += clampN(s.gT - s.gear, 0, dt / 14);
    const lim = vmin(w, s.conf), tgt = Math.max(s.tgt || (s.cT > 1 ? vapp(w) : vgd(w, ft0)), lim); if (s.ph === 'glide') { glide(s, tgt, w, 1 / Math.cos(s.bank * D2R), dt); if (agM < Math.max(6, (-s.vs - 1.15) / 0.27) && agM < 90) { s.ph = 'flare'; s.P.flare = s.t; } } else flareStep(s, w, fl_ * FTM, lim, dt);
  } else { s.gs = Math.max(0, s.gs - (s.ph === 'wet' ? 4.6 : 2.3) * dt); s.V = Math.max(1, s.gs); s.cas = s.gs / KT; s.vs = 0; s.bank *= 0.8; s.h = (s.ph === 'wet' ? 0 : fl_) * FTM; if (s.ph === 'roll') s.trk = w360(s.trk + clampN(w180(over.trk - s.trk), -1.5 * dt, 1.5 * dt)); if (s.gs < 0.5) s.over = true; }
  const v = windAt(s.o, ft0), d = dirT(s.trk), air = s.ph === 'roll' || s.ph === 'wet' ? s.gs : s.V * Math.cos(Math.asin(clampN(s.vs / s.V, -0.5, 0.5))), g = s.ph === 'roll' || s.ph === 'wet' ? 0 : 1, vx = d.x * air + v.x * g, vz = d.z * air + v.z * g; s.x += vx * dt / 1000; s.z += vz * dt / 1000; s.t += dt; if (g) s.gsA = Math.hypot(vx, vz);
  if (g && s.h <= floorFt(s.x, s.z) * FTM) { const f = floorFt(s.x, s.z), on = onRwy(s.x, s.z), r = over; s.td = { x: s.x, z: s.z, kt: Math.round(s.cas), vs: -s.vs * 60 / FTM, on, wet: f < 3, u: along(r, s.x, s.z), off: Math.abs(w180(s.trk - r.trk)), r, gear: s.gear, bank: s.bank }; s.P.td = s.t; s.gs = s.gsA; s.ph = f < 3 ? 'wet' : 'roll'; if (s.ph === 'roll' && (!on || s.gear < 0.9 || s.td.off > 20)) s.crash = true; }
  return s;
}
// Hilfe beim Selberfliegen: Querlage, die auf die verlängerte Mittellinie von 33 oder 15 führt
const rwAhead = s => (along(R33, s.x, s.z) < 0 ? R33 : along(R15, s.x, s.z) < 0 ? R15 : rwNear(s));
function lineBank(s) { const r = rwAhead(s), v = aside(r, s.x, s.z), want = r.trk - 50 * Math.tanh(v * 1.1); return clampN(w180(want - s.trk) * 2.4, -25, 25); }
const rwNear = s => (Math.abs(w180(s.trk - R33.trk)) <= 90 ? R33 : R15);
function userRow(s) { const w = s.o.w, r = rwNear(s), ft = s.h / FTM, gam = Math.atan2(s.vs, Math.max(30, s.V)) / D2R, gr = s.ph === 'roll' || s.ph === 'wet'; return { t: s.t, x: s.x, z: s.z, ft, trk: s.trk, bank: s.bank, kt: s.cas, gs: (gr ? s.gs : s.gsA || s.V) / KT, vs: s.vs * 60 / FTM, conf: s.conf, gear: s.gear, confT: s.cT, gearT: s.gT, ph: s.ph, togo: Math.max(0, -along(r, s.x, s.z)) / NMK, cab: Math.min(7000, ft), hw: 0, pitch: s.ph === 'roll' ? Math.max(0, 5 - (s.t - s.P.td) * 1.3) : s.ph === 'wet' ? Math.max(1.5, 8 - (s.t - s.P.td)) : gam + aoa(s.cas, w, s.conf), gam, n1: clampN(s.cas / 1500, 0, 0.2), n2: clampN(s.cas / 1700, 0, 0.18), rat: 1, on: false, fl: floorFt(s.x, s.z), V: s.V, s: 0 }; }
function userScore(s) {
  const d = s.td; if (!d) return null; const L = [], u = Math.round(d.u * 1000), e = Math.round(along(d.r, s.x, s.z) * 1000), left = Math.round(RWY_KM * 1000 - e);
  if (d.wet) { const f = d.gear < 0.05 && Math.abs(d.bank) < 5 && d.vs < 420; return { k: f ? 'sea' : 'bad', t: f ? 'Ditched, wings level and gear up' : 'Hit the water ' + (d.gear > 0.05 ? 'with the gear down' : 'with too much sink rate or bank'), L: [['Speed', d.kt + ' kt'], ['Sink rate', R10(d.vs) + ' ft/min']] }; }
  L.push(['Touchdown', (u < 0 ? F0(-u) + ' m short' : F0(u) + ' m in')], ['Speed', d.kt + ' kt'], ['Sink rate', R10(d.vs) + ' ft/min']); if (!d.on) return { k: 'bad', t: u < 0 ? 'Short of the runway' : u > RWY_KM * 1000 ? 'Beyond the runway' : 'Beside the runway', L };
  if (d.gear < 0.9) return { k: 'bad', t: 'On the runway, but the gear was not down', L }; if (d.off > 20) return { k: 'bad', t: 'Across the runway', L }; L.push(['Runway left', left >= 0 ? F0(left) + ' m' : 'none, ' + F0(-left) + ' m over']);
  return left < 0 ? { k: 'bad', t: 'Landed, but ran off the end', L } : { k: 'ok', t: u < 200 ? 'On the runway, with very little to spare' : u > 1500 ? 'On the runway, long' : 'A good landing without engines', L };
}

/* ---------- Wiederanlassen: Bereiche über Fahrt und Höhe (Lehrwerte nach Art der A320-Familie) ---------- */
const RL = { wind: { top: 25000, v0: 260, v1: 340 }, start: { top: 20000, v0: 150, v1: 340 }, apu: 25000 };

/* ---------- Fragen ---------- */
// [Thema, Frage, [richtig, falsch, falsch, falsch], Begründung]
const QBANK = [
  ['sys', 'All engines have failed in an A321neo. What drives the emergency generator?', ['The ram air turbine through the blue hydraulic system', 'The main batteries through an inverter', 'The windmilling fans through the gearboxes', 'The yellow electric pump'], 'The RAT pressurises the blue system. A hydraulic motor in that system turns the emergency generator.'],
  ['sys', 'Which hydraulic system stays under pressure with both engines failed and the RAT out?', ['Blue', 'Green', 'Yellow', 'All three'], 'The green and yellow pumps sit on the engines. The RAT feeds the blue system only.'],
  ['sys', 'RAT only, no engines, no APU. Which of these is lost on an A321neo?', ['The flaps', 'The slats', 'The rudder', 'The elevators'], 'The flaps use green and yellow pressure. Slats, elevators and rudder also have the blue system.'],
  ['sys', 'In the emergency electrical configuration, which displays remain?', ['The captain\'s displays and the upper ECAM screen', 'All six displays', 'Only the first officer\'s displays', 'None, only a torch helps'], 'The essential buses feed the captain\'s side. The first officer\'s screens go dark.'],
  ['sys', 'Why does the ram air turbine need a certain airspeed?', ['The airflow turns its propeller, so too little speed means too little pressure', 'It has to stay below the speed of sound', 'Its oil has to be cooled', 'It only extends above 250 kt'], 'Below about 140 kt the RAT of this family can no longer carry the emergency generator.'],
  ['sys', 'Gravity extension of the landing gear without green pressure means that', ['the gear cannot be raised again', 'the gear can be cycled as often as needed', 'only the nose gear comes down', 'it needs full thrust'], 'Gravity and airflow pull the gear down. There is no pressure to lift it. The doors stay open and nose wheel steering is lost.'],
  ['sys', 'You stop on the runway with accumulator pressure only. What should you expect?', ['A limited number of brake applications and no anti-skid', 'Normal autobrake and reverse', 'No braking at all', 'Anti-skid, but only on wet runways'], 'Brake once, smoothly and steadily. Without anti-skid the wheels can lock and tyres can burst.'],
  ['sys', 'With no engine and no APU, what happens to the cabin pressure?', ['The cabin altitude climbs slowly because no bleed air comes in', 'It stays constant until landing', 'It fails within one second', 'It rises above the normal differential'], 'The outflow valve closes, but every cabin leaks. A long glide at high altitude can bring the masks down.'],
  ['glide', 'Which speed gives the longest glide in still air?', ['The speed for the best lift to drag ratio', 'The speed for the lowest sink rate', 'The maximum operating speed', 'The stall speed'], 'The best glide angle is found at the best lift to drag ratio. Airbus shows this speed as green dot.'],
  ['glide', 'A heavier aircraft glides at its own best glide speed in still air. Compared with a light one it', ['flies the same distance, but faster', 'flies much less far', 'flies further because it is slower', 'has a steeper glide angle'], 'The best lift to drag ratio does not depend on weight. The speed does, so the heavy aircraft arrives sooner.'],
  ['glide', 'The minimum sink speed gives', ['the longest time in the air, not the longest distance', 'the longest distance', 'the best relight chance', 'the best crosswind limit'], 'Minimum sink is slower than best glide. It buys minutes, but fewer miles.'],
  ['glide', 'With a strong headwind, the longest ground distance is flown at a speed', ['higher than best glide in still air', 'lower than best glide in still air', 'exactly at the stall speed', 'that does not matter'], 'A little more speed shortens the time the headwind works on you. With a tailwind it is the other way round.'],
  ['glide', 'Why does an A321neo first fly 280 kt after an all-engine failure, although green dot is slower?', ['The windmilling engines need the airflow for a relight', 'The structure needs cooling', 'The RAT only works above 270 kt', 'It gives the best glide angle'], 'Speed turns the engines. The price is distance: about 2 NM instead of 2.5 NM per 1,000 ft.'],
  ['glide', 'What does a steady wind do to the area you can reach?', ['It shifts the circle downwind', 'It makes the circle smaller on all sides', 'Nothing at all', 'It turns the circle into a square'], 'The aircraft glides inside a moving mass of air. The whole circle drifts with the wind.'],
  ['energy', 'You arrive close to the runway with far too much height. Which is the most predictable way to lose it?', ['A full circle near the final approach', 'Diving to the runway at high speed', 'Stalling the aircraft', 'Raising the gear'], 'A circle costs a known height and time. Diving only turns height into speed, and the speed has to go as well.'],
  ['energy', 'Why should you arrive a little high at the start of final?', ['Extra height can be lost, missing height cannot be won back', 'The PAPI only works from above', 'The flare needs 2,000 ft', 'ATC requires it'], 'Without thrust the energy only goes one way.'],
  ['energy', 'What does lowering the gear early do in the glide?', ['It steepens the path and cannot be undone', 'It improves the glide ratio', 'It has no effect below 5,000 ft', 'It starts the RAT'], 'Gear drag is a strong tool, but after a gravity extension it stays.'],
  ['energy', 'In a turn at the same speed, a gliding aircraft', ['sinks faster than in straight flight', 'sinks more slowly', 'keeps its height', 'needs less lift'], 'More lift is needed in the turn. That causes more induced drag, which is paid with height.'],
  ['energy', 'The final approach without thrust and without flaps is', ['steeper and faster than a normal approach', 'flatter and slower', 'always flown at 3°', 'flown at the stall speed'], 'Expect about 1.6 NM per 1,000 ft with slats and gear, which is almost 6°. The flare starts earlier.'],
  ['relight', 'For a windmill relight, how are the engines tried?', ['All together', 'Only the left one', 'One after the other, ten minutes apart', 'Only on the ground'], 'No bleed air is shared, so all engines can be tried at once.'],
  ['relight', 'What does a starter-assisted relight in flight need?', ['Bleed air from the APU, and one engine at a time', 'Maximum speed', 'Thrust levers at TOGA', 'An altitude above FL350'], 'The APU can turn one engine at a time. The aircraft has to be low enough for the APU to give bleed air.'],
  ['relight', 'Where do the thrust levers belong during a relight attempt?', ['At idle', 'At TOGA', 'At climb', 'In reverse'], 'With the levers forward the start can overheat or hang. Idle is part of the first steps.'],
  ['relight', 'The master switches go off for about 30 seconds before the next try. Why?', ['The engine is ventilated and unburnt fuel is blown out', 'The batteries need to charge', 'The RAT has to fold back', 'The crew needs a rest'], 'Ventilation removes fuel and fuel vapour from the combustor before the next start.'],
  ['relight', 'After fuel exhaustion on all tanks,', ['neither the engines nor the APU can be started', 'the APU still works because it has its own tank', 'a windmill relight is still possible', 'the starter can run the engine'], 'The APU burns the same fuel. Everything depends on the RAT and the batteries.'],
  ['sea', 'Which way do you ditch in a long swell with little wind?', ['Parallel to the crests', 'Across the crests, into the face of a swell', 'Downwind and across the swell', 'It makes no difference'], 'Along the crests the sea is almost level. Across them the nose hits the next face.'],
  ['sea', 'Configuration for ditching an airliner:', ['gear up, slats and flaps as available, wings level', 'gear down for more drag', 'clean at high speed', 'gear down and full bank'], 'Extended wheels dig in and pull the nose down.'],
  ['sea', 'What does the DITCHING push button do on an Airbus?', ['It closes the openings below the water line', 'It releases the slides', 'It starts the APU', 'It calls the coast guard'], 'Outflow valve, ram air inlet and other valves close, so that the aircraft floats longer.'],
  ['sea', 'Target attitude and sink rate at the moment of touching the water:', ['about 11° nose up with a very low sink rate', '0° with 1,000 ft/min', '5° nose down', '25° nose up at the stall'], 'The certified picture of the A320 is 11° pitch and about 3.5 ft/s of sink.'],
  ['sea', 'All engines fail just after take-off at low height. What comes first?', ['Fly the aircraft: lower the nose to keep the speed', 'Read the whole checklist', 'Turn back steeply at once', 'Call the company'], 'Speed is life. Then choose the best place that is surely within reach.'],
  ['sea', 'Which transponder code and call belong to an all-engine failure?', ['7700 and MAYDAY', '7600 and PAN PAN', '7500 and MAYDAY', '7000 and no call'], 'It is distress: 7700 and MAYDAY three times. 7600 means radio failure, 7500 unlawful interference.'],
];
const QTYPES = ['sys', 'glide', 'energy', 'relight', 'sea', 'num'];
function shuffleQ(R, type, q, a, why) { const o = a.map((t, i) => [R(), t, i]).sort((x, y) => x[0] - y[0]); return { type, q, a: o.map(x => x[1]), c: o.findIndex(x => x[2] === 0), why }; }
function numQ(R) {
  const pk = L => L[Math.floor(R() * L.length)], K = Math.floor(R() * 5), n1 = v => (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, '');
  if (K === 0) { const h = pk([4, 6, 8, 10, 12, 14, 16]), d = h * 2.5; return shuffleQ(R, 'num', `You glide at green dot with 2.5 NM per 1,000 ft. You have ${h},000 ft to lose. How far does that take you in still air?`, [n1(d) + ' NM', n1(d * 0.6) + ' NM', n1(d * 1.6) + ' NM', n1(d + 7) + ' NM'], `${h} × 2.5 = ${n1(d)} NM.`); }
  if (K === 1) { const h = pk([10, 12, 15, 18]); return shuffleQ(R, 'num', `From FL${h + 20}0 to FL200 at 280 kt the A321neo needs 2 NM per 1,000 ft. How far does it get?`, [h * 2 + ' NM', h + ' NM', h * 3 + ' NM', h * 2 + 7 + ' NM'], `${h},000 ft to lose: ${h} × 2 = ${h * 2} NM.`); }
  if (K === 2) { const d = pk([8, 12, 16]), h = Math.round(d / 1.6 * 1000); return shuffleQ(R, 'num', `Final approach with slats and gear: 1.6 NM per 1,000 ft. Which height above the runway do you need at ${d} NM?`, [fmtQ(h) + ' ft', fmtQ(h / 2) + ' ft', fmtQ(h * 1.6) + ' ft', fmtQ(h + 1700) + ' ft'], `${d} ÷ 1.6 = ${n1(d / 1.6)}, so ${fmtQ(h)} ft.`); }
  if (K === 3) { const r = pk([12, 15, 18]), h = pk([2000, 3000, 4000, 5000]), d = Math.round(h * r / 6076 * 10) / 10; return shuffleQ(R, 'num', `Glide ratio ${r}:1, height ${fmtQ(h)} ft. How far is that in still air?`, [n1(d) + ' NM', n1(d * 0.5) + ' NM', n1(d * 1.8) + ' NM', n1(d + 6.1) + ' NM'], `${fmtQ(h)} × ${r} = ${fmtQ(h * r)} ft. Divided by 6,076 ft per NM: ${n1(d)} NM.`); }
  const g = pk([200, 220, 240]), v = pk([1500, 1800, 2000]), m = Math.round(g / 60 / (v / 1000) * 10) / 10; return shuffleQ(R, 'num', `Ground speed ${g} kt, sink rate ${fmtQ(v)} ft/min. How many NM do you fly per 1,000 ft?`, [n1(m) + ' NM', n1(m * 2) + ' NM', n1(m * 0.5) + ' NM', n1(m + 2.3) + ' NM'], `${g} ÷ 60 = ${n1(g / 60)} NM per minute, and 1,000 ft take ${n1(1000 / v * 60)} s. That gives ${n1(m)} NM.`);
}
const fmtQ = v => (Math.round(v / 10) * 10).toLocaleString('en-US');
function makeQuestion(R, type, last) { for (let i = 0; i < 30; i++) { const ty = type || QTYPES[Math.floor(R() * QTYPES.length)]; let q; if (ty === 'num') q = numQ(R); else { const L = QBANK.filter(x => x[0] === ty), b = L[Math.floor(R() * L.length)]; q = shuffleQ(R, ty, b[1], b[2], b[3]); } if (q.q !== last || i === 29) return q; } }

if (typeof module !== 'undefined' && module.exports) module.exports = { NMK, FTM, FTK, KT, TER, FAR, R33, R15, RWY_KM, TRK33, groundFt, floorFt, onRwy, along, aside, tas, casOf, isa, vgd, vapp, vmin, ldOf, fly, at, plan, reach, reachTab, needFt, ring, windAt, stretch, turnLoss, nmPer1000, userStart, userStep, userScore, userRow, lineBank, USTART, BASE, w180, rng, makePath, dubins, mkPath, PRE, RL, SWELL, QBANK, makeQuestion, apprFt };
