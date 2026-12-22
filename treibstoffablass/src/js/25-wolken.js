// Schönwetterwolken als Volumenwolken (gemeinsam/volumenwolken.js, Raymarching; Dejan: nie aus Kugeln). Fünf Formen, die Wolken sind
// Kopien davon. Sie stehen abseits von Flugweg, Warterunde und Verdunstungs-Szene, damit nichts durch sie hindurch fliegt.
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
  const way = ['jett', 'now'].flatMap(plan => JM.flight({ tow: 345, plan }).tr.filter((o, i) => i % 40 === 0 && o.h > 300)), free = (x, z, r) => way.every(o => Math.hypot(o.x - x, o.z - z) > r) && !(z < 1500 && z > -22000 && (Math.abs(x - 19000) < 7500 || Math.abs(x + 6900) < 7500)) && Math.hypot(x - 3500, z) > 6000;
  const put = (f, x, y, z, q) => { const m = forms[f].mesh.clone(); m.onBeforeRender = forms[f].mesh.onBeforeRender; m.scale.multiplyScalar(q); m.position.set(x, y, z); scene.add(m); list.push(m); };
  for (let i = 0, n = 0; i < 300 && n < 20; i++) { const x = -45000 + R() * 95000, z = -30000 + R() * 58000; if (free(x, z, 3600) && list.every(m => Math.hypot(m.position.x - x, m.position.z - z) > 5200)) { put(n % 5, x, 1150 + R() * 200, z, 0.8 + R() * 0.5); n++; } }
  for (let i = 0; i < 14; i++) put((i * 2) % 5, -60000 + 118000 * (i + R() * 0.8) / 14, 1500 + R() * 300, (i % 2 ? 1 : -1) * (34000 + R() * 18000), 1.6 + R() * 1.2);
  return list;
})();
themeHooks.push(d => { VOLU.uTint.value.set(d ? '#a7afc0' : '#ffffff').multiplyScalar(d ? 1 : 1.06); });
