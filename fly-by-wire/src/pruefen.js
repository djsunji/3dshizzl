#!/usr/bin/env node
// Prüft die Rechnungen des Modells Fly-by-Wire (ohne Browser). Aufruf: node fly-by-wire/src/pruefen.js
const M = require('./js/05-rechnen.js'), fs = require('fs'), path = require('path');
const D = M.RD; let ok = 0, bad = 0;
const t = (n, c, v) => { if (c) ok++; else { bad++; console.log('✗ ' + n + (v !== undefined ? '  (' + v + ')' : '')); } };
// Flug mit Eingabe f(t) über T Sekunden; merkt sich die Extremwerte
function fly(o, f, T) {
  const s = M.newPlane(Object.assign({ law: 'normal', kt: 250, ft: 10000 }, o)); s.act = M.surfOf({}); if (o.elev !== undefined) { s.elev = o.elev; s.runway = true; }
  const x = { s, nMax: -9, nMin: 9, aMax: -9, thMax: -9, thMin: 9, phMax: 0, ktMax: 0, ktMin: 999, pMax: 0, sw: false, hs: false, fl: false, laws: new Set() };
  for (let i = 0; i < T * 120; i++) {
    const u = f(s.t, s); s.ped = u.ped || 0; M.step(s, u, 1 / 120); if (s.ground) continue;
    x.nMax = Math.max(x.nMax, s.n); x.nMin = Math.min(x.nMin, s.n); x.aMax = Math.max(x.aMax, s.a / D); x.thMax = Math.max(x.thMax, s.th / D); x.thMin = Math.min(x.thMin, s.th / D);
    x.phMax = Math.max(x.phMax, Math.abs(s.ph) / D); x.ktMax = Math.max(x.ktMax, s.kt); x.ktMin = Math.min(x.ktMin, s.kt); x.pMax = Math.max(x.pMax, Math.abs(s.p) / D); x.sw = x.sw || s.sw; x.hs = x.hs || s.hsOn; x.fl = x.fl || !!s.flare; x.laws.add(s.L);
  }
  return x;
}
const hold = (y, x) => t0 => ({ y: t0 > 1 ? y : 0, x: t0 > 1 ? x || 0 : 0 }), free = () => ({});
let r;
// Geradeausflug: ohne Eingabe bleibt die Bahn in jedem Gesetz ruhig
for (const law of ['normal', 'alt', 'direct', 'mech']) for (const kt of [200, 250, 300]) { r = fly({ law, kt }, free, 8); t(`Geradeaus ${law} ${kt} kt: Höhe`, Math.abs(r.s.pos[1] - 3048) < 25, r.s.pos[1] - 3048); t(`Geradeaus ${law} ${kt} kt: 1 g`, r.nMax < 1.06 && r.nMin > 0.94); }
// Normal law: Lastvielfaches, Längsneigung
for (const kt of [280, 300, 320, 340]) { r = fly({ kt }, hold(1), 9); t(`Ziehen ${kt} kt: höchstens 2.5 g`, r.nMax < 2.62 && r.nMax > 2.1, r.nMax); t(`Ziehen ${kt} kt: höchstens 30°`, r.thMax < 31.5 && r.thMax > 27, r.thMax); }
for (const kt of [250, 300]) { r = fly({ kt }, hold(-1), 9); t(`Drücken ${kt} kt: mindestens −1 g`, r.nMin > -1.12, r.nMin); t(`Drücken ${kt} kt: höchstens 15° tief`, r.thMin > -16.5 && r.thMin < -13, r.thMin); }
r = fly({ kt: 190, conf: 2 }, hold(1), 8); t('Klappen: höchstens 2 g', r.nMax < 2.12, r.nMax); r = fly({ kt: 190, conf: 2 }, hold(-1), 5); t('Klappen: mindestens 0 g', r.nMin > -0.12, r.nMin);
r = fly({}, t0 => ({ y: t0 > 1 && t0 < 4 ? 0.3 : 0 }), 6); const g0 = r.s.gam; M.run(r.s, {}, 6); t('Losgelassen: die Bahn bleibt', Math.abs(r.s.gam - g0) < 1.2 * D && g0 > 3 * D, (r.s.gam - g0) / D);
// Normal law: Rollen
r = fly({}, hold(0, 1), 12); t('Rollen: 67°', r.phMax > 64.5 && r.phMax < 69, r.phMax); t('Rollen: höchstens 15°/s', r.pMax < 16.5 && r.pMax > 13, r.pMax);
M.run(r.s, {}, 14); t('Losgelassen: zurück auf 33°', Math.abs(r.s.ph / D - 33) < 2, r.s.ph / D);
r = fly({}, t0 => ({ x: t0 > 1 && t0 < 2.8 ? 1 : 0 }), 5); const p0 = r.s.ph / D; M.run(r.s, {}, 6); t('Unter 33° bleibt die Querlage', p0 > 15 && p0 < 33 && Math.abs(r.s.ph / D - p0) < 2, p0 + ' → ' + r.s.ph / D);
// Hoher Anstellwinkel
r = fly({ kt: 196, thr: 'idle', afloor: false }, t0 => ({ y: Math.min(1, t0 / 5) }), 22); t('Normal: kein Überziehen', r.aMax < 12.2 && r.aMax > 10.3, r.aMax); t('Normal: keine Stall-Warnung', !r.sw);
{ const w = r.s; M.run(w, { x: 1, y: 1 }, 8); t('High AoA: Querlage höchstens 45°', w.ph / D < 47.5, w.ph / D); }
r = fly({ kt: 185, thr: 'idle', afloor: false }, free, 40); t('Hände weg: α bleibt bei α prot', Math.abs(r.s.a / D - 8.5) < 0.8, r.s.a / D);
r = fly({ kt: 192, thr: 'idle' }, t0 => ({ y: Math.min(1, t0 / 5) }), 16); t('Alpha floor löst aus', r.s.afloor); t('Alpha floor gibt TOGA', r.s.thr > 0.97 * M.thrMax(r.s));
r = fly({ kt: 192, thr: 'idle', law: 'alt' }, t0 => ({ y: Math.min(1, t0 / 5) }), 16); t('Alternate: kein Alpha floor', !r.s.afloor); t('Alternate: Stall-Warnung', r.sw); t('Alternate: überzieht', r.aMax > 14, r.aMax);
r = fly({ kt: 183, thr: 'idle', law: 'alt' }, free, 25); t('Low speed stability senkt die Nase', r.s.th < 8 * D && !r.s.stall, r.s.th / D);
// Hohe Fahrt
r = fly({ kt: 335, gam: -8, thr: 'man' }, hold(-1), 22); t('High speed protection greift', r.hs); t('High speed protection: Fahrt begrenzt', r.ktMax < 376, r.ktMax);
r = fly({ kt: 335, gam: -8, thr: 'man' }, free, 40); t('Hände weg: zurück gegen VMO', r.s.kt < 356, r.s.kt);
r = fly({ kt: 356, gam: -6, thr: 'man' }, hold(0, 1), 8); t('High speed: Querlage höchstens 40°', r.phMax < 42.5 && r.phMax > 38, r.phMax); M.run(r.s, {}, 5); t('High speed: Flügel gehen waagrecht', !r.s.hsOn || Math.abs(r.s.ph) < 6 * D, r.s.ph / D);
r = fly({ kt: 345, gam: -8, thr: 'man', law: 'alt' }, free, 16); t('High speed stability hebt die Nase', r.s.th > -3 * D, r.s.th / D);
// Alternate und Direct
r = fly({ kt: 320, law: 'alt' }, hold(1), 4); t('Alternate: Lastgrenze bleibt', r.nMax < 2.65, r.nMax); r = fly({ kt: 300, law: 'alt' }, hold(1), 12); t('Alternate: keine Pitch-Grenze', r.thMax > 35, r.thMax);
r = fly({ law: 'alt' }, hold(0, 1), 5); t('Alternate: rollt über 67°', r.phMax > 75, r.phMax); t('Alternate: rollt schneller als 15°/s', r.pMax > 20, r.pMax);
r = fly({ kt: 320, law: 'direct' }, hold(1), 4); t('Direct: mehr als 2.5 g', r.nMax > 3, r.nMax);
{ const s = fly({ law: 'direct' }, free, 1).s, ih = s.ih; M.run(s, { y: 0.2 }, 4); t('Direct: kein Autotrim', s.ih === ih); M.run(s, { trim: 1 }, 2); t('Direct: Trimmrad wirkt', s.ih > ih + 0.5); }
{ const s = fly({}, free, 1).s, ih = s.ih; M.run(s, { trim: 1 }, 2); t('Normal: Trimmrad im Modell ohne Wirkung', Math.abs(s.ih - ih) < 0.3); }
{ const s = M.newPlane({ law: 'alt', kt: 170, conf: 2 }); t('Alternate, Fahrwerk oben', M.lawNow(s) === 'alt'); s.gear = true; t('Alternate, Fahrwerk unten = Direct', M.lawNow(s) === 'direct'); s.law = 'normal'; t('Normal bleibt mit Fahrwerk', M.lawNow(s) === 'normal'); s.law = 'altnp'; s.abnDone = true; t('Nach Abnormal nicht Direct', M.lawNow(s) === 'altnp'); }
// Mechanical backup
r = fly({ law: 'mech' }, hold(1, 1), 5); t('Mechanical: Knüppel ohne Wirkung', Math.abs(r.s.ph) < D && Math.abs(r.nMax - 1) < 0.03, r.s.ph / D);
r = fly({ law: 'mech' }, t0 => ({ trim: t0 > 1 && t0 < 3 ? 1 : 0 }), 6); t('Mechanical: Trimmrad hebt die Nase', r.s.th > 6 * D, r.s.th / D); r = fly({ law: 'mech' }, t0 => ({ ped: t0 > 1 && t0 < 4.5 ? 0.8 : 0 }), 5); t('Mechanical: rechtes Pedal rollt nach rechts', r.s.ph > 15 * D, r.s.ph / D);
// Abnormal attitude law
r = fly({ kt: 230, bank: 138, pitch: -6 }, t0 => ({ x: t0 > 1 && t0 < 5.8 ? -1 : 0, y: t0 > 6.5 && t0 < 12 ? 0.45 : 0 }), 18); t('Abnormal attitude law greift', r.laws.has('abn')); t('Danach Alternate ohne Stabilitäten', r.s.law === 'altnp' && r.s.L === 'altnp', r.s.L); t('Aufgerichtet', Math.abs(r.s.ph) < 30 * D && r.s.th > -15 * D, r.s.ph / D);
// Landung: Flare mode
const land = f => { const s = M.newPlane({ law: 'normal', kt: 138, ft: 262, conf: 5, gear: true, gam: -3 }); s.elev = 3.82; s.runway = true; s.act = M.surfOf({}); let fl = false, thF = 0; for (let i = 0; i < 60 * 120 && !s.ground; i++) { const h = (s.pos[1] - s.elev) / M.FT; M.step(s, f(h), 1 / 120); if (s.flare && !fl) { fl = true; thF = s.th; t('Flare mode ab 50 ft', h > 45 && h < 51, h); } } return { s, fl, thF }; };
const h0 = land(() => ({})), h1 = land(h => ({ y: h > 36 ? 0 : Math.min(1, (36 - h) / 18) * (h > 8 ? 0.55 : 0.68) }));
t('Hände weg: Nase sinkt im Flare', h0.s.th < h0.thF, h0.s.th / D); t('Hände weg: harte Landung', h0.s.ground && h0.s.td > 600, h0.s.td); t('Mit Abfangen: weicher', h1.s.ground && h1.s.td < 420 && h1.s.td > 40, h1.s.td); t('Mit Abfangen: Nase nicht zu hoch', h1.s.th < 10 * D, h1.s.th / D);
// Ausfälle → Gesetz
const L = (k, law) => { const f = {}; k.split('+').filter(Boolean).forEach(q => { f[q] = true; }); t(`Ausfall ${k || 'keiner'} → ${law}`, M.lawOf(f).law === law, M.lawOf(f).law); };
L('', 'normal'); const all = M.FPARTS.flatMap(g => g[1].map(x => x[0])); all.filter(k => k !== 'EM').forEach(k => L(k, 'normal'));
[['E1+E2', 'alt'], ['S1+S2+S3', 'alt'], ['F1+F2', 'alt'], ['A1+A2', 'alt'], ['I1+I2', 'alt'], ['G+Y', 'alt'], ['EM', 'alt'], ['A1+A2+A3', 'altnp'], ['G+B', 'altnp'], ['I1+I2+I3', 'direct'], ['B+Y', 'normal'], ['E1+E2+S1+S2', 'mech'], ['G+B+Y', 'none'], ['E1+S1', 'normal']].forEach(x => L(...x));
// Fahrten: Reihenfolge
for (const c of [0, 2, 5]) { const v = M.speeds(M.CF[c]); t(`Fahrten CONF ${c}: VLS > Vαprot > Vαmax > VS`, v.vls > v.vprot && v.vprot > v.vmax && v.vmax > v.vs); t(`CONF ${c}: αprot < αfloor < αmax < Stall`, M.CF[c].prot < M.CF[c].floor && M.CF[c].floor < M.CF[c].max && M.CF[c].max < M.CF[c].st); }
t('67° braucht 2.56 g', Math.abs(1 / Math.cos(67 * D) - 2.56) < 0.01);
// Lektionen: Aufbau, Skripte, Fragen
{
  const js = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), S = new Function(js('50-ablauf.js').match(/const SCR = \{[\s\S]*?\n\};/)[0] + ' return SCR;')();
  const LS = new Function(js('60-lektionen.js').match(/const LESSONS = \[[\s\S]*?\n\];/)[0] + ' return LESSONS;')().filter(l => !l.g); t('21 Lektionen', LS.length === 21, LS.length);
  for (const l of LS) {
    t(`${l.t}: vollständig`, l.t && l.s && l.b && l.x && l.q && l.q.why && l.q.a.length === 4 && l.q.a[l.q.c] !== undefined && new Set(l.q.a).size === 4); t(`${l.t}: Skript`, !!S[l.set.run]);
    for (const [c] of l.acts) { const k = c.split(':')[0], v = c.slice(k.length + 1), run = k === 'run' ? v : (v.match(/run=(\w+)/) || [])[1]; t(`${l.t}: Knopf ${c}`, ['run', 'law', 'view', 'tab', 'fail', 'gear', 'slow', 'set'].includes(k) && (!run || !!S[run])); if (k === 'fail') v.split('+').forEach(q => t(`${l.t}: Teil ${q}`, all.includes(q))); }
  }
}
console.log(`${ok} Prüfungen in Ordnung, ${bad} falsch`); process.exit(bad ? 1 : 0);
