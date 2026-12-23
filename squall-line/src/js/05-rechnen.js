// Rechenkern der Böenlinie (Squall Line): Lebenslauf, Form, Radarecho, Wetter am Platz mit METAR, Umgehungsrouten, Übungsfragen.
// Läuft im Browser und mit node (squall-line/src/pruefen.js). Längen in m, Höhen über Meer. s = Abstand hinter der Böenfront (vorne negativ), z = entlang der Linie (+z = Süden).
const SQ = (() => {
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
  const FT = 0.3048, GND = 425, NM = 1852, KT = 0.514444, BASE = 1350, HALF = 95000, U = 40 * KT;                          // U: Zuggeschwindigkeit 40 kt
  // Punkte [x, y] geglättet verbinden
  const kurve = P => x => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return mix(P[i - 1][1], P[i][1], sm(x, P[i - 1][0], P[i][0])); return P[P.length - 1][1]; };

  /* ---------- Lebenslauf: h = Stunden seit den ersten Zellen ---------- */
  const STAGES = [['cells', 0.4, 'Separate cells'], ['line', 3, 'Mature line'], ['bow', 5, 'Bow echo'], ['decay', 7.8, 'Decaying line']];
  const LK = {
    mx: kurve([[0.8, 0], [2.4, 1]]), H: kurve([[0, 0.74], [2, 1], [5.4, 1], [8, 0.5]]), st: kurve([[0.4, 0.12], [2, 0.5], [3.6, 1], [8, 0.95]]),
    bow: kurve([[3.2, 0], [5, 27000], [6.4, 24000], [8, 16000]]), lead: kurve([[5.4, 0], [8, 15000]]), arc: kurve([[0.8, 0], [2.4, 1], [8, 0.9]]), rain: kurve([[0, 0.8], [2, 1], [5.4, 1], [8, 0.4]]),
  };
  const life = h => { const o = { h }; for (const k in LK) o[k] = LK[k](h); return o; };
  const stage = h => h < 1.6 ? 'cells' : h < 4.1 ? 'line' : h < 6.4 ? 'bow' : 'decay';
  // Windscherung in den untersten km gegen den Kaltluftsee: Neigung des Aufwinds (m Versatz nach hinten auf 10 km Höhe)
  const SHEAR = { weak: { n: 'Weak shear', tilt: 13000, d: 'Cold pool wins: updraught leans back and weakens' }, bal: { n: 'In balance', tilt: 3000, d: 'Upright updraught: long-lived line' }, strong: { n: 'Very strong shear', tilt: -8000, d: 'Shear wins: updraught leans forward, rain falls into the inflow' } };
  // Lage der Böenfront: x über der Mitte der Linie, je nach Stelle entlang der Linie (dieselbe Formel steht im Schattierer)
  const front = (z, bow) => (bow || 0) * Math.exp(-Math.pow((z - 4000) / 36000, 2)) - 7000 * Math.pow(z / HALF, 2) + 900 * Math.sin(z / 9100) + 500 * Math.sin(z / 3700 + 1);

  /* ---------- Höhenkarte der Türme: einzelne Zellen und geschlossene Linie ---------- */
  const MU0 = -12000, MUW = 40000, MVW = 220000, TOW = 4500, GAP = [26000, 9500];                                            // TOW: Türme beginnen hinter der Front; GAP: schwache Stelle (Mitte, halbe Breite)
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const CELLS = [[-82000, 4000, 1], [-60000, 9500, 0.9], [-39000, 2500, 1.04], [-17000, 7500, 0.95], [6000, 3000, 1.03], [47000, 5000, 1], [70000, 9000, 0.86], [87000, 4500, 0.78]];
  function domes(k) {
    const r = rng(k ? 91 : 55), D = [];
    if (!k) { for (const [z, u, f] of CELLS) { D.push([u, z, 3000 * f, 9600 * f]); for (let i = 0; i < 15; i++) { const a = r() * 6.283, q = Math.sqrt(r()); D.push([u + Math.cos(a) * q * 3500, z + Math.sin(a) * q * 3700, 900 + 800 * r(), 9200 * f * (1 - 0.42 * q * q * q) * (0.75 + 0.25 * r())]); } for (let i = 0; i < 5; i++) D.push([u - 2500 - 2600 * r(), z + (r() - 0.5) * 6000, 700 + 500 * r(), 1500 + 3000 * r()]); } return D; }
    const wo = z => Math.sin(z / 1750 + 2.2 * Math.sin(z / 15000)), loch = z => sm(Math.abs(z - GAP[0]), GAP[1] * 0.55, GAP[1] * 1.15);
    for (let z = -92000; z <= 92000; z += 2300) {                                                                          // geschlossene Reihe; Höhe schwankt in Wellen von etwa 15 km: Zellen in verschiedenem Alter
      const f = mix(0.40, (0.76 + 0.24 * wo(z)) * (0.94 + 0.12 * r()) * mix(0.72, 1, sm(HALF - Math.abs(z), 0, 16000)), loch(z)), u = 6100 - 1300 * wo(z) + 1500 * Math.sin(z / 5300) + 1200 * (r() - 0.5);
      D.push([u, z + 900 * (r() - 0.5), 2700 + 900 * r(), 10100 * f]);
      if (wo(z) > 0.72 && f > 0.75) D.push([u + 300, z, 2500 + 500 * r(), 12300 * mix(1, f, 0.8)]);                                   // überschiessende Gipfel
      for (let i = 0; i < 4; i++) D.push([u + (r() - 0.35) * 6500, z + (r() - 0.5) * 3600, 800 + 850 * r(), 9600 * f * (0.62 + 0.36 * r())]);
      if (r() < 0.75) D.push([2100 + 1500 * r(), z + (r() - 0.5) * 2600, 1200 + 700 * r(), (3600 + 4200 * r()) * f]);                                          // mittlere Türme davor
      for (let i = 0; i < 2; i++) D.push([-400 + 2300 * r(), z + (r() - 0.5) * 2600, 650 + 550 * r(), (1300 + 3600 * r() * r()) * mix(0.7, 1, loch(z))]);        // junge Türme über der Böenfront
    }
    return D;
  }
  let MAP = null, MN = [400, 2200];
  function hoehe(k) {
    const [n, m] = MN, H = new Float32Array(n * m).fill(-4000), px = MUW / n, pz = MVW / m, OUT = 4000;
    for (const [u, z, R, h] of domes(k)) { const i0 = Math.max(0, Math.ceil((u - R - OUT - MU0) / px)), i1 = Math.min(n - 1, Math.floor((u + R + OUT - MU0) / px)), j0 = Math.max(0, Math.ceil((z - R - OUT + MVW / 2) / pz)), j1 = Math.min(m - 1, Math.floor((z + R + OUT + MVW / 2) / pz));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot((i + 0.5) * px + MU0 - u, (j + 0.5) * pz - MVW / 2 - z), v = d < R ? h * Math.pow(1 - Math.pow(d / R, 2.6), 0.62) : R - d; if (v > H[j * n + i]) H[j * n + i] = v; } }
    for (let q = 0; q < 6; q++) { const c = H.slice(); for (let j = 1; j < m - 1; j++) for (let i = 1; i < n - 1; i++) { const p = j * n + i; H[p] = (c[p] * 4 + (c[p - 1] + c[p + 1] + c[p - n] + c[p + n]) * 2 + c[p - n - 1] + c[p - n + 1] + c[p + n - 1] + c[p + n + 1]) / 16; } }
    return H;
  }
  function map(n) { if (!MAP) { if (n) MN = n; MAP = { n: MN[0], m: MN[1], a: hoehe(0), b: hoehe(1) }; } return MAP; }
  function tower(u, z, mx) { const M = map(), x = (u - MU0) / MUW * M.n - 0.5, y = (z + MVW / 2) / MVW * M.m - 0.5, i = Math.floor(x), j = Math.floor(y); if (i < 0 || j < 0 || i > M.n - 2 || j > M.m - 2) return -4000; const a = x - i, b = y - j, p = j * M.n + i, f = H => (H[p] * (1 - a) + H[p + 1] * a) * (1 - b) + (H[p + M.n] * (1 - a) + H[p + M.n + 1] * a) * b; return mix(f(M.a), f(M.b), mx); }

  /* ---------- Radarecho in dBZ an einer Stelle: s, z, y; L = life(h) ---------- */
  const WID = L => 100000 * L.st, ende = z => sm(97000 - Math.abs(z), -2000, 9000);
  function dbz(s, z, y, L, tilt) {
    const u = s - TOW - L.lead - (tilt === undefined ? 3000 : tilt) * (y - BASE) / 10000, h = tower(u, z, L.mx) * L.H; let d = 0;
    const rel = h - Math.max(0, y - BASE); if (rel > -800 && h > 0) d = mix(18, 57, sm(h, 2500, 9500)) * sm(rel, -800, 1800) * (1 - 0.55 * sm(y, 6500, 13000));
    const W = WID(L), g = (s - TOW - L.lead - 9000) / W, e = ende(z) * L.st, pr = mix(sm(tower(6000, z, 0), 0, 3000), 1, L.mx);                   // Schichtregen hinter der Linie, davor die Übergangszone
    if (g > 0 && g < 1) { const q = sm(g, 0.02, 0.24) * (1 - sm(g, 0.62, 0.9)), b = 15 + 14 * q, v = y > 3950 ? b - (y - 3950) / 6000 * 22 : y > 3350 ? b + 9 * q : b; d = Math.max(d, v * e * pr * sm(0.95 - g, 0, 0.1)); }
    return d;
  }
  // Stärkstes Echo in der Säule bis 9 km
  function column(s, z, L) { let d = 0; for (const y of [900, 2500, 5500, 8000]) d = Math.max(d, dbz(s, z, y, L)); return d; }
  const COL = d => d < 18 ? null : d < 30 ? '#19b24b' : d < 40 ? '#f2d322' : d < 50 ? '#e5342b' : '#d63ad6';                // Farben des Bordradars
  const LVL = d => d < 18 ? 'none' : d < 30 ? 'light' : d < 40 ? 'moderate' : d < 50 ? 'heavy' : 'intense';
  const TOP = L => BASE + 10400 * L.H;

  /* ---------- Durchzug am Platz: t = Minuten nach der Böenfront ---------- */
  const T0 = 10 * 60 + 43, at = t => t * 60 * U;                                                                           // Front um 1043 UTC
  const PK = {
    dir: kurve([[-50, 200], [-8, 170], [-0.6, 180], [0.8, 285], [20, 275], [60, 260], [74, 200], [82, 120], [96, 130], [110, 210]]),
    mean: kurve([[-50, 8], [-10, 7], [-1, 10], [1, 42], [5, 38], [14, 24], [30, 14], [62, 8], [82, 14], [100, 7]]),
    gust: kurve([[-50, 11], [-10, 10], [-1, 15], [1, 60], [5, 57], [14, 38], [30, 20], [62, 11], [82, 21], [100, 10]]),
    T: kurve([[-50, 28.4], [-3, 29.2], [0, 28], [5, 20], [14, 17.6], [60, 17], [110, 18.4]]), Td: kurve([[-50, 19], [0, 19.2], [6, 17], [60, 16.4], [110, 16.6]]),
    q: kurve([[-50, 1008.6], [-4, 1007.4], [0, 1008.4], [5, 1012], [13, 1013], [30, 1011.6], [60, 1009.6], [82, 1006.2], [100, 1008.4], [110, 1009.2]]),
    vis: kurve([[-50, 20000], [1.5, 15000], [4.5, 2200], [7, 1200], [11, 1500], [18, 4500], [26, 7000], [36, 4800], [60, 5500], [74, 9000], [84, 15000]]),
  };
  const PHASES = [['ahead', -1e9, 'Ahead of the line'], ['gust', -0.6, 'Gust front'], ['core', 3.4, 'Heavy rain and hail'], ['trans', 13.5, 'Transition zone'], ['strat', 26, 'Stratiform rain'], ['wake', 76, 'Wake low'], ['after', 94, 'Behind the system']];
  const phase = t => PHASES.reduce((a, p) => t >= p[1] ? p : a);
  function wx(t) { const o = { t, s: at(t), ph: phase(t)[0], phN: phase(t)[2] }; for (const k in PK) o[k] = PK[k](t); o.now = o.mean + (o.gust - o.mean) * (0.5 * Math.sin(t * 9) + 0.3 * Math.sin(t * 21 + 1) + 0.2 * Math.sin(t * 4 + 2)); return o; }
  const p2 = n => String(Math.round(n)).padStart(2, '0'), p3 = n => String(Math.round(n)).padStart(3, '0'), clock = t => { const m = Math.round(T0 + t); return p2(Math.floor(m / 60) % 24) + p2(m % 60); };
  const visG = v => v >= 10000 ? 9999 : v < 800 ? Math.floor(v / 50) * 50 : v < 5000 ? Math.floor(v / 100) * 100 : Math.floor(v / 1000) * 1000;
  function metar(t, kind) {
    const w = wx(t), v = visG(w.vis), g = w.gust - w.mean >= 9.5 ? 'G' + p2(w.gust) : '', d = Math.round(w.dir / 10) * 10 || 360, o = [kind || 'METAR', 'LXXX', '23' + clock(t) + 'Z', p3(d) + p2(w.mean) + g + 'KT', String(v).padStart(4, '0')], ph = w.ph;
    if (t < -25) o.push('SCT050', 'FEW060CB'); else if (t < -12) o.push('VCTS', 'SCT045', 'FEW050CB'); else if (ph === 'ahead') o.push('TS', 'SCT035CB', 'BKN080'); else if (ph === 'gust') o.push('TS', 'SQ', 'SCT010', 'BKN025CB'); else if (ph === 'core') o.push('+TSRAGR', 'SQ', 'BKN010', 'BKN025CB'); else if (ph === 'trans') o.push('-TSRA', 'BKN030CB', 'OVC080'); else if (ph === 'strat') o.push(t > 40 ? 'RA' : 'TSRA', t > 40 ? 'SCT040' : 'SCT030CB', 'OVC090'); else if (ph === 'wake') o.push('-RA', 'BKN120'); else o.push('SCT200');
    o.push(p2(w.T) + '/' + p2(w.Td), 'Q' + Math.floor(w.q)); if (t > 40 && t < 76) o.push('RETS'); return o.join(' ');
  }
  const REPORTS = [[-43, 'METAR', 'Routine report'], [-23, 'SPECI', 'Thunderstorm in the vicinity'], [-11, 'SPECI', 'Thunder heard at the airfield'], [1, 'SPECI', 'Squall: wind shift and 60 kt gusts'], [5, 'SPECI', 'Heavy rain and hail'], [7, 'METAR', 'Routine report'], [17, 'SPECI', 'Rain eases, visibility better'], [37, 'METAR', 'Routine report'], [67, 'METAR', 'Routine report'], [84, 'SPECI', 'Rain almost over, wind backs'], [97, 'METAR', 'Routine report']].map(([t, k, why]) => ({ t, k, why, txt: metar(t, k) }));
  // SQ im METAR: Anstieg um mindestens 16 kt, danach 22 kt oder mehr, mindestens eine Minute lang
  const isSquall = (a, b, min) => b - a >= 16 && b >= 22 && min >= 1;

  /* ---------- Umgehen: Flug von Osten nach Westen (−x), Linie steht; Punkte [km vor der Mitte der Linie, km entlang der Linie] ---------- */
  const Q = 28, HN = -(HALF / 1000);
  const ROUTES = {
    direct: { n: 'Straight through', p: [[190, -Q], [-190, -Q]], alt: [35000, 35000], ok: 0, why: 'You cross the convective line: severe turbulence, hail, icing and lightning. No crew does this on purpose.' },
    gap: { n: 'Through the gap', p: [[190, -Q], [110, -Q], [40, 26], [-40, 26], [-110, -Q], [-190, -Q]], alt: [35000, 35000], ok: 0, why: 'The gap is only about 10 NM wide. Between two intense echoes you need at least 40 NM, and a gap can close within minutes.' },
    over: { n: 'Climb over the top', p: [[190, -Q], [-190, -Q]], alt: [35000, 39000], ok: 0, why: 'At FL 390 the A321neo is at its ceiling. The tops are at about the same height, and overshooting tops grow faster than you climb.' },
    under: { n: 'Descend below the cloud', p: [[190, -Q], [-190, -Q]], alt: [20000, 3500], ok: 0, why: 'Below the base you meet the gust front, downbursts, hail and heavy rain close to the ground. Never fly under a thunderstorm.' },
    corner: { n: 'Cut the corner', p: [[190, -Q], [130, -Q], [35, HN - 14], [-60, HN - 14], [-150, -Q], [-190, -Q]], alt: [35000, 35000], ok: 0, why: 'You pass the end cell by only a few miles. Hail and severe turbulence reach up to 20 NM beyond a severe storm.' },
    end: { n: 'Round the end', p: [[190, -Q], [150, -Q], [45, HN - 52], [-70, HN - 52], [-170, -Q], [-190, -Q]], alt: [35000, 35000], ok: 1, why: 'You stay more than 20 NM from every strong echo. It costs some miles, so ask for the turn early.' },
    wait: { n: 'Hold and divert', p: [[190, -Q], [90, -Q], [68, -Q + 8], [68, 4], [84, 14], [104, 4], [104, -Q + 8], [84, -Q], [68, -Q + 8], [68, 4], [84, 14], [190, 50]], alt: [35000, 35000], ok: 1, why: 'Without the fuel to go round, stay well ahead of the line. It moves towards you at 40 kt, so decide early on the alternate.' },
  };
  const PATH = {};
  // Weg mit runden Ecken, gleichmässig abgetastet: x, z in m (z ab Mitte der Linie)
  function path(k) {
    if (PATH[k]) return PATH[k]; const P = ROUTES[k].p.map(q => [q[0] * 1000, q[1] * 1000]), R = []; let o = [P[0]];
    for (let i = 1; i < P.length - 1; i++) { const a = P[i - 1], b = P[i], c = P[i + 1], la = Math.hypot(b[0] - a[0], b[1] - a[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), r = Math.min(22000, la * 0.48, lc * 0.48), A = [b[0] + (a[0] - b[0]) * r / la, b[1] + (a[1] - b[1]) * r / la], C = [b[0] + (c[0] - b[0]) * r / lc, b[1] + (c[1] - b[1]) * r / lc]; for (let u = 0; u <= 1.001; u += 0.1) o.push([0, 1].map(q => (1 - u) * (1 - u) * A[q] + 2 * u * (1 - u) * b[q] + u * u * C[q])); } o.push(P[P.length - 1]);
    let L = 0; const S = [0]; for (let i = 1; i < o.length; i++) { L += Math.hypot(o[i][0] - o[i - 1][0], o[i][1] - o[i - 1][1]); S.push(L); } let j = 1;
    for (let i = 0; i <= 400; i++) { const w = L * i / 400; while (j < o.length - 1 && S[j] < w) j++; const u = (w - S[j - 1]) / Math.max(1e-6, S[j] - S[j - 1]); R.push([mix(o[j - 1][0], o[j][0], u), mix(o[j - 1][1], o[j][1], u)]); } return PATH[k] = { P: R, L };
  }
  function fly(k, u) {
    const q = path(k), w = cl(u, 0, 1) * 400, i = Math.min(399, Math.floor(w)), a = q.P[i], b = q.P[i + 1], c = q.P[Math.max(0, i - 6)], d = q.P[Math.min(400, i + 7)], f = w - i, r = ROUTES[k], A = r.alt, y = (k === 'under' ? mix(A[0], A[1], sm(u, 0.02, 0.32)) : mix(A[0], A[1], sm(u, 0.05, 0.4))) * FT;
    return { x: mix(a[0], b[0], f), z: mix(a[1], b[1], f), y, hd: Math.atan2(d[1] - c[1], d[0] - c[0]) };
  }
  const extra = k => k === 'wait' ? 0 : Math.max(0, (path(k).L - 380000) / NM);
  // Raster der starken Echos (ab 40 dBZ) für den Abstand
  const ST = {}; function strong(h) { const key = h.toFixed(1); if (ST[key]) return ST[key]; const L = life(h), O = []; for (let z = -96000; z <= 96000; z += 2000) for (let s = 0; s <= 36000; s += 2000) if (column(s, z, L) >= 40) O.push([front(z, L.bow) - s, z]); return ST[key] = O; }
  const dist = (x, z, h) => { let m = 1e12; for (const o of strong(h)) { const d = (o[0] - x) ** 2 + (o[1] - z) ** 2; if (d < m) m = d; } return Math.sqrt(m) / NM; };
  const isa = m => Math.max(-56.5, 15 - 0.0065 * m) + 8;
  // Umgebung des Flugzeugs: x, z ab Mitte der Linie
  function env(x, z, y, h) {
    const L = life(h), s = front(z, L.bow) - x, d = dbz(s, z, y, L), D = dist(x, z, h), low = y < 3000, T = isa(y); let tb = 0.75 * sm(22 - D, 0, 20) * (low ? 1.2 : 1); if (D < 1.2) tb = 1; if (low && s > 0 && s < 12000 && Math.abs(z) < 97000) tb = 1;
    const cloud = d > 12 || (s > -40000 * L.st && s < WID(L) && y > 5000 && y < 11300 && Math.abs(z) < 98000), hail = D < 1.5 ? 3 : D < 10 ? 2 : D < 20 ? 1 : 0, ice = !cloud || T > 0 ? 0 : T > -20 ? 3 : T > -40 && d > 35 ? 2 : d > 40 ? 1 : 0; return { s, d, D, tb: cl(tb, 0, 1), cloud, hail, ice, T };
  }
  const HAIL = ['none', 'possible', 'likely', 'severe'], TURB = b => b < 0.08 ? 'none' : b < 0.3 ? 'light' : b < 0.7 ? 'moderate' : 'severe';
  function judge(k, h) { let m = 1e9, t = 0; for (let i = 0; i <= 100; i++) { const q = fly(k, i / 100), e = env(q.x, q.z, q.y, h); m = Math.min(m, e.D); t = Math.max(t, e.tb); } return { min: m, tb: t, extra: extra(k) }; }

  /* ---------- SIGMET Wort für Wort ---------- */
  const SIGMET = [['LSAS SIGMET 3', 'Third SIGMET of the day for the area LSAS (Switzerland)'], ['VALID 231030/231430', 'Valid on the 23rd from 1030 to 1430 UTC, 4 hours at most'], ['LSZH–', 'Issued by the meteorological watch office in Zürich'], ['LSAS SWITZERLAND FIR', 'The flight information region'], ['SQL TSGR', 'Squall line: thunderstorms along a line with little or no space between the clouds, with hail'], ['OBS AT 1025Z', 'Observed at 1025 UTC'], ['WI 20KM OF LINE N4800 E00720 – N4640 E00700', 'Area: within 20 km of this line'], ['TOP FL420', 'Cloud tops at flight level 420'], ['MOV E 40KT', 'Moving east at 40 kt'], ['INTSF', 'Becoming stronger (WKN: weaker, NC: no change)']];

  /* ---------- Übungsfragen: jede Funktion liefert Frage, vier Antworten (erste richtig), Begründung und Bild ---------- */
  const FACTS = [
    { q: 'Which flow feeds the updraught of a squall line?', a: ['Warm, moist air from ahead of the line', 'The rear inflow jet', 'The cold pool', 'Dry air from the stratosphere'], why: 'The gust front lifts the warm air ahead like a wedge.', v: ['line', 'side', 3] },
    { q: 'What pushes the bow of a bow echo forward?', a: ['The rear inflow jet', 'The warm inflow', 'The anvil', 'The wake low'], why: 'The jet descends to the ground behind the bow. The strongest gusts are at its apex.', v: ['line', 'above', 5] },
    { q: 'What lies directly behind the convective line?', a: ['The transition zone with weak echoes', 'The warm sector', 'The shelf cloud', 'Clear sky'], why: 'Then the wide stratiform rain follows. Weak echo here does not mean that the storm is over.', v: ['line', 'side', 3] },
    { q: 'Where does the shelf cloud sit?', a: ['Above the gust front, at the leading edge', 'Behind the stratiform rain', 'On top of the anvil', 'Under the wake low'], why: 'Warm air is lifted over the cold outflow and condenses.', v: ['line', 'low', 3] },
    { q: 'The gust front runs far ahead of the line. What does this tell you?', a: ['The line is weakening', 'The line is becoming stronger', 'A new cold front has formed', 'The tops are rising'], why: 'The cold air cuts the storms off from their warm inflow. New cells can still form along it.', v: ['line', 'front', 7.8] },
    { q: 'On the ground the pressure jumps up by several hPa. What has arrived?', a: ['The cold outflow: a mesohigh', 'The wake low', 'The warm front', 'The anvil'], why: 'Cold air is heavier, so pressure rises with the gust front.', v: ['passage', 'ground', 4] },
  ];
  const mixA = (a, r) => { const o = a.map((x, i) => [x, i === 0]); for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { a: o.map(x => x[0]), c: o.findIndex(x => x[1]) }; };
  const GEN = [
    r => { const L = [[-40, 'ahead'], [-20, 'ahead'], [1, 'gust'], [5, 'core'], [8, 'core'], [18, 'trans'], [45, 'strat'], [60, 'strat'], [84, 'wake']], [t, p] = L[Math.floor(r() * L.length)], N = Object.fromEntries(PHASES.map(x => [x[0], x[2]])), o = Object.keys(N).filter(k => k !== p && k !== 'after' && !(p === 'gust' && k === 'core') && !(p === 'core' && k === 'gust')).sort(() => r() - 0.5).slice(0, 3); return { q: `<code>${metar(t)}</code>Where is the station?`, a: [N[p], ...o.map(k => N[k])], why: { ahead: 'Warm air with a light southerly wind: the line is still to come.', gust: 'SQ with a wind shift and gusts near 60 kt, but the visibility is still good: the gust front has just passed.', core: '+TSRAGR and poor visibility: the convective line is overhead.', trans: 'The rain eases right behind the convective line: transition zone.', strat: 'Steady rain from a high overcast, cool and with less wind: stratiform region.', wake: 'The rain ends, the QNH is at its lowest and the wind has backed to the south-east: wake low.' }[p], v: ['passage', 'ground', t] }; },
    r => { const a = 6 + Math.floor(r() * 12), inc = 9 + Math.floor(r() * 24), b = a + inc, m = r() < 0.3 && isSquall(a, b, 2) ? 0.5 : 2, ok = isSquall(a, b, m), R = `Yes: up by at least 16 kt, to 22 kt or more, for 1 minute`, N = inc < 16 ? 'No, the rise is less than 16 kt' : b < 22 ? 'No, the wind stays below 22 kt' : 'No, it lasts less than 1 minute', alt = [R, 'No, the rise is less than 16 kt', 'No, it lasts less than 1 minute', 'No, a squall needs at least 60 kt'].filter(x => x !== (ok ? R : N)); return { q: `The wind rises from ${a} kt to ${b} kt and stays there for ${m === 0.5 ? '30 seconds' : '2 minutes'}. Is this a squall (SQ)?`, a: [ok ? R : N, ...alt.slice(0, 3)], why: `The rise is ${inc} kt. SQ needs +16 kt or more, at least 22 kt, for at least 1 minute.`, v: ['passage', 'field', 1] }; },
    r => { const g = [10, 15, 25, 30, 45, 50, 60][Math.floor(r() * 7)], ok = g >= 40; return { q: `Two intense echoes are ${g} NM apart. May you fly between them?`, a: ok ? ['Yes, they are at least 40 NM apart', 'No, never between two echoes', 'Yes, 5 NM on each side is enough', 'Only below the cloud base'] : ['No, they should be at least 40 NM apart', 'Yes, 10 NM is always enough', 'Yes, if you fly fast', 'Yes, if you stay under the anvil'], why: '20 NM from each side makes 40 NM. A gap in a line can also close quickly.', v: ['avoid', 'map', 'gap'] }; },
    r => { const d = [40, 50, 60, 80][Math.floor(r() * 4)], v = [30, 40][Math.floor(r() * 2)], g = 10, m = Math.round((d - g) / v * 60), o = [Math.round(d / v * 60), Math.round((d + g) / v * 60), Math.round((d - g) / v * 60 * 1.75)]; return { q: `The heavy rain of a line is ${d} NM west of the field and moves east at ${v} kt. The gust front runs ${g} NM ahead of the rain. In how many minutes does it arrive?`, a: [m + ' minutes', ...o.map(x => x + ' minutes')], why: `The gust front has ${d - g} NM to go: ${d - g} ÷ ${v} × 60 = ${m} minutes. The rain comes later.`, v: ['passage', 'side', -20] }; },
    r => { const L = [['SQL TS', 'Thunderstorms in a line with little or no space between them'], ['EMBD TS', 'Thunderstorms hidden inside other cloud layers'], ['OBSC TS', 'Thunderstorms hidden by haze, smoke or darkness'], ['FRQ TS', 'An area with little or no space between thunderstorms, more than 75 % covered']], k = Math.floor(r() * 4); return { q: `What does <b>${L[k][0]}</b> mean in a SIGMET?`, a: [L[k][1], ...L.filter((x, i) => i !== k).map(x => x[1])], why: 'SQL = squall line, EMBD = embedded, OBSC = obscured, FRQ = frequent.', v: ['line', 'above', 3] }; },
    r => { const f = FACTS[Math.floor(r() * FACTS.length)]; return f; }, r => FACTS[Math.floor(r() * FACTS.length)],
  ];
  let lastK = -1, lastQ = '';
  function question(r) { let o, k; do { k = Math.floor(r() * GEN.length); o = GEN[k](r); } while (k === lastK || o.q === lastQ); lastK = k; lastQ = o.q; return Object.assign({ q: o.q, why: o.why, v: o.v }, mixA(o.a, r)); }
  return { rng, CELLS, cl, sm, mix, FT, GND, NM, KT, BASE, HALF, U, STAGES, life, stage, SHEAR, front, MU0, MUW, MVW, TOW, GAP, map, tower, dbz, column, COL, LVL, TOP, WID, wx, at, clock, metar, REPORTS, PHASES, phase, isSquall, ROUTES, path, fly, extra, dist, env, HAIL, TURB, judge, SIGMET, GEN, FACTS, question, kft: m => Math.round(m / FT / 100) * 100 };
})();
if (typeof module !== 'undefined') module.exports = SQ;
