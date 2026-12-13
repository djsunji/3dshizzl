// Teil «Ice»: Flügelschnitt (Joukowski-Profil) in einer Wolke. Unterkühlte Tropfen fliegen auf ihren Bahnen an,
// treffen die Nase und lassen Eis wachsen: Raueis, Klareis mit Hörnern, Mischeis, SLD-Eis hinter dem geschützten Teil, Reif.
const GI = new T.Group(); scene.add(GI);
const CH = 2.4, SPN = 3.2, AOA = 4;                 // Profiltiefe, Länge des Schnitts (m), Anstellwinkel (°)
const X0 = -0.35 * CH;                              // Nase bei x = X0
const PX = xn => X0 + xn * CH, PY = yn => yn * CH;  // Profilkoordinaten → Bild
const PROT = [-0.085, 0.055];                       // geschützter Teil (Bogenlänge in Profiltiefen): unten, oben

/* ---------- Flügelschnitt ---------- */
const foilShape = new T.Shape(FOIL.P.map(p => new T.Vector2(PX(p[0]), PY(p[1]))));
const foilGeo = new T.ExtrudeGeometry(foilShape, { depth: SPN, bevelEnabled: false, curveSegments: 1, steps: 1 });
foilGeo.translate(0, 0, -SPN / 2); foilGeo.computeVertexNormals();
const WING_PAINT = mStd('#aab5c3', { roughness: 0.36, metalness: 0.4 });
// Schnittfläche: echter Aufbau eines Flügels (Haut, Vorder- und Hinterholm mit Gurten, Stringer, Heissluftrohr in der Nase)
function capTex() {
  const W = 2048, Hh = 512, { c, g, t } = canvasTex(W, Hh);
  const X = xn => xn * W, Y = yn => (0.5 - 4 * yn) * Hh;
  const up = xn => { let b = -9; FOIL.P.forEach(p => { if (Math.abs(p[0] - xn) < 0.006) b = Math.max(b, p[1]); }); return b; };
  const lo = xn => { let b = 9; FOIL.P.forEach(p => { if (Math.abs(p[0] - xn) < 0.006) b = Math.min(b, p[1]); }); return b; };
  g.fillStyle = '#20262e'; g.fillRect(0, 0, W, Hh);
  g.beginPath(); FOIL.P.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.closePath();
  g.save(); g.clip();
  // Innenraum: dunkel, nach hinten heller (Licht durch die Holme), Kasten zwischen den Holmen leicht bläulich (Tank)
  const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#2b323c'); gr.addColorStop(0.5, '#353e4a'); gr.addColorStop(1, '#2a3038'); g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
  g.fillStyle = 'rgba(70,110,160,0.16)'; g.fillRect(X(0.18), 0, X(0.62) - X(0.18), Hh);
  // Haut: breiter Rand innen an der Kontur
  g.strokeStyle = '#c9d1db'; g.lineWidth = 14; g.stroke();
  g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 2; g.stroke();
  // Holme mit Gurten
  for (const [xs, w] of [[0.18, 9], [0.62, 7]]) {
    const yu = Y(up(xs)), yl = Y(lo(xs));
    g.fillStyle = '#b5bec9'; g.fillRect(X(xs) - w / 2, yu, w, yl - yu);
    g.fillRect(X(xs) - 34, yu + 4, 68, 8); g.fillRect(X(xs) - 34, yl - 12, 68, 8);
    g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(X(xs) - w / 2, yu, 2, yl - yu);
  }
  // Stringer (Z-Profile) an Ober- und Unterhaut
  g.fillStyle = '#aeb8c4';
  for (let xs = 0.24; xs < 0.6; xs += 0.045) { const yu = Y(up(xs)) + 6, yl = Y(lo(xs)) - 6; g.fillRect(X(xs) - 3, yu, 6, 20); g.fillRect(X(xs) - 3, yu + 17, 14, 5); g.fillRect(X(xs) - 3, yl - 20, 6, 20); g.fillRect(X(xs) - 3, yl - 22, 14, 5); }
  for (let xs = 0.66; xs < 0.88; xs += 0.06) { const yu = Y(up(xs)) + 6, yl = Y(lo(xs)) - 6; if (yl - yu > 40) { g.fillRect(X(xs) - 3, yu, 6, 14); g.fillRect(X(xs) - 3, yl - 14, 6, 14); } }
  // Nase: Heissluftrohr (Piccolo) mit Halter
  const tx = X(0.045), ty = Y(0.004);
  g.fillStyle = '#9aa4b0'; g.fillRect(tx - 3, ty, 6, Y(lo(0.045)) - ty - 6);
  g.beginPath(); g.arc(tx, ty, 17, 0, Math.PI * 2); g.fillStyle = '#c27a48'; g.fill(); g.beginPath(); g.arc(tx, ty, 11, 0, Math.PI * 2); g.fillStyle = '#3a2418'; g.fill();
  // Nasenrippe angedeutet (Wand zwischen Nase und Holm, mit Erleichterungsloch)
  g.restore();
  t.repeat.set(1 / CH, 4 / CH); t.offset.set(-X0 / CH, 0.5); t.needsUpdate = true; return t;
}
const CAP_MAT = new T.MeshStandardMaterial({ map: capTex(), roughness: 0.62, metalness: 0.25 });
const foilMesh = mesh(foilGeo, [CAP_MAT, WING_PAINT], GI);
// Nietreihen und Blechstösse auf der Haut (feine Linien)
{
  const pts = [], P = FOIL.P, off = 0.0016, onS = (xn, upper) => { let best = null; P.forEach(p => { if ((upper ? p[1] >= 0 || p[0] > 0.98 : p[1] < 0.01) && Math.abs(p[0] - xn) < 0.012 && (!best || Math.abs(p[0] - xn) < Math.abs(best[0] - xn))) best = p; }); return best; };
  const spanLine = (xn, upper) => { const p = onS(xn, upper); if (!p) return; const sg = upper ? 1 : -1; for (let z = -SPN / 2 + 0.01; z < SPN / 2 - 0.02; z += 0.05) pts.push(V(PX(p[0]), PY(p[1]) + sg * off, z), V(PX(p[0]), PY(p[1]) + sg * off, z + 0.022)); };
  [0.12, 0.18, 0.62].forEach(x => { spanLine(x, true); spanLine(x, false); });
  // Rippenstösse quer über das Profil
  for (const z of [-0.9, 0.2, 1.3]) { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if (a[0] < 0.1 || b[0] < 0.1) continue; const na = a[1] >= 0 ? 1 : -1; pts.push(V(PX(a[0]), PY(a[1]) + na * off, z), V(PX(b[0]), PY(b[1]) + na * off, z)); } }
  const rivM = new T.LineBasicMaterial({ color: 0x5d6978, transparent: true, opacity: 0.55 });
  const riv = new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), rivM); GI.add(riv);
  themeHooks.push(d => { rivM.color.set(d ? '#3d4756' : '#5d6978'); });
}
// Heissluftrohr in der Schnittfläche glüht, wenn die Heizung läuft
const picGlow = mesh(new T.CircleGeometry(0.0125, 24), new T.MeshBasicMaterial({ color: lin('#ff7a2c'), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }), GI, [PX(0.045), PY(0.004), SPN / 2 + 0.003]);
// Rumpfwand und Holm der Andeutung halber (eine Wand, aus der der Schnitt kommt)
const wall = mesh(new T.BoxGeometry(CH * 1.25, CH * 0.9, 0.06), mStd('#b8c1cc', { roughness: 0.6, metalness: 0.2 }), GI, [PX(0.45), 0, -SPN / 2 - 0.03]);
wall.visible = false;

/* ---------- geschützter Teil (beheizt oder Gummimatte) ---------- */
function bandGeo(s0, s1, off, zs) {
  const n = 40, rings = [];
  for (let j = 0; j <= 1; j++) { const z = (j ? 1 : -1) * zs; const r = []; for (let i = 0; i <= n; i++) { const p = foilAt(lerp(s0, s1, i / n)); r.push(V(PX(p.x) + p.nx * off, PY(p.y) + p.ny * off, z)); } rings.push(r); }
  const pos = [], idx = []; rings.forEach(r => r.forEach(p => pos.push(p.x, p.y, p.z)));
  for (let i = 0; i < n; i++) { const a = i, b = i + 1, c = n + 1 + i, d = n + 2 + i; idx.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const heatMat = new T.MeshStandardMaterial({ color: lin('#ff7a3c'), emissive: lin('#ff4a14'), emissiveIntensity: 0.5, roughness: 0.5, transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false });
const heatBand = mesh(bandGeo(PROT[0], PROT[1], 0.003, SPN / 2 - 0.004), heatMat, GI);
heatBand.visible = false;

/* ---------- Wolkenfetzen ziehen hinter dem Schnitt vorbei (Fahrtgefühl) ---------- */
const WISPM = new T.SpriteMaterial({ map: cloudTex(8), color: 0xf4f6f9, transparent: true, opacity: 0.6, depthWrite: false, fog: false });
const WISPS = []; { const r = rng(61); for (let i = 0; i < 46; i++) { const sp = new T.Sprite(WISPM); const sc = 1.6 + r() * 3.8; sp.scale.set(sc * 1.5, sc * 0.75, 1); sp.position.set(-9 + r() * 18, -3.2 + r() * 6.4, -2.5 - r() * 12); GI.add(sp); WISPS.push(sp); } }
function wispPlace(dt) { const show = S.mode === 'ice' && S.cloud !== 'frost'; WISPS.forEach(p => { p.visible = show; if (show && S.play) { p.position.x += dt * (0.8 + S.kt / 160) * (1.2 - p.position.z * 0.05); if (p.position.x > 9) p.position.x -= 18; } }); }
themeHooks.push(d => { WISPM.color.set(d ? '#4a5568' : '#f4f6f9'); WISPM.opacity = d ? 0.45 : 0.6; });

/* ---------- Tropfen und Bahnen ---------- */
let DROP = null, dropKey = '';
function dropCompute() {
  const c = CLOUDS[S.cloud], key = S.cloud + '|' + S.kt;
  if (key === dropKey) return; dropKey = key;
  DROP = S.cloud === 'frost' ? null : droplets(c.d, S.kt * 0.5144, CH, AOA, 41);
  if (DROP) {
    // langsam zeigen: die Bahn bis zur Nase dauert etwa 2,4 s
    const tl = DROP.out.map(o => { const p = o.pts.find(q => q[0] > 0) || o.pts[o.pts.length - 1]; return p[2]; }).sort((a, b) => a - b)[Math.floor(DROP.out.length / 2)] || 0.02;
    DROP.slow = 2.4 / tl;
  }
  dropReset(); iceDirty = true;
}
const ND = 520, dropGeo = new T.SphereGeometry(1, 12, 8);
const dropMat = new T.MeshStandardMaterial({ color: lin('#3d9bff'), emissive: lin('#1f6fd8'), emissiveIntensity: 0.45, roughness: 0.25, metalness: 0, envMapIntensity: 1.2, transparent: true, opacity: 0.9 });
const dropIM = new T.InstancedMesh(dropGeo, dropMat, ND); dropIM.instanceMatrix.setUsage(T.DynamicDrawUsage); dropIM.frustumCulled = false; GI.add(dropIM);
dropIM.instanceColor = new T.InstancedBufferAttribute(new Float32Array(ND * 3).fill(1), 3);
const DR = []; const drng = rng(7);
function dropReset() { DR.length = 0; for (let i = 0; i < ND; i++) DR.push({ k: 0, z: 0, ph: drng(), age: -drng() * 3, born: true }); DR.forEach(d => spawnDrop(d, true)); }
function spawnDrop(d, first) {
  if (!DROP) return;
  // Treffer etwas öfter wählen, damit man das Aufschlagen sieht
  const out = DROP.out, hitK = out.map((o, i) => o.hit !== null ? i : -1).filter(i => i >= 0);
  d.k = hitK.length && drng() < 0.55 ? hitK[Math.floor(drng() * hitK.length)] : Math.floor(drng() * out.length);
  d.z = (drng() * 2 - 1) * (SPN / 2 - 0.06); d.age = first ? -drng() * 3.2 : -drng() * 0.4; d.jit = (drng() - 0.5) * 0.012;
}
const ZA = new T.Vector3(0, 0, 1), _m4 = new T.Matrix4(), _q = new T.Quaternion(), _s = new T.Vector3(), _p = new T.Vector3(), _c = new T.Color();
function dropRadius() { const d = CLOUDS[S.cloud].d; return d > 800 ? 0.028 : d > 100 ? 0.02 : d > 25 ? 0.013 : 0.0095; }
function trajAt(o, tph) {
  const P = o.pts; if (tph <= P[0][2]) return P[0];
  for (let i = 1; i < P.length; i++) if (P[i][2] >= tph) { const a = P[i - 1], b = P[i], u = (tph - a[2]) / (b[2] - a[2] || 1); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, tph]; }
  return null;
}
function dropPlace(dt) {
  const on = S.mode === 'ice' && S.flow && DROP && iceNow.k !== 'none' || (S.mode === 'ice' && S.flow && DROP && S.oat > 0);
  dropIM.visible = !!(S.mode === 'ice' && S.flow && DROP);
  if (!dropIM.visible) return;
  const r = dropRadius(), cold = S.oat <= 0, type = iceNow.k;
  dropMat.color.set(cold ? '#4aa3ff' : '#5fc0ff').convertSRGBToLinear();
  for (let i = 0; i < ND; i++) {
    const d = DR[i]; if (S.play) d.age += dt;
    const o = DROP.out[d.k]; let x, y, sc = r, col = null;
    if (d.age < 0) { _s.set(0, 0, 0); _m4.compose(_p.set(0, -99, 0), _q, _s); dropIM.setMatrixAt(i, _m4); continue; }
    const tph = d.age / DROP.slow, last = o.pts[o.pts.length - 1];
    let p = trajAt(o, tph);
    let ang = 0, str = 1;
    if (p) { x = p[0]; y = p[1]; if (x > 1.7) { spawnDrop(d); continue; } const p2 = trajAt(o, tph + 0.0015) || p; ang = Math.atan2(p2[1] - p[1], p2[0] - p[0]); str = 2.2; }
    else if (o.hit !== null) {
      // aufgeschlagen: sofort gefroren (weiss) oder läuft als Wasser nach hinten (Klareis)
      const u = (tph - last[2]) * DROP.slow;
      const run = (type === 'clear' || type === 'mixed') && !(S.heat && o.hit > PROT[0] && o.hit < PROT[1] && type !== 'clear') ? (type === 'clear' ? 0.05 : 0.018) : 0;
      const heated = S.heat && o.hit > PROT[0] && o.hit < PROT[1];
      const sh = o.hit + Math.sign(o.hit || -1) * (heated ? 0.075 : run) * smooth(u, 0, 0.9);
      const q = foilAt(sh); x = q.x + q.nx * 0.004; y = q.y + q.ny * 0.004;
      sc = r * (type === 'none' ? 0.8 : 0.7) * (1 - smooth(u, 0.6, 1.3));
      col = type === 'none' || heated ? null : '#ffffff';
      if (u > 1.3) { spawnDrop(d); continue; }
    } else { spawnDrop(d); continue; }
    _p.set(PX(x), PY(y) + d.jit, d.z); _s.set(sc * str, sc, sc); _q.setFromAxisAngle(ZA, ang); _m4.compose(_p, _q, _s); dropIM.setMatrixAt(i, _m4);
    _c.set(col || (cold ? '#8cc6ff' : '#9fdcff')); if (!col) _c.setRGB(1, 1, 1); else _c.setRGB(2.2, 2.2, 2.4);
    dropIM.setColorAt(i, _c);
  }
  dropIM.instanceMatrix.needsUpdate = true; dropIM.instanceColor.needsUpdate = true;
}
// Luftströmung: einige Stromlinien an der vorderen Schnittfläche (wie Tropfen ohne Masse)
const airLines = group(GI); let airKey = '';
function airBuild() {
  if (airKey === String(S.kt)) return; airKey = String(S.kt);
  while (airLines.children.length) { const c = airLines.children.pop(); c.geometry.dispose(); }
  const al = AOA * DEG, mat = new T.LineDashedMaterial({ color: lin('#9cc8ff'), dashSize: 0.06, gapSize: 0.05, transparent: true, opacity: 0.85 });
  // Startpunkte: gleichmässig über die Höhe, durch die Staustromlinie
  const base = droplets(1, S.kt * 0.5144, CH, AOA, 9);
  const ys = []; for (let k = -6; k <= 6; k++) ys.push(k);
  for (const k of ys) {
    let x = -5.5, y = base.out[0].pts[0][1] * JK.c + 0 + k * 0.11 + (k === 0 ? 0 : 0); const pts = [];
    // Startpunkt am Rand: aus der Staustromlinie abgeleitet
    y = (() => { let xx = JK.xmin - 0.04, yy = FOIL.P[FOIL.iL][1] * JK.c; for (let i = 0; i < 20000 && xx > -5.5; i++) { const [u, v] = airVel(cx(xx, yy), al), l = Math.hypot(u, v) || 1; xx -= u / l * 0.004; yy -= v / l * 0.004; } return yy; })() + k * 0.12 + (k === 0 ? 0.004 : 0);
    for (let i = 0; i < 3000 && x < JK.xmax + 2.2; i++) {
      const [u, v] = airVel(cx(x, y), al), l = Math.hypot(u, v) || 1; x += u / l * 0.01; y += v / l * 0.01;
      if (inFoil(x, y)) break;
      if (i % 4 === 0) pts.push(V(PX((x - JK.xmin) / JK.c), PY(y / JK.c), SPN / 2 + 0.03));
    }
    if (pts.length > 2) { const ln = new T.Line(new T.BufferGeometry().setFromPoints(pts), mat); ln.computeLineDistances(); airLines.add(ln); }
  }
}

/* ---------- Eis ---------- */
let iceNow = { k: 'none' }, iceRateNow = 0, iceMm = 0, iceDirty = true, iceMeshI = null, frostIM = null;
const bInterp = s => { if (!DROP || !DROP.beta.length) return 0; const B = DROP.beta; if (s <= B[0].s) return B[0].b * smooth(s, B[0].s - 0.004, B[0].s); if (s >= B[B.length - 1].s) return B[B.length - 1].b * (1 - smooth(s, B[B.length - 1].s, B[B.length - 1].s + 0.004)); for (let i = 1; i < B.length; i++) if (B[i].s >= s) { const u = (s - B[i - 1].s) / (B[i].s - B[i - 1].s || 1); return B[i - 1].b + (B[i].b - B[i - 1].b) * u; } return 0; };
const nzI = noise1(11), nzI2 = noise1(23), nzR = noise1(41);
// Dicke und Wuchsrichtung des Eises an der Stelle s, für Dicke H (m) an der Nase
function iceProfile(type, H, sld, heat) {
  const lim = DROP ? DROP.lim : [0, 0], bmax = DROP ? Math.max(0.05, ...DROP.beta.map(b => b.b)) : 1;
  const flow = [-Math.cos(AOA * DEG), -Math.sin(AOA * DEG)];
  const span = Math.max(Math.abs(lim[0]), Math.abs(lim[1]), 0.012);
  const sh = Math.max(0.011, Math.min(0.045, span * 0.55));
  const prot = s => heat && s > PROT[0] && s < PROT[1];
  return s => {
    const b = bInterp(s) / bmax;
    let th = 0, fw = 0, out = 0;
    if (type === 'rime') { th = H * Math.pow(b, 0.85); fw = 0.62; }
    else if (type === 'clear' || type === 'mixed') {
      const wide = Math.exp(-Math.pow(s / (span * 1.5 + 0.01), 2)), horn = Math.exp(-Math.pow((Math.abs(s) - sh) / (sh * 0.42), 2)) * (s > 0 ? 1 : 0.8);
      if (type === 'clear') { th = H * (0.38 * wide + 0.95 * horn); fw = 0.12; out = 0.55; }
      else { th = H * (0.55 * Math.pow(b, 0.8) + 0.5 * horn); fw = 0.35; out = 0.25; }
      if (sld) th = H * (0.18 + 0.75 * Math.pow(b, 0.6)) * (s < lim[0] - 0.01 || s > lim[1] + 0.01 ? 0 : 1) + H * 0.6 * horn;
    }
    if (heat) {
      if (prot(s)) th = 0;
      // Rücklauf: Wasser aus dem beheizten Teil gefriert dahinter als Wulst
      const rb = type === 'rime' ? 0 : (sld ? 0.75 : type === 'clear' ? 0.32 : 0.18);
      th += H * rb * (Math.exp(-Math.pow((s - PROT[1] - 0.012) / 0.009, 2)) + 0.8 * Math.exp(-Math.pow((s - PROT[0] + 0.014) / 0.011, 2)));
    }
    return { th, fw, out };
  };
}
function buildIceGeo(type, H, sld, heat) {
  const prof = iceProfile(type, H, sld, heat);
  const lim = DROP ? DROP.lim : [0, 0];
  const s0 = Math.max(sBot() + 0.01, Math.min(lim[0], PROT[0]) - 0.05), s1 = Math.min(sTop() - 0.01, Math.max(lim[1], PROT[1]) + 0.05);
  const NS = 150, NZ = 56, rough = type === 'rime' ? 0.2 : type === 'mixed' ? 0.12 : 0.05;
  const ss = []; for (let i = 0; i <= NS; i++) { const u = i / NS; ss.push(s0 + (s1 - s0) * (0.5 - 0.5 * Math.cos(u * Math.PI))); }
  const base = ss.map(s => ({ s, p: foilAt(s), q: prof(s) }));
  const flow = [-Math.cos(AOA * DEG), -Math.sin(AOA * DEG)];
  const pos = [], col = [], idx = [], ring = NS * 2 + 2, rr = rng(5);
  for (let j = 0; j <= NZ; j++) {
    const z = -SPN / 2 + 0.002 + (SPN - 0.004) * j / NZ, zf = 1 + 0.22 * nzI(z * 3.1) + 0.1 * nzI2(z * 9.7);
    // aussen von unten nach oben
    for (const b of base) {
      const { p, q } = b; let th = q.th * zf;
      if (rough) th *= 1 + rough * (nzR(b.s * 260 + z * 37) * 0.7 + (rr() - 0.5) * 0.6);
      // Wuchsrichtung: Normale, zur Anströmung hin (Raueis) oder nach aussen gekippt (Hörner)
      let dx = p.nx * (1 - q.fw) + flow[0] * q.fw, dy = p.ny * (1 - q.fw) + flow[1] * q.fw;
      if (q.out) { const sg = Math.sign(b.s || 1); dx += -p.ny * sg * q.out * 0 + p.nx * 0; dy += sg * q.out * 0.6; }
      const l = Math.hypot(dx, dy) || 1; th = Math.max(th, 0.0002);
      pos.push(PX(p.x) + dx / l * th, PY(p.y) + dy / l * th, z);
      const g = type === 'clear' ? 0.92 + 0.08 * rr() : 0.86 + 0.14 * rr(); col.push(g, g, Math.min(1, g + 0.03));
    }
    // innen zurück (knapp unter der Haut)
    for (let i = base.length - 1; i >= 0; i--) { const { p } = base[i]; pos.push(PX(p.x) - p.nx * 0.0008, PY(p.y) - p.ny * 0.0008, z); col.push(0.8, 0.85, 0.9); }
  }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < ring - 1; i++) { const a = j * ring + i, b = a + 1, c = a + ring, d = c + 1; idx.push(a, c, b, b, c, d); }
  // Enden zu
  const cap = (j, flip) => { const o = j * ring, pts = []; for (let i = 0; i < ring; i++) pts.push(new T.Vector2(pos[(o + i) * 3], pos[(o + i) * 3 + 1])); try { const tri = T.ShapeUtils.triangulateShape(pts, []); tri.forEach(t => flip ? idx.push(o + t[0], o + t[2], o + t[1]) : idx.push(o + t[0], o + t[1], o + t[2])); } catch (e) { } };
  cap(0, true); cap(NZ, false);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// Reif: feine Kristalle auf der ganzen Oberseite
const NF = 2600, frostGeo = new T.PlaneGeometry(1, 1); frostGeo.translate(0, 0.5, 0);
frostIM = new T.InstancedMesh(frostGeo, new T.MeshStandardMaterial({ color: lin('#f7fbff'), roughness: 0.7, side: T.DoubleSide, emissive: lin('#4a5c70'), emissiveIntensity: 0.25 }), NF);
frostIM.visible = false; GI.add(frostIM);
const FROST = []; { const r = rng(19), st = sTop(); for (let i = 0; i < NF; i++) FROST.push({ s: 0.004 + r() * (st - 0.02), z: (r() * 2 - 1) * (SPN / 2 - 0.01), a: r() * TAU, t: r() * 0.6 - 0.3, h: 0.5 + r() }); }
const frostLayer = mesh(new T.BufferGeometry(), M.frost, GI); frostLayer.visible = false;
function frostPlace(H) {
  frostIM.visible = frostLayer.visible = H > 0.00005;
  if (!frostIM.visible) return;
  for (let i = 0; i < NF; i++) {
    const f = FROST[i], p = foilAt(f.s), n = V(p.nx, p.ny, 0);
    _q.setFromUnitVectors(V(0, 1, 0), n.add(V(Math.sin(f.a) * 0.6, 0, Math.cos(f.a) * 0.6)).normalize());
    _s.set(0.006 + H * 1.2, H * 2.2 * f.h, 0.004); _m4.compose(_p.set(PX(p.x), PY(p.y), f.z), _q, _s); frostIM.setMatrixAt(i, _m4);
  }
  frostIM.instanceMatrix.needsUpdate = true;
  const g = bandGeo(0.0, sTop() - 0.01, H * 0.5, SPN / 2 - 0.004); frostLayer.geometry.dispose(); frostLayer.geometry = g;
}
const iceMesh = mesh(new T.BufferGeometry(), M.rime, GI); iceMesh.renderOrder = 2;
function iceUpdate(force) {
  dropCompute();
  iceNow = iceType(S.cloud, S.oat, S.kt); iceRateNow = DROP ? iceRate(S.cloud, S.oat, S.kt, Math.max(0.05, ...DROP.beta.map(b => b.b))) : iceRate(S.cloud, S.oat, S.kt, 1);
  const mins = S.t * ICE_MIN_PER_S; iceMm = iceRateNow * mins;
  const key = [iceNow.k, S.heat, Math.round(iceMm * 4), dropKey, iceNow.sld].join('|');
  if (!force && key === iceMeshI) return; iceMeshI = key;
  const H = iceMm / 1000;
  if (iceNow.k === 'frost') { iceMesh.visible = false; frostPlace(H); }
  else {
    frostPlace(0);
    iceMesh.visible = iceNow.k !== 'none' && H > 0.0002;
    if (iceMesh.visible) { iceMesh.geometry.dispose(); iceMesh.geometry = buildIceGeo(iceNow.k, H, iceNow.sld, S.heat); iceMesh.material = M[iceNow.k]; }
  }
  heatBand.visible = S.heat && S.cloud !== 'frost'; picGlow.material.opacity = heatBand.visible ? 0.9 : 0;
  dirty = true;
}
const ICE_MIN_PER_S = 1, ICE_T = 20;              // 20 s Zeitleiste = 20 Minuten im Vereisungsgebiet
// Marken: Staupunkt und Grenzen des Auftreffens (kleine Striche auf der Haut)
const limMarks = group(GI);
const limMat = new T.MeshBasicMaterial({ color: lin('#d6246e') });
const limGeo = new T.BoxGeometry(0.0045, 0.0045, SPN + 0.02);
const limA = mesh(limGeo, limMat, limMarks), limB = mesh(limGeo, limMat, limMarks);
function limPlace() {
  const ok = DROP && iceNow.k !== 'frost' && S.labels; limMarks.visible = !!ok; if (!ok) return;
  [limA, limB].forEach((m, i) => { const p = foilAt(DROP.lim[i]); m.position.set(PX(p.x) + p.nx * 0.006, PY(p.y) + p.ny * 0.006, 0); });
}
// Beschriftungen
const lbNose = () => { const p = foilAt(0); return V(PX(p.x) - 0.05, PY(p.y) + 0.02, SPN / 2 - 0.2); };
label('Supercooled droplets', 'in the cloud', '#2f8cff', () => V(PX(-0.55), PY(-0.06), 0.9), () => S.mode === 'ice' && DROP && S.flow, 3);
const iceNameLbl = label('Ice', '', '#5a6b80', () => { const p = foilAt(0.01); return V(PX(p.x) - iceMm / 1000 - 0.02, PY(p.y) + 0.05, SPN / 2 - 0.35); }, () => S.mode === 'ice' && iceMesh.visible, 1);
label('Impingement limit', 'upper side', '#d6246e', () => { const p = foilAt(DROP.lim[1]); return V(PX(p.x), PY(p.y) + 0.03, -SPN / 2 + 0.4); }, () => S.mode === 'ice' && limMarks.visible && DROP.lim[1] > 0.004, 4);
label('Impingement limit', 'lower side', '#d6246e', () => { const p = foilAt(DROP.lim[0]); return V(PX(p.x), PY(p.y) - 0.03, -SPN / 2 + 0.4); }, () => S.mode === 'ice' && limMarks.visible, 4);
label('Heated leading edge', 'protected area', '#ff6a2a', () => { const p = foilAt(0.03); return V(PX(p.x), PY(p.y) + 0.02, -SPN / 2 + 0.25); }, () => S.mode === 'ice' && heatBand.visible, 2);
label('Airflow', 'streamlines', '#7fb2e6', () => V(PX(-0.5), PY(0.33), SPN / 2 + 0.03), () => S.mode === 'ice' && S.flow && airLines.visible, 6);
label('Hoar frost', 'on the whole upper side', '#5a6b80', () => { const p = foilAt(0.35); return V(PX(p.x), PY(p.y) + 0.05, 0.4); }, () => S.mode === 'ice' && frostIM.visible, 1);
function icePlace(dt) {
  iceUpdate(); dropPlace(dt); limPlace(); wispPlace(dt);
  airLines.visible = S.flow && S.cloud !== 'frost'; if (airLines.visible) airBuild();
  setLabel(iceNameLbl, iceNow.n || 'Ice', iceMm >= 0.1 ? (iceMm < 10 ? f1(iceMm) : fmt(iceMm)) + ' mm after ' + f1(S.t * ICE_MIN_PER_S).replace('.0', '') + ' min' : '');
  if (S.heat) heatMat.emissiveIntensity = 0.45 + 0.15 * Math.sin(performance.now() / 300);
}
