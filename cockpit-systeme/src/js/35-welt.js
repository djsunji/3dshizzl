// Die Welt draussen: Himmel, Landschaft mit Bergen im Süden, Flugplatz mit Piste 27 (erfunden, wie in piste/ und startstrecken/),
// Route des FMS, VNAV-Pfad, Gleitweg und die geflogene Bahn. Masse in Metern: x = Ost, y = Höhe über Meer, z = −Nord.
// Das Flugzeug bleibt im Ursprung; die Welt wird jedes Bild um das Flugzeug verschoben (und im Cockpit gedreht).
const WORLD = new T.Group(); WORLD.matrixAutoUpdate = false; scene.add(WORLD);
const FTM = R.FT, GY = R.ELEV * FTM;                    // Bodenhöhe in m
const WP = (E, N, hft) => V(E, hft * FTM, -N);           // Weltpunkt aus E, N (m) und Höhe (ft)

/* ---------- Himmel ---------- */
const SKY = (function () {
  const g = new T.SphereGeometry(190000, 40, 20), n = g.attributes.position.count, col = new Float32Array(n * 3);
  g.setAttribute('color', new T.BufferAttribute(col, 3));
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, depthWrite: false, fog: false, toneMapped: false }));
  m.renderOrder = -10; m.frustumCulled = false; scene.add(m);
  return { m, col, g, k: -1 };
})();
function paintSky(dark) {
  const k = dark ? 1 : 0; if (SKY.k === k) return; SKY.k = k;
  const top = new T.Color(dark ? '#0b1630' : '#2f6fc1'), hor = new T.Color(dark ? '#2a3a5c' : '#c9dcf0'), low = new T.Color(dark ? '#141c2a' : '#9fb3c8');
  const p = SKY.g.attributes.position;
  for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 190000, c = h >= 0 ? hor.clone().lerp(top, Math.pow(h, 0.5)) : hor.clone().lerp(low, Math.min(1, -h * 6)); SKY.col.set([c.r, c.g, c.b].map(x => Math.pow(x, 2.2)), i * 3); }
  SKY.g.attributes.color.needsUpdate = true;
  scene.fog && scene.fog.color.set(dark ? '#25324c' : '#c4d5e8');
}
scene.fog = new T.Fog(0xc4d5e8, 30000, 175000);

/* ---------- Schönwetter-Cumulus: Basis um 7000 ft, weit über dem Anflug ---------- */
const CLOUDS = (function () {
  let sd = 4242; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const list = [];
  for (let i = 0; i < 90; i++) {
    const E = -70000 + rn() * 220000, N = -70000 + rn() * 170000;
    if (Math.abs(N) < 4000 && E > -6000 && E < 26000) continue;     // Anflugschneise frei lassen
    const base = (6600 + rn() * 1400) * FTM, size = 500 + rn() * 900, n = 6 + Math.floor(rn() * 6);
    for (let k = 0; k < n; k++) { const a = rn() * TAU, r = rn() * size * 1.2; list.push([E + Math.cos(a) * r, base + size * (0.15 + rn() * 0.55), -N + Math.sin(a) * r, size * (0.45 + rn() * 0.5)]); }
  }
  // weiche Bäusche statt Kugeln (Dejan 16.12.2026): jeder Buckel aus drei Bäuschen, oben heller
  const puffs = [];
  list.forEach(([x, y, z, s]) => {
    const l = 0.55 + 0.45 * Math.min(1, (y - 6600 * FTM) / 900);
    puffs.push([x, y, z, s * 1.05, l]);
    for (let k = 0; k < 2; k++) { const a = rn() * TAU; puffs.push([x + Math.cos(a) * s * 0.7, y - s * 0.12, z + Math.sin(a) * s * 0.6, s * 0.75, l * 0.85]); }
  });
  const W = makePuffWolken(T, { top: '#ffffff', bottom: '#97a7bd', fogColor: '#c4d5e8', fogDensity: 1.1e-5 });
  W.set(puffs); W.mesh.userData.puffs = W; WORLD.add(W.mesh);
  return W.mesh;
})();

/* ---------- Boden: Karte mit Feldern, Wald, See, Dörfern ---------- */
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function groundTex(size, half, cE, cN) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  const px = (E, N) => [(E - cE + half) / (2 * half) * size, (half - (N - cN)) / (2 * half) * size];
  g.fillStyle = '#7f9a5c'; g.fillRect(0, 0, size, size);
  const fields = ['#8aa765', '#9fb36d', '#a5a46a', '#7b9a58', '#b7ad78', '#6f8f50', '#94a86a'];
  for (let i = 0; i < 2600; i++) { const [x, y] = [rnd() * size, rnd() * size], w = 6 + rnd() * 22, h = 6 + rnd() * 22; g.fillStyle = fields[Math.floor(rnd() * fields.length)]; g.save(); g.translate(x, y); g.rotate((rnd() - 0.5) * 0.6); g.fillRect(-w / 2, -h / 2, w, h); g.restore(); }
  g.fillStyle = '#3f6a3a'; for (let i = 0; i < 260; i++) { const [x, y] = [rnd() * size, rnd() * size]; g.beginPath(); g.ellipse(x, y, 8 + rnd() * 40, 6 + rnd() * 26, rnd() * 3, 0, TAU); g.fill(); }
  // See im Süden, Fluss
  g.fillStyle = '#5b86a8'; { const [x, y] = px(18000, -16000); g.beginPath(); g.ellipse(x, y, size * 0.11, size * 0.03, -0.5, 0, TAU); g.fill(); }
  g.strokeStyle = '#5b86a8'; g.lineWidth = 3; g.beginPath(); { let [x, y] = px(-60000, 22000); g.moveTo(x, y); for (let k = 0; k < 30; k++) { x += size / 30 * 1.1; y += Math.sin(k * 0.7) * 6 + 1.2; g.lineTo(x, y); } } g.stroke();
  // Dörfer und Strassen
  g.fillStyle = '#b9aea0'; for (let i = 0; i < 90; i++) { const [x, y] = [rnd() * size, rnd() * size]; for (let k = 0; k < 14; k++) g.fillRect(x + (rnd() - 0.5) * 18, y + (rnd() - 0.5) * 18, 2.5, 2.5); }
  g.strokeStyle = 'rgba(200,196,186,.8)'; g.lineWidth = 1.2; for (let i = 0; i < 40; i++) { g.beginPath(); g.moveTo(rnd() * size, rnd() * size); g.bezierCurveTo(rnd() * size, rnd() * size, rnd() * size, rnd() * size, rnd() * size, rnd() * size); g.stroke(); }
  // Flugplatzgelände
  g.fillStyle = '#8fae6a'; { const [x0, y0] = px(-3600, 800), [x1, y1] = px(600, -800); g.fillRect(x0, y0, x1 - x0, y1 - y0); }
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
}
const GROUND = new T.Group(); WORLD.add(GROUND);
{
  const half = 45000, cE = 5000, cN = 5000;
  const near = mesh(new T.PlaneGeometry(2 * half, 2 * half), new T.MeshLambertMaterial({ map: groundTex(2048, half, cE, cN) }), GROUND, [cE, GY, -cN], [-Math.PI / 2, 0, 0]);
  near.renderOrder = -5;
  const farT = groundTex(1024, 220000, 0, 0); farT.repeat.set(1, 1);
  const far = mesh(new T.RingGeometry(half * 0.98, 260000, 48, 2), new T.MeshLambertMaterial({ map: farT, color: 0xdde6d0 }), GROUND, [cE, GY - 6, -cN], [-Math.PI / 2, 0, 0]);
  far.renderOrder = -6;
  // Ring-UV: einfach aus der Lage
  { const p = far.geometry.attributes.position, uv = far.geometry.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) / 520000, 0.5 + p.getY(i) / 520000); uv.needsUpdate = true; }
}
// Berge im Süden (Alpen-ähnlich, frei gestaltet) und Hügel im Norden
{
  const mk = (E0, E1, N0, N1, hMax, nx, ny, snow, s0) => {
    seed = s0; const g = new T.PlaneGeometry(E1 - E0, N1 - N0, nx, ny); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position, col = new Float32Array(p.count * 3);
    const ph = [rnd() * 9, rnd() * 9, rnd() * 9, rnd() * 9];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), u = (x + (E1 - E0) / 2) / (E1 - E0), v = (z + (N1 - N0) / 2) / (N1 - N0);
      const edge = Math.sin(Math.PI * clamp(u, 0, 1)) * Math.sin(Math.PI * clamp(v, 0, 1));
      let h = (0.5 + 0.5 * Math.sin(x / 7100 + ph[0]) * Math.cos(z / 5300 + ph[1])) * (0.6 + 0.4 * Math.sin(x / 2300 + ph[2]) * Math.sin(z / 1900 + ph[3]));
      h = Math.pow(Math.max(0, h), 1.6) * hMax * Math.pow(edge, 0.7);
      p.setY(i, h);
      const c = h > snow ? new T.Color('#f2f5f8') : h > snow * 0.6 ? new T.Color('#8a8f93') : new T.Color('#5d7a4a').lerp(new T.Color('#6f6a5e'), h / snow / 0.6);
      col[i * 3] = Math.pow(c.r, 2.2); col[i * 3 + 1] = Math.pow(c.g, 2.2); col[i * 3 + 2] = Math.pow(c.b, 2.2);
    }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals();
    const m = mesh(g, new T.MeshLambertMaterial({ vertexColors: true }), GROUND, [(E0 + E1) / 2, GY - 20, -(N0 + N1) / 2]); return m;
  };
  mk(-140000, 160000, -150000, -60000, 3600, 120, 40, 2500, 11);
  mk(-90000, 40000, 70000, 120000, 900, 60, 24, 5000, 5);
}
/* ---------- Flugplatz: Piste 09/27, Rollweg, Vorfeld, Anflugbefeuerung, PAPI ---------- */
const AIRPORT = new T.Group(); WORLD.add(AIRPORT);
{
  const L = R.RWY.len, Wd = R.RWY.w;
  const c = document.createElement('canvas'); c.width = 128; c.height = 4096; const g = c.getContext('2d');
  g.fillStyle = '#3d4248'; g.fillRect(0, 0, 128, 4096);
  const my = m => m / L * 4096, mx = m => (m + Wd / 2) / Wd * 128;
  g.fillStyle = '#eef0f2';
  for (let k = 0; k < 2; k++) { const y0 = k ? 4096 - my(36) : my(6); for (let i = 0; i < 8; i++) { g.fillRect(mx(-20 + i * 2.6 + (i > 3 ? 4.6 : 0)), y0, mx(-20 + 1.8) - mx(-20), my(30)); } }
  for (let m = 120; m < L - 120; m += 50) g.fillRect(mx(-0.45), my(m), mx(0.45) - mx(-0.45), my(30));
  g.fillRect(mx(-Wd / 2 + 1), 0, mx(-Wd / 2 + 1.9) - mx(-Wd / 2 + 1), 4096); g.fillRect(mx(Wd / 2 - 1.9), 0, mx(Wd / 2 - 1) - mx(Wd / 2 - 1.9), 4096);
  for (const m of [300, 450, 600]) for (const s of [-1, 1]) { g.fillRect(mx(s * 9 - 3), my(m), mx(3) - mx(0), my(22)); g.fillRect(mx(s * 9 - 3), 4096 - my(m + 22), mx(3) - mx(0), my(22)); }
  for (const s of [-1, 1]) { g.fillRect(mx(s * 9 - 5), my(400), mx(5) - mx(-1), my(45)); g.fillRect(mx(s * 9 - 5), 4096 - my(445), mx(5) - mx(-1), my(45)); }
  g.save(); g.font = 'bold 120px Arial'; g.textAlign = 'center'; g.translate(64, my(70)); g.scale(0.45, 1.6); g.fillText('27', 0, 0); g.restore();
  g.save(); g.font = 'bold 120px Arial'; g.textAlign = 'center'; g.translate(64, 4096 - my(70)); g.rotate(Math.PI); g.scale(0.45, 1.6); g.fillText('09', 0, 0); g.restore();
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
  // Piste: Streifen von E = 0 (Schwelle 27, Osten) nach E = −3000; Textur oben = Osten
  const rw = mesh(new T.PlaneGeometry(Wd, L), new T.MeshLambertMaterial({ map: t, polygonOffset: true, polygonOffsetFactor: -2 }), AIRPORT, [-L / 2, GY + 0.3, 0], [-Math.PI / 2, 0, -Math.PI / 2]);
  rw.renderOrder = -4;
  const asph = new T.MeshLambertMaterial({ color: lin('#5a5f66'), polygonOffset: true, polygonOffsetFactor: -1 });
  mesh(new T.PlaneGeometry(L - 200, 23), asph, AIRPORT, [-L / 2, GY + 0.2, -190], [-Math.PI / 2, 0, 0]);
  for (const E of [-200, -1500, -2800]) mesh(new T.PlaneGeometry(23, 170), asph, AIRPORT, [E, GY + 0.2, -100], [-Math.PI / 2, 0, 0]);
  mesh(new T.PlaneGeometry(900, 220), asph, AIRPORT, [-1500, GY + 0.2, -400], [-Math.PI / 2, 0, 0]);
  const bld = mStd('#d8dde3', { roughness: 0.8 }), glassB = mStd('#5f7d99', { roughness: 0.2, metalness: 0.6 });
  mesh(new T.BoxGeometry(600, 18, 60), bld, AIRPORT, [-1500, GY + 9, -560]); mesh(new T.BoxGeometry(600, 4, 62), glassB, AIRPORT, [-1500, GY + 14, -560]);
  mesh(new T.CylinderGeometry(6, 8, 40, 12), bld, AIRPORT, [-1050, GY + 20, -540]); mesh(new T.CylinderGeometry(11, 9, 7, 12), glassB, AIRPORT, [-1050, GY + 43, -540]);
  for (const E of [-2400, -2200]) mesh(new T.BoxGeometry(150, 26, 90), mStd('#b9c2cc', { roughness: 0.7 }), AIRPORT, [E, GY + 13, -560]);
  // Anflugbefeuerung 900 m (Barretten), PAPI links
  const lite = new T.MeshBasicMaterial({ color: lin('#fff6d8'), toneMapped: false }), red = new T.MeshBasicMaterial({ color: lin('#ff4b4b'), toneMapped: false });
  for (let m = 30; m <= 900; m += 30) { mesh(new T.BoxGeometry(1.2, 1.2, m % 300 === 0 ? 30 : 4.2), lite, AIRPORT, [m, GY + 1, 0]); }
  for (let i = 0; i < 4; i++) mesh(new T.BoxGeometry(2, 1.5, 2), i < 2 ? red : lite, AIRPORT, [-320, GY + 1, 30 + i * 10]);
  // Localizer am Westende, Gleitwegsender
  const ant = mStd('#d6dbe0', { metalness: 0.5, roughness: 0.4 });
  for (let i = -6; i <= 6; i++) mesh(new T.BoxGeometry(0.3, 3, 0.3), ant, AIRPORT, [R.LLZ.E, GY + 1.5, i * 4]);
  mesh(new T.BoxGeometry(0.4, 12, 0.4), ant, AIRPORT, [R.GSA.E, GY + 6, -R.GSA.N]);
}
/* ---------- Gleitweg und Anflugachse ---------- */
const ILS = new T.Group(); WORLD.add(ILS);
{
  const d1 = 20000, tg = Math.tan(R.RWY.gs * DEG), half = Math.tan(2.5 * DEG);
  const a = WP(-300, 0, R.ELEV), b = WP(d1, d1 * half, R.ELEV + (d1 + 300) * tg / FTM), c = WP(d1, -d1 * half, R.ELEV + (d1 + 300) * tg / FTM);
  const g = new T.BufferGeometry().setFromPoints([a, b, c]); g.computeVertexNormals();
  mesh(g, new T.MeshBasicMaterial({ color: lin('#3ee07a'), transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false, fog: false }), ILS);
  const ln = new T.Line(new T.BufferGeometry().setFromPoints([WP(-300, 0, R.ELEV + 2), WP(d1, 0, R.ELEV + (d1 + 300) * tg / FTM)]), new T.LineBasicMaterial({ color: lin('#3ee07a'), fog: false }));
  ILS.add(ln);
  const cl = new T.Line(new T.BufferGeometry().setFromPoints([WP(0, 0, R.ELEV + 1), WP(d1, 0, R.ELEV + 1)]), new T.LineDashedMaterial({ color: 0xffffff, dashSize: 300, gapSize: 200, fog: false })); cl.computeLineDistances(); ILS.add(cl);
}
/* ---------- Route, VNAV-Pfad, Wegpunkte ---------- */
const ROUTE = new T.Group(); WORLD.add(ROUTE);
const RTL = {};
function buildRoute(rt) {
  while (ROUTE.children.length) { const o = ROUTE.children.pop(); o.geometry && o.geometry.dispose(); }
  RTL.rt = rt; if (!rt) return;
  const magM = new T.LineBasicMaterial({ color: lin('#ff4fd8'), fog: false }), wht = new T.LineBasicMaterial({ color: lin('#ffffff'), transparent: true, opacity: 0.6, fog: false });
  // Bahn am Boden
  ROUTE.add(new T.Line(new T.BufferGeometry().setFromPoints(rt.w.map(w => WP(w.E, w.N, R.ELEV + 30))), magM));
  // VNAV-Pfad (nur für die Ankunft)
  if (rt.id === 'arr') {
    const pts = []; for (let s = 0; s <= rt.len; s += 1000) { let k = 1; while (k < rt.w.length - 1 && rt.w[k].s < s) k++; const a = rt.w[k - 1], b = rt.w[k], u = clamp((s - a.s) / Math.max(1, b.s - a.s), 0, 1); pts.push(WP(a.E + (b.E - a.E) * u, a.N + (b.N - a.N) * u, R.vnavPath(rt, s, 15000))); }
    const l = new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineDashedMaterial({ color: lin('#ff4fd8'), dashSize: 600, gapSize: 300, fog: false })); l.computeLineDistances(); ROUTE.add(l);
  }
  // Wegpunkte: Stange vom Boden zur Beschränkung
  for (const w of rt.w) { if (w.n === 'RW27') continue; const top = w.alt || 9000; ROUTE.add(new T.Line(new T.BufferGeometry().setFromPoints([WP(w.E, w.N, R.ELEV), WP(w.E, w.N, top)]), wht)); }
}
/* ---------- Geflogene Bahn ---------- */
const TRAIL = (function () {
  const n = 4000, g = new T.BufferGeometry(), pos = new Float32Array(n * 3); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setDrawRange(0, 0);
  const line = new T.Line(g, new T.LineBasicMaterial({ color: lin('#ffd23f'), fog: false })); line.frustumCulled = false; WORLD.add(line);
  const g2 = g.clone(); const fut = new T.Line(g2, new T.LineDashedMaterial({ color: lin('#ffffff'), transparent: true, opacity: 0.45, dashSize: 200, gapSize: 160, fog: false })); fut.frustumCulled = false; WORLD.add(fut);
  return { n, g, line, fut, pos, run: null };
})();
function setTrail(run) {
  TRAIL.run = run; const n = Math.min(TRAIL.n, run.length);
  for (let i = 0; i < n; i++) { const s = run[i]; TRAIL.pos.set([s.E, s.h * FTM, -s.N], i * 3); }
  TRAIL.g.attributes.position.needsUpdate = true;
  TRAIL.fut.geometry.dispose(); TRAIL.fut.geometry = TRAIL.g.clone(); TRAIL.fut.computeLineDistances(); TRAIL.n2 = n;
}
function placeTrail(t) { if (!TRAIL.run) return; const i = Math.min(TRAIL.n2, Math.floor(t / 0.5) + 1); TRAIL.g.setDrawRange(0, i); TRAIL.fut.geometry.setDrawRange(Math.max(0, i - 1), TRAIL.n2); }

/* ---------- Welt zum Flugzeug stellen ---------- */
const _wm = new T.Matrix4(), _tm = new T.Matrix4(), _qa = new T.Quaternion(), _eu = new T.Euler();
// Lage des Flugzeugs: Kurs ψ, Längsneigung θ, Querneigung φ (Grad) → Quaternion (Nase = +x des Modells)
function attQuat(hdg, pitch, bank, out) { _eu.set(bank * DEG, (90 - hdg) * DEG, pitch * DEG, 'YZX'); return (out || new T.Quaternion()).setFromEuler(_eu); }
// inCk: im Cockpit (Welt dreht sich, Flugzeug steht); sonst dreht das Flugzeug und die Welt wird nur verschoben
function placeWorld(p, inCk, hFt) {
  const h = (hFt !== undefined ? hFt : p.h) * FTM;
  _tm.makeTranslation(-p.E, -h, p.N);
  attQuat(p.hdg, p.pitch, p.bank, _qa);
  if (inCk) { _wm.makeRotationFromQuaternion(_qa.clone().invert()).multiply(_tm); ACP.quaternion.identity(); SKY.m.quaternion.copy(_qa).invert(); }
  else { _wm.copy(_tm); ACP.quaternion.copy(_qa); SKY.m.quaternion.identity(); }
  WORLD.matrix.copy(_wm); WORLD.matrixWorldNeedsUpdate = true;
}
// Weltpunkt → Bild (für Beschriftungen)
const worldToScene = v => v.clone().applyMatrix4(WORLD.matrix);
