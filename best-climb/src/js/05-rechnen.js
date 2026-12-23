// Rechnungen ohne Bild: Schub, Widerstand, Steigwinkel und Steigrate einer Cessna 172S und eines A321neo, daraus VX und VY, Gipfelhöhen,
// Startflug mit Beschleunigen, Steigflug, Handflug und Übungsfragen. Fahrt in kt IAS, sonst m, m/s, kg. Auch mit node prüfbar:
// node best-climb/src/pruefen.js
// Kräfte sind auf das Gewicht bei höchster Masse bezogen: D = k·v² + h·(m/M)²/v² (v = IAS in m/s), Schub T = A − B·v.
// Cessna 172S: VX 62 kt (Meereshöhe) bis 67 kt (10,000 ft) und VY 74 bis 72 kt aus dem Handbuch; A und B sind für jede Höhe so
// bestimmt, dass die Kurve genau dort ihren besten Winkel und ihre beste Rate hat (730 ft/min auf Meereshöhe, Dienstgipfel um 14,000 ft).
const CL = (function () {
  const FT = 0.3048, KT = 0.514444, G = 9.80665, SCR = 50 * FT, LB = 0.45359237;
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, sst = (x, a, b) => { const u = clampN((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const sigma = (pa, oat) => Math.pow(1 - 6.8756e-6 * pa, 5.2559) * 288.15 / (oat + 273.15);
  const isaT = pa => 15 - 1.98 * pa / 1000;
  const densAlt = (pa, oat) => { const s = sigma(pa, oat); return (1 - Math.pow(s, 1 / 4.2559)) / 6.8756e-6; };
  const sigH = h => Math.pow(1 - 6.8756e-6 * Math.min(h, 36089), 4.2559) * (h > 36089 ? Math.exp(-(h - 36089) / 20806) : 1);
  /* ---------- Flugzeuge ---------- */
  const AC = {
    c172: { n: 'Cessna 172S', M: 2550 * LB, lo: 907, k: 3.93e-5, h: 81.7, vs: 48, v0: 45, v1: 110, len: 8.3, flapK: { 0: 1, 10: 1.16, 30: 2.2 }, flapS: { 0: 1, 10: 0.94, 30: 0.84 },
      thrust(da) { const h = clampN(da, -4000, 17000) / 1000, x = (62 + 0.5 * h) * KT, y = (74 - 0.2 * h) * KT, B = 2 * this.h / x ** 3 - 2 * this.k * x; return { A: 2 * B * y + 3 * this.k * y * y - this.h / (y * y), B }; } },
    a321: { n: 'Airbus A321neo', M: 75000, lo: 60000, k: 2.38e-6, h: 324, vs: 158, v0: 170, v1: 345, len: 44.5, flapK: { 0: 1 }, flapS: { 0: 1 },
      thrust(da) { return { A: 0.16 * Math.pow(sigH(da) / sigH(10000), 0.85), B: 0 }; } },
  };
  const DEF = { ac: 'c172', m: 1157, pa: 0, oat: 15, wind: 0, flap: 0, len: 600, surf: 'paved', slope: 0, stop: 0, clear: 0, short: false, obx: 1000, obh: 40, ob: false };
  const defaults = () => ({ ...DEF });
  const aOf = c => AC[c.ac] || AC.c172, flapOf = c => c.ac === 'a321' ? 0 : c.flap || 0;
  function env(c) { const A = aOf(c), s = sigma(c.pa, c.oat), da = densAlt(c.pa, c.oat), t = A.thrust(da), f = flapOf(c), r = c.m / A.M; return { A, s, sq: Math.sqrt(s), da, tA: t.A, tB: t.B, k: A.k * A.flapK[f], h: A.h * r * r, r, vs: A.vs * A.flapS[f] * Math.sqrt(r) }; }
  // Werte bei der Fahrt v (kt): T, D, X in Teilen des Gewichts, Winkel, Gradient (Luft und Boden), Steigrate ft/min
  function perf(c, v, e) {
    e = e || env(c); const u = v * KT, W = e.A.M * G, T = e.tA - e.tB * u, D = e.k * u * u + e.h / (u * u), X = (T - D) / e.r, gam = Math.asin(clampN(X, -0.5, 0.5)), tas = u / e.sq, gs = tas * Math.cos(gam) - c.wind * KT, vz = tas * X;
    return { v, T: T / e.r, D: D / e.r, X, TN: T * W, DN: D * W, XN: (T - D) * W, WN: c.m * G, gam, grad: Math.tan(gam), gnd: vz / Math.max(1, gs), tas, gs, vz, roc: vz / FT * 60, Pa: T * W * tas, Pr: D * W * tas };
  }
  function best(f, a, b) { const n = 60; let k = 0, m = -1e9; for (let i = 0; i <= n; i++) { const y = f(mix(a, b, i / n)); if (y > m) { m = y; k = i; } } let l = mix(a, b, Math.max(0, k - 1) / n), r = mix(a, b, Math.min(n, k + 1) / n); for (let i = 0; i < 46; i++) { const p = l + (r - l) / 3, q = r - (r - l) / 3; if (f(p) < f(q)) l = p; else r = q; } return (l + r) / 2; }
  function speeds(c) {
    const e = env(c), a = e.vs * 1.02, b = e.A.v1, vx = best(v => perf(c, v, e).X, a, b), vy = best(v => perf(c, v, e).vz, a, b), vmd = Math.pow(e.h / e.k, 0.25) / KT, vmp = vmd / Math.pow(3, 0.25), vg = best(v => perf(c, v, e).gnd, a, b);
    return { vx, vy, vmd, vmp, vg, vs: e.vs, da: e.da, px: perf(c, vx, e), py: perf(c, vy, e) };
  }
  // Gipfelhöhe: Dichtehöhe in ft, bei der die beste Steigrate noch r ft/min ist
  function ceiling(c, r) { let a = 0, b = c.ac === 'a321' ? 48000 : 25000; const f = h => { const q = { ...c, pa: h, oat: isaT(Math.min(h, 36089)) }; if (c.ac === 'c172' && h > 17000) { const e = env({ ...q, pa: 17000, oat: isaT(17000) }), y = speeds({ ...q, pa: 17000, oat: isaT(17000) }).py.roc; return y - (h - 17000) * 0.05; } return speeds(q).py.roc; }; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (f(m) > r) a = m; else b = m; } return (a + b) / 2; }

  /* ---------- Gelände: Bahn eben (der Platz kommt aus klasse-b und fragt danach) ---------- */
  const elev = (x, slope) => 0 * x * (slope || 0), isGrass = s => s === 'grass', isWet = () => false, treeX = c => c.len + 120, treeH = 15;
  const at1 = (T, key, val) => { let a = 0, b = T.length - 1; if (val <= T[0][key]) return { ...T[0] }; if (val >= T[b][key]) return { ...T[b] }; while (b - a > 1) { const m = (a + b) >> 1; if (T[m][key] <= val) a = m; else b = m; } const u = (val - T[a][key]) / (T[b][key] - T[a][key] || 1), r = {}; for (const k in T[a]) r[k] = typeof T[a][k] === 'number' ? mix(T[a][k], T[b][k], u) : T[a][k]; return r; };
  // Zielfahrt einer Bahn: Zahl, 'vx', 'vy' oder 'vxy' (VX bis über das Hindernis, dann VY)
  const target = (c, v, s, x, h) => v === 'vx' ? s.vx : v === 'vy' ? s.vy : v === 'vxy' ? (x < c.obx + 40 ? s.vx : s.vy) : +v;
  const DT = 0.2;
  // Steigflug ab der Luft: schon in stetigem Steigen mit der Zielfahrt. o = { T: Sekunden }
  function runAir(c, v, o) {
    const e = env(c), s = speeds(c), tr = [], n = Math.round((o.T || 60) / DT); let x = 0, h = 0, u = target(c, v, s, -1e9, 0);
    for (let i = 0; i <= n; i++) { const p = perf(c, u, e); tr.push({ t: i * DT, x, h, v: u, vz: p.vz, gs: p.gs, tas: p.tas, X: p.X, gam: p.gam, on: false }); x += p.gs * DT; h += p.vz * DT; }
    return { tr, ev: [], s, end: 'ok', T: tr[n].t };
  }
  // Start: Rollen, Abheben, Beschleunigen auf die Zielfahrt (ein Teil des Schubüberschusses geht in die Fahrt), dann Steigen
  const vlof = c => 51 * Math.sqrt(c.m / AC.c172.M) * (flapOf(c) ? 1 : 1.06);
  function groundRoll(c) { const e = env(c), vl = vlof(c) * KT, tr = [{ t: 0, x: 0, v: 0 }]; let u = 0, x = 0, t = 0; while (u < vl && t < 200) { const a = G * 0.585 * Math.max(0.02, (e.tA - e.tB * u - 0.75 * e.k * u * u - 0.02 * e.r) / e.r); u += a * DT; x += Math.max(0, u / e.sq - c.wind * KT) * DT; t += DT; tr.push({ t, x, v: Math.min(u, vl) }); } return tr; }
  function runDep(c, v, o) {
    const e = env(c), s = speeds(c), gr = groundRoll(c), tr = [], ev = []; for (const p of gr) { const on = p.v / KT; tr.push({ t: p.t, x: p.x, h: 0, v: on, vz: 0, gs: Math.max(0, p.v / e.sq - c.wind * KT), tas: p.v / e.sq, X: 0, gam: 0, on: true }); }
    const l = gr[gr.length - 1]; let t = l.t, x = l.x, h = 0, u = l.v, ph = false, hit = false; ev.push({ k: 'lof', t, x, h: 0, v: u / KT }); const Tm = o.T || 70; let f0 = 1;
    while (t < Tm) {
      const p = perf(c, u / KT, e), goal = target(c, v, s, x, h) * KT, d = goal - u; const f = d > 0 ? Math.min(d / 0.9, 0.6, 0.1 + d / 18) : clampN(d / 0.9, -0.6, 0); f0 += (f - f0) * DT / 0.9; const X = Math.sin(p.gam), a = G * X * f0 * sst(t - l.t, 0, 1.6), sg = X * (1 - f0) * sst(t - l.t, 0, 2.4), vz = p.tas * sg; u += a * DT; x += (p.tas * Math.cos(Math.asin(sg)) - c.wind * KT) * DT; h += vz * DT; t += DT;
      tr.push({ t, x, h, v: u / KT, vz, gs: p.gs, tas: p.tas, X: p.X, gam: Math.asin(sg), on: false });
      if (!ph && h >= SCR) { ph = true; ev.push({ k: 'screen', t, x, h, v: u / KT }); }
      if (c.ob && !hit && x >= c.obx) { const b = tr[tr.length - 2], w = (c.obx - b.x) / (x - b.x), ho = mix(b.h, h, w), low = ho < c.obh; ev.push({ k: 'ob', t, x: c.obx, h: ho, v: u / KT, clear: ho - c.obh }); hit = true; if (low) { tr.pop(); tr.push({ ...at1([b, { t, x, h, v: u / KT, vz, gs: p.gs, tas: p.tas, X: p.X, gam: Math.asin(sg), on: false }], 'x', c.obx - 5) }); return { tr, ev, s, end: 'hit', T: tr[tr.length - 1].t, roll: l.x }; } }
    }
    return { tr, ev, s, end: 'ok', T: tr[tr.length - 1].t, roll: l.x };
  }
  // Zeit und Weg, bis eine Bahn die Höhe H erreicht; Höhe beim Weg X
  const atH = (r, H) => { const l = r.tr[r.tr.length - 1]; if (l.h < H) return null; let i = r.tr.findIndex(p => p.h >= H); if (i < 1) i = 1; const a = r.tr[i - 1], b = r.tr[i], u = (H - a.h) / (b.h - a.h || 1); return { t: mix(a.t, b.t, u), x: mix(a.x, b.x, u) }; };
  const atX = (r, X) => { const l = r.tr[r.tr.length - 1]; return l.x < X ? null : at1(r.tr, 'x', X); };

  /* ---------- Handflug: der Pilot stellt die Längsneigung th (Grad). Fahrt folgt aus Schub, Widerstand und Bahnwinkel ---------- */
  const alphaOf = (c, u, e) => { const cl = 2 * c.m * G / (1.225 * 16.2 * u * u); return cl / 0.088 - 4.4 - (flapOf(c) ? 2.5 : 0); };
  const thetaFor = (c, v) => { const e = env(c), p = perf(c, v, e); return p.gam * 180 / Math.PI + alphaOf(c, v * KT, e); };
  function flyStart(c) { const g = groundRoll(c), l = g[g.length - 1]; return { t: l.t, x: l.x, h: 0.2, v: vlof(c), th: 9, on: false, air: 0, vz: 0, tr: [], end: null, clear: null, gs: 0 }; }
  function flyStep(c, s, th, dt, e) {
    e = e || env(c); s.air += dt; s.th += clampN(th - s.th, -7 * dt, 7 * dt); const u = s.v * KT, p = perf(c, s.v, e), al = alphaOf(c, u, e), g0 = (s.th - al) * Math.PI / 180, g = clampN(g0, -0.12, 0.3); s.gam = (s.gam === undefined ? 0 : s.gam) + (g - (s.gam || 0)) * Math.min(1, dt / 0.55);
    const x0 = s.x, h0 = s.h; s.v += (p.X - Math.sin(s.gam)) * G * dt / KT; s.vz = p.tas * Math.sin(s.gam); s.gs = p.tas * Math.cos(s.gam) - c.wind * KT; s.x += s.gs * dt; s.h += s.vz * dt; s.t += dt; s.X = p.X; s.tas = p.tas;
    if (s.h < 0) { s.h = 0; if (s.vz < -2.5) s.end = 'ground'; s.gam = Math.max(0, s.gam); }
    if (s.v < e.vs) s.end = 'stall'; if (s.clear === null && s.x >= c.obx) { const ho = mix(h0, s.h, (c.obx - x0) / (s.x - x0 || 1)); s.clear = ho - c.obh; s.tOb = s.t; s.vOb = s.v; if (s.clear < 0) s.end = 'hit'; }
    if (!s.end && s.h >= 1000 * FT) s.end = 'top'; if (!s.end && s.air > 200) s.end = 'late'; return s;
  }
  // Vergleich für den Handflug: VX bis über die Drähte, dann VY
  const flyIdeal = c => { const r = runDep({ ...c, ob: true }, 'vxy', { T: 200 }), q = atH(r, 1000 * FT), o = r.ev.find(z => z.k === 'ob'); return { t: q ? q.t : null, clear: o ? o.clear : null, run: r }; };

  /* ---------- Übung ---------- */
  const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const FIX = [
    { type: 'basics', q: 'Which speed gives the greatest gain of height in the shortest time?', a: ['VY', 'VX', 'VMD', 'VMP'], why: 'VY is the best rate of climb: most feet per minute.' },
    { type: 'basics', q: 'Which speed gives the greatest gain of height over the shortest distance?', a: ['VX', 'VY', 'VMP', 'VNO'], why: 'VX is the best angle of climb: most height per distance.' },
    { type: 'basics', q: 'On what does the climb angle depend?', a: ['Excess thrust divided by weight', 'Excess power divided by weight', 'Thrust alone', 'Power available alone'], why: 'sin γ = (T − D) ÷ W. The rate of climb depends on the excess power.' },
    { type: 'basics', q: 'The curve shows rate of climb against true airspeed. Where is VX?', a: ['Where a line from the origin touches the curve', 'At the highest point of the curve', 'Where the curve crosses the speed axis', 'At the lowest speed'], why: 'The slope of a line from the origin is height per distance. The steepest line just touches the curve.' },
    { type: 'change', q: 'What happens to VX and VY, as indicated airspeeds, when a light piston aeroplane climbs?', a: ['VX increases, VY decreases', 'Both increase', 'Both decrease', 'VX decreases, VY increases'], why: 'They move towards each other and meet at the absolute ceiling.' },
    { type: 'change', q: 'Where are VX and VY the same?', a: ['At the absolute ceiling', 'At the service ceiling', 'At sea level', 'At the tropopause'], why: 'At the absolute ceiling there is only one speed left at which level flight is possible.' },
    { type: 'change', q: 'What does a higher mass do to VX and VY?', a: ['Both increase', 'Both decrease', 'VX increases, VY decreases', 'Neither changes'], why: 'More weight needs more lift and so more speed. Angle and rate both get worse.' },
    { type: 'change', q: 'What does lowering the take-off flaps do to the best climb gradient and to VX?', a: ['Gradient smaller, VX lower', 'Gradient larger, VX lower', 'Gradient smaller, VX higher', 'Neither changes'], why: 'Flaps add drag, so less excess thrust is left. The best angle is found at a lower speed.' },
    { type: 'change', q: 'What does a steady headwind do to the climb?', a: ['Steeper path over the ground, same rate of climb', 'Steeper path and higher rate of climb', 'Same path, higher rate of climb', 'Flatter path, same rate of climb'], why: 'The rate depends on excess power only. In a headwind less ground passes below in each minute.' },
    { type: 'change', q: 'At the service ceiling of a light aeroplane, the best rate of climb is …', a: ['100 ft/min', '0 ft/min', '500 ft/min', '300 ft/min'], why: '100 ft/min for propeller aeroplanes. Zero is reached at the absolute ceiling.' },
    { type: 'jet', q: 'For a jet, VX is close to …', a: ['VMD, the speed of least drag', 'VMP, the speed of least power', 'The stalling speed', 'VMO'], why: 'Jet thrust hardly changes with speed, so the excess thrust is greatest where the drag is least.' },
    { type: 'jet', q: 'For a piston propeller aeroplane, VX lies …', a: ['below VMD', 'at VMD', 'above VMD', 'above VY'], why: 'Propeller thrust falls as the speed grows. That pulls the best angle below the speed of least drag.' },
    { type: 'jet', q: 'For a jet, VY lies …', a: ['well above VMD', 'at VMD', 'below VMD', 'at VMP'], why: 'Power is thrust times speed. With constant thrust, the power available grows with speed.' },
  ];
  const fx = (n, d) => n.toFixed(d === undefined ? 0 : d).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  function nq(type, q, val, wrong, f, why) { const a = [f(val)]; for (const w of wrong) { let s = f(w), k = 1; while (a.includes(s) && k < 30) s = f(w * (1 + 0.07 * k++)); a.push(s); } return { type, q, a, c: 0, why }; }
  const pick = (R, l) => l[Math.floor(R() * l.length)];
  const GEN = {
    grad: R => { const roc = 50 * Math.round((400 + R() * 600) / 50), tas = 5 * Math.round((65 + R() * 60) / 5), g = roc / tas; return nq('numbers', `You climb at ${fx(roc)} ft/min with ${tas} kt true airspeed, no wind. What is the climb gradient, about?`, g, [g * 1.6, g * 0.6, g * 2.2], v => fx(v, 1) + ' %', `Rate ÷ speed: 1 kt is about 100 ft/min, so ${fx(roc)} ÷ ${tas} = ${fx(g, 1)} %.`); },
    roc: R => { const g = pick(R, [4, 5, 6, 8, 10]), gs = 5 * Math.round((70 + R() * 90) / 5), v = g * gs; return nq('numbers', `A departure needs a gradient of ${g} %. Your ground speed is ${gs} kt. What rate of climb do you need, about?`, v, [v * 0.6, v * 1.5, v * 2], x => fx(10 * Math.round(x / 10)) + ' ft/min', `Gradient in per cent × ground speed in knots: ${g} × ${gs} = ${fx(v)} ft/min.`); },
    force: R => { const W = 500 * Math.round((10000 + R() * 8000) / 500), g = pick(R, [6, 8, 10, 12]), D = 50 * Math.round((W * 0.1) / 50), T = D + W * g / 100; return nq('numbers', `Weight ${fx(W)} N, thrust ${fx(T)} N, drag ${fx(D)} N. What is the climb gradient?`, g, [T / W * 100, D / W * 100, g / 2], v => fx(v, 1) + ' %', `(T − D) ÷ W = ${fx(T - D)} ÷ ${fx(W)} = ${fx(g, 1)} %.`); },
    obst: R => { const d = 100 * Math.round((800 + R() * 1200) / 100), g = pick(R, [5, 6, 8, 10]), h = d * g / 100 + 15, o = 5 * Math.round((h - 15 - R() * 30) / 5), m = h - o; return nq('numbers', `You pass 15 m (50 ft) and then climb at ${g} %. A mast ${o} m high stands ${fx(d)} m further on. By how much do you clear it?`, m, [m + 15, Math.abs(m - 15) + 2, m * 2 + 5], v => fx(v) + ' m', `Height at the mast: 15 + ${fx(d)} × ${g / 100} = ${fx(h)} m. Minus ${o} m leaves ${fx(m)} m.`); },
    time: R => { const roc = 50 * Math.round((400 + R() * 500) / 50), h = 500 * Math.round((1000 + R() * 3500) / 500), t = h / roc; return nq('numbers', `How long does a climb of ${fx(h)} ft take at ${fx(roc)} ft/min?`, t, [t * 1.5, t * 0.6, t * 2], v => { const m = Math.floor(v + 1e-9), s = Math.round((v - m) * 60); return s === 60 ? `${m + 1} min 0 s` : `${m} min ${s} s`; }, `${fx(h)} ÷ ${fx(roc)} = ${fx(t, 1)} minutes.`); },
    wind: R => { const roc = 50 * Math.round((500 + R() * 300) / 50), tas = 70 + 5 * Math.floor(R() * 5), w = pick(R, [10, 15, 20]), hd = R() < 0.6, g = roc / (hd ? tas - w : tas + w); return nq('numbers', `${fx(roc)} ft/min at ${tas} kt true airspeed with ${w} kt of ${hd ? 'headwind' : 'tailwind'}. What is the gradient over the ground, about?`, g, [roc / tas, roc / (hd ? tas + w : tas - w), g * 1.5], v => fx(v, 1) + ' %', `Ground speed ${hd ? tas - w : tas + w} kt: ${fx(roc)} ÷ ${hd ? tas - w : tas + w} = ${fx(g, 1)} %.`); },
  };
  function makeQuestion(R, type, last) { for (let k = 0; k < 40; k++) { const ty = type || pick(R, ['basics', 'change', 'change', 'jet', 'numbers', 'numbers']), q = ty === 'numbers' ? GEN[pick(R, Object.keys(GEN))](R) : { ...pick(R, FIX.filter(f => f.type === ty)), c: 0 }; if (q.q === last && k < 39) continue; const ord = q.a.map((_, j) => [R(), j]).sort((a, b) => a[0] - b[0]).map(p => p[1]); return { ...q, a: ord.map(j => q.a[j]), c: ord.indexOf(0) }; } }
  return { FT, KT, G, SCR, AC, DEF, defaults, sigma, isaT, densAlt, env, perf, speeds, ceiling, elev, isGrass, isWet, treeX, treeH, at1, runAir, runDep, groundRoll, vlof, atH, atX, thetaFor, alphaOf, flyStart, flyStep, flyIdeal, FIX, GEN, makeQuestion, rng, clampN, target };
})();
if (typeof module !== 'undefined') module.exports = CL;
