// Marke auf dem Globus, Orte mit sicherer Wirkung und die Zeichnungen: Verlauf 1997/98, Winter seit 1980, NAO der Winter, Wärme im Schnitt.
const PROBE = group(GLOBE); { const m = new T.MeshBasicMaterial({ color: '#ff2f8e' }); mesh(new T.TorusGeometry(1.5, 0.22, 10, 40), m, PROBE, [0, 0.6, 0], [Math.PI / 2, 0, 0]).renderOrder = 17; mesh(new T.CylinderGeometry(0.42, 0.42, 0.3, 20), m, PROBE, [0, 0.6, 0]).renderOrder = 17; }
const PB = { lon: -95, lat: 30 };
function setProbe(lon, lat) { PB.lon = lon; PB.lat = lat; const p = P3(lon, lat, 0); PROBE.position.copy(p); PROBE.quaternion.setFromUnitVectors(V(0, 1, 0), p.clone().normalize()); }
const open = () => !(S.quiz && !QZ.answered);
function scalePins() { PROBE.visible = (S.mode === 'wor' ? S.col !== 'none' || S.jets : S.mode === 'nao' && /A$/.test(S.col)) && open(); if (PROBE.visible) PROBE.scale.setScalar(Math.max(0.3, camera.position.distanceTo(PROBE.position) * PX.k * (phone() ? 8 : 9))); }

/* ---------- Orte ---------- */
// Welt: k = Feld, das dort zählt
const PLACES = [
  { id: 'kir', n: 'Kiribati', lon: -173, lat: -2, k: 'rain' }, { id: 'per', n: 'Coast of Ecuador', lon: -80.5, lat: -2, k: 'rain' }, { id: 'usa', n: 'Gulf Coast', lon: -92, lat: 30, k: 'rain' }, { id: 'can', n: 'Western Canada', lon: -112, lat: 53, k: 't' },
  { id: 'car', n: 'Caribbean', lon: -70, lat: 15, k: 'rain' }, { id: 'ama', n: 'Northern Brazil', lon: -58, lat: 1, k: 'rain' }, { id: 'saf', n: 'Southern Africa', lon: 30, lat: -19, k: 'rain' }, { id: 'ind', n: 'Mumbai', lon: 73, lat: 19, k: 'rain' }, { id: 'jak', n: 'Jakarta', lon: 107, lat: -6, k: 'rain' },
  { id: 'phi', n: 'Philippines', lon: 124, lat: 11, k: 'rain' }, { id: 'aus', n: 'Northern Australia', lon: 134, lat: -14, k: 'rain' }, { id: 'zrh', n: 'Zürich', lon: 8.5, lat: 47.4, k: 't' },
];
const CITIES = [
  { id: 'zrh', n: 'Zürich', lon: 8.5, lat: 47.4 }, { id: 'lhr', n: 'London', lon: -0.5, lat: 51.5 }, { id: 'osl', n: 'Oslo', lon: 11, lat: 60.2 }, { id: 'bgo', n: 'Bergen', lon: 5.2, lat: 60.3 }, { id: 'lis', n: 'Lisbon', lon: -9.1, lat: 38.8 }, { id: 'mad', n: 'Madrid', lon: -3.6, lat: 40.5 },
  { id: 'fco', n: 'Rome', lon: 12.3, lat: 41.8 }, { id: 'svo', n: 'Moscow', lon: 37.4, lat: 56 }, { id: 'goh', n: 'Nuuk', lon: -51.7, lat: 64.2 },
];
const share = a => a ? Math.max(a[0], a[1] - a[0]) / a[1] : 0;
// Satz zu einem Ort: nur, wenn mindestens 5 von 7 Wintern in die gleiche Richtung gehen
function verdict(P, o) {
  const d = NK.dif(P.k, P.lon, P.lat, o), a = NK.agree(P.k, P.lon, P.lat, o); if (!a || Math.abs(o.p) < 0.3) return { w: 'normal', c: '#8796ab', a: null, d };
  if (share(a) < 0.7 || (a[0] * 2 > a[1]) !== (d > 0)) return { w: 'no clear signal', c: '#8796ab', a, d, un: true }; const up = d > 0; return { w: P.k === 'rain' ? (up ? 'wetter' : 'drier') : up ? 'warmer' : 'colder', c: P.k === 'rain' ? (up ? '#148a83' : '#a8651f') : up ? '#e0364b' : '#1d6fe0', a, d, n: up ? a[0] : a[1] - a[0] };
}

/* ---------- Zeichnen ---------- */
const ink = () => isDark() ? '#eaf1fb' : '#0e1b2c', mut = () => isDark() ? '#8fa0bc' : '#5a6b80', gridC = () => isDark() ? '#22355a' : '#dce5f0', F_ = (w, s) => `${w} ${s}px Inter, system-ui, sans-serif`;
function poly(g, P) { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }
const WARM = '#e0364b', COLD = '#2f74e0';
// Niño 3.4 und SOI von Januar 1997 bis Dezember 1998
function drawEvent(g, W, H, f) {
  const L = f * 2.3, R = f * 0.6, T0 = f * 1.5, B = f * 1.7, w = W - L - R, h = H - T0 - B, X = m => L + (m + 0.5) / 24 * w, Y = v => T0 + (3.2 - v) / 6.2 * h; g.clearRect(0, 0, W, H); g.textBaseline = 'middle'; g.font = F_(600, f * 0.82);
  for (const v of [-2, -1, 0, 1, 2, 3]) { g.strokeStyle = v ? gridC() : mut(); g.lineWidth = v ? 1 : 1.6; poly(g, [[L, Y(v)], [W - R, Y(v)]]); g.textAlign = 'right'; g.fillStyle = mut(); g.fillText((v < 0 ? '−' : v ? '+' : '') + Math.abs(v), L - f * 0.35, Y(v)); }
  g.setLineDash([5, 5]); for (const v of [0.5, -0.5]) { g.strokeStyle = v > 0 ? WARM : COLD; g.lineWidth = 1.4; poly(g, [[L, Y(v)], [W - R, Y(v)]]); } g.setLineDash([]);
  g.textAlign = 'center'; for (let m = 0; m < 24; m += 3) { g.fillStyle = mut(); g.fillText('JFMAMJJASOND'[m % 12], X(m), H - B * 0.68); } g.fillText('1997', X(5.5), H - B * 0.2 - 2); g.fillText('1998', X(17.5), H - B * 0.2 - 2); g.strokeStyle = gridC(); g.lineWidth = 2; poly(g, [[X(11.5), T0], [X(11.5), H - 4]]);
  const line = (fn, c, lw) => { g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = 'round'; poly(g, [...Array(24)].map((_, m) => [X(m), Y(fn(m))])); }; line(NK.soi, isDark() ? '#7fc4a0' : '#17855a', f * 0.13);
  for (let m = 0; m < 23; m++) { const a = NK.n34(m), b = NK.n34(m + 1); g.fillStyle = (a + b) / 2 > 0 ? WARM : COLD; g.globalAlpha = 0.2; g.beginPath(); g.moveTo(X(m), Y(0)); g.lineTo(X(m), Y(a)); g.lineTo(X(m + 1), Y(b)); g.lineTo(X(m + 1), Y(0)); g.fill(); g.globalAlpha = 1; } line(NK.n34, WARM, f * 0.2);
  g.textAlign = 'left'; g.font = F_(700, f * 0.8); g.fillStyle = WARM; g.fillText('Niño 3.4 (°C)', L, f * 0.7); g.fillStyle = isDark() ? '#7fc4a0' : '#17855a'; g.fillText('SOI', L + f * 6.6, f * 0.7);
  if (S.mode === 'ev') { const x = X(S.m); g.strokeStyle = ink(); g.lineWidth = 2; poly(g, [[x, T0], [x, T0 + h]]); g.fillStyle = WARM; g.strokeStyle = isDark() ? '#0c1628' : '#fff'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, Y(NK.n34(S.m)), f * 0.34, 0, TAU); g.fill(); g.stroke(); }
}
function bars(g, W, H, A, y0, max, f, thr, step) {
  const L = f * 2.3, R = 6, T0 = f * 0.8, B = f * 1.5, w = W - L - R, h = H - T0 - B, n = A.length, X = i => L + i / n * w, Y = v => T0 + (max - v) / (2 * max) * h; g.clearRect(0, 0, W, H); g.font = F_(600, f * 0.82); g.textBaseline = 'middle';
  for (let v = -Math.floor(max); v <= max; v += step) { g.strokeStyle = v ? gridC() : mut(); g.lineWidth = 1; poly(g, [[L, Y(v)], [W - R, Y(v)]]); g.textAlign = 'right'; g.fillStyle = mut(); g.fillText((v < 0 ? '−' : v ? '+' : '') + Math.abs(v), L - f * 0.35, Y(v)); }
  A.forEach((v, i) => { g.fillStyle = v > 0 ? WARM : COLD; g.globalAlpha = Math.abs(v) >= thr ? 1 : 0.35; g.fillRect(X(i) + w / n * 0.12, Math.min(Y(v), Y(0)), w / n * 0.76, Math.max(1, Math.abs(Y(v) - Y(0)))); g.globalAlpha = 1; });
  g.fillStyle = mut(); g.textAlign = 'center'; for (let i = 0; i < n; i++) if ((y0 + i) % 10 === 0) g.fillText(y0 + i, clamp(X(i + 0.5), L + f, W - f * 1.2), H - B * 0.4); return { X, Y, w, n };
}
function drawRoni(g, W, H) { bars(g, W, H, NK.RONI, 1980, 2.8, 20, 1, 1); }
function drawNaoW(g, W, H) { bars(g, W, H, NK.D.naoW, 1980, 2.6, 20, 1, 1); }
