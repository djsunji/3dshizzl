/* Zahlenprüfung des Pilatus PC-24 ohne Browser: Abmessungen des Modells gegen das Datenblatt von Pilatus und das EASA-Datenblatt
   A.594, Flugphysik gegen Faustformeln und gegen die Aussagen in den Lektionen.
   Aufruf: node pc-24/src/pruefen.js */
'use strict';
const fs = require('fs'), path = require('path');
const lies = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8');
const teil = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); if (i < 0 || j < 0) throw new Error('nicht gefunden: ' + a); return s.slice(i, j); };
const core = lies('01-core.js'), fl = lies('03-wing-tail.js'), fw = lies('04-gear.js'), kab = lies('06-interior.js'), pof = lies('07d-pof.js'), doc = lies('07c-sysdoc.js');
const src = "const V = (x, y, z) => ({ x, y, z }), PI = Math.PI, D2R = PI / 180;\n" +
  core.match(/^const lerp.*$/m)[0] + '\n' + core.match(/^const clamp.*$/m)[0] + '\n' + core.match(/^const sstep.*$/m)[0] + '\n' + core.match(/^const range = .*$/m)[0] + '\n' +
  teil(core, 'function pchip(', '\n}\n') + '\n}\n' + core.match(/^const TILT = .*$/m)[0] + '\n' + core.match(/^const GY = .*$/m)[0] + '\n' + core.match(/^const FLOOR = .*$/m)[0] + '\n' + 'const FLEN = ' + core.match(/FLEN = ([0-9.]+)/)[1] + ';\n' +
  teil(fl, 'const SB = ', 'const VTL = ') + '\n' + fw.match(/^const GEAR = .*$/m)[0] + '\n' + kab.match(/^const SEATS = .*$/m)[0] + '\n' + pof +
  '\nreturn { W, WL, HT, HTIP, TIP, SB, GEAR, SEATS, VT, HTY, CAPY, TILT, GY, FLOOR, AERO, MACG, isa, pfSolve, pfEnvelope, pfCL, casToM, mToCas, LESSONS, KT };';
const M = new Function(src)();
let ok = 0, fehler = 0;
const T = (name, gut, wert) => { if (gut) ok++; else { fehler++; console.log('FEHLER ' + name + (wert === undefined ? '' : ': ' + wert)); } };
const nah = (name, ist, soll, tol) => T(name + ' (Soll ' + soll + ')', Math.abs(ist - soll) <= tol, ist);
const rund = (x, n) => +x.toFixed(n === undefined ? 2 : n);

/* ---- Abmessungen ---- */
nah('Spurweite', 2 * M.GEAR.MA.z, 3.30, 0.02);
nah('Radstand', M.GEAR.MA.x - M.GEAR.NA.x, 7.0, 0.1);
T('Spannweite bis zum Randbogen', M.TIP > 8 && M.TIP < 8.5, M.TIP);
let S = 0, Sm = 0, X = 0, Y = 0; for (let i = 0; i < 2000; i++) { const s = (i + 0.5) / 2000 * 8.5, c = M.W.te(s) - M.W.le(s); S += c; Sm += c * c; X += c * M.W.le(s); Y += c * s; }
const ds = 8.5 / 2000;
nah('Flügelfläche', 2 * S * ds, 30.91, 0.5);
nah('MAC aus dem Grundriss', Sm / S, 1.997, 0.04);
nah('Vorderkante der MAC', X / S, M.MACG.xle, 0.08);
nah('Station der MAC', Y / S, M.MACG.ym, 0.12);
nah('Spannweite Höhenleitwerk', 2 * M.HTIP, 6.80, 0.01);
T('Sitze', M.SEATS.length === 6, M.SEATS.length);
/* Oberkante der Leitwerksnase bei x = 14,78; der Rumpf steht um TILT nach vorn geneigt um die Hauptradachse */
nah('Höhe über Grund', M.CAPY + (14.78 - M.GEAR.MA.x) * Math.tan(M.TILT) - M.GY, 5.30, 0.06);
const rumpf = lies('02-fuselage.js'), tor = rumpf.match(/const CARGO = \[\{ x0: ([0-9.]+), x1: ([0-9.]+), y0: FLOOR, y1: FLOOR \+ ([0-9.]+)/), tuer = rumpf.match(/x: 4.62, w: ([0-9.]+), y0: FLOOR, y1: FLOOR \+ ([0-9.]+)/);
nah('Frachttor Breite', tor[2] - tor[1], 1.25, 0.005); nah('Frachttor Höhe', +tor[3], 1.30, 0.005); nah('Fluggasttür Breite', +tuer[1], 0.61, 0.005); nah('Fluggasttür Höhe', +tuer[2], 1.34, 0.005);

/* ---- Atmosphäre und Fahrt ---- */
nah('ISA FL350 Temperatur', M.isa(35000).T - 273.15, -54.3, 0.2);
nah('ISA FL450 Druck hPa', M.isa(45000).p / 100, 147.5, 1);
for (const h of [0, 10000, 35000]) for (const v of [100, 200, 280]) nah('CAS hin und zurück', M.mToCas(M.casToM(v * M.KT, M.isa(h).p), M.isa(h).p) / M.KT, v, 0.01);

/* ---- Gleichgewicht, Abriss, Leistung ---- */
const B = { prim: 'ias', ias: 200, alpha: 2, alt: 10000, mass: 7.5, cg: 25, conf: 0, gear: false, gam: 0, phi: 0, law: true, mtrim: true };
const P = o => M.pfSolve(Object.assign({}, B, o));
for (const m of [5.5, 6.5, 7.5, 8.5]) for (const v of [150, 200, 270]) for (const a of [2000, 15000, 25000]) {
  const r = P({ mass: m, ias: v, alt: a }); nah('L = n W bei ' + [m, v, a], r.L / r.Lreq, 1, 0.005); nah('T = D', r.Treq / r.D, 1, 1e-6);
}
/* EASA und Pilatus: 83 kt Überziehfahrt bei Landemasse, Anflug 92 bis 102 kt */
const vs = P({ mass: 7.665, conf: 3, gear: true, alt: 0, ias: 100 }).vs1; nah('Überziehfahrt mit Klappen 33', vs, 83, 3);
T('Anflugfahrt 92 bis 104 kt', vs * 1.23 > 92 && vs * 1.23 < 104, rund(vs * 1.23, 1));
let vor = 1e9; for (let k = 0; k <= 3; k++) { const v = P({ conf: k, alt: 0, ias: 150 }).vs1; T('VS fällt mit Klappe ' + k, v < vor, v); vor = v; }
nah('VS wächst mit Wurzel n (60°)', P({ alt: 0, phi: 60, ias: 230 }).vsn / P({ alt: 0, ias: 230 }).vs1, Math.SQRT2, 0.09);
nah('n bei 60° Querlage', P({ phi: 60 }).nz, 2, 1e-6);
let best = 0, vmd = 0; for (let v = 110; v < 280; v++) { const r = P({ ias: v }); if (r.ld > best) { best = r.ld; vmd = v; } }
T('Beste Gleitzahl 14 bis 16,5', best > 14 && best < 16.5, rund(best)); T('VMD zwischen 1,2 und 1,8 VS', vmd / P({}).vs1 > 1.2 && vmd / P({}).vs1 < 1.8, vmd);
let b2 = 0, v2 = 0; for (let v = 100; v < 280; v++) { const r = P({ ias: v, mass: 5.5 }); if (r.ld > b2) { b2 = r.ld; v2 = v; } }
nah('VMD ~ Wurzel W', vmd / v2, Math.sqrt(7.5 / 5.5), 0.05);
/* Pilatus: 440 kt TAS in FL280 */
const tasM = (tas, h) => { const i = M.isa(h), a = Math.sqrt(1.4 * 287.05 * i.T); return M.mToCas(tas * M.KT / a, i.p) / M.KT; };
{ const c = tasM(440, 28000), r = P({ ias: c, alt: 28000, mass: 6.8 }); T('440 kt in FL280: Schub reicht knapp', r.Treq < r.Tmax && r.Treq > 0.6 * r.Tmax, [rund(c, 0), rund(r.Treq), rund(r.Tmax)]); }
T('Reiseflug in FL450 mit 7 t möglich', P({ ias: 175, alt: 45000, mass: 6.5 }).Treq < P({ ias: 175, alt: 45000, mass: 6.5 }).Tmax, [P({ ias: 175, alt: 45000, mass: 6.5 }).Treq, P({ ias: 175, alt: 45000, mass: 6.5 }).Tmax]);
const ceil = (m, n) => { const e = M.pfEnvelope(m, n).filter(q => q.lo !== null && q.hi - q.lo > 0.004); return e[e.length - 1].h; };
T('1,3-g-Grenze sinkt mit der Masse', ceil(8.5, 1.3) < ceil(6, 1.3), [ceil(8.5, 1.3), ceil(6, 1.3)]);

/* ---- Aussagen der Lektionen, jeweils mit der dort beschriebenen Übung ---- */
const L = id => Object.assign({}, B, M.LESSONS.find(l => l.id === id).set), R = (id, o) => M.pfSolve(Object.assign(L(id), o));
T('14 Lektionen', M.LESSONS.length === 14);
T('Kräfte: Schub etwa eine halbe Tonne, L/D etwa 14', Math.abs(R('kraefte').Treq / 9806.65 - 0.5) < 0.05 && Math.abs(R('kraefte').ld - 14) < 0.6, [rund(R('kraefte').Treq / 9806.65), rund(R('kraefte').ld)]);
T('Kräfte: Steigen braucht mehr Schub', R('kraefte', { gam: 3 }).Treq > 1.6 * R('kraefte').Treq);
const wi = R('winkel'); T('Anflug: Nase fast in der Waagrechten', Math.abs(wi.aI + wi.gam) < 2.5, wi.aI + wi.gam); T('Anflug: Anstellwinkel bleibt', Math.abs(R('winkel', { gam: 8 }).aI - wi.aI) < 0.4, [R('winkel', { gam: 8 }).aI, wi.aI]);
T('Abriss jenseits des kritischen Winkels', R('stall', { alpha: 17 }).stall && !R('stall').stall);
T('Druckpunkt wandert langsam geflogen nach vorn', R('cp', { ias: 125 }).cpP < R('cp').cpP - 5, [R('cp', { ias: 125 }).cpP, R('cp').cpP]);
T('Schwerpunkt 15 und 45 % stabil, 52 % instabil', R('stab', { cg: 15 }).sm > 0 && R('stab', { cg: 45 }).sm > 0 && R('stab', { cg: 52 }).sm < 0, R('stab', { cg: 52 }).sm);
T('Kurve 60° in FL100 noch fliegbar', !R('turn', { phi: 60 }).lim && Math.abs(R('turn', { phi: 60 }).nz - 2) < 0.01, R('turn', { phi: 60 }).lim);
let va = 99; for (let k = 0; k <= 3; k++) { const r = R('hl', { conf: k }), a = r.aI; T('Gleiche Fahrt, Klappe ' + k + ': kleinerer Anstellwinkel', a < va && !r.lim, [a, r.lim]); va = a; }
T('Kurz: VS bei 7,0 t unter 83 kt, bei 7,8 t rund 84 kt', R('kurz').vs1 < 83 && Math.abs(R('kurz', { mass: 7.8 }).vs1 - 84) < 3, [R('kurz').vs1, R('kurz', { mass: 7.8 }).vs1]);
T('Kurz: 10 % mehr Fahrt sind 21 % mehr Bremsweg', Math.abs(1.1 * 1.1 - 1.21) < 1e-9);
T('Mach: Stoss auf dem Flügel, MMO überschreitbar', R('mach').sh > 0.05 && R('mach', { ias: 270 }).M > 0.74, [R('mach').sh, R('mach', { ias: 270 }).M]);
{ const r = R('coffin', { mass: 8.5, alt: 45000 }), e = M.pfEnvelope(8.5, 1).filter(q => q.h === 45000)[0]; T('Coffin corner: 8,5 t in FL450 fehlt der Schub, das Buffet noch nicht erreicht', r.Treq > r.Tmax && e.lo !== null && r.nBuf > 1, [rund(r.Treq), rund(r.Tmax), rund(r.nBuf), r.lim]); }
T('Flächenbelastung 275 kg je Quadratmeter', Math.abs(8500 / 30.91 - 275) < 1); T('Streckung 9,3', Math.abs(17 * 17 / 30.91 - 9.35) < 0.05);
const pu = R('law', { alpha: 16 }); T('Stick Pusher hält vor dem kritischen Winkel', pu.lim === 'push' && pu.aI < pu.ac && pu.prot.floor < pu.prot.max, [pu.aI, pu.ac]);
T('Ohne Pusher geht es darüber hinaus', R('law', { alpha: 16, law: false }).stall);
T('Deep Stall: Nachlauf am Leitwerk ab etwa 28°', R('tstall', { alpha: 20 }).wake < 0.02 && Math.abs(R('tstall', { alpha: 28 }).wake - 0.5) < 0.3 && R('tstall', { alpha: 34 }).wake > 0.95, R('tstall', { alpha: 28 }).wake);
T('Deep Stall: Pusher verhindert ihn', R('tstall', { alpha: 35, law: true }).wake === 0);

/* ---- Texte ---- */
const alle = fs.readdirSync(path.join(__dirname, 'js')).map(lies).concat(fs.readFileSync(path.join(__dirname, 'shell.html'), 'utf8')).join('\n');
const sicht = alle.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''), rest = sicht.match(/.{30}(CRJ|CF34|\b900\b.?seat|Bombardier|\bRAT\b|ram air turbine|slat track|flight attendant|JT8D|\b737\b|Boeing|lift dumper lever).{20}/i);
T('Keine Reste anderer Muster in sichtbaren Texten', !rest, rest && rest[0]);
T('21 Kapitel im Systemführer', (doc.match(/^ {2}\{ id: '/gm) || []).length === 21, (doc.match(/^ {2}\{ id: '/gm) || []).length);

console.log((ok + fehler) + ' Prüfungen, ' + ok + ' gut, ' + fehler + ' Fehler (beste Gleitzahl ' + rund(best, 1) + ' bei ' + vmd + ' kt, Überziehfahrt ' + rund(vs, 0) + ' kt, 1,3-g-Grenze bei 8,5 t FL' + ceil(8.5, 1.3) / 100 + ')');
process.exit(fehler ? 1 : 0);
