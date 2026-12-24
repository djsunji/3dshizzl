// Luft als Punkte auf gerechneten Stromlinien. Jede Bahn trägt gleich viel Luft, und die Punkte laufen mit der wirklichen Geschwindigkeit (in Zeitlupe): wo sie dicht liegen, ist die Luft langsam.
const RAMPS = { M: [[0, '#2a4fd0'], [0.2, '#27a5e6'], [0.4, '#3fd3a8'], [0.6, '#ffd84a'], [0.8, '#ff8a2a'], [1.1, '#ff2f3c'], [2.2, '#d61f8c']], q: [[0, '#2c5fd0'], [0.25, '#3aa0dd'], [0.45, '#63cfc0'], [0.65, '#f3d25c'], [0.85, '#f0893a'], [1, '#d63a34']] };
for (const k in RAMPS) RAMPS[k] = RAMPS[k].map(s => [s[0], lin(s[1])]);
function ramp(k, x, out) { const A = RAMPS[k]; let i = 0; while (i < A.length - 2 && x > A[i + 1][0]) i++; const a = A[i], b = A[i + 1]; return out.copy(a[1]).lerp(b[1], clamp((x - a[0]) / (b[0] - a[0]), 0, 1)); }
/* Farbe der Luft bei Machzahl M: S.col wählt Geschwindigkeit, statischen Druck oder Temperatur. M0 ist die Fahrt: Druck und Temperatur beziehen sich auf den Gesamtwert */
const P_LO = 0.62, pScale = p => clamp((p - P_LO) / (1 - P_LO), 0, 1), tScale = t => clamp((t - 0.88) / 0.12, 0, 1);
function airCol(M, out) { return S.col === 'p' ? ramp('q', pScale(R.pOf(M)), out) : S.col === 'T' ? ramp('q', tScale(R.tOf(M)), out) : ramp('M', M, out); }
const PXS = { value: 1 }, PXM = { value: 11 }, DOTF = 'varying vec4 vC; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.36, d) * vC.a; if (a < 0.02) discard; float s = 0.82 + 0.3 * smoothstep(0.34, 0.0, length(gl_PointCoord - vec2(0.4, 0.36))); gl_FragColor = linearToOutputTexel(vec4(vC.rgb * s, a)); }';
function dots(parent, n, size) {
  const g = new T.BufferGeometry(), pos = new Float32Array(n * 3), col = new Float32Array(n * 4); g.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('col', new T.BufferAttribute(col, 4).setUsage(T.DynamicDrawUsage));
  const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uS: PXS, uD: { value: size }, uM: PXM }, vertexShader: 'attribute vec4 col; varying vec4 vC; uniform float uS, uD, uM; void main(){ vC = col; vec4 m = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = clamp(uS * uD / -m.z, 2.2, uM); }', fragmentShader: DOTF })); m.frustumCulled = false; m.renderOrder = 5; parent.add(m);
  return { m, pos, col, n, done(k) { g.setDrawRange(0, k); g.attributes.position.needsUpdate = g.attributes.col.needsUpdate = true; } };
}
const pointScale = () => { PXS.value = renderer.getPixelRatio() * stage.clientHeight * 1.75; PXM.value = renderer.getPixelRatio() * (S.mode === 'gnd' ? 5.5 : 9); };
/* Punkte auf Bahnen. set([{ P: [[x, y, z, M, t], …], a: Deckkraft, c: feste Farbe }]) */
function tracks(parent, n, size) {
  const D = dots(parent, n, size), rr = rng(41), q = [], c = new T.Color(), U = { D, L: [], on: true, slow: 1 / 38, fade: [0.08, 0.02] }; for (let i = 0; i < n; i++) q.push([rr(), rr(), 0]);
  U.set = L => { U.L = L.filter(l => l.P.length > 3); let s = 0; U.cum = U.L.map(l => (s += l.w === undefined ? 1 : l.w)); U.sum = s; };
  U.upd = dt => {
    D.m.visible = U.on && U.L.length > 0; if (!D.m.visible) return;
    for (let i = 0; i < n; i++) {
      const h = q[i], z = h[0] * U.sum; let k = 0; while (k < U.L.length - 1 && U.cum[k] < z) k++; const l = U.L[k], P = l.P, N = P.length, Tm = P[N - 1][4]; h[1] += dt * U.slow / Math.max(0.004, Tm) * (l.sp || 1); if (h[1] >= 1) { h[1] -= Math.floor(h[1]); h[2] = 0; h[0] = (h[0] + 0.6180339) % 1; }
      const t = h[1] * Tm; let a = 0, b = N - 1; while (b - a > 1) { const m = (a + b) >> 1; if (P[m][4] <= t) a = m; else b = m; } const u = clamp((t - P[a][4]) / Math.max(1e-6, P[b][4] - P[a][4]), 0, 1), A = P[a], B = P[b], j = i * 3, o = i * 4; D.pos[j] = lerp(A[0], B[0], u); D.pos[j + 1] = lerp(A[1], B[1], u); D.pos[j + 2] = lerp(A[2], B[2], u);
      if (l.c) c.copy(l.c); else airCol(lerp(A[3], B[3], u), c); D.col[o] = c.r; D.col[o + 1] = c.g; D.col[o + 2] = c.b; D.col[o + 3] = (l.a === undefined ? 0.95 : l.a) * smooth(h[1], 0, U.fade[0]) * (1 - smooth(h[1], 1 - U.fade[1], 1));
    } D.done(n);
  }; return U;
}
/* Rückwärts gerechnete Bahn umdrehen, damit die Zeit vorwärts läuft */
const turnRound = P => { const Tm = P[P.length - 1][4]; return P.slice().reverse().map(p => [p[0], p[1], p[2], p[3], Tm - p[4]]); };
/* Bahn auf n gleich lange Stücke verteilen */
function even(P, n) { const s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2])); const L = s[s.length - 1], o = []; let k = 0; for (let i = 0; i <= n; i++) { const x = L * i / n; while (k < P.length - 2 && s[k + 1] < x) k++; const u = clamp((x - s[k]) / Math.max(1e-6, s[k + 1] - s[k]), 0, 1); o.push([0, 1, 2, 3].map(q => lerp(P[k][q], P[k + 1][q], u))); } return o; }
/* Haut des Stromschlauchs: trennt die Luft, die ins Triebwerk geht, von der Luft, die aussen vorbeifliesst */
function tubeSkin(parent, na, nl, col) {
  const g = new T.BufferGeometry(), pos = new Float32Array(na * (nl + 1) * 3), u = new Float32Array(na * (nl + 1) * 2), idx = []; for (let a = 0; a < na - 1; a++) for (let i = 0; i < nl; i++) { const p = a * (nl + 1) + i, q = p + nl + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); } for (let a = 0; a < na; a++) for (let i = 0; i <= nl; i++) { u[(a * (nl + 1) + i) * 2] = i / nl; u[(a * (nl + 1) + i) * 2 + 1] = a / (na - 1); }
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(u, 2)); g.setIndex(idx);
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uC: { value: lin(col) }, uK: { value: 1 } }, vertexShader: 'varying vec3 vN, vP; varying vec2 vU; void main(){ vU = uv; vN = normalMatrix * normal; vec4 p = modelViewMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform vec3 uC; uniform float uK; varying vec3 vN, vP; varying vec2 vU; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(-vP))); float a = (0.10 + 0.42 * pow(f, 2.0)) * smoothstep(0.0, 0.12, vU.x) * uK; gl_FragColor = linearToOutputTexel(vec4(uC, a)); }' })); m.frustumCulled = false; m.renderOrder = 4; parent.add(m);
  const e = [0, 1].map(() => { const l = new T.Line(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array((nl + 1) * 3), 3)), new T.LineBasicMaterial({ color: lin(col), transparent: true, opacity: 0.95, toneMapped: false })); l.frustumCulled = false; l.renderOrder = 6; parent.add(l); return l; });
  return { m, e, show(v) { m.visible = v; e.forEach(l => { l.visible = v; }); }, set(L) { L.forEach((P, a) => P.forEach((p, i) => { pos.set([p[0], p[1], p[2]], (a * (nl + 1) + i) * 3); })); g.attributes.position.needsUpdate = true; g.computeVertexNormals(); [0, na - 1].forEach((a, k) => { const q = e[k].geometry.attributes.position; for (let i = 0; i <= nl; i++) q.setXYZ(i, L[a][i][0], L[a][i][1], L[a][i][2]); q.needsUpdate = true; }); } };
}
/* Abgelöste Luft an der Innenwand: dreht sich im Kreis und kommt nicht voran. at: Mitte am Umfang (0 oben, 90° zur Seite +z) */
function bubble(parent, n, size) {
  const D = dots(parent, n, size), rr = rng(9), q = [], c1 = lin('#ff3040'), c2 = lin('#ff9a50'); for (let i = 0; i < n; i++) q.push([rr() * 2 - 1, Math.sqrt(rr()), rr() * TAU, rr()]); let t = 0;
  return { D, upd(dt, s, at, zmax) { t += dt; D.m.visible = s > 0.03; if (!D.m.visible) return; const w = lerp(0.35, 1.05, s), dp = lerp(0.12, 0.62, s) * 0.72;
    for (let i = 0; i < n; i++) { const h = q[i], a = at + h[0] * w, k = Math.cos(h[0] * Math.PI / 2), th = h[2] + t * (1.5 + 1.2 * h[3]), x = -0.40 + 0.42 * h[1] * Math.cos(th) * (0.6 + 0.4 * k), e = dp * k * 0.5, r = R.wall(clamp(x, -0.8, 0)) - 0.015 - e - e * h[1] * Math.sin(th) + 0.02 * Math.sin(t * 5 + i), j = i * 3, o = i * 4, z = r * Math.sin(a); D.pos[j] = x; D.pos[j + 1] = r * Math.cos(a); D.pos[j + 2] = z; const u = 0.5 + 0.5 * Math.sin(th); D.col[o] = lerp(c1.r, c2.r, u); D.col[o + 1] = lerp(c1.g, c2.g, u); D.col[o + 2] = lerp(c1.b, c2.b, u); D.col[o + 3] = zmax !== undefined && z > zmax ? 0 : 0.95 * smooth(s, 0.03, 0.3); } D.done(n); } };
}
/* Bahnen weichen der Ablösung aus: die Luft fliesst um die Blase herum */
function around(P, s, at) { if (s < 0.05) return P; const w = lerp(0.35, 1.05, s), dp = lerp(0.12, 0.62, s) * 0.72; return P.map(p => { if (p[0] < -0.84 || p[0] > 0.02) return p; const r = Math.hypot(p[1], p[2]), a = Math.atan2(p[2], p[1]), q = Math.abs(R.wrap(a - at)); if (q > w || r > 1.03) return p; const k = Math.cos(q / w * Math.PI / 2) * dp * smooth(p[0], -0.84, -0.5), rl = 0.96, f = 1 - k * Math.pow(clamp(r / rl, 0, 1), 2); return [p[0], p[1] * f, p[2] * f, p[3] * (1 + 0.35 * k), p[4]]; }); }
/* Kleine Hilfen */
const gone = g => g.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
const quiet = g => { g.traverse(o => { if (o.isMesh) { o.raycast = () => {}; } }); return g; };
