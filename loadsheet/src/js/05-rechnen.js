// Rechnungen ohne Bild: Load Sheet, Last-Minute Changes, Boarding, Fälle mit falschem Blatt, Startlauf, Aufgaben. Auch mit node prüfbar.
// Flugzeug, Hebelarme, Grenzen, Index und Trimmung kommen aus ../../../beladung/src/js/05-rechnen.js (R), damit beide Seiten gleich rechnen.
const LS = (function (R) {
  const DEG = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const AD = 84, CH = 35, BAG = 13, sum = a => a.reduce((x, y) => x + y, 0), fmt = n => Math.round(n).toLocaleString('en-US'), f1 = n => (Math.round(n * 10) / 10).toFixed(1);
  const sgn = n => (n > 0 ? '+' : n < 0 ? '−' : '') + fmt(Math.abs(n)), ZN = ['A', 'B', 'C', 'D'], SEATS = R.ZONES.map(z => z.seats);
  /* ---------- Beladung: ad/ch Erwachsene und Kinder je Zone, inf Kleinkinder, b1/b4 Koffer und c1/c4 Fracht (kg) im vorderen und hinteren Raum ---------- */
  const mk = o => Object.assign({ ad: [0, 0, 0, 0], ch: [0, 0, 0, 0], inf: 0, b1: 0, b4: 0, c1: 0, c4: 0, tof: 9500, trip: 6200 }, o), cp = L => Object.assign({}, L, { ad: L.ad.slice(), ch: L.ch.slice() });
  const PRE = {
    typ: mk({ ad: [36, 66, 34, 24], ch: [0, 2, 2, 2], inf: 1, b4: 140, c1: 1500 }),
    full: mk({ ad: [46, 74, 40, 30], ch: [0, 4, 2, 2], inf: 2, b4: 170, c1: 3600, c4: 2360, tof: 15000, trip: 10800 }),
    fwd: mk({ ad: [44, 60, 20, 10], b1: 60, b4: 60, c1: 700, c4: 600, tof: 9000, trip: 5500 }),
    aft: mk({ ad: [24, 60, 40, 28], ch: [0, 0, 2, 2], b4: 150, c4: 1150, tof: 9000, trip: 5500 }),
  };
  const hold1 = L => L.c1 + L.b1 * BAG, hold4 = L => L.c4 + L.b4 * BAG, paxOf = (L, i) => L.ad[i] + L.ch[i], paxM = (L, i) => L.ad[i] * AD + L.ch[i] * CH;
  const pt = (m, x, top) => { const p = R.pct(x); return { m, x, p, i: R.pctToIdx(p, m), st: R.check(m, p, top) }; };
  function solve(L) {
    const it = [{ id: 'dow', m: R.DOM.m, x: R.DOM.x }]; for (let i = 0; i < 4; i++) it.push({ id: 'z' + ZN[i], m: paxM(L, i), x: R.ZONES[i].x }); it.push({ id: 'h1', m: hold1(L), x: R.HOLDS[0].x }, { id: 'h4', m: hold4(L), x: R.HOLDS[1].x });
    const z = R.sum(it), tof = L.tof, trip = Math.min(L.trip, tof), fT = R.fuelAt(tof), fL = R.fuelAt(tof - trip), tm = z.m + tof, lm = z.m + tof - trip, LI = R.LIM;
    const lims = [['ZFW', LI.MZFM + tof], ['TOW', LI.MTOM], ['LAW', LI.MLM + trip]], al = lims.reduce((a, b) => b[1] < a[1] ? b : a);
    const o = { L, it, pax: sum(L.ad) + sum(L.ch), ad: sum(L.ad), ch: sum(L.ch), inf: L.inf, paxM: sum(L.ad) * AD + sum(L.ch) * CH, h1: hold1(L), h4: hold4(L), tof, trip, lims, allowed: al[1], by: al[0], under: al[1] - tm, zfw: pt(z.m, z.x, LI.MZFM), tow: pt(tm, (z.mo + tof * fT.x) / tm, Math.min(LI.MTOM, al[1])), law: pt(lm, (z.mo + (tof - trip) * fL.x) / lm, LI.MLM) };
    o.hold = o.h1 + o.h4; o.ttl = o.paxM + o.hold; o.trim = R.trim(o.tow.p); o.seats = [0, 1, 2, 3].every(i => paxOf(L, i) <= SEATS[i]); o.cpt = o.h1 <= R.HOLDS[0].max && o.h4 <= R.HOLDS[1].max;
    o.ok = o.under >= -0.5 && o.seats && o.cpt && ['zfw', 'tow', 'law'].every(k => o[k].st === 'ok'); return o;
  }
  const why = o => !o.seats ? 'More passengers than seats in a zone' : !o.cpt ? 'A compartment is over its maximum load' : o.under < -0.5 ? `Too heavy by ${fmt(-o.under)} kg` : ['zfw', 'tow', 'law'].filter(k => o[k].st !== 'ok').map(k => k.toUpperCase() + ' balance ' + (o[k].st === 'fwd' ? 'ahead of the forward limit' : 'behind the aft limit'))[0] || '';
  /* ---------- Last-Minute Changes: Grenzen eines erfundenen Betreibers ---------- */
  const LIMC = { pax: 5, kg: 500 }, OPN = { pax: 'PAX', child: 'CHD', bag: 'BAGS', c1: 'CARGO', c4: 'CARGO', fuel: 'FUEL' };
  // op: { k, z (Zone 0…3 oder Raum 1/4), n (Personen, Koffer oder kg, mit Vorzeichen) }
  const opM = o => o.n * (o.k === 'pax' ? AD : o.k === 'child' ? CH : o.k === 'bag' ? BAG : 1), opX = o => o.k === 'pax' || o.k === 'child' ? R.ZONES[o.z].x : R.HOLDS[o.k === 'c1' || o.z === 1 && o.k === 'bag' ? 0 : 1].x;
  const opI = o => o.k === 'fuel' ? 0 : R.idx(opM(o), opX(o)), opP = o => o.k === 'pax' || o.k === 'child' ? 'ZONE ' + ZN[o.z] : o.k === 'fuel' ? 'TANKS' : 'CPT ' + (o.k === 'c1' || o.k === 'bag' && o.z === 1 ? 1 : 4);
  function apply(L0, ops) {
    const L = cp(L0); for (const o of ops) { if (o.k === 'pax') L.ad[o.z] = Math.max(0, L.ad[o.z] + o.n); else if (o.k === 'child') L.ch[o.z] = Math.max(0, L.ch[o.z] + o.n); else if (o.k === 'bag') { const k = o.z === 1 ? 'b1' : 'b4'; L[k] = Math.max(0, L[k] + o.n); } else if (o.k === 'fuel') L.tof = Math.max(0, L.tof + o.n); else L[o.k] = Math.max(0, L[o.k] + o.n); } return L;
  }
  // gleiche Änderungen am gleichen Ort zusammenfassen (zwei zu, zwei ab in derselben Zone heben sich auf)
  function norm(ops) { const m = {}, r = []; for (const o of ops) { const k = o.k + (o.z ?? ''); if (!m[k]) { m[k] = Object.assign({}, o); r.push(m[k]); } else m[k].n += o.n; } return r.filter(o => o.n); }
  function lmc(L0, ops0) {
    const ops = norm(ops0), L = apply(L0, ops), a = solve(L0), b = solve(L), pax = sum(ops.filter(o => o.k === 'pax' || o.k === 'child').map(o => Math.abs(o.n))), kg = sum(ops.filter(o => ['bag', 'c1', 'c4'].includes(o.k)).map(o => Math.abs(opM(o)))), fuel = ops.some(o => o.k === 'fuel');
    const over = []; if (pax > LIMC.pax) over.push(`${pax} passenger changes, the limit is ${LIMC.pax}`); if (kg > LIMC.kg) over.push(`${fmt(kg)} kg of hold changes, the limit is ${LIMC.kg} kg`); if (fuel) over.push('the fuel changed');
    const v = !b.ok ? 'no' : over.length ? 'new' : ops.length ? 'lmc' : 'none', net = sum(ops.filter(o => o.k !== 'fuel').map(opM));
    return { ops, L, a, b, pax, kg, fuel, over, v, net, dI: sum(ops.map(opI)), dT: b.trim - a.trim, left: a.under - net, rows: ops.map(o => ({ t: OPN[o.k], p: opP(o), n: o.n, m: opM(o), i: opI(o) })) };
  }
  const VERD = { none: ['No change', 'The printed sheet matches the aircraft.', 'green'], lmc: ['Enter it as an LMC', 'Small enough for this operator. Write it on the sheet, correct the totals, tell the commander.', 'blue'], new: ['New load sheet', 'Too much for a handwritten change. Load control issues edition 02.', 'amber'], no: ['Not like this', 'A limit is broken. Take load off or move it, then a new load sheet.', 'red'] };
  /* ---------- Das Blatt als Text, höchstens 56 Zeichen breit; Anordnung in der Art der üblichen EDP Load Sheets ---------- */
  const W = 56, L_ = (s, n) => String(s).padEnd(n), R_ = (s, n) => String(s).padStart(n), num = n => String(Math.round(n));
  // o Ergebnis, m { ed, est: noch nicht bekannt, fin: gedruckt, d: Lehrfehler }
  function lines(o, m) {
    m = m || {}; const q = m.est || {}, no = (k, v) => q[k] ? '.....' : v, w = (n, v) => L_(n, 25) + R_(v, 6), mx = (v, k) => '  MAX ' + v + (o.by === k && !q.pax ? '  L' : ''), L = o.L, d = m.d || {};
    return [
      ['hdr', L_('L O A D S H E E T', 23) + L_('CHECKED', 13) + L_('APPROVED', 14) + 'EDNO'], ['hdr', L_('ALL WEIGHTS IN KG', 23) + L_(m.fin ? 'LC 07' : '', 13) + L_(m.sign ? 'CPT ✓' : '', 14) + (m.fin ? '0' + (m.ed || 1) : '--')],
      ['flt', 'FROM/TO  FLIGHT    A/C REG  VERSION  CREW  DATE'], ['flt', 'ZRH OPO  AR271/23  HB-ATP   16C182Y  2/5   23DEC26'], ['', L_('', 25) + 'WEIGHT  DISTRIBUTION'],
      ['cpt', w('LOAD IN COMPARTMENTS', no('cpt', num(o.hold))) + '  1/' + no('cpt', num(o.h1)) + ' 4/' + no('cpt', num(o.h4))], ['pax', w('PASSENGER/CABIN BAG', no('pax', num(o.paxM))) + '  ' + (q.pax ? '.../../..' : o.ad + '/' + o.ch + '/' + o.inf + '  TTL ' + (o.pax + o.inf))],
      ['ttl', w('TOTAL TRAFFIC LOAD', no('pax', num(o.ttl + (d.ttl || 0))))], ['dow', w('DRY OPERATING WEIGHT', num(R.DOM.m))], ['zfw', w('ZERO FUEL WEIGHT ACTUAL', no('pax', num(o.zfw.m + (d.zfw || 0)))) + mx(R.LIM.MZFM, 'ZFW')],
      ['tof', w('TAKE OFF FUEL', num(o.tof))], ['tow', w('TAKE OFF WEIGHT  ACTUAL', no('pax', num(o.tow.m + (d.tow || 0)))) + mx(R.LIM.MTOM, 'TOW')], ['trip', w('TRIP FUEL', num(o.trip))], ['law', w('LANDING WEIGHT   ACTUAL', no('pax', num(o.law.m + (d.law || 0)))) + mx(R.LIM.MLM, 'LAW')],
      ['bal', 'BALANCE AND SEATING CONDITIONS'], ['idx', `DOI ${f1(R.DOI)}  LIZFW ${no('pax', f1(o.zfw.i))}  LITOW ${no('pax', f1(o.tow.i))}`], ['mac', `MACZFW ${no('pax', f1(o.zfw.p))}  MACTOW ${no('pax', f1(o.tow.p + (d.mac || 0)))}  MACLAW ${no('pax', f1(o.law.p))}`],
      ['zone', ZN.map((z, i) => z + no('pax', paxOf(L, i))).join('  ')], ['trim', `STAB TRIM ${no('pax', f1(o.trim))} UP`], ['und', L_('UNDERLOAD BEFORE LMC', 25) + R_(no('pax', num(o.under + (d.und || 0))), 6) + '  LMC TOTAL ' + (m.lmc ? (m.lmc.net > 0 ? '+' : m.lmc.net < 0 ? '-' : '') + num(Math.abs(m.lmc.net)) : '..... +/-')],
    ].map(([k, t]) => ({ k, t }));
  }
  const EXPL = {
    hdr: ['Header', 'Who made it, who accepts it, and the edition number. If a new sheet is issued, only the highest edition counts.'], flt: ['Flight', 'Route, flight, registration, cabin version (16 business, 182 economy) and crew (2 pilots, 5 cabin crew). Wrong registration or version means wrong DOW.'],
    cpt: ['Load in compartments', 'Baggage and cargo with their place. Here compartment 1 is the forward hold and 4 the aft hold.'], pax: ['Passengers', 'Adults / children / infants. The mass already includes the hand baggage. Infants on a lap have no mass of their own.'], ttl: ['Total traffic load', 'Compartments plus passengers.'],
    dow: ['Dry operating weight', 'Aircraft with crew and catering, without fuel and without traffic load. In exam language: DOM.'], zfw: ['Zero fuel weight', 'DOW plus total traffic load. In exam language: ZFM.'], tof: ['Take-off fuel', 'Fuel at brake release. Taxi fuel is already burned.'], tow: ['Take-off weight', 'ZFW plus take-off fuel. In exam language: TOM.'], trip: ['Trip fuel', 'Fuel burned from take-off to landing.'],
    law: ['Landing weight', 'TOW minus trip fuel. The letter L marks the maximum that limits this flight.'], bal: ['Balance', 'From here on it is about where the load sits, not how heavy it is.'], idx: ['Index', 'DOI is the index of the empty aircraft. Every load adds its own index. LIZFW and LITOW are the totals without and with fuel.'], mac: ['Centre of gravity', 'The CG in % MAC at zero fuel, take-off and landing. All three must be inside the envelope.'],
    zone: ['Seating', 'How many passengers sit in each cabin zone. The balance is only right if they really sit there.'], trim: ['Stabiliser trim', 'The take-off setting that belongs to MACTOW.'], und: ['Underload', 'How much traffic load could still be added before the first maximum is reached. The LMC total is entered beside it.'],
  };
  /* ---------- Vom Gate bis zur Unterschrift: 90 Sekunden für 45 Minuten ---------- */
  const FL = { T: 92, fuel: [5, 30], fwd: [8, 24], aft: [18, 48], brd: [14, 58], close: 60, print: 64, chk: 69, miss: 74, off: [76, 82], ent: 83, sign: 87 };
  const EVF = [[0, 'Planned load', 'Load control sends the loading instruction to the ramp. Fuel is ordered.', 'blue'], [FL.fwd[0], 'Forward hold first', 'Cargo goes in at the front. So the tail cannot get too heavy.', 'blue'], [FL.brd[0], 'Boarding', 'Every passenger changes mass and CG. Watch the numbers.', 'blue'], [FL.aft[0] + 6, 'Bags into the aft hold', '140 bags, each counted with 13 kg.', 'blue'], [FL.close, 'Gate closed', 'Check-in says 166 passengers and one infant.', 'amber'], [FL.print, 'Load sheet edition 01', 'All totals are now printed.', 'green'], [FL.chk, 'Check in the cockpit', 'Registration, fuel, ZFW, CG and trim. Does it look right?', 'blue'], [FL.miss, 'Two are missing', 'The headcount says 164. Two booked passengers are not on board.', 'red'], [FL.off[0], 'Their bags must go', 'Two bags are found in the aft hold and taken off.', 'amber'], [FL.ent, 'Last-minute change', 'Minus 2 passengers and 2 bags are written on the sheet.', 'blue'], [FL.sign, 'Accepted', 'The commander accepts the sheet. Doors close.', 'green']];
  const evAt = t => { let i = 0; while (i < EVF.length - 1 && t >= EVF[i + 1][0] - 1e-6) i++; return i; };
  const FLMC = [{ k: 'pax', z: 3, n: -2 }, { k: 'bag', z: 4, n: -2 }];
  // Sitzplätze: Reihenfolge des Boardings, gemischt aber reproduzierbar; die letzten zwei erscheinen nie
  const SEATL = []; R.ZONES.forEach((z, i) => z.list.forEach(q => SEATL.push({ z: i, r: q.r, X: q.X, y: q.z, n: SEATL.length })));
  const hash = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  // Belegung: je Zone die ersten n Plätze einer festen, gemischten Reihenfolge (nicht von vorne aufgefüllt)
  const ORD = [0, 1, 2, 3].map(z => SEATL.filter(q => q.z === z).map(q => q.n).sort((a, b) => hash(a) - hash(b)));
  const seatsOf = L => { const s = {}; for (let z = 0; z < 4; z++) for (let i = 0; i < Math.min(SEATS[z], paxOf(L, z)); i++) s[ORD[z][i]] = i < L.ch[z] ? 'c' : 'a'; return s; };
  // von vorne aufgefüllt (Sitzplan des falschen Musters)
  const front = n => { const s = {}; for (let i = 0; i < n; i++) s[i] = 'a'; return s; };
  const zonesOf = s => { const a = [0, 0, 0, 0]; for (const n in s) a[SEATL[n].z]++; return a; };
  const BRD = (() => { const s = seatsOf(PRE.typ), L = Object.keys(s).map(Number), gone = [ORD[3][24], ORD[3][25]], on = L.filter(n => !gone.includes(n)).sort((a, b) => (SEATL[a].z === 0 ? -1 : 0) - (SEATL[b].z === 0 ? -1 : 0) || hash(a + 500) - hash(b + 500)); return { list: on.map((n, i) => { const t0 = lerp(FL.brd[0], FL.brd[1] - 9, i / (on.length - 1)), d = SEATL[n].X - 5.3; return { n, k: s[n], t0, t1: t0 + 0.8 + d / 4.4 }; }), gone }; })();
  function flowL(t) {
    const p = PRE.typ, L = mk({ tof: p.tof * smooth(t, FL.fuel[0], FL.fuel[1]), trip: p.trip, inf: t > FL.brd[0] + 5 ? 1 : 0, c1: p.c1 * clamp((t - FL.fwd[0]) / (FL.fwd[1] - FL.fwd[0]), 0, 1), b4: Math.round(p.b4 * clamp((t - FL.aft[0]) / (FL.aft[1] - FL.aft[0]), 0, 1)) - Math.round(2 * clamp((t - FL.off[0]) / (FL.off[1] - FL.off[0]), 0, 1)) }), s = {};
    for (const b of BRD.list) if (t >= b.t1) { s[b.n] = b.k; L[b.k === 'c' ? 'ch' : 'ad'][SEATL[b.n].z]++; } return { L, s };
  }
  /* ---------- Fälle: was auf dem Blatt steht und was wirklich im Flugzeug ist ---------- */
  const CASES = (() => {
    const lu = mk({ ad: [36, 62, 33, 26], b4: 90, c4: 330, c1: 1500, tof: 8000, trip: 5000 }), lur = cp(lu); const lus = front(157); lur.ad = zonesOf(lus);
    const mi = mk({ ad: [25, 40, 20, 18], b4: 100, c4: 900, tof: 6000, trip: 3000 }), mir = cp(mi); mir.ad = [4, 25, 42, 32];
    const ms = mk({ ad: [30, 50, 26, 22], ch: [6, 16, 10, 6], b4: 140, c1: 1500, tof: 12000, trip: 8500 }), msr = cp(ms); msr.ad = ms.ad.map((n, i) => n + ms.ch[i]); msr.ch = [0, 0, 0, 0];
    const ho = mk({ ad: [30, 58, 38, 28], b1: 0, b4: 120, c1: 1500, c4: 0, tof: 9000, trip: 5500 }), hor = cp(ho); hor.c1 = 0; hor.c4 = 1500;
    return {
      seat: { n: 'Wrong seat map', s: 'Everybody sits too far forward', sheet: lu, real: lur, seats: lus, run: 'rot', ref: 'Pattern of the A321 at Luton, 16 January 2020' }, tip: { n: 'Wrong zones', s: 'The front is almost empty', sheet: mi, real: mir, run: 'tip', ref: 'Pattern of the A320 at Milan Malpensa, 17 August 2017' },
      miss: { n: '38 adults as children', s: 'The sheet is too light', sheet: ms, real: msr, run: 'norm', ref: 'Pattern of the 737-800 G-TAWG, 21 July 2020' }, hold: { n: 'Cargo in the wrong hold', s: 'Right mass, wrong place', sheet: ho, real: hor, run: 'norm', ref: 'Invented flight, common loading error' },
    };
  })();
  /* ---------- Startlauf: Nicken um das Hauptfahrwerk, vereinfacht. Kräfte in N, Winkel in rad ---------- */
  const TK = { hcg: 3.5, heng: 1.77, S: 122.6, Sh: 31, lh: 18.7, xAC: R.LEMAC + 0.25 * R.MAC, I: 5.4e6, tail: 9.7 * DEG, flex: 210e3, toga: 290e3, ke: 0.2, kt: 0.04 }, KT = 0.5144;
  // L Beladung, u: Trimmung vom Blatt, run: 'rot' | 'tip' | 'norm', vr kt
  function takeoff(L, u, run, vr) {
    const o = solve(L), m = o.tow.m, W0 = m * 9.81, d = R.ARM.main - o.tow.x, out = [], dt = 0.01; let v = 0, x = 0, th = 0, w = 0, h = 0, vz = 0, T = 0, e = 0, tR = null, toga = null, hit = null, lift = null, ab = null, air = false; const full = run === 'tip' ? TK.toga : TK.flex;
    for (let i = 0; i <= 5600; i++) {
      const t = i * dt; if (i % 5 === 0) out.push({ t, v: v / KT, x, th: th / DEG, h, e, T: T / TK.toga, toga: toga !== null && t >= toga, ab: ab !== null, hit: hit !== null });
      if (tR === null && v >= vr * KT && ab === null) tR = t; if (hit !== null && ab === null && t > hit + 0.9) ab = t;
      if (run === 'rot' && tR !== null && toga === null && t > tR + 3.2 && th < 1.5 * DEG) toga = t;
      const Tt = ab !== null ? 0 : t < 1 ? 0.2 * full : toga !== null ? TK.toga : full; T += clamp(Tt - T, -9e4 * dt * (ab !== null ? 2.4 : 1), 6.2e4 * dt * (toga !== null ? 1.2 : 1));
      const q = 0.6125 * v * v, CL = 0.72 + 5.4 * th, LW = q * TK.S * CL, D = q * TK.S * (0.05 + 0.045 * CL * CL), N = Math.max(0, W0 - LW);
      const br = ab !== null && v > 0.2 ? 0.32 * N : 0, a = (T - D - 0.015 * N * (v > 0.05 ? 1 : 0) - br) / m; v = Math.max(0, v + a * dt); x += v * dt;
      let cmd = 0; if (ab !== null) cmd = 0; else if (air) cmd = clamp((11 * DEG - th) * 3 - w * 6, -0.6, 0.8); else if (tR !== null) cmd = clamp(0.42 + ((th < 7 * DEG ? 3 : 1.2) * DEG - w) * 12 + (t - tR > 1.2 && w < 0.8 * DEG && th < 5 * DEG ? 0.4 : 0), run === 'rot' ? 0 : -0.5, 1); e += clamp(cmd - e, -1.6 * dt, 1.1 * dt);
      const Mt = q * TK.Sh * TK.lh * (TK.kt * u + TK.ke * e - 1.9 * th), g = air ? 0 : 1, M = T * (TK.hcg - TK.heng) * g - (ab !== null ? br * TK.hcg : 0) - W0 * d * g + LW * (R.ARM.main - TK.xAC) * g - q * TK.S * R.MAC * 0.13 * g + (air ? q * TK.Sh * TK.lh * (0.5 * e - 0.5 * (th - 11 * DEG)) : Mt) - w * (air ? 9e6 : 4.2e6);
      w += M / TK.I * dt; th += w * dt; if (th <= 0) { th = 0; w = Math.max(0, w); } if (!air && th >= TK.tail) { th = TK.tail; w = Math.min(0, w); if (hit === null) hit = t; }
      if (!air && LW > W0 && ab === null) { air = true; lift = t; } if (air) { vz += ((LW * Math.cos(th) - W0) / m - vz * 0.35) * dt; vz = Math.max(vz, 0); h += vz * dt; }
      if (ab !== null && v <= 0.3 && t > ab + 4 || h > 60) { for (let k = 0; k < 40; k++) { const z = out[out.length - 1]; out.push(Object.assign({}, z, { t: z.t + 0.05, x: z.x + z.v * KT * 0.05, h: z.h + vz * 0.05 })); } break; }
    }
    return { P: out, T: out[out.length - 1].t, vr, tR, toga, hit, lift, ab, o, u };
  }
  const vrOf = L => Math.round(Math.sqrt(solve(L).tow.m * 9.81 / (0.6125 * TK.S * 1.55)) / KT), RUN = {}; function runOf(id, real) { const k = id + (real ? 1 : 0); if (!RUN[k]) { const c = CASES[id]; RUN[k] = takeoff(real ? c.real : c.sheet, solve(c.sheet).trim, real ? c.run : 'norm', vrOf(c.sheet)); } return RUN[k]; }
  const runAt = (r, t) => { const i = clamp(t / 0.05, 0, r.P.length - 1.001), j = Math.floor(i), u = i - j, a = r.P[j], b = r.P[Math.min(j + 1, r.P.length - 1)], o = Object.assign({}, a); for (const k of ['v', 'x', 'th', 'h', 'e', 'T']) o[k] = lerp(a[k], b[k], u); return o; };
  /* ---------- Übung: zehn Arten von Aufgaben mit neuen Zahlen ---------- */
  const KIND = ['Zero fuel weight', 'Which maximum limits?', 'Underload', 'Corrected take-off weight', 'Index of a change', 'New CG', 'What do you do?', 'No-show with bags', 'How many more?', 'Find the mistake'];
  function task(k, rnd) {
    const ri = (a, b, s) => a + Math.round(rnd() * (b - a) / (s || 1)) * (s || 1), sp = (n, w) => { const f = w || [0.2, 0.42, 0.22, 0.16], a = f.map((q, i) => Math.min(SEATS[i], Math.floor(n * q))); let r = n - sum(a); for (let i = 1; r > 0; i = (i + 1) % 4) if (a[i] < SEATS[i]) { a[i]++; r--; } return a; };
    let L, ops = [], q, ans, wr, wh, u = ' kg', err = null;
    const gen = big => { for (let i = 0; i < 300; i++) { const l = mk({ ad: sp(big ? ri(182, 192) : ri(120, 175)), b4: ri(90, 150, 5), c1: ri(big ? 2600 : 900, big ? 3900 : 2200, 100), c4: big ? ri(1000, 2500, 100) : 0, tof: big ? ri(12000, 16000, 100) : ri(8000, 11000, 100) }); l.trip = l.tof - ri(3000, 4300, 100); if (solve(l).ok) return l; } return cp(PRE.typ); };
    const Z = () => ri(0, 3), pick = a => a[Math.floor(rnd() * a.length)];
    if (k === 0) { L = gen(); const o = solve(L); q = `DOW 50,100 kg. ${o.ad} adults at 84 kg, ${fmt(o.hold)} kg in the compartments, take-off fuel ${fmt(L.tof)} kg. What is the zero fuel weight?`; ans = o.zfw.m; wr = [o.tow.m, o.zfw.m - o.hold, o.zfw.m - 50100]; wh = `Traffic load = ${o.ad} × 84 + ${fmt(o.hold)} = ${fmt(o.ttl)} kg. Plus DOW 50,100 = ${fmt(ans)} kg. Fuel is not part of it.`; }
    if (k === 1) { L = gen(true); let o = solve(L); const w = pick(['ZFW', 'LAW']); for (let i = 0; i < 200 && (o.by !== w || Math.abs(o.lims[0][1] - o.lims[2][1]) < 300); i++) { L = gen(true); if (w === 'ZFW') L.trip = L.tof - ri(3000, 3400, 100); else L.trip = L.tof - ri(3900, 4800, 100); o = solve(L); if (!o.ok) o = { by: '', lims: [[0, 0], 0, [0, 0]] }; } o = solve(L); q = `Take-off fuel ${fmt(L.tof)} kg, trip fuel ${fmt(L.trip)} kg. Maximums: ZFW 75,600, TOW 93,500, LAW 79,200 kg. Which one limits this flight?`; ans = { ZFW: 'Zero fuel weight', TOW: 'Take-off weight', LAW: 'Landing weight' }[o.by]; wr = ['Zero fuel weight', 'Take-off weight', 'Landing weight', 'None of them'].filter(x => x !== ans); u = ''; wh = `Turn each into a take-off weight: 75,600 + ${fmt(L.tof)} = ${fmt(o.lims[0][1])}, 93,500, 79,200 + ${fmt(L.trip)} = ${fmt(o.lims[2][1])}. The lowest wins.`; }
    if (k === 2) { L = gen(true); const o = solve(L); q = `ZFW ${fmt(o.zfw.m)}, take-off fuel ${fmt(L.tof)}, trip fuel ${fmt(L.trip)} kg. Maximums: ZFW 75,600, TOW 93,500, LAW 79,200 kg. What is the underload?`; ans = o.under; const v = o.lims.map(x => x[1] - o.tow.m).filter(x => Math.abs(x - ans) > 1); wr = v.concat([ans + 500, ans + 840, ans + 1200]).slice(0, 3); wh = `Lowest allowed TOW is ${fmt(o.allowed)} kg, the actual TOW is ${fmt(o.tow.m)} kg. The difference is ${fmt(ans)} kg.`; }
    if (k === 3) { L = gen(); const n = ri(2, 5), b = ri(1, 4), s = pick([1, -1]); ops = [{ k: 'pax', z: 3, n: s * n }, { k: 'bag', z: 4, n: s * b }]; const a = solve(L), o = lmc(L, ops); q = `The sheet says TOW ${fmt(a.tow.m)} kg. LMC: ${s > 0 ? 'plus' : 'minus'} ${n} adults and ${s > 0 ? 'plus' : 'minus'} ${b} bag${b > 1 ? 's' : ''} (84 and 13 kg). What is the corrected TOW?`; ans = o.b.tow.m; wr = [a.tow.m - o.net, a.tow.m + s * n * AD, a.tow.m + s * n * 97 + s * 13 * (b === n ? 2 : 0)].map((x, i) => x === ans ? x + 26 * (i + 1) : x); wh = `${n} × 84 + ${b} × 13 = ${fmt(Math.abs(o.net))} kg. ${fmt(a.tow.m)} ${s > 0 ? '+' : '−'} ${fmt(Math.abs(o.net))} = ${fmt(ans)} kg.`; }
    if (k === 4) { L = gen(); const z = pick([0, 2, 3]), n = ri(2, 5), X = Math.round(R.ZONES[z].x * 10) / 10, m = n * AD; ops = [{ k: 'pax', z, n }]; q = `Index = (arm − 20.5 m) × mass ÷ 1,000. ${n} adults (84 kg each) join zone ${ZN[z]}, arm ${X.toFixed(1)} m. Which index do they add?`; ans = (X - 20.5) * m / 1000; wr = [-ans, X * m / 1000, ans / n].map(x => (x > 0 ? '+' : '−') + f1(Math.abs(x))); wh = `(${X.toFixed(1)} − 20.5) × ${m} ÷ 1,000 = ${f1(ans).replace('-', '−')}. ${ans < 0 ? 'Ahead of the reference the index is negative.' : 'Behind the reference the index is positive.'}`; ans = (ans > 0 ? '+' : '−') + f1(Math.abs(ans)); u = ''; }
    if (k === 5) { L = gen(); const n = ri(3, 5), z = pick([0, 3]); ops = [{ k: 'pax', z, n }]; const o = lmc(L, ops), dn = o.b.tow.p < o.a.tow.p; q = `Printed MACTOW ${f1(o.a.tow.p)} %. ${n} more adults sit in zone ${ZN[z]}, the ${z ? 'last' : 'first'} rows. What happens to the CG and the trim?`; const A = ['CG forward, more nose-up trim', 'CG aft, less nose-up trim', 'CG forward, less nose-up trim', 'CG aft, more nose-up trim']; ans = A[dn ? 0 : 1]; wr = A.filter(x => x !== ans); u = ''; wh = `The new MACTOW is ${f1(o.b.tow.p)} %, the trim goes from ${f1(o.a.trim)} to ${f1(o.b.trim)} units. ${dn ? 'A forward CG needs more nose-up trim.' : 'An aft CG needs less nose-up trim.'}`; }
    if (k === 6) { const c = ri(0, 3); if (c === 3) { L = cp(PRE.full); ops = [{ k: 'pax', z: 2, n: -1 }, { k: 'c1', n: 460 + ri(0, 3, 1) * 10 + 84 }]; if (lmc(L, ops).v !== 'no') ops = [{ k: 'c1', n: 600 }]; } else { L = gen(); ops = [[{ k: 'pax', z: Z(), n: -ri(1, 4) }, { k: 'bag', z: 4, n: -ri(1, 4) }], [{ k: 'pax', z: 1, n: -ri(6, 11) }], [{ k: 'fuel', n: ri(400, 900, 100) }]][c]; } const o = lmc(L, ops), n = { pax: 'passengers', bag: 'bags in compartment 4', c1: 'kg cargo in compartment 1', fuel: 'kg fuel' }; q = `Printed underload ${fmt(o.a.under)} kg. The change: ${o.ops.map(x => sgn(x.n) + ' ' + (x.n === -1 && x.k === 'pax' ? 'passenger' : x.n === -1 && x.k === 'bag' ? 'bag in compartment 4' : n[x.k])).join(', ')}. This operator allows 5 passengers and 500 kg of hold load as an LMC. What do you do?`; const A = { lmc: 'Enter it as an LMC', new: 'Ask for a new load sheet', no: 'Do not accept it, a limit is broken' }; ans = A[o.v]; wr = Object.values(A).filter(x => x !== ans).concat('Nothing, it is too small'); u = ''; wh = o.v === 'no' ? why(o.b) + '. Load must come off first.' : o.v === 'new' ? 'Reason: ' + o.over.join(', ') + '.' : 'Within both limits, and all masses and the CG stay inside.'; }
    if (k === 7) { L = gen(); const n = ri(2, 5), b = ri(n, 2 * n - 1); ops = [{ k: 'pax', z: 1, n: -n }, { k: 'bag', z: 4, n: -b }]; q = `${n} passengers do not show up. They checked in ${b} bags together. By how much does the traffic load fall (84 kg and 13 kg)?`; ans = n * AD + b * BAG; wr = [n * AD, n * (AD + BAG), n * AD + b * 15].map((x, i) => x === ans ? x + 13 * (i + 1) : x); wh = `${n} × 84 + ${b} × 13 = ${fmt(ans)} kg. The bags may not fly without their owners, so they come off too.`; }
    if (k === 8) { L = gen(true); const o = solve(L); let n = Math.floor(o.under / 97); if (n < 2 || n > 30) { L = cp(PRE.full); } const o2 = solve(L); n = Math.floor(o2.under / 97); q = `The underload is ${fmt(o2.under)} kg. Each extra passenger brings 84 kg and one bag of 13 kg. How many could the masses still allow?`; ans = n; wr = [n + 1, Math.floor(o2.under / 84) + (Math.floor(o2.under / 84) <= n + 1 ? 2 : 0), Math.max(0, n - 1)]; u = ''; wh = `${fmt(o2.under)} ÷ 97 = ${(o2.under / 97).toFixed(2)}. Always round down: ${n}. Seats, CG and LMC limits must be checked too.`; }
    if (k === 9) { L = gen(); const w = pick(['ttl', 'zfw', 'tow', 'law']), v = pick([-1000, 1000, 900, -900]), N = { ttl: 'Total traffic load', zfw: 'Zero fuel weight', tow: 'Take-off weight', law: 'Landing weight' }; err = { [w]: v }; const o = solve(L); q = 'One total on this load sheet is wrong. Add it up. Which one?'; ans = N[w]; wr = Object.keys(N).filter(x => x !== w).map(x => N[x]); u = ''; wh = `The sheet says ${fmt((w === 'ttl' ? o.ttl : o[w].m) + v)} kg, but it must be ${fmt(w === 'ttl' ? o.ttl : o[w].m)} kg.`; }
    const F = x => typeof x === 'number' ? fmt(x) + u : x; ans = F(ans); const seen = new Set([ans]), W2 = []; for (let x of wr) { let y = F(x), g = 0; while (seen.has(y) && typeof x === 'number' && g++ < 20) { x += u ? 84 : 1; y = F(x); } if (!seen.has(y)) { seen.add(y); W2.push(y); } }
    const a = W2.slice(0, 3); const c = Math.floor(rnd() * (a.length + 1)); a.splice(c, 0, ans); return { k, n: KIND[k], q, a, c, w: wh, L, ops, err };
  }
  return { R, DEG, clamp, lerp, smooth, AD, CH, BAG, ZN, SEATS, SEATL, ORD, PRE, mk, cp, fmt, f1, sgn, sum, solve, why, LIMC, apply, norm, lmc, VERD, opM, opI, W, lines, EXPL, FL, EVF, evAt, FLMC, BRD, seatsOf, front, zonesOf, flowL, CASES, takeoff, vrOf, runOf, runAt, TK, KIND, task, paxOf, hold1, hold4 };
})(typeof R !== 'undefined' ? R : require('../../../beladung/src/js/05-rechnen.js'));
if (typeof module !== 'undefined') module.exports = LS;
