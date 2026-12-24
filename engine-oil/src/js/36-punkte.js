// Punkte (Öl, Luft, Späne) und die Farbe des Öls nach Temperatur.
const RAMP = [[60, '#ffd257'], [95, '#f7a823'], [130, '#ee6f1e'], [170, '#dd3a1a'], [220, '#8c1a10']].map(([t, c]) => [t, lin(c)]), RAMPS = [[60, '#ffd257'], [95, '#f7a823'], [130, '#ee6f1e'], [170, '#dd3a1a'], [220, '#8c1a10']];
function oilCol(t, out) { let i = 1; while (i < RAMP.length - 1 && RAMP[i][0] < t) i++; const a = RAMP[i - 1], b = RAMP[i]; return (out || new T.Color()).copy(a[1]).lerp(b[1], clamp((t - a[0]) / (b[0] - a[0]), 0, 1)); }
const oilHex = t => '#' + oilCol(t).convertLinearToSRGB().getHexString();
// Glühen von Stahl: Stärke nach °C
const glowK = t => clamp((t - 480) / 420, 0, 1);
function dots(parent, n, k) {
  const g = new T.BufferGeometry(), pa = new T.BufferAttribute(new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage), ca = new T.BufferAttribute(new Float32Array(n * 4), 4).setUsage(T.DynamicDrawUsage), sa = new T.BufferAttribute(new Float32Array(n).fill(1), 1).setUsage(T.DynamicDrawUsage); g.setAttribute('position', pa); g.setAttribute('col', ca); g.setAttribute('siz', sa);
  const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uS: { value: 1 } }, vertexShader: 'attribute vec4 col; attribute float siz; varying vec4 vC; uniform float uS; void main(){ vC = col; vec4 m = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = clamp(uS * siz / -m.z, 1.5, 26.0); }', fragmentShader: 'varying vec4 vC; void main(){ vec2 q = gl_PointCoord - 0.5; float d = length(q); float a = smoothstep(0.5, 0.34, d) * vC.a; if (a < 0.01) discard; float h = smoothstep(0.3, 0.0, length(q - vec2(-0.13, -0.15))); gl_FragColor = linearToOutputTexel(vec4(vC.rgb * (0.86 + 0.6 * h), a)); }' }));
  m.frustumCulled = false; m.renderOrder = 8; parent.add(m);
  return { m, pa, ca, sa, n, put(i, x, y, z, c, a, s) { pa.setXYZ(i, x, y, z); ca.setXYZW(i, c.r, c.g, c.b, a); if (s !== undefined) sa.setX(i, s); }, done() { pa.needsUpdate = ca.needsUpdate = sa.needsUpdate = true; m.material.uniforms.uS.value = renderer.getPixelRatio() * stage.clientHeight * k; } };
}
const crv = pts => new T.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal');
// Tropfen, die von einem Ort wegfliegen und fallen: born(p) setzt x,y,z,vx,vy,vz und Lebensdauer L
function spray(parent, n, k, born, col, grav) {
  const D = dots(parent, n, k), P = [], c = lin(col); for (let i = 0; i < n; i++) P.push({ t: Math.random() * 1.5, L: 0 }); let off = false;
  return { D, c, amt: 1, upd(dt) { if (this.amt <= 0) { D.m.visible = false; off = true; return; } D.m.visible = true; if (off) { off = false; for (const p of P) { p.L = 0; p.t = Math.random() * 1.2; } }
    P.forEach((p, i) => { p.t -= dt; if (p.t <= 0) { born(p, i); p.t = p.L; } if (!p.L) { D.put(i, 0, -999, 0, c, 0, 0.1); return; } p.vy -= (grav === undefined ? 6 : grav) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const on = i < n * this.amt; D.put(i, p.x, p.y, p.z, c, on ? Math.min(1, p.t / p.L * 4) : 0, p.s || 1); }); D.done(); } };
}
