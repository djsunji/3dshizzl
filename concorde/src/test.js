/* Nur in debug.html (DEBUG=1): Zugänge für automatische Tests. Mit window.__TEST = true vor dem Laden zeichnet die Seite nur auf Abruf. */
Object.assign(window.__concorde, {
  parts, byId, FLOWS, PRESETS, LESSONS,
  draw() { dirty = true; tick(0); }, adv(sec, step) { const d = step || 1 / 30; S.mute = true; for (let t = 0; t < sec; t += d) tick(d); S.mute = false; dirty = true; tick(0); syncRun(true); drawCharts(true); drawPanel(true); },
  sim(sec) { for (let i = 0; i < sec * 60; i++) stepSim(E, 1 / 60); syncRun(true); },
  cam(px, py, pz, tx, ty, tz) { camAnim = null; camera.position.set(px, py, pz); controls.target.set(tx, ty, tz); controls.update(); dirty = true; tick(0); },
  preset: id => { runPreset(id); dirty = true; tick(0); }, select: id => select(id ? byId[id] : null), pick: (x, y) => { const p = pick(x, y); return p ? p.id : null; }, focus: id => focusPart(byId[id]),
  anchors(lim) {                   // Abstand jedes Ankerpunkts zur Oberfläche seines Bauteils (nächster Punkt auf den Dreiecken), für die Kontrolle der Beschriftungen
    const out = [], tri = new T.Triangle(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), q = new T.Vector3(); root.updateMatrixWorld(true); lim = lim || 0.04;
    const W = typeof toWorld === 'function' ? toWorld : (v => v.applyMatrix4(root.matrixWorld));
    parts.forEach(p => { const an = INFO[p.id].a; if (!an) { out.push(p.id + ':kein Anker'); return; } const A = W(new T.Vector3(an[0], an[1], an[2])); let best = 1e9, bp = null;
      p.g.traverse(m => { if (!m.isMesh || m.userData.cap || m === flowMesh || partOf(m) !== p || m.isInstancedMesh || !m.geometry.attributes.position) return; const pos = m.geometry.attributes.position, idx = m.geometry.index, n = idx ? idx.count : pos.count, mw = m.matrixWorld;
        for (let i = 0; i + 2 < n; i += 3) { const i0 = idx ? idx.getX(i) : i, i1 = idx ? idx.getX(i + 1) : i + 1, i2 = idx ? idx.getX(i + 2) : i + 2;
          a.fromBufferAttribute(pos, i0).applyMatrix4(mw); b.fromBufferAttribute(pos, i1).applyMatrix4(mw); c.fromBufferAttribute(pos, i2).applyMatrix4(mw); tri.set(a, b, c); tri.closestPointToPoint(A, q); const d = q.distanceTo(A); if (d < best) { best = d; bp = q.clone(); } } });
      if (!bp) { out.push(p.id + ':ohne Körper'); return; }
      if (best > lim) { const r = root.worldToLocal(bp.clone()); out.push(p.id + ':' + best.toFixed(2) + ' -> [' + r.x.toFixed(2) + ', ' + r.y.toFixed(2) + ', ' + r.z.toFixed(2) + ']'); } });
    return out.join('\n');
  },
  poke(lim) {                      // Punkte der inneren Bauteile, die aus Rumpf, Flügel, Gondel oder Flosse ragen
    const out = [], v = new T.Vector3(); root.updateMatrixWorld(true); lim = lim || 0.012;
    const deep = p => { const d = NX - p.x, z = Math.abs(p.z), y = p.y; if (d < 0 || d > 61.6) return 9; let b = 9; const c = fusC(d), m = midY(c), h = y > m ? c[2] - m : m - c[3]; b = Math.min(b, (Math.hypot(z / c[1], (y - m) / h) - 1) * Math.min(c[1], h)); if (d > 20.5 && d < 46.8 && z < 1.75) b = Math.min(b, Math.max(botAt(d) - 0.08 - y, y - 5)); if (z < 12.75 && d > WG.le(z) && d < WG.te(z)) b = Math.min(b, Math.max(y - wingY(z, d, 1), wingY(z, d, -1) - y)); if (d > 35.5 && d < 46.6 && z > 4.16 && z < 6.95) b = Math.min(b, Math.max(nacBot(d) - y, y - 4.4)); if (y > 6.5 && y < 12 && d > FIN.le(y) && d < FIN.te(y)) b = Math.min(b, z - finT(y, d)); return b; };
    parts.forEach(p => { if (['fuel', 'hyd', 'elec', 'avio', 'cockpit', 'cabin'].indexOf(p.grp) < 0 || p.id === 'ground-air-cart') return; let w = 0, at = null, n = 0; p.g.traverse(m => { if (!m.isMesh || !m.geometry.attributes.position || m.isInstancedMesh) return; const q = m.geometry.attributes.position; for (let i = 0; i < q.count; i += 3) { root.worldToLocal(v.fromBufferAttribute(q, i).applyMatrix4(m.matrixWorld)); const k = deep(v); if (k > lim) n++; if (k > w) { w = k; at = [(NX - v.x).toFixed(2), v.y.toFixed(2), v.z.toFixed(2)]; } } }); if (w > lim) out.push(p.id + ' ' + w.toFixed(2) + ' d,y,z=' + at + ' n=' + n); });
    return out.join('\n');
  },
  lost: () => renderer.getContext().isContextLost(),
  ev: s => eval(s),
  set(k, v) { S[k] = v; applyVis(); syncView(); },
  info() { let tris = 0, calls = 0; root.traverse(o => { if (o.isMesh && shownDeep(o)) { calls++; const n = (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; tris += n * (o.isInstancedMesh ? o.count : 1); } }); return JSON.stringify({ parts: parts.length, flows: FLOWS.length, dots: flowMesh.count, tris: Math.round(tris), calls: calls, gl: renderer.info.render.calls }); }
});
