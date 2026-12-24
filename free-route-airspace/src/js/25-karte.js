// Die Karte: Platte mit Bergen, darüber eine Leinwand mit Grenzen und Farben der Staaten. Darüber die Lufträume als Körper
// (Boden je Staat auf seiner Untergrenze, Wände an den Rändern), die militärischen Gebiete und der Wind.
const TL = new T.TextureLoader(), texLoad = [];
function loadTex(u) { const t = TL.load(u, () => { dirty = true; texLoad.forEach(f => f(t)); }, undefined, () => console.warn('Bild fehlt', u)); t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.anisotropy = 8; return t; }
const TEX = { col: loadTex('karte.webp'), h: loadTex('karte-hoehe.webp') };
const PLW = COARSE ? 2048 : 3072, PLH = Math.round(PLW * FR.NW / FR.XW), inkTex = canvasTex(PLW, PLH), PX_ = x => (x / FR.XW + 1) / 2 * PLW, PY_ = n => (1 - n / FR.NW) / 2 * PLH;
inkTex.t.premultiplyAlpha = true;
const PU = { uCol: { value: TEX.col }, uH: { value: TEX.h }, uInk: { value: inkTex.t }, uLift: { value: 0 }, uDark: { value: 0 } };
const plate = new T.Mesh(new T.PlaneGeometry(MW, MH, COARSE ? 260 : 420, COARSE ? 206 : 332).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: PU,
  vertexShader: `uniform sampler2D uH; uniform float uLift; varying vec2 vUv; void main(){ vUv = uv; float r = texture2D(uH, uv).r; vec3 q = position; q.y = r * r * 4.8 * ${TK.toFixed(2)} * uLift; gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.0); }`,
  fragmentShader: `uniform sampler2D uCol, uH, uInk; uniform float uDark; varying vec2 vUv;
void main(){ vec3 c = texture2D(uCol, vUv).rgb; float w = texture2D(uH, vUv).g; c = pow(c, vec3(mix(0.72, 0.6, w))) * 1.05; c = mix(c, c * 0.82 + vec3(0.03, 0.09, 0.15), w); c = mix(vec3(dot(c, vec3(0.33))), c, 0.8); c *= mix(1.0, 0.5, uDark);
  vec4 k = texture2D(uInk, vUv); c = c * (1.0 - k.a) + k.rgb; float e = min(min(vUv.x, 1.0 - vUv.x) * 1.26, min(vUv.y, 1.0 - vUv.y)); gl_FragColor = vec4(mix(mix(vec3(0.93), vec3(0.4, 0.5, 0.65), uDark), c, smoothstep(0.002, 0.004, e)), 1.0); }` }));
scene.add(plate); mesh(new T.BoxGeometry(MW, 3, MH), new T.MeshBasicMaterial({ color: 0x24344a }), scene, [0, -1.56, 0]);
const yrOk = k => !FR.C[k][4] ? S.yr >= 2026 : FR.C[k][4] <= S.yr, CONT = k => FR.OPEN.includes(k);
const routeStates = () => { const s = new Set(); if (S.mode !== 'compare') return s; for (const o of [S.show !== 'fra' && AWY, S.show !== 'awy' && FRE]) if (o) for (const q of o.R) if (q.k) s.add(q.k); return s; };
let inkKey = '';
function drawPlate() {
  const rs = [...routeStates()].sort(), key = [S.mode, S.yr, S.sel, isDark(), rs.join(''), hid()].join(); if (key === inkKey) return; inkKey = key; const g = inkTex.g, d = isDark(), u = PLW / 2048; g.clearRect(0, 0, PLW, PLH);
  for (const k in FR.C) {
    const c = FR.GRP[FR.C[k][1]][1], e = S.mode === 'europe', on = e ? yrOk(k) : S.mode === 'plan' ? FR.SEE.includes(k) : S.mode === 'compare' && rs.includes(k); g.beginPath(); FR.RING[k].forEach(r => { r.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](PX_(p[0]), PY_(p[1]))); g.closePath(); });
    if (on) { g.globalAlpha = e ? (S.sel ? (S.sel === k ? 0.62 : 0.26) : S.vol === 'none' ? (d ? 0.5 : 0.52) : 0.4) : S.mode === 'plan' ? 0.5 : 0.36; g.fillStyle = c; g.fill('evenodd'); g.globalAlpha = 1; } else if (e) { g.globalAlpha = 0.28; g.fillStyle = d ? '#0b1426' : '#dfe7f1'; g.fill('evenodd'); g.globalAlpha = 1; }
  }
  g.lineJoin = 'round'; const ln = (p, c, w, a) => { g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](PX_(q[0]), PY_(q[1]))); g.strokeStyle = c; g.lineWidth = w * u; g.globalAlpha = a; g.stroke(); g.globalAlpha = 1; };
  for (const a of FR.ARC) ln(a.p, d ? '#c9d8ee' : '#ffffff', 2.2, 0.75);
  if (S.mode === 'europe' && S.sel) for (const r of FR.RING[S.sel]) ln([...r, r[0]], '#ffffff', 6, 1);
  inkTex.t.needsUpdate = true; dirty = true;
}

/* ---------- Lufträume als Körper ---------- */
const RAUM = group(scene), VOLG = group(RAUM), WALLS = {}, FLOORS = {};
const volMat = (c, a) => new T.MeshBasicMaterial({ color: new T.Color(c), transparent: true, opacity: a, side: T.DoubleSide, depthWrite: false });
for (const k in FR.C) { const g = new T.BufferGeometry(), sh = FR.RING[k].map(r => new T.Shape(r.map(p => new T.Vector2(X3(p[0]), -Z3(p[1]))))), sg = new T.ShapeGeometry(sh); sg.rotateX(-Math.PI / 2); g.dispose(); const m = new T.Mesh(sg, volMat(FR.GRP[FR.C[k][1]][1], 0.2)); m.position.y = YF(FR.floorOf(k)); m.renderOrder = 3; m.frustumCulled = false; m.visible = false; VOLG.add(m); FLOORS[k] = m; }
const wallM = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.2, side: T.DoubleSide, depthWrite: false })), stepM = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.5, side: T.DoubleSide, depthWrite: false })), volL = tubes(1.8); wallM.renderOrder = 4; stepM.renderOrder = 4; volL.renderOrder = 5; for (const m of [wallM, stepM]) m.frustumCulled = false; VOLG.add(wallM, stepM, volL);
let volKey = '';
function volSet() { if (S.mode === 'plan') return FR.SEE; if (S.mode === 'europe') return S.vol === 'see' ? FR.SEE : S.vol === 'all' ? FR.OPEN.filter(yrOk) : S.sel && S.vol !== 'none' ? [S.sel] : []; if (S.mode === 'compare') return [...routeStates()].filter(k => FR.OPEN.includes(k)); return []; }
function updVol() {
  const set = volSet(), key = S.mode + set.join(); if (key === volKey) return; volKey = key; const on = new Set(set), cmp = S.mode === 'compare';
  for (const k in FLOORS) { FLOORS[k].visible = on.has(k); FLOORS[k].material.opacity = cmp ? 0.1 : S.mode === 'plan' ? 0.2 : 0.3; }
  const W = { pos: [], col: [], idx: [] }, Q = { pos: [], col: [], idx: [] }, L = [], c = new T.Color(), quad = (B, a, b, f0, f1, k) => { const i = B.pos.length / 3; c.set(FR.GRP[FR.C[k][1]][1]); for (const [p, f] of [[a, f0], [b, f0], [b, f1], [a, f1]]) { B.pos.push(X3(p[0]), YF(f), Z3(p[1])); B.col.push(c.r, c.g, c.b); } B.idx.push(i, i + 1, i + 2, i, i + 2, i + 3); };
  for (const a of FR.ARC) { const l = on.has(a.l), r = on.has(a.r); if (!l && !r) continue; const k = l ? a.l : a.r, f = FR.floorOf(k);
    if (l && r) { const g = FR.floorOf(a.r), lo = Math.min(f, g), hi = Math.max(f, g), kk = f < g ? a.l : a.r; if (hi > lo) for (let i = 1; i < a.p.length; i++) quad(Q, a.p[i - 1], a.p[i], lo, hi, kk); L.push({ p: a.p.map(p => V(X3(p[0]), YF(hi), Z3(p[1]))), c: '#ffffff', a: cmp ? 0.35 : 0.7 }); }
    else { if (!cmp) for (let i = 1; i < a.p.length; i++) quad(W, a.p[i - 1], a.p[i], f, TOPF, k); L.push({ p: a.p.map(p => V(X3(p[0]), YF(f), Z3(p[1]))), c: FR.GRP[FR.C[k][1]][1], a: cmp ? 0.4 : 0.95 }); if (!cmp) L.push({ p: a.p.map(p => V(X3(p[0]), YF(TOPF), Z3(p[1]))), c: FR.GRP[FR.C[k][1]][1], a: 0.55 }); } }
  for (const [m, B] of [[wallM, W], [stepM, Q]]) { m.geometry.dispose(); m.geometry = new T.BufferGeometry(); m.geometry.setAttribute('position', new T.Float32BufferAttribute(B.pos, 3)); m.geometry.setAttribute('color', new T.Float32BufferAttribute(B.col, 3)); m.geometry.setIndex(B.idx); m.visible = B.idx.length > 0; }
  volL.visible = L.length > 0; if (L.length) tubeGeo(L, volL.geometry);
}

/* ---------- Militärische Gebiete mit Pufferzone ---------- */
const TRAG = {}; for (const t of FR.TRA) {
  const g = group(RAUM), lo = YF(t.b), hi = YF(Math.min(t.t, TOPF)), n = t.P.length, pos = [], idx = []; t.P.forEach(p => pos.push(X3(p[0]), lo, Z3(p[1]), X3(p[0]), hi, Z3(p[1]))); for (let i = 0; i < n; i++) { const a = i * 2, b = (i + 1) % n * 2; idx.push(a, b, b + 1, a, b + 1, a + 1); } for (let i = 1; i < n - 1; i++) idx.push(1, i * 2 + 1, i * 2 + 3, 0, i * 2 + 2, i * 2);
  const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); b.setIndex(idx); const m = new T.Mesh(b, volMat(COL.tra, 0.3)); m.renderOrder = 7; g.add(m);
  const l = tubes(2.4), P = f => t.P.map(p => V(X3(p[0]), f, Z3(p[1]))), F = f => t.F.map(p => V(X3(p[0]), f, Z3(p[1]))); tubeGeo([{ p: P(lo), c: COL.tra, closed: true }, { p: P(hi), c: COL.tra, closed: true }, ...t.P.map(p => ({ p: [V(X3(p[0]), lo, Z3(p[1])), V(X3(p[0]), hi, Z3(p[1]))], c: COL.tra })), { p: F(lo), c: '#ff9f1a', closed: true, dash: 40 }, { p: F(hi), c: '#ff9f1a', closed: true, dash: 40 }], l.geometry); l.renderOrder = 8; g.add(l); TRAG[t.id] = g;
}
const traOn = () => S.mode === 'plan' ? FR.TASK[S.task].on : S.mode === 'compare' && S.on ? S.on.split('+') : [];
function updTra() { const o = traOn(); for (const k in TRAG) TRAG[k].visible = o.includes(k); }

/* ---------- Wind auf der Reisefläche ---------- */
const WINDM = flowTubes(2.6, 0.9); WINDM.visible = false; WINDM.renderOrder = 9; RAUM.add(WINDM); let windDone = false;
const ktC = [[0, '#7fb2e5'], [50, '#38a5ee'], [80, '#22b8a0'], [105, '#f2c516'], [130, '#f08a24']];
function ktCol(k, o) { let i = 0; while (i < ktC.length - 2 && ktC[i + 1][0] < k) i++; return o.set(ktC[i][1]).lerp(new T.Color(ktC[i + 1][1]), clamp((k - ktC[i][0]) / (ktC[i + 1][0] - ktC[i][0]), 0, 1)); }
function updWind() {
  WINDM.visible = S.mode === 'compare' && S.w === 'jet'; if (!WINDM.visible || windDone) return; windDone = true; const L = [];
  for (let o = -1080; o <= 1080; o += 135) { let x = -2250; const p = [], cs = [], al = []; let a = (o + 1080) * 0.0137; while (x < 2250) { const n = FR.jetN(x) + o; if (Math.abs(n) < 1800) { p.push(V(X3(x), YF(350), Z3(n))); const w = FR.wind('jet', x, n, 350), k = Math.hypot(w[0], w[1]); cs.push(ktCol(k, new T.Color())); al.push(a); } x += 60; a += 0.2; } if (p.length > 2) L.push({ p, c: '#fff', cs, al, a: 0.75 }); } tubeGeo(L, WINDM.geometry);
}
