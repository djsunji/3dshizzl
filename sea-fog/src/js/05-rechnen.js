// Rechenkern Sea Fog, ohne Bild: läuft im Browser und mit node. Lage in km: x Osten, z Süden, Ursprung = Flughafen Aberdeen (EGPD).
// Die Luft wird entlang des Windes verfolgt: Über dem kalten Meer kühlt sie ab, bei T = Taupunkt entsteht Nebel; über dem Land heizt ihn die Sonne von unten, er hebt sich und löst sich auf.
const SF = (() => {
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, mix = (a, b, k) => a + (b - a) * k, D = Math.PI / 180, FT = 0.3048, KMH = 1.852;
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  /* ---------- Karte: Höhen (500 m, um Aberdeen 100 m) und Abstand zur Küste ---------- */
  const b64 = s => { if (typeof Buffer !== 'undefined') return Buffer.from(s, 'base64'); const t = atob(s), a = new Uint8Array(t.length); for (let i = 0; i < a.length; i++) a[i] = t.charCodeAt(i); return a; }, i8 = v => v > 127 ? v - 256 : v;
  const unpack = (o, n, m) => { const d = b64(o.b), I = new Int32Array(n * m), H = new Float32Array(n * m); for (let j = 0, k = 0; j < m; j++) for (let i = 0; i < n; i++, k++) { const p = i && j ? I[k - 1] + I[k - n] - I[k - n - 1] : i ? I[k - 1] : j ? I[k - n] : o.h0; I[k] = p + i8(d[k]); H[k] = I[k] * o.u; } return H; };
  const bil = (H, n, m, u, v) => { u = cl(u, 0, n - 1.001); v = cl(v, 0, m - 1.001); const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * n + i; return mix(mix(H[k], H[k + 1], a), mix(H[k + n], H[k + n + 1], a), b); };
  let G = null;
  function load(o) {
    const c = b64(o.s), C = new Float32Array(240 * 220), p = b64(o.p), P = []; for (let i = 0; i < C.length; i++) C[i] = i8(c[i]) / 2;
    for (let i = 0; i < p.length; i += 4) { const q = k => { const v = p[k] | p[k + 1] << 8; return v > 32767 ? v - 65536 : v; }; P.push([q(i), q(i + 2)]); }
    return G = { H: unpack(o.g, o.nx, o.nz), N: unpack(o.h, o.nn, o.nn), C, P, x0: o.x0, z0: o.z0, d: o.d, n: o.nx, m: o.nz, r: o.n, dn: o.dn, nn: o.nn };
  }
  const grob = (x, z) => bil(G.H, G.n, G.m, (x - G.x0) / G.d, (z - G.z0) / G.d), fein = (x, z) => bil(G.N, G.nn, G.nn, (x + G.r) / G.dn, (z + G.r) / G.dn);
  const height = (x, z) => { const r = Math.max(Math.abs(x), Math.abs(z)); return r > 15.8 ? grob(x, z) : r < 14 ? fein(x, z) : mix(fein(x, z), grob(x, z), sm(r, 14, 15.8)); };
  // Abstand zur Küste in km, Land positiv. Ausserhalb der Karte: Osten und Norden Meer, Westen Land, Süden je nach Länge
  const coast = (x, z) => { const a = bil(G.C, 240, 220, x - G.x0 - 0.5, z - G.z0 - 0.5); if (x > 110 || z < -70) return Math.min(a, -20); return z > 150 ? (x > 12 ? -20 : 20) : a; };
  const dirV = d => [-Math.sin(d * D), Math.cos(d * D)], ab = (u, x, z) => [x * u[0] + z * u[1], -x * u[1] + z * u[0]], xz = (u, a, b) => [a * u[0] - b * u[1], a * u[1] + b * u[0]];
  // Der Firth of Forth lenkt den Seewind nach Westen: im Süden der Karte bläst er mehr aus Osten
  const lokal = (dir, z) => { const e = ((dir % 360) + 360) % 360; return e > 80 && e < 170 ? mix(e, 66, sm(z, 60, 105)) : e; };
  /* ---------- Die Zutaten: ts Meer an der Küste °C, ta Luft °C, td Taupunkt °C, dir und v (kt) Wind, heat Sonne auf dem Land −0.15 … 1 ---------- */
  const E0 = { ts: 11, ta: 19, td: 14, dir: 115, v: 8, heat: 0.7 };
  const sstAt = (ts, c) => ts + 3 * sm(-c, 22, 85);                                                      // vor der Küste ist das Wasser im Frühsommer am kältesten
  const vGrenz = e => cl(18 + 2.6 * (e.td - e.ts - 2), 15, 38);                                          // ab hier hebt der Wind den Nebel zu Stratus; starke Kühlung hält ihn länger unten
  const hMax = v => 120 + 14 * Math.min(v, 17);
  // Verfolgt die Luft über LEN km bis zum Punkt; cb(s, Zustand) für das Diagramm. Liefert T, Td, Obergrenze, Untergrenze (m über Meer), Menge 0 … 1
  // q: Wasser in Tröpfchen (in °C Abkühlung unter den Taupunkt), a: Menge, H: Obergrenze, lift: wie weit die Sonne den Nebel gehoben hat, st: Seerauch, front: Nebel reicht so weit ins Land (km ab Küste)
  const LEN = 170;
  function trace(e, x, z, cb, front) {
    const u = dirV(lokal(e.dir, z)), v = Math.max(1.2, e.v), L = 42 * Math.sqrt(cl(v, 4, 30) / 10); let T = e.ta, Td = e.td, H = 0, lift = 0, a = 0, q = 0, st = 0, land = 0; const vg = vGrenz(e), nah = 14;
    for (let s = LEN; s > 0.001;) {
      const ds = s > nah + 2 ? 4 : 1, x1 = x - u[0] * (s - ds / 2), z1 = z - u[1] * (s - ds / 2), c = coast(x1, z1), dt = ds / (v * KMH);
      if (c < 0) {
        const w = sstAt(e.ts, c), k = 1 - Math.exp(-ds / L), T0 = T; land = 0; T += (w - T) * k; Td += (w - Td) * k * (w < Td ? 0.10 : 0.25); const kalt = w - T0; st += (sm(kalt, 5, 11) - st) * (1 - Math.exp(-ds / 0.8)); if (kalt > 6) Td = Math.min(Td, T); const sat = Td - T; if (kalt < 3) { if (sat > 0) { T += sat * 0.4; Td = T; q += sat * 0.6; } else q = Math.max(0, q + sat * 0.3); q *= Math.exp(-ds / 90); }
        const ziel = kalt < 3 ? sm(q, 0.12, 0.6) * sm(e.v, 0.4, 3.5) : 0; a += (ziel - a) * (1 - Math.exp(-ds / 7)); H = ziel > 0.05 ? Math.max(30, H) + (hMax(v) - H) * (1 - Math.exp(-ds / 42)) : H * Math.exp(-ds / 15); lift *= Math.exp(-ds / 8);
      } else {
        const h = height(x1, z1); land += ds; st *= Math.exp(-ds / 0.8); const sh = mix(1, 0.5, sm(a * H, 40, 150)), r = 4.2 * e.heat * (e.heat > 0 ? sh : 1), tl = e.ta + 4 * Math.max(0, e.heat) - 5 * Math.max(0, -e.heat); if (a < 0.3) T += (tl - T) * (1 - Math.exp(-dt * 1.1)); else T = Math.min(tl, T + r * dt);
        lift = Math.max(0, lift + r * dt * (r > 0 ? 125 : 60)); if (H > 1) a *= (1 - sm(lift, 0.62 * H, 1.02 * H) * (1 - Math.exp(-ds / 2))) * Math.exp(-ds / 5 * cl((h - H + 20) / 90, 0, 3)); if (r > 0) Td = Math.min(Td, T); if (lift > 0.9 * H) a *= Math.exp(-ds / 1.5);
      }
      s -= ds; if (cb) cb(Math.max(0, s), { T, Td, a, H, lift, c, w: c < 0 ? sstAt(e.ts, c) : null });
    }
    const c = coast(x, z); if (front !== undefined) { const f = sm(front - c, -1.2, 1.2); a *= f; if (c > 0) { T = mix(e.ta + 1.6 * Math.max(0, e.heat) - 1, T, f); Td = mix(e.td - 1.5, Td, f); } } const wl = Math.max(0, e.v - vg) * 11, rauch = st > 0.05 && a < 0.2;
    if (rauch) return { T, Td: Math.min(T, Td + 1), top: 14 + 26 * st, base: -60, a: 0.62 * st, c, smoke: true, lift: 0, land };
    const base = Math.max(lift, wl); return { T, Td, top: H + wl * 0.6, base: base < 12 ? -60 : base, a: H + wl * 0.6 - Math.max(0, base) < 25 ? 0 : a, c, smoke: false, lift: base, land };
  }
  const NX = 120, NZ = 110, CELL = 2;
  // Feld für das Bild: [Obergrenze, Untergrenze, Menge, Temperatur] je Zelle
  function field(e, front, out) { const A = out || new Float32Array(NX * NZ * 4); for (let j = 0, k = 0; j < NZ; j++) for (let i = 0; i < NX; i++, k += 4) { const q = trace(e, G.x0 + (i + 0.5) * CELL, G.z0 + (j + 0.5) * CELL, null, front); A[k] = q.top; A[k + 1] = q.base; A[k + 2] = q.a; A[k + 3] = q.T; } return A; }
  /* ---------- Orte ---------- */
  const xy = (lo, la) => [(lo + 2.19778) * 60.4, -(la - 57.2019) * 111.3];
  const PL = { abz: ['Airport EGPD', 0, 0, 63], bea: ['Beach', 7.9, 5.2, 4], city: ['Aberdeen', ...xy(-2.10, 57.148), 20], inv: ['Inverness EGPE', ...xy(-4.0475, 57.5425), 9], edi: ['Edinburgh EGPH', ...xy(-3.3723, 55.9501), 41], lh: ['Lighthouse', ...xy(-2.0486, 57.1390), 20] };
  // Wetter an einem Ort: Sicht m, Hauptwolkenuntergrenze ft über Grund (null = keine), T, Taupunkt
  function wetter(e, p, front) {
    const P = PL[p], q = trace(e, P[1], P[2], null, front), el = P[3], m = sm(q.a, 0.25, 0.75), bo = Math.max(0, q.base) - el, am = q.smoke ? q.top > el ? 1 : 0 : 1 - sm(bo, 10, 45), tief = q.top - el, inn = m * am * (tief > 12 ? 1 : 0);
    const vn = q.smoke ? 700 : cl(620 - tief * 1.9, 180, 800), klar = q.T - q.Td < 1.2 ? 7000 : q.T - q.Td < 2.5 ? 12000 : 25000, vis = Math.exp(mix(Math.log(klar), Math.log(vn), inn)), dach = m > 0.4 && !q.smoke && tief > 12;
    return { vis, base: dach ? Math.max(bo, 15) / FT : null, T: q.T, Td: Math.min(q.T, q.Td), top: q.top, a: q.a, q, inn, m: dach ? m : 0, smoke: q.smoke && inn > 0.4 };
  }
  // Urteil über die Lage an der Küste bei Aberdeen
  const onshore = d => { const e = ((d % 360) + 360) % 360; return e > 25 && e < 195; };
  function judge(e) {
    const b = wetter(e, 'bea'), f = wetter(e, 'abz'), s = Math.round(e.td - e.ts), R = { b, f, s };
    if (e.ts - e.ta > 9) return Object.assign(R, { k: 'smoke', n: 'Sea smoke', c: 'blue', why: 'Very cold air lies over much warmer water. The water steams, and shallow fog streams across the surface.' });
    if (e.td <= e.ts + 0.01) return Object.assign(R, { k: 'none', n: 'No sea fog', c: 'green', why: 'The dew point is not above the sea temperature. The sea cannot cool this air to its dew point.' });
    if (!onshore(e.dir)) return Object.assign(R, { k: 'sea', n: 'The coast stays clear', c: 'green', why: 'The wind blows from the land. Any fog stays out at sea.' });
    if (e.v < 2.5) return Object.assign(R, { k: 'calm', n: 'Only patches at sea', c: 'green', why: 'Without wind no warm air flows across the cold water, and nothing carries fog to the coast.' });
    if (b.m < 0.4 && b.inn < 0.4) return Object.assign(R, { k: 'thin', n: 'Hardly any fog', c: 'green', why: 'The dew point is barely above the sea temperature. The air cools too little to make thick fog.' });
    if (b.base > 130) return Object.assign(R, { k: 'stratus', n: 'Low stratus', c: 'amber', why: 'The strong wind mixes the lowest air. The fog lifts and becomes low cloud.' });
    if (f.inn > 0.5) return Object.assign(R, { k: 'inland', n: 'Fog reaches the airport', c: 'red', why: e.heat < 0.15 ? 'Without sun the land does not heat the fog. The wind carries it far inland.' : 'The wind carries the fog inland faster than the sun can dissolve it.' });
    return Object.assign(R, { k: 'coast', n: 'Fog on the coast', c: 'red', why: f.m > 0.4 ? 'The coast is in fog. Further inland the warm ground lifts it to low cloud.' : 'The coast is in fog. The warm land dissolves it before it reaches the airport.' });
  }
  const CASES = { haar: { n: 'Classic haar', s: 'south-east wind, June', e: E0 }, night: { n: 'Night', s: 'no sun on the land', e: { ts: 11, ta: 17, td: 14, dir: 115, v: 10, heat: -0.1 } }, dry: { n: 'Dry air', s: 'dew point below the sea', e: { ts: 11, ta: 19, td: 9, dir: 115, v: 8, heat: 0.7 } }, off: { n: 'Wind from the land', s: 'west wind', e: { ts: 11, ta: 19, td: 14, dir: 270, v: 8, heat: 0.7 } }, strong: { n: 'Strong wind', s: '30 kt', e: { ts: 11, ta: 19, td: 14, dir: 115, v: 30, heat: 0.4 } }, smoke: { n: 'Sea smoke', s: 'arctic air in winter', e: { ts: 6, ta: -10, td: -13, dir: 300, v: 10, heat: 0 } } };
  /* ---------- Ein Junitag in Aberdeen: t = Stunden UTC, 4 … 21 ---------- */
  const T0 = 4, T1 = 21, ip = (L, t) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, p] = L[i], [b, q] = L[i + 1]; return mix(p, q, sm(t, a, b)); };
  const VT = [[4, 6], [8, 5], [12, 4], [13.2, 8], [14, 12], [17, 11], [21, 7]], HT = [[4, -0.1], [5.5, 0.1], [9, 0.66], [12, 1], [13.4, 0.85], [15, 0.6], [18, 0.3], [20, 0], [21, -0.1]], FT_ = [[4, 70], [7.4, 40], [8.7, 5], [9.6, -1.8], [13.2, -1.8], [14.6, 26], [17, 40], [21, 75]];
  const day = t => ({ ts: 11, ta: 18.5, td: 14, dir: ip([[4, 125], [12, 120], [14, 110], [21, 115]], t), v: ip(VT, t), heat: ip(HT, t) }), front = t => ip(FT_, t);
  const wc = {}, wxAt = (t, p) => { t = cl(t, T0, T1); const k = Math.round(t * 60), i = p + k; return wc[i] || (wc[i] = wetter(day(k / 60), p, front(k / 60))); };
  function wx(t, p) { p = p || 'abz'; const w = wxAt(t, p), e = day(t), i = w.m; return { vis: w.vis, base: w.base, T: w.T, Td: w.Td, a: w.a, inn: w.inn, m: w.m, top: w.top, wind: e.v, dir: e.dir, heat: e.heat }; }
  const sun = t => { const h = (t - 12.15) / 12 * Math.PI, la = 57.2 * D, de = 23.3 * D, y = Math.sin(la) * Math.sin(de) + Math.cos(la) * Math.cos(de) * Math.cos(h), o = -Math.cos(de) * Math.sin(h), n = Math.cos(la) * Math.sin(de) - Math.sin(la) * Math.cos(de) * Math.cos(h); return [o, y, -n]; };   // Einheitsvektor zur Sonne: x Osten, y oben, z Süden
  /* ---------- METAR in britischer Schreibweise ---------- */
  const p2 = n => String(Math.abs(Math.round(n))).padStart(2, '0'), tmp = n => (Math.round(n) < 0 ? 'M' : '') + p2(n), clock = t => { const m = Math.round(t * 60); return p2(Math.floor(m / 60)) + p2(m % 60); };
  const visR = v => v >= 10000 ? 9999 : v >= 5000 ? Math.floor(v / 1000) * 1000 : v >= 800 ? Math.floor(v / 100) * 100 : Math.floor(v / 50) * 50;
  const rvr = v => Math.round(cl(v * 1.35, 150, 2000) / (v < 300 ? 25 : 50)) * (v < 300 ? 25 : 50);     // Lichter der Piste sieht man weiter
  function metar(t) {
    const w = wx(t), v = visR(w.vis), b = w.base === null ? null : Math.max(1, Math.round(w.base / 100)), wi = String(Math.round(w.dir / 10) * 10).padStart(3, '0') + p2(w.wind) + 'KT', ph = v < 1000 ? ' FG' : v <= 5000 ? ' BR' : '', sky = b === null ? '' : (w.m > 0.85 ? ' OVC' : ' BKN') + String(b).padStart(3, '0');
    return `METAR EGPD 15${clock(t)}Z ${wi} ${v === 9999 && !sky ? 'CAVOK' : String(v).padStart(4, '0') + (v < 1500 ? ' R16/' + String(rvr(w.vis)).padStart(4, '0') : '') + ph + (sky || ' NSC')} ${tmp(w.T)}/${tmp(w.Td)} Q1026`;
  }
  /* ---------- Anflug auf Piste 16: vier Entscheidungen. Punkte [x, z] km, Höhe ft über Meer ---------- */
  const RW = { len: 1953, w: 46, el: 63 };                                                              // Schwellen aus OurAirports
  RW.t16 = xy(-2.20341, 57.209499); RW.t34 = xy(-2.19216, 57.194302); { const dx = RW.t34[0] - RW.t16[0], dz = RW.t34[1] - RW.t16[1], L = Math.hypot(dx, dz); RW.u = [dx / L, dz / L]; RW.len = Math.round(L * 1000); RW.hdg = (Math.atan2(dx, -dz) / D + 360) % 360; }
  const fin = k => [RW.t16[0] - RW.u[0] * k, RW.t16[1] - RW.u[1] * k], gs = k => 207 + 50 + k * 1000 * Math.tan(3 * D) / FT, S = [[-26, 78, 9500], [-24, 48, 7600], [-24, 16, 5600]], F = [[-20, -10, 4200], [...fin(16.6).map((v, i) => v - [4.5, -0.6][i]), 3300], [...fin(15.6).map((v, i) => v - [1.4, 0][i]), 3000], [...fin(13), 2700], [...fin(8), gs(8)], [...fin(5.6), gs(5.6)]], GA = [[...fin(3.4), 1700], [...fin(0), 2700], [...fin(-7), 3800], [8, 22, 4600], [-6, 34, 5200]];
  const RUNDE = [...Array(12)].map((_, i) => { const a = (i % 6) * Math.PI / 5; return i < 6 ? [-28 - 4 * Math.cos(a), -4 - 4 * Math.sin(a), 5000] : [-28 + 4 * Math.cos(a), 2 + 4 * Math.sin(a), 5000]; });      // Warteschleife rechts herum über dem klaren Inland
  const WAYS = {
    go: { n: 'Start the approach', s: 'ILS runway 16, CAT I', t0: 14.6, dt: 0.3, ok: false, why: 'The RVR is far below the 550 m for CAT I. You may not descend below 1,000 ft above the airport, so you go around. Time and fuel are gone, and the fog is still there.', P: [...S, ...F, ...GA] },
    hold: { n: 'Hold for one hour', s: 'over the clear inland', t0: 14.6, dt: 1.3, ok: false, why: 'The sea breeze still blows and the sun is getting weaker. After one hour the airport is still in fog, and you have less fuel for a diversion.', P: [...S, [-29.5, 6, 5200], ...RUNDE, ...RUNDE, ...RUNDE, ...RUNDE.slice(0, 3), ...F, ...GA] },
    edi: { n: 'Divert to Edinburgh', s: 'on the same coast', t0: 14.6, dt: 0.7, ok: false, why: 'Edinburgh lies near the same cold sea, and the same east wind blows up the Firth of Forth. An alternate on the same coast often has the same fog.', P: [...S.slice(0, 1), [-30, 58, 8000], [-48, 70, 7500], [-62, 96, 5500], [-58, 122, 3300], [-60, 132, 2000], [...xy(-3.355, 55.9559).map((v, i) => v + [2.4, -1.5][i]), 640], [...xy(-3.355, 55.9559), 180]] },
    inv: { n: 'Divert to Inverness', s: 'beyond the mountains', t0: 14.6, dt: 0.7, ok: true, why: 'With a south-east wind Inverness lies in the lee of the Highlands. The air comes over land and sinks, so it is dry and clear.', P: [...S, [-44, -12, 6500], [-70, -30, 6500], [-92, -46, 4200], [-101, -48.5, 2200], [...xy(-4.03557, 57.548), 90]] },
  };
  for (const k in WAYS) { const P = WAYS[k].P, L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); WAYS[k].L = L; }
  const cr = (a, b, c, d, u, da, db, dc) => { const m1 = ((b - a) / Math.max(da, 1e-3) * db + (c - b)) / (1 + db / Math.max(da, 1e-3)), m2 = ((d - c) / Math.max(dc, 1e-3) * db + (c - b)) / (1 + db / Math.max(dc, 1e-3)), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * b + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * c + (u3 - u2) * m2; };
  function fly(k, p) {                                                                                   // p = 0 … 1
    const w = WAYS[k], { P, L } = w, n = L[L.length - 1], s = cl(p, 0, 1) * n, f = q => { let i = 0; while (i < L.length - 2 && q > L[i + 1]) i++; const h = L[i + 1] - L[i], u = (q - L[i]) / h, A = P[Math.max(0, i - 1)], B = P[i], C = P[i + 1], E = P[Math.min(P.length - 1, i + 2)], da = i ? L[i] - L[i - 1] : h, dc = i < L.length - 2 ? L[i + 2] - L[i + 1] : h; return [cr(A[0], B[0], C[0], E[0], u, da, h, dc), cr(A[1], B[1], C[1], E[1], u, da, h, dc), mix(B[2], C[2], u)]; };
    const q = f(s), a = f(Math.max(0, s - 0.15)), b = f(Math.min(n, s + 0.15)), t = w.t0 + w.dt * sm(p, 0.05, k === 'hold' ? 0.75 : 1), W = trace(day(t), q[0], q[1], null, front(t)), y = q[2] * FT, inC = W.a > 0.45 && y < W.top - 8 && y > W.base;
    return { x: q[0], z: q[1], y, ft: q[2], hd: Math.atan2(b[0] - a[0], -(b[1] - a[1])), pit: Math.atan2((b[2] - a[2]) * FT / 1000, Math.hypot(b[0] - a[0], b[1] - a[1])), t, inC, vis: inC ? 300 : 25000, km: s, rest: n - s };
  }
  // Anteil des Wegs bis zum Verlassen von 1,000 ft über dem Platz im Anflug (go und hold)
  const pMin = k => { const w = WAYS[k], i = w.P.findIndex(q => q[2] === gs(5.6)); return i < 0 ? 2 : w.L[i] / w.L[w.L.length - 1]; };
  const ZIEL = { go: 'abz', hold: 'abz', edi: 'edi', inv: 'inv' }, ende = k => { const w = WAYS[k]; return Object.assign({ t: w.t0 + w.dt }, wx(w.t0 + w.dt, ZIEL[k])); };
  /* ---------- Übungsfragen ---------- */
  const dg = n => (n < 0 ? '−' : '') + Math.abs(n) + ' °C', d3 = n => String(n).padStart(3, '0') + '°';
  function question(R) {
    const pick = a => a[Math.floor(R() * a.length)], ri = (a, b) => a + Math.floor(R() * (b - a + 1)), mk = (q, good, wrong, why, v) => { const a = [good, ...wrong]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return { q, a, c: a.indexOf(good), why, v }; }, k = ri(0, 9);
    if (k < 2) { const ts = ri(8, 13); let d = ri(-4, 5); if (d === 0 || d === 1) d = 3; const td = ts + d, ta = Math.max(td, ts) + ri(3, 6), y = d > 0; return mk(`The sea is at ${dg(ts)}. Air with ${dg(ta)} and a dew point of ${dg(td)} drifts to the coast at 10 kt. Is sea fog possible?`, y ? 'Yes, the dew point is above the sea temperature' : 'No, the dew point is below the sea temperature', y ? ['No, the air is warmer than the sea', 'No, sea fog needs calm wind', 'Only if the sun is shining'] : ['Yes, the air is warmer than the sea', 'Yes, any onshore wind brings fog', 'Yes, but only in the afternoon'], `Sea ${dg(ts)}, dew point ${dg(td)}. The sea can cool the air ${y ? 'below' : 'only to a value above'} its dew point.`, { e: { ts, ta, td, heat: 0.4 }, view: 'coast' }); }
    if (k === 2) { const d = pick([90, 110, 130, 250, 270, 290]), on = onshore(d); return mk(`Fog lies over the North Sea off Aberdeen. The wind is ${d3(d)}, 10 kt. What happens at the coast?`, on ? 'The wind carries the fog to the coast' : 'The coast stays clear', [on ? 'The coast stays clear' : 'The wind carries the fog to the coast', 'The fog turns into thunderstorms', 'The sea freezes'], on ? 'This wind blows from the sea.' : 'This wind blows from the land and keeps the fog at sea.', { e: { dir: d }, view: 'sat' }); }
    if (k === 3) { const v = pick([0, 10, 30]), A = ['Hardly any fog reaches the coast', 'Fog at the coast', 'Low stratus above the coast'], g = v === 0 ? 0 : v === 10 ? 1 : 2; return mk(`Moist air, dew point 3 °C above the sea temperature, onshore wind of ${v} kt. What is most likely?`, A[g], [...A.filter((_, i) => i !== g), 'Clear sky and very good visibility'], ['Calm air is not carried across the cold water.', 'A moderate wind brings new moist air all the time and mixes the cooling upwards.', 'Strong wind mixes a deep layer. The fog usually lifts to stratus.'][g], { e: { v }, view: 'coast' }); }
    if (k === 4) { const t = pick([5, 11, 12, 13, 15, 16]), w = wx(t), fg = w.vis < 1000; return mk(`Where is the fog? <code>${metar(t)}</code>`, fg ? 'At the airport' : 'Not at the airport, perhaps just off the coast', [fg ? 'Not at the airport, perhaps just off the coast' : 'At the airport', 'Only above 5,000 ft', 'The report says nothing about visibility'], fg ? 'The visibility is below 1,000 m and FG is reported.' : 'CAVOK at the airport does not exclude a fog bank 10 km away.', { t, view: 'map' }); }
    if (k === 5) { const n = ri(0, 1); return mk(n ? 'Sea fog has reached the coast. The sun goes down and the onshore wind goes on. What do you expect?' : 'Sea fog covers the coast at sunrise. The day will be sunny with light wind. What do you expect inland?', n ? 'The fog spreads further inland' : 'The fog lifts and breaks up over land first', [n ? 'The fog lifts and breaks up over land first' : 'The fog spreads further inland', 'The fog disappears over the sea first', 'The fog turns into ice'], n ? 'Without heating from below the fog survives its way inland.' : 'The sun heats the land, not the sea. The fog thins from its inland edge.', { e: n ? CASES.night.e : { v: 6, heat: 0.9 }, view: 'coast' }); }
    if (k === 6) { const s = pick([0, 1]); return mk(s ? 'Very cold air of −10 °C flows over water of 6 °C. Which fog is this?' : 'Warm, moist air flows over cold water. Which fog is this?', s ? 'Steam fog (sea smoke)' : 'Advection fog', [s ? 'Advection fog' : 'Steam fog (sea smoke)', 'Radiation fog', 'Upslope fog'], s ? 'Water evaporates into cold air and condenses at once.' : 'The air moves (advects) over a colder surface and is cooled from below.', { e: s ? CASES.smoke.e : E0, view: s ? 'beach' : 'coast' }); }
    if (k === 7) return mk('Your destination on an east coast is closed by sea fog with an east wind. Which alternate is best?', 'One on the other side of the mountains, in the lee', ['The next airport on the same coast', 'One on a small island in the same sea', 'None is needed, sea fog lasts only minutes'], 'The same air and the same sea make the same fog all along the coast.', { rt: 'inv', view: 'map' });
    if (k === 8) { const r = pick([200, 300, 400, 600, 800]), y = r >= 550; return mk(`You fly a CAT I approach. The minimum RVR is 550 m. Before 1,000 ft the tower reports RVR ${r} m. What do you do?`, y ? 'Continue, the RVR is above the minimum' : 'Do not continue below 1,000 ft above the airport', [y ? 'Do not continue below 1,000 ft above the airport' : 'Continue, the RVR is above the minimum', 'Continue to touchdown in any case', 'Descend below the glide path to see the lights'], y ? 'The report meets the minimum. At decision height you still need the lights.' : 'The approach ban applies: below the minimum RVR you may not descend below 1,000 ft above the aerodrome.', { rt: 'go', view: 'cockpit' }); }
    const m = pick([1, 6]); return mk(m === 6 ? 'Why is sea fog in the North Sea most common in spring and early summer?' : 'Over the sea, does sea fog disappear when the sun rises?', m === 6 ? 'The air is already warm, the sea is still cold' : 'No, the sea hardly warms during the day', m === 6 ? ['The sea is warmest then', 'There is no wind in summer', 'The nights are longest then'] : ['Yes, always within an hour', 'Yes, because the sea heats quickly', 'Only in winter'], m === 6 ? 'Water warms much more slowly than land and air.' : 'Radiation fog clears after sunrise. Sea fog can stay for days, until the air mass or the wind changes.', { e: E0, view: 'sat' });
  }
  return { cl, sm, mix, D, FT, KMH, rng, load, height, coast, dirV, ab, xz, lokal, E0, sstAt, vGrenz, trace, field, NX, NZ, CELL, xy, PL, wetter, judge, onshore, CASES, T0, T1, day, front, wx, sun, metar, clock, visR, rvr, RW, fin, gs, WAYS, fly, pMin, ende, ZIEL, question, get G() { return G; } };
})();
