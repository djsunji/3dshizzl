// Der Prüfstand: vier Bauarten von Fühlern, aufgeschnitten. Luft kommt von rechts (+x), aussen ist vorn (+z), innen hinten (−z).
// Fahne und Kegel drehen um die Welle (z-Achse), der feste Fühler misst Drücke, der Streifen am Flügel spürt den Staupunkt.
const LAB = (() => {
  const G = group(scene); G.visible = false;
  // Boden des Prüfstands
  const floorM = new T.MeshStandardMaterial({ color: lin('#dfe6ee'), roughness: 0.95 }), floor = mesh(new T.CircleGeometry(60, 72), floorM, G, [0, -3.3, 0], [-Math.PI / 2, 0, 0]); themeHooks.push(d => floorM.color.copy(lin(d ? '#141d2e' : '#d3dce7')));
  { const K = canvasTex(256, 256), g = K.g, q = g.createRadialGradient(128, 128, 8, 128, 128, 126); q.addColorStop(0, 'rgba(8,16,30,.42)'); q.addColorStop(1, 'rgba(8,16,30,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); mesh(new T.PlaneGeometry(10, 8), new T.MeshBasicMaterial({ map: K.t, transparent: true, depthWrite: false }), G, [0, -3.28, -0.6], [-Math.PI / 2, 0, 0]); }
  const steel = mStd('#c3cad3', { metalness: 0.75, roughness: 0.3 }), dark = mStd('#3a4454', { metalness: 0.4, roughness: 0.5 }), brass = mStd('#c99a3c', { metalness: 0.75, roughness: 0.32 }), copper = mStd('#c56a35', { metalness: 0.7, roughness: 0.38 }), cutM = mStd('#b5452e', { roughness: 0.75, side: T.DoubleSide }), hous = mStd('#8d98a8', { metalness: 0.5, roughness: 0.42, side: T.DoubleSide });
  // Ringstück um die Welle, a0 bis a1 (Grad, 0 = +x), Tiefe z0 bis z1; Schnittflächen rot
  const A0 = 105, A1 = 335;
  function ringPart(r0, r1, z0, z1, m, par, a0, a1, cut) {
    a0 = a0 === undefined ? A0 : a0; a1 = a1 === undefined ? A1 : a1; const s = new T.Shape(); s.absarc(0, 0, r1, a0 * DEG, a1 * DEG, false); s.absarc(0, 0, Math.max(0.001, r0), a1 * DEG, a0 * DEG, true); const g = new T.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false, curveSegments: 48 }); mesh(g, m, par, [0, 0, z0]);
    if (cut !== false) for (const a of [a0, a1]) { const p = mesh(new T.PlaneGeometry(r1 - r0, z1 - z0), cut || cutM, par); p.position.set(Math.cos(a * DEG) * (r0 + r1) / 2, Math.sin(a * DEG) * (r0 + r1) / 2, (z0 + z1) / 2); p.rotation.set(-Math.PI / 2, 0, 0); p.rotation.order = 'ZXY'; p.rotation.z = a * DEG; p.position.x += Math.cos((a === a0 ? a - 90 : a + 90) * DEG) * 0.004; p.position.y += Math.sin((a === a0 ? a - 90 : a + 90) * DEG) * 0.004; }
  }
  const cyl = (r0, r1, z0, z1, m, par, n) => mesh(new T.CylinderGeometry(r1, r0, z1 - z0, n || 40), m, par, [0, 0, (z0 + z1) / 2], [Math.PI / 2, 0, 0]);

  /* ---------- Haut und Gehäuse ---------- */
  const body = group(G);
  const skinS = new T.Shape(); skinS.moveTo(-3.1, -1.9); skinS.lineTo(3.1, -1.9); skinS.lineTo(3.1, 1.75); skinS.lineTo(-3.1, 1.75); const hole = new T.Path(); hole.absarc(0, 0, 0.95, 0, TAU); skinS.holes.push(hole);
  const skinM = new T.MeshPhysicalMaterial({ color: lin('#e9eff6'), transparent: true, opacity: 0.34, roughness: 0.25, metalness: 0.1, side: T.DoubleSide, depthWrite: false }); const skin = mesh(new T.ExtrudeGeometry(skinS, { depth: 0.08, bevelEnabled: false, curveSegments: 48 }), skinM, body, [0, 0, -0.08]); skin.renderOrder = 6;
  { const e = new T.LineSegments(new T.EdgesGeometry(skin.geometry, 40), new T.LineBasicMaterial({ color: '#7d8ea5', transparent: true, opacity: 0.8 })); e.position.z = -0.08; body.add(e); }
  ringPart(0.36, 0.95, -0.14, 0.0, steel, body, 0, 360, false); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.39; mesh(new T.CylinderGeometry(0.055, 0.055, 0.03, 6), dark, body, [Math.cos(a) * 0.8, Math.sin(a) * 0.8, 0.012], [Math.PI / 2, 0, 0]); }
  ringPart(0.78, 0.86, -3.15, -0.14, hous, body); ringPart(0.16, 0.86, -3.27, -3.15, hous, body);
  cyl(0.3, 0.3, -3.62, -3.27, dark, body); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; cyl(0.03, 0.03, -3.72, -3.6, brass, body, 10).position.set(Math.cos(a) * 0.18, Math.sin(a) * 0.18, -3.68); }
  // Lager
  const bear = z => { ringPart(0.24, 0.34, z - 0.09, z + 0.09, steel, body); ringPart(0.34, 0.78, z - 0.07, z + 0.07, hous, body); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; mesh(new T.SphereGeometry(0.052, 14, 10), brass, body, [Math.cos(a) * 0.18, Math.sin(a) * 0.18, z]); } }; bear(-0.32); bear(-3.0);
  // Zwei Drehmelder: Wicklungen fest, Läufer auf der Welle
  const stat = group(body); const RZ = [-1.98, -2.58]; RZ.forEach(z => { ringPart(0.4, 0.76, z - 0.2, z + 0.2, dark, stat); for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * 360; if (a < A0 && a > -1 || a > A1) continue; const c = mesh(new T.TorusGeometry(0.1, 0.045, 8, 16), copper, stat, [Math.cos(a * DEG) * 0.5, Math.sin(a * DEG) * 0.5, z + 0.21]); c.scale.z = 0.6; } const mk = mesh(new T.BoxGeometry(0.3, 0.05, 0.44), mStd('#ffffff', { emissive: lin('#ffffff'), emissiveIntensity: 0.25 }), stat, [-0.6, 0, z]); mk.renderOrder = 1; });

  /* ---------- Fahne mit Welle ---------- */
  const vane = group(G), blade = group(vane), shaft = new T.Group();
  const shaftParts = par => { cyl(0.11, 0.11, -3.08, 0.06, steel, par); RZ.forEach(z => { cyl(0.32, 0.32, z - 0.19, z + 0.19, copper, par); mesh(new T.BoxGeometry(0.3, 0.05, 0.4), mStd('#ffd43b', { emissive: lin('#ffd43b'), emissiveIntensity: 0.4 }), par, [-0.18, 0, z + 0.01]); cyl(0.325, 0.325, z + 0.185, z + 0.2, brass, par); }); };
  shaftParts(vane); cyl(0.34, 0.3, 0.02, 0.16, steel, vane);
  // Gegengewicht (zeigt nach vorn, hält die Fahne im Gleichgewicht) und Dämpferscheibe im Öl
  { const s = new T.Shape(); s.absarc(0, 0, 0.62, -62 * DEG, 62 * DEG, false); s.lineTo(0, 0.1); s.lineTo(0, -0.1); mesh(new T.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 24 }), brass, vane, [0, 0, -0.86]); }
  cyl(0.5, 0.5, -1.34, -1.3, steel, vane); ringPart(0.56, 0.78, -1.52, -1.12, dark, body); const oil = mesh(new T.CylinderGeometry(0.55, 0.55, 0.34, 40, 1, false, 195 * DEG, 230 * DEG), new T.MeshPhysicalMaterial({ color: lin('#e0a12a'), transparent: true, opacity: 0.42, roughness: 0.1, depthWrite: false, side: T.DoubleSide }), body, [0, 0, -1.32], [Math.PI / 2, 0, 0]); oil.renderOrder = 3;
  const bladeM = new T.MeshPhysicalMaterial({ color: lin('#d3dae2'), metalness: 0.65, roughness: 0.28, side: T.DoubleSide, transparent: true, opacity: 0.8 }); mesh(bladeGeo(1.62), bladeM, blade, [0, 0, 0.14]).renderOrder = 4;
  const heatM = new T.MeshStandardMaterial({ color: lin('#ff8a3d'), emissive: lin('#ff5a1f'), emissiveIntensity: 1, roughness: 0.5 }); { const P = []; for (let i = 0; i <= 5; i++) { const z = 0.3 + i * 0.25, u = (z - 0.14) / 1.49, x0 = lerp(0.02, -1.12, u), x1 = lerp(-0.85, -1.5, u); P.push(i % 2 ? V(x1, 0, z) : V(x0, 0, z), i % 2 ? V(x0, 0, z) : V(x1, 0, z)); } mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P, false, 'catmullrom', 0.15), 140, 0.03, 8), heatM, blade); }
  const stub = mesh(new T.BoxGeometry(0.34, 0.05, 0.1), mStd('#b9c2cf', { metalness: 0.6 }), vane, [-0.12, 0, 0.2], [0, 0.25, 0]); stub.visible = false;
  // Eis aussen an der Fahne, Wasser und Eis innen am Lager
  function lump(r, sd, n) { const g = new T.IcosahedronGeometry(r, n || 4), p = g.attributes.position, v = V(0, 0, 0); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const u = v.clone().normalize(), k = 1 + 0.17 * Math.sin(u.x * 5 + sd) * Math.cos(u.y * 6 + sd * 2) + 0.12 * Math.sin(u.z * 9 + u.x * 4 + sd) + 0.05 * Math.sin(u.y * 17 + sd); p.setXYZ(i, v.x * k, v.y * k, v.z * k); } g.computeVertexNormals(); return g; }
  const iceM = new T.MeshPhysicalMaterial({ color: lin('#eaf6ff'), roughness: 0.16, transparent: true, opacity: 0.84, clearcoat: 0.6, emissive: lin('#5b86a8'), emissiveIntensity: 0.18 });
  const iceO = group(blade); [[0.05, 0.35, 0.3], [-0.25, 0.7, 0.27], [-0.55, 1.05, 0.25], [-0.85, 1.4, 0.22], [0.1, 0.12, 0.34]].forEach((q, i) => { const m = mesh(lump(q[2], i + 1), iceM, iceO, [q[0], 0, q[1]]); m.scale.set(1, 0.75, 1); m.userData.b = 1; });
  const wet = group(body), watM = new T.MeshPhysicalMaterial({ color: lin('#3d9be0'), transparent: true, opacity: 0.6, roughness: 0.05 }), iceI = group(body); { for (let i = 0; i < 7; i++) { const a = (110 + i * 36) * DEG; mesh(lump(0.17, i + 7, 3), i % 7 === 9 ? watM : iceM, iceI, [Math.cos(a) * 0.32, Math.sin(a) * 0.32, -0.5 + (i % 2) * 0.1]); } mesh(new T.TorusGeometry(0.3, 0.1, 12, 40), watM, wet, [0, 0, -0.5]); }

  /* ---------- Kegel mit zwei Schlitzen: dreht, bis beide Drücke gleich sind ---------- */
  const cone = group(G), pUp = new T.MeshStandardMaterial({ color: lin('#ff5a3c'), roughness: 0.5, emissiveIntensity: 0.5 }), pDn = pUp.clone();
  shaftParts(cone); cyl(0.4, 0.22, 0.02, 1.7, mStd('#d3dae2', { metalness: 0.65, roughness: 0.28 }), cone); mesh(new T.SphereGeometry(0.22, 28, 16), mStd('#d3dae2', { metalness: 0.65, roughness: 0.28 }), cone, [0, 0, 1.7]);
  [[1, pUp], [-1, pDn]].forEach(([s, m]) => { const a = 42 * DEG * s, o = group(cone); o.rotation.z = a; for (let i = 0; i < 2; i++) { const z0 = 0.32 + i * 0.68, z = z0 + 0.28, r = lerp(0.4, 0.22, (z - 0.02) / 1.68); const b = mesh(new T.BoxGeometry(0.03, 0.09, 0.56), m, o, [r, 0, z]); b.rotation.y = -0.107; } });
  // Kammer mit Paddel innen: zwei Hälften, Druck als Farbe
  const half = (s, m) => { const q = new T.Shape(); q.absarc(0, 0, 0.66, s > 0 ? 2 * DEG : 182 * DEG, s > 0 ? 178 * DEG : 358 * DEG, false); const o = mesh(new T.ExtrudeGeometry(q, { depth: 0.5, bevelEnabled: false, curveSegments: 32 }), m, cone, [0, 0, -1.4]); return o; }; const hU = pUp.clone(), hD = pUp.clone(); half(1, hU); half(-1, hD); mesh(new T.BoxGeometry(1.36, 0.05, 0.6), steel, cone, [0, 0, -1.15]);

  /* ---------- Fester Mehrlochfühler: dreht nicht, vergleicht Drücke ---------- */
  const mfp = group(G), ms = mStd('#d3dae2', { metalness: 0.65, roughness: 0.28 }); { const s = new T.Shape(); s.moveTo(0.55, 0); s.lineTo(-0.75, 0); s.lineTo(-0.35, 1.25); s.lineTo(0.35, 1.25); const g = new T.ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 }); mesh(g, ms, mfp, [0, 0.09, 0.05], [Math.PI / 2, 0, 0]); }
  mesh(new T.CylinderGeometry(0.2, 0.2, 1.9, 36), ms, mfp, [0.35, 0, 1.38], [0, 0, Math.PI / 2]); mesh(new T.ConeGeometry(0.2, 0.42, 36), ms, mfp, [1.51, 0, 1.38], [0, 0, -Math.PI / 2]); mesh(new T.ConeGeometry(0.2, 0.7, 36), ms, mfp, [-0.95, 0, 1.38], [0, 0, Math.PI / 2]);
  const pF = pUp.clone(), port = (m, x, y, r) => mesh(new T.SphereGeometry(r, 20, 14), m, mfp, [x, y, 1.38]); port(pF, 1.7, 0, 0.075); const mU = pUp.clone(), mD = pUp.clone(); port(mU, 1.42, 0.13, 0.085); port(mD, 1.42, -0.13, 0.085);
  const pipe = (P, m, r) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p => V(...p)), false, 'catmullrom', 0.1), 80, r || 0.045, 8), m, mfp); [[mU, 0.3, 0], [mD, -0.3, 1], [pF, 0, 2]].forEach(([m, y, i]) => { pipe([[0.05, y * 0.3, 0.1], [0.05, y * 0.6, -0.4], [0.05, y, -0.9], [0.05, y, -1.25]], m); mesh(new T.CylinderGeometry(0.14, 0.14, 0.34, 24), m, mfp, [0.05, y, -1.4], [Math.PI / 2, 0, 0]); });
  mesh(new T.BoxGeometry(0.06, 1.05, 1.2), mStd('#1c6b46', { roughness: 0.6 }), mfp, [0.05, 0, -2.3]); for (let i = 0; i < 6; i++) mesh(new T.BoxGeometry(0.08, 0.2, 0.26), dark, mfp, [0.11, i % 2 ? 0.25 : -0.22, -1.95 - Math.floor(i / 2) * 0.36]);

  /* ---------- Luftfäden ---------- */
  const AIRG = group(G, [0, 0, 0]), NA = 110, pt = []; let sd = 11; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647; for (let i = 0; i < NA; i++) pt.push({ x: lerp(-4, 4, R()), y: lerp(-1.75, 1.75, R()), z: lerp(0.3, 2.1, R()), l: lerp(0.45, 1.05, R()) });
  const rod = new T.CylinderGeometry(0.5, 0.12, 1, 8); rod.rotateZ(Math.PI / 2); const airM = new T.MeshBasicMaterial({ color: '#2b7cf0', transparent: true, opacity: 0.62, depthWrite: false, toneMapped: false }), airL = new T.InstancedMesh(rod, airM, NA), am4 = new T.Matrix4(), aq = new T.Quaternion(), av = V(0, 0, 0), as_ = V(1, 1, 1); airL.frustumCulled = false; AIRG.add(airL); themeHooks.push(d => airM.color.set(d ? '#8fc4ff' : '#1f6fe0'));
  // Pfeil der wahren Strömung und Winkelscheibe auf der Haut
  const flowA = arrow('#17a34a', 0.045); AIRG.add(flowA); flowA.set(V(3.0, 0, 0.55), V(-1, 0, 0), 1.35);
  const dial = tubes(2.6), dialM = tubes(3); body.add(dial, dialM); { const L = []; for (let a = -10; a <= 40; a += 5) { const c = Math.cos(a * DEG), s = Math.sin(a * DEG), r0 = 2.35, r1 = r0 + (a % 10 ? 0.12 : 0.24); L.push({ p: [V(-c * r0, s * r0, 0.03), V(-c * r1, s * r1, 0.03)], c: '#51627a' }); } L.push({ p: [...Array(31)].map((_, i) => { const a = (-10 + i * 50 / 30) * DEG; return V(-Math.cos(a) * 2.35, Math.sin(a) * 2.35, 0.03); }), c: '#51627a' }); tubeGeo(L, dial.geometry); }

  /* ---------- Anzeige: dreht sich immer zur Kamera ---------- */
  const K = canvasTex(720, 260), SCR = group(G), scr = mesh(new T.PlaneGeometry(3.1, 1.12), new T.MeshBasicMaterial({ map: K.t, toneMapped: false, transparent: true }), SCR); K.t.encoding = T.sRGBEncoding; scr.renderOrder = 30; scr.material.depthTest = false; let sk = '';
  function screen(a, b, bad, unit) { const k = [a, b, bad].join(); if (k === sk) return; sk = k; const g = K.g; g.clearRect(0, 0, 720, 260); g.fillStyle = '#0a0f18'; g.beginPath(); g.moveTo(26, 0); g.arcTo(720, 0, 720, 260, 26); g.arcTo(720, 260, 0, 260, 26); g.arcTo(0, 260, 0, 0, 26); g.arcTo(0, 0, 720, 0, 26); g.fill(); g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = '700 38px ' + FONT; g.fillStyle = '#b9c7da'; g.fillText('Real flow', 180, 58); g.fillText('Sensor says', 540, 58); g.font = '800 92px ' + FONT; g.fillStyle = '#42e283'; g.fillText(a, 180, 160); g.fillStyle = bad ? '#ff6b6b' : '#ffffff'; g.fillText(b, 540, 160, 330); g.fillStyle = '#26303f'; g.fillRect(358, 34, 4, 192); K.t.needsUpdate = true; }

  /* ---------- Flügelprofil mit Streifen oder Rohrzunge: Potentialströmung um ein Joukowski-Profil ---------- */
  const WG = group(G), JO = { mx: -0.09, my: 0.075 }; JO.r = Math.hypot(1 - JO.mx, JO.my); JO.b = Math.asin(JO.my / JO.r); const WS = 1.95, cx = (a, b) => ({ x: a, y: b });
  const jmap = z => { const d = z.x * z.x + z.y * z.y; return cx(z.x + z.x / d, z.y - z.y / d); }, wpos = (z, zz) => { const p = jmap(z); return V(-p.x * WS, p.y * WS, zz || 0); };      // Nase nach +x
  const circ = th => cx(JO.mx + JO.r * Math.cos(th), JO.my + JO.r * Math.sin(th)), stagTh = a => Math.PI + 2 * a * DEG + JO.b;
  // Geschwindigkeit in der Kreisebene (Anströmung 1 unter dem Winkel a, Kutta-Bedingung an der Hinterkante)
  function velZ(z, a) { const X = z.x - JO.mx, Y = z.y - JO.my, r2 = X * X + Y * Y, R2 = JO.r * JO.r, c = Math.cos(a), s = Math.sin(a), Gm = 2 * JO.r * Math.sin(a + JO.b); const u1 = c, v1 = s; const wx = (X * X - Y * Y) / (r2 * r2), wy = 2 * X * Y / (r2 * r2); const u2 = -R2 * (c * wx + s * wy), v2 = -R2 * (c * wy - s * wx); return cx(u1 + u2 + Gm * Y / r2, v1 + v2 - Gm * X / r2); }
  const jac = z => { const d = z.x * z.x + z.y * z.y, x2 = (z.x * z.x - z.y * z.y) / (d * d), y2 = -2 * z.x * z.y / (d * d); return Math.hypot(1 - x2, -y2); };
  const cpAt = (th, a) => { const z = circ(th), v = velZ(z, a * DEG), q = Math.hypot(v.x, v.y) / Math.max(0.05, jac(z)); return 1 - q * q; };
  { const s = new T.Shape(); for (let i = 0; i <= 120; i++) { const p = jmap(circ(i / 120 * TAU)); i ? s.lineTo(-p.x * WS, p.y * WS) : s.moveTo(-p.x * WS, p.y * WS); } const g = new T.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: false }); mesh(g, [mStd('#c4604a', { roughness: 0.75 }), mStd('#e9edf2', { roughness: 0.35, metalness: 0.25 })], WG, [0, 0, -1.5]); }
  const AW = 10, tabTh = stagTh(AW), reedTh = stagTh(2.5), tabP = wpos(circ(tabTh), 0.02), rP = wpos(circ(reedTh), 0.02), tabG = group(WG, [tabP.x, tabP.y, -0.5]);
  mesh(new T.BoxGeometry(0.5, 0.045, 0.42), mStd('#ffb020', { emissive: lin('#ffb020'), emissiveIntensity: 0.25 }), tabG, [0.25, 0, 0]); const wl = tubes(1.6), wf = flowTubes(3.2, 0.8); WG.add(wl, wf);
  const stagM = mesh(new T.SphereGeometry(0.085, 20, 14), new T.MeshBasicMaterial({ color: '#e0364b', depthTest: false }), WG); stagM.renderOrder = 12; const reedG = group(WG);
  { const m = mStd('#1b2433'), n = V(-1, 0.35, 0).normalize(), a = rP.clone(), b = a.clone().addScaledVector(n, 1.4); mesh(new T.TubeGeometry(new T.LineCurve3(a, b), 2, 0.075, 14), new T.MeshBasicMaterial({ color: '#0d1420' }), reedG); mesh(new T.ConeGeometry(0.24, 0.5, 28, 1, true), mStd('#e2b13c', { metalness: 0.7, roughness: 0.3, side: T.DoubleSide }), reedG, [b.x - 0.18, b.y + 0.06, 0.05], [0, 0, -Math.PI / 2 - 0.34]); mesh(new T.TorusGeometry(0.1, 0.03, 10, 24), m, reedG, [a.x, a.y, 0.03]); }
  const waves = [...Array(4)].map(() => mesh(new T.RingGeometry(0.94, 1, 48), new T.MeshBasicMaterial({ color: '#ffb020', transparent: true, depthTest: false, side: T.DoubleSide }), WG)); let wkey = -99;
  // Stromlinien: Start weit vorn in gleichen Abständen, in der Kreisebene verfolgt
  function wingFlow(a) {
    if (Math.abs(a - wkey) < 0.12) return; wkey = a; const L = [], ar = a * DEG;
    for (let k = 0; k < 19; k++) { const h = (k - 9) * 0.17 - Math.sin(ar) * 2.6 + 0.0; let z = cx(-3.6, h); const P = []; for (let i = 0; i < 420; i++) { const p = jmap(z); if (p.x > 2.9) break; if (p.x > -2.9 && i % 2 === 0) P.push(V(-p.x * WS, p.y * WS, 0.03)); const v = velZ(z, ar), q = Math.hypot(v.x, v.y) + 1e-4, dt = 0.03 / Math.max(q, 0.12), m = cx(z.x + v.x * dt / 2, z.y + v.y * dt / 2), w = velZ(m, ar); z = cx(z.x + w.x * dt, z.y + w.y * dt); const X = z.x - JO.mx, Y = z.y - JO.my, r = Math.hypot(X, Y); if (r < JO.r * 1.002) z = cx(JO.mx + X / r * JO.r * 1.002, JO.my + Y / r * JO.r * 1.002); } if (P.length > 3) L.push({ p: P, c: '#2b7cf0', a: 0.9 }); }
    tubeGeo(L, wf.geometry); const al = wf.geometry.attributes.aL; let at = 0; L.forEach(l => { let d = 0; l.p.forEach((p, j) => { if (j) d += p.distanceTo(l.p[j - 1]); for (let s = 0; s < SIDES; s++) al.array[at++] = d / 0.8; }); }); al.needsUpdate = true; stagM.position.copy(wpos(circ(stagTh(a)), 0.05));
  }
  let tabA = 0; const LO = lin('#2f7de1'), HI = lin('#ff4a2c'), press = (m, u) => { m.color.copy(LO).lerp(HI, clamp(u, 0, 1)); m.emissive.copy(m.color); };
  const o = { G, body, tip: {}, face() { SCR.quaternion.copy(camera.quaternion); }, warn: false, cp: 0,
    // Ein Bild: Strömung f, Dynamik des Fühlers, Farben
    draw(now, dt) {
      const wing = BE.type === 'tab' || BE.type === 'reed', f = BE.a + (BE.sway && !calm.matches ? 4 * Math.sin(now / 900) + 1.8 * Math.sin(now / 370) : 0); BE.f = f; floor.visible = true;
      body.visible = vane.visible = cone.visible = mfp.visible = AIRG.visible = SCR.visible = false; WG.visible = wing;
      if (wing) {
        const a = clamp(f, -4, 16); wingFlow(a); wf.material.uniforms.uT.value = now / 1000; const reed = BE.type === 'reed'; tabG.visible = !reed; reedG.visible = reed; o.cp = cpAt(reedTh, a); o.warn = reed ? o.cp < -1.3 : a > AW;
        const tg = a > AW ? 1 : 0; tabA += (tg - tabA) * (1 - Math.exp(-dt / 0.09)); tabG.rotation.z = lerp(-Math.PI + 0.42, -0.35, tabA); waves.forEach((w, i) => { w.visible = o.warn; if (!o.warn) return; const u = (now / 900 + i / 4) % 1; w.position.copy(reed ? V(rP.x - 1.75, rP.y + 0.6, 0.12) : V(tabP.x - 1.6, tabP.y - 0.1, 0.12)); w.scale.setScalar(0.25 + u * 1.1); w.material.opacity = (1 - u) * 0.9; });
        o.tip = { stag: V(stagM.position.x + 0.75, stagM.position.y + 0.25, 0.1), tab: V(tabP.x - 0.1, tabP.y - 0.12, 0.1), reed: V(rP.x + 0.15, rP.y, 0.1), horn: V(rP.x - 1.7, rP.y + 1.0, 0.1) }; return;
      }
      body.visible = AIRG.visible = SCR.visible = true; stat.rotation.z = BE.type === 'vane' && BE.fault === 'cal' ? CAL * DEG : 0; const F = BE.type === 'vane' ? BE.fault : 'ok', cold = !BE.heat; let read;
      BE.ice = clamp(BE.ice + (cold ? dt / 5 : -dt / 2.2), 0, 1); const frozen = F === 'stuck' || BE.type === 'vane' && BE.ice > 0.85;
      if (BE.type === 'vane') {
        const tgt = F === 'snap' ? SNAP : F === 'bent' ? f + BENT : f; if (!frozen) { const n = 4; for (let i = 0; i < n; i++) { const h = dt / n; BE.dw += ((F === 'snap' ? 30 : 90) * (tgt - BE.w) - (F === 'snap' ? 5 : 13) * BE.dw) * h; BE.w += BE.dw * h; } } else BE.dw = 0;
        vane.visible = true; vane.rotation.z = -BE.w * DEG; blade.visible = F !== 'snap'; stub.visible = F === 'snap'; blade.rotation.z = F === 'bent' ? BENT * DEG : 0; iceO.visible = BE.ice > 0.05 && blade.visible; iceO.children.forEach((m, i) => { const k = clamp(BE.ice * 1.5 - i * 0.1, 0.01, 1); m.scale.set(k, k * 0.75, k); }); iceI.visible = F === 'stuck'; wet.visible = false; read = BE.w + (F === 'cal' ? CAL : 0);
      } else if (BE.type === 'cone') { iceI.visible = wet.visible = false; BE.w += (f - BE.w) * (1 - Math.exp(-dt / 0.55)); cone.visible = true; cone.rotation.z = -BE.w * DEG; const e = clamp((f - BE.w) / 12, -1, 1); press(pUp, 0.55 - e * 0.45); press(pDn, 0.55 + e * 0.45); press(hU, 0.55 - e * 0.45); press(hD, 0.55 + e * 0.45); read = BE.w; o.dp = e; }
      else { iceI.visible = wet.visible = false; mfp.visible = true; BE.w = f; const e = clamp(f / 34, -1, 1); press(pF, 1); press(mU, 0.5 - e * 0.5); press(mD, 0.5 + e * 0.5); read = f; o.dp = e; }
      heatM.emissiveIntensity = BE.heat ? 0.9 + 0.2 * Math.sin(now / 400) : 0; heatM.color.copy(lin(BE.heat ? '#ff8a3d' : '#59626e')); BE.shown = read; o.frozen = frozen;
      AIRG.rotation.z = -f * DEG; for (let i = 0; i < NA; i++) { const q = pt[i]; q.x -= 5.2 * dt * (S.play ? 1 : 0); if (q.x < -4) q.x += 8; const w = Math.sin((q.x + 4) / 8 * Math.PI), r = 0.034 * w; airL.setMatrixAt(i, am4.compose(av.set(q.x, q.y, q.z), aq, as_.set(q.l * w + 0.01, r, r))); } airL.instanceMatrix.needsUpdate = true;
      const mr = a => [V(-Math.cos(a * DEG) * 2.02, Math.sin(a * DEG) * 2.02, 0.05), V(-Math.cos(a * DEG) * 2.62, Math.sin(a * DEG) * 2.62, 0.05)], bad = Math.abs(read - f) > 2.5 && !(BE.type === 'cone'); tubeGeo([{ p: mr(f), c: '#17a34a' }].concat(BE.type === 'mfp' ? [] : [{ p: mr(clamp(BE.w, -14, 78)), c: bad ? '#e0364b' : '#f0700c' }]), dialM.geometry);
      SCR.position.copy(S.view === 'front' ? V(0, 2.55, 0) : V(-0.2, 2.25, -1.5)); screen(d1(f), d1(read), bad);
      const vp = a => V(-Math.cos(a * DEG) * 1.1, Math.sin(a * DEG) * 1.1, 1.1); o.tip = { blade: vp(BE.w), cw: V(Math.cos(BE.w * DEG) * 0.45, -Math.sin(BE.w * DEG) * 0.45 + 0.1, -0.74), damp: V(0.42, 0.32, -1.32), res: V(0.4, 0.3, -2.2), heat: vp(BE.w + 8), bear: V(0.2, 0.28, -0.32), slot: V(0.5, 0.3, 1.0), pad: V(0.4, 0.5, -1.15), ports: V(1.5, 0.3, 1.4), brd: V(0.1, 0.6, -2.3), ice: V(-0.35, 0.35, -0.4), stub: V(-0.2, 0.15, 0.3), flow: V(2.6, 0.2, 0.5) };
    } };
  return o;
})();
