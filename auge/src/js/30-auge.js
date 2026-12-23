// Das rechte Auge, waagrecht aufgeschnitten: die untere Hälfte mit gefüllten Schnittflächen. Masse in 10 mm nach dem Rechenkern:
// Hornhautscheitel bei x = 1,2, Netzhaut bei x = 1,2 − L0/10. Die Nase liegt links (−z), dort tritt der Sehnerv aus.
const EYEG = group(scene), EYE = group(EYEG);
const XV = 1.2, SC = -0.08, RR = SC - (XV - R.L0 / 10), RCH = RR + 0.017, RSI = RCH + 0.017, RSO = 1.2, XE = [];   // Radien: Netzhaut, Aderhaut, Lederhaut
const cutMat = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: lin(c), roughness: 0.62, side: T.DoubleSide }, o));
const _MX = new T.Matrix4().set(0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
const latheX = (P, n) => new T.LatheGeometry(P.map(p => new T.Vector2(Math.max(0, p[1]), p[0])), n || 96, 0, Math.PI).applyMatrix4(_MX);   // um die x-Achse, nur unten
function cutGeo(P) {                                                                  // Schnittfläche auf beiden Seiten der Achse, bei y = 0
  const G = [1, -1].map(s => { const sh = new T.Shape(P.map(p => new T.Vector2(p[0], -s * p[1]))); const g = new T.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); return g; });
  const a = G[0].attributes.position.array, b = G[1].attributes.position.array, pos = new Float32Array(a.length + b.length); pos.set(a); pos.set(b, a.length); const nor = new Float32Array(pos.length); for (let i = 1; i < nor.length; i += 3) nor[i] = 1;
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setIndex([...G[0].index.array, ...[...G[1].index.array].map(i => i + a.length / 3)]); return g;
}
// Körper aus einem geschlossenen Profil [[x, r] …]
function body(P, mat, cut, parent, n) { const g = group(parent), m = mesh(latheX(P.concat([P[0]]), n), mat, g), c = cut ? mesh(cutGeo(P), cut, g) : null; return { g, m, c }; }
const arc = (c, r, a0, a1, n) => [...Array(n + 1)].map((_, i) => { const a = lerp(a0, a1, i / n); return [c + Math.cos(a) * r, Math.abs(Math.sin(a) * r)]; });
const band = (c, r0, r1, a0, a1, n) => arc(c, r1, a0, a1, n).concat(arc(c, r0, a1, a0, n));   // Schale zwischen zwei Radien
// Der hintere Teil (x < 0) lässt sich strecken: kurzsichtige Augen sind zu lang, weitsichtige zu kurz
const BACK = group(EYE), FRONT = group(EYE);
const LIMB = Math.acos((1.0016 - SC) / RSO), mid = r => Math.acos(-SC / r);
const white = mStd('#f3efe9', { roughness: 0.32, metalness: 0, side: T.DoubleSide }), wCut = cutMat('#e9dfd3');
for (const [r0, r1, m, c] of [[RSI, RSO, white, wCut], [RCH, RSI, mStd('#5c1f1d', { side: T.DoubleSide }), cutMat('#7a2320')]]) { body(band(SC, r0, r1, mid(r1), Math.PI, 60), m, c, BACK); body(band(SC, r0, r1, r1 === RSO ? LIMB : 0.72, mid(r1), 40), m, c, FRONT); }
/* ---------- Netzhaut mit Gelbem Fleck, Sehnervenkopf und Gefässen; auf Wunsch die Dichte von Zapfen und Stäbchen in Farbe ---------- */
const VIS = 1.45, NAS = -15.5 * VIS * DEG, DISC = V(-Math.cos(NAS), 0, Math.sin(NAS));
const RETC = {};
const RET = [[mid(RR), Math.PI, 150, BACK], [0.95, mid(RR), 40, FRONT]].map(([a0, a1, n, par]) => {
  const g = latheX(arc(SC, RR, a0, a1, n), 220), p = g.attributes.position, A = new Float32Array(p.count * 3), B = new Float32Array(p.count * 3), v = V(), c = new T.Color(), r = rng(5);
  for (let i = 0; i < p.count; i++) {
    v.set(p.getX(i) - SC, p.getY(i), p.getZ(i)).normalize(); const e = Math.acos(clamp(-v.x, -1, 1)) / DEG, d = Math.acos(clamp(v.dot(DISC), -1, 1)) / DEG, k = r();
    c.set('#d9683a').lerp(new T.Color('#b8452a'), smooth(e, 20, 95)).lerp(new T.Color('#9c3a1f'), 0.75 * (1 - smooth(e, 1, 9))).lerp(new T.Color('#5e2413'), 0.8 * (1 - smooth(e, 0.4, 2.2))).multiplyScalar(0.94 + 0.12 * k); if (d < 4.2) c.lerp(new T.Color('#ffe2a6'), 1 - smooth(d, 3, 4.2)); c.convertSRGBToLinear(); A.set([c.r, c.g, c.b], i * 3);
    const cn = d < 3.4 ? 0 : R.cones(-Math.abs(e) / VIS), rd = d < 3.4 ? 0 : R.rods(-Math.abs(e) / VIS); c.set('#1a1430').lerp(new T.Color('#9a5cff'), rd / 150); c.lerp(new T.Color('#ffd21a'), clamp(Math.pow(cn / 120, 0.6), 0, 1) * (cn > 11 ? 1 : 0.0)); if (d < 3.4) c.set('#ffffff'); c.convertSRGBToLinear(); B.set([c.r, c.g, c.b], i * 3);
  }
  RETC[n] = { A: new T.BufferAttribute(A, 3), B: new T.BufferAttribute(B, 3) }; g.setAttribute('color', RETC[n].A);
  const m = mesh(g, new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.3, side: T.DoubleSide, envMapIntensity: 0.6 }), par); m.userData.n = n; return m;
});
body(band(SC, RR, RCH, mid(RR), Math.PI, 60), cutMat('#e08a52'), cutMat('#f0a064'), BACK).m.visible = false;
const VESS = (function () {                                                            // Gefässe aus dem Sehnervenkopf, um den Gelben Fleck herum
  const g = group(BACK), r = rng(19), Mv = ['#d2231f', '#7d1622'].map(c => mStd(c, { roughness: 0.3, metalness: 0 }));
  // Lage auf der Netzhaut: u nach oben, w zur Schläfe (+z), beides in Grad vom hinteren Pol
  const at = (u, w, h) => { const a = Math.hypot(u, w) * DEG, k = a ? Math.sin(a) / Math.hypot(u, w) : 0; return V(SC - Math.cos(a) * (RR - (h || 0)), u * k * (RR - (h || 0)), w * k * (RR - (h || 0))); };
  const run = (u, w, dir, len, rad, col, bend, dep) => {
    const P = []; let L = 0; const seg = 2.5; while (L < len) { if (u > -0.6) u = -0.6; P.push(at(u, w, 0.008)); u += Math.sin(dir) * seg; w += Math.cos(dir) * seg; dir += bend * seg + (r() - 0.5) * 0.16; L += seg; if (dep && r() < 0.17 && L > 6) run(u, w, dir + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.4), (len - L) * (0.4 + r() * 0.4), rad * 0.62, col, (r() - 0.5) * 0.02, dep - 1); }
    if (P.length > 2) mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P), P.length * 3, rad, 7, false), Mv[col], g);
  };
  for (const [d, b, l, c, q] of [[-1.35, 0.028, 78, 0, 0.0095], [-1.5, 0.026, 82, 1, 0.012], [-2.3, -0.012, 60, 0, 0.0085], [-2.05, -0.01, 64, 1, 0.011], [-0.25, 0.012, 9, 0, 0.004]]) run(-1.6, -15.5 * VIS + (c ? 0.7 : -0.5), d, l, q, c, b, 2);
  return g;
})();
const FOV = mesh(new T.TorusGeometry(0.062, 0.006, 10, 40), new T.MeshBasicMaterial({ color: lin('#fff04a'), toneMapped: false }), BACK, [SC - RR + 0.012, 0.004, 0], [0, Math.PI / 2, 0]);
/* ---------- Sehnerv ---------- */
(function () {
  const g = group(BACK), L = 1.25, half = (r, m) => { const q = new T.CylinderGeometry(r * 1.0, r, L, 40, 1, true, Math.PI / 2, Math.PI); q.rotateZ(Math.PI / 2); return mesh(q, m, g); };
  const nerve = mStd('#f1d27f', { roughness: 0.6, side: T.DoubleSide }), sh = mStd('#e7dfd3', { side: T.DoubleSide });
  half(0.19, sh); half(0.15, nerve);
  const flat = (r0, r1, m, y) => { for (const s of [1, -1]) { const q = new T.PlaneGeometry(L, r1 - r0); q.rotateX(-Math.PI / 2); mesh(q, m, g, [0, y || 0.0005, s * (r0 + r1) / 2]); } };
  const K = canvasTex(256, 64), q = K.g, rr = rng(3); q.fillStyle = '#f3d88f'; q.fillRect(0, 0, 256, 64); for (let i = 0; i < 90; i++) { q.strokeStyle = rr() < 0.5 ? 'rgba(170,110,30,.35)' : 'rgba(255,245,205,.5)'; q.lineWidth = 0.6 + rr(); const y = rr() * 64; q.beginPath(); q.moveTo(0, y); q.lineTo(256, y + (rr() - 0.5) * 4); q.stroke(); }
  flat(0, 0.15, new T.MeshStandardMaterial({ map: K.t, roughness: 0.7, side: T.DoubleSide })); flat(0.15, 0.19, wCut); flat(0.004, 0.014, mStd('#c8231f', { side: T.DoubleSide }), 0.002); flat(0.016, 0.03, mStd('#5d2038', { side: T.DoubleSide }), 0.002);
  const d = V(-Math.cos(NAS), 0, Math.sin(NAS) * 1.25).normalize(); g.position.set(SC, 0, 0).addScaledVector(DISC, RR + 0.01).addScaledVector(d, L / 2 - 0.01); g.rotation.y = Math.atan2(-d.z, d.x);
})();
/* ---------- Augenmuskeln ---------- */
(function () {
  const mt = new T.MeshPhysicalMaterial({ color: lin('#c4504a'), roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.4 }), td = mStd('#efd9cf', { roughness: 0.4 });
  for (const [ax, dn] of [[1, -0.05], [-1, -0.05], [0, -1]]) {
    const P = []; for (let i = 0; i <= 26; i++) { const a = lerp(0.95, 2.05, Math.min(1, i / 16)), r = RSO + 0.045, x = i <= 16 ? SC + Math.cos(a) * r : P[16].x - (i - 16) * 0.075, q = i <= 16 ? Math.sin(a) * r : P[16].q - (i - 16) * 0.032; P.push({ x, q }); }
    const pts = P.map(p => V(p.x, ax ? -0.17 : -p.q, ax * p.q)), c = new T.CatmullRomCurve3(pts), sh = new T.Shape(); sh.absellipse(0, 0, ax ? 0.15 : 0.19, 0.05, 0, TAU);
    const g = new T.ExtrudeGeometry(sh, { extrudePath: c, steps: 60, bevelEnabled: false, curveSegments: 14 }), col = new Float32Array(g.attributes.position.count * 3), A = lin('#f2dcd2'), B = lin('#c4504a'), q = new T.Color(); for (let i = 0; i < col.length / 3; i++) { q.copy(A).lerp(B, smooth(-g.attributes.position.getX(i), -0.5, -0.12)); col.set([q.r, q.g, q.b], i * 3); } g.setAttribute('color', new T.BufferAttribute(col, 3)); const m = mt.clone(); m.color.set(0xffffff); m.vertexColors = true; mesh(g, m, FRONT);
  }
})();
/* ---------- Hornhaut, Kammerwasser, Glaskörper ---------- */
const CORM = new T.MeshPhysicalMaterial({ color: lin('#dff0ff'), roughness: 0.02, transparent: true, opacity: 0.2, clearcoat: 1, envMapIntensity: 2.2, side: T.DoubleSide, depthWrite: false });
const cR = 0.78, cC = XV - cR, cA = Math.asin(0.54 / cR), iR = 0.7, iC = XV - 0.052 - iR, iA = Math.asin(0.535 / iR);
{ const c = body(arc(cC, cR, 0, cA, 30).concat(arc(iC, iR, iA, 0, 30)), CORM, new T.MeshPhysicalMaterial({ color: lin('#8fc4ee'), transparent: true, opacity: 0.85, roughness: 0.2, side: T.DoubleSide }), FRONT); c.m.renderOrder = 6; }
const VITM = new T.MeshPhysicalMaterial({ color: lin('#cfe6f7'), transparent: true, opacity: 0.1, roughness: 0.1, depthWrite: false, side: T.DoubleSide });
{ const v = mesh(cutGeo([[0.42, 0], [0.45, 0.5], [0.6, 0.72]].concat(arc(SC, RR - 0.002, 0.95, Math.PI, 60))), VITM, EYE, [0, -0.004, 0]); v.renderOrder = 3; }
/* ---------- Regenbogenhaut, Ziliarkörper, Linse mit Aufhängefasern ---------- */
const IRT = (function () {
  const K = canvasTex(1024, 256), g = K.g, r = rng(8); g.fillStyle = '#2c5f8e'; g.fillRect(0, 0, 1024, 256); for (let i = 0; i < 1500; i++) { const x = r() * 1024, a = r() * 0.6, b = a + 0.2 + r() * 0.4; g.strokeStyle = ['#5fa8dc', '#3b7fb8', '#8fc8ea', '#1c4467', '#c79a55'][r() < 0.12 ? 4 : (r() * 4) | 0]; g.globalAlpha = 0.45; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(x, a * 256); g.bezierCurveTo(x + (r() - 0.5) * 16, (a * 2 + b) / 3 * 256, x + (r() - 0.5) * 16, (a + b * 2) / 3 * 256, x + (r() - 0.5) * 10, b * 256); g.stroke(); }
  g.globalAlpha = 1; let q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, 'rgba(8,10,14,.95)'); q.addColorStop(0.07, 'rgba(90,60,30,.35)'); q.addColorStop(0.35, 'rgba(0,0,0,0)'); q.addColorStop(0.85, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(6,16,30,.85)'); g.fillStyle = q; g.fillRect(0, 0, 1024, 256); K.t.wrapS = T.RepeatWrapping; return K.t;
})();
const IRIS = group(FRONT), IRM = new T.MeshPhysicalMaterial({ map: IRT, roughness: 0.45, clearcoat: 0.6, side: T.DoubleSide }), IRB = mStd('#22120c', { side: T.DoubleSide, roughness: 0.9 }), irF = mesh(new T.BufferGeometry(), IRM, IRIS), irB = mesh(new T.BufferGeometry(), IRB, IRIS), irC = mesh(new T.BufferGeometry(), cutMat('#5b3a2a'), IRIS);
let irK = ''; function setIris(p) {                                                    // p: Durchmesser der Pupille in mm
  const k = p.toFixed(1); if (k === irK) return; irK = k; const r0 = p / 20, r1 = 0.575, x = r => 0.875 - 0.07 * (r - r0) / (r1 - r0);
  const F = [...Array(13)].map((_, i) => { const r = lerp(r0, r1, i / 12); return [x(r) + 0.006 * Math.sin(i * 1.7), r]; }), B = [[x(r1) - 0.035, r1], [x(r0) - 0.03, r0 + 0.004]];
  for (const [m, P] of [[irF, F], [irB, B]]) { m.geometry.dispose(); m.geometry = latheX(P, 120); } irC.geometry.dispose(); irC.geometry = cutGeo(F.concat(B)); irC.position.y = 0.001;
}
const CIL = (function () {                                                             // Ziliarmuskel mit Fortsätzen
  const P = [[0.93, 0.63], [0.98, 0.56], [0.86, 0.57], [0.74, 0.6], [0.62, 0.74], [0.42, 0.95], [0.5, 0.965], [0.7, 0.86]], g = group(FRONT), b = body(P, mStd('#a8483d', { roughness: 0.5, side: T.DoubleSide }), cutMat('#c9574b'), g);
  const n = 34, im = new T.InstancedMesh(new T.CapsuleGeometry(0.014, 0.13, 4, 8), mStd('#8a352d', { roughness: 0.5 }), n), D = new T.Object3D(); for (let i = 0; i < n; i++) { const a = -Math.PI * (i + 0.5) / n; D.position.set(0.7, Math.sin(a) * 0.585, Math.cos(a) * 0.585); D.rotation.set(0, 0, Math.PI / 2 - 0.1); D.updateMatrix(); im.setMatrixAt(i, D.matrix); } g.add(im); return { g, b };
})();
const LENM = new T.MeshPhysicalMaterial({ color: lin('#eef3dc'), roughness: 0.05, transparent: true, opacity: 0.38, clearcoat: 1, envMapIntensity: 1.8, side: T.DoubleSide, depthWrite: false }), LENC = new T.MeshPhysicalMaterial({ color: lin('#e6eecb'), transparent: true, opacity: 0.62, roughness: 0.25, side: T.DoubleSide, depthWrite: false });
const LENG = group(FRONT), lnM = mesh(new T.BufferGeometry(), LENM, LENG), lnC = mesh(new T.BufferGeometry(), LENC, LENG), ZON = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: lin('#f4ead6'), transparent: true, opacity: 0.8 })); LENG.add(ZON); lnM.renderOrder = 4; lnC.renderOrder = 5;
let lnK = ''; function setLens(acc) {
  const k = acc.toFixed(1); if (k === lnK) return; lnK = k; const q = R.lensR(acc), u = clamp(acc / 12, 0, 1), E = 4.55 - 0.45 * u, sag = (r, h) => r - Math.sqrt(r * r - h * h), rim = 0.45, s1 = sag(q.r1, E), s2 = sag(q.r2, E), th = Math.max(R.TL, s1 + s2 + rim), xf = XV * 10 - R.DL + (th - R.TL) * 0.8, P = [];
  const f = h => { const w = Math.sqrt(1 - Math.pow(h / E, 8)); return w; };
  const xm = xf - s1 - (th - s1 - s2) / 2; for (let i = 0; i <= 30; i++) { const h = E * Math.sin(i / 30 * Math.PI / 2); P.push([(xm + (xf - sag(q.r1, h) - xm) * f(h)) / 10, h / 10]); } for (let i = 29; i >= 0; i--) { const h = E * Math.sin(i / 30 * Math.PI / 2); P.push([(xm + (xf - th + sag(q.r2, h) - xm) * f(h)) / 10, h / 10]); }
  lnM.geometry.dispose(); lnM.geometry = latheX(P, 96); lnC.geometry.dispose(); lnC.geometry = cutGeo(P); lnC.position.y = 0.001;
  const Z = [], xe = xm / 10, re = E / 10, ro = 0.585 - 0.05 * u; for (let i = 0; i <= 60; i++) { const a = -Math.PI * i / 60, c = Math.cos(a), s = Math.sin(a), pt = (x, r) => V(x, s * r, c * r); for (const e of [-1, 1]) { const A = pt(0.72 + e * 0.05, ro), B = pt(xe + e * 0.07, re - 0.02), M = A.clone().lerp(B, 0.5).add(V(0, 0, 0)); M.x -= 0.035 * u; M.y -= 0.02 * u; Z.push(A, M, M, B); } } ZON.geometry.dispose(); ZON.geometry = new T.BufferGeometry().setFromPoints(Z); CIL.g.scale.set(1, 1 - 0.035 * u, 1 - 0.035 * u);
}
// Grauer Star: trübe Linse
function setCloudy(on) { LENM.color.copy(lin(on ? '#d8c69a' : '#eef3dc')); LENM.opacity = on ? 0.85 : 0.38; LENC.color.copy(lin(on ? '#cdb583' : '#e6eecb')); LENC.opacity = on ? 0.95 : 0.62; }
/* ---------- Brille ---------- */
const GLS = group(EYEG), glsM = mesh(new T.BufferGeometry(), new T.MeshPhysicalMaterial({ color: lin('#d8ecff'), transparent: true, opacity: 0.35, roughness: 0.02, clearcoat: 1, envMapIntensity: 2, side: T.DoubleSide, depthWrite: false }), GLS), glsC = mesh(new T.BufferGeometry(), new T.MeshPhysicalMaterial({ color: lin('#79b7ee'), transparent: true, opacity: 0.8, side: T.DoubleSide }), GLS);
const XG = 2.35; { const t = new T.TorusGeometry(1.06, 0.045, 12, 60, Math.PI); t.rotateX(Math.PI); t.rotateY(Math.PI / 2); mesh(t, M.dark, GLS, [XG, 0, 0]); }
let glK = ''; function setGlasses(D) {
  const k = D.toFixed(2); if (k === glK) return; glK = k; const n = 24, r1 = 1.04, b = 0.035 * D, P = []; const c = Math.max(0.05, 0.05 + b), e = Math.max(0.05, 0.05 - b); for (let i = 0; i <= n; i++) { const r = r1 * i / n; P.push([XG + lerp(c, e, (r / r1) ** 2) / 1, r]); } for (let i = n; i >= 0; i--) { const r = r1 * i / n; P.push([XG - lerp(c, e, (r / r1) ** 2), r]); }
  glsM.geometry.dispose(); glsM.geometry = latheX(P, 80); glsC.geometry.dispose(); glsC.geometry = cutGeo(P);
}
/* ---------- Gegenstände: Flugzeug in der Ferne, Instrument, Karte (Abstände nicht massstäblich) ---------- */
const XO = { far: 6.2, panel: 4.7, chart: 3.7 }, DO = { far: 1000, panel: 0.8, chart: 0.35 };
const OBJ = group(EYEG), ACO = group(OBJ, [XO.far, 0, 0]); let C2 = null;
try { C2 = makeC172(T); C2.root.rotation.z = 0; C2.root.traverse(o => { if (o.userData && o.userData.part) o.userData = {}; }); C2.root.updateMatrixWorld(true); const c = C2.root.clone(true), b = new T.Box3().setFromObject(c), m = b.getCenter(V()); c.position.sub(m); const g = group(ACO); g.add(c); g.scale.setScalar(0.19); g.rotation.y = Math.PI; }
catch (e) { console.error('C172', e); }
const cardAt = (x, w, h, tex, s) => { const g = group(OBJ, [x, 0, 0]); mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex, roughness: 0.7, side: T.DoubleSide }), g, null, [0, -Math.PI / 2, 0]); mesh(new T.BoxGeometry(0.04, h + 0.06, w + 0.06), M.dark, g, [0.025, 0, 0]); return g; };
const PIC = {};
function drawDial(g, w) { const c = w / 2; g.fillStyle = '#10141a'; g.fillRect(0, 0, w, w); g.strokeStyle = g.fillStyle = '#f3f6fa'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i < 50; i++) { const a = i / 50 * TAU, q = i % 5 ? 0.86 : 0.78; g.lineWidth = i % 5 ? w * 0.007 : w * 0.016; g.beginPath(); g.moveTo(c + Math.sin(a) * c * q, c - Math.cos(a) * c * q); g.lineTo(c + Math.sin(a) * c * 0.95, c - Math.cos(a) * c * 0.95); g.stroke(); } g.font = `700 ${w * 0.1}px ${FONT}`; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; g.fillText(i, c + Math.sin(a) * c * 0.64, c - Math.cos(a) * c * 0.64); } g.font = `600 ${w * 0.055}px ${FONT}`; g.fillText('ALT', c, c * 0.72); const nd = (a, l, q) => { g.lineWidth = w * q; g.lineCap = 'round'; g.beginPath(); g.moveTo(c - Math.sin(a) * c * 0.1, c + Math.cos(a) * c * 0.1); g.lineTo(c + Math.sin(a) * c * l, c - Math.cos(a) * c * l); g.stroke(); }; nd(0.45 * TAU, 0.42, 0.035); nd(0.5 * TAU, 0.78, 0.018); }
function drawChart(g, w) { g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, w, w); g.fillStyle = '#123'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = `700 ${w * 0.085}px ${FONT}`; g.fillText('ILS RWY 14', w * 0.06, w * 0.13); g.font = `600 ${w * 0.052}px ${FONT}`; ['LOC 111.10   CRS 137°', 'DA 1,590 ft   RVR 550 m'].forEach((s, i) => g.fillText(s, w * 0.06, w * (0.23 + i * 0.075))); g.strokeStyle = '#123'; g.lineWidth = w * 0.006; g.strokeRect(w * 0.05, w * 0.36, w * 0.9, w * 0.38); g.beginPath(); g.moveTo(w * 0.12, w * 0.45); g.lineTo(w * 0.78, w * 0.67); g.stroke(); g.fillStyle = '#d6246e'; g.beginPath(); g.moveTo(w * 0.8, w * 0.68); g.lineTo(w * 0.25, w * 0.44); g.lineTo(w * 0.23, w * 0.52); g.closePath(); g.globalAlpha = 0.35; g.fill(); g.globalAlpha = 1; g.fillStyle = '#123'; g.font = `600 ${w * 0.045}px ${FONT}`; g.fillText('4,000', w * 0.14, w * 0.42); g.fillText('D6.2', w * 0.42, w * 0.7); g.font = `500 ${w * 0.04}px ${FONT}`; ['Missed approach: climb straight', 'ahead to 4,000 ft, then as cleared.', 'Invented chart, not for navigation.'].forEach((s, i) => g.fillText(s, w * 0.06, w * (0.81 + i * 0.06))); }
{ const a = canvasTex(512, 512); drawDial(a.g, 512); PIC.panel = a.c; const b = canvasTex(512, 512); drawChart(b.g, 512); PIC.chart = b.c; a.t.needsUpdate = b.t.needsUpdate = true; OBJ.userData.panel = cardAt(XO.panel, 1.5, 1.5, a.t); OBJ.userData.chart = cardAt(XO.chart, 1.5, 1.5, b.t); }
/* ---------- Lichtstrahlen: aus der Rechnung, waagrecht (gelb) und senkrecht (blau) ---------- */
const RAY = [...Array(8)].map((_, i) => { const m = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: lin(i < 5 ? '#ffc21a' : '#36c8ff'), toneMapped: false, transparent: true, opacity: 0.95 })); m.renderOrder = 8; m.frustumCulled = false; EYEG.add(m); return m; });
const SPOT = mesh(new T.CircleGeometry(1, 40), new T.MeshBasicMaterial({ color: lin('#fff2a8'), toneMapped: false, transparent: true, opacity: 0.85, side: T.DoubleSide, depthTest: false }), EYEG); SPOT.renderOrder = 9;
function polyTube(P, r) {                                                              // gerade Stücke mit rundem Querschnitt
  const pos = [], nor = [], ix = [], n = 7; for (let i = 0; i < P.length - 1; i++) { const d = P[i + 1].clone().sub(P[i]).normalize(), a = V(0, 1, 0).cross(d); if (a.lengthSq() < 1e-6) a.set(1, 0, 0); a.normalize(); const b = d.clone().cross(a), o = pos.length / 3; for (const p of [P[i], P[i + 1]]) for (let k = 0; k < n; k++) { const q = k / n * TAU, v = a.clone().multiplyScalar(Math.cos(q)).addScaledVector(b, Math.sin(q)); pos.push(p.x + v.x * r, p.y + v.y * r, p.z + v.z * r); nor.push(v.x, v.y, v.z); } for (let k = 0; k < n; k++) { const l = (k + 1) % n; ix.push(o + k, o + n + k, o + l, o + l, o + n + k, o + n + l); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(ix); return g;
}
let eyS = null, eyK = '';
const eyeState = () => R.see({ fault: S.fault, age: S.age, d: S.mode === 'two' ? S.d2 : DO[S.obj], glasses: S.glasses });
function placeEye() {
  const two = S.mode === 'two', k = [S.mode, S.obj, S.fault, S.glasses, S.age, S.logL, S.dens, S.gz, S.d2].join(); if (k === eyK) return; eyK = k;
  const s = eyS = eyeState(), pu = R.pupil(S.logL), len = R.lengthFor(s.e), bk = (len / 10 - XV) / (R.L0 / 10 - XV); BACK.scale.x = 1 + (bk - 1) * 1; setIris(pu); setLens(s.acc); setCloudy(S.fault === 'cat');
  for (const m of RET) { const a = RETC[m.userData.n][S.dens ? 'B' : 'A']; if (m.geometry.attributes.color !== a) m.geometry.setAttribute('color', a); } VESS.visible = !S.dens;
  EYE.rotation.y = two ? 0 : -S.gz * DEG; GLS.visible = S.glasses && !two && ['myopia', 'hyper', 'presb', 'astig'].includes(S.fault); if (GLS.visible) setGlasses(S.fault === 'astig' ? 0.6 : s.corr || 0.5);
  OBJ.visible = !two; if (!two) { ACO.visible = S.obj === 'far'; OBJ.userData.panel.visible = S.obj === 'panel'; OBJ.userData.chart.visible = S.obj === 'chart'; }
  RAY.forEach(m => m.visible = !two); SPOT.visible = !two; if (two) { placeTwo(); return; } EYEG.position.set(0, 0, 0); LEFT.visible = TWO.visible = false; EYEG.rotation.y = 0;
  // Strahlen im Auge (Rahmen des Auges, danach mit gedreht)
  const rel = -S.gz * DEG * -1, xo = XO[S.obj], D = 1 / DO[S.obj], ch = GLS.visible ? s.corr : 0, toW = v => v.applyAxisAngle(V(0, 1, 0), -S.gz * DEG), ends = [];
  const one = (h, cyl, vert) => {
    const a = vert ? 0 : -S.gz, tn = Math.tan(a * DEG), u = h * D / 1000 - (vert ? 0 : tn) - 0, t = R.trace(h, u - h * ch / 1000 * (GLS.visible ? 1 : 0), s.acc, cyl);
    const P = [], pt = (mm, y) => vert ? V(XV - mm / 10, y / 10, 0) : V(XV - mm / 10, 0.006, y / 10);
    P.push(pt(0, h), pt(R.DL, t.h1), pt(R.DL + R.TL, t.h2)); let q = 0; const c = (x, y) => { const xx = x < 0 ? x / bk : x; return Math.hypot(xx - SC, y) < RR - 0.004; }; const x2 = XV * 10 - t.z2; while (q < 40) { const x = (x2 - q) / 10, y = (t.h2 + t.u3 * q) / 10; if (q > 8 && !c(x, y)) break; q += 0.05; } P.push(pt(t.z2 + q, t.h2 + t.u3 * q));
    const W = P.map(toW), st = W[0].clone(); let o; if (S.obj === 'far') { o = V(xo - 0.75, st.y, st.z); } else o = V(xo, 0.006, 0); const L = [o]; if (GLS.visible) { const f = (XG - st.x) / (o.x - st.x), sl = h * ch / 1000 * 11.5 / 10; L.push(V(XG, lerp(st.y, o.y, f) * (vert ? 1 : 1) - (vert ? sl * 0.9 : 0), lerp(st.z, o.z, f) - (vert ? 0 : sl * 0.9))); } ends.push([W[3], vert]); return L.concat(W);
  };
  const hp = Math.min(pu / 2 * 1.12, 3.4), hs = [-1, -0.5, 0, 0.5, 1].map(x => x * hp); RAY.forEach((m, i) => { const vert = i > 4; m.visible = !vert || S.fault === 'astig'; if (!m.visible) return; m.geometry.dispose(); m.geometry = polyTube(vert ? one([-1, 0, 1][i - 5] * hp, s.cyl || 0, true) : one(hs[i], 0, false), 0.009); });
  const z = ends.filter(e => !e[1]).map(e => e[0]), c = z[2]; SPOT.position.copy(c).lerp(V(0, 0, 0), 0.012); const wz = z[0].distanceTo(z[4]) / 2, yy = ends.filter(e => e[1]).map(e => e[0]), wy = yy.length ? Math.abs(yy[0].y - yy[2].y) / 2 : wz; SPOT.lookAt(0, 0, 0); SPOT.scale.set(Math.max(0.022, wz), Math.max(0.022, wy), 1); EYE.userData.img = c.clone();
}
/* ---------- Beide Augen: der Winkel zwischen den Sehachsen ---------- */
const LEFT = group(scene), TWO = group(scene); let PAIR = null;
const TWR = [0, 1].map(i => { const m = mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: lin(i ? '#36c8ff' : '#ffc21a'), toneMapped: false }), TWO); m.frustumCulled = false; return m; });
const TWC = mesh(new T.PlaneGeometry(9, 9), new T.MeshStandardMaterial({ map: (() => { const a = canvasTex(512, 512); drawChart(a.g, 512); a.t.needsUpdate = true; return a.t; })(), side: T.DoubleSide, roughness: 0.7 }), TWO, null, [-0.9, Math.PI / 2 * 0, 0]); TWC.rotation.set(0, -Math.PI / 2, 0); mesh(new T.BoxGeometry(9.4, 9.4, 0.3), M.dark, TWC, [0, 0, -0.2]);
function placeTwo() {
  if (!PAIR) { const c = EYE.clone(true); LEFT.add(c); PAIR = []; const a = [], b = []; EYE.traverse(o => a.push(o)); c.traverse(o => b.push(o)); a.forEach((o, i) => { if (o.geometry) PAIR.push([o, b[i]]); }); LEFT.userData.b = b[a.indexOf(BACK)]; }
  for (const [a, b] of PAIR) b.geometry = a.geometry; LEFT.userData.b.scale.x = BACK.scale.x; LEFT.scale.z = -1; LEFT.visible = TWO.visible = true; const x = S.d2 * 100, an = Math.atan(3.2 / x);
  EYEG.position.set(0, 0, 3.2); LEFT.position.set(0, 0, -3.2); EYEG.rotation.y = an; LEFT.rotation.y = -an; LEFT.children[0].rotation.y = 0;
  [3.2, -3.2].forEach((z, i) => { TWR[i].geometry.dispose(); TWR[i].geometry = polyTube([V(x, 0.05, 0), V(0, 0.05, z)], 0.07); }); TWC.position.set(x, 0, 0);
}
