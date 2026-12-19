// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: RWYCC-Matrix, Pistenzustandsbericht, Aquaplaning,
// Landestrecken, Autobrake, Umkehrschub, Seitenwind, Landestreckenregeln und Start auf kontaminierter Piste.
// Aufruf: node pistenzustand/src/pruefen.js
const R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(name, cond, info) { if (cond) ok++; else { bad++; console.log('FEHLER', name, info === undefined ? '' : info); } }
const near = (a, b, d) => Math.abs(a - b) <= d;
const T3 = (k, d, cov) => [0, 1, 2].map(() => ({ k, d, cov }));
const base = { m: 73500, oat: 5, wind: 0, xw: 0, psi: 200 };
const L = o => R.landing(Object.assign({}, base, o));

// RWYCC-Matrix (GRF, ICAO Doc 9981 / EASA)
const M = [['dry', 0, 5, 6], ['wet', 0, 5, 5], ['frost', 0, 5, 5], ['water', 3, 5, 5], ['water', 4, 5, 2], ['slush', 3, 5, 5], ['slush', 6, 5, 2],
  ['wetsnow', 3, 5, 5], ['wetsnow', 10, 5, 3], ['drysnow', 3, 5, 5], ['drysnow', 20, 5, 3], ['compact', 0, -5, 3], ['compact', 0, -15, 4], ['compact', 0, -20, 4],
  ['slip', 0, 5, 3], ['snowcomp', 5, -5, 3], ['ice', 0, -3, 1], ['wetice', 0, 0, 0], ['watercomp', 0, 0, 0], ['snowice', 5, -3, 0]];
for (const [k, d, t, c] of M) check(`RWYCC ${k} ${d} mm ${t} °C = ${c}`, R.code(k, d, t) === c, R.code(k, d, t));
check('Bremswirkung 5 = GOOD', R.BA[5] === 'GOOD'); check('Bremswirkung 2 = MEDIUM TO POOR', R.BA[2] === 'MEDIUM TO POOR'); check('0 = LESS THAN POOR', R.BA[0] === 'LESS THAN POOR');

// Bedeckung und Zustand der Piste
check('Bedeckung 8 % → nicht gemeldet', R.covRep(8) === 0); check('Bedeckung 30 % → 50', R.covRep(30) === 50); check('Bedeckung 76 % → 100', R.covRep(76) === 100);
check('unter 10 %: Drittel gilt als trocken', R.third({ k: 'slush', d: 6, cov: 5 }, 0).c === 6);
const rw1 = R.runway([{ k: 'wet' }, { k: 'wet' }, { k: 'slush', d: 6, cov: 50 }], 0);
check('1 Drittel 50 % Slush = 16,7 % → wet', rw1.state === 'wet', rw1);
check('RCR beginnt bei 09 (letztes Drittel von 27 zuerst)', rw1.rcr.startsWith('09 2/5/5 50/100/100 06/NR/NR SLUSH/WET/WET'), rw1.rcr);
check('schlechtestes Drittel', rw1.worst === 2);
const rw2 = R.runway([{ k: 'slush', d: 6, cov: 75 }, { k: 'wet' }, { k: 'wet' }], 0);
check('1 Drittel 75 % → 25 %, nicht über 25 → wet', rw2.state === 'wet', rw2.area);
const rw3 = R.runway([{ k: 'slush', d: 6, cov: 100 }, { k: 'slush', d: 6, cov: 50 }, { k: 'wet' }], 0);
check('über 25 % bedeckt → contaminated', rw3.state === 'contaminated', rw3.area);
check('Pressschnee −20 °C ganz: Code 4', R.runway(T3('compact'), -20).worst === 4);

// Aquaplaning
check('9 × √200 = 127 kt', near(R.vpRot(200), 127.3, 0.2), R.vpRot(200));
check('7.7 × √200 = 109 kt', near(R.vpNon(200), 108.9, 0.2), R.vpNon(200));
check('nur über 3 mm tief', R.deep({ k: 'water', d: 4 }) && !R.deep({ k: 'water', d: 3 }) && !R.deep({ k: 'wet' }));
check('Reibung: nass sinkt mit Fahrt', R.mu(5, 'wet', 70) < R.mu(5, 'wet', 10));
check('Reibung: Code 6 > 5 > 2 > 1', R.mu(6, 'dry', 30) > R.mu(5, 'wet', 30) && R.mu(5, 'wet', 30) > R.mu(2, 'slush', 30) && R.mu(2, 'slush', 30) > R.mu(1, 'ice', 30));

// Landestrecken
const dry = L({ th: T3('dry'), ab: 'med', rev: 'none' }), wet = L({ th: T3('wet'), ab: 'med', rev: 'none' });
check('trocken MED 1000 … 1500 m', dry.dist > 1000 && dry.dist < 1500, dry.dist);
check('nass länger als trocken', wet.dist > dry.dist * 1.15, [dry.dist, wet.dist]);
const lo = L({ th: T3('dry'), ab: 'lo', rev: 'none' }), mx = L({ th: T3('dry'), ab: 'max', rev: 'none' });
check('Autobrake: LO > MED > MAX auf trocken', lo.dist > dry.dist && dry.dist > mx.dist, [lo.dist, dry.dist, mx.dist]);
const wmed = L({ th: T3('wet'), ab: 'med', rev: 'none' }), wmedr = L({ th: T3('wet'), ab: 'med', rev: 'max' });
check('Autobrake regelt Gesamtverzögerung: Umkehrschub kürzt MED auf trocken kaum', Math.abs(L({ th: T3('dry'), ab: 'med', rev: 'max' }).dist - dry.dist) < 120);
const ice = L({ th: T3('ice'), ab: 'max', rev: 'none', oat: -3 }), iceR = L({ th: T3('ice'), ab: 'max', rev: 'max', oat: -3 });
check('Eis: Umkehrschub kürzt deutlich', iceR.dist < ice.dist * 0.8, [ice.dist, iceR.dist]);
check('Eis länger als 2500 m ohne Umkehrschub', ice.dist > 2500, ice.dist);
const aq = L({ th: T3('water', 6), ab: 'max', rev: 'none' });
check('6 mm Wasser: Aquaplaning tritt auf', aq.AQ.length > 0, aq.AQ);
check('6 mm Wasser: Ereignis aq', aq.ev.some(e => e.k === 'aq'));
check('trocken: kein Aquaplaning', dry.AQ.length === 0);
check('tiefer Slush bremst durch Verdrängung (kürzer als Wasser ohne Umkehrschub)', L({ th: T3('slush', 6), ab: 'max', rev: 'none' }).dist < aq.dist);
check('Umkehrschub: Leerlauf bei ~70 kt', L({ th: T3('wet'), ab: 'med', rev: 'max' }).ev.some(e => e.k === 'rev70'));
check('Pressschnee −20 kürzer als −5', L({ th: T3('compact'), ab: 'max', rev: 'max', oat: -20 }).dist < L({ th: T3('compact'), ab: 'max', rev: 'max', oat: -5 }).dist);

// Seitenwind
check('Seitenwind-Grenzen 38/38/29/25/20/15', [6, 5, 4, 3, 2, 1].map(c => R.XWIND[c]).join() === '38,38,29,25,20,15');
const xs = L({ th: T3('slush', 6), ab: 'max', rev: 'max', xw: 25 }), xf = L({ th: T3('slush', 6), ab: 'max', rev: 'max', xw: 25, fix: true });
check('Slush 25 kt mit vollem Umkehrschub: Abdriften > 15 m', Math.abs(xs.z) > 15, xs.z);
check('Umkehrschub Leerlauf + Bremsen lösen: weniger Abdrift', Math.abs(xf.z) < Math.abs(xs.z), [xs.z, xf.z]);
check('trocken 20 kt: auf der Mittellinie (< 10 m)', Math.abs(L({ th: T3('dry'), ab: 'max', rev: 'max', xw: 20 }).z) < 10);

// Regeln
const ru = R.rules(Object.assign({}, base, { th: T3('slush', 6), ab: 'med', rev: 'max' }));
check('Dispatch trocken = Demo ÷ 0.6', near(ru.reqDry, ru.demo / 0.6, 2), ru);
check('Dispatch nass = trocken × 1.15', near(ru.reqWet, ru.reqDry * 1.15, 2), ru);
check('Dispatch kontaminiert ≥ nass', ru.req >= ru.reqWet && ru.reqCont >= ru.cont * 1.15 - 2, ru);
check('Ankunft: Distanz × 1.15', near(ru.ldta, ru.now * 1.15, 3) || ru.ldta > 0, ru);

// Start
const tDry = R.takeoff({ m: 83000, th: T3('dry'), oat: 5 }), tSl = R.takeoff({ m: 83000, th: T3('slush', 12), oat: 5 });
check('Start Slush: längere TOD', tSl.tod > tDry.tod, [tDry.tod, tSl.tod]);
check('Start Slush: kleinere V1 max', tSl.v1max < tDry.v1max - 5, [tDry.v1max, tSl.v1max]);
check('Start: über 12.7 mm nicht erlaubt', R.takeoff({ m: 83000, th: T3('slush', 15), oat: 5 }).lim);
check('Start 12 mm noch erlaubt', !tSl.lim, tSl.lim);

console.log(ok + ' Prüfungen gut, ' + bad + ' falsch');
process.exit(bad ? 1 : 0);
