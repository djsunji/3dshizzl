// Dejans A321neo mit Cockpit und Kabine (a321neo/src). Von aussen fliegt das Modell in km durch die Alpen; für den Blick in Kabine und
// Cockpit wechselt es in eine eigene Szene in Metern, die über das Bild der Landschaft gezeichnet wird (wie in stabilised-approach/).
// Dazu Fluggäste, Sauerstoffmasken, zwei Piloten mit Schnellmasken, Nebel beim Druckabfall und der andere Verkehr (Abzüge der A321neo).
const headRot = t => (90 - t) * DEG;
let E;
try { E = window.makeA321Kabine(T, renderer, { srgb: false }); } catch (e) { console.error('A321', e); fail('The aircraft could not be built. Please reload the page.'); throw e; }
const AK = E.ck, ACF = E.ROOT, CG = E.PK(20.6, 3.6, 0), LEN = 0.0445;
const ACP = new T.Group(); ACP.add(ACF); ACF.position.copy(CG).multiplyScalar(-1);      // Drehpunkt Schwerpunkt, in Metern
const PW = (X, y, z) => E.PK(X, y, z).sub(CG);
for (const k of ['cargo', 'fc', 'fuel', 'hyd', 'elec', 'pneu', 'ac', 'oxy', 'water', 'fire', 'lights', 'apu', 'doors', 'dims', 'glow', 'struct']) if (E.G[k]) E.G[k].visible = false;
ACF.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
const dimmed = new Set(); ACF.traverse(o => { for (const m of o.material ? [].concat(o.material) : []) if (m.envMapIntensity !== undefined && !dimmed.has(m)) { dimmed.add(m); m.envMapIntensity *= 0.45; } });
const CKBULK = E.pickables.filter(o => o.userData.pid === 'bulk' || o.userData.pid === 'o2pax');
const inCab = v => v === 'cabin' || v === 'deck';
const OWN = group(scene), OWNM = group(OWN); OWN.rotation.order = 'YZX'; OWNM.scale.setScalar(0.001);
const cabScene = new T.Scene(), cabCam = new T.PerspectiveCamera(52, 1, 0.04, 60);
{ const h = new T.HemisphereLight(0xeaf2ff, 0x59606b, 0.62), k = new T.DirectionalLight(0xfff1dc, 0.5), r = new T.DirectionalLight(0xbfd6ff, 0.25); k.position.set(-3, 8, 4); r.position.set(6, 3, -6); cabScene.add(h, k, r); cabScene.fog = new T.FogExp2(0xe9eef4, 0); }
let inside = null;
function setInside(on) { if (on === inside) return; inside = on; for (const k of ['cabin', 'interior']) E.G[k].visible = on; CKBULK.forEach(o => { o.visible = !on; }); INN.visible = on; (on ? cabScene : OWNM).add(ACP); }

/* ---------- Menschen: runde Grundformen in einem Netz mit Eckenfarben; lokal +x nach vorn, Ursprung Hüfte ---------- */
function mergeCol(L) {   // [Geometrie, Farbe, Lage, Drehung um z, Skalierung]
  const P_ = [], N_ = [], C_ = [], m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), nm = new T.Matrix3(), v = V(0, 0, 0), c = new T.Color();
  for (const [g0, col, p, rz, s, rx] of L) { const g = g0.index ? g0.toNonIndexed() : g0, a = g.attributes.position, n = g.attributes.normal; c.set(col); e.set(rx || 0, 0, rz || 0); q.setFromEuler(e); m.compose(V(...p), q, V(...(s || [1, 1, 1]))); nm.getNormalMatrix(m); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m); P_.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); N_.push(v.x, v.y, v.z); C_.push(c.r, c.g, c.b); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P_, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N_, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C_, 3)); return g;
}
function human(o) {
  const q = o.q || 1, cap = (r, l) => new T.CapsuleGeometry(r, l, 3 * q, 8 * q), sph = r => new T.SphereGeometry(r, 12 * q, 9 * q), hy = o.hy || 0.74, hx = o.hx === undefined ? -0.04 : o.hx, tl = hy - 0.42, L = [];
  L.push([cap(0.15, Math.max(0.12, tl)), o.shirt, [hx - 0.06, 0.2 + tl / 2, 0], 0.1, [0.78, 1, 1.18]], [sph(0.15), o.tr, [-0.02, 0.07, 0], 0, [1, 0.55, 1.15]]);
  for (const s of [-1, 1]) L.push([cap(0.068, 0.32), o.tr, [0.2, 0.06, s * 0.095], Math.PI / 2], [cap(0.053, 0.3), o.tr, [0.41, -0.17, s * 0.095], 0.08], [cap(0.045, 0.14), '#1a1d22', [0.45, -0.4, s * 0.095], Math.PI / 2], [cap(0.047, 0.2), o.shirt, [hx - 0.07, hy - 0.36, s * 0.19], 0.2], [cap(0.04, 0.2), o.long ? o.shirt : o.skin, [hx + 0.08, hy - 0.52, s * 0.19], Math.PI / 2 - 0.1], [sph(0.042), o.skin, [hx + 0.22, hy - 0.54, s * 0.18], 0, [1.3, 0.7, 0.9]], [sph(0.02), o.skin, [hx - 0.005, hy, s * 0.088], 0, [0.6, 1, 0.5]]);
  L.push([new T.CylinderGeometry(0.045, 0.055, 0.1, 10), o.skin, [hx - 0.01, hy - 0.13, 0]], [sph(0.1), o.skin, [hx, hy, 0], 0, [0.95, 1.12, 0.86]], [new T.SphereGeometry(0.107, 12 * q, 8 * q, 0, TAU, 0, Math.PI * 0.55), o.hair, [hx - 0.016, hy + 0.012, 0], 0.34, [0.98, 1.1, 0.93]]);
  if (o.bun) L.push([sph(0.075), o.hair, [hx - 0.07, hy - 0.05, 0], 0, [0.8, 1.5, 1.1]]);
  if (o.stripes) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) L.push([new T.BoxGeometry(0.012, 0.006, 0.05), '#e2b23a', [hx - 0.03 - k * 0.022, hy - 0.205, s * 0.15]]);
  return mergeCol(L);
}
const INN = new T.Group(); ACF.add(INN); const vcM = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0, envMapIntensity: 0.35, color: '#c9ced4' });
const HIP = E.FLY + 0.5, SEATS = [];
for (let r = 0; r < 4; r++) for (const z of [-1.32, -0.62, 0.62, 1.32]) SEATS.push({ X: 6.2 + r * 0.89, z, biz: 1 });
for (const r of E.rows) for (const z of r.six ? [-1.5, -1.0, -0.49, 0.49, 1.0, 1.5] : [-1.0, -0.49, 0.49, 1.0]) SEATS.push({ X: r.X, z });
const PAXN = (() => { const R = rng(4711), sk = ['#d9b08d', '#8d5b3e', '#e6c7aa', '#b98a68', '#5f3d2a'], sh = ['#3d6fb8', '#b8486a', '#4f8f5b', '#d9dde3', '#7a5ea8', '#d08a3a', '#39424f', '#7fa8c9'], ha = ['#2a1c14', '#6b4a2b', '#a9804b', '#8b8f95', '#141210'], K = 8, L = [...Array(K)].map(() => []);
  SEATS.forEach((s, i) => { s.k = i; s.d = 2 + R() * 5; s.ph = R() * TAU; if (R() < 0.9) { s.pax = 1; L[Math.floor(R() * K)].push(s); } });
  L.forEach((a, k) => { const im = new T.InstancedMesh(human({ shirt: sh[k], skin: sk[k % 5], hair: ha[(k * 3) % 5], tr: k % 2 ? '#2b3340' : '#565d68', long: k % 3 === 0, bun: k % 2 }), vcM, a.length), m = new T.Matrix4(); a.forEach((s, i) => { const p = E.PK(s.X + 0.3, HIP, s.z); m.makeTranslation(p.x, p.y, p.z); im.setMatrixAt(i, m); }); im.frustumCulled = false; INN.add(im); }); return SEATS.filter(s => s.pax).length; })();

/* ---------- Masken in der Kabine: fallen aus der Serviceeinheit, werden ans Gesicht gezogen ---------- */
const MK = (() => {
  const n = SEATS.length, cup = new T.InstancedMesh(new T.CylinderGeometry(0.058, 0.043, 0.08, 14, 1, true), new T.MeshStandardMaterial({ color: '#f2c21c', roughness: 0.45, side: T.DoubleSide, emissive: '#6b5200', emissiveIntensity: 0.2 }), n), bag = new T.InstancedMesh(new T.SphereGeometry(0.05, 10, 7), new T.MeshStandardMaterial({ color: '#e6f3ea', roughness: 0.4, transparent: true, opacity: 0.7 }), n), pos = new Float32Array(n * 6), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
  const tube = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#f4fbff', transparent: true, opacity: 0.85 })), G = new T.Group(); for (const o of [cup, bag, tube]) { o.frustumCulled = false; G.add(o); } INN.add(G);
  SEATS.forEach(s => { s.top = E.PK(s.X + 0.18, s.biz ? 4.93 : 4.94, Math.sign(s.z) * (Math.abs(s.z) < 0.6 ? 1.0 : Math.min(1.3, Math.abs(s.z) + 0.06))); s.face = E.PK(s.X + 0.3 - 0.1, HIP + 0.7, s.z); });
  const m = new T.Matrix4(), q = new T.Quaternion(), v = V(0, 0, 0), one = V(1, 1, 1), ax = V(0, 0, 1), b = V(0, 0, 0); let k0 = '';
  return { set(t, drop, now) {
    G.visible = !!drop && t >= drop; if (!G.visible) return; const a = t - drop, k = a < 14 ? 'x' + now : Math.round(now / 90); if (k === k0) return; k0 = k;
    SEATS.forEach((s, i) => { const d = clamp(a / 0.7, 0, 1), u = s.pax ? sstep(s.d, s.d + 1.2, a) : 0; v.copy(s.top); v.y -= 0.62 * d * d + 0.05 * Math.sin(a * 9 + s.ph) * Math.exp(-a * 1.4); v.x += 0.03 * Math.sin(now / 700 + s.ph) * (1 - u); v.z += 0.02 * Math.cos(now / 800 + s.ph) * (1 - u); v.lerp(s.face, u); q.setFromAxisAngle(ax, u * Math.PI / 2); m.compose(v, q, one); cup.setMatrixAt(i, m); b.copy(v); b.y -= 0.07; b.x += 0.05 * u; m.compose(b, q.identity(), one); bag.setMatrixAt(i, m); pos.set([s.top.x, s.top.y, s.top.z, v.x, v.y + 0.03, v.z], i * 6); });
    cup.instanceMatrix.needsUpdate = bag.instanceMatrix.needsUpdate = true; g.attributes.position.needsUpdate = true;
  } };
})();

/* ---------- Piloten mit Schnellmaske (Schale grau, Kopfgeschirr rot) ---------- */
const PIL = [-0.56, 0.56].map((z, i) => {
  const g = new T.Group(); g.position.copy(E.PK(2.86, 3.815, z)); INN.add(g); const body = mesh(human({ q: 2, shirt: '#f3f5f7', skin: i ? '#b98a68' : '#e0b896', hair: i ? '#2a1c14' : '#5a3d24', tr: '#1c2433', hy: 0.86, hx: 0.08, long: true, stripes: true, bun: !i }), vcM, g);
  const m = new T.Group(), red = mStd('#d8262e', { roughness: 0.45 }); g.add(m); mesh(new T.SphereGeometry(0.062, 18, 12), mStd('#59626e'), m, [0.085, -0.035, 0]).scale.set(0.9, 1, 0.9); mesh(new T.CylinderGeometry(0.026, 0.03, 0.05, 14), mStd('#c9ced6', { metalness: 0.5 }), m, [0.145, -0.05, 0], [0, 0, Math.PI / 2]);
  mesh(new T.TorusGeometry(0.108, 0.013, 8, 36), red, m, [-0.005, 0.01, 0], [Math.PI / 2 - 0.0, 0.25, 0]); mesh(new T.TorusGeometry(0.118, 0.013, 8, 30, Math.PI), red, m, [-0.012, 0.0, 0], [0, Math.PI / 2, 0]);
  const box = E.PK(2.88, 4.1, Math.sign(z) * 1.25).sub(g.position), hose = new T.Mesh(new T.BufferGeometry(), mStd('#2b3035')); g.add(hose); hose.frustumCulled = false; return { g, body, m, box, hose, face: V(0.08, 0.86, 0), u: -1 };
});
function setPilots(u, out) {   // u 0 in der Box, 1 auf dem Gesicht; out: bewusstlos, Kopf und Oberkörper sinken nach vorn
  for (const p of PIL) { p.body.rotation.z = -0.42 * out; p.body.position.y = -0.02 * out; if (p.u === u) continue; p.u = u; p.m.visible = p.hose.visible = u > 0.02; const a = V(0.15, 0.95, 0).add(V(0, 0, p.box.z * 0.4)); p.m.position.copy(u < 0.5 ? p.box.clone().lerp(a, u * 2) : a.lerp(p.face, u * 2 - 1)); if (u > 0.02) { p.hose.geometry.dispose(); const e = p.m.position.clone().add(V(0.14, -0.07, 0)); p.hose.geometry = new T.TubeGeometry(new T.CatmullRomCurve3([p.box, p.box.clone().lerp(e, 0.5).add(V(0.06, -0.16, 0)), e]), 16, 0.012, 7); } }
}

/* ---------- Abzüge für den Verkehr ---------- */
E.pose({ gear: 0, conf: 0, speedbrake: 0, spoiler: 0 }); setInside(false);
function flatCopy() {
  const p = ACP.parent; p.remove(ACP); ACP.updateMatrixWorld(true); const g = new T.Group();
  (function walk(o) { if (!o.visible) return; if (o.isMesh && !o.isInstancedMesh) { const m = new T.Mesh(o.geometry, o.material); m.matrixAutoUpdate = false; m.matrix.copy(o.matrixWorld); m.raycast = () => {}; g.add(m); } o.children.forEach(walk); })(ACF);
  p.add(ACP); const h = group(scene), i = group(h); i.scale.setScalar(0.001); i.add(g); h.rotation.order = 'YZX'; h.visible = false; return h;
}
let TRG = null; const traffic = () => TRG || (TRG = TRAF.map(() => flatCopy()));

/* ---------- Lage, Klappen, Triebwerke ---------- */
let pose0 = '', fanA = 0, maskU = 0, outU = 0, fogU = 0;
function placeAc(dt) {
  const a = S.ac, q = v => Math.round(v * 40) / 40, cab = inCab(S.view); setInside(cab);
  const p = { gear: q(a.gear), conf: 0, speedbrake: q(a.sb), roll: q(clamp((a.bank > 2 ? 1 : a.bank < -2 ? -1 : 0) * 0.15, -1, 1)) }, pk = JSON.stringify(p); if (pk !== pose0) { pose0 = pk; E.pose(p); }
  OWN.position.set(a.x, Y(a.h), a.z); OWN.rotation.set(a.bank * DEG, headRot(a.hdg), a.pitch * DEG * (cab ? 1 : 1.25));
  const mt = a.mask ? 1 : 0; maskU = dt < 0 || !S.play ? mt : clamp(maskU + Math.sign(mt - maskU) * dt * 0.5, 0, 1); if (Math.abs(maskU - mt) < 0.02) maskU = mt; outU = a.out ? sstep(0, 6, S.t - a.out) : 0; if (cab) setPilots(maskU, outU);
  const L = LEAK[FL.o.leak], e = S.t - TEV; fogU = L.fast && e > 0 ? sstep(0, 0.6, e) * Math.exp(-Math.max(0, e - 1.5) / (L.A > 1 ? 4 : 6)) : 0; cabScene.fog.density = fogU * (S.view === 'deck' ? 0.32 : 0.2);
}
function spinFans(dt) { fanA += dt * (S.ac && FL.PH[S.ac.i] === 'desc' ? 4 : 9); if (E.fans) for (const f of E.fans) f.set(fanA); }
const SEATV = { cabin: () => ({ p: PW(14.45, 5.06, 0.0), t: PW(20.0, 4.3, 0.0), fov: 60 }), deck: () => ({ p: PW(3.75, 4.98, 0.0), t: PW(1.6, 4.36, 0.0), fov: 72 }) };
const _qo = new T.Quaternion(), _vo = V(0, 0, 0), LOOK = { yaw: 0, pitch: 0 };
function cabCams() {
  const c = SEATV[S.view](), as = Math.max(0.55, camera.aspect); cabCam.fov = clamp(c.fov * (as < 1.1 ? 1.1 / as : 1) ** 0.6, 36, 84); cabCam.aspect = camera.aspect; cabCam.position.copy(c.p); cabCam.up.set(0, 1, 0); cabCam.lookAt(c.t); cabCam.rotateOnWorldAxis(V(0, 1, 0), LOOK.yaw); cabCam.rotateX(LOOK.pitch); cabCam.updateProjectionMatrix(); cabCam.updateMatrixWorld(true);
  _qo.copy(OWN.quaternion); camera.quaternion.copy(_qo).multiply(cabCam.quaternion); camera.position.copy(OWN.position).add(_vo.copy(c.p).multiplyScalar(0.001).applyQuaternion(_qo)); setFov(cabCam.fov);
}
function setFov(f) { if (Math.abs(camera.fov - f) > 0.01) { camera.fov = f; camera.updateProjectionMatrix(); setPx(); } }
function setPx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / (stage.clientHeight || 1); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
{ let d = null; cv.addEventListener('pointerdown', e => { if (inCab(S.view)) d = [e.clientX, e.clientY]; }); window.addEventListener('pointermove', e => { if (!d || !inCab(S.view)) return; LOOK.yaw = clamp(LOOK.yaw + (e.clientX - d[0]) * 0.004, -Math.PI, Math.PI); LOOK.pitch = clamp(LOOK.pitch + (e.clientY - d[1]) * 0.003, -0.8, 0.8); d = [e.clientX, e.clientY]; dirty = true; }); window.addEventListener('pointerup', () => { d = null; }); window.addEventListener('pointercancel', () => { d = null; }); }

/* ---------- Bildschirme im Cockpit: PFD, Triebwerke, Kabinendruck ---------- */
let scrT = -1e9;
function drawScreens(now) {
  if (S.view !== 'deck' || Math.abs(now - scrT) < 110) return; scrT = now; const a = S.ac, D = '#3ce46c', B = '#33d3ff', W = '#f1f3f5', R_ = '#ff3a33', A_ = '#ff9d1e', dn = a.ph === 'desc', c = S.mode === 'game' ? GAME.c : null, tgt = a.ph === 'crz' ? FL.o.fl * 100 : (c ? c.alt : FL.o.alt) === '100' ? 10000 : a.floor, j = Math.min(FL.n - 1, a.i + 1), eng = [['AP1', W], ['1 FD 2', W], ['A/THR', W]];
  const fma = dn ? [[['THR IDLE', D]], [['OP DES', D], ['ALT', B]], [['HDG', D]], [], eng] : [[['SPEED', D]], [['ALT', D]], [['HDG', D]], [], eng];
  const s = { pwr: 1, roll: a.bank * DEG, pitch: a.pitch, slip: 0, fd: 1, fdp: 0, fdr: 0, ias: a.cas, iasT: Math.round(dn ? (FL.o.spd === 'max' && !c || c && c.spd === 'max' ? SPD.max.v : FL.A.cas[TEV]) : a.cas), spdMan: dn, vmax: Math.min(AC.vmo, mCas(AC.mmo, a.h)), vls: 200, trend: (FL.A.cas[j] - FL.A.cas[a.i]) * 10, mach: a.mach, alt: a.h, altT: tgt, altMan: true, gnd: false, vs: a.vs, hdg: a.hdg, trk: a.hdg, fma, std: true, ils: null };
  for (const d of AK.DU.pfd) AK.drawPFD(d, s); AK.drawISIS(AK.DU.isis, s); const warn = a.ca > CAB.warn, n1 = dn ? 0.31 : 0.83;
  AK.drawEWD(AK.DU.ewd, { pwr: 1, n1: [n1, n1], n2: [0.6 + n1 * 0.38, 0.6 + n1 * 0.38], thr: dn ? 0 : 0.74, lim: ['CLB', '88.0%'], fob: 8600, slat: 0, flap: 0, conf: '0', memo: [] });
  { const x = AK.DU.ewd.x; x.fillStyle = '#000'; x.fillRect(0, 372, 512, 140); x.textBaseline = 'middle'; if (warn) { AK.tx(x, 'CAB PR EXCESS CAB ALT', 14, 396, R_, 22, 'left', 600); AK.tx(x, '-CREW OXY MASKS…ON', 26, 424, a.mask ? D : B, 20); AK.tx(x, '-EMER DESCENT…INITIATE', 26, 450, a.ph !== 'crz' ? D : B, 20); if (a.sb > 0.5) AK.tx(x, 'SPEED BRK', 498, 480, A_, 20, 'right', 600); } else AK.tx(x, 'NO SMOKING', 14, 396, D, 20); AK.duEnd(AK.DU.ewd); }
  { const d = AK.DU.sd, x = AK.duBegin(d), dp = Math.max(0, (pAt(a.ca) - pAt(a.h)) / 68.95), vs = (FL.A.ca[j] - FL.A.ca[a.i]) * 60; AK.tx(x, 'CAB PRESS', 20, 28, W, 24, 'left', 600); AK.tx(x, 'CAB ALT', 256, 120, W, 24, 'center', 600); AK.tx(x, f10(a.ca).replace(',', ''), 256, 170, a.ca > 9550 ? R_ : D, 58, 'center', 700); AK.tx(x, 'FT', 370, 176, B, 20); AK.tx(x, 'V/S', 110, 260, W, 22, 'center', 600); AK.tx(x, String(clamp(Math.round(vs / 50) * 50, -9950, 9950)), 110, 300, Math.abs(vs) > 1750 ? A_ : D, 36, 'center', 600); AK.tx(x, 'FT/MIN', 110, 334, B, 16, 'center'); AK.tx(x, 'ΔP', 402, 260, W, 22, 'center', 600); AK.tx(x, dp.toFixed(1), 402, 300, dp < 0.4 ? A_ : D, 36, 'center', 600); AK.tx(x, 'PSI', 402, 334, B, 16, 'center'); AK.duEnd(d); }
  AK.DU.nd.forEach(d => AK.drawND(d, Object.assign({}, s, { gs: a.gs, tas: a.tas, air: false, rng: 80 })));
  const K = AK.COCKPIT; if (K.thr) K.thr.forEach(g => { g.rotation.z = -0.30 + (dn ? 0 : 0.74) * 0.65; }); if (K.sb) K.sb.rotation.z = 0.30 - a.sb * 0.6;
}
