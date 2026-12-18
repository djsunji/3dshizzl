// Quellwolken über den Gipfeln als Volumenwolken (gemeinsam/volumenwolken.js, Raymarching; Dejan: Wolken nie aus Kugeln).
// Basis um 10,500 ft, also über allen Höhen der Verfahren; sie stehen über den Graten, nicht über den Bahnen.
// Fünf Formen, je als Kasten mit eigenem Dichtefeld; die Wolken sind Kopien davon. Ohne WebGL2 weiche Bäusche als Ersatz.
const CU = (() => {
  const R = rnd(91), BASE = 3.2;
  const spots = [[-9, -12, 1.5], [8.5, -15, 1.3], [7, 7.5, 1.6], [-15, -3, 1.4], [15, 5, 1.2], [26, -22, 1.5], [-7, 16, 1.3], [30, 1, 1.4], [-20, -18, 1.6], [3, -24, 1.2], [-16, 10, 1.1], [20, -27, 1.3]];
  const forms = [];
  for (let f = 0; f < 5; f++) {
    const s = 1.1 + R() * 0.7, n = 14, L = [];
    for (let k = 0; k < n; k++) {
      const u = k / (n - 1), a = R() * TAU, d = s * (1 - 0.55 * u) * Math.sqrt(R()) * 0.9, r = s * (0.42 - 0.17 * u) * (0.8 + 0.4 * R());
      const li = clamp(0.15 + 0.8 * Math.pow(u, 0.7) - 0.15 * d / s + 0.15 * (R() - 0.5), 0.05, 1);
      L.push([Math.cos(a) * d * 1.3, BASE + r * 0.35 + s * 0.8 * u * (0.8 + 0.4 * R()), Math.sin(a) * d, r * 1.35, r * 0.95, r * 1.15, li, 0]);
    }
    forms.push(L);
  }
  const VOLU = { uOp: { value: 0.95 }, uDark: { value: 0 }, uSun: { value: SUN.clone() } };
  const vf = [];
  for (const L of forms) { const v = makeVolumenWolke(T, L, { renderer, uniforms: VOLU, steps: matchMedia('(pointer: coarse)').matches ? 48 : 72, res: 48, density: 60 }); if (!v) break; v.mesh.renderOrder = 1; v.mesh.raycast = () => {}; vf.push(v); }
  const VOL = vf.length === 5 ? spots.map((sp, i) => { const m = vf[i % 5].mesh.clone(); m.onBeforeRender = () => {}; m.material.side = T.FrontSide; m.position.set(sp[0], 0, sp[1]); m.scale.set(sp[2] * 0.8, 1, sp[2] * 0.8); scene.add(m); return m; }) : null;
  let W = null;
  if (!VOL) {
    W = makePuffWolken(T, { renderOrder: 1 }); const P = [];
    spots.forEach((sp, i) => forms[i % 5].forEach(b => P.push([sp[0] + b[0] * sp[2] * 0.8, b[1], sp[1] + b[2] * sp[2] * 0.8, b[3] * 0.9, b[6]])));
    W.set(P); W.mesh.raycast = () => {}; scene.add(W.mesh);
  }
  const col = d => { VOLU.uDark.value = d ? 1 : 0; if (W) { W.uniforms.uTop.value.set(d ? '#7a87a0' : '#ffffff'); W.uniforms.uBot.value.set(d ? '#1c2536' : '#9aa7ba'); W.uniforms.uFog.value.set(TH.fog); W.uniforms.uFogD.value = 1 / 160; } };
  themeHooks.push(col); col(false);
  // Schatten am Boden
  const st = (() => { const K = canvasTex(128, 128), g = K.g, gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); K.t.needsUpdate = true; return K.t; })();
  const SH = group(scene), sunOff = { x: -SUN.x / SUN.y, z: -SUN.z / SUN.y };
  for (const sp of spots) {
    const x = sp[0] + sunOff.x * BASE, z = sp[1] + sunOff.z * BASE, n = 12, g = new T.PlaneGeometry(1, 1, n, n); g.rotateX(-Math.PI / 2);
    const s = sp[2] * 2.4, P = g.attributes.position; for (let i = 0; i < P.count; i++) { const px = x + P.getX(i) * s, pz = z + P.getZ(i) * s; P.setY(i, hAt(px, pz) + 0.03); P.setX(i, px); P.setZ(i, pz); }
    const m = mesh(g, new T.MeshBasicMaterial({ map: st, transparent: true, opacity: 0.22, depthWrite: false, color: '#000000' }), SH); m.renderOrder = 1;
  }
  let n = 0;
  function step() {
    const on = S.clouds; SH.visible = on; if (W) W.mesh.visible = on; if (VOL) VOL.forEach(m => { m.visible = on; }); if (!on) return;
    const op = clamp(1.5 - camera.position.y / 30, 0.45, 1);
    VOLU.uOp.value = op * 0.95; if (W) { W.uniforms.uOp.value = op; if (++n % 8 === 0) W.sort(camera); }
  }
  return { step };
})();
