// Der Pilot aus koerper/ mit dem, was bei Stress anspringt: Sympathikus (gelb), Nebennieren, Hypophyse, Magen; Botenstoffe als
// wandernde Punkte im Blut. Daneben ein Glasgefäss: darin stapelt sich die Last, ein Ring zeigt die Belastbarkeit.
const STUDIO = group(scene), BODYG = group(STUDIO); BODYG.add(PILOT);
const GOLD = '#ffb21e', VIOL = '#8b5cf6';
const KID = [-1, 1].map(s => V(-0.058, 0.775, 0.07 * s));
const kidM = mStd('#b4534a', { roughness: 0.45 }), adrM = mStd(GOLD, { roughness: 0.35, emissive: GOLD, emissiveIntensity: 0.2 });
KID.forEach((k, i) => {
  const s = i ? 1 : -1, g = netz((x, y, z) => smax(sEll(x, y, z, [0, 0, 0], [0.021, 0.042, 0.024]), -sEll(x, y, z, [0.004, 0, -0.03 * s], [0.022, 0.018, 0.016]), 0.01), [-0.04, -0.06, -0.04], [0.04, 0.06, 0.04], 0.005);
  const m = mesh(g, kidM, BODYG, k.toArray()); m.renderOrder = 2;
  const a = mesh(netz((x, y, z) => sEll(x, y, z, [0, 0.002, 0], [0.013, 0.013, 0.024]), [-0.03, -0.03, -0.04], [0.03, 0.03, 0.04], 0.0045), adrM, BODYG, [k.x, k.y + 0.05, k.z - 0.004 * s]); a.renderOrder = 2;
});
const PIT = V(0.012, 1.302, 0), pitM = mStd('#38a3ff', { emissive: '#38a3ff', emissiveIntensity: 0.5 }), hypM = mStd('#7cd0ff', { emissive: '#38a3ff', emissiveIntensity: 0.3 });
mesh(new T.SphereGeometry(0.0085, 18, 14), pitM, BODYG, PIT.toArray()); mesh(new T.SphereGeometry(0.0125, 18, 14), hypM, BODYG, [0.002, 1.325, 0]);
const gutM = new T.MeshPhysicalMaterial({ color: lin('#e8a08a'), roughness: 0.5, clearcoat: 0.4, transparent: true, opacity: 0.55, depthWrite: false });
const stom = mesh(netz((x, y, z) => smin(sEll(x, y, z, [0.03, 0.8, 0.045], [0.034, 0.05, 0.034]), sCap(x, y, z, [0.035, 0.765, 0.03], [0.035, 0.75, -0.02], 0.024, 0.014), 0.03), [-0.03, 0.7, -0.06], [0.09, 0.88, 0.1], 0.0055), gutM, BODYG); stom.renderOrder = 3;
// Pupillen: schwarze Scheiben auf den Augen, Grösse aus der Rechnung
const PUPS = [-0.032, 0.032].map(z => { const m = mesh(new T.SphereGeometry(0.0044, 16, 12), new T.MeshBasicMaterial({ color: 0x05070c }), BODYG, [0.0995, 1.312, z]); m.scale.x = 0.5; return m; });
// Grenzstrang und Äste: Leuchten läuft vom Rückenmark zu den Organen
const nervU = { uT: { value: 0 }, uA: { value: 0 }, uC: { value: new T.Color('#e8a800') } };
const nervM = new T.ShaderMaterial({ uniforms: nervU, transparent: true, depthWrite: false, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform float uT, uA; uniform vec3 uC; varying vec2 vU; void main(){ float f = fract(vU.x * 3.0 - uT * 1.6); float k = smoothstep(0.55, 0.95, f) * smoothstep(1.0, 0.96, f); vec3 c = mix(uC, vec3(1.0, 0.97, 0.7), k * uA); gl_FragColor = vec4(c, 0.32 + 0.35 * uA + 0.4 * k * uA); }' });
{ const N = [[[0.0, 1.32, 0], [-0.03, 1.24, 0], [-0.055, 1.1, 0], [-0.085, 0.95, 0], [-0.085, 0.8, 0], [-0.07, 0.62, 0]]];
  for (const s of [-1, 1]) N.push([[-0.04, 1.18, 0.0], [0.01, 1.24, 0.035 * s], [0.06, 1.3, 0.034 * s], [0.084, 1.312, 0.032 * s]], [[-0.08, 0.98, 0], [-0.05, 0.99, 0.06 * s], [-0.02, 0.97, 0.09 * s]], [[-0.085, 0.84, 0], [-0.08, 0.84, 0.04 * s], [KID[0].x, 0.828, 0.066 * s]], [[-0.06, 1.08, 0], [-0.03, 1.07, 0.15 * s], [0.0, 0.94, 0.205 * s], [0.05, 0.8, 0.232 * s], [0.3, 0.74, 0.155 * s]], [[-0.07, 0.62, 0], [0.0, 0.55, 0.08 * s], [0.25, 0.54, 0.105 * s], [0.45, 0.53, 0.112 * s]]);
  N.push([[-0.07, 1.03, 0], [-0.03, 1.03, 0.005], [0.02, 1.02, -0.01]], [[-0.085, 0.8, 0], [-0.03, 0.8, 0.03], [0.02, 0.8, 0.045]]);
  N.forEach((p, i) => { const m = mesh(new T.TubeGeometry(curveOf(p), 40, i ? 0.0022 : 0.0055, 7, false), nervM, BODYG); m.renderOrder = 5; }); }
// Botenstoffe: Punkte auf Blutwegen. Adrenalin und Cortisol starten in der Nebenniere, ACTH in der Hypophyse
const HORM = (() => {
  const paths = { a: [], c: [], h: [] };
  for (const s of [-1, 1]) { const st = [KID[0].x, 0.828, 0.066 * s], up = [[-0.035, 0.84, 0.018], [-0.02, 0.93, 0.03], [0.03, 1.0, 0.0]];
    const w = [[...up, [0.01, 1.08, 0.01], [0.004, 1.2, 0.026 * s], [0.0, 1.35, 0.03 * s]], [...up, [-0.05, 1.03, -0.014], [-0.045, 0.62, 0], [0.03, 0.535, 0.088 * s], [0.44, 0.525, 0.112 * s], [0.495, 0.28, 0.112 * s], [0.5, 0.1, 0.112 * s]], [...up, [0.0, 1.085, 0.05 * s], [-0.016, 1.068, 0.15 * s], [0.05, 0.805, 0.228 * s], [0.32, 0.737, 0.147 * s]], [...up, [-0.052, 0.86, -0.012], [0.03, 0.72, 0.03 * s]]];
    for (const p of w) { paths.a.push(curveOf([st, ...p])); paths.c.push(curveOf([st, ...p])); }
    paths.h.push(curveOf([PIT.toArray(), [-0.004, 1.2, 0.03 * s], [0.0, 1.06, 0.03], [0.03, 1.0, 0], [-0.05, 1.03, -0.014], [-0.052, 0.86, -0.012], st])); }
  const mk = (k, n, c, r) => { const im = new T.InstancedMesh(new T.SphereGeometry(r, 10, 8), new T.MeshStandardMaterial({ color: lin(c), emissive: lin(c), emissiveIntensity: 0.6, roughness: 0.4 }), n); im.frustumCulled = false; im.renderOrder = 4; BODYG.add(im); return { im, n, P: paths[k], sp: k === 'c' ? 0.1 : 0.17 }; };
  const G = { a: mk('a', 150, GOLD, 0.0062), c: mk('c', 130, VIOL, 0.0066), h: mk('h', 26, '#38a3ff', 0.0056) }, d = new T.Object3D(), p = V(0, 0, 0);
  return { set(k, lv, t) { const g = G[k], r = R.rng(k === 'a' ? 3 : k === 'c' ? 8 : 5); let m = 0; for (let i = 0; i < g.n; i++) { const q = r(), ph = r(), j = i % g.P.length, dx = (r() - 0.5) * 0.012, dy = (r() - 0.5) * 0.012, dz = (r() - 0.5) * 0.012; if (q > lv) continue; const u = (t * g.sp + ph) % 1; g.P[j].getPoint(u, p); d.position.set(p.x + dx, p.y + dy, p.z + dz); d.scale.setScalar(smooth(u, 0, 0.05) * (1 - smooth(u, 0.94, 1))); d.updateMatrix(); g.im.setMatrixAt(m++, d.matrix); } g.im.count = m; g.im.instanceMatrix.needsUpdate = true; } };
})();
let beatT = 0, flowT2 = 0;
// Zustand auf den Körper legen: a, c, acth 0…1, hr, br, pupil (mm), gut 0…1, sup (Hirn 0…1)
function setBody(o, dt, t) {
  beatT += dt * o.hr / 60; flowT2 += dt * (0.6 + 1.1 * (o.hr - 60) / 80);
  setPilot(beatT, flowT2, { G: 1, Ps: 118 + 30 * o.a, gx: 0, amp: 0.28 + 0.3 * o.a, supply: o.sup === undefined ? 1 : o.sup });
  BU.uTone.value = o.a * 0.5; const p = ((beatT % 1) + 1) % 1; KHU.uV.value = KR.vent(p); KHU.uA.value = KR.atr(p);
  lungs.scale.setScalar(1 + (0.02 + 0.05 * o.a) * Math.sin((t * o.br / 60) * TAU)); lungs.position.y = 0.95 * (1 - lungs.scale.y);
  PUPS.forEach(m => m.scale.set(0.5, o.pupil / 3.6, o.pupil / 3.6)); gutM.opacity = 0.18 + 0.5 * o.gut; gutM.color.copy(lin('#8d97a8')).lerp(lin('#ee8f74'), o.gut);
  nervU.uA.value = o.a; nervU.uT.value = t; adrM.emissiveIntensity = 0.15 + 0.9 * Math.max(o.a, o.c * 0.6); pitM.emissiveIntensity = 0.3 + 1.2 * (o.acth || 0);
  HORM.set('a', o.a, t); HORM.set('c', o.c, t); HORM.set('h', o.acth || 0, t);
}
themeHooks.push(d => { nervU.uC.value.set(d ? '#ffc83a' : '#d99a00'); });

/* ---------- Glasgefäss für die Last ---------- */
const VESP = V(0.82, 0, -0.86), VESG = group(STUDIO, VESP.toArray()), VH = 1.4, VW = 0.42;
const VGL = M.glass.clone(); themeHooks.push(d => { VGL.opacity = d ? 0.16 : 0.26; VGL.color.copy(lin(d ? '#cfe0ff' : '#a9c4e4')); });
// Quader mit runden Kanten
function roundBox(w, h, d, r, seg) {
  r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
  const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r;
  s.moveTo(-x, -h / 2); s.lineTo(x, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -y);
  s.lineTo(w / 2, y); s.quadraticCurveTo(w / 2, h / 2, x, h / 2); s.lineTo(-x, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, y); s.lineTo(-w / 2, -y); s.quadraticCurveTo(-w / 2, -h / 2, -x, -h / 2);
  const g = new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r * 0.6, bevelSegments: seg || 3, curveSegments: 5 });
  g.translate(0, 0, -(d - 2 * r) / 2); g.computeVertexNormals(); return g;
}
{ const g = roundBox(VW + 0.05, VH, VW + 0.05, 0.03, 4); const m = mesh(g, VGL, VESG, [0, VH / 2, 0]); m.renderOrder = 8; edges(m, 60);
  mesh(roundBox(VW + 0.16, 0.05, VW + 0.16, 0.02), mStd('#2f3743', { metalness: 0.4 }), VESG, [0, -0.03, 0]);
  for (let i = 1; i <= 12; i++) mesh(new T.BoxGeometry(i % 5 ? 0.04 : 0.09, 0.004, 0.004), mStd('#7f8ea3'), VESG, [-VW / 2 + (i % 5 ? 0.02 : 0.045), i / 10, VW / 2 + 0.028]); }
const CAPM = mStd('#16a34a', { emissive: '#16a34a', emissiveIntensity: 0.5 }), CAPR = group(VESG);
for (const [x, z, a] of [[0, VW / 2 + 0.05, 0], [0, -VW / 2 - 0.05, 0], [VW / 2 + 0.05, 0, 1], [-VW / 2 - 0.05, 0, 1]]) mesh(new T.CylinderGeometry(0.0085, 0.0085, VW + 0.12, 12), CAPM, CAPR, [x, 0, z], a ? [Math.PI / 2, 0, 0] : [0, 0, Math.PI / 2]);
const BLK = {}; let capY = 0.82;
for (const i of R.ITEMS) { const m = mesh(roundBox(VW, 1, VW, 0.02, 3), mStd(R.CLS[i.c][1], { roughness: 0.38, metalness: 0.05 }), VESG, [0, 2, 0]); m.visible = false; BLK[i.k] = { m, y: 2, h: 0.01, i, live: false }; }
const RESB = mesh(roundBox(VW, 1, VW, 0.02, 3), mStd('#16a34a', { roughness: 0.35, transparent: true, opacity: 0.92 }), VESG); RESB.visible = false;
function placeLoad(dt) {
  const L = R.load(S), k = 1 - Math.exp(-dt * 7), at = {}; L.L.forEach(q => { at[q.k] = q; });
  for (const n in BLK) { const b = BLK[n], q = at[n]; if (q) { if (!b.live) { b.live = true; b.y = Math.max(1.5, L.sum / 100 + 0.2); b.h = q.w / 100; } b.y += (q.y / 100 - b.y) * k; b.h += (q.w / 100 - b.h) * k; } else if (b.live) { b.h += (0 - b.h) * k; if (b.h < 0.012) b.live = false; } b.m.visible = b.live; if (b.live) { b.m.scale.y = Math.max(0.01, b.h - 0.008); b.m.position.y = b.y + b.h / 2; b.m.material.emissive.copy(lin('#e0364b')); b.m.material.emissiveIntensity = b.y + b.h > capY + 0.005 ? 0.55 : 0; } }
  RESB.visible = false; capY += (L.cap / 100 - capY) * k; CAPR.position.y = capY; const c = { under: '#38a3ff', ok: '#16a34a', tight: '#f2a516', over: '#e0364b' }[L.st]; CAPM.color.copy(lin(c)); CAPM.emissive.copy(lin(c)); return L;
}
function placeRes(w) {
  for (const n in BLK) { BLK[n].m.visible = BLK[n].live = false; } const v = R.gas(w, S.rest), p = R.gasPh(w, S.rest), c = ['#f2a516', '#16a34a', '#e0364b', '#38a3ff'][p];
  RESB.visible = true; RESB.scale.y = v / 100; RESB.position.y = v / 200; RESB.material.color.copy(lin(c)); CAPR.position.y = 1; CAPM.color.copy(lin('#7f8ea3')); CAPM.emissive.copy(lin('#7f8ea3')); capY = 1; return { v, p };
}

/* ---------- Blöcke für «Gain or loss?»: ein Würfel = eine Stunde ---------- */
const FRG = group(STUDIO); FRG.visible = false;
const CUB = 0.34, FB = { g: [], l: [] }, FX = [-1.55, 0.55, 1.6];
{ const gm = mStd('#16a34a', { roughness: 0.35 }), lm = mStd('#e0364b', { roughness: 0.35 }), geo = roundBox(CUB, CUB, CUB, 0.04, 3);
  const slab = (x, w) => mesh(roundBox(w, 0.05, 0.8, 0.02), mStd('#3a4658', { roughness: 0.5 }), FRG, [x, 0, 0]); slab(FX[0], 0.8); slab((FX[1] + FX[2]) / 2, 1.85);
  // Turm q: 0 sicher (2 Stunden), 1 Hälfte der Fälle (4 Stunden), 2 andere Hälfte (nichts); g gewonnen (oben), l verloren (unten)
  for (const [s, L, m] of [[1, FB.g, gm], [-1, FB.l, lm]]) [2, 4].forEach((n, q) => { for (let i = 0; i < n; i++) L.push(mesh(geo, m, FRG, [FX[s < 0 && q ? 2 : q], s * (0.045 + CUB / 2 + i * (CUB + 0.02)), 0])); });
  mesh(new T.CylinderGeometry(0.004, 0.004, 2.7, 8), mStd('#7f8ea3'), FRG, [-0.45, 0, 0]); }
function placeFrame(show) { FB.g.forEach(m => { m.visible = show !== 'l'; }); FB.l.forEach(m => { m.visible = show !== 'g'; }); }
