/* Nur in debug.html (DEBUG=1): Zugänge für automatische Tests. Mit window.__TEST = true vor dem Laden zeichnet die Seite nur auf Abruf. */
Object.assign(window.__c172, {
  parts, byId, FLOWS, PRESETS, LESSONS,
  draw() { dirty = true; tick(0); }, adv(sec, step) { const d = step || 1 / 30; for (let t = 0; t < sec; t += d) tick(d); dirty = true; tick(0); syncRun(true); drawCharts(true); drawPanel(true); },
  sim(sec) { for (let i = 0; i < sec * 60; i++) stepSim(E, 1 / 60); syncRun(true); },
  cam(px, py, pz, tx, ty, tz) { camAnim = null; camera.position.set(px, py, pz); controls.target.set(tx, ty, tz); controls.update(); dirty = true; tick(0); },
  preset: id => { runPreset(id); dirty = true; tick(0); }, select: id => select(id ? byId[id] : null), pick: (x, y) => { const p = pick(x, y); return p ? p.id : null; }, focus: id => focusPart(byId[id]),
  gas: () => JSON.stringify(MOV.gas.map(m => ({ v: m.visible, sh: shownDeep(m), o: +m.material.opacity.toFixed(2), c: m.material.color.getHexString(), z: +m.position.z.toFixed(3), s: +m.scale.z.toFixed(3), t: m.material.transparent, ro: m.renderOrder }))),
  anchors() {                      // Abstand jedes Ankerpunkts zum nächsten Punkt seines Bauteils, für die Kontrolle der Beschriftungen
    const out = [], v = new T.Vector3(); root.updateMatrixWorld(true);
    parts.forEach(p => { const a = INFO[p.id].a; if (!a) { out.push(p.id + ':kein Anker'); return; } const A = new T.Vector3(a[0], a[1], a[2]); let best = 1e9, bp = null;
      p.g.traverse(m => { if (!m.isMesh || m.userData.cap || m === flowMesh || partOf(m) !== p) return; const pos = m.geometry.attributes.position, st = Math.max(1, Math.floor(pos.count / 4000)); for (let i = 0; i < pos.count; i += st) { v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); const d = v.distanceTo(A); if (d < best) { best = d; bp = v.clone(); } } });
      if (!bp) { out.push(p.id + ':ohne Körper'); return; }
      if (best > 0.09) out.push(p.id + ':' + best.toFixed(2) + ' -> [' + bp.x.toFixed(2) + ', ' + bp.y.toFixed(2) + ', ' + bp.z.toFixed(2) + ']'); });
    return out.join('\n');
  },
  lost: () => renderer.getContext().isContextLost(),
  set(k, v) { S[k] = v; applyVis(); syncView(); }, explode: e => setExplode(e, false), crank(t) { E.th = t; },
  info() { let tris = 0, calls = 0; root.traverse(o => { if (o.isMesh && shownDeep(o)) { calls++; const n = (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; tris += n * (o.isInstancedMesh ? o.count : 1); } }); return JSON.stringify({ parts: parts.length, flows: FLOWS.length, dots: flowMesh.count, tris: Math.round(tris), calls: calls, gl: renderer.info.render.calls }); }
});
