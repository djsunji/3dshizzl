// ---------- practice: tasks with checked answers for every topic ----------
const QKEY = 'navglobus.quiz.v1', ROUND = 20;
const TOPICS = { pos: 'Position', dep: 'Departure', conv: 'Convergency', gc: 'Great circle', var: 'Variation', chart: 'Charts', time: 'Time' };
const TKEYS = Object.keys(TOPICS);
const QZ = { topic: 'all', cur: null, q: null, done: false, res: null, n: 0, stats: {}, pools: {}, order: [], own: null, round: { i: 0, ok: 0 } };
const quizOwn = q => !!(q && q.set && q.set.A);                       // the task brings its own points for the globe
// Construction on the globe: only once the task is answered. A calculation without points of its own has nothing to show there,
// so the globe stays neutral; a question of understanding is illustrated with the person's own points (QZ.own).
const quizMode = () => QZ.done && QZ.q && (quizOwn(QZ.q) || QZ.q.kind === 'mc') ? QZ.q.mode : 'quiz';
// Points that are not drawn: those that would give the answer away, and those that have nothing to do with the task.
const quizHide = () => !QZ.q ? '' : !quizOwn(QZ.q) ? (QZ.done && QZ.q.kind === 'mc' ? '' : 'AB') : QZ.done ? '' : QZ.q.hide || '';

function dice(seed) {                                    // small seeded generator, so a reload shows the same task again
  let a = seed >>> 0;
  const rnd = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const int = (lo, hi) => lo + floor(rnd() * (hi - lo + 1));
  return { rnd, int, bool: () => rnd() < .5, pick: arr => arr[floor(rnd() * arr.length)],
    mix: arr => { const o = arr.slice(); for (let i = o.length - 1; i > 0; i--) { const j = floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; } };
}
const QC = CAPS.filter(k => k.r >= 5);                   // capitals used in tasks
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
const fVz = v => v ? fV(v) : '0°';
const fVdm = v => fDM(v) + NB + (v < 0 ? 'W' : 'E');
const f4 = v => v.toFixed(4).replace('-', '−');
const p4 = v => v < 0 ? '(' + f4(v) + ')' : f4(v);
const hemi = lat => lat < 0 ? 'Southern hemisphere' : 'Northern hemisphere';
const dayNote = raw => raw >= 2880 ? ' (two days later)' : raw >= 1440 ? ' (next day)' : raw < 0 ? ' (day before)' : '';
const lonTime = lon => ['Longitude in time: ' + fLon(lon) + ' × 4 min per degree', hm0(lon / 15) + NB + 'h'];
const dateEN = ms => new Date(ms).toLocaleDateString('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long' });
function dlonRow(l1, l2) {                               // one line that explains the shorter change of longitude
  const dl = w180(l2 - l1), a = abs(l1), b = abs(l2), out = ang(dl) + NB + EW(dl);
  if (l1 * l2 >= 0) return ['ch.long = ' + ang(max(a, b)) + ' − ' + ang(min(a, b)), out];
  if (a + b <= 180) return ['ch.long = ' + ang(a) + ' + ' + ang(b) + ', as one longitude is E and the other W', out];
  return ['ch.long = 360° − (' + ang(a) + ' + ' + ang(b) + '), the shorter way across the 180° meridian', out];
}
function lonMove(lon, dl, s) {                           // new longitude after moving dl degrees east (s = 1) or west (s = -1)
  const res = wrap180(lon + s * dl), a = abs(lon), away = s * lon > 0 || a < 1e-9, side = lon >= 0 ? 'E' : 'W', dir = s > 0 ? 'east' : 'west';
  if (away && a + dl <= 180) return [['Going ' + dir + ' on the ' + side + ' side: longitude + ch.long = ' + ang(a) + ' + ' + ang(dl), fLon(res), 't']];
  if (away) return [['Going ' + dir + ' on the ' + side + ' side: longitude + ch.long = ' + ang(a) + ' + ' + ang(dl), ang(a + dl)], ['More than 180°: 360° − ' + ang(a + dl) + ', the side changes', fLon(res), 't']];
  if (dl <= a) return [['Going ' + dir + ' on the ' + side + ' side: longitude − ch.long = ' + ang(a) + ' − ' + ang(dl), fLon(res), 't']];
  return [['Across the prime meridian: ch.long − longitude = ' + ang(dl) + ' − ' + ang(a) + ', the side changes', fLon(res), 't']];
}
function pairDeg(d, la0, la1, dla, dl0, dl1) {           // two positions in whole degrees in one hemisphere
  const s = d.rnd() < .7 ? 1 : -1, la = d.int(la0, la1), lb = clamp(la + d.int(-dla, dla), 5, 78), l1 = d.int(-170, 170), dl = d.int(dl0, dl1) * (d.bool() ? 1 : -1);
  return [{ lat: s * la, lon: l1 }, { lat: s * lb, lon: w180(l1 + dl) }];
}
const convRule = n => hemi(n.mlat) + ', flying ' + (n.dlon >= 0 ? 'east' : 'west') + ': the great-circle track ' + (n.convS > 0 ? 'increases' : 'decreases');
const convRows = (A, B, n) => [dlonRow(A.lon, B.lon), ['Mean latitude = (' + ang(A.lat) + ' + ' + ang(B.lat) + ') ÷ 2', fDeg(abs(n.mlat), 2) + NB + NS(n.mlat)],
  ['Convergency = ch.long × sin mean lat = ' + abs(n.dlon).toFixed(2) + ' × ' + abs(sin(n.mlat * RAD)).toFixed(4), fDeg(n.conv)]];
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
const varRule = (v, toMag) => v < 0 ? 'Variation west: ' + (toMag ? 'add it from true to magnetic (“west is best”)' : 'subtract it from magnetic to true')
  : 'Variation east: ' + (toMag ? 'subtract it from true to magnetic (“east is least”)' : 'add it from magnetic to true');
const sc1000 = v => '1 : ' + fInt(round(v / 1000) * 1000);

// ---------- the calculations; every generator draws all its numbers from the seeded dice ----------
const GEN = {
  pos: [
    d => {                                               // ch.lat between two capitals
      const [a, b] = capPair(d, (a, b, n) => abs(n.dlat) > 3 && abs(n.dlat) < 88), n = nav(a, b), opp = a.lat * b.lat < 0, x = abs(a.lat), y = abs(b.lat);
      return { mode: 'pos', set: { A: a, B: b }, kind: 'lat', ans: n.dlat, tol: .6 / 60, fmt: v => fDM(v) + NB + NS(v), label: 'ch.lat with N or S', eg: '12 30 S',
        text: 'What is the change of latitude (ch.lat) from ' + cq(a) + ' to ' + cq(b) + '?',
        steps: [[opp ? 'Different hemispheres: ch.lat = ' + fDM(x) + ' + ' + fDM(y) : 'Same hemisphere: ch.lat = ' + fDM(max(x, y)) + ' − ' + fDM(min(x, y)), fDM(n.dlat)],
          [b.city + ' lies further ' + (n.dlat > 0 ? 'north' : 'south') + ' than ' + a.city, fDM(n.dlat) + NB + NS(n.dlat), 't'],
          ['As a distance along the meridian: ' + fInt(abs(n.dlat) * 60) + '′ × 1 NM', fNM(abs(n.dlat) * 60)]] };
    },
    d => {                                               // distance along a meridian
      const lon = d.int(-17, 18) * 10, ka = d.int(-390, 390); let kb = ka + 60;
      for (let i = 0; i < 60; i++) { const k = d.int(-480, 480); if (abs(k - ka) >= 30 && abs(k - ka) <= 420) { kb = k; break; } }
      const la = ka / 6, lb = kb / 6, nm = abs(kb - ka) * 10, opp = la * lb < 0, x = abs(la), y = abs(lb);
      return { mode: 'pos', set: { A: { lat: la, lon }, B: { lat: lb, lon } }, kind: 'num', unit: 'NM', label: 'Distance', ans: nm, tol: 1, fmt: fNM,
        text: 'A is at ' + fLat(la) + ' and B at ' + fLat(lb) + ', both on the meridian ' + sLon(lon) + '. How many NM is it from A to B along the meridian?',
        steps: [[opp ? 'Different hemispheres: ch.lat = ' + fDM(x) + ' + ' + fDM(y) : 'Same hemisphere: ch.lat = ' + fDM(max(x, y)) + ' − ' + fDM(min(x, y)), fDM(nm / 60)],
          ['In minutes of arc: ' + floor(nm / 60) + ' × 60′ + ' + nm % 60 + '′', fInt(nm) + '′'], ['1′ along a meridian = 1 NM', fNM(nm), 't']] };
    },
    d => {                                               // ch.long between two capitals, sometimes across the 180° meridian
      const cross = d.rnd() < .4, [a, b] = capPair(d, (a, b, n) => abs(n.dlon) > 5 && abs(n.dlon) < 175 && (abs(b.lon - a.lon) > 180) === cross), n = nav(a, b);
      return { mode: 'pos', set: { A: a, B: b }, kind: 'lon', ans: n.dlon, tol: .6 / 60, fmt: v => fDM(v) + NB + EW(v), label: 'ch.long with E or W', eg: '37 15 W',
        text: 'What is the change of longitude (ch.long) from ' + cq(a) + ' to ' + cq(b) + ', the shorter way?',
        steps: [dlonRow(a.lon, b.lon), [b.city + ' lies ' + (n.dlon > 0 ? 'east' : 'west') + ' of ' + a.city + ' the shorter way', fDM(n.dlon) + NB + EW(n.dlon), 't']] };
    },
    d => {                                               // latitude after flying due north or south
      const a = capPick(d, k => abs(k.lat) < 62), s = d.bool() ? 1 : -1; let nm = 600;
      for (let i = 0; i < 60; i++) { const v = d.int(30, 360) * 10; if (abs(a.lat + s * v / 60) <= 80) { nm = v; break; } }
      const lat = a.lat + s * nm / 60, dl = nm / 60, toEq = s * a.lat < 0, over = a.lat * lat < 0, x = abs(a.lat);
      return { mode: 'pos', set: { A: a, B: { lat, lon: a.lon } }, hide: 'B', kind: 'lat', ans: lat, tol: 1.01 / 60, fmt: fLat, label: 'Latitude with N or S', eg: '12 30 S',
        text: 'An aircraft departs ' + cq(a) + ' and flies ' + fInt(nm) + NB + 'NM due ' + (s > 0 ? 'north (TT 360°)' : 'south (TT 180°)') + '. What latitude does it reach?',
        steps: [['ch.lat = ' + fInt(nm) + ' NM ÷ 60 NM per degree', fDM(dl) + NB + (s > 0 ? 'N' : 'S')],
          [!toEq ? 'Away from the equator: latitude + ch.lat = ' + fDM(x) + ' + ' + fDM(dl) : over ? 'Across the equator into the other hemisphere: ch.lat − latitude = ' + fDM(dl) + ' − ' + fDM(x) : 'Towards the equator: latitude − ch.lat = ' + fDM(x) + ' − ' + fDM(dl), fLat(lat), 't']] };
    },
    d => {                                               // antipode
      const a = capPick(d, k => abs(k.lon) > 1), ans = wrap180(a.lon + 180);
      return { mode: 'pos', set: { A: a, B: { lat: -a.lat, lon: ans } }, hide: 'B', kind: 'lon', ans, tol: .6 / 60, fmt: fLon, label: 'Longitude with E or W', eg: '037 15 W',
        text: 'What is the longitude of the antipode of ' + cq(a) + ', the point exactly on the opposite side of the earth?',
        steps: [['Longitude: 180° − ' + fDM(a.lon), fDM(180 - abs(a.lon))], ['The side changes from ' + (a.lon >= 0 ? 'E to W' : 'W to E'), fLon(ans), 't'],
          ['Latitude: the same value in the other hemisphere', fLat(-a.lat)]] };
    },
    d => {                                               // longitude of B from ch.long, often across the 180° meridian
      const a = capPick(d, k => abs(k.lon) > 60 && abs(k.lon) < 172), s0 = a.lon > 0 ? 1 : -1, over = d.rnd() < .7;
      const dl = over ? min(1020, ceil((180 - abs(a.lon)) * 6) + 30 + d.int(0, 300)) / 6 : d.int(60, 300) / 6, s = over ? s0 : -s0, ans = wrap180(a.lon + s * dl);
      return { mode: 'pos', set: { A: a, B: { lat: a.lat, lon: ans } }, hide: 'B', kind: 'lon', ans, tol: .6 / 60, fmt: fLon, label: 'Longitude with E or W', eg: '037 15 W',
        text: 'B is on the same parallel as ' + cq(a) + '. The change of longitude from there to B is ' + fDM(dl) + NB + (s > 0 ? 'E' : 'W') + '. What is the longitude of B?',
        steps: lonMove(a.lon, dl, s) };
    },
    d => {                                               // distance to the equator or to the pole along the meridian
      const a = capPick(d, k => abs(k.lat) > 5 && abs(k.lat) < 80), toPole = d.bool(), x = abs(a.lat), arc = toPole ? 90 - x : x, q = dm(arc), nm = q[0] * 60 + q[1];
      return { mode: 'pos', set: { A: a, B: { lat: toPole ? (a.lat >= 0 ? 90 : -90) : 0, lon: a.lon } }, kind: 'num', unit: 'NM', label: 'Distance', ans: nm, tol: 1, fmt: fNM,
        text: 'How far is ' + cq(a) + ' from the ' + (toPole ? (a.lat >= 0 ? 'North Pole' : 'South Pole') : 'equator') + ', measured along its meridian?',
        steps: [[toPole ? 'Arc = 90° − ' + fDM(x) : 'Arc = latitude', fDM(arc)], ['In minutes of arc: ' + q[0] + ' × 60′ + ' + mm(q[1]) + '′', fInt(nm) + '′'], ['1′ along a meridian = 1 NM', fNM(nm), 't']] };
    },
    d => {                                               // mean latitude of two capitals in one hemisphere
      const [a, b] = capPair(d, (a, b, n) => a.lat * b.lat > 0 && abs(n.dlat) > 4), n = nav(a, b);
      return { mode: 'pos', set: { A: a, B: b }, kind: 'lat', ans: n.mlat, tol: .6 / 60, fmt: fLat, label: 'Latitude with N or S', eg: '47 30 N',
        text: 'What is the mean latitude between ' + cq(a) + ' and ' + cq(b) + '?',
        steps: [['Mean latitude = (' + fDM(abs(a.lat)) + ' + ' + fDM(abs(b.lat)) + ') ÷ 2', fDM(abs(n.mlat))], ['Both lie in the ' + hemi(a.lat).toLowerCase(), fLat(n.mlat), 't']] };
    },
    d => {                                               // decimal degrees and degrees with minutes
      const isLat = d.bool(), deg = d.int(1, isLat ? 88 : 178), mi = d.int(1, 59), v = (deg + mi / 60) * (d.bool() ? 1 : -1);
      const P = isLat ? { lat: v, lon: d.int(-17, 17) * 10 } : { lat: d.int(-6, 6) * 10, lon: v }, set = { A: P, B: isLat ? { lat: 0, lon: P.lon } : { lat: P.lat, lon: 0 } };
      const dec = abs(v).toFixed(4), hs = isLat ? NS(v) : EW(v), name = isLat ? 'latitude' : 'longitude', fm = isLat ? fLat : fLon, glob = 'On the globe: the position appears with the solution.';
      if (d.bool()) return { mode: 'pos', set, hide: 'AB', glob, kind: isLat ? 'lat' : 'lon', ans: v, tol: .6 / 60, fmt: fm, label: isLat ? 'Latitude with N or S' : 'Longitude with E or W', eg: isLat ? '47 30 N' : '008 33 E',
        text: 'Write the ' + name + ' ' + dec + '°' + hs + ' in degrees and minutes.',
        steps: [['Whole degrees', deg + '°'], ['Minutes = 0.' + dec.split('.')[1] + ' × 60', mm(mi) + '′'], ['Together', fm(v), 't']] };
      return { mode: 'pos', set, hide: 'AB', glob, kind: 'num', unit: '°' + hs, label: 'Decimal degrees, 3 decimals', ans: abs(v), tol: .0006, fmt: x => x.toFixed(4) + '°' + hs, eg: '47.458',
        text: 'Write the ' + name + ' ' + fm(v) + ' in decimal degrees.',
        steps: [['Minutes ÷ 60 = ' + mi + ' ÷ 60', (mi / 60).toFixed(4)], ['Degrees + fraction = ' + deg + ' + ' + (mi / 60).toFixed(4), dec + '°' + hs, 't']] };
    },
    d => {                                               // due north or south across the pole
      const s = d.rnd() < .75 ? 1 : -1, la = d.int(70, 86), lon = d.int(-17, 17) * 10, k = d.int(2, 15), nm = (90 - la + k) * 60, lat2 = s * (90 - k), lon2 = w180(lon + 180), A = { lat: s * la, lon };
      const head = 'An aircraft at ' + pq(A) + ' flies ' + fInt(nm) + NB + 'NM due ' + (s > 0 ? 'north (TT 360°)' : 'south (TT 180°)') + ' and passes over the ' + (s > 0 ? 'North' : 'South') + ' Pole. ';
      const steps = [['To the pole: 90° − ' + la + '° = ' + (90 - la) + '°', fInt((90 - la) * 60) + NB + 'NM'], ['Beyond the pole: ' + fInt(nm) + ' − ' + fInt((90 - la) * 60) + ' NM', fInt(k * 60) + NB + 'NM = ' + k + '°']];
      const set = { A, B: { lat: lat2, lon: lon2 } };
      if (d.bool()) return { mode: 'gc', set, hide: 'B', kind: 'lat', ans: lat2, tol: .6 / 60, fmt: fLat, label: 'Latitude with N or S', eg: '75 00 N',
        text: head + 'What latitude does it reach?', steps: steps.concat([['Latitude = 90° − ' + k + '°, still in the ' + hemi(s).toLowerCase(), fLat(lat2), 't']]) };
      return { mode: 'gc', set, hide: 'B', kind: 'lon', ans: lon2, tol: .6 / 60, fmt: sLon, label: 'Longitude with E or W', eg: '170 W',
        text: head + 'On which meridian is it then?', steps: steps.concat([['Beyond the pole it flies down the opposite meridian: ' + sLon(lon) + ' ± 180°', sLon(lon2), 't']]) };
    }
  ],
  dep: [
    d => {                                               // departure on a parallel
      const lat = d.int(20, 70) * (d.bool() ? 1 : -1), l1 = d.int(-170, 170), dl = d.int(8, 60) * (d.bool() ? 1 : -1), l2 = w180(l1 + dl), dep = abs(dl) * 60 * cos(lat * RAD);
      return { mode: 'dep', set: { A: { lat, lon: l1 }, B: { lat, lon: l2 } }, kind: 'num', unit: 'NM', label: 'Departure', ans: dep, tol: 1, rel: .01, fmt: fNM,
        text: 'What is the departure between the meridians ' + sLon(l1) + ' and ' + sLon(l2) + ' on the parallel ' + sLat(lat) + '?',
        steps: [dlonRow(l1, l2), ['In minutes of arc: ' + abs(dl) + ' × 60', fInt(abs(dl) * 60) + '′'],
          ['Departure = ch.long (′) × cos lat = ' + fInt(abs(dl) * 60) + ' × ' + cos(lat * RAD).toFixed(4), fNM(dep), 't']] };
    },
    d => {                                               // new longitude after flying east or west along a parallel
      const a = capPick(d, k => abs(k.lat) > 15 && abs(k.lat) < 62), s = d.bool() ? 1 : -1, nm = d.int(20, 120) * 10, cl = cos(a.lat * RAD), dl = nm / 60 / cl, ans = wrap180(a.lon + s * dl);
      return { mode: 'dep', set: { A: a, B: { lat: a.lat, lon: ans } }, hide: 'B', kind: 'lon', ans, tol: 3.01 / 60, fmt: fLon, label: 'Longitude with E or W', eg: '037 15 W',
        text: 'An aircraft departs ' + cq(a) + ' and flies ' + fInt(nm) + NB + 'NM along the parallel ' + (s > 0 ? 'eastwards (TT 090°)' : 'westwards (TT 270°)') + '. What longitude does it reach?',
        steps: [['ch.long (′) = departure ÷ cos lat = ' + fInt(nm) + ' ÷ ' + cl.toFixed(4), (dl * 60).toFixed(1) + '′'], ['In degrees and minutes', fDM(dl) + NB + (s > 0 ? 'E' : 'W')]].concat(lonMove(a.lon, dl, s)) };
    },
    d => {                                               // latitude from a departure
      const s = d.rnd() < .7 ? 1 : -1, lat = d.int(25, 72), dl = d.pick([5, 10, 15, 20, 30]), dep = round(dl * 60 * cos(lat * RAD)), ans = acos(dep / (dl * 60)) * DEG, l1 = d.int(-17, 14) * 10;
      return { mode: 'dep', set: { A: { lat: s * lat, lon: l1 }, B: { lat: s * lat, lon: l1 + dl } }, hide: 'AB', kind: 'num', unit: '°', label: 'Latitude', ans, tol: .3, fmt: v => fDeg(v),
        text: 'Two meridians ' + dl + '° apart are ' + fInt(dep) + NB + 'NM apart on a certain parallel. What is the latitude of that parallel?',
        steps: [['ch.long = ' + dl + '° × 60', fInt(dl * 60) + '′'], ['cos lat = departure ÷ ch.long (′) = ' + fInt(dep) + ' ÷ ' + fInt(dl * 60), (dep / (dl * 60)).toFixed(4)],
          ['Latitude = arccos ' + (dep / (dl * 60)).toFixed(4) + ', north or south', fDeg(ans), 't']] };
    },
    d => {                                               // the same two meridians on another latitude
      const l1 = d.int(1, 6) * 10; let l2 = l1; while (l2 === l1) l2 = d.int(1, 7) * 10;
      const dep1 = d.int(20, 90) * 10, lon = d.int(-17, 12) * 10, dl = dep1 / 60 / cos(l1 * RAD), ans = dep1 * cos(l2 * RAD) / cos(l1 * RAD);
      return { mode: 'dep', set: { A: { lat: l1, lon }, B: { lat: l2, lon: lon + dl } }, glob: 'On the globe: A at ' + l1 + '°N and B at ' + l2 + '°N, on the two meridians.', kind: 'num', unit: 'NM', label: 'Departure', ans, tol: 1, rel: .01, fmt: fNM,
        text: 'Two meridians are ' + fInt(dep1) + NB + 'NM apart at ' + l1 + '°N. How far apart are they (departure) at ' + l2 + '°N?',
        steps: [['ch.long (′) = departure ÷ cos lat = ' + fInt(dep1) + ' ÷ ' + cos(l1 * RAD).toFixed(4), (dl * 60).toFixed(1) + '′'],
          ['Departure at ' + l2 + '°N = ' + (dl * 60).toFixed(1) + ' × ' + cos(l2 * RAD).toFixed(4), fNM(ans), 't'], ['In short: ' + fInt(dep1) + ' × cos ' + l2 + '° ÷ cos ' + l1 + '°', fNM(ans)]] };
    },
    d => {                                               // flight time along a parallel
      const lat = d.pick([30, 40, 45, 50, 55, 60, 65]) * (d.rnd() < .7 ? 1 : -1), l1 = d.int(-170, 170), dl = d.int(10, 50) * (d.bool() ? 1 : -1), l2 = w180(l1 + dl), gs = d.int(36, 50) * 10;
      const dep = abs(dl) * 60 * cos(lat * RAD), ans = dep / gs * 60;
      return { mode: 'dep', set: { A: { lat, lon: l1 }, B: { lat, lon: l2 } }, kind: 'dur', ans, tol: 1.5, fmt: v => fDur(v / 60), label: 'Flight time', unit: 'h:mm', eg: '2:35',
        text: 'An aircraft flies along the parallel ' + sLat(lat) + ' from ' + sLon(l1) + ' to ' + sLon(l2) + ' at a groundspeed of ' + gs + NB + 'kt. How long does the flight take?',
        steps: [dlonRow(l1, l2), ['Departure = ' + fInt(abs(dl) * 60) + '′ × cos ' + abs(lat) + '° = ' + fInt(abs(dl) * 60) + ' × ' + cos(lat * RAD).toFixed(4), fNM(dep)],
          ['Flight time = distance ÷ groundspeed = ' + fNM(dep) + ' ÷ ' + gs + NB + 'kt', fDur(ans / 60), 't']] };
    },
    d => {                                               // departure on the mean latitude between two capitals
      const [a, b] = capPair(d, (a, b, n) => a.lat * b.lat > 0 && abs(n.dlat) > 2 && abs(n.dlat) < 20 && abs(n.dlon) > 5 && abs(n.dlon) < 50 && abs(n.mlat) > 10 && abs(n.mlat) < 65), n = nav(a, b), ans = n.dep(n.mlat);
      return { mode: 'dep', set: { A: a, B: b }, kind: 'num', unit: 'NM', label: 'Departure', ans, tol: 1, rel: .01, fmt: fNM,
        text: 'What is the departure between ' + cq(a) + ' and ' + cq(b) + ', using the mean latitude?',
        steps: [dlonRow(a.lon, b.lon), ['In minutes of arc', fInt(n.dlm) + '′'], ['Mean latitude = (' + fLat(a.lat) + ' + ' + fLat(b.lat) + ') ÷ 2', fLat(n.mlat)],
          ['Departure = ' + fInt(n.dlm) + ' × cos ' + fDeg(abs(n.mlat), 2) + ' = ' + fInt(n.dlm) + ' × ' + cos(n.mlat * RAD).toFixed(4), fNM(ans), 't']] };
    },
    d => {                                               // speed of the earth's rotation, and the latitude where the sun stands still
      if (d.bool()) {
        const lat = d.int(4, 15) * 5, ans = 900 * cos(lat * RAD), s = d.rnd() < .7 ? 1 : -1;
        return { mode: 'dep', set: { A: { lat: s * lat, lon: 0 }, B: { lat: s * lat, lon: 15 } }, glob: 'On the globe: A and B are 15° of longitude apart, as far as the earth turns in one hour.', kind: 'num', unit: 'kt', label: 'Speed', ans, tol: 2, rel: .01, fmt: v => fInt(v) + NB + 'kt',
          text: 'How fast does a place on ' + sLat(s * lat) + ' move eastwards because of the rotation of the earth?',
          steps: [['In 1 h the earth turns 15° = 900′ of longitude', '900 kt at the equator'], ['At ' + lat + '° latitude: 900 × cos ' + lat + '° = 900 × ' + cos(lat * RAD).toFixed(4), fInt(ans) + NB + 'kt', 't']] };
      }
      const gs = d.int(30, 80) * 10, ans = acos(gs / 900) * DEG;
      return { mode: 'dep', set: { A: { lat: ans, lon: 0 }, B: { lat: ans, lon: -15 } }, hide: 'AB', kind: 'num', unit: '°', label: 'Latitude', ans, tol: .3, fmt: v => fDeg(v),
        text: 'An aircraft flies due west at a groundspeed of ' + gs + NB + 'kt. At which latitude does the sun seem to stand still for the crew, because the aircraft keeps pace with the rotation of the earth?',
        steps: [['Earth rotation at the equator: 15° per hour = 900′ per hour', '900 kt'], ['Wanted: 900 × cos lat = ' + gs + ', so cos lat = ' + gs + ' ÷ 900', (gs / 900).toFixed(4)],
          ['Latitude = arccos ' + (gs / 900).toFixed(4) + ', north or south', fDeg(ans), 't']] };
    },
    d => {                                               // change of longitude from a departure
      const s = d.rnd() < .7 ? 1 : -1, lat = d.int(15, 70), dep = d.int(12, 90) * 10, dlm = dep / cos(lat * RAD), ans = dlm / 60, l1 = d.int(-17, 15) * 10;
      return { mode: 'dep', set: { A: { lat: s * lat, lon: l1 }, B: { lat: s * lat, lon: w180(l1 + ans) } }, hide: 'B', kind: 'ang', ans, tol: 2.01 / 60, fmt: fDM, label: 'ch.long in degrees and minutes', eg: '15 30',
        text: 'On the parallel ' + sLat(s * lat) + ' two meridians are ' + fInt(dep) + NB + 'NM apart. What is their change of longitude?',
        steps: [['ch.long (′) = departure ÷ cos lat = ' + fInt(dep) + ' ÷ ' + cos(lat * RAD).toFixed(4), dlm.toFixed(1) + '′'], ['In degrees: ' + dlm.toFixed(1) + '′ ÷ 60', fDM(ans), 't']] };
    },
    d => {                                               // groundspeed needed along a parallel
      const lat = d.pick([30, 40, 45, 50, 55, 60, 65, 70]) * (d.rnd() < .7 ? 1 : -1), l1 = d.int(-170, 170), dl = d.int(10, 45) * (d.bool() ? 1 : -1), l2 = w180(l1 + dl), mins = d.int(12, 60) * 5;
      const dep = abs(dl) * 60 * cos(lat * RAD), ans = dep / (mins / 60);
      return { mode: 'dep', set: { A: { lat, lon: l1 }, B: { lat, lon: l2 } }, kind: 'num', unit: 'kt', label: 'Groundspeed', ans, tol: 3, rel: .01, fmt: v => fInt(v) + NB + 'kt',
        text: 'An aircraft flies along the parallel ' + sLat(lat) + ' from ' + sLon(l1) + ' to ' + sLon(l2) + ' in ' + fDur(mins / 60) + '. What is its groundspeed?',
        steps: [dlonRow(l1, l2), ['Departure = ' + fInt(abs(dl) * 60) + '′ × cos ' + abs(lat) + '° = ' + fInt(abs(dl) * 60) + ' × ' + cos(lat * RAD).toFixed(4), fNM(dep)],
          ['Groundspeed = distance ÷ time = ' + fNM(dep) + ' ÷ ' + (mins / 60).toFixed(3) + ' h', fInt(ans) + NB + 'kt', 't']] };
    },
    d => {                                               // four legs of equal length: north, east, south, west or the mirror image
      const s = d.rnd() < .75 ? 1 : -1, nm = d.pick([300, 600, 900, 1200]), pole = d.bool(), east = d.bool(), la0 = pole ? d.int(10, 80 - nm / 60) : d.int(nm / 60 + 5, 75);
      const la1 = la0 + (pole ? 1 : -1) * nm / 60, l0 = d.int(-17, 17) * 10, d1 = nm / 60 / cos(la1 * RAD), d2 = nm / 60 / cos(la0 * RAD), net = (east ? 1 : -1) * (d1 - d2), ans = w180(l0 + net);
      const A = { lat: s * la0, lon: l0 }, ns = (s > 0) === pole ? 'north' : 'south', sn = ns === 'north' ? 'south' : 'north', ew = east ? 'east' : 'west', we = east ? 'west' : 'east', N = fInt(nm) + NB + 'NM due ';
      return { mode: 'dep', set: { A, B: { lat: s * la0, lon: ans } }, hide: 'B', kind: 'lon', ans, tol: 3.01 / 60, fmt: fLon, label: 'Longitude with E or W', eg: '012 30 E',
        text: 'An aircraft starts at ' + pq(A) + ' and flies ' + N + ns + ', then ' + N + ew + ', then ' + N + sn + ' and finally ' + N + we + '. What is its final longitude?',
        steps: [['The ' + ew + ' leg is flown on ' + sLat(s * la1) + ', the ' + we + ' leg on ' + sLat(s * la0), '', 'n'],
          ['ch.long of the ' + ew + ' leg = ' + fInt(nm) + ' ÷ cos ' + la1 + '° ÷ 60', fDM(d1) + NB + (east ? 'E' : 'W')],
          ['ch.long of the ' + we + ' leg = ' + fInt(nm) + ' ÷ cos ' + la0 + '° ÷ 60', fDM(d2) + NB + (east ? 'W' : 'E')],
          ['Net ch.long = ' + fDM(d1) + ' − ' + fDM(d2), fDM(net) + NB + (net > 0 ? 'E' : 'W')]].concat(lonMove(l0, abs(net), net > 0 ? 1 : -1)) };
    }
  ],
  conv: [
    d => {                                               // convergency between two positions
      const [A, B] = pairDeg(d, 20, 60, 15, 10, 50), n = nav(A, B);
      return { mode: 'conv', set: { A, B }, kind: 'num', unit: '°', label: 'Convergency', ans: n.conv, tol: .2, fmt: v => fDeg(v),
        text: 'What is the convergency between A (' + pq(A) + ') and B (' + pq(B) + ')?',
        steps: convRows(A, B, n).map((r, i) => i === 2 ? r.concat('t') : r).concat([['For comparison: on the sphere the great-circle track from A to B changes by exactly', fDeg(abs(n.dT)), 'n']]) };
    },
    d => {                                               // conversion angle between two capitals
      const [a, b] = capPair(d, (a, b, n) => a.lat * b.lat > 0 && abs(n.mlat) > 15 && abs(n.mlat) < 65 && abs(n.dlon) > 8 && abs(n.dlon) < 60 && abs(n.dlat) < 25), n = nav(a, b);
      return { mode: 'conv', set: { A: a, B: b }, kind: 'num', unit: '°', label: 'Conversion angle', ans: n.ca, tol: .2, fmt: v => fDeg(v),
        text: 'What is the conversion angle between ' + cq(a) + ' and ' + cq(b) + '?',
        steps: [['ch.long = ' + fDM(n.dlon) + NB + EW(n.dlon), fDeg(abs(n.dlon), 2)], ['Mean latitude = (' + fLat(a.lat) + ' + ' + fLat(b.lat) + ') ÷ 2', fLat(n.mlat)],
          ['Convergency = ' + abs(n.dlon).toFixed(2) + ' × sin ' + fDeg(abs(n.mlat), 2) + ' = ' + abs(n.dlon).toFixed(2) + ' × ' + abs(sin(n.mlat * RAD)).toFixed(4), fDeg(n.conv)],
          ['Conversion angle = convergency ÷ 2', fDeg(n.ca), 't']] };
    },
    d => {                                               // great-circle track at B from the track at A
      const [A, B] = pairDeg(d, 20, 62, 12, 10, 40), n = nav(A, B), t1 = round(n.t1), ans = wrap360(t1 + n.convS);
      return { mode: 'conv', set: { A, B }, kind: 'trk', ans, tol: .6, fmt: fTrk,
        text: 'The great circle from A (' + pq(A) + ') to B (' + pq(B) + ') leaves A on track ' + trk0(t1) + '. On which track does it reach B? Use the convergency formula.',
        steps: convRows(A, B, n).concat([[convRule(n), '', 'n'], ['Track at B = ' + trk0(t1) + (n.convS > 0 ? ' + ' : ' − ') + fDeg(n.conv), fTrk(ans), 't'], ['For comparison: exact on the sphere', fTrk(n.t2), 'n']]) };
    },
    d => {                                               // rhumb line track from the great-circle track at A
      const [A, B] = pairDeg(d, 20, 62, 12, 10, 40), n = nav(A, B), t1 = round(n.t1), ans = wrap360(t1 + n.convS / 2);
      return { mode: 'conv', set: { A, B }, kind: 'trk', ans, tol: .6, fmt: fTrk,
        text: 'The great-circle track from A (' + pq(A) + ') to B (' + pq(B) + ') is ' + trk0(t1) + ' at A. What is the rhumb line track from A to B?',
        steps: convRows(A, B, n).concat([['Conversion angle = convergency ÷ 2', fDeg(n.ca)], [convRule(n) + '. The rhumb line has the mean track.', '', 'n'],
          ['Rhumb line = great-circle track at A ' + (n.convS > 0 ? '+' : '−') + ' CA = ' + trk0(t1) + (n.convS > 0 ? ' + ' : ' − ') + fDeg(n.ca), fTrk(ans), 't'], ['For comparison: exact on the sphere', fTrk(n.rlT), 'n']]) };
    },
    d => {                                               // two places on one parallel: initial great-circle track
      const s = d.rnd() < .65 ? 1 : -1, lat = d.int(30, 65), dl = d.int(10, 40) * (d.bool() ? 1 : -1), l1 = d.int(-170, 170), A = { lat: s * lat, lon: l1 }, B = { lat: s * lat, lon: w180(l1 + dl) };
      const n = nav(A, B), rl = dl > 0 ? 90 : 270, ans = wrap360(rl - n.convS / 2);
      return { mode: 'conv', set: { A, B }, kind: 'trk', ans, tol: .6, fmt: fTrk,
        text: 'A (' + pq(A) + ') and B (' + pq(B) + ') lie on the same parallel. On which great-circle track does an aircraft leave A for B?',
        steps: [['Rhumb line along the parallel to the ' + (dl > 0 ? 'east' : 'west'), trk0(rl)], dlonRow(A.lon, B.lon),
          ['Convergency = ch.long × sin lat = ' + abs(dl) + ' × ' + sin(lat * RAD).toFixed(4), fDeg(n.conv)], ['Conversion angle = convergency ÷ 2', fDeg(n.ca)],
          ['The great circle lies on the polar side of the rhumb line: ' + trk0(rl) + (n.convS > 0 ? ' − ' : ' + ') + fDeg(n.ca), fTrk(ans), 't'], ['For comparison: exact on the sphere', fTrk(n.t1), 'n']] };
    },
    d => {                                               // latitude or ch.long from a given convergency
      const s = d.rnd() < .7 ? 1 : -1, lat = d.int(20, 65), dl = d.pick([10, 15, 20, 25, 30, 40]), conv = round(dl * sin(lat * RAD) * 10) / 10, l1 = d.int(-17, 13) * 10, set = { A: { lat: s * lat, lon: l1 }, B: { lat: s * lat, lon: l1 + dl } };
      if (d.bool()) {
        const ans = asin(conv / dl) * DEG;
        return { mode: 'conv', set, hide: 'AB', kind: 'num', unit: '°', label: 'Latitude', ans, tol: .3, fmt: v => fDeg(v),
          text: 'Between two meridians ' + dl + '° apart the convergency is ' + conv.toFixed(1) + '°. At which latitude is that?',
          steps: [['sin lat = convergency ÷ ch.long = ' + conv.toFixed(1) + ' ÷ ' + dl, (conv / dl).toFixed(4)], ['Latitude = arcsin ' + (conv / dl).toFixed(4) + ', north or south', fDeg(ans), 't']] };
      }
      const ans = conv / sin(lat * RAD);
      return { mode: 'conv', set, hide: 'AB', kind: 'num', unit: '°', label: 'ch.long', ans, tol: .3, fmt: v => fDeg(v),
        text: 'At latitude ' + lat + '° the convergency between two meridians is ' + conv.toFixed(1) + '°. What is their change of longitude (ch.long)?',
        steps: [['ch.long = convergency ÷ sin lat = ' + conv.toFixed(1) + ' ÷ ' + sin(lat * RAD).toFixed(4), fDeg(ans), 't']] };
    },
    d => {                                               // rhumb line track or conversion angle from the great-circle tracks at both ends
      const [A, B] = pairDeg(d, 20, 62, 12, 10, 40), n = nav(A, B), t1 = round(n.t1), dT = round(n.convS * 10) / 10, t2 = wrap360(t1 + dT);
      const head = 'The great circle from A (' + pq(A) + ') to B (' + pq(B) + ') leaves A on track ' + trk0(t1) + ' and reaches B on track ' + trkF(t2) + '. ';
      const rows = [['Change of the great-circle track = convergency', fDeg(abs(dT))], ['Conversion angle = convergency ÷ 2', fDeg(abs(dT) / 2, 2)]];
      if (d.bool()) return { mode: 'conv', set: { A, B }, kind: 'num', unit: '°', label: 'Conversion angle', ans: abs(dT) / 2, tol: .1, fmt: v => fDeg(v, 2),
        text: head + 'What is the conversion angle?', steps: [rows[0], rows[1].concat('t')] };
      return { mode: 'conv', set: { A, B }, kind: 'trk', ans: wrap360(t1 + dT / 2), tol: .3, fmt: trkF,
        text: head + 'What is the rhumb line track from A to B?',
        steps: rows.concat([['The rhumb line has the mean of the two tracks: ' + trk0(t1) + (dT > 0 ? ' + ' : ' − ') + fDeg(abs(dT) / 2, 2), trkF(wrap360(t1 + dT / 2)), 't']]) };
    },
    d => {                                               // initial great-circle track from the rhumb line track
      const [A, B] = pairDeg(d, 20, 62, 12, 10, 40), n = nav(A, B), rl = round(n.rlT), ans = wrap360(rl - n.convS / 2);
      return { mode: 'conv', set: { A, B }, kind: 'trk', ans, tol: .6, fmt: fTrk,
        text: 'The rhumb line track from A (' + pq(A) + ') to B (' + pq(B) + ') is ' + trk0(rl) + '. What is the initial great-circle track at A? Use the convergency formula.',
        steps: convRows(A, B, n).concat([['Conversion angle = convergency ÷ 2', fDeg(n.ca)], [convRule(n) + ', so it starts ' + (n.convS > 0 ? 'below' : 'above') + ' the rhumb line track', '', 'n'],
          ['Great-circle track at A = rhumb line ' + (n.convS > 0 ? '−' : '+') + ' CA = ' + trk0(rl) + (n.convS > 0 ? ' − ' : ' + ') + fDeg(n.ca), fTrk(ans), 't'], ['For comparison: exact on the sphere', fTrk(n.t1), 'n']]) };
    },
    d => {                                               // great-circle track at A from the track at B
      const [A, B] = pairDeg(d, 20, 62, 12, 10, 40), n = nav(A, B), t2 = round(n.t2), ans = wrap360(t2 - n.convS);
      return { mode: 'conv', set: { A, B }, kind: 'trk', ans, tol: .6, fmt: fTrk,
        text: 'An aircraft flies the great circle from A (' + pq(A) + ') to B (' + pq(B) + ') and arrives at B on track ' + trk0(t2) + '. On which track did it leave A? Use the convergency formula.',
        steps: convRows(A, B, n).concat([[convRule(n), '', 'n'], ['Track at A = ' + trk0(t2) + (n.convS > 0 ? ' − ' : ' + ') + fDeg(n.conv), fTrk(ans), 't'], ['For comparison: exact on the sphere', fTrk(n.t1), 'n']]) };
    },
    d => {                                               // mean latitude from the change of the great-circle track, or from the conversion angle
      const s = d.rnd() < .7 ? 1 : -1, ml = d.int(20, 65), dl = d.pick([10, 15, 20, 25, 30, 40]), east = d.bool(), l1 = d.int(-17, 13) * 10, l2 = w180(l1 + (east ? dl : -dl));
      if (d.bool()) {
        const conv = round(dl * sin(ml * RAD) * 10) / 10, ans = asin(conv / dl) * DEG, inc = (east ? 1 : -1) * s > 0, t1 = east ? d.int(50, 120) : d.int(240, 310), t2 = wrap360(t1 + (inc ? conv : -conv));
        return { mode: 'conv', set: { A: { lat: s * ans, lon: l1 }, B: { lat: s * ans, lon: l2 } }, hide: 'AB', kind: 'num', unit: '°', label: 'Mean latitude', ans, tol: .3, fmt: v => fDeg(v),
          text: 'In the ' + hemi(s).toLowerCase() + ' a great circle crosses the meridian ' + sLon(l1) + ' on track ' + trk0(t1) + ' and the meridian ' + sLon(l2) + ' on track ' + trkF(t2) + '. What is the mean latitude between the two crossings, by the convergency formula?',
          steps: [dlonRow(l1, l2), ['Convergency = change of track between ' + trk0(t1) + ' and ' + trkF(t2), fDeg(conv)], ['sin mean lat = convergency ÷ ch.long = ' + conv.toFixed(1) + ' ÷ ' + dl, (conv / dl).toFixed(4)],
            ['Mean latitude = arcsin ' + (conv / dl).toFixed(4), fDeg(ans), 't']] };
      }
      const ca = round(dl * sin(ml * RAD) * 5) / 10, ans = asin(2 * ca / dl) * DEG;
      return { mode: 'conv', set: { A: { lat: s * ans, lon: l1 }, B: { lat: s * ans, lon: l2 } }, hide: 'AB', kind: 'num', unit: '°', label: 'Mean latitude', ans, tol: .3, fmt: v => fDeg(v),
        text: 'The conversion angle between two places ' + dl + '° of longitude apart is ' + ca.toFixed(1) + '°. What is their mean latitude?',
        steps: [['Convergency = 2 × conversion angle', fDeg(2 * ca)], ['sin mean lat = convergency ÷ ch.long = ' + (2 * ca).toFixed(1) + ' ÷ ' + dl, (2 * ca / dl).toFixed(4)],
          ['Mean latitude = arcsin ' + (2 * ca / dl).toFixed(4) + ', north or south', fDeg(ans), 't']] };
    }
  ],
  gc: [
    d => {                                               // great-circle distance between two capitals
      const [a, b] = capPair(d, (a, b, n) => n.d > 15 && n.d < 150), n = nav(a, b), f1 = a.lat * RAD, f2 = b.lat * RAD, cd = sin(f1) * sin(f2) + cos(f1) * cos(f2) * cos(n.dlon * RAD);
      return { mode: 'gc', set: { A: a, B: b }, kind: 'num', unit: 'NM', label: 'Great-circle distance', ans: n.nm, tol: 5, rel: .005, fmt: fNM,
        text: 'How long is the great circle from ' + cq(a) + ' to ' + cq(b) + '?',
        steps: [['ch.long = ' + fDM(n.dlon) + NB + EW(n.dlon), fDeg(abs(n.dlon), 2)], ['cos d = sin φA × sin φB + cos φA × cos φB × cos ch.long', ''],
          ['= ' + p4(sin(f1)) + ' × ' + p4(sin(f2)) + ' + ' + f4(cos(f1)) + ' × ' + f4(cos(f2)) + ' × ' + p4(cos(n.dlon * RAD)), f4(cd)],
          ['d = arccos ' + f4(cd), fDeg(n.d, 2)], ['Distance = d × 60 NM per degree', fNM(n.nm), 't'], ['Southern latitudes have a negative sine.', '', 'n']].slice(0, a.lat < 0 || b.lat < 0 ? 6 : 5) };
    },
    d => {                                               // parallel against the great circle over the pole, ch.long 180°
      const s = d.rnd() < .7 ? 1 : -1, lat = d.int(8, 16) * 5, l1 = d.int(-17, 0) * 10, A = { lat: s * lat, lon: l1 }, B = { lat: s * lat, lon: l1 + 180 };
      const rl = 10800 * cos(lat * RAD), gcd = 2 * (90 - lat) * 60, ans = rl - gcd;
      return { mode: 'gc', set: { A, B }, kind: 'num', unit: 'NM', label: 'Difference', ans, tol: 2, rel: .01, fmt: fNM,
        text: 'A (' + pq(A) + ') and B (' + pq(B) + ') lie on opposite meridians. How much longer is the way along the parallel than the great circle over the pole?',
        steps: [['Along the parallel: 180° × 60 × cos ' + lat + '° = 10' + NB + '800 × ' + cos(lat * RAD).toFixed(4), fNM(rl)],
          ['Great circle over the pole: 2 × (90° − ' + lat + '°) × 60', fNM(gcd)], ['Difference', fNM(ans), 't']] };
    },
    d => {                                               // shortest way over the pole
      const s = d.rnd() < .7 ? 1 : -1, la = d.int(110, 170) / 2, lb = d.int(110, 170) / 2, l1 = d.int(-17, 0) * 10, A = { lat: s * la, lon: l1 }, B = { lat: s * lb, lon: l1 + 180 }, ans = (180 - la - lb) * 60;
      return { mode: 'gc', set: { A, B }, kind: 'num', unit: 'NM', label: 'Distance', ans, tol: 2, fmt: fNM,
        text: 'What is the shortest distance from A (' + pq(A) + ') to B (' + pq(B) + ')? The two meridians are exactly opposite each other.',
        steps: [['A meridian and its opposite meridian together form a great circle over the ' + (s > 0 ? 'North Pole' : 'South Pole') + '.', '', 'n'],
          ['Arc = (90° − ' + ang(la) + ') + (90° − ' + ang(lb) + ')', ang(180 - la - lb)], ['Distance = ' + ang(180 - la - lb) + ' × 60 NM per degree', fNM(ans), 't']] };
    },
    d => {                                               // vertex latitude from the track at the equator
      const t0 = d.int(20, 70), trk = d.pick([t0, 180 - t0, 180 + t0, 360 - t0]), l0 = d.int(-17, 17) * 10, ans = 90 - t0, north = cos(trk * RAD) > 0, east = sin(trk * RAD) > 0;
      const B = { lat: north ? ans : -ans, lon: w180(l0 + (east ? 90 : -90)) };
      return { mode: 'gc', set: { A: { lat: 0, lon: l0 }, B }, hide: 'B', glob: 'On the globe: A on the equator. The vertex appears as B with the solution.', kind: 'num', unit: '°', label: 'Latitude of the vertex', ans, tol: .2, fmt: v => fDeg(v),
        text: 'A great circle crosses the equator at ' + sLon(l0) + ' on track ' + trk0(trk) + '. What latitude does it reach at its vertex?',
        steps: [['Angle between track and meridian', t0 + '°'], ['At the equator the angle between great circle and equator equals the latitude of the vertex: 90° − ' + t0 + '°', fDeg(ans) + NB + (north ? 'N' : 'S'), 't'],
          ['In general: cos vertex lat = cos lat × sin track angle = cos 0° × sin ' + t0 + '°', sin(t0 * RAD).toFixed(4)], ['The vertex lies 90° of longitude further on, at', sLon(B.lon)]] };
    },
    d => {                                               // vertex latitude from latitude and track
      const s = d.rnd() < .7 ? 1 : -1, lat = d.int(15, 55), t0 = d.int(35, 80), trk = s > 0 ? d.pick([t0, 360 - t0]) : d.pick([180 - t0, 180 + t0]), A = { lat: s * lat, lon: d.int(-17, 17) * 10 };
      const n = nav(A, LL(dest(V(A.lat, A.lon), trk, 20))), cv = cos(lat * RAD) * sin(t0 * RAD), ans = acos(cv) * DEG;
      return { mode: 'gc', set: { A, B: { lat: n.vx.lat, lon: n.vx.lon } }, hide: 'B', glob: 'On the globe: A is the given place. The vertex appears as B with the solution.', kind: 'num', unit: '°', label: 'Latitude of the vertex', ans, tol: .2, fmt: v => fDeg(v),
        text: 'A great circle passes through ' + pq(A) + ' on track ' + trk0(trk) + '. What is the latitude of its vertex?',
        steps: [['Angle between track and meridian', t0 + '°'], ['cos vertex lat = cos lat × sin track angle = cos ' + lat + '° × sin ' + t0 + '° = ' + cos(lat * RAD).toFixed(4) + ' × ' + sin(t0 * RAD).toFixed(4), cv.toFixed(4)],
          ['Vertex latitude = arccos ' + cv.toFixed(4), fDeg(ans) + NB + (s > 0 ? 'N' : 'S'), 't']] };
    },
    d => {                                               // from the vertex to the equator: longitude or track of the crossing
      const s = d.rnd() < .7 ? 1 : -1, lv = d.int(25, 70), lonv = d.int(-17, 17) * 10, east = d.bool(), A = { lat: s * lv, lon: lonv }, B = { lat: 0, lon: w180(lonv + (east ? 90 : -90)) };
      if (d.bool()) return { mode: 'gc', set: { A, B }, hide: 'B', glob: 'On the globe: A is the vertex. The equator crossing appears as B with the solution.', kind: 'lon', ans: B.lon, tol: .6 / 60, fmt: sLon, label: 'Longitude with E or W', eg: '120 E',
        text: 'The vertex of a great circle is at ' + pq(A) + '. At which longitude does the great circle cross the equator ' + (east ? 'east' : 'west') + ' of the vertex?',
        steps: [['Vertex and equator crossing are always 90° of longitude apart.', '', 'n']].concat(lonMove(lonv, 90, east ? 1 : -1)) };
      const ans = wrap360((east ? 90 : 270) + (east ? 1 : -1) * s * lv);
      return { mode: 'gc', set: { A, B }, glob: 'On the globe: A is the vertex, B the equator crossing.', kind: 'trk', ans, tol: .5, fmt: trkF,
        text: 'The vertex of a great circle is at ' + pq(A) + '. An aircraft follows the great circle from the vertex towards the ' + (east ? 'east' : 'west') + '. On which track does it cross the equator?',
        steps: [['Track at the vertex', trk0(east ? 90 : 270)], ['The great circle crosses the equator at an angle equal to the vertex latitude', lv + '°'],
          [hemi(s) + ', flying ' + (east ? 'east' : 'west') + ': the track ' + ((east ? 1 : -1) * s > 0 ? 'increases' : 'decreases') + ' by ' + lv + '° on the way to the equator', trk0(ans), 't']] };
    },
    d => {                                               // rhumb line on a short leg: track or distance by plane sailing
      const [a, b] = capPair(d, (a, b, n) => n.nm > 150 && n.nm < 700 && abs(n.dlat) > 1 && abs(n.dlon) > 1.5 && abs(n.mlat) < 62 && a.lat * b.lat > 0), n = nav(a, b);
      const dep = n.dep(n.mlat), dlm = abs(n.dlat) * 60, w = atan2(dep, dlm) * DEG, trk = n.dlat > 0 ? (n.dlon > 0 ? w : 360 - w) : (n.dlon > 0 ? 180 - w : 180 + w), dist = hypot(dlm, dep);
      const rows = [['ch.lat = ' + fDM(n.dlat) + NB + NS(n.dlat), fInt(dlm) + '′'], ['ch.long = ' + fDM(n.dlon) + NB + EW(n.dlon), fInt(n.dlm) + '′'],
        ['Mean latitude = (' + fLat(a.lat) + ' + ' + fLat(b.lat) + ') ÷ 2', fLat(n.mlat)], ['Departure = ' + fInt(n.dlm) + ' × cos ' + fDeg(abs(n.mlat), 2), fNM(dep)]];
      if (d.bool()) return { mode: 'gc', set: { A: a, B: b }, kind: 'trk', ans: trk, tol: .6, fmt: fTrk,
        text: 'What is the rhumb line track from ' + cq(a) + ' to ' + cq(b) + '? Use the departure on the mean latitude.',
        steps: rows.concat([['tan angle = departure ÷ ch.lat = ' + dep.toFixed(1) + ' ÷ ' + fInt(dlm), fDeg(w)],
          ['Towards ' + NS(n.dlat) + ' and ' + EW(n.dlon) + ': track = ' + (n.dlat > 0 ? (n.dlon > 0 ? 'angle' : '360° − angle') : (n.dlon > 0 ? '180° − angle' : '180° + angle')), fTrk(trk), 't'], ['For comparison: exact on the sphere', fTrk(n.rlT), 'n']]) };
      return { mode: 'gc', set: { A: a, B: b }, kind: 'num', unit: 'NM', label: 'Distance', ans: dist, tol: 2, rel: .01, fmt: fNM,
        text: 'How long is the rhumb line from ' + cq(a) + ' to ' + cq(b) + '? Use ch.lat and the departure on the mean latitude.',
        steps: rows.concat([['Distance = √(ch.lat² + departure²) = √(' + fInt(dlm) + '² + ' + dep.toFixed(1) + '²)', fNM(dist), 't'], ['For comparison: exact on the sphere', fNM(n.rlNM), 'n']]) };
    },
    d => {                                               // initial great-circle track by the formula
      const [a, b] = capPair(d, (a, b, n) => n.d > 15 && n.d < 120 && abs(n.dlon) > 10 && !n.anti), n = nav(a, b), f1 = a.lat * RAD, f2 = b.lat * RAD, dl = n.dlon * RAD;
      const y = sin(abs(dl)) * cos(f2), x = cos(f1) * sin(f2) - sin(f1) * cos(f2) * cos(dl), w = atan2(y, x) * DEG;
      return { mode: 'gc', set: { A: a, B: b }, kind: 'trk', ans: n.t1, tol: .5, fmt: fTrk,
        text: 'What is the initial great-circle track from ' + cq(a) + ' to ' + cq(b) + '?',
        steps: [['ch.long = ' + fDM(n.dlon) + NB + EW(n.dlon), fDeg(abs(n.dlon), 2)], ['tan T = sin ch.long × cos φB ÷ (cos φA × sin φB − sin φA × cos φB × cos ch.long)', ''],
          ['= ' + f4(y) + ' ÷ ' + p4(x), abs(x) < 1e-9 ? '∞' : f4(y / x)], ['Angle from north towards ' + EW(n.dlon) + (x < 0 ? ', more than 90° because the divisor is negative' : ''), fDeg(w)],
          ['Track = ' + (n.dlon > 0 ? 'angle' : '360° − angle'), fTrk(n.t1), 't']] };
    },
    d => {                                               // longitude of the vertex from the equator crossing
      const t0 = d.int(20, 70), trk = d.pick([t0, 180 - t0, 180 + t0, 360 - t0]), l0 = d.int(-17, 17) * 10, east = sin(trk * RAD) > 0, north = cos(trk * RAD) > 0, ans = w180(l0 + (east ? 90 : -90));
      return { mode: 'gc', set: { A: { lat: 0, lon: l0 }, B: { lat: north ? 90 - t0 : t0 - 90, lon: ans } }, hide: 'B', glob: 'On the globe: A on the equator. The vertex appears as B with the solution.', kind: 'lon', ans, tol: .6 / 60, fmt: sLon, label: 'Longitude with E or W', eg: '120 E',
        text: 'A great circle crosses the equator at ' + sLon(l0) + ' on track ' + trk0(trk) + '. At which longitude is the next vertex?',
        steps: [['On track ' + trk0(trk) + ' the great circle heads ' + (north ? 'north' : 'south') + (east ? 'east' : 'west'), '', 'n'], ['The vertex lies 90° of longitude ' + (east ? 'east' : 'west') + ' of the equator crossing', '', 'n']].concat(lonMove(l0, 90, east ? 1 : -1)) };
    },
    d => {                                               // flight time on the great circle between two capitals
      const [a, b] = capPair(d, (a, b, n) => n.d > 8 && n.d < 90), n = nav(a, b), gs = d.int(40, 52) * 10, f1 = a.lat * RAD, f2 = b.lat * RAD, cd = sin(f1) * sin(f2) + cos(f1) * cos(f2) * cos(n.dlon * RAD), ans = n.nm / gs * 60;
      return { mode: 'gc', set: { A: a, B: b }, kind: 'dur', ans, tol: max(2, ans * .01), fmt: v => fDur(v / 60), label: 'Flight time', unit: 'h:mm', eg: '7:45',
        text: 'An aircraft flies the great circle from ' + cq(a) + ' to ' + cq(b) + ' at a groundspeed of ' + gs + NB + 'kt. How long does the flight take?',
        steps: [['cos d = sin φA × sin φB + cos φA × cos φB × cos ch.long', f4(cd)], ['d = arccos ' + f4(cd), fDeg(n.d, 2)], ['Distance = d × 60', fNM(n.nm)],
          ['Flight time = ' + fNM(n.nm) + ' ÷ ' + gs + NB + 'kt', fDur(ans / 60), 't']] };
    }
  ],
  var: [
    d => {                                               // true track to magnetic track
      const a = capVar(d), ve = varAt(a), v = round(ve), tt = d.int(0, 359), ans = wrap360(tt - v);
      return { mode: 'var', set: { A: a, B: LL(dest(a.v, tt, 8)) }, hide: 'B', glob: 'On the globe: A = ' + a.city + '. The track appears with the solution.', kind: 'trk', ans, tol: .5, fmt: trkF, label: 'Magnetic track',
        text: 'Near ' + a.city + ' the variation is ' + fV(v) + '. The true track is ' + trk0(tt) + '. What is the magnetic track?',
        steps: [[varRule(v, true), '', 'n'], ['MT = TT ' + (v < 0 ? '+' : '−') + ' variation = ' + trk0(tt) + (v < 0 ? ' + ' : ' − ') + abs(v) + '°', trk0(ans), 't'], ['Variation at ' + a.city + ' by WMM 2025, unrounded', fVar(ve), 'n']] };
    },
    d => {                                               // magnetic track to true track
      const a = capVar(d), ve = varAt(a), v = round(ve), tt = d.int(0, 359), mt = wrap360(tt - v);
      return { mode: 'var', set: { A: a, B: LL(dest(a.v, tt, 8)) }, hide: 'B', glob: 'On the globe: A = ' + a.city + '. The track appears with the solution.', kind: 'trk', ans: tt, tol: .5, fmt: trkF, label: 'True track',
        text: 'Near ' + a.city + ' the variation is ' + fV(v) + '. The magnetic track is ' + trk0(mt) + '. What is the true track?',
        steps: [[varRule(v, false), '', 'n'], ['TT = MT ' + (v < 0 ? '−' : '+') + ' variation = ' + trk0(mt) + (v < 0 ? ' − ' : ' + ') + abs(v) + '°', trk0(tt), 't'], ['Variation at ' + a.city + ' by WMM 2025, unrounded', fVar(ve), 'n']] };
    },
    d => {                                               // true heading to compass heading
      const a = capVar(d), v = round(varAt(a)), dev = d.pick([-4, -3, -2, -1, 1, 2, 3, 4]), th = d.int(0, 359), mh = wrap360(th - v), ch = wrap360(mh - dev);
      return { mode: 'var', set: { A: a, B: LL(dest(a.v, th, 8)) }, hide: 'B', glob: 'On the globe: A = ' + a.city + '. The direction appears with the solution.', kind: 'trk', ans: ch, tol: .5, fmt: trkF, label: 'Compass heading',
        text: 'True heading ' + trk0(th) + ', variation ' + fV(v) + ' (near ' + a.city + '), deviation ' + fV(dev) + '. Which compass heading do you steer?',
        steps: [['MH = TH ' + (v < 0 ? '+' : '−') + ' variation = ' + trk0(th) + (v < 0 ? ' + ' : ' − ') + abs(v) + '°', trk0(mh)], ['CH = MH ' + (dev < 0 ? '+' : '−') + ' deviation = ' + trk0(mh) + (dev < 0 ? ' + ' : ' − ') + abs(dev) + '°', trk0(ch), 't'],
          ['From true to compass: add west, subtract east.', '', 'n']] };
    },
    d => {                                               // compass heading to true heading
      const a = capVar(d), v = round(varAt(a)), dev = d.pick([-4, -3, -2, -1, 1, 2, 3, 4]), th = d.int(0, 359), mh = wrap360(th - v), ch = wrap360(mh - dev);
      return { mode: 'var', set: { A: a, B: LL(dest(a.v, th, 8)) }, hide: 'B', glob: 'On the globe: A = ' + a.city + '. The direction appears with the solution.', kind: 'trk', ans: th, tol: .5, fmt: trkF, label: 'True heading',
        text: 'Compass heading ' + trk0(ch) + ', deviation ' + fV(dev) + ', variation ' + fV(v) + ' (near ' + a.city + '). What is the true heading?',
        steps: [['MH = CH ' + (dev < 0 ? '−' : '+') + ' deviation = ' + trk0(ch) + (dev < 0 ? ' − ' : ' + ') + abs(dev) + '°', trk0(mh)], ['TH = MH ' + (v < 0 ? '−' : '+') + ' variation = ' + trk0(mh) + (v < 0 ? ' − ' : ' + ') + abs(v) + '°', trk0(th), 't'],
          ['From compass to true: add east, subtract west.', '', 'n']] };
    },
    d => {                                               // find the variation or the deviation
      const isVar = d.bool(), x = d.int(0, 359), v = d.int(1, isVar ? 18 : 5) * (d.bool() ? 1 : -1), y = wrap360(x - v), names = isVar ? ['true track', 'magnetic track', 'variation', 'Magnetic', 'true'] : ['magnetic heading', 'compass heading', 'deviation', 'Compass', 'magnetic'];
      const cap = s => s[0].toUpperCase() + s.slice(1);
      return { mode: 'var', kind: 'lon', ans: v, tol: .1, fmt: v => fV(round(v * 10) / 10), label: cap(names[2]) + ' with E or W', eg: '7 W',
        text: cap(names[0]) + ' ' + trk0(x) + ', ' + names[1] + ' ' + trk0(y) + '. What is the ' + names[2] + '?',
        steps: [[cap(names[1]) + ' − ' + names[0] + ' = ' + trk0(y) + ' − ' + trk0(x) + (abs(y - x) > 180 ? ', taken across north' : ''), (v < 0 ? '+' : '−') + abs(v) + '°'],
          [names[3] + ' is ' + (v < 0 ? 'greater' : 'smaller') + ' than ' + names[4] + ': ' + names[2] + ' ' + (v < 0 ? 'west (“west is best”)' : 'east (“east is least”)'), fV(v), 't']] };
    },
    d => {                                               // variation brought up to date with its annual change
      const y0 = d.int(2016, 2022), y1 = d.int(2025, 2029), yrs = y1 - y0; let v0 = d.int(-12, 12) * 60 + d.pick([0, 15, 30, 45]), ch = d.int(1, 12) * (d.bool() ? 1 : -1);
      if (!v0) v0 = 30; if (v0 + ch * yrs === 0) ch += ch > 0 ? 1 : -1;
      const v1 = v0 + ch * yrs, fm = m => fVdm(m / 60), ce = ch < 0 ? 'W' : 'E';
      return { mode: 'var', kind: 'lon', ans: v1 / 60, tol: .6 / 60, fmt: fVdm, label: 'Variation with E or W', eg: '3 15 W',
        text: 'A chart from ' + y0 + ' gives the variation at a place as ' + fm(v0) + ', with an annual change of ' + abs(ch) + '′' + ce + '. What is the variation there in ' + y1 + '?',
        steps: [['Years: ' + y1 + ' − ' + y0, yrs + ''], ['Change: ' + yrs + ' × ' + abs(ch) + '′' + ce, fDM(abs(ch * yrs) / 60) + NB + ce],
          ['East counts plus, west minus: ' + (v0 < 0 ? '−' : '+') + fDM(v0 / 60) + (ch < 0 ? ' − ' : ' + ') + fDM(ch * yrs / 60), fm(v1), 't']] };
    },
    d => {                                               // QDM, QDR, QTE and QUJ
      const v = d.int(1, 15) * (d.bool() ? 1 : -1), qdm = d.int(1, 360), qdr = wrap360(qdm + 180), qte = wrap360(qdr + v), quj = wrap360(qte + 180), T = { QDM: qdm, QDR: qdr, QTE: qte, QUJ: quj };
      const [g, a] = d.pick([['QDM', 'QTE'], ['QTE', 'QDM'], ['QDR', 'QUJ'], ['QUJ', 'QDR']]), ve = v > 0 ? 'variation east' : 'variation west', pm = (up, x) => trk0(x) + (up === v > 0 ? ' + ' : ' − ') + abs(v) + '°';
      const name = { QDM: 'magnetic track to the station', QDR: 'magnetic bearing from the station', QTE: 'true bearing from the station', QUJ: 'true track to the station' };
      const steps = [[g + ' is the ' + name[g] + ', ' + a + ' the ' + name[a], '', 'n']];
      if (g === 'QDM') steps.push(['QDR = QDM ± 180°', trk0(qdr)], ['QTE = QDR ' + (v > 0 ? '+ ' : '− ') + ve + ' = ' + pm(true, qdr), trk0(qte), 't']);
      if (g === 'QTE') steps.push(['QDR = QTE ' + (v > 0 ? '− ' : '+ ') + ve + ' = ' + pm(false, qte), trk0(qdr)], ['QDM = QDR ± 180°', trk0(qdm), 't']);
      if (g === 'QDR') steps.push(['QTE = QDR ' + (v > 0 ? '+ ' : '− ') + ve + ' = ' + pm(true, qdr), trk0(qte)], ['QUJ = QTE ± 180°', trk0(quj), 't']);
      if (g === 'QUJ') steps.push(['QTE = QUJ ± 180°', trk0(qte)], ['QDR = QTE ' + (v > 0 ? '− ' : '+ ') + ve + ' = ' + pm(false, qte), trk0(qdr), 't']);
      return { mode: 'var', kind: 'trk', ans: T[a], tol: .5, fmt: trk0, label: a,
        text: 'A VDF station where the variation is ' + fV(v) + ' gives you a ' + g + ' of ' + trk0(T[g]) + '. What is the ' + a + '?', steps };
    },
    d => {                                               // magnetic track with the mean variation of a leg
      const va = d.int(1, 15) * (d.bool() ? 1 : -1); let vb = d.int(1, 15) * (d.bool() ? 1 : -1); if (vb === va) vb = -vb;
      const tt = d.int(0, 359), vm = (va + vb) / 2, ans = wrap360(tt - vm);
      return { mode: 'var', kind: 'trk', ans, tol: .5, fmt: trkF, label: 'Magnetic track',
        text: 'On a leg from A to B the variation is ' + fV(va) + ' at A and ' + fV(vb) + ' at B. Using the mean variation, what is the magnetic track for the true track ' + trk0(tt) + '?',
        steps: [['East counts plus, west minus: (' + (va < 0 ? '−' : '') + abs(va) + '° ' + (vb < 0 ? '−' : '+') + ' ' + abs(vb) + '°) ÷ 2', fVz(vm)],
          ['MT = TT ' + (vm < 0 ? '+ variation west' : '− variation east') + ' = ' + trk0(tt) + (vm < 0 ? ' + ' : ' − ') + abs(vm) + '°', trkF(ans), 't']] };
    },
    d => {                                               // horizontal component and dip
      if (d.bool()) {
        const T = d.int(40, 62), dip = d.int(20, 80), ans = T * cos(dip * RAD);
        return { mode: 'var', kind: 'num', unit: 'µT', label: 'H', ans, tol: .2, rel: .01, fmt: v => v.toFixed(1) + NB + 'µT',
          text: 'The total magnetic field is ' + T + NB + 'µT and the dip is ' + dip + '°. What is the horizontal component H, the part that directs the compass?',
          steps: [['H = total field × cos dip = ' + T + ' × ' + cos(dip * RAD).toFixed(4), ans.toFixed(1) + NB + 'µT', 't'], ['The vertical component Z = total field × sin dip does not direct the compass.', '', 'n']] };
      }
      const H = d.int(8, 35), Z = d.int(10, 60), ans = atan(Z / H) * DEG;
      return { mode: 'var', kind: 'num', unit: '°', label: 'Dip', ans, tol: .3, fmt: v => fDeg(v),
        text: 'At a place the horizontal component of the earth’s field is ' + H + NB + 'µT and the vertical component ' + Z + NB + 'µT. What is the dip?',
        steps: [['tan dip = Z ÷ H = ' + Z + ' ÷ ' + H, (Z / H).toFixed(4)], ['Dip = arctan ' + (Z / H).toFixed(4), fDeg(ans), 't']] };
    },
    d => {                                               // relative bearing of an NDB to a true bearing
      const mh = d.int(0, 359), rb = d.int(1, 359), v = d.int(1, 15) * (d.bool() ? 1 : -1), mb = wrap360(mh + rb), ans = wrap360(mb + v);
      return { mode: 'var', kind: 'trk', ans, tol: .5, fmt: trk0, label: 'True bearing to the NDB',
        text: 'Magnetic heading ' + trk0(mh) + '. The ADF shows an NDB at a relative bearing of ' + trk0(rb) + '. The variation at the aircraft is ' + fV(v) + '. What is the true bearing to the NDB?',
        steps: [['Magnetic bearing = MH + relative bearing = ' + trk0(mh) + ' + ' + trk0(rb) + (mh + rb >= 360 ? ' − 360°' : ''), trk0(mb)],
          ['True bearing = magnetic bearing ' + (v > 0 ? '+ variation east' : '− variation west') + ' = ' + trk0(mb) + (v > 0 ? ' + ' : ' − ') + abs(v) + '°', trk0(ans), 't'],
          ['For an NDB the variation at the aircraft is used, because the bearing is measured there.', '', 'n']] };
    }
  ],
  chart: [
    d => {                                               // chart convergency on a Lambert chart
      const s = d.rnd() < .8 ? 1 : -1, p0 = s * d.int(6, 13) * 5, l1 = d.int(-34, 30) * 5, dl = d.int(2, 12) * 5, l2 = w180(l1 + dl), ans = dl * sin(abs(p0) * RAD);
      return { mode: 'chart', set: { A: { lat: p0, lon: l1 }, B: { lat: p0, lon: l2 }, proj: 'lamb', p0 }, glob: 'On the globe: A and B lie on the two meridians at the parallel of origin.', kind: 'num', unit: '°', label: 'Chart convergency', ans, tol: .2, fmt: v => fDeg(v),
        text: 'A Lambert chart has its parallel of origin at ' + sLat(p0) + '. What is the chart convergency between the meridians ' + sLon(l1) + ' and ' + sLon(l2) + '?',
        steps: [dlonRow(l1, l2), ['Chart convergency = ch.long × sin parallel of origin = ' + dl + ' × ' + sin(abs(p0) * RAD).toFixed(4), fDeg(ans), 't'], ['The value holds on the whole chart, whatever the latitude.', '', 'n']] };
    },
    d => {                                               // standard parallels, or the parallel of origin from the chart convergency
      const s = d.rnd() < .8 ? 1 : -1, p0 = d.int(35, 62), dl = d.pick([10, 15, 20, 30, 40]), l1 = d.int(-17, 13) * 10, set = { A: { lat: s * p0, lon: l1 }, B: { lat: s * p0, lon: l1 + dl }, proj: 'lamb', p0: s * p0 }, k = d.int(0, 2);
      if (k === 0) {
        const h = d.int(4, 14), ans = dl * sin(p0 * RAD);
        return { mode: 'chart', set, glob: 'On the globe: A and B lie on two meridians ' + dl + '° apart at the parallel of origin.', kind: 'num', unit: '°', label: 'Chart convergency', ans, tol: .2, fmt: v => fDeg(v),
          text: 'A Lambert chart has the standard parallels ' + sLat(s * (p0 - h)) + ' and ' + sLat(s * (p0 + h)) + '. What is the chart convergency between two meridians ' + dl + '° apart?',
          steps: [['Parallel of origin ≈ midway between the standard parallels = (' + (p0 - h) + '° + ' + (p0 + h) + '°) ÷ 2', sLat(s * p0)], ['Chart convergency = ch.long × sin parallel of origin = ' + dl + ' × ' + sin(p0 * RAD).toFixed(4), fDeg(ans), 't']] };
      }
      if (k === 1) {
        const cc = round(dl * sin(p0 * RAD) * 10) / 10, ans = asin(cc / dl) * DEG;
        return { mode: 'chart', set, hide: 'AB', kind: 'num', unit: '°', label: 'Parallel of origin', ans, tol: .3, fmt: v => fDeg(v),
          text: 'On a Lambert chart two meridians ' + dl + '° apart meet at an angle of ' + cc.toFixed(1) + '°. What is the latitude of the parallel of origin?',
          steps: [['sin parallel of origin = chart convergency ÷ ch.long = ' + cc.toFixed(1) + ' ÷ ' + dl, (cc / dl).toFixed(4)], ['Parallel of origin = arcsin ' + (cc / dl).toFixed(4), fDeg(ans), 't']] };
      }
      const n = round(sin(p0 * RAD) * 1e4) / 1e4, ans = asin(n) * DEG;
      return { mode: 'chart', set, hide: 'AB', kind: 'num', unit: '°', label: 'Parallel of origin', ans, tol: .3, fmt: v => fDeg(v),
        text: 'The constant of the cone of a Lambert chart is ' + n.toFixed(4) + '. What is the latitude of the parallel of origin?',
        steps: [['Constant of the cone = sin parallel of origin', n.toFixed(4)], ['Parallel of origin = arcsin ' + n.toFixed(4), fDeg(ans), 't']] };
    },
    d => {                                               // scale of a Mercator chart on another latitude
      const s = d.rnd() < .7 ? 1 : -1, den = d.pick([1e6, 2e6, 25e5, 3e6, 4e6, 5e6, 6e6]), l1 = d.pick([0, 0, 0, 20, 30, 40]); let l2 = l1; while (l2 === l1) l2 = d.pick([30, 40, 45, 50, 55, 60]);
      const ans = den * cos(l2 * RAD) / cos(l1 * RAD), lon = d.int(-17, 15) * 10;
      return { mode: 'chart', set: { A: { lat: s * l1, lon }, B: { lat: s * l2, lon: lon + 20 }, proj: 'merc' }, glob: 'On the globe: A and B lie on the two latitudes.', kind: 'num', pre: '1 :', label: 'Scale, denominator', ans, tol: 1000, rel: .01, fmt: sc1000,
        text: 'A Mercator chart has a scale of 1 : ' + fInt(den) + (l1 ? ' at ' + sLat(s * l1) : ' at the equator') + '. What is its scale at ' + sLat(s * l2) + '?',
        steps: [['The scale of a Mercator chart grows with 1 ÷ cos lat, so the denominator gets smaller.', '', 'n'],
          ['Denominator = ' + fInt(den) + ' × cos ' + l2 + '° ÷ cos ' + l1 + '° = ' + fInt(den) + ' × ' + cos(l2 * RAD).toFixed(4) + ' ÷ ' + cos(l1 * RAD).toFixed(4), sc1000(ans), 't']] };
    },
    d => {                                               // chart length and distance
      const den = d.pick([25e4, 5e5, 1e6, 2e6, 5e6]), k = d.int(0, 2), km = den / 1e5;
      if (k === 0) {
        const cm = d.int(30, 280) / 10, ans = cm * den / 185200;
        return { mode: 'chart', kind: 'num', unit: 'NM', label: 'Distance', ans, tol: .5, rel: .01, fmt: fNM,
          text: 'A chart has a scale of 1 : ' + fInt(den) + '. How many NM are ' + cm.toFixed(1) + NB + 'cm on the chart?',
          steps: [['1 cm on the chart = ' + fInt(den) + ' cm on the ground', km + NB + 'km'], [cm.toFixed(1) + ' cm × ' + km + ' km', (cm * km).toFixed(1) + NB + 'km'], ['In NM: ' + (cm * km).toFixed(1) + ' ÷ 1.852', fNM(ans), 't']] };
      }
      if (k === 1) {
        const nm = d.int(2, 60) * 5 * (den >= 1e6 ? 4 : 1), ans = nm * 185200 / den;
        return { mode: 'chart', kind: 'num', unit: 'cm', label: 'Length on the chart', ans, tol: .1, rel: .01, fmt: v => v.toFixed(1) + NB + 'cm',
          text: 'A chart has a scale of 1 : ' + fInt(den) + '. How long is a distance of ' + fInt(nm) + NB + 'NM on the chart?',
          steps: [[fInt(nm) + ' NM × 1.852', (nm * 1.852).toFixed(1) + NB + 'km'], ['1 cm on the chart = ' + km + ' km on the ground', ''], ['Length = ' + (nm * 1.852).toFixed(1) + ' ÷ ' + km, ans.toFixed(1) + NB + 'cm', 't']] };
      }
      const cm = d.int(8, 30), nm = round(cm * den / 185200), ans = nm * 185200 / cm;
      return { mode: 'chart', kind: 'num', pre: '1 :', label: 'Scale, denominator', ans, tol: 1000, rel: .015, fmt: sc1000,
        text: 'On a chart a distance of ' + fInt(nm) + NB + 'NM is exactly ' + cm + NB + 'cm long. What is the scale of the chart?',
        steps: [[fInt(nm) + ' NM × 1.852 km', (nm * 1.852).toFixed(1) + NB + 'km'], ['In cm: × 100' + NB + '000', fInt(nm * 185200) + NB + 'cm'], ['Denominator = ground ÷ chart = ' + fInt(nm * 185200) + ' ÷ ' + cm, sc1000(ans), 't']] };
    },
    d => {                                               // straight line on a polar stereographic chart
      const s = d.rnd() < .75 ? 1 : -1, lat = d.int(65, 85), dir = d.bool() ? 1 : -1, dl = d.int(2, 12) * 10, l1 = d.int(-17, 17) * 10, A = { lat: s * lat, lon: l1 }, B = { lat: s * lat, lon: w180(l1 + dir * dl) };
      const rl = dir > 0 ? 90 : 270, ans = wrap360(rl - s * dir * dl / 2), n = nav(A, B);
      return { mode: 'chart', set: { A, B, proj: 'ps' }, kind: 'trk', ans, tol: .6, fmt: trkF,
        text: 'On a polar stereographic chart of the ' + (s > 0 ? 'North' : 'South') + ' Pole a straight line is drawn from A (' + pq(A) + ') to B (' + pq(B) + '). On which true track does the line leave A?',
        steps: [['Chart convergency = ch.long (constant of the cone 1)', dl + '°'], ['On the chart the triangle pole, A, B is isosceles: at A the straight line leaves the parallel by half the chart convergency', dl / 2 + '°'],
          ['Parallel towards the ' + (dir > 0 ? 'east' : 'west') + ' ' + trk0(rl) + ', the straight line lies on the polar side: ' + trk0(rl) + (s * dir > 0 ? ' − ' : ' + ') + dl / 2 + '°', trk0(ans), 't'],
          ['For comparison: on the sphere the great circle leaves A on', fTrk(n.t1), 'n']] };
    },
    d => {                                               // straight line on a Lambert chart: change of track
      const s = d.rnd() < .8 ? 1 : -1, p0 = d.int(7, 12) * 5, dir = d.bool() ? 1 : -1, dl = d.int(2, 6) * 5, l1 = d.int(-30, 30) * 5, l2 = w180(l1 + dir * dl), t1 = dir > 0 ? d.int(65, 115) : d.int(245, 295);
      const cc = dl * sin(p0 * RAD), ans = wrap360(t1 + s * dir * cc), A = { lat: s * p0, lon: l1 }, B = gcToMer(A, t1, l2) || { lat: s * p0, lon: l2 }, n = nav(A, B);
      return { mode: 'chart', set: { A, B, proj: 'lamb', p0: s * p0 }, hide: 'B', glob: 'On the globe: A lies on the first meridian at the parallel of origin. B appears with the solution.', kind: 'trk', ans, tol: .6, fmt: fTrk,
        text: 'On a Lambert chart with its parallel of origin at ' + sLat(s * p0) + ' a straight line crosses the meridian ' + sLon(l1) + ' on track ' + trk0(t1) + '. On which track does it cross the meridian ' + sLon(l2) + '?',
        steps: [dlonRow(l1, l2), ['Chart convergency = ch.long × sin parallel of origin = ' + dl + ' × ' + sin(p0 * RAD).toFixed(4), fDeg(cc)],
          [hemi(s) + ', going ' + (dir > 0 ? 'east' : 'west') + ': the track of the straight line ' + (s * dir > 0 ? 'increases' : 'decreases') + ' by the chart convergency: ' + trk0(t1) + (s * dir > 0 ? ' + ' : ' − ') + fDeg(cc), fTrk(ans), 't'],
          ['For comparison: on the sphere the great circle reaches the meridian on', fTrk(n.t2), 'n']] };
    },
    d => {                                               // scale of the polar stereographic chart away from the pole
      const s = d.rnd() < .75 ? 1 : -1, lat = d.int(10, 16) * 5, lon = d.int(-17, 17) * 10, k = 2 / (1 + sin(lat * RAD)), ans = (k - 1) * 100;
      return { mode: 'chart', set: { A: { lat: s * lat, lon }, B: { lat: s * 90, lon }, proj: 'ps' }, glob: 'On the globe: A at ' + lat + '° latitude, B at the pole.', kind: 'num', unit: '%', label: 'Difference', ans, tol: .3, fmt: v => v.toFixed(1) + NB + '%',
        text: 'By what percentage is the scale of a polar stereographic chart larger at ' + sLat(s * lat) + ' than at the pole?',
        steps: [['Scale factor = 1 ÷ cos² of half the polar distance = 1 ÷ cos² ((90° − ' + lat + '°) ÷ 2) = 1 ÷ cos² ' + (90 - lat) / 2 + '°', k.toFixed(4)], ['The same as 2 ÷ (1 + sin ' + lat + '°)', k.toFixed(4)], ['Difference from the pole', ans.toFixed(1) + NB + '%', 't']] };
    },
    d => {                                               // scale of a Mercator chart from the length of one degree of longitude
      const s = d.rnd() < .7 ? 1 : -1, cm = d.pick([2, 2.5, 3, 4, 5, 6, 8, 10]), lat = d.pick([0, 20, 30, 40, 45, 50, 55, 60]), lon = d.int(-17, 15) * 10, ground = 60 * 185200 * cos(lat * RAD), ans = ground / cm;
      return { mode: 'chart', set: { A: { lat: s * lat, lon }, B: { lat: s * lat, lon: lon + 1 }, proj: 'merc' }, glob: 'On the globe: A and B are 1° of longitude apart.', kind: 'num', pre: '1 :', label: 'Scale, denominator', ans, tol: 1000, rel: .01, fmt: sc1000,
        text: 'On a Mercator chart one degree of longitude is ' + cm + NB + 'cm long. What is the scale of the chart at ' + (lat ? sLat(s * lat) : 'the equator') + '?',
        steps: [['On the ground 1° of longitude = 60 NM × cos lat = 60 × ' + cos(lat * RAD).toFixed(4), fNM(60 * cos(lat * RAD))],
          ['In cm: × 185' + NB + '200', fInt(ground) + NB + 'cm'], ['Denominator = ground ÷ chart = ' + fInt(ground) + ' ÷ ' + cm, sc1000(ans), 't']] };
    },
    d => {                                               // a bearing from a VDF station, plotted on a Mercator chart
      const [A, B] = pairDeg(d, 30, 62, 6, 6, 20), n = nav(B, A), qte = round(n.t1), ans = wrap360(qte + n.convS / 2);
      return { mode: 'chart', set: { A: B, B: A, proj: 'merc' }, glob: 'On the globe: A is the station, B the aircraft.', kind: 'trk', ans, tol: .6, fmt: fTrk,
        text: 'An aircraft at about ' + pq(A) + ' (dead reckoning) gets a QTE of ' + trk0(qte) + ' from a VDF station at ' + pq(B) + '. Which true direction do you draw from the station on a Mercator chart?',
        steps: convRows(B, A, n).concat([['Conversion angle = convergency ÷ 2', fDeg(n.ca)], ['The QTE runs along the great circle; on a Mercator chart the straight line is the rhumb line.', '', 'n'],
          [convRule(n) + ': rhumb line = QTE ' + (n.convS > 0 ? '+' : '−') + ' CA = ' + trk0(qte) + (n.convS > 0 ? ' + ' : ' − ') + fDeg(n.ca), fTrk(ans), 't']]) };
    },
    d => {                                               // distance measured on a Mercator chart away from the equator
      const s = d.rnd() < .7 ? 1 : -1, den = d.pick([1e6, 2e6, 3e6, 5e6]), lat = d.pick([30, 40, 45, 50, 55, 60, 65]), cm = d.int(20, 120) / 10, lon = d.int(-17, 15) * 10;
      const local = den * cos(lat * RAD), km = cm * local / 1e5, ans = km / 1.852;
      return { mode: 'chart', set: { A: { lat: s * lat, lon }, B: { lat: s * lat, lon: lon + ans / 60 / cos(lat * RAD) }, proj: 'merc' }, glob: 'On the globe: A and B are the two points.', kind: 'num', unit: 'NM', label: 'Distance', ans, tol: .5, rel: .01, fmt: fNM,
        text: 'A Mercator chart has a scale of 1 : ' + fInt(den) + ' at the equator. Two points on ' + sLat(s * lat) + ' are ' + cm.toFixed(1) + NB + 'cm apart on the chart. How far apart are they on the ground?',
        steps: [['Scale at ' + lat + '°: denominator × cos lat = ' + fInt(den) + ' × ' + cos(lat * RAD).toFixed(4), '1 : ' + fInt(local)], ['On the ground: ' + cm.toFixed(1) + ' cm × ' + fInt(local), km.toFixed(1) + NB + 'km'],
          ['In NM: ' + km.toFixed(1) + ' ÷ 1.852', fNM(ans), 't']] };
    }
  ],
  time: [
    d => {                                               // LMT from UTC
      const a = capPick(d, k => abs(k.lon) > 8), ut = d.int(0, 287) * 5, raw = ut + a.lon * 4, ans = m1440(raw);
      return { mode: 'time', set: { A: a, B: { lat: a.lat, lon: 0 }, tm: ut }, glob: 'On the globe: A = ' + a.city + ', B on the prime meridian, where LMT equals UTC.', kind: 'hm', unit: 'LMT', ans, tol: 1, fmt: v => fHM(v / 60), label: 'Time', eg: '14:25',
        text: 'It is ' + fHM(ut / 60) + ' UTC. What is the local mean time (LMT) in ' + cq(a) + '?',
        steps: [lonTime(a.lon), [(a.lon > 0 ? 'East longitude: LMT = UTC + ' : 'West longitude: LMT = UTC − ') + hm0(a.lon / 15) + ' = ' + fHM(ut / 60) + (a.lon > 0 ? ' + ' : ' − ') + hm0(a.lon / 15), fHM(ans / 60) + dayNote(raw), 't']] };
    },
    d => {                                               // UTC from LMT
      const a = capPick(d, k => abs(k.lon) > 8), lmt = round(m1440(d.int(0, 287) * 5 + a.lon * 4)) % 1440, raw = lmt - a.lon * 4, ans = m1440(raw);
      return { mode: 'time', set: { A: a, B: { lat: a.lat, lon: 0 }, tm: ans }, glob: 'On the globe: A = ' + a.city + ', B on the prime meridian, where LMT equals UTC.', kind: 'hm', unit: 'UTC', ans, tol: 1, fmt: v => fHM(v / 60), label: 'Time', eg: '14:25',
        text: 'In ' + cq(a) + ' it is ' + fHM(lmt / 60) + ' LMT. What time is it in UTC?',
        steps: [lonTime(a.lon), [(a.lon > 0 ? 'East longitude: UTC = LMT − ' : 'West longitude: UTC = LMT + ') + hm0(a.lon / 15) + ' = ' + fHM(lmt / 60) + (a.lon > 0 ? ' − ' : ' + ') + hm0(a.lon / 15), fHM(ans / 60) + dayNote(raw), 't']] };
    },
    d => {                                               // difference of LMT between two capitals
      const [a, b] = capPair(d, (a, b, n) => abs(b.lon - a.lon) > 10 && abs(b.lon - a.lon) < 180 && n.d < 135), dl = b.lon - a.lon, ans = abs(dl) * 4;
      return { mode: 'time', set: { A: a, B: b }, kind: 'dur', ans, tol: 1, fmt: v => fDur(v / 60), label: 'Difference', unit: 'h:mm', eg: '5:40',
        text: 'What is the difference in local mean time (LMT) between ' + cq(a) + ' and ' + cq(b) + '?',
        steps: [dlonRow(a.lon, b.lon), ['In time: ' + fDeg(abs(dl), 2) + ' × 4 min per degree', fDur(ans / 60), 't'], [b.city + ' lies further ' + (dl > 0 ? 'east: the time there is later.' : 'west: the time there is earlier.'), '', 'n']] };
    },
    d => {                                               // LMT at B from LMT at A
      const [a, b] = capPair(d, (a, b, n) => abs(b.lon - a.lon) > 10 && abs(b.lon - a.lon) < 180 && n.d < 135), dl = b.lon - a.lon, ut = d.int(0, 287) * 5, ta = round(m1440(ut + a.lon * 4)) % 1440, ans = m1440(ta + dl * 4);
      return { mode: 'time', set: { A: a, B: b, tm: m1440(ta - a.lon * 4) }, kind: 'hm', unit: 'LMT', ans, tol: 1, fmt: v => fHM(v / 60), label: 'Time', eg: '14:25',
        text: 'In ' + cq(a) + ' it is ' + fHM(ta / 60) + ' LMT. What is the LMT at the same moment in ' + cq(b) + '?',
        steps: [dlonRow(a.lon, b.lon), ['In time: ' + fDeg(abs(dl), 2) + ' × 4 min per degree', fDur(abs(dl) / 15)],
          [b.city + ' lies further ' + (dl > 0 ? 'east, so the time there is later: ' : 'west, so the time there is earlier: ') + fHM(ta / 60) + (dl > 0 ? ' + ' : ' − ') + hm0(dl / 15), fHM(ans / 60) + dayNote(ta + dl * 4), 't']] };
    },
    d => {                                               // zone time
      const a = capPick(d, k => abs(k.lon) > 8 && abs(abs(k.lon) / 15 % 1 - .5) > .07), ut = d.int(0, 95) * 15, z = round(a.lon / 15), raw = ut + z * 60, ans = m1440(raw);
      return { mode: 'time', set: { A: a, B: { lat: a.lat, lon: z * 15 }, tm: ut }, glob: 'On the globe: A = ' + a.city + ', B on the central meridian of the time zone.', kind: 'hm', unit: 'zone time', ans, tol: 1, fmt: v => fHM(v / 60), label: 'Time', eg: '14:25',
        text: 'A ship at the longitude of ' + a.city + ' (' + fLon(a.lon) + ') keeps zone time. It is ' + fHM(ut / 60) + ' UTC. What time is it on board?',
        steps: [['Time zones are 15° wide and centred on the meridians 0°, 15°, 30° and so on.', '', 'n'], ['Zone = longitude ÷ 15, rounded = ' + fDeg(abs(a.lon), 2) + ' ÷ 15 = ' + (abs(a.lon) / 15).toFixed(2), abs(z) + NB + 'h'],
          [(a.lon > 0 ? 'East longitude: zone time = UTC + ' : 'West longitude: zone time = UTC − ') + abs(z) + ' h', fHM(ans / 60) + dayNote(raw), 't']] };
    },
    d => {                                               // sunrise or sunset: from LMT to UTC
      const a = capPick(d, k => abs(k.lat) < 58 && abs(k.lon) > 8), day = Date.UTC(new Date().getUTCFullYear(), d.int(0, 11), d.pick([1, 6, 11, 16, 21, 26])), rise = d.bool(), e = sunEvents(a.lat, a.lon, day, -0.833), t = rise ? e.rise : e.set;
      const lmt = round(m1440((t - day) / 6e4 + a.lon * 4)) % 1440, raw = lmt - a.lon * 4, ans = m1440(raw), t1 = t + w720(ans - m1440(t / 6e4)) * 6e4, d0 = floor(t1 / 864e5) * 864e5;
      return { mode: 'time', set: { A: a, B: { lat: a.lat, lon: 0 }, day: d0, tm: (t1 - d0) / 6e4 }, glob: 'On the globe: A = ' + a.city + ', B on the prime meridian.', kind: 'hm', unit: 'UTC', ans, tol: 1, fmt: v => fHM(v / 60), label: 'Time', eg: '14:25',
        text: 'On ' + dateEN(day) + ' the sun ' + (rise ? 'rises' : 'sets') + ' at ' + fHM(lmt / 60) + ' LMT on the latitude of ' + a.city + '. What time is that in ' + cq(a) + ' in UTC?',
        steps: [['Sunrise and sunset in LMT are the same for all places on one latitude.', '', 'n'], lonTime(a.lon),
          [(a.lon > 0 ? 'East longitude: UTC = LMT − ' : 'West longitude: UTC = LMT + ') + hm0(a.lon / 15) + ' = ' + fHM(lmt / 60) + (a.lon > 0 ? ' − ' : ' + ') + hm0(a.lon / 15), fHM(ans / 60) + dayNote(raw), 't']] };
    },
    d => {                                               // arc to time and time to arc
      if (d.bool()) {
        const arc = d.int(8, 716) / 4, ans = arc * 4;
        return { mode: 'time', kind: 'dur', ans, tol: .5, fmt: v => fDur(v / 60), label: 'Duration', unit: 'h:mm', eg: '2:30',
          text: 'How long does the mean sun take to sweep ' + fDM(arc) + ' of longitude?',
          steps: [['15° per hour, 1° in 4 minutes, 1′ in 4 seconds', '', 'n'], [floor(arc) + '° × 4 min' + (arc % 1 ? ' + ' + round(arc % 1 * 60) + '′ × 4 s' : ''), fDur(ans / 60), 't']] };
      }
      const mins = d.int(4, 280) * 5, ans = mins / 4;
      return { mode: 'time', kind: 'num', unit: '°', label: 'Angle', ans, tol: .1, fmt: v => fDeg(v, 2),
        text: 'Through how many degrees does the earth turn in ' + fDur(mins / 60) + '?',
        steps: [['In minutes', mins + NB + 'min'], ['1° in 4 minutes: ' + mins + ' ÷ 4', fDeg(ans, 2), 't'], ['That is ' + fDM(ans) + '.', '', 'n']] };
    },
    d => {                                               // a flight: departure in LMT of A, arrival in LMT of B
      const [a, b] = capPair(d, (a, b, n) => n.nm > 600 && n.nm < 5500 && abs(b.lon - a.lon) > 10 && abs(b.lon - a.lon) < 180), n = nav(a, b), dl = b.lon - a.lon;
      const ft = max(60, round(n.nm / 480 * 12) * 5), ut = d.int(0, 287) * 5, ta = round(m1440(ut + a.lon * 4)) % 1440, mid = ta + dl * 4, raw = mid + ft, ans = m1440(raw);
      return { mode: 'time', set: { A: a, B: b, tm: m1440(ta - a.lon * 4 + ft) }, kind: 'hm', unit: 'LMT', ans, tol: 1, fmt: v => fHM(v / 60), label: 'Time', eg: '14:25',
        text: 'An aircraft departs ' + cq(a) + ' at ' + fHM(ta / 60) + ' LMT and lands in ' + cq(b) + ' after a flight time of ' + fDur(ft / 60) + '. What is the LMT there on landing?',
        steps: [dlonRow(a.lon, b.lon), ['In time: ' + fDeg(abs(dl), 2) + ' × 4 min per degree', fDur(abs(dl) / 15)],
          ['Departure time in the LMT of ' + b.city + ': ' + fHM(ta / 60) + (dl > 0 ? ' + ' : ' − ') + hm0(dl / 15), fHM(m1440(mid) / 60) + dayNote(mid)],
          ['Landing = departure + flight time = ' + fHM(m1440(mid) / 60) + ' + ' + hm0(ft / 60), fHM(ans / 60) + dayNote(raw), 't']] };
    },
    d => {                                               // UTC from zone time
      const a = capPick(d, k => abs(k.lon) > 8 && abs(abs(k.lon) / 15 % 1 - .5) > .07), zt = d.int(0, 95) * 15, z = round(a.lon / 15), raw = zt - z * 60, ans = m1440(raw);
      return { mode: 'time', set: { A: a, B: { lat: a.lat, lon: z * 15 }, tm: ans }, glob: 'On the globe: A = ' + a.city + ', B on the central meridian of the time zone.', kind: 'hm', unit: 'UTC', ans, tol: 1, fmt: v => fHM(v / 60), label: 'Time', eg: '14:25',
        text: 'A ship at the longitude of ' + a.city + ' (' + fLon(a.lon) + ') keeps zone time. On board it is ' + fHM(zt / 60) + '. What time is it in UTC?',
        steps: [['Zone = longitude ÷ 15, rounded = ' + fDeg(abs(a.lon), 2) + ' ÷ 15 = ' + (abs(a.lon) / 15).toFixed(2), abs(z) + NB + 'h'],
          [(a.lon > 0 ? 'East longitude: UTC = zone time − ' : 'West longitude: UTC = zone time + ') + abs(z) + ' h', fHM(ans / 60) + dayNote(raw), 't']] };
    },
    d => {                                               // arrival in local time with the UTC offsets of departure and destination
      const o1 = d.int(-8, 10), o2 = (o => o === o1 ? (o1 > 0 ? o1 - 5 : o1 + 5) : o)(d.int(-8, 10)), dep = d.int(0, 95) * 15, ft = d.int(8, 64) * 10, u = dep - o1 * 60, raw = u + ft + o2 * 60, ans = m1440(raw);
      const off = o => o ? 'UTC' + (o < 0 ? '−' : '+') + abs(o) : 'UTC';
      return { mode: 'time', kind: 'hm', unit: 'LT', ans, tol: 1, fmt: v => fHM(v / 60), label: 'Local time', eg: '14:25',
        text: 'An aircraft departs at ' + fHM(dep / 60) + ' local time from an aerodrome that uses ' + off(o1) + '. The flight time is ' + fDur(ft / 60) + '. What is the local time of arrival at the destination, which uses ' + off(o2) + '?',
        steps: [['Departure in UTC = ' + fHM(dep / 60) + (o1 < 0 ? ' + ' : ' − ') + abs(o1) + ' h', fHM(m1440(u) / 60) + dayNote(u)], ['Arrival in UTC = ' + fHM(m1440(u) / 60) + ' + ' + hm0(ft / 60), fHM(m1440(u + ft) / 60) + dayNote(u + ft)],
          ['Arrival in local time = UTC ' + (o2 < 0 ? '− ' : '+ ') + abs(o2) + ' h', fHM(ans / 60) + dayNote(raw), 't']] };
    }
  ]
};

// ---------- questions of understanding: the first answer is the right one, the order is shuffled ----------
const MC = {
  pos: [
    { q: 'Which parallels of latitude are great circles?', a: ['Only the equator', 'All parallels', 'The equator and the two tropics', 'None'], why: 'A great circle has the centre of the earth as its centre. Only the equator does; all other parallels are small circles.' },
    { q: 'How long is 1′ of change of latitude along a meridian?', a: ['1 NM, at every latitude', '1 NM at the equator, less towards the poles', '1 km', '60 NM'], why: 'Meridians are half great circles. 1′ of great-circle arc is 1 NM, so 1° is 60 NM.' },
    { q: 'How long is the circumference of the earth, taking 1′ = 1 NM?', a: ['21 600 NM', '24 000 NM', '40 000 NM', '10 800 NM'], why: '360° × 60′ = 21 600′ = 21 600 NM, about 40 000 km.' },
    { q: 'What is a meridian?', a: ['Half a great circle from pole to pole', 'A small circle parallel to the equator', 'A complete great circle through both poles', 'A rhumb line on track 090°'], why: 'A meridian runs from pole to pole. Only together with its opposite meridian does it form a complete great circle.' },
    { q: 'What is the largest possible change of longitude (ch.long) between two places?', a: ['180°', '90°', '360°', '270°'], why: 'ch.long is always taken the shorter way. Beyond 180° the way round the other side is shorter.' },
    { q: 'The latitude of a place is the angle …', a: ['at the centre of the earth between the plane of the equator and the place, measured along the meridian', 'between the prime meridian and the meridian of the place', 'between the place and the nearer pole', 'between great circle and rhumb line at the place'], why: 'Latitude counts from 0° at the equator to 90° north or south. The angle between the prime meridian and the meridian of the place is the longitude.' },
    { q: 'How many kilometres is 1 NM?', a: ['1.852 km', '1.609 km', '1.582 km', '1.000 km'], why: '1 NM = 1 852 m. 1.609 km is the statute mile.' },
    { q: 'An aircraft takes off from the North Pole. What true track does it fly?', a: ['180°, whichever way it goes', '360°, whichever way it goes', 'It depends on the meridian chosen', '090°'], why: 'From the North Pole every direction is south. The track is 180°; only the meridian differs.' },
    { q: 'How far is it from the equator to a pole along a meridian?', a: ['5 400 NM', '10 800 NM', '2 700 NM', '21 600 NM'], why: '90° × 60 NM = 5 400 NM.' },
    { q: 'What is a small circle?', a: ['A circle on the earth whose plane does not pass through the centre of the earth', 'A circle whose plane passes through the centre of the earth', 'Any meridian', 'The equator'], why: 'Every parallel of latitude except the equator is a small circle.' },
    { q: 'What is the real shape of the earth?', a: ['An oblate spheroid, slightly flattened at the poles', 'A perfect sphere', 'A spheroid stretched along the polar axis', 'A spheroid flattened by about 10 % at the poles'], why: 'The polar diameter is about 43 km shorter than the equatorial one, about 0.3 %. For navigation calculations the earth is treated as a sphere.' }
  ],
  dep: [
    { q: 'At which latitude is the departure for a given change of longitude largest?', a: ['At the equator', 'At 45°', 'At 60°', 'At the poles'], why: 'Departure = ch.long (′) × cos latitude. The cosine is 1 at the equator and 0 at the pole.' },
    { q: 'At which latitude is the departure half as large as at the equator?', a: ['60°', '30°', '45°', '75°'], why: 'cos 60° = 0.5.' },
    { q: 'How long is 1° of change of longitude at the equator?', a: ['60 NM', '30 NM', '1 NM', '111 NM'], why: 'The equator is a great circle: 1° = 60′ = 60 NM, about 111 km.' },
    { q: 'Which formula gives the departure?', a: ['Departure (NM) = ch.long (′) × cos latitude', 'Departure (NM) = ch.long (′) × sin latitude', 'Departure (NM) = ch.lat (′) × cos latitude', 'Departure (NM) = ch.long (′) ÷ cos latitude'], why: 'The meridians converge towards the pole. Their distance apart shrinks with the cosine of latitude.' },
    { q: 'Departure is …', a: ['the east-west distance in NM between two meridians at a given latitude', 'the change of longitude in degrees and minutes', 'the distance along a meridian', 'the great-circle distance between two places'], why: 'The change of longitude is an angle. Departure is the distance that this angle covers at a given latitude.' },
    { q: 'An aircraft flies due east along 60°N for one hour at a groundspeed of 300 kt. What is its change of longitude?', a: ['10°', '5°', '2.5°', '20°'], why: '300 NM ÷ cos 60° = 600′ = 10°.' },
    { q: 'What happens to the departure between two meridians from the equator to the pole?', a: ['It decreases with the cosine of latitude, to zero at the pole', 'It stays the same', 'It increases with the sine of latitude', 'It decreases evenly, by the same amount per degree of latitude'], why: 'The decrease is not even: by 60° only half is lost, the other half goes in the last 30°.' },
    { q: 'Two aircraft fly due east at the same groundspeed, one along 30°N and one along 60°N. Which one gains longitude faster?', a: ['The one at 60°N', 'The one at 30°N', 'Both gain longitude at the same rate', 'It depends on the variation'], why: 'At 60°N one degree of longitude is only 30 NM long, at 30°N about 52 NM. The same distance covers more longitude at 60°N.' },
    { q: 'What is the departure between two meridians 10° apart at the North Pole?', a: ['0 NM', '600 NM', '300 NM', '10 NM'], why: 'cos 90° = 0: all meridians meet at the pole.' },
    { q: 'An aircraft flies along a parallel of latitude, not the equator, on a constant track of 090°(T). What kind of line does it follow?', a: ['A rhumb line, but not a great circle', 'A great circle', 'Both a great circle and a rhumb line', 'Neither a great circle nor a rhumb line'], why: 'A parallel cuts every meridian at 90°, so it is a rhumb line. Only the equator is also a great circle; the great circle between two places on one parallel lies on its polar side.' }
  ],
  conv: [
    { q: 'What is the convergency of two meridians at the equator?', a: ['Zero', 'Equal to the change of longitude', 'Half the change of longitude', '90°'], why: 'sin 0° = 0. At the equator the meridians are parallel.' },
    { q: 'What is the convergency of two meridians at the pole?', a: ['Equal to the change of longitude', 'Zero', 'Half the change of longitude', 'Twice the change of longitude'], why: 'sin 90° = 1. At the pole the meridians meet at an angle equal to their change of longitude.' },
    { q: 'The conversion angle is …', a: ['the angle between great circle and rhumb line at a place, half the convergency', 'the angle between two meridians', 'the angle between true north and magnetic north', 'twice the convergency'], why: 'The conversion angle is the same at A and at B. Together the two make up the convergency.' },
    { q: 'Northern hemisphere, flying east: how does the track along the great circle change?', a: ['It increases', 'It decreases', 'It stays the same', 'It first decreases, then increases'], why: 'The great circle lies on the polar side of the rhumb line. In the northern hemisphere its track increases going east and decreases going west.' },
    { q: 'Southern hemisphere, flying east: how does the track along the great circle change?', a: ['It decreases', 'It increases', 'It stays the same', 'It first increases, then decreases'], why: 'In the southern hemisphere it is the other way round: going east the track decreases, going west it increases.' },
    { q: 'Where does the great circle lie compared with the rhumb line between the same two places?', a: ['On the polar side, nearer the pole of its hemisphere', 'On the equator side', 'North of it in both hemispheres', 'The two always coincide'], why: 'Only along a meridian and along the equator do great circle and rhumb line coincide.' },
    { q: 'Which formula gives the earth convergency?', a: ['Convergency = ch.long × sin mean latitude', 'Convergency = ch.long × cos mean latitude', 'Convergency = ch.lat × sin mean latitude', 'Convergency = ch.long ÷ sin mean latitude'], why: 'With the sine, convergency grows from zero at the equator to the full change of longitude at the pole.' },
    { q: 'When is the conversion angle between two places zero?', a: ['When both are on the same meridian, or both on the equator', 'When both are on the same parallel', 'When both are at 45° latitude', 'Never'], why: 'On a meridian there is no change of longitude; on the equator the sine of latitude is zero. In both cases the rhumb line is also a great circle.' },
    { q: 'Two places on 30°N are 20° of longitude apart. What is the conversion angle?', a: ['5°', '10°', '2.5°', '8.7°'], why: 'Convergency = 20° × sin 30° = 10°. The conversion angle is half of it: 5°.' },
    { q: 'At which latitude is the convergency between two meridians half their change of longitude?', a: ['30°', '60°', '45°', '15°'], why: 'Convergency = ch.long × sin latitude, and sin 30° = 0.5.' },
    { q: 'Why is the conversion angle applied when a radio bearing is plotted on a Mercator chart?', a: ['Radio waves follow great circles, but a straight line on a Mercator chart is a rhumb line', 'To correct for variation', 'To correct for deviation', 'Because radio waves follow rhumb lines'], why: 'A bearing is measured along the great circle. On a Mercator chart it is turned by the conversion angle into the rhumb line, which can be drawn as a straight line.' }
  ],
  gc: [
    { q: 'Which line is the shortest route between two places on the sphere?', a: ['The shorter arc of the great circle', 'The rhumb line', 'The parallel of latitude', 'Any straight line on a Mercator chart'], why: 'The great circle (orthodrome) is the shortest route. A straight line on a Mercator chart is a rhumb line and therefore longer.' },
    { q: 'What is the track of a great circle at its vertex?', a: ['090° or 270°', '000° or 180°', '045° or 225°', 'Equal to the latitude of the vertex'], why: 'At the vertex the great circle reaches its highest latitude and runs exactly east or west.' },
    { q: 'A great circle has its vertex at 50°N. At what angle does it cross the equator?', a: ['50°', '40°', '90°', '25°'], why: 'The inclination of a great circle to the equator equals the latitude of its vertex, so its track at the equator is 090° or 270° plus or minus 50°.' },
    { q: 'How many degrees of longitude lie between the vertex of a great circle and the point where it crosses the equator?', a: ['90°', '45°', '180°', 'As many as the latitude of the vertex'], why: 'A great circle always crosses the equator 90° of longitude before and after its vertex. The two vertices are 180° apart.' },
    { q: 'The rhumb line …', a: ['crosses all meridians at the same angle', 'is always the shortest route', 'is always a great circle', 'changes its track all the time'], why: 'That is why it can be flown on a constant track. It is longer than the great circle, though.' },
    { q: 'Which rhumb lines are also great circles?', a: ['The meridians and the equator', 'All parallels of latitude', 'None', 'All rhumb lines on track 045°'], why: 'Meridians (track 000° or 180°) and the equator (track 090° or 270°) are both rhumb lines and great circles.' },
    { q: 'Where is the difference between great circle and rhumb line largest?', a: ['At high latitudes on east-west routes with a large change of longitude', 'At the equator', 'On flights along a meridian', 'It is the same everywhere'], why: 'At the equator and on meridians the two coincide. The higher the latitude and the larger the change of longitude, the more the great circle saves.' },
    { q: 'A rhumb line on track 045° is extended further and further. What happens?', a: ['It spirals towards the North Pole', 'It returns to its starting point', 'It crosses the equator a second time', 'It becomes a great circle'], why: 'An oblique rhumb line is a loxodrome: it winds round the pole in a spiral without reaching it in a finite number of turns.' },
    { q: 'How far is it along a great circle from its vertex to the point where it crosses the equator?', a: ['5 400 NM, 90° of arc', '10 800 NM, 180° of arc', '2 700 NM, 45° of arc', 'It depends on the latitude of the vertex'], why: 'Vertex and equator crossing are always 90° apart along the great circle: 90 × 60 NM = 5 400 NM.' },
    { q: 'Two places lie on the same parallel, not the equator. Where does the great circle between them run?', a: ['On the polar side of the parallel, and it is shorter', 'Along the parallel', 'On the equator side of the parallel', 'On the polar side, but it is longer'], why: 'The parallel is a small circle and a rhumb line. The great circle bulges towards the pole and is the shortest route.' },
    { q: 'How many great circles pass through two places that are not exactly opposite each other?', a: ['Exactly one', 'Two', 'Infinitely many', 'None'], why: 'The two places and the centre of the earth define one plane. Only through two antipodal points, such as the poles, do infinitely many great circles pass.' }
  ],
  var: [
    { q: 'What is an isogonal?', a: ['A line joining places of equal variation', 'A line joining places with no variation', 'A line joining places of equal dip', 'A line joining places of equal deviation'], why: 'The agonic line is the isogonal of 0°. Lines of equal dip are isoclinals.' },
    { q: 'What is the agonic line?', a: ['The line along which the variation is zero', 'The line along which the dip is zero', 'The line of largest variation', 'The line through the earth joining the two magnetic poles'], why: 'On the agonic line true and magnetic north point the same way. The line of zero dip is the magnetic equator, the aclinic line.' },
    { q: 'Variation is the angle between …', a: ['true north and magnetic north', 'magnetic north and compass north', 'true north and compass north', 'heading and track'], why: 'Between magnetic north and compass north lies the deviation.' },
    { q: 'Deviation is the angle between …', a: ['magnetic north and compass north', 'true north and magnetic north', 'true north and compass north', 'heading and track'], why: 'Deviation is caused by the aircraft’s own magnetic fields and depends on the heading.' },
    { q: 'Where is the horizontal component H of the earth’s magnetic field smallest?', a: ['At the magnetic poles', 'At the magnetic equator', 'On the agonic line', 'At the geographic equator'], why: 'At the magnetic poles the field lines point vertically into the earth: H is zero and the compass has no directive force.' },
    { q: 'What is the dip at the magnetic equator?', a: ['0°', '90°', '45°', 'Equal to the variation'], why: 'At the magnetic equator the field lines are horizontal. At the magnetic poles the dip is 90°.' },
    { q: 'Variation 10°W, true heading 090°. What is the magnetic heading?', a: ['100°', '080°', '090°', '110°'], why: 'Westerly variation is added (“west is best”): 090° + 10° = 100°.' },
    { q: 'Why does the variation at a place change over the years?', a: ['Because the earth’s magnetic field, and with it the magnetic poles, slowly moves', 'Because the geographic poles move', 'Because of the deviation of the aircraft', 'Because of the seasons'], why: 'That is why charts give the year of the isogonals and the annual change.' },
    { q: 'What is an isoclinal?', a: ['A line joining places of equal dip', 'A line joining places of equal variation', 'The line of zero variation', 'A line joining places of equal deviation'], why: 'Isoclinals join places of equal dip. The aclinic line, the magnetic equator, is the isoclinal of 0°.' },
    { q: 'How is the deviation of an aircraft compass found?', a: ['By a compass swing: compass headings are compared with known magnetic headings', 'From the isogonals on the chart', 'From the World Magnetic Model', 'By comparing true and magnetic north'], why: 'Deviation comes from the aircraft’s own magnetic fields. A compass swing measures it on several headings, and the results go on the deviation card.' },
    { q: 'How does a freely suspended magnetic needle lie at a magnetic pole?', a: ['Vertically, dip 90°', 'Horizontally, dip 0°', 'At 45°', 'Pointing to true north'], why: 'At the magnetic poles the field lines enter the earth vertically. H is zero, so the compass has no directive force.' }
  ],
  chart: [
    { p: 'merc', q: 'How does a rhumb line appear on a Mercator chart?', a: ['As a straight line', 'As a curve, concave to the pole', 'As a curve, concave to the equator', 'As a spiral'], why: 'On a Mercator chart the meridians are parallel straight lines. A line of constant track crosses them all at the same angle, so it is straight.' },
    { p: 'merc', q: 'How does a great circle that is neither a meridian nor the equator appear on a Mercator chart?', a: ['As a curve bulging towards the pole (concave to the equator)', 'As a straight line', 'As a curve bulging towards the equator (concave to the pole)', 'As a circle'], why: 'The great circle lies on the polar side of the rhumb line, and on the Mercator chart the rhumb line is the straight line.' },
    { p: 'lamb', q: 'How does a great circle appear on a Lambert chart?', a: ['Nearly as a straight line, slightly concave to the parallel of origin', 'As a curve strongly concave to the equator', 'Exactly like the rhumb line', 'As a spiral round the pole'], why: 'That is why the Lambert chart is good for drawing great circles and radio bearings as straight lines.' },
    { p: 'merc', q: 'Where is the scale of a normal Mercator chart correct?', a: ['At the equator', 'At the poles', 'On the standard parallels', 'Everywhere'], why: 'The cylinder touches the earth at the equator. From there the scale grows with 1 ÷ cos latitude.' },
    { p: 'merc', q: 'What is the chart convergency on a Mercator chart?', a: ['Zero, the meridians are parallel', 'Equal to the change of longitude', 'ch.long × sin latitude', 'ch.long × cos latitude'], why: 'It matches the earth only at the equator.' },
    { p: 'lamb', q: 'Where does the chart convergency of a Lambert chart equal the earth convergency?', a: ['At the parallel of origin', 'At the equator', 'At the pole', 'Everywhere on the chart'], why: 'The chart convergency is ch.long × sin parallel of origin everywhere. The earth has this value only at that one latitude.' },
    { p: 'ps', q: 'What is the chart convergency of a polar stereographic chart?', a: ['Equal to the change of longitude', 'Zero', 'Half the change of longitude', 'ch.long × sin 45°'], why: 'The meridians are straight lines meeting at the pole at their change of longitude. This matches the earth only at the pole.' },
    { p: 'lamb', q: 'Lambert chart with two standard parallels: where is the scale smallest?', a: ['At the parallel of origin, between the standard parallels', 'On the standard parallels', 'Outside the standard parallels', 'It is the same everywhere'], why: 'On the standard parallels the scale is correct. Between them it is slightly smaller, outside them it grows.' },
    { q: 'What does “conformal” (orthomorphic) mean for a chart?', a: ['Angles are shown correctly; at any point the scale is the same in all directions', 'Areas are shown correctly', 'The scale is the same all over the chart', 'All great circles are straight lines'], why: 'Mercator, Lambert and the polar stereographic chart are conformal. That is why tracks can be measured directly.' },
    { p: 'lamb', q: 'How does a rhumb line that is not a meridian appear on a Lambert chart?', a: ['As a curve, concave to the pole', 'As a straight line', 'As a curve, concave to the equator', 'As a circle round the equator'], why: 'On a Lambert chart the meridians converge. A line that crosses them all at the same angle must curve towards the pole.' }
  ],
  time: [
    { q: 'How much time corresponds to 1° of longitude?', a: ['4 minutes', '1 minute', '15 minutes', '1 hour'], why: 'The earth turns 360° in 24 hours: 15° per hour, 1° in 4 minutes, 1′ in 4 seconds.' },
    { q: 'Place B lies east of place A. What is true of local mean time (LMT)?', a: ['It is later at B than at A', 'It is earlier at B than at A', 'It is the same time at both places', 'It depends on the season'], why: 'The sun reaches places further east first. For every 15° east, LMT is one hour ahead.' },
    { q: 'How far below the horizon is the centre of the sun at the end of evening civil twilight?', a: ['6°', '0°', '12°', '18°'], why: 'Civil twilight 6°, nautical twilight 12°, astronomical twilight 18°.' },
    { q: 'You cross the date line flying east. What happens to the date?', a: ['It goes back one day', 'It goes forward one day', 'It stays the same', 'It goes forward two days'], why: 'Flying east you gain a day: the date is set back by one day. Flying west a day is skipped.' },
    { q: 'When is the sun overhead at noon over the Tropic of Cancer?', a: ['At the June solstice, around 21 June', 'At the December solstice, around 21 December', 'At the equinoxes in March and September', 'Every day of the year'], why: 'Around 21 June the sun’s declination reaches its largest northern value, about 23.5°.' },
    { q: 'How large can the equation of time become?', a: ['About 16 minutes', 'About 4 minutes', 'About 1 hour', 'It is always zero'], why: 'The equation of time is the difference between apparent and mean solar time. It is largest in early November.' },
    { q: 'What is UTC in terms of local time?', a: ['The local mean time (LMT) of the prime meridian', 'The zone time of the meridian 15°E', 'The apparent solar time at the equator', 'The standard time of Central Europe'], why: 'On the prime meridian the longitude is zero, so LMT = UTC there.' },
    { q: 'Where is twilight shortest?', a: ['Near the equator', 'At high latitudes', 'It is the same everywhere', 'At the polar circles'], why: 'At the equator the sun sets steeply. At high latitudes its path is shallow and twilight lasts long.' },
    { q: 'Where does the sun not set on 21 June?', a: ['North of the Arctic Circle, about 66.5°N', 'Everywhere north of 60°N', 'North of the Tropic of Cancer', 'Only exactly at the North Pole'], why: 'The Arctic Circle lies at 90° minus 23.5°. Poleward of it the sun stays above the horizon all day at the June solstice.' },
    { q: 'What is the declination of the sun at the equinoxes in March and September?', a: ['0°', '23.5°N', '23.5°S', '90°'], why: 'At the equinoxes the sun is overhead at the equator, and day and night are about equally long everywhere.' },
    { q: 'What is standard time?', a: ['The time a state sets by law for its territory, usually a fixed offset from UTC', 'The LMT of the capital', 'The zone time used by ships', 'UTC'], why: 'Standard times follow borders, not exact 15° zones. Summer time (daylight saving time) adds a further hour in many states.' }
  ]
};
function mcQ(t, i, d) {
  const m = MC[t][i % MC[t].length], ord = d.mix(m.a.map((x, j) => j));
  return { mode: t, kind: 'mc', text: m.q, opts: ord.map(j => m.a[j]), ans: ord.indexOf(0), show: m.a[0], steps: [[m.why, '']], set: m.p ? { proj: m.p } : null };
}

// ---------- building, judging and showing a task ----------
function quizBuild(cur) {
  let q;
  try { const d = dice(cur.seed); q = cur.k === 'm' ? mcQ(cur.t, cur.i, d) : GEN[cur.t][cur.i % GEN[cur.t].length](d); }
  catch (e) { if (window.console) console.error(e); q = mcQ(cur.t, 0, dice(cur.seed)); }
  q.t = cur.t;
  if (q.kind !== 'mc') q.show = q.fmt(q.ans);
  if (!q.label) q.label = { lat: 'Latitude with N or S', lon: 'Longitude with E or W', trk: 'Track', hm: 'Time', dur: 'Duration', ang: 'Angle in degrees and minutes' }[q.kind] || 'Answer';
  if (q.kind === 'trk') { q.unit = '°'; q.eg = q.eg || '058'; }
  if (!quizOwn(q)) { if (q.kind === 'mc') q.globDone = 'The globe shows the topic with your own points A and B.'; else if (q.glob === undefined) q.glob = 'A calculation only, nothing to show on the globe.'; }
  if (q.glob === undefined && q.set && q.set.A) {
    const A = q.set.A, B = q.set.B, h = q.hide || '';
    q.glob = h === 'AB' ? 'A and B appear on the globe with the solution.' : h === 'B' ? 'On the globe: A' + (A.city ? ' = ' + A.city : ' is the starting point') + '. B appears with the solution.'
      : A.city && B && B.city ? 'On the globe: A = ' + A.city + ', B = ' + B.city + '.' : '';
  }
  return q;
}
function parseNum(s) {
  s = String(s).trim().replace(/^1\s*:\s*/, '').replace(/\s*(nm|kts?|min|cm|km|µt|ut|deg|degrees?|grad|°[nsew]?|%)\.?$/i, '').replace(/[\s'’  ]/g, '').replace(',', '.').replace('−', '-');
  return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s) ? +s : null;
}
function parseHM(s, clock) {                             // "14:25", "1425", "5 h 40 min", "5:40" -> minutes
  s = String(s).trim().toLowerCase().replace(/\s*(utc|lmt|lt|uhr|z)$/, '').replace(/\s*min\.?$/, '').replace(/[  ]/g, ' ').trim();
  let m = s.match(/^(\d{1,2})\s*(?::|\.|h|hrs?|std\.?)\s*(\d{1,2})$/) || s.match(/^(\d{1,2})\s+(\d{2})$/) || (clock ? s.match(/^(\d{1,2})(\d{2})$/) : null);
  if (!m) { m = s.match(/^(\d{1,2})\s*(?:h|hrs?|hours?|std\.?)$/); if (m) m = [0, m[1], '0']; }
  if (!m || +m[2] > 59 || (clock && +m[1] > 23)) return null;
  return +m[1] * 60 + +m[2];
}
function quizJudge(q, raw) {                             // -> { ok, val } or { err }
  if (q.kind === 'mc') return raw === null || raw === undefined || !q.opts[raw] ? { err: 'Choose an answer first.' } : { ok: raw === q.ans, val: q.opts[raw] };
  const s = String(raw).trim(); if (!s) return { err: 'Enter an answer first.' };
  let v, diff, tol = q.tol, near = '';
  if (q.kind === 'lat' || q.kind === 'lon') {
    const isLat = q.kind === 'lat'; v = parseAng(s, isLat);
    if (v === null) return { err: 'Enter degrees and minutes with a direction, for example ' + q.eg + '.' };
    if (!/[NSEWO]/i.test(s) && !/^\s*[-−]/.test(s) && abs(v) > 1e-9 && abs(abs(v) - 180) > 1e-9) return { err: 'Add the direction: ' + (isLat ? 'N or S' : 'E or W') + '.' };
    diff = isLat ? abs(v - q.ans) : abs(wrap180(v - q.ans));
    if (diff > tol && abs(abs(v) - abs(q.ans)) <= tol) near = 'The value is right, the direction is not.';
  } else if (q.kind === 'ang') {
    v = parseAng(s.replace(/\s*[NSEW]$/i, ''), false); if (v === null) return { err: 'Enter degrees and minutes, for example ' + q.eg + '.' };
    v = abs(v); diff = abs(v - q.ans);
  } else if (q.kind === 'trk') {
    v = parseNum(s); if (v === null || v < 0 || v > 360) return { err: 'Enter the track as a number from 0 to 360.' };
    diff = abs(wrap180(v - q.ans));
  } else if (q.kind === 'hm' || q.kind === 'dur') {
    v = parseHM(s, q.kind === 'hm'); if (v === null) return { err: 'Enter hours and minutes, for example ' + q.eg + '.' };
    diff = q.kind === 'hm' ? abs(m1440(v - q.ans + 720) - 720) : abs(v - q.ans);
  } else {
    v = parseNum(s); if (v === null) return { err: 'Enter a number.' };
    tol = max(q.tol, (q.rel || 0) * abs(q.ans)); diff = abs(v - q.ans);
    if (diff > tol && abs(-v - q.ans) <= tol) near = 'The value is right, the sign is not.';
  }
  return { ok: diff <= tol + 1e-9, val: q.fmt(v), near };
}
function quizTol(q) {
  if (q.kind === 'lat' || q.kind === 'lon' || q.kind === 'ang') return q.tol < .05 / 60 ? '' : '±' + round(q.tol * 60) + '′';
  if (q.kind === 'trk') return '±' + q.tol.toFixed(1) + '°';
  if (q.kind === 'hm' || q.kind === 'dur') return '±' + floor(q.tol) + NB + 'min';
  const t = max(q.tol, (q.rel || 0) * abs(q.ans)), u = (q.unit || '').replace(/°[NSEW]$/, '°');
  return '±' + (t >= 10 ? fInt(t) : t < .01 ? String(t) : String(round(t * 100) / 100)) + (u && u !== '°' ? NB : '') + u;
}
function quizApply() {                                   // the task takes over the globe
  const s = QZ.q && QZ.q.set || {}, o = QZ.own; if (!QZ.q) return;
  if (!s.A && o) { S.A = { lat: o.A.lat, lon: o.A.lon }; S.B = { lat: o.B.lat, lon: o.B.lon }; S.proj = o.proj; S.p0 = o.p0; S.day = o.day; S.tm = o.tm; }   // no points of its own: back to the person's setup
  if (s.A) S.A = { lat: s.A.lat, lon: s.A.lon }; if (s.B) S.B = { lat: s.B.lat, lon: s.B.lon };
  if (s.proj) S.proj = s.proj; if (s.p0 !== undefined) S.p0 = s.p0;
  if (isFinite(s.day)) S.day = s.day; if (isFinite(s.tm)) S.tm = s.tm;
  $('preset').value = '';
}
function quizPick() {                                    // next task: topics take turns, each topic draws from a shuffled pool of all its tasks
  const rnd = dice(Math.random() * 4294967296), last = QZ.cur; let t = QZ.topic;
  if (!TOPICS[t]) {
    if (!QZ.order.length) { QZ.order = rnd.mix(TKEYS); if (last && QZ.order[0] === last.t) QZ.order.push(QZ.order.shift()); }
    t = QZ.order.shift();
  }
  let pool = QZ.pools[t];
  if (!pool || !pool.length) {
    pool = QZ.pools[t] = rnd.mix([...GEN[t].keys()].concat([...MC[t].keys()].map(i => 100 + i)));
    const lid = last && last.t === t ? (last.k === 'm' ? 100 : 0) + last.i : -1;
    if (pool[0] === lid && pool.length > 1) pool.push(pool.shift());
  }
  const id = pool.shift();
  if (QZ.round.i >= ROUND) QZ.round = { i: 0, ok: 0 };
  QZ.round.i++;
  QZ.cur = { t, k: id >= 100 ? 'm' : 'g', i: id % 100, seed: floor(rnd.rnd() * 4294967296) }; QZ.done = false; QZ.res = null; QZ.n++;
}
const finePointer = matchMedia('(pointer: fine)').matches;
function quizNew() {
  quizPick(); QZ.q = quizBuild(QZ.cur); quizApply(); quizSave(); quizShow(); fields(); timeFields(); render(); quizFrame();
  const el = $('qin'); if (el && finePointer) el.focus({ preventScroll: true });
}
function quizEnter(from) {                               // called when practice is opened; from = the topic the person comes from
  if (from || !QZ.own) QZ.own = { A: { lat: S.A.lat, lon: S.A.lon }, B: { lat: S.B.lat, lon: S.B.lon }, proj: S.proj, p0: S.p0, day: S.day, tm: S.tm, back: from || 'dep' };
  if (!QZ.cur) quizPick();
  if (!QZ.q) QZ.q = quizBuild(QZ.cur);
  quizApply(); quizSave(); quizShow(); fields(); timeFields();
}
function quizLeave() {                                   // practice is left: the person's own points, chart and time come back
  const o = QZ.own; QZ.own = null; quizSave(); if (!o) return;
  S.A = o.A; S.B = o.B; S.proj = o.proj; S.p0 = o.p0; S.day = o.day; S.tm = o.tm; fields(); timeFields();
}
function quizFrame(ms) {                                 // bring the given points into view without showing where a hidden one lies
  const hide = quizHide();
  if (hide === 'AB') { userView = false; go({ lon: view.lon, lat: clamp(view.lat, -30, 30), zoom: 1 }, ms); return; }   // nothing to point at: the whole globe, which gives nothing away
  if (hide === 'B') { userView = false; go({ lon: S.A.lon, lat: clamp(S.A.lat, -70, 70), zoom: 1.15 }, ms); return; }
  frame(ms);
}
const quizHead = () => 'Task ' + max(1, QZ.round.i) + ' of ' + ROUND + ' – ' + TOPICS[QZ.q.t];
function quizShow() {                                    // builds the card for the current task
  const q = QZ.q, box = $('qans'); if (!q) return;
  $('qmeta').textContent = quizHead(); $('qtext').textContent = q.text;
  box.textContent = '';
  if (q.kind === 'mc') {
    const fs = document.createElement('fieldset'), lg = document.createElement('legend'); lg.className = 'sr'; lg.textContent = 'Choose an answer'; fs.append(lg);
    q.opts.forEach((t, i) => { const l = document.createElement('label'), r = document.createElement('input'), sp = document.createElement('span'); l.className = 'qopt'; r.type = 'radio'; r.name = 'qmc'; r.value = i; sp.textContent = t; l.append(r, sp); fs.append(l); });
    box.append(fs);
  } else {
    const l = document.createElement('label'), w = document.createElement('span'), inp = document.createElement('input');
    l.htmlFor = 'qin'; l.textContent = q.label + (q.eg ? ', for example ' + q.eg : ''); w.className = 'qin';
    inp.type = 'text'; inp.id = 'qin'; inp.autocomplete = 'off'; inp.spellcheck = false; inp.setAttribute('autocapitalize', q.kind === 'lat' || q.kind === 'lon' ? 'characters' : 'off');
    inp.setAttribute('inputmode', q.kind === 'num' || q.kind === 'trk' ? 'decimal' : 'text'); inp.setAttribute('enterkeyhint', 'done');
    if (q.pre) { const p = document.createElement('span'); p.textContent = q.pre; w.append(p); }
    w.append(inp); if (q.unit) { const u = document.createElement('span'); u.textContent = q.unit; w.append(u); }
    box.append(l, w);
  }
  quizMark();
}
function quizMark() {                                    // everything that depends on whether the task is answered
  const q = QZ.q, done = QZ.done, res = QZ.res || {}, fb = $('qfb'), end = done && QZ.round.i >= ROUND;
  quizTopics(); if (!q) return;
  $('qerr').hidden = true; $('qcheck').hidden = $('qshow').hidden = done; $('qnext').hidden = $('qopen').hidden = !done;
  $('qopen').textContent = 'Open in ' + TOPICS[q.mode]; $('qnext').textContent = end ? 'Start a new round' : 'Next task';
  const hint = done && q.globDone ? q.globDone : q.glob || ''; $('qglob').textContent = hint; $('qglob').hidden = !hint;   // what the globe shows for this task
  for (const el of document.querySelectorAll('#qans input')) el.disabled = done;
  if (q.kind === 'mc') document.querySelectorAll('#qans .qopt').forEach((l, i) => { l.classList.toggle('ok', done && i === q.ans); l.classList.toggle('no', done && res.raw === i && i !== q.ans); if (done) l.firstChild.checked = res.raw === i; });
  else if (done && $('qin')) $('qin').value = res.raw || '';
  fb.className = 'qfb' + (!done ? '' : res.ok === true ? ' ok' : res.ok === false ? ' no' : '');
  const tol = q.kind === 'mc' ? '' : quizTol(q);
  fb.textContent = !done ? '' : (q.kind === 'mc' ? (res.ok === true ? 'Correct.' : res.ok === false ? 'Not quite. The answer is: ' + q.show + '.' : 'Solution: ' + q.show + '.')
    : res.ok === true ? 'Correct. Exact value: ' + q.show + '.' : res.ok === false ? 'Not quite. Your answer: ' + res.val + '. Correct is ' + q.show + (tol ? ' (tolerance ' + tol + ')' : '') + '.' + (res.near ? ' ' + res.near : '') : 'Solution: ' + q.show + '.')
    + (end ? ' Round complete: ' + QZ.round.ok + ' of ' + ROUND + ' correct.' : '');
}
function quizTopics() {                                  // the topic menu, each topic with its score
  const sel = $('qtopic'); let R = 0, T = 0; for (const k of TKEYS) { const s = QZ.stats[k] || [0, 0]; R += s[0]; T += s[1]; }
  if (!sel.options.length) for (const k of ['all'].concat(TKEYS)) { const o = document.createElement('option'); o.value = k; sel.append(o); }
  for (const o of sel.options) { const k = o.value, s = k === 'all' ? [R, T] : QZ.stats[k] || [0, 0]; o.textContent = (k === 'all' ? 'All topics' : TOPICS[k]) + (s[1] ? ' (' + s[0] + '/' + s[1] + ')' : ''); }
  sel.value = TOPICS[QZ.topic] ? QZ.topic : 'all';
}
function quizCheck(reveal) {
  const q = QZ.q; if (!q || QZ.done) return;
  const raw = q.kind === 'mc' ? (r => r ? +r.value : null)(document.querySelector('#qans input:checked')) : $('qin').value;
  let res;
  if (reveal) res = { ok: null, raw, val: '' };
  else { const j = quizJudge(q, raw); if (j.err) { $('qerr').textContent = j.err; $('qerr').hidden = false; return; } res = { ok: j.ok, raw, val: j.val, near: j.near || '' }; }
  const hid = quizHide();
  QZ.done = true; QZ.res = res; if (res.ok) QZ.round.ok++;
  const st = QZ.stats[q.t] || (QZ.stats[q.t] = [0, 0]); st[1]++; if (res.ok) st[0]++;
  quizSave(); quizMark(); render(); if (hid !== 'AB' || quizHide() !== 'AB') quizFrame();   // a globe that stays neutral keeps the view the person chose
  $('qnext').focus({ preventScroll: true }); if ($('qfb').scrollIntoView) $('qfb').scrollIntoView({ block: 'nearest' });
}
PANEL.quiz = () => {                                     // readout above, worked solution in the panel
  const q = QZ.q, r = QZ.round, done = QZ.done, answered = done ? r.i : max(0, r.i - 1); let R = 0, T = 0; for (const k of TKEYS) { const s = QZ.stats[k] || [0, 0]; R += s[0]; T += s[1]; }
  const score = ['This round', answered ? r.ok + ' of ' + answered : '–', T ? 'In total ' + R + ' of ' + T + ' correct (' + round(R / T * 100) + NB + '%)' : 'No task answered yet'];
  if (!q) { setRead(['Practice', '–', ''], score); return ''; }
  const ok = QZ.res ? QZ.res.ok : null;
  if (!done) { setRead([quizHead(), '?', 'Enter your answer and press Check'], score); return ''; }
  setRead([quizHead(), ok === true ? 'Correct' : ok === false ? 'Wrong' : 'Shown', q.kind === 'mc' ? '' : 'Solution: ' + q.show], score);
  $('r1v').className = ok === true ? 'ok' : ok === false ? 'no' : '';
  return q.steps.map(s => li(esc(s[0]), esc(s[1] || ''), s[2] || '')).join('');
};

// ---------- keeping the state ----------
const quizSnap = () => ({ topic: QZ.topic, cur: QZ.cur, done: QZ.done, res: QZ.res, n: QZ.n, stats: QZ.stats, pools: QZ.pools, order: QZ.order, own: QZ.own, round: QZ.round });
function quizSave() { try { localStorage.setItem(QKEY, JSON.stringify(quizSnap())); } catch (e) { /* storage may be unavailable */ } }
function quizRestore(o) {
  if (!o || typeof o !== 'object') return;
  const int = v => Number.isInteger(v) && v >= 0;
  if (o.topic === 'all' || TOPICS[o.topic]) QZ.topic = o.topic;
  if (int(o.n)) QZ.n = o.n;
  if (o.stats && typeof o.stats === 'object') for (const k of TKEYS) { const s = o.stats[k]; if (Array.isArray(s) && int(s[0]) && int(s[1]) && s[0] <= s[1]) QZ.stats[k] = [s[0], s[1]]; }
  if (o.pools && typeof o.pools === 'object') for (const k of TKEYS) { const p = o.pools[k]; if (Array.isArray(p)) QZ.pools[k] = [...new Set(p.filter(v => int(v) && (v < 100 ? v < GEN[k].length : v - 100 < MC[k].length)))]; }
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
  const rd = o.round;
  if (rd && typeof rd === 'object' && int(rd.i) && int(rd.ok) && rd.i <= ROUND && rd.ok <= rd.i) QZ.round = { i: rd.i, ok: rd.ok };
  if (QZ.cur && QZ.round.i < 1) QZ.round = { i: 1, ok: 0 };
}

// ---------- controls of the practice card ----------
$('qtopic').addEventListener('change', e => { QZ.topic = e.target.value; QZ.round = { i: 0, ok: 0 }; if (TOPICS[QZ.topic]) delete QZ.pools[QZ.topic]; quizNew(); });   // a topic chosen: a new round through all its tasks, none twice
$('qform').addEventListener('submit', e => { e.preventDefault(); if (QZ.done) quizNew(); else quizCheck(false); });
$('qshow').addEventListener('click', () => quizCheck(true));
$('qnext').addEventListener('click', () => quizNew());
$('qopen').addEventListener('click', () => { if (!QZ.q) return; QZ.own = null; setMode(QZ.q.mode); });   // the task's points stay on the globe, to explore them in the topic
$('qreset').addEventListener('click', () => { QZ.stats = {}; QZ.round = { i: 0, ok: 0 }; QZ.n = 0; QZ.pools = {}; QZ.order = []; quizNew(); });   // a clean start: new round, new task
