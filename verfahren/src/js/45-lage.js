// Bild der Lage: Schutzbereiche, Sektoren, veröffentlichte Verfahrenslinien, Lote der Wegpunkte, Hindernisse,
// Beschriftungen im Bild und die Höhenprofile für die Anzeigen. Wird nach jeder neuen Rechnung neu aufgebaut.

/* ---------- Mindestsektorhöhen (MSA): 25 NM um den Flugplatz, 1000 ft über dem höchsten Gelände, 5 NM Puffer ---------- */
const MSA = (() => {
  const R = 25 * NM, B = 5 * NM, secs = [[0, 90], [90, 180], [180, 270], [270, 360]].map(([a, b]) => ({ a: a * DEG, b: b * DEG, max: 0, at: null }));
  for (let x = -R - B; x <= R + B; x += 0.5) for (let n = -R - B; n <= R + B; n += 0.5) {
    const d = Math.hypot(x, n); if (d > R + B || !inData(x, n)) continue;
    const br = (Math.atan2(x, n) + 2 * Math.PI) % (2 * Math.PI), g = terrKm(x, n);
    for (const s of secs) {
      // im Sektor, oder höchstens 5 NM von seinen Grenzen entfernt (Puffer)
      const inside = br >= s.a && br < s.b, dA = d * Math.sin(Math.min(Math.abs(wrap(br - s.a)), Math.PI / 2)), dB = d * Math.sin(Math.min(Math.abs(wrap(br - s.b)), Math.PI / 2));
      const near = (Math.abs(wrap(br - s.a)) < Math.PI / 2 && dA <= B) || (Math.abs(wrap(br - s.b)) < Math.PI / 2 && dB <= B) || d <= B;
      if ((inside || near) && g > s.max) { s.max = g; s.at = { x, n, h: g }; }
    }
  }
  for (const s of secs) s.A = up100(s.max + MOC.msa);
  return { R, secs };
})();
{
  const L = [];
  for (const s of MSA.secs) {
    const m = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: AC.msa, transparent: true, opacity: 0.08, depthWrite: false, side: T.DoubleSide }));
    m.renderOrder = 5; m.frustumCulled = false; fanGeo(m.geometry, 0, 0, s.a, s.b, MSA.R, s.A); msaG.add(m);
    const arc = []; for (let i = 0; i <= 30; i++) { const b = s.a + (s.b - s.a) * i / 30; arc.push(new T.Vector3(Math.sin(b) * MSA.R, Y(s.A), -Math.cos(b) * MSA.R)); }
    L.push({ p: arc, c: AC.msa, a: 0.9 });
    for (const b of [s.a, s.b]) L.push({ p: [new T.Vector3(0, Y(s.A), 0), new T.Vector3(Math.sin(b) * MSA.R, Y(s.A), -Math.cos(b) * MSA.R)].flatMap((v, i, a) => i ? seg(a[0], v, 20) : []), c: AC.msa, a: 0.7, dash: 30 });
  }
  tubeGeo(L, msaLines.geometry);
}

/* ---------- Beschriftungen der Lage (Wegpunkte, Bereiche, Hindernisse) ---------- */
let SLB = []; // { html, cls, c, p: Vector3, pr }
let SDOTS = []; // { p: Vector3, c }
function fixLabel(id, h, sub, c, pr) { const f = FIX[id]; addSym(id === 'RDY' ? 'vor' : 'wpt', f.x, f.n, h, c || C_PROC); SLB.push({ html: `${id === 'THR' ? 'THR 14' : id}<small>${sub}</small>`, cls: 'fx', c: c || C_PROC, p: P3(f.x, f.n, h), pr: pr || 3 }); }
// Lot von einem Punkt in der Luft zum Boden (gestrichelt)
const pinOf = (x, n, h, c) => ({ p: seg(P3(x, n, h), P3(x, n, terrKm(x, n)), 16), c: c || C_PROC, a: 0.55, dash: 12 });
// Ort für die Beschriftung eines Bereichs: am Rand, auf der Mindesthöhe
function areaTag(P, u, side, w, h, html, c, pr) {
  const L = lineLen(P); let best = null;
  alongLine(P, (x, n, ux, un, uu) => { if (!best && uu >= u) best = [x + un * w * side, n - ux * w * side]; }, 0.25);
  if (!best) best = P[P.length - 1];
  SLB.push({ html, cls: 'area', c, p: P3(best[0], best[1], h), pr: pr || 4 });
}
function hiTerr(at, c, txt) { if (!at) return; SDOTS.push({ p: P3(at.x, at.n, at.h), c }); SLB.push({ html: txt, cls: 'obs', c, p: P3(at.x, at.n, at.h), pr: 5, below: true }); }

/* ---------- Lage aufbauen ---------- */
let PROF = null; // Höhenprofil entlang des Wegs: [{ s, g (höchstes Gelände im Bereich), lo (Boden der Wanne), hi (Mindesthöhe) }]
function buildScene() {
  clearAreas(); clearSyms(); SLB = []; SDOTS = [];
  const proc = [], edges = [], pins = [], moc = [];
  const ed = (E, c) => { for (const e of E) if (e.length > 1) edges.push({ p: e, c, a: 0.75 }); };
  // senkrechter Pfeil für die Hindernisfreiheit: von der Mindesthöhe A hinunter um MOC
  const mocArrow = (x, n, A, m, c) => { moc.push({ p: seg(P3(x, n, A), P3(x, n, A - m), 8), c, a: 1 }); };
  secG.visible = false; tubeGeo([], secLines.geometry);
  if (RUN.sc === 'hold') {
    const A = RUN.area, h = RUN.h, r = S.turn === 'R' ? 1 : -1, c = HOLD.inb, F = HOLD.fix;
    const m = addArea({ key: 'hold', col: AC.hold, alpha: 0.22 });
    ed(holdAreaGeo(m.geometry, A.a, A.b, A.r1, A.r2, A.mha, MOC.hold), AC.hold);
    SLB.push({ html: `Holding area (simplified)<small>MOC 984 ft · lowest holding altitude ${altTxt(A.mha)}</small>`, cls: 'area', c: AC.hold, p: P3(A.b[0] + Math.sin(c + Math.PI) * A.r1, A.b[1] + Math.cos(c + Math.PI) * A.r1, A.mha), pr: 4 });
    SLB.push({ html: 'Buffer area 5 NM<small>clearance reduces to the edge</small>', cls: 'area', c: AC.hold, p: P3(A.b[0] + Math.sin(c + Math.PI) * A.r2, A.b[1] + Math.cos(c + Math.PI) * A.r2, A.mha), pr: 6 });
    hiTerr(A.at, AC.hold, `Highest terrain ${ftTxt(A.at.h)}`);
    mocArrow((A.a[0] + A.b[0]) / 2, (A.a[1] + A.b[1]) / 2, A.mha, MOC.hold, AC.hold);
    // Sektoren (Peilung vom Funkfeuer zum ankommenden Flugzeug)
    secG.visible = true;
    const Rw = 8, rng = { offset: [-70, 0], parallel: [0, 110], direct: [110, 290] };
    for (const k in rng) { fanGeo(secMesh[k].geometry, F.x, F.n, c + r * rng[k][0] * DEG, c + r * rng[k][1] * DEG, Rw, h); secMesh[k].material.opacity = k === RUN.H.entry ? 0.42 : 0.14; }
    const ray = (b, L) => seg(P3(F.x, F.n, h), P3(F.x + Math.sin(b) * L, F.n + Math.cos(b) * L, h), 20);
    tubeGeo([{ p: ray(c - r * 70 * DEG, Rw + 1), c: '#334155', a: 0.9 }, { p: ray(c + r * 110 * DEG, Rw + 1), c: '#334155', a: 0.9 }, { p: ray(c, Rw + 1), c: '#334155', a: 0.9 }], secLines.geometry);
    const names = { parallel: 'Sector 1 · parallel', offset: 'Sector 2 · offset', direct: 'Sector 3 · direct' };
    for (const k in rng) { const b = c + r * (rng[k][0] + rng[k][1]) / 2 * DEG; SLB.push({ html: names[k], cls: 'sec' + (k === RUN.H.entry ? ' on' : ''), c: SECC[k], p: P3(F.x + Math.sin(b) * Rw * 0.72, F.n + Math.cos(b) * Rw * 0.72, h), pr: 2 }); }
    // Runde ohne Wind: über RDY abdrehen, 1 min (1.5 min) Abflugschenkel, zurück
    const Rt = turnRadius(RUN.tas), Lg = RUN.tas * KT * RUN.legT, sx = Math.cos(c) * r, sn = -Math.sin(c) * r, co = c + Math.PI, pts = [];
    const ctr1 = [F.x + sx * Rt, F.n + sn * Rt], ctr2 = [ctr1[0] + Math.sin(co) * Lg, ctr1[1] + Math.cos(co) * Lg];
    for (let i = 0; i <= 24; i++) { const a = c - r * Math.PI / 2 + r * i / 24 * Math.PI; pts.push(P3(ctr1[0] + Math.sin(a) * Rt, ctr1[1] + Math.cos(a) * Rt, h)); }
    for (let i = 0; i <= 24; i++) { const a = co - r * Math.PI / 2 + r * i / 24 * Math.PI; pts.push(P3(ctr2[0] + Math.sin(a) * Rt, ctr2[1] + Math.cos(a) * Rt, h)); }
    pts.push(P3(F.x, F.n, h));
    proc.push({ p: pts, c: C_PROC, a: 0.55, dash: 40 });
    pins.push(pinOf(F.x, F.n, h));
    addSym('vor', F.x, F.n, h, C_PROC);
    if (S.wkt > 0) { const b = S.wdir * DEG; SLB.push({ html: `Wind ${d3(b)} / ${S.wkt} kt<small>${S.corr ? 'corrected: 3 × drift outbound' : 'not corrected'}</small>`, cls: 'fx', c: '#2563eb', p: P3(F.x + Math.sin(b) * 7.5, F.n + Math.cos(b) * 7.5, h), pr: 2 }); }
    SLB.push({ html: `RDY VOR/DME<small>hold ${altTxt(h)} · inbound ${d3(c)} · ${S.turn === 'R' ? 'right' : 'left'} turns</small>`, cls: 'fx', c: C_PROC, p: P3(F.x, F.n, h), pr: 1 });
    PROF = null;
  } else if (RUN.sc === 'dep') {
    const W = R28, q = RUN.q, C = [], e0 = W.e1 + DEP.der;
    for (const p of RUN.own) if (p.s >= W.L && p.h > 0) C.push([p.x, p.n]);
    const Cs = C.filter((_, i) => i % 3 === 0); Cs.push(C[C.length - 1]);
    const len = lineLen(Cs), half = u => Math.min(DEP.half0 + u * len * Math.tan(DEP.splay), 3.7);
    const m = addArea({ key: 'ois', col: AC.dep, alpha: 0.16 });
    const E = trayGeo(m.geometry, Cs, half, half, (u, s) => e0 + DEP.ois * s, () => 0, 0.4);
    ed([E[0], E[3]], AC.dep);
    areaTag(Cs, 0.55, 1, half(0.55), e0 + DEP.ois * len * 0.55, 'Obstacle identification surface<small>2.5 % from 16 ft above the runway end · splay 15°</small>', AC.dep, 3);
    // Hindernisse über der Fläche, je Kilometer das höchste
    const bins = {}; for (const p of q.pen) { const k = Math.floor(p.d); if (!bins[k] || p.h > bins[k].h) bins[k] = p; }
    for (const p of Object.values(bins)) SDOTS.push({ p: P3(p.x, p.n, p.h), c: C_BAD });
    if (q.at) hiTerr(q.at, C_BAD, `Penetrates the surface<small>${ftTxt(q.at.h)} · needs ${(RUN.pdg * 100).toFixed(1)} % up to ${altTxt(RUN.until)}</small>`);
    const lag = q.pen.filter(p => p.d > 6).sort((a, b) => b.h - a.h)[0];
    if (lag) hiTerr(lag, C_BAD, `Lägern ridge<small>${ftTxt(lag.h)}</small>`);
    // veröffentlichter Mindeststeiggradient als Linie über der Fläche
    const pr = minProf(RUN.pdg, RUN.until), PL = [];
    alongLine(Cs, (x, n, ux, un, u, s) => PL.push(P3(x, n, Math.min(ft(9000), pr.h(s)))), 0.4);
    proc.push({ p: PL, c: C_PROC, a: 0.85, dash: 60 });
    areaTag(Cs, 0.3, 0, 0, pr.h(len * 0.3), `Procedure design gradient ${(RUN.pdg * 100).toFixed(1)} %<small>then 3.3 % · 0.8 % above the surface</small>`, C_PROC, 3);
    pins.push(pinOf(W.x1, W.n1, W.e1 + 0.01));
    SLB.push({ html: 'DER runway 28<small>departure end of the runway</small>', cls: 'fx', c: C_PROC, p: P3(W.x1, W.n1, W.e1), pr: 2 });
    if (RUN.kind === 'sid') { const f = FIX.TOLVA, h = ft(4000); pins.push(pinOf(f.x, f.n, h)); fixLabel('TOLVA', h, 'at or above 4,000 ft'); }
    // Profil: höchstes Gelände quer über die Fläche
    PROF = [];
    const startS = RUN.sDer;
    alongLine(Cs, (x, n, ux, un, u, s) => {
      const hw = half(u); let g = 0; for (let y = -hw; y <= hw + 1e-6; y += 0.2) g = Math.max(g, terrKm(x + un * y, n - ux * y));
      PROF.push({ s: startS + s, g, lo: e0 + DEP.ois * s, hi: e0 + DEP.ois * s });
    }, 0.25);
  } else if (RUN.sc === 'star') {
    PROF = [];
    let s0 = 0;
    RUN.segs.forEach((g, i) => {
      const m = addArea({ key: 'arr' + i, col: AC.arr, alpha: 0.18 });
      ed(trayGeo(m.geometry, g.P, () => 2.5 * NM, () => 5 * NM, () => g.A, () => MOC.arr, 0.5), AC.arr);
      areaTag(g.P, 0.5, 1, 5 * NM, g.A, `Arrival route · MOC 984 ft<small>lowest altitude here ${altTxt(g.A)}</small>`, AC.arr, 4);
      hiTerr(g.at, AC.arr, `Highest terrain ${ftTxt(g.at.h)}`);
      const mid = [(g.P[0][0] + g.P[1][0]) / 2, (g.P[0][1] + g.P[1][1]) / 2]; mocArrow(mid[0], mid[1], g.A, MOC.arr, AC.arr);
      alongLine(g.P, (x, n, ux, un, u, s) => { let t = 0; for (let y = -2.5 * NM; y <= 2.5 * NM; y += 0.5) t = Math.max(t, terrKm(x + un * y, n - ux * y)); PROF.push({ s: s0 + s, g: t, lo: g.A - MOC.arr, hi: g.A }); }, 0.5);
      s0 += lineLen(g.P);
    });
    const P = [[FIX.LUNOR, ft(15000)], [FIX.KOPIT, ft(10000)], [FIX.RDY, HOLD.alt]].map(([f, h]) => P3(f.x, f.n, h));
    proc.push({ p: [...seg(P[0], P[1], 40), ...seg(P[1], P[2], 40)], c: C_PROC, a: 0.6, dash: 50 });
    for (const [id, h, t] of [['LUNOR', ft(15000), 'FL150 · 280 kt'], ['KOPIT', ft(10000), 'at or below FL100 · 250 kt'], ['RDY', HOLD.alt, 'IAF · 7,000 ft · 220 kt']]) { pins.push(pinOf(FIX[id].x, FIX[id].n, h)); fixLabel(id, h, t); }
  } else if (RUN.sc === 'app') {
    const ils = RUN.ils, R = FIX.RDY, I = FIX.ROSEL, Fp = FIX.FAP;
    const mI = addArea({ key: 'ini', col: AC.ini, alpha: 0.18 });
    const Pi = [[R.x, R.n], [I.x, I.n]], Pm = [[I.x, I.n], [Fp.x, Fp.n]];
    ed(trayGeo(mI.geometry, Pi, () => 2.5 * NM, () => 5 * NM, () => APP.ini.A, () => MOC.ini, 0.5), AC.ini);
    areaTag(Pi, 0.45, -1, 5 * NM, APP.ini.A, `Initial approach · MOC 984 ft<small>lowest altitude ${altTxt(APP.ini.A)}</small>`, AC.ini, 4);
    hiTerr(APP.ini.at, AC.ini, `Highest terrain ${ftTxt(APP.ini.at.h)}`);
    mocArrow((R.x + I.x) / 2, (R.n + I.n) / 2, APP.ini.A, MOC.ini, AC.ini);
    const mM = addArea({ key: 'int', col: AC.int, alpha: 0.2 });
    ed(trayGeo(mM.geometry, Pm, u => lerp(2.5 * NM, APP.fin.FW0 / 2, u), u => lerp(5 * NM, APP.fin.FW0, u), () => APP.int.A, () => MOC.int, 0.4), AC.int);
    areaTag(Pm, 0.35, 1, 4 * NM, APP.int.A, `Intermediate approach · MOC 492 ft<small>lowest altitude ${altTxt(APP.int.A)}</small>`, AC.int, 4);
    hiTerr(APP.int.at, AC.int, `Highest terrain ${ftTxt(APP.int.at.h)}`);
    mocArrow((I.x + Fp.x) / 2, (I.n + Fp.n) / 2, APP.int.A, MOC.int, AC.int);
    const wF = APP.fin.wF;
    if (ils) {
      // Hindernisbewertungsflächen (vereinfacht): steigen von kurz vor der Schwelle mit 2 %, weiter draussen 2.5 %
      const Pf = [at14(D_FAP), at14(0.06)], m = addArea({ key: 'oas', col: AC.oas, alpha: 0.2 });
      const hO = d => R14.e + 0.02 * Math.min(d, 3) + 0.025 * Math.max(0, d - 3);
      ed(trayGeo(m.geometry, Pf, u => wF(lerp(D_FAP, 0.06, u)) / 2, u => wF(lerp(D_FAP, 0.06, u)), u => hO(lerp(D_FAP, 0.06, u) - 0.06), () => 0, 0.3), AC.oas);
      areaTag(Pf, 0.45, -1, wF(D_FAP * 0.55), hO(D_FAP * 0.55), 'Obstacle assessment surfaces (simplified)<small>Precision approach: obstacles must stay below</small>', AC.oas, 4);
    } else {
      const P1 = [at14(D_FAP), at14(D_SDF)], P2 = [at14(D_SDF), at14(0)];
      const m1 = addArea({ key: 'fin1', col: AC.fin, alpha: 0.22 }), m2 = addArea({ key: 'fin2', col: AC.fin, alpha: 0.22 });
      ed(trayGeo(m1.geometry, P1, u => wF(lerp(D_FAP, D_SDF, u)) / 2, u => wF(lerp(D_FAP, D_SDF, u)), () => APP.sdf.A, () => MOC.fafNpa, 0.3), AC.fin);
      ed(trayGeo(m2.geometry, P2, u => wF(lerp(D_SDF, 0, u)) / 2, u => wF(lerp(D_SDF, 0, u)), () => APP.mda, () => MOC.fafNpa, 0.3), AC.fin);
      areaTag(P2, 0.4, -1, wF(D_SDF * 0.6), APP.mda, `Final approach · MOC 246 ft<small>after the step-down fix: MDA ${ftTxt(APP.mda)}</small>`, AC.fin, 4);
      areaTag(P1, 0.5, 1, wF(D_FAP * 0.8), APP.sdf.A, `Before the step-down fix<small>not below ${ftTxt(APP.sdf.A)}</small>`, AC.fin, 5);
      hiTerr(APP.fin.at, AC.fin, `Controlling obstacle ${ftTxt(APP.fin.at.h)}<small>+ 246 ft = OCA ${ftTxt(APP.fin.oca)}</small>`);
      hiTerr(APP.sdf.at, AC.fin, `Highest terrain before the SDF ${ftTxt(APP.sdf.at.h)}`);
      const [sx, sn] = at14(D_SDF); pins.push(pinOf(sx, sn, gpH(D_SDF), AC.fin));
      addSym('faf', sx, sn, gpH(D_SDF), AC.fin);
      SLB.push({ html: `SDF 4.5 NM<small>step-down fix · not below ${ftTxt(APP.sdf.A)}</small>`, cls: 'fx', c: AC.fin, p: P3(sx, sn, gpH(D_SDF)), pr: 3 });
    }
    if (!RUN.land) {
      // Fehlanflug: Fläche steigt mit 2.5 % vom Punkt des Durchstartens, MOC 98 ft
      const C = []; for (const p of RUN.own) if (p.s >= RUN.sMin) C.push([p.x, p.n]);
      const Cs = C.filter((_, i) => i % 4 === 0); Cs.push(C[C.length - 1]);
      const L = lineLen(Cs), m = addArea({ key: 'ma', col: AC.ma, alpha: 0.16 });
      const hp = u => Math.min(0.9 * NM + u * L * 0.15, 2.5 * NM), ht = u => 2 * hp(u);
      ed(trayGeo(m.geometry, Cs, hp, ht, (u, s) => Math.min(HOLD.alt, RUN.hMin + DEP.ois * s), () => MOC.maInt, 0.5), AC.ma);
      areaTag(Cs, 0.25, 1, ht(0.25), RUN.hMin + DEP.ois * L * 0.25, 'Missed approach · climb 2.5 %<small>MOC 98 ft, later 164 ft</small>', AC.ma, 4);
    }
    // Minimum: Strich quer über den Endanflug
    const [mx, mn] = at14(RUN.dMin), hm = RUN.hMin, px = Math.cos(R14.c), pn = -Math.sin(R14.c);
    moc.push({ p: seg(P3(mx - px * 0.6, mn - pn * 0.6, hm), P3(mx + px * 0.6, mn + pn * 0.6, hm), 8), c: C_BAD, a: 1 });
    SLB.push({ html: ils ? `DA ${ftTxt(hm)}<small>DH 200 ft · decide here</small>` : `MDA ${ftTxt(hm)}<small>MDH ${fmt(Math.round(ftOf(hm - R14.e) / 10) * 10)} ft · with CDFA used as a DA</small>`, cls: 'fx', c: C_BAD, p: P3(mx + px * 0.6, mn + pn * 0.6, hm), pr: 1 });
    // veröffentlichtes Verfahren: RDY 7000 → ROSEL 4000 → FAP 4000 → Gleitweg zur Schwelle
    const A = P3(R.x, R.n, HOLD.alt), B = P3(I.x, I.n, H_FAP), Cc = P3(Fp.x, Fp.n, H_FAP), D = P3(R14.x, R14.n, R14.e + TCH);
    proc.push({ p: [...seg(A, B, 40), ...seg(B, Cc, 30), ...seg(Cc, D, 60)], c: ils ? C_OK : C_PROC, a: 0.7, dash: 70 });
    for (const [f, h] of [[R, HOLD.alt], [I, H_FAP], [Fp, H_FAP]]) pins.push(pinOf(f.x, f.n, h));
    fixLabel('RDY', HOLD.alt, 'IAF · 7,000 ft', C_PROC, 2); fixLabel('ROSEL', H_FAP, 'IF · 4,000 ft', C_PROC, 2);
    addSym('faf', Fp.x, Fp.n, H_FAP, C_PROC);
    SLB.push({ html: `${ils ? 'FAP' : 'FAF'} 8.0 NM<small>4,000 ft · ${ils ? 'glide path 3°' : 'final approach fix'}</small>`, cls: 'fx', c: C_PROC, p: P3(Fp.x, Fp.n, H_FAP), pr: 2 });
    SLB.push({ html: `THR 14${ils ? '' : ' · MAPt'}<small>${ftTxt(R14.e)}</small>`, cls: 'fx', c: C_PROC, p: P3(R14.x, R14.n, R14.e), pr: 2, below: true });
    // Profil entlang des Endanflugkurses (Entfernung zur Schwelle)
    PROF = [];
    const segP = (P, w, lo, hi) => alongLine(P, (x, n, ux, un, u, s) => { let t = 0; const hw = w(u); for (let y = -hw; y <= hw + 1e-6; y += 0.3) t = Math.max(t, terrKm(x + un * y, n - ux * y)); PROF.push({ d: (R14.x - x) * R14.ux + (R14.n - n) * R14.un, g: t, lo: lo(u), hi: hi(u), x, n }); }, 0.4);
    segP(Pm, u => lerp(2.5 * NM, APP.fin.FW0 / 2, u), () => APP.int.A - MOC.int, () => APP.int.A);
    if (ils) segP([at14(D_FAP), at14(0)], u => wF(lerp(D_FAP, 0, u)) / 2, () => NaN, () => NaN);
    else { segP([at14(D_FAP), at14(D_SDF)], u => wF(lerp(D_FAP, D_SDF, u)) / 2, () => APP.sdf.A - MOC.fafNpa, () => APP.sdf.A); segP([at14(D_SDF), at14(0)], u => wF(lerp(D_SDF, 0, u)) / 2, () => APP.mda - MOC.fafNpa, () => APP.mda); }
  }
  tubeGeo(edges, areaLines.geometry); tubeGeo(proc, procL.geometry); tubeGeo(pins, pinL.geometry); tubeGeo(moc, mocLines.geometry);
  areaVis(); placeWind();
  rebuildLabels();
}
function areaVis() { areaG.visible = areaLines.visible = mocLines.visible = S.areas; secG.visible = secLines.visible = RUN.sc === 'hold' && S.sectors; msaG.visible = S.msa; ilsG.visible = S.areas && RUN.sc === 'app' && RUN.ils; }
