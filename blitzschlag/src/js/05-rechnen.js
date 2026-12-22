// Rechenkern: Ablauf eines Blitzschlags, Wandern des Fusspunkts, Strom, Häufigkeit nach Höhe, statische Aufladung, Hautdicke, Spannung im Kabel.
// Auch mit node prüfbar (blitzschlag/src/pruefen.js). L = Lehrwert, sonst siehe README.
const R = (() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
  // Prüfströme nach FAA AC 20-53A / SAE ARP5412: A erste Hauptentladung, B Übergang, C Dauerstrom, D Folgeentladung
  const COMP = { A: { peak: 200e3, ai: 2e6, ms: 0.5 }, B: { avg: 2e3, ms: 5 }, C: { lo: 200, hi: 800, q: 200, ms: [250, 1000] }, D: { peak: 100e3, ai: 0.25e6, ms: 0.5 } };
  const KT = 0.514444, TAS = 250, LEN = 44.51;                        // kt; Länge der A321neo in m
  /* ---- Ablauf im Bild (s) und in Wirklichkeit (ms, 0 = erste Hauptentladung) ---- */
  const T0 = { pol: 0, lead: 3.2, neg: 4.1, hit: 6.2, sweep: 7.4, hang: 14.6, off: 16.6, end: 18 };
  const MAP = [[0, -1000], [T0.lead, -10], [T0.hit, 0], [T0.sweep, 0.5], [T0.hang, 346], [T0.off, 500], [T0.end, 700]];
  const real = t => { for (let i = 1; i < MAP.length; i++) if (t <= MAP[i][0]) { const a = MAP[i - 1], b = MAP[i]; return lerp(a[1], b[1], clamp((t - a[0]) / (b[0] - a[0]), 0, 1)); } return MAP[MAP.length - 1][1]; };
  const shown = ms => { for (let i = 1; i < MAP.length; i++) if (ms <= MAP[i][1]) { const a = MAP[i - 1], b = MAP[i]; return lerp(a[0], b[0], clamp((ms - a[1]) / (b[1] - a[1]), 0, 1)); } return T0.end; };
  const phase = t => t < T0.lead ? 'pol' : t < T0.hit ? 'lead' : t < T0.sweep ? 'hit' : t < T0.hang ? 'sweep' : t < T0.off ? 'hang' : 'off';
  // Weg, den das Flugzeug seit der ersten Entladung am Kanal vorbei geflogen ist (m)
  const passed = (t, kt) => Math.max(0, real(t)) / 1000 * (kt || TAS) * KT;
  // Fusspunkte entlang des Rumpfs: Verweildauer in ms (L), Ort = Station in m ab der Nase
  const DWELL = [9, 17, 12, 24, 15, 30, 19, 26, 14, 33, 21, 28, 18, 25, 32];
  const FEET = (() => { const L = [{ ms: 0, x: 0.35 }]; let ms = 0; for (const d of DWELL) { ms += d; const x = ms / 1000 * TAS * KT; if (x > LEN - 1.6) break; L.push({ ms, x: x + 0.35 }); } L.push({ ms: 343, x: LEN - 0.15 }); return L; })();
  const footAt = t => { const ms = Math.max(0, real(t)); let k = 0; while (k + 1 < FEET.length && FEET[k + 1].ms <= ms) k++; return k; };
  const RESTRIKE = [95, 205, 290];                                    // ms, Folgeentladungen (L)
  // Strom in A zur wirklichen Zeit (ms)
  const amps = ms => {
    if (ms < -10) return 0; if (ms < 0) return 100 + 300 * (ms + 10) / 10;   // Leitblitz: einige hundert Ampere
    if (ms > 500) return 0;
    let i = ms <= 0.5 ? COMP.A.peak * Math.min(1, ms / 0.006 + 0.02) * Math.exp(-Math.max(0, ms - 0.006) / 0.07) : 0;
    i = Math.max(i, ms < 5.5 ? COMP.B.avg : 400);
    for (const r of RESTRIKE) { const d = ms - r; if (d >= 0 && d < 1) i = Math.max(i, COMP.D.peak * Math.min(1, d / 0.006 + 0.02) * Math.exp(-Math.max(0, d - 0.006) / 0.036)); }
    return i;
  };
  // Helligkeit im Bild (0…1), weich, damit nichts flackert
  const glow = t => {
    if (t < T0.lead || t > T0.off) return 0; if (t < T0.hit) return 0.22 + 0.1 * (t - T0.lead) / (T0.hit - T0.lead);
    let g = Math.max(0.34, Math.exp(-(t - T0.hit) / 0.55)); for (const r of RESTRIKE) { const d = t - shown(r); if (d >= 0) g = Math.max(g, 0.72 * Math.exp(-d / 0.4)); }
    return t > T0.off - 0.4 ? g * (T0.off - t) / 0.4 : g;
  };
  const charge = () => { let q = 0, a = 0; const add = (a0, a1, d) => { for (let m = a0; m < a1; m += d) { const i = amps(m + d / 2); q += i * d / 1000; a += i * i * d / 1000; } }; add(0, 1, 0.0005); add(1, 500, 0.05); return { q, a }; };

  /* ---- Wo Flugzeuge getroffen werden (Anteile L, Form nach Boeing AERO und Airbus: meist 5'000 bis 15'000 ft) ---- */
  const BANDS = [18, 34, 28, 11, 4, 3, 1, 1];                          // % je 5'000 ft ab Boden
  const temp = kft => 20 - 2 * kft;                                    // °C, Nullgradgrenze 10'000 ft
  const band = kft => BANDS[clamp(Math.floor(kft / 5), 0, BANDS.length - 1)];
  const risk = kft => { const c = temp(kft); return Math.exp(-Math.pow(c / 9, 2)); };

  /* ---- Statische Aufladung (L): Kapazität, Ladestrom, Korona ---- */
  const CAP = 1.2e-9, CH = { clear: 0, rain: 80, ice: 150, snow: 300 };  // F; µA
  const V_AF = 100, G_AF = 6, V_WK = 15, G_WK = 20;                    // Einsatz in kV und Leitwert in µA/kV: Zelle, Entlader
  const corona = (kv, w) => ({ wick: w * Math.max(0, kv - V_WK) * G_WK, frame: Math.max(0, kv - V_AF) * G_AF });
  const stepV = (kv, kind, w, dt) => { const n = Math.max(1, Math.ceil(dt / 0.002)); for (let i = 0; i < n; i++) { const c = corona(kv, w); kv = Math.max(0, kv + (CH[kind] - c.wick - c.frame) * 1e-6 / CAP * dt / n / 1000 - (kind === 'clear' ? kv * 0.25 * dt / n : 0)); } return kv; };
  const steady = (kind, w) => { let v = 0; for (let i = 0; i < 400; i++) v = stepV(v, kind, w, 0.05); return v; };
  const noise = (kv, w) => clamp(corona(kv, w).frame / 300, 0, 1);     // Rauschen kommt von der Korona an der Zelle und den Antennen

  /* ---- Tankhaut (L): Schmelztiefe in Aluminium ---- */
  const MELT = { sweep: 1.7, hang: 4.2 };                              // mm; wandernder Fusspunkt, festgehaltener Fusspunkt
  const skin = (mm, k) => ({ depth: Math.min(mm, MELT[k]), through: MELT[k] >= mm });
  /* ---- Induzierte Spannung im Kabel (L) ---- */
  const wire = (ms, k) => { const p = k === 'open' ? 1200 : k === 'shield' ? 60 : 25; return ms < 0 ? 0 : p * Math.exp(-ms / 0.03) * Math.cos(ms * 60); };
  /* ---- Abstand aus der Zeit bis zum Donner ---- */
  const thunder = km => km * 1000 / 340;
  return { clamp, lerp, COMP, KT, TAS, LEN, T0, MAP, real, shown, phase, passed, FEET, footAt, RESTRIKE, amps, glow, charge, BANDS, temp, band, risk, CH, V_AF, V_WK, corona, stepV, steady, noise, MELT, skin, wire, thunder };
})();
if (typeof module !== 'undefined') module.exports = R;
