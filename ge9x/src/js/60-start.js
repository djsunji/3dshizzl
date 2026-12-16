/* ---------- Start ---------- */
if (TOUCH) $('hint').textContent = 'One finger rotates, two fingers zoom and pan. Tap a part for details.';
tip.t = setTimeout(() => { if (hintBox) { hintBox = null; dirty = true; } $('hint').classList.add('gone'); }, 14000);
Rahmen.init({ onLayout: resize });
buildLessons();
resize();
renderInfo();
runPreset(PRESETS[0], 0);
if (!REDUCED) { E.master = true; E.lit = true; E.fuel = true; E.n2 = IDLE2; E.n1 = IDLE1; E.egt = 430; E.ff = 1000; E.heat = 0.3; }
else { S.flow = false; }
lesson(0);
syncUI(); syncEngineUI();
requestAnimationFrame(frame);
window.__ge9x = { FIG, FIGL, figOn, figClear: () => figClear(camera.position), fit: d => { const f = fitPose(d); return f ? { D: f.D, tgt: f.tgt.toArray() } : null; }, S, E, lesson, PARCEL, comps, byId, camera, controls, STN, bare: on => Rahmen.setMenu(!on), isBare: () => document.body.classList.contains('ar-bare'), lblCheck: () => LBL.filter(l => l.shown && !l.c.ghost).map(l => l.c.id + ':' + (VISB.at(l.c) ? 1 : 0)).join(' '), settled: () => !visDirty && !VISB.busy() && !camAnim && !lblAnim && !dirty && S.exTo == null, probe: (s, r, h) => VISB.probe(P3(s, r, h || 0)), skip() { stepCam(9); if (S.exTo != null) { S.explode = S.exTo; S.exTo = null; applyExplode(); syncUI(); } dirty = true; }, warp(t) { for (let i = 0; i < t / 0.05; i++) stepEngine(0.05); dirty = true; }, runPreset: id => runPreset(PRESETS.filter(p => p.id === id)[0], 0), select: id => select(id ? byId[id] : null), setWedge, setAx, goView: n => goView(n, 0), cam(px, py, pz, tx, ty, tz) { camAnim = null; camera.position.set(px, py, pz); controls.target.set(tx, ty, tz); controls.update(); dirty = true; }, set(k, v) { S[k] = v; applyCut(); applyExplode(); applyVis(); }, info() { let tris = 0, calls = 0; root.traverse(o => { if (o.isMesh) { calls++; const n = (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; tris += n * (o.isInstancedMesh ? o.count : 1); } }); return { comps: comps.length, tris: Math.round(tris), calls, pr }; } };
