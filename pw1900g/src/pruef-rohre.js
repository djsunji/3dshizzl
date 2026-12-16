/* Durchdringungsprüfung für Leitungen, läuft im Testbrowser (shot.js, Schritt {"evf": "pruef-rohre.js"}).
   Entlang jeder Leitung (pipeGeo, Liste PIPES) werden Strahlen auf der Mittellinie und auf vier Linien knapp ausserhalb des Mantels geschossen.
   Gemeldet wird, wo eine Leitung die Oberfläche eines Teils schneidet. Die Enden (3 cm) zählen nicht, dort stecken Leitungen
   absichtlich in Anschlüssen. Mantellinien zählen nur gegen fremde Bauteile, weil sie am eigenen Bogen streifen können.
   Leitungen, die als Kranz vervielfältigt werden (Anschlussleitungen der Düsen), stehen nur einmal in der Liste. */
(() => {
  const T = THREE, E = __eng, meshes = [], out = [];
  E.comps.forEach(c => { c.g.updateMatrixWorld(true); c.g.traverse(o => { if (o.isMesh && !o.userData.nopick) meshes.push({ o, cid: c.id }); }); });
  const ray = new T.Raycaster(), a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3(), u = new T.Vector3(), v = new T.Vector3(), q = new T.Vector3(), UP = new T.Vector3(0.31, 0.77, 0.55).normalize();
  const fmt = p => { const r = Math.hypot(p.y, p.z); let h = Math.atan2(-p.z, p.y) / Math.PI * 6; if (h < 0) h += 12; return [+p.x.toFixed(3), +r.toFixed(3), +h.toFixed(1)]; };
  E.PIPES.forEach((pd, pi) => {
    const L = pd.c.getLength(), n = Math.max(2, Math.round(L / 0.008)), END = Math.min(0.03, L * 0.2) + pd.rad, RO = pd.rad * 1.15 + 0.001;
    const pts = []; for (let i = 0; i <= n; i++) pts.push(pd.c.getPointAt(i / n));
    const hits = {};
    for (let i = 0; i < n; i++) {
      const t0 = i / n * L, t1 = (i + 1) / n * L; if (t1 < END || t0 > L - END) continue;
      a.copy(pts[i]); b.copy(pts[i + 1]); d.subVectors(b, a); const len = d.length(); if (len < 1e-7) continue; d.multiplyScalar(1 / len);
      u.crossVectors(d, UP).normalize(); v.crossVectors(d, u);
      for (let k = 0; k < 5; k++) {
        q.copy(a); if (k === 1) q.addScaledVector(u, RO); else if (k === 2) q.addScaledVector(u, -RO); else if (k === 3) q.addScaledVector(v, RO); else if (k === 4) q.addScaledVector(v, -RO);
        ray.set(q, d); ray.far = len; ray.near = 0;
        for (let m = 0; m < meshes.length; m++) {
          const M = meshes[m]; if (k && M.cid === pd.cid) continue;
          const h = ray.intersectObject(M.o, false); if (!h.length) continue;
          const key = M.cid + '#' + m;
          if (!hits[key]) hits[key] = { n: 0, at: fmt(h[0].point), t: +(t0 / L).toFixed(2) }; hits[key].n++; hits[key].t1 = +(t1 / L).toFixed(2); if (k === 0) hits[key].mitte = true;
        }
      }
    }
    const ks = Object.keys(hits); if (ks.length) out.push(pd.cid + '#' + pi + ' r=' + pd.rad + ' von ' + JSON.stringify(fmt(pts[0])) + ' bis ' + JSON.stringify(fmt(pts[n])) + ': ' + ks.map(k => k + ' n=' + hits[k].n + (hits[k].mitte ? ' MITTE' : '') + ' bei ' + JSON.stringify(hits[k].at) + ' t=' + hits[k].t + '..' + hits[k].t1).join(' | '));
  });
  return { rohre: E.PIPES.length, auffaellig: out.length, liste: out };
})()
