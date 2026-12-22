// Rechenkern: Atmosphäre, Zapfluft am Verdichter, Netz der A321neo (Quellen, Ventile, Verbraucher), Klimagerät (Bootstrap mit Wasserabscheider),
// Mischer und Heissluftbeimischung, Kabinenluft (Frischluft, CO2, Feuchte, Rauch). Vereinfachte Lehrwerte, kein Herstellermodell.
const R = (function () {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, u) => a + (b - a) * u, smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const K = 273.15, PSI = 14.696, KAP = 0.2857;
  // Standardatmosphäre: T in °C, p in psi; dT = Abweichung von ISA
  function isa(ft, dT) { const h = ft * 0.3048, t = h < 11000 ? 15 - 0.0065 * h : -56.5, p = h < 11000 ? Math.pow(1 - 2.25577e-5 * h, 5.25588) : 0.22336 * Math.exp(-(h - 11000) / 6341.6); return { T: t + (dT || 0), p: p * PSI }; }
  const tat = (sat, M) => (sat + K) * (1 + 0.2 * M * M) - K;

  /* ---------- Zapfstellen am Verdichter ----------
     th: Leistung 0 (Leerlauf) bis 1 (Startleistung). ip, hp: Druck über der Umgebung (psi) und Temperatur (°C) an beiden Zapfstellen. */
  const MACH = ft => lerp(0.25, 0.78, smooth(ft, 1500, 30000));
  function ports(th, ft) {
    const a = isa(ft), M = MACH(ft), T0 = tat(a.T, M) + K, p0 = a.p * Math.pow(1 + 0.2 * M * M, 3.5), q = clamp(th, 0, 1), hi = 1 + 0.25 * smooth(ft, 5000, 35000);      // in der Höhe dreht der Verdichter bezogen auf die kalte Luft schneller
    const ri = lerp(2.3, 8.4, Math.pow(q, 0.8)) * hi, rh = lerp(6.2, 30, Math.pow(q, 0.9)) * hi, t = r => T0 * Math.pow(r, KAP / 0.9) - K;
    return { ip: { p: ri * p0 - a.p, T: t(ri) }, hp: { p: rh * p0 - a.p, T: t(rh) }, amb: a, fan: T0 * Math.pow(1 + 0.45 * q, KAP / 0.9) - K };
  }
  const HPV = 36, PRV = 44, OPV = 75, PCT = 200;                              // Regeldruck HP-Ventil, Druckregelventil, Überdruckventil, Zieltemperatur
  const OVH = [[290, 5], [270, 15], [257, 55]];                               // Übertemperatur: Grenze in °C und Zeit in s
  // Zapfluft eines Triebwerks. o: { on, prvStuck, favStuck }
  function bleed(th, ft, o) {
    o = o || {}; const P = ports(th, ft), useHp = P.ip.p < HPV, src = useHp ? P.hp : P.ip, up = useHp ? Math.max(P.ip.p, Math.min(P.hp.p, HPV)) : P.ip.p; let opv = 1, prv, reg;
    if (o.prvStuck) { prv = 1; reg = up; if (up > OPV) { opv = 0; reg = 0; } } else { reg = Math.min(PRV, up); prv = clamp(0.22 + 0.78 * reg / Math.max(up, 1), 0, 1); }
    const Tin = src.T, on = o.on !== false && up > 8; if (!on) { prv = 0; reg = 0; }
    const fav = !on || o.favStuck ? 0 : clamp((Tin - PCT) / 260, 0.0, 1), Tout = o.favStuck ? Tin : Math.min(Tin, PCT);
    return { P, useHp, up, reg, prv, opv, fav, Tin, Tout: on ? Tout : 15, on, src };
  }
  // Ausfall der Kühlluft: Temperatur hinter dem Vorkühler über der Zeit, Abschaltung nach der ersten erreichten Grenze
  function overheat(th, ft) {
    const T1 = bleed(th, ft, { favStuck: true }).Tin, tau = 14, T = t => PCT + (T1 - PCT) * (1 - Math.exp(-Math.max(0, t - 4) / tau)); let trip = Infinity, by = 0; const since = [0, 0, 0];
    for (let t = 0; t < 300 && trip === Infinity; t += 0.1) OVH.forEach(([lim, s], i) => { if (T(t) > lim) { since[i] += 0.1; if (since[i] >= s && t < trip) { trip = t; by = lim; } } else since[i] = 0; });
    return { T1, trip, by, at: t => t < trip ? T(t) : T(trip) - (T(trip) - 90) * (1 - Math.exp(-(t - trip) / 12)) };
  }
  // Was die Entnahme kostet (Lehrwerte): Anstieg der Abgastemperatur in °C bei gleichem Schub
  const price = o => (o.packs || 0) * 6 + (o.wai ? 12 : 0) + (o.eai ? 6 : 0);

  /* ---------- Netz der A321neo ----------
     o: { e1, e2: Triebwerk läuft; b1, b2: Zapfluftschalter; apu: APU-Zapfluft; gnd: Bodengerät; xb: 'auto' | 'open' | 'shut'; p1, p2: Klimageräte; wai: Flügelenteisung; leak: '' | 'w1' | 'py1' | 'apu'; fire1; start: 0 | 1 | 2 } */
  function net(o) {
    const r = {}, leak = o.leak || ''; r.apu = !!o.apu && leak !== 'apu'; r.gnd = !!o.gnd;
    r.v1 = !!(o.e1 && o.b1 && !r.apu && !o.fire1 && leak !== 'w1' && leak !== 'py1' && o.start !== 1); r.v2 = !!(o.e2 && o.b2 && !r.apu && o.start !== 2);
    r.xb = o.xb === 'open' ? true : o.xb === 'shut' ? false : r.apu && !leak; if (leak && !o.start) r.xb = false;
    const L0 = leak === 'w1' ? false : r.v1 || r.apu || r.gnd, R0 = r.v2; r.L = L0 || (r.xb && R0 && leak !== 'w1'); r.R = R0 || (r.xb && L0);
    const nS = [r.v1, r.v2, r.apu, r.gnd].filter(Boolean).length; r.wai = o.wai ? { l: r.L, r: r.R } : { l: false, r: false };
    const want = (p, s) => !!p && s && !o.start; r.p1 = want(o.p1, r.L); r.p2 = want(o.p2, r.R); r.st = o.start === 1 ? r.L : o.start === 2 ? r.R : false;
    const one = nS === 1 && (r.v1 || r.v2); r.over = one && r.xb && o.wai && r.p1 && r.p2; r.pL = r.L ? r.over ? 27 : r.apu ? 40 : 44 : 0; r.pR = r.R ? r.over ? 27 : r.apu ? 40 : 44 : 0; r.n = (r.p1 ? 1 : 0) + (r.p2 ? 1 : 0);
    // Woher kommt die Luft jeder Seite: Anteil aus Triebwerk 1 (für Öldämpfe)
    const sL = [r.v1 ? 1 : 0, r.apu ? 1 : 0, r.gnd ? 1 : 0, r.xb && r.v2 ? 1 : 0], sR = [r.v2 ? 1 : 0, r.xb && r.v1 ? 1 : 0, r.xb && (r.apu || r.gnd) ? 1 : 0], n = a => Math.max(1, a.reduce((x, y) => x + y, 0)); r.f1L = r.L ? sL[0] / n(sL) : 0; r.f1R = r.R ? sR[1] / n(sR) : 0; return r;
  }

  /* ---------- Klimagerät ----------
     Sättigung: Wasser je kg trockene Luft (g/kg) bei T (°C) und p (bar) */
  const psat = T => T >= 0 ? 6.112 * Math.exp(17.62 * T / (243.12 + T)) : 6.112 * Math.exp(22.46 * T / (272.62 + T));
  const wsat = (T, bar) => { const e = Math.min(psat(T), bar * 900); return 622 * e / (bar * 1000 - e); };
  const EC = 0.76, ET = 0.8, FAN = 0.16, LAT = 2.5;                           // Wirkungsgrade, Leistungsanteil des Gebläses, K je g/kg Kondensat
  // i: { Tb: Zapfluft °C, Tr: Stauluft °C, w: g/kg, ram: 0 bis 1 Klappe, by: 0 bis 1 Bypassventil, pin: bar am Eintritt, pc: bar Kabine, block: Wärmetauscher verschmutzt }
  function pack1(i) {
    const e = clamp(i.ram, 0, 1), k = i.block ? 0.42 : 1, e1 = (0.2 + 0.56 * Math.sqrt(e)) * k, e2 = (0.2 + 0.64 * Math.sqrt(e)) * k, T1 = i.Tb, pin = i.pin || 2.7, pc = i.pc || 1.02;
    const T2 = T1 - e1 * (T1 - i.Tr), f = 1 - 0.55 * i.by; let pr = 1.5, S = null, Tt = -10;      // Bypass: ein Teil der Luft geht nicht durch Verdichter und Turbine
    for (let n = 0; n < 60; n++) {
      const T3 = (T2 + K) * (1 + (Math.pow(pr, KAP) - 1) / EC) - K, p3 = (pin - 0.12) * pr * lerp(1, 0.86, i.by), T4 = T3 - e2 * (T3 - i.Tr), p4 = p3 - 0.15;
      let T5 = T4, T6 = T4, T8 = T4, w6 = i.w;
      for (let m = 0; m < 12; m++) { T5 = T4 - 0.45 * (T4 - T6); const Tc = T5 - 0.62 * (T5 - Tt); const dry = Math.min(i.w, wsat(Tc, p4)), dw = i.w - dry; T6 = Tc + dw * LAT * 0.45; T6 = Math.min(T5, T6); w6 = Math.min(i.w, wsat(T6, p4)); T8 = T6 + 0.45 * (T4 - T6) ; }
      const rt = Math.max(1.05, (p4 - 0.15) / (pc + 0.08)), dT = (T8 + K) * (1 - Math.pow(rt, -KAP)) * ET, wt = Math.min(w6, wsat(T8 - dT, pc)); const T9 = T8 - dT + (w6 - wt) * LAT * 0.8;
      const need = (T3 - T2) * (1 + FAN), err = dT * f - need * f; pr = clamp(pr + err * 0.004, 1.02, 2.2); Tt = lerp(Tt, T9, 0.5);
      const mix = lerp(T9, T2, 0.42 * i.by), T10 = mix + 0.62 * (T5 - mix) * 0.42;
      S = { T1, T2, T3, T4, T5, T6, T8, T9, mix, T10, pr, rt, p1: pin, p3, p4, pc, w: i.w, w6, water: Math.max(0, i.w - w6) };
    } return S;
  }
  // Regelung: Austrittstemperatur `want`; zuerst schliesst die Stauluftklappe, dann öffnet das Bypassventil weiter (beide laufen gemeinsam)
  function pack(o) {
    const base = { Tb: o.Tb === undefined ? 200 : o.Tb, Tr: o.Tr, w: o.w || 0, pin: o.pin || 2.7, pc: o.pc || 1.02, block: o.block }, set = u => { const ram = o.shut ? 0 : o.ram !== undefined ? o.ram : lerp(1, 0.12, smooth(u, 0, 0.8)), by = o.by !== undefined ? o.by : clamp(u, 0, 1); return Object.assign(pack1(Object.assign({}, base, { ram, by })), { ram, by, u }); };
    if (o.want === undefined) return set(o.by || 0); let a = 0, b = 1, S = set(0); if (S.T10 >= o.want) return Object.assign(S, { sat: true });
    for (let n = 0; n < 14; n++) { const m = (a + b) / 2; S = set(m); if (S.T10 < o.want) a = m; else b = m; } return S;
  }
  const FLOW = { lo: 0.8, norm: 1, hi: 1.2 }, KGS = 0.72;                      // Frischluft je Klimagerät bei NORM in kg/s
  const waterLh = (S, n) => S.water / 1000 * KGS * 3600 * (n || 1);           // Liter Wasser je Stunde und Klimagerät
  const DAY = { hot: { n: 'Hot, humid day', T: 35, w: 20, ft: 0 }, std: { n: 'Standard day', T: 15, w: 7, ft: 0 }, cold: { n: 'Winter day', T: -10, w: 1.2, ft: 0 }, cru: { n: 'Cruise', T: -56, w: 0.02, ft: 35000, M: 0.78 } };
  const ramT = d => DAY[d].M ? tat(DAY[d].T, DAY[d].M) : DAY[d].T;

  /* ---------- Mischer und Kabinenzonen ----------
     o: { set: [Cockpit, vorn, hinten] °C, pax: 0 bis 1, out: Hauttemperatur °C, recirc, trim: 'ok'|'off'|'stuck', packs: 0..2, day } */
  const ZN = ['Cockpit', 'Forward cabin', 'Aft cabin'], ZM = [0.14, 0.41, 0.45], RC = 0.4;     // Anteil am Luftstrom, Umluftanteil
  function zones(o) {
    const out = o.out, n = o.packs === undefined ? 2 : o.packs, fl = (n === 2 ? FLOW[o.flow || 'norm'] * 2 : n === 1 ? 1.2 : 0) * KGS, rc = o.recirc === false ? 0 : RC, tot = fl / (1 - rc);
    const seats = [0, 88, 97], Q = [0, 1, 2].map(i => (i ? seats[i] * o.pax * 78 + 900 + (24 - out) * -[0, 32, 38][i] : 3200 + (24 - out) * -14));   // Wärme aus Menschen und Geräten, minus Verlust durch die Haut (W)
    const need = Q.map((q, i) => o.set[i] - q / Math.max(1, ZM[i] * tot * 1005)), mixW = clamp(Math.min(...need), 2, 40), tr = 24; let packT = (mixW - rc * tr) / (1 - rc), Tmin = o.Tmin === undefined ? -12 : o.Tmin; packT = clamp(packT, Tmin, 60);
    const mix = n ? (1 - rc) * packT + rc * tr : tr, Tb = 190, sup = [0, 1, 2].map(i => o.trim === 'off' ? mix : o.trim === 'stuck' && i === 1 ? 95 : Math.max(mix, need[i])), trim = sup.map(s => clamp((s - mix) / (Tb - mix), 0, 1));
    const T = sup.map((s, i) => n ? s + Q[i] / (ZM[i] * tot * 1005) : null); return { Q, need, packT, mix, sup, trim, T, fresh: fl, tot, rc };
  }

  /* ---------- Kabinenluft ---------- */
  const PAX = 194, VOL = 155, VCO2 = 0.31, LIM = 0.25;                        // Personen, m³ Kabine, Liter CO2 je Minute und Person, vorgeschriebene Frischluft kg/min
  const rhoCab = 1.0;                                                         // kg/m³ bei 6,000 bis 8,000 ft Kabinenhöhe
  function air(o) {                                                          // o: { packs, flow, pax }
    const kgs = (o.packs === 2 ? FLOW[o.flow || 'norm'] * 2 : o.packs === 1 ? 1.2 : 0) * KGS, n = Math.max(1, PAX * (o.pax === undefined ? 1 : o.pax)), per = kgs * 60 / n, lpm = kgs * 60 / rhoCab * 1000;
    const co2 = kgs ? 420 + n * VCO2 / lpm * 1e6 : Infinity, tau = kgs ? VOL / (kgs / rhoCab) / 60 : Infinity, w = 0.05 + (kgs ? n * 55 / 3600 / kgs : 0), rh = kgs ? Math.min(100, w / wsat(23, 0.78) * 100) : null, up = n * VCO2 / 1000 / VOL * 1e6;   // up: ppm je Minute ohne Frischluft
    return { kgs, per, co2, tau, change: kgs ? 60 / tau : 0, rh, up, ok: per >= LIM, n };
  }
  // CO2 über der Zeit nach dem Abschalten der Klimageräte (min) und nach dem Wiedereinschalten bei t1
  function co2At(t, o, t1) { const A = air(o), B = air({ packs: 0, pax: o.pax }), c = A.co2 + B.up * Math.min(t, t1); return t <= t1 ? c : A.co2 + (c - A.co2) * Math.exp(-(t - t1) / A.tau); }
  const TCO = 30, T1CO = 20;
  // Rauch oder Öldampf: src 'e1' (Triebwerk 1), 'cab' (Kabine). Lösung in Schritten; act: Zeitpunkt der Massnahme (min) und die Massnahme
  const TSM = 12;
  function smoke(o) {
    const L = [], dt = 0.02, tau = 2.4; let c = 0; for (let t = 0; t <= TSM + 1e-6; t += dt) {
      const done = o.at !== undefined && t >= o.at, m = done ? o.act : '', src = o.src === 'e1' ? (m === 'p1' || m === 'b1' ? 0 : 0.5 * (t > 0.5 ? 1 : 0)) : t > 0.5 && t < 5 ? 0.42 : 0, vent = m === 'p1' || m === 'b1' ? 0.6 : 1;
      c += dt * (o.src === 'e1' ? vent * (src * 2 - c) / tau * (src ? 1 : 1) : src - c * vent / tau); c = Math.max(0, c); if (Math.round(t / dt) % 5 === 0) L.push({ t, c }); } return L;
  }
  const ozone = o => o.conv ? 0.05 : 0.6;                                     // ppm in der Kabine über FL320 (Beispiel): mit und ohne Wandler

  /* ---------- Dampfkälteanlage ---------- */
  function vapour(o) { const q = o.valve === undefined ? 1 : o.valve; return { hi: 14, lo: 3, Th: 78, Tl: 52, Tc: 3, Te: 9, Tair: 32, Tout: lerp(27, 11, q) }; }
  return { clamp, lerp, smooth, K, isa, tat, ports, HPV, PRV, OPV, PCT, OVH, bleed, overheat, price, net, psat, wsat, pack1, pack, FLOW, KGS, waterLh, DAY, ramT, ZN, ZM, RC, zones, air, PAX, LIM, co2At, TCO, T1CO, smoke, TSM, ozone, vapour };
})();
if (typeof module !== 'undefined') module.exports = R;
