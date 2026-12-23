// Dejans A321neo mit Cockpit (a321neo/src): im Cockpit die MCDU mit der laufenden Seite, draussen die echte Landschaft; auf der Karte eine leichte Fassung.
let E;
try { E = window.makeA321Kabine(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built. Please reload the page.'); throw e; }
const P = E.PK, ACF = E.ROOT, AK = E.ck, CG = P(20.6, 3.6, 0), ACP = new T.Group(); ckS.add(ACP); ACP.add(ACF); ACF.position.copy(CG).multiplyScalar(-1);
const PW = (X, y, z) => P(X, y, z).sub(CG);
const SHOWA = { skin: 1, surf: 1, doorP: 1, struct: 1, interior: 1, nav: 1, eng: 1 };
E.pose({ gear: 0, conf: 0 }); for (const k in E.G) E.G[k].visible = !!SHOWA[k];
E.G.struct.each(o => { if (o.isLineSegments) o.visible = false; }); ACF.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
E.pickables.filter(o => o.userData.pid === 'bulk' || o.userData.pid === 'pilotseat').forEach(o => { o.visible = false; });
ACP.updateMatrixWorld(true);
/* ---------- Leichte Fassung für die Karte: alle Teile in ein Netz, Punkte auf ein Gitter gerundet ---------- */
function bake(root, cell) {
  root.updateMatrixWorld(true); const iv = root.matrixWorld.clone().invert(), map = new Map(), nor = [], nv = V(0, 0, 0), n3 = new T.Matrix3(), pos = [], col = [], idx = [], v = V(0, 0, 0), m4 = new T.Matrix4(), s = V(0, 0, 0), seen = new Set();
  root.traverse(o => {
    if (!o.isMesh || !o.geometry.attributes.position) return; for (let q = o; q && q !== root; q = q.parent) if (!q.visible) return;
    const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m.transparent && m.opacity < 0.5 || m.side === T.BackSide || m.color && ['b6b2a6', '3d4a59', '000000', '050709', '030404', '25292f', '07090b', '020304', '020407', 'dcdee0'].includes(m.color.getHexString())) return;   // ohne Innenseite und Fensterrahmen, die beim Runden auf die Haut fallen
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); m4.multiplyMatrices(iv, o.matrixWorld); o.geometry.boundingBox.getSize(s); if (Math.max(s.x, s.y, s.z) < cell * 2.2) return;
    const c = m.map || !m.color ? new T.Color('#eef1f5') : m.color.clone().convertLinearToSRGB(), ck = c.getHexString(), p = o.geometry.attributes.position, nn = o.geometry.attributes.normal, ix = o.geometry.index, n = ix ? ix.count : p.count, tri = [0, 0, 0]; n3.getNormalMatrix(m4);
    for (let i = 0; i + 2 < n; i += 3) {
      for (let k = 0; k < 3; k++) { v.fromBufferAttribute(p, ix ? ix.getX(i + k) : i + k).applyMatrix4(m4); const a = Math.round(v.x / cell), b = Math.round(v.y / cell * 1.6), d = Math.round(v.z / cell), q = a + ',' + b + ',' + d + ck; let e = map.get(q); if (e === undefined) { e = pos.length / 3; map.set(q, e); pos.push(a * cell, b * cell / 1.6, d * cell); col.push(c.r, c.g, c.b); nor.push(0, 0, 0); } if (nn) { nv.fromBufferAttribute(nn, ix ? ix.getX(i + k) : i + k).applyMatrix3(n3).normalize(); nor[e * 3] += nv.x; nor[e * 3 + 1] += nv.y; nor[e * 3 + 2] += nv.z; } tri[k] = e; }
      if (tri[0] === tri[1] || tri[1] === tri[2] || tri[0] === tri[2]) continue; const k = tri.slice().sort((a, b) => a - b).join(); if (seen.has(k)) continue; seen.add(k); idx.push(tri[0], tri[1], tri[2]);
    }
  });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.normalizeNormals(); g.setIndex(idx); return g;
}
const AC = group(scene); AC.rotation.order = 'YZX'; const ACL = 44.5;   // Länge in m
{ const was = {}; for (const k in E.G) { was[k] = E.G[k].visible; E.G[k].visible = ['skin', 'surf', 'eng'].includes(k); } const low = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0, side: T.DoubleSide, envMapIntensity: 0.6 }); low.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); };
  const m = mesh(bake(ACP, ACL / 190), low, AC); m.renderOrder = 14; m.frustumCulled = false; for (const k in E.G) E.G[k].visible = was[k]; }
/* ---------- MCDU im Cockpit antippen ---------- */
function anchorOf(m) { const g = m.geometry; g.computeBoundingBox(); const c = g.boundingBox.getCenter(V(0, 0, 0)), n = V(0, 0, 0).fromBufferAttribute(g.attributes.normal, 0); m.updateMatrixWorld(true); return { p: c.applyMatrix4(m.matrixWorld), n: n.transformDirection(m.matrixWorld) }; }
const AN = { mcdu: AK.du.mcdu.map(anchorOf).sort((a, b) => a.p.z - b.p.z)[0], nd: null }, ray = new T.Raycaster();
const MKEY = (() => { const L = [], r = (k, x, y, w, h) => L.push([k, x, y, w / 2, h / 2]); for (let i = 0; i < 6; i++) { r('L' + (i + 1), 8.5, 22 + i * 13.4, 15, 13); r('R' + (i + 1), 137.5, 22 + i * 13.4, 15, 13); }
  ['DIR', 'PROG', 'PERF', 'INIT', 'DATA', ''].forEach((k, i) => r(k, 14 + i * 23.4, 111, 23, 12)); ['F-PLN', 'RAD NAV', 'FUEL PRED', 'SEC F-PLN', 'ATC COMM', 'MCDU MENU'].forEach((k, i) => r(k, 14 + i * 23.4, 124, 23, 12)); r('AIRPORT', 14, 137, 23, 12); r('LEFT', 37.4, 137, 23, 12); r('UP', 60.8, 137, 23, 12); r('RIGHT', 37.4, 150, 23, 12); r('DOWN', 60.8, 150, 23, 12);
  '1234567890'.split('').forEach((k, i) => { if (i < 9) r(k, 16 + (i % 3) * 17, 170 + Math.floor(i / 3) * 13.5, 16, 13); }); r('.', 16, 210.5, 16, 13); r('0', 33, 210.5, 16, 13); r('+/-', 50, 210.5, 16, 13);
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').concat(['/', 'SP', 'OVFY', 'CLR']).forEach((k, i) => r(k, 79 + (i % 5) * 14.6, 141 + Math.floor(i / 5) * 13.2, 14, 13)); return L; })();
function mcHit(nx, ny) { ray.setFromCamera({ x: nx, y: ny }, camera); const h = ray.intersectObjects(AK.meshes, false).find(q => q.object.visible); if (!h) return null; const p = AK.panelHit(h); if (!p || p.panel !== 'MCD') return AK.du.mcdu.includes(h.object) ? '' : null; const k = MKEY.find(q => q[0] && Math.abs(p.x - q[1]) <= q[3] && Math.abs(p.y - q[2]) <= q[4]); return k ? k[0] : ''; }
