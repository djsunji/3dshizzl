// Rechenkern (auch mit node prüfbar): Sättigung über Wasser und Eis, Mischung von Abgas mit kalter Luft, Eisgehalt und Sicht, Nebel über Stadt und
// Flugplatz als Bilanz aus Quellen und Verlusten, Nebelspur eines Starts, RVR, Beobachtungsfälle. Temperaturen in °C, Drücke in Pa, Längen in m.
const IF = (() => {
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, u) => a + (b - a) * u, sm = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  // Sättigungsdampfdruck nach Magnus (Sonntag 1990), Dampfdichte in g/m³
  const eW = t => 611.2 * Math.exp(17.62 * t / (243.12 + t)), eI = t => 611.2 * Math.exp(22.46 * t / (272.62 + t)), rho = (e, t) => e / (461.5 * (t + 273.15)) * 1000, P0 = 101325, RHOI = 917000;
  const capI = t => rho(eI(t), t), capW = t => rho(eW(t), t);

  /* ---------- Abgas mischt sich mit der Aussenluft: gerade Linie im Diagramm Temperatur / Dampfdruck ---------- */
  const EI = 1.25, G = EI * 1004 * P0 / (0.622 * 43.2e6);                                   // kg Wasser je kg Kerosin; Steigung Pa/K, ohne Schubarbeit (Stand, Rollen)
  const RHI = 0.9;                                                                          // Winterluft im Tal: zwischen Sättigung über Eis (0) und über Wasser (1), im Eisnebel nahe an Wasser
  const line = (ta, t) => mix(eI(ta), eW(ta), RHI) + G * (t - ta);
  // grösster Überschuss der Mischung über die Sättigung über Wasser (Pa); > 0: es bilden sich Tröpfchen
  function mixing(ta) { let b = -1e9, at = ta; for (let t = ta; t < ta + 40; t += 0.1) { const d = line(ta, t) - eW(t); if (d > b) { b = d; at = t; } } return { ex: b, at }; }
  const tStart = (() => { let t = -10; while (t > -60 && mixing(t).ex < 0) t -= 0.05; return t; })();   // ab hier entstehen Tröpfchen im Abgas
  const pIce = t => sm(-t, 28, 41);                                                         // Anteil der Tröpfchen, die gefrieren, bevor sie verdunsten: um −30 °C wenig, bei −40 °C alle

  /* ---------- Sicht: Koschmieder mit Kontrast 2 %, Teilchen als Kugeln gleicher Fläche ---------- */
  const extOf = (iwc, r) => 1.5 * iwc / (RHOI * r * 1e-6), visOf = x => 3.912 / Math.max(x, 1e-9), fallV = r => 1.1e8 * Math.pow(r * 1e-6, 2);   // iwc g/m³, r µm; Fallgeschwindigkeit m/s (Stokes)
  const R_IF = 5, R_DD = 50, count = (iwc, r) => iwc / (RHOI * 4 / 3 * Math.PI * Math.pow(r * 1e-6, 3)) / 1000;                                  // Teilchen je Liter
  // RVR: Lichter der Piste nach Allard oder Sicht bei Tag, der grössere Wert; Schritte wie gemeldet
  function rvrRaw(x, B = 1500, I = 5000) { const E = Math.pow(10, -5.7 + 0.64 * Math.log10(B)); let a = 1, b = 20000; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; I * Math.exp(-x * m) / (m * m) > E ? a = m : b = m; } return Math.max(a, 2.996 / Math.max(x, 1e-9)); }
  const rvr = x => { const v = rvrRaw(x), s = v < 400 ? 25 : v < 800 ? 50 : 100; return v > 2000 ? 2001 : v < 50 ? 49 : Math.floor(v / s) * s; };
  const rvrT = v => v > 2000 ? 'over 2,000 m' : v < 50 ? 'below 50 m' : v.toLocaleString('en-US') + ' m', rvrM = v => v > 2000 ? 'P2000' : v < 50 ? 'M0050' : String(v).padStart(4, '0');

  /* ---------- Stadt und Flugplatz ---------- */
  // Wasser in t je Tag in Fairbanks nach Benson (1965)
  const SRC = { cool: ['Power plant cooling water', 2600], heat: ['Heating and power plant smoke', 1169], cars: ['Cars', 124], life: ['Leaks, laundry, people, animals', 170] }, KM2 = 60, LX = 8000;
  // Tiefe der kalten Schicht: je kälter und ruhiger, desto flacher
  const depth = (w) => 12 + 9 * w + 30 * sm(w, 3, 8);
  const lid = (t, inv, y) => inv ? t + Math.min(24, 9 * Math.pow(Math.max(0, y) / 30, 0.45)) : t - 0.0065 * y;                                   // Temperatur in der Höhe y über Grund (Inversion 9 °C auf den ersten 30 m)
  // Eisgehalt (g/m³) nach h Stunden in der Stadt (k = 1) oder am Flugplatz (k = 1/3, nach Benson); src: Menge an Quellen
  function fog(o) {
    const { t, wind, inv = true, src = ['cool', 'heat', 'cars', 'life'], hours = 24, k = 1 } = o, q = src.reduce((a, s) => a + SRC[s][1], 0) * 1e6 / 86400 / (KM2 * 1e6), H = inv ? depth(wind) : 250, w = wind * 0.514;
    const dry = 0.10 * capI(t) * (inv ? 1 : 1.6), v = fallV(R_IF), loss = v / H + w * 0.35 / LX + (inv ? 0.00001 : 0.0003), gain = q * k / H * pIce(t), eq = Math.max(0, gain / loss - dry * w / (w + 0.8)), x = eq * (1 - Math.exp(-loss * hours * 3600));
    return { iwc: x, ext: extOf(x, R_IF), H, tau: 1 / loss / 3600, gain };
  }

  /* ---------- Start eines A321neo: 2 × 0.95 kg/s Kerosin, das Wasser bleibt als Nebelspur über der Piste ---------- */
  const TO = { ff: 1.9, roll: 1750, tRoll: 36, run: 3597, at: 60 };                          // kg/s, m, s; Beginn des Startlaufs in s nach Beginn
  const posAt = s => { const u = s - TO.at; return u < 0 ? 0 : u < TO.tRoll ? TO.roll * Math.pow(u / TO.tRoll, 2) : TO.roll + 78 * (u - TO.tRoll); };
  const passAt = x => TO.at + (x < TO.roll ? TO.tRoll * Math.sqrt(Math.max(0, x) / TO.roll) : TO.tRoll + (x - TO.roll) / 78);
  // Breite und Tiefe der Spur, Alter a in s, Wind in kt (quer schiebt die Spur weg)
  const wakeW = (a, w) => 38 + (0.20 + 0.045 * w) * a, wakeH = a => 9 + 13 * (1 - Math.exp(-a / 260));
  function wake(x, s, t, w) {                                                                // zusätzlicher Eisgehalt an der Stelle x (m ab Beginn), Zeit s
    const a = s - passAt(x); if (a <= 0) return { iwc: 0, a: 0, W: 0, H: 0 }; const v = x < TO.roll ? Math.max(14, 2 * TO.roll / TO.tRoll * Math.sqrt(x / TO.roll)) : 78, lift = 1 - sm(x, TO.roll + 100, TO.roll + 700), W = wakeW(a, w), H = wakeH(a);
    return { iwc: TO.ff * EI / v * 1000 / (W * H) * pIce(t) * sm(a, 0, 6) * Math.exp(-a / (780 / (1 + 0.35 * w))) * lift, a, W, H };
  }
  const SPOT = [['TDZ', 420], ['MID', 1500], ['END', 2900]];
  const rwyExt = (o, x, s) => extOf(o.base + wake(x, s, o.t, o.wind).iwc, R_IF);
  // Mittel über das Stück Piste vor dem Piloten
  function rvrAt(o, x, s) { let e = 0; for (let i = 0; i < 6; i++) e += rwyExt(o, cl(x - 200 + i * 80, 5, 3590), s) / 6; return rvr(e); }
  function series(o, end = 1500, st = 10) { const R = SPOT.map(() => []); for (let s = 0; s <= end; s += st) SPOT.forEach((p, i) => R[i].push(rvrAt(o, p[1], s))); return R; }
  // Zeit (s) nach dem Start, bis alle Messstellen wieder min melden; NaN: nie
  function ready(o, min) { let bad = TO.at + TO.tRoll; const n = 2400; for (let s = bad; s <= n; s += 5) if (SPOT.some(p => rvrAt(o, p[1], s) < min)) bad = s + 5; return bad > n ? NaN : bad - TO.at; }

  /* ---------- Fälle zum Benennen ---------- */
  const KIND = {
    ice: { n: 'Ice fog', col: '#7c3aed', tell: 'Dense, grey, no sparkle, no halo' }, dust: { n: 'Diamond dust', col: '#1d6fe0', tell: 'Sparkle, halo or pillar, good visibility' },
    frz: { n: 'Freezing fog', col: '#e8590c', tell: 'Water droplets below 0 °C, rime grows' }, mist: { n: 'Mist', col: '#5a6b80', tell: 'Water droplets, 1,000 m or more' },
  };
  const CASES = [
    { k: 'ice', t: -42, vis: 150, wind: 0, wx: 'FG', why: '−42 °C, calm, town next door and no halo: tiny frozen droplets.' }, { k: 'dust', t: -28, vis: 8000, wind: 3, wx: 'IC (US)', why: 'Clear sky, glitter and a halo: well-formed crystals, few of them.' },
    { k: 'frz', t: -7, vis: 300, wind: 3, wx: 'FZFG', why: 'At −7 °C the fog is supercooled water. It deposits rime and ices the engine.' }, { k: 'mist', t: 2, vis: 2500, wind: 2, wx: 'BR', why: 'Above 0 °C and more than 1,000 m: mist of water droplets.' },
    { k: 'ice', t: -38, vis: 400, wind: 1, wx: 'FG', why: '−38 °C and fog below 1,000 m without sparkle: ice fog.' }, { k: 'dust', t: -35, vis: 5000, wind: 2, wx: 'IC (US)', why: 'It is cold enough for both, but the halo and 5 km visibility say diamond dust.' },
    { k: 'frz', t: -12, vis: 700, wind: 4, wx: 'FZFG', why: 'Too warm for ice fog. Droplets stay liquid at −12 °C.' }, { k: 'ice', t: -46, vis: 60, wind: 0, wx: 'FG', why: '−46 °C and 60 m: dense ice fog, typical close to water and exhaust.' },
  ];
  const extVis = v => 3.912 / v;
  const lvto = v => v >= 550 ? ['green', 'Normal take-off'] : v >= 400 ? ['green', 'Low visibility procedures'] : v >= 125 ? ['amber', 'Low visibility take-off, approval needed'] : ['red', 'Too low for take-off'];
  function rng(s) { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  return { cl, mix, sm, eW, eI, rho, capI, capW, EI, G, RHI, line, mixing, tStart, pIce, extOf, visOf, fallV, R_IF, R_DD, count, rvrRaw, rvr, rvrT, rvrM, SRC, KM2, depth, lid, fog, TO, posAt, passAt, wakeW, wakeH, wake, SPOT, rvrAt, series, ready, KIND, CASES, extVis, lvto, rng };
})();
if (typeof module !== 'undefined') module.exports = IF;
