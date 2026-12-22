// Stationen auf dem Globus, Marke zum Antippen und die Zeichnungen im Menü: Klimadiagramm, Profil über die Breite, Jahresgang der Sonne.
const PINS = group(scene), pinM = [];
GC.ST.forEach(s => {
  const g = group(PINS), m = new T.MeshStandardMaterial({ color: new T.Color(GC.ZONES[s.z].c).multiplyScalar(0.75), roughness: 0.6, envMapIntensity: 0.25, emissive: new T.Color(GC.ZONES[s.z].c), emissiveIntensity: 0.25 }), w = new T.MeshStandardMaterial({ color: '#dfe6ee', roughness: 0.6, envMapIntensity: 0.3 });
  const p = P3(s.lon, s.lat, 0); g.position.copy(p); g.quaternion.setFromUnitVectors(V(0, 1, 0), p.clone().normalize());
  const hd = mesh(new T.SphereGeometry(1, 24, 16), m, g, [0, 3.6, 0]), ri = mesh(new T.TorusGeometry(1.06, 0.2, 10, 32), w, g, [0, 3.6, 0]), st = mesh(new T.CylinderGeometry(0.16, 0.05, 2.8, 8), w, g, [0, 1.4, 0]);
  [hd, ri, st].forEach(x => { x.renderOrder = 15; }); g.userData = { s }; hd.userData.city = s.id; pinM.push(g);
});
const PROBE = group(scene); { const m = new T.MeshBasicMaterial({ color: '#ff2f8e' }); mesh(new T.TorusGeometry(1.5, 0.22, 10, 40), m, PROBE, [0, 0.6, 0], [Math.PI / 2, 0, 0]).renderOrder = 15; mesh(new T.SphereGeometry(0.42, 16, 12), m, PROBE, [0, 0.6, 0]).renderOrder = 15; }
const PB = { lon: -25, lat: 36 };
function setProbe(lon, lat) { PB.lon = lon; PB.lat = lat; const p = P3(lon, lat, 0); PROBE.position.copy(p); PROBE.quaternion.setFromUnitVectors(V(0, 1, 0), p.clone().normalize()); }
function scalePins() {
  PINS.visible = S.mode === 'clim'; PROBE.visible = S.mode === 'winds' && !ideal() && !S.jj && !(S.quiz && !QZ.answered); const k = PX.k * (phone() ? 8 : 9);
  if (PINS.visible) for (const g of pinM) { const s = Math.max(0.25, camera.position.distanceTo(g.position) * k) * (g.userData.s.id === S.city ? 1.5 : 0.95); g.scale.setScalar(s); g.visible = !(S.quiz && !QZ.answered) || g.userData.s.id === S.quiz.show.city; }
  if (PROBE.visible) PROBE.scale.setScalar(Math.max(0.3, camera.position.distanceTo(PROBE.position) * k));
}
const windS = (u, v) => { const k = Math.hypot(u, v) * GC.KTS, d = (Math.atan2(-u, -v) / DEG + 360) % 360; return k < 1.5 ? 'calm' : String(((Math.round(d / 10) * 10 - 1 + 360) % 360) + 1).padStart(3, '0') + '° / ' + Math.round(k) + ' kt'; };

const ink = () => isDark() ? '#eaf1fb' : '#0e1b2c', mut = () => isDark() ? '#8fa0bc' : '#5a6b80', gridC = () => isDark() ? '#22355a' : '#dce5f0';
function poly(g, P) { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }
// Klimadiagramm: Balken Regen (mm), Linie Temperatur (°C); m = laufender Monat
function drawClimate(g, W, H, s, m, fs, title) {
  const f = fs || 20, L = f * 2.6, R = f * 2.4, T0 = f * (title ? 2.5 : 1.7), B = f * 1.7, w = W - L - R, h = H - T0 - B, rm = Math.max(200, Math.ceil(Math.max(...s.r) / 100) * 100), lo = Math.min(-10, Math.floor(Math.min(...s.t) / 20) * 20), hi = 40;
  const X = i => L + (i + 0.5) / 12 * w, YT = t => T0 + (hi - t) / (hi - lo) * h, YR = r => T0 + h - r / rm * h * 0.92; g.clearRect(0, 0, W, H); g.textBaseline = 'middle';
  if (title) { g.fillStyle = ink(); g.font = `700 ${f * 1.05}px Inter, system-ui, sans-serif`; g.textAlign = 'left'; g.fillText(title, L * 0.25, f * 0.75); }
  g.font = `600 ${f * 0.85}px Inter, system-ui, sans-serif`; g.textAlign = 'right';
  const st = hi - lo > 70 ? 20 : 10; for (let t = Math.ceil(lo / st) * st; t <= hi; t += st) { g.strokeStyle = t === 0 ? mut() : gridC(); g.lineWidth = t === 0 ? 1.6 : 1; poly(g, [[L, YT(t)], [W - R, YT(t)]]); g.fillStyle = isDark() ? '#ff8f7e' : '#c2321f'; g.fillText((t < 0 ? '−' : '') + Math.abs(t), L - 5, YT(t)); }
  g.textAlign = 'left'; for (let r = 0; r <= rm; r += rm / 4) { g.fillStyle = isDark() ? '#7fb8ff' : '#1d5fc4'; g.fillText(Math.round(r), W - R + 5, YR(r)); }
  g.textAlign = 'left'; g.fillStyle = isDark() ? '#ff8f7e' : '#c2321f'; g.fillText('°C', 4, T0 - f * 0.85); g.textAlign = 'right'; g.fillStyle = isDark() ? '#7fb8ff' : '#1d5fc4'; g.fillText('mm', W - 4, T0 - f * 0.85);
  const mi = monI(m); for (let i = 0; i < 12; i++) { g.fillStyle = i === mi ? '#1d5fc4' : isDark() ? '#3b78c9' : '#6ea8e8'; const y = YR(s.r[i]); g.fillRect(X(i) - w / 12 * 0.36, y, w / 12 * 0.72, T0 + h - y); g.textAlign = 'center'; g.fillStyle = i === mi ? ink() : mut(); g.fillText('JFMAMJJASOND'[i], X(i), H - B * 0.42); }
  g.strokeStyle = '#e0364b'; g.lineWidth = Math.max(2.5, f * 0.17); g.lineJoin = 'round'; poly(g, s.t.map((t, i) => [X(i), YT(t)])); g.fillStyle = '#e0364b'; g.strokeStyle = isDark() ? '#0c1628' : '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(X(mi), YT(s.t[mi]), f * 0.32, 0, TAU); g.fill(); g.stroke();
}
// Profil über die Breite: Druck am Boden (Linie) und Regen (Balken), zonal gemittelt; im Lehrbuch schematisch
const zonal = (k, lat, t) => { const F = GC.field(k, t); let s = 0; for (let i = 0; i < 40; i++) s += GC.bil(F, -180 + 9 * i, lat); return s / 40; };
function drawProfile(g, W, H) {
  const f = 20, L = 66, R = 18, T0 = 34, B = 40, id = ideal(), w = W - L - R, h = H - T0 - B, X = a => L + (a + 90) / 180 * w, lo = 980, hi = 1026, Y = p => T0 + (hi - p) / (hi - lo) * h, b = GC.belts(S.m); g.clearRect(0, 0, W, H); g.textBaseline = 'middle'; g.font = `600 ${f * 0.85}px Inter, system-ui, sans-serif`;
  const pr = a => id ? GC.idealSlp(a, S.m, S.spin) : zonal('slp', a, S.m), ra = a => id ? (S.spin ? 7 * Math.exp(-Math.pow((a - b.itcz) / 7, 2)) + 3 * Math.exp(-Math.pow((a - b.pfN + 5) / 12, 2)) + 3.4 * Math.exp(-Math.pow((a - b.pfS - 6) / 12, 2)) + 0.2 : 8 * Math.exp(-Math.pow((a - b.itcz) / 11, 2))) : zonal('rain', a, S.m);
  for (let p = 980; p <= 1020; p += 10) { g.strokeStyle = gridC(); g.lineWidth = 1; poly(g, [[L, Y(p)], [W - R, Y(p)]]); g.textAlign = 'right'; g.fillStyle = mut(); g.fillText(p, L - 7, Y(p)); }
  for (let a = -88; a <= 88; a += 4) { const r = ra(a) / 9 * h * 0.62; g.fillStyle = isDark() ? '#3b78c9' : '#8dbcf0'; g.fillRect(X(a) - w / 180 * 1.6, T0 + h - r, w / 180 * 3.2, r); }
  g.textAlign = 'center'; for (let a = -90; a <= 90; a += 30) { g.fillStyle = mut(); g.fillText(latS(a), clamp(X(a), L + 14, W - R - 14), H - 20); }
  g.strokeStyle = '#e8590c'; g.lineWidth = 4; g.lineJoin = 'round'; const P = []; for (let a = -90; a <= 90; a += 2) P.push([X(a), Y(pr(a))]); poly(g, P); g.textAlign = 'left'; g.fillStyle = isDark() ? '#ffa06a' : '#c2470a'; g.fillText('hPa', 6, T0 - 16);
}
// Einstrahlung am Oberrand der Atmosphäre über die Breite: dieser Monat, Januar und Juli
function drawSun(g, W, H) {
  const L = 62, R = 16, T0 = 30, B = 40, w = W - L - R, h = H - T0 - B, X = a => L + (a + 90) / 180 * w, Y = q => T0 + (1 - q / 560) * h; g.clearRect(0, 0, W, H); g.textBaseline = 'middle'; g.font = '600 17px Inter, system-ui, sans-serif';
  for (let q = 0; q <= 500; q += 100) { g.strokeStyle = gridC(); g.lineWidth = 1; poly(g, [[L, Y(q)], [W - R, Y(q)]]); g.textAlign = 'right'; g.fillStyle = mut(); g.fillText(q, L - 7, Y(q)); } g.textAlign = 'center'; for (let a = -90; a <= 90; a += 30) g.fillText(latS(a), clamp(X(a), L + 14, W - R - 14), H - 20); g.textAlign = 'left'; g.fillText('W/m²', 6, 13);
  for (const [t, c, lw, d] of [[5.68, '#f2a516', 2, [7, 6]], [11.68, '#4c9be8', 2, [7, 6]], [S.m, '#e0364b', 4, []]]) { g.setLineDash(d); g.strokeStyle = c; g.lineWidth = lw; const P = []; for (let a = -90; a <= 90; a += 2) P.push([X(a), Y(GC.insol(a, t))]); poly(g, P); } g.setLineDash([]);
}
