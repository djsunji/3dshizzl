// Ablauf je Ort: was zu sehen ist, Leute, Licht, Schatten.
var shadowT = 0;
// Der Boden ist ein riesiges Rechteck: feines Gitter am Stand, sonst wird die Tiefe ungenau und er verschluckt Schatten und Füsse
LAND.traverse(o => { if (o.material !== groundM) return; const e = [-20000, -4000, -900, -250, -120, -60, -30, -15, 0, 15, 30, 60, 120, 250, 900, 4000, 20000], n = e.length - 1, g = new T.PlaneGeometry(1, 1, n, n), p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setXY(k, e[k % (n + 1)] - LAND.position.x, -e[Math.floor(k / (n + 1))] + LAND.position.z); g.computeBoundingSphere(); o.geometry = g; });
const isCut = () => S.mode === 'hold' && S.view !== 'door';
const TMAX = () => S.mode === 'hold' ? holdT() : S.mode === 'tie' ? CL.TT : 0;
function applyMode() {
  const m = S.mode; UG.visible = m === 'uld'; RIG.visible = m === 'floor' || m === 'tie'; GF.visible = m === 'floor'; GT.visible = m === 'tie'; const near = m !== 'hold';
  HOLD.visible = LOADER.visible = TROLLEY.visible = !near; BARG.visible = m === 'hold' && S.view !== 'door' && S.view !== 'in'; setCut(isCut()); HOLD.userData.edge.visible = isCut() && S.view !== 'in'; HOLD.userData.port.visible = m === 'hold' && S.view === 'in'; BOARD.visible = S.view !== 'under'; setUlds(); for (const k of UORD) UI[k].g.visible = S.view !== 'end' || k === S.uld; shadowT = 0;
}
function people(t) {
  for (let i = 0; i < NP; i++) HM.hide(i); const put = (i, x, z, yaw, p, y0) => HM.set(i, V(x, (y0 || 0) + HIP, z), yaw, p === 'write' ? 0.1 : 0, HM.POSE[p]);
  if (S.mode === 'uld') { if (S.view !== 'end') put(2, 12 + UI[S.uld].x + 2.15, -15.2, Math.PI * 0.8, 'write'); put(3, 12 + 6.4, -12.2, 1.2, 'stand'); }
  if (S.mode === 'hold') { put(2, DX + 2.0, 3.55, Math.PI / 2, 'write', CFY + 0.1); put(3, DX - 3.2, 9.2, 0.6, 'point'); put(4, DX - 4.6, 7.0, 0.2, 'stand'); }
  if (S.mode === 'floor') { put(2, 13 + 4.5, -14.6, Math.PI, 'write'); put(3, 13 - 5.1, -13.2, 0.3, 'stand'); }
  if (S.mode === 'tie') { put(2, 13 - 4.4, -11.9, 0.3, 'write'); if (S.where === 'main') for (const [i, z] of [[4, -0.9], [5, 0.9]]) HM.set(i, V(13 + RL / 2 - 0.72, TOP + 0.6, -14 + z), 0, 0.05, HM.POSE.sit); }
  HM.done();
}
function runAll(t, dt) {
  const now = performance.now() / 1000; U.uT.value = now % 1000;
  if (S.mode === 'hold') runHold(t); if (S.mode === 'floor') runFloor(dt); if (S.mode === 'tie') runTie(t); people(t); VU.uClO.value.set(now * 6, now * 2);
}
function lightMode() {
  const n = S.night ? 1 : 0; STU.value = 0; U.uNight.value = n; U.uGrey.value = 0; VU.uCl.value.set(1300, 2100, 0.42, 1);
  hemiL.intensity = (n ? 0.3 : 0.5) + (isCut() ? 0.45 : S.mode === 'hold' ? 0 : 0.15); keyL.intensity = n ? 0.7 : 2.4; keyL.color.set(n ? 0xc4d4ff : 0xfff1dc); makeEnv(); WINL.emissiveIntensity = n ? 1.6 : 0; if (PIPE) PIPE.CU.uExp.value = n ? 2.3 : 0.92;
  const f = S.mode === 'hold' ? V(1.5, 0, 0) : V(12, 0, -13), k = S.mode === 'hold' ? 30 : 15; keyL.target.position.copy(f); keyL.position.copy(f).addScaledVector(SUN, 110); const c = keyL.shadow.camera; if (c.right !== k) { Object.assign(c, { left: -k, right: k, top: k, bottom: -k }); c.updateProjectionMatrix(); } keyL.target.updateMatrixWorld(); shadowT = 0;
}
