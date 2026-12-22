// Rechenkern ohne Browser: Strecken, Verbrauch, Treibstoffschichten nach CAT.OP.MPA.181, Flug mit Abweichungen, Entscheid unterwegs,
// Kreis für den ERA-Flugplatz, Entscheidungspunkt (RCF), Insel ohne Ausweichflugplatz mit PNR, Übungsaufgaben.
// Einheiten: kg, Minuten, Seemeilen, Knoten. Verbrauchswerte sind gerundete Lehrwerte.
const RAD = Math.PI / 180;
function nm(a, b) { const p = a[0] * RAD, q = b[0] * RAD, s = Math.sin((q - p) / 2) ** 2 + Math.cos(p) * Math.cos(q) * Math.sin((b[1] - a[1]) * RAD / 2) ** 2; return 2 * 3440.065 * Math.asin(Math.sqrt(s)); }
const AD = {
  LSZH: [47.458, 8.548, 'Zurich'], LPPR: [41.236, -8.678, 'Porto'], LEVX: [42.232, -8.627, 'Vigo'], LEST: [42.896, -8.415, 'Santiago'], LPPT: [38.774, -9.134, 'Lisbon'],
  LEBB: [43.301, -2.911, 'Bilbao'], LEXJ: [43.427, -3.820, 'Santander'], LEVD: [41.706, -4.852, 'Valladolid'], LEMD: [40.472, -3.561, 'Madrid'], LFBD: [44.828, -0.716, 'Bordeaux'], LFBO: [43.629, 1.364, 'Toulouse'], LFLL: [45.726, 5.081, 'Lyon'],
  SCEL: [-33.393, -70.786, 'Santiago de Chile'], SCIP: [-27.165, -109.422, 'Easter Island'],
};
/* ---------- Wege ---------- */
const PTS = {
  main: [AD.LSZH, [46.75, 6.1], [45.85, 3.3], [44.85, 0.6], [43.95, -2.0], [43.1, -4.3], [42.1, -6.7], AD.LPPR],
  isl: [AD.SCEL, [-32.95, -77.5], [-32.0, -85.5], [-30.6, -93.5], [-28.9, -101.7], AD.SCIP],
};
['LEVX', 'LEST', 'LPPT'].forEach(k => { const a = AD.LPPR, b = AD[k]; PTS[k] = [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.35], b]; });
PTS.ISLBACK = PTS.isl.slice().reverse();
const CUM = {};
for (const k in PTS) { CUM[k] = [0]; PTS[k].forEach((p, i) => { if (i) CUM[k].push(CUM[k][i - 1] + nm(PTS[k][i - 1], p)); }); }
const lenOf = k => CUM[k][CUM[k].length - 1];
function posAt(k, d) { const P = PTS[k], C = CUM[k]; d = Math.max(0, Math.min(lenOf(k), d)); let i = 1; while (i < P.length - 1 && d > C[i]) i++; const u = (d - C[i - 1]) / (C[i] - C[i - 1]); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u]; }
const D = lenOf('main'), DI = lenOf('isl');

/* ---------- Flugzeuge (Lehrwerte) ---------- */
const NEO = { taxiMin: 12, taxi: 150, clD: 110, clMin: 19, cl: 1750, deD: 120, deMin: 24, de: 380, tas: 450, ff: 2450 / 60, hold: 38, lowFF: 1.11, fl: 360, cap: 18.6 };
const B787 = { taxiMin: 15, taxi: 300, clD: 140, clMin: 23, cl: 5200, deD: 130, deMin: 26, de: 900, tas: 485, ff: 5400 / 60, hold: 77, fl: 380, wind: 25 };
const FRF_MIN = 30, HOLD15 = 15 * NEO.hold, HOLDD = 18;                      // Warteschleife 18 NM vor der Landung
const APPB = NEO.de * HOLDD / NEO.deD, APPM = 5;                                                 // Endanflug aus der Warteschleife: 5 min, 57 kg (Teil von «de»)
// Reisedauer und Verbrauch der Strecke Zürich–Porto bei Gegenwind hw und (low) tieferer Flugfläche
function trip(hw, low, from) {
  const c = D - NEO.clD - NEO.deD, m = c / (NEO.tas - hw), ff = NEO.ff * (low ? NEO.lowFF : 1);
  return { min: NEO.clMin + m * 60 + NEO.deMin, kg: NEO.cl + m * 60 * ff + NEO.de, cruise: c, cm: m * 60, ckg: m * 60 * ff };
}
// Ausweichflugplatz: Durchstarten, Steigen, kurze Reise, Anflug. Zuschlag 15 NM für An- und Abflugwege
const altKg = d => 640 + 5.5 * (d + 15), altMin = d => 12 + (d + 15) / 6;
const ALTN = Object.fromEntries(['LEVX', 'LEST', 'LPPT'].map(k => { const d = nm(AD.LPPR, AD[k]); return [k, { d, kg: altKg(d), min: altMin(d) }]; }));

/* ---------- Contingency ---------- */
const CON = { five: '5 %', three: '3 % with fuel ERA', twenty: '20 minutes', rcf: 'Decision point' };
function contOf(m, tripKg, tripMin, dpKg) {
  const floor = 5 * NEO.hold, raw = m === 'three' ? 0.03 * tripKg : m === 'twenty' ? 20 * tripKg / tripMin : m === 'rcf' ? 0.05 * dpKg : 0.05 * tripKg;
  return { raw, floor, kg: m === 'rcf' ? raw : Math.max(raw, floor), byFloor: m !== 'rcf' && raw < floor };
}
/* ---------- Entscheidungspunkt: Ziel 1 Porto, Ziel 2 Bilbao ---------- */
const DP = { d: CUM.main[4], dest2: 'LEBB', alt2: 'LEXJ' };
const burnTo = (d, hw) => { hw = hw || 0; const c = Math.max(0, Math.min(d, D - NEO.deD) - NEO.clD); return NEO.cl * Math.min(1, d / NEO.clD) + c / (NEO.tas - hw) * 60 * NEO.ff + NEO.de * Math.max(0, (d - (D - NEO.deD)) / NEO.deD); };

/* ---------- Plan ---------- */
// p: { alt: LEVX|LEST|LPPT|none, con, wind, extra (min), disc (kg) }
const PLAN0 = { alt: 'LPPT', con: 'five', wind: 0, extra: 0, disc: 0 };
const LAY = {                                                               // von oben nach unten im Tank
  taxi: ['Taxi', '#94a3b8'], trip: ['Trip', '#2f7de1'], disc: ['Discretionary', '#c026d3'], extra: ['Extra', '#ec4899'], cont: ['Contingency', '#f5b301'], alt: ['Alternate', '#f97316'], add: ['Additional', '#8b5cf6'], frf: ['Final reserve', '#e11d2e'],
};
const FRF = FRF_MIN * NEO.hold;
function plan(p) {
  p = Object.assign({}, PLAN0, p || {});
  const t = trip(p.wind), hrs = t.min / 60, extra = p.extra * NEO.hold, carry = 0.03 * hrs * (extra + p.disc), tripKg = t.kg + carry;
  const dpKg = tripKg - burnTo(DP.d, p.wind), c = contOf(p.con, tripKg, t.min, dpKg), alt = p.alt === 'none' ? HOLD15 : ALTN[p.alt].kg;
  const L = { taxi: NEO.taxi, trip: tripKg, disc: p.disc, extra, cont: c.kg, alt, add: 0, frf: FRF };
  let rcf = null;
  if (p.con === 'rcf') {
    const d2 = nm(posAt('main', DP.d), AD.LEBB), trip2 = burnTo(DP.d, p.wind) + NEO.de + 40 + d2 * 2, c2 = Math.max(0.05 * trip2, 5 * NEO.hold), a2 = altKg(nm(AD.LEBB, AD.LEXJ)), opt = extra + p.disc;
    const f1 = L.taxi + tripKg + L.cont + L.alt + FRF + opt, f2 = L.taxi + trip2 + c2 + a2 + FRF + opt; rcf = { f1, f2, trip2, c2, a2, need: dpKg + 0.05 * dpKg + L.alt + FRF };
    if (f2 > f1) L.disc += f2 - f1;
  }
  const need = critFuel(L, p.wind); L.add = Math.max(0, need.need - need.have);
  const block = Object.values(L).reduce((a, b) => a + b, 0);
  return { p, L, block, to: block - L.taxi, trip: t, cont: c, carry, rcf, crit: need, div: L.alt + (p.alt === 'none' ? 0 : 0) + FRF };
}
// Additional: Druckverlust am ungünstigsten Punkt, Sinken auf FL 100, zum nächsten ERA-Flugplatz, 15 min Warten in 1,500 ft
const ERAS = ['LFLL', 'LFBO', 'LFBD', 'LEBB', 'LEVD', 'LEMD'];
function critFuel(L, wind) {
  let w = null;
  for (let d = NEO.clD; d <= D - NEO.deD; d += 10) {
    const q = posAt('main', d), e = ERAS.map(k => [k, nm(q, AD[k])]).sort((a, b) => a[1] - b[1])[0], need = e[1] * 10.5 + 140 + HOLD15, have = L.trip - burnTo(d, wind) + L.cont + L.alt + L.frf;
    if (!w || have - need < w.have - w.need) w = { d, era: e[0], dist: e[1], need, have };
  }
  return w;
}
/* ---------- ERA-Kreis für 3 % ---------- */
function eraCircle(dist) { const a = 0.25 * dist, b = 0.2 * dist + 50; return { back: Math.max(a, b), r: 0.2 * dist, by: a >= b ? '25' : '50' }; }
const ERAC = eraCircle(D), ERACP = posAt('main', D - ERAC.back);
const ERAIN = ['LEBB', 'LEXJ', 'LEVD', 'LEMD', 'LFBD', 'LFBO', 'LEST'].map(k => ({ k, d: nm(ERACP, AD[k]), ok: nm(ERACP, AD[k]) <= ERAC.r }));

/* ---------- Flug mit Abweichungen: Abschnitte mit Dauer, Weg, Höhe und Verbrauch ---------- */
// a: { wind (tatsächlicher Gegenwind), low, hold (min über Porto), fog (Fehlanflug), end: 'dest'|'altn'|'divert', last (min Warten am Ende), dest2 }
const ACT0 = { wind: 0, low: false, hold: 0, end: 'dest', last: 0 };
function fly(P, a) {
  a = Object.assign({}, ACT0, a || {});
  const S = [], add = (id, min, kg, o) => { if (min <= 0) return; const l = S[S.length - 1], t0 = l ? l.t1 : 0, u0 = l ? l.u1 : 0; S.push(Object.assign({ id, t0, t1: t0 + min, u0, u1: u0 + kg }, o)); };
  const t = trip(a.wind, a.low), fl = a.low ? 280 : NEO.fl, k = 1 + P.carry / P.trip.kg, alt = P.p.alt === 'none' ? 'LPPT' : P.p.alt, A = ALTN[alt];
  add('taxi', NEO.taxiMin, NEO.taxi, { k: 'main', d0: 0, d1: 0, f0: 0, f1: 0 });
  add('climb', NEO.clMin, NEO.cl * k, { k: 'main', d0: 0, d1: NEO.clD, f0: 0, f1: fl });
  if (a.end === 'dest2') {
    const c = DP.d - NEO.clD, m = c / (NEO.tas - a.wind) * 60; add('cruise', m, m * NEO.ff * k, { k: 'main', d0: NEO.clD, d1: DP.d, f0: fl, f1: fl });
    add('toalt', 22, NEO.de + 40 + nm(posAt('main', DP.d), AD.LEBB) * 2, { line: [posAt('main', DP.d), AD.LEBB], f0: fl, f1: 0 });
  } else {
    add('cruise', t.cm, t.ckg * k, { k: 'main', d0: NEO.clD, d1: D - NEO.deD, f0: fl, f1: fl });
    add('descent', NEO.deMin - APPM, (NEO.de - APPB) * k, { k: 'main', d0: D - NEO.deD, d1: D - HOLDD, f0: fl, f1: 50 });
    add('hold', a.hold, a.hold * NEO.hold, { at: 'LPPR', f0: 50, f1: 50 });
    if (a.end !== 'divert') add('app', APPM, APPB * k, { k: 'main', d0: D - HOLDD, d1: D, f0: 50, f1: 0 });
    if (a.end === 'altn' || a.end === 'divert') { const cut = a.end === 'divert' ? 250 : 0; add('toalt', A.min - (cut ? 4 : 0), A.kg - cut, { k: alt, d0: 0, d1: A.d, f0: cut ? 50 : 0, f1: a.last ? 30 : 0, hump: 150 }); add('last', a.last, a.last * NEO.hold, { at: alt, f0: 30, f1: 30 }); }
  }
  const e = S[S.length - 1]; return { seg: S, end: e.t1, a, P, alt, used: e.u1, land: P.block - e.u1 };
}
const segOf = (F, id) => F.seg.find(s => s.id === id);
function at(F, t) {
  t = Math.max(0, Math.min(F.end, t)); const s = F.seg.find(x => t <= x.t1) || F.seg[F.seg.length - 1], u = (t - s.t0) / (s.t1 - s.t0), used = s.u0 + (s.u1 - s.u0) * u, fob = F.P.block - used;
  let fl = s.f0 + (s.f1 - s.f0) * (s.id === 'climb' ? 1 - (1 - u) ** 1.6 : s.id === 'descent' ? u ** 1.15 : u); if (s.hump) fl = u < 0.4 ? s.f0 + (s.hump - s.f0) * Math.sin(u / 0.4 * Math.PI / 2) : s.hump + (s.f1 - s.hump) * (1 - Math.cos((u - 0.4) / 0.6 * Math.PI / 2));
  const d = s.k ? s.d0 + (s.d1 - s.d0) * u : s.id === 'hold' ? D - HOLDD : 0;
  // Erwarteter Treibstoff in Porto: Rest der Strecke mit den geplanten Werten, wie im Flugplan gerechnet
  const k = 1 + F.P.carry / F.P.trip.kg, on = s.k === 'main' || s.id === 'hold', rest = s.id === 'taxi' ? NEO.taxi * (1 - u) + F.P.L.trip : s.id === 'app' ? APPB * k * (1 - u) : s.id === 'hold' ? APPB * k : (F.P.L.trip - burnTo(d, F.P.p.wind) * k);
  return { s, u, t, fob, used, fl: Math.max(0, fl), d, on, efob: on ? fob - Math.max(0, rest) : fob };
}
// Lage nach CAT.OP.MPA.185: e = erwarteter Treibstoff bei der Landung
function judge(e, alt, frf, committed) {
  if (e < frf - 0.5) return { k: 'mayday', c: '#e11d2e', t: 'Less than final reserve', call: 'MAYDAY MAYDAY MAYDAY FUEL' };
  if (committed && e < frf + 5 * NEO.hold) return { k: 'min', c: '#f97316', t: 'Any delay would use final reserve', call: 'MINIMUM FUEL' };
  if (!committed && e < alt + frf - 0.5) return { k: 'below', c: '#f5b301', t: 'Alternate fuel no longer complete', call: 'Ask for the delay, then decide' };
  return { k: 'ok', c: '#16a34a', t: committed ? 'Above final reserve' : 'Alternate + reserve complete', call: 'Continue' };
}
// Wie lange kann man über Porto noch warten und dann immer noch zum Ausweichflugplatz fliegen?
const holdLeft = (P, F) => { const h = segOf(F, 'descent'); return (P.block - h.u1 - APPB - P.L.alt - P.L.frf) / NEO.hold; };

/* ---------- Insel ohne Ausweichflugplatz ---------- */
const ISO = 2 * 60 * B787.ff, FRFI = 30 * B787.hold;
const cruiseI = (dist, w) => dist / (B787.tas - w) * 60;
function island(w, xf) {                                                        // w: tatsächlicher Gegenwind auf dem Hinflug
  const c = DI - B787.clD - B787.deD, m0 = cruiseI(c, B787.wind), tr = B787.cl + m0 * B787.ff + B787.de, L = { taxi: B787.taxi, trip: tr, cont: 0.05 * tr, extra: xf || 0, add: ISO - FRFI, frf: FRFI };
  const block = Object.values(L).reduce((a, b) => a + b, 0), m = cruiseI(c, w);
  const out = d => d <= B787.clD ? B787.cl * d / B787.clD : B787.cl + cruiseI(Math.min(d, DI - B787.deD) - B787.clD, w) * B787.ff + B787.de * Math.max(0, (d - DI + B787.deD) / B787.deD);
  const back = d => 400 + cruiseI(Math.max(0, d - B787.deD), -w) * B787.ff + B787.de;   // zurück nach Santiago, mit dem Wind von hinten
  const homeNeed = d => back(d) * 1.05 + FRFI, fob = d => block - B787.taxi - out(d);
  let a = B787.clD, b = DI; for (let i = 0; i < 50; i++) { const q = (a + b) / 2; if (fob(q) >= homeNeed(q)) a = q; else b = q; }
  const goNeed = d => (out(DI) - out(d)) * 1.05 + ISO, dp = a;
  return { L, block, w, pnr: dp, out, back, homeNeed, goNeed, fob, min: B787.clMin + m + B787.deMin, plan: { min: B787.clMin + m0 + B787.deMin }, pnrMin: B787.clMin + cruiseI(dp - B787.clD, w), land: block - B787.taxi - out(DI) };
}
function flyIsland(w, home, xf) {                                              // home: Umkehr am PNR
  const I = island(w, xf), S = [], add = (id, min, kg, o) => { const l = S[S.length - 1], t0 = l ? l.t1 : 0, u0 = l ? l.u1 : 0; S.push(Object.assign({ id, t0, t1: t0 + min, u0, u1: u0 + kg }, o)); };
  add('taxi', B787.taxiMin, B787.taxi, { d0: 0, d1: 0, f0: 0, f1: 0 }); add('climb', B787.clMin, B787.cl, { d0: 0, d1: B787.clD, f0: 0, f1: B787.fl });
  const e = home ? I.pnr : DI - B787.deD, m = cruiseI(e - B787.clD, w); add('cruise', m, m * B787.ff, { d0: B787.clD, d1: e, f0: B787.fl, f1: B787.fl });
  if (home) { const c = cruiseI(e - B787.deD, -w); add('back', c, 400 + c * B787.ff, { d0: e, d1: B787.deD, f0: B787.fl, f1: B787.fl }); add('descent', B787.deMin, B787.de, { d0: B787.deD, d1: 0, f0: B787.fl, f1: 0 }); }
  else add('descent', B787.deMin, B787.de, { d0: e, d1: DI, f0: B787.fl, f1: 0 });
  const l = S[S.length - 1]; return { seg: S, end: l.t1, I, home, land: I.block - l.u1 };
}
function atI(F, t) {
  t = Math.max(0, Math.min(F.end, t)); const s = F.seg.find(x => t <= x.t1) || F.seg[F.seg.length - 1], u = (t - s.t0) / (s.t1 - s.t0), used = s.u0 + (s.u1 - s.u0) * u, d = s.d0 + (s.d1 - s.d0) * u;
  return { s, u, t, d, used, fob: F.I.block - used, fl: s.f0 + (s.f1 - s.f0) * (s.id === 'climb' ? 1 - (1 - u) ** 1.6 : s.id === 'descent' ? u ** 1.15 : u), back: s.id === 'back' || (F.home && s.id === 'descent') };
}
// Klassische Formel: Zeit bis zum PNR = E · H / (O + H)
const pnrTime = (E, O, H) => E * H / (O + H);

/* ---------- Übungsaufgaben ---------- */
function rng(s) { s = (s * 7919 + 13) % 2147483647 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const N = x => Math.round(x).toLocaleString('en-US');
const TASKS = [
  r => { const trip = 100 * Math.round(20 + r() * 130), h5 = 10 * Math.round(15 + r() * 10), five = 0.05 * trip, c = Math.max(five, h5); return { k: 'Contingency fuel', q: `Trip fuel ${N(trip)} kg. Five minutes of holding at 1,500 ft above the destination need ${N(h5)} kg. Contingency fuel in the basic scheme?`, v: c, w: [Math.min(five, h5), five + h5, 0.03 * trip, 0.1 * trip], u: 'kg', why: `5 % of ${N(trip)} kg is ${N(five)} kg, five minutes are ${N(h5)} kg. The higher one counts.` }; },
  r => { const ff = 60 * Math.round(30 + r() * 30); return { k: 'Final reserve', q: `A jet burns ${N(ff)} kg/h at holding speed, 1,500 ft above the aerodrome. Final reserve fuel?`, v: ff / 2, w: [ff * 0.75, ff / 4, ff, ff / 3], u: 'kg', why: `Turbine engines: 30 minutes. ${N(ff)} ÷ 2 = ${N(ff / 2)} kg.` }; },
  r => { const l = 4 * Math.round(6 + r() * 12); return { k: 'Final reserve, piston', q: `A piston-engine aeroplane burns ${l} litres per hour in the hold. Final reserve fuel?`, v: l * 0.75, w: [l / 2, l, l / 3, l * 0.25], u: 'l', why: `Reciprocating engines: 45 minutes. ${l} × 0.75 = ${N(l * 0.75)} litres.` }; },
  r => { const t = 50 * Math.round(2 + r() * 4), tr = 100 * Math.round(40 + r() * 60), h = 190, a = 50 * Math.round(18 + r() * 14), f = 60 * Math.round(16 + r() * 6), c = Math.max(0.05 * tr, h), b = t + tr + c + a + f; return { k: 'Block fuel', q: `Taxi ${N(t)} kg, trip ${N(tr)} kg, alternate ${N(a)} kg, final reserve ${N(f)} kg. Five minutes of holding need ${h} kg. Contingency 5 %. Minimum block fuel?`, v: b, w: [b - t, b - c, b - a, b - f], u: 'kg', why: `Contingency ${N(c)} kg. ${N(t)} + ${N(tr)} + ${N(c)} + ${N(a)} + ${N(f)} = ${N(b)} kg.` }; },
  r => { const f = 60 * Math.round(17 + r() * 5), ff = f * 2, a = 100 * Math.round(9 + r() * 8), m = 5 * Math.round(2 + r() * 5), e = f + a + ff / 60 * m; return { k: 'Holding time', q: `If you land now you would have ${N(e)} kg left. Alternate fuel is ${N(a)} kg, final reserve ${N(f)} kg, holding burns ${N(ff)} kg/h. How long can you hold and still divert?`, v: m, w: [e / ff * 60, (e - f) / ff * 60, m + 30, Math.max(1, m / 2)], u: 'min', why: `${N(e)} − ${N(a)} − ${N(f)} = ${N(e - a - f)} kg, at ${N(ff / 60)} kg per minute: ${m} minutes.` }; },
  r => { const d = 100 * Math.round(6 + r() * 30), c = eraCircle(d); return { k: 'Fuel ERA', q: `Flight plan distance ${N(d)} NM. How far before the destination is the centre of the circle for the fuel en-route alternate (3 % contingency)?`, v: c.back, w: [c.r, c.by === '25' ? 0.2 * d + 50 : 0.25 * d, 0.5 * d, c.back + 100], u: 'NM', why: `25 % is ${N(0.25 * d)} NM, 20 % + 50 NM is ${N(0.2 * d + 50)} NM. The greater one counts. The radius is 20 %: ${N(c.r)} NM.` }; },
  r => { const O = 10 * Math.round(38 + r() * 8), H = 10 * Math.round(46 + r() * 8), E = Math.round(5 + r() * 4), t = pnrTime(E, O, H) * 60; return { k: 'Point of no return', q: `Safe endurance ${E} h, ground speed out ${O} kt, ground speed home ${H} kt. Time to the PNR?`, v: t, w: [E * O / (O + H) * 60, E * 30, t + 40, t - 50], u: 'min', why: `E × H ÷ (O + H) = ${E} × ${H} ÷ ${O + H} = ${(t / 60).toFixed(2)} h, that is ${N(t)} minutes.` }; },
  r => { const c = 100 * Math.round(45 + r() * 15); return { k: 'Isolated aerodrome', q: `A jet flies to an isolated aerodrome. Normal cruise consumption is ${N(c)} kg/h. How much fuel must be on board over the destination?`, v: 2 * c, w: [c / 2, c, 1.5 * c, 2.5 * c], u: 'kg', why: `Turbine engines: two hours at normal cruise consumption, final reserve included. 2 × ${N(c)} = ${N(2 * c)} kg.` }; },
  r => { const x = 500 * Math.round(2 + r() * 6), h = Math.round(2 + r() * 8), b = x * 0.03 * h; return { k: 'Carrying fuel', q: `You load ${N(x)} kg more than needed for a ${h}-hour flight. Carrying it costs about 3 % of it per hour. How much of it is burned?`, v: b, w: [x * 0.03, x * 0.05 * h, x * 0.01 * h, b * 1.5], u: 'kg', why: `${N(x)} × 0.03 × ${h} = ${N(b)} kg.` }; },
];
function task(i, seed) {
  const r = rng(seed * 31 + i * 7 + 1), t = TASKS[i % TASKS.length](r), f = x => N(x) + ' ' + t.u, opt = [f(t.v)];
  for (const x of t.w.concat([t.v * 1.25, t.v * 0.8, t.v * 1.6])) if (opt.length < 4 && x > 0 && !opt.includes(f(x)) && Math.abs(x - t.v) > t.v * 0.04) opt.push(f(x));
  const right = opt[0]; for (let j = opt.length - 1; j > 0; j--) { const q = Math.floor(r() * (j + 1)); [opt[j], opt[q]] = [opt[q], opt[j]]; }
  return { k: t.k, q: t.q, a: opt, c: opt.indexOf(right), why: t.why };
}
// Entscheide im Cockpit: jede Lage wird im 3D-Bild eingestellt. a: Abweichungen, h: Minuten in der Warteschleife
const CASES = [
  { n: 'Fifteen minutes to go', p: { alt: 'LPPT', extra: 20 }, a: { wind: 10, hold: 30 }, h: 5, c: 0, q: 'Porto approach expects 5 more minutes. Weather is good.', o: ['Stay in the hold', 'Divert to Lisbon now', 'Declare MINIMUM FUEL', 'Declare MAYDAY FUEL'], why: 'After these five minutes you still have alternate fuel and final reserve. There is nothing to declare.' },
  { n: 'Fog and no end in sight', p: { alt: 'LPPT' }, a: { wind: 15, hold: 30 }, h: 3, c: 1, q: 'Fog at Porto, below minima. Nobody knows for how long. Lisbon is clear.', o: ['Hold until the final reserve starts', 'Divert to Lisbon now', 'Declare MINIMUM FUEL and hold', 'Start the approach and hope'], why: 'With an open end, the alternate is the only sure place to land. Every further minute takes fuel from the way there.' },
  { n: 'Committed to Porto', p: { alt: 'LPPT' }, a: { wind: 20, hold: 60 }, h: 39, c: 2, q: 'Weather at Porto is good and stable. You decided to land here. ATC now says: possibly one more turn in the hold.', o: ['Say nothing, it still fits', 'Divert to Lisbon', 'Declare MINIMUM FUEL', 'Declare MAYDAY FUEL'], why: 'You are committed to one aerodrome, and a change to the clearance could make you land with less than final reserve. That is MINIMUM FUEL: information, not priority.' },
  { n: 'The runway is blocked', p: { alt: 'LEVX' }, a: { wind: 20, hold: 60 }, h: 33, c: 3, q: 'An aircraft is disabled on the only runway of Porto, for ten minutes at least. Even at the nearest aerodrome you would land below final reserve.', o: ['Declare MINIMUM FUEL', 'Slow down and wait', 'Ask for a shortcut', 'Declare MAYDAY MAYDAY MAYDAY FUEL'], why: 'The calculated fuel at the nearest aerodrome where you can land safely is below final reserve. That is an emergency: MAYDAY FUEL.' },
];
if (typeof module !== 'undefined') module.exports = { nm, AD, PTS, CUM, lenOf, posAt, D, DI, NEO, B787, FRF, HOLD15, trip, altKg, altMin, ALTN, CON, contOf, DP, burnTo, PLAN0, LAY, plan, critFuel, eraCircle, ERAC, ERACP, ERAIN, fly, segOf, at, judge, holdLeft, ISO, FRFI, island, flyIsland, atI, pnrTime, TASKS, task, CASES, HOLDD, APPB, APPM };
