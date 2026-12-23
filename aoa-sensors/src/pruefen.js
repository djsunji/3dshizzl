#!/usr/bin/env node
// Prüft Anströmung, Abstimmung, Flüge, Übung und Lektionen von Angle of Attack Sensors (ohne Browser).
// Aufruf: node aoa-sensors/src/pruefen.js
const fs = require('fs'), path = require('path'), M = require('./js/05-rechnen.js'); let ok = 0, bad = 0;
const t = (n, c, v) => { if (c) ok++; else { bad++; console.log('✗ ' + n + (v !== undefined ? '  (' + v + ')' : '')); } }, near = (a, b, e) => Math.abs(a - b) <= e;

/* ---------- Anströmung ---------- */
t('Örtlicher Winkel 1.5- bis 2-mal so gross', M.KUP >= 1.5 && M.KUP <= 2, M.KUP);
for (let a = -4; a <= 16; a += 1) for (let b = -10; b <= 10; b += 2) { const l = M.localAoA(a, b, -1), r = M.localAoA(a, b, 1); t(`Mittel links/rechts bei ${a}/${b}`, near(M.bodyFrom((l + r) / 2), a, 1e-9)); if (b > 0) t('Wind von rechts: links mehr', l > r); }

/* ---------- Abstimmung ---------- */
for (let a = 0; a <= 14; a += 0.5) {
  const h = M.vote('three', [a, a, a]); t('Drei gesunde: richtig', near(h.out, a, 1e-9) && !h.rej.length);
  for (const f of ['bent', 'cal', 'snap']) for (let i = 0; i < 3; i++) { const v = [a, a, a]; v[i] = M.readVane(f, a, 0); const R = M.vote('three', v); t(`Eine ${f}: fliegt raus`, R.rej.join() === String(i) && near(R.out, a, 1e-9)); }
  const T = M.vote('three', [4, 4, a]), off = Math.abs(a - 4) > 2; t('Zwei gleiche gewinnen', off ? T.rej.join() === '2' && T.out === 4 : !T.rej.length);
  const D = M.vote('two', [M.readVane('cal', a, 0), a]); t('Zwei: Unterschied schaltet ab', D.out === null && D.alert); t('Eine: niemand merkt es', near(M.vote('one', [a + 21, a, a]).out, a + 21, 1e-9));
}
t('5° Unterschied bleibt unter der Schwelle von 5.5°', M.vote('two', [9, 4]).out === 6.5);

/* ---------- Flüge ---------- */
const F = (i, k) => M.flyAll(i, k), P = F('prot', 'pullall'), O = F('one', 'watch'), A = F('fast', 'adr'), B = F('fast', 'pull'), C = F('slow', 'card'), W = F('slow', 'wait'), X = F('mcas', 'cutout'), G = F('mcas', 'fight'), N = F('mcas', 'compare');
t('Gesund: voll gezogen, kein Abriss', P.ending === 'ok' && P.stallT === 0); { const h = P.hist[P.hist.length - 20]; t('Gesund: bleibt bei alpha max', near(h.a, h.max, 0.5), h.a + ' / ' + h.max); }
t('Eine klemmt: nichts passiert', O.ending === 'ok' && O.first.drop === null && O.lost < 100 && O.ap);
t('Zwei klemmen: Nase fällt erst später', A.first.drop > 8 && A.first.drop < 30, A.first.drop); t('Zwei ADR aus: sicher, alternate law', A.ending === 'ok' && A.law === 'alternate' && A.lost < 1000, A.lost); t('Nur ziehen: über 4,000 ft verloren, Stick am Anschlag', B.ending === 'lost' && B.lost > 4000 && B.y > 0.95, B.lost);
t('Grenze fällt mit Mach', M.protA(M.AC.a321.clean, 0.75) < M.protA(M.AC.a321.clean, 0.6) && M.stallA(M.AC.a321.clean, 0.75) < M.stallA(M.AC.a321.clean, 0.4));
t('Karte: kein Abriss', C.ending === 'ok' && C.stallT === 0); t('Warten: Abriss, Schutz kommt nie', W.stallT > 5 && !W.prot && W.first.drop === null, W.stallT); t('Warten: die Warnung von Fahne 3 kommt', W.hist.some(h => h.w));
t('Trimmen, dann abschalten: sicher', X.ending === 'ok' && X.cut && Math.abs(X.dih) < 0.5 && X.mc.n === 1); t('Nur ziehen: Sturzflug nach mehreren Aktivierungen', G.ending === 'dive' && G.mc.n >= 2, G.ending + ' ' + G.mc.n); t('Neue Software: trimmt nicht', N.ending === 'ok' && N.mc.n === 0);
for (const id of Object.keys(M.SCN)) { const S = M.SCN[id]; t(id + ': Techniken haben Namen', M.TECH[S.ok] && M.TECH[S.bad]); t(id + ': Urteil', M.verdict(F(id, S.ok)).ok, JSON.stringify(M.verdict(F(id, S.ok)).list)); if (S.bad !== S.ok) t(id + ': Fehler wird erkannt', !M.verdict(F(id, S.bad)).ok); }

/* ---------- Übung ---------- */
let sd = 5; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, cnt = [0, 0, 0, 0];
for (let i = 0; i < 1500; i++) { const p = M.randomPanel(rnd), g = p.v.filter(x => Math.abs(x - p.a) < 1.5).length; cnt[p.ans]++; t('Tafel: Pitch minus Bahn', near(p.pitch - p.path, p.a, 0.06)); t('Tafel: eindeutig', p.ans < 3 ? g === 2 && Math.abs(p.v[p.ans] - p.a) > 2.4 : g === 1, JSON.stringify(p)); }
t('Übung: alle vier Antworten kommen vor', cnt.every(n => n > 200), cnt.join());

/* ---------- Lektionen und Fragen ---------- */
const src = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), L = new Function(src('60-lektionen.js').split('const lessonItems')[0] + '\nreturn LESSONS;')(), QB = new Function('randomPanel', src('65-uebung.js').slice(src('65-uebung.js').indexOf('const QB')) + '\nreturn QB;')();
const items = L.filter(l => !l.g), codes = /^(nose:-?[\d.]+,-?\d+|bench:(vane|cone|mfp|tab|reed),(ok|stuck|bent|snap|cal),\d+|fault:(ok|stuck|bent|snap|cal)|ang:\d+|heat:[01]|sway:[01]|vote:(one|two|three),(ok|stuck|bent|cal)(-(ok|stuck|bent|cal)){2},[\d.]+|find:[12]|scn:(prot|one|fast|slow|mcas)(,\w+)?|cmp:(fast|slow|mcas)|hand:(prot|one|fast|slow|mcas)|view:(left|front|right|cut|wing|board|side|behind|vanes|path)|q:(a|h|y|kt)|tab:(practice|fly|vote|sensor|air))$/;
const code = c => { if (!codes.test(c)) return false; const m = c.match(/^scn:\w+,(\w+)$/); return !m || !!M.TECH[m[1]]; };
t('24 Lektionen', items.length === 24, items.length); t('Titel sind verschieden', new Set(items.map(l => l.t)).size === items.length);
for (const l of items) {
  t(l.t + ': Aufbau', code(l.set), l.set); t(l.t + ': Kamera', codes.test('view:' + l.view)); t(l.t + ': Knöpfe', l.acts.length >= 2 && l.acts.every(a => code(a[0])), JSON.stringify(l.acts.filter(a => !code(a[0])))); t(l.t + ': Frage', l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why);
  t(l.t + ': Merksatz', l.x.length > 40); t(l.t + ': kein Gedankenstrich', !/[–—]/.test(JSON.stringify(l))); t(l.t + ': HTML geschlossen', ['b', 'p', 'li', 'ul'].every(k => (l.b.match(new RegExp(`<${k}>`, 'g')) || []).length === (l.b.match(new RegExp(`</${k}>`, 'g')) || []).length));
}
for (const q of QB) t('Frage: ' + q[0], q[1].length === 4 && new Set(q[1]).size === 4 && q[2] && code(q[3]) && !/[–—]/.test(JSON.stringify(q)));
console.log(`${ok} Prüfungen gut, ${bad} schlecht`); process.exit(bad ? 1 : 0);
