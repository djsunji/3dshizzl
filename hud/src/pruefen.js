// Prüft den Rechenkern (js/05-rechnen.js), die Texte der Lektionen und den Handflug ohne Browser. Aufruf: node hud/src/pruefen.js
const fs = require('fs'), path = require('path');
const H = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(name, cond, info) { if (cond) ok++; else { bad++; console.log('FEHLER', name, info === undefined ? '' : JSON.stringify(info)); } }
const near = (a, b, e) => Math.abs(a - b) <= e, ft = s => s.ra / H.FT;
const run = o => H.run(Object.assign({ rvr: 9000, wy: 6, wh: 5, op: 'none' }, o));

// Anflug auf dem ILS: Fluglage, Flugweg, Aufsetzpunkt, Sinkrate
for (const o of [{ sc: 'ils' }, { sc: 'xw', wy: 25 }, { sc: 'xw', wy: -25 }, { sc: 'xw', wy: 0 }, { sc: 'vis' }]) {
  const R = run(o), n = o.sc + ' ' + (o.wy === undefined ? 6 : o.wy), td = R.a[R.a.length - 1].td;
  check(n + ': setzt auf', !!td); if (!td) continue;
  check(n + ': Aufsetzpunkt 250–600 m', td.d > 250 && td.d < 600, td); check(n + ': auf der Achse', Math.abs(td.y) < 3, td); check(n + ': unter 250 ft/min', td.fpm < 250, td);
  const s = H.sample(R, H.tAtRa(R, 250)); check(n + ': Flugweg rund −3°', near(s.fpa, -3, 0.35), s.fpa); check(n + ': Track auf der Pistenrichtung', near(s.trk, 0, 0.6), s.trk);
  const w = o.wy === undefined ? 6 : o.wy; check(n + ': Drift = asin(Wind/Fahrt)', near(s.drift, Math.asin(w / s.v) / H.D, 0.6), [s.drift, w]);
  check(n + ': FPV auf dem Führungssymbol', near(s.fpa, s.g.fpa, 0.5) && near(s.trk, s.g.trk, 0.5));
}
{ const s = H.sample(run({ sc: 'ils' }), 15); check('Anstellwinkel rund 5.5°', near(s.th - s.fpa, 5.5, 0.5), s.th - s.fpa); check('Sinkrate rund 700 ft/min', near(-s.vz / H.FT * 60, 700, 60), s.vz); }

// Zu langsam: Pfeil unter dem FPV, bevor der Fahrtbalken wächst; Warnung und Durchstarten
{ const R = run({ sc: 'slow' }), e = R.a.find(s => s.pfa - s.fpa < -1); check('slow: Pfeil sinkt zuerst', e && e.v > H.VREF - 8, e && e.v); check('slow: startet durch', R.a.some(s => s.ph === 'ga')); }
{ const R = run({ sc: 'warn', rvr: 300 }), i = R.a.findIndex(s => s.warn), j = R.a.findIndex(s => s.ph === 'ga'); check('APCH WARN unter 500 ft', i > 0 && ft(R.a[i]) < 500, i > 0 && ft(R.a[i])); check('Durchstarten nach der Warnung', j >= i && i > 0); check('mit Warnung kein Führungssymbol', !H.symbols(R.a[i + 2], { mode: 'app' }).cue); }
{ const R = run({ sc: 'block', rvr: 550, evs: true }), m = Math.min(...R.a.map(s => s.ra)); check('Piste belegt: nie tiefer als 30 m', m > 30 && R.a.some(s => s.ph === 'ga'), m); }
{ const R = run({ sc: 'to', rvr: 125, wy: 0 }), l = R.a[R.a.length - 1]; check('Start: hebt ab', l.ra > 30 && !l.onG); check('Start: 2.5 m neben der Achse, dann darauf', Math.abs(R.a[0].y) > 2 && Math.abs(R.a.find(s => s.v > 120).y) < 0.6, R.a.find(s => s.v > 120).y); }
{ const R = run({ sc: 'ua' }), l = R.a[R.a.length - 1]; check('Ungewöhnliche Fluglage: Anzeige wechselt', H.symbols(R.a[0], { mode: 'app' }).ua && !H.symbols(l, { mode: 'app' }).ua); check('… und wird aufgerichtet', Math.abs(l.phi) < 3 && Math.abs(l.fpa) < 3, l); }

// Mindestwerte: was bei welcher RVR geschieht
const D = (op, rvr, led) => H.decide({ op, rvr, led: !!led }).go;
check('CAT I 550 m landet', D('cat1', 550)); check('CAT I 300 m startet durch', !D('cat1', 300)); check('SA CAT I 400 m landet', D('sa1', 400)); check('CAT II 300 m landet', D('cat2', 300));
check('EFVS 350 m landet', D('efvs', 350)); check('EFVS 200 m startet durch', !D('efvs', 200)); check('EFVS 350 m mit LED startet durch', !D('efvs', 350, true));
{ const d = H.decide({ op: 'efvs', rvr: 200 }); check('EFVS 200 m: Lichter auf dem Sensor, nicht mit dem Auge', d.dhOk && !d.natOk, d); }
check('Sensor reicht weiter als das Auge', H.evsRange(350) > 700 && H.evsRange(125) < 250, [H.evsRange(350), H.evsRange(125)]);

// Anzeige: was wann zu sehen ist
const at = (h, o) => H.symbols(H.sample(run({ sc: 'ils' }), H.tAtRa(run({ sc: 'ils' }), h)), Object.assign({ mode: 'app' }, o));
check('Pistenrand 300–60 ft', !at(320).edges && at(280).edges && at(80).edges && !at(55).edges); check('Ausschweben unter 50 ft', !at(70).flare && at(35).flare); check('Vollbild mit Bändern', at(400, { mode: 'pri' }).tapes && !at(400).tapes); check('Sichtflug ohne Führung', !at(400, { mode: 'vmc' }).cue);

// Optik: Bildfeld, Eyebox, Parallaxe
{ const w = H.window(0, 0); check('Bildfeld 32° × 26°', near(w.r - w.l, 32, 1e-6) && near(w.t - w.b, 26, 1e-6), w); check('4 cm zur Seite: ganzes Bild', near(H.window(0.04, 0).r - H.window(0.04, 0).l, 32, 1e-6)); const e = H.window(0.06, 0); check('6 cm: Bild beschnitten', e && e.r - e.l < 32 && e.r - e.l > 4, e); check('9 cm: Bild weg', !H.window(0.09, 0)); check('4 cm auf Glas gemalt = rund 8°, über 100 m auf 1 km', near(H.parallax(0.04, 1000).deg, 7.6, 0.3) && H.parallax(0.04, 1000).m > 100, H.parallax(0.04, 1000)); }

// Handflug: ein Mensch, der den FPV mit 0.25 s Verzögerung auf das Führungssymbol setzt, muss landen können
for (const [ra0, y0, wy] of [[700, 35, 6], [300, 0, 6], [700, 35, 25], [700, 35, -25]]) {
  const s = H.start({ sc: 'man', rvr: 350, wy, wh: 5, op: 'none', ra0 }); s.y = y0; if (y0) s.h += 10; const q = []; let td = null, mx = 0;
  for (let k = 0; k < 7000 && !td; k++) { const o = H.snap(s); q.push([o.g.fpa - o.fpa, o.g.trk - o.trk]); const e = q[Math.max(0, q.length - 13)]; H.step(s, 0.02, { p: Math.max(-1, Math.min(1, e[0] * 0.5)), r: Math.max(-1, Math.min(1, e[1] * 0.35)), at: true }); mx = Math.max(mx, Math.abs(s.phi)); td = s.td; }
  const n = `Handflug ab ${ra0} ft, Wind ${wy}`; check(n + ': setzt auf der Piste auf', td && td.d > 100 && td.d < 900 && Math.abs(td.y) < 9, td); check(n + ': weich genug', td && td.fpm < 400, td); check(n + ': Querlage unter 25°', mx < 25, mx);
}

// Lektionen: vollständig, jede Frage mit einer gültigen Antwort, jeder Knopf mit bekannter Aktion
{
  const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), L = new Function(src.slice(0, src.indexOf('let LES = null')) + '; return LESSONS;')(), I = L.filter(l => !l.g);
  const KN = new Set(['ra', 'br', 't', 'view', 'hud', 'rvr', 'tod', 'wy', 'optic', 'ex', 'ey', 'hl', 'sym', 'cat', 'efvs', 'vis', 'led', 'svs', 'glance', 'fly', 'tab']);
  check('26 Lektionen in 4 Gruppen', I.length === 26 && L.length - I.length === 4, [I.length, L.length]);
  for (const l of I) {
    check(l.t + ': vollständig', l.s && l.set && l.b && l.x && l.q && /<p>/.test(l.b) && /<ul>/.test(l.b)); check(l.t + ': Frage', l.q.a.length === 4 && l.q.a[l.q.c] && l.q.why && new Set(l.q.a).size === 4);
    check(l.t + ': Szene bekannt', !!H.SCEN[l.set.sc], l.set.sc); for (const [c, n] of l.acts) check(l.t + ': Knopf ' + n, KN.has(c.split(':')[0]) && n.length < 32, c); check(l.t + ': kein Gedankenstrich', !/—| – /.test(JSON.stringify(l)));
  }
}
console.log(ok + ' Prüfungen in Ordnung, ' + bad + ' Fehler'); if (bad) process.exit(1);
