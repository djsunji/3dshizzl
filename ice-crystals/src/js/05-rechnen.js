// Rechenkern der Eiskristalle in grosser Höhe: tropisches Gewittersystem mit Eisgehalt und Radarecho, Bordradar, Umgehungsrouten,
// Temperatur im Triebwerk, Ablauf einer Begegnung mit Folgen im Triebwerk und an der Temperatursonde.
// Läuft im Browser und mit node (ice-crystals/src/pruefen.js). Längen in m, Zeiten der Begegnung in min.
// x = mit dem Höhenwind (Westwind, +x = Osten, Lee), z = quer dazu (+z = Süden), Ursprung = Mitte des Systems auf Meereshöhe.
const IC = (() => {
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
  const FT = 0.3048, NM = 1852, FZL = 4900, BASE = 600, TAS = 240;                                        // Nullgradgrenze rund 16 000 ft
  const linie = P => x => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return mix(P[i - 1][1], P[i][1], (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[P.length - 1][1]; };
  /* ---------- Luft ---------- */
  const temp = linie([[0, 28], [4900, 0], [7600, -17.5], [9150, -29], [10668, -41], [12500, -56], [14500, -72], [16500, -82]]);
  const isa = y => 15 - 0.0065 * Math.min(y, 11000);
  const tat = (sat, M) => (sat + 273.15) * (1 + 0.2 * M * M) - 273.15;
  /* ---------- Gewittersystem: Türme [x, z, Obergrenze, Halbmesser, Stärke], dazu kleine Quellwolken am Rand ---------- */
  const CELLS = [[0, 0, 15600, 7500, 1], [-9000, 9000, 15000, 6000, 0.9], [-7000, -11000, 14800, 6200, 0.9], [8000, 13000, 14200, 5500, 0.75], [9000, -6000, 14600, 6000, 0.85], [-16000, -2000, 13400, 4500, 0.6], [16000, 4000, 13400, 5000, 0.6], [2000, -20000, 13000, 4500, 0.55], [-3000, 21000, 13000, 4500, 0.55]];
  const SMALL = [[-31000, 14000, 6200, 2600], [-29000, -17000, 5200, 2300], [-37000, 2000, 3900, 1900], [-24000, 30000, 7000, 2700], [-22000, -33000, 6600, 2600], [-43000, -12000, 3000, 1700], [-45000, 22000, 3400, 1800], [-34000, 38000, 4300, 2000], [-52000, 7000, 2500, 1500], [-38000, -36000, 3600, 1900]];
  const kern = (x, z) => { let m = 0; for (const c of CELLS) { const d = Math.hypot(x - c[0], z - c[1]) / (1.2 * c[3]); m = Math.max(m, c[4] * Math.exp(-d * d)); } return m; };
  const fahne = (x, z) => { const W = 34000 + 0.25 * Math.max(x, 0); return (x > 0 ? Math.exp(-x / 48000) : Math.exp(-x * x / 2.89e8)) * Math.exp(-z * z / (W * W)); };
  // Eisgehalt in g/m³ (Lehrwerte in der Grössenordnung der Messflüge 2014-2018 von NASA und Partnern)
  const iwc = (x, y, z) => { const k = kern(x, z), f = fahne(x, z), v = sm(y, 4900, 7600) * (1 - 0.92 * sm(y, 12000, 15200)) * (0.78 + 0.22 * sm(y, 6500, 9500)); return v * (2.9 * k + 1.15 * f * (1 - 0.5 * k)); };
  // Echo in dBZ: Regen stark, Eis schwach
  const dbz = (x, y, z) => { if (y < 0) return 0; const k = Math.sqrt(kern(x, z)), f = Math.sqrt(fahne(x, z)), h = (y - FZL) / 1000; return h < 0 ? Math.max(54 * k, 30 * f + 6 * f * Math.exp(-h * h * 8)) : Math.max(54 * k - 5.6 * h, 24 * f - 2.3 * h + 8 * f * Math.exp(-h * h * 8)); };
  const COL = d => d < 20 ? null : d < 30 ? '#19b24b' : d < 40 ? '#f2d322' : d < 50 ? '#e5342b' : '#d63ad6', NAME = d => d < 20 ? 'black' : d < 30 ? 'green' : d < 40 ? 'amber' : d < 50 ? 'red' : 'magenta';
  const HMAP = (n, W) => { const H = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n - 0.5) * W, z = ((j + 0.5) / n - 0.5) * W; let h = -9000; for (const c of CELLS.concat(SMALL)) { const d = Math.hypot(x - c[0], z - c[1]) / c[3], t = c[2] - BASE - 500; h = Math.max(h, d < 1 ? t * (1 - Math.pow(d, 5)) : -(d - 1) * c[3]); } H[j * n + i] = h; } return H; };
  /* ---------- Bordradar: Strahl 3° breit, mit Erdkrümmung ---------- */
  const beam = (x, y, z, hd, r, tilt, gain) => { const a = x + Math.cos(hd) * r, c = z + Math.sin(hd) * r, h = y + r * Math.tan(tilt * Math.PI / 180) - r * r / 1.7e7, w = r * 0.0262; return Math.max(dbz(a, h, c), dbz(a, h + w * 0.6, c) - 3, dbz(a, Math.max(h - w * 0.6, 50), c) - 3, dbz(a, Math.max(h - w, 50), c) - 9) + (gain ? 10 : 0); };
  /* ---------- Wege am System vorbei: von Süden nach Norden, quer zum Wind ---------- */
  const ROUTES = {
    direct: { n: 'Straight on', X: 2000, v: 'bad', why: 'Hardly any colour on the radar at your level, but this is the densest ice in the whole system. Red returns lie right below you.' },
    over: { n: 'Climb to FL 390', X: 2000, top: 390, v: 'bad', why: 'The tops reach 51,000 ft. Four thousand feet more only take you to another part of the same ice cloud.' },
    lee: { n: '20 NM downwind', X: 60000, v: 'warn', why: 'You keep 20 NM from the towers, but the wind carries the ice towards you. You fly inside the anvil for many minutes.' },
    lee50: { n: '50 NM downwind', X: 116000, v: 'good', why: 'Only thin cloud is left here. It works, but it costs the longest detour.' },
    luv: { n: '20 NM upwind', X: -61000, v: 'good', why: 'The wind blows the ice away from you. You stay in clear air and see the towers.' },
    turn: { n: 'Late: turn out upwind', X: -61000, late: 1, v: 'warn', why: 'You noticed the signs late, in the ice. Leaving by the shortest way into clear air is right, but earlier would have been better.' },
  };
  const Z0 = 230000, weg = (k, u) => { const r = ROUTES[k], z = Z0 - 2 * Z0 * u; let x = r.X * (1 - sm(Math.abs(z), 60000, 200000)); if (r.late && z > 0) x = r.X * (1 - sm(z, 2000, 50000)); return { x, z, y: (r.top ? mix(350, r.top, 1 - sm(z, 90000, 190000)) : 350) * 100 * FT }; };
  const fly = (k, u) => { const p = weg(k, u), a = weg(k, Math.max(0, u - 0.004)), b = weg(k, Math.min(1, u + 0.004)); p.hd = Math.atan2(b.z - a.z, b.x - a.x); return p; };
  const dist = (x, z) => { let m = 1e9; for (const c of CELLS) m = Math.min(m, Math.hypot(x - c[0], z - c[1]) - c[3]); return Math.max(0, m) / NM; };   // NM bis zum Rand des nächsten Turms
  const judge = k => { let L = 0, dose = 0, ice = 0, min = 1e9, mx = 0, a = weg(k, 0); const run = []; for (let i = 1; i <= 600; i++) { const b = weg(k, i / 600), d = Math.hypot(b.x - a.x, b.z - a.z), w = iwc(b.x, b.y, b.z); L += d; dose += w * d / TAS / 60; if (w > 0.25) ice += d; min = Math.min(min, dist(b.x, b.z)); run.push([d, w]); a = b; }
    for (let i = 0; i < run.length; i++) { let s = 0, q = 0; for (let j = i; j < run.length && s < 17.4 * NM; j++) { s += run[j][0]; q += run[j][0] * run[j][1]; } if (s >= 17 * NM) mx = Math.max(mx, q / s); } return { dose, ice: ice / TAS / 60, min, mean: mx, extra: (L - 2 * Z0) / NM }; };
  /* ---------- Temperatur im Triebwerk (Lehrwerte): Achse s in m wie im LEAP-1A-Modell ---------- */
  const PWR = { cruise: { n: 'Cruise power', fan: 11, lp: 75, hp: 430 }, idle: { n: 'Flight idle', fan: 4, lp: 28, hp: 230 } };
  const tEng = (s, p, t0) => { const P = PWR[p]; return t0 + P.fan * sm(s, -0.1, 0.35) + (P.lp - P.fan) * cl((s - 0.35) / 0.55, 0, 1) + P.hp * cl((s - 1.1) / 0.68, 0, 1); };
  const zone = (p, t0) => { const f = T => { for (let s = -0.2; s < 1.8; s += 0.002) if (tEng(s, p, t0) >= T) return s; return 1.8; }; return [f(1), f(22)]; };           // hier schmilzt ein Teil: Wasserfilm und Eis zugleich
  /* ---------- Ablauf einer Begegnung, t = 0 … 12 min ---------- */
  const KINDS = { none: 'You leave in time', surge: 'Surge and stall', flame: 'Flameout', roll: 'Rollback', damage: 'Blade damage' }, LEVELS = { thin: [0.2, 'Thin cirrus'], mid: [1.2, 'Anvil'], high: [2.8, 'Near the towers'] };
  const IN = 1.2, SHED = 8, END = 12;
  function enc(t, o) {
    const kind = o.kind, w0 = LEVELS[o.lev][0], out = kind === 'none' ? 4.6 : 8.6, w = w0 * sm(t, IN, IN + 0.8) * (1 - sm(t, out, out + 0.7)), rate = { thin: 0, mid: 0.62, high: 1 }[o.lev], wet = { thin: 0.12, mid: 0.8, high: 1 }[o.lev];
    const film = wet * sm(t, 1.8, 3) * (1 - sm(t, out + 0.6, out + 1.8)); let ice = rate * Math.pow(cl((Math.min(t, out) - 2.6) / 5.4, 0, 1), 1.1); const ev = rate > 0 && kind !== 'none'; if (kind === 'none') ice *= 1 - sm(t, 5.2, 7.4); else if (kind === 'roll') ice *= 1 - sm(t, 9, 10.8); else if (t >= SHED) ice *= 0.12 * (1 - sm(t, 8.6, 9.6));
    const id = o.pwr === 'idle', s = { t, w, film, ice, n1: id ? 32 : 85, n2: id ? 66 : 92, egt: id ? 450 : 760, vib: 0.5 + 1.1 * ice, lit: true, sur: 0, shed: ev && kind !== 'roll' ? sm(t, SHED, SHED + 0.3) : 0, msg: 'normal' };
    if (ice > 0.03) s.msg = 'ice'; else if (film > 0.1) s.msg = 'film'; else if (w > 0.05) s.msg = 'in';
    if (ev && kind === 'roll') { const k = rate * sm(t, 4.2, 8.4) * (1 - sm(t, 9.2, 11.4)); s.n1 *= 1 - 0.42 * k; s.n2 *= 1 - 0.2 * k; s.egt += 210 * k; s.roll = k; if (k > 0.15) s.msg = t < 9.2 ? 'roll' : 'back'; }
    if (ev && t >= SHED) {
      const u = t - SHED;
      if (kind === 'surge') { const k = sm(u, 0, 0.25) * (1 - sm(u, 1.7, 3.4)); s.sur = u < 0.75 ? Math.pow(Math.max(0, Math.sin(u * 34)), 6) : 0; s.n1 *= 1 - 0.45 * k; s.n2 *= 1 - 0.22 * k; s.egt += 290 * sm(u, 0, 0.4) * (1 - sm(u, 1.0, 2.6)); s.vib += 2 * k; s.msg = u < 0.8 ? 'surge' : u < 1.7 ? 'stall' : u < 3.4 ? 'back' : 'ok'; }
      if (kind === 'flame') { s.lit = u < 0.05 || u > 0.7; const k = sm(u, 0.05, 0.8) * (1 - sm(u, 1.0, 3)); s.n1 *= 1 - 0.6 * k; s.n2 *= 1 - 0.35 * k; s.egt = s.egt * (1 - 0.62 * k) + 180 * sm(u, 0.7, 1.1) * (1 - sm(u, 1.4, 2.8)); s.msg = !s.lit ? 'out' : u < 3 ? 'relit' : 'ok'; }
      if (kind === 'damage') { s.vib = 0.5 + 4.3 * sm(u, 0, 0.12); s.egt += 28; s.dmg = true; s.msg = 'vib'; }
    }
    return s;
  }
  /* ---------- Temperatursonde: angezeigt und wahr ---------- */
  function probe(t, y, M, lev) { const sat = temp(y), real = tat(sat, M), k = lev === 'thin' ? 0 : sm(t, 2.0, 2.7) * (1 - sm(t, 9.0, 9.8)); return { sat, real, show: mix(real, 0, k) + k * 0.25 * Math.sin(t * 9), k }; }
  return { cl, sm, mix, FT, NM, FZL, BASE, TAS, temp, isa, tat, CELLS, SMALL, kern, fahne, iwc, dbz, COL, NAME, HMAP, beam, ROUTES, Z0, fly, dist, judge, PWR, tEng, zone, KINDS, LEVELS, IN, SHED, END, enc, probe };
})();
if (typeof module !== 'undefined') module.exports = IC;
