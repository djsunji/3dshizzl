// Rechnungen (auch mit node prüfbar, siehe ../pruefen.js): Umgebungstemperatur (Gradient, Inversion, Tropopause), Luftpaket
// trocken- und feuchtadiabatisch, Taupunkt, Kondensationsniveau (Wolkenbasis), Föhn, Stabilität, Auslenkung eines Pakets.
// Einheiten wie in der EASA-Prüfung: Höhe in ft, Temperatur in °C, Gradienten in °C je 1000 ft.
// Lehrwerte: trockenadiabatisch 3 °C/1000 ft, Taupunkt im ungesättigten Paket −0.5 °C/1000 ft (gibt 400 ft je °C Spread).
// Der feuchtadiabatische Gradient wird gerechnet (pseudoadiabatisch, Druck aus der ISA), darum hängt er von Temperatur und Höhe ab.
const DALR = 3.0, DPLR = 0.5, ISA_LR = 1.98, TROPO = 36000, G0 = 9.80665, FT = 0.3048;
const LV = 2.501e6, RD = 287.05, CP = 1005, EPS = 0.622;

/* ---------- Luftdruck (ISA, Druckhöhe) und Dampfdruck ---------- */
function pressHpa(ft) { const h = ft * FT; return h < 11000 ? 1013.25 * Math.pow(1 - 0.0065 * h / 288.15, 5.25588) : 226.32 * Math.exp(-(h - 11000) / 6341.62); }
// Sättigungsdampfdruck über Wasser in hPa (Bolton)
const esat = c => 6.112 * Math.exp(17.67 * c / (c + 243.5));
// relative Feuchte in % aus Temperatur und Taupunkt
const rhOf = (t, td) => Math.min(100, 100 * esat(td) / esat(t));
// Taupunkt zu Temperatur und relativer Feuchte
function tdOf(t, rh) { const g = Math.log(Math.max(1, rh) / 100) + 17.67 * t / (t + 243.5); return 243.5 * g / (17.67 - g); }
// feuchtadiabatischer Gradient in °C/1000 ft bei t (°C) und Höhe ft: wird mit wärmerer, feuchterer Luft kleiner, in kalter Luft fast trocken
function salr(t, ft) {
  const p = pressHpa(ft), es = esat(t), rs = EPS * es / Math.max(1, p - es), Tk = t + 273.15;
  return DALR * (1 + LV * rs / (RD * Tk)) / (1 + LV * LV * rs * EPS / (CP * RD * Tk * Tk));
}

/* ---------- Umgebung ---------- */
// E: { h0: Höhe der Messung (ft), T0: Temperatur dort, elr: Gradient der unteren Schicht, top: Obergrenze dieser Schicht (ft),
//      inv: 'off' | 'iso' | 'inv', invBase (ft), invDepth (ft), invDT (°C Zunahme in der Inversion) }.
// Über top kühlt die Luft wie in der ISA (1.98 °C/1000 ft) bis zur Tropopause (36,000 ft), darüber bleibt sie gleich warm.
function lapseAt(E, ft) {
  if (E.inv !== 'off' && ft >= E.invBase && ft < E.invBase + E.invDepth) return E.inv === 'iso' ? 0 : -E.invDT / E.invDepth * 1000;
  if (ft >= TROPO) return 0;
  return ft < E.top ? E.elr : ISA_LR;
}
const ENV_STEP = 25, ENV_MAX = 46000;
function envTable(E) {
  const n = ENV_MAX / ENV_STEP + 1, T = new Float64Array(n), i0 = Math.round(E.h0 / ENV_STEP);
  T[i0] = E.T0;
  for (let i = i0 + 1; i < n; i++) T[i] = T[i - 1] - lapseAt(E, (i - 0.5) * ENV_STEP) * ENV_STEP / 1000;
  for (let i = i0 - 1; i >= 0; i--) T[i] = T[i + 1] + lapseAt(E, (i + 0.5) * ENV_STEP) * ENV_STEP / 1000;
  return { E, T, at(ft) { const u = Math.max(0, Math.min(n - 1.001, ft / ENV_STEP)), i = Math.floor(u), f = u - i; return T[i] + (T[i + 1] - T[i]) * f; } };
}
// Höhe, in der die Umgebung 0 °C hat (erste von unten), oder null
function zeroLevel(env, from) { for (let ft = from || 0; ft < ENV_MAX; ft += ENV_STEP) if (env.at(ft) <= 0) return ft; return null; }

/* ---------- Luftpaket ---------- */
// Ein Schritt: ungesättigt trockenadiabatisch (Taupunkt −0.5 °C/1000 ft), gesättigt feuchtadiabatisch (Taupunkt = Temperatur).
// up > 0 steigt, sonst sinkt. Beim Sinken nach Ausregnen (Föhn) trockenadiabatisch: rain = true heisst, das Wasser ist weg.
function stepParcel(p, dft, rain) {
  const k = dft / 1000;
  if (dft > 0) {
    if (!p.sat) {
      let t = p.t - DALR * k, td = p.td - DPLR * k;
      if (td >= t) { // Sättigung in diesem Schritt: Rest feucht
        const f = (p.t - p.td) / ((DALR - DPLR) * k), dry = dft * f;
        t = p.t - DALR * dry / 1000; const rest = dft - dry;
        t -= salr(t, p.ft + dry) * rest / 1000; return { ft: p.ft + dft, t, td: t, sat: true };
      }
      return { ft: p.ft + dft, t, td, sat: false };
    }
    const t = p.t - salr(p.t, p.ft) * k; return { ft: p.ft + dft, t, td: t, sat: true };
  }
  // sinken: trocken, Taupunkt steigt 0.5 °C/1000 ft (das Wasser ist ausgeregnet oder verdunstet)
  const t = p.t - DALR * k, td = Math.min(t, p.td - DPLR * k);
  return { ft: p.ft + dft, t, td, sat: !rain && td >= t - 1e-9 };
}
// Wolkenbasis (Kondensationsniveau) über dem Start: Spread × 400 ft
const lclOf = (t, td) => Math.max(0, t - td) * 1000 / (DALR - DPLR);
// Weg eines Pakets nach oben von h0 bis h1 (Proben alle dh ft)
function ascent(start, h1, dh) {
  dh = dh || 50; const out = [Object.assign({}, start)]; let p = Object.assign({}, start);
  while (p.ft < h1 - 1e-6) { p = stepParcel(p, Math.min(dh, h1 - p.ft)); out.push(p); }
  return out;
}
const interp = (path, ft) => { // Probe in der Höhe ft auf einem Weg (aufsteigend sortiert)
  if (ft <= path[0].ft) return path[0];
  for (let i = 1; i < path.length; i++) if (path[i].ft >= ft) { const a = path[i - 1], b = path[i], u = (ft - a.ft) / (b.ft - a.ft || 1); return { ft, t: a.t + (b.t - a.t) * u, td: a.td + (b.td - a.td) * u, sat: u < 0.5 ? a.sat : b.sat }; }
  return path[path.length - 1];
};

/* ---------- Thermik: ein Paket über warmem Boden steigt, solange es wärmer ist als die Umgebung ---------- */
// heat: wie viel wärmer das Paket am Boden startet. Ergebnis: Weg, Wolkenbasis, Gipfel (Gleichgewicht), Art der Wolke.
function thermal(E, heat, td0) {
  const env = envTable(E), t0 = E.T0 + heat, path = [], lcl = E.h0 + lclOf(t0, td0);
  let p = { ft: E.h0, t: t0, td: Math.min(t0, td0), sat: t0 <= td0 }; path.push(p);
  let top = null, base = null;
  while (p.ft < TROPO + 1500) { // die Tropopause ist ein Deckel: höchstens ein kleiner Überschiesser
    const n = stepParcel(p, 50);
    if (n.sat && base === null) base = n.ft;
    if (n.t < env.at(n.ft)) { top = p.ft; break; }
    p = n; path.push(p);
  }
  if (top === null) top = p.ft;
  const cloud = base !== null && top > base + 200;
  const depth = cloud ? top - base : 0, zero = zeroLevel(env, E.h0);
  // grösste Auftriebsenergie als einfacher Wert (Fläche zwischen Paket und Umgebung, °C × 1000 ft)
  let area = 0; for (const q of path) area += Math.max(0, q.t - env.at(q.ft)) * 0.05;
  const capped = E.inv !== 'off' && top > E.invBase - 400 && top < E.invBase + E.invDepth + 300;
  const kind = !cloud ? 'none' : depth > 14000 || top > 25000 ? 'cb' : depth > 5500 ? 'tcu' : 'cu';
  return { env, path, base: cloud ? base : null, lcl, top, depth, cloud, kind, zero, area, capped };
}

/* ---------- Über die Alpen: Stau, Wolke, Niederschlag, Föhn ---------- */
// prof(x) Geländehöhe in ft entlang des Wegs; x von xa (Tessin) bis xb (Zürich), Kamm bei xc. Das Paket folgt dem Gelände.
// Steigt es über dem Kamm wärmer als die Umgebung weiter (frei), entsteht ein Gewitter über den Bergen.
function overRidge(E, t0, td0, crest, leeFt) {
  const env = envTable(E), up = ascent({ ft: E.h0, t: t0, td: Math.min(t0, td0), sat: t0 <= td0 }, crest, 50);
  const atCrest = up[up.length - 1], base = up.find(q => q.sat), lcl = E.h0 + lclOf(t0, td0);
  // frei weiter steigen, wenn das Paket am Kamm (oder schon im Aufstieg über der Basis) wärmer ist als die Umgebung
  let free = null, p = atCrest; const freePath = [];
  if (p.sat && p.t > env.at(p.ft)) {
    while (p.ft < TROPO + 1500) { const n = stepParcel(p, 50); if (n.t < env.at(n.ft)) break; p = n; freePath.push(p); }
    free = p.ft;
  }
  const lfc = (() => { for (const q of up) if (q.sat && q.t > env.at(q.ft)) return q.ft; return null; })();
  // Abstieg im Lee: trocken, Wasser ausgeregnet (Lehrbuchfall)
  const down = [Object.assign({}, atCrest, { sat: false })]; let d = down[0];
  while (d.ft > leeFt + 1e-6) { d = stepParcel(d, -Math.min(50, d.ft - leeFt), true); down.push(d); }
  const lee = down[down.length - 1];
  // Temperatur, die das Paket im Lee ohne Wolke hätte (nur trockenadiabatisch hin und zurück)
  const leeDry = t0 - DALR * (leeFt - E.h0) / 1000;
  return { env, up, down, freePath, crest: atCrest, base: base ? base.ft : null, lcl, lee, leeDry, foehn: lee.t - t0, gain: lee.t - leeDry, free, lfc,
    rhStart: rhOf(t0, td0), rhLee: rhOf(lee.t, lee.td), zero: zeroLevel(env, E.h0) };
}

/* ---------- Stabilität einer Schicht ---------- */
// elr: Gradient der Umgebung; sl: feuchtadiabatischer Gradient dort. Rückgabe: Schlüssel und Name
function stability(elr, sl) {
  if (elr < -0.05) return { k: 'inv', n: 'Absolutely stable (inversion)' };
  if (Math.abs(elr) <= 0.05) return { k: 'iso', n: 'Absolutely stable (isothermal)' };
  if (elr < sl - 0.05) return { k: 'stable', n: 'Absolutely stable' };
  if (Math.abs(elr - sl) <= 0.05) return { k: 'neutralSat', n: 'Neutral for saturated air' };
  if (elr < DALR - 0.05) return { k: 'cond', n: 'Conditionally unstable' };
  if (Math.abs(elr - DALR) <= 0.05) return { k: 'neutralDry', n: 'Neutral for dry air' };
  return { k: 'unstable', n: 'Absolutely unstable' };
}

/* ---------- Auslenkung: Paket in h1 anstossen und loslassen ---------- */
// Beschleunigung a = g (Tp − Te) / Te (m/s²). Gedämpft, damit die Schwingung ausläuft. Zustand { z (ft), v (ft/s), h1, t1, sat }
function pushInit(env, h1, sat, v0) { return { z: h1, v: v0, h1, t1: env.at(h1), sat, tp: env.at(h1), te: env.at(h1), a: 0 }; }
// Temperatur des Pakets in Höhe z, wenn es in h1 mit t1 losging (trocken oder gesättigt; gesättigt auch abwärts feucht, Wolke verdunstet)
function pushTemp(P, z) {
  if (!P.sat) return P.t1 - DALR * (z - P.h1) / 1000;
  let t = P.t1, h = P.h1; const s = z > h ? 1 : -1;
  while ((z - h) * s > 1e-6) { const d = Math.min(50, Math.abs(z - h)); t -= s * salr(t, h) * d / 1000; h += s * d; }
  return t;
}
function pushStep(env, P, dt, damp) {
  const tp = pushTemp(P, P.z), te = env.at(P.z), a = G0 * (tp - te) / (te + 273.15) / FT; // ft/s²
  P.v += (a - (damp || 0) * P.v) * dt; P.z += P.v * dt; P.tp = tp; P.te = te; P.a = a;
  return P;
}

if (typeof module !== 'undefined') module.exports = { DALR, DPLR, ISA_LR, TROPO, pressHpa, esat, rhOf, tdOf, salr, lapseAt, envTable, zeroLevel, stepParcel, lclOf, ascent, interp, thermal, overRidge, stability, pushInit, pushTemp, pushStep };
