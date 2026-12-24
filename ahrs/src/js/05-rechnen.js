// Rechenkern: Sensoren (Drehrate, Beschleunigung, Magnetfeld), Lagefilter einer AHRS, Flüge und Ausrichten am Boden, Stimmgabel-Kreisel,
// Drift und Rauschen, Nordsuche, Aufgaben. Ohne Bild, mit node prüfbar. Achsen des Flugzeugs: x zur Nase, y nach oben, z zum rechten Flügel.
// Lage: φ Querlage (rechts +), θ Längsneigung (Nase hoch +), ψ Kursänderung (rechts +). Welt: x = Kurs 270° bei ψ = 0, y oben, z = Norden.
const AH = (() => {
  const DEG = Math.PI / 180, G = 9.81, OMEGA = 15.041, H0 = 270, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const w180 = a => { a = (a + 180) % 360; return (a < 0 ? a + 360 : a) - 180; }, hdg = psi => { const h = (H0 + psi / DEG) % 360; return h < 0 ? h + 360 : h; };
  const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, gauss = r => Math.sqrt(-2 * Math.log(1 - r() * 0.999999)) * Math.cos(2 * Math.PI * r());
  /* ---------- Drehungen: Matrix Körper → Welt, zeilenweise ---------- */
  const matOf = (ph, th, ps) => { const a = Math.cos(ps), b = Math.sin(ps), c = Math.cos(th), s = Math.sin(th), u = Math.cos(ph), v = Math.sin(ph); return [a * c, -a * s * u - b * v, a * s * v - b * u, s, c * u, -c * v, b * c, -b * s * u + a * v, b * s * v + a * u]; };
  const eul = R => ({ ph: Math.atan2(-R[5], R[4]), th: Math.asin(clamp(R[3], -1, 1)), ps: Math.atan2(R[6], R[0]) });
  const mv = (R, v) => [R[0] * v[0] + R[1] * v[1] + R[2] * v[2], R[3] * v[0] + R[4] * v[1] + R[5] * v[2], R[6] * v[0] + R[7] * v[1] + R[8] * v[2]], tv = (R, v) => [R[0] * v[0] + R[3] * v[1] + R[6] * v[2], R[1] * v[0] + R[4] * v[1] + R[7] * v[2], R[2] * v[0] + R[5] * v[1] + R[8] * v[2]];
  const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mm = (A, B) => { const r = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r.push(A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]); return r; };
  // Drehung um den Vektor w·dt (Körperachsen)
  const rot = (w, dt) => { const l = len(w), a = l * dt; if (a < 1e-12) return [1, 0, 0, 0, 1, 0, 0, 0, 1]; const [x, y, z] = [w[0] / l, w[1] / l, w[2] / l], c = Math.cos(a), s = Math.sin(a), q = 1 - c; return [c + x * x * q, x * y * q - z * s, x * z * q + y * s, y * x * q + z * s, c + y * y * q, y * z * q - x * s, z * x * q - y * s, z * y * q + x * s, c + z * z * q]; };
  const rateOf = (A, B, dt) => { const D = mm([A[0], A[3], A[6], A[1], A[4], A[7], A[2], A[5], A[8]], B), a = Math.acos(clamp((D[0] + D[4] + D[8] - 1) / 2, -1, 1)), k = (a < 1e-7 ? 0.5 : a / (2 * Math.sin(a))) / dt; return [(D[7] - D[5]) * k, (D[2] - D[6]) * k, (D[3] - D[1]) * k]; };
  /* ---------- Gütestufen der Kreisel (Bias °/h; Lehrwerte in den Klassen von VectorNav und Advanced Navigation) ---------- */
  const GRADE = { laser: { n: 'Laser gyro, IRS', b: 0.01, arw: 0.002 }, ahrs: { n: 'MEMS gyro, AHRS', b: 10, arw: 0.2 }, phone: { n: 'MEMS gyro, phone', b: 60, arw: 1.5 } };
  /* ---------- Flüge ---------- */
  const DIP = 63, KT = 0.514444;
  const SCN = {
    hour: { n: 'One hour straight and level', T: 3600, warp: 60, dt: 0.1, at: () => ({ ph: 0, th: 0, V: 70 }) },
    bumps: { n: 'Turbulence', T: 45, warp: 1, dt: 0.02, rough: 1, at: t => ({ ph: (2.4 * Math.sin(t * 1.3) + 1.6 * Math.sin(t * 2.9 + 1)) * DEG * sm(t, 0, 3), th: (1.0 * Math.sin(t * 1.7 + 0.5) + 0.8 * Math.sin(t * 3.3)) * DEG * sm(t, 0, 3), V: 70 }) },
    turn: { n: 'A full turn with 30° of bank', T: 92, warp: 2, dt: 0.02, at: t => ({ ph: 30 * DEG * (sm(t, 3, 7) - sm(t, 72, 76)), th: 0, V: 62 }) },
    accel: { n: 'Take-off run', T: 34, warp: 1, dt: 0.02, rwy: 1, at: t => { const V = 2 * clamp(t - 2, 0, 20) + 0.6 * clamp(t - 22, 0, 10); return { ph: 0, th: 7 * DEG * sm(t, 22, 25), V, gam: 5 * DEG * sm(t, 22.6, 27) }; } },
    weave: { n: 'Gentle turns', T: 0, warp: 1, dt: 0.02, at: t => ({ ph: 22 * DEG * Math.sin(t * Math.PI / 20), th: 2.5 * DEG * Math.sin(t * Math.PI / 13), V: 70 }) },
    align: { n: 'Switching on', T: 110, warp: 4, dt: 0.05, gnd: 1, at: () => ({ ph: 0, th: 0, V: 0 }) },
  };
  // Quellen für die Anzeige: gyro nur Kreisel, acc nur Beschleunigungsmesser und Magnetfeld, fuse beides ohne Hilfe, full mit GPS oder Fahrt
  const SRC = { gyro: 'Gyros only', acc: 'Accelerometers only', fuse: 'Mixed, no aiding', full: 'AHRS, all inputs' };
  const KP = 1 / 20, KI = 0.0006, KH = 1 / 20, HLIM = 0.4 * DEG, SLAVE = 0.05 * DEG, COAST = 40, REAL = 18;
  // Betriebsart aus den Eingängen (Garmin G1000 Pilot's Guide): Lage braucht GPS, oder Fahrt mit Magnetometer; Kurs braucht das Magnetometer
  const modeOf = i => { if (!i.ins) return { k: 'dead', n: 'Sensor failure', att: 0, hdg: 0 }; const att = i.gps || (i.air && i.mag) ? 1 : 0; if (!att) return { k: 'coast', n: 'Coasting on the gyros', att: 0, hdg: 0 }; if (i.gps && i.mag) return { k: i.air ? 'norm' : 'noair', n: i.air ? 'Normal' : 'Normal, no air data', att: 1, hdg: 1 }; if (i.gps) return { k: i.air ? 'nomag' : 'nomagair', n: i.air ? 'No magnetometer' : 'No magnetometer, no air data', att: 1, hdg: 0 }; return { k: 'nogps', n: 'No GPS', att: 1, hdg: 1 }; };
  const newFilter = (R, bias) => ({ R: R.slice(), b: bias || [0, 0, 0], e: eul(R) });
  // Ein Schritt des Lagefilters. w Drehrate (rad/s), f spezifische Kraft (m/s²), m Magnetfeld, aid bekannte Beschleunigung im Körper oder null
  function filt(F, w, f, m, aid, o, dt) {
    if (o.src === 'acc') { const u = nrm(f), th = Math.asin(clamp(u[0], -1, 1)), ph = Math.atan2(-u[2], u[1]), h = mv(matOf(ph, th, 0), m), ps = Math.atan2(h[0], h[2]); F.R = matOf(ph, th, ps); F.e = { ph, th, ps }; return; }
    let c = [w[0] - F.b[0], w[1] - F.b[1], w[2] - F.b[2]];
    if (o.src !== 'gyro' && !o.coast) {
      const g = aid ? [f[0] - aid[0], f[1] - aid[1], f[2] - aid[2]] : f, u = nrm(g), v = tv(F.R, [0, 1, 0]), e = cr(u, v); for (let i = 0; i < 3; i++) { c[i] += KP * e[i]; F.b[i] = clamp(F.b[i] - KI * e[i] * dt, -0.1 * DEG, 0.1 * DEG); }
      if (o.mag) { const h = mv(F.R, m), d = Math.atan2(h[0], h[2]), r = clamp(-d * KH, -(o.hl || HLIM), o.hl || HLIM), k = tv(F.R, [0, r, 0]); for (let i = 0; i < 3; i++) c[i] += k[i]; }
    }
    F.R = mm(F.R, rot(c, dt)); F.e = eul(F.R);
  }
  function newSim(scn, o) {
    o = Object.assign({ src: 'full', grade: 'ahrs', inp: { gps: 1, air: 1, mag: 1, ins: 1 }, dual: 0, ali: 'still', seed: 5 }, o); o.inp = Object.assign({}, o.inp);
    const s = { scn, D: SCN[scn], o, t: 0, tw: 0, calm: 1, phz: 0, psi: 0, pos: [0, 0, 0], hist: [], recT: 0, r: rng(o.seed), rn: rng(o.seed + 91), coast: 0, inv: 0, al: 0, gust: [0, 0, 0], ms: 0, f2: 0 };
    const a = s.D.at(0); s.R = matOf(a.ph, a.th, 0); s.vel = [a.V, 0, 0]; s.ph = a.ph; s.th = a.th; s.V = a.V; const g = GRADE[o.grade], b = g.b * DEG / 3600; s.bias = [b, -b * 0.8, -b * 0.6];
    if (s.D.gnd) { s.bias = [0.21 * DEG, -0.34 * DEG, 0.16 * DEG]; s.F = null; s.sum = [0, 0, 0]; s.n = 0; s.gy = 0; } else s.F = newFilter(s.R, [0, 0, 0]);
    if (o.dual) { s.F2 = newFilter(s.R, [0, 0, 0]); } s.f = [0, G, 0]; s.w = [0, 0, 0]; s.mag = tv(s.R, FLD); s.md = modeOf(o.inp); return s;
  }
  const FLD = [0, -Math.sin(DIP * DEG), Math.cos(DIP * DEG)];
  // Flugzeug am Boden: der Schlepper dreht es während der ersten Sekunden, oder Stahl steht neben dem Magnetometer
  const TOW = { a: 3, b: 11, d: 14 }, gndPsi = (o, t) => o.ali === 'tow' ? TOW.d * DEG * sm(t, TOW.a, TOW.b) : 0, STEEL = { a: 14, b: 52, d: 38 }, steel = (o, t) => o.ali === 'steel' ? STEEL.d * DEG * (sm(t, STEEL.a, STEEL.b) - sm(t, 60, 68)) : 0;
  function step(s) {
    const D = s.D, o = s.o, dt = D.dt, t = s.t + dt; s.t = t; const hide = s.inv > 0; s.calm += ((hide ? 0 : 1) - s.calm) * Math.min(1, dt / 1.2); s.phz += dt;
    const a = D.at(s.phz), ph = a.ph * (scnCalm(s) ? s.calm : 1), th = a.th * (scnCalm(s) ? s.calm : 1), gam = a.gam === undefined ? th : a.gam, R0 = s.R, v0 = s.vel;
    s.psi = D.gnd ? gndPsi(o, t) : s.psi + (a.V > 20 ? G * Math.tan(ph) / a.V : 0) * dt; s.R = matOf(ph, th, s.psi); s.ph = ph; s.th = th; s.V = a.V;
    s.vel = [Math.cos(s.psi) * Math.cos(gam) * a.V, Math.sin(gam) * a.V, Math.sin(s.psi) * Math.cos(gam) * a.V]; for (let i = 0; i < 3; i++) s.pos[i] += s.vel[i] * dt;
    // Wahre Drehrate und spezifische Kraft, dann die Fehler der Sensoren
    s.w = rateOf(R0, s.R, dt); const aw = [0, 1, 2].map(i => (s.vel[i] - v0[i]) / dt); s.acc = aw; const f = tv(s.R, [aw[0], aw[1] + G, aw[2]]);
    if (D.rough) { const k = Math.min(1, dt / 0.22); for (let i = 0; i < 3; i++) s.gust[i] += -s.gust[i] * k + gauss(s.r) * [0.5, 1.0, 0.85][i] * Math.sqrt(2 * k); }
    const an = 0.02, q = GRADE[o.grade].arw / 60 / Math.sqrt(dt) * DEG, fm = f.map((x, i) => x + s.gust[i] + gauss(s.r) * an), wm = s.w.map((x, i) => x + s.bias[i] + gauss(s.r) * q);
    if (D.rough) s.ms += -s.ms * dt / 1.5 + gauss(s.r) * 3.2 * DEG * Math.sqrt(2 * dt / 1.5); const md = steel(o, t) + s.ms, mw = [Math.sin(md) * FLD[2], FLD[1], Math.cos(md) * FLD[2]], m = tv(s.R, mw); s.f = fm; s.wm = wm; s.mag = m; s.md0 = md;
    s.md = modeOf(o.inp);
    if (D.gnd) alignStep(s, fm, wm, m, dt); else {
      let aid = null; if (o.src === 'full') { if (o.inp.gps) aid = tv(s.F.R, aw); else if (o.inp.air) { aid = cr(wm.map((x, i) => x - s.F.b[i]), [a.V, 0, 0]); aid[0] += (a.V - (s.V0 === undefined ? a.V : s.V0)) / dt; } } s.V0 = a.V;
      const full = o.src === 'full', att = !full || s.md.att, c = full && !s.md.att;
      if (full && s.md.k === 'coast' && !s.inv) { s.coast += dt; if (s.coast >= COAST) s.inv = 1; } if (full && s.md.k === 'dead') s.inv = 1;
      if (att && s.md.k !== 'dead') { s.coast = 0; if (s.inv) { s.inv = 2; s.al += dt; if (s.al > REAL) { s.inv = 0; s.al = 0; s.F = newFilter(s.R, [0, 0, 0]); } } } else if (s.inv) { s.inv = 1; s.al = 0; }
      filt(s.F, wm, fm, m, aid, { src: o.src, mag: full ? o.inp.mag : 1, coast: c }, dt);
      if (s.F2) { const w2 = wm.slice(); if (t > 6) w2[0] += 1.1 * DEG; filt(s.F2, w2, fm, m, tv(s.F2.R, aw), { src: 'full', mag: 1 }, dt); }
    }
    s.recT += dt; const every = D.T ? D.T / 240 : 0.2; if (s.recT >= every) { s.recT = 0; const e = s.F ? s.F.e : null; s.hist.push([t, s.ph / DEG, e && !s.inv ? e.ph / DEG : NaN, s.th / DEG, e && !s.inv ? e.th / DEG : NaN, s.psi / DEG, e && !s.inv && s.md.hdg ? s.psi / DEG + w180((e.ps - s.psi) / DEG) : NaN]); if (s.hist.length > 320) s.hist.shift(); }
    return s;
  }
  const scnCalm = s => s.scn === 'weave';
  // Ausrichten: 0 bis 10 s mittelt der Rechner die Kreisel (das ist ihr Bias, wenn nichts dreht), bis 60 s kommt der Kurs aus dem Magnetfeld dazu
  function alignStep(s, f, w, m, dt) {
    const t = s.t; s.phase = t < 10 ? 0 : t < 60 ? 1 : 2; const mh = Math.atan2(mv(matOf(s.ph, s.th, 0), m)[0], mv(matOf(s.ph, s.th, 0), m)[2]);
    if (t < 10) { for (let i = 0; i < 3; i++) s.sum[i] += w[i] * dt; s.n += dt; s.b0 = s.sum.map(x => x / s.n); return; }
    if (!s.mh0) { s.mh0 = [mh, t]; s.gy = 0; s.by = s.b0[1]; } if (t < 60) { s.gy += w[1] * dt; if (t > 14) { const T = t - s.mh0[1]; s.by = (s.gy + (mh - s.mh0[0])) / T; if (s.o.ali === 'tow') s.by = s.b0[1]; } return; }
    if (!s.F) s.F = newFilter(matOf(s.ph, s.th, mh), [s.b0[0], s.by, s.b0[2]]); s.F.b = [s.b0[0], s.by, s.b0[2]];
    if (s.o.ali === 'still') s.F.b = s.F.b.slice(); filt(s.F, w, f, m, null, { src: 'full', mag: 1, hl: SLAVE }, dt); s.F.b = [s.b0[0], s.by, s.b0[2]]; s.rate = -(s.bias[1] - s.by) / DEG;
  }
  /* ---------- Fehler ---------- */
  const att = s => s.F ? s.F.e : null, err = s => { const e = att(s); return e ? { ph: w180((e.ph - s.ph) / DEG), th: (e.th - s.th) / DEG, ps: w180((e.ps - s.psi) / DEG) } : { ph: 0, th: 0, ps: 0 }; };
  const run = (scn, o, T) => { const s = newSim(scn, o); while (s.t < T - 1e-6) step(s); return s; };
  // Schiefe Senkrechte: Beschleunigung a nach vorn hebt die gemessene Senkrechte um diesen Winkel
  const falsePitch = a => Math.atan(a / G) / DEG;
  /* ---------- Stimmgabel ---------- */
  // Weg der Masse x = A sin(ωt), Geschwindigkeit A ω cos(ωt). Coriolis a = −2 Ω × v; Ω nach oben ist eine Linksdrehung. rate: Rechtsdrehung in °/s
  const FORK = { A: 0.4, sMax: 0.2, full: 60 };
  function fork(p, rate, acc, temp) {
    const x = Math.sin(p) * FORK.A, v = Math.cos(p), z = -v * clamp(rate / FORK.full, -1, 1) * FORK.sMax * 0.86, c = -clamp(acc, -1, 1) * 0.07;
    const z1 = z + c, z2 = -z + c; return { x1: x, x2: -x, v1: v, v2: -v, z1, z2, diff: (z1 - z2) / 2, sum: (z1 + z2) / 2, cor1: -v * rate, cor2: v * rate, out: rate + (temp || 0) };
  }
  // Bias eines MEMS-Kreisels über der Temperatur, ohne und mit Tabelle aus dem Werk (Lehrwerte, °/h)
  const biasT = (T, cal) => { const x = (T - 25) / 45, b = 400 * x + 150 * x * x; return cal ? b * 0.03 + 10 : b + 10; }, warm = min => 25 - 45 * Math.exp(-min / 9);
  /* ---------- Fächer aus vielen Kreiseln: Kursfehler nach m Minuten (Lehrwerte) ---------- */
  const NEED = 48, FANT = 60;
  const FAN = (() => { const r = rng(77), W = []; for (let i = 0; i < NEED; i++) { const w = [0]; for (let k = 0; k < FANT * 4; k++) w.push(w[k] + gauss(r) * Math.sqrt(1 / 240)); W.push(w); } return W; })();
  const FKIND = { bias: { n: 'Bias only', b: 30, a: 0 }, noise: { n: 'Noise only', b: 0, a: 7 }, both: { n: 'Bias and noise', b: 30, a: 7 }, cold: { n: 'Cold start, no table', t: 1, a: 2 }, cal: { n: 'Cold start, with table', t: 1, c: 1, a: 2 } };
  const TINT = [0, 1].map(c => { const L = [0]; for (let i = 0; i < FANT * 4; i++) L.push(L[i] + biasT(warm((i + 0.5) / 4), c) / 240); return L; });
  const at4 = (L, m) => { const u = clamp(m * 4, 0, L.length - 1.0001), i = Math.floor(u); return L[i] + (L[i + 1] - L[i]) * (u - i); }, fanMean = (k, m) => FKIND[k].t ? at4(TINT[FKIND[k].c ? 1 : 0], m) : FKIND[k].b * m / 60, fan = (k, i, m) => fanMean(k, m) + FKIND[k].a * at4(FAN[i], m);
  /* ---------- Nordsuche nur mit der Erddrehung: Fehler = arcsin(Bias / waagrechte Erddrehung) ---------- */
  const earthH = lat => OMEGA * Math.cos(lat * DEG), northErr = (b, lat) => { const q = b / earthH(lat); return q >= 1 ? 180 : Math.asin(q) / DEG; };
  /* ---------- Drehteller ---------- */
  // Kugel läuft von der Mitte reibungsfrei nach aussen: gerade im Raum, gebogen auf der Scheibe. w Drehung in °/s (rechts +)
  const DISC = { R: 5, v: 1.25, T: 4 };
  const puck = (t, w, mode) => { const r = Math.min(DISC.R, DISC.v * t), a = w * DEG * t; return mode === 'groove' ? { sx: r * Math.cos(a), sz: r * Math.sin(a), dx: r, dz: 0, a } : { sx: r, sz: 0, dx: r * Math.cos(a), dz: -r * Math.sin(a), a }; };
  /* ---------- Aufgaben ---------- */
  const QTYPE = [['all', 'All'], ['drift', 'Drift'], ['rate', 'Rate to angle'], ['false', 'False pitch'], ['inp', 'Lost inputs']];
  function question(r, ty) {
    if (!ty || ty === 'all') ty = QTYPE[1 + Math.floor(r() * 4)][0]; const pick = L => L[Math.floor(r() * L.length)], mix = (c, W, u, d) => { const L = [c]; for (const w of W) if (L.length < 4 && L.every(q => q.toFixed(d) !== w.toFixed(d))) L.push(w); const T = L.map(v => v.toFixed(d) + u), i = Math.floor(r() * 4), k = T[0]; T.splice(0, 1); T.splice(i, 0, k); return [T, i]; };
    if (ty === 'drift') { const b = pick([2, 4, 6, 8, 10, 12, 15, 20]), m = pick([15, 30, 45, 90, 120]), v = b * m / 60, [a, c] = mix(v, [v * 2, v / 2, v * 3, v * 4], '°', 1); return { type: ty, q: `A gyro has an uncorrected bias of <b>${b}° per hour</b>. How large is the heading error after <b>${m} minutes</b> without a magnetometer?`, a, c, why: `Bias × time: ${b}°/h × ${m}/60 h = ${v.toFixed(1)}°.`, act: 'scn:hour,gyro' }; }
    if (ty === 'rate') { const w = pick([3, 1.5, 6, 2, 4]), s = pick([20, 30, 40, 60]), v = w * s, [a, c] = mix(v, [v / 2, v * 2, v + 60, v * 3], '°', 0); return { type: ty, q: `The yaw gyro measures a constant <b>${w}° per second</b> for <b>${s} seconds</b>. By how much has the heading changed?`, a, c, why: `A rate gyro gives a rate. The computer adds it up over time: ${w} × ${s} = ${v}°.`, act: 'chip:rate,30' }; }
    if (ty === 'false') { const x = pick([0.1, 0.15, 0.2, 0.25, 0.3, 0.35]), v = Math.atan(x) / DEG, [a, c] = mix(v, [v / 2, v * 1.5, v * 2, 0], '°', 0); return { type: ty, q: `The aircraft accelerates in level flight with <b>${x} g</b>. Which nose-up pitch would accelerometers alone show?`, a, c, why: `They feel gravity and acceleration together: tan⁻¹(${x}) = ${v.toFixed(0)}°. The AHRS takes the acceleration out with GPS or airspeed.`, act: 'scn:accel,acc' }; }
    const I = pick([['gps'], ['air'], ['mag'], ['gps', 'air'], ['gps', 'mag'], ['air', 'mag']]), i = { gps: 1, air: 1, mag: 1, ins: 1 }; I.forEach(k => { i[k] = 0; }); const M = modeOf(i), N = { gps: 'GPS', air: 'air data', mag: 'the magnetometer' }, a = ['Attitude and heading stay valid', 'Attitude stays valid, heading is lost', 'Heading stays valid, attitude is lost', 'Both are lost after a while'];
    return { type: ty, q: `The AHRS of a G1000 loses <b>${I.map(k => N[k]).join(' and ')}</b> in flight. What happens?`, a, c: M.att ? M.hdg ? 0 : 1 : 3, why: M.att ? M.hdg ? 'The other inputs are enough. The pilot gets only a message.' : 'GPS still supports the attitude. But without the magnetometer nothing tells the AHRS where north is.' : 'Without GPS the AHRS needs airspeed and the magnetometer together. If one of them is missing too, it coasts on its gyros until the red X.', act: 'inp:' + I.join(',') };
  }
  return { DEG, G, KT, OMEGA, DIP, FLD, H0, GRADE, SCN, SRC, COAST, REAL, FORK, DISC, FKIND, FANT, NEED, QTYPE, TOW, STEEL, KP, clamp, sm, w180, hdg, rng, matOf, eul, mv, tv, nrm, modeOf, newSim, step, run, att, err, falsePitch, fork, biasT, warm, fan, fanMean, earthH, northErr, puck, question };
})();
if (typeof module !== 'undefined') module.exports = AH;
