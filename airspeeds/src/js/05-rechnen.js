// Rechenkern: Normatmosphäre, Umrechnung IAS → CAS → EAS → TAS → GS und Mach, Übergangshöhe, Steigflugplan, Druck am Pitotrohr,
// statischer Druck am Rumpf, Fragen. Ohne Browser prüfbar (node airspeeds/src/pruefen.js).
// Geschwindigkeiten in kt, Höhen in ft (Druckhöhe), Temperaturen in K, Drücke in Pa.
const KT = 1852 / 3600, FT = 0.3048, G0 = 9.80665, RL = 287.05287, P0 = 101325, T0 = 288.15, RHO0 = 1.225, A0 = Math.sqrt(1.4 * RL * T0) / KT, TROP = 36089.24;
const _cl = (v, a, b) => Math.max(a, Math.min(b, v));
// Druck hängt nur von der Druckhöhe ab, die Temperatur zusätzlich von der Abweichung dT
function air(ft, dT) {
  const h = ft * FT, hT = 11000, t0 = h < hT ? T0 - 0.0065 * h : 216.65, p = h < hT ? P0 * Math.pow(t0 / T0, G0 / (RL * 0.0065)) : 22632.06 * Math.exp(-G0 * (h - hT) / (RL * 216.65));
  const t = t0 + (dT || 0), rho = p / (RL * t); return { t, tc: t - 273.15, p, rho, sig: rho / RHO0, del: p / P0, a: Math.sqrt(1.4 * RL * t) / KT };
}
// Staudruck, wie ihn das Pitotrohr misst (mit Verdichtung), und zurück
const qcM = (M, p) => p * (Math.pow(1 + 0.2 * M * M, 3.5) - 1);
const mQc = (qc, p) => Math.sqrt(5 * (Math.pow(qc / p + 1, 2 / 7) - 1));
const mCas = (cas, ft) => mQc(qcM(cas / A0, P0), air(ft).p);
const casM = (M, ft) => A0 * mQc(qcM(M, air(ft).p), P0);
const easTas = (tas, ft, dT) => tas * Math.sqrt(air(ft, dT).sig), tasEas = (eas, ft, dT) => eas / Math.sqrt(air(ft, dT).sig);
// Alles aus einer Vorgabe: hold = cas | mach | tas | eas | ias, v = Wert; pe = IAS − CAS; wind + = Rückenwind
function speeds(o) {
  const ft = o.ft, dT = o.dT || 0, A = air(ft, dT), pe = o.pe || 0; let M;
  if (o.hold === 'mach') M = o.v; else if (o.hold === 'tas') M = o.v / A.a; else if (o.hold === 'eas') M = tasEas(o.v, ft, dT) / A.a; else M = mCas(o.hold === 'ias' ? o.v - pe : o.v, ft);
  const tas = M * A.a, eas = easTas(tas, ft, dT), cas = casM(M, ft);
  return { ft, dT, M, tas, eas, cas, ias: cas + pe, gs: tas + (o.wind || 0), a: A.a, t: A.t, tc: A.tc, sig: A.sig, p: A.p, rho: A.rho, q: 0.5 * A.rho * Math.pow(tas * KT, 2), qc: qcM(M, A.p), comp: cas - eas };
}
// Übergangshöhe: dort ergeben CAS und Machzahl dieselbe TAS. Hängt nicht von der Temperatur ab.
function crossover(cas, M) { let a = 0, b = 60000; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (mCas(cas, m) < M) a = m; else b = m; } return a; }

/* ---------- Steig- und Sinkflugplan: 250 kt bis FL100, dann CAS, ab der Übergangshöhe Mach ---------- */
const PLAN = { climb: { lo: 250, cas: 290, m: 0.78 }, desc: { lo: 250, cas: 300, m: 0.78 } };
function planAt(ft, P) {
  if (ft < 9000) return { hold: 'cas', v: P.lo, ph: 'lo' }; const x = crossover(P.cas, P.m);
  if (ft < 11000) return { hold: 'cas', v: P.lo + (P.cas - P.lo) * (ft - 9000) / 2000, ph: 'acc' };
  return ft < x ? { hold: 'cas', v: P.cas, ph: 'cas' } : { hold: 'mach', v: P.m, ph: 'mach' };
}

/* ---------- Grenzen (Lehrwerte in der Grösse einer A321neo) ---------- */
const LIM = { VMO: 350, MMO: 0.82, S: 122.6, CLM: 1.45 };
const vmoAt = ft => Math.min(LIM.VMO, casM(LIM.MMO, ft));                       // höchste CAS
const vsEas = t => Math.sqrt(2 * t * 1000 * G0 / (RHO0 * LIM.S * LIM.CLM)) / KT; // Überziehgeschwindigkeit 1 g, glatt, EAS
const vsAt = (t, ft) => speeds({ ft, hold: 'eas', v: vsEas(t) }).cas;

/* ---------- Cessna 172: IAS und CAS (gerundete Lehrwerte nach Art der Tabelle im Flughandbuch) ---------- */
const C172 = [[45, 52.5], [50, 56], [60, 62], [70, 70], [80, 78], [90, 87], [100, 97], [110, 107], [120, 117], [130, 126], [140, 135]];
function c172Cas(ias) { const T = C172; if (ias <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (ias <= T[i][0]) { const u = (ias - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return T[i - 1][1] + u * (T[i][1] - T[i - 1][1]); } return T[T.length - 1][1]; }

/* ---------- Statischer Druck entlang des Rumpfs (Druckbeiwert, vereinfacht) ---------- */
// x = Station ab der Nase in m, L = 44.51. Bug: Stau, dahinter Sog, dann gegen null; Flügel: Sog; Heck: leicht positiv.
const PORT = { fwd: 5.6, bad: 1.84 };
function cpAt(x, o) {
  o = o || {}; const g = (m, s) => Math.exp(-Math.pow((x - m) / s, 2)); let c = 1.0 * Math.exp(-Math.pow(x / 0.55, 1.5)) - 0.30 * g(2.2, 1.35) - 0.28 * g(20, 6.5) + 0.16 * g(40, 4);
  const k = Math.exp(-x / 14);
  return c + k * (0.0042 * ((o.aoa || 2) - 2)) - k * 0.02 * (o.gear || 0);
}
// Falscher statischer Druck p + cp·q → die Anzeige: qc' = qc − cp·q
function portErr(s, cp) { const qi = Math.max(0, s.qc - cp * s.q); return A0 * mQc(qi, P0) - A0 * mQc(s.qc, P0); }

/* ---------- Pitotrohr: Dichte im Staupunkt ---------- */
const stagRho = M => Math.pow(1 + 0.2 * M * M, 2.5), stagT = (M, t) => t * (1 + 0.2 * M * M);

/* ---------- Zufall und Fragen ---------- */
function rng(seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = s * 16807 % 2147483647) / 2147483647; }
const _F = n => Math.round(n).toLocaleString('en-US');
// [Thema, Frage, [richtig, falsch, falsch, falsch], Erklärung]
const QBANK = [
  ['chain', 'In which order do you correct an airspeed on the way from the instrument to the true airspeed?', ['IAS, CAS, EAS, TAS', 'IAS, EAS, CAS, TAS', 'CAS, IAS, EAS, TAS', 'IAS, CAS, TAS, EAS'], 'Position and instrument error first, then compressibility, then density.'],
  ['chain', 'CAS is IAS corrected for…', ['position and instrument error', 'compressibility', 'density', 'temperature only'], 'The correction comes from the flight manual or is made by the air data computer.'],
  ['chain', 'EAS is CAS corrected for…', ['compressibility', 'density error', 'position error', 'wind'], 'Compressed air in the pitot tube makes the pressure higher than ½ρV². EAS removes this effect.'],
  ['chain', 'TAS is EAS corrected for…', ['density', 'compressibility', 'instrument error', 'wind'], 'TAS = EAS ÷ √σ, where σ is the density compared with sea level ISA.'],
  ['chain', 'The compressibility correction from CAS to EAS is…', ['always zero or negative', 'always positive', 'positive below 10,000 ft and negative above', 'the same at all altitudes'], 'The compressed air makes the CAS read too high, so EAS is never greater than CAS.'],
  ['chain', 'When are CAS and TAS equal?', ['At sea level in ISA conditions', 'At the crossover altitude', 'At the tropopause', 'Never'], 'The airspeed indicator is calibrated for sea level ISA: density 1.225 kg/m³, 15 °C, 1013.25 hPa.'],
  ['chain', 'Which speed is a direct measure of the dynamic pressure ½ρV²?', ['EAS', 'TAS', 'GS', 'Mach number'], 'EAS is the speed that gives the same dynamic pressure at sea level ISA density. That is why loads and stall are expressed in EAS.'],
  ['chain', 'The position error comes mainly from…', ['the static pressure at the port, disturbed by the aircraft', 'friction in the instrument', 'the temperature of the air', 'the compression in the pitot tube'], 'The port cannot be placed where the pressure is undisturbed at every angle of attack and in every configuration.'],
  ['mach', 'The local speed of sound depends on…', ['temperature only', 'pressure only', 'density and pressure altitude', 'TAS'], 'a = 38.95 × √T, with T in kelvin and a in knots.'],
  ['mach', 'A Machmeter works with the ratio of…', ['pitot minus static pressure to static pressure', 'static pressure to temperature', 'TAS to CAS', 'pitot pressure to density'], 'M depends on (pt − ps) / ps. The Machmeter needs no temperature.'],
  ['mach', 'Constant flight level and constant Mach. The aircraft flies into warmer air. The TAS…', ['increases', 'decreases', 'stays constant', 'first falls, then rises'], 'Warm air: higher speed of sound, so the same Mach number means a higher TAS.'],
  ['mach', 'Constant flight level and constant Mach. The aircraft flies into colder air. The CAS…', ['stays constant', 'increases', 'decreases', 'falls by 2 % per degree'], 'Pressure altitude and Mach fix the CAS. The temperature changes only TAS and speed of sound.'],
  ['mach', 'Constant flight level and constant CAS. The outside air gets colder. The Mach number…', ['stays constant', 'increases', 'decreases', 'doubles'], 'At a fixed pressure altitude there is one Mach number for each CAS, at any temperature.'],
  ['mach', 'Above the tropopause (ISA) the speed of sound with increasing altitude…', ['stays constant', 'increases', 'decreases', 'becomes zero'], 'The temperature is constant at −56.5 °C, so a stays about 573 kt.'],
  ['climb', 'Climb at constant CAS in the ISA. What happens to TAS and Mach number?', ['Both increase', 'Both decrease', 'TAS increases, Mach decreases', 'TAS decreases, Mach increases'], 'Thinner air: more TAS for the same pressure. Below the tropopause the speed of sound also falls, so Mach grows even faster.'],
  ['climb', 'Climb at constant Mach below the tropopause. What happens to CAS and TAS?', ['Both decrease', 'Both increase', 'CAS decreases, TAS increases', 'Both stay constant'], 'The air gets colder, so TAS falls. The pressure falls, so CAS falls too.'],
  ['climb', 'Climb at constant Mach in the isothermal layer above the tropopause. TAS and CAS…', ['TAS constant, CAS decreases', 'both decrease', 'TAS decreases, CAS constant', 'both increase'], 'Constant temperature means constant speed of sound and constant TAS. The pressure still falls, so CAS falls.'],
  ['climb', 'Descent at constant Mach below the tropopause. The CAS…', ['increases', 'decreases', 'stays constant', 'first falls, then rises'], 'The pressure rises, so the same Mach number gives more CAS. The limit to watch is VMO.'],
  ['climb', 'Descent at constant CAS. The Mach number…', ['decreases', 'increases', 'stays constant', 'depends on the wind'], 'Denser and warmer air on the way down: TAS falls, the speed of sound rises, so Mach falls.'],
  ['climb', 'You climb at constant TAS below the tropopause (ISA). The Mach number…', ['increases', 'decreases', 'stays constant', 'is zero'], 'The speed of sound falls with the temperature, so M = TAS ÷ a grows.'],
  ['climb', 'The climb schedule changes from 290 kt / M .78 to 310 kt / M .78. The crossover altitude is…', ['lower', 'higher', 'unchanged', 'always at FL290'], 'With a higher CAS you reach M .78 earlier in the climb.'],
  ['climb', 'The climb schedule changes from 290 kt / M .78 to 290 kt / M .80. The crossover altitude is…', ['higher', 'lower', 'unchanged', 'at the tropopause'], 'At constant CAS the Mach number grows with altitude, so M .80 is reached later.'],
  ['limit', 'Climb at constant CAS. Which limit do you meet first?', ['MMO', 'VMO', 'VNE', 'VA'], 'CAS is constant, so VMO does not get closer. The Mach number grows towards MMO.'],
  ['limit', 'Descent at constant Mach. Which limit do you meet first?', ['VMO', 'MMO', 'The low speed stall', 'VLE'], 'The Mach number is constant, but the CAS grows on the way down.'],
  ['limit', 'The aircraft climbs with constant mass. The TAS at which it stalls (1 g)…', ['increases', 'decreases', 'stays constant', 'depends only on the wind'], 'The stall needs a certain EAS. In thinner air the same EAS is a higher TAS.'],
  ['limit', 'Two aircraft fly the same IAS, one at FL100, the other at FL200. Compared over the ground, no wind…', ['the higher one is faster', 'the lower one is faster', 'both are equally fast', 'the heavier one is faster'], 'Same IAS, but less density at FL200, so more TAS and more groundspeed.'],
  ['limit', 'The barber pole (red and black strip) on the speed tape comes down during the climb above about FL250. Why?', ['It shows MMO converted to IAS', 'The structure gets weaker in the cold', 'The stall speed rises', 'The pitot heat is on'], 'Above the VMO/MMO changeover the limit is a Mach number. The IAS for it falls with altitude.'],
];
function shuffle(R, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const _fl = f => 'FL' + String(Math.round(f / 100)).padStart(3, '0'), _is = d => d ? `ISA ${d > 0 ? '+' : '−'}${Math.abs(d)} °C` : 'ISA', _m = M => 'M ' + M.toFixed(2).replace(/^0/, '');
function calcQ(R) {
  const k = Math.floor(R() * 7), pick = a => a[Math.floor(R() * a.length)], r5 = x => Math.round(x / 5) * 5;
  const mk = (q, ok, alt, fmt, gap, why, sc) => { const a = [ok]; for (const x of alt) if (x > 0 && a.length < 4 && a.every(z => Math.abs(z - x) >= gap)) a.push(x); for (let i = 1; a.length < 4; i++) { const x = ok + (i % 2 ? 1 : -1) * gap * (1 + i); if (x > 0 && a.every(z => Math.abs(z - x) >= gap)) a.push(x); } return { q, a: a.map(fmt), why, sc, ok }; };
  const kt = x => _F(x) + ' kt';
  if (k === 0) { const c = pick([-60, -56, -50, -45, -30, -15, 0, 15]), a = 38.95 * Math.sqrt(c + 273.15); return mk(`The outside air temperature is ${String(c).replace('-', '−')} °C. What is the speed of sound?`, r5(a), [661, r5(a) - 40, r5(a) + 40, 340].map(r5), kt, 20, `38.95 × √${Math.round(c + 273)} = ${_F(a)} kt.`, { ft: _cl((15 - c) / 1.98 * 1000, 0, 39000), hold: 'mach', v: 0.7, snd: 1 }); }
  if (k === 1) { const M = pick([0.74, 0.76, 0.78, 0.8]), ft = pick([31000, 33000, 35000, 37000, 39000]), d = pick([-10, 0, 10]), s = speeds({ ft, hold: 'mach', v: M, dT: d }); return mk(`${_fl(ft)}, ${_m(M)}, outside air temperature ${Math.round(s.tc).toString().replace('-', '−')} °C. What is the TAS?`, r5(s.tas), [r5(M * 661), r5(s.cas), r5(s.tas) - 25, r5(s.tas) + 30], kt, 15, `Speed of sound 38.95 × √${Math.round(s.t)} = ${_F(s.a)} kt. × ${M.toFixed(2)} = ${_F(s.tas)} kt.`, { ft, hold: 'mach', v: M, dT: d, snd: 1 }); }
  if (k === 2) { const tas = pick([400, 420, 440, 450, 460]), ft = pick([31000, 33000, 35000, 37000]), s = speeds({ ft, hold: 'tas', v: tas }), M = Math.round(s.M * 100) / 100; return mk(`TAS ${tas} kt at ${_fl(ft)} in the ISA. What is the Mach number?`, M, [Math.round(tas / 661 * 100) / 100, M - 0.05, M + 0.05, M + 0.1], _m, 0.03, `Temperature ${Math.round(s.tc).toString().replace('-', '−')} °C, speed of sound ${_F(s.a)} kt. ${tas} ÷ ${_F(s.a)} = ${M.toFixed(2)}.`, { ft, hold: 'tas', v: tas, snd: 1 }); }
  if (k === 3) { const c = pick([100, 110, 120, 130, 140, 150, 160]), ft = pick([5000, 8000, 10000, 12000]), t = c * (1 + 0.02 * ft / 1000), s = speeds({ ft, hold: 'cas', v: c }); return mk(`CAS ${c} kt at ${_F(ft)} ft, ISA. What is the TAS with the 2 % rule?`, Math.round(t), [c, Math.round(c * (1 - 0.02 * ft / 1000)), Math.round(c * (1 + 0.04 * ft / 1000)), Math.round(c * (1 + 0.01 * ft / 1000))], kt, 4, `2 % per 1,000 ft: + ${ft / 500} %. ${c} × ${(1 + 0.02 * ft / 1000).toFixed(2)} = ${_F(t)} kt. Exact: ${_F(s.tas)} kt.`, { ft, hold: 'cas', v: c, ac: 'c172' }); }
  if (k === 4) { const M = pick([0.76, 0.78, 0.8]), w = pick([-90, -60, -40, 40, 60, 80]), ft = pick([33000, 35000, 37000]), s = speeds({ ft, hold: 'mach', v: M, wind: w }); return mk(`${_fl(ft)}, ISA, ${_m(M)}, ${Math.abs(w)} kt ${w > 0 ? 'tailwind' : 'headwind'}. What is the groundspeed?`, r5(s.gs), [r5(s.tas - w), r5(s.tas), r5(s.cas + w), r5(s.gs) + 25], kt, 15, `Speed of sound ${_F(s.a)} kt, TAS ${_F(s.tas)} kt, ${w > 0 ? 'plus' : 'minus'} ${Math.abs(w)} kt = ${_F(s.gs)} kt.`, { ft, hold: 'mach', v: M, wind: w }); }
  if (k === 5) { const e = pick([200, 220, 240, 250, 260]), ft = pick([10000, 20000, 30000, 40000]), A = air(ft), t = e / Math.sqrt(+A.sig.toFixed(2)); return mk(`EAS ${e} kt at ${_F(ft)} ft. The relative density σ is ${A.sig.toFixed(2)}. What is the TAS?`, r5(t), [r5(e * Math.sqrt(A.sig)), r5(e / A.sig), e, r5(t) + 45], kt, 15, `√${A.sig.toFixed(2)} = ${Math.sqrt(A.sig).toFixed(2)}. ${e} ÷ ${Math.sqrt(A.sig).toFixed(2)} = ${_F(t)} kt.`, { ft: Math.min(ft, 39000), hold: 'eas', v: e, tube: 1 }); }
  const M = pick([0.76, 0.78, 0.8]), x = pick([-20, -10, 10, 20]), ft = 35000, s = speeds({ ft, hold: 'mach', v: M }), d = Math.round(M * 38.95 * (Math.sqrt(s.t + x) - Math.sqrt(s.t)));
  return mk(`Cruise at ${_fl(ft)} with ${_m(M)}. The air becomes ${Math.abs(x)} °C ${x > 0 ? 'warmer' : 'colder'}. By how much does the TAS change, about?`, Math.abs(d), [0, Math.abs(x) * 2, Math.abs(d) + 25, Math.abs(d) * 2 + 12], v => v ? (x > 0 ? '+' : '−') + Math.round(v) + ' kt' : 'no change', 5, `About 1 kt for each degree: ${_F(s.tas)} kt becomes ${_F(s.tas + d)} kt.`, { ft, hold: 'mach', v: M, dT: x, snd: 1 });
}
function makeQuestion(R, type, last) {
  if (type === 'calc' || (!type && R() < 0.4)) { let c = calcQ(R); if (c.q === last) c = calcQ(R); const ok = c.a[0], a = shuffle(R, c.a.slice()); return { type: 'calc', q: c.q, a, c: a.indexOf(ok), why: c.why, sc: c.sc, ok: c.ok }; }
  const pool = QBANK.filter(q => (!type || q[0] === type) && q[1] !== last), q = pool[Math.floor(R() * pool.length)], a = shuffle(R, q[2].slice()); return { type: q[0], q: q[1], a, c: a.indexOf(q[2][0]), why: q[3] };
}
if (typeof module !== 'undefined' && module.exports) module.exports = { KT, A0, TROP, RHO0, air, qcM, mQc, mCas, casM, easTas, tasEas, speeds, crossover, PLAN, planAt, LIM, vmoAt, vsEas, vsAt, c172Cas, C172, cpAt, PORT, portErr, stagRho, stagT, QBANK, calcQ, makeQuestion, rng };
