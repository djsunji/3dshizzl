// Welt: Felder und Wälder 5,000 ft unter dem Flugzeug, Schönwetterwolken (weiche Billboards, keine Kugeln),
// die Böe als Säule aufsteigender Luft und die Tafel mit dem V-n-Diagramm im Bild.

/* ---------- Boden: Flickenteppich aus Feldern, Wäldern, Strassen, Dörfern und einem See (Kachel 3 km) ---------- */
const GROUND_TILE = 3000;
const groundTex = (() => {
  const N = 2048, { c, g, t } = canvasTex(N, N);
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const F = ['#7fa45a', '#94b464', '#a9be6b', '#c9c27a', '#b9a46a', '#6f9a4e', '#86ad5c', '#d2c886', '#9cb26a', '#7a9a52'];
  g.fillStyle = '#7d9f58'; g.fillRect(0, 0, N, N);
  // Felder: Rechtecke rekursiv geteilt, leicht gedreht in Blöcken
  function split(x, y, w, h, d) {
    if (d > 5 || (w < 110 && h < 110) || (d > 2 && rnd() < 0.18)) {
      g.fillStyle = F[Math.floor(rnd() * F.length)]; g.fillRect(x + 1.5, y + 1.5, w - 3, h - 3);
      if (rnd() < 0.5) { g.strokeStyle = 'rgba(60,70,30,.10)'; g.lineWidth = 1; for (let k = 4; k < (w > h ? h : w); k += 6) { g.beginPath(); if (w > h) { g.moveTo(x + 2, y + k); g.lineTo(x + w - 2, y + k); } else { g.moveTo(x + k, y + 2); g.lineTo(x + k, y + h - 2); } g.stroke(); } }
      return;
    }
    if (w > h) { const k = w * (0.35 + rnd() * 0.3); split(x, y, k, h, d + 1); split(x + k, y, w - k, h, d + 1); }
    else { const k = h * (0.35 + rnd() * 0.3); split(x, y, w, k, d + 1); split(x, y + k, w, h - k, d + 1); }
  }
  for (let by = 0; by < 4; by++) for (let bx = 0; bx < 4; bx++) {
    g.save(); g.translate(bx * N / 4 + N / 8, by * N / 4 + N / 8); g.rotate((rnd() - 0.5) * 0.25);
    split(-N / 8 - 20, -N / 8 - 20, N / 4 + 40, N / 4 + 40, 0); g.restore();
  }
  // Wälder: dunkle, unregelmässige Flecken
  for (let k = 0; k < 26; k++) {
    const cx = rnd() * N, cy = rnd() * N, r = 40 + rnd() * 120;
    for (let j = 0; j < 40; j++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * r; g.fillStyle = rnd() < 0.5 ? '#3f6634' : '#4a7239'; g.beginPath(); g.arc((cx + Math.cos(a) * d + N) % N, (cy + Math.sin(a) * d * 0.7 + N) % N, 14 + rnd() * 22, 0, TAU); g.fill(); }
  }
  // See
  g.fillStyle = '#5f8fae'; g.beginPath(); g.ellipse(N * 0.68, N * 0.3, 150, 64, 0.5, 0, TAU); g.fill();
  g.strokeStyle = '#8fb6cf'; g.lineWidth = 4; g.stroke();
  // Strassen und Dörfer
  g.strokeStyle = '#d8d4c8'; g.lineWidth = 3.2;
  for (let k = 0; k < 6; k++) { g.beginPath(); let x = rnd() * N, y = 0; g.moveTo(x, y); while (y < N) { x += (rnd() - 0.5) * 90; y += 60; g.lineTo(x, y); } g.stroke(); }
  for (let k = 0; k < 5; k++) { g.beginPath(); let x = 0, y = rnd() * N; g.moveTo(x, y); while (x < N) { y += (rnd() - 0.5) * 80; x += 60; g.lineTo(x, y); } g.stroke(); }
  for (let k = 0; k < 9; k++) {
    const cx = rnd() * N, cy = rnd() * N;
    for (let j = 0; j < 34; j++) { g.fillStyle = rnd() < 0.55 ? '#b0563e' : '#d9d2c4'; g.fillRect(cx + (rnd() - 0.5) * 70, cy + (rnd() - 0.5) * 60, 4 + rnd() * 5, 4 + rnd() * 5); }
  }
  t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
})();
const groundMat = new T.MeshLambertMaterial({ map: groundTex });
const ground = mesh(new T.PlaneGeometry(80000, 80000), groundMat, scene, [0, GROUND, 0], [-Math.PI / 2, 0, 0]);
groundTex.repeat.set(80000 / GROUND_TILE, 80000 / GROUND_TILE);
scene.fog = new T.FogExp2(0xc6d6e6, 0.000085);

/* ---------- Schönwetterwolken: Basis 2,500 ft über Grund, Gipfel bis knapp unter die Flughöhe ---------- */
const CLOUDS = (() => {
  let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const B = [], base = GROUND + 480;
  for (let k = 0; k < 34; k++) {
    let cx = -4000 + rnd() * 9000, cz = -5000 + rnd() * 10000;
    if (Math.abs(cz) < 600 && cx > -300 && cx < 1600) cz += 1400 * Math.sign(cz || 1);   // nicht genau auf dem Weg der Manöver
    const R0 = 140 + rnd() * 220, H0 = 160 + rnd() * 330;
    for (let j = 0; j < 24; j++) {
      const u = rnd(), a = rnd() * TAU, spread = R0 * (1 - u * 0.55) * Math.sqrt(rnd()), r = (70 + rnd() * 70) * (1 - u * 0.35);
      B.push([cx + Math.cos(a) * spread, base + r * 0.35 + H0 * u, cz + Math.sin(a) * spread * 0.85, r, clamp(0.15 + 0.85 * Math.pow(u, 0.7) - 0.15 * spread / R0 + 0.15 * (rnd() - 0.5), 0.05, 1)]);
    }
  }
  const W = makePuffWolken(T, { top: '#ffffff', bottom: '#8f9aab', fogColor: '#c6d6e6', fogDensity: 1 / 26000, renderOrder: -1 });
  W.set(B); W.mesh.raycast = () => {}; scene.add(W.mesh);
  themeHooks.push(d => { W.uniforms.uTop.value.set(d ? '#56637d' : '#ffffff'); W.uniforms.uBot.value.set(d ? '#141c2c' : '#8f9aab'); W.uniforms.uFog.value.set(TH.fog); });
  return W;
})();
themeHooks.push(d => { scene.fog.color.set(TH.fog); groundMat.color.set(d ? '#3b4658' : '#ffffff'); });

/* ---------- Böe: Säule steigender (oder sinkender) Luft quer über dem Weg ---------- */
const GUST = group(scene);
const gustBox = mesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: 0xf2a516, transparent: true, opacity: 0.09, depthWrite: false, side: T.DoubleSide }), GUST);
const gustEdge = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1, 1, 1)), new T.LineBasicMaterial({ color: 0xd48806, transparent: true, opacity: 0.35 }));
GUST.add(gustEdge);
const gustFlow = flowTubes(1.6, 1.1); GUST.add(gustFlow);
gustFlow.material.uniforms.uB.value = 0.08;
function buildGust(F) {
  GUST.visible = S.mode === 'gust';
  if (S.mode !== 'gust' || !F) return;
  const L = F.L, H = 70, Wd = 120, x0 = F.x0;
  GUST.position.set(x0 + L / 2, 0, 0);
  gustBox.scale.set(L, H, Wd); gustEdge.scale.set(L, H, Wd);
  let s = 3; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const lines = [];
  for (let k = 0; k < 55; k++) {
    const x = (rnd() - 0.5) * L * 0.95, z = (rnd() - 0.5) * Wd * 0.95, y0 = -H / 2, y1 = H / 2, P = seg(V(x, y0, z), V(x, y1, z), 12);
    if (S.down) P.reverse();
    lines.push({ p: P, c: '#e8a10e', a: 0.7, dash: 6 });
  }
  tubeGeo(lines, gustFlow.geometry);
}

/* ---------- Tafel mit dem V-n-Diagramm ---------- */
const BOARD_W = 62, BOARD_H = 40.2;
const BOARD = (() => {
  const { c, g, t } = canvasTex(1480, 960);
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const m = mesh(new T.PlaneGeometry(BOARD_W, BOARD_H), new T.MeshBasicMaterial({ map: t, transparent: true, side: T.DoubleSide, depthWrite: false, fog: false }), scene);
  m.renderOrder = 2;
  return { c, g, t, m };
})();
