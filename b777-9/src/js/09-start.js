/* ====================== START ====================== */
flexPatch();   // auch Kabine, Systeme und Lichter biegen mit
setFuel();
runPreset(PRESETS[0], 0);
setPhase('park');
syncBar(); syncLive(true); renderInfo(); applyAnim();
A.door = 0; A.apuFlap = 1; A.apuN = 1; systems(0); applyAnim();
$('load').classList.add('done');
window.B777 = {
  camera, controls, scene, renderer, comps, byId, A, S, ANIM, goView, runPreset, setPhase, select, focusComp, PRESETS, poseGear, setMode, showStop, TOUR, setCompare, flyView,
  touch: () => { shadowDirty = true; dirty = true; }
};
requestAnimationFrame(frame);
window.B777.dbg = { fpt, tOf, tOfZ, halfW, FT, FB, FW, NU, CWIN, s3, W, HT, VT, gnd, root, ENV, foilPt };
window.READY = true;
