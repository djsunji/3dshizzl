// Das Dorf unter dem Anflug: Häuser mit Giebeldach, Kirche, Gärten, Dorfstrasse und die Messstelle mit Mikrofon beim Haus.
const HAEUSER = (() => {
  const g = group(ORT.field, [DORF.x, 0, DORF.z]), b = bau(), R = rnd(417), L = [], WAND = ['#efe7d6', '#e6dccb', '#f4efe4', '#dccdb4', '#e9d9c0', '#d8d4cb'], DACH = ['#8a4a36', '#7a4132', '#6b4a3c', '#94553c', '#5d4b45'];
  const giebel = new T.BufferGeometry(); { const P = [[-0.5, 0, -0.5], [0.5, 0, -0.5], [0.5, 0, 0.5], [-0.5, 0, 0.5], [-0.5, 1, 0], [0.5, 1, 0]], I = [[0, 4, 5], [0, 5, 1], [2, 5, 4], [2, 4, 3], [0, 3, 4], [1, 5, 2]], v = []; for (const t of I) for (const i of t) v.push(...P[i]); giebel.setAttribute('position', new T.Float32BufferAttribute(v, 3)); giebel.computeVertexNormals(); }
  const haus = (x, z, w, d, h, ry) => { const c = Math.cos(ry), s = Math.sin(ry), at = (u, y, q) => [x + u * c + q * s, y, z - u * s + q * c], wa = WAND[(R() * WAND.length) | 0], da = DACH[(R() * DACH.length) | 0], dh = d * 0.42; L.push([x, z, Math.max(w, d) / 2 + 2]);
    b.box(wa, x, 0, z, w, h, d, ry); b.add(giebel, wa, [x, h, z], [0, ry, 0], [w * 0.985, dh * 0.97, d]); b.add(giebel, da, [x, h - 0.12, z], [0, ry, 0], [w + 0.9, dh + 0.35, d + 1.1]); b.box('#9a8878', ...at(w * 0.24, h + dh * 0.35, d * 0.16), 0.8, dh * 0.95, 0.8, ry);
    for (const q of [-1, 1]) for (let e = 0; e * 2.7 + 2.4 < h; e++) for (let u = -w / 2 + 1.6; u < w / 2 - 1; u += 2.6) { const p = at(u, 0.9 + e * 2.7, q * (d / 2 + 0.02)); b.box('#33424f', p[0], p[1], p[2], 1.0, 1.25, 0.08, ry); for (const k of [-1, 1]) { const l = at(u + k * 0.75, 0.9 + e * 2.7, q * (d / 2 + 0.05)); b.box('#5f7455', l[0], l[1], l[2], 0.42, 1.25, 0.08, ry); } }
    const t = at(0.2, 0, d / 2 + 0.05); b.box('#6b4a30', t[0], 0, t[2], 1.1, 2.1, 0.1, ry); };
  // Strasse längs x bei z = 26, Häuser beidseits; das Haus mit der Messstelle steht bei (−14, 54)
  b.box('#8d8b86', 0, -0.35, 26, 330, 0.42, 6.5); b.box('#8d8b86', -46, -0.35, -30, 5.2, 0.41, 110);
  haus(-14, 58, 13, 10, 5.6, 0.05);
  for (let i = 0; i < 11; i++) { const x = -150 + i * 30 + (R() - 0.5) * 8; if (Math.abs(x + 14) > 20 && Math.abs(x) > 14 && (x < 0 || x > 80)) haus(x, 46 + R() * 10, 11 + R() * 4, 8.5 + R() * 3, R() < 0.5 ? 5.6 : 3.4, (R() - 0.5) * 0.3); if (Math.abs(x + 46) > 12) haus(x, 4 - R() * 8, 11 + R() * 4, 8.5 + R() * 3, R() < 0.5 ? 5.6 : 3.4, PI + (R() - 0.5) * 0.3); }
  for (let i = 0; i < 4; i++) { haus(-62 - R() * 4, -30 - i * 22, 12, 9, 5.6, PI / 2 + 0.1); haus(-28 + R() * 4, -34 - i * 22, 12, 9, i % 2 ? 5.6 : 3.4, PI / 2 - 0.1); }
  // Kirche
  haus(38, -34, 24, 12, 8, 0); b.box('#efe7d6', 22.5, 0, -34, 6.4, 21, 6.4); b.add(new T.ConeGeometry(4.9, 12, 4), '#5d4b45', [22.5, 27, -34], [0, PI / 4, 0]); b.box('#e8c04a', 22.5, 16.5, -30.75, 2.4, 2.4, 0.1); b.box('#c8a030', 22.5, 33, -34, 0.18, 1.8, 0.18); b.box('#c8a030', 22.5, 34, -34, 0.9, 0.18, 0.18);
  // Hecken und Mikrofon mit Stativ
  for (let x = -27; x < 13; x += 1.6) if (Math.abs(x) > 3) b.box(x % 3 > 0 ? '#3f5c2e' : '#476633', x, 0, 36.5, 1.7, 1.1 + R() * 0.2, 0.9);
  const mx = MIC.x - DORF.x, mz = MIC.z; for (let i = 0; i < 3; i++) { const a = i * TAU / 3; b.stab('#2b3440', [mx, 1.0, mz], [mx + Math.cos(a) * 0.5, 0, mz + Math.sin(a) * 0.5], 0.025); } b.stab('#2b3440', [mx, 0.9, mz], [mx, 1.45, mz], 0.02); b.add(new T.SphereGeometry(0.11, 14, 10), '#20262f', [mx, 1.5, mz]); b.fertig(g);
  // Gartenbäume aus dem Bausatz der Bäume: einfache Kronen als unregelmässige Körper
  const gb = bau(); for (let i = 0; i < 60; i++) { const x = -165 + R() * 330, z = -120 + R() * 220; if (Math.abs(z - 26) < 7 || Math.abs(x + 46) < 6 || L.some(h => Math.hypot(h[0] - x, h[1] - z) < h[2] + 2) || Math.hypot(x - mx, z - mz) < 14 || (x > -75 && x < 30 && z > 26) || (x < 10 && z > 10 && z < 44)) continue; const h = 5 + R() * 5, k = new T.SphereGeometry(1, 26, 18), P = k.attributes.position; for (let j = 0; j < P.count; j++) { const a = P.getX(j), b2 = P.getY(j), c2 = P.getZ(j), q = 0.66 + 0.42 * vnoise(a * 2.1 + i * 7 + 20, c2 * 2.1 + b2 * 3 + 20) + 0.22 * vnoise(a * 6 + i + 40, c2 * 6 + b2 * 7 + 40); P.setXYZ(j, P.getX(j) * q, P.getY(j) * q, P.getZ(j) * q); } k.computeVertexNormals(); gb.stab('#5a4636', [x, 0, z], [x, h * 0.5, z], 0.16); gb.add(k, ['#4d6b32', '#5a7a3a', '#6b8a40', '#456030'][(R() * 4) | 0], [x, h * 0.66, z], [0, R() * 6, 0], [h * 0.3, h * 0.42, h * 0.3]); } gb.fertig(g);
  return g;
})();
