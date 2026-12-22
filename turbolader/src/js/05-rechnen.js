// Rechenkern (ohne three.js, auch mit node prüfbar): Atmosphäre, Turbolader mit Wastegate und Regler, Ladeluftkühler, Leistung über
// der Höhe, Kompressor (mechanischer Lader), Abkühlen des Laders, Kreisprozess Benzin und Diesel, Triebwerksregelung des AE300.
// Drücke in inHg (Turbo) und bar (Zylinder), Temperaturen in °C, Höhe in ft.
const R = (function () {
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const G = 0.2857;                                                        // κ−1/κ
  // Standardatmosphäre bis 36,000 ft
  const isa = ft => { const T = 288.15 - 0.0019812 * ft, th = T / 288.15; return { T: T - 273.15, TK: T, p: 29.92 * Math.pow(th, 5.2559), hPa: 1013.25 * Math.pow(th, 5.2559), sig: Math.pow(th, 4.2559) }; };

  /* ---------- Turbolader der Seneca V (TSIO-360-RB) ----------
     Belegt: 220 HP bei 2,600 rpm, Leistung wie auf Meereshöhe bis 19,500 ft. Lehrwerte: 38 inHg, Wirkungsgrade, Drehzahlen, Kühler. */
  const E = { hp: 220, rpm: 2600, mp: 38, crit: 19500, etaC: 0.7, cool: 0.6, drop: 1.5, nMax: 100000, relief: 42, top: 25000 };
  const dTof = (pr, TK) => TK * (Math.pow(Math.max(1, pr), G) - 1) / E.etaC;
  const prOf = (dT, TK) => Math.pow(1 + E.etaC * dT / TK, 1 / G);
  const a0 = isa(E.crit), W0 = dTof((E.mp + E.drop) / a0.p, a0.TK);        // grösste Verdichterarbeit (als Temperaturhub): Wastegate ganz zu, 2,600 rpm
  const FIX = 0.7;                                                         // festes Wastegate: Anteil dieser Arbeit bei Vollgas
  const wMax = rpm => W0 * Math.pow(rpm / E.rpm, 1.4);
  // o: { sys: 'auto'|'fix'|'na', lever: 0..1 (Gashebel), rpm, fail: null|'closed'|'open', cooler: true|false }
  function turbo(ft, o) {
    o = o || {}; const sys = o.sys || 'auto', lev = o.lever === undefined ? 1 : o.lever, rpm = o.rpm || E.rpm, cooler = o.cooler !== false && sys !== 'fix', a = isa(ft);
    let up = a.p, dT = 0, gate = 1, mp, relief = false; const want = lerp(14, E.mp, lev), wm = wMax(rpm), drop = E.drop * rpm / E.rpm;
    if (sys === 'na') { mp = Math.min(want / E.mp * 29, (a.p - 0.9) * lerp(0.35, 1, lev)); gate = 1; }
    else {
      const full = a.p * prOf(wm, a.TK), frei = sys === 'fix' ? FIX : o.fail === 'closed' ? 1 : o.fail === 'open' ? 0.05 : 0;
      // ohne Regler bestimmt der Gashebel den Druck: weniger Gas gibt weniger Abgas, der Druck fällt stärker als der Hebelweg
      if (frei) { up = Math.min(a.p * prOf(wm * frei, a.TK), lerp(12, a.p * prOf(wm * frei, a.TK) - drop, Math.pow(lev, 1.5)) + drop + 4 * (1 - lev)); gate = 1 - frei; if (o.fail === 'open') gate = 1; }
      else { up = clamp(want + drop, a.p, full); gate = 0; }
      if (up > E.relief + drop + (frei ? 4 * (1 - lev) : 0)) { up = E.relief + drop + (frei ? 4 * (1 - lev) : 0); relief = true; }
      dT = dTof(up / a.p, a.TK);
      if (sys === 'auto' && !o.fail) gate = clamp(1 - Math.pow(dT / wm, 0.75), 0, 1);
      if (sys === 'auto' && !o.fail && up >= full - 0.02) gate = 0;
      const air = up - drop; mp = frei ? air - 4 * (1 - lev) : Math.min(air, want);
    }
    const t2 = a.T + dT, t3 = cooler && dT > 0 ? t2 - E.cool * (t2 - a.T) : t2;                       // nach dem Verdichter, nach dem Kühler
    const pw = clamp((mp / E.mp) * Math.sqrt((TREF + 273.15) / (t3 + 273.15)) * Math.pow(rpm / E.rpm, 0.9), 0, 1.3);
    const pwr = sys === 'na' ? clamp(mp / 29 * Math.sqrt(288.15 / a.TK) * Math.pow(rpm / E.rpm, 0.9), 0, 1.02) : pw;
    const n = sys === 'na' ? 0 : E.nMax * Math.sqrt(dT / W0);
    const rho = (p, t) => (p / 29.92) * 288.15 / (t + 273.15);                                       // Dichte gegen Meereshöhe
    const knock = clamp((mp - 36) / 16 + (t3 - 40) / 130 + (o.lean ? 0.12 : 0), 0, 1);
    return { ft, a, sys, up, mp, gate, dT, t2, t3, n, pr: up / a.p, pw: pwr, hp: pwr * E.hp, rho0: a.sig, rho2: rho(up, t2), rho3: rho(mp, t3), relief, over: mp > E.mp + 0.6, knock, oil: sys !== 'auto' ? 0 : o.fail === 'open' ? 0 : lerp(50, 15, gate), rpm, exh: 1 - gate };
  }
  const TREF = (function () { const a = isa(0), t2 = a.T + dTof((E.mp + E.drop) / a.p, a.TK); return t2 - E.cool * (t2 - a.T); })();
  // kritische Höhe: höchste Höhe, auf der der Regler den gewählten Ladedruck noch hält
  function critAlt(o) { let lo = 0, hi = 36000; const want = lerp(14, E.mp, o && o.lever !== undefined ? o.lever : 1); for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (turbo(m, Object.assign({}, o, { sys: 'auto', fail: null })).mp >= want - 0.03) lo = m; else hi = m; } return lo; }
  // Mechanischer Lader mit einer Stufe: Ladedruck begrenzt bis zur Volldruckhöhe (FTH), der Antrieb kostet Wellenleistung
  const SC = { fth: 9000, cost: 0.1 };
  function supercharger(ft) { const a = isa(ft), f = isa(SC.fth), full = a.p / f.p, open = clamp(1 / full, 0.3, 1); return { throttle: ft < SC.fth ? open : 1, pw: clamp(ft < SC.fth ? lerp(0.9, 1, ft / SC.fth) : full * Math.sqrt(f.TK / a.TK), 0, 1), map: Math.min(E.mp, E.mp * full), pr: E.mp / f.p }; }

  /* ---------- Abkühlen nach der Landung ---------- (Lehrwerte) */
  const COOL_T = 20, IDLE = 5;
  const COKE = 260;
  function cool(kind, t) {                                                   // Lager und Turbinengehäuse, t in Minuten
    const offAt = kind === 'idle' ? IDLE : 0, housing = x => 80 + 620 * Math.exp(-x / 1.7);     // Leerlauf: das Gehäuse kühlt mit dem Abgas ab
    if (kind === 'idle' && t <= offAt) return { t, run: true, house: housing(t) * 1, bear: 110 + 25 * Math.exp(-t / 2), oil: true };
    const h0 = housing(offAt), b0 = 110 + 25 * Math.exp(-offAt / 2), x = t - offAt, h = 40 + (h0 - 40) * Math.exp(-x / 9), soak = (h0 - b0) * 0.5 * (Math.exp(-x / 14) - Math.exp(-x / 1.6));
    return { t, run: false, house: h, bear: b0 * Math.exp(-x / 26) + Math.max(0, soak), oil: false };
  }

  /* ---------- Kreisprozess ---------- 0° = oberer Totpunkt am Beginn des Ansaugens, 360° = Zündtotpunkt */
  const CYL = {
    gas: { bore: 112.7, stroke: 98.4, cr: 7.5, rod: 1.75, pIn: 1.287, tIn: 330, k1: 1.33, k2: 1.26, spark: 338, dur: 52, q: 2150, wm: 2 },
    dsl: { bore: 83, stroke: 92, cr: 18, rod: 1.6, pIn: 2.45, tIn: 330, k1: 1.35, k2: 1.28, spark: 355, dur: 62, q: 1300, wm: 0.9 },
  };
  const IVO = 0, IVC = 215, EVO = 500, EVC = 720, D = Math.PI / 180;
  function piston(c, th) { const a = th * D, l = c.rod * 2; return (1 - Math.cos(a)) / 2 + (l - Math.sqrt(l * l - Math.sin(a) * Math.sin(a))) / 2; }   // 0 oben, 1 unten
  const vol = (c, th) => 1 / (c.cr - 1) + piston(c, th);                      // in Hubvolumen
  const memo = {};
  function cycle(kind, load, knock) {
    const c = CYL[kind], key = [kind, load, knock ? 1 : 0].join(); if (memo[key]) return memo[key];
    load = load === undefined ? 1 : load; const p = new Float32Array(721), t = new Float32Array(721), b = new Float32Array(721);
    // Benzin: die Drosselklappe senkt den Ladedruck. Diesel: volle Luft, nur die Kraftstoffmenge ändert sich (etwas weniger Ladedruck bei Teillast)
    const pin = kind === 'gas' ? lerp(0.4, c.pIn, load) * (knock ? 1.18 : 1) : lerp(1.3, c.pIn, load), tin = c.tIn + (knock ? 45 : 0), dur = knock ? 24 : kind === 'dsl' ? lerp(30, c.dur, load) : c.dur, sp = c.spark;
    const V0 = vol(c, IVC), rm = pin * V0 / tin, wiebe = th => { const x = (th - sp) / dur; return x <= 0 ? 0 : 1 - Math.exp(-5 * Math.pow(x, c.wm + 1)); };
    let P = pin;
    // Wärme je Masse als Temperaturhub: Benzin nahe stöchiometrisch, Diesel nach Kraftstoffmenge (λ)
    const lam = kind === 'gas' ? 0.88 : lerp(4.6, 1.5, load), dTq = kind === 'gas' ? c.q : c.q * 1.5 / lam;
    for (let th = 0; th <= 720; th++) {
      const Vn = vol(c, th); b[th] = wiebe(th);
      if (th <= IVC) { P = pin; t[th] = tin - 273.15; }
      else if (th <= EVO) {
        const Vo = vol(c, th - 1), k = th < sp + 5 ? c.k1 : c.k2; P = P * Math.pow(Vo / Vn, k); P += (b[th] - b[th - 1]) * dTq * rm / Vn; t[th] = P * Vn / rm - 273.15;
      } else { const u = clamp((th - EVO) / 45, 0, 1), pe = 1.35; P = th === EVO + 1 ? P : P; const pE = p[EVO]; const q = pE + (pe - pE) * smooth(u, 0, 1); t[th] = (t[EVO] + 273.15) * Math.pow(q / pE, 0.22) - 273.15; p[th] = q; continue; }
      p[th] = P;
    }
    let pk = 0, at = 0; for (let i = 0; i < 721; i++) if (p[i] > pk) { pk = p[i]; at = i; }
    return memo[key] = { c, kind, p, t, b, pk, at, lam, pin, tcomp: Math.max(...Array.from(t.slice(IVC, sp))), pcomp: Math.max(...Array.from(p.slice(IVC, sp))) };
  }
  const valves = th => { th = ((th % 720) + 720) % 720; const l = (a, b) => th > a && th < b ? Math.pow(Math.sin(Math.PI * (th - a) / (b - a)), 1.3) : 0; return { in: Math.max(l(-10, IVC), l(710, 935)), ex: Math.max(l(EVO, 735), l(EVO - 720, 15)) }; };
  const stroke = th => ['intake', 'compression', 'power', 'exhaust'][Math.floor((((th % 720) + 720) % 720) / 180)];

  /* ---------- Austro Engine AE300 ----------
     Belegt: 123.5 kW, 2,300 rpm am Propeller, 3,880 rpm an der Kurbelwelle, 1.69 : 1, 2.66 bar Ladedruck absolut, 35 l/h bei 100 %, 19 l/h bei 60 %,
     Wastegate öffnet bei Druckausfall, Puffbatterie 30 min. Lehrwerte: kritische Höhe, Drehzahlplan, Zwischenwerte. */
  const A = { kw: 123.5, rpm: 2300, ratio: 1.69, map: 2.66, crit: 10000, rail: 1600, ceil: 18000, fuel: 0.8 };
  const aW = dTof(A.map * 29.53 / isa(A.crit).p, isa(A.crit).TK);
  // o: { lever 0..1, ft, ecu: 'A'|'B', gate: true (Druck da), power: 'ok'|'backup'|'off', clt: Kühlmittel °C }
  function ae(o) {
    const ft = o.ft || 0, lev = clamp(o.lever, 0, 1), a = isa(ft), on = o.power !== 'off';
    if (!on) return { on: false, load: 0, kw: 0, prop: 0, crank: 0, map: a.hPa / 1000, rail: 0, inj: 0, ff: 0, gate: 1, pr: 1, lam: 0, lim: false, t2: a.T, t3: a.T };
    const want = lerp(1.15, A.map, lev), cap = a.hPa / 1000 * prOf(o.gateFail ? aW * 0.12 : aW, a.TK), map = Math.min(want, Math.max(a.hPa / 1000 * 0.98, cap)), lim = map < want - 0.02;
    const load = lim ? Math.min(lev, clamp((map - 0.55) / (A.map - 0.55), 0.1, 1)) : lev, prop = o.lever < 0.02 ? 1000 : lerp(1700, A.rpm, smooth(load, 0.1, 1));
    const kw = A.kw * (0.02 + 0.98 * load), ff = 3.5 + (kw < A.kw * 0.6 ? (kw / (A.kw * 0.6)) * 15.5 : 15.5 + (kw / A.kw - 0.6) / 0.4 * 16);
    const pr = map / (a.hPa / 1000), dT = dTof(pr, a.TK), t2 = a.T + dT;
    return { on, load, kw, prop, crank: prop * A.ratio, map, want, rail: lerp(350, A.rail, load), inj: load, ff, gate: o.gateFail ? 1 : lim ? 0 : clamp(1 - Math.pow(dT / aW, 0.75), 0, 1), pr, lam: lerp(4.6, 1.5, load), lim, t2, t3: t2 - 0.65 * (t2 - a.T) };
  }
  // Leistung über der Höhe zum Vergleich (Anteil der Startleistung)
  const curve = { na: ft => turbo(ft, { sys: 'na' }).pw, auto: ft => Math.min(1, turbo(ft, {}).pw), super: ft => supercharger(ft).pw, dsl: ft => ae({ lever: 1, ft }).kw / A.kw };
  // spezifischer Verbrauch g/kWh: AE300 aus 35 l/h bei 123.5 kW; Benzin Lehrwert
  const SFC = { dsl: 35 * A.fuel * 1000 / A.kw, gas: 285 };
  return { clamp, lerp, smooth, isa, E, turbo, critAlt, supercharger, SC, cool, COOL_T, IDLE, COKE, CYL, IVC, EVO, piston, vol, cycle, valves, stroke, A, ae, curve, SFC, TREF, W0 };
})();
if (typeof module !== 'undefined') module.exports = R;
