/* C-130H Hercules, Teil 70: Start */
[P_FUS, P_SPON, P_RAMP, P_ADOOR, P_DOOR].forEach(p => faceOut(p.g));
fuseAll(root);
shadowsOn(['fuselage', 'wings', 'fin', 'tailplane', 'sponsons', 'ailerons', 'flaps', 'elevators', 'rudder', 'nacelles', 'spinners', 'propeller-blades', 'exhaust', 'nose-gear', 'main-gear', 'gear-doors', 'ramp', 'cargo-door', 'crew-door', 'external-tank-left', 'external-tank-right'].filter(i => byId[i]));
ENV.traverse(o => { if (o.isMesh && o.material.isMeshStandardMaterial && !o.material.transparent) o.receiveShadow = true; });
buildFlows(); buildRun(); buildList(); buildLessons(); buildView(); syncInfo();
if (TOUCH) $('hint').textContent = 'One finger rotates, two fingers zoom and pan. Tap a part for details.';
setTimeout(() => $('hint').classList.add('gone'), 14000);
Rahmen.init({ onLayout: resize, onTab() { drawCharts(true); dirty = true; } });
window.addEventListener('resize', resize);
resize();
if (REDUCED) S.flows = false;
lesson(LESSONS.findIndex(l => l.set), true);
if (camAnim) { camera.position.copy(camAnim.p1); controls.target.copy(camAnim.t1); camera.fov = camAnim.f1; camera.updateProjectionMatrix(); camAnim = null; controls.update(); }      // erste Ansicht ohne Kamerafahrt
drawPanel(true); syncRun(true);
$('load').classList.add('done');
window.__c130 = { ready: true, state: E, view: S, lesson: lesson, act: act };
/*TEST*/
if (!TESTMODE) requestAnimationFrame(t => { lastT = t; frame(t); });
