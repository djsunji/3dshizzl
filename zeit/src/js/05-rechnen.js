// Rechenkern (auch mit node prüfbar): Sonnenstand, Zeitgleichung, Auf- und Untergang, Dämmerung, Zeitzonen, Flüge und Aufgaben.
// Längen: Ost plus, West minus. Winkel in Grad, Zeiten in Stunden. t = Stunden seit 1.1.2027 0000 UTC.
const RAD = Math.PI / 180, NM_R = 3440.065;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const sm = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const mod = (a, n) => ((a % n) + n) % n;
const n360 = a => mod(a, 360), n180 = a => { const b = n360(a); return b > 180 ? b - 360 : b; };
const sinD = a => Math.sin(a * RAD), cosD = a => Math.cos(a * RAD);

/* ---------- Kugel (x zu 0° N 0° O, y zum Nordpol, z zu 90° W) ---------- */
const vOf = ll => { const p = ll[0] * RAD, l = ll[1] * RAD; return [Math.cos(p) * Math.cos(l), Math.sin(p), -Math.cos(p) * Math.sin(l)]; };
const llOf = v => [Math.atan2(v[1], Math.hypot(v[0], v[2])) / RAD, Math.atan2(-v[2], v[0]) / RAD];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const angOf = (a, b) => { const c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; return Math.atan2(Math.hypot(...c), dot(a, b)); };
const distNM = (a, b) => angOf(vOf(a), vOf(b)) * NM_R;
function slerpLL(a, b, u) { const A = vOf(a), B = vOf(b), w = angOf(A, B); if (w < 1e-9) return a.slice(); const s = Math.sin(w), k = Math.sin((1 - u) * w) / s, m = Math.sin(u * w) / s; return llOf([A[0] * k + B[0] * m, A[1] * k + B[1] * m, A[2] * k + B[2] * m]); }

/* ---------- Sonne (Näherung nach Meeus, Kap. 25 und 28; auf rund 0,01° und wenige Sekunden genau) ---------- */
const D2000 = 9861.5;                                   // Tage von J2000.0 (1.1.2000 1200 UT) bis 1.1.2027 0000 UTC
function sunAt(t) {
  const d = D2000 + t / 24, c = d / 36525, L = n360(280.46646 + 36000.76983 * c), M = n360(357.52911 + 35999.05029 * c), e = 0.016708634 - 0.000042037 * c;
  const C = (1.914602 - 0.004817 * c) * sinD(M) + (0.019993 - 0.000101 * c) * sinD(2 * M) + 0.000289 * sinD(3 * M), om = 125.04 - 1934.136 * c;
  const lam = L + C - 0.00569 - 0.00478 * sinD(om), eps = 23.4392911 - 0.0130042 * c + 0.00256 * cosD(om), nu = M + C;
  const dec = Math.asin(sinD(eps) * sinD(lam)) / RAD, ra = n360(Math.atan2(cosD(eps) * sinD(lam), cosD(lam)) / RAD), eot = 4 * n180(L - 0.0057183 - ra);
  return { dec, ra, eot, lam: n360(lam), eps, nu: n360(nu), R: 1.000001018 * (1 - e * e) / (1 + e * cosD(nu)), lon: n180(-15 * (mod(t, 24) - 12) - eot / 4), gst: n360(280.46061837 + 360.98564736629 * d) };
}
// Höhe und Azimut der Sonnenmitte ohne Refraktion
function sunAlt(ll, t, s) { s = s || sunAt(t); const H = n180(ll[1] - s.lon); return Math.asin(cl(sinD(ll[0]) * sinD(s.dec) + cosD(ll[0]) * cosD(s.dec) * cosD(H), -1, 1)) / RAD; }
function sunAz(ll, t, s) { s = s || sunAt(t); const H = n180(ll[1] - s.lon); return n360(Math.atan2(-sinD(H) * cosD(s.dec), cosD(ll[0]) * sinD(s.dec) - sinD(ll[0]) * cosD(s.dec) * cosD(H)) / RAD); }
// Grenzen: Auf- und Untergang = oberer Rand am Horizont (34' Refraktion + 16' Radius), Dämmerungen = Mitte der Sonne
const ALT = { rise: -5 / 6, civ: -6, nau: -12, ast: -18 };
const dip = ft => Math.acos(6371 / (6371 + ft * 0.0003048)) / RAD;              // Kimmtiefe, ohne Refraktion
// Auf- oder Untergang für den Tag day (1 = 1. Januar) in Ortszeit LMT: { up, dn } in Stunden LMT, dazu always: 'above' oder 'below'
function events(ll, day, a) {
  const t0 = (day - 1) * 24 - ll[1] / 15, one = sg => { let lmt = 12 + sg * 6, bad = null; for (let i = 0; i < 12; i++) { const s = sunAt(t0 + lmt), c = (sinD(a) - sinD(ll[0]) * sinD(s.dec)) / (cosD(ll[0]) * cosD(s.dec)); bad = c > 1 ? 'below' : c < -1 ? 'above' : null; lmt = 12 - s.eot / 60 + sg * Math.acos(cl(c, -1, 1)) / RAD / 15; } return bad ? { always: bad } : lmt; };
  const u = one(-1), d = one(1); if (u.always || d.always) return { up: null, dn: null, always: u.always || d.always }; return { up: u, dn: d, always: null };
}
const noonLMT = (ll, day) => 12 - sunAt((day - 1) * 24 + 12 - ll[1] / 15).eot / 60;
// alles für einen Tag: Aufgang, Untergang, Dämmerungen, Taglänge (LMT)
function dayOf(ll, day) { const r = {}; for (const k in ALT) r[k] = events(ll, day, ALT[k]); r.noon = noonLMT(ll, day); r.len = r.rise.always ? (r.rise.always === 'above' ? 24 : 0) : r.rise.dn - r.rise.up; r.tw = r.rise.always || r.civ.always ? null : (r.civ.dn - r.rise.dn) * 60; return r; }

/* ---------- Kalender 2027 und Zeitzonen ---------- */
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], WD = ['Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed'];
const dt = day => { const d = new Date(Date.UTC(2027, 0, day)); return { d: d.getUTCDate(), m: d.getUTCMonth(), y: d.getUTCFullYear() }; };
const dayNo = (d, m) => Math.round((Date.UTC(2027, m - 1, d) - Date.UTC(2027, 0, 1)) / 864e5) + 1;
const dayT = (day, s) => { const x = dt(day); return x.d + ' ' + (s ? MON[x.m].slice(0, 3) : MON[x.m]); }, wdT = day => WD[mod(day, 7)];   // 1.1.2027 ist ein Freitag
// Uhrzeit hh:mm aus Stunden (auf die Minute gerundet)
const hhmm = h => { const m = mod(Math.round(h * 60), 1440); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const durT = h => { const m = Math.round(Math.abs(h) * 60); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + String(m % 60).padStart(2, '0') + ' min' : ''); };
const offMin = (z, t) => { let o = ZONES[z][0][1]; for (const [h, m] of ZONES[z]) if (t >= h) o = m; return o; };
const offT = m => 'UTC' + (m === 0 ? '' : (m > 0 ? '+' : '−') + Math.floor(Math.abs(m) / 60) + (m % 60 ? ':' + String(Math.abs(m) % 60).padStart(2, '0') : ''));
const summerOn = (z, t) => ZONES[z].length > 1 && offMin(z, t) > Math.min(...ZONES[z].map(x => x[1]));
// Zonen auf See: 15° breit, Mitte bei 0°, 15°, 30° …
const seaZone = lon => { const n = Math.floor((Math.abs(n180(lon)) + 7.5) / 15) * Math.sign(n180(lon)); return n || 0; };
const arcT = lon => { const m = Math.abs(lon) * 4; return Math.floor(m / 60 + 1e-9) + ' h ' + String(Math.round(m % 60) % 60).padStart(2, '0') + ' min'; };

/* ---------- Flüge: Grosskreis mit fester Geschwindigkeit, Zeiten gerundet ---------- */
// dep: Tag und Stunde in Ortszeit am Abflugort; T Flugzeit in Stunden; ft Reiseflughöhe
const FL = {
  CON: { n: 'London to New York', ac: 'conc', s: 'Concorde, westbound', a: 'LON', b: 'NYC', day: dayNo(20, 10), dep: 18.5, T: 3.42, ft: 55000 },
  EAST: { n: 'Boston to Zürich', ac: 'a359', s: 'A350-900, eastbound', a: 'BOS', b: 'ZRH', day: dayNo(3, 10), dep: 21 + 40 / 60, T: 7.25, ft: 39000 },
  NZ: { n: 'Auckland to Honolulu', ac: 'b789', s: '787-9, over the date line', a: 'AKL', b: 'HNL', day: dayNo(22, 1), dep: 22, T: 8.5, ft: 39000 },
  BACK: { n: 'Honolulu to Auckland', ac: 'b789', s: '787-9, back again', a: 'HNL', b: 'AKL', day: dayNo(23, 1), dep: 10, T: 9, ft: 39000 },
};
for (const k in FL) { const f = FL[k]; f.A = CITY[f.a]; f.B = CITY[f.b]; f.t0 = (f.day - 1) * 24 + f.dep - offMin(f.A.z, (f.day - 1) * 24 + f.dep) / 60; f.nm = distNM(f.A.ll, f.B.ll); f.gs = f.nm / (f.T - 0.3); }
// Zustand nach h Stunden: Ort, Höhe, Sonne; in den ersten und letzten 0,35 h steigt und sinkt das Flugzeug (und fliegt langsamer)
function flAt(k, h) {
  const f = FL[k], u = cl(h / f.T, 0, 1), r = 0.35 / f.T, prog = x => x < r ? x * x / 2 / r : x > 1 - r ? 1 - r - (1 - x) * (1 - x) / 2 / r : x - r / 2, w = prog(u) / (1 - r), ll = slerpLL(f.A.ll, f.B.ll, cl(w, 0, 1)), ft = f.ft * sm(u, 0, r) * (1 - sm(u, 1 - r, 1)), t = f.t0 + h, s = sunAt(t), alt = sunAlt(ll, t, s), dp = dip(ft);
  return { h, ll, ft, t, alt, az: sunAz(ll, t, s), dip: dp, vis: alt + 5 / 6 + dp, up: alt > -5 / 6 - dp };
}
// Auf- und Untergänge unterwegs: [{ h, up }]
function flEvents(k) { const E = [], n = 1200, T = FL[k].T; let a = flAt(k, 0); for (let i = 1; i <= n; i++) { const b = flAt(k, T * i / n); if (a.up !== b.up) E.push({ h: b.h, up: b.up }); a = b; } return E; }

/* ---------- Aufgaben mit zufälligen Zahlen ---------- */
const pickR = (r, L) => L[Math.floor(r() * L.length)], rint = (r, a, b, s) => a + Math.floor(r() * ((b - a) / s + 1 - 1e-9)) * s;
const lonT = l => { const a = Math.abs(n180(l)), d = Math.floor(a + 1e-9), m = Math.round((a - d) * 60); return String(d).padStart(3, '0') + '°' + (m ? String(m).padStart(2, '0') + "'" : '') + (a < 1e-9 || Math.abs(a - 180) < 1e-9 ? '' : n180(l) > 0 ? 'E' : 'W'); };
const latT = l => Math.abs(l) < 0.05 ? '0°' : (Math.round(Math.abs(l) * 10) / 10) + '°' + (l > 0 ? 'N' : 'S');
const dh = (h, base) => { const d = Math.floor((Math.round(h * 60)) / 1440); return hhmm(h) + (d === (base || 0) ? '' : d > (base || 0) ? ' the next day' : ' the day before'); };
const ZP = [['Karachi', 5], ['Bangkok', 7], ['Tokyo', 9], ['Brisbane', 10], ['Nairobi', 3], ['Dubai', 4], ['Reykjavik', 0], ['Bogotá', -5], ['Buenos Aires', -3], ['Honolulu', -10], ['Phoenix', -7], ['Fiji', 12], ['Delhi', 5.5], ['Pago Pago', -11]];
const zT = o => offT(o * 60);
function makeQuestion(r, type) {
  type = type || pickR(r, ['lmt', 'lmt2', 'zone', 'sunset', 'date', 'arrive', 'twilight']); let q, ok, wr, why, set = {}; const hm5 = () => rint(r, 0, 23, 1) + rint(r, 0, 55, 5) / 60, f = h => dh(h);
  if (type === 'lmt') {
    const lon = rint(r, 5, 175, 5) * pickR(r, [1, -1]) + pickR(r, [0, 0, 0.25, 0.5]), u = hm5(), inv = r() < 0.5, d = lon / 15, a = inv ? u - d : u + d;
    q = inv ? `At longitude ${lonT(lon)} it is ${hhmm(u)} LMT. What is the time in UTC?` : `It is ${hhmm(u)} UTC. What is the local mean time (LMT) at longitude ${lonT(lon)}?`; ok = f(a); wr = [f(inv ? u + d : u - d), f(a + 1), f(a - 0.5), f(a + 0.5)];
    why = `${lonT(lon)} ÷ 15 = ${arcT(lon)}. ${lon > 0 ? 'East: LMT is ahead of UTC' : 'West: LMT is behind UTC'}, so ${inv ? 'UTC = LMT' : 'LMT = UTC'} ${(lon > 0) !== inv ? '+' : '−'} ${arcT(lon)} = <b>${ok}</b>.`; set = { lon, utc: mod(inv ? a : u, 24) };
  } else if (type === 'lmt2') {
    const a = rint(r, -170, 165, 5), b = n180(a + rint(r, 20, 110, 5) * pickR(r, [1, -1])), u = hm5(), d = (b - a) / 15, x = u + d; if (Math.abs(b - a) > 200) return makeQuestion(r, type);
    q = `It is ${hhmm(u)} LMT at ${lonT(a)}. What is the LMT at ${lonT(b)}?`; ok = f(x); wr = [f(u - d), f(x + 1), f(x - 1), f(x + 20 / 60)]; why = `Difference in longitude: ${Math.abs(b - a)}°. ${Math.abs(b - a)} ÷ 15 = ${arcT(b - a)}. ${lonT(b)} lies further ${b > a ? 'east, so its time is later' : 'west, so its time is earlier'}: <b>${ok}</b>.`; set = { lon: b, utc: mod(u - a / 15, 24) };
  } else if (type === 'zone') {
    let lon = rint(r, 8, 172, 1) * pickR(r, [1, -1]) + 0.5; if (Math.abs(mod(Math.abs(lon), 15) - 7.5) < 0.4) lon += 1; const z = seaZone(lon), g = n => offT(n * 60); q = `A ship is at ${lonT(lon)} on the open sea. Which zone time does it keep?`; ok = g(z); wr = [g(-z), g(z + 1), g(z - 1)];
    why = `${Math.abs(lon)} ÷ 15 = ${(Math.abs(lon) / 15).toFixed(2)}, to the nearest whole number ${Math.abs(z)}. Zones at sea are 15° wide and centred on 0°, 15°, 30° and so on. ${lon > 0 ? 'East is plus' : 'West is minus'}: <b>${ok}</b>.`; set = { lon, utc: 12, map: 'zones' };
  } else if (type === 'sunset') {
    const la = pickR(r, [0, 10, 20, 30, 40, 45, 50, 55]) * pickR(r, [1, -1]), lon = rint(r, 10, 170, 5) * pickR(r, [1, -1]), day = rint(r, 5, 360, 5), up = r() < 0.4, e = events([la, 0], day, ALT.rise), l = Math.round((up ? e.up : e.dn) * 60) / 60, x = l - lon / 15, w = up ? 'Sunrise' : 'Sunset';
    q = `${w} at latitude ${latT(la)} on ${dayT(day)} is ${hhmm(l)} LMT in the almanac. When is ${w.toLowerCase()} in UTC at ${latT(la)} ${lonT(lon)}?`; ok = f(x); wr = [f(l + lon / 15), hhmm(l), f(x + 1), f(x - 0.5)]; why = `The almanac gives LMT, good for every longitude. UTC = LMT ${lon > 0 ? '−' : '+'} ${lonT(lon)} ÷ 15 = ${hhmm(l)} ${lon > 0 ? '−' : '+'} ${arcT(lon)} = <b>${ok}</b>.`; set = { lat: la, lon, day, utc: mod(x, 24), map: 'twi' };
  } else if (type === 'date') {
    const [an, ao] = pickR(r, ZP), B = pickR(r, ZP.filter(x => Math.abs(x[1] - ao) > 6)), u = hm5(), x = u - ao + B[1], wd = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], g = h => hhmm(h) + ' on ' + wd[mod(2 + Math.floor(Math.round(h * 60) / 1440), 7)];
    q = `In ${an} (${zT(ao)}) it is ${hhmm(u)} on Wednesday. What are time and day in ${B[0]} (${zT(B[1])})?`; ok = g(x); wr = [g(x + 24), g(x - 24), g(u + ao - B[1]), g(x + 1)]; why = `First to UTC: ${hhmm(u)} ${ao >= 0 ? '−' : '+'} ${hhmm(Math.abs(ao))} = ${g(u - ao)}. Then ${B[1] >= 0 ? '+' : '−'} ${hhmm(Math.abs(B[1]))} = <b>${ok}</b>.`; set = { utc: mod(u - ao, 24), map: 'dates' };
  } else if (type === 'arrive') {
    const [an, ao] = pickR(r, ZP), B = pickR(r, ZP.filter(x => Math.abs(x[1] - ao) > 4)), u = hm5(), T = rint(r, 5, 13, 1) + pickR(r, [0, 0.25, 0.5, 0.75]), x = u - ao + T + B[1]; q = `Departure from ${an} (${zT(ao)}) at ${hhmm(u)} standard time, flight time ${durT(T)}. What is the standard time of arrival in ${B[0]} (${zT(B[1])})?`; ok = f(x); wr = [f(u + T), f(u + ao + T - B[1]), f(x + 1), f(x - 1)];
    why = `Departure in UTC: ${f(u - ao)}. Plus ${durT(T)}: ${f(u - ao + T)} UTC. ${zT(B[1])}: <b>${ok}</b>.`; set = { utc: mod(u - ao, 24), map: 'zones' };
  } else {
    const L = [['Where does civil twilight last the shortest time?', 'At the equator', ['At the poles', 'At 45° N', 'At the polar circle'], 'At the equator the Sun sinks almost straight down, so it needs only about 21 to 23 minutes from the horizon to 6° below.'],
      ['Evening civil twilight ends when the centre of the Sun is', '6° below the horizon', ['12° below the horizon', '18° below the horizon', '50′ below the horizon'], 'Civil twilight 6°, nautical twilight 12°, astronomical twilight 18°. Sunset itself is at 50′ below.'],
      ['Going from 10° N to 55° N on the same day, evening civil twilight', 'gets longer', ['gets shorter', 'stays the same', 'disappears'], 'Further from the equator the path of the Sun meets the horizon at a flatter angle, so 6° take more time.'],
      ['An aircraft at FL 390 sees sunset, compared with the ground below,', 'later', ['earlier', 'at the same time', 'only at the equinoxes later'], 'From high up the horizon lies about 3.5° lower. Sunset comes later and sunrise earlier.'],
      ['On what day are sunrise and sunset about 0600 and 1800 LMT all over the Earth?', 'At the equinoxes', ['At the solstices', 'At perihelion', 'Every day'], 'On about 21 March and 23 September the Sun is over the equator and the circle between day and night runs through both poles.']]; const x = pickR(r, L); q = x[0]; ok = x[1]; wr = x[2]; why = x[3]; set = { map: 'twi', utc: 15 };
  }
  const A = [ok]; for (const w of wr) if (!A.includes(w) && A.length < 4) A.push(w); for (let i = 1; A.length < 4; i++) { const w = f(i * 1.5 + 3); if (!A.includes(w)) A.push(w); }
  for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [A[i], A[j]] = [A[j], A[i]]; }
  return { type, q, a: A, c: A.indexOf(ok), why, set };
}
if (typeof module !== 'undefined') module.exports = { sunAt, sunAlt, sunAz, events, dayOf, noonLMT, dip, ALT, ZONES, CITY, IDL, offMin, offT, summerOn, seaZone, dayNo, dayT, wdT, dt, hhmm, durT, FL, flAt, flEvents, makeQuestion, distNM, mod, n180, lonT, arcT };
