// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Leistung, Wind über Wald und Berg, alle Flüge auf stetigen Verlauf und das
// richtige Ende, das Fliegen von Hand, dazu Lektionen, Knöpfe, Schilder und Fragen.
// Aufruf: node confined-areas/src/pruefen.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = require('./js/05-rechnen.js'), { FTM, KTM, G } = R;
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; if (bad < 40) console.log('FEHLER', n, i === undefined ? '' : i); } }
const lies = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8');
const WALD = { pa: 2500, oat: 15, m: 1000, ws: 8 }, BERG = { pa: 5500, oat: 12, m: 1050, ws: 20 }, berg = (k, r) => R.siteK(k, r) !== 'clr';

// Leistung: die beiden veröffentlichten Schwebehöhen des R44 II, dazu die Richtung aller Einflüsse
const isa = ft => R.atmo(ft, 15 - 1.98 * ft / 1000), ceil = f => { let h = 0; while (h < 20000 && f(R.HD.r44, isa(h)) > 1134) h += 50; return h; };
check('R44: Schweben ohne Bodeneffekt 4,500 ft', Math.abs(ceil(R.hogeM) - 4500) < 300, ceil(R.hogeM)); check('R44: Schweben mit Bodeneffekt 8,950 ft', Math.abs(ceil(R.higeM) - 8950) < 500, ceil(R.higeM));
for (const H of [R.HD.r44, R.HD.h125]) for (const t of [-10, 15, 35]) for (const p of [0, 3000, 6000]) { const a = R.atmo(p, t); check('höher trägt weniger', R.hogeM(H, R.atmo(p + 1000, t)) < R.hogeM(H, a)); check('wärmer trägt weniger', R.hogeM(H, R.atmo(p, t + 5)) < R.hogeM(H, a)); check('Bodeneffekt hilft', R.higeM(H, a) > R.hogeM(H, a)); }
for (let w = 5; w < 35; w += 5) check('mehr Wind, steilere Trennlinie ' + w, R.demarc(w + 5) > R.demarc(w));

// Flüge: Zahlen, Stetigkeit, Ende
const END = { recce: { forest: 'ok', summit: 'ok' }, land: { single: 'ok', double: 'ok', vert: 'ok', dummy: 'ok', flat: 'tree', sink: 'hard' }, turn: { tail: 'ok', mast: 'tail', box: 'ok' }, dep: { tower: 'ok', early: 'tree', run: 'ok' }, pin: { steep: 'ok', offset: 'ok', low: 'escape' }, pdep: { level: 'ok', climb: 'ok', dive: 'ok' }, ridge: { along: 'ok', lee: 'escape' } }, zeig = {};
const lauf = (n, F) => {
  let z = true, dp = 0, da = 0, tief = 9; for (let i = 0; i < F.n; i++) { for (const c of R.CHAN) if (!isFinite(F[c][i])) z = false; if (i) { dp = Math.max(dp, Math.hypot(F.s[i] - F.s[i - 1], F.l[i] - F.l[i - 1], F.h[i] - F.h[i - 1])); da = Math.max(da, Math.abs(F.pit[i] - F.pit[i - 1]), Math.abs(F.rol[i] - F.rol[i - 1])); } tief = Math.min(tief, F.h[i] - F.gr(F.s[i], F.l[i])); }
  check(n + ' Zahlen', z); check(n + ' Weg stetig', dp < 60 * F.dt, dp); check(n + ' Lage stetig', da < 0.15, da); check(n + ' über dem Boden', tief > -0.3, tief); check(n + ' Dauer', F.last > 5 && F.last < 131, F.last);
};
for (const k in R.KIND) for (const r of (R.KIND[k].react.length ? R.KIND[k].react : ['norm'])) for (const heli of ['r44', 'h125']) for (const H of berg(k, r) ? [16] : [10, 16, 20, 25]) for (const ws of berg(k, r) ? [10, 20, 30] : [8, 20]) {
  const B = berg(k, r) ? BERG : WALD, F = R.flight(Object.assign({}, B, { kind: k, react: r, heli, H, ws, m: heli === 'r44' ? B.m : 1900 })), n = [k, r, heli, H, ws].join('/'); lauf(n, F); (zeig[k + ' ' + r] = zeig[k + ' ' + r] || new Set()).add(F.end);
  if (heli === 'r44' && H === 16 && ws === (berg(k, r) ? 20 : 8) && END[k]) check(n + ' Ende', !END[k][r] || F.end === END[k][r], F.end); if (['single', 'double', 'vert'].includes(r)) check(n + ' gelandet', F.end === 'ok' && F.off < 3 && F.gapMin > 1.5 && F.heckMin > 1.5, [F.end, F.off, F.gapMin, F.heckMin].join());
}
check('zu schwer: der Steigflug endet', R.flight({ kind: 'dep', react: 'tower', m: 1134, pa: 3000, oat: 30 }).end === 'weak'); check('mit Anlauf geht es', R.flight({ kind: 'dep', react: 'run', m: 1134, pa: 3000, oat: 30 }).end === 'ok');
check('weiter drauf bei 25 kt', R.flight(Object.assign({}, BERG, { kind: 'pin', react: 'press', ws: 25 })).end === 'slope');

// Von Hand: beide Aufgaben sind mit einfachen Steuerbewegungen zu schaffen (Steuer auf -1 bis 1, wie auf der Seite verzögert)
const klemm = x => Math.max(-1, Math.min(1, x));
for (const hand of ['clr', 'peak']) for (const heli of ['r44', 'h125']) for (const ws of hand === 'peak' ? [10, 20, 25] : [8, 15]) {
  const B = hand === 'peak' ? BERG : WALD, Q = R.mkSim(Object.assign({}, B, { kind: hand === 'peak' ? 'pin' : 'land', react: hand === 'peak' ? 'steep' : 'single', heli, ws, m: heli === 'r44' ? B.m : 1900, hand })), s = Q.s, g = Math.tan((hand === 'clr' ? 27 : 18) * Math.PI / 180); let n = 0;
  while (s.t < 150 && s.ph !== 'ground' && !Q.R.end && n++ < 1e5) { const d = -s.s, vz = Math.max(-2, Math.min(9, d * 0.09)), q = Math.min(1, Q.R.dt * 5), zh = Math.max(3, Math.min(hand === 'clr' ? 46 : 42, d * g + 3)); const nah = Math.hypot(s.s, s.l) < 2.5 && Math.hypot(s.us, s.ul) < 0.8, w = nah ? -0.7 : Math.max(-2.6, Math.min(2, (zh - s.h) * 0.5));
    Q.cmd.y += (klemm((vz - s.us) * 0.6 + 0.05 * s.us) - Q.cmd.y) * q; Q.cmd.x += (klemm(-s.l * 0.08 - s.ul * 0.5) - Q.cmd.x) * q; Q.cmd.z = klemm(w / 3); Q.step(); }
  check(`Hand: ${hand} ${heli} ${ws} kt`, s.ph === 'ground' && !(Q.R.end && Q.R.end !== 'ok') && Q.R.off < 5 && Q.R.vT < 1.5, [s.t.toFixed(0), s.ph, Q.R.end, Q.R.off, Q.R.vT, s.s.toFixed(1), s.h.toFixed(1)].join());
}

// Lektionen und Fragen
const les = lies('60-lektionen.js'), ueb = lies('65-uebung.js'), zei = lies('40-zeichen.js'), dia = lies('50-diagramme.js');
const LESSONS = vm.runInNewContext('(() => {' + les.slice(0, les.indexOf('const lessonItems')) + '; return LESSONS; })()'), items = LESSONS.filter(l => !l.g);
const SCHILD = [...zei.matchAll(/label\('([^']+)'/g)].map(m => m[1]), WERT = [...les.matchAll(/case '(\w+)'/g)].map(m => m[1]), VIEW = ['over', 'side', 'back', 'top', 'ground', 'pilot'], REA = k => R.KIND[k] ? R.KIND[k].react : [];
check('26 Lektionen', items.length === 26, items.length);
const flug = s => R.flight(Object.assign({}, berg(s.kind, s.react) ? BERG : WALD, { H: 16, heli: 'r44' }, Object.fromEntries(['kind', 'react', 'heli', 'm', 'pa', 'oat', 'ws', 'H'].filter(k => s[k] !== undefined).map(k => [k, s[k]]))));
const zeit = (F, f) => { if (f === undefined) return 0; if (typeof f === 'number') return f; if (f[0] === 's') { const i = F.s.findIndex(x => x >= f[1]); return i < 0 ? NaN : F.T[i]; } const p = f[0][0] === '@' ? F.ev[f[0].slice(1)] : F['t' + f[0]]; return p === null || p === undefined ? NaN : p + f[1]; };
const satz = (n, s) => { check(n + ' Art', !!R.KIND[s.kind], s.kind); if (s.react) check(n + ' Ablauf', REA(s.kind).includes(s.react), s.react); if (s.view) check(n + ' Ansicht', VIEW.includes(s.view), s.view); const F = flug(s), t = zeit(F, s.from); check(n + ' Startpunkt', isFinite(t) && t < F.last, s.from); };
items.forEach((l, i) => {
  const n = 'Lektion ' + (i + 1), txt = l.b; check(n + ' Text', l.t && l.s && l.b && l.x && txt.startsWith('<p>')); check(n + ' Frage', l.q.a.length === 4 && l.q.c === 0 && l.q.why && new Set(l.q.a).size === 4); satz(n, l.set);
  check(n + ' höchstens fünf Schilder', l.labels.length <= 5); for (const s of l.labels) check(n + ' Schild ' + s, SCHILD.includes(s), s); check(n + ' Knöpfe', l.acts.length >= 2);
  for (const [c] of l.acts) { const k = c.slice(0, c.indexOf(':')), v = c.slice(c.indexOf(':') + 1); check(n + ' Knopf ' + c, /^(view|react|go|heli|m|air|oat|H|ws|wind|wires)$/.test(k)); if (k === 'react') check(n + ' ' + c, REA(l.set.kind).includes(v)); if (k === 'view') check(n + ' ' + c, VIEW.includes(v)); if (k === 'go') check(n + ' ' + c, REA(v.split(',')[0]).includes(v.split(',')[1])); if (k === 'heli') check(n + ' ' + c, !!R.HD[v]); }
  for (const m of txt.matchAll(/data-v="(\w+)"/g)) check(n + ' Wert ' + m[1], WERT.includes(m[1])); for (const m of txt.matchAll(/data-ch="(\w+)"/g)) check(n + ' Diagramm ' + m[1], new RegExp('\\n  ' + m[1] + '\\(c').test(dia)); for (const t of ['b', 'li', 'ul', 'p', 'table']) check(n + ' HTML ' + t, txt.split('<' + t + '>').length + txt.split('<' + t + ' ').length - 1 === txt.split('</' + t + '>').length, t);
});
const RULES = vm.runInNewContext(ueb.slice(ueb.indexOf('const RULES'), ueb.indexOf('const CALC')) + ';RULES', {}), DQ = vm.runInNewContext(ueb.slice(ueb.indexOf('const DQ'), ueb.indexOf('const setQ')) + ';DQ', {});
RULES.forEach(([q, a, why, set]) => { check('Regel ' + q, a.length === 4 && new Set(a).size === 4 && why.length > 20); satz('Regel ' + q, set); });
DQ.forEach(d => { const n = 'Entscheiden ' + d.q.slice(0, 40); check(n, d.a.length === 4 && new Set(d.a).size === 4 && d.why.length > 20); satz(n, d.set); const F = flug(d.set), t = zeit(F, d.at), t0 = zeit(F, d.set.from); check(n + ' Halt', isFinite(t) && t < F.last && t > t0 + 0.5 && t < t0 + 30, [t0, t].join()); });
const ctx = vm.createContext({ Math, Object, String }); vm.runInContext("const DEG = Math.PI / 180, fmt = x => Math.round(x).toLocaleString('en-US'), z10 = n => fmt(Math.round(n / 10) * 10), pick = a => a[(Math.random() * a.length) | 0];" + ueb.slice(ueb.indexOf('const CALC'), ueb.indexOf('const DQ')) + ';this.CALC = CALC;', ctx);
ctx.CALC.forEach((f, i) => { for (let k = 0; k < 200; k++) { const q = f(); check('Rechnen ' + i, new Set(q.a).size === 4, q.a.join(' | ')); } satz('Rechnen ' + i, f().set); });
const html = path.join(__dirname, '..', 'index.html'); if (fs.existsSync(html)) check('index.html ist gebaut', fs.readFileSync(html, 'utf8').includes('Confined Areas &amp; Pinnacles'));
if (process.argv.includes('-v')) for (const k in zeig) console.log(k, [...zeig[k]].join(' '));
console.log(bad ? bad + ' Fehler, ' : 'Alles in Ordnung: ', ok + ' Prüfungen bestanden'); process.exit(bad ? 1 : 0);
