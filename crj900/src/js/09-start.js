/* ====================== START ====================== */
setFuel(); syncPlanes();
runPreset(PRESETS[0], 0);
setPhase('park');
syncBar(); syncLive(true); renderInfo(); applyAnim(); drawDU(1e9);
/* Startzustand: Parkposition, Türen zu (Dejan 15.12.2026), APU läuft schon */
A.door = 0; A.apuFlap = 1; A.apuN = 1; systems(0); applyAnim(); drawDU(2e9);
$('load').classList.add('done');
window.A321 = {
  camera, controls, scene, renderer, comps, byId, T, A, S, ANIM, goView, runPreset, setPhase, select, focusComp, PRESETS, poseGear, groundPose,
  setMode, showSysDoc, loadLesson, SYSDOC, LESSONS, PF, pr: () => PR, drawChart, setPF: o => { Object.assign(PF, o); PR = pfSolve(PF); pofSync(); },
  touch: () => { shadowDirty = true; dirty = true; }, shadow: () => { shadowDirty = true; dirty = true; }
};
requestAnimationFrame(frame);
window.READY = true;
