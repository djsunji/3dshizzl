// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Abdeckung und Fehlergrenzen des PAR, Mindesthöhen, Kälte, alle Flüge auf
// stetige Wege und richtiges Ende, Sprechpausen, die beiden Spiele und die Übungsfragen.
// Aufruf: node radar-vectors/src/pruefen.js
const R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : i); } }
const near = (a, b, e) => Math.abs(a - b) <= e;
// Zahlen
check('Höhe je NM', near(R.FTNM, 318, 1)); check('Fehler nah', R.errAz(1) === 9 && R.errEl(1) === 6); check('Fehler fern', near(R.errAz(10), 60, 1e-9) && near(R.errEl(10), 40, 1e-9));
const pol = (km, az, el) => ({ x: R.PAR.x + km * Math.cos(az * R.D2R), z: R.PAR.z - km * Math.sin(az * R.D2R), ft: R.THR_FT + km * Math.tan(el * R.D2R) / R.FTK });
for (const [d, a, e, w] of [[10, 0, 3, 1], [16.6, 9.9, 5.9, 1], [16.8, 0, 3, 0], [10, 10.2, 3, 0], [10, -10.2, 3, 0], [10, 0, 6.2, 0], [10, 0, 0, 1]]) check('PAR-Raum ' + [d, a, e], R.inPar(pol(d, a, e)) === !!w);
for (const t of [-5, -15, -25, -35]) { check('4 % je 10 °C ' + t, near(R.coldK(t - 10) - R.coldK(t), 0.04, 1e-9)); check('Kälte: wahre Höhe tiefer ' + t, R.trueFt(4000, t) < 4000 && near(R.trueFt(R.THR_FT, t), R.THR_FT, 1e-6)); check('Korrektur reicht ' + t, R.trueFt(R.coldAdd(3500, t), t) >= 3499.9); } check('warm: keine Korrektur', R.coldK(20) === 0);
// Flüge: nur Zahlen, keine Sprünge, Texte ohne Lücken
const MAXS = 0.02 * 5;
function flug(n, o) {
  const F = R.fly(o); for (let i = 0; i < F.S.length; i++) { const q = F.S[i]; check(n + ' Zahl', q.slice(0, 8).every(Number.isFinite), i); if (i) { const p = F.S[i - 1]; check(n + ' Weg', Math.hypot(p[0] - q[0], p[1] - q[1]) < MAXS, i); check(n + ' Höhe', Math.abs(p[2] - q[2]) < 20, [i, p[2], q[2]]); check(n + ' Kurs', Math.abs(((q[3] - p[3] + 540) % 360) - 180) < 2, i); } }
  for (const e of F.EV) check(n + ' Text', typeof e.b === 'string' && !/undefined|NaN/.test(e.b), e.b); return F;
}
const gap = (F, t0, t1) => { const T = F.EV.filter(e => e.s === 'Controller' && e.t >= t0 && e.t <= t1).map(e => e.t); let g = 0; for (let i = 1; i < T.length; i++) g = Math.max(g, T[i] - T[i - 1]); return g; };
let last = -1; for (const ang of [20, 30, 45, 60, 90]) { const F = flug('Winkel ' + ang, { mode: 'vec', ang, D: 12, alt: 4000 }); check('Überschiessen wächst ' + ang, F.s.over >= last - 8, [F.s.over, last]); check('bis 45° kaum Überschiessen ' + ang, ang > 45 || F.s.over < 60, F.s.over); check('grosser Winkel überschiesst ' + ang, ang < 90 || F.s.over > 800, F.s.over); check('landet ' + ang, F.P.dh !== undefined && F.P.ga === undefined); last = F.s.over; }
{ const g = flug('4000/12', { mode: 'vec', ang: 30, D: 12, alt: 4000 }), h = flug('6000/10', { mode: 'vec', ang: 30, D: 10, alt: 6000 }), k = flug('4000/5', { mode: 'vec', ang: 30, D: 5, alt: 4000 }); check('von unten', g.s.lvl > 1 && g.P.high === undefined, g.s.lvl); check('zu hoch', h.P.high !== undefined); check('zu nah', k.P.ga !== undefined); }
for (const say of [true, false]) { const F = flug('quer ' + say, { mode: 'thru', ang: 35, D: 14, alt: 4000, say }); check('quer: kommt zurück und fängt ein', F.P.est !== undefined && F.P.gp > F.P.est && Math.max(...F.S.map(q => q[1])) > 1, F.P); check('quer: Ansage', F.EV.some(e => /spacing/.test(e.b)) === say || !say); }
for (const cold of [false, true]) for (const corr of [false, true]) { const F = flug('Sinken ' + [cold, corr], { mode: 'desc', cold, corr }); let m = 1e9; for (const q of F.S) m = Math.min(m, q[2] - R.mvaAt(q[0], q[1]).ft); check('Mindesthöhe ' + [cold, corr], cold && !corr ? m < -50 : m > -5, m); }
{ const a = flug('Drift', { mode: 'drift', wk: 35, wd: 180, corr: false }), b = flug('Drift korrigiert', { mode: 'drift', wk: 35, wd: 180, corr: true }), e = F => F.S[F.S.length - 1][1] - F.S[0][1]; check('Wind versetzt', e(a) < -3 && Math.abs(e(b)) < 1, [e(a), e(b)]); }
for (const end of [2, 1, 0.5]) for (const wk of [0, 12, 20]) { const F = flug('SRA ' + [end, wk], { mode: 'sra', end, wk, wd: 180, y0: 0.25, vis: true, clr: true }), t = F.P.nm4; check('SRA höchstens 5 s Pause ' + [end, wk], gap(F, t, F.P.dh) <= 5.3, gap(F, t, F.P.dh)); check('SRA landet', F.P.ga === undefined && F.P.dh !== undefined); }
for (const wk of [0, 10, 20]) for (const wd of [0, 180, 270]) for (const y0 of [-0.3, 0.25, 0.35]) for (const app of [120, 140, 160]) { const F = flug('PAR ' + [wk, wd, y0, app], { mode: 'par', wk, wd, y0, app, vis: true, clr: true }); check('PAR trifft ' + [wk, wd, y0, app], F.P.dh !== undefined && Math.abs(F.s.dhDev.r) < 25 && Math.abs(F.s.dhDev.v) < 40, F.s.dhDev); check('PAR Pause ' + [wk, wd, y0, app], gap(F, F.P.gp, F.P.dh) <= 5.3, gap(F, F.P.gp, F.P.dh)); }
{ const f = (o, n) => flug(n, { mode: 'par', vis: true, clr: true, ...o }); check('Funk weg', f({ fail: 'radio' }, 'Funk').P.ga !== undefined); check('keine Sicht', f({ vis: false }, 'Sicht').P.ga !== undefined); { const F = f({ clr: false }, 'Freigabe'), q = R.at(F, F.P.ga); check('ohne Freigabe vor 2 NM durchstarten', near(q.nm, 2, 0.25), q.nm); } { const F = f({ fail: 'el' }, 'Höhe'); check('ohne Höhenteil weiter', F.P.ga === undefined && F.EV.some(e => /250/.test(e.b))); } }
// Spiele: einfacher Automat als Lotse
let gut = 0; const G = R.rng(5); for (let n = 0; n < 24; n++) { const s = R.newTalk(G, n % 2 ? 'hard' : 'easy'); let k = 0; while (s.P.dh === undefined && s.P.ga === undefined && k++ < 4000) { s.step ? s.step() : s.tick(); if (s.t - s.lastTalk > 4) { const c = Math.round(R.corrFor(s, s.a.r * 1000 || s.a.r)); if (Math.abs(c) >= 2) R.talk(s, 'h', Math.sign(c) * (Math.abs(c) > 3 ? 5 : Math.abs(c) > 2 ? 3 : 2)); else { const d = s.a.ft - R.pathFt(s.a.nm); R.talk(s, 'v', d > 25 ? 'high' : d < -25 ? 'low' : 'on'); } } } check('Spiel endet', s.P.dh !== undefined || s.P.ga !== undefined, n); if (R.scoreTalk(s).L.every(l => l.length === 3)) gut++; } check('Wertung', gut === 24, gut);
// Fragen
const Q = R.rng(11), seen = new Set(); for (let i = 0; i < 6000; i++) { const q = R.makeQuestion(Q, null, null); check('Frage', q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && q.c < 4 && q.why && !/undefined|NaN/.test(q.q + q.a.join() + q.why), q.q); seen.add(q.q); }
for (const q of R.QBANK || []) check('Bank gesehen', seen.has(q[1]), q[1]); console.log(seen.size, 'verschiedene Fragen');
console.log(bad ? bad + ' FEHLER, ' : '', ok, 'Prüfungen in Ordnung'); process.exit(bad ? 1 : 0);
