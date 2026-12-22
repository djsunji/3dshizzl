// Schönwetterwolken als Volumenwolken (gemeinsam/volumenwolken.js, Raymarching; Dejan: nie aus Kugeln). Fünf Formen, die Wolken
// sind Kopien davon. Sie stehen links des Flugwegs, damit sie die Sicht auf Weg und Vögel nicht verdecken (aus laerm/src/js/25-wolken.js).
const VOLU = { uOp: { value: 0.95 }, uDark: U.uDark, uSun: { value: SUN.clone() }, uTint: { value: new T.Color('#ffffff') } };
const CLOUDS = (() => {
  let s = 4711; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, forms = [], list = [];
  for (let f = 0; f < 5; f++) {
    const L = [], sz = 620 + f * 90, n = 20 + 2 * f;
    for (let k = 0; k < n; k++) {
      const u = k / (n - 1), a = R() * TAU, d = sz * (1 - 0.62 * u) * Math.sqrt(R()), r = sz * (0.46 - 0.2 * u) * (0.8 + 0.4 * R());
      L.push([Math.cos(a) * d * 1.7, r * 0.5 + sz * 0.55 * u * (0.6 + 0.6 * R()), Math.sin(a) * d, r * 1.35, r * 0.9, r * 1.15, clamp(0.5 + 0.55 * Math.pow(u, 0.7) + 0.15 * (R() - 0.5), 0.05, 1), 0]);
    }
    let v = null; try { v = makeVolumenWolke(T, L, { renderer, uniforms: VOLU, steps: matchMedia('(pointer: coarse)').matches ? 48 : 72, res: 56, density: 4.2 / (sz * 0.38), noise: 0.42 / (sz * 0.38) }); } catch (e) { console.warn(e); }
    if (!v) return list; v.mesh.raycast = () => {}; v.mesh.renderOrder = 2; forms.push(v);
  }
  for (let i = 0; i < 16; i++) {
    const m = forms[i % 5].mesh.clone(); m.onBeforeRender = forms[i % 5].mesh.onBeforeRender;
    m.position.set(-50000 + 82000 * (i + R() * 0.9) / 16, 1750 + R() * 250, -4200 - R() * 9000); m.rotation.y = 0; scene.add(m); list.push(m);
  }
  // hinten grössere Wolkentürme bis zum Horizont
  for (let i = 0; i < 16; i++) {
    const m = forms[(i * 2) % 5].mesh.clone(); m.onBeforeRender = forms[(i * 2) % 5].mesh.onBeforeRender; const q = 1.7 + R() * 1.5;
    m.scale.multiplyScalar(q); m.position.set(-62000 + 118000 * (i + R() * 0.8) / 16, 2100 + R() * 300, -19000 - R() * 26000); scene.add(m); list.push(m);
  }
  return list;
})();
themeHooks.push(d => { VOLU.uTint.value.set(d ? (TH === THEME.dusk ? '#ffc7a6' : '#a7afc0') : '#ffffff').multiplyScalar(d ? 1 : 1.06); });
