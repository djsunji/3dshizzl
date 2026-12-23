// Prüft Rechenkern, Aufgaben und Lektionen: node waegung/src/pruefen.js
const fs = require('fs'), path = require('path'), A = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, near = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${a} statt ${b} ± ${d}`);
const rd = f => fs.readFileSync(path.join(__dirname, f), 'utf8'), st = o => Object.assign(A.CLEAN(), o || {});

// Saubere Wägung: Ergebnis gleich der wahren leeren Masse, Bug 212 kg, Haupträder 268 und 269 kg
{ const h = A.sheet(st()); near(h.n, 212, 0.25, 'Bug'); near(h.l + h.r, 537, 0.5, 'Haupträder'); near(h.m, 757, 0.01, 'BEM'); near(h.x, A.BEM.x, 0.001, 'CG'); near(h.x, 1.01, 0.006, 'CG im Text'); ok(A.faults(st()).length === 0, 'keine Fehler'); }
near(A.pitch(A.S1), 0, 1e-6, 'waagrecht'); near(A.pitch(0) / A.DEG, 4.1, 0.1, '4° Nase hoch');
// Jeder Fehler allein wird gefunden und wirkt in die richtige Richtung
{ const d = o => { const h = A.sheet(st(o)); return [h.dm, h.dx * 100]; };
  let v = d({ lev: 0 }); near(v[0], 0, 0.75, 'schief: Masse'); near(v[1], 7, 0.5, 'schief: CG 7 cm hinten'); v = d({ lev: 1.6 }); ok(v[1] < -2, 'Nase tief: CG vorn');
  near(d({ tools: 1 })[0], 12, 0.6, 'Werkzeug'); near(d({ seat: 1 })[0], -11, 0.6, 'Sitz'); near(d({ wet: 1 })[0], 6, 0.6, 'nass'); near(d({ chocks: 1 })[0], 4, 0.6, 'Keile'); near(d({ chocks: 1, sub: 1 })[0], 0, 0.6, 'Keile abgezogen'); near(d({ fuel: 1, unus: 0 })[0], 142, 0.8, 'Treibstoff'); near(d({ unus: 0 })[0], -8, 0.01, 'nicht ausfliegbar');
  near(d({ wind: 15 })[0], -19, 1, 'Wind 15 kt'); near(d({ wind: 20 })[0] / d({ wind: 10 })[0], 4, 0.25, 'Wind im Quadrat');
  for (const o of [{ lev: 0 }, { tools: 1 }, { seat: 1 }, { wet: 1 }, { chocks: 1 }, { fuel: 0.5 }, { unus: 0 }, { wind: 5 }]) ok(A.faults(st(o)).length === 1, 'Fehlerliste ' + JSON.stringify(o)); ok(A.faults(A.MESS()).length === 7, '7 Fehler am Anfang'); }
// Ablauf endet mit der richtigen Masse, der Schwerpunkt läuft ohne Sprung auf die Waagen
{ let x = A.prog(0).x; for (let t = 0; t <= A.PT; t += 0.05) { const p = A.prog(t); ok(isFinite(p.x) && Math.abs(p.x - x) < 0.2, 'Ablauf ' + t); x = p.x; } const e = A.sheet(A.prog(A.PT).st); near(e.m, 757, 0.01, 'Ablauf Ende'); }
// A321neo: Momente um die Böcke, DOM, Lektionstext
{ const R = A.jacks(48400, 20.4); near(R.f + 2 * R.w, 48400, 0.01, 'Böcke Summe'); near((R.f * 2.74 + 2 * R.w * 21.83) / 48400, 20.4, 1e-6, 'Böcke CG'); near(R.f, 3630, 6, 'Bock vorn'); near(R.w, 22390, 6, 'Bock Flügel'); near(48400 + 170 + 300 + 1230, 50100, 0, 'DOM'); }
// Flotte: Mindestzahl nach GM, Grenzen, Aussage nach 4 und 5.6 Jahren
for (const [a, b] of [[2, 2], [3, 3], [4, 4], [9, 6], [10, 7], [12, 7], [19, 7], [29, 8], [30, 9], [49, 10]]) ok(A.need(a) === b, `Flotte ${a}: ${A.need(a)}`);
ok(A.fleetAt(0, 4).in && A.fleetAt(0, 4).m > 0 && !A.fleetAt(0, 9).in, 'Flugzeug 1'); { let o = 0; for (let i = 0; i < 12; i++) { ok(A.fleetAt(i, 0).in, 'Beginn ' + i); if (!A.fleetAt(i, 5.6).in) o++; } ok(o >= 1 && o < 6, 'nach 5.6 Jahren draussen: ' + o); }
// Umbau: Funkgeräte und Servo zusammen −4 kg und 2.2 cm
{ const d = A.modded(['radio', 'pilot']); near(d.dm, -4, 0.01, 'Umbau'); near(d.dx * 100, 2.2, 0.1, 'Umbau CG'); ok(d.over && !A.modded([]).over, 'Grenze'); near(A.LIMM, 5.8, 0.05, '0.5 % MLM'); near(A.LIMX * 100, 0.75, 0.01, '0.5 % MAC'); }
// Stichproben: Mittel, Streuung wird mit der Wurzel kleiner, Zuschläge, Formel der AMC
{ const all = A.stat1(A.POP); near(all.m, 84, 0.8, 'Mittel'); ok(all.e < 1, '2000 genügen'); ok(A.stat1(A.POP.slice(0, 20)).e > 5, '20 genügen nicht'); let s = 99; for (const k of [4, 9, 19, 50, 180]) { const q = A.stat1(A.flights(k)); ok(q.s < s, 'Streuung ' + k); s = q.s; near(q.m, all.m, 1, 'Flüge ' + k); } const L = A.flights(4); near(L.filter(x => x > 100).length / L.length * 100, 3, 1, '3 % darüber'); near(A.sample(20.20, 1, 70.6), 3145, 1, 'AMC-Beispiel'); for (const k of Object.keys(A.BAGS)) near(A.stat1(A.bags(k)).m, A.BAGS[k][1], 0.5, 'Koffer ' + k); }
{ const g = k => A.group(k).d; near(g('team'), 1234, 0.5, 'Rugby'); ok(Math.abs(g('mix')) < 150 && g('kids') < -2000, 'Gruppen'); near(g('miss'), 38 * 34, 0.5, 'Miss'); }
ok(JSON.stringify([A.small(5), A.small(6), A.small(9), A.small(10), A.small(19)].map(p => [p.male, p.female])) === '[[104,86],[96,78],[96,78],[92,74],[92,74]]', 'Tabelle klein');

// Aufgaben: vier verschiedene Antworten, die richtige aus dem Text unabhängig nachgerechnet
let s = 12345; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, num = t => +t.replace('−', '-').replace(/[^\d.-]/g, '');
for (const [ty] of A.QTYPE.slice(1)) for (let i = 0; i < 1500; i++) {
  const q = A.question(rnd, ty), g = num(q.a[q.c]), t = q.q.replace(/<[^>]+>/g, '').replace(/−/g, '-').replace(/(\d),(\d{3})/g, '$1$2'), v = [...t.matchAll(/-?\d+(?:\.\d+)?/g)].map(m => +m[0]); ok(q.a.length === 4 && new Set(q.a.map(num)).size === 4, ty + ' Antworten ' + q.a); ok(!/NaN|undefined/.test(JSON.stringify(q)), ty + ' Text');
  if (ty === 'cg') near(g, (v[0] * v[1] + v[2] * v[3]) / (v[0] + v[2]), 0.0051, t); if (ty === 'nose') near(g, v[0] * (v[3] - v[1]) / (v[3] - v[2]), 0.51, t); if (ty === 'bem') near(g, v[0] - v[1] - v[2] + v[3], 0, t);
  if (ty === 'mod') { const k = /removed/.test(t) ? -v[2] : v[2]; near(g, (v[0] * v[1] + k * v[3]) / (v[0] + k), 0.00051, t); } if (ty === 'half') near(g, v[0] / 200, 0, t); if (ty === 'fleet') ok(g === (v[0] <= 3 ? v[0] : Math.ceil(v[0] <= 9 ? (v[0] + 3) / 2 : (v[0] + 51) / 10)), t);
  if (ty === 'dom') near(g, v[0] + 170 + v[2] * 75 + v[3], 0, t); if (ty === 'pax') near(g, v[1] * (/charter/.test(t) ? 76 : 84) + v[2] * 35, 0, t); if (ty === 'verbal') near(g, v[0] + v[1] + 20, 0, t);
  if (ty === 'small') { const T = v[0] <= 5 ? [104, 86] : v[0] <= 9 ? [96, 78] : [92, 74], b = /without/.test(t) ? 6 : 0; near(g, v[1] * (T[0] - b) + v[2] * (T[1] - b), 0, t); ok(v[1] + v[2] <= v[0], 'Plätze ' + t); }
}
// Lektionen: vollständig, Knöpfe, Ansichten und Schilder gibt es, Zeichen
const src = rd('js/60-lektionen.js'), sj = rd('js/70-start.js'), page = rd('page.html'), I = new Function(src.slice(0, src.indexOf('const lessonItems')) + 'return LESSONS;')(), L = I.filter(l => !l.g), VW = new Function(sj.slice(sj.indexOf('const VIEWS'), sj.indexOf('const views =')) + 'for (const k in HIDDEN) for (const v of HIDDEN[k]) VIEWS[k].push([v]); return VIEWS;')();
const names = [...sj.matchAll(/label\('([^']+)'/g), ...sj.matchAll(/\['[flr]', '([^']+jack)'/g)].map(m => m[1]).concat('CG before'); ok(L.length === 22, 'Lektionen'); const TABS = ['lessons', 'weigh', 'people', 'practice']; for (const t of TABS) ok(page.includes(`data-panel="${t}"`) && page.includes(`data-tab="${t}"`), 'Reiter ' + t);
const good = (l, k, v) => ({ view: () => VW[l.set.mode].some(q => q[0] === v), tab: () => TABS.includes(v), st: () => v.split(',').every(p => { const [a, b] = p.split('='); return a in A.CLEAN() && isFinite(+b); }), mods: () => v === '' || v.split(',').every(m => m in A.MODS || Array.isArray(A.MODS) && A.MODS.some(x => x[0] === m || x.k === m)), t: () => !!l.set.prog || l.set.mode === 'pax', y: () => l.set.mode === 'fleet' && +v <= 12, n: () => +v >= 1 && +v <= 30, play: () => v === '1', seats: () => [4, 9, 19, 50, 180].includes(+v), grp: () => v in A.GROUPS, reg: () => v in A.BAGS, pax4: () => v === '1' || v === '2' }[k] || (() => false))();
for (const l of L) { ok(l.t && l.s && l.b && l.x && l.q && l.labels.length && l.acts.length >= 2, l.t + ': vollständig'); ok(/^<p>/.test(l.b) && l.b.includes('<ul>'), l.t + ': Watch und Try it'); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.a[l.q.c] && l.q.why, l.t + ': Frage'); ok(!/ß|—/.test(JSON.stringify(l)), l.t + ': Zeichen'); ok(VW[l.set.mode].some(v => v[0] === l.set.view), l.t + ': Ansicht'); for (const x of l.labels) ok(names.includes(x), `${l.t}: Schild ${x}`); for (const [c] of l.acts) { const i = c.indexOf(':'); ok(good(l, c.slice(0, i), c.slice(i + 1)), l.t + ': Knopf ' + c); } }
console.log(`${n} Prüfungen, ${bad} Fehler`); process.exit(bad ? 1 : 0);
