// Was im Bild gezeichnet wird: Pisten, Anflugwege je Strom, Weg des gewählten Flugzeugs, Warteschleifen, Lote, Abstände auf dem Endanflug,
// Wirbelschleppen als sinkende Bänder und die Nebelschicht über dem Flughafen.
const P3 = (p, ft) => V(p.x, Y(ft), p.z);
for (const [la, lo, h, L, main] of [[47.4702, 8.5505, 137, 3.3, 1], [47.4573, 8.5547, 154, 3.7, 0], [47.4582, 8.5555, 275, 2.5, 0]]) {
  const p = ll(la, lo), y = hY(p.x, p.z) + 0.1, m = mesh(new T.PlaneGeometry(main ? 0.42 : 0.2, L), new T.MeshBasicMaterial({ color: main ? '#20262e' : '#4a525c', polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -30 }), ALP, [p.x, y, p.z], [-Math.PI / 2, 0, -h * DEG]);
  if (main) { const w = mesh(new T.PlaneGeometry(0.05, L * 0.92), new T.MeshBasicMaterial({ color: '#ffffff', polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -60 }), m, [0, 0, 0.02]); w.renderOrder = 1; }
}
/* ---------- Wege ---------- */
const ROUTE = tubes(3), OWNP = tubes(3.4), DROPL = tubes(1.3), GAPL = tubes(3.4), HOLDL = tubes(2.2), WAKL = tubes(5), FINL = tubes(2.2); ROUTE.renderOrder = 10; FINL.renderOrder = 10; HOLDL.renderOrder = 11; OWNP.renderOrder = 12; DROPL.renderOrder = 9; WAKL.renderOrder = 13; GAPL.renderOrder = 14; ALP.add(ROUTE, FINL, OWNP, DROPL, GAPL, HOLDL, WAKL);
// Linien füllen; ein leeres Netz bleibt unsichtbar
const fill = (m, L) => { m.visible = L.length > 0; if (L.length) tubeGeo(L, m.geometry); };
let rK = '', oK = '', hK = '', ox = null;
function drawRoutes() {
  const k = S.meth; if (k === rK) return; rK = k; const L = [];
  for (const s of SK) {
    const st = STREAM[s], dk = deckOf(s, k), pts = e => { const w = pathOf(s, k, e); return w.p.filter((q, i) => w.g[i] > w.j).map((q, i) => P3(q, ftOn(w, w.g[i], HOLD0, dk))); }; L.push({ p: seg(P3(st.s, Math.min(24000, HOLD0 + 318 * (st.L - 2))), P3({ x: lerp(st.f.x, st.s.x, 2 / st.L), z: lerp(st.f.z, st.s.z, 2 / st.L) }, HOLD0), 40), c: SC[s], a: 0.15, a1: 0.75 });
    L.push({ p: pts(1), c: SC[s], a: 0.8 }); for (const e of k === 'pm' ? [0.01, 0.35, 0.7] : [0.001, 0.27, 0.54, 0.8]) { const w = pathOf(s, k, e), p = w.p.filter((q, i) => w.g[i] > w.j - 0.2 && w.g[i] <= w.gT + 0.6).map(q => P3(q, dk - 600)); if (p.length > 1) L.push({ p, c: SC[s], a: 0.6, dash: k === 'pm' ? 16 : 9 }); }
  }
  tubeGeo(L, ROUTE.geometry);
  tubeGeo([{ p: seg(P3(xz(0, 0), gsFt(0)), P3(xz(20, 0), Math.min(gsFt(20), 7700)), 60), c: '#ffffff', a: 0.95 }, ...[4, 10].map(d => ({ p: seg(P3(xz(d, -1.1), gsFt(d)), P3(xz(d, 1.1), gsFt(d)), 8), c: '#ffffff', a: 0.95 }))], FINL.geometry);
}
function drawOwn() {
  const p = focP(), show = p && !['final', 'hold'].includes(S.view), k = show ? [p.id, S.game ? p.a.tb + '|' + p.a.e : plK, Math.floor(S.t / 4)].join() : ''; OWNP.visible = !!show; if (!show || k === oK) { oK = k; return; } oK = k; const L = [];
  if (S.game) { const w = p.a.w; for (let i = p.i; i < w.p.length; i++) L.push(P3(w.p[i], p.a.R.F[i])); } else { const r = p.a.tr; for (let i = 0; i < r.T.length; i++) if (r.T[i] >= S.t && r.P[i] !== 1) L.push(V(r.X[i], Y(r.F[i]), r.Z[i])); }
  fill(OWNP, L.length > 1 ? [{ p: [V(p.x, Y(p.ft), p.z), ...L], c: '#ffe14d', a: 0.95 }] : []);
}
/* ---------- Warteschleifen: eine Rennbahn je besetztem Niveau ---------- */
const racetrack = (s, ft) => { const st = STREAM[s], c = st.crs * DEG, f = { x: Math.sin(c), z: -Math.cos(c) }, r = { x: Math.cos(c), z: Math.sin(c) }, leg = VH / 60, o = []; for (let i = 0; i < 72; i++) { const h = Math.PI * RH, tot = 2 * h + 2 * leg, d = i / 72 * tot; let a, b; if (d < h) { a = Math.sin(d / RH) * RH; b = (1 - Math.cos(d / RH)) * RH; } else if (d < h + leg) { a = h - d; b = 2 * RH; } else if (d < 2 * h + leg) { const q = (d - h - leg) / RH; a = -leg - Math.sin(q) * RH; b = RH * (1 + Math.cos(q)); } else { a = -leg + d - 2 * h - leg; b = 0; } o.push(V(st.f.x + (f.x * a + r.x * b) * NMK, Y(ft), st.f.z + (f.z * a + r.z * b) * NMK)); } return o; };
const holdMid = s => { const L = racetrack(s, HOLD0), c = V(0, 0, 0); L.forEach(p => c.add(p)); return c.multiplyScalar(1 / L.length); };
let STK = { E: [], S: [], W: [] };
function drawHold() {
  STK = { E: [], S: [], W: [] }; if (!S.game) for (const p of FL) if (p.ph === 1) STK[p.st].push(p); const n = s => STK[s].length ? Math.max(...STK[s].map(p => Math.round((p.ft - HOLD0) / 1000))) + 1 : 0, k = S.game ? '' : SK.map(n).join() + S.view; if (k === hK) return; hK = k; const L = [];
  if (!S.game) for (const s of SK) { for (let i = 0; i < Math.max(1, n(s)); i++) L.push({ p: racetrack(s, HOLD0 + 1000 * i), c: SC[s], a: i < n(s) ? 0.95 : 0.4, closed: true }); const f = STREAM[s].f; L.push({ p: seg(V(f.x, hY(f.x, f.z), f.z), V(f.x, Y(HOLD0 + 1000 * Math.max(0, n(s) - 1)), f.z), 6), c: SC[s], a: 0.7 }); }
  fill(HOLDL, L);
}
/* ---------- Abstände, Lote, Wirbelschleppen ---------- */
const GLB = [...Array(7)].map((_, i) => { const l = label('', '', '#3ddc7f', () => GLB[i].p, () => S.gapL && !!GLB[i].p && !near3() && S.view !== 'hold' && (S.view !== 'over' || i < 2 || phone() === false), 1); l.d.classList.add('gap'); return { l, p: null }; });
function drawMarks() {
  const L = [], D = [], W = []; for (const p of FL) if (p.ph < 4 || p.id === S.foc) D.push({ p: seg(p.w.clone(), V(p.x, Math.min(p.w.y, hY(p.x, p.z)), p.z), 2), c: '#ffffff', a: p.id === S.foc ? 0.8 : 0.28 }); fill(DROPL, D);
  GLB.forEach((g, i) => {
    const q = S.gapL && GP[i]; if (!q || q.a.g > 16) { g.p = null; return; } const bad = q.nm < q.req - 0.1 && !q.tb, up = 0.55, a = q.a.w.clone().add(V(0, up, 0)), b = q.b.w.clone().add(V(0, up, 0)), c = bad ? COL.bad : q.nm > q.req + 1.5 ? COL.warn : COL.ok; L.push({ p: seg(a, b, 20), c, a: 1 }, { p: [q.a.w, a], c, a: 1 }, { p: [q.b.w, b], c, a: 1 }); g.p = a.lerp(b, 0.5); setLabel(g.l, f1(q.nm) + ' NM', ''); if (g.l.k !== c) { g.l.k = c; g.l.d.style.setProperty('--c', c); }
  });
  fill(GAPL, L); WAKL.visible = S.wake;
  if (S.wake) { for (const p of FL) { const c = TYPES[p.ty].cat; if (p.ph !== 4 || (c !== 'H' && c !== 'J')) continue; const Lm = c === 'J' ? 7 : 5; for (const s of [-1, 1]) { const o = []; for (let i = 0; i <= 40; i++) { const d = p.g + Lm * i / 40, q = xz(d, s * (0.07 + 0.1 * i / 40) * p.sc / 40); if (d > 18) break; o.push(V(q.x, Math.max(hY(q.x, q.z) + 0.05, Y(gsFt(d) - 650 * Math.min(1, i / 22))), q.z)); } if (o.length > 1) W.push({ p: o, c: c === 'J' ? '#ff4fa0' : '#ff9d2e', a: 0.95, a1: 0.05 }); } } fill(WAKL, W); }
}
/* ---------- Nebel: niedrige Volumenwolke über dem Flughafen (Dejan: Wolken nie aus Kugeln) ---------- */
const FOG = (() => {
  const U = { uOp: { value: 0.93 }, uDark: { value: 0 }, uSun: { value: SUN.clone() } }; let W = null, tried = false; const inv = new T.Matrix4(), cp = V(0, 0, 0);
  function build() {
    tried = true; const R = rng(411), L = [], y0 = Y(1350); for (let i = 0; i < 130; i++) { const u = -7 + 21 * R(), v = (R() - 0.5) * 15, p = xz(u, v), e = Math.hypot((u - 3.5) / 11, v / 8); if (e > 1) continue; const r = 3.4 + 2.6 * R(); L.push([p.x, y0 + 0.12, p.z, r * 1.3, 0.62 - 0.25 * e, r, 0.7, 0]); }
    try { W = makeVolumenWolke(T, L, { renderer, uniforms: U, steps: COARSE ? 40 : 64, res: 72, density: 3.2, noise: 0.07 }); } catch (e) { console.warn(e); } if (!W) return; W.mesh.renderOrder = 8; ALP.add(W.mesh);
    W.mesh.onBeforeRender = (r, s, cam) => { const m = W.mesh; m.geometry.computeBoundingBox(); inv.copy(m.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv); m.material.side = m.geometry.boundingBox.clone().expandByScalar(0.05).containsPoint(cp) ? T.BackSide : T.FrontSide; };
  }
  return { step() { if (S.fog && !tried) build(); if (W) W.mesh.visible = S.fog; } };
})();
