// Strecken, Flugplätze, gesperrtes Gebiet, Griffe der eigenen Strecke, Boeing 787-9 und Winddreieck am Flugzeug.
const COL = { gc: '#ffffff', mtt: '#2bea8f', ret: '#4cc4ff', alt: '#ffc233', one: '#b98cff', old: '#ffc233', own: '#ff6fae', A: '#ffffff', B: '#ffc233', C: '#4cc4ff' };
const TN = { gc: 'Great circle', mtt: 'Fastest track', ret: 'Way back', alt: 'Second valley', one: 'One heading', old: 'Old track', own: 'Your track' };
const TUB = { bg: tubes(7.5), fg: tubes(4), ds: tubes(3) }; TUB.bg.renderOrder = 10; TUB.ds.renderOrder = 11; TUB.fg.renderOrder = 12; Object.values(TUB).forEach(m => GLOBE.add(m));
let TR = [], trKey = '';
const retF = () => MT.frameOf({ rt: S.rt, dir: 1 - S.dir });
// Welche Strecken sind im Bild? { k, f, b, F } mit F = abgeflogene Strecke
function listTracks() {
  const r = MT.solve(O()), L = []; if (S.quiz && S.quiz.abc) return S.quiz.abc.map((b, i) => { const k = 'ABC'[i]; return { k, n: 'Track ' + k, f: r.f, b, F: MT.fly(r.o, r.f, b) }; }); if (S.quiz && !QZ.answered && S.quiz.type === 'numbers') return [];
  const add = (k, f, b, F) => L.push({ k, n: TN[k], f, b, F });
  if (S.mode === 'fly') { add('gc', r.f, MT.gcB(), r.gc); if (S.rev) add('mtt', r.f, r.b, r.mtt); const b = MT.spline(S.H); add('own', r.f, b, MT.fly(r.o, r.f, b)); return L; }
  if (S.gc) add('gc', r.f, MT.gcB(), r.gc); if (S.mtt) add('mtt', r.f, r.b, r.mtt);
  if (S.ret) { const q = MT.solve(O({ dir: 1 - S.dir })); add('ret', q.f, q.b, q.mtt); }
  if (S.alt) { const q = MT.solveAlt(O()); if (q) add('alt', r.f, q.b, q.fl); }
  if (S.one) { const q = MT.solveOne(O()); add('one', r.f, q.b, q.fl); }
  if (S.old && S.old !== S.day) { const q = MT.solve(O({ day: S.old, zone: false })); add('old', r.f, q.b, MT.fly(r.o, r.f, q.b)); }
  return L;
}
const trackKey = () => [S.mode, S.day, S.rt, S.dir, S.fl, S.tas, S.wk.toFixed(2), S.zone, S.gc, S.mtt, S.ret, S.alt, S.one, S.old, S.mode === 'fly' ? S.H.map(x => x.toFixed(4)).join() + S.rev : '', S.quiz ? S.quiz.id + QZ.answered : ''].join();
const longest = () => TR.length ? TR.reduce((a, t) => Math.max(a, t.F.h), 0.1) : MT.solve(O()).mtt.h;
function updTracks() {
  const k = trackKey(); if (k === trKey) return; trKey = k; TR = listTracks(); const bg = [], fg = [], ds = [];
  for (const t of TR) { const n = t.b.length - 1, flip = t.k === 'ret', P = t.b.map((b, i) => { const a = i / n * t.f.L; return up3(t.f.at(a, b), flip ? (S.mode === 'val' ? hAt(t.f.L - a, -b) : HT) : hAt(a, b)); }); bg.push({ p: P, c: '#06101f', a: 0.55 }); if (t.k === 'gc' || t.k === 'old') ds.push({ p: P, c: COL[t.k], a: 0.95, dash: 70 }); else fg.push({ p: P, c: COL[t.k] }); }
  TUB.bg.geometry = tubeGeo(bg, TUB.bg.geometry); TUB.fg.geometry = tubeGeo(fg, TUB.fg.geometry); TUB.ds.geometry = tubeGeo(ds, TUB.ds.geometry); placeZone(); placePins(); S.t = Math.min(S.t, longest());
}
const trk = k => TR.find(t => t.k === k), lead = () => trk('own') || trk('mtt') || trk('gc') || TR[0];

/* ---------- Flugplätze ---------- */
const PIN = [0, 1].map(() => { const g = group(GLOBE); mesh(new T.CylinderGeometry(1, 1, 0.5, 24), new T.MeshBasicMaterial({ color: '#ffffff' }), g).renderOrder = 13; mesh(new T.CylinderGeometry(0.62, 0.62, 0.7, 24), new T.MeshBasicMaterial({ color: '#0b2350' }), g).renderOrder = 14; return g; });
function placePins() { [portA(), portB()].forEach((p, i) => { PIN[i].position.copy(P3(p[1], p[2], S.mode === 'val' ? hAt(i ? FR.L : 0, 0) : 1)); PIN[i].quaternion.setFromUnitVectors(V(0, 1, 0), PIN[i].position.clone().normalize()); }); }

/* ---------- Gesperrtes Gebiet: schraffierte Kappe ---------- */
const ZONE = new T.Mesh(new T.CircleGeometry(1, 64), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uR: { value: 0.1 }, uH: { value: RE + 1.6 } },
  vertexShader: 'uniform float uR; uniform float uH; varying vec2 vP; void main(){ vP = position.xy; float r = length(position.xy) * uR; vec3 p = vec3(position.xy * uR, 0.0); p = length(position.xy) > 0.0 ? vec3(normalize(position.xy) * sin(r), cos(r)) : vec3(0.0, 0.0, 1.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(p * uH, 1.0); }',
  fragmentShader: 'varying vec2 vP; void main(){ float r = length(vP), h = step(0.5, fract((vP.x + vP.y) * 5.0)); float a = 0.34 + 0.22 * h; if (r > 0.94) a = 1.0; gl_FragColor = vec4(mix(vec3(0.95, 0.24, 0.28), vec3(1.0, 0.45, 0.42), h), a); }' })); ZONE.geometry = (() => { const g = new T.RingGeometry(0.0001, 1, 72, 8); return g; })(); ZONE.renderOrder = 9; ZONE.frustumCulled = false; GLOBE.add(ZONE);
function placeZone() { const r = S.zone && MT.solve(O()); ZONE.visible = !!r; if (r) { const c = vv(r.o.zone.c); ZONE.quaternion.setFromUnitVectors(V(0, 0, 1), c); ZONE.material.uniforms.uR.value = r.o.zone.r; ZONE.material.uniforms.uH.value = RE + (S.mode === 'val' ? VK + 1 : 1.2); } }

/* ---------- Griffe der eigenen Strecke ---------- */
const HAN = [0, 1, 2, 3].map(i => { const t = canvasTex(96, 96), g = t.g; g.beginPath(); g.arc(48, 48, 40, 0, TAU); g.fillStyle = '#ff6fae'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#fff'; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineCap = g.lineJoin = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(36, 48 + 8 * s); g.lineTo(48, 48 + 21 * s); g.lineTo(60, 48 + 8 * s); g.stroke(); } const s = new T.Sprite(new T.SpriteMaterial({ map: t.t, transparent: true, depthTest: false, sizeAttenuation: false })); s.renderOrder = 40; GLOBE.add(s); s.userData.i = i; return s; });
const hanOn = () => S.mode === 'fly' && open();
function placeHan() { const on = hanOn() && S.view !== 'near', k = (phone() ? 34 : 28) * 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); HAN.forEach((s, i) => { s.position.copy(up3(FR.at((i + 1) / 5 * FR.L, S.H[i]), HT)); s.scale.set(k, k, 1); s.visible = on && front(s.position); }); }

/* ---------- Boeing 787-9 ---------- */
const AC = [0, 1, 2].map(() => { const g = group(GLOBE), i = group(g); return { g, i, k: '', n: null }; }); let B787 = null;
function makeAc() {
  if (B787) return; try { B787 = window.makeB789(T, renderer, { srgb: false, low: true }); B787.ROOT.scale.setScalar(1 / 63); B787.ROOT.position.x = 0.5; B787.ROOT.traverse(c => { if (c.isSprite) c.visible = false; if (!c.isMesh) return; c.renderOrder = 30; for (const m of [].concat(c.material)) if (!m.transparent) { m.transparent = true; m.depthWrite = true; } }); if (B787.poseGear) B787.poseGear(0); AC[0].i.add(B787.ROOT); AC[1].i.add(B787.ROOT.clone(true)); AC[2].i.add(B787.ROOT.clone(true)); } catch (e) { console.error('787', e); B787 = {}; }
}
const tangent = (p, trkDeg) => { const g = MT.ll(p), u = vv(p), n = P3(g[0], Math.min(89.99, g[1] + 0.01), 0).sub(P3(g[0], Math.min(89.98, g[1]), 0)); n.addScaledVector(u, -n.dot(u)).normalize(); const e = n.clone().cross(u); return n.multiplyScalar(Math.cos(trkDeg * DEG)).addScaledVector(e, Math.sin(trkDeg * DEG)).normalize(); };
function placeAc() {
  const L = S.quiz && !QZ.answered ? [] : ['mtt', 'gc', 'own', 'ret', 'alt', 'one', 'old', 'A', 'B', 'C'].map(trk).filter(Boolean).slice(0, 3); if (L.length) makeAc();
  AC.forEach((q, i) => { const t = L[i]; q.g.visible = !!t; q.k = t ? t.k : ''; if (!t) return; const n = q.n = MT.posAt(t.F, S.t), ab = t.f.of(n.p), h = t.k === 'ret' ? (S.mode === 'val' ? hAt(t.f.L - ab[0], -ab[1]) : HT) : hAt(ab[0], ab[1]), p = up3(n.p, h + 0.35), u = p.clone().normalize(), fw = tangent(n.p, n.trk + n.wca), rt = fw.clone().cross(u); n.done = S.t >= t.F.h - 1e-6; q.g.position.copy(p); q.g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(fw, u, rt)); q.g.scale.setScalar(Math.max(0.8, camera.position.distanceTo(p) * PX.k * (phone() ? 40 : 56) * (S.view === 'near' && t === lead() ? 2.9 : 1))); });
}
const acOf = k => AC.find(q => q.k === k && q.g.visible);
/* ---------- Winddreieck am Flugzeug: 1 Einheit = 58 kt ---------- */
const TRI = { tas: arrow('#59a9ff', 0.07), w: arrow('#ffd166', 0.08), gs: arrow('#2bea8f', 0.07) }; Object.values(TRI).forEach(a => { a.userData.mat.depthTest = false; a.userData.sh.renderOrder = a.userData.hd.renderOrder = 35; GLOBE.add(a); });
const triOn = () => S.tri && S.view === 'near' && S.mode === 'trk' && open() && !!acOf(lead() ? lead().k : '');
let TP = null;
function placeTri() {
  const on = triOn(); Object.values(TRI).forEach(a => { a.visible = on; }); if (!on) return; const q = acOf(lead().k), n = q.n, u = q.g.position.clone().normalize(), K = 1 / 58, a = q.g.position.clone().addScaledVector(u, 0.55), hd = tangent(n.p, n.trk + n.wca), tr = tangent(n.p, n.trk), b = a.clone().addScaledVector(hd, S.tas * K), c = a.clone().addScaledVector(tr, n.gs * K); TRI.tas.set(a, hd, S.tas * K); TRI.gs.set(a, tr, n.gs * K); const d = c.clone().sub(b); TRI.w.set(b, d, Math.max(0.02, d.length())); TP = { tas: a.clone().lerp(b, 0.55), gs: a.clone().lerp(c, 0.62), w: b.clone().lerp(c, 0.5) };
}
