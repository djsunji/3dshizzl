// Gegenstände im Bild: Dejans A321neo (aus a321neo/src), Heizwerk mit Kamin, Windsäcke, Schatten und die geflogene Bahn.
const headRot = t => (90 - t) * DEG;
const OWN = group(scene); OWN.rotation.order = 'YXZ'; OWN.visible = false; const OWNL = 0.0445; let A321 = null, GEARH = 0.0055;
(function makeOwn() {
  try {
    A321 = window.makeA321(T, renderer, { srgb: false }); A321.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; });
    const k = 0.001; A321.ROOT.scale.setScalar(k); A321.ROOT.position.set(-(A321.OX - 21.5) * k, -A321.CY * k, 0); OWN.add(A321.ROOT); A321.pose({ gear: 1, conf: 0 });
    A321.ROOT.updateMatrixWorld(true); GEARH = A321.CY * k;
  } catch (e) { console.error('A321', e); fail('The aircraft could not be built. Please reload the page.'); }
})();
let fanA = 0; function spinFans(dt) { if (A321 && A321.fans) { fanA += dt * 9; for (const f of A321.fans) f.set(fanA); } }
// Klappen, Fahrwerk und Spoiler laufen weich in ihre Stellung
const POSE = { gear: 1, conf: 2, sb: 0, k: '' };
function poseOwn(dt) {
  if (!S.ride || !A321) return; const a = S.ac, app = S.ride === 'app', mv = (k, v, r) => { POSE[k] += clamp(v - POSE[k], -r * dt, r * dt); };
  mv('gear', app || a.grd || a.ft < 60 ? 1 : 0, 0.3); mv('conf', app ? 4 : 1.5, 1.2); mv('sb', app && a.grd ? 1 : 0, 2);
  const k = [POSE.gear, POSE.conf, POSE.sb].map(v => v.toFixed(2)).join(); if (k !== POSE.k) { POSE.k = k; A321.pose({ gear: POSE.gear, conf: POSE.conf, speedbrake: POSE.sb }); }
}
const poseNow = () => { POSE.gear = S.ride === 'app' || S.ac.ft < 60 ? 1 : 0; POSE.conf = S.ride === 'app' ? 4 : 1.5; POSE.sb = 0; POSE.k = ''; };
const SHADOW = (() => {
  const K = canvasTex(128, 128), g = K.g; g.filter = 'blur(2px)'; g.fillStyle = '#000'; g.translate(64, 64); g.fillRect(-50, -5, 100, 10);
  g.beginPath(); g.moveTo(14, 0); g.lineTo(-10, 40); g.lineTo(-17, 40); g.lineTo(-6, 0); g.lineTo(-17, -40); g.lineTo(-10, -40); g.fill(); g.fillRect(-49, -14, 7, 28); K.t.needsUpdate = true;
  const geo = new T.PlaneGeometry(0.057, 0.057); geo.rotateX(-Math.PI / 2); const m = mesh(geo, new T.MeshBasicMaterial({ map: K.t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, color: '#0b1a12' }), scene); m.renderOrder = 2; m.raycast = () => {};
  return { update(hdg) { const p = OWN.position, a = p.y - FIELD_Y, o = 0.5 * (1 - sstep(0.03, 0.5, a)) * (1 - 0.8 * LIGHT.night); m.visible = OWN.visible && o > 0.01; if (!m.visible) return; const t = Math.max(0, a) / Math.max(0.3, SUN.y); m.position.set(p.x - SUN.x * t, FIELD_Y + 0.0022, p.z - SUN.z * t); m.rotation.y = headRot(hdg); m.scale.setScalar(OWN.scale.x); m.material.opacity = o; } };
})();

/* ---------- Bahn: Farbe nach der Abweichung von der Sollgeschwindigkeit; im Leistungsflug zusätzlich der Weg ohne Inversion ---------- */
const PATHL = tubes(3.6), PATHR = tubes(2.4); PATHL.renderOrder = 8; PATHR.renderOrder = 7; scene.add(PATHL, PATHR);
const iasCol = d => d > 12 ? '#ff9f1c' : d > 5 ? '#ffd24d' : d < -4 ? '#ff4d5e' : '#4ade80';
rdHooks.push(R => {
  const P = [], cs = [], c = new T.Color(), n = R.X.length, st = Math.max(1, Math.floor(n / 260)), ref = [];
  for (let i = 0; i < n; i += st) { if (R.kind === 'app' && R.FT[i] > 2250) continue; P.push(V(R.X[i], YG(R.FT[i]) + GEARH, 0)); c.set(R.kind === 'perf' ? '#ff9f1c' : R.GRD[i] || R.PH[i] === 'flare' ? '#e5edf7' : iasCol(R.V[i] - R.vt)); cs.push([c.r, c.g, c.b]); if (R.kind === 'perf') ref.push(V(R.X[i], YG(R.P0[i]) + GEARH, 0)); }
  tubeGeo([{ p: P, cs, a: 0.95 }], PATHL.geometry); tubeGeo(ref.length ? [{ p: ref, c: '#7fd1ff', a: 0.95, dash: 45 }] : [], PATHR.geometry);
});

/* ---------- Heizwerk mit Kamin nördlich der Piste ---------- */
const STACK_Y = hAt(STACK.x, STACK.z);
(function heizwerk() {
  const G = group(scene, [STACK.x, STACK_Y, STACK.z]), mk = (c, n, o) => { const m = mStd(c, Object.assign({ roughness: 0.85, metalness: 0, envMapIntensity: 0.15 }, o)); dim(m, c, n); return m; }, H = STACK.h * FTK - 0.02;
  const con = mk('#c9c6bf', '#4a5264'), red = mk('#c0392b', '#5a2a30'), wall = mk('#aeb6bd', '#434c5e'), roof = mk('#7d868e', '#343c4c'), win = mStd('#33485a', { roughness: 0.2 }); nightHooks.push(n => { win.emissive.set('#ffd48a'); win.emissiveIntensity = 0.8 * n; });
  const n = 8; for (let i = 0; i < n; i++) { const r0 = lerp(0.0048, 0.0028, i / n), r1 = lerp(0.0048, 0.0028, (i + 1) / n); mesh(new T.CylinderGeometry(r1, r0, H / n, 28), i >= 5 && i % 2 ? red : con, G, [0, H * (i + 0.5) / n, 0]); }
  mesh(new T.TorusGeometry(0.003, 0.0004, 8, 28), con, G, [0, H, 0], [Math.PI / 2, 0, 0]);
  const box = (l, h, b, x, y, z, m) => mesh(new T.BoxGeometry(l, h, b), m, G, [x, y + h / 2, z]);
  box(0.06, 0.02, 0.032, -0.042, 0, 0.004, wall); box(0.062, 0.0012, 0.034, -0.042, 0.02, 0.004, roof); box(0.03, 0.032, 0.026, -0.022, 0, -0.022, wall); box(0.031, 0.0012, 0.027, -0.022, 0.032, -0.022, roof); box(0.05, 0.012, 0.02, -0.095, 0, 0.0, wall); box(0.054, 0.0022, 0.0325, -0.042, 0.012, 0.0043, win);
  for (const [x, z] of [[-0.07, -0.026], [-0.054, -0.026]]) mesh(new T.CylinderGeometry(0.0065, 0.0065, 0.012, 24), con, G, [x, 0.006, z]);
  // Warnlichter am Kamin
  const lamp = new T.MeshBasicMaterial({ color: '#ff3a3a' }); for (let k = 0; k < 4; k++) { const a = k / 4 * TAU; mesh(new T.SphereGeometry(0.0006, 8, 6), lamp, G, [Math.cos(a) * 0.0032, H * 0.985, Math.sin(a) * 0.0032]); }
  G.traverse(o => { o.raycast = () => {}; });
})();

/* ---------- Windsäcke: 0 kt hängt, ab etwa 15 kt waagrecht ---------- */
const SOCKS = [];
function windsock(x, z, k) {
  const G = group(scene, [x, hAt(x, z), z]), white = mStd('#e9edf0', { roughness: 0.6 }), n = 5, seg0 = 0.0036 * k / n, J = []; dim(white, '#e9edf0', '#667085');
  mesh(new T.CylinderGeometry(0.00012 * k, 0.00018 * k, 0.0075 * k, 8), white, G, [0, 0.00375 * k, 0]);
  const H = group(G, [0, 0.0074 * k, 0]); mesh(new T.TorusGeometry(0.00062 * k, 0.00006 * k, 6, 18), white, H, [0, 0, 0], [0, Math.PI / 2, 0]); let p = H;
  for (let i = 0; i < n; i++) { const j = group(p, [i ? seg0 : 0, 0, 0]), r0 = 0.0006 * k * (1 - 0.1 * i), r1 = 0.0006 * k * (1 - 0.1 * (i + 1)), geo = new T.CylinderGeometry(r1, r0, seg0 * 1.04, 14, 1, true); geo.rotateZ(-Math.PI / 2); geo.translate(seg0 / 2, 0, 0); const m = mStd(i % 2 ? '#f4f4f2' : '#f05a1c', { side: T.DoubleSide, roughness: 0.75 }); dim(m, i % 2 ? '#f4f4f2' : '#f05a1c', i % 2 ? '#a8b2c4' : '#c05a34'); mesh(geo, m, j); J.push(j); p = j; }
  G.traverse(o => { o.raycast = () => {}; }); SOCKS.push({ G, H, J, x, z, a: 0, l: 0 }); return G;
}
windsock(1.0, 0.075, 2.6); windsock(-1.0, 0.075, 2.6);
function sockStep(t, dt) {
  const s0 = state().sfc, v = vec(s0.wd, 1), day = S.kind === 'night' ? clamp(air(200).K / 20, 0, 1) : 0.3;
  for (const s of SOCKS) {
    const gst = 1 + 0.25 * wobble(t, s.x, 0.4) * day, to = Math.atan2(-v.z, v.x), k = Math.min(1, dt * 1.6); let d = to - s.a; d = Math.atan2(Math.sin(d), Math.cos(d)); s.a += d * k; s.l += (clamp(s0.ws * gst / 15, 0, 1) - s.l) * k; s.H.rotation.y = s.a + 0.08 * wobble(t, 3 + s.x, 0.5) * (0.3 + day);
    const hang = (1 - s.l) * 80 * DEG; s.J.forEach((j, i) => { j.rotation.z = -(i ? hang * 0.09 : hang * 0.64) + 0.05 * Math.sin(t * 5 + i * 1.3) * s.l; });
  }
}
