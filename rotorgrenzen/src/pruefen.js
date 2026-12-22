// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Wirbelring, Heckrotor, Blattströmung, alle Flüge und Reaktionen auf stetigen
// Verlauf und das richtige Ende, dazu Lektionen, Knöpfe und Fragen.
// Aufruf: node rotorgrenzen/src/pruefen.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = require('./js/05-rechnen.js'), { D2, KTM, FTM, FPM, G = 9.81 } = R;
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; if (bad < 40) console.log('FEHLER', n, i === undefined ? '' : i); } }

// Stetiger Sinkflug: Leistung, induzierte Geschwindigkeit und Wirbelring
for (const m of [800, 1000, 1134]) for (const [pa, oat] of [[0, 15], [3000, 25], [6000, 5]]) {
  const at = R.atmo(pa, oat), n = [m, pa, oat].join('/'), vh = R.vhOf(m * G, at.rho), I = (v, w) => R.trim(at, m, v * KTM, w).I;
  check('vh im Rahmen ' + n, vh > 6 && vh < 11, vh);
  check('Schweben ohne Ring ' + n, I(0, 0) < 0.02); check('300 ft/min ohne vollen Ring ' + n, I(0, -300 / FPM) < 0.3); check('voller Ring ' + n, I(0, -vh) > 0.6, I(0, -vh));
  check('Ring vorbei im Windmühlenzustand ' + n, I(0, -2 * vh) < 0.05); check('Fahrt löst den Ring auf ' + n, I(35, -vh) < 0.05);
  const P = v => R.trim(at, m, v * KTM, 0).P; check('Leistungsminimum ' + n, P(50) < P(0) && P(50) < P(110)); check('Bodeneffekt ' + n, R.trim(at, m, 0, 0, 1).P < P(0));
}
// Blattstall: früher mit Masse, Höhe und Wärme
for (const pa of [0, 2000, 4000, 6000, 8000]) { const t = 15 - 2 * pa / 1000; check('Stall mit Masse ' + pa, R.vStall(1134, pa, t) < R.vStall(900, pa, t)); check('Stall mit Wärme ' + pa, R.vStall(1134, pa, t + 25) < R.vStall(1134, pa, t)); if (pa) check('Stall mit Höhe ' + pa, R.vStall(1134, pa, t) < R.vStall(1134, pa - 2000, t + 4)); }

// Flüge: Zahlen, Stetigkeit, Ende
const BASE = { vrs: { mass: 1088, pa: 1000, oat: 15 }, lte: { mass: 1088, pa: 3000, oat: 25, wind: 18 }, rbs: { mass: 1134, pa: 4000, oat: 15, kt1: 125 }, lowg: { mass: 998 }, rpm: { mass: 1134, pa: 4500, oat: 30 }, roll: { mass: 998 } };
const END = { vrs: { none: ['cut', 'low'], pull: [null, 'low', 'cut'], fwd: ['ok'], vui: ['ok'], auto: ['ok'] }, lte: { none: [null], small: [null], full: ['ok'] }, rbs: { none: ['upset'], fwd: ['upset'], low: ['ok'] }, lowg: { none: ['upset'], left: ['bump'], aft: ['ok'] }, rpm: { pull: ['stall'], low: ['ok'] }, roll: { left: ['rolled'], low: ['ok'] } };
function glatt(n, F) {
  let dh = 0, dr = 0, e = true; for (let i = 0; i < F.n; i++) { for (const c of ['h', 'vy', 'rol', 'pit', 'nr', 'coll', 'I', 'g']) if (F[c] && !isFinite(F[c][i])) e = false; if (i) { dh = Math.max(dh, Math.abs(F.h[i] - F.h[i - 1])); dr = Math.max(dr, Math.abs(F.rol[i] - F.rol[i - 1])); } }
  check(n + ' Zahlen', e); check(n + ' Höhe stetig', dh < 1.2, dh); check(n + ' Querlage stetig', dr < 0.25, dr); check(n + ' Dauer', F.T[F.n - 1] > 3 && F.T[F.n - 1] < 50, F.T[F.n - 1]); check(n + ' über Boden', Math.min(...F.h) > -0.6, Math.min(...F.h));
}
for (const k in END) for (const r in END[k]) for (const [dm, dp] of [[0, 0], [-60, 0], [0, 500], [-60, -500]]) {
  const o = Object.assign({ kind: k, react: r, pa: 1000, oat: 15 }, BASE[k]); o.mass += dm; o.pa += k === 'rbs' || k === 'rpm' ? Math.max(0, dp) : dp; if (k === 'rbs' || k === 'rpm') o.mass = BASE[k].mass;
  const F = R.flight(o), n = [k, r, o.mass, o.pa].join('/'); glatt(n, F); check(n + ' Ende', END[k][r].includes(F.end), F.end); if (r !== 'none' && F.tRe !== null) check(n + ' Reaktion nach Störung', F.tRe >= F.tOn);
}
{ const L = r => R.flight(Object.assign({ kind: 'vrs', react: r }, BASE.vrs)).loss; check('Vuichard kostet am wenigsten Höhe', L('vui') < L('fwd') && L('fwd') < L('auto')); }
for (const w of [0, 4, 8]) check('wenig Wind: Drehung bleibt geführt ' + w, R.flight(Object.assign({}, BASE.lte, { kind: 'lte', react: 'none', wind: w })).tOn === null);
for (const w of [15, 18, 22]) check('viel Wind: die Nase dreht weg ' + w, R.flight(Object.assign({}, BASE.lte, { kind: 'lte', react: 'none', wind: w })).tOn !== null);

// Lektionen und Fragen
const les = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8'), ueb = fs.readFileSync(path.join(__dirname, 'js/65-uebung.js'), 'utf8'), zei = fs.readFileSync(path.join(__dirname, 'js/42-zeichen.js'), 'utf8');
const LESSONS = vm.runInNewContext('(() => {' + les.slice(les.indexOf('const HV0'), les.indexOf('const lessonItems')) + '; return LESSONS; })()', { CV: n => '[' + n + ']' }), items = LESSONS.filter(l => !l.g);
const SCHILD = [...zei.matchAll(/label\('([^']+)'/g)].map(m => m[1]).concat([...zei.matchAll(/\['(?:ring|cock|disc)', '([^']+)'/g)].map(m => m[1])), WERT = [...les.matchAll(/case '(\w+)'/g)].map(m => m[1]);
check('22 Lektionen', items.length === 22, items.length);
items.forEach((l, i) => {
  const n = 'Lektion ' + (i + 1); check(n + ' Text', l.t && l.s && l.b && l.x && l.b.startsWith('<p>')); check(n + ' Frage', l.q.a.length === 4 && l.q.c === 0 && l.q.why && new Set(l.q.a).size === 4);
  check(n + ' Übung', l.set.kind === 'hold' || !!END[l.set.kind]); if (l.set.kind !== 'hold') check(n + ' Reaktion', l.set.react in END[l.set.kind], l.set.react);
  for (const s of l.labels) check(n + ' Schild ' + s, SCHILD.some(x => x.startsWith(s)));
  for (const [c] of l.acts) { check(n + ' Knopf ' + c, /^(react|vs|kt|vsk|wd|wk|atm|oat|heli|app|slice|tail|show|view):/.test(c)); if (c.startsWith('react:')) check(n + ' ' + c, c.slice(6) in END[l.set.kind]); }
  for (const m of l.b.matchAll(/data-v="(\w+)"/g)) check(n + ' Wert ' + m[1], WERT.includes(m[1])); check(n + ' HTML', (l.b.match(/<b>/g) || []).length === (l.b.match(/<\/b>/g) || []).length);
});
const RULES = vm.runInNewContext(ueb.slice(ueb.indexOf('const RULES'), ueb.indexOf('const setQ')) + ';RULES', {});
RULES.forEach(([q, a, why, set]) => { check('Regel ' + q, a.length === 4 && new Set(a).size === 4 && why.length > 20 && (set.kind === 'hold' || set.react in END[set.kind])); });
// Rechenaufgaben: vier verschiedene Antworten bei allen Zufallswerten
const ctx = vm.createContext({ Math, Object, String, KTM, fmt: x => String(Math.round(x)) }); vm.runInContext('const pick = a => a[(Math.random() * a.length) | 0];' + ueb.slice(ueb.indexOf('const CALC'), ueb.indexOf('const DQ')) + ';this.CALC = CALC;', ctx);
ctx.CALC.forEach((f, i) => { for (let k = 0; k < 200; k++) { const q = f(); check('Rechnen ' + i, new Set(q.a).size === 4, q.a.join(' | ')); } });
const html = path.join(__dirname, '..', 'index.html'); if (fs.existsSync(html)) check('index.html ist gebaut', fs.readFileSync(html, 'utf8').includes('Vortex Ring'));
console.log(bad ? bad + ' Fehler, ' : 'Alles in Ordnung: ', ok + ' Prüfungen bestanden'); process.exit(bad ? 1 : 0);
