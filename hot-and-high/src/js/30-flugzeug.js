// Dejans A321neo mit Cockpit (a321neo/src). Von aussen fliegt das Modell in km durch die Landschaft; für den Blick aus dem Cockpit wechselt
// es in eine eigene Szene in Metern, die über das Bild der Landschaft gezeichnet wird. Dazu Schatten und Geisterflugzeug für den Vergleich.
// Aufbau übernommen aus engine-out-departure/. Das Vergleichsflugzeug fliegt neben der Piste, auf der Nordseite.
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
// Zwei Fassungen: mit Fahrwerk und Klappen für den Boden, sauber für den Steigflug
let GHOST = null;
function ghost() {
  if (GHOST) return GHOST; const p = ACP.parent, h = group(scene), i = group(h); i.scale.setScalar(0.001); p.remove(ACP); pose0 = '';
  const bake = o => { E.pose(Object.assign({ roll: 0, pitch: 0, yaw: 0, spoiler: 0 }, o)); ACP.updateMatrixWorld(true); const g = new T.Group();
    (function walk(q) { if (!q.visible || q === E.rat.g) return; if (q.isMesh && !q.isInstancedMesh) { const m = new T.Mesh(q.geometry, GHM); m.matrixAutoUpdate = false; m.matrix.copy(q.matrixWorld); m.renderOrder = 4; m.raycast = () => {}; g.add(m); } q.children.forEach(walk); })(ACF); i.add(g); return g; };
  h.userData = { dn: bake({ gear: 1, conf: 2 }), up: bake({ gear: 0, conf: 0 }), i }; p.add(ACP); h.rotation.order = 'YZX'; h.visible = false; return GHOST = h;
}

/* ---------- Schatten ---------- */
const shTex = (() => {
  const K = canvasTex(256, 256), g = K.g, m = 256 / 48, X = x => 128 + x * m, Z = z => 128 + z * m; g.filter = 'blur(2px)'; g.fillStyle = '#000';
  g.beginPath(); g.ellipse(X(0), Z(0), 22.3 * m, 2.1 * m, 0, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(X(5), Z(-2)); g.lineTo(X(-8), Z(-17.9)); g.lineTo(X(-10.5), Z(-17.9)); g.lineTo(X(-4), Z(-2)); g.lineTo(X(-4), Z(2)); g.lineTo(X(-10.5), Z(17.9)); g.lineTo(X(-8), Z(17.9)); g.lineTo(X(5), Z(2)); g.fill();
  g.beginPath(); g.moveTo(X(-15), Z(-1)); g.lineTo(X(-19.5), Z(-6.3)); g.lineTo(X(-21.5), Z(-6.3)); g.lineTo(X(-20), Z(-1)); g.lineTo(X(-20), Z(1)); g.lineTo(X(-21.5), Z(6.3)); g.lineTo(X(-19.5), Z(6.3)); g.lineTo(X(-15), Z(1)); g.fill();
  K.t.needsUpdate = true; return K.t;
})(), shGeo = new T.PlaneGeometry(1, 1); shGeo.rotateX(-Math.PI / 2);
const OWNSH = mesh(shGeo, new T.MeshBasicMaterial({ map: shTex, transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, color: '#0b1a12' }), scene); OWNSH.renderOrder = 2; OWNSH.raycast = () => {};
function setShadow(r, y, on) { const g = r.fl * FTK, agl = y - g, o = 0.42 * (1 - sstep(0.12, 0.9, agl)); OWNSH.visible = on && o > 0.01; if (!OWNSH.visible) return; const t = Math.max(0, agl) / SUN.y, sx = r.x - SUN.x * t, sz = r.z - SUN.z * t; OWNSH.position.set(sx, floorFt(sx, sz) * FTK + 0.0024, sz); OWNSH.rotation.y = headRot(r.trk); OWNSH.scale.setScalar(LEN * 1.08); OWNSH.material.opacity = o; }

/* ---------- Lage, Klappen, Räder; Triebwerk 1 (links) steht nach dem Ausfall fast still ---------- */
var pose0 = '';
let fanA = 0, fanB = 0, yawR = 0;
const ENGL = PW(17.2, 2.3, -5.75), ENGR = PW(17.2, 2.3, 5.75), GOFF = 0.052;       // GOFF: Abstand des Vergleichsflugzeugs nach Norden, km
const gPos = (r, k) => V(r.x + RWY.d.z * GOFF * k, Y(r.ft) + GH * k, r.z - RWY.d.x * GOFF * k);
function setAtt(g, r) { g.rotation.set(r.bank * DEG, headRot(r.trk), r.pitch * DEG + (onStrip(r.x, r.z) && r.ft - r.fl < 2 ? Math.atan(SLOPE) * (S.rwy === '10' ? 1 : -1) : 0)); }
// Schubpfeile: Länge im Verhältnis zum Schub, blau das Vergleichsflugzeug
const TA = [0, 1].map(() => arrow(COWN, 0.6)), TG = [0, 1].map(() => arrow(CGO, 0.6));
function thrustArrows(P, a, on) { const e = a.eng || 2; P.forEach((A, i) => { const n = i ? ENGR : ENGL, L = i || e > 1 ? a.T / e / 146000 * 44 : 0; A.visible = false; if (on && L > 0.5) A.set(V(n.x + 3.2, n.y, n.z), V(1, 0, 0), L); }); }
function placeAc() {
  const a = S.ac; if (!a) return; const f = S.sc === 'field'; if (!f) { setInside(false); OWN.visible = false; OWNSH.visible = false; if (GHOST) GHOST.visible = false; return; }
  OWN.visible = true; const k = OWN.scale.x, cab = inCab(S.view), q = v => Math.round(v * 40) / 40; setInside(cab); if (ACP.parent !== (cab ? cabScene : OWNM)) (cab ? cabScene : OWNM).add(ACP); const oe = a.eng < 2 ? 1 : 0; yawR += (oe - yawR) * 0.12; if (Math.abs(oe - yawR) < 0.02) yawR = oe;
  const da = a.bank < -2 ? -1 : a.bank > 2 ? 1 : 0, p = { gear: q(a.gear), conf: S.cs === 'land' ? 5 : q(a.conf), roll: q(da * 0.12 + 0.05 * yawR), pitch: q(0.1), spoiler: q(a.sp), yaw: q(-0.42 * yawR * clamp(150 / Math.max(60, a.kt), 0.5, 1)) }, pk = JSON.stringify(p); if (pk !== pose0) { pose0 = pk; E.pose(p); }
  E.rat.set(0, 0); OWN.position.set(a.x, Y(a.ft) + GH * k, a.z); setAtt(OWN, a); setShadow(a, OWN.position.y, !cab && k < 1.6);
  const g = S.gh; if (g) { const G = ghost(); G.visible = !cab && !S.quiz; G.userData.dn.visible = g.gear > 0.5; G.userData.up.visible = !G.userData.dn.visible; G.scale.setScalar(k); G.position.copy(gPos(g, k)); setAtt(G, g); } else if (GHOST) GHOST.visible = false;
  const th = S.thr && !cab && !S.quiz; if (TA[0].parent !== OWNM) TA.forEach(x => OWNM.add(x)); thrustArrows(TA, a, th); if (GHOST) { if (TG[0].parent !== GHOST.userData.i) TG.forEach(x => GHOST.userData.i.add(x)); if (g) thrustArrows(TG, g, th); }
}
function spin(dt) { const a = S.ac; if (S.sc !== 'field') { fanA = fanB += dt * 9; } else { fanA += dt * (0.4 + 10 * a.n1); fanB += dt * (a.eng < 2 ? 1.1 : 0.4 + 10 * a.n1); } if (E.fans) E.fans.forEach(f => f.set(f.left ? fanB : fanA)); }
// Von weitem grösser gezeichnet, aus der Nähe in echter Grösse
const near = () => S.view === 'chase' || S.view === 'rwy';
function scaleAc() { const m = near() || inCab(S.view) ? 1 : clamp(camera.position.distanceTo(OWN.position) * PX.k * (COARSE ? 52 : 66) / LEN, 1, 40); OWN.scale.setScalar(m); }

/* ---------- Cockpit: Kamera am Kapitänssitz ---------- */
const _qo = new T.Quaternion(), _vo = V(0, 0, 0);
function cabCams() {
  const as = Math.max(0.55, camera.aspect), p = PW(2.82, 4.63, -0.5), t = PW(1.2, 4.46, -0.42); cabCam.fov = clamp(58 * (as < 1.1 ? 1.1 / as : 1) ** 0.6, 36, 78); cabCam.aspect = camera.aspect; cabCam.position.copy(p); cabCam.up.set(0, 1, 0); cabCam.lookAt(t); cabCam.updateProjectionMatrix(); cabCam.updateMatrixWorld(true);
  _qo.copy(OWN.quaternion); camera.quaternion.copy(_qo).multiply(cabCam.quaternion); camera.position.copy(OWN.position).add(_vo.copy(p).multiplyScalar(0.001).applyQuaternion(_qo));
  if (camera.fov !== cabCam.fov) { camera.fov = cabCam.fov; camera.updateProjectionMatrix(); setPx(); }
}
function outCam() { if (camera.fov !== 40) { camera.fov = 40; camera.updateProjectionMatrix(); setPx(); } }
function setPx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / (stage.clientHeight || 1); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
