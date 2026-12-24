// Die vier Flugzeuge, jedes in seinem Schwerpunkt aufgehängt (Flugrichtung +x, rechts +z). Dejans A321neo, PC-24 und Cessna 172 kommen aus
// ihren Modellen, die Lake aus 28-lake.js. Gebaut wird ein Flugzeug erst, wenn es gebraucht wird. Ruder, Klappen, Propeller folgen der Rechnung.
// y Höhe der Schublinie zum Schwerpunkt (wie zT in 05-rechnen.js), x Ort der Düse oder des Propellers, tail Höhenleitwerk, len Länge, span Spannweite.
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)');
const GEOM = {
  a321: { len: 44.5, span: 35.8, mx: -2, x: 3.6, zs: [-5.75, 5.75], r: 0.62, tail: [-17.9, 1.25], tz: 6.2, plume: 15, gh: ['rumpf', 'radom', 'verkleidung', 'fluegel', 'sharklet', 'klappen', 'vorfluegel', 'querruder', 'hoehenleitwerk', 'hoehenruder', 'seitenleitwerk', 'seitenruder', 'gondel'] },
  pc24: { len: 16.8, span: 17, mx: -1.6, x: -5.88, zs: [-1.4, 1.4], r: 0.3, tail: [-8.1, 4.05], tz: 2.4, plume: 7 },
  c172: { len: 8.3, span: 11, mx: -5.5, x: 2.94, zs: [0], R: 0.95, tail: [-4.75, 0.1], tz: 1.6, wash: 8.4 },
  lake: { len: 7.59, span: 11.6, mx: 3, x: -1.06, zs: [0], R: 0.915, tail: [-2.75, 0.92], tz: 1.2, wash: 5.6 },
};
for (const k in GEOM) GEOM[k].u = GEOM[k].len / 44.5;
const PL = {}, r2 = v => Math.round(v * 50) / 50;
const clean = o => o.traverse(q => { if (q.isSprite || (q.userData && q.userData.kind === 'beam')) q.visible = false; });
function build(id) {
  const g = group(scene), p = { id, g, key: '', G: GEOM[id], tw: [] };
  if (id === 'a321') {
    const m = window.makeA321(T, renderer), cg = m.P(20.2, -0.55, 0); clean(m.ROOT); g.add(m.ROOT); m.ROOT.position.copy(cg).multiplyScalar(-1); m.pose({ gear: 0, conf: 0, speedbrake: 0, spoiler: 0, ths: 0, pitch: 0, roll: 0, yaw: 0 }); p.m = m; p.at = (X, y, z) => m.P(X, y, z).sub(cg);
    p.pose = s => { const o = { pitch: r2(clamp(s.de > 0 ? s.de / 30 : s.de / 17, -1, 1)), ths: Math.round(s.tu * 20) / 20, gear: s.gear ? 1 : 0, conf: s.conf ? 3 : 0 }, k = Object.values(o).join(); if (k !== p.key) { p.key = k; m.pose(o); } };
  } else if (id === 'pc24') {
    const m = window.makePC24(T, renderer); clean(m.ROOT); g.add(m.ROOT); m.ROOT.position.set(7.8, 0.35, 0); p.m = m; if (m.poseGear) m.poseGear(0);
    p.pose = s => { const k = [r2(s.de), r2(s.tu), s.conf].join(); if (k === p.key) return; p.key = k; const A = m.ANIM, f = s.conf ? 15 : 0; A.ths.forEach(q => m.setPivot(q, s.tu * DEG)); A.elev.forEach(q => m.setPivot(q, s.de * DEG * q.side)); A.flaps.forEach(q => { const u = smooth(f, 0, 17); m.setPivot(q, -f * 0.8 * DEG * q.side, V(0.42 * q.cf * u, -0.1 * q.cf * u, 0)); }); };
  } else if (id === 'c172') {
    const m = makeC172(T); g.add(m.root); m.root.rotation.z = 0; m.root.position.set(1.95, -0.05, 0); p.m = m; const pr = m.root.getObjectByName('propeller'); p.spin = pr && pr.children[0] ? [pr.children[0]] : [];
    p.pose = s => { const e = elev(s), c = { flap: s.conf ? 20 : 0, roll: 0, pitch: r2(clamp(e > 0 ? e / 28 : e / 23, -1, 1)), yaw: 0, trim: r2(clamp(s.tu / 8, -1, 1)), doors: 0, brake: false }, k = [c.flap, c.pitch, c.trim].join(); if (k !== p.key) { p.key = k; m.setSurfaces(c); } };
  } else { const m = makeLake(); g.add(m.ROOT); p.m = m; p.spin = [m.prop.sp]; p.pose = s => { const e = r2(elev(s)), k = s.conf + '|' + e; if (k !== p.key) { p.key = k; m.pose(s.conf ? 20 : 0, e); } }; }
  // Propellerkreis
  if (p.G.R) { const m = new T.Mesh(new T.CircleGeometry(p.G.R, 56), DISCM()); m.rotation.y = Math.PI / 2; m.position.set(p.G.x + (id === 'lake' ? -0.02 : 0.02), -AC[id].zT, 0); m.renderOrder = 6; g.add(m); p.disc = m; }
  p.pose({ de: 0, tu: 0, conf: 0, gear: false, A: AC[id] }); g.updateMatrixWorld(true); g.visible = false; return p;
}
let discTex = null;
function DISCM() {
  if (!discTex) { const K = canvasTex(256, 256), x = K.g, a = x.createRadialGradient(128, 128, 14, 128, 128, 127); for (const [u, c] of [[0, 'rgba(40,44,50,0)'], [0.2, 'rgba(40,44,50,.34)'], [0.86, 'rgba(40,44,50,.2)'], [0.9, 'rgba(240,242,245,.42)'], [0.985, 'rgba(240,242,245,.34)'], [1, 'rgba(240,242,245,0)']]) a.addColorStop(u, c); x.fillStyle = a; x.fillRect(0, 0, 256, 256); K.t.needsUpdate = true; discTex = K.t; }
  return new T.MeshBasicMaterial({ map: discTex, transparent: true, depthWrite: false, side: T.DoubleSide, opacity: 0.8 });
}
function plane(id) { if (!PL[id]) { try { PL[id] = build(id); } catch (e) { console.error(id, e); fail('The aircraft could not be built. Please reload the page.'); throw e; } } return PL[id]; }

/* ---------- Abzüge für Vergleiche desselben Musters: sichtbare Netze mit fester Lage, Geometrie und Werkstoff geteilt ---------- */
function flatCopy(p) {
  const g0 = p.g, q = g0.quaternion.clone(), o = g0.position.clone(), s = g0.scale.clone(), vis = g0.visible; g0.visible = true; g0.position.set(0, 0, 0); g0.quaternion.identity(); g0.scale.set(1, 1, 1); g0.updateMatrixWorld(true); const g = new T.Group();
  const walk = n => { if (!n.visible) return; if (n.isMesh && !n.isInstancedMesh) { const m = new T.Mesh(n.geometry, n.material); m.matrixAutoUpdate = false; m.matrix.copy(n.matrixWorld); m.renderOrder = n.renderOrder; g.add(m); } n.children.forEach(walk); };
  walk(g0); g0.position.copy(o); g0.quaternion.copy(q); g0.scale.copy(s); g0.visible = vis; return g;
}
function twin(id, i) { const p = plane(id); if (!p.tw[i]) { const h = group(scene); h.add(p.tw.length && p.tw.find(Boolean) ? p.tw.find(Boolean).children[0].clone() : flatCopy(p)); p.tw[i] = h; } return p.tw[i]; }

/* ---------- Geisterbild für die Wegansicht: ein Netz je Muster ---------- */
const GHOST_N = 40, GHOSTS = {};
function ghostOf(id) {
  if (GHOSTS[id]) return GHOSTS[id]; const p = plane(id), q = p.g.quaternion.clone(), o = p.g.position.clone(), s = p.g.scale.clone(); p.g.position.set(0, 0, 0); p.g.quaternion.identity(); p.g.scale.set(1, 1, 1); p.g.updateMatrixWorld(true); const P = [], N = [], v = V(0, 0, 0), n3 = new T.Matrix3();
  const take = n => { if (!n.isMesh || n.isInstancedMesh || n === p.disc || !n.geometry.attributes.normal) return; const ms = Array.isArray(n.material) ? n.material[0] : n.material; if (ms.transparent) return; const g = n.geometry, a = g.attributes.position, b = g.attributes.normal, ix = g.index, cnt = ix ? ix.count : a.count; n3.getNormalMatrix(n.matrixWorld); for (let i = 0; i < cnt; i++) { const k = ix ? ix.getX(i) : i; v.fromBufferAttribute(a, k).applyMatrix4(n.matrixWorld); P.push(v.x, v.y, v.z); v.fromBufferAttribute(b, k).applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); } };
  if (p.G.gh && p.m.byId) p.G.gh.forEach(k => { if (p.m.byId[k]) p.m.byId[k].g.traverse(take); }); else p.g.traverse(n => { if (n.visible) take(n); });
  p.g.position.copy(o); p.g.quaternion.copy(q); p.g.scale.copy(s); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  const m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, metalness: 0.05, side: T.DoubleSide }), GHOST_N); m.frustumCulled = false; m.count = 0; m.setColorAt(0, new T.Color('#fff')); m.tris = P.length / 9; return GHOSTS[id] = m;
}

/* ---------- Lage ---------- */
const _m = new T.Matrix4(), quatOf = (R, q) => q.setFromRotationMatrix(_m.set(R[0], R[1], R[2], 0, R[3], R[4], R[5], 0, R[6], R[7], R[8], 0, 0, 0, 0, 1));
let propA = 0;
function hideAll() { for (const k in PL) { PL[k].g.visible = false; PL[k].tw.forEach(t => { if (t) t.visible = false; }); } }
// Stellt Flugzeug i auf: das erste seines Musters ist das bewegliche Modell, weitere sind Abzüge. k = Massstab. Liefert die Gruppe
function put(i, s, x, y, z, k, now) {
  const n = SIMS.slice(0, i).filter(q => q.id === s.id).length, p = plane(s.id), g = n ? twin(s.id, n - 1) : p.g; g.visible = true; g.scale.setScalar(k); quatOf(s.R, g.quaternion); g.position.set(x, y, z);
  if (!n) { p.pose(s); if (p.spin && S.play && !calmMotion.matches) p.spin.forEach(q => { q.rotation.x = propA * (0.6 + s.lever); }); if (p.disc) p.disc.material.opacity = 0.45 + 0.45 * s.lever; }
  if (s.sw && s.a > (s.A.st - 2) * DEG && S.play && S.phase === 'fly' && !calmMotion.matches) g.position.y += Math.sin(now * 0.083) * 0.05 * p.G.u * k; g.updateMatrixWorld(true); return g;
}
