// Szene «Staffelung»: der Luftraum, den anderer Verkehr meidet (ICAO Doc 4444, 15.5.3), Höhen 8-fach. Szene «Steigen»: verlangter und
// erreichter Steigflug nach dem Durchstarten, Höhen 3-fach, damit man den Unterschied sieht. Dazu die Flugwege in der Übersicht.
const SEPG = new T.Group(); scene.add(SEPG); const SX = { x: 36000, z: 1500, k: 8, h: 8000 }, sepY = ft => (SX.h + ft) * FT * SX.k; SEPG.position.set(SX.x, 0, SX.z);
const volM = (c, a) => new T.MeshBasicMaterial({ color: new T.Color(c), transparent: true, opacity: a, depthWrite: false, side: T.DoubleSide, toneMapped: false });
{ const lo = sepY(-3000), hi = sepY(1000), W = 10 * NM, L = 50 * NM, b = new T.Mesh(new T.BoxGeometry(L, hi - lo, 2 * W), volM(C.red, 0.13)); b.position.set(-L / 2, (lo + hi) / 2, 0); b.renderOrder = 5; SEPG.add(b);
  const fr = new T.Mesh(new T.CylinderGeometry(W, W, sepY(3000) - sepY(-5000), 48, 1, false, 0, Math.PI), volM('#f59e0b', 0.13)); fr.position.set(0, (sepY(3000) + sepY(-5000)) / 2, 0); fr.renderOrder = 5; SEPG.add(fr);
  const box = [], e = (a, c, w) => box.push({ p: seg(a, c, 8), c: w || C.red, a: 0.95 }); for (const y of [lo, hi]) { e(V(0, y, -W), V(-L, y, -W)); e(V(0, y, W), V(-L, y, W)); e(V(-L, y, -W), V(-L, y, W)); e(V(0, y, -W), V(0, y, W)); } for (const x of [0, -L]) for (const z of [-W, W]) e(V(x, lo, z), V(x, hi, z));
  for (const y of [sepY(3000), sepY(-5000)]) box.push({ p: [...Array(41)].map((_, i) => { const a = -Math.PI / 2 + Math.PI * i / 40; return V(Math.cos(a) * W, y, Math.sin(a) * W); }), c: '#f59e0b', a: 0.95 }); const t = tubes(2.6); tubeGeo(box, t.geometry); t.renderOrder = 6; SEPG.add(t);
  const tl = tubes(3.4); tubeGeo([{ p: seg(V(0, sepY(0), 0), V(-L, sepY(0), 0), 20), c: '#ffffff', a: 0.9, a1: 0.05 }], tl.geometry); tl.renderOrder = 7; SEPG.add(tl); }
const TRS = { side8: [-5, 8, 0], side12: [-5, 12.5, 0], lv: [-20, 0, 0], ab1: [-20, 0, 1000], b2: [-20, 0, -2000], b3: [-20, 0, -3000], front: [13, 0, 0], far: [-56, 0, 0] };
const trafG = new T.Group(); SEPG.add(trafG); const trafP = new T.Group(); trafG.add(trafP); let trafKey = '', trafObj = null; const drop = tubes(2.4), ring = tubes(3.2); drop.renderOrder = ring.renderOrder = 22; SEPG.add(drop, ring);
function trafInit() { if (trafObj || !A321) return; try { A321.pose({ gear: 0, conf: 0 }); trafObj = bakeStatic(A321.ROOT); trafObj.position.set(0, -3.6, 0); trafP.add(trafObj); trafObj.traverse(o => { o.castShadow = false; o.receiveShadow = false; }); } catch (e) { console.warn(e); } }
const trafPos = () => { const [a, s, d] = TRS[S.tr]; return V(a * NM, sepY(d), s * NM); };
function drawSep() {
  trafInit(); const p = trafPos(), r = JM.sep(...TRS[S.tr]); trafG.position.copy(p); trafP.scale.setScalar(95); if (trafKey === S.tr) return; trafKey = S.tr; const c = r.ok ? C.ok : C.red, a = V(0, sepY(0), 0), m = V(p.x, a.y, p.z);
  const L = [{ p: seg(a, V(p.x, a.y, 0), 6), c, a: 0.95 }]; if (Math.abs(p.z) > 1) L.push({ p: seg(V(p.x, a.y, 0), m, 6), c, a: 0.95 }); if (Math.abs(p.y - a.y) > 1) L.push({ p: seg(m, p, 6), c, a: 0.95 }); tubeGeo(L, drop.geometry);
  tubeGeo([{ p: [...Array(40)].map((_, i) => V(p.x + Math.cos(i / 40 * TAU) * 3300, p.y, p.z + Math.sin(i / 40 * TAU) * 3300)), c, closed: true }], ring.geometry);
}

/* ---------- Steigflug nach dem Durchstarten ---------- */
const CLG = new T.Group(); scene.add(CLG); const CL = { x0: 2500, h0: 150, L: 3500, k: 3 }, clReq = tubes(3.2), clAct = tubes(3.6), clBase = tubes(2); CLG.add(clReq, clAct, clBase); let clKey = '';
const clCfg = () => JM.climb(S.cw, S.cfg, S.hot);
function drawClimb() { const r = clCfg(), k = S.cw + S.cfg + S.hot; if (k === clKey) return; clKey = k; const a = V(CL.x0, CL.h0, 0), e = g => V(CL.x0 + CL.L, CL.h0 + CL.L * CL.k * g / 100, 0); tubeGeo([{ p: seg(a, V(CL.x0 + CL.L, CL.h0, 0), 4), c: '#ffffff', a: 0.75 }, { p: seg(V(CL.x0 + CL.L, CL.h0, 0), e(Math.max(r.need, r.g)), 2), c: '#ffffff', a: 0.75 }], clBase.geometry); tubeGeo([{ p: seg(a, e(r.need), 30), c: '#ffb020', dash: 34 }], clReq.geometry); tubeGeo([{ p: seg(a, e(r.g), 30), c: r.ok ? '#22c55e' : C.red }], clAct.geometry); }

/* ---------- Flugweg in der Übersicht ---------- */
const OV = new T.Group(); scene.add(OV); const pathRest = tubes(2.6), pathDone = tubes(4), pathJet = tubes(6.5); pathRest.renderOrder = 21; pathDone.renderOrder = 22; pathJet.renderOrder = 23; OV.add(pathRest, pathDone, pathJet); let pathLast = -99;
const thin = (tr, t0, t1, f) => { const p = []; let q = null; for (const o of tr) { if (o.t < t0) continue; if (o.t > t1) break; if (f && !f(o)) continue; if (q && Math.hypot(o.x - q.x, o.z - q.z) < 260) continue; q = o; p.push(V(o.x, o.h + 12, o.z)); } return p; };
const HOLDCAP = R => R.c.plan === 'burn' ? R.hold0 + 1500 : 1e12;   // sieben Stunden Warterunden liegen aufeinander: drei genügen
function buildPath(R) { const cap = HOLDCAP(R), p = thin(R.tr, 0, 1e12, o => o.t < cap || o.t > R.done); tubeGeo(p.length > 1 ? [{ p, c: '#ffffff', a: 0.55 }] : [], pathRest.geometry); pathLast = -99; }
function drawDone(R, t) { if (Math.abs(pathLast - t) < 1.2) return; pathLast = t; const cap = HOLDCAP(R), p = thin(R.tr, 0, t, o => o.t < cap || o.t > R.done), s = JM.at(R.tr, t); p.push(V(s.x + 1, s.h + 12, s.z)); tubeGeo(p.length > 1 ? [{ p, c: C.own }] : [], pathDone.geometry); const a = R.e('on'), b = R.e('mlw'); const j = a && t > a.t ? thin(R.tr, a.t, Math.min(t, b ? b.t : t)) : []; tubeGeo(j.length > 1 ? [{ p: j.map(v => v.setY(v.y + 60)), c: '#ff9f1c' }] : [], pathJet.geometry); }
