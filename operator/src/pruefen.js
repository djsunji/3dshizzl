// Prüft Rechenkern und Lektionen: node operator/src/pruefen.js
const fs = require('fs'), path = require('path'), O = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, eq = (a, b, t) => ok(a === b, `${t}: ${a} statt ${b}`), near = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${a} statt ${b} ± ${d}`);
const rd = f => fs.readFileSync(path.join(__dirname, f), 'utf8');

// Betrieb: Befund je Fall, Posten bekannt
eq(Object.keys(O.ORG).map(k => k + O.ORG[k].lev).join(), 'ok0,gnd2,cmm2,late1,am1,small0', 'Befunde'); eq(O.NOM.join(), 'fo,ct,go,ca', 'benannte Personen'); for (const k in O.ORG) for (const p of O.ORG[k].off) ok(p in O.POST, k + ' ' + p);

// Schranken: ohne Genehmigung genau dann zu, wenn eine verlangt ist; mit allen offen, ausser ein anderer Grund
for (const k in O.FLT) { const f = O.FLT[k], a = O.gates(k, []), b = O.gates(k, O.ALLAPP); ok(f.need.every(x => x in O.APP), k + ' Genehmigungen'); eq(a.stop, f.bad !== undefined ? f.bad : f.need.length ? 3 : -1, k + ' ohne'); eq(b.stop, f.bad !== undefined ? f.bad : -1, k + ' mit allen'); eq(O.gates(k, O.ALLAPP, false).stop, 0, k + ' ohne AOC');
  for (const own of [[], O.ALLAPP]) { const s = O.gates(k, own).stop; let l = -99; for (let t = 0; t <= O.GT; t += 0.05) { const x = O.gateX(k, own, t); ok(x >= l - 1e-9, k + ' fährt vorwärts'); if (s >= 0) ok(x + 21 * 0.115 < O.GX[s], k + ' hält vor der Schranke'); l = x; } if (s < 0) ok(l > O.GX[3] + 3, k + ' kommt durch'); else near(l, O.GX[s] - 3.1, 0.01, k + ' steht'); }
  for (const x of f.need) eq(O.gates(k, f.need.filter(y => y !== x)).stop, 3, k + ' ohne ' + x); }

// Handbuch: Übung zeigt auf vorhandene Kapitel; MEL ist B9, Flugdienstzeiten A7
for (const q of O.OMQ) ok(q.q && q.w && O.BOOK[q.p] && O.BOOK[q.p].ch[q.c], q.q); eq(O.BOOK.B.ch[9], 'Minimum equipment list', 'B9'); eq(O.BOOK.B.ch[8], 'Configuration deviation list', 'B8'); eq(O.BOOK.A.ch[7], 'Flight time limitations', 'A7'); eq(O.BOOK.A.ch[3], 'Management system', 'A3'); eq(O.BOOK.A.ch[11], 'Handling of accidents and occurrences', 'A11');

// Kommandant: Band «an Bord» umschliesst das Band «Flugzeug»
for (let t = 0; t <= O.CAP.T; t += 0.05) { const d = O.duty(t); ok(!d.ab || d.pb, 'Bänder bei ' + t.toFixed(2)); ok(O.capY(t) >= 0 && O.capY(t) <= 5.21, 'Höhe'); if (!d.ab) near(O.capY(t), 0, 1e-6, 'am Boden'); }
for (const k in O.SIT) { const s = O.SIT[k]; ok(s.a.length === 3 && s.a[s.c] && s.w, k + ' vollständig'); }

// Meldung: Zeiten steigen, Fristen eingehalten, Abstand zum Triebwerk
for (const r in O.REP) { const E = O.REP[r].ev; E.forEach((e, i) => { ok(!i || e[0] > E[i - 1][0], r + ' Reihenfolge'); eq(O.evAt(r, e[0]), i, r + ' Ereignis ' + e[1]); }); let l = -1; for (let t = 0; t <= O.REP[r].T; t += 0.05) { const d = O.dayAt(r, t); ok(d >= l - 1e-9, r + ' Tage'); l = d; } }
const at = x => O.REP.yes.ev.find(e => e[1] === x)[0]; ok(O.dayAt('yes', at('Safety office')) <= 3, '72 h Person'); ok(O.dayAt('yes', 23.5) - O.dayAt('yes', 15) <= 3, '72 h Betrieb'); ok(O.dayAt('yes', at('Action')) <= 30, '30 Tage'); ok(O.dayAt('yes', at('Loop closed')) <= 90, '3 Monate');
near(O.gap1(6), 0.5, 1e-9, 'Beinahe'); near(O.gap2('yes', 55), 6, 1e-9, 'hält an der neuen Linie'); near(O.gap2('no', 29), 0, 1e-9, 'Treffer'); for (let t = 48; t < 62; t += 0.1) ok(O.gap2('yes', t) >= 6, 'neue Linie nie überfahren');

// Risikomatrix nach ICAO Doc 9859
const Z = { no: '3A 4A 4B 5A 5B 5C', go: '1B 1C 1D 1E 2D 2E 3E' }, cells = []; for (let p = 1; p <= 5; p++) for (const s of O.SL) cells.push(p + s); for (const z in Z) eq(cells.filter(c => O.zone(c) === z).join(' '), Z[z], z); eq(cells.filter(c => O.zone(c) === 'lim').length, 12, 'tolerierbar');
const RK = { no: 2, lim: 1, go: 0 }; for (const h in O.HAZ) for (let m = 0; m < 8; m++) { const on = [0, 1, 2].filter(i => m >> i & 1), r = O.risk(h, on); ok(RK[r.z] <= RK[O.risk(h, []).z], h + ' nie schlimmer'); ok(cells.includes(r.c), h + ' Feld'); } eq(O.risk('veh', [0]).c, '3B', 'Haltelinie'); eq(O.risk('veh', [2]).c, '4C', 'Schritttempo'); eq(O.risk('fat', [2]).c, '3B', 'Erinnerung allein'); eq(O.risk('una', []).z, 'no', 'Anflüge');
eq(Object.values(O.PIL).reduce((a, p) => a + p.el.length, 0), 12, 'zwölf Elemente');

// Lektionen, Knöpfe, Ansichten, Beschriftungen
const src = rd('js/60-lektionen.js'), st = rd('js/70-start.js'), page = rd('page.html'), L = new Function(src.slice(0, src.indexOf('const lessonItems')) + 'return LESSONS;')().filter(l => !l.g), VIEWS = new Function(st.slice(st.indexOf('const VIEWS'), st.indexOf('const views =')) + 'return VIEWS;')();
eq(L.length, 25, 'Lektionen'); const TABS = ['lessons', 'airline', 'manual', 'commander', 'safety']; for (const t of TABS) ok(page.includes(`data-panel="${t}"`) && page.includes(`data-tab="${t}"`), 'Reiter ' + t);
const inn = o => v => v in o, G = { org: inn(O.ORG), flt: inn(O.FLT), sit: inn(O.SIT), rep: inn(O.REP), haz: inn(O.HAZ), pil: v => !v || v in O.PIL, book: v => !v || v in O.BOOK, ch: v => !!O.BOOK[v[0]].ch[+v.slice(1)], own: v => v === 'all' || v === 'none', ms: v => v === 'none' || +v >= 0 && +v < 3, emg: v => v === '0' || v === '1', tab: v => TABS.includes(v), view: () => true, t: () => true };
const names = [...Object.values(O.SIT).map(s => s.n), 'Risk now', 'Before'];
for (const l of L) { ok(l.t && l.s && l.b && l.x && l.q && l.labels && l.acts.length >= 2, l.t + ': vollständig'); ok(/^<p>/.test(l.b) && l.b.includes('<ul>'), l.t + ': Watch und Try it'); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.a[l.q.c] && l.q.why, l.t + ': Frage'); ok(!/ß|—/.test(JSON.stringify(l)), l.t + ': Zeichen');
  ok(VIEWS[l.set.mode] && VIEWS[l.set.mode].some(v => v[0] === l.set.view), l.t + ': Ansicht'); for (const k of ['org', 'flt', 'sit', 'rep', 'haz', 'pil', 'book']) if (l.set[k] !== undefined) ok(G[k](l.set[k]), l.t + ': ' + k); for (const b of l.labels) ok(names.includes(b) || st.includes(`'${b}`), l.t + ': Beschriftung ' + b);
  for (const [a, t] of l.acts) { const i = a.indexOf(':'), k = a.slice(0, i), v = a.slice(i + 1); ok(t && G[k] && G[k](v), l.t + ': ' + a); if (k === 'view') ok(VIEWS[l.set.mode].some(w => w[0] === v), l.t + ': ' + a + ' am Ort'); if (k === 't') ok(+v <= (l.set.mode === 'rep' ? O.REP[l.set.rep].T : O.CAP.T), l.t + ': ' + a); } }
for (const f of ['page.html', 'js/05-rechnen.js']) ok(!/—/.test(rd(f)), 'Gedankenstrich in ' + f);
for (const e of [...O.REP.yes.ev, ...O.REP.no.ev]) ok(new RegExp(`['{, ]${e[1]}[':]`).test(st.slice(st.indexOf('const STORY'), st.indexOf('function camPose'))), 'Kamera für ' + e[1]);
console.log(bad ? bad + ' Fehler' : 'alles gut', '(' + n + ' Prüfungen)'); process.exit(bad ? 1 : 0);
