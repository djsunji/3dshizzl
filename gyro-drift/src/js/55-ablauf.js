// Ablauf je Ort: sichtbar, Zeit, Licht.
const isFly = () => S.mode === 'fly', TMAX = () => S.mode === 'bench' ? GYR.BT : S.mode === 'earth' ? EPL() : S.mode === 'inst' ? IT : GYR.PROG[S.prog].map.slice(-1)[0][0];
const EPL = () => S.T <= 6 ? 16 : 24, eT = () => S.t / EPL() * S.T;      // Laufzeit der Erdkugel in Sekunden, gezeigte Zeit in Stunden
function applyMode() { const m = S.mode; BEN.visible = m === 'bench'; EG.visible = m === 'earth'; ING.visible = m === 'inst'; FG.visible = LAND.visible = m === 'fly'; if (m !== 'fly') TBM.visible = false; shadowT = 0; }
function runAll(t, dt) { const now = performance.now() / 1000; U.uT.value = now % 1000; const m = S.mode; if (m === 'bench') runBench(t, dt); if (m === 'earth') runEarth(eT(), dt); if (m === 'inst') runInst(t, dt); if (m === 'fly') runFly(t, dt); VU.uClO.value.set(now * 5, now * 2); }
let shadowT = 0;
function lightMode() {
  const f = isFly(), sp = S.mode === 'earth', n = S.night ? 1 : 0; STU.value = f ? 0 : 1; U.uNight.value = 0; U.uGrey.value = f && n ? 0.45 : 0; VU.uCl.value.set(1750, 2550, 0.44, f ? 1 : 0);
  const Q = sp ? ['#101b33', '#03060d'] : n ? ['#1d2a40', '#0a1220'] : ['#eaf1f9', '#c0cfe0'], k = sp ? 0.7 : n ? 1.6 : 2.1; STA.value = lin(Q[0]).multiplyScalar(k); STB.value = lin(Q[1]).multiplyScalar(k);
  if (f) { hemiL.intensity = 0.55; keyL.intensity = n ? 1.7 : 2.5; keyL.color.set(0xfff1dc); makeEnv(); } else { hemiL.intensity = sp ? 0.5 : n ? 0.3 : 0.28; keyL.intensity = sp ? 1.7 : n ? 1.3 : 1.25; keyL.color.set(0xfff6ea); studioEnv(); }
  if (PIPE) PIPE.CU.uExp.value = f && n ? 0.74 : 0.92; keyL.castShadow = !sp; const s = f ? 9 : 6.5; Object.assign(keyL.shadow.camera, { left: -s, right: s, top: s, bottom: -s }); keyL.shadow.camera.updateProjectionMatrix(); sunAt();
}
function sunAt() { const c = isFly() ? FG.position : V(0, 0, 0), d = S.mode === 'earth' ? V(-0.55, 0.45, 0.72).normalize() : isFly() ? SUN : V(-0.42, 0.74, 0.52).normalize(); keyL.target.position.copy(c); keyL.position.copy(c).addScaledVector(d, 110); keyL.target.updateMatrixWorld(); }
