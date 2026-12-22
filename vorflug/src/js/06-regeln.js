// Rechenkern des Modells «Rules of the Air» (auch mit node prüfbar, siehe ../pruefen.js): Vorflugregeln nach SERA.3210, Begegnungen auf
// Kollisionskurs mit Ausweichmanöver, Vorflug bei der Landung, Lichtsektoren, Abfangen mit den Signalen nach SERA.11015, Übungsfragen.
// 1 Einheit = 1 km, x nach Osten, z nach Süden, Höhen in ft, Kurse rechtweisend. RA hält alles zusammen (05-rechnen.js kommt aus circling/).
const RA = (() => {
  const KTS = 0.514444, G = 9.80665, D = Math.PI / 180, F = 0.0003048, DT = 0.2;
  const w3 = a => ((a % 360) + 360) % 360, w1 = a => { const b = w3(a); return b > 180 ? b - 360 : b; }, cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const dir = t => ({ x: Math.sin(t * D), z: -Math.cos(t * D) }), brg = (a, b) => w3(Math.atan2(b.x - a.x, -(b.z - a.z)) / D);
  const ss = (a, b, x) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  /* ---------- Luftfahrzeuge ---------- */
  // rank: Rangfolge beim Kreuzen (SERA.3210 c 2): wer die kleinere Zahl hat, weicht dem mit der grösseren aus
  const TYPES = {
    c172: { n: 'Cessna 172', cls: 'power', rank: 0, kt: 110, L: 8.3, bank: 28 },
    dash8: { n: 'Dash 8-400', cls: 'power', rank: 0, kt: 200, L: 32.8, bank: 27, big: 1 },
    a321: { n: 'A321neo', cls: 'power', rank: 0, kt: 230, L: 44.5, bank: 27, big: 1 },
    tow: { n: 'Cessna 172 towing an ASK 21', s: 'Tug and glider', cls: 'tow', rank: 0.5, kt: 65, L: 8.3, bank: 15 },
    zep: { n: 'Zeppelin NT', cls: 'airship', rank: 1, kt: 38, L: 75, bank: 5, rate: 5, big: 1 },
    ask21: { n: 'ASK 21', cls: 'glider', rank: 2, kt: 55, L: 8.4, bank: 32 },
    bal: { n: 'Balloon Z-105', cls: 'balloon', rank: 3, kt: 8, L: 17, bank: 0 },
  };
  const CLS = { power: 'power-driven aeroplane', tow: 'aircraft towing', airship: 'airship', glider: 'sailplane', balloon: 'balloon' };
  const HEAD_TOL = 15;                             // «head-on or approximately so»: im Modell ± 15°, SERA nennt keine Zahl
  const OVER = 70;                                 // Überholen: weniger als 70° zur Längsebene, von hinten

  /* ---------- Wer weicht aus? ---------- */
  // chi: Kurs des anderen minus eigener Kurs. Beide fliegen auf denselben Punkt zu und kommen gleichzeitig an (stehende Peilung).
  function geometry(own, oth, chi) {
    const a = TYPES[own], b = TYPES[oth], va = a.kt * KTS / 1000, vb = b.kt * KTS / 1000, da = dir(0), db = dir(chi);
    const cx = va * da.x - vb * db.x, cz = va * da.z - vb * db.z, close = Math.hypot(cx, cz);     // Annäherung km/s
    const toOth = brg({ x: 0, z: 0 }, { x: cx, z: cz });                                             // Peilung zum anderen, vom eigenen Kurs 0 aus
    return { close, rel: w1(toOth), relOth: w1(toOth + 180 - chi) };                                  // rel: ab eigener Nase, relOth: vom anderen aus zu uns
  }
  function decide(own, oth, chi) {
    const a = TYPES[own], b = TYPES[oth], g = geometry(own, oth, chi), out = (rule, give, why) => Object.assign({ rule, give, why }, g);
    if (g.close < 0.006) return out('none', 'none', 'Same speed, same track: the distance does not change.');
    const wide = q => 180 - Math.abs(q) < OVER, bal = a.cls === 'balloon' || b.cls === 'balloon';
    if (!bal) {
      if (wide(g.relOth)) return out('over', 'own', 'You come from behind, less than 70° off the other aircraft’s tail: you are overtaking. The overtaken aircraft has the right of way.');
      if (wide(g.rel)) return out('over', 'oth', 'The other aircraft comes from behind, less than 70° off your tail: it is overtaking. You have the right of way.');
      if (Math.abs(w1(chi - 180)) <= HEAD_TOL) return out('head', 'both', 'Head-on or nearly so: both aircraft turn right.');
    }
    if (a.rank !== b.rank) {
      const own1 = a.rank < b.rank, lo = own1 ? a : b, hi = own1 ? b : a;
      return out('class', own1 ? 'own' : 'oth', `Converging, different classes: the ${CLS[lo.cls]} gives way to the ${hi.cls === 'tow' ? 'aircraft that is towing' : CLS[hi.cls]}.`);
    }
    return g.rel > 0 ? out('right', 'own', 'Converging, same class: the other aircraft is on your right, so you give way.') : out('right', 'oth', 'Converging, same class: you are on the other aircraft’s right, so it gives way.');
  }

  /* ---------- Fliegen ---------- */
  // Abschnitt: { trk | dtrk | line: { z, trk }, bank, kt, ft | ftFn, fpm, dur | until(s) }
  const rec = () => ({ T: [], X: [], Z: [], FT: [], TRK: [], BANK: [], KT: [] });
  const put = (R, s) => { R.T.push(s.t); R.X.push(s.x); R.Z.push(s.z); R.FT.push(s.ft); R.TRK.push(s.trk); R.BANK.push(s.bank); R.KT.push(s.kt); };
  function flyLegs(s0, legs, end) {
    const s = Object.assign({ t: 0, bank: 0 }, s0), R = rec(); put(R, s); let li = 0, L = null, t0 = 0, want = s.trk, forced = 0;
    const next = () => { L = legs[li++]; t0 = s.t; if (!L) return; if (L.dtrk !== undefined) want = w3(s.trk + L.dtrk); else if (L.trk !== undefined) want = L.trk; forced = L.d || 0; };
    next();
    while (s.t < end - 1e-6) {
      while (L && ((L.dur !== undefined && s.t - t0 >= L.dur - 1e-6) || (L.until && s.t > t0 && L.until(s)))) next();
      const l = L || {}, mb = l.bank || 25;
      if (l.line) { const n = dir(l.line.trk + 90), xt = (s.x - (l.line.x || 0)) * n.x + (s.z - (l.line.z || 0)) * n.z; want = w3(l.line.trk - cl(Math.atan(xt / (l.line.L || 0.6)) / D, -45, 45)); }
      let e = w1(want - s.trk); if (forced) { if (Math.abs(e) < 15) forced = 0; else if (Math.sign(e) !== forced) e = forced * (360 - Math.abs(e)); }
      const roll = l.roll || 12; s.bank += cl(cl(e * 1.5, -mb, mb) - s.bank, -roll * DT, roll * DT);
      const v = Math.max(0.5, s.kt * KTS), rate = l.rate ? cl(e * 0.4, -l.rate, l.rate) : G * Math.tan(s.bank * D) / v / D; if (l.rate) s.bank = rate * 0.6;
      if (s.kt > 3) s.trk = w3(s.trk + rate * DT);
      if (l.kt !== undefined) s.kt += cl(l.kt - s.kt, -(l.dec || 2) * DT, 3 * DT);
      const goal = l.ftFn ? l.ftFn(s) : l.ft; if (goal !== undefined && goal !== null) { const f = (l.fpm || 1000) / 60 * DT; s.ft += cl(goal - s.ft, -f, f); }
      const d = dir(s.trk); s.x += d.x * s.kt * KTS / 1000 * DT; s.z += d.z * s.kt * KTS / 1000 * DT; s.t += DT; put(R, s);
    }
    return R;
  }
  function at(R, t) {
    const n = R.T.length - 1, u = cl(t / DT, 0, n), i = Math.min(n - 1, Math.floor(u)), f = u - i, L = k => R[k][i] + (R[k][i + 1] - R[k][i]) * f;
    return { x: L('X'), z: L('Z'), ft: L('FT'), trk: w3(R.TRK[i] + w1(R.TRK[i + 1] - R.TRK[i]) * f), bank: L('BANK'), kt: L('KT'), vs: (R.FT[i + 1] - R.FT[i]) / DT * 60 };
  }
  const sep = (A, B, i) => Math.hypot(A.X[i] - B.X[i], A.Z[i] - B.Z[i], (A.FT[i] - B.FT[i]) * F);
  function closest(A, B) { let m = 1e9, k = 0; for (let i = 0; i < Math.min(A.T.length, B.T.length); i++) { const d = sep(A, B, i); if (d < m) { m = d; k = i; } } return { d: m, t: A.T[k] }; }

  /* ---------- Begegnung ---------- */
  const EC = { x: 4, z: -9.5, ft: 4500, trk: 60 };   // Ort der Begegnung und eigener Kurs
  const spec = k => ({ bank: TYPES[k].bank, rate: TYPES[k].rate });
  // Kreuzt der Ausweichende die Bahn des anderen, dann nur hinter ihm
  function passesFront(A, B) {
    let prev = null; for (let i = 0; i < A.T.length; i++) { const d = dir(B.TRK[i]), dx = A.X[i] - B.X[i], dz = A.Z[i] - B.Z[i], lon = dx * d.x + dz * d.z, lat = dx * -d.z + dz * d.x; if (prev !== null && Math.sign(prev) !== Math.sign(lat) && lon > 0) return true; prev = lat; } return false;
  }
  const memo = {};
  // act: 'rule' (Regel), 'none' (niemand weicht aus), 'left' (Gegenkurs: wir drehen falsch nach links), 'late' (der Ausweichpflichtige tut nichts, der andere weicht im letzten Moment aus)
  function encounter(own, oth, chi, act) {
    act = act || 'rule'; { const d0 = decide(own, oth, chi), st = d0.give === 'own' ? oth : own; if ((act === 'left' && d0.rule !== 'head') || (act === 'late' && (d0.give === 'both' || TYPES[st].cls === 'balloon'))) act = 'none'; } const key = [own, oth, chi, act].join(); if (memo[key]) return memo[key];
    const q = decide(own, oth, chi), a = TYPES[own], b = TYPES[oth], R = Object.assign({ own, oth, chi, act, key }, q);
    if (q.rule === 'none') { R.T = 40; R.end = 60; const s = dir(EC.trk + 90); R.A = flyLegs({ x: EC.x - dir(EC.trk).x * 2, z: EC.z - dir(EC.trk).z * 2, ft: EC.ft, trk: EC.trk, kt: a.kt }, [], R.end); R.B = flyLegs({ x: EC.x - dir(EC.trk).x * 2 + s.x * 0.6, z: EC.z - dir(EC.trk).z * 2 + s.z * 0.6, ft: EC.ft, trk: EC.trk + chi, kt: b.kt }, [], R.end); R.cpa = closest(R.A, R.B); return (memo[key] = R); }
    const S0 = a.big || b.big ? 5 : 3.4, T = cl(S0 / q.close, 30, 105), end = Math.ceil(T + 38), tk2 = w3(EC.trk + chi);
    const start = (k, trk) => { const d = dir(trk), l = TYPES[k].kt * KTS / 1000 * T; return { x: EC.x - d.x * l, z: EC.z - d.z * l, ft: EC.ft, trk, kt: TYPES[k].kt }; };
    const sA = start(own, EC.trk), sB = start(oth, tk2), t1 = T * 0.34, line = s => flyLegs(s, [], end), legs = (k, dl, h, t) => [{ dur: t }, { dtrk: dl, dur: h, ...spec(k) }, { dtrk: -dl, ...spec(k) }];
    // zurück auf den alten Kurs: die Drehung zurück bezieht sich auf den Kurs beim Halten, darum den Sollkurs direkt setzen
    const man = (s, k, dl, h, t) => { const L = legs(k, dl, h, t); L[1] = { trk: w3(s.trk + dl), dur: h, ...spec(k) }; L[2] = { trk: s.trk, ...spec(k) }; return flyLegs(s, L, end); };
    let A = line(sA), B = line(sB); R.A0 = A; R.B0 = B; R.manT = null;
    const need = a.big || b.big ? 0.75 : 0.42;
    const plan = (me, s, other, t, both, front) => {
      let best = null; for (const sg of both ? [1, -1] : [1]) for (const dl of [20, 30, 40, 55, 70, 90]) for (const h of [8, 14, 20, 28, 36, 46, 60]) { if (t + h > end - 6) continue; const M = man(s, me, dl * sg, h, t), c = closest(M, other).d; if (!front && passesFront(M, other)) continue; const cost = (c < need ? 1000 * (need - c) : 0) + dl * h * 0.02 + dl * 0.1 + (sg < 0 ? 4 : 0); if (!best || cost < best.cost) best = { M, cost, dl: dl * sg, h, c }; } return best;
    };
    if (act === 'rule' && q.give === 'both') { A = man(sA, own, 30, T * 0.42, t1); B = man(sB, oth, 30, T * 0.42, t1); R.turn = { own: 30, oth: 30 }; R.manT = t1; }
    else if (act === 'left' && q.rule === 'head') {
      B = man(sB, oth, 30, T * 0.42, t1); let m = 9, w = 30;
      for (let dl = 10; dl <= 60; dl += 2) { const M = man(sA, own, -dl, T * 0.42, t1), c = closest(M, B).d; if (c < m) { m = c; w = dl; A = M; } }   // der Winkel, bei dem sie sich treffen
      R.turn = { own: -w, oth: 30 }; R.manT = t1; }
    else if (act === 'rule') { const me = q.give === 'own', p = plan(me ? own : oth, me ? sA : sB, me ? B : A, t1, q.rule === 'class', false) || plan(me ? own : oth, me ? sA : sB, me ? B : A, t1, q.rule === 'class', true); if (me) A = p.M; else B = p.M; R.turn = { [me ? 'own' : 'oth']: p.dl }; R.manT = t1; }
    else if (act === 'late') { const me = q.give === 'oth', t2 = T * 0.6, p = plan(me ? own : oth, me ? sA : sB, me ? B : A, t2, true, true); if (me) A = p.M; else B = p.M; R.turn = { [me ? 'own' : 'oth']: p.dl }; R.manT = t2; }
    R.A = A; R.B = B; R.T = T; R.end = end; R.cpa = closest(A, B); R.hit = R.cpa.d < 0.06; return (memo[key] = R);
  }

  /* ---------- Vorflug bei der Landung (Piste 27 in Waldau) ---------- */
  const THR27X = 1.3, ELEV = 1400, gs3 = s => ELEV + 40 + Math.max(0, s.x - THR27X + 0.25) * Math.tan(3 * D) / F, gsG = s => ELEV + 15 + Math.max(0, s.x - 0.75) / 14 / F;
  const FIN = { line: { z: 0, trk: 270, L: 0.5 }, ftFn: gs3, fpm: 900 }, roll = dec => ({ line: { z: 0, trk: 270, L: 0.5 }, kt: 0, dec, ft: ELEV, fpm: 220 }), td = s => s.x < THR27X - 0.35;
  const LAND = {
    lower: { own: 'a321', oth: 'c172', give: 'own', end: 150, t: 'The lower one first', why: 'Two aeroplanes approach to land: the higher one gives way to the lower one.',
      A: { x: 9.6, z: 0, ft: 3300, trk: 270, kt: 140 }, B: { x: 5.3, z: 0, ft: 2140, trk: 270, kt: 68 },
      rule: { A: [{ line: { z: 0, trk: 270 }, ft: 3300, dur: 14 }, { trk: 350, d: 1, ft: 3300, dur: 40 }, { trk: 90, d: 1, ft: 3300, dur: 40 }, { trk: 180, d: 1, ft: 3300 }] }, none: { A: [{ ...FIN, kt: 135, dur: 200 }] }, Bl: [{ ...FIN, until: td }, roll(3)] },
    cutin: { own: 'a321', oth: 'c172', give: 'oth', end: 135, t: 'Do not cut in', why: 'The lower aircraft may not use the rule to cut in front of another one that is on final approach, or to overtake it.',
      A: { x: 8.9, z: 0, ft: 2790, trk: 270, kt: 138 }, B: { x: 4.3, z: -2.5, ft: 2150, trk: 180, kt: 78 },
      rule: { B: [{ trk: 180, ft: 2150, dur: 16 }, { trk: 90, d: -1, ft: 2150, dur: 46 }, { trk: 180, d: 1, ft: 2150, dur: 20 }, { ...FIN }] }, none: { B: [{ trk: 180, ftFn: s => 2150 - 60, dur: 48, ft: 2100 }, { ...FIN, kt: 68, until: td }, roll(3)] }, Al: [{ ...FIN, until: td }, roll(3.6)] },
    glider: { own: 'c172', oth: 'ask21', give: 'own', end: 175, t: 'The sailplane first', why: 'Power-driven aeroplanes give way to sailplanes on the approach. A glider cannot go around.',
      A: { x: 5.0, z: 0, ft: 2080, trk: 270, kt: 72 }, B: { x: 2.7, z: -1.9, ft: 2060, trk: 180, kt: 54 },
      rule: { A: [{ ...FIN, dur: 10 }, { trk: 90, d: 1, bank: 26, ft: 2000, dur: 44 }, { trk: 268, d: 1, bank: 26, ft: 2000, dur: 24 }, { ...FIN }] }, none: { A: [{ ...FIN, until: td }, roll(3)] }, Bl: [{ trk: 180, ft: 1890, fpm: 260, dur: 58 }, { line: { z: 0, trk: 270, L: 0.3 }, ftFn: gsG, fpm: 420, until: s => s.x < 0.75 }, roll(2.5)] },
    emerg: { own: 'a321', oth: 'c172', give: 'own', end: 130, stop: 1, t: 'Compelled to land', why: 'If you know that another aircraft is compelled to land, you give way to it.',
      A: { x: 8.2, z: 0, ft: 2670, trk: 270, kt: 138 }, B: { x: 2.9, z: -2.0, ft: 2500, trk: 180, kt: 66 },
      rule: { A: [{ ...FIN, dur: 14 }, { trk: 335, d: 1, bank: 22, ft: 4000, fpm: 2200, kt: 165, dur: 60 }, { trk: 90, d: 1, ft: 4000, kt: 190 }] }, none: { A: [{ ...FIN, until: td }, roll(3.6)] }, Bl: [{ trk: 180, ft: 1900, fpm: 700, dur: 49 }, { line: { z: 0, trk: 270, L: 0.3 }, ftFn: gs3, fpm: 760, until: td }, roll(3)] },
  };
  function landing(k, act) {
    act = act === 'none' ? 'none' : 'rule'; const key = 'land' + k + act; if (memo[key]) return memo[key];
    const L = LAND[k], P = L[act] || {}, R = { key, land: k, act, own: L.own, oth: L.oth, give: L.give, rule: 'land', why: L.why, end: L.end, stop: L.stop };
    R.A = flyLegs(L.A, P.A || L.Al, L.end); R.B = flyLegs(L.B, P.B || L.Bl, L.end); R.cpa = closest(R.A, R.B); R.hit = R.cpa.d < 0.06; R.T = R.cpa.t; return (memo[key] = R);
  }

  /* ---------- Lichter ---------- */
  // Positionslichter nach Annex 6/8 und CS-25: rot links und grün rechts je 110° von vorn, weiss hinten 140° (70° beidseits des Hecks)
  const NAV = { red: [-110, 0], green: [0, 110], white: [110, 250] };
  // b: Peilung vom beleuchteten Flugzeug zum Betrachter, ab seiner Nase (+ rechts). tol: Überlappung vorn und an den Rändern
  function lights(b, tol) { b = w1(b); const t = tol === undefined ? 2 : tol, o = []; if (b >= -110 - t && b <= t) o.push('red'); if (b <= 110 + t && b >= -t) o.push('green'); if (Math.abs(b) >= 110 - t) o.push('white'); return o; }
  const lightText = L => L.length > 1 && L.includes('white') ? L.join(' and ') : L.length === 2 ? 'red and green' : L[0];

  /* ---------- Abfangen ---------- */
  // Signale nach SERA.11015, Tabellen S11-1 und S11-2. who: wer zeigt es
  const SIG = {
    ident: { t: 'Identification', who: 'int', m: 'You are being identified' },
    s1: { n: 1, t: 'Follow me', who: 'int', sig: 'Rocks the wings and flashes the navigation lights at irregular intervals, slightly above, ahead and normally to the left. Then a slow level turn, normally to the left.', m: 'You have been intercepted. Follow me.', r: 'Rock the wings, flash the navigation lights at irregular intervals, and follow.' },
    s2: { n: 2, t: 'You may proceed', who: 'int', sig: 'Breaks away abruptly in a climbing turn of 90° or more, without crossing your line of flight.', m: 'You may proceed.', r: 'Rock the wings.' },
    s3: { n: 3, t: 'Land here', who: 'int', sig: 'Lowers the landing gear, shows steady landing lights and overflies the runway in use.', m: 'Land at this aerodrome.', r: 'Lower the landing gear, show steady landing lights, follow, and land if you consider it safe.' },
    s4: { n: 4, t: 'Aerodrome inadequate', who: 'own', sig: 'Raise the landing gear and flash the landing lights while passing over the runway between 1,000 and 2,000 ft above the aerodrome, and keep circling.', m: 'The aerodrome you have designated is inadequate.', r: 'Interceptor: series 1 to lead you to another aerodrome, or series 2 to release you.' },
    s5: { n: 5, t: 'Cannot comply', who: 'own', sig: 'Switch all available lights on and off at regular intervals, clearly different from flashing lights.', m: 'I cannot comply.', r: 'Interceptor: series 2.' },
    s6: { n: 6, t: 'In distress', who: 'own', sig: 'Flash all available lights at irregular intervals.', m: 'I am in distress.', r: 'Interceptor: series 2.' },
    slow: { n: 1, t: 'Too slow to follow', who: 'int', sig: 'Flies race-track patterns and rocks the wings each time it passes you.', m: 'Follow me.', r: 'Rock the wings and follow.' },
  };
  const irr = t => Math.sin(t * 6.1) + Math.sin(t * 3.7 + 1.1) + 0.5 * Math.sin(t * 9.7) > 0.1, reg = t => (t % 2) < 1;
  const inW = (t, L) => (L || []).some(w => t >= w[0] && t <= w[1]);
  const rockAt = (t, L, A) => { for (const w of L || []) if (t >= w[0] && t <= w[1]) return A * Math.sin((t - w[0]) / 2.6 * 2 * Math.PI) * ss(w[0], w[0] + 0.6, t) * (1 - ss(w[1] - 0.6, w[1], t)); return 0; };
  // Versatz in Formation: Stützpunkte [t, vor, rechts, höher] in m
  function offs(K, t) { let i = 0; while (i < K.length - 1 && K[i + 1][0] <= t) i++; const a = K[i], b = K[Math.min(K.length - 1, i + 1)]; if (a === b) return a.slice(1); const u = ss(a[0], b[0], t); return [1, 2, 3].map(j => a[j] + (b[j] - a[j]) * u); }
  const HOLD = [[0, 105, -120, 16]], WING = [[0, -160, -260, 70]];
  const breakLeg = [{ dtrk: -125, d: -1, bank: 62, roll: 70, kt: 330, ft: 14000, fpm: 6500 }];
  const RWYLEAD = [[0, 260, -90, 40]];
  const rwyOwn = [{ line: { z: 0, trk: 270 }, ft: 2400, fpm: 1200, until: s => s.x < -2.0 }, { trk: 90, d: 1, bank: 25, ft: 2400, dur: 65 }, { trk: 90, ft: 2400, kt: 160, until: s => s.x > 5.6 }, { trk: 180, d: 1, bank: 25, ft: 2400, kt: 142, until: s => s.z > -1.25 }, { ...FIN, kt: 138, until: td }, roll(3.6)];
  const INT = {
    ident: { own: 'a321', end: 74, A: [], lead: [[0, -1500, -430, 100], [18, 90, -300, 30], [28, 90, -300, 30], [38, 30, -95, 5], [50, 30, -95, 5], [60, -20, -260, -70], [74, -500, -1000, -380]], wing: [[0, -1800, -600, 180], [20, -380, -430, 120], [52, -380, -430, 120], [74, -800, -1150, -260]],
      ph: [[0, 'Phase I', 'Approach from astern, stop at 300 m'], [28, 'Phase II', 'Closing gently, no closer than necessary'], [50, 'Phase III', 'Breaking away gently, shallow dive']] },
    s1: { own: 'a321', end: 100, A: [{ trk: 90, dur: 27 }, { trk: 0, d: -1, bank: 17 }], lead: [[0, 105, -120, 16], [22, 105, -120, 16], [32, 190, -185, 20], [80, 190, -170, 20], [95, 140, -130, 18]], wing: WING, rockL: [[3, 12]], navL: [[3, 12]], rockA: [[14, 21]], navA: [[14, 21]],
      ph: [[0, 'Interceptor', 'Rocks wings, flashes navigation lights'], [13, 'You', 'Rock wings, flash navigation lights'], [22, 'Interceptor', 'Slow level turn to the left'], [28, 'You', 'Follow the interceptor']] },
    s2: { own: 'a321', end: 44, A: [], lead: HOLD, wing: WING, brk: 9, rockA: [[17, 24]], ph: [[0, 'Interceptor', 'Beside you'], [9, 'Interceptor', 'Abrupt climbing turn of 90° or more'], [16, 'You', 'Rock wings'], [25, 'You', 'Proceed']] },
    s3: { own: 'a321', end: 402, start: { x: 5.5, z: 0, ft: 2700, trk: 270, kt: 175 }, A: rwyOwn, lead: RWYLEAD, wing: [[0, -300, -420, 120]], brkF: (s) => s.x > 5.6 && s.z < -2, gearL: [[8, 400]], landL: [[8, 400]], gearA: [[20, 400]], landA: [[20, 400]], rwy: 1,
      ph: [[0, 'Interceptor', 'Leads you to the aerodrome'], [8, 'Interceptor', 'Gear down, steady landing lights'], [20, 'You', 'Gear down, steady landing lights'], [52, 'You', 'Runway overflown, safe: fly a circuit'], [262, 'You', 'Final approach, land']] },
    s4: { own: 'a321', end: 120, start: { x: 5, z: 0, ft: 2800, trk: 270, kt: 165 }, A: [{ line: { z: 0, trk: 270 }, ft: 2800, until: s => s.x < -2 }, { trk: 268, d: 1, bank: 22, ft: 2800 }], lead: [[0, 260, -90, 40], [70, 260, -90, 40], [80, 150, -140, 20]], wing: [[0, -300, -420, 120]], gearL: [[0, 74]], landL: [[0, 74]], gearA: [[0, 16]], flashA: [[14, 66]], rockL: [[80, 90]], navL: [[80, 90]], rockA: [[93, 100]], navA: [[93, 100]], rwy: 1,
      ph: [[0, 'Interceptor', 'Gear down: land at this aerodrome'], [14, 'You', 'Gear up, flash landing lights'], [52, 'You', 'Circle over the aerodrome'], [74, 'Interceptor', 'Gear up, series 1: follow me'], [92, 'You', 'Rock wings and follow']] },
    s5: { own: 'a321', end: 52, A: [], lead: HOLD, wing: WING, allA: [[4, 24, 'reg']], brk: 21, rockA: [[29, 36]], ph: [[0, 'You', 'Unable to follow'], [4, 'You', 'All lights on and off, regularly'], [21, 'Interceptor', 'Understood: series 2'], [28, 'You', 'Rock wings']] },
    s6: { own: 'a321', end: 52, A: [], lead: HOLD, wing: WING, allA: [[4, 24, 'irr']], brk: 21, rockA: [[29, 36]], ph: [[0, 'You', 'In distress'], [4, 'You', 'Flash all lights, irregularly'], [21, 'Interceptor', 'Understood: series 2'], [28, 'You', 'Rock wings']] },
    slow: { own: 'c172', end: 215, start: { x: -4, z: -12, ft: 4500, trk: 90, kt: 105 }, A: [], race: 1, ph: [[0, 'Interceptor', 'Passes on your left and rocks the wings'], [26, 'You', 'Rock wings, flash navigation lights'], [36, 'Interceptor', 'Race-track pattern'], [104, 'Interceptor', 'Passes again and rocks the wings']] },
  };
  // Bahn des Führers aus Versatz und eigener Bahn, danach frei geflogen (Wegkippen)
  function formation(O, K, brk, legs) {
    const n = O.T.length, R = rec(); let last = n; if (brk !== undefined && brk !== null) last = Math.min(n, Math.round(brk / DT) + 1);
    for (let i = 0; i < last; i++) { const o = offs(K, O.T[i]), f = dir(O.TRK[i]), r = dir(O.TRK[i] + 90); put(R, { t: O.T[i], x: O.X[i] + (f.x * o[0] + r.x * o[1]) / 1000, z: O.Z[i] + (f.z * o[0] + r.z * o[1]) / 1000, ft: O.FT[i] + o[2] / 1000 / F, trk: O.TRK[i], bank: 0, kt: O.KT[i] }); }
    for (let i = 0; i < last; i++) { const a = Math.max(0, i - 2), b = Math.min(last - 1, i + 2), dx = R.X[b] - R.X[a], dz = R.Z[b] - R.Z[a], L = Math.hypot(dx, dz); if (L > 0.004) { R.TRK[i] = brg({ x: 0, z: 0 }, { x: dx, z: dz }); R.KT[i] = L / ((b - a) * DT) * 1000 / KTS; } else if (i) R.TRK[i] = R.TRK[i - 1]; }
    for (let i = 0; i < last; i++) { const a = Math.max(0, i - 6), b = Math.min(last - 1, i + 6), w = w1(R.TRK[b] - R.TRK[a]) / Math.max(DT, (b - a) * DT) * D; R.BANK[i] = cl(Math.atan(w * R.KT[i] * KTS / G) / D, -60, 60); }
    if (last < n) { const j = last - 1, E = flyLegs({ t: 0, x: R.X[j], z: R.Z[j], ft: R.FT[j], trk: R.TRK[j], kt: R.KT[j], bank: R.BANK[j] }, legs, O.T[n - 1] - R.T[j]); for (let i = 1; i < E.T.length && R.T.length < n; i++) put(R, { t: R.T[j] + E.T[i], x: E.X[i], z: E.Z[i], ft: E.FT[i], trk: E.TRK[i], bank: E.BANK[i], kt: E.KT[i] }); }
    return R;
  }
  function intercept(k) {
    const key = 'int' + k; if (memo[key]) return memo[key];
    const I = INT[k], s0 = I.start || { x: -6, z: -14, ft: 7000, trk: 90, kt: 250 }, A = flyLegs(s0, I.A, I.end), R = { key, int: k, own: I.own, oth: 'f18', end: I.end, A, I };
    if (I.race) {
      // Rennbahn: 210 kt, Bahn 170 m links neben der Cessna, dann Linkskurve, zurück, Linkskurve und wieder vorbei
      const p = t => at(A, t);
      const S = { t: 0, x: s0.x - 0.85, z: s0.z - 0.17, ft: s0.ft + 60, trk: 90, kt: 205 }, Q = rec(); let ph = 0, s = Object.assign({ bank: 0 }, S); put(Q, s);
      R.passes = [];
      while (s.t < I.end - 1e-6) {
        const o = p(s.t), f = dir(o.trk), r = dir(o.trk + 90), dx = s.x - o.x, dz = s.z - o.z, lon = dx * f.x + dz * f.z, lat = dx * r.x + dz * r.z; let want, mb = 42, frc = 0;
        if (ph === 0) { want = w3(o.trk - cl((lat + 0.17) * 160, -35, 35)); if (Math.abs(lon) < 0.05 && (!R.passes.length || s.t - R.passes[R.passes.length - 1] > 10)) R.passes.push(s.t); if (lon > 0.75) ph = 1; }
        if (ph === 1) { want = w3(o.trk + 180); frc = -1; if (Math.abs(w1(want - s.trk)) < 6 && lon < -0.2) ph = 2; else if (Math.abs(w1(want - s.trk)) < 20) frc = 0; }
        if (ph === 2) { want = w3(o.trk); frc = -1; if (Math.abs(w1(want - s.trk)) < 40) { ph = 0; frc = 0; } }
        let e = w1(want - s.trk); if (frc && Math.sign(e) !== frc && Math.abs(e) > 20) e = frc * (360 - Math.abs(e));
        s.bank += cl(cl(e * 1.6, -mb, mb) - s.bank, -30 * DT, 30 * DT); s.trk = w3(s.trk + G * Math.tan(s.bank * D) / (s.kt * KTS) / D * DT); const d = dir(s.trk); s.x += d.x * s.kt * KTS / 1000 * DT; s.z += d.z * s.kt * KTS / 1000 * DT; s.t += DT; put(Q, s);
      }
      R.B = Q; R.rockL = R.passes.map(t => [t - 3.5, t + 4.5]); R.navL = R.rockL; R.rockA = [[27, 34]]; R.navA = [[27, 34]]; R.cpa = closest(A, Q); return (memo[key] = R);
    }
    let brk = I.brk; if (I.brkF) { for (let i = 0; i < A.T.length; i++) if (I.brkF({ x: A.X[i], z: A.Z[i] }) && A.T[i] > 60) { brk = A.T[i]; break; } } R.brk = brk;
    R.B = formation(A, I.lead, brk, breakLeg); R.C = I.wing ? formation(A, I.wing, brk === undefined ? null : brk + 1.2, breakLeg) : null; for (const q of ['rockL', 'rockA', 'navL', 'navA']) R[q] = I[q]; R.cpa = closest(A, R.B); return (memo[key] = R);
  }
  // Zustand der Lichter und Räder zur Zeit t: who = 'A' (wir), 'L' (Führer), 'W' (Rottenflieger)
  function sigState(R, t, who) {
    const I = R.I || {}, w = who === 'W' ? 'x' : who, o = { rock: rockAt(t, R['rock' + w], who === 'A' ? 13 : 28), nav: true, strobe: true, beacon: true, land: false, gear: 0, sig: '' };
    if (inW(t, R['nav' + w])) { o.nav = irr(t); o.sig = 'nav'; } if (inW(t, I['land' + w])) { o.land = true; o.sig = 'land'; } if (inW(t, I['gear' + w])) o.gear = 1;
    if (inW(t, I['flash' + w])) { o.land = irr(t); o.sig = 'flash'; }
    const al = (I['all' + w] || []).find(q => t >= q[0] && t <= q[1]); if (al) { const on = al[2] === 'reg' ? reg(t) : irr(t); o.nav = o.strobe = o.beacon = o.land = on; o.solid = true; o.sig = al[2]; }
    return o;
  }
  const phase = (R, t) => { let p = null; const P = R.passes ? R.I.ph.map((q, i) => i === 3 && R.passes[1] ? [R.passes[1] - 6, q[1], q[2]] : q) : R.I.ph; for (const q of P) if (t >= q[0]) p = q; return p; };
  // Sprechgruppen nach Tabelle S11-3 (je zweimal gesendet)
  const PHR = { int: [['CALL SIGN', 'What is your call sign?'], ['FOLLOW', 'Follow me'], ['DESCEND', 'Descend for landing'], ['YOU LAND', 'Land at this aerodrome'], ['PROCEED', 'You may proceed']],
    own: [['CALL SIGN …', 'My call sign is …'], ['WILCO', 'Understood, will comply'], ['CAN NOT', 'Unable to comply'], ['REPEAT', 'Repeat your instruction'], ['AM LOST', 'Position unknown'], ['MAYDAY', 'I am in distress'], ['HIJACK', 'I have been hijacked'], ['LAND …', 'I request to land at …'], ['DESCEND', 'I require descent']] };

  /* ---------- Übungsfragen ---------- */
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const clock = r => { const h = Math.round(w3(r) / 30) % 12; return (h || 12) + ' o’clock'; };
  const BANK = [
    { type: 'rules', scene: { mode: 'enc', own: 'c172', oth: 'c172', chi: 270 }, q: 'You have the right of way. What does SERA require of you?', a: ['Maintain heading and speed, and still avoid a collision if needed', 'Climb 500 ft', 'Turn right by 30°', 'Nothing at all'], c: 0, why: 'The aircraft with the right of way maintains its heading and speed. This does not relieve the pilot-in-command from the duty to take the best action to avert a collision.' },
    { type: 'rules', scene: { mode: 'enc', own: 'c172', oth: 'ask21', chi: 250 }, q: 'Which order is correct when aircraft converge (the first gives way to the later ones)?', a: ['Aeroplane, airship, sailplane, balloon', 'Balloon, sailplane, airship, aeroplane', 'Sailplane, aeroplane, airship, balloon', 'Aeroplane, sailplane, airship, balloon'], c: 0, why: 'Power-driven aeroplanes give way to airships, sailplanes and balloons; airships to sailplanes and balloons; sailplanes to balloons.' },
    { type: 'rules', scene: { mode: 'enc', own: 'c172', oth: 'c172', chi: 0, over: 1 }, q: 'From what direction is an approach “overtaking”?', a: ['From behind, less than 70° off the other aircraft’s plane of symmetry', 'From behind, less than 110°', 'From any direction if you are faster', 'From behind, less than 45°'], c: 0, why: 'Less than 70° with the plane of symmetry of the aircraft being overtaken. At night you would then see its white tail light only.' },
    { type: 'rules', scene: { mode: 'enc', own: 'c172', oth: 'zep', chi: 20 }, q: 'How do you overtake another aeroplane in flight?', a: ['Alter heading to the right and keep clear until past', 'Alter heading to the left', 'Climb over it', 'Descend below it'], c: 0, why: 'The overtaking aircraft keeps out of the way by altering its heading to the right, whether climbing, descending or level.' },
    { type: 'rules', scene: { mode: 'enc', own: 'ask21', oth: 'ask21', chi: 20 }, q: 'A sailplane overtakes another sailplane. Which way may it turn?', a: ['Right or left', 'Right only', 'Left only', 'It may not overtake'], c: 0, why: 'SERA allows a sailplane that overtakes another sailplane to alter its course to the right or to the left.' },
    { type: 'rules', scene: { mode: 'land', land: 'lower' }, q: 'Two aeroplanes approach the aerodrome to land. Who goes first?', a: ['The lower one, but it may not cut in front of one on final', 'The higher one', 'The faster one', 'The one on the right'], c: 0, why: 'The higher gives way to the lower. The lower one may not use this to cut in front of, or overtake, an aircraft in the final stages of its approach.' },
    { type: 'rules', scene: { mode: 'land', land: 'glider' }, q: 'A Cessna 172 and a sailplane approach to land at the same time. Who gives way?', a: ['The Cessna 172', 'The sailplane', 'The higher one', 'The one on the left'], c: 0, why: 'Power-driven heavier-than-air aircraft give way to sailplanes.' },
    { type: 'rules', scene: { mode: 'land', land: 'emerg' }, q: 'On final you learn that another aircraft must land at once with an engine failure. You …', a: ['give way to it', 'continue, because you are on final', 'continue if you are lower', 'overtake it'], c: 0, why: 'An aircraft that is aware that another is compelled to land gives way to it.' },
    { type: 'rules', scene: { mode: 'enc', own: 'c172', oth: 'tow', chi: 285 }, q: 'What must you avoid when you keep out of the way of another aircraft?', a: ['Passing over, under or in front of it, unless well clear', 'Passing behind it', 'Turning right', 'Changing your speed'], c: 0, why: 'You avoid passing over, under or in front, unless well clear, and you take wake turbulence into account.' },
    { type: 'lights', scene: { mode: 'light', asp: 200 }, q: 'How wide are the arcs of the red, green and white navigation lights?', a: ['110°, 110°, 140°', '120°, 120°, 120°', '70°, 70°, 220°', '90°, 90°, 180°'], c: 0, why: 'Red and green each shine from straight ahead to 110° on their side. White covers the remaining 140° at the tail.' },
    { type: 'lights', scene: { mode: 'light', asp: 60, night: 0 }, q: 'An aircraft in flight by day is fitted with anti-collision lights. They …', a: ['must be displayed by day as well', 'are for the night only', 'are for clouds only', 'may never be switched off'], c: 0, why: 'Aircraft fitted with anti-collision lights display them by day too. The pilot may switch off or dim flashing lights if they affect the duties or dazzle an outside observer.' },
    { type: 'int', scene: { mode: 'int', int: 'ident' }, q: 'You are intercepted. Which transponder code do you select, unless ATC instructs otherwise?', a: ['7700', '7500', '7600', '2000'], c: 0, why: 'Mode A code 7700, and the emergency function of ADS-B or ADS-C if you have it. 7500 is unlawful interference, 7600 is radio failure.' },
    { type: 'int', scene: { mode: 'int', int: 's1' }, q: 'On which frequency do you call the interceptor?', a: ['121.500 MHz', '123.450 MHz', '118.000 MHz', '406 MHz'], c: 0, why: 'A general call on 121.5 MHz with your identity and the nature of the flight, repeated on 243 MHz if practicable.' },
    { type: 'int', scene: { mode: 'int', int: 's1' }, q: 'ATC tells you to turn right, the interceptor signals you to follow to the left. What do you do?', a: ['Follow the interceptor and ask ATC for clarification at once', 'Follow ATC', 'Hold your heading until they agree', 'Squawk 7600'], c: 0, why: 'If instructions conflict, request immediate clarification while you continue to comply with the interceptor.' },
    { type: 'int', scene: { mode: 'int', int: 's5' }, q: 'On 121.5 you want to say that you are unable to comply. The phrase is …', a: ['CAN NOT', 'NEGATIVE', 'UNABLE', 'STANDBY'], c: 0, why: 'The standard phrases for interception are CALL SIGN, WILCO, CAN NOT, REPEAT, AM LOST, MAYDAY, HIJACK, LAND and DESCEND, each sent twice.' },
    { type: 'int', scene: { mode: 'int', int: 'slow' }, q: 'The interceptor is much faster and flies race-tracks beside you. What does it do each time it passes?', a: ['Rocks its wings', 'Fires flares', 'Lowers its gear', 'Turns its lights off'], c: 0, why: 'If you cannot keep pace, the interceptor flies race-track patterns and rocks its wings each time it passes.' },
  ];
  function shuffle(q, r) { const n = q.a.length, I = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [I[i], I[j]] = [I[j], I[i]]; } return Object.assign({}, q, { a: I.map(i => q.a[i]), c: I.indexOf(q.c) }); }
  function genRow(r) {
    const O = ['c172', 'c172', 'c172', 'dash8', 'ask21', 'zep'], H = ['c172', 'dash8', 'ask21', 'zep', 'bal', 'tow', 'c172', 'a321']; let own, oth, chi, d, n = 0;
    do { own = O[Math.floor(r() * O.length)]; oth = H[Math.floor(r() * H.length)]; chi = Math.floor(r() * 24) * 15; d = decide(own, oth, chi); n++; } while (n < 200 && (d.rule === 'none' || d.close < 0.02 || Math.abs(180 - Math.abs(d.relOth) - OVER) < 6 || Math.abs(180 - Math.abs(d.rel) - OVER) < 6 || Math.abs(Math.abs(w1(chi - 180)) - HEAD_TOL) < 4 || (d.rule === 'right' && Math.abs(d.rel) < 8)));
    const side = Math.abs(d.rel) < 6 ? 'dead ahead' : 'at your ' + clock(d.rel), mv = d.rule === 'head' ? 'coming towards you' : d.rule === 'over' ? (d.give === 'own' ? 'and you catch up from behind' : 'and it catches up from behind') : w1(chi) > 0 ? 'crossing from left to right' : 'crossing from right to left';
    const q = `You fly ${/^[AEIOU]/.test(TYPES[own].n) ? 'an' : 'a'} ${TYPES[own].n}. ${oth === 'tow' ? 'A Cessna 172 towing a sailplane' : (/^[AEIOU]/.test(TYPES[oth].n) ? 'An ' : 'A ') + TYPES[oth].n} at the same level is ${side}, ${mv}. Its bearing does not change. Who gives way?`;
    return { type: 'row', scene: { mode: 'enc', own, oth, chi }, q, a: ['You give way', 'The other aircraft gives way', 'Both turn right', 'Nobody, both keep heading and speed'], c: { own: 0, oth: 1, both: 2 }[d.give], why: d.why, keep: 1 };
  }
  function genLight(r) {
    const k = Math.floor(r() * 4);
    if (k < 2) { let b; do { b = Math.floor(r() * 36) * 10 - 180; } while (Math.abs(Math.abs(b) - 110) < 8 || (b !== 0 && Math.abs(b) < 15)); const s = lights(b, 1), nm = s.length === 2 ? 'both' : s[0], A = { red: 'It flies from right to left: you see its left side', green: 'It flies from left to right: you see its right side', white: 'You see its tail: it flies away from you', both: 'It comes straight at you' }, ks = ['red', 'green', 'white', 'both'];
      return { type: 'lights', scene: { mode: 'light', asp: b, night: 1 }, q: `At night you see ${s.length === 2 ? 'a red and a green light side by side' : 'only the steady ' + s[0] + ' light of another aircraft'} at your level. What does it do?`, a: ks.map(x => A[x]), c: ks.indexOf(nm), why: { red: 'Red is on its left wing, visible up to 110° from the nose. You look at its left side.', green: 'Green is on its right wing. You look at its right side.', white: 'The white light covers 140° at the tail. If you close in on it, you are overtaking.', both: 'Red and green together are visible only from straight ahead: head-on. Both turn right.' }[nm] }; }
    if (k === 2) return { type: 'lights', scene: { mode: 'enc', own: 'c172', oth: 'c172', chi: 270, night: 1, view: 'pilot' }, q: 'At night, a red light ahead to your right stays at the same bearing and gets brighter. You …', a: ['give way: it is on your right and converging', 'have the right of way', 'are being overtaken', 'see an aircraft flying away'], c: 0, why: 'You see its left side, it crosses from right to left, and it is on your right: you give way. Red means stop.' };
    return { type: 'lights', scene: { mode: 'enc', own: 'c172', oth: 'c172', chi: 90, night: 1, view: 'pilot' }, q: 'At night, a green light ahead to your left stays at the same bearing. Both aircraft are aeroplanes. Who gives way?', a: ['The other one: you are on its right', 'You', 'Both turn right', 'Nobody'], c: 0, why: 'You see its right side, so you are on its right. It gives way, you keep heading and speed.' };
  }
  function genInt(r) {
    const ks = ['s1', 's2', 's3', 's4', 's5', 's6'], k = ks[Math.floor(r() * 6)], S = SIG[k], own = S.who === 'own', o = ks.filter(x => x !== k).sort(() => r() - 0.5).slice(0, 3);
    if (r() < 0.5 || own) return { type: 'int', scene: { mode: 'int', int: k }, q: own ? `Which signal does the intercepted aircraft show to say: “${S.m}”` : `An interceptor gives this signal: ${S.sig.charAt(0).toLowerCase() + S.sig.slice(1)} What does it mean?`, a: own ? [S.sig, ...o.map(x => SIG[x].sig)] : [S.m, ...o.map(x => SIG[x].m)], c: 0, why: `Series ${S.n}: ${S.m} Answer: ${S.r}`, long: own };
    return { type: 'int', scene: { mode: 'int', int: k }, q: `The interceptor signals: “${S.m}” How do you acknowledge?`, a: [S.r, ...['s1', 's2', 's3'].filter(x => x !== k).map(x => SIG[x].r), 'Switch all lights on and off at regular intervals.'], c: 0, why: `Series ${S.n}. ${S.r}` };
  }
  function question(r, type, last) {
    const T0 = ['row', 'row', 'rules', 'lights', 'int']; let q, n = 0;
    do { const ty = type && type !== 'all' ? type : T0[Math.floor(r() * T0.length)], B = BANK.filter(b => b.type === ty); q = ty === 'row' ? genRow(r) : ty === 'rules' || r() < 0.4 ? B[Math.floor(r() * B.length)] : ty === 'lights' ? genLight(r) : genInt(r); } while (q.q === last && n++ < 30);
    return q.keep ? q : shuffle(q, r);
  }
  return { TYPES, CLS, OVER, HEAD_TOL, EC, NAV, SIG, INT, LAND, PHR, BANK, DT, w1, w3, dir, brg, geometry, decide, encounter, landing, intercept, at, closest, passesFront, sigState, phase, lights, lightText, question, genRow, genLight, genInt, rng, clock, flyLegs };
})();
if (typeof module !== 'undefined') module.exports = RA;
