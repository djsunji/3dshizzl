// Das Flugzeug: Dejans A321neo mit Kabine und Cockpit (a321neo/src). Das Cockpit lebt: Hauptwarnleuchten, Bildschirme, ECAM-Bedienfeld
// und Hebel folgen der Rechnung und lassen sich anklicken. Neu dazu: Anstellwinkelgeber, Warnrechner und Datenwege.
// Koordinaten im Flugzeug: P(X, y, z) mit X von der Nase nach hinten (m), y über Boden, z nach rechts. Das Bild hat die Nase in +x.
let E;
try { E = window.makeA321Kabine(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built. Please reload the page.'); throw e; }
const P = E.PK, ACF = E.ROOT, AK = E.ck, CG = P(20.6, 3.6, 0);
const ACP = new T.Group(); scene.add(ACP); ACP.add(ACF); ACF.position.copy(CG).multiplyScalar(-1);
const PW = (X, y, z) => P(X, y, z).sub(CG);                       // Punkt im Rahmen von ACP (Drehpunkt Schwerpunkt)
const SHOW = { skin: 1, surf: 1, doorP: 1, struct: 1, cabin: 1, interior: 1, cargo: 0, fc: 0, fuel: 0, hyd: 0, elec: 0, pneu: 0, ac: 0, oxy: 0, water: 0, fire: 0, gear: 1, lights: 0, nav: 1, apu: 0, doors: 0, eng: 1, dims: 0, glow: 0 };
for (const k in E.G) E.G[k].visible = !!SHOW[k];
E.G.struct.each(o => { if (o.isLineSegments) o.visible = false; });
ACF.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
const CKBULK = E.pickables.filter(o => o.userData.pid === 'bulk');
/* ---------- Anker im Cockpit (im Rahmen von ACP): p Ort, n Richtung zum Piloten ---------- */
ACP.updateMatrixWorld(true);
function anchorOf(m) {
  const g = m.geometry; g.computeBoundingBox(); const c = g.boundingBox.getCenter(V(0, 0, 0)), n = V(0, 0, 0).fromBufferAttribute(g.attributes.normal, 0);
  m.updateMatrixWorld(true); c.applyMatrix4(m.matrixWorld); n.transformDirection(m.matrixWorld); return { p: c, n };
}
const AN = {}; for (const k of ['pfdL', 'ndL', 'ewd', 'sd', 'ndR', 'pfdR']) AN[k] = anchorOf(AK.du[k]);
const fromM = M => { const p = V(0, 0, 0).setFromMatrixPosition(M).sub(CG), n = V(0, 0, 1).transformDirection(M); return { p, n }; };
AN.fcu = fromM(AK.gsfMatrix(0, 72, 0)); AN.mwL = fromM(AK.gsfMatrix(-640, 63, 0)); AN.mwR = fromM(AK.gsfMatrix(640, 63, 0));
AN.lev = fromM(AK.pedMatrix(250, 300, 0));

/* ---------- Hauptwarnleuchten: leuchtende Kappen mit Schrift ---------- */
const lens = (a, b, bg, ink) => { const c = canvasTex(160, 128), g = c.g; g.fillStyle = bg; g.fillRect(0, 0, 160, 128); const r = g.createRadialGradient(80, 64, 6, 80, 64, 96); r.addColorStop(0, 'rgba(255,255,255,.38)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 160, 128); g.fillStyle = ink; g.font = '700 36px "Barlow Condensed", Arial Narrow, sans-serif'; g.textAlign = 'center'; g.fillText(a, 80, 54); g.fillText(b, 80, 98); c.t.encoding = T.sRGBEncoding; return c.t; };
const LAMP = { mw: [], mc: [] };
{ const tw = lens('MASTER', 'WARN', '#ff2222', '#fff3f0'), tc = lens('MASTER', 'CAUT', '#ffae00', '#2c1800');
  for (const sd of [-1, 1]) for (const [k, y, t] of [['mw', 42, tw], ['mc', 84, tc]]) {
    const m = new T.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }), q = new T.Mesh(new T.PlaneGeometry(0.030, 0.024), m);
    AK.gsfMatrix(sd * 640, y, 0.0072).decompose(q.position, q.quaternion, q.scale); q.raycast = () => {}; q.renderOrder = 3; ACF.add(q); LAMP[k].push(m);
  } }
const litK = (k, on) => (AK.lit[k] || []).forEach(m => AK.setLit(m, on ? 1 : 0));
let poseKey = '';
const LVR = { IDLE: 0, CL: 0.74, MCT: 0.87, TOGA: 1 };
// Hebel, Lampen, Klappen und Fahrwerk nach dem Zustand
function placePlane(s, now) {
  const C_ = AK.COCKPIT; C_.thr.forEach(g => { g.rotation.z = -0.30 + (LVR[s.lvr] === undefined ? 0.74 : LVR[s.lvr]) * 0.65; });
  if (C_.flap) C_.flap.rotation.z = 0.28 - [0, 1, 1, 2, 3, 4][s.conf] * 0.14; if (C_.sb) C_.sb.rotation.z = 0.30 - 0.55 * s.sb;
  (AK.mov.gearLever || []).forEach(g => { g.position.y = s.gear ? -0.045 : 0.045; }); litK('gearDown', s.gp > 0.98); litK('gearUnlk', s.gp > 0.02 && s.gp < 0.98);
  const wr = !s.ap && s.t - s.ch.e < 6 && s.ch.e > 0 || s.warn; LAMP.mw.forEach(m => { m.opacity = wr && now % 560 < 300 ? 0.97 : 0; }); LAMP.mc.forEach(m => { m.opacity = 0; });
  litK('ap1', s.ap); litK('ap2', 0); litK('athr', s.at === 1); litK('fd', s.fd); litK('appr', /G\/S|FLARE/.test(s.vm));
  const pk = [s.gp.toFixed(2), s.conf].join('|'); if (pk !== poseKey) { poseKey = pk; E.pose({ gear: s.gp, conf: s.conf, speedbrake: 0, spoiler: 0, ths: 0, pitch: 0, roll: 0, yaw: 0 }); }
}
// Lage im Raum: Kurs relativ zum Bezugskurs (Nase +x), Längsneigung, Querlage (rechts +)
const setAtt = (g, s, h0) => { g.rotation.set(s.bank * DEG, -(s.psi - h0) * DEG, s.pitch * DEG, 'YZX'); };

/* ---------- Der Geist: dieselbe A321neo durchscheinend blau, wo die Crew das Flugzeug vermutet ---------- */
const GHU = { uC: { value: new T.Color('#3d97ff') }, uO: { value: 1 }, uDark: { value: 0 } };
const GHOST = (() => {
  const was = {}; for (const k in E.G) { was[k] = E.G[k].visible; E.G[k].visible = ['skin', 'surf', 'eng'].includes(k); }
  const ud = []; ACF.traverse(o => { ud.push([o, o.userData]); o.userData = {}; }); const c = ACF.clone(true); ud.forEach(([o, u]) => { o.userData = u; }); for (const k in E.G) E.G[k].visible = was[k];
  (function prune(o) { for (const ch of o.children.slice()) if (!ch.visible || ch.isSprite || ch.isLine) o.remove(ch); else prune(ch); })(c);
  const m = new T.ShaderMaterial({ uniforms: GHU, transparent: true, depthWrite: true, side: T.FrontSide,
    vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.0); vP = p.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform vec3 uC; uniform float uO; uniform float uDark; varying vec3 vN; varying vec3 vP; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(-vP))); vec3 c = mix(uC, vec3(0.86, 0.95, 1.0), 0.25 + 0.55 * pow(f, 2.0)); gl_FragColor = vec4(c, uO * (0.42 + 0.5 * pow(f, 1.4))); }' });
  c.traverse(o => { o.raycast = () => {}; if (o.isMesh) { o.material = m; o.castShadow = o.receiveShadow = false; o.renderOrder = 4; } });
  const g = group(scene); g.add(c); return g;
})();

/* ---------- Bildschirme antippen: Kamera fährt hin ---------- */
const ray = new T.Raycaster(), DUHIT = new Map([[AK.du.pfdL, 'pfd'], [AK.du.ndL, 'nd'], [AK.du.pfdR, 'pfd'], [AK.du.ndR, 'nd']]);
function pickAt(nx, ny) {
  ray.setFromCamera({ x: nx, y: ny }, camera); const h = ray.intersectObjects(AK.meshes, false).find(q => q.object.visible); if (!h) return '';
  if (DUHIT.has(h.object)) return DUHIT.get(h.object); const g = AK.panelHit(h); return g && g.panel === 'GSF' && Math.abs(g.x) < 300 ? 'fcu' : '';
}
