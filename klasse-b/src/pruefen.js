// Prüft die Rechnungen (js/05-rechnen.js), die Übungsfragen und die Zahlen in den Lektionen: node klasse-b/src/pruefen.js
const fs = require('fs'), path = require('path');
const P = require('./js/05-rechnen.js');
let n = 0, bad = 0;
const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } };
const near = (a, b, tol, t) => ok(Math.abs(a - b) <= tol, `${t}: ${a} statt ${b}`);
const D = o => ({ ...P.defaults(), ...o }), FT = P.FT;

// Handbuch: Stützwerte aus den Tabellen der Cessna 172S und Verlauf (länger mit Höhe und Temperatur)
near(P.tableTo(P.M_MAX, 0, 0, 0) / FT, 860, 0.1, 'Rollstrecke 0 ft 0 °C'); near(P.tableTo(P.M_MAX, 0, 20, 1) / FT, 1690, 0.1, 'Start 0 ft 20 °C');
near(P.tableTo(P.M_MAX, 4000, 30, 1) / FT, 2685, 0.1, 'Start 4000 ft 30 °C'); near(P.tableTo(2200 * P.LB, 2000, 20, 1) / FT, 1435, 0.5, 'Start 2200 lb 2000 ft 20 °C');
near(P.tableLd(P.M_MAX, 0, 10, 1) / FT, 1320, 0.1, 'Landung 0 ft 10 °C'); near(P.tableLd(P.M_MAX, 8000, 40, 1) / FT, 1755, 0.1, 'Landung 8000 ft 40 °C');
for (const T of [P.TO, P.TO22, P.LD]) T.forEach((r, i) => { ok(r.length === 5, 'fünf Spalten'); r.forEach((c, j) => { ok(c[1] > c[0], 'über 50 ft länger als Rollen'); if (j) ok(c[0] > r[j - 1][0] && c[1] > r[j - 1][1], `wärmer ist länger ${i}/${j}`); if (i) ok(c[0] > T[i - 1][j][0] && c[1] > T[i - 1][j][1], `höher ist länger ${i}/${j}`); }); });

// Faktoren der Leistungsklasse B
near(P.credited(12), 6, 0, 'Gegenwind 50 %'); near(P.credited(-4), -6, 0, 'Rückenwind 150 %'); near(P.windF(9), 0.9, 1e-9, '9 kt Gegenwind'); near(P.windF(-2), 1.1, 1e-9, '2 kt Rückenwind');
const base = P.takeoff(D({}));
near(base.need, base.tab * 1.25, 0.01, 'nur Piste × 1.25');
for (const [s, f] of [['paved', 1], ['pavedwet', 1], ['grass', 1.2], ['grasswet', 1.3]]) near(P.takeoff(D({ surf: s })).cor / base.tab, f, 1e-9, 'Start ' + s);
near(P.takeoff(D({ slope: 2 })).cor / base.tab, 1.1, 1e-9, 'Start 2 % hinauf'); near(P.takeoff(D({ slope: -2 })).cor / base.tab, 1, 1e-9, 'Start hinunter ohne Gutschrift');
{ const e = P.takeoff(D({ stop: 60, clear: 120 })); near(e.checks[0].need, e.cor, 0.01, 'TORA × 1'); near(e.checks[1].need, e.cor * 1.15, 0.01, 'TODA × 1.15'); near(e.checks[2].need, e.cor * 1.3, 0.01, 'ASDA × 1.3'); ok(e.checks[1].have === 920 && e.checks[2].have === 860, 'TODA und ASDA'); }
const ld = P.landing(D({}));
near(ld.need, ld.tab / 0.7, 0.01, 'Landung ÷ 0.7'); near(P.landing(D({ surf: 'grass' })).need / ld.need, 1.15, 1e-9, 'Landung Gras'); near(P.landing(D({ surf: 'pavedwet' })).need / ld.need, 1.15, 1e-9, 'Landung nass'); near(P.landing(D({ surf: 'grasswet' })).need / ld.need, 1.3225, 1e-9, 'Landung nasses Gras'); near(P.landing(D({ surf: 'grasswet', short: true })).need / ld.need, 1.6, 1e-9, 'kurzes nasses Gras'); near(P.landing(D({ slope: -2 })).need / ld.need, 1.1, 1e-9, 'Landung hinunter'); near(P.landing(D({ slope: 2 })).need / ld.need, 1, 1e-9, 'Landung hinauf ohne Gutschrift');

// Viele Bedingungen: der Balken ergibt die verlangte Strecke, die Abläufe enden dort, wo die Rechnung es sagt
for (const surf of Object.keys(P.SURF)) for (const slope of [-2, 0, 2]) for (const wind of [-6, 0, 12]) for (const pa of [0, 3000, 6000]) for (const m of [907, 1157]) for (const x of [{ stop: 0, clear: 0 }, { stop: 60, clear: 120 }]) {
  const c = D({ surf, slope, wind, pa, m, oat: 25, ...x }), t = [surf, slope, wind, pa, m, x.stop].join(' '), sum = R => R.seg.reduce((a, s) => a + s.d, 0);
  const a = P.takeoff(c), l = P.landing(c); near(sum(a), a.need, 0.5, 'Balken Start ' + t); near(sum(l), l.need, 0.5, 'Balken Landung ' + t); ok(a.seg.concat(l.seg).every(s => s.d >= -1e-6), 'kein negativer Abschnitt ' + t);
  ok(a.real < a.need && l.real < l.need, 'Vorschrift hat Reserve ' + t);
  for (const o of [{ mode: 'go', climb: 'vx' }, { mode: 'go', climb: 'vy' }, { mode: 'stop' }, { mode: 'stopat' }]) { const r = P.runTo(c, o), tr = r.tr; ok(tr.every((s, i) => Object.values(s).every(v => typeof v !== 'number' || isFinite(v)) && (!i || s.t >= tr[i - 1].t - 1e-9 && s.x >= tr[i - 1].x - 1e-6)), 'Spur Start ' + t); ok(tr.every(s => s.h >= -0.01), 'nie unter dem Boden ' + t); if (o.mode === 'go') near(r.ev.find(e => e.k === 'lof').x, a.rollReal, 0.1, 'Abheben ' + t); if (o.mode === 'stopat' && a.rollReal > c.len / 2) near(tr[tr.length - 1].v, 0, 1e-9, 'Abbruch steht ' + t); }
  const r = P.runLd(c), tr = r.tr; ok(tr.every((s, i) => isFinite(s.x + s.y + s.v) && s.h >= -0.01 && (!i || s.x >= tr[i - 1].x - 0.2)), 'Spur Landung ' + t); near(tr[tr.length - 1].x, l.real, 0.1, 'Landung hält ' + t);
  for (const k of ['to', 'ld']) { const f = k === 'to' ? P.takeoff : P.landing, mm = P.maxMass(c, k); if (mm) ok(f({ ...c, m: mm - 0.01 }).ok, 'grösste Masse reicht ' + t); if (mm && mm < P.M_MAX - 1) ok(!f({ ...c, m: mm + 3 }).ok, 'mehr Masse reicht nicht ' + t); }
}

// Aussagen der Lektionen
{ const T = o => P.takeoff(D(o)), all = { pa: 3000, oat: 30, surf: 'grasswet', slope: 2, len: 700 }, tr = { pa: 3000, oat: 25, surf: 'grass', len: 800 };
  ok(T({ m: 1157 }).real / T({ m: 1157 / 1.1 }).real > 1.2, '10 % mehr Masse, über 20 % länger');
  ok(P.runTo(D(all), { mode: 'go' }).end === 'trees' && T(all).rollReal > 700, 'alles zusammen: hebt nach dem Bahnende ab, trifft die Bäume');
  ok(P.runTo(D({ ...all, len: 600 }), { mode: 'stop' }).end === 'stopped', 'Abbruch bei halber Bahn reicht');
  const vx = P.runTo(D(tr), { mode: 'go', climb: 'vx' }), vy = P.runTo(D(tr), { mode: 'go', climb: 'vy' }); ok(vx.end === 'ok' && vy.end === 'trees' && vx.hTree > vy.hTree, 'Vx kommt über die Bäume, Vy nicht');
  ok(T({ surf: 'grass', slope: 2, wind: 6, len: 1000 }).ok && !T({ surf: 'grass', slope: -2, wind: -6, len: 1000 }).ok, 'hinauf mit Gegenwind geht, hinunter mit Rückenwind nicht');
  const e = T({ len: 760, stop: 60, clear: 120 }); ok(e.ok && !T({ len: 700, clear: 120 }).ok, 'Stopway und Clearway');
  ok(P.landing(D({ fast: 10, len: 620 })).real > 620 && P.landing(D({ len: 620 })).ok, 'zu schnell: über das Ende'); ok(ld.air > ld.rollReal, 'mehr als die Hälfte geflogen');
  ok(!T({ surf: 'grass', oat: 25 }).ok && P.maxMass(D({ surf: 'grass', oat: 10 }), 'to') > P.maxMass(D({ surf: 'grass', oat: 25 }), 'to'), 'kühler erlaubt mehr Masse'); }

// Übungsfragen: vier verschiedene Antworten, die richtige stimmt mit der ersten im Entwurf überein
{ const R = P.rng(5); let last; for (let i = 0; i < 3000; i++) { const q = P.makeQuestion(R, null, last); ok(q.a.length === 4 && new Set(q.a).size === 4, 'vier verschiedene Antworten: ' + q.q); ok(q.c >= 0 && q.c < 4 && q.why, 'Lösung: ' + q.q); last = q.q; } }
{ const s = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'); ok((s.match(/\n    q: \{/g) || []).length === 19, '19 Lektionen mit Frage'); }
console.log(bad ? `${bad} von ${n} Prüfungen falsch` : `${n} Prüfungen gut`); process.exit(bad ? 1 : 0);
