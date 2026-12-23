/* ====================== START ====================== */
setFuel(); syncPlanes();
runPreset(PRESETS[0], 0);
setPhase('park');
syncBar(); syncLive(true); renderInfo(); applyAnim(); drawDU(0);
systems(0); applyAnim(); duT = -1e9; drawDU(0);
$('load').classList.add('done');
window.PC24 = {
  camera, controls, scene, renderer, comps, byId, T, A, S, ANIM, goView, runPreset, setPhase, select, focusComp, PRESETS, poseGear, groundPose,
  setMode, showSysDoc, loadLesson, SYSDOC, LESSONS, PF, pr: () => PR, drawChart, setPF: o => { Object.assign(PF, o); PR = pfSolve(PF); pofSync(); },
  adv: (n, dt) => { for (let i = 0; i < n; i++) { step(dt || 0.05); stepCam(dt || 0.05); } shadowDirty = true; dirty = true; syncLive(); },
  touch: () => { shadowDirty = true; dirty = true; }, shadow: () => { shadowDirty = true; dirty = true; }
};
requestAnimationFrame(frame);
window.READY = true;
