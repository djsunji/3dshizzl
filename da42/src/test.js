/* Nur in debug.html (DEBUG=1): Zugänge für automatische Tests. Mit window.__TEST = true vor dem Laden zeichnet die Seite nur auf Abruf. */
Object.assign(window.__da42, {
  parts, byId, FLOWS, PRESETS, LESSONS, INFO, idx: LES_IDX, les: LES,
  draw() { dirty = true; tick(0); }, sim(sec) { for (let i = 0; i < sec * 60; i++) { stepSim(E, 1 / 60); if (E.mode === 'takeoff') trace(); } dirty = true; updateFlows(0.4); tick(0.02); canNow = E.canopy; elNow = E.elev; pose(0); dirty = true; tick(0); syncRun(true); drawCharts(true); drawPanel(true); },
  cam(px, py, pz, tx, ty, tz, f) { camAnim = null; camera.position.set(px, py, pz); controls.target.set(tx, ty, tz); camera.fov = f || FOV; camera.updateProjectionMatrix(); controls.update(); dirty = true; tick(0); },
  select: id => select(id ? byId[id] : null), focus: id => focusPart(byId[id]), pick: (x, y) => { const p = pick(x, y); return p ? p.id : null; }, ev: s => eval(s),
  info() { let tris = 0; root.traverse(o => { if (o.isMesh && shownDeep(o)) { const n = (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; tris += n * (o.isInstancedMesh ? o.count : 1); } }); return JSON.stringify({ parts: parts.length, dots: flowMesh.count, tris: Math.round(tris), calls: renderer.info.render.calls }); }
});
