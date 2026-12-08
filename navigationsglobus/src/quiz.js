// ---------- exercises: questions with checked answers for every topic ----------
const QKEY = 'navglobus.quiz.v1';
const TOPICS = { pos: 'Position', dep: 'Departure', conv: 'Convergency', gc: 'Grosskreis', var: 'Variation', chart: 'Karten', time: 'Zeit' };
const TKEYS = Object.keys(TOPICS);
const QZ = { topic: 'all', cur: null, q: null, done: false, res: null, n: 0, stats: {}, bags: {}, order: [], own: null };
const quizOwn = q => !!(q && q.set && q.set.A);                       // the question brings its own points for the globe
// Construction on the globe: only once the question is answered. A calculation without points of its own has nothing to show there,
// so the globe stays neutral; a question of understanding is illustrated with the person's own points (QZ.own).
const quizMode = () => QZ.done && QZ.q && (quizOwn(QZ.q) || QZ.q.kind === 'mc') ? QZ.q.mode : 'quiz';
// Points that are not drawn: those that would give the answer away, and those that have nothing to do with the question.
const quizHide = () => !QZ.q ? '' : !quizOwn(QZ.q) ? (QZ.done && QZ.q.kind === 'mc' ? '' : 'AB') : QZ.done ? '' : QZ.q.hide || '';

function dice(seed) {                                    // small seeded generator, so a reload shows the same question again
  let a = seed >>> 0;
  const rnd = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const int = (lo, hi) => lo + floor(rnd() * (hi - lo + 1));
  return { rnd, int, bool: () => rnd() < .5, pick: arr => arr[floor(rnd() * arr.length)],
    mix: arr => { const o = arr.slice(); for (let i = o.length - 1; i > 0; i--) { const j = floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; } };
}
const QC = CAPS.filter(k => k.r >= 5);                   // capitals used in questions
let quizMiss = 0;                                        // counts searches that found no suitable capital (for the tests)
const capPick = (d, ok) => { for (let n = 0; n < 500; n++) { const k = d.pick(QC); if (!ok || ok(k)) return k; } quizMiss++; return QC[0]; };
const capPair = (d, ok) => { for (let n = 0; n < 3000; n++) { const a = d.pick(QC), b = d.pick(QC); if (a !== b && ok(a, b, nav(a, b))) return [a, b]; } quizMiss++; return [QC[0], QC[1]]; };

// wording helpers
const esc = s => String(s).replace(/[&<>]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[ch]));
const w180 = x => { const v = wrap180(x); return v === -180 ? 180 : v; };
const m1440 = v => (v % 1440 + 1440) % 1440;
const w720 = v => m1440(v + 720) - 720;                 // difference of two times of day in minutes, shorter way
const trk0 = v => String(round(wrap360(v)) % 360).padStart(3, '0') + '°';
const trkF = v => abs(v - round(v)) < .05 ? trk0(v) : fTrk(v);
const cq = k => k.city + ' (' + fLat(k.lat) + NB + fLon(k.lon) + ')';
const pq = p => (abs(p.lat) < 1e-9 ? '0°' : sLat(p.lat)) + NB + sLon(p.lon);
const ang = v => abs(v - round(v)) < 1e-6 ? round(abs(v)) + '°' : fDM(v);
const fV = v => abs(v) + '°' + (v < 0 ? 'W' : 'E');
const f4 = v => v.toFixed(4).replace('-', '−');
const p4 = v => v < 0 ? '(' + f4(v) + ')' : f4(v);
const hemi = lat => lat < 0 ? 'Südhalbkugel' : 'Nordhalbkugel';
const dayNote = raw => raw >= 1440 ? ' (Folgetag)' : raw < 0 ? ' (Vortag)' : '';
const lonTime = lon => ['Länge in Zeit: ' + fLon(lon) + ' × 4 min je Grad', hm0(lon / 15) + NB + 'h'];
const dateDE = ms => new Date(ms).toLocaleDateString('de-CH', { timeZone: 'UTC', day: 'numeric', month: 'long' });
function dlonRow(l1, l2) {                               // one line that explains the shorter difference of longitude
  const dl = w180(l2 - l1), a = abs(l1), b = abs(l2), out = ang(dl) + NB + EW(dl);
  if (l1 * l2 >= 0) return ['ch.long = ' + ang(max(a, b)) + ' − ' + ang(min(a, b)), out];
  if (a + b <= 180) return ['ch.long = ' + ang(a) + ' + ' + ang(b) + ', weil eine Länge E und eine W ist', out];
  return ['ch.long = 360° − (' + ang(a) + ' + ' + ang(b) + '), kürzerer Weg über den 180°-Meridian', out];
}
function lonMove(lon, dl, s) {                           // new longitude after moving dl degrees east (s = 1) or west (s = -1)
  const res = wrap180(lon + s * dl), a = abs(lon), away = s * lon > 0 || a < 1e-9, side = lon >= 0 ? 'E' : 'W', dir = s > 0 ? 'Osten' : 'Westen';
  if (away && a + dl <= 180) return [['Nach ' + dir + ' auf der ' + side + '-Seite: Länge + ch.long = ' + ang(a) + ' + ' + ang(dl), fLon(res), 't']];
  if (away) return [['Nach ' + dir + ' auf der ' + side + '-Seite: Länge + ch.long = ' + ang(a) + ' + ' + ang(dl), ang(a + dl)], ['Mehr als 180°: 360° − ' + ang(a + dl) + ', die Seite wechselt', fLon(res), 't']];
  if (dl <= a) return [['Nach ' + dir + ' auf der ' + side + '-Seite: Länge − ch.long = ' + ang(a) + ' − ' + ang(dl), fLon(res), 't']];
  return [['Über den Nullmeridian: ch.long − Länge = ' + ang(dl) + ' − ' + ang(a) + ', die Seite wechselt', fLon(res), 't']];
}
function pairDeg(d, la0, la1, dla, dl0, dl1) {           // two positions in whole degrees on one hemisphere
  const s = d.rnd() < .7 ? 1 : -1, la = d.int(la0, la1), lb = clamp(la + d.int(-dla, dla), 5, 78), l1 = d.int(-170, 170), dl = d.int(dl0, dl1) * (d.bool() ? 1 : -1);
  return [{ lat: s * la, lon: l1 }, { lat: s * lb, lon: w180(l1 + dl) }];
}
const convRule = n => hemi(n.mlat) + ', Flug nach ' + (n.dlon >= 0 ? 'Osten' : 'Westen') + ': Der Grosskreiskurs nimmt ' + (n.convS > 0 ? 'zu' : 'ab');
const convRows = (A, B, n) => [dlonRow(A.lon, B.lon), ['Mittelbreite = (' + ang(A.lat) + ' + ' + ang(B.lat) + ') ÷ 2', fDeg(abs(n.mlat), 2) + NB + NS(n.mlat)],
  ['Convergency = ch.long × sin Mittelbreite = ' + abs(n.dlon).toFixed(2) + ' × ' + abs(sin(n.mlat * RAD)).toFixed(4), fDeg(n.conv)]];
function gcToMer(A, trk, lon2) {                         // where the great circle that leaves A on track trk meets the meridian lon2
  const a = V(A.lat, A.lon), f = s => wrap180(LL(dest(a, trk, s)).lon - lon2); let s0 = 0, f0 = f(0);
  for (let s = .5; s <= 85; s += .5) {
    const f1 = f(s);
    if (f0 * f1 <= 0 && abs(f0 - f1) < 90) { let lo = s0, hi = s; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; } return LL(dest(a, trk, (lo + hi) / 2)); }
    s0 = s; f0 = f1;
  }
  return null;
}
const varAt = k => magF(k.lat)(k.lon).d;
const capVar = d => capPick(d, k => abs(k.lat) < 66 && abs(round(varAt(k))) >= 2);
const varRule = (v, toMag) => v < 0 ? 'Variation West: ' + (toMag ? 'von True zu Magnetic addieren («West is best»)' : 'von Magnetic zu True abziehen')
  : 'Variation Ost: ' + (toMag ? 'von True zu Magnetic abziehen («East is least»)' : 'von Magnetic zu True addieren');

// ---------- the questions; every generator draws all its numbers from the seeded dice ----------
const GEN = {
  pos: [
    d => {                                               // ch.lat between two capitals
      const [a, b] = capPair(d, (a, b, n) => abs(n.dlat) > 3), n = nav(a, b), opp = a.lat * b.lat < 0, x = abs(a.lat), y = abs(b.lat);
      return { mode: 'pos', set: { A: a, B: b }, kind: 'lat', ans: n.dlat, tol: .6 / 60, fmt: v => fDM(v) + NB + NS(v), label: 'ch.lat mit Richtung N oder S', eg: '12 30 S',
        text: 'Wie gross ist der Breitenunterschied (ch.lat) von ' + cq(a) + ' nach ' + cq(b) + '?',
        steps: [[opp ? 'Verschiedene Halbkugeln: ch.lat = ' + fDM(x) + ' + ' + fDM(y) : 'Gleiche Halbkugel: ch.lat = ' + fDM(max(x, y)) + ' − ' + fDM(min(x, y)), fDM(n.dlat)],
          [b.city + ' liegt ' + (n.dlat > 0 ? 'nördlicher' : 'südlicher') + ' als ' + a.city, fDM(n.dlat) + NB + NS(n.dlat), 't'],
          ['als Distanz entlang des Meridians: ' + fInt(abs(n.dlat) * 60) + '′ × 1 NM', fNM(abs(n.dlat) * 60)]] };
    },
    d => {                                               // distance along a meridian
      const lon = d.int(-17, 18) * 10, ka = d.int(-390, 390); let kb = ka + 60;
      for (let i = 0; i < 60; i++) { const k = d.int(-480, 480); if (abs(k - ka) >= 30 && abs(k - ka) <= 420) { kb = k; break; } }
      const la = ka / 6, lb = kb / 6, nm = abs(kb - ka) * 10, opp = la * lb < 0, x = abs(la), y = abs(lb);
      return { mode: 'pos', set: { A: { lat: la, lon }, B: { lat: lb, lon } }, kind: 'num', unit: 'NM', label: 'Distanz', ans: nm, tol: 1, fmt: fNM,
        text: 'A liegt auf ' + fLat(la) + ', B auf ' + fLat(lb) + ', beide auf dem Meridian ' + sLon(lon) + '. Wie viele NM sind es von A nach B entlang des Meridians?',
        steps: [[opp ? 'Verschiedene Halbkugeln: ch.lat = ' + fDM(x) + ' + ' + fDM(y) : 'Gleiche Halbkugel: ch.lat = ' + fDM(max(x, y)) + ' − ' + fDM(min(x, y)), fDM(nm / 60)],
          ['in Bogenminuten: ' + floor(nm / 60) + ' × 60′ + ' + nm % 60 + '′', fInt(nm) + '′'], ['1′ auf dem Meridian = 1 NM', fNM(nm), 't']] };
    },
    d => {                                               // ch.long between two capitals, sometimes across the 180° meridian
      const cross = d.rnd() < .4, [a, b] = capPair(d, (a, b, n) => abs(n.dlon) > 5 && abs(n.dlon) < 175 && (abs(b.lon - a.lon) > 180) === cross), n = nav(a, b);
      return { mode: 'pos', set: { A: a, B: b }, kind: 'lon', ans: n.dlon, tol: .6 / 60, fmt: v => fDM(v) + NB + EW(v), label: 'ch.long mit Richtung E oder W', eg: '37 15 W',
        text: 'Wie gross ist der Längenunterschied (ch.long) von ' + cq(a) + ' nach ' + cq(b) + ', auf dem kürzeren Weg?',
        steps: [dlonRow(a.lon, b.lon), [b.city + ' liegt auf dem kürzeren Weg ' + (n.dlon > 0 ? 'östlich' : 'westlich') + ' von ' + a.city, fDM(n.dlon) + NB + EW(n.dlon), 't']] };
    },
    d => {                                               // latitude after flying due north or south
      const a = capPick(d, k => abs(k.lat) < 62), s = d.bool() ? 1 : -1; let nm = 600;
      for (let i = 0; i < 60; i++) { const v = d.int(30, 360) * 10; if (abs(a.lat + s * v / 60) <= 80) { nm = v; break; } }
      const lat = a.lat + s * nm / 60, dl = nm / 60, toEq = s * a.lat < 0, over = a.lat * lat < 0, x = abs(a.lat);
      return { mode: 'pos', set: { A: a, B: { lat, lon: a.lon } }, hide: 'B', kind: 'lat', ans: lat, tol: 1.01 / 60, fmt: fLat, label: 'Breite mit N oder S', eg: '12 30 S',
        text: 'Ein Flugzeug startet in ' + cq(a) + ' und fliegt ' + fInt(nm) + NB + 'NM genau nach ' + (s > 0 ? 'Norden (TT 360°)' : 'Süden (TT 180°)') + '. Auf welcher Breite ist es dann?',
        steps: [['ch.lat = ' + fInt(nm) + ' NM ÷ 60 NM je Grad', fDM(dl) + NB + (s > 0 ? 'N' : 'S')],
          [!toEq ? 'Vom Äquator weg: Breite + ch.lat = ' + fDM(x) + ' + ' + fDM(dl) : over ? 'Über den Äquator auf die andere Halbkugel: ch.lat − Breite = ' + fDM(dl) + ' − ' + fDM(x) : 'Zum Äquator hin: Breite − ch.lat = ' + fDM(x) + ' − ' + fDM(dl), fLat(lat), 't']] };
    },
    d => {                                               // antipode
      const a = capPick(d, k => abs(k.lon) > 1), ans = wrap180(a.lon + 180);
      return { mode: 'pos', set: { A: a, B: { lat: -a.lat, lon: ans } }, hide: 'B', kind: 'lon', ans, tol: .6 / 60, fmt: fLon, label: 'Länge mit E oder W', eg: '037 15 W',
        text: 'Welche Länge hat der Antipodenpunkt von ' + cq(a) + ', also der Ort genau auf der Gegenseite der Erde?',
        steps: [['Länge: 180° − ' + fDM(a.lon), fDM(180 - abs(a.lon))], ['Die Seite wechselt von ' + (a.lon >= 0 ? 'E nach W' : 'W nach E'), fLon(ans), 't'],
          ['Breite: gleicher Betrag auf der anderen Halbkugel', fLat(-a.lat)]] };
    },
    d => {                                               // longitude of B from ch.long, often across the 180° meridian
      const a = capPick(d, k => abs(k.lon) > 60 && abs(k.lon) < 172), s0 = a.lon > 0 ? 1 : -1, over = d.rnd() < .7;
      const dl = over ? min(1020, ceil((180 - abs(a.lon)) * 6) + 30 + d.int(0, 300)) / 6 : d.int(60, 300) / 6, s = over ? s0 : -s0, ans = wrap180(a.lon + s * dl);
      return { mode: 'pos', set: { A: a, B: { lat: a.lat, lon: ans } }, hide: 'B', kind: 'lon', ans, tol: .6 / 60, fmt: fLon, label: 'Länge mit E oder W', eg: '037 15 W',
        text: 'B liegt auf derselben Breite wie ' + cq(a) + '. Der Längenunterschied (ch.long) von dort nach B beträgt ' + fDM(dl) + NB + (s > 0 ? 'E' : 'W') + '. Auf welcher Länge liegt B?',
        steps: lonMove(a.lon, dl, s) };
    }
  ],
  dep: [
    d => {                                               // departure on a parallel
      const lat = d.int(20, 70) * (d.bool() ? 1 : -1), l1 = d.int(-170, 170), dl = d.int(8, 60) * (d.bool() ? 1 : -1), l2 = w180(l1 + dl), dep = abs(dl) * 60 * cos(lat * RAD);
      return { mode: 'dep', set: { A: { lat, lon: l1 }, B: { lat, lon: l2 } }, kind: 'num', unit: 'NM', label: 'Departure', ans: dep, tol: 1, rel: .01, fmt: fNM,
        text: 'Wie gross ist die Departure zwischen den Meridianen ' + sLon(l1) + ' und ' + sLon(l2) + ' auf dem Breitenkreis ' + sLat(lat) + '?',
        steps: [dlonRow(l1, l2), ['in Bogenminuten: ' + abs(dl) + ' × 60', fInt(abs(dl) * 60) + '′'],
          ['Departure = ch.long (′) × cos Breite = ' + fInt(abs(dl) * 60) + ' × ' + cos(lat * RAD).toFixed(4), fNM(dep), 't']] };
    },
    d => {                                               // new longitude after flying east or west along a parallel
      const a = capPick(d, k => abs(k.lat) > 15 && abs(k.lat) < 62), s = d.bool() ? 1 : -1, nm = d.int(20, 120) * 10, cl = cos(a.lat * RAD), dl = nm / 60 / cl, ans = wrap180(a.lon + s * dl);
      return { mode: 'dep', set: { A: a, B: { lat: a.lat, lon: ans } }, hide: 'B', kind: 'lon', ans, tol: 3.01 / 60, fmt: fLon, label: 'Länge mit E oder W', eg: '037 15 W',
        text: 'Ein Flugzeug startet in ' + cq(a) + ' und fliegt ' + fInt(nm) + NB + 'NM entlang des Breitenkreises nach ' + (s > 0 ? 'Osten (TT 090°)' : 'Westen (TT 270°)') + '. Welche Länge erreicht es?',
        steps: [['ch.long (′) = Departure ÷ cos Breite = ' + fInt(nm) + ' ÷ ' + cl.toFixed(4), (dl * 60).toFixed(1) + '′'], ['in Grad und Minuten', fDM(dl) + NB + (s > 0 ? 'E' : 'W')]].concat(lonMove(a.lon, dl, s)) };
    },
    d => {                                               // latitude from a departure
      const s = d.rnd() < .7 ? 1 : -1, lat = d.int(25, 72), dl = d.pick([5, 10, 15, 20, 30]), dep = round(dl * 60 * cos(lat * RAD)), ans = acos(dep / (dl * 60)) * DEG, l1 = d.int(-17, 14) * 10;
      return { mode: 'dep', set: { A: { lat: s * lat, lon: l1 }, B: { lat: s * lat, lon: l1 + dl } }, hide: 'AB', kind: 'num', unit: '°', label: 'Breite', ans, tol: .3, fmt: v => fDeg(v),
        text: 'Zwei Meridiane mit ' + dl + '° Längenunterschied liegen auf einem Breitenkreis ' + fInt(dep) + NB + 'NM auseinander. Auf welcher Breite liegt dieser Breitenkreis?',
        steps: [['ch.long = ' + dl + '° × 60', fInt(dl * 60) + '′'], ['cos Breite = Departure ÷ ch.long (′) = ' + fInt(dep) + ' ÷ ' + fInt(dl * 60), (dep / (dl * 60)).toFixed(4)],
          ['Breite = arccos ' + (dep / (dl * 60)).toFixed(4) + ', Nord oder Süd', fDeg(ans), 't']] };
    },
    d => {                                               // the same two meridians on another latitude
      const l1 = d.int(1, 6) * 10; let l2 = l1; while (l2 === l1) l2 = d.int(1, 7) * 10;
      const dep1 = d.int(20, 90) * 10, lon = d.int(-17, 12) * 10, dl = dep1 / 60 / cos(l1 * RAD), ans = dep1 * cos(l2 * RAD) / cos(l1 * RAD);
      return { mode: 'dep', set: { A: { lat: l1, lon }, B: { lat: l2, lon: lon + dl } }, glob: 'Auf dem Globus: A auf ' + l1 + '°N, B auf ' + l2 + '°N, auf den beiden Meridianen.', kind: 'num', unit: 'NM', label: 'Departure', ans, tol: 1, rel: .01, fmt: fNM,
        text: 'Zwei Meridiane liegen auf ' + l1 + '°N genau ' + fInt(dep1) + NB + 'NM auseinander. Wie gross ist ihr Abstand (Departure) auf ' + l2 + '°N?',
        steps: [['ch.long (′) = Departure ÷ cos Breite = ' + fInt(dep1) + ' ÷ ' + cos(l1 * RAD).toFixed(4), (dl * 60).toFixed(1) + '′'],
          ['Departure auf ' + l2 + '°N = ' + (dl * 60).toFixed(1) + ' × ' + cos(l2 * RAD).toFixed(4), fNM(ans), 't'], ['Kurz: ' + fInt(dep1) + ' × cos ' + l2 + '° ÷ cos ' + l1 + '°', fNM(ans)]] };
    },
    d => {                                               // flight time along a parallel
      const lat = d.pick([30, 40, 45, 50, 55, 60, 65]) * (d.rnd() < .7 ? 1 : -1), l1 = d.int(-170, 170), dl = d.int(10, 50) * (d.bool() ? 1 : -1), l2 = w180(l1 + dl), gs = d.int(36, 50) * 10;
      const dep = abs(dl) * 60 * cos(lat * RAD), ans = dep / gs * 60;
      return { mode: 'dep', set: { A: { lat, lon: l1 }, B: { lat, lon: l2 } }, kind: 'dur', ans, tol: 1.5, fmt: v => fDur(v / 60), label: 'Flugzeit', unit: 'h:mm', eg: '2:35',
        text: 'Ein Flugzeug fliegt auf dem Breitenkreis ' + sLat(lat) + ' von ' + sLon(l1) + ' nach ' + sLon(l2) + '. Die Groundspeed beträgt ' + gs + NB + 'kt. Wie lange dauert der Flug?',
        steps: [dlonRow(l1, l2), ['Departure = ' + fInt(abs(dl) * 60) + '′ × cos ' + abs(lat) + '° = ' + fInt(abs(dl) * 60) + ' × ' + cos(lat * RAD).toFixed(4), fNM(dep)],
          ['Flugzeit = Distanz ÷ Groundspeed = ' + fNM(dep) + ' ÷ ' + gs + NB + 'kt', fDur(ans / 60), 't']] };
    },
    d => {                                               // departure on the mean latitude between two capitals
      const [a, b] = capPair(d, (a, b, n) => a.lat * b.lat > 0 && abs(n.dlat) > 2 && abs(n.dlat) < 20 && abs(n.dlon) > 5 && abs(n.dlon) < 50 && abs(n.mlat) > 10 && abs(n.mlat) < 65), n = nav(a, b), ans = n.dep(n.mlat);
      return { mode: 'dep', set: { A: a, B: b }, kind: 'num', unit: 'NM', label: 'Departure', ans, tol: 1, rel: .01, fmt: fNM,
        text: 'Wie gross ist die Departure zwischen ' + cq(a) + ' und ' + cq(b) + ', gerechnet auf der Mittelbreite?',
        steps: [dlonRow(a.lon, b.lon), ['in Bogenminuten', fInt(n.dlm) + '′'], ['Mittelbreite = (' + fLat(a.lat) + ' + ' + fLat(b.lat) + ') ÷ 2', fLat(n.mlat)],
          ['Departure = ' + fInt(n.dlm) + ' × cos ' + fDeg(abs(n.mlat), 2) + ' = ' + fInt(n.dlm) + ' × ' + cos(n.mlat * RAD).toFixed(4), fNM(ans), 't']] };
    },
    d => {                                               // speed of the earth's rotation, and the latitude where the sun stands still
      if (d.bool()) {
        const lat = d.int(4, 15) * 5, ans = 900 * cos(lat * RAD), s = d.rnd() < .7 ? 1 : -1;
        return { mode: 'dep', set: { A: { lat: s * lat, lon: 0 }, B: { lat: s * lat, lon: 15 } }, glob: 'Auf dem Globus: A und B liegen 15° Länge auseinander, so weit dreht sich die Erde in einer Stunde.', kind: 'num', unit: 'kt', label: 'Geschwindigkeit', ans, tol: 2, rel: .01, fmt: v => fInt(v) + NB + 'kt',
          text: 'Mit welcher Geschwindigkeit bewegt sich ein Ort auf ' + sLat(s * lat) + ' wegen der Erddrehung nach Osten?',
          steps: [['In 1 h dreht sich die Erde um 15° = 900′ Länge', '900 kt am Äquator'], ['Auf ' + lat + '° Breite: 900 × cos ' + lat + '° = 900 × ' + cos(lat * RAD).toFixed(4), fInt(ans) + NB + 'kt', 't']] };
      }
      const gs = d.int(30, 80) * 10, ans = acos(gs / 900) * DEG;
      return { mode: 'dep', set: { A: { lat: ans, lon: 0 }, B: { lat: ans, lon: -15 } }, hide: 'AB', kind: 'num', unit: '°', label: 'Breite', ans, tol: .3, fmt: v => fDeg(v),
        text: 'Ein Flugzeug fliegt mit ' + gs + NB + 'kt Groundspeed genau nach Westen. Auf welcher Breite bleibt für die Besatzung die Sonne am Himmel stehen, weil das Flugzeug so schnell fliegt, wie sich die Erde dreht?',
        steps: [['Erddrehung am Äquator: 15° je Stunde = 900′ je Stunde', '900 kt'], ['Gesucht: 900 × cos Breite = ' + gs + ', also cos Breite = ' + gs + ' ÷ 900', (gs / 900).toFixed(4)],
          ['Breite = arccos ' + (gs / 900).toFixed(4) + ', Nord oder Süd', fDeg(ans), 't']] };
    }
  ],
  conv: [
    d => {                                               // convergency between two positions
      const [A, B] = pairDeg(d, 20, 60, 15, 10, 50), n = nav(A, B);
      return { mode: 'conv', set: { A, B }, kind: 'num', unit: '°', label: 'Convergency', ans: n.conv, tol: .2, fmt: v => fDeg(v),
        text: 'Wie gross ist die Convergency zwischen A (' + pq(A) + ') und B (' + pq(B) + ')?',
        steps: convRows(A, B, n).map((r, i) => i === 2 ? r.concat('t') : r).concat([['Zum Vergleich: Der Grosskreiskurs ändert sich auf der Kugel von A nach B exakt um', fDeg(abs(n.dT)), 'n']]) };
    },
    d => {                                               // conversion angle between two capitals
      const [a, b] = capPair(d, (a, b, n) => a.lat * b.lat > 0 && abs(n.mlat) > 15 && abs(n.mlat) < 65 && abs(n.dlon) > 8 && abs(n.dlon) < 60 && abs(n.dlat) < 25), n = nav(a, b);
      return { mode: 'conv', set: { A: a, B: b }, kind: 'num', unit: '°', label: 'Conversion Angle', ans: n.ca, tol: .2, fmt: v => fDeg(v),
        text: 'Wie gross ist der Conversion Angle zwischen ' + cq(a) + ' und ' + cq(b) + '?',
        steps: [['ch.long = ' + fDM(n.dlon) + NB + EW(n.dlon), fDeg(abs(n.dlon), 2)], ['Mittelbreite = (' + fLat(a.lat) + ' + ' + fLat(b.lat) + ') ÷ 2', fLat(n.mlat)],
          ['Convergency = ' + abs(n.dlon).toFixed(2) + ' × sin ' + fDeg(abs(n.mlat), 2) + ' = ' + abs(n.dlon).toFixed(2) + ' × ' + abs(sin(n.mlat * RAD)).toFixed(4), fDeg(n.conv)],
          ['Conversion Angle = Convergency ÷ 2', fDeg(n.ca), 't']] };
    },
    d => {                                               // great-circle track at B from the track at A
      const [A, B] = pairDeg(d, 20, 62, 12, 10, 40), n = nav(A, B), t1 = round(n.t1), ans = wrap360(t1 + n.convS);
      return { mode: 'conv', set: { A, B }, kind: 'trk', ans, tol: .6, fmt: fTrk,
        text: 'Der Grosskreis von A (' + pq(A) + ') nach B (' + pq(B) + ') verlässt A mit dem Kurs ' + trk0(t1) + '. Mit welchem Kurs erreicht er B? Rechne mit der Convergency-Formel.',
        steps: convRows(A, B, n).concat([[convRule(n), '', 'n'], ['Kurs bei B = ' + trk0(t1) + (n.convS > 0 ? ' + ' : ' − ') + fDeg(n.conv), fTrk(ans), 't'], ['Zum Vergleich: exakt auf der Kugel', fTrk(n.t2), 'n']]) };
    },
    d => {                                               // rhumb-line track from the great-circle track at A
      const [A, B] = pairDeg(d, 20, 62, 12, 10, 40), n = nav(A, B), t1 = round(n.t1), ans = wrap360(t1 + n.convS / 2);
      return { mode: 'conv', set: { A, B }, kind: 'trk', ans, tol: .6, fmt: fTrk,
        text: 'Der Grosskreiskurs von A (' + pq(A) + ') nach B (' + pq(B) + ') beträgt bei A ' + trk0(t1) + '. Wie gross ist der Kurs der Kursgleiche (Rhumb Line) von A nach B?',
        steps: convRows(A, B, n).concat([['Conversion Angle = Convergency ÷ 2', fDeg(n.ca)], [convRule(n) + '. Die Kursgleiche hat den mittleren Kurs.', '', 'n'],
          ['Kursgleiche = Grosskreiskurs bei A ' + (n.convS > 0 ? '+' : '−') + ' CA = ' + trk0(t1) + (n.convS > 0 ? ' + ' : ' − ') + fDeg(n.ca), fTrk(ans), 't'], ['Zum Vergleich: exakt auf der Kugel', fTrk(n.rlT), 'n']]) };
    },
    d => {                                               // two places on one parallel: initial great-circle track
      const s = d.rnd() < .65 ? 1 : -1, lat = d.int(30, 65), dl = d.int(10, 40) * (d.bool() ? 1 : -1), l1 = d.int(-170, 170), A = { lat: s * lat, lon: l1 }, B = { lat: s * lat, lon: w180(l1 + dl) };
      const n = nav(A, B), rl = dl > 0 ? 90 : 270, ans = wrap360(rl - n.convS / 2);
      return { mode: 'conv', set: { A, B }, kind: 'trk', ans, tol: .6, fmt: fTrk,
        text: 'A (' + pq(A) + ') und B (' + pq(B) + ') liegen auf demselben Breitenkreis. Mit welchem Grosskreiskurs verlässt ein Flugzeug A in Richtung B?',
        steps: [['Kursgleiche entlang des Breitenkreises nach ' + (dl > 0 ? 'Osten' : 'Westen'), trk0(rl)], dlonRow(A.lon, B.lon),
          ['Convergency = ch.long × sin Breite = ' + abs(dl) + ' × ' + sin(lat * RAD).toFixed(4), fDeg(n.conv)], ['Conversion Angle = Convergency ÷ 2', fDeg(n.ca)],
          ['Der Grosskreis liegt polseitig der Kursgleiche: ' + trk0(rl) + (n.convS > 0 ? ' − ' : ' + ') + fDeg(n.ca), fTrk(ans), 't'], ['Zum Vergleich: exakt auf der Kugel', fTrk(n.t1), 'n']] };
    },
    d => {                                               // latitude or ch.long from a given convergency
      const s = d.rnd() < .7 ? 1 : -1, lat = d.int(20, 65), dl = d.pick([10, 15, 20, 25, 30, 40]), conv = round(dl * sin(lat * RAD) * 10) / 10, l1 = d.int(-17, 13) * 10, set = { A: { lat: s * lat, lon: l1 }, B: { lat: s * lat, lon: l1 + dl } };
      if (d.bool()) {
        const ans = asin(conv / dl) * DEG;
        return { mode: 'conv', set, hide: 'AB', kind: 'num', unit: '°', label: 'Breite', ans, tol: .3, fmt: v => fDeg(v),
          text: 'Zwischen zwei Meridianen mit ' + dl + '° Längenunterschied beträgt die Convergency ' + conv.toFixed(1) + '°. Auf welcher Breite gilt das?',
          steps: [['sin Breite = Convergency ÷ ch.long = ' + conv.toFixed(1) + ' ÷ ' + dl, (conv / dl).toFixed(4)], ['Breite = arcsin ' + (conv / dl).toFixed(4) + ', Nord oder Süd', fDeg(ans), 't']] };
      }
      const ans = conv / sin(lat * RAD);
      return { mode: 'conv', set, hide: 'AB', kind: 'num', unit: '°', label: 'ch.long', ans, tol: .3, fmt: v => fDeg(v),
        text: 'Auf ' + lat + '° Breite beträgt die Convergency zwischen zwei Meridianen ' + conv.toFixed(1) + '°. Wie gross ist ihr Längenunterschied (ch.long)?',
        steps: [['ch.long = Convergency ÷ sin Breite = ' + conv.toFixed(1) + ' ÷ ' + sin(lat * RAD).toFixed(4), fDeg(ans), 't']] };
    }
  ],
  gc: [
    d => {                                               // great-circle distance between two capitals
      const [a, b] = capPair(d, (a, b, n) => n.d > 15 && n.d < 150), n = nav(a, b), f1 = a.lat * RAD, f2 = b.lat * RAD, cd = sin(f1) * sin(f2) + cos(f1) * cos(f2) * cos(n.dlon * RAD);
      return { mode: 'gc', set: { A: a, B: b }, kind: 'num', unit: 'NM', label: 'Grosskreisdistanz', ans: n.nm, tol: 5, rel: .005, fmt: fNM,
        text: 'Wie lang ist der Grosskreis von ' + cq(a) + ' nach ' + cq(b) + '?',
        steps: [['ch.long = ' + fDM(n.dlon) + NB + EW(n.dlon), fDeg(abs(n.dlon), 2)], ['cos d = sin φA × sin φB + cos φA × cos φB × cos ch.long', ''],
          ['= ' + p4(sin(f1)) + ' × ' + p4(sin(f2)) + ' + ' + f4(cos(f1)) + ' × ' + f4(cos(f2)) + ' × ' + p4(cos(n.dlon * RAD)), f4(cd)],
          ['d = arccos ' + f4(cd), fDeg(n.d, 2)], ['Distanz = d × 60 NM je Grad', fNM(n.nm), 't'], ['Südliche Breiten haben einen negativen Sinus.', '', 'n']].slice(0, a.lat < 0 || b.lat < 0 ? 6 : 5) };
    },
    d => {                                               // parallel against the great circle over the pole, ch.long 180°
      const s = d.rnd() < .7 ? 1 : -1, lat = d.int(8, 16) * 5, l1 = d.int(-17, 0) * 10, A = { lat: s * lat, lon: l1 }, B = { lat: s * lat, lon: l1 + 180 };
      const rl = 10800 * cos(lat * RAD), gcd = 2 * (90 - lat) * 60, ans = rl - gcd;
      return { mode: 'gc', set: { A, B }, kind: 'num', unit: 'NM', label: 'Unterschied', ans, tol: 2, rel: .01, fmt: fNM,
        text: 'A (' + pq(A) + ') und B (' + pq(B) + ') liegen auf gegenüberliegenden Meridianen. Um wie viele NM ist der Weg entlang des Breitenkreises länger als der Grosskreis über den Pol?',
        steps: [['Entlang des Breitenkreises: 180° × 60 × cos ' + lat + '° = 10 800 × ' + cos(lat * RAD).toFixed(4), fNM(rl)],
          ['Grosskreis über den Pol: 2 × (90° − ' + lat + '°) × 60', fNM(gcd)], ['Unterschied', fNM(ans), 't']] };
    },
    d => {                                               // shortest way over the pole
      const s = d.rnd() < .7 ? 1 : -1, la = d.int(110, 170) / 2, lb = d.int(110, 170) / 2, l1 = d.int(-17, 0) * 10, A = { lat: s * la, lon: l1 }, B = { lat: s * lb, lon: l1 + 180 }, ans = (180 - la - lb) * 60;
      return { mode: 'gc', set: { A, B }, kind: 'num', unit: 'NM', label: 'Distanz', ans, tol: 2, fmt: fNM,
        text: 'Wie lang ist der kürzeste Weg von A (' + pq(A) + ') nach B (' + pq(B) + ')? Die beiden Meridiane liegen sich genau gegenüber.',
        steps: [['Meridian und Gegenmeridian bilden zusammen einen Grosskreis über den ' + (s > 0 ? 'Nordpol' : 'Südpol') + '.', '', 'n'],
          ['Bogen = (90° − ' + ang(la) + ') + (90° − ' + ang(lb) + ')', ang(180 - la - lb)], ['Distanz = ' + ang(180 - la - lb) + ' × 60 NM je Grad', fNM(ans), 't']] };
    },
    d => {                                               // vertex latitude from the track at the equator
      const t0 = d.int(20, 70), trk = d.pick([t0, 180 - t0, 180 + t0, 360 - t0]), l0 = d.int(-17, 17) * 10, ans = 90 - t0, north = cos(trk * RAD) > 0, east = sin(trk * RAD) > 0;
      const B = { lat: north ? ans : -ans, lon: w180(l0 + (east ? 90 : -90)) };
      return { mode: 'gc', set: { A: { lat: 0, lon: l0 }, B }, hide: 'B', glob: 'Auf dem Globus: A am Äquator. Der Vertex erscheint mit der Lösung als B.', kind: 'num', unit: '°', label: 'Breite des Vertex', ans, tol: .2, fmt: v => fDeg(v),
        text: 'Ein Grosskreis schneidet den Äquator auf ' + sLon(l0) + ' mit dem Kurs ' + trk0(trk) + '. Welche Breite erreicht er in seinem Vertex?',
        steps: [['Winkel zwischen Kurs und Meridian', t0 + '°'], ['Am Äquator ist der Winkel zwischen Grosskreis und Äquator gleich der Breite des Vertex: 90° − ' + t0 + '°', fDeg(ans) + NB + (north ? 'N' : 'S'), 't'],
          ['Allgemein: cos Vertexbreite = cos Breite × sin Kurswinkel = cos 0° × sin ' + t0 + '°', sin(t0 * RAD).toFixed(4)], ['Der Vertex liegt 90° Länge weiter, auf', sLon(B.lon)]] };
    },
    d => {                                               // vertex latitude from latitude and track
      const s = d.rnd() < .7 ? 1 : -1, lat = d.int(15, 55), t0 = d.int(35, 80), trk = s > 0 ? d.pick([t0, 360 - t0]) : d.pick([180 - t0, 180 + t0]), A = { lat: s * lat, lon: d.int(-17, 17) * 10 };
      const n = nav(A, LL(dest(V(A.lat, A.lon), trk, 20))), cv = cos(lat * RAD) * sin(t0 * RAD), ans = acos(cv) * DEG;
      return { mode: 'gc', set: { A, B: { lat: n.vx.lat, lon: n.vx.lon } }, hide: 'B', glob: 'Auf dem Globus: A ist der gegebene Ort. Der Vertex erscheint mit der Lösung als B.', kind: 'num', unit: '°', label: 'Breite des Vertex', ans, tol: .2, fmt: v => fDeg(v),
        text: 'Ein Grosskreis verläuft durch ' + pq(A) + ' und hat dort den Kurs ' + trk0(trk) + '. Auf welcher Breite liegt sein Vertex?',
        steps: [['Winkel zwischen Kurs und Meridian', t0 + '°'], ['cos Vertexbreite = cos Breite × sin Kurswinkel = cos ' + lat + '° × sin ' + t0 + '° = ' + cos(lat * RAD).toFixed(4) + ' × ' + sin(t0 * RAD).toFixed(4), cv.toFixed(4)],
          ['Vertexbreite = arccos ' + cv.toFixed(4), fDeg(ans) + NB + (s > 0 ? 'N' : 'S'), 't']] };
    },
    d => {                                               // from the vertex to the equator: longitude or track of the crossing
      const s = d.rnd() < .7 ? 1 : -1, lv = d.int(25, 70), lonv = d.int(-17, 17) * 10, east = d.bool(), A = { lat: s * lv, lon: lonv }, B = { lat: 0, lon: w180(lonv + (east ? 90 : -90)) };
      if (d.bool()) return { mode: 'gc', set: { A, B }, hide: 'B', glob: 'Auf dem Globus: A ist der Vertex. Der Schnittpunkt mit dem Äquator erscheint mit der Lösung als B.', kind: 'lon', ans: B.lon, tol: .6 / 60, fmt: sLon, label: 'Länge mit E oder W', eg: '120 E',
        text: 'Der Vertex eines Grosskreises liegt bei ' + pq(A) + '. Auf welcher Länge schneidet der Grosskreis ' + (east ? 'östlich' : 'westlich') + ' des Vertex den Äquator?',
        steps: [['Zwischen Vertex und Äquator liegen immer 90° Länge.', '', 'n']].concat(lonMove(lonv, 90, east ? 1 : -1)) };
      const ans = wrap360((east ? 90 : 270) + (east ? 1 : -1) * s * lv);
      return { mode: 'gc', set: { A, B }, glob: 'Auf dem Globus: A ist der Vertex, B der Schnittpunkt mit dem Äquator.', kind: 'trk', ans, tol: .5, fmt: trkF,
        text: 'Der Vertex eines Grosskreises liegt bei ' + pq(A) + '. Ein Flugzeug folgt dem Grosskreis vom Vertex aus nach ' + (east ? 'Osten' : 'Westen') + '. Mit welchem Kurs überquert es den Äquator?',
        steps: [['Kurs im Vertex', trk0(east ? 90 : 270)], ['Der Grosskreis schneidet den Äquator unter dem Winkel der Vertexbreite', lv + '°'],
          [hemi(s) + ', Flug nach ' + (east ? 'Osten' : 'Westen') + ': Der Kurs nimmt bis zum Äquator um ' + lv + '° ' + ((east ? 1 : -1) * s > 0 ? 'zu' : 'ab'), trk0(ans), 't']] };
    },
    d => {                                               // rhumb line on a short leg: track or distance by plane sailing
      const [a, b] = capPair(d, (a, b, n) => n.nm > 150 && n.nm < 700 && abs(n.dlat) > 1 && abs(n.dlon) > 1.5 && abs(n.mlat) < 62 && a.lat * b.lat > 0), n = nav(a, b);
      const dep = n.dep(n.mlat), dlm = abs(n.dlat) * 60, w = atan2(dep, dlm) * DEG, trk = n.dlat > 0 ? (n.dlon > 0 ? w : 360 - w) : (n.dlon > 0 ? 180 - w : 180 + w), dist = hypot(dlm, dep);
      const rows = [['ch.lat = ' + fDM(n.dlat) + NB + NS(n.dlat), fInt(dlm) + '′'], ['ch.long = ' + fDM(n.dlon) + NB + EW(n.dlon), fInt(n.dlm) + '′'],
        ['Mittelbreite = (' + fLat(a.lat) + ' + ' + fLat(b.lat) + ') ÷ 2', fLat(n.mlat)], ['Departure = ' + fInt(n.dlm) + ' × cos ' + fDeg(abs(n.mlat), 2), fNM(dep)]];
      if (d.bool()) return { mode: 'gc', set: { A: a, B: b }, kind: 'trk', ans: trk, tol: .6, fmt: fTrk,
        text: 'Wie gross ist der Kurs der Kursgleiche (Rhumb Line) von ' + cq(a) + ' nach ' + cq(b) + '? Rechne mit der Departure auf der Mittelbreite.',
        steps: rows.concat([['tan Winkel = Departure ÷ ch.lat = ' + dep.toFixed(1) + ' ÷ ' + fInt(dlm), fDeg(w)],
          ['Richtung ' + NS(n.dlat) + ' und ' + EW(n.dlon) + ': Kurs = ' + (n.dlat > 0 ? (n.dlon > 0 ? 'Winkel' : '360° − Winkel') : (n.dlon > 0 ? '180° − Winkel' : '180° + Winkel')), fTrk(trk), 't'], ['Zum Vergleich: exakt auf der Kugel', fTrk(n.rlT), 'n']]) };
      return { mode: 'gc', set: { A: a, B: b }, kind: 'num', unit: 'NM', label: 'Distanz', ans: dist, tol: 2, rel: .01, fmt: fNM,
        text: 'Wie lang ist die Kursgleiche (Rhumb Line) von ' + cq(a) + ' nach ' + cq(b) + '? Rechne mit ch.lat und der Departure auf der Mittelbreite.',
        steps: rows.concat([['Distanz = √(ch.lat² + Departure²) = √(' + fInt(dlm) + '² + ' + dep.toFixed(1) + '²)', fNM(dist), 't'], ['Zum Vergleich: exakt auf der Kugel', fNM(n.rlNM), 'n']]) };
    }
  ],
  var: [
    d => {                                               // true track to magnetic track
      const a = capVar(d), ve = varAt(a), v = round(ve), tt = d.int(0, 359), ans = wrap360(tt - v);
      return { mode: 'var', set: { A: a, B: LL(dest(a.v, tt, 8)) }, hide: 'B', glob: 'Auf dem Globus: A = ' + a.city + '. Der Kurs erscheint mit der Lösung.', kind: 'trk', ans, tol: .5, fmt: trkF, label: 'Magnetic Track',
        text: 'In der Gegend von ' + a.city + ' beträgt die Variation ' + fV(v) + '. Der True Track ist ' + trk0(tt) + '. Wie gross ist der Magnetic Track?',
        steps: [[varRule(v, true), '', 'n'], ['MT = TT ' + (v < 0 ? '+' : '−') + ' Variation = ' + trk0(tt) + (v < 0 ? ' + ' : ' − ') + abs(v) + '°', trk0(ans), 't'], ['Variation in ' + a.city + ' nach WMM 2025, ungerundet', fVar(ve), 'n']] };
    },
    d => {                                               // magnetic track to true track
      const a = capVar(d), ve = varAt(a), v = round(ve), tt = d.int(0, 359), mt = wrap360(tt - v);
      return { mode: 'var', set: { A: a, B: LL(dest(a.v, tt, 8)) }, hide: 'B', glob: 'Auf dem Globus: A = ' + a.city + '. Der Kurs erscheint mit der Lösung.', kind: 'trk', ans: tt, tol: .5, fmt: trkF, label: 'True Track',
        text: 'In der Gegend von ' + a.city + ' beträgt die Variation ' + fV(v) + '. Der Magnetic Track ist ' + trk0(mt) + '. Wie gross ist der True Track?',
        steps: [[varRule(v, false), '', 'n'], ['TT = MT ' + (v < 0 ? '−' : '+') + ' Variation = ' + trk0(mt) + (v < 0 ? ' − ' : ' + ') + abs(v) + '°', trk0(tt), 't'], ['Variation in ' + a.city + ' nach WMM 2025, ungerundet', fVar(ve), 'n']] };
    },
    d => {                                               // true heading to compass heading
      const a = capVar(d), v = round(varAt(a)), dev = d.pick([-4, -3, -2, -1, 1, 2, 3, 4]), th = d.int(0, 359), mh = wrap360(th - v), ch = wrap360(mh - dev);
      return { mode: 'var', set: { A: a, B: LL(dest(a.v, th, 8)) }, hide: 'B', glob: 'Auf dem Globus: A = ' + a.city + '. Die Richtung erscheint mit der Lösung.', kind: 'trk', ans: ch, tol: .5, fmt: trkF, label: 'Compass Heading',
        text: 'True Heading ' + trk0(th) + ', Variation ' + fV(v) + ' (Gegend von ' + a.city + '), Deviation ' + fV(dev) + '. Welchen Compass Heading musst du steuern?',
        steps: [['MH = TH ' + (v < 0 ? '+' : '−') + ' Variation = ' + trk0(th) + (v < 0 ? ' + ' : ' − ') + abs(v) + '°', trk0(mh)], ['CH = MH ' + (dev < 0 ? '+' : '−') + ' Deviation = ' + trk0(mh) + (dev < 0 ? ' + ' : ' − ') + abs(dev) + '°', trk0(ch), 't'],
          ['Von True zu Compass: West addieren, Ost abziehen.', '', 'n']] };
    },
    d => {                                               // compass heading to true heading
      const a = capVar(d), v = round(varAt(a)), dev = d.pick([-4, -3, -2, -1, 1, 2, 3, 4]), th = d.int(0, 359), mh = wrap360(th - v), ch = wrap360(mh - dev);
      return { mode: 'var', set: { A: a, B: LL(dest(a.v, th, 8)) }, hide: 'B', glob: 'Auf dem Globus: A = ' + a.city + '. Die Richtung erscheint mit der Lösung.', kind: 'trk', ans: th, tol: .5, fmt: trkF, label: 'True Heading',
        text: 'Compass Heading ' + trk0(ch) + ', Deviation ' + fV(dev) + ', Variation ' + fV(v) + ' (Gegend von ' + a.city + '). Wie gross ist der True Heading?',
        steps: [['MH = CH ' + (dev < 0 ? '−' : '+') + ' Deviation = ' + trk0(ch) + (dev < 0 ? ' − ' : ' + ') + abs(dev) + '°', trk0(mh)], ['TH = MH ' + (v < 0 ? '−' : '+') + ' Variation = ' + trk0(mh) + (v < 0 ? ' − ' : ' + ') + abs(v) + '°', trk0(th), 't'],
          ['Von Compass zu True: Ost addieren, West abziehen.', '', 'n']] };
    },
    d => {                                               // find the variation or the deviation
      const isVar = d.bool(), x = d.int(0, 359), v = d.int(1, isVar ? 18 : 5) * (d.bool() ? 1 : -1), y = wrap360(x - v), names = isVar ? ['True Track', 'Magnetic Track', 'Variation', 'Magnetic', 'True'] : ['Magnetic Heading', 'Compass Heading', 'Deviation', 'Compass', 'Magnetic'];
      return { mode: 'var', kind: 'lon', ans: v, tol: .1, fmt: v => fV(round(v * 10) / 10), label: names[2] + ' mit E oder W', eg: '7 W',
        text: names[0] + ' ' + trk0(x) + ', ' + names[1] + ' ' + trk0(y) + '. Wie gross ist die ' + names[2] + '?',
        steps: [[names[1] + ' − ' + names[0] + ' = ' + trk0(y) + ' − ' + trk0(x) + (abs(y - x) > 180 ? ', über Nord gerechnet' : ''), (v < 0 ? '+' : '−') + abs(v) + '°'],
          [names[3] + ' ist ' + (v < 0 ? 'grösser' : 'kleiner') + ' als ' + names[4] + ': ' + names[2] + ' ' + (v < 0 ? 'West («West is best»)' : 'Ost («East is least»)'), fV(v), 't']] };
    }
  ],
  chart: [
    d => {                                               // chart convergency on a Lambert chart
      const s = d.rnd() < .8 ? 1 : -1, p0 = s * d.int(6, 13) * 5, l1 = d.int(-34, 30) * 5, dl = d.int(2, 12) * 5, l2 = w180(l1 + dl), ans = dl * sin(abs(p0) * RAD);
      return { mode: 'chart', set: { A: { lat: p0, lon: l1 }, B: { lat: p0, lon: l2 }, proj: 'lamb', p0 }, glob: 'Auf dem Globus: A und B liegen auf den beiden Meridianen am Parallel of Origin.', kind: 'num', unit: '°', label: 'Chart Convergency', ans, tol: .2, fmt: v => fDeg(v),
        text: 'Eine Lambert-Karte hat den Parallel of Origin ' + sLat(p0) + '. Wie gross ist die Chart Convergency zwischen den Meridianen ' + sLon(l1) + ' und ' + sLon(l2) + '?',
        steps: [dlonRow(l1, l2), ['Chart Convergency = ch.long × sin Parallel of Origin = ' + dl + ' × ' + sin(abs(p0) * RAD).toFixed(4), fDeg(ans), 't'], ['Der Wert gilt auf der ganzen Karte, unabhängig von der Breite.', '', 'n']] };
    },
    d => {                                               // standard parallels, or the parallel of origin from the chart convergency
      const s = d.rnd() < .8 ? 1 : -1, p0 = d.int(35, 62), dl = d.pick([10, 15, 20, 30, 40]), l1 = d.int(-17, 13) * 10, set = { A: { lat: s * p0, lon: l1 }, B: { lat: s * p0, lon: l1 + dl }, proj: 'lamb', p0: s * p0 }, k = d.int(0, 2);
      if (k === 0) {
        const h = d.int(4, 14), ans = dl * sin(p0 * RAD);
        return { mode: 'chart', set, glob: 'Auf dem Globus: A und B liegen auf zwei Meridianen mit ' + dl + '° Abstand am Parallel of Origin.', kind: 'num', unit: '°', label: 'Chart Convergency', ans, tol: .2, fmt: v => fDeg(v),
          text: 'Eine Lambert-Karte hat die Standard Parallels ' + sLat(s * (p0 - h)) + ' und ' + sLat(s * (p0 + h)) + '. Wie gross ist die Chart Convergency zwischen zwei Meridianen mit ' + dl + '° Längenunterschied?',
          steps: [['Parallel of Origin ≈ Mitte der Standard Parallels = (' + (p0 - h) + '° + ' + (p0 + h) + '°) ÷ 2', sLat(s * p0)], ['Chart Convergency = ch.long × sin Parallel of Origin = ' + dl + ' × ' + sin(p0 * RAD).toFixed(4), fDeg(ans), 't']] };
      }
      if (k === 1) {
        const cc = round(dl * sin(p0 * RAD) * 10) / 10, ans = asin(cc / dl) * DEG;
        return { mode: 'chart', set, hide: 'AB', kind: 'num', unit: '°', label: 'Parallel of Origin', ans, tol: .3, fmt: v => fDeg(v),
          text: 'Auf einer Lambert-Karte schliessen zwei Meridiane mit ' + dl + '° Längenunterschied einen Winkel von ' + cc.toFixed(1) + '° ein. Auf welcher Breite liegt der Parallel of Origin?',
          steps: [['sin Parallel of Origin = Chart Convergency ÷ ch.long = ' + cc.toFixed(1) + ' ÷ ' + dl, (cc / dl).toFixed(4)], ['Parallel of Origin = arcsin ' + (cc / dl).toFixed(4), fDeg(ans), 't']] };
      }
      const n = round(sin(p0 * RAD) * 1e4) / 1e4, ans = asin(n) * DEG;
      return { mode: 'chart', set, hide: 'AB', kind: 'num', unit: '°', label: 'Parallel of Origin', ans, tol: .3, fmt: v => fDeg(v),
        text: 'Der Konvergenzfaktor (Constant of the Cone) einer Lambert-Karte beträgt ' + n.toFixed(4) + '. Auf welcher Breite liegt der Parallel of Origin?',
        steps: [['Konvergenzfaktor = sin Parallel of Origin', n.toFixed(4)], ['Parallel of Origin = arcsin ' + n.toFixed(4), fDeg(ans), 't']] };
    },
    d => {                                               // scale of a Mercator chart on another latitude
      const s = d.rnd() < .7 ? 1 : -1, den = d.pick([1e6, 2e6, 25e5, 3e6, 4e6, 5e6, 6e6]), l1 = d.pick([0, 0, 0, 20, 30, 40]); let l2 = l1; while (l2 === l1) l2 = d.pick([30, 40, 45, 50, 55, 60]);
      const ans = den * cos(l2 * RAD) / cos(l1 * RAD), lon = d.int(-17, 15) * 10, sc = v => '1 : ' + fInt(round(v / 1000) * 1000);
      return { mode: 'chart', set: { A: { lat: s * l1, lon }, B: { lat: s * l2, lon: lon + 20 }, proj: 'merc' }, glob: 'Auf dem Globus: A und B liegen auf den beiden Breiten.', kind: 'num', pre: '1 :', label: 'Massstab, Nenner', ans, tol: 1000, rel: .01, fmt: sc,
        text: 'Eine Mercator-Karte hat ' + (l1 ? 'auf ' + sLat(s * l1) : 'am Äquator') + ' den Massstab 1 : ' + fInt(den) + '. Wie gross ist ihr Massstab auf ' + sLat(s * l2) + '?',
        steps: [['Der Massstab der Mercator-Karte wächst mit 1 ÷ cos Breite, der Nenner wird kleiner.', '', 'n'],
          ['Nenner = ' + fInt(den) + ' × cos ' + l2 + '° ÷ cos ' + l1 + '° = ' + fInt(den) + ' × ' + cos(l2 * RAD).toFixed(4) + ' ÷ ' + cos(l1 * RAD).toFixed(4), sc(ans), 't']] };
    },
    d => {                                               // chart length and distance
      const den = d.pick([25e4, 5e5, 1e6, 2e6, 5e6]), k = d.int(0, 2), km = den / 1e5;
      if (k === 0) {
        const cm = d.int(30, 280) / 10, ans = cm * den / 185200;
        return { mode: 'chart', kind: 'num', unit: 'NM', label: 'Distanz', ans, tol: .5, rel: .01, fmt: fNM,
          text: 'Eine Karte hat den Massstab 1 : ' + fInt(den) + '. Wie viele NM entsprechen ' + cm.toFixed(1) + NB + 'cm auf der Karte?',
          steps: [['1 cm auf der Karte = ' + fInt(den) + ' cm in der Natur', km + NB + 'km'], [cm.toFixed(1) + ' cm × ' + km + ' km', (cm * km).toFixed(1) + NB + 'km'], ['in NM: ' + (cm * km).toFixed(1) + ' ÷ 1.852', fNM(ans), 't']] };
      }
      if (k === 1) {
        const nm = d.int(2, 60) * 5 * (den >= 1e6 ? 4 : 1), ans = nm * 185200 / den;
        return { mode: 'chart', kind: 'num', unit: 'cm', label: 'Länge auf der Karte', ans, tol: .1, rel: .01, fmt: v => v.toFixed(1) + NB + 'cm',
          text: 'Eine Karte hat den Massstab 1 : ' + fInt(den) + '. Wie lang ist eine Strecke von ' + fInt(nm) + NB + 'NM auf der Karte?',
          steps: [[fInt(nm) + ' NM × 1.852', (nm * 1.852).toFixed(1) + NB + 'km'], ['1 cm auf der Karte = ' + km + ' km in der Natur', ''], ['Länge = ' + (nm * 1.852).toFixed(1) + ' ÷ ' + km, ans.toFixed(1) + NB + 'cm', 't']] };
      }
      const cm = d.int(8, 30), nm = round(cm * den / 185200), ans = nm * 185200 / cm, sc = v => '1 : ' + fInt(round(v / 1000) * 1000);
      return { mode: 'chart', kind: 'num', pre: '1 :', label: 'Massstab, Nenner', ans, tol: 1000, rel: .015, fmt: sc,
        text: 'Auf einer Karte ist eine Strecke von ' + fInt(nm) + NB + 'NM genau ' + cm + NB + 'cm lang. Welchen Massstab hat die Karte?',
        steps: [[fInt(nm) + ' NM × 1.852 km', (nm * 1.852).toFixed(1) + NB + 'km'], ['in cm: × 100 000', fInt(nm * 185200) + NB + 'cm'], ['Nenner = Natur ÷ Karte = ' + fInt(nm * 185200) + ' ÷ ' + cm, sc(ans), 't']] };
    },
    d => {                                               // straight line on a polar stereographic chart
      const s = d.rnd() < .75 ? 1 : -1, lat = d.int(65, 85), dir = d.bool() ? 1 : -1, dl = d.int(2, 12) * 10, l1 = d.int(-17, 17) * 10, A = { lat: s * lat, lon: l1 }, B = { lat: s * lat, lon: w180(l1 + dir * dl) };
      const rl = dir > 0 ? 90 : 270, ans = wrap360(rl - s * dir * dl / 2), n = nav(A, B);
      return { mode: 'chart', set: { A, B, proj: 'ps' }, kind: 'trk', ans, tol: .6, fmt: trkF,
        text: 'Auf einer polar-stereografischen Karte (' + (s > 0 ? 'Nordpol' : 'Südpol') + ') ist eine gerade Linie von A (' + pq(A) + ') nach B (' + pq(B) + ') eingezeichnet. Mit welchem rechtweisenden Kurs verlässt die Linie A?',
        steps: [['Chart Convergency = ch.long (Faktor 1)', dl + '°'], ['Auf der Karte ist das Dreieck Pol, A, B gleichschenklig: Die Gerade weicht bei A um die halbe Chart Convergency vom Breitenkreis ab', dl / 2 + '°'],
          ['Breitenkreis nach ' + (dir > 0 ? 'Osten' : 'Westen') + ' ' + trk0(rl) + ', die Gerade liegt polseitig: ' + trk0(rl) + (s * dir > 0 ? ' − ' : ' + ') + dl / 2 + '°', trk0(ans), 't'],
          ['Zum Vergleich: Der Grosskreis verlässt A auf der Kugel mit', fTrk(n.t1), 'n']] };
    },
    d => {                                               // straight line on a Lambert chart: change of track
      const s = d.rnd() < .8 ? 1 : -1, p0 = d.int(7, 12) * 5, dir = d.bool() ? 1 : -1, dl = d.int(2, 8) * 5, l1 = d.int(-30, 30) * 5, l2 = w180(l1 + dir * dl), t1 = dir > 0 ? d.int(50, 120) : d.int(240, 310);
      const cc = dl * sin(p0 * RAD), ans = wrap360(t1 + s * dir * cc), A = { lat: s * p0, lon: l1 }, B = gcToMer(A, t1, l2) || { lat: s * p0, lon: l2 }, n = nav(A, B);
      return { mode: 'chart', set: { A, B, proj: 'lamb', p0: s * p0 }, hide: 'B', glob: 'Auf dem Globus: A liegt auf dem ersten Meridian am Parallel of Origin. B erscheint mit der Lösung.', kind: 'trk', ans, tol: .6, fmt: fTrk,
        text: 'Auf einer Lambert-Karte mit dem Parallel of Origin ' + sLat(s * p0) + ' schneidet eine gerade Linie den Meridian ' + sLon(l1) + ' mit dem Kurs ' + trk0(t1) + '. Mit welchem Kurs schneidet sie den Meridian ' + sLon(l2) + '?',
        steps: [dlonRow(l1, l2), ['Chart Convergency = ch.long × sin Parallel of Origin = ' + dl + ' × ' + sin(p0 * RAD).toFixed(4), fDeg(cc)],
          [hemi(s) + ', nach ' + (dir > 0 ? 'Osten' : 'Westen') + ': Der Kurs der Geraden nimmt um die Chart Convergency ' + (s * dir > 0 ? 'zu' : 'ab') + ': ' + trk0(t1) + (s * dir > 0 ? ' + ' : ' − ') + fDeg(cc), fTrk(ans), 't'],
          ['Zum Vergleich: Der Grosskreis erreicht den Meridian auf der Kugel mit', fTrk(n.t2), 'n']] };
    },
    d => {                                               // scale of the polar stereographic chart away from the pole
      const s = d.rnd() < .75 ? 1 : -1, lat = d.int(10, 16) * 5, lon = d.int(-17, 17) * 10, k = 2 / (1 + sin(lat * RAD)), ans = (k - 1) * 100;
      return { mode: 'chart', set: { A: { lat: s * lat, lon }, B: { lat: s * 90, lon }, proj: 'ps' }, glob: 'Auf dem Globus: A auf ' + lat + '° Breite, B am Pol.', kind: 'num', unit: '%', label: 'Unterschied', ans, tol: .3, fmt: v => v.toFixed(1) + NB + '%',
        text: 'Um wie viel Prozent ist der Massstab einer polar-stereografischen Karte auf ' + sLat(s * lat) + ' grösser als am Pol?',
        steps: [['Massstabsfaktor = 1 ÷ cos² der halben Poldistanz = 1 ÷ cos² ((90° − ' + lat + '°) ÷ 2) = 1 ÷ cos² ' + (90 - lat) / 2 + '°', k.toFixed(4)], ['Das ist dasselbe wie 2 ÷ (1 + sin ' + lat + '°)', k.toFixed(4)], ['Unterschied zum Pol', ans.toFixed(1) + NB + '%', 't']] };
    }
  ],
  time: [
    d => {                                               // LMT from UTC
      const a = capPick(d, k => abs(k.lon) > 8), ut = d.int(0, 287) * 5, raw = ut + a.lon * 4, ans = m1440(raw);
      return { mode: 'time', set: { A: a, B: { lat: a.lat, lon: 0 }, tm: ut }, glob: 'Auf dem Globus: A = ' + a.city + ', B auf dem Nullmeridian. Dort ist LMT gleich UTC.', kind: 'hm', unit: 'LMT', ans, tol: 1, fmt: v => fHM(v / 60), label: 'Uhrzeit', eg: '14:25',
        text: 'Es ist ' + fHM(ut / 60) + ' UTC. Wie spät ist es in ' + cq(a) + ' nach mittlerer Ortszeit (LMT)?',
        steps: [lonTime(a.lon), [(a.lon > 0 ? 'Länge Ost: LMT = UTC + ' : 'Länge West: LMT = UTC − ') + hm0(a.lon / 15) + ' = ' + fHM(ut / 60) + (a.lon > 0 ? ' + ' : ' − ') + hm0(a.lon / 15), fHM(ans / 60) + dayNote(raw), 't']] };
    },
    d => {                                               // UTC from LMT
      const a = capPick(d, k => abs(k.lon) > 8), lmt = round(m1440(d.int(0, 287) * 5 + a.lon * 4)) % 1440, raw = lmt - a.lon * 4, ans = m1440(raw);
      return { mode: 'time', set: { A: a, B: { lat: a.lat, lon: 0 }, tm: ans }, glob: 'Auf dem Globus: A = ' + a.city + ', B auf dem Nullmeridian. Dort ist LMT gleich UTC.', kind: 'hm', unit: 'UTC', ans, tol: 1, fmt: v => fHM(v / 60), label: 'Uhrzeit', eg: '14:25',
        text: 'In ' + cq(a) + ' ist es ' + fHM(lmt / 60) + ' LMT. Wie spät ist es in UTC?',
        steps: [lonTime(a.lon), [(a.lon > 0 ? 'Länge Ost: UTC = LMT − ' : 'Länge West: UTC = LMT + ') + hm0(a.lon / 15) + ' = ' + fHM(lmt / 60) + (a.lon > 0 ? ' − ' : ' + ') + hm0(a.lon / 15), fHM(ans / 60) + dayNote(raw), 't']] };
    },
    d => {                                               // difference of LMT between two capitals
      const [a, b] = capPair(d, (a, b) => abs(b.lon - a.lon) > 10 && abs(b.lon - a.lon) < 180), dl = b.lon - a.lon, ans = abs(dl) * 4;
      return { mode: 'time', set: { A: a, B: b }, kind: 'dur', ans, tol: 1, fmt: v => fDur(v / 60), label: 'Unterschied', unit: 'h:mm', eg: '5:40',
        text: 'Wie gross ist der Unterschied der mittleren Ortszeit (LMT) zwischen ' + cq(a) + ' und ' + cq(b) + '?',
        steps: [dlonRow(a.lon, b.lon), ['in Zeit: ' + fDeg(abs(dl), 2) + ' × 4 min je Grad', fDur(ans / 60), 't'], [b.city + ' liegt ' + (dl > 0 ? 'östlicher: Dort ist es später.' : 'westlicher: Dort ist es früher.'), '', 'n']] };
    },
    d => {                                               // LMT at B from LMT at A
      const [a, b] = capPair(d, (a, b) => abs(b.lon - a.lon) > 10 && abs(b.lon - a.lon) < 180), dl = b.lon - a.lon, ut = d.int(0, 287) * 5, ta = round(m1440(ut + a.lon * 4)) % 1440, ans = m1440(ta + dl * 4);
      return { mode: 'time', set: { A: a, B: b, tm: m1440(ta - a.lon * 4) }, kind: 'hm', unit: 'LMT', ans, tol: 1, fmt: v => fHM(v / 60), label: 'Uhrzeit', eg: '14:25',
        text: 'In ' + cq(a) + ' ist es ' + fHM(ta / 60) + ' LMT. Wie spät ist es im selben Moment in ' + cq(b) + ' nach LMT?',
        steps: [dlonRow(a.lon, b.lon), ['in Zeit: ' + fDeg(abs(dl), 2) + ' × 4 min je Grad', fDur(abs(dl) / 15)],
          [b.city + ' liegt ' + (dl > 0 ? 'östlicher, dort ist es später: ' : 'westlicher, dort ist es früher: ') + fHM(ta / 60) + (dl > 0 ? ' + ' : ' − ') + hm0(dl / 15), fHM(ans / 60) + dayNote(ta + dl * 4), 't']] };
    },
    d => {                                               // zone time
      const a = capPick(d, k => abs(k.lon) > 8 && abs(abs(k.lon) / 15 % 1 - .5) > .07), ut = d.int(0, 95) * 15, z = round(a.lon / 15), raw = ut + z * 60, ans = m1440(raw);
      return { mode: 'time', set: { A: a, B: { lat: a.lat, lon: z * 15 }, tm: ut }, glob: 'Auf dem Globus: A = ' + a.city + ', B auf dem Mittelmeridian der Zeitzone.', kind: 'hm', unit: 'Zonenzeit', ans, tol: 1, fmt: v => fHM(v / 60), label: 'Uhrzeit', eg: '14:25',
        text: 'Ein Schiff auf der Länge von ' + a.city + ' (' + fLon(a.lon) + ') führt Zonenzeit (Zone Time). Es ist ' + fHM(ut / 60) + ' UTC. Wie spät ist es an Bord?',
        steps: [['Zeitzonen sind 15° breit und liegen um die Meridiane 0°, 15°, 30° und so weiter.', '', 'n'], ['Zone = Länge ÷ 15, gerundet = ' + fDeg(abs(a.lon), 2) + ' ÷ 15 = ' + (abs(a.lon) / 15).toFixed(2), abs(z) + NB + 'h'],
          [(a.lon > 0 ? 'Länge Ost: Zonenzeit = UTC + ' : 'Länge West: Zonenzeit = UTC − ') + abs(z) + ' h', fHM(ans / 60) + dayNote(raw), 't']] };
    },
    d => {                                               // sunrise or sunset: from LMT to UTC
      const a = capPick(d, k => abs(k.lat) < 58 && abs(k.lon) > 8), day = Date.UTC(new Date().getUTCFullYear(), d.int(0, 11), d.pick([1, 6, 11, 16, 21, 26])), rise = d.bool(), e = sunEvents(a.lat, a.lon, day, -0.833), t = rise ? e.rise : e.set;
      const lmt = round(m1440((t - day) / 6e4 + a.lon * 4)) % 1440, raw = lmt - a.lon * 4, ans = m1440(raw), t1 = t + w720(ans - m1440(t / 6e4)) * 6e4, d0 = floor(t1 / 864e5) * 864e5;
      return { mode: 'time', set: { A: a, B: { lat: a.lat, lon: 0 }, day: d0, tm: (t1 - d0) / 6e4 }, glob: 'Auf dem Globus: A = ' + a.city + ', B auf dem Nullmeridian.', kind: 'hm', unit: 'UTC', ans, tol: 1, fmt: v => fHM(v / 60), label: 'Uhrzeit', eg: '14:25',
        text: 'Am ' + dateDE(day) + ' geht die Sonne auf der Breite von ' + a.city + ' um ' + fHM(lmt / 60) + ' LMT ' + (rise ? 'auf' : 'unter') + '. Um welche Zeit ist das in ' + cq(a) + ' in UTC?',
        steps: [['Zeiten für Sonnenaufgang und Sonnenuntergang gelten in LMT für alle Orte derselben Breite.', '', 'n'], lonTime(a.lon),
          [(a.lon > 0 ? 'Länge Ost: UTC = LMT − ' : 'Länge West: UTC = LMT + ') + hm0(a.lon / 15) + ' = ' + fHM(lmt / 60) + (a.lon > 0 ? ' − ' : ' + ') + hm0(a.lon / 15), fHM(ans / 60) + dayNote(raw), 't']] };
    },
    d => {                                               // arc to time and time to arc
      if (d.bool()) {
        const arc = d.int(8, 716) / 4, ans = arc * 4;
        return { mode: 'time', kind: 'dur', ans, tol: .5, fmt: v => fDur(v / 60), label: 'Dauer', unit: 'h:mm', eg: '2:30',
          text: 'Wie lange braucht die mittlere Sonne, um ' + fDM(arc) + ' Länge zu überstreichen?',
          steps: [['15° je Stunde, 1° in 4 Minuten, 1′ in 4 Sekunden', '', 'n'], [floor(arc) + '° × 4 min' + (arc % 1 ? ' + ' + round(arc % 1 * 60) + '′ × 4 s' : ''), fDur(ans / 60), 't']] };
      }
      const mins = d.int(4, 280) * 5, ans = mins / 4;
      return { mode: 'time', kind: 'num', unit: '°', label: 'Winkel', ans, tol: .1, fmt: v => fDeg(v, 2),
        text: 'Um wie viele Grad dreht sich die Erde in ' + fDur(mins / 60) + '?',
        steps: [['in Minuten', mins + NB + 'min'], ['1° in 4 Minuten: ' + mins + ' ÷ 4', fDeg(ans, 2), 't'], ['Das sind ' + fDM(ans) + '.', '', 'n']] };
    },
    d => {                                               // a flight: departure in LMT of A, arrival in LMT of B
      const [a, b] = capPair(d, (a, b, n) => n.nm > 600 && n.nm < 5500 && abs(b.lon - a.lon) > 10 && abs(b.lon - a.lon) < 180), n = nav(a, b), dl = b.lon - a.lon;
      const ft = max(60, round(n.nm / 480 * 12) * 5), ut = d.int(0, 287) * 5, ta = round(m1440(ut + a.lon * 4)) % 1440, mid = ta + dl * 4, raw = mid + ft, ans = m1440(raw);
      return { mode: 'time', set: { A: a, B: b, tm: m1440(ta - a.lon * 4 + ft) }, kind: 'hm', unit: 'LMT', ans, tol: 1, fmt: v => fHM(v / 60), label: 'Uhrzeit', eg: '14:25',
        text: 'Ein Flugzeug startet in ' + cq(a) + ' um ' + fHM(ta / 60) + ' LMT und landet nach ' + fDur(ft / 60) + ' Flugzeit in ' + cq(b) + '. Wie spät ist es dort bei der Landung nach LMT?',
        steps: [dlonRow(a.lon, b.lon), ['in Zeit: ' + fDeg(abs(dl), 2) + ' × 4 min je Grad', fDur(abs(dl) / 15)],
          ['Startzeit in LMT von ' + b.city + ': ' + fHM(ta / 60) + (dl > 0 ? ' + ' : ' − ') + hm0(dl / 15), fHM(m1440(mid) / 60) + dayNote(mid)],
          ['Landung = Startzeit + Flugzeit = ' + fHM(m1440(mid) / 60) + ' + ' + hm0(ft / 60), fHM(ans / 60) + dayNote(raw), 't']] };
    }
  ]
};

// ---------- questions of understanding: first answer is the right one, the order is shuffled ----------
const MC = {
  pos: [
    { q: 'Welche Breitenkreise sind Grosskreise?', a: ['Nur der Äquator', 'Alle Breitenkreise', 'Der Äquator und die beiden Wendekreise', 'Keiner'], why: 'Ein Grosskreis hat den Erdmittelpunkt als Mittelpunkt. Das trifft nur auf den Äquator zu, alle anderen Breitenkreise sind Kleinkreise.' },
    { q: 'Wie lang ist 1′ Breitenunterschied auf einem Meridian?', a: ['1 NM, auf jeder Breite', '1 NM am Äquator, zum Pol hin weniger', '1 km', '60 NM'], why: 'Meridiane sind halbe Grosskreise. 1′ Grosskreisbogen entspricht 1 NM, 1° also 60 NM.' },
    { q: 'Wie gross ist der Erdumfang, gerechnet mit 1′ = 1 NM?', a: ['21 600 NM', '24 000 NM', '40 000 NM', '10 800 NM'], why: '360° × 60′ = 21 600′ = 21 600 NM. Das sind rund 40 000 km.' },
    { q: 'Was ist ein Meridian?', a: ['Ein halber Grosskreis von Pol zu Pol', 'Ein Kleinkreis parallel zum Äquator', 'Ein ganzer Grosskreis durch beide Pole', 'Eine Kursgleiche mit dem Kurs 090°'], why: 'Ein Meridian reicht von Pol zu Pol. Erst zusammen mit seinem Gegenmeridian bildet er einen ganzen Grosskreis.' },
    { q: 'Wie gross kann der Längenunterschied (ch.long) zwischen zwei Orten höchstens sein?', a: ['180°', '90°', '360°', '270°'], why: 'Gerechnet wird immer der kürzere Weg. Bei mehr als 180° ist der Weg in die andere Richtung kürzer.' },
    { q: 'Die Breite eines Ortes ist der Winkel …', a: ['am Erdmittelpunkt zwischen der Äquatorebene und dem Ort, gemessen entlang des Meridians', 'zwischen dem Nullmeridian und dem Meridian des Ortes', 'zwischen dem Ort und dem nächsten Pol', 'zwischen Grosskreis und Kursgleiche am Ort'], why: 'Die Breite zählt vom Äquator von 0° bis 90° nach Norden oder Süden. Der Winkel zwischen Nullmeridian und Ortsmeridian ist die Länge.' },
    { q: 'Wie viele Kilometer sind 1 NM?', a: ['1.852 km', '1.609 km', '1.582 km', '1.000 km'], why: '1 NM = 1 852 m. 1.609 km ist die Landmeile (Statute Mile).' },
    { q: 'Ein Flugzeug fliegt vom Nordpol los. Welchen rechtweisenden Kurs hat es?', a: ['180°, in jede Richtung', '360°, in jede Richtung', 'Das hängt vom gewählten Meridian ab', '090°'], why: 'Am Nordpol führt jede Richtung nach Süden. Der Kurs ist 180°, nur der Meridian unterscheidet sich.' }
  ],
  dep: [
    { q: 'Auf welcher Breite ist die Departure für denselben Längenunterschied am grössten?', a: ['Am Äquator', 'Auf 45°', 'Auf 60°', 'An den Polen'], why: 'Departure = ch.long (′) × cos Breite. Der Cosinus ist am Äquator 1 und am Pol 0.' },
    { q: 'Auf welcher Breite ist die Departure halb so gross wie am Äquator?', a: ['60°', '30°', '45°', '75°'], why: 'cos 60° = 0.5.' },
    { q: 'Wie lang ist 1° Längenunterschied am Äquator?', a: ['60 NM', '30 NM', '1 NM', '111 NM'], why: 'Der Äquator ist ein Grosskreis: 1° = 60′ = 60 NM. Das sind rund 111 km.' },
    { q: 'Welche Formel gilt für die Departure?', a: ['Departure (NM) = ch.long (′) × cos Breite', 'Departure (NM) = ch.long (′) × sin Breite', 'Departure (NM) = ch.lat (′) × cos Breite', 'Departure (NM) = ch.long (′) ÷ cos Breite'], why: 'Die Meridiane laufen zum Pol hin zusammen. Ihr Abstand schrumpft mit dem Cosinus der Breite.' },
    { q: 'Die Departure ist …', a: ['die Ost-West-Distanz in NM zwischen zwei Meridianen auf einer bestimmten Breite', 'der Längenunterschied in Grad und Minuten', 'die Distanz entlang eines Meridians', 'die Grosskreisdistanz zwischen zwei Orten'], why: 'Der Längenunterschied ist ein Winkel. Die Departure ist die Strecke, die diesem Winkel auf einer bestimmten Breite entspricht.' },
    { q: 'Ein Flugzeug fliegt auf 60°N eine Stunde lang mit 300 kt Groundspeed genau nach Osten. Wie gross ist der Längenunterschied?', a: ['10°', '5°', '2.5°', '20°'], why: '300 NM ÷ cos 60° = 600′ = 10°.' },
    { q: 'Was geschieht mit der Departure zwischen zwei Meridianen auf dem Weg vom Äquator zum Pol?', a: ['Sie nimmt mit dem Cosinus der Breite ab, bis auf null am Pol', 'Sie bleibt gleich', 'Sie nimmt mit dem Sinus der Breite zu', 'Sie nimmt gleichmässig ab, um denselben Betrag je Grad Breite'], why: 'Die Abnahme ist nicht gleichmässig: Auf 60° ist erst die Hälfte verloren, die zweite Hälfte folgt auf den letzten 30°.' }
  ],
  conv: [
    { q: 'Wie gross ist die Convergency zweier Meridiane am Äquator?', a: ['Null', 'Gleich dem Längenunterschied', 'Halb so gross wie der Längenunterschied', '90°'], why: 'sin 0° = 0. Am Äquator stehen die Meridiane parallel zueinander.' },
    { q: 'Wie gross ist die Convergency zweier Meridiane am Pol?', a: ['Gleich dem Längenunterschied', 'Null', 'Halb so gross wie der Längenunterschied', 'Doppelt so gross wie der Längenunterschied'], why: 'sin 90° = 1. Am Pol schneiden sich die Meridiane unter ihrem Längenunterschied.' },
    { q: 'Der Conversion Angle ist …', a: ['der Winkel zwischen Grosskreis und Kursgleiche an einem Ort, also die halbe Convergency', 'der Winkel zwischen zwei Meridianen', 'der Winkel zwischen wahrem und magnetischem Norden', 'die doppelte Convergency'], why: 'Der Conversion Angle ist bei A und bei B gleich gross. Zusammen ergeben beide die Convergency.' },
    { q: 'Nordhalbkugel, Flug nach Osten: Wie verändert sich der Kurs entlang des Grosskreises?', a: ['Er nimmt zu', 'Er nimmt ab', 'Er bleibt gleich', 'Er nimmt zuerst ab und dann zu'], why: 'Der Grosskreis liegt polseitig der Kursgleiche. Auf der Nordhalbkugel nimmt sein Kurs nach Osten zu und nach Westen ab.' },
    { q: 'Südhalbkugel, Flug nach Osten: Wie verändert sich der Kurs entlang des Grosskreises?', a: ['Er nimmt ab', 'Er nimmt zu', 'Er bleibt gleich', 'Er nimmt zuerst zu und dann ab'], why: 'Auf der Südhalbkugel ist es umgekehrt wie im Norden: nach Osten nimmt der Kurs ab, nach Westen zu.' },
    { q: 'Wo liegt der Grosskreis im Vergleich zur Kursgleiche zwischen denselben zwei Orten?', a: ['Polseitig, also näher am Pol der eigenen Halbkugel', 'Äquatorseitig', 'Auf beiden Halbkugeln nördlich davon', 'Beide fallen immer zusammen'], why: 'Nur entlang eines Meridians und entlang des Äquators fallen Grosskreis und Kursgleiche zusammen.' },
    { q: 'Welche Formel gilt für die Convergency auf der Erde?', a: ['Convergency = ch.long × sin Mittelbreite', 'Convergency = ch.long × cos Mittelbreite', 'Convergency = ch.lat × sin Mittelbreite', 'Convergency = ch.long ÷ sin Mittelbreite'], why: 'Mit dem Sinus wächst die Convergency von null am Äquator bis zum vollen Längenunterschied am Pol.' },
    { q: 'Wann ist der Conversion Angle zwischen zwei Orten null?', a: ['Wenn beide auf demselben Meridian oder beide auf dem Äquator liegen', 'Wenn beide auf demselben Breitenkreis liegen', 'Wenn beide auf 45° Breite liegen', 'Nie'], why: 'Auf einem Meridian gibt es keinen Längenunterschied, am Äquator ist der Sinus der Breite null. In beiden Fällen ist die Kursgleiche zugleich Grosskreis.' }
  ],
  gc: [
    { q: 'Welche Linie ist die kürzeste Verbindung zwischen zwei Orten auf der Kugel?', a: ['Der kürzere Bogen des Grosskreises', 'Die Kursgleiche (Rhumb Line)', 'Der Breitenkreis', 'Jede Gerade auf der Mercator-Karte'], why: 'Der Grosskreis (Orthodrome) ist die kürzeste Verbindung. Eine Gerade auf der Mercator-Karte ist eine Kursgleiche und damit länger.' },
    { q: 'Wie gross ist der Kurs eines Grosskreises in seinem Vertex?', a: ['090° oder 270°', '000° oder 180°', '045° oder 225°', 'Gleich der Breite des Vertex'], why: 'Im Vertex erreicht der Grosskreis seine höchste Breite und läuft dort genau nach Osten oder Westen.' },
    { q: 'Ein Grosskreis hat seinen Vertex auf 50°N. Unter welchem Winkel schneidet er den Äquator?', a: ['50°', '40°', '90°', '25°'], why: 'Die Neigung des Grosskreises gegen den Äquator ist gleich der Breite des Vertex. Der Kurs am Äquator ist darum 090° oder 270° plus oder minus 50°.' },
    { q: 'Wie viele Längengrade liegen zwischen dem Vertex eines Grosskreises und seinem Schnittpunkt mit dem Äquator?', a: ['90°', '45°', '180°', 'Gleich viele wie die Breite des Vertex'], why: 'Der Grosskreis schneidet den Äquator immer 90° Länge vor und nach dem Vertex. Die beiden Vertices liegen 180° auseinander.' },
    { q: 'Die Kursgleiche (Rhumb Line) …', a: ['schneidet alle Meridiane unter demselben Winkel', 'ist immer die kürzeste Verbindung', 'ist immer ein Grosskreis', 'ändert ihren Kurs laufend'], why: 'Darum lässt sie sich mit einem festen Kurs abfliegen. Sie ist aber länger als der Grosskreis.' },
    { q: 'Welche Kursgleichen sind zugleich Grosskreise?', a: ['Die Meridiane und der Äquator', 'Alle Breitenkreise', 'Keine', 'Alle Kursgleichen mit dem Kurs 045°'], why: 'Meridiane (Kurs 000° oder 180°) und der Äquator (Kurs 090° oder 270°) sind Kursgleichen und Grosskreise zugleich.' },
    { q: 'Wo ist der Unterschied zwischen Grosskreis und Kursgleiche am grössten?', a: ['In hohen Breiten auf Ost-West-Strecken mit grossem Längenunterschied', 'Am Äquator', 'Auf Flügen entlang eines Meridians', 'Er ist überall gleich gross'], why: 'Am Äquator und auf Meridianen fallen beide zusammen. Je höher die Breite und je grösser der Längenunterschied, desto mehr spart der Grosskreis.' },
    { q: 'Eine Kursgleiche mit dem Kurs 045° wird immer weiter verlängert. Was geschieht?', a: ['Sie nähert sich in einer Spirale dem Nordpol', 'Sie kehrt zum Ausgangspunkt zurück', 'Sie überquert den Äquator ein zweites Mal', 'Sie wird zu einem Grosskreis'], why: 'Eine schräge Kursgleiche ist eine Loxodrome: Sie windet sich als Spirale um den Pol, ohne ihn in endlich vielen Umläufen zu erreichen.' }
  ],
  var: [
    { q: 'Was ist eine Isogone?', a: ['Eine Linie durch Orte mit gleicher Variation', 'Eine Linie durch Orte ohne Variation', 'Eine Linie durch Orte mit gleicher Inklination (Dip)', 'Eine Linie durch Orte mit gleicher Deviation'], why: 'Die Agone ist die Isogone mit 0°. Linien gleicher Inklination heissen Isoklinen.' },
    { q: 'Was ist die Agone?', a: ['Die Linie, auf der die Variation null ist', 'Die Linie mit der Inklination null', 'Die Linie mit der grössten Variation', 'Die Verbindung der beiden Magnetpole durch die Erde'], why: 'Auf der Agone zeigen wahrer und magnetischer Norden in dieselbe Richtung. Die Linie mit Inklination null ist der magnetische Äquator (Akline).' },
    { q: 'Die Variation ist der Winkel zwischen …', a: ['wahrem Norden und magnetischem Norden', 'magnetischem Norden und Kompassnorden', 'wahrem Norden und Kompassnorden', 'Steuerkurs und Kurs über Grund'], why: 'Zwischen magnetischem Norden und Kompassnorden liegt die Deviation.' },
    { q: 'Die Deviation ist der Winkel zwischen …', a: ['magnetischem Norden und Kompassnorden', 'wahrem Norden und magnetischem Norden', 'wahrem Norden und Kompassnorden', 'Steuerkurs und Kurs über Grund'], why: 'Die Deviation entsteht durch Magnetfelder des Flugzeugs und hängt vom Steuerkurs ab.' },
    { q: 'Wo ist die Horizontalkomponente H des Erdmagnetfelds am kleinsten?', a: ['An den Magnetpolen', 'Am magnetischen Äquator', 'Auf der Agone', 'Am geografischen Äquator'], why: 'An den Magnetpolen zeigen die Feldlinien senkrecht in die Erde: H ist null, der Kompass hat keine Richtkraft mehr.' },
    { q: 'Wie gross ist die Inklination (Dip) am magnetischen Äquator?', a: ['0°', '90°', '45°', 'Gleich gross wie die Variation'], why: 'Am magnetischen Äquator verlaufen die Feldlinien horizontal. An den Magnetpolen beträgt die Inklination 90°.' },
    { q: 'Variation 10°W, True Heading 090°. Wie gross ist der Magnetic Heading?', a: ['100°', '080°', '090°', '110°'], why: 'Variation West wird addiert («West is best»): 090° + 10° = 100°.' },
    { q: 'Warum ändert sich die Variation an einem Ort im Lauf der Jahre?', a: ['Weil sich das Erdmagnetfeld und damit die Magnetpole langsam verlagern', 'Weil sich die geografischen Pole verschieben', 'Wegen der Deviation des Flugzeugs', 'Wegen der Jahreszeiten'], why: 'Darum tragen Karten das Jahr der Isogonen und die jährliche Änderung.' }
  ],
  chart: [
    { p: 'merc', q: 'Wie erscheint eine Kursgleiche (Rhumb Line) auf der Mercator-Karte?', a: ['Als Gerade', 'Als Kurve, hohl zum Pol', 'Als Kurve, hohl zum Äquator', 'Als Spirale'], why: 'Auf der Mercator-Karte sind die Meridiane parallele Geraden. Eine Linie mit festem Kurs schneidet sie alle unter demselben Winkel und ist darum eine Gerade.' },
    { p: 'merc', q: 'Wie erscheint ein Grosskreis auf der Mercator-Karte, wenn er weder Meridian noch Äquator ist?', a: ['Als Kurve, zum Pol hin gewölbt (hohl zum Äquator)', 'Als Gerade', 'Als Kurve, zum Äquator hin gewölbt (hohl zum Pol)', 'Als Kreis'], why: 'Der Grosskreis liegt polseitig der Kursgleiche, und die Kursgleiche ist auf der Mercator-Karte die Gerade.' },
    { p: 'lamb', q: 'Wie erscheint ein Grosskreis auf der Lambert-Karte?', a: ['Nahezu als Gerade, leicht hohl zum Parallel of Origin', 'Als Kurve, stark hohl zum Äquator', 'Genau so wie die Kursgleiche', 'Als Spirale um den Pol'], why: 'Darum eignet sich die Lambert-Karte gut, um Grosskreise und Funkpeilungen als Geraden einzutragen.' },
    { p: 'merc', q: 'Wo ist der Massstab der normalen Mercator-Karte korrekt?', a: ['Am Äquator', 'An den Polen', 'Auf den Standard Parallels', 'Überall'], why: 'Der Zylinder berührt die Erde am Äquator. Von dort wächst der Massstab mit 1 ÷ cos Breite.' },
    { p: 'merc', q: 'Wie gross ist die Chart Convergency auf der Mercator-Karte?', a: ['Null, die Meridiane sind parallel', 'Gleich dem Längenunterschied', 'ch.long × sin Breite', 'ch.long × cos Breite'], why: 'Mit der Erde stimmt das nur am Äquator überein.' },
    { p: 'lamb', q: 'Wo stimmt die Chart Convergency der Lambert-Karte mit der Convergency der Erde überein?', a: ['Am Parallel of Origin', 'Am Äquator', 'Am Pol', 'Überall auf der Karte'], why: 'Die Chart Convergency ist überall ch.long × sin Parallel of Origin. Die Erde hat diesen Wert nur auf dieser einen Breite.' },
    { p: 'ps', q: 'Wie gross ist die Chart Convergency der polar-stereografischen Karte?', a: ['Gleich dem Längenunterschied', 'Null', 'Halb so gross wie der Längenunterschied', 'ch.long × sin 45°'], why: 'Die Meridiane sind Geraden, die sich im Pol unter ihrem Längenunterschied schneiden. Mit der Erde stimmt das nur am Pol überein.' },
    { p: 'lamb', q: 'Lambert-Karte mit zwei Standard Parallels: Wo ist der Massstab am kleinsten?', a: ['Am Parallel of Origin zwischen den Standard Parallels', 'Auf den Standard Parallels', 'Ausserhalb der Standard Parallels', 'Er ist überall gleich'], why: 'Auf den Standard Parallels ist der Massstab korrekt. Dazwischen ist er etwas kleiner, ausserhalb wächst er.' },
    { q: 'Was bedeutet «winkeltreu» (konform) bei einer Karte?', a: ['Winkel werden richtig abgebildet, der Massstab ist an jedem Punkt in alle Richtungen gleich', 'Flächen werden richtig abgebildet', 'Der Massstab ist auf der ganzen Karte gleich', 'Alle Grosskreise sind Geraden'], why: 'Mercator, Lambert und die polar-stereografische Karte sind winkeltreu. Darum lassen sich Kurse direkt abgreifen.' },
    { p: 'lamb', q: 'Wie erscheint eine Kursgleiche (Rhumb Line) auf der Lambert-Karte, wenn sie kein Meridian ist?', a: ['Als Kurve, hohl zum Pol', 'Als Gerade', 'Als Kurve, hohl zum Äquator', 'Als Kreis um den Äquator'], why: 'Die Meridiane laufen auf der Lambert-Karte zusammen. Eine Linie, die sie alle unter demselben Winkel schneidet, muss sich zum Pol hin krümmen.' }
  ],
  time: [
    { q: 'Wie viel Zeit entspricht 1° Längenunterschied?', a: ['4 Minuten', '1 Minute', '15 Minuten', '1 Stunde'], why: 'Die Erde dreht sich in 24 Stunden um 360°: 15° je Stunde, 1° in 4 Minuten, 1′ in 4 Sekunden.' },
    { q: 'Ort B liegt östlich von Ort A. Was gilt für die mittlere Ortszeit (LMT)?', a: ['In B ist es später als in A', 'In B ist es früher als in A', 'An beiden Orten ist es gleich spät', 'Das hängt von der Jahreszeit ab'], why: 'Die Sonne erreicht östliche Orte zuerst. Je 15° Länge nach Osten ist die LMT eine Stunde voraus.' },
    { q: 'Wie tief steht die Sonnenmitte am Ende der bürgerlichen Abenddämmerung (Civil Twilight) unter dem Horizont?', a: ['6°', '0°', '12°', '18°'], why: 'Bürgerliche Dämmerung 6°, nautische Dämmerung 12°, astronomische Dämmerung 18°.' },
    { q: 'Du überquerst die Datumsgrenze auf einem Flug nach Osten. Was geschieht mit dem Datum?', a: ['Es springt einen Tag zurück', 'Es springt einen Tag vor', 'Es bleibt gleich', 'Es springt zwei Tage vor'], why: 'Nach Osten gewinnt man einen Tag: Das Datum wird um einen Tag zurückgestellt. Nach Westen wird ein Tag übersprungen.' },
    { q: 'Wann steht die Sonne am Mittag senkrecht über dem nördlichen Wendekreis?', a: ['Zur Sommersonnenwende um den 21. Juni', 'Zur Wintersonnenwende um den 21. Dezember', 'An den Tagundnachtgleichen im März und September', 'An jedem Tag des Jahres'], why: 'Um den 21. Juni erreicht die Deklination der Sonne ihren grössten nördlichen Wert von rund 23.5°.' },
    { q: 'Wie gross wird die Zeitgleichung (Equation of Time) höchstens?', a: ['Rund 16 Minuten', 'Rund 4 Minuten', 'Rund 1 Stunde', 'Sie ist immer null'], why: 'Die Zeitgleichung ist der Unterschied zwischen wahrer und mittlerer Sonnenzeit. Ihren grössten Wert erreicht sie Anfang November.' },
    { q: 'Was ist UTC, bezogen auf die Ortszeit?', a: ['Die mittlere Ortszeit (LMT) des Nullmeridians', 'Die Zonenzeit des Meridians 15°E', 'Die wahre Sonnenzeit am Äquator', 'Die Standardzeit von Mitteleuropa'], why: 'Auf dem Nullmeridian ist die Länge null. Darum gilt dort LMT = UTC.' },
    { q: 'Wo dauert die Dämmerung am kürzesten?', a: ['In der Nähe des Äquators', 'In hohen Breiten', 'Sie dauert überall gleich lang', 'Am Polarkreis'], why: 'Am Äquator taucht die Sonne steil unter den Horizont. In hohen Breiten läuft sie flach, die Dämmerung dauert lange.' },
    { q: 'Wo geht die Sonne am 21. Juni nicht unter?', a: ['Nördlich des nördlichen Polarkreises (rund 66.5°N)', 'Überall nördlich von 60°N', 'Nördlich des nördlichen Wendekreises', 'Nur genau am Nordpol'], why: 'Der Polarkreis liegt auf 90° minus 23.5°. Polwärts davon bleibt die Sonne zur Sommersonnenwende den ganzen Tag über dem Horizont.' }
  ]
};
function mcQ(t, i, d) {
  const m = MC[t][i % MC[t].length], ord = d.mix(m.a.map((x, j) => j));
  return { mode: t, kind: 'mc', text: m.q, opts: ord.map(j => m.a[j]), ans: ord.indexOf(0), show: m.a[0], steps: [[m.why, '']], set: m.p ? { proj: m.p } : null };
}

// ---------- building, judging and showing a question ----------
function quizBuild(cur) {
  let q;
  try { const d = dice(cur.seed); q = cur.k === 'm' ? mcQ(cur.t, cur.i, d) : GEN[cur.t][cur.i % GEN[cur.t].length](d); }
  catch (e) { if (window.console) console.error(e); q = mcQ(cur.t, 0, dice(cur.seed)); }
  q.t = cur.t;
  if (q.kind !== 'mc') q.show = q.fmt(q.ans);
  if (!q.label) q.label = { lat: 'Breite mit N oder S', lon: 'Länge mit E oder W', trk: 'Kurs', hm: 'Uhrzeit', dur: 'Dauer' }[q.kind] || 'Antwort';
  if (q.kind === 'trk') { q.unit = '°'; q.eg = q.eg || '058'; }
  if (!quizOwn(q)) { if (q.kind === 'mc') q.globDone = 'Der Globus zeigt das Thema mit deinen eigenen Positionen A und B.'; else if (q.glob === undefined) q.glob = 'Reine Rechenaufgabe, ohne Bild auf dem Globus.'; }
  if (q.glob === undefined && q.set && q.set.A) {
    const A = q.set.A, B = q.set.B, h = q.hide || '';
    q.glob = h === 'AB' ? 'Auf dem Globus erscheinen A und B mit der Lösung.' : h === 'B' ? 'Auf dem Globus: A' + (A.city ? ' = ' + A.city : ' ist der Startort') + '. B erscheint mit der Lösung.'
      : A.city && B && B.city ? 'Auf dem Globus: A = ' + A.city + ', B = ' + B.city + '.' : '';
  }
  return q;
}
function parseNum(s) {
  s = String(s).trim().replace(/^1\s*:\s*/, '').replace(/\s*(nm|kts?|min|cm|km|grad|°|%)\.?$/i, '').replace(/[\s'’  ]/g, '').replace(',', '.').replace('−', '-');
  return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s) ? +s : null;
}
function parseHM(s, clock) {                             // "14:25", "1425", "5 h 40 min", "5:40" -> minutes
  s = String(s).trim().toLowerCase().replace(/\s*(utc|lmt|uhr|z)$/, '').replace(/\s*min\.?$/, '').replace(/[  ]/g, ' ').trim();
  let m = s.match(/^(\d{1,2})\s*(?::|\.|h|std\.?)\s*(\d{1,2})$/) || s.match(/^(\d{1,2})\s+(\d{2})$/) || (clock ? s.match(/^(\d{1,2})(\d{2})$/) : null);
  if (!m) { m = s.match(/^(\d{1,2})\s*(?:h|std\.?)$/); if (m) m = [0, m[1], '0']; }
  if (!m || +m[2] > 59 || (clock && +m[1] > 23)) return null;
  return +m[1] * 60 + +m[2];
}
function quizJudge(q, raw) {                             // -> { ok, val } or { err }
  if (q.kind === 'mc') return raw === null || raw === undefined || !q.opts[raw] ? { err: 'Bitte zuerst eine Antwort wählen.' } : { ok: raw === q.ans, val: q.opts[raw] };
  const s = String(raw).trim(); if (!s) return { err: 'Bitte zuerst eine Antwort eingeben.' };
  let v, diff, tol = q.tol, near = '';
  if (q.kind === 'lat' || q.kind === 'lon') {
    const isLat = q.kind === 'lat'; v = parseAng(s, isLat);
    if (v === null) return { err: 'Bitte Grad und Minuten mit Richtung eingeben, zum Beispiel ' + q.eg + '.' };
    if (!/[NSEWO]/i.test(s) && !/^\s*[-−]/.test(s) && abs(v) > 1e-9 && abs(abs(v) - 180) > 1e-9) return { err: 'Bitte die Richtung angeben: ' + (isLat ? 'N oder S' : 'E oder W') + '.' };
    diff = isLat ? abs(v - q.ans) : abs(wrap180(v - q.ans));
    if (diff > tol && abs(abs(v) - abs(q.ans)) <= tol) near = 'Der Betrag stimmt, die Richtung nicht.';
  } else if (q.kind === 'trk') {
    v = parseNum(s); if (v === null || v < 0 || v > 360) return { err: 'Bitte den Kurs als Zahl von 0 bis 360 eingeben.' };
    diff = abs(wrap180(v - q.ans));
  } else if (q.kind === 'hm' || q.kind === 'dur') {
    v = parseHM(s, q.kind === 'hm'); if (v === null) return { err: 'Bitte als Stunden und Minuten eingeben, zum Beispiel ' + q.eg + '.' };
    diff = q.kind === 'hm' ? abs(m1440(v - q.ans + 720) - 720) : abs(v - q.ans);
  } else {
    v = parseNum(s); if (v === null) return { err: 'Bitte eine Zahl eingeben.' };
    tol = max(q.tol, (q.rel || 0) * abs(q.ans)); diff = abs(v - q.ans);
    if (diff > tol && abs(-v - q.ans) <= tol) near = 'Der Betrag stimmt, das Vorzeichen nicht.';
  }
  return { ok: diff <= tol + 1e-9, val: q.fmt(v), near };
}
function quizTol(q) {
  if (q.kind === 'lat' || q.kind === 'lon') return q.tol < .05 / 60 ? '' : '±' + round(q.tol * 60) + '′';
  if (q.kind === 'trk') return '±' + q.tol.toFixed(1) + '°';
  if (q.kind === 'hm' || q.kind === 'dur') return '±' + floor(q.tol) + NB + 'min';
  const t = max(q.tol, (q.rel || 0) * abs(q.ans)); return '±' + (t >= 10 ? fInt(t) : String(round(t * 10) / 10)) + (q.unit && q.unit !== '°' ? NB : '') + (q.unit || '');
}
function quizApply() {                                   // the question takes over the globe
  const s = QZ.q && QZ.q.set || {}, o = QZ.own; if (!QZ.q) return;
  if (!s.A && o) { S.A = { lat: o.A.lat, lon: o.A.lon }; S.B = { lat: o.B.lat, lon: o.B.lon }; S.proj = o.proj; S.p0 = o.p0; S.day = o.day; S.tm = o.tm; }   // no points of its own: back to the person's setup
  if (s.A) S.A = { lat: s.A.lat, lon: s.A.lon }; if (s.B) S.B = { lat: s.B.lat, lon: s.B.lon };
  if (s.proj) S.proj = s.proj; if (s.p0 !== undefined) S.p0 = s.p0;
  if (isFinite(s.day)) S.day = s.day; if (isFinite(s.tm)) S.tm = s.tm;
  $('preset').value = '';
}
function quizPick() {                                    // next question: topics take turns, every fourth question is one of understanding
  const rnd = dice(Math.random() * 4294967296), last = QZ.cur; let t = QZ.topic;
  if (!TOPICS[t]) {
    if (!QZ.order.length) { QZ.order = rnd.mix(TKEYS); if (last && QZ.order[0] === last.t) QZ.order.push(QZ.order.shift()); }
    t = QZ.order.shift();
  }
  const bag = QZ.bags[t] || (QZ.bags[t] = { g: [], m: [], k: 0 }); bag.k++;
  const key = bag.k % 4 === 0 ? 'm' : 'g', n = (key === 'm' ? MC : GEN)[t].length;
  if (!bag[key].length) { bag[key] = rnd.mix([...Array(n).keys()]); if (last && last.t === t && last.k === key && bag[key][0] === last.i && n > 1) bag[key].push(bag[key].shift()); }
  QZ.cur = { t, k: key, i: bag[key].shift(), seed: floor(rnd.rnd() * 4294967296) }; QZ.done = false; QZ.res = null; QZ.n++;
}
const finePointer = matchMedia('(pointer: fine)').matches;
function quizNew() {
  quizPick(); QZ.q = quizBuild(QZ.cur); quizApply(); quizSave(); quizShow(); fields(); timeFields(); render(); quizFrame();
  const el = $('qin'); if (el && finePointer) el.focus({ preventScroll: true });
}
function quizEnter(from) {                               // called when the exercises are opened; from = the topic the person comes from
  if (from || !QZ.own) QZ.own = { A: { lat: S.A.lat, lon: S.A.lon }, B: { lat: S.B.lat, lon: S.B.lon }, proj: S.proj, p0: S.p0, day: S.day, tm: S.tm, back: from || 'dep' };
  if (!QZ.cur) quizPick();
  if (!QZ.q) QZ.q = quizBuild(QZ.cur);
  quizApply(); quizSave(); quizShow(); fields(); timeFields();
}
function quizLeave() {                                   // the exercises are switched off: the person's own points, chart and time come back
  const o = QZ.own; QZ.own = null; quizSave(); if (!o) return 'dep';
  S.A = o.A; S.B = o.B; S.proj = o.proj; S.p0 = o.p0; S.day = o.day; S.tm = o.tm; fields(); timeFields();
  return o.back;                                         // the topic to return to
}
function quizFrame(ms) {                                 // bring the given points into view without showing where a hidden one lies
  const hide = quizHide();
  if (hide === 'AB') { userView = false; go({ lon: view.lon, lat: clamp(view.lat, -30, 30), zoom: 1 }, ms); return; }   // nothing to point at: the whole globe, which gives nothing away
  if (hide === 'B') { userView = false; go({ lon: S.A.lon, lat: clamp(S.A.lat, -70, 70), zoom: 1.15 }, ms); return; }
  frame(ms);
}
function quizShow() {                                    // builds the card for the current question
  const q = QZ.q, box = $('qans'); if (!q) return;
  $('qmeta').textContent = 'Aufgabe ' + QZ.n + ' – ' + TOPICS[q.t]; $('qtext').textContent = q.text;
  box.textContent = '';
  if (q.kind === 'mc') {
    const fs = document.createElement('fieldset'), lg = document.createElement('legend'); lg.className = 'sr'; lg.textContent = 'Antwort wählen'; fs.append(lg);
    q.opts.forEach((t, i) => { const l = document.createElement('label'), r = document.createElement('input'), sp = document.createElement('span'); l.className = 'qopt'; r.type = 'radio'; r.name = 'qmc'; r.value = i; sp.textContent = t; l.append(r, sp); fs.append(l); });
    box.append(fs);
  } else {
    const l = document.createElement('label'), w = document.createElement('span'), inp = document.createElement('input');
    l.htmlFor = 'qin'; l.textContent = q.label + (q.eg ? ', zum Beispiel ' + q.eg : ''); w.className = 'qin';
    inp.type = 'text'; inp.id = 'qin'; inp.autocomplete = 'off'; inp.spellcheck = false; inp.setAttribute('autocapitalize', q.kind === 'lat' || q.kind === 'lon' ? 'characters' : 'off');
    inp.setAttribute('inputmode', q.kind === 'num' || q.kind === 'trk' ? 'decimal' : 'text'); inp.setAttribute('enterkeyhint', 'done');
    if (q.pre) { const p = document.createElement('span'); p.textContent = q.pre; w.append(p); }
    w.append(inp); if (q.unit) { const u = document.createElement('span'); u.textContent = q.unit; w.append(u); }
    box.append(l, w);
  }
  quizMark();
}
function quizMark() {                                    // everything that depends on whether the question is answered
  const q = QZ.q, done = QZ.done, res = QZ.res || {}, fb = $('qfb');
  for (const b of $('qtopics').children) b.setAttribute('aria-pressed', b.dataset.t === (TOPICS[QZ.topic] ? QZ.topic : 'all'));
  quizStats(); if (!q) return;
  $('qerr').hidden = true; $('qcheck').hidden = $('qshow').hidden = done; $('qnext').hidden = $('qopen').hidden = !done;
  $('qopen').textContent = 'Im Thema ' + TOPICS[q.mode] + ' ansehen';
  const hint = done && q.globDone ? q.globDone : q.glob || ''; $('qglob').textContent = hint; $('qglob').hidden = !hint;   // what the globe shows for this question
  for (const el of document.querySelectorAll('#qans input')) el.disabled = done;
  if (q.kind === 'mc') document.querySelectorAll('#qans .qopt').forEach((l, i) => { l.classList.toggle('ok', done && i === q.ans); l.classList.toggle('no', done && res.raw === i && i !== q.ans); if (done) l.firstChild.checked = res.raw === i; });
  else if (done && $('qin')) $('qin').value = res.raw || '';
  fb.className = 'qfb' + (!done ? '' : res.ok === true ? ' ok' : res.ok === false ? ' no' : '');
  const tol = q.kind === 'mc' ? '' : quizTol(q);
  fb.textContent = !done ? '' : q.kind === 'mc' ? (res.ok === true ? 'Richtig.' : res.ok === false ? 'Nicht richtig. Richtig ist: ' + q.show + '.' : 'Lösung: ' + q.show + '.')
    : res.ok === true ? 'Richtig. Genauer Wert: ' + q.show + '.' : res.ok === false ? 'Nicht richtig. Deine Antwort: ' + res.val + '. Richtig ist ' + q.show + (tol ? ' (Toleranz ' + tol + ')' : '') + '.' + (res.near ? ' ' + res.near : '') : 'Lösung: ' + q.show + '.';
}
function quizStats() {                                   // the topic buttons carry the score
  let R = 0, T = 0; for (const k of TKEYS) { const s = QZ.stats[k] || [0, 0]; R += s[0]; T += s[1]; }
  for (const b of $('qtopics').children) {
    const k = b.dataset.t, s = k === 'all' ? [R, T] : QZ.stats[k] || [0, 0], name = k === 'all' ? 'Alle Themen' : TOPICS[k];
    b.lastChild.textContent = s[1] ? s[0] + ' von ' + s[1] : '–'; b.setAttribute('aria-label', name + (s[1] ? ', ' + s[0] + ' von ' + s[1] + ' richtig' : ', noch keine Aufgabe bearbeitet'));
  }
}
function quizCheck(reveal) {
  const q = QZ.q; if (!q || QZ.done) return;
  const raw = q.kind === 'mc' ? (r => r ? +r.value : null)(document.querySelector('#qans input:checked')) : $('qin').value;
  let res;
  if (reveal) res = { ok: null, raw, val: '' };
  else { const j = quizJudge(q, raw); if (j.err) { $('qerr').textContent = j.err; $('qerr').hidden = false; return; } res = { ok: j.ok, raw, val: j.val, near: j.near || '' }; }
  const hid = quizHide();
  QZ.done = true; QZ.res = res;
  const st = QZ.stats[q.t] || (QZ.stats[q.t] = [0, 0]); st[1]++; if (res.ok) st[0]++;
  quizSave(); quizMark(); render(); if (hid !== 'AB' || quizHide() !== 'AB') quizFrame();   // a globe that stays neutral keeps the view the person chose
  $('qnext').focus({ preventScroll: true }); if ($('qfb').scrollIntoView) $('qfb').scrollIntoView({ block: 'nearest' });
}
PANEL.quiz = () => {                                     // readout above, worked solution in the panel
  const q = QZ.q; let R = 0, T = 0; for (const k of TKEYS) { const s = QZ.stats[k] || [0, 0]; R += s[0]; T += s[1]; }
  const score = ['Richtig gelöst', R + ' von ' + T, T ? round(R / T * 100) + NB + '% der bearbeiteten Aufgaben' : 'noch keine Aufgabe bearbeitet'];
  if (!q) { setRead(['Üben', '–', ''], score); return ''; }
  const head = 'Aufgabe ' + QZ.n + ' – ' + TOPICS[q.t], ok = QZ.res ? QZ.res.ok : null;
  if (!QZ.done) { setRead([head, '?', 'Antwort eingeben und prüfen'], score); return ''; }
  setRead([head, ok === true ? 'Richtig' : ok === false ? 'Falsch' : 'Aufgelöst', q.kind === 'mc' ? '' : 'Lösung: ' + q.show], score);
  $('r1v').className = ok === true ? 'ok' : ok === false ? 'no' : '';
  return q.steps.map(s => li(esc(s[0]), esc(s[1] || ''), s[2] || '')).join('');
};

// ---------- keeping the state ----------
const quizSnap = () => ({ topic: QZ.topic, cur: QZ.cur, done: QZ.done, res: QZ.res, n: QZ.n, stats: QZ.stats, bags: QZ.bags, order: QZ.order, own: QZ.own });
function quizSave() { try { localStorage.setItem(QKEY, JSON.stringify(quizSnap())); } catch (e) { /* storage may be unavailable */ } }
function quizRestore(o) {
  if (!o || typeof o !== 'object') return;
  const int = v => Number.isInteger(v) && v >= 0, list = (a, n) => Array.isArray(a) ? a.filter(v => int(v) && v < n) : [];
  if (o.topic === 'all' || TOPICS[o.topic]) QZ.topic = o.topic;
  if (int(o.n)) QZ.n = o.n;
  if (o.stats && typeof o.stats === 'object') for (const k of TKEYS) { const s = o.stats[k]; if (Array.isArray(s) && int(s[0]) && int(s[1]) && s[0] <= s[1]) QZ.stats[k] = [s[0], s[1]]; }
  if (o.bags && typeof o.bags === 'object') for (const k of TKEYS) { const b = o.bags[k]; if (b && typeof b === 'object') QZ.bags[k] = { g: list(b.g, GEN[k].length), m: list(b.m, MC[k].length), k: int(b.k) ? b.k : 0 }; }
  if (Array.isArray(o.order)) QZ.order = o.order.filter(k => TOPICS[k]);
  const w = o.own;
  if (w && typeof w === 'object' && okPt(w.A) && okPt(w.B) && ['merc', 'lamb', 'ps'].includes(w.proj) && isFinite(w.day) && isFinite(w.tm) && w.day !== null && w.tm !== null)
    QZ.own = { A: { lat: +w.A.lat, lon: +w.A.lon }, B: { lat: +w.B.lat, lon: +w.B.lon }, proj: w.proj, p0: isFinite(w.p0) && w.p0 !== null && abs(w.p0) >= 5 && abs(w.p0) <= 85 ? +w.p0 : null, day: +w.day, tm: clamp(+w.tm, 0, 1439), back: MODES.includes(w.back) && w.back !== 'quiz' ? w.back : 'dep' };
  const cu = o.cur;
  if (cu && TOPICS[cu.t] && (cu.k === 'g' || cu.k === 'm') && int(cu.i) && cu.i < (cu.k === 'm' ? MC : GEN)[cu.t].length && int(cu.seed)) {
    QZ.cur = { t: cu.t, k: cu.k, i: cu.i, seed: cu.seed }; QZ.q = null; QZ.done = o.done === true;
    const r = o.res; QZ.res = QZ.done && r && typeof r === 'object' ? { ok: r.ok === true ? true : r.ok === false ? false : null, raw: typeof r.raw === 'number' || typeof r.raw === 'string' ? r.raw : '', val: String(r.val || ''), near: String(r.near || '') } : null;
    if (QZ.done && !QZ.res) QZ.res = { ok: null, raw: '', val: '' };
    QZ.n = max(QZ.n, 1);
  }
}

// ---------- controls of the exercise card ----------
for (const [k, name] of [['all', 'Alle Themen']].concat(Object.entries(TOPICS))) { const b = document.createElement('button'), n = document.createElement('span'), v = document.createElement('b'); b.type = 'button'; b.dataset.t = k; n.textContent = name; b.append(n, v); $('qtopics').append(b); }
$('qtopics').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; QZ.topic = b.dataset.t; quizNew(); });
$('qform').addEventListener('submit', e => { e.preventDefault(); if (QZ.done) quizNew(); else quizCheck(false); });
$('qshow').addEventListener('click', () => quizCheck(true));
$('qnext').addEventListener('click', () => quizNew());
$('qopen').addEventListener('click', () => { if (QZ.q) setMode(QZ.q.mode); });
$('qreset').addEventListener('click', () => { QZ.stats = {}; QZ.n = QZ.cur ? 1 : 0; quizSave(); quizShow(); render(); });
