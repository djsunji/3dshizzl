// Flugzeuge: Dejans Cessna 172 (cessna-172/) auf drei Waagen und der A321neo (a321neo/) auf Böcken. Lage beider Flugzeuge aus den Rädern.
let C2; try { C2 = window.makeC172(T); } catch (e) { console.error('C172', e); fail('The aircraft could not be built.'); throw e; }
const ACF = group(scene), AR = C2.root, W2 = WGH.W; ACF.add(AR); AR.position.set(0, 0, 0); AR.rotation.set(0, 0, 0);
AR.traverse(o => { if (o.userData && o.userData.part) o.userData = {}; if (o.isMesh) { const t = Array.isArray(o.material) ? o.material[0] : o.material; o.castShadow = !t.transparent; o.receiveShadow = true; } });
C2.setSurfaces({ flap: 0, roll: 0, pitch: 0, yaw: 0, trim: 0, doors: 0, brake: false });
/* ---------- Bugfederbein: der untere Teil gleitet nach oben ---------- */
const NLEG = ['nose-gear', 'wheel-fairings'].map(id => C2.byId[id].hinge.g).map(g => ({ g, p: g.position.clone() }));
const HS = 0.09;                                                   // Höhe der Waagen
// Hauptachse bei Welt-x = x, Räder auf der Höhe hm und hn, Einfederung s
function placeC172(x, s, hn, hm) {
  const th = WGH.pitch(s, hn, hm), c = Math.cos(th), q = Math.sin(th); ACF.rotation.z = th; ACF.position.set(x - (W2.mx * c - W2.my * q), hm + W2.mr - (W2.mx * q + W2.my * c), 0);
  for (const n of NLEG) n.g.position.set(n.p.x + WGH.SD.x * s, n.p.y + WGH.SD.y * s, n.p.z); ACF.updateMatrixWorld(true); return th;
}
const body = (arm, y, z) => ACF.localToWorld(V(-arm, y, z || 0));     // Hebelarm → Welt
/* ---------- Haut durchsichtig ---------- */
const SKIN_IDS = ['fuselage', 'doors', 'firewall', 'cowl', 'wings', 'flaps', 'ailerons', 'stabilizer', 'elevator', 'trim-tab', 'fin', 'rudder', 'struts'], SK0 = [], GHM = new Map();
SKIN_IDS.forEach(id => { const g = AR.getObjectByName(id); if (g) g.traverse(o => { if (o.isMesh) SK0.push([o, o.material]); }); });
const ghostM = m => { if (m.transparent && !m.map) return m; if (!GHM.has(m)) { const g = m.clone(); g.transparent = true; g.opacity = 0.17; g.depthWrite = false; g.side = T.DoubleSide; GHM.set(m, g); } return GHM.get(m); };
let xrK = -1; function setXray(x) { if (xrK === x) return; xrK = x; for (const [o, m] of SK0) { o.material = x ? Array.isArray(m) ? m.map(ghostM) : ghostM(m) : m; o.castShadow = !x && !(Array.isArray(m) ? m[0] : m).transparent; } }
/* ---------- Was nicht hingehört, was fehlt, was umgebaut wird ---------- */
const X2 = group(ACF), glowBox = (w, h, d, c, x, y, z, o) => { const m = mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial(Object.assign({ color: lin(c), emissive: lin(c), emissiveIntensity: 0.35, roughness: 0.45, metalness: 0.1 }, o)), X2, [x, y, z]); m.castShadow = true; return m; };
const TOOLB = group(X2, [-2.4, -0.26, 0]); { const r = mStd('#c81e2b', { roughness: 0.4, metalness: 0.3 }), k = mStd('#20262e', { roughness: 0.5 }); mesh(new T.BoxGeometry(0.26, 0.2, 0.5), r, TOOLB); mesh(new T.BoxGeometry(0.27, 0.03, 0.51), k, TOOLB, [0, 0.05, 0]); mesh(new T.TorusGeometry(0.09, 0.012, 8, 20, Math.PI), k, TOOLB, [0, 0.1, 0], [0, Math.PI / 2, 0]); }
const FUELT = [-1, 1].map(s => { const m = mesh(new T.BoxGeometry(0.72, 0.13, 1.15), new T.MeshStandardMaterial({ color: lin('#38a5e8'), emissive: lin('#1d6fe0'), emissiveIntensity: 0.4, transparent: true, opacity: 0.72, depthWrite: false }), X2, [-1.22, 0.79, s * 1.15]); m.renderOrder = 7; return m; });
const MODM = { radio: glowBox(0.2, 0.17, 0.17, C.red, -0.38, 0.03, 0), pilot: glowBox(0.2, 0.14, 0.14, C.green, -3.2, 0.03, 0) }; for (const k in MODM) { MODM[k].material.depthTest = false; MODM[k].material.transparent = true; MODM[k].renderOrder = 9; }
const SEATS = AR.getObjectByName('seats'), WETM = group(X2);
// Rücksitz fehlt: Umriss des Sitzes als leuchtendes Gitter
const SEATM = (() => { const g = group(X2, [-1.85, -0.2, 0]), m = new T.LineBasicMaterial({ color: lin(C.amber), transparent: true, depthTest: false }); for (const [w, h, d, x, y] of [[0.45, 0.14, 0.9, 0.05, 0], [0.12, 0.55, 0.9, -0.22, 0.32]]) { const l = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(w, h, d)), m); l.position.set(x, y, 0); l.renderOrder = 9; g.add(l); } return g; })();
// Regenwasser: Tropfen auf den Flügeln, Dreck an den Radverkleidungen
{ const g = new T.SphereGeometry(1, 7, 5), N = 520, im = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: lin('#bfe0f5'), roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.75, envMapIntensity: 1.6 }), N), m4 = new T.Matrix4(), q = new T.Quaternion(); let k = 0; for (let i = 0; i < N; i++) { const s = i % 2 ? 1 : -1, z = 0.65 + rnd() * 4.5, p = C2.wingPt ? null : null; void p; const x = -0.72 - rnd() * 1.1, r = 0.008 + rnd() * 0.016; const u = clamp((-0.62 - x) / 1.45, 0, 1), y = 0.862 + (z - 0.55) * 0.030 + 0.075 * Math.sin(Math.PI * Math.pow(u, 0.6)) - 0.035 * u; m4.compose(V(x, y, s * z), q, V(r, r * 0.45, r)); im.setMatrixAt(k++, m4); } im.frustumCulled = false; WETM.add(im); 
  const mud = mStd('#5b4630', { roughness: 1 }); for (const [x, y, z] of [[W2.mx, W2.my - 0.1, W2.mz], [W2.mx, W2.my - 0.1, -W2.mz]]) for (let i = 0; i < 16; i++) { const a = rnd() * TAU, m = mesh(new T.SphereGeometry(0.02 + rnd() * 0.035, 7, 5), mud, WETM, [x + Math.cos(a) * 0.3 * rnd(), y + rnd() * 0.1, z + (rnd() < 0.5 ? -1 : 1) * 0.1]); m.scale.z = 0.3; } }
/* ---------- A321neo, erst gebaut, wenn er gebraucht wird ---------- */
let A3 = null; const A3G = group(scene), J3 = WGH.A3, LIFT = 0.42, X3 = 1.5;    // Welt-x des Flügelbocks
const SENS = { f: V(0, 0, 0), l: V(0, 0, 0), r: V(0, 0, 0) };
function needA321() {
  if (A3) return; try { A3 = window.makeA321(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built.'); throw e; }
  A3.ROOT.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; if (o.isMesh) { o.castShadow = true; } }); if (A3.G && A3.G.lights) A3.G.lights.visible = false;
  A3.pose({ gear: 1, conf: 0 }); A3G.add(A3.ROOT); A3.ROOT.position.set(X3 - (A3.OX - J3.wing), 0, 0); A3G.updateMatrixWorld(true);
  // Unterseite an den drei Bockpunkten suchen
  const rc = new T.Raycaster(), find = (x, z, y0) => { rc.set(V(X3 + J3.wing - x, 0.05, z), V(0, 1, 0)); rc.far = 9; const h = rc.intersectObject(A3.ROOT, true).filter(q => q.object.visible && q.object.isMesh && q.point.y > y0); return h.length ? h[0].point.y : y0 + 0.6; };
  SENS.f.set(X3 + J3.wing - J3.fwd, find(J3.fwd, 0.0, 1.6), 0); SENS.l.set(X3, find(J3.wing, -J3.wy, 2.2), -J3.wy); SENS.r.set(X3, SENS.l.y, J3.wy); buildJacks();
}
const st3 = x => X3 + J3.wing - x;                                     // Station → Welt-x
