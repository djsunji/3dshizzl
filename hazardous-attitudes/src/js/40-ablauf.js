// Abläufe: beide Flüge einer Lage (mit der Haltung / mit dem Gegenmittel), Schreckreflex, Handlungen danach. Aus der Zeit folgen die Haltung
// der Piloten und die Lage des Flugzeugs. Dazu die Bahnen draussen, das Gewitter, der Seitenwind, die Nervenbahnen und die fünf Säulen.
const FC = {}, flyC = (sc, how) => FC[sc + how] || (FC[sc + how] = fly(sc, how));
const CRZ = flyC('crz', 'anti'); let FL = null, FO = null, FL_KEY = '';
function flight() { if (!isFl()) return FL || (FL = CRZ); const k = S.sc + S.how; if (k !== FL_KEY) { FL_KEY = k; FL = flyC(S.sc, S.how); FO = flyC(S.sc, S.how === 'haz' ? 'anti' : 'haz'); buildPaths(); } return FL; }

/* ---------- Handlungen nach dem Schreck ---------- */
const AUTO = { fly: 2.4, calm: 7, obs: 13, out: 20, lead: 27 }, BANG = 1;
const H = { start: {}, order: [], miss: 0 };
const hSt = k => (S.auto ? AUTO[k] : H.start[k]), pr_ = (k, t) => { const s = hSt(k); return s === undefined ? 0 : clamp((t - s) / TK[k].d, 0, 1); };
// Denkvermögen: fällt mit dem Knall, erholt sich langsam, nach dem Durchatmen rasch
function coolCog(t) { const c = hSt('calm'), a = cog(t - BANG, 'act'); if (c === undefined || t < c + 1) return a; const a0 = cog(c + 1 - BANG, 'act'); return Math.max(a, 1 - (1 - a0) * Math.exp(-(t - c - 1) / 4)); }
function coolAc(t) {
  const c = hSt('fly'), dv = u => clamp((u - 1.4) / 20, 0, 1), f = u => (c === undefined || u < c ? dv(u) : dv(c) * Math.exp(-(u - c) / 2)), d = f(t); let g = 0; for (let u = 0; u < Math.min(t, 120); u += 0.5) g += f(u) * 26 * 0.5;
  const r = at(CRZ, 2); r.x = 20 - (t % 200) * 0.1; r.bank = 18 * d; r.gam = 3.2 * d; r.pitch = 2.6 + 4 * d; r.vs = 4600 * d; r.ft = 35000 + g; r.ap = t < BANG; r.stk = t > BANG ? [0.3 * d, -0.4 * d] : [0, 0]; r.kt = 459 - 16 * d; const l = pr_('lead', t); r.tr = lerp(0.74, 0, l); r.nr = 0.8 - 0.5 * l; return r;
}

/* ---------- Zustand der Piloten ---------- */
const J0 = { eye: 0, neck: 0, sh: 0, arm: 0, leg: 0 }, CS = {};
const jAt = (ms, st) => Object.fromEntries(REF.map(q => [q.k, reflex(q.k, ms, st)]));
const lastSay = (F, who, t, d) => F.E.some(e => e.who === who && t >= e.t && t < e.t + d);
function crewState() {
  const a = S.ac, t = S.t, c = Object.assign(CS, { fly: 0, ap: !!a.ap, stk: a.stk || [0, 0], att: null, mood: 0, good: 0, talk: null, j: J0, calm: 0, brain: 1, beat: 1, act: 0 });
  if (isFl()) {
    const D = FL.P.dec, d = D === undefined ? -1 : t - D; c.att = S.mode === 'att' ? S.sc : null; if (lastSay(FL, 'Co-pilot', t, 3)) c.talk = 1; else if (lastSay(FL, 'Captain', t, 2.4)) c.talk = 0;
    if (S.mode === 'att') { const th = FL.P.th; if (th !== undefined && t > th) { const u = smooth(t - th, 0, 1.2); if (S.how === 'haz') c.mood = u; else c.good = u; } if (S.sc === 'imp') { if (S.how === 'haz' && FL.P.off !== undefined) c.act = smooth(t, FL.P.off - 1.2, FL.P.off - 0.2) * (1 - smooth(t, FL.P.off + 2, FL.P.off + 3)); if (d > 0 && d < 2) c.j = jAt(d * 1000, 'calm'); } }
    else if (d >= 0) { c.j = jAt(d * 1000, 'tense'); c.brain = S.how === 'haz' ? cog(d, 'act') : cog(d, 'brief'); c.beat = 1 + 0.5 * Math.exp(-d / 30); }
  } else if (S.mode === 'ms') { const ms = msOf(t); c.ap = true; c.j = jAt(ms, S.amp); c.brain = ms < 0 ? 1 : lerp(0.45, 1, smooth(ms, 480, 5000)); c.beat = ms > 0 ? 1 + 0.4 * AMP[S.amp] * smooth(ms, 300, 1500) : 1; }
  else if (S.mode === 'cool') { const f = hSt('fly'), on = f !== undefined && t >= f; c.ap = t < BANG; c.fly = on || t < BANG ? 0 : null; c.j = t >= BANG ? jAt((t - BANG) * 1000, 'tense') : J0; c.brain = coolCog(t); c.beat = 1 + 0.5 * (1 - c.brain) * 1.4; const q = pr_('calm', t); c.calm = Math.sin(q * Math.PI); if (t >= BANG + 1.5 && !(q > 0)) c.j = Object.assign({}, c.j, { sh: Math.max(c.j.sh, 0.5) }); else if (q > 0 && q < 1) c.j = Object.assign({}, c.j, { sh: 0.5 * (1 - smooth(q, 0, 0.6)) }); if (pr_('obs', t) > 0 && pr_('obs', t) < 1) c.talk = 1; if (pr_('out', t) > 0 && pr_('out', t) < 1) c.talk = 0; const l = pr_('lead', t); if (l > 0) c.act = Math.sin(Math.min(1, l) * Math.PI) > 0.2 ? 1 : 0; }
  else if (S.mode === 'who') { c.ap = true; c.talk = 0; if (WH.done) c.good = 1; else if (WH.cs) { c.att = WH.cs.k; c.mood = WH.half ? 1 : 0; } }
  else c.ap = true;
  return c;
}

/* ---------- Dauer, Lage ---------- */
const flEnd = () => (isFl() ? flight().end : S.mode === 'ms' ? MST : S.mode === 'cool' ? (S.auto ? 40 : 1e6) : 600);
function acUpdate() { flight(); S.t = clamp(S.t, 0, flEnd()); if (isFl()) S.ac = at(FL, S.t); else if (S.mode === 'cool') S.ac = coolAc(S.t); else { const r = at(CRZ, 2); r.x = 24 - (S.t % 300) * 0.05; r.ap = true; S.ac = r; } }

/* ---------- Bahnen draussen ---------- */
const PATH = tubes(4.5), PREF = tubes(3.4), CURT = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide })); PATH.renderOrder = 8; PREF.renderOrder = 7; CURT.renderOrder = 3; CURT.frustumCulled = false; CURT.raycast = () => {}; scene.add(PATH, PREF, CURT);
const howC = h => (h === 'haz' ? CBAD : COK), ptOf = r => V(r.x, Math.max(Y(r.ft), FLOOR) + GH, r.z);
function buildPaths() {
  const D = FL.P.dec, st = Math.max(2, Math.round(FL.S.length / 500)), pts = (F, f) => { const L = F.S.filter(f); return L.filter((_, i) => i % st === 0 || i === L.length - 1).map(ptOf); }, run = [{ c: CPRE, p: pts(FL, r => r.t <= D + 0.2) }, { c: howC(S.how), p: pts(FL, r => r.t >= D) }], o = pts(FO, r => r.t >= D);
  tubeGeo(run.filter(l => l.p.length > 1), PATH.geometry); let L = 0; for (let i = 1; i < o.length; i++) L += o[i].distanceTo(o[i - 1]); tubeGeo([{ p: o, c: howC(FO.how), a: 0.95, dash: clamp(Math.round(L / 0.22), 14, 60) }], PREF.geometry);
  const pos = [], col = [], c = new T.Color(), hi = PHS() === 'crz'; for (const l of run) { c.set(l.c); for (let i = 1; i < l.p.length; i++) { const a = l.p[i - 1], b = l.p[i], g = q => (hi ? Y(35000) : Math.max(hAt(q.x, q.z), 0)), q = [[a.x, a.y, a.z], [b.x, b.y, b.z], [b.x, g(b), b.z], [a.x, a.y, a.z], [b.x, g(b), b.z], [a.x, g(a), a.z]]; for (const p of q) { pos.push(...p); col.push(c.r, c.g, c.b); } } }
  CURT.geometry.dispose(); CURT.geometry = new T.BufferGeometry(); CURT.geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); CURT.geometry.setAttribute('color', new T.Float32BufferAttribute(col, 3));
}
function showPaths() { const on = isFl() && !inCab(S.view) && !S.quiz && S.view !== 'chase'; PATH.visible = CURT.visible = PREF.visible = on; }

/* ---------- Gewitter über dem Endanflug: Volumenwolke, darunter Regen ---------- */
const CBU = { uOp: { value: 0.97 }, uDark: { value: 0 }, uSun: { value: SUN.clone() } }; themeHooks.push(d => { CBU.uDark.value = d ? 1 : 0; });
const CBY = Y(THR_FT + 2700); let CBG = null;
function makeStorm() {
  const R = rnd(37), L = [], g = group(scene, [STORM.x, CBY, STORM.z]);
  for (let k = 0; k < 16; k++) { const a = R() * TAU, d = 1.9 * Math.sqrt(R()); L.push([Math.cos(a) * d, 0.35 + R() * 0.35, Math.sin(a) * d, 0.95 + R() * 0.4, 0.5, 0.95 + R() * 0.4, 0.06 + R() * 0.1, 0]); }
  for (let k = 0; k < 40; k++) { const u = k / 39, a = R() * TAU, w = 1.75 - 0.75 * u, d = w * Math.sqrt(R()), r = 0.85 - 0.2 * u + R() * 0.35; L.push([Math.cos(a) * d + u * 0.7, 0.7 + u * 6.2, Math.sin(a) * d, r, r, r, clamp(0.2 + 0.75 * u, 0, 1), 0]); }
  for (let k = 0; k < 26; k++) { const a = R() * TAU, d = 3.7 * Math.sqrt(R()); L.push([Math.cos(a) * d + 1.4, 7.2 + R() * 0.35, Math.sin(a) * d * 0.8, 1.15, 0.34, 1.05, 0.85 + R() * 0.15, 0]); }
  const coarse = matchMedia('(pointer: coarse)').matches, v = makeVolumenWolke(T, L, { renderer, uniforms: CBU, steps: coarse ? 56 : 96, density: 7 });
  if (v) { const bb = (v.mesh.geometry.computeBoundingBox(), v.mesh.geometry.boundingBox.clone().expandByScalar(0.05)), inv = new T.Matrix4(), cp = V(0, 0, 0); v.mesh.renderOrder = 4; v.mesh.raycast = () => {}; v.mesh.onBeforeRender = (r, s, cam) => { inv.copy(v.mesh.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv); v.material.side = bb.containsPoint(cp) ? T.BackSide : T.FrontSide; }; g.add(v.mesh); }
  else { const W = makePuffWolken(T, { renderOrder: 4 }); W.set(L.map(b => [b[0], b[1], b[2], b[3] * 0.8, b[6]])); g.add(W.mesh); }
  // Regenvorhang: senkrechte Streifen, zum Rand und nach oben weich
  const h = CBY - Y(THR_FT) + 0.75, m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uT: { value: 0 }, uC: { value: new T.Color('#5b6b80') } }, vertexShader: 'varying vec2 vU; varying vec3 vN; varying vec3 vP; void main(){ vU = uv; vN = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform float uT; uniform vec3 uC; varying vec2 vU; varying vec3 vN; varying vec3 vP; float h(vec2 p){ return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1.)), f.x), f.y); } void main(){ float e = abs(dot(normalize(vN), normalize(vP))); float s = .55 + .45 * n(vec2(vU.x * 90., vU.y * 1.6 + uT * .5)) * (.6 + .4 * n(vec2(vU.x * 24., uT * .1))); gl_FragColor = vec4(uC, .42 * s * smoothstep(.02, .75, e) * smoothstep(1., .82, vU.y) * (.55 + .45 * smoothstep(0., .3, vU.y))); }' });
  for (const r of [1.15, 1.7, 2.05]) { const q = mesh(new T.CylinderGeometry(r, r * 1.08, h, 72, 1, true), m, g, [0, -h / 2 + 0.75, 0]); q.renderOrder = 3; q.raycast = () => {}; } g.userData.m = m; return g;
}
const stormOn = () => S.mode === 'att' && S.sc === 'inv' && !S.quiz;

/* ---------- Seitenwind über der Piste: wandernde Lichtstreifen von Süden nach Norden ---------- */
const WIND = flowTubes(2.6, 0.9); WIND.renderOrder = 6; scene.add(WIND);
{ const L = [], R = rnd(5); for (let i = 0; i < 30; i++) { const x = -0.9 + 5.4 * R(), y0 = Y(THR_FT) + 0.03 + 0.2 * R() * (0.35 + Math.max(0, x) * 0.3), p = []; for (let k = 0; k <= 24; k++) { const z = 0.75 - k / 24 * 1.5; p.push(V(x + 0.012 * Math.sin(z * 9 + i), y0 + 0.008 * Math.sin(z * 6 + i * 2), z)); } L.push({ p, c: '#eaf6ff', a: 0.9, dash: 3 }); } tubeGeo(L, WIND.geometry); }
const windOn = () => S.mode === 'att' && S.sc === 'macho' && !inCab(S.view) && !S.quiz;

/* ---------- Schreckreflex: Schallwelle, kurzer Weg (Reflex) und langer Weg (Denken) im Captain ---------- */
const NV = (() => {
  const RC = '#ff5a2a', TC = '#37a0ff', all = [], u = CAP.userData, sp = canvasTex(64, 64), g = sp.g.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); sp.g.fillStyle = g; sp.g.fillRect(0, 0, 64, 64); sp.t.needsUpdate = true;
  const sprite = (par, c, s) => { const m = new T.Sprite(new T.SpriteMaterial({ map: sp.t, color: new T.Color(c), transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending })); m.scale.setScalar(s); m.renderOrder = 22; m.raycast = () => {}; par.add(m); all.push(m); return m; };
  const seg = (par, pts, t0, t1, c) => { const cv_ = new T.CatmullRomCurve3(pts.map(p => V(...p))), m = mesh(new T.TubeGeometry(cv_, 26, 0.0021, 6, false), new T.MeshBasicMaterial({ color: new T.Color(c), transparent: true, opacity: 0.55, depthTest: false, depthWrite: false }), par); m.renderOrder = 21; m.raycast = () => {}; all.push(m); return { cv: cv_, t0, t1, m, dots: [0, 1, 2, 3].map(k => sprite(par, k ? c : '#fff2d8', 0.05 - k * 0.008)) }; };
  const E_ = [-0.014, 0.093, -0.085], B = [0, 0.07, 0], SEG = [seg(u.hd, [E_, [-0.01, 0.085, -0.045], B], 0, 10, RC), seg(u.hd, [B, [0.035, 0.085, -0.016], [0.078, 0.108, -0.032]], 10, LAT.eye, RC), seg(u.hd, [B, [0.035, 0.085, 0.016], [0.078, 0.108, 0.032]], 10, LAT.eye, RC),
    seg(u.up, [[0.07, 0.83, 0], [0.045, 0.76, 0], [-0.02, 0.66, 0], [-0.055, 0.5, 0], [-0.05, 0.3, 0], [-0.03, 0.12, 0]], 10, 190, RC), seg(u.hd, [B, [0.012, 0.112, -0.012], [-0.012, 0.15, -0.05]], 60, 230, TC), seg(u.hd, [[-0.012, 0.15, -0.05], [0.02, 0.19, -0.03], [0.075, 0.165, -0.02]], 230, THINK, TC)];
  for (const s of [-1, 1]) { const a = u.arms[s < 0 ? 0 : 1], l = u.legs[s < 0 ? 0 : 1]; SEG.push(seg(u.up, [[-0.035, 0.63, 0], [-0.01, 0.64, 0.1 * s], [0.01, 0.61, 0.2 * s]], 55, LAT.sh, RC), seg(a.tw, [[0, 0, 0], [0.008, -0.13, 0], [0, -0.27, 0]], LAT.sh, LAT.arm - 15, RC), seg(a.el, [[0, 0, 0], [0.12, 0.004, 0], [0.24, 0, 0]], LAT.arm - 15, LAT.arm + 25, RC), seg(l.hip, [[0, 0, 0], [0.2, 0, 0], [0.4, 0, 0]], 190, LAT.leg, RC)); }
  const MUS = [['eye', u.hd, [0.085, 0.108, -0.032], 0.07], ['eye', u.hd, [0.085, 0.108, 0.032], 0.07], ['neck', u.up, [0.0, 0.72, 0], 0.2], ['sh', u.up, [0.0, 0.63, -0.17], 0.22], ['sh', u.up, [0.0, 0.63, 0.17], 0.22], ...[0, 1].map(k => ['arm', u.arms[k].tw, [0.02, -0.18, 0], 0.2]), ...[0, 1].map(k => ['leg', u.legs[k].hip, [0.24, 0.02, 0], 0.26])].map(([k, par, p, s]) => { const m = sprite(par, RC, s); m.position.set(...p); return { k, m }; });
  const HEAD_ = sprite(u.hd, TC, 0.2); HEAD_.position.set(0.05, 0.15, 0);
  const waves = [0, 1, 2].map(() => { const m = mesh(new T.SphereGeometry(1, 48, 32), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uA: { value: 0 } }, vertexShader: 'varying float f; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); f = 1. - abs(dot(normalize(normalMatrix * normal), normalize(-p.xyz))); gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform float uA; varying float f; void main(){ gl_FragColor = vec4(1., .82, .45, uA * (.08 + .92 * pow(f, 2.5))); }' }), ACF); m.position.copy(P0(3.2, 4.7, 4.2)); m.renderOrder = 20; m.raycast = () => {}; return m; });
  const D0 = 4.75;                                                         // Abstand der Schallquelle vom linken Ohr des Captains
  function step(ms, on, wave) {
    all.forEach(o => { o.visible = on; }); waves.forEach((w, i) => { const r = D0 * (1 + (ms - i * 22) / 95); w.visible = wave && r > 0.2 && r < 9; if (w.visible) { w.scale.setScalar(r); w.material.uniforms.uA.value = 0.5 * (1 - i * 0.25) * clamp((9 - r) / 5, 0, 1); } }); if (!on) return;
    for (const q of SEG) { const live = ms >= q.t0; q.m.material.opacity = live ? 0.62 : 0.16; q.dots.forEach((d, k) => { const v = (ms - q.t0) / (q.t1 - q.t0) - k * 0.09; d.visible = v >= 0 && v <= 1; if (d.visible) d.position.copy(q.cv.getPoint(v)); }); }
    MUS.forEach(q => { q.m.material.opacity = 0.75 * clamp(reflex(q.k, ms, S.amp), 0, 1); q.m.visible = q.m.material.opacity > 0.01; }); HEAD_.material.opacity = 0.7 * smooth(ms, 330, THINK); HEAD_.visible = ms > 330;
  }
  return { step, SEG };
})();

/* ---------- Selbsttest: fünf gläserne Säulen ---------- */
const colScene = new T.Scene(), COLS = (() => {
  const h = new T.HemisphereLight(0xffffff, 0x9fb0c6, 0.3), k = new T.DirectionalLight(0xffffff, 0.45); k.position.set(5, 12, 9); colScene.add(h, k); const base = mesh(new T.CylinderGeometry(6, 6.1, 0.3, 96), mStd('#b9c7d8', { roughness: 0.9, metalness: 0 }), colScene, [0, -0.15, 0.1]), geo = new T.CylinderGeometry(0.62, 0.62, 1, 48), cur = AKEYS.map(() => 0);
  const L = AKEYS.map((q, i) => { const x = (i - 2) * 2.25, z = 0.5 - 0.12 * (i - 2) * (i - 2), g = group(colScene, [x, 0, z]), tube = mesh(new T.CylinderGeometry(0.72, 0.72, 5, 48, 1, true), new T.MeshStandardMaterial({ color: '#cfe2f7', transparent: true, opacity: 0.22, roughness: 0.1, metalness: 0.1, side: T.DoubleSide, depthWrite: false }), g, [0, 2.5, 0]); tube.renderOrder = 3; const m = mesh(geo, mStd(ATT[q].c, { roughness: 0.35, metalness: 0.05, emissive: new T.Color(ATT[q].c), emissiveIntensity: 0.08 }), g);
    const K = canvasTex(512, 128), s = new T.Sprite(new T.SpriteMaterial({ map: K.t, transparent: true, depthTest: false })); s.scale.set(2.3, 0.575, 1); s.position.set(0, 5.45, 0); s.renderOrder = 6; g.add(s); return { m, K, s, q }; });
  base.scale.z = 0.36;
  function text(d) { L.forEach(o => { const g = o.K.g; g.clearRect(0, 0, 512, 128); g.font = '700 58px Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = d ? '#eaf1fb' : '#0e1b2c'; g.fillText(ATT[o.q].n, 256, 64); o.K.t.needsUpdate = true; }); base.material.color.set(d ? '#22304a' : '#b9c7d8'); colScene.background = new T.Color(d ? '#0b1426' : '#e3ebf5'); }
  themeHooks.push(text); text(false); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => text(isDark()));
  colScene.traverse(o => { if (o.material && o.material.envMapIntensity !== undefined) o.material.envMapIntensity = 0.45; });
  function step(dt) { colScene.environment = scene.environment; const n = profile(ME.ans); L.forEach((o, i) => { const v = Math.max(0.02, n[o.q] / 10 * 5 * 1.6); cur[i] += (Math.min(4.95, v) - cur[i]) * Math.min(1, dt * 5); o.m.scale.y = cur[i]; o.m.position.y = cur[i] / 2; }); }
  return { step };
})();
