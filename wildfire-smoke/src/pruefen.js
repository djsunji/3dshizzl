// Prüft den Rechenkern (05-rechnen.js) mit dem echten Gelände, die Übungsfragen sowie Lektionen, Knöpfe und Beschriftungen.
// Aufruf: node wildfire-smoke/src/pruefen.js
const fs = require('fs'), path = require('path'), J = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), FW = new Function(J('05-rechnen.js') + '\nreturn FW;')();
{ const w = {}; new Function('window', fs.readFileSync(path.join(__dirname, '..', 'sierra-data.js'), 'utf8'))(w); FW.load(w.SIERRA); }
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER', t); } }, E = o => Object.assign({}, FW.E0, o), j = o => FW.judge(E(o)), RANG = { smoke: 0, cu: 1, cg: 2, cb: 3 }, ft = m => m / 0.3048;
// Gelände an bekannten Orten
ok(Math.abs(FW.height(FW.PL.fat[1], FW.PL.fat[2]) - 101) < 15, 'Höhe Fresno'); ok(Math.abs(FW.height(FW.PL.mmh[1], FW.PL.mmh[2]) - 2175) < 80, 'Höhe Mammoth'); ok(Math.abs(FW.height(FW.PL.shaver[1], FW.PL.shaver[2]) - 1640) < 120, 'Höhe Shaver Lake');
// Säule: höher mit mehr Leistung, tieferer Mischungsschicht, mehr Feuchte; tiefer mit Wind
const steigt = (k, L, r) => { let v = r ? 1e9 : 0; for (const x of L) { const t = j({ [k]: x }).top; ok(r ? t <= v + 120 : t >= v - 120, `Obergrenze ${k} ${x}`); v = t; } }; steigt('P', [5, 10, 20, 40, 70, 100, 200, 300, 400]); steigt('hm', [1900, 2500, 3000, 3500, 4000, 4600, 5180]); steigt('rh', [10, 20, 30, 40, 50, 60, 70, 80]); steigt('u', [5, 15, 25, 40, 60], true);
{ let v = 1e9; for (const rh of [10, 20, 30, 40, 50, 60, 70, 85]) { const l = j({ rh }).lcl; ok(l <= v, 'feuchter: tiefere Basis ' + rh); v = l; } }
for (const P of [5, 20, 60, 150, 400]) for (const hm of [1830, 3000, 4100, 5180]) for (const rh of [10, 45, 85]) for (const u of [5, 60]) { const q = j({ P, hm, rh, u }); ok(q.top > FW.GND && q.top < 14500 && q.w > 0 && q.w < 70 && RANG[q.k] !== undefined && q.why, `Säule ${P} ${hm} ${rh} ${u}`); if (q.k !== 'smoke') ok(q.top > q.lcl, 'Wolke über Basis'); if (q.k === 'cb') ok(q.T <= -38, 'Cb kalt'); }
for (const [k, v] of Object.entries({ creek: 'cb', small: 'smoke', dry: 'smoke', lid: 'smoke', windy: 'cb', mid: 'cu' })) ok(FW.judge(FW.CASES[k].e).k === v, 'Lage ' + k);
ok(j({ hm: 2438 }).k === 'smoke' && j({ hm: 3962 }).k === 'cu' && j({ hm: 4572 }).k === 'cb', 'Knöpfe Mischungsschicht'); ok(j({ rh: 15 }).k === 'smoke' && j({ rh: 50 }).k === 'cu' && j({ rh: 70 }).k === 'cb', 'Knöpfe Feuchte');
// Ausbreitung: Fläche wächst, wird genau getroffen, hängt zusammen
{ const R = FW.spread(); for (const a of [2000, 11000, 27000, 35000]) { let c = 0; for (const x of R.A) if (x < a) c++; ok(Math.abs(c * R.ca - a) < 2 * R.ca, 'Fläche ' + a); } let v = 0; for (let t = 8; t <= 22; t += 0.25) { const a = FW.acres(t); ok(a >= v, 'Fläche wächst ' + t); v = a; const h = FW.head(a); ok(Math.hypot(h.x - 3, h.z - 8) < 8, 'Fuss der Säule ' + t); } }
// Der Tag: Rauch, Cumulus, Cumulonimbus, Zusammenbruch, Nacht
{ const s = t => FW.shape(t); ok(s(9).top < 3000 && s(13).j.k === 'smoke' && s(13.8).j.k === 'cu' && s(14.3).j.k === 'cb' && s(17).j.k === 'cb' && s(21).j.k === 'smoke', 'Ablauf'); ok(ft(s(14.3).top) > 35000 && ft(s(17).top) > 38000 && ft(s(17).top) < 42000, 'Höhen'); ok(s(17).base > 5180, 'Basis über 17 000 ft'); ok(s(19.15).gust > 55 && s(17).gust < 25 && s(18.6).rain > 0.4, 'Böen und Regen'); ok(s(17).ts && !s(13).ts, 'Blitze'); for (let t = 8; t <= 22; t += 0.05) { const q = s(t); ok(q.top > 1500 && q.stage >= 0 && q.stage < 6 && q.gust < 72 && q.an >= 0, 'Gestalt ' + t.toFixed(2)); } }
{ const a = FW.sun(12.93), b = FW.sun(19.4), c = FW.sun(8); ok(Math.abs(a.el - 59.3) < 1 && Math.abs(a.az - 180) < 2 && Math.abs(b.el) < 4 && b.az > 265 && c.az < 100, 'Sonne'); }
// Fresno: METAR, Sicht senkrecht und schräg
for (let t = FW.A0; t <= FW.A1 + 1e-6; t += 0.05) { const w = FW.smoke(t), m = FW.metar(t); ok(w.vis > 800 && w.vis < 9000 && w.Td < w.T, 'Rauch ' + t); ok(/^METAR KFAT 0[67]\d{4}Z (00000KT|310\d\dKT) (\d|\d\/\d|\d \d\/\d)SM FU (OVC|BKN|SCT)\d{3} \d\d\/\d\d A29\d\d RMK AO2 FU (OVC|BKN|SCT)\d{3}$/.test(m), 'METAR ' + m); ok(FW.see(w, 760, 120) >= FW.see(w, 209, 3700), 'senkrecht besser ' + t); }
ok(FW.see(FW.smoke(8.5), 760, 120) > 0.3 && FW.see(FW.smoke(8.5), 209, 3700) < 0.02 && FW.see(FW.smoke(16.5), 209, 3700) > 0.1, 'Piste sichtbar'); ok(FW.smi(FW.smoke(8.5).vis) === '3/4' && /OVC010/.test(FW.metar(8.5)), 'Text der Lektion');
ok(Math.abs(FW.RW.hdg - 305.6) < 0.5 && Math.abs(FW.RW.L - FW.RW.len) < 20, 'Piste 29R');
// Die vier Wege
for (const k in FW.WAYS) { const w = FW.WAYS[k]; ok(w.n && w.s && w.why, k); let a = FW.fly(k, 0); for (let p = 0.005; p <= 1; p += 0.005) { const b = FW.fly(k, p); let dh = Math.abs(b.hd - a.hd); dh = Math.min(dh, 2 * Math.PI - dh); ok(dh < 0.3 && Math.hypot(b.x - a.x, b.z - a.z) < 3 && b.ft > 32000, `Weg ${k} ${p.toFixed(3)}`); a = b; } }
{ const w = k => FW.worst(k); ok(w('thr').tb > 0.9 && w('thr').nm < 0.3, 'mitten durch'); ok(w('over').tb > 0.5, 'darüber'); ok(w('lee').tb > 0.5 && w('lee').sml > 0.6, 'Leeseite'); ok(w('up').tb < 0.12 && w('up').nm >= 20 && w('up').sml < 0.1, 'Luvseite'); }
// Übungsfragen
const VIEW = { day: 'wide near fire sat cut', mix: 'wide near sat cut', field: 'ground above final', flight: 'map chase cockpit' }, r = FW.rng(7), seen = new Set();
for (let i = 0; i < 4000; i++) { const q = FW.question(r), v = q.v, m = v.e ? 'mix' : v.rt ? 'flight' : v.view === 'final' ? 'field' : 'day'; ok(q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && q.why, `Frage ${q.q} ${q.a}`); ok(VIEW[m].split(' ').includes(v.view), 'Ansicht ' + v.view); seen.add(q.q.slice(0, 16)); }
ok(seen.size >= 10, 'Arten von Fragen ' + seen.size);
// Lektionen
const src = J('60-lektionen.js'), start = J('70-start.js'), L = new Function(src.slice(src.indexOf('const LESSONS'), src.indexOf('let LES')) + 'return LESSONS;')().filter(l => l.t), zw = (a, b) => v => +v >= a && +v <= b, NA = ['0 °C', '−20 °C', '−40 °C'];
const VAL = { view: v => v, h: zw(8, 22), f: zw(5, 21), p: zw(0, 100), P: zw(5, 400), hm: zw(6000, 17000), rh: zw(10, 85), u: zw(5, 60), case: v => FW.CASES[v], rt: v => FW.WAYS[v], flow: v => /^[01]$/.test(v), emb: v => /^[01]$/.test(v), ring: v => /^[01]$/.test(v), tab: v => /^(fire|field|flight|practice)$/.test(v) };
ok(L.length === 26, 'Anzahl Lektionen ' + L.length); ok(fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8').includes('26 lessons'), 'Zahl in der Beschreibung');
for (const l of L) {
  ok(l.s && l.b && l.x && l.acts.length > 1 && l.set.mode, l.t); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why, 'Frage ' + l.t); ok(VIEW[l.set.mode].split(' ').includes(l.set.view), 'Ansicht ' + l.t);
  for (const [a, t] of l.acts) { const i = a.indexOf(':'), k = a.slice(0, i), v = a.slice(i + 1); ok(t && VAL[k] && VAL[k](v), `Knopf ${a} in ${l.t}`); if (k === 'view') ok(VIEW[l.set.mode].split(' ').includes(v), `Ansicht ${a} in ${l.t}`); if (/^(h|emb|ring)$/.test(k)) ok(l.set.mode === 'day', `Tag in ${l.t}`); if (k === 'f') ok(l.set.mode === 'field', `Zeit in ${l.t}`); if (/^(P|hm|rh|u|case)$/.test(k)) ok(l.set.mode === 'mix', `Mischung in ${l.t}`); if (/^(p|rt)$/.test(k)) ok(l.set.mode === 'flight', `Flug in ${l.t}`); }
  for (const b of l.labels) ok(start.includes(`label('${b}'`) || NA.includes(b) && start.includes(`['${b}'`), `Beschriftung ${b} in ${l.t}`);
}
console.log(`${n - bad} von ${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
