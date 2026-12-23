// Rechenkern, auch mit node prüfbar: Atmosphäre und Feuchte, Vergaser (Lochkörper Venturi und Drosselklappe), Temperaturen im
// Vergaser, Eis, Vorwärmung, Gemisch, EGT und CHT, Verteilung auf vier Zylinder, Propeller, einfacher Flug der Cessna 172.
// Vorbild ist der Lycoming O-320 (160 hp bei 2,700 rpm, 5.24 l). SI-Einheiten, Temperaturen in °C, Höhen in ft.
const R = (function () {
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u, smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const RL = 287.05, KT = 0.5144, CP = 1005;
  const isa = ft => { const h = ft * 0.3048, T = 15 - 0.0065 * h, p = 101325 * Math.pow(1 - 0.0065 * h / 288.15, 5.2559); return { T, p, rho: p / RL / (T + 273.15) }; };
  // Feuchte: Dampfdruck über Wasser und über Eis (Pa), Gramm Wasser je kg Luft
  const es = T => 611.2 * Math.exp(17.62 * T / (243.12 + T)), ei = T => 611.2 * Math.exp(22.46 * T / (272.62 + T)), grams = (e, p) => 622 * e / Math.max(1, p - e);
  const rh = (T, Td) => clamp(es(Td) / es(T), 0, 1), dew = (T, h) => { const a = Math.log(clamp(h, 0.01, 1)) + 17.62 * T / (243.12 + T); return 243.12 * a / (17.62 - a); };

  /* ---------- Motor und Vergaser ---------- */
  const E = { hp: 160, rpm: 2700, vd: 5.24e-3, A: 1.15e-3, idle: 0.03, afr: 14.7, cht: 260, D: 1.905 };
  const area = thr => E.A * (E.idle + (1 - E.idle) * Math.pow(clamp(thr, 0, 1), 1.7));          // freier Querschnitt an der Klappe, m²
  const KA = 4e-5;                                                                             // so viel Querschnitt nimmt ein Gramm Eis weg, m²
  const psi = r => { r = clamp(r, 0.5283, 1); return Math.sqrt(7 * (Math.pow(r, 1.42857) - Math.pow(r, 1.714286))); };
  // Mischungshebel 1 = voll reich, unter 0.08 = Leerlaufabschaltung
  const lever = m => m < 0.08 ? 0 : lerp(0.44, 1, (m - 0.08) / 0.92);
  /* Luft durch Filter, Venturi und Klappe bei der Drehzahl rpm. o: { thr, ft, T, heat 0..1, rise, ice (g), imp 0..1 } */
  function breathe(rpm, o) {
    const pa = isa(o.ft || 0).p, h = o.heat || 0, Ti = o.T + h * (o.rise || 0) + 273.15, rho = pa / RL / Ti, ice = o.ice || 0, Av = Math.max(E.A * 0.1, E.A - ice * KA * 0.3), At = Math.max(1.5e-6, area(o.thr) - ice * KA * 0.85), Af = lerp(Math.max(2e-5, 3.2e-3 * (1 - (o.imp || 0))), 2.4e-3, h);
    const A = 1 / Math.sqrt(1 / (At * At) + 0.25 / (Av * Av) + 1 / (Af * Af)) * 1.16, n = Math.max(1, rpm / 60), sw = 0.87 * E.vd * n / 2, Tm = lerp(Ti, 305, 0.3) - 8;
    let a = 0.02, b = 0.9999; for (let i = 0; i < 24; i++) { const r = (a + b) / 2, in_ = pa * A / Math.sqrt(RL * Ti) * psi(r), out = sw * pa * r / RL / Tm; if (in_ > out) a = r; else b = r; }
    const r = (a + b) / 2, mdot = sw * pa * r / RL / Tm; return { r, map: pa * r, inHg: pa * r / 3386.39, mdot, rho, Ti: Ti - 273.15, pa, At, Av, vv: mdot / rho / Av };
  }
  // Verhältnis Benzin zu Luft, 1 = chemisch richtig. Der Vergaser misst nach Volumen: dünne Luft → reicher
  function phiOf(b, o) { const eco = 0.1 * smooth(o.thr, 0.86, 0.97), idle = 0.05 * (1 - smooth(o.thr, 0.05, 0.25)); return (1.31 + eco + idle) * lever(o.mix) * Math.sqrt(1.225 / b.rho) * (1 + 0.012 * (o.ice || 0)); }
  // Leistung je Luftmenge über dem Gemisch; bester Wert bei 12.7 : 1
  const PB = 14.7 / 12.7;
  function powF(f) { if (f <= 0) return 0; const d = f - PB, v = d > 0 ? 1 - 1.05 * d * d : 1 - 1.15 * d * d + 2.1 * d * d * d; return clamp(v, 0, 1) * smooth(f, 0.62, 0.74) * (1 - smooth(f, 1.85, 2.2)); }
  // EGT unter dem Höchstwert, °C. Höchstwert knapp mager von chemisch richtig
  const egtDrop = f => { const d = f - 1; return d > 0 ? 603 * Math.pow(d, 1.25) : 470 * Math.pow(-d, 1.25); };
  const chtF = f => { const d = f - 1.086; return 1 - (d > 0 ? 0.62 : 1.05) * Math.pow(Math.abs(d), 1.25); };
  const SPR = [1.055, 0.985, 1.015, 0.945];                                                    // Zylinder 1 bis 4: ein Vergaser verteilt nie gleich
  const spread = (thr, heat) => (0.75 + 0.7 * (1 - Math.abs(clamp(thr, 0, 1) - 0.55) * 1.2)) * (1 - 0.35 * (heat || 0));
  const cyls = (f, thr, heat) => SPR.map(s => f * (1 + (s - 1) * spread(thr, heat)));
  /* Alles bei gegebener Drehzahl */
  function at(rpm, o) {
    const b = breathe(rpm, o), phi = phiOf(b, o), c = cyls(phi, o.thr, o.heat), pf = c.map(powF), n = rpm / 60, lit = o.lit === false ? 0 : 1, wet = 1 - 0.55 * clamp(o.water || 0, 0, 1);
    const ind = b.mdot * 1190e3 * (pf[0] + pf[1] + pf[2] + pf[3]) / 4 * wet * lit, fr = 11500 * Math.pow(n / 45, 1.9) + (b.pa - b.map) * E.vd * n / 2 * 0.8, P = ind - fr;
    return Object.assign(b, { phi, c, pf, P, hp: P / 745.7, load: Math.max(0, P / 745.7 / E.hp), fuel: b.mdot * phi / E.afr * 3600, afr: phi > 0.01 ? E.afr / phi : 99, rpm });
  }
  // Fester Propeller: Leistung, die er bei Drehzahl und Fahrt aufnimmt (W), und Schub (N)
  const JP = 0.98; function prop(rpm, v, rho) { const n = Math.max(3, rpm / 60), J = v / n / E.D, q = Math.pow(Math.abs(J / JP), 3), cp = 0.069 * (1 - q), ct = 0.1 * (1 - Math.pow(Math.abs(J / 0.95), 2.36)); return { P: rho * n * n * n * Math.pow(E.D, 5) * Math.max(-0.05, cp), T: rho * n * n * Math.pow(E.D, 4) * Math.max(-0.045, ct) }; }
  // Drehzahl im Gleichgewicht. cs: Verstellpropeller hält o.set, solange die Leistung reicht
  function steady(o) { const rho = isa(o.ft || 0).rho, v = o.v || 0, f = n => { const a = at(n, o); return a.P - prop(n, v, rho).P; }; if (o.cs) { const a = at(o.set || 2400, o); if (a.P > 11000) return o.set || 2400; } let a = 60, b = 3400; if (f(a) < 0 && f(500) < 0) return v > 25 ? wind(v) : 0; if (f(a) < 0) a = 500; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (f(m) > 0) a = m; else b = m; } return (a + b) / 2; }
  const wind = v => Math.max(0, v / 0.98 / E.D * 60 * 0.62);                                    // Propeller wird vom Fahrtwind gedreht
  /* ---------- Temperaturen im Vergaser ---------- */
  function temps(a, o) {
    const dv = Math.min(12, a.vv * a.vv / 2 / CP), df = Math.min(a.phi, 1.7) / E.afr * clamp(0.64 + 0.004 * (a.Ti - 15), 0.42, 0.8) * 350e3 / CP * (a.phi > 0 ? 1 : 0), dt = 0.28 * (a.Ti + 273) * (1 - Math.pow(Math.max(a.r, 0.36), 0.2857)), body = o.lit === false ? 1.5 : 4;
    return { in: a.Ti, dv, df, dt, ven: a.Ti - dv, mix: a.Ti - 0.5 * dv - df, cold: a.Ti - 0.5 * dv - df - dt + body, drop: 0.5 * dv + df + dt - body };
  }
  /* Eis: Gramm je Sekunde. Wasser, das die kalte Luft nicht mehr tragen kann, bleibt zum Teil an Klappe und Wand hängen */
  function iceRate(a, tp, o) {
    const p = a.pa, w = grams(es(Math.min(o.Td, o.T)), p) + (o.T - o.Td < 0.6 ? 1.2 : 0), c = tp.cold, tm = c + 0.3 * (o.heat || 0) * Math.max(0, a.Ti - c);   // warme Luft leckt das Eis auch dann weg, wenn das Gemisch noch kalt ist
    if (tm > 0) return { grow: 0, melt: 0.0048 * tm, ex: 0, w };
    const ex = Math.max(0, w - grams(ei(c), p * Math.max(a.r, 0.5))), stick = 0.036 * smooth(c, -46, -28) * smooth(a.Ti, -20, -6);
    // Trockener Schnee unter -8 °C fliegt durch. Halb angewärmt schmilzt er im Kasten und friert an der Klappe fest
    const snow = o.wet && o.T < -8 ? 2.2 * smooth(a.Ti, -7, 3) : 0; return { grow: a.mdot * (ex * stick + snow * 0.036), melt: 0, ex: ex + snow, w };
  }
  /* Vereisungsdiagramm: wie schnell geht der Querschnitt an der Klappe verloren (Anteil je Minute) */
  const CR = { thr: 0.46, mix: 1, v: 52, rpm: 2300 }, DE = { thr: 0.12, mix: 1, v: 38, rpm: 1500 };
  function loss(T, Td, c) { const o = { thr: c.thr, mix: c.mix, T, Td: Math.min(T, Td), ft: 2000, heat: 0, ice: 0 }, a = at(c.rpm, o), tp = temps(a, o); return iceRate(a, tp, o).grow * 60 * KA / a.At; }
  const LV = { cr2: 0.045, cr3: 0.135, de3: 0.06, lo: 0.010 };
  // 4 ernst bei jeder Leistung · 3 mässig im Reiseflug, ernst im Sinkflug · 2 ernst im Sinkflug · 1 leicht · 0 keins
  function zone(T, Td) { if (Td > T + 0.01) return -1; const c = loss(T, Td, CR), d = loss(T, Td, DE); return c > LV.cr3 && d > LV.de3 ? 4 : c > LV.cr2 && d > LV.de3 ? 3 : d > LV.de3 ? 2 : c > LV.lo || d > LV.lo * 2 ? 1 : 0; }

  /* ---------- Ein Schritt. e: Zustand, c: Bedienung und Wetter, dt: Bildzeit (s), fast: Zeitraffer für Eis, Wärme und Flug ---------- */
  const fresh = o => Object.assign({ rpm: 2300, ice: 0, imp: 0, muff: 48, water: 0, cht: 190, lit: true, stop: 0, t: 0, h: 0, v: 50, vs: 0, x: 0 }, o);
  function step(e, c, dt, fast) {
    const s = dt * (fast || 1), o = { thr: c.thr, mix: c.mix, ft: c.fly ? e.h : c.ft || 0, T: c.T, Td: c.Td, heat: c.heat || 0, rise: e.muff, ice: e.ice, imp: e.imp, lit: e.lit, water: e.water, v: c.fly ? e.v : c.v === undefined ? 50 : c.v, cs: c.cs, set: 2400, wet: c.wet };
    e.t += s;
    // Drehzahl
    const n1 = steady(o), a0 = at(Math.max(300, n1), o), firing = a0.phi > 0.66 && a0.phi < 2.05 && a0.mdot > 0.0035;
    if (e.lit && (!firing || n1 < 330 && c.key !== false)) { e.stop += dt; if (e.stop > 0.6) e.lit = false; } else if (e.lit) e.stop = 0;
    if (!e.lit && firing && c.key !== false && o.v > 25 && a0.at !== 0) { const t = at(Math.max(300, wind(o.v)), Object.assign({}, o, { lit: true })); if (t.P > 1500) { e.lit = true; e.stop = 0; } }
    e.rpm += (n1 - e.rpm) * (1 - Math.exp(-dt / 0.55)); o.lit = e.lit;
    const a = at(Math.max(60, e.rpm), o), tp = temps(a, o); e.a = a; e.tp = tp;
    // Eis wächst oder schmilzt; das Schmelzwasser läuft in den Motor
    const ir = iceRate(a, tp, o); e.ir = ir; const m0 = e.ice; let k = Math.max(1, Math.ceil(s / 2)); for (let i = 0; i < k; i++) { e.ice += (ir.grow - (e.ice > 0 ? ir.melt * (0.35 + 0.65 * smooth(e.ice, 0, 4)) : 0)) * s / k; } e.ice = clamp(e.ice, 0, 26);
    if (!e.lit && e.rpm < 200) e.ice = Math.min(e.ice, m0); const gone = Math.max(0, m0 - e.ice) / Math.max(1e-6, s); e.water += (clamp(gone / 0.17, 0, 1) * 0.42 - e.water) * (1 - Math.exp(-dt / 0.6));
    // Schlageis auf dem Filter: nur in sichtbarer Nässe bei Frost
    if (c.wet && c.T <= 1 && c.T > -9 && !(c.heat > 0.5)) e.imp = clamp(e.imp + s * 0.0021, 0, 0.985); else if (c.T > 1 || !c.wet) e.imp = Math.max(0, e.imp - s * 0.004);
    // Heizmantel um den Auspuff: warm, solange der Motor arbeitet
    const load = e.lit ? a.load : 0; e.muff += (62 * (0.36 + 0.64 * Math.min(1, load / 0.92)) * (e.lit ? 1 : 0) - e.muff) * (1 - Math.exp(-s / 75));
    // Zylinderkopf, Abgas
    const cool = 0.8 + 0.2 * clamp(o.v / 50, 0.3, 1.3), chtT = c.T + (load > 0 || e.lit ? 60 + 172 * Math.pow(Math.max(0.02, load), 0.62) * chtF(a.phi) / cool : 0); e.cht += (chtT - e.cht) * (1 - Math.exp(-s / 45));
    const pk = 655 + 185 * Math.pow(Math.max(0.03, load), 0.6); e.egtPk = pk; e.egt4 = a.c.map((f, i) => !e.lit || a.pf[i] < 0.02 ? c.T + 80 : pk - egtDrop(f) - 120 * e.water); e.egt = (e.egt4[0] + e.egt4[1] + e.egt4[2] + e.egt4[3]) / 4;
    const lean = Math.min(...a.c), rich = Math.max(...a.c); e.rough = !e.lit ? 0 : clamp(Math.max(smooth(-lean, -0.83, -0.70), smooth(rich, 1.62, 1.95), e.water * 1.5, smooth(e.ice * KA / area(c.thr), 0.6, 0.95) * 0.7), 0, 1);
    e.deto = e.lit && load > 0.76 ? clamp((1.12 - lean) * 5, 0, 1) * smooth(load, 0.76, 0.86) : 0;
    e.blk = clamp(e.ice * KA * 0.85 / area(c.thr), 0, 1);
    if (c.fly) fly(e, c, s);
    return e;
  }
  /* ---------- Flug: Höhe halten oder mit fester Fahrt sinken, 1,043 kg ---------- */
  const W = 1043 * 9.81, SW = 16.2;
  function fly(e, c, s) {
    const n = Math.max(1, Math.ceil(s / 0.25)), dt = s / n; for (let i = 0; i < n; i++) {
      const rho = isa(e.h).rho, q = 0.5 * rho * e.v * e.v, cl = W / q / SW, D = q * SW * (0.036 + 0.058 * cl * cl), th = e.lit || e.v > 25 ? (e.lit ? prop(e.rpm, e.v, rho).T : -120) : -90, ex = (th - D) / W;
      let g = 0; const vt = (c.kt || 90) * KT * Math.sqrt(1.225 / rho);
      if (c.fly === 'lvl') { const up = clamp((c.alt - e.h) * 0.3048 * 0.02, -2.5, 2.5) / Math.max(20, e.v); g = e.v < 68 * KT ? Math.min(up, ex - (68 * KT - e.v) * 0.03) : up; } else g = clamp(ex + (e.v - vt) * 0.02, -0.16, 0.16);
      e.v = Math.max(24, e.v + 9.81 * (ex - g) * dt); e.gam = (e.gam || 0) + (g - (e.gam || 0)) * Math.min(1, dt / 1.5); e.vs = e.v * e.gam / 0.3048 * 60; e.h += e.vs / 60 * dt; e.x += e.v * dt;
      if (e.h < (c.floor || 0)) { e.h = c.floor || 0; e.low = true; }
    }
  }
  const curve = (() => { const L = []; for (let i = 0; i <= 120; i++) { const f = lerp(1.55, 0.7, i / 120); L.push([f, powF(f), -egtDrop(f), chtF(f), powF(f) / f]); } return L; })();   // fett → mager
  // Mischungshebel, der bei diesem Zustand das gesuchte Verhältnis ergibt
  function mixFor(phi, o) { let a = 0.09, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2, q = Object.assign({}, o, { mix: m }), n = steady(q); if (at(Math.max(400, n), q).phi < phi) a = m; else b = m; } return Math.round((a + b) * 500) / 1000; }

  /* ---------- Ein Zylinder über 720° Kurbelwinkel, mit Gemisch phi ---------- */
  const D = Math.PI / 180, IVC = 230, EVO = 500, CYL = { bore: 130, stroke: 98.4, rod: 1.65, cr: 8.5, spark: 335 };
  const piston = th => { const a = th * D, l = CYL.rod * 2; return (1 - Math.cos(a)) / 2 + (l - Math.sqrt(l * l - Math.sin(a) * Math.sin(a))) / 2; }, vol = th => 1 / (CYL.cr - 1) + piston(th);
  // Brenndauer in Grad: am kürzesten leicht reich
  const burnDur = f => 52 * (1 + 5.5 * Math.pow(Math.max(0, 1.12 - f), 1.6) + 1.3 * Math.pow(Math.max(0, f - 1.12), 1.6)), memo = {};
  function cycle(load, phi, knock) {
    const key = [load.toFixed(2), phi.toFixed(2), knock ? 1 : 0].join(); if (memo[key]) return memo[key];
    const pin = lerp(0.35, 0.96, load), tin = 330, p = new Float32Array(721), t = new Float32Array(721), b = new Float32Array(721), dur = burnDur(phi), fire = phi > 0.62 && phi < 2.1, heat = fire ? 2150 * Math.min(phi, 1.05) * (1 - 0.18 * Math.max(0, phi - 1.05)) : 0, V0 = vol(IVC), rm = pin * V0 / tin; let P = pin, pk = 0;
    const wb = th => { const x = (th - CYL.spark) / dur; return !fire || x <= 0 ? 0 : knock && x > 0.42 ? 1 : 1 - Math.exp(-5 * x * x * x); };
    for (let th = 0; th <= 720; th++) { const Vn = vol(th); b[th] = wb(th); if (th <= IVC) { P = pin; t[th] = 57; } else if (th < EVO) { const k = th < CYL.spark + 5 ? 1.33 : 1.27; P = P * Math.pow(vol(th - 1) / Vn, k) + (b[th] - b[th - 1]) * heat * rm / Vn; t[th] = P * Vn / rm - 273; } else { const u = (th - EVO) / 220; P = lerp(P, 1.05, 0.08); t[th] = lerp(t[EVO - 1], 60, Math.min(1, u * 0.4 + (th > 700 ? 0.6 : 0))); } p[th] = P; pk = Math.max(pk, P); }
    return memo[key] = { p, t, b, pk, dur, fire };
  }
  const valves = th => { th = ((th % 720) + 720) % 720; const l = (a, b) => th > a && th < b ? Math.pow(Math.sin(Math.PI * (th - a) / (b - a)), 1.3) : 0; return { in: Math.max(l(-10, IVC), l(710, 935)), ex: Math.max(l(EVO, 735), l(EVO - 720, 15)) }; };
  const stroke = th => ['intake', 'compression', 'power', 'exhaust'][Math.floor((((th % 720) + 720) % 720) / 180)];
  return { clamp, lerp, smooth, isa, es, ei, rh, dew, grams, E, KA, area, lever, breathe, phiOf, powF, egtDrop, chtF, cyls, at, prop, steady, wind, temps, iceRate, loss, zone, CR, DE, LV, fresh, step, curve, mixFor, PB, KT, CYL, IVC, EVO, piston, vol, cycle, burnDur, valves, stroke };
})();
if (typeof module !== 'undefined') module.exports = R;
