// Blut unter dem Mikroskop: ein aufgeschnittenes Gefäss mit roten Blutkörperchen (je vier Plätze für Sauerstoff),
// weissen Blutkörperchen und Blutplättchen. Weiss leuchtend = Sauerstoff, schwarz = Kohlenmonoxid, hohl = leer.
const BLOOD = group(scene); BLOOD.visible = false;
const TB = { L: 5.2, R: 0.62 };
(function () {
  // Gefässwand in drei Schichten, vorn und oben offen
  const wall = (r0, r1, c, open) => { const s = [new T.Vector2(r0, -TB.L / 2), new T.Vector2(r1, -TB.L / 2), new T.Vector2(r1, TB.L / 2), new T.Vector2(r0, TB.L / 2), new T.Vector2(r0, -TB.L / 2)]; const g = new T.LatheGeometry(s, 72, open, TAU - 2 * open), nn = g.toNonIndexed(); nn.computeVertexNormals(); const m = new T.Mesh(nn, new T.MeshPhysicalMaterial({ color: lin(c), roughness: 0.5, clearcoat: 0.35, side: T.DoubleSide })); m.rotation.z = Math.PI / 2; m.rotation.x = 0; BLOOD.add(m); return m; };
  // Öffnung zeigt nach vorn oben: Winkel im Drehkörper so gewählt
  const g = group(BLOOD); [[0.62, 0.655, '#f0c9bd', 1.02], [0.655, 0.78, '#c4564c', 1.06], [0.78, 0.84, '#e8c9a4', 1.1]].forEach(a => { const m = wall(...a); g.add(m); });
  g.rotation.x = -0.42; BLOOD.userData.wall = g;
})();
const NC = 150, CELLS = (function () {
  const im = new T.InstancedMesh(rbcGeo(30, 16), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.38, clearcoat: 0.45, clearcoatRoughness: 0.3 }), NC);
  const s4 = new T.InstancedMesh(new T.SphereGeometry(1, 14, 10), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, emissive: 0xffffff, emissiveIntensity: 0.0 }), NC * 8);
  im.frustumCulled = s4.frustumCulled = false; BLOOD.add(im); BLOOD.add(s4);
  const rnd = rng(5), P = [];
  // gleichmässig verteilt (abgelehnt wird, was zu nahe liegt)
  for (let i = 0; i < NC; i++) { let b = null, bd = -1; for (let k = 0; k < 24; k++) { const c = { x: rnd() * TB.L, a: rnd() * TAU, r: Math.sqrt(rnd()) * 0.5 }; let d = 9; for (const q of P) { let dx = Math.abs(q.x - c.x); dx = Math.min(dx, TB.L - dx); d = Math.min(d, Math.hypot(dx, q.r * Math.cos(q.a) - c.r * Math.cos(c.a), q.r * Math.sin(q.a) - c.r * Math.sin(c.a))); } if (d > bd) { bd = d; b = c; } } b.e = [rnd() * 6, rnd() * 6, rnd() * 6]; b.w = [(rnd() - 0.5) * 1.1, (rnd() - 0.5) * 1.1]; b.h = rnd(); P.push(b); }
  const white = netz((x, y, z) => Math.hypot(x, y, z) - 0.17 - 0.012 * Math.sin(x * 48) * Math.sin(y * 46 + 1) * Math.sin(z * 50 + 2), [-0.21, -0.21, -0.21], [0.21, 0.21, 0.21], 0.016), WM = new T.MeshPhysicalMaterial({ color: lin('#e9e4f6'), roughness: 0.55, clearcoat: 0.3 });
  const W = [0.9, 3.6].map((x, i) => { const m = mesh(white, WM, BLOOD); return { m, x, y: i ? 0.2 : -0.24, z: i ? 0.12 : 0.1 }; });
  const pg = new T.SphereGeometry(0.036, 14, 10); pg.scale(1, 0.45, 1); const PM = mStd('#e9c46a', { roughness: 0.5 }), PL = []; for (let i = 0; i < 16; i++) PL.push({ m: mesh(pg, PM, BLOOD), x: rnd() * TB.L, a: rnd() * TAU, r: 0.2 + rnd() * 0.36, e: rnd() * 6 });
  return { im, s4, P, W, PL };
})();
const dotO2 = lin('#ffffff'), dotCO = lin('#0c0d10'), dotNo = lin('#7c2f3a');
// b: Ergebnis von R.blood; n: sichtbare Anteil der Zellen (Hämoglobin); v: Weg der Strömung
function placeBlood(b, hb, travel, t) {
  const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = V(), s = V(), d = V(), c = new T.Color(), n = Math.round(NC * clamp(hb / 15, 0, 1.1));
  const full = lin('#d81f26'), dark = lin('#6d1a3c'), cherry = lin('#f0325c'); let k = 0;
  CELLS.P.forEach((P, i) => {
    const prof = 1 - 0.75 * P.r * P.r / (TB.R * TB.R), x = ((P.x + travel * prof) % TB.L + TB.L) % TB.L - TB.L / 2, show = i < n, ed = clamp((TB.L / 2 - Math.abs(x)) * 6, 0, 1);
    p.set(x, P.r * Math.cos(P.a), P.r * Math.sin(P.a)); e.set(P.e[0] + t * P.w[0], P.e[1], P.e[2] + t * P.w[1]); q.setFromEuler(e); s.setScalar(show ? 0.155 * ed + 1e-4 : 1e-4); m4.compose(p, q, s); CELLS.im.setMatrixAt(i, m4);
    const o2 = lerp(b.o2, Math.min(b.o2, b.ven), smooth(x, 0.55, 1.7));                     // rechts hat das Gewebe Sauerstoff entnommen
    c.copy(dark).lerp(full, clamp(o2 / 0.95, 0, 1)).lerp(cherry, clamp(b.x * 1.6, 0, 0.85)); CELLS.im.setColorAt(i, c);
    // acht Punkte (vier je Seite): jeder Platz ist mit Wahrscheinlichkeit o2 / x belegt, fest je Zelle
    for (let j = 0; j < 8; j++) {
      const a = (j % 4) * TAU / 4 + 0.4, u = ((i * 7 + (j % 4) * 37) % 100 + 0.5) / 100 * 0.999, st = u < b.x ? 2 : u < b.x + o2 ? 1 : 0;
      d.set(Math.cos(a) * 0.62, (j < 4 ? 1 : -1) * 0.31, Math.sin(a) * 0.62).multiplyScalar(0.155 * ed).applyQuaternion(q).add(p); s.setScalar(show ? 0.026 * ed * (st ? 1 : 0.62) + 1e-4 : 1e-4); m4.compose(d, q, s); CELLS.s4.setMatrixAt(k, m4); CELLS.s4.setColorAt(k, st === 1 ? dotO2 : st === 2 ? dotCO : dotNo); k++;
    }
  });
  CELLS.im.instanceMatrix.needsUpdate = CELLS.im.instanceColor.needsUpdate = CELLS.s4.instanceMatrix.needsUpdate = CELLS.s4.instanceColor.needsUpdate = true;
  for (const w of CELLS.W) { const x = ((w.x + travel * 0.55) % TB.L + TB.L) % TB.L - TB.L / 2; w.m.position.set(x, w.y, w.z); w.m.rotation.set(t * 0.2, t * 0.15, 0); w.m.scale.setScalar(clamp((TB.L / 2 - Math.abs(x)) * 6, 0.001, 1)); }
  for (const w of CELLS.PL) { const x = ((w.x + travel * 0.5) % TB.L + TB.L) % TB.L - TB.L / 2; w.m.position.set(x, w.r * Math.cos(w.a), w.r * Math.sin(w.a)); w.m.rotation.set(w.e + t * 0.4, 0, w.e); w.m.scale.setScalar(clamp((TB.L / 2 - Math.abs(x)) * 6, 0.001, 1)); }
}
