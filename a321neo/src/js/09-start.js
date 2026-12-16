/* ====================== START ====================== */
FUEL.plane.constant = lerp(-1.78, 0.62, A.fuel / 100);
runPreset(PRESETS[0], 0);
setPhase('park');
syncBar(); syncLive(true); renderInfo(); applyAnim(); drawMCDU(DU.mcdu); drawDU(1e9);
/* Startzustand: Parkposition, Türen zu (Dejan 15.12.2026), APU läuft schon */
A.door = 0; A.apuFlap = 1; A.apuN = 1; systems(0); applyAnim(); drawDU(2e9);
$('load').classList.add('done');
window.A321 = {
  camera, controls, scene, renderer, comps, byId, T, A, S, ANIM, goView, runPreset, setPhase, select, focusComp, PRESETS, poseGear,
  setMode, showSysDoc, loadLesson, SYSDOC, LESSONS, PF, setLivery, LIVS, livery: () => LIVI, pr: () => PR, drawChart, setPF: o => { Object.assign(PF, o); PR = pfSolve(PF); pofSync(); },
  touch: () => { shadowDirty = true; dirty = true; }, shadow: () => { shadowDirty = true; dirty = true; },
  G: { FT, FB, FW, YCF, halfW, yOfZ, sec, secPt, fpt, tOfP, xOfYZ, cwRing, CWIN, WS, wsY, COCKPIT }
};
requestAnimationFrame(frame);
window.READY = true;
