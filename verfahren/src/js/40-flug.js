// Die Flüge: Warteschleife (mit Wind, aus 05-rechnen.js), SID und gerader Abflug von Piste 28, STAR nach RDY,
// ILS- oder LOC-Anflug auf Piste 14 mit Landung oder Fehlanflug. Dazu die Schutzbereiche jeder Lage: Mindesthöhen
// aus dem Gelände plus Hindernisfreiheit nach PANS-OPS (vereinfacht). Alles wird im Voraus gerechnet (Zeitschritt DT).
const DT = 0.25;

/* ---------- seitlicher Weg aus Abschnitten ---------- */
// legs: { str: km } gerade; { dir: Wegpunkt, side: ±1 (0 = kürzer), R } Kurve, bis der Kurs zum Wegpunkt zeigt, dann gerade hin;
// { by: Wegpunkt, next: Kurs danach, R } vorher eindrehen (fly-by), endet auf der Linie durch den Wegpunkt mit dem neuen Kurs.
function lateral(x, n, hd, legs) {
  const P = [], ds = 0.05; let s = 0;
  const push = () => P.push({ x, n, hd, s });
  const fwd = d => { x += Math.sin(hd) * d; n += Math.cos(hd) * d; s += d; push(); };
  push();
  for (const L of legs) {
    if (L.str !== undefined) { let r = L.str; while (r > 1e-9) { const d = Math.min(ds, r); fwd(d); r -= d; } }
    else if (L.dir) {
      const f = L.dir;
      for (let k = 0; k < 40000; k++) {
        const want = Math.atan2(f.x - x, f.n - n), e = wrap(want - hd), side = L.side || Math.sign(e) || 1;
        if (Math.abs(e) <= ds / L.R * 1.01 || (L.side && k > 10 && Math.abs(e) < 0.05)) { hd = want; break; }
        hd += side * ds / L.R; fwd(ds);
      }
      let d = Math.hypot(f.x - x, f.n - n); while (d > 1e-6) { const q = Math.min(ds, d); fwd(q); d -= q; }
      x = f.x; n = f.n; L.s = s;
    } else if (L.by) {
      const f = L.by, c2 = L.next;
      hd = Math.atan2(f.x - x, f.n - n);
      const dl = wrap(c2 - hd), lead = L.R * Math.tan(Math.abs(dl) / 2);
      let d = Math.hypot(f.x - x, f.n - n) - lead; while (d > 1e-6) { const q = Math.min(ds, d); fwd(q); d -= q; }
      L.s0 = s;
      const side = Math.sign(dl) || 1, turn = Math.abs(dl); let done = 0;
      while (done < turn - 1e-9) { const q = Math.min(ds / L.R, turn - done); hd += side * q / 2; x += Math.sin(hd) * q * L.R; n += Math.cos(hd) * q * L.R; hd += side * q / 2; s += q * L.R; done += q; push(); }
      hd = c2; const e = (x - f.x) * Math.cos(c2) - (n - f.n) * Math.sin(c2); x -= Math.cos(c2) * e; n += Math.sin(c2) * e; P[P.length - 1].x = x; P[P.length - 1].n = n;
      L.s = s; // Wegpunkt etwa erreicht (Mitte der Kurve)
      L.sFix = L.s0 + lead;
    }
  }
  return P;
}
// den Weg in gleichen Zeitschritten abtasten; V(s) in kt, h(s) in km, cfg(s) → [Fahrwerk 0…1, Klappenstufe]
function timed(P, V, H, cfg) {
  const out = [], T0 = [];
  let t = 0; T0.push(0);
  for (let i = 1; i < P.length; i++) { const ds = P[i].s - P[i - 1].s, v = Math.max(20, (V(P[i].s) + V(P[i - 1].s)) / 2) * KT; t += ds / v; T0.push(t); }
  let j = 0;
  for (let k = 0, tt = 0; tt <= t + 1e-9; k++, tt = k * DT) {
    while (j < P.length - 2 && T0[j + 1] < tt) j++;
    const u = clamp((tt - T0[j]) / ((T0[j + 1] - T0[j]) || 1), 0, 1), a = P[j], b = P[j + 1] || a;
    const s = a.s + (b.s - a.s) * u, x = a.x + (b.x - a.x) * u, n = a.n + (b.n - a.n) * u, hd = a.hd + wrap(b.hd - a.hd) * u;
    const [g, f] = cfg ? cfg(s) : [0, 0];
    out.push({ x, n, h: H(s), hd, gs: V(s), s, g, f, t: tt });
  }
  for (let i = 0; i < out.length; i++) { const a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)]; out[i].v = (b.h - a.h) / ((b.t - a.t) || 1); out[i].bk = bankOf(out, i); }
  return { own: out, T: t };
}
// Querneigung aus der Kursänderung (für das Bild)
function bankOf(arr, i) {
  const a = arr[Math.max(0, i - 2)], b = arr[Math.min(arr.length - 1, i + 2)], dt = (b.t - a.t) || 1, om = wrap(b.hd - a.hd) / dt;
  return clamp(Math.atan(om * arr[i].gs * KT / G0), -30 * DEG, 30 * DEG);
}
const sToT = (run, s) => { const a = run.own; let lo = 0, hi = a.length - 1; if (s <= a[0].s) return 0; if (s >= a[hi].s) return a[hi].t; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (a[m].s < s) lo = m; else hi = m; } const u = (s - a[lo].s) / ((a[hi].s - a[lo].s) || 1); return a[lo].t + u * (a[hi].t - a[lo].t); };
const lerp = (a, b, u) => a + (b - a) * clamp(u, 0, 1);
const ramp = (s, s0, s1, a, b) => lerp(a, b, (s - s0) / ((s1 - s0) || 1));
const linePts = P => { const out = []; for (let i = 0; i < P.length; i += 4) out.push([P[i].x, P[i].n]); const l = P[P.length - 1]; out.push([l.x, l.n]); return out; };

/* ---------- Warteschleife ---------- */
function holdRun() {
  const high = S.lvl === 'high', h = high ? ft(15000) : HOLD.alt, tas = tasOf(HOLD.ias, h), legT = holdLegT(ftOf(h));
  const H = holdSim({ fx: HOLD.fix.x, fn: HOLD.fix.n, inb: HOLD.inb, right: S.turn === 'R', tas, wFrom: S.wdir * DEG, wKt: S.wkt, corr: S.corr, legT, arr: S.arr * DEG, laps: 2, dt: 0.1, name: 'RDY' });
  const own = [];
  for (let k = 0; k * DT <= H.tEnd + 1e-9; k++) {
    const i = Math.min(H.pts.length - 1, Math.round(k * DT / 0.1)), p = H.pts[i];
    own.push({ x: p.x, n: p.n, h, hd: p.hd, gs: tas, s: 0, g: 0, f: 0, t: k * DT, v: 0, ph: p.ph, tm: p.tm });
  }
  for (let i = 0; i < own.length; i++) { own[i].bk = bankOf(own, i); const a = own[Math.max(0, i - 1)], b = own[Math.min(own.length - 1, i + 1)]; own[i].gs = Math.hypot(b.x - a.x, b.n - a.n) / ((b.t - a.t) || 1) / KT; }
  const R = { sc: 'hold', own, T: own[own.length - 1].t, ev: H.ev, H, h, tas, legT, limit: holdLimit(ftOf(h)) };
  // Schutzbereich (vereinfacht): Kapsel um die Runde plus Rand, 5 NM Puffer
  const r = S.turn === 'R' ? 1 : -1, c = HOLD.inb, co = c + Math.PI, Rt = turnRadius(tas), L = tas * KT * legT;
  const sx = Math.cos(c) * r, sn = -Math.sin(c) * r; // zur Seite der Warteschleife
  const a = [HOLD.fix.x + sx * Rt, HOLD.fix.n + sn * Rt], b = [a[0] + Math.sin(co) * L, a[1] + Math.cos(co) * L];
  const r1 = Rt + 1.5 * NM + (high ? 1 * NM : 0), r2 = r1 + 5 * NM;
  let req = 0, at = null;
  const cx = (a[0] + b[0]) / 2, cn = (a[1] + b[1]) / 2;
  for (let X = cx - r2 - L; X <= cx + r2 + L; X += 0.25) for (let N = cn - r2 - L; N <= cn + r2 + L; N += 0.25) {
    if (!inData(X, N)) continue;
    const ux = b[0] - a[0], un = b[1] - a[1], q = clamp(((X - a[0]) * ux + (N - a[1]) * un) / (ux * ux + un * un), 0, 1), d = Math.hypot(X - a[0] - ux * q, N - a[1] - un * q);
    if (d > r2) continue;
    const f = d <= r1 ? 1 : 1 - (d - r1) / (r2 - r1), g = terrKm(X, N), v = g + MOC.hold * f;
    if (v > req) { req = v; at = { x: X, n: N, h: g, f }; }
  }
  R.area = { a, b, r1, r2, mha: up100(req), at };
  return R;
}

/* ---------- Abflug von Piste 28: SID mit Linkskurve oder gerade hinaus ---------- */
const TURN_ALT = ft(1800); // DER 1391 ft + 394 ft, aufgerundet
// Mindeststeigflug: ab 16 ft über dem Pistenende mit dem veröffentlichten Gradienten pdg bis zur Höhe until, dann 3.3 %
function minProf(pdg, until) {
  const h0 = R28.e1 + DEP.der, du = Math.max(0, (until - h0) / pdg);
  return { h: d => d <= du ? h0 + pdg * d : until + DEP.pdg * (d - du), d: h => h <= until ? (h - h0) / pdg : du + (h - until) / DEP.pdg };
}
function depPath(kind, prof) {
  const W = R28, sDer = W.L;
  return kind === 'sid'
    ? lateral(W.x, W.n, W.c, [{ str: sDer + Math.max(0.2, prof.d(TURN_ALT)) }, { dir: FIX.TOLVA, side: -1, R: turnRadius(185) }, { str: 3 }])
    : lateral(W.x, W.n, W.c, [{ str: sDer + 26 }]);
}
// nötiger Steiggradient: Hindernisfläche 2.5 % ab 16 ft (5 m) über dem Pistenende, plus 0.8 % der Strecke als Abstand.
// Hindernisse nahe am Pistenende, die nur bis 200 ft über dem Pistenende einen höheren Gradienten verlangen, zählen nicht.
// until: bis zu dieser Höhe gilt der höhere Gradient (das massgebende Hindernis plus 0.8 % der Strecke).
function depReq(P) {
  const W = R28, e0 = W.e1 + DEP.der, C = [];
  for (const p of P) if (p.s >= W.L) C.push([p.x, p.n]);
  let req = DEP.pdg, at = null, until = 0; const pen = [];
  alongLine(C, (x, n, ux, un, u, d) => {
    if (d < 0.3) return;
    const half = Math.min(DEP.half0 + d * Math.tan(DEP.splay), 3.7);
    for (let y = -half; y <= half + 1e-6; y += 0.2) {
      const X = x + un * y, N = n - ux * y, g = terrKm(X, N);
      if (g <= e0 + DEP.ois * d) continue; // unter der Hindernisfläche
      pen.push({ x: X, n: N, h: g, d });
      if (g - W.e1 <= DEP.closeIn) continue;
      const gr = (g - e0) / d + DEP.moc;
      until = Math.max(until, g + DEP.moc * d);
      if (gr > req) { req = gr; at = { x: X, n: N, h: g, d }; }
    }
  }, 0.2);
  return { req, at, pen, until: until ? up100(until) : 0 };
}
function depRun() {
  const W = R28, sDer = W.L, kind = S.dep;
  // veröffentlichter Gradient (auf 0.1 % aufgerundet) und die Höhe, bis zu der er gilt; der Weg hängt davon ab (Kurve auf 1800 ft)
  let pdg = DEP.pdg, until = 0, P = depPath(kind, minProf(pdg, until)), q = depReq(P);
  for (let i = 0; i < 4; i++) {
    const p2 = Math.ceil(q.req * 1000 - 1e-6) / 1000, u2 = q.until;
    if (Math.abs(p2 - pdg) < 1e-6 && u2 === until) break;
    pdg = p2; until = u2; P = depPath(kind, minProf(pdg, until)); q = depReq(P);
  }
  const minimum = S.climb === 'min', prof = minProf(pdg, until), grad = 0.07;
  const sLo = minimum ? sDer - DEP.der / pdg : 1.55; // Abheben: beim Minimum knapp vor dem Pistenende (16 ft über dem Ende)
  const eR = s => lerp(W.e, W.e1, s / W.L);
  const top = ft(kind === 'sid' ? 9000 : 8000);
  const H = s => s <= sLo ? eR(s) : Math.min(top, minimum ? prof.h(s - sDer) : eR(sLo) + grad * (s - sLo));
  const sTurn = kind === 'sid' ? (minimum ? sDer + prof.d(TURN_ALT) : sLo + (TURN_ALT - eR(sLo)) / grad) : Infinity;
  const legs = kind === 'sid' ? [{ str: sTurn }, { dir: FIX.TOLVA, side: -1, R: turnRadius(185) }, { str: 4 }] : [{ str: sDer + 26 }];
  P = lateral(W.x, W.n, W.c, legs);
  const vLo = 150;
  const V = s => s <= sLo ? Math.max(25, vLo * Math.sqrt(Math.max(0, s) / sLo)) : Math.min(250, vLo + 10 + (H(s) - W.e1) / ft(3000) * 90);
  const cfg = s => [s < sLo + 0.4 ? 1 : s < sLo + 1.4 ? 1 - (s - sLo - 0.4) : 0, H(s) - W.e1 < ft(1500) ? 2 : H(s) - W.e1 < ft(3000) ? 1 : 0];
  const R = Object.assign(timed(P, V, H, cfg), { sc: 'dep', kind, pdg, until, q, sDer, sLo, sTurn, minimum, ev: [] });
  const ev = (s, k, txt, c, x) => R.ev.push(Object.assign({ t: sToT(R, s), k, txt, c: c || 'info' }, x));
  const pdgTxt = (pdg * 100).toFixed(1) + ' %' + (until ? ' up to ' + altTxt(until) : '');
  ev(0, 'go', 'Take-off runway 28', 'info', { s: (kind === 'sid' ? 'SID TOLVA 1W' : 'Straight-out departure') + ' · climb gradient ' + pdgTxt });
  ev(sLo, 'lo', 'Lift-off', 'info', { s: minimum ? 'Flying exactly the published gradient' : 'Normal climb, about 7 %' });
  ev(sDer, 'der', 'Departure end of the runway (DER)', 'good', { s: 'Crossing at ' + fmt(ftOf(H(sDer) - W.e1)) + ' ft · the design assumes 16 ft' });
  if (until && minimum) ev(sDer + prof.d(until), 'pdg', 'Reaching ' + altTxt(until) + ': 3.3 % is enough from here', 'info', { s: 'The higher gradient was needed up to here' });
  if (kind === 'sid') {
    ev(sTurn, 'turn', 'Passing 1,800 ft: turn left direct TOLVA', 'good', { s: 'No turn below 394 ft above the DER' });
    const tol = legs[1].s; ev(tol, 'tol', 'TOLVA at ' + altTxt(H(tol)), H(tol) >= ft(4000) ? 'good' : 'warn', { s: 'Restriction: at or above 4,000 ft' });
  }
  const lag = q.pen.filter(p => p.d > 6).sort((a, b) => b.h - a.h)[0];
  if (kind !== 'sid' && lag) ev(sDer + lag.d, 'obs', 'Abeam the Lägern ridge', 'warn', { s: 'Terrain ' + ftTxt(lag.h) + ', clearance ' + ftTxt(H(sDer + lag.d) - lag.h) });
  R.ev.sort((a, b) => a.t - b.t);
  return R;
}

/* ---------- STAR LUNOR 1R nach RDY ---------- */
function starRun() {
  const c2 = Math.atan2(FIX.RDY.x - FIX.KOPIT.x, FIX.RDY.n - FIX.KOPIT.n), c1 = Math.atan2(FIX.KOPIT.x - FIX.LUNOR.x, FIX.KOPIT.n - FIX.LUNOR.n);
  const L1 = { by: FIX.KOPIT, next: c2, R: turnRadius(tasOf(250, ft(10000))) };
  const P0 = lateral(FIX.LUNOR.x, FIX.LUNOR.n, c1, [L1]);
  const last = P0[P0.length - 1], rest = Math.hypot(FIX.RDY.x - last.x, FIX.RDY.n - last.n);
  const P = lateral(FIX.LUNOR.x, FIX.LUNOR.n, c1, [Object.assign({}, L1), { str: rest + 2 }]);
  const sK = L1.sFix, sR = P[P.length - 1].s - 2;
  const H = s => s <= sK ? ramp(s, 0, sK, ft(15000), ft(10000)) : ramp(s, sK, sR, ft(10000), HOLD.alt);
  const V = s => { const h = H(s); return s <= sK ? ramp(s, 0, sK, 280, 250) : ramp(s, sK, sR, 250, 220); };
  const R = Object.assign(timed(P, s => tasOf(V(s), H(s)), H, () => [0, 0]), { sc: 'star', sK, sR, ev: [], ias: V });
  for (const o of R.own) o.ias = V(o.s);
  const ev = (s, k, txt, c, x) => R.ev.push(Object.assign({ t: sToT(R, s), k, txt, c: c || 'info' }, x));
  ev(0, 'lunor', 'LUNOR: start of STAR LUNOR 1R', 'info', { s: 'FL150, 280 kt' });
  ev(sK, 'kopit', 'KOPIT: at or below FL100, 250 kt', 'good', { s: 'Crossing at ' + altTxt(H(sK)) });
  ev(sR, 'rdy', 'RDY (IAF) at 7,000 ft, 220 kt', 'good', { s: 'End of the STAR: hold, or start the approach' });
  // Schutzbereiche: 5 NM beiderseits, Hauptzone 2.5 NM, MOC 984 ft
  const seg = (a, b) => [[a.x, a.n], [b.x, b.n]];
  R.segs = [seg(FIX.LUNOR, FIX.KOPIT), seg(FIX.KOPIT, FIX.RDY)].map(Pl => { const m = areaMin(Pl, () => 2.5 * NM, () => 5 * NM, MOC.arr); return { P: Pl, req: m.req, A: up100(m.req), at: m.at }; });
  return R;
}

/* ---------- Anflug auf Piste 14: ILS oder LOC, Landung oder Fehlanflug ---------- */
const APP = {}, D_SDF = 4.5 * NM;
function approachAreas() {
  // Anfangsanflug RDY → ROSEL: 5 NM beiderseits (Hauptzone 2.5 NM), MOC 984 ft
  const ini = areaMin([[FIX.RDY.x, FIX.RDY.n], [FIX.ROSEL.x, FIX.ROSEL.n]], () => 2.5 * NM, () => 5 * NM, MOC.ini);
  // Zwischenanflug ROSEL → FAP: von 5 NM auf die Breite des Endanflugs, MOC 492 ft
  const FW0 = 1.9 * NM, FW1 = 0.8 * NM; // ganzer Endanflugbereich halb: beim FAF, bei der Schwelle (vereinfacht)
  const int = areaMin([[FIX.ROSEL.x, FIX.ROSEL.n], [FIX.FAP.x, FIX.FAP.n]], u => lerp(2.5 * NM, FW0 / 2, u), u => lerp(5 * NM, FW0, u), MOC.int);
  // Endanflug LOC FAF → Schwelle (MAPt), MOC 246 ft, mit Stufenpunkt (step-down fix) SDF bei 4.5 NM:
  // vor dem SDF zählt das Gelände bis dort, danach nur noch das Gelände zwischen SDF und Schwelle.
  const wF = d => lerp(FW1, FW0, d / D_FAP), sub = (d0, d1) => areaMin([at14(d0), at14(d1)], u => wF(lerp(d0, d1, u)) / 2, u => wF(lerp(d0, d1, u)), MOC.fafNpa);
  const fin1 = sub(D_FAP, D_SDF), fin2 = sub(D_SDF, 0);
  const fin = { req: fin2.req, at: fin2.at };
  APP.ini = { req: ini.req, A: up100(ini.req), at: ini.at };
  APP.int = { req: int.req, A: up100(int.req), at: int.at };
  APP.fin = { req: fin.req, oca: up10(fin.req), at: fin.at, FW0, FW1, wF };
  APP.sdf = { req: fin1.req, A: up10(fin1.req), at: fin1.at };
  APP.da = up10(R14.e + ft(200)); // ILS CAT I: DH 200 ft
  APP.mda = Math.max(up10(fin.req), up10(R14.e + ft(250))); // LOC: OCA oder Systemminimum 250 ft
  APP.dDA = (APP.da - R14.e - TCH) / Math.tan(GP);
  APP.dMDA = (APP.mda - R14.e - TCH) / Math.tan(GP);
}
function appRun() {
  const ils = S.app === 'ils', land = S.vis === 'land', dMin = ils ? APP.dDA : APP.dMDA, hMin = ils ? APP.da : APP.mda;
  const L1 = { by: FIX.ROSEL, next: R14.c, R: turnRadius(tasOf(190, ft(4000))) };
  const P0 = lateral(FIX.RDY.x, FIX.RDY.n, C_INI, [L1]);
  const e = P0[P0.length - 1], dNow = (R14.x - e.x) * R14.ux + (R14.n - e.n) * R14.un; // km bis zur Schwelle
  const sThr = e.s + dNow, sMin = sThr - dMin, gaG = 0.06;
  const sTurn = sMin + (ft(3000) - hMin) / gaG;
  const legs = [Object.assign({}, L1), land ? { str: dNow + 1.9 } : { str: sTurn - e.s }];
  if (!land) legs.push({ dir: FIX.RDY, side: -1, R: turnRadius(tasOf(200, ft(3500))) });
  const P = lateral(FIX.RDY.x, FIX.RDY.n, C_INI, legs);
  const sIF = sThr - D_IF, sFAP = sThr - D_FAP, sTd = sThr + 0.35, sEnd = P[P.length - 1].s;
  const H = s => {
    if (!land && s > sMin) return Math.min(HOLD.alt, hMin + gaG * (s - sMin));
    if (s <= sIF) return ramp(s, 0, sIF, HOLD.alt, H_FAP);
    if (s <= sFAP) return H_FAP;
    if (s <= sTd) return Math.max(R14.e, gpH(sThr - s) - (s > sThr - 0.3 ? ft(50) * smooth(s, sThr - 0.3, sTd) : 0));
    return lerp(R14.e, R14.e1, (s - sThr) / R14.L);
  };
  const ias = s => {
    if (!land && s > sMin) return Math.min(210, 140 + (s - sMin) * 6);
    if (s <= sIF) return ramp(s, 0, sIF, 220, 180);
    if (s <= sFAP) return ramp(s, sIF, sFAP, 180, 160);
    if (s <= sTd) return ramp(s, sFAP, sThr - 2 * NM, 160, 140);
    return Math.max(25, 140 - (s - sTd) * 75);
  };
  const cfg = s => {
    if (!land && s > sMin) return [s < sMin + 0.8 ? 1 : 0, s < sMin + 3 ? 3 : s < sMin + 7 ? 1 : 0];
    const g = smooth(s, sFAP - 3.5, sFAP - 1.5);
    return [g, s < sIF ? 1 : s < sFAP - 2 ? 2 : s < sFAP ? 3 : 5];
  };
  const R = Object.assign(timed(P, s => tasOf(ias(s), H(s)), H, cfg), { sc: 'app', ils, land, sThr, sIF, sFAP, sMin, hMin, dMin, sTurn, sTd, ev: [] });
  for (const o of R.own) o.ias = ias(o.s);
  const ev = (s, k, txt, c, x) => R.ev.push(Object.assign({ t: sToT(R, s), k, txt, c: c || 'info' }, x));
  ev(0, 'iaf', 'RDY (IAF): initial approach', 'info', { s: 'Leave the hold, descend to 4,000 ft · MOC 984 ft' });
  ev(sIF, 'if', 'ROSEL (IF): intermediate approach', 'info', { s: 'Established on the final course ' + d3(R14.c) + ' · MOC 492 ft' });
  ev(sFAP, 'faf', ils ? 'FAP: glide path captured, 3°' : 'FAF: start the continuous descent (CDFA)', 'good', { s: ils ? 'Final approach: precision, no fixed MOC' : 'Final approach: MOC 246 ft' });
  ev(sThr - (ft(1000) / Math.tan(GP)), 'stab', '1,000 ft above the runway: stable', 'info', { s: 'Gear down, landing flaps, speed and path stable' });
  ev(sMin - 0.8, 'appr', 'Approaching minimum', 'info', { s: ils ? 'DA ' + ftTxt(hMin) : 'MDA ' + ftTxt(hMin) });
  if (land) {
    ev(sMin, 'min', 'MINIMUM: runway in sight, continue', 'good', { s: (ils ? 'DA ' : 'MDA ') + ftTxt(hMin) + ' · visual reference' });
    ev(sTd, 'td', 'Touchdown runway 14', 'good', { s: 'About 350 m behind the threshold' });
  } else {
    ev(sMin, 'ga', 'MINIMUM: no visual reference, GO AROUND', 'bad', { s: (ils ? 'At the DA ' : 'At the MDA (CDFA, used as a DA) ') + ftTxt(hMin) });
    ev(sMin + 0.5, 'map', 'Missed approach: climb straight ahead to 3,000 ft', 'info', { s: 'The procedure assumes a 2.5 % climb' });
    ev(sTurn, 'mat', 'Passing 3,000 ft: turn left direct RDY', 'info', { s: 'Climb to 7,000 ft, then hold at RDY' });
    ev(sEnd - 0.2, 'rdy', 'Back at RDY: hold', 'good', { s: 'Ask ATC for another approach or divert' });
  }
  R.ev.sort((a, b) => a.t - b.t);
  R.P = P;
  return R;
}
