// Wahrnehmung: A 13 C, Necker-Würfel, gleich lange Linien, Zeigerstellung. Dazu die Pyramide der Bedürfnisse nach Maslow.
const PERC = group(scene), NEED = group(scene);
const INK = mStd('#1d3f7a', { roughness: 0.35, metalness: 0.2 }), INK2 = mStd('#d6246e', { roughness: 0.35, metalness: 0.2, emissive: '#d6246e', emissiveIntensity: 0.25 });
themeHooks.push(d => { INK.color.copy(lin(d ? '#cfe0ff' : '#1d3f7a')); });
function stroke(parent, pts, r, mat, closed) { const c = new T.CurvePath(); for (let i = 0; i < pts.length - 1; i++) c.add(new T.LineCurve3(V(...pts[i]), V(...pts[i + 1]))); const g = group(parent); for (let i = 0; i < pts.length - 1; i++) { const a = V(...pts[i]), b = V(...pts[i + 1]), d = b.clone().sub(a), m = mesh(new T.CylinderGeometry(r, r, d.length(), 16), mat, g); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); } for (const p of pts) mesh(new T.SphereGeometry(r, 16, 12), mat, g, p); return g; }
const arcPts = (cx, cy, rx, ry, a0, a1, n) => [...Array(n + 1)].map((_, i) => { const a = lerp(a0, a1, i / n) * DEG; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 0]; });
/* ---------- A 13 C / 12 13 14 ---------- */
const B13 = group(PERC);
const GL = {
  '1': [[[-0.13, 0.32, 0], [0.05, 0.5, 0], [0.05, -0.5, 0]]],
  '2': [[...arcPts(0, 0.22, 0.3, 0.28, 165, -35, 14), [-0.32, -0.5, 0], [0.32, -0.5, 0]]],
  '4': [[[0.14, -0.5, 0], [0.14, 0.5, 0], [-0.36, -0.18, 0], [0.36, -0.18, 0]]],
  A: [[[-0.4, -0.5, 0], [0, 0.5, 0], [0.4, -0.5, 0]], [[-0.25, -0.14, 0], [0.25, -0.14, 0]]],
  C: [arcPts(0.06, 0, 0.42, 0.5, 48, 312, 26)],
  X: [[[-0.36, 0.5, 0], [-0.36, -0.5, 0]], [...arcPts(-0.1, 0.25, 0.36, 0.25, 118, -90, 16), ...arcPts(-0.1, -0.25, 0.4, 0.25, 90, -118, 16).slice(1)]],   // dasselbe Zeichen: B oder 13
};
function sign(k, x, y, parent) { const g = group(parent, [x, y, 0]); GL[k].forEach(p => stroke(g, p, 0.055, k === 'X' ? INK2 : INK)); return g; }
sign('X', 0, 0, B13);
const LETT = group(B13), NUMB = group(B13);
sign('A', -1.7, 0, LETT); sign('C', 1.7, 0, LETT);
for (const [d, y] of [['2', 1.5], ['4', -1.5]]) { sign('1', -0.36, y, NUMB); sign(d, 0.3, y, NUMB); }
/* ---------- Necker-Würfel ---------- */
const CUBE = group(PERC);
(function () { const a = 0.95, c = [-a, a]; const E = []; for (const x of c) for (const y of c) { E.push([[x, y, -a], [x, y, a]]); E.push([[x, -a, y], [x, a, y]]); E.push([[-a, x, y], [a, x, y]]); } E.forEach(e => stroke(CUBE, e, 0.035, INK)); })();
const FACE = [1, -1].map(s => { const m = mesh(new T.PlaneGeometry(1.86, 1.86), glow(s > 0 ? '#2f8cff' : '#ff7a3c', { transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false }), CUBE, [0, 0, s * 0.95]); return m; });
/* ---------- Gleich lange Linien (Müller-Lyer) ---------- */
const LINES = group(PERC);
[[0.75, 1], [-0.75, -1]].forEach(([y, s]) => { stroke(LINES, [[-1.3, y, 0], [1.3, y, 0]], 0.045, INK2); for (const e of [-1, 1]) for (const v of [-1, 1]) stroke(LINES, [[e * 1.3, y, 0], [e * (1.3 + s * 0.42), y + v * 0.4, 0]], 0.045, INK); });
const RULE = group(LINES); for (const x of [-1.3, 1.3]) stroke(RULE, [[x, -1.35, 0.02], [x, 1.35, 0.02]], 0.014, glow('#16a34a'));
/* ---------- 16 Zeiger: gleich ausgerichtet fällt der falsche sofort auf ---------- */
const DIALS = group(PERC); const DL = [], ODD = 9;
(function () {
  const c = canvasTex(256, 256), g = c.g; g.fillStyle = '#10151d'; g.beginPath(); g.arc(128, 128, 124, 0, TAU); g.fill(); g.strokeStyle = '#eef2f7'; for (let i = 0; i <= 10; i++) { const a = (-225 + i * 27) * DEG; g.lineWidth = i % 5 ? 4 : 8; g.beginPath(); g.moveTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); g.lineTo(128 + Math.cos(a) * 118, 128 + Math.sin(a) * 118); g.stroke(); }
  const fm = new T.MeshStandardMaterial({ map: c.t, roughness: 0.6 }), rim = mStd('#3a4350', { metalness: 0.8, roughness: 0.3 }), nm = glow('#f6f8fb'), rg = new T.TorusGeometry(0.37, 0.035, 12, 48), dg = new T.CircleGeometry(0.36, 48), ng = new T.BoxGeometry(0.028, 0.3, 0.02).translate(0, 0.12, 0);
  for (let i = 0; i < 16; i++) { const q = group(DIALS, [(i % 4 - 1.5) * 0.86, (1.5 - Math.floor(i / 4)) * 0.86, 0]); const f = mesh(dg, fm, q); mesh(rg, rim, q); const n = mesh(ng, nm, q, [0, 0, 0.03]); mesh(new T.CylinderGeometry(0.035, 0.035, 0.04, 16), rim, q, [0, 0, 0.03], [Math.PI / 2, 0, 0]); DL.push({ f, n, q }); }
})();
function placePerc() {
  B13.visible = S.perc === 'b13'; CUBE.visible = S.perc === 'cube'; LINES.visible = S.perc === 'lines'; DIALS.visible = S.perc === 'dials';
  LETT.visible = S.ctx !== 'num'; NUMB.visible = S.ctx !== 'let'; FACE[0].visible = S.face === 1; FACE[1].visible = S.face === 2; RULE.visible = S.rule;
  const r = R.rng(3); DL.forEach((d, i) => { const base = S.dials === 'same' ? 0 : Math.floor(r() * 8) * 45 * DEG; d.f.rotation.z = base; d.n.rotation.z = base + (i === ODD ? -48 * DEG : 0); });
}
/* ---------- Maslow ---------- */
const NEEDS = [['Physiological', 'food, water, sleep, oxygen', '#e0364b'], ['Safety', 'protection, a secure job', '#ff8a2a'], ['Love and belonging', 'family, friends, the crew', '#f2c21a'], ['Esteem', 'respect, recognition', '#26a65b'], ['Self-actualisation', 'becoming what you can be', '#2f7fe0']];
const PYR = NEEDS.map(([n, s, c], i) => { const h = 0.62, w = k => 1.95 * (1 - k / 5), g = new T.CylinderGeometry(Math.max(0.001, w(i + 1) + 0.03) * Math.SQRT2 * 0.72, w(i) * Math.SQRT2 * 0.72, h - 0.05, 4, 1); g.rotateY(Math.PI / 4); const m = mStd(c, { roughness: 0.35, emissive: c, emissiveIntensity: 0.05, flatShading: true }); const o = mesh(g, m, NEED, [0, i * h - 1.2, 0]); return { o, m, y: i * h - 1.2 }; });
function placeNeed(time) { PYR.forEach((p, i) => { const on = i === S.need; p.m.emissiveIntensity = on ? 0.45 + 0.15 * Math.sin(time * 3) : 0.03; p.o.scale.setScalar(on ? 1.05 : 1); p.m.transparent = true; p.m.opacity = i > S.need ? 0.35 : 1; }); }
