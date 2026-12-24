// Prüft den Rechenkern: Beispiele aus der Anleitung des CRP-5, Skalen gegen Formeln, Windseite, Fragen. Aufruf: node flight-computer/src/pruefen.js
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'js', '05-rechnen.js'), 'utf8');
const K = new Function(src + '\nreturn { A, digits, w180, w360, WIN, TASKS, TASK, TG, MK, defs, okTask, makeQuestion, rng, thTas, thAlt, thMach, tas0, tasC, tasX, densAlt, trueAlt, snd, forTrack, atDot, windOf, multi, conv, sind, ans, sig, isaC, compDiv, SGk, SGl, LBK };')();
let n = 0, bad = 0; const near = (a, b, t, w) => { n++; if (!(Math.abs(a - b) <= t)) { bad++; if (bad < 30) console.log('FEHLER', w, a, 'statt', b); } }, ok = (c, w) => { n++; if (!c) { bad++; if (bad < 30) console.log('FEHLER', w); } };
const val = (id, v) => K.TASK[id].val(v), val2 = (id, v) => K.TASK[id].val2(v);
// Anleitung CRP-5 (Pooleys)
near(val('time', { d: 124, gs: 178 }), 41.8, 0.1, 'Zeit'); near(val('gs', { d: 138, t: 68 }), 122, 0.5, 'GS'); near(val('conv', { x: 2650, a: 'km', b: 'nm' }), 1430, 3, 'km'); near(val('conv', { x: 2650, a: 'km', b: 'sm' }), 1645, 8, 'st m');
near(val('conv', { x: 25200, a: 'l', b: 'ig' }), 5540, 10, 'imp gal'); near(val('conv', { x: 25200, a: 'l', b: 'usg' }), 6650, 10, 'US gal'); near(val('conv', { x: 4290, a: 'lb', b: 'kg' }), 1945, 8, 'kg'); near(val('conv', { x: 4727, a: 'm', b: 'ft' }), 15500, 15, 'ft');
near(val('mass', { x: 708, a: 'ig', sg: 0.74, b: 'kg' }), 2380, 6, 'Masse kg'); near(val('mass', { x: 708, a: 'ig', sg: 0.74, b: 'lb' }), 5250, 10, 'Masse lb');
near(val('tas', { cas: 170, pa: 18000, c: -30 }), 220, 1.5, 'TAS'); near(K.tas0(280, 35000, -47), 500, 13, 'TAS vor Korrektur'); near(val('tas', { cas: 280, pa: 35000, c: -47 }), 480, 6, 'TAS korrigiert'); near(val('mach', { M: 0.82, c: -45 }), 482, 1, 'Mach'); near(K.snd(-45), 588, 1, 'Schall');
near(val('true', { h: 20000, c: -35 }), 19200, 60, 'True'); near(val('true', { h: 20000, c: -10 }), 21200, 60, 'True warm'); near(val('da', { pa: 5000, c: 30 }), 8000, 250, 'DA'); near(val('da', { pa: 5000, c: 5 }), 5000, 60, 'DA ISA');
{ const v = { trk: 36, tas: 170, wd: 83, ws: 35 }; near(val('hdg', v), 45, 0.8, 'HDG'); near(val2('hdg', v), 144, 1, 'GS'); } { const v = { hdg: 227, tas: 420, dr: 7, gs: 385 }; near(val('wind', v), 177, 1.5, 'W'); near(val2('wind', v), 60, 1.5, 'V'); }
{ const v = { h1: 195, d1: 6, h2: 278, d2: -4, tas: 220 }; near(val('multi', v), 66, 3, 'multi W'); near(val2('multi', v), 32, 3, 'multi V'); } { const v = { rw: 190, wd: 150, ws: 25 }; near(val('xw', v), 17, 1, 'XW'); near(val2('xw', v), 20, 1, 'HW'); }
// Skalen: die abgelesene Marke muss auf beiden Ringen zum gerechneten Wert passen
const num = s => +String(s).replace(/,/g, '').replace('−', '-').replace(/[^0-9.\-]/g, '');
const rnd = K.rng(77);
for (let k = 0; k < 6000; k++) {
  const q = K.makeQuestion(rnd), t = K.TASK[q.id]; ok(q.a.length === 4 && new Set(q.a).size === 4 && q.a[q.c] === K.ans(q.id, q.v), 'Antworten ' + q.q); ok(!/NaN|undefined|Infinity/.test(JSON.stringify(q)), 'Text ' + JSON.stringify(q)); ok(K.okTask(q.id, q.v), 'Aufgabe ' + q.q);
  if (t.wind) { const st = t.steps(q.v), z = st[st.length - 1]; if (q.id === 'hdg') { const r = K.atDot(z.th, z.s, z.dot); near(r.gs, t.val2(q.v), 0.01, 'GS am Punkt'); near(K.w180(z.th + r.drift - q.v.trk), 0, 0.01, 'Kurs am Punkt'); const a = K.windOf(z.th, z.s, q.v.trk, r.gs); near(a.ws, q.v.ws, 0.01, 'zurück'); }
    if (q.id === 'wind') { const r = K.atDot(q.v.hdg, q.v.tas, z.dot); near(r.drift, q.v.dr, 0.01, 'Drift'); near(r.gs, q.v.gs, 0.01, 'GS'); near(K.atDot(z.th, z.s, z.dot).x, 0, 0.01, 'unter der Mitte'); }
    if (q.id === 'multi') { near(K.atDot(q.v.h1, q.v.tas, z.dot).drift, q.v.d1, 0.01, 'Linie 1'); near(K.atDot(q.v.h2, q.v.tas, z.dot).drift, q.v.d2, 0.01, 'Linie 2'); } if (q.id === 'xw') near(Math.abs(K.atDot(z.th, 0, z.dot).x), t.val(q.v), 0.01, 'quer'); continue; }
  for (const s of t.steps(q.v)) for (const m of s.m) {
    if (m.w) { const w = K.WIN[m.w]; if (m.w === 'as' || m.w === 'alt') near(K.w180(m.a - w.disc(q.v.c) - s.th), 0, 0.02, 'Fenster ' + m.w); if (m.w === 'da') near(K.w180(m.a - w.fix(K.densAlt(q.v.pa, q.v.c))), 0, 0.02, 'DA-Fenster'); if (m.w === 'mach') near(K.w180(m.a - 290 - s.th), 0, 0.02, 'Mach-Fenster'); continue; }
    if (/mark|sp\./.test(m.o) === false) near(K.w180(K.A(num(m.o)) - m.a), 0, 0.85, 'aussen ' + m.o + ' ' + q.q); near(K.w180(K.A(num(m.i)) + s.th - m.a), 0, 0.85, 'innen ' + m.i + ' ' + q.q);
  }
}
let mx = 0, wo = ''; for (let pa = 0; pa <= 40000; pa += 5000) for (let cas = 200; cas <= 320; cas += 20) for (const d of [-10, 0, 10]) { const c = K.isaC(pa) + d, x = K.tasX(cas, pa, c); if (x > 520 || K.tas0(cas, pa, c) < 300) continue; const e = Math.abs(K.tasC(cas, pa, c) / x - 1) * 100; if (e > mx) { mx = e; wo = [cas, pa, c.toFixed(0)].join(' '); } }
console.log('Kompressibilität: Rechner gegen genaue Formel höchstens', mx.toFixed(1), '% (' + wo + ')'); ok(mx < 3.5, 'Kompressibilität');
console.log(n, 'Prüfungen,', bad, 'Fehler'); process.exit(bad ? 1 : 0);
