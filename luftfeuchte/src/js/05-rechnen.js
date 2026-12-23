// Rechenkern: Wasserdampf, Taupunkt, Feuchttemperatur, 1 kg Luft im Kasten, Zustandsänderungen, ein Tag am Flugplatz, aufsteigende Luft.
// Läuft auch ohne Browser (pruefen.js). Masse: °C, hPa, g Wasser je kg trockene Luft, m, ft, Stunden.
const HM = (() => {
  const DEG = Math.PI / 180, KT = 1.94384, FT = 3.28084, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, u) => a + (b - a) * u, smooth = (v, a, b) => { const u = clamp((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const ELEV = 490, HALF = 1350;

  /* ---------- Dampf: Magnus-Formel über Wasser und über Eis (WMO-Nr. 8) ---------- */
  const es = T => 6.112 * Math.exp(17.62 * T / (243.12 + T)), ei = T => 6.112 * Math.exp(22.46 * T / (272.62 + T));
  const mix = (e, p) => 622 * e / (p - e), eOf = (w, p) => w * p / (622 + w), ws = (T, p) => mix(es(T), p);           // Mischungsverhältnis in g/kg und zurück
  const tdE = e => { const g = Math.log(Math.max(e, 1e-6) / 6.112); return 243.12 * g / (17.62 - g); }, tfE = e => { const g = Math.log(Math.max(e, 1e-6) / 6.112); return 272.62 * g / (22.46 - g); };
  const dew = (T, rh) => tdE(es(T) * Math.max(rh, 0.1) / 100), tdW = (w, p) => tdE(eOf(w, p)), rhOf = (T, Td) => 100 * es(Td) / es(T);
  // Feuchttemperatur aus der Psychrometerformel, Faktor 6.53e-4 je K bei guter Belüftung
  function wet(T, rh, p) { const e = es(T) * rh / 100; let a = -60, b = T; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (es(m) - 6.53e-4 * p * (T - m) > e) b = m; else a = m; } return (a + b) / 2; }
  // Dichte in kg/m³ und Raum für 1 kg trockene Luft samt Dampf in m³
  const rho = (T, w, p) => { const e = eOf(w, p); return (100 * (p - e)) / (287.05 * (T + 273.15)) + (100 * e) / (461.5 * (T + 273.15)); }, vol = (T, w, p) => (287.05 * (T + 273.15)) / (100 * (p - eOf(w, p)));
  // 1 kg Luft mit w0 Gramm Wasser: Dampf, ausgeschiedenes Wasser, Taupunkt, relative Feuchte
  function parcel(T, w0, p) { const mx = ws(T, p), v = Math.min(w0, mx), td = tdW(v, p); return { T, p, tot: w0, max: mx, vap: v, liq: Math.max(0, w0 - v), td: Math.min(td, T), rh: Math.min(100, 100 * eOf(v, p) / es(T)), vol: vol(T, v, p), rho: rho(T, v, p), e: eOf(v, p) }; }

  /* ---------- Zustandsänderungen: Wärme in kJ je kg Wasser bei 0 °C ---------- */
  const LF = 334, LV = 2501, LS = LF + LV;
  const PROC = {
    melt: { n: 'Melting', a: 0, b: 1, q: LF }, freeze: { n: 'Freezing', a: 1, b: 0, q: -LF }, evap: { n: 'Evaporation', a: 1, b: 2, q: LV },
    cond: { n: 'Condensation', a: 2, b: 1, q: -LV }, subl: { n: 'Sublimation', a: 0, b: 2, q: LS }, depo: { n: 'Deposition', a: 2, b: 0, q: -LS },
  }, STATE = ['Ice', 'Water', 'Vapour'];

  /* ---------- Ein Tag am Flugplatz: 24 h ab 18:00 Ortszeit, alle 3 min ein Wert ---------- */
  const DAYS = {
    fair: { n: 'Clear summer day', s: 'dew, then cumulus', tx: 25, tn: 9, td: 11.5, rise: 5.7, set: 20.9, dT: 3.6, cu: 3 },
    moist: { n: 'Humid air', s: 'mist and fog', tx: 23, tn: 13.2, td: 16.2, rise: 5.7, set: 20.9, dT: 2.6, cu: 4 },
    frost: { n: 'Clear winter day', s: 'hoar frost', tx: 5, tn: -7, td: -4.5, rise: 7.9, set: 17.0, dT: 4.2, cu: 0 },
    dry: { n: 'Hot and dry', s: 'high cloud base', tx: 34, tn: 15, td: 5, rise: 5.7, set: 20.9, dT: 3.4, cu: 2 },
  }, NT = 481, PD = 960;
  function dayRun(k) {
    const D = DAYS[k], R = { k, D, T: [], Td: [], Ts: [], rh: [], w: [], dew: [], fog: [], cu: [], base: [] }, hs = D.set - 0.6;
    // Lufttemperatur: Sinusbogen am Tag mit dem Maximum gegen 15 Uhr, in der Nacht Abklingen bis Sonnenaufgang
    const day = h => { const u = clamp((h - D.rise) / (15 - D.rise), 0, 1); return h <= 15 ? lerp(D.tn, D.tx, Math.sin(u * Math.PI / 2) ** 1.25) : D.tx - (D.tx - D.tn) * 0.42 * smooth(h, 15, 21.5); };
    const tq = day(hs), night = h => { const n = h < 12 ? h + 24 - hs : h - hs, N = D.rise + 24 - hs, a = 1.6, q = (1 - Math.exp(-a * n / N)) / (1 - Math.exp(-a)); return lerp(tq, D.tn, q); };
    let water = 0, fog = 0, mn = 99; const dt = 24 / (NT - 1);
    for (let i = 0; i < NT; i++) {
      const h = (18 + i * dt) % 24, nt = h > hs || h < D.rise, T = nt ? night(h) : day(h), rad = nt ? smooth(h > 12 ? h - hs : 9, 0, 2.5) : h < 12 ? 1 - smooth(h, D.rise, D.rise + 1.6) : 0;
      const raw = D.td - 1.4 * smooth(h, 11, 16) * (h < 18 ? 1 : 1 - smooth(h, 18, 23)); mn = nt ? Math.min(mn, T) : mn;
      let Td = Math.min(T, raw); if (h < 12 && h >= D.rise) Td = Math.min(T, lerp(Math.min(raw, mn), raw, smooth(h, D.rise, D.rise + 4)));
      const Ts = T - D.dT * rad * (1 - 0.6 * fog) + (nt ? 0 : 5 * Math.sin(Math.PI * clamp((h - D.rise) / (D.set - D.rise), 0, 1)));   // Oberseite des Flügels: nachts kälter, am Tag wärmer als die Luft
      const eS = Ts < 0 ? ei(Ts) : es(Ts), eA = es(Td); water = clamp(water + dt * (eA > eS ? 0.075 * (eA - eS) * 6 : -0.30 * Math.min(4, eS - eA)), 0, 1);
      fog = clamp(fog + dt * (T - Td < 0.15 && nt ? 0.42 : h > D.rise + 0.8 && h < 12 ? -0.55 : 0) * (k === 'moist' ? 1 : 0.0), 0, 1);
      const b = (T - Td) * 400, cu = D.cu * smooth(h, D.rise + 4.3, D.rise + 6.5) * (1 - smooth(h, 18.6, 20.4)) * (h > 6 ? 1 : 0);
      R.T.push(T); R.Td.push(Td); R.Ts.push(Ts); R.rh.push(rhOf(T, Td)); R.w.push(mix(es(Td), PD)); R.dew.push(water); R.fog.push(fog); R.base.push(b); R.cu.push(i < 60 && h >= 18 ? cu : cu);
    }
    R.at = t => { const x = clamp(t / 24, 0, 1) * (NT - 1), i = Math.min(NT - 2, Math.floor(x)), u = x - i, o = { h: (18 + t) % 24 }; for (const q of ['T', 'Td', 'Ts', 'rh', 'w', 'dew', 'fog', 'cu', 'base']) o[q] = lerp(R[q][i], R[q][i + 1], u); return o; }; return R;
  }
  // Sonnenstand: Höhe in Grad (Lehrkurve zwischen Auf- und Untergang) und Richtung
  const sunEl = (D, h) => { const L = (D.set - D.rise) / 2, top = L > 6 ? 62 : 24; return h > D.rise && h < D.set ? top * Math.sin(Math.PI * (h - D.rise) / (2 * L)) : -Math.min(30, 9 * Math.min(Math.abs(h - D.set), Math.abs(h + 24 - D.set), Math.abs(h - D.rise), Math.abs(h - 24 - D.rise))); };
  const visOf = (rh, fog) => fog > 0.02 ? lerp(4500, 250, smooth(fog, 0, 0.7)) : rh > 97 ? 6000 : 20000;                // Lehrwert

  /* ---------- Aufsteigende Luft: 3 °C und 0,5 °C je 1000 ft, darüber feuchtadiabatisch ---------- */
  const DALR = 3, DTD = 0.5, lcl = (T, Td) => Math.max(0, T - Td) * 400;
  const salr = (T, p) => { const r = ws(T, p) / 1000, K = T + 273.15, Rd = 287.05, L = 2.501e6; return 9.81 * (1 + L * r / (Rd * K)) / (1005 + L * L * r * 0.622 / (Rd * K * K)) * 304.8; };   // °C je 1000 ft
  const pAt = (hft, q) => (q || 955) * Math.pow(1 - 6.8756e-6 * hft, 5.2559);
  function lift(T, Td, h) { const b = lcl(T, Td); if (h <= b) return { T: T - DALR * h / 1000, Td: Td - DTD * h / 1000, sat: false, b }; let t = T - DALR * b / 1000; for (let y = b; y < h; y += 50) t -= salr(t, pAt(y)) * Math.min(50, h - y) / 1000; return { T: t, Td: t, sat: true, b }; }
  const tt = v => { const r = Math.round(v); return (r < 0 || (r === 0 && v < 0) ? 'M' : '') + String(Math.abs(r)).padStart(2, '0'); };

  /* ---------- Messen: Psychrometer (Lüfter ab 5 s) und Taupunktspiegel ---------- */
  const FAN = 5, psyWet = (T, rh, t) => { const Tw = wet(T, rh, 960); return t < FAN ? T - (T - Tw) * 0.12 * smooth(t, 0, FAN) : Tw + (T - Tw) * 0.88 * Math.exp(-(t - FAN) / 7); };
  function mirror(T, rh, t) { const e = es(T) * rh / 100, D = e < 6.112 ? tfE(e) : tdE(e), t0 = 3, tb = t0 + 14 * clamp((T - D + 1.2) / 20, 0.15, 1.6), lo = D - 1.2; if (t < t0) return { Tm: T, film: 0, D, frost: D < 0, tb }; if (t < tb) return { Tm: lerp(T, lo, (t - t0) / (tb - t0)), film: smooth(lerp(T, lo, (t - t0) / (tb - t0)), D, lo) * 0.8, D, frost: D < 0, tb }; const s = t - tb; return { Tm: D - 1.2 * Math.exp(-s / 3) * Math.cos(s * 1.1), film: 0.5 + 0.3 * Math.exp(-s / 3) * Math.cos(s * 1.1 - 0.9), D, frost: D < 0, tb, lock: s > 8 }; }

  /* ---------- Wolkenfeld wie im Shader ---------- */
  const cv = (n3, x, z, k) => 0.45 * n3(x * 0.000105, z * 0.000105, 0.21 + k) + 0.25 * n3(x * 0.00031, z * 0.00031, 0.63 + k) + 0.30 * n3(x * 0.0000237 + 0.37, z * 0.0000237, 0.44 + k);
  function threshold(n3, okta, k) { if (okta <= 0) return 2; if (okta >= 8) return -0.4; const L = []; for (let i = 0; i < 90; i++) for (let j = 0; j < 90; j++) L.push(cv(n3, i * 1310.7, j * 977.3, k)); L.sort((a, b) => a - b); return L[Math.min(L.length - 1, Math.floor(L.length * (1 - okta / 8)))]; }
  return { DEG, KT, FT, clamp, lerp, smooth, ELEV, HALF, es, ei, mix, eOf, ws, tdE, tfE, dew, tdW, rhOf, wet, rho, vol, parcel, LF, LV, LS, PROC, STATE, DAYS, dayRun, sunEl, visOf, DALR, DTD, lcl, salr, pAt, lift, tt, FAN, psyWet, mirror, cv, threshold, PD };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = HM;
