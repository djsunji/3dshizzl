// Im Raum gezeichnet: die beiden Wege am Boden, der geflogene Weg mit Vorhang, der Netto-Flugweg, die Hinderniszone nach CAT.POL.A.210,
// das entscheidende Hindernis und der Abzweigpunkt.
const flat = (c, a, o) => new T.MeshBasicMaterial(Object.assign({ color: new T.Color(c), transparent: true, opacity: a, depthWrite: false, side: T.DoubleSide }, o));
const bandMat = (op, o) => new T.MeshBasicMaterial(Object.assign({ vertexColors: true, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide }, o));
const mkWay = () => { const d = tubes(4.4), r = tubes(2.4), c = new T.Mesh(new T.BufferGeometry(), bandMat(0.16)); d.renderOrder = 8; r.renderOrder = 7; c.renderOrder = 3; c.frustumCulled = false; c.raycast = () => {}; scene.add(d, r, c); return { d, r, c, T: [], K: [] }; };
const PO = mkWay(), PG = mkWay(), c3 = new T.Color();
// Farbe des Weges: beide Triebwerke hell, danach die Farbe des Weges; rot, wo der Netto-Flugweg zu tief ist
const badAt = (F, t) => { const L = F.C && F.C.L; if (!L || !L.length) return false; const i = Math.round((t - L[0].t) / (DT * 4)); return i >= 0 && i < L.length && L[i].c < 0 && L[i].D > 2.6; };
const wayCol = (r, F) => (r.eng > 1 ? CTWO : F !== U && badAt(F, r.t) ? CBAD : r.rt === 'eo' ? CEO : CSID);
function buildWay(W, F, col) {
  const L = [], cp = [], cc = [], S_ = F.S; let cur = null, prev = null, idx = 0; W.T = []; W.K = [];
  for (let i = 0; i < S_.length; i++) { const r = S_[i]; if (prev) { const d = Math.hypot(r.x - prev.x, r.z - prev.z); if (d < 0.09 && i < S_.length - 1) continue; }
    const p = V(r.x, Y(r.ft) + GH, r.z), c = col || wayCol(r, F); if (prev && p.distanceTo(prev) < 1e-4) continue; if (!cur || cur.c !== c) { cur = { p: prev ? [prev.clone(), p] : [p], c, a: 1 }; if (prev) idx++; L.push(cur); } else { cur.p.push(p); idx++; }
    if (prev) { c3.set(c); const g0 = landY(prev.x, prev.z), g1 = landY(p.x, p.z); for (const v of [[prev.x, prev.y, prev.z], [p.x, p.y, p.z], [p.x, g1, p.z], [prev.x, prev.y, prev.z], [p.x, g1, p.z], [prev.x, g0, prev.z]]) { cp.push(...v); cc.push(c3.r, c3.g, c3.b); } }
    W.T.push(r.t); W.K.push(idx); prev = p; }
  const ok = L.filter(l => l.p.length > 1); tubeGeo(ok, W.d.geometry); tubeGeo(ok.map(l => ({ p: l.p, c: l.c, a: 0.75 })), W.r.geometry);
  W.c.geometry.dispose(); const g = W.c.geometry = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(cp, 3)); g.setAttribute('color', new T.Float32BufferAttribute(cc, 3));
}
let wayN = '', wayT = 0;
function drawWays(now) {
  const k = U ? 'u' + U.n + '|' + Math.floor(U.S.length / 10) : String(FL_N); if (k !== wayN && (!U || now - wayT > 300 || wayT > now || wayN.split('|')[0] !== k.split('|')[0])) { wayN = k; wayT = now; if (U) { if (U.S.length > 1) buildWay(PO, U, null); } else { buildWay(PO, FL, null); if (FG) buildWay(PG, FG, CGO); } }
  const vis = !S.quiz && !inCab(S.view) && S.path && S.view !== 'rwy'; for (const [W, on] of [[PO, vis], [PG, vis && !!FG && !U]]) {
    W.d.visible = on; W.c.visible = on && S.view !== 'chase' && S.view !== 'top'; W.r.visible = on && !U && S.view !== 'chase'; if (!on) continue; let lo = 0, hi = W.T.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (W.T[m] <= S.t) lo = m; else hi = m - 1; }
    const n = W.K[lo] || 0; W.d.geometry.setDrawRange(0, n * SIDES * 6); W.c.geometry.setDrawRange(0, n * 6); }
}
/* ---------- Beide Wege am Boden, wie auf der Karte: SID blau, Engine-Out-Weg gelb ---------- */
const planOf = k => fly(Object.assign({}, BASE, k === 'sid' ? { fail: 99, rt: 'sid' } : { fail: 0, rt: 'eo' }));
const LINES = group(scene), LDK = tubes(7), LSID = tubes(3.6), LEO = tubes(3.6); LSID.renderOrder = LEO.renderOrder = 4; LINES.add(LDK, LSID, LEO); LDK.renderOrder = 3;
{ const mk = (F, u0) => { const p = []; let l = null; for (const r of F.S) { if (along(r.x, r.z) < u0) continue; if (l && Math.hypot(r.x - l.x, r.z - l.z) < 0.1) continue; l = r; let h = 0; for (const [a, b] of [[0, 0], [0.05, 0], [-0.05, 0], [0, 0.05], [0, -0.05]]) h = Math.max(h, landY(r.x + a, r.z + b)); p.push(V(r.x, h + 0.035, r.z)); } return p; };
  const a = mk(planOf('sid'), DEV.u), b = mk(planOf('eo'), 2.2); tubeGeo([{ p: a, c: CSID, a: 1, dash: 44 }], LSID.geometry); tubeGeo([{ p: b, c: CEO, a: 1, dash: 74 }], LEO.geometry); tubeGeo([{ p: a, c: '#07101f', a: 0.4 }, { p: b, c: '#07101f', a: 0.4 }], LDK.geometry); }
/* ---------- Hinderniszone: Band am Boden, grün frei, rot zu nah; Linien an den Rändern; Netto-Flugweg ---------- */
const ZONE = group(scene), ZB = new T.Mesh(new T.BufferGeometry(), bandMat(0.42)), ZL = tubes(1.8), NETL = tubes(2.6), OBST = tubes(3); ZB.renderOrder = 3; ZL.renderOrder = 4; NETL.renderOrder = 8; OBST.renderOrder = 9; ZB.frustumCulled = false; ZB.raycast = () => {}; ZONE.add(ZB, ZL); scene.add(NETL, OBST);
let zoneN = -1;
function buildZone() {
  const L = FL.C.L, P = [], K = [], ed = [[], []]; zoneN = FL_N; if (!L.length) { ZB.geometry.dispose(); ZB.geometry = new T.BufferGeometry(); tubeGeo([], ZL.geometry); tubeGeo([], NETL.geometry); tubeGeo([], OBST.geometry); return; }
  const NQ = 10, rowOf = q => { const d = dirT(q.trk), R = []; for (let j = -NQ; j <= NQ; j++) { const v = q.b * j / NQ, x = q.x - d.z * v, z = q.z + d.x * v; R.push([x, landY(x, z) + 0.018, z]); } return R; }; let pr = null;
  for (let i = 0; i < L.length; i += 2) { const q = L[i], R = rowOf(q); c3.set(q.c < 0 && q.D > 2.6 ? CBAD : COK); if (pr) for (let j = 0; j < 2 * NQ; j++) for (const v of [pr[j], R[j], R[j + 1], pr[j], R[j + 1], pr[j + 1]]) { P.push(...v); K.push(c3.r, c3.g, c3.b); } ed[0].push(V(...R[0])); ed[1].push(V(...R[2 * NQ])); pr = R; }
  ZB.geometry.dispose(); const g = ZB.geometry = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); tubeGeo(ed.map(p => ({ p, c: '#ffffff', a: 0.9 })), ZL.geometry);
  tubeGeo([{ p: L.filter((q, i) => i % 2 === 0 && q.net > 0).map(q => V(q.x, Y(q.net) + GH, q.z)), c: '#ffffff', a: 1, dash: 90 }], NETL.geometry);
  const o = FL.C.at; if (o) { const d = dirT(o.trk), x = o.x - d.z * o.ov, z = o.z + d.x * o.ov, y = Y(o.ob); OBST.userData.p = V(x, y, z); tubeGeo([{ p: seg(V(x, y, z), V(x, Math.max(y + 0.02, Y(o.net)), z), 4), c: o.c < 0 ? CBAD : COK, a: 1 }, { p: seg(V(x, Y(o.net), z), V(o.x, Y(o.net), o.z), 6), c: '#ffffff', a: 0.8 }], OBST.geometry); }
}
/* ---------- Abzweigpunkt: Stab auf der Achse ---------- */
const DEVL = tubes(3), DEVD = mesh(new T.CircleGeometry(0.14, 40), flat(CDEV, 0.55, { depthTest: false }), scene, [DEV.x, landY(DEV.x, DEV.z) + 0.02, DEV.z], [-Math.PI / 2, 0, 0]); DEVL.renderOrder = 8; DEVD.renderOrder = 5; DEVD.raycast = () => {}; scene.add(DEVL);
const DEVH = Y(at(planOf('sid'), planOf('sid').P.dev).ft) + 0.12; tubeGeo([{ p: seg(V(DEV.x, landY(DEV.x, DEV.z), DEV.z), V(DEV.x, DEVH, DEV.z), 30), c: CDEV, a: 1 }], DEVL.geometry);
function drawFields() {
  const out = !S.quiz && !inCab(S.view), w = out && S.view !== 'rwy'; if (zoneN !== FL_N) buildZone(); LINES.visible = out && S.lines && S.view !== 'rwy'; ZONE.visible = w && S.zone && !U; NETL.visible = w && S.net && !U; OBST.visible = w && (S.zone || S.net) && !U && !!FL.C.at && FL.C.at.D > 3; DEVL.visible = DEVD.visible = w && S.dev && S.view !== 'chase'; DEVD.visible = DEVD.visible && !near();
}
