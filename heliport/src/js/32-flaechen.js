// Farbige Flächen: FATO, Sicherheitsfläche, TLOF, seitliche Böschung, Anflug- und Abflugfläche, Übergangsfläche, Standplätze, Rollwege, Pistenabstand.
const K = { fato: '#2f7cf0', sa: '#ee7d11', tlof: '#17a35a', side: '#8b5cf6', app: '#e0364b', dep: '#1296a8', trans: '#c08a00', stand: '#d6246e', taxi: '#0ea5a5', rwy: '#5a6b80', d: '#0e1b2c' };
const FLG = group(scene), KEYS = ['fato', 'sa', 'tlof', 'side', 'app', 'dep', 'trans', 'stand', 'taxi', 'rwy', 'd'], FLA = {};
for (const k of KEYS) FLA[k] = group(FLG);
// Durchscheinende Fläche mit Raster alle 50 m; nah an der Kamera blendet sie aus, damit sie das Bild nicht einfärbt
const flMat = (c, a, grid) => new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color(c) }, uA: { value: a }, uG: { value: grid || 0 } }, transparent: true, depthWrite: false, side: T.DoubleSide,
  vertexShader: 'attribute vec2 aS; varying vec2 vS; varying float vD; void main(){ vS = aS; vec4 m = modelViewMatrix * vec4(position, 1.0); vD = length(m.xyz); gl_Position = projectionMatrix * m; }',
  fragmentShader: 'uniform vec3 uC; uniform float uA; uniform float uG; varying vec2 vS; varying float vD; void main(){ float a = uA; if (uG > 0.0) { vec2 q = vec2(vS.x / uG, vS.y * 4.0), w = fwidth(q); vec2 l = 1.0 - smoothstep(vec2(0.0), w * 1.4, abs(fract(q + 0.5) - 0.5)); a += 0.32 * max(l.x * (1.0 - smoothstep(0.2, 0.6, w.x)), l.y * 0.5 * (1.0 - smoothstep(0.2, 0.6, w.y))); a *= smoothstep(4.0, 40.0, vD); } gl_FragColor = vec4(uC, a); }' });
function geoOf(p, s, I) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aS', new T.Float32BufferAttribute(s || new Array(p.length / 3 * 2).fill(0), 2)); g.setIndex(I); return g; }
// Band zwischen zwei Punktreihen
function band(A, B, sA) { const p = [], s = [], I = []; A.forEach((a, i) => { p.push(...a, ...B[i]); const u = sA ? sA[i] : 0; s.push(u, -1, u, 1); if (i) { const k = i * 2; I.push(k - 2, k - 1, k, k, k - 1, k + 1); } }); return geoOf(p, s, I); }
const NC = 72, ringP = (r, y) => [...Array(NC + 1)].map((_, i) => [Math.cos(i / NC * TAU) * r, y, Math.sin(i / NC * TAU) * r]);
// Umriss der FATO, um e nach aussen versetzt: Kreis oder Rechteck (Klasse 1)
function umriss(d, e, y) { if (!d.lang) return ringP(d.fato / 2 + e, y); const x0 = -d.fato / 2 - e, x1 = d.len - d.fato / 2 + e, z = d.fato / 2 + e, P = [], C4 = [[x0, -z], [x1, -z], [x1, z], [x0, z], [x0, -z]]; for (let i = 0; i < 4; i++) for (let k = 0; k < NC / 4; k++) { const u = k / (NC / 4); P.push([lerp(C4[i][0], C4[i + 1][0], u), y, lerp(C4[i][1], C4[i + 1][1], u)]); } P.push([x0, y, -z]); return P; }
const v3s = P => P.map(p => V(p[0], p[1], p[2]));
let flKey = '';
function flSync() {
  curFlight(); const d = DI, k = [S.heli, S.cls, S.site, S.cat, S.gap, S.curve, S.night, S.lay, S.ov, S.rwy].join('|'); if (k === flKey) return; flKey = k;
  for (const n of KEYS) { const g = FLA[n]; for (const c of g.children.slice()) { g.remove(c); c.geometry.dispose(); const i = lineMats.indexOf(c.material); if (i >= 0) lineMats.splice(i, 1); c.material.dispose(); } g.visible = has(n); }
  const add = (n, geo, a, grid) => { const m = new T.Mesh(geo, flMat(K[n], a, grid)); m.renderOrder = 3; m.raycast = () => {}; FLA[n].add(m); }, line = (n, L, w) => { const m = tubes(w || 3); m.renderOrder = 4; m.raycast = () => {}; tubeGeo(L.map(l => Object.assign({ c: K[n] }, l)), m.geometry); FLA[n].add(m); };
  const o = sfOpt(), [px, pz] = padXZ(), at0 = P => P.map(p => [p[0] + px, p[1], p[2] + pz]);
  if (has('fato')) { const U = umriss(d, 0, 0.1); add('fato', band(U.map(() => [d.lang ? (d.len - d.fato) / 2 : 0, 0.1, 0]), U), 0.3); line('fato', [{ p: v3s(U), closed: false }]); }
  if (has('sa')) { const A = umriss(d, 0, 0.09), B = umriss(d, d.sa, 0.09); add('sa', band(A, B), 0.42); line('sa', [{ p: v3s(B) }]); }
  if (has('tlof')) { const U = at0(ringP(d.tlof / 2, 0.14)); add('tlof', band(U.map(() => [px, 0.14, pz]), U), 0.34); line('tlof', [{ p: v3s(U) }]); }
  if (has('side')) for (const s of [-1, 1]) {      // 45° von der Kante der Sicherheitsfläche bis 10 m weit
    const P = []; if (d.lang) for (let i = 0; i <= 10; i++) P.push([lerp(d.x0, d.x1, i / 10), s * d.hw, 0, s]); else for (let i = 0; i <= 24; i++) { const a = (s > 0 ? 40 : 220) * DEG + i / 24 * 100 * DEG; P.push([Math.cos(a) * d.hw, Math.sin(a) * d.hw, Math.cos(a), Math.sin(a)]); }
    const A = P.map(p => [p[0], 0.1, p[1]]), B = P.map(p => [p[0] + p[2] * 10, 10, p[1] + p[3] * 10]); add('side', band(A, B), 0.36); line('side', [{ p: v3s(A) }, { p: v3s(B) }, { p: v3s([A[0], B[0]]) }, { p: v3s([A[A.length - 1], B[B.length - 1]]) }], 2.6);
  }
  for (const k of ['app', 'dep']) if (has(k)) {
    const L = CAT[S.cat].L, N = 90, A = [], B = [], sA = []; for (let i = 0; i <= N; i++) { const s = L * Math.pow(i / N, 1.35); sA.push(s); A.push(surfPt(d, k, o, s, -1)); B.push(surfPt(d, k, o, s, 1)); } add(k, band(A, B, sA), 0.27, 100);
    const Q = [{ p: v3s(A) }, { p: v3s(B) }, { p: seg(v3s([A[0]])[0], v3s([B[0]])[0], 6) }, { p: seg(v3s([A[N]])[0], v3s([B[N]])[0], 12) }]; line(k, Q, 3); line(k, [{ p: v3s([...Array(60)].map((_, i) => surfPt(d, k, o, L * i / 59, 0))), dash: Math.round(L / 40), a: 0.9 }], 2);
  }
  if (has('trans')) for (const s of [-1, 1]) {     // 1 : 2 bis 45 m über der FATO, entlang der Sicherheitsfläche und der Anflugfläche
    const A = [], B = []; let sm = 0; while (surfH(S.cat, sm) < 45 && sm < CAT[S.cat].L) sm += 5; const M = 30; for (let i = M; i >= 0; i--) { const u = sm * i / M, p = surfPt(d, 'app', Object.assign({}, o, { curve: false }), u, s), w = (45 - p[1]) * 2; A.push([p[0], p[1] + 0.1, p[2]]); B.push([p[0], 45, p[2] - s * w]); } A.push([d.x1, 0.1, -s * d.hw]); B.push([d.x1, 45, -s * (d.hw + 90)]);
    add('trans', band(A, B, A.map(p => p[0])), 0.24, 50); line('trans', [{ p: v3s(A) }, { p: v3s(B) }, { p: seg(v3s([A[A.length - 1]])[0], v3s([B[B.length - 1]])[0], 8) }], 2.6);
  }
  if (has('stand')) STANDS.forEach(([x, z]) => { const m = P => P.map(p => [p[0] + x, p[1], p[2] + z]), A = m(ringP(d.stand / 2, 0.1)), B = m(ringP(d.stand / 2 + d.prot, 0.1)); add('stand', band(A.map(() => [x, 0.1, z]), A), 0.42); add('stand', band(A, B), 0.2); line('stand', [{ p: v3s(A) }, { p: v3s(B), dash: 40 }]); });
  if (has('taxi')) { const w = d.air / 2, P = []; P.push([0, d.hw, 0, 1]); for (let i = 0; i <= 12; i++) { const a = i / 12 * PI / 2; P.push([9 - 9 * Math.cos(a), ZT - 9 + 9 * Math.sin(a), Math.sin(a), Math.cos(a)]); } P.push([STANDS[0][0] - d.stand / 2, ZT, 1, 0]);
    const A = P.map(([x, z, a, b]) => { const e = Math.min(w, 60); return [x + b * -e * -1, 0.08, z - a * e]; }), B = P.map(([x, z, a, b]) => [x - b * w, 0.08, z + a * w]); for (const p of A) { p[2] = Math.max(p[2], d.hw); } add('taxi', band(A, B), 0.24); line('taxi', [{ p: v3s(B) }, { p: v3s(P.map(([x, z]) => [x, 0.12, z])), dash: 26 }], 2.6); }
  if (has('rwy') && S.rwy) { const z0 = -d.fato / 2, z1 = z0 - sepRwy(HELI[S.heli].m * 1000); line('rwy', [{ p: v3s([[0, 1.2, z0], [0, 1.2, z1]]), c: K.stand }, { p: v3s([[-3, 1.2, z0], [3, 1.2, z0]]), c: K.stand }, { p: v3s([[-3, 1.2, z1], [3, 1.2, z1]]), c: K.stand }], 4); }
  if (has('d')) { const h = S.kind === 'stand' ? STANDS[0] : [0, 0], y = 0.35, z = h[1] + d.RD / 2 + 1.6, a = h[0] - d.D / 2, b = h[0] + d.D / 2; line('d', [{ p: v3s([[a, y, z], [b, y, z]]), c: '#ffffff' }, ...[a, b].map(x => ({ p: v3s([[x, y, z - 1.4], [x, y, z + 1.2]]), c: '#ffffff' })), { p: v3s([...Array(49)].map((_, i) => [h[0] + Math.cos(i / 48 * TAU) * d.D / 2, y, h[1] + Math.sin(i / 48 * TAU) * d.D / 2])), c: '#ffffff', dash: 24, a: 0.85 }], 3.4); }
  BODU.uRwy.value = S.rwy ? -d.fato / 2 - sepRwy(HELI[S.heli].m * 1000) - 15 : 0;
}
/* ---------- Hindernis: Linie bis zur Fläche grün, darüber rot ---------- */
const OBL = tubes(5, { depthTest: false }); OBL.renderOrder = 8; scene.add(OBL); let oblKey = '', OBR = null;
function oblSync() {
  const kd = obKind(), k = [kd, S.x, S.z, S.h, S.heli, S.cat, S.gap, S.curve, S.night, S.cls, S.site].join('|'); OBL.visible = !!kd && !S.quiz; if (k === oblKey) return; oblKey = k; if (!kd) { OBR = null; return; }
  const r = OBR = checkObst(DI, sfOpt(), S.x, S.z, S.h), g = groundY(), L = []; if (r.zone) { const f = r.zone === 'sa' ? g : Math.max(g, r.free); if (S.h > f) L.push({ p: [V(S.x, f, S.z), V(S.x, S.h, S.z)], c: '#ff2a3c' }); if (f > g) L.push({ p: [V(S.x, g, S.z), V(S.x, Math.min(f, S.h), S.z)], c: '#25c25f' }); if (r.zone !== 'sa') L.push({ p: v3s([...Array(33)].map((_, i) => [S.x + Math.cos(i / 32 * TAU) * 7, r.free, S.z + Math.sin(i / 32 * TAU) * 7])), c: '#ffffff', closed: false }); }
  tubeGeo(L.length ? L : [{ p: [V(0, -90, 0), V(0.1, -90, 0)], c: '#000' }], OBL.geometry);
}
