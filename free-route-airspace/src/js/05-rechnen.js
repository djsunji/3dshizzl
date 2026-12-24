// Rechenkern (auch mit node prüfbar, siehe ../pruefen.js): Karte, Lufträume, Punkte, Luftstrassennetz, beste Routen nach Weg, Zeit
// und Kosten, Regeln des Flugplans in der SEE FRA und der Verkehr mit seinen Konflikten. Orte in km auf der Karte (x Ost, n Nord).
const FR = (() => {
  const ST = typeof STAAT_A !== 'undefined' ? { STAAT_A, STAAT_R } : require('./02-staaten.js');
  const RE = 6371, D = Math.PI / 180, NM = 1.852, XW = 2400, NW = 1900, P0 = 48 * D, L0 = 12 * D;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u;
  const proj = (lon, lat) => { const f = lat * D, l = lon * D - L0, k = 2 * RE / (1 + Math.sin(P0) * Math.sin(f) + Math.cos(P0) * Math.cos(f) * Math.cos(l)); return [k * Math.cos(f) * Math.sin(l), k * (Math.cos(P0) * Math.sin(f) - Math.sin(P0) * Math.cos(f) * Math.cos(l))]; };
  const unproj = (x, n) => { const r = Math.hypot(x, n) || 1e-9, c = 2 * Math.atan(r / 2 / RE); return [(L0 + Math.atan2(x * Math.sin(c), r * Math.cos(P0) * Math.cos(c) - n * Math.sin(P0) * Math.sin(c))) / D, Math.asin(Math.cos(c) * Math.sin(P0) + n * Math.sin(c) * Math.cos(P0) / r) / D]; };
  // Massstab der Karte: wahre km = Karten-km / k. Damit ist jede Länge auf der Karte ohne Umweg über die Kugel genau genug (geprüft)
  const kOf = (x, n) => 1 + (x * x + n * n) / (4 * RE * RE);
  const segKm = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]) * (1 / kOf(a[0], a[1]) + 4 / kOf((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) + 1 / kOf(b[0], b[1])) / 6;
  const gc = (a, b) => { const p = unproj(a[0], a[1]), q = unproj(b[0], b[1]), u = Math.sin((q[1] - p[1]) * D / 2) ** 2 + Math.cos(p[1] * D) * Math.cos(q[1] * D) * Math.sin((q[0] - p[0]) * D / 2) ** 2; return 2 * RE * Math.asin(Math.sqrt(u)); };
  const zkm = fl => fl * 0.03048;
  const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  /* ---------- Staaten: Name, Gruppe, Untergrenze (nur wo nachgelesen, sonst null), Gebührensatz 1.1.2026 (€), Beitritt ---------- */
  const GRP = {
    see: ['SEE FRA', '#2f7df6'], secsi: ['SECSI FRA', '#8b5cf6'], balt: ['BALTIC FRA', '#0ea5a5'], bor: ['BOREALIS FRA', '#16a34a'], esp: ['ESPORT FRA', '#f08a24'],
    one: ['National FRA, linked with neighbours', '#d6246e'], ngt: ['Night only', '#64748b'], shut: ['Closed to civil flights', '#8b1e2d'], no: ['No FRA in this list', '#94a3b8'],
  };
  const C = {
    PT: ['Portugal', 'esp', null, 41.75, 2009], ES: ['Spain', 'esp', null, 71.20], FR: ['France', 'one', null, 79.48], GB: ['United Kingdom', 'bor', null, 88.20], IE: ['Ireland', 'bor', null, 34.60],
    BE: ['Belgium and Luxembourg', 'one', null, 116.55], NL: ['Netherlands', 'one', null, 136.28], DE: ['Germany', 'one', null, 97.79], DK: ['Denmark', 'bor', null, 91.64], NO: ['Norway', 'bor', null, 57.66], SE: ['Sweden', 'bor', null, 89.23], FI: ['Finland', 'bor', null, 90.30],
    EE: ['Estonia', 'bor', null, 88.87], LV: ['Latvia', 'bor', null, 55.79], LT: ['Lithuania', 'balt', null, 60.64], PL: ['Poland', 'balt', null, 98.29],
    CZ: ['Czech Republic', 'see', 95, 78.92, 2023], SK: ['Slovakia', 'see', 245, 76.12, 2021], HU: ['Hungary', 'see', 95, 38.62, 2019], RO: ['Romania', 'see', 105, 50.32, 2019], BG: ['Bulgaria', 'see', 175, 31.87, 2019], MD: ['Moldova', 'see', 95, 201.91],
    AT: ['Austria', 'secsi', null, 65.92, 2018], SI: ['Slovenia', 'secsi', null, 65.32, 2018], HR: ['Croatia', 'secsi', null, 39.09, 2018], BA: ['Bosnia and Herzegovina', 'secsi', 205, 25.30, 2018], RS: ['Serbia, Montenegro, KFOR', 'secsi', null, 38.82, 2018], AL: ['Albania', 'secsi', null, 42.69, 2021], MK: ['North Macedonia', 'secsi', null, 43.87, 2021],
    CH: ['Switzerland', 'one', 195, 168.53, 2022], IT: ['Italy', 'one', 195, 73.61], GR: ['Greece', 'one', null, 22.29], CY: ['Cyprus', 'one', null, 40.79], MT: ['Malta', 'one', null, 18.50],
    TR: ['Türkiye', 'ngt', null, 39.68], UA: ['Ukraine', 'shut', null, 38.85], MA: ['Morocco', 'no', null, 0],
  };
  const FL0 = 245, floorOf = k => C[k][2] || FL0, SEE = ['CZ', 'SK', 'HU', 'RO', 'BG', 'MD'], OPEN = Object.keys(C).filter(k => !['TR', 'UA', 'MA'].includes(k));
  const ARC = ST.STAAT_A.map(a => { const p = []; for (let i = 2; i < a.length; i += 2) p.push([a[i], a[i + 1]]); return { l: a[0], r: a[1], p }; });
  const RING = {}; for (const k in C) RING[k] = ST.STAAT_R[k].map(r => { const p = []; r.forEach(i => { const a = i < 0 ? ARC[~i].p.slice().reverse() : ARC[i].p; p.push(...a.slice(0, -1)); }); return p; });
  const inPoly = (P, x, n) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > n) !== (b[1] > n) && x < (b[0] - a[0]) * (n - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; };
  const BOX = {}; for (const k in C) { const p = RING[k][0]; BOX[k] = [Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))]; }
  // Staat an einem Ort: aus einem Raster von 8 km, damit das Suchen schnell bleibt
  const GS = 8, GW = 2 * XW / GS, GH = 2 * NW / GS, KEYS = Object.keys(C), GRID = new Uint8Array(GW * GH);
  KEYS.forEach((k, i) => { const b = BOX[k]; for (let y = Math.max(0, Math.floor((NW - b[3]) / GS)); y <= Math.min(GH - 1, (NW - b[1]) / GS); y++) for (let x = Math.max(0, Math.floor((b[0] + XW) / GS)); x <= Math.min(GW - 1, (b[2] + XW) / GS); x++) if (inPoly(RING[k][0], (x + 0.5) * GS - XW, NW - (y + 0.5) * GS)) GRID[y * GW + x] = i + 1; });
  const at = (x, n) => { const i = Math.floor((x + XW) / GS), j = Math.floor((NW - n) / GS); if (i < 0 || j < 0 || i >= GW || j >= GH) return ''; const v = GRID[j * GW + i]; return v ? KEYS[v - 1] : ''; };
  const atX = (x, n) => { for (const k of KEYS) { const b = BOX[k]; if (x >= b[0] && x <= b[2] && n >= b[1] && n <= b[3] && inPoly(RING[k][0], x, n)) return k; } return ''; };

  /* ---------- Plätze ---------- */
  const AP = {}; `ZRH Zurich 8.55 47.46|OTP Bucharest 26.09 44.57|LIS Lisbon -9.13 38.77|WAW Warsaw 20.97 52.17|DUB Dublin -6.27 53.42|ATH Athens 23.94 37.94|ARN Stockholm 17.92 59.65|FCO Rome 12.25 41.8|MAD Madrid -3.57 40.47|HEL Helsinki 24.96 60.32|PRG Prague 14.26 50.1|SOF Sofia 23.41 42.7|LHR London -0.46 51.47|BUD Budapest 19.26 47.44|OSL Oslo 11.1 60.19|MLA Malta 14.48 35.86`
    .split('|').forEach(s => { const q = s.split(' '); AP[q[0]] = { id: q[0], n: q[1], p: proj(+q[2], +q[3]) }; });

  /* ---------- Punkte: erfundene Fünf-Buchstaben-Namen auf einem unregelmässigen Raster ---------- */
  const PT = [], byN = {}, names = new Set();
  { const r = rng(4), c = 'BDFGKLMNPRSTV', v = 'AEIOU', nm = () => { let s; do s = c[Math.floor(r() * 13)] + v[Math.floor(r() * 5)] + c[Math.floor(r() * 13)] + v[Math.floor(r() * 5)] + c[Math.floor(r() * 13)]; while (names.has(s) || /^(PENIS|RAPED|NIGER|SATAN|FAGOT|NAZIS|PUTAS|TITIS|KIKES|PEDOS|SEMEN)$/.test(s)); names.add(s); return s; };
    const push = (x, n, k, t) => { const o = { i: PT.length, n: nm(), p: [Math.round(x), Math.round(n)], k, t }; PT.push(o); byN[o.n] = o; return o; };
    const st = 106; let row = 0; for (let n = -1800; n < 1800; n += st * 0.87, row++) for (let x = -2350 + (row % 2) * st / 2; x < 2350; x += st) { const a = x + (r() - 0.5) * 62, b = n + (r() - 0.5) * 62, k = at(a, b); if (!k || !OPEN.includes(k) || Math.hypot(a, b) > 2560) { r(); continue; } push(a, b, k, 'I'); }
    // Ein- und Ausflugpunkte auf dem Rand der SEE FRA (hier für sich allein betrachtet), alle rund 150 km
    for (const a of ARC) { const s = SEE.includes(a.l), q = SEE.includes(a.r); if (s === q) continue; const o = s ? a.r : a.l, cum = [0]; for (let i = 1; i < a.p.length; i++) cum.push(cum[i - 1] + Math.hypot(a.p[i][0] - a.p[i - 1][0], a.p[i][1] - a.p[i - 1][1])); const L = cum[cum.length - 1], m = Math.round(L / 150); for (let j = 0; j < m; j++) { const d = (j + 0.5) / m * L; let i = 1; while (cum[i] < d) i++; const u = (d - cum[i - 1]) / (cum[i] - cum[i - 1]), x = mix(a.p[i - 1][0], a.p[i][0], u), y = mix(a.p[i - 1][1], a.p[i][1], u), e = push(x, y, s ? a.l : a.r, 'EX'); e.p = [x, y]; e.o = o; e.b = 1; } }
    // Abwechselnd nur Einflug, nur Ausflug oder beides; gegen die Ukraine gibt es keine Punkte
    const E = PT.filter(q => q.b); E.forEach((q, i) => { q.t = q.o === 'UA' ? '' : ['EX', 'E', 'X'][i % 3]; }); }
  // Abflug- (D) und Anflugpunkte (A): je vier um jeden Platz
  const CON = {}; for (const k in AP) { const a = AP[k].p, L = PT.filter(q => q.t === 'I' && Math.hypot(q.p[0] - a[0], q.p[1] - a[1]) > 55).sort((x, y) => Math.hypot(x.p[0] - a[0], x.p[1] - a[1]) - Math.hypot(y.p[0] - a[0], y.p[1] - a[1])), R = []; for (const q of L) { const w = Math.atan2(q.p[1] - a[1], q.p[0] - a[0]); if (R.every(o => { let d = Math.abs(o.w - w); d = Math.min(d, 2 * Math.PI - d); return d > 0.62; })) R.push({ q, w }); if (R.length === 7) break; } CON[k] = R.map(o => o.q); }

  /* ---------- Luftstrassen: Netz über einen Teil der Punkte (Gabriel-Graph) ---------- */
  const NET = [], EDGE = [], ADJ = new Map();
  { const r = rng(31), L = PT.filter(q => q.t === 'I').map(q => [r(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]); for (const q of L) if (NET.every(o => Math.hypot(o.p[0] - q.p[0], o.p[1] - q.p[1]) > 152)) { NET.push(q); q.net = 1; }
    for (let i = 0; i < NET.length; i++) for (let j = 0; j < i; j++) { const a = NET[i].p, b = NET[j].p, d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d > 420) continue; const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (!['', 'UA', 'TR', 'MA'].includes(at(m[0], m[1])) && NET.every((c, k) => k === i || k === j || Math.hypot(c.p[0] - m[0], c.p[1] - m[1]) > d / 2 * 0.66)) EDGE.push([NET[i], NET[j]]); }
    for (const [a, b] of EDGE) { if (!ADJ.has(a.i)) ADJ.set(a.i, []); if (!ADJ.has(b.i)) ADJ.set(b.i, []); ADJ.get(a.i).push(b.i); ADJ.get(b.i).push(a.i); } }

  /* ---------- Wind: Strahlstrom als Lehrbild. dir: Richtung der Strömung auf der Karte ---------- */
  const TAS = 450, jetN = x => 180 + 330 * Math.sin(x / 760 + 0.5);
  function wind(w, x, n, fl) { if (w === 'calm') return [0, 0]; const d = (n - jetN(x)) / 330, s = 12 + 118 * Math.exp(-d * d) * cl(1 - Math.abs((fl || 350) - 350) / 260, 0.2, 1), g = 330 / 760 * Math.cos(x / 760 + 0.5), l = Math.hypot(1, g); return [s / l, s * g / l]; }   // kt
  const gsOf = (w, a, b, x, n, fl) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], W = wind(w, x, n, fl), t = W[0] * u[0] + W[1] * u[1], c = -W[0] * u[1] + W[1] * u[0]; return Math.sqrt(Math.max(1, TAS * TAS - c * c)) + t; };

  /* ---------- Kosten einer Strecke zwischen zwei Punkten ---------- */
  const MTOW = 93.5, WF = Math.round(Math.sqrt(MTOW / 50) * 100) / 100, FF = 2400, PF = 0.8, PT_MIN = 25, CO2 = 3.16;     // t, Faktor, kg/h, €/kg, €/min
  function leg(a, b, w, fl) {
    const km = segKm(a, b), m = Math.max(1, Math.ceil(km / 60)); let h = 0, eur = 0; const by = {};
    for (let i = 0; i < m; i++) { const u = (i + 0.5) / m, x = mix(a[0], b[0], u), n = mix(a[1], b[1], u), k = at(x, n); h += km / m / NM / gsOf(w, a, b, x, n, fl); if (k) { by[k] = (by[k] || 0) + km / m; eur += km / m / 100 * WF * C[k][3]; } }
    return { km, h, eur, by };
  }
  const goalOf = (g, l) => g === 'dist' ? l.km : g === 'time' ? l.h * 833 : (l.eur + l.h * (FF * PF + 60 * PT_MIN)) / 4;     // alles ungefähr in km
  function sum(P, w, fl) { const s = { km: 0, h: 0, eur: 0, by: {} }; for (let i = 1; i < P.length; i++) { const l = leg(P[i - 1], P[i], w, fl); s.km += l.km; s.h += l.h; s.eur += l.eur; for (const k in l.by) s.by[k] = (s.by[k] || 0) + l.by[k]; } s.nm = s.km / NM; s.fuel = s.h * FF; s.co2 = s.fuel * CO2; s.tot = s.eur + s.fuel * PF + s.h * 60 * PT_MIN; return s; }

  /* ---------- Militärische Gebiete (erfunden) mit Pufferzone für den Flugplan (FBZ, 5 NM) ---------- */
  const poly = (x, n, r, k, s) => { const q = rng(s); return [...Array(k)].map((_, i) => { const a = i / k * 2 * Math.PI, m = r * (0.82 + 0.36 * q()); return [x + Math.cos(a) * m, n + Math.sin(a) * m]; }); };
  const grow = (P, d) => { const c = [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length]; return P.map(p => { const l = Math.hypot(p[0] - c[0], p[1] - c[1]); return [c[0] + (p[0] - c[0]) * (l + d) / l, c[1] + (p[1] - c[1]) * (l + d) / l]; }); };
  const TRA = [
    { id: 'KILO', n: 'TRA KILO', b: 95, t: 330, c: proj(20.4, 46.75), r: 92, s: 3 },
    { id: 'LIMA', n: 'TRA LIMA', b: 195, t: 660, c: proj(25.0, 45.75), r: 88, s: 8 },
  ]; for (const t of TRA) { t.P = poly(t.c[0], t.c[1], t.r, 6, t.s); t.F = grow(t.P, 5.5 * NM); }
  const crossS = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
  const hitP = (P, a, b) => { if (inPoly(P, a[0], a[1]) || inPoly(P, b[0], b[1])) return true; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (crossS(a, b, P[j], P[i])) return true; return false; };
  const blocked = (a, b, on, fl) => TRA.find(t => on.includes(t.id) && fl >= t.b - 10 && fl <= t.t + 10 && hitP(t.F, a, b));

  /* ---------- Kürzester Weg (Dijkstra mit Haufen) ---------- */
  function dijkstra(src, isEnd, next) {
    const dist = new Map([[src, 0]]), prev = new Map(), H = [[0, src]], done = new Set();
    const up = i => { while (i) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } }, pop = () => { const t = H[0], l = H.pop(); if (H.length) { H[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[i][0] <= H[c][0]) break; [H[c], H[i]] = [H[i], H[c]]; i = c; } } return t; };
    while (H.length) { const [d, u] = pop(); if (done.has(u)) continue; done.add(u); if (isEnd(u)) { const r = [u]; let v = u; while (prev.has(v)) { v = prev.get(v); r.unshift(v); } return { d, r }; } for (const [v, c] of next(u)) { const e = d + c; if (e < (dist.has(v) ? dist.get(v) : 1e18)) { dist.set(v, e); prev.set(v, u); H.push([e, v]); up(H.length - 1); } } }
    return null;
  }

  /* ---------- Flüge zwischen zwei Plätzen ---------- */
  const RT = {
    buc: { a: 'ZRH', b: 'OTP', n: 'Zurich to Bucharest' }, waw: { a: 'LIS', b: 'WAW', n: 'Lisbon to Warsaw' }, ath: { a: 'DUB', b: 'ATH', n: 'Dublin to Athens' }, fco: { a: 'ARN', b: 'FCO', n: 'Stockholm to Rome' },
    hel: { a: 'MAD', b: 'HEL', n: 'Madrid to Helsinki' }, sof: { a: 'LHR', b: 'SOF', n: 'London to Sofia' }, mla: { a: 'OSL', b: 'MLA', n: 'Oslo to Malta' }, lis: { a: 'WAW', b: 'LIS', n: 'Warsaw to Lisbon' },
  };
  const memo = {};
  // Luftstrasse: vom Platz über einen Abflugpunkt ins Netz, nur auf den Strecken des Netzes
  function airway(id, w, fl, on) {
    const K = ['A', id, w, fl, on].join(); if (memo[K]) return memo[K]; const r = RT[id], A = AP[r.a].p, B = AP[r.b].p, N = i => PT[i].p, near = p => NET.filter(q => { const d = Math.hypot(q.p[0] - p[0], q.p[1] - p[1]); return d > 40 && d < 190; }).map(q => q.i), na = near(A), nb = new Set(near(B));
    const R = dijkstra('a', u => u === 'b', u => u === 'a' ? na.map(v => [v, segKm(A, N(v))]) : (ADJ.get(u) || []).filter(v => !blocked(N(u), N(v), on, fl)).map(v => [v, segKm(N(u), N(v))]).concat(nb.has(u) ? [['b', segKm(N(u), B)]] : []));
    const pts = R.r.slice(1, -1).map(i => PT[i]), P = [A, ...pts.map(q => q.p), B]; return memo[K] = finish({ kind: 'awy', pts, P }, w, fl);
  }
  // Freie Route: Abflugpunkt, beliebige Punkte I, Anflugpunkt. Sucht über alle Punkte mit Abschnitten bis 720 km und dem direkten Weg.
  function free(id, g, w, fl, on) {
    const K = ['F', id, g, w, fl, on].join(); if (memo[K]) return memo[K]; const r = RT[id], A = AP[r.a].p, B = AP[r.b].p, L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, un = (B[1] - A[1]) / L;
    const wide = g === 'dist' && !on.length ? 90 : g === 'dist' ? 260 : 620, PS = PT.filter(q => q.t === 'I').filter(q => { const x = q.p[0] - A[0], n = q.p[1] - A[1], s = x * ux + n * un, d = Math.abs(-x * un + n * ux); return s > -60 && s < L + 60 && d < wide; }), D1 = CON[r.a], A1 = new Set(CON[r.b]);
    const ok = (a, b) => !blocked(a, b, on, fl) && seen(a, b), cost = (a, b) => goalOf(g, leg(a, b, w, fl)) + 0.6;
    const R = dijkstra('a', u => u === 'b', u => { if (u === 'a') return D1.map(q => [q.i, cost(A, q.p)]); const q = PT[u], o = []; if (A1.has(q)) o.push(['b', cost(q.p, B)]); for (const v of PS) { if (v === q) continue; const d = Math.hypot(v.p[0] - q.p[0], v.p[1] - q.p[1]); if (d < 720 && (v.p[0] - q.p[0]) * ux + (v.p[1] - q.p[1]) * un > 0 && ok(q.p, v.p)) o.push([v.i, cost(q.p, v.p)]); } for (const v of A1) if (v !== q && !PS.includes(v)) o.push([v.i, cost(q.p, v.p)]); return o; });
    const pts = R.r.slice(1, -1).map(i => PT[i]), P = [A, ...pts.map(q => q.p), B]; return memo[K] = finish({ kind: 'fra', pts, P }, w, fl);
  }
  // Abschnitt bleibt über den offenen Lufträumen (nicht Ukraine, Türkei, Marokko, Kartenrand)
  function seen(a, b) { const m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 40)); for (let i = 1; i < m; i++) { const k = at(mix(a[0], b[0], i / m), mix(a[1], b[1], i / m)); if (k === 'UA' || k === 'TR' || k === 'MA' || k === '') return false; } return true; }
  // Verlauf: dichte Punkte mit Weg, Zeit und Flugfläche (Steigen über 190 km, Sinken über 230 km)
  const UPK = 190, DNK = 230;
  function finish(o, w, fl) {
    const s = sum(o.P, w, fl), R = [], cum = [0]; for (let i = 1; i < o.P.length; i++) cum.push(cum[i - 1] + segKm(o.P[i - 1], o.P[i])); const T = cum[cum.length - 1]; let d = 0, h = 0;
    for (let i = 1; i < o.P.length; i++) { const a = o.P[i - 1], b = o.P[i], l = cum[i] - cum[i - 1], m = Math.max(1, Math.ceil(l / 22)); for (let j = i > 1 ? 1 : 0; j <= m; j++) { const u = j / m, x = mix(a[0], b[0], u), n = mix(a[1], b[1], u), D2 = cum[i - 1] + l * u; if (R.length) h += (D2 - d) / NM / gsOf(w, a, b, x, n, fl); d = D2; R.push({ p: [x, n], d, h, fl: prof(d, T, fl), k: at(x, n) }); } }
    return Object.assign(o, s, { R, T, cum, end: h });
  }
  const prof = (d, T, fl) => fl * Math.min(1, Math.sin(cl(d / UPK, 0, 1) * Math.PI / 2), Math.sin(cl((T - d) / DNK, 0, 1) * Math.PI / 2));
  function posAt(r, h) { const R = r.R; if (h <= 0) return { ...R[0], i: 0 }; if (h >= r.end) return { ...R[R.length - 1], i: R.length - 1 }; let a = 0, b = R.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (R[m].h <= h) a = m; else b = m; } const u = (h - R[a].h) / (R[b].h - R[a].h || 1); return { p: [mix(R[a].p[0], R[b].p[0], u), mix(R[a].p[1], R[b].p[1], u)], fl: mix(R[a].fl, R[b].fl, u), d: mix(R[a].d, R[b].d, u), k: R[a].k, i: a + u }; }
  const direct = id => gc(AP[RT[id].a].p, AP[RT[id].b].p);

  /* ---------- Flugplan in der SEE FRA prüfen. Punkte: Namen; Regeln nach AIP Tschechien ENR 1.3 (November 2026) ---------- */
  const inSee = (x, n) => SEE.some(k => { const b = BOX[k]; return x >= b[0] && x <= b[2] && n >= b[1] && n <= b[3] && inPoly(RING[k][0], x, n); });
  const RAND = ARC.filter(a => SEE.includes(a.l) !== SEE.includes(a.r)).flatMap(a => a.p.slice(1).map((q, i) => [a.p[i], q]));
  const dSeg = (p, a, b) => { const l = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, u = l ? cl(((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l, 0, 1) : 0; return Math.hypot(p[0] - a[0] - u * (b[0] - a[0]), p[1] - a[1] - u * (b[1] - a[1])); };
  const dRand = p => { let m = 1e9; for (const [a, b] of RAND) m = Math.min(m, dSeg(p, a, b)); return m; };
  const TASK = {
    // from, to: Punkte am Rand (Name wird unten gesucht) oder Plätze; fl erlaubt; on: aktive Gebiete
    t1: { t: 'Cross from west to east', a: ['AT', 15.4, 48.7], b: ['TR', 27, 42], fl: 350, on: [], s: 'Overflight, no military activity' },
    t2: { t: 'The military is flying', a: ['AT', 16.8, 47.6], b: ['TR', 27, 42], fl: 310, on: ['KILO', 'LIMA'], s: 'KILO up to FL330, LIMA up to FL660' },
    t3: { t: 'Low across Slovakia', a: ['DE', 13, 49], b: ['RS', 21, 45.9], fl: 230, sol: 250, on: [], s: 'A turboprop at FL230' },
    t4: { t: 'Around the corner', a: ['HR', 18, 45.9], b: ['GR', 23, 41.5], fl: 370, on: [], s: 'Serbia is not part of this airspace' },
    t5: { t: 'Departure from Prague', a: 'PRG', b: ['TR', 27, 42], fl: 330, on: ['LIMA'], s: 'Start at a departure point' },
    t6: { t: 'Arrival in Bucharest', a: ['PL', 19.5, 49.5], b: 'OTP', fl: 350, on: ['KILO'], s: 'End at an arrival point' },
  };
  for (const k in TASK) { const t = TASK[k]; for (const e of ['a', 'b']) if (Array.isArray(t[e])) { const q = proj(t[e][1], t[e][2]), typ = e === 'a' ? 'E' : 'X', L = PT.filter(o => o.b && o.o === t[e][0]).sort((x, y) => Math.hypot(x.p[0] - q[0], x.p[1] - q[1]) - Math.hypot(y.p[0] - q[0], y.p[1] - q[1])); if (!L[0]) throw new Error('Punkt für ' + k + e); t[e] = L[0].n; if (!L[0].t.includes(typ)) L[0].t = 'EX'; } t.fr = AP[t.a] ? '' : t.a; t.to = AP[t.b] ? '' : t.b; const pa = AP[t.a] ? AP[t.a].p : byN[t.a].p, pb = AP[t.b] ? AP[t.b].p : byN[t.b].p; t.east = pb[0] >= pa[0]; }
  // prüft eine Route und meldet jeden Fehler einmal: { k: Art, x: Text, s: Abschnitt }
  function check(pts, fl, on, task) {
    const E = [], t = TASK[task], add = (k, x, s) => { if (!E.some(e => e.k === k && e.s === s)) E.push({ k, x, s }); };
    if (pts.length < 2) return { ok: false, E: [{ k: 'short', x: 'The route needs a start and an end.', s: -1 }], st: [] };
    const a = pts[0], z = pts[pts.length - 1];
    if (t && AP[t.a]) { if (!CON[t.a].includes(a)) add('start', `A departure starts at a departure point (D) of ${AP[t.a].n}.`, 0); } else if (!a.t.includes('E')) add('start', `${a.n} is not an entry point (E).`, 0);
    if (t && AP[t.b]) { if (!CON[t.b].includes(z)) add('end', `An arrival ends at an arrival point (A) of ${AP[t.b].n}.`, pts.length - 2); } else if (!z.t.includes('X')) add('end', `${z.n} is not an exit point (X).`, pts.length - 2);
    const st = [], F = [];
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1].p, q = pts[i].p, L = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(2, Math.ceil(L / 4)); let near = 1e9;
      if (i > 1 && pts[i - 1].b) add('mid', `${pts[i - 1].n} lies on the border. Use it only at the start or the end.`, i - 1);
      for (let j = 0; j <= m; j++) { const u = j / m, x = mix(p[0], q[0], u), n = mix(p[1], q[1], u), d0 = pts[i - 1].b ? u * L : 1e9, d1 = pts[i].b ? (1 - u) * L : 1e9; if (Math.min(d0, d1) < 14) continue; const k = SEE.find(c => { const b = BOX[c]; return x >= b[0] && x <= b[2] && n >= b[1] && n <= b[3] && inPoly(RING[c][0], x, n); }); if (!k) { const o = atX(x, n); add('out', `This leg leaves the airspace${o ? ' over ' + C[o][0].replace(/,.*/, '') : ''} and comes back.`, i - 1); near = 1e9; break; } if (st[st.length - 1] !== k) st.push(k); if (Math.min(d0, d1) > 45) near = Math.min(near, dRand([x, n])); if (fl < floorOf(k) && !F.includes(k)) { F.push(k); add('floor', `FL${fl} is below the floor over ${C[k][0]} (FL${floorOf(k)}).`, i - 1); } }
      if (near < 5 * NM && !E.some(e => e.k === 'out' && e.s === i - 1)) add('edge', 'This leg runs closer than 5 NM to the border.', i - 1);
      const b = blocked(p, q, on, fl); if (b) add('tra', `This leg crosses ${b.n}, active FL${String(b.b).padStart(3, '0')} to FL${b.t}, or its buffer.`, i - 1);
    }
    const long = {}; for (let i = 1; i < pts.length; i++) { const p = pts[i - 1].p, q = pts[i].p, L = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.ceil(L / 5); for (let j = 0; j < m; j++) { const k = atX(mix(p[0], q[0], (j + 0.5) / m), mix(p[1], q[1], (j + 0.5) / m)); if (SEE.includes(k)) long[k] = (long[k] || 0) + L / m; } }
    if (!E.some(e => e.k === 'out')) for (const k of Object.keys(long)) if (long[k] > 25 && !pts.some(q => q.k === k)) add('fir', `No point in ${C[k][0]}. Every state on the way needs at least one.`, -1);
    const odd = Math.round(fl / 10) % 2 === 1, east = z.p[0] >= a.p[0]; if (odd !== east) add('par', `FL${fl} is an ${odd ? 'odd' : 'even'} level. ${east ? 'Eastbound' : 'Westbound'} flights use ${east ? 'odd' : 'even'} levels.`, -1);
    return { ok: !E.length, E, st };
  }
  const item15 = (pts, fl) => `N0450F${fl} ` + pts.map(q => q.n).join(' DCT ');
  // Musterlösung: kürzeste Route, die alle Regeln einhält
  function solve(task, fl0) {
    const t = TASK[task], out = []; for (const fl of fl0 ? [fl0] : [t.sol || t.fl]) {
      const S0 = AP[t.a] ? CON[t.a] : [byN[t.a]], S1 = new Set(AP[t.b] ? CON[t.b] : [byN[t.b]]), PS = PT.filter(q => q.t === 'I' && SEE.includes(q.k)), W = [...PS, ...S1].filter((q, i, a) => a.indexOf(q) === i), val = new Map();
      const legOk = (p, q) => { const K = p.i + '_' + q.i; if (val.has(K)) return val.get(K); const r = check([p, q], fl, t.on, null).E, ok = !r.some(e => ['out', 'edge', 'tra', 'floor'].includes(e.k)); val.set(K, ok); return ok; };
      let ban = null; for (let k = 0; k < 14; k++) {
        const need = ban || [], R = dijkstra('s', u => u !== 's' && S1.has(PT[+String(u).split('|')[0]]) && String(u).split('|')[1] === '1'.repeat(need.length), u => { if (u === 's') return S0.map(q => [q.i + '|' + need.map(c => q.k === c ? 1 : 0).join(''), 0]); const [i, m] = u.split('|'), p = PT[+i], o = []; for (const q of W) { if (q === p) continue; const d = Math.hypot(q.p[0] - p.p[0], q.p[1] - p.p[1]); if (d > 1100 || !legOk(p, q)) continue; o.push([q.i + '|' + need.map((c, j) => m[j] === '1' || q.k === c ? 1 : 0).join(''), d + 3]); } return o; });
        if (!R) break; const pts = R.r.slice(1).map(u => PT[+u.split('|')[0]]), c = check(pts, fl, t.on, task), f = c.E.filter(e => e.k === 'fir'); if (!f.length) { out.push({ fl, pts, c }); break; } const ks = SEE.filter(s => f.some(e => e.x.includes(C[s][0]))); ban = [...new Set([...need, ...ks])];
      }
    } return out[0] || null;
  }

  /* ---------- Verkehr: dieselben Flüge einmal auf dem Netz, einmal frei. Konflikt: unter 5 NM auf derselben Fläche ---------- */
  const TRF = {}; const TC = proj(14, 47.6), TRAD = 620;
  function traffic(kind, cnt) {
    const K = kind + cnt; if (TRF[K]) return TRF[K]; const r = rng(77), N = NET.filter(q => { const d = Math.hypot(q.p[0] - TC[0], q.p[1] - TC[1]); return d > TRAD * 0.8 && d < TRAD * 1.1; }), F = [];
    while (F.length < cnt) { const a = N[Math.floor(r() * N.length)], b = N[Math.floor(r() * N.length)], t0 = r() * 1.4, lv = Math.floor(r() * 2); if (Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1]) < TRAD * 1.15) continue; const fl = (b.p[0] >= a.p[0] ? [350, 370] : [360, 380])[lv]; F.push({ a, b, t0, fl }); }
    for (const f of F) { let P = [f.a.p, f.b.p]; if (kind === 'awy') { const R = dijkstra(f.a.i, u => u === f.b.i, u => (ADJ.get(u) || []).map(v => [v, segKm(PT[u].p, PT[v].p)])); P = R.r.map(i => PT[i].p); } f.P = P; f.cum = [0]; for (let i = 1; i < P.length; i++) f.cum.push(f.cum[i - 1] + segKm(P[i - 1], P[i])); f.L = f.cum[f.cum.length - 1]; f.t1 = f.t0 + f.L / NM / TAS; }
    const pos = (f, t) => { if (t < f.t0 || t > f.t1) return null; const d = (t - f.t0) * TAS * NM; let i = 1; while (i < f.cum.length - 1 && f.cum[i] < d) i++; const u = (d - f.cum[i - 1]) / (f.cum[i] - f.cum[i - 1]); return [mix(f.P[i - 1][0], f.P[i][0], u), mix(f.P[i - 1][1], f.P[i][1], u), i]; };
    const X = [], T1 = Math.max(...F.map(f => f.t1)), dt = 20 / 3600; const on = new Map();
    for (let t = 0; t <= T1; t += dt) { const Q = F.map(f => pos(f, t)); for (let i = 0; i < F.length; i++) if (Q[i]) for (let j = 0; j < i; j++) if (Q[j] && F[i].fl === F[j].fl) { const d = Math.hypot(Q[i][0] - Q[j][0], Q[i][1] - Q[j][1]) / NM, k = i * 1000 + j, o = on.get(k); if (d < 5) { if (!o) { const c = { i, j, t, d, p: [(Q[i][0] + Q[j][0]) / 2, (Q[i][1] + Q[j][1]) / 2], fl: F[i].fl }; on.set(k, c); X.push(c); } else if (d < o.d) { o.d = d; o.p = [(Q[i][0] + Q[j][0]) / 2, (Q[i][1] + Q[j][1]) / 2]; } } } }
    // Orte: Konflikte innerhalb von 35 km zählen als derselbe Ort
    const S = []; for (const c of X) { const s = S.find(q => Math.hypot(q.p[0] - c.p[0], q.p[1] - c.p[1]) < 35); if (s) { s.n++; s.c.push(c); } else S.push({ p: c.p, n: 1, c: [c] }); } S.sort((a, b) => b.n - a.n);
    return TRF[K] = { kind, F, X, S, T: T1, pos, km: F.reduce((s, f) => s + f.L, 0) };
  }
  return { RE, D, NM, XW, NW, proj, unproj, segKm, gc, zkm, rng, cl, mix, GRP, C, FL0, floorOf, SEE, OPEN, ARC, RING, BOX, at, atX, inPoly, inSee, AP, PT, byN, CON, NET, EDGE, ADJ, TAS, wind, jetN, leg, sum, WF, MTOW, FF, PF, CO2, TRA, blocked, RT, airway, free, posAt, prof, direct, TASK, check, item15, solve, dRand, traffic, TC, TRAD, UPK, DNK };
})();
if (typeof module !== 'undefined') module.exports = FR;
