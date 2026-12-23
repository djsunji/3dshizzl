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

/* ---------- Menschen: durchsichtig, mit Gehirn, Herz und Adern (gemeinsam/glasmensch.js) ---------- */
const GM = makeGlasmensch(T, { low: COARSE });
const INN = new T.Group(); ACF.add(INN);
const HIP = E.FLY + 0.53, HX = s => s.X + (s.biz ? 0.15 : 0.08), SEATS = [];
for (let r = 0; r < 4; r++) for (const z of [-1.32, -0.62, 0.62, 1.32]) SEATS.push({ X: 6.2 + r * 0.89, z, biz: 1 });
for (const r of E.rows) for (const z of r.six ? [-1.5, -1.0, -0.49, 0.49, 1.0, 1.5] : [-1.0, -0.49, 0.49, 1.0]) SEATS.push({ X: r.X, z });
const PK_ = 0.92, CAMX = 14.45, PAX = new T.Group(), PFOG = { value: 0 }; INN.add(PAX);
// Fluggäste: eine eingefrorene Figur für alle Sitze, nahe bei der Kamera ein feines Netz, weiter weg gröbere ohne die Beine, die der Sitz davor verdeckt; Farbe je Sitz
const PAXN = (() => { const R = rng(4711), TI = ['#8fc0ff', '#74dcc6', '#cda6ff', '#ffc08a', '#f7a3b5', '#a9d98a', '#9fb4d6'].map(c => new T.Color(c));
  SEATS.forEach((s, i) => { s.k = i; s.d = 2 + R() * 5; s.ph = R() * TAU; s.c = TI[Math.floor(R() * TI.length)]; if (R() < 0.9) s.pax = 1; });
  const sets = COARSE ? [[5, 0.35, 5, 99], [3.2, -1, 0, 5]] : [[4, 0.3, 7, 99], [2.8, 0.05, 3.6, 7], [1.8, -1, 0, 3.6]], all = SEATS.filter(s => s.pax); all.forEach(s => { s.dc = Math.abs(s.X - CAMX); }); all.sort((a, b) => b.dc - a.dc || Math.abs(b.z) - Math.abs(a.z));   // von hinten nach vorn, wegen der Durchsicht
  for (const [low, cut, d0, d1] of sets) {
    const L = all.filter(s => s.dc >= d0 && s.dc < d1), p = paxFig(low, cut), m = new T.Matrix4(), col = new Float32Array(L.length * 3); L.forEach((s, i) => col.set([s.c.r, s.c.g, s.c.b], i * 3));
    for (const q of p.children.filter(o => o.isMesh)) {
      const mt = q.material; mt.vertexShader = mt.vertexShader.replace('attribute vec4 aK;', 'attribute vec4 aK; attribute vec3 iC; varying vec3 vC;').replace('vK = aK;', 'vK = aK; vC = iC;').replace('modelViewMatrix * vec4', 'modelViewMatrix * instanceMatrix * vec4');
      mt.fragmentShader = mt.fragmentShader.replace('uniform vec3 uC;', 'varying vec3 vC; uniform float uFog;').replace(/\buC\b/g, 'vC').replace(/\}\s*$/, ' gl_FragColor.rgb = mix(vec3(.913, .933, .957), gl_FragColor.rgb, exp(-pow(uFog * vP.z, 2.))); }'); mt.uniforms.uFog = PFOG;
      q.geometry.setAttribute('iC', new T.InstancedBufferAttribute(col, 3)); const im = new T.InstancedMesh(q.geometry, mt, L.length); L.forEach((s, i) => { const v = E.PK(HX(s), HIP, s.z); m.makeScale(PK_, PK_, PK_).setPosition(v.x, v.y, v.z); im.setMatrixAt(i, m); });
      im.frustumCulled = false; im.raycast = () => {}; im.renderOrder = q.renderOrder; im.onBeforeRender = q.onBeforeRender; PAX.add(im);
    }
  }
  return all.length; })();
function paxFig(low, cut) {
  const G = makeGlasmensch(T, { low }), p = G.person({}); G.pose(p, { lean: -0.12, head: [0, 0, -0.12], hands: [V(0.3, 0.14, -0.08), V(0.31, 0.15, 0.08)], feet: [V(0.4, -0.5, -0.1), V(0.42, -0.5, 0.1)], out: 0.5 }); G.bake(p);
  p.children.forEach(q => { if (!q.isMesh) return; const g = q.geometry, ix = g.index.array, y = g.attributes.position, id = []; for (let i = 0; i < ix.length; i += 3) if (y.getY(ix[i]) > cut) id.push(ix[i], ix[i + 1], ix[i + 2]); g.setIndex(id); }); return p;
}

/* ---------- Masken in der Kabine: fallen aus der Serviceeinheit, werden ans Gesicht gezogen ---------- */
const MK = (() => {
  const n = SEATS.length, cup = new T.InstancedMesh(new T.CylinderGeometry(0.05, 0.036, 0.07, 20), new T.MeshStandardMaterial({ color: '#eca900', roughness: 0.6, envMapIntensity: 0.3 }), n), bag = new T.InstancedMesh(new T.SphereGeometry(0.05, 10, 7), new T.MeshStandardMaterial({ color: '#e6f3ea', roughness: 0.4, transparent: true, opacity: 0.7 }), n), pos = new Float32Array(n * 6), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
  const tube = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#f4fbff', transparent: true, opacity: 0.85 })), G = new T.Group(); for (const o of [cup, bag, tube]) { o.frustumCulled = false; G.add(o); } INN.add(G);
  SEATS.forEach(s => { s.top = E.PK(s.X + 0.18, s.biz ? 4.93 : 4.94, Math.sign(s.z) * (Math.abs(s.z) < 0.6 ? 1.0 : Math.min(1.3, Math.abs(s.z) + 0.06))); s.face = E.PK(HX(s) - 0.1 * PK_, HIP + 0.805 * PK_, s.z); });
  const m = new T.Matrix4(), q = new T.Quaternion(), v = V(0, 0, 0), one = V(1, 1, 1), ax = V(0, 0, 1), b = V(0, 0, 0); let k0 = '';
  return { set(t, drop, now) {
    G.visible = !!drop && t >= drop; if (!G.visible) return; const a = t - drop, k = a < 14 ? 'x' + now : Math.round(now / 90); if (k === k0) return; k0 = k;
    SEATS.forEach((s, i) => { const d = clamp(a / 0.7, 0, 1), u = s.pax ? sstep(s.d, s.d + 1.2, a) : 0; v.copy(s.top); v.y -= 0.62 * d * d + 0.05 * Math.sin(a * 9 + s.ph) * Math.exp(-a * 1.4); v.x += 0.03 * Math.sin(now / 700 + s.ph) * (1 - u); v.z += 0.02 * Math.cos(now / 800 + s.ph) * (1 - u); v.lerp(s.face, u); q.setFromAxisAngle(ax, u * Math.PI / 2); m.compose(v, q, one); cup.setMatrixAt(i, m); b.copy(v); b.y -= 0.07; b.x += 0.05 * u; m.compose(b, q.identity(), one); bag.setMatrixAt(i, m); pos.set([s.top.x, s.top.y, s.top.z, v.x, v.y + 0.03, v.z], i * 6); });
    cup.instanceMatrix.needsUpdate = bag.instanceMatrix.needsUpdate = true; g.attributes.position.needsUpdate = true;
  } };
})();

/* ---------- Piloten mit Schnellmaske (Schale grau, Kopfgeschirr rot) ---------- */
ACP.updateMatrixWorld(true);
const locOf = (o, y) => ACF.worldToLocal(o.localToWorld(V(0, y, 0))), STK = AK.COCKPIT.stick.map(g => locOf(g, 0.13)).sort((a, b) => a.z - b.z);
const PIL = [-0.56, 0.56].map((z, i) => {
  const s = i ? 1 : -1, g = GM.person({ tint: i ? '#74dcc6' : '#8fc0ff', stripes: i ? 3 : 4, headset: true }); g.position.copy(E.PK(2.86, 3.815, z)); INN.add(g);
  g.userData.legs.forEach(l => { l.kn.rotation.z = 0.06; });
  const m = new T.Group(), red = mStd('#d8262e', { roughness: 0.45 }); g.add(m); mesh(new T.SphereGeometry(0.055, 24, 16), mStd('#59626e', { transparent: true, opacity: 0.9 }), m, [0.092, 0.045, 0]).scale.set(0.85, 1, 0.9); mesh(new T.CylinderGeometry(0.024, 0.028, 0.045, 18), mStd('#c9ced6', { metalness: 0.5 }), m, [0.142, 0.035, 0], [0, 0, Math.PI / 2]);
  mesh(new T.TorusGeometry(0.1, 0.009, 8, 40), red, m, [-0.008, 0.075, 0], [Math.PI / 2, 0.22, 0]).scale.set(1.1, 0.86, 1); mesh(new T.TorusGeometry(0.128, 0.009, 8, 32, Math.PI), red, m, [-0.03, 0.1, 0], [0, Math.PI / 2, 0]).scale.set(0.72, 1, 1);
  const box = E.PK(2.88, 4.1, s * 1.25).sub(g.position), hose = new T.Mesh(new T.BufferGeometry(), mStd('#2b3035')); g.add(hose); hose.frustumCulled = false; return { g, s, m, box, hose, stk: STK[i].clone().sub(g.position), k: '' };
});
// u: Maske 0 in der Box, 1 auf dem Gesicht; out: bewusstlos, Kopf und Oberkörper sinken nach vorn; dose: Anteil der nutzbaren Zeit, der verbraucht ist
const _f = V(0, 0, 0), _w = V(0, 0, 0);
function setPilots(u, out, dose, now) {
  const lev = locOf(AK.COCKPIT.thr[0], 0.36);
  PIL.forEach((p, i) => {
    const d = p.g.userData, dz = clamp(dose, 0, 1) * (1 - out), nod = 0.1 * dz * Math.sin(now / 900 + i); d.state({ shut: out > 0.35 || Math.sin(now / 1100 + i * 2) > 0.992 || (dz > 0.6 && Math.sin(now / 700 + i) > 0.6), brain: (1 - 0.7 * dz) * (1 - out), sick: Math.max(0.45 * dz, 0.9 * out), beat: 1 + 0.4 * dz - 0.6 * out });
    d.up.rotation.z = -0.5 * out; d.hd.rotation.set(p.s * 0.22 * out, 0, -0.06 - 0.6 * out - nod); d.up.updateMatrix(); d.hd.updateMatrix();
    _f.set(0, 0, 0).applyMatrix4(d.hd.matrix).applyMatrix4(d.up.matrix); p.m.visible = p.hose.visible = u > 0.02; const a = _w.copy(_f).add(V(0.13, 0.03, p.s * 0.2)), v = p.m.position; if (u < 0.5) v.copy(p.box).lerp(a, u * 2); else v.copy(a).lerp(_f, u * 2 - 1); p.m.rotation.set(d.hd.rotation.x * u, 0, (d.up.rotation.z + d.hd.rotation.z) * u);
    // Aussenhand am Sidestick, beim Aufsetzen an der Maske; Innenhand des Kapitäns am Schubhebel, sonst im Schoss
    const grab = sstep(0, 0.12, u) * (1 - sstep(0.88, 1, u)), lap = s => V(0.3, 0.15, s * 0.09), ou = (i ? lap(1) : p.stk.clone()).lerp(v.clone().add(V(0.12, 0.02, p.s * 0.03)), grab).lerp(V(0.34, 0.12, p.s * 0.2), out), inn = (i ? lap(-1) : lev.clone().sub(p.g.position)).lerp(V(0.36, 0.12, -p.s * 0.12), out);
    GM.pose(p.g, { hands: i ? [inn, ou] : [ou, inn], out: 0.35 });
    const k = [u, out, nod].map(q => q.toFixed(3)).join(); if (k === p.k) return; p.k = k;
    if (u > 0.02) { p.hose.geometry.dispose(); const e = V(0.16, 0.02, 0).applyEuler(p.m.rotation).add(v); p.hose.geometry = new T.TubeGeometry(new T.CatmullRomCurve3([p.box, p.box.clone().lerp(e, 0.5).add(V(0.1, -0.2, 0)), e]), 24, 0.012, 8); }
  });
}
// Lehnen der Pilotensitze: im Blick von hinten durchscheinend, damit man die Menschen davor sieht
const SEATG = []; AK.g.traverse(o => { if (o.isMesh && /^(Pilot seats|Harnesses)$/.test(o.userData.sub || '')) { o.material = o.material.clone(); SEATG.push(o); } });
SEATG.forEach(o => { const m = o.material; m.transparent = true; m.opacity = 0.2; m.depthWrite = false; o.renderOrder = 6; });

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
  const mt = a.mask ? 1 : 0; maskU = dt < 0 || !S.play ? mt : clamp(maskU + Math.sign(mt - maskU) * dt * 0.5, 0, 1); if (Math.abs(maskU - mt) < 0.02) maskU = mt; outU = a.out ? sstep(0, 6, S.t - a.out) : 0; if (cab) { setPilots(maskU, outU, a.mask ? 0 : a.dose, performance.now()); PAX.visible = S.view === 'cabin'; }
  const L = LEAK[FL.o.leak], e = S.t - TEV; fogU = L.fast && e > 0 ? sstep(0, 0.6, e) * Math.exp(-Math.max(0, e - 1.5) / (L.A > 1 ? 4 : 6)) : 0; cabScene.fog.density = fogU * (S.view === 'deck' ? 0.32 : 0.2); PFOG.value = cabScene.fog.density;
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
