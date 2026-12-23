// Prüft den Rechenkern (js/05-rechnen.js) und die Fragen (js/06-fragen.js) ohne Browser: Strecke und Zentralen, Funkwege, Laufzeiten,
// Anmeldung, Übergabe, Antworten, Fristen, bedingte Freigabe, verspätete Nachricht, Ausfälle und die festen Zahlen in den Lektionen.
// Aufruf: node datalink/src/pruefen.js
const R = require('./js/05-rechnen.js'); Object.assign(globalThis, { blockS: R.blockS });
const Q = require('./js/06-fragen.js');
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : i); } }
const near = (a, b, d) => Math.abs(a - b) <= d, ses = (lon, o) => R.newSes({ nm: R.nmAtLon(lon), on: true, ...o }), last = (s, d) => [...s.M].reverse().find(m => m.dir === d && !m.svc);

// Strecke und Zentralen
check('Strecke', near(R.O.nm, 3407, 5), R.O.nm); R.UNITS.forEach((u, i) => { check('lückenlos ' + u.id, i ? u.a === R.UNITS[i - 1].b : u.a === 0); check('Länge ' + u.id, u.b > u.a); });
for (let l = 8; l > -73; l -= 3) check('Länge hin und zurück', near(R.lonAt(R.nmAtLon(l)), l, 1e-3), l);
check('Grenze Shanwick/Gander 30 W', near(R.lonAt(R.unitOf('EGGX').b), -30, 1e-3)); check('Shanwick beginnt 15 W', near(R.lonAt(R.unitOf('EGGX').a), -15, 1e-3));
// Funkwege: VHF an Land, Lücke auf dem Ozean, SATCOM und HF überall auf der Strecke
let gap = 0; for (let n = 0; n < R.O.nm; n += 20) { const L = R.linksAt(n, 0, 35000, n * 8); if (!L.vhf) gap += 20; check('SATCOM', L.geo && L.iri, n); check('HF', !!L.hf, n); } check('VHF-Lücke', near(gap, 1200, 300), gap);
check('Zürich hat VHF am Boden', !!R.linksAt(0, 0, 0, 0).vhf); check('New York hat VHF am Boden', !!R.linksAt(R.O.nm, 0, 0, 0).vhf);
for (let lo = -180; lo < 180; lo += 15) { check('Pol: kein geostationärer', !R.geoOf(R.uv(82, lo)), lo); check('Äquator: geostationär', !!R.geoOf(R.uv(0, lo)), lo); for (const la of [-90, -60, -20, 0, 45, 75, 90]) for (const t of [0, 700, 3000]) check('Iridium überall', !!R.iriOf(R.uv(la, lo), t), [la, lo, t]); check('HFDL am Nordpol', !!R.hfOf(R.uv(88, lo)), lo); }
check('Reichweite 242 NM', near(R.horizonNm(100, 35000), 242, 1)); check('ACARS 0.73 s', near(R.blockS(220, 2400), 0.733, 0.01)); check('VDL 0.06 s', near(R.blockS(220, 31500), 0.056, 0.005)); check('13-mal', near(31500 / 2400, 13, 0.2)); check('Iridium-Umlauf 100 min', near(R.SATP / 60, 100.4, 1));
{ const s = ses(-21); check('Ozean: SATCOM', R.pickMed(s, 'FANS').k === 'geo'); s.eq.sat = ''; check('ohne SATCOM: HF', R.pickMed(s, 'FANS').k === 'hf'); s.eq.hf = 0; check('ohne alles', !R.pickMed(s, 'FANS')); const e = ses(-4); check('Europa: VDL', R.pickMed(e, 'ATN').k === 'vdl'); e.eq.vhf = 0; check('Europa ohne VHF: nichts', !R.pickMed(e, 'ATN')); check('FANS weicht aus', R.pickMed(e, 'FANS').k === 'geo'); }
// Antworten je Nachricht: die strengste gilt
const nd = (k, l) => { const s = ses(l || -21, { auto: 0 }); const m = R.uplink(s, k); R.step(s, 30); return { s, m }; };
for (const [k, a] of [['climb', 'WU'], ['down', 'WU'], ['dct', 'WU'], ['sq', 'WU'], ['freq', 'WU'], ['two', 'WU'], ['exp', 'R'], ['max', 'R'], ['can', 'AN'], ['when', 'Y'], ['conf', 'Y'], ['mic', 'N']]) { const { s, m } = nd(k); check('Antwort ' + k, m.need === a, m.need); check('offen ' + k, m.stat === (a === 'N' ? 'closed' : 'open'), m.stat); if (a !== 'N') { R.respond(s, m, R.OPT[a][0]); check('geantwortet ' + k, m.stat === 'sent'); R.step(s, 40); check('zu ' + k, m.stat === 'closed', m.stat); if (['can', 'when', 'exp', 'conf'].includes(k)) { R.step(s, 300); check(k + ' ist keine Freigabe', s.fl === 350 && s.tgt === 350); } } }
{ const { s, m } = nd('two'); R.respond(s, m, 'UNABLE'); R.step(s, 300); check('UNABLE gilt für alles', s.tgt === 350 && s.fl === 350); }
{ const { s, m } = nd('climb'); R.respond(s, m, 'WILCO'); for (let i = 0; i < 200; i++) R.step(s, 1); check('Steigflug', s.fl === 370); const d = last(s, 'dn'); check('Meldung MAINTAINING', /MAINTAINING FL370/.test(d.els[0].t), d.els[0].t); }
// Frist: ATN 100 s, STANDBY beginnt neu, FANS bleibt offen
{ const { s, m } = nd('climb', 1); R.step(s, m.tl + 99 - s.t); check('99 s: offen', m.stat === 'open'); R.step(s, 2); check('101 s: Time-out', m.stat === 'out', m.stat); check('danach keine Antwort', R.respond(s, m, 'WILCO') === null); }
{ const { s, m } = nd('climb', 1); R.step(s, 40); R.respond(s, m, 'STANDBY'); check('STANDBY', m.stat === 'standby' && near(R.leftS(s, m), 100, 0.1)); R.step(s, 90); check('nach STANDBY noch offen', m.stat === 'standby'); R.step(s, 11); check('auch STANDBY läuft ab', m.stat === 'out'); }
{ const { s, m } = nd('climb', -21); R.step(s, 600); check('FANS bleibt offen', m.stat === 'open' && R.leftS(s, m) === null); }
// Anmeldung
{ const s = R.newSes({ nm: R.nmAtLon(5.8) }); R.logon(s, 'LFEE', { bad: 1 }); R.step(s, 90); check('falsche Flugnummer', !s.act && /rejected/i.test(s.volt)); R.logon(s, 'LFEE', {}); R.step(s, 90); check('angemeldet', s.act === 'LFEE'); }
// Übergabe über alle Grenzen
R.UNITS.slice(0, -1).forEach((u, i) => { const s = R.newSes({ nm: u.b - 25, on: u.id }), n = R.UNITS[i + 1]; R.transfer(s, {}); let two = false; for (let t = 0; t < 420; t++) { R.step(s, 1); if (s.act === u.id && s.nxt === n.id && s.inact) two = true; } check('Übergabe ' + u.id + ' → ' + n.id, s.act === n.id && !s.nxt, [s.act, s.nxt]); check('nächste war bereit, aber inaktiv', two); const mo = s.M.find(m => m.els.some(e => e.n === 120)); check('MONITOR vor END SERVICE', mo && s.M.findIndex(m => m.els.some(e => e.n === 161)) > s.M.indexOf(mo)); });
{ const s = ses(-20); R.sendUp(s, [R.um(20, 'FL370')], { unit: 'CZQX', net: 'FANS' }); R.step(s, 60); check('falsche Zentrale abgewiesen', s.M[0].stat === 'reject' && s.tgt === 350 && s.M.some(m => /NOT CURRENT DATA AUTHORITY/.test(m.els[0].t))); }
{ const s = ses(-14.2); R.endService(s); R.step(s, 60); check('END SERVICE ohne Nachfolger', !s.act); }
// Bedingte Freigabe
{ const s = ses(-28.6, { auto: 8 }); R.condUp(s, false, -30); let early = 0; while (R.lonAt(R.nmOf(s)) > -31.5) { R.step(s, 5); if (R.lonAt(R.nmOf(s)) > -29.98 && s.fl > 350) early = 1; } check('Steigen erst ab 30 W', !early && s.fl === 370, s.fl); const w = ses(-28.6, { auto: 8 }); R.condUp(w, true, -30); R.step(w, 240); check('AT übersehen: zu früh', w.fl === 370 && R.lonAt(R.nmOf(w)) > -30); }
// Verspätete Nachricht
{ const s = ses(-36, { auto: 6 }); R.uplink(s, 'max'); R.step(s, 60); check('300 s gesetzt', s.maxd === 300); const m = R.uplink(s, 'climb', { delay: 420 }); R.step(s, 460); check('zu spät: nicht verwenden', m.stat === 'late' && s.tgt === 350); }
// Anfragen
for (const k of ['lvl', 'dct', 'wx']) { const s = ses(-35, { auto: 8 }); R.ask(s, k); check('zweite gleiche Anfrage gesperrt', R.ask(s, k) === null); R.step(s, 120); check('Anfrage beantwortet ' + k, s.M[0].stat === 'closed'); if (k === 'wx') { R.step(s, 900); check('20 NM rechts', near(s.off, 20, 0.5), s.off); } }
{ const s = ses(-35); R.ask(s, 'lvl', { no: 1 }); R.step(s, 200); check('abgelehnt', s.fl === 350 && s.M.some(m => m.els[0].t === 'UNABLE')); }
{ const s = ses(-42); R.mayday(s); R.step(s, 60); check('Notfall sinkt', s.tgt === 100 && s.fl < 350); check('Lotse antwortet', s.M.some(m => m.dir === 'up' && /ROGER/.test(m.els[0].t))); }
{ const s = ses(-4); s.eq.vhf = 0; check('ohne Funk nicht gesendet', R.uplink(s, 'climb').stat === 'fail'); }
// ACARS am Boden
for (const n of [0, R.O.nm]) for (const k in R.AOC) { const s = R.newSes({ nm: n, fl: 0, kt: 0 }); R.acars(s, k); R.step(s, 60); check('ACARS ' + k, s.aoc.del && (!R.AOC[k][2] || s.aoc.got), n); }
// Punkt voraus, RCP
for (let l = 8; l > -68; l -= 2) { const w = R.wpt(ses(l)); check('Punkt liegt voraus', w === 'JFK' || -parseInt(w) < l - 2.5, [l, w]); }
check('RCP 210', R.rcp(75, 45, 75).T === 210 && R.rcp(12, 25, 12).ok95 && !R.rcp(12, 190, 12).ok95 && R.rcp(12, 190, 12).ok && !R.rcp(90, 50, 90).ok);
// Fragen
const seen = new Set(); for (const q of Q.QBANK) { check('Frage vollständig', q.length === 4 && q[2].length === 4 && new Set(q[2]).size === 4 && q[3].length > 10, q[1]); check('Frage doppelt', !seen.has(q[1]), q[1]); seen.add(q[1]); }
const r = R.rng(99); for (let i = 0; i < 1200; i++) { const q = Q.makeQuestion(r, i % 3 ? null : 'calc'); check('Übung', q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && q.c < 4, q); }
console.log(bad ? bad + ' Fehler' : 'alles in Ordnung', '(' + ok + ' Prüfungen)'); process.exit(bad ? 1 : 0);
