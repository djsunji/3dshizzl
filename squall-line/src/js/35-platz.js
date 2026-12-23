// Flugplatz am Standort (erfunden): Piste 10/28 auf dem gezeichneten Gelände, Windsack, abgestellte A321neo, Wettermast.
const FIELD = group(scene), GY = groundY(0, 0);
(function piste() {
  const K = canvasTex(1024, 64), g = K.g; g.fillStyle = '#4b5056'; g.fillRect(0, 0, 1024, 64); let r = SQ.rng(9); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '20,22,26' : '150,154,160'},${0.05 + 0.08 * r()})`; g.fillRect(r() * 1024, r() * 64, 6 * r(), 2 * r()); }
  g.fillStyle = '#eef1f3'; g.fillRect(0, 3, 1024, 1.6); g.fillRect(0, 59.4, 1024, 1.6); for (let x = 60; x < 960; x += 20) g.fillRect(x, 31.2, 12, 1.6); for (const s of [0, 1]) for (let k = 0; k < 8; k++) g.fillRect(s ? 1024 - 26 : 14, 8 + k * 6.4 + (k > 3 ? 3 : 0), 12, 3); K.t.anisotropy = 8;
  const n = 150, L = 1900, P = [], U = [], I = []; for (let i = 0; i <= n; i++) { const x = -L + 2 * L * i / n; for (const e of [-1, 1]) { const z = -70 + e * 24; P.push(x, Math.max(groundY(x, z), groundY(x, -70)) + 0.5, z); U.push(i / n, e < 0 ? 0 : 1); } if (i < n) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); q.setIndex(I); q.computeVertexNormals(); mesh(q, new T.MeshLambertMaterial({ map: K.t }), FIELD);
  const a = canvasTex(64, 64); a.g.fillStyle = '#6a7076'; a.g.fillRect(0, 0, 64, 64); const PA = [], UA = [], IA = [], m = 12; for (let j = 0; j <= m; j++) for (let i = 0; i <= m; i++) { const x = -125 + 190 * i / m, z = -46 + 74 * j / m; PA.push(x, groundY(x, z) + 0.45, z); UA.push(i / m, j / m); if (i < m && j < m) { const o = j * (m + 1) + i; IA.push(o, o + m + 1, o + 1, o + 1, o + m + 1, o + m + 2); } }
  const s = new T.BufferGeometry(); s.setAttribute('position', new T.Float32BufferAttribute(PA, 3)); s.setAttribute('uv', new T.Float32BufferAttribute(UA, 2)); s.setIndex(IA); s.computeVertexNormals(); mesh(s, new T.MeshLambertMaterial({ map: a.t }), FIELD);
})();
// Windsack: neun Ringe, die sich mit dem Wind heben und drehen
const SOCK = (() => {
  const g = group(FIELD, [-52, groundY(-52, 34), 34]), red = mStd('#e8431f', { side: T.DoubleSide }), wh = mStd('#f4f4f0', { side: T.DoubleSide }); mesh(new T.CylinderGeometry(0.09, 0.12, 8, 10), M.metal, g, [0, 4, 0]); const top = group(g, [0, 8, 0]), S0 = []; let p = top;
  for (let i = 0; i < 6; i++) { const q = group(p, [i ? 0.85 : 0.1, 0, 0]), r0 = 0.55 - i * 0.055, m = mesh(new T.CylinderGeometry(r0 - 0.055, r0, 0.86, 18, 1, true), i % 2 ? wh : red, q, [0.43, 0, 0], [0, 0, -Math.PI / 2]); S0.push(q); p = q; m.castShadow = false; }
  const mast = group(FIELD, [62, groundY(62, 30), 30]); mesh(new T.CylinderGeometry(0.06, 0.09, 10, 8), M.metal, mast, [0, 5, 0]); mesh(new T.BoxGeometry(1.6, 0.06, 0.06), M.metal, mast, [0, 9.8, 0]); const cups = group(mast, [0.8, 10, 0]); for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; mesh(new T.SphereGeometry(0.11, 10, 6, 0, TAU, 0, Math.PI / 2), M.dark, cups, [Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], [Math.PI / 2, 0, -a]); } mesh(new T.BoxGeometry(1.2, 1.4, 1), M.floor, mast, [-1.8, 0.9, 0]);
  return { top, S0, cups, dir: 180, k: 0 };
})();
function windsack(w, dt, now) {   // Wind aus w.dir: der Sack zeigt vom Wind weg
  let d = ((w.dir - SOCK.dir + 540) % 360) - 180; SOCK.dir += d * Math.min(1, dt * 3 + (window.SQL_STOP ? 1 : 0)); const v = Math.max(0, w.now) + 1.5 * Math.sin(now / 240), a = (SOCK.dir + 180) * DEG; SOCK.top.rotation.y = Math.PI / 2 - a; const h = clamp(1 - v / 16, 0, 1); SOCK.S0.forEach((q, i) => { q.rotation.z = -(i ? h * 0.32 : 0.15 + h * 0.75) + 0.05 * Math.sin(now / 90 + i) * clamp(v / 20, 0, 1.6); q.rotation.y = i ? 0.05 * Math.sin(now / 130 + i * 0.9) * clamp(v / 25, 0, 1.5) : 0; }); SOCK.cups.rotation.y += dt * v * 0.8;
}
