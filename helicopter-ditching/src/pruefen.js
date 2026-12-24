// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Wellen, Auftrieb, Hebelarm, Kentern, Notwasserung, Ausstieg und Umsteigen,
// dazu Lektionen, Knöpfe, Schilder und Fragen.
// Aufruf: node helicopter-ditching/src/pruefen.js (-v zeigt das Ende jedes Ablaufs)
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = require('./js/05-rechnen.js'), { KTM, D2, ME } = R;
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; if (bad < 40) console.log('FEHLER', n, i === undefined ? '' : i); } }
const lies = f => fs.readFileSync(path.join(__dirname, f), 'utf8');

// Wellen: signifikante Höhe (4 × Streuung) und Seegangsstufen
for (const hs of [1, 3, 6, 9]) { const W = R.mkSea(hs, 90, 7); let a = 0, b = 0, n = 0; for (let t = 0; t < 3000; t += 0.7) { const h = R.seaH(W, 0, 0, t); a += h; b += h * h; n++; } const s = 4 * Math.sqrt(b / n - (a / n) ** 2); check('Wellenhöhe Hs ' + hs, Math.abs(s / hs - 1) < 0.2, s.toFixed(2)); }
check('Tz 7,9 s bei Hs 6 m', Math.abs(R.tzOf(6) - 7.9) < 0.01); for (const [h, n] of [[0.3, 2], [1, 3], [2, 4], [3, 5], [5, 6], [8, 7]]) check('Seegang ' + h + ' m', R.seaState(h)[0] === n, R.seaState(h));

// Schwimmlage: das Gewicht wird getragen, rechts und links gleich, breite Basis gegen hohe Masse
for (const c of ['all', 'high', 'fail']) for (let a = 0; a < 360; a += 10) { const r = R.rest(c, a * D2, 0); check(`schwimmt ${c} ${a}°`, r !== null); if (r) { const h = R.hyd(c, a * D2, r.d, 0); check(`Auftrieb = Gewicht ${c} ${a}°`, Math.abs(h[0] * R.RHO / R.HK.m - 1) < 0.01); if (c !== 'fail') { const q = R.rest(c, -a * D2, 0); check(`rechts wie links ${c} ${a}°`, Math.abs(q.gz + r.gz) < 0.03, [r.gz, q.gz].join()); } } }
check('ohne Schwimmer sinkt sie', R.rest('none', 0, 0) === null); check('Kipppunkt 45°', Math.abs(R.vanish('all') - 45) < 2, R.vanish('all')); check('geplatzt: früher', R.vanish('fail') < R.vanish('all')); check('geplatzt: kürzerer Arm', R.gzMax('fail')[1] < R.gzMax('all')[1] * 0.6); check('grösster Arm 49 cm (steht im Text)', Math.round(R.gzMax('all')[1] * 100) === 49, R.gzMax('all')); check('kopfüber stabil', R.settle('all') > 170); check('hohe Schwimmer: Seitenlage', R.settle('high') > 80 && R.settle('high') < 150, R.settle('high'));

// Kenterwahrscheinlichkeit (Tafel aus tafel.js): steigt mit den Wellen, geplatzt schlechter, von vorn besser
const PCT = vm.runInNewContext(lies('js/06-tafel.js').replace(/^const PCT/m, 'var PCT') + ';PCT');
for (const k in PCT) { const a = Array.isArray(PCT[k]) ? PCT[k].map(v => Array.isArray(v) ? v[1] : v) : Object.values(PCT[k]); check('Tafel ' + k, a.length > 3 && a.every(v => v >= 0 && v <= 100)); check('Tafel steigt ' + k, a.every((v, i) => !i || v >= a[i - 1] - (Math.max(...a) > 1.5 ? 4 : 0.04)), a.join()); }

// Alle Abläufe: Zahlen, Stetigkeit, Ende
const gesehen = {};
for (const k in R.KIND) for (const r of R.KIND[k].react) for (const cfg of ['all', 'fail', 'high', 'none']) for (const [hs, sw, swd, bea, brk] of [[1, 0, 'along', 90, 6], [3, 3, 'into', 20, 5], [4, 2, 'lee', 60, 9], [9, 4, 'along', 90, 10]]) {
  if (k === 'esc' && (cfg === 'none' || cfg === 'fail') || k === 'dit' && cfg === 'high' || k === 'evac' && cfg !== 'all') continue;
  const F = R.flight({ kind: k, react: r, cfg, hs, sw, swd, bea, brk, ...(k === 'esc' ? { hs: 2, sw: 0, bea: 90, brk: 9 } : {}) }), n = [k, r, cfg, hs, sw, swd].join('/'); (gesehen[k + ' ' + r + ' ' + cfg] = gesehen[k + ' ' + r + ' ' + cfg] || new Set()).add(F.end);
  let z = true, dh = 0, dp = 0; for (let i = 0; i < F.n; i++) { for (const c of R.CHAN) if (!isFinite(F[c][i])) z = false; if (i) { dh = Math.max(dh, Math.abs(F.h[i] - F.h[i - 1])); dp = Math.max(dp, Math.abs(F.phi[i] - F.phi[i - 1])); } }
  check(n + ' Zahlen', z); check(n + ' Höhe stetig', dh < 0.7, dh); check(n + ' Rollen stetig', dp < 0.3, dp); check(n + ' Dauer', F.last > 8 && F.last < 130, F.last);
  if (k === 'dit') { check(n + ' setzt auf', F.tTD !== null && F.tTD < 60); check(n + ' Fahrt', F.vTD / KTM < 16, F.vTD / KTM); check(n + ' Schwimmer unter 80 kt', !F.tFl || F.us[Math.round(F.tFl / R.DT)] / KTM <= R.VFL); if (cfg === 'none') check(n + ' ohne Schwimmer verloren', F.end !== 'up', F.end); }
  if (k === 'esc') { check(n + ' kentert', F.tCap !== null); check(n + ' alle Zeiten', F.P.every(e => isFinite(e.surf) && e.surf > e.out && e.out > e.win && e.surf < 70)); if (r !== 'jacket') check(n + ' Mitte wartet', F.P[6].out > F.P[ME].out && F.P[3].out > F.P[4].out); }
  if (k === 'evac') check(n + ' alle in 90 s in den Inseln', Math.max(...F.P.map(p => p.in)) < 90);
}
const E = o => R.flight(Object.assign({ kind: 'flo', react: 'brk', hs: 3, seed: 3, brk: 5 }, o)).end;
check('Brecher 5 m: bleibt oben', E({}) === 'up'); check('Brecher 9 m: kentert', E({ brk: 9 }) === 'cap'); check('Brecher 9 m von vorn: bleibt oben', E({ brk: 9, bea: 20 }) === 'up'); check('geplatzt kentert eher', E({ brk: 7, cfg: 'fail' }) === 'cap');
{ const a = R.flight({ kind: 'dit', react: 'power', sw: 3, swd: 'along' }), b = R.flight({ kind: 'dit', react: 'power', sw: 3, swd: 'into' }); check('gegen die Dünung härter', b.vImp > a.vImp * 1.5, [a.vImp, b.vImp].join()); }
{ const P = r => R.flight({ kind: 'esc', react: r, hs: 2, brk: 9 }).P[ME].surf; check('richtig 19 s (steht im Text)', Math.round(P('ok')) === 19, P('ok')); check('Gurt zuerst dauert länger', P('belt') > P('ok') + 10); check('Weste innen dauert länger', P('jacket') > P('ok') + 10); }
for (const T of [3, 5, 10]) check('Atem reicht der Mitte nicht ' + T, R.breath(T) < R.flight({ kind: 'esc', temp: T, hs: 2, brk: 9 }).P[6].surf && R.breath(T) + 60 > R.flight({ kind: 'esc', temp: T, hs: 2, brk: 9 }).P[6].surf); check('Atem kurz im kalten Wasser', R.breath(5) === 15 && R.breath(10) === 20 && R.breath(25) > 30);

// Lektionen und Fragen
const les = lies('js/60-lektionen.js'), ueb = lies('js/65-uebung.js'), zei = lies('js/40-zeichen.js'), dia = lies('js/50-diagramme.js'), sta = lies('js/70-start.js');
const LESSONS = vm.runInNewContext('(() => {' + les.slice(0, les.indexOf('const lessonItems')) + '; return LESSONS; })()'), items = LESSONS.filter(l => !l.g);
const VOK = vm.runInNewContext('(' + /const VOK = (\{.*?\});?/.exec(sta)[1] + ')'), SCHILD = [...zei.matchAll(/label\('([^']+)'/g)].map(m => m[1]), WERT = [...les.matchAll(/case '(\w+)': return/g)].map(m => m[1]);
check('27 Lektionen', items.length === 27, items.length);
const satz = (n, s) => { check(n + ' Art', !!R.KIND[s.kind], s.kind); if (s.react) check(n + ' Reaktion', R.KIND[s.kind].react.includes(s.react), s.react); check(n + ' Ansicht', VOK[s.kind].includes(s.view), s.view); if (s.cfg) check(n + ' Schwimmer', !!R.CFG[s.cfg]); if (Array.isArray(s.from)) punkt(n, s, s.from); };
const punkt = (n, s, f) => { const F = R.flight(s), t = f[0][0] === '@' ? F.ev[f[0].slice(1)] : F['t' + f[0]]; check(n + ' Zeitpunkt ' + f[0], isFinite(t) && t !== null && t + f[1] < F.last, t); return t; };
items.forEach((l, i) => {
  const n = 'Lektion ' + (i + 1), txt = (l.w || '') + l.b; check(n + ' Text', l.t && l.s && l.b && l.x && /^<(p|ul|ol)/.test(txt)); check(n + ' Frage', l.q.a.length === 4 && l.q.c === 0 && l.q.why && new Set(l.q.a).size === 4); satz(n, l.set);
  for (const s of l.labels) check(n + ' Schild ' + s, SCHILD.some(x => x.startsWith(s)), s);
  for (const [c] of l.acts) { const k = c.slice(0, c.indexOf(':')), v = c.slice(c.indexOf(':') + 1); check(n + ' Knopf ' + c, /^(react|view|cfg|hs|bea|brk|swd|flt|temp|ebs|from|hand)$/.test(k)); if (k === 'react') check(n + ' ' + c, R.KIND[l.set.kind].react.includes(v)); if (k === 'view') check(n + ' ' + c, VOK[l.set.kind].includes(v)); if (k === 'cfg') check(n + ' ' + c, !!R.CFG[v]); if (k === 'from' && v[0] === '@') punkt(n, l.set, [v, -1]); }
  for (const m of txt.matchAll(/data-v="(\w+)"/g)) check(n + ' Wert ' + m[1], WERT.includes(m[1])); for (const m of txt.matchAll(/data-ch="(\w+)"/g)) check(n + ' Diagramm ' + m[1], dia.includes('  ' + m[1] + '(c)')); for (const t of ['b', 'li', 'ul', 'ol', 'p', 'table', 'tr', 'td']) check(n + ' HTML ' + t, txt.split('<' + t + '>').length + txt.split('<' + t + ' ').length - 1 === txt.split('</' + t + '>').length, t);
});
const RULES = vm.runInNewContext(ueb.slice(ueb.indexOf('const RULES'), ueb.indexOf('const setQ')) + ';RULES', {}), DQ = vm.runInNewContext(ueb.slice(ueb.indexOf('const DQ'), ueb.indexOf('function decide')) + ';DQ', {});
RULES.forEach(([q, a, why, set]) => { check('Regel ' + q, a.length === 4 && new Set(a).size === 4 && why.length > 20); satz('Regel ' + q, set); });
DQ.forEach(d => { const n = 'Entscheiden ' + d.q.slice(0, 40); check(n, d.a.length === 4 && new Set(d.a).size === 4 && d.why.length > 20); satz(n, d.set); const t = punkt(n, d.set, d.at); if (typeof d.set.from === 'number') check(n + ' Halt nach dem Beginn', t + d.at[1] > d.set.from, [t, d.set.from].join()); });
const ctx = vm.createContext({ Math, Object, String }); vm.runInContext('const fmt = x => String(Math.round(x)), pick = a => a[(Math.random() * a.length) | 0];' + ueb.slice(ueb.indexOf('const CALC'), ueb.indexOf('const DQ')) + ';this.CALC = CALC;', ctx);
ctx.CALC.forEach((f, i) => { for (let k = 0; k < 200; k++) { const q = f(); check('Rechnen ' + i, new Set(q.a).size === 4, q.a.join(' | ')); } satz('Rechnen ' + i, f().set); });
const html = path.join(__dirname, '..', 'index.html'); if (fs.existsSync(html)) { const h = fs.readFileSync(html, 'utf8'); check('index.html ist gebaut', h.includes('Helicopter Ditching &amp; Floats')); check('index.html ist aktuell', h.includes(les.slice(-600).trim().slice(0, 300)) && h.includes(sta.slice(600, 900))); }
if (process.argv.includes('-v')) for (const k in gesehen) console.log(k, [...gesehen[k]].join(' '));
console.log(bad ? bad + ' Fehler, ' : 'Alles in Ordnung: ', ok + ' Prüfungen bestanden'); process.exit(bad ? 1 : 0);
