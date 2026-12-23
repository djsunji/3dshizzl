// Rechenkern: Anflüge auf eine Piste (Zürich 14, Gelände echt, Anflugwege und Fixe erfunden). Aus Nachfrage, Verkehrsmischung, Staffelung und Wind
// entsteht eine Reihenfolge mit Landezeiten (wie ein Arrival Manager), daraus für jedes Flugzeug ein Weg, der genau so viel Zeit verliert: langsamer
// fliegen, Umweg (Radarführung oder Point Merge), Warteschleife. Dazu das Spiel, in dem man selbst eindreht. Ohne Browser prüfbar: ../pruefen.js
// Lage in km: x nach Osten, z nach Süden. Anflugsystem in NM: u = Abstand von der Schwelle auf der verlängerten Piste, v = seitlich (+ Nordost).
const FTM = 0.3048, NMK = 1.852, LON0 = 8.5, LAT0 = 46.5, KX = 76.63, KZ = 111.2;
const _cl = (v, a, b) => Math.max(a, Math.min(b, v)), _D = Math.PI / 180, _lp = (a, b, u) => a + (b - a) * u;
const w360 = a => (a % 360 + 360) % 360, w180 = a => ((a + 180) % 360 + 360) % 360 - 180;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const ll = (lat, lon) => ({ x: (lon - LON0) * KX, z: -(lat - LAT0) * KZ });

/* ---------- Gelände (../mindesthoehen/alpen-data.js) ---------- */
const HG = (() => {
  const o = (typeof window !== 'undefined' ? window : globalThis).ALPEN; if (!o) return null; const s = typeof atob === 'function' ? atob(o.b) : Buffer.from(o.b, 'base64').toString('latin1');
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

/* ---------- Piste und Anflugsystem ---------- */
const THR = ll(47.4825, 8.536), RTRK = 137, THR_FT = 1402, OUT = { x: Math.sin((RTRK + 180) * _D), z: -Math.cos((RTRK + 180) * _D) }, NE = { x: Math.sin((RTRK - 90) * _D), z: -Math.cos((RTRK - 90) * _D) };
const xz = (u, v) => ({ x: THR.x + (OUT.x * u + NE.x * v) * NMK, z: THR.z + (OUT.z * u + NE.z * v) * NMK });
const uv = p => { const a = (p.x - THR.x) / NMK, b = (p.z - THR.z) / NMK; return { u: a * OUT.x + b * OUT.z, v: a * NE.x + b * NE.z }; };
const gsFt = d => THR_FT + 50 + d * 318.4;                      // Höhe auf dem 3°-Gleitweg, d in NM

/* ---------- Flugzeuge ---------- */
// cat: Wirbelschleppen-Kategorie; cr: Geschwindigkeit über Grund vor dem Fix; ias: Anflug, Queranflug, Endteil bis 4 NM, Schwelle
const TYPES = {
  a321: { n: 'A321neo', cat: 'M', cr: 330, ias: [220, 200, 160, 138], fl: 24000 },
  dash: { n: 'Dash 8-400', cat: 'M', cr: 290, ias: [210, 190, 160, 122], fl: 20000 },
  b779: { n: '777-9', cat: 'H', cr: 340, ias: [220, 200, 160, 146], fl: 26000 },
  a380: { n: 'A380', cat: 'J', cr: 340, ias: [220, 200, 160, 140], fl: 26000 },
  da42: { n: 'DA42', cat: 'L', cr: 165, ias: [140, 130, 120, 88], fl: 13000 },
};
const CATN = { J: 'Super', H: 'Heavy', M: 'Medium', L: 'Light' };
const MIX = { m: [['a321', 0.8], ['dash', 0.2]], mix: [['a321', 0.5], ['dash', 0.13], ['b779', 0.3], ['a380', 0.07]], hv: [['a321', 0.5], ['b779', 0.5]], all: [['a321', 0.45], ['dash', 0.12], ['b779', 0.25], ['a380', 0.08], ['da42', 0.1]] };

/* ---------- Staffelung ---------- */
// Wirbelschleppen-Abstand in NM nach (EU) 2017/373 ATS.TR.220 und ICAO Doc 4444 (Super vor Heavy: EU 6 NM); 0 = nur Radarstaffelung
const WAKE = { J: { J: 0, H: 6, M: 7, L: 8 }, H: { J: 0, H: 4, M: 5, L: 6 }, M: { J: 0, H: 0, M: 0, L: 5 }, L: { J: 0, H: 0, M: 0, L: 0 } };
const reqNm = (a, b, sep) => Math.max(sep, WAKE[TYPES[a].cat][TYPES[b].cat]);
const ROT = 55;                                                  // s, Pistenbelegung (Lehrwert)
const tasF = ft => 1 + ft * 1.55e-5;
// IAS in Abhängigkeit vom Weg bis zur Schwelle (d) und dem Punkt, an dem der Endanflug beginnt (j); cap: Anweisung des Lotsen
function iasAt(ty, d, j, cap) {
  const q = TYPES[ty].ias, sm = (x, a, b, p, r) => _lp(p, r, _cl((x - a) / (b - a), 0, 1)); let v;
  if (d < 4) v = sm(d, 3.1, 4, q[3], q[2]); else if (d < 10) v = q[2]; else if (d < j + 1) v = sm(d, 10, 12, q[2], (q[1] + q[2]) / 2); else v = Math.max(sm(d, j + 1, j + 3, (q[1] + q[2]) / 2, q[1]), d > j + 7 ? sm(d, j + 7, j + 9, q[1], q[0]) : 0);
  if (d > 4 && cap) v = Math.min(v, Math.max(cap, q[2])); return v;
}
// Zeit bis zur Schwelle auf dem Endanflug, Tabelle je 0.05 NM
const tauMemo = {};
function tau(ty, wind) {
  const k = ty + wind; if (tauMemo[k]) return tauMemo[k]; const L = [0], h = 0.05; for (let i = 1; i <= 640; i++) { const d = (i - 0.5) * h, v = iasAt(ty, d, 99) * tasF(gsFt(d)) - wind; L.push(L[i - 1] + h / v * 3600); }
  return tauMemo[k] = { t: d => { const x = _cl(d / h, 0, 639.999), i = Math.floor(x); return _lp(L[i], L[i + 1], x - i); }, d: t => { let a = 0, b = 640; if (t >= L[640]) return 32; while (b - a > 1) { const m = (a + b) >> 1; if (L[m] <= t) a = m; else b = m; } return (a + (t - L[a]) / (L[b] - L[a])) * h; } };
}
// kürzester Zeitabstand an der Schwelle, bei dem auf den letzten 9 NM nie weniger als D NM dazwischen liegen
const gapMemo = {};
function gapFor(a, b, D, wind) {
  const k = [a, b, D, wind].join(); if (gapMemo[k]) return gapMemo[k]; const A = tau(a, wind), B = tau(b, wind); let g = 0;
  for (let d = 0; d <= 9; d += 0.25) g = Math.max(g, B.t(d + D) - A.t(d)); return gapMemo[k] = g;
}
// o: { sep, wind, tbs }
function gapS(a, b, o) { const w = WAKE[TYPES[a].cat][TYPES[b].cat]; return Math.max(ROT, gapFor(a, b, o.sep, o.wind), w > 0 ? gapFor(a, b, w, o.tbs ? 0 : o.wind) : 0); }

/* ---------- Ströme, Fixe, Wege ---------- */
const STREAM = {
  E: { n: 'East', fix: 'BELIX', f: ll(47.52, 9.20), s: ll(47.25, 10.10), dw: 7000, v: 6, side: 1, R: 13, arc: 8000 },
  S: { n: 'South', fix: 'SOLVA', f: ll(47.02, 8.45), s: ll(46.15, 8.80), dw: 7000, v: -6, side: -1, R: 11, arc: 7000 },
  W: { n: 'West', fix: 'KORUM', f: ll(47.15, 8.00), s: ll(46.95, 6.98), dw: 8000, v: -8.5, side: -1, R: 15, arc: 9000 },
};
const SK = ['E', 'S', 'W'], HOLD0 = 10000, UB0 = 9, UB1 = 20, MP = 9, PH0 = 52, PHR = 92;
for (const k of SK) { const s = STREAM[k], q = uv(s.f); s.u0 = q.u; s.v0 = q.v; s.L = Math.hypot(s.f.x - s.s.x, s.f.z - s.s.z) / NMK; s.crs = Math.atan2(s.f.x - s.s.x, s.s.z - s.f.z) / _D; }
// Vieleck mit gerundeten Ecken → dichte Punkte in (u, v)
function round(P) {
  const o = [{ u: P[0].u, v: P[0].v }]; const lin = (a, b) => { const L = Math.hypot(b.u - a.u, b.v - a.v), n = Math.max(1, Math.ceil(L / 0.4)); for (let i = 1; i <= n; i++) o.push({ u: _lp(a.u, b.u, i / n), v: _lp(a.v, b.v, i / n), m: i === n ? b.m : undefined }); }; let last = o[0];
  for (let i = 1; i < P.length; i++) {
    const p = P[i], q = P[i + 1]; if (!q || !p.r) { lin(last, p); last = p; continue; }
    const a = Math.atan2(p.v - last.v, p.u - last.u), b = Math.atan2(q.v - p.v, q.u - p.u), tn = Math.atan2(Math.sin(b - a), Math.cos(b - a)); if (Math.abs(tn) < 0.01) { lin(last, p); last = p; continue; }
    const lim = Math.min(Math.hypot(p.u - last.u, p.v - last.v), Math.hypot(q.u - p.u, q.v - p.v)) * 0.95, r = Math.min(p.r, lim / Math.tan(Math.abs(tn) / 2)), t = r * Math.tan(Math.abs(tn) / 2), s = Math.sign(tn), A = { u: p.u - Math.cos(a) * t, v: p.v - Math.sin(a) * t }, c = { u: A.u - Math.sin(a) * r * s, v: A.v + Math.cos(a) * r * s }; lin(last, A);
    const n = Math.max(3, Math.ceil(Math.abs(tn) * r / 0.2)); for (let k = 1; k <= n; k++) { const h = a + tn * k / n; o.push({ u: c.u + Math.sin(h) * r * s, v: c.v - Math.cos(h) * r * s, m: k === n ? p.m : undefined }); } last = o[o.length - 1];
  }
  return o;
}
// Weg vom Fix bis zur Schwelle; e = 0 … 1: Umweg. Liefert Punkte, Weg bis zur Schwelle je Punkt (g) und Beginn des Endteils (j)
const pathMemo = new Map();
function pathOf(st, meth, e) {
  const key = st + meth + e.toFixed(5); if (pathMemo.has(key)) return pathMemo.get(key); const s = STREAM[st], P = [{ u: s.u0, v: s.v0 }]; let jn;
  if (meth === 'pm') {
    const f0 = PH0 * s.side, f1 = (PH0 - 6 - (PHR - 6) * e) * s.side, at = f => ({ u: MP + s.R * Math.cos(f * _D), v: s.R * Math.sin(f * _D) }), n = Math.max(1, Math.round(Math.abs(f1 - f0) / 4)); P.push({ ...at(f0), r: 2 }); for (let i = 1; i < n; i++) P.push(at(f0 + (f1 - f0) * i / n)); P.push({ ...at(f1), r: 1.7, m: 'turn' }, { u: MP, v: 0, r: 2.2, m: 'final' }); jn = MP;
  } else { const ub = UB0 + (UB1 - UB0) * e; P.push({ u: 3, v: s.v, r: 3 }, { u: ub, v: s.v, r: 1.7, m: 'turn' }, { u: ub, v: 0, r: 1.7, m: 'final' }); jn = ub - 1.7; }
  P.push({ u: 0, v: 0 }); const p = round(P), n = p.length, g = new Array(n); g[n - 1] = 0; for (let i = n - 2; i >= 0; i--) g[i] = g[i + 1] + Math.hypot(p[i + 1].u - p[i].u, p[i + 1].v - p[i].v);
  let iT = 0, iF = 0; p.forEach((q, i) => { if (q.m === 'turn') iT = i; if (q.m === 'final') iF = i; Object.assign(q, xz(q.u, q.v)); }); const w = { p, g, L: g[0], j: g[iF], gT: g[iT], jn }; if (pathMemo.size > 4000) pathMemo.clear(); pathMemo.set(key, w); return w;
}
// Höhe auf dem Weg: vom Halteniveau auf die Höhe des Gegenanflugs, dann auf den Gleitweg von unten
function ftOn(w, d, top, deck) { const lv = Math.max(3500, Math.min(deck, Math.floor((gsFt(w.j) - 200) / 500) * 500)), a = Math.max(deck, top - 330 * Math.max(0, w.L - d - 1)), b = lv + 330 * Math.max(0, d - w.j - 1.5); return d < w.j ? Math.min(lv, gsFt(d)) : Math.min(a, b, top); }
const crossW = (a, b) => { const du = b.u - a.u, L = Math.hypot(du, b.v - a.v) || 1; return -du / L; };   // Anteil des Weges gegen die Landerichtung: +1 = auf die Piste zu
// Zeit entlang eines Weges ab Punkt mit Restweg g0
function runPath(w, ty, wind, top, deck, cap, i0) {
  const n = w.p.length, T = new Float64Array(n), F = new Float64Array(n), K = new Float64Array(n); for (let i = i0 || 0; i < n; i++) { const d = w.g[i], ft = F[i] = ftOn(w, d, top, deck), b = w.p[Math.min(n - 1, i + 1)], a = w.p[Math.min(n - 2, i)]; K[i] = iasAt(ty, d, w.j, cap) * tasF(ft) - wind * (d < 0.01 ? 1 : crossW(a, b)); if (i > (i0 || 0)) T[i] = T[i - 1] + (w.g[i - 1] - d) / ((K[i] + K[i - 1]) / 2) * 3600; }
  return { T, F, K, dur: T[n - 1] };
}
const deckOf = (st, meth) => meth === 'pm' ? STREAM[st].arc : STREAM[st].dw;
const durOf = (st, ty, meth, e, wind) => runPath(pathOf(st, meth, e), ty, wind, HOLD0, deckOf(st, meth)).dur;
const enr = (st, ty) => STREAM[st].L / TYPES[ty].cr * 3600;
const freeTime = (st, ty, meth, wind) => enr(st, ty) + durOf(st, ty, meth, 0, wind);

/* ---------- Nachfrage und Reihenfolge ---------- */
const DEF_O = { dem: 34, mix: 'm', sep: 3, wind: 0, tbs: false, order: 'fcfs', meth: 'vec', spd: true, ev: '', prof: 'steady', seed: 5 };
const CLOSE = [1500, 2100], EVT = 1500;
function demand(o) {
  const R = rng(o.seed * 7919 + 13), L = [], END = 3600; let t = 260, n = 0, lastS = '', acc; const mx = MIX[o.mix], cnt = {}; for (const [k] of mx) cnt[k] = 0;
  while (t < END) {
    const f = o.prof === 'rush' ? (t < 2100 ? 1 : 0.35) : 1; n++;
    let ty = mx[0][0], b = -9; for (const [k, w] of mx) { const d = w * n - cnt[k] + (R() - 0.5) * 0.5; if (d > b) { b = d; ty = k; } } cnt[ty]++;
    const pool = SK.filter(s => s !== lastS || R() < 0.12), st = lastS = pool[Math.floor(R() * pool.length)];
    L.push({ id: n, cs: 'RDY' + (100 + ((n * 37) % 90) * 10 + n % 10), ty, st, eta: t }); acc = 3600 / (o.dem * f); t += acc * (0.3 + 1.4 * R());
  }
  if (o.ev === 'emg') { const k = L.findIndex(a => a.eta > EVT + 420); if (k >= 0) L[k].prio = true; }
  return L;
}
function schedule(L, o) {
  const cl = o.ev === 'close' ? CLOSE : null, out = []; let last = null; const free = L.filter(a => !a.prio), pr = L.filter(a => a.prio);
  const slot = a => { let t = Math.max(a.eta, last ? last.sta + gapS(last.ty, a.ty, o) : -1e9); if (cl && t > cl[0] && t < cl[1]) t = cl[1]; return t; };
  while (free.length || pr.length) {
    const a = free[0], p = pr[0]; if (p && (!a || slot(a) + gapS(a.ty, p.ty, o) > p.eta || a.eta > p.eta)) { p.sta = slot(p); out.push(p); last = p; pr.shift(); continue; }
    a.sta = slot(a); out.push(a); last = a; free.shift();
    if (o.ev === 'ga' && !out.ga && a.sta > EVT) { out.ga = a; a.ga = true; pr.push({ id: a.id + 500, cs: a.cs, ty: a.ty, st: 'S', eta: a.sta + 780, prio: true, again: a }); pr.sort((x, y) => x.eta - y.eta); }
  }
  return out;
}
// Reihenfolge verbessern: benachbarte Flugzeuge tauschen, keines mehr als drei Plätze
function optimise(L, o) {
  const N = L.length, cost = A => { let last = null, s = 0; for (const a of A) { const t = Math.max(a.eta, last ? last.t + gapS(last.ty, a.ty, o) : -1e9); s += t; last = { t, ty: a.ty }; } return s; };
  let A = L.slice(), c = cost(A), go = true, it = 0; const p0 = new Map(L.map((a, i) => [a, i])); while (go && it++ < 40) { go = false; for (let i = 0; i < N - 1; i++) for (let k = 1; k <= 3 && i + k < N; k++) { const B = A.slice(), x = B.splice(i + k, 1)[0]; B.splice(i, 0, x); if (B.slice(i, i + k + 1).some((a, q) => Math.abs(p0.get(a) - (i + q)) > 3)) continue; const d = cost(B); if (d < c - 0.5) { A = B; c = d; go = true; } } }
  return A;
}

/* ---------- Verzögerung verteilen und Flug rechnen ---------- */
const VH = 255, RH = VH / 3600 / (2 * Math.PI / 120);             // Warteschleife: 255 kt TAS, Standardkurve 3°/s
const LAP0 = 140;
function split(a, o) {
  const t1 = enr(a.st, a.ty), D = Math.max(0, a.sta - a.eta), dMax = o.spd ? 0.22 * t1 : 0, w0 = durOf(a.st, a.ty, o.meth, 0, o.wind), w1 = durOf(a.st, a.ty, o.meth, 1, o.wind), sMax = w1 - w0;
  let d1 = Math.min(D, dMax), str = D - d1, hold = 0; if (str > sMax) { const keep = Math.min(sMax * 0.35, str); hold = str - keep; if (hold < LAP0) hold = LAP0; str = str - hold; if (str < 0) { d1 += str; str = 0; } }
  let e = 0; if (str > 0.5) { let lo = 0, hi = 1; for (let i = 0; i < 15; i++) { const m = (lo + hi) / 2; if (durOf(a.st, a.ty, o.meth, m, o.wind) - w0 < str) lo = m; else hi = m; } e = (lo + hi) / 2; }
  const w = durOf(a.st, a.ty, o.meth, e, o.wind); d1 = D - hold - (w - w0); return { d1, hold, e, str: w - w0, t1, w };
}
function plan(opt) {
  const o = Object.assign({}, DEF_O, opt); let L = demand(o); if (o.order === 'opt' && !o.ev) L = optimise(L, o); const Q = schedule(L, o); Q.forEach((a, i) => { a.i = i; a.D = a.sta - a.eta; });
  for (const a of Q) { a.lead = Q[a.i - 1] || null; a.req = a.lead ? reqNm(a.lead.ty, a.ty, o.sep) : 0; if (a.again) { continue; } a.sp = split(a, o); a.t0 = a.eta - freeTime(a.st, a.ty, o.meth, o.wind); a.tF = a.t0 + a.sp.t1 + a.sp.d1; a.tX = a.tF + a.sp.hold; a.t1 = a.sta; }
  // Halteniveaus: Rang im Stapel, Sinken nacheinander, wenn unten jemand geht
  const HE = Math.max(...Q.map(a => a.sta));
  for (const k of SK) {
    const H = Q.filter(a => !a.again && a.st === k && a.sp.hold > 0).sort((a, b) => a.tF - b.tF);
    // Neu kommt man über das höchste Flugzeug und folgt dann jedem seiner Schritte 25 s später
    for (let i = 0; i < H.length; i++) {
      const a = H[i]; let c = null, n = -1; for (let j = 0; j < i; j++) { const b = H[j]; if (b.tX <= a.tF - 130) continue; const q = b.lv0 - b.steps.filter(x => x.t + 60 <= a.tF).length; if (q >= n) { n = q; c = b; } }
      a.lv0 = n + 1; a.steps = []; if (!c) continue; let prev = -1e9; for (const t of [...c.steps.filter(x => x.t + 60 > a.tF).map(x => x.t), c.tX].sort((x, y) => x - y)) { prev = Math.max(t + 25, a.tF + 20, prev + 60); a.steps.push({ t: prev }); }
    }
    for (const a of Q) if (!a.again && a.st === k && !a.steps) { a.steps = []; a.lv0 = 0; }
  }
  for (const a of Q) if (!a.again) fly(a, o); const G = Q.find(a => a.ga), A2 = Q.find(a => a.again); if (G && A2) flyGa(G, A2, o);
  const S0 = Q.reduce((s, a) => s + a.D, 0), n = Q.length; return { o, Q, AC: Q.filter(a => !a.again), END: HE + 40, st: { n, avg: S0 / n, max: Math.max(...Q.map(a => a.D)), tot: S0, spd: Q.reduce((s, a) => s + (a.sp ? Math.max(0, a.sp.d1) : 0), 0), str: Q.reduce((s, a) => s + (a.sp ? a.sp.str : 0), 0), hold: Q.reduce((s, a) => s + (a.sp ? a.sp.hold : 0), 0) } };
}
const lvFt = (a, t) => { let ft = HOLD0 + 1000 * a.lv0; for (const s of a.steps) ft -= _cl((t - s.t) / 60, 0, 1) * 1000; return ft; };
function push(A, t, x, z, ft, kt, ph, g) { A.T.push(t); A.X.push(x); A.Z.push(z); A.F.push(ft); A.K.push(kt); A.P.push(ph); A.G.push(g); }
function fly(a, o) {
  const s = STREAM[a.st], ty = TYPES[a.ty], A = a.tr = { T: [], X: [], Z: [], F: [], K: [], P: [], G: [] }, t1 = a.tF - a.t0, L1 = lvFt(a, a.tF), n = 60, w = pathOf(a.st, o.meth, a.sp.e);
  const kt = s.L / t1 * 3600; for (let i = 0; i < n; i++) { const q = i / n, d = s.L * (1 - q); push(A, a.t0 + t1 * q, _lp(s.s.x, s.f.x, q), _lp(s.s.z, s.f.z, q), Math.min(ty.fl, Math.max(L1, L1 + 318 * (d - 2))), kt, 0, w.L + d); }
  if (a.sp.hold > 0) {
    const N = Math.max(1, Math.round(a.sp.hold / 260)), lap = a.sp.hold / N, leg = Math.max(0, (lap - 120) / 2) / 3600 * VH, c = s.crs * _D, f = { x: Math.sin(c), z: -Math.cos(c) }, r = { x: Math.cos(c), z: Math.sin(c) };
    const at = q => { const h = Math.PI * RH, tot = 2 * h + 2 * leg, d = q * tot; let al, ac; if (d < h) { const b = d / RH; al = Math.sin(b) * RH; ac = (1 - Math.cos(b)) * RH; } else if (d < h + leg) { al = -(d - h); ac = 2 * RH; } else if (d < 2 * h + leg) { const b = (d - h - leg) / RH; al = -leg - Math.sin(b) * RH; ac = 2 * RH - (1 - Math.cos(b)) * RH; } else { al = -leg + (d - 2 * h - leg); ac = 0; } return { x: s.f.x + (f.x * al + r.x * ac) * NMK, z: s.f.z + (f.z * al + r.z * ac) * NMK }; };
    const v = (2 * Math.PI * RH + 2 * leg) / lap * 3600; for (let k = 0; k < N; k++) { const m = Math.ceil(lap / 5); for (let i = 0; i < m; i++) { const t = a.tF + (k + i / m) * lap, p = at(i / m); push(A, t, p.x, p.z, lvFt(a, t), v, 1, w.L); } }
  }
  const top = lvFt(a, a.tX), R = runPath(w, a.ty, o.wind, top, deckOf(a.st, o.meth)), k0 = a.sp.w / R.dur; w.p.forEach((p, i) => push(A, a.tX + R.T[i] * k0, p.x, p.z, R.F[i], R.K[i], w.g[i] > w.gT + 0.01 ? 2 : w.g[i] > w.j + 0.01 ? 3 : 4, w.g[i])); a.L = w.L;
}
// Durchstarten: über die Piste steigen, nach Südwesten drehen, zurück in den Gegenanflug und als Vorrang wieder in die Reihe
function flyGa(g, b, o) {
  const A = g.tr, W0 = STREAM.S, mk = ub => { const P = [{ u: 0, v: 0 }, { u: -4, v: 0, r: 1.7 }, { u: -4, v: W0.v, r: 1.7 }, { u: ub, v: W0.v, r: 1.7, m: 'turn' }, { u: ub, v: 0, r: 1.7, m: 'final' }, { u: 0, v: 0 }], p = round(P), n = p.length, G = new Array(n); G[n - 1] = 0; for (let i = n - 2; i >= 0; i--) G[i] = G[i + 1] + Math.hypot(p[i + 1].u - p[i].u, p[i + 1].v - p[i].v); let j = 0, gT = 0; p.forEach((q, i) => { if (q.m === 'final') j = G[i]; if (q.m === 'turn') gT = G[i]; Object.assign(q, xz(q.u, q.v)); }); return { p, g: G, L: G[0], j, gT }; };
  const run = w => { const n = w.p.length, T = [0], F = [THR_FT + 200], K = [TYPES[g.ty].ias[3]]; for (let i = 1; i < n; i++) { const d = w.g[i], up = w.L - d, cl = THR_FT + 200 + up * 750, lv = 5000, ft = d < w.j ? Math.min(lv, gsFt(d)) : Math.min(lv, cl); F.push(ft); K.push(Math.min(iasAt(g.ty, d, w.j), 145 + up * 14) * tasF(ft) - o.wind * crossW(w.p[i - 1], w.p[i])); T.push(T[i - 1] + (w.g[i - 1] - d) / ((K[i] + K[i - 1]) / 2) * 3600); } return { T, F, K, dur: T[n - 1] }; };
  const need = b.sta - g.sta; let lo = 8, hi = 26; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (run(mk(m)).dur < need) lo = m; else hi = m; } const w = mk((lo + hi) / 2), R = run(w), k = need / R.dur, n0 = A.T.length; for (let i = 0; i < n0; i++) A.F[i] = Math.max(A.F[i], A.P[i] === 4 ? THR_FT + 200 : 0);
  w.p.forEach((p, i) => { if (i) push(A, g.sta + R.T[i] * k, p.x, p.z, R.F[i], R.K[i], w.g[i] > w.L - 11 ? 5 : w.g[i] > w.gT + 0.01 ? 2 : w.g[i] > w.j + 0.01 ? 3 : 4, w.g[i]); }); g.t1 = b.sta; g.tG = g.sta; g.re = b;
}
const PHT = ['Inbound', 'Holding', 'Arrival route', 'Base turn', 'Final approach', 'Going around'];
// Lage zur Zeit t; null, wenn nicht im Bild
function posOf(tr, t) {
  const T = tr.T, n = T.length; if (t < T[0] || t > T[n - 1]) return null; let a = 0, b = n - 1; while (b - a > 1) { const m = (a + b) >> 1; if (T[m] <= t) a = m; else b = m; }
  const u = (t - T[a]) / (T[b] - T[a] || 1), hd = i => { const p = Math.max(0, i - 1), q = Math.min(n - 1, i + 1); return Math.atan2(tr.X[q] - tr.X[p], tr.Z[p] - tr.Z[q]) / _D; }, h0 = hd(a), dh = w180(hd(b) - h0), om = dh * _D / Math.max(0.5, T[b] - T[a]), kt = _lp(tr.K[a], tr.K[b], u);
  return { x: _lp(tr.X[a], tr.X[b], u), z: _lp(tr.Z[a], tr.Z[b], u), ft: _lp(tr.F[a], tr.F[b], u), kt, hdg: w360(h0 + dh * u), bank: _cl(Math.atan(om * kt * 0.5144 / 9.81) / _D, -28, 28), vs: (tr.F[b] - tr.F[a]) / Math.max(0.5, T[b] - T[a]) * 60, ph: tr.P[a], g: _lp(tr.G[a], tr.G[b], u) };
}
const landTime = (a, t) => a.re && t > a.sta ? a.re.sta : a.sta, seqItem = (a, t) => a.re && t > a.sta ? a.re : a;
// Alle Flugzeuge im Bild
function fleetAt(P, t) { const L = []; for (const a of P.AC) { const p = posOf(a.tr, t); if (p) { const q = seqItem(a, t); L.push(Object.assign(p, { a, q, id: a.id, ty: a.ty, st: a.st, cs: a.cs, sta: q.sta, late: q.D })); } } return L.sort((x, y) => x.sta - y.sta); }
// Abstände auf dem Endanflug: aufeinanderfolgende Flugzeuge
function gaps(P, F) { const L = F.filter(p => p.ph === 4 && p.g < 24), o = []; for (let i = 1; i < L.length; i++) { if (L[i].q.i !== L[i - 1].q.i + 1) continue; const tb = P.o.tbs && WAKE[TYPES[L[i - 1].ty].cat][TYPES[L[i].ty].cat] > P.o.sep; o.push({ a: L[i - 1], b: L[i], nm: L[i].g - L[i - 1].g, req: L[i].q.req, tb }); } return o; }
const cumAt = (P, t) => { let dem = 0, land = 0; for (const a of P.Q) { if (!a.again && a.eta <= t) dem++; if (!a.ga && a.sta <= t) land++; } return { dem, land }; };
const rateAt = (P, t, w) => { w = w || 1200; const L = P.Q.filter(a => a.sta <= t + w / 2 && a.sta > t - w / 2 && !a.ga); return L.length / w * 3600; };
const stackAt = (P, t) => { const o = { E: 0, S: 0, W: 0 }; for (const a of P.AC) if (a.sp.hold > 0 && t >= a.tF && t < a.tX) o[a.st]++; return o; };
// Theoretische Landerate einer Mischung: Mittel über alle Paare, gewichtet
function capacity(o) { o = Object.assign({}, DEF_O, o); const m = MIX[o.mix]; let s = 0; for (const [a, p] of m) for (const [b, q] of m) s += p * q * gapS(a, b, o); return 3600 / s; }

/* ---------- Spiel: selbst eindrehen ---------- */
const GN = 8;
function newGame(meth, mix, seed) {
  const R = rng(seed * 131 + 7), L = [], mx = { m: ['a321', 'a321', 'dash', 'a321'], mix: ['a321', 'b779', 'a321', 'dash', 'b779', 'a321', 'a380', 'a321'] }[mix], g = { meth, mix, t: 0, L, land: [], loss: 0, done: false, o: { sep: 3, wind: 0, tbs: false } }; let last = ''; const off = Math.floor(R() * mx.length), tl = {}; let T0 = 0;
  for (let i = 0; i < GN; i++) { const c = SK.filter(s => s !== last), st = last = c[Math.floor(R() * c.length)], ty = mx[(i + off) % mx.length]; if (i) T0 += gapS(L[i - 1].ty, ty, g.o) * (meth === 'pm' ? 0.92 + R() * 0.35 : 0.75 + R() * 0.4); const want = T0 - durOf(st, ty, meth, 0.3, 0), t0 = Math.max(want, (tl[st] === undefined ? -1e9 : tl[st] + 90)); tl[st] = t0; L.push({ id: i + 1, cs: 'RDY' + (210 + i * 11), ty, st, t0, cap: 0, e: 1, turned: false, on: false, over: false, min: 99, k: 0 }); }
  const s = Math.min(...L.map(a => a.t0)) + 420; for (const a of L) { a.t0 -= s; mkLeg(a, meth, 1, 0, a.t0); } g.order = []; return g;
}
function mkLeg(a, meth, e, i0, tb) { a.w = pathOf(a.st, meth, e); a.e = e; a.i0 = i0; a.tb = tb; a.R = runPath(a.w, a.ty, 0, HOLD0, deckOf(a.st, meth), a.cap, i0); a.tLand = tb + a.R.dur; }
function gPos(a, t) { const q = t - a.tb, T = a.R.T, n = T.length; if (t < a.t0 || q > a.R.dur) return null; let i = a.i0, b = n - 1; if (q < 0) return null; while (b - i > 1) { const m = (i + b) >> 1; if (T[m] <= q) i = m; else b = m; } const u = _cl((q - T[i]) / (T[b] - T[i] || 1), 0, 1), P = a.w.p, hd = k => { const c = P[Math.max(0, k - 1)], d = P[Math.min(n - 1, k + 1)]; return Math.atan2(d.x - c.x, c.z - d.z) / _D; }, h0 = hd(i), dh = w180(hd(b) - h0), kt = _lp(a.R.K[i], a.R.K[b], u), gg = _lp(a.w.g[i], a.w.g[b], u); return { x: _lp(P[i].x, P[b].x, u), z: _lp(P[i].z, P[b].z, u), u: _lp(P[i].u, P[b].u, u), v: _lp(P[i].v, P[b].v, u), ft: _lp(a.R.F[i], a.R.F[b], u), kt, hdg: w360(h0 + dh * u), bank: _cl(Math.atan(dh * _D / Math.max(0.5, T[b] - T[i]) * kt * 0.5144 / 9.81) / _D, -28, 28), vs: 0, ph: gg > a.w.gT + 0.01 ? 2 : gg > a.w.j + 0.01 ? 3 : 4, g: gg, i }; }
// Umweg e, der zum Eindrehen jetzt gehört; null, wenn noch zu früh oder schon vorbei
function eNow(g, a, p) {
  if (a.turned || !p) return null; const s = STREAM[a.st]; if (g.meth === 'pm') { const f = Math.atan2(p.v, p.u - MP) / _D * s.side, r = Math.hypot(p.u - MP, p.v); if (Math.abs(r - s.R) > 0.35) return null; const e = (PH0 - 6 - (f - 9)) / (PHR - 6); return e >= 0 && e < 1 ? e : null; }
  if (Math.abs(p.v - s.v) > 0.25) return null; const e = (p.u + 1.95 - UB0) / (UB1 - UB0); return e >= 0 && e < 1 ? e : null;
}
const near = (w, p) => { let b = 1e9, k = 0; w.p.forEach((q, i) => { const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < b && w.g[i] > 10) { b = d; k = i; } }); return k; };
function ifTurn(g, a, t) { const p = gPos(a, t), e = eNow(g, a, p); if (e === null) return null; const w = pathOf(a.st, g.meth, e), i = near(w, p), R = runPath(w, a.ty, 0, HOLD0, deckOf(a.st, g.meth), a.cap, i); return { e, i, w, R, land: t + R.dur }; }
// Abstand zum Vordermann und zum Hintermann, wenn a zur Zeit land landet: verglichen wird nur mit schon eingedrehten Flugzeugen
function fit(g, a, land, t) { const L = g.L.filter(b => b !== a && b.turned && !b.over).sort((x, y) => x.tLand - y.tLand); let ld = null, fo = null; for (const b of L) { if (b.tLand <= land) ld = b; else if (!fo) fo = b; } const nm = (x, y, dt) => { const D = tau(y.ty, 0).d(dt); return D; }; if (!ld) { const z = g.land[g.land.length - 1]; if (z && land - z.t < 400) ld = { ty: z.ty, tLand: z.t, cs: z.cs }; } return { lead: ld, nm: ld ? nm(ld, a, land - ld.tLand) : null, req: ld ? reqNm(ld.ty, a.ty, g.o.sep) : 0, dt: ld ? land - ld.tLand - gapS(ld.ty, a.ty, g.o) : 0, fol: fo, fdt: fo ? fo.tLand - land - gapS(a.ty, fo.ty, g.o) : 0 }; }
function gTurn(g, a) { const q = ifTurn(g, a, g.t); if (!q) return false; a.turned = true; mkLeg(a, g.meth, q.e, q.i, g.t); return true; }
const CAPS = [0, 200, 180, 160];
function gCap(g, a) { const p = gPos(a, g.t); a.k = (a.k + 1) % CAPS.length; a.cap = CAPS[a.k]; if (!p) { mkLeg(a, g.meth, a.e, 0, a.t0); return; } let i = 0; while (i < a.w.p.length - 2 && a.w.g[i + 1] >= p.g) i++; mkLeg(a, g.meth, a.e, i, g.t - 0); const T = a.R.T, q = (a.w.g[i] - p.g) / Math.max(1e-6, a.w.g[i] - a.w.g[i + 1]); a.tb = g.t - T[i + 1] * q; a.tLand = a.tb + a.R.dur; }
function gStep(g, dt) {
  if (g.done) return; g.t += dt; const F = []; for (const a of g.L) { if (a.over) continue; const p = gPos(a, g.t); if (!p) { if (g.t > a.t0 + 5) { a.over = true; g.land.push({ cs: a.cs, ty: a.ty, t: a.tLand, a }); } continue; } if (!a.turned && p.ph > 2) a.turned = a.auto = true; if (p.ph === 4) F.push([a, p]); }
  F.sort((x, y) => x[1].g - y[1].g); for (let i = 1; i < F.length; i++) { const a = F[i][0], d = F[i][1].g - F[i - 1][1].g, r = reqNm(F[i - 1][0].ty, a.ty, 3); if (a.min > 90) a.mr = r; if (d - r < a.min - (a.mr || r)) { a.min = d; a.mr = r; } if (d < r - 0.1 && !a.lost) { a.lost = true; g.loss++; g.msg = [a, F[i - 1][0], d, r]; } }
  if (g.L.every(a => a.over)) { g.done = true; }
}
function gScore(g) { const L = g.land.slice().sort((a, b) => a.t - b.t); let extra = 0, k = 0; for (let i = 1; i < L.length; i++) { extra += L[i].t - L[i - 1].t - gapS(L[i - 1].ty, L[i].ty, g.o); k++; } const T = L.length > 1 ? L[L.length - 1].t - L[0].t : 0; return { n: L.length, loss: g.loss, waste: k ? extra / k : 0, rate: T > 0 ? k / T * 3600 : 0 }; }
function gFleet(g) { const o = []; for (const a of g.L) { const p = gPos(a, g.t); if (p) o.push(Object.assign(p, { a, q: a, id: a.id, ty: a.ty, st: a.st, cs: a.cs, sta: a.tLand, late: 0 })); } return o.sort((x, y) => x.sta - y.sta); }
if (typeof module !== 'undefined' && module.exports) module.exports = { HG, hM, THR, xz, uv, gsFt, TYPES, WAKE, MIX, reqNm, gapS, gapFor, tau, STREAM, SK, pathOf, plan, posOf, fleetAt, gaps, cumAt, rateAt, stackAt, capacity, newGame, gStep, gTurn, gCap, gPos, eNow, ifTurn, fit, gScore, gFleet, DEF_O, CLOSE, durOf, iasAt, lvFt, HOLD0, GN };
