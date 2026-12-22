// Triebwerk: Dejans LEAP-1A (../../a321neo/leap1a-geo.js), der Länge nach aufgeschnitten. Luft, Treibstoffnebel und heisses Gas als Teilchen
// im Kern- und Nebenstrom, Funken der Zündkerzen, Weg der Starterluft, Drehwellen des Getriebes, glühende Turbine, Brandmelder.
const ENG = group(scene);
// Schnitt: vordere Hälfte (+z) weg, oberes Viertel weg oder ganz
const CUTP = [new T.Plane(V(0, 0, -1), 0), new T.Plane(V(0, -1, 0), 0)];
const setCut = m => { CUTP[0].constant = m === 'none' ? 100 : 0.0; CUTP[1].constant = m === 'none' ? 100 : m === 'half' ? -100 : 0; };
const LEAP = window.buildLEAP1A(Math.min(2, devicePixelRatio || 1)), BY = LEAP.byId; ENG.add(LEAP.root);
const ACCS = ['agb', 'start', 'eec', 'oil', 'fuel', 'acc', 'sens', 'fire', 'mounts', 'bleed', 'ign'], NAC = ['inlet', 'fancowl', 'reverser', 'corecowl'];
const hotM = { comb: [], hpt: [], lpt: [], nozzle: [] };
LEAP.comps.forEach(c => c.mats.forEach(m => {
  if (m.userData.clip && !ACCS.includes(c.id)) { m.clippingPlanes = CUTP; m.clipIntersection = true; }
  if (hotM[c.id]) { hotM[c.id].push(m); m.emissive = lin('#ff3a08'); m.emissiveIntensity = 0; }
}));
{ const fm = LEAP.getFlame(); fm.clippingPlanes = CUTP; fm.clipIntersection = true; }
// etwas ruhigere Farben: das Metall soll nicht bunter sein als die Luft
[['comb', '#a9815a'], ['hpt', '#b08a78'], ['lpt', '#b49a78'], ['hpc', '#7fa9ad'], ['booster', '#86a6bd']].forEach(([id, c]) => BY[id].mats.forEach(m => m.color.lerp(lin(c), 0.55)));
const matOf = (id, c, o) => { const m = mStd(c, o); BY[id].g.traverse(x => { if (x.isMesh) x.material = m; }); return m; };
const M_STD = matOf('start', '#d9853a', { metalness: 0.6, roughness: 0.38, emissive: '#ff8a2a', emissiveIntensity: 0 });
const M_LOOP = matOf('fire', '#4a4f57', { metalness: 0.4, roughness: 0.4, emissive: '#ff2414', emissiveIntensity: 0 });
const M_SENS = matOf('sens', '#c2448a', { metalness: 0.3, roughness: 0.4, emissive: '#ff4fa3', emissiveIntensity: 0.25 });
// Kern- und Nebenstrom: Achse s → [innen, aussen]
const DUCT = [[-0.75, 0.05, 0.42], [-0.1, 0.27, 0.45], [0.35, 0.35, 0.44], [0.7, 0.368, 0.428], [0.92, 0.255, 0.33], [1.085, 0.108, 0.24], [1.38, 0.153, 0.22], [1.78, 0.187, 0.204], [1.93, 0.19, 0.275], [2.03, 0.2, 0.27], [2.08, 0.226, 0.254], [2.24, 0.222, 0.266], [2.44, 0.352, 0.394], [2.76, 0.424, 0.497], [3.03, 0.465, 0.575], [3.2, 0.44, 0.555], [3.62, 0.27, 0.40], [4.9, 0.03, 0.40]];
const BYP = [[-0.75, 0.42, 0.9], [-0.1, 0.45, 0.97], [0.36, 0.46, 0.98], [0.85, 0.59, 0.98], [1.5, 0.675, 0.98], [2.45, 0.7, 0.94], [3.0, 0.65, 0.92], [4.9, 0.5, 0.86]];
const ductR = (D, s, u) => { let i = 1; while (i < D.length - 1 && D[i][0] < s) i++; const a = D[i - 1], b = D[i], k = clamp((s - a[0]) / (b[0] - a[0]), 0, 1); return lerp(lerp(a[1], b[1], k), lerp(a[2], b[2], k), u); };
const FLOWP = (function () {
  const N = 1500, r = rng(12), P = []; for (let i = 0; i < N; i++) P.push({ s: -0.75 + r() * 5.6, u: 0.07 + r() * 0.86, a: 0.04 + r() * (Math.PI - 0.08), by: i % 5 < 2, w: r(), sp: 0.85 + r() * 0.3 });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('col', new T.BufferAttribute(new Float32Array(N * 4), 4).setUsage(T.DynamicDrawUsage));
  const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uS: { value: 1 } }, vertexShader: 'attribute vec4 col; varying vec4 vC; uniform float uS; void main(){ vC = col; vec4 m = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = clamp(uS / -m.z, 2.0, 15.0); }', fragmentShader: 'varying vec4 vC; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.3, d) * vC.a; if (a < 0.01) discard; gl_FragColor = linearToOutputTexel(vec4(vC.rgb, a)); }' }));
  m.frustumCulled = false; m.renderOrder = 5; ENG.add(m); return { N, P, m };
})();
const cCold = lin('#3f9dff'), cComp = lin('#ffc46b'), cHot = lin('#ff5a1c'), cExh = lin('#f08a5a'), cFuel = lin('#ffe14a'), cT = new T.Color();
function stepAir(dt, s) {
  const F = FLOWP, pa = F.m.geometry.attributes.position, ca = F.m.geometry.attributes.col, v2 = 0.12 + s.n2 / 100 * 1.25, v1 = 0.05 + s.n1 / 100 * 1.9, on2 = smooth(s.n2, 1, 10), on1 = smooth(s.n1, 0.8, 5), warm = clamp((s.egt - 60) / 420, 0, 1), T3 = clamp(s.n2 / 105, 0, 1) * (s.lit ? 1 : 0.25);
  F.m.material.uniforms.uS.value = renderer.getPixelRatio() * stage.clientHeight * 0.026; const back = s.pul > 0.55;
  for (let i = 0; i < F.N; i++) {
    const p = F.P[i]; let d = dt * (p.by ? v1 : v2) * p.sp; if (!p.by && back && p.s < 1.95) d *= -1.6; p.s += d; if (p.s > 4.85) p.s = -0.75 + (p.s - 4.85); if (p.s < -0.76) p.s = 4.8;
    const q = ductR(p.by ? BYP : DUCT, p.s, p.u); pa.setXYZ(i, p.s, q * Math.cos(p.a), q * Math.sin(p.a)); let al = (p.by ? (NAC_ON ? on1 * 0.62 : 0) : on2 * 0.95);
    if (p.by || p.s < 0.9) cT.copy(cCold); else if (p.s < 1.88) cT.copy(cCold).lerp(cComp, smooth(p.s, 0.9, 1.8) * T3); else { const mist = !s.lit && (s.fuel || s.pud > 0.05) && p.w < (s.fuel ? 0.75 : s.pud); if (mist) { cT.copy(cFuel); al = Math.max(al, 0.9); } else cT.copy(cCold).lerp(p.s < 2.3 ? cHot : cExh, warm); }
    ca.setXYZW(i, cT.r, cT.g, cT.b, al * smooth(p.s, -0.75, -0.5) * (1 - smooth(p.s, 4.2, 4.85)));
  }
  pa.needsUpdate = ca.needsUpdate = true;
}
// Funken der beiden Zündkerzen (5 und 7 Uhr)
const SPK = [5, 7].map(h => { const c = canvasTex(64, 64), g = c.g.createRadialGradient(32, 32, 1, 32, 32, 31); g.addColorStop(0, '#fff'); g.addColorStop(0.25, 'rgba(190,215,255,.95)'); g.addColorStop(1, 'rgba(90,140,255,0)'); c.g.fillStyle = g; c.g.fillRect(0, 0, 64, 64); const m = new T.Sprite(new T.SpriteMaterial({ map: c.t, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, toneMapped: false })); m.position.copy(P3(1.93, 0.272, h)); m.scale.setScalar(0.09); m.renderOrder = 9; ENG.add(m); return m; });
// Treibstoffstrahlen an den Düsen der sichtbaren Hälfte
const SPRAY = (function () { const g = new T.ConeGeometry(0.022, 0.075, 18, 1, true); g.rotateZ(Math.PI / 2); g.translate(0.0375, 0, 0); const m = new T.MeshBasicMaterial({ color: lin('#ffe14a'), transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, toneMapped: false }), im = new T.InstancedMesh(g, m, 19), o = new T.Object3D(); for (let i = 0; i < 19; i++) { const a = -i / 19 * TAU; o.position.set(1.895, 0.23 * Math.cos(a), 0.23 * Math.sin(a)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.renderOrder = 6; ENG.add(im); return im; })();
/* Weg der Starterluft (gleiche Punkte wie die Leitung im Modell) und die Wellen vom Starter zum Hochdruckrotor */
const arcP = (s, r, a, b, n) => { const o = []; for (let i = 0; i <= n; i++) o.push(P3(s, r, a + (b - a) * i / n)); return o; };
const STP = new T.CatmullRomCurve3([P3(0.95, 1.19, 11.75), P3(0.55, 1.17, 11.6), P3(0.33, 1.16, 11.3)].concat(arcP(0.27, 1.16, 11, 7.6, 9), [P3(0.33, 1.15, 7.25), P3(0.42, 1.14, 7.05), P3(0.465, 1.14, 7.0)]), false, 'centripetal');
const CHAIN = group(ENG), mChain = new T.MeshBasicMaterial({ color: lin('#ffb02e'), transparent: true, opacity: 0.9, toneMapped: false });
BY.start.g.traverse(x => { if (x.isMesh) { x.material.transparent = true; x.material.opacity = 0.45; x.material.depthWrite = false; x.renderOrder = 3; } });
const F_AIR = flow(ENG, STP, { n: 44, size: 0.045, v: 1.5, rad: 0.018, stops: [[0, '#1d8bff'], [1, '#58b9ff']] });
const PWR = [[P3(0.72, 1.14, 7.0), P3(0.8, 1.15, 7.4), P3(0.88, 1.12, 7.8), P3(0.93, 1.04, 7.8)], [P3(0.93, 1.04, 7.8), P3(0.95, 0.6, 7.8), P3(0.972, 0.125, 7.8)], [P3(0.99, 0.1, 7.8), P3(1.2, 0.1, 8.4), P3(1.55, 0.14, 8.6)]].map(p => new T.CatmullRomCurve3(p));
const F_PWR = PWR.map((c, i) => flow(ENG, c, { n: [8, 16, 12][i], size: 0.05, v: 0.7, col: '#ffb02e', seed: 5 + i })); F_PWR.forEach(f => { f.im.material.depthTest = false; f.im.renderOrder = 8; });
rod(CHAIN, P3(0.972, 0.125, 7.8), P3(0.93, 1.045, 7.8), 0.0135, mChain);
/* Was in welcher Ansicht angezogen ist */
const DRESS = {
  all: { cut: 'half', acc: [], nac: 1 }, comb: { cut: 'half', acc: ['ign', 'fuel'], nac: 0 }, turb: { cut: 'half', acc: ['sens'], nac: 0 }, chain: { cut: 'half', acc: ['agb', 'start'], nac: 0 },
  tail: { cut: 'none', acc: [], nac: 1, out: 1 }, out: { cut: 'none', acc: [], nac: 1, out: 1 }, fire: { cut: 'none', acc: ['agb', 'start', 'eec', 'oil', 'fuel', 'fire', 'ign', 'sens', 'bleed'], nac: 0, inlet: 1 },
};
let dress = '', NAC_ON = true;
function setDress(id) {
  if (dress === id) return; dress = id; const d = DRESS[id]; NAC_ON = !!d.nac || id === 'chain'; setCut(d.cut); ACCS.forEach(a => { BY[a].g.visible = d.acc.includes(a); }); NAC.forEach(a => { BY[a].g.visible = !!d.nac; }); if (d.inlet) BY.inlet.g.visible = true; BY.pylon.g.visible = !!d.out;
  FLOWP.m.visible = d.cut !== 'none'; F_AIR.im.visible = CHAIN.visible = id === 'chain'; F_AIR.on = id === 'chain'; F_PWR.forEach(f => { f.on = id === 'chain'; });
  BY.fancase.g.visible = id !== 'chain' || true; renderer.shadowMap.needsUpdate = true;
}
let a1 = 0, a2 = 0, sparkT = 0;
function placeEngine(s, dt, wall) {
  a1 -= dt * s.n1 / 100 * 9; a2 -= dt * (s.n2 / 100 * 13); LEAP.comps.forEach(c => { if (c.spool) c.rot.rotation.x = c.spool === 1 ? a1 : a2; }); LEAP.SPIN.forEach(o => { o.g.rotation.x = o.spool === 1 ? a1 : a2; });
  // krummer Rotor: die Hochdruckwelle eiert (stark übertrieben)
  const e = (s.bow || 0) * 0.02; ['hpc', 'hpt', 'n2'].forEach(id => BY[id].rot.position.set(0, e * Math.cos(-a2), e * Math.sin(-a2) * -1));
  const v = clamp((s.vib - 1.2) / 8, 0, 1.2), w = wall * 47; ENG.position.set(-0.03 * (s.pul || 0), v * 0.012 * Math.sin(w) + 0.016 * (s.pul || 0) * Math.sin(w * 1.4), v * 0.012 * Math.cos(w * 0.83));
  LEAP.getFlame().opacity = s.lit ? (0.34 + 0.36 * smooth(s.egt, 300, 950)) * (0.88 + 0.12 * Math.sin(wall * 31)) * (1 - 0.7 * (s.pul || 0)) : 0;
  const g = smooth(s.egt, 480, 1120); hotM.comb.forEach(m => { m.emissiveIntensity = s.lit ? 0.1 + 0.35 * g : 0.06 * g; }); hotM.hpt.forEach(m => { m.emissiveIntensity = 0.95 * g; }); hotM.lpt.forEach(m => { m.emissiveIntensity = 0.55 * smooth(s.egt, 620, 1150); }); hotM.nozzle.forEach(m => { m.emissiveIntensity = Math.max(0.12 * smooth(s.egt, 700, 1150), 0.4 * (s.tail || 0)); });
  sparkT += dt; const fl = sparkT % 0.5 < 0.13; SPK[0].visible = s.ign && s.igB && fl && dress === 'comb' || s.ign && s.igB && fl && dress === 'all'; SPK[1].visible = s.ign && fl && !DRESS[dress].out; SPK.forEach(m => m.scale.setScalar((dress === 'all' ? 0.24 : 0.085) * (0.8 + 0.4 * Math.random())));
  SPRAY.material.opacity = s.fuel ? (s.lit ? 0.3 : 0.62) : 0; SPRAY.visible = s.fuel && DRESS[dress].cut !== 'none';
  if (FLOWP.m.visible) stepAir(dt, s);
  const blow = s.sav && s.air; F_AIR.v = blow ? 1 : 0; F_AIR.dens = 1; F_PWR.forEach(f => { f.v = blow && s.n2 < 64 ? 0.25 + s.n2 / 60 : 0; }); mChain.opacity = blow && s.n2 < 64 ? 0.9 : 0.12; M_STD.emissiveIntensity = blow ? 0.28 : 0;
  M_LOOP.emissiveIntensity = s.warn ? 1.1 + 0.5 * Math.sin(wall * 9) : s.loopA ? 0.6 : 0;
}
