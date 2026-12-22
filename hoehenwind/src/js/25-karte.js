// Die Karte als Tischplatte: Satellitenbild (../navigationsglobus/earth.webp) in der Lambert-Projektion, darüber die Höhenkarte
// des gewählten Niveaus als gezeichnete Ebene (Küsten, Gradnetz, Isohypsen, Isothermen, Windfahnen). Dieselbe Zeichnung
// steht als Karte im Menü.
function decodeLand(s) {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', TB = new Uint8Array(128);
  for (let i = 0; i < 64; i++) TB[A.charCodeAt(i)] = i;
  let i = 0, x = 0, y = 0; const rings = [];
  const num = () => { let r = 0, sh = 0, b; do { b = TB[s.charCodeAt(i++) & 127]; r |= (b & 31) << sh; sh += 5; } while (b & 32 && i < s.length); return r; };
  const zz = () => { const v = num(); return v & 1 ? -((v + 1) >> 1) : v >> 1; };
  while (i < s.length) { const n = num(), r = []; for (let k = 0; k < n; k++) { x += zz(); y += zz(); r.push([x / 50, y / 50]); } if (r.length > 2) rings.push(r); }
  return rings;
}
// Küsten in Kartenkilometern: nur was in der Nähe liegt; Ringe, die die Karte umfassen (Eurasien, Afrika), werden am Rand begrenzt
let COAST = [];
try {
  COAST = decodeLand(window.LAND).map(r => r.map(([lo, la]) => { let l = lo; if (l > 172) l -= 360; return WX.proj(l, clamp(la, -8, 88)); }))
    .filter(r => r.some(q => inside(q[0], q[1], -400)));
} catch (e) { console.warn('land', e); }

const PLW = COARSE ? 1536 : 2560, PLH = Math.round(PLW * (BZ1 - BZ0) / (BX1 - BX0));
const plateTex = canvasTex(PLW, PLH);
const plateU = { tE: { value: null }, uReady: { value: 0 }, tC: { value: plateTex.t }, uDark: { value: 0 }, uDim: { value: 0 }, uSun: { value: SUN } };
const PLATE = group(scene);
(function makePlate() {
  const g = new T.PlaneGeometry(BX1 - BX0, BZ1 - BZ0, 1, 1); g.rotateX(-Math.PI / 2); g.translate((BX0 + BX1) / 2, 0, (BZ0 + BZ1) / 2);
  const p1 = 35 * DEG, p2 = 60 * DEG, tq = p => Math.tan(Math.PI / 4 + p / 2), nn = Math.log(Math.cos(p1) / Math.cos(p2)) / Math.log(tq(p2) / tq(p1)), FF = Math.cos(p1) * Math.pow(tq(p1), nn) / nn;
  const f = v => v.toFixed(7), RE = 63.71, r0 = RE * FF / Math.pow(tq(47 * DEG), nn);
  const m = new T.ShaderMaterial({ uniforms: plateU,
    vertexShader: 'varying vec3 vP; varying vec2 vUv; void main(){ vP = position; vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tE; uniform sampler2D tC; uniform float uReady; uniform float uDark; uniform float uDim; varying vec3 vP; varying vec2 vUv;
void main(){
  float dy = ${f(r0)} + vP.z, r = length(vec2(vP.x, dy)), a = atan(vP.x, dy);
  float lon = -8.0 * ${f(DEG)} + a / ${f(nn)}, lat = 2.0 * atan(pow(${f(RE * FF)} / r, ${f(1 / nn)})) - 1.5707963;
  vec3 e = uReady > 0.5 ? texture2D(tE, vec2(lon / 6.2831853 + 0.5, lat / 3.1415927 + 0.5)).rgb : vec3(0.30, 0.46, 0.60);
  float sea = smoothstep(0.02, 0.12, e.b - max(e.r, e.g * 0.92));
  vec3 day = mix(e * 1.25 + 0.04, vec3(0.42, 0.60, 0.74) * (0.75 + e.b), sea * 0.75);
  vec3 c = mix(day, day * vec3(0.24, 0.30, 0.46), uDark);
  c = mix(c, uDark > 0.5 ? vec3(0.05, 0.08, 0.15) : vec3(0.93, 0.95, 0.97), uDim);
  vec4 k = texture2D(tC, vUv); c = c * (1.0 - k.a) + k.rgb;
  gl_FragColor = vec4(c, 1.0);
}` });
  const pl = mesh(g, m, PLATE); pl.name = 'plate';
  plateTex.t.premultiplyAlpha = true;
  mesh(new T.BoxGeometry(BX1 - BX0 + 0.5, 0.9, BZ1 - BZ0 + 0.5), mStd('#5b6675', { roughness: 0.8, envMapIntensity: 0.4 }), PLATE, [(BX0 + BX1) / 2, -0.48, (BZ0 + BZ1) / 2]);
  new T.TextureLoader().load('../navigationsglobus/earth.webp', t => { t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.wrapS = T.RepeatWrapping; plateU.tE.value = t; plateU.uReady.value = 1; dirty = true; }, undefined, () => {});
})();
themeHooks.push(d => { plateU.uDark.value = d ? 1 : 0; });

/* ---------- Zeichnen in Kartenkoordinaten ---------- */
const CSTEP = { 850: 40, 700: 40, 500: 60, 300: 120, 250: 120, 200: 120 };
const dam = z => Math.round(z / 10);
function strokeLine(g, l) { g.beginPath(); l.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); }
// Zahl auf die Linie, waagrecht, mit Hof
function lineLabel(g, txt, x, y, c, halo) { g.lineJoin = 'round'; g.strokeStyle = halo; g.lineWidth = 7; g.strokeText(txt, x, y); g.fillStyle = c; g.fillText(txt, x, y); }
// Windfahne: Schaft zeigt dorthin, woher der Wind kommt; Striche auf der Seite des tiefen Drucks (Nordhalbkugel)
function barbLines(ang, kt, L) {   // ang: Richtung «woher» im Bild (rad, im Uhrzeigersinn von oben); zurück Linien und Wimpel in (x rechts, y unten)
  const dx = Math.sin(ang), dy = -Math.cos(ang), rx = -dy, ry = dx, b = WX.barb(kt), lines = [[[0, 0], [dx * L, dy * L]]], tris = [];
  const h = L * 0.42, st = L * 0.145; let s = L;
  const at = (d, q) => [dx * d + rx * q, dy * d + ry * q];
  for (let i = 0; i < b.f; i++) { tris.push([at(s, 0), at(s - st * 0.2, h), at(s - st * 1.25, 0)]); s -= st * 1.45; }
  for (let i = 0; i < b.l; i++) { lines.push([at(s, 0), at(s + st * 0.7, h)]); s -= st; }
  if (b.h) { if (s === L) s -= st; lines.push([at(s, 0), at(s + st * 0.35, h * 0.5)]); }
  return { lines, tris, calm: kt < 2.5 };
}
function drawBarb(g, x, y, ang, kt, L, c, lw) {
  const b = barbLines(ang, kt, L); g.save(); g.translate(x, y); g.strokeStyle = g.fillStyle = c; g.lineWidth = lw; g.lineCap = 'round';
  if (b.calm) { g.beginPath(); g.arc(0, 0, L * 0.14, 0, TAU); g.stroke(); } else {
    for (const l of b.lines) strokeLine(g, l);
    for (const t of b.tris) { g.beginPath(); t.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill(); }
    g.beginPath(); g.arc(0, 0, lw * 1.3, 0, TAU); g.fill();
  }
  g.restore();
}
const SPD = [[0, [225, 235, 245]], [40, [190, 220, 238]], [60, [120, 200, 160]], [80, [245, 214, 80]], [110, [242, 140, 40]], [150, [224, 54, 75]], [200, [150, 40, 170]]];
const TMP = [[-65, [70, 40, 150]], [-50, [45, 95, 205]], [-35, [90, 170, 225]], [-20, [190, 225, 235]], [-5, [250, 235, 190]], [8, [245, 165, 80]], [22, [205, 60, 45]]];
const HGT = [[0, [66, 62, 170]], [0.25, [52, 130, 205]], [0.5, [120, 200, 190]], [0.75, [246, 214, 120]], [1, [226, 98, 54]]];
function ramp(R, v) { let i = 0; while (i < R.length - 2 && v > R[i + 1][0]) i++; const a = R[i], b = R[i + 1], u = clamp((v - a[0]) / (b[0] - a[0]), 0, 1); return [0, 1, 2].map(k => a[1][k] + (b[1][k] - a[1][k]) * u); }
// o: { p, w: [x0, x1, n1] Ausschnitt in km (n1 = oberer Rand), contour, iso, tach, barbs: Abstand (km), temps, base: Karte füllen, mark: [{x, n, c, t}], route, fs }
function drawChart(g, W, H, o) {
  const dark = isDark(), k = W / (o.w[1] - o.w[0]), X = x => (x - o.w[0]) * k, Yc = n => (o.w[2] - n) * k, sl = slice(o.p), fs = o.fs || 24;
  const ink = dark ? '#eaf1fb' : '#0e1b2c', halo = dark ? 'rgba(12,22,40,.85)' : 'rgba(255,255,255,.88)';
  g.save(); g.clearRect(0, 0, W, H); g.lineJoin = 'round';
  if (o.base) { g.fillStyle = dark ? '#10203a' : '#dbe8f3'; g.fillRect(0, 0, W, H); }
  const land = () => { g.beginPath(); for (const r of COAST) { r.forEach((q, i) => i ? g.lineTo(X(q[0]), Yc(q[1])) : g.moveTo(X(q[0]), Yc(q[1]))); g.closePath(); } };
  if (o.base) { land(); g.fillStyle = dark ? '#1f3252' : '#f4f1e6'; g.fill('evenodd'); }
  if (o.tach) {   // Isotachen als Farbflächen
    const im = document.createElement('canvas'); im.width = WX.NX; im.height = WX.NY; const c = im.getContext('2d'), d = c.createImageData(WX.NX, WX.NY);
    for (let j = 0; j < WX.NY; j++) for (let i = 0; i < WX.NX; i++) { const v = sl.K[(WX.NY - 1 - j) * WX.NX + i], q = (j * WX.NX + i) * 4, r = ramp(SPD, v); d.data[q] = r[0]; d.data[q + 1] = r[1]; d.data[q + 2] = r[2]; d.data[q + 3] = 210 * smooth(v, 45, 75); }
    c.putImageData(d, 0, 0); g.imageSmoothingEnabled = true; const e = WX.DX / 2; g.drawImage(im, X(WX.X0 - e), Yc(WX.N1 + e), (WX.X1 - WX.X0 + 2 * e) * k, (WX.N1 - WX.N0 + 2 * e) * k);
  }
  land(); g.strokeStyle = o.base ? (dark ? '#5a7199' : '#8b98a8') : (dark ? 'rgba(170,200,240,.55)' : 'rgba(20,40,70,.55)'); g.lineWidth = fs / 14; g.stroke();
  // Gradnetz
  g.strokeStyle = dark ? 'rgba(160,185,225,.28)' : 'rgba(40,60,90,.24)'; g.lineWidth = fs / 20;
  for (let la = 20; la <= 80; la += 10) { const l = []; for (let lo = -110; lo <= 95; lo += 2) { const q = ll(lo, la); l.push([X(q[0]), Yc(q[1])]); } strokeLine(g, l); }
  for (let lo = -100; lo <= 80; lo += 10) { const l = []; for (let la = 15; la <= 80; la += 5) { const q = ll(lo, la); l.push([X(q[0]), Yc(q[1])]); } strokeLine(g, l); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const gx = q => WX.X0 + q[0] * WX.DX, gn = q => WX.N0 + q[1] * WX.DX, taken = [];
  const curve = (A, step, lo, hi, col, lw, dash, name, bold) => {
    for (let lv = Math.ceil(lo / step) * step; lv <= hi; lv += step) for (const l of WX.contours(A, 0, WX.NX, WX.NY, lv)) {
      const pts = l.map(q => [X(gx(q)), Yc(gn(q))]); g.strokeStyle = halo; g.lineWidth = lw * 2.4; g.setLineDash([]); if (!dash) strokeLine(g, pts);
      g.strokeStyle = col; g.lineWidth = bold && bold(lv) ? lw * 1.7 : lw; g.setLineDash(dash || []); strokeLine(g, pts); g.setLineDash([]);
      if (pts.length < 14) continue;
      for (const u of pts.length > 70 ? [0.2, 0.55, 0.85] : [0.5]) { const q = pts[Math.floor(u * (pts.length - 1))]; if (q[0] < fs * 1.5 || q[0] > W - fs * 1.5 || q[1] < fs || q[1] > H - fs) continue; if (taken.some(t => Math.abs(t[0] - q[0]) < fs * 2.8 && Math.abs(t[1] - q[1]) < fs * 1.3)) continue; taken.push(q); lineLabel(g, name(lv), q[0], q[1], col, halo); }
    }
  };
  g.font = `700 ${fs}px Inter, system-ui, sans-serif`;
  if (o.iso) curve(sl.T.map(t => t - 273.15), 5, -80, 30, dark ? '#ff8f8f' : '#c2253b', fs / 13, [fs * 0.5, fs * 0.35], v => (v > 0 ? '+' : '') + String(v).replace('-', '−'));
  if (o.contour !== false) curve(sl.Z, CSTEP[o.p], sl.mn, sl.mx, ink, fs / 9, null, v => dam(v), v => dam(v) % (CSTEP[o.p] / 10 * 4) === 0);
  if (o.barbs) {
    const st = o.barbs;
    for (let n = Math.ceil((o.w[2] - H / k) / st) * st; n < o.w[2]; n += st) for (let x = Math.ceil(o.w[0] / st) * st; x < o.w[1]; x += st) {
      if (!inside(x, n, 60)) continue; const u = WX.bil(sl.U, 0, x, n), v = WX.bil(sl.V, 0, x, n), kt = Math.hypot(u, v) * WX.KTS;
      drawBarb(g, X(x), Yc(n), WX.dirOf(u, v) * DEG, kt, fs * 1.9, dark ? '#a9cbff' : '#0b3f94', fs / 9);
      if (o.temps) { const t = Math.round(WX.bil(sl.T, 0, x, n) - 273.15); g.font = `700 ${fs * 0.85}px Inter, system-ui, sans-serif`; lineLabel(g, t > 0 ? 'PS' + t : String(-t), X(x) + fs * 0.95, Yc(n) + fs * 0.85, dark ? '#ffb1b1' : '#a11d31', halo); }
    }
  }
  if (o.sig) drawSig(g, X, Yc, fs, ink, halo, W, H);
  if (o.route) { g.strokeStyle = '#d6246e'; g.lineWidth = fs / 5; g.setLineDash([fs * 0.7, fs * 0.45]); strokeLine(g, [[X(o.route.A[0]), Yc(o.route.A[1])], [X(o.route.B[0]), Yc(o.route.B[1])]]); g.setLineDash([]); }
  for (const m of o.mark || []) { g.fillStyle = m.c; g.strokeStyle = '#fff'; g.lineWidth = fs / 7; g.beginPath(); g.arc(X(m.x), Yc(m.n), fs * 0.42, 0, TAU); g.fill(); g.stroke(); if (m.t) { g.font = `800 ${fs}px Inter, system-ui, sans-serif`; lineLabel(g, m.t, X(m.x), Yc(m.n) - fs * 1.1, m.c, halo); } }
  g.restore();
}
/* ---------- Strahlströme wie auf der SIGWX-Karte ----------
   Kernlinie ab 80 kt mit Pfeilspitze, Wimpel und Federn, Höhe des Kerns, ab 120 kt darunter die Schicht mit 80 kt und mehr,
   Doppelstrich bei 20 kt oder 3000 ft Änderung, CAT-Gebiet mit dicker Strichlinie. */
const fl10 = p => Math.round(plv(p) / 10) * 10, SIGC = {};
const sigAxis = k => axis(k).filter(c => c.kt >= 80 && inside(c.x, c.n, 120));
const sigStat = (k, lon) => sigAxis(k).concat(axis(k)[0]).reduce((a, b) => Math.abs(b.lon - lon) < Math.abs(a.lon - lon) ? b : a);
function sigStations(k) {   // stärkste Stelle, dann weitere Stellen mit genug Abstand; dazwischen Doppelstriche
  // je zusammenhängendes Stück ab 80 kt eine Linie mit eigener Pfeilspitze
  const key = F.key + k; if (SIGC[key]) return SIGC[key]; const R = []; for (const c of sigAxis(k)) { const l = R[R.length - 1]; if (l && c.lon - l[l.length - 1].lon < 1.5) l.push(c); else R.push([c]); }
  return SIGC[key] = R.filter(L => L.length > 7).map(sigSeg);
}
function sigSeg(L) {
  const out = [], bars = [];
  const top = L.reduce((a, b) => b.kt > a.kt ? b : a), r5 = v => Math.round(v / 5) * 5, layer = c => { let lo = c.p, hi = c.p; while (lo < 900 && kt3(c.x, c.n, lo) >= 80) lo += 5; while (hi > 110 && kt3(c.x, c.n, hi) >= 80) hi -= 5; return [fl10(lo - 5), fl10(hi + 5)]; };
  const it = L.indexOf(top), idx = [it]; for (const d of [-1, 1]) for (let i = it + d * 17; i > 4 && i < L.length - 6; i += d * 17) idx.push(i);
  idx.sort((a, b) => a - b).forEach(i => { const c = L[i]; out.push({ i, c, kt: r5(c.kt), fl: fl10(c.p), lay: c.kt >= 120 ? layer(c) : null }); });
  for (let j = 1; j < out.length; j++) { const a = out[j - 1], b = out[j]; if (Math.abs(a.kt - b.kt) >= 20 || Math.abs(a.fl - b.fl) >= 30) bars.push(Math.round((a.i + b.i) / 2)); }
  return { L, out, bars };
}
function drawSig(g, X, Y, fs, ink, halo, W, H) {
  g.lineCap = 'round';
  const top = Math.max(0, ...sigAxis('pf').map(c => c.kt));
  for (const k of ['pf', 'st']) for (const { L, out, bars } of sigStations(k)) {
    const P = L.map(c => [X(c.x), Y(c.n)]), dir = i => { const a = P[Math.max(0, i - 2)], b = P[Math.min(P.length - 1, i + 2)], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
    if (k === 'pf' && S.cat && L.some(c => c.kt === top)) {   // CAT auf der kalten Seite, wo der Kern am stärksten ist
      const mx = Math.max(...L.map(c => c.kt)), R = L.map((c, i) => i).filter(i => L[i].kt > mx * 0.88 && Math.abs(i - L.findIndex(c => c.kt === mx)) < 14), off = (i, d) => { const u = dir(i); return [P[i][0] + u[1] * d * fs, P[i][1] - u[0] * d * fs]; }, Q = R.map(i => off(i, 3.6)).concat(R.slice().reverse().map(i => off(i, -0.9)));
      g.beginPath(); Q.forEach((q, i) => { const n = Q[(i + 1) % Q.length], m = [(q[0] + n[0]) / 2, (q[1] + n[1]) / 2]; i ? g.quadraticCurveTo(q[0], q[1], m[0], m[1]) : g.moveTo(m[0], m[1]); }); g.closePath(); g.fillStyle = 'rgba(194,37,59,.12)'; g.fill(); g.strokeStyle = '#c2253b'; g.lineWidth = fs / 3.6; g.setLineDash([fs * 0.9, fs * 0.6]); g.stroke(); g.setLineDash([]);
      const q = off(R[Math.floor(R.length / 2)], 5.2); g.fillStyle = '#c2253b'; g.fillRect(q[0] - fs * 0.75, q[1] - fs * 0.75, fs * 1.5, fs * 1.5); g.fillStyle = '#fff'; g.font = `800 ${fs * 1.1}px Inter, system-ui, sans-serif`; g.fillText('1', q[0], q[1] + fs * 0.06);
    }
    for (const [c, w] of [[halo, 1.9], [ink, 1]]) { g.strokeStyle = c; g.lineWidth = fs / 3 * w; strokeLine(g, P); }
    const e = P[P.length - 1], u = dir(P.length - 1), a = fs * 1.5; g.fillStyle = ink; g.beginPath(); g.moveTo(e[0] + u[0] * a, e[1] + u[1] * a); g.lineTo(e[0] - u[1] * a * 0.6, e[1] + u[0] * a * 0.6); g.lineTo(e[0] + u[1] * a * 0.6, e[1] - u[0] * a * 0.6); g.fill();
    for (const i of bars) { const d = dir(i), b = fs * 1.1; for (const s of [-0.3, 0.3]) { const x = P[i][0] + d[0] * s * fs, y = P[i][1] + d[1] * s * fs; for (const [c, w] of [[halo, 3], [ink, 1]]) { g.strokeStyle = c; g.lineWidth = fs / 7 * w; strokeLine(g, [[x - d[1] * b, y + d[0] * b], [x + d[1] * b, y - d[0] * b]]); } } }
    for (const s of out) {
      const q = P[s.i], d = dir(s.i), b = WX.barb(s.kt), h = fs * 1.9, st = fs * 0.72; let t = 0; const at = (m, n) => [q[0] + d[0] * m + d[1] * n, q[1] + d[1] * m - d[0] * n];   // Federn auf der kalten Seite
      g.strokeStyle = g.fillStyle = ink; g.lineWidth = fs / 6;
      for (let j = 0; j < b.f; j++) { g.beginPath(); [at(t, 0), at(t - st * 0.3, h), at(t + st * 1.2, 0)].forEach((p, m) => m ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.fill(); t += st * 1.5; }
      for (let j = 0; j < b.l; j++) { strokeLine(g, [at(t, 0), at(t - st * 0.6, h)]); t += st * 0.8; } if (b.h) strokeLine(g, [at(t, 0), at(t - st * 0.3, h / 2)]);
      const m = at(fs, -fs * 2.6), y = Math.min(m[1], H - fs * 2.6); g.font = `800 ${fs * 1.15}px Inter, system-ui, sans-serif`; lineLabel(g, flS(s.fl), m[0], y, ink, halo); if (s.lay) { g.font = `700 ${fs}px Inter, system-ui, sans-serif`; lineLabel(g, s.lay.map(v => String(v).padStart(3, '0')).join('/'), m[0], y + fs * 1.35, ink, halo); }
    }
  }
}
let plateKey = '';
function drawPlate() {
  const flat = S.view === 'top', sig = flat && S.mode === 'jet', barbs = flat && S.wind === 'barbs';
  const key = [S.scn, S.mode, S.lv, S.l0, S.l1, S.cols, S.isot, barbs, isDark(), S.col === 'speed', flat, sig && S.cat, sig && phone()].join();
  plateU.uDim.value = flat ? 0.55 : 0.12;
  if (key === plateKey) return; plateKey = key;
  const th = S.mode === 'therm', p = S.mode === 'jet' ? 250 : th ? (S.cols ? 700 : Math.round(Math.sqrt(S.l0 * S.l1))) : S.lv;   // beim thermischen Wind: Isothermen der Schichtmitte
  drawChart(plateTex.g, PLW, PLH, { p, w: [WX.X0, WX.X1, WX.N1], contour: !th && !sig, iso: th || (S.isot && !sig), sig, tach: flat && !sig && S.col === 'speed', barbs: barbs ? 500 : 0, temps: barbs, fs: PLW / (sig && phone() ? 46 : 78) });
  plateTex.t.needsUpdate = true; dirty = true;
}
