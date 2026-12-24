// Rechenkern ohne Browser: Strecken, Verbrauch, mitgeführter Treibstoff (Tankering), vier Grenzen, Kosten und Break-even, CO₂,
// 90-%-Regel (ReFuelEU Aviation), Hin- und Rückflug als Zeitreihe, Übungsaufgaben und Fälle.
// Einheiten: kg, Minuten, NM, Knoten, Euro je Tonne. Verbrauch, Massen und Preise sind gerundete Lehrwerte.
const R = (() => {
  const RAD = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const nm = (a, b) => { const p = a[0] * RAD, q = b[0] * RAD, s = Math.sin((q - p) / 2) ** 2 + Math.cos(p) * Math.cos(q) * Math.sin((b[1] - a[1]) * RAD / 2) ** 2; return 2 * 3440.065 * Math.asin(Math.sqrt(s)); };
  const AD = { LSZH: [47.458, 8.548, 'Zurich'], LFMN: [43.665, 7.215, 'Nice'], LEPA: [39.552, 2.739, 'Palma'], LPPT: [38.774, -9.134, 'Lisbon'] };
  const DEST = ['LFMN', 'LEPA', 'LPPT'];
  const PTS = { LFMN: [AD.LSZH, [46.2, 8.6], [44.9, 8.35], AD.LFMN], LEPA: [AD.LSZH, [46.0, 6.5], [43.6, 4.4], [41.4, 3.2], AD.LEPA], LPPT: [AD.LSZH, [46.7, 6.1], [45.4, 2.2], [43.6, -1.9], [41.2, -5.8], AD.LPPT] };
  const CUM = {}; for (const k in PTS) { CUM[k] = [0]; PTS[k].forEach((p, i) => { if (i) CUM[k].push(CUM[k][i - 1] + nm(PTS[k][i - 1], p)); }); }
  const lenOf = k => CUM[k][CUM[k].length - 1];
  const posAt = (k, d) => { const P = PTS[k], C = CUM[k]; d = clamp(d, 0, lenOf(k)); let i = 1; while (i < P.length - 1 && d > C[i]) i++; const u = (d - C[i - 1]) / (C[i] - C[i - 1]); return [lerp(P[i - 1][0], P[i][0], u), lerp(P[i - 1][1], P[i][1], u)]; };

  // A321neo, Lehrwerte in der Nähe einer üblichen Gewichtsvariante
  const AC = { oem: 50100, mzfm: 75600, mlm: 79200, mtom: 93500, tank: 18600, taxi: 200, taxiMin: 10, clD: 100, clMin: 18, cl: 1700, deD: 115, deMin: 24, de: 380, tas: 450, ff: 2450, zref: 70000, hold: 38, alt: 1400, turn: 45 };
  const K = 0.03;                                                             // Faustregel: 3 % der mitgeführten Mehrmenge je Flugstunde
  const CO2 = 3.16, H2O = 1.24, O2 = 3.4, RHO = 101325 * 0.04401 / (8.314 * 288.15), M3 = 1000 / RHO, edge = t => Math.cbrt(t * M3);   // kg je kg; CO₂-Gas bei 15 °C und 1013 hPa
  const leg = (k, zfm) => { const d = lenOf(k), m = (d - AC.clD - AC.deD) / AC.tas * 60, min = AC.clMin + m + AC.deMin, h = min / 60, base = AC.cl + m / 60 * AC.ff + AC.de; return { d, cm: m, min, h, kg: base + K * h * (zfm - AC.zref), b: K * h, fl: d < 300 ? 280 : 360 }; };

  const S0 = { to: 'LEPA', zfm: 71500, rtom: 93500, x: 1e9, pA: 700, pB: 900, pc: 75, ice: 0 };
  // x: gewünschter Treibstoff, der bei der Landung für den Rückweg übrig ist. Alle vier Grenzen als solche Menge
  function plan(o) {
    const p = Object.assign({}, S0, o || {}), L = leg(p.to, p.zfm), b = L.b, trip = L.kg, need = trip + AC.taxi, rsv = Math.max(0.05 * trip, 5 * AC.hold) + AC.alt + 30 * AC.hold;
    const lim = { need, mlm: AC.mlm - p.zfm - rsv, tom: (Math.min(p.rtom, AC.mtom) - p.zfm - rsv - trip) * (1 - b), tank: (AC.tank - AC.taxi - trip - rsv) * (1 - b) };
    let by = 'need'; for (const k in lim) { lim[k] = Math.max(0, lim[k]); if (lim[k] < lim[by] - 1e-9) by = k; }
    const max = lim[by], x = clamp(p.x, 0, max), y = x / (1 - b), burn = y - x, block = AC.taxi + trip + rsv + y;
    return Object.assign({ p, L, b, trip, need, rsv, lim, by, max, x, y, burn, block, tom: p.zfm + block - AC.taxi, lm: p.zfm + rsv + x, buy: need - x, full: x > need - 1, co2: burn * CO2, co2trip: (trip + AC.taxi) * CO2 }, money(p, x, y, burn, b));
  }
  // Ersparnis und Kosten in Euro; be: Preis am Ziel, ab dem es sich lohnt
  function money(p, x, y, burn, b) {
    const save = x * (p.pB - p.pA) / 1000, cf = burn * p.pA / 1000, cc = burn * CO2 * p.pc / 1000, ci = x > 1 ? p.ice : 0;
    return { save, cf, cc, ci, net: save - cf - cc - ci, be: (p.pA + b * CO2 * p.pc) / (1 - b) };
  }
  const beDiff = (h, pA, pc) => ((pA + K * h * CO2 * pc) / (1 - K * h) / pA - 1) * 100;   // nötiger Preisunterschied in %

  /* ---------- Hin- und Rückflug ---------- */
  function fly(P) {
    const G = [], k = P.p.to, L = P.L, add = (id, min, kg, o) => { const l = G[G.length - 1], t0 = l ? l.t1 : 0, f = l ? l.fob1 : P.block; G.push(Object.assign({ id, t0, t1: t0 + min, fob0: f, fob1: f - kg }, o)); };
    [0, 1].forEach(back => {
      const q = 1 + (back ? L.kg : L.kg + P.burn) / L.kg - 1, c = L.cm / 60 * AC.ff, s = (back ? L.kg : L.kg + P.burn) / (AC.cl + c + AC.de), D = L.d; void q;
      const d = v => back ? D - v : v;
      add('taxi', AC.taxiMin, AC.taxi, { back, d0: d(0), d1: d(0), f0: 0, f1: 0 }); add('climb', AC.clMin, AC.cl * s, { back, d0: d(0), d1: d(AC.clD), f0: 0, f1: L.fl }); add('cruise', L.cm, c * s, { back, d0: d(AC.clD), d1: d(D - AC.deD), f0: L.fl, f1: L.fl }); add('descent', AC.deMin, AC.de * s, { back, d0: d(D - AC.deD), d1: d(D), f0: L.fl, f1: 0 });
      if (!back) add('turn', AC.turn, -P.buy, { back: 0, d0: D, d1: D, f0: 0, f1: 0 });
    });
    return { seg: G, end: G[G.length - 1].t1, P, k };
  }
  const segOf = (F, id, back) => F.seg.find(s => s.id === id && !!s.back === !!back);
  function at(F, t) {
    t = clamp(t, 0, F.end); const s = F.seg.find(x => t <= x.t1) || F.seg[F.seg.length - 1], u = (t - s.t0) / Math.max(1e-6, s.t1 - s.t0), w = s.id === 'turn' ? smooth(u, 0.25, 0.75) : u;
    return { s, u, t, fob: lerp(s.fob0, s.fob1, w), d: lerp(s.d0, s.d1, u), fl: lerp(s.f0, s.f1, s.id === 'climb' ? 1 - (1 - u) ** 1.6 : s.id === 'descent' ? u ** 1.15 : u), back: !!s.back, after: s.id === 'turn' ? w > 0 : !!s.back };
  }
  /* ---------- 90-%-Regel: ein Jahr, ein Flug je Tag ---------- */
  const DAYS = 365;
  function year(P, share) { const n = Math.round(DAYS * share / 100), need = P.need * DAYS / 1000, up = need - n * P.x / 1000, pct = up / need * 100, ok = pct >= 90 - 1e-9; return { n, need, up, pct, ok, non: ok ? 0 : need - up, fine: ok ? 0 : 2 * (need - up) * P.p.pB, co2: n * P.co2 / 1000, net: n * P.net }; }
  const maxDays = P => P.x < 1 ? DAYS : Math.min(DAYS, Math.floor(0.1 * P.need * DAYS / P.x + 1e-9));
  // Landung schwerer: Geschwindigkeit ~ √m, Bremsenergie ~ m · V² ~ m²
  const heavy = (m, m0) => ({ v: Math.sqrt(m / m0), e: (m / m0) ** 2 });
  // EUROCONTROL Think Paper 1 (2019): Schätzung für den ECAC-Raum, Verkehr 2018
  const ECAC = { fuel: 286000, co2: 901000, save: 265e6, full: 16.5, part: 4.5, avgFuel: 136, avgCo2: 428, avgNet: 126 };

  /* ---------- Übungsaufgaben ---------- */
  const rng = s => { s = (s * 7919 + 13) % 2147483647 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }, N = x => Math.round(x).toLocaleString('en-US'), pick = (r, a) => a[Math.floor(r() * a.length) % a.length];
  const TASKS = [
    r => { const y = 500 * Math.round(4 + r() * 12), h = 0.5 * Math.round(2 + r() * 8), v = y * 0.03 * h; return { k: 'Extra burn', u: 'kg', q: `You load ${N(y)} kg of extra fuel for a flight of ${h} h. Carrying it burns about 3 % of it per hour. How much of it is burned on the way?`, v, w: [y * 0.03, v * 2, y * 0.05 * h, y - v], why: `${N(y)} × 0.03 × ${h} = ${N(v)} kg.` }; },
    r => { const y = 500 * Math.round(4 + r() * 12), h = pick(r, [1, 1.5, 2, 2.5, 3, 4]), v = y * (1 - 0.03 * h); return { k: 'Left at the destination', u: 'kg', q: `${N(y)} kg of extra fuel leave with you. The flight takes ${h} h, 3 % per hour are burned to carry it. How much is left for the way back?`, v, w: [y, y * (1 - 0.06 * h), y * 0.03 * h, y * 0.8], why: `Burned: ${N(y * 0.03 * h)} kg. Left: ${N(y)} − ${N(y * 0.03 * h)} = ${N(v)} kg.` }; },
    r => { const p = 10 * Math.round(55 + r() * 35), l = pick(r, [4, 5, 6, 8, 10, 12]), v = p / (1 - l / 100); return { k: 'Break-even price', u: '€/t', q: `Fuel at departure costs ${p} €/t. ${l} % of the extra fuel is burned on the way. From which price at the destination does tankering pay, without CO₂ cost?`, v, w: [p * (1 - l / 100), p, p * (1 + 2.5 * l / 100), p * (1 + 0.4 * l / 100)], tol: 0.012, why: `${p} ÷ (1 − ${(l / 100).toFixed(2)}) = ${N(v)} €/t.` }; },
    r => { const x = 500 * Math.round(4 + r() * 8), pA = 10 * Math.round(55 + r() * 25), d = 10 * Math.round(8 + r() * 20), c = 10 * Math.round(6 + r() * 14), v = x / 1000 * d - c / 1000 * pA; return { k: 'Saving per flight', u: '€', q: `${N(x)} kg arrive for the way back. Price: ${pA} €/t at home, ${pA + d} €/t at the destination. ${c} kg were burned to carry them. Saving before CO₂ cost?`, v, w: [x / 1000 * d, x / 1000 * (pA + d), x / 1000 * d + c / 1000 * pA, v * 0.5], bad: v < 60, why: `${(x / 1000).toFixed(1)} t × ${d} € = ${N(x / 1000 * d)} €. Minus ${(c / 1000).toFixed(2)} t × ${pA} € = ${N(c / 1000 * pA)} €. Saving: ${N(v)} €.` }; },
    r => { const f = 50 * Math.round(3 + r() * 60), v = f * CO2; return { k: 'CO₂', u: 'kg', q: `A flight burns ${N(f)} kg more because of tankering. How much more CO₂?`, v, w: [f, f * 2.5, f * 0.79, f * 4.4], why: `${N(f)} × 3.16 = ${N(v)} kg.` }; },
    r => { const zf = 100 * Math.round(700 + r() * 40), rs = 100 * Math.round(24 + r() * 8), v = 79200 - zf - rs; return { k: 'Landing mass limit', u: 'kg', q: `Maximum landing mass 79,200 kg. Zero fuel mass ${N(zf)} kg. Alternate, contingency and final reserve still on board at landing: ${N(rs)} kg. How much more fuel may you land with?`, v, w: [79200 - zf, v + 2 * rs, 93500 - zf - rs, v / 2], why: `79,200 − ${N(zf)} − ${N(rs)} = ${N(v)} kg.` }; },
    r => { const q = 1000 * Math.round(2 + r() * 10), u = q * pick(r, [0.82, 0.85, 0.88, 0.92, 0.95]), v = u / q * 100; return { k: '90 % rule', u: '%', q: `Fuel required for all flights from an EU airport in one year: ${N(q)} t. Fuel uplifted there: ${N(u)} t. Which share is that?`, v, w: [100 - v, v - 10, v + 4, v - 5], why: `${N(u)} ÷ ${N(q)} = ${N(v)} %. ${v >= 90 ? 'At least 90 %: fine.' : 'Below 90 %: the rule is broken, unless safety rules required it.'}` }; },
    r => { const l = 500 * Math.round(4 + r() * 20), d = pick(r, [0.78, 0.79, 0.8, 0.81]), v = l * d; return { k: 'Litres to kilograms', u: 'kg', q: `The fuel truck shows ${N(l)} litres. Density ${d.toFixed(2)} kg/l. How many kilograms?`, v, w: [l / d, l, l * 0.72, l * 0.9], why: `${N(l)} × ${d.toFixed(2)} = ${N(v)} kg.` }; },
    r => { const c = 5 * Math.round(6 + r() * 14), p = pick(r, [60, 70, 80, 90]), v = c * 10 * CO2 / 1000 * p; return { k: 'CO₂ allowances', u: '€', q: `${c * 10} kg of fuel are burned to carry fuel, and an allowance costs ${p} € per tonne of CO₂. Cost?`, v, w: [c / 100 * p, v * 2, c / 100 * p * 4.4, v * 0.5], why: `${(c / 100).toFixed(2)} t × 3.16 × ${p} € = ${N(v)} €.` }; },
  ];
  function task(i, seed) {
    let t, s = seed; do { const r = rng(s * 31 + i * 7 + 1); t = TASKS[i % TASKS.length](r); t.r = r; s += 97; } while (t.bad);
    const f = x => N(x) + ' ' + t.u, opt = [f(t.v)], tol = t.tol || 0.04;
    for (const x of t.w.concat([t.v * 1.25, t.v * 0.8, t.v * 1.6])) if (opt.length < 4 && x > 0 && !(t.u === '%' && x > 100) && !opt.includes(f(x)) && Math.abs(x - t.v) > t.v * tol) opt.push(f(x));
    const right = opt[0]; for (let j = opt.length - 1; j > 0; j--) { const q = Math.floor(t.r() * (j + 1)); [opt[j], opt[q]] = [opt[q], opt[j]]; }
    return { k: t.k, q: t.q, a: opt, c: opt.indexOf(right), why: t.why };
  }
  // Fälle für den Flugdienstberater. s: Lage, view: Ansicht, c: richtige Antwort
  const OPT = ['Take all fuel for the way back', 'Take part of it', 'Take only what this flight needs'];
  const CASES = [
    { n: 'Sunday in Palma', s: { to: 'LEPA', pA: 700, pB: 900, zfm: 70000 }, c: 0, q: 'Palma costs 200 €/t more than Zurich. The cabin is not full, the weather is mild, and Palma is well above 90 % this year.' },
    { n: 'Almost the same price', s: { to: 'LPPT', pA: 700, pB: 735, zfm: 69000 }, c: 2, q: 'Lisbon is 5 % dearer than Zurich. The dispatcher suggests taking fuel along.' },
    { n: 'Every seat taken', s: { to: 'LEPA', pA: 700, pB: 950, zfm: 74200 }, c: 1, q: 'Full cabin with holiday bags. Palma is much dearer, and you would like to take everything.' },
    { n: 'Fuel strike', s: { to: 'LFMN', pA: 800, pB: 760, zfm: 71000 }, c: 0, q: 'Nice is cheaper than Zurich. But a strike has been announced: no aircraft will be refuelled in Nice today.', strike: true },
    { n: 'December is nearly over', s: { to: 'LEPA', pA: 700, pB: 900, zfm: 70000 }, c: 2, q: 'The price says yes. But this year your airline has refuelled exactly 90.0 % of its fuel for departures from Palma.', rule: true },
    { n: 'A cold night in Lisbon', s: { to: 'LPPT', pA: 700, pB: 790, zfm: 69500, ice: 1500 }, c: 2, q: 'The aircraft stays overnight. It will be clear, calm and humid, near freezing. Cold tankered fuel would lie against the wing skin until morning. De-icing costs about 1,500 €.' },
  ];
  function caseWhy(i) { const c = CASES[i], P = plan(c.s), e = Math.round(Math.abs(P.net)).toLocaleString('en-US'); return [`The full amount fits, and it saves about ${e} €. The price is ${N(P.net > 0 ? c.s.pB - P.be : 0)} €/t above break-even.`, `Break-even is ${N(P.be)} €/t. At ${c.s.pB} €/t you would lose about ${e} €, and burn ${N(P.burn)} kg more for it.`, `The landing mass is the limit: only ${N(P.max)} kg fit instead of ${N(P.need)} kg. Take that much and buy the rest. Still ${e} € saved.`, `Safety and supply come before price. Without fuel in Nice you cannot fly home. It costs about ${e} €, and it is a valid reason under the refuelling rule too.`, `One more flight with tankered fuel takes you below 90 %. The fine is at least twice the price of the fuel that was not refuelled.`, `Without frost it would save about ${N(P.net + P.ci)} €. One de-icing treatment turns that into a loss of about ${e} €.`][i]; }
  return { clamp, lerp, smooth, nm, AD, DEST, PTS, CUM, lenOf, posAt, AC, K, CO2, H2O, O2, RHO, M3, edge, leg, S0, plan, money, beDiff, fly, segOf, at, DAYS, year, maxDays, heavy, ECAC, TASKS, task, OPT, CASES, caseWhy };
})();
if (typeof module !== 'undefined') module.exports = R;
