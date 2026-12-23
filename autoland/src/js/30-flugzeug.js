// Übernommen aus stabilised-approach/, neu: Nase und Flugweg getrennt (Vorhaltewinkel), Seitenruder, startendes Flugzeug über dem Localizer.
// Dejans A321neo mit Cockpit (a321neo/src). Von aussen fliegt das Modell in km durch die Landschaft; für den Blick aus dem Cockpit wechselt
// es in eine eigene Szene in Metern, die über das Bild der Landschaft gezeichnet wird (so bleibt beides scharf). Dazu Schatten, das
// Geisterflugzeug für den Vergleich und ein startendes Flugzeug, das den Localizer stört.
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
{ const h = new T.HemisphereLight(0xeaf2ff, 0x59606b, 0.85), k = new T.DirectionalLight(0xffdcae, 0.9), r = new T.DirectionalLight(0xbfd6ff, 0.25); k.position.set(-3, 8, 4); r.position.set(6, 3, -6); cabScene.add(h, k, r); cabScene.userData = { h, k }; }
let inside = null;
const CKLIGHT = [];   // Cockpitlicht des A321neo: Reichweite in Metern, darum nur in cabScene an
function setInside(on) { if (on === inside) return; inside = on; for (const k of ['cabin', 'interior']) E.G[k].visible = on; CKBULK.forEach(o => { o.visible = !on; }); CKLIGHT.forEach(o => { o.visible = on; }); (on ? cabScene : OWNM).add(ACP); }
/* ---------- Abzüge: Geist (durchscheinend) und Flugzeug auf der Piste ---------- */
E.pose({ gear: 1, conf: 5, speedbrake: 0, spoiler: 0, ths: 0, pitch: 0, roll: 0, yaw: 0 }); setInside(false);
function flatCopy(mat) {
  const p = ACP.parent; p.remove(ACP); ACP.updateMatrixWorld(true); const g = new T.Group();
  (function walk(o) { if (!o.visible) return; if (o.isMesh && !o.isInstancedMesh) { const m = new T.Mesh(o.geometry, mat || o.material); m.matrixAutoUpdate = false; m.matrix.copy(o.matrixWorld); m.renderOrder = mat ? 4 : o.renderOrder; m.raycast = () => {}; g.add(m); } o.children.forEach(walk); })(ACF);
  p.add(ACP); const h = group(scene), i = group(h); i.scale.setScalar(0.001); i.add(g); h.rotation.order = 'YZX'; h.visible = false; return h;
}
const GHM = new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color('#3d97ff') } }, transparent: true, depthWrite: true,
  vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.0); vP = p.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * p; }',
  fragmentShader: 'uniform vec3 uC; varying vec3 vN; varying vec3 vP; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(-vP))); gl_FragColor = vec4(mix(uC, vec3(0.86, 0.95, 1.0), 0.08 + 0.5 * f * f), 0.62 + 0.36 * pow(f, 1.4)); }' });
let GHOST = null, DEP = null;
const ghost = () => GHOST || (GHOST = flatCopy(GHM));
// Startendes Flugzeug: hebt vor dem Pistenende ab und fliegt über die Localizer-Antenne
function departing(t) { if (!DEP) DEP = flatCopy(null); const u = Math.max(0, t), run = 0.55 - 0.079 * u, x = THR09.x + run, h = Math.max(0, u - 1) * 0.0125; DEP.position.set(x, FLOOR + GH + Math.min(h, 0.9), 0); DEP.rotation.set(0, headRot(270), clamp(u * 5, 0, 13) * DEG); return DEP; }

/* ---------- Schatten ---------- */
const shTex = (() => {
  const K = canvasTex(256, 256), g = K.g, m = 256 / 48, X = x => 128 + x * m, Z = z => 128 + z * m; g.filter = 'blur(2px)'; g.fillStyle = '#000';
  g.beginPath(); g.ellipse(X(0), Z(0), 22.3 * m, 2.1 * m, 0, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(X(5), Z(-2)); g.lineTo(X(-8), Z(-17.9)); g.lineTo(X(-10.5), Z(-17.9)); g.lineTo(X(-4), Z(-2)); g.lineTo(X(-4), Z(2)); g.lineTo(X(-10.5), Z(17.9)); g.lineTo(X(-8), Z(17.9)); g.lineTo(X(5), Z(2)); g.fill();
  g.beginPath(); g.moveTo(X(-15), Z(-1)); g.lineTo(X(-19.5), Z(-6.3)); g.lineTo(X(-21.5), Z(-6.3)); g.lineTo(X(-20), Z(-1)); g.lineTo(X(-20), Z(1)); g.lineTo(X(-21.5), Z(6.3)); g.lineTo(X(-19.5), Z(6.3)); g.lineTo(X(-15), Z(1)); g.fill();
  K.t.needsUpdate = true; return K.t;
})(), shGeo = new T.PlaneGeometry(1, 1); shGeo.rotateX(-Math.PI / 2);
const shadow = () => { const m = mesh(shGeo, new T.MeshBasicMaterial({ map: shTex, transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, color: '#0b1a12' }), scene); m.renderOrder = 2; m.raycast = () => {}; return m; };
const OWNSH = shadow(), FLOOR = THR_FT * FTK + 0.0008;
function setShadow(sm, x, y, z, trk, len, on) { const agl = y - THR_EL, o = 0.42 * (1 - sstep(0.12, 0.9, agl)); sm.visible = on && o > 0.01; if (!sm.visible) return; const t = Math.max(0, agl) / SUN.y, sx = x - SUN.x * t, sz = z - SUN.z * t; sm.position.set(sx, (agl < 0.02 ? FLOOR : hAt(sx, sz)) + 0.0025, sz); sm.rotation.y = headRot(trk); sm.scale.setScalar(len * 1.08); sm.material.opacity = o; }

/* ---------- Lage, Klappen, Räder, Triebwerke ---------- */
let pose0 = '', fanA = 0;
const LVA = { IDLE: 0, CL: 0.74, TOGA: 1 };
let levA = 0.74;
const setAtt = (g, r, k) => { g.position.set(r.x, Math.max(Y(r.ft), FLOOR) + GH * k, r.z); g.rotation.set(r.bank * DEG, headRot(r.hdg), r.pitch * DEG); };
function placeAc(dt) {
  const a = S.ac; if (!a) return; const k = OWN.scale.x, cab = inCab(S.view), q = v => Math.round(v * 40) / 40; setInside(cab);
  const da = a.bank < -1 ? -1 : a.bank > 1 ? 1 : 0, al = FL.P.align !== undefined && a.t >= FL.P.align && !a.ga && a.ph === 'flare' ? clamp(w180(a.hdg - 270) / 6, -1, 1) : a.ph === 'roll' ? clamp((FL.o.cw || 0) / 30 * a.kt / 140 + w180(a.hdg - 270) / 8, -0.6, 0.6) : 0;
  const p = { gear: q(a.gear), conf: q(a.conf), roll: q(clamp(da * 0.2, -1, 1)), pitch: q(clamp(((a.nz || 1) - 1) * 1.6 + 0.12, -0.6, 0.8)), yaw: q(-al), spoiler: a.ph === 'roll' && a.lev === 'IDLE' ? 1 : 0 }, pk = JSON.stringify(p); if (pk !== pose0) { pose0 = pk; E.pose(p); }
  setAtt(OWN, a, k); OWN.visible = S.view !== 'sys'; setShadow(OWNSH, a.x, Y(a.ft), a.z, a.hdg, LEN * k, !cab && S.view !== 'sys');
  const lv = LVA[a.lev] ?? 0.74; levA += dt < 0 ? lv - levA : clamp(lv - levA, -1.6 * dt, 1.6 * dt);
  const g = S.gh; if (g) { const G = ghost(), sep = Math.hypot(g.x - a.x, Y(g.ft - a.ft), g.z - a.z); G.visible = S.view !== 'sys' && sep > LEN * k * (cab ? 1.4 : 0.07); G.scale.setScalar(k); setAtt(G, g, k); } else if (GHOST) GHOST.visible = false;
  const b = FL.o.f === 'bend' && FL.P.fault !== undefined && S.t > FL.P.fault - 8 && S.t < FL.P.fault + 30; if (b) departing(S.t - FL.P.fault + 3); if (DEP) DEP.visible = b;
}
function spinFans(dt) { const a = S.ac; fanA += dt * (2 + 9 * a.n1); if (E.fans) E.fans.forEach(f => f.set(fanA)); }
// Von weitem grösser gezeichnet, am Boden und aus der Nähe in echter Grösse
function scaleAc() { const m = S.view === 'over' || S.view === 'side' || S.view === 'top' ? clamp(camera.position.distanceTo(OWN.position) * PX.k * 84 / LEN, 1, 30) : 1, low = sstep(0, 0.2, Y(S.ac.ft - THR_FT)); OWN.scale.setScalar(lerp(Math.min(m, 5), m, low)); }

/* ---------- Cockpit: Kameras am Kapitänssitz ---------- */
// p Auge, t Blickziel (Meter im Flugzeug)
const SEAT = { pilot: () => ({ p: PW(2.82, 4.63, -0.5), t: PW(1.2, 4.46, -0.44), fov: 58 }) };
const _qo = new T.Quaternion(), _vo = V(0, 0, 0);
function cabCams() {
  const c = SEAT[S.view](), as = Math.max(0.55, camera.aspect); cabCam.fov = clamp(c.fov * (as < 1.1 ? 1.1 / as : 1) ** 0.6, 36, 78); cabCam.aspect = camera.aspect; cabCam.position.copy(c.p); cabCam.up.set(0, 1, 0); cabCam.lookAt(c.t); cabCam.updateProjectionMatrix(); cabCam.updateMatrixWorld(true);
  _qo.copy(OWN.quaternion); camera.quaternion.copy(_qo).multiply(cabCam.quaternion); camera.position.copy(OWN.position).add(_vo.copy(c.p).multiplyScalar(0.001).applyQuaternion(_qo));
  if (camera.fov !== cabCam.fov) { camera.fov = cabCam.fov; camera.updateProjectionMatrix(); setPx(); }
}
function outCam() { if (camera.fov !== 40) { camera.fov = 40; camera.updateProjectionMatrix(); setPx(); } }
function setPx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / (stage.clientHeight || 1); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
