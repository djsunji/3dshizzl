// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Kursmitte, Vollausschlag, Clearance, Gleitweg und falsche Gleitwege, Schnee,
// Überwachung, Störungen, alle Flüge auf stetige Wege, Ablauf der Lektionen, Übungsfragen.
// Aufruf: node ils/src/pruefen.js
const R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : i); } }
const env = o => Object.assign({}, R.ENV0, o), P = (km, az, el) => { const x = R.LOC.x + km * Math.cos(az * R.D2R), z = -km * Math.sin(az * R.D2R); return { x, z, ft: R.THR_FT + Math.hypot(x - R.GS.x, z - R.GS.z) * Math.tan(el * R.D2R) / R.FTK }; };
// Localizer: Mitte, Seiten, Vollausschlag bei 105 m an der Schwelle, linear im Sektor, volle Anzeige bis 35°
for (const n of [2, 6, 12, 20]) for (const km of [3, 8, 20, 40]) {
  const E = env({ n }), q = a => R.rxLoc(E, P(km, a, 3)); check('Mitte ' + n, Math.abs(q(0).ddm) < 1e-6); check('rechts 150 Hz ' + n, q(1).ddm > 0 && q(-1).ddm < 0); check('voll ' + n, Math.abs(q(R.SECT).ddm - R.FS_LOC) < 0.004, q(R.SECT).ddm); check('halb ' + n, Math.abs(q(R.SECT / 2).ddm - R.FS_LOC / 2) < 0.004, q(R.SECT / 2).ddm);
  for (let a = 3; a <= (n > 2 ? 35 : 30); a += 0.25) check('Clearance ' + n + ' ' + a, !q(a).flag && q(a).ddm > 0.155 && q(-a).ddm < -0.155, q(a).ddm);
}
check('Kurssektor unter 6°', 2 * R.SECT < 6); { let f = 0; for (let a = 3; a < 35; a += 0.25) { const q = R.rxLoc(env({ clr: false }), P(13, a, 3)); if (q.flag || q.ddm < 0.155) f++; } check('ohne Clearance falsche Anzeigen', f > 20, f); }
// Gleitweg
const G = (E, el) => R.rxGs(E, P(12, 0, el)); check('3°', Math.abs(R.gsAngle(env({})) - 3) < 1e-6 && Math.abs(G(env({}), 3).ddm) < 0.004, G(env({}), 3).ddm); check('oben 90 Hz', G(env({}), 3.3).ddm > 0 && G(env({}), 2.7).ddm < 0);
check('9° vertauscht', G(env({}), 8.8).ddm > 0 && G(env({}), 9.25).ddm < 0, [G(env({}), 8.8).ddm, G(env({}), 9.25).ddm]); check('15° wieder normal', G(env({}), 14.7).ddm < 0 && G(env({}), 15.4).ddm > 0); check('6° Ausfall', G(env({}), 6).flag);
for (let e = 0.6; e < 2.9; e += 0.1) check('unter 3° kein falscher Gleitweg', G(env({}), e).ddm < 0, e);
for (const th of [2.5, 3.5, 5.5]) check('Winkel aus Höhe ' + th, Math.abs(R.gsAngle(env({ h1: R.GS.lam / (4 * Math.sin(th * R.D2R)) })) - th) < 1e-6);
for (const c of [['I', 10.5, 10], ['II', 7.5, 5], ['III', 6, 2]]) check('Überwachung ' + c[0], R.MON[c[0]].m === c[1] && R.MON[c[0]].tl === c[2]); { let l = 3; for (const s of [0.1, 0.25, 0.5, 1]) { const a = R.gsAngle(env({ snow: s })); check('Schnee steiler', a > l, a); l = a; } } check('50 cm in den Grenzen, 1 m nicht', R.monitor('I', env({ snow: 0.5 })).gs && !R.monitor('I', env({ snow: 1 })).gs);
// Störungen
const mx = (E, ch) => R.bends(E, ch, 0.15, 8, 260).reduce((m, [km, v]) => ({ v: Math.max(m.v, Math.abs(v)), I: m.I || Math.abs(v) > R.uA(R.bendLim('I', km)), III: m.III || Math.abs(v) > R.uA(R.bendLim('III', km)) }), { v: 0 });
const ob = (id, at, s) => mx(env({ ob: { id, ...R.obPos(at, s) } }), at === 'gs' ? 'gs' : 'loc'), j = ob('b747', 'loc', 0.65); check('747 beim Abbiegen: CAT I noch gut, CAT III nicht', !j.I && j.III, j); check('Grösse zählt', ob('c172', 'loc', 0.62).v < ob('a321', 'loc', 0.62).v && ob('a321', 'loc', 0.62).v < ob('b747', 'loc', 0.62).v); check('weg von der Piste', ob('b747', 'loc', 1).v < 0.5); check('am Haltepunkt gut, vor dem Mast nicht', ob('b747', 'gs', 0.2).v < 35 && ob('b747', 'gs', 0.85).v > 75);
check('Bereiche', !R.inArea('gs', 'I', R.obPos('gs', 0.2)) && R.inArea('gs', 'I', R.obPos('gs', 0.85)) && R.inArea('loc', 'I', R.obPos('loc', 0.65)));
// Flüge
function smooth(n, F) { for (let i = 1; i < F.S.length; i++) { const p = F.S[i - 1], q = F.S[i]; check(n + ' Zahl', q.slice(0, 8).every(Number.isFinite), i); check(n + ' Lage', Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.03, i); check(n + ' Höhe', Math.abs(p[2] - q[2]) < 20, i + ' ' + (q[2] - p[2])); check(n + ' Kurs', Math.abs(R.w180(p[3] - q[3])) < 1.6, i); check(n + ' über Boden', q[2] >= R.THR_FT - 0.01); } }
for (const m of ['ils', 'above', 'level', 'arc', 'back']) smooth(m, R.fly(m, { env: env({ back: 0.6 }) }));
{ const F = R.fly('ils', { env: env({}) }), e = R.at(F, F.P.td); check('Reihenfolge', F.P.loc < F.P.gs && F.P.gs < F.P.dh && F.P.dh < F.P.td && F.P.ga === undefined, JSON.stringify(F.P)); check('auf der Mittellinie', Math.abs(e.z) < 0.003, e.z); check('Aufsetzzone', e.nm < 0 && e.nm > -0.6, e.nm); }
{ const F = R.fly('above', { env: env({}) }), pm = Math.max(...F.S.map(s => s[5])); check('falscher Gleitweg', F.P.cap < F.P.up && F.P.up < F.P.shk && F.P.shk < F.P.ga); check('Nase hoch', pm > 20 && pm < 28, pm); const D = R.fly('above', { env: env({}), disc: true }); check('rechtzeitig durchgestartet', D.P.ga !== undefined && D.P.cap === undefined); }
for (const c of ['I', 'II', 'III']) { const F = R.fly('ils', { env: env({}), nm: 6, fault: 'loc', shift: 12, cat: c }); smooth('Fehler ' + c, F); check('Abschaltung ' + c, Math.abs(F.P.off - F.P.fault - R.MON[c].tl) <= 0.25 && F.P.ga > F.P.off, JSON.stringify(F.P)); }
{ const F = R.fly('ils', { env: env({}), nm: 5, ob: 'b747', at: 'gs', s: 0.85 }); smooth('Gleitweg gestört', F); check('Durchstart', F.P.ga !== undefined); const N = R.fly('ils', { env: env({}), nm: 3 }), D = R.fly('ils', { env: env({}), nm: 3, ob: 'b747', at: 'dep', mv: true, t0: N.P.dh - 11 }); let m = 0; for (let t = 0; t < D.P.td; t += 0.25) { const a = R.at(D, t); m = Math.max(m, Math.abs(R.rxLoc(a.E, a).dots)); } check('Start über den Localizer', m > 0.4 && m < 0.9, m); }
check('Fragen', R.QBANK.length >= 28 && R.QBANK.every(q => q.length === 4 && q[2].length === 4 && new Set(q[2]).size === 4));
{ const r = R.rng(5); let l = null; for (let i = 0; i < 500; i++) { const q = R.makeQuestion(r, null, l), b = R.QBANK.find(x => x[1] === q.q); check('Antworten', q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0, JSON.stringify(q)); if (b) check('richtige Antwort', q.a[q.c] === b[2][0]); check('keine Wiederholung', q.q !== l); l = q.q; } }
console.log(ok + ' Prüfungen gut, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
