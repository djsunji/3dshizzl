/* H125, Teil 70: Start */
fuseAll(root);
buildFlows(); buildRun(); buildList(); buildLessons(); buildView();
if (TOUCH) $('hint').textContent = 'One finger rotates, two fingers zoom and pan. Tap a part for details.';
setTimeout(() => $('hint').classList.add('gone'), 14000);
Rahmen.init({ onLayout: resize, onTab() { syncRun(true); dirty = true; } });
window.addEventListener('resize', resize);
resize();
if (REDUCED) S.flows = false;
if (S.lesson < 0) lesson(LESSONS.findIndex(l => l.set));
if (camAnim) { camera.position.copy(camAnim.p1); controls.target.copy(camAnim.t1); camera.fov = camAnim.f1; camera.updateProjectionMatrix(); camAnim = null; controls.update(); }      // erste Ansicht ohne Kamerafahrt
drawPanel(true); syncRun(true);
$('load').classList.add('done');
window.__h125 = { ready: true, state: E, view: S, lesson: lesson, act: act };
/*TEST*/
if (!TESTMODE) requestAnimationFrame(t => { lastT = t; frame(t); });
