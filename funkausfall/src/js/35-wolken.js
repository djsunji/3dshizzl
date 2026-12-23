// Wolken als echte Volumen (gemeinsam/volumenwolken.js; Dejan: Wolken nie aus Kugeln): eine Schicht, in der der Flug steckt (IMC), oder
// wenige kleine Haufenwolken weit unter dem Flug (VMC). In der Ansicht «Behind» steckt die Kamera in der Wolke: grauer Dunst, kaum Sicht.
// Ohne WebGL2 bleiben die Volumen weg.
const WOLK = (() => {
  const R = rng(733), U = { uOp: { value: 0.72 }, uDark: { value: 0 }, uSun: { value: SUN.clone() } }, G = { imc: group(scene), vmc: group(scene) }; let F = null, done = {};
  const form = () => { const L = [], ax = 1.1 + R() * 0.9; for (let k = 0; k < 26; k++) { const a = R() * TAU, u = Math.sqrt(R()), d = 13 * u, r = 3.2 + R() * 3.4 * (1.2 - u), h = (1 - 0.65 * u) * (0.6 + 0.7 * R()); L.push([Math.cos(a) * d * ax, 1.6 + h * 1.9, Math.sin(a) * d, r * 1.35, 1.3 + h * 1.6, r, 0.35 + 0.6 * h, 0]); } return L; };
  const inv = new T.Matrix4(), cp = V(0, 0, 0), innen = m => { m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().expandByScalar(0.05); return (r, s, cam) => { inv.copy(m.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv); m.material.side = bb.containsPoint(cp) ? T.BackSide : T.FrontSide; }; };
  // [x, z, Untergrenze in ft, Grösse, Höhe]
  const LAGE = {
    imc: [[-28, 166, 7000, 1.5, 0.95], [22, 142, 7500, 1.45, 0.95], [70, 112, 8000, 1.45, 0.95], [104, 66, 9000, 1.4, 0.95], [92, 20, 10500, 1.4, 0.8], [104, -30, 9500, 1.4, 0.9], [78, -74, 7000, 1.4, 0.9], [44, -104, 5000, 1.2, 0.7], [66, 158, 7000, 1.2, 0.9], [58, 66, 8000, 1.15, 0.9]],
    vmc: [[-50, 122, 4500, 0.7, 0.4], [34, 172, 4500, 0.7, 0.4], [60, 92, 4500, 0.75, 0.4], [-32, 60, 9000, 0.7, 0.4], [40, 12, 10500, 0.7, 0.4], [-46, -44, 6500, 0.6, 0.35], [34, -66, 6000, 0.6, 0.35]],
  };
  function build(k) { done[k] = true; F = F || [0, 1, 2, 3].map(form).map(L => makeVolumenWolke(T, L, { renderer, uniforms: U, steps: COARSE ? 36 : 56, res: 48, density: 0.9, noise: 0.075 })); if (F.some(f => !f)) return; LAGE[k].forEach(([x, z, h, s, q], i) => { const m = F[i % 4].mesh.clone(); m.onBeforeRender = innen(m); m.renderOrder = 3; m.position.x += x; m.position.z += z; m.position.y += Y(h); m.scale.x *= s; m.scale.z *= s; m.scale.y *= q; G[k].add(m); }); }
  const HZ = new T.Color('#b9c4cf');
  // grau: 0 klar … 1 mitten in der Wolke (nur beim Blick von hinten)
  return { step() {
    const k = S.imc ? 'imc' : 'vmc', a = S.ac, inn = S.imc && S.view === 'chase' && S.sc !== 'vfr' ? sstep(4500, 6500, a.ft) : 0; if (!done[k]) build(k); S.dunst = inn > 0.5; G.imc.visible = S.imc && inn < 0.5; G.vmc.visible = !S.imc; U.uOp.value = S.imc ? 0.62 : 0.92;
    terrU.uSicht.value = inn > 0 ? lerp(190, 9, Math.sqrt(inn)) : 620; terrU.uFog.value.set(TH.fog).lerp(HZ, inn); BODEN.material.color.copy(terrU.uFog.value); skyU.uHor.value.copy(terrU.uFog.value); skyU.uBot.value.copy(terrU.uFog.value); skyU.uTop.value.set(TH.top).lerp(HZ, inn * 0.95); skyU.uHazeC.value.copy(HZ); skyU.uHaze.value = inn;
  } };
})();
