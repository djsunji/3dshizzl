// Prüft den Leser für METAR und TAF (js/05-metar.js) ohne Browser: Gruppen, Ableitungen, TAF-Zeiten, Zufallswetter.
// Aufruf: node metar/src/pruefen.js
const M = require('./js/05-metar.js');
let ok = 0, bad = 0;
function check(name, cond, info) { if (cond) ok++; else { bad++; console.log('FEHLER', name, info === undefined ? '' : JSON.stringify(info)); } }

// Ein ganzes METAR
let r = M.parseMetar('METAR LSZH 151320Z 24012G25KT 210V280 3000 1200SW R14/0550N R16/P2000 -SHRA BR FEW008 BKN015CB OVC040 08/07 Q1003 RETSRA WS R14 TEMPO 0800 +TSRA BKN008CB=');
const W = r.W;
check('keine Fehler', r.errors === 0, r.groups.filter(g => g.bad));
check('Wind', W.wind.dir === 240 && W.wind.spd === 12 && W.wind.gust === 25 && W.wind.from === 210 && W.wind.to === 280, W.wind);
check('Sicht', W.vis === 3000 && W.visMin.m === 1200 && W.visMin.d === 'SW');
check('RVR', W.rvr.length === 2 && W.rvr[0].m === 550 && W.rvr[0].tend === 'N' && W.rvr[1].pre === 'P');
check('Wetter', W.wx.length === 2 && W.wx[0].int === '-' && W.wx[0].desc === 'SH' && W.wx[1].ph[0] === 'BR', W.wx);
check('Wolken', W.clouds.length === 3 && W.clouds[1].type === 'CB' && W.clouds[1].ft === 1500);
check('Temperatur', W.t === 8 && W.td === 7 && W.qnh === 1003);
check('RE und WS', W.recent[0] === 'TSRA' && W.ws[0] === 'R14');
check('Ceiling BKN015', M.ceiling(W).ft === 1500);
check('Trend TEMPO', W.trend[0].type === 'TEMPO' && W.trend[0].W.vis === 800 && W.trend[0].W.clouds[0].ft === 800 && W.vis === 3000, W.trend[0].W);
check('kein CAVOK', !M.cavokOk(W).ok);
check('CTR VFR nicht', !M.ctrVfr(W).ok);
check('Niederschlag', M.precip(W).k === 'rain' && M.precip(W).sh);
check('Text', /Light rain showers/.test(M.wxText(M.wxOf('-SHRA'))), M.wxText(M.wxOf('-SHRA')));
check('Text VCTS', /vicinity/.test(M.wxText(M.wxOf('VCTS'))));
check('FZFG', M.wxText(M.wxOf('FZFG')) === 'Freezing fog', M.wxText(M.wxOf('FZFG')));

// CAVOK, VRB, Minus, NSC, VV, AUTO
r = M.parseMetar('LSZH 150650Z VRB02KT CAVOK M03/M05 Q1031 NOSIG');
check('CAVOK', r.errors === 0 && r.W.cavok && r.W.vis === 10000 && r.W.wind.vrb && r.W.t === -3 && r.W.td === -5 && r.W.trend[0].type === 'NOSIG', r);
check('CAVOK ok', M.cavokOk(r.W).ok);
r = M.parseMetar('METAR LSZH 150620Z AUTO 00000KT 0150 R14/0275V0450U R16/0300D FG VV001 01/01 Q1028');
check('Nebel', r.errors === 0 && r.W.wind.calm && r.W.vis === 150 && r.W.vv === 100 && r.W.rvr[0].m2 === 450 && r.W.rvr[0].tend === 'U', r.groups.filter(g => g.bad));
check('Ceiling VV', M.ceiling(r.W).ft === 100 && M.ceiling(r.W).by === 'VV');
check('Nebelart', M.obscKind(r.W) === 'FG');
r = M.parseMetar('LSZH 151150Z 05018G30KT 9999 NSC 04/M06 Q1030');
check('NSC', r.errors === 0 && r.W.nsc && !r.W.clouds.length && M.ceiling(r.W) === null);
check('CTR VFR ok', M.ctrVfr(r.W).ok);
const rw = M.rwyWind(r.W, 137);
check('Seitenwind 14', Math.abs(rw.cross - 18 * Math.sin(87 * Math.PI / 180)) < 0.01 && rw.side === 'left', rw);
r = M.parseMetar('KJFK 151351Z 31015KT 1 1/2SM BR OVC008 05/04 A2992');
check('US-Format', r.errors === 0 && Math.abs(r.W.vis - 2414) < 5 && r.W.qnh === 1013, r);
r = M.parseMetar('LSZH 151320Z 24008MPS 9999 FEW040 15/05 Q1015');
check('MPS', r.W.wind.spd === 16, r.W.wind);
r = M.parseMetar('LSZH 151320Z 24008KT 9999 XYZ FEW040 15/05 Q1015');
check('Fehler erkannt', r.errors === 1 && r.groups.find(g => g.bad).g === 'XYZ');

// TAF
const F = M.parseTaf('TAF LSZH 151100Z 1512/1618 24010KT 9999 FEW030 BKN060 TX12/1514Z TN03/1606Z BECMG 1518/1520 VRB03KT 5000 BR BKN012 TEMPO 1600/1608 0300 FG VV002 PROB30 TEMPO 1514/1517 SHRA BKN025TCU FM161200 27015G28KT 9999 -RA SCT015 BKN030');
check('TAF ohne Fehler', F.errors === 0, F.groups.filter(g => g.bad));
check('Gültigkeit 30 h', F.v.len === 30, F.v);
check('Änderungen', F.changes.length === 4 && F.changes[2].type === 'PROB' && F.changes[2].tempo && F.changes[3].type === 'FM' && F.changes[3].a === 24, F.changes.map(c => [c.type, c.a, c.b]));
let a = M.tafAt(F, 2);
check('TAF 14 Uhr', a.W.vis === 10000 && a.W.clouds.length === 2 && !a.W.wx.length);
a = M.tafAt(F, 3, { tempo: true });
check('TAF PROB TEMPO', a.W.wx[0].desc === 'SH' && a.W.clouds[0].type === 'TCU' && a.W.clouds.length === 1, a.W);
a = M.tafAt(F, 7);
check('TAF BECMG läuft', a.becoming.length === 1 && a.W.vis === 10000);
a = M.tafAt(F, 9);
check('TAF nach BECMG', a.W.vis === 5000 && a.W.wind.vrb && a.W.clouds[0].ft === 1200 && a.W.wx[0].ph[0] === 'BR', a.W);
a = M.tafAt(F, 14, { tempo: true });
check('TAF TEMPO FG', a.W.vis === 300 && a.W.vv === 200 && a.W.wx[0].ph[0] === 'FG', a.W);
const b2 = M.tafAt(F, 15, { tempo: true });
check('TEMPO nicht kumuliert', b2.W.wx.length === 1, b2.W.wx);
a = M.tafAt(F, 25);
check('TAF FM', a.W.wind.dir === 270 && a.W.wind.gust === 28 && a.W.wx[0].ph[0] === 'RA' && a.W.clouds.length === 2, a.W);
check('TX TN', F.W.tx.length === 2 && F.W.tx[1].v === 3 && F.W.tx[1].at === 18);

// Zufallswetter: liest sich fehlerfrei zurück
let rt = 0;
for (let s = 1; s <= 600; s++) {
  const z = M.random(s), txt = M.write(z.W), q = M.parseMetar(txt);
  if (q.errors || M.write(q.W) !== txt) { rt++; if (rt < 4) console.log('Rundweg', z.kind, txt, '→', M.write(q.W), q.groups.filter(g => g.bad)); }
}
check('Zufallswetter zurückgelesen', rt === 0, rt);
for (const k of M.KINDS) { const z = M.random(3, k); check('Art ' + k, z.kind === k && M.parseMetar(M.write(z.W)).errors === 0, M.write(z.W)); }

console.log(ok + ' Prüfungen gut, ' + bad + ' Fehler');
process.exit(bad ? 1 : 0);
