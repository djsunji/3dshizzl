// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Leistung, fallendes Wasser, Feuer, alle Flüge mit allen Reaktionen auf stetigen
// Verlauf und das richtige Ende, den Abwurf von Hand, die Löschaktion mit verschiedenen Vorgehen, dazu Lektionen, Knöpfe, Schilder und Fragen.
// Aufruf: node aerial-firefighting/src/pruefen.js   (mit -v: Ende und Werte aller Flüge)
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = require('./js/05-rechnen.js'), { FTM, KTM, G, BK, HK, FN } = R;
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; if (bad < 40) console.log('FEHLER', n, i === undefined ? '' : i); } }
const lies = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8');

// Leistung, Wasser, Umläufe
for (const t of [-10, 15, 35]) { const A = R.atmo(0, t), B = R.atmo(9000, t); check('Schwebemasse sinkt mit der Höhe ' + t, R.hogeM(B) < R.hogeM(A)); check('mehr Treibstoff, weniger Wasser ' + t, R.maxWater(B, 400).L <= R.maxWater(B, 100).L); }
check('Haken und Höchstmasse', HK.hook === 1400 && HK.max === 2800); check('ganzer Kübel auf 5000 ft bei 28 Grad', R.maxWater(R.atmo(5000, 28), 150).L >= BK.vol); check('auf 8000 ft bei 32 Grad nicht mehr', R.maxWater(R.atmo(8000, 32), 150).L < BK.vol, R.maxWater(R.atmo(8000, 32), 150).L);
for (let H = 5; H < 90; H += 5) { check('Fallzeit wächst ' + H, R.fallT(H + 5) > R.fallT(H)); if (H >= 15) check('langsamer als im leeren Raum ' + H, R.fallT(H) >= Math.sqrt(2 * H / G) - 1e-6); check('höher heisst mehr Verlust ' + H, R.lossF(H + 5) >= R.lossF(H)); check('höher heisst breiter ' + H, R.sigA(H + 5) > R.sigA(H)); }
for (const s in R.SRC) check('Liter je Stunde ' + s, Math.abs(R.lPerH(R.SRC[s].d) - 60 / R.turnMin(R.SRC[s].d) * BK.vol) < 1); check('nahes Wasser bringt mehr', R.lPerH(0.55) > 2 * R.lPerH(4) && R.lPerH(4) > 1.5 * R.lPerH(9));

// Feuer: Kopf schneller als Heck, wächst, nasse Zellen halten
{ const F = R.mkFire(R.FIRE_WS); F.ignite(302, 2); let ha = 0; for (let k = 0; k < 6; k++) { for (let i = 0; i < 16; i++) F.step(0.25); const q = F.stat(); check('Feuer wächst ' + k, q.ha > ha, q.ha); ha = q.ha; } let a = 0, b = 0; for (let i = 0; i < FN; i++) if (F.st[i]) { a = Math.max(a, R.cellX(i) - 302); b = Math.max(b, 302 - R.cellX(i)); } check('Kopf läuft weiter als das Heck', a > 2 * b, a + ' ' + b); }

// Flüge: Zahlen, Stetigkeit, Ende
const END = { trip: { norm: 'ok' }, dip: { norm: 'ok', heavy: 'dumped', snag: 'cut', steep: 'splash', recover: 'ok' }, drop: { norm: 'ok', low: 'ok', high: 'ok', fast: 'ok', uphill: 'ok', hold: 'ok' }, smoke: { around: 'ok', into: 'ok' }, bare: { ok: 'ok', short: 'tail' } }, zeig = {};
for (const k in END) for (const r in END[k]) for (const L of k === 'bare' ? [20] : [15, 20, 30]) for (const ws of k === 'dip' && r !== 'norm' ? [12] : [0, 12, 20]) {
  const o = { kind: k, react: r, L, ws }; if (r === 'heavy') { o.pa = 8000; o.oat = 32; } const F = R.flight(o), n = [k, r, L, ws].join('/'); (zeig[k + ' ' + r] = zeig[k + ' ' + r] || new Set()).add(F.end + (F.held ? ' ' + F.held.m + ' m' : ''));
  let z = true, dp = 0, da = 0, dl = 0, tief = 99; for (let i = 0; i < F.n; i++) { for (const c of R.CHAN) if (F[c][i] !== undefined && F[c][i] !== null && !isFinite(F[c][i])) z = false; if (i) { dp = Math.max(dp, Math.hypot(F.s[i] - F.s[i - 1], F.l[i] - F.l[i - 1], F.h[i] - F.h[i - 1])); da = Math.max(da, Math.abs(F.pit[i] - F.pit[i - 1]), Math.abs(F.rol[i] - F.rol[i - 1])); dl = Math.max(dl, Math.hypot(F.bs[i] - F.bs[i - 1], F.bl[i] - F.bl[i - 1], F.bh[i] - F.bh[i - 1])); } tief = Math.min(tief, F.h[i] - R.hAt(F.s[i], F.l[i])); }
  check(n + ' Zahlen', z); check(n + ' Weg stetig', dp < 60 * F.dt, dp); check(n + ' Kübel stetig', dl < 75 * F.dt, dl); check(n + ' Lage stetig', da < 0.14, da); check(n + ' über dem Boden', tief > (r === 'steep' ? -3 : 3), tief); check(n + ' Dauer', F.last > 8 && F.last < 250, F.last);
  if (ws === 12) check(n + ' Ende', F.end === END[k][r], F.end);
}
const held = o => R.flight(Object.assign({ kind: 'drop' }, o)).held.m; check('normaler Abwurf kühlt den Rand', held({ react: 'norm' }) >= 24, held({ react: 'norm' })); check('zu hoch', held({ react: 'high' }) < 8); check('zu schnell', held({ react: 'fast' }) < 8); check('kein Abwurf über Leuten', R.flight({ kind: 'drop', react: 'hold' }).pk.length === 0);
{ const a = R.flight({ kind: 'drop', react: 'norm', v: 15 }), b = R.flight({ kind: 'drop', react: 'norm', v: 45 }), max = F => Math.max(...F.wet); check('schnell ist dünner', max(b) < max(a), max(a) + ' ' + max(b)); }
check('lange Leine bleibt weg vom Heckrotor', R.flight({ kind: 'bare', react: 'ok' }).gap > 3); check('bleibt gefangen: Zug über dem Gewicht', Math.max(...R.flight({ kind: 'dip', react: 'snag' }).ten) > 1.2 * (BK.m + BK.vol) * G); check('Wirbelring sinkt schnell', R.flight({ kind: 'dip', react: 'steep' }).wMin * R.FPM < -1000);

// Von Hand: mit einfachen Steuerbewegungen zu schaffen (Knüppel auf -1 bis 1)
const klemm = x => Math.max(-1, Math.min(1, x));
for (const L of [15, 20, 30]) for (const ws of [0, 12, 20]) {
  const Q = R.mkSim({ kind: 'drop', react: 'norm', L, ws, hand: 'drop' }), s = Q.s; while (s.t < 90 && !(Q.R.tDrop !== undefined && Q.b.W < 1)) { const zx = -11, zl = klemm((R.runZ(s.s - 14) - s.l) * 0.12) * 5; Q.cmd.y = klemm((s.us - zx) * 0.4); Q.cmd.x = klemm(-(zl - s.ul) * 0.4); const a = Q.b.h - BK.hc - R.hAt(Q.b.s, Q.b.l); Q.cmd.z = klemm((25 - a) * 0.12); if (s.s < R.TGT.x + 26) Q.cmd.drop = true; Q.step(); }
  const h = R.held(R.F0, R.splat(Q.R.pk, 1e9)); check(`Hand ${L} m, ${ws} kt`, h.m >= 16 && Q.R.tGnd === undefined, h.m); (zeig.Hand = zeig.Hand || new Set()).add(h.m + ' m');
}

// Löschaktion: entlang des Rands gewinnt, zufällige Orte und weites Wasser nicht
function aktion(src, wahl) {
  const A = R.mkAttack({ src }); let k = -1; while (!A.end) { if (A.u < 0.4 && k !== A.n) { k = A.n; const p = wahl(A); if (p) A.aim(p[0], p[1]); } A.step(0.1); } return A;
}
const naechste = (A, q) => { let b = -1, bd = 1e9; for (let i = 0; i < FN; i++) if (A.F.st[i] === 1 && A.F.rand(i) && A.F.w[i] < R.NEED) { const d = Math.hypot(R.cellX(i) - q[0], R.cellZ(i) - q[1]); if (d < bd) { bd = d; b = i; } } if (b < 0) return null; const l = R.edgeLine(A.F, R.cellX(b), R.cellZ(b)), s = Math.sign((l.x - q[0]) * Math.cos(l.w) + (l.z - q[1]) * Math.sin(l.w)) || 1; return [l.x + s * Math.cos(l.w) * 12, l.z + s * Math.sin(l.w) * 12]; };
const kopf = A => { let b = -1, m = -1; for (let i = 0; i < FN; i++) if (A.F.st[i] === 1 && A.F.rand(i) && A.F.w[i] < R.NEED && R.cellX(i) > m) { m = R.cellX(i); b = i; } return b < 0 ? null : [R.cellX(b), R.cellZ(b)]; };
for (const [n, src, w, soll] of [['neben dem letzten', 'lake', A => naechste(A, A.lastL ? [A.lastL.x, A.lastL.z] : [280, 2]), 'won'], ['neben der Mannschaft', 'lake', A => naechste(A, A.crew), 'won'], ['immer der Kopf', 'lake', kopf, 'nicht'], ['ohne neues Ziel', 'lake', () => null, 'nicht'], ['weites Wasser', 'river', A => naechste(A, A.lastL ? [A.lastL.x, A.lastL.z] : [280, 2]), 'nicht']]) { const A = aktion(src, w); check('Löschaktion ' + n, soll === 'won' ? A.end === 'won' : A.end !== 'won', A.end); (zeig['Aktion ' + n] = new Set()).add(`${A.end} ${A.t.toFixed(0)} min, ${A.n} Abwürfe, ${A.st.ha.toFixed(1)} ha`); }

// Lektionen und Fragen
const les = lies('60-lektionen.js'), ueb = lies('65-uebung.js'), zei = lies('40-zeichen.js'), dia = lies('50-diagramme.js');
const LESSONS = vm.runInNewContext('(() => {' + les.slice(0, les.indexOf('const lessonItems')) + '; return LESSONS; })()'), items = LESSONS.filter(l => !l.g);
const SCHILD = [...zei.matchAll(/label\('([^']+)'/g)].map(m => m[1]), WERT = [...les.matchAll(/case '(\w+)'/g)].map(m => m[1]), VIEW = ['over', 'fire', 'side', 'chase', 'top', 'crew', 'pilot', 'down'], REA = k => R.KIND[k] ? R.KIND[k].react : [];
check('23 Lektionen', items.length === 23, items.length);
const zeit = (F, f) => typeof f === 'number' ? f : (f[0][0] === '@' ? F.ev[f[0].slice(1)] : F['t' + f[0]]) + f[1];
const satz = (n, s) => { check(n + ' Art', !!R.KIND[s.kind], s.kind); if (s.react) check(n + ' Reaktion', REA(s.kind).includes(s.react), s.react); if (s.view) check(n + ' Ansicht', VIEW.includes(s.view), s.view); if (s.from !== undefined) { const F = R.flight(s), t = zeit(F, s.from); check(n + ' Startpunkt', isFinite(t) && t >= 0 && t < F.last, t); } };
items.forEach((l, i) => {
  const n = 'Lektion ' + (i + 1), txt = l.b; check(n + ' Text', l.t && l.s && l.b && l.x && txt[0] === '<'); check(n + ' Frage', l.q.a.length === 4 && l.q.c === 0 && l.q.why && new Set(l.q.a).size === 4); satz(n, l.set); check(n + ' kein langer Strich', !/[—–]/.test(JSON.stringify(l)));
  check(n + ' höchstens drei Schilder', l.labels.length <= 3); for (const s of l.labels) check(n + ' Schild ' + s, SCHILD.includes(s), s);
  for (const [c] of l.acts) { const k = c.slice(0, c.indexOf(':')), v = c.slice(c.indexOf(':') + 1); check(n + ' Knopf ' + c, /^(view|react|L|fill|air|fuel|ws|H|v|src)$/.test(k)); if (k === 'react') check(n + ' ' + c, REA(l.set.kind).includes(v)); if (k === 'view') check(n + ' ' + c, VIEW.includes(v)); if (k === 'src') check(n + ' ' + c, !!R.SRC[v]); }
  for (const m of txt.matchAll(/data-v="(\w+)"/g)) check(n + ' Wert ' + m[1], WERT.includes(m[1])); for (const m of les.matchAll(/CV\('(\w+)'/g)) check('Diagramm ' + m[1], new RegExp('\\n  ' + m[1] + '\\(c').test(dia)); for (const t of ['b', 'li', 'ul', 'p', 'table', 'tr', 'td']) check(n + ' <' + t + '>', (txt.match(new RegExp('<' + t + '[ >]', 'g')) || []).length === (txt.match(new RegExp('</' + t + '>', 'g')) || []).length);
});
const teil = (a, b, x) => vm.runInNewContext(ueb.slice(ueb.indexOf('const ' + a), ueb.indexOf('const ' + b)) + ';' + a, x || {});
teil('RULES', 'CALC').forEach(([q, a, why, set]) => { check('Regel ' + q, a.length === 4 && new Set(a).size === 4 && why.length > 20); satz('Regel ' + q, set); });
teil('DQ', 'setQ').forEach(d => { const n = 'Entscheiden ' + d.q.slice(0, 40); check(n, d.a.length === 4 && new Set(d.a).size === 4 && d.why.length > 20); satz(n, d.set); const F = R.flight(d.set), a = zeit(F, d.set.from), b = zeit(F, d.at); check(n + ' hält nach dem Beginn an', b > a + 1 && b < F.last, a + ' ' + b); });
teil('CALC', 'DQ', { Math, String, KTM, pick: a => a[(Math.random() * a.length) | 0], fmt: x => Math.round(x).toLocaleString('en-US') }).forEach((f, i) => { for (let k = 0; k < 300; k++) { const q = f(); check('Rechnen ' + i, new Set(q.a).size === 4 && !/NaN|undefined/.test(JSON.stringify(q)), q.a.join(' | ')); } satz('Rechnen ' + i, f().set); });
const html = path.join(__dirname, '..', 'index.html'); if (fs.existsSync(html)) check('index.html ist gebaut', fs.readFileSync(html, 'utf8').includes('<title>Aerial Firefighting'));
if (process.argv.includes('-v')) for (const k in zeig) console.log(k, [...zeig[k]].join(' · '));
console.log(bad ? bad + ' Fehler, ' : 'Alles in Ordnung: ', ok + ' Prüfungen bestanden'); process.exit(bad ? 1 : 0);
