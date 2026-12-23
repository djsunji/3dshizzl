// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Nacheilung, Konus, Schlagen im Vorwärtsflug, Rumpfantwort, Bodenresonanz,
// dazu Lektionen, Knöpfe, Schilder und Fragen.
// Aufruf: node rotorkoepfe/src/pruefen.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = require('./js/05-rechnen.js'), { HD, KEYS_H, RAD, KTM, G } = R;
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; if (bad < 40) console.log('FEHLER', n, i === undefined ? '' : i); } }
const near = (a, b, t) => Math.abs(a - b) <= t;

// Nacheilung: Wippe genau 90°, sonst weniger; Bereiche aus der Literatur
const LAG = { r44: [90, 90], h300: [80, 90], uh60: [80, 90], h125: [75, 90], h145: [75, 80] };
for (const k of KEYS_H) {
  const H = HD[k], l = R.lagOf(H) / RAD, u = { mass: H.m, g: 1, nr: 1, v: 0, tc: 0, ts: 0 };
  check(k + ' Nacheilung', l >= LAG[k][0] - 1e-6 && l <= LAG[k][1] + 1e-6, l); check(k + ' Schlagfrequenz', R.nu2(H) >= 1 && Math.sqrt(R.nu2(H)) < 1.15);
  // Nacheilung aus der Rechnung mit den Bewegungsgleichungen
  for (const p of [0, 1, 2, 3, 4, 5]) { const a = p * Math.PI / 3, s = R.steady(H, u, 0.03 * Math.cos(a), 0.03 * Math.sin(a)); let d = (Math.atan2(s.bs, s.bc) - a) / RAD; d = ((d % 360) + 360) % 360; check(k + ' Nacheilung gerechnet ' + p, near(d, l, 1.5), d); }
  // Konus: mehr mit Masse und Lastvielfachem, weniger mit Drehzahl; immer kleiner als 14°
  for (const nr of [0.8, 0.9, 1, 1.1]) for (const g of [0.5, 1, 1.5, 2]) { const c = R.coneOf(H, H.m, nr, g); check(k + ' Konus mit g', R.coneOf(H, H.m, nr, g + 0.3) > c || c >= 14 * RAD - 1e-9); check(k + ' Konus mit Drehzahl', R.coneOf(H, H.m, nr + 0.05, g) < c || c >= 14 * RAD - 1e-9); check(k + ' Konus mit Masse', R.coneOf(H, H.m * 0.7, nr, g) < c); }
  check(k + ' Konus im Rahmen', R.coneOf(H, H.m, 1, 1) > 2 * RAD && R.coneOf(H, H.m, 1, 1) < 6 * RAD); check(k + ' Fliehkraft', near(R.cfOf(H, 0.8) / R.cfOf(H, 1), 0.64, 1e-6)); check(k + ' Fliehkraft viel grösser als Auftrieb', R.cfOf(H, 1) > 8 * H.m * G / H.N);
  check(k + ' Durchhang am Anschlag', near(R.droopOf(H, 0), -H.stop * RAD, 1e-6)); for (let n = 0; n < 1; n += 0.05) check(k + ' Fliehkraft streckt', R.droopOf(H, n + 0.05) >= R.droopOf(H, n) - 1e-9);
  // Vorwärtsflug: Rotorebene kippt mit der Fahrt nach hinten; getrimmt stimmt die Vorgabe
  let A0 = -1; for (const kt of [0, 20, 40, 60, 80, 100, 120]) { const w = Object.assign({}, u, { v: kt * KTM }), s = R.steady(H, w, 0, 0); check(k + ' Rückneigung wächst ' + kt, s.A > A0 - 1e-6, s.A / RAD); A0 = s.A; const [tc, ts] = R.cycFor(H, w, -1.5 * RAD, 0), t = R.steady(H, w, tc, ts); check(k + ' getrimmt ' + kt, near(t.A, -1.5 * RAD, 0.03 * RAD) && near(t.B, 0, 0.03 * RAD), t.A / RAD); }
  check(k + ' Rückneigung bei 120 kt', A0 > 2 * RAD && A0 < 8 * RAD, A0 / RAD);
  // Zeitlauf trifft den eingeschwungenen Zustand
  { const r = R.newRot(H), w = Object.assign({}, u, { v: 80 * KTM }); R.settle(r, w, 30); const s = R.steady(H, w, 0, 0); check(k + ' Zeitlauf gegen Tabelle', near(r.A, s.A, 0.3 * RAD) && near(r.b0, s.b0, 0.4 * RAD), [r.A / RAD, s.A / RAD, r.b0 / RAD, s.b0 / RAD]); check(k + ' Schwenken', H.nz ? r.z.every(z => Math.abs(z) < 0.2) : r.z.every(z => z === 0)); }
  // Rumpfantwort
  const a1 = R.respond(H, { g: 1, t: 1 }), a0 = R.respond(H, { g: 0, t: 1 }), e = x => x[x.length - 1][1]; check(k + ' rollt nach rechts', e(a1) > 5, e(a1)); check(k + ' ohne Schub schwächer', e(a0) < e(a1)); check(k + ' ohne Schub', k === 'r44' ? Math.abs(e(a0)) < 0.5 : e(a0) > 1, e(a0));
  // Bodenresonanz: gute Dämpfer beruhigen immer; verschlissene nur beim Kopf mit Schwenkgelenken gefährlich
  const run = (damp, f) => { const r = R.newRes(H); let m = 0; for (let i = 0; i < 20; i++) R.stepRes(r, { damp, nr: 1 }, 0.01); R.hitRes(r); for (let i = 0; i < 800; i++) { if (i === 350 && f) f(r); R.stepRes(r, { damp, nr: r.nrT || 1 }, 0.01); if (i > 250) m = Math.max(m, i < 350 || !f ? r.amp : 0); } return [m, r.amp]; };
  const g1 = run(1), w1 = run(0.05); check(k + ' gute Dämpfer', g1[1] < 0.006 && g1[1] < g1[0] / 2, g1); if (k === 'h300' || k === 'uh60') { check(k + ' verschlissen wächst', w1[0] > 0.05, w1[0]); check(k + ' Abheben beruhigt', run(0.05, r => { r.air = 1; })[1] < 0.02); check(k + ' Abstellen beruhigt', run(0.05, r => { r.nrT = 0.4; })[1] < 0.03); } if (k === 'r44') check('r44 nie Resonanz', w1[1] < 0.004);
}
const hm = k => R.hubK(HD[k]) / (R.hubK(HD[k]) + R.thrK(HD[k], HD[k].m, 1)); check('Wippe ohne Nabenmoment', hm('r44') === 0); check('Reihenfolge Nabenmoment', hm('h300') < hm('uh60') && hm('uh60') < hm('h145'));

// Lektionen, Knöpfe, Schilder
const les = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8'), ueb = fs.readFileSync(path.join(__dirname, 'js/65-uebung.js'), 'utf8'), zei = fs.readFileSync(path.join(__dirname, 'js/42-zeichen.js'), 'utf8');
const LESSONS = vm.runInNewContext('(() => {' + les.slice(les.indexOf('const HEADS5'), les.indexOf('const lessonItems')) + '; return LESSONS; })()', { CV: n => '[' + n + ']' }), items = LESSONS.filter(l => !l.g);
const TEILE = vm.runInNewContext(zei.slice(zei.indexOf('const TEILE'), zei.indexOf('const teilG')) + ';TEILE', {}), SCHILD = [...zei.matchAll(/label\('([^']+)'/g)].map(m => m[1]), WERT = [...les.matchAll(/case '(\w+)'/g)].map(m => m[1]), MODES = ['move', 'start', 'hover', 'cruise', 'stick', 'free', 'reso'];
check('24 Lektionen', items.length === 24, items.length);
items.forEach((l, i) => {
  const n = 'Lektion ' + (i + 1), s = l.set; check(n + ' Text', l.t && l.s && l.b && l.x && l.b.startsWith('<p>')); check(n + ' Frage', l.q.a.length === 4 && l.q.c === 0 && l.q.why && new Set(l.q.a).size === 4);
  check(n + ' Versuch', s.cmp || (MODES.includes(s.mode) && HD[s.head])); for (const x of l.labels) check(n + ' Schild ' + x, SCHILD.includes(x) || KEYS_H.some(k => HD[k].k === x) || (s.head && TEILE[s.head].some(t => t[0] === x)));
  for (const [c] of l.acts) { check(n + ' Knopf ' + c, /^(head|mot|view|axes|see|ex|cone|nr|kt|trim|stick|g|damp|res):/.test(c)); if (c.startsWith('head:')) check(n + ' ' + c, !!HD[c.slice(5)]); }
  for (const m of l.b.matchAll(/data-v="(\w+)"/g)) check(n + ' Wert ' + m[1], WERT.includes(m[1])); for (const t of [l.b, l.x]) check(n + ' HTML', (t.match(/<b>/g) || []).length === (t.match(/<\/b>/g) || []).length);
});
// Übung: Regeln, Fragen zum Kopf, Rechenaufgaben mit vier verschiedenen Antworten
const RULES = vm.runInNewContext(ueb.slice(ueb.indexOf('const RULES'), ueb.indexOf('const kN')) + ';RULES', {}); RULES.forEach(([q, a, why, s]) => check('Regel ' + q, a.length === 4 && new Set(a).size === 4 && why.length > 20 && MODES.includes(s.mode) && !!HD[s.head]));
const ctx = vm.createContext({ Math, Object, String, HD, KTM, DEG: RAD, CMPO: KEYS_H, fmt: x => String(Math.round(x)), QZ: {} }); vm.runInContext(ueb.slice(0, ueb.indexOf('const QTYPES')) + ueb.slice(ueb.indexOf('const TYPN'), ueb.indexOf('const RULES')) + ueb.slice(ueb.indexOf('const kN'), ueb.indexOf('function newQuestion')) + ';this.CALC = CALC; this.kopfFrage = kopfFrage;', ctx);
for (let i = 0; i < 300; i++) { ctx.CALC.forEach((f, j) => { const q = f(); check('Rechnen ' + j, new Set(q.a).size === 4 && !/NaN|undefined/.test(q.q + q.a + q.why), q.q + ' ' + q.a); }); const q = ctx.kopfFrage(); check('Kopf-Frage', q.a.length === 4 && new Set(q.a).size === 4 && q.why, q.a); }
console.log(ok + ' Prüfungen in Ordnung, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
