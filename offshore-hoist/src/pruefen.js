// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Deck, Wind, Schiff, Leistung, alle Flüge mit allen Reaktionen auf stetigen
// Verlauf und das richtige Ende, dazu Lektionen, Knöpfe, Schilder und Fragen.
// Aufruf: node offshore-hoist/src/pruefen.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = require('./js/05-rechnen.js'), { FTM, KTM } = R;
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; if (bad < 40) console.log('FEHLER', n, i === undefined ? '' : i); } }

// Deck, Turbulenz und warmes Abgas
check('Deck 21 m, 12,6 t', R.RIG.D === 21 && R.RIG.t === 12.6); check('Turbulenz hinter dem Bohrturm', R.sigW(270, 30) > 1.75 && R.sigW(180, 30) < 1); check('Turbulenz wächst mit dem Wind', R.sigW(270, 15) < R.sigW(270, 30));
{ let m = 0, a = 0; for (let w = 0; w < 360; w += 5) { const d = R.dTemp(w, 15); check('Abgas nie kälter ' + w, d >= 0); if (d > m) { m = d; a = w; } } check('Abgas über dem Deck', m > 2 && a > 240 && a < 330, [m, a].join()); }
// Schiffsbewegung und Leistung
for (const h of [1, 2, 3]) { const a = R.motionMax(h), b = R.motionMax(h + 1); check('mehr Welle, mehr Bewegung ' + h, b.p > a.p && b.r > a.r && b.v > a.v); }
for (const t of [-10, 15, 40]) { const A = R.atmo(0, t), B = R.atmo(3000, t); check('Schwebemasse sinkt mit Höhe ' + t, R.hogeM(B, 'o30', 0) < R.hogeM(A, 'o30', 0)); check('Wind hilft ' + t, R.pHover(A, 3300, 20 * KTM) < R.pHover(A, 3300, 0)); check('Masse kostet ' + t, R.pHover(A, 3700, 0) > R.pHover(A, 3000, 0)); }

// Flüge: Zahlen, Stetigkeit, Ende
const END = { ldg: { norm: ['ok'], before: ['away'], after: ['oei'], red: ['ga'] }, dep: { norm: ['ok'], pre: ['oei'], rp: ['away'], late: ['ok'] }, ara: { see: ['ok'], miss: ['ga'] }, ship: { wait: ['soft'], now: ['hard', 'soft'], dep: ['ok'] }, wtg: { norm: ['ok'], oei: ['held', 'drop'] }, vessel: { hi: ['ok'], free: ['ok'], snag: ['cut'] } };
const RES = (F, k) => k === 'ship' || k === 'wtg' || k === 'vessel' ? F.res || F.end : F.end, gesehen = {};
for (const k in R.KIND) for (const r of R.KIND[k].react) for (const [mass, oat, ws, hs, extra] of [[3300, 15, 20, 1.5, {}], [3000, 0, 10, 2.5, {}], [3500, 25, 30, 1, { prof: 'std' }], [3300, 15, 5, 3, { wdir: 90 }]]) {
  const o = Object.assign({ kind: k, react: r, mass, oat, ws, hs }, extra), F = R.flight(o), n = [k, r, mass, oat, ws, hs].join('/'), e = RES(F, k); (gesehen[k + ' ' + r] = gesehen[k + ' ' + r] || new Set()).add(e);
  let z = true, dp = 0, da = 0; for (let i = 0; i < F.n; i++) { for (const c of R.CHAN) if (F[c][i] !== undefined && !isFinite(F[c][i])) z = false; if (i) { dp = Math.max(dp, Math.hypot(F.s[i] - F.s[i - 1], F.l[i] - F.l[i - 1], F.h[i] - F.h[i - 1])); da = Math.max(da, Math.abs(F.pit[i] - F.pit[i - 1]), Math.abs(F.rol[i] - F.rol[i - 1])); } }
  check(n + ' Zahlen', z); check(n + ' Weg stetig', dp < 60 * F.dt, dp); check(n + ' Lage stetig', da < 0.12, da); check(n + ' über dem Meer', Math.min(...F.h.slice(0, F.n)) + (F.y0 || 0) > 0, Math.min(...F.h)); check(n + ' Dauer', F.last > 8 && F.last < 420, F.last);
  if (END[k][r]) check(n + ' Ende', END[k][r].includes(e), e);
}
// Start: höherer Rotationspunkt, weniger Masse und Gegenwind geben mehr Abstand zur Deckkante; Ausgesetztsein wird kürzer
const edge = (mass, rph, ws, oat) => R.flight({ kind: 'dep', react: 'rp', mass, rph, ws, oat: oat === undefined ? 15 : oat }).edge / FTM;
for (const m of [3000, 3300, 3700]) { check('RP höher, mehr Abstand ' + m, edge(m, 3, 0) < edge(m, 6, 0) && edge(m, 6, 0) < edge(m, 9, 0)); check('15 ft ab RP 6 m ' + m, edge(m, 6, 0) >= 15, edge(m, 6, 0)); check('Ausgesetztsein ' + m, R.classPoints({ mass: m, rph: 9, ws: 0 }).exp <= R.classPoints({ mass: m, rph: 3, ws: 0 }).exp); }
check('leichter, mehr Abstand', edge(3000, 6, 0) > edge(3700, 6, 0)); check('Gegenwind, mehr Abstand', edge(3700, 6, 20) >= edge(3700, 6, 0)); check('Hitze, weniger Abstand', edge(3700, 6, 0, 35) <= edge(3700, 6, 0, 15));
for (const hs of [1.5, 2.5, 3.5]) { const a = R.flight({ kind: 'vessel', react: 'hi', hs }), b = R.flight({ kind: 'vessel', react: 'free', hs }); check('Führungsleine dämpft ' + hs, a.swLow < b.swLow, [a.swLow, b.swLow].join()); }
{ const F = R.flight({ kind: 'vessel', react: 'snag' }); check('Haken fängt sich vor dem Schnitt', F.tSn < F.tCut); check('leicht und Wind: Schweben mit einem Triebwerk', RES(R.flight({ kind: 'wtg', react: 'oei', mass: 3300, ws: 15 }), 'wtg') === 'held'); check('schwer und windstill: es reicht nicht', RES(R.flight({ kind: 'wtg', react: 'oei', mass: 3700, ws: 0 }), 'wtg') === 'drop'); }
// Winde von Hand: das Ziel ist erreichbar
{ const Q = R.mkSim({ kind: 'wtg', react: 'norm', hand: true, hh: 12, ws: 20, mass: 3300 }); let n = 0; while (!Q.b.slack && n++ < 60 / Q.R.dt * 1) { const g = (z, c) => Math.max(-1, Math.min(1, (z - c) * 5)) * 0.9 * Q.R.dt; Q.cmd.s += g(-R.HOI.s, Q.cmd.s); Q.cmd.l += g(-R.HOI.l, Q.cmd.l); Q.cmd.c = Q.s.t < 9 ? 0 : 1; Q.step(); } check('Winde von Hand trifft die Fläche', Q.b.slack && Math.hypot(Q.b.s, Q.b.l) < 1.5, [Q.b.s, Q.b.l].join()); }

// Lektionen und Fragen
const les = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8'), ueb = fs.readFileSync(path.join(__dirname, 'js/65-uebung.js'), 'utf8'), zei = fs.readFileSync(path.join(__dirname, 'js/40-zeichen.js'), 'utf8'), dia = fs.readFileSync(path.join(__dirname, 'js/50-diagramme.js'), 'utf8');
const LESSONS = vm.runInNewContext('(() => {' + les.slice(0, les.indexOf('const lessonItems')) + '; return LESSONS; })()'), items = LESSONS.filter(l => !l.g);
const SCHILD = [...zei.matchAll(/label\('([^']+)'/g)].map(m => m[1]), WERT = [...les.matchAll(/case '(\w+)'/g)].map(m => m[1]), VIEW = ['over', 'side', 'chase', 'top', 'deck', 'pilot', 'hoist'], REA = k => R.KIND[k] ? R.KIND[k].react : ['norm'];
check('27 Lektionen', items.length === 27, items.length);
const satz = (n, s) => { check(n + ' Art', s.kind === 'park' || !!R.KIND[s.kind], s.kind); if (s.react) check(n + ' Reaktion', REA(s.kind).includes(s.react), s.react); if (s.view) check(n + ' Ansicht', VIEW.includes(s.view) && (s.view !== 'hoist' || ['wtg', 'vessel'].includes(s.kind)), s.view); if (Array.isArray(s.from) && s.from[0][0] === '@') check(n + ' Startpunkt', R.flight(s).ev[s.from[0].slice(1)] !== undefined, s.from[0]); if (Array.isArray(s.from) && s.from[0][0] !== '@') check(n + ' Startpunkt', isFinite(R.flight(s)['t' + s.from[0]]) && R.flight(s)['t' + s.from[0]] !== null, s.from[0]); };
items.forEach((l, i) => {
  const n = 'Lektion ' + (i + 1), txt = (l.w || '') + l.b; check(n + ' Text', l.t && l.s && l.b && l.x && txt.startsWith('<p>')); check(n + ' Frage', l.q.a.length === 4 && l.q.c === 0 && l.q.why && new Set(l.q.a).size === 4); satz(n, l.set);
  check(n + ' Einleitung endet nicht mit Doppelpunkt', !l.w || !/:\s*<\/p>$/.test(l.w));
  for (const s of l.labels) check(n + ' Schild ' + s, SCHILD.some(x => x.startsWith(s)), s);
  for (const [c] of l.acts) { const [k, v] = [c.slice(0, c.indexOf(':')), c.slice(c.indexOf(':') + 1)]; check(n + ' Knopf ' + c, /^(react|prof|view|sect|wd|ws|mass|mw|oat|rph|from|chk|sea|sean)$/.test(k)); if (k === 'react') check(n + ' ' + c, REA(l.set.kind).includes(v)); if (k === 'view') check(n + ' ' + c, VIEW.includes(v) && (v !== 'hoist' || ['wtg', 'vessel'].includes(l.set.kind))); }
  for (const m of txt.matchAll(/data-v="(\w+)"/g)) check(n + ' Wert ' + m[1], WERT.includes(m[1])); for (const m of txt.matchAll(/CV\('(\w+)'|data-ch="(\w+)"/g)) check(n + ' Diagramm', dia.includes((m[1] || m[2]))); for (const t of ['b', 'li', 'ul', 'p', 'table']) check(n + ' HTML ' + t, txt.split('<' + t + '>').length + txt.split('<' + t + ' ').length - 1 === txt.split('</' + t + '>').length, t);
});
const RULES = vm.runInNewContext(ueb.slice(ueb.indexOf('const RULES'), ueb.indexOf('const setQ')) + ';RULES', {}), DQ = vm.runInNewContext(ueb.slice(ueb.indexOf('const DQ'), ueb.indexOf('function decide')) + ';DQ', {});
RULES.forEach(([q, a, why, set]) => { check('Regel ' + q, a.length === 4 && new Set(a).size === 4 && why.length > 20); satz('Regel ' + q, set); });
DQ.forEach(d => { const n = 'Entscheiden ' + d.q.slice(0, 40); check(n, d.a.length === 4 && new Set(d.a).size === 4 && d.why.length > 20); satz(n, d.set); const F = R.flight(d.set), t = d.at[0][0] === '@' ? F.ev[d.at[0].slice(1)] : F['t' + d.at[0]]; check(n + ' Halt', isFinite(t) && t !== null && t + d.at[1] < F.last && d.at[1] > d.set.from[1], t); });
const ctx = vm.createContext({ Math, Object, String }); vm.runInContext('const fmt = x => String(Math.round(x)), pick = a => a[(Math.random() * a.length) | 0];' + ueb.slice(ueb.indexOf('const CALC'), ueb.indexOf('const DQ')) + ';this.CALC = CALC;', ctx);
ctx.CALC.forEach((f, i) => { for (let k = 0; k < 200; k++) { const q = f(); check('Rechnen ' + i, new Set(q.a).size === 4, q.a.join(' | ')); } satz('Rechnen ' + i, f().set); });
const html = path.join(__dirname, '..', 'index.html'); if (fs.existsSync(html)) check('index.html ist gebaut', fs.readFileSync(html, 'utf8').includes('Helicopter Offshore &amp; Hoist'));
if (process.argv.includes('-v')) for (const k in gesehen) console.log(k, [...gesehen[k]].join(' '));
console.log(bad ? bad + ' Fehler, ' : 'Alles in Ordnung: ', ok + ' Prüfungen bestanden'); process.exit(bad ? 1 : 0);
