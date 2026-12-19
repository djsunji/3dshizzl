// Rechenkern des PBN-Modells (auch mit node prüfbar, siehe ../pruefen.js): Wegpunkte, zwei erfundene Anflugverfahren auf Piste 24
// von Talheim (RNP Z mit LPV, LNAV/VNAV, LNAV und RNP Y (AR) mit RF-Kurven durch das Tal), Bahn aus den Leg-Typen IF, TF, CF, DF, RF
// mit Fly-by- und Fly-over-Kurven, Höhenprofil, Geschwindigkeiten, Querneigung, Windeinfluss, Temperaturfehler der Baro-VNAV,
// Navigationsspezifikationen, Fehleranteile (PDE, FTE, NSE) und Übungsfragen.
// Bild und Rechnung: 1 Einheit = 1 km, x nach Osten, z nach Süden (Nord = −z), Höhen in ft. Richtungen rechtweisend.
const NMK = 1.852, FTK = 0.0003048, G0 = 9.80665, KT = 0.514444;
const w360 = a => ((a % 360) + 360) % 360;
const w180 = a => { const b = w360(a); return b > 180 ? b - 360 : b; };
const D2R = Math.PI / 180;
const r3 = a => String(Math.round(w360(a)) % 360).padStart(3, '0');
function dirT(t) { const r = t * D2R; return { x: Math.sin(r), z: -Math.cos(r) }; }
function brgT(a, b) { return w360(Math.atan2(b.x - a.x, -(b.z - a.z)) / D2R); }
const dist = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);
const add = (p, d, L) => ({ x: p.x + d.x * L, z: p.z + d.z * L });
// rechts der Richtung t (Einheitsvektor)
const rightOf = t => dirT(t + 90);

/* ---------- Flugplatz und Wegpunkte ---------- */
// Talheim (erfunden): Piste 06/24, 2,800 m, Schwelle 24 im Ursprung, 1,500 ft. Endanflug 240° rechtweisend, Gleitweg 3°, TCH 50 ft.
const THR_FT = 1500, TCH = 50, GPA = 3, RWY_TRK = 240, RWY_LEN = 2.8;
const THR = { x: 0, z: 0 };
const RWY_END = add(THR, dirT(RWY_TRK), RWY_LEN);
const FIN = dirT(RWY_TRK + 180);                         // von der Schwelle in den Anflug hinaus (060)
const glideFt = dKm => THR_FT + TCH + dKm * Math.tan(GPA * D2R) / FTK;   // Höhe auf dem 3°-Pfad, dKm vor der Schwelle
const glideKm = ft => (ft - THR_FT - TCH) * FTK / Math.tan(GPA * D2R);
const FIX = {};
function fix(id, p, o) { FIX[id] = Object.assign({ id, x: p.x, z: p.z }, o || {}); return FIX[id]; }
// RNP Z RWY 24: T-Anordnung im offenen Land nordöstlich des Tals, gerader Endanflug durch das Tal
fix('RW24', THR, { ft: THR_FT + TCH, fo: true, role: 'MAPt' });
fix('ENZIA', add(THR, FIN, glideKm(3200)), { ft: 3200, role: 'FAF' });
fix('OBRAL', add(THR, FIN, 10 * NMK), { ft: 4000, role: 'IF' });
fix('KUNDO', add(FIX.OBRAL, dirT(330), 5 * NMK), { ft: 5000, role: 'IAF' });
fix('LIRAS', add(FIX.OBRAL, dirT(150), 5 * NMK), { ft: 5000, role: 'IAF' });
// Fehlanflug: über der Schwelle (Fly-over), CF 240 bis MIKAL (Fly-over), dann DF nach SEPAS (Linkskurve, Warteschleife im Becken)
fix('MIKAL', add(THR, dirT(RWY_TRK), 4 * NMK), { fo: true, role: 'MA' });
fix('SEPAS', add(FIX.MIKAL, dirT(120), 5.5), { ft: 6000, role: 'MAHF' });
// RNP Y RWY 24 (AR): aus dem Seitental im Norden, RF links um einen Sporn, TF, RF rechts (120°) auf einen kurzen Endanflug
const AR = (() => {
  const J = add(THR, FIN, 1.5 * NMK), R2 = 2.2, R1 = 3.0, Ltf = 3.0;
  const C2 = add(J, dirT(RWY_TRK + 90), R2);               // Rechtskurve: Mitte rechts der Bahn (bei Kurs 240 also auf 330)
  const S2 = add(C2, dirT(120 - 90), R2);                  // Beginn bei Kurs 120: Mitte liegt rechts, also Punkt = Mitte − rechts
  const P2 = add(S2, dirT(120), -Ltf);
  const C1 = add(P2, dirT(120 - 90), R1);                  // Linkskurve: Mitte links der Bahn (bei Kurs 120 auf 030)
  const S1 = add(C1, dirT(180 + 90), R1);                  // Beginn bei Kurs 180: links ist 090, Punkt = Mitte − links
  const IAF = add(S1, dirT(180), -8);
  return { J, R1, R2, C1, C2, S1, P2, S2, IAF };
})();
fix('WILDA', AR.IAF, { ft: 5000, role: 'IAF' });
fix('SOLMA', AR.S1, { role: 'FAP' });
fix('KIRBO', AR.P2, {});
fix('TAVEL', AR.S2, {});
fix('JORIN', AR.J, {});
fix('ARC1', AR.C1, { centre: true });
fix('ARC2', AR.C2, { centre: true });

/* ---------- Verfahren als Leg-Liste ---------- */
// t: IF, TF, CF (crs), DF (turn L/R), RF (c = Mittelpunkt, turn L/R); rnp: Navigationsgenauigkeit des Legs (NM)
// final: true ab dem FAF/FAP (Höhe dann vom 3°-Pfad); fo am Wegpunkt: Fly-over
const MISSED = [{ t: 'CF', f: 'MIKAL', crs: 240, rnp: 1, ma: true }, { t: 'DF', f: 'SEPAS', turn: 'L', rnp: 1, ma: true }];
const PROCS = {
  z: { id: 'z', name: 'RNP Z RWY 24', short: 'RNP Z', legs: [{ t: 'IF', f: 'KUNDO', rnp: 1 }, { t: 'TF', f: 'OBRAL', rnp: 1 }, { t: 'TF', f: 'ENZIA', rnp: 1 }, { t: 'TF', f: 'RW24', rnp: 0.3, final: true }, ...MISSED] },
  y: { id: 'y', name: 'RNP Y RWY 24 (AR)', short: 'RNP Y (AR)', legs: [{ t: 'IF', f: 'WILDA', rnp: 1 }, { t: 'TF', f: 'SOLMA', rnp: 1 }, { t: 'RF', f: 'KIRBO', c: 'ARC1', turn: 'L', rnp: 'ar', final: true }, { t: 'TF', f: 'TAVEL', rnp: 'ar', final: true }, { t: 'RF', f: 'JORIN', c: 'ARC2', turn: 'R', rnp: 'ar', final: true }, { t: 'TF', f: 'RW24', rnp: 'ar', final: true }, ...MISSED] },
};
const MA_FT = 6000, MA_GRAD = 0.08;                         // Fehlanflug: 8 % Steigung bis 6,000 ft (gerundet für die A321neo)

/* ---------- Kurvenradius ---------- */
// R = V² / (g · tan φ), V Grundgeschwindigkeit in kt, φ Querneigung in Grad → km
const turnR = (gsKt, bank) => Math.pow(gsKt * KT, 2) / (G0 * Math.tan((bank || 25) * D2R)) / 1000;
// Querneigung für eine Kurve mit Radius rKm bei GS gsKt
const bankFor = (gsKt, rKm) => rKm > 0 ? Math.atan(Math.pow(gsKt * KT, 2) / (G0 * rKm * 1000)) / D2R : 0;
// Fly-by: Kurvenbeginn vor dem Wegpunkt (turn anticipation) Y = R · tan(Δ/2)
const turnAnticip = (rKm, dDeg) => rKm * Math.tan(Math.abs(dDeg) * D2R / 2);

/* ---------- Winddreieck (wie im Winddreieck-Modell) ---------- */
function windVec(wd, ws) { const d = dirT(wd + 180); return { x: d.x * ws, z: d.z * ws }; }
function forTrack(trk, tas, wd, ws) {
  ws = ws || 0; const s = ws * Math.sin((wd - trk) * D2R) / tas;
  if (Math.abs(s) >= 1) return { hdg: trk, wca: 0, gs: tas, ok: false };
  const wca = Math.asin(s) / D2R, gs = tas * Math.cos(wca * D2R) - ws * Math.cos((wd - trk) * D2R);
  return { hdg: w360(trk + wca), wca, gs, ok: gs > 0 };
}

/* ---------- Bahn bauen ---------- */
// Teile: { k:'line', a, b } und { k:'arc', c, r, a0 (Kurs am Anfang), sw (Grad, + rechts) }, dazu numerisch geflogene Stücke { k:'pts', p:[…] }
// o: { flyover: { id: true } (zusätzliche Fly-over), gs: kt für Fly-by-Kurven, bank, rfAsFlyBy: RF als zwei TF mit Fly-by }
function arcPt(c, r, trk, sw) { const n = dirT(trk + (sw >= 0 ? 90 : -90)); return { x: c.x - n.x * r, z: c.z - n.z * r }; }
function lineTrk(s) { return brgT(s.a, s.b); }
function segLen(s) { return s.k === 'line' ? dist(s.a, s.b) : s.k === 'arc' ? s.r * Math.abs(s.sw) * D2R : s.p.reduce((L, p, i) => i ? L + dist(s.p[i - 1], p) : 0, 0); }
// numerisch fliegen: von p mit Kurs h auf eine Linie (Punkt q, Kurs t) einkurven, Abfangwinkel höchstens 45°, Radius r
function flyToLine(p, h, q, t, r, turnHint) {
  const out = [{ x: p.x, z: p.z }], ds = 0.01, d = dirT(t), n = rightOf(t);
  let x = p.x, z = p.z, hd = h, first = turnHint ? (turnHint === 'R' ? 1 : -1) : 0;
  for (let i = 0; i < 6000; i++) {
    const xt = (x - q.x) * n.x + (z - q.z) * n.z;            // + = rechts der Linie
    const want = w360(t - Math.max(-45, Math.min(45, xt * 70)));
    let e = w180(want - hd);
    if (first) { if (Math.abs(e) < 2 || Math.sign(e) !== first && Math.abs(w180(hd - h)) > 20) first = 0; else e = first * Math.max(Math.abs(e), 1); }
    const maxT = ds / r / D2R; hd = w360(hd + Math.max(-maxT, Math.min(maxT, e)));
    const v = dirT(hd); x += v.x * ds; z += v.z * ds; out.push({ x, z });
    if (Math.abs(xt) < 0.004 && Math.abs(w180(hd - t)) < 0.6) break;
  }
  const last = out[out.length - 1], al = (last.x - q.x) * d.x + (last.z - q.z) * d.z;
  out.push({ x: q.x + d.x * al, z: q.z + d.z * al });
  return { pts: out, along: al };
}
// numerisch: von p mit Kurs h direkt zu f (DF), Kurvenrichtung turn (oder kürzeste)
function flyDirect(p, h, f, r, turn) {
  const out = [{ x: p.x, z: p.z }], ds = 0.01; let x = p.x, z = p.z, hd = h, sg = turn === 'R' ? 1 : turn === 'L' ? -1 : 0;
  for (let i = 0; i < 6000; i++) {
    const want = brgT({ x, z }, f); let e = w180(want - hd);
    if (sg && Math.abs(e) > 3) e = sg * (e * sg > 0 ? Math.abs(e) : 360 - Math.abs(e)); else sg = 0;
    if (Math.abs(e) < 0.3) break;
    const maxT = ds / r / D2R; hd = w360(hd + Math.max(-maxT, Math.min(maxT, e)));
    const v = dirT(hd); x += v.x * ds; z += v.z * ds; out.push({ x, z });
  }
  return { pts: out, end: { x, z } };
}
function buildPath(procId, o) {
  o = o || {}; const P = PROCS[procId], fo = o.flyover || {}, gs = o.gs || 180, bank = o.bank || 25;
  // RF als Fly-by-Paar: Schnittpunkt der Tangenten an Anfang und Ende des Bogens
  let legs = P.legs.map(l => Object.assign({}, l));
  if (o.rfAsFlyBy) {
    const L2 = []; let prev = null;
    for (const l of legs) {
      if (l.t === 'RF') {
        const a = FIX[prev], b = FIX[l.f], c = FIX[l.c], sg = l.turn === 'R' ? 1 : -1;
        const t0 = w360(brgT(c, a) + sg * 90), t1 = w360(brgT(c, b) + sg * 90), half = Math.abs(w180(t1 - t0)) / 2, r = dist(c, a);
        const k = r * Math.tan(half * D2R), ip = add(a, dirT(t0), k), id = 'IP_' + l.f;
        FIX[id] = { id, x: ip.x, z: ip.z, virt: true };
        L2.push({ t: 'TF', f: id, rnp: l.rnp, final: l.final }, { t: 'TF', f: l.f, rnp: l.rnp, final: l.final });
      } else L2.push(l);
      prev = l.f;
    }
    legs = L2;
  }
  // 1. Grundgeometrie: Linien und Bögen von Wegpunkt zu Wegpunkt
  const raw = []; let prevF = null;
  for (let i = 0; i < legs.length; i++) {
    const l = legs[i], f = FIX[l.f];
    if (l.t === 'IF') { prevF = f; continue; }
    if (l.t === 'TF') raw.push({ k: 'line', a: { x: prevF.x, z: prevF.z }, b: { x: f.x, z: f.z }, leg: i });
    else if (l.t === 'CF') { const d = dirT(l.crs), L = Math.max(1, dist(prevF, f) + 1); raw.push({ k: 'line', a: add(f, d, -L), b: { x: f.x, z: f.z }, leg: i, cf: true }); }
    else if (l.t === 'RF') {
      const c = FIX[l.c], sg = l.turn === 'R' ? 1 : -1, r = dist(c, prevF), a0 = w360(brgT(c, prevF) + sg * 90), a1 = w360(brgT(c, f) + sg * 90);
      let sw = w180(a1 - a0); if (Math.sign(sw) !== sg) sw += sg * 360;
      raw.push({ k: 'arc', c: { x: c.x, z: c.z }, r, a0, sw, leg: i });
    } else if (l.t === 'DF') raw.push({ k: 'df', f: { x: f.x, z: f.z }, turn: l.turn, leg: i });
    prevF = f;
  }
  // 2. Übergänge: Fly-by (Bogen, Kurve vor dem Punkt) oder Fly-over (Kurve nach dem Punkt, numerisch geflogen)
  const segs = [];
  let cur = null;                                          // letzter Punkt und Kurs
  const endOf = s => s.k === 'line' ? { p: s.b, h: lineTrk(s) } : s.k === 'arc' ? { p: arcPt(s.c, s.r, s.a0 + s.sw, s.sw), h: w360(s.a0 + s.sw) } : { p: s.p[s.p.length - 1], h: s.h };
  for (let i = 0; i < raw.length; i++) {
    const s = raw[i];
    if (s.k === 'df') {
      const st = cur || { p: s.f, h: 0 }, r = turnR(o.gsMa || gs, bank), d = flyDirect(st.p, st.h, s.f, r, s.turn);
      const tail = { k: 'line', a: d.end, b: s.f, leg: s.leg };
      segs.push({ k: 'pts', p: d.pts, leg: s.leg, h: brgT(d.end, s.f) }); segs.push(tail); cur = endOf(tail); continue;
    }
    if (s.k === 'line' && s.cf && cur) { const d = dirT(lineTrk(s)), al = (cur.p.x - s.b.x) * d.x + (cur.p.z - s.b.z) * d.z; s.a = add(s.b, d, Math.min(-0.2, al)); }
    if (segs.length && cur) {
      const prevLeg = legs[segs[segs.length - 1].leg], jf = FIX[prevLeg.f], flyOver = !!(jf.fo || fo[jf.id]);
      const inH = cur.h, outH = s.k === 'line' ? lineTrk(s) : s.a0, dT = w180(outH - inH);
      if (Math.abs(dT) > 0.5 && s.k === 'line') {
        const r = turnR(prevLeg.ma || legs[s.leg].ma ? (o.gsMa || gs) : gs, bank);
        if (flyOver) {
          const fl = flyToLine(cur.p, inH, s.a, outH, r, dT > 0 ? 'R' : 'L');
          segs.push({ k: 'pts', p: fl.pts, leg: s.leg, h: outH, fo: jf.id });
          const d = dirT(outH), L = dist(s.a, s.b); if (fl.along < L) s.a = add(s.a, d, fl.along);
        } else {
          const Y = turnAnticip(r, dT), pl = segs[segs.length - 1], avail = pl.k === 'line' ? dist(pl.a, pl.b) : 0, next = dist(s.a, s.b);
          if (Y <= avail * 0.98 && Y <= next * 0.98) {
            if (pl.k === 'line') { const d0 = dirT(inH); pl.b = add(pl.b, d0, -Y); }
            const d1 = dirT(outH); s.a = add(s.a, d1, Y);
            const c = add(pl.b, rightOf(inH), dT > 0 ? r : -r);
            segs.push({ k: 'arc', c, r, a0: inH, sw: dT, leg: s.leg, fb: jf.id });
          } else {
            // Kurve zu weit für die Legs: so früh wie möglich beginnen, mit dem Radius fliegen, die nächste Bahn abfangen (Überschiessen)
            const Y2 = Math.min(Y, avail * 0.98); if (pl.k === 'line') pl.b = add(pl.b, dirT(inH), -Y2);
            const fl = flyToLine(pl.k === 'line' ? pl.b : cur.p, inH, s.a, outH, r, dT > 0 ? 'R' : 'L');
            segs.push({ k: 'pts', p: fl.pts, leg: s.leg, h: outH, fo: jf.id, fbw: true }); cur = { p: fl.pts[fl.pts.length - 1], h: outH };
          }
        }
      }
    }
    // schon weiter als der Anfang der Linie (nach Fly-over oder weiter Kurve): Anfang nachziehen, ganz überflogen → weglassen
    if (s.k === 'line' && cur && segs.length) { const d = dirT(lineTrk(s)), L = dist(s.a, s.b), al = (cur.p.x - s.a.x) * d.x + (cur.p.z - s.a.z) * d.z; if (al >= L - 0.01) continue; if (al > 0.001) s.a = add(s.a, d, al); }
    segs.push(s); cur = endOf(s);
  }
  // 3. Punkte alle ds km mit Weg s, Kurs, Krümmung (1/km, + rechts) und Leg
  const ds = 0.05, X = [], Z = [], Sx = [], TRK = [], K = [], LEG = [], KIND = [];
  let sAcc = 0;
  const push = (x, z, t, k, leg, kind) => { if (X.length) sAcc += Math.hypot(x - X[X.length - 1], z - Z[Z.length - 1]); X.push(x); Z.push(z); Sx.push(sAcc); TRK.push(w360(t)); K.push(k); LEG.push(leg); KIND.push(kind); };
  for (const s of segs) {
    const L = segLen(s);
    if (s.k === 'line') { const t = lineTrk(s), n = Math.max(1, Math.ceil(L / ds)); for (let j = X.length ? 1 : 0; j <= n; j++) { const u = j / n; push(s.a.x + (s.b.x - s.a.x) * u, s.a.z + (s.b.z - s.a.z) * u, t, 0, s.leg, s.cf ? 'CF' : legs[s.leg].t === 'DF' ? 'DF' : 'TF'); } }
    else if (s.k === 'arc') { const n = Math.max(2, Math.ceil(L / ds)), kind = s.fb ? 'fly-by' : 'RF'; for (let j = 1; j <= n; j++) { const t = s.a0 + s.sw * j / n, p = arcPt(s.c, s.r, t, s.sw); push(p.x, p.z, t, (s.sw > 0 ? 1 : -1) / s.r, s.leg, kind); } }
    else { const p = s.p, kind = s.fbw ? 'fly-by' : s.fo ? 'fly-over' : 'DF'; let last = null; for (let j = 1; j < p.length; j += 5) { const q = p[j], t = last ? brgT(last, q) : (TRK.length ? TRK[TRK.length - 1] : 0); push(q.x, q.z, t, 0, s.leg, kind); last = q; } }
  }
  // Krümmung der numerisch geflogenen Stücke aus der Kursänderung
  for (let i = 1; i < X.length - 1; i++) if (KIND[i] === 'fly-over' || KIND[i] === 'DF' || (KIND[i] === 'fly-by' && !K[i])) { const dt = w180(TRK[i + 1] - TRK[i - 1]), dl = Sx[i + 1] - Sx[i - 1]; K[i] = dl > 1e-6 ? dt * D2R / dl : 0; }
  // 4. Wege der Wegpunkte, Schwelle, FAF
  const near = f => { let b = 0, bd = 1e9; for (let i = 0; i < X.length; i++) { const d = (X[i] - f.x) ** 2 + (Z[i] - f.z) ** 2; if (d < bd) { bd = d; b = i; } } return { i: b, s: Sx[b], off: Math.sqrt(bd) }; };
  const fixS = {};
  for (const l of legs) { const f = FIX[l.f]; if (!fixS[f.id] || l.ma) { const n = near(f); if (!l.ma || n.s > (fixS.RW24 ? fixS.RW24.s : 0)) fixS[f.id] = Object.assign({ leg: l }, n); } }
  // Schwelle auf der Bahn: erster Punkt nahe RW24
  let iThr = 0, bd = 1e9; for (let i = 0; i < X.length; i++) { if (legs[LEG[i]].ma) break; const d = (X[i] - THR.x) ** 2 + (Z[i] - THR.z) ** 2; if (d < bd) { bd = d; iThr = i; } }
  const sThr = Sx[iThr], firstFinal = legs.findIndex(l => l.final), fafId = legs[firstFinal - 1] ? legs[firstFinal - 1].f : null;
  const sFaf = fafId ? fixS[fafId].s : 0;
  return { proc: P, legs, X, Z, S: Sx, TRK, K, LEG, KIND, segs, fixS, sThr, sFaf, fafId, len: sAcc, iThr, o };
}

/* ---------- Höhe, Geschwindigkeit, RNP entlang der Bahn ---------- */
// nominale (angezeigte) Höhe in ft: vor dem FAF linear zwischen den Höhen der Wegpunkte, ab dem FAF 3°, im Fehlanflug Steigflug
function altAt(path, s) {
  if (s >= path.sThr) return Math.min(MA_FT, THR_FT + TCH + (s - path.sThr) * MA_GRAD / FTK);
  if (s >= path.sFaf) return glideFt(path.sThr - s);
  const pts = []; for (const l of path.legs) { const f = FIX[l.f], fs = path.fixS[f.id]; if (l.ma || !fs || fs.s > path.sFaf + 1e-6) continue; const ft = f.ft !== undefined ? f.ft : glideFt(path.sThr - fs.s); pts.push([fs.s, ft]); }
  pts.push([path.sFaf, glideFt(path.sThr - path.sFaf)]); pts.sort((a, b) => a[0] - b[0]);
  if (s <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (s <= pts[i][0]) { const u = (s - pts[i - 1][0]) / Math.max(1e-6, pts[i][0] - pts[i - 1][0]); return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u; }
  return pts[pts.length - 1][1];
}
// angezeigte Fahrt (IAS) nach Abstand zur Schwelle; TAS ≈ IAS · (1 + 2 % je 1,000 ft)
function iasAt(path, s) {
  if (s >= path.sThr) return Math.min(200, 140 + (s - path.sThr) * 6);
  const d = path.sThr - s; return d > 18 ? 210 : d > 9 ? 150 + (d - 9) / 9 * 60 : 140;
}
const tasOf = (ias, ft) => ias * (1 + 0.02 * ft / 1000);
// RNP eines Legs (NM); 'ar' = gewählter Wert im RNP-AR-Endanflug
function rnpOfLeg(l, arRnp) { return l.rnp === 'ar' ? arRnp : l.rnp; }
function idxAt(path, s) { let lo = 0, hi = path.S.length - 1; s = Math.max(0, Math.min(path.len, s)); while (hi - lo > 1) { const m = (lo + hi) >> 1; if (path.S[m] <= s) lo = m; else hi = m; } return lo; }
// Punkt auf der Bahn: Ort, Kurs, Krümmung, Leg, Art der Kurve
function sampleAt(path, s) {
  const i = idxAt(path, s), j = Math.min(path.S.length - 1, i + 1), L = path.S[j] - path.S[i], u = L > 1e-9 ? (Math.max(0, Math.min(path.len, s)) - path.S[i]) / L : 0;
  const trk = w360(path.TRK[i] + w180(path.TRK[j] - path.TRK[i]) * u);
  return { x: path.X[i] + (path.X[j] - path.X[i]) * u, z: path.Z[i] + (path.Z[j] - path.Z[i]) * u, trk, k: path.K[j], leg: path.LEG[j], kind: path.KIND[j], i };
}
// RNP am Ort s mit weichem Übergang (1 km) an den Wegpunkten, wo der Wert wechselt
function rnpAt(path, s, arRnp) {
  const i = idxAt(path, s), r = rnpOfLeg(path.legs[path.LEG[i]], arRnp);
  for (const ds of [-1, 1]) { const k = idxAt(path, s + ds * 0.5); const r2 = rnpOfLeg(path.legs[path.LEG[k]], arRnp); if (r2 !== r) { let lo = s, hi = s + ds * 0.5; for (let n = 0; n < 12; n++) { const m = (lo + hi) / 2; if (rnpOfLeg(path.legs[path.LEG[idxAt(path, m)]], arRnp) === r) lo = m; else hi = m; } const d = Math.abs(lo - s), u = 0.5 + 0.5 * Math.min(1, d / 0.5); return r * u + r2 * (1 - u); } }
  return r;
}

/* ---------- Kalte Luft und Baro-VNAV ---------- */
// Vereinfachte Faustregel: wahre Höhe über der Schwelle ≈ angezeigte Höhe über der Schwelle · T_tatsächlich / T_ISA (Kelvin)
const isaC = ft => 15 - 1.98 * ft / 1000;
function baroRatio(isaDev) { const t = isaC(THR_FT); return (273.15 + t + isaDev) / (273.15 + t); }
// wahre Höhe (ft) bei angezeigter Höhe ft über einer Schwelle in THR_FT
const trueAlt = (ft, isaDev) => THR_FT + (ft - THR_FT) * baroRatio(isaDev);
// wahrer Gleitwinkel der Baro-VNAV-Bahn
const truePath = isaDev => Math.atan(Math.tan(GPA * D2R) * baroRatio(isaDev)) / D2R;

/* ---------- Minima (erfunden, für die Lektionen) ---------- */
const MINIMA = {
  lpv: { n: 'LPV', k: 'DA', ft: 1700, c: '#16a34a', d: '3D · SBAS (EGNOS)' },
  lnavvnav: { n: 'LNAV/VNAV', k: 'DA', ft: 1830, c: '#1d6fe0', d: '3D · baro-VNAV' },
  lnav: { n: 'LNAV', k: 'MDA', ft: 1950, c: '#e8590c', d: '2D · lateral only' },
  ar30: { n: 'RNP 0.30', k: 'DA', ft: 1960, c: '#7c3aed', d: 'RNP AR' },
  ar15: { n: 'RNP 0.15', k: 'DA', ft: 1880, c: '#7c3aed', d: 'RNP AR' },
  ar10: { n: 'RNP 0.10', k: 'DA', ft: 1820, c: '#7c3aed', d: 'RNP AR' },
};
const LNAVVNAV_MIN_C = -15;                                  // tiefste Temperatur für LNAV/VNAV auf der Karte (°C am Flugplatz)
const arMinKey = r => r <= 0.1 ? 'ar10' : r <= 0.15 ? 'ar15' : 'ar30';

/* ---------- Navigationsspezifikationen (ICAO Doc 9613) ---------- */
const SPECS = [
  { n: 'RNAV 10', v: 10, ph: 'Oceanic, remote', mon: false },
  { n: 'RNAV 5', v: 5, ph: 'En route (continental)', mon: false },
  { n: 'RNAV 2 · RNAV 1', v: 1, ph: 'En route, SID, STAR', mon: false },
  { n: 'RNP 4 · RNP 2', v: 2, ph: 'Oceanic, en route', mon: true },
  { n: 'RNP 1', v: 1, ph: 'SID, STAR, initial approach', mon: true },
  { n: 'Advanced RNP', v: 1, ph: '2 · 1 · 0.3 by phase, RF', mon: true },
  { n: 'RNP APCH', v: 0.3, ph: '1 initial, 0.3 final', mon: true },
  { n: 'RNP AR APCH', v: 0.1, ph: '0.3 to 0.1, RF, approval', mon: true },
];

/* ---------- Fehler: PDE + FTE + NSE = TSE (alle seitlich, NM, + = rechts) ---------- */
// statistisch addiert (Wurzel aus der Quadratsumme), so wie es für die 95-%-Grenze gerechnet wird
const tseRss = (pde, fte, nse) => Math.sqrt(pde * pde + fte * fte + nse * nse);

/* ---------- Übungsfragen ---------- */
// feste Fragen mit vier Antworten (die erste ist richtig, wird gemischt); type für die Auswahl
const QBANK = [
  ['spec', 'What does an RNP specification have that an RNAV specification does not?', ['On-board performance monitoring and alerting', 'A smaller number', 'GNSS as the only sensor', 'Approval for approaches'], 'RNP = RNAV + on-board performance monitoring and alerting (OBPMA). The value itself does not tell RNAV from RNP.'],
  ['spec', 'What does "RNP 1" mean for the lateral total system error?', ['Within 1 NM for at least 95 % of the flight time', 'Never more than 1 NM', 'Within 1 NM for 99.999 % of the time', 'Within 0.5 NM either side'], 'The accuracy requirement: TSE within ±1 × RNP for 95 % of the flight time.'],
  ['spec', 'Which navigation specification is used for the final approach of an RNP APCH?', ['RNP 0.3', 'RNP 1', 'RNAV 1', 'RNP 0.1'], 'RNP APCH: 1 NM in initial, intermediate and missed approach, 0.3 NM in the final approach.'],
  ['spec', 'Which navigation specification is typically used on oceanic routes without monitoring requirement?', ['RNAV 10', 'RNP 1', 'RNAV 1', 'RNP APCH'], 'RNAV 10 (formerly called RNP 10) is used oceanic and remote; it has no on-board monitoring requirement.'],
  ['spec', 'What does PBN specify instead of a particular sensor?', ['The performance needed: accuracy, integrity, continuity, functionality', 'The make of the FMS', 'Only GNSS', 'Only DME/DME'], 'Performance-based navigation describes what the aircraft must achieve, not which sensor it uses.'],
  ['spec', 'RNAV 1 is mainly used for …', ['SIDs and STARs in terminal airspace', 'oceanic routes', 'the final approach', 'RNP AR approaches'], 'RNAV 1 (and RNP 1) are terminal specifications for SIDs and STARs.'],
  ['err', 'Total system error is made up of …', ['Path definition error, flight technical error and navigation system error', 'GNSS error and IRS error', 'Wind error and heading error', 'Only the navigation system error'], 'TSE combines PDE, FTE and NSE.'],
  ['err', 'The difference between the estimated position and the defined path is the …', ['Flight technical error (FTE)', 'Navigation system error (NSE)', 'Path definition error (PDE)', 'Total system error'], 'FTE: how well the aircraft is flown along the path the FMS has computed, by the pilot or the autopilot.'],
  ['err', 'The difference between the true position and the estimated position is the …', ['Navigation system error (NSE)', 'Flight technical error', 'Path definition error', 'Track error'], 'NSE: the error of the position the navigation system computes.'],
  ['err', 'Within which limit must the TSE stay with a probability of 1 − 10⁻⁵ per hour unless an alert is given?', ['2 × RNP', '1 × RNP', '0.5 × RNP', '4 × RNP'], 'Integrity: the probability that TSE exceeds 2 × RNP without an alert must be below 10⁻⁵ per hour.'],
  ['err', 'The FMS shows "estimated position uncertainty" (EPU / ANP) larger than the required RNP. What happens?', ['An alert: the crew must not continue with that RNP', 'Nothing, it is only advisory', 'The autopilot disconnects', 'The RNP is increased automatically'], 'On-board monitoring compares the estimated accuracy with the RNP and alerts (for example UNABLE RNP or NAV ACCUR DOWNGRAD).'],
  ['err', 'Which part of the TSE is normally reduced most by using the autopilot or flight director?', ['Flight technical error', 'Navigation system error', 'Path definition error', 'None'], 'The autopilot tracks the path more precisely than hand flying: FTE gets smaller.'],
  ['leg', 'What is a fly-by waypoint?', ['The turn starts before the waypoint so that the aircraft rolls out on the next leg', 'The aircraft must pass overhead before turning', 'A waypoint only for the missed approach', 'A waypoint that is flown at a constant radius'], 'Fly-by: turn anticipation; the aircraft cuts inside the waypoint.'],
  ['leg', 'How is a fly-over waypoint shown on charts?', ['With a circle around the waypoint symbol', 'With a triangle', 'In magenta', 'Not at all'], 'The fly-over symbol is the waypoint star inside a circle.'],
  ['leg', 'Which path terminator gives a constant-radius arc between two fixes?', ['RF', 'TF', 'CF', 'DF'], 'RF = radius to fix: a circular arc with a defined centre and radius ending at a fix.'],
  ['leg', 'Which leg type is a great-circle track between two fixes?', ['TF', 'CF', 'DF', 'VA'], 'TF = track to fix: the geodesic between the previous fix and the fix.'],
  ['leg', 'A DF leg is …', ['Direct from the present position to a fix', 'A course to a fix', 'A track between two fixes', 'An arc'], 'DF = direct to fix: the path depends on where the aircraft is when the leg starts.'],
  ['leg', 'A CF leg is defined by …', ['A course that ends at a fix', 'Two fixes', 'A heading until an altitude', 'A centre and a radius'], 'CF = course to fix: a specified course (from the database) to the fix.'],
  ['leg', 'On an RF leg with a strong tailwind, compared with no wind, the aircraft needs …', ['More bank', 'Less bank', 'The same bank', 'A larger radius'], 'The radius is fixed over the ground. Higher ground speed needs more bank: tan φ = GS² / (g · R).'],
  ['leg', 'Why are RF legs used instead of fly-by turns in a narrow valley?', ['The ground track is fixed and does not depend on speed or wind', 'They are shorter', 'They need no FMS', 'They allow higher speeds'], 'A fly-by turn depends on ground speed and bank; an RF leg keeps the same ground track every time.'],
  ['leg', 'Which leg type is the first leg of every procedure?', ['IF', 'TF', 'DF', 'RF'], 'An initial fix (IF) starts the coded procedure; the next legs end at fixes.'],
  ['min', 'Which minima line of an RNP approach uses SBAS for vertical guidance?', ['LPV', 'LNAV/VNAV', 'LNAV', 'LP'], 'LPV (localizer performance with vertical guidance) uses SBAS such as EGNOS; the path is geometric, like an ILS glide path.'],
  ['min', 'Which minima line is a 2D approach with an MDA?', ['LNAV', 'LPV', 'LNAV/VNAV', 'RNP AR'], 'LNAV has lateral guidance only. It has an MDA, flown with the CDFA technique.'],
  ['min', 'LNAV/VNAV normally uses vertical guidance from …', ['Barometric VNAV', 'SBAS', 'GBAS', 'The glide path transmitter'], 'LNAV/VNAV is typically flown with baro-VNAV (APV Baro-VNAV). With SBAS it can be flown as well, but the classic answer is baro.'],
  ['min', 'On a cold day (far below ISA) the baro-VNAV path is …', ['Lower and flatter than published', 'Higher and steeper', 'Unchanged', 'Only shifted sideways'], 'Cold air: the true altitude is lower than indicated, so the path is lower. Charts give a minimum temperature for LNAV/VNAV.'],
  ['min', 'Why is the LPV path not affected by temperature?', ['It is a geometric path from SBAS-corrected GNSS', 'It uses a radio altimeter', 'It is flown in VMC only', 'It is corrected by the FMS'], 'The LPV final approach segment is defined geometrically in the FAS data block; temperature does not bend it.'],
  ['min', 'What is the lowest DH an LPV approach can have?', ['200 ft', '250 ft', '300 ft', '100 ft'], 'LPV 200: decision height as low as 200 ft, like a CAT I ILS.'],
  ['min', 'The ICAO name of approaches formerly charted as "RNAV (GNSS) RWY 24" is now …', ['RNP RWY 24', 'GNSS RWY 24', 'RNP AR RWY 24', 'LPV RWY 24'], 'ICAO changed the chart naming to RNP RWY xx; the minima lines show LPV, LNAV/VNAV, LNAV.'],
  ['min', 'An approach with a DA of 250 ft or more with vertical guidance is a …', ['3D Type A approach', '3D Type B approach', '2D approach', 'CAT II approach'], 'Type A: MDH/DH at or above 250 ft. Type B: DH below 250 ft (CAT I, II, III). LPV 200 is Type B CAT I.'],
  ['min', 'What is CDFA?', ['A continuous descent on a 2D approach to the MDA without level-off', 'A descent below MDA', 'A dive and drive technique', 'A baro-VNAV correction'], 'Continuous descent final approach: no level flight at the MDA; at the MDA (used as a DA) go around if not visual.'],
  ['ar', 'What does the "AR" in RNP AR APCH stand for?', ['Authorization required', 'Area RNAV', 'Approach radar', 'Advanced RNP'], 'Authorization required: operator and crew need a specific approval.'],
  ['ar', 'Which RNP values are used in the final approach of an RNP AR APCH?', ['0.3 down to 0.1', '1 down to 0.3', 'Only 0.3', '2 down to 1'], 'RNP AR: 0.3 NM or less down to 0.1 NM.'],
  ['ar', 'Compared with an RNP APCH, the obstacle protection of an RNP AR APCH …', ['Has no secondary areas and a half-width of 2 × RNP', 'Has wider secondary areas', 'Uses ILS surfaces', 'Is the same'], 'RNP AR areas are 2 × RNP either side with no buffer or secondary areas.'],
  ['ar', 'A lower RNP on an RNP AR approach chart usually gives …', ['A lower DA', 'A higher DA', 'The same DA', 'No DA'], 'Smaller RNP → narrower protected area → fewer obstacles → lower minima. Each RNP has its own line.'],
  ['ar', 'During an RNP AR approach in a valley, GNSS is lost and the FMS alerts. What does the crew do?', ['Go around and fly the published missed approach with the RNP it requires', 'Continue on raw data', 'Descend to the MDA', 'Ask for vectors and continue'], 'Loss of required navigation performance means the approach cannot be continued below the minimum. A go-around is required (with its own RNP).'],
];
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function makeQuestion(R, type) {
  const pool = QBANK.filter(q => !type || q[0] === type), q = pool[Math.floor(R() * pool.length)];
  const order = [0, 1, 2, 3].sort(() => R() - 0.5);
  return { type: q[0], q: q[1], a: order.map(i => q[2][i]), c: order.indexOf(0), why: q[3] };
}

if (typeof module !== 'undefined') module.exports = { NMK, FTK, w360, w180, r3, dirT, brgT, dist, FIX, PROCS, AR, THR, THR_FT, TCH, GPA, RWY_TRK, RWY_END, RWY_LEN, glideFt, glideKm, turnR, bankFor, turnAnticip, forTrack, windVec, buildPath, altAt, iasAt, tasOf, rnpAt, rnpOfLeg, sampleAt, idxAt, baroRatio, trueAlt, truePath, MINIMA, LNAVVNAV_MIN_C, isaC, arMinKey, SPECS, tseRss, QBANK, makeQuestion, rng, MA_FT };
