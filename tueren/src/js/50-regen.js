// Anflug im Regen: Welt mit Piste und tiefen Wolken, Frontscheiben der A321neo mit Tropfen, Wasserfilm, Wischer, Regenabweiser, Belag und Warmluft.
// Die Welt wird zuerst in eine Textur gezeichnet, die Scheibe bricht dieses Bild an den Tropfen.
const RW = group(scene), GRD = group(RW), RA = { x: 5200, ph: { L: 0, R: 0 }, spread: { L: 0, R: 0 }, h: 0 };
/* ---------- Welt: Felder, Piste 28 mit Befeuerung und PAPI ---------- */
const LFOG = new T.Color(0.50, 0.55, 0.60), rfU = { uDark: { value: 0 }, uVis: { value: 4200 } };
const LAND = new T.Mesh(new T.PlaneGeometry(26000, 16000, 1, 1), new T.ShaderMaterial({ uniforms: rfU, toneMapped: false, vertexShader: 'varying vec3 vP; varying float vD; void main(){ vP = position; vec4 m = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * m; vD = 1.0; }',
  fragmentShader: `varying vec3 vP; varying float vD; uniform float uDark, uVis; uniform vec3 uCam;
float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
void main(){ vec2 p = vP.xy; p += 40.0 * vec2(vn(p / 300.0), vn(p / 300.0 + 9.0)); vec2 c = floor(vec2(p.x / 260.0 + floor(p.y / 150.0) * 0.37, p.y / 150.0)), f = fract(vec2(p.x / 260.0 + floor(p.y / 150.0) * 0.37, p.y / 150.0)); float r = h2(c), k = h2(c + 17.0);
  vec3 g = mix(vec3(0.16, 0.23, 0.11), vec3(0.30, 0.31, 0.16), r); if (k > 0.72) g = vec3(0.29, 0.24, 0.18); g *= 0.85 + 0.25 * vn(p * vec2(0.02, 0.5)); g = mix(g, vec3(0.09, 0.13, 0.08), step(min(f.x, 1.0 - f.x) * 260.0, 3.0) + step(min(f.y, 1.0 - f.y) * 150.0, 2.0));
  float w = smoothstep(0.60, 0.66, vn(p / 900.0 + 3.0)); w *= smoothstep(500.0, 800.0, abs(vP.y)); g = mix(g, vec3(0.05, 0.085, 0.06) * (0.7 + 0.6 * vn(p / 9.0)), w); if (abs(vP.y) < 330.0) g = mix(vec3(0.17, 0.24, 0.12), g, smoothstep(260.0, 330.0, abs(vP.y)));
  float d = length(vP - uCam), fo = 1.0 - exp(-pow(d / uVis, 1.3)); vec3 fg = vec3(0.40, 0.45, 0.50); vec3 o = mix(g, fg, fo); o = mix(o, mix(g * 0.09, fg * vec3(0.10, 0.13, 0.21), fo), uDark); gl_FragColor = vec4(o, 1.0);
  #include <encodings_fragment>
}` })); rfU.uCam = { value: V(0, 0, 0) }; LAND.rotation.x = -Math.PI / 2; LAND.position.y = -0.4; GRD.add(LAND);
{
  const tex = canvasTex(2048, 512), g = tex.g; g.fillStyle = '#4a4f55'; g.fillRect(0, 0, 2048, 512); for (let i = 0; i < 9000; i++) { const v = 60 + 40 * hash(i) | 0; g.fillStyle = `rgba(${v},${v},${v + 4},.35)`; g.fillRect(hash(i + 0.1) * 2048, hash(i + 0.7) * 512, 26 * hash(i + 0.4), 2); }
  g.fillStyle = '#e8ecef'; g.fillRect(0, 10, 2048, 8); g.fillRect(0, 494, 2048, 8); const X = m => m / 1500 * 2048, Z = m => 256 + m / 45 * 512; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) g.fillRect(X(8), s > 0 ? Z(2.2 + i * 3.4) : Z(-2.2 - i * 3.4 - 1.8), X(30), 512 / 45 * 1.8); for (const s of [-1, 1]) { g.fillRect(X(400), s > 0 ? Z(6) : Z(-14), X(50), 512 / 45 * 8); for (const m of [150, 300, 600, 750]) for (let k = 0; k < (m < 400 ? 3 : 2); k++) g.fillRect(X(m), s > 0 ? Z(7 + k * 3) : Z(-7 - k * 3 - 1.8), X(22), 512 / 45 * 1.8); } for (let m = 130; m < 1500; m += 50) g.fillRect(X(m), Z(-0.45), X(30), 11);
  g.save(); g.translate(X(75), 256); g.rotate(Math.PI / 2); g.scale(1, 1.6); g.font = '700 118px "Barlow Condensed", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('28', 0, 0); g.restore();
  const rfog = m => { m.onBeforeCompile = s => { s.uniforms.uVis = rfU.uVis; s.uniforms.uDark = rfU.uDark; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vDs;').replace('#include <project_vertex>', '#include <project_vertex>\nvDs = length(mvPosition.xyz);'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vDs; uniform float uVis, uDark;').replace('#include <encodings_fragment>', 'float fo = 1.0 - exp(-pow(vDs / uVis, 1.3)); vec3 fg = vec3(0.40, 0.45, 0.50); gl_FragColor.rgb = mix(gl_FragColor.rgb * mix(1.0, 0.12, uDark), fg * mix(vec3(1.0), vec3(0.10, 0.13, 0.21), uDark), fo);\n#include <encodings_fragment>'); }; m.toneMapped = false; return m; };
  mesh(new T.PlaneGeometry(1500, 45), rfog(new T.MeshBasicMaterial({ map: tex.t, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 })), GRD, [750, 0.3, 0], [-Math.PI / 2, 0, 0]); mesh(new T.PlaneGeometry(1500, 45), rfog(new T.MeshBasicMaterial({ color: lin('#4a4f55'), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 })), GRD, [2250, 0.3, 0], [-Math.PI / 2, 0, 0]);
  const hm = rfog(new T.MeshBasicMaterial({ color: lin('#2f3b35'), side: T.DoubleSide })), pos = [], idx = []; for (let i = 0; i <= 90; i++) { const z = -6500 + i * 145, y = 150 + 150 * Math.sin(i * 0.21) + 60 * Math.sin(i * 0.77 + 1) + 25 * Math.sin(i * 1.9); pos.push(7600, -20, z, 8600, Math.max(30, y), z); if (i < 90) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } } const hg = new T.BufferGeometry(); hg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); hg.setIndex(idx); mesh(hg, hm, GRD);
  // Gebäude am Platz
  const bm = rfog(new T.MeshBasicMaterial({ color: lin('#7c858f') })), b2 = rfog(new T.MeshBasicMaterial({ color: lin('#59636e') })); for (const [x, z, w, h, d, m] of [[900, -330, 420, 18, 50, bm], [1250, -340, 60, 45, 20, b2], [1500, -330, 200, 24, 80, bm], [500, 300, 140, 16, 60, b2], [700, 310, 90, 12, 40, bm]]) mesh(new T.BoxGeometry(w, h, d), m, GRD, [x, h / 2, z]);
}
/* Lichter als Punkte: Grösse nimmt mit dem Abstand langsam ab */
const LITE = (() => {
  const P = [], C = [], add = (x, z, c, y) => { P.push(x, y || 0.6, z); const q = lin(c); C.push(q.r, q.g, q.b); };
  for (let i = 1; i <= 30; i++) { const x = -30 * i; for (let k = -2; k <= 2; k++) add(x, k * 1.1, '#fff6d8'); if (i % 5 === 0) for (let k = -6; k <= 6; k++) add(x, k * 2.4, '#fff6d8'); } for (let k = -11; k <= 11; k++) add(-3, k * 2.1, '#3dff8a'); for (let x = 0; x <= 3000; x += 60) for (const s of [-1, 1]) add(x, s * 24, x > 2400 ? '#ffd060' : '#fff6d8');
  for (let x = 30; x < 900; x += 30) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) add(x, s * (9 + k * 1.5), '#fff6d8'); const pi = P.length / 3; for (let k = 0; k < 4; k++) add(330, -39 - k * 9, '#ffffff', 1.2);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  const m = new T.ShaderMaterial({ uniforms: { uPx: { value: 1 }, uVis: rfU.uVis }, transparent: true, depthWrite: false, toneMapped: false, vertexShader: 'attribute vec3 color; varying vec3 vC; varying float vA; uniform float uPx, uVis; void main(){ vC = color; vec4 m = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * m; float d = length(m.xyz); gl_PointSize = uPx * clamp(900.0 / pow(d, 0.75), 2.6, 16.0); vA = 0.25 + 0.75 * exp(-d / (uVis * 2.2)); }', fragmentShader: `varying vec3 vC; varying float vA; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float a = exp(-r * r * 5.0) + 0.5 * exp(-r * r * 26.0); gl_FragColor = vec4(mix(vC, vec3(1.0), exp(-r * r * 18.0) * 0.6), a * vA * step(r, 1.0));
    #include <encodings_fragment>
  }` });
  const p = new T.Points(g, m); p.frustumCulled = false; GRD.add(p); return { p, m, pi, papi(L) { const c = g.attributes.color; L.forEach((w, i) => { const q = lin(w ? '#ffffff' : '#ff2a2a'); c.setXYZ(pi + i, q.r, q.g, q.b); }); c.needsUpdate = true; } };
})();
/* Tiefe Wolkenfetzen: echte Volumen */
const SCUD = group(RW);
{
  const U = { uOp: { value: 0.8 }, uDark: { value: 0 }, uTint: { value: new T.Color(0.62, 0.66, 0.72) }, uSun: { value: V(0.2, 0.95, 0.1).normalize() } }; RA.scU = U;
  const rn = (() => { let s = 91; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), L = []; for (let k = 0; k < 22; k++) { const u = k / 21, r = 70 * (0.6 + 0.6 * rn()); L.push([(u - 0.5) * 900, 30 * (rn() - 0.5), (rn() - 0.5) * 260, r * 1.6, r * 0.55, r * 1.1, 0.25 + 0.4 * rn(), 0]); }
  const v = makeVolumenWolke(T, L, { renderer, uniforms: U, steps: LOW ? 22 : 34, res: 48, colorChunks: true });
  if (v) { v.mesh.raycast = () => {}; for (const [x, y, z, s, r] of [[4200, 560, -1500, 1.6, 0.3], [5200, 620, 1300, 1.8, -0.4], [2600, 520, 2100, 1.4, 0.2], [2300, 540, -2300, 1.5, 1.0]]) { const m = v.mesh.clone(); m.onBeforeRender = () => {}; m.renderOrder = -5; m.position.set(x, y, z); m.scale.setScalar(s); m.rotation.y = r; SCUD.add(m); } }
}
/* Regenstriche: fliegen am Fenster vorbei */
const RSN = 900, RST = (() => { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 1, 0, 0], 3)); const a = new Float32Array(RSN * 3); for (let i = 0; i < RSN * 3; i++) a[i] = hash(i * 1.37); g.setAttribute('sd', new T.InstancedBufferAttribute(a, 3)); g.instanceCount = RSN;
  const m = new T.ShaderMaterial({ uniforms: { uT: { value: 0 }, uV: { value: 72 }, uA: { value: 0.5 }, uDark: rfU.uDark }, transparent: true, depthWrite: false, toneMapped: false, vertexShader: 'attribute vec3 sd; uniform float uT, uV; varying float vA; void main(){ float vx = uV, vy = 9.0, sp = 0.25; vec3 b = vec3(70.0, 26.0, 44.0); vec3 p = vec3(mod(sd.x * b.x - uT * vx * sp, b.x), mod(sd.y * b.y - uT * vy * sp, b.y) - 9.0, (sd.z - 0.5) * b.z); p += vec3(vx, vy, 0.0) * 0.022 * position.x; vA = smoothstep(2.0, 9.0, p.x) * (1.0 - 0.6 * position.x); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }', fragmentShader: 'varying float vA; uniform float uA, uDark; void main(){ gl_FragColor = vec4(vec3(0.86, 0.90, 0.95) * mix(1.0, 0.35, uDark), vA * uA); }' });
  const l = new T.LineSegments(g, m); l.frustumCulled = false; scene.add(l); l.renderOrder = 2; return l; })();
/* ---------- Bild der Welt in einer Textur ---------- */
const RTT = new T.WebGLRenderTarget(16, 16, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, type: T.HalfFloatType });
/* ---------- Frontscheiben mit Regen ---------- */
const RAIN_FS = `precision highp float; varying vec2 vQ; varying vec4 vC; varying vec3 vW;
uniform sampler2D tW; uniform float uT, uRain, uPh, uOm, uMode, uA0, uA1, uBead, uSpread, uDry, uBlow, uFog, uFly, uIn, uDark, uTh; uniform vec2 uPiv;
float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 h22(vec2 p){ return vec2(h1(p + 3.1), h1(p + 71.7)); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p){ return vn(p) * 0.6 + vn(p * 2.1 + 5.0) * 0.28 + vn(p * 4.3 + 9.0) * 0.12; }
// Seit wann ist der Wischer hier durch? (s)
float since(vec2 q, out float inA){ vec2 d = q - uPiv; float r = length(d), th = atan(d.x, d.y); inA = smoothstep(0.085, 0.095, r) * smoothstep(0.735, 0.725, r) * smoothstep(uA0 - 0.02, uA0, th) * smoothstep(uA1 + 0.02, uA1, th); if (uMode < 0.5 || inA < 0.01) return 99.0; float x = acos(clamp((0.5 * (uA0 + uA1) - th) / (0.5 * (uA1 - uA0)), -1.0, 1.0)); return min(mod(uPh - x, 6.28318), mod(uPh + x, 6.28318)) / uOm; }
// Ein Gitter Tropfen: gibt Ablenkung (xy) und Abdeckung (z)
vec3 drops(vec2 q, float cell, float dens, float age, float slide, float seed){ vec2 dr = vec2(0.0); vec2 g0 = q / cell; vec3 o = vec3(0.0); float col = floor(g0.x); g0.y -= slide * uT * (0.6 + 0.8 * h1(vec2(col, seed))) / cell; vec2 c0 = floor(g0);
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 c = c0 + vec2(float(i), float(j)); float k = h1(c + seed); float per = 0.7 + 2.2 * h1(c + seed + 9.0), ph = uT / per + k, cy = floor(ph), fr = fract(ph); if (h1(c + seed + cy * 0.37) > dens) continue; vec2 p = (c + 0.2 + 0.6 * h22(c + seed + cy)) ; vec2 d = (g0 - p) * cell; float grow = min(1.0, min(fr * per * 5.0, age * 1.3)) * smoothstep(1.0, 0.86, fr); float r = cell * (0.16 + 0.26 * h1(c + seed + 5.0 + cy)) * grow; d.y *= 1.0 - 0.35 * step(0.001, slide); d += r * 0.35 * (vec2(vn(q * 260.0 + seed), vn(q * 260.0 + 31.0)) - 0.5); float l = length(d); if (l < r && r > 0.0) { float e = l / r; o.xy = d / r * (0.35 + 0.65 * e); o.z = smoothstep(1.0, 0.86, e); } } return o; }
void main(){ vec2 s = vC.xy / vC.w * 0.5 + 0.5, q = vQ; float inA, tw = since(q, inA);
  float bead = clamp(uBead * smoothstep(0.0, 0.12, uSpread * 0.9 - length(q - vec2(0.12, 0.08)) + 0.03 * fb(q * 30.0)), 0.0, 1.0), away = bead * uFly, dr = uRain * (1.0 - 0.85 * uBlow);
  // Wasserfilm ohne Belag: zieht mit der Luft nach oben und verzerrt
  float film = dr * (1.0 - 0.94 * bead) * smoothstep(0.05, 1.7, tw); vec2 fq = q * vec2(38.0, 15.0) - vec2(0.0, uT * (0.5 + 2.2 * uFly)); float e = 0.35, a = fb(fq), ax = fb(fq + vec2(e, 0.0)), ay = fb(fq + vec2(0.0, e)); vec2 off = vec2(ax - a, ay - a) * film * 0.30; off += (vec2(vn(q * 120.0 - vec2(0.0, uT * 3.0)), vn(q * 120.0 + 40.0 - vec2(0.0, uT * 3.0))) - 0.5) * film * 0.045;
  // Tropfen: viele flache ohne Belag, wenige runde mit Belag (sie laufen davon)
  vec3 d1 = drops(q, 0.026, dr * (0.85 - 0.62 * away), tw, away * 0.30, 1.0), d2 = drops(q, 0.013, dr * (0.8 - 0.45 * away), tw, away * 0.38, 7.0); vec3 d = d1.z > 0.01 ? d1 : d2; float cov = max(d1.z, d2.z);
  off = mix(off, -d.xy * 0.085, cov * 0.92);
  vec3 c = texture2D(tW, clamp(s + off, 0.002, 0.998)).rgb; if (film > 0.02) { vec3 b = texture2D(tW, clamp(s + off * 1.5 + 0.010 * film, 0.002, 0.998)).rgb + texture2D(tW, clamp(s + off * 0.6 - 0.010 * film, 0.002, 0.998)).rgb; c = mix(c, b * 0.5, 0.6 * film); }
  float rim = cov * smoothstep(0.55, 1.0, length(d.xy)); c *= 1.0 - 0.34 * rim; c += cov * 0.16 * smoothstep(0.35, 0.0, length(d.xy - vec2(-0.25, 0.42)));
  // Schmierfilm: Wischer auf trockener Scheibe (1) oder Regenabweiser ohne Regen (2)
  vec2 pd = q - uPiv; float pr = length(pd), pt = atan(pd.x, pd.y); vec3 milk = vec3(0.74, 0.78, 0.80) * mix(1.0, 0.22, uDark);
  if (uDry > 0.5 && uDry < 1.5) { float sc = inA * (0.35 * smoothstep(0.35, 0.8, vn(vec2(pr * 170.0, pt * 2.0))) + 0.55 * smoothstep(0.86, 0.95, vn(vec2(pr * 420.0, pt * 0.9))) + 0.10); c = mix(c, milk, sc * uSpread); }
  if (uDry > 1.5) { float m = smoothstep(0.02, 0.3, uSpread - length(q - vec2(0.12, 0.08)) + 0.2 * fb(q * 9.0)) * (0.55 + 0.4 * fb(q * vec2(26.0, 7.0))); m = mix(m, m * 0.75 + 0.35 * inA * vn(vec2(pr * 120.0, pt * 3.0)), step(0.5, uMode)); c = mix(c, milk, clamp(m, 0.0, 0.92)); }
  if (uFog > 0.0) { float m = smoothstep(1.05, 0.35, 1.25 - uFog + 0.35 * (fb(q * 7.0) - 0.5)); float ic = 0.75 + 0.25 * vn(q * 300.0); c = mix(c, milk * ic, m * 0.96); }
  // Wischer von innen: Blatt und Arm als scharfe dunkle Linie, sie liegen auf dem Glas
  if (uIn > 0.5) { float x = abs(pr * sin(pt - uTh)), al = step(cos(pt - uTh), 0.0); float bl = smoothstep(0.0095, 0.007, x) * step(0.09, pr) * step(pr, 0.73), ar = smoothstep(0.0135, 0.011, x) * step(pr, 0.44); c = mix(c, vec3(0.022, 0.025, 0.03) * (1.0 + 1.4 * smoothstep(0.004, 0.011, x)), max(bl, ar) * (1.0 - al)); }
  if (uIn < 0.5) { c = mix(vec3(0.035, 0.05, 0.065), vec3(0.42, 0.47, 0.52), 0.16 + 0.3 * smoothstep(0.0, 0.6, q.y)); c *= mix(1.0, 0.25, uDark); c += cov * (0.05 + 0.28 * smoothstep(0.5, 0.0, length(d.xy - vec2(-0.2, 0.4)))) + film * 0.10 * (a - 0.4); if (uDry > 0.5) c += 0.12 * inA * vn(vec2(pr * 170.0, pt * 2.0)); }
  gl_FragColor = vec4(c, 1.0);
  #include <encodings_fragment>
}`;
// Von aussen sind die Wischer echte Teile, von innen zeichnet sie die Scheibe selbst
const PANE = {}, WIPG = group(scene);
for (const [k, sd] of [['L', 1], ['R', -1]]) {
  const w = WS[sd], n = w.ring.length, pos = [], uv = [], idx = [], c = w.ring.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n], [0, 0]), cw = w.pts.reduce((a, p) => a.addScaledVector(p, 1 / n), V(0, 0, 0)); pos.push(cw.x, cw.y, cw.z); uv.push(c[0], c[1]); w.pts.forEach((p, i) => { pos.push(p.x, p.y, p.z); uv.push(w.ring[i][0], w.ring[i][1]); idx.push(0, 1 + i, 1 + (i + 1) % n); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const u = { tW: { value: RTT.texture }, uT: { value: 0 }, uRain: { value: 0 }, uPh: { value: 0 }, uOm: { value: 1 }, uMode: { value: 0 }, uA0: { value: R.W.a0 }, uA1: { value: R.W.a1 }, uBead: { value: 0 }, uSpread: { value: 2 }, uDry: { value: 0 }, uBlow: { value: 0 }, uFog: { value: 0 }, uFly: { value: 1 }, uIn: { value: 1 }, uTh: { value: 0 }, uDark: rfU.uDark, uPiv: { value: new T.Vector2(0.10, -0.045) } };
  const m = mesh(g, new T.ShaderMaterial({ uniforms: u, side: T.DoubleSide, toneMapped: false, vertexShader: 'varying vec2 vQ; varying vec4 vC; varying vec3 vW; void main(){ vQ = uv; vW = position; vC = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = vC; }', fragmentShader: RAIN_FS }), ACG); m.frustumCulled = false; m.raycast = () => {};
  // Wischer: Arm und Blatt aussen auf der Scheibe
  const wg = group(WIPG), bs = new T.Matrix4().makeBasis(w.A, w.B, w.N); if (bs.determinant() < 0) { bs.makeBasis(w.A.clone().negate(), w.B, w.N); wg.userData.fl = -1; } else wg.userData.fl = 1; wg.quaternion.setFromRotationMatrix(bs); wg.position.copy(w.at(0.10, -0.045, 0.02)); const arm = group(wg), wm = mStd('#1a1d21', { roughness: 0.55, metalness: 0.4 });
  mesh(new T.CylinderGeometry(0.022, 0.022, 0.05, 20), wm, wg, [0, 0, 0], [Math.PI / 2, 0, 0]); mesh(new T.BoxGeometry(0.018, 0.44, 0.012), wm, arm, [0, 0.22, 0.022]).castShadow = true; mesh(new T.BoxGeometry(0.014, 0.64, 0.012), wm, arm, [0, 0.41, 0.004]); mesh(new T.BoxGeometry(0.03, 0.05, 0.02), wm, arm, [0, 0.42, 0.014]);
  PANE[k] = { m, u, wg, arm, sd };
}
/* Sprühdüse für den Regenabweiser, Luftschlitz für Warmluft */
const NOZ = [1, -1].map(sd => { const g = group(ACG), w = WS[sd]; const p = w.at(0.03, 0.02, 0.02); mesh(new T.SphereGeometry(0.014, 14, 10), M.steel, g, p.toArray()); return g; });
/* ---------- Ablauf ---------- */
const rainBase = () => [0, 0.32, 0.66, 1][S.rain];
RA.rain = 0.66;
const EYE = V(OX - 2.74, CYF + 0.75, -0.56);                                    // Augenpunkt links
function placeRain(dt) {
  RA.x -= dt * S.ias * R.KT * (S.play ? 1 : 0); if (RA.x < 700) RA.x = 5200; RA.h = 15 + (RA.x + 330) * Math.tan(3 * DEG); if (S.ias < 5) { RA.x = 330; RA.h = 0; }
  const gnd = S.ias < 40; if (gnd) { RA.x = Math.min(RA.x, -120); } const pit = gnd ? 0 : 2.6 * DEG;
  RW.rotation.set(0, 0, -pit); GRD.position.set(gnd ? -200 : RA.x, gnd ? 0 : -RA.h, 0); SCUD.position.set(gnd ? 0 : RA.x - 5200, gnd ? 60 : 0, 0); GRD.updateMatrixWorld(true);
  rfU.uVis.value = [16000, 9000, 5200, 3000][S.rain]; rfU.uCam.value.copy(LAND.worldToLocal(camera.position.clone())); LITE.m.uniforms.uPx.value = renderer.getPixelRatio() * 0.72; const an = Math.atan2(RA.h + 5 - 1, RA.x + 330) / DEG; LITE.papi([an > 2.5, an > 2.83, an > 3.17, an > 3.5].reverse());
  RA.rain = dt > 0 ? lerp(RA.rain, rainBase(), 1 - Math.exp(-dt * 2.5)) : rainBase(); const fly = R.sm(S.ias, 20, 120); RST.visible = S.rain > 0; RST.material.uniforms.uT.value = simT; RST.material.uniforms.uV.value = Math.max(2, S.ias * R.KT); RST.material.uniforms.uA.value = 0.10 + 0.13 * S.rain; RST.position.set(EYE.x + 1, EYE.y, 0);
  for (const k of ['L', 'R']) { const p = PANE[k], u = p.u, m = S['w' + k]; u.uT.value = simT; u.uRain.value = RA.rain; u.uMode.value = m; u.uOm.value = R.wOm(m) || 1; if (m) RA.ph[k] = (RA.ph[k] + dt * R.wOm(m)) % TAU; else { const h = RA.ph[k]; if (h > 0.001) { RA.ph[k] = Math.min(TAU, h + dt * R.wOm(1)); if (RA.ph[k] >= TAU - 0.001) RA.ph[k] = 0; } } u.uPh.value = RA.ph[k];
    const rep = S.rep && (S.rep === 3 || S.rep === (k === 'L' ? 1 : 2)); RA.spread[k] = S.coat ? 2 : rep || S.dry ? Math.min(2, RA.spread[k] + dt * 0.35) : 0; u.uSpread.value = S.dry === 1 ? clamp(RA.spread[k], 0, 1) : RA.spread[k]; u.uBead.value = S.coat || rep && S.dry !== 2 ? 1 : 0; u.uDry.value = S.dry; u.uBlow.value += ((S.blow ? 1 : 0) - u.uBlow.value) * (dt > 0 ? 1 - Math.exp(-dt * 2) : 1); u.uFog.value = dt > 0 ? lerp(u.uFog.value, S.fog, 1 - Math.exp(-dt * 0.8)) : S.fog; u.uFly.value = fly; u.uIn.value = camera.position.x < EYE.x + 0.75 ? 1 : 0;
    u.uTh.value = R.wAng(RA.ph[k]); const hi = S.ias > 230 && m ? 0.05 * Math.sin(simT * 60) : 0; p.arm.rotation.z = -(R.wAng(RA.ph[k]) + hi) * p.wg.userData.fl; p.arm.position.z = S.ias > 230 && m ? 0.03 + 0.012 * Math.sin(simT * 47) : 0; }
}
const beadsNow = () => S.coat ? 1 : S.rep && S.dry !== 2 ? clamp(RA.spread.L / 0.8, 0, 1) : 0;
const clearNow = () => R.clear({ rain: S.rain, w: S.wL, beads: beadsNow(), ias: S.ias, dry: S.dry === 2 ? clamp(RA.spread.L, 0, 1) * 1.2 : S.dry === 1 ? 0.7 * clamp(RA.spread.L, 0, 1) : 0, fog: S.fog, blow: S.blow });
function renderWorld() { ACG.visible = WIPG.visible = false; const sz = renderer.getDrawingBufferSize(new T.Vector2()), k = 0.75, w = Math.max(2, Math.round(sz.x * k)), h = Math.max(2, Math.round(sz.y * k)); if (RTT.width !== w || RTT.height !== h) RTT.setSize(w, h); renderer.setRenderTarget(RTT); renderer.clear(); renderer.render(scene, camera); renderer.setRenderTarget(null); ACG.visible = WIPG.visible = true; }

/* Bildschirme im Cockpit: gezeichnet vom Modell a321neo, nur neu, wenn sich ein Wert ändert */
let ckKey = '', ckT = -1;
function drawCockpit() {
  if (Math.abs(simT - ckT) < 0.4) return; ckT = simT; const rain = S.place === 'rain', gnd = !rain || S.ias < 40, ias = rain ? S.ias : 0, alt = gnd ? 1390 : Math.round((1390 + RA.h * 3.281) / 10) * 10, k = [gnd, ias, alt].join(); if (k === ckKey) return; ckKey = k;
  const G = SK.GRN, W = SK.WHT, D = SK.DU, n1 = gnd ? 0.21 : 0.52, s = { pwr: true, roll: 0, pitch: gnd ? 0 : 2.6, ias, alt, vs: gnd ? 0 : -Math.round(ias * 5.3 / 50) * 50, hdg: 276, fma: gnd ? [null, null, null, null, [null, ['1 FD 2', W]]] : [[['SPEED', G]], [['G/S', G]], [['LOC', G]], [['CAT 3', W], ['DUAL', W], ['DH 100', W]], [['AP1+2', W], ['1 FD 2', W], ['A/THR', W]]],
    iasT: gnd ? null : 138, spdMan: false, vmax: gnd ? null : 177, vls: gnd ? null : 128, trend: 0, mach: 0.21, altT: 5000, altMan: true, gnd, std: false, ils: gnd ? null : f1(Math.max(0.3, RA.x / 1852)) + 'NM', fd: !gnd, fdp: 0, fdr: 0, n1: [n1, n1], n2: [0.7, 0.7], thr: gnd ? 0 : 0.3, lim: ['CL', '89.4%'], fob: 6200, slat: gnd ? 0 : 1, flap: gnd ? 0 : 1, conf: gnd ? '0' : 'FULL', memo: [['SEAT BELTS', G], ['NO SMOKING', G], ['', W], ['', W], ['', W]],
    page: 'hyd', doors: [false, false, false], hyd: [3000, 3000, 3000], ptu: false, rat: false, eng: [true, true], bluePump: true, yelec: false, tat: 10, sat: 9, gw: 64200, rng: 10, wx: rain, air: !gnd, gs: ias, tas: ias, trk: 276, emer: false };
  try { for (const i of [0, 1]) { SK.drawPFD(D.pfd[i], s); SK.drawND(D.nd[i], s); } SK.drawEWD(D.ewd, s); SK.drawSD(D.sd, s); SK.drawISIS(D.isis, { pwr: true, roll: 0, pitch: s.pitch, ias, alt, std: false }); SK.drawFCU({ spd: gnd ? 138 : null, hdg: gnd ? 276 : null, alt: 5000, altMan: true, vs: null }); } catch (e) { console.error('Cockpit', e); }
}
