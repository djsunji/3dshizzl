/* Nur in debug.html (DEBUG=1): Zugänge für automatische Tests. Mit window.__TEST = true vor dem Laden zeichnet die Seite nur auf Abruf. */
Object.assign(window.__c172, {
  parts, byId, FLOWS, PRESETS, LESSONS,
  draw() { dirty = true; tick(0); }, adv(sec, step) { const d = step || 1 / 30; for (let t = 0; t < sec; t += d) tick(d); dirty = true; tick(0); syncRun(true); drawCharts(true); drawPanel(true); },
  sim(sec) { for (let i = 0; i < sec * 60; i++) stepSim(E, 1 / 60); syncRun(true); },
  cam(px, py, pz, tx, ty, tz) { camAnim = null; camera.position.set(px, py, pz); controls.target.set(tx, ty, tz); controls.update(); dirty = true; tick(0); },
  preset: id => { runPreset(id); dirty = true; tick(0); }, select: id => select(id ? byId[id] : null), pick: (x, y) => { const p = pick(x, y); return p ? p.id : null; }, focus: id => focusPart(byId[id]),
  gas: () => JSON.stringify(MOV.gas.map(m => ({ v: m.visible, sh: shownDeep(m), o: +m.material.opacity.toFixed(2), c: m.material.color.getHexString(), z: +m.position.z.toFixed(3), s: +m.scale.z.toFixed(3), t: m.material.transparent, ro: m.renderOrder }))),
  anchors(lim) {                   // Abstand jedes Ankerpunkts zur Oberfläche seines Bauteils (nächster Punkt auf den Dreiecken), für die Kontrolle der Beschriftungen
    const out = [], tri = new T.Triangle(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), q = new T.Vector3(); root.updateMatrixWorld(true); lim = lim || 0.04;
    const W = typeof toWorld === 'function' ? toWorld : (v => v.applyMatrix4(root.matrixWorld));
    parts.forEach(p => { const an = INFO[p.id].a; if (!an) { out.push(p.id + ':kein Anker'); return; } const A = W(new T.Vector3(an[0], an[1], an[2])); let best = 1e9, bp = null;
      p.g.traverse(m => { if (!m.isMesh || m.userData.cap || m === flowMesh || partOf(m) !== p || m.isInstancedMesh) return; const pos = m.geometry.attributes.position, idx = m.geometry.index, n = idx ? idx.count : pos.count, mw = m.matrixWorld;
        for (let i = 0; i + 2 < n; i += 3) { const i0 = idx ? idx.getX(i) : i, i1 = idx ? idx.getX(i + 1) : i + 1, i2 = idx ? idx.getX(i + 2) : i + 2;
          a.fromBufferAttribute(pos, i0).applyMatrix4(mw); b.fromBufferAttribute(pos, i1).applyMatrix4(mw); c.fromBufferAttribute(pos, i2).applyMatrix4(mw); tri.set(a, b, c); tri.closestPointToPoint(A, q); const d = q.distanceTo(A); if (d < best) { best = d; bp = q.clone(); } } });
      if (!bp) { out.push(p.id + ':ohne Körper'); return; }
      if (best > lim) { const r = root.worldToLocal(bp.clone()); out.push(p.id + ':' + best.toFixed(2) + ' -> [' + r.x.toFixed(2) + ', ' + r.y.toFixed(2) + ', ' + r.z.toFixed(2) + ']'); } });
    return out.join('\n');
  },
  lost: () => renderer.getContext().isContextLost(),
  ev: s => eval(s),
  aussen(tol, nur) {              // Bauteile mit Punkten ausserhalb der Aussenhaut (Rumpf, Haube, Flügel, Leitwerk): grösster Abstand je Bauteil, im Flugzeugsystem
    const skipGrp = { airframe: 1 }, okId = { 'pitot-tube': 1, 'fuel-vent': 1, 'fuel-drains': 1, 'cooling-air': 1, flaps: 1, ailerons: 1, elevator: 1, 'trim-tab': 1, rudder: 1, 'main-gear': 1, brakes: 1, 'nose-gear': 1, 'wheel-fairings': 1, 'brake-lines': 1, 'nav-lights': 1, strobes: 1, beacon: 1, 'landing-lights': 1, antennas: 1, gas: 1 };
    root.updateMatrixWorld(true); tol = tol || 0.004;
    const out = [], v = new T.Vector3(), inv = new T.Matrix4().copy(root.matrixWorld).invert(), polys = {};
    const poly = x => { const key = Math.round(x * 200); if (!polys[key]) { const f = fusAt(key / 200), P = [[0, f[1]]]; for (let k = 0; k <= 24; k++) P.push(fusPt(f, k)); P.push([0, f[8]]); polys[key] = P; } return polys[key]; };
    const dPoly = (P, z, y) => { let ins = false, d = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j];
        if ((a[1] > y) !== (b[1] > y) && z < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) ins = !ins;
        const ex = b[0] - a[0], ey = b[1] - a[1], L = ex * ex + ey * ey, t = L ? Math.max(0, Math.min(1, ((z - a[0]) * ex + (y - a[1]) * ey) / L)) : 0; d = Math.min(d, Math.hypot(z - a[0] - t * ex, y - a[1] - t * ey)); }
      return ins ? 0 : d; };
    const dist = p => { const az = Math.abs(p.z); let d = 1e9;
      if (p.x <= 0.955 && p.x >= -6.27) d = dPoly(poly(p.x), az, p.y); else if (p.x > 0.955 && p.x < 1.31) d = Math.max(0, Math.hypot(p.y, p.z) - 0.125);
      if (d > 0 && az > WING.root - 0.03 && az < 5.5) { const w = wingSec(az), xc = (w.x - p.x) / w.c; if (xc > -0.005 && xc < 1.005) { const q = clamp(xc, 0, 1), yu = wingPt(az, q, true).y, yl = wingPt(az, q, false).y; d = Math.min(d, p.y > yu ? p.y - yu : p.y < yl ? yl - p.y : 0); } }
      if (d > 0 && p.x < -4.8 && p.y > VT.y0 - 0.1 && p.y < VT.y1) { const w = vtSec(p.y), xc = (w.le - p.x) / w.c; if (xc > 0 && xc < 1) d = Math.min(d, Math.max(0, az - w.c * foilY(S07, xc, true))); }
      if (d > 0 && p.x < -5.1 && az < HT.z1) { const w = htSec(az), xc = (w.le - p.x) / w.c; if (xc > 0 && xc < 1) d = Math.min(d, Math.max(0, Math.abs(p.y - HT.y) - w.c * foilY(S09, xc, true))); }
      return d; };
    parts.forEach(p => { if (nur ? p.id !== nur : (skipGrp[p.grp] || okId[p.id])) return; let worst = 0, wp = null, n = 0;
      p.g.traverse(m => { if (!m.isMesh || m.userData.cap || m.isInstancedMesh || m.isPoints || partOf(m) !== p) return; const pos = m.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld).applyMatrix4(inv); const d = dist(v); if (d > tol) n++; if (d > worst) { worst = d; wp = v.clone(); } } });
      if (worst > tol) out.push(p.id + ': ' + (worst * 1000).toFixed(0) + ' mm bei [' + wp.x.toFixed(2) + ', ' + wp.y.toFixed(2) + ', ' + wp.z.toFixed(2) + '], ' + n + ' Punkte'); });
    return out.join('\n');
  },
  set(k, v) { S[k] = v; applyVis(); syncView(); }, explode: e => setExplode(e, false), crank(t) { E.th = t; },
  foto(k) {                       // Bild mit der Kamera eines Fotos (Flugzeugsystem, ohne Boden), als PNG mit durchsichtigem Grund. k = { w, h, f, R, C }
    const cam = new T.PerspectiveCamera(2 * Math.atan(k.h / 2 / k.f) / D2R, k.w / k.h, 5, 300), R = k.R, C = k.C, rz = root.rotation.z, hid = [];
    cam.matrixAutoUpdate = false; cam.matrix.set(R[0][0], R[1][0], R[2][0], C[0], R[0][1], R[1][1], R[2][1], C[1], R[0][2], R[1][2], R[2][2], C[2], 0, 0, 0, 1); cam.updateMatrixWorld(true);
    root.rotation.z = 0; root.updateMatrixWorld(true); scene.children.forEach(o => { if (o !== root && !o.isLight && o.visible) { o.visible = false; hid.push(o); } });
    const size = renderer.getSize(new T.Vector2()), pr = renderer.getPixelRatio(); renderer.setPixelRatio(1); renderer.setSize(k.w, k.h, false); renderer.render(scene, cam);
    const url = renderer.domElement.toDataURL('image/png');
    root.rotation.z = rz; root.updateMatrixWorld(true); hid.forEach(o => { o.visible = true; }); renderer.setPixelRatio(pr); renderer.setSize(size.x, size.y, false); dirty = true;
    return url;
  },
  info() { let tris = 0, calls = 0; root.traverse(o => { if (o.isMesh && shownDeep(o)) { calls++; const n = (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; tris += n * (o.isInstancedMesh ? o.count : 1); } }); return JSON.stringify({ parts: parts.length, flows: FLOWS.length, dots: flowMesh.count, tris: Math.round(tris), calls: calls, gl: renderer.info.render.calls }); }
});
