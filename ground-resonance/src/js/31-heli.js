// Hubschrauber stellen: Rumpf schaukelt um seinen Schwerpunkt, das Fahrwerk bleibt am Boden und federt dazwischen, die Blätter schwenken einzeln,
// kranke Dämpfer leuchten rot, beim Bruch knickt der Heckausleger. In der 300C sitzt ein durchsichtiger Pilot (glasmensch.js).
const HELIX = {}, HC = V(0, 0, 0), ROTM = new T.MeshStandardMaterial({ color: lin('#ff2f4f'), emissive: lin('#ff2f4f'), emissiveIntensity: 0.55, roughness: 0.5 });
// gear: Teile, die am Boden bleiben (unter y0 ganz, über y1 gar nicht); tail: Teile, die beim Bruch abknicken, um den Punkt knick; blades: Teil mit den Blättern
const BAUT = {
  h300: { gear: ['skids', 'cross-beams', 'dampers'], y0: 0.1, y1: 0.62, tail: ['tailboom', 'boom-struts', 'stabilizer', 'fin', 'tail-skid', 'tail-gearbox', 'tail-rotor', 'tail-shaft', 'tail-cables', 'beacon'], knick: [-1.35, 1.62], fall: 20.5, blades: 'blades', rotGear: ['dampers'] },
  uh60: { gear: ['main-gear', 'tail-gear'], y0: 0.75, y1: 1.15, tail: [], blades: 'blades', rotGear: [] },
  h125: { gear: ['skids'], y0: 0.1, y1: 0.6, tail: ['tailboom', 'drive-cover', 'fin', 'stabilizer', 'tail-gearbox', 'tail-blades', 'tail-pitch', 'tail-shaft'], knick: [-2.6, 1.95], fall: 14, blades: 'main-blades', rotGear: [] },
  r44: { gear: ['skids', 'struts'], y0: 0.1, y1: 0.6, tail: [], blades: 'blades', rotGear: [] },
};
/* Fahrwerk: das Netz folgt unten dem Boden, oben dem Rumpf. uGe = Hub in der Mitte, je Meter z, je Meter x */
function federn(p, U, B, root) {
  const L = []; p.g.updateWorldMatrix(true, true); const iv = new T.Matrix4().copy(root.matrixWorld).invert(), hold = group(root); p.g.traverse(m => { if (m.isMesh) L.push(m); });
  for (const m of L) {
    const q = new T.Mesh(m.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(iv, m.matrixWorld)), null), mk = a => { const c = a.clone(), old = a.onBeforeCompile, ok = a.customProgramCacheKey(); c.onBeforeCompile = function (sh, r) { if (old) old.call(this, sh, r); sh.uniforms.uGe = U; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uGe;').replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed.y += (1.0 - smoothstep(${B.y0.toFixed(3)}, ${B.y1.toFixed(3)}, position.y)) * (uGe.x + uGe.y * position.z + uGe.z * position.x);`); }; c.customProgramCacheKey = () => 'gres-feder' + B.y0 + B.y1 + ok; return c; };
    q.material = Array.isArray(m.material) ? m.material.map(mk) : mk(m.material); q.castShadow = m.castShadow; q.receiveShadow = false; q.raycast = () => {}; q.frustumCulled = false; hold.add(q); m.visible = false;
  }
  return hold;
}
function heliFuer(k) {
  if (HELIX[k]) return HELIX[k]; const o = makeKopf(k), B = BAUT[k], M = o.M, U = { value: V(0, 0, 0) }, by = id => M.byId[id] && !M.byId[id].weg ? M.byId[id] : null, h = { o, B, U, rotG: [], rotL: [], knick: null };
  o.kipp.position.set(0, 0, 0); o.kipp.rotation.set(0, 0, 0); M.ROOT.position.set(0, 0, 0); o.g.updateMatrixWorld(true);
  for (const id of B.gear) if (by(id)) { const g = federn(by(id), U, B, M.root); if (B.rotGear.includes(id)) h.rotG.push(...g.children); }
  if (B.tail.length) { const g = group(M.root, [B.knick[0], B.knick[1], 0]); g.updateWorldMatrix(true, false); for (const id of B.tail) if (by(id)) g.attach(by(id).g); h.knick = g; }
  h.blades = by(B.blades).g;
  if (k === 'h300') h.rotL = o.damp.map(d => [d.a, d.r]); if (k === 'uh60') h.rotL = o.K.SPIN.damp.map(d => [d[0], d[1]]); if (k === 'h125' && by('frequency-adapters')) { const L = []; by('frequency-adapters').g.traverse(m => { if (m.isMesh) L.push(m); }); h.rotL = [L]; }
  h.rotL.flat().concat(h.rotG).forEach(m => { m.userData.m0 = m.material; });
  // Unschärfescheibe für volle Geschwindigkeit
  h.blur = group(o.g); h.wisch = [...Array(o.H.N)].map(() => { const m = mesh(wischG(o.H.R, ART[k].dir), WISCHM, h.blur); m.raycast = () => {}; m.castShadow = false; return m; });
  if (k === 'h300') { const GMAN = makeGlasmensch(T, { low: COARSE, linear: true }); M.root.add(GMAN.sitz({ tint: '#8fc0ff', headset: true, k: 0.9, at: [0.36, 1.14, -0.385], lean: 0.02, hands: [{ x: 0.62, y: 1.12, z: -0.66 }, { x: 0.86, y: 1.3, z: -0.385 }], feet: [{ x: 1.22, y: 0.79, z: -0.5 }, { x: 1.22, y: 0.79, z: -0.27 }] })); }
  return HELIX[k] = h;
}
// Verwischtes Blatt: Fächer, der hinter dem Blatt ausläuft; je Blatt einer, so bleibt der ungleiche Abstand auch bei voller Geschwindigkeit sichtbar
const WISCHM = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, side: T.DoubleSide, depthWrite: false });
function wischG(R, dir) {
  const n = 28, w = 105 * DEG, r = [0.12, 0.5, 0.93, 0.935, 1], P = [], C = [], I = [], d = lin('#2f3842'), g = lin('#e8cf5a'); for (let i = 0; i <= n; i++) { const f = i / n, b = -w * f * dir, a = 0.62 * Math.pow(1 - f, 2.2) + 0.05 * (1 - f); r.forEach((q, j) => { P.push(Math.cos(b) * q * R, 0, -Math.sin(b) * q * R); const c = j > 2 ? g : d; C.push(c.r, c.g, c.b, a * [0.8, 0.9, 0.9, 1, 1][j]); if (i < n && j < r.length - 1) { const k = i * r.length + j; I.push(k, k + 1, k + r.length, k + 1, k + r.length + 1, k + r.length); } }); }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('color', new T.Float32BufferAttribute(C, 4)); G.setIndex(I); return G;
}
const neuM = (m, on) => { const w = on ? ROTM : m.userData.m0; if (m.material !== w) m.material = w; };
let W0 = null, TRI = 0;
const NICK = [0, 0];
/* Das schnelle Schaukeln sind wenige Grad: am Boden wird sein Ausschlag ×GROSS gezeichnet (steht im Bild), langsame Bewegungen bleiben echt */
const GROSS = 2.5;
function mittel(R) { return R.lang || (R.lang = ['ph', 'th', 'x', 'z'].reduce((o, c) => { const q = R[c], n = q.length, w = Math.round(0.4 / R.dt), s = new Float64Array(n + 1); for (let i = 0; i < n; i++) s[i + 1] = s[i] + q[i]; o[c] = i => { const a = Math.max(0, i - w), b = Math.min(n, i + w + 1); return (s[b] - s[a]) / (b - a); }; return o; }, {})); }
function sichtbar(s) {
  const R = FL, L = mittel(R), i = clamp(Math.round(S.t / R.dt), 0, R.n - 1), t0 = R.M.touch || R.M.push || 0, k = 1 + (GROSS - 1) * (1 - sst(0.02, 0.25, s.y)) * sst(t0, t0 + 0.9, S.t) * (R.end === 'broken' ? 1 - sst(R.tEnd - 0.05, R.tEnd + 0.4, S.t) : 1), f = c => { const m = L[c](i); return m + (s[c] - m) * k; };
  return { ph: f('ph'), th: f('th'), x: f('x'), z: f('z'), y: s.y };
}
function placeAll() {
  const k = S.heli, h = heliFuer(k), o = h.o, a = AX(), s = S.h, v = sichtbar(s), n = a.N; for (const q in HELIX) HELIX[q].o.g.visible = q === k;
  // Rumpf um den Schwerpunkt
  o.g.position.set(0, 0, 0); o.kipp.position.set(v.x, v.y + a.cg, v.z); o.kipp.rotation.set(v.ph, 0, v.th, 'YZX'); o.M.ROOT.position.set(0, -a.cg, 0);
  // Fahrwerk: je Bein der Hub, der den Fuss auf den Boden bringt; Ebene durch die Beine
  const y0 = FL.e.y0, C = a.P.map(([px, pz], i) => { const y = v.y + a.cg - a.cg * Math.cos(v.ph) * Math.cos(v.th) - pz * Math.sin(v.ph) + px * Math.sin(v.th); return clamp(-y, -y0[i], 0.5); }), m = C.reduce((q, v) => q + v, 0) / C.length; let zz = 0, xx = 0, cz = 0, cx = 0; const mx = a.P.reduce((q, p) => q + p[0], 0) / a.P.length; a.P.forEach(([px, pz], i) => { zz += pz * pz; cz += pz * (C[i] - m); xx += (px - mx) ** 2; cx += (px - mx) * (C[i] - m); }); cz /= zz; cx /= xx; h.U.value.set(m - cx * mx, cz, cx);
  // Rotor
  const w = { psi: s.psi + PI, b: Array(n).fill(0.012 + 0.045 * clamp(s.TR / FL.e.W, 0, 1.2) * Math.min(1, 1 / Math.max(0.3, s.nr * s.nr))), z: s.ze.map(z => -z), th: Array(n).fill(0.06 + 0.1 * s.co), t0: 0.06 + 0.1 * s.co, tc: 0, ts: 0, droop: Math.max(clamp(1 - s.nr * 2.6, 0, 1), 1.7 * (s.boom || 0)) }; W0 = w;
  const om = a.om * s.nr * (S.play ? S.rate : 0), schnell = om > 14 && !fest(S.view); h.blades.visible = !schnell; h.blur.visible = schnell;
  if (h.knick) { const b = s.boom; h.knick.rotation.set(0, 0.16 * b, h.B.fall * DEG * b); }
  o.g.updateMatrixWorld(true); stellen(o, w); o.M.heck(s.psi - 0.5); o.M.lights(S.t, true); o.g.updateMatrixWorld(true); nabe(o, HC); if (schnell) { h.blur.position.copy(HC); h.blur.quaternion.setFromUnitVectors(V(0, 1, 0), welle(o, _p3)); h.wisch.forEach((m, i) => { m.rotation.y = a.dir * (s.psi + i * TAU / n + s.ze[i]); }); }
  // Kranke Dämpfer rot
  const mk = S.mark && !cabV(); h.rotL.forEach((L, i) => L.forEach(q => neuM(q, mk && (S.lag < 0.5 || (S.one && i === 0))))); h.rotG.forEach(q => neuM(q, mk && S.gear < 0.8));
  zeichenStep(o, h);
}
const cabV = () => false, fest = v => v === 'rotor';
// Punkt am Rumpf (Koordinaten des Hubschraubers) in der Welt
const bodyPt = (p, out) => HELIX[S.heli].o.M.ROOT.localToWorld((out || V(0, 0, 0)).set(p[0], p[1], p[2]));
