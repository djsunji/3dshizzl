// Rechenkern: Regeln und Schwellen, Druck in der Kabine, Flugwege, Abstellplätze, Abläufe. Ohne Browser prüfbar (../pruefen.js).
// Flugzeugrahmen: x nach vorn (0 = Station OX), y ab Radunterkante, z nach rechts. Station X = Meter ab der Nase.
const SEC = (function () {
  const DEG = Math.PI / 180, FT = 0.3048;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const norm = a => ((a % 360) + 360) % 360, diff = (a, b) => { const d = norm(a - b); return d > 180 ? d - 360 : d; };
  const OX = 21, FLY = 3.39;

  /* ---------- Schwellen ---------- */
  // Gesicherte Cockpittür (ORO.SEC.100 b): MCTOM in kg, MOPSC
  const doorNeeded = (m, s) => m > 54500 || (m > 45500 && s > 19) || s > 60;
  // Ausgewiesener Least-Risk Bomb Location: über 45 500 kg oder mehr als 60 Fluggäste
  const lrblNeeded = (m, s) => m > 45500 || s > 60;
  // Höhenversatz ohne Verbindung zu ATS (GM1 SERA.11005): halbe Staffelung
  const offsetFt = vsm => vsm === 2000 ? 1000 : 500;

  /* ---------- Ausgänge und Sitze ---------- */
  const EXITS = [];
  [[1, 5.33, 3.44], [2, 14.11, 3.55], [3, 24.50, 3.55], [4, 36.13, 3.44]].forEach(([n, X, y]) => [-1, 1].forEach(sd => EXITS.push({ id: n + (sd < 0 ? 'L' : 'R'), n, X, sd, x: OX - X, y })));
  const SEATS = [];
  for (let r = 0; r < 4; r++) for (const z of [-1.32, -0.62, 0.62, 1.32]) SEATS.push({ X: 6.33 + r * 0.89, z });
  [[9.75, 5], [14.86, 13], [25.25, 13]].forEach(([X0, n]) => { for (let r = 0; r < n; r++) for (const z of [-1.5, -1.0, -0.49, 0.49, 1.0, 1.5]) SEATS.push({ X: X0 + r * 0.737 + 0.13, z }); });
  const NPAX = SEATS.length;
  // Sitz nahe an (X, z)
  const seatAt = (X, z) => { let b = 0, d = 1e9; SEATS.forEach((s, i) => { const q = Math.abs(s.X - X) + Math.abs(s.z - z) * 0.8; if (q < d) { d = q; b = i; } }); return b; };
  // Der Fund liegt unter diesem Sitz; dazu die besonderen Fluggäste und der störende Fluggast
  const ART = seatAt(20.9, 0.49), UNR = seatAt(17.9, -0.49), DEP = [seatAt(33.8, -1.0), seatAt(33.8, -1.5), seatAt(33.8, -0.49)], ARMED = seatAt(28.0, 0.49);
  const FIX = [ART, UNR, ARMED, ...DEP];
  const CLEAR = 4.2;                                          // so weit (m) um den Fund werden die Reihen geräumt (Lehrwert)
  // Rund die Hälfte der Sitze sind besetzt, damit man Leute umsetzen kann
  const taken = SEATS.map((s, i) => i !== ART && (FIX.includes(i) || (i * 0.61803 + 0.13) % 1 < 0.48));
  // Umsetzen: wer in der Zone sitzt, bekommt den nächsten freien Platz ausserhalb. o: { zones: [[X, r]], z?: Seite }
  function reseat(zones, only) {
    const out = {}, free = SEATS.map((s, i) => i).filter(i => !taken[i] && i !== ART && !zones.some(([X, r]) => Math.abs(SEATS[i].X - X) < r));
    SEATS.forEach((s, i) => { if (!taken[i] || (only && !only(i)) || !zones.some(([X, r]) => Math.abs(s.X - X) < r)) return;
      free.sort((a, b) => Math.abs(SEATS[a].X - s.X) - Math.abs(SEATS[b].X - s.X)); const j = free.shift(); if (j !== undefined) out[i] = j; });
    return out;
  }

  /* ---------- Druck ---------- */
  const psi = ft => { const h = ft * FT; return (h <= 11000 ? 1013.25 * Math.pow(1 - 0.0065 * h / 288.15, 5.25588) : 226.32 * Math.exp(-(h - 11000) / 6341.62)) * 0.0145038; };
  const dp = (alt, cab) => psi(cab) - psi(alt);
  // Was die Lage bedeutet: 'high' voller Differenzdruck, 'mid', 'low' höchstens etwa 1 psi
  const dpLevel = d => d > 4 ? 'high' : d > 1.05 ? 'mid' : 'low';

  /* ---------- Flug: Orte im Bild in Metern, y in Fuss über FL350; Zeit in Sekunden der Szene ---------- */
  const V0 = 60;                                              // Fahrt im Bild (m/s): stark verlangsamt
  const FT_ = { SEIZE: 12, CODE: 20, CONF: 30, CLEAR: 40, TURN: 56, OFF: 46, LEVEL: 54, PASS: 78, END: 104 };
  // Kurs (Grad, 0 = +x, positiv nach rechts) und Höhe
  function ownState(o, t) {
    if (o.fsc === 'sq') return { hdg: -48 * smooth(t, FT_.TURN, FT_.TURN + 12), ft: -3600 * smooth(t, FT_.TURN + 4, FT_.END + 14) };
    return { hdg: 35 * smooth(t, FT_.OFF, FT_.OFF + 9), ft: (o.off ? -offsetFt(o.vsm) : 0) * smooth(t, FT_.OFF - 3, FT_.LEVEL + 2) };
  }
  const _c = {};
  function ownPath(o) {
    const k = o.fsc + o.off + o.vsm; if (_c[k]) return _c[k]; const P = [], dt = 0.1; let x = 0, z = 0;
    for (let i = 0; i <= FT_.END / dt; i++) { const s = ownState(o, i * dt); P.push({ x, z, ft: s.ft, hdg: s.hdg }); x += Math.cos(s.hdg * DEG) * V0 * dt; z += Math.sin(s.hdg * DEG) * V0 * dt; } return (_c[k] = P);
  }
  function own(o, t) { const P = ownPath(o), u = clamp(t / 0.1, 0, P.length - 1), i = Math.min(P.length - 2, Math.floor(u)), f = u - i, a = P[i], b = P[i + 1]; return { x: lerp(a.x, b.x, f), z: lerp(a.z, b.z, f), ft: lerp(a.ft, b.ft, f), hdg: lerp(a.hdg, b.hdg, f) }; }
  // Anderer Verkehr: zwei Flugzeuge. Sie treffen zur Zeit tm in der Waagrechten auf den eigenen Weg.
  function traffic(o, t) {
    if (o.fsc === 'sq') { // ATC führt den Gegenverkehr auf gleicher Höhe weg
      const p = own(o, FT_.PASS - 18), a = 26 * smooth(t, FT_.CLEAR, FT_.CLEAR + 9), s = (FT_.PASS - 18 - t) * V0, turn = Math.max(0, t - FT_.CLEAR - 3) * V0 * 0.44;
      return [{ k: 'b789', x: p.x + s, z: -turn, ft: 0, hdg: 180 + a, moved: t > FT_.CLEAR }, { k: 'a359', x: own(o, 34).x + (34 - t) * V0, z: 130, ft: 1000, hdg: 180 }]; }
    const pass = (tm, ft, hdg, k) => { const p = own(o, tm), h = hdg * DEG, s = (t - tm) * V0; return { k, x: p.x + Math.cos(h) * s, z: p.z + Math.sin(h) * s, ft, hdg }; };
    return [pass(FT_.PASS, 0, 195, 'b789'), pass(FT_.PASS + 12, -o.vsm, 205, 'a359')];
  }
  const vsep = (o, t) => { const a = own(o, t); return traffic(o, t).map(q => ({ k: q.k, h: Math.hypot(q.x - a.x, q.z - a.z), v: Math.abs(q.ft - a.ft) })); };
  // Kleinster Höhenabstand, wenn die Wege sich kreuzen
  function minSep(o) { let m = 1e9; for (let t = 0; t <= FT_.END; t += 0.25) for (const q of vsep(o, t)) if (q.h < 150) m = Math.min(m, q.v); return m; }
  const levels = o => o.fsc === 'lost' && o.vsm === 2000 ? [-2000, 0, 2000] : [-1000, 0, 1000];
  const FL = ft => 'FL' + Math.round(350 + ft / 100);

  /* ---------- Flugplatz: Plätze zum Abstellen. Meter, Piste entlang x bei z = 0, Terminal bei z = −330 ---------- */
  const PR = 28;                                              // Halbmesser des Platzes
  const PADS = { a: { n: 'Stand A', x: -30, z: -258 }, b: { n: 'Pad B', x: 430, z: -268 }, c: { n: 'Pad C', x: 720, z: -262 }, d: { n: 'Pad D', x: -760, z: -250 } };
  // Hindernisse: Rechtecke [x0, x1, z0, z1]
  const OBST = [{ n: 'the terminal', r: [-250, 10, -347, -290], k: 'pub' }, { n: 'the aircraft on the next stand', r: [-152, -88, -290, -228], k: 'stand' }, { n: 'a parked aircraft', r: [-242, -178, -290, -228], k: 'stand' }, { n: 'the control tower', r: [42, 58, -348, -332], k: 'bld' }, { n: 'the hangars', r: [98, 242, -360, -313], k: 'bld' }, { n: 'the public road', r: [-1500, 1500, -418, -410], k: 'pub' }, { n: 'the fuel tanks', r: [392, 468, -356, -326], k: 'fuel' }];
  const PIPE_Z = -264, PIPE_X = [476, 1250];                  // unterirdische Treibstoffleitung
  const rectD = (x, z, r) => Math.hypot(Math.max(r[0] - x, 0, x - r[1]), Math.max(r[2] - z, 0, z - r[3]));
  function padCheck(id) {
    const p = PADS[id], L = OBST.map(o => ({ n: o.n, d: Math.max(0, rectD(p.x, p.z, o.r) - PR) })).sort((a, b) => a.d - b.d), near = L[0];
    const pipe = p.x > PIPE_X[0] + PR && p.x < PIPE_X[1] && Math.abs(p.z - PIPE_Z) < PR;
    return { near, d: near.d, pipe, far: near.d >= 100, ok: near.d >= 100 && !pipe };
  }
  // Rollweg vom Aufsetzen (Landung nach Westen) bis zum Platz
  function taxi(id) { const p = PADS[id], ex = id === 'a' || id === 'd' ? -400 : 200; return [[1000, 0], [ex, 0], [ex, -180], [p.x, -180], [p.x, p.z]]; }
  const GT = { STOP: 58, STAIR: 72, OUT: 78, RATE: 1.7, END: 190 };
  // Ort und Kurs auf dem Weg; Ecken sind gerundet
  const _t = {};
  function taxiPath(id) {
    if (_t[id]) return _t[id]; const W = taxi(id), P = [], R = 34;
    const push = (x, z) => { const l = P[P.length - 1]; if (!l || Math.hypot(x - l.x, z - l.z) > 0.01) P.push({ x, z, s: l ? l.s + Math.hypot(x - l.x, z - l.z) : 0 }); };
    push(...W[0]);
    for (let i = 1; i < W.length - 1; i++) { const a = W[i - 1], b = W[i], c = W[i + 1], l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]), r1 = Math.min(R, l1 / 2), r2 = Math.min(R, l2 / 2);
      const p = [b[0] + (a[0] - b[0]) / l1 * r1, b[1] + (a[1] - b[1]) / l1 * r1], q = [b[0] + (c[0] - b[0]) / l2 * r2, b[1] + (c[1] - b[1]) / l2 * r2];
      for (let k = 0; k <= 16; k++) { const u = k / 16, v = 1 - u; push(v * v * p[0] + 2 * u * v * b[0] + u * u * q[0], v * v * p[1] + 2 * u * v * b[1] + u * u * q[1]); } }
    push(...W[W.length - 1]); return (_t[id] = P);
  }
  function taxiAt(id, t) {
    const P = taxiPath(id), L = P[P.length - 1].s, u = clamp(t / GT.STOP, 0, 1), s = L * (u < 0.25 ? 1.75 * u : u < 0.8 ? 0.4375 + (u - 0.25) : 0.9875 + 0.0125 * smooth(u, 0.8, 1));
    const at = q => { q = clamp(q, 0, L); let i = 1; while (i < P.length - 1 && P[i].s < q) i++; const a = P[i - 1], b = P[i], f = (q - a.s) / Math.max(1e-6, b.s - a.s); return { x: lerp(a.x, b.x, f), z: lerp(a.z, b.z, f) }; };
    const p = at(s), a = at(s - 9), b = at(s + 9); return { x: p.x, z: p.z, yaw: Math.atan2(-(b.z - a.z), b.x - a.x) };
  }
  // Sammelplatz: 200 m gegen den Wind
  const assembly = (id, w) => ({ x: PADS[id].x + (w === 'w' ? -200 : 200), z: PADS[id].z });
  // Aussteigen über zwei Treppen (Türen 1L und 4L)
  const PAX = SEATS.map((s, i) => i).filter(i => taken[i]);
  function disembark() {
    const c = { '1L': 0, '4L': 0 }, L = PAX.map(i => ({ i, s: SEATS[i], e: SEATS[i].X < 20.5 ? '1L' : '4L' }));
    L.sort((a, b) => (a.e === '1L' ? a.s.X : 41 - a.s.X) - (b.e === '1L' ? b.s.X : 41 - b.s.X)); for (const p of L) { p.k = c[p.e]++; p.out = GT.OUT + p.k / GT.RATE; } return L;
  }

  /* ---------- Störende Fluggäste: vier Stufen (ICAO Doc 9811 / 8973) ---------- */
  const LEVELS = [null, { n: 'Disruptive behaviour', s: 'verbal', d: 'Shouting, refusing instructions. Stay calm, talk, give a clear warning.' }, { n: 'Physically abusive', s: 'pushing, hitting', d: 'Separate the people, move the neighbours, tell the flight deck. Restraint may be needed.' },
    { n: 'Life-threatening', s: 'weapon or serious violence', d: 'Restrain with help, flight crew compartment door stays locked, land as soon as practicable.' }, { n: 'Breach of the flight crew compartment', s: 'attempted or actual', d: 'Treated as unlawful interference. Door locked, code 7500, land as soon as practicable.' }];

  /* ---------- Kontrolle und Durchsuchung (Annex 17) ---------- */
  // Bereiche mit [Name, Station von, bis, y0, y1, halbe Breite]; in: gehört zur «aircraft security check»
  const AREAS = [{ n: 'Flight deck', in: 0, b: [1.7, 4.2, 3.4, 5.4, 1.5] }, { n: 'Forward galley and lavatory', in: 1, b: [4.3, 6.0, 3.4, 5.6, 1.8] }, { n: 'Cabin, forward', in: 1, b: [6.0, 14.6, 3.4, 5.6, 1.85] }, { n: 'Cabin, aft', in: 1, b: [14.7, 34.4, 3.4, 5.6, 1.85] }, { n: 'Aft galley and lavatories', in: 1, b: [34.5, 38.0, 3.4, 5.6, 1.8] }, { n: 'Forward hold', in: 1, b: [8.0, 15.5, 2.0, 3.25, 1.3] }, { n: 'Aft hold', in: 1, b: [23.6, 32.4, 2.0, 3.25, 1.3] }, { n: 'Exterior', in: 0, ext: 1, b: [0, 44, 0, 6, 2] }];
  const searchList = k => AREAS.filter(a => k === 'search' || a.in);
  return { DEG, FT, OX, FLY, clamp, lerp, smooth, norm, diff, doorNeeded, lrblNeeded, offsetFt, EXITS, SEATS, NPAX, seatAt, ART, UNR, DEP, ARMED, CLEAR, taken, reseat, psi, dp, dpLevel, V0, FT_, own, ownState, traffic, vsep, minSep, levels, FL,
    PR, PADS, OBST, PIPE_X, PIPE_Z, padCheck, taxi, taxiAt, GT, assembly, disembark, PAX, LEVELS, AREAS, searchList };
})();
if (typeof module !== 'undefined') module.exports = SEC;
