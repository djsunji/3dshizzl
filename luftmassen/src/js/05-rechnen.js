// Rechenkern: Karte, Wege der sechs Luftmassen, Luftsäule unterwegs, Sichtweite, vorherrschende Sicht. Auch mit node ladbar.
// Die Säule startet mit dem ERA5-Klimamittel der Quellregion (02-klima.js) und bekommt Stunde für Stunde Wärme und Wasser von der
// Oberfläche unter ihr: Volumenformel für die Flüsse, Durchmischung von unten, Anpassung an die Feuchtadiabate in den Wolken.
const AM = (() => {
  const K = typeof KLIMA !== 'undefined' ? KLIMA : require('./02-klima.js');
  const RE = 6371, D = Math.PI / 180, cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, ss = (a, b, x) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  /* ---------- Karte: winkeltreue Azimutalprojektion um 50°N 8°W; x nach Osten, n nach Norden (km) ---------- */
  const P0 = 50 * D, L0 = -8 * D, XW = 4200, NW = 3360, N0 = -60;                 // Kartenblatt: x ±XW, n = N0 ± NW
  const proj = (lon, lat) => { const f = lat * D, l = lon * D - L0, k = 2 * RE / (1 + Math.sin(P0) * Math.sin(f) + Math.cos(P0) * Math.cos(f) * Math.cos(l)); return [k * Math.cos(f) * Math.sin(l), k * (Math.cos(P0) * Math.sin(f) - Math.sin(P0) * Math.cos(f) * Math.cos(l))]; };
  const unproj = (x, n) => { const r = Math.hypot(x, n) || 1e-9, c = 2 * Math.atan(r / 2 / RE); return [(L0 + Math.atan2(x * Math.sin(c), r * Math.cos(P0) * Math.cos(c) - n * Math.sin(P0) * Math.sin(c))) / D, Math.asin(Math.cos(c) * Math.sin(P0) + n * Math.sin(c) * Math.cos(P0) / r) / D]; };
  const dist = (a, b) => { const u = Math.sin((b[1] - a[1]) * D / 2) ** 2 + Math.cos(a[1] * D) * Math.cos(b[1] * D) * Math.sin((b[0] - a[0]) * D / 2) ** 2; return 2 * RE * Math.asin(Math.sqrt(u)); };

  /* ---------- Feuchte ---------- */
  const es = T => 6.112 * Math.exp(17.67 * T / (T + 243.5)), pz = z => 1013 * Math.pow(1 - 0.0065 * Math.min(z, 11) * 1000 / 288.15, 5.256);
  const qs = (T, p) => { const e = Math.min(es(T), p * 0.5); return 622 * e / (p - 0.378 * e); };                              // g/kg
  const tdOf = (q, p) => { const e = Math.max(q, 0.01) * p / (622 + 0.378 * q), x = Math.log(e / 6.112); return 243.5 * x / (17.67 - x); };
  const GD = 9.76, gm = (T, p) => { const r = qs(T, p) / 1000, Tk = T + 273.15; return GD * (1 + 2.5e6 * r / (287 * Tk)) / (1 + 2.5e6 * 2.5e6 * r * 0.622 / (1005 * 287 * Tk * Tk)); };   // K/km

  /* ---------- Die sechs Luftmassen ----------
     tr: Weg (Länge, Breite), kn: Wind auf dem Weg, sea: Anteil offenes Wasser je Punkt, aer: trockene Trübung (1/km) in den untersten
     1000 m am Start, g: wie stark die Teilchen Wasser aufnehmen (Zieger u. a. 2013: Staub × 1,28, arktisches Seesalz bis × 3,4 bei 85 %). */
  const MASS = {
    mA: { n: 'Arctic maritime', c: '#6d5bd0', from: 'Spitsbergen, Arctic Ocean', kn: 28, sea: [0, 1, 1, 1, 0, 0], aer: 0.020, g: 0.75, sub: 0, rh0: 0.85 },
    mP: { n: 'Polar maritime', c: '#1d6fe0', from: 'Baffin Island, Greenland', kn: 32, sea: [0, 1, 1, 1, 0.3, 0.3, 0], aer: 0.022, g: 0.7, sub: 0, rh0: 0.85 },
    rP: { n: 'Returning polar maritime', c: '#0ea5b7', from: 'Baffin Island, long way round', kn: 32, sea: [0, 1, 1, 1, 1, 0.3, 0], aer: 0.024, g: 0.7, sub: 0, rh0: 0.85 },
    cP: { n: 'Polar continental', c: '#64748b', from: 'Russia', kn: 18, sea: [0, 0, 0, 0, 0], aer: 0.085, g: 0.5, sub: 4, rh0: 0.72 },
    mT: { n: 'Tropical maritime', c: '#16a34a', from: 'Azores', kn: 26, sea: [1, 1, 1, 1, 0, 0], aer: 0.055, g: 0.65, sub: 2, rh0: 0.9 },
    cT: { n: 'Tropical continental', c: '#e8590c', from: 'Sahara', kn: 22, sea: [0, 0, 1, 1, 0], aer: 0.30, g: 0.18, sub: 0, rh0: 0.85 },
  };
  for (const k in MASS) { const m = MASS[k]; m.k = k; m.tr = K.tr[k].map(w => w.slice(0, 2)); m.km = [0]; for (let i = 1; i < m.tr.length; i++) m.km.push(m.km[i - 1] + dist(m.tr[i - 1], m.tr[i])); m.len = m.km[m.km.length - 1]; m.hours = m.len / (m.kn * 1.852); }
  // glatter Weg auf der Karte (Catmull-Rom), u = Anteil der Strecke
  function at(k, u) {
    const m = MASS[k], P = m.xy || (m.xy = m.tr.map(w => proj(w[0], w[1]))), L = u * m.len; let i = 0; while (i < m.km.length - 2 && m.km[i + 1] < L) i++; const f = cl((L - m.km[i]) / (m.km[i + 1] - m.km[i]), 0, 1), p = j => P[cl(j, 0, P.length - 1)];
    const q = c => { const a = p(i - 1)[c], b = p(i)[c], d = p(i + 1)[c], e = p(i + 2)[c]; return 0.5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f * f * f); };
    return { x: q(0), n: q(1), i, f };
  }
  // Oberfläche unter der Säule: Temperatur (See: Meerestemperatur, Land: Luftmittel, am Nachmittag wärmer) und Wasseranteil
  function ground(k, mon, u) { const a = at(k, u), w = K.tr[k], c = mon === 'jul' ? 3 : 2, sea = mix(MASS[k].sea[a.i], MASS[k].sea[a.i + 1], a.f); const day = (mon === 'jul' ? 5 : 1.5) * (1 - sea) * ss(0.75, 1, u); return { T: mix(w[a.i][c], w[a.i + 1][c], a.f) + day, sea, day }; }

  /* ---------- Luftsäule ---------- */
  const DZ = 0.1, NZ = 111, Z = [...Array(NZ)].map((_, i) => i * DZ), PZ = Z.map(pz), TOPZ = 11;
  const interp = (zs, v, z) => { let i = 0; while (i < zs.length - 2 && zs[i + 1] < z) i++; return mix(v[i], v[i + 1], cl((z - zs[i]) / (zs[i + 1] - zs[i]), zs[i] > z ? -1 : 0, 1)); };
  const grow = (rh, g) => Math.pow((1 - Math.min(rh, 0.985)) / 0.6, -g);                                                       // Quellen der Teilchen, 1 bei 40 % Feuchte
  const B0 = 0.013;                                                                                                             // reine Luft (Rayleigh), 1/km
  const vis = b => 3 / b;                                                                                                       // Sichtweite (km), Kontrast 5 %
  // Aufstieg eines Luftpakets aus der untersten Schicht: Basis, Obergrenze, Kraft (J/kg)
  function parcel(T, q) {
    let t = T[0], tq = 0, n = 0; for (let i = 0; i < 4; i++) { tq += q[i]; n++; } tq /= n; let lcl = null, top = null, cape = 0, neg = 0;
    for (let i = 1; i < NZ; i++) { if (lcl === null) { t -= GD * DZ; if (tq >= qs(t, PZ[i])) lcl = Z[i]; } else t -= gm(t, PZ[i]) * DZ; const b = t - T[i]; if (lcl === null) { if (b < -1.2) return { lcl: null, top: Z[i], cape: 0, tq }; continue; } if (b > 0) { cape += 9.81 * b / (T[i] + 273) * DZ * 1000; top = Z[i]; neg = 0; } else { neg -= 9.81 * b / (T[i] + 273) * DZ * 1000; if (neg > (top === null ? 12 : 25)) break; } }
    return { lcl, top: top === null ? lcl : top, cape: top === null ? 0 : cape, tq };
  }
  const RUN = {};
  // rechnet den ganzen Weg; steps[i] = Zustand nach i Stunden
  function run(k, mon) {
    const id = k + mon; if (RUN[id]) return RUN[id]; const m = MASS[k], src = K.src[k][mon], T = Z.map(z => interp(src.z, src.T, z)), q = Z.map((z, i) => Math.min(interp(src.z, src.q, z), m.rh0 * qs(T[i], PZ[i])));
    let load = m.aer * 1.0, dust = k === 'cT' ? 1 : 0; const steps = [], n = Math.round(m.hours), T0 = T.slice(), q0 = q.slice(), dir = [];
    let warm = 0, cool = 0;
    for (let h = 0; h <= n; h++) {
      const u = h / n, g = ground(k, mon, u), U = 9, wet = g.sea > 0.5 ? 1 : mix(k === 'cT' ? 0.02 : mon === 'jul' ? 0.35 : 0.35, 1, g.sea * 2);
      g.T = mix(g.T, T[0] + g.day, 0.55 * (1 - g.sea) * ss(0, 0.2, u));                                                       // Land passt sich der Luft an, das Meer kaum
      const dT = g.T - T[0]; const ch = dT > 0 ? 1.4e-3 : 1.0e-3;
      if (h > 0) {
        for (let i = 6; i < NZ; i++) { T[i] -= 1.0 / 24; if (m.sub) { T[i] += m.sub * 0.001 * 3600 / 1000 * (GD + (T[Math.min(i + 1, NZ - 1)] - T[i]) / DZ) * Math.min(1, Z[i] / 1.5) * (Z[i] < 7 ? 1 : 0); q[i] += m.sub * 0.001 * 3600 / 1000 * (q[Math.min(i + 1, NZ - 1)] - q[i]) / DZ * Math.min(1, Z[i] / 1.5); } }
        let H = ch * U * dT * 3600 / 1000, E = 1.4e-3 * U * Math.max(-0.4, wet * (qs(g.T, 1013) - q[0])) * 3600 / 1000;      // K·km und g/kg·km je Stunde
        if (dT < 0) E *= 0.5;
        if (dT > 0) {                                                                                                          // von unten geheizt: durchmischen, bis die Schichtung passt
          let i = 1, sT = T[0] * DZ, sq = q[0] * DZ, w = DZ; sT += H; sq += E;
          while (i < NZ - 1) { const th = sT / w, need = T[i] + GD * Z[i]; if (th <= need && w > 0.35) break; sT += need * DZ; sq += q[i] * DZ; w += DZ; i++; }
          for (let j = 0; j < i; j++) { T[j] = sT / w - GD * Z[j]; q[j] = sq / w; }
        } else {                                                                                                              // von unten gekühlt: nur eine flache Schicht, vom Wind gemischt
          const hm = 5, f = [1.6, 1.3, 1, 0.7, 0.4]; for (let j = 0; j < hm; j++) { T[j] += H / (hm * DZ) * f[j]; } let sq = 0; for (let j = 0; j < hm; j++) sq += q[j]; sq = sq / hm + E / (hm * DZ); for (let j = 0; j < hm; j++) q[j] = mix(q[j], sq, 0.5);
        }
        if (k === 'cT' && u > 0.86 && u - 1 / n <= 0.86) { let th = 0, mq = 0; const c = 24; for (let j = 0; j < c; j++) { th += (T[j] + GD * Z[j]) / c; mq += q[j] / c; } for (let j = 0; j < c; j++) { T[j] = mix(T[j], th - GD * Z[j], 0.35); q[j] = mix(q[j], mq, 0.35); } }   // über die Alpen: Schichten mischen sich
        // Wolken: Anpassung an die Feuchtadiabate, überschüssiges Wasser fällt aus
        const pc = parcel(T, q); if (pc.cape > 5 && pc.lcl !== null) { let t = T[0]; const a = 1 / 9; for (let i = 1; i < NZ; i++) { t -= (Z[i] <= pc.lcl ? GD : gm(t, PZ[i])) * DZ; if (Z[i] <= pc.lcl) continue; if (Z[i] > pc.top) break; T[i] += a * (t - 0.3 - T[i]); q[i] += a * (0.82 * qs(T[i], PZ[i]) - q[i]); } for (let i = 0; i < 6; i++) q[i] *= 1 - 0.012 * ss(3, 7, pc.top); load *= 1 - 0.02 * ss(2.5, 6, pc.top); }
        for (let i = 0; i < NZ; i++) { const s = qs(T[i], PZ[i]) * 1.03; if (q[i] > s) { const d = (q[i] - s) * 0.5; q[i] -= d; T[i] += d * 1.6 * (i < 6 && dT < 0 ? 0.3 : 1); } }
        for (let n1 = 0; n1 < 12; n1++) { let ch1 = 0; for (let i = 1; i < NZ; i++) { const d = T[i - 1] - T[i] - GD * DZ; if (d > 0.02) { T[i - 1] -= d / 2; T[i] += d / 2; const w = (q[i - 1] - q[i]) * 0.25; q[i - 1] -= w; q[i] += w; ch1 = 1; } } if (!ch1) break; }   // nirgends steiler als trockenadiabatisch
        load += (0.035 * (1 - g.sea) * (k === 'cT' ? 0 : 1) + 0.004 * g.sea) / 24 * 1.0;
        if (dT > 0) warm += H; else cool += H;
      }
      steps.push(state(k, mon, h, u, T.slice(), q.slice(), g, load, T0, q0));
    }
    // hohe Quellwolken, die nur ein paar Schritte lang auftauchen, sind Rechenrauschen an einer Sperrschicht: flach halten
    const deep = s => s.kind === 'tcu' || s.kind === 'cb'; for (let i = 0; i <= n; i++) { if (!deep(steps[i])) continue; let j = i; while (j < n && deep(steps[j + 1])) j++; if (j - i < 0.12 * n) for (let m = i; m <= j; m++) Object.assign(steps[m], { kind: 'cu', top: Math.min(steps[m].top, steps[m].base + 1.2), amt: 0.45, pcp: 0 }); i = j; }
    return RUN[id] = { k, mon, n, steps, T0, q0, warm, cool };
  }
  // was in der Säule steckt: Wolken, Schichtung, Sicht
  function state(k, mon, h, u, T, q, g, load) {
    const rh = T.map((t, i) => cl(q[i] / qs(t, PZ[i]), 0, 1.05)), dT = g.T - T[0], pc = parcel(T, q); let mix1 = 0; while (mix1 < NZ - 2 && T[mix1 + 1] + GD * Z[mix1 + 1] <= T[0] + 0.4) mix1++; const lapse = (T[0] - T[15]) / 1.5;
    let kind = 'clear', base = 0, top = 0, amt = 0, pcp = 0; const sat = i => rh[i] >= 0.985; let s0 = -1, s1 = -1; for (let i = 0; i < 26; i++) if (sat(i)) { if (s0 < 0) s0 = i; if (i - s0 < 12) s1 = i; }
    if (pc.lcl !== null && pc.cape > 6 && pc.top - pc.lcl > 0.35 && dT > -0.3) { kind = pc.top > 5.2 ? 'cb' : pc.top > 3 ? 'tcu' : 'cu'; base = pc.lcl; top = pc.top; amt = kind === 'cu' ? 0.45 : 0.6; pcp = ss(2.8, 6, top); }
    else if (s0 >= 0) { base = Z[s0]; top = Z[s1] + 0.15; kind = s0 <= 1 && dT < -3 ? 'fog' : 'st'; if (base < 0.15 && kind === 'st') base = 0.15; amt = 1; pcp = kind === 'st' && top - base > 0.4 ? 0.25 : 0; }
    else if (dT > 0 && pc.lcl !== null && pc.top >= pc.lcl) { kind = 'cu'; base = pc.lcl; top = pc.lcl + 0.35; amt = 0.25; }
    const depth = Math.max(g.sea < 0.5 && mon === 'jul' ? 1.3 : 0.7, Math.min(3, kind === 'cu' || kind === 'tcu' || kind === 'cb' ? Math.max(Z[mix1], base) : dT > 0 ? Z[mix1] : 0.5)), r0 = cl((rh[0] + rh[2]) / 2, 0, 1), b = kind === 'fog' ? 6 : B0 + load / (k === 'cT' ? 1 : depth) * grow(Math.min(r0, 0.97), MASS[k].g);
    return { h, u, T, q, rh, Ts: g.T, sea: g.sea, dT, kind, base, top, amt, pcp, lapse, cape: pc.cape, depth, r0, b, vis: vis(b), td: Math.min(T[0], tdOf(q[0], 1013)), load };
  }
  const col = (k, mon, u) => { const r = run(k, mon); return r.steps[Math.round(cl(u, 0, 1) * r.n)]; };
  const KIND = { clear: 'No cloud', cu: 'Cumulus', tcu: 'Towering cumulus', cb: 'Cumulonimbus', st: 'Stratus', fog: 'Fog' };

  /* ---------- Sicht ---------- */
  // Ursachen: b0 trockene Trübung (1/km), g Quellen; Regen und Schnee nach Niederschlagsrate R (mm/h)
  const rainB = R => 0.365 * Math.pow(R, 0.63), drizB = R => 1.2 * Math.pow(R, 0.7), snowB = R => 2.2 * R;
  const extHaze = (dry, rh, g) => B0 + dry * grow(rh, g);
  // Weg eines Blicks durch zwei Schichten (bis zi trüb, darüber klar): optische Dicke
  function tau(y0, y1, len, zi, b1, b2) { const lo = Math.min(y0, y1), hi = Math.max(y0, y1), f = hi - lo < 1 ? (lo < zi ? 1 : 0) : cl((zi - lo) / (hi - lo), 0, 1); return len / 1000 * (f * b1 + (1 - f) * b2); }
  const contrast = t => Math.exp(-t);
  /* Meldung: Stufen nach ICAO Annex 3 (unter 800 m: 50 m, bis 5 km: 100 m, bis 10 km: 1 km, darüber 9999), immer abgerundet */
  const rep = m => m >= 10000 ? 9999 : m >= 5000 ? Math.floor(m / 1000) * 1000 : m >= 800 ? Math.floor(m / 100) * 100 : Math.floor(m / 50) * 50;
  const g4 = m => String(m).padStart(4, '0');
  // sec: Sicht (m) in 8 Richtungen N, NE …; vorherrschend: auf mindestens der Hälfte des Kreises erreicht oder übertroffen
  const DIR = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  function prevailing(sec) { const s = [...sec].sort((a, b) => b - a), p = rep(s[3]), mn = Math.min(...sec), i = sec.indexOf(mn), m = rep(mn); const show = m !== p && (m < 1500 || (m < 0.5 * p && m < 5000)); return { p, m, dir: DIR[i], show, txt: g4(p) + (show ? ' ' + g4(m) + DIR[i] : '') }; }
  // Wettercode: Feuchte entscheidet zwischen Dunst und trockenem Dunst
  const code = (visKm, rh, dust) => visKm < 1 && rh > 0.95 ? 'FG' : visKm > 5 ? '' : dust === 'dust' ? 'DU' : dust === 'smoke' && rh < 0.9 ? 'FU' : rh >= 0.95 ? 'BR' : 'HZ';
  return { K, D, RE, XW, NW, N0, proj, unproj, dist, es, qs, pz, tdOf, MASS, at, ground, run, col, KIND, Z, NZ, DZ, TOPZ, grow, B0, vis, extHaze, rainB, drizB, snowB, tau, contrast, rep, g4, DIR, prevailing, code, cl, mix, ss, gm, GD, parcel };
})();
if (typeof module !== 'undefined') module.exports = AM;
