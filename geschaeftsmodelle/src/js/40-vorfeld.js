// Das Vorfeld für die Bodenabfertigung: Dejans A321neo (aus a321neo/src, siehe build.js) am Stand vor dem Terminal, Fluggastbrücke,
// Treppen, Bandlader, Gepäckzüge, Tankwagen, Catering-Hubwagen, Schlepper und Fluggäste. Alles in Metern, Nase nach +x, links = −z.
// Der Ort liegt weit neben der Karte (VX), damit beide in derselben Szene bleiben; sichtbar ist immer nur einer.
const VX = 2000;
const APR = new T.Group(); APR.position.set(VX, 0, 0); scene.add(APR);
const APC = V(VX, 0, 0);

/* ---------- Boden: Beton mit Standplatz, Gras dahinter ---------- */
const APX = Math.min(screen.width, screen.height) < 600 ? 2048 : 4096, aprTex = canvasTex(APX, APX);
const AW = 200, NBZ = 64;                     // Kantenlänge des Vorfelds (m), Mitte = Flugzeugmitte
const ax = x => (x + AW / 2) / AW * APX, az = z => (z + AW / 2) / AW * APX;
function paintApron() {
  const g = aprTex.g, k = APX / AW, N = APX;
  g.fillStyle = TH.apron; g.fillRect(0, 0, N, N);
  // Platten 5 m mit leichten Tonunterschieden und Körnung
  let sd = 3; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < AW / 5; i++) for (let j = 0; j < AW / 5; j++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${0.015 + r() * 0.04})`; g.fillRect(i * 5 * k, j * 5 * k, 5 * k, 5 * k); }
  for (let i = 0; i < 26000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${0.03 + r() * 0.05})`; const s = 0.6 + r() * 1.6; g.fillRect(r() * N, r() * N, s, s); }
  g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = Math.max(1, k * 0.08); for (let i = 0; i <= AW / 5; i++) { g.beginPath(); g.moveTo(i * 5 * k, 0); g.lineTo(i * 5 * k, N); g.stroke(); g.beginPath(); g.moveTo(0, i * 5 * k); g.lineTo(N, i * 5 * k); g.stroke(); }
  // Flecken: Öl unter Triebwerken und Fahrwerk, Abrieb in der Einfahrt
  const stain = (x, z, rad, a) => { const gr = g.createRadialGradient(ax(x), az(z), 0, ax(x), az(z), rad * k); gr.addColorStop(0, `rgba(20,22,26,${a})`); gr.addColorStop(1, 'rgba(20,22,26,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(ax(x), az(z), rad * k, rad * k * (0.6 + r() * 0.5), r() * 3, 0, TAU); g.fill(); };
  [0, NBZ].forEach(z0 => { [[ST(13), 5.8], [ST(13), -5.8], [ST(17.5), 3.8], [ST(17.5), -3.8], [ST(5.07), 0]].forEach(([x, z]) => { stain(x, z0 + z, 2.2 + r() * 1.5, 0.22); stain(x + 1.5, z0 + z + 0.6, 1.2, 0.15); }); });
  for (let i = 0; i < 40; i++) stain(-60 + r() * 100, -95 + r() * 190, 0.6 + r() * 1.8, 0.08 + r() * 0.08);
  g.strokeStyle = 'rgba(20,20,24,.10)'; g.lineWidth = 0.45 * k; [0, NBZ].forEach(z0 => { for (const dz of [-3.8, 3.8]) { g.beginPath(); g.moveTo(ax(-40), az(z0 + dz)); g.lineTo(ax(14), az(z0 + dz)); g.stroke(); } });
  // Rollweg hinter den Ständen (x ≈ −62 m): Asphalt dunkler, gelbe Mittellinie mit schwarzem Rand
  g.fillStyle = 'rgba(40,44,50,.32)'; g.fillRect(ax(-75), 0, 26 * k, N);
  g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(ax(-75), 0, 0.3 * k, N); g.fillRect(ax(-49.3), 0, 0.3 * k, N);
  const yl = (draw, w) => { g.lineCap = 'butt'; g.strokeStyle = 'rgba(15,15,18,.85)'; g.lineWidth = (w + 0.3) * k; draw(); g.stroke(); g.strokeStyle = '#e8b31c'; g.lineWidth = w * k; draw(); g.stroke(); };
  yl(() => { g.beginPath(); g.moveTo(ax(-62), 0); g.lineTo(ax(-62), N); }, 0.3);
  // Einfahrtslinien mit Bogen vom Rollweg, Haltebalken an der Nase: Stand 12 (unser) und Stand 14 (Nachbar)
  [[0, 60], [NBZ, 100]].forEach(([z0, zs]) => {
    yl(() => { g.beginPath(); g.moveTo(ax(-62), az(zs)); g.quadraticCurveTo(ax(-62), az(z0), ax(-40), az(z0)); g.lineTo(ax(22), az(z0)); }, 0.3);
    yl(() => { g.beginPath(); g.moveTo(ax(21.6), az(z0 - 2.4)); g.lineTo(ax(21.6), az(z0 + 2.4)); }, 0.6);
    // Sicherheitslinie des Standplatzes (rot)
    g.strokeStyle = '#c8282c'; g.lineWidth = 0.25 * k; g.strokeRect(ax(-28), az(z0 - 21), 54 * k, 42 * k);
  });
  // Standnummern, wie auf den Boden gemalt
  g.save(); g.font = `800 ${5 * k}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  [['12', 0], ['14', NBZ]].forEach(([t, z0]) => { g.save(); g.translate(ax(-46), az(z0 + 6)); g.rotate(Math.PI / 2); g.lineWidth = 0.5 * k; g.strokeStyle = 'rgba(15,15,18,.85)'; g.strokeText(t, 0, 0); g.fillStyle = '#e8b31c'; g.fillText(t, 0, 0); g.restore(); });
  g.restore();
  // Abstellflächen für Geräte (weiss gestrichelt), Schraffur vor dem Terminal
  g.setLineDash([1.2 * k, 1.2 * k]); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 0.18 * k;
  g.strokeRect(ax(-26), az(-34), 40 * k, 10 * k); g.strokeRect(ax(-26), az(24), 40 * k, 10 * k); g.setLineDash([]);
  g.save(); g.beginPath(); g.rect(ax(26), az(-95), 5 * k, 190 * k); g.clip(); g.strokeStyle = 'rgba(200,40,44,.55)'; g.lineWidth = 0.25 * k;
  for (let z = -100; z < 100; z += 2) { g.beginPath(); g.moveTo(ax(26), az(z)); g.lineTo(ax(31), az(z + 5)); g.stroke(); } g.restore();
  // Fussweg für die Fluggäste (nur genutzt ohne Brücke): weisse Streifen vom Terminal zur Treppe
  g.fillStyle = 'rgba(255,255,255,.6)';
  const walk = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(L / 1.2); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; g.save(); g.translate(ax(lerp(x0, x1, u)), az(lerp(z0, z1, u))); g.rotate(Math.atan2(z1 - z0, x1 - x0)); g.fillRect(-0.3 * k, -1.2 * k, 0.6 * k, 2.4 * k); g.restore(); } };
  WALK.forEach(p => { for (let i = 0; i < p.length - 1; i++) walk(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]); });
  aprTex.t.needsUpdate = true;
}
// Wege der Fluggäste (x, z): Terminaltür → vordere Treppe; Terminaltür → um die Flügelspitze → hintere Treppe
const WALK = [[[30, -22], [24, -14], [16.4, -8.4]], [[30, -22], [6, -24], [-6, -23], [-14.4, -8.4]]];
const ground = new T.Mesh(new T.PlaneGeometry(AW, AW), new T.MeshStandardMaterial({ map: aprTex.t, roughness: 0.92 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; APR.add(ground);
const grass = new T.Mesh(new T.RingGeometry(AW * 0.7, 1400, 64, 1), mStd('#9fb08f', { roughness: 1 })); grass.rotation.x = -Math.PI / 2; grass.position.y = -0.05; APR.add(grass);
const grassSq = new T.Mesh(new T.PlaneGeometry(AW * 1.6, AW * 1.6), mStd('#9fb08f', { roughness: 1 })); grassSq.rotation.x = -Math.PI / 2; grassSq.position.y = -0.08; APR.add(grassSq);
themeHooks.push(d => { paintApron(); grass.material.color.copy(lin(TH.grass)); grassSq.material.color.copy(lin(TH.grass)); termM.color.copy(lin(TH.term)); glassM.color.copy(lin(TH.glass)); glassM.emissive.copy(lin(d ? '#6a5326' : '#000000')); });

/* ---------- Bausteine ---------- */
function bx(w, h, d, mat, x, y, z, par) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; if (par) par.add(m); return m; }
function cy(r, h, mat, x, y, z, par, axis) { const m = new T.Mesh(new T.CylinderGeometry(r, r, h, 16), mat); m.position.set(x, y, z); if (axis === 'z') m.rotation.x = Math.PI / 2; if (axis === 'x') m.rotation.z = Math.PI / 2; m.castShadow = true; if (par) par.add(m); return m; }
const GM = {
  white: mStd('#eef1f4', { roughness: 0.4 }), yellow: mStd('#f2c21a', { roughness: 0.45 }), orange: mStd('#f2601c', { roughness: 0.5 }), grey: mStd('#7d8794', { roughness: 0.5, metalness: 0.3 }),
  dark: mStd('#23282f', { roughness: 0.7 }), steel: mStd('#b9c2cf', { roughness: 0.3, metalness: 0.9 }), blue: mStd('#2453c7', { roughness: 0.45 }), red: mStd('#c8282c', { roughness: 0.45 }),
  glassV: mStd('#2b3a4c', { roughness: 0.1, metalness: 0.6 }), rubber: mStd('#151719', { roughness: 0.9 }), belt: mStd('#2d3238', { roughness: 0.8 }), bag: [mStd('#2f6fe4'), mStd('#d6246e'), mStd('#1f2937'), mStd('#e08a00'), mStd('#16a34a'), mStd('#8b5cf6')],
};
const wheels = (par, xs, zs, r) => xs.forEach(x => zs.forEach(z => cy(r, 0.28, GM.rubber, x, r, z, par, 'z')));
// Fahrzeug mit Fahrerhaus; lokal: vorn = +x
function cab(par, x, w, h, mat) { const g = new T.Group(); par.add(g); bx(1.6, h, w, mat, x, h / 2 + 0.5, 0, g); bx(0.05, h * 0.45, w * 0.86, GM.glassV, x + 0.81, h * 0.7 + 0.5, 0, g); return g; }

/* ---------- Terminal und Fluggastbrücke ---------- */
const termM = mStd('#d7dde5', { roughness: 0.7 }), glassM = new T.MeshStandardMaterial({ color: lin('#5f7f9f'), roughness: 0.08, metalness: 0.7 });
bx(28, 14, 130, termM, 46, 7, -5, APR); bx(0.3, 9, 126, glassM, 31.9, 7.5, -5, APR); bx(29, 0.8, 132, GM.grey, 46, 14.4, -5, APR);
for (let z = -68; z <= 58; z += 6) bx(0.35, 9.4, 0.35, GM.grey, 31.7, 7.6, z, APR);
bx(3, 3.2, 4.2, glassM, 30.4, 1.6, -22, APR);                      // Tür zum Vorfeld (Fussweg)
// Tower in der Ferne
cy(2.6, 34, termM, 70, 17, -95, APR); const twTop = cy(6, 4, glassM, 70, 36, -95, APR); bx(13, 0.6, 13, GM.grey, 70, 38.3, -95, APR); void twTop;
// Brücke: Drehpunkt (Rotunde) am Terminal, Tunnel, Kabine am Ende; Höhe der Kabine = Türschwelle
const BR = { piv: V(30.5, 0, -14), g: new T.Group() }; APR.add(BR.g);
cy(2.2, 5.0, termM, BR.piv.x, 4.0, BR.piv.z, BR.g); cy(0.45, 3.2, GM.grey, BR.piv.x, 1.6, BR.piv.z, BR.g);
const brTun = bx(1, 2.9, 2.6, mStd('#c9cfd6', { roughness: 0.5, metalness: 0.3 }), 0, 0, 0, BR.g);
const brCab = new T.Group(); BR.g.add(brCab); bx(3.2, 3.0, 3.4, mStd('#b9c0c8', { roughness: 0.5, metalness: 0.3 }), 0, 0, 0, brCab); bx(1.2, 2.4, 0.4, mStd('#20252b'), 0.4, -0.1, -1.85, brCab);
const brLeg = new T.Group(); BR.g.add(brLeg); cy(0.18, 1, GM.grey, -0.4, 0, 0, brLeg); cy(0.18, 1, GM.grey, 0.4, 0, 0, brLeg); bx(1.6, 0.5, 2.2, GM.dark, 0, 0, 0, brLeg);

/* ---------- Der A321neo ---------- */
const ACG = new T.Group(); APR.add(ACG);      // Flugzeug und Schlepper: beim Zurückstossen zusammen
let E = null;
try { E = window.makeA321(T, renderer); E.ROOT.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; if (o.isMesh) o.receiveShadow = true; }); ACG.add(E.ROOT); }
catch (e) { console.error('A321', e); }
const OX = E ? E.OX : 21, CYF = E ? E.CY : 3.82, HW = 2.07;
const ST = x => OX - x;                             // Station (m ab der Nase) → x
const SILL = CYF - 0.43, CSILL = CYF - 1.80;
const DOOR = { L1: V(ST(5.33), SILL, -HW), L4: V(ST(36.13), SILL, -HW), R1: V(ST(5.33), SILL, HW), R4: V(ST(36.13), SILL, HW), CF: V(ST(8.16), CSILL, HW), CA: V(ST(29.62), CSILL, HW) };
// Türen: k(n, side) im A321-Modell (side 1 = links); auf (0..1)
function doorOpen(n, left, u) {
  if (!E || !E.ANIM) return; const d = E.ANIM.doors[(n - 1) * 2 + (left ? 0 : 1)]; if (!d) return;
  const k1 = smooth(u, 0, 0.3), k2 = smooth(u, 0.25, 1); d.g.position.set(-(d.w + 0.12) * k2, 0.05 * k1, d.side * 0.30 * k1);
}
function cargoOpen(i, u) { if (!E || !E.ANIM) return; const p = E.ANIM.cargo[i]; if (!p) return; p.g.quaternion.setFromAxisAngle(p.ax, 2.0 * smooth(u, 0.1, 1)); p.g.position.copy(p.A); }

/* ---------- Geräte ---------- */
const GSE = [];
// Fahrzeug: Gruppe g; home = Parkplatz [x, z, Gierwinkel]; serve = Stellung am Flugzeug; win = [an, weg] in Minuten (Aufgabe)
function gse(g, home, serve, onFor) { APR.add(g); const o = { g, home, serve, onFor }; GSE.push(o); return o; }
// Treppenfahrzeug: Treppe steigt nach vorn bis zur Türschwelle
function makeStairs() {
  const g = new T.Group(); bx(6.4, 0.5, 2.3, GM.white, 0, 0.75, 0, g); wheels(g, [-2.2, 2.2], [-1.0, 1.0], 0.38);
  cab(g, -2.4, 2.2, 1.5, GM.yellow);
  const L = 5.4, h0 = 1.1, h1 = SILL - 0.05, n = 14, st = new T.Group(); g.add(st);
  for (let i = 0; i <= n; i++) { const u = i / n; bx(0.34, 0.06, 1.3, GM.grey, lerp(-1.6, -1.6 + L, u), lerp(h0, h1, u), 0, st); }
  const ang = Math.atan2(h1 - h0, L), len = Math.hypot(L, h1 - h0);
  [-0.7, 0.7].forEach(z => { const s = bx(len, 0.08, 0.08, GM.steel, -1.6 + L / 2, (h0 + h1) / 2 + 0.95, z, st); s.rotation.z = ang; const b = bx(len, 0.22, 0.06, GM.white, -1.6 + L / 2, (h0 + h1) / 2 + 0.12, z, st); b.rotation.z = ang; });
  bx(1.0, 0.08, 1.4, GM.grey, -1.6 + L + 0.5, h1, 0, st); bx(0.06, 1.0, 1.4, GM.steel, -1.6 + L + 0.02, h1 + 0.5, 0.74, st);
  // Stützen unter der Treppe
  for (const x of [0.5, 2.6]) bx(0.12, lerp(h0, h1, (x + 1.6) / L) - 0.9, 0.12, GM.grey, x, (lerp(h0, h1, (x + 1.6) / L) + 0.9) / 2, 0, st);
  return g;
}
// Bandlader: Band steigt nach vorn bis zur Frachttür
function makeBelt() {
  const g = new T.Group(); bx(5.6, 0.45, 1.6, GM.yellow, 0, 0.6, 0, g); wheels(g, [-1.8, 1.8], [-0.75, 0.75], 0.3);
  bx(1.0, 1.0, 1.0, GM.yellow, -1.8, 1.3, -0.3, g);
  const L = 7.2, h0 = 0.9, h1 = CSILL + 0.1, b = bx(Math.hypot(L, h1 - h0), 0.18, 0.75, GM.belt, -2 + L / 2, (h0 + h1) / 2, 0.15, g); b.rotation.z = Math.atan2(h1 - h0, L);
  const sR = bx(Math.hypot(L, h1 - h0), 0.3, 0.06, GM.yellow, -2 + L / 2, (h0 + h1) / 2 + 0.2, 0.55, g); sR.rotation.z = b.rotation.z;
  // Koffer auf dem Band (laufen beim Laden/Entladen)
  const bags = []; for (let i = 0; i < 6; i++) { const m = bx(0.5, 0.32, 0.36, GM.bag[i % GM.bag.length], 0, 0, 0.15, g); bags.push(m); }
  g.userData = { bags, L, h0, h1 };
  return g;
}
function placeBags(belt, u, run, up) {
  const { bags, L, h0, h1 } = belt.userData;
  bags.forEach((m, i) => { const s = ((u * 10 + i / bags.length) % 1), x = up ? s : 1 - s; m.visible = run; m.position.set(-2 + L * x, lerp(h0, h1, x) + 0.27, 0.15); m.rotation.z = Math.atan2(h1 - h0, L); });
}
// Gepäckzug: Schlepper und drei Wagen mit Koffern
function makeTrain() {
  const g = new T.Group(); bx(2.4, 0.9, 1.5, GM.yellow, 0, 0.75, 0, g); bx(0.9, 0.9, 1.4, GM.glassV, -0.4, 1.6, 0, g); wheels(g, [-0.8, 0.8], [-0.7, 0.7], 0.3);
  for (let c = 0; c < 3; c++) {
    const x = -3.4 - c * 3.2; bx(2.8, 0.15, 1.6, GM.grey, x, 0.55, 0, g); wheels(g, [x - 1, x + 1], [-0.75, 0.75], 0.22);
    bx(2.8, 1.4, 0.04, GM.blue, x, 1.3, -0.8, g); bx(0.04, 1.4, 1.6, GM.blue, x - 1.4, 1.3, 0, g); bx(2.8, 0.08, 1.7, GM.blue, x, 2.05, 0, g);
    for (let i = 0; i < 8; i++) bx(0.55, 0.36, 0.42, GM.bag[(i + c) % GM.bag.length], x - 1.0 + (i % 4) * 0.66, 0.84 + Math.floor(i / 4) * 0.42, 0.25, g);
  }
  return g;
}
// Tankwagen mit Schlauch zum Tankanschluss unter dem rechten Flügel
function makeFuel() {
  const g = new T.Group(); bx(9.5, 0.5, 2.5, GM.dark, 0, 0.8, 0, g); wheels(g, [-3.6, -2.4, 2.8], [-1.1, 1.1], 0.5);
  cab(g, 3.9, 2.4, 1.9, GM.white);
  const tk = new T.Mesh(new T.CapsuleGeometry ? new T.CapsuleGeometry(1.15, 5.6, 6, 18) : new T.CylinderGeometry(1.15, 1.15, 7.8, 18), GM.white); tk.rotation.z = Math.PI / 2; tk.position.set(-0.9, 2.2, 0); tk.castShadow = true; g.add(tk);
  bx(7.8, 0.25, 2.5, GM.red, -0.9, 1.3, 0, g);
  return g;
}
// Catering-Hubwagen: Kasten auf der Schere, vorn eine Brücke zur Tür
function makeCatering() {
  const g = new T.Group(); bx(7.5, 0.5, 2.4, GM.dark, 0, 0.75, 0, g); wheels(g, [-2.6, 2.4], [-1.05, 1.05], 0.45);
  cab(g, -3.2, 2.4, 1.6, GM.white);
  const box = new T.Group(); g.add(box); bx(4.8, 2.4, 2.4, GM.white, 0.7, 1.2, 0, box); bx(4.82, 0.3, 2.42, GM.blue, 0.7, 2.25, 0, box); bx(0.9, 0.1, 1.6, GM.grey, 3.55, 0.05, 0, box);
  const sc = []; for (let i = 0; i < 2; i++) { const s = bx(4.0, 0.12, 0.12, GM.steel, 0.7, 0, i ? 0.9 : -0.9, g); sc.push(s); const s2 = bx(4.0, 0.12, 0.12, GM.steel, 0.7, 0, i ? 0.9 : -0.9, g); sc.push(s2); }
  g.userData = { box, sc };
  return g;
}
function liftCatering(g, u) {
  const { box, sc } = g.userData, y0 = 1.0, y1 = SILL - 0.05, y = lerp(y0, y1, u); box.position.y = y;
  const h = y - 1.0, a = Math.atan2(Math.max(0.05, h), 3.9);
  sc.forEach((s, i) => { s.position.y = 1.0 + h / 2 + 0.1; s.rotation.z = i % 2 ? a : -a; s.scale.x = Math.hypot(3.9, h) / 4.0; });
}
// Schlepper mit Schleppstange zum Bugrad
function makeTug() { const g = new T.Group(); bx(5.2, 1.1, 2.6, GM.yellow, 0, 0.75, 0, g); bx(1.0, 0.9, 1.8, GM.glassV, 1.4, 1.7, 0, g); wheels(g, [-1.6, 1.6], [-1.2, 1.2], 0.55); const bar = bx(3.4, 0.14, 0.14, GM.grey, -4.2, 0.6, 0, g); g.userData = { bar }; return g; }
// Pylonen und Keile, sobald das Flugzeug steht
const CONES = new T.Group(); APR.add(CONES);
[[ST(-0.5), 0], [ST(5.07) + 1.3, 1.2], [ST(22) - 1, 18.6], [ST(22) - 1, -18.6], [ST(44.5) - 1.5, 0], [ST(14), 5.8], [ST(14), -5.8]].forEach(p => { const c = new T.Mesh(new T.ConeGeometry(0.17, 0.75, 14), GM.orange); c.position.set(p[0], 0.38, p[1]); c.castShadow = true; CONES.add(c); });

const H = (x, z, a) => [x, z, a];
const STAIRS_F = gse(makeStairs(), H(6, -32, 0), H(DOOR.L1.x - 0.3, DOOR.L1.z - 5.9, -Math.PI / 2), m => m === 'lcc' ? 'stairs' : null);
const STAIRS_A = gse(makeStairs(), H(-6, -32, 0), H(DOOR.L4.x - 0.3, DOOR.L4.z - 5.9, -Math.PI / 2), m => m === 'lcc' ? 'stairs' : null);
const BELT_F = gse(makeBelt(), H(-20, 29, Math.PI), H(DOOR.CF.x - 0.1, DOOR.CF.z + 5.4, Math.PI / 2), () => 'bags');
const BELT_A = gse(makeBelt(), H(-12, 29, Math.PI), H(DOOR.CA.x - 0.1, DOOR.CA.z + 5.4, Math.PI / 2), () => 'bags');
const TRAIN_F = gse(makeTrain(), H(14, 38, 0), H(DOOR.CF.x + 4.8, 14.6, 0), () => 'bags');
const TRAIN_A = gse(makeTrain(), H(-2, 38, 0), H(DOOR.CA.x + 4.8, 14.6, 0), () => 'bags');
const FUEL = gse(makeFuel(), H(-40, 34, 0), H(ST(23.5), 10.4, 0), () => 'fuel');
const CAT_F = gse(makeCatering(), H(36, 32, Math.PI / 2), H(DOOR.R1.x + 0.2, DOOR.R1.z + 5.3, Math.PI / 2), m => m === 'fsc' ? 'cat' : null);
const CAT_A = gse(makeCatering(), H(-30, 34, 0), H(DOOR.R4.x + 0.2, DOOR.R4.z + 5.3, Math.PI / 2), m => m === 'fsc' ? 'cat' : null);
const TUG = makeTug(); ACG.add(TUG); TUG.position.set(ST(5.07) + 5.9, 0, 0);
const HOSE = new T.Mesh(new T.BufferGeometry(), GM.dark); APR.add(HOSE);
// Wann ein Gerät am Flugzeug steht: [an, weg]
function gseWin(m, key) {
  const t = TURN[m].tasks, g = id => t.find(x => x[0] === id);
  if (key === 'stairs') return [g('stairs')[2], g('close')[3]];
  if (key === 'bags') return [g('unl')[2] - 0.5, g('load')[3] + 0.5];
  if (key === 'fuel') return [g('fuel')[2] - 0.5, g('fuel')[3] + 0.3];
  if (key === 'cat') return [g('cat')[2], g('cat')[3]];
  return null;
}
const DRIVE = 1.4;  // Minuten für die Fahrt vom Parkplatz zum Flugzeug
function poseGse(o, m, t) {
  const key = o.onFor(m), w = key && gseWin(m, key);
  let u = 0; if (w) u = Math.min(smooth(t, w[0] - DRIVE, w[0]), 1 - smooth(t, w[1], w[1] + DRIVE));
  const a = o.home, b = o.serve, e = u, x = lerp(a[0], b[0], e), z = lerp(a[1], b[1], e);
  // auf dem Weg seitlich ausholen, damit die Fahrzeuge nicht durch den Rumpf fahren
  const bend = Math.sin(Math.PI * e) * (b[1] > 0 ? 6 : -6);
  o.g.position.set(x, 0, z + bend);
  let ya = a[2] + (b[2] - a[2]) * smooth(e, 0.55, 1); o.g.rotation.y = ya;
  o.g.visible = !!key || u > 0.001;
  return u;
}

/* ---------- Fluggäste: kleine Figuren, eine für zwei ---------- */
const PAXN = 120;
const paxGeo = new T.CapsuleGeometry ? new T.CapsuleGeometry(0.22, 0.95, 4, 8) : new T.CylinderGeometry(0.22, 0.22, 1.4, 8);
paxGeo.translate(0, 0.72, 0);
const PAX = new T.InstancedMesh(paxGeo, new T.MeshStandardMaterial({ roughness: 0.7 }), PAXN); PAX.castShadow = true; APR.add(PAX);
const headGeo = new T.SphereGeometry(0.15, 12, 8); headGeo.translate(0, 1.6, 0);
const HEAD = new T.InstancedMesh(headGeo, mStd('#d9b08c', { roughness: 0.6 }), PAXN); HEAD.castShadow = true; APR.add(HEAD);
{ const cols = ['#2f6fe4', '#d6246e', '#1f2937', '#e08a00', '#16a34a', '#8b5cf6', '#e5e7eb', '#0e9aa7', '#a47148']; let sd = 9; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < PAXN; i++) PAX.setColorAt(i, lin(cols[Math.floor(r() * cols.length)])); }
const _m4 = new T.Matrix4(), _pq = new T.Quaternion(), _ps = V(1, 1, 1), _pp = V(0, 0, 0), _up = V(0, 1, 0);
// Weg einer Figur: Tür → Fuss der Treppe → Fussweg zum Terminal (s = 0..1 der Weglänge)
function paxPath(front) {
  const d = front ? DOOR.L1 : DOOR.L4, top = V(d.x - 0.3, SILL, d.z - 0.6), bot = V(d.x - 0.3, 0, d.z - 6.4);
  const w = WALK[front ? 0 : 1].slice().reverse().map(p => V(p[0], 0, p[1]));
  return [top, bot].concat(w.slice(1));
}
const PATHS = [paxPath(true), paxPath(false)].map(P => { const L = []; let s = 0; L.push(0); for (let i = 1; i < P.length; i++) { s += P[i].distanceTo(P[i - 1]); L.push(s); } return { P, L, len: s }; });
function along(path, s, out) { const { P, L } = path; s = clamp(s, 0, path.len); for (let i = 1; i < P.length; i++) if (s <= L[i]) { const u = (s - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); return out.copy(P[i - 1]).lerp(P[i], u); } return out.copy(P[P.length - 1]); }
const WALK_V = 1.15 * 60;   // m pro Minute
function placePax(m, t) {
  let k = 0;
  if (m === 'lcc') {
    const deb = taskOf(m, 'deb'), brd = taskOf(m, 'brd');
    for (let i = 0; i < PAXN; i++) {
      const path = PATHS[i % 2], dur = path.len / WALK_V;
      // aussteigen: Tür → Terminal; einsteigen: Terminal → Tür (Weg rückwärts)
      const t0 = lerp(deb[2], deb[3] - dur * 0.6, i / PAXN), s0 = (t - t0) * WALK_V;
      const t1 = lerp(brd[2] - dur * 0.5, brd[3] - dur, i / PAXN), s1 = path.len - (t - t1) * WALK_V;
      let s = null, back = false;
      if (s0 > 0 && s0 < path.len) s = s0; else if (s1 > 0 && s1 < path.len) { s = s1; back = true; }
      if (s === null) continue;
      along(path, s, _pp); const ahead = along(path, s + (back ? -0.5 : 0.5), V(0, 0, 0));
      _pq.setFromAxisAngle(_up, Math.atan2(ahead.x - _pp.x, ahead.z - _pp.z));
      _pp.x += ((i * 37) % 7 - 3) * 0.12; _pp.z += ((i * 53) % 5 - 2) * 0.12;
      _m4.compose(_pp, _pq, _ps); PAX.setMatrixAt(k, _m4); HEAD.setMatrixAt(k++, _m4);
    }
  }
  PAX.count = HEAD.count = k; PAX.instanceMatrix.needsUpdate = true; HEAD.instanceMatrix.needsUpdate = true; if (PAX.instanceColor) PAX.instanceColor.needsUpdate = true;
}

/* ---------- Alles zur Zeit t (Minuten ab Blockzeit) ---------- */
function placeApron(m, t) {
  const tk = TURN[m];
  // Zurückstossen am Ende: 22 m nach hinten, etwas gedreht
  const push = taskOf(m, 'push'), up = smooth(t, push[2], push[3] + 1.5);
  ACG.position.set(-24 * up, 0, 0); ACG.rotation.y = -0.18 * smooth(up, 0.5, 1);
  // Brücke: an Tür 1L (nur Full-service), sonst eingefahren
  const br = m === 'fsc' ? Math.min(smooth(t, 0.5, 3), 1 - smooth(t, 45, 47)) : 0;
  const parkC = V(25.2, 0, -8.5), doorC = V(DOOR.L1.x + 0.3, 0, DOOR.L1.z - 1.75), c = parkC.clone().lerp(doorC, br);
  const yC = lerp(3.6, SILL + 1.5, br);
  brCab.position.set(c.x, yC, c.z); brCab.rotation.y = lerp(0.3, 0, br);
  const piv = V(BR.piv.x, yC + 0.1, BR.piv.z), dv = V(c.x - piv.x, 0, c.z - piv.z), L = dv.length();
  brTun.position.set((piv.x + c.x) / 2, (piv.y + yC) / 2 + 0.05, (piv.z + c.z) / 2); brTun.scale.x = Math.max(1, L - 1.6); brTun.rotation.y = -Math.atan2(dv.z, dv.x);
  brLeg.position.set(lerp(piv.x, c.x, 0.7), 0.25, lerp(piv.z, c.z, 0.7)); brLeg.children[0].scale.y = brLeg.children[1].scale.y = yC - 0.4; brLeg.children[0].position.y = brLeg.children[1].position.y = (yC - 0.4) / 2 + 0.2;
  brLeg.rotation.y = brTun.rotation.y;
  // Geräte
  const stF = poseGse(STAIRS_F, m, t); poseGse(STAIRS_A, m, t);
  const bF = poseGse(BELT_F, m, t); poseGse(BELT_A, m, t); poseGse(TRAIN_F, m, t); poseGse(TRAIN_A, m, t);
  const fu = poseGse(FUEL, m, t); const cF = poseGse(CAT_F, m, t); poseGse(CAT_A, m, t);
  const unl = taskOf(m, 'unl'), load = taskOf(m, 'load'), runU = t > unl[2] && t < unl[3], runL = t > load[2] && t < load[3];
  [BELT_F, BELT_A].forEach(o => placeBags(o.g, t, bF > 0.98 && (runU || runL), runL));
  const cat = taskOf(m, 'cat'); [CAT_F, CAT_A].forEach(o => liftCatering(o.g, cat ? Math.min(smooth(t, cat[2] - 0.2, cat[2] + 1), 1 - smooth(t, cat[3] - 1.2, cat[3] - 0.2)) * cF : 0));
  // Schlauch, solange der Tankwagen steht
  const fuel = taskOf(m, 'fuel'), hoseOn = fu > 0.98 && t > fuel[2] && t < fuel[3];
  HOSE.visible = hoseOn;
  if (hoseOn && !HOSE.userData.ok) { const a = V(FUEL.serve[0] - 3.5, 1.2, FUEL.serve[1] - 1.3), b = V(ST(23.5), 3.35, 8.6); HOSE.geometry.dispose(); HOSE.geometry = new T.TubeGeometry(new T.CatmullRomCurve3([a, V(a.x, 0.15, a.z - 0.6), V((a.x + b.x) / 2, 0.15, b.z + 0.4), V(b.x, 0.6, b.z + 0.2), b]), 30, 0.06, 6, false); HOSE.userData.ok = true; }
  // Pylonen von Block bis kurz vor dem Zurückstossen
  CONES.visible = t > 0.4 && t < push[2] - 0.3;
  // Schlepper: kommt 3 min vor dem Zurückstossen
  TUG.visible = t > push[2] - 3;
  TUG.position.set(ST(5.07) + 5.9 + 30 * (1 - smooth(t, push[2] - 3, push[2] - 0.6)), 0, 0); TUG.userData.bar.visible = t > push[2] - 0.6;
  // Türen
  const open = (a, b) => Math.min(smooth(t, a, a + 0.8), 1 - smooth(t, b - 0.8, b));
  const brd = taskOf(m, 'brd'), close = taskOf(m, 'close');
  doorOpen(1, true, m === 'fsc' ? open(2.2, close[2] + 0.5) : open(1.8, close[2] + 0.6) * Math.max(stF, 0.0));
  doorOpen(4, true, m === 'lcc' ? open(1.8, close[2] + 0.6) : 0);
  doorOpen(1, false, cat ? open(cat[2] + 0.6, cat[3] - 0.6) : 0); doorOpen(4, false, cat ? open(cat[2] + 0.6, cat[3] - 0.6) : 0);
  cargoOpen(0, open(unl[2] - 0.2, load[3] + 0.2)); cargoOpen(1, open(unl[2] - 0.2, load[3] + 0.2));
  if (E && E.fans) { const spin = t > push[3] - 0.5 ? (t - push[3] + 0.5) * 60 : 0; E.fans.forEach(f => f.set(spin)); }
  placePax(m, t);
  void tk; void brd;
}
