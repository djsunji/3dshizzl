// Flugzeuge: Dejans Cessna 172 (fliegt heim) und A321neo (zweites Flugzeug auf der Frequenz). Schatten, geflogene Spur mit den
// Stellen, an denen gepeilt wurde.
const headRot = t => (90 - t) * DEG;
const dim = (o, k) => o.traverse(c => { for (const m of c.material ? [].concat(c.material) : []) if (m.envMapIntensity !== undefined && !m._e) { m._e = 1; m.envMapIntensity *= k; } });
const TYPES = { a321: { n: 'A321neo', len: 0.0445 }, c172: { n: 'Cessna 172', len: 0.0083 } };
// root in eine Gruppe setzen: Mitte im Ursprung; gh: Höhe des Ursprungs über dem Boden mit ausgefahrenem Fahrwerk
function centre(ty, root) { root.scale.setScalar(0.001); const g = new T.Group(); g.add(root); g.updateMatrixWorld(true); const b = new T.Box3().setFromObject(g), c = b.getCenter(V(0, 0, 0)); root.position.x -= c.x; root.position.z -= c.z; ty.gh = -b.min.y; return g; }
const A3 = window.makeA321(T, renderer, { srgb: false });
A3.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; }); dim(A3.ROOT, 0.45); A3.pose({ gear: 1, conf: 0 }); TYPES.a321.base = centre(TYPES.a321, A3.ROOT);
const PROPS = [];
TYPES.c172.base = (() => {
  const c = makeC172(T), r = c.root; r.rotation.z = 0; r.updateMatrixWorld(true);
  // Die Höhenbilder (Nieten, Sicken) gelten in Metern, hier ist 1 = 1 km: ohne Umrechnung wären sie tausendmal zu tief.
  // Cessna-Farben sind für sRGB-Ausgabe nach linear gerechnet; diese Bühne gibt linear aus: zurückrechnen
  if (c.byId.propeller) PROPS.push(c.byId.propeller.g || c.byId.propeller.group);
  r.traverse(o => { if (o.userData && o.userData.part) o.userData = {}; for (const m of o.material ? [].concat(o.material) : []) { if (m._lin) continue; m._lin = 1; if (m.envMapIntensity !== undefined) m.envMapIntensity *= 0.45; if (m.bumpMap) m.bumpScale *= 0.001; if (m.color) m.color.convertLinearToSRGB().multiplyScalar(0.82); if (m.emissive) m.emissive.convertLinearToSRGB(); } });
  return centre(TYPES.c172, r);
})();
const shTex = (() => {
  const K = canvasTex(256, 256), g = K.g, m = 256 / 48, X = x => 128 + x * m, Z = z => 128 + z * m; g.filter = 'blur(2px)'; g.fillStyle = '#000';
  g.beginPath(); g.ellipse(X(0), Z(0), 22.3 * m, 2.1 * m, 0, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(X(5), Z(-2)); g.lineTo(X(-8), Z(-17.9)); g.lineTo(X(-10.5), Z(-17.9)); g.lineTo(X(-4), Z(-2)); g.lineTo(X(-4), Z(2)); g.lineTo(X(-10.5), Z(17.9)); g.lineTo(X(-8), Z(17.9)); g.lineTo(X(5), Z(2)); g.fill();
  g.beginPath(); g.moveTo(X(-15), Z(-1)); g.lineTo(X(-19.5), Z(-6.3)); g.lineTo(X(-21.5), Z(-6.3)); g.lineTo(X(-20), Z(-1)); g.lineTo(X(-20), Z(1)); g.lineTo(X(-21.5), Z(6.3)); g.lineTo(X(-19.5), Z(6.3)); g.lineTo(X(-15), Z(1)); g.fill();
  K.t.needsUpdate = true; return K.t;
})(), shGeo = new T.PlaneGeometry(1, 1); shGeo.rotateX(-Math.PI / 2);
const OWN = group(scene), OWNSH = mesh(shGeo, new T.MeshBasicMaterial({ map: shTex, transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, color: '#0b1a12' }), scene); OWNSH.renderOrder = 2; OWNSH.raycast = () => {};
OWN.rotation.order = 'YXZ'; OWN.add(TYPES.c172.base); const OTH = group(scene); OTH.rotation.order = 'YXZ'; OTH.add(TYPES.a321.base); A3.pose({ gear: 0, conf: 0 });
const inCab = v => v === 'pilot', FLOOR = THR_FT * FTK + 0.0008;
let fanA = 0;
function spinFans(dt) { fanA += dt * 9; if (A3.fans) for (const f of A3.fans) f.set(fanA); for (const p of PROPS) if (p) p.rotation.x = fanA * 3; }
const acHidden = () => inCab(S.view) || !!S.quiz && S.quiz.hide || !!S.game && !S.game.done;
const OTHA = () => ({ ...onRadial(S.ob, S.on, S.oft), h: w360(S.ob + 200) });
const lenOf = () => TYPES.c172.len;
function placeAc() {
  const a = S.ac; if (!a) return; OWN.visible = !acHidden(); const k = OWN.scale.x; OWN.position.set(a.x, Y(a.ft), a.z); OWN.rotation.set(a.bank * DEG, headRot(a.h), 0);
  OTH.visible = S.oth && !inCab(S.view) && S.view !== 'stn'; if (OTH.visible) { const o = OTHA(); OTH.position.set(o.x, Y(o.ft), o.z); OTH.rotation.set(0, headRot(o.h), 2 * DEG); }
  const agl = Y(a.ft) - hAt(a.x, a.z), o = 0.42 * (1 - sstep(0.2, 1.2, agl)); OWNSH.visible = OWN.visible && o > 0.01; if (OWNSH.visible) { const t = agl / SUN.y, sx = a.x - SUN.x * t, sz = a.z - SUN.z * t; OWNSH.position.set(sx, hAt(sx, sz) + 0.0025, sz); OWNSH.rotation.y = headRot(a.h); OWNSH.scale.setScalar(lenOf() * k * 1.08); OWNSH.material.opacity = o; }
}
// Von weitem grösser gezeichnet, aus der Nähe in echter Grösse
function scaleAc() { const real = inCab(S.view) || S.view === 'chase' || S.view === 'stn', f = (g, L) => g.scale.setScalar(real ? 1 : clamp(camera.position.distanceTo(g.position) * PX.k * 60 / L, 1, 1400)); f(OWN, TYPES.c172.len); if (S.fix > 1 && !real) OWN.scale.multiplyScalar(0.55); f(OTH, TYPES.a321.len); }
// Spur: geflogener Weg; an jeder Peilung ein kurzer Strich in Richtung der Nase
const TRAILM = tubes(2.8), REPM = tubes(3.2), PLANM = tubes(2.2); [[PLANM, 5.8], [TRAILM, 6], [REPM, 6.2]].forEach(([m, o]) => { m.renderOrder = o; scene.add(m); }); let trK = '';
// Vorhang unter der Spur bis zum Boden: zeigt Höhe und Lage über Grund
const CURT = new T.Mesh(new T.BufferGeometry(), new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color('#d6246e') } }, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'attribute float aH; varying float vH; void main(){ vH = aH; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 uC; varying float vH; void main(){ gl_FragColor = vec4(mix(uC, vec3(1.0), 0.18), 0.05 + 0.33 * vH * vH); }' })); CURT.frustumCulled = false; CURT.raycast = () => {}; CURT.renderOrder = 5.6; scene.add(CURT);
function curtain(P) { const p = [], h = [], ix = []; P.forEach((q, i) => { p.push(q.x, q.y, q.z, q.x, Math.min(q.y, hAt(q.x, q.z)), q.z); h.push(1, 0); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k, k - 1, k + 1); } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aH', new T.Float32BufferAttribute(h, 1)); g.setIndex(ix); CURT.geometry.dispose(); CURT.geometry = g; }
const flNow = () => (S.scn === 'game' ? S.gm : isFlight() && S.scn !== 'low' ? flight(S.scn, S) : null);
function drawTrail() {
  const on = moving() && !inCab(S.view) && S.view !== 'stn' && !acHidden(); const F0 = on ? flNow() : null; TRAILM.visible = on && S.t > 1; CURT.visible = TRAILM.visible && S.view !== 'chase' && S.view !== 'top'; PLANM.visible = !!F0 && S.plan && F0.want !== undefined; REPM.visible = !!F0 && S.rep && S.t > 1 && S.view !== 'chase'; if (!on) return; const k = [S.scn, S.t * 2 | 0, S.view, S.wk, S.wd, S.hb, S.plan, S.rep].join(); if (k === trK) return; trK = k;
  const F = flNow(), P = [], n = 160; for (let i = 0; i <= n; i++) { const q = F ? F.P[Math.min(F.P.length - 1, Math.floor(S.t / DT * i / n))] : null, a = q ? { x: q[0], z: q[1], ft: q[2] } : place(S.scn, S, Math.max(0, S.t - 90 * (1 - i / n))); P.push(V(a.x, Y(a.ft), a.z)); }
  P.push(V(S.ac.x, Y(S.ac.ft), S.ac.z)); if (S.t > 1) tubeGeo([{ p: P, c: '#e62a78', a: 1 }], TRAILM.geometry), curtain(P);
  if (F && S.plan) { const p0 = F.P[0], A = V(p0[0], Y(p0[2]), p0[1]), w = F.want; let L; if (S.scn === 'icpt') { const d = dirT(w + 180); L = seg(V(STN.x, Y(S.hft), STN.z), V(STN.x + d.x * 18, Y(S.hft), STN.z + d.z * 18), 50); } else L = seg(A, V(STN.x, Y(p0[2]), STN.z), 50); tubeGeo([{ p: L, c: CWNT, dash: 28 }], PLANM.geometry); }
  if (F && S.rep) { const L = F.R.filter((r, i) => r.t <= S.t && i % 2 === 0).map(r => { const d = dirT(r.h), A = V(r.x, Y(r.ft) + 0.02, r.z); return { p: [A, A.clone().add(V(d.x * 1.1, 0, d.z * 1.1))], c: '#ffffff' }; }); if (L.length) tubeGeo(L, REPM.geometry); }
}
