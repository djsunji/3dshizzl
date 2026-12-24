// Rechenkern Lake-Effect Snow, ohne Bild: läuft im Browser und mit node. Lage in km: x Osten, z Süden, Ursprung = Flughafen Buffalo (KBUF).
// Aus dem echten Umriss der Seen folgt der Weg des Winds über offenes Wasser (Fetch), daraus Wolkendicke, Schneeband, Schneefall, Sicht und METAR.
const LE = (() => {
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, mix = (a, b, k) => a + (b - a) * k, D = Math.PI / 180, FT = 0.3048;
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  /* ---------- Karte: Höhen und Wasser ---------- */
  const b64 = s => { if (typeof Buffer !== 'undefined') return Buffer.from(s, 'base64'); const t = atob(s), a = new Uint8Array(t.length); for (let i = 0; i < a.length; i++) a[i] = t.charCodeAt(i); return a; };
  let G = null; const LAKE = 174;                                                                        // Spiegel des Eriesees, m
  function load(o) {
    const n = o.nx, m = o.nz, d = b64(o.b), w = b64(o.w), H = new Float32Array(n * m), W = new Uint8Array(n * m), I = new Int32Array(n * m);
    for (let j = 0, k = 0; j < m; j++) for (let i = 0; i < n; i++, k++) { const p = i && j ? I[k - 1] + I[k - n] - I[k - n - 1] : i ? I[k - 1] : j ? I[k - n] : o.h0; I[k] = p + (d[k] > 127 ? d[k] - 256 : d[k]); H[k] = I[k] * o.u; W[k] = w[k >> 3] >> (7 - (k & 7)) & 1; }
    G = { H, W, L: new Uint8Array(n * m), n, m, x0: o.x0, z0: o.z0 };
    for (let j = 0, k = 0; j < m; j++) for (let i = 0; i < n; i++, k++) if (W[k]) { const x = o.x0 + i, z = o.z0 + j, lo = -78.7322 + x / 81.5, la = 42.9405 - z / 111.2; G.L[k] = la < 42.93 && la > 41.3 && !(la > 42.25 && lo < -82.3) ? 1 : la > 43.12 && lo > -79.95 && la < 44.35 ? 2 : la > 43.0 && lo < -79.6 ? 3 : 4; }   // 1 Erie, 2 Ontario, 3 Huron, 4 klein
    for (const [l, x, z] of [[1, -150, 45], [2, 60, -75]]) { const Q = [Math.round(z - o.z0) * n + Math.round(x - o.x0)], on = new Uint8Array(n * m); on[Q[0]] = 1; while (Q.length) { const k = Q.pop(); for (const d of [1, -1, n, -n]) if (G.L[k + d] === l && !on[k + d]) { on[k + d] = 1; Q.push(k + d); } } for (let k = 0; k < n * m; k++) if (G.L[k] === l && !on[k]) G.L[k] = 4; }   // nur der zusammenhängende See
    return G;
  }
  const at = (A, x, z) => { const i = Math.round(x - G.x0), j = Math.round(z - G.z0); return i < 0 || j < 0 || i >= G.n || j >= G.m ? 0 : A[j * G.n + i]; };
  const height = (x, z) => { const u = cl(x - G.x0, 0, G.n - 1.001), v = cl(z - G.z0, 0, G.m - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, H = G.H, k = j * G.n + i; return mix(mix(H[k], H[k + 1], a), mix(H[k + G.n], H[k + G.n + 1], a), b); };
  /* ---------- Eis: der flache Westen und die Ufer frieren zuerst; der tiefe Ontariosee bleibt fast offen ---------- */
  const iceAt = (l, x, ice) => l === 1 ? sm(ice * 1.35 - (x + 395) / 330 * 0.35, 0, 0.55) * (ice > 0.02 ? 1 : 0) : l === 2 ? ice * 0.12 : l === 3 ? ice * 0.4 : ice;
  /* ---------- Wind: Einheitsvektor in Windrichtung (wohin), Koordinaten entlang a und quer b (b > 0 rechts) ---------- */
  const dirV = d => [-Math.sin(d * D), Math.cos(d * D)];
  const ab = (u, x, z) => [x * u[0] + z * u[1], -x * u[1] + z * u[0]], xz = (u, a, b) => [a * u[0] - b * u[1], a * u[1] + b * u[0]];
  const AXIS = { 1: 247, 2: 262 }, NAMES = { 1: 'Lake Erie', 2: 'Lake Ontario' };
  // Weg über offenes Wasser bis zum Punkt, km; Land lässt die Wirkung abklingen
  function fetch(x, z, u, ice, only) { let q = 0, la = 0; for (let s = 1.25; s < 480; s += 2.5) { const px = x - u[0] * s, pz = z - u[1] * s, l = at(G.L, px, pz); if (px < G.x0 || pz < G.z0 || pz > G.z0 + G.m) break; if (l && (!only || l === only)) q += 2.5 * (1 - iceAt(l, px, ice)) * Math.exp(-la / 55); else la += 2.5; if (la > 230) break; } return q; }
  /* ---------- Die Luft: Zutaten ---------- */
  const dT = e => e.tw - e.t8;                                                                            // Wasser minus 850 hPa
  const org = s => 1 - 0.15 * sm(s, 15, 30) - 0.65 * sm(s, 30, 60) - 0.2 * sm(s, 60, 80);                 // Ordnung: unter 30° stark, 30–60° schwach, darüber nur Schauer
  // Höhe der Wolkenobergrenze über dem See, m
  const depth = (e, F) => { const x = dT(e) - 11; if (x <= 0 || F < 12) return 0; return Math.min(e.inv, 500 + 215 * x * Math.sqrt(Math.max(0, F - 12) / 100)); };
  const BASE = 750;                                                                                      // Wolkenbasis über dem See
  const cloudy = (e, F) => Math.max(0, depth(e, F) - BASE - 150);
  const t2m = e => e.t8 + 9.2 + 0.05 * (dT(e) - 13);                                                     // Temperatur am Boden im Lee
  const phase = e => { const t = t2m(e); return t > 3 ? 'rain' : t > 1.2 ? 'mix' : 'snow'; };
  // Einzelband: der Wind liegt bis etwa 30° an der Längsachse des Sees
  const mono = (l, e) => (1 - sm(Math.abs(((e.dir - AXIS[l] + 540) % 360) - 180), 17, 33)) * sm(org(e.shear), 0.3, 0.8);
  // Lage des Bands: die Bahn mit dem längsten Weg über den See
  function line(l, e) {
    const u = dirV(e.dir), C = new Float32Array(400), A0 = new Float32Array(400).fill(1e9), A1 = new Float32Array(400).fill(-1e9);
    for (let j = 0, k = 0; j < G.m; j++) for (let i = 0; i < G.n; i++, k++) if (G.L[k] === l) { const x = G.x0 + i, z = G.z0 + j, a = x * u[0] + z * u[1], b = Math.round(-x * u[1] + z * u[0]) + 200; if (b < 0 || b > 399) continue; C[b] += 1 - iceAt(l, x, e.ice); if (a < A0[b]) A0[b] = a; if (a > A1[b]) A1[b] = a; }
    let best = 0, sum = 0, sb = 0; const S = C.map((_, b) => { let q = 0; for (let k = -12; k <= 12; k++) q += C[cl(b + k, 0, 399)]; return q / 25; }); for (const q of S) best = Math.max(best, q);
    S.forEach((q, b) => { const w = Math.pow(q / (best || 1), 14); sum += w; sb += w * (b - 200); }); const b0 = sb / (sum || 1), k = cl(Math.round(b0) + 200, 0, 399);
    let a1 = -1e9, a0 = 1e9; for (let q = -5; q <= 5; q++) { a1 = Math.max(a1, A1[cl(k + q, 0, 399)]); a0 = Math.min(a0, A0[cl(k + q, 0, 399)]); }
    const F = best, str = mono(l, e), top = depth(e, F * 1.15); return { l, b0, a0, a1, F, str: top > 1500 ? str : 0, top, w: mix(8, 13, sm(top, 1500, 5000)) };
  }
  const NX = 265, NZ = 153, CELL = 2.5; let FK = '', FF = null;
  // Fetch auf einem Gitter von 2.5 km für das ganze Gebiet; r: gerundete Windrichtung, damit das Gitter nicht jedes Bild neu entsteht
  function grid(dir, ice) { const k = dir.toFixed(1) + '|' + ice.toFixed(2); if (k === FK) return FF; FK = k; const u = dirV(dir), A = new Float32Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) A[j * NX + i] = fetch(G.x0 + i * CELL, G.z0 + j * CELL, u, ice); return FF = A; }
  const field = e => ({ e, u: dirV(e.dir), B: [line(1, e), line(2, e)] });
  const MEAN = (a, l) => 2.2 * Math.sin(a / 31 + l * 2) + 1.1 * Math.sin(a / 13 + l);                      // sanfte Wellen des Bands, km
  // Stärke eines Bands an einem Ort: 0 … 1 (quer steil begrenzt), dazu der Abstand zur Mitte
  function inBand(B, u, x, z) { const [a, b] = ab(u, x, z), c = b - B.b0 - MEAN(a, B.l), al = sm(a, B.a0 + 35, B.a0 + 150) * Math.exp(-Math.max(0, a - B.a1 - 25) / 55), q = 1 - sm(Math.abs(c) / B.w, 0.45, 1.0); return { c, al, k: B.str * al * q }; }
  // Schneefall in cm/h (Neuschnee), Wolkendicke in m
  function snow(fl, x, z) {
    const e = fl.e, F = fetch(x, z, fl.u, e.ice), land = !at(G.L, x, z), up = land ? 1 + 0.9 * sm(height(x, z), 190, 620) : 0.8; let r = 0, top = 0, c = 99, bk = 0;
    for (const B of fl.B) { if (!B.str) continue; const q = inBand(B, fl.u, x, z), R = 11.5 * Math.pow(Math.max(0, B.top - 1100) / 4000, 1.35) * q.k; if (B.l === 1) c = q.c; if (R > r) { r = R; bk = q.k; } top = Math.max(top, q.k > 0.03 ? BASE + (B.top - BASE) * Math.pow(q.k, 0.4) : 0); }
    const h = depth(e, F), side = 1 - Math.min(1, 1.5 * Math.max(...fl.B.map(B => { const q = inBand(B, fl.u, x, z); return B.str * q.al * (1 - sm(Math.abs(q.c), 24, 55)); }))), roll = 2.4 * Math.pow(Math.max(0, h - 1000) / 2000, 1.3) * mix(0.25, 1, org(e.shear)) * side;
    return { r: Math.max(r, roll) * up, top: Math.max(top, h * (side > 0.3 ? 1 : 0)), h, F, c, band: bk > 0.05 && r > roll, roll, bk };
  }
  // Urteil über die ganze Lage
  function judge(e) {
    const d = dT(e), B = line(1, e), P = { d, B, F: B.F, mono: B.str }; const p = phase(e);
    if (d < 13 || B.top < 1300) return Object.assign(P, { k: 'none', n: 'No lake-effect snow', c: 'green', why: d < 13 ? `The water is only ${Math.round(d)} °C warmer than the air at 850 hPa. It takes at least 13 °C.` : e.ice > 0.5 ? 'Ice covers the lake. The air gets too little heat and moisture.' : 'The air cannot rise high enough: the inversion is too low.' });
    if (e.shear > 60) return Object.assign(P, { k: 'flurry', n: 'Flurries only', c: 'green', why: 'The wind turns more than 60° with height and tears the bands apart.' });
    if (p === 'rain') return Object.assign(P, { k: 'rain', n: 'Lake-effect rain', c: 'blue', why: 'The air is unstable, but too warm for snow. This is common in autumn.' });
    if (B.str > 0.5) return Object.assign(P, { k: 'single', n: 'Single intense band', c: 'red', why: 'The wind blows along the lake. All the snow falls from one narrow band.' });
    if (e.shear > 30) return Object.assign(P, { k: 'weak', n: 'Weak, broken bands', c: 'amber', why: 'The wind turns 30 to 60° with height. The bands stay weak.' });
    return Object.assign(P, { k: 'multi', n: 'Many parallel bands', c: 'amber', why: 'The wind crosses the lake on a short path. Cloud streets bring lighter snow over a wide area.' });
  }
  /* ---------- Orte ---------- */
  const xy = (lo, la) => [(lo + 78.7322) * 81.5, -(la - 42.9405) * 111.2];
  const PL = { buf: ['Airport KBUF', ...xy(-78.7322, 42.9405)], city: ['Buffalo', ...xy(-78.878, 42.886)], ham: ['Hamburg', ...xy(-78.83, 42.716)], iag: ['Niagara Falls', ...xy(-79.03, 43.095)], yyz: ['Toronto CYYZ', ...xy(-79.629, 43.676)], roc: ['Rochester KROC', ...xy(-77.672, 43.119)], cle: ['Cleveland', ...xy(-81.69, 41.50)], eri: ['Erie', ...xy(-80.08, 42.13)], wat: ['Tug Hill', ...xy(-75.75, 43.75)] };
  /* ---------- Lagen ---------- */
  const E0 = { tw: 10, t8: -11, dir: 250, shear: 10, inv: 5200, ice: 0 };
  const CASES = { band: { n: 'Single band', s: 'wind along the lake', e: E0 }, rolls: { n: 'Many bands', s: 'wind across the lake', e: { tw: 7, t8: -13, dir: 325, shear: 15, inv: 3000, ice: 0 } }, mild: { n: 'Air too mild', s: 'difference 9 °C', e: { tw: 7, t8: -2, dir: 250, shear: 10, inv: 5200, ice: 0 } }, shear: { n: 'Strong shear', s: 'wind turns 70°', e: { tw: 10, t8: -11, dir: 250, shear: 70, inv: 5200, ice: 0 } }, lid: { n: 'Low inversion', s: 'lid at 4,000 ft', e: { tw: 10, t8: -11, dir: 250, shear: 10, inv: 1220, ice: 0 } }, frozen: { n: 'Frozen lake', s: 'February', e: { tw: 0, t8: -18, dir: 250, shear: 10, inv: 5200, ice: 0.98 } } };
  /* ---------- Ein Tag am Flughafen: t in Stunden, 0 = 1200 UTC; der Wind dreht, das Band wandert ---------- */
  const DIRS = [[0, 237], [1.5, 238], [4, 244.5], [8.2, 246], [9.6, 252.5], [12, 255], [14, 256]], day = t => { let i = 0; while (i < DIRS.length - 2 && t > DIRS[i + 1][0]) i++; const [a, p] = DIRS[i], [b, q] = DIRS[i + 1]; return Object.assign({}, E0, { dir: mix(p, q, sm(t, a, b)) }); };
  const FLD = {}, fday = t => { const k = Math.round(cl(t, 0, 14) * 20); return FLD[k] || (FLD[k] = field(day(k / 20))); };
  // Wetter an einem Ort zur Zeit t
  const visOf = r => r < 0.05 ? 16000 : cl(3400 * Math.pow(r + 0.12, -1.05), 200, 16000);                // Sicht in m aus dem Schneefall
  const wxC = {}, sn0 = (t, x, z) => { const k = Math.round(t * 20) + '|' + x.toFixed(1) + '|' + z.toFixed(1); return wxC[k] || (wxC[k] = snow(fday(t), x, z)); };
  function wx(t, p) {
    const q = PL[p || 'buf'], s = sn0(t, q[1], q[2]), e = day(t), g = sm(s.bk, 0.1, 0.8), T = t2m(e) - 1.4 * g; return { r: s.r, c: s.c, band: s.band, top: s.top, vis: visOf(s.r), dir: e.dir - 8, wind: 13 + 7 * g, gust: 20 + 13 * g, T, Td: T - mix(5.5, 0.9, sm(s.r, 0.1, 2)), base: s.r > 4 ? 200 : s.r > 1 ? 800 : s.r > 0.3 ? 1800 : 3500, ts: s.r > 8.2, dry: s.r < 0.12, bk: s.bk };
  }
  const HRS = 14, ST = 0.25, SUM = {}, depthAt = (p, t) => { const A = SUM[p] || (SUM[p] = (() => { const a = [0]; for (let k = 0; k < HRS / ST; k++) a.push(a[k] + wx((k + 0.5) * ST, p).r * ST * 0.86); return a; })()), u = cl(t, 0, HRS) / ST, i = Math.min(A.length - 2, u | 0); return mix(A[i], A[i + 1], u - i); };   // 0.86: der Schnee setzt sich
  /* ---------- METAR in amerikanischer Schreibweise ---------- */
  const p2 = n => String(Math.abs(Math.round(n))).padStart(2, '0'), tmp = n => (Math.round(n) < 0 ? 'M' : '') + p2(n), SMS = [[0.25, '1/4'], [0.5, '1/2'], [0.75, '3/4'], [1, '1'], [1.5, '1 1/2'], [2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6'], [8, '8'], [10, '10']];
  const sm_ = v => { const m = v / 1609.34; let r = SMS[0]; if (m < 0.2) return 'M1/4SM'; for (const q of SMS) if (m >= q[0] * 0.93) r = q; return r[1] + 'SM'; };
  const clock = t => { const m = Math.round(12 * 60 + t * 60); return p2(Math.floor(m / 60) % 24 || 0) + p2(m % 60); };
  function metar(t) {
    const w = wx(t), sn = w.dry ? '' : w.vis > 900 ? '-SHSN' : w.vis > 480 ? 'SHSN' : '+SHSN', bl = !w.dry && w.gust > 26 && w.vis < 1600 ? ' BLSN' : '', sky = w.vis < 800 ? 'VV0' + p2(w.base / 100) : w.dry ? 'FEW035' : w.r < 0.8 ? 'SCT018 BKN035CB' : 'BKN008 OVC025CB';
    return `METAR KBUF ${t < 11.99 ? 18 : 19}${clock(t)}Z ${String(Math.round(w.dir / 10) * 10).padStart(3, '0')}${p2(w.wind)}G${p2(w.gust)}KT ${sm_(w.vis)} ${w.ts ? '+TSSN' + bl : (sn + bl).trim()} ${sky} ${tmp(w.T)}/${tmp(w.Td)} A${2968 + Math.round(t)}`.replace(/ +/g, ' ');
  }
  /* ---------- Anflug auf Buffalo: vier Entscheidungen. Punkte [x, z] km, Höhe ft über Meer; das Wetter läuft mit ---------- */
  const RW = { len: 2691, w: 46, el: 721 * FT };                                                         // Piste 05/23, Schwellen aus OurAirports: rechtweisend 224°, missweisend rund 234°
  RW.t23 = xy(-78.718808, 42.94864); RW.t05 = xy(-78.741699, 42.931198); { const dx = RW.t05[0] - RW.t23[0], dz = RW.t05[1] - RW.t23[1], L = Math.hypot(dx, dz); RW.u = [dx / L, dz / L]; RW.c = [(RW.t05[0] + RW.t23[0]) / 2, (RW.t05[1] + RW.t23[1]) / 2]; RW.hdg = (Math.atan2(dx, -dz) / D + 360) % 360; }
  const fin = k => [RW.t23[0] - RW.u[0] * k, RW.t23[1] - RW.u[1] * k], gs = k => 721 + 50 + k * 1000 * Math.tan(3 * D) / FT, TDZ = [RW.t23[0] + RW.u[0] * 0.35, RW.t23[1] + RW.u[1] * 0.35];
  const HOLD = [[26, -40], [16, -48], [4, -46], [2, -36], [14, -31]], S0 = [-46, -48, 8000], S1 = [-6, -46, 6600], F20 = fin(20), F14 = fin(14);
  const WAYS = {
    go: { n: 'Land now', s: 'the band is on the airport', t0: 8.1, dt: 0.3, ok: false, why: 'You enter the snow on final. Lights are hidden at minimums, so you have to go around in icing and gusts, with less fuel than before.', P: [S0, S1, [...F20, 4300], [...F14, 3300], [...fin(8), gs(8)], [...fin(3), gs(3)], [...fin(1.15), 930], [...fin(-1.5), 1500], [...fin(-6), 3200], [-14, 1, 4500], [-22, -16, 5000]] },
    hold: { n: 'Hold in the clear', s: 'north of the band', t0: 8.1, dt: 1.6, ok: true, why: 'The forecast wind veers and pushes the band south. You wait in clear air with enough fuel, the ploughs clear the runway, then you land. Without that forecast and the fuel, divert.', P: [S0, S1, [3, -37, 6300], [...HOLD[4], 6000], [...HOLD[0], 6000], [...HOLD[1], 6000], [...HOLD[2], 6000], [...HOLD[3], 6000], [...HOLD[4], 6000], [...HOLD[0], 6000], [...HOLD[1], 6000], [...HOLD[2], 6000], [...HOLD[3], 5600], [22, -26, 4800], [...F14, 3300], [...fin(8), gs(8)], [...fin(3), gs(3)], [...fin(0.4), gs(0.4)], [...TDZ, 742]] },
    yyz: { n: 'Divert to Toronto', s: 'beside the band', t0: 8.1, dt: 0.6, ok: true, why: 'Toronto lies upwind and beside the band. The air reaches it over land, so it stays clear.', P: [S0, S1, [4, -54, 6600], [-6, -64, 6200], [-26, -78, 5000], [-46, -92, 3400], [-62, -91, 1800], [...PL.yyz.slice(1), 600]] },
    roc: { n: 'Divert to Rochester', s: 'downwind of Buffalo', t0: 8.1, dt: 0.9, ok: false, why: 'Rochester is close, but it lies downwind. The end of the band reaches this side of the lakes. Always check where the wind carries the snow before you choose an alternate.', P: [S0, S1, [26, -42, 6000], [52, -40, 5200], [74, -38, 4000], [94, -36, 3000], [98, -26, 1900], [92, -21, 1100], [...PL.roc.slice(1), 600]] },
  };
  for (const k in WAYS) { const P = WAYS[k].P, L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); WAYS[k].L = L; }
  const cr = (a, b, c, d, u, da, db, dc) => { const m1 = db ? ((b - a) / Math.max(da, 1e-3) * db + (c - b)) / (1 + db / Math.max(da, 1e-3)) : 0, m2 = ((d - c) / Math.max(dc, 1e-3) * db + (c - b)) / (1 + db / Math.max(dc, 1e-3)), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * b + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * c + (u3 - u2) * m2; };
  function fly(k, p) {                                                                                   // p = 0 … 1
    const w = WAYS[k], { P, L } = w, s = cl(p, 0, 1) * L[L.length - 1], f = q => { let i = 0; while (i < L.length - 2 && q > L[i + 1]) i++; const h = L[i + 1] - L[i], u = (q - L[i]) / h, A = P[Math.max(0, i - 1)], B = P[i], C = P[i + 1], E = P[Math.min(P.length - 1, i + 2)], da = i ? L[i] - L[i - 1] : h, dc = i < L.length - 2 ? L[i + 2] - L[i + 1] : h; return [cr(A[0], B[0], C[0], E[0], u, da, h, dc), cr(A[1], B[1], C[1], E[1], u, da, h, dc), mix(B[2], C[2], u)]; };
    const q = f(s), T = L[L.length - 1], a = f(Math.max(0, s - 0.15)), b = f(Math.min(T, s + 0.15)), t = w.t0 + w.dt * sm(p, 0.05, k === 'hold' ? 0.72 : 1), W = sn0(Math.round(t * 20) / 20, Math.round(q[0]), Math.round(q[1])), y = q[2] * FT, top = LAKE + W.top, inC = y < top && y > LAKE + BASE && (W.bk > 0.12 || W.roll > 0.45 && W.c > 90), r = y < top ? W.r : 0;
    return { x: q[0], z: q[1], y, ft: q[2], hd: Math.atan2(b[0] - a[0], -(b[1] - a[1])), pit: Math.atan2((b[2] - a[2]) * FT / 1000, Math.hypot(b[0] - a[0], b[1] - a[1])), t, r, vis: inC ? Math.min(300, visOf(r)) : visOf(r), ice: inC ? W.bk > 0.5 ? 3 : 2 : r > 2 ? 1 : 0, tb: inC || r > 3 ? cl(0.2 + r / 16, 0, 0.9) : 0.08, bk: W.bk, inC };
  }
  const worst = k => { let v = 1e5, ice = 0, r = 0; for (let p = 0; p <= 1.0001; p += 0.01) { const q = fly(k, p); v = Math.min(v, q.vis); ice = Math.max(ice, q.ice); r = Math.max(r, q.r); } return { v, ice, r, end: fly(k, 1) }; };
  /* ---------- Übungsfragen ---------- */
  const f0 = n => Math.round(n), dg = n => (n < 0 ? '−' : '') + Math.abs(n) + ' °C', d3 = n => String(n).padStart(3, '0') + '°';
  function question(R) {
    const pick = a => a[Math.floor(R() * a.length)], ri = (a, b) => a + Math.floor(R() * (b - a + 1)), mk = (q, good, wrong, why, v) => { const a = [good, ...wrong]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return { q, a, c: a.indexOf(good), why, v }; };
    const k = ri(0, 9);
    if (k === 0) { const tw = ri(2, 12); let d = ri(8, 24); if (d === 12 || d === 13) d = 14; const y = d >= 13, t = tw - d; return mk(`The lake is at ${dg(tw)}, the air at 850 hPa at ${dg(t)}. Is the difference enough for lake-effect snow?`, y ? `Yes, ${d} °C is more than 13 °C` : `No, ${d} °C is less than 13 °C`, y ? [`No, it takes at least ${d + 5} °C`, 'No, the lake must be frozen', 'Only if the wind is calm'] : ['Yes, any difference is enough', `Yes, it takes only ${d - 3} °C`, 'Yes, if there is a low inversion'], `${tw} − (${t}) = ${d} °C. The rule of thumb is at least 13 °C between the water and 850 hPa.`, { e: { tw, t8: t }, view: 'lake' }); }
    if (k === 1) { const d = pick([240, 245, 250, 255]); return mk(`Cold air crosses Lake Erie. The wind is ${d3(d)}, the same at all levels. What do you expect?`, 'One intense band along the lake', ['Many weak bands across the lake', 'Clear sky over the whole lake', 'Freezing fog without wind'], 'Lake Erie lies from west-south-west to east-north-east. This wind follows its long axis, so the fetch is longest.', { e: { dir: d }, view: 'sat' }); }
    if (k === 2) { const d = pick([310, 320, 330, 340]); return mk(`Cold air crosses Lake Erie. The wind is ${d3(d)}, the same at all levels. What do you expect?`, 'Many parallel bands with lighter snow', ['One intense band along the lake', 'No cloud at all', 'A band only north of the lake'], 'The wind crosses the lake on the short side. Cloud streets form in line with the wind.', { e: { tw: 7, t8: -13, dir: d, inv: 3000 }, view: 'sat' }); }
    if (k === 3) { const s = pick([10, 20, 45, 50, 70, 80]); return mk(`The wind turns by ${s}° between the surface and 700 hPa. Everything else is right for snow. What happens?`, s < 30 ? 'Strong, well-organised bands' : s < 60 ? 'Only weak bands' : 'Flurries only', ['Strong, well-organised bands', 'Only weak bands', 'Flurries only', 'The lake freezes at once'].filter(x => x !== (s < 30 ? 'Strong, well-organised bands' : s < 60 ? 'Only weak bands' : 'Flurries only')), 'Below 30° the bands are strong, from 30° to 60° weak, above 60° only flurries remain.', { e: { shear: s }, view: 'sat' }); }
    if (k === 4) { const t = pick([1, 2, 6, 7, 8, 12.5, 13.5]), w = wx(t), g = w.vis < 1000 ? 'Inside the band' : w.dry ? 'In clear air beside the band' : 'In light snow near the edge'; return mk(`Where is the airport? <code>${metar(t)}</code>`, g, ['Inside the band', 'In clear air beside the band', 'In light snow near the edge', 'On the frozen lake'].filter(x => x !== g), `The visibility is ${sm_(w.vis).replace('M1/4SM', 'less than 1/4 SM').replace('SM', ' SM').replace('  ', ' ')}. The edge of a band is sharp: a few miles change everything.`, { t, view: 'map' }); }
    if (k === 5) { const ice = ri(0, 1), m = ice ? 'February, the lake is almost fully frozen' : 'November, the lake is open and still warm'; return mk(`${m}. Very cold air arrives from the west-south-west. What do you expect in Buffalo?`, ice ? 'Little lake-effect snow' : 'Heavy lake-effect snow is possible', [ice ? 'Heavy lake-effect snow as in November' : 'Little lake-effect snow', 'Warm rain', 'A sea breeze'], ice ? 'Ice cuts off heat and moisture.' : 'Early in winter the water is warm and open, so the difference to the air is largest.', { e: ice ? CASES.frozen.e : E0, view: 'lake' }); }
    if (k === 6) { const f = pick([3000, 4000, 9000, 15000]), lo = f < 5000; return mk(`The inversion lies ${fmtN(f)} ft above the lake. What does that mean for the snow?`, lo ? 'Shallow cloud at most, little snow' : 'Deep cloud, heavy snow is possible', [lo ? 'Deep cloud, heavy snow is possible' : 'Shallow cloud at most, little snow', 'The inversion has no effect', 'The snow falls upwards'].slice(0, 3), 'The inversion is a lid. The higher it is, the deeper the convection.', { e: { inv: f * FT }, view: 'cut' }); }
    if (k === 7) { const d = pick([240, 262]); return mk(`The wind is 250° and the band lies over Buffalo. The wind changes to ${d3(d)}. Where does the band go?`, d < 250 ? 'North' : 'South', [d < 250 ? 'South' : 'North', 'It stays where it is', 'It moves west against the wind'], d < 250 ? 'A backing wind blows more from the south and carries the band north.' : 'A veering wind blows more from the west and pushes the band south.', { e: { dir: d }, view: 'shore' }); }
    if (k === 8) return mk('Your destination lies under a single lake-effect band. Which alternate is best?', 'An airport beside the band, upwind of the lake', ['An airport 40 NM downwind under the same band', 'The next airport on the lee shore', 'Any airport, the snow is the same everywhere'], 'Bands are narrow. Beside them the weather is often good, below them it is bad for a long way.', { rt: 'yyz', view: 'map' });
    const h = ri(2, 6), r = pick([5, 8, 10]); return mk(`Snow falls at ${r} cm per hour for ${h} hours. How much new snow lies on an uncleared runway?`, `About ${r * h} cm`, [`About ${r + h} cm`, `About ${r * h * 3} cm`, `About ${f0(r * h / 4)} cm`], `${r} × ${h} = ${r * h} cm. Ploughs often cannot keep up with a strong band.`, { t: 8, view: 'field' });
  }
  const fmtN = n => Math.round(n).toLocaleString('en-US');
  return { cl, sm, mix, D, FT, rng, load, at, height, iceAt, dirV, ab, xz, fetch, dT, org, depth, BASE, LAKE, t2m, phase, mono, line, grid, NX, NZ, CELL, field, MEAN, inBand, snow, judge, PL, E0, CASES, day, fday, wx, visOf, depthAt, HRS, metar, clock, RW, WAYS, fly, worst, question, xy, AXIS, NAMES, get G() { return G; } };
})();
