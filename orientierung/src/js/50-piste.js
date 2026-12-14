// Anflug auf die Piste 27: Die A321neo fliegt den Weg, den der Pilot nach dem gewohnten Bild der Piste wählt.
// Ansteigende, abfallende, schmale und breite Piste, Black hole bei Nacht. Grün: 3°-Gleitweg; orange: geflogener Weg.
// Masse in Metern. Die Schwelle 27 liegt bei x = 0, die Piste läuft nach +x (Landerichtung), y nach oben, z nach rechts.
const APPR = group(scene);
APPR.visible = false;
const RWY = group(APPR);               // Piste samt Gelände: kippt mit der Neigung
const APPR_AC = group(APPR);           // Halter für die A321neo im Anflug

/* ---------- Gelände ---------- */
const TERR = (function () {
  const g = new T.PlaneGeometry(40000, 16000, 200, 64); g.rotateX(-Math.PI / 2);
  const m = new T.MeshStandardMaterial({ map: GROUND_T.clone(), roughness: 0.95, metalness: 0 });
  m.map.repeat.set(15, 6); m.map.needsUpdate = true;
  const t = mesh(g, m, APPR); t.position.x = 4000;
  const base = new Float32Array(g.attributes.position.array);
  return { g, m, t, base };
})();
// Höhe des Geländes: um die Piste mit ihr geneigt, sonst flach; leichte Hügel weit weg
function terrH(x, z, s) {
  const k = smooth(Math.abs(z), 500, 1400), along = clamp(x, -400, 3400) * s / 100;
  const hill = (Math.sin(x * 0.0007) * Math.cos(z * 0.0011) + 1) * 30 * smooth(Math.hypot(x - 1500, z), 4000, 9000);
  const pad = (1 - smooth(z < 0 ? -z : z * 0.25, 60, 160)) * (1 - smooth(x, 3050, 3250)) * smooth(x, -250, -50);
  return along * (1 - k) + hill - 1.5 * pad;
}
function shapeTerrain(s) {
  const p = TERR.g.attributes.position, b = TERR.base, ox = TERR.t.position.x;
  for (let i = 0; i < p.count; i++) { const x = b[i * 3] + ox, z = b[i * 3 + 2]; p.setY(i, terrH(x, z, s) - 0.4); }
  p.needsUpdate = true; TERR.g.computeVertexNormals();
}

/* ---------- Piste mit Markierungen ---------- */
const RWY_TEX = (function () {
  const c = canvasTex(256, 4096), g = c.g, W = 256, H = 4096, mpp = 3000 / H;   // Meter pro Pixel längs
  g.fillStyle = '#3b3f45'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? 255 : 0},${Math.random() < 0.5 ? 255 : 0},255,0.03)`; g.fillRect(Math.random() * W, Math.random() * H, 3, 8); }
  const Y = m => H - m / mpp;            // Pixel-Zeile für Meter ab der Schwelle (Schwelle unten)
  g.fillStyle = '#f4f4f0';
  // Randlinien
  g.fillRect(4, 0, 5, H); g.fillRect(W - 9, 0, 5, H);
  // Schwellenbalken (8 + 8) und Zahl 27
  for (let i = 0; i < 16; i++) { const x = 14 + i * 14.6 + (i >= 8 ? 6 : 0); g.fillRect(x, Y(36), 9, 30 / mpp); }
  g.save(); g.translate(W / 2, Y(70)); g.scale(1, 3.2); g.font = '700 78px "Barlow Condensed", Arial Narrow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillText('27', 0, 0); g.restore();
  g.save(); g.translate(W / 2, Y(3000 - 70)); g.rotate(Math.PI); g.scale(1, 3.2); g.font = '700 78px "Barlow Condensed", Arial Narrow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillText('09', 0, 0); g.restore();
  for (let i = 0; i < 16; i++) { const x = 14 + i * 14.6 + (i >= 8 ? 6 : 0); g.fillRect(x, Y(3000 - 6), 9, 30 / mpp); }
  // Mittellinie
  for (let m = 130; m < 2870; m += 50) g.fillRect(W / 2 - 2, Y(m + 30), 4, 30 / mpp);
  // Zielpunkt (300 m) und Aufsetzzone
  for (const sd of [-1, 1]) { g.fillRect(W / 2 + sd * 46 - (sd < 0 ? 22 : 0), Y(345), 22, 45 / mpp); for (const m of [150, 450, 600, 750, 900]) for (let j = 0; j < (m < 500 ? 3 : m < 700 ? 2 : 1); j++) g.fillRect(W / 2 + sd * (30 + j * 12) - (sd < 0 ? 6 : 0), Y(m + 22), 6, 22 / mpp); }
  for (const sd of [-1, 1]) for (const m of [2550, 2400, 2250, 2100]) g.fillRect(W / 2 + sd * 34 - (sd < 0 ? 6 : 0), Y(3000 - m + 22), 6, 22 / mpp);
  c.t.anisotropy = 16;
  return c.t;
})();
const RUNWAY = mesh(new T.PlaneGeometry(45, 3000), new T.MeshStandardMaterial({ map: RWY_TEX, roughness: 0.85, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }), RWY);
// Textur: v läuft längs der Piste (Schwelle 27 unten im Bild); nach den Drehungen zeigt sie nach +x
RUNWAY.geometry.rotateX(-Math.PI / 2); RUNWAY.geometry.rotateY(-Math.PI / 2); RUNWAY.position.set(1500, 0.15, 0);
const SHOULDER = mesh(new T.PlaneGeometry(3060, 1), mStd('#7d8a6d', { roughness: 1 }), RWY, [1500, 0.08, 0], [-Math.PI / 2, 0, 0]);
// Flughafen rechts der Piste: Rollweg, Vorfeld, Abfertigungsgebäude, Turm und Hallen (kippt mit der Piste)
const PORT = (function () {
  const g = group(RWY), off = { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 };
  const asph = mStd('#4a4f57', Object.assign({ roughness: 0.9 }, off)), conc = mStd('#9da3aa', Object.assign({ roughness: 0.85 }, off));
  const flat = (w, d, m, x, z, y) => mesh(new T.PlaneGeometry(w, d), m, g, [x, y || 0.12, z], [-Math.PI / 2, 0, 0]);
  flat(3000, 23, asph, 1500, 190);                                   // Parallelrollweg
  for (const x of [0, 700, 1500, 2300, 3000]) flat(23, 170, asph, x, 105);   // Verbindungen
  flat(820, 170, conc, 1500, 330, 0.1);                              // Vorfeld
  // gelbe Rollweg-Mittellinie
  const ylw = new T.MeshBasicMaterial({ color: lin('#e8b70e'), polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -12 });
  mesh(new T.PlaneGeometry(3000, 0.6), ylw, g, [1500, 0.14, 190], [-Math.PI / 2, 0, 0]);
  const wall = mStd('#dfe3e8', { roughness: 0.6 }), roof = mStd('#8e98a4', { roughness: 0.7 }), glass = mStd('#2b3d55', { roughness: 0.15, metalness: 0.4 });
  const box = (w, h, d, m, x, z, y) => mesh(new T.BoxGeometry(w, h, d), m, g, [x, (y || 0) + h / 2, z]);
  box(720, 16, 46, wall, 1500, 445); box(722, 1.2, 48, roof, 1500, 445, 16); box(722, 5, 47, glass, 1500, 445, 6);
  for (const x of [1260, 1420, 1580, 1740]) box(6, 5, 40, wall, x, 405, 1);                  // Fluggastbrücken
  box(9, 42, 9, wall, 1960, 430); box(15, 6, 15, glass, 1960, 430, 42); box(16, 1, 16, roof, 1960, 430, 48);   // Turm
  for (const x of [2280, 2420]) { box(110, 22, 70, mStd('#c9ced5', { roughness: 0.7 }), x, 360); box(112, 1.4, 72, roof, x, 360, 22); }
  const mats = [asph, conc, wall, roof, glass]; g.traverse(o => { if (o.material && !mats.includes(o.material) && o.material !== ylw) mats.push(o.material); });
  mats.forEach(m => { m._base = m.color.clone(); });
  return { g, glass, mats, ylw };
})();
// Lichter (nachts): Randfeuer, Schwelle grün, Ende rot, Anflugbefeuerung
const RLIGHTS = (function () {
  const pts = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ size: 3.5, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false }));
  pts.frustumCulled = false; RWY.add(pts);
  const big = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ size: 5, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false }));
  big.frustumCulled = false; RWY.add(big);
  return { pts, big };
})();
// PAPI: vier Lampen links neben der Piste, 300 m nach der Schwelle
const PAPI_G = group(RWY);
const PAPI_L = [];
for (let i = 0; i < 4; i++) {
  const b = mesh(new T.BoxGeometry(1.2, 0.9, 1.4), mStd('#2a2f37'), PAPI_G, [0, 0.45, 0]);
  const lamp = new T.Mesh(new T.SphereGeometry(0.75, 16, 10), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
  lamp.position.set(-0.75, 0.55, 0); b.add(lamp);
  const glow = new T.Sprite(new T.SpriteMaterial({ map: PUFF_T, color: 0xffffff, transparent: true, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending, opacity: 0.9 }));
  glow.scale.setScalar(9); lamp.add(glow);
  PAPI_L.push({ b, lamp, glow });
}
// Stadtlichter hinter der Piste (Black hole: davor ist alles dunkel)
const CITY = (function () {
  let sd = 31; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const p = [], c = [];
  for (let i = 0; i < 2600; i++) { const x = 3800 + Math.pow(rnd(), 0.7) * 9000, z = (rnd() - 0.5) * 9000 * (0.4 + (x - 3800) / 9000); p.push(x, 2 + terrH(x, z, 0), z); const w = rnd(); c.push(1, 0.72 + 0.25 * w, 0.42 + 0.4 * w); }
  // Dörfer seitlich (nur ohne Black hole)
  const vil = [], vc = [];
  for (const [cx, cz, n] of [[-4500, -2800, 260], [-7000, 2300, 300], [-2500, 3600, 180], [-9500, -1200, 220]]) for (let i = 0; i < n; i++) { const a = rnd() * TAU, d = Math.pow(rnd(), 0.6) * 500; vil.push(cx + Math.cos(a) * d, 2, cz + Math.sin(a) * d); vc.push(1, 0.8, 0.55); }
  const mk = (pp, cc) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pp, 3)); g.setAttribute('color', new T.Float32BufferAttribute(cc, 3)); const o = new T.Points(g, new T.PointsMaterial({ size: 2.4, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false })); o.frustumCulled = false; APPR.add(o); return o; };
  return { city: mk(p, c), vil: mk(vil, vc) };
})();
// Wege: 3° (grün, gestrichelt) und geflogen (orange)
// als Röhren, damit sie auch aus Kilometern Entfernung zu sehen sind
function pathTube(color, op) { const m = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: lin(color), transparent: true, opacity: op, depthWrite: false, fog: false })); m.frustumCulled = false; APPR.add(m); return m; }
function setTube(m, pts, r) {
  m.geometry.dispose();
  m.geometry = pts.length > 1 ? new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, 'centripetal'), Math.min(400, pts.length * 3), r, 6, false) : new T.BufferGeometry();
}
const GS_LINE = pathTube('#16a34a', 0.75), FLOWN = pathTube('#e8590c', 0.95), FLOWN_AHEAD = pathTube('#e8590c', 0.3);

/* ---------- Fall ---------- */
const APPR_SET = {
  normal: { slope: 0, width: 45, night: false, black: false, n: 'Normal runway', s: 'Flat, 45 m wide: the picture you know' },
  up: { slope: 2, width: 45, night: false, black: false, n: 'Upsloping runway', s: 'Rises 2 % towards the far end' },
  down: { slope: -2, width: 45, night: false, black: false, n: 'Downsloping runway', s: 'Falls 2 % towards the far end' },
  narrow: { slope: 0, width: 30, night: false, black: false, n: 'Narrow runway', s: '30 m instead of 45 m' },
  wide: { slope: 0, width: 60, night: false, black: false, n: 'Wide runway', s: '60 m instead of 45 m' },
  black: { slope: 0, width: 45, night: true, black: true, n: 'Black hole approach', s: 'Night, no lights before the runway' },
};
const A0 = { d0: 9260, v: 72, aim: R.RW.aim };
function apprOpts() { return { slope: S.slope, width: S.width, black: S.appr === 'black', d0: A0.d0 }; }
function apprT() { return A0.d0 / A0.v + 4; }
// Lage zur Zeit t: Entfernung zur Schwelle, Höhe (ft über der Schwelle), Bahnwinkel
function apprAt(t) {
  const o = apprOpts(), d = Math.max(-150, A0.d0 + 600 - A0.v * t);
  let h = R.apprH(Math.max(0, d), o);
  // nach der Schwelle: Aufsetzen (Höhe über der geneigten Piste)
  if (d < 0) h = Math.max(0, R.apprH(0, o) + d * 0.05) ;
  const h2 = R.apprH(Math.max(0, d - 20), o), gam = Math.atan2((h - h2) * 0.3048, 20) / DEG;
  const gs = (Math.max(0, d) + A0.aim) * Math.tan(3 * DEG) / 0.3048;
  return { d, h, gam, gs, papi: R.papi(Math.max(0, d), h), dev: h - gs };
}
let apprBuilt = '';
function buildAppr() {
  const k = S.slope + '|' + S.width + '|' + S.appr + '|' + (isDark() ? 1 : 0); if (apprBuilt === k) return; apprBuilt = k;
  const s = S.slope, ang = Math.atan(s / 100);
  shapeTerrain(s);
  RWY.rotation.z = ang;
  RUNWAY.scale.set(1, 1, S.width / 45); SHOULDER.scale.set(1, 1, S.width + 30);
  // Lichter
  const pts = [], col = [], big = [], bc = [], W = S.width / 2 + 1.5;
  for (let x = 0; x <= 3000; x += 60) for (const z of [-W, W]) { pts.push(x, 0.6, z); col.push(1, 0.95, 0.8); }
  for (let z = -W; z <= W + 0.1; z += 3) { big.push(0, 0.6, z); bc.push(0.15, 1, 0.35); big.push(3000, 0.6, z); bc.push(1, 0.12, 0.1); }
  for (let x = -900; x < 0; x += 30) for (let j = -2; j <= 2; j++) { big.push(x, 0.8 + (-x) * s / 100 * 0, j * 1.1); bc.push(1, 1, 0.92); }
  for (let j = -7; j <= 7; j++) { big.push(-300, 0.8, j * 2.6); bc.push(1, 1, 0.92); }
  for (let m = 0; m < 900; m += 15) { pts.push(m + 7, 0.3, 0); col.push(1, 1, 1); }
  for (let x = 0; x <= 3000; x += 60) for (const z of [178, 202]) { pts.push(x, 0.5, z); col.push(0.25, 0.45, 1); }
  RLIGHTS.pts.geometry.dispose(); RLIGHTS.pts.geometry = new T.BufferGeometry(); RLIGHTS.pts.geometry.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); RLIGHTS.pts.geometry.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  RLIGHTS.big.geometry.dispose(); RLIGHTS.big.geometry = new T.BufferGeometry(); RLIGHTS.big.geometry.setAttribute('position', new T.Float32BufferAttribute(big, 3)); RLIGHTS.big.geometry.setAttribute('color', new T.Float32BufferAttribute(bc, 3));
  PAPI_G.position.set(R.RW.papi, 0, -(S.width / 2 + 15));
  PAPI_L.forEach((l, i) => l.b.position.set(0, 0.45, -i * 9));
  // Wege
  const o = apprOpts(), gs = [], fl = [];
  for (let d = A0.d0 + 600; d >= 0; d -= 60) { gs.push(V(-d, (d + A0.aim) * Math.tan(3 * DEG), 0)); fl.push(V(-d, R.apprH(d, o) * 0.3048, 0)); }
  gs.push(V(A0.aim, 0, 0));
  APPR._gs = gs; APPR._gsR = 0;
  APPR._fl = fl;
}
const APPR_FOG = new T.FogExp2(0xcfe1f2, 0.000045);
function placeAppr(st) {
  buildAppr();
  const night = S.night || S.appr === 'black', black = S.appr === 'black';
  TERR.m.color.set(black ? '#000000' : night ? '#0c0f14' : '#ffffff'); RUNWAY.material.color.set(night ? '#2a2d33' : '#ffffff'); TERR.m.envMapIntensity = RUNWAY.material.envMapIntensity = night ? 0 : 0.5;
  RLIGHTS.pts.visible = RLIGHTS.big.visible = night;
  PORT.glass.emissive.set(night ? '#7a5a22' : '#000000');
  PORT.ylw.color.copy(lin(night ? '#3a2e08' : '#e8b70e'));
  SHOULDER.material.color.set(night ? '#05070a' : '#7d8a6d');
  for (const m of PORT.mats) { m.color.copy(m._base).multiplyScalar(night ? 0.07 : 1); m.envMapIntensity = night ? 0 : 1; }
  scene.background = night ? (scene._night || (scene._night = new T.Color('#06080d'))) : null;
  // Himmel mit Dunst am Horizont: die Kuppel aus dem Flug wandert mit der Kamera
  if (FSKY.m.parent !== APPR) APPR.add(FSKY.m);
  paintSky(night); FSKY.m.visible = true; FSKY.m.position.copy(camera.position);
  if (FSKY.m.material._imc !== false) { FSKY.m.material.color.set('#ffffff'); FSKY.m.material.vertexColors = true; FSKY.m.material.needsUpdate = true; FSKY.m.material._imc = false; }
  scene.fog = APPR_FOG; APPR_FOG.color.copy(lin(night ? '#0d1424' : '#cfe1f2')); APPR_FOG.density = night ? 0.00003 : 0.000045;
  CITY.city.visible = night; CITY.vil.visible = night && !black;
  // Flugzeug
  const a = st, x = -a.d, y = a.h * 0.3048 + 2.2;
  APPR_AC.position.set(x, y, 0);
  setAtt(APPR_AC, 0, a.gam + 2.5, 0);
  // Weg bis jetzt (durchgezogen) und weiter (gestrichelt)
  const fl = APPR._fl, past = fl.filter(p => p.x <= x), ahead = fl.filter(p => p.x >= x);
  const here = V(x, a.h * 0.3048, 0), pv = S.view !== 'pilot';
  // dick von der Seite (Kilometer weit weg), dünn hinter dem Flugzeug
  const r = S.view === 'side' ? Math.round(Math.max(6, sideD(st) / 1500)) : 0.35;
  if (APPR._gsR !== r) { APPR._gsR = r; setTube(GS_LINE, APPR._gs, r * 0.8); }
  setTube(FLOWN, past.length ? past.filter(p => p.x < x - 20).concat([here]) : [], r);
  setTube(FLOWN_AHEAD, ahead.length ? [here].concat(ahead.filter(p => p.x > x + 20)) : [], r * 0.7);
  GS_LINE.visible = FLOWN.visible = FLOWN_AHEAD.visible = pv;
  // PAPI wie vom Flugzeug aus gesehen
  const w = a.papi;
  PAPI_L.forEach((l, i) => { const white = i < w; const c = white ? '#ffffff' : '#ff2a2a'; l.lamp.material.color.set(c); l.glow.material.color.set(c); l.glow.scale.setScalar(night ? 14 : 9); });
}
// Bild der Piste aus dem Cockpit, zweidimensional: für den Vergleich «so sieht es aus» – «so sieht es gewohnt aus»
function rwyPicture(d, hft, slope, width) {
  // Lochkamera am Auge, Blick auf den Zielpunkt; gibt die vier Ecken in Bildkoordinaten (Grad) zurück
  const h = hft * 0.3048, s = slope / 100, eye = [-d, h, 0], aim = [A0.aim, A0.aim * s, 0];
  const f = [aim[0] - eye[0], aim[1] - eye[1], 0], fl = Math.hypot(f[0], f[1]); f[0] /= fl; f[1] /= fl;
  const up = [-f[1], f[0], 0];
  const prj = (x, z) => { const p = [x - eye[0], x * s - eye[1], z]; const zf = p[0] * f[0] + p[1] * f[1]; return [Math.atan2(p[2], zf) / DEG, Math.atan2(p[0] * up[0] + p[1] * up[1], zf) / DEG]; };
  const W = width / 2;
  return [prj(0, -W), prj(0, W), prj(3000, W), prj(3000, -W)];
}
