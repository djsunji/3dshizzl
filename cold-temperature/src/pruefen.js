// Prüft die Rechnungen, Lektionen und Fragen ohne Browser. Aufruf: node cold-temperature/src/pruefen.js
const fs = require('fs'), path = require('path'), vm = require('vm'), here = __dirname, dir = path.join(here, '..');
let n = 0; const bad = [], ok = (c, m) => { n++; if (!c) bad.push(m); }, near = (a, b, e, m) => ok(Math.abs(a - b) <= e, `${m}: ${a} statt ${b}`);
const rd = f => fs.readFileSync(path.join(here, 'js', f), 'utf8'), ctx = vm.createContext({ window: {}, module: { exports: {} }, console, atob: s => Buffer.from(s, 'base64').toString('binary'), document: { currentScript: null } });
vm.runInContext(fs.readFileSync(path.join(dir, 'bardufoss-data.js'), 'utf8'), ctx); ctx.BARDUFOSS = ctx.window.BARDUFOSS;
const names = 'coldAdd tabAdd ruleAdd isaT indH trueH trueFt indFt addFor PR FX FXK HILL fly minClear judge vpa gpAlt topAt rng QTYPES QBANK makeQuestion TT TH_'.split(' ');
vm.runInContext(rd('05-rechnen.js') + '\n' + rd('06-fragen.js') + '\nwindow.X = {' + names.join(',') + '};', ctx); const X = ctx.window.X, { PR, FX, HILL } = X;

// Tabelle: Werte aus ICAO Doc 8168 (auch EASA GM8 CAT.OP.MPA.110 und FAA AIM 7-3)
for (const [t, h, v] of [[-10, 500, 50], [-10, 1000, 100], [-10, 2000, 200], [-10, 5000, 490], [-20, 1000, 140], [-20, 2000, 280], [-20, 3000, 420], [-30, 500, 100], [-30, 1000, 190], [-30, 1500, 280], [-30, 3000, 570], [-30, 5000, 950], [-50, 5000, 1500]]) ok(X.tabAdd(h, t) === v, `Tabelle ${t}/${h}: ${X.tabAdd(h, t)} statt ${v}`);
for (const t of X.TT) for (let i = 1; i < X.TH_.length; i++) ok(X.tabAdd(X.TH_[i], t) >= X.tabAdd(X.TH_[i - 1], t), 'Tabelle steigt nicht mit der Höhe');
// Höhe hin und zurück, Korrektur wirkt
for (let t = -50; t <= 40; t += 5) for (let ft = 300; ft <= 7000; ft += 100) { near(X.trueFt(X.indFt(ft, t), t), ft, 0.6, 'hin und zurück ' + t + '/' + ft); if (t <= 14) { const r = X.trueFt(ft + X.addFor(ft, t), t); ok(r >= ft - 2 && r < ft + 14, `Korrektur ${t}/${ft} ergibt ${r}`); } else ok(X.addFor(ft, t) === 0 || t < 15, 'Warm wird nichts addiert'); }
// Baro-VNAV
near(X.vpa(15), 3, 0.03, 'Winkel +15'); near(X.vpa(-30), 2.53, 0.04, 'Winkel -30'); ok(X.vpa(PR.minT) >= 2.5, 'Winkel an der Grenze unter 2.5°');
// Flüge: Abstände je Abschnitt, stetig, richtiges Ende
const cl = (R, a, b) => { let m = 1e9; for (let i = 0; i < R.S.length; i++) if (R.S[i] <= a && R.S[i] >= b) m = Math.min(m, R.FT[i] - X.topAt(R.S[i])); return m; };
for (const app of ['lnav', 'vnav', 'ils']) for (const t of [30, 15, 0, -15, -30, -45, -50]) for (const corr of [false, true]) for (const end of ['land', 'ga']) {
  const R = X.fly({ app, t, corr, end }), k = [app, t, corr, end].join(' '), N = R.T.length; let mono = true, step = 0; for (let i = 1; i < N; i++) { if (!(R.T[i] > R.T[i - 1])) mono = false; step = Math.max(step, Math.abs(R.FT[i] - R.FT[i - 1])); }
  ok(mono, 'Zeit ' + k); ok(step < 40, 'Sprung ' + step + ' ' + k); ok([R.FT, R.IND, R.X, R.Z, R.VS].every(a => a.every(Number.isFinite)), 'NaN ' + k);
  if (end === 'land') near(R.FT[N - 1], PR.el, 12, 'Ende ' + k); else near(R.FT[N - 1], X.trueFt(PR.maAlt + (corr ? X.addFor(PR.maAlt, t) : 0), t), 15, 'Durchstarthöhe ' + k);
  if (app === 'lnav') { const c = cl(R, PR.faf, PR.sdf); if (corr || t >= 15) ok(c > 230, `Hügel ${k}: ${c}`); else if (t <= -30) ok(c < 70, `Hügel unkorrigiert ${k}: ${c}`); if (corr) { ok(cl(R, 14.3, PR.ifx) > 980, 'initial ' + k); ok(cl(R, PR.ifx, PR.faf) > 485, 'intermediate ' + k + ' ' + cl(R, PR.ifx, PR.faf)); } }
}
for (const f of FX) for (const t of [-10, -30, -50]) { const a = X.addFor(f.ft, t); ok(X.judge(f.k, a, t) === 'ok', 'judge ok ' + f.k); ok(X.judge(f.k, 0, t) === 'low', 'judge low ' + f.k); ok(X.judge(f.k, a * 2 + 60, t) === 'high', 'judge high ' + f.k); }
// Zahlen, die in den Lektionen als fester Text stehen
near(X.trueFt(1600, -30), 1390, 5, '210 ft tiefer'); near(HILL.ft, 1330, 5, 'Hügel'); ok(X.addFor(1600, -30) === 250, 'try:250'); ok(Math.ceil(X.coldAdd(1600 - HILL.ft, 250, -30) / 10) * 10 === 50, 'try:50 passt nicht zur Höhe über dem Hügel');
near(X.ruleAdd(5000, 0, -50), 1300, 5, 'Regel -50/5000'); ok(X.addFor(PR.da, -30) === 50, 'DA');
// Fragen: jede Art, Antworten verschieden, richtige Antwort vorhanden
for (const ty of ['', ...X.QTYPES]) { let last = null; const R = X.rng(11); for (let i = 0; i < 600; i++) { const q = X.makeQuestion(R, ty, last); last = q.id; ok(q.a.length === 4 && new Set(q.a).size === 4 && q.a[q.c] !== undefined && q.q && q.why, 'Frage ' + ty + ' ' + q.q + ' ' + q.a.join('|')); ok(!/undefined|NaN/.test(q.q + q.a.join() + q.why), 'Fragetext ' + q.q); } }
// Lektionen: Knöpfe und Fragen (Text ohne Browser)
const src = rd('60-lektionen.js'), nl = (src.match(/^  \{ t: '/gm) || []).length; ok(nl === 22, 'Lektionen: ' + nl); for (const m of src.matchAll(/q: \{ q: '([^']*)', a: \[([^\]]*)\], c: (\d)/g)) { const a = m[2].split(/', '/); ok(a.length === 4 && +m[3] < 4, 'Lektionsfrage ' + m[1]); }
for (const m of src.matchAll(/data-v="|vv\('(\w+)'\)/g)) if (m[1]) ok(src.includes(`case '${m[1]}'`), 'Wert fehlt ' + m[1]);
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'); for (const f of ['bardufoss-data.js', 'bardufoss-bild.webp', 'bardufoss-nah.webp']) { ok(html.includes(f), f + ' nicht benutzt'); ok(fs.existsSync(path.join(dir, f)), f + ' fehlt'); } ok(!/—/.test(src), 'Gedankenstrich im Text');
if (bad.length) { console.log(bad.slice(0, 40).join('\n')); console.log(`${bad.length} von ${n} Prüfungen fehlgeschlagen`); process.exit(1); } console.log(`${n} Prüfungen in Ordnung`);
