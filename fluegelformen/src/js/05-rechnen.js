// Rechenkern (auch mit node prüfbar). Baut auf dem Wirbelrechner aus winglets/src/js/05-rechnen.js auf (R: Hufeisenwirbel, Abwind).
// Masse der Flügel, mittlere Flügeltiefe, Strömungsabriss über der Spannweite, Wirbelauftrieb am Delta, Pfeilung und Mach, Schiebeflug,
// Kräfte an Flügel und Leitwerk oder Entenflügel, Abriss der Ente, Deep Stall.
// Achsen wie dort: x nach hinten, s nach rechts, z nach oben, Meter.
const PL = (R => {
  const PI = Math.PI, D = PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, sm = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  /* ---------- Prüfflügel im Windkanal: immer 2 m² ---------- */
  const AREA = 2, SH = {
    rect: { n: 'Rectangular', ar: 6, tp: 1, sw: 0 }, ell: { n: 'Elliptical', ar: 6, tp: 0, sw: 0 }, tap: { n: 'Tapered', ar: 6, tp: 0.3, sw: 0 },
    swept: { n: 'Swept back', ar: 6, tp: 0.35, sw: 35 }, fwd: { n: 'Swept forward', ar: 5, tp: 0.45, sw: -30 }, delta: { n: 'Delta', ar: 1.87, tp: 0.03, sw: 0, le: 65 },
  };
  const FIX = { none: 'Plain wing', wash: 'Washout', fence: 'Wing fence', saw: 'Sawtooth', slat: 'Slats' }, TF = 0.55;
  function testWing(id, fix) {
    const q = SH[id], b = Math.sqrt(q.ar * AREA), h = b / 2, cm = AREA / b, n = 34, main = []; let ar = 0;
    for (let i = 0; i <= n; i++) { const t = Math.sin(i / n * PI / 2), c = id === 'ell' ? cm * 4 / PI * Math.sqrt(Math.max(0.006, 1 - t * t)) : cm * 2 / (1 + q.tp) * (1 - (1 - q.tp) * t); main.push({ s: t * h, z: 0, c, le: q.le ? Math.tan(q.le * D) * t * h - 0.6 : Math.tan(q.sw * D) * t * h - c / 4, tw: fix === 'wash' ? -5 * t : 0 }); }
    for (let i = 1; i <= n; i++) ar += (main[i].s - main[i - 1].s) * (main[i].c + main[i - 1].c); for (const p of main) { const k = AREA / ar, x = p.le + p.c / 4; p.c *= k; if (!q.le) p.le = x - p.c / 4; }
    if (fix === 'saw') for (const p of main) if (p.s > TF * h) { const d = p.c * 0.1; p.le -= d; p.c += d; }
    return { id, fix: fix || 'none', chains: [main], S: AREA, b, h, cm, flap: false, dev: 'none' };
  }
  const cache = new Map(), wingT = (id, fix) => { const k = id + (fix || 'none'); if (!cache.has(k)) { const w = testWing(id, fix); cache.set(k, { w, sol: R.solve(w) }); } return cache.get(k); };
  // Höchster Auftriebsbeiwert eines Schnitts: am Pfeilflügel sammelt sich die Grenzschicht aussen, am vorgepfeilten innen
  function clmax(id, t, fix) {
    const sw = SH[id].sw; if (!sw) return 1.45; let d = sw > 0 ? Math.pow(t, 1.3) : Math.pow(1 - t, 1.3) * 0.9, add = 0;
    if (fix === 'fence' && t > TF) d = 0.35 * Math.pow((t - TF) / (1 - TF), 1.3); if (fix === 'saw' && t > TF) { d = 0.35 * Math.pow((t - TF) / (1 - TF), 1.3); add = 0.05; } if (fix === 'slat' && t > 0.42) add = 0.42;
    return 1.45 * (1 - 0.42 * Math.sin(Math.abs(sw) * D) / Math.sin(35 * D) * d) + add;
  }
  // Zustand des Prüfflügels beim Anstellwinkel al (Grad): je Streifen Auftrieb, Grenze und abgelöster Anteil der Tiefe
  const AL0 = -2; function stall(id, al, fix) {
    const { w, sol } = wingT(id, fix), cla = sol.cla, CLl = cla * (al - AL0) + sol.cl0, r = sol.at(CLl), P = sol.P; let L = 0, M = 0, St = 0, L0 = 0, M0 = 0;
    const st = P.map((p, i) => { const t = p.s / w.h, cl = 2 * r.G[i] / p.c, mx = clmax(id, t, fix), sep = sm(cl - mx, -0.04, 0.5), a = lerp(cl, Math.min(cl, mx) * 0.55, sep), dA = p.c * p.l, x = p.le + p.c * lerp(0.25, 0.4, sep); L += a * dA; M += a * dA * x; L0 += cl * dA; M0 += cl * dA * (p.le + p.c * 0.25); St += sep * dA; return { t, s: p.s, cl, mx, sep, a }; });
    const S2 = P.reduce((q, p) => q + p.c * p.l, 0), cp = M / L, cp0 = M0 / L0; return { w, sol, r, st, CL: L / S2, CLl, cp, cp0, sep: St / S2, dcp: (cp0 - cp) / w.cm, al };   // dcp > 0: Druckpunkt wandert nach vorn, Nase will hoch
  }
  const sepAt = (q, s) => { const a = q.st, x = Math.abs(s); if (x <= a[0].s) return a[0].sep; for (let i = 1; i < a.length; i++) if (x <= a[i].s) return lerp(a[i - 1].sep, a[i].sep, (x - a[i - 1].s) / (a[i].s - a[i - 1].s)); return a[a.length - 1].sep; };
  const alphaStall = (id, fix) => { let m = 0, a = 0; for (let x = 4; x < 30; x += 0.25) { const c = stall(id, x, fix).CL; if (c > m) { m = c; a = x; } } return { al: a, CL: m }; };
  // Wo reisst es zuerst ab: Anteil der halben Spannweite
  const firstStall = (id, fix) => { let b = null; for (let x = 4; x < 30 && !b; x += 0.25) { const q = stall(id, x, fix), m = q.st.reduce((a, p) => p.sep > a.sep ? p : a); if (m.sep > 0.12) b = { al: x, t: m.t, st: q.st }; } return b; };

  /* ---------- Delta: Auftrieb aus der Umströmung und aus den Vorderkantenwirbeln (Polhamus) ---------- */
  const DEL = { kp: 2.15, kv: 3.15, burst: 33 };
  function delta(al) { const a = al * D, p = DEL.kp * Math.sin(a) * Math.cos(a) ** 2, v = DEL.kv * Math.cos(a) * Math.sin(a) ** 2, b = sm(al, DEL.burst - 5, DEL.burst + 9), CL = p + v * (1 - 0.65 * b); return { p, v: v * (1 - 0.65 * b), CL, burst: b, CD: 0.012 + CL * Math.tan(a) }; }

  /* ---------- Echte Flugzeuge: Stationen [s, Vorderkante ab Nase, Tiefe, Höhe]; Masse aus Zeichnungen und aus den Modellen des Repos ---------- */
  const el = (h, xm, a, b, y0, dy) => { const o = []; for (let i = 0; i <= 20; i++) { const t = Math.sin(i / 20 * PI / 2) * 0.999, k = Math.sqrt(1 - t * t); o.push([t * h, xm - a * k, (a + b) * k, y0 + dy * clamp((t * h - 0.55) / (h - 0.55), 0, 1)]); } return o; };
  const trap = (le, te, y) => { const S = [...new Set(le.concat(te).map(q => q[0]))].sort((a, b) => a - b), f = (T, s) => { for (let i = 1; i < T.length; i++) if (s <= T[i][0]) return lerp(T[i - 1][1], T[i][1], (s - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T[T.length - 1][1]; }; return S.map(s => [s, f(le, s), Math.max(0.05, f(te, s) - f(le, s)), f(y, s)]); };
  // F-14: der bewegliche Teil dreht um den Drehpunkt; sw = Pfeilung der Vorderkante in Grad
  const F14 = { px: 10.9, ps: 2.79, le: [[3.1, 10.32], [9.1, 12.6]], tip: [9.77, 14.07], te: [2.75, 13.77] };
  const f14Rot = (s, x, sw) => { const a = (sw - 20) * D, ds = s - F14.ps, dx = x - F14.px; return [F14.ps + ds * Math.cos(a) - dx * Math.sin(a), F14.px + dx * Math.cos(a) + ds * Math.sin(a)]; };
  function f14Wing(sw) {                                                 // Umriss aus Handschuh und gedrehtem Flügel
    const L0 = [[0, 5.3], [1.7, 6.4], [3.32, 10.4]], g = (s, x) => f14Rot(s, x, sw), a = g(...F14.le[0]), b = g(...F14.le[1]), t = g(...F14.tip), e = g(...F14.te), le = L0.slice(); if (b[0] > 3.4) le.push(b); const ti = b[0] > t[0] ? b : t; if (t[0] > le[le.length - 1][0]) le.push(t); void a;
    const te = t[0] >= b[0] ? [[0, 14.4], [Math.min(e[0], 2.7), 14.4], t] : [[0, 14.4], [2.3, 14.4], t, b]; return trap(le, te.map(q => [q[0], Math.max(q[1], 0)]), [[0, 0.62], [ti[0], 0.55]]);
  }
  const AC = {
    a321: { n: 'Airbus A321neo', s: 'A321neo', form: 'Swept back', job: 'Fast and efficient below the speed of sound', S: 122.4, b: 35.8, sw: 25, dih: 5.1, w: [[0, 17.1, 6.07, -1.3], [1.98, 17.1, 6.07, -1.12], [6.3, 19.3, 3.96, -0.737], [16.6, 24.55, 1.714, 0.182], [17.9, 26.2, 1.0, 0.4]], ref: [20.5, 0] },
    c172: { n: 'Cessna 172', s: 'Cessna 172', form: 'Straight', job: 'Simple, cheap, gentle stall', S: 16.2, b: 11, sw: 0, dih: 1.7, w: [[0, 0, 1.63, 0], [2.6, 0, 1.63, 0.08], [5.5, 0.14, 1.12, 0.17]], ref: [0, 0] },
    spit: { n: 'Supermarine Spitfire V', s: 'Spitfire V', form: 'Elliptical', job: 'Little induced drag, but hard to build', S: 22.5, b: 11.25, sw: 0, dih: 6, w: el(5.62, 2.67, 0.91, 1.62, -0.72, 0.53), ref: [2.7, -0.3] },
    x29: { n: 'Grumman X-29A', s: 'X-29A', form: 'Swept forward', job: 'Tips keep flying at high angles of attack', S: 17.2, b: 8.3, sw: -34, dih: 0, w: trap([[0, 7.9], [0.83, 8.38], [1.64, 8.81], [4.15, 7.42]], [[0, 12.1], [1.17, 11.52], [4.15, 8.63]], [[0, -0.07], [4.15, -0.07]]), ref: [8.6, 0.2] },
    f14: { n: 'Grumman F-14A', s: 'F-14A', form: 'Variable sweep', job: 'Slow on the carrier, supersonic when swept', S: 52.5, b: 19.54, sw: 20, dih: -1, w: f14Wing(20), ref: [11.2, 0.2] },
    conc: { n: 'Concorde', s: 'Concorde', form: 'Slender delta', job: 'Cruise at twice the speed of sound', S: 358, b: 25.6, sw: 55, dih: 0, w: null, ref: [33, 5] },
    lez: { n: 'Rutan Long-EZ', s: 'Long-EZ', form: 'Canard', job: 'The canard also lifts and stalls first', S: 7.62, b: 7.96, sw: 23, dih: 0, w: [[0, 1.35, 2.55, 0.42], [0.31, 1.43, 2.47, 0.42], [0.573, 2.0, 1.9, 0.42], [1.335, 2.91, 1.15, 0.43], [1.47, 3.02, 1.06, 0.43], [3.92, 4.06, 0.52, 0.42]], can: [[0, 0.62, 0.327, 0.53], [1.77, 0.62, 0.327, 0.53]], ref: [2.9, 0.4] },
    b2: { n: 'Northrop B-2A', s: 'B-2A', form: 'Flying wing', job: 'No tail, little drag, hard to see on radar', S: 478, b: 52.4, sw: 33, dih: 0, w: trap([[0, 0], [26.2, 17.02]], [[0, 21.03], [3.5, 18.76], [6.3, 20.57], [15.8, 14.4], [23, 19.1], [26.2, 17.07]], [[0, 0], [26.2, 0.15]]), ref: [11, 0] },
    crj9: { n: 'Bombardier CRJ900', s: 'CRJ900', form: 'Swept back, T-tail', job: '', S: 71.1, b: 24.85, sw: 26, dih: 2, w: [[0, 14.78, 5.92, -1.235], [4.72, 17.5, 3.38, -1.046], [11.62, 21.485, 1.326, -0.77], [12.4, 22.6, 0.5, 0]], ref: [18.6, 0] },
    fa18: { n: 'F/A-18C Hornet', s: 'F/A-18C', form: 'Thin, moderately swept', job: '', S: 37.2, b: 11.43, sw: 20, dih: -3, w: [[0, 8.14, 4.6, 0.2], [1.41, 8.8, 3.92, 0.155], [5.55, 10.735, 1.915, -0.06], [5.7, 10.81, 1.85, -0.065]], ref: [10.4, 0] },
  };
  { // Concorde: Vorder- und Hinterkante aus concorde/src/js/10-zelle.js (gemessen), Höhe der Flügelebene über Boden
    const le = [[0, 11.6], [0.8, 14.95], [1.37, 17.35], [1.51, 18], [2.02, 20], [2.54, 22], [3.06, 24], [3.65, 26], [4.26, 28], [4.99, 30], [5.79, 32], [6.76, 34], [7.98, 36], [9.35, 38], [10.67, 40], [11.84, 42], [12.57, 44], [12.72, 44.8], [12.8, 46]], te = [[0, 47.72], [1.3, 47.7], [11.7, 46.85], [12.45, 46.35], [12.78, 46.12], [12.8, 46.1]]; AC.conc.w = trap(le, te, [[0, 4.6], [4.3, 4.3], [12.8, 3.35]]);
  }
  for (const k in AC) { AC[k].id = k; AC[k].ar = AC[k].b ** 2 / AC[k].S; }
  // Kennzahlen aus den Stationen: Fläche, Tiefen, mittlere aerodynamische Tiefe (MAC) mit Lage, Pfeilung der Viertellinie
  function geo(w) {
    let S = 0, cc = 0, xc = 0, sc = 0; const n = 400, h = w[w.length - 1][0], f = s => { let i = 1; while (i < w.length - 1 && w[i][0] < s) i++; const a = w[i - 1], b = w[i], u = clamp((s - a[0]) / (b[0] - a[0]), 0, 1); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u)]; };
    for (let i = 0; i < n; i++) { const s = (i + 0.5) / n * h, [l, c] = f(s), d = h / n; S += 2 * c * d; cc += 2 * c * c * d; xc += 2 * l * c * d; sc += 2 * s * c * d; } const a = f(h * 0.4), b = f(h * 0.88);
    return { S, b: 2 * h, h, mac: cc / S, xm: xc / S, sm: sc / S, cr: f(0)[1], ct: f(h * 0.985)[1], sw: Math.atan((b[0] + b[1] / 4 - a[0] - a[1] / 4) / (h * 0.48)) / D, f };
  }

  /* ---------- Pfeilung ---------- */
  const mach = (M, sw) => ({ n: M * Math.cos(sw * D), p: M * Math.sin(Math.abs(sw) * D) });
  const MC = 0.75, mcrit = sw => MC / Math.cos(sw * D);                // Lehrwert: gerader Flügel 0.75; reine Theorie, in Wirklichkeit ist der Gewinn etwa halb so gross
  const mcritReal = sw => Math.min(0.95, MC + (mcrit(sw) - MC) * 0.5);
  // Schiebeflug: beta > 0 = Luft von rechts. Auftrieb je Seite relativ zu geradeaus
  function slip(sw, dih, beta, pos) { const e = dih + (pos || 0), k = (s) => { const c = Math.cos((sw - s * beta) * D) / Math.cos(sw * D); return c * c * (1 + 0.16 * e * Math.sin(s * beta * D)); }, r = k(1), l = k(-1); return { r, l, roll: (l - r) / 2 }; }   // roll < 0: rollt nach links, weg vom Wind
  // F-14: Spannweite, Streckung und Pfeilung nach Machzahl (gerundet)
  const f14Sched = M => clamp(20 + (M - 0.7) / 0.2 * 48, 20, 68), f14Span = sw => 2 * Math.max(f14Rot(...F14.le[1], sw)[0], f14Rot(...F14.tip, sw)[0]);

  /* ---------- Kräfte im Geradeausflug, in Prozent des Gewichts ---------- */
  // xw: Auftrieb des Flügels hinter dem Schwerpunkt, xt: zweite Fläche hinter (+) oder vor (−) dem Schwerpunkt, cm: Nickmoment des Profils (Anteil Gewicht mal m)
  const LAY = {
    a321: { xw: [21.75, 0], lt: 40.2, cg: [19.9, 21.3], cg0: 20.6, mac: 4.19, cm: -0.26, t2: 'Tailplane' },
    lez: { xw: [2.98, 0], lt: 0.72, cg: [2.5, 2.74], cg0: 2.62, mac: 1.2, cm: -0.03, t2: 'Canard' },
  };
  function trim(id, cg) { const q = LAY[id], a = q.xw[0] - cg, l = q.lt - cg, m = q.cm; /* Lw + Lt = 1; Lw a + Lt l − m = 0 (hecklastig positiv) */ const Lt = (m - a) / (l - a); return { w: 1 - Lt, t: Lt, a, l }; }

  /* ---------- Ente: was reisst zuerst ab? ---------- */
  // Zustand { a Anstellwinkel, q Nickgeschwindigkeit, e Knüppel 0 … 1, f abgerissener Anteil der Ente }; first: 'can' oder 'wing'
  function canStep(z, dt, first) {
    const mc = first === 'can' ? 16 : 24, mw = first === 'can' ? 22 : 14, ac = z.a + 4 + 5 * (z.e || 0), lost = (a, m) => a < m ? a : m - 0.9 * Math.min(6, a - m);
    // Strömung legt sich erst wieder an, wenn der Winkel deutlich kleiner ist: darum nickt die Nase auf und ab
    z.on = ac > mc ? 1 : ac < mc - 2.5 ? 0 : (z.on || 0); z.f = (z.f || 0) + (z.on - (z.f || 0)) * Math.min(1, dt * 3.5);
    const Lc = Math.min(ac, mc) - 8 * z.f, Lw = lost(z.a + 2, mw), Mm = (Lc - 7.2) - 1.25 * (Lw - 5.2) - 1.5 * z.q;
    z.q += Mm * dt * 0.8; z.a = clamp(z.a + z.q * dt * 1.7, -4, 40); return { cs: z.f, ws: sm(z.a + 2, mw - 0.4, mw + 3), Lc, Lw };
  }

  /* ---------- Deep Stall: trifft das Kielwasser des abgerissenen Flügels das Höhenleitwerk? ---------- */
  const TAIL = { crj9: { dx: 13.2, dz: 4.95 }, a321: { dx: 17.8, dz: 1.6 } };                   // Höhenleitwerk hinter und über der Flügelhinterkante
  function wakeHit(id, al) { const t = TAIL[id], g = Math.atan2(t.dz, t.dx) / D, st = sm(al, 13, 17), c = al * 0.93 - 2.5, hw = 5 + 0.17 * al, d = Math.abs(g - c); return { g, st, c, hw, hit: st * (1 - sm(d, hw * 0.55, hw * 1.15)) }; }
  return { AREA, SH, FIX, TF, testWing, wingT, clmax, stall, sepAt, alphaStall, firstStall, delta, DEL, AC, geo, F14, f14Rot, f14Wing, f14Sched, f14Span, mach, MC, mcrit, mcritReal, slip, LAY, trim, canStep, TAIL, wakeHit, sm, lerp, clamp };
})(typeof R !== 'undefined' ? R : require('../../../winglets/src/js/05-rechnen.js'));
if (typeof module !== 'undefined') module.exports = PL;
