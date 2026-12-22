/* Nur in debug.html (DEBUG=1): Zugänge für automatische Tests. Mit window.__TEST = true vor dem Laden zeichnet die Seite nur auf Abruf. */
Object.assign(window.__r44, {
  parts, byId, FLOWS, PRESETS, LESSONS, INFO, idx: LES_IDX, les: LES,
  draw() { dirty = true; tick(0); }, sim(sec) { for (let i = 0; i < sec * 60; i++) { stepSim(E, 1 / 60); if (E.mode === 'auto' && i % 8 === 0) TRACE.push([E.tAuto, E.rot, E.h / FT]); } dirty = true; updateFlows(0.4); tick(0.02); syncRun(true); drawCharts(true); drawPanel(true); },
  cam(px, py, pz, tx, ty, tz, f) { camAnim = null; camera.position.set(px, py, pz); controls.target.set(tx, ty, tz); camera.fov = f || FOV; camera.updateProjectionMatrix(); controls.update(); dirty = true; tick(0); },
  select: id => select(id ? byId[id] : null), focus: id => focusPart(byId[id]), pick: (x, y) => { const p = pick(x, y); return p ? p.id : null; }, ev: s => eval(s),
  /* Abstand jedes Ankerpunkts zur Oberfläche seines Bauteils, für die Kontrolle der Beschriftungen */
  anchors(lim) {
    const out = [], tri = new T.Triangle(), a = V(0, 0, 0), b = V(0, 0, 0), c = V(0, 0, 0), q = V(0, 0, 0); scene.updateMatrixWorld(true); lim = lim || 0.05;
    parts.forEach(p => { const an = INFO[p.id] && INFO[p.id].a; if (!an) { out.push(p.id + ': kein Text oder Anker'); return; } const A = toWorld(V(an[0], an[1], an[2])); let best = 1e9, bp = null;
      p.g.traverse(m => { if (!m.isMesh || m === flowMesh || m === blur || m === discMesh || m === P_TROT.blur) return; const pos = m.geometry.attributes.position, ix = m.geometry.index, n = ix ? ix.count : pos.count;
        for (let i = 0; i + 2 < n; i += 3) { a.fromBufferAttribute(pos, ix ? ix.getX(i) : i).applyMatrix4(m.matrixWorld); b.fromBufferAttribute(pos, ix ? ix.getX(i + 1) : i + 1).applyMatrix4(m.matrixWorld); c.fromBufferAttribute(pos, ix ? ix.getX(i + 2) : i + 2).applyMatrix4(m.matrixWorld); tri.set(a, b, c); tri.closestPointToPoint(A, q); const d = q.distanceTo(A); if (d < best) { best = d; bp = q.clone(); } } });
      if (!bp) out.push(p.id + ': ohne Körper'); else if (best > lim) out.push(p.id + ': ' + best.toFixed(2) + ' -> [' + [bp.x, bp.y, bp.z].map(v => v.toFixed(2)).join(', ') + ']'); });
    return out.join('\n');
  },
  info() { let tris = 0; root.traverse(o => { if (o.isMesh && shownDeep(o)) { const n = (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; tris += n * (o.isInstancedMesh ? o.count : 1); } }); return JSON.stringify({ parts: parts.length, dots: flowMesh.count, tris: Math.round(tris), calls: renderer.info.render.calls }); }
});
