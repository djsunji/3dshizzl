// Reiter Ridge: Landschaft der Sparsamkeit. Nach rechts wird das Flugzeug leichter, nach hinten steigt die Flugfläche, die Höhe zeigt, wie nahe die
// NM je Tonne am besten Wert sind (Kamm = OPT, je Prozent GK Einheiten tiefer). Wer die Fläche hält, wandert vom Kamm herunter.
const rgS = new T.Scene(); rgS.add(new T.HemisphereLight(0xf2f6ff, 0x9aa3b0, 0.72)); { const l = new T.DirectionalLight(0xfff4e2, 0.75); l.position.set(-60, 80, 60); rgS.add(l); }
const GX = m => (SC.M0 - m) / (SC.M0 - SC.M1) * 110 - 55, GZ = fl => (360 - fl) * 0.56, GK = 2.7, GY = p => 30 - Math.min(p, 10.8) * GK, FLO0 = 290, FLO1 = 430;
const penG = (m, fl) => { const s = SC.st(m, fl), b = penG.b(m); return (1 - s.sr / b.v) * 100; }; penG.c = {}; penG.b = m => { const k = m.toFixed(1); return penG.c[k] || (penG.c[k] = SC.opt(+k)); };
const gp = (m, fl, d) => V(GX(m), GY(Math.max(0, penG(m, fl))) + (d || 0), GZ(fl));
const RIDGE = (() => {
  const nx = 110, nz = 84, P = [], A = [], I = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const m = lerp(SC.M0, SC.M1, i / nx), fl = lerp(FLO0, FLO1, j / nz), p = Math.max(0, penG(m, fl)), mx = RIDGEMAX(m); P.push(GX(m), GY(p), GZ(fl)); A.push(p, fl - mx, fl); }
  const n1 = nx + 1; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * n1 + i; I.push(a, a + 1, a + n1, a + 1, a + n1 + 1, a + n1); }
  // Wände bis zum Boden
  const wall = L => { const b = P.length / 3; L.forEach(a => { P.push(P[a * 3], P[a * 3 + 1], P[a * 3 + 2], P[a * 3], -1, P[a * 3 + 2]); A.push(A[a * 3], A[a * 3 + 1], -1, A[a * 3], A[a * 3 + 1], -1); }); for (let i = 0; i < L.length - 1; i++) { const q = b + i * 2; I.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); } }; const r = n => [...Array(n).keys()]; wall(r(n1)); wall(r(n1).map(i => nz * n1 + i)); wall(r(nz + 1).map(j => j * n1)); wall(r(nz + 1).map(j => j * n1 + nx));
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aP', new T.Float32BufferAttribute(A, 3)); g.setIndex(I); g.computeVertexNormals();
  return mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, extensions: { derivatives: true }, vertexShader: 'attribute vec3 aP; varying vec3 vA, vN, vP; void main(){ vA = aP; vN = normalize(normal); vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vA, vN, vP; ${PCOL_GL}
void main(){ vec3 n = normalize(vN); if (n.y < 0.0) n = -n; vec3 c = pcol(vA.x); float li = 0.66 + 0.42 * clamp(dot(n, normalize(vec3(-0.5, 0.75, 0.45))), 0.0, 1.0);
  if (vA.z < 0.0) { gl_FragColor = vec4(mix(c * 0.7, vec3(0.62, 0.70, 0.80), 0.82) * (0.72 + 0.28 * smoothstep(-1.0, 28.0, vP.y)), 1.0); return; }
  float w = fwidth(vA.x), k = abs(fract(vA.x + 0.5) - 0.5); c *= li; c = mix(c, vec3(1.0), (1.0 - smoothstep(w * 0.6, w * 1.6, k)) * 0.55 * step(0.5, vA.x)); float g = abs(fract(vA.z / 20.0 + 0.5) - 0.5) * 20.0, gw = fwidth(vA.z); c = mix(c, vec3(0.05, 0.12, 0.22), (1.0 - smoothstep(gw * 0.4, gw * 1.3, g)) * 0.35);
  float no = step(0.0, vA.y), s = step(0.5, fract((vP.x + vP.z) / 3.4)); c = mix(c, mix(vec3(0.52, 0.10, 0.18), vec3(0.93, 0.32, 0.38), s) * li, no * 0.82); gl_FragColor = vec4(c, 1.0); }` }), rgS);
})();
function RIDGEMAX(m) { return SC.max(m).fl; }
mesh(new T.CircleGeometry(150, 64).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, uniforms: { uH: skyU.uHor }, vertexShader: 'varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 uH; varying vec2 vP; void main(){ float r = length(vP), s = length(max(abs(vP) - vec2(55.0, 39.0), 0.0)); gl_FragColor = vec4(mix(uH * 0.93, uH * 0.68, exp(-s * 0.13)), 1.0 - smoothstep(90.0, 150.0, r)); }' }), rgS, [0, -1, 0]);
const RGL = { fix: tubes(4), step: tubes(5), cc: tubes(4.5) }, RGC = { fix: '#ffffff', step: '#d6246e', cc: '#0b2350' }, RGOPT = tubes(2.4), RGCUT = tubes(4.5), RGMAX = tubes(3); for (const m of [RGOPT, RGMAX, ...Object.values(RGL), RGCUT]) { m.renderOrder = 6; rgS.add(m); }
const RSTEP = []; { let f = 340; for (let i = 0; i <= 240; i++) { const m = lerp(SC.M0, SC.M1, i / 240), n = f + 20; if (penG(m, n) < penG(m, f)) f = n; RSTEP.push([m, f]); } }
const rgFl = (k, m) => { if (k === 'cc') return penG.b(m).fl; if (k === 'fix') return 340; const i = clamp((SC.M0 - m) / (SC.M0 - SC.M1) * 240, 0, 240); return RSTEP[Math.floor(i)][1]; };
{ const o = [], x = []; for (let i = 0; i <= 80; i++) { const m = lerp(SC.M0, SC.M1, i / 80); o.push(gp(m, penG.b(m).fl, 0.35)); x.push(gp(m, RIDGEMAX(m), 0.35)); } tubeGeo([{ p: o, c: '#fff04a', dash: 40 }], RGOPT.geometry); tubeGeo([{ p: x, c: '#ff2f45' }], RGMAX.geometry); }
let rgKey = '', rgFL = null;
const rgMain = () => S.path === 'all' ? 'step' : S.path;
function placeRidge(dt, now) {
  const m = mass(), P = plane('b789'), k = [S.path, m.toFixed(2)].join(); if (P.g.parent !== rgS) rgS.add(P.g);
  if (k !== rgKey) { rgKey = k; for (const q in RGL) { const show = S.path === 'all' || S.path === q; RGL[q].visible = show; if (!show) continue; const L = [[], []]; let last = null; for (let i = 0; i <= 240; i++) { const mm = lerp(SC.M0, SC.M1, i / 240), f = rgFl(q, mm), a = mm >= m ? 0 : 1; if (last && Math.abs(f - last) > 1) for (let u = 1; u < 6; u++) L[a].push(gp(mm, lerp(last, f, u / 6), 0.6)); L[a].push(gp(mm, f, 0.6)); last = f; } tubeGeo([{ p: L[0], c: RGC[q] }, { p: L[1], c: RGC[q], a: 0.45, dash: 50 }], RGL[q].geometry); }
    const c = []; for (let f = FLO0; f <= FLO1; f += 2) c.push(gp(m, f, 0.45)); tubeGeo([{ p: c, c: '#0e1b2c', a: 0.9 }], RGCUT.geometry); }
  const f = rgFl(rgMain(), m); if (rgFL === null || !dt) rgFL = f; rgFL += (f - rgFL) * Math.min(1, dt * 3); P.g.scale.setScalar(0.17); P.g.position.copy(gp(m, rgFL, 4.2)); P.g.rotation.set(0, 0, 0.03); spinFans(dt);
}
