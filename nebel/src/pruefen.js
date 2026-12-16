// Prüft das Nebelmodell (js/05-nebel.js) ohne Browser: Ablauf der Nacht, Einfluss von Wind, Himmel und Spread, RVR, LVP,
// Mindestwerte, Anflugverbot, Sichtsegment und das METAR. Aufruf: node nebel/src/pruefen.js
const F = require('./js/05-nebel.js');
let ok = 0, bad = 0;
function check(name, cond, info) { if (cond) ok++; else { bad++; console.log('FEHLER', name, info === undefined ? '' : JSON.stringify(info)); } }
const at = (sc, c, o) => F.at(sc, F.hOf(c), o);

// Uhrzeit
check('hOf 16:00', F.hOf('16:00') === 0); check('hOf 06:00', F.hOf('06:00') === 14); check('clock', F.clock(14) === '06:00' && F.clock(24) === '16:00');

// Strahlungsnebel, Standard: klar am Abend, Dunst, Nebel in der Nacht, gefrierend gegen Morgen, gehoben, aufgelöst
let s = at('rad', '17:00'); check('17:00 klar', s.kind === 'none' && s.vis >= 10000, s);
s = at('rad', '20:00'); check('20:00 Dunst', s.kind === 'BR' && s.vis >= 1000 && s.vis <= 5000, s);
s = at('rad', '22:00'); check('22:00 Nebel', s.kind === 'FG' && s.vis < 1000 && /\bFG\b/.test(s.metar), s.metar);
s = at('rad', '04:00'); check('04:00 gefrierender Nebel', s.kind === 'FG' && /FZFG/.test(s.metar) && s.T < 0, s.metar);
check('Nebel dicker gegen Morgen', at('rad', '06:00').top > at('rad', '22:00').top);
check('Nebel 100–300 m', at('rad', '06:00').top > 100 && at('rad', '06:00').top < 300, at('rad', '06:00').top);
s = at('rad', '11:30'); check('11:30 gehoben (Stratus)', s.kind === 'ST' && s.bot > 0 && s.bot < s.top && s.vis > 1500, s);
s = at('rad', '13:00'); check('13:00 aufgelöst', s.kind === 'none', s);
check('Temperatur sinkt nachts', at('rad', '20:00').T < at('rad', '16:00').T);
check('Im Nebel Spread 0', Math.abs(at('rad', '02:00').T - at('rad', '02:00').Td) < 1e-9);

// Einflüsse
check('Windstill: nur flacher Nebel', at('rad', '04:00', { wind: 0 }).kind === 'MIFG' && at('rad', '04:00', { wind: 0 }).top <= 10);
check('Starker Wind: kein Bodennebel', !['FG', 'MIFG'].includes(at('rad', '04:00', { wind: 12 }).kind));
check('Bewölkt: kein Nebel', at('rad', '04:00', { sky: 'cloud' }).kind !== 'FG');
check('Trocken (Spread 9): kein Nebel', at('rad', '04:00', { sp: 9 }).kind !== 'FG');
check('Feucht (Spread 2): früher Nebel', at('rad', '19:00', { sp: 2 }).kind === 'FG');
check('Feucht: Stratus bleibt am Nachmittag', at('rad', '15:00', { sp: 2 }).kind === 'ST');

// Hochnebel und Advektion
s = at('hoch', '10:00'); check('Hochnebel: Decke 500–1,200 ft', s.kind === 'HN' && s.ceil.ft >= 500 && s.ceil.ft <= 1200 && !s.rvr, s);
check('Hochnebel: Obergrenze um 3,800 ft MSL', Math.abs((s.top + 432) / 0.3048 - 3800) < 300, s.top);
check('Hochnebel tiefer am Morgen', at('hoch', '07:00').bot < at('hoch', '15:00').bot);
check('Advektion: Nebel auch am Vormittag', at('adv', '10:00').kind === 'FG');
check('Advektion: mit Wind', at('adv', '22:00').wind.spd >= 5);
check('Advektion: vorbei mit Nordwestwind', at('adv', '14:00').kind === 'none' && at('adv', '14:00').wind.dir === 300);

// RVR
check('RVR-Schritte', F.rvrStep(337).m === 325 && F.rvrStep(470).m === 450 && F.rvrStep(1240).m === 1200 && F.rvrStep(30).pre === 'M' && F.rvrStep(2600).pre === 'P');
s = at('rad', '06:00'); check('RVR drei Werte', s.rvr && s.rvr.tdz.m > 0 && s.rvr.mid.m > 0 && s.rvr.end.m > 0, s.rvr);
check('RVR grösser als Sicht', s.rvr.tdz.m >= s.vis, [s.rvr.tdz.m, s.vis]);
check('METAR mit RVR der Aufsetzzone', s.metar.includes('R14/' + String(s.rvr.tdz.m).padStart(4, '0')), s.metar);
check('Keine RVR bei guter Sicht', !at('rad', '17:00').rvr);

// LVP
check('LVP in Kraft', at('rad', '02:00').lvp === 'on');
check('LVP Vorbereitung', at('rad', '22:00').lvp === 'prep');
check('LVP aus', at('rad', '20:30').lvp === 'off');

// Mindestwerte und Anflugverbot
check('Minima', F.CATS[1].rvr === 550 && F.CATS[2].rvr === 300 && F.CATS[2].dh === 100 && F.CATS[3].rvr === 175 && F.CATS[4].rvr === 75 && F.CATS[4].dh === 0);
s = at('rad', '06:00');
check('06:00 CAT I verboten', F.ban(1, s).ban && F.ban(1, s).why[0] === 'TDZ');
check('06:00 CAT II verboten (275 m)', F.ban(2, s).ban);
check('06:00 CAT IIIA erlaubt', !F.ban(3, s).ban, F.ban(3, s));
s = at('rad', '04:00'); check('04:00 CAT II erlaubt (300 m)', !F.ban(2, s).ban, s.rvr);
s = at('rad', '04:30'); check('04:30 CAT II verboten', F.ban(2, s).ban, s.rvr);
const fake = { rvr: { tdz: { m: 400, pre: '' }, mid: { m: 100, pre: '' }, end: { m: 400, pre: '' } } };
check('MID unter 125 m: CAT II verboten', F.ban(2, fake).ban && F.ban(2, fake).why.join() === 'MID');
check('MID 100 m: CAT IIIB erlaubt', !F.ban(4, fake).ban);
check('Kein Verbot ohne RVR', !F.ban(2, at('rad', '17:00')).ban);

// Sichtsegment
const g2 = F.segment(100, 300), g3 = F.segment(50, 175), g1 = F.segment(200, 550);
check('Segment CAT II etwa 190 m', g2.len > 160 && g2.len < 210, g2);
check('Segment wächst mit RVR', F.segment(100, 600).len > g2.len);
check('Segment kürzer bei höherer DH', F.segment(200, 300).len < g2.len);
check('Segment positiv', g1.len > 0 && g3.len > 0);

// Profil
const P = F.profile(at('hoch', '10:00')), inv = P.find(p => p[0] > 800);
check('Hochnebel: Inversion über der Wolke', P.find(p => p[0] >= 1000)[1] > P.find(p => p[0] >= 650)[1], P.slice(20, 45));
check('Strahlungsnebel: Inversion über dem Nebel', F.profile(at('rad', '04:00'))[14][1] > F.profile(at('rad', '04:00'))[0][1] + 1, F.profile(at('rad', '04:00')).slice(0, 20));

console.log(ok + ' Prüfungen bestanden' + (bad ? ', ' + bad + ' FEHLER' : ''));
process.exit(bad ? 1 : 0);
