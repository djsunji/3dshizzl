// Rechenkern: sechs Beine (Stewart-Plattform), Flugabläufe, Bewegungsfilter (klassisches «Washout»), was der Körper spürt,
// Strahlengang im Spiegel, verspätetes Bild und die Geräteklassen. Ohne Bild und ohne Browser prüfbar (../pruefen.js).
// Längen in m, x nach vorn, y nach oben, z nach rechts. Pose = [vor, hoch, rechts, Rollen (rechts +), Nicken (Nase hoch +), Gieren (rechts +)].
const R = (function () {
  const D = Math.PI / 180, G = 9.81, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const lerp = (a, b, u) => a + (b - a) * u;
  const rng = seed => { let s = (seed * 7919) % 2147483647 || 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };

  /* ---------- Sechs Beine: Masse so gewählt, dass die Wege zum Datenblatt eines Hubs mit 60 Zoll passen (pruefen.js) ---------- */
  const HEX = { rb: 2.8, rp: 2.2, a: 8, b: 4, low: 2.0, H: 2.9987, stroke: 1.52, y0: 0.22 };       // Radien, halbe Paarwinkel (Grad), Höhe unten und in der Mitte
  const ring = (list, r) => list.map(d => [r * Math.cos(d * D), r * Math.sin(d * D)]);
  const BD = [], PD = []; for (let i = 0; i < 3; i++) { const c = 60 + 120 * i; BD.push(c - HEX.a, c + HEX.a); PD.push(c - 60 + HEX.b, c + 60 - HEX.b); }
  const BASE = ring(BD, HEX.rb).map(([x, z]) => [x, 0, z]), PLATE = ring(PD, HEX.rp).map(([x, z]) => [x, 0, z]);
  // Drehung: erst Rollen um x, dann Nicken um z, dann Gieren um y
  function rot(p, r, n, g) {
    let [x, y, z] = p, c = Math.cos(r), s = Math.sin(r); [y, z] = [y * c - z * s, y * s + z * c]; c = Math.cos(n); s = Math.sin(n); [x, y] = [x * c - y * s, x * s + y * c];
    c = Math.cos(g); s = Math.sin(g); return [x * c - z * s, y, x * s + z * c];
  }
  const joint = (q, i) => { const w = rot(PLATE[i], q[3], q[4], q[5]); return [w[0] + q[0], w[1] + q[1] + HEX.H, w[2] + q[2]]; };
  const legs = q => PLATE.map((_, i) => { const p = joint(q, i), b = BASE[i]; return Math.hypot(p[0] - b[0], p[1] - b[1], p[2] - b[2]); });
  const LMIN = (() => { const p = PLATE[0], b = BASE[0]; return Math.hypot(p[0] - b[0], HEX.low, p[2] - b[2]); })(), LMAX = LMIN + HEX.stroke, LMID = LMIN + HEX.stroke / 2;
  const use = q => legs(q).map(l => (l - LMIN) / HEX.stroke);                                       // 0 ganz eingefahren, 1 ganz ausgefahren
  const inside = q => use(q).every(u => u >= -1e-6 && u <= 1 + 1e-6);
  const NEUTRAL = [0, 0, 0, 0, 0, 0], DOWN = [0, HEX.low - HEX.H, 0, 0, 0, 0];
  // Pose auf den Rand des Möglichen zurückholen
  function limit(q) { if (inside(q)) return { q: q.slice(), hit: false }; let a = 0, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (inside(q.map(v => v * m))) a = m; else b = m; } return { q: q.map(v => v * a), hit: true }; }
  function reach(k, s) { let v = 0; const st = k < 3 ? 0.004 : 0.1 * D; for (let x = st; x < 4; x += st) { const q = NEUTRAL.slice(); q[k] = s * x; if (!inside(q)) break; v = x; } return v; }
  const MOOG = { surge: [1.30, 1.07], sway: 1.08, heave: 0.87, roll: 26.2, pitch: [26.5, 24.1], yaw: 33, vel: [1, 0.8, 1, 22, 21, 25], acc: 0.6 };   // Moog E60, einzelne Achsen

  /* ---------- Augpunkt: um ihn dreht der Rechner die Kabine, damit das Kippen den Kopf nicht wegzieht ---------- */
  const EYE = [0.75, 1.72, 0];                                                                      // im Rahmen der Plattform, Mitte zwischen den Piloten
  const about = (s, r, n, g) => { const w = rot(EYE, r, n, g); return [s[0] + EYE[0] - w[0], s[1] + EYE[1] - w[1], s[2] + EYE[2] - w[2], r, n, g]; };

  /* ---------- Flugabläufe: Lage und Beschleunigung des Flugzeugs ---------- */
  // ax: Beschleunigung nach vorn (m/s²), th: Längsneigung, ph: Querneigung (rad), n: Kraft entlang der Hochachse (g), v: Rollgeschwindigkeit am Anfang (m/s)
  const step = (t, a, b, r) => smooth(t, a, a + r) * (1 - smooth(t, b - r, b));
  const FLIGHTS = {
    takeoff: { nm: 'Take-off', T: 27, v0: 0, x0: 60, h0: 0, bump: t => (t > 2 && t < 14.8 ? 1 : 0),
      ax: t => 2.6 * smooth(t, 2, 3.6) * (1 - 0.16 * smooth(t, 4, 14)) * (1 - 0.62 * smooth(t, 13.6, 18)), th: t => 15 * D * smooth(t, 13.4, 18.2), ph: () => 0, n: t => 1 + 0.1 * step(t, 14, 17.5, 1),
      phases: [[0, 'Lined up', 'Level and still.'], [2, 'Take-off thrust', 'The platform jumps forward. This is the onset cue.'], [3.6, 'Out of travel', 'The cabin slides back and tilts up. Gravity takes over the push.'], [9, 'Steady push', 'The platform stands still, tilted. The pilot still feels thrust.'], [13.4, 'Rotate', 'Now the nose really goes up, in the picture and in the cabin.'], [19, 'Climb', 'Climbing at a steady angle: the tilt is real.']] },
    rto: { nm: 'Rejected take-off', T: 25, v0: 0, x0: 60, h0: 0, bump: t => (t > 2 && t < 20.4 ? 1 : 0),
      ax: t => 2.6 * smooth(t, 2, 3.6) * (1 - smooth(t, 11, 11.8)) - 3.9 * smooth(t, 11.8, 12.8) * (1 - smooth(t, 20.1, 20.4)) - 0.0 * t, th: () => 0, ph: () => 0, n: () => 1,
      phases: [[0, 'Lined up', 'Level and still.'], [2, 'Take-off thrust', 'Jump forward, then tilt up.'], [11, 'Stop!', 'The platform jumps back and tilts nose down. You hang in the straps.'], [15, 'Full braking', 'Nose down, held by gravity.'], [20.2, 'Standstill', 'The aircraft stops at once, the platform needs seconds to come level.']] },
    turn: { nm: 'Turn, 25° of bank', T: 26, v0: 110, x0: -6000, h0: 900, bump: () => 0, ax: () => 0, th: () => 2 * D, ph: t => 25 * D * step(t, 2, 20, 4.5), n: t => 1 / Math.cos(25 * D * step(t, 2, 20, 4.5)),
      phases: [[0, 'Straight and level', 'Picture and cabin agree.'], [2, 'Rolling in', 'The cabin rolls a little with you. Your inner ear is satisfied.'], [6.5, 'Steady turn', 'The cabin rolls back to level, the picture stays banked. Right, because a real turn feels level too.'], [15.5, 'Rolling out', 'A short roll the other way.'], [20, 'Straight and level', 'Back in the middle, ready for the next surprise.']] },
    steep: { nm: 'Steep turn, 45°', T: 26, v0: 125, x0: -6000, h0: 1500, bump: () => 0, ax: () => 0, th: () => 3 * D, ph: t => 45 * D * step(t, 2, 20, 5), n: t => 1 / Math.cos(45 * D * step(t, 2, 20, 5)),
      phases: [[0, 'Straight and level', '1 g in the aircraft and in the simulator.'], [2, 'Rolling in', 'A short push up, then the legs run out of room.'], [7, 'Steady turn', 'In the aircraft you weigh 41 % more. In the simulator you do not.'], [15, 'Rolling out', ''], [20, 'Straight and level', '']] },
    landing: { nm: 'Landing', T: 22, v0: 68, x0: -560, h0: 27, bump: t => (t > 8 && t < 21 ? 1 : 0),
      ax: t => -2.4 * smooth(t, 9.6, 11.4) * (1 - 0.5 * smooth(t, 17, 20)), th: t => (2.5 + 2.5 * smooth(t, 4.5, 7.5) - 5 * smooth(t, 9, 11.5)) * D, ph: () => 0, n: t => 1 + 0.1 * step(t, 4.6, 7.8, 1) + 0.55 * Math.exp(-(((t - 8.05) / 0.11) ** 2)) - 0.16 * Math.exp(-(((t - 8.4) / 0.16) ** 2)),
      phases: [[0, 'Final approach', 'Quiet. Gentle bumps from the air.'], [4.5, 'Flare', 'The nose comes up.'], [8, 'Touchdown', 'A short, hard bump. Short movements suit the legs best.'], [9.6, 'Braking', 'Jump back, then tilt nose down.']] },
  };
  const DT = 0.01;
  // Beschleunigung, Lage und Weg des Flugzeugs auf ein Raster rechnen
  function flight(k) {
    const F = FLIGHTS[k], n = Math.round(F.T / DT) + 1, A = { k, n, T: F.T, ax: [], th: [], ph: [], nz: [], fx: [], fy: [], v: [], x: [], h: [], psi: [] }; let v = F.v0, x = F.x0, h = F.h0, psi = 0;
    for (let i = 0; i < n; i++) {
      const t = i * DT, th = F.th(t), ph = F.ph(t); let ax = F.ax(t); if (v <= 0 && ax < 0) ax = 0;
      A.ax.push(ax); A.th.push(th); A.ph.push(ph); A.nz.push(F.n(t)); A.fx.push(ax + G * Math.sin(th)); A.fy.push(G * F.n(t)); A.v.push(v); A.x.push(x); A.h.push(h); A.psi.push(psi);
      v = Math.max(0, v + ax * DT); x += v * DT; psi += Math.tan(ph) * G / Math.max(60, v) * DT;
      if (k === 'takeoff') h += v * Math.sin(Math.max(0, th - 7 * D)) * 1.0 * DT; if (k === 'landing') h = Math.max(0, h - (t < 4.6 ? 3.5 : lerp(3.5, 0.55, smooth(t, 4.6, 7.4))) * DT * (h > 0 ? 1 : 0));
    }
    // Landung: Höhe so legen, dass die Räder bei 8 s aufsetzen
    if (k === 'landing') { const o = A.h[Math.round(8 / DT)]; A.h = A.h.map((q, i) => (i * DT >= 8 ? 0 : Math.max(0, q - o))); }
    return A;
  }
  /* ---------- Bewegungsfilter ---------- */
  // Einstellungen: ks Anteil Sprung, kt Anteil Kippen, rate höchste Kipprate (°/s), w Rückholfrequenz (rad/s)
  const SET = { ks: 0.5, kt: 0.9, rate: 3, w: 1.15 };
  const NOTICE = 3;                                                                                 // °/s: ab hier merkt man das Kippen (Versuche: 2 … 4)
  // Hochpass dritter Ordnung: folgt dem Anfang, kehrt von selbst in die Mitte zurück
  function washer(w, w1) { const s = { p: 0, v: 0, a: 0, l: 0 }; return (u, dt) => { s.l += (u - s.l) * w1 * dt; const e = u - s.l; s.a = e - 2 * w * s.v - w * w * s.p; s.v += s.a * dt; s.p += s.v * dt; return s; }; }
  function ride(k, set, on) {
    const o = Object.assign({}, SET, set), A = typeof k === 'string' ? flight(k) : k, F = FLIGHTS[A.k], n = A.n, mot = on !== false, S = { A, set: o, n, T: A.T, q: [], tilt: [], rate: [], surge: [], fx: [], fy: [], fz: [], hit: [], use: 0, over: 0, hits: 0 };
    const X = washer(o.w, 0.3), Y = washer(2.4, 0.8); let tl = A.fx[0] / G * o.kt, lp = A.fx[0], roll = 0, pit = 0; const P = [], tl0 = Math.asin(clamp(tl, -0.5, 0.5)); tl = tl0;
    for (let i = 0; i < n; i++) {
      const sx = X(o.ks * A.ax[i], DT), sy = Y(clamp(0.45 * (A.fy[i] - G), -5, 6), DT); lp += (A.fx[i] - lp) * 1.6 * DT;
      const want = Math.asin(clamp(o.kt * lp / G, -0.45, 0.45)), r = clamp((want - tl) * 2.2, -o.rate * D, o.rate * D); tl += r * DT;
      const j = Math.max(1, i), dph = (A.ph[j] - A.ph[j - 1]) / DT, dth = (A.th[j] - A.th[j - 1]) / DT; roll += (0.55 * dph - roll / 2.6) * DT; pit += (0.45 * dth - pit / 2.2) * DT;
      const t = i * DT, bz = F.bump(t) * 0.00012 * (Math.sin(t * 57) + 0.7 * Math.sin(t * 83 + 1)), q = mot ? about([sx.p, sy.p + bz, 0], roll, tl + pit, 0) : NEUTRAL.slice(), L = limit(q);
      S.q.push(L.q); S.hit.push(L.hit); if (L.hit) S.hits++; S.tilt.push(mot ? tl : 0); S.rate.push(mot ? r / D : 0); S.surge.push(mot ? sx.a : 0); P.push(L.q);
      for (const u of use(L.q)) S.use = Math.max(S.use, Math.abs(u - 0.5) * 2); if (mot && Math.abs(r) / D > NOTICE + 0.05) S.over++;
    }
    // gespürte Kraft am Kopf aus der wirklichen Bewegung: Beschleunigung des Augpunkts und Schwerkraft, in den Rahmen der Kabine gedreht
    const head = q => { const w = rot(EYE, q[3], q[4], q[5]); return [q[0] + w[0], q[1] + w[1], q[2] + w[2]]; }, w = 4, H = P.map(head);
    for (let i = 0; i < n; i++) {
      const a = [0, 1, 2].map(c => { const p = H[Math.max(0, i - w)][c], m = H[i][c], q = H[Math.min(n - 1, i + w)][c]; return i < w || i > n - 1 - w ? 0 : clamp((q - 2 * m + p) / (w * DT) ** 2, -14, 14); }), q = P[i], f = unrot([a[0], a[1] + G, a[2]], q[3], q[4], q[5]);
      S.fx.push(f[0]); S.fy.push(f[1]); S.fz.push(f[2]);
    }
    S.over *= DT; S.hits *= DT; return S;
  }
  function unrot(p, r, n, g) { let [x, y, z] = p, c = Math.cos(g), s = Math.sin(g); [x, z] = [x * c + z * s, -x * s + z * c]; c = Math.cos(n); s = Math.sin(n); [x, y] = [x * c + y * s, -x * s + y * c]; c = Math.cos(r); s = Math.sin(r); return [x, y * c + z * s, -y * s + z * c]; }
  // Note für die Einstellung: Abweichung der Kraft, bemerktes Kippen, Anschlag
  // onset: grösster Druck in den ersten zwei Sekunden, steady: danach im Mittel, beide als Anteil des Flugzeugs
  function score(S) {
    const I = t => Math.round(t / DT); let on = 0, st = 0, sa = 0; for (let i = I(2); i < I(3.3); i++) on = Math.max(on, S.fx[i]); for (let i = I(8); i < I(13); i++) { st += S.fx[i]; sa += S.A.fx[i]; }
    const onset = on / 2.6, steady = st / sa, pts = 45 * clamp(onset / 0.2, 0, 1) + 55 * clamp(1 - Math.max(0, 0.92 - steady) / 0.7, 0, 1) - (S.over > 0 ? 15 + 8 * S.over : 0) - (S.hits > 0 ? 30 + 8 * S.hits : 0);
    return { onset, steady, over: S.over, hits: S.hits, points: Math.round(clamp(pts, 0, 100)) };
  }
  const at = (L, t) => { const x = clamp(t / DT, 0, L.length - 1), i = Math.floor(x), j = Math.min(L.length - 1, i + 1), u = x - i; return Array.isArray(L[0]) ? L[i].map((v, k) => lerp(v, L[j][k], u)) : lerp(L[i], L[j], u); };
  const surgeTime = (a, s) => Math.sqrt(2 * s / a);                                                 // so lange reicht der Weg s bei der Beschleunigung a

  /* ---------- Sichtsystem: Hohlspiegel um die Piloten, Bildschirm bei halbem Radius ---------- */
  const MIR = { c: [0.75, 2.72, 0], r: 3.3, az: 100, up: 19, dn: -21 };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], mad = (a, d, k) => [a[0] + d[0] * k, a[1] + d[1] * k, a[2] + d[2] * k], len = a => Math.hypot(...a), nrm = a => { const l = len(a); return a.map(v => v / l); };
  function hitSphere(o, d, c, r, far) { const m = sub(o, c), b = dot(m, d), q = b * b - dot(m, m) + r * r; if (q < 0) return null; const t = -b + (far ? 1 : -1) * Math.sqrt(q); return t > 0 ? mad(o, d, t) : null; }
  const dirOf = (az, el) => [Math.cos(el * D) * Math.cos(az * D), Math.sin(el * D), Math.cos(el * D) * Math.sin(az * D)];
  // Sehstrahl vom Auge e in Richtung d zurückverfolgen: Spiegelpunkt M und Bildpunkt S auf dem Schirm
  function trace(e, d) { const M = hitSphere(e, d, MIR.c, MIR.r, true), n = nrm(sub(MIR.c, M)), r = mad(d, n, -2 * dot(d, n)); let best = null; const rs = MIR.r * 0.5; for (let t = 0.3; t < 4; t += 0.002) { const p = mad(M, r, t), q = len(sub(p, MIR.c)); if (q <= rs) { best = p; break; } } return { M, r, S: best }; }
  // gewöhnlicher Schirm: beide sehen denselben Punkt, aber in verschiedene Richtungen
  const EYES = [[EYE[0], EYE[1], -0.56], [EYE[0], EYE[1], 0.56]];
  function screenError(z) { const p = hitSphere(EYES[0], dirOf(0, 0), MIR.c, MIR.r, true), d = nrm(sub(p, [EYE[0], EYE[1], z])); return Math.atan2(d[2], d[0]) / D; }

  /* ---------- Versuch: gerade halten mit verspätetem Bild ---------- */
  // Knüppel → Rollrate; Böen stören. Der Zustand läuft im Programm, das Bild kommt um delay später.
  function plant(seed) { const r = rng(seed), W = [0, 1, 2, 3].map(i => [0.5 + 0.42 * i + 0.1 * r(), r() * 6.28, 7 - i * 1.2]); return { t: 0, ph: 0, p: 0, sum: 0, n: 0, log: [], step(stick, dt) { const g = W.reduce((s, [w, a, k]) => s + k * Math.sin(w * this.t + a), 0) * smooth(this.t, 0, 1.5); this.p += (stick * 38 - this.p) * dt / 0.3; this.ph += (this.p + g * 0.9) * dt; this.t += dt; this.log.push(this.ph); if (this.t > 2) { this.sum += this.ph * this.ph * dt; this.n += dt; } return this.ph; }, rms() { return this.n ? Math.sqrt(this.sum / this.n) : 0; } }; }
  // Rechnerpilot zum Prüfen: reagiert nach 0,25 s auf das Bild
  function robot(delay, seed) { const P = plant(seed || 5), dt = 1 / 60, see = []; let u = 0; for (let i = 0; i < 60 * 16; i++) { see.push(P.ph); const k = Math.max(0, i - Math.round((delay + 0.25) / dt)), k2 = Math.max(0, k - 6), e = see[k], de = (see[k] - see[k2]) / 0.1; u = clamp(-(0.085 * e + 0.022 * de), -1, 1); P.step(u, dt); } return P.rms(); }

  /* ---------- Geräteklassen (CS-FSTD(A)) ---------- */
  const LEVELS = {
    A: { axes: 'any, generic', dof: 3, fov: [45, 30], delay: 300, vib: false, zftt: 'no' }, B: { axes: '3: pitch, roll, heave', dof: 3, fov: [45, 30], delay: 300, vib: false, zftt: 'no' },
    C: { axes: 'all 6', dof: 6, fov: [180, 40], delay: 150, vib: false, zftt: '1,500 h or 250 sectors' }, D: { axes: 'all 6', dof: 6, fov: [180, 40], delay: 150, vib: true, zftt: '500 h or 100 sectors' },
  };
  return { D, G, clamp, smooth, lerp, rng, HEX, BASE, PLATE, rot, unrot, joint, legs, use, inside, limit, reach, LMIN, LMAX, LMID, NEUTRAL, DOWN, MOOG, EYE, EYES, about, FLIGHTS, flight, DT, SET, NOTICE, ride, score, at, surgeTime, MIR, hitSphere, dirOf, trace, screenError, plant, robot, LEVELS };
})();
if (typeof module !== 'undefined') module.exports = R;
