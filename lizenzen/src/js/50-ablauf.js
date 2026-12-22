// Ablauf je Ort: Sichtbarkeit, Leute, Licht.
const isApr = () => LAND_ON();
const TMAX = () => S.mode === 'career' ? LX.TC + 0.01 : S.mode === 'cards' ? CARDT() : S.mode === 'lanes' ? LANT : S.mode === 'hours' ? HRT : S.mode === 'duty' ? DUT : ROT();
// Der Boden ist ein riesiges Rechteck: feines Gitter am Stand, grob in der Ferne, sonst wird seine Tiefe ungenau (siehe lufttuechtigkeit/)
LAND.traverse(o => { if (o.material !== groundM) return; const e = [-20000, -4000, -900, -250, -150, -100, -60, -30, 0, 30, 60, 100, 150, 250, 900, 4000, 20000], n = e.length - 1, g = new T.PlaneGeometry(1, 1, n, n), p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setXY(k, e[k % (n + 1)] - LAND.position.x, -e[Math.floor(k / (n + 1))] + LAND.position.z); g.computeBoundingSphere(); o.geometry = g; });
let shadowT = 0;
function applyMode() {
  const m = S.mode; LAND.visible = isApr(); if (isApr()) buildCareer(); CAR.visible = isApr(); CARDS.visible = PLAIN.visible = m === 'cards'; STUD.visible = !isApr(); LAN.visible = m === 'lanes'; HRS.visible = m === 'hours'; DIAL.visible = m === 'duty'; ROS.visible = m === 'roster';
  PIN.visible = m === 'career'; SIGN.forEach((g, i) => { g.visible = m === 'career'; }); if (SPOT.pvt) { SPOT.pvt.visible = m === 'cards' && (S.flt === 'pvt' || S.flt === 'sp'); SPOT.a321.visible = !SPOT.pvt.visible; } shadowT = 0;
}
// Leute: 0 und 1 sind Piloten, der Rest Lehrer, Techniker, Prüfer
const ACT = [[0, [[2, -96.6, 34.2, -1.2, 'point']]], [1, [[2, -95.2, 36.6, -1.4, 'stand'], [5, -93.8, 36.9, -1.7, 'stand']]], [2, [[3, -71.6, 35.8, -1.9, 'write']]], [3, [[4, -48.6, 35.6, -1.7, 'write'], [1, -53.4, 35.8, -1.3, 'stand']]], [4, [[1, -31.5, 36.2, -1.8, 'stand']]], [5, [[1, -4.6, 35.8, -1.7, 'stand'], [2, -12.5, 34.5, -1.2, 'point']]], [6, [[1, 57.2, 35.8, -1.4, 'stand'], [6, 55.6, 35.4, -1.4, 'stand']]], [7, [[1, 107.8, 36.4, -1.8, 'stand']]], [8, []], [9, [[5, 141.8, 36.4, -1.8, 'stand']]]];
function people() {
  for (let i = 0; i < NP; i++) HM.hide(i); const put = (i, x, z, yaw, p) => HM.set(i, V(x, HIP, z), yaw, p === 'write' ? 0.1 : 0, Object.assign({}, HM.POSE[p], i < 2 || p === 'stand' ? { vest: 0 } : {}));
  if (S.mode === 'career') { const a = LX.at(S.t), s = LX.STOPS[a.near]; put(0, s.x, LZ - 0.2, -Math.PI / 2, 'stand'); for (const [i, L] of ACT) if (Math.abs(i - a.near) < 1) for (const q of L) put(...q); }
  if (S.mode === 'cards') put(0, KX + 11.0, KZ + 2.2, -Math.PI / 2 - 0.5, 'stand');
  HM.done();
}
function runAll(t, dt) {
  const now = performance.now() / 1000; U.uT.value = now % 1000; const m = S.mode;
  if (m === 'career') { const a = LX.at(t); PIN.position.x = a.x; PIN.ring.scale.setScalar(1 + 0.06 * Math.sin(now * 4)); } if (m === 'cards') { runCards(t); const bad = Object.keys(LX.check(pilot(), S.flt)).length; SIG.l[0].emissiveIntensity = bad && t > 0.9 ? 2.6 : 0.03; SIG.l[1].emissiveIntensity = bad ? 0.03 : 2.6; }
  if (m === 'lanes') runLanes(t); if (m === 'hours') runHours(t); if (m === 'duty') runDuty(t); if (m === 'roster') runRoster(t); people(); VU.uClO.value.set(now * 6, now * 2);
}
const nightNow = () => S.night;
function lightMode() {
  const air = isApr(), n = S.night ? 1 : 0; STU.value = air ? 0 : 1; U.uNight.value = air ? n : 0; U.uGrey.value = 0; VU.uCl.value.set(1300, 2100, 0.42, air ? 1 : 0);
  const Q = n ? ['#1d2a40', '#0a1220'] : ['#eaf1f9', '#c0cfe0']; STA.value = lin(Q[0]).multiplyScalar(n ? 1.6 : 2.1); STB.value = lin(Q[1]).multiplyScalar(n ? 1.6 : 2.1);
  if (air) { hemiL.intensity = n ? 0.3 : 0.55; keyL.intensity = n ? 0.55 : 2.4; keyL.color.set(n ? 0x9fb8ff : 0xfff1dc); makeEnv(); } else { hemiL.intensity = n ? 0.22 : 0.3; keyL.intensity = n ? 0.85 : 1.25; keyL.color.set(0xfff6ea); studioEnv(); }
  WINL.emissiveIntensity = air && n ? 1.6 : 0; STUD.fl.color.copy(lin(n ? '#33445e' : '#ffffff')); if (PIPE) PIPE.CU.uExp.value = air && n ? 2.4 : 0.92; sunNow();
}
function sunNow() { if (!isApr()) sunAt(V(0, 0, 0), 24); else if (S.mode === 'cards') sunAt(V(KX, 0, 24), 30); else { const s = LX.at(S.t); sunAt(V(S.view === 'all' ? 10 : s.x, 0, 22), S.view === 'all' ? 130 : lerp(16, 52, smooth(s.x, -80, 40))); } }
function sunAt(f, k) { keyL.target.position.copy(f); keyL.position.copy(f).addScaledVector(SUN, 130); const c = keyL.shadow.camera; if (Math.abs(c.right - k) > 0.5) { Object.assign(c, { left: -k, right: k, top: k, bottom: -k, far: 320 }); c.updateProjectionMatrix(); } keyL.target.updateMatrixWorld(); }
