// Dejans Cessna 172 (cessna-172/src/js) mit Magnetkompass oben an der Frontscheibe. Haut durchsichtig auf Wunsch, Eisenteile rot markiert.
let C2; try { C2 = window.makeC172(T); } catch (e) { console.error('C172', e); fail('The aircraft could not be built.'); throw e; }
const ACF = group(scene), AR = C2.root; ACF.rotation.order = 'YXZ'; ACF.add(AR);                      // ACF: Ursprung am Boden unter dem Kompass, Nase +x bei Drehung 0
const CPOS = V(-0.60, 0.60, 0);                                                                        // Kompass im Rumpfsystem der Cessna
AR.rotation.z = C2.STANCE; AR.updateMatrixWorld(true); { const c = AR.localToWorld(CPOS.clone()); AR.position.set(-c.x, -C2.GROUND, 0); } AR.updateMatrixWorld(true);
const CWP = AR.localToWorld(CPOS.clone()), CPY = CWP.y;                                               // Höhe des Kompasses über Boden
AR.traverse(o => { if (o.userData && o.userData.part) o.userData = {}; if (o.isMesh) { const t = Array.isArray(o.material) ? o.material[0] : o.material; o.castShadow = !t.transparent; } });
const acAt = (x, y, z) => ACF.localToWorld(AR.position.clone().add(V(x, y, z).applyAxisAngle(V(0, 0, 1), C2.STANCE)));
C2.setSurfaces({ flap: 0, roll: 0, pitch: 0, yaw: 0, trim: 0, doors: 0, brake: false });
/* ---------- Haut durchsichtig ---------- */
const SKIN_IDS = ['fuselage', 'doors', 'firewall', 'cowl', 'wings', 'flaps', 'ailerons', 'stabilizer', 'elevator', 'trim-tab', 'fin', 'rudder', 'wheel-fairings', 'struts', 'seats'], SK0 = [], GHM = new Map();
SKIN_IDS.forEach(id => { const g = AR.getObjectByName(id); if (g) g.traverse(o => { if (o.isMesh) SK0.push([o, o.material]); }); });
const ghostM = m => { if (m.transparent && !m.map) return m; if (!GHM.has(m)) { const g = m.clone(); g.transparent = true; g.opacity = 0.16; g.depthWrite = false; g.side = T.DoubleSide; GHM.set(m, g); } return GHM.get(m); };
let xrK = -1; function setXray(x) { if (xrK === x) return; xrK = x; for (const [o, m] of SK0) { o.material = x ? Array.isArray(m) ? m.map(ghostM) : ghostM(m) : m; o.castShadow = !(Array.isArray(m) ? m[0] : m).transparent; } }
/* ---------- Laufender Propeller als Scheibe ---------- */
const PROP = AR.getObjectByName('propeller'); let DISC = null;
{ const c = canvasTex(256, 256, g => { const q = g.createRadialGradient(128, 128, 10, 128, 128, 126); q.addColorStop(0, 'rgba(60,66,76,.2)'); q.addColorStop(0.75, 'rgba(70,76,86,.10)'); q.addColorStop(0.92, 'rgba(235,238,242,.16)'); q.addColorStop(1, 'rgba(235,238,242,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); });
  const b = new T.Box3().setFromObject(PROP), m = b.getCenter(V(0, 0, 0)), r = Math.max(b.max.y - b.min.y, b.max.z - b.min.z) / 2; DISC = mesh(new T.CircleGeometry(r, 48), new T.MeshBasicMaterial({ map: c.t, transparent: true, depthWrite: false, side: T.DoubleSide }), ACF, [m.x, m.y, m.z], [0, Math.PI / 2, 0]); DISC.renderOrder = 12; }
/* ---------- Eisen und Störer: rot = harte Eisenteile, blau = weiches Eisen, gelb = Strom ---------- */
const IRON = group(ACF), IR = {}; IRON.visible = false;
const iron = (c, o) => new T.MeshStandardMaterial({ color: lin(c), emissive: lin(c), emissiveIntensity: 0.35, roughness: 0.4, metalness: 0.4, transparent: true, opacity: 0.92, depthTest: false, ...o });
function ip(k, geo, c, x, y, z, rx, ry, rz) { const m = mesh(geo, iron(c), IRON); m.position.copy(AR.position).add(V(x, y, z).applyAxisAngle(V(0, 0, 1), C2.STANCE)); m.rotation.set(rx || 0, ry || 0, rz || 0); m.renderOrder = 8; (IR[k] = IR[k] || []).push(m); return m; }
ip('crank', new T.CylinderGeometry(0.035, 0.035, 0.62, 16), C.N, 0.38, 0, 0, 0, 0, Math.PI / 2); for (const x of [0.2, 0.34, 0.48, 0.6]) ip('crank', new T.CylinderGeometry(0.075, 0.075, 0.035, 20), C.N, x, x === 0.34 || x === 0.48 ? 0.035 : -0.035, 0, 0, 0, Math.PI / 2);
ip('mount', new T.CylinderGeometry(0.012, 0.012, 0.42, 8), C.N, 0.06, 0.18, 0.2, 0, 0, 1.2); ip('mount', new T.CylinderGeometry(0.012, 0.012, 0.42, 8), C.N, 0.06, 0.18, -0.2, 0, 0, 1.2); ip('mount', new T.CylinderGeometry(0.012, 0.012, 0.42, 8), C.N, 0.06, -0.16, 0.2, 0, 0, -1.2); ip('mount', new T.CylinderGeometry(0.012, 0.012, 0.42, 8), C.N, 0.06, -0.16, -0.2, 0, 0, -1.2);
ip('yoke', new T.CylinderGeometry(0.013, 0.013, 0.42, 10), C.So, -0.52, 0.13, -0.27, 0, 0, Math.PI / 2); ip('yoke', new T.CylinderGeometry(0.013, 0.013, 0.42, 10), C.So, -0.52, 0.13, 0.27, 0, 0, Math.PI / 2);
for (const s of [-1, 1]) ip('gear', new T.CylinderGeometry(0.022, 0.03, 1.12, 10), C.So, -1.47, -0.62, s * 0.8, s * 1.12);
ip('wire', new T.TubeGeometry(new T.CatmullRomCurve3([V(0.45, 0.02, 0.2), V(0.15, 0.1, 0.24), V(-0.1, 0.16, 0.2), V(-0.45, 0.2, 0.12)].map(v => v.applyAxisAngle(V(0, 0, 1), C2.STANCE))), 24, 0.012, 8), C.amber, 0, 0, 0); ip('wire', new T.BoxGeometry(0.16, 0.2, 0.17), C.amber, -0.56, 0.13, 0.07);
const HEADS = group(ACF); { const m = mStd('#20262e', { roughness: 0.6 }), g = mStd('#2f8f5a', { roughness: 0.4 }); mesh(new T.TorusGeometry(0.075, 0.008, 10, 28, Math.PI), m, HEADS, [0, 0.03, 0]); for (const s of [-1, 1]) { mesh(new T.CylinderGeometry(0.032, 0.036, 0.036, 20), g, HEADS, [s * 0.078, 0.02, 0], [0, 0, Math.PI / 2]); mesh(new T.TorusGeometry(0.026, 0.01, 8, 20), m, HEADS, [s * 0.058, 0.02, 0], [0, Math.PI / 2, 0]); } HEADS.traverse(o => { o.castShadow = true; }); }
// Fluxvalve im linken Flügel, weit weg vom Motor
const FVP = group(ACF); FVP.position.copy(AR.position).add(V(-1.15, 0.77, -4.6).applyAxisAngle(V(0, 0, 1), C2.STANCE)); { const m = iron('#16a34a', {}); const a = mesh(new T.CylinderGeometry(0.09, 0.09, 0.06, 24), m, FVP); a.renderOrder = 8; const l = []; for (let i = 0; i <= 20; i++) l.push(V(0.0 + 0.5 * smooth(i, 12, 20), -0.02 - 0.45 * smooth(i, 15, 20), 4.35 * i / 20)); const w = mesh(new T.TubeGeometry(new T.CatmullRomCurve3(l), 60, 0.011, 8), m, FVP); w.renderOrder = 8; }
