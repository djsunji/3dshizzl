// Ein ganzer Flug im Zeitraffer: Band der Flugphasen über der Landschaft (waagrecht die Zeit, Höhe überhöht), gesperrte Phasen violett,
// eine Störung und der Moment, in dem sie gezeigt wird. Der Zustand kommt aus FLIGHT in 05-rechnen.js, die Warnlogik ist dieselbe.
const PHV = 4, PB = group(scene); PB.visible = false;
const PBP = (t, h) => V((t - FLIGHT.T / 2) * 21, 300 + h * FT * 2.9, 0), INHP = p => (p >= 3 && p <= 5) ? 1 : p === 7 || p === 8 ? 2 : 0;
const PCOL = p => INHP(p) ? (p % 2 ? '#d24be0' : '#b23cc6') : p % 2 ? '#2f7fe6' : '#4aa3f5';
let phT = 0; const phNow = () => FLIGHT.at(phT), PHS = [];
{ const F_ = FLIGHT.P; let a = 0; for (let i = 1; i <= F_.length; i++) if (i === F_.length || F_[i].ph !== F_[a].ph) { PHS.push({ ph: F_[a].ph, t0: F_[a].t, t1: i < F_.length ? F_[i].t : F_[F_.length - 1].t }); a = i; }
  for (const q of PHS) {
    const pts = F_.filter((p, i) => p.t >= q.t0 && p.t <= q.t1 && (i % 4 === 0 || p.t === q.t0 || p.t === q.t1)).map(p => PBP(p.t, p.h)), pos = [], idx = []; pts.forEach((p, i) => { pos.push(p.x, p.y, 0, p.x, 0, 0); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1); } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: lin(PCOL(q.ph)), transparent: true, opacity: 0.42, side: T.DoubleSide, depthWrite: false, toneMapped: false })); m.renderOrder = 2; PB.add(m);
    const l = tubes(9); l.geometry = tubeGeo([{ p: pts, c: PCOL(q.ph) }]); l.renderOrder = 4; PB.add(l); q.mid = pts[Math.floor(pts.length / 2)].clone();
    const e = tubes(2); e.geometry = tubeGeo([{ p: [pts[0], V(pts[0].x, 0, 0)], c: '#ffffff', a: 0.75 }]); e.renderOrder = 3; PB.add(e);
  } }
const mark = (c, r) => { const m = new T.Mesh(new T.OctahedronGeometry(r, 0), new T.MeshBasicMaterial({ color: lin(c), toneMapped: false })); m.renderOrder = 6; PB.add(m); return m; };
const MK0 = mark('#ffb020', 95), MK1 = mark('#ff8a00', 95), HOLD = tubes(6); PB.add(HOLD); HOLD.renderOrder = 5;
const injShow = () => { if (!S.inj) return null; const p = showsIn(S.inj.id, S.inj.ph); return p ? { ph: p, t: p === S.inj.ph ? S.inj.t : FLIGHT.start(p) } : null; };
function phInjMarks() {
  const q = S.inj; MK0.visible = MK1.visible = HOLD.visible = !!q; if (!q) return; const w = injShow(), a = PBP(q.t, FLIGHT.at(q.t).h).add(V(0, 230, 0)); MK0.position.copy(a);
  if (!w) { MK1.visible = HOLD.visible = false; return; } const b = PBP(w.t, FLIGHT.at(w.t).h).add(V(0, 230, 0)); MK1.position.copy(b); MK1.visible = HOLD.visible = w.t - q.t > 0.5;
  const pts = []; for (let i = 0; i <= 30; i++) { const t = lerp(q.t, w.t, i / 30); pts.push(PBP(t, FLIGHT.at(t).h).add(V(0, 230, 0))); } HOLD.geometry = tubeGeo([{ p: pts, c: '#ffb020', dash: Math.max(3, Math.round((w.t - q.t) / 3)) }], HOLD.geometry);
}
function phState(p, t) {
  if (!st || !st.isPh) { st = newState({ h: 0, v: 0, gnd: 1, sel: 2500, conf: 2 }); st.isPh = 1; st.scn = 'phase'; }
  Object.assign(st, { t, x: p.x, h: p.h, v: p.v, gam: p.gam, a: p.a, pitch: p.pitch, vs: p.vs, gnd: p.gnd, gp: p.gp, gear: p.gp > 0.5 && !(p.ph === 5 && p.h > 50) || p.ph >= 7 ? 1 : 0, thr: Math.max(0.2, p.thr), thrC: p.ph === 3 || p.ph === 4 || p.ph === 5 ? 0.9 : Math.max(0.2, p.thr), eng: [p.eng, p.eng], conf: Math.round(p.conf), confV: p.conf, trim: 1, park: p.ph === 1 || p.ph === 10 ? 1 : 0, spl: p.gnd && p.ph >= 8 && p.v > 20 ? 1 : 0, vT: p.ph === 6 || p.ph === 7 ? 150 : null, ap: p.ph === 6 ? 1 : 0, acc: 0, end: '' });
  if (S.inj) st.f[S.inj.id] = t >= S.inj.t ? 1 : 0; return st;
}
function phSeek(t) {
  phT = clamp(t, 0, FLIGHT.T); st = null; const Fn = newFwc(); FW = Fn; for (let q = 0; q <= phT; q += 0.25) { const p = FLIGHT.at(q); phState(p, q); fwcStep(FW, st, 0.25, p.ph); } const p = phNow(); phState(p, phT); fwcStep(FW, st, 0.001, p.ph);
  if (S.inj && FW.act[S.inj.id] && FW.act[S.inj.id].on) { const w = injShow(); if (w && phT - w.t > PHV) FW.chime = []; } HIST.length = 0; uiDirty = true;
}
function phAdvance(d) { const t0 = phT; phT = Math.min(FLIGHT.T, phT + d * PHV); const p = phNow(); phState(p, phT); fwcStep(FW, st, d, p.ph); S.t += d; sndTick(d); if (phT >= FLIGHT.T && t0 < FLIGHT.T) { S.play = false; uiDirty = true; } }
function phGo(ph) { phSeek(FLIGHT.start(ph) + 0.3); S.play = true; }
function phInject(id, ph) { if (id === 'none') { S.inj = null; phInjMarks(); phSeek(phT); return; } const q = PHS.find(x => x.ph === ph), t = q.t0 + Math.min(4, (q.t1 - q.t0) * 0.35); S.inj = { id, ph, t }; phInjMarks(); phSeek(Math.max(0, t - 7)); S.play = true; }
