// Dejans Cessna 172 ohne Räder auf zwei Schwimmern. Die Schwimmer entstehen aus denselben Spanten wie die Rechnung (R.keel, R.half, R.dead, R.deck).
// Bezugspunkt der Lage ist der Kiel an der Stufe (STEP): er liegt immer über dem Ursprung der Welt.
const CGM = V(-1.12, -0.22, 0), KY = CGM.y - R.CGH, STEP = V(CGM.x - R.CGX, KY, 0), AC = group(scene); AC.rotation.order = 'YZX';
let C1; try { C1 = makeC172(T); } catch (e) { console.error(e); fail('The aircraft could not be built. Please reload the page.'); throw e; }
C1.root.rotation.z = 0; AC.add(C1.root); C1.root.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.raycast = () => {}; } });
for (const k of ['main-gear', 'brakes', 'nose-gear', 'wheel-fairings']) C1.byId[k].g.visible = false;

const FM = { top: mStd('#f3f5f7', { roughness: 0.28, metalness: 0.05, side: T.DoubleSide }), navy: mStd('#1b3f8f', { roughness: 0.35, side: T.DoubleSide }), bot: mStd('#c3cad2', { roughness: 0.34, metalness: 0.62, side: T.DoubleSide }), step: mStd('#f2a516', { roughness: 0.5, side: T.DoubleSide }), deck: mStd('#e9edf1', { roughness: 0.55, side: T.DoubleSide }), seam: mStd('#8d97a3', { roughness: 0.6 }), rivet: mStd('#d5dbe2', { roughness: 0.35, metalness: 0.5 }), grip: mStd('#33383f', { roughness: 0.95 }), rub: mStd('#1d2025', { roughness: 0.85 }), red: mStd('#c3202b', { roughness: 0.35, metalness: 0.05, side: T.DoubleSide }), strut: mStd('#f1f3f5', { roughness: 0.3, metalness: 0.1 }), steel: M.steel, wire: M.chrome };
// Netz aus Reihen von Punkten: rows[i][j]
function skin(rows, mat, parent) { const n = rows[0].length, P = [], I = []; rows.forEach(r => r.forEach(p => P.push(p[0], p[1], p[2]))); for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j; I.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const m = mesh(g, mat, parent); m.castShadow = m.receiveShadow = true; m.raycast = () => {}; return m; }
const DISP = [];                                                       // Bauteile, die «ohne Stufe» tauschen
function floatBody(side) {
  const g = group(AC, [STEP.x, STEP.y, side * R.F.zc]), xs = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n));
  const sec = (x, k) => { const b = Math.max(0.012, R.half(x)), dk = R.deck(x), ch = Math.min(k + b * Math.tan(R.dead(x) * DEG), dk - 0.05); return { b, k, dk, ch, gu: dk - 0.045 }; };
  const hull = (X, kf, bin) => { const S1 = X.map(x => [x, sec(x, kf(x))]);
    for (const s of [-1, 1]) { bin.push(skin(S1.map(([x, q]) => [0, 0.25, 0.5, 0.75, 1].map(u => [x, lerp(q.k, q.ch, u) - 0.012 * Math.sin(u * Math.PI), s * q.b * u])), FM.bot, g)); bin.push(skin(S1.map(([x, q]) => [0, 0.33, 0.66, 1].map(u => [x, lerp(q.ch, q.gu, u), s * q.b * (1 + 0.02 * Math.sin(u * Math.PI))])), FM.top, g)); const at = (q, y) => { const u = clamp((y - q.ch) / Math.max(0.01, q.gu - q.ch), 0, 1); return s * (q.b * (1 + 0.02 * Math.sin(u * Math.PI)) + 0.003); }; for (const [a, b, m] of [[0.035, 0.125, FM.red], [0.145, 0.162, FM.navy]]) bin.push(skin(S1.map(([x, q]) => { const h = q.gu - q.ch - 0.012, k = Math.min(1, h / 0.20), y1 = q.gu - a * k, y0 = q.gu - b * k; return [[x, y0, at(q, y0)], [x, y1, at(q, y1)]]; }), m, g)); } 
    bin.push(skin(S1.map(([x, q]) => [-1, -0.8, -0.4, 0, 0.4, 0.8, 1].map(u => [x, q.gu + 0.045 * (1 - Math.pow(Math.abs(u), 4)), u * q.b])), FM.deck, g)); };
  const std = [], alt = []; hull(xs(0, R.F.fore, 40), R.keel, std); hull(xs(-R.F.aft, 0, 24).map(x => x === 0 ? -1e-4 : x), R.keel, std);
  { const a = sec(0, 0), b = sec(-1e-4, R.F.step); for (const s of [-1, 1]) std.push(skin([[[0.002, a.k, 0], [0.002, a.ch, s * a.b]], [[0.002, b.k, 0], [0.002, b.ch, s * b.b]]], FM.step, g)); }
  hull(xs(-R.F.aft, R.F.fore, 60), x => x >= 0 ? R.keel(x) : 0.0, alt); alt.forEach(m => { m.visible = false; }); DISP.push([std, alt]);
  { const q = sec(-R.F.aft, R.keel(-R.F.aft)), pts = [[-1, q.gu], [1, q.gu], [1, q.ch], [0, q.k], [-1, q.ch]], sh = new T.Shape(); pts.forEach((p, i) => sh[i ? 'lineTo' : 'moveTo'](p[0] * q.b, p[1])); const m = mesh(new T.ShapeGeometry(sh), FM.top, g, [-R.F.aft, 0, 0], [0, -Math.PI / 2, 0]); std.push(m); }
  // Bugpuffer, Kielleiste, Spritzleisten
  const bow = mesh(new T.CapsuleGeometry(0.055, 0.14, 6, 14), FM.rub, g, [R.F.fore - 0.01, 0.47, 0]); bow.scale.set(0.9, 1, 1.3);
  std.push(pipe(xs(0.02, 2.6, 14).map(x => [x, R.keel(x) - 0.006, 0]), 0.012, FM.steel, g)); std.push(pipe(xs(-0.06, -R.F.aft, 8).map(x => [x, R.keel(x) - 0.004, 0]), 0.010, FM.steel, g));
  for (const s of [-1, 1]) pipe(xs(0.1, 2.9, 16).map(x => { const q = sec(x, R.keel(x)); return [x, q.ch, s * (q.b + 0.008)]; }), 0.012, FM.bot, g);
  // Nieten und Stösse der Bleche an den Schotten
  { const L = []; for (const s of [-1, 1]) for (const [k, st] of [[0, 0.075], [1, 0.075]]) for (let x = -R.F.aft + 0.08; x < R.F.fore - 0.25; x += st) { const q = sec(x, R.keel(x)); L.push([x, k ? q.gu - 0.018 : q.ch + 0.02, s * (q.b * 1.002 + 0.001)]); }
    for (let i = 1; i < R.NC; i++) { const x = R.CELL[i], q = sec(x, R.keel(x)); for (const s of [-1, 1]) { pipe([0, 0.33, 0.66, 1].map(u => [x, lerp(q.ch, q.gu, u), s * (q.b * (1 + 0.02 * Math.sin(u * Math.PI)) + 0.0005)]), 0.0028, FM.seam, g); pipe([0.02, 0.5, 1].map(u => [x, lerp(q.k, q.ch, u) - 0.012 * Math.sin(u * Math.PI), s * q.b * u]), 0.0028, FM.seam, g); for (let u = 0.1; u < 0.95; u += 0.13) L.push([x + 0.022, lerp(q.ch, q.gu, u), s * (q.b * (1 + 0.02 * Math.sin(u * Math.PI)) + 0.001)]); } }
    const m = new T.InstancedMesh(new T.SphereGeometry(0.0052, 6, 4), FM.rivet, L.length), M4 = new T.Matrix4(); L.forEach((p, i) => m.setMatrixAt(i, M4.makeTranslation(...p))); g.add(m); }
  // Deck: Trittfläche, Deckel der Kammern, Klampen
  const top = x => R.deck(x) + 0.004; skin(xs(-0.35, 1.35, 10).map(x => [-0.7, 0, 0.7].map(u => [x, top(x) - 0.012 * Math.abs(u) ** 3 + 0.002, u * 0.3])), FM.grip, g);
  for (let i = 0; i < R.NC; i++) { const x = (R.CELL[i] + R.CELL[i + 1]) / 2, z = x > -0.4 && x < 1.4 ? side * 0.255 : 0; mesh(new T.CylinderGeometry(0.045, 0.05, 0.022, 18), FM.rub, g, [x, top(x) + 0.004, z]); }
  for (const x of [2.55, -1.9]) { mesh(new T.CapsuleGeometry(0.012, 0.13, 4, 8), FM.steel, g, [x, top(x) + 0.045, 0], [0, 0, Math.PI / 2]); for (const d of [-0.035, 0.035]) mesh(new T.CylinderGeometry(0.009, 0.012, 0.045, 8), FM.steel, g, [x + d, top(x) + 0.02, 0]); }
  // Wasserruder am Heck: hochklappbar und drehbar
  const wr = group(g, [-R.F.aft - 0.03, 0.44, 0]), yaw = group(wr), lift = group(yaw); mesh(new T.CylinderGeometry(0.016, 0.016, 0.16, 10), FM.steel, wr, [0, 0.02, 0]); const sh = new T.Shape(); sh.moveTo(0, 0.03); sh.lineTo(-0.20, 0.0); sh.lineTo(-0.22, -0.34); sh.quadraticCurveTo(-0.12, -0.42, -0.03, -0.36); sh.lineTo(0, 0.03); const bl = new T.ExtrudeGeometry(sh, { depth: 0.014, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1 }); bl.translate(0, 0, -0.007); const blade = mesh(bl, FM.red, lift); blade.castShadow = true;
  g.traverse(o => { o.raycast = () => {}; }); return { g, yaw, lift };
}
const FLT = { [-1]: floatBody(-1), [1]: floatBody(1) };
// Streben, Querrohre, Drähte
{
  const Y = x => STEP.y + R.deck(x - STEP.x) - 0.01, strut = (a, b, w, t) => { const d = b.clone().sub(a), L = d.length(), m = mesh(new T.CylinderGeometry(0.5, 0.5, L, 20), FM.strut, AC); m.scale.set(w, 1, t); m.position.copy(a).lerp(b, 0.5); const y = d.normalize(), x = V(1, 0, 0).addScaledVector(y, -y.x).normalize(); m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, x.clone().cross(y))); m.castShadow = true; return m; }, wire = (a, b) => { const m = strut(a, b, 0.012, 0.006); m.material = FM.wire; m.castShadow = false; };
  const FF = s => V(0.02, -0.44, s * 0.36), FR = s => V(-1.50, -0.53, s * 0.44), PF = s => V(0.28, Y(0.28), s * R.F.zc), PR = s => V(-1.78, Y(-1.78), s * R.F.zc);
  for (const s of [-1, 1]) { strut(FF(s), PF(s), 0.105, 0.042); strut(FR(s), PR(s), 0.105, 0.042); strut(FR(s), PF(s), 0.085, 0.036); for (const q of [PF(s), PR(s)]) mesh(new T.BoxGeometry(0.2, 0.035, 0.12), FM.steel, AC, [q.x, q.y + 0.02, q.z]); mesh(new T.BoxGeometry(0.26, 0.018, 0.13), FM.grip, AC, [-1.17, -0.86, s * 0.72]); strut(V(-1.17, -0.86, s * 0.70), V(-1.42, -0.57, s * 0.45), 0.05, 0.03); }
  for (const x of [0.28, -1.78]) strut(V(x, Y(x) - 0.06, -R.F.zc + 0.3), V(x, Y(x) - 0.06, R.F.zc - 0.3), 0.08, 0.05);
  wire(FF(-1), PF(1)); wire(FF(1), PF(-1)); wire(FR(-1), PR(1)); wire(FR(1), PR(-1));
  // zusätzliche Flosse unter dem Heck
  const sh = new T.Shape(); sh.moveTo(-4.75, -0.16); sh.lineTo(-6.05, 0.02); sh.lineTo(-6.0, -0.32); sh.lineTo(-5.55, -0.36); sh.lineTo(-4.75, -0.16); const fg = new T.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 }); fg.translate(0, 0, -0.01); const f = mesh(fg, FM.strut, AC); f.name = 'vfin'; f.castShadow = true;
}
const VFIN = AC.getObjectByName('vfin');
// Zwei gläserne Menschen vorn
const GMENSCH = makeGlasmensch(T, { low: COARSE }), CREW = [-1, 1].map(s => { const p = GMENSCH.sitz({ tint: s < 0 ? '#7cc4ff' : '#ffd166', headset: true, k: 0.86, at: [-1.12, -0.17, s * 0.27], lean: -0.1, order: 8, hands: [V(-0.66, 0.13, s * 0.27 - 0.13), V(-0.66, 0.13, s * 0.27 + 0.13)], feet: [V(-0.36, -0.40, s * 0.27 - 0.09), V(-0.36, -0.40, s * 0.27 + 0.09)] }); AC.add(p); return p; });
// Propellerkreis
const PROP = (() => { const K = canvasTex(256, 256), x = K.g, a = x.createRadialGradient(128, 128, 14, 128, 128, 127); a.addColorStop(0, 'rgba(40,44,50,0)'); a.addColorStop(0.2, 'rgba(30,34,40,.26)'); a.addColorStop(0.88, 'rgba(30,34,40,.10)'); a.addColorStop(0.92, 'rgba(238,240,243,.22)'); a.addColorStop(0.97, 'rgba(238,240,243,.18)'); a.addColorStop(1, 'rgba(240,242,245,0)'); x.fillStyle = a; x.fillRect(0, 0, 256, 256); x.globalCompositeOperation = 'source-atop'; for (const w of [0.6, 0.6 + Math.PI]) { x.fillStyle = 'rgba(20,23,28,.05)'; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(128, 128); x.arc(128, 128, 128, w - 0.03 * i, w + 0.03 * i); x.fill(); } } const m = new T.Mesh(new T.CircleGeometry(0.965, 64), new T.MeshBasicMaterial({ map: K.t, transparent: true, depthWrite: false, side: T.DoubleSide })); m.rotation.y = Math.PI / 2; m.position.set(C1.PROPX + 0.02, 0, 0); m.renderOrder = 6; m.raycast = () => {}; AC.add(m); return m; })();
keyL.color.set(0xfff1dc); Object.assign(keyL.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 70 }); rimL.intensity = 0.10; keyL.intensity = 1.35; hemiL.intensity = 0.16; { const seen = new Set(); AC.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (m.isMeshStandardMaterial && !seen.has(m)) { seen.add(m); m.envMapIntensity *= 0.72; } }); }

const _q = new T.Quaternion(), _p = new T.Vector3(); let poseK = '', pa = 0;
// p: Trimm t (°), Querlage r (°, rechts +), Tiefgang d, Höhe z, Ruder e −1…1, yaw −1…1, roll −1…1, Schub thr, Wasserruder wr 0…1, Klappen flap
function placePlane(p, dt) {
  AC.rotation.set((p.r || 0) * DEG, -POS.h, p.t * DEG); _q.setFromEuler(AC.rotation); _p.copy(STEP).applyQuaternion(_q); AC.position.set(-_p.x, -p.d + (p.z || 0) - _p.y, -_p.z);
  const c = { flap: p.flap == null ? 20 : Math.round(p.flap), roll: Math.round((p.roll || 0) * 40) / 40, pitch: Math.round(clamp(p.e, -1, 1) * 40) / 40, yaw: Math.round((p.yaw || 0) * 40) / 40, trim: 0, doors: 0, brake: false }, k = Object.values(c).join(); if (k !== poseK) { poseK = k; C1.setSurfaces(c); }
  pa += dt * (3 + 30 * p.thr); C1.propSpin.rotation.x = pa; C1.propSpin.visible = p.thr < 0.18; PROP.visible = p.thr >= 0.03; PROP.material.opacity = clamp(p.thr * 1.6, 0.25, 0.85);
  for (const s of [-1, 1]) { FLT[s].lift.rotation.z = -(1 - p.wr) * 1.9; FLT[s].yaw.rotation.y = (p.yaw || 0) * 0.5 * p.wr; }
  AC.updateMatrixWorld(true); keyL.position.copy(SUN).multiplyScalar(34).add(_w3.set(0, p.z || 0, 0)); keyL.target.position.set(0, p.z || 0, 0); shadows();
}
const _w3 = new T.Vector3(), onAC = (x, y, z) => AC.localToWorld(V(x, y, z)), onFl = (x, y, s) => AC.localToWorld(V(STEP.x + x, STEP.y + y, s * R.F.zc));
let stepK = null; function setStep(no) { if (no === stepK) return; stepK = no; for (const [a, b] of DISP) { a.forEach(m => { m.visible = !no; }); b.forEach(m => { m.visible = no; }); } }
