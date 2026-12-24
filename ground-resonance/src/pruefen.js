// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Eigenschwingungen, langsame Kreisbewegung, Blattabstände, alle Abläufe auf gültige Zahlen, stetigen Verlauf
// und das richtige Ende, spiegelbildliches Verhalten, dazu Lektionen, Knöpfe und Fragen.
// Aufruf: node ground-resonance/src/pruefen.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = require('./js/05-rechnen.js'), { D2, ART, FAULT, hartOf } = R;
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; if (bad < 40) console.log('FEHLER', n, i === undefined ? '' : i); } }
const nah = (n, v, z, t) => check(n + ' ' + z, Math.abs(v - z) <= t, v);
const HE = R.KEYS_A, fo = (heli, f, o) => { const q = Object.assign({ heli }, FAULT[f], o); if (q.hart === undefined) q.hart = hartOf(q.gear); return q; };

// Rotor: Abstände, Schwerpunkt, Frequenzen, Energie
for (const h of HE) {
  const a = ART[h], N = a.N, null0 = Array(N).fill(0); R.luecken(a, null0).forEach(g => nah('gleicher Abstand ' + h, g, 360 / N, 1e-9)); const z = null0.map((_, i) => (i % 2 ? 3 : -4) * D2); nah('Summe der Abstände ' + h, R.luecken(a, z).reduce((p, q) => p + q, 0), 360, 1e-6);
  check('ausgewogen: Schwerpunkt auf der Achse ' + h, Math.hypot(...R.cgOf(a, 0.7, null0)) < 1e-9); if (a.starr) continue;
  check('ein Blatt verschoben: Schwerpunkt daneben ' + h, Math.hypot(...R.cgOf(a, 0.7, null0.map((_, i) => i ? 0 : 0.1))) > 0.01);
  for (const nr of [0.7, 0.85, 1]) { const [w, l, r] = R.lagF(a, nr); nah('langsame Kreisbewegung ' + h, w, Math.abs(r - l), 1e-9); nah('Rotorfrequenz ' + h, r, a.om * nr / (2 * Math.PI), 1e-9); check('Schwenken langsamer als der Rotor ' + h, l < r); }
  check('Energie wächst mit dem Quadrat ' + h, R.rotE(a) > 1e5);
}
// Wachstum: gute Dämpfer bei jeder Drehzahl stabil, kranke haben einen Bereich; harte Beine schwingen schneller
for (const h of HE) { for (let nr = 0.2; nr <= 1.12; nr += 0.02) { const g = R.grow(fo(h, 'ok'), nr); check('gute Dämpfer stabil ' + h + ' ' + nr.toFixed(2), g < 0, g); if (ART[h].starr) check('starr stabil ' + h, R.grow(fo(h, 'both'), nr) < 0.02); } check('harte Beine schneller ' + h, R.bodyF(fo(h, 'gear'))[0] > R.bodyF(fo(h, 'ok'))[0]); if (!ART[h].starr) check('beide krank: Bereich ' + h, !!R.band(fo(h, 'both'), 0.2, 1.14)); }
{ let v = -9; for (const z of [0, 2, 4, 6, 8, 10]) { const g = R.growAt(fo('h300', 'worn'), 1, z); check('grösserer Stoss schlimmer ' + z, g >= v - 1e-6, g); v = g; } }

// Abläufe
const lauf = (o, ende) => {
  const f = R.flight(o), n = JSON.stringify(o); let g = true, s = true; for (const k of R.CHAN) for (let i = 0; i < f.n; i++) if (!isFinite(f[k][i])) g = false; for (let i = 1; i < f.n; i++) if (Math.abs(f.ph[i] - f.ph[i - 1]) > 0.05 || Math.abs(f.y[i] - f.y[i - 1]) > 0.05 || Math.abs(f.nr[i] - f.nr[i - 1]) > 0.05) s = false;
  check('Zahlen ' + n, g); check('stetig ' + n, s); check('hat ein Ende ' + n, !!f.end); check('Beine drücken nur ' + n, f.FG.every(F => F.every(x => x >= -1e-6))); for (const t of [0, f.tEnd / 2, f.tEnd]) check('Zustand ' + n, R.stateAt(f, t).ze.every(isFinite)); if (ende) check('Ende ' + n + ' erwartet ' + ende, ende.split('|').includes(f.end), f.end); return f;
};
for (const h of HE) for (const kind of ['land', 'stand', 'runup']) for (const f of Object.keys(FAULT)) { const e = f === 'ok' || h === 'r44' ? 'calm' : h !== 'h125' && f === 'both' ? 'broken' : null; lauf(fo(h, f, { kind, nr: 1, act: 'none' }), e); }
for (const h of HE) lauf(fo(h, 'ok', { kind: 'free', nr: 0 }), 'calm');
for (const f of ['gear', 'one']) for (const delay of [0.3, 0.6, 1]) lauf(fo('h300', f, { kind: 'land', nr: 1, act: 'lift', delay }), 'flown');
for (const delay of [0.3, 0.6]) lauf(fo('h300', 'both', { kind: 'stand', nr: 0.85, act: 'down', delay }), 'stopped'); lauf(fo('h300', 'both', { kind: 'stand', nr: 0.85, act: 'lift', delay: 0.3 }), 'broken'); lauf(fo('h300', 'gear', { kind: 'land', nr: 1, act: 'wait', delay: 0.5 }), 'broken'); lauf(fo('h300', 'gear', { kind: 'land', nr: 1, act: 'again', delay: 0.5 }), 'broken'); lauf(fo('h300', 'gear', { kind: 'land', nr: 1, act: 'lift', delay: 3 }), 'broken'); lauf(fo('h300', 'worn', { kind: 'land', nr: 1, act: 'none', vs: 0.5, tilt: 3 }), 'calm'); lauf(fo('h300', 'worn', { kind: 'land', nr: 1, act: 'none', vs: 1, tilt: 5 }), 'broken');
for (const h of HE) { const a = lauf(fo(h, 'gear', { kind: 'land', nr: 1, act: 'none', side: 1 })), b = lauf(fo(h, 'gear', { kind: 'land', nr: 1, act: 'none', side: -1 })); check('andere Seite, ähnliches Ende ' + h, a.end === b.end && Math.abs(a.tEnd - b.tEnd) < 3, [a.end, a.tEnd, b.end, b.tEnd]); }

// Lektionen, Knöpfe, Fragen
const src = n => fs.readFileSync(path.join(__dirname, 'js', n), 'utf8'), L60 = src('60-lektionen.js'), L65 = src('65-uebung.js'), Z = src('42-zeichen.js');
const ctx = { Math, Object, fmt: String, localStorage: { getItem: () => null } }; vm.createContext(ctx);
vm.runInContext(L60.slice(0, L60.indexOf('\nfunction buildLessons')).replace(/const /g, 'var '), ctx); vm.runInContext(L65.slice(0, L65.indexOf('\nfunction decide')).replace(/const /g, 'var '), ctx);
const X = ctx.lessonItems, sch = [...Z.matchAll(/(?:label|teilL)\('([^']+)'/g)].map(m => m[1]).concat('Gap'); check('26 Lektionen', X.length === 26, X.length); check('Titel verschieden', new Set(X.map(l => l.t)).size === X.length);
const VIEW = ['heli', 'front', 'top', 'rotor', 'head', 'gear'], RATE = [0.05, 0.1, 0.25, 0.5, 1], setOk = (n, s) => { check('Hubschrauber ' + n, !s.heli || HE.includes(s.heli)); check('Zustand ' + n, !s.fault || !!FAULT[s.fault]); check('Ansicht ' + n, !s.view || VIEW.includes(s.view)); check('Tempo ' + n, !s.rate || RATE.includes(s.rate)); check('Ablauf ' + n, ['land', 'stand', 'runup', 'free', 'still'].includes(s.kind)); };
X.forEach((l, i) => {
  const n = i + 1 + ' ' + l.t; setOk(n, l.set); check('Prüfungstipp ' + n, l.x && l.x.length > 30); check('Untertitel ' + n, !!l.s); check('vier Antworten ' + n, l.q.a.length === 4 && new Set(l.q.a).size === 4); check('Lösung ' + n, l.q.c >= 0 && l.q.c < 4 && l.q.why.length > 15); check('Knöpfe ' + n, l.acts.length >= 3); for (const s of l.labels || []) check('Schild vorhanden ' + n + ': ' + s, sch.includes(s));
  for (const [c] of l.acts) { const [k, v] = c.split(/:(.*)/); check('Knopf ' + n + ' ' + c, { fault: () => !!FAULT[v], view: () => VIEW.includes(v), rate: () => RATE.includes(+v), nr: () => +v >= 30 && +v <= 110, jump: () => /^(end[+-])?[\d.]+$/.test(v), spring: () => /good|weak|hard/.test(v), act: () => /none|lift|down|again|wait/.test(v), heli: () => HE.includes(v), damp: () => /^\d+,\d+$/.test(v), td: () => /^[\d.]+,\d+$/.test(v), delay: () => +v > 0, tab: () => v === 'practice' }[k]?.()); }
});
check('richtige Antwort nicht immer am gleichen Platz', [0, 1, 2, 3].every(c => X.filter(l => l.q.c === c).length >= 5));
for (const [q, a, w, s] of ctx.RULES) { check('Regel ' + q, a.length === 4 && new Set(a).size === 4 && w.length > 15); setOk(q, s); }
for (let i = 0; i < 400; i++) { const q = ctx.CALC[i % ctx.CALC.length](); check('Rechnen ' + q.q + ' ' + q.a, new Set(q.a).size === 4 && !/NaN|undefined/.test(q.q + q.a + q.why)); }
for (const [k, [q, m, w, s]] of Object.entries(ctx.DQ)) { setOk(k, s); Object.values(m).forEach((act, i) => { const f = lauf(fo(s.heli || 'h300', s.fault, Object.assign({ nr: 1, delay: 0.3 }, s, { act }))); check('Entscheidung ' + k + ' ' + act, i === 0 ? ['flown', 'stopped'].includes(f.end) : f.end === 'broken', f.end); }); }
console.log(ok + ' Prüfungen gut, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
