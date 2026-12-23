// Der Schnitt quer durch den Strahl als Zeichnung: Isotachen, Isothermen, Tropopause mit Falte, CAT. Dieselbe Zeichnung steht als Wand im Bild,
// klein in der Bildecke und im Menü. Kaltluft links, Warmluft rechts: So sieht man ihn mit dem Wind im Rücken.
const SEW = 600, ZL0 = 3, ZL1 = 17.4;                                                                    // gezeigte Breite (± km) und Höhe (km)
const RAMP = { kt: [[0, 232, 240, 248], [40, 178, 224, 236], [60, 84, 206, 220], [90, 255, 212, 94], [120, 255, 122, 66], [160, 226, 36, 104], [200, 140, 18, 104]], T: [[-70, 44, 62, 150], [-55, 74, 128, 214], [-40, 150, 204, 236], [-20, 250, 236, 190], [0, 246, 160, 92], [25, 214, 70, 50]] };
function rampC(R, v) { let i = 0; while (i < R.length - 2 && v > R[i + 1][0]) i++; const a = R[i], b = R[i + 1], u = clamp((v - a[0]) / (b[0] - a[0]), 0, 1); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u)]; }
// Tropopause als Linie (s km, z km), beim Polar- und Arktikstrahl mit Falte: Luft aus der Stratosphäre greift unter dem Kern zur Warmluft hin
function tropLine(o) {
  const c = o.zc, w = o.zw, k = o.zk, P = o.sl > 40 ? [[-SEW - 200, w], [-300, w - 0.1], [-120, w - 0.45], [-10, w - 1.2], [62, c + 0.15], [58, c - 1.1], [0, c - 2.2], [-75, c - 3.5], [-104, c - 4.15], [-62, c - 4.05], [30, c - 3], [120, k - 0.9], [230, k - 0.15], [400, k], [SEW + 200, k]]
    : o.dir < 0 ? [[-SEW - 200, w], [-200, w - 0.05], [200, k + 0.05], [SEW + 200, k]] : [[-SEW - 200, w], [-320, w - 0.15], [-140, w - 0.7], [-30, w - 1.7], [40, c + 1.3], [75, c + 0.1], [130, k - 0.3], [250, k - 0.05], [420, k], [SEW + 200, k]];
  return new T.CatmullRomCurve3(P.map(p => V(p[0] / 100, p[1], 0)), false, 'centripetal').getPoints(120).map(p => [p.x * 100, p.y]);
}
// Höhenlinien eines Feldes als einzelne Striche (Marching Squares)
function isoSeg(F, A, lv, sc) {
  const L = [], { NS, NZ, DS, DZ, SX } = JS, g = (i, k) => A[k * NS + i] * sc.m + sc.a - lv;
  for (let k = Math.floor(ZL0 / DZ); k < Math.min(NZ - 1, ZL1 / DZ); k++) for (let i = Math.floor((SX - SEW) / DS); i < (SX + SEW) / DS; i++) {
    const a = g(i, k), b = g(i + 1, k), c = g(i + 1, k + 1), d = g(i, k + 1), P = []; const x = i * DS - SX, z = k * DZ;
    if (a > 0 !== b > 0) P.push([x + DS * a / (a - b), z]); if (b > 0 !== c > 0) P.push([x + DS, z + DZ * b / (b - c)]); if (d > 0 !== c > 0) P.push([x + DS * d / (d - c), z + DZ]); if (a > 0 !== d > 0) P.push([x, z + DZ * a / (a - d)]); for (let q = 0; q + 1 < P.length; q += 2) L.push([P[q], P[q + 1]]);
  } return L;
}
const ISO = {}, isoOf = (F, key, lv) => { const k = F.type + F.o.core + Math.round(F.core) + key + lv; return ISO[k] || (ISO[k] = isoSeg(F, F[key], lv, key === 'U' ? { m: JS.KTS, a: 0 } : { m: 1, a: -273.15 })); };
let secC = null;
function drawSec(cvs, F, o) {
  const W = cvs.width, H = cvs.height, g = cvs.getContext('2d'), fs = o.fs || 18, L = o.axes ? fs * 2.9 : 0, B = o.axes ? fs * 1.7 : 0, iw = 200, ih = 110, kind = o.kind || 'kt', k = o.bend || 1;
  const X = s => L + (SEW - s) / (2 * SEW) * (W - L), Y = z => (ZL1 - z) / (ZL1 - ZL0) * (H - B); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  if (!secC) { secC = document.createElement('canvas'); secC.width = iw; secC.height = ih; } const sg2 = secC.getContext('2d'), im = sg2.createImageData(iw, ih);
  for (let j = 0; j < ih; j++) for (let i = 0; i < iw; i++) { const s = SEW - (i + 0.5) / iw * 2 * SEW, z = ZL1 - (j + 0.5) / ih * (ZL1 - ZL0), q = (j * iw + i) * 4; let c;
    if (kind === 'T') c = rampC(RAMP.T, JS.bil(F, F.T, s, z) - 273.15); else if (kind === 'cat') { const e = JS.edrC(JS.bil(F, F.C, s, z) * k); c = [238, 243, 248]; const u = smooth(e, 0.09, 0.2), v = smooth(e, 0.2, 0.45); c = [lerp(lerp(238, 255, u), 200, v), lerp(lerp(243, 196, u), 24, v), lerp(lerp(248, 84, u), 60, v)]; } else c = rampC(RAMP.kt, JS.bil(F, F.U, s, z) * JS.KTS);
    im.data[q] = c[0]; im.data[q + 1] = c[1]; im.data[q + 2] = c[2]; im.data[q + 3] = !o.glass ? 255 : kind === 'kt' ? 34 + 200 * smooth(JS.bil(F, F.U, s, z) * JS.KTS, 8, 66) : kind === 'cat' ? 40 + 205 * smooth(JS.edrC(JS.bil(F, F.C, s, z) * k), 0.05, 0.2) : 225; }
  sg2.putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(secC, L, 0, W - L, H - B);
  const lines = (S2, c, w, d) => { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(d || []); g.beginPath(); for (const [a, b] of S2) { g.moveTo(X(a[0]), Y(a[1])); g.lineTo(X(b[0]), Y(b[1])); } g.stroke(); g.setLineDash([]); };
  const hell = o.glass && kind !== 'T', lab = (t, x, y, c) => { g.font = `700 ${fs}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = fs * 0.28; g.strokeStyle = hell ? 'rgba(8,24,58,.72)' : 'rgba(255,255,255,.88)'; g.strokeText(t, x, y); g.fillStyle = hell ? '#fff' : c; g.fillText(t, x, y); };
  g.save(); g.beginPath(); g.rect(L, 0, W - L, H - B); g.clip(); const lw = Math.max(1.2, fs * 0.09);
  if (o.cat && kind !== 'cat') { const p = document.createElement('canvas'); p.width = p.height = 14; const q = p.getContext('2d'); for (const [f, w] of o.glass ? [['rgba(255,255,255,.75)', 5], ['#c0003c', 2.8]] : [['#b3123c', 2.6]]) { q.strokeStyle = f; q.lineWidth = w; q.beginPath(); q.moveTo(-3, 17); q.lineTo(17, -3); q.moveTo(-3, 3); q.lineTo(3, -3); q.moveTo(11, 17); q.lineTo(17, 11); q.stroke(); } g.fillStyle = g.createPattern(p, 'repeat'); const m = 110, n = 64, bw = (W - L) / m, bh = (H - B) / n; g.beginPath(); for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) if (JS.edrC(JS.bil(F, F.C, SEW - (i + 0.5) / m * 2 * SEW, ZL1 - (j + 0.5) / n * (ZL1 - ZL0)) * k) >= 0.2) g.rect(L + i * bw, j * bh, bw + 0.6, bh + 0.6); g.fill(); }
  const KL = [40, 60, 80, 100, 120, 140, 160, 180]; if (kind !== 'T') for (const v of KL) if (v < F.core) lines(isoOf(F, 'U', v), hell ? (v === 60 ? '#fff' : 'rgba(255,255,255,.72)') : v === 60 ? '#0e1b2c' : 'rgba(14,27,44,.72)', v === 60 ? lw * 1.9 : lw);
  const TL = [-70, -60, -50, -40, -30, -20, -10]; if (kind === 'T' || o.isoT) for (const v of TL) lines(isoOf(F, 'T', v), '#a11d31', lw * 1.2, [fs * 0.5, fs * 0.3]);
  g.strokeStyle = hell ? '#c9a6ff' : '#6d28d9'; g.lineWidth = lw * 2.4; g.lineJoin = 'round'; g.beginPath(); tropLine(F.o).forEach(([s, z], i) => i ? g.lineTo(X(s), Y(z)) : g.moveTo(X(s), Y(z))); g.stroke();
  if (o.route) { g.strokeStyle = '#fff'; g.lineWidth = lw * 4; const rt = () => { g.beginPath(); o.route.forEach(([s, z], i) => i ? g.lineTo(X(s), Y(z)) : g.moveTo(X(s), Y(z))); g.stroke(); }; rt(); g.strokeStyle = '#0b3f94'; g.lineWidth = lw * 2; rt(); }
  if (o.nums !== false) {
    if (kind !== 'T') for (const v of KL) if (v < F.core - 4) { let z = F.cz; while (z < ZL1 && JS.bil(F, F.U, 0, z) * JS.KTS > v) z += 0.05; const y = Y(z); if (y > fs * 0.7 && (v % 40 === 0 || v === 60) && (F.core - v > 14)) lab(v, X(0), y, '#0e1b2c'); }
    if (kind === 'T' || o.isoT) for (const v of TL) for (const s of [-500, 500]) { let z = ZL0 + 0.6; while (z < ZL1 && JS.bil(F, F.T, s, z) - 273.15 > v) z += 0.05; if (z > ZL0 + 0.75 && z < ZL1 - 0.6) lab('−' + -v + '°', X(s), Y(z), '#a11d31'); }
    if (o.core !== false) { g.fillStyle = hell ? '#fff' : '#0e1b2c'; g.beginPath(); g.arc(X(F.cs), Y(F.cz), fs * 0.24, 0, TAU); g.fill(); lab(Math.round(F.core) + ' kt', X(F.cs), Y(F.cz) + fs * 0.95, '#0e1b2c'); }
  }
  if (o.ends) { g.globalAlpha = 0.95; lab('Cold', X(SEW) + fs * 1.8, H - B - fs * 0.9, '#1d6fe0'); lab('Warm', X(-SEW) - fs * 2, H - B - fs * 0.9, '#c2410c'); g.globalAlpha = 1; }
  for (const [s, z, c, r] of o.dots || []) { g.fillStyle = c; g.strokeStyle = '#fff'; g.lineWidth = lw * 2; g.beginPath(); g.arc(X(s), Y(z), (r || 0.5) * fs, 0, TAU); g.fill(); g.stroke(); }
  g.restore();
  if (o.axes) { const ink = css('--ar-muted'); g.fillStyle = ink; g.font = `600 ${fs * 0.85}px ${FONT}`; g.textBaseline = 'middle'; g.textAlign = 'right'; for (const f of [100, 200, 300, 400, 500]) { const y = Y(JS.zFL(f)); if (y > fs * 0.5 && y < H - B) g.fillText(f, L - fs * 0.4, y); } g.textAlign = 'center'; for (const s of [400, 200, 0, -200, -400]) g.fillText(s === 0 ? 'core' : Math.abs(s) + (Math.abs(s) === 400 ? ' km' : ''), X(s), H - B * 0.42); }
  return { X, Y };
}
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
