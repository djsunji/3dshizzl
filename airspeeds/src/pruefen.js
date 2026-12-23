// Prüft den Rechenkern: node airspeeds/src/pruefen.js
const R = require('./js/05-rechnen.js'); let ok = 0, bad = 0;
const check = (n, c, x) => { if (c) ok++; else { bad++; if (bad < 25) console.log('FEHLER', n, x === undefined ? '' : JSON.stringify(x)); } }, near = (a, b, t) => Math.abs(a - b) <= t, sp = R.speeds;

// Normatmosphäre: Tafelwerte
for (const [ft, tc, p, a, sg] of [[0, 15, 1013.25, 661.5, 1], [10000, -4.8, 696.8, 638.3, 0.7385], [20000, -24.6, 465.6, 614.3, 0.5328], [30000, -44.4, 300.9, 589.3, 0.3741], [36089, -56.5, 226.3, 573.6, 0.2971], [40000, -56.5, 187.5, 573.6, 0.2462]]) { const A = R.air(ft); check('ISA', near(A.tc, tc, 0.06) && near(A.p / 100, p, 0.4) && near(A.a, a, 0.2) && near(A.sig, sg, 0.0006), [ft, A]); check('38.95 √T', near(38.95 * Math.sqrt(A.t), A.a, 0.6), ft); }
// Bekannte Umrechnungen
check('M .78 in FL350', near(sp({ ft: 35000, hold: 'mach', v: 0.78 }).cas, 264.4, 0.5)); check('290 / .78', near(R.crossover(290, 0.78), 30900, 150), R.crossover(290, 0.78)); check('300 / .78', near(R.crossover(300, 0.78), 29300, 150));
// Hin und zurück, Reihenfolge, Richtung der Fehler
for (let ft = 0; ft <= 41000; ft += 500) for (const dT of [-20, 0, 15]) for (const cas of [60, 120, 180, 250, 290, 340]) {
  const s = sp({ ft, dT, hold: 'cas', v: cas }), x = [ft, dT, cas]; if (s.M > 0.98) continue;
  check('CAS zurück', near(s.cas, cas, 0.001), x); for (const [h, v] of [['tas', s.tas], ['mach', s.M], ['eas', s.eas]]) check(h + ' zurück', near(sp({ ft, dT, hold: h, v }).cas, cas, 0.01), x);
  check('EAS nie über CAS', s.eas <= s.cas + 1e-3, x); check('Staudruck', near(s.q, 0.5 * R.RHO0 * (s.eas * R.KT) ** 2, 1e-6 * s.q + 0.01), x); check('gemessen ≥ ½ρV²', s.qc >= s.q, x); check('Machzahl ohne Temperatur', near(s.M, sp({ ft, hold: 'cas', v: cas }).M, 1e-9), x);
  if (ft && dT >= 0) { const l = sp({ ft: ft - 500, dT, hold: 'cas', v: cas }); check('TAS und Mach wachsen', s.tas > l.tas && s.M > l.M, x); }
  check('Wind', near(sp({ ft, dT, hold: 'cas', v: cas, wind: -40 }).gs, s.tas - 40, 1e-9), x);
}
for (let ft = 500; ft <= 41000; ft += 500) { const s = sp({ ft, hold: 'mach', v: 0.78 }), l = sp({ ft: ft - 500, hold: 'mach', v: 0.78 }); check('Mach fest: CAS fällt', s.cas < l.cas); check('Mach fest: TAS', ft <= 36000 ? s.tas < l.tas : ft >= 37000 ? near(s.tas, l.tas, 1e-6) : true, ft); }
// Übergangshöhe
for (let c = 250; c <= 340; c += 10) for (let m = 0.7; m < 0.83; m += 0.01) { const x = R.crossover(c, m); check('gleiche TAS', near(sp({ ft: x, hold: 'cas', v: c }).tas, sp({ ft: x, hold: 'mach', v: m }).tas, 0.02), [c, m]); check('Richtung', R.crossover(c + 5, m) < x && R.crossover(c, m + 0.01) > x, [c, m]); }
// Steigflugplan: stetig, TAS am höchsten in der Übergangshöhe
{ let mx = [0, 0], l = null; for (let ft = 0; ft <= 39000; ft += 100) { const s = sp({ ft, ...R.planAt(ft, { lo: 250, cas: 290, m: 0.78 }) }); if (s.tas > mx[0]) mx = [s.tas, ft]; check('ohne Sprung', !l || Math.abs(l.cas - s.cas) < 2.5, ft); check('in den Grenzen', s.cas < R.vmoAt(ft) && s.cas > R.vsAt(75, ft), ft); l = s; } check('höchste TAS', near(mx[1], R.crossover(290, 0.78), 150), mx); }
// Grenzen
check('VMO/MMO', near(R.crossover(350, 0.82), 24550, 100)); for (const t of [60, 75, 90]) { check('VS wächst mit Masse', R.vsEas(t + 5) > R.vsEas(t)); check('VS als CAS kaum anders', R.vsAt(t, 39000) - R.vsAt(t, 0) < 8 && R.vsAt(t, 39000) > R.vsAt(t, 0), t); }
// Cessna, statischer Druck, Staupunkt
for (let i = 45; i <= 140; i++) check('C172 steigt', R.c172Cas(i + 1) >= R.c172Cas(i)); check('langsam zu wenig', R.c172Cas(50) > 54 && near(R.c172Cas(70), 70, 0.1) && R.c172Cas(120) < 119);
{ const s = sp({ ft: 5000, hold: 'cas', v: 250 }); check('Öffnung gut', Math.abs(R.portErr(s, R.cpAt(5.6))) < 0.5); check('Sog = zu viel', R.portErr(s, R.cpAt(14)) > 5 && R.portErr(s, R.cpAt(19)) > 10); check('Überdruck = zu wenig', R.portErr(s, 0.2) < -10); check('Anstellwinkel', Math.abs(R.portErr(s, R.cpAt(5.6, { aoa: 10 }))) > 1); }
check('Staupunkt', near(R.stagRho(0.78), 1.337, 0.01), R.stagRho(0.78));
// Fragen: vier verschiedene Antworten, Lösung nachgerechnet
for (const q of R.QBANK) check('Frage', q.length === 4 && q[2].length === 4 && new Set(q[2]).size === 4 && q[3].length > 15, q[1]);
const rnd = R.rng(5), num = s => +String(s).replace('−', '-').replace(/[^\d.-]/g, '');
for (let i = 0; i < 8000; i++) {
  const q = R.makeQuestion(rnd, i % 4 ? 'calc' : null), t = q.q.replace(/−/g, '-'), A = q.a[q.c]; let m; check('Antworten', q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && !/NaN|undefined/.test(q.q + q.a + q.why) && (q.type !== 'calc' || q.a.every(a => a === 'no change' || Math.abs(num(a.replace('M ', '0'))) > 0)), q);
  if ((m = t.match(/temperature is (-?\d+) °C\. What is the speed/))) check('a', near(num(A), 38.95 * Math.sqrt(+m[1] + 273.15), 3), q);
  else if ((m = t.match(/M (\.\d+), outside air temperature (-?\d+)/))) check('TAS', near(num(A), +m[1] * 38.95 * Math.sqrt(+m[2] + 273.15), 4), q);
  else if ((m = t.match(/CAS (\d+) kt at ([\d,]+) ft/))) check('2 %', near(num(A), m[1] * (1 + 0.02 * m[2].replace(',', '') / 1000), 0.6), q);
  else if ((m = t.match(/EAS (\d+) kt at .*σ is ([\d.]*\d)/))) check('EAS', near(num(A), m[1] / Math.sqrt(+m[2]), 3), q);
  else if ((m = t.match(/^TAS (\d+) kt at FL(\d+)/))) check('Mach', near(num(A.replace('M ', '0')), m[1] / R.air(m[2] * 100).a, 0.006), q);
}
console.log(`${ok} Prüfungen gut, ${bad} Fehler`); process.exit(bad ? 1 : 0);
