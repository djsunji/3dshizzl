// Rechenkern: Normatmosphäre, Sättigung über Wasser und Eis, Schmidt-Appleman-Kriterium, Verdünnung im Abgas, Lebenslauf des Streifens,
// Strahlungswirkung und der Flug durch eisübersättigte Schichten. Auch mit node prüfbar (contrails/src/pruefen.js).
// Quellen: Schumann (1996) für Mischungsgerade und Grenztemperatur, Schumann u. a. (1998) für die Verdünnung, Murphy und Koop (2005) für
// die Sättigung. Lehrwerte: Ausbreitung nach zwei Minuten, optische Dicke, Strahlung, Schichten und Mehrverbrauch der Strecke.
const CT = (() => {
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
  const FT = 0.3048, CP = 1004, EPS = 0.622, RD = 287.05;
  /* ---------- Atmosphäre ---------- */
  const isaT = ft => Math.max(-56.5, 15 - 0.0065 * ft * FT);                                        // °C
  const press = ft => { const h = ft * FT; return h < 11000 ? 101325 * Math.pow(1 - 0.0065 * h / 288.15, 5.25588) : 22632 * Math.exp(-(h - 11000) / 6341.62); };
  const rho = (ft, t) => press(ft) / (RD * (t + 273.15));
  const eW = t => { const T = t + 273.15; return Math.exp(54.842763 - 6763.22 / T - 4.21 * Math.log(T) + 0.000367 * T + Math.tanh(0.0415 * (T - 218.8)) * (53.878 - 1331.22 / T - 9.44523 * Math.log(T) + 0.014025 * T)); };   // Pa
  const eI = t => { const T = t + 273.15; return Math.exp(9.550426 - 5723.265 / T + 3.53068 * Math.log(T) - 0.00728332 * T); };
  const rhW = (t, rhi) => rhi * eI(t) / eW(t), rhI = (t, rhw) => rhw * eW(t) / eI(t);
  /* ---------- Flugzeuge und Treibstoffe ---------- */
  // eta: Gesamtwirkungsgrad im Reiseflug (Lehrwert), kgs: Treibstofffluss je Triebwerk (kg/s), b: Spannweite (m)
  const AC = {
    a321: { n: 'A321neo', eta: 0.36, kgs: 0.33, b: 35.8, ne: 2, V: 231 },
    b732: { n: '737-200', eta: 0.24, kgs: 0.36, b: 28.4, ne: 2, V: 218 },
    b748: { n: '747-8', eta: 0.37, kgs: 0.72, b: 68.4, ne: 4, V: 252 },
  };
  // ei: Wasserdampf je kg Treibstoff, q: Heizwert (J/kg), ice: Eisteilchen gegenüber Jet A-1, rf: Strahlungswirkung gegenüber Jet A-1
  const FU = {
    jet: { n: 'Jet A-1', ei: 1.24, q: 43.2e6, ice: 1, rf: 1, co2: 3.16 },
    saf: { n: '100 % SAF', ei: 1.35, q: 44.1e6, ice: 0.44, rf: 0.74, co2: 3.1 },
    h2: { n: 'Hydrogen', ei: 8.94, q: 120e6, ice: 0.3, rf: 0.6, co2: 0 },
  };
  /* ---------- Schmidt-Appleman ---------- */
  const slope = (p, eta, f) => FU[f].ei * CP * p / (EPS * FU[f].q * (1 - eta));                      // G in Pa/K
  const tMax = G => { const l = Math.log(G - 0.053); return -46.46 + 9.43 * l + 0.72 * l * l; };     // °C: Berührpunkt der Geraden mit der Wassersättigung
  // Grenztemperatur der Luft bei gegebener Feuchte über Eis: die Gerade durch (T, e) berührt die Kurve
  function tCrit(ft, rhi, eta, f) {
    const G = slope(press(ft), eta, f), Tm = tMax(G), em = eW(Tm); let a = Tm - 60, b = Tm;
    for (let i = 0; i < 50; i++) { const t = (a + b) / 2, e = Math.min(rhi / 100 * eI(t), eW(t)); if (e + G * (Tm - t) >= em) a = t; else b = t; }
    return (a + b) / 2;
  }
  const dT = (N, eta, f) => FU[f].q * (1 - eta) / (CP * N);                                          // Übertemperatur bei Verdünnung N (kg Gemisch je kg Treibstoff)
  const dilution = age => 7000 * Math.pow(Math.max(age, 0.004), 0.8);                                // Schumann u. a. 1998, Alter in s
  const ageOf = N => Math.pow(N / 7000, 1.25);
  // Ein Paket Abgas: Temperatur, Dampfdruck, Sättigung, Alter
  function parcel(age, st) { const N = dilution(age), d = dT(N, st.eta, st.fuel), t = st.t + d, e = st.e + st.G * d; return { N, d, t, e, rw: e / eW(t) * 100, ri: e / eI(t) * 100 }; }
  // o: { fl, t (°C), rhi (%), ac, fuel }
  function state(o) {
    const ft = o.fl * 100, a = AC[o.ac || 'a321'], fuel = o.fuel || 'jet', p = press(ft), G = slope(p, a.eta, fuel), rhi = Math.min(o.rhi, 100 * eW(o.t) / eI(o.t)), e = rhi / 100 * eI(o.t), Tm = tMax(G), tc = tCrit(ft, rhi, a.eta, fuel);
    const st = { ft, t: o.t, rhi, rhw: rhW(o.t, rhi), e, p, G, eta: a.eta, fuel, Tm, tc, forms: o.t < tc, persists: false, on: null, life: 0, rho: rho(ft, o.t), V: a.V, a };
    if (st.forms) {
      // Alter, in dem das Paket die Wassersättigung erreicht (vom Triebwerk her gesehen)
      let d = 90; while (d > 0.02 && st.e + G * d < eW(st.t + d)) d -= 0.02; st.dOn = d; st.on = ageOf(FU[fuel].q * (1 - st.eta) / (CP * d)); st.gap = st.on * a.V;
      st.persists = rhi >= 100; st.life = st.persists ? 1e9 : lifeOf(rhi, o.t);
    }
    st.kind = !st.forms ? 'none' : st.persists ? 'long' : 'short'; return st;
  }
  // Lebensdauer im trockenen Fall: Zeit, bis die Verdünnung unter Eissättigung führt, plus Verdunsten (Lehrwert, s)
  function lifeOf(rhi, t) { return 4 + 150 * Math.pow(cl(rhi, 0, 99.9) / 100, 3.2) * (1 + 0.4 * sm(-t, 50, 65)); }
  /* ---------- Lebenslauf ---------- */
  // Strahl 0-20 s, Wirbel bis etwa 150 s (2 m/s Sinken), dann Ausbreitung durch Windscherung (Schritttempo)
  const T_JET = 20, T_VOR = 150;
  const phase = age => age < T_JET ? 'jet' : age < T_VOR ? 'vortex' : age < 600 ? 'breakup' : 'spread';
  const sink = age => 340 * Math.tanh(Math.max(age, 0) / 170);
  const plumeR = (age, k) => 2.9 * (k || 1) * Math.pow(Math.max(age, 0.02), 0.4);                    // Halbmesser je Triebwerk (m), aus der Verdünnung
  const width = age => 40 + 1.8 * Math.max(0, age - 90) * sm(age, 60, 400);                            // m
  const depth = age => Math.min(620, 60 + 200 * sm(age, 40, 180) + 0.1 * Math.max(0, age - 180));     // m
  const od = age => mix(0.55, 0.14, sm(Math.log(Math.max(age, 60)), Math.log(120), Math.log(21600)));  // optische Dicke
  const crystal = age => 1.2 + 9 * sm(age, 20, 600) + 120 * sm(age, 600, 14400);                      // mittlerer Durchmesser, µm
  /* ---------- Strahlung (W/m², Mittel über die Fläche des Streifens) ---------- */
  const GND = { land: { n: 'Dark land', A: 0.16, olr: 262 }, snow: { n: 'Snow', A: 0.68, olr: 232 }, fog: { n: 'Low cloud', A: 0.60, olr: 246 } };
  const DAYN = 80;                                                                                   // 21. März
  const sinEl = (h, lat) => { const d = -23.44 * Math.cos((DAYN + 10) / 365 * 2 * Math.PI) * Math.PI / 180, L = (lat === undefined ? 47 : lat) * Math.PI / 180; return Math.sin(L) * Math.sin(d) + Math.cos(L) * Math.cos(d) * Math.cos((h - 12) / 12 * Math.PI); };
  function forcing(h, gnd, tau, tc) {
    const g = GND[gnd], mu = sinEl(h), T = (tc === undefined ? -56 : tc) + 273.15, eps = 1 - Math.exp(-0.62 * tau), up = 5.670374e-8 * Math.pow(T, 4), lw = eps * (g.olr - up); let sw = 0, inc = 0;
    if (mu > 0) { const x = 0.135 * tau / Math.max(mu, 0.06), R = x / (1 + x); inc = 1361 * mu * 0.76; sw = -inc * (R + (1 - R) * (1 - R) * g.A / (1 - R * g.A) - g.A); }
    return { lw, sw, net: lw + sw, inc, mu, el: Math.asin(mu) * 180 / Math.PI, olr: g.olr, down: eps * up };
  }
  const dayMean = (gnd, tau) => { let s = 0, l = 0; for (let i = 0; i < 96; i++) { const f = forcing(i / 4, gnd, tau); s += f.sw / 96; l += f.lw / 96; } return { sw: s, lw: l, net: s + l }; };
  // Lee u. a. 2021: effektiver Strahlungsantrieb der Luftfahrt 2018 (mW/m²)
  const ERF = [['co2', 'CO₂', 34.3], ['contrail', 'Contrail cirrus', 57.4], ['nox', 'NOx', 17.5]], ERFNET = 100.9;
  /* ---------- Strecke Zürich – Dublin: Schnitt mit eisübersättigten Schichten ---------- */
  // Schichten: Mitte (km), Halblänge (km), Mitte (FL), halbe Dicke (FL), Neigung (FL je 100 km), Spitze der Feuchte über Eis (%)
  const LAY = [[430, 105, 359, 10, 2, 128], [845, 75, 355, 10, -1.5, 122], [640, 60, 384, 8, 0, 114]];
  const ROUTE = { L: 1240, a: 200, b: 1060, legs: 6, FLS: [320, 340, 360, 380, 400], opt: 360, base: 3150, V: 231 };
  const legL = (ROUTE.b - ROUTE.a) / ROUTE.legs, legOf = x => cl(Math.floor((x - ROUTE.a) / legL), 0, ROUTE.legs - 1);
  function rhiAt(x, fl) { let r = 62 + 10 * Math.sin(x / 170) * Math.sin(fl / 17) - 22 * sm(fl, 392, 430); for (const l of LAY) { const c = l[2] + l[4] * (x - l[0]) / 100, q = Math.hypot((x - l[0]) / l[1], (fl - c) / l[3]); r = Math.max(r, 100 + (l[5] - 100) * (1 - q * q) * (q < 1 ? 1 : 0.55)); } return r; }
  function flAt(x, lv) {   // Flughöhe über der Strecke, Wechsel der Stufe 20 km um die Grenze der Abschnitte
    if (x <= ROUTE.a) return lv[0] * Math.sin(cl(x / ROUTE.a, 0, 1) * Math.PI / 2);
    if (x >= ROUTE.b) return lv[ROUTE.legs - 1] * cl((ROUTE.L - x) / (ROUTE.L - ROUTE.b), 0, 1);
    const i = legOf(x), u = (x - ROUTE.a) - i * legL, w = 22; let f = lv[i]; if (u < w && i > 0) f = mix((lv[i - 1] + lv[i]) / 2, lv[i], sm(u, 0, w)); else if (u > legL - w && i < ROUTE.legs - 1) f = mix(lv[i], (lv[i] + lv[i + 1]) / 2, sm(u, legL - w, legL)); return f;
  }
  // Mehrverbrauch gegenüber dem besten Flugniveau in % des Reiseflugs (Lehrwert): 2000 ft etwa 1.5 %, 4000 ft 5 %
  const pen = fl => { const k = (fl - ROUTE.opt) / 10; return 0.25 * Math.abs(k) + 0.25 * k * k * (k > 0 ? 1.3 : 1); };
  const EF_KM = { night: 80e9, day: -12e9 };                                                          // J je km Streifen über seine Lebenszeit (Grössenordnung wie Teoh u. a. 2024)
  const J_CO2 = 1.48e9;                                                                             // J je kg CO2 über 100 Jahre (AGWP100 9.17e-14 W m-2 a/kg)
  function plan(lv, day, fuel) {
    let km = 0, p = 0; const S = []; for (let x = ROUTE.a; x < ROUTE.b; x += 2) { const f = flAt(x, lv), on = rhiAt(x, f) >= 100; if (on) km += 2; S.push([x, f, on]); p += pen(f) * 2; }
    p /= ROUTE.b - ROUTE.a; let ch = 0; for (let i = 1; i < lv.length; i++) ch += Math.abs(lv[i] - lv[i - 1]);
    const extra = ROUTE.base * 0.72 * p / 100 + ch * 0.12, fuelKg = ROUTE.base + extra, F = FU[fuel || 'jet'];
    const co2 = fuelKg * FU.jet.co2, eCo2 = co2 * J_CO2, eCon = km * EF_KM[day ? 'day' : 'night'] * F.rf; return { km, extra, pct: extra / ROUTE.base * 100, fuel: fuelKg, co2, eCo2, eCon, S };
  }
  return { cl, sm, mix, isaT, press, rho, eW, eI, rhW, rhI, AC, FU, slope, tMax, tCrit, dT, dilution, ageOf, parcel, state, lifeOf, T_JET, T_VOR, phase, sink, plumeR, width, depth, od, crystal, GND, sinEl, forcing, dayMean, ERF, ERFNET, LAY, ROUTE, legL, legOf, rhiAt, flAt, pen, plan };
})();
if (typeof module !== 'undefined') module.exports = CT;
