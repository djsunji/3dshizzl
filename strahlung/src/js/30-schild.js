// Reiter Shield: Magnetfeld (Dipol), Bahnen der Teilchen je nach Energie, magnetischer Äquator und Pol, Orte.
const shieldG = new T.Group(); scene.add(shieldG);
const toV = p => V(p[0] * RE, p[1] * RE, p[2] * RE);

/* ---------- Feldlinien: r = L cos²λ ---------- */
const FIELD = (() => {
  const ax = V(...AXIS), e1 = V(0, 1, 0).cross(ax).normalize(), e2 = V(0, 0, 0).crossVectors(ax, e1), L = [];
  for (const [ls, n] of [[1.8, 10], [3, 10], [5, 10], [8.5, 10]]) for (let k = 0; k < n; k++) {
    const a = (k + (ls === 3 || ls === 8.5 ? 0.5 : 0)) / n * TAU, er = e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2, Math.sin(a)), l0 = Math.acos(Math.sqrt(1 / ls)), p = [];
    for (let i = 0; i <= 72; i++) { const la = -l0 + 2 * l0 * i / 72, r = ls * Math.cos(la) ** 2 * RE; p.push(er.clone().multiplyScalar(r * Math.cos(la)).addScaledVector(ax, r * Math.sin(la))); }
    L.push({ p, c: '#5b9dff', w: ls > 4 ? 1.3 : 1.6 });
  }
  const m = lineMesh(L, { op: 0.34 }); m.tagP = L.filter((_, i) => i >= 10 && i < 20).map(l => l.p[44]).sort((a, b) => a.dot(e1) - b.dot(e1)); return m;
})();
// magnetischer Äquator (geomagnetische Breite 0) und geomagnetischer Nordpol
const MEQ = [...Array(181)].map((_, i) => { const lo = -180 + i * 2; let a = -40, b = 40; for (let k = 0; k < 30; k++) { const m = (a + b) / 2; if (mag([m, lo]).lat > 0) b = m; else a = m; } return [(a + b) / 2, lo]; });
const meqLine = lineMesh([{ p: MEQ.map(ll => posOf(ll, 6000)), c: '#ffffff', w: 2 }], { op: 0.85 });

/* ---------- Teilchen ---------- */
// Für zufällige Punkte der Erde wird rückwärts gerechnet: kommt ein Teilchen dieser Steifigkeit senkrecht bis hierher? Dazu Bahnen von aussen, die abgelenkt werden.
const LOOP = 9, TRK = {};
function tracks(R) {
  if (TRK[R]) return TRK[R];
  let s = 77 + R; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, segs = [], dots = [], sph = () => { const u = r() * 2 - 1, a = r() * TAU, q = Math.sqrt(1 - u * u); return [q * Math.cos(a), u, q * Math.sin(a)]; };
  const add = (P, t0, c, k) => { let t = t0; for (let i = 1; i < P.length; i++) { const a = toV(P[i - 1]), b = toV(P[i]), dt = a.distanceTo(b) / 26; segs.push([a.x, a.y, a.z, b.x, b.y, b.z, t, t + dt, c, 2.1, k]); t += dt; } return t; };
  let hit = 0, shut = 0;
  for (let i = 0; i < 110; i++) {
    const v = sph(), tr = trace(R, v.map(x => x * 1.004), v, { sg: -1 });
    if (tr.out) { hit++; const T0 = r() * LOOP, t = add(tr.P.slice().reverse(), T0, '#ffb340', r()); dots.push({ p: toV(v).multiplyScalar(1.004), t }); } else shut++;
  }
  let def = 0;
  for (let i = 0; i < 90 && def < 46; i++) {
    const d = sph(), a = sph(), k = dot(a, d), q = [a[0] - k * d[0], a[1] - k * d[1], a[2] - k * d[2]], n = Math.hypot(...q), b = (0.6 + r() * 3.6) / n;
    const tr = trace(R, [0, 1, 2].map(j => -d[j] * 11 + q[j] * b), d, {});
    if (tr.out) { def++; add(tr.P, r() * LOOP, '#7aa7ff', r()); }
  }
  const m = segMesh(segs, { loop: LOOP, fade: 0.75, min: 0.035 }); shieldG.add(m);
  // Auftreffpunkte: leuchten auf, wenn das Teilchen ankommt
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(dots.flatMap(d => d.p.toArray())), 3)); g.setAttribute('aT', new T.BufferAttribute(new Float32Array(dots.map(d => d.t)), 1));
  const U = { uT: m.U.uT, uD: { value: Math.min(2, devicePixelRatio || 1) } }, pt = new T.Points(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `attribute float aT; uniform float uT; uniform float uD; varying float vA; void main(){ float a = mod(uT - aT, ${LOOP}.0); vA = 0.55 + 1.2 * exp(-a / 0.5); gl_PointSize = (6.0 + 12.0 * exp(-a / 0.4)) * uD; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: 'varying float vA; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard; gl_FragColor = vec4(1.0, 0.80, 0.45, min(1.0, vA * pow(1.0 - r, 1.4) * 1.6)); }' }));
  pt.frustumCulled = false; pt.renderOrder = 7; shieldG.add(pt);
  return (TRK[R] = { m, pt, hit, shut, share: hit / (hit + shut) });
}
let shieldT = 0;
function placeShield(dt) {
  const on = S.mode === 'shield'; FIELD.visible = on && S.field; meqLine.visible = on && S.map; shieldT += dt;
  if (on && S.parts) tracks(S.rig);
  for (const k in TRK) { const v = on && S.parts && +k === S.rig; TRK[k].m.visible = TRK[k].pt.visible = v; TRK[k].m.U.uT.value = shieldT; TRK[k].m.U.uKeep.value = 1 - 0.45 * S.sun; }
}

/* ---------- Dosiskarte ---------- */
// Höhe und Zustand je Reiter; im Sturm kommt der Anteil der Sonne dazu
function mapDose(rc) {
  if (S.mode === 'storm') { const st = curSt; return S.sub === 'days' ? gcr(37000, rc, S.sun) * forbush(S.day) + (S.day < 0.4 ? sep(37000, rc, S.day * 24) : 0) : gcr(37000, rc, S.sun) + sep(37000, rc, st ? st.h - FLARE() : 0); }
  if (S.mode === 'flight') return gcr(S.ffl * 100, rc, S.sun);
  return gcr(S.fl * 100, rc, S.sun);
}
function placeMap() { for (let i = 0; i < 18; i++) earthU.uD.value[i] = mapDose(i); const w = S.mode === 'shield' ? (S.map ? 1 : 0) : S.mode === 'storm' ? (S.view === 'chase' ? 0.5 : 0.9) : S.mode === 'flight' ? (S.view === 'chase' ? 0.4 : 0.8) : 0; earthU.uMap.value += (w - earthU.uMap.value) * 0.2; }

/* ---------- Schilder ---------- */
const inS = () => S.mode === 'shield';
for (const k in PLACES) { const p = PLACES[k]; p.p = posOf(p.ll, 9000); p.lb = mkLabel(p.n, 'ap', () => p.p, { pr: k === 'ZRH' ? 2 : 3, show: () => inS() && S.map && (S.view !== 'all' || k === S.place), act: 'place:' + k }); }
const poleLb = mkLabel('Geomagnetic pole', 'tag', () => posOf(GMP, 30000), { pr: 1, c: '#5b9dff', show: () => inS() });
const eqLb = mkLabel('Magnetic equator', 'tag', () => posOf(MEQ[S.view === 'india' ? 128 : 66], 9000), { pr: 1, c: '#ffffff', show: () => inS() && S.map });
const fieldLb = mkLabel('Magnetic field lines', 'tag', () => FIELD.tagP.slice().sort((a, b) => a.clone().project(camera).x - b.clone().project(camera).x)[0], { pr: 2, c: '#5b9dff', show: () => inS() && S.field && S.view === 'all' });
const dotG = new T.BufferGeometry().setFromPoints(Object.values(PLACES).map(p => p.p));
const placeDots = new T.Points(dotG, new T.ShaderMaterial({ uniforms: { uD: { value: Math.min(2, devicePixelRatio || 1) } }, transparent: true, depthWrite: false, vertexShader: 'uniform float uD; void main(){ gl_PointSize = 9.0 * uD; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard; gl_FragColor = vec4(mix(vec3(1.0), vec3(0.04, 0.09, 0.2), smoothstep(0.6, 0.72, r)), 1.0); }' }));
placeDots.renderOrder = 8; scene.add(placeDots);
function updPlaces() { placeDots.visible = inS() && S.map; for (const k in PLACES) { const p = PLACES[k], rc = rcOf(p.ll), d = mapDose(rc); setLabel(p.lb, `${p.n} ${fD(d)}<small>µSv/h · cut-off ${f1(rc)} GV</small>`, doseHex(d)); } }
