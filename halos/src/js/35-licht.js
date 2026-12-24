// Licht der Ringe und Bögen als Texturen: Tropfen (Mie-Tabelle, je Radius eine Zeile), Eis regellos (Tabelle), Eis ausgerichtet (Karte des Himmels,
// im Browser gerechnet: Strahl um Strahl durch schwebende Kristalle, darum baut sich das Bild auf).
const hf = T.DataUtils.toHalfFloat, dat16 = b => { const s = atob(b), a = new Uint16Array(s.length / 2); for (let i = 0; i < a.length; i++) a[i] = s.charCodeAt(2 * i) | s.charCodeAt(2 * i + 1) << 8; return a; };
const DEC = (() => { const o = new Float32Array(65536); for (let i = 0; i < 65536; i++) o[i] = Math.pow(2, TABS.lo + i / 65535 * (TABS.hi - TABS.lo)); return o; })(), TD = dat16(TABS.drop), TI = dat16(TABS.ice);
const tex1 = (n, h) => { const t = new T.DataTexture(new Uint16Array(n * h * 4), n, h, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; return t; };
const MW = 720, MH = 720, texM = tex1(TABS.na, 1), texR = tex1(720, 1), texP = tex1(MW, MH);
for (let i = 0; i < 720; i++) { for (let c = 0; c < 3; c++) texR.image.data[i * 4 + c] = hf(DEC[TI[i * 3 + c]]); texR.image.data[i * 4 + 3] = hf(1); } texR.needsUpdate = true;
const OPT = { tM: { value: texM }, tR: { value: texR }, tP: { value: texP }, uW: { value: new T.Vector4() }, uOp: { value: new T.Vector4(0, 0.4, 0, 0) }, uEye: { value: V(0, 0, 0) }, uDim: { value: 1 } };

/* ---------- Tropfen: Zeile für den Radius r. Ringe wachsen mit 1/r, darum wird der Winkel vor dem Mischen zweier Zeilen umgerechnet ---------- */
const thOf = i => { const u = i / (TABS.na - 1); return u < 0.25 ? u * 60 : u > 0.75 ? 165 + (u - 0.75) * 60 : 15 + (u - 0.25) * 300; }, iOf = t => (t < 15 ? t / 60 : t > 165 ? 0.75 + (t - 165) / 60 : 0.25 + (t - 15) / 300) * (TABS.na - 1);
const dropRow = new Float32Array(TABS.na * 3); let dropR = 0;
function setDrop(r) {
  if (r === dropR) return; dropR = r; const k = clamp(Math.log(r / TABS.r0) / Math.log(TABS.q), 0, TABS.nr - 1.001), k0 = Math.floor(k), f = k - k0, n = TABS.na, D = texM.image.data;
  const at = (row, t, c) => { const x = clamp(iOf(t), 0, n - 1.001), i = Math.floor(x), u = x - i, o = (row * n + i) * 3 + c; return DEC[TD[o]] * (1 - u) + DEC[TD[o + 3]] * u; }, warp = (t, q) => t < 30 ? t * lerp(q, 1, smooth(t, 6, 14)) : t > 150 ? 180 - (180 - t) * lerp(q, 1, smooth(180 - t, 6, 14)) : t;
  const qa = r < 40 ? r / (TABS.r0 * Math.pow(TABS.q, k0)) : 1, qb = r < 40 ? r / (TABS.r0 * Math.pow(TABS.q, k0 + 1)) : 1;
  for (let i = 0; i < n; i++) { const t = thOf(i), ta = warp(t, qa), tb = warp(t, qb); for (let c = 0; c < 3; c++) { const v = at(k0, ta, c) * (1 - f) + at(k0 + 1, tb, c) * f; dropRow[i * 3 + c] = v; D[i * 4 + c] = hf(Math.min(v, 6e4)); } D[i * 4 + 3] = hf(1); } texM.needsUpdate = true;
}

/* ---------- Eis ausgerichtet: Karte über Azimut-Abstand zur Sonne (0 … 180°) und Höhe (−90 … 90°) ---------- */
const PLC = [[455, [0.02, 0.10, 0.62]], [500, [-0.10, 0.36, 0.36]], [545, [0.03, 0.42, 0.04]], [590, [0.48, 0.16, 0]], [635, [0.57, 0, 0]]];   // Farben, zusammen Weiss
{ const s = [0, 1, 2].map(c => PLC.reduce((a, q) => a + q[1][c], 0)); PLC.forEach(q => { q[1] = q[1].map((v, c) => v / s[c]); q[2] = HA.nIce(q[0]); }); }
const PL = { key: '', el: 0, wob: 1, col: 0, h: 0.3, N: 0, A: new Float32Array(MW * MH * 3), rnd: null, max: 5e6, last: 0, sparks: [] };
function setCrystals(el, wob, col, h) { const k = [el.toFixed(1), wob, col, h].join(); if (k === PL.key) return; PL.key = k; PL.el = el; PL.wob = wob; PL.col = col; PL.h = h || 0.3; PL.A.fill(0); PL.N = 0; PL.last = 0; PL.rnd = HA.lcg(7); }
function crystals(n) {      // n Strahlen; der Einfall streut über die Sonnenscheibe
  const r = PL.rnd, A = PL.A, e0 = PL.el * DEG; for (let k = 0; k < n; k++) {
    const q = Math.sqrt(r()) * 0.265 * DEG, a = r() * TAU, e = e0 + Math.sin(a) * q, az0 = Math.cos(a) * q / Math.cos(e0), s = [Math.cos(e) * Math.cos(az0), Math.sin(e), Math.cos(e) * Math.sin(az0)], col = PL.col && r() < PL.col, o = col ? HA.shoot('column', PL.wob, 1.6, s, r) : HA.shoot('plate', PL.wob, PL.h, s, r); if (!o) continue; PL.N++; const straight = o.o.seq.length > 1 && Math.abs(HA.dot(o.o.d, o.d) - 1) < 1e-7; if (straight) continue;
    for (const [, w, ni] of PLC) { const c = HA.replay(o.o.seq, o.d, ni); if (!c) continue; const d = HA.toW(o.R, c), y = -d[1], az = Math.abs(Math.atan2(-d[2], -d[0])), i = Math.min(MW - 1, Math.floor(az / Math.PI * MW)), j = Math.min(MH - 1, Math.floor((Math.asin(clamp(y, -1, 1)) / Math.PI + 0.5) * MH)), p = (j * MW + i) * 3; A[p] += w[0]; A[p + 1] += w[1]; A[p + 2] += w[2]; }
  }
}
// Zählung → Phasenfunktion. Nahe am Zenit sind die Felder schmal, dort wird in der Breite gemittelt; wo wenige Strahlen liegen, über ein breites Band
function crystalMap() {
  const D = texP.image.data, A = PL.A, pre = new Float64Array(MW + 1), one = hf(1); if (!PL.N) { D.fill(0); texP.needsUpdate = true; return; }
  const cnt = new Float32Array(3), wide = new Float32Array(3); for (let j = 0; j < MH; j++) { const s0 = Math.sin((j / MH - 0.5) * Math.PI), s1 = Math.sin(((j + 1) / MH - 0.5) * Math.PI), fr = (s1 - s0) / MW, cs = Math.max(0.01, Math.cos(((j + 0.5) / MH - 0.5) * Math.PI)), R = Math.min(MW >> 1, Math.round(0.2 / cs)), M = Math.min(MW >> 1, Math.round(1.2 / cs)), B = Math.min(MW >> 1, Math.round(5 / cs)), k = 1 / PL.N / fr;
    const P = [0, 1, 2].map(c => { const q = new Float64Array(MW + 1); for (let i = 0; i < MW; i++) q[i + 1] = q[i] + A[(j * MW + i) * 3 + c]; return q; }), box = (q, i, r) => { const a = Math.max(0, i - r), b = Math.min(MW, i + r + 1); return (q[b] - q[a]) / (b - a); };
    for (let i = 0; i < MW; i++) { const p = (j * MW + i) * 4, n = box(P[1], i, R) * (2 * R + 1), f = clamp((n - 6) / 40, 0, 1), g = clamp((box(P[1], i, M) * (2 * M + 1) - 4) / 24, 0, 1); for (let c = 0; c < 3; c++) { const v = lerp(lerp(box(P[c], i, B), (box(P[c], i, M) + box(P[c], i, M >> 1)) / 2, g), box(P[c], i, R), f) * k; D[p + c] = hf(clamp(v, 0, 6e4)); } D[p + 3] = one; } }
  texP.needsUpdate = true;
}
// je Bild einige Millisekunden rechnen, Karte bei 60 000, 200 000 … Strahlen erneuern
function crystalLife(ms) { if (!PL.key || PL.N >= PL.max || !OPT.uW.value.z) return; const t = performance.now(); do crystals(1500); while (performance.now() - t < ms); if (PL.N > PL.last * 1.6 + 60000 || PL.N >= PL.max) { PL.last = PL.N; crystalMap(); } }
function crystalAll(n) { if (OPT.uW.value.z && PL.N < n) { while (PL.N < n) crystals(20000); PL.last = PL.N; crystalMap(); } }
