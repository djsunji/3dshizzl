// Dejans A321neo mit Cockpit (a321neo/src). Von aussen fliegt das Modell in km durch die Landschaft; für den Blick aus dem Cockpit wechselt
// es in eine eigene Szene in Metern, die über das Bild der Landschaft gezeichnet wird. Dazu Stauturbine (RAT), Blick auf Hydraulik und Strom,
// Schatten, Geisterflugzeug für den Vergleich und Gischt beim Wassern. Aufbau übernommen aus stabilised-approach/.
const headRot = t => (90 - t) * DEG;
let E;
try { E = window.makeA321Kabine(T, renderer, { srgb: false }); } catch (e) { console.error('A321', e); fail('The aircraft could not be built. Please reload the page.'); throw e; }
const AK = E.ck, ACF = E.ROOT, CG = E.PK(20.6, 3.6, 0), LEN = 0.0445, GH = 0.0036;
const ACP = new T.Group(); ACP.add(ACF); ACF.position.copy(CG).multiplyScalar(-1);      // Drehpunkt Schwerpunkt, in Metern
const PW = (X, y, z) => E.PK(X, y, z).sub(CG);
for (const k of ['cargo', 'fc', 'fuel', 'hyd', 'elec', 'pneu', 'ac', 'oxy', 'water', 'fire', 'lights', 'apu', 'doors', 'dims', 'glow', 'struct']) if (E.G[k]) E.G[k].visible = false;
ACF.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
const dimmed = new Set(); ACF.traverse(o => { for (const m of o.material ? [].concat(o.material) : []) if (m.envMapIntensity !== undefined && !dimmed.has(m)) { dimmed.add(m); m.envMapIntensity *= 0.45; } });
const CKBULK = E.pickables.filter(o => o.userData.pid === 'bulk' || o.userData.pid === 'pilotseat');
const inCab = v => v === 'pilot';
const OWN = group(scene), OWNM = group(OWN); OWN.rotation.order = 'YZX'; OWNM.scale.setScalar(0.001);
const cabScene = new T.Scene(), cabCam = new T.PerspectiveCamera(52, 1, 0.04, 60);
{ const h = new T.HemisphereLight(0xeaf2ff, 0x59606b, 0.85), k = new T.DirectionalLight(0xfff1dc, 0.8), r = new T.DirectionalLight(0xbfd6ff, 0.25); k.position.set(-3, 8, 4); r.position.set(6, 3, -6); cabScene.add(h, k, r); cabScene.userData = { h, k }; }
let inside = null;
function setInside(on) { if (on === inside) return; inside = on; for (const k of ['cabin', 'interior']) E.G[k].visible = on; CKBULK.forEach(o => { o.visible = !on; }); (on ? cabScene : OWNM).add(ACP); }
/* ---------- Geist (durchscheinend) für den Vergleich ---------- */
E.pose({ gear: 0, conf: 0, speedbrake: 0, spoiler: 0, ths: 0, pitch: 0, roll: 0, yaw: 0 }); setInside(false);
const GHM = new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color('#3d97ff') } }, transparent: true, depthWrite: true,
  vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.0); vP = p.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * p; }',
  fragmentShader: 'uniform vec3 uC; varying vec3 vN; varying vec3 vP; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(-vP))); gl_FragColor = vec4(mix(uC, vec3(0.86, 0.95, 1.0), 0.08 + 0.5 * f * f), 0.62 + 0.36 * pow(f, 1.4)); }' });
let GHOST = null;
function ghost() {
  if (GHOST) return GHOST; const p = ACP.parent, c0 = pose0; E.pose({ gear: 0, conf: 0, roll: 0, pitch: 0 }); pose0 = ''; p.remove(ACP); ACP.updateMatrixWorld(true); const g = new T.Group();
  (function walk(o) { if (!o.visible || o === E.rat.g) return; if (o.isMesh && !o.isInstancedMesh) { const m = new T.Mesh(o.geometry, GHM); m.matrixAutoUpdate = false; m.matrix.copy(o.matrixWorld); m.renderOrder = 4; m.raycast = () => {}; g.add(m); } o.children.forEach(walk); })(ACF);
  p.add(ACP); const h = group(scene), i = group(h); i.scale.setScalar(0.001); i.add(g); h.rotation.order = 'YZX'; h.visible = false; return GHOST = h;
}

/* ---------- Blick auf Hydraulik und Strom: Haut durchsichtig, tote Kreise grau ---------- */
const CUT = { on: false, dead: new T.MeshStandardMaterial({ color: '#8b95a1', roughness: 0.7, metalness: 0.1, transparent: true, opacity: 0.38, depthWrite: false }), off: [] };
for (const id of ['hyd_g', 'hyd_y']) E.byId[id].g.traverse(o => { if (o.isMesh) { o.userData.m0 = o.material; CUT.off.push(o); } });
function setCut(on) {
  if (on === CUT.on) return; CUT.on = on; for (const m of E.skinMats) { m.transparent = on; m.opacity = on ? 0.16 : 1; m.depthWrite = !on; m.needsUpdate = true; } for (const m of E.decalMats) m.opacity = on ? 0.22 : 1; E.G.hyd.visible = on; E.G.elec.visible = false;
  if (E.byId.sensoren) E.byId.sensoren.g.visible = !on;   // Antennen schweben sonst neben der durchsichtigen Haut
}
let deadK = '';
function cutState(r) { const k = r.on ? 'on' : 'off'; if (k === deadK) return; deadK = k; CUT.off.forEach(o => { o.material = r.on ? o.userData.m0 : CUT.dead; }); }

/* ---------- Schatten ---------- */
const shTex = (() => {
  const K = canvasTex(256, 256), g = K.g, m = 256 / 48, X = x => 128 + x * m, Z = z => 128 + z * m; g.filter = 'blur(2px)'; g.fillStyle = '#000';
  g.beginPath(); g.ellipse(X(0), Z(0), 22.3 * m, 2.1 * m, 0, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(X(5), Z(-2)); g.lineTo(X(-8), Z(-17.9)); g.lineTo(X(-10.5), Z(-17.9)); g.lineTo(X(-4), Z(-2)); g.lineTo(X(-4), Z(2)); g.lineTo(X(-10.5), Z(17.9)); g.lineTo(X(-8), Z(17.9)); g.lineTo(X(5), Z(2)); g.fill();
  g.beginPath(); g.moveTo(X(-15), Z(-1)); g.lineTo(X(-19.5), Z(-6.3)); g.lineTo(X(-21.5), Z(-6.3)); g.lineTo(X(-20), Z(-1)); g.lineTo(X(-20), Z(1)); g.lineTo(X(-21.5), Z(6.3)); g.lineTo(X(-19.5), Z(6.3)); g.lineTo(X(-15), Z(1)); g.fill();
  K.t.needsUpdate = true; return K.t;
})(), shGeo = new T.PlaneGeometry(1, 1); shGeo.rotateX(-Math.PI / 2);
const OWNSH = mesh(shGeo, new T.MeshBasicMaterial({ map: shTex, transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, color: '#0b1a12' }), scene); OWNSH.renderOrder = 2; OWNSH.raycast = () => {};
function setShadow(r, y, on) { const g = r.fl * FTK, agl = y - g, o = 0.42 * (1 - sstep(0.12, 0.9, agl)) * (r.ph === 'wet' ? 0 : 1); OWNSH.visible = on && o > 0.01; if (!OWNSH.visible) return; const t = Math.max(0, agl) / SUN.y, sx = r.x - SUN.x * t, sz = r.z - SUN.z * t; OWNSH.position.set(sx, floorFt(sx, sz) * FTK + (floorFt(sx, sz) < 1 ? 0.002 : 0.0028), sz); OWNSH.rotation.y = headRot(r.trk); OWNSH.scale.setScalar(LEN * 1.08); OWNSH.material.opacity = o; }

/* ---------- Gischt und Reifenrauch: Teilchen aus der Zeit gerechnet, darum auch rückwärts richtig ---------- */
const SPR = (() => {
  const K = canvasTex(64, 64), q = K.g.createRadialGradient(32, 32, 1, 32, 32, 31); q.addColorStop(0, 'rgba(255,255,255,.9)'); q.addColorStop(0.5, 'rgba(255,255,255,.34)'); q.addColorStop(1, 'rgba(255,255,255,0)'); K.g.fillStyle = q; K.g.fillRect(0, 0, 64, 64); K.t.needsUpdate = true;
  const N = COARSE ? 700 : 1500, g = new T.BufferGeometry(), P = new Float32Array(N * 3), A = new Float32Array(N * 2); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('aS', new T.BufferAttribute(A, 2)); const R = rnd(5), Q = [...Array(N)].map(() => [R(), R(), R(), R(), R()]);
  const m = new T.Points(g, new T.ShaderMaterial({ uniforms: { t: { value: K.t }, uPx: { value: 1 }, uC: { value: new T.Color('#f4f8fa') } }, transparent: true, depthWrite: false, vertexShader: 'attribute vec2 aS; uniform float uPx; varying float vA; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.0); vA = aS.y; gl_Position = projectionMatrix * p; gl_PointSize = clamp(aS.x / max(0.001, -p.z) * uPx, 1.0, 180.0); }', fragmentShader: 'uniform sampler2D t; uniform vec3 uC; varying float vA; void main(){ gl_FragColor = vec4(uC, texture2D(t, gl_PointCoord).a * vA); }' })); m.frustumCulled = false; m.renderOrder = 9; m.raycast = () => {}; m.visible = false; scene.add(m);
  // rows(t) liefert die Lage zur Zeit t; td Aufsetzen; wet Wasser
  return (rows, t, td, wet, end) => {
    const on = td !== undefined && t > td - 0.1 && t < end + 4; m.visible = on; if (!on) return; m.material.uniforms.uPx.value = renderer.domElement.height / (2 * Math.tan(camera.fov * DEG / 2)); m.material.uniforms.uC.value.set(wet ? (isDark() ? '#8fa0b4' : '#f4f8fa') : '#c9c9c6');
    const life = wet ? 2.6 : 2.2, dur = wet ? Math.min(14, end - td) : 7; for (let i = 0; i < N; i++) {
      const q = Q[i], ph = (t - td) / life - q[0], e = td + (Math.floor(ph) + q[0]) * life, a = t - e; let s = 0, al = 0;
      if (ph >= 0 && e < td + dur) { const r = rows(e), d = dirT(r.trk), n = dirT(r.trk + 90), sd = q[1] < 0.5 ? -1 : 1, k = r.gs / 150, sp = r.gs * KT / 1000 * (wet ? 0.45 : 0.08) * Math.exp(-a * 0.5), of = wet ? 0.0022 + q[2] * 0.0055 : 0.0038, up = wet ? (0.002 + 0.0075 * q[3]) * k : 0.0016 * q[3], back = wet ? 0.004 + q[4] * 0.018 : 0.004;
        P[i * 3] = r.x - d.x * back + d.x * sp * a + n.x * sd * (of + a * (wet ? 0.008 * k * (0.4 + q[2]) : 0.0012)); P[i * 3 + 2] = r.z - d.z * back + d.z * sp * a + n.z * sd * (of + a * (wet ? 0.008 * k * (0.4 + q[2]) : 0.0012)); P[i * 3 + 1] = Math.max(0.0003, r.fl * FTK + 0.0006 + up * a * 1.8 - (wet ? 0.0049 : -0.0005) * a * a); s = (wet ? 0.0022 + 0.0036 * a : 0.0016 + 0.0024 * a) * (0.6 + q[4]); al = (wet ? 0.30 : 0.22) * Math.min(1, a * 8) * Math.pow(1 - a / life, 1.2) * Math.min(1, k * 1.3); } else { P[i * 3 + 1] = -1; }
      A[i * 2] = s; A[i * 2 + 1] = al; } g.attributes.position.needsUpdate = g.attributes.aS.needsUpdate = true;
  };
})();

/* ---------- Lage, Klappen, Räder, Stauturbine ---------- */
var pose0 = '';
let fanA = 0, ratA = 0;
const _e = new T.Euler(0, 0, 0, 'YZX');
// Rad-Höhe r.ft → Schwerpunkt; beim Wassern sinkt der Rumpf bis zur Schwimmlage ein
function setAtt(g, r, k, sea, tt) {
  const agl = r.ft - r.fl; let up = GH * k, y = Y(r.ft); if (sea) up = lerp(0.0019, GH, sstep(0, 90, agl)) * k; if (r.ph === 'wet') { const u = sstep(0, 7, tt); up = lerp(0.0019, 0.0009, u); y = swellY(r.x, r.z, seaU.uT.value) * 0.8; }
  g.position.set(r.x, y + up, r.z); g.rotation.set(r.bank * DEG, headRot(r.trk), r.pitch * DEG);
}
const tdOf = () => (U ? U.P.td : FL.P.td), isSea = () => (U ? U.td ? U.td.wet : groundFt(S.ac.x, S.ac.z) < 3 : FL.res.k === 'sea');
function placeAc() {
  const a = S.ac; if (!a) return; const k = OWN.scale.x, cab = inCab(S.view), q = v => Math.round(v * 40) / 40; setInside(cab); setCut(S.cut && !cab && !S.quiz && near()); if (CUT.on) cutState(a);
  const da = a.bank < -2 ? -1 : a.bank > 2 ? 1 : 0, p = { gear: q(a.gear), conf: q(Math.min(1, a.conf)), roll: q(da * 0.15), pitch: q(clamp((a.ph === 'flare' ? 0.35 : 0.1), -0.6, 0.8)), spoiler: 0 }, pk = JSON.stringify(p); if (pk !== pose0) { pose0 = pk; E.pose(p); }
  E.rat.set(a.rat, ratA); const td = tdOf(), sea = isSea(); setAtt(OWN, a, k, sea, td === undefined ? 0 : S.t - td); setShadow(a, OWN.position.y, !cab && k < 1.2);
  const g = S.gh; if (g) { const G = ghost(), sep = Math.hypot(g.x - a.x, Y(g.ft - a.ft), g.z - a.z); G.visible = !cab && sep > LEN * k * 0.4 && !S.quiz; G.scale.setScalar(k); setAtt(G, g, k, false, 0); } else if (GHOST) GHOST.visible = false;
  const rows = U ? t => U.S[clamp(Math.round((t - U.S[0].t) / 0.1), 0, U.S.length - 1)] || a : t => at(FL, t); SPR(rows, S.t, td, sea, U ? S.t + 1 : FL.end);
  if (sea && td !== undefined && S.t > td) { const s0 = U ? U.td : FL.td, L = Math.hypot(a.x - s0.x, a.z - s0.z), d = dirT(a.trk); seaU.uWk.value.set(s0.x, s0.z, d.x, d.z); seaU.uWp.value.set(L + 0.012, 0.011, 0.9, 0); } else seaU.uWp.value.z = 0;
}
function spin(dt) { const a = S.ac; fanA += dt * (0.4 + 10 * a.n1); ratA += dt * 34 * (a.rat > 0.4 ? clamp(a.kt / 220, 0, 1.2) : 0); if (E.fans) E.fans.forEach(f => f.set(fanA)); }
// Von weitem grösser gezeichnet, nahe am Boden und aus der Nähe in echter Grösse
const near = () => S.view === 'chase' || S.view === 'rat' || S.view === 'rwy';
function scaleAc() { const m = near() || inCab(S.view) ? 1 : clamp(camera.position.distanceTo(OWN.position) * PX.k * 92 / LEN, 1, 260), low = sstep(0, 0.35, Y(S.ac.ft - S.ac.fl)); OWN.scale.setScalar(lerp(Math.min(m, 6), m, low)); }

/* ---------- Cockpit: Kamera am Kapitänssitz ---------- */
const _qo = new T.Quaternion(), _vo = V(0, 0, 0);
function cabCams() {
  const as = Math.max(0.55, camera.aspect), p = PW(2.82, 4.63, -0.5), t = PW(1.2, 4.46, -0.42); cabCam.fov = clamp(58 * (as < 1.1 ? 1.1 / as : 1) ** 0.6, 36, 78); cabCam.aspect = camera.aspect; cabCam.position.copy(p); cabCam.up.set(0, 1, 0); cabCam.lookAt(t); cabCam.updateProjectionMatrix(); cabCam.updateMatrixWorld(true);
  _qo.copy(OWN.quaternion); camera.quaternion.copy(_qo).multiply(cabCam.quaternion); camera.position.copy(OWN.position).add(_vo.copy(p).multiplyScalar(0.001).applyQuaternion(_qo));
  if (camera.fov !== cabCam.fov) { camera.fov = cabCam.fov; camera.updateProjectionMatrix(); setPx(); }
}
function outCam() { if (camera.fov !== 40) { camera.fov = 40; camera.updateProjectionMatrix(); setPx(); } }
function setPx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / (stage.clientHeight || 1); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
