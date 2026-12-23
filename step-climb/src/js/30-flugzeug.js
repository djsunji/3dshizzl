// Flugzeuge aus den eigenen Ordnern: Boeing 787-9 (eigenes Flugzeug) und A350-900 (Verkehr), dazu eine leichte Glas-787 für die anderen Flugflächen.
const PL = {};
function plane(k) {
  if (PL[k]) return PL[k]; const g = new T.Group(), p = PL[k] = { g };
  try {
    const A = window[k === 'b789' ? 'makeB7879' : 'makeA359'](T, renderer, { srgb: false }); p.A = A; g.add(A.ROOT); if (A.poseGear) A.poseGear(0);
    A.ROOT.traverse(o => { if (o.isSprite) o.visible = false; }); A.ROOT.updateMatrixWorld(true);
    const box = new T.Box3(); A.ROOT.traverse(o => { if (o.isMesh && sicht(o)) box.expandByObject(o); }); p.len = box.max.x - box.min.x; A.ROOT.position.x -= (box.min.x + box.max.x) / 2; p.half = p.len / 2;
    const env = t => A.ROOT.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.isMeshStandardMaterial) { m.envMap = t; m.needsUpdate = true; } }); }); envHooks.push(env); if (envRT) env(envRT.texture);
  } catch (e) { console.error(k, e); fail('The aircraft could not be built. Please reload the page.'); throw e; }
  return p;
}
function sicht(o) { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; }
let fanA = 0; function spinFans(dt) { fanA += dt * 9; for (const k in PL) if (PL[k].A && PL[k].A.spin) PL[k].A.spin(fanA); }
// Glas-787: nur die grossen Teile, zu einem Netz verschmolzen und als Instanzen gezeichnet
function glassGeo() {
  const p = plane('b789'), P = [], N = [], v = V(0, 0, 0), nm = new T.Matrix3(), inv = new T.Matrix4(); p.g.updateMatrixWorld(true); inv.copy(p.g.matrixWorld).invert(); const mw = new T.Matrix4();
  p.A.ROOT.traverse(o => { if (!o.isMesh || o.isInstancedMesh || !sicht(o)) return; const a = o.geometry.attributes.position, n = o.geometry.attributes.normal; if (!a || !n) return; o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere.radius < 2.6) return; const M = Array.isArray(o.material) ? o.material[0] : o.material; if (M.transparent && M.opacity < 0.9) return;
    mw.multiplyMatrices(inv, o.matrixWorld); nm.getNormalMatrix(mw); const ix = o.geometry.index, c = ix ? ix.count : a.count; for (let i = 0; i < c; i++) { const j = ix ? ix.getX(i) : i; v.fromBufferAttribute(a, j).applyMatrix4(mw); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, j).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return g;
}
// Farbe zum Abzug in Prozent: grün am besten, gelb, orange, rot
const PCOL = [[0, '#18c76f'], [1, '#8fd43a'], [2.2, '#ffd21f'], [4.5, '#ff9421'], [8, '#f0413c'], [14, '#b3123f']].map(([p, c]) => [p, new T.Color(c)]), _pc = new T.Color();
function pcol(p, out) { out = out || _pc; let i = 1; while (i < PCOL.length - 1 && PCOL[i][0] < p) i++; const a = PCOL[i - 1], b = PCOL[i]; return out.copy(a[1]).lerp(b[1], clamp((p - a[0]) / (b[0] - a[0]), 0, 1)); }
const PCOL_GL = 'vec3 pcol(float p){ vec3 c = mix(vec3(0.094,0.780,0.435), vec3(0.561,0.831,0.227), clamp(p, 0.0, 1.0)); c = mix(c, vec3(1.0,0.824,0.122), clamp((p - 1.0) / 1.2, 0.0, 1.0)); c = mix(c, vec3(1.0,0.580,0.129), clamp((p - 2.2) / 2.3, 0.0, 1.0)); c = mix(c, vec3(0.941,0.255,0.235), clamp((p - 4.5) / 3.5, 0.0, 1.0)); return mix(c, vec3(0.70,0.07,0.25), clamp((p - 8.0) / 6.0, 0.0, 1.0)); }';
