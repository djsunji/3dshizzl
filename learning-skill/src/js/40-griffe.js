// Im Cockpit gezeichnet: Ziele mit Ringen, Weg der Hand, Denkpausen, Stärke der zwei Programme, bewegte Hebel.
const NOFX = { transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide };
const glow = (c, a, o) => new T.MeshBasicMaterial(Object.assign({ color: lin(c), opacity: a }, NOFX, o));
const GRN2 = '#19c37d', RED2 = '#f0384f', AMB2 = '#f5a51b', BLU2 = '#2f8cff', TEAL = '#12c8a0', GREY2 = '#c5cfdb';
const leverPos = (o, y) => { o.updateWorldMatrix(true, false); return o.localToWorld(V(0, y, 0)); };
const gsfP = (x, y) => { const p = V(), q = new T.Quaternion(), s = V(); AK.gsfMatrix(x, y, 0.012).decompose(p, q, s); return p; };
/* ---------- Bewegte Hebel. flap: 1.04 = 0, 0.52 = Stellung 1; gear: 1 oben, −1 unten; sb: 0 eingefahren ---------- */
const MOV = { flap: 0.52, sb: 0, gear: -1, thr: 0 }, MOVT = Object.assign({}, MOV);
function applyMov(dt, force) {
  let ch = !!force; for (const k in MOV) { const d = MOVT[k] - MOV[k]; if (Math.abs(d) > 1e-4) { MOV[k] += d * Math.min(1, dt * 8); if (Math.abs(MOVT[k] - MOV[k]) < 2e-3) MOV[k] = MOVT[k]; ch = true; } }
  if (!ch) return; dirty = true; const C1 = AK.COCKPIT;
  C1.thr.forEach(g => { g.rotation.z = 0.05 + 0.24 * MOV.thr; }); C1.flap.rotation.z = 0.27 * MOV.flap; C1.sb.rotation.z = 0.05 + 0.25 * MOV.sb; AK.mov.gearLever.forEach(g => { g.position.y = 0.045 * MOV.gear; });
}
applyMov(0, true); ACF.updateMatrixWorld(true);
/* ---------- Ziele ---------- */
const gearP = () => { const o = AK.mov.gearLever[0]; o.updateWorldMatrix(true, false); return o.getWorldPosition(V()).add(V(-0.07, 0, 0)); };
const TARGETS = {
  rmp: { n: 'Radio', p: PEP(93, 590).add(V(0, 0.012, 0)), r: 0.045 }, gear: { n: 'Gear lever', p: gearP(), r: 0.04 }, sb: { n: 'Speed brake', p: leverPos(AK.COCKPIT.sb, 0.2), r: 0.034 },
  alt: { n: 'Autopilot', p: gsfP(92, 96), r: 0.036 }, mcdu: { n: 'MCDU', p: ANK.mcdu.p.clone(), r: 0.05 }, flap: { n: 'Flap lever', p: leverPos(AK.COCKPIT.flap, 0.2), r: 0.034 },
};
// Ort der Hand am Ziel: Handfläche etwas davor und darüber
const gripP = k => TARGETS[k].p.clone().add(k === 'gear' || k === 'alt' ? V(-0.06, 0.012, 0) : V(-0.05, 0.03, 0));
const RINGS = group(CKP), RING = {};
for (const k in TARGETS) { const t = TARGETS[k], m = mesh(new T.TorusGeometry(t.r, 0.0032, 10, 44), glow(GREY2, 0.95, { depthTest: false }), RINGS, t.p.toArray()), f = mesh(new T.CircleGeometry(t.r, 32), glow('#ffffff', 0, { depthTest: false }), m); m.renderOrder = 21; f.renderOrder = 20; m.raycast = f.raycast = () => {}; RING[k] = { m, f }; }
function setRing(k, c, fill, on) { const q = RING[k]; q.m.visible = on !== false; q.m.material.color.copy(lin(c)); q.f.material.color.copy(lin(c)); q.f.material.opacity = fill || 0; }
/* ---------- Weg der Hand zwischen zwei Punkten: angehobener Bogen mit Suchbewegung ---------- */
function gpath(a, b, u, seed, wob, out) {
  const e = u * u * (3 - 2 * u), s = Math.sin(Math.PI * u), L = a.distanceTo(b), h = 0.03 + 0.16 * L; out.copy(a).lerp(b, e); out.y += h * s; out.x -= h * 0.75 * s;
  if (wob) { const q = seed * 2.399, w = wob * s; out.x += w * 0.55 * Math.sin(u * 9 + q); out.y += w * (0.35 + 0.8 * Math.sin(u * 13 + q * 1.7)); out.z += w * 1.25 * Math.sin(u * 7.3 + q * 2.3); } return out;
}
const homeP = REST[0][1];
function flowPts(n, seed) { const s = R.skill(n), L = [], v = V(); let a = homeP; R.FLOW.forEach((k, i) => { const b = gripP(k); for (let j = 0; j < 14; j++) L.push(gpath(a, b, j / 14, seed + i, s.wob * (0.7 + 0.3 * Math.sin(seed * 3 + i)), v).clone()); a = b; }); L.push(a.clone()); return L; }
const PATHS = group(CKP), WAYM = [], NG = 7;
for (let i = 0; i < NG; i++) { const m = new T.Mesh(new T.BufferGeometry(), glow(BLU2, i ? 0.3 : 0.95)); m.frustumCulled = false; m.renderOrder = i ? 5 : 6; m.raycast = () => {}; PATHS.add(m); WAYM.push(m); }
const BEADS = R.FLOW.map(k => { const m = mesh(new T.SphereGeometry(1, 24, 16), glow(AMB2, 0.55), PATHS); m.renderOrder = 7; m.raycast = () => {}; m.position.copy(gripP(k)).add(V(0, 0.03, 0)); return m; });
const PCOL = [AMB2, BLU2, TEAL]; let pathKey = '';
function setPaths(n) { const key = String(n); if (key === pathKey) return; pathKey = key; const s = R.skill(n); WAYM.forEach((m, i) => { m.geometry.dispose(); m.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(flowPts(n, 3 + i * 7)), 150, i ? 0.0022 : 0.0042, 6, false); m.material.color.copy(lin(PCOL[s.phase])); }); }
const GHOST = mesh(new T.SphereGeometry(0.016, 24, 16), glow('#ffffff', 0.95, { depthTest: false }), PATHS); GHOST.renderOrder = 23;
/* Ablauf der sechs Griffe zur Zeit t: Ort der Hand, welcher Griff, Pause oder Bewegung */
function flowAt(n, t, seed, out) {
  const s = R.skill(n), P = R.pauses(n); let a = homeP; const T1 = s.time + 2.2; t = t % T1;
  for (let i = 0; i < 6; i++) { const b = gripP(R.FLOW[i]); if (t < P[i]) { out.copy(a); const q = s.wob * 0.35; out.x += q * Math.sin(t * 3.1); out.z += q * Math.sin(t * 2.3 + 1); return { i, wait: true, u: t / P[i], done: i }; } t -= P[i]; if (t < s.move) { gpath(a, b, t / s.move, seed + i, s.wob, out); return { i, wait: false, u: t / s.move, done: i }; } t -= s.move; a = b; }
  gpath(a, homeP, clamp((t - 0.3) / 1.2, 0, 1), 1, 0, out); return { i: 6, wait: false, u: 1, done: 6 };
}
/* ---------- Zwei Programme im Wettlauf: Säulen über Fahrwerk- und Klappenhebel ---------- */
const RACE = group(CKP), RC = {};
for (const k of ['gear', 'flap']) {
  const g = group(RACE, TARGETS[k].p.clone().add(k === 'gear' ? V(-0.03, 0.055, 0.07) : V(0, 0.05, 0.05)).toArray()), geo = new T.CylinderGeometry(0.014, 0.014, 1, 24).translate(0, 0.5, 0), H = mesh(geo, glow(AMB2, 0.92, { depthTest: false }), g), W = mesh(geo, glow(BLU2, 0.92, { depthTest: false }), g), G = mesh(new T.CylinderGeometry(0.017, 0.017, 0.2, 24, 1, true).translate(0, 0.1, 0), glow('#ffffff', 0.22, { depthTest: false }), g), w = mesh(new T.TorusGeometry(0.021, 0.003, 8, 32).rotateX(Math.PI / 2), glow('#ffffff', 1, { depthTest: false }), g);
  H.renderOrder = W.renderOrder = 16; G.renderOrder = 15; w.renderOrder = 17; [H, W, G, w].forEach(m => { m.raycast = () => {}; }); RC[k] = { g, H, W, w, h: 0.01, wv: 0.01 };
}
function setRace(r, dt) { for (const k of ['gear', 'flap']) { const q = RC[k], e = Math.min(1, dt * 5); q.h += (r[k].habit * 0.2 - q.h) * e; q.wv += (r[k].want * 0.2 - q.wv) * e; q.H.scale.y = Math.max(0.001, q.h); q.W.scale.y = Math.max(0.001, q.wv); q.W.position.y = q.h; q.w.position.y = q.h + q.wv; q.w.material.color.copy(lin(r.win === k ? GRN2 : '#ffffff')); } }
/* ---------- Eigenes Flugzeug von aussen: Klappen und Räder ---------- */
let poseK = '';
function poseAc(gear, conf) { const p = { gear: Math.round(gear * 40) / 40, conf: Math.round(conf * 40) / 40 }, k = JSON.stringify(p); if (k === poseK) return; poseK = k; E.pose(p); applyMov(0, true); }
