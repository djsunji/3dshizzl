// Das Triebwerk aus der Nähe: Dejans LEAP-1A, ein Viertel weggeschnitten. Brennkammer und Hochdruckturbine glühen nach der EGT, die Wellen
// drehen nach N1; Punkte zeigen Kern- und Nebenstrom. Eigene Bühne, die Landschaft ist solange aus.
const ENGG = new T.Group(); ENGG.visible = false; scene.add(ENGG); renderer.localClippingEnabled = true;
const lin = c => new T.Color(c).convertSRGBToLinear();
{ const m = new T.Mesh(new T.SphereGeometry(60, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() } }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 a, b; varying vec3 vP; void main(){ gl_FragColor = vec4(mix(b, a, smoothstep(-0.5, 0.7, normalize(vP).y)), 1.0);\n#include <encodings_fragment>\n}' }));
  m.renderOrder = -10; ENGG.add(m); themeHooks.push(d => { m.material.uniforms.a.value.copy(lin(d ? '#1a2942' : '#e9f0f8')); m.material.uniforms.b.value.copy(lin(d ? '#0a1222' : '#b9c6d6')); }); }
let LEAP = null, FLOWP = null; const hotM = [], CUTP = [new T.Plane(V(0, 0, -1), 0), new T.Plane(V(0, -1, 0), 0)];
const DUCT = [[-0.75, 0.05, 0.42], [-0.1, 0.27, 0.45], [0.35, 0.35, 0.44], [0.7, 0.368, 0.428], [0.92, 0.255, 0.33], [1.085, 0.108, 0.24], [1.38, 0.153, 0.22], [1.78, 0.187, 0.204], [1.93, 0.19, 0.275], [2.03, 0.2, 0.27], [2.08, 0.226, 0.254], [2.24, 0.222, 0.266], [2.44, 0.352, 0.394], [2.76, 0.424, 0.497], [3.03, 0.465, 0.575], [3.2, 0.44, 0.555], [3.62, 0.27, 0.40], [4.4, 0.05, 0.38]];
const BYP = [[-0.75, 0.42, 0.9], [-0.1, 0.45, 0.97], [0.36, 0.46, 0.98], [0.85, 0.59, 0.98], [1.5, 0.675, 0.98], [2.45, 0.7, 0.94], [3.0, 0.65, 0.92], [4.4, 0.55, 0.9]];
const ductR = (D, s, u) => { let i = 1; while (i < D.length - 1 && D[i][0] < s) i++; const a = D[i - 1], b = D[i], k = clamp((s - a[0]) / (b[0] - a[0]), 0, 1); return lerp(lerp(a[1], b[1], k), lerp(a[2], b[2], k), u); };
function buildEngine() {
  if (LEAP || !A321) return; LEAP = A321.leap(Math.min(2, devicePixelRatio || 1)); ENGG.add(LEAP.root);
  ['pylon', 'agb', 'start', 'eec', 'oil', 'fuel', 'acc', 'sens', 'fire', 'mounts', 'bleed', 'ign'].forEach(id => { if (LEAP.byId[id]) LEAP.byId[id].g.visible = false; });
  LEAP.comps.forEach(c => c.mats.forEach(m => { if (m.userData.clip) { m.clippingPlanes = CUTP; m.clipIntersection = true; } if (/^(comb|hpt|tcf|lpt|trf)$/.test(c.id)) { m.color.copy(lin('#555b64')); m.roughness = 0.42; } if (/^(comb|hpt|tcf|lpt|trf|nozzle)$/.test(c.id)) hotM.push([m, { comb: 1, hpt: 0.9, tcf: 0.55, lpt: 0.4, trf: 0.22, nozzle: 0.12 }[c.id]]); }));
  LEAP.getFlame().clippingPlanes = CUTP; LEAP.getFlame().clipIntersection = true;
  let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, N = 1100, P = []; for (let i = 0; i < N; i++) P.push({ s: -0.75 + r() * 5.1, u: 0.06 + r() * 0.88, a: r() * Math.PI / 2, by: i % 2 === 0, sp: 0.85 + r() * 0.3 });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('col', new T.BufferAttribute(new Float32Array(N * 4), 4));
  const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uS: { value: 1 } }, vertexShader: 'attribute vec4 col; varying vec4 vC; uniform float uS; void main(){ vC = col; vec4 m = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = clamp(uS / -m.z, 1.5, 14.0); }', fragmentShader: 'varying vec4 vC; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.2, d) * vC.a; if (a < 0.01) discard; gl_FragColor = linearToOutputTexel(vec4(vC.rgb, a)); }' })); m.frustumCulled = false; m.renderOrder = 5; ENGG.add(m); FLOWP = { P, m };
  applyTheme();
}
let a1 = 0, a2 = 0, egtV = 600, n1V = 60;
function placeEngine(dt) {
  if (!LEAP) return; const e = engNow(), run = S.play ? dt : 0, k = Math.min(1, dt * 2.5); egtV += (e.egt - egtV) * k; n1V += (e.n1 - n1V) * k; const n = n1V / 100;
  a1 -= run * n * 5; a2 -= run * (1 + n * 6); LEAP.comps.forEach(c => { if (c.spool) c.rot.rotation.x = c.spool === 1 ? a1 : a2; }); LEAP.SPIN.forEach(o => { o.g.rotation.x = o.spool === 1 ? a1 : a2; });
  const h = clamp((egtV - 560) / 420, 0, 1); LEAP.getFlame().opacity = 0.35 + 0.6 * h; hotM.forEach(([m, w]) => { m.emissive.setRGB(1, 0.03 + 0.42 * h * h * h, 0); m.emissiveIntensity = w * (0.02 + 1.1 * Math.pow(h, 1.6)); });
  const F = FLOWP, pa = F.m.geometry.attributes.position, ca = F.m.geometry.attributes.col, sp = 0.3 + n * 1.1; F.m.material.uniforms.uS.value = renderer.getPixelRatio() * stage.clientHeight * 0.010;
  F.P.forEach((p, i) => { p.s += run * sp * p.sp * (p.by ? 1 : 0.9); if (p.s > 4.35) p.s = -0.75; const R = ductR(p.by ? BYP : DUCT, p.s, p.u); pa.setXYZ(i, p.s, R * Math.cos(p.a), R * Math.sin(p.a));
    const q = p.by ? 0 : smooth(p.s, 1.85, 1.98) * (1 - 0.6 * smooth(p.s, 2.3, 3.6)); ca.setXYZW(i, lerp(0.10, 1, q), lerp(0.30, 0.22 + 0.25 * h, q), lerp(0.75, 0.02, q), (p.by ? 0.5 : 0.85) * smooth(p.s, -0.75, -0.5) * (1 - smooth(p.s, 4, 4.35))); }); pa.needsUpdate = ca.needsUpdate = true; dirty = dirty || Math.abs(e.egt - egtV) > 0.5 || S.play;
}
// Zustand des linken Triebwerks: Schubanteil am vollen Startschub, Lufttemperatur wirklich
const engNow = () => { const s = cur.a; return RT.engine(S.view === 'engine' ? RUN.a.N : s ? s.eng[S.sc === 'go' ? 1 : 0] : 0.05, S.c.oat); };
[['Fan', C.b, V(0.05, 0.95, 0.05), 3], ['Combustor', '#e08a00', V(1.95, 0.30, 0.02), 2], ['Turbine', '#e0364b', V(2.5, 0.42, 0.02), 1], ['Compressor', '#39a9b4', V(1.4, 0.24, 0), 4]].forEach(([n, c, p, pr]) => { const l = label('tag', () => p, () => S.view === 'engine', pr); setLabel(l, n, c); });
