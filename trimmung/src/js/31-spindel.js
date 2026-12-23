// Im Heck: die Trimmspindel (Kugelumlauf) mit Mutter, Getriebe, elektrischem Motor, Autopilot-Antrieb und Seiltrommel, dazu die Seile
// zu den Trimmrädern im Cockpit. Die Mutter hängt an der Vorderkante der Flosse: Mutter nach unten = Vorderkante nach unten = Nase hoch.
// Steigung im Bild 30 mm je Umdrehung, Lage und Grösse nachgebaut (keine Herstellerzeichnung). Für den Einblick wird die Haut durchsichtig.
const JACK = (() => {
  const SX = 25.45, HX = 28.1, HY = 0.50, ARM = HX - SX, LEAD = 0.03, Y0 = -0.72, Y1 = 1.02, g = group(B.root); g.name = 'jack';
  const steel = mStd('#d3d9e0', { metalness: 0.85, roughness: 0.24 }), brass = mStd('#d9a13a', { metalness: 0.65, roughness: 0.32 }), box = mStd('#5f6b7a', { metalness: 0.4, roughness: 0.45 }), org = mStd('#e8701a', { roughness: 0.42 }), blu = mStd('#2c7be5', { roughness: 0.42 }), drum = mStd('#8d98a6', { metalness: 0.6, roughness: 0.35 }), yel = mStd('#f2b01e', { roughness: 0.45 });
  const nutM = brass.clone(), screw = group(g, [SX, 0, 0]);
  // Spindel: Kern mit runder Gewinderille (Wendel als Rohr)
  mesh(new T.CylinderGeometry(0.043, 0.043, Y1 - Y0, 28), steel, screw, [0, (Y0 + Y1) / 2, 0]);
  class Helix extends T.Curve { getPoint(t, o) { const n = (Y1 - Y0 - 0.1) / LEAD, a = t * n * TAU; return (o || V(0, 0, 0)).set(Math.cos(a) * 0.045, Y0 + 0.05 + t * (Y1 - Y0 - 0.1), -Math.sin(a) * 0.045); } }
  mesh(new T.TubeGeometry(new Helix(), 900, 0.0085, 7, false), steel, screw); mesh(new T.BoxGeometry(0.028, 0.05, 0.028), org, screw, [0.045, Y1 - 0.02, 0]); mesh(new T.CylinderGeometry(0.075, 0.075, 0.035, 26), steel, screw, [0, Y1, 0]); mesh(new T.CylinderGeometry(0.075, 0.075, 0.035, 26), steel, screw, [0, Y0 + 0.08, 0]);
  // Lager oben, Getriebe unten, Motoren, Trommel
  mesh(new T.BoxGeometry(0.2, 0.06, 0.5), box, g, [SX, Y1 + 0.06, 0]); mesh(new T.BoxGeometry(0.34, 0.2, 0.34), box, g, [SX, Y0 - 0.06, 0]);
  const cylZ = (r, l, m, p) => mesh(new T.CylinderGeometry(r, r, l, 28), m, g, p, [Math.PI / 2, 0, 0]), cylX = (r, l, m, p) => mesh(new T.CylinderGeometry(r, r, l, 28), m, g, p, [0, 0, Math.PI / 2]);
  cylX(0.085, 0.34, org, [SX - 0.33, Y0 - 0.02, -0.09]); cylX(0.088, 0.03, steel, [SX - 0.5, Y0 - 0.02, -0.09]); cylX(0.07, 0.28, blu, [SX - 0.3, Y0 - 0.02, 0.13]);
  const DR = group(g, [SX, Y0 - 0.06, 0.3]); mesh(new T.CylinderGeometry(0.13, 0.13, 0.1, 32), drum, DR, null, [Math.PI / 2, 0, 0]); for (const q of [-1, 1]) mesh(new T.CylinderGeometry(0.155, 0.155, 0.012, 32), drum, DR, [0, 0, q * 0.056], [Math.PI / 2, 0, 0]); mesh(new T.BoxGeometry(0.2, 0.026, 0.014), yel, DR, [0.02, 0, 0.066]);
  // Seile entlang des Rumpfbodens zu den Trimmrädern
  const cb = mStd('#3b4552', { metalness: 0.5, roughness: 0.5 }), rope = (dy, z1) => { const p = [V(SX, Y0 - 0.06 + dy, 0.3), V(24.4, -0.62 + dy * 0.4, 0.34), V(22, -1.0 + dy * 0.3, 0.42), V(18, -1.12 + dy * 0.2, 0.42), V(6, -1.12 + dy * 0.2, 0.36), V(3.1, -0.95, z1), V(2.7, -0.42 + dy, z1)]; mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p, false, 'centripetal'), 120, 0.0075, 6), cb, g); }; rope(0.13, 0.23); rope(-0.13, 0.2);
  // Mutter mit Kardanrahmen, Gabel an der Flosse (dreht mit)
  const nut = group(g, [SX, HY, 0]); mesh(new T.CylinderGeometry(0.095, 0.095, 0.19, 30), nutM, nut); for (const q of [-1, 1]) { mesh(new T.CylinderGeometry(0.112, 0.112, 0.03, 30), nutM, nut, [0, q * 0.085, 0]); mesh(new T.CylinderGeometry(0.03, 0.03, 0.12, 16), steel, nut, [0, 0, q * 0.14], [Math.PI / 2, 0, 0]); }
  const yoke = group(ANI.ths[0].inner); for (const q of [-1, 1]) { mesh(new T.BoxGeometry(0.62, 0.11, 0.035), yel, yoke, [SX + 0.27, HY, q * 0.185]); mesh(new T.CylinderGeometry(0.062, 0.062, 0.04, 20), yel, yoke, [SX, HY, q * 0.185], [Math.PI / 2, 0, 0]); } mesh(new T.BoxGeometry(0.06, 0.13, 0.5), yel, yoke, [SX + 0.58, HY, 0]);
  const ax = mesh(new T.CylinderGeometry(0.055, 0.055, 1.9, 22), steel, g, [HX, HY, 0], [Math.PI / 2, 0, 0]);
  let lastY = HY, seeOn = null; const seen = [];
  // Haut durchsichtig: Werkstoffe merken und zurückstellen
  function see(on) {
    if (on === seeOn) return; seeOn = on; g.visible = yoke.visible = on; for (const id of ['struktur', 'tueren']) if (B.byId[id]) B.byId[id].g.visible = !on;
    if (!seen.length) for (const id of ['rumpf', 'seitenleitwerk', 'seitenruder', 'hoehenleitwerk', 'hoehenruder', 'verkleidung']) if (B.byId[id]) B.byId[id].g.traverse(o => { if (o.isMesh && !yokeHas(o)) [].concat(o.material).forEach(m => { if (!seen.some(q => q.m === m)) seen.push({ m, t: m.transparent, o: m.opacity, d: m.depthWrite, k: /hoehen/.test(id) ? 0.8 : 0.13 }); }); });
    seen.forEach(q => { q.m.transparent = on ? true : q.t; q.m.opacity = on ? q.k * q.o : q.o; q.m.depthWrite = on ? false : q.d; q.m.needsUpdate = true; });
  }
  const yokeHas = o => { while (o) { if (o === yoke) return true; o = o.parent; } return false; };
  return { g, see, SX, HX, HY, nutAt: () => PW(SX, nut.position.y, 0), at: (x, y, z) => PW(x, y, -(z || 0)), Y0, Y1, pose(s) {
    if (!seeOn) return; const y = HY - ARM * Math.sin(s.tu * DEG); if (!s.broken) lastY = y; nut.position.y = s.broken ? Math.max(Y0 + 0.2, lastY - s.brk * 0.12) : y; nutM.color.copy(lin(s.broken ? '#e0364b' : '#d9a13a')); if (!s.broken) screw.rotation.y = -(y / LEAD) * TAU; DR.rotation.z = -(s.wheel % 1000) * TAU * 0.25;
  } };
})();
JACK.see(true); JACK.see(false);
