// Rechenkern (ohne three.js, auch mit node prüfbar): Batterie und Motor des Velis Electro, Energieträger und Reichweite, Hybridantriebe,
// Brennstoffzelle, Tank für flüssigen Wasserstoff und Brenner.
// Leistung in kW, Energie in kWh, Strom in A, Spannung in V, Temperatur in °C, Zeit in s, wenn nichts anderes steht.
const R = (function () {
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const table = (T, x) => { let i = 1; while (i < T.length - 1 && T[i][0] < x) i++; const a = T[i - 1], b = T[i]; return lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0]), 0, 1)); };

  /* ---------- Velis Electro. Belegt: EASA-Kennblatt E.234 (Motor), Flughandbuch POH-128-00-40-001 (Batterie) ---------- */
  const L = { mtop: 57.6, mcp: 49.2, one: 40, tTop: 90, rpm: 2500, rpmC: 2350, nm: 220, tMot: 110, tCtl: 70, vMin: 260, vNom: 345, vMax: 398, cap: 33, series: 96, par: 12, pack: 70, bWarn: 58, bTo: 45, bLo: 0, socTo: 50, socLd: 30, socGa: 15, pp: 10 };
  // Ruhespannung einer Zelle nach Ladestand (Lehrkurve; voll ergibt 398 V im Paket)
  const OCV = [[0, 3.02], [0.05, 3.3], [0.1, 3.42], [0.2, 3.52], [0.3, 3.58], [0.4, 3.64], [0.5, 3.72], [0.6, 3.82], [0.7, 3.91], [0.8, 3.99], [0.9, 4.06], [1, 398 / 96]];
  const ocv = soc => 96 * table(OCV, soc), ampHours = (t, soh) => L.cap * table([[-10, 0.9], [0, 0.97], [23, 1], [50, 1.06]], t) * (0.8 + 0.2 * soh);   // 32, 33, 35 Ah bei 0, 23, 50 °C: Flughandbuch
  const rPack = (t, soh) => 0.24 * table([[-10, 2.6], [0, 1.9], [10, 1.35], [23, 1], [45, 0.82], [60, 0.78]], t) * (1.5 - 0.5 * soh);           // Innenwiderstand: Lehrwert
  // n Pakete parallel, zusammen P kW: Strom je Paket und Klemmenspannung
  function draw(b, P) {
    const n = b.on.filter(x => x).length; if (!n || P <= 0) return { i: 0, v: n ? ocv(b.soc) : 0, n, heat: 0, max: 0 };
    const r = rPack(b.t, b.soh) * table([[0, 2.2], [0.1, 1.5], [0.25, 1]], b.soc), v0 = ocv(b.soc), p = P * 1000 / n, D = v0 * v0 - 4 * r * p, i = D > 0 ? (v0 - Math.sqrt(D)) / (2 * r) : v0 / (2 * r), v = v0 - i * r; return { i, v, n, heat: i * i * r, max: n * L.vMin * (v0 - L.vMin) / r / 1000 };
  }
  const battery = o => Object.assign({ soc: 1, soh: 1, t: 23, on: [true, true], cool: true, oat: 15, tMot: 40, tCtl: 32, tTop: 0 }, o);
  // Was der Motor gerade darf: Zahl der Pakete, Temperatur, Mindestspannung, Zeit mit Startleistung
  function allowed(b) {
    const n = b.on.filter(x => x).length; if (!n || b.soc <= 0) return { p: 0, why: 'none' }; let p = L.mtop, why = '';
    if (n === 1) { p = L.one; why = 'one'; } const hot = Math.max((b.tMot - L.tMot) / 4, (b.tCtl - L.tCtl) / 4); if (hot > 0) { const q = lerp(L.mcp, 30, clamp(hot, 0, 1)); if (q < p) { p = q; why = 'hot'; } }
    const u = draw(b, 1).max; if (u < p) { p = Math.max(0, u); why = 'volt'; } return { p, why };
  }
  const tMotTo = P => 40 + 58 * Math.pow(P / L.mcp, 2.4), tCtlTo = P => 30 + 28 * Math.pow(P / L.mcp, 2.1);       // Beharrungstemperaturen: Lehrwerte
  function useBattery(b, want, dt) {
    const a = allowed(b), P = Math.min(want, a.p), d = draw(b, P), C = 63000; b.p = P; b.why = want > a.p + 0.3 ? a.why : ''; b.i = d.i; b.v = d.v; b.n = d.n;
    if (d.n) b.soc = Math.max(0, b.soc - d.i * dt / 3600 / ampHours(b.t, b.soh)); b.t += (d.heat - (b.cool ? 70 : 6) * (b.t - b.oat)) * dt / C; b.heat = d.heat;
    b.tMot += ((b.cool === 'mot' ? tMotTo(P) + 60 : tMotTo(P)) - b.tMot) * (1 - Math.exp(-dt / 100)); b.tCtl += (tCtlTo(P) - b.tCtl) * (1 - Math.exp(-dt / 70)); return b;
  }
  const energy = b => b.on.filter(x => x).length * ampHours(b.t, b.soh) * b.soc * L.vNom / 1000, minutes = (b, P) => P > 0.5 ? energy(b) / P * 60 : Infinity;
  const canStart = b => b.on[0] && b.on[1] && b.soc * 100 >= L.socTo && b.t >= L.bLo && b.t <= L.bTo && b.soh > 0;
  // fester Propeller: Leistung mit der dritten Potenz der Drehzahl
  const rpmOf = P => L.rpm * Math.cbrt(clamp(P, 0, L.mtop) / L.mtop), torque = P => P > 0.05 ? P * 1000 / (rpmOf(P) * Math.PI / 30) : 0, hertz = rpm => rpm / 60 * L.pp;
  // 18 Spulen, 20 Magnete: Phase (0, 1, 2) und Wicklungssinn jeder Spule
  const COILS = Array.from({ length: 18 }, (_, k) => { const a = (k * 200) % 360, j = Math.round(a / 60) % 6; return { ph: [0, 2, 1, 0, 2, 1][j], s: j % 2 ? -1 : 1 }; });
  const phase = (el, k) => Math.sin(el - k * 2 * Math.PI / 3);

  /* ---------- Durchgehende Zellen: ein Modul mit 12 × 12 Zellen ---------- */
  function runaway(o) { const n = 144; return Object.assign({ T: new Float32Array(n).fill(25), q: new Float32Array(n), burnt: new Uint8Array(n), first: 66, gap: false, t: 0, on: false }, o); }
  function stepRun(r, dt) {
    const N = 12, k = r.gap ? 0.025 : 0.3, D = new Float32Array(144); r.t += dt; if (r.on && !r.burnt[r.first]) r.T[r.first] = Math.min(190, r.T[r.first] + 260 * dt);
    for (let i = 0; i < 144; i++) { const x = i % N, y = (i / N) | 0; let d = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (X >= 0 && X < N && Y >= 0 && Y < N) d += r.T[Y * N + X] - r.T[i]; } D[i] = d * k - (r.T[i] - 25) * (r.gap ? 0.05 : 0.01); }
    for (let i = 0; i < 144; i++) { if (!r.burnt[i] && r.T[i] > 150) { r.burnt[i] = 1; r.q[i] = 8; } if (r.q[i] > 0) { D[i] += 900; r.q[i] -= dt; } r.T[i] = clamp(r.T[i] + D[i] * dt, 20, 750); }
    r.count = r.burnt.reduce((a, b) => a + b, 0); r.max = Math.max(...r.T); r.active = 0; for (let i = 0; i < 144; i++) if (r.q[i] > 0) r.active++; return r;
  }

  /* ---------- Energieträger: kWh je kg und je Liter, Anteil des Kraftstoffs an der Masse von Tank und Kraftstoff, Wirkungsgrad bis zur Welle ---------- */
  const EN = {
    jet: { n: 'Jet A-1', kg: 43.1 / 3.6, l: 43.1 * 0.8 / 3.6, ti: 0.97, eta: 0.35, burn: true },
    bat: { n: 'Battery', kg: 11 / 70, l: 0.25, ti: 1, eta: 0.87, burn: false },
    gas: { n: 'Hydrogen gas, 700 bar', kg: 120 / 3.6, l: 120 * 0.040 / 3.6, ti: 0.06, eta: 0.45, burn: true },
    liq: { n: 'Liquid hydrogen', kg: 120 / 3.6, l: 120 * 0.071 / 3.6, ti: 0.3, eta: 0.45, burn: true },
  };
  // Vorrat E kWh: Kraftstoff, Tank dazu, Volumen
  const store = (k, E) => { const e = EN[k], f = E / e.kg; return { fuel: f, mass: f / e.ti, litre: E / e.l }; };
  // Reichweite in km. f: Anteil von Energieträger und Tank an der Startmasse. Batterie: Masse bleibt; Kraftstoff: wird verbraucht (Breguet)
  const range = (k, f, ld, prop) => { const e = EN[k], w = e.kg * 3.6e6 * e.eta * (prop || 0.8) * ld / 9.81 / 1000; return e.burn ? w * Math.log(1 / (1 - f * e.ti)) : w * f; };

  /* ---------- Antriebsketten: 2000 kW an den Wellen beim Start ---------- */
  const PH = { to: 1, cr: 0.5, ds: 0 }, ETA = { gen: 0.96, mot: 0.95, inv: 0.98, gt: 0.35, fc: 0.5, bat: 0.96 };
  function chain(kind, phase, u) {
    const need = 2000 * (u === undefined ? PH[phase] : u), o = { need, gt: 0, gen: 0, bat: 0, fc: 0, mot: 0, shaft: 0, fuel: 0, h2: 0 }, ele = p => p / ETA.mot / ETA.inv;
    if (kind === 'bat') { o.mot = need; o.bat = ele(need); }
    else if (kind === 'ser') { o.mot = need; const e = ele(need); o.gt = need > 0 ? 1300 : 700; o.gen = o.gt * ETA.gen; o.bat = e - o.gen; }
    else if (kind === 'par') { o.gt = need > 0 ? Math.min(need, 1400) : 0; o.shaft = o.gt; o.mot = need - o.gt; if (need > 0 && need < 1400) { const c = Math.min(200, 1400 - need); o.gt += c; o.mot = -c; } o.bat = o.mot >= 0 ? ele(o.mot) : o.mot * ETA.mot; }
    else if (kind === 'tur') { o.mot = need; o.gen = ele(need); o.gt = o.gen / ETA.gen; }
    else { o.mot = need; const e = ele(need); o.fc = need > 0 ? Math.min(1500, Math.max(e, 300)) : 300; o.bat = e - o.fc; }
    o.fuel = o.gt / ETA.gt / EN.jet.kg; o.h2 = o.fc / ETA.fc / EN.liq.kg; return o;
  }

  /* ---------- Brennstoffzelle (PEM). i in A/cm², p Druck an der Kathode in bar ---------- */
  const LHV = 1.253, F = 96485;
  const cell = (i, p) => { p = p === undefined ? 1.5 : p; const lim = 2.2 * Math.min(1, p / 1.2); return i >= lim ? 0 : Math.max(0, 1.0 - 0.04 * Math.log(1 + i / 0.01) - 0.12 * i - 0.02 * (Math.exp(Math.max(0, i - 1.2) * 3) - 1) + 0.055 * Math.log(p / 1.5) + 0.05 * Math.log(1 - i / lim)); };
  const atm = fl => { const h = Math.min(11000, fl * 30.48), T = 288.15 - 0.0065 * h; return { p: 1.01325 * Math.pow(T / 288.15, 5.2559), t: T }; };
  // Stapel: n Zellen mit 300 cm². Verdichter bringt die Luft auf 1,5 bar. Rückgabe in kW, kg/h
  const AREA = 300;
  function stack(n, i, fl, comp) {
    const a = atm(fl || 0), p = comp === false ? a.p : 1.5, v = cell(i, p), I = i * AREA, h2 = n * I / (2 * F) * 2.016e-3, el = n * v * I / 1000, heat = n * Math.max(0, LHV - v) * I / 1000 * (v > 0 ? 1 : 0), air = v > 0 ? h2 * 68.6 : 0, w = comp === false ? 0 : air * 1005 * a.t / 0.72 * (Math.pow(Math.max(1, 1.5 / a.p), 0.2857) - 1) / 1000;
    return { v, V: n * v, I, el, net: el - w, comp: w, heat, h2: v > 0 ? h2 * 3600 : 0, water: v > 0 ? h2 * 3600 * 8.94 : 0, air: air * 3600, eta: v / LHV, etaNet: h2 > 0 && v > 0 ? (el - w) / (h2 * 119960) : 0, p, pa: a.p, ta: a.t - 273.15 };
  }
  // Kühler: Fläche im Verhältnis zu 80 °C Kühlmittel und 15 °C Luft
  const radiator = (heat, tc, ta) => heat / Math.max(2, tc - ta) / (70.4 / 65);

  /* ---------- Tank mit 150 kg flüssigem Wasserstoff. Druck in bar absolut, Zeit in Stunden ---------- */
  const tank = o => Object.assign({ m: 130, full: 150, p: 1.4, st: 'ok', vent: 0, lost: 0, h: 0, use: 0 }, o);
  function stepTank(k, dh) {
    const Q = k.st === 'vac' ? 6000 : 60, boil = Q * 3.6 / 446; k.q = Q; k.boil = k.m > 0 ? boil : 0; k.use = k.st === 'eng' ? 40 : 0;           // kg/h
    if (k.m > 0) { k.p += Q / 60 * 0.1 * dh - (k.use ? (k.p - 1.4) * Math.min(1, dh * 3) : 0); } k.vent = 0; if (k.p >= 5) { k.p = 5; k.vent = k.boil; k.m = Math.max(0, k.m - k.vent * dh); k.lost += k.vent * dh; }
    k.m = Math.max(0, k.m - k.use * dh); k.h += dh; return k;
  }

  /* ---------- Brenner. φ: Gemisch (1 = kein Sauerstoff übrig), u: Luft im Brenner in m/s ---------- */
  const FU = {
    jet: { lo: 0.45, sf: 7, tst: 2540, res: 1, h2: false },                       // lo: magere Grenze, sf: Geschwindigkeit der Flamme (turbulent)
    old: { lo: 0.12, sf: 70, tst: 2640, res: 1.0, h2: true },                     // Wasserstoff durch die alte Düse
    mic: { lo: 0.14, sf: 16, tst: 2640, res: 0.16, h2: true },                    // viele kleine Flammen: enge Löcher bremsen den Rückschlag
  };
  function burner(k, phi, u) {
    const f = FU[k], lit = phi >= f.lo, T3 = 800, T = lit ? T3 + (f.tst - T3) * phi : T3, sf = f.sf * Math.sin(clamp((phi - f.lo * 0.7) / (1.05 - f.lo * 0.7), 0, 1) * Math.PI / 2), back = lit && sf > u; return { lit, T, sf, back, nox: lit ? 100 * f.res * Math.exp((T - 2280) / 145) * clamp(60 / u, 0.5, 2) : 0 };
  }
  // Abgas je 1000 kWh Wärme: kg CO₂ und kg Wasser
  const exhaust = h2 => h2 ? { co2: 0, h2o: 1000 / (120 / 3.6) * 8.94 } : { co2: 1000 / (43.1 / 3.6) * 3.16, h2o: 1000 / (43.1 / 3.6) * 1.24 };

  return { clamp, lerp, smooth, L, ocv, ampHours, rPack, draw, battery, allowed, useBattery, energy, minutes, canStart, rpmOf, torque, hertz, COILS, phase, tMotTo, runaway, stepRun, EN, store, range, chain, ETA, cell, LHV, stack, atm, radiator, AREA, tank, stepTank, FU, burner, exhaust };
})();
if (typeof module !== 'undefined') module.exports = R;
