/* ====================== START ====================== */
FUEL.plane.constant = lerp(1.38, 2.06, A.fuel / 100);
runPreset(PRESETS[0], 0);
setPhase('park');
syncCtl(); syncLive(true); renderInfo(); applyAnim(); drawDU(1);
$('load').classList.add('done');
window.D8 = { camera, controls, scene, renderer, comps, byId, T, A, S, ENG, HY, ANIM, goView, runPreset, setPhase, select, focusComp, PRESETS, syncCtl,
  setMode, loadLesson, LESSONS, pofView, PF, syncPof, SYSDOC, showSysDoc, touch: () => { shadowDirty = true; dirty = true; }, geo: { halfW, FT, FB, FW, fpt } };
requestAnimationFrame(frame);
window.READY = true;
