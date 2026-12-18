// Schönwetter-Cumulus auf 5,500 ft (über der C172) als Volumenwolken (gemeinsam/volumenwolken.js, Raymarching; Dejan: Wolken
// weder aus Kugeln noch aus Bäuschen). Fünf Formen, je als Kasten mit eigenem Dichtefeld; die 30 Wolken sind Kopien davon
// (gleiches Material, eigener Ort). Ohne WebGL2 weiche Bäusche (gemeinsam/puffwolken.js) als Ersatz.
// Die Wolken ziehen mit dem Wind und zeigen so die Luftmasse; ihre Schatten wandern über den Boden.
// Ein Kasten von 70 km um das Flugzeug: wer hinten hinausläuft, kommt vorne wieder herein.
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
  // Volumen: fünf Formen um den Ursprung, jede Wolke nimmt eine davon (Grösse und Form aus der Form, nicht aus c.s)
  const VOLU = { uOp: { value: 0.95 }, uDark: { value: 0 }, uSun: { value: SUN.clone() } };
  const forms = [];
  for (let f = 0; f < 5; f++) {
    const L = clouds[f].puffs.map(b => [b[0], b[1], b[2], b[3] * 1.35, b[3] * 0.95, b[3] * 1.15, b[4], 0]);
    const v = makeVolumenWolke(T, L, { renderer, uniforms: VOLU, steps: matchMedia('(pointer: coarse)').matches ? 48 : 72, res: 48, density: 70 });
    if (!v) break; v.mesh.renderOrder = 1; v.mesh.raycast = () => {}; forms.push(v);
  }
  const VOL = forms.length === 5 ? clouds.map((c, i) => { const m = forms[i % 5].mesh.clone(); m.onBeforeRender = () => {}; m.material.side = T.FrontSide; scene.add(m); c.s = clouds[i % 5].s; return m; }) : null;
  const W = VOL ? null : makePuffWolken(T, { renderOrder: 1 });
  // Diese Bühne gibt linear aus: Farben ohne Umrechnung setzen
  const col = d => {
    VOLU.uDark.value = d ? 1 : 0;
    if (W) { W.uniforms.uTop.value.set(d ? '#7a87a0' : '#ffffff'); W.uniforms.uBot.value.set(d ? '#1c2536' : '#9aa7ba'); W.uniforms.uFog.value.set(TH.fog); W.uniforms.uFogD.value = 1 / 160; }
  };
  themeHooks.push(col); col(false);
  if (W) { W.mesh.raycast = () => {}; scene.add(W.mesh); }
  // Schatten: weiche dunkle Flecken am Boden
  const st = (() => { const K = canvasTex(128, 128), g = K.g, gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); K.t.needsUpdate = true; return K.t; })();
  const sg = new T.PlaneGeometry(1, 1); sg.rotateX(-Math.PI / 2);
  const sh = new T.InstancedMesh(sg, new T.MeshBasicMaterial({ map: st, transparent: true, opacity: 0.2, depthWrite: false, color: '#000000' }), clouds.length);
  sh.frustumCulled = false; sh.renderOrder = 1; scene.add(sh);
  const off = { x: 0, z: 0 }, m4 = new T.Matrix4(), q = new T.Quaternion(), sc = V(1, 1, 1), p = V(0, 0, 0), sunOff = { x: -SUN.x / SUN.y, z: -SUN.z / SUN.y };
  let dirty = true, n = 0;
  function rebuild() { if (!W) { dirty = false; return; } const L = []; for (const c of clouds) for (const b of c.puffs) L.push([c.x + b[0], b[1], c.z + b[2], b[3], b[4]]); W.set(L); dirty = false; }
  function step(dtFly) {
    const on = S.clouds; sh.visible = on; if (W) W.mesh.visible = on; if (VOL) VOL.forEach(m => { m.visible = on; }); if (!on) return;
    const w = windVec(S.wd, S.ws), k = NMK / 3600 * dtFly; off.x += w.x * k; off.z += w.z * k;
    const a = S.ac;
    for (const c of clouds) {
      // Ort in der Welt = c + off; im Kasten um das Flugzeug halten
      const rx = c.x + off.x - a.x, rz = c.z + off.z - a.z;
      const wx = ((rx + BOX / 2) % BOX + BOX) % BOX - BOX / 2, wz = ((rz + BOX / 2) % BOX + BOX) % BOX - BOX / 2;
      if (Math.abs(wx - rx) > 1 || Math.abs(wz - rz) > 1) { c.x += wx - rx; c.z += wz - rz; dirty = true; }
    }
    if (dirty) rebuild();
    if (W) W.mesh.position.set(off.x, 0, off.z);
    if (VOL) clouds.forEach((c, i) => VOL[i].position.set(c.x + off.x, 0, c.z + off.z));
    clouds.forEach((c, i) => { p.set(c.x + off.x + sunOff.x * BASE, 0.02, c.z + off.z + sunOff.z * BASE); sc.set(c.s * 2.6, 1, c.s * 2.2); m4.compose(p, q, sc); sh.setMatrixAt(i, m4); });
    sh.instanceMatrix.needsUpdate = true;
    // von hoch oben (Karte) blasser, damit Strecke und Dreieck sichtbar bleiben
    const op = clamp(1.4 - camera.position.y / 16, 0.35, 1);
    VOLU.uOp.value = op * 0.95; if (W) { W.uniforms.uOp.value = op; if (++n % 8 === 0) W.sort(camera); }
  }
  rebuild();
  return { step };
})();
