// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Gleichgewicht des Rotors, Seiten und Spiegelbild, Abwind und Leistung über der Fahrt,
// alle Anfahrten und Anflüge auf stetigen Verlauf und das richtige Ende, dazu Lektionen, Knöpfe und Fragen.
// Aufruf: node translational-lift/src/pruefen.js
const fs = require('fs'), path = require('path');
const R = require('./js/05-rechnen.js'), { HD, RAD, KTM, HPW, rotor, schnitt, revR, power, flight, stateAt, FCH } = R, PI = Math.PI;
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; if (bad < 40) console.log('FEHLER', n, i === undefined ? '' : i); } }
const nah = (n, v, z, t) => check(n + ' ' + z, Math.abs(v - z) <= t, v);
const blatt = (c, p) => { let F = 0; for (let i = 0; i < 16; i++) F += schnitt(c, 0.12 + 0.88 * (i + 0.5) / 16, p).L * 0.88 / 16 * c.H.R; return F; };
const vorn = c => PI;   // Azimut 180° liegt über der Nase

for (const id of ['r44', 'h125']) {
  const H = HD[id]; let viA = 1e9, tA = -1, rA = -1, aR = 0;
  for (const kt of [0, 10, 20, 40, 60, 80, 100, 120]) {
    const n = id + ' ' + kt + ' kt', N = rotor(H, { kt, mode: 'none' }), F = rotor(H, { kt, mode: 'free', A: 0, B: 0 }), C = rotor(H, { kt, mode: 'trim', A: 0, B: 0 });
    for (const [m, c] of [['starr', N], ['frei', F], ['ausgesteuert', C]]) { let T = 0; for (let j = 0; j < 72; j++) T += blatt(c, j / 72 * 2 * PI) * H.N / 72; check('Schub trägt das Gewicht ' + n + ' ' + m, Math.abs(T / c.W - 1) < 0.04, T / c.W); check('Zahlen gültig ' + n + m, [c.th0, c.tc, c.ts, c.b0, c.bc, c.bs, c.vi].every(isFinite)); }
    nah('Spitze vorlaufend ' + n, schnitt(C, 1, PI / 2).UT, H.om * H.R + kt * KTM, 0.5); nah('Spitze rücklaufend ' + n, schnitt(C, 1, -PI / 2).UT, H.om * H.R - kt * KTM, 0.5); nah('Rückströmgebiet ' + n, revR(C), kt * KTM / H.om, 0.02);
    check('Abwind nimmt mit der Fahrt ab ' + n, C.vi < viA); viA = C.vi;
    if (kt) {
      check('starr: vorlaufendes Blatt trägt mehr ' + n, blatt(N, PI / 2) > blatt(N, -PI / 2) * 1.05); check('starr: rollt zur rücklaufenden Seite ' + n, Math.sign(N.roll) === -H.dir, N.roll);
      const d = c => Math.abs(blatt(c, PI / 2) - blatt(c, -PI / 2)); check('Schlagen gleicht aus ' + n, d(F) < d(N)); check('Scheibe kippt nach hinten ' + n, F.A > 0); check('und zur vorlaufenden Seite ' + n, Math.sign(F.B) === -H.dir, F.B);
      check('mehr Fahrt, mehr Rückneigung ' + n, F.A > tA); tA = F.A; check('vorlaufend weniger Einstellwinkel ' + n, C.ts < 0); check('hinten mehr Abwind ' + n, schnitt(C, 0.75, 0).vi > schnitt(C, 0.75, vorn()).vi);
      check('rücklaufend grösserer Anstellwinkel ' + n, schnitt(C, 0.75, -PI / 2).a > schnitt(C, 0.75, PI / 2).a); check('und wächst ' + n, schnitt(C, 0.75, -PI / 2).a > aR); aR = schnitt(C, 0.75, -PI / 2).a;
      check('aufwärts schlagen, kleinerer Winkel ' + n, schnitt(F, 0.75, PI / 2).fl > 0 && schnitt(F, 0.75, -PI / 2).fl < 0);
      const hoch = Math.atan2(F.bs, F.bc) / RAD, h = (hoch + 360) % 360; if (kt >= 60) check('höchster Punkt nahe der Nase ' + n, h > 150 && h < 215, h);
    } else check('Schweben: beide Seiten gleich ' + id, Math.abs(blatt(N, PI / 2) - blatt(N, -PI / 2)) < 1);
  }
  let best = [0, 1e9]; for (let k = 0; k <= 120; k++) { const p = power(H, H.m, k); if (p.tot < best[1]) best = [k, p.tot]; check('Anteile der Leistung ' + id + k, Math.abs((p.ind + p.pro + p.par) * 1.1 - p.tot) < 1); } check('kleinste Leistung bei 40 bis 70 kt ' + id, best[0] >= 40 && best[0] <= 70, best[0]); check('Schweben braucht deutlich mehr ' + id, power(H, H.m, 0).tot > best[1] * 1.4);
}
{ const c0 = rotor(HD.r44, { kt: 0, mode: 'free' }); let v = 0; for (let k = 0; k <= 60; k += 5) { const c = rotor(HD.r44, { kt: k, mode: 'free', coll: c0.th0 }); check('gleicher Blatthebel, mehr Schub ' + k, c.T / c.W > v - 1e-6); v = c.T / c.W; } check('bei 60 kt über 125 %', v > 1.25, v); }
// Anfahren und Anflug
const lauf = (n, o, end) => { const f = flight(o); check('Ende ' + n, f.end === end, f.end); for (const c of FCH) { let j = 0, g = true; for (let i = 0; i < f.n; i++) { if (!isFinite(f[c][i])) g = false; if (i && ['x', 'h', 'z', 'pit', 'rol', 'ias'].includes(c)) j = Math.max(j, Math.abs(f[c][i] - f[c][i - 1])); } check('gültig ' + n + ' ' + c, g); check('stetig ' + n + ' ' + c, j < 1.2, j); } check('nie unter dem Boden ' + n, Math.min(...f.h) >= 0); return f; };
for (const m of [850, 1000, 1088, 1134]) {
  for (const w of [-10, -5, 0, 5, 10, 15, 20]) {
    const n = m + ' kg, Wind ' + w, a = lauf('Start ' + n, { kind: 'take', pil: 'ok', wind: w, m }, 'ok'); check('kommt über 24 kt ' + n, a.M.e1 > 0); check('steigt weg ' + n, a.h[a.n - 1] > 3, a.h[a.n - 1]); if (w < 15) check('16 vor 24 kt ' + n, a.M.e0 < a.M.e1);
    const l = lauf('Anflug ' + n, { kind: 'land', pil: 'ok', wind: w, m }, 'ok'); if (w < 15) check('endet im Schweben ' + n, Math.abs(l.u[l.n - 1]) < 2 && l.h[l.n - 1] < 3, [l.u[l.n - 1], l.h[l.n - 1]]); if (Math.abs(w) < 15) check('Leistung steigt beim Langsamerwerden ' + n, l.P[l.n - 1] > Math.min(...l.P) * 1.35);
  }
  const c = lauf('Blatthebel fest ' + m, { kind: 'take', pil: 'coll', wind: 0, m }, 'ok'), i0 = Math.round(c.M.e0 / c.dt); check('sinkt zuerst, steigt danach ' + m, Math.min(...c.h) < c.h[0] - 0.2 && c.h[c.n - 1] > c.h[0] + 2, [Math.min(...c.h), c.h[c.n - 1]]); check('Blatthebel bleibt ' + m, Math.abs(c.coll[c.n - 1] - c.coll[100]) < 1e-6);
  const x = lauf('Hände still ' + m, { kind: 'take', pil: 'fixed', wind: 0, m }, 'upset'); check('rollt nach rechts und Nase steigt ' + m, x.rol[x.n - 1] > 0.2 && x.pit[x.n - 1] > Math.min(...x.pit) + 0.05); check('Rollen kommt aus der Querströmung vor 24 kt ' + m, x.M.e1 === undefined);
}
check('zu spät gezogen: harte Landung', lauf('zu spät', { kind: 'land', pil: 'late', wind: 0, m: 1088 }, 'hard').vTD > 1.6);
{ const f = w => flight({ kind: 'take', pil: 'ok', wind: w, m: 1088 }), weg = q => q.x[Math.round(q.M.e1 / q.dt)]; check('Gegenwind verkürzt, Rückenwind verlängert den Weg', weg(f(15)) < weg(f(0)) && weg(f(0)) < weg(f(-10)), [weg(f(15)), weg(f(0)), weg(f(-10))]); }
// Lektionen und Fragen: Texte und Knöpfe
const L = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), Q = fs.readFileSync(path.join(__dirname, 'js', '65-uebung.js'), 'utf8');
const LESSONS = new Function('document', 'S', 'KTM', L.slice(0, L.indexOf('const lessonItems')) + ';return LESSONS;')({}, {}, KTM), items = LESSONS.filter(l => !l.g), CH = fs.readFileSync(path.join(__dirname, 'js', '50-diagramme.js'), 'utf8');
check('25 Lektionen', items.length === 25, items.length); const KEYS = ['view', 'kt', 'flap', 'map', 'berg', 'air', 'slice', 'uni', 'trace', 'head', 'ps', 'pil', 'hw', 're', 'sweep'];
for (const l of items) { check('Teile ' + l.t, l.s && l.b && l.x && l.acts.length >= 3 && l.set); check('Frage ' + l.t, l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.why); for (const [c] of l.acts) check('Knopf ' + l.t + ' ' + c, KEYS.includes(c.split(':')[0])); for (const m of l.b.matchAll(/data-v="(\w+)"/g)) check('Wert ' + m[1], L.includes("case '" + m[1] + "'")); for (const m of l.b.matchAll(/data-ch="(\w+)"/g)) check('Diagramm ' + m[1], new RegExp('\\b' + m[1] + '\\(c').test(CH)); check('kein Gedankenstrich ' + l.t, !/[–—]/.test(l.b + l.x + l.q.q + l.q.why + l.q.a.join())); }
check('Rechtschreibung ss', !/ß/.test(L + Q)); console.log(ok + ' Prüfungen gut, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
