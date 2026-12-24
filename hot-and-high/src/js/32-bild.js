// Im Raum gezeichnet: Rollstrecken auf der Piste, Marken für V1, Abheben, Stillstand und Aufsetzen, Flugwege mit Vorhang, die Neigung der Piste.
const flat = (c, a, o) => new T.MeshBasicMaterial(Object.assign({ color: new T.Color(c), transparent: true, opacity: a, depthWrite: false, side: T.DoubleSide }, o));
const uX = u => (S.rwy === '28' ? RWY.km - u : u);                              // Strecke ab der Startschwelle → Ort auf der Piste ab Schwelle 10
const onRw = (u, side) => { const x = uX(u); return V(RWY.d.x * x - RWY.d.z * side, Y(rwyFt(x)) + 0.002, RWY.d.z * x + RWY.d.x * side); };
/* ---------- Rollstrecken: Linie unter dem Flugzeug, wächst mit ---------- */
const RUNS = [COWN, CGO].map(c => { const m = tubes(5, { depthTest: false }), b = tubes(7.5, { depthTest: false }); b.renderOrder = 5; m.renderOrder = 6; scene.add(b, m); return { m, b, c, k: '' }; });
function drawRun(R, F, r, side) {
  const on = !!F && S.path && S.sc === 'field' && !S.quiz && !inCab(S.view); R.m.visible = R.b.visible = false; if (!on || !r) return;
  const land = S.cs === 'land', a = land ? F.uTd : 0.05, e = land ? F.uStop : F.uStop || F.uLo, u = Math.min(e, r.ph === 'air' ? e : r.u); if (!(u > a + 0.01)) return;
  R.m.visible = R.b.visible = true; const k = [u.toFixed(3), side.toFixed(2), a, S.rwy].join(); if (k === R.k) return; R.k = k; const p = seg(onRw(a, side), onRw(u, side), 8); tubeGeo([{ p, c: R.c, a: 1 }], R.m.geometry); tubeGeo([{ p, c: '#ffffff', a: 0.85 }], R.b.geometry);
}
/* ---------- Marken: Stab in fester Bildhöhe mit Schild ---------- */
const MK = [], MKN = { v1: 'V1', lift: 'Lift-off', stop: 'Stop', td: 'Touchdown', h35: '35 ft' };
for (const [g, c] of [[0, COWN], [1, CGO]]) for (const k of ['v1', 'lift', 'stop', 'td']) {
  const t = tubes(2.6, { depthTest: false }); tubeGeo([{ p: [V(0, 0, 0), V(0, 1, 0)], c, a: 1 }], t.geometry); t.renderOrder = 9; t.visible = false; scene.add(t); const m = { t, g, k, top: V(0, 0, 0), on: false };
  m.l = label(MKN[k], '', c, () => m.top, () => m.on, k === 'v1' ? 3 : 1); MK.push(m);
}
const markU = (F, k) => (k === 'v1' ? (F.P.v1 === undefined || F.o.cs === 'land' ? undefined : at(F, F.P.v1).u) : k === 'lift' ? F.uLo : k === 'stop' ? F.uStop : F.uTd);
function drawMarks() {
  const vis = S.path && S.sc === 'field' && !S.quiz && !inCab(S.view) && S.view !== 'chase' && !S.turn, side = -GOFF * OWN.scale.x;
  for (const m of MK) {
    const F = m.g ? FG : FL, u = F && vis ? markU(F, m.k) : undefined; m.on = m.t.visible = u !== undefined && u > 0.02 && (m.k !== 'v1' || (S.cs !== 'go' && !m.g)); if (!m.on) continue;
    const p = onRw(u, m.g ? side : 0), h = (m.g ? 74 : 44) * PX.k * camera.position.distanceTo(p); m.t.position.copy(p); m.t.scale.set(1, h, 1); m.top.set(p.x, p.y + h, p.z); setLabel(m.l, MKN[m.k], R10(u * 1000) + ' m');
  }
}
/* ---------- Flugwege nach dem Abheben, vor dem Aufsetzen ---------- */
const mkWay = c => { const d = tubes(4.4), r = tubes(2.2), v = new T.Mesh(new T.BufferGeometry(), flat(c, 0.14)); d.renderOrder = 8; r.renderOrder = 7; v.renderOrder = 3; v.frustumCulled = false; v.raycast = () => {}; const G = group(scene); G.add(d, r, v); return { G, d, r, v, c, T: [], K: [] }; };
const PO = mkWay(COWN), PG = mkWay(CGO);
function buildWay(W, F) {
  const P = [], cp = []; W.T = []; let pr = null; for (const r of F.S) { if (r.ph !== 'air' && r.ph !== 'app' && r.ph !== 'flare') continue; const p = V(r.x, Y(r.ft) + GH, r.z); if (pr && p.distanceTo(pr) < 0.05) continue; if (pr) { const g0 = landY(pr.x, pr.z), g1 = landY(p.x, p.z); cp.push(pr.x, pr.y, pr.z, p.x, p.y, p.z, p.x, g1, p.z, pr.x, pr.y, pr.z, p.x, g1, p.z, pr.x, g0, pr.z); } P.push(p); W.T.push(r.t); pr = p; }
  const L = P.length > 1 ? P : []; tubeGeo([{ p: L, c: W.c, a: 1 }], W.d.geometry); tubeGeo([{ p: L, c: W.c, a: 0.55 }], W.r.geometry); W.v.geometry.dispose(); W.v.geometry = new T.BufferGeometry(); W.v.geometry.setAttribute('position', new T.Float32BufferAttribute(cp, 3));
}
let wayN = -1;
function drawWays() {
  if (wayN !== FL_N) { wayN = FL_N; buildWay(PO, FL); if (FG) buildWay(PG, FG); RUNS.forEach(r => { r.k = ''; }); }
  const vis = S.sc === 'field' && !S.quiz && !inCab(S.view) && S.path && S.view !== 'rwy', k = GOFF * OWN.scale.x; PG.G.position.set(RWY.d.z * k, 0, -RWY.d.x * k);
  for (const [W, on] of [[PO, vis], [PG, vis && !!FG]]) { W.G.visible = on; if (!on) continue; W.v.visible = S.view !== 'chase' && S.view !== 'top'; W.r.visible = S.view !== 'chase'; let n = 0; while (n < W.T.length && W.T[n] <= S.t) n++; n = Math.max(0, n - 1); W.d.geometry.setDrawRange(0, n * SIDES * 6); W.v.geometry.setDrawRange(0, n * 6); }
  drawRun(RUNS[0], FL, S.ac, 0); drawRun(RUNS[1], FG, S.gh, -k); drawMarks();
}
/* ---------- Neigung: waagrechte Linie ab dem tiefen Westende und der Höhenunterschied am Ostende ---------- */
const SLP = group(scene); {
  const lo = Y(RWY.ft10) + 0.004, hi = Y(RWY.ft28) + 0.004, z = 0.06, P = (u, y) => V(RWY.d.x * u - RWY.d.z * z, y, RWY.d.z * u + RWY.d.x * z), g = new T.BufferGeometry(), a = P(0, lo), b = P(4, lo), c = P(4, hi);
  g.setAttribute('position', new T.Float32BufferAttribute([a, b, c].flatMap(v => [v.x, v.y, v.z]), 3)); const w = mesh(g, flat(CAMB, 0.5, { depthTest: false }), SLP); w.renderOrder = 5; w.raycast = () => {}; const t = tubes(2.6, { depthTest: false }); t.renderOrder = 6; tubeGeo([{ p: seg(a, b, 40), c: '#ffffff', a: 1, dash: 40 }, { p: [a, c], c: CAMB, a: 1 }, { p: [b, c], c: CAMB, a: 1 }], t.geometry); SLP.add(t);
  SLP.userData.top = c.clone().add(V(0, 0.02, 0)); SLP.visible = false;
}
