// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Kräfte und Leistung aller vier Muster, Drehmomente, Umkehr der Pedalwirkung,
// Blattabstand der Ka-32, Ineinandergreifen beim K-MAX, Steuereingaben; dazu Lektionen, Knöpfe, Diagramme und Fragen.
// Aufruf: node rotor-configurations/src/pruefen.js
const fs = require('fs'), path = require('path');
const R = require('./js/05-rechnen.js'), { HD, IDS, G, KTM, RAD, flug, momente, P0S, gierW, gierU, spalt, meshD, meshMin, MESHOK, schubS, spitzeH, stell, scheibeP, ueberlapp, dichteP, abst } = R;
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; if (bad < 40) console.log('FEHLER', n, i === undefined ? '' : i); } }
const nah = (n, v, z, t) => check(n + ' ' + z, Math.abs(v - z) <= t, v);

for (const id of IDS) {
  const H = HD[id]; check('Drehsinn ' + id, H.nR === H.dr.length && H.hub.length === H.nR && H.nei.length === H.nR); if (H.nR > 1) check('gegenläufig ' + id, H.dr[0] === -H.dr[1]);
  for (let kt = 0; kt <= H.vne; kt += 5) {
    const c = flug(id, kt), n = id + ' ' + kt + ' kt', T = c.T1.reduce((a, b) => a + b, 0); check('Werte endlich ' + n, [c.P, c.T, ...c.T1, ...c.Q, ...c.vi].every(isFinite)); nah('Schub trägt ' + n, T * Math.cos(c.th) / c.W, 1, H.dl + 0.005); check('Leistung reicht ' + n, !c.lim && c.P > 0, [c.P, H.P]);
    const M = momente(c), s = M.reduce((a, b) => a + b, 0); if (H.nR === 2 && id !== 'tandem') nah('Momente heben sich auf ' + n, s / Math.abs(M[0]), 0, 1e-6); if (id === 'single' && kt < 40) nah('Heckrotor hält ' + n, s / Math.abs(M[0]), 0, 0.01);
    check('Stufe klein ' + n, kt === 0 || Math.abs(c.P - flug(id, kt - 5).P) / H.P < 0.09); for (const t of c.T1) check('Schub positiv ' + n, t > 0);
  }
}
nah('CH-47F im Schweben ausgeglichen', momente(flug('tandem', 0)).reduce((a, b) => a + b, 0), 0, 1);
{ const s = flug('single', 0); check('Heckrotor 5 bis 15 %', s.Pt * 1.04 / s.P > 0.05 && s.Pt * 1.04 / s.P < 0.15, s.Pt / s.P); for (const id of IDS.slice(1)) check('kein Heckrotor ' + id, flug(id, 0).Pt === 0); }
// Koaxial gegen einen Einzelrotor mit gleicher Blattfläche: etwa 5 % weniger (NASA TP-3675)
{ const c = flug('coax', 0), A = Math.PI * HD.coax.R ** 2, e = 1.12 * c.T * Math.sqrt(c.T / (2 * R.RHO0 * A)) + c.pro; nah('Koaxial gegen Einzelrotor', (c.ind + c.pro) / e, 0.95, 0.03); }
for (const kt of [50, 80, 120, 160]) { const c = flug('tandem', kt); check('hinterer Rotor braucht mehr ' + kt, c.indR[1] > c.indR[0] * 1.3); } for (const cg of [-1, 0, 1]) { const c = flug('tandem', 0, { cg }); nah('Schwerpunkt: Schub folgt ' + cg, (c.T1[0] - c.T1[1]) * abst(HD.tandem) / 2 / c.T, cg * 0.9, 0.001); }
nah('Überlappung CH-47F', ueberlapp(HD.tandem), 0.23, 0.02); check('Überlappung Ka-32 ganz', ueberlapp(HD.coax) === 1); for (const id of IDS) check('Fläche von oben ' + id, scheibeP(HD[id]) <= HD[id].nR * Math.PI * HD[id].R ** 2 + 1e-6); check('K-MAX am leichtesten belastet', IDS.every(id => id === 'mesh' || dichteP(HD[id]) > dichteP(HD.mesh) * 2));
// Pedalwirkung
for (const id of ['coax', 'mesh']) { const z = P0S(id); nah('Schweben ' + id, gierW(id, 1), 1, 1e-9); nah('Nullstelle ' + id, gierW(id, z), 0, 1e-9); check('Autorotation verkehrt ' + id, gierW(id, 0) < -0.1); check('Umkehr hilft ' + id, gierU(id, 0, true) > 0.1); let v = -9; for (let p = 0; p <= 1.2; p += 0.02) { const w = gierW(id, p); check('steigt ' + id + p.toFixed(2), w > v); v = w; } }
// Blattabstände
nah('Ka-32 im Stand', spalt(0), 1.40, 0.01); for (let k = 0; k <= 140; k += 5) check('Ka-32 Abstand ' + k, spalt(k) > 1 && spalt(k) < 1.45, spalt(k));
check('K-MAX richtig: frei', meshMin(90) > MESHOK, meshMin(90)); check('K-MAX falsch: Zusammenstoss', meshMin(0) < 0.05); check('K-MAX 30° falsch: knapp frei', meshMin(60) > MESHOK && meshMin(60) < meshMin(90)); check('K-MAX 50° falsch: trifft', meshMin(40) < MESHOK); for (let a = 0; a < 360; a += 5) { nah('Abstand gleich nach halber Drehung ' + a, meshD(a * RAD, 90).d, meshD((a + 180) * RAD, 90).d, 1e-6); check('nie negativ ' + a, meshD(a * RAD, 20).d >= 0); }
nah('Schub nach oben', schubS(), 0.976, 0.001); nah('Blattspitze an der Seite', spitzeH(), 2.55, 0.05);
// Steuerung: Differential Collective nickt den Tandem und giert die andern
check('Tandem Nicken', stell('tandem', { pitch: 1 }).r[0][0] < 0 && stell('tandem', { pitch: 1 }).r[1][0] > 0); check('Tandem Gieren', stell('tandem', { yaw: 1 }).r[0][2] === 1 && stell('tandem', { yaw: 1 }).r[1][2] === -1);
for (const id of ['coax', 'mesh']) { const q = stell(id, { yaw: 1 }).r, m = q.reduce((s, a, i) => s + a[0] * HD[id].dr[i], 0); check('rechtes Pedal dreht nach rechts ' + id, m > 0); nah('Schub bleibt ' + id, q[0][0] + q[1][0], 0, 1e-9); } check('rechtes Pedal: Heckrotor weniger', stell('single', { yaw: 1 }).t < 0); for (const id of IDS) for (const k of ['pitch', 'roll', 'yaw', 'up']) { const a = stell(id, { [k]: 1 }), b = stell(id, { [k]: -1 }); a.r.forEach((r, i) => r.forEach((v, j) => check('spiegelbildlich', v === -b.r[i][j] || (v === 0 && b.r[i][j] === 0)))); }

// Lektionen und Fragen: Texte und Knöpfe
const lies = n => fs.readFileSync(path.join(__dirname, 'js', n), 'utf8'), LT = lies('60-lektionen.js'), Q = lies('65-uebung.js'), CH = lies('50-diagramme.js'), ZE = lies('42-zeichen.js') + lies('05-rechnen.js');
const LESSONS = new Function(LT.slice(0, LT.indexOf('const lessonItems')) + ';return LESSONS;')(), items = LESSONS.filter(l => !l.g), WERT = new Set([...LT.matchAll(/case '(\w+)': (?:return|\{)/g)].map(m => m[1])), BA = LT.slice(LT.indexOf('const SCHALT'));
check('25 Lektionen', items.length === 25, items.length);
for (const l of items) {
  check('Teile ' + l.t, l.s && l.b && l.x && l.acts.length >= 3 && l.set && l.labels.length); check('Frage ' + l.t, l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why); for (const [c] of l.acts) { const k = c.split(':')[0]; check('Knopf ' + l.t + ' ' + c, new RegExp("case '" + k + "'|'" + k + "'").test(BA)); }
  for (const m of l.b.matchAll(/data-v="(\w+)"/g)) check('Wert ' + l.t + ' ' + m[1], WERT.has(m[1])); for (const m of l.b.matchAll(/data-ch="(\w+)"/g)) check('Diagramm ' + l.t + ' ' + m[1], new RegExp('^  ' + m[1] + '\\(', 'm').test(CH)); for (const n of l.labels) check('Schild ' + l.t + ' ' + n, ZE.includes(n) || ZE.includes(n.replace(/^From the .*/, 'From the '))); check('keine Gedankenstriche ' + l.t, !/[–—]/.test(JSON.stringify(l)));
}
check('Rechtschreibung ss', !/ß/.test(LT + Q)); console.log(ok + ' Prüfungen gut, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
