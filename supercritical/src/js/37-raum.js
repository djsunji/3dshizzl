// Messstrecke: ein der Länge nach aufgeschnittener Windkanal. Man sieht Boden, Decke und Rückwand, links Gleichrichter und Düse, rechts den Diffusor mit dem Gebläse.
// Decke und Boden sind nur von innen sichtbar, damit sie der Kamera nie im Weg stehen. Die Flügelstücke sitzen an drehbaren Scheiben in der Rückwand.
const ROOM = group(scene), RZ = -CW0 / 2 - 0.035, RF = 5.4, RY = 3.5, RH = 3.35, RM = {};
{
  // Form über die Länge: halbe Höhe und Lage der Rückwand
  const wide = x => x < -4.2 ? smooth(-x, 4.2, 8.6) : 0, diff = x => x > 5.2 ? (x - 5.2) * 0.075 : 0, hh = x => RH * (1 + 0.42 * wide(x)) + diff(x), zb = x => RZ - 1.5 * wide(x) - diff(x), X0 = -12, X1 = 13, NXR = 90;
  const xs = Array.from({ length: NXR + 1 }, (_, i) => lerp(X0, X1, i / NXR));
  // Blech: helle Tafeln mit feinen Fugen und Schrauben, oben heller als unten
  const tex = (w, h, f) => { const c = canvasTex(w, h); f(c.g, w, h); c.t.wrapS = c.t.wrapT = T.RepeatWrapping; return c.t; };
  const bolt = (g, x, y) => { g.fillStyle = 'rgba(30,44,62,.55)'; g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(x - 0.9, y - 0.9, 1.5, 0, 7); g.fill(); };
  const wallT = tex(1024, 1024, (g, w, h) => { const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, '#7f95ae'); r.addColorStop(0.2, '#93a9c1'); r.addColorStop(0.55, '#7890ab'); r.addColorStop(0.88, '#5d7592'); r.addColorStop(1, '#465c77'); g.fillStyle = r; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '90,110,135'},.035)`; g.fillRect(rnd() * w, rnd() * h, 60 + rnd() * 160, 1); } g.fillStyle = 'rgba(24,38,56,.55)'; g.fillRect(0, 0, 3, h); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(3, 0, 2, h); for (let y = 24; y < h; y += 61) { bolt(g, 20, y); bolt(g, w - 18, y); } });
  // Boden und Decke: Längsschlitze wie in den NASA-Kanälen für schallnahe Versuche (sie halten Stösse und Wände auseinander)
  const slotT = tex(512, 1024, (g, w, h) => { g.fillStyle = '#7389a2'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '70,90,115'},.05)`; g.fillRect(rnd() * w, rnd() * h, 90 + rnd() * 160, 1); } for (let k = 0; k < 6; k++) { const y = (k + 0.5) * h / 6, r = g.createLinearGradient(0, y - 17, 0, y + 17); r.addColorStop(0, '#50657f'); r.addColorStop(0.2, '#25344a'); r.addColorStop(0.8, '#2c3d55'); r.addColorStop(1, '#a9bace'); g.fillStyle = r; g.fillRect(0, y - 17, w, 34); } });
  RM.wall = new T.MeshStandardMaterial({ map: wallT, roughness: 0.42, metalness: 0.12, envMapIntensity: 0.55 }); RM.slot = new T.MeshStandardMaterial({ map: slotT, roughness: 0.32, metalness: 0.25, envMapIntensity: 0.6 }); RM.edge = mStd('#1f56b0', { roughness: 0.36, metalness: 0.25, side: T.DoubleSide }); RM.lamp = new T.MeshBasicMaterial({ color: new T.Color(1.9, 1.95, 2.05) });
  const strip = (a, b, mat, uv) => { const P = [], U = [], I = []; xs.forEach((x, i) => { P.push(...a(x), ...b(x)); U.push(...uv(x, 0), ...uv(x, 1)); if (i) { const o = i * 2; I.push(o - 2, o, o - 1, o - 1, o, o + 1); } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const m = mesh(g, mat, ROOM); m.receiveShadow = true; return m; };
  strip(x => [x, RY - hh(x), zb(x)], x => [x, RY + hh(x), zb(x)], RM.wall, (x, v) => [x / 3.4 + 0.5, v]);
  strip(x => [x, RY - hh(x), RF], x => [x, RY - hh(x), zb(x)], RM.slot, (x, v) => [x / 3, v]); strip(x => [x, RY + hh(x), zb(x)], x => [x, RY + hh(x), RF], RM.slot, (x, v) => [x / 3, v]);
  // Schnittkante: blaues Band vorn am Boden (an der Decke läge es im Bild)
  strip(x => [x, RY - hh(x) - 0.20, RF], x => [x, RY - hh(x) + 0.004, RF], RM.edge, () => [0, 0]);
  // Lichtband in der Decke, dazu ein weicher Schein an der Rückwand
  for (const x of [-2.9, 0, 2.9]) mesh(new T.PlaneGeometry(2.2, 0.16), RM.lamp, ROOM, [x, RY + RH - 0.02, 0.5], [Math.PI / 2, 0, 0]);
  // Stützen unter dem Boden
  for (const x of [-3.4, 3.8, 9]) { const p = mesh(new T.BoxGeometry(0.3, 0.6, 3.6), mStd('#33475f', { metalness: 0.4, roughness: 0.45 }), ROOM, [x, RY - hh(x) - 0.36, 1.2]); p.receiveShadow = true; }
  // Gleichrichter: Waben ganz links
  { const c = canvasTex(256, 256), g = c.g; g.fillStyle = '#0d141d'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#8fa1b6'; g.lineWidth = 9; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); } c.t.wrapS = c.t.wrapT = T.RepeatWrapping; c.t.repeat.set(9, 13); const x = -11.2, H = hh(x) * 2, D = RF - zb(x); mesh(new T.PlaneGeometry(D, H), new T.MeshStandardMaterial({ map: c.t, roughness: 0.5, metalness: 0.4 }), ROOM, [x, RY, (RF + zb(x)) / 2], [0, Math.PI / 2, 0]); }
  // Gebläse ganz rechts
  const xg = 11.4, R = Math.min(hh(xg), (3.3 - zb(xg)) / 2) * 0.94, fz0 = (3.3 + zb(xg)) / 2, fan = RM.fan = group(ROOM, [xg, RY, fz0]), dk = mStd('#0c131c', { roughness: 0.85, metalness: 0.1 }), bl = mStd('#c3ccd6', { metalness: 0.75, roughness: 0.3, side: T.DoubleSide });
  mesh(new T.PlaneGeometry(R * 2.4, R * 2.4), dk, ROOM, [xg + 0.9, RY, fz0], [0, -Math.PI / 2, 0]); mesh(new T.RingGeometry(R, R * 3.6, 64), mStd('#6f86a0', { roughness: 0.5 }), ROOM, [xg - 0.25, RY, fz0], [0, -Math.PI / 2, 0]); mesh(new T.TorusGeometry(R, 0.07, 14, 72), RM.edge, ROOM, [xg - 0.27, RY, fz0], [0, Math.PI / 2, 0]);
  const hub = mesh(new T.SphereGeometry(0.72, 36, 20), mStd('#1f56b0', { metalness: 0.3, roughness: 0.28 }), fan); hub.scale.x = 1.5; const bg = (() => { const P = [], I = [], n = 12; for (let i = 0; i <= n; i++) { const u = i / n, r = lerp(0.6, R * 0.985, u), a = lerp(0.65, 1.12, u), c = lerp(0.62, 0.50, u); for (const k of [-1, -0.33, 0.33, 1]) { const b = (1 - k * k) * 0.05; P.push(-k * c / 2 * Math.cos(a) - b, r, k * c / 2 * Math.sin(a)); } if (i) for (let k = 0; k < 3; k++) { const o = i * 4 + k; I.push(o - 4, o - 3, o, o - 3, o + 1, o); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; })();
  for (let i = 0; i < 14; i++) mesh(bg, bl, fan, null, [i / 14 * TAU, 0, 0]);
  themeHooks.push(d => { const k = d ? 0.30 : 1; RM.wall.color.setScalar(k); RM.slot.color.setScalar(d ? 0.28 : 1); });
}
/* ---------- Drehscheibe in der Rückwand mit Gradstrichen: sie dreht mit dem Flügelstück ---------- */
RM.disc = (() => {
  const c = canvasTex(1024, 1024), g = c.g; g.translate(512, 512); const r = g.createRadialGradient(-120, -160, 40, 0, 0, 512); r.addColorStop(0, '#f4f7fa'); r.addColorStop(0.7, '#cfd9e3'); r.addColorStop(1, '#aab7c5'); g.fillStyle = r; g.beginPath(); g.arc(0, 0, 512, 0, 7); g.fill();
  for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(${i % 2 ? '255,255,255' : '80,100,125'},.07)`; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 10 + i * 5, 0, 7); g.stroke(); } g.strokeStyle = '#3b4f68'; for (let a = 0; a < 360; a += 2) { const l = a % 10 ? 14 : 30; g.lineWidth = a % 10 ? 2 : 4; g.save(); g.rotate(a * DEG); g.beginPath(); g.moveTo(496, 0); g.lineTo(496 - l, 0); g.stroke(); g.restore(); }
  for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * TAU; g.fillStyle = '#6a7c91'; g.beginPath(); g.arc(Math.cos(a) * 440, Math.sin(a) * 440, 9, 0, 7); g.fill(); g.fillStyle = '#e9eff5'; g.beginPath(); g.arc(Math.cos(a) * 440 - 2, Math.sin(a) * 440 - 2, 4, 0, 7); g.fill(); }
  RM.face = new T.MeshStandardMaterial({ map: c.t, roughness: 0.34, metalness: 0.35, envMapIntensity: 0.6 }); themeHooks.push(d => RM.face.color.setScalar(d ? 0.34 : 1));
  return (parent, z, R) => { const q = group(parent, [0, 0, z]), f = mesh(new T.CircleGeometry(R, 72), RM.face, q); f.receiveShadow = true; const t = mesh(new T.TorusGeometry(R, 0.028, 12, 96), M.steel, q); t.receiveShadow = true; q.R = R; return q; };
})();
for (const F of [A1, B1]) F.disc = RM.disc(F.g, RZ + 0.012, 1.32);
RM.step = () => { for (const F of [A1, B1]) F.disc.rotation.z = F.body.rotation.z; if (S.place !== 'sky') RM.fan.rotation.x = FL.t.value * 1.6; };
