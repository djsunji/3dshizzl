// Rechenkern ohne Bild (auch mit node prüfbar: node orientierung/src/pruefen.js).
// Gleichgewichtsorgan als einfaches Modell: drei Bogengänge (je ein Hochpass erster Ordnung mit Schwelle) und die Otolithen
// (spüren die Richtung der Schwerkraft samt Beschleunigung). Daraus die gefühlte Lage, verglichen mit der wahren.
// Dazu Kurven fürs Auge (Stäbchen, Zapfen, Dunkelanpassung) und die Anflug-Täuschungen (geneigte, schmale Piste, Black hole).
// Achsen in der Rechnung wie in der Luftfahrt: x nach vorn, y nach rechts, z nach unten (NED); Winkel in Grad.
const R = (function () {
  const D = Math.PI / 180, G = 9.81;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const lerp = (a, b, u) => a + (b - a) * u;
  // Zeitverlauf: Rampe von Wert a (bis t0) zu Wert b (ab t1), linear
  const ramp = (t, t0, t1, a, b) => t <= t0 ? a : t >= t1 ? b : a + (b - a) * (t - t0) / (t1 - t0);

  /* ---------- Quaternionen [w, x, y, z] ---------- */
  const qMul = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
  const qConj = q => [q[0], -q[1], -q[2], -q[3]];
  const qNorm = q => { const n = Math.hypot(q[0], q[1], q[2], q[3]) || 1; return [q[0] / n, q[1] / n, q[2] / n, q[3] / n]; };
  const qAxis = (ax, ang) => { const n = Math.hypot(ax[0], ax[1], ax[2]); if (n < 1e-12 || Math.abs(ang) < 1e-12) return [1, 0, 0, 0]; const s = Math.sin(ang / 2) / n; return [Math.cos(ang / 2), ax[0] * s, ax[1] * s, ax[2] * s]; };
  // Vektor v vom Körper in die Welt drehen (q: Körper → Welt)
  const qRot = (q, v) => { const r = qMul(qMul(q, [0, v[0], v[1], v[2]]), qConj(q)); return [r[1], r[2], r[3]]; };
  // Euler ZYX (Kurs ψ, Längsneigung θ, Querneigung φ) → Quaternion
  function qEuler(psi, th, ph) {
    const cy = Math.cos(psi * D / 2), sy = Math.sin(psi * D / 2), cp = Math.cos(th * D / 2), sp = Math.sin(th * D / 2), cr = Math.cos(ph * D / 2), sr = Math.sin(ph * D / 2);
    return [cr * cp * cy + sr * sp * sy, sr * cp * cy - cr * sp * sy, cr * sp * cy + sr * cp * sy, cr * cp * sy - sr * sp * cy];
  }
  function euler(q) {
    const [w, x, y, z] = q;
    const ph = Math.atan2(2 * (w * x + y * z), 1 - 2 * (x * x + y * y));
    const th = Math.asin(clamp(2 * (w * y - z * x), -1, 1));
    const psi = Math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z));
    return { psi: psi / D, th: th / D, ph: ph / D };
  }
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const n = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };

  /* ---------- Gleichgewichtsorgan ---------- */
  // tc: Zeitkonstante der Kupula (s); th: Schwelle der Bogengänge als Drehrate am Ausgang (°/s, entspricht etwa 2 °/s²
  // während 1 s: «Mulder-Konstante»); tl: wie schnell das Gehirn die gefühlte Senkrechte den Otolithen angleicht (s).
  const VEST = { tc: 8, th: 2.0, tl: 10 };
  const gate = c => { const a = Math.abs(c), th = VEST.th; return a <= th * 0.6 ? 0 : a >= th ? 1 : (a - th * 0.6) / (th * 0.4); };

  /* ---------- Fälle: wahre Bewegung als Zeitverlauf ---------- */
  // Jeder Fall: T (s), Takt, und pro Zeitpunkt { ph, th, gam, V, head (Kopf nach unten, °), rate (Kurvenrate, °/s, sonst aus der Querneigung) }.
  // ctl(t, w) darf mit dem bisherigen Gefühl w steuern (Pilot fliegt nach Gefühl).
  const CASES = {
    // Drehstuhl: anlaufen, gleich schnell drehen, anhalten
    spin: { T: 90, chair: true, ev: [[0, 'Sitting still', 'Nothing moves, nothing is felt.'], [3, 'The chair starts turning', 'Turning faster and faster: the fluid lags and bends the cupula. You feel the turn.'], [9, 'Constant rate, 90°/s', 'The fluid catches up, the cupula springs back.'], [30, 'Feels like stopping', 'After 20–30 s at a steady rate the sensation of turning is gone, though the chair still turns.'], [50, 'The chair stops', 'The fluid runs on and bends the cupula the other way.'], [53, 'Feels like turning the other way', 'Although the chair stands still.'], [80, 'The feeling fades', '']],
      at: t => ({ rate: t < 3 ? 0 : t < 9 ? (t - 3) * 15 : t < 50 ? 90 : t < 53 ? 90 - (t - 50) * 30 : 0 }) },
    // Drehstuhl mit Kopfbewegung: Coriolis
    cor: { T: 60, chair: true, ev: [[0, 'Sitting still', ''], [3, 'The chair starts turning', 'You feel the turn.'], [9, 'Constant rate, 90°/s', ''], [30, 'Turning is no longer felt', 'The horizontal canals have adapted.'], [35, 'Head down, quickly', 'One canal leaves the plane of rotation, another one enters it.'], [36, 'Tumbling', 'Strong sensation of rolling and pitching at once: the Coriolis illusion. Often with nausea.']],
      at: t => ({ rate: t < 3 ? 0 : t < 9 ? (t - 3) * 15 : 90, head: ramp(t, 35, 35.6, 0, 50) }) },
    // Stuhl kippt langsam nach hinten
    tilt: { T: 40, chair: true, ev: [[0, 'Upright', ''], [3, 'Chair tilts back', 'The otoliths and the canals agree: you feel the tilt as it is.'], [13, 'Held at 20° nose up', 'Gravity now pulls along the macula: the otolithic membrane slides back.']],
      at: t => ({ th: ramp(t, 3, 13, 0, 20) }) },
    // Schlitten beschleunigt geradeaus, dann bremst er
    accel: { T: 44, chair: true, sled: true, ev: [[0, 'Standing', ''], [3, 'Accelerating forward', 'Inertia slides the otolithic membrane back, exactly as tilting back would.'], [9, 'Feels like tilting back', 'The longer the acceleration lasts, the more the brain believes it: the somatogravic illusion.'], [15, 'Constant speed', 'No acceleration: the feeling of tilt fades.'], [26, 'Braking', 'The membrane slides forward: feels like tilting forward.']],
      at: t => ({ acc: t < 3 ? 0 : t < 15 ? 3.6 : t < 26 ? 0 : t < 38 ? -3.6 : 0 }) },

    // Cessna 172 in Wolken: langsame Rolle unter der Schwelle, dann schnelles Zurückrollen
    leans: { T: 80, ac: 'c172', h0: 1500, V0: 52, ev: [[0, 'Level in cloud', 'No outside view. Only the instruments show the attitude.'], [5, 'Slow roll to the right', '0.5°/s: below the threshold of the canals. Nothing is felt.'], [35, '15° right bank', 'The aircraft turns gently. It feels perfectly level.'], [50, 'The pilot sees the attitude indicator', 'And rolls level with a normal roll rate: 10°/s.'], [51.5, 'The leans', 'Wings level, but it feels like a left bank. The pilot leans to the right.'], [72, 'The feeling fades', '']],
      at: t => ({ ph: t < 5 ? 0 : t < 35 ? (t - 5) * 0.5 : t < 50 ? 15 : t < 51.5 ? 15 - (t - 50) * 10 : 0, th: 3, gam: 0 }) },
    // Friedhofsspirale
    spiral: { T: 92, ac: 'c172', h0: 1700, V0: 52, ev: [[0, 'Level in cloud', ''], [3, 'Roll into a left turn', '25° bank, felt as a roll.'], [8, 'Steady turn, 5°/s', 'The canals adapt. After about 20 s the turn is no longer felt: it feels like level flight.'], [40, 'Bank creeps to 45°', 'Unnoticed, 1°/s. The nose drops, speed and descent rate grow.'], [52, 'Pilot pulls back', 'Feels level, sees the altimeter unwind and pulls. In a steep bank that only tightens the spiral.'], [62, 'Recovery on instruments', 'Wings level first, then pull out of the dive.'], [65, 'Feels like turning right', 'The canals report the stop as a turn the other way. Without instruments the pilot would roll back in.']],
      at: t => {
        const ph = t < 3 ? 0 : t < 5 ? -(t - 3) * 12.5 : t < 40 ? -25 : t < 60 ? -25 - (t - 40) : t < 62 ? -45 : t < 65 ? -45 + (t - 62) * 15 : 0;
        const gam = t < 40 ? 0 : t < 62 ? -smooth(t, 40, 58) * 12 : -12 * (1 - smooth(t, 63.5, 72));
        const V = t < 40 ? 52 : t < 64 ? 52 + smooth(t, 40, 62) * 22 : 74 - smooth(t, 64, 85) * 22;
        return { ph, gam, th: gam + 3 + (t > 52 && t < 62 ? 3 : 0) * smooth(t, 52, 54), V };
      } },
    // Coriolis im Flug: Kopf in einer langen Kurve senken
    corfly: { T: 60, ac: 'c172', h0: 1500, V0: 52, ev: [[0, 'Level in cloud', ''], [3, 'Roll into a steep left turn', '45° bank, 11°/s turn.'], [8, 'Steady turn', 'After 20–30 s the canals no longer report the turn.'], [35, 'Head down to the map', 'Quick head movement in the turn.'], [36, 'Coriolis illusion', 'Violent tumbling sensation: one of the most dangerous illusions in IMC.'], [42, 'Head up again', 'The tumbling sensation reverses and fades.']],
      at: t => ({ ph: t < 3 ? 0 : t < 6 ? -(t - 3) * 15 : -45, th: 3, gam: 0, head: ramp(t, 35, 35.6, 0, 60) - ramp(t, 42, 42.6, 0, 60) }) },
    // Durchstarten bei Nacht in der E195-E2: Pilot fliegt nach Gefühl oder nach Instrumenten
    somato: { T: 62, ac: 'e195', h0: 480, V0: 72, ctl: true, ev: [[0, 'Night approach', 'Dark terrain, no visible horizon.'], [6, 'Go-around: TOGA', 'Pitch up to 15°, strong acceleration.'], [12, 'Feels steeper than it is', 'The acceleration tilts the felt vertical back: the somatogravic illusion.'], [999, 'Pilot pushes', ''], [999, 'DON\'T SINK · PULL UP', ''], [999, 'Climbing on instruments', '']],
      at: (t, w, o) => {
        const A = t < 6 ? 0 : t < 34 ? 2.8 : t < 44 ? 1.2 : 0.3;
        let th = t < 6 ? 0 : t < 10 ? (t - 6) * 3.75 : 15;
        if (o.feel && t > 10 && w) {
          // nach Gefühl: der Pilot will 15° fühlen und nimmt dafür die Nase herunter (höchstens 2,5 °/s), bis GPWS warnt
          const want = 15 - (w.illu || 0);
          if (!w.gpws) th = Math.max(-5, clamp(want, w.th - 2 * 0.05, w.th + 2 * 0.05));
          else th = Math.min(15, w.th + 3 * 0.05);
        }
        const aoa = t < 6 ? 3 : t < 30 ? 6 - smooth(t, 6, 30) * 2 : 4;
        return { th, gam: t < 6 ? -3 : th - aoa, acc: A, ph: 0 };
      } },
  };

  // Lauf eines Falls rechnen: Stichproben alle 0,05 s
  function run(name, o) {
    o = o || {};
    const C = CASES[name], dt = 0.05, N = Math.round(C.T / dt);
    const out = [];
    let psi = 0, V = C.V0 || 0, h = C.h0 || 0, x = 0, y = 0, w = null;
    let qWH0 = null, c = [0, 0, 0], omPrev = [0, 0, 0], qF = null, vPrev = null, chairAng = 0;
    for (let i = 0; i <= N; i++) {
      const t = i * dt, s = C.at(t, w, o);
      const ph = s.ph || 0, th = s.th || 0, head = s.head || 0;
      // Kurvenrate: Stuhl gibt sie vor, im Flug folgt sie der Querneigung (koordinierte Kurve)
      let rate = s.rate !== undefined ? s.rate : V > 1 ? G * Math.tan(ph * D) / V / D : 0;
      if (i > 0) psi += rate * dt;
      if (C.chair) { chairAng = psi; }
      // Geschwindigkeit, Bahn, Höhe
      if (s.acc !== undefined && i > 0) V = Math.max(0, V + s.acc * dt);
      else if (s.V !== undefined) V = s.V;
      const gam = s.gam !== undefined ? s.gam : th;
      if (i > 0) { h += V * Math.sin(gam * D) * dt / 0.3048; x += V * Math.cos(gam * D) * Math.cos(psi * D) * dt; y += V * Math.cos(gam * D) * Math.sin(psi * D) * dt; }
      const vel = [V * Math.cos(gam * D) * Math.cos(psi * D), V * Math.cos(gam * D) * Math.sin(psi * D), -V * Math.sin(gam * D)];
      const acc = vPrev ? [(vel[0] - vPrev[0]) / dt, (vel[1] - vPrev[1]) / dt, (vel[2] - vPrev[2]) / dt] : [0, 0, 0];
      vPrev = vel;
      // Lage von Flugzeug (oder Stuhl) und Kopf
      const qAC = qEuler(psi, th, ph), qH = qAxis([0, 1, 0], -head * D), qWH = qMul(qAC, qH);
      // Drehrate im Kopf
      let om = [0, 0, 0];
      if (qWH0) { const dq = qMul(qConj(qWH0), qWH); const sgn = dq[0] < 0 ? -1 : 1; om = [2 * sgn * dq[1] / dt / D, 2 * sgn * dq[2] / dt / D, 2 * sgn * dq[3] / dt / D]; }
      qWH0 = qWH;
      // Bogengänge: Hochpass mit Schwelle
      const k = Math.exp(-dt / VEST.tc);
      if (i > 0) c = c.map((ci, j) => (ci + (om[j] - omPrev[j])) * k);
      omPrev = om;
      const p = c.map(ci => ci * gate(ci));
      // Otolithen: spezifische Kraft f = a − g im Kopf; «unten» = −f
      const fW = [acc[0], acc[1], acc[2] - G], fH = qRot(qConj(qWH), fW), downO = unit([-fH[0], -fH[1], -fH[2]]);
      // Gefühlte Lage des Kopfes: Drehraten aufsummieren, dann langsam zur Otolithen-Senkrechten ziehen
      if (!qF) qF = qWH.slice();
      else {
        const pr = p.map(v => v * D);
        qF = qNorm(qMul(qF, qAxis(pr, Math.hypot(pr[0], pr[1], pr[2]) * dt)));
        const downF = qRot(qConj(qF), [0, 0, 1]), ax = cross(downF, downO), sn = Math.hypot(ax[0], ax[1], ax[2]), ang = Math.atan2(sn, dot(downF, downO));
        if (sn > 1e-9) qF = qNorm(qMul(qF, qAxis(ax, -ang * dt / VEST.tl)));
      }
      // Gefühlte Lage des Flugzeugs (der Pilot weiss, wie sein Kopf zum Flugzeug steht)
      const qFA = qMul(qF, qConj(qH)), eF = euler(qFA), eR = euler(qAC);
      // Gefühlte Drehraten im Flugzeug: Rollen, Nicken, Gieren
      const pA = qRot(qH, p), rA = qRot(qH, om);
      // Otolithen allein: welche Neigung zeigen sie an (im Flugzeug; + = Nase hoch, + = rechts hängend)
      const fA = qRot(qConj(qAC), fW), otoTh = Math.atan2(fA[0], -fA[2]) / D, otoPh = Math.atan2(-fA[1], -fA[2]) / D, gload = Math.hypot(fW[0], fW[1], fW[2]) / G;
      w = { t, th, ph, psi, h, V, gam, fth: eF.th, fph: eF.ph, illu: eF.th - th, gpws: false };
      out.push({ t, ph, th: eR.th, psi, gam, V, h, x, y, head, rate, fph: eF.ph, fth: eF.th, fpsi: eF.psi, c: c.slice(), p, pA, rA, om, otoTh, otoPh, gload, acc: s.acc || 0, chair: chairAng });
      if (C.ctl && o.feel) {
        // GPWS warnt beim Sinken unter 400 ft nach dem Durchstarten
        // GPWS: sinkt nach dem Durchstarten unter 300 ft
        const prev = out[out.length - 2];
        if (!out.gp && t > 8 && h < 300 && prev && h < prev.h) out.gp = t;
        w.gpws = !!out.gp;
      }
    }
    return { name, T: C.T, run: out, dt, ev: evFor(name, out, o) };
  }
  function evFor(name, out, o) {
    const C = CASES[name];
    if (name !== 'somato') return C.ev;
    if (!o.feel) return [[0, 'Night approach', 'Dark terrain, no visible horizon.'], [6, 'Go-around: TOGA', 'Pitch up to 15°, strong acceleration.'], [12, 'Feels steeper than it is', 'The acceleration tilts the felt vertical back: it feels like 25° or more.'], [16, 'Pilot holds 15° on the attitude indicator', 'Trusting the instruments over the feeling.'], [40, 'Climbing away safely', 'Acceleration ends: the feeling and the attitude agree again.']];
    let tp = 0; for (const s of out) if (s.t > 10 && s.th < 14) { tp = s.t; break; }
    const tg = out.gp || 0; let tc = 0; if (tg) for (const s of out) if (s.t > tg && s.gam > 0) { tc = s.t; break; }
    const e = [[0, 'Night approach', 'Dark terrain, no visible horizon.'], [6, 'Go-around: TOGA', 'Pitch up to 15°, strong acceleration.'], [12, 'Feels steeper than it is', 'The acceleration tilts the felt vertical back.']];
    if (tp) e.push([tp, 'Pilot pushes the nose down', 'To make it feel like 15°. The aircraft is now nearly level and accelerates even more.']);
    if (tg) e.push([tg, 'DON\'T SINK · PULL UP', 'Sinking towards the ground at night. The GPWS warns.']);
    if (tc) e.push([tc, 'Climbing again', 'Pulled up on the attitude indicator: 15° nose up, whatever it feels like.']);
    return e;
  }
  // Wert zu einer Zeit (linear zwischen den Stichproben)
  function at(r, t) {
    const a = r.run, i = clamp(Math.floor(t / r.dt), 0, a.length - 1), j = Math.min(a.length - 1, i + 1), u = clamp(t / r.dt - i, 0, 1);
    if (i === j || u === 0) return a[i];
    const A = a[i], B = a[j], o = {};
    for (const k in A) { const va = A[k], vb = B[k]; o[k] = typeof va === 'number' ? (k === 'psi' || k === 'fpsi' || k === 'chair' ? va + (vb - va) * u : lerp(va, vb, u)) : Array.isArray(va) ? va.map((v, n) => lerp(v, vb[n], u)) : va; }
    return o;
  }

  /* ---------- Auge ---------- */
  // Dichte der Zapfen und Stäbchen (tausend pro mm²) über dem Winkel von der Sehachse (° , + = zur Schläfe, − = zur Nase)
  // Angenähert nach Østerberg (1935): Zapfen nur in der Mitte dicht, Stäbchen am dichtesten bei etwa 18°, keine im Blinden Fleck.
  const BLIND = { a: -18, b: -12 };           // Blinder Fleck auf der Netzhaut (zur Nase hin); im Gesichtsfeld 12–18° zur Schläfe
  function cones(e) { const a = Math.abs(e); if (e > BLIND.a && e < BLIND.b) return 0; return 4 + 146 * Math.exp(-a / 0.9) + 10 * Math.exp(-a / 6); }
  function rods(e) { const a = Math.abs(e); if (e > BLIND.a && e < BLIND.b) return 0; return a < 18 ? 160 * smooth(a, 0.4, 18) : Math.max(30, 160 - (a - 18) * 1.9); }
  // Dunkelanpassung: Schwelle (Log-Einheiten über dem tiefsten Wert) nach t Minuten im Dunkeln
  const coneThr = t => 3.2 + 1.8 * Math.exp(-t / 2.5), rodThr = t => 0.2 + 9 * Math.exp(-t / 6.5);
  const darkThr = t => Math.min(coneThr(t), rodThr(t));
  // Nahpunkt der leeren Sicht (Empty field myopia): das Auge stellt ohne Ziel auf 1–2 m
  const MYOPIA_M = 1.5;

  /* ---------- Anflug ---------- */
  const RW = { L: 3000, W0: 45, aim: 300, papi: 300, gs: 3 };
  // Gewohntes Bild: 45 m breit, flach, 3°. Der Pilot fliegt so, dass das Bild gleich aussieht:
  // die scheinbare Höhe der Piste (Länge · sin des Blickwinkels zur Pistenfläche) im Verhältnis zur Breite bleibt gleich.
  // sin(δ + σ) / W = sin(3°) / W0  →  δ = asin(W/W0 · sin 3°) − σ  (σ: Neigung der Piste, + = steigt an)
  function illusionAngle(slopePct, width) {
    const sig = Math.atan(slopePct / 100) / D;
    return Math.asin(clamp(width / RW.W0 * Math.sin(RW.gs * D), -1, 1)) / D - sig;
  }
  // Höhe (ft) des geflogenen Wegs d Meter vor der Schwelle. Bis d0 auf dem 3°-Weg, dann Übergang zum Täuschungswinkel.
  function apprH(d, o) {
    const d0 = o.d0 || 9260, g3 = Math.tan(RW.gs * D);
    if (o.black) {
      // Black hole (Kraft 1978): der Pilot hält den Winkel, unter dem die Lichter der Piste erscheinen, gleich.
      // Punkte gleichen Winkels liegen auf einem Kreis durch die beiden Pistenenden: der Weg sinkt weit draussen tief ab.
      const h0 = d0 * g3, L = RW.L, a0 = Math.atan(h0 / d0) - Math.atan(h0 / (d0 + L));
      if (d >= d0) return d * g3 / 0.3048;
      // auf dem unteren Ast lösen
      let lo = 0, hi = (d + RW.aim) * g3 * 1.2 + 1;
      for (let n = 0; n < 50; n++) { const m = (lo + hi) / 2, a = Math.atan(m / Math.max(1, d)) - Math.atan(m / (d + L)); if (a < a0) lo = m; else hi = m; }
      return lo / 0.3048;
    }
    const dl = illusionAngle(o.slope || 0, o.width || RW.W0), u = smooth(d, d0 * 0.45, d0 * 0.95);
    // Höhe über der Schwelle (die Schwelle liegt bei 0 ft); gezielt wird auf den Zielpunkt 300 m hinter der Schwelle
    return (d + RW.aim) * Math.tan(lerp(dl, RW.gs, u) * D) / 0.3048;
  }
  // PAPI 300 m hinter der Schwelle, Einstellungen 2°30′, 2°50′, 3°10′, 3°30′: Zahl der weissen Lampen
  const PAPI = [2.5, 2 + 50 / 60, 3 + 10 / 60, 3.5];
  function papi(d, hft) { const a = Math.atan2(hft * 0.3048, d + RW.papi) / D; return PAPI.filter(s => a > s).length; }

  /* ---------- Sinne zum Nachschlagen ---------- */
  // Beschleunigung ↔ gefühlte Neigung (Otolithen allein, nach langer Dauer)
  const tiltFor = a => Math.atan2(a, G) / D;

  const api = { D, G, VEST, CASES, run, at, qEuler, qMul, qRot, euler, cones, rods, BLIND, coneThr, rodThr, darkThr, MYOPIA_M, RW, illusionAngle, apprH, PAPI, papi, tiltFor, ramp, smooth, clamp };
  return api;
})();
if (typeof module !== 'undefined' && module.exports) module.exports = R;
