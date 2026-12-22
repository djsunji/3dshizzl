// Rechenkern (auch mit node prüfbar): Ladeeinheiten, Frachtraum, Bodenlast, Zurrgurte, Rechenaufgaben.
// Masse in kg, Längen in m. «Länge» heisst immer längs im Flugzeug, «Breite» quer dazu.
const CL = (function () {
  const DEG = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  /* ---------- Ladeeinheiten (ULD) ----------
     l Grundfläche längs, w quer (je Stück), n Stück nebeneinander, h Höhe, wo Breite oben, mgw höchste Gesamtmasse, tare Leermasse, vol Volumen */
  const ULD = {
    ake: { n: 'LD3', c: 'AKE', s: 'half-width container', l: 1.534, w: 1.562, wo: 2.007, h: 1.626, n2: 2, mgw: 1588, tare: 82, vol: 4.5, ty: 1300 },
    alf: { n: 'LD6', c: 'ALF', s: 'full-width container', l: 1.534, w: 3.175, wo: 4.064, h: 1.626, n2: 1, mgw: 3175, tare: 230, vol: 8.9, ty: 2500 },
    pag: { n: '88 × 125 in pallet', c: 'PAG', s: 'pallet with net', l: 2.235, w: 3.175, wo: 3.175, h: 1.6, n2: 1, mgw: 4626, tare: 105, vol: 10.5, ty: 3400 },
    pmc: { n: '96 × 125 in pallet', c: 'PMC', s: 'pallet with net', l: 2.438, w: 3.175, wo: 3.175, h: 1.6, n2: 1, mgw: 5102, tare: 120, vol: 11.5, ty: 3800 },
  };
  /* Grenzen des Frachtraums. Bodenlast 732 kg/m² = 68 kg/ft² = 150 lb/ft², Streckenlast 2100 kg/m als Lehrwert */
  const LIM = { area: 732, run: 2100, fwd: 40820, len: 20.4 };
  const DOOR = { w: 2.69, h: 1.70 };
  /* ---------- Bodenlast ---------- */
  const PLK = { none: { n: 'No planks', dl: 0, dw: 0 }, along: { n: 'Planks along', dl: 1.2, dw: 0 }, across: { n: 'Planks across', dl: 0, dw: 1.2 }, both: { n: 'Planks both ways', dl: 1.2, dw: 1.2 } };
  const PLKG = 25;                                  // kg je m² Bohlenlage
  function floor(p) {
    const L = p.turn ? p.w : p.l, W = p.turn ? p.l : p.w, k = PLK[p.plk || 'none'], cl = L + k.dl, cw = W + k.dw, has = k.dl || k.dw, pm = has ? Math.round(PLKG * cl * cw) : 0, m = p.m + pm, a = cl * cw;
    const area = m / a, run = m / cl;
    return { L, W, cl, cw, a, m, pm, area, run, okA: area <= LIM.area, okR: run <= LIM.run, ok: area <= LIM.area && run <= LIM.run };
  }
  const minArea = (m, lim) => m / (lim || LIM.area), maxMass = (l, w, lim) => l * w * (lim || LIM.area), minLen = m => m / LIM.run;
  /* ---------- Frachtraum: Reihen von hinten nach vorn, { k, m Masse der ganzen Reihe } oder { k: 'gap', len } ---------- */
  function row(r) {
    if (r.k === 'gap') return { gap: 1, l: r.len, m: 0 };
    const u = ULD[r.k], each = r.m / u.n2, run = r.m / u.l, area = each / (u.l * u.w);
    return { l: u.l, m: r.m, each, run, area, okM: each <= u.mgw + 1e-6, okR: run <= LIM.run, okA: area <= LIM.area, pay: r.m - u.n2 * u.tare };
  }
  function hold(rows) {
    let x = LIM.len, m = 0, mx = 0, ok = true; const L = [];   // x: Abstand von der Vorderwand
    rows.forEach((r, i) => { const q = row(r); x -= q.l; L.push(Object.assign({ i, k: r.k, x0: x, x1: x + q.l, xc: x + q.l / 2 }, q)); m += q.m; mx += q.m * (x + q.l / 2); if (!q.gap && !(q.okM && q.okR && q.okA)) ok = false; });
    const okL = x >= -1e-6, okC = m <= LIM.fwd; return { L, m, free: x, xc: m ? mx / m : 0, okL, okC, okU: ok, ok: ok && okL && okC, worst: L.reduce((a, q) => q.run > a ? q.run : a, 0) };
  }
  const canAdd = (rows, k) => hold(rows).free >= ULD[k].l - 1e-6;
  const rep = (k, n, m) => Array.from({ length: n }, () => ({ k, m }));
  const PLAN = {
    mix: { n: 'Mixed load', s: 'Pallets and containers', rows: [...rep('pmc', 1, 4300), ...rep('pmc', 1, 3600), ...rep('pmc', 1, 4700), ...rep('ake', 1, 2300), ...rep('ake', 1, 2650), ...rep('alf', 1, 2500), ...rep('ake', 1, 1900), ...rep('pag', 1, 3500)] },
    ld3: { n: 'All LD3', s: '26 containers', rows: rep('ake', 13, 2500) },
    full: { n: 'All LD3 at maximum', s: '26 × 1,588 kg', rows: rep('ake', 13, 3176) },
    over: { n: 'One pallet too heavy', s: 'Can you see which?', rows: [...rep('pmc', 1, 3900), ...rep('pmc', 1, 5650), ...rep('pmc', 1, 3300), ...rep('ake', 1, 2400), ...rep('ake', 1, 2700), ...rep('pag', 1, 3700)] },
    gap: { n: 'A gap in the row', s: 'What if a lock is open?', rows: [...rep('pmc', 1, 4200), { k: 'gap', len: 4.6 }, ...rep('pmc', 1, 4400), ...rep('ake', 1, 2600), ...rep('ake', 1, 2300)] },
  };
  // Reihenfolge beim Beladen: am weitesten von der Tür zuerst, die Reihen in der Tür zuletzt
  const DOORX = 2.86;                               // Türmitte, Abstand von der Vorderwand
  const order = rows => hold(rows).L.filter(q => !q.gap).sort((a, b) => Math.abs(b.xc - DOORX) - Math.abs(a.xc - DOORX) || b.xc - a.xc).map(q => q.i);
  // Rutschen: offene Sperren, die Reihen vor der Lücke rollen nach hinten. Gibt den Weg nach u (0..1) und das Moment
  function slide(rows) { const L = hold(rows).L; let s = 0; const d = L.map(q => { if (q.gap) { s += q.l; return 0; } return s; }); return { d, mom: L.reduce((a, q, i) => a + q.m * d[i], 0) }; }
  /* ---------- Volumen oder Masse ---------- */
  function fill(k, rho) { const u = ULD[k], pay = u.mgw - u.tare, byVol = rho * u.vol, m = Math.min(pay, byVol); return { pay, m, f: m / byVol, cube: byVol <= pay, rhoX: pay / u.vol, gross: m + u.tare }; }
  /* ---------- Zurren ---------- Gurt 5000 lb = 2268 kg. Lastvielfache: Lehrwerte im Unterflurraum, 9 g nach CS 25.561 */
  const STRAP = 2268, WHERE = {
    low: { n: 'Lower hold', s: 'below the cabin floor', g: { fwd: 1.5, aft: 1.5, side: 1.5, up: 3 } },
    main: { n: 'Main deck, no barrier', s: 'people in front of the load', g: { fwd: 9, aft: 1.5, side: 1.5, up: 3 } },
  }, DIR = { fwd: 'Forward', aft: 'Aft', side: 'Sideways', up: 'Up' };
  // n Gurte auf jeder der vier Seiten, Winkel ang (°) zwischen Gurt und Boden
  function tie(p) {
    const c = Math.cos(p.ang * DEG), s = Math.sin(p.ang * DEG), g = WHERE[p.where].g, o = { dir: {}, ok: true };
    for (const d in DIR) { const have = d === 'up' ? 4 * p.n * STRAP * s : p.n * STRAP * c, need = g[d] * p.tm, ok = have + 1e-6 >= need; o.dir[d] = { have, need, ok, r: need / have, gmax: have / p.tm }; if (!ok) o.ok = false; }
    return o;
  }
  const straps = (m, g, ang) => Math.ceil(g * m / (STRAP * Math.cos(ang * DEG)) - 1e-9);
  // Versuch: Beschleunigung steigt bis g, dann reisst der Gurt oder hält. Weg der Kiste in m, gerafft
  const TT = 6;
  const accel = (p, t) => WHERE[p.where].g[p.dir] * smooth(t, 0.6, 3.2) * (1 - smooth(t, 4.6, 5.6));
  function breakT(p) { const q = tie(p).dir[p.dir]; if (q.ok) return null; for (let t = 0; t <= TT; t += 0.01) if (accel(p, t) > q.gmax) return t; return null; }
  function shift(p, t) { const b = breakT(p); if (b === null || t <= b) return 0; const u = t - b; return p.dir === 'up' ? Math.max(0, 1.5 * u * 0.9 - 0.62 * u * u) : Math.min(1.75, 0.55 * u * u); }

  /* ---------- Rechenaufgaben: r() liefert 0..1 ---------- */
  const f0 = v => Math.round(v).toLocaleString('en-US'), f1 = v => v.toFixed(1), f2 = v => v.toFixed(2), pick = (r, a) => a[Math.min(a.length - 1, Math.floor(r() * a.length))];
  const TASKS = {
    area: r => { const m = pick(r, [600, 750, 900, 1200, 1500]), l = pick(r, [0.8, 1.0, 1.2, 1.5]), w = pick(r, [0.6, 0.9, 1.1]), v = m / (l * w); return { t: 'Area load', q: `A crate has a mass of ${f0(m)} kg. Its base is ${f1(l)} m × ${f1(w)} m. What is the area load on the floor?`, v: [v, m / l, m / w, v / 2], u: ' kg/m²', f: f0, why: `Area = ${f1(l)} × ${f1(w)} = ${f2(l * w)} m². Load = ${f0(m)} ÷ ${f2(l * w)} = <b>${f0(v)} kg/m²</b>.`, set: { mode: 'floor', m, l, w } }; },
    run: r => { const m = pick(r, [1200, 1600, 1800, 2400]), l = pick(r, [0.8, 1.2, 1.6, 2.0]), w = pick(r, [0.7, 0.9, 1.1]), v = m / l; return { t: 'Running load', q: `A machine of ${f0(m)} kg stands on a base ${f1(l)} m long (along the hold) and ${f1(w)} m wide. What is the running load?`, v: [v, m / w, m / (l * w), m * l], u: ' kg/m', f: f0, why: `Only the length along the hold counts: ${f0(m)} ÷ ${f1(l)} = <b>${f0(v)} kg/m</b>.`, set: { mode: 'floor', m, l, w } }; },
    min: r => { const m = pick(r, [850, 1100, 1400, 1900, 2300]), lim = pick(r, [400, 500, 600, 732]), v = m / lim; return { t: 'Contact area', q: `The floor may carry ${lim} kg/m². What is the smallest contact area for a load of ${f0(m)} kg?`, v: [v, lim / m, v / 2, v * 1.5], u: ' m²', f: f2, why: `Area = mass ÷ limit = ${f0(m)} ÷ ${lim} = <b>${f2(v)} m²</b>. Round up, never down.`, set: { mode: 'floor', m, l: Math.max(0.6, Math.min(2.4, +Math.sqrt(v).toFixed(1))), w: Math.max(0.6, Math.min(2, +Math.sqrt(v).toFixed(1))) } }; },
    max: r => { const l = pick(r, [1.2, 1.5, 2.0, 2.4]), w = pick(r, [0.8, 1.0, 1.5]), lim = pick(r, [450, 600, 732]), v = l * w * lim; return { t: 'Greatest mass', q: `A container stands on a base of ${f1(l)} m × ${f1(w)} m. The floor limit is ${lim} kg/m². What may it weigh at most, with its contents?`, v: [v, l * lim, v / 2, lim / (l * w)], u: ' kg', f: f0, why: `Area ${f2(l * w)} m² × ${lim} kg/m² = <b>${f0(v)} kg</b> gross.`, set: { mode: 'floor', m: Math.round(v / 50) * 50, l, w } }; },
    turn: r => { const m = pick(r, [1500, 1800, 2200, 2600]), a = pick(r, [2.0, 2.4, 2.8]), b = pick(r, [0.8, 1.0, 1.2]), v = m / a; return { t: 'Best way round', q: `A case of ${f0(m)} kg has a base of ${f1(a)} m × ${f1(b)} m. You may turn it. What is the lowest running load you can get?`, v: [v, m / b, m / (a * b), m / (a + b)], u: ' kg/m', f: f0, why: `Put the long side along the hold: ${f0(m)} ÷ ${f1(a)} = <b>${f0(v)} kg/m</b>. The area load is the same both ways.`, set: { mode: 'floor', m, l: b, w: a } }; },
    len: r => { const m = pick(r, [2700, 3150, 3600, 4200]), v = m / LIM.run; return { t: 'Length needed', q: `The running load limit is ${f0(LIM.run)} kg/m. Over what length along the hold must ${f0(m)} kg be spread at least?`, v: [v, LIM.run / m, v * 1.5, v / 2], u: ' m', f: f2, why: `${f0(m)} ÷ ${f0(LIM.run)} = <b>${f2(v)} m</b>.`, set: { mode: 'floor', m, l: 0.9, w: 1.6 } }; },
    ft: r => { const lim = pick(r, [60, 68, 75]), a = pick(r, [3, 4, 5]), b = pick(r, [2, 2.5, 4]), v = lim * a * b; return { t: 'Square feet', q: `The limit is ${lim} kg per square foot. A box stands on a base of ${a} ft × ${b} ft. What is its greatest mass?`, v: [v, v * 0.0929, v / 2, v * 0.3048], u: ' kg', f: f0, why: `${a} × ${b} = ${a * b} ft², times ${lim} = <b>${f0(v)} kg</b>. No conversion needed when both use feet.`, set: { mode: 'floor', m: Math.round(v / 50) * 50, l: +(a * 0.3048).toFixed(1), w: +(b * 0.3048).toFixed(1) } }; },
    tie: r => { const m = pick(r, [600, 800, 1000, 1200]), ang = pick(r, [30, 45]), main = r() < 0.5, g = main ? 9 : 1.5, v = straps(m, g, ang), alt = [v + 1, v + 2, Math.max(1, v - 1), v + 3, v + 4].filter((x, i, a) => x !== v && a.indexOf(x) === i).slice(0, 3); return { t: 'Straps', q: `A ${f0(m)} kg crate must be held against ${g} g forward. Each strap is rated ${f0(STRAP)} kg and makes ${ang}° with the floor. How many straps must pull aft?`, v: [v, ...alt], u: '', f: f0, why: `Needed: ${g} × ${f0(m)} = ${f0(g * m)} kg. One strap holds ${f0(STRAP)} × cos ${ang}° = ${f0(STRAP * Math.cos(ang * DEG))} kg forward. ${f0(g * m)} ÷ ${f0(STRAP * Math.cos(ang * DEG))} = ${f2(g * m / (STRAP * Math.cos(ang * DEG)))}, so <b>${v}</b>.`, set: { mode: 'tie', tm: m, ang, where: main ? 'main' : 'low', n: Math.min(8, v), dir: 'fwd' } }; },
    pay: r => { const k = pick(r, ['ake', 'alf', 'pag', 'pmc']), u = ULD[k], v = u.mgw - u.tare; return { t: 'Payload of a ULD', q: `${u.c}: maximum gross mass ${f0(u.mgw)} kg, tare ${u.tare} kg. How much cargo may go on it?`, v: [v, u.mgw, u.mgw + u.tare, v - u.tare], u: ' kg', f: f0, why: `Gross minus tare: ${f0(u.mgw)} − ${u.tare} = <b>${f0(v)} kg</b>. The tare includes the net on a pallet.`, set: { mode: 'uld', uld: k } }; },
    comp: r => { const n = pick(r, [6, 7]), m = pick(r, [4500, 4700, 4900]), v = LIM.fwd - n * m; return { t: 'Hold limit', q: `The forward hold may carry ${f0(LIM.fwd)} kg. ${n} pallets of ${f0(m)} kg are on board. How much more may the hold take?`, v: [v, LIM.fwd - (n - 1) * m, LIM.run * 2.438, v / 2], u: ' kg', f: f0, why: `${n} × ${f0(m)} = ${f0(n * m)} kg. ${f0(LIM.fwd)} − ${f0(n * m)} = <b>${f0(v)} kg</b>. Each piece must still meet the limits of its position.`, set: { mode: 'hold', rows: rep('pmc', n, m) } }; },
  };
  function task(k, r) { const o = TASKS[k](r), a = []; o.v.forEach(v => { let s = o.f(v) + o.u, i = 0; while (a.includes(s) && i++ < 9) s = o.f(v * (1 + 0.13 * i)) + o.u; a.push(s); }); return Object.assign(o, { k, a, c: 0 }); }
  return { DEG, clamp, lerp, smooth, ULD, LIM, DOOR, DOORX, PLK, PLKG, floor, minArea, maxMass, minLen, row, hold, canAdd, rep, PLAN, order, slide, fill, STRAP, WHERE, DIR, tie, straps, TT, accel, breakT, shift, TASKS, task };
})();
if (typeof module !== 'undefined') module.exports = CL;
