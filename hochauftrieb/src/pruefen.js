// Prüft Rechenkern und Lektionen ohne Browser. Aufruf: node hochauftrieb/src/pruefen.js
const fs = require('fs'), path = require('path'), HL = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (t, c) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, near = (a, b, e) => Math.abs(a - b) <= e;
const o = (te, d, le, k, aoa) => ({ te, d, le: le || 'none', k: k === undefined ? 1 : k, aoa: aoa || 0 }), C = (...a) => HL.coeffs(o(...a)), M = (...a) => HL.crit(o(...a));
// Beiwerte: Reihenfolge der Klappen, kritischer Winkel, Widerstand
const TES = ['plain', 'split', 'slotted', 'fowler', 'double'], LES = ['droop', 'krueger', 'slat'], clean = M('none', 0);
TES.reduce((v, t) => { const m = M(t, 40).clm; ok('CLmax steigt: ' + t, m > v); return m; }, clean.clm);
for (const t of TES) { ok(t + ': kritischer Winkel kleiner', M(t, 40).am < clean.am); ok(t + ': mehr Auftrieb bei 4°', C(t, 40, 'none', 1, 4).cl > C('none', 0, 'none', 1, 4).cl); ok(t + ': mehr Widerstand', C(t, 40, 'none', 1, 4).cd > C('none', 0, 'none', 1, 4).cd); let v = 0; for (let d = 0; d <= 40; d += 5) { const m = M(t, d).clm; ok(`${t} ${d}°: CLmax fällt nicht`, m >= v - 1e-9); v = m; } }
LES.reduce((v, l) => { const m = M('none', 0, l); ok(l + ': mehr CLmax und Winkel', m.clm > v.clm && m.am > v.am); return m; }, clean);
for (const t of TES) ok(t + ' mit Vorflügel: Winkel wieder grösser', M(t, 40, 'slat').am > M(t, 40).am + 3);
ok('Spreizklappe hat am meisten Widerstand', TES.every(t => t === 'split' || C(t, 40, 'none', 1, 4).cd < C('split', 40, 'none', 1, 4).cd)); ok('nur Fowler verlängert', HL.extOf(o('fowler', 40)) > 0.15 && HL.extOf(o('plain', 40)) < 0.01 && HL.extOf(o('split', 40)) < 0.01);
{ const ld = c => c.cl / c.cd; ok('beste Gleitzahl ohne Klappen', ld(C('none', 0, 'none', 1, 5)) > ld(C('fowler', 15, 'slat', 0.7, 5)) && ld(C('fowler', 15, 'slat', 0.7, 5)) > ld(C('fowler', 40, 'slat', 1, 5))); }
// Strömung: alle Kombinationen ergeben endliche Werte
for (const t of ['none', ...TES]) for (const l of ['none', ...LES]) { const f = HL.flow(o(t, 40, l, 1, 6)); ok(`Strömung ${t}/${l}`, f && Number.isFinite(f.cl) && f.cl > 0.3 && f.cd > 0); }
// Flugzeuge: jede Stufe senkt die Überziehgeschwindigkeit
for (const k of ['a321', 'b748', 'c172']) { let v = 1e3; HL.AC[k].st.forEach((s, i) => { const x = HL.vsKt(k, i); ok(`${k} Stufe ${i}: VS sinkt`, x < v); v = x; }); }
ok('VS geht mit der Wurzel der Masse', near(HL.vsKt('a321', 0, 80) / HL.vsKt('a321', 0, 60), Math.sqrt(80 / 60), 0.002));
ok('Klappen senken den Anstellwinkel', HL.trim('a321', 5, 170, 75, 0, 0).aoa < HL.trim('a321', 0, 170, 75, 0, 0).aoa - 5); ok('155 kt sauber überzogen', HL.trim('a321', 0, 155, 75, 0, 0).stalled);
{ const [a, b, c] = [2, 3, 4].map(i => HL.takeoff(i)); ok('Start: Rollstrecke kürzer, Steigen flacher', a.run > b.run && b.run > c.run && a.grad > b.grad && b.grad > c.grad); }
// Vorführungen
{ const R = HL.run('app'); for (const p of R.p) if (p.stalled) { ok('Anflug überzogen bei ' + p.t, false); break; } ok('Anflug endet mit FULL', R.at(R.T).c > 4.99); R.p.forEach(p => { if (Math.abs(p.t % 1) < 0.01) ok('Anflug unter VFE bei ' + p.t.toFixed(0), p.kt <= Math.min(...[Math.floor(p.c), Math.ceil(p.c)].filter(i => i > 0).map(i => HL.AC.a321.st[i][6]).concat(999)) + 0.5); }); }
{ const R = HL.run('late'); ok('Einfahren ohne Überziehen', !R.p.some(p => p.stalled)); ok('erst Klappen, dann Vorflügel', R.ev.length === 2 && R.ev[0][0] < R.ev[1][0] && /Flaps/.test(R.ev[0][1])); }
{ const R = HL.run('early'); ok('zu früh: überzogen, dann erholt', R.p.some(p => p.stalled) && !R.at(R.T).stalled && R.ev.length === 3); ok('Höhenverlust', Math.max(...R.p.map(p => p.h)) - R.at(14).h > 50); }
ok('Asymmetrie: rollt nach rechts', HL.run('asym').at(14).ph > 30); ok('Flügelspitzenbremsen: Flügel bleiben gerade', HL.run('wtb').p.every(p => p.ph < 8));
// Lektionen: Felder, Knöpfe und Fragen
const src = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), L = new Function(src('60-lektionen.js').split('const lessonItems')[0] + '; return LESSONS;')().filter(l => !l.g), start = src('70-start.js');
const CONF = { a321: 6, b748: HL.AC.b748.st.length, c172: 4 }, ACTS = ['cfg', 'ac', 'ap', 'conf', 'tc', 'run', 't', 'view', 'd', 'press', 'tufts'], names = new Set([...start.matchAll(/label\('([^']+)'/g)].map(m => m[1]));
ok('24 Lektionen', L.length === 24);
L.forEach((l, i) => { const T = `Lektion ${i + 1}: `; ok(T + 'Felder', l.t && l.s && l.b && l.x && l.set && l.acts.length >= 3); ok(T + 'Frage', l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why); ok(T + 'kein ß, kein Gedankenstrich', !/ß|—/.test(JSON.stringify(l)));
  (l.labels || []).forEach(x => ok(T + 'Schild ' + x, names.has(x)));
  for (const [c] of l.acts) { const [k, v] = c.split(':'), p = v.split('/'); ok(T + c, ACTS.includes(k)); if (k === 'cfg') ok(T + c + ' gültig', ['none', ...TES].includes(p[0]) && +p[1] <= 40 && ['none', ...LES].includes(p[2]) && +p[3] <= 1 && +p[4] <= 26); if (k === 'ac') ok(T + c + ' Stufe', +p[1] < CONF[p[0]]); if (k === 'conf') ok(T + c + ' Stufe', +v < CONF[l.set.place]); if (k === 'run') ok(T + c + ' Vorführung', HL.RUNS[v]); if (k === 't') ok(T + c + ' Zeit', l.set.run && +v < HL.RUNS[l.set.run].T); } });
console.log(`${n} Prüfungen, ${bad} Fehler`); process.exit(bad ? 1 : 0);
