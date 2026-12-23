// Prüft Rechnung, Lektionen und Fragen ohne Browser.   node heckrotor/src/pruefen.js
const fs = require('fs'), path = require('path'), vm = require('vm'), R = require('./js/05-rechnen.js');
let ok = 0, bad = 0; const check = (n, c, w) => { if (c) ok++; else { bad++; console.log('FEHLER', n, w === undefined ? '' : w); } };
const lauf = (k, o, T, vor) => { const s = R.NEUZ(), b = Object.assign({ k, m: R.TYP[k].m, rho: R.RHO0, V: 0, vs: 0, feet: 'hold', eng: true, drv: true, cyc: true, slots: true, psiT: 0, rate: 0 }, vor || {}); s.V = b.V; s.vs = b.vs; s.h = 500; for (let i = 0; i < 700; i++) R.schritt(s, b, 1 / 120); s.psi = 0; s.r = 0; s.z = 0; s.w = 0; Object.assign(b, o); let rm = 0; for (let i = 0; i < T * 120; i++) { R.schritt(s, b, 1 / 120); if (Math.abs(s.r) > Math.abs(rm)) rm = s.r; for (const q of ['psi', 'r', 'z', 'h', 'T', 'Q']) if (!isFinite(s[q])) { check(k + ' Zahl ' + q, false); return s; } } s.rm = rm; return s; };
for (const k in R.TYP) {
  const H = R.TYP[k], d = H.dir, t0 = R.trimm(k, H.m, 0, 0, R.RHO0), t1 = R.trimm(k, H.m, 100 * R.KTM, 0, R.RHO0);
  check(k + ' Schub · Arm = Drehmoment', Math.abs(t0.need * H.lt - t0.Q) < 1, t0.need); check(k + ' Leistung am Heck 4 bis 15 %', t0.Pt / t0.Ptot > 0.04 && t0.Pt / t0.Ptot < 0.15, t0.Pt / t0.Ptot); check(k + ' Schweben unter Höchstleistung', t0.Ptot * 1.03 < H.Pmax * 1000, t0.Ptot);
  check(k + ' Flosse entlastet in Fahrt', t1.sf > 0.15 && t0.sf < 0.01 && t1.Pt / t1.Ptot < t0.Pt / t0.Ptot); check(k + ' Anteile = 1', Math.abs(t1.sf + t1.ss + t1.sd - 1) < 1e-6);
  let s = lauf(k, {}, 5); check(k + ' ruhiges Schweben', Math.abs(s.psi) < 0.02 && Math.abs(s.z) < 0.5, [s.psi, s.z]);
  s = lauf(k, { feet: 'fixed', vs: 4.3 }, 4); check(k + ' mehr Leistung dreht gegen den Rotor', s.psi * d > 0.3, s.psi); s = lauf(k, { feet: 'fixed', vs: -4.5 }, 4); check(k + ' weniger Leistung dreht mit dem Rotor', s.psi * d < -0.3, s.psi);
  s = lauf(k, { vs: 4.3 }, 4); check(k + ' Pilot hält die Nase', Math.abs(s.psi) < 0.12, s.psi); s = lauf(k, { cyc: false }, 5); check(k + ' Drift zur Seite des Heckschubs', s.z * d > 0.5, s.z);
  s = lauf(k, { feet: 'fixed', drv: false }, 3); check(k + ' Ausfall im Schweben', s.rm * d > 1.4, s.rm); const n = lauf(k, { feet: 'fixed', drv: false, eng: false }, 6); check(k + ' Gas zu: Drehung klingt ab', Math.abs(n.r) < 0.6 * Math.abs(s.rm), n.r);
  s = lauf(k, { feet: 'fixed', drv: false }, 12, { V: 85 * R.KTM }); check(k + ' Ausfall in Fahrt: Flosse fängt', s.psi * d > 0 && Math.abs(s.psi) < 1.2, s.psi); s = lauf(k, { eng: false, vs: -8.6 }, 8, { V: 60 * R.KTM }); check(k + ' Autorotation: Gegenpedal', s.ped < 0 && Math.abs(s.T) < 0.2 * t0.need, [s.ped, s.T]);
}
{ const a = R.trimm('md520', 1500, 0, 0, R.RHO0), b = R.trimm('md520', 1500, 80 * R.KTM, 0, R.RHO0); check('Schlitze tragen im Schweben 60 bis 70 %', a.ss > 0.6 && a.ss < 0.7, a.ss); check('Schlitze wirken in Fahrt kaum', b.ss < 0.03, b.ss); }
check('gleiche Abstände: ein Ton', R.harm(R.GLEICH(10), 10) > 0.99 && R.harm(R.GLEICH(10), 7) < 0.01); check('ungleiche Abstände: kein Ton über 0.8', Math.max(...[...Array(30)].map((_, i) => R.harm(R.UNGLEICH, i + 1))) < 0.8);
// Lektionen und Fragen
const J = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), les = J('60-lektionen.js'), ueb = J('65-uebung.js'), zei = J('42-zeichen.js'), dia = J('50-diagramme.js'), sta = J('70-start.js');
const { LESSONS, SZ } = vm.runInNewContext('(() => {' + les.slice(les.indexOf('const SZ'), les.indexOf('const lessonItems')) + '; return { LESSONS, SZ }; })()', { CV: n => '[[' + n + ']]' }), items = LESSONS.filter(l => !l.g);
const SCHILD = [...zei.matchAll(/^label\('([^']+)'/gm)].map(m => m[1]), WERT = [...les.matchAll(/case '(\w+)'/g)].map(m => m[1]), BILD = [...dia.matchAll(/^  (\w+)\(c\) \{/gm)].map(m => m[1]), SICHT = [...sta.slice(sta.indexOf('const VIEWS'), sta.indexOf("$('#camSeg')")).matchAll(/\['(\w+)'/g)].map(m => m[1]);
check('22 Lektionen', items.length === 22, items.length);
items.forEach((l, i) => {
  const n = 'Lektion ' + (i + 1); check(n + ' Text', l.t && l.s && l.b && l.x && l.b.startsWith('<p>')); check(n + ' Frage', l.q.a.length === 4 && l.q.why && new Set(l.q.a).size === 4); check(n + ' Übung', l.set.k in R.TYP && SICHT.includes(l.set.view) && (!l.set.sz || l.set.sz in SZ));
  for (const s of l.labels || []) check(n + ' Schild ' + s, SCHILD.includes(s));
  for (const [c] of l.acts) { const [k, v] = c.split(':'); check(n + ' Knopf ' + c, { sz: v in SZ, typ: v in R.TYP, view: SICHT.includes(v), kt: +v >= 0, mass: +v >= R.TYP.r44.mMin && +v <= R.TYP.r44.mMax, slots: /^[01]$/.test(v), stat: /^[01]$/.test(v), klang: /^(even|uneven|r44|off)$/.test(v), flotte: v === '1' }[k]); }
  for (const m of l.b.matchAll(/data-v="(\w+)"/g)) check(n + ' Wert ' + m[1], WERT.includes(m[1])); for (const m of l.b.matchAll(/\[\[(\w+)\]\]/g)) check(n + ' Diagramm ' + m[1], BILD.includes(m[1])); check(n + ' HTML', (l.b.match(/<b>/g) || []).length === (l.b.match(/<\/b>/g) || []).length);
});
const RULES = vm.runInNewContext(ueb.slice(ueb.indexOf('const RULES'), ueb.indexOf('const CALC')) + ';RULES', {});
RULES.forEach(([q, a, why, set]) => check('Regel ' + q, a.length === 4 && new Set(a).size === 4 && why.length > 20 && set.k in R.TYP && SICHT.includes(set.view) && (!set.sz || set.sz in SZ)));
// Rechenaufgaben: vier verschiedene Antworten bei allen Zufallswerten
const ctx = vm.createContext({ Math, Object, String, PI: Math.PI, fmt: x => String(Math.round(x)) }); vm.runInContext('const pick = a => a[(Math.random() * a.length) | 0];' + ueb.slice(ueb.indexOf('const CALC'), ueb.indexOf('const setQ')) + ';this.CALC = CALC;', ctx);
ctx.CALC.forEach((f, i) => { let e = null; for (let k = 0; k < 300; k++) { const q = f(); if (new Set(q.a).size !== 4 || /NaN|undefined/.test(q.a.join() + q.why)) e = q.a.join(' | '); } check('Rechnen ' + (i + 1), !e, e); });
const html = path.join(__dirname, '..', 'index.html'); if (fs.existsSync(html)) check('index.html ist gebaut', fs.readFileSync(html, 'utf8').includes('Fenestron'));
console.log(bad ? bad + ' Fehler, ' : 'Alles in Ordnung: ', ok + ' Prüfungen bestanden'); process.exit(bad ? 1 : 0);
