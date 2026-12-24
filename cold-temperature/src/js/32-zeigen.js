// Was die Lektion zeigt: veröffentlichte Mindesthöhen (blaue Platten), wo man in Wahrheit fliegt (rot bis grün), der Hügel, die 3°-Bahn und
// die gebogene Baro-Bahn, die MSA und die beiden Luftsäulen. S.show nennt die sichtbaren Gruppen; was von der Temperatur abhängt, wird neu gebaut.
const SG = {}, sgrp = k => SG[k] = group(scene);
const flat = (c, op) => new T.MeshBasicMaterial({ color: new T.Color(c), transparent: true, opacity: op, side: T.DoubleSide, depthWrite: false });
const P3 = (p, ft) => V(p.x, Y(ft), p.z), onG = (p, h) => V(p.x, hAt(p.x, p.z) + (h || 0.03), p.z);
const fine = (a, b, st) => seg(a, b, Math.max(2, Math.ceil(a.distanceTo(b) / (st || 0.25))));
const range = (a, b, n) => [...Array(n + 1)].map((_, i) => a + (b - a) * i / n);
function stripGeo(g, A, B) { const pos = [], I = []; A.forEach((a, i) => { pos.push(a.x, a.y, a.z, B[i].x, B[i].y, B[i].z); if (i) { const n = i * 2; I.push(n - 2, n - 1, n, n, n - 1, n + 1); } }); g.dispose(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(I); g.computeBoundingSphere(); }
const strip = (mat, par, ord) => { const m = mesh(new T.BufferGeometry(), mat, par); m.renderOrder = ord || 5; m.frustumCulled = false; m.raycast = () => {}; return m; };
const tb = (w, par, ord) => { const m = tubes(w); m.renderOrder = ord || 7; par.add(m); return m; };
const dyn = [];                                                             // f(): neu bauen, wenn sich Temperatur oder Korrektur ändert
const addOf = f => S.adds ? (S.adds[f.k] || 0) : S.corr ? addFor(f.ft, S.tv) : 0;
const realOf = f => trueFt(f.ft + addOf(f), S.tv, S.inv);

/* ---------- Mindesthöhen: veröffentlicht und wahr ---------- */
{
  const g = sgrp('pub'), r = sgrp('real'), E = f => [Math.min(f.a, 14.4), f.b], edge = (f, ft) => { const [a, b] = E(f), X = range(a, b, 16); return [X.map(s => P3(along(s, -HALF), ft)), X.map(s => P3(along(s, HALF), ft))]; };
  for (const f of FX.slice(0, 4)) {
    const [A, B] = edge(f, f.ft); stripGeo(strip(flat(BLU, 0.17), g, 5).geometry, A, B); tubeGeo([{ p: [...A, ...B.slice().reverse()], c: BLU, closed: true }], tb(2, g).geometry);
    const m = strip(flat(RED, 0.3), r, 5), w = strip(flat(RED, 0.2), r, 5), w2 = strip(flat(RED, 0.2), r, 5), l = tb(2.6, r), a = (f.a + f.b) / 2;
    dyn.push(() => { const ft = realOf(f), d = f.ft - ft, c = Math.abs(d) < 14 ? GRN : ft - topMax(f) < f.moc * 0.45 ? RED : d < 0 ? GRN : AMB, [C, D] = edge(f, ft); for (const q of [m, w, w2]) q.material.color.set(c); stripGeo(m.geometry, C, D); stripGeo(w.geometry, A, C); stripGeo(w2.geometry, B, D); tubeGeo([{ p: [...C, ...D.slice().reverse()], c, closed: true }], l.geometry); });
  }
}
const _tm = {}; function topMax(f) { return _tm[f.k] || (_tm[f.k] = peakIn(f.b, Math.min(f.a, 14.4)).ft); }

/* ---------- Der Hügel vor TINDE ---------- */
const HP = V(HILL.x, Y(HILL.ft), HILL.z);
{
  const g = sgrp('hill'), c = mesh(new T.ConeGeometry(0.07, 0.16, 4), new T.MeshBasicMaterial({ color: RED }), g, [HP.x, HP.y + 0.05, HP.z]); c.rotation.x = Math.PI; c.renderOrder = 6; c.visible = false; const l = tb(5, g, 9);
  dyn.push(() => { const ft = realOf(FXK.sdf), y = Y(ft), u = V(0.16, 0, 0), a = V(HP.x, y, HP.z), col = ft - HILL.ft < 110 ? RED : ft - HILL.ft < 235 ? AMB : GRN; tubeGeo([{ p: seg(HP, a, 6), c: col }, { p: seg(a.clone().sub(u), a.clone().add(u), 4), c: col }, { p: seg(HP.clone().sub(u), HP.clone().add(u), 4), c: col }], l.geometry); });
}

/* ---------- 3°-Bahn im Raum (ILS, Funk) und die Bahn nach Höhenmesser (Baro-VNAV) ---------- */
{
  const X = range(6.9, 0, 40), g = sgrp('gp'), w = s => 0.05 + s * 0.045, m = strip(flat(GRN, 0.3), g); stripGeo(m.geometry, X.map(s => P3(along(s, -w(s)), gpAlt(s))), X.map(s => P3(along(s, w(s)), gpAlt(s)))); tubeGeo([{ p: X.map(s => P3(along(s), gpAlt(s))), c: GRN }], tb(3, g).geometry);
  const q = sgrp('bent'), n = strip(flat(RED, 0.3), q), l = tb(3, q); dyn.push(() => { const f = s => trueFt(gpAlt(s), S.comp ? 15 : S.tv, S.inv && !S.comp); n.material.color.set(S.comp ? GRN : RED); stripGeo(n.geometry, X.map(s => P3(along(s, -w(s)), f(s))), X.map(s => P3(along(s, w(s)), f(s)))); tubeGeo([{ p: X.map(s => P3(along(s), f(s))), c: S.comp ? GRN : RED }], l.geometry); });
}

const MSAP = (() => { let w = { ft: 0 }; for (let x = -46; x < 46; x += 0.5) for (let z = -46; z < 46; z += 0.5) { const f = gFt(x, z); if (Math.hypot(x, z) < 46.3 && f > w.ft) w = { ft: f, x, z }; } return w; })();
const msaTrue = () => trueFt(PR.msa + (S.corr ? addFor(PR.msa, S.tv) : 0), S.tv, S.inv);
/* ---------- MSA: Scheibe von 25 NM, veröffentlicht und wahr ---------- */
{
  const g = sgrp('msa'), R = 25 * NM, C = range(0, 360, 90).map(t => ({ x: Math.sin(t * DEG) * R, z: -Math.cos(t * DEG) * R })), O = { x: 0, z: 0 };
  stripGeo(strip(flat(BLU, 0.07), g, 8).geometry, C.map(() => P3(O, PR.msa)), C.map(p => P3(p, PR.msa))); tubeGeo([{ p: C.map(p => P3(p, PR.msa)), c: BLU }], tb(3, g, 9).geometry);
  const m = strip(flat(RED, 0.07), g, 7), l = tb(3, g, 9), w = strip(flat(RED, 0.3), g, 7); dyn.push(() => { const ft = msaTrue(), c = Math.abs(ft - PR.msa) < 20 ? GRN : RED; m.material.color.set(c); w.material.color.set(c); stripGeo(m.geometry, C.map(() => P3(O, ft)), C.map(p => P3(p, ft))); stripGeo(w.geometry, C.map(p => P3(p, PR.msa)), C.map(p => P3(p, ft))); tubeGeo([{ p: C.map(p => P3(p, ft)), c }], l.geometry); });
  // Über dem höchsten Gipfel: zwei kleine Platten und der Abstand dazwischen
  const Q = range(0, 360, 48).map(t => ({ x: MSAP.x + Math.sin(t * DEG) * 1.6, z: MSAP.z - Math.cos(t * DEG) * 1.6 })), plate = (m, l, ft, c) => { m.material.color.set(c); stripGeo(m.geometry, Q.map(() => P3(MSAP, ft)), Q.map(p => P3(p, ft))); tubeGeo([{ p: Q.map(p => P3(p, ft)), c }], l.geometry); };
  plate(strip(flat(BLU, 0.4), g, 10), tb(3, g, 11), PR.msa, BLU); const m2 = strip(flat(RED, 0.4), g, 10), l2 = tb(3.4, g, 11), d2 = tb(5, g, 12);
  dyn.push(() => { const ft = msaTrue(), c = Math.abs(ft - PR.msa) < 20 ? GRN : RED; plate(m2, l2, ft, c); tubeGeo([{ p: seg(P3(MSAP, MSAP.ft), P3(MSAP, ft), 8), c }], d2.geometry); });
}

/* ---------- Zwei Luftsäulen über dem Platz: gleich viele Teilchen, gleich viele hPa, verschieden hoch ---------- */
const COL = (() => {
  const g = sgrp('col'), rad = 0.52, base = PR.el, top = 5000, cs = [{ x: -2.75, z: -0.8, c: '#e88f1f' }, { x: 0.1, z: 0.03, c: '#2f8dff' }], N = 2200, R = rng(77), pts = [];
  for (const [i, o] of cs.entries()) {
    const I = new Float32Array(N), A = new Float32Array(N * 3), se = new Float32Array(N); for (let k = 0; k < N; k++) { const a = R() * TAU, r = rad * 0.96 * Math.sqrt(R()); A[k * 3] = Math.cos(a) * r; A[k * 3 + 2] = Math.sin(a) * r; I[k] = Math.pow(R(), 1.12) * top; se[k] = R() * TAU; }
    const b = new T.BufferGeometry(); b.setAttribute('position', new T.BufferAttribute(A, 3)); b.setAttribute('aS', new T.BufferAttribute(se, 1));
    const u = { uS: { value: 5 }, uT: { value: 0 }, uC: { value: new T.Color(o.c) }, uSp: { value: 1 } }, p = new T.Points(b, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: 'attribute float aS; uniform float uS, uT, uSp; varying float vD; void main(){ vec3 q = position + 0.018 * vec3(sin(uT * 2.1 * uSp + aS * 7.0), sin(uT * 1.7 * uSp + aS * 3.0), cos(uT * 1.9 * uSp + aS * 5.0)); vec4 p = modelViewMatrix * vec4(q, 1.0); vD = -p.z; gl_Position = projectionMatrix * p; gl_PointSize = clamp(uS * 5.0 / -p.z, 2.0, 11.0); }', fragmentShader: 'uniform vec3 uC; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard; gl_FragColor = vec4(mix(uC, vec3(1.0), 0.45 * smoothstep(0.7, 0.0, length(gl_PointCoord - vec2(0.35, 0.35)))), 0.9 * smoothstep(1.0, 0.7, r)); }' }));
    p.position.set(o.x, 0, o.z); p.frustumCulled = false; p.renderOrder = 7; g.add(p);
    const glass = mesh(new T.CylinderGeometry(rad, rad, 1, 48, 1, true), flat(o.c, 0.13), g), cap = mesh(new T.CircleGeometry(rad, 48), flat(o.c, 0.3), g), disc = mesh(new T.CircleGeometry(rad * 1.25, 48), flat(o.c, 0.42), g); cap.rotation.x = disc.rotation.x = -Math.PI / 2; glass.renderOrder = 6; cap.renderOrder = 8; disc.renderOrder = 8; const rings = tb(2.2, g, 9);
    pts.push({ I, A, u, p, glass, cap, disc, rings, o, hot: i === 0 });
  }
  const ring = (o, y, r) => range(0, 360, 48).map(t => V(o.x + Math.sin(t * DEG) * r, y, o.z + Math.cos(t * DEG) * r)), link = tb(3, g, 9);
  const ftOf = (q, I) => base + (q.hot ? I : trueH(I, base, S.tv, S.inv));
  function build() {
    for (const q of pts) {
      const n = 64, L = range(0, top, n).map(I => Y(ftOf(q, I))); for (let k = 0; k < N; k++) { const f = q.I[k] / top * n, i = Math.min(n - 1, f | 0); q.A[k * 3 + 1] = lerp(L[i], L[i + 1], f - i); } q.p.geometry.attributes.position.needsUpdate = true;
      const y0 = L[0], y1 = L[n]; q.glass.scale.y = y1 - y0; q.glass.position.set(q.o.x, (y0 + y1) / 2, q.o.z); q.cap.position.set(q.o.x, y1, q.o.z); const yd = Y(ftOf(q, S.H)); q.disc.position.set(q.o.x, yd, q.o.z); q.y = yd; q.u.uSp.value = q.hot ? 1 : clamp(1 + (S.tv - 15) / 60, 0.2, 1.4);
      if (!q.hot) { const c = S.tv > 15.5 ? '#ef5b3c' : S.tv > 14.5 ? '#e88f1f' : '#2f8dff'; for (const m of [q.glass, q.cap, q.disc]) m.material.color.set(c); q.u.uC.value.set(c); q.c = c; }
      tubeGeo([1000, 2000, 3000, 4000, 5000].map(I => ({ p: ring(q.o, Y(ftOf(q, I)), rad), c: q.hot ? q.o.c : q.c || q.o.c })), q.rings.geometry);
    }
    const [a, b] = pts, c = pts[1].o, d = Math.abs(a.y - b.y) > 0.012; link.visible = d; const e = V(c.x + rad * 1.25, a.y, c.z), f = V(c.x + rad * 1.25, b.y, c.z); tubeGeo([{ p: fine(V(a.o.x + rad * 1.25, a.y, a.o.z), e, 0.1), c: BLU, dash: 22 }, { p: seg(e, f, 4), c: S.tv > 15 ? GRN : RED }], link.geometry);
  }
  dyn.push(build);
  return { pts, build, rad, step(t) { for (const q of pts) q.u.uT.value = t; }, size(h) { for (const q of pts) q.u.uS.value = h / 100; } };
})();

let dynK = ''; function zeigen() { const k = [S.tv.toFixed(2), S.corr, S.inv, S.comp, S.H, S.adds ? JSON.stringify(S.adds) : ''].join(); if (k === dynK) return; dynK = k; dyn.forEach(f => f()); dirty = true; }
const SHOWK = Object.keys(SG);
function visGroups() { const on = new Set(S.show), v = S.view; for (const k of SHOWK) SG[k].visible = k === 'col' ? v === 'col' : k === 'msa' ? v === 'msa' : v !== 'col' && v !== 'msa' && on.has(k) && !(v === 'pilot' && k !== 'gp' && k !== 'bent'); }
