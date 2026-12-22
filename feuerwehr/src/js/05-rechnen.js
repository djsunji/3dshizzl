// Rechenkern: Feuerwehrkategorie, Löschmittel, Anfahrt, Löschversuch, heisse Bremsen, Planung und die Räumung der A321neo.
// Ohne Browser prüfbar (../pruefen.js). Flugzeugrahmen: x nach vorn (0 = Station OX), y ab Radunterkante, z nach rechts.
const NF = (function () {
  const DEG = Math.PI / 180, KT = 0.514444;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const OX = 21, FLY = 3.39, MLG = 21.97;

  /* ---------- Kategorie nach Länge und Rumpfbreite (EASA AMC2 ADR.OPS.B.010(a)(2), ICAO Annex 14 Tabelle 9-1) ---------- */
  const CATS = [[9, 2], [12, 2], [18, 3], [24, 4], [28, 4], [39, 5], [49, 5], [61, 7], [76, 7], [90, 8]];
  function category(L, W) { let i = CATS.findIndex(c => L < c[0]); if (i < 0) i = 9; const byL = i + 1; return { byL, cat: Math.min(10, byL + (W > CATS[i][1] ? 1 : 0)), wide: W > CATS[i][1], wMax: CATS[i][1] }; }
  const CARGO = [0, 1, 2, 3, 4, 5, 5, 6, 6, 7, 7];                    // nur Fracht: Tabelle 2 derselben AMC
  const remission = (cat, mov) => mov < 700 ? Math.max(1, cat - 1) : cat; // Bewegungen in den drei stärksten Monaten hintereinander
  // Löschmittel: Wasser (l) und Ausstoss (l/min) für Schaum A, B, C, dazu Löschpulver (kg)
  const AGENT = [null,
    { A: [350, 350], B: [230, 230], C: [160, 160], P: 45 }, { A: [1000, 800], B: [670, 550], C: [460, 360], P: 90 }, { A: [1800, 1300], B: [1200, 900], C: [820, 630], P: 135 },
    { A: [3600, 2600], B: [2400, 1800], C: [1700, 1100], P: 135 }, { A: [8100, 4500], B: [5400, 3000], C: [3900, 2200], P: 180 }, { A: [11800, 6000], B: [7900, 4000], C: [5800, 2900], P: 225 },
    { A: [18200, 7900], B: [12100, 5300], C: [8800, 3800], P: 225 }, { A: [27300, 10800], B: [18200, 7200], C: [12800, 5100], P: 450 }, { A: [36400, 13500], B: [24300, 9000], C: [17100, 6300], P: 450 }, { A: [48200, 16600], B: [32300, 11200], C: [22800, 7900], P: 450 }];
  const VEH = [0, 1, 1, 1, 1, 1, 2, 2, 3, 3, 3];
  const APP = { A: 8.2, B: 5.5, C: 3.75 };                              // l/min je m²
  const Q2 = [0, 0, 27, 30, 58, 75, 100, 129, 152, 170, 190];           // Q2 in % von Q1
  function critical(L, W) { const side = L < 12 ? 12 : L < 18 ? 14 : L < 24 ? 17 : 30, wid = side + W, th = L * wid; return { side, wid, th, pr: th * 2 / 3 }; }
  function water(L, W, lv) { const c = critical(L, W), k = category(L, W).cat, q1 = c.pr * APP[lv]; return { q1, q2: q1 * Q2[k] / 100, q: q1 * (1 + Q2[k] / 100) }; }

  /* ---------- Planung: kleinste Kategorie am Platz (Muster ICAO Annex 6 Teil I, Anhang zu RFFS) ---------- */
  // o: { cat, heavy (über 27 t), role: 'dest' | 'alt' | 'era', temp (≤ 72 h herabgestuft), notice (≥ 30 min Voranmeldung), ra (Risikobeurteilung) }
  function minRffs(o) {
    const fl = o.heavy ? 4 : 1; let m;
    if (o.role === 'dest') m = o.cat - (o.temp ? 2 : o.ra ? 1 : 0); else if (o.role === 'era' && o.notice) m = fl; else m = o.cat - (o.temp ? 3 : 2);
    return Math.min(o.cat, Math.max(fl, m));
  }

  /* ---------- Anfahrt der Löschfahrzeuge ---------- */
  const CONN = [-1450, -1100, -750, -400, -50, 650, 1050, 1450], TWY = -180, STATIONS = { mid: { n: 'Midfield', x: 330 }, end: { n: 'At the east end', x: 1250 } };
  const BAY = [0, 7, -7], VIS = { good: { n: 'Clear day', v: 32 }, low: { n: 'Fog, 200 m', v: 11 } }, SURF = { dry: { n: 'Dry', v: 32, a: 1, lat: 2.2 }, snow: { n: 'Snow', v: 16.7, a: 0.55, lat: 0.9 } };
  // Seite, von der her gelöscht wird: gegen den Wind. from in Grad ab der Nase im Uhrzeigersinn (0 = von vorn)
  function attackSide(o) { return Math.cos(o.from * DEG) >= -0.2 ? 1 : -1; }
  function stops(o, u) { return [[o.px + u * 29, -19], [o.px + u * 36, -5]]; }
  function routePts(o, i) {
    const sx = STATIONS[o.st].x + BAY[i]; let u = attackSide(o), best = null;
    for (const k of [u, -u]) { for (const c of CONN) { if ((c - o.px) * k < 60) continue; const d = Math.abs(c - sx) + Math.abs(c - o.px); if (!best || d < best.d) best = { c, d, u: k }; } if (best) break; }
    u = best.u; const e = stops(o, u)[i], cx = best.c + (i ? -5 : 5) * u;
    return { u, cn: best.c, pts: [[sx, -238], [sx, TWY - (i ? 4 : -4)], [cx, TWY - (i ? 4 : -4)], [cx, e[1]], e] };
  }
  function fillet(P, R) {                                               // Ecken ausrunden, alle 2 m ein Punkt mit Radius
    const out = []; const put = (x, z, r) => { const l = out[out.length - 1]; if (l && Math.hypot(l.x - x, l.z - z) < 1e-6) return; out.push({ x, z, r }); };
    put(P[0][0], P[0][1], 1e9); let a = P[0];
    const line = (b, c) => { const L = Math.hypot(c[0] - b[0], c[1] - b[1]), n = Math.max(1, Math.round(L / 2)); for (let i = 1; i <= n; i++) put(lerp(b[0], c[0], i / n), lerp(b[1], c[1], i / n), 1e9); };
    for (let i = 1; i < P.length - 1; i++) {
      const p = P[i], q = P[i + 1], l1 = Math.hypot(p[0] - a[0], p[1] - a[1]), l2 = Math.hypot(q[0] - p[0], q[1] - p[1]), t = Math.min(R, l1 * 0.9, l2 * 0.48), d1 = [(p[0] - a[0]) / l1, (p[1] - a[1]) / l1], d2 = [(q[0] - p[0]) / l2, (q[1] - p[1]) / l2];
      const s = [p[0] - d1[0] * t, p[1] - d1[1] * t], e = [p[0] + d2[0] * t, p[1] + d2[1] * t]; line(a, s); const n = Math.max(4, Math.round(t * 1.6 / 2));
      for (let k = 1; k <= n; k++) { const v = k / n, w = 1 - v; put(w * w * s[0] + 2 * w * v * p[0] + v * v * e[0], w * w * s[1] + 2 * w * v * p[1] + v * v * e[1], t); } a = e;
    }
    line(a, P[P.length - 1]); return out;
  }
  // Fahrt: 39 t, rund 10 W/kg an den Rädern (0–80 km/h in etwa 25 s), Bremsen 2,5 m/s²
  function drive(path, o, t0) {
    const sf = SURF[o.surf], vm = Math.min(sf.v, VIS[o.vis].v), n = path.length, ds = [0], s = [0]; for (let i = 1; i < n; i++) { ds[i] = Math.hypot(path[i].x - path[i - 1].x, path[i].z - path[i - 1].z); s[i] = s[i - 1] + ds[i]; }
    const v = path.map(p => Math.min(vm, Math.sqrt(sf.lat * p.r))); v[0] = 0; v[n - 1] = 0;
    for (let i = 1; i < n; i++) { const a = Math.min(1.7, 10 / Math.max(1, v[i - 1])) * sf.a; v[i] = Math.min(v[i], Math.sqrt(v[i - 1] * v[i - 1] + 2 * a * ds[i])); }
    for (let i = n - 2; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] * v[i + 1] + 2 * 2.5 * sf.a * ds[i + 1]));
    const t = [t0]; for (let i = 1; i < n; i++) t[i] = t[i - 1] + ds[i] / Math.max(0.4, (v[i] + v[i - 1]) / 2);
    return { t0, len: s[n - 1], end: t[n - 1], vmax: Math.max(...v), at(x) {
      let i = 0, j = n - 1; if (x <= t[0]) j = 1; else if (x >= t[n - 1]) i = n - 2; else while (j - i > 1) { const m = (i + j) >> 1; if (t[m] <= x) i = m; else j = m; } if (j <= i) j = i + 1;
      const u = clamp((x - t[i]) / (t[j] - t[i]), 0, 1), a = path[i], b = path[j], i0 = Math.max(0, i - 2), j0 = Math.min(n - 1, j + 2);
      return { x: lerp(a.x, b.x, u), z: lerp(a.z, b.z, u), v: x <= t[0] || x >= t[n - 1] ? 0 : lerp(v[i], v[j], u), s: lerp(s[i], s[j], u), yaw: Math.atan2(-(path[j0].z - path[i0].z), path[j0].x - path[i0].x) }; } };
  }
  const TURRET = 4;                                                     // s vom Anhalten bis zum Strahl
  // o: { st, px, from, vis, surf, turn (s bis zum Ausrücken) }
  function response(o) {
    const trucks = [0, 1].map(i => { const r = routePts(o, i), p = fillet(r.pts, 17), d = drive(p, o, o.turn + i * 5); return Object.assign(d, { u: r.u, cn: r.cn, pts: r.pts, foam: d.end + TURRET }); });
    const ag = AGENT[7].B, first = Math.min(trucks[0].foam, trucks[1].foam), per = ag[1] / 2, dt = 0.5, L = []; let c = 0, used = 0, ctrl = null, out = null;
    // Schaumdecke wächst mit dem Ausstoss; bei vollem Ausstoss der Kategorie ist das Feuer nach einer Minute unter Kontrolle
    for (let t = 0; t <= 900; t += dt) { const n = trucks.filter(k => t >= k.foam).length, fl = ctrl === null ? n * per : out === null || t < out + 20 ? n * per * 0.6 : 0; c = Math.min(1.25, c + fl / ag[1] / 60 * dt); used += fl / 60 * dt; if (ctrl === null && c >= 0.9) ctrl = t; if (out === null && c >= 1.15) out = t; L.push({ c, used, fl }); if (out !== null && t > out + 60) break; }
    const at = t => { const i = clamp(t / dt, 0, L.length - 1), a = L[Math.floor(i)], b = L[Math.min(L.length - 1, Math.floor(i) + 1)], u = i % 1; const cc = lerp(a.c, b.c, u); return { c: cc, used: lerp(a.used, b.used, u), fl: a.fl, q: smooth(t, -14, 16) * (1 - smooth(cc, 0.12, 1.12)) }; };
    return { trucks, first, ctrl, out, at, ok3: first <= 180, ok2: first <= 120, u: trucks[0].u };
  }

  /* ---------- Löschversuch im Übungsbecken (Kerosin auf Wasser) ---------- */
  const ON = 8;
  // Zeit bis zur geschlossenen Decke bei gleichem Ausstoss 5,5 l/min je m²: hängt an der Güte des Schaums
  const coverT = lv => 60 * APP[lv] / APP.B;
  function pit(o) {                                                      // o: { agent: 'foam' | 'powder' | 'co2' | 'water' | 'both', lv }
    const tc = coverT(o.lv), a = o.agent, T = a === 'foam' || a === 'both' ? Math.ceil(ON + tc + 28) : 60;
    const at = t => {
      if (a === 'foam') { const c = clamp((t - ON) / tc, 0, 1.05); return { c, q: 1 - smooth(c, 0.08, 1), on: t >= ON && t < ON + tc + 3, w: 0 }; }
      if (a === 'both') { const c = clamp((t - ON - 9) / (tc * 0.8), 0, 1.05); return { c, q: 1 - smooth(t, ON + 0.5, ON + 6), on: t >= ON + 9 && t < ON + 9 + tc * 0.8 + 3, pw: t >= ON && t < ON + 9, w: 0 }; }
      if (a === 'powder') return { c: 0, q: t < 30 ? 1 - smooth(t, ON + 0.5, ON + 6) : smooth(t, 30, 40), on: t >= ON && t < ON + 9, w: 0 };
      if (a === 'co2') return { c: 0, q: t < 24 ? 1 - 0.62 * smooth(t, ON + 1, ON + 7) : 0.38 + 0.62 * smooth(t, 24, 32), on: t >= ON && t < 24, w: 0 };
      const w = smooth(t, ON, 42); return { c: 0, q: 1 + 0.45 * w, on: t >= ON && t < 44, w };
    };
    return { at, T, tc, out: a === 'foam' ? ON + tc : a === 'both' ? ON + 6 : a === 'powder' ? ON + 6 : null, safe: a === 'foam' || a === 'both', back: a === 'powder' ? 30 : a === 'co2' ? 24 : null };
  }

  /* ---------- Heisse Bremsen: Temperatur steigt nach dem Halt weiter (Lehrwerte) ---------- */
  const brakeT = m => 20 + 830 * (1 - Math.exp(-(m + 1.6) / 4.2)) * Math.exp(-m / 34);   // m Minuten nach dem Halt, °C im Bremspaket → Rad
  let peak = 0; for (let m = 0; m < 40; m += 0.1) if (brakeT(m) > brakeT(peak)) peak = m;

  /* ---------- Räumung der A321neo (wie in notfall/) ---------- */
  const EXITS = [];
  [[1, 5.33, 3.44, 6.2], [2, 14.11, 3.55, 6.2], [3, 24.50, 3.55, 6.2], [4, 36.13, 3.44, 6.2]].forEach(([n, X, y, L]) => [-1, 1].forEach(sd => EXITS.push({ id: n + (sd < 0 ? 'L' : 'R'), n, X, sd, x: OX - X, y, L })));
  const SEATS = [];
  for (let r = 0; r < 4; r++) for (const z of [-1.32, -0.62, 0.62, 1.32]) SEATS.push({ X: 6.33 + r * 0.89, z });
  [[9.75, 5], [14.86, 13], [25.25, 13]].forEach(([X0, n]) => { for (let r = 0; r < n; r++) for (const z of [-1.5, -1.0, -0.49, 0.49, 1.0, 1.5]) SEATS.push({ X: X0 + r * 0.737 + 0.13, z }); });
  const NPAX = SEATS.length, windVec = from => ({ x: -Math.cos(from * DEG), z: -Math.sin(from * DEG) });
  const FIRE = { x: OX - 21.5, z: -9, y: 0.4 }, CMD = 12, DOOR_T = 3.5, INFL_T = 5, RATE = 0.75, WALK = 1.1, SLIDE_T = 2.6;
  // Feuer links: geräumt wird über die vier Türen rechts; Sammelplatz gegen den Wind auf der freien Seite
  function evac(u) {
    const use = EXITS.filter(e => e.sd > 0).map(e => Object.assign({}, e, { free: DOOR_T + INFL_T, cnt: 0 })), pax = [];
    const L = SEATS.map((s, i) => ({ i, s, d: Math.min(...use.map(e => Math.abs(e.X - s.X))) })).sort((a, b) => a.d - b.d);
    for (const q of L) { let best = null; for (const e of use) { const dist = Math.abs(e.X - q.s.X) + Math.abs(q.s.z), t = Math.max(2 + dist / WALK, e.free) + 1 / RATE; if (!best || t < best.t - 1e-9) best = { e, t, dist }; } best.e.free = best.t; best.e.cnt++; pax.push({ i: q.i, X: q.s.X, z: q.s.z, e: best.e.id, out: best.t, gnd: best.t + SLIDE_T }); }
    return { use, pax, total: Math.max(...pax.map(p => p.gnd)), as: { x: u * 62, z: 78 } };
  }
  return { DEG, KT, OX, FLY, MLG, clamp, lerp, smooth, CATS, category, CARGO, remission, AGENT, VEH, APP, Q2, critical, water, minRffs, CONN, TWY, STATIONS, VIS, SURF, response, TURRET, pit, coverT, ON, brakeT, peak,
    EXITS, SEATS, NPAX, windVec, FIRE, CMD, DOOR_T, INFL_T, RATE, SLIDE_T, evac };
})();
if (typeof module !== 'undefined') module.exports = NF;
