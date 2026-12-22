// Rechenkern ohne Browser (node fahrwerk/src/pruefen.js): Federbein, Rad und Reifen, Bremswärme, Schlupf und Anti-Skid, Bugrad.
// Vorbild A321neo. SI-Einheiten, Temperaturen in °C. Lehrwerte stehen mit * im Kommentar.
const R = (function () {
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const g = 9.81, KT = 0.514444, FPM = 0.3048 / 60, DEG = Math.PI / 180;

  /* ---------- Federbein: Stickstoff federt, Öl dämpft ---------- */
  const L = { A: 0.0314, p0: 42e5, L0: 0.515, stroke: 0.45, mu: 600, kt: 4.4e6, ct: 4.5e4, m: 39600, Cc: 0.6e5, Cr: 1.2e5, c1: 2.0e5, c2: 1.2e6 };   // * Fläche, Fülldruck, Hub; m = halbe höchste Landemasse (79.2 t)
  const CHARGE = { ok: { p: 1, c: 1 }, gas: { p: 0.3, c: 1 }, oil: { p: 1, c: 0.05 } };
  function gas(x, k) { return L.p0 * (k || 1) * Math.pow(L.L0 / (L.L0 - clamp(x, 0, 0.5)), 1.1); }                // Druck im Gas beim Hub x
  function sit(mass, ch) { const F = mass * g, k = CHARGE[ch || 'ok'].p; let a = 0, b = L.stroke; if (gas(0, k) * L.A > F) return 0; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (gas(m, k) * L.A < F) a = m; else b = m; } return (a + b) / 2; }
  // Aufsetzen mit der Sinkrate fpm; der Auftrieb trägt zuerst das ganze Flugzeug und verschwindet dann (Störklappen)
  const DROP_T = 4;
  function drop(fpm, charge, mass) {
    const c = CHARGE[charge || 'ok'], m = mass || L.m, dt = 0.0002, out = [], n = Math.round(DROP_T / 0.01); let zb = 0.35, vb = -fpm * FPM, zw = 0.35, vw = vb, t = 0, fmax = 0, smax = 0, tTouch = 0, air = 0, touched = false, bott = false, vlast = 0;
    // zb: Lage des Rumpfs, zw: Lage der Achse (0 = Reifen berührt gerade den Boden, Federbein ganz ausgefahren)
    for (let i = 0; i <= n; i++) {
      const s0 = clamp(zw - zb, 0, 0.49); out.push({ t, zb, zw, s: s0, d: Math.max(0, -zw), p: gas(s0, c.p), F: Math.max(0, L.kt * Math.max(0, -zw)), v: vlast, vb });
      for (let j = 0; j < 50; j++) {
        const s = zw - zb, sv = vw - vb, Fg = gas(Math.max(0, s), c.p) * L.A, Fd = c.c * (sv > 0 ? L.c1 * sv + L.Cc * sv * sv : L.c2 * sv - L.Cr * sv * sv), Fr = (s > L.stroke ? 3e7 * (s - L.stroke) + 4e4 * sv : 0) + Fg + Fd;
        const d = Math.max(0, -zw), Ft = d > 0 ? Math.max(0, L.kt * d - L.ct * vw) : 0, lift = m * g * (touched ? 1 - smooth(t - tTouch, 0.1, 2.0) : 1);
        // ganz ausgefahren: der Anschlag hält Achse und Rumpf zusammen (Feder im Anschlag gegen den Gasdruck)
        const Fst = s <= 0 ? Fg + 6e6 * s + 3e4 * sv : Fr; if (s > L.stroke) bott = true;
        vb += (-m * g + lift + Fst) / m * dt; vw += (-L.mu * g + Ft - Fst) / L.mu * dt; zb += vb * dt; zw += vw * dt; t += dt; vlast = sv;
        if (Ft > 0 && !touched) { touched = true; tTouch = t; } if (touched && Ft === 0 && t < tTouch + 3) air += dt; fmax = Math.max(fmax, Fst); smax = Math.max(smax, s);
      }
    }
    let sw = 0, dir = 0, e = out[0].zb; for (const o of out) { if (o.t < tTouch) { e = o.zb; continue; } if (dir <= 0 && o.zb > e + 0.03) { sw++; dir = 1; } else if (dir >= 0 && o.zb < e - 0.03) { if (dir) sw++; dir = -1; } if (dir > 0 ? o.zb > e : o.zb < e) e = o.zb; }
    return { rec: out, n: fmax / (m * g), smax, tTouch, air, bott, swings: sw };
  }
  const memo = {}; function dropM(f, c) { const k = f + '|' + c; return memo[k] || (memo[k] = drop(f, c)); }
  function dropAt(f, c, t) { const r = dropM(f, c), q = clamp(t / 0.01, 0, r.rec.length - 1), i = Math.min(r.rec.length - 2, q | 0), u = q - i, a = r.rec[i], b = r.rec[i + 1], o = {}; for (const k in a) o[k] = lerp(a[k], b[k], u); o.sum = r; return o; }

  /* ---------- Reifen 1270 x 455 R22 ---------- */
  const TY = { R: 0.635, W: 0.455, rim: 0.279, psi: 220, load: 0.94 * 97000 / 4 };                                  // * 220 psi und 94 % der Masse auf den Haupträdern
  function tyre(load, psi) {                                                                                       // Aufstandsfläche = Last / Druck, Einfederung aus der Ellipse der Fläche
    const p = Math.max(psi, 4) * 6895, F = load * g, area = Math.min(F / p, 0.36), d0 = 0.0935 * (F / 223600) * Math.pow(TY.psi / Math.max(psi, 4), 0.85), d = Math.min(d0, 0.262);
    return { area: F / p, d, defl: d / (TY.R - 0.325), heat: Math.pow(d / 0.0935, 1.6), pat: { len: 2 * Math.sqrt(Math.max(0, 2 * TY.R * d - d * d)), w: Math.min(0.42, area / (0.8 * 2 * Math.sqrt(2 * TY.R * Math.max(d, 0.01)))) } };
  }
  const tempP = (psi, dT) => psi * (1 + dT / 288);                                                                  // Druck bei wärmerem Gas (rund 1 % je 3 °C)
  const fleet = {
    c172: { n: 'Cessna 172S', m: 1157, wheels: 2, share: 0.88, psi: 42 }, a321: { n: 'A321neo', m: 97000, wheels: 4, share: 0.94, psi: 220 },
    b787: { n: 'Boeing 787-9', m: 254000, wheels: 8, share: 0.94, psi: 229 }, b777: { n: 'Boeing 777-9', m: 351500, wheels: 12, share: 0.94, psi: 223 } };
  for (const k in fleet) { const f = fleet[k]; f.per = f.m * f.share / f.wheels; f.area = f.per * g / (f.psi * 6895); }

  /* ---------- Bremse: 4 Rotoren, 14 Kolben, Kohlenstoff ---------- */
  const B = { rotors: 4, pistons: 14, Emax: 70e6, mass: 40, cp: 1450, worn: 0.68, Crim: 62e3, amb: 15, FUSE: 177, TO: 300 };   // 70 MJ und 4 Rotoren: A320-Unterlagen; * Masse und Wärmekapazität
  const energy = (mass, kt, share) => 0.5 * mass * Math.pow(kt * KT, 2) * share / 4;                               // je Bremse
  const STOPS = {
    normal: { n: 'Normal landing', m: 68000, kt: 128, share: 0.36, T0: 60, dur: 0.6 }, max: { n: 'Maximum braking', m: 79200, kt: 142, share: 0.78, T0: 60, dur: 0.35 },
    rto: { n: 'Rejected take-off', m: 97000, kt: 155, share: 0.84, T0: 110, dur: 0.5 }, drag: { n: 'Riding the brakes', m: 68000, kt: 128, share: 0.36, T0: 60, dur: 0.6, drag: 13e6 } };
  const HEAT_T = 45;                                                                                               // Minuten
  function heat(kind, o) {
    o = o || {}; const s = STOPS[kind], C = B.mass * B.cp * (o.worn ? B.worn : 1), E = energy(s.m, s.kt, s.share), dt = 0.01; let T = s.T0, W = 35, G = 30, sen = s.T0 * 0.9, psi = TY.psi, melt = null; const rec = [], cap = x => C * (0.72 + 0.28 * smooth(x, 100, 700));
    for (let i = 0; i <= HEAT_T / dt; i++) {
      const t = i * dt; if (i % 10 === 0) rec.push({ t, T, W, G, sen, psi, melt: melt !== null }); const fan = o.fan && t > 6;
      let q = t < s.dur ? E * 2 * (1 - t / s.dur) / (s.dur * 60) : 0; if (s.drag && t > 1 && t < 6) q += s.drag / 300;
      const K = T + 273, Ka = B.amb + 273, out = (fan ? 85 : 16) * (T - B.amb) + 1.05e-8 * (Math.pow(K, 4) - Math.pow(Ka, 4)) * (fan ? 1.1 : 1), rim = 13 * (T - W) + 5.2e-9 * (Math.pow(K, 4) - Math.pow(W + 273, 4));
      T += (q - out - rim) / cap(T) * dt * 60; W += (rim - (fan ? 40 : 14) * (W - B.amb) - 9 * (W - G)) / B.Crim * dt * 60; G += (9 * (W - G) - 4 * (G - B.amb)) / 3000 * dt * 60 * 0.4;
      sen += ((fan ? lerp(T, B.amb, 0.5) : T * 0.97) - sen) / (fan ? 1.2 : 2.6) * dt; if (melt === null && W >= B.FUSE) melt = t;
      psi = melt === null ? tempP(TY.psi, G - 30) : tempP(TY.psi, G - 30) * Math.exp(-(t - melt) / 0.35);
    }
    let Tm = 0, Wm = 0, tW = 0, cool = null; for (const r of rec) { Tm = Math.max(Tm, r.T); if (r.W > Wm) { Wm = r.W; tW = r.t; } } for (let i = rec.length - 1; i >= 0; i--) if (rec[i].T > B.TO) { cool = i + 1 < rec.length ? rec[i + 1].t : null; break; } else if (i === 0) cool = 0;
    return { rec, E: E + (s.drag || 0), Tm, Wm, tW, melt, cool };
  }
  const hm = {}; function heatM(k, o) { const q = k + (o && o.fan ? 'f' : '') + (o && o.worn ? 'w' : ''); return hm[q] || (hm[q] = heat(k, o)); }
  function heatAt(k, o, t) { const r = heatM(k, o), q = clamp(t / 0.1, 0, r.rec.length - 1), i = Math.min(r.rec.length - 2, q | 0), u = q - i, a = r.rec[i], b = r.rec[i + 1], z = {}; for (const n of ['T', 'W', 'G', 'sen', 'psi']) z[n] = lerp(a[n], b[n], u); z.melt = r.melt !== null && t >= r.melt; z.sum = r; return z; }

  /* ---------- Schlupf und Anti-Skid: ein Rad mit seinem Anteil am Flugzeug ---------- */
  const SF = { dry: { n: 'Dry', mu: 0.62, s0: 0.12, fall: 0.62, k: 0.0030 }, wet: { n: 'Wet', mu: 0.42, s0: 0.1, fall: 0.42, k: 0.0050 }, ice: { n: 'Ice', mu: 0.1, s0: 0.05, fall: 0.6, k: 0.0008 } };   // *
  function mu(surf, s, v) { const f = SF[surf], x = Math.max(0, s) / f.s0, pk = f.mu * (1 - f.k * (v || 0)); if (x <= 1) return pk * (2 * x / (1 + x * x)); const e = (s - f.s0) / (1 - f.s0); return pk * lerp(1, f.fall, 1 - Math.pow(1 - clamp(e, 0, 1), 1.7)); }
  const Q = { m: 0.94 * 66000 / 4, mm: 66000 / 4, J: 16, r: 0.6, kb: 0.0162, pmax: 3000, v0: 132 * KT };            // * kb in Nm je psi und N: siehe unten
  function stop(surf, as, o) {
    o = o || {}; const dt = 0.0005, step = 40, rec = [], pedal = o.pedal || 3000, spinup = o.early ? 0 : 1; let v = Q.v0, w = o.early ? 0 : v / Q.r, p = 0, x = 0, t = 0, cmd = 0, slide = 0, burst = null, lock = 0, muF = 0, th = 0, hold = o.early ? 1 : 0;
    for (let i = 0; i < 90 / dt; i++) {
      const s = v > 0.5 ? clamp(1 - w * Q.r / v, 0, 1) : 0; if (i % step === 0) rec.push({ t, v, w: w * Q.r, p, s, mu: muF, x, th, burst: burst !== null });
      const N = Q.m * g * (0.55 + 0.45 * smooth(t, 0, 1.5)), want = t > (o.early ? 0 : 0.8) ? pedal : 0;
      if (as) { if (hold) { cmd = 0; if (s < 0.05) hold = 0; } else if (s > SF[surf].s0 * 1.45) cmd = Math.max(0, cmd - 26000 * dt); else if (s < SF[surf].s0 * 0.95) cmd = Math.min(want, cmd + (cmd < want * 0.3 ? 5200 : 3000) * dt); if (v < 8) cmd = Math.min(want, cmd + 2000 * dt); } else cmd = want;
      p += clamp(cmd - p, -30000 * dt, 9000 * dt); muF = burst !== null ? 0.18 * (surf === 'ice' ? 0.4 : 1) : mu(surf, s, v);
      const Tb = p * 21.5, Fx = muF * N; w += (Fx * Q.r - (w > 0.02 || Tb < Fx * Q.r ? Tb : Fx * Q.r)) / Q.J * dt; if (w < 0) w = 0; if (w * Q.r > v) w = v / Q.r;
      const drag = 0.018 * v * v / 67 * 4.2 * 0.13; v -= (Fx / Q.mm + drag * 3.2 + 0.12) * dt; x += v * dt; t += dt; th += w * dt; if (s > 0.9 && v > 3) { lock += dt; slide += v * dt * (surf === 'dry' ? 1 : surf === 'wet' ? 0.35 : 0.08); } if (burst === null && slide > 85) burst = t;
      if (v <= 0.3) break;
    }
    rec.push(Object.assign({}, rec[rec.length - 1], { t, v: 0, w: 0, s: 0, x })); return { rec, T: t, x, lock, burst };
  }
  const sm = {}; function stopM(s, as, early) { const k = s + as + early; return sm[k] || (sm[k] = stop(s, as, { early })); }
  function stopAt(s, as, early, t) { const r = stopM(s, as, early), q = clamp(t / 0.02, 0, r.rec.length - 1), i = Math.min(r.rec.length - 2, q | 0), u = q - i, a = r.rec[i], b = r.rec[i + 1], o = {}; for (const k of ['v', 'w', 'p', 's', 'mu', 'x', 'th']) o[k] = lerp(a[k], b[k], u); o.burst = r.burst !== null && t >= r.burst; o.sum = r; return o; }

  /* ---------- Bugrad ---------- */
  const N = { rake: 9, trail: 0.05, R: 0.381, tiller: 75, pedal: 6, tow: 95, cam: 0.055 };                          // 9°, 50 mm, ±75°, ±6°, ±95°: A320-Unterlagen; * Hub der Nocke
  const trail = () => N.trail / Math.cos(N.rake * DEG) + N.R * Math.tan(N.rake * DEG);                             // Abstand Lenkachse am Boden zur Radaufstandsfläche
  const camMax = gap => gap >= 2 * N.cam ? 180 : 2 * Math.asin(clamp(gap / (2 * N.cam), 0, 1)) / DEG;             // grösster Winkel, den die Nocken bei diesem Spalt noch zulassen
  function shimmy(t, damp) { const f = 11, A0 = 1.4; if (t < 1) return 0; const u = t - 1, a = damp ? A0 * 3.2 * Math.exp(-u * 3.2) : A0 * 3.2 * Math.min(4.2, Math.exp(u * 0.75)); return a * Math.sin(2 * Math.PI * f * u * 0.35); }   // Winkel in Grad, gezeigt in Zeitlupe
  /* ---------- Bugrad oder Spornrad: gleiche Störung, gleiche Reifen, frei drehendes drittes Rad ---------- */
  const LOOP_T = 6;
  function loop(kind) {
    const tail = kind === 'tail', m = 1100, I = 1700, V = 22, a = tail ? 0.45 : -0.45, C = 26000, dt = 0.002, rec = []; let psi = 0, r = 0, vy = 0, x = 0, y = 0;   // a > 0: Haupträder vor dem Schwerpunkt
    for (let i = 0; i <= LOOP_T / dt; i++) {
      const t = i * dt; if (i % 10 === 0) rec.push({ t, psi, r, x, y, b: Math.atan2(vy, V) }); if (tail && Math.abs(psi) > 2.6) { r *= 0.985; vy *= 0.985; }
      const u = Math.max(2, V - 1.6 * t) * Math.max(0.12, Math.cos(clamp(psi, -1.5, 1.5))), kick = t > 0.8 && t < 1.05 ? 900 * a / 0.45 * (tail ? 1 : -1) : 0, al = Math.atan2(vy + a * r, Math.max(2, u)), Fy = -clamp(C * al, -5200, 5200);
      const w = r; vy += (Fy / m - u * w) * dt; r += ((Fy * a + kick * 1.5) / I - 0.25 * r) * dt; psi += r * dt; x += (u * Math.cos(psi) - vy * Math.sin(psi)) * dt; y += (u * Math.sin(psi) + vy * Math.cos(psi)) * dt;
    }
    return rec;
  }
  const lm = {}; function loopAt(k, t) { const r = lm[k] || (lm[k] = loop(k)), q = clamp(t / 0.02, 0, r.length - 1), i = Math.min(r.length - 2, q | 0), u = q - i, o = {}; for (const n in r[i]) o[n] = lerp(r[i][n], r[i + 1][n], u); return o; }
  return { clamp, lerp, smooth, g, KT, FPM, L, CHARGE, DROP_T, gas, sit, drop: dropM, dropAt, TY, tyre, tempP, fleet, B, energy, STOPS, HEAT_T, heat: heatM, heatAt, SF, mu, Q, stop: stopM, stopAt, N, trail, camMax, shimmy, LOOP_T, loopAt };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = R;
