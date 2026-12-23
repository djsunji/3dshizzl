// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Pendel, Leistung, Rotorabwind, alle Flüge mit allen Reaktionen auf stetigen
// Verlauf und das richtige Ende, das Fliegen von Hand, dazu Lektionen, Knöpfe, Schilder und Fragen.
// Aufruf: node external-loads/src/pruefen.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = require('./js/05-rechnen.js'), { FTM, KTM, G } = R;
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; if (bad < 40) console.log('FEHLER', n, i === undefined ? '' : i); } }
const lies = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8');

// Pendel, Leistung, Abwind, Widerstand
check('20 m schwingen in 9 s', Math.abs(R.period(20) - 8.97) < 0.03, R.period(20)); check('vierfache Länge, doppelte Zeit', Math.abs(R.period(40) / R.period(10) - 2) < 0.001);
for (const t of [-10, 15, 35]) { const A = R.atmo(0, t), B = R.atmo(9000, t); check('Schwebemasse sinkt mit Höhe ' + t, R.hogeM(B) < R.hogeM(A)); check('mehr Treibstoff, weniger Last ' + t, R.liftM(A, 400).m < R.liftM(A, 100).m); }
{ const q = R.liftM(R.atmo(0, 15), 150); check('Haken und Höchstmasse', R.HK.hook === 1400 && R.HK.max === 2800 && q.m <= 1400 && Math.abs(q.m - 1300) < 1, JSON.stringify(q)); }
for (const n in R.LOADS) { const a = R.atmo(4000, 15), D = R.LOADS[n]; let v = -1; for (let k = 0; k <= 80; k += 10) { const w = R.trail(a, n, k * KTM, D.m); check('Seilwinkel wächst ' + n + k, w > v); v = w; } }
check('leicht und gross hängt weiter hinten', R.trail(R.atmo(0, 15), 'box', 40 * KTM, R.LOADS.box.m) > 2 * R.trail(R.atmo(0, 15), 'skip', 40 * KTM, R.LOADS.skip.m));

// Flüge: Zahlen, Stetigkeit, Ende
const END = { job: { norm: 'ok', slant: 'ok', snag: 'cut' }, swing: { still: 'still' }, cruise: { fast: 'jett' }, bare: { light: 'tail' }, drop: { drop: 'landed', keep: 'dragged' } }, zeig = {};
for (const k in R.KIND) for (const r of (R.KIND[k].react.length ? R.KIND[k].react : ['norm'])) for (const L of k === 'bare' ? [7] : [10, 20, 40]) for (const load of k === 'cruise' ? ['timber', 'box', 'roof'] : k === 'job' ? Object.keys(R.LOADS) : ['skip']) {
  const F = R.flight({ kind: k, react: r, L, load }), n = [k, r, L, load].join('/'); (zeig[k + ' ' + r] = zeig[k + ' ' + r] || new Set()).add(F.end);
  let z = true, dp = 0, da = 0, dl = 0, tief = 9; for (let i = 0; i < F.n; i++) { for (const c of R.CHAN) if (F[c][i] !== undefined && F[c][i] !== null && !isFinite(F[c][i])) z = false; if (i) { dp = Math.max(dp, Math.hypot(F.s[i] - F.s[i - 1], F.l[i] - F.l[i - 1], F.h[i] - F.h[i - 1])); da = Math.max(da, Math.abs(F.pit[i] - F.pit[i - 1]), Math.abs(F.rol[i] - F.rol[i - 1])); if (F.BT[i] === F.BT[i - 1] && F.BT[i][0] === 'L') dl = Math.max(dl, Math.hypot(F.bs[i] - F.bs[i - 1], F.bl[i] - F.bl[i - 1], F.bh[i] - F.bh[i - 1])); } tief = Math.min(tief, F.h[i] - F.gr(F.s[i], F.l[i])); }
  check(n + ' Zahlen', z); check(n + ' Weg stetig', dp < 60 * F.dt, dp); check(n + ' Last stetig', dl < 70 * F.dt, dl); check(n + ' Lage stetig', da < 0.12, da); check(n + ' über dem Boden', tief > -0.2, tief); check(n + ' Dauer', F.last > 8 && F.last < 420, F.last);
  if (k === 'swing' && r === 'chase' && L < 40) check(n + ' Ende', F.end === 'jett', F.end);
  if (END[k] && END[k][r]) check(n + ' Ende', F.end === END[k][r], F.end); if (k === 'swing' && r === 'follow') check(n + ' Last ist ruhig', F.tCalm > 5 && F.tCalm < 60, F.tCalm);
}
{ const a = R.flight({ kind: 'stop', react: 'hard', L: 20 }), b = R.flight({ kind: 'stop', react: 'soft', L: 20 }); check('sanft bremsen schwingt weniger', b.angMax < a.angMax / 2, [a.angMax, b.angMax].join()); }
{ const a = R.flight({ kind: 'job', react: 'norm', L: 20 }), b = R.flight({ kind: 'job', react: 'slant', L: 20 }); check('schräg gehoben schwingt', b.angMax > a.angMax + 8, [a.angMax, b.angMax].join()); }
check('hoch und heiss: zu schwer', R.flight({ kind: 'job', load: 'skip', m: 1100, pa: 9000, oat: 25 }).end === 'heavy');
for (const b of [30, 45, 60]) { const F = R.flight({ kind: 'turn', load: 'skip', bank: b }); check('Last in der Kurve ' + b, Math.abs(F.nMax - 1 / Math.cos(b * Math.PI / 180)) < 0.15, F.nMax); }

// Von Hand: beide Aufgaben sind mit einfachen Steuerbewegungen zu schaffen (Knüppel auf -1 bis 1, halbe Sekunde verzögert)
const klemm = x => Math.max(-1, Math.min(1, x));
for (const L of [10, 20, 40]) for (const load of Object.keys(R.LOADS)) {
  { const Q = R.mkSim({ kind: 'swing', react: 'still', amp: 20, L, load, hand: 'calm' }), alt = []; let ruhe = 0, max = 0; while (Q.s.t < 90 && ruhe < 2.5) { alt.push([Q.b.vs - Q.s.us, Q.b.vl - Q.s.ul]); const o = alt[Math.max(0, alt.length - 1 - Math.round(0.5 / Q.R.dt))]; Q.cmd.y = klemm(o[0] * 0.3); Q.cmd.x = klemm(o[1] * 0.3); Q.cmd.z = 0; Q.step(); const an = Q.angle(); max = Math.max(max, an); ruhe = an < 3 && Math.hypot(Q.b.vs - Q.s.us, Q.b.vl - Q.s.ul) < 0.6 ? ruhe + Q.R.dt : 0; } check(`Hand: Last beruhigen ${load} ${L} m`, ruhe >= 2.5 && max < 55, Q.s.t.toFixed(0) + ' s, ' + max.toFixed(0) + '°'); }
  { const Q = R.mkSim({ kind: 'swing', react: 'still', amp: 20, L, load, hand: 'place' }); while (Q.s.t < 180 && !Q.b.gnd) { const e = Math.hypot(Q.s.s, Q.s.l), nah = e < 2 && Q.angle() < 4; Q.cmd.y = klemm((-Q.s.s * 0.12 - Q.s.us) * 0.35 + (Q.b.s - Q.s.s) * 0.12); Q.cmd.x = klemm((-Q.s.l * 0.12 - Q.s.ul) * 0.35 + (Q.b.l - Q.s.l) * 0.12); Q.cmd.z = nah ? -0.3 : 0; Q.step(); } const r = Math.hypot(Q.b.s, Q.b.l); check(`Hand: absetzen ${load} ${L} m`, Q.b.gnd && r < 3.2 && (Q.R.vT || 0) < 1, [Q.s.t.toFixed(0), r.toFixed(1), Q.R.vT].join()); }
}

// Lektionen und Fragen
const les = lies('60-lektionen.js'), ueb = lies('65-uebung.js'), zei = lies('40-zeichen.js'), dia = lies('50-diagramme.js'), all = zei + lies('30-heli.js') + lies('27-natur.js');
const LESSONS = vm.runInNewContext('(() => {' + les.slice(0, les.indexOf('const lessonItems')) + '; return LESSONS; })()'), items = LESSONS.filter(l => !l.g);
const SCHILD = [...all.matchAll(/label\('([^']+)'/g)].map(m => m[1]), WERT = [...les.matchAll(/case '(\w+)'/g)].map(m => m[1]), VIEW = ['over', 'side', 'chase', 'top', 'crew', 'pilot', 'down'], REA = k => R.KIND[k] ? R.KIND[k].react : [];
check('25 Lektionen', items.length === 25, items.length);
const satz = (n, s) => {
  check(n + ' Art', s.kind === 'park' || !!R.KIND[s.kind], s.kind); if (s.react) check(n + ' Reaktion', REA(s.kind).includes(s.react), s.react); if (s.view) check(n + ' Ansicht', VIEW.includes(s.view), s.view); if (s.load) check(n + ' Last', !!R.LOADS[s.load]);
  if (Array.isArray(s.from)) { const F = R.flight(s), t = s.from[0][0] === '@' ? F.ev[s.from[0].slice(1)] : F['t' + s.from[0]]; check(n + ' Startpunkt', isFinite(t) && t !== null && t + s.from[1] < F.last, s.from.join()); }
};
items.forEach((l, i) => {
  const n = 'Lektion ' + (i + 1), txt = l.b; check(n + ' Text', l.t && l.s && l.b && l.x && txt.startsWith('<p>')); check(n + ' Frage', l.q.a.length === 4 && l.q.c === 0 && l.q.why && new Set(l.q.a).size === 4); satz(n, l.set);
  check(n + ' höchstens drei Schilder', l.labels.length <= 3); for (const s of l.labels) check(n + ' Schild ' + s, SCHILD.some(x => x.startsWith(s)), s);
  for (const [c] of l.acts) { const k = c.slice(0, c.indexOf(':')), v = c.slice(c.indexOf(':') + 1); check(n + ' Knopf ' + c, /^(view|react|load|L|m|air|fuel|bank|dir|zone|wash|force|from)$/.test(k)); if (k === 'react') check(n + ' ' + c, REA(l.set.kind).includes(v)); if (k === 'view') check(n + ' ' + c, VIEW.includes(v)); if (k === 'load') check(n + ' ' + c, !!R.LOADS[v]); if (k === 'from') check(n + ' ' + c, R.flight(l.set).ev[v] !== undefined); }
  for (const m of txt.matchAll(/data-v="(\w+)"/g)) check(n + ' Wert ' + m[1], WERT.includes(m[1])); for (const m of txt.matchAll(/data-ch="(\w+)"/g)) check(n + ' Diagramm ' + m[1], new RegExp('\\n  ' + m[1] + '\\(c').test(dia)); for (const t of ['b', 'li', 'ul', 'p', 'table']) check(n + ' HTML ' + t, txt.split('<' + t + '>').length + txt.split('<' + t + ' ').length - 1 === txt.split('</' + t + '>').length, t);
});
const RULES = vm.runInNewContext(ueb.slice(ueb.indexOf('const RULES'), ueb.indexOf('const CALC')) + ';RULES', {}), DQ = vm.runInNewContext(ueb.slice(ueb.indexOf('const DQ'), ueb.indexOf('const setQ')) + ';DQ', {});
RULES.forEach(([q, a, why, set]) => { check('Regel ' + q, a.length === 4 && new Set(a).size === 4 && why.length > 20); satz('Regel ' + q, set); });
DQ.forEach(d => { const n = 'Entscheiden ' + d.q.slice(0, 40); check(n, d.a.length === 4 && new Set(d.a).size === 4 && d.why.length > 20); satz(n, d.set); const F = R.flight(d.set), p = f => typeof f === 'number' ? f : (f[0][0] === '@' ? F.ev[f[0].slice(1)] : F['t' + f[0]]) + f[1], t = p(d.at); check(n + ' Halt', isFinite(t) && t < F.last && t > p(d.set.from), t); });
const ctx = vm.createContext({ Math, Object, String }); vm.runInContext('const DEG = Math.PI / 180, period = L => 2 * Math.PI * Math.sqrt(L / 9.81), fmt = x => String(Math.round(x)), pick = a => a[(Math.random() * a.length) | 0];' + ueb.slice(ueb.indexOf('const CALC'), ueb.indexOf('const DQ')) + ';this.CALC = CALC;', ctx);
ctx.CALC.forEach((f, i) => { for (let k = 0; k < 200; k++) { const q = f(); check('Rechnen ' + i, new Set(q.a).size === 4, q.a.join(' | ')); } satz('Rechnen ' + i, f().set); });
const html = path.join(__dirname, '..', 'index.html'); if (fs.existsSync(html)) check('index.html ist gebaut', fs.readFileSync(html, 'utf8').includes('Helicopter External Loads'));
if (process.argv.includes('-v')) for (const k in zeig) console.log(k, [...zeig[k]].join(' '));
console.log(bad ? bad + ' Fehler, ' : 'Alles in Ordnung: ', ok + ' Prüfungen bestanden'); process.exit(bad ? 1 : 0);
