// Rechenkern: Flugplatz als Netz (Rollwege, Pisten, Rollhalteorte, Schilder), Rollweg mit Kurven, Lage des Flugzeugs auf dem Weg
// (Bugrad auf der Linie, Hauptfahrwerk schleppt nach), Verkehr, Lichtsignale nach SERA Anhang 1, Funk und Übungsfragen.
// Koordinaten in Metern: x nach Westen (Landerichtung 27, x = 0 am Pistenanfang 27), z nach Norden. Ohne THREE, mit node prüfbar.
const TX = (() => {
  const DEG = Math.PI / 180, KT = 0.514444;
  const RWY = { L: 2800, W: 45, z: 0 }, AZ = -190, TW = 23, TLZ = -330;            // Piste 09/27, Rollweg A, Vorfeld-Rollgasse
  const X2 = { cx: 350, cz: AZ, ux: 0.5, uz: Math.sqrt(3) / 2, s0: -800, s1: 800, W: 30 }; // Piste 15/33: Richtung 330° = (0.5, 0.866)
  const x2p = s => [X2.cx + X2.ux * s, X2.cz + X2.uz * s];

  /* ---------- Knoten und Kanten ---------- */
  const N = {
    G: [1545, -402], TS: [1545, TLZ], TP: [1640, TLZ], T2: [1400, TLZ], T1: [900, TLZ], T0: [820, TLZ],
    J2: [1400, AZ], J1: [900, AZ], X: [350, AZ], E1: [14, AZ], JC: [1650, AZ], JD: [2786, AZ],
    R1: [14, 0], RB: [900, 0], RC: [1650, 0], RD: [2786, 0], R9: [2800, 0], R27: [0, 0], RW: [9000, 0], RE: [-9000, 0],
    XS: x2p(-800), XN: x2p(800), XO: x2p(4000),
  };
  // [von, nach, Name]
  const EDGES = [['TP', 'TS', 'TL'], ['TS', 'T2', 'TL'], ['T2', 'T1', 'TL'], ['T1', 'T0', 'TL'], ['T2', 'J2', 'N2'], ['T1', 'J1', 'N1'], ['J1', 'RB', 'B'], ['E1', 'R1', 'A1'], ['JC', 'RC', 'C'], ['JD', 'RD', 'D'],
    ['E1', 'X', 'A'], ['X', 'J1', 'A'], ['J1', 'J2', 'A'], ['J2', 'JC', 'A'], ['JC', 'JD', 'A'], ['R1', 'RB', 'RWY 27'], ['RB', 'RC', 'RWY 27'], ['RC', 'RD', 'RWY 27'], ['RD', 'RW', 'RWY 27'], ['G', 'TS', 'stand']];
  const NB = {}; for (const [a, b, n] of EDGES) { (NB[a] = NB[a] || {})[b] = n; (NB[b] = NB[b] || {})[a] = n; }
  const dirOf = (a, b) => { const p = N[a], q = N[b], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
  // Kurs: (x, z) = (−sin, cos); rechts von der Richtung (dx, dz) liegt (−dz, dx) in diesem Rahmen (Westen = +x, Norden = +z)
  const hdg = (dx, dz) => ((Math.atan2(-dx, dz) / DEG) % 360 + 360) % 360;
  // Abbiegen: 'left' | 'right' | 'straight' von Kante a→b auf b→c
  function turnOf(a, b, c) { const u = dirOf(a, b), v = dirOf(b, c), d = ((hdg(v[0], v[1]) - hdg(u[0], u[1]) + 540) % 360) - 180; return Math.abs(d) < 20 ? 'straight' : d < 0 ? 'left' : 'right'; }
  // Was ein Flugzeug von a kommend bei b wählen kann (Piste 27 nur in Startrichtung; Einbahn C nicht gegen die Richtung gesperrt, dafür rotes Schild)
  function choices(a, b) {
    const o = {};
    for (const c of Object.keys(NB[b] || {})) { if (c === a || c === 'G' || c === 'TP' || c === 'T0') continue; if ((b === 'RB' && c === 'R1') || (b === 'RC' && c === 'RB') || (b === 'RD' && c === 'RC')) continue; o[turnOf(a, b, c)] = c; }
    return o;
  }

  /* ---------- Rollhalteorte ---------- */
  // x, z: Lage auf der Mittellinie, ux, uz: Richtung zur Piste; rwy: geschützte Piste; pat: A, B (Leiter) oder I (Zwischenhalt)
  const HOLDS = [
    { id: 'H1', x: 14, z: -90, ux: 0, uz: 1, rwy: '27', pat: 'A', name: 'A1', sign: '27', loc: 'A1' },
    { id: 'H1C', x: 14, z: -112, ux: 0, uz: 1, rwy: '27', pat: 'B', name: 'A1 CAT II/III', sign: '27 CAT II/III', loc: 'A1', lvp: true },
    { id: 'HB', x: 900, z: -90, ux: 0, uz: 1, rwy: '27', pat: 'A', name: 'B', sign: '09-27', loc: 'B' },
    { id: 'HC', x: 1650, z: -90, ux: 0, uz: 1, rwy: '27', pat: 'A', name: 'C', sign: '09-27', loc: 'C' },
    { id: 'HD', x: 2786, z: -90, ux: 0, uz: 1, rwy: '27', pat: 'A', name: 'D', sign: '09', loc: 'D' },
    { id: 'HXW', x: 445, z: AZ, ux: -1, uz: 0, rwy: '33', pat: 'A', name: 'A, runway 15-33', sign: '15-33', loc: 'A' },
    { id: 'HXE', x: 255, z: AZ, ux: 1, uz: 0, rwy: '33', pat: 'A', name: 'A, runway 15-33', sign: '33-15', loc: 'A' },
    { id: 'I1', x: 900, z: -228, ux: 0, uz: 1, rwy: '', pat: 'I', name: 'N1', sign: '', loc: 'N1' },
    { id: 'I2', x: 1400, z: -228, ux: 0, uz: 1, rwy: '', pat: 'I', name: 'N2', sign: '', loc: 'N2' },
  ];
  const H = {}; HOLDS.forEach(h => { H[h.id] = h; });
  const HOT = [
    { id: 'HS 1', x: 900, z: -170, r: 75, t: 'N1 leads straight across A onto runway 27' },
    { id: 'HS 2', x: 350, z: AZ, r: 85, t: 'Taxiway A crosses runway 15-33' },
  ];
  const distX2 = (x, z) => Math.abs((x - X2.cx) * -X2.uz + (z - X2.cz) * X2.ux);     // Abstand von der Achse 15/33

  /* ---------- Schilder: x, z (Mitte), h = Rollrichtung des Lesers in Grad, p = Felder [Art, Text] ---------- */
  // Art: m = Gebot (weiss auf rot), l = Standort (gelb auf schwarz), d = Richtung/Ziel (schwarz auf gelb), v = Piste verlassen, n = NO ENTRY
  const SIGNS = [];
  // Rand des Rollwegs 11.5 m, Schild gut 9 m daneben; left/right aus Sicht des Lesers
  function sign(id, x, z, h, side, p, off) {
    const o = off === undefined ? TW / 2 + 9 : off, a = h * DEG, dx = -Math.sin(a), dz = Math.cos(a), k = side === 'r' ? 1 : side === 'l' ? -1 : 0;
    // rechts von (dx, dz): bei Kurs Nord (0, 1) liegt Osten rechts = (−1, 0) → (−dz, dx)
    SIGNS.push({ id, x: x - dz * o * k, z: z + dx * o * k, h, side, p });
  }
  sign('A1l', 14, -90, 0, 'l', [['l', 'A1'], ['m', '27']]); sign('A1r', 14, -90, 0, 'r', [['m', '27'], ['l', 'A1']]);
  sign('A1cl', 14, -112, 0, 'l', [['m', '27 CAT II/III']]); sign('A1cr', 14, -112, 0, 'r', [['m', '27 CAT II/III']]);
  for (const [k, x, t] of [['B', 900, '09-27'], ['C', 1650, '09-27'], ['D', 2786, '09']]) { sign(k + 'l', x, -90, 0, 'l', [['l', k], ['m', t]]); sign(k + 'r', x, -90, 0, 'r', [['m', t], ['l', k]]); }
  sign('Xwl', 445, AZ, 90, 'l', [['l', 'A'], ['m', '15-33']]); sign('Xwr', 445, AZ, 90, 'r', [['m', '15-33'], ['l', 'A']]);
  sign('Xel', 255, AZ, 270, 'l', [['l', 'A'], ['m', '33-15']]); sign('Xer', 255, AZ, 270, 'r', [['m', '33-15'], ['l', 'A']]);
  sign('N1', 900, -228, 0, 'l', [['d', '← A'], ['l', 'N1'], ['d', '↑ B'], ['d', 'A →']]);
  sign('N2', 1400, -228, 0, 'l', [['d', '← A'], ['l', 'N2'], ['d', 'A →']]);
  sign('Ae1', 948, AZ, 90, 'l', [['d', '← B'], ['l', 'A'], ['d', 'N1 →']]); sign('Aw1', 852, AZ, 270, 'l', [['d', '← N1'], ['l', 'A'], ['d', 'B →']]);
  sign('Ae2', 1448, AZ, 90, 'l', [['l', 'A'], ['d', 'N2 →']]); sign('Aw2', 1352, AZ, 270, 'l', [['d', '← N2'], ['l', 'A']]);
  sign('Ae0', 70, AZ, 90, 'l', [['d', '← A1'], ['l', 'A']]);
  sign('Aw3', 1602, AZ, 270, 'l', [['l', 'A']]);
  sign('NEl', 1650, -158, 0, 'l', [['n', 'NO ENTRY']]); sign('NEr', 1650, -158, 0, 'r', [['n', 'NO ENTRY']]);
  sign('Bi', 900, -62, 0, 'l', [['d', '← 1900m']]);
  sign('Vc', 1650, -90, 180, 'l', [['v', ''], ['l', 'C']], TW / 2 + 16); sign('Cd', 1650, -140, 180, 'l', [['d', '← APRON']]);
  sign('Vb', 900, -90, 180, 'l', [['v', ''], ['l', 'B']], TW / 2 + 16);
  sign('Xb', 842, 0, 270, 'l', [['d', '← B']], RWY.W / 2 + 12); sign('Xc', 1592, 0, 270, 'l', [['d', '← C']], RWY.W / 2 + 12); sign('Xd', 2728, 0, 270, 'l', [['d', '← D']], RWY.W / 2 + 12);
  const SIGN = {}; SIGNS.forEach(s => { SIGN[s.id] = s; });

  /* ---------- Weg aus Knoten: Geraden mit Bögen, alle DS m ein Punkt ---------- */
  const DS = 0.5, R_TWY = 32, WB = 16.9, NOSE = 5.1;                                 // Radstand A321neo 16.9 m, Radomspitze 5.1 m vor dem Bugrad
  function buildPath(pts, R) {
    const P = []; let last = null;
    const add = (x, z, c) => { if (last && Math.hypot(x - last[0], z - last[1]) < 1e-6) return; last = [x, z]; P.push([x, z, c]); };
    const line = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / DS)); for (let i = 0; i <= n; i++) add(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, 0); };
    let cur = pts[0].slice(); const corners = [];
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i], q = pts[i + 1];
      if (!q) { line(cur, p); break; }
      const u = [p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]], v = [q[0] - p[0], q[1] - p[1]], lu = Math.hypot(...u), lv = Math.hypot(...v); u[0] /= lu; u[1] /= lu; v[0] /= lv; v[1] /= lv;
      const cr = u[0] * v[1] - u[1] * v[0], dt = u[0] * v[0] + u[1] * v[1], th = Math.atan2(Math.abs(cr), dt);
      if (th < 0.02) { line(cur, p); cur = p.slice(); corners.push({ i, s: (P.length - 1) * DS }); continue; }
      const r = (R && R[i]) || R_TWY, t = Math.min(r * Math.tan(th / 2), lu * 0.95, lv * 0.95), rr = t / Math.tan(th / 2), sg = Math.sign(cr);
      const a = [p[0] - u[0] * t, p[1] - u[1] * t], c = [a[0] - u[1] * rr * sg, a[1] + u[0] * rr * sg];
      line(cur, a); corners.push({ i, s: (P.length - 1) * DS });
      const n = Math.max(2, Math.round(rr * th / DS)), a0 = Math.atan2(a[1] - c[1], a[0] - c[0]);
      for (let k = 1; k <= n; k++) { const w = a0 + sg * th * k / n; add(c[0] + Math.cos(w) * rr, c[1] + Math.sin(w) * rr, sg / rr); }
      cur = P[P.length - 1].slice(0, 2);
    }
    // Hauptfahrwerk schleppt nach (Schleppkurve): Abstand zum Bugrad bleibt der Radstand
    const n = P.length, M = new Float64Array(n * 2), S = new Float64Array(n);
    let mx = P[0][0] - (P[1][0] - P[0][0]) / Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]) * WB, mz = P[0][1] - (P[1][1] - P[0][1]) / Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]) * WB;
    for (let i = 0; i < n; i++) { if (i) S[i] = S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); const dx = P[i][0] - mx, dz = P[i][1] - mz, l = Math.hypot(dx, dz); mx = P[i][0] - dx / l * WB; mz = P[i][1] - dz / l * WB; M[2 * i] = mx; M[2 * i + 1] = mz; }
    return { P, M, S, len: S[n - 1], corners };
  }
  const idx = (path, s) => { const S = path.S; let a = 0, b = S.length - 1; if (s <= 0) return 0; if (s >= S[b]) return b - 1; while (b - a > 1) { const m = (a + b) >> 1; if (S[m] <= s) a = m; else b = m; } return a; };
  // Lage bei s: Bugrad (nx, nz), Hauptfahrwerk (x, z), Richtung (dx, dz), Krümmung
  function poseAt(path, s) {
    const i = idx(path, s), j = Math.min(path.P.length - 1, i + 1), u = Math.max(0, Math.min(1, (s - path.S[i]) / Math.max(1e-9, path.S[j] - path.S[i]))), L = (a, b) => a + (b - a) * u;
    const nx = L(path.P[i][0], path.P[j][0]), nz = L(path.P[i][1], path.P[j][1]), x = L(path.M[2 * i], path.M[2 * j]), z = L(path.M[2 * i + 1], path.M[2 * j + 1]), l = Math.hypot(nx - x, nz - z) || 1;
    return { nx, nz, x, z, dx: (nx - x) / l, dz: (nz - z) / l, c: path.P[j][2], h: hdg((nx - x) / l, (nz - z) / l) };
  }
  const pathOf = (nodes, R) => buildPath(nodes.map(n => typeof n === 'string' ? N[n] : n), R);
  // Rollhalteorte auf einem Weg: s des Bugrads, an dem die Radomspitze die Linie erreicht
  function holdsOn(path) {
    const out = [];
    for (const h of HOLDS) { let best = null; for (let i = 1; i < path.P.length; i++) { const p = path.P[i], q = path.P[i - 1], d = Math.abs(p[0] - h.x) + Math.abs(p[1] - h.z); if (d < 1 && (!best || d < best.d)) { const l = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1; best = { d, i, dt: ((p[0] - q[0]) * h.ux + (p[1] - q[1]) * h.uz) / l }; } }
      if (best) out.push({ h, s: path.S[best.i] - NOSE, sLine: path.S[best.i], toward: best.dt > 0.5 }); }
    return out.sort((a, b) => a.s - b.s);
  }
  // Knoten auf dem Weg: s, an dem der Bogen beginnt
  /* ---------- Tempo ---------- */
  const V_TURN = 10 * KT, ACC = 0.7, DEC = 1.3;
  // höchstes Tempo bei s, damit die nächste Kurve mit 10 kt und der Halt bei stop erreicht wird
  function vMax(path, s, stop) {
    let v = 99;
    const look = 140; for (let d = 0; d <= look; d += 4) { const j = Math.min(path.P.length - 1, idx(path, s + d) + 1); if (Math.abs(path.P[j][2]) > 0.004 && s + d <= path.len) { v = Math.min(v, Math.sqrt(V_TURN * V_TURN + 2 * DEC * 0.6 * Math.max(0, d - 3))); if (d === 0) break; } }
    if (stop !== null && stop !== undefined) v = Math.min(v, Math.sqrt(Math.max(0, 2 * DEC * 0.62 * (stop - s))));
    return v;
  }
  const stopDist = v => v * v / (2 * DEC);

  /* ---------- Verkehr ---------- */
  // Landung auf 27: t in s seit dem Start der Szene, d0 = Abstand zur Schwelle (m), ga = Durchstart bei diesem Abstand (sonst null)
  const VAPP = 68, TD = 400;
  const LANDPATH = pathOf(['RE', 'RC', 'JC', 'J2', 'T2', 'T0'], { 1: 40, 2: 40, 4: 40 });
  function landing(t, d0, ga) {
    const xg = ga === null || ga === undefined ? null : -ga, x0 = -d0, x = x0 + VAPP * t, tan3 = Math.tan(3 * DEG);
    if (xg !== null && x > xg) { const d = x - xg; let y = 15 + -xg * tan3; const u = Math.min(1, d / 350); y = Math.max(8, y - 12 * u + d * 0.13 * u); return { x, z: 0, y, dx: 1, dz: 0, pitch: 3 + 9 * u, v: VAPP, ph: 'go-around' }; }
    if (x < TD) { const y0 = 15 - x * tan3, fl = Math.max(0, Math.min(1, (x + 60) / (TD + 60))); return { x, z: 0, y: Math.max(0, y0 > 0 ? y0 * (1 - fl * 0.35) * (x > 200 ? Math.max(0, (TD - x) / 200) : 1) : 0), dx: 1, dz: 0, pitch: 3 + 3 * fl, v: VAPP, ph: 'air' }; }
    const tt = (TD - x0) / VAPP, dt = t - tt, A = 2.3, v1 = 8, tb = (VAPP - v1) / A; let s;
    if (dt < tb) s = VAPP * dt - 0.5 * A * dt * dt; else s = VAPP * tb - 0.5 * A * tb * tb + v1 * (dt - tb);
    const nose = 9000 + TD + s + WB, p = poseAt(LANDPATH, Math.min(LANDPATH.len, nose));
    return { x: p.x, z: p.z, y: 0, dx: p.dx, dz: p.dz, pitch: Math.max(0, 6 - dt * 3), v: dt < tb ? VAPP - A * dt : nose < LANDPATH.len ? v1 : 0, ph: dt < tb ? 'roll' : 'taxi', nose, sp: dt < tb ? 1 : 0 };
  }
  // Start der Dash 8 auf Piste 33: rollt vom Anfang der Piste 33 los, hebt nach rund 950 m ab
  function dashTo(t) { const a = 2.1, VR = 58, tr = VR / a, sr = 0.5 * a * tr * tr; const s = t < 0 ? 0 : t < tr ? 0.5 * a * t * t : sr + VR * (t - tr) + 0.4 * (t - tr) * (t - tr);
    const p = x2p(-770 + s), up = Math.max(0, s - sr); return { x: p[0], z: p[1], y: up < 220 ? up * up * 0.00025 : up * 0.11 - 12.1, dx: X2.ux, dz: X2.uz, pitch: Math.min(9, up / 14), v: t < 0 ? 0 : Math.min(VR, a * t), s: -770 + s }; }
  // Dash 8 auf A nach Westen, biegt bei N2 auf das Vorfeld ab
  const GIVEPATH = pathOf([[430, AZ], 'J1', 'J2', 'T2', 'T1']);
  function dashTaxi(t, v, s0) { const s = Math.min(GIVEPATH.len, (s0 || 14) + Math.max(0, t) * (v || 8)), p = poseAt(GIVEPATH, s); return { x: p.x, z: p.z, y: 0, dx: p.dx, dz: p.dz, pitch: 0, v: s < GIVEPATH.len ? v || 8 : 0, s }; }

  /* ---------- Lichtsignale vom Turm (SERA, Anhang 1, 3.1) ---------- */
  const LIGHTS = [
    { id: 'gs', c: 'green', f: 0, n: 'Steady green', gnd: 'Cleared for take-off', air: 'Cleared to land' },
    { id: 'gf', c: 'green', f: 1, n: 'Green flashes', gnd: 'Cleared to taxi', air: 'Return for landing' },
    { id: 'rs', c: 'red', f: 0, n: 'Steady red', gnd: 'Stop', air: 'Give way to other aircraft and continue circling' },
    { id: 'rf', c: 'red', f: 1, n: 'Red flashes', gnd: 'Taxi clear of landing area in use', air: 'Aerodrome unsafe, do not land' },
    { id: 'wf', c: 'white', f: 1, n: 'White flashes', gnd: 'Return to starting point on the aerodrome', air: 'Land at this aerodrome and proceed to apron' },
    { id: 'py', c: 'red', f: 2, n: 'Red pyrotechnic', gnd: null, air: 'Notwithstanding any previous instructions, do not land for the time being' },
  ];
  const ACK = { gd: 'Move the ailerons or rudder', gn: 'Flash the landing lights twice', ad: 'Rock the wings (not on base or final)', an: 'Flash the landing lights twice' };

  /* ---------- Einwinker (SERA, Anhang 1, 4.1): Winkel stehen im Bild-Teil ---------- */
  const MARSH = [
    { id: 'gate', n: 'Identify gate', d: 'Both arms straight up above the head, wands pointing up.' },
    { id: 'ahead', n: 'Straight ahead', d: 'Arms bent at the elbows, wands moving up and down from chest to head.' },
    { id: 'left', n: 'Turn left', d: 'The marshaller\'s right arm points out sideways, the left hand beckons. The faster the beckoning, the tighter the turn.' },
    { id: 'right', n: 'Turn right', d: 'The marshaller\'s left arm points out sideways, the right hand beckons. The faster the beckoning, the tighter the turn.' },
    { id: 'slow', n: 'Slow down', d: 'Extended arms pat downwards, wands moving between waist and knees.' },
    { id: 'stop', n: 'Normal stop', d: 'Arms out to the sides, then slowly up until the wands cross above the head.' },
    { id: 'estop', n: 'Emergency stop', d: 'Arms go up abruptly and the wands cross above the head.' },
    { id: 'brakes', n: 'Set brakes', d: 'One hand just above the shoulder with open palm, then closed into a fist.' },
    { id: 'chocks', n: 'Chocks inserted', d: 'Arms straight up, wands jab inwards until they touch.' },
    { id: 'cut', n: 'Cut engines', d: 'One arm at shoulder level draws the wand across the throat.' },
  ];

  /* ---------- Schweregrade (ICAO Doc 9870) ---------- */
  const SEV = [
    { k: 'A', n: 'Serious incident', d: 'A collision was narrowly avoided.' },
    { k: 'B', n: 'Significant potential for collision', d: 'Separation decreased, and only a time-critical response may have avoided a collision.' },
    { k: 'C', n: 'Ample time or distance', d: 'There was ample time and/or distance to avoid a collision.' },
    { k: 'D', n: 'No immediate safety consequences', d: 'Wrong presence on the protected area, but no other traffic was affected.' },
    { k: 'E', n: 'Insufficient information', d: 'Missing or conflicting evidence prevents an assessment.' },
  ];
  // Schweregrad aus Abstand des Verkehrs zur Schwelle, wenn das Flugzeug über die Linie rollt (Lehrmodell)
  function severity(dist) { return dist === null ? 'D' : dist < 500 ? 'A' : dist < 1900 ? 'B' : 'C'; }

  /* ---------- Übungsfragen ---------- */
  function rng(seed) { let s = seed | 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const Q_SIGN = [
    { p: [['l', 'A']], a: 'You are on taxiway A', w: ['Taxiway A is ahead', 'Turn here for taxiway A', 'Do not enter taxiway A'], y: 'Yellow on black is a location sign: it says where you are.' },
    { p: [['d', 'N2 →']], a: 'Taxiway N2 is to the right', w: ['You are on N2', 'Runway N2 begins here', 'Hold short of N2'], y: 'Black on yellow with an arrow is a direction sign.' },
    { p: [['m', '15-33']], a: 'Runway-holding position: do not pass without a clearance', w: ['Runway 15-33 is closed', 'You are on runway 15-33', 'Runway 15-33 has been vacated'], y: 'White on red is a mandatory instruction sign.' },
    { p: [['n', 'NO ENTRY']], a: 'Entry to this area is prohibited', w: ['Hold here for the marshaller', 'Entry only with taxi lights on', 'End of the ILS sensitive area'], y: 'NO ENTRY is a mandatory sign, often on one-way exits.' },
    { p: [['v', '']], a: 'You have vacated the runway when the whole aircraft is past this sign', w: ['Hold short of the runway here', 'Intermediate holding position', 'Closed taxiway'], y: 'The runway vacated sign shows the pattern A holding marking on yellow.' },
    { p: [['d', '← 1900m']], a: '1,900 m of take-off run remain to the left', w: ['The apron is 1,900 m to the left', 'The runway is 1,900 m long', 'RVR is 1,900 m'], y: 'The intersection take-off sign shows the remaining take-off run and its direction.' },
    { p: [['m', '27 CAT II/III']], a: 'Hold here when low visibility procedures are in force', w: ['Hold here in all weather', 'Runway 27 is only for CAT III aircraft', 'The ILS is out of service'], y: 'The CAT II/III holding position is further from the runway and protects the ILS sensitive area.' },
    { p: [['l', 'A'], ['m', '15-33']], a: 'You are on A, at the holding position of runway 15-33', w: ['You are on runway 15-33, crossing A', 'A leads to runway 15 only', 'A is closed at runway 15-33'], y: 'Black location sign: taxiway A. Red mandatory sign: runway 15-33 is ahead.' },
  ];
  const Q_GEN = [
    { q: 'ATC says: "Alpina 543, taxi to holding point A1, runway 27." Your route crosses runway 15-33. May you cross it?', a: 'No, I need an explicit clearance to cross', w: ['Yes, the taxi clearance includes all crossings', 'Yes, if I see no traffic', 'Yes, if the runway is not in use'], y: 'Every runway on the route needs its own clearance to cross, even an inactive one.', v: 'hold' },
    { q: 'The controller clears you to line up, but the red stop bar stays on. What do you do?', a: 'Hold and query the clearance', w: ['Line up, the voice clearance counts', 'Line up slowly with all lights on', 'Switch the stop bar off with the microphone button'], y: 'Never cross a lit stop bar. Stop and ask.', v: 'hold' },
    { q: 'You approach a holding position marking with the two dashed lines on your side. What does it mean?', a: 'You are leaving the runway and may cross it to vacate', w: ['You must hold here', 'The runway is closed', 'You are entering the runway'], y: 'Solid lines on your side: hold. Dashed lines on your side: you come from the runway and cross to vacate.', v: 'hold' },
    { q: 'Two aircraft taxi on converging tracks. Who gives way?', a: 'The one that has the other on its right', w: ['The one that has the other on its left', 'The lighter one', 'The slower one'], y: 'SERA.3210: the aircraft which has the other on its right gives way.', v: 'chase' },
    { q: 'Two aircraft taxi head-on towards each other. What does each of them do?', a: 'Stop, or where practicable turn right', w: ['Turn left', 'The heavier one has priority', 'Flash the landing lights and continue'], y: 'Head-on on the ground: both stop or, where practicable, alter course to the right.', v: 'chase' },
    { q: 'You are lost on the taxiways in fog. What is the first action?', a: 'Stop and tell ATC', w: ['Continue slowly to the next sign', 'Turn back to the apron', 'Follow the aircraft ahead'], y: 'Stop, tell ATC and ask for help. If you may be on a runway, vacate it at once.', v: 'cockpit' },
    { q: 'Which clearance is conditional?', a: '"Behind the landing A321, line up and wait behind"', w: ['"Hold short of runway 27"', '"Line up and wait"', '"Cross runway 33"'], y: 'A conditional clearance depends on other traffic. Both crews must see and identify it first.', v: 'above' },
    { q: 'What is a hot spot on an aerodrome chart?', a: 'A place with a history or risk of collision or runway incursion', w: ['A de-icing area', 'A jet blast area', 'A place with poor radio reception'], y: 'At hot spots pilots and drivers need heightened attention.', v: 'above' },
    { q: 'A red stop bar goes off and green centreline lights appear beyond it. Is that a clearance to enter the runway?', a: 'No, the voice clearance is needed as well', w: ['Yes, green means go', 'Yes, but only in low visibility', 'Only for vehicles'], y: 'The switched-off stop bar confirms the clearance, it does not replace it.', v: 'hold' },
    { q: 'A car crosses the active runway without a clearance. No aircraft is near. Is this a runway incursion?', a: 'Yes, vehicles and people count too', w: ['No, only aircraft count', 'No, because nothing was near', 'Only if the car stops on the runway'], y: 'Aircraft, vehicle or person: any incorrect presence on the protected area counts. With no traffic it is category D.', v: 'above' },
    { q: 'Which lights flash yellow in pairs at the sides of the holding position?', a: 'Runway guard lights', w: ['Stop bar lights', 'Taxiway edge lights', 'Intermediate holding position lights'], y: 'Runway guard lights (configuration A) warn that a runway is ahead.', v: 'hold' },
    { q: 'After landing, when is the runway vacated?', a: 'When the whole aircraft is past the holding position marking', w: ['When the nose leaves the runway edge', 'When the cockpit is past the marking', 'When the speed is below 30 kt'], y: 'The tail counts too: the entire aircraft must be beyond the runway-holding position.', v: 'above' },
    { q: 'Which letters are not used for taxiways?', a: 'I, O and X', w: ['A, B and C', 'N, S and W', 'Q and Z only'], y: 'I and O look like 1 and 0, X looks like a closed marking.', v: 'above' },
    { q: 'What colour are taxiway centreline and edge lights?', a: 'Centreline green, edge blue', w: ['Centreline blue, edge green', 'Centreline white, edge yellow', 'Centreline green, edge red'], y: 'Green centre, blue edge. Near a runway the exit centreline alternates green and yellow.', v: 'cockpit' },
  ];
  const shuffle = (R, a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  let lastQ = '';
  function makeQuestion(R, type) {
    const t = type || ['sign', 'light', 'marsh', 'rule'][Math.floor(R() * 4)]; let o;
    for (let k = 0; k < 12; k++) {
      if (t === 'sign') { const s = Q_SIGN[Math.floor(R() * Q_SIGN.length)]; o = { q: 'What does this sign tell you?', a: s.a, w: s.w, y: s.y, sign: s.p, key: s.a }; }
      else if (t === 'light') {
        const air = R() < 0.5, L = LIGHTS.filter(l => air || l.gnd), l = L[Math.floor(R() * L.length)], f = air ? 'air' : 'gnd';
        o = { q: air ? 'Your radio has failed and you are in flight. What does this signal from the tower mean?' : 'Your radio has failed and you are on the ground. What does this light from the tower mean?', a: l[f], w: shuffle(R, L.filter(x => x !== l).map(x => x[f])).slice(0, 3), y: `${l.n} ${air ? 'to an aircraft in flight' : 'to an aircraft on the ground'}: ${l[f].toLowerCase()}.`, light: l.id, air, key: l.id + f };
      } else if (t === 'marsh') { const m = MARSH[Math.floor(R() * MARSH.length)]; const no = m.id === 'stop' ? 'estop' : m.id === 'estop' ? 'stop' : ''; o = { q: 'What does the marshaller tell you?', a: m.n, w: shuffle(R, MARSH.filter(x => x !== m && x.id !== no).map(x => x.n)).slice(0, 3), y: m.d, marsh: m.id, key: m.id }; }
      else { const g = Q_GEN[Math.floor(R() * Q_GEN.length)]; o = { q: g.q, a: g.a, w: g.w, y: g.y, view: g.v, key: g.q }; }
      if (o.key !== lastQ) break;
    }
    lastQ = o.key;
    const all = shuffle(R, [o.a, ...o.w]);
    return Object.assign(o, { type: t, right: o.a, a: all, c: all.indexOf(o.a), why: o.y });
  }
  return { DEG, KT, RWY, AZ, TW, TLZ, X2, x2p, N, EDGES, NB, dirOf, hdg, turnOf, choices, HOLDS, H, HOT, distX2, SIGNS, SIGN, DS, WB, NOSE, R_TWY, buildPath, pathOf, poseAt, holdsOn, V_TURN, ACC, DEC, vMax, stopDist, VAPP, TD, landing, dashTo, dashTaxi, LIGHTS, ACK, MARSH, SEV, severity, rng, makeQuestion, Q_SIGN, Q_GEN };
})();
if (typeof module !== 'undefined') module.exports = TX;
