// Spuren der beiden Flüge (orange = wirklich, blau = erwartet), Vorhang dazwischen, geplanter Weg, Blick voraus und Strecke.
// Alle Punkte in Metern im Rahmen der Welt (y über der Ebene); die Gruppe TRG liegt um WPOS verschoben.
const TRG = group(scene), HIS = { r: [], g: [], last: -9 };
const trR = tubes(5), trG = tubes(5), trP = tubes(3), trA = tubes(5), trRt = tubes(4), GAP = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: '#ff4d3d', transparent: true, opacity: 0.2, side: T.DoubleSide, depthWrite: false }));
GAP.frustumCulled = false; GAP.renderOrder = 2; [trRt, trP, trG, trR, trA].forEach((m, i) => { m.renderOrder = 3 + i * 0.1; }); TRG.add(GAP, trRt, trP, trG, trR, trA);
const yOf = (h, W) => (h - W.elev) * FT + 3.6;
const PT = (s, W) => V(s.x, yOf(s.h, W), s.z);
// Bleiben beide Flüge auf derselben Bahn (nur die Fahrt ist verschieden), steht der Geist daneben: Versatz nach links
let KSC = 1; const offZ = () => SC[fl.id].off ? -58 * KSC : 0, shift_ = L => { const o = offZ(); return o ? L.map(p => V(p.x, p.y, p.z + o)) : L; };
// Marken: kleine Ringe alle 15 s auf dem Blick voraus, rotes Kreuz, wo es den Boden trifft
const MARKS = [...Array(8)].map(() => { const m = mesh(new T.TorusGeometry(1, 0.16, 8, 28), new T.MeshBasicMaterial({ color: '#ffb020' }), TRG); m.visible = false; return m; });
const HITX = (() => { const g = group(TRG), m = new T.MeshBasicMaterial({ color: '#ff2a3c', depthTest: false, transparent: true }); for (const a of [0.785, -0.785]) mesh(new T.BoxGeometry(2.6, 0.36, 0.36), m, g, [0, 0, 0], [0, 0, a]).renderOrder = 9; g.visible = false; return g; })();
let aheadHit = null;
// lange Beine fein teilen: die feste Pixelbreite gilt an jedem Punkt, sonst wird das Band nahe der Kamera riesig
const dense = (P, st) => { const o = [P[0]]; for (let i = 1; i < P.length; i++) { const n = Math.min(500, Math.ceil(P[i].distanceTo(P[i - 1]) / st)); for (let k = 1; k <= n; k++) o.push(P[i - 1].clone().lerp(P[i], k / n)); } return o; };
function resetTrails() {
  HIS.r = []; HIS.g = []; HIS.last = -9; aheadHit = null; const W = fl.W, D = SC[fl.id], tf = D.tf || 1, L = [];
  // ganzer erwarteter Weg im Voraus gerechnet
  if (fl.id !== 'scan' && fl.id !== 'lvl') { const c = newFlight(fl.id, Object.assign({}, fl.o, { clean: 1 }), W.hts), T_ = ({ hdg: 760, wpt: 330, drop: 80, mem: 75, fpa: 190, idle: 80, ra: 90 })[fl.id] || 62; for (let t = 0; t < T_; t += 0.1) { if (Math.round(t * 10) % (10 * tf) === 0) L.push(PT(c.g, W)); stepFlight(c, 0.1); if (c.g.ra < 4 && t > 1) break; } }
  trP.geometry = tubeGeo(L.length > 1 ? [{ p: L, c: GCOL, a: 0.75, dash: Math.min(90, L.length * 0.8) }] : [], trP.geometry);
  const rt = fl.id === 'hdg' ? [V(-60000, yOf(33000, W), 0), V(140000, yOf(33000, W), 0)] : fl.id === 'wpt' ? [V(1500, yOf(9000, W), 0), V(ROZO.x, yOf(9000, W), ROZO.z)] : null, rl = fl.id === 'lvl' ? fl.r.rte.map(p => V(p.x, yOf(6000, W), p.z)) : null;
  trRt.geometry = tubeGeo(rl ? [{ p: dense(rl, 160), c: '#22c55e', a: 0.9 }] : rt ? [{ p: dense(rt, 400), c: '#22c55e', a: 0.9 }] : [], trRt.geometry); updTrails(true);
}
function pushTrail(force) {
  const s = fl.r, g = ghostS(), d = Math.max(20, s.V * 0.16 * (SC[fl.id].tf || 1)); if (!force && HIS.r.length && Math.hypot(s.x - HIS.lx, s.z - HIS.lz) < d) return; HIS.lx = s.x; HIS.lz = s.z;
  HIS.r.push(PT(s, fl.W)); HIS.g.push(PT(g, fl.W)); if (HIS.r.length > 900) { HIS.r.shift(); HIS.g.shift(); }
}
let lastTr = 0;
function updTrails(force) {
  const now = performance.now(); if (!force && now - lastTr < 160) return; lastTr = now; const W = fl.W, gs = ghostOn(), R_ = HIS.r.concat([PT(fl.r, W)]), G_ = shift_(HIS.g.concat([PT(ghostS(), W)]));
  trR.geometry = tubeGeo(R_.length > 1 ? [{ p: R_, c: RCOL, a: 0.35, a1: 1 }] : [], trR.geometry);
  trG.visible = gs; trG.geometry = tubeGeo(gs && G_.length > 1 ? [{ p: G_, c: GCOL, a: 0.35, a1: 1 }] : [], trG.geometry); trP.visible = gs && !S.pic; trRt.visible = S.mode !== 'game' || S.shown;
  const n = R_.length; GAP.visible = gs && n > 1 && !SC[fl.id].off;
  if (GAP.visible) { const p = new Float32Array(n * 6), ix = []; for (let i = 0; i < n; i++) { p.set([R_[i].x, R_[i].y, R_[i].z, G_[i].x, G_[i].y, G_[i].z], i * 6); if (i < n - 1) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } GAP.geometry.dispose(); GAP.geometry = new T.BufferGeometry(); GAP.geometry.setAttribute('position', new T.BufferAttribute(p, 3)); GAP.geometry.setIndex(ix); }
  // Stufe 3: Blick voraus
  const on = projOn(); trA.visible = on; MARKS.forEach(m => { m.visible = false; }); HITX.visible = false; aheadHit = null;
  if (on) { const u = SC[fl.id].tf || 1, q = ahead(fl.r, W, 75 * u, u), P_ = q.P.map(p => V(p[0], yOf(p[1], W), p[2])); trA.geometry = tubeGeo([{ p: P_, c: '#ffb020', a: 1, dash: P_.length * 0.45 }], trA.geometry); aheadHit = q.hit; HIS.ah = [P_[Math.floor(P_.length * 0.6)], q.hit ? P_[P_.length - 1] : P_[Math.floor(P_.length * 0.6)]]; let k = 0; q.P.forEach((p, i) => { if (p[3] && p[3] % (15 * u) === 0 && k < MARKS.length) { const m = MARKS[k++]; m.visible = true; m.position.copy(P_[i]); } }); if (q.hit) { HITX.visible = true; HITX.position.copy(P_[P_.length - 1]); } }
}
// Marken zur Kamera drehen und so gross halten, dass man sie sieht
function sizeMarks() { for (const m of MARKS.concat([HITX])) { if (!m.visible) continue; _w.setFromMatrixPosition(m.matrixWorld); const d = camera.position.distanceTo(_w); m.scale.setScalar(d * (m === HITX ? 0.018 : 0.0085)); m.lookAt(camera.position); } }
