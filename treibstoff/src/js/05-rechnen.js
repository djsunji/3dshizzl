// Rechenkern ohne Browser: Sorten, Dichte, Dampf und Zündgrenzen, Wasser, Kälte, Eis, Betanken, Fehlbetankung. Auch mit node prüfbar (pruefen.js).
// Aus den Datenblättern: Dichte bei 15 °C, Flammpunkt, Gefrierpunkt, Dampfdruck von Avgas, 0.80 und 1.77 beim «Gimli Glider».
// Lehrwerte: Dampfkurven zwischen den bekannten Punkten, gelöstes Wasser, Abkühlung im Reiseflug, Durchfluss, Oktanzahl von Gemischen, Eis am Wärmetauscher.
const R = (function () {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  // rho: kg/m³ bei 15 °C, k: Abnahme je °C, fz: Gefrierpunkt, fp: Flammpunkt, lo/hi: Zündgrenzen in % Dampf, B: Steilheit des Dampfdrucks (K), pv: Dampfdruck bei 37.8 °C in kPa
  const G = {
    ll: { n: 'Avgas 100LL', col: '#2a93ee', look: 'Blue', rho: 720, k: 0.87, fz: -58, fp: -40, lo: 1.2, hi: 7.1, B: 3600, pv: 44, mark: 'red', eng: 'Petrol engines', mon: 100 },
    ul: { n: 'Avgas UL91', col: '#ee9a44', look: 'Clear or orange', rho: 715, k: 0.87, fz: -58, fp: -40, lo: 1.2, hi: 7.1, B: 3600, pv: 44, mark: 'red', eng: 'Some petrol engines', mon: 91 },
    a1: { n: 'Jet A-1', col: '#e9c75c', look: 'Clear to straw', rho: 800, k: 0.73, fz: -47, fp: 38, lo: 0.6, hi: 4.7, B: 5400, pv: 1.0, mark: 'black', eng: 'Turbines, aircraft diesels', mon: 20 },
    a: { n: 'Jet A', col: '#e9c75c', look: 'Clear to straw', rho: 805, k: 0.73, fz: -40, fp: 38, lo: 0.6, hi: 4.7, B: 5400, pv: 1.0, mark: 'black', eng: 'Turbines, mainly USA', mon: 20 },
    b: { n: 'Jet B', col: '#efdc8e', look: 'Clear to straw', rho: 765, k: 0.8, fz: -60, fp: -20, lo: 1.3, hi: 8.0, B: 3900, pv: 18, mark: 'black', eng: 'Turbines, very cold regions', mon: 40 },
    saf: { n: 'SAF blend', col: '#ebcf78', look: 'Clear to straw', rho: 780, k: 0.73, fz: -47, fp: 38, lo: 0.6, hi: 4.7, B: 5400, pv: 1.0, mark: 'black', eng: 'Same as Jet A-1', mon: 20 },
  };
  const rho = (g, T) => G[g].rho - G[g].k * (T - 15);                          // kg/m³
  /* Dampf über der Flüssigkeit im geschlossenen Gefäss, in % der Luft */
  const vap = (g, T) => { const q = G[g]; return q.lo * Math.exp(q.B * (1 / (q.fp + 273) - 1 / (T + 273))); };
  const tRich = g => { const q = G[g]; return 1 / (1 / (q.fp + 273) - Math.log(q.hi / q.lo) / q.B) - 273; };      // ab hier ist das Gemisch im Gefäss zu fett
  const flash = (g, T) => { const v = vap(g, T); return v < G[g].lo - 1e-9 ? 'lean' : v > G[g].hi ? 'rich' : 'burn'; };
  /* Sieden: Dampfdruck gegen Aussendruck */
  const press = ft => ft < 36089 ? 101.325 * Math.pow(1 - ft * 0.3048 / 44330.8, 5.2559) : 22.632 * Math.exp(-(ft - 36089) * 0.3048 / 6341.6);
  const pvap = (g, T) => { const q = G[g]; return q.pv * Math.exp((g === 'a1' || g === 'a' || g === 'saf' ? 4800 : 3600) * (1 / 311 - 1 / (T + 273))); };
  const boilFt = (g, T) => { const p = pvap(g, T); if (p >= 101) return 0; let a = 0, b = 80000; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (press(m) > p) a = m; else b = m; } return a; };
  const isaT = ft => ft < 36089 ? 15 - 1.9812 * ft / 1000 : -56.5;
  /* Wasser: was sich lösen kann (ppm, Lehrwert: rund 1 ppm je °F) und was als freies Wasser übrig bleibt */
  const sol = T => 68 * Math.exp(0.034 * (T - 20));
  const WING = 7645, CTR = 8200, CAP = 2 * WING + CTR;                          // A321neo, ausfliegbar, Liter
  const TW = 24;                                                                // Tag eines Flügeltanks: Flug 0 bis 5.5 h, danach am Boden
  function fuelT(h) { const a = -33 + 48 * Math.exp(-h / 3); if (h <= 5) return a; const c = -33 + 48 * Math.exp(-5 / 3); return 14 - (14 - c) * Math.exp(-(h - 5) / 4.5); }
  const waterRun = (function () {
    const N = 480, L = []; let sus = 0, ice = 0, pool = 0, dis = sol(15) * WING / 1e6, breath = 0;
    for (let i = 0; i <= N; i++) {
      const h = i / N * TW, dt = TW / N, T = fuelT(h), can = sol(T) * WING / 1e6;
      if (dis > can) { sus += dis - can; dis = can; }                           // fällt aus
      if (h > 5) { const add = 0.32 * Math.exp(-(h - 5) / 4) * dt / 4; breath += add; sus += add; }      // feuchte Luft durch die Entlüftung, schlägt sich am kalten Blech nieder
      if (T < 0) { const f = sus * (1 - Math.exp(-dt / 0.25)), g = pool * (1 - Math.exp(-dt / 0.4)); sus -= f; pool -= g; ice += f + g; } else { const m = ice * (1 - Math.exp(-dt / 0.8)); ice -= m; sus += m; const s = sus * (1 - Math.exp(-dt / 1.4)); sus -= s; pool += s; }
      L.push({ h, T, dis, sus, ice, pool, breath });
    }
    return L;
  })();
  const pick = (L, u) => { const x = clamp(u, 0, 1) * (L.length - 1), i = Math.min(L.length - 2, Math.floor(x)), f = x - i, o = {}; for (const k in L[i]) o[k] = lerp(L[i][k], L[i + 1][k], f); return o; };
  const water = h => pick(waterRun, h / TW);
  const phaseW = h => h < 0.5 ? 'Climb' : h < 5 ? 'Cruise' : h < 5.5 ? 'Descent' : 'Parked';
  /* Bakterien und Pilze: Wochen, mit Wasser am Boden; wöchentlich ablassen oder Biozid bremst sie */
  const TG = 8;
  function grow(w, o) { o = o || {}; const pool = o.drain ? 0.05 + 0.12 * (w % 1) : Math.min(1.1, 0.25 + 0.16 * w); const g = o.bio ? 0.03 : o.drain ? 0.05 + 0.012 * w : 1 / (1 + Math.exp(-(w - 4.2) * 1.35)); return { pool, g, clog: clamp((g - 0.45) / 0.55, 0, 1) }; }
  /* Kälte im Reiseflug: der Tank nähert sich der Temperatur der vorbeiströmenden, leicht aufgestauten Luft */
  const tRec = (sat, M) => (sat + 273) * (1 + 0.18 * M * M) - 273, tat = (sat, M) => (sat + 273) * (1 + 0.2 * M * M) - 273;
  const TC = 8, TAU = 3, MARG = 3;
  const memo = {};
  function cold(o) {
    const key = [o.g, o.sat, o.act].join(); if (memo[key]) return memo[key];
    const lim = G[o.g].fz + MARG, N = 480, L = []; let T = 15, on = -1;
    for (let i = 0; i <= N; i++) {
      const h = i / N * TC; if (on < 0 && T <= lim) on = h;
      let sat = o.sat, M = 0.78; const u = on >= 0 ? smooth(h, on, on + 0.35) : 0;
      if (o.act === 'desc') sat += 12 * u; if (o.act === 'fast') M += 0.02 * u;
      L.push({ h, T, sat, M, tr: tRec(sat, M), tat: tat(sat, M) }); T += (tRec(sat, M) - T) / TAU * TC / N;
    }
    let min = 99; L.forEach(q => { min = Math.min(min, q.T); });
    return memo[key] = { L, lim, fz: G[o.g].fz, on, min, end: L[N].T };
  }
  const coldAt = (o, h) => pick(cold(o).L, h / TC);
  const wax = (g, T) => clamp((G[g].fz - T) / 8, 0, 1);                          // Anteil Wachs unter dem Gefrierpunkt (Lehrwert)
  /* Eis in der Treibstoffleitung vor dem Öl-Wärmetauscher: 0 bis 60 s. Bis 24 s steht Eis in der Leitung, bei 30 s verlangt der Anflug Schub */
  const TI = 60;
  function iceRun(t, o) {
    o = o || {}; const has = o.fsii ? 0 : 1, idle = o.act === 'idle' && t > 44, want = t < 30 ? 0.25 : idle ? 0.12 : lerp(0.25, 1, smooth(t, 30, 33));
    const line = has * smooth(t, 0, 24) * (1 - smooth(t, 32.5, 35.5)), move = has * smooth(t, 32.5, 35.5) * (1 - smooth(t, 35.5, 37)), melt = o.act === 'idle' ? smooth(t, 45, 53) : 0;
    const block = has * smooth(t, 34.5, 38) * (1 - melt), back = o.act === 'idle' && t > 54 ? lerp(0.12, 1, smooth(t, 54, 57)) : want, can = 1 - 0.78 * block;
    return { want: back, flow: Math.min(back, can), line, move, block, melt };
  }
  /* Umrechnen: Liter messen, Kilogramm brauchen */
  function uplift(o) { const real = o.rho || 0.8, f = o.f, need = o.need, dip = o.dip; const think = dip * f, add = (need - think) / f, total = dip + add; return { think, add, total, kg: total * real, right: need / real - dip }; }
  /* Druckbetankung A321neo: zuerst beide Flügeltanks, dann der Mitteltank */
  const Q = 1000, SURGE = 190, FOB = 3200;                                       // l/min, Inhalt des Überlauftanks, Rest im Tank (kg)
  function fuelling(t, o) {
    const d = rho(o.g || 'a1', o.T) / 1000, V0 = FOB / d, want = Math.min(CAP, o.kg / d), full = o.kg / d > CAP, need = Math.max(0, want - V0), tEnd = need / Q + 0.5;
    const flown = clamp((t - 0.25) * Q, 0, need), v = V0 + flown, wing = Math.min(WING, v / 2), ctr = Math.max(0, v - 2 * WING);
    return { d, V0, want, need, tEnd, v, wing, ctr, kg: v * d, l: flown, on: t > 0.25 && flown < need, full, done: flown >= need };
  }
  // Das Füllventil des rechten Flügels schliesst nicht: Überlauf in den Entlüftungstank, dann aus der Entlüftung
  function spill(t, o) {
    const stop = o && o.stop ? t > 0.9 : false, tt = o && o.stop ? Math.min(t, 0.9) : t, over = Math.max(0, (tt - 0.35) * 420), surge = Math.min(SURGE, over), out = Math.max(0, over - SURGE);
    return { wing: WING - Math.max(0, 0.35 - tt) * 420, surge, out, run: out > 0 && !stop, flow: stop ? 0 : 420, stop };
  }
  const TS = 2;
  /* Statische Ladung beim Betanken über dem Flügel (kV, Lehrwert) */
  const charge = (t, bond) => bond ? 0 : 18 * (1 - Math.exp(-Math.max(0, t) / 9));
  /* Fehlbetankung: Oktanzahl des Gemischs und ein Start der Cessna 172 auf Piste. j = Anteil Jet A-1 im Tank */
  const mon = j => 100 - 80 * j, KNOCK = 92, LINE = 41;                           // Sekunden, bis das Gemisch aus dem Tank am Motor ist
  const mmemo = {};
  function misRun(j) {
    const k = 'j' + j; if (mmemo[k]) return mmemo[k]; const L = [], dt = 0.05; let x = 0, y = 0, v = 0, p = 0, pit = 0, vs = 0;
    for (let i = 0; i <= 1900; i++) {
      const t = i * dt, e = smooth(t, LINE, LINE + 7), oct = lerp(100, mon(j), e), sick = clamp((KNOCK - oct) / 14, 0, 1);
      const cmd = t < 4 ? 0.12 : t < 8 ? 0.6 : t < 11 ? 0.12 : 1, pw = cmd * (1 - 0.96 * smooth(sick * e, 0.05, 0.85)); p += (pw - p) * (1 - Math.exp(-dt / 0.35));
      const go = t > 11, air = y > 0.01 || (v > 27 && p > 0.6);
      if (go) {
        const want = p > 0.55 ? 38 : 34; let a = air ? clamp((want - v) * 0.35, -2, 2.0) : p * 2.5 - (p < 0.4 && v > 0 ? 2.6 : 0.25); if (!air && v <= 0 && a < 0) a = 0; v = Math.max(0, v + a * dt);
        const w = air ? (p > 0.55 ? 3.7 * smooth(v, 27, 34) * clamp((p - 0.4) / 0.6, 0, 1) : -4.6 + (y < 9 ? 3.6 * (1 - y / 9) : 0)) : 0; vs += (w - vs) * (1 - Math.exp(-dt / 1.1)); if (!air) vs = 0; y = Math.max(0, y + vs * dt); if (y <= 0.01 && vs < 0) { y = 0; vs = 0; }
      }
      x += v * dt; const pt = !air ? (v > 26 && p > 0.6 ? 5 : 0) : p > 0.55 ? 8 : y < 7 ? 3 : -5; pit += (pt - pit) * (1 - Math.exp(-dt / 0.9));
      L.push({ t, x, y, v, p, pit, oct, e, sick, vs });
    }
    let top = 0; L.forEach(q => { top = Math.max(top, q.y); }); return mmemo[k] = { L, top, fails: L[1900].p < 0.4 };
  }
  const TM = 95, mis = (j, t) => pick(misRun(j).L, t / TM);
  /* Wasserdetektor: Farbe der Kapsel und Trübung bei freiem Wasser (ppm) */
  const det = p => clamp(p / 30, 0, 1), haze = p => clamp((p - 25) / 120, 0, 1);
  return { G, clamp, lerp, smooth, rho, vap, tRich, flash, press, pvap, boilFt, isaT, sol, WING, CTR, CAP, TW, fuelT, water, waterRun, phaseW, TG, grow, tRec, tat, TC, MARG, cold, coldAt, wax, TI, iceRun, uplift, Q, SURGE, FOB, fuelling, spill, TS, charge, mon, KNOCK, LINE, mis, misRun, TM, det, haze };
})();
if (typeof module !== 'undefined') module.exports = R;
