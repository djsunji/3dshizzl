// Gegenstände im Bild: Dejans A321neo (aus a321neo/src), nach Bildschirmgrösse vergrössert; die Bahn des Verfahrens (magenta),
// ihre Spur am Boden, Wegpunkte (Fly-over mit Kreis, RF-Mittelpunkte), der Schlauch für 1 × RNP und 2 × RNP, Minima als Flächen,
// der Gleitpfad und der Baro-VNAV-Pfad bei Kälte, die Fehleranteile PDE, FTE, NSE am Flugzeug, Vergleich RF und Fly-by.
const OWN = group(scene), OWN_IN = group(OWN);
OWN.rotation.order = 'YXZ';
let A321 = null;
const PLANE_L = 0.0445;
let GEAR_Y = 0.0035;
(function makeOwn() {
  try {
    A321 = window.makeA321(T, renderer, { srgb: false });
    A321.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; });
    const k = 0.001; A321.ROOT.scale.setScalar(k);
    A321.ROOT.position.set(-(A321.OX - 21.5) * k, -A321.CY * k, 0);
    OWN_IN.add(A321.ROOT);
    A321.pose({ gear: 1, conf: 3 });
    OWN.updateMatrixWorld(true); GEAR_Y = Math.max(0, -new T.Box3().setFromObject(OWN_IN).min.y);   // Räder unter der Rumpfmitte (km bei Massstab 1)
  } catch (e) {
    console.error('A321', e);
    const m = mStd('#f2f4f7'); mesh(new T.CylinderGeometry(0.002, 0.002, 0.044, 12), m, OWN_IN, [0, 0, 0], [0, 0, Math.PI / 2]);
    mesh(new T.BoxGeometry(0.006, 0.0006, 0.035), m, OWN_IN, [0.002, -0.0008, 0]);
  }
})();
// Schatten des Flugzeugs am Boden (Grundriss, weich), in Richtung der Sonne versetzt; verblasst mit der Höhe über Grund
const SHADOW = (() => {
  const K = canvasTex(256, 256), g = K.g, m = 256 / 48, X = x => 128 + x * m, Z = z => 128 + z * m;
  g.filter = 'blur(2px)'; g.fillStyle = '#000';
  g.beginPath(); g.ellipse(X(0), Z(0), 22.3 * m, 2.1 * m, 0, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(X(5), Z(-2)); g.lineTo(X(-8), Z(-17.9)); g.lineTo(X(-10.5), Z(-17.9)); g.lineTo(X(-4), Z(-2)); g.lineTo(X(-4), Z(2)); g.lineTo(X(-10.5), Z(17.9)); g.lineTo(X(-8), Z(17.9)); g.lineTo(X(5), Z(2)); g.fill();
  g.beginPath(); g.moveTo(X(-15), Z(-1)); g.lineTo(X(-19.5), Z(-6.3)); g.lineTo(X(-21.5), Z(-6.3)); g.lineTo(X(-20), Z(-1)); g.lineTo(X(-20), Z(1)); g.lineTo(X(-21.5), Z(6.3)); g.lineTo(X(-19.5), Z(6.3)); g.lineTo(X(-15), Z(1)); g.fill();
  K.t.needsUpdate = true;
  const geo = new T.PlaneGeometry(0.048, 0.048); geo.rotateX(-Math.PI / 2);
  const sm = mesh(geo, new T.MeshBasicMaterial({ map: K.t, transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, color: '#0b1a12' }), scene);
  sm.renderOrder = 2; sm.raycast = () => {};
  return { m: sm, update(hdg) {
    const p = OWN.position, agl = p.y - hAt(p.x, p.z), t = Math.max(0, agl) / SUN.y, x = p.x - SUN.x * t, z = p.z - SUN.z * t, o = 0.42 * (1 - sstep(0.25, 1.1, agl));
    sm.visible = OWN.visible && o > 0.01; if (!sm.visible) return;
    sm.position.set(x, hAt(x, z) + 0.0015, z); sm.rotation.y = headRot(hdg); sm.scale.setScalar(OWN.scale.x); sm.material.opacity = o;
  } };
})();
let poseNow = '';
function poseOwn(gear, conf) { const k = gear + '|' + conf; if (!A321 || k === poseNow) return; poseNow = k; try { A321.pose({ gear, conf }); } catch (e) {} }
const FANS = { a: 0 };
function spinFans(dt) { if (!A321 || !A321.fans) return; FANS.a += dt * 9; for (const f of A321.fans) f.set(FANS.a); }
const headRot = t => (90 - t) * DEG;
// geschätzte Position (FMS): kleiner blauer Ring am Ort, den das FMS für richtig hält
const ESTM = (() => { const g = group(scene), m = new T.MeshBasicMaterial({ color: '#1d6fe0', transparent: true, opacity: 0.9, depthTest: false }); mesh(new T.TorusGeometry(1, 0.12, 8, 40), m, g, [0, 0, 0], [Math.PI / 2, 0, 0]); mesh(new T.SphereGeometry(0.22, 12, 8), m, g); g.renderOrder = 9; g.children.forEach(c => c.renderOrder = 9); return g; })();

/* ---------- Bahn, Spur am Boden, Wegpunkte ---------- */
const PATHL = tubes(3.2), PATHG = tubes(1.6), VPATH = tubes(2.4), GHOSTL = tubes(2.6), ERRL = tubes(4, { depthTest: false }), TRAIL = { mesh: tubes(2.2), pts: [] };
PATHL.renderOrder = 6; PATHG.renderOrder = 2; VPATH.renderOrder = 6; GHOSTL.renderOrder = 6; ERRL.renderOrder = 12; TRAIL.mesh.renderOrder = 5;
scene.add(PATHL, PATHG, VPATH, GHOSTL, ERRL, TRAIL.mesh);
// Höhe der Bahn (Bild) am Ort s: angezeigte Höhe, bei Baro-VNAV und Kälte die wahre Höhe
function pathY(p, s) { return Y(acTrueFt(p, s, altAt(p, s))); }
function acTrueFt(p, s, ft) {
  if (!baroVert() || S.isa === 0) return ft;
  // LPV: der Endanflug ist geometrisch; davor Baro wie überall
  return trueAlt(ft, S.isa);
}
function drawPath() {
  const p = curPath(), L = [], G = [], step = 0.15;
  const pp = [], gp = [];
  for (let s = 0; s <= p.len + 1e-6; s += step) { const q = sampleAt(p, s), ma = s > p.sThr; pp.push({ v: V(q.x, Y(altAt(p, s)), q.z), ma }); gp.push(V(q.x, hAt(q.x, q.z) + 0.02, q.z)); }
  // Anflug durchgezogen, Fehlanflug gestrichelt
  const ap = pp.filter(o => !o.ma).map(o => o.v), mp = pp.filter((o, i) => o.ma || (pp[i + 1] && pp[i + 1].ma)).map(o => o.v);
  L.push({ p: ap, c: '#d6246e' }); if (mp.length > 1) L.push({ p: mp, c: '#d6246e', a: 0.8, dash: Math.round(p.len - p.sThr) * 2 });
  tubeGeo(L, PATHL.geometry);
  G.push({ p: gp, c: '#ffffff', a: 0.55, dash: Math.round(p.len) * 3 }); tubeGeo(G, PATHG.geometry);
  placeFixes(); buildTubes(); drawVPath(); drawGhosts(); placeMinima();
}
pathHooks.push(() => { drawPath(); trailClear(); });

/* ---------- Wegpunkte: Stern (Fly-by), Stern im Kreis (Fly-over), Mittelpunkte der RF-Bögen ---------- */
const FIXG = group(scene), FIXO = {};
const fixMat = new T.MeshBasicMaterial({ color: '#0e1b2c', depthTest: true }), foMat = new T.MeshBasicMaterial({ color: '#0e1b2c', side: T.DoubleSide }), dropMat = new T.MeshBasicMaterial({ color: '#0e1b2c', transparent: true, opacity: 0.35 });
themeHooks.push(d => { const c = d ? '#eaf1fb' : '#0e1b2c'; fixMat.color.set(c); foMat.color.set(c); dropMat.color.set(c); });
function starGeo() { const sh = new T.Shape(); for (let i = 0; i <= 8; i++) { const a = i / 8 * TAU, r = i % 2 ? 0.32 : 1; const x = Math.sin(a) * r, y = Math.cos(a) * r; i ? sh.lineTo(x, y) : sh.moveTo(x, y); } return new T.ShapeGeometry(sh); }
const STAR = starGeo(), RING = new T.RingGeometry(1.25, 1.45, 40), DROP = new T.CylinderGeometry(1, 1, 1, 6, 1, true);
for (const id of Object.keys(FIX)) {
  const f = FIX[id]; if (f.virt) continue;
  const g = group(FIXG); g.userData.id = id;
  const st = mesh(f.centre ? new T.CircleGeometry(0.35, 16) : STAR, fixMat, g); st.renderOrder = 7;
  const ring = mesh(RING, foMat, g); ring.visible = !!f.fo; ring.renderOrder = 7;
  const drop = mesh(DROP, dropMat, scene); drop.renderOrder = 3;
  FIXO[id] = { g, ring, drop, f };
}
const FIXL = {};
const fixLabelTxt = f => f.id === 'RW24' ? 'RW24' : f.id.startsWith('ARC') ? 'RF centre' : f.id;
function fixOn(id) {
  const p = PATH; if (!p) return false;
  if (id.startsWith('ARC')) return S.proc === 'y' && !S.rfFlyBy;
  return p.legs.some(l => l.f === id);
}
for (const id of Object.keys(FIXO)) {
  const f = FIX[id];
  FIXL[id] = label(fixLabelTxt(f), f.role ? f.role : '', f.centre ? '#7c3aed' : '#d6246e', () => FIXO[id].g.position, () => FIXO[id].g.visible && !f.centre, f.role === 'FAF' || f.role === 'FAP' || f.role === 'IF' ? 3 : 4);
}
function fixY(id) { const p = PATH, f = FIX[id], fs = p.fixS[id]; if (f.centre) { const a = p.fixS.KIRBO; return Y(altAt(p, id === 'ARC1' ? p.fixS.SOLMA.s : p.fixS.TAVEL.s)) - 0.15; } if (!fs) return Y(f.ft || 3000); const ma = p.legs.find(l => l.f === id && l.ma); return Y(ma ? altAt(p, fs.s) : f.ft !== undefined ? f.ft : altAt(p, fs.s)); }
function placeFixes() {
  for (const id of Object.keys(FIXO)) {
    const o = FIXO[id], on = fixOn(id); o.g.visible = on; o.drop.visible = on && !o.f.centre;
    if (!on) continue;
    const f = o.f, y = id === 'RW24' ? Y(THR_FT) + 0.015 : fixY(id), gy = hAt(f.x, f.z);
    o.g.position.set(f.x, y, f.z);
    o.ring.visible = !!(f.fo || (S.flyover && id === 'OBRAL'));
    o.drop.position.set(f.x, (y + gy) / 2, f.z); o.drop.scale.set(0.004, Math.max(0.001, y - gy), 0.004);
  }
}
// Sterne zur Kamera drehen und mit dem Abstand vergrössern (feste Grösse im Bild)
function faceFixes() {
  for (const id of Object.keys(FIXO)) { const o = FIXO[id]; if (!o.g.visible) continue; o.g.quaternion.copy(camera.quaternion); const k = camera.position.distanceTo(o.g.position) * PX.k * 7; o.g.scale.setScalar(k); o.drop.scale.x = o.drop.scale.z = k * 0.12; }
  const k = camera.position.distanceTo(ESTM.position) * PX.k * 7; ESTM.scale.setScalar(k);
}

/* ---------- Schlauch: 1 × RNP (grün) und 2 × RNP (bernstein), flacher elliptischer Querschnitt ---------- */
// Breite = RNP seitlich (echter Massstab). Die Höhe ist nur gezeichnet (RNP ist ein seitlicher Wert).
const TUBE_VS = `attribute float aS; attribute float aU; varying float vS; varying float vU; varying vec3 vW;
void main(){ vS = aS; vU = aU; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
// Hell sind die seitlichen Grenzen (aU = ±1), die Fläche dazwischen nur leicht getönt; Ringe alle 0.5 NM wandern zur Piste.
// Von innen bleibt die Fläche fast durchsichtig, sonst läge ein Schleier über dem ganzen Bild.
const TUBE_FS = `uniform vec3 uCol; uniform float uOp; uniform float uT; uniform float uDark; uniform float uFarK; varying float vS; varying float vU; varying vec3 vW;
void main(){
  float side = smoothstep(0.82, 0.985, abs(vU));
  float band = smoothstep(0.88, 1.0, fract(vS / 0.926 - uT * 0.35));
  vec3 nn = normalize(cross(dFdx(vW), dFdy(vW))), vv = normalize(cameraPosition - vW);
  float face = abs(dot(nn, vv)), graze = smoothstep(0.05, 0.5, face);   // flach angeschnittene Flächen nicht zu einem Band aufsummieren
  float edge = side * mix(0.55, 1.0, graze);
  float a = gl_FrontFacing ? uOp * (0.12 * graze + 0.75 * edge + band * 0.35 * (0.3 + 0.7 * side) * graze) : uOp * (0.012 + 0.22 * edge + band * 0.04 * side);
  float dist = length(cameraPosition - vW);
  a *= smoothstep(0.03, 0.4, dist) * mix(1.0, 0.1, uFarK * smoothstep(0.6, 2.5, dist));   // aus dem Cockpit und dahinter: ferne Röhre leiser
  gl_FragColor = vec4(mix(uCol, vec3(1.0), band * 0.4 + side * 0.1 * (1.0 - uDark)), clamp(a, 0.0, 0.85));
}`;
function tubeMat(c, op) { return new T.ShaderMaterial({ uniforms: { uCol: { value: new T.Color(c) }, uOp: { value: op }, uT: { value: 0 }, uDark: { value: 0 }, uFarK: { value: 0 } }, vertexShader: TUBE_VS, fragmentShader: TUBE_FS, transparent: true, depthWrite: false, side: T.DoubleSide, extensions: { derivatives: true } }); }
const TUBE1 = new T.Mesh(new T.BufferGeometry(), tubeMat('#16a34a', 0.55)), TUBE2 = new T.Mesh(new T.BufferGeometry(), tubeMat('#f2a516', 0.35));
TUBE1.renderOrder = 8; TUBE2.renderOrder = 7; TUBE1.frustumCulled = TUBE2.frustumCulled = false; scene.add(TUBE1, TUBE2);
themeHooks.push(d => { TUBE1.material.uniforms.uDark.value = TUBE2.material.uniforms.uDark.value = d ? 1 : 0; });
let tubeKey = '';
function tubeGeom(geo, k, vk) {
  const p = PATH, step = 0.12, NS = 20, pos = [], nrm = [], aS = [], idx = [];
  let rings = 0;
  for (let s = 0; s <= p.len + 1e-6; s += step) {
    const q = sampleAt(p, s), r = rnpAt(p, s, S.arRnp) * NMK * k, hv = Math.min(r * 0.3, 0.06 + 0.04 * k) , y = pathY(p, s), n = dirT(q.trk + 90);
    for (let j = 0; j < NS; j++) {
      const a = j / NS * TAU, ca = Math.cos(a), sa = Math.sin(a);
      pos.push(q.x + n.x * ca * r, y + sa * hv * vk, q.z + n.z * ca * r); nrm.push(ca); aS.push(s);
    }
    rings++;
  }
  for (let i = 0; i < rings - 1; i++) for (let j = 0; j < NS; j++) { const a = i * NS + j, b = i * NS + (j + 1) % NS; idx.push(a, a + NS, b, b, a + NS, b + NS); }
  geo.dispose(); const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aU', new T.Float32BufferAttribute(nrm, 1)); g.setAttribute('aS', new T.Float32BufferAttribute(aS, 1)); g.setIndex(idx); g.computeBoundingSphere();
  return g;
}
function buildTubes() {
  const k = [PATH_KEY, S.arRnp, S.isa, S.mode].join('|'); if (k === tubeKey) return; tubeKey = k;
  TUBE1.geometry = tubeGeom(TUBE1.geometry, 1, 1); TUBE2.geometry = tubeGeom(TUBE2.geometry, 2, 1.25);
}

/* ---------- Minima: Flächen auf der Höhe von DA/MDA quer über dem Endanflug ---------- */
const MINO = {};
for (const k of Object.keys(MINIMA)) {
  const m = MINIMA[k], g = group(scene), mat = new T.MeshBasicMaterial({ color: new T.Color(m.c), transparent: true, opacity: 0.22, side: T.DoubleSide, depthWrite: false });
  const pl = mesh(new T.PlaneGeometry(1, 1), mat, g, [0, 0, 0], [-Math.PI / 2, 0, 0]); pl.renderOrder = 4;
  const edge = tubes(2.4); g.add(edge); edge.renderOrder = 5;
  MINO[k] = { g, pl, edge, m };
  MINO[k].lb = label(m.n + ' ' + m.k, fmt(m.ft) + ' ft · ' + (m.ft - THR_FT) + ' ft above THR', m.c, () => MINO[k].lp, () => MINO[k].g.visible, 2);
}
function minimaShown() { if (!S.minima) return []; return S.proc === 'y' ? [arMinKey(S.arRnp)] : S.minima === 'all' ? ['lpv', 'lnavvnav', 'lnav'] : [S.mode]; }
function placeMinima() {
  const p = PATH, on = minimaShown();
  for (const k of Object.keys(MINO)) {
    const o = MINO[k]; o.g.visible = on.includes(k); if (!o.g.visible) continue;
    const ft = o.m.ft, sDa = p.sThr - glideKm(acTrueFt(p, 0, ft) === ft ? ft : ft), q = sampleAt(p, sDa), d = dirT(q.trk), n = dirT(q.trk + 90);
    // LNAV: die MDA reicht bis zum MAPt (Schwelle); DA-Flächen um den Punkt, an dem der Pfad sie erreicht
    const s0 = sDa - 0.9, s1 = k === 'lnav' ? p.sThr : sDa + 0.5, a = sampleAt(p, s0), b = sampleAt(p, s1), w = 0.9, y = Y(ft);
    const cx = (a.x + b.x) / 2, cz = (a.z + b.z) / 2, L = Math.hypot(b.x - a.x, b.z - a.z);
    o.g.position.set(cx, y, cz); o.g.rotation.set(0, headRot(q.trk), 0); o.pl.scale.set(L, w, 1);
    const c = [V(-L / 2, 0, -w / 2), V(L / 2, 0, -w / 2), V(L / 2, 0, w / 2), V(-L / 2, 0, w / 2)];
    tubeGeo([{ p: c, c: o.m.c, closed: true }], o.edge.geometry);
    o.lp = V(a.x + n.x * w * 0.5, y, a.z + n.z * w * 0.5);
  }
}

/* ---------- Gleitpfad: nominal (3°, weiss gestrichelt) und bei Kälte der wahre Baro-Pfad ---------- */
function drawVPath() {
  const p = PATH, L = [];
  if (S.vpath) {
    const nom = [], cold = [];
    for (let s = Math.max(0, p.sFaf - 4); s <= p.sThr; s += 0.2) { const q = sampleAt(p, s), ft = altAt(p, s); nom.push(V(q.x, Y(ft), q.z)); cold.push(V(q.x, Y(trueAlt(ft, S.isa)), q.z)); }
    L.push({ p: nom, c: '#ffffff', a: 0.9, dash: 40 });
    if (S.isa !== 0 && baroVert()) L.push({ p: cold, c: S.isa < 0 ? '#3b82f6' : '#e0364b', a: 0.95 });
  }
  tubeGeo(L, VPATH.geometry);
}

/* ---------- Vergleich: RF oder Fly-by in der 120°-Kurve, bei langsam ohne Wind und schnell mit Rückenwind ---------- */
const GHOSTP = { slow: null, fast: null };
function drawGhosts() {
  const L = [];
  if (S.ghost && S.proc === 'y') {
    for (const [k, gs, c] of [['slow', 140, '#16a34a'], ['fast', 230, '#e0364b']]) {
      const p = buildPath('y', { rfAsFlyBy: true, gs }), a = Math.max(0, p.fixS.SOLMA.s), b = p.sThr, pts = [];
      for (let s = a; s <= b; s += 0.1) { const q = sampleAt(p, s); pts.push(V(q.x, Y(altAt(PATH, Math.min(PATH.sThr, s))) , q.z)); }
      L.push({ p: pts, c, a: 0.95 }); GHOSTP[k] = p;
    }
  }
  tubeGeo(L, GHOSTL.geometry);
}

/* ---------- Spur des Flugzeugs ---------- */
function trailClear() { TRAIL.pts = []; tubeGeo([], TRAIL.mesh.geometry); }
function trailAdd() {
  const a = S.ac, p = V(a.x, Y(a.ft), a.z), l = TRAIL.pts[TRAIL.pts.length - 1];
  if (l && l.distanceTo(p) < 0.12) return;
  TRAIL.pts.push(p); if (TRAIL.pts.length > 600) TRAIL.pts.shift();
  if (TRAIL.pts.length > 1) tubeGeo([{ p: TRAIL.pts, c: '#0ea5e9', a: 0.2, a1: 0.95 }], TRAIL.mesh.geometry);
}

/* ---------- Fehleranteile am Flugzeug: gewünschte Bahn → definierte Bahn (PDE) → geschätzte Position (FTE) → wahre Position (NSE) ---------- */
const ERRP = { on: false, pts: null };
function drawErr() {
  if (!S.err) { if (ERRP.on) { tubeGeo([], ERRL.geometry); ERRP.on = false; } return; }
  ERRP.on = true;
  const p = PATH, q = sampleAt(p, S.s), n = dirT(q.trk + 90), y = Y(S.ac.ft), a = S.ac, k = NMK;
  const P0 = V(q.x, y, q.z), P1 = V(q.x + n.x * a.pde * k, y, q.z + n.z * a.pde * k), P2 = V(q.x + n.x * (a.pde + a.fte) * k, y, q.z + n.z * (a.pde + a.fte) * k), P3 = V(a.x, y, a.z);
  const up = V(0, 0.012, 0), L = [];
  if (Math.abs(a.pde) > 0.002) L.push({ p: [P0.clone().add(up), P1.clone().add(up)], c: '#7c3aed' });
  if (Math.abs(a.fte) > 0.002) L.push({ p: [P1.clone().add(up.clone().multiplyScalar(2)), P2.clone().add(up.clone().multiplyScalar(2))], c: '#1d6fe0' });
  if (Math.abs(a.nse) > 0.002) L.push({ p: [P2.clone().add(up.clone().multiplyScalar(3)), P3.clone().add(up.clone().multiplyScalar(3))], c: '#e8590c' });
  // Querstrich durch die gewünschte Bahn
  L.push({ p: [P0.clone().addScaledVector(V(n.x, 0, n.z), -0.05), P0.clone().addScaledVector(V(n.x, 0, n.z), 0.05)], c: '#d6246e' });
  tubeGeo(L, ERRL.geometry);
  ERRP.pts = { P0, P1, P2, P3 };
}
