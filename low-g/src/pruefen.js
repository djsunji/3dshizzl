// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Trimm, alle Abläufe auf stetigen Verlauf und das Ende, das die Lektionen versprechen,
// dazu Lektionen, Knöpfe, Diagramme und Fragen.
// Aufruf: node low-g/src/pruefen.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = require('./js/05-rechnen.js'), { D2, ST1, ST2, DEF } = R;
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; if (bad < 40) console.log('FEHLER', n, i === undefined ? '' : i); } }
const nah = (n, v, z, t) => check(n + ' ' + z, Math.abs(v - z) <= t, v);
const HE = ['r44', 'h145'], WEGE = ['push', 'climb', 'gust', 'coll'], REAK = ['none', 'left', 'full', 'aft'];

// Trimm: Geradeausflug mit 1 g, alle Momente heben sich auf
for (const heli of HE) for (let kt = 50; kt <= 120; kt += 10) for (const stab of ['old', 'new']) { const e = R.trimm(Object.assign({}, DEF, { heli, kt, stab })); check('Trimm ' + heli + kt + stab, Math.max(...e.res.map(Math.abs)) < 1e-6 && Math.abs(e.s0.th) < 0.25, e.res); }
// Steuerwirkung: halbstarr verschwindet sie bei 0 g, gelenklos bleibt gut die Hälfte
nah('R44 bei 0 g ohne Steuerwirkung', R.wirkung('r44', 0), 0, 1e-9); check('H145 behält bei 0 g einen guten Teil', R.wirkung('h145', 0) / R.wirkung('h145', 1) > 0.5);

const KU = R.CHAN, memo = new Map();
const lauf = (o, ende) => {
  o = Object.assign({}, DEF, { amp: o.kind === 'gust' ? 30 : 8 }, o); const n = JSON.stringify(o); let f = memo.get(n); if (!f) {
    f = R.flight(o); memo.set(n, f); let g = true, s = true; for (const k of KU) for (let i = 0; i < f.T.length; i++) if (!isFinite(f[k][i])) g = false;
    for (let i = 1; i < f.T.length; i++) if (Math.abs(f.th[i] - f.th[i - 1]) > 0.12 || Math.abs(f.ph[i] - f.ph[i - 1]) > 0.2 || Math.abs(f.h[i] - f.h[i - 1]) > 2 || Math.abs(f.x[i] - f.x[i - 1]) > 2) s = false;
    check('Zahlen ' + n, g && [f.gMin, f.gMax, f.phm, f.tem, f.loss].every(isFinite)); check('stetig ' + n, s); check('Ende bekannt ' + n, ['ok', 'bump', 'boom', 'ground', 'upset'].includes(f.end), f.end); check('Wippwinkel ' + n, f.end === 'bump' ? f.tem >= ST2 : o.heli === 'h145' || f.tem < ST2 + 0.3, f.tem);
  }
  if (ende) check('Ende ' + n + ' erwartet ' + ende, ende.split('|').includes(f.end), f.end); return f;
};
for (const heli of HE) for (const kind of WEGE) for (const kt of [50, 65, 80, 100, 120]) for (const react of REAK) for (const amp of kind === 'gust' ? [10, 25, 40] : [3, 6, 10]) { if (kind === 'coll' && react !== 'none') continue; lauf({ heli, kind, kt, react, amp }); }
{ const f = lauf({ kind: 'push' }, 'upset'); check('Drücken entlastet', f.gMin < 0.3); check('rollt nach rechts', f.M.on && f.ph[Math.round(f.M.on / f.dt)] > 0); }
for (const kt of [60, 80, 100, 110, 120]) { const a = R.nach({ kind: 'push', kt, amp: 8, stab: 'old' }, 2.5, 'ph') / D2, n = R.nach({ kind: 'push', kt, amp: 8, stab: 'new' }, 2.5, 'ph') / D2; check('altes Leitwerk rollt stärker ' + kt, a > 1.3 * n && n > 5, [a, n]); }
check('schneller rollt es mehr', R.nach({ kind: 'push', kt: 110, amp: 8 }, 2.5, 'ph') > 1.2 * R.nach({ kind: 'push', kt: 60, amp: 8 }, 2.5, 'ph'));
{ const f = lauf({ rot: -1, stab: 'new' }); check('Rotor im Uhrzeigersinn: rollt nach links', f.ph[Math.round((f.M.on || 4) / f.dt)] < 0); }
for (const delay of [0, 0.25, 0.5, 0.75, 1]) { lauf({ react: 'left', delay }, 'bump'); lauf({ react: 'aft', delay }, 'ok'); } for (const delay of [0, 0.25, 0.5]) lauf({ react: 'full', delay }, 'boom');
{ const P = [0, 0.5, 1, 1.5, 2].map(delay => lauf({ react: 'aft', delay }, 'ok')); for (let i = 1; i < P.length; i++) check('später heisst mehr Querneigung und Höhe ' + i, P[i].phm > P[i - 1].phm && P[i].loss > P[i - 1].loss); }
{ const f = lauf({ react: 'aft', delay: 0.5 }), i = Math.round(f.M.re / f.dt), j = Math.round(f.M.load / f.dt); check('erst laden, dann rollen', j > i && f.sa.slice(i, j).every(v => Math.abs(v) < 0.2)); }
{ const g = [60, 70, 90, 110].map(kt => lauf({ kind: 'gust', kt, mass: 850 }).gMin); check('Böe: langsamer ist besser', g.every((v, i) => !i || v < g[i - 1]), g); check('Böe: leicht ist schlechter', lauf({ kind: 'gust', amp: 25, mass: 800 }).gMin < lauf({ kind: 'gust', amp: 25, mass: 1100 }).gMin - 0.1); }
check('Hebel statt Drücken bleibt nahe 1 g', lauf({ kind: 'coll' }, 'ok').gMin > 0.7); { const f = lauf({ heli: 'h145', react: 'left', delay: 0.25 }, 'ok'), i = Math.round((f.M.re + 0.9) / f.dt); check('H145 rollt nach links', f.ph[i] < -8 * D2, f.ph[i] / D2); }

// Lektionen, Knöpfe, Fragen: aus den Quellen gelesen, ohne Bild
const src = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), les = src('60-lektionen.js'), ub = src('65-uebung.js');
const cut = (t, a, b) => t.slice(t.indexOf(a), t.indexOf(b)), ctx = vm.createContext({ Math, ST1, ST2, fmt: n => Math.round(n).toLocaleString('en-US') });
vm.runInContext(cut(les, 'const CV =', 'const lessonItems =') + '\nglobalThis.L = LESSONS;' + cut(ub, 'const pick =', 'const QTYPES') + cut(ub, 'const RULES =', 'const setQ =') + cut(ub, 'const kn =', 'function decide') + '\nglobalThis.U = { RULES, CALC, DQ };', ctx);
const L = ctx.L.filter(l => !l.g), CH = [...src('50-diagramme.js').matchAll(/^ {2}(\w+)\(c\) \{/gm)].map(m => m[1]), LAB = src('42-zeichen.js');
check('Zahl der Lektionen', L.length === 25, L.length); check('Titel einmalig', new Set(L.map(l => l.t)).size === L.length);
const text = (n, t) => { check('kein Gedankenstrich ' + n, !/[—–]/.test(t)); check('nichts undefiniert ' + n, !/undefined|NaN/.test(t)); };
const AUF = ['view', 'kind', 'react', 'stab', 'heli', 'kt', 'amp', 'mass', 'delay', 'rate', 'at', 'play', 'hand', 'tab'], ANS = ['side', 'back', 'head', 'wide', 'pilot'];
const setOk = (n, s) => { check('Hubschrauber ' + n, HE.includes(s.heli || 'r44')); check('Weg ' + n, WEGE.includes(s.kind || 'push')); check('Reaktion ' + n, REAK.includes(s.react || 'none')); check('Ansicht ' + n, ANS.includes(s.view || 'side')); const q = Object.assign({}, s); for (const k of ['view', 'rate', 'from', 'ang', 'force', 'disc', 'path', 'zoom', 'halt', 'item']) delete q[k]; const f = lauf(q); if (Array.isArray(s.from)) check('Merkpunkt ' + n, f.M[s.from[0]] !== undefined, s.from); return f; };
for (const l of L) {
  const n = l.t; text(n, JSON.stringify(l)); const fl = setOk(n, l.set); for (const [c] of l.acts) if (/^at:/.test(c) && c !== 'at:start') check('Sprung ' + n + ' ' + c, fl.M[c.slice(3)] !== undefined); check('Frage ' + n, l.q && l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why); check('Knöpfe ' + n, l.acts.length >= 2 && l.acts.every(a => AUF.includes(a[0].split(':')[0])), l.acts.map(a => a[0]).join(' ')); check('Prüfungstipp ' + n, !!l.x);
  for (const m of l.b.matchAll(/data-ch="(\w+)"/g)) check('Diagramm ' + n, CH.includes(m[1]), m[1]); for (const m of l.b.matchAll(/data-v="(\w+)"/g)) check('Wert ' + n, les.includes(`case '${m[1]}':`), m[1]); for (const x of l.labels) check('Schild ' + n, LAB.includes("'" + x) || LAB.includes(x + ' '), x);
}
for (const [q, a, w, s] of ctx.U.RULES) { check('Regel ' + q, a.length === 4 && new Set(a).size === 4 && !!w); text(q, q + a + w); setOk(q, s); }
for (const f of ctx.U.CALC) { setOk('Rechnen', f().set); for (let i = 0; i < 120; i++) { const q = f(); check('Rechnen ' + q.q, q.a.length === 4 && new Set(q.a).size === 4, q.a.join(' | ')); text(q.q, q.q + q.a + q.why); } }
for (const k in ctx.U.DQ) { const [q, at, m, w, s] = ctx.U.DQ[k], o = Object.assign({}, DEF, { amp: 8 }, s); for (const x of ['view', 'rate', 'from']) delete o[x]; text(k, q + w); setOk(k, s); const fl = Object.values(m).map(a => lauf(Object.assign({}, o, a))), t = at(fl[0]); check('Zeitpunkt ' + k, t > 0 && t < Math.min(...fl.map(f => f.M.re || f.M.end)), t); check('richtig geht gut aus ' + k, fl[0].end === 'ok', fl[0].end);
  fl.slice(1).forEach((f, i) => { check('falsch sieht anders aus ' + k + i, f.end !== 'ok' || f.gMin < fl[0].gMin - 0.3, f.end); const u = Math.abs(R.stateAt(f, t).th - R.stateAt(fl[0], t).th) + Math.abs(R.stateAt(f, t).ph - R.stateAt(fl[0], t).ph); check('Bild springt nicht ' + k + i, u < 6 * D2, u / D2); }); }
console.log(ok + ' Prüfungen in Ordnung, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
