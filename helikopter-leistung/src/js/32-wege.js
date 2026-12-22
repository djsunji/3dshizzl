// Linien und Marken im Bild: Flugwege (normal, Abbruch, Weiterflug), Tor am Entscheidungspunkt, Startstrecken am Boden, 35-ft-Linie,
// Abstand zu Hindernissen, Steigflugabschnitte, DPATO und Risikozeit. Alles aus den gerechneten Flügen.
const K = { n: '#2f7cf0', r: '#d3214a', g: '#dd8a00', tdp: '#7c3aed', ok: '#16a34a', ink: '#0e1b2c' };
const WEG = tubes(4.6), BODENL = tubes(5), HILF = tubes(2.4); for (const m of [WEG, BODENL, HILF]) { m.renderOrder = 6; scene.add(m); }
const pv = (R, i, z) => V(R.X[i], R.H[i] + 0.15, z || 0);
const idx = (R, t) => clamp(Math.round(t / (R.T[1] - R.T[0])), 0, R.n - 1);
function pts(R, t0, t1, z) { const a = idx(R, t0), b = idx(R, t1), P = []; for (let i = a; i <= b; i++) { const p = pv(R, i, z); if (!P.length || p.distanceTo(P[P.length - 1]) > 0.6 || i === b) P.push(p); } if (P.length === 1) P.push(P[0].clone().add(V(0.01, 0, 0))); return P; }
const TOR = group(scene), TORM = new T.MeshBasicMaterial({ color: lin(K.tdp), transparent: true, opacity: 0.9, toneMapped: false, side: T.DoubleSide, fog: false });
mesh(new T.TorusGeometry(8, 0.13, 8, 72), TORM, TOR, null, [0, PI / 2, 0]); mesh(new T.CircleGeometry(8, 48), new T.MeshBasicMaterial({ color: lin(K.tdp), transparent: true, opacity: 0.12, depthWrite: false, toneMapped: false, side: T.DoubleSide, fog: false }), TOR, null, [0, PI / 2, 0]);
let CP = null, INFO = {};
function wegeSync() {
  curFlight(); const d = isDark(), L = [], GL = [], HL = [], XL = [], ld = S.op === 'ldg', st = SITES[S.site], GRUND = '#ffffff', yG = 0.12, zB = S.site === 'field' ? 17 : 15.4;
  CP = S.cls > 1 && HELI[S.heli].two && !ld ? classPoints(flOpt({ fail: null, failT: null })) : null; INFO = {};
  const tN1 = Math.min(flEndOf(FN), (phaseT(FN, 'climb') || flEndOf(FN)) + 25);
  if (S.pN) { if (CP && S.risk) { L.push({ p: pts(FN, 0, CP.tB), c: K.ok }, { p: pts(FN, CP.tB, CP.tD), c: K.r }, { p: pts(FN, CP.tD, tN1), c: K.ok }); } else L.push({ p: pts(FN, 0, tN1), c: K.n }); }
  if (S.pR && FR) L.push({ p: pts(FR, FR.tFail, FR.tTD === undefined ? flEndOf(FR) : Math.min(flEndOf(FR), FR.tEnd || 1e9)), c: K.r });
  if (S.pG && FG) L.push({ p: pts(FG, FG.tFail, flEndOf(FG)), c: K.g });
  // der laufende Flug, falls er keiner der drei ist
  if (!S.ask && FL !== FN && !(FL === FR && S.pR) && !(FL === FG && S.pG)) L.push({ p: pts(FL, FL.tFail, FL.tEnd ? Math.min(flEndOf(FL), FL.tEnd) : flEndOf(FL)), c: FL.mode === 'go' || FL.mode === 'bal' ? K.g : K.r });
  const F = S.pG && FG ? FG : FL.mode === 'go' || FL.mode === 'bal' ? FL : FG, Q = S.pR && FR ? FR : FL.mode === 'rej' ? FL : FR;
  if (S.dist && !ld && S.cls === 1) {
    const q = (a, b, z, c) => GL.push({ p: [V(a, yG, z), V(b, yG, z)], c }, { p: [V(a, yG, z - 1.6), V(a, yG, z + 1.6)], c }, { p: [V(b, yG, z - 1.6), V(b, yG, z + 1.6)], c });
    if ((S.pR || FL === FR) && Q && Q.rtodr) { q(0, Q.rtodr, zB, K.r); INFO.rt = V(Q.rtodr, yG, zB); }
    if ((S.pG || FL === FG) && F && F.todr) { if (S.site !== 'deck') { q(0, F.todr, zB + 5, K.g); INFO.to = V(F.todr, yG, zB + 5); } HL.push({ p: [V(F.todr, S.site === 'deck' ? -32 : 0, 0), V(F.todr, F.H[F.iTod], 0)], c: K.g, dash: 9, a: 0.9 }); INFO.v = V(F.todr, F.H[F.iTod], 0); }
  }
  if (S.dist && (S.pG || FL === FG) && F && S.site !== 'deck') { const a = ld ? F.xMin - 60 : 0, b = ld ? F.xMin + 90 : (F.todr || 200) + 40; HL.push({ p: [V(a, H35, 0), V(b, H35, 0)], c: d ? '#e6eefc' : '#0e1b2c', a: 0.75, dash: (b - a) / 7 }); INFO.h35 = V(b, H35, 0); }
  // Hindernisse und Abstand
  INFO.ob = []; if (S.clr) st.obst.forEach((o, i) => { const R = F || FL, c = R.clear ? R.clear[i] : null; if (c === null) return; const ok = c >= H35 - 0.01; HL.push({ p: [V(o.x, o.h, 0), V(o.x, o.h + Math.max(0.3, c), 0)], c: ok ? K.ok : K.r }, { p: [V(o.x - 5, o.h, 0), V(o.x + 5, o.h, 0)], c: ok ? K.ok : K.r }, { p: [V(o.x - 5, o.h + H35, 0), V(o.x + 5, o.h + H35, 0)], c: ok ? K.ok : K.r, a: 0.8 }); INFO.ob.push({ o, c, ok, p: V(o.x, o.h + Math.max(c, 0) * 0.5, 0) }); });
  if (CP && S.risk) { INFO.D = V(CP.D[0], CP.D[1], 0); INFO.B = V(lerp(CP.B[0], CP.D[0], 0.5), lerp(CP.B[1], CP.D[1], 0.5), 0); HL.push({ p: [V(CP.D[0], CP.D[1] - 9, 0), V(CP.D[0], CP.D[1] + 9, 0)], c: K.ok }); }
  const ok = S.gate && S.cls === 1 && HELI[S.heli].two && FN.xDP !== undefined; TOR.visible = ok; if (ok) { TOR.position.set(FN.xDP, FN.hDP + 1.7, 0); INFO.dp = V(FN.xDP, FN.hDP + 10.4, 0); }
  if (F) for (const p of ['go2', 'go3', 'go4']) { const i = F.PH.indexOf(p), j = F.PH.lastIndexOf(p); if (i >= 0) { const k = (i + j) >> 1; INFO[p] = V(F.X[k], F.H[k], 0); } } INFO.F = F; INFO.Q = Q;
  tubeGeo(L, WEG.geometry); tubeGeo(GL, BODENL.geometry); tubeGeo(HL, HILF.geometry); dirty = true;
}
const flEndOf = R => R.T[R.n - 1];
flHooks.push(() => wegeSync()); themeHooks.push(() => { if (FL) wegeSync(); });
/* Beschriftungen */
const aus = () => S.view !== 'pilot' && S.view !== 'chase', NOWH = V(0, -9999, 0);
const lbDP = label('TDP', '', K.tdp, () => INFO.dp || NOWH, () => TOR.visible && S.view !== 'pilot', 1);
const lbRT = label('RTODR', '', K.r, () => INFO.rt || NOWH, () => !!INFO.rt && aus(), 2), lbTO = label('TODR', '', K.g, () => INFO.to || INFO.v || NOWH, () => !!(INFO.to || INFO.v) && S.dist && aus(), 2);
const lb35 = label('35 ft', '', K.ink, () => INFO.h35 || NOWH, () => !!INFO.h35 && S.dist && aus(), 3);
const lbD = label('DPATO', '', K.ok, () => INFO.D || NOWH, () => !!INFO.D && aus(), 1), lbX = label('Exposure', '', K.r, () => INFO.B || NOWH, () => !!INFO.B && CP && CP.exp > 0.25 && aus(), 1);
const lbS = [['go2', '1st segment', 'VTOSS, 2-min OEI'], ['go3', 'Accelerate', 'to VY at 200 ft'], ['go4', '2nd segment', 'VY, continuous OEI']].map(([p, n, s]) => label(n, s, K.g, () => INFO[p] || NOWH, () => S.segs && !!INFO[p] && aus(), 2));
const lbO = [0, 1, 2].map(i => label('', '', K.ok, () => INFO.ob && INFO.ob[i] ? INFO.ob[i].p : NOWH, () => S.clr && !!(INFO.ob && INFO.ob[i]) && aus(), 2));
function wegeText() {
  const ld = S.op === 'ldg', dp = (ld ? LDP : TDP)[S.site];
  setLabel(lbDP, ld ? 'LDP' : 'TDP', dp.ft + ' ft' + (dp.kt ? ' · ' + dp.kt + ' kt' : '')); if (INFO.Q && INFO.Q.rtodr) setLabel(lbRT, 'RTODR ' + mtr(INFO.Q.rtodr)); if (INFO.F && INFO.F.todr) setLabel(lbTO, S.site === 'deck' ? 'VTOSS' : 'TODR ' + mtr(INFO.F.todr), S.site === 'deck' ? mtr(INFO.F.todr) + ' from the deck' : 'VTOSS, 35 ft');
  if (CP) { setLabel(lbD, 'DPATO', ftm(CP.D[1]) + ' · ' + Math.round(CP.D[2]) + ' kt'); setLabel(lbX, 'Exposure ' + CP.exp.toFixed(1) + ' s'); }
  (INFO.ob || []).forEach((q, i) => { lbO[i].d.style.setProperty('--c', q.ok ? K.ok : K.r); setLabel(lbO[i], q.o.n + (q.c < 0 ? ': hit' : ' ' + ftm(q.c)), q.c < 0 ? '' : 'clearance'); });
}
