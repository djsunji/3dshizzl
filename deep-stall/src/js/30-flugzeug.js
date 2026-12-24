// Die Flugzeuge: Dejans CRJ900 (T-Leitwerk, über gemeinsam/flugzeug-auszug.js) und Dejans A321neo (tiefes Leitwerk, a321neo/src/a321-auszug.js).
// Ursprung im Schwerpunkt, Nase nach +x. Der abgerissene Teil der Flügeloberseite wird rot gezeichnet (wie in grenzschicht/).
// Grundrisse je Station s (Abstand von der Mitte): le/te/y Flügel, hx/hc/hy Höhenleitwerk (Vorderkante, Tiefe, Höhe), Stationen x nach hinten.
const GEO = {
  T: { x0: 18.4, semi: 11.62, sb: 1.36, span: 24.9, le: s => 14.78 + 0.577 * s, te: s => s <= 4.72 ? 20.70 + 0.038 * s : 20.879 + (s - 4.72) * 0.280, y: s => -1.235 + 0.04 * s, hx: s => 32.35 + 0.66 * s, hc: s => 2.65 - 0.365 * s, hy: s => 3.92 - 0.045 * s, hs: 4.2, vane: [3.05, -0.1, 1.27], end: [36.1, 0.75], nac: [27.6, 0.72, 2.3, 0.85], nose: 26 },
  L: { x0: 20.9, semi: 16.4, sb: 1.98, span: 35.8, le: s => 17.10 + Math.max(0, s - 1.98) * 0.5095, te: s => s <= 6.3 ? 23.17 + Math.max(0, s - 1.98) * 0.0208 : 23.26 + (s - 6.3) * 0.29163, y: s => -1.25 + 0.0893 * s, hx: s => 38.35 + 0.668 * s, hc: s => 3.9 - 0.4578 * s, hy: s => 0.98 + 0.105 * s, hs: 6.2, vane: [3.4, 0, 1.62], end: [44, 0.9], nac: null, nose: 30 } };
const AP = { T: null, L: null }, TW = { T: [], L: [] };
/* ---------- Abgelöste Strömung auf der Flügeloberseite: rot ab der Ablösestelle uF (Anteil der Flügeltiefe) ---------- */
function paintSep(m, A) {
  if (m.userData.sep) return; m.userData.sep = true; const P = A.geo, L = [], n = 8; for (let i = 0; i <= n; i++) { const q = lerp(P.sb, P.semi, i / n); L.push(new T.Vector3(q, P.le(q), P.te(q))); }
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, A.sep, { uPl: { value: L } });
    sh.vertexShader = 'uniform mat4 uInv; varying vec3 vSt; varying vec3 vUp;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vec4 stp = vec4(transformed, 1.0); vSt = (uInv * modelMatrix * stp).xyz; vUp = mat3(uInv) * mat3(modelMatrix) * objectNormal;');
    sh.fragmentShader = 'uniform float uF; uniform vec3 uSep; uniform vec3 uPl[9]; varying vec3 vSt; varying vec3 vUp;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { float s = abs(vSt.z), le = uPl[0].y, te = uPl[0].z; for (int i = 0; i < 8; i++) { float t = clamp((s - uPl[i].x) / (uPl[i + 1].x - uPl[i].x), 0.0, 1.0); if (t > 0.0) { le = mix(uPl[i].y, uPl[i + 1].y, t); te = mix(uPl[i].z, uPl[i + 1].z, t); } }
        float f = (vSt.x - le) / max(te - le, 0.1), sp = clamp((s - uPl[0].x) / (uPl[8].x - uPl[0].x), 0.0, 1.0);
        // gepfeilter Flügel: der Abriss beginnt weiter aussen und wandert nach innen
        float e = uF - 0.35 * sp * uF * (1.0 - uF) * 4.0 * 0.6 + 0.02 * sin(s * 3.0); float k = smoothstep(e - 0.04, e + 0.04, f) * smoothstep(0.15, 0.45, normalize(vUp).y) * step(uF, 0.985) * smoothstep(${(P.sb - 0.15).toFixed(2)}, ${(P.sb + 0.05).toFixed(2)}, s);
        diffuseColor.rgb = mix(diffuseColor.rgb, uSep, 0.74 * k); }`);
  };
  m.customProgramCacheKey = () => 'sep' + A.pl; m.needsUpdate = true;
}
function plane(pl) {
  if (AP[pl]) return AP[pl]; const P = GEO[pl], G = group(scene); let B;
  try { B = pl === 'T' ? window.makeCRJ900(T, renderer, {}) : window.makeA321(T, renderer, { shadow: false }); } catch (e) { console.error(pl, e); fail('The aircraft could not be built. Please reload the page.'); throw e; }
  B.ROOT.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; }); for (const c of B.comps) if (c.vis === false) c.g.visible = false;
  G.add(B.ROOT); B.ROOT.updateMatrixWorld(true); B.ROOT.position.sub(B.root.localToWorld(V(0, 0, 0))).add(V(P.x0, 0, 0)); if (pl === 'L') B.pose({ gear: 0, conf: 0 }); else if (B.poseGear) B.poseGear(0);
  const A = AP[pl] = { pl, B, G, geo: P, key: '', at: (X, y, z) => V(P.x0 - X, y, z || 0), sep: { uF: { value: 1 }, uSep: { value: lin('#ff3b47') }, uInv: { value: new T.Matrix4() } } };
  const cl = new Map(), own = m => { if (!cl.has(m)) { const c = m.clone(); cl.set(m, c); if (c.isMeshStandardMaterial) paintSep(c, A); } return cl.get(m); };
  for (const id of ['fluegel', 'vorfluegel', 'klappen', 'querruder', 'spoiler']) if (B.byId[id]) B.byId[id].g.traverse(o => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(own) : own(o.material); });
  // Anstellwinkel-Fahne am Bug, vergrössert, damit man sie sieht
  { const vg = A.vane = group(G, A.at(...P.vane).toArray()), pk = mStd('#d6246e', { roughness: 0.4, emissive: lin('#d6246e'), emissiveIntensity: 0.25 }); mesh(new T.CylinderGeometry(0.09, 0.09, 0.1, 20), M.metal, vg, [0, 0, 0.04], [Math.PI / 2, 0, 0]); const s = new T.Shape(); s.moveTo(0, 0.03); s.lineTo(-0.62, 0.12); s.lineTo(-0.62, -0.12); s.lineTo(0, -0.03); mesh(new T.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }), pk, vg, [0, 0, 0.08]); }
  G.updateMatrixWorld(true); return A;
}
function poseTail(A, de, st) {
  const k = Math.round(de * 4) + '|' + Math.round(st * 10); if (k === A.key) return; A.key = k; const N = A.B.ANIM, sp = A.B.setPivot;
  if (A.pl === 'T') { N.elev.forEach(p => sp(p, de * DEG * p.side)); N.ths.forEach(p => sp(p, st * DEG)); } else A.B.pose({ pitch: de > 0 ? de / 30 : de / 17 });
}
const acNow = () => S.mode === 'cmp' ? 'T' : cur().pl, PG = () => plane(acNow()).G;
/* ---------- Abzüge für den Vergleich: sichtbare Netze mit fester Lage, Geometrie und Werkstoff geteilt ---------- */
function flatCopy(pl) {
  const A = plane(pl), g = new T.Group(), vis = A.G.visible; A.G.visible = true; A.G.position.set(0, 0, 0); A.G.quaternion.identity(); poseTail(A, 0, 0); A.G.updateMatrixWorld(true);
  const walk = o => { if (!o.visible || o === A.vane) return; if (o.isMesh && !o.isInstancedMesh) { const m = new T.Mesh(o.geometry, o.material); m.matrixAutoUpdate = false; m.matrix.copy(o.matrixWorld); m.renderOrder = o.renderOrder; g.add(m); } o.children.forEach(walk); }; walk(A.B.ROOT); A.G.visible = vis; return g;
}
function twin(pl, i) { if (!TW[pl][i]) { const h = group(scene), f = TW[pl].find(Boolean); h.add(f ? f.children[0].clone() : flatCopy(pl)); TW[pl][i] = h; } return TW[pl][i]; }
/* ---------- Lage ---------- */
const quatOf = (th, q) => q.setFromAxisAngle(V(0, 0, 1), th), shakeOf = (s, now) => S.play && !calmMotion.matches ? Math.sin(now * 0.055) * 0.05 * smooth(s.a / DEG, 13, 20) : 0;
function placePlane(s, now) {
  const A = plane(s.pl), O = AP[s.pl === 'T' ? 'L' : 'T']; if (O) O.G.visible = false; A.G.visible = true; A.G.position.set(0, shakeOf(s, now), 0); quatOf(s.th, A.G.quaternion); poseTail(A, s.de, s.st);
  A.vane.rotation.z = -s.a; A.sep.uF.value = 1 - 0.97 * smooth(s.a / DEG, 11.5, 20); A.G.updateMatrixWorld(true); A.sep.uInv.value.copy(A.B.root.matrixWorld).invert(); return A;
}
function hidePlanes() { for (const k in AP) if (AP[k]) { AP[k].G.visible = false; AP[k].sep.uF.value = 1; } for (const k in TW) TW[k].forEach(g => { if (g) g.visible = false; }); }
