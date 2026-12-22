// Schnitt durch die Gewitterwolke: Höhe, Temperatur, Ladungen, Häufigkeit der Treffer. 4 Einheiten = 1000 ft, Flugzeug stark vergrössert.
const CBG = group(scene), HK = 4, CBU = { uOp: { value: 0.97 }, uDark: { value: 0 }, uFlash: { value: 0 }, uTint: { value: new T.Color(1, 1, 1) }, uSun: { value: V(0.5, 0.6, 0.62).normalize() } };
themeHooks.push(d => { CBU.uDark.value = d ? 0.8 : 0; });
{
  const r = rng(19), L = [], add = (x, y, z, a, b, c, l) => L.push([x, y, z, a, b, c, l, 0]);
  for (let i = 0; i < 44; i++) { const u = i / 43, y = 15 + u * 118, w = 30 + 12 * Math.sin(u * 3.0) - 6 * u, a = r() * TAU, d = w * Math.sqrt(r()) * 0.9; add(Math.cos(a) * d + 6 * u, y, Math.sin(a) * d * 0.75, 17 + 8 * r(), 13 + 5 * r(), 15 + 6 * r(), clamp(0.12 + 0.95 * u, 0, 1)); }
  for (let i = 0; i < 26; i++) { const a = r() * TAU, d = 62 * Math.sqrt(r()); add(Math.cos(a) * d * 1.25 + 14, 140 + 7 * r(), Math.sin(a) * d * 0.7, 21 + 8 * r(), 7 + 3 * r(), 17 + 6 * r(), 0.95); }
  for (let i = 0; i < 22; i++) { const a = r() * TAU, d = 58 * Math.sqrt(r()); add(Math.cos(a) * d * 1.15, 17 + 5 * r(), Math.sin(a) * d * 0.7, 16 + 7 * r(), 6 + 4 * r(), 14 + 5 * r(), 0.12); }
  const v = makeVolumenWolke(T, L, { renderer, uniforms: CBU, steps: LOW ? 64 : 100, res: 88, colorChunks: true, density: 0.42, noise: 0.030 }); if (v) CBG.add(cloudFix(v).mesh);
  // Boden: echtes Luftbild (Seeland, aus vogelschlag/), zum Rand hin im Dunst
  const gm = new T.ShaderMaterial({ uniforms: { tG: { value: null }, uOn: { value: 0 }, uDark: { value: 0 } }, transparent: true, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform sampler2D tG; uniform float uOn, uDark; varying vec2 vU; void main(){ float r = length(vU - 0.5) * 2.0; vec3 c = mix(vec3(0.12, 0.17, 0.09), texture2D(tG, vU).rgb, uOn); float sh = 1.0 - 0.45 * smoothstep(0.28, 0.08, r); c *= sh; c = mix(c, vec3(0.55, 0.67, 0.79), 0.12 + 0.5 * smoothstep(0.3, 1.0, r)); c = mix(c, c * vec3(0.12, 0.15, 0.24), uDark); gl_FragColor = vec4(c, smoothstep(1.0, 0.62, r));\n#include <encodings_fragment>\n}' });
  const gd = mesh(new T.CircleGeometry(420, 80), gm, CBG, [0, 0, 0], [-Math.PI / 2, 0, 0]); gd.renderOrder = -6; themeHooks.push(d => { gm.uniforms.uDark.value = d ? 0.85 : 0; });
  new T.TextureLoader().load('../vogelschlag/fern.webp', t => { t.encoding = T.sRGBEncoding; t.anisotropy = 8; gm.uniforms.tG.value = t; gm.uniforms.uOn.value = 1; dirty = true; }, undefined, () => {});
}
// Höhenlinien mit Temperatur, Säule mit der Verteilung der Treffer
const ISO = [[5, '+10 °C'], [10, '0 °C'], [15, '−10 °C'], [20, '−20 °C'], [30, '−40 °C']], RX = -84;
{ const b = band('line', '#ffffff', { min: 1.3, w: 1, parent: CBG, depth: true }); b.lines(ISO.map(([k]) => ({ p: [V(RX, k * HK, 45), V(80, k * HK, 45)], w: 0.25, a: k === 10 ? 1.6 : 0.6 }))); b.u.uI.value = 0.75; }
const BARS = group(CBG); { const m = v => mStd(v > 25 ? '#e0364b' : v > 9 ? '#f59e0b' : '#8fb4e6', { roughness: 0.6, emissive: v > 25 ? '#e0364b' : v > 9 ? '#f59e0b' : '#8fb4e6', emissiveIntensity: 0.25 }); R.BANDS.forEach((v, i) => { const w = Math.max(1, v * 1.35); mesh(new T.BoxGeometry(w, 5 * HK - 1.6, 6), m(v), BARS, [RX - w / 2, (i + 0.5) * 5 * HK, 45]); }); }
// Ladungen: Dreipol
const TRI = (() => { const r = rng(8), L = [], put = (n, x, y, z, a, b, c, q) => { for (let i = 0; i < n; i++) { const t = r() * TAU, d = Math.sqrt(r()); L.push({ p: V(x + Math.cos(t) * d * a, y + (r() - 0.5) * 2 * b, z + Math.sin(t) * d * c), q, r: r() * 0.9 }); } }; put(34, 12, 134, 6, 52, 9, 20, 1); put(38, 3, 71, 6, 32, 9, 20, 0); put(9, -4, 24, 6, 16, 4, 12, 1); return signs(CBG, L, 5.2, { over: true, min: 8 }); })();
const SBOLT = band('bolt', '#8f8cff', { min: 6, w: 1, parent: CBG });
const SKYF = { t: 0, n: 0, k: 0 };
// Umfliegen: Abstand zwischen Wolkenrand und Flugzeug
const AWAY = band('line', '#16a34a', { min: 3, w: 1, parent: CBG }); AWAY.lines([{ p: [V(56, 0, 74), V(100, 0, 74), V(138, 0, 74)], w: 0.5, a: 1 }, { p: [V(56, -4, 74), V(56, 4, 74)], w: 0.5, a: 1 }, { p: [V(138, -4, 74), V(138, 4, 74)], w: 0.5, a: 1 }]);
function placeSky(dt) {
  SKYF.t += dt; const y = S.kft * HK, risk = S.away ? 0 : R.risk(S.kft), T1 = 4.2; ACG.position.lerp(V(S.away ? 158 : 20, y - 2, 74), dt > 0 ? 1 - Math.exp(-dt * 5) : 1);
  if (SKYF.t > T1) { SKYF.t = 0; SKYF.n++; SKYF.k = risk > 0.35 ? 1 : 0; if (SKYF.k) { const q = rng(40 + SKYF.n), c = ACG.position; SBOLT.lines(channel(V(c.x + 8, y, 74), V(2 + 20 * (q() - 0.5), 73, 30), q, { w: 1.5, br: 4, n: 6, k: 0.16 }).concat(channel(V(c.x - 8, y, 74), V(c.x - 22 - 20 * q(), Math.max(2, y - 38), 60), q, { w: 1.2, br: 3, n: 6, k: 0.16 }))); } }
  const g = SKYF.k ? Math.exp(-SKYF.t / 0.45) * smooth(SKYF.t, 0, 0.06) : 0; SBOLT.visible = g > 0.03; SBOLT.u.uI.value = g * 1.5; CBU.uFlash.value = g * (S.soft ? 0.25 : 0.55); TRI.set(S.field ? 1 : 0); BARS.visible = !S.field; AWAY.visible = S.away; AWAY.position.y = y; setInv();
}
