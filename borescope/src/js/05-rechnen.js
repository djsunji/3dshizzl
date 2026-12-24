// Rechenkern: Zonen des Triebwerks, Schaden an der Schaufel, Messen mit zwei Bildern, Verlauf der Triebwerksdaten. Ohne Browser prüfbar.
const R = (function () {
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const TAU = Math.PI * 2;
  /* ---------- Zonen: Lage wie in leap1a-geo.js, in Metern. path: Weg der Sonde [s, r], in: Port am Gehäuse ---------- */
  const H = 0.25;                                                              // Uhrzeit, bei der die Sonde einfährt
  const Z = {
    hpc: { name: 'Compressor', long: 'High-pressure compressor, stage 5', n: 50, spool: 2, port: [1.392, 0.2193, 0.236], path: [[1.392, 0.60], [1.392, 0.40], [1.392, 0.27], [1.392, 0.22], [1.398, 0.203], [1.411, 0.194]], look: [1, 0.02, 0.42], turn0: 0.4 },
    comb: { name: 'Combustor', long: 'Combustion chamber', n: 0, spool: 0, port: [1.93, 0.291, 0.349], path: [[1.93, 0.66], [1.93, 0.45], [1.93, 0.34], [1.93, 0.285], [1.932, 0.262], [1.936, 0.243]], look: [-1, 0.0, 0], turn0: 0 },
    hpt: { name: 'HP turbine', long: 'High-pressure turbine, stage 1', n: 62, spool: 2, port: [1.93, 0.291, 0.349], path: [[1.93, 0.66], [1.93, 0.45], [1.93, 0.34], [1.932, 0.29], [1.95, 0.252], [1.99, 0.24], [2.05, 0.2415], [2.088, 0.242], [2.0985, 0.242]], look: [1, 0, 0.62], turn0: 0.5 },
    lpt: { name: 'LP turbine', long: 'Low-pressure turbine, stage 1', n: 102, spool: 1, port: [2.455, 0.40, 0.422], path: [[2.455, 0.72], [2.455, 0.55], [2.455, 0.44], [2.457, 0.405], [2.475, 0.39], [2.498, 0.394], [2.5105, 0.398]], look: [1, 0.12, 0.7], turn0: 0.5 },
  };
  /* Befunde: b = Nummer der Schaufel (1 …), ang = Blickwinkel in der Brennkammer. bad: 2 Grenzwert, 1 beobachten, 0 harmlos */
  const FIND = {
    hpc: [{ b: 12, k: 'nick', t: 'Nick', bad: 2, x: 'Something hard hit the leading edge. Measure it.' }, { b: 24, k: 'dirt', t: 'Dirt', bad: 0, x: 'Only dirt. The edge underneath is smooth.' }, { b: 37, k: 'curl', t: 'Bent tip', bad: 2, x: 'The corner of the tip is bent over.' }],
    comb: [{ ang: 0, k: 'carbon', t: 'Soot', bad: 0, x: 'Soot round a burner. Normal in small amounts.' }, { ang: 78, k: 'crack', t: 'Crack', bad: 1, x: 'A crack between two holes in the liner. Measure it and look again later.' }, { ang: -100, k: 'hole', t: 'Burn-through', bad: 2, x: 'Flame has burnt a hole in the liner.' }],
    hpt: [{ b: 9, k: 'spall', t: 'Lost ceramic', bad: 1, x: 'A flake of the coat is gone. The metal gets hotter here.' }, { b: 27, k: 'burn', t: 'Burnt tip', bad: 2, x: 'The tip has oxidised and burnt away.' }, { b: 45, k: 'glass', t: 'Blocked holes', bad: 1, x: 'Molten dust has turned to glass and closed the cooling holes.' }],
    lpt: [{ b: 20, k: 'splat', t: 'Metal splashes', bad: 2, x: 'Molten metal from further forward. Something broke or rubbed upstream.' }, { b: 58, k: 'dent', t: 'Dented edge', bad: 2, x: 'A part from inside the engine hit the edge.' }],
  };
  /* ---------- Schaufel: 5.6 cm hoch. v = Höhe 0 … 1, d = Tiefe in mm (Lehrwerte) ---------- */
  const nom = v => 0.06 + 0.94 * Math.pow(1 - clamp(v, 0, 1), 1.5);            // Grundspannung, Fuss = 1
  const RHO = { nick: 0.15, dent: 1.6, erosion: 0.8, crack: 0.02, curl: 1.5 };  // Radius im Grund der Kerbe, mm
  const kf = (d, k, fix) => d <= 0 ? 1 : fix ? 1.4 : 1 + 0.6 * 2 * Math.sqrt(d / RHO[k || 'nick']);   // geglättet: Länge = 10 × Tiefe, 1 + 2·d/(5·d)
  const peak = (d, v, k, fix) => nom(v) * kf(d, k, fix);
  const zoneOf = v => v > 2 / 3 ? 2 : v > 1 / 3 ? 1 : 0, LIM = v => [0, 0.2, 1][zoneOf(v)], BLD = v => [0, 1.5, 3][zoneOf(v)]; // erlaubte Kerbe, mm; tiefste Stelle, die man glätten darf
  function verdict(d, v, k, fix) {
    if (d <= 0) return 'ok'; if (k === 'crack') return 'out'; if (k === 'curl') return d <= 1 ? 'ok' : 'out';
    if (fix) return d <= BLD(v) ? 'fixed' : 'out'; if (d <= LIM(v) * (k === 'nick' ? 1 : 2)) return 'ok'; return d <= BLD(v) ? 'blend' : 'out';
  }
  /* Flüge bis zum Anriss und bis zum Bruch. Unter der Schwelle wächst nichts */
  const TH = 1.36, life = (d, v, k, fix) => { const p = peak(d, v, k, fix); return p <= TH ? Infinity : 2600 * Math.pow(TH / p, 1.9) + 60; };
  const crack = (N, d, v, k, fix) => { const L = life(d, v, k, fix); if (!isFinite(L)) return 0; const u = N / L; return u < 0.35 ? 0 : u >= 1 ? 26 : 0.12 * (Math.exp(5.38 * (u - 0.35) / 0.65) - 1) ; }; // mm, 26 = gebrochen
  /* ---------- Messen: ein Bild zeigt nur Bildpunkte. b: Abstand der zwei Linsen in mm ---------- */
  const PX = 700, px = (mm, z) => mm * PX / z, one = (mm, z, guess) => px(mm, z) * guess / PX, disp = (z, b) => PX * (b || 2) / z, err = (mm, z) => 0.02 + 0.5 * z / PX + mm * z * 0.3 / (PX * 2);
  /* ---------- Verlauf: Einschlag bei Flug 600 ---------- */
  const HIT = 600, trend = f => { const w = 82 - 0.018 * f, a = f >= HIT ? 15 + 0.03 * (f - HIT) : 0; return { exp: w, margin: w - a, vib: 0.5 + 0.0001 * f + (f >= HIT ? 0.9 + 0.0016 * (f - HIT) : 0) }; }, alarm = f => { const t = trend(f); return t.exp - t.margin > 10 || t.vib > 1.2; };
  /* ---------- Ereignisse: wo man danach nachsieht ---------- */
  const EV = {
    bird: { t: 'Bird strike', m: ['fan', 'booster', 'hpc'], z: 'hpc', x: 'Follow the air from the front: fan, booster, compressor.' },
    egt: { t: 'EGT too high', m: ['comb', 'hpt', 'lpt'], z: 'hpt', x: 'Look at the hot parts: combustor and turbines.' },
    over: { t: 'Overspeed', m: ['fan', 'hpc', 'hpt', 'lpt'], z: 'hpt', x: 'Look at everything that turns. The blades may have stretched and rubbed.' },
    surge: { t: 'Engine surge', m: ['hpc', 'hpt'], z: 'hpc', x: 'Look at the compressor for the cause and at the turbine for heat.' },
    ash: { t: 'Volcanic ash', m: ['fan', 'hpc', 'comb', 'hpt'], z: 'hpt', x: 'Erosion in front, glass and blocked holes behind.' },
  };
  return { clamp, lerp, smooth, TAU, Z, H, FIND, nom, kf, peak, zoneOf, LIM, BLD, verdict, life, crack, TH, RHO, PX, px, one, disp, err, HIT, trend, alarm, EV };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = R;
