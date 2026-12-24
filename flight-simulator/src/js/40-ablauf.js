// Abläufe: Pose der Kabine, Lage des kleinen Flugzeugs, Bild, Pfeile für die gespürte Kraft, Strahlen im Sichtsystem.
const RIDES = {};
const ride = k => RIDES[k] || (RIDES[k] = R.ride(k));
const OWN = { key: '', S: null };                                                                  // eigene Einstellung (Versuch «Motion engineer»)
const FLT = { takeoff: R.flight('takeoff') };
function ownRide() { const k = [S.ks, S.kt, S.tr].join(); if (OWN.key !== k) { OWN.key = k; OWN.S = R.ride(FLT.takeoff, { ks: S.ks, kt: S.kt, rate: S.tr }); OWN.sc = R.score(OWN.S); } return OWN.S; }
const cur = () => S.mode === 'tune' ? ownRide() : ride(S.fl);
const FL = () => R.FLIGHTS[S.mode === 'tune' ? 'takeoff' : S.fl];
const Tend = () => FL().T;
/* ---------- Pfeile ---------- */
const BLU = '#2f8cff', PNK = '#ff3d8b', YEL = '#ffc933', CYA = '#22d3ee';
function flatArrow(c, r) { const m = new T.MeshBasicMaterial({ color: lin(c), toneMapped: false, depthTest: false, transparent: true, opacity: 0.95 }), g = new T.Group(), sh = mesh(new T.CylinderGeometry(r, r, 1, 14), m, g), hd = mesh(new T.ConeGeometry(r * 2.7, r * 6.5, 20), m, g); sh.renderOrder = hd.renderOrder = 30; g.set = (a, d, L) => { const h = Math.min(r * 6.5, L * 0.5); g.position.copy(a); g.quaternion.setFromUnitVectors(YU, d); sh.scale.y = Math.max(1e-3, L - h); sh.position.y = (L - h) / 2; hd.scale.y = h / (r * 6.5); hd.position.y = L - h / 2; }; return g; }
const AR = { sim: flatArrow(PNK, 0.034), ref: flatArrow(BLU, 0.022), ac: flatArrow(BLU, 0.07) };
PLAT.add(AR.sim, AR.ref); MINI.add(AR.ac);
const CHEST = V(0.62, 1.28, -0.56), _d = V();
function setArrow(a, p, fx, fy, fz, k) { _d.set(-fx, -fy, -fz); const L = _d.length(); a.set(p, _d.divideScalar(L || 1), L / R.G * k); }
/* ---------- Kleines Flugzeug mit Pistenstück ---------- */
const STRIP = group(MINI), stripT = canvasTex(2048, 256);
(function () {
  const g = stripT.g; g.fillStyle = '#6f8c50'; g.fillRect(0, 0, 2048, 256); g.fillStyle = '#4a4f56'; g.fillRect(0, 34, 2048, 188); g.fillStyle = '#eef1f4'; g.fillRect(0, 40, 2048, 5); g.fillRect(0, 211, 2048, 5); for (let i = 0; i < 4; i++) g.fillRect(i * 512, 122, 300, 12);
  stripT.t.wrapS = T.RepeatWrapping; const m = new T.MeshStandardMaterial({ map: stripT.t, roughness: 0.85 }); mesh(new T.PlaneGeometry(9.2, 1.5), m, STRIP, [-0.6, 0.02, 0], [-Math.PI / 2, 0, 0]); mesh(new T.BoxGeometry(9.2, 0.12, 1.5), mStd('#2b3542'), STRIP, [-0.6, -0.045, 0]);
})();
MINI.position.set(0.7, 8.75, 0);
let miniK = -1;
function setMini(A, t) {
  const h = R.at(A.h, t), high = h > 400, th = R.at(A.th, t), ph = R.at(A.ph, t); STRIP.visible = !high; STRIP.position.y = -Math.min(1.25, h / 7); MINIB.position.y = high ? 0.35 : 0; stripT.t.offset.x = (R.at(A.x, t) / 7 / 9.2) % 1;
  MINIB.rotation.set(ph, 0, th, 'ZXY'); const up = h > 12 || high; if (miniK !== up) { miniK = up; GEARP.forEach(m => { m.visible = !up; }); }
  const p = V(18.4 * MS, 4.6 * MS, 0).applyEuler(MINIB.rotation).add(MINIB.position), f = V(R.at(A.fx, t), R.at(A.fy, t), 0).applyEuler(MINIB.rotation); setArrow(AR.ac, p, f.x, f.y, f.z, 1.35);
}
/* ---------- Strahlen ---------- */
const RAYG = group(PLAT), RAYM = {}; for (const [k, c, o] of [['p', YEL, 0.85], ['l', '#ffffff', 0.5], ['r0', BLU, 0.95], ['r1', '#12c8a0', 0.95], ['bad', '#f0384f', 0.95]]) RAYM[k] = new T.MeshBasicMaterial({ color: lin(c), toneMapped: false, transparent: true, opacity: o, depthWrite: false, depthTest: false });
const RAYS = { mir: group(RAYG), scr: group(RAYG) };
(function () {
  const seg = (g, a, b, r, m) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), q = mesh(new T.CylinderGeometry(r, r, d.length(), 8), m, g); q.position.copy(A).addScaledVector(d, 0.5); q.quaternion.setFromUnitVectors(YU, d.normalize()); q.renderOrder = 12; return q; }, dot = (g, p, r, m) => { const q = mesh(new T.SphereGeometry(r, 16, 12), m, g, p); q.renderOrder = 13; };
  for (const [az, el] of [[0, -3]]) R.EYES.forEach((e, i) => { const t = R.trace(e, R.dirOf(az, el)), pr = [-0.08, 3.3, 0]; if (!t.S) return; if (!i) { seg(RAYS.mir, pr, t.S, 0.02, RAYM.p); dot(RAYS.mir, t.S, 0.05, RAYM.p); } seg(RAYS.mir, t.S, t.M, 0.016, RAYM['r' + i]); dot(RAYS.mir, t.M, 0.045, RAYM['r' + i]); seg(RAYS.mir, t.M, e, 0.02, RAYM['r' + i]); });
  const p = R.trace(R.EYES[0], R.dirOf(0, -3)).M; dot(RAYS.scr, p, 0.05, RAYM.p); seg(RAYS.scr, p, R.EYES[0], 0.02, RAYM.r0); seg(RAYS.scr, p, R.EYES[1], 0.02, RAYM.bad);
})();
/* ---------- Schwelle: Kippen mit fester Rate ---------- */
const THR = { t: 0, a: 0, r: 0 }, TMAX = 12;
function thresh(t) { const u = TMAX / S.rate, T0 = 1.2, H = 2.6, C = T0 + u + H + u + 1; t %= C; if (t < T0) return [0, 0]; if (t < T0 + u) return [(t - T0) * S.rate, S.rate]; if (t < T0 + u + H) return [TMAX, 0]; if (t < T0 + 2 * u + H) return [TMAX - (t - T0 - u - H) * S.rate, -S.rate]; return [0, 0]; }
/* ---------- Achsen ---------- */
const AXN = ['surge', 'heave', 'sway', 'roll', 'pitch', 'yaw'], AXL = [0, 1, 2, 3, 4, 5].map(k => [R.reach(k, 1), R.reach(k, -1)]);
const AX = { t: 0, q: R.NEUTRAL.slice(), hit: false };
function axTarget(t) {
  const q = [0, 0, 0, 0, 0, 0]; if (S.axis === 'own') { S.own.forEach((v, k) => { q[k] = v * AXL[k][v < 0 ? 1 : 0]; }); return q; }
  if (S.axis === 'all') { const w = [0.61, 0.83, 0.71, 0.53, 0.67, 0.43]; w.forEach((f, k) => { q[k] = 0.24 * Math.sin(t * f * 1.5 + k * 1.3) * AXL[k][0]; }); return q; }
  const k = AXN.indexOf(S.axis), s = Math.sin(t * 0.9); q[k] = s * AXL[k][s < 0 ? 1 : 0] * 0.995; return q;
}
/* ---------- Geräteklassen: gleiche Böen, nicht gleich viele Achsen ---------- */
function lvlPose(t) { const g = (a, f, p) => a * (Math.sin(t * f + p) + 0.6 * Math.sin(t * f * 1.83 + p * 2)), six = R.LEVELS[S.lvl].dof === 6, q = [six ? g(0.16, 1.1, 0) : 0, g(0.12, 1.9, 1), six ? g(0.16, 1.3, 2) : 0, g(3.2, 1.2, 0.4) * DEG, g(2.4, 1.5, 1.7) * DEG, six ? g(3, 0.9, 2.6) * DEG : 0]; if (S.lvl === 'D') q[1] += 0.004 * Math.sin(t * 60); return q; }
/* ---------- Bild ---------- */
const eyeP = V();
function setWorld(x, h, z, ph, th, psi) { WU.uPos.value.set(x, h + 4.7, z || 0); WU.uAtt.value.set(ph, th, psi || 0); }
function setEye() { eyeP.set(...R.EYES[S.view === 'pilot' ? S.seat : 0]); WU.uEye.value.set(...(S.mode === 'picture' && !S.coll ? R.EYES[0] : eyeP.toArray())); const L = S.mode === 'level' ? R.LEVELS[S.lvl].fov : [200, 60]; WU.uFov.value.set(L[0], L[1], 0, 0); }
/* ---------- Ein Zustand zur Zeit t ---------- */
let FELT = { ac: [0, R.G, 0], sim: [0, R.G, 0], q: R.NEUTRAL }, lastBody = 0;
const DEL = { P: null, see: 0, buf: [], stick: 0, delay: 0 };
const M0 = { t: 0, q: R.NEUTRAL.slice() };
function apply(dt) {
  const m = S.mode; let q = R.NEUTRAL, br = 1.3; WU.uOn.value = 1;
  if (clocked()) {
    const r = cur(), A = r.A, t = S.t, mot = S.mode === 'tune' || S.mot; q = mot ? R.at(r.q, t) : R.NEUTRAL; if (mot && FL().bump(t)) q[1] += 0.0022 * (Math.sin(t * 57) + 0.7 * Math.sin(t * 83));
    WU.uOn.value = S.mode === 'tune' || S.pic ? 1 : 0; const g = mot ? [R.at(r.fx, t), R.at(r.fy, t), R.at(r.fz, t)] : [0, R.G, 0]; FELT = { ac: [R.at(A.fx, t), R.at(A.fy, t), 0], sim: g, q };
    setWorld(R.at(A.x, t), R.at(A.h, t), 0, R.at(A.ph, t), R.at(A.th, t), R.at(A.psi, t)); setMini(A, t); poseCrew(g[0] * 1.0, g[2]); setArrow(AR.sim, CHEST, g[0], g[1], g[2], 0.95); setArrow(AR.ref, CHEST, FELT.ac[0], FELT.ac[1], 0, 0.95);
    const v = R.at(A.v, t) * 1.944; drawPFD({ spd: v, alt: 400 + R.at(A.h, t) * 3.281, pitch: R.at(A.th, t) / DEG, bank: R.at(A.ph, t) / DEG, fma: S.fl === 'landing' ? ['SPEED', 'G/S', 'LOC'] : S.fl === 'turn' || S.fl === 'steep' ? ['SPEED', 'ALT', 'HDG'] : ['TOGA', 'SRS', 'RWY'] });
  } else if (m === 'thresh') { const [a, r] = thresh(THR.t); THR.a = a; THR.r = r; q = R.about([0, 0, 0], 0, a * DEG, 0); const f = R.G * Math.sin(a * DEG); setWorld(1500 + (THR.t * 90) % 900, 0, 0, 0, 0, 0); poseCrew(f, 0); setArrow(AR.sim, CHEST, f, R.G * Math.cos(a * DEG), 0, 0.95); FELT = { ac: [f, R.G, 0], sim: [f, R.G * Math.cos(a * DEG), 0], q }; }
  else if (m === 'axes') { const g = axTarget(AX.t), L = R.limit(g); AX.hit = L.hit; for (let k = 0; k < 6; k++) AX.q[k] += (L.q[k] - AX.q[k]) * (dt ? Math.min(1, dt * 7) : 1); q = AX.q; setWorld(-900, 50, 0, 0, 0, 0); poseCrew(0, 0); }
  else if (m === 'level') { q = lvlPose(M0.t); setWorld(-1500, 82, 0, 0, 2.5 * DEG, 0); poseCrew(0, 0); drawPFD({ spd: 138, alt: 670, pitch: 2.5, bank: 0 }); }
  else if (m === 'delay') { const b = DEL.see * DEG; q = R.about([0, 0, 0], clamp(b * 0.3, -0.12, 0.12), 2 * DEG, 0); setWorld(-2400, 260, 0, b, 2 * DEG, 0); poseCrew(0, 0); drawPFD({ spd: 160, alt: 1250, pitch: 2, bank: DEL.see }); }
  else if (m === 'picture') { setWorld(-1250, 66, 0, 0, 2.5 * DEG, 0); poseCrew(0, 0); drawPFD({ spd: 138, alt: 620, pitch: 2.5, bank: 0 }); }
  else { const k = S.up ? 1 : 0; M0.q[1] += ((S.up ? 0 : R.DOWN[1]) - M0.q[1]) * (dt ? Math.min(1, dt * 1.6) : 1); q = M0.q; br = lerp(-0.0 + bridgeDown(), 1.3, k); setWorld(-1250, 66, 0, 0, 2.5 * DEG, 0); poseCrew(0, 0); drawPFD({ spd: 138, alt: 620, pitch: 2.5, bank: 0 }); }
  const bw = br > 1 ? 1.3 : M0.q[1] < R.DOWN[1] + 0.06 ? br : 1.3; setBridge(bridgeA + (bw - bridgeA) * (dt ? Math.min(1, dt * 2.2) : 1)); setPose(q); drawND({}); dirty = true;
}
// Neigung der Brücke, damit sie auf den Boden der Kabine (Plattform unten) trifft
const bridgeDown = () => Math.atan2(R.HEX.y0 + R.HEX.low + 0.42 - 2.62, 1.95);
function advance(dt) {
  if (clocked()) { if (S.run) { S.t += dt * S.slow; if (S.t > Tend()) { S.t = 0; if (S.mode === 'tune') { S.t = Tend(); S.run = false; xDraw(); } } } }
  THR.t += m2(dt); AX.t += dt; M0.t += dt; if (S.mode === 'delay') delayTick(dt); apply(dt);
}
const m2 = dt => S.mode === 'thresh' ? dt : 0;
/* ---------- Was sichtbar ist ---------- */
function place() {
  const m = S.mode, v = S.view, pil = v === 'pilot'; setOpen(v === 'desk' ? 2 : !pil && v !== 'closed'); showCk(pil); CREW.forEach((g, i) => { g.visible = v !== 'closed' && !(pil && i === S.seat); }); TEACH.visible = v !== 'closed'; IOS.visible = v !== 'closed'; CK.visible = v !== 'closed';
  MINI.visible = clocked() && v === 'side'; AR.sim.visible = (clocked() && (S.mode === 'tune' || S.mot) || m === 'thresh') && !pil; AR.ref.visible = clocked() && v === 'cab'; RAYG.visible = m === 'picture' && !pil; RAYS.mir.visible = S.coll; RAYS.scr.visible = !S.coll; TECH.visible = true; MIRROR.visible = true;
  WU.uDim.value = m === 'picture' && !pil ? 0.62 : 1; HALL.visible = !pil; drawIOS(m === 'machine' && !S.up ? 'off' : clocked() && S.fl === 'steep' ? 'st' : ''); setEye(); apply(0);
}
