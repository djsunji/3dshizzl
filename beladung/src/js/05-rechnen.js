// Rechnungen ohne Bild: Massen, Momente, Schwerpunkt in % MAC, Hüllkurve, zulässige Startmasse, Index, Trimmung, Wägung.
// Auch mit node prüfbar: node beladung/src/pruefen.js
// Lage im Flugzeug als Hebelarm in Metern ab der Bezugslinie (Datum) an der Flugzeugnase, wie die Stationen X der E195-E2 in e195-e2/.
const R = (function () {
  /* ---------- Flügel der E195-E2 (Tabelle WT aus e195-e2/index.html, beim Bauen geprüft) ---------- */
  // [Spannweitenstation s, Vorderkante X, Flügeltiefe c, Dicke t/c]
  const WT = [[0, 13.70, 6.60, 0.135], [1.5, 14.35, 5.95, 0.13], [5.5, 16.42, 3.95, 0.12], [16.3, 21.62, 1.30, 0.105], [17.56, 22.85, 0.40, 0.10]];
  function wing(s) {
    for (let i = 0; i < WT.length - 1; i++) {
      const a = WT[i], b = WT[i + 1];
      if (s <= b[0] || i === WT.length - 2) { const u = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0]))); return { xle: a[1] + (b[1] - a[1]) * u, c: a[2] + (b[2] - a[2]) * u, tc: a[3] + (b[3] - a[3]) * u }; }
    }
  }
  // MAC 3.665 m (EASA TCDS IM.A.071); LEMAC dort, wo die Flügeltiefe der Planform gleich der MAC ist (wie in e195-e2)
  const MAC = 3.665;
  const MACS = (() => { let s = 0; for (; s < 17; s += 0.01) if (wing(s).c <= MAC) break; return s; })();
  const LEMAC = wing(MACS).xle;
  const pct = x => (x - LEMAC) / MAC * 100;           // Hebelarm → % MAC
  const armOf = p => LEMAC + p / 100 * MAC;           // % MAC → Hebelarm

  /* ---------- Grenzen (Embraer-Angaben, gerundet) ---------- */
  const LIM = { MTOM: 62500, MLM: 54000, MZFM: 51850, FUEL: 13690, TAXI: 200, MRM: 62700 };
  // Schwerpunktgrenzen: typische Form, keine Werte aus dem Flughandbuch. [Masse kg, % MAC]
  const ENV = { fwd: [[30000, 8], [46000, 8], [62500, 15]], aft: [[30000, 36], [50000, 36], [62500, 30]] };
  function lerpTab(tab, m) {
    if (m <= tab[0][0]) return tab[0][1];
    for (let i = 0; i < tab.length - 1; i++) { const a = tab[i], b = tab[i + 1]; if (m <= b[0]) return a[1] + (b[1] - a[1]) * (m - a[0]) / (b[0] - a[0]); }
    return tab[tab.length - 1][1];
  }
  const limits = m => ({ fwd: lerpTab(ENV.fwd, m), aft: lerpTab(ENV.aft, m) });
  function check(m, p, top) {
    const l = limits(m);
    if (m > top + 0.5) return 'mass';
    if (p < l.fwd - 1e-6) return 'fwd';
    if (p > l.aft + 1e-6) return 'aft';
    return 'ok';
  }

  /* ---------- Flugzeug leer und betriebsbereit ---------- */
  // Leermasse aus der Wägung, dazu Besatzung, Verpflegung und Wasser = Betriebsleermasse (DOM). Typische Werte.
  const ARM = { nose: 4.55, main: 20.26, ckpt: 3.1, galF: 5.5, galA: 34.3 };
  const BEM = { m: 35100, x: 17.58 };
  const DOMITEMS = [
    { id: 'bem', n: 'Basic empty mass', m: BEM.m, x: BEM.x },
    { id: 'fc', n: 'Flight crew (2)', m: 2 * 85, x: ARM.ckpt },
    { id: 'cc', n: 'Cabin crew (3)', m: 3 * 75, x: (2 * ARM.galF + ARM.galA) / 3 },
    { id: 'cat', n: 'Catering and water', m: 505, x: (200 * ARM.galF + 305 * ARM.galA) / 505 },
  ];
  const DOM = sum(DOMITEMS);

  /* ---------- Kabine: 32 Reihen zu 4 Sitzen wie in e195-e2 (Reihe r bei X = 6.85 + 0.78 r), vier Zonen ---------- */
  const SEAT = { X0: 6.85, pitch: 0.78, rows: 32, sit: 0.3 };
  const rowArm = r => SEAT.X0 + r * SEAT.pitch + SEAT.sit;      // r = 0 … 31
  const ZONES = ['A', 'B', 'C', 'D'].map((n, i) => {
    let s = 0; for (let r = i * 8; r < i * 8 + 8; r++) s += rowArm(r);
    return { id: 'z' + n, n: 'Zone ' + n, rows: (i * 8 + 1) + '–' + (i * 8 + 8), seats: 32, x: s / 8 };
  });
  // Frachträume aus e195-e2 (vorne X 6.9–12.1, hinten 24.7–31.6), Höchstlasten aus dem Airport Planning Manual
  const HOLDS = [{ id: 'h1', n: 'Forward hold', x: (6.9 + 12.1) / 2, max: 2375 }, { id: 'h2', n: 'Aft hold', x: (24.7 + 31.6) / 2, max: 2555 }];
  // Standardmassen nach EASA Air OPS CAT.POL.MAB.100 (30 Sitze und mehr): Erwachsene 84 kg, Ferienflug 76 kg, Kinder 35 kg; Gepäck je Stück
  const STD = { adult: 84, charter: 76, child: 35, bagEU: 13, bagDom: 11, bagIntl: 15 };

  /* ---------- Treibstoff: Flügeltanks füllen sich von der Wurzel nach aussen ---------- */
  // Tank zwischen 17 % und 60 % der Flügeltiefe, Spannweite 0 … 15.2 m je Seite (wie in e195-e2). Inhalt je Streifen ~ c² · t/c.
  const TANK = { s1: 15.2, f0: 0.17, f1: 0.60 };
  const FT = (() => {
    const n = 304, ds = TANK.s1 / n, out = [{ s: 0, v: 0, mx: 0 }]; let v = 0, mx = 0;
    for (let i = 0; i < n; i++) {
      const w = wing((i + 0.5) * ds), dv = w.c * w.c * w.tc * ds, x = w.xle + w.c * (TANK.f0 + TANK.f1) / 2;
      v += dv; mx += dv * x; out.push({ s: (i + 1) * ds, v, mx });
    }
    for (const o of out) { o.v /= v; o.mx /= v; }
    return out;
  })();
  // Treibstoffmenge kg → { x: Hebelarm, s: bis wohin der Tank gefüllt ist (m ab Rumpfmitte) }
  function fuelAt(q) {
    const u = Math.max(0, Math.min(1, q / LIM.FUEL));
    if (u <= 0) return { x: FT[1].mx / FT[1].v, s: 0 };
    let i = 1; while (i < FT.length - 1 && FT[i].v < u) i++;
    const a = FT[i - 1], b = FT[i], k = (u - a.v) / Math.max(1e-9, b.v - a.v);
    const mx = a.mx + (b.mx - a.mx) * k;
    return { x: mx / u, s: a.s + (b.s - a.s) * k };
  }

  /* ---------- Summen ---------- */
  function sum(list) { let m = 0, mo = 0; for (const it of list) { m += it.m; mo += it.m * it.x; } return { m, mo, x: m ? mo / m : 0 }; }
  // L = { pax:[A,B,C,D], pm: kg je Fluggast, h1, h2 (kg), tof (Treibstoff beim Start), trip }
  function items(L) {
    const it = [{ id: 'dom', n: 'Dry operating mass', m: DOM.m, x: DOM.x }];
    ZONES.forEach((z, i) => it.push({ id: z.id, n: z.n, m: L.pax[i] * L.pm, x: z.x, k: 'pax' }));
    HOLDS.forEach(h => it.push({ id: h.id, n: h.n, m: L[h.id], x: h.x, k: 'hold' }));
    return it;
  }
  // Alles auf einmal: Massen, Schwerpunkte, Grenzen, zulässige Startmasse
  function solve(L, burn) {
    const it = items(L), zf = sum(it), tof = Math.min(L.tof, LIM.FUEL - LIM.TAXI), trip = Math.min(L.trip, tof);
    const fT = fuelAt(tof), fL = fuelAt(tof - trip);
    const tom = zf.m + tof, xT = (zf.mo + tof * fT.x) / tom;
    const lm = zf.m + tof - trip, xL = (zf.mo + (tof - trip) * fL.x) / lm;
    const pax = L.pax.reduce((a, b) => a + b, 0), tl = zf.m - DOM.m;
    const allowed = Math.min(LIM.MZFM + tof, LIM.MTOM, LIM.MLM + trip);
    const by = allowed === LIM.MTOM ? 'MTOM' : allowed === LIM.MZFM + tof ? 'MZFM' : 'MLM';
    const o = {
      it, pax, tl, tof, trip, taxi: LIM.TAXI, block: tof + LIM.TAXI,
      dom: { m: DOM.m, x: DOM.x, p: pct(DOM.x) },
      zfm: { m: zf.m, x: zf.x, p: pct(zf.x) },
      tom: { m: tom, x: xT, p: pct(xT) },
      lm: { m: lm, x: xL, p: pct(xL) },
      fuelT: fT, allowed, by, under: allowed - tom,
    };
    o.zfm.st = check(o.zfm.m, o.zfm.p, LIM.MZFM);
    o.tom.st = check(o.tom.m, o.tom.p, Math.min(LIM.MTOM, allowed));
    o.lm.st = check(o.lm.m, o.lm.p, LIM.MLM);
    o.holds = HOLDS.map(h => ({ id: h.id, over: L[h.id] > h.max + 0.5 }));
    o.trim = trim(o.tom.p);
    // im Flug: burn kg verbrannt
    if (burn !== undefined) {
      const q = Math.max(0, tof - burn), f = fuelAt(q), m = zf.m + q, x = (zf.mo + q * f.x) / m;
      o.now = { m, x, p: pct(x), fuel: q, s: f.s, st: check(m, pct(x), LIM.MTOM) };
    }
    return o;
  }
  // Verlauf des Schwerpunkts beim Verbrennen (für die Hüllkurve): von TOM bis LM
  function burnPath(L, n) {
    const o = solve(L), out = [], zf = sum(items(L)); n = n || 40;
    for (let i = 0; i <= n; i++) { const q = o.tof - o.trip * i / n, f = fuelAt(q), m = zf.m + q; out.push({ m, p: pct((zf.mo + q * f.x) / m) }); }
    return out;
  }

  /* ---------- Index ---------- */
  // Index = (Hebelarm − 17.50 m) × Masse / 1000 + 50. Bezug 17.50 m ≈ 14 % MAC.
  const IDX = { ref: 17.5, C: 1000, K: 50 };
  const idx = (m, x) => (x - IDX.ref) * m / IDX.C;
  const DOI = IDX.K + idx(DOM.m, DOM.x);
  // Index → % MAC bei der Masse m und umgekehrt
  const idxToPct = (I, m) => pct(IDX.ref + (I - IDX.K) * IDX.C / m);
  const pctToIdx = (p, m) => IDX.K + idx(m, armOf(p));

  /* ---------- Trimmung für den Start (Höhenflosse, Einheiten nach oben). Typische Form, nicht aus dem Flughandbuch ---------- */
  function trim(p) { return Math.max(0, Math.min(10, 8.8 - 0.19 * p)); }

  /* ---------- Wägung: drei Waagen unter Bug- und Hauptfahrwerk ---------- */
  function weigh(m, x) { const d = ARM.main - ARM.nose, n = m * (ARM.main - x) / d; return { nose: n, main: (m - n) / 2, d }; }

  /* ---------- Umladen: Masse m um d Meter verschieben → Schwerpunkt wandert um m · d / M ---------- */
  const shift = (M, m, d) => m * d / M;

  return { WT, wing, MAC, MACS, LEMAC, pct, armOf, LIM, ENV, limits, check, ARM, BEM, DOMITEMS, DOM, SEAT, rowArm, ZONES, HOLDS, STD, TANK, fuelAt, sum, items, solve, burnPath, IDX, idx, DOI, idxToPct, pctToIdx, trim, weigh, shift };
})();
if (typeof module !== 'undefined') module.exports = R;
