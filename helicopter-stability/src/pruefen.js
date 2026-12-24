// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Eigenbewegungen aus den Messwerten der NASA CR-3144, Trimm, alle Abläufe auf stetigen Verlauf und das
// Ende, das die Lektionen versprechen, dazu Lektionen, Knöpfe, Diagramme und Fragen.
// Aufruf: node helicopter-stability/src/pruefen.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = require('./js/05-rechnen.js'), { D2, KTM, FTM } = R;
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; if (bad < 40) console.log('FEHLER', n, i === undefined ? '' : i); } }
const nah = (n, v, z, t) => check(n + ' ' + z, Math.abs(v - z) <= t, v);
const HE = ['r44', 'h145'], HILFE = ['off', 'sas', 'att', 'hov'];

// Trimm und Eigenbewegungen: ohne Hilfe wächst der Schwebeflug an, die R44 schneller; mit Lagehaltung klingt alles ab
for (const h of HE) {
  for (let v = 0; v <= 110; v += 5) { const t = R.trimm(R.ART[h], v * KTM); check('Trimm ' + h + v, [...t].every(isFinite)); }
  for (let v = 0; v <= 100; v += 5) for (const m of ['off', 'sas', 'att']) { const f = R.formen(h, v, m); check('Formen ' + h + v + m, f.length > 2 && f.every(z => isFinite(z.re) && isFinite(z.im))); check('schlimmste zuerst ' + h + v + m, f.every(z => z.re <= f[0].re + 1e-6)); if (m === 'att') check('Lagehaltung klingt ab ' + h + v, f[0].re < 0.02, f[0].re); }
  const o = R.schlimm(h, 0, 'off').re, s = R.schlimm(h, 0, 'sas').re, a = R.schlimm(h, 0, 'att').re; check('Schweben ohne Hilfe wächst ' + h, o > 0.01, o); check('SAS besser als nichts ' + h, s < o, [o, s]); check('ATT besser als SAS ' + h, a < s, [s, a]);
}
check('R44 wächst im Schweben schneller als die H145', R.schlimm('r44', 0, 'off').re > 2 * R.schlimm('h145', 0, 'off').re); check('R44 im Reiseflug ruhiger als im Schweben', R.schlimm('r44', 80, 'off').re < R.schlimm('r44', 0, 'off').re); check('H145 im schnellen Flug schlechter', R.schlimm('h145', 100, 'off').re > R.schlimm('h145', 0, 'off').re);

// Abläufe: Zahlen, Stetigkeit, Ende
const lauf = (o, ende) => {
  o = Object.assign({ h0: o.kt >= 25 ? 150 : 12 }, o); if (o.heli === 'r44') o.lane = 1; const f = R.flight(o), n = JSON.stringify(o); let g = true, s = true;
  for (const k of R.CHAN) for (let i = 0; i < f.n; i++) if (!isFinite(f[k][i])) g = false;
  for (let i = 1; i < f.n; i++) if (Math.abs(f.th[i] - f.th[i - 1]) > 0.12 || Math.abs(f.ph[i] - f.ph[i - 1]) > 0.2 || Math.abs(f.h[i] - f.h[i - 1]) > 1.5 || Math.abs(f.x[i] - f.x[i - 1]) > 3) s = false;
  const L = R.ART[o.heli || 'r44'], lim = o.heli === 'h145' ? 5 * (o.lane === undefined ? 2 : o.lane) : 8; check('Zahlen ' + n, g); check('stetig ' + n, s); check('Stellweg ' + n, Math.max(...f.eb.map(Math.abs)) <= lim + 0.01 && !!L); if (ende) check('Ende ' + n + ' erwartet ' + ende, ende.split('|').includes(f.end), f.end); return f;
};
for (const heli of HE) for (const kt of [0, 40, 60, 80, 100]) for (const mode of HILFE) { if (kt && mode === 'hov') continue; for (const dir of [0, 90, 180, -90]) for (const amp of [8, 14]) lauf({ heli, kt, mode, dir, amp }, mode === 'off' ? '' : 'ok'); }
lauf({ heli: 'r44', mode: 'off', h0: 20, amp: 8 }, 'lost|ground'); lauf({ heli: 'h145', mode: 'off', T: 40 }, 'ok');
{ const e = d => lauf({ heli: 'r44', mode: 'hand', delay: d, T: 40 }), a = e(0.25), b = e(0.4); check('Pilot hält die R44', a.end === 'ok' && a.thm < 15); check('späte Hand, grössere Schwingung', b.thm > a.thm - 0.5 && e(0.6).end !== 'ok'); }
for (const heli of HE) { const q = HILFE.slice(1).map(mode => lauf({ heli, mode, dist: 'wind', amp: 12 }, 'ok').drift); check('Wind: nur Hover hold bleibt am Ort ' + heli, q[2] < 8 && q[1] > 4 * q[2], q); }
for (const act of ['push', 'ftr', 'beep']) for (const heli of HE) { const f = lauf({ heli, kt: 80, mode: 'att', dist: 'none', act }, 'ok'), e = f.ph[f.n - 1] / D2; if (act === 'push') check('gegen den Trimm: rollt zurück ' + heli, Math.abs(e) < 4, e); else check('neue Lage gehalten ' + act + heli, e > 9 && e < 21, e); }
{ const v = [1, 2, 3].map(c => lauf({ heli: 'h145', kt: 80, mode: 'att', dist: 'none', fail: 'hard', lane: 1, catch: c, h0: 300 }, 'ok').thm); check('Hardover: späteres Eingreifen, grösserer Winkel', v[0] < v[1] && v[1] < v[2], v); lauf({ heli: 'h145', kt: 80, mode: 'att', dist: 'none', fail: 'hard', lane: 1, h0: 300 }, 'lost'); check('zweiter Kanal hält dagegen', lauf({ heli: 'h145', kt: 80, mode: 'att', dist: 'none', fail: 'hard', lane: 2, h0: 300 }, 'ok').thm < 2); }
for (const kt of [30, 40, 50]) { lauf({ heli: 'h145', kt, mode: 'cru', ax: 3, dist: 'none', act: 'low', T: 60 }, 'ground'); check('vier Achsen halten ' + kt, Math.abs(lauf({ heli: 'h145', kt, mode: 'cru', ax: 4, dist: 'none', act: 'low', T: 60 }, 'ok').V.at(-1) / KTM - kt) < 3); }
{ const t = trim => { const f = lauf({ heli: 'h145', mode: 'hov', dist: 'wind', amp: 15, trim }, 'ok'), i = f.T.findIndex(x => x > 20); return f.eb.slice(i).reduce((a, x) => a + x, 0) / (f.n - i); }; check('Auto trim bringt den Stellantrieb zurück', t(0) > 3.5 && Math.abs(t(1)) < 1.2, [t(0), t(1)]); }
for (const [hdg, z] of [[0, 0], [53, 53]]) nah('Hover hold dreht auf den gewählten Kurs', ((lauf({ heli: 'h145', mode: 'hov', ps0: 53, hdg, act: 'hovon', dist: 'none' }, 'ok').ps.at(-1) / D2) + 540) % 360 - 180, z, 3);
nah('Kursmodus dreht auf 060°', lauf({ heli: 'h145', kt: 100, mode: 'cru', dist: 'none', act: 'turn', hdg: 60, T: 45 }, 'ok').ps.at(-1) / D2, 60, 3);

// Lektionen, Knöpfe, Fragen: aus den Quellen gelesen, ohne Bild
const src = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), les = src('60-lektionen.js'), ub = src('65-uebung.js');
const cut = (t, a, b) => t.slice(t.indexOf(a), t.indexOf(b)), ctx = vm.createContext({ Math });
vm.runInContext(cut(les, 'const CV =', 'const lessonItems =') + '\nglobalThis.L = LESSONS;' + cut(ub, 'const pick =', 'const QTYPES') + cut(ub, 'const RULES =', 'const setQ =') + cut(ub, 'const kn =', 'function decide') + '\nglobalThis.U = { RULES, CALC, DQ };', ctx);
const L = ctx.L.filter(l => !l.g), CH = [...src('50-diagramme.js').matchAll(/^ {2}(\w+)\(c\) \{/gm)].map(m => m[1]), LAB = src('42-zeichen.js') + src('44-regler.js') + src('10-basis.js'); // die Namen der Hilfen stehen in 10-basis.js
check('Zahl der Lektionen', L.length === 23, L.length); check('Titel einmalig', new Set(L.map(l => l.t)).size === L.length);
const text = (n, t) => { check('kein Gedankenstrich ' + n, !/[—–]/.test(t)); check('nichts undefiniert ' + n, !/undefined|NaN/.test(t)); };
const ACT = ['none', 'tap', 'low', 'turn', 'push', 'ftr', 'beep', 'hovon'], AUF = ['view', 'mode', 'kt', 'heli', 'dir', 'amp', 'rate', 'delay', 'trim', 'act', 'set', 'hard', 'dead', 'hdg', 'sel', 'axk', 'hand', 'tab', 'dist', 'lane', 'catch', 'ax'];
const setOk = (n, s) => { check('Hubschrauber ' + n, HE.includes(s.heli), s.heli); check('Hilfe ' + n, [...HILFE, 'hand', 'cru', undefined].includes(s.mode), s.mode); check('Handlung ' + n, !s.act || ACT.includes(s.act), s.act); const q = Object.assign({}, R.DEF, s); for (const k of ['view', 'rate', 'from', 'cmp', 'ang', 'force', 'disc', 'path', 'zoom', 'halt']) delete q[k]; if (q.h0 === null) delete q.h0; lauf(q); };
for (const l of L) {
  const n = l.t; text(n, JSON.stringify(l)); setOk(n, l.set); check('Frage ' + n, l.q && l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why); check('Knöpfe ' + n, l.acts.length >= 2 && l.acts.every(a => AUF.includes(a[0].split(':')[0])), l.acts.map(a => a[0]).join(' ')); check('Prüfungstipp ' + n, !!l.x);
  for (const m of l.b.matchAll(/data-ch="(\w+)"/g)) check('Diagramm ' + n, CH.includes(m[1]), m[1]); for (const m of l.b.matchAll(/data-v="(\w+)"/g)) check('Wert ' + n, les.includes(`case '${m[1]}':`), m[1]); for (const x of l.labels) check('Schild ' + n, LAB.includes("'" + x), x);
}
for (const [q, a, w, s] of ctx.U.RULES) { check('Regel ' + q, a.length === 4 && new Set(a).size === 4 && !!w); text(q, q + a + w); setOk(q, s); }
for (const f of ctx.U.CALC) { setOk('Rechnen', f().set); for (let i = 0; i < 120; i++) { const q = f(); check('Rechnen ' + q.q, q.a.length === 4 && new Set(q.a).size === 4, q.a.join(' | ')); text(q.q, q.q + q.a + q.why); } }
for (const k in ctx.U.DQ) { const [q, at, m, w, s] = ctx.U.DQ[k], o = Object.assign({}, R.DEF, { h0: s.kt >= 25 ? 150 : 12 }, s); text(k, q + w); setOk(k, s); const fl = Object.values(m).map(a => R.flight(Object.assign({}, o, a))), t = at(fl[0]); check('Zeitpunkt ' + k, t > 0 && t < Math.min(...fl.map(f => f.tEnd)), t); check('richtig geht gut aus ' + k, fl[0].end === 'ok', fl[0].end);
  const e = f => R.stateAt(f, Math.min(f.tEnd, R.stateAt && f.T[f.n - 1])), r = e(fl[0]); fl.slice(1).forEach((f, i) => { const x = e(f); check('falsch sieht anders aus ' + k + i, f.end !== 'ok' || Math.abs(x.ph - r.ph) > 6 * D2 || Math.abs(x.ps - r.ps) > 20 * D2 || Math.hypot(x.x - r.x, x.y - r.y) > 15 || Math.abs(x.h - r.h) > 15 || f.thm > fl[0].thm + 10, f.end); const u = Math.max(...[0.4, 0.8, 1].map(z => Math.abs(R.stateAt(f, t * z).th - R.stateAt(fl[0], t * z).th) + Math.abs(R.stateAt(f, t * z).ph - R.stateAt(fl[0], t * z).ph))); check('Bild springt nicht ' + k + i, u < 3 * D2, u / D2); }); }
console.log(ok + ' Prüfungen in Ordnung, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
