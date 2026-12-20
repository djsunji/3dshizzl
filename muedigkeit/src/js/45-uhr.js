// Teile «Sleep», «Duty» und «Fit to fly»: die innere Uhr als 3D-Zifferblatt über 24 Stunden.
// 00 Uhr vorne (zum Betrachter), 06 links, 12 hinten, 18 rechts: so wie die Sonne von oben gesehen läuft.
// Auf dem Blatt: Tag und Nacht, Stundenzahlen. Darauf: die Körpertemperatur als Wand am Rand (Höhe = Temperatur),
// die WOCL als roter Keil, Schlaf als Ring mit den Schlafphasen (je tiefer der Schlaf, desto höher die Stufe), der Dienst als grüner Ring,
// das Schlafguthaben als Säule daneben, der Blutalkohol als Wand mit der Grenze 0,2 ‰ und den 8 Stunden vor Dienstbeginn.
const DIAL = new T.Group(); DIAL.visible = false; scene.add(DIAL);
const DR = 1;                      // Radius der Temperaturwand
const angH = h => (wrap24(h) / 24) * TAU + Math.PI;
const dxz = (h, r) => [Math.sin(angH(h)) * r, Math.cos(angH(h)) * -r];   // x, z
const dP = (h, r, y) => { const [x, z] = dxz(h, r); return V(x, y || 0, z); };
const tempY = t => 0.05 + (t - 36.15) * 0.3;

/* ---------- Zifferblatt ---------- */
const faceTex = (() => {
  const N = 2048, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), m = N / 2, R = N / 2;
  const P = (h, r) => { const a = angH(h); return [m + Math.sin(a) * r * R, m - Math.cos(a) * r * R]; };   // Leinwand: y nach unten = +z
  // Grund: Nacht dunkel, Tag heller, Dämmerung weich
  for (let i = 0; i < 288; i++) {
    const h = i / 12, day = smooth(h, 5.5, 7.5) * (1 - smooth(h, 17, 19.5));
    const col = `rgb(${Math.round(lerp(10, 30, day))},${Math.round(lerp(18, 52, day))},${Math.round(lerp(40, 92, day))})`;
    g.fillStyle = col; g.beginPath(); g.moveTo(m, m); const a0 = angH(h) , a1 = angH(h + 1 / 12 + 0.01);
    g.arc(m, m, R * 0.995, a0 - Math.PI / 2, a1 - Math.PI / 2, false); g.closePath(); g.fill();
  }
  // innerer Kreis etwas dunkler, Ringe
  g.fillStyle = 'rgba(5,10,24,0.45)'; g.beginPath(); g.arc(m, m, R * 0.5, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 3; [0.5, 0.88, 0.995].forEach(r => { g.beginPath(); g.arc(m, m, R * r, 0, TAU); g.stroke(); });
  // Stundenstriche und Zahlen
  for (let h = 0; h < 24; h++) {
    const big = h % 3 === 0, [x0, y0] = P(h, big ? 0.9 : 0.93), [x1, y1] = P(h, 0.985);
    g.strokeStyle = big ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.45)'; g.lineWidth = big ? 7 : 4; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    if (h % 2 === 0) { const [x, y] = P(h, 0.82); g.fillStyle = h % 6 === 0 ? '#ffffff' : 'rgba(255,255,255,0.78)'; g.font = `${h % 6 === 0 ? 800 : 700} ${h % 6 === 0 ? 76 : 60}px Inter, "Segoe UI", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(h).padStart(2, '0'), x, y); }
  }
  // Sonne bei 12, Mond bei 00
  { const [x, y] = P(12, 0.66); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(x, y, 34, 0, TAU); g.fill(); g.strokeStyle = '#ffd23f'; g.lineWidth = 8; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; g.beginPath(); g.moveTo(x + Math.cos(a) * 48, y + Math.sin(a) * 48); g.lineTo(x + Math.cos(a) * 66, y + Math.sin(a) * 66); g.stroke(); } }
  { const [x, y] = P(0, 0.66); g.fillStyle = '#dfe8ff'; g.beginPath(); g.arc(x, y, 38, 0, TAU); g.fill(); g.fillStyle = 'rgb(10,18,40)'; g.beginPath(); g.arc(x + 18, y - 12, 34, 0, TAU); g.fill(); }
  const tx = new T.CanvasTexture(c); tx.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return tx;
})();
const FACE_R = 1.32;
const face = new T.Mesh(new T.CircleGeometry(FACE_R, 128), new T.MeshBasicMaterial({ map: faceTex, transparent: true }));
face.rotation.x = -Math.PI / 2; DIAL.add(face);
// Rand: dünner Zylinder unter dem Blatt
const rim = new T.Mesh(new T.CylinderGeometry(FACE_R + 0.02, FACE_R + 0.06, 0.08, 128, 1, true), new T.MeshStandardMaterial({ color: '#1b2c4d', metalness: 0.4, roughness: 0.45, side: T.DoubleSide }));
rim.position.y = -0.04; DIAL.add(rim);
const base = new T.Mesh(new T.CircleGeometry(FACE_R + 0.06, 96), new T.MeshBasicMaterial({ color: '#050a16' })); base.rotation.x = Math.PI / 2; base.position.y = -0.08; DIAL.add(base);

/* ---------- Bausteine: Ringstück mit Höhe ---------- */
// Sektor von h0 bis h1 (Stunden), Radius r0 … r1, Höhe y0 … y1; Farbe c; zurück: BufferGeometry mit Farben
function sectorGeo(list) {
  const pos = [], col = [], idx = []; const cc = new T.Color();
  for (const s of list) {
    let h1 = s.h1; if (h1 <= s.h0) h1 += 24; const n = Math.max(2, Math.ceil((h1 - s.h0) * 6)), b = pos.length / 3;
    cc.set(s.c); const top = s.top ? new T.Color(s.top) : cc;
    for (let i = 0; i <= n; i++) {
      const h = s.h0 + (h1 - s.h0) * i / n;
      for (const [r, y, k] of [[s.r0, s.y0, cc], [s.r1, s.y0, cc], [s.r1, s.y1, top], [s.r0, s.y1, top]]) { const p = dP(h, r, y); pos.push(p.x, p.y, p.z); col.push(k.r, k.g, k.b); }
    }
    for (let i = 0; i < n; i++) { const a = b + i * 4, c2 = a + 4; for (const [p, q] of [[0, 1], [1, 2], [2, 3], [3, 0]]) idx.push(a + p, c2 + p, a + q, a + q, c2 + p, c2 + q); }
    // Stirnflächen
    for (const a of [b, b + n * 4]) idx.push(a, a + 1, a + 2, a, a + 2, a + 3);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function sectorMesh(op) { const m = new T.Mesh(new T.BufferGeometry(), new T.MeshLambertMaterial({ vertexColors: true, transparent: op < 1, opacity: op, side: T.DoubleSide, depthWrite: op >= 1 })); DIAL.add(m); return m; }
function setSectors(m, list) { m.geometry.dispose(); m.geometry = sectorGeo(list); dirty = true; }

/* ---------- Körpertemperatur als Wand ---------- */
const tempWall = (() => {
  const n = 288, pos = [], col = [], idx = [], c0 = new T.Color('#2f6bff'), c1 = new T.Color('#ff8a2b'), k = new T.Color();
  for (let i = 0; i <= n; i++) {
    const h = i / n * 24, t = tempAt(h), y = tempY(t), u = (t - TEMP_MIN) / (TEMP_MAX - TEMP_MIN);
    const a = dP(h, DR, 0), b = dP(h, DR, y); pos.push(a.x, a.y, a.z, b.x, b.y, b.z);
    k.copy(c0).lerp(c1, clamp(u, 0, 1)); col.push(k.r * 0.35, k.g * 0.35, k.b * 0.35, k.r, k.g, k.b);
  }
  for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.62, side: T.DoubleSide, depthWrite: false })); m.renderOrder = 2; DIAL.add(m);
  return m;
})();
const tempTop = tubes(3.4); tempTop.visible = false;
const dialLines = tubes(2.6); dialLines.visible = false;   // Schlaf- und Dienstgrenzen, Grenze 0,2 ‰
const handT = tubes(5); handT.visible = false;
function tempTopPts() { const p = []; for (let i = 0; i <= 288; i++) { const h = i / 288 * 24; p.push(dP(h, DR, tempY(tempAt(h)))); } return p; }
setTubes(tempTop, [{ p: tempTopPts(), c: '#ffd9a8', a: 0.95 }]);

/* ---------- WOCL, Schlaf, Dienst, Alkohol ---------- */
const woclM = sectorMesh(0.5), sleepM = sectorMesh(1), dutyM = sectorMesh(0.9), bottleM = sectorMesh(0.4), bacM = sectorMesh(0.85), alertM = sectorMesh(0.9);
setSectors(woclM, [{ h0: WOCL[0], h1: WOCL[1], r0: 0.18, r1: FACE_R - 0.02, y0: 0.004, y1: 0.02, c: '#ff3d55' }]);
const SLEEP_R = [0.52, 0.8], DUTY_R = [1.08, 1.26], ALC_R = [0.56, 0.84];
// Schlafphasen: Höhe nach Tiefe (wach 0, REM 1, Stufe 1 2, Stufe 2 3, Tiefschlaf 4)
const ST_H = [0.012, 0.05, 0.035, 0.085, 0.16], ST_ORDER = [0, 1, 2, 3, 4];
function sleepSectors(start, segs, r) {
  return segs.map(s => ({ h0: start + s.a, h1: start + s.b, r0: r[0], r1: r[1], y0: 0.01, y1: 0.01 + ST_H[s.st], c: shade(STAGES[s.st].c, 0.55), top: STAGES[s.st].c }));
}
function shade(c, k) { const x = new T.Color(c); x.multiplyScalar(k); return '#' + x.getHexString(); }

/* ---------- Schlafguthaben: Säule mit 16 Scheiben ---------- */
const BANK = new T.Group(); BANK.position.set(FACE_R + 0.42, 0, -0.75); DIAL.add(BANK);
const bankDiscs = [];
for (let i = 0; i < 16; i++) {
  const d = new T.Mesh(new T.CylinderGeometry(0.15, 0.15, 0.032, 40), new T.MeshStandardMaterial({ color: '#3ddc97', roughness: 0.4, metalness: 0.1, emissive: '#0a3a24', transparent: true }));
  d.position.y = 0.03 + i * 0.042; BANK.add(d); bankDiscs.push(d);
}
const bankGlass = new T.Mesh(new T.CylinderGeometry(0.19, 0.19, 0.72, 48, 1, true), new T.MeshStandardMaterial({ color: '#9fc4ff', transparent: true, opacity: 0.16, roughness: 0.1, metalness: 0.2, side: T.DoubleSide, depthWrite: false }));
bankGlass.position.y = 0.36; BANK.add(bankGlass);
const bankFoot = new T.Mesh(new T.CylinderGeometry(0.23, 0.25, 0.04, 48), new T.MeshStandardMaterial({ color: '#1b2c4d', metalness: 0.4, roughness: 0.45 })); bankFoot.position.y = -0.02; BANK.add(bankFoot);
// Schuld: rote Scheiben unter der Säule (je Stunde eine, höchstens 10)
const debtDiscs = [];
for (let i = 0; i < 10; i++) { const d = new T.Mesh(new T.CylinderGeometry(0.15, 0.15, 0.032, 40), new T.MeshStandardMaterial({ color: '#ff5a6a', roughness: 0.4, emissive: '#3a0a10' })); d.position.y = -0.07 - i * 0.042; d.visible = false; BANK.add(d); debtDiscs.push(d); }
function setBank(c) {
  const full = clamp(c, 0, 16);
  bankDiscs.forEach((d, i) => { const f = clamp(full - i, 0, 1); d.visible = f > 0.02; d.scale.set(1, Math.max(0.05, f), 1); d.material.color.set(c < 4 ? '#ffb02e' : '#3ddc97'); d.material.emissive.set(c < 4 ? '#3a2400' : '#0a3a24'); });
  const debt = c < 0 ? Math.min(10, -c) : 0; debtDiscs.forEach((d, i) => { const f = clamp(debt - i, 0, 1); d.visible = f > 0.02; d.scale.set(1, Math.max(0.05, f), 1); });
  dirty = true;
}

/* ---------- Zeiger ---------- */
const handDot = new T.Mesh(new T.SphereGeometry(0.035, 24, 16), new T.MeshBasicMaterial({ color: '#ffffff' })); DIAL.add(handDot);
const hub = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.05, 32), new T.MeshStandardMaterial({ color: '#e9eef8', metalness: 0.6, roughness: 0.3 })); hub.position.y = 0.025; DIAL.add(hub);
function setHand(h, y) {
  const a = dP(h, 0.06, 0.03), b = dP(h, FACE_R - 0.04, 0.03);
  setTubes(handT, [{ p: [a, b], c: '#ffffff', a: 1 }]);
  handDot.position.copy(dP(h, DR, y == null ? tempY(tempAt(h)) : y));
}
