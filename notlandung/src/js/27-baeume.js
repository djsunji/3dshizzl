// Bäume stehen nur, wo die Maske aus dem Luftbild (orbe-maske.png, 8 m) Bäume zeigt: nah fein und dicht, fern gröber. Meist Laubbäume.
function mergeGeo(list) {
  const pos = [], nrm = [];
  for (const g0 of list) { const g = g0.index ? g0.toNonIndexed() : g0; g.computeVertexNormals(); for (const v of g.attributes.position.array) pos.push(v); for (const v of g.attributes.normal.array) nrm.push(v); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nrm, 3)); return g;
}
const hsh = (i, j) => { let h = (i * 374761393 + j * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function vnoise(x, y) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v); return lerp(lerp(hsh(i, j), hsh(i + 1, j), su), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), su), sv); }
const TREES = (() => {
  let mask = null; const MN = 2250, on = (x, z) => { const i = Math.floor((x + 9) / 18 * MN), j = Math.floor((z + 9) / 18 * MN); return i >= 0 && j >= 0 && i < MN && j < MN && mask[j * MN + i]; };
  texOK.push((k, img) => { if (k !== 'tM') return; try { const q = canvasTex(MN, MN).g; q.drawImage(img, 0, 0, MN, MN); const d = q.getImageData(0, 0, MN, MN).data; mask = new Uint8Array(MN * MN); for (let i = 0; i < MN * MN; i++) mask[i] = d[i * 4] > 127 && d[i * 4 + 1] < 127 ? 1 : 0; reset(); } catch (e) { mask = null; } });
  const paint = (g, f) => { const P = g.attributes.position, c = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const v = f(P.getX(i), P.getY(i), P.getZ(i)); c[i * 3] = v[0]; c[i * 3 + 1] = v[1]; c[i * 3 + 2] = v[2]; } g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; };
  const soft = (g, cy, m) => { const P = g.attributes.position, N = g.attributes.normal, n = V(0, 0, 0), q = V(0, 0, 0); for (let i = 0; i < P.count; i++) { q.set(P.getX(i), (P.getY(i) - cy) * 1.1 + 0.05, P.getZ(i)).normalize(); n.set(N.getX(i), N.getY(i), N.getZ(i)).lerp(q, m).normalize(); N.setXYZ(i, n.x, n.y, n.z); } return g; };
  // Laubkrone: gebogene Zweigflächen statt einer Kugel, gemischt mit einem stark zerklüfteten Kern
  const laub = (det, leaf) => { const r = rng(31), a = new T.IcosahedronGeometry(leaf ? 0.3 : 0.38, det), P = a.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + 0.75 * (vnoise(x * 6 + 40 + y * 4, z * 6 + 40 - y * 5) - 0.42); P.setXYZ(i, x * k, y * k * 1.12, z * k); } a.translate(0, 0.56, 0); const G = [a];
    if (leaf) { const q = []; for (let i = 0; i < leaf; i++) { const t = r() * TAU, u = r() * 2 - 1, s = Math.sqrt(1 - u * u), R = 0.27 + 0.13 * r(), c = V(Math.cos(t) * s * R, 0.56 + u * R * 1.15, Math.sin(t) * s * R), e = 0.075 + 0.05 * r(), A = V(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(e), B = V(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(e); q.push(c.x + A.x, c.y + A.y, c.z + A.z, c.x + B.x, c.y + B.y, c.z + B.z, c.x - A.x, c.y - A.y, c.z - A.z, c.x - A.x, c.y - A.y, c.z - A.z, c.x - B.x, c.y - B.y, c.z - B.z, c.x + A.x, c.y + A.y, c.z + A.z); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(q, 3)); G.push(g); const b = new T.CylinderGeometry(0.022, 0.035, 0.34, 5, 1, true); b.translate(0, 0.14, 0); G.push(b); }
    return paint(soft(mergeGeo(G), 0.5, 0.75), (x, y, z) => { if (leaf && Math.hypot(x, z) < 0.04 && y < 0.3) return [0.6, 0.45, 0.35]; const q = 0.5 + 0.5 * sstep(0.15, 0.95, y) + 0.12 * (vnoise(x * 19 + 9, z * 19 + y * 13) - 0.5); return [q, q, q]; }); };
  const tanne = seg => { const G = [], n = 4; for (let k = 0; k < n; k++) { const u = k / n, r = 0.2 * (1 - u * 0.78), h = 0.4, g = new T.ConeGeometry(r, h, seg, 1, true); g.rotateY(k * 0.7); g.translate(0, 0.08 + 0.83 * u + h / 2 * 0.9, 0); G.push(g); } return paint(soft(mergeGeo(G), 0.2, 0.35), (x, y, z) => { const q = Math.min(1, 0.42 + 0.35 * y + 1.4 * Math.hypot(x, z)); return [q, q, q]; }); };
  const D = new T.Object3D(), col = new T.Color(), a0 = new T.Color(), U = { uC: { value: V(0, 0, 0) }, uR: { value: 0 } };
  const mat = near => { const m = new T.MeshLambertMaterial({ vertexColors: true, side: near ? T.DoubleSide : T.FrontSide }); m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uC; uniform float uR;').replace('#include <begin_vertex>', `#include <begin_vertex>\n  { float d = length(instanceMatrix[3].xz - uC.xz); ${near ? 'transformed *= 1.0 - smoothstep(uR * 0.86, uR * 0.98, d);' : 'transformed *= smoothstep(uR * 0.84, uR * 0.96, d);'} }`); }; m.customProgramCacheKey = () => 'nl' + near; themeHooks.push(d => m.color.set(d ? '#7a8594' : '#ffffff')); return m; };
  const mk = (g, n, near) => { const m = new T.InstancedMesh(g, mat(near), n); m.setColorAt(0, col); m.count = 0; m.frustumCulled = false; m.raycast = () => {}; scene.add(m); return m; };
  const RN = COARSE ? 0.8 : 1.25, RF = COARSE ? 3.2 : 4.6, NL = mk(laub(1, COARSE ? 26 : 44), COARSE ? 3200 : 9000, true), NT = mk(tanne(7), COARSE ? 1200 : 3000, true), FA = mk(laub(0, 0), COARSE ? 6500 : 17000, false);
  const COL = [['#4a6b2f', '#7d9645'], ['#33512d', '#4c6d38']]; let last = V(99, 0, 99), lastF = V(99, 0, 99); function reset() { last.set(99, 0, 99); lastF.set(99, 0, 99); }
  function fill(x0, z0, R, cell, L, big) {
    const n = L.map(() => 0), i0 = Math.floor((x0 - R) / cell), i1 = Math.ceil((x0 + R) / cell), j0 = Math.floor((z0 - R) / cell), j1 = Math.ceil((z0 + R) / cell);
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const a = hsh(i, j), b = hsh(j + 5000, i), x = (i + a) * cell, z = (j + b) * cell; if (Math.hypot(x - x0, z - z0) > R || !on(x, z)) continue; const c = hsh(i - 900, j + 77), y = hAt(x, z), nad = c < 0.12 + 0.6 * sstep(0.62, 1.0, y), t = L.length > 1 && nad ? 1 : 0; if (n[t] >= L[t].instanceMatrix.count) continue;
      const s = (0.0145 + 0.0085 * c) * big, w = s * (0.85 + 0.35 * b); D.position.set(x, y - 0.0006, z); D.rotation.y = a * 6.3; D.scale.set(w, s, w); D.updateMatrix(); L[t].setMatrixAt(n[t], D.matrix); L[t].setColorAt(n[t]++, col.set(COL[nad ? 1 : 0][0]).lerp(a0.set(COL[nad ? 1 : 0][1]), b)); }
    L.forEach((m, k) => { m.count = n[k]; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; });
  }
  return { step(p) {
    const h = p.y - hAt(p.x, p.z), v = !!mask && h < 1.7; NL.visible = NT.visible = FA.visible = v; if (!v) return;
    if (Math.hypot(p.x - last.x, p.z - last.z) > RN * 0.14) { last.copy(p); fill(p.x, p.z, RN, COARSE ? 0.0108 : 0.0092, [NL, NT], 1); U.uC.value.copy(p); U.uR.value = RN; }
    if (Math.hypot(p.x - lastF.x, p.z - lastF.z) > RF * 0.12) { lastF.copy(p); fill(p.x, p.z, RF, 0.021, [FA], 1.15); }
  }, NL, NT, FA, on: () => !!mask };
})();
