// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser. Kern der Prüfung: ein nachgebauter Empfänger demoduliert das Signal Punkt für
// Punkt (Hüllkurve, Frequenz des Hilfsträgers, 30-Hz-Anteil) und muss dasselbe Radial und denselben Echofehler finden wie die Formeln.
// Aufruf: node vor/src/pruefen.js
const R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : i); } }
const near = (a, b, e) => Math.abs(R.w180(a - b)) <= e, D = R.D2R, N = 1440;
// Empfänger: Direktwelle plus Echo (Stärke rho, Phase psi, Richtung thr)
function demod(type, th, rho, psi, thr) {
  let ac = 0, as = 0, fc = 0, fs = 0, p0 = null, un = 0; const c = Math.cos(psi), s = Math.sin(psi);
  for (let i = 0; i <= N; i++) {
    const w = 2 * Math.PI * i / N, a = R.parts(type, th, w), b = R.parts(type, thr, w), env = Math.hypot(a.a + rho * b.a * c, rho * b.a * s);
    const ph = Math.atan2(Math.sin(a.s) + rho * Math.sin(b.s + psi), Math.cos(a.s) + rho * Math.cos(b.s + psi));
    if (p0 !== null) { let d = ph - p0; d -= 2 * Math.PI * Math.round(d / 2 / Math.PI); const wm = w - Math.PI / N; fc += d * Math.cos(wm); fs += d * Math.sin(wm); }
    if (i < N) { ac += env * Math.cos(w); as += env * Math.sin(w); } p0 = ph;
  }
  return R.w360((Math.atan2(as, ac) - Math.atan2(fs, fc)) / D);
}
for (const ty of ['cvor', 'dvor']) for (let th = 0; th < 360; th += 5) check('Radial ' + ty, near(demod(ty, th, 0, 0, 0), th, 0.05), [th, demod(ty, th, 0, 0, 0)]);
for (const ty of ['cvor', 'dvor']) for (const rho of [0.02, 0.05, 0.1]) for (let d = 5; d < 360; d += 11) for (let k = 0; k < 8; k++) {
  const psi = k * Math.PI / 4 + 0.2, th = 70, g = { rho, psi, thr: th + d, th0: th }, e = R.echoErr(ty, g), m = R.w180(demod(ty, th, rho, psi, th + d) - th);
  check('Echo ' + ty, Math.abs(e - m) < 0.06 + 9 * rho * rho, [rho, d, k, e.toFixed(3), m.toFixed(3)]);
}
{ const mx = ty => { let b = [0, 0]; for (let d = 1; d < 180; d++) { const e = R.echoMax(ty, { rho: 0.08, psi: 0, thr: d, th0: 0 }); if (e > b[0]) b = [e, d]; } return b; }, c = mx('cvor'), d = mx('dvor'); console.log('grösster Fehler bei Echo 8 %: CVOR', c, 'DVOR', d); check('CVOR bei 90°', Math.abs(c[1] - 90) < 8, c); check('DVOR nahe der Vorwärtsrichtung', d[1] < 12, d); check('DVOR viel besser', c[0] / d[0] > 8, c[0] / d[0]); }
check('Kreis', Math.abs(R.RING_D - 13.5) < 0.2 && Math.abs(R.devFor(R.RING_D) - 480) < 1e-6, R.RING_D);
// Empfänger und Nadel
for (let r = 1; r <= 360; r += 7) for (let o = 1; o <= 360; o += 7) { const c = R.cdi(r, o), d = R.w180(r - o); if (Math.abs(Math.abs(d) - 90) < 2) continue; check('TO/FROM', c.to === (Math.abs(d) < 90 ? -1 : 1));
  // Seite unabhängig rechnen: liegt die Kurslinie rechts vom Flugzeug (Blick in Kursrichtung)?
  const x = Math.sin(r * D), y = Math.cos(r * D), side = x * Math.cos(o * D) - y * Math.sin(o * D); if (Math.abs(side) > 1e-6) check('Seite', Math.sign(c.off) === -Math.sign(side), [r, o, c]); }
const E0 = { type: 'cvor', obst: 'none', rpm: 0, fault: false, mon: true, vot: false }, still = q => ({ ...q, vx: 0, vz: 0 });
for (let r = 0; r < 360; r += 3) { const q = R.receive0(E0, still(R.onRadial(r, 8, 6000)), 0, true); check('Ort', near(q.brg, r, 1e-6) && !q.flag); }
check('Kegel', R.receive0(E0, still(R.onRadial(50, 0.2, 9000)), 3, true).flag === 'cone' && Math.abs(R.coneNm(36000) - 7.06) < 0.05); check('Sicht', R.receive0(E0, still(R.onRadial(50, 9, 3000)), 3, false).flag === 'los');
check('Monitor', R.receive0({ ...E0, fault: true }, still(R.onRadial(50, 9, 6000)), R.tOff + 0.1, true).flag === 'off' && !R.receive0({ ...E0, fault: true, mon: false }, still(R.onRadial(50, 9, 6000)), 40, true).flag);
check('Propeller', R.propAmp(1800) === 6 && R.propAmp(2400) < 0.2 && R.propAmp(1750) < 2);
for (let i = 0; i < 3; i++) check('VOT', near(R.receive0({ ...E0, vot: true }, R.place('vot', { spot: i }, 0), 0, true).brg, 0, 1e-9)); { const c = R.cdi(0, 360), d = R.cdi(0, 180); check('VOT Anzeige', c.to === -1 && Math.abs(c.dots) < 1e-9 && d.to === 1 && Math.abs(d.dots) < 1e-9); }
// Flüge
const o = { onm: 5, obrg: 0, oft: 8000, pbrg: 60, pnm: 6, pft: 6000, phdg: 0, spot: 0 };
for (const s of ['orbit', 'low', 'radial', 'prop', 'fault']) for (let t = 0; t < Math.min(400, R.ENDT[s]); t += 1) { const a = R.place(s, o, t), b = R.place(s, o, t + 1); check('Weg ' + s, Math.hypot(b.x - a.x, b.z - a.z) < 0.14 && Math.abs((b.x - a.x) - a.vx) < 0.002 && Math.abs((b.z - a.z) - a.vz) < 0.002, t); const tr = R.w360(Math.atan2(a.vx, -a.vz) / D); check('Kurs ' + s, near(tr, a.trk, 0.01), [tr, a.trk]); }
{ const a = R.place('radial', o, 0), b = R.place('radial', o, R.ENDT.radial); check('über die Station', near(R.radial(a), 290, 0.1) && near(R.radial(b), 110, 0.1), [R.radial(a), R.radial(b)]); }
check('Fragen', R.QBANK.length >= 28 && R.QBANK.every(q => q.length === 4 && q[2].length === 4 && new Set(q[2]).size === 4));
{ const r = R.rng(5); let l = null; for (let i = 0; i < 2000; i++) { const q = R.makeQuestion(r, i % 2 ? 'num' : null, l), b = R.QBANK.find(x => x[1] === q.q); check('Antworten', q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0, JSON.stringify(q)); if (b) check('richtig', q.a[q.c] === b[2][0]); check('keine Wiederholung', q.q !== l); l = q.q; } }
console.log(ok + ' Prüfungen gut, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
