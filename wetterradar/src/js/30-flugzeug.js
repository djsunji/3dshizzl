// Dejans A321neo mit Cockpit (a321neo/src). Von aussen fliegt das Modell in km durch die Landschaft; für den Blick aus dem Cockpit wechselt
// es in eine eigene Szene in Metern (wie stabilised-approach). Neu: durchsichtiges Radom mit der flachen Antenne, die wirklich mit dem Radar schwenkt.
const headRot = t => (90 - t) * DEG;
let E;
try { E = window.makeA321Kabine(T, renderer, { srgb: false }); } catch (e) { console.error('A321', e); fail('The aircraft could not be built. Please reload the page.'); throw e; }
const AK = E.ck, ACF = E.ROOT, CG = E.PK(20.6, 3.6, 0), LEN = 0.0445, GH = 0.0036;
const ACP = new T.Group(); ACP.add(ACF); ACF.position.copy(CG).multiplyScalar(-1);
const PW = (X, y, z) => E.PK(X, y, z).sub(CG);
for (const k of ['cargo', 'fc', 'fuel', 'hyd', 'elec', 'pneu', 'ac', 'oxy', 'water', 'fire', 'lights', 'apu', 'doors', 'dims', 'glow', 'struct']) if (E.G[k]) E.G[k].visible = false;
ACF.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
const dimmed = new Set(); ACF.traverse(o => { for (const m of o.material ? [].concat(o.material) : []) if (m.envMapIntensity !== undefined && !dimmed.has(m)) { dimmed.add(m); m.envMapIntensity *= 0.45; } });
const CKBULK = E.pickables.filter(o => o.userData.pid === 'bulk' || o.userData.pid === 'pilotseat');
const inCab = v => v === 'pilot' || v === 'nd';
const OWN = group(scene), OWNM = group(OWN); OWN.rotation.order = 'YZX'; OWNM.scale.setScalar(0.001);
const cabScene = new T.Scene(), cabCam = new T.PerspectiveCamera(52, 1, 0.04, 60);
{ const h = new T.HemisphereLight(0xeaf2ff, 0x59606b, 0.85), k = new T.DirectionalLight(0xfff1dc, 0.8), r = new T.DirectionalLight(0xbfd6ff, 0.25); k.position.set(-3, 8, 4); r.position.set(6, 3, -6); cabScene.add(h, k, r); cabScene.userData = { h, k }; }
let inside = null;
function setInside(on) { if (on === inside) return; inside = on; for (const k of ['cabin', 'interior']) E.G[k].visible = on; CKBULK.forEach(o => { o.visible = !on; }); (on ? cabScene : OWNM).add(ACP); }

/* ---------- Antenne im Bug ---------- */
const RADOM = []; E.byId.radom.g.traverse(o => { if (o.isMesh) { const L = [].concat(o.material).map(m => { const c = m.clone(); c.userData = { op: m.opacity, tr: m.transparent, dw: m.depthWrite }; return c; }); o.material = Array.isArray(o.material) ? L : L[0]; o.userData.noRay = 1; RADOM.push(...L); } });
const ANT = new T.Group(), ANTT = new T.Group(); ANT.position.copy(AK.RADAR.position); ANT.position.x -= 0.16; AK.RADAR.visible = false; AK.RADAR.parent.add(ANT); ANT.add(ANTT);
(() => {
  const R = 0.315, K = canvasTex(512, 512), g = K.g; g.fillStyle = '#c9ced6'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#2b313b'; for (let r = 0; r < 26; r++) for (let c = 0; c < 26; c++) { const x = 12 + c * 19.5, y = 14 + r * 19.5; if (Math.hypot(x - 256, y - 256) > 236) continue; g.save(); g.translate(x, y); g.rotate((c % 2 ? 1 : -1) * 0.12); g.fillRect(-7, -1.6, 14, 3.2); g.restore(); } g.strokeStyle = '#8e96a3'; g.lineWidth = 2; for (let i = 0; i <= 26; i++) { g.beginPath(); g.moveTo(0, 4 + i * 19.5); g.lineTo(512, 4 + i * 19.5); g.stroke(); } K.t.needsUpdate = true;
  const pm = new T.MeshStandardMaterial({ map: K.t, metalness: 0.35, roughness: 0.45 }), bm = mStd('#5d6673', { metalness: 0.6, roughness: 0.4 }), dm = mStd('#2f3641', { metalness: 0.4 });
  const pl = mesh(new T.CircleGeometry(R, 48), pm, ANTT, [-0.034, 0, 0], [0, -Math.PI / 2, 0]); pl.renderOrder = 1; mesh(new T.CylinderGeometry(R, R, 0.03, 48), bm, ANTT, [-0.018, 0, 0], [0, 0, Math.PI / 2]);
  for (const z of [-0.12, 0.12]) mesh(new T.BoxGeometry(0.1, 0.03, 0.03), dm, ANTT, [0.05, 0, z]); mesh(new T.CylinderGeometry(0.035, 0.035, 0.3, 20), dm, ANT, [0.1, 0, 0], [Math.PI / 2, 0, 0]); mesh(new T.CylinderGeometry(0.06, 0.06, 0.2, 24), bm, ANT, [0.12, 0, 0]); mesh(new T.BoxGeometry(0.16, 0.12, 0.12), dm, ANT, [0.2, 0, 0]);
})();
// Strahl vor der Antenne (nur Bugansicht): Rohr mit wandernden Wellen
const NBU = { uT: { value: 0 }, uC: { value: new T.Color(CBEAM) }, uA: { value: 1 } };
const NBEAM = mesh((() => { const g = new T.CylinderGeometry(0.31, 0.62, 10, 48, 60, true); g.translate(0, -5, 0); g.rotateZ(-Math.PI / 2); return g; })(), new T.ShaderMaterial({ uniforms: NBU, transparent: true, depthWrite: false, side: T.DoubleSide,
  vertexShader: 'varying float vL; varying vec3 vN; varying vec3 vP; void main(){ vL = -position.x; vN = normalMatrix * normal; vec4 p = modelViewMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * p; }',
  fragmentShader: 'uniform float uT, uA; uniform vec3 uC; varying float vL; varying vec3 vN; varying vec3 vP; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(-vP))), w = pow(fract(vL * 0.55 - uT * 0.9), 8.0); gl_FragColor = vec4(mix(uC, vec3(1.0), w * 0.6), (0.09 + 0.24 * f + 0.4 * w) * (1.0 - smoothstep(5.5, 10.0, vL)) * uA); }' }), ANTT);
NBEAM.renderOrder = 5; NBEAM.raycast = () => {};
// Gefahrenbereich am Boden: Fächer von 5 m vor dem Bug, dazu Vorfeld
const HAZ = group(null); { const s = new T.Shape(); s.moveTo(0, 0); s.absarc(0, 0, 5, -Math.PI / 2, Math.PI / 2, false); const m = mesh(new T.ShapeGeometry(s, 40), new T.MeshBasicMaterial({ color: '#ff3b3b', transparent: true, opacity: 0.4, side: T.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -12, polygonOffsetUnits: -40 }), HAZ, null, [-Math.PI / 2, 0, 0]); m.renderOrder = 3; m.position.y = 0.26; HAZ.position.copy(E.PK(0.7, 0.03, 0)); ACF.add(HAZ); HAZ.visible = false; }

/* ---------- Schatten auf dem Boden ---------- */
const shTex = (() => {
  const K = canvasTex(256, 256), g = K.g, m = 256 / 48, X = x => 128 + x * m, Z = z => 128 + z * m; g.filter = 'blur(2px)'; g.fillStyle = '#000';
  g.beginPath(); g.ellipse(X(0), Z(0), 22.3 * m, 2.1 * m, 0, 0, TAU); g.fill();
  for (const q of [[[5, 2], [-8, 17.9], [-10.5, 17.9], [-4, 2]], [[-15, 1], [-19.5, 6.3], [-21.5, 6.3], [-20, 1]]]) for (const s of [-1, 1]) { g.beginPath(); q.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](X(a), Z(b * s))); g.fill(); }
  K.t.needsUpdate = true; return K.t;
})(), OWNSH = (() => { const G = new T.PlaneGeometry(1, 1); G.rotateX(-Math.PI / 2); const m = mesh(G, new T.MeshBasicMaterial({ map: shTex, transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8, color: '#0b1a12' }), scene); m.renderOrder = 2; m.raycast = () => {}; return m; })();

/* ---------- Lage ---------- */
let pose0 = '', fanA = 0, radOp = -1;
function placeAc() {
  const a = S.ac, k = OWN.scale.x, cab = inCab(S.view), low = a.ft < THRFT + 2600; setInside(cab);
  const gr = S.rt === 'app' ? 1 : S.rt === 'to' ? 1 - sstep(80, 500, a.ft - THRFT) : S.gnd ? 1 : 0, cf = S.rt === 'app' ? 5 : S.rt === 'to' ? 2 : S.rt === 'dep' ? 2 * (1 - sstep(3000, 6000, a.ft)) : 0, p = { gear: Math.round(gr * 40) / 40, conf: Math.round(cf * 10) / 10, roll: clamp(Math.round((a.bank ? 0 : 0) * 20) / 20, -1, 1), pitch: 0.08 }, pk = JSON.stringify(p); if (pk !== pose0) { pose0 = pk; E.pose(p); }
  OWN.position.set(a.x, a.ft * FTK * EX + (low ? GH * k : 0), a.z); OWN.rotation.set(a.bank * DEG, headRot(a.hdg), a.pitch * DEG);
  const agl = a.ft * FTK - RWY.el, o = low && !cab ? 0.42 * (1 - sstep(0.1, 0.9, agl)) : 0; OWNSH.visible = o > 0.01; if (o > 0.01) { OWNSH.position.set(a.x - SUN.x * agl / SUN.y, (hAt(a.x, a.z) + (farV(S.view) ? 0.009 : 0.0006)) * EX, a.z - SUN.z * agl / SUN.y); OWNSH.rotation.y = headRot(a.hdg); OWNSH.scale.setScalar(LEN * k * 1.08); OWNSH.material.opacity = o; }
  const glass = S.view === 'nose' ? 0.16 : 1; if (glass !== radOp) { radOp = glass; for (const m of RADOM) { const u = m.userData; m.transparent = glass < 1 || u.tr; m.opacity = u.op * glass; m.depthWrite = glass < 1 ? false : u.dw; m.needsUpdate = true; } ANT.visible = glass < 1; }
  HAZ.visible = S.gnd && !cab; NBEAM.visible = S.view === 'nose' && S.fan;
  // Antenne: Azimut und Tilt; mit Lageausgleich gegen Quer- und Längsneigung gedreht
  const st = S.stab, az = RAD.az * DEG, el = S.tilt * DEG; _q1.setFromAxisAngle(V(0, 1, 0), -az); _q2.setFromAxisAngle(V(0, 0, 1), el * (S.auto ? 0 : 1) + (S.auto ? autoTilt(a.ft, 40) * DEG : 0)); _q1.multiply(_q2); if (st) { _q3.setFromEuler(_e1.set(a.bank * DEG, 0, a.pitch * DEG, 'YZX')).invert(); _q1.premultiply(_q3); }
  ANTT.quaternion.set(-_q1.x, _q1.y, -_q1.z, _q1.w);                       // Modellachsen: x nach hinten, z nach links
}
const _q1 = new T.Quaternion(), _q2 = new T.Quaternion(), _q3 = new T.Quaternion(), _e1 = new T.Euler();
function spinFans(dt) { fanA += dt * (S.gnd ? 3 : 10); if (E.fans) E.fans.forEach(f => f.set(fanA)); }
const farV = v => v === 'over' || v === 'side' || v === 'top' || v === 'storm';
function scaleAc() { const m = farV(S.view) ? clamp(camera.position.distanceTo(OWN.position) * PX.k * (phone() ? 40 : 58) / LEN, 1, 900) : 1, low = sstep(0.02, 0.8, S.ac.ft * FTK - RWY.el); OWN.scale.setScalar(lerp(Math.min(m, 14), m, low)); }

/* ---------- Cockpit: Kameras am Kapitänssitz ---------- */
const NDC = (() => { const b = new T.Box3().setFromObject(AK.du.ndL); ACF.updateMatrixWorld(true); b.setFromObject(AK.du.ndL); return b.getCenter(V(0, 0, 0)); })();
const SEAT = { pilot: () => ({ p: PW(2.82, 4.63, -0.5), t: PW(1.2, 4.44, -0.42), fov: 60 }), nd: () => { const c = NDC; return { p: V(c.x - 0.6, c.y + 0.2, c.z - 0.03), t: V(c.x, c.y + 0.035, c.z), fov: 34 }; } };
const _qo = new T.Quaternion(), _vo = V(0, 0, 0);
function cabCams() {
  const c = SEAT[S.view](), as = Math.max(0.55, camera.aspect); cabCam.fov = clamp(c.fov * (as < 1.1 ? 1.1 / as : 1) ** 0.6, 26, 78); cabCam.aspect = camera.aspect; cabCam.position.copy(c.p); cabCam.up.set(0, 1, 0); cabCam.lookAt(c.t); cabCam.updateProjectionMatrix(); cabCam.updateMatrixWorld(true);
  _qo.copy(OWN.quaternion); camera.quaternion.copy(_qo).multiply(cabCam.quaternion); camera.position.copy(OWN.position).add(_vo.copy(c.p).multiplyScalar(0.001).applyQuaternion(_qo));
  if (camera.fov !== cabCam.fov) { camera.fov = cabCam.fov; camera.updateProjectionMatrix(); setPx(); }
}
function outCam() { if (camera.fov !== 40) { camera.fov = 40; camera.updateProjectionMatrix(); setPx(); } }
function setPx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / (stage.clientHeight || 1); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
