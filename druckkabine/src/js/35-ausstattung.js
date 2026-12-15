// Ausstattung: Menschen aus runden Formen (Fluggäste und Piloten). Sitze, Pilotensitze und das Licht unter den
// Gepäckfächern bringt die A321-Kabine selbst mit.

/* ---------- runde Kiste: Rechteck mit Rundungen, entlang z ausgezogen, Mitte im Ursprung ---------- */
function roundBox(w, h, d, r, seg) {
  r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
  const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r;
  s.moveTo(-x, -h / 2); s.lineTo(x, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -y);
  s.lineTo(w / 2, y); s.quadraticCurveTo(w / 2, h / 2, x, h / 2); s.lineTo(-x, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, y); s.lineTo(-w / 2, -y); s.quadraticCurveTo(-w / 2, -h / 2, -x, -h / 2);
  const g = new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r * 0.6, bevelSegments: seg || 3, curveSegments: 5 });
  g.translate(0, 0, -(d - 2 * r) / 2); g.computeVertexNormals(); return g;
}

/* ---------- Menschen (sitzend), lokal: +x nach vorn, y nach oben, Ursprung Hüfte auf dem Kissen ---------- */
// o: { shirt, skin, hair, trousers, headY, headX, headset, stripes, long }
function person(o) {
  const g = new T.Group();
  const shirt = mStd(o.shirt, { roughness: 0.8 }), skin = mStd(o.skin, { roughness: 0.6 }), hair = mStd(o.hair, { roughness: 0.85 }),
    tr = mStd(o.trousers || '#2b3340', { roughness: 0.85 }), shoe = mStd('#1a1d22', { roughness: 0.5 });
  const hy = o.headY, hx = o.headX, tl = hy - 0.42;                         // Rumpflänge aus der Kopfhöhe
  // Rumpf: Kapsel, Schultern breiter, leicht nach hinten gelehnt
  const torso = mesh(new T.CapsuleGeometry(0.15, Math.max(0.12, tl), 8, 18), shirt, g, [hx - 0.06, 0.2 + tl / 2, 0], [0, 0, 0.1]);
  torso.scale.set(0.78, 1, 1.18);
  mesh(new T.SphereGeometry(0.15, 18, 12), tr, g, [-0.02, 0.07, 0]).scale.set(1, 0.55, 1.15);          // Becken
  for (const s of [-1, 1]) {
    // Oberschenkel waagrecht nach vorn, Unterschenkel nach unten, Schuh
    mesh(new T.CapsuleGeometry(0.068, 0.34, 6, 14), tr, g, [0.2, 0.06, s * 0.095], [0, 0, Math.PI / 2]);
    mesh(new T.CapsuleGeometry(0.055, 0.32, 6, 14), tr, g, [0.42, -0.17, s * 0.095], [0, 0, 0.08]);
    mesh(roundBox(0.24, 0.07, 0.09, 0.03), shoe, g, [0.47, -0.39, s * 0.095]);
    // Arme: Oberarm hängt, Unterarm nach vorn auf die Armlehne
    mesh(new T.CapsuleGeometry(0.048, 0.22, 6, 12), shirt, g, [hx - 0.08, hy - 0.37, s * 0.2], [0, 0, 0.18]);
    mesh(new T.CapsuleGeometry(0.042, 0.22, 6, 12), shirt, g, [hx + 0.07, hy - 0.53, s * 0.2], [0, 0, Math.PI / 2 - 0.1]);
    mesh(new T.SphereGeometry(0.045, 12, 10), skin, g, [hx + 0.22, hy - 0.55, s * 0.2]).scale.set(1.3, 0.7, 0.9);
    if (o.stripes) for (let k = 0; k < 3; k++) mesh(new T.BoxGeometry(0.06, 0.006, 0.05), mStd('#e2b23a', { roughness: 0.4, metalness: 0.5 }), g, [hx - 0.07 - k * 0.014, hy - 0.215, s * 0.16], [0, 0, 0.1]);
  }
  mesh(new T.CylinderGeometry(0.045, 0.055, 0.1, 14), skin, g, [hx - 0.01, hy - 0.14, 0]);              // Hals
  if (o.collar) mesh(new T.TorusGeometry(0.06, 0.012, 6, 20), shirt, g, [hx - 0.01, hy - 0.17, 0], [Math.PI / 2, 0, 0]);
  const head = mesh(new T.SphereGeometry(0.1, 24, 18), skin, g, [hx, hy, 0]); head.scale.set(0.95, 1.12, 0.86);
  mesh(new T.SphereGeometry(0.018, 10, 8), skin, g, [hx + 0.095, hy - 0.01, 0]);                         // Nase
  for (const s of [-1, 1]) {
    mesh(new T.SphereGeometry(0.022, 10, 8), skin, g, [hx - 0.005, hy, s * 0.087]).scale.set(0.6, 1, 0.5); // Ohren
    mesh(new T.SphereGeometry(0.0075, 8, 6), mStd('#20252b', { roughness: 0.3 }), g, [hx + 0.083, hy + 0.025, s * 0.034]); // Augen
  }
  // Haare: Kappe hinten tiefer; lang: bis in den Nacken
  const hr = mesh(new T.SphereGeometry(0.106, 24, 14, 0, TAU, 0, Math.PI * 0.55), hair, g, [hx - 0.015, hy + 0.01, 0], [0, 0, 0.32]); hr.scale.set(0.98, 1.1, 0.92);
  if (o.long) mesh(new T.CapsuleGeometry(0.085, 0.12, 6, 14), hair, g, [hx - 0.07, hy - 0.08, 0]).scale.set(0.8, 1, 1.05);
  if (o.headset) {
    const hs = mStd('#2a2e34', { roughness: 0.45 });
    mesh(new T.TorusGeometry(0.112, 0.012, 8, 28, Math.PI), hs, g, [hx - 0.01, hy, 0], [0, Math.PI / 2, 0]);
    for (const s of [-1, 1]) mesh(new T.CylinderGeometry(0.045, 0.045, 0.035, 18), hs, g, [hx - 0.01, hy - 0.005, s * 0.1], [Math.PI / 2, 0, 0]);
  }
  return g;
}
// Piloten neu: alte Figur leeren, neue einsetzen (Kopf bleibt bei 0.86 über der Hüfte, 0.08 vorn)
CREW.pilots.forEach((g, i) => {
  while (g.children.length) g.remove(g.children[0]);
  g.add(person({ shirt: '#f3f5f7', skin: i ? '#b98a68' : '#e0b896', hair: i ? '#2a1c14' : '#5a3d24', trousers: '#1c2433', headY: 0.86, headX: 0.08, headset: false, stripes: true, collar: true, long: i === 0 }));
});
// Fluggäste neu (Kopf 0.74 über der Hüfte, 0.04 hinten)
PAX.forEach((g, i) => {
  while (g.children.length) g.remove(g.children[0]);
  g.add(person({ shirt: ['#3d6fb8', '#b8486a'][i], skin: ['#d6ad8a', '#8d5b3e'][i], hair: ['#6b4a2b', '#1f1712'][i], trousers: ['#2b3340', '#4a4f57'][i], headY: 0.74, headX: -0.04, long: i === 1 }));
});
