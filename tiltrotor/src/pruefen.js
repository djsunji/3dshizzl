// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Kräftegleichgewicht, Korridor, Flügelanteil, Leistung, Blattspitzen,
// alle Umwandlungen auf stetigen Verlauf und das richtige Ende, einen einfachen Handpiloten, dazu Lektionen, Knöpfe und Fragen.
// Aufruf: node tiltrotor/src/pruefen.js
const fs = require('fs'), path = require('path');
const R = require('./js/05-rechnen.js'), { HD, G, KTM, FPM, RAD, vMin, vMax, korr, nacOf, vEq, tilt, comp, heli, tips, twist, TWIST, glide, AUTO, slowOf, wingShare, step, start0, flight, stateAt, FCH } = R;
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; if (bad < 40) console.log('FEHLER', n, i === undefined ? '' : i); } }
const nah = (n, v, z, t) => check(n + ' ' + z, Math.abs(v - z) <= t, v);

// Tiltrotor im stetigen Flug: Kräfte heben sich auf, Winkel liegt im Korridor, Flügel übernimmt
{ let sh = -1; for (let kt = 0; kt <= 275; kt += 5) {
  const nac = nacOf(kt), c = tilt(kt, nac), n = kt + ' kt', b = nac * RAD + c.th, T = c.T / (1 + c.dl);
  nah('senkrecht im Gleichgewicht ' + n, (T * Math.sin(b) + c.L) / c.W, 1, 0.01); nah('waagrecht im Gleichgewicht ' + n, (T * Math.cos(b) - c.D) / c.W, 0, 0.01);
  check('im Korridor ' + n, korr(kt, nac) === 0, nac); check('kein Abriss ' + n, !c.stall); check('Leistung reicht ' + n, !c.lim, c.P); check('Lage massvoll ' + n, Math.abs(c.th) < 12 * RAD, c.th / RAD);
  check('Flügelanteil wächst ' + n, c.share > sh - 0.03, [sh, c.share]); sh = c.share;
} nah('Schweben ohne Flügel', tilt(0, 90).share, 0, 0.01); check('Reiseflug: Flügel trägt', tilt(200, 0).share > 0.95); check('Schweben braucht mehr Leistung als 120 kt', tilt(0, 90).P > tilt(120, nacOf(120)).P); }
for (let a = 0; a <= 95; a++) { check('Korridor offen bei ' + a + '°', vMax(a) > vMin(a) + 15, [vMin(a), vMax(a)]); if (a > 1) check('Grenze oben fällt ' + a, vMax(a) <= vMax(a - 1) + 1e-9); check('Grenze unten fällt ' + a, !a || vMin(a) <= vMin(a - 1) + 1e-9); check('zu langsam erkannt ' + a, vMin(a) < 3 || korr(vMin(a) - 2, a) === -1); check('zu schnell erkannt ' + a, korr(vMax(a) + 2, a) === 1); if (a > 1 && a < 89) check('Mitte liegt innen ' + a, korr(vEq(a), a) === 0); }
nah('Drehzahl im Schweben', tilt(0, 90).rpm, 1, 0.001); nah('Drehzahl im Flugzeugmodus', tilt(200, 0).rpm, 0.84, 0.001);

// RACER und H145
for (let kt = 0; kt <= 240; kt += 5) { const c = comp(kt), n = 'RACER ' + kt + ' kt'; check('Leistung reicht ' + n, !c.lim && c.P > 0, c.P); check('Drehmoment: linker Propeller zieht mehr ' + n, c.Tl > c.Tr); check('Flügelanteil ' + n, c.share >= 0 && c.share <= 0.501); nah('Rotor und Flügel tragen ' + n, c.T >= c.W - c.L - 1 ? 1 : 0, 1, 0); if (kt >= 80) nah('Vortrieb gleich Widerstand ' + n, (c.Tl + c.Tr) / c.D, 1, 0.12); }
check('RACER im Schweben: rechter Propeller zieht rückwärts', comp(0).Tr < 0); nah('Rotor 15 % langsamer', slowOf(220), 0.85, 0.001); nah('Flügel im Reiseflug', wingShare(200), 0.5, 0.01);
for (let kt = 0; kt <= HD.heli.vne; kt += 5) { const c = heli(kt); check('H145 trägt ' + kt, c.T >= c.W * 0.999 && c.share === 0); }
{ const m = (f, k) => f(k).P / f(k).H.m; check('Schweben pro Tonne: H145 < RACER < AW609', m(heli, 0) < m(comp, 0) && m(comp, 0) < m(k => tilt(k, 90), 0)); check('bei 140 kt braucht der H145 am meisten', m(heli, 140) > m(comp, 140) && m(heli, 140) > m(k => tilt(k, nacOf(k)), 140)); }
check('Verwindung 40°', TWIST(0) - TWIST(1) === 40); for (let r = 0.25; r < 1; r += 0.05) check('Blattwinkel fällt nach aussen ' + r.toFixed(2), twist(r, 260, 1, 0.84) > twist(r + 0.04, 260, 1, 0.84) && twist(r, 260, 1, 0.84) > twist(r, 0, 16, 1));
for (let kt = 100; kt <= 200; kt += 10) { const g = glide(kt); check('Gleiten ' + kt, g.ld > 4 && g.ld < 14 && Math.abs(kt * KTM / g.ld - g.sink) < 0.01, g.ld); } check('Autorotation sinkt schneller als Gleiten', AUTO.sink > glide(150).sink);

// Umwandlungen
const lauf = (n, o, end) => { const f = flight(o); check('Ende ' + n, f.end === end, f.end); for (const c of FCH) { let g = true, j = 0; for (let i = 0; i < f.n; i++) { if (!isFinite(f[c][i])) g = false; if (i && ['x', 'h', 'nac', 'kt'].includes(c)) j = Math.max(j, Math.abs(f[c][i] - f[c][i - 1])); } check('endlich ' + n + ' ' + c, g); check('stetig ' + n + ' ' + c, j < (c === 'x' ? 16 : 3), j); } return f; };
const T = lauf('hin', { kind: 'take', pil: 'ok' }, 'ok'), L = lauf('zurück', { kind: 'land', pil: 'ok' }, 'ok'), E = lauf('zu früh', { kind: 'take', pil: 'early' }, 'ground'), S = lauf('zu spät', { kind: 'take', pil: 'late' }, 'fast');
check('hin: nie ausserhalb', T.ko.every(k => k === 0)); check('zurück: nie ausserhalb', L.ko.every(k => k === 0)); check('hin: Gondeln verriegelt', T.nac[T.n - 1] === 0 && T.M.lock > 15, T.M.lock); check('hin: sinkt nicht in den Boden', Math.min(...T.h) > 8, Math.min(...T.h)); check('hin: Flügel trägt über die Hälfte vor dem Verriegeln', T.M.half < T.M.lock);
check('zurück: endet im Schweben', L.kt[L.n - 1] < 3 && L.nac[L.n - 1] > 85, [L.kt[L.n - 1], L.nac[L.n - 1]]); check('zu früh: zuerst zu langsam', E.ko.includes(-1) && !E.ko.includes(1)); check('zu spät: zu schnell', S.ko.includes(1)); for (const f of [T, L, E, S]) for (let t = 0; t <= f.tEnd; t += 0.37) { const s = stateAt(f, t); check('Zustand endlich ' + t.toFixed(1), FCH.every(c => isFinite(s[c]))); }
// Von Hand: nach vorn und zurück, die Gondeln warten auf die Fahrt
{ const s = start0('take'); s.h = s.cap = 60; let t = 0, aus = 0, tief = 99; for (; t < 90 && !(s.nac < 0.4 && s.kt > 185); t += 0.02) { step(s, s.kt - 6 > vMin(Math.max(0, s.nac - 3)) ? -1 : 0, 0.02, { kind: 'take' }); if (s.nac < 0.4) s.nac = 0; if (s.ko) aus += 0.02; tief = Math.min(tief, s.h); }
  check('Hand hin: Flugzeugmodus erreicht', t < 90, [s.nac, s.kt]); check('Hand hin: im Korridor und oben', aus < 0.5 && tief > 40, [aus, tief]); aus = 0; const t0 = t;
  for (; t < t0 + 150 && !(s.nac > 85 && s.kt < 5); t += 0.02) { const zu = s.nac < 0.4 && s.kt > 165; step(s, !zu && s.nac < 90 && s.kt + 3 < vMax(Math.min(95, s.nac + 2)) ? 1 : 0, 0.02, { kind: 'take', veq: zu ? 150 : s.nac > 88 ? 0 : Math.max(0, vEq(Math.max(1, s.nac)) - 14) }); if (s.ko) aus += 0.02; tief = Math.min(tief, s.h); }
  check('Hand zurück: Schweben erreicht', t < t0 + 150, [s.nac, s.kt]); check('Hand zurück: im Korridor und oben', aus < 0.5 && tief > 40, [aus, tief]); }

// Lektionen und Fragen: Texte und Knöpfe
const lies = n => fs.readFileSync(path.join(__dirname, 'js', n), 'utf8'), LT = lies('60-lektionen.js'), Q = lies('65-uebung.js'), CH = lies('50-diagramme.js');
const LESSONS = new Function(LT.slice(0, LT.indexOf('const lessonItems')) + ';return LESSONS;')(), items = LESSONS.filter(l => !l.g);
check('29 Lektionen', items.length === 29, items.length); const ACT = [...LT.slice(LT.indexOf('function act(')).matchAll(/case '(\w+)'/g)].map(m => m[1]).concat([...LT.matchAll(/'(glas|klappe|push|scheibe|slow)'/g)].map(m => m[1])), WERT = new Set([...LT.matchAll(/case '(\w+)': (?:return|\{)/g)].map(m => m[1]));
for (const l of items) { check('Teile ' + l.t, l.s && l.b && l.x && l.acts.length >= 2 && l.set && l.labels); check('Frage ' + l.t, l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why); for (const [c] of l.acts) check('Knopf ' + l.t + ' ' + c, new RegExp("case '" + c.split(':')[0] + "'|\\b" + c.split(':')[0] + '\\b').test(LT.slice(LT.indexOf('function setupLesson')))); for (const m of l.b.matchAll(/data-v="(\w+)"/g)) check('Wert ' + l.t + ' ' + m[1], WERT.has(m[1])); for (const m of l.b.matchAll(/data-ch="(\w+)"/g)) check('Diagramm ' + l.t + ' ' + m[1], new RegExp('^  ' + m[1] + '\\(', 'm').test(CH)); check('keine Gedankenstriche ' + l.t, !/[–—]/.test(JSON.stringify(l))); }
check('Rechtschreibung ss', !/ß/.test(LT + Q)); console.log(ok + ' Prüfungen gut, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
