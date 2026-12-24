// Rechnet die Lichttabellen und schreibt js/06-tabellen.js (dauert einige Minuten, nur nach Änderungen nötig):
//  Tropfen: Mie-Streuung für Radien 3 … 515 µm (38 Stufen, Streuung der Grössen 7 %), Sonnenscheibe 0,53° eingerechnet, als lineares RGB
//  Eis:     regellos gedrehte Sechseckprismen, 30 Mio. Strahlen, nach dem Winkel zur Sonne
// Aufruf: node halos/src/werkzeug/tabellen.js
const fs = require('fs'), path = require('path'), H = require('../js/05-rechnen.js'), D = Math.PI / 180;
// CIE 1931 (Näherung Wyman u. a. 2013) → sRGB linear, Weiss = gleiche Energie
const g = (x, m, a, b) => Math.exp(-0.5 * ((x - m) * (x < m ? a : b)) ** 2), xyz = l => [1.056 * g(l, 599.8, 0.0264, 0.0323) + 0.362 * g(l, 442, 0.0624, 0.0374) - 0.065 * g(l, 501.1, 0.049, 0.0382), 0.821 * g(l, 568.8, 0.0213, 0.0247) + 0.286 * g(l, 530.9, 0.0613, 0.0322), 1.217 * g(l, 437, 0.0845, 0.0278) + 0.681 * g(l, 459, 0.0385, 0.0725)];
const LAM = []; for (let l = 405; l <= 690; l += 15) LAM.push(l);
const RGB = LAM.map(l => { const [X, Y, Z] = xyz(l); return [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z]; }), W = [0, 1, 2].map(c => RGB.reduce((a, r) => a + r[c], 0)); RGB.forEach(r => { for (let c = 0; c < 3; c++) r[c] /= W[c]; });
/* ---------- Mie ---------- */
const NA = 768, ang = i => { const u = i / (NA - 1); return u < 0.25 ? u * 60 : u > 0.75 ? 165 + (u - 0.75) * 60 : 15 + (u - 0.25) * 300; };
const TH = [...Array(NA)].map((_, i) => ang(i)), MU = Float64Array.from(TH, t => Math.cos(t * D));
function mie(x, m, out, wt) {      // addiert wt · Phasenfunktion (Mittel über die Kugel = 1)
  const N = Math.ceil(x + 4 * Math.cbrt(x) + 2), mx = m * x, M = Math.ceil(Math.max(N, mx) + 16), Dn = new Float64Array(M + 1); for (let n = M; n > 0; n--) Dn[n - 1] = n / mx - 1 / (Dn[n] + n / mx);
  let p0 = Math.cos(x), p1 = Math.sin(x), c0 = -Math.sin(x), c1 = Math.cos(x), q = 0; const A = new Float64Array(4 * (N + 1));
  for (let n = 1; n <= N; n++) { const p = (2 * n - 1) / x * p1 - p0, c = (2 * n - 1) / x * c1 - c0, ka = Dn[n] / m + n / x, kb = Dn[n] * m + n / x, f = (2 * n + 1) / (n * (n + 1));   // ξ = p − i c
    const co = k => { const t = k * p - p1, a = k * p - p1, b = -(k * c - c1), d = a * a + b * b; return [t * a / d, -t * b / d]; }, a = co(ka), b = co(kb); A[4 * n] = a[0] * f; A[4 * n + 1] = a[1] * f; A[4 * n + 2] = b[0] * f; A[4 * n + 3] = b[1] * f; q += (2 * n + 1) * (a[0] ** 2 + a[1] ** 2 + b[0] ** 2 + b[1] ** 2); p0 = p1; p1 = p; c0 = c1; c1 = c; }
  const k = wt * 2 / q * 1;                                                                             // P = 4π (|S1|² + |S2|²) / (2 x² π Q) … = (|S1|² + |S2|²) / Σ
  for (let i = 0; i < NA; i++) { const mu = MU[i]; let pi0 = 0, pi1 = 1, a = 0, b = 0, c = 0, d = 0; for (let n = 1; n <= N; n++) { const j = 4 * n, t = n * mu * pi1 - (n + 1) * pi0; a += A[j] * pi1 + A[j + 2] * t; b += A[j + 1] * pi1 + A[j + 3] * t; c += A[j] * t + A[j + 2] * pi1; d += A[j + 1] * t + A[j + 3] * pi1; const nx = ((2 * n + 1) * mu * pi1 - (n + 1) * pi0) / n; pi0 = pi1; pi1 = nx; } out[i] += k * (a * a + b * b + c * c + d * d) / 2; }
}
// Sonnenscheibe: Mittel über den Winkel (Halbachse 0,265°)
function disc(v, th = TH) { const o = new Float64Array(v.length), at = t => { t = Math.abs(t); if (t > 180) t = 360 - t; let a = 0, b = th.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (th[m] > t) b = m; else a = m; } return v[a] + (v[b] - v[a]) * (t - th[a]) / (th[b] - th[a]); }; const Q = []; for (const [r, w] of [[0.05, 1], [0.13, 1], [0.185, 1], [0.225, 1], [0.255, 1]]) for (let k = 0; k < 8; k++) Q.push([r * Math.cos(k * 45 * D + r * 9), r * Math.sin(k * 45 * D + r * 9), w / 40]);
  for (let i = 0; i < v.length; i++) for (const [x, y, w] of Q) { const s = th[i] > 90 ? 180 - th[i] : th[i], t = Math.hypot(s + x, y); o[i] += w * at(th[i] > 90 ? 180 - t : t); } return o; }
const NR = 38, Q = 1.15, u16 = new Uint16Array(NR * NA * 3), LO = -12, HI = 20, enc = v => Math.round(H.cl((Math.log2(Math.max(v, 1e-9)) - LO) / (HI - LO), 0, 1) * 65535);
const row = +process.argv[3];
if (process.argv[2] === 'zeile') {
  const r0 = 3 * Q ** row, lin = [0, 1, 2].map(() => new Float64Array(NA)), S = row < 20 ? 9 : 13;
  LAM.forEach((l, j) => { const v = new Float64Array(NA); let w = 0; for (let s = 0; s < S; s++) { const z = (s + 0.5) / S * 4 - 2 + ((j * 0.618) % 1 - 0.5) * 4 / S, e = Math.exp(-z * z / 2); w += e; mie(2 * Math.PI * r0 * (1 + 0.07 * z) * 1000 / l, H.nWater(l), v, e); } for (let c = 0; c < 3; c++) for (let i = 0; i < NA; i++) lin[c][i] += RGB[j][c] * v[i] / w; });
  process.stdout.write(JSON.stringify(lin.map(v => Array.from(disc(v), x => +x.toPrecision(6))))); return;
}
if (process.argv[2] === 'eis') { eis(row); return; }
function eis(seed) {
  const n = 720, C = [0, 1, 2].map(() => new Float64Array(n)), r = H.lcg(seed), LL = [430, 470, 510, 550, 590, 630, 670], w = LL.map(l => { let i = 0; LAM.forEach((a, k) => { if (Math.abs(a - l) < Math.abs(LAM[i] - l)) i = k; }); return RGB[i]; }), s = [0, 1, 2].map(c => w.reduce((a, q) => a + q[c], 0)); let N = 0; const shots = 7500000;
  for (let k = 0; k < shots; k++) { const o = H.shoot('random', 0, 0.9, [0, 1, 0], r); if (!o) continue; N++; if (o.o.seq.length > 1 && Math.abs(H.dot(o.o.d, o.d) - 1) < 1e-7) continue; const j = r(); for (let q = 0; q < LL.length; q++) { const e = H.replay(o.o.seq, o.d, H.nIce(LL[q])); if (!e) continue; const a = Math.acos(H.cl(H.dot(e, o.d), -1, 1)) / D, b = Math.min(n - 1, Math.floor(a * 4)); for (let c = 0; c < 3; c++) C[c][b] += w[q][c] / s[c]; } }
  process.stdout.write(JSON.stringify({ N, C: C.map(v => Array.from(v)) }));
}
/* ---------- Verteilen auf die Kerne ---------- */
const { spawn } = require('child_process'), run = a => new Promise((ok, no) => { const p = spawn(process.execPath, [__filename, ...a.map(String)]); let s = ''; p.stdout.on('data', d => { s += d; }); p.stderr.pipe(process.stderr); p.on('close', c => c ? no(new Error('Ende ' + c)) : ok(JSON.parse(s))); });
(async () => {
  const T = [...Array(NR)].map((_, k) => ['zeile', NR - 1 - k]).concat([11, 12, 13, 14].map(s => ['eis', s])), out = [], ice = []; let i = 0;
  await Promise.all([...Array(require('os').cpus().length)].map(async () => { while (i < T.length) { const t = T[i++], v = await run(t); if (t[0] === 'eis') ice.push(v); else out[t[1]] = v; console.log(t.join(' ')); } }));
  out.forEach((L, k) => { for (let c = 0; c < 3; c++) for (let a = 0; a < NA; a++) u16[(k * NA + a) * 3 + c] = enc(L[c][a]); });
  const n = 720, N = ice.reduce((a, v) => a + v.N, 0), E = new Uint16Array(n * 3), th = [...Array(n)].map((_, k) => (k + 0.5) / 4); for (let c = 0; c < 3; c++) { let v = new Float64Array(n); for (const q of ice) q.C[c].forEach((x, k) => { v[k] += x; }); v = v.map((x, k) => x / N / ((Math.cos(k / 4 * D) - Math.cos((k + 1) / 4 * D)) / 2)); v = disc(v, th); for (let k = 0; k < n; k++) E[k * 3 + c] = enc(v[k]); }
  const b = a => Buffer.from(a.buffer).toString('base64');
  fs.writeFileSync(path.join(__dirname, '..', 'js', '06-tabellen.js'), `// Erzeugt von werkzeug/tabellen.js, nicht von Hand ändern. 16 Bit je Wert: log2 der Phasenfunktion von ${LO} bis ${HI}, RGB linear.\nconst TABS = { na: ${NA}, nr: ${NR}, r0: 3, q: ${Q}, lo: ${LO}, hi: ${HI}, drop: '${b(u16)}', ice: '${b(E)}' };\n`);
})();
