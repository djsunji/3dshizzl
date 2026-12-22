/* Nur in debug.html (DEBUG=1): Zugänge für automatische Tests. Mit window.__TEST = true vor dem Laden zeichnet die Seite nur auf Abruf. */
Object.assign(window.__seneca, {
  parts, byId, FLOWS, PRESETS, LESSONS,
  draw() { dirty = true; tick(0); }, adv(sec, step) { const d = step || 1 / 30; for (let t = 0; t < sec; t += d) tick(d); dirty = true; tick(0); syncRun(true); drawCharts(true); drawPanel(true); },
  sim(sec) { for (let i = 0; i < sec * 60; i++) stepSim(E, 1 / 60); syncRun(true); },
  cam(px, py, pz, tx, ty, tz) { camAnim = null; camera.position.set(px, py, pz); controls.target.set(tx, ty, tz); controls.update(); dirty = true; tick(0); },
  preset: id => { runPreset(id); dirty = true; tick(0); }, select: id => select(id ? byId[id] : null), pick: (x, y) => { const p = pick(x, y); return p ? p.id : null; }, focus: id => focusPart(byId[id]),
  gas: () => JSON.stringify(MOV.gas.map(m => ({ v: m.visible, sh: shownDeep(m), o: +m.material.opacity.toFixed(2), c: m.material.color.getHexString(), z: +m.position.z.toFixed(3), s: +m.scale.z.toFixed(3), t: m.material.transparent, ro: m.renderOrder }))),
  anchors(lim) {                   // Abstand jedes Ankerpunkts zur Oberfläche seines Bauteils (nächster Punkt auf den Dreiecken), für die Kontrolle der Beschriftungen
    const out = [], tri = new T.Triangle(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), q = new T.Vector3(); root.updateMatrixWorld(true); lim = lim || 0.04;
    parts.forEach(p => { const an = INFO[p.id].a; if (!an) { out.push(p.id + ':kein Anker'); return; } const A = typeof an === 'function' ? toWorld(an()) : p.parent.localToWorld(new T.Vector3(an[0], an[1], an[2])); let best = 1e9, bp = null;
      p.g.traverse(m => { if (!m.isMesh || m.userData.cap || m === flowMesh || partOf(m) !== p || m.isInstancedMesh) return; const pos = m.geometry.attributes.position, idx = m.geometry.index, n = idx ? idx.count : pos.count, mw = m.matrixWorld;
        for (let i = 0; i + 2 < n; i += 3) { const i0 = idx ? idx.getX(i) : i, i1 = idx ? idx.getX(i + 1) : i + 1, i2 = idx ? idx.getX(i + 2) : i + 2;
          a.fromBufferAttribute(pos, i0).applyMatrix4(mw); b.fromBufferAttribute(pos, i1).applyMatrix4(mw); c.fromBufferAttribute(pos, i2).applyMatrix4(mw); tri.set(a, b, c); tri.closestPointToPoint(A, q); const d = q.distanceTo(A); if (d < best) { best = d; bp = q.clone(); } } });
      if (!bp) { out.push(p.id + ':ohne Körper'); return; }
      if (best > lim) { const r = p.parent.worldToLocal(bp.clone()); out.push(p.id + ':' + best.toFixed(2) + ' -> [' + r.x.toFixed(2) + ', ' + r.y.toFixed(2) + ', ' + r.z.toFixed(2) + ']'); } });
    return out.join('\n');
  },
  lost: () => renderer.getContext().isContextLost(),
  ev: s => eval(s),
  set(k, v) { S[k] = v; applyVis(); syncView(); }, explode: e => setExplode(e, false), crank(t) { E.th = t; },
  info() { let tris = 0, calls = 0; root.traverse(o => { if (o.isMesh && shownDeep(o)) { calls++; const n = (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; tris += n * (o.isInstancedMesh ? o.count : 1); } }); return JSON.stringify({ parts: parts.length, flows: FLOWS.length, dots: flowMesh.count, tris: Math.round(tris), calls: calls, gl: renderer.info.render.calls }); }
});
