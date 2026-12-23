// Teil 1 («cut»): die Ringkammer gross und aufgeschnitten, ein Ausschnitt von anderthalb Düsen. Die Wände sind Drehkörper um die Achse des
// Triebwerks (Radius RA unter der Mitte). Aus den gleichen Teilen entsteht in 55-ring.js der ganze Ring.
const RA = 15, PIT = TAU / R.NC, SEC = 0.53;                                       // Radius der Mitte, Winkel je Düse, Ausschnitt in rad
const yL = x => 2.4 - 1.05 * smooth(x, 3.4, 7.4), DSH = [[-2.3, -0.9], [-0.9, 1.75], [1.75, 4.5], [4.5, 7.35]];
const HOLES = { rich: [[0.55, 0.33], [3.2, 0.42]], lean: [] };
/* Lochreihen: der Shader lässt Löcher in Wand und Schnittfläche frei */
const HOLEU = { value: [new T.Vector2(0.55, 0.33), new T.Vector2(3.2, 0.42)] }, WALLT = { value: 600 }, FLICK = { value: 1 };
const holeGL = cap => `
  { float ax = vOp.y, rr = ${cap ? 'vOp.x' : 'length(vOp.xz)'}, th = ${cap ? '0.0' : 'atan(vOp.x, vOp.z)'}; th = mod(4.712389 - th + ${(PIT / 4).toFixed(6)}, ${(PIT / 2).toFixed(6)}) - ${(PIT / 4).toFixed(6)}; for (int i = 0; i < 2; i++) if (uH[i].y > 0.01 && length(vec2(ax - uH[i].x, th * rr)) < uH[i].y) discard; }`;
const CUTH = CUT2.clone(); look(CUTH, 'cutHole', BRUSH + holeGL(true), '', { uH: HOLEU }, 'uniform vec2 uH[2];\n');
const LINER = mStd('#a58a70', { metalness: 0.8, roughness: 0.4, side: T.DoubleSide }), CASE = mStd('#8c98a4', { metalness: 0.8, roughness: 0.36, side: T.DoubleSide }), CAST2 = mStd('#a7b0b8', { metalness: 0.8, roughness: 0.34, side: T.DoubleSide });
const glowBit = '{ float gx = vOp.y, t = uWt * (0.62 + 0.38 * smoothstep(-2.2, 0.6, gx) - 0.1 * smoothstep(3.0, 6.0, gx)) + 90.0 * (oN(vOp * 1.3) - 0.5); totalEmissiveRadiance += glow(t) * 0.55 * uFk; }';
look(LINER, 'linerHole', holeGL(false), glowBit, { uH: HOLEU, uWt: WALLT, uFk: FLICK }, 'uniform vec2 uH[2]; uniform float uWt, uFk;\n' + GLOWGL);
const DOMEM = mStd('#9a8672', { metalness: 0.8, roughness: 0.42, side: T.DoubleSide }), VANEM = mStd('#4d8fc9', { metalness: 0.65, roughness: 0.35, side: T.DoubleSide }), NOZM = mStd('#c2c9cf', { metalness: 0.9, roughness: 0.26, side: T.DoubleSide }), NGVM = mStd('#b9a48e', { metalness: 0.8, roughness: 0.36, side: T.DoubleSide });
/* Drehkörper um die Triebwerksachse: prof [[y, x], …] von der Mitte des Kanals aus; len Ausschnitt in rad ab der Schnittebene nach hinten */
function wallRev(parent, prof, mat, len, o) { const full = len >= TAU, g = rev(prof.map(p => [p[0] + RA, p[1]]), mat, Object.assign({ a0: full ? 0 : Math.PI * 1.5 - len, len, seg: full ? 180 : 360, crease: 34 }, o)); g.position.y = -RA; g.rotation.z = -Math.PI / 2; parent.add(g); return g; }
const pos3 = (x, y, th, dz) => { const r = RA + y; return V(x, r * Math.cos(th) - RA, -r * Math.sin(th) - (dz || 0)); };
const cupAt = (parent, th) => { const h = group(parent, [0, -RA, 0]); h.rotation.x = -th; return group(h, [0, RA, 0]); };
/* Eine Kühlwand: Blechringe, jeder beginnt etwas weiter aussen als der letzte und lässt einen Spalt für den Kühlfilm frei. s = +1 aussen, −1 innen */
function liner(parent, s, len, o) {
  o = o || {}; const t = 0.09, all = []; DSH.forEach(([a, b], i) => {
    const e = Math.min(7.35, b + (i < 3 ? 0.55 : 0)), P = []; const off = x => (i ? 0.27 * (1 - smooth(x, a + 0.55, a + 1.25)) : 0); const N = 14; for (let k = 0; k <= N; k++) { const x = lerp(a, e, k / N); P.push([x, yL(x) + off(x)]); }
    const prof = P.map(([x, y]) => [s * y, x]).concat(P.slice().reverse().map(([x, y]) => [s * (y + t), x])); all.push(wallRev(parent, prof, LINER, len, Object.assign({ cut: CUTH }, o)));
    if (i) { const y = yL(a) + 0.08, web = [[s * y, a - 0.02], [s * (y + 0.29), a - 0.02], [s * (y + 0.29), a + 0.06], [s * y, a + 0.06]]; const w = rev(web.map(p => [p[0] + RA, p[1]]), LINER, { a0: len >= TAU ? 0 : Math.PI * 1.5 - len, len: len >= TAU ? TAU : len - 0.008, seg: 180 }); w.position.y = -RA; w.rotation.z = -Math.PI / 2; parent.add(w); }
  }); return all;
}
/* Kopf der Kammer: Platte mit Öffnungen für die Drallbecher */
function domePlate(parent, rh, len) {
  const s = new T.Shape(), a = RA - 2.42, b = RA + 2.42, full = len >= TAU; if (full) { s.absarc(0, 0, b, 0, TAU, false); const h = new T.Path(); h.absarc(0, 0, a, 0, TAU, true); s.holes.push(h); for (let i = 0; i < R.NC; i++) { const q = new T.Path(); q.absarc(RA * Math.cos(i * PIT), RA * Math.sin(i * PIT), rh, 0, TAU, true); s.holes.push(q); } }
  else { s.moveTo(a, 0); s.lineTo(RA - rh, 0); s.absarc(RA, 0, rh, Math.PI, 0, true); s.lineTo(b, 0); s.absarc(0, 0, b, 0, len, false); s.absarc(0, 0, a, len, 0, true); const q = new T.Path(); q.absarc(RA * Math.cos(PIT), RA * Math.sin(PIT), rh, 0, TAU, true); s.holes.push(q); }
  const g = new T.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: false, curveSegments: full ? 120 : 40 }); g.applyMatrix4(new T.Matrix4().makeBasis(V(0, 1, 0), V(0, 0, -1), V(-1, 0, 0))); g.translate(-2.2, -RA, 0); const m = new T.Mesh(g, DOMEM); shadow(m); parent.add(m); return m;
}
/* Drallbecher und Düse, Achse x. half: vordere Hälfte weg. lean: Pilot in der Mitte, grosser Ring für das magere Gemisch */
const VANE = (function () { const g = new T.BoxGeometry(0.62, 1, 0.05, 6, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 0.62; p.setZ(i, p.getZ(i) + 0.55 * (u + 0.5) * (u + 0.5) * 0.62); } g.computeVertexNormals(); return g; })();
function swirl(g, x, r0, r1, n, dir, half, mat) { const im = new T.InstancedMesh(VANE, mat || VANEM, n), O = new T.Object3D(); let k = 0; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; if (half && Math.sin(a) < 0.02) continue; O.position.set(x, (r0 + r1) / 2 * Math.cos(a), -(r0 + r1) / 2 * Math.sin(a)); O.rotation.set(-a, 0, 0); O.scale.set(1, r1 - r0, dir); O.updateMatrix(); im.setMatrixAt(k++, O.matrix); } im.count = k; im.castShadow = im.receiveShadow = true; g.add(im); return im; }
function cup(parent, half, lean) {
  const g = group(parent), H = (p, m, o) => (half ? halfRev : fullRev)(g, p, m, [0, 0], 0, Object.assign({ crease: 28 }, o));
  if (!lean) { H([[1.32, -3.3], [1.14, -3.1], [1.05, -2.75], [1.02, -2.45], [1.12, -2.2], [1.36, -1.92], [1.44, -1.96], [1.22, -2.26], [1.14, -2.5], [1.18, -2.78], [1.3, -3.02], [1.42, -3.22]], CAST2); H([[0.74, -3.35], [0.7, -3.05], [0.6, -2.75], [0.66, -2.42], [0.72, -2.42], [0.68, -2.74], [0.78, -3.02], [0.8, -3.35]], CAST2); swirl(g, -3.02, 0.76, 1.12, 14, 1, half); swirl(g, -3.12, 0.42, 0.7, 11, -1, half); }
  else { H([[2.02, -3.35], [1.86, -3.05], [1.8, -2.5], [1.9, -2.12], [1.98, -2.12], [1.9, -2.5], [1.96, -3.0], [2.1, -3.25]], CAST2); H([[1.12, -3.3], [1.1, -2.5], [1.0, -2.0], [1.08, -1.98], [1.22, -2.5], [1.24, -3.3]], CAST2); H([[0.72, -3.35], [0.66, -2.9], [0.58, -2.6], [0.64, -2.35], [0.7, -2.35], [0.66, -2.6], [0.74, -2.9], [0.79, -3.35]], CAST2); swirl(g, -2.98, 1.24, 1.84, 20, 1, half); swirl(g, -3.05, 0.76, 1.08, 14, -1, half); swirl(g, -3.12, 0.42, 0.7, 11, 1, half); }
  /* Düse: Stiel vom äusseren Gehäuse, Körper auf der Achse */
  H([[0, -4.25], [0.36, -4.15], [0.42, -3.8], [0.42, -3.1], [0.3, -2.82], [0.12, -2.72], [0.09, -2.72], [0.09, -4.0], [0, -4.0]], NOZM); const st = [[-4.45, 5.2, -0.03], [-4.45, 0.55, -0.03], [-3.95, 0, -0.03]]; hose(g, st, 0.3, NOZM, 0.6); add(g, rev([[0, 4.3], [0.75, 4.3], [0.75, 4.55], [0.45, 4.65], [0.45, 5.2], [0.3, 5.3], [0, 5.3]], M.steel, { seg: 28 }), [-4.45, 0, -0.03]);
  if (half) { const f = hose(g, [[-4.45, 5.2, 0.27], [-4.45, 0.5, 0.27], [-3.98, 0.02, 0.14], [-2.76, 0, 0.06]], 0.05, MATS.fuel, 0.45); f.castShadow = false; }
  return g;
}
function igniter(parent, th) { const g = cupAt(parent, th); add(g, rev([[0, 2.52], [0.13, 2.52], [0.15, 3.0], [0.24, 3.05], [0.24, 4.2], [0.42, 4.25], [0.42, 4.7], [0.3, 4.8], [0.3, 5.5], [0, 5.5]], M.white, { seg: 24 }), [-0.35, 0, 0]); const s = mesh(new T.SphereGeometry(0.17, 16, 12), new T.MeshBasicMaterial({ color: lin('#cfe4ff'), toneMapped: false }), g, [-0.35, 2.3, 0]); s.visible = false; return s; }
/* Leitschaufeln der Turbine hinter der Kammer */
function ngvs(parent, n, len) { const s = new T.Shape(); s.moveTo(0, -0.12); s.quadraticCurveTo(0.1, -0.22, 0.4, -0.12); s.quadraticCurveTo(0.9, 0.1, 1.35, 0.95); s.quadraticCurveTo(0.75, 0.42, 0.3, 0.2); s.quadraticCurveTo(-0.02, 0.08, 0, -0.12); const ge = new T.ExtrudeGeometry(s, { depth: 2.7, bevelEnabled: false, curveSegments: 10 }); ge.rotateX(-Math.PI / 2); ge.translate(7.55, RA - 1.35, 0); const im = new T.InstancedMesh(ge, NGVM, n), O = new T.Object3D(); let k = 0; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; if (a > len - 0.04) break; O.position.set(0, -RA, 0); O.rotation.set(-a, 0, 0); O.updateMatrix(); im.setMatrixAt(k++, O.matrix); } im.count = k; im.castShadow = true; im.frustumCulled = false; parent.add(im); return im; }

/* ---------- Wege der Luft: [x, y, Tempo] ---------- */
const CH0 = [[-8.4, 0, 6], [-6.6, 0, 6], [-5.4, 0, 2.6]];
const WAYS = {
  sw: [[-8.4, 0.1, 6], [-6.5, 0.12, 6], [-5.2, 0.2, 2.4], [-4.2, 0.45, 2.2], [-3.5, 0.85, 2.6], [-2.9, 0.9, 3.6], [-2.3, 0.98, 3.4], [-1.5, 1.5, 2.4], [-0.6, 1.85, 1.8]],
  pr: [[-8.4, 0.3, 6], [-6.5, 0.36, 6], [-5.3, 0.95, 2.6], [-4.3, 2.4, 2.4], [-3.0, 3.1, 2.4], [-1.0, 3.2, 2.4], [0.1, 3.1, 2.4], [0.52, 2.55, 3.2], [0.62, 1.7, 3.4], [0.72, 0.95, 2.4]],
  di: [[-8.4, 0.35, 6], [-6.5, 0.42, 6], [-5.3, 1.05, 2.6], [-4.3, 2.6, 2.4], [-3.0, 3.35, 2.4], [0, 3.4, 2.4], [2.6, 3.3, 2.4], [3.15, 2.6, 3.4], [3.3, 1.8, 3.8], [3.7, 0.95, 3.4], [4.7, 0.5, 3.2], [7.0, 0.35, 4.6], [9.4, 0.32, 7]],
  co: [1, 2, 3].map(i => { const a = DSH[i][0], y = yL(a); return [[-8.4, 0.4, 6], [-6.5, 0.48, 6], [-5.3, 1.15, 2.6], [-4.3, 2.75, 2.4], [-3.0, 3.1, 2.4], ...(i > 1 ? [[a - 1.6, 3.3 - 0.4 * (i > 2), 2.4]] : []), [a - 0.35, y + 0.45, 2.2], [a + 0.08, y + 0.17, 2.8], [a + 0.7, y + 0.12, 2.6], ...(i < 3 ? [[a + 1.5, yL(a + 1.5) - 0.17, 2.4], [a + 3, yL(a + 3) - 0.22, 2.4]] : [[5.6, yL(5.6) - 0.16, 2.8]]), [7.3, 1.12, 4.4], [9.4, 1.1, 7]]; }),
  rin: [[-0.6, 1.85, 1.6], [0.2, 1.5, 1.2], [0.25, 0.6, 1.4], [-0.6, 0.18, 1.6], [-1.6, 0.25, 1.4], [-1.75, 0.9, 1.4], [-1.0, 1.5, 1.8], [0.4, 1.65, 2]],            // Wirbel: zurück zur Düse
  out: [[-0.6, 1.85, 2], [1.4, 1.75, 2.2], [3.4, 1.3, 2.4], [5.2, 1.0, 3], [7.2, 0.8, 4.8], [9.4, 0.78, 7]], back: [[0.72, 0.95, 1.8], [0.45, 0.4, 1.5], [-0.6, 0.2, 1.6], [-1.6, 0.35, 1.4], [-1.7, 0.95, 1.5], [-0.8, 1.6, 1.8], [0.6, 1.5, 2.2], [3.4, 1.0, 2.6], [5.2, 0.8, 3], [7.2, 0.6, 4.8], [9.4, 0.58, 7]], fwd: [[0.72, 0.95, 2], [1.4, 0.55, 2.2], [3.4, 0.35, 2.6], [5.4, 0.3, 3.2], [7.2, 0.25, 4.8], [9.4, 0.25, 7]],
};
const track = P => { const N = 80, c = new T.CatmullRomCurve3(P.map(p => V(p[0], p[1], 0)), false, 'centripetal'), t = c.getSpacedPoints(N), L = c.getLength(); let j = 0; const v = t.map(p => { let b = 1e9, q = 0; P.forEach((o, i) => { if (i < j - 1 || i > j + 1) return; const d = Math.hypot(o[0] - p.x, o[1] - p.y); if (d < b) { b = d; q = i; } }); j = q; return P[q][2]; }); return { t, v, L, N }; };
const TK = {}; for (const k in WAYS) TK[k] = Array.isArray(WAYS[k][0][0]) ? WAYS[k].map(track) : [track(WAYS[k])];
{ const s = v => v; TK.lsw = [track(WAYS.sw.map(([x, y, w]) => [x, x < -4 ? y : y + 0.55 * smooth(x, -4, -3) * (x > -1.4 ? 0.3 : 1), s(w)]))]; }

function makeCut(parent) {
  const g = group(parent), U = { g }, len = SEC, W = (p, m) => wallRev(g, p, m, len, { cut: CUT2 });
  /* Gehäuse, Diffusor, Haube */
  W([[0.62, -8.6], [0.62, -6.5], [1.15, -5.3], [1.5, -5.05], [3.0, -5.05], [3.75, -4.6], [3.95, -3.6], [3.95, 3.6], [3.0, 6.6], [2.35, 7.3], [2.35, 7.5], [2.6, 7.5], [2.6, 7.62], [2.75, 7.62], [3.3, 6.7], [4.2, 3.7], [4.2, -3.8], [3.95, -4.85], [3.2, -5.3], [1.6, -5.35], [1.4, -5.6], [0.9, -6.6], [0.9, -8.6]], CASE);
  W([[-0.62, -8.6], [-0.62, -6.5], [-1.15, -5.3], [-1.5, -5.05], [-3.0, -5.05], [-3.75, -4.6], [-3.95, -3.6], [-3.95, 3.6], [-3.0, 6.6], [-2.2, 7.3], [-2.2, 7.6], [-2.45, 7.6], [-3.3, 6.7], [-4.2, 3.7], [-4.2, -3.8], [-3.95, -4.85], [-3.2, -5.3], [-1.6, -5.35], [-1.4, -5.6], [-0.9, -6.6], [-0.9, -8.6]], CASE);
  for (const s of [1, -1]) { W([[2.42, -2.3], [2.5, -3.0], [2.2, -3.8], [1.55, -4.35], [1.15, -4.5], [1.1, -4.42], [1.5, -4.26], [2.1, -3.72], [2.4, -2.98], [2.33, -2.3]].map(([y, x]) => [s * y, x]), DOMEM); W([[1.35, 7.42], [1.36, 9.6], [1.56, 9.6], [1.55, 7.42]].map(([y, x]) => [s * y, x]), NGVM); }
  U.lin = [...liner(g, 1, len), ...liner(g, -1, len)];
  U.dR = domePlate(g, 1.2, len); U.dL = domePlate(g, 1.94, len); U.cR = [cup(cupAt(g, 0), true, false), cup(cupAt(g, PIT), false, false)]; U.cL = [cup(cupAt(g, 0), true, true), cup(cupAt(g, PIT), false, true)]; U.sp = igniter(g, PIT * 0.5); ngvs(g, 40, len);
  { // letzte Reihe des Verdichters: Leitschaufeln im Zulauf
    const s = new T.BoxGeometry(0.9, 1.24, 0.07), im = new T.InstancedMesh(s, VANEM, 9), O = new T.Object3D(); for (let i = 0; i < 9; i++) { const th = (i + 0.6) * 0.056; O.position.copy(pos3(-7.7, 0, th)); O.rotation.set(-th, 0.12, 0); O.updateMatrix(); im.setMatrixAt(i, O.matrix); } im.castShadow = true; g.add(im); }
  /* Rand der Löcher, damit das Blech Dicke zeigt */
  U.rim = group(g); for (const [x, r] of HOLES.rich) for (let i = 0; i < 4; i++) for (const s of [1, -1]) { const q = cupAt(U.rim, i * PIT / 2), t = mesh(new T.TorusGeometry(r, 0.045, 8, 36, i ? TAU : Math.PI), LINER2, q, [x, s * (yL(x) + 0.045), 0], [-Math.PI / 2, 0, 0]); if (!i) t.rotation.set(Math.PI / 2, 0, Math.PI); t.castShadow = true; }
  /* Flamme: Eintritt durch die Schnittfläche des Gasraums */
  { const s = new T.Shape(); s.moveTo(-2.18, -2.36); for (let i = 0; i <= 30; i++) { const x = lerp(-2.18, 7.5, i / 30); s.lineTo(x, -yL(x)); } for (let i = 30; i >= 0; i--) { const x = lerp(-2.18, 7.5, i / 30); s.lineTo(x, yL(x)); } U.fl = chamberFlame(g, new T.ShapeGeometry(s, 4), 34); U.fl.u.uTh.value = len; U.fl.b.position.z = 0.004; }
  U.li = new T.PointLight(0xff8a3a, 0, 14, 1.6); U.li.position.set(-0.4, 0, 1.2); g.add(U.li);
  /* Luft */
  const N = 2600, D = dots(g, N, 0.17), rr = rng(5), PT = [], cA = {}; for (const k of ['sw', 'pr', 'di', 'co']) cA[k] = lin(KC[k]); const tc = new T.Color(), GREY = lin('#9fb0c6');
  for (let i = 0; i < N; i++) PT.push({ c: i / N, q: rr(), a: rr(), b: rr(), e: rr(), sd: rr() < 0.5 ? 1 : -1, th: rr() * SEC, s: rr(), h: rr() - 0.5, k: null });
  const pick = (p, sh) => { let c = p.c, k = 'co'; for (const n of ['sw', 'pr', 'di', 'co']) { if (c < sh[n] || n === 'co') { k = n; break; } c -= sh[n]; } p.k = k; p.ph = 0; p.i = (p.q * 3) | 0; p.cup = p.b < 0.62 ? 0 : 1; p.psi = p.a * TAU; p.j = (p.e - 0.5); p.ho = Math.min(3, (p.b * 4) | 0); };
  const path = p => p.ph === 0 ? (p.k === 'co' ? TK.co[p.i] : p.k === 'sw' && S.dome === 'lean' ? TK.lsw[0] : TK[p.k][0]) : TK[p.ph === 1 ? 'rin' : p.ph === 2 ? 'out' : p.ph === 3 ? 'back' : 'fwd'][0];
  U.air = (dt, st) => {
    const sh = st.sh, w = 0.45 + 0.55 * Math.pow(st.W, 0.35), lit = U.lit, tk = S.col === 'temp';
    for (let i = 0; i < N; i++) { const p = PT[i]; if (!p.k || p.dm !== S.dome) { p.dm = S.dome; pick(p, sh); } let t = path(p), u = p.s * t.N, j = Math.min(t.N - 1, u | 0); p.s += dt * t.v[j] * w * (0.85 + 0.3 * p.q) / t.L;
      if (p.s >= 1) { if (p.k === 'sw' && p.ph === 0) { p.ph = S.dome === 'lean' ? (p.q < 0.25 ? 1 : 2) : p.q < 0.6 ? 1 : 2; } else if (p.ph === 1) p.ph = 2; else if (p.k === 'pr' && p.ph === 0) p.ph = p.q < 0.5 ? 3 : 4; else p.ph = 0; p.s = 0; t = path(p); if (p.ph === 0) { p.sd = (p.e * 977 % 1) < 0.5 ? 1 : -1; } }
      u = p.s * t.N; j = Math.min(t.N - 1, u | 0); const f = u - j, A = t.t[j], B = t.t[j + 1], x = lerp(A.x, B.x, f); let y = lerp(A.y, B.y, f), th, a = 1, X, Y, Z;
      const jt = p.j * (x < -5 ? 0.45 : p.k === 'co' ? 0.12 : 0.5);
      if (p.k === 'sw' && x > -4.2) { // um die Achse des Bechers kreisen
        const rh = Math.max(0.05, y + jt * 0.7), sq = Math.min(1, (yL(x) - 0.2) / Math.max(0.1, rh)), psi = p.psi + (x < -3.1 ? 0 : (p.ph === 0 ? 1.6 * (x + 3.1) : 3) + UT.value * 1.4), zz = rh * Math.sin(psi); y = rh * Math.cos(psi) * sq; if (p.cup === 0 && zz < -0.02) a = 0; th = p.cup * PIT + zz / RA; if (x > 3) { const k = smooth(x, 3, 7); y = clamp(y, -yL(x) + 0.15, yL(x) - 0.15); a *= 1; th = lerp(th, th, k); }
      } else { const s = p.sd; if (p.k === 'sw') y = y * s + jt; else y = s * (y + jt * (p.k === 'co' ? 1 : 0.35)); th = p.th; if ((p.k === 'pr' || p.k === 'di') && x > -2) { const h = p.ho * PIT / 2 + 0.0015, hx = HOLES.rich[p.k === 'pr' ? 0 : 1][0], r = 0.2 * (p.a - (p.ho ? 0.5 : 0)) / RA * (p.ho ? 2 : 1.4); const inh = smooth(x, hx - 2, hx - 0.1); th = lerp(p.th, h + r, inh); if (p.ph > 0 || x > hx + 0.4) th += (p.a - (p.ho ? 0.5 : 0)) * 0.12 * smooth(p.ph ? p.s : x - hx - 0.4, 0, p.ph ? 0.3 : 1.5); } }
      th = Math.abs(th); if (th > SEC - 0.005) a = 0; const r = RA + y; X = x + p.h * (p.k === 'sw' ? 1.5 * smooth(x, -2.2, -1) : p.k === 'pr' ? 0.26 * smooth(x, 0.3, 0.55) + (p.ph ? 1.1 * smooth(p.s, 0, 0.25) : 0) : p.k === 'di' ? 0.4 * smooth(x, 2.9, 3.2) : 0); Y = r * Math.cos(th) - RA; Z = -r * Math.sin(th) - 0.02;
      if (tk) { let tt = st.T3 - 273; if (lit > 0.05) { const G = R.along(st, x).T - 273; if (p.k === 'sw') tt = x > -2.3 ? lerp(tt, p.ph ? Math.max(G, x < 0.6 ? st.TS - 273 : 0) : lerp(tt, st.TS - 273, smooth(x, -2.2, -0.9)), lit) : tt; else if (p.k === 'pr') tt = p.ph ? lerp(tt, lerp(st.TP - 273, G, smooth(x, 2.5, 5)), lit * smooth(p.s, 0, 0.12)) : tt; else if (p.k === 'di') tt = lerp(tt, G, lit * smooth(x, 3.3, 5.5)); else tt = lerp(tt, 850, lit * 0.6 * smooth(x, DSH[p.i + 1][0], DSH[p.i + 1][0] + 3.5)); } tempCol(tt, tc); } else tc.copy(cA[p.k]).lerp(GREY, smooth(-x, 5.6, 7.4) * 0.35);
      a *= 0.95 * Math.min(1, (x + 8.4) * 2) * (1 - smooth(x, 8.6, 9.4)); D.put(i, X, Y, Z, tc, clamp(a, 0, 1), 1); } D.done();
  };
  /* Kerosin: Kegel aus Tropfen, die verdampfen */
  const NF = 420, F = dots(g, NF, 0.17), FP = [], cF = lin(KC.fuel); for (let i = 0; i < NF; i++) FP.push({ u: rr(), a: rr() * TAU, q: rr(), c: i % 5 < 3 ? 0 : 1, m: rr() });
  U.fuel = (dt, st) => { const lv = clamp(st.far / 0.0265, 0, 3), n = NF * clamp(0.25 + 0.75 * lv, 0, 1) * (S.spl ? 1 : 0) * (st.far > 0.0005 ? 1 : 0), lean = S.dome === 'lean', reach = U.lit > 0.5 ? 1.5 + 0.5 * (1 - st.p) : 6; for (let i = 0; i < NF; i++) { const p = FP[i]; p.u += dt * (0.9 + 0.5 * p.q) * (U.lit > 0.5 ? 1 : 0.5); if (p.u > 1) { p.u -= 1; p.a = rr() * TAU; } const mn = lean && p.m > st.pil, d = p.u * reach, x = (mn ? -2.95 : -2.72) + d * (mn ? 0.8 : 0.78), rh = mn ? 1.28 + 0.55 * smooth(d, 0, 0.5) * p.q + d * 0.12 : 0.08 + d * 0.62 * (0.55 + 0.45 * p.q), an = p.a + d * 1.1, z = rh * Math.sin(an), y = clamp(rh * Math.cos(an), -2.1, 2.1); let a = i < n ? 1 : 0; if (p.c === 0 && z < 0) a = 0; const th = p.c * PIT + z / RA, r = RA + y; F.put(i, x, r * Math.cos(th) - RA, -r * Math.sin(th) - 0.01, cF, a * (1 - smooth(p.u, 0.55, 1) * (U.lit > 0.5 ? 1 : 0.6)), lerp(1.0, 0.5, p.u)); } F.done(); };
  U.lit = 1; U.heat = 1; U.spk = 0;
  U.upd = (st, dt) => {
    const want = st.out ? 0 : U.dead ? 0 : 1; U.lit += (want - U.lit) * (1 - Math.exp(-dt / (want ? 0.25 : 0.12))); if (dt < 0.001) U.lit = want; const lean = S.dome === 'lean', H0 = lean ? HOLES.lean : HOLES.rich; for (let i = 0; i < 2; i++) HOLEU.value[i].set(...(H0[i] || [0, 0]));
    U.dR.visible = !lean; U.dL.visible = lean; U.cR.forEach(c => { c.visible = !lean; }); U.cL.forEach(c => { c.visible = lean; }); U.rim.visible = !lean;
    const f = clamp(st.far / 0.0265, 0, 1.5), near = 1 - smooth(st.ph - st.lim.lo, 0, 0.09), fk = 1 - near * (0.35 + 0.35 * Math.sin(UT.value * 17) * Math.sin(UT.value * 7.3)); U.fl.u.uL.value.fill(U.lit * fk); U.fl.u.uF.value = 0.25 + 0.75 * f; U.fl.u.uN.value = lean ? 1 : 0; U.fl.u.uP.value = lean ? st.pil : 0; U.fl.b.visible = U.lit > 0.02; U.fl.upd(UT.value);
    const tw = st.out || U.dead ? st.T3 - 273 : lerp(st.T3 - 273, 960, 0.35 + 0.65 * smooth(st.TP - 273, 1000, 2000)); U.heat += (tw - U.heat) * (dt < 0.001 ? 1 : 1 - Math.exp(-dt / 0.9)); WALLT.value = U.heat; FLICK.value = 0.92 + 0.08 * vnoise(UT.value * 9); U.li.intensity = (lean ? 0.7 : 1.7) * U.lit * fk * FLICK.value; U.li.color.set(lean ? 0x7f9fff : 0xff8a3a);
    U.spk = Math.max(0, U.spk - dt); U.sp.visible = U.spk > 0 && Math.sin(UT.value * 40) > -0.2; U.air(dt, st); U.fuel(dt, st);
  }; return U;
}
const vnoise = t => { const i = Math.floor(t), f = t - i, h = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }; return lerp(h(i), h(i + 1), f * f * (3 - 2 * f)) * 2 - 1; };
const LINER2 = mStd('#c9ae92', { metalness: 0.8, roughness: 0.35 });
