// Was die Karte meint, im Gelände: jede Gruppe gehört zu einem oder mehreren Kartenzeichen (S.show nennt die sichtbaren).
// Flächen sind durchscheinend und liegen in der veröffentlichten Höhe, Linien haben feste Breite in Pixeln.
const SG = {}, sgrp = k => SG[k] = group(scene);
const flat = (c, op) => new T.MeshBasicMaterial({ color: new T.Color(c), transparent: true, opacity: op, side: T.DoubleSide, depthWrite: false });
const P3 = (p, ft) => V(p.x, Y(ft), p.z), onG = (p, h) => V(p.x, hAt(p.x, p.z) + (h || 0.03), p.z);
const lines = (L, w, par, ord) => { const m = tubes(w); tubeGeo(L, m.geometry); m.renderOrder = ord || 7; par.add(m); return m; };
const fine = (a, b, st) => seg(a, b, Math.max(2, Math.ceil(a.distanceTo(b) / (st || 0.25))));
// Fläche aus Randpunkten links und rechts
function strip(A, B, mat, par, ord) { const pos = [], I = []; A.forEach((a, i) => { pos.push(a.x, a.y, a.z, B[i].x, B[i].y, B[i].z); if (i) { const n = i * 2; I.push(n - 2, n - 1, n, n, n - 1, n + 1); } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(I); const m = mesh(g, mat, par); m.renderOrder = ord || 5; m.raycast = () => {}; return m; }
const range = (a, b, n) => [...Array(n + 1)].map((_, i) => a + (b - a) * i / n);
const ringP = (r, a, b, n) => range(a, b, n || Math.ceil(Math.abs(b - a) / 3)).map(t => at(r, t));

/* Punkte: Stab vom Boden bis zur Höhe, oben ein Dreieck */
{
  const g = sgrp('fix'), tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([0, 0.5, 0, -0.45, -0.35, 0, 0.45, -0.35, 0], 3)); tri.setIndex([0, 1, 2]);
  SG.fixT = []; for (const [k, ft] of [['SORUX', PR.iaf], ['NEBAR', PR.fapAlt], ['FAP', PR.fapAlt], ['SDF', PR.sdfAlt], ['MAPT', MIN.C.mda]]) {
    const p = FIX[k]; lines([{ p: fine(onG(p, 0), P3(p, ft)), c: WHT, a: 0.9 }], 2, g); const m = mesh(tri, new T.MeshBasicMaterial({ color: k === 'MAPT' ? RED : '#1d6fe0', side: T.DoubleSide, depthTest: false, transparent: true }), g, [p.x, Y(ft), p.z]); m.renderOrder = 9; SG.fixT.push({ m, k });
  }
}
/* LOC-Strahl (Fächer) und Gleitweg */
{
  const g = sgrp('loc'), S1 = range(-0.8, 14, 60), w = s => Math.tan(2.2 * DEG) * (s + 1.4), y = s => Math.max(gpAlt(Math.max(0, s)) + 0, 1660);
  strip(S1.map(s => P3(along(s, -w(s)), y(Math.min(s, 13)) - 200 - s * 25)), S1.map(s => P3(along(s, w(s)), y(Math.min(s, 13)) - 200 - s * 25)), flat('#38a3ff', 0.2), g);
  for (const k of [-1, 1]) strip(S1.map(s => P3(along(s, k * w(s)), y(s) - 200 - s * 25)), S1.map(s => P3(along(s, k * w(s)), y(s) + 300 + s * 60)), flat('#38a3ff', 0.16), g);
  lines([{ p: S1.map(s => onG(along(s), 0.04)), c: '#ffffff', a: 0.8, dash: 50 }], 2, g);
  const q = sgrp('gp'), S2 = range(0.14, 9.6, 50); strip(S2.map(s => P3(along(s, -0.12 - s * 0.05), gpAlt(s))), S2.map(s => P3(along(s, 0.12 + s * 0.05), gpAlt(s))), flat(GRN, 0.34), q); lines([{ p: S2.map(s => P3(along(s), gpAlt(s))), c: GRN }], 2.6, q);
  const L = []; for (let d = 1; d <= 8; d++) { const p = along(d); L.push({ p: fine(onG(p, 0), P3(p, gpAlt(d))), c: WHT, a: 0.7 }); } lines(L, 1.6, q);
}
/* MSA: drei Platten in ihrer Höhe, 25 NM */
SG.msaM = [];
{
  const g = sgrp('msa'), COL = ['#3ddc7f', '#ff6a55', '#ffb21e'];
  MSA.forEach((m, i) => { const a = m.a + VAR + 180, b = a + w360(m.b - m.a), R = ringP(25, a, b, 40), c = COL[i], mat = flat(c, 0.3); strip(R.map(p => V(0, Y(m.ft), 0)), R.map(p => P3(p, m.ft)), mat, g, 8); SG.msaM.push(mat);
    lines([{ p: [V(0, Y(m.ft), 0), ...fine(V(0, Y(m.ft), 0), P3(R[0], m.ft), 1), ...R.map(p => P3(p, m.ft)), ...fine(P3(R[R.length - 1], m.ft), V(0, Y(m.ft), 0), 1)], c }, { p: fine(onG(R[0], 0), P3(R[0], m.ft)), c: WHT, a: 0.6 }], 2.6, g, 9); });
}
/* DME-Bogen, Leitradial, Entfernungsringe */
{
  const g = sgrp('arc'), b0 = PR.sorux + VAR, b1 = TRK - 180 + 360 - 360 + 0, A = ringP(12, b0, b1 < 0 ? b1 : b1 - 360, 60);
  const y = PR.arcMin; strip(A.map(p => onG(p, 0)), A.map(p => P3(p, y)), flat(AMB, 0.2), g); lines([{ p: A.map(p => P3(p, y)), c: AMB }, { p: A.map(p => onG(p)), c: AMB, a: 0.8 }], 2.8, g);
  const f = b => fine(P3(at(0.4, b), 2600), P3(at(13.4, b), y), 0.5); lines([{ p: f(PR.sorux + VAR), c: WHT, a: 0.85, dash: 24 }], 1.8, g); const l = sgrp('lead'); lines([{ p: f(PR.lead + VAR), c: VIO, dash: 24 }], 2.6, l); lines([{ p: ringP(12, PR.lead + VAR, 320, 8).map(p => P3(p, y)), c: VIO }], 5, l);
  const d = sgrp('dme'), L = []; for (const r of [2, 4, 6, 8, 10, 12]) L.push({ p: ringP(r, 0, 360, 90).map(p => onG(p)), c: WHT, a: r === 12 ? 0.9 : 0.55 }); lines(L, 1.8, d);
}
/* Warteschleife */
{
  const g = sgrp('hold'), m = pathMaker(FIX.NEBAR.x, FIX.NEBAR.z, TRK); m.turn(RT1, 180).straight(3 * NM).turn(RT1, 180).straight(3 * NM); const P = m.P.filter((_, i) => i % 3 === 0);
  strip(P.map(p => onG(p, 0)), P.map(p => P3(p, PR.hold)), flat(BLU, 0.14), g); lines([{ p: P.map(p => P3(p, PR.hold)), c: BLU, closed: true }], 3.2, g);
}
/* Mindesthöhen der Abschnitte: Platten über dem Schutzraum */
{
  const g = sgrp('steps'), T1 = [[12, 8.8, 4500, BLU], [8.8, 5, 3000, AMB], [5, 1, 2250, RED]];
  for (const [a, b, ft, c] of T1) { const X = range(a, b, 14); strip(X.map(s => P3(along(s, -locHalf(s)), ft)), X.map(s => P3(along(s, locHalf(s)), ft)), flat(c, 0.3), g); lines([{ p: [...X.map(s => P3(along(s, -locHalf(s)), ft)), ...X.slice().reverse().map(s => P3(along(s, locHalf(s)), ft))], c, closed: true }], 2.2, g); }
}
/* Hindernisse: höchste Punkte im Schutzraum (aus dem Gelände) */
const OB = { step: peak(-20, 5, -20, 5, 0.08, (x, z) => inLoc(x, z, 5, 8.8)), fin: peak(-20, 5, -20, 5, 0.08, (x, z) => inLoc(x, z, 1, 5)) };
{ const g = sgrp('obst'); for (const o of [OB.step, OB.fin]) { const ft = o === OB.step ? PR.sdfAlt : MIN.C.mda; lines([{ p: fine(V(o.x, Y(o.ft), o.z), V(o.x, Y(ft), o.z), 0.02), c: RED }], 5, g); const c = mesh(new T.ConeGeometry(0.09, 0.2, 4), new T.MeshBasicMaterial({ color: RED }), g, [o.x, Y(o.ft) + 0.02, o.z]); c.renderOrder = 6; } }
/* Entscheidungshöhe und Mindesthöhe LOC */
const sDA = gpDist(MIN.C.da);
{
  const pl = (k, s, l, w, ft, c) => { const g = sgrp(k), A = [along(s + l, -w), along(s + l, w), along(s - l, w), along(s - l, -w)].map(p => P3(p, ft)); strip([A[0], A[3]], [A[1], A[2]], flat(c, 0.42), g, 8); lines([{ p: [...fine(A[0], A[1], 0.05), ...fine(A[1], A[2], 0.05), ...fine(A[2], A[3], 0.05), ...fine(A[3], A[0], 0.05)], c, closed: true }], 2.6, g, 9); const m = P3(along(s), ft), b = onG(along(s), 0); lines([{ p: fine(b, m, 0.02), c: WHT }], 2, g, 9); };
  pl('da', sDA, 0.18, 0.14, MIN.C.da, RED); pl('mda', 1.95, 0.95, 0.2, MIN.C.mda, AMB);
}
/* Sicht: vom Auge an der DA schräg hinunter zu den Lichtern; Kreis der Sichtweite */
{
  const g = sgrp('vis'), e = P3(along(sDA), MIN.C.da), r = MIN.C.r.full / 1000, h = Y(MIN.C.da - PR.thr), dg = Math.sqrt(Math.max(0, r * r - h * h)) / NM, b = P3(along(sDA - dg), PR.thr + 8); lines([{ p: fine(e, b, 0.03), c: GRN }], 4, g, 9);
  strip([e, e], [P3(along(sDA - 0.09), PR.thr + 40), b], flat(GRN, 0.2), g);
}
/* Pistenbefeuerung: Mittellinie 720 m mit Querbalken, Schwelle, Rand, PAPI (alles in echten Abständen, Punkte nach Bildschirm) */
const LIGHT = (() => {
  const g = sgrp('lights'), P = [], C = [], add = (s, l, c) => { const p = along(s / 1.852, l / 1.852); P.push(p.x, Math.max(hAt(p.x, p.z), Y(PR.thr)) + 0.0015, p.z); C.push(...new T.Color(c).toArray()); }, W = '#fff6dd';
  for (let d = 0.03; d <= 0.72; d += 0.03) for (const l of [-0.0015, 0, 0.0015]) add(d, l, W);
  for (const d of [0.15, 0.3, 0.45, 0.6, 0.72]) { const w = 0.012 + d * 0.028; for (let l = -w; l <= w + 1e-6; l += 0.0035) add(d, l, W); }
  for (let l = -0.015; l <= 0.0151; l += 0.003) { add(0, l, '#29ff7a'); add(-1.53, l, '#ff3b30'); }
  for (let d = -0.06; d > -1.53; d -= 0.06) { const c = d < -0.93 ? '#ffd060' : W; add(d, -0.0158, c); add(d, 0.0158, c); }
  for (let i = 0; i < 4; i++) add(-0.3, -0.031 - i * 0.009, i < 2 ? '#ff3b30' : '#ffffff');
  const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(P, 3)); b.setAttribute('aC', new T.Float32BufferAttribute(C, 3));
  const m = new T.Points(b, new T.ShaderMaterial({ uniforms: { uS: { value: 5 }, uK: { value: 1 } }, transparent: true, depthWrite: false, vertexShader: 'attribute vec3 aC; varying vec3 vC; uniform float uS; void main(){ vC = aC; vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_PointSize = clamp(uS * 1.1 / max(-p.z, 0.02) , uS * 0.45, uS * 2.2); }', fragmentShader: 'varying vec3 vC; uniform float uK; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.0, r); gl_FragColor = vec4(mix(vC, vec3(1.0), smoothstep(0.5, 0.0, r) * 0.7), a * uK); }' })); m.frustumCulled = false; m.renderOrder = 8; g.add(m); return m;
})();
/* Schwellenüberflug (RDH) */
{ const g = sgrp('rdh'), p = along(0), s = SID; lines([{ p: fine(P3(p, PR.thr), P3(p, PR.thr + 50), 0.002), c: AMB }, ...[-1, 1].map(k => ({ p: fine(V(p.x + s.x * 0.03 * k, Y(PR.thr + 50), p.z + s.z * 0.03 * k), P3(p, PR.thr + 50), 0.004), c: AMB }))], 3.4, g, 9); }
/* Platzrundenfläche je Kategorie: nur nordöstlich der Piste */
const CIRC = (() => {
  const g = sgrp('circ'), R = { A: 1.68, B: 2.66, C: 4.2, D: 5.28 }, L = {}, l0 = p => lOf(p.x, p.z), E = along(-0.826);
  for (const c of CATS) { const r = R[c], P = []; for (let t = 0; t < 360; t += 2) { const u = dirT(t), m = [{ x: 0, z: 0 }, E].map(o => ({ x: o.x + u.x * r * NM, z: o.z + u.z * r * NM })), q = m.sort((a, b) => (b.x * u.x + b.z * u.z) - (a.x * u.x + a.z * u.z))[0]; P.push(q); } const N = P.filter(p => l0(p) < 0), i = P.findIndex((p, k) => l0(p) < 0 && l0(P[(k + 359 / 2 | 0) % P.length]) >= -99 && l0(P[(k + P.length - 1) % P.length]) >= 0), O = [...P.slice(i), ...P.slice(0, i)].filter(p => l0(p) < 0), a = O[0], b = O[O.length - 1];
    const F = [...O, ...range(0, 1, 40).map(u => ({ x: lerp(b.x, a.x, u), z: lerp(b.z, a.z, u) }))]; const k = group(g); const h = MIN[c].cda, c0 = CATS.indexOf(c) < 2 ? GRN : AMB; lines([{ p: F.map(p => P3(p, h)), c: c0, closed: true }], 3.2, k); strip(O.map(p => P3(p, h)), O.map(p => P3(along(sOf(p.x, p.z)), h)), flat(c0, 0.16), k); L[c] = k; }
  // gesperrte Seite: Südwesten
  const X = range(-3.6, 2.6, 30), q = group(g); strip(X.map(s => onG(along(s, 0.12), 0.05)), X.map(s => onG(along(s, 0.9), 0.06)), flat(RED, 0.32), q); return { L, set(c) { for (const k of CATS) L[k].visible = k === c; } };
})();
/* Fehlanflug: der geforderte Gradient 4 % gegen 2.5 % über dem Gelände, dazu die Kurve */
const MAG4 = maCheck(PR.maGrad, MIN.C.da), MAG25 = maCheck(2.5, MIN.C.da);
{
  const g = sgrp('ma'), mk = (R, c, k) => { const L = R.L; let run = null; const O = []; for (let i = 0; i < L.length; i += 2) { const bad = L[i].mar < (L[i].d > 1.2 ? 60 : -5), cc = bad ? RED : c; if (!run || run.c !== cc) { const pr = run && run.p[run.p.length - 1]; run = { p: pr ? [pr] : [], c: cc }; O.push(run); } run.p.push(V(L[i].x, Y(L[i].ft), L[i].z)); } lines(O.filter(o => o.p.length > 1), 3.4, k); };
  const a = group(g), b = sgrp('ma25'); mk(MAG4, GRN, a); mk(MAG25, AMB, b);
  const P = MAG25.L.filter((_, i) => i % 3 === 0); strip(P.map(p => onG(p, 0)), P.map(p => V(p.x, Math.max(Y(p.ft), hAt(p.x, p.z)), p.z)), flat(AMB, 0.13), b);
  const w = MAG25.worst; lines([{ p: fine(V(w.x, Y(w.ft), w.z), V(w.x, Y(w.h) + 0.15, w.z), 0.02), c: RED }], 5, b);
}
/* Nord: rechtweisend und missweisend, an der Schwelle */
{ const g = sgrp('north'), y = Y(PR.thr) + 0.25, o = V(-1.2, y, 0.6), f = (b, c, L) => { const u = dirT(b), e = o.clone().add(V(u.x * L, 0, u.z * L)), n = V(-u.z, 0, u.x); return [{ p: fine(o, e, 0.06), c }, { p: fine(e.clone().add(V(-u.x * 0.22, 0, -u.z * 0.22)).addScaledVector(n, 0.12), e, 0.03), c }, { p: fine(e.clone().add(V(-u.x * 0.22, 0, -u.z * 0.22)).addScaledVector(n, -0.12), e, 0.03), c }]; }; lines([...f(0, WHT, 2.6), ...f(VAR, MAG, 2.6), { p: fine(V(0, y, 0), V(FIN.x * -2.4, y, FIN.z * -2.4), 0.06), c: AMB }], 3.6, g, 9); }
/* Kälte: angezeigte Bahn (grün) und wahre Bahn (rot) auf dem LOC-Anflug bei −25 °C */
const COLD = -25; { const g = sgrp('cold'), X = range(12, 1, 60), i = s => s > 8.8 ? 4500 : Math.max(MIN.C.mda, gpAlt(s)); lines([{ p: X.map(s => P3(along(s), i(s))), c: GRN }, { p: X.map(s => P3(along(s), trueFt(i(s), COLD))), c: RED }], 3.2, g); strip(X.map(s => P3(along(s), i(s))), X.map(s => P3(along(s), trueFt(i(s), COLD))), flat(RED, 0.25), g); }
/* Höhen am Platz: Bezugspunkt 1,674 und Schwelle 1,660 */
{ const g = sgrp('elev'), a = along(-0.2, -0.17), b = along(0); lines([{ p: fine(P3(a, PR.adElev), P3(a, PR.adElev + 500), 0.01), c: BLU }, { p: fine(P3(b, PR.thr), P3(b, PR.thr + 500), 0.01), c: AMB }], 3.4, g, 9); }
/* höchste Punkte im Kartenausschnitt */
const SPOTS = (() => { const L = []; for (const [x0, x1, z0, z1] of [[-27.3, -16, -26.1, -16], [-16, -5, -14, -4], [-5, 6, -24, -14], [6, 18, -24, -17], [-24.4, -16, -14, -4], [6, 18, -13, -4], [-10, -2, -3, 3.6], [2.5, 10, -3, 1.6], [12, 18, -4, 3.6], [-5, 6, -14, -6], [-24.4, -12, -4, 2.6]]) L.push(peak(x0, x1, z0, z1, 0.16, () => true)); return L.map(p => ({ ...p, ft: Math.round(p.ft) })).sort((a, b) => b.ft - a.ft); })();
{ const g = sgrp('spot'), p = SPOTS[0]; for (const q of SPOTS) lines([{ p: fine(V(q.x, Y(q.ft), q.z), V(q.x, Y(q.ft) + (q === p ? 0.9 : 0.4), q.z), 0.1), c: q === p ? RED : AMB }], q === p ? 5 : 3, g); }
const SHOWK = Object.keys(SG).filter(k => SG[k].isObject3D);
function visGroups() { const c = inCab(S.view), on = new Set(S.show); for (const k of SHOWK) SG[k].visible = k === 'lights' ? true : on.has(k) && !(c && !['da', 'mda', 'rdh', 'gp', 'loc', 'vis'].includes(k)); CIRC.set(S.cat); const m = S.msa; SG.msaM.forEach((q, i) => { q.opacity = m === undefined || m < 0 || m === i ? 0.34 : 0.08; }); }
function faceFix() { for (const { m } of SG.fixT) { m.quaternion.copy(camera.quaternion); m.scale.setScalar(camera.position.distanceTo(m.position) * PX.k * 20); } }
