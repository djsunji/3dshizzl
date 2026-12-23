// Rechnungen (auch mit node prüfbar): Widerstand und Leistung über der Fahrt für die Cessna 172S und die A321neo, daraus Fahrt für den kleinsten
// Widerstand (VMD) und die kleinste Leistung (VMP), die zwei Schnittpunkte mit dem Schub, der Flug in der Längsbewegung, der Pilot mit richtiger
// und falscher Technik, die Abläufe (SCN) und die Beurteilung.
// Lehrmodell: Beiwerte so gewählt, dass bekannte Fahrten gut herauskommen (C172S: Überziehen um 52 kt, bestes Gleiten um 70 kt; A321neo 75 t: VMD sauber
// um 226 kt, Anflug 140 kt); keine Herstellerdaten. Fahrten sind äquivalente Fahrten, hier gleich IAS gesetzt.
const G0 = 9.80665, KT = 0.514444, FT = 0.3048, RD = Math.PI / 180, RHO0 = 1.225;
const lim_ = (v, a, b) => v < a ? a : v > b ? b : v, mix_ = (a, b, u) => a + (b - a) * u;
const sst_ = (a, b, x) => { const u = lim_((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const sigAt = ft => Math.pow(Math.max(0.2, 1 - 6.8756e-6 * ft), 4.2559);
const qOf = kt => 0.5 * RHO0 * (kt * KT) ** 2, tasOf = (kt, ft) => kt * KT / Math.sqrt(sigAt(ft));

/* ---------- Die zwei Flugzeuge ---------- */
// cf: 0 sauber, 1 Landestellung (Klappen, bei der A321neo mit Fahrwerk). cs: ab diesem Auftriebsbeiwert löst sich Strömung ab (zusätzlicher Widerstand)
const AC = {
  c172: { n: 'Cessna 172', jet: false, m: 1157, m0: 850, m1: 1157, S: 16.17, b: 11, k: 0.0512, ks: 0.24, CLa: 4.9, eng: 1, T0: 2700, ha: 1.2, qMax: 9, vLo: 40, vHi: 125, vFl: 95, react: 4,
    cf: [{ n: 'Flaps up', cd0: 0.040, CL0: 0.30, clm: 1.60, cs: 1.05 }, { n: 'Flaps 30°', cd0: 0.088, CL0: 0.85, clm: 2.12, cs: 1.55 }] },
  a321: { n: 'A321neo', jet: true, m: 75000, m0: 55000, m1: 93500, S: 122.6, b: 35.8, k: 0.0381, ks: 0.22, CLa: 5.6, eng: 2, T0: 143000, ha: 3.9, qMax: 5, vLo: 100, vHi: 330, vFl: 215, react: 2.4,
    cf: [{ n: 'Clean', cd0: 0.020, CL0: 0.17, clm: 1.45, cs: 1.05 }, { n: 'Flaps full, gear down', cd0: 0.098, CL0: 1.05, clm: 2.88, cs: 2.35 }] },
};
// Umstände: { ac, m, cf (0 … 1, auch dazwischen), h (ft), bank (Grad), eng (Triebwerke), ge (Bodeneffekt, 1 = keiner), slope (Bahn in Grad, −3 = Gleitweg) }
const fOf = (A, u) => { const [a, b] = A.cf; if (!(u > 0)) return a; if (u >= 1) return b; const f = { n: 'Flaps 10°' }; for (const k of ['cd0', 'CL0', 'clm', 'cs']) f[k] = mix_(a[k], b[k], u); return f; };
const std = (ac, o) => Object.assign({ ac, m: AC[ac].m, cf: 0, h: 1000, bank: 0, eng: AC[ac].eng }, o || {});
const clNeed = (c, kt, n) => c.m * G0 * (n === undefined ? 1 / Math.cos(c.bank * RD) : n) / (qOf(kt) * AC[c.ac].S);
const vStall = c => Math.sqrt(2 * c.m * G0 / Math.cos(c.bank * RD) / (RHO0 * AC[c.ac].S * fOf(AC[c.ac], c.cf).clm)) / KT;
// Bodeneffekt: Anteil des induzierten Widerstands, y = Höhe des Flügels in Spannweiten
const geOf = y => { const u = (16 * Math.max(0.05, y)) ** 2; return u / (1 + u); };
/* Widerstand im Horizontalflug in N: { p: schädlich, i: vom Auftrieb (mit Ablösung nahe am Überziehen), d: Summe } */
function dragCl(A, f, kt, cl, ge) { const qS = qOf(kt) * A.S, p = qS * f.cd0, i = qS * (A.k * cl * cl * (ge || 1) + A.ks * Math.max(0, cl - f.cs) ** 2); return { p, i, d: p + i, cl }; }
const drag = (c, kt) => dragCl(AC[c.ac], fOf(AC[c.ac], c.cf), kt, clNeed(c, kt), c.ge);
/* Schub, der die Bahn hält (waagrecht oder auf dem Gleitweg) */
const need = (c, kt) => drag(c, kt).d + (c.slope ? c.m * G0 * Math.sin(c.slope * RD) : 0);
/* Leistung in kW: Widerstand mal wahre Fahrt */
const power = (c, kt) => need(c, kt) * tasOf(kt, c.h) / 1000;
/* Schub in N aller laufenden Triebwerke: lv Hebel 0 … 1 */
function thrust(c, lv, kt) {
  const A = AC[c.ac], s = sigAt(c.h), V = tasOf(kt, c.h);
  if (A.jet) { const M = V / 340 / Math.sqrt(1 - 6.8756e-6 * c.h); return c.eng * A.T0 * mix_(0.05, 1, lv) * (1 - 0.95 * M + 0.5 * M * M) * Math.pow(s, 0.85); }
  return A.T0 * ((1.132 * s - 0.132) * lv - s * 0.35 * V / 60 * (0.45 + 0.55 * lv));       // fester Propeller: der Schub nimmt mit der Fahrt ab
}
/* Hebel, der bei dieser Fahrt den Schub N gibt (nicht begrenzt) */
function leverFor(c, N, kt) { const a = thrust(c, 0, kt), b = thrust(c, 1, kt); return (N - a) / (b - a); }
const leverLevel = (c, kt) => leverFor(c, need(c, kt), kt);
function minOf(f, a, b) { for (let i = 0; i < 60; i++) { const x = a + (b - a) * 0.382, y = a + (b - a) * 0.618; if (f(x) < f(y)) b = y; else a = x; } return (a + b) / 2; }
const vHi = c => AC[c.ac].vHi, vEnd = c => mix_(AC[c.ac].vHi, AC[c.ac].vFl, lim_(c.cf, 0, 1));   // vEnd: so weit wird die Kurve gezeichnet (mit Klappen weniger)
const vmd = c => minOf(v => drag(c, v).d, vStall(c), vHi(c)), vmp = c => minOf(v => power(c, v), vStall(c), vHi(c));
/* Fahrten, bei denen Schub und Widerstand gleich sind: [langsam, schnell], null = keiner */
function meets(c, lv) {
  const f = v => thrust(c, lv, v) - need(c, v), a = vStall(c), b = vHi(c) * 1.25; let best = a, fb = f(a); for (let i = 0; i <= 80; i++) { const v = a + (b - a) * i / 80, q = f(v); if (q > fb) { fb = q; best = v; } } if (fb < 0) return [null, null];
  const bis = (lo, hi, up) => { for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if ((f(m) > 0) === up) hi = m; else lo = m; } return (lo + hi) / 2; };
  return [f(a) > 0 ? null : bis(a, best, true), f(b) > 0 ? null : bis(best, b, false)];
}
/* Steigrate in ft/min bei Hebelstellung lv und fester Fahrt */
const climb = (c, lv, kt) => (thrust(c, lv, kt) - drag(c, kt).d) * tasOf(kt, c.h) / (c.m * G0) / FT * 60;

/* ---------- Flug in der Längsbewegung ---------- */
function clOf(A, f, a) { const w = 3 * RD, st = (f.clm - f.CL0) / A.CLa + w / 2, e = st - w; if (a < e) return f.CL0 + A.CLa * a; if (a < st) { const u = (a - e) / w; return f.CL0 + A.CLa * (e + w * (u - u * u / 2)); } return Math.max(0.7 * f.clm, f.clm - (a - st) * 2.6); }
const aStall = (A, f) => (f.clm - f.CL0) / A.CLa + 1.5 * RD;
const aFor = (A, f, cl) => { let lo = -12 * RD, hi = aStall(A, f); for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (clOf(A, f, m) < cl) lo = m; else hi = m; } return (lo + hi) / 2; };
// o: { ac, kt, ft (Höhe über Boden der Räder), el (Platzhöhe ft), cf, m, lv, gam, x }
function newPlane(o) {
  const c = std(o.ac, { m: o.m || AC[o.ac].m, cf: o.cf || 0, h: (o.el || 0) + o.ft, eng: o.eng || AC[o.ac].eng }), A = AC[o.ac], f = fOf(A, c.cf), gam = (o.gam || 0) * RD, a = aFor(A, f, clNeed(c, o.kt, Math.cos(gam)));
  const lv = o.lv === undefined ? lim_(leverFor(c, drag(c, o.kt).d + c.m * G0 * Math.sin(gam), o.kt), 0, 1) : o.lv, T = thrust(c, lv, o.kt);
  return { ac: o.ac, A, c, f, el: o.el || 0, x: o.x || 0, h: o.ft * FT + A.ha, V: tasOf(o.kt, c.h), kt: o.kt, gam, a, th: gam + a, q: 0, lever: lv, lv, T, D: T, t: 0, n: 1, vd: 0, vv: 0, stalled: false, buf: 0, gust: 0, dr: drag(c, o.kt), el0: c.h, rate: 1, ground: false, hMin: o.ft };
}
// st: { y: Knüppel −1 … 1 (ziehen +), lv: Hebel }. dk: Fahrtänderung durch eine Bö in kt/s
function step(s, st, dt) {
  const A = s.A, c = s.c, f = s.f; c.h = s.el + (s.h - A.ha) / FT; const sr = Math.sqrt(sigAt(c.h)); s.kt = s.V * sr / KT; const kt = Math.max(15, s.kt), qS = qOf(kt) * A.S;
  s.lever = lim_(st.lv, 0, 1); const rate = A.jet ? (s.lever > s.lv ? 0.05 + 0.32 * s.lv : 0.3) : 1.6; s.lv += lim_(s.lever - s.lv, -(A.jet ? 0.3 : 1.6) * dt, rate * dt);    // Strahltriebwerke brauchen aus dem Leerlauf lange
  s.T = thrust(c, s.lv, kt); const a = s.th - s.gam, cl = clOf(A, f, a), over = Math.max(0, a - aStall(A, f)), ge = geOf(((s.h - A.ha) + A.b * 0.2) / A.b); c.ge = ge; s.dr = dragCl(A, f, kt, cl, ge); s.D = s.dr.d + qS * over * 1.6; s.L = qS * cl; s.stalled = over > 0.2 * RD; s.buf = lim_((a - aStall(A, f) + 1.5 * RD) / (3 * RD), 0, 1); s.cl = cl;
  const W = c.m * G0, vd = (s.T - s.D) / c.m - G0 * Math.sin(s.gam) + (st.dk || 0) * KT / sr, gd = (s.L / W - Math.cos(s.gam)) * G0 / Math.max(8, s.V);
  const qc = lim_(st.y || 0, -1, 1) * A.qMax * RD - over * 2.5; s.q += (qc - s.q) * (1 - Math.exp(-A.react * dt)); s.th += s.q * dt; s.V = Math.max(8, s.V + vd * dt); s.gam += gd * dt; s.a = a; s.n = s.L / W;
  s.vd += (vd * sr / KT - s.vd) * (1 - Math.exp(-dt / 0.4)); s.vv = s.V * Math.sin(s.gam); s.x += s.V * Math.cos(s.gam) * dt; s.h += s.vv * dt; s.t += dt; if (s.t > 0.5) s.hMin = Math.min(s.hMin, (s.h - A.ha) / FT);
  if (s.h <= A.ha) { s.h = A.ha; if (!s.hit) { s.hit = true; s.vHit = -s.vv / FT * 60; s.xHit = s.x; } } return s;
}

/* ---------- Der Pilot ---------- */
// mode: 'gam' Bahnwinkel P.gam halten (dazu Höhe P.alt oder Gleitweg P.gp), 'th' Nicklage halten, 'spd' Fahrt P.vt über die Nase. thr: 'fix' Hebel P.lv, 'spd' Fahrt über den Schub
function newPilot(tech, s) { return { tech, mode: 'gam', gam: 0, thr: 'fix', lv: s ? s.lever : 0, vt: 0, ii: 0, iy: 0, say: '', step: 0 }; }
const GP0 = 3, gpH = x => Math.max(0, (-x) * Math.tan(GP0 * RD)) + 0;            // Höhe des Gleitwegs in m über dem Aufsetzpunkt x = 0
function fly(s, P, dt) {
  const A = s.A, c = s.c, W = c.m * G0; let g = P.gam * RD, y; if (P.alt !== undefined) g = lim_((P.alt * FT + A.ha - s.h) / s.V * 0.35, -5 * RD, 6 * RD); if (P.gp) g = -GP0 * RD + lim_((gpH(s.x) + A.ha - s.h) / s.V * 0.3, -2 * RD, 3.4 * RD);
  const top = aStall(A, s.f) - 1.6 * RD;
  if (P.mode === 'spd') { const want = lim_((P.vt - s.kt) * 0.22, -1.2, 1.6) * KT; P.iy += (lim_((s.T - s.D) / W - want / G0, -8 * RD, 11 * RD) - P.iy) * (1 - Math.exp(-dt / 0.8)); g = P.iy; }
  if (P.mode === 'th') y = (P.th * RD - s.th) * 2;
  else { const af = aFor(A, s.f, lim_(W * Math.cos(g) / (qOf(Math.max(15, s.kt)) * A.S), 0, s.f.clm)); P.ii = lim_(P.ii + (g - s.gam) * dt * 0.5, -0.05, 0.05); const th = g + Math.min(af + (g - s.gam) * 0.8 + P.ii, top); y = (th - s.th) * 2.4; if (s.a > top) y = Math.min(y, (top - s.a) * 4); }
  if (P.thr === 'spd') { const n = leverFor(c, s.D + W * Math.sin(g) + c.m * lim_((P.vt - s.kt) * 0.3, -1.2, 1.2) * KT, Math.max(20, s.kt)), l = lim_(n, 0, 1); P.lv += lim_(l - P.lv, -0.5 * dt, 0.5 * dt); }
  return { y: lim_(y / (A.qMax * RD), -1, 1), lv: P.lv, dk: P.dk || 0 };
}

/* ---------- Abläufe ---------- */
const say_ = (P, k, t) => { P.step = k; P.say = t; };                            // k: 0 blau, 1 gelb, 2 grün, 3 rot
const kick = (P, t, t0, d, len) => { P.dk = t >= t0 && t < t0 + len ? d / len : 0; };
const HOT = 7000;                                                              // Platzhöhe für «hoch und heiss» (Dichtehöhe in ft)
const SCN = {
  gust: { n: 'A gust, thrust unchanged', s: 'Speed runs away or comes back', rate: 4, end: 100, ini: d => ({ ac: d.ac, kt: d.v, ft: 3000, cf: d.cf }),
    run(s, P, t, d) {
      P.alt = 3000; P.thr = 'fix'; if (P.lv0 === undefined) P.lv0 = s.lever; P.lv = P.lv0; const k = d.up ? 1 : -1, z = d.dk, g0 = d.tech === 'back' ? 3 : 8; kick(P, t, g0, k * z, 4); if (P.v0 === undefined) P.v0 = s.kt; const e = s.kt - P.v0;
      if (t < g0) say_(P, 0, 'Steady at ' + Math.round(P.v0) + ' kt, thrust fixed'); else if (t < g0 + 4) { say_(P, 1, 'Gust: ' + (k > 0 ? '+' : '−') + z + ' kt'); P.e0 = Math.abs(e); }
      else { P.e1 = Math.abs(e); if (d.front) say_(P, P.e1 < z * 0.35 ? 2 : 0, P.e1 < z * 0.35 ? 'Nearly back, throttle untouched' : 'The speed comes back'); else say_(P, 3, s.stalled || s.kt < vStall(s.c) + 1.5 ? 'At the stall' : k < 0 ? 'Slower means more drag: it runs away' : 'It accelerates, away from ' + Math.round(P.v0) + ' kt'); }
      if (!d.front && k < 0 && (s.kt < vStall(s.c) + 0.8 || s.stalled)) { P.end = P.halt = true; } if (!d.front && k > 0 && s.kt > 98 && !s.A.jet) P.end = true;
    } },
  slow: { n: 'Slow flight', s: 'Thrust goes up while the speed goes down', rate: 4, end: 92, ini: () => ({ ac: 'c172', kt: 75, ft: 3000, cf: 1 }),
    run(s, P, t) { P.alt = 3000; P.thr = 'spd'; P.vt = lim_(75 - (t - 4) * 0.36, 50, 75); const lv = Math.round(s.lever * 100); if (P.lmin === undefined || lv < P.lmin) P.lmin = lv; const lo = lv < P.lmin + 1; say_(P, t < 4 ? 0 : lo ? 0 : 1, t < 4 ? 'Flaps 30°, 75 kt' : lo ? 'Slower, and less throttle' : s.kt > 51 ? 'Slower, but now more throttle' : 'Slow flight: ' + lv + ' % throttle'); } },
  sink: { n: 'Low on the approach', s: 'Cessna 172, 55 kt, below the path', rwy: true, slope: -3, rate: 1, end: 40, ini: () => ({ ac: 'c172', kt: 55, ft: 190, cf: 1, x: -1350, gam: -3 }),
    run(s, P, t) {
      const k = P.tech, d = (gpH(s.x) + s.A.ha - s.h) / FT; if (P.lv0 === undefined) { P.lv0 = s.lever; P.lv = P.lv0; } if (t < 3) { P.gam = -3; say_(P, 1, 'Below the glide path, 55 kt'); return; }
      if (k === 'pull') { P.gam = s.h > gpH(s.x) + s.A.ha - 3 ? -3 : 1.2; const v = s.vv / FT * 60; if (v < -330 || P.dn) P.dn = true; if (s.hit) P.end = P.halt = true; say_(P, P.dn ? 3 : 1, s.hit ? 'Down before the runway' : t < 7 ? 'Nose up: it climbs a little' : !P.dn ? 'The speed falls, the drag grows' : 'It sinks faster than before'); return; }
      if (k === 'thr') { P.gp = true; P.thr = 'spd'; P.vt = 56; say_(P, d > 25 ? 0 : 2, d > 25 ? 'Throttle up first, nose follows' : 'On the path, throttle back a little'); return; }
      P.gp = true; P.thr = 'spd'; P.vt = 65; say_(P, d > 25 || s.kt < 62 ? 0 : 2, d > 25 || s.kt < 62 ? 'Full throttle, speed to 65 kt' : 'On the path at 65 kt');
    } },
  mush: { n: 'Behind the curve, full throttle', s: 'Cessna 172, heavy, high and hot', rate: 1, end: 52, el: HOT, ini: () => ({ ac: 'c172', kt: 47.5, ft: 330, el: HOT, cf: 1, lv: 1, gam: -2 }),
    run(s, P, t) {
      const k = P.tech; P.lv = 1; P.deep = false; const h = (s.h - s.A.ha) / FT;
      if (t < 4 || k === 'pull') { P.mode = 'gam'; P.gam = 2; say_(P, 3, t < 4 ? 'Full throttle, nose high, sinking' : s.hit ? 'Into the ground' : 'Holding the nose up: it keeps sinking'); if (s.hit) P.end = P.halt = true; return; }
      if (P.h0 === undefined) P.h0 = h; P.mode = 'spd'; P.vt = k === 'flap' ? 66 : 60; if (k === 'flap' && s.kt > 56) s.fl = 0.33; say_(P, s.kt < P.vt - 3 ? 1 : 2, s.kt < P.vt - 3 ? 'Nose down: trade height for speed' : s.vv > 0.2 ? 'Out of the valley: it climbs' : 'Speed first, then climb');
    } },
  lift: { n: 'Lifted off too early', s: 'Cessna 172, high, hot and heavy', rwy: true, rate: 1, end: 60, el: 6200, ini: () => ({ ac: 'c172', kt: 50.5, ft: 4, el: 6200, cf: 0.33, lv: 1, x: 500 }),
    run(s, P, t) {
      const k = P.tech; P.lv = 1; if (k === 'pull') { P.mode = 'gam'; P.gam = 3; say_(P, t < 3 ? 0 : 3, t < 3 ? 'Airborne at 50 kt' : t < 14 ? 'Out of ground effect the drag rises' : 'Stuck at 50 kt: it hardly climbs'); if (s.hit) P.end = P.halt = true; return; }
      if (s.kt < 66 && !P.go) { P.mode = 'gam'; P.gam = 0; P.alt = 6; say_(P, t < 3 ? 0 : 1, t < 3 ? 'Airborne at 50 kt' : 'Stay low and let it accelerate'); } else { P.go = true; P.alt = undefined; P.mode = 'spd'; P.vt = 68; say_(P, 2, 'Now climb at 68 kt'); }
    } },
  decay: { n: 'Speed decay on approach', s: 'A321neo, autothrust off', rwy: true, slope: -3, rate: 1, end: 62, ini: () => ({ ac: 'a321', kt: 152, ft: 1450, cf: 1, x: -8450, gam: -3 }),
    run(s, P, t) {
      const k = P.tech; P.deep = false; if (P.ga) { P.lv = 1; P.gp = false; P.mode = 'gam'; P.gam = s.kt > 134 ? 4 : s.kt > 122 ? 1 : 0; say_(P, s.vv > 1 ? 2 : 1, s.lv < 0.75 ? 'Full thrust: the engines need seconds' : s.vv > 1 ? 'Go-around' : 'Thrust is there: height stops falling'); return; }
      P.gp = true; if (k === 'ok') { P.thr = 'spd'; P.vt = 140; say_(P, 2, s.kt > 143 ? 'Slowing down to 140 kt' : 'Thrust set for 140 kt'); return; }
      P.thr = 'fix'; P.lv = 0; if (s.kt < (k === 'late' ? 112 : 127) && !P.ga) { P.ga = true; P.tg = t; P.kg = s.kt; } say_(P, s.kt > 141 ? 0 : s.kt > 130 ? 1 : 3, s.kt > 141 ? 'Thrust idle, slowing down' : s.kt > 130 ? 'Below 140 kt, still idle' : 'Back side: drag grows, speed falls');
    } },
};
const TECH = { ok: 'By the book', pull: 'Only pull', thr: 'Throttle at the same speed', nose: 'Nose down', flap: 'Nose down, flaps up', late: 'Too late', early: 'In time', front: 'Front side', back: 'Back side', up: 'Gust ahead', acc: 'Accelerate first', jf: 'A321neo, front', jb: 'A321neo, back' };
/* Umstände einer Vorführung */
function detail(id, tech) {
  const d = { tech }; if (id === 'gust') { const j = tech === 'jf' || tech === 'jb'; Object.assign(d, { front: tech === 'front' || tech === 'jf', up: tech === 'up', ac: j ? 'a321' : 'c172', cf: 0, v: tech === 'jf' ? 285 : tech === 'jb' ? 190 : tech === 'front' ? 95 : 58, dk: tech === 'front' ? 10 : j ? 12 : 3 }); } return d;
}
const rateOf = (id, d) => id === 'gust' ? (d.ac === 'a321' ? 15 : d.tech === 'back' ? 1 : 4) : SCN[id].rate;
function startScn(id, tech) { const d = detail(id, tech || 'ok'), s = newPlane(SCN[id].ini(d)); s.c.slope = SCN[id].slope || 0; s.scn = id; s.d = d; s.rate = rateOf(id, d); return s; }
const setCf = (s, u) => { s.c.cf = u; s.f = fOf(s.A, u); };
// Klappen fahren zum Ziel s.fl (0 … 1)
function flapStep(s, dt) { if (s.fl === undefined || s.fl === s.c.cf) return; const d = s.fl - s.c.cf; setCf(s, Math.abs(d) < dt / 9 ? s.fl : s.c.cf + Math.sign(d) * dt / 9); }
/* Ein Ablauf im Schnelldurchgang */
function runScn(id, tech, T_) {
  const s = startScn(id, tech), P = newPilot(tech || 'ok', s), dt = 1 / 60, H = [], n = Math.round((T_ || SCN[id].end * (id === 'gust' && s.c.ac === 'a321' ? 4 : 1)) / dt);
  for (let i = 0; i < n; i++) { const t = i * dt; SCN[id].run(s, P, t, s.d); flapStep(s, dt); step(s, fly(s, P, dt), dt); if (i % 6 === 0) H.push({ t, kt: s.kt, ft: (s.h - s.A.ha) / FT, vs: s.vv / FT * 60, lv: s.lever, th: s.th / RD, a: s.a / RD, D: s.D, x: s.x, say: P.say, st: s.stalled }); if (s.hit || P.end) break; } return { s, P, H };
}

/* ---------- Übung: was macht VMD, was macht der Bedarf an Schub? ---------- */
const FACT = [
  { k: 'm', ac: 'both', q: 'The aircraft is heavier', w: 'vmd', a: { m: 0 }, b: { m: 1 }, r: 'up', why: 'More weight needs more lift, so more induced drag. The curve moves up and to the right.' },
  { k: 'cf', ac: 'both', q: 'Flaps out (and gear down)', w: 'vmd', a: { cf: 0 }, b: { cf: 1 }, r: 'down', why: 'Flaps and gear add parasite drag. The balance with induced drag is reached at a lower speed.' },
  { k: 'h', ac: 'both', q: 'The same aircraft, 8,000 ft higher (IAS)', w: 'vmd', a: { h: 1000 }, b: { h: 9000 }, r: 'same', why: 'Drag depends on the indicated speed. VMD as IAS stays, only the true airspeed grows.' },
  { k: 'bank', ac: 'both', q: 'A level turn with 45° bank', w: 'vmd', a: { bank: 0 }, b: { bank: 45 }, r: 'up', why: 'In the turn the wing carries 1.41 times the weight. That acts like a heavier aircraft.' },
  { k: 'md', ac: 'both', q: 'The aircraft is heavier', w: 'd', a: { m: 0 }, b: { m: 1 }, r: 'up', why: 'The best lift to drag ratio stays, so the least drag grows in step with the weight.' },
  { k: 'cd', ac: 'both', q: 'Flaps out (and gear down)', w: 'd', a: { cf: 0 }, b: { cf: 1 }, r: 'up', why: 'More parasite drag at every speed.' },
  { k: 'hd', ac: 'both', q: 'The same aircraft, 8,000 ft higher', w: 'd', a: { h: 1000 }, b: { h: 9000 }, r: 'same', why: 'At the same indicated speed the drag is the same. The power needed grows, because the true airspeed is higher.' },
  { k: 'hp', ac: 'both', q: 'The same aircraft, 8,000 ft higher', w: 'p', a: { h: 1000 }, b: { h: 9000 }, r: 'up', why: 'Power is drag times true airspeed. The drag stays, the true airspeed grows.' },
  { k: 'ht', ac: 'both', q: 'The same aircraft, 8,000 ft higher', w: 't', a: { h: 1000 }, b: { h: 9000 }, r: 'down', why: 'Thinner air gives less thrust. The surplus above the curve shrinks.' },
  { k: 'eng', ac: 'a321', q: 'One of the two engines fails', w: 't', a: { eng: 2 }, b: { eng: 1 }, r: 'down', why: 'Half the thrust. The curve stays about the same (here without the extra drag of the dead engine).' },
];
const FW = { vmd: ['VMD', ' kt', c => vmd(c), 1.5], d: ['the least drag', ' kN', c => drag(c, vmd(c)).d / 1000, 0.02], p: ['the least power needed', ' kW', c => power(c, vmp(c)), 1], t: ['the full thrust', ' kN', c => thrust(c, 1, vmd(c)) / 1000, 0.1] };
function factCfg(f, ac, o) { const A = AC[ac], c = std(ac, o); if (o.m !== undefined) c.m = o.m ? A.m1 : A.m0; return c; }
const factV = (f, ac) => [f.a, f.b].map(o => FW[f.w][2](factCfg(f, ac, o)));

if (typeof module !== 'undefined') module.exports = { G0, KT, FT, RD, AC, std, fOf, need, sigAt, tasOf, vStall, drag, power, thrust, leverLevel, leverFor, vmd, vmp, vEnd, meets, climb, newPlane, step, newPilot, fly, SCN, TECH, detail, startScn, runScn, FACT, FW, factV, factCfg, gpH, setCf, geOf, flapStep, rateOf };
