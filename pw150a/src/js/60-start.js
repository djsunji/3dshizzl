/* ---------- Start ---------- */
if (TOUCH) $('hint').textContent = 'One finger rotates, two fingers zoom and pan. Tap a part for details.';
setTimeout(() => { if (hintBox) { hintBox = null; dirty = true; } $('hint').classList.add('gone'); }, 14000);
Rahmen.init({ onLayout: resize });
buildLessons();
resize();
renderInfo();
runPreset(PRESETS[0], 0);
/* beim Laden läuft das Triebwerk im Flugleerlauf; wer weniger Bewegung wünscht, bekommt es abgestellt mit Blättern in Segelstellung */
if (!REDUCED) { E.master = true; E.lit = true; E.fuel = true; E.pf = PF_FI; E.nh = nhOf(PF_FI); E.nl = nlOf(E.nh); E.beta = B_FI; E.np = NP100 * Math.cbrt(PF_FI / kOf(B_FI)); E.itt = ittOf(PF_FI); E.ff = ffOf(PF_FI); E.heat = 0.3 + 0.7 * Math.pow(PF_FI, 0.6); }
else { S.flow = false; }
setPla(35); setPitch(E.beta); setRot(); bladeAnchor();
lesson(0);
syncUI(); syncEngineUI();
requestAnimationFrame(frame);
window.__pw150a = { S, E, PROP, GEAR, lesson, PARCEL, comps, byId, camera, controls, STN, bare: on => Rahmen.setMenu(!on), isBare: () => document.body.classList.contains('ar-bare'), lblCheck: () => LBL.filter(l => l.shown && !l.c.ghost && !(l.c.free && VISB.off())).map(l => l.c.id + ':' + (VISB.at(l.c) ? 1 : 0)).join(' '), settled: () => !visDirty && !VISB.busy() && !camAnim && !lblAnim && !dirty && S.exTo == null, probe: (s, r, h) => VISB.probe(P3(s, r, h || 0)), skip() { stepCam(9); if (S.exTo != null) { S.explode = S.exTo; S.exTo = null; applyExplode(); syncUI(); } dirty = true; }, warp(t) { for (let i = 0; i < t / 0.05; i++) stepEngine(0.05); dirty = true; }, runPreset: id => runPreset(PRESETS.filter(p => p.id === id)[0], 0), select: id => select(id ? byId[id] : null), setWedge, setAx, goView: n => goView(n, 0), cam(px, py, pz, tx, ty, tz) { camAnim = null; camera.position.set(px, py, pz); controls.target.set(tx, ty, tz); controls.update(); dirty = true; }, set(k, v) { S[k] = v; applyCut(); applyExplode(); applyVis(); }, eng(k, v) { E[k] = v; if (k === 'pla') $('lever').value = v; dirty = true; }, info() { let tris = 0, calls = 0; root.traverse(o => { if (o.isMesh) { calls++; const n = (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; tris += n * (o.isInstancedMesh ? o.count : 1); } }); return { comps: comps.length, tris: Math.round(tris), calls, pr }; } };
