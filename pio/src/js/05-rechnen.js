// Rechnung zum Aufschaukeln durch den Piloten (PIO): Flugzeug (schnelle Längs- und Rollbewegung), Steuerung mit Verzögerung,
// Ruder mit begrenzter Geschwindigkeit und ein Pilot, der eine Abweichung mit einer bestimmten Verstärkung bekämpft.
// Läuft auch in node (pruefen.js). Winkel in rad, Längen in m, Stick und Ruder von −1 bis 1 (ziehen und rechts positiv).
const LW = (() => {
  const DEG = Math.PI / 180, G0 = 9.80665, FT = 0.3048, KT = 0.514444, DT = 0.01;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  // Flugzeuge: V Fahrt, La Auftrieb je Anstellwinkel (1/s), w und z Frequenz und Dämpfung der schnellen Längsschwingung, Md Wirkung des
  // Höhenruders, Tr Rollzeitkonstante, Ld Wirkung der Querruder, th0 Lage im Horizontalflug, Kp und Kr normale Verstärkung des Piloten
  const TAILP = [-12.25, 2.094];
  const AC = { EXT: 0.33, zm: 3.795,
    a321: { n: 'Airbus A321neo', V: 72, La: 0.62, w: 1.35, z: 0.62, Md: 0.72, Tr: 0.75, Ld: 0.8, th0: 3.5 * DEG, Ta: 0.06, Kp: 4, Kr: 4.2, tail: 9.7 * DEG, wing: 17.9 },
    f22: { n: 'F-22A Raptor', V: 84, La: 0.95, w: 2.4, z: 0.55, Md: 1.5, Tr: 0.4, Ld: 2.4, th0: 6 * DEG, Ta: 0.04, Kp: 3.6, Kr: 1.6, tail: 20 * DEG, wing: 6.8, belly: 0.72 } };
  const RWY = { len: 2800, w: 45 };
  const PIL = { tau: 0.20, lead: 0.24, tn: 0.08 };                    // Reaktionszeit, Vorhalt, Muskeln
  const FAST = 4;                                                     // Ruder: volle Ausschläge je Sekunde, wenn alles gut ist
  const der = a => { const Mq = -(2 * a.z * a.w - a.La); return { Mq, Ma: -(a.w * a.w + Mq * a.La) }; };

  /* ---------- Kreis im Frequenzbereich: wo kippt er? ---------- */
  // Antwort Stick → Lage bei der Kreisfrequenz w: [Betrag, Phase in rad]
  function plant(ac, axis, Td, w) {
    const a = AC[ac]; let mag, ph;
    if (axis === 'roll') { mag = a.Ld / (w * Math.hypot(w, 1 / a.Tr)); ph = -Math.PI / 2 - Math.atan(w * a.Tr); }
    else { mag = a.Md * Math.hypot(w, a.La) / (w * Math.hypot(a.w * a.w - w * w, 2 * a.z * a.w * w)); ph = -Math.PI / 2 + Math.atan(w / a.La) - Math.atan2(2 * a.z * a.w * w, a.w * a.w - w * w); }
    return [mag / Math.hypot(1, w * a.Ta), ph - Math.atan(w * a.Ta) - w * Td];
  }
  function loop(ac, axis, Td, w) { const p = plant(ac, axis, Td, w); return [p[0] * Math.hypot(1, w * PIL.lead) / Math.hypot(1, w * PIL.tn), p[1] + Math.atan(w * PIL.lead) - Math.atan(w * PIL.tn) - w * PIL.tau]; }
  // Grenze: Kreisfrequenz mit 180° Verspätung und die Verstärkung (Vielfaches des normalen Piloten), bei der die Schwingung nicht mehr abklingt
  function critical(ac, axis, Td, gain) {
    let lo = 0.3, hi = 12; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (loop(ac, axis, Td, m)[1] > -Math.PI) lo = m; else hi = m; }
    const a = AC[ac], K = (axis === 'roll' ? a.Kr : a.Kp) * (gain || 1); return { w: lo, hz: lo / 2 / Math.PI, K: 1 / (loop(ac, axis, Td, lo)[0] * K) };
  }

  /* ---------- Flugzeug mit Steuerung ---------- */
  // o: ac, axis ('pitch' | 'roll'), Td Verzögerung (s), R Ruderrate (voll je s), G Empfindlichkeit des Sticks, h Höhe der Räder, x Ort
  function newPlane(o) {
    const a = AC[o.ac || 'a321']; return { ac: o.ac || 'a321', a, d_: der(a), Td: o.Td || 0, R: o.R || FAST, G: o.G || 1, t: 0, x: o.x || 0, z: 0, h: o.h === undefined ? 450 : o.h, psi: 0, V: a.V,
      al: 0, q: 0, dth: 0, ga: o.ga || 0, ph: 0, p: 0, d: 0, da: 0, cd: 0, ca: 0, sat: 0, buf: [], gnd: false, slide: false, dead: false, nz: 1, gy: 0, gr: 0, td: [], ev: [], ge: 1, thr: 0.5 };
  }
  // Ein Schritt: sx, sy Stick (rechts, ziehen), g Böe { q, p } als Drehbeschleunigung
  function step(s, sy, sx, dt, g) {
    const a = s.a, D = s.d_; s.buf.push([sy, sx]); const n = Math.round(s.Td / dt); while (s.buf.length > n + 1) s.buf.shift(); const u = s.buf.length > n ? s.buf[0] : [0, 0];
    s.cd = clamp(u[0] * s.G, -1, 1); s.ca = clamp(u[1] * s.G, -1, 1);
    const act = (d, c) => { const want = (c - d) / a.Ta, r = clamp(want, -s.R, s.R); s.sat = Math.max(s.sat, Math.abs(want) > s.R * 1.02 && Math.abs(c - d) > 0.05 ? 1 : 0); return clamp(d + r * dt, -1, 1); };
    s.sat = 0; s.d = act(s.d, s.cd); s.da = act(s.da, s.ca);
    if (s.gnd) { ground(s, dt); s.t += dt; return; }
    const qd = D.Ma * s.al + D.Mq * s.q + a.Md * s.d + ((g && g.q) || 0); s.al += (s.q - a.La * s.al) * dt; s.q += qd * dt; s.dth += s.q * dt;
    s.p += (-s.p / a.Tr + a.Ld * s.da + ((g && g.p) || 0)) * dt; s.ph += s.p * dt;
    s.gam = s.ga + s.dth - s.al; s.nz = 1 + a.V * a.La * s.al / G0; const lift = (Math.cos(s.ph) - 1) * G0 / a.V; s.ga += lift * dt * 0.6;      // Querlage kostet etwas Auftrieb
    s.vs = s.V * Math.sin(s.gam); s.psi += G0 / s.V * Math.tan(clamp(s.ph, -1, 1)) * dt; s.x += s.V * Math.cos(s.gam) * dt; s.z += s.V * Math.sin(s.psi) * dt; s.h += s.vs * dt; s.t += dt;
    const low = s.ac === 'f22' ? -a.belly : AC.EXT; if (s.h <= low) touch(s, low);
  }
  const thetaOf = s => s.a.th0 + s.ga + s.dth;
  function touch(s, low) { const th = thetaOf(s); s.h = low; s.low = low; s.td.push({ t: s.t, x: s.x, fpm: -s.vs / FT * 60, pitch: th / DEG, bank: s.ph / DEG, kt: s.V / KT }); s.gnd = true; s.slide = low < 0; s.thG = th; if (!s.slide && th > s.a.tail) s.ev.push({ k: 'tail', t: s.t }); s.vs = 0; s.nz = 1; }
  function ground(s, dt) {
    const to = s.slide ? 1.2 * DEG : 0; s.thG += (to - s.thG) * (1 - Math.exp(-dt / (s.slide ? 0.35 : 1.5))); s.q = 0; s.ph += -s.ph * (1 - Math.exp(-dt / 0.4)); s.p = 0; s.psi += -s.psi * (1 - Math.exp(-dt / 1.2));
    s.V = Math.max(0, s.V - (s.slide ? 1.6 : 1.9) * dt); s.x += s.V * dt; s.z += s.V * Math.sin(s.psi) * dt; s.vs = 0;
    if (!s.slide) s.h += (0 - s.h) * (1 - Math.exp(-dt / 0.22));
  }
  const pitchOf = s => s.gnd ? s.thG : thetaOf(s);

  /* ---------- Pilot ---------- */
  // K: Verstärkung als Vielfaches des normalen Piloten. Die Hand folgt mit Reaktionszeit, Vorhalt und Muskelträgheit.
  function newPilot(K) { return { K: K || 1, y: 0, x: 0, bp: [], br: [], mode: 'fly', k: 1 }; }
  function hand(P, key, e, de, K, dt) { const b = key === 'y' ? P.bp : P.br; b.push(e + PIL.lead * de); const n = Math.round(PIL.tau / dt); while (b.length > n + 1) b.shift(); const u = b.length > n ? b[0] : 0; P[key] += (clamp(K * u, -1, 1) - P[key]) * (1 - Math.exp(-dt / PIL.tn)); }
  function pilot(P, s, tgt, dt) {
    const a = s.a; let K = P.K * P.k; if (P.mode === 'free') { P.y += -P.y * (1 - Math.exp(-dt / 0.05)); P.x += -P.x * (1 - Math.exp(-dt / 0.05)); P.bp.length = P.br.length = 0; return; }
    const th = s.ga + s.dth; hand(P, 'y', tgt.th - th, (tgt.dth || 0) - s.q, a.Kp * K, dt); hand(P, 'x', (tgt.ph || 0) - s.ph, -s.p, a.Kr * K, dt); if (tgt.only === 'roll') P.y *= 0.2; if (tgt.only === 'pitch') P.x *= 0.5;
  }

  /* ---------- Durchlauf ---------- */
  // c: ac, task ('pitch' | 'roll' | 'land' | 'pass'), K, Td, R, G, gust (Grad Störung), sw { t, G } Umschalten der Empfindlichkeit,
  // react ('fight' | 'free' | 'soft' | 'ga'), tr Zeitpunkt der Reaktion, T Dauer
  const TG = 2.0;                                                    // die Störung kommt nach zwei Sekunden
  function snap(s, P, e) { return { t: s.t, x: s.x, z: s.z, h: s.h, th: pitchOf(s), ph: s.ph, psi: s.psi, q: s.q, p: s.p, sy: P ? P.y : 0, sx: P ? P.x : 0, cd: s.cd, ca: s.ca, d: s.d, da: s.da, sat: s.sat, nz: s.nz, vs: s.vs || 0, V: s.V, kt: s.V / KT, tg: e ? e.th + s.a.th0 : null, tp: e ? e.ph || 0 : 0, gnd: s.gnd, thr: s.thr, free: !!P && P.mode === 'free', gear: s.gear === undefined ? 1 : s.gear, cL: s.gnd && !s.slide ? AC.EXT - s.h : 0, cR: s.gnd && !s.slide ? AC.EXT - s.h : 0, cN: s.gnd && !s.slide && pitchOf(s) < 0.6 * DEG ? AC.EXT * 0.8 : 0, gs: s.V / KT, vz: 0, dr: 0, conf: s.gnd || s.h < 90 ? 5 : 0, tail: 9, slide: s.slide, spo: s.gnd && !s.slide ? smooth(s.t, s.td[0].t + 0.2, s.td[0].t + 1.2) : 0 }; }
  function run(c0) {
    const c = Object.assign({ K: 1 }, c0);
    const task = c.task || 'pitch', roll = task === 'roll', low = task === 'land' || task === 'pass' || roll, s = newPlane({ ac: c.ac, Td: c.Td, R: c.R, G: c.G, h: task === 'land' ? 62 : task === 'pass' ? 13 : roll ? 52 : 450, x: task === 'land' ? -920 : task === 'pass' ? -150 : roll ? -900 : -4200, ga: task === 'land' ? -3 * DEG : roll ? -3 * DEG : 0 });
    const P = newPilot(c.K), T = c.T || (task === 'pitch' ? 24 : 30), tr = [], Gu = c.gust === undefined ? 5 : c.gust, react = c.react || 'fight'; s.gear = c.ac === 'f22' ? 0 : 1; if (task === 'pass' || task === 'pitch') s.gear = 0;
    let done = 0, ga = false, want = s.ga; tr.push(snap(s, P, { th: s.ga, ph: 0 }));
    for (let i = 1; i <= T / DT; i++) {
      const t = i * DT, tgt = { th: 0, ph: 0, only: roll ? 'roll' : 'pitch' };
      if (roll) tgt.th = s.h > 16 ? -3 * DEG + s.al : -0.6 * DEG + s.al * 0.5; if (task === 'land') { want += (flare(s) - want) * DT / 0.7; tgt.th = want; if (c.K2 && !P.r) P.k = lerp(c.K2, c.K, smooth(s.h, 8, 48)) / c.K; } if (task === 'pass') { tgt.th = clamp((13 - s.h) * 0.0045 - (s.vs || 0) * 0.003, -0.05, 0.05); if (c.sink && t > c.sink) tgt.th = -1.5 * DEG; }
      if (roll) tgt.only = ''; if (c.sw && !done && t >= c.sw.t) { done = 1; s.G = c.sw.G; s.ev.push({ k: 'sw', t }); }
      if (c.react && c.react !== 'fight' && t >= (c.tr || 8) && !P.r) { P.r = t; s.ev.push({ k: react, t }); if (react === 'soft') P.k = 0.4 / c.K; else { P.mode = 'free'; if (react === 'ga') ga = true; } }
      if (P.mode === 'free' && t > P.r + (react === 'ga' ? 0.8 : 2.4)) { P.mode = 'fly'; P.k = (ga ? 0.7 : 0.45) / c.K; }
      if (ga) { s.thr = Math.min(1, s.thr + DT * 0.4); tgt.th = 0.5 * DEG + smooth(t, P.r + 0.8, P.r + 4.5) * 7 * DEG; tgt.ph = 0; s.ga = lerp(s.ga, 0, DT * 1.4); }
      if (c.sw) s.gear = 1 - smooth(t, c.sw.t - 0.5, c.sw.t + 3.5); const g = t > TG && t < TG + 0.5 ? { q: roll ? 0 : Gu * DEG * 2.4 * (s.ac === 'f22' ? 2 : 1), p: roll ? Gu * DEG * 3.4 : 0 } : null;
      if (!s.gnd) pilot(P, s, tgt, DT); else { P.y += -P.y * 0.05; P.x += -P.x * 0.05; } step(s, P.y, P.x, DT, g);
      if (roll && !s.gnd && Math.abs(Math.sin(s.ph)) * s.a.wing > s.h + 4.6 && !s.ev.some(e => e.k === 'wing')) s.ev.push({ k: 'wing', t });
      if (i % 5 === 0) tr.push(snap(s, P, tgt)); if (s.gnd && t > s.td[0].t + (s.slide ? 14 : 6)) break;
    }
    return finish({ c, task, ac: s.ac,  tr, td: s.td, ev: s.ev, T: tr[tr.length - 1].t });
  }
  // Abfangen: ab 12 m langsam auf eine kleine Sinkrate. Die gewünschte Längslage folgt aus der Sinkrate.
  function flare(s) { const V = s.V, want = -lerp(0.55, V * Math.sin(3 * DEG), smooth(s.h, 1, 14)), vs = s.vs === undefined ? V * Math.sin(s.ga) : s.vs; return want / V + s.al + (want - vs) / V * 0.6; }
  function finish(R) { R.e = k => R.ev.find(e => e.k === k); const A = R.task === 'roll' ? 'ph' : 'th'; R.A = A; const f = R.tr.filter(o => o.t > TG + 0.6 && !o.gnd); R.max = Math.max(...f.map(o => Math.abs(o[A] - (A === 'th' ? o.tg : 0)))) / DEG; R.nz = [Math.min(...f.map(o => o.nz)), Math.max(...f.map(o => o.nz))]; R.sat = f.filter(o => o.sat).length / Math.max(1, f.length); R.pio = 0; for (let t = 3; t <= R.T; t += 0.2) { const m = measure(R.tr, A, t); if (isPio(m)) { R.pio = t; R.pm = m; break; } } { const e = R.c.react && R.c.react !== 'fight' ? R.c.tr || 8 : R.T, L = f.filter(o => o.t >= R.pio - 3 && o.t <= e); R.satP = R.pio && L.length ? L.filter(o => o.sat).length / L.length : 0; } R.m = measure(R.tr, A, R.c.react && R.c.react !== 'fight' ? R.c.tr || 8 : R.td[0] ? R.td[0].t : R.T); return R; }

  /* ---------- Verspätung zwischen Stick und Lage ---------- */
  // Aus den letzten Sekunden: Periode aus den Nulldurchgängen des Sticks, Phase aus der Grundschwingung beider Verläufe
  function measure(tr, A, t, win) { if (win) return meas(tr, A, t, win); const a = meas(tr, A, t, 4); return a && a.n >= 4 ? a : meas(tr, A, t, 7); }
  function meas(tr, A, t, W) {
    const k = A === 'ph' ? 'sx' : 'sy', L = tr.filter(o => o.t <= t + 1e-6 && o.t > t - W && !o.gnd); if (L.length < 30) return null;
    const mean = f => L.reduce((a, o) => a + f(o), 0) / L.length, ms = mean(o => o[k]), mt = mean(o => o[A]), as = Math.sqrt(2 * mean(o => (o[k] - ms) ** 2)), at = Math.sqrt(2 * mean(o => (o[A] - mt) ** 2)) / DEG; let z = [], last = 0;
    for (let i = 1; i < L.length; i++) { const a = L[i - 1][k] - ms, b = L[i][k] - ms; if (a * b < 0 && L[i].t - last > 0.15) { z.push(lerp(L[i - 1].t, L[i].t, a / (a - b))); last = L[i].t; } }
    if (z.length < 3 || as < 0.05) return { as, at, n: z.length, per: 0, hz: 0, lag: 0 };
    const nh = Math.floor((z.length - 1) / 2) * 2, per = (z[z.length - 1] - z[z.length - 1 - nh]) / nh * 2, w = 2 * Math.PI / per, a = z[z.length - 1 - nh], F = f => { let c = 0, s = 0; for (const o of L) if (o.t >= a && o.t <= z[z.length - 1]) { c += f(o) * Math.cos(w * o.t); s += f(o) * Math.sin(w * o.t); } return Math.atan2(s, c); };
    let lag = (F(o => o[A] - mt) - F(o => o[k] - ms)) / DEG; lag = ((lag % 360) + 360) % 360; return { as, at, n: z.length, per, hz: 1 / per, lag };
  }
  // PIO: mehrere grosse Umkehrungen, Flugzeug gegenläufig zum Stick
  const isPio = m => !!m && m.n >= 4 && m.as > 0.25 && m.at > 1.6 && m.lag > 120 && m.lag < 260 && m.hz > 0.15 && m.hz < 1.5;
  function at(tr, t) { if (!tr.length) return null; if (t <= tr[0].t) return tr[0]; const n = tr.length - 1; if (t >= tr[n].t) return tr[n]; let i = Math.min(n - 1, Math.max(0, Math.floor((t - tr[0].t) / 0.05))); while (i < n - 1 && tr[i + 1].t < t) i++; while (i > 0 && tr[i].t > t) i--; const a = tr[i], b = tr[i + 1], u = (t - a.t) / (b.t - a.t || 1), o = {}; for (const k in a) o[k] = typeof a[k] === 'number' && typeof b[k] === 'number' ? lerp(a[k], b[k], u) : a[k]; return o; }
  /* ---------- Fälle ---------- */
  const CASE = {
    ok: { n: 'Calm pilot', s: 'Small, patient inputs', c: { K: 1 } },
    bobble: { n: 'Tight pilot', s: 'The nose bobbles, then settles', c: { K: 2.2 } },
    tight: { n: 'Very tight pilot', s: 'Reacts to everything at once', c: { K: 3 } },
    delay: { n: 'Slow system', s: '0.3 s from stick to elevator', c: { K: 1.4, Td: 0.3 } },
    sens: { n: 'Sensitive stick', s: 'Every input works 2.3 times as much', c: { K: 1.4, G: 2.3 } },
    small: { n: 'Slow elevator, small gust', s: 'The limit is never reached', c: { K: 2, R: 0.5, gust: 3 } },
    big: { n: 'Slow elevator, larger gust', s: 'The elevator cannot keep up', c: { K: 2, R: 0.5, gust: 6 } },
    mode: { n: 'Sudden change', s: 'The stick gets 3.5 times as sensitive', c: { K: 1.4, sw: { t: 6, G: 3.5 } } },
    land: { n: 'Normal flare', s: 'Patient landing', c: { task: 'land', K: 1, gust: 1.5 } },
    landpio: { n: 'PIO in the flare', s: 'Tight pilot close to the ground', c: { task: 'land', K: 1.8, K2: 4.6, Td: 0.15, gust: 4 } },
    roll: { n: 'Normal short final', s: 'Wings kept level', c: { task: 'roll', K: 1 } },
    toronto: { n: 'Toronto 2002', s: 'A321, flaps full, ice on the flaps', c: { task: 'roll', K: 1.9, G: 2.1, gust: 6 } },
    yf22: { n: 'YF-22, 1992', s: 'Rebuilt with an F-22A', c: { ac: 'f22', task: 'pass', K: 1.2, R: 1.6, gust: 3, sink: 5, sw: { t: 2, G: 2.1 } } },
  };
  // Welche Art war es? 0 keine PIO, 1 linear, 2 Ruderrate, 3 Umschalten
  function category(R) { if (!R.pio) return 0; if (R.c.sw) return 3; return R.satP > 0.4 ? 2 : 1; }
  return { DEG, G0, FT, KT, DT, AC, RWY, PIL, FAST, TG, clamp, lerp, smooth, plant, loop, critical, newPlane, step, newPilot, pilot, pitchOf, snap, run, flare, finish, measure, isPio, at, TAILP, ENGP: [[6.1, 0.49, 6.0], [5.53, 0.58, 6.24]], TIPP: [[-3.06, 3.97, 16.96], [-4.31, 4.07, 17.06]], CASE, category };
})();
if (typeof module !== 'undefined') module.exports = LW;
