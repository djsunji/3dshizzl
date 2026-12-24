// Die A380 aus a380/ mit durchsichtiger Haut, darin die elf Tanks mit echtem Füllstand, Leitungen mit wandernden Lichtpunkten und Pumprichtung.
// Quelle der Maschine: x nach hinten ab der Nase, z links. ROOT dreht sie so, dass sie nach +x fliegt.
let E; try { E = window.makeA380(T, renderer, { srgb: false }); } catch (e) { console.error('A380', e); fail('The aircraft could not be built. Please reload the page.'); throw e; }
renderer.localClippingEnabled = true;
const ACG = new T.Group(), AC = new T.Group(); scene.add(ACG); ACG.add(AC); AC.add(E.ROOT); E.ROOT.position.x = X0; const SRC = E.root;
const P = (X, y, z) => V(X0 - X, y, z), v4 = V(0, 0, 0);
const MATS = new Map(); E.root.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (!MATS.has(m)) MATS.set(m, { op: m.opacity, tr: m.transparent, dw: m.depthWrite, at: m.alphaTest || 0 }); }); });
envHooks.push(t => { for (const m of MATS.keys()) if (m.isMeshStandardMaterial) { m.envMap = t; m.needsUpdate = true; } });
let skinOp = -1; function setSkin(op) { if (op === skinOp) return; skinOp = op; const g = op < 0.999; for (const [m, a] of MATS) { m.transparent = g || a.tr; m.opacity = a.op * op; m.depthWrite = g ? false : a.dw; m.alphaTest = a.at * op; m.needsUpdate = true; } INSIDE.visible = g; }

/* ---------- Tanks ---------- */
const INSIDE = new T.Group(); SRC.add(INSIDE);
const TCOL = { inn: '#ff9a1f', f23: '#ffc02e', mid: '#ff9a1f', f14: '#ffc02e', out: '#ff9a1f', trim: '#e0247a' }, AHEAD = '#2f7df0', BEHIND = '#ff7a1a';
const TANK = {};
function foil(D, s, f, h) { const le = D.le(s), c = D.ch(s), tw = D.tw ? D.tw(s) : 0, hh = c * ((D.cam || 0) * 4 * f * (1 - f) + h * CG.naca(f) * D.tc(s) * 0.84), dx = f * c - 0.25 * c; return D.pt(le + 0.25 * c + dx * Math.cos(tw) + hh * Math.sin(tw), hh * Math.cos(tw) - dx * Math.sin(tw), s); }
for (const t of CG.TK) {
  const D = t.id === 'trim' ? E.HT : E.W, nS = 14, nF = 9, pos = [], idx = [], ribs = [], a = t.s0 + 0.06, b = t.s1 - 0.06;
  for (const sd of [1, -1]) {
    const loop = []; for (let i = 0; i <= nF; i++) loop.push([lerp(CG.F0, CG.F1, i / nF), 1]); for (let i = nF; i >= 0; i--) loop.push([lerp(CG.F0, CG.F1, i / nF), -1]); const n = loop.length, B = pos.length / 3;
    for (let i = 0; i <= nS; i++) { const s = lerp(a, b, i / nS); for (const [f, h] of loop) { const p = foil(D, s, f, h); pos.push(p[0], p[1], p[2] * sd); } }
    for (let i = 0; i < nS; i++) for (let k = 0; k < n; k++) { const p = B + i * n + k, q = B + i * n + (k + 1) % n, r = p + n, u = q + n; if (sd > 0) idx.push(p, q, r, q, u, r); else idx.push(p, r, q, q, r, u); }
    for (const e of [0, nS]) { const o = B + e * n; for (let k = 0; k < nF; k++) { const p = o + k, q = o + k + 1, r = o + n - 1 - k, u = r - 1, f = (e === 0) === (sd > 0); if (f) idx.push(p, r, q, q, r, u); else idx.push(p, q, r, q, u, r); } const L = loop.map((_, k) => V(...pos.slice((o + k) * 3, (o + k) * 3 + 3))); ribs.push({ p: L, c: '#33405a', a: 0.8, closed: true }); }
    for (const [f, h] of [[CG.F0, 1], [CG.F0, -1], [CG.F1, 1], [CG.F1, -1]]) ribs.push({ p: [...Array(nS + 1)].map((_, i) => { const p = foil(D, lerp(a, b, i / nS), f, h); return V(p[0], p[1], p[2] * sd); }), c: '#33405a', a: 0.6 });
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  // Füllstand: Höhe des Spiegels zu jedem Anteil, aus Volumenproben
  const smp = []; let sum = 0; for (let i = 0; i < 40; i++) { const s = lerp(a, b, (i + 0.5) / 40), c = D.ch(s); for (let j = 0; j < 10; j++) { const f = lerp(CG.F0, CG.F1, (j + 0.5) / 10), w = c * c * D.tc(s) * CG.naca(f); for (let k = 0; k < 9; k++) { smp.push([foil(D, s, f, -1 + (k + 0.5) / 4.5)[1], w]); sum += w; } } } smp.sort((x, y) => x[0] - y[0]);
  const lv = []; { let c = 0, i = 0; for (let k = 0; k <= 60; k++) { while (i < smp.length - 1 && c + smp[i][1] < sum * k / 60) { c += smp[i][1]; i++; } lv.push(smp[i][0]); } lv[0] = smp[0][0] - 0.2; lv[60] = smp[smp.length - 1][0] + 0.4; }
  const pl = new T.Plane(V(0, -1, 0), 0), mat = new T.MeshStandardMaterial({ color: new T.Color(TCOL[t.id]), roughness: 0.38, metalness: 0.05, emissive: new T.Color(TCOL[t.id]), emissiveIntensity: 0.32, side: T.DoubleSide, clippingPlanes: [pl] });
  const shell = new T.Mesh(g, new T.MeshStandardMaterial({ color: '#dfe9f5', transparent: true, opacity: 0.2, roughness: 0.4, depthWrite: false })), fuel = new T.Mesh(g, mat), wire = tubes(COARSE ? 1.2 : 1.5); tubeGeo(ribs, wire.geometry); wire.renderOrder = 4; shell.renderOrder = 3; INSIDE.add(fuel, shell, wire);
  const mid = foil(D, (t.s0 + t.s1) / 2, 0.37, 1); TANK[t.id] = { t, pl, mat, lv, fuel, top: P(mid[0], mid[1] + 0.4, mid[2]) };
}
const pLoc = new T.Plane();
function fillTanks(q, x) {
  for (const id of CG.IDS) { const k = TANK[id], f = clamp(q[id] / k.t.cap, 0, 1), i = Math.min(59, Math.floor(f * 60)), y = lerp(k.lv[i], k.lv[i + 1], f * 60 - i); k.fuel.visible = f > 0.002; pLoc.normal.set(0, -1, 0); pLoc.constant = y; k.pl.copy(pLoc).applyMatrix4(SRC.matrixWorld); const c = S.arm ? (k.t.x < x ? AHEAD : BEHIND) : TCOL[id]; if (k.c !== c) { k.c = c; k.mat.color.set(c); k.mat.emissive.set(c); } }
}

/* ---------- Leitungen ---------- */
const onW = (s, f, sd) => { const p = foil(E.W, s, f, -0.5); return V(p[0], p[1], p[2] * sd); }, curve = pts => new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.15).getSpacedPoints(50);
const mS = id => (CG.T[id].s0 + CG.T[id].s1) / 2, HTR = foil(E.HT, 3, 0.4, 0), PIPE = curve([V(29.5, -3.1, 0.5), V(36, -3.5, 0.6), V(46, -3.3, 0.6), V(54, -2.3, 0.6), V(60, -0.6, 0.5), V(64, HTR[1], 0.6), V(HTR[0], HTR[1], 2.4)]);
const JOIN = [1, -1].map(sd => curve([V(29.5, -3.1, 0.5), V(29.2, -3, sd * 2.6), onW(5.4, 0.4, sd)]));
const ENGP = [[14.8, 'f23', 22.35, -3.32], [25.7, 'f14', 30, -2.17]].flatMap(([z, id, x, y]) => [1, -1].map(sd => curve([onW(mS(id), 0.22, sd), onW(z, 0.16, sd), V(x + 5, y + 1.5, sd * z), V(x + 3, y + 0.8, sd * z)])));
const TOFEED = [1, -1].flatMap(sd => [[mS('inn'), mS('f23')], [mS('inn'), mS('f14')], [mS('mid'), mS('f14')], [mS('mid'), mS('f23')]].map(([a, b]) => curve([onW(a, 0.5, sd), onW((a + b) / 2, 0.52, sd), onW(b, 0.5, sd)]))), TOOUT = [1, -1].map(sd => curve([onW(mS('mid'), 0.3, sd), onW(22, 0.3, sd), onW(mS('out'), 0.3, sd)]));
const flows = flowTubes(COARSE ? 5 : 6, 1.2), trimF = flowTubes(COARSE ? 7 : 9, 1.1), base = tubes(COARSE ? 2.4 : 3); for (const m of [base, flows, trimF]) { m.material.depthTest = false; INSIDE.add(m); } base.renderOrder = 29; flows.renderOrder = 30; trimF.renderOrder = 31;
tubeGeo([{ p: PIPE, c: '#8a2a58', a: 0.85 }, ...JOIN.map(p => ({ p, c: '#8a2a58', a: 0.85 }))], base.geometry);
let lineKey = '';
function drawLines(s) {
  const src = s.q.inn > 0.2 ? 'inn' : s.q.mid > 0.2 ? 'mid' : '', la = s.t > 0.5 && s.t < 40 && s.q.out < CG.T.out.cap - 0.1, k = [src, la, s.xf].join(); if (k === lineKey) return; lineKey = k;
  const L = ENGP.map(p => ({ p, c: '#fff0a0', dash: 6 })); if (src) TOFEED.forEach((p, i) => { if ((i % 4 < 2) === (src === 'inn')) L.push({ p, c: '#ffd34a', dash: 5 }); }); if (la) TOOUT.forEach(p => L.push({ p, c: '#42e283', dash: 8 })); tubeGeo(L, flows.geometry);
  const rev = p => s.xf < 0 ? p : p.slice().reverse(), J = s.xf < 0 ? JOIN.map(p => p.slice().reverse()) : JOIN; trimF.visible = !!s.xf; if (s.xf) tubeGeo([{ p: rev(PIPE), c: '#ff5fa8', dash: 14 }, ...J.map(p => ({ p, c: '#ff5fa8', dash: 4 }))], trimF.geometry);
}
let fan = 0; function spin(dt) { fan += dt * 9; E.spin(fan); }

/* ---------- Zweites Flugzeug: A350-900 ohne Trimmtank ---------- erst gebaut, wenn eine Lektion es zeigt */
let B350 = null; const DUO = new T.Group(); DUO.visible = false; ACG.add(DUO);
function show350(on) { if (on && !B350) { B350 = window.makeA359(T, renderer, { srgb: false }); DUO.add(B350.ROOT); B350.ROOT.position.set(36, 1.5, 0); DUO.position.set(-2, 0, 74); if (envRT) B350.root.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.isMeshStandardMaterial) { m.envMap = envRT.texture; m.needsUpdate = true; } }); }); } DUO.visible = on; }
