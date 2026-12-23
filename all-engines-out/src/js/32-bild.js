// Was der Gleitflug braucht, im Raum gezeichnet: Weg mit Vorhang (Farbe je Abschnitt), Reichweite am Boden (vom Wind verschoben), Ringe der
// nötigen Höhe über der Piste, die Marken unterwegs.
const flat = (c, a, o) => new T.MeshBasicMaterial(Object.assign({ color: new T.Color(c), transparent: true, opacity: a, depthWrite: false, side: T.DoubleSide }, o));
const surfY = (x, z) => Math.max(0, landY(x, z));
const mkWay = () => { const d = tubes(4), r = tubes(1.8), c = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.15, depthWrite: false, side: T.DoubleSide })); d.renderOrder = 8; r.renderOrder = 7; c.renderOrder = 3; c.frustumCulled = false; c.raycast = () => {}; scene.add(d, r, c); return { d, r, c, T: [], K: [] }; };
const PO = mkWay(), PG = mkWay();
// Farbe des Weges: was die Besatzung in diesem Abschnitt tut
function wayCol(r, F) {
  if (F === U) return r.ph === 'glide' ? (r.gear > 0.05 ? CGEAR : COK) : '#94a3b8';
  const P = F.P; if (r.t < P.fo) return '#cbd5e1'; if (r.ph !== 'glide') return '#94a3b8'; if (P.gear !== undefined && r.t >= P.gear) return CGEAR; if (P.circ !== undefined && r.t >= P.key && r.t < P.circ) return CLOSE;
  return r.kt > 250 ? CRL : COK;
}
function buildWay(W, F, col) {
  const L = [], cp = [], cc = [], c3 = new T.Color(), S_ = F.S; let cur = null, prev = null, idx = 0; W.T = []; W.K = [];
  for (let i = 0; i < S_.length; i++) { const r = S_[i]; if (prev) { const d = Math.hypot(r.x - prev.x, r.z - prev.z); if (d < (r.ft > 4000 ? 0.28 : r.ft > 1500 ? 0.12 : 0.05) && i < S_.length - 1) continue; }
    const p = V(r.x, Y(r.ft) + GH, r.z), c = col || wayCol(r, F); if (prev && p.distanceTo(prev) < 1e-4) continue; if (!cur || cur.c !== c) { cur = { p: prev ? [prev.clone(), p] : [p], c, a: 1 }; if (prev) idx++; L.push(cur); } else { cur.p.push(p); idx++; }
    if (prev) { c3.set(c); const g0 = surfY(prev.x, prev.z), g1 = surfY(p.x, p.z); for (const v of [[prev.x, prev.y, prev.z], [p.x, p.y, p.z], [p.x, g1, p.z], [prev.x, prev.y, prev.z], [p.x, g1, p.z], [prev.x, g0, prev.z]]) { cp.push(...v); cc.push(c3.r, c3.g, c3.b); } }
    W.T.push(r.t); W.K.push(idx); prev = p; }
  const ok = L.filter(l => l.p.length > 1); tubeGeo(ok, W.d.geometry); tubeGeo(ok.map(l => ({ p: l.p, c: col || '#ffffff', a: 0.42 })), W.r.geometry);
  W.c.geometry.dispose(); const g = W.c.geometry = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(cp, 3)); g.setAttribute('color', new T.Float32BufferAttribute(cc, 3));
}
let wayN = '', wayT = 0;
function drawWays(now) {
  const k = U ? 'u' + U.n + '|' + Math.floor(U.S.length / 10) : String(FL_N); if (k !== wayN && (!U || now - wayT > 300 || wayT > now || wayN.split('|')[0] !== k.split('|')[0])) { wayN = k; wayT = now; if (U) { if (U.S.length > 1) buildWay(PO, U, null); } else { buildWay(PO, FL, null); if (FG) buildWay(PG, FG, CGO); } }
  const vis = !S.quiz && !inCab(S.view) && S.path && S.view !== 'rat' && S.view !== 'rwy'; for (const [W, on] of [[PO, vis], [PG, vis && !!FG && !U]]) {
    W.d.visible = on; W.c.visible = on && S.view !== 'chase' && S.view !== 'top'; W.r.visible = on && !U && S.view !== 'chase'; if (!on) continue; let lo = 0, hi = W.T.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (W.T[m] <= S.t) lo = m; else hi = m - 1; }
    const n = W.K[lo] || 0; W.d.geometry.setDrawRange(0, n * SIDES * 6); W.c.geometry.setDrawRange(0, n * 6); }
}

/* ---------- Reichweite am Boden: Kreis bei Green Dot, um den Wind versetzt ---------- */
const RNG = group(scene), RL_ = tubes(3), RD = new T.Mesh(new T.CircleGeometry(1, 96), flat(COK, 0.07, { depthTest: false })); RD.rotation.x = -Math.PI / 2; RD.renderOrder = -2; RD.raycast = () => {}; RL_.renderOrder = 5; RL_.material.depthTest = false; RNG.add(RL_, RD);
let rngK = '', rngIn = true;
const RW_ = () => RW[S.k === 'dep' ? 15 : 33];
function drawRange() {
  const on = S.ring && !S.quiz && !inCab(S.view) && S.view !== 'rat' && S.ac.ph !== 'roll' && S.ac.ph !== 'wet' && (U || S.t >= FL.P.fo - 0.1); RNG.visible = on; if (!on) return; const a = S.ac, o = U ? U.o : FL.o, r = RW_(), q = reach(o, a.x, a.z, a.ft, r.ft); rngIn = Math.hypot(q.x - r.x, q.z - r.z) < q.r - apprFt(1e9) * 0.8 * FTK * 15; const k = [a.x.toFixed(1), a.z.toFixed(1), a.ft.toFixed(-1 < 0 ? 0 : 0), rngIn].join(); if (k === rngK) return; rngK = k;
  const c = rngIn ? COK : CBAD, P = []; for (let i = 0; i < 120; i++) { const u = i / 120 * TAU, x = q.x + Math.cos(u) * q.r, z = q.z + Math.sin(u) * q.r; P.push(V(x, surfY(x, z) + 0.02, z)); } tubeGeo([{ p: P, c, closed: true, dash: 0 }], RL_.geometry); RD.position.set(q.x, 0.01, q.z); RD.scale.set(Math.max(0.01, q.r), Math.max(0.01, q.r), 1); RD.material.color.set(c); RNG.userData = q;
}

/* ---------- Trichter der nötigen Höhe: Ringe über der Piste ---------- */
const CONE = group(scene), CL_ = tubes(2.4), CM = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: '#8fc1ff', transparent: true, opacity: 0.10, depthWrite: false, side: T.DoubleSide })); CL_.renderOrder = 6; CM.renderOrder = 3; CM.raycast = () => {}; CM.frustumCulled = false; CONE.add(CL_, CM);
const CH_ = [5000, 10000, 20000, 30000]; let coneK = '', CR = [];
function drawCone() {
  const on = S.cone && !S.quiz && !inCab(S.view) && near() === false; CONE.visible = on; if (!on) return; const o = U ? U.o : FL.o, r = RW_(), k = [o.w, o.ws, o.wd, r.id].join(); if (k === coneK) return; coneK = k; CR = CH_.map(h => Object.assign({ h }, ring(o, h, r)));
  const P = [Object.assign({ h: r.ft + APPR_FT }, ring(o, r.ft + APPR_FT + 1, r)), ...CR], pt = (c, i) => { const u = i / 96 * TAU; return V(c.x + Math.cos(u) * c.r, Y(c.h), c.z + Math.sin(u) * c.r); };
  tubeGeo(CR.map(c => ({ p: [...Array(96)].map((_, i) => pt(c, i)), c: '#ffffff', a: 0.85, closed: true })), CL_.geometry); const q = []; for (let j = 0; j < P.length - 1; j++) for (let i = 0; i < 96; i++) for (const v of [pt(P[j], i), pt(P[j + 1], i), pt(P[j + 1], i + 1), pt(P[j], i), pt(P[j + 1], i + 1), pt(P[j], i + 1)]) q.push(v.x, v.y, v.z);
  CM.geometry.dispose(); CM.geometry = new T.BufferGeometry(); CM.geometry.setAttribute('position', new T.Float32BufferAttribute(q, 3));
}
// Achse der Piste und Zielpunkt 750 m hinter der Schwelle, für den Endteil
const AIMP = r => V(r.x + r.d.x * 0.75, Y(rwyFt(r, 0.75)) + 0.002, r.z + r.d.z * 0.75);
const AXIS = tubes(2); AXIS.renderOrder = 6; scene.add(AXIS); let axK = '';
function drawAxis() { const r = RW_(), on = !S.quiz && !inCab(S.view) && S.view !== 'rat' && (U || FL.res.k !== 'sea') && S.view !== 'rwy'; AXIS.visible = on; if (!on || r.id === axK) return; axK = r.id; const p = i => V(r.x - r.d.x * i, surfY(r.x - r.d.x * i, r.z - r.d.z * i) + 0.02, r.z - r.d.z * i); tubeGeo([{ p: [...Array(41)].map((_, i) => p(i * 0.46)), c: '#ffffff', a: 0.9, a1: 0.35, dash: 20 }], AXIS.geometry); }
function drawFields() { drawRange(); drawCone(); drawAxis(); }
