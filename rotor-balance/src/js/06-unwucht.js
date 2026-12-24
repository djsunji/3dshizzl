// Rechenkern: Bahn und Unwucht des Rotors, Schwingung in Zoll je Sekunde (ips), Uhrzeit des schweren Punkts, Korrekturen, Tilger.
// Läuft auch mit node (siehe pruefen.js); HD, G, RHO0 und die Hilfen kommen aus rotorkoepfe/src/js/05-rechnen.js.
// Blatt i steht i · 360°/N vor Blatt 1 in Drehrichtung. Ein Zeiger [x, y] im drehenden System zeigt mit x zu Blatt 1.
// st (Stellung eines Rotors): { w: Gewicht an der Spitze in g je Blatt, pl: Steuerstange in Sechsteldrehungen (+ länger), tab: Trimmklappe in Grad (+ hoch), ch: Gewicht am Sehnenarm in g (nur R44),
//   fm: Massefehler in g, fh: Bahnfehler in mm, fc: Bahnfehler, der mit der Fahrt wächst, in mm bei 100 kt, fs: Sehnenfehler in g, tail: Heckrotor ausser Balance (ips), abs: Tilger an }
const IPS = 0.0254, KEYS_B = ['r44', 'h125', 'uh60', 'h145'];
// hz2: Drehzahl des Heckrotors (rpm). ws: Schritt der Gewichte (g). nv: Schwingung N je Umdrehung bei Fahrt (ips, Lehrwerte bei 0, 20, 60, 100, 140 kt, ohne Tilger).
// flat: Bahn je Sechsteldrehung der Steuerstange in mm (R44: Robinson, halbe Drehung = 0,24° = 1/4 Zoll; andere auf den Radius umgerechnet)
const BX = {
  r44: { tail: 2426, ws: 1, nv: [0.16, 0.30, 0.17, 0.30, 0.55], abs: null, vmax: 120, chr: 0.25, crew: 2 },
  h125: { tail: 2086, ws: 2, nv: [0.22, 0.38, 0.22, 0.34, 0.62], abs: 'spring', vmax: 140, crew: 1 },
  uh60: { tail: 1190, ws: 10, nv: [0.26, 0.48, 0.28, 0.42, 0.78], abs: 'pendulum', vmax: 140, crew: 2 },
  h145: { tail: 3117, ws: 4, nv: [0.10, 0.17, 0.10, 0.14, 0.24], abs: null, vmax: 140, crew: 2 },
};
const hzOf = H => H.om / (2 * Math.PI), cpm = H => Math.round(H.om * 30 / Math.PI), flatMm = H => 6.35 / 3 * H.R / 5.03;
const TAB0 = 4, TAB1 = 10;                                                        // Trimmklappe: mm je Grad im Schweben und Zuwachs bei 100 kt (Lehrwert)
const tabMm = (H, v) => (TAB0 + TAB1 * (v / 100) ** 2) * H.R / 5.03;
const neuSt = H => ({ w: Array(H.N).fill(0), pl: Array(H.N).fill(0), tab: Array(H.N).fill(0), ch: 0, fm: Array(H.N).fill(0), fh: Array(H.N).fill(0), fc: Array(H.N).fill(0), fs: 0, tail: 0, abs: true });
/* ---------- Bahn: Höhe jeder Blattspitze gegen das Mittel, mm ---------- */
const rohBahn = (H, st, v) => st.pl.map((p, i) => p * flatMm(H) + st.tab[i] * tabMm(H, v) + st.fh[i] + st.fc[i] * (v / 100) ** 2);
function bahn(H, st, v) { const h = rohBahn(H, st, v), m = h.reduce((a, b) => a + b, 0) / H.N; return h.map(x => x - m); }
const split = h => Math.max(...h) - Math.min(...h);
/* ---------- Zeiger ---------- */
const zeiger = (H, a, n) => a.reduce((s, x, i) => { const t = (n || 1) * i * 2 * Math.PI / H.N; return [s[0] + x * Math.cos(t), s[1] + x * Math.sin(t)]; }, [0, 0]);
const len = z => Math.hypot(z[0], z[1]);
// ips an der Nabe je kg an der Blattspitze: starrer Rumpf, Seitenkraft m r Ω² schiebt und rollt ihn (Bell 206 zum Vergleich: 220 g am Blattbolzen = 1 ips)
const RT = 0.97, kLat = H => RT * H.R * H.om * (1 / H.m + H.h * H.h / H.Ix) / IPS;
const KTL = 0.006, KV = 0.031;                                                    // Bahn: ips seitlich und senkrecht je mm (Lehrwerte, R44 im Schweben: 1/4 Zoll ≈ 0,2 ips)
const kVert = (H, v) => KV * 5.03 / H.R * (1 + 0.6 * (v / 100) ** 2);
function latZ(H, st, v) {
  const m = zeiger(H, st.w.map((x, i) => x + st.fm[i])), k = kLat(H) / 1000, t = zeiger(H, bahn(H, st, v)), c = BX[H.id === 'uh-60' ? 'uh60' : H.id].chr || 0, q = c * H.om * (1 / H.m + H.h * H.h / H.Ix) / IPS / 1000 * (st.ch + st.fs), a = KTL * 5.03 / H.R, s = -60 * Math.PI / 180;
  return [m[0] * k + a * (t[0] * Math.cos(s) - t[1] * Math.sin(s)), m[1] * k + q + a * (t[0] * Math.sin(s) + t[1] * Math.cos(s))];   // ein hohes Blatt hat mehr Widerstand und bleibt etwas zurück
}
const vertZ = (H, st, v) => { const t = zeiger(H, bahn(H, st, v)), k = kVert(H, v); return [t[0] * k, t[1] * k]; };
/* ---------- N je Umdrehung und Tilger ---------- */
function linI(a, x) { const X = [0, 20, 60, 100, 140]; for (let i = 1; i < X.length; i++) if (x <= X[i]) return a[i - 1] + (a[i] - a[i - 1]) * (x - X[i - 1]) / (X[i] - X[i - 1]); return a[4]; }
// Tilger: kleine Masse (10 % der wirksamen Rumpfmasse, 2 % Dämpfung; Lehrwerte). Feder: fest auf 100 % gestimmt. Pendel: folgt der Drehzahl, weil die Fliehkraft es zurückstellt.
function tilger(art, nr) { const mu = 0.1, z = 0.02, wa = art === 'pendulum' ? nr : 1, d = wa * wa - nr * nr, q = 2 * z * wa * nr, D = d * d + q * q, re = 1 + mu * wa * wa * d / D, im = -mu * wa * wa * q / D; return 1 / Math.hypot(re, im); }
const nrev = (H, k, v, abs, nr) => linI(BX[k].nv, v) * (abs && BX[k].abs ? tilger(BX[k].abs, nr === undefined ? 1 : nr) : 1);
/* ---------- Uhrzeit: Stellung von Blatt 1 (von oben, 12 = Nase), wenn der Messfühler am stärksten ausschlägt ---------- */
// Seitlich: die Kraft zeigt gerade nach rechts. Senkrecht: das starke Blatt steht über der Nase, die Nase wird hochgezogen.
const uhrVon = p => (((Math.round(p * 12 / (2 * Math.PI) * 10) / 10) % 12) + 12) % 12;
const uhrLat = (H, z) => { const p = H.dir * Math.PI / 2 - Math.atan2(z[1], z[0]); return Math.atan2(H.dir * Math.sin(p), -Math.cos(p)); };
const uhrVert = (H, z) => { const p = Math.PI - Math.atan2(z[1], z[0]); return Math.atan2(H.dir * Math.sin(p), -Math.cos(p)); };
const uhrTx = a => { let m = Math.round((((a / (2 * Math.PI)) % 1 + 1) % 1) * 24) * 30; if (m >= 720) m = 0; const h = Math.floor(m / 60) || 12; return h + ':' + (m % 60 ? '30' : '00'); };
/* ---------- Was hilft: Gewichte gegen einen seitlichen Zeiger, Steuerstange und Trimmklappe gegen die Bahn ---------- */
function rat(H, st, vF) {
  const k = kLat(H) / 1000, z = latZ(H, st, 0), n = H.N, id = H.id === 'uh-60' ? 'uh60' : H.id, ws = BX[id].ws; let w = [...Array(n)].map((_, i) => { const t = i * 2 * Math.PI / n; return -2 / n * (z[0] * Math.cos(t) + z[1] * Math.sin(t)) / k; });
  if (n === 2) w = [-z[0] / k / 2, z[0] / k / 2]; w = w.map((x, i) => x + st.w[i]); const lo = Math.min(...w); w = w.map(x => Math.round((x - lo) / ws) * ws);
  // Bahn: ein Blatt bleibt, wie es ist, die anderen kommen auf seine Höhe; gewählt wird das Bezugsblatt mit dem kleinsten Rest
  const v1 = vF || 100, h0 = rohBahn(H, st, 0), h1 = rohBahn(H, st, v1), gt = tabMm(H, v1) - tabMm(H, 0), best = f => { let B = null, m = 1e9; for (let r = 0; r < n; r++) { const [x, e] = f(r); if (e < m - 1e-9) { m = e; B = x; } } return B; };
  const tab = best(r => { const t = st.tab.map((x, i) => Math.round(x - ((h1[i] - h0[i]) - (h1[r] - h0[r])) / gt)), q = Object.assign({}, st, { tab: t }), a = rohBahn(H, q, v1), b = rohBahn(H, q, 0); return [t, split(a.map((x, i) => x - b[i])) + 0.01 * t.reduce((a, x, i) => a + Math.abs(x - st.tab[i]), 0)]; });
  const pl = best(r => { const g = rohBahn(H, Object.assign({}, st, { tab }), 0), p = st.pl.map((x, i) => Math.round(x - (g[i] - g[r]) / flatMm(H))); return [p, split(rohBahn(H, Object.assign({}, st, { tab, pl: p }), 0)) + 0.01 * p.reduce((a, x, i) => a + Math.abs(x - st.pl[i]), 0)]; });
  const ch = BX[id].chr ? Math.round((st.ch - z[1] / (kLat(H) / 1000 * BX[id].chr / (RT * H.R))) / 20) * 20 : 0;
  return { w, tab, pl, ch };
}
/* ---------- Werkstattauftrag: Zufallsfehler, die mit den Schritten der Werkzeuge lösbar sind ---------- */
function auftrag(H, id, rnd, art) {
  const st = neuSt(H), n = H.N, W = BX[id].ws, r = (a, b) => a + (b - a) * rnd(), i = (rnd() * n) | 0, j = (i + 1 + ((rnd() * (n - 1)) | 0)) % n;
  if (art !== 'track') { st.fm[i] = Math.round(r(0.38, 0.65) / (kLat(H) / 1000) / W) * W; if (id === 'r44') st.fs = Math.round(r(-6, 6)) * 20; }
  if (art !== 'mass') { st.fh[j] = (rnd() < 0.5 ? -1 : 1) * Math.round(r(3, 5)) * flatMm(H); const b = (rnd() * n) | 0; st.fc[b] = (rnd() < 0.5 ? -1 : 1) * Math.round(r(1.6, 3.4)) * TAB1 * H.R / 5.03; }
  return st;
}
const inOrdnung = (H, st, V) => (V || [0, 60, 100]).every(v => len(latZ(H, st, v)) <= 0.2 && len(vertZ(H, st, v)) <= 0.2 && split(bahn(H, st, v)) <= (v ? 9.5 : 6.4) * H.R / 5.03);
/* ---------- Harmonische der Blätter: was sich an der Nabe aufhebt ---------- */
const summeN = (N, n, psi) => { let s = 0; for (let i = 0; i < N; i++) s += Math.cos(n * (psi + i * 2 * Math.PI / N)); return s; };
const autoNr = (H, st) => 100 - 3.5 * st.pl.reduce((a, b) => a + b, 0) / H.N / 6;    // Autorotation: eine ganze Drehung an allen Stangen = 3,5 % (Robinson)
