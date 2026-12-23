// Die Hülle: ein Zelt aus allen Lagen ohne Schütteln. Quer liegt die Machzahl, nach oben die Höhe, in die Tiefe das Lastvielfache.
// Links ist die Haut gelb (zu langsam), rechts rot (zu schnell), am First treffen sich beide: die Coffin Corner. Mit mehr g sinkt der First.
// Das Flugzeug fliegt im Zelt an seinem Punkt. Stösst es an die Haut, schüttelt es.
const ENV = (() => {
  const G = group(scene), W = 250, H = 165, DP = 150, NM = 1, NX_ = 2, K = 0.5, ax = () => SIM.a;
  const ex = M => ((M - ax().x0) / (ax().x1 - ax().x0) - 0.5) * W, ey = ft => ((ft - ax().f0) / (ax().f1 - ax().f0) - 0.5) * H, ez = n => (0.5 - (n - NM) / (NX_ - NM)) * DP;
  const U = { uH: { value: H / 2 }, uSun: { value: SUN }, uDark: { value: 0 }, uStep: { value: 20 }, uOff: { value: 0 }, uAt: { value: 1 } };
  const NXG = 96, NZG = 26, geo = new T.BufferGeometry(), pos = new Float32Array(NXG * NZG * 3), col = new Float32Array(NXG * NZG), idx = [];
  for (let j = 0; j < NZG - 1; j++) for (let i = 0; i < NXG - 1; i++) { const a = j * NXG + i; idx.push(a, a + 1, a + NXG, a + 1, a + NXG + 1, a + NXG); }
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('aS', new T.BufferAttribute(col, 1)); geo.setIndex(idx);
  const skin = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide, extensions: { derivatives: true },
    vertexShader: 'attribute float aS; varying float vS; varying vec3 vP; void main(){ vS = aS; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uH; uniform vec3 uSun; uniform float uDark; uniform float uStep; uniform float uOff; varying float vS; varying vec3 vP;
void main(){
  if (vP.y > uH || vP.y < -uH) discard;
  vec3 n = normalize(cross(dFdx(vP), dFdy(vP))); if (n.y < 0.0) n = -n; float l = 0.72 + 0.4 * max(dot(n, uSun), 0.0);
  vec3 c = mix(vec3(0.95, 0.63, 0.07), vec3(0.88, 0.2, 0.28), smoothstep(-0.02, 0.02, vS)) * l;
  float f = (vP.y - uOff) / uStep, w = fwidth(f), g = 1.0 - smoothstep(0.0, 1.5, abs(fract(f + 0.5) - 0.5) / w);
  float hz = (vP.z / ${DP}.0 + 0.5) * 10.0, w2 = fwidth(hz), g2 = 1.0 - smoothstep(0.0, 1.4, abs(fract(hz + 0.5) - 0.5) / w2);
  float ridge = exp(-vS * vS * 3000.0);
  c = mix(c, vec3(1.0), 0.45 * max(g, g2 * 0.7) + ridge * 0.4);
  gl_FragColor = vec4(c, 0.34 + 0.2 * max(g, g2 * 0.6) + 0.25 * ridge);
}` })); skin.frustumCulled = false; skin.renderOrder = 4; G.add(skin);
  // Boden und Rückwände
  const floorT = canvasTex(1024, 640), floor = new T.Mesh(new T.PlaneGeometry(W, DP), new T.MeshBasicMaterial({ map: floorT.t, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false })); floor.rotation.x = -Math.PI / 2; floor.position.y = -H / 2; floor.renderOrder = 1; G.add(floor);
  const wall = new T.Mesh(new T.PlaneGeometry(DP, H), new T.MeshBasicMaterial({ color: '#0b2350', transparent: true, opacity: 0.1, depthWrite: false, side: T.DoubleSide })); wall.rotation.y = Math.PI / 2; wall.position.x = -W / 2; G.add(wall);
  const frame_ = tubes(2), curves = tubes(4.4), live = tubes(4), tr = tubes(3); G.add(frame_, curves, live, tr); curves.renderOrder = 6; live.renderOrder = 7; tr.renderOrder = 7;
  // Zahlen an den Achsen
  const ticks = [], TK = group(G); const tick = i => { if (ticks[i]) return ticks[i]; const c = canvasTex(256, 64); c.t.encoding = T.sRGBEncoding; const s = new T.Sprite(new T.SpriteMaterial({ map: c.t, depthTest: false, transparent: true, toneMapped: false })); s.renderOrder = 8; TK.add(s); return ticks[i] = { c, s, k: '' }; };
  const P = { ridge: V(0, 0, 0), r13: V(0, 0, 0), lo: V(0, 0, 0), hi: V(0, 0, 0), up: V(0, 0, 0), mmo: V(0, 0, 0), fl: V(0, 0, 0), aero: V(0, 0, 0), thr: V(0, 0, 0) }; let key = '', lk = '', ck = 0;
  const topM = () => ax().top.M, yOf = (s, n, M) => ey(altAt(s.a, s.m, n, M, s.cg) / FT), inY = y => clamp(y, -H / 2, H / 2);
  function curve(s, n) { const p = [], a = s.a; for (let i = 0; i <= 90; i++) { const M = lerp(a.x0, a.x1, i / 90), y = yOf(s, n, M); if (y > -H / 2 && y < H / 2) p.push(V(ex(M), y, ez(n))); } return p; }
  function build(s) {
    const a = s.a, k = [s.ac, s.m.toFixed(2), s.cg.toFixed(1), isDark(), S.show, S.show === 'ceil' ? s.isa.toFixed(0) : '', isPhone()].join(), now = performance.now(); if (k === key || now - ck < 90) return; key = k; ck = now;
    for (let j = 0; j < NZG; j++) for (let i = 0; i < NXG; i++) { const n = lerp(NM, NX_, j / (NZG - 1)), M = lerp(a.x0, a.x1, i / (NXG - 1)), o = j * NXG + i; pos[o * 3] = ex(M); pos[o * 3 + 1] = yOf(s, n, M); pos[o * 3 + 2] = ez(n); col[o] = M - a.top.M; }
    geo.attributes.position.needsUpdate = geo.attributes.aS.needsUpdate = true; U.uStep.value = ey(a.f0 + (s.ac === 'u2' ? 5000 : 5000)) - ey(a.f0); U.uOff.value = ey(a.f0);
    const dk = isDark(), ink = dk ? '#dfe9f7' : '#0e1b2c', L = [], F = [], box = (p, c, al) => F.push({ p: seg(p[0], p[1], 40), c, a: al });
    for (const [x, z] of [[-1, 1], [-1, -1], [1, 1]]) box([V(x * W / 2, -H / 2, z * DP / 2), V(x * W / 2, H / 2, z * DP / 2)], ink, x < 0 && z > 0 ? 0.8 : 0.25);
    box([V(-W / 2, -H / 2, DP / 2), V(W / 2, -H / 2, DP / 2)], ink, 0.8); box([V(W / 2, -H / 2, DP / 2), V(W / 2, -H / 2, -DP / 2)], ink, 0.8); box([V(-W / 2, -H / 2, -DP / 2), V(W / 2, -H / 2, -DP / 2)], ink, 0.25); box([V(-W / 2, -H / 2, DP / 2), V(-W / 2, -H / 2, -DP / 2)], ink, 0.25);
    const c1 = curve(s, 1), c13 = curve(s, 1.3), it = c1.findIndex(p => p.x > ex(a.top.M)); if (c1.length > 3) { L.push({ p: c1.slice(0, it + 1), c: CLO, a: 1 }, { p: c1.slice(it), c: CHI, a: 1 }); }
    if (c13.length > 3) L.push({ p: c13, c: dk ? '#ffffff' : '#0b2350', a: 0.95 });
    const rg = []; for (let i = 0; i <= 40; i++) { const n = lerp(1, 2, i / 40), y = yOf(s, n, a.top.M); if (y < H / 2 && y > -H / 2) rg.push(V(ex(a.top.M), y + 0.4, ez(n))); } if (rg.length > 2) L.push({ p: rg, c: CVI, a: 1 });
    P.ridge.set(ex(a.top.M), Math.min(H / 2, yOf(s, 1, a.top.M)) + 3, DP / 2); P.r13.set(ex(a.top.M), Math.min(H / 2, yOf(s, 1.3, a.top.M)) + 2, ez(1.3));
    if (a.mmo) { L.push({ p: seg(V(ex(a.mmo), -H / 2, DP / 2), V(ex(a.mmo), Math.min(H / 2, yOf(s, 1, a.mmo)), DP / 2), 40), c: '#b3122e', a: 0.9, dash: 16 }); P.mmo.set(ex(a.mmo), -H / 2 + 26, DP / 2); }
    if (a.flMax && S.show === 'ceil') [['fl', a.flMax * 100, '#0ea5b7'], ['aero', ceilOf(a, s.m, 1.3, s.cg) / FT, dk ? '#ffffff' : '#0b2350'], ['thr', thrCeil(a, s.m, 500, s.isa) / FT, '#e8590c']].forEach(([q, ft, c], i) => { const y = inY(ey(ft)); L.push({ p: seg(V(-W / 2, y, DP / 2), V(W / 2, y, DP / 2), 50), c, a: 0.95, dash: 30 }); P[q].set(W * [-0.38, -0.12, 0.14][i], y + 1, DP / 2); });
    tubeGeo(F, frame_.geometry); tubeGeo(L, curves.geometry);
    // Bodenraster: Machzahl quer, Querlage in die Tiefe
    { const g = floorT.g, w = 1024, h = 640; g.clearRect(0, 0, w, h); g.fillStyle = dk ? 'rgba(10,20,40,.62)' : 'rgba(255,255,255,.62)'; g.fillRect(0, 0, w, h); g.strokeStyle = dk ? 'rgba(200,220,250,.28)' : 'rgba(14,27,44,.22)'; g.lineWidth = 2; for (let M = Math.ceil(a.x0 * 10) / 10; M <= a.x1; M += 0.1) { const x = (M - a.x0) / (a.x1 - a.x0) * w; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (const b of [0, 20, 30, 40, 50, 60]) { const y = h - (nOf(b) - 1) * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } floorT.t.needsUpdate = true; }
    let i = 0; const ph = isPhone(), sz = ph ? 1.55 : 1; const put = (t, x, y, z, c) => { const q = tick(i++), kk = t + c; if (q.k !== kk) { q.k = kk; const g = q.c.g; g.clearRect(0, 0, 256, 64); g.font = `700 40px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 9; g.lineJoin = 'round'; g.strokeStyle = dk ? 'rgba(6,12,24,.85)' : 'rgba(255,255,255,.9)'; g.strokeText(t, 128, 33); g.fillStyle = c; g.fillText(t, 128, 33); q.c.t.needsUpdate = true; } q.s.visible = true; q.s.scale.set(40 * sz, 10 * sz, 1); q.s.position.set(x, y, z); };
    for (let M = Math.ceil(a.x0 * 10 + 0.01) / 10; M < a.x1 - 0.005; M += 0.1) put(mach(M, 1), ex(M), -H / 2 - 7 * sz, DP / 2, ink);
    const df = ph || s.ac === 'u2' ? 10000 : 5000; for (let f = Math.ceil((a.f0 + 100) / df) * df; f < a.f1; f += df) put(flS(f), -W / 2 - 16 * sz, ey(f), DP / 2, ink);
    for (const b of ph ? [0, 40, 60] : [0, 30, 40, 50, 60]) put(b ? b + '°' : 'level', W / 2 + 15, -H / 2 - 2, ez(nOf(b)), dk ? '#c9b8ff' : '#4a1fb0');
    for (; i < ticks.length; i++) ticks[i].s.visible = false;
  }
  return { G, K, P, show(v) { G.visible = v; }, at: (M, ft, n) => V(clamp(ex(M), -W / 2, W / 2), clamp(ey(ft), -H / 2, H / 2 + 20), ez(clamp(n, 0.85, 2.1))), draw(s) {
    build(s); const p = ENV.at(s.M, s.ft, s.n), k = [p.x.toFixed(1), p.y.toFixed(1), p.z.toFixed(1), s.side, HISTORY.length].join(); if (k === lk) return; lk = k;
    // Lote: nach links und rechts bis zur Haut, nach oben bis zum Dach, nach unten zum Boden; dazu die Kurve beim jetzigen Lastvielfachen
    const L = [], z = p.z, n = clamp(s.n, 0.85, 2), c = curve(s, n), w = window_(s.a, s.h, s.m, n, s.cg); if (Math.abs(s.n - 1) > 0.045 && c.length > 3) L.push({ p: c, c: CMG, a: 0.95 });
    if (w) { const a = V(clamp(ex(w.lo), -W / 2, W / 2), p.y, z), b = V(clamp(ex(w.hi), -W / 2, W / 2), p.y, z); if (a.x < p.x - 12) L.push({ p: seg(V(p.x - 12, p.y, z), a, 30), c: CLO, a: 1 }); if (b.x > p.x + 11) L.push({ p: seg(V(p.x + 11, p.y, z), b, 30), c: CHI, a: 1 }); P.lo.copy(a); P.hi.copy(b); }
    L.push({ p: seg(p, V(p.x, -H / 2, z), 40), c: isDark() ? '#ffffff' : '#0e1b2c', a: 0.45, dash: 22 }); tubeGeo(L, live.geometry);
    const T_ = []; for (let i = 0; i < HISTORY.length; i += 2) T_.push(ENV.at(...HISTORY[i])); if (T_.length > 2) { T_.push(p); tubeGeo([{ p: T_, c: CMG, a: 0.15, a1: 0.95 }], tr.geometry); } tr.visible = T_.length > 2;
  }, redo() { key = ''; ck = 0; lk = ''; } };
})();
themeHooks.push(() => ENV.redo());
