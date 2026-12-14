// Prüft den Rechenkern ohne Browser: Luftdaten, Szenarien mit Moduswechseln, Fehler der Sonden, IRS.
// Aufruf: node cockpit-systeme/src/pruefen.js
const R = require('./js/05-rechnen.js');
let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FEHLER:', m); } else console.log('ok  ', m); };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, m + ' (' + a.toFixed(3) + ' ≈ ' + b + ')');
// Luftdaten
near(R.isa(0).p, 1013.25, 0.01, 'ISA Meereshöhe 1013,25 hPa');
near(R.isa(36089).T, 216.65, 0.1, 'Tropopause −56,5 °C');
near(R.altFromP(R.isa(25000).p), 25000, 1, 'Druckhöhe zurück');
near(R.casFromQc(R.qcFromCas(250)), 250, 0.01, 'CAS ↔ qc');
const pr = R.probes(35000, 250);
near(pr.M, 0.742, 0.005, 'FL350 250 kt CAS ≈ M 0,74');
near(pr.tas, 427, 3, 'FL350 250 kt CAS ≈ 427 kt TAS');
const a = R.adc(pr.pt, pr.ps, pr.tat);
near(a.cas, 250, 0.1, 'ADC: CAS aus Drücken'); near(a.alt, 35000, 1, 'ADC: Höhe'); near(a.sat, R.isa(35000).T, 0.1, 'ADC: SAT aus TAT');
// Szenarien
function modes(r) { let p = ''; const L = []; for (const s of r.run) { const k = [s.at, s.lat, s.latArm, s.vert, s.vertArm, s.ap ? 'AP' : '-'].join('|'); if (k !== p) { L.push(s.t + ' ' + k + ' h=' + Math.round(s.h) + ' cas=' + Math.round(s.cas) + ' vs=' + Math.round(s.vs)); p = k; } } return L; }
for (const id of Object.keys(R.SCN)) {
  const r = R.simulate(id), last = r.run[r.run.length - 1];
  console.log('\n== ' + id + ' (' + r.run.length + ' Proben)'); console.log(modes(r).join('\n'));
  console.log('Ende: E=' + Math.round(last.E) + ' N=' + Math.round(last.N) + ' h=' + Math.round(last.h) + ' cas=' + Math.round(last.cas) + ' hdg=' + Math.round(last.hdg) + ' ' + (r.marks.map(m => m.join(' ')).join(', ')));
  ok(r.run.every(s => isFinite(s.h) && isFinite(s.E) && isFinite(s.cas)), id + ': alle Werte endlich');
}
const climb = R.simulate('climb'); ok(climb.run.some(s => s.vert === 'ASEL') && Math.abs(climb.run[climb.run.length - 1].h - 12000) < 30, 'climb: ASEL, dann FL120 gehalten');
const vs = R.simulate('vs'); ok(vs.run.some(s => s.at === 'LIM') && vs.run.some(s => s.cas < s.vs1 * 1.23) && !vs.run.some(s => s.shaker), 'vs: LIM, Fahrt im gelben Band, kein Rüttler');
const ils = R.simulate('ils'); ok(ils.run.some(s => s.lat === 'LOC') && ils.run.some(s => s.vert === 'GS') && ils.marks.some(m => /Touch/.test(m[1])), 'ils: LOC, GS, Aufsetzen');
const td = ils.run.find(s => s.onGnd); if (td) { ok(Math.abs(td.N) < 15 && td.E < 0 && td.E > -900, 'ils: aufgesetzt auf der Piste (E=' + Math.round(td.E) + ', N=' + td.N.toFixed(1) + ')'); }
const vn = R.simulate('vnav'); ok(vn.run.some(s => s.vert === 'VPTH') && vn.run.some(s => s.vert === 'VALT'), 'vnav: VPTH und VALT');
// Sonden zu
const p0 = R.at(R.simulate('cruise').run, 30), p1 = R.at(R.simulate('cruise').run, 200), at0 = R.probes(p0.h, p0.cas);
const sP = R.sensed(p1, 'pitot', at0), sS = R.sensed(p1, 'static', at0);
ok(sP.cas > p1.cas + 5, 'Staurohr zu: im Steigflug zeigt IAS zu viel (' + Math.round(sP.cas) + ' > ' + Math.round(p1.cas) + ')');
ok(sS.cas < p1.cas - 5 && Math.abs(sS.alt - p0.h) < 2, 'Statik zu: Höhe bleibt stehen, IAS zu wenig (' + Math.round(sS.cas) + ')');
// IRS
ok(R.alignTime(47) === 10 && R.alignTime(80) === Infinity, 'Ausrichtzeit');
near(R.earthRate(47).hor, 10.26, 0.05, 'Erddrehung waagrecht bei 47°');
ok(R.sagnac(0.05).df === 0 && R.sagnac(0.05, { dither: 1 }).df > 0, 'Lock-in ohne Dither');
console.log(bad ? '\n' + bad + ' Fehler' : '\nAlles gut');
process.exit(bad ? 1 : 0);
