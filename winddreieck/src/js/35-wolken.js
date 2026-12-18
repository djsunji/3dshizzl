// Schönwetter-Cumulus auf 5,500 ft (über der C172) aus weichen Bäuschen (gemeinsam/puffwolken.js; Dejan 16.12.2026: nie mehr
// Wolken aus Kugeln). Die Wolken ziehen mit dem Wind und zeigen so die Luftmasse; ihre Schatten wandern über den Boden.
// Ein Kasten von 70 km um das Flugzeug: wer hinten hinausläuft, kommt vorne wieder herein (dann wird das Netz neu gelegt).
const CU = (() => {
  const BOX = 70, BASE = 5500 * FTK, R = rnd(77), clouds = [];
  for (let i = 0; i < 30; i++) {
    const s = 0.55 + R() * 0.9, puffs = [], n = Math.round(7 + s * 9);
    for (let k = 0; k < n; k++) {
      const u = k / (n - 1), a = R() * TAU, d = s * (1 - 0.6 * u) * Math.sqrt(R()) * 0.9;
      const r = s * (0.42 - 0.18 * u) * (0.8 + 0.4 * R());
      const li = clamp(0.15 + 0.8 * Math.pow(u, 0.7) - 0.15 * d / s + 0.15 * (R() - 0.5), 0.05, 1);
      puffs.push([Math.cos(a) * d * 1.3, BASE + r * 0.35 + s * 0.75 * u * (0.8 + 0.4 * R()), Math.sin(a) * d, r, li]);
    }
    clouds.push({ x: (R() - 0.5) * BOX, z: (R() - 0.5) * BOX, s, puffs });
  }
  const W = makePuffWolken(T, { renderOrder: 1 });
  // Diese Bühne gibt linear aus: Farben ohne Umrechnung setzen
  const col = d => { W.uniforms.uTop.value.set(d ? '#7a87a0' : '#ffffff'); W.uniforms.uBot.value.set(d ? '#1c2536' : '#9aa7ba'); W.uniforms.uFog.value.set(TH.fog); W.uniforms.uFogD.value = 1 / 160; };
  themeHooks.push(col); col(false);
  W.mesh.raycast = () => {}; scene.add(W.mesh);
  // Schatten: weiche dunkle Flecken am Boden
  const st = (() => { const K = canvasTex(128, 128), g = K.g, gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); K.t.needsUpdate = true; return K.t; })();
  const sg = new T.PlaneGeometry(1, 1); sg.rotateX(-Math.PI / 2);
  const sh = new T.InstancedMesh(sg, new T.MeshBasicMaterial({ map: st, transparent: true, opacity: 0.2, depthWrite: false, color: '#000000' }), clouds.length);
  sh.frustumCulled = false; sh.renderOrder = 1; scene.add(sh);
  const off = { x: 0, z: 0 }, m4 = new T.Matrix4(), q = new T.Quaternion(), sc = V(1, 1, 1), p = V(0, 0, 0), sunOff = { x: -SUN.x / SUN.y, z: -SUN.z / SUN.y };
  let dirty = true, n = 0;
  function rebuild() { const L = []; for (const c of clouds) for (const b of c.puffs) L.push([c.x + b[0], b[1], c.z + b[2], b[3], b[4]]); W.set(L); dirty = false; }
  function step(dtFly) {
    const on = S.clouds; W.mesh.visible = sh.visible = on; if (!on) return;
    const w = windVec(S.wd, S.ws), k = NMK / 3600 * dtFly; off.x += w.x * k; off.z += w.z * k;
    const a = S.ac;
    for (const c of clouds) {
      // Ort in der Welt = c + off; im Kasten um das Flugzeug halten
      const rx = c.x + off.x - a.x, rz = c.z + off.z - a.z;
      const wx = ((rx + BOX / 2) % BOX + BOX) % BOX - BOX / 2, wz = ((rz + BOX / 2) % BOX + BOX) % BOX - BOX / 2;
      if (Math.abs(wx - rx) > 1 || Math.abs(wz - rz) > 1) { c.x += wx - rx; c.z += wz - rz; dirty = true; }
    }
    if (dirty) rebuild();
    W.mesh.position.set(off.x, 0, off.z);
    clouds.forEach((c, i) => { p.set(c.x + off.x + sunOff.x * BASE, 0.02, c.z + off.z + sunOff.z * BASE); sc.set(c.s * 2.6, 1, c.s * 2.2); m4.compose(p, q, sc); sh.setMatrixAt(i, m4); });
    sh.instanceMatrix.needsUpdate = true;
    // von hoch oben (Karte) blasser, damit Strecke und Dreieck sichtbar bleiben
    W.uniforms.uOp.value = clamp(1.25 - camera.position.y / 14, 0.3, 1);
    if (++n % 8 === 0) W.sort(camera);
  }
  rebuild();
  return { step };
})();
