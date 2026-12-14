// Rechnungen ohne Bild: Massen, Momente, Schwerpunkt in % MAC, Hüllkurve, zulässige Startmasse, Index, Trimmung, Wägung.
// Auch mit node prüfbar: node beladung/src/pruefen.js
// Lage im Flugzeug als Hebelarm in Metern ab der Bezugslinie (Datum) an der Flugzeugnase, wie die Stationen X des A321neo in a321neo/.
const R = (function () {
  /* ---------- Flügel des A321neo (Grundriss des Modells in a321neo/: Wurzel 6,07 m bis zur Rumpfseite, Knick bei 6,4 m) ---------- */
  // [Spannweitenstation s, Vorderkante X, Flügeltiefe c, Dicke t/c]
  const WT = [[0, 17.10, 6.07, 0.15], [1.9, 17.10, 6.07, 0.15], [6.4, 19.35, 3.94, 0.12], [17.9, 25.21, 1.43, 0.108]];
  function wing(s) {
    for (let i = 0; i < WT.length - 1; i++) {
      const a = WT[i], b = WT[i + 1];
      if (s <= b[0] || i === WT.length - 2) { const u = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0]))); return { xle: a[1] + (b[1] - a[1]) * u, c: a[2] + (b[2] - a[2]) * u, tc: a[3] + (b[3] - a[3]) * u }; }
    }
  }
  // MAC 4,194 m, Vorderkante der MAC 19,53 m hinter der Nase (Airbus: 22,07 m hinter dem Datum, das 2,54 m vor der Nase liegt).
  // MACS: Spannweitenstation, an der die Flügelvorderkante des Modells bei LEMAC liegt (dort liegt das Lineal auf dem Flügel).
  const MAC = 4.194, LEMAC = 19.53;
  const MACS = (() => { let s = 2; for (; s < 17; s += 0.01) if (wing(s).xle >= LEMAC) break; return s; })();
  const pct = x => (x - LEMAC) / MAC * 100;           // Hebelarm → % MAC
  const armOf = p => LEMAC + p / 100 * MAC;           // % MAC → Hebelarm

  /* ---------- Grenzen (A321neo, Gewichtsvariante mit 93,5 t; Treibstoff 23 490 L ohne Zusatztanks) ---------- */
  const LIM = { MTOM: 93500, MLM: 79200, MZFM: 75600, FUEL: 18440, TAXI: 300, MRM: 93900 };
  // Schwerpunktgrenzen: typische Form, keine Werte aus dem Flughandbuch. [Masse kg, % MAC]
  const ENV = { fwd: [[45000, 15], [72000, 15], [93500, 20]], aft: [[45000, 38], [78000, 38], [93500, 33]] };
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
  const ARM = { nose: 5.07, main: 21.97, ckpt: 2.9, galF: 4.95, galA: 37.1 };
  const BEM = { m: 48400, x: 20.40 };
  const DOMITEMS = [
    { id: 'bem', n: 'Basic empty mass', m: BEM.m, x: BEM.x },
    { id: 'fc', n: 'Flight crew (2)', m: 2 * 85, x: ARM.ckpt },
    { id: 'cc', n: 'Cabin crew (5)', m: 5 * 75, x: (2 * ARM.galF + 3 * ARM.galA) / 5 },
    { id: 'cat', n: 'Catering and water', m: 1155, x: (400 * ARM.galF + 755 * ARM.galA) / 1155 },
  ];
  const DOM = sum(DOMITEMS);

  /* ---------- Kabine wie in a321neo/: 4 Reihen Business (2-2) und 31 Reihen Economy (3-3, die letzten zwei 2-2), vier Zonen ---------- */
  // Sitzmitte je Reihe (Station X) und Sitzplätze quer (z, rechts positiv); der Schwerpunkt eines Fluggasts liegt SEAT.sit hinter der Sitzmitte
  const SEAT = { sit: 0.1, J: [-1.32, -0.62, 0.62, 1.32], Y6: [-1.5, -1.0, -0.49, 0.49, 1.0, 1.5], Y4: [-1.0, -0.49, 0.49, 1.0] };
  const ROWS = [];
  for (let r = 0; r < 4; r++) ROWS.push({ X: 6.2 + r * 0.89, z: SEAT.J });
  [[9.75, 5], [14.86, 13], [25.25, 13]].forEach(zn => { for (let r = 0; r < zn[1]; r++) ROWS.push({ X: zn[0] + r * 0.737, z: SEAT.Y6 }); });
  ROWS[33].z = ROWS[34].z = SEAT.Y4;
  ROWS.forEach((r, i) => { r.n = i + 1; });
  SEAT.rows = ROWS.length;
  const rowArm = r => ROWS[r].X + SEAT.sit;                     // r = 0 … 34
  // Zonen: A Reihen 1–9 (Business und Economy bis Tür 2), B 10–22 (bis Tür 3), C 23–29, D 30–35
  const ZONES = [['A', 0, 9], ['B', 9, 22], ['C', 22, 29], ['D', 29, 35]].map(([n, a, b]) => {
    const list = []; for (let r = a; r < b; r++) for (const z of ROWS[r].z) list.push({ X: ROWS[r].X, z, r });
    let s = 0; for (const q of list) s += q.X + SEAT.sit;
    return { id: 'z' + n, n: 'Zone ' + n, rows: (a + 1) + '–' + b, r0: a, r1: b, seats: list.length, list, x: s / list.length, X0: ROWS[a].X - 0.38, X1: ROWS[b - 1].X + 0.4 };
  });
  const NSEATS = ZONES.reduce((a, z) => a + z.seats, 0);
  // Frachträume wie in a321neo/ (vorn X 6,95–14,75, hinten mit Bulk 23,65–34,3); Höchstlasten als typische Werte der A321
  const HOLDS = [{ id: 'h1', n: 'Forward hold', x: (6.95 + 14.75) / 2, max: 5670, X0: 6.95, X1: 14.75 }, { id: 'h2', n: 'Aft and bulk hold', x: 28.7, max: 7167, X0: 23.65, X1: 34.3 }];
  // Standardmassen nach EASA Air OPS CAT.POL.MAB.100 (30 Sitze und mehr): Erwachsene 84 kg, Ferienflug 76 kg, Kinder 35 kg; Gepäck je Stück
  const STD = { adult: 84, charter: 76, child: 35, bagEU: 13, bagDom: 11, bagIntl: 15 };

  /* ---------- Treibstoff: Flügeltanks füllen sich von der Wurzel nach aussen ---------- */
  // Mitteltank und Flügeltanks zwischen 16 % und 60 % der Flügeltiefe, Spannweite 0 … 15,85 m je Seite (wie in a321neo). Inhalt je Streifen ~ c² · t/c.
  const TANK = { s1: 15.85, f0: 0.16, f1: 0.60 };
  const FT = (() => {
    const n = 317, ds = TANK.s1 / n, out = [{ s: 0, v: 0, mx: 0 }]; let v = 0, mx = 0;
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
  // Index = (Hebelarm − 20.50 m) × Masse / 1000 + 50. Bezug 20.50 m ≈ 23 % MAC.
  const IDX = { ref: 20.5, C: 1000, K: 50 };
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

  return { WT, wing, MAC, MACS, LEMAC, pct, armOf, LIM, ENV, limits, check, ARM, BEM, DOMITEMS, DOM, SEAT, ROWS, NSEATS, rowArm, ZONES, HOLDS, STD, TANK, fuelAt, sum, items, solve, burnPath, IDX, idx, DOI, idxToPct, pctToIdx, trim, weigh, shift };
})();
if (typeof module !== 'undefined') module.exports = R;
