// Flugzeug: der A321neo mit Kabine (a321neo/src/a321-auszug.js), Schnitt durch die linke Hälfte, Türen, Rutschen und Rutschenflösse,
// Fluchtwegbeleuchtung, Feuerlöscher, Axt, Megafone; dazu die Menschen (Fluggäste, Crew) und die Wasserteilchen.
let E;
try { E = window.makeA321Kabine(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built.'); throw e; }
const P = E.PK, ACF = E.ROOT, OX = E.OX, FLY = E.FLY;
ACF.rotation.order = 'YZX'; scene.add(ACF);
const SHOW = { skin: 1, surf: 1, doorP: 1, struct: 0, cabin: 1, interior: 1, cargo: 0, fc: 0, fuel: 0, hyd: 0, elec: 0, pneu: 0, ac: 0, oxy: 0, water: 0, fire: 0, gear: 1, lights: 0, nav: 0, apu: 0, doors: 0, eng: 1, dims: 0, glow: 0 };
for (const k in E.G) E.G[k].visible = !!SHOW[k];
ACF.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
for (const id of ['kabine', 'cockpit', 'struktur']) if (E.byId[id]) E.byId[id].g.traverse(o => { if (o.isMesh) o.castShadow = false; });

/* ---------- Haut: geschlossen oder linke Hälfte aufgeschnitten ---------- */
const WINGM = E.matsOf(['fluegel', 'sharklet', 'vorfluegel', 'klappen', 'querruder', 'spoiler', 'hoehenleitwerk', 'hoehenruder', 'seitenleitwerk', 'seitenruder', 'gondel', 'pylone']);
const FUSM = E.skinMats.filter(m => !WINGM.includes(m)), CUT = [new T.Plane(V(0, 0, 1), 0.01)];
let skinCut = null;
function setSkin(cut) {
  if (skinCut === cut) return; skinCut = cut;
  for (const m of [...FUSM, ...E.decalMats, E.M.ckWall].filter(Boolean)) { m.clippingPlanes = cut ? CUT : null; m.needsUpdate = true; }
}
const BIN0 = E.M.bin, BING = BIN0.clone(); BING.transparent = true; BING.opacity = 0.3; BING.depthWrite = false;
const BINS = E.pickables.filter(o => o.userData.pid === 'bins'), LAVS = E.pickables.filter(o => o.userData.pid === 'lav');
for (const o of LAVS) { o.material = o.material.clone(); o.material.transparent = true; o.material.side = T.DoubleSide; }
function glassIn(on) { for (const b of BINS) b.material = on ? BING : BIN0; for (const o of LAVS) { o.material.opacity = on ? 0.35 : 1; o.material.depthWrite = !on; } }

/* ---------- Türen: heben ab, schwenken hinaus und nach vorn ---------- */
const DOORS = E.ANIM.doors.map((d, i) => ({ g: d.g, w: d.w, id: (Math.floor(i / 2) + 1) + (d.side > 0 ? 'L' : 'R'), s: d.side, u: 0 }));
const DOOR = {}; DOORS.forEach(d => { DOOR[d.id] = d; });
function setDoor(id, u) { const d = DOOR[id]; if (Math.abs(d.u - u) < 1e-4 && d.set) return; d.set = 1; d.u = u; const o = smooth(u, 0, 0.45), f = smooth(u, 0.35, 1); d.g.position.set(-f * (d.w + 0.12), 0.04 * o, d.s * 0.26 * o); }

/* ---------- Rutschen und Rutschenflösse ---------- */
const MS = { bed: mStd('#c3c6ca', { roughness: 0.7, side: T.DoubleSide }), tube: mStd('#d9dbde', { roughness: 0.55, side: T.DoubleSide }), lane: mStd('#20242a', { roughness: 0.8, side: T.DoubleSide }) };
const NS = 22, NC = 10, SLIDES = {};
function mkSlide(e) {
  const g = group(scene), rib = n => { const q = new T.BufferGeometry(); q.setAttribute('position', new T.BufferAttribute(new Float32Array((NS + 1) * n * 3), 3)); const I = []; for (let i = 0; i < NS; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j; I.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); } q.setIndex(I); return q; };
  const bed = new T.Mesh(rib(5), MS.bed), tubes = [0, 1, 2, 3].map(() => new T.Mesh(rib(NC + 1), MS.tube)), pad = new T.Mesh(rib(2), MS.lane);
  for (const m of [bed, ...tubes, pad]) { m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; g.add(m); }
  g.visible = false; return { e, g, bed, tubes, pad, key: '', S0: V(0, 0, 0), out: V(0, 0, 1), up: V(0, 1, 0), lat: V(1, 0, 0), Lh: 5, h: 3, w: 1.1, y1: 0.2 };
}
NF.EXITS.forEach(e => { SLIDES[e.id] = mkSlide(e); });
const _m4 = new T.Matrix4(), _q = new T.Quaternion(), _v = V(0, 0, 0), _w = V(0, 0, 0);
// Punkt der Rutsche: s 0 (Tür) … 1 (Ende), lat quer, up über der Bahn
function slidePt(s, u, lat, up, o) { const k = Math.pow(1 - u, s.pw); return (o || V(0, 0, 0)).copy(s.S0).addScaledVector(s.out, 0.12 + u * s.Lh).addScaledVector(s.lat, lat || 0).addScaledVector(s.up, s.y1 - s.h + 0 + (s.h - s.y1) * k + (up || 0)); }
// f 0 … 1: Aufblasen; w halbe Breite der Bahn; y: Höhe des Bodens bzw. Wassers unter der Tür in Weltkoordinaten
function setSlide(id, f, L, w, floorY, color) {
  const s = SLIDES[id], e = s.e; s.g.visible = f > 0.01; if (!s.g.visible) { s.key = ''; return; }
  ACF.updateMatrixWorld(); s.S0.set(e.x, e.y - 0.02, e.sd * 1.9).applyMatrix4(ACF.matrixWorld);
  s.out.set(0, 0, e.sd).transformDirection(ACF.matrixWorld); s.out.y = 0; s.out.normalize(); s.lat.set(1, 0, 0).transformDirection(ACF.matrixWorld); s.lat.y = 0; s.lat.normalize();
  s.h = Math.max(0.05, s.S0.y - floorY); s.y1 = Math.min(0.32, s.h); s.pw = s.h < 1.2 ? 1.9 : 1.12; s.Lh = Math.sqrt(Math.max(4, L * L - s.h * s.h)); s.w = w;
  const key = [id, f.toFixed(2), w, s.S0.x.toFixed(2), s.S0.y.toFixed(2), s.S0.z.toFixed(2), s.h.toFixed(2)].join(); if (key === s.key) return; s.key = key;
  const r = 0.21 * (0.25 + 0.75 * f), len = 0.12 + 0.88 * smooth(f, 0, 0.75), sag = (1 - f) * 1.4, p = V(0, 0, 0);
  const put = (m, n, fn) => { const a = m.geometry.attributes.position; for (let i = 0; i <= NS; i++) { const u = i / NS * len; for (let j = 0; j < n; j++) { fn(u, j, i); p.y = Math.max(floorY + 0.02, p.y - sag * Math.sin(u * Math.PI) * 0.6); a.setXYZ(i * n + j, p.x, p.y, p.z); } } a.needsUpdate = true; m.geometry.computeVertexNormals(); };
  put(s.bed, 5, (u, j) => slidePt(s, u, (j / 4 * 2 - 1) * w, -0.02 - 0.05 * Math.sin(j / 4 * Math.PI), p));
  put(s.pad, 2, (u, j) => slidePt(s, u, (j ? 1 : -1) * 0.035, 0.0, p));
  s.tubes.forEach((m, k) => { const sd = k % 2 ? 1 : -1, low = k > 1; put(m, NC + 1, (u, j) => { const a = j / NC * TAU; slidePt(s, u, sd * (w + (low ? -0.12 : 0.05)) + Math.cos(a) * r, (low ? -0.24 : 0.1) + Math.sin(a) * r, p); }); });
  MS.tube.color.copy(lin(color || '#d9dbde'));
}
function hideSlides() { for (const k in SLIDES) { SLIDES[k].g.visible = false; SLIDES[k].key = ''; } }

/* ---------- Notbeleuchtung: Leuchtstreifen am Gang, Schilder über den Türen ---------- */
const stripM = new T.MeshBasicMaterial({ color: new T.Color(0.5, 2.6, 0.7) }), signM = new T.MeshBasicMaterial({ map: canvasTex(256, 96, (g, w, h) => { g.fillStyle = '#0a7d34'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '800 66px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('EXIT', w / 2, h / 2 + 4); }).t });
const FLOORL = group(ACF);
{ const L = []; for (const z of [-0.235, 0.235]) for (let X = 6; X < 36; X += 0.5) { const b = new T.BoxGeometry(0.34, 0.012, 0.03); b.translate(OX - X, FLY + 0.012, z); L.push(b); } FLOORL.add(new T.Mesh(merge(L), stripM));
  for (const e of NF.EXITS) { const b = mesh(new T.PlaneGeometry(0.46, 0.17), signM, FLOORL, [e.x, FLY + 2.02, e.sd * 1.12], [0, e.sd > 0 ? Math.PI : 0, 0]); b.renderOrder = 2; const c = mesh(new T.PlaneGeometry(0.4, 0.15), signM, FLOORL, [e.x - 0.55, FLY + 2.0, e.sd * 0.42], [0, -Math.PI / 2, 0]); c.renderOrder = 2; } }

/* ---------- Ausrüstung (vergrössert, damit man sie im Schnitt findet) ---------- */
const EQ = { g: group(ACF), ext: [], axe: [], meg: [] };
function extBottle(parent, pos, s, col) { const g = group(parent, pos); mesh(new T.CylinderGeometry(0.055, 0.055, 0.3, 16), mStd(col || '#c81e24', { roughness: 0.3 }), g, [0, 0.15, 0]); mesh(new T.SphereGeometry(0.055, 14, 8, 0, TAU, 0, Math.PI / 2), mStd(col || '#c81e24', { roughness: 0.3 }), g, [0, 0.3, 0]); mesh(new T.BoxGeometry(0.1, 0.035, 0.03), mStd('#1b1e22'), g, [0.03, 0.375, 0]); mesh(new T.CylinderGeometry(0.012, 0.02, 0.1, 8), mStd('#1b1e22'), g, [0.09, 0.35, 0], [0, 0, 1.2]); g.scale.setScalar(s); return g; }
[[3.35, 0.9], [5.95, 0.6], [14.0, 0.75], [24.4, 0.75], [35.75, 0.7]].forEach(([X, z], i) => EQ.ext.push({ g: extBottle(EQ.g, [OX - X, FLY + 0.55, z], 1.7), X, z, deck: i === 0 }));
[[3.1, 0.55], [36.55, 0.35]].forEach(([X, z]) => { const g = group(EQ.g, [OX - X, FLY + 1.0, z]); mesh(new T.CylinderGeometry(0.02, 0.02, 0.6, 10), mStd('#e0b020'), g); mesh(new T.BoxGeometry(0.24, 0.11, 0.035), mStd('#b9c0c8', { metalness: 0.9, roughness: 0.3 }), g, [0.05, 0.26, 0]); g.rotation.z = 0.35; EQ.axe.push({ g, X, z }); });
[[6.05, 1.2], [34.45, 1.15]].forEach(([X, z]) => { const g = group(EQ.g, [OX - X, FLY + 1.62, z]); mesh(new T.CylinderGeometry(0.15, 0.05, 0.3, 20, 1, true), mStd('#f3f5f7', { side: T.DoubleSide }), g, [0.1, 0, 0], [0, 0, -Math.PI / 2]); mesh(new T.CylinderGeometry(0.05, 0.05, 0.14, 14), mStd('#c81e24'), g, [-0.1, 0, 0], [0, 0, Math.PI / 2]); EQ.meg.push({ g, X, z }); });

/* ---------- Menschen: ein Skelett aus Teilen, alle als Instanzen ---------- */
const NP = NF.NPAX + 11, HIP = 0.88;
const HM = (function () {
  const cap = (r, l, y, sx, sz) => { const g = new T.CapsuleGeometry(r, l, TOUCH ? 2 : 3, TOUCH ? 7 : 9); g.scale(sx || 1, 1, sz || 1); g.translate(0, y, 0); return g; };
  const G = {
    torso: merge([cap(0.135, 0.34, 0.3, 0.85, 1.3), cap(0.12, 0.08, 0.02, 1, 1.25)]), vest: merge([cap(0.15, 0.2, 0.34, 1.15, 1.32), (() => { const g = new T.TorusGeometry(0.105, 0.05, 8, 16); g.rotateX(Math.PI / 2); g.translate(0.02, 0.57, 0); return g; })()]),
    head: merge([cap(0.1, 0.05, 0.75, 0.95, 0.84), cap(0.045, 0.06, 0.6)]), hair: (() => { const g = new T.SphereGeometry(0.112, 14, 8, 0, TAU, 0, Math.PI * 0.56); g.rotateZ(0.42); g.translate(-0.014, 0.79, 0); return g; })(),
    arm: merge([cap(0.045, 0.22, -0.13), (() => { const g = cap(0.038, 0.2, -0.13); g.rotateZ(0.35); g.translate(0, -0.27, 0); return g; })()]), hand: (() => { const g = new T.SphereGeometry(0.045, 8, 6); g.translate(0.095, -0.53, 0); return g; })(),
    thigh: cap(0.075, 0.3, -0.2), shin: cap(0.055, 0.3, -0.2), shoe: (() => { const g = new T.BoxGeometry(0.25, 0.08, 0.095); g.translate(0.055, -0.42, 0); return g; })(),
  };
  const n2 = { arm: 1, hand: 1, thigh: 1, shin: 1, shoe: 1 }, IM = {};
  for (const k in G) { const m = new T.InstancedMesh(G[k], mStd('#ffffff', { roughness: k === 'vest' ? 0.45 : 0.8 }), NP * (n2[k] ? 2 : 1)); m.frustumCulled = false; m.castShadow = k === 'torso' || k === 'head' || k === 'thigh' || k === 'shin'; m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.renderOrder = 1; scene.add(m); IM[k] = m; }
  const SH = ['#4c6f9c', '#9b4a55', '#c9c4b6', '#4d7a60', '#d0a24a', '#6b5f8f', '#2f3b4c', '#b7683f', '#7fa3b8', '#e4e2dc'], SK = ['#e0b896', '#d2a27c', '#b98a68', '#8d5b3e', '#6d4630', '#efcdb0'], HA = ['#2a1c14', '#5a3d24', '#1a1512', '#8a6a42', '#b9b3aa', '#3a2a1e'], TR = ['#2b3340', '#3d4048', '#55606e', '#6e5f4b', '#20262f'];
  const P2 = []; for (let i = 0; i < NP; i++) { const crew = i >= NF.NPAX, c = { crew }; const col = (k, hex) => { const q = lin(hex); if (n2[k]) { IM[k].setColorAt(2 * i, q); IM[k].setColorAt(2 * i + 1, q); } else IM[k].setColorAt(i, q); };
    const pick = L => L[Math.floor(rnd() * L.length)], sk = pick(SK), sh = crew ? (i >= NP - 2 ? '#f3f5f7' : '#a3174f') : pick(SH), tr = crew ? '#1c2433' : pick(TR);
    col('torso', sh); col('arm', sh); col('head', sk); col('hand', sk); col('hair', pick(HA)); col('thigh', tr); col('shin', tr); col('shoe', '#191b1f'); col('vest', '#f5c400'); c.sz = crew ? 1 : 0.92 + rnd() * 0.12; P2.push(c); }
  const B = new T.Matrix4(), L = new T.Matrix4(), M = new T.Matrix4(), qy = new T.Quaternion(), qz = new T.Quaternion(), ax = V(0, 1, 0), az = V(0, 0, 1), one = V(1, 1, 1), Z = new T.Matrix4().makeScale(0, 0, 0), sc = V(1, 1, 1), pp = V(0, 0, 0);
  const setK = (k, i, m) => IM[k].setMatrixAt(i, m);
  // p Hüfte (Welt oder mit Rahmen F), yaw um y (0 = +x), lean nach vorn, o: { th:[l,r], kn:[l,r], ar:[l,r], vest 0…1 } Winkel in rad nach vorn
  function set(i, p, yaw, lean, o, F) {
    qy.setFromAxisAngle(ax, yaw); qz.setFromAxisAngle(az, -lean); B.compose(p, qy.multiply(qz), sc.setScalar(P2[i].sz)); if (F) B.premultiply(F);
    setK('torso', i, B); setK('head', i, B); if (o.hood) setK('hair', i, Z); else setK('hair', i, B);
    if (o.vest > 0) { M.copy(B); L.makeScale(0.7 + 0.42 * o.vest, 1, 0.75 + 0.3 * o.vest); M.multiply(L); setK('vest', i, M); } else setK('vest', i, Z);
    for (let s = 0; s < 2; s++) { const z = s ? 1 : -1, j = 2 * i + s;
      qz.setFromAxisAngle(az, o.ar[s]); L.compose(pp.set(0, 0.5, z * 0.205), qz, one); M.multiplyMatrices(B, L); setK('arm', j, M); setK('hand', j, M);
      qz.setFromAxisAngle(az, o.th[s] + lean); L.compose(pp.set(0, 0, z * 0.09), qz, one); M.multiplyMatrices(B, L); setK('thigh', j, M);
      qz.setFromAxisAngle(az, -o.kn[s]); L.compose(pp.set(0, -0.42, 0), qz, one); M.multiply(L); setK('shin', j, M); setK('shoe', j, M); }
  }
  function hide(i) { for (const k in IM) if (n2[k]) { setK(k, 2 * i, Z); setK(k, 2 * i + 1, Z); } else setK(k, i, Z); }
  const POSE = { pilot: { th: [1.4, 1.4], kn: [1.1, 1.1], ar: [1.0, 1.0], vest: 0 }, sit: { th: [1.45, 1.45], kn: [1.4, 1.4], ar: [0.45, 0.45], vest: 0 }, brace: { th: [1.45, 1.45], kn: [1.55, 1.55], ar: [2.3, 2.3], vest: 0 }, stand: { th: [0, 0], kn: [0, 0], ar: [0.05, 0.05], vest: 0 }, slide: { th: [1.5, 1.42], kn: [0.12, 0.2], ar: [1.25, 1.25], vest: 0 }, raft: { th: [1.5, 1.45], kn: [0.9, 1.0], ar: [0.8, 0.8], vest: 0 } };
  const wk = { th: [0, 0], kn: [0, 0], ar: [0, 0], vest: 0 };
  const walk = (ph, a) => { const s = Math.sin(ph) * a; wk.th[0] = s; wk.th[1] = -s; wk.kn[0] = Math.max(0, -Math.cos(ph)) * a * 1.5; wk.kn[1] = Math.max(0, Math.cos(ph)) * a * 1.5; wk.ar[0] = -s * 0.9; wk.ar[1] = s * 0.9; return wk; };
  const done = () => { for (const k in IM) IM[k].instanceMatrix.needsUpdate = true; };
  return { IM, set, hide, POSE, walk, done };
})();
// Rauchschutzhaube (PBE) und Handfeuerlöscher der Crew
const PBE = [0, 1].map(() => { const m = mesh(new T.SphereGeometry(0.175, 20, 14), new T.MeshPhysicalMaterial({ color: lin('#f2c53a'), roughness: 0.2, transparent: true, opacity: 0.55, depthWrite: false }), ACF); m.scale.set(1, 1.15, 0.95); m.visible = false; return m; });
// Piloten: Maske mit Schlauch und Rauchschutzbrille
const PILY = E.CY + 0.13, PIL = [-0.56, 0.56].map(z => { const g = group(ACF, [OX - 3.52, PILY, z]); g.rotation.z = 0.12; const dk = mStd('#23272d', { roughness: 0.5 });
  const mk = mesh(new T.SphereGeometry(0.066, 14, 10), mStd('#5b6470', { roughness: 0.6 }), g, [0.085, 0.70, 0]); mk.scale.set(1.0, 1.05, 0.9); mesh(new T.CylinderGeometry(0.032, 0.026, 0.07, 12), dk, g, [0.145, 0.685, 0], [0, 0, 1.4]);
  const go = mesh(new T.CapsuleGeometry(0.036, 0.085, 4, 10), new T.MeshPhysicalMaterial({ color: lin('#9fd0e6'), roughness: 0.1, transparent: true, opacity: 0.75 }), g, [0.078, 0.79, 0], [Math.PI / 2, 0, 0]); go.scale.x = 0.9;
  mesh(new T.TorusGeometry(0.108, 0.011, 6, 24), dk, g, [0, 0.785, 0], [Math.PI / 2, 0, 0]);
  const c = new T.CatmullRomCurve3([V(0.16, 0.66, 0), V(0.19, 0.42, 0.06 * Math.sign(z)), V(0.10, 0.16, 0.24 * Math.sign(z)), V(0, 0.0, 0.34 * Math.sign(z))]); mesh(new T.TubeGeometry(c, 20, 0.013, 8), dk, g); return { g, z }; });
const HANDX = extBottle(ACF, [0, 0, 0], 1.15); HANDX.visible = false;

/* ---------- Wasser: Spritzer beim Aufsetzen ---------- */
const SPR = (function () {
  const N = TOUCH ? 700 : 1500, g = new T.BufferGeometry(), pos = new Float32Array(N * 3), a = new Float32Array(N * 2); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('a', new T.BufferAttribute(a, 2));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: glowT }, uH: { value: 800 }, uNight: U.uNight }, vertexShader: 'attribute vec2 a; varying float vA; uniform float uH; void main(){ vA = a.y; vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_PointSize = min(a.x * uH / -p.z, 220.0); }', fragmentShader: 'uniform sampler2D map; uniform float uNight; varying float vA; void main(){ float t = texture2D(map, gl_PointCoord).r; gl_FragColor = vec4(vec3(0.80, 0.86, 0.90) * mix(1.0, 0.07, uNight), t * vA); }' });
  const pts = new T.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 6; scene.add(pts);
  const L = Array.from({ length: N }, () => ({ l: 0 })); let k = 0;
  return { m, emit(p, v, s, life) { const o = L[k = (k + 1) % N]; o.p = p.clone(); o.v = v.clone(); o.s = s; o.l = o.L = life; }, clear() { for (const o of L) o.l = 0; this.step(0); },
    step(dt) { let any = 0; for (let i = 0; i < N; i++) { const o = L[i]; if (o.l > 0) { o.l -= dt; o.v.y -= 9.81 * dt; o.v.multiplyScalar(Math.max(0, 1 - 0.7 * dt)); o.p.addScaledVector(o.v, dt); const u = 1 - o.l / o.L; pos[3 * i] = o.p.x; pos[3 * i + 1] = o.p.y; pos[3 * i + 2] = o.p.z; a[2 * i] = o.s * (1 + 2.4 * u); a[2 * i + 1] = o.l > 0 ? 0.55 * (1 - u) : 0; any = 1; } else a[2 * i + 1] = 0; } g.attributes.position.needsUpdate = true; g.attributes.a.needsUpdate = true; pts.visible = !!any; } };
})();
