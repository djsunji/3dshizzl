// Rechenkern ohne Browser: Planungsminima nach AMC6, AMC8 und AMC9 CAT.OP.MPA.182, TAF lesen und auf die Ankunftszeit anwenden (AMC3, AMC5),
// Zahl der Ausweichflugplätze (AMC2), Startausweichflugplatz (AMC1), Kreis für den Fuel ERA, Übungsaufgaben.
// Einheiten: Fuss über dem Flugplatz, Meter, Minuten seit 00:00 UTC am 14. Januar, Seemeilen, Knoten. Minima, TAF und Flug sind Lehrwerte.
const RAD = Math.PI / 180, NONE = 99999;                                    // NONE: keine Wolkenuntergrenze (keine BKN- oder OVC-Schicht)
function nm(a, b) { const p = a[0] * RAD, q = b[0] * RAD, s = Math.sin((q - p) / 2) ** 2 + Math.cos(p) * Math.cos(q) * Math.sin((b[1] - a[1]) * RAD / 2) ** 2; return 2 * 3440.065 * Math.asin(Math.sqrt(s)); }
const hhmm = m => { const r = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(r / 60)).padStart(2, '0') + ':' + String(r % 60).padStart(2, '0'); };
const F0 = n => Math.round(n).toLocaleString('en-US');
const cTxt = c => c >= NONE ? 'no ceiling' : F0(c) + ' ft', vTxt = v => v >= 10000 ? '10 km or more' : F0(v) + ' m';

/* ---------- Anflugarten (Lehrwerte) ---------- */
// ty: B = Type B, A3 = 3D Type A mit Systemminimum bis 200 ft, A = andere Type A, C = Circling. n = Zahl brauchbarer Anflüge dieser Art
const APPR = {
  ils: { n: 'ILS, CAT I', ty: 'B', dh: 200, v: 550, rwys: 1, h: 'DH' },
  ils2: { n: 'ILS on two runways', ty: 'B', dh: 200, v: 550, rwys: 2, h: 'DH' },
  ilsA: { n: 'ILS with DH 270 ft', ty: 'A3', dh: 270, v: 650, rwys: 1, h: 'DH' },
  rnp: { n: 'RNP, LNAV minima', ty: 'A', dh: 500, v: 1500, rwys: 1, h: 'MDH' },
  circ: { n: 'Circling', ty: 'C', dh: 600, v: 2400, rwys: 1, h: 'MDH' },
};
const TYN = { B: 'Type B', A3: '3D Type A', A: 'Type A', C: 'Circling' };
const ROLE = { dest: 'Destination', altn: 'Destination alternate', era: 'Fuel ERA', toalt: 'Take-off alternate', iso: 'Isolated aerodrome', noalt: 'Destination without alternate' };
const SCHEME = { basic: 'Basic (AMC6)', v8: 'Variation AMC8', v9: 'Variation AMC9' };
// Zuschlag auf die Betriebsminima: [ft, m]
function margin(ap, role, scheme) {
  if (role === 'dest' || role === 'toalt') return [0, 0];
  if (role === 'iso') scheme = 'basic';
  const t = ap.ty;
  if (t === 'C') return [400, 1500];
  if (scheme === 'v9' && t === 'B') return ap.rwys > 1 ? [100, 300] : [150, 450];
  if (scheme === 'v8' && t === 'B') return [200, 550];
  if (t === 'B') return [200, 800];
  if (scheme !== 'basic' && t === 'A3') return [200, 800];
  return [400, 1500];
}
// Was die Vorhersage mindestens zeigen muss. c = 0: für die Untergrenze gibt es keine Bedingung
function need(ap, role, scheme) {
  if (role === 'noalt') return { c: Math.max(2000, ap.circ ? ap.circ + 500 : 0), v: 5000, dc: 0, dv: 0 };
  const [dc, dv] = margin(ap, role, scheme || 'basic');
  if (role === 'dest' || role === 'toalt') return { c: ap.ty === 'B' ? 0 : ap.dh, v: ap.v, dc: 0, dv: 0 };
  return { c: ap.dh + dc, v: ap.v + dv, dc, dv };
}
const meets = (w, n) => w.ceil >= n.c && w.vis >= n.v;

/* ---------- TAF lesen ---------- */
const DAY0 = 14, tim = s => (+s.slice(0, 2) - DAY0) * 1440 + (+s.slice(2, 4)) * 60 + (s.length > 4 ? +s.slice(4, 6) : 0);
const TRANS = /TS|SH/, PERS = /FG|BR|HZ|DU|SA|DS|SS|RA|DZ|SN/;
function wxOf(tok) {                                                       // nur die Teile, die genannt sind
  const o = {}, sky = [];
  for (const s of tok) {
    let m;
    if ((m = s.match(/^(\d{3}|VRB)(\d\d)(?:G(\d\d))?KT$/))) o.wind = { dir: m[1] === 'VRB' ? -1 : +m[1], kt: +m[2], g: m[3] ? +m[3] : 0 };
    else if (s === 'CAVOK') { o.vis = 10000; o.ceil = NONE; o.wx = ''; }
    else if (/^\d{4}$/.test(s)) o.vis = s === '9999' ? 10000 : +s;
    else if (/^(FEW|SCT|BKN|OVC|VV)\d{3}/.test(s)) sky.push(s);
    else if (s === 'NSC') o.ceil = NONE;
    else if (s === 'NSW') o.wx = '';
    else if (/^[+-]?[A-Z]{2,6}$/.test(s)) o.wx = (o.wx ? o.wx + ' ' : '') + s;
  }
  if (sky.length) { const c = sky.filter(s => /^(BKN|OVC|VV)/.test(s)).map(s => +s.match(/\d{3}/)[0] * 100); o.ceil = c.length ? Math.min(...c) : NONE; }
  return o;
}
function parseTaf(txt) {
  const tk = txt.trim().split(/\s+/), T = { txt, icao: tk[1], gr: [] }; let i = 2; if (/Z$/.test(tk[i])) i++;
  const P = tk[i++].split('/'); T.a = tim(P[0]); T.b = tim(P[1]);
  let cur = { k: 'BASE', a: T.a, b: T.b, tok: [], src: tk.slice(0, i) };
  const end = () => { cur.w = wxOf(cur.tok); cur.txt = cur.src.concat(cur.tok).join(' '); T.gr.push(cur); };
  while (i < tk.length) {
    let m; const s = tk[i];
    if ((m = s.match(/^FM(\d{6})$/))) { end(); cur = { k: 'FM', a: tim(m[1]), b: T.b, tok: [], src: [s] }; i++; }
    else if (/^(BECMG|TEMPO|PROB\d\d)$/.test(s)) { end(); let k = s; const src = [s]; i++; if (/^PROB/.test(k) && tk[i] === 'TEMPO') { k += ' TEMPO'; src.push('TEMPO'); i++; } const q = tk[i].split('/'); src.push(tk[i++]); cur = { k, a: tim(q[0]), b: tim(q[1]), tok: [], src }; }
    else { cur.tok.push(s); i++; }
  }
  end(); return T;
}
/* ---------- TAF anwenden ---------- */
const lasting = g => { const w = g.w.wx || ''; return !TRANS.test(w); };       // Schauer und Gewitter sind vorübergehend, Nebel, Dunst, Dauerregen bleiben
// vorherrschend zur Zeit t: Verschlechterung ab Beginn der Änderung, Verbesserung erst ab ihrem Ende
function prevail(T, t) {
  let c = null; const src = {};
  T.gr.forEach((g, i) => {
    if (g.k === 'BASE' || (g.k === 'FM' && t >= g.a)) { c = Object.assign({ vis: 10000, ceil: NONE, wx: '', wind: { dir: -1, kt: 0, g: 0 } }, g.w); src.vis = src.ceil = src.wind = i; return; }
    if (g.k !== 'BECMG' || t < g.a) return;
    const o = Object.assign({}, c), full = t >= g.b;
    if ('vis' in g.w && (full || g.w.vis < c.vis)) { o.vis = g.w.vis; src.vis = i; }
    if ('ceil' in g.w && (full || g.w.ceil < c.ceil)) { o.ceil = g.w.ceil; src.ceil = i; }
    if ('wx' in g.w && (full || g.w.wx)) o.wx = g.w.wx;
    if (g.w.wind && (full || g.w.wind.kt > c.wind.kt)) { o.wind = g.w.wind; src.wind = i; }
    c = o;
  });
  return Object.assign(c, { src });
}
const isT = g => /TEMPO|PROB/.test(g.k);
// Zählt die Gruppe? TEMPO und PROB nur bei anhaltender Verschlechterung, PROB TEMPO nicht, Verbesserungen nie
function counts(T, g) {
  if (!isT(g)) return { ok: true, why: '' };
  const p = prevail(T, g.a), worse = ('vis' in g.w && g.w.vis < p.vis) || ('ceil' in g.w && g.w.ceil < p.ceil) || (g.w.wind && (g.w.wind.kt > p.wind.kt || g.w.wind.g > p.wind.g));
  if (!worse) return { ok: false, why: 'A temporary improvement is disregarded.' };
  if (/PROB\d\d TEMPO/.test(g.k)) return { ok: false, why: 'PROB TEMPO: may be disregarded.' };
  if (!lasting(g)) return { ok: false, why: 'Showers and thunderstorms are short-lived: may be disregarded.' };
  return { ok: true, why: 'Lasting conditions such as fog, mist or continuous rain apply.' };
}
// Was zur Zeit t für die Planung gilt
function applied(T, t) {
  const c = prevail(T, t);
  T.gr.forEach((g, i) => { if (!isT(g) || t < g.a || t > g.b || !counts(T, g).ok) return;
    if ('vis' in g.w && g.w.vis < c.vis) { c.vis = g.w.vis; c.src.vis = i; if (g.w.wx) c.wx = g.w.wx; } if ('ceil' in g.w && g.w.ceil < c.ceil) { c.ceil = g.w.ceil; c.src.ceil = i; } if (g.w.wind && g.w.wind.kt > c.wind.kt) { c.wind = g.w.wind; c.src.wind = i; } });
  return c;
}
const xw = (w, rwy) => w.dir < 0 ? w.kt : Math.abs(Math.sin((w.dir - rwy) * RAD)) * w.kt;
const gxw = (w, rwy) => w.dir < 0 ? (w.g || w.kt) : Math.abs(Math.sin((w.dir - rwy) * RAD)) * (w.g || w.kt);
// Schlechtester Wert von t0 bis t1, je Grösse mit der Gruppe, aus der er stammt; dazu der Entscheid je Gruppe
function assess(T, t0, t1, rwy) {
  const ts = [t0, t1]; T.gr.forEach(g => [g.a, g.b].forEach(x => { if (x > t0 && x < t1) ts.push(x, x - 0.01); }));
  const o = { vis: 1e9, ceil: 1e9, xw: -1, gust: -1, src: {} };
  ts.forEach(t => { const c = applied(T, t), x = xw(c.wind, rwy || 0), y = gxw(c.wind, rwy || 0); if (c.vis < o.vis) { o.vis = c.vis; o.src.vis = c.src.vis; } if (c.ceil < o.ceil) { o.ceil = c.ceil; o.src.ceil = c.src.ceil; } if (x > o.xw) { o.xw = x; o.src.wind = c.src.wind; } o.gust = Math.max(o.gust, y); });
  o.gr = T.gr.map((g, i) => {
    const inW = g.k === 'BASE' ? prevUsed(T, i, t0, t1) : g.a <= t1 && (g.k === 'FM' || g.k === 'BECMG' || g.b >= t0), c = counts(T, g);
    if (!inW) return { st: 'out', why: g.k === 'BASE' ? 'Replaced before the window.' : 'Outside the window.' };
    if (!c.ok) return { st: 'no', why: c.why };
    if (g.k === 'BECMG') { const p = prevail(T, g.a - 0.01), bad = ('vis' in g.w && g.w.vis < p.vis) || ('ceil' in g.w && g.w.ceil < p.ceil), good = !bad; if (good && g.b > t1) return { st: 'no', why: `Improvement: counts only from its end, ${hhmm(g.b)}.` }; return { st: 'yes', why: bad ? `Deterioration: counts from its start, ${hhmm(g.a)}.` : `Improvement: counts from its end, ${hhmm(g.b)}.` }; }
    if (g.k === 'FM') return { st: 'yes', why: `Counts from ${hhmm(g.a)}.` };
    return { st: 'yes', why: c.why };
  });
  return o;
}
function prevUsed(T, i, t0) { const f = T.gr.find(g => g.k === 'FM'); return !f || f.a > t0; }
// Himmel, wie er zur Zeit t gezeichnet wird: BECMG gleitend, TEMPO in Schüben
function sky(T, t) {
  let c = null; const mix = (a, b, u) => a + (b - a) * u, cc = v => Math.min(v, 5000);
  T.gr.forEach(g => {
    if (g.k === 'BASE' || (g.k === 'FM' && t >= g.a)) { c = Object.assign({ vis: 10000, ceil: NONE, wx: '', wind: { dir: -1, kt: 0, g: 0 } }, g.w); return; }
    if (g.k === 'BECMG' && t > g.a) { const u = Math.min(1, (t - g.a) / (g.b - g.a)); if ('vis' in g.w) c.vis = Math.exp(mix(Math.log(c.vis), Math.log(g.w.vis), u)); if ('ceil' in g.w) c.ceil = u >= 1 ? g.w.ceil : mix(cc(c.ceil), cc(g.w.ceil), u); if ('wx' in g.w && u > 0.5) c.wx = g.w.wx; if (g.w.wind && u > 0.5) c.wind = g.w.wind; }
    if (isT(g) && t >= g.a && t <= g.b) { const u = Math.max(0, Math.min(1, (Math.sin(((t - g.a) / 60 * 1.5 - 0.1) * Math.PI * 2) + 0.35) * 2)); if (u > 0) { if ('vis' in g.w) c.vis = Math.exp(mix(Math.log(c.vis), Math.log(g.w.vis), u)); if ('ceil' in g.w) c.ceil = mix(cc(c.ceil), cc(g.w.ceil), u); if (u > 0.5 && g.w.wx) c.wx = g.w.wx; if (u > 0.5 && g.w.wind) c.wind = g.w.wind; } }
  });
  return c;
}
/* ---------- TAF-Beispiele für die Lektionen und den Reiter Forecast ---------- */
const H = 'TAF LEZG 140500Z 1406/1506 ';
const TAFS = {
  window: ['Fog in the morning', H + '30006KT 9999 BKN030 BECMG 1413/1414 0800 FG OVC002'],
  becd: ['BECMG, getting worse', H + '30006KT 9999 BKN030 BECMG 1411/1413 0800 FG OVC002'],
  beci: ['BECMG, getting better', H + '30004KT 0600 FG OVC002 BECMG 1410/1412 8000 NSW BKN015'],
  fm: ['FM, a clear change', H + '30004KT 0600 FG OVC002 FM141000 28008KT 9999 SCT030'],
  tfog: ['TEMPO fog', H + '30004KT 6000 BKN012 TEMPO 1410/1413 0700 FG BKN002'],
  tts: ['TEMPO thunderstorm', H + '24010KT 9999 BKN025 TEMPO 1410/1413 1200 TSRA BKN003CB'],
  prob: ['PROB30 fog', H + '30004KT 8000 BKN014 PROB30 1410/1412 0500 FG BKN001'],
  probt: ['PROB30 TEMPO fog', H + '30004KT 8000 BKN014 PROB30 TEMPO 1410/1412 0500 FG BKN001'],
  timp: ['TEMPO, getting better', H + '30004KT 0800 BR BKN003 TEMPO 1410/1414 4000 BKN012'],
  gust: ['Gusts across', H + '21024G44KT 9999 BKN030'],
  mean: ['Strong wind across', H + '21038G52KT 9999 BKN030'],
};
for (const k in TAFS) TAFS[k].T = parseTaf(TAFS[k][1]);
const XLIM = 35;                                                             // Seitenwindgrenze (Lehrwert)

/* ---------- Flug und Flugplätze ---------- */
const AD = {
  LSZH: [47.458, 8.548, 'Zurich'], LEMD: [40.472, -3.561, 'Madrid'], LEZG: [41.666, -1.042, 'Zaragoza'], LEVD: [41.706, -4.852, 'Valladolid'], LEVC: [39.489, -0.482, 'Valencia'], LEBL: [41.297, 2.083, 'Barcelona'], LEBB: [43.301, -2.911, 'Bilbao'],
  LSGG: [46.238, 6.109, 'Geneva'], LFSB: [47.590, 7.529, 'Basel'], LFLL: [45.726, 5.081, 'Lyon'], EDDS: [48.690, 9.222, 'Stuttgart'], LFML: [43.437, 5.215, 'Marseille'], LFBO: [43.629, 1.364, 'Toulouse'], LFBD: [44.828, -0.716, 'Bordeaux'],
};
const ROUTE = [AD.LSZH, [46.7, 6.6], [45.75, 4.0], [44.6, 1.6], [43.4, -0.3], [42.1, -2.2], AD.LEMD];
const CUM = [0]; ROUTE.forEach((p, i) => { if (i) CUM.push(CUM[i - 1] + nm(ROUTE[i - 1], p)); });
const D = CUM[CUM.length - 1];
function posAt(d) { d = Math.max(0, Math.min(D, d)); let i = 1; while (i < ROUTE.length - 1 && d > CUM[i]) i++; const u = (d - CUM[i - 1]) / (CUM[i] - CUM[i - 1]); return [ROUTE[i - 1][0] + (ROUTE[i][0] - ROUTE[i - 1][0]) * u, ROUTE[i - 1][1] + (ROUTE[i][1] - ROUTE[i - 1][1]) * u]; }
const T_OFF = 570, ETA = 680;                                                // Start 09:30, Ankunft Madrid 11:20
const ALTS = ['LEZG', 'LEVD', 'LEVC', 'LEBL', 'LEBB'];
const altMin = k => 12 + (nm(AD.LEMD, AD[k]) + 15) / 6, altKg = k => 640 + 5.5 * (nm(AD.LEMD, AD[k]) + 15), etaAt = k => ETA + altMin(k);
// Anflug je Flugplatz (Lehrwerte). Valladolid: ILS ausser Betrieb, wenn das NOTAM gilt. Bilbao: Wind aus Süden, nur Circling
const AP_AP = { LEMD: APPR.ils2, LEZG: APPR.ils, LEVC: APPR.ils, LEBL: APPR.ils2, LEBB: Object.assign({}, APPR.circ, { dh: 900 }), LEVD: APPR.ils };
const apprOf = (k, notam) => k === 'LEVD' && notam ? APPR.rnp : AP_AP[k];
const RWYS = { LEMD: 320, LEZG: 300, LEVD: 230, LEVC: 300, LEBL: 240, LEBB: 120 };
const X = (k, s) => `TAF ${k} 140500Z 1406/1506 ${s}`;
const ALT_TAF = {
  LEZG: X('LEZG', '30004KT 4000 BR SCT008 BECMG 1408/1410 1100 BR OVC004'), LEVD: X('LEVD', '24008KT 4000 BR OVC007'),
  LEVC: X('LEVC', '21024G38KT 9999 SCT030 BECMG 1410/1412 21038G52KT'), LEBL: X('LEBL', '27010KT 9999 SCT030 BKN045'), LEBB: X('LEBB', '14014KT 9999 BKN025 TEMPO 1412/1415 3000 SHRA BKN010'),
};
// Vier Tage in Madrid
const DAYS = {
  good: ['Clear day', X('LEMD', '30008KT CAVOK')],
  cloud: ['Low cloud', X('LEMD', '30008KT 9999 BKN025 BECMG 1408/1410 4000 BR BKN012')],
  fog: ['Fog', X('LEMD', '30003KT 3000 BR BKN008 BECMG 1409/1411 0400 FG VV001')],
  nil: ['No forecast', null],
};
const PT = {}; for (const k in ALT_TAF) PT[k] = parseTaf(ALT_TAF[k]); const PD = {}; for (const k in DAYS) PD[k] = DAYS[k][1] ? parseTaf(DAYS[k][1]) : null;
const tafOf = (k, day) => k === 'LEMD' ? PD[day] : PT[k];
// Urteil über einen Flugplatz: a = angewandte Vorhersage, n = nötig, ok; wind = Mittelwind quer über der Grenze
function check(k, role, o) {
  o = o || {}; const T = tafOf(k, o.day || 'cloud'), ap = apprOf(k, o.notam !== false), n = need(ap, role, o.scheme), eta = k === 'LEMD' ? ETA : etaAt(k); if (!T) return { ok: false, nil: true, n, ap, eta };
  const a = assess(T, eta - 60, eta + 60, RWYS[k]), wind = a.xw > XLIM; return { a, n, ap, eta, T, wind, c: a.ceil >= n.c, v: a.vis >= n.v, ok: meets(a, n) && !wind };
}
// Wie viele Ausweichflugplätze für Madrid? Zwei getrennte Pisten, Flugzeit in Minuten
function howMany(o) {
  const T = tafOf('LEMD', o.day), rw = o.rwys === undefined ? 2 : o.rwys, ft = o.ft === undefined ? ETA - T_OFF : o.ft;
  if (!T) return { n: 2, why: 'No forecast for the destination' };
  const d = check('LEMD', 'dest', o); if (!d.ok) return { n: 2, why: 'Forecast below the landing minima' };
  const w = need(APPR.ils2, 'noalt'), good = meets(d.a, w); if (good && rw >= 2 && ft <= 360) return { n: 0, why: 'Good weather, two runways, not more than 6 h' };
  return { n: 1, why: !good ? 'Above the minima, but not good enough for none' : rw < 2 ? 'Only one runway' : 'Longer than 6 hours' };
}
function dispatch(o) {                                                       // o: day, alts, notam, scheme
  const h = howMany(o), r = o.alts.map(k => Object.assign({ k }, check(k, 'altn', o))), good = r.filter(x => x.ok).length, bad = r.filter(x => !x.ok);
  return { need: h.n, why: h.why, r, bad, ok: good >= h.n && !bad.length };
}
/* ---------- Startausweichflugplatz und Fuel ERA ---------- */
const TOA = { two: ['2 engines', 390, '1 hour with one engine out'], edto: ['2 engines, EDTO', 780, 'EDTO time, at most 2 hours with one engine out'], four: ['4 engines', 980, '2 hours with all engines'] };
const TOK = ['LFSB', 'EDDS', 'LSGG', 'LFLL', 'LFML', 'LFBO'];
const TOFOG = { LFSB: [300, 100], EDDS: [500, 100], LSGG: [2500, 900], LFLL: [6000, 1800], LFML: [10000, NONE], LFBO: [8000, 2500] };    // Sicht, Untergrenze
const toOk = (k, e) => nm(AD.LSZH, AD[k]) <= TOA[e][1] && TOFOG[k][0] >= 550;
function eraCircle(dd) { const a = 0.25 * dd, b = 0.2 * dd + 50; return { r: 0.2 * dd, back: Math.max(a, b), by: b > a ? '50' : '25' }; }
const ERAC = eraCircle(D), ERACP = posAt(D - ERAC.back), ERAK = ['LFBO', 'LFBD', 'LEBB', 'LEZG', 'LEVD', 'LEVC', 'LEBL'];
const eraIn = k => nm(AD[k], ERACP) <= ERAC.r;

/* ---------- Übungen ---------- */
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
function opts(right, wrong, R) { const a = [right]; for (const w of wrong) if (!a.includes(w) && a.length < 4) a.push(w); const c = Math.floor(R() * a.length); a.splice(0, 1); a.splice(c, 0, right); return { a, c }; }
const pk = (R, L) => L[Math.floor(R() * L.length)], pr = (c, v) => `${F0(c)} ft / ${F0(v)} m`;
const TASKS = [
  { k: 'Type B approach', f(R) { const d = 200 + 10 * Math.floor(R() * 5), v = 550 + 50 * Math.floor(R() * 5); return { q: `ILS at the destination alternate: DH ${d} ft, RVR ${v} m. Basic fuel scheme. Which planning minima?`, r: pr(d + 200, v + 800), w: [pr(d + 400, v + 1500), pr(d, v), pr(d + 200, v + 550), pr(d + 100, v + 300)], why: `Type B: +200 ft and +800 m. ${d} + 200 = ${F0(d + 200)} ft, ${v} + 800 = ${F0(v + 800)} m.` }; } },
  { k: 'Type A approach', f(R) { const d = 350 + 10 * Math.floor(R() * 25), v = 1000 + 100 * Math.floor(R() * 9); return { q: `VOR approach at the fuel ERA: MDH ${d} ft, RVR ${F0(v)} m. Basic fuel scheme. Which planning minima?`, r: pr(d + 400, v + 1500), w: [pr(d + 200, v + 800), pr(d, v), pr(d + 400, v + 800), pr(d + 200, v + 1500)], why: `Type A: +400 ft and +1,500 m. ${d} + 400 = ${F0(d + 400)} ft, ${F0(v)} + 1,500 = ${F0(v + 1500)} m.` }; } },
  { k: 'Reading the TAF', f(R) { const h = 10 + Math.floor(R() * 5), better = R() < 0.5, a = h * 60, e = a + 60 * (1 + Math.floor(R() * 2)); return { q: `TAF: BECMG 14${h}/14${Math.floor(e / 60)}. The weather gets ${better ? 'better' : 'worse'}. From when does the change count for planning?`, r: hhmm(better ? e : a) + ' UTC', w: [hhmm(better ? a : e) + ' UTC', hhmm((a + e) / 2) + ' UTC', hhmm(a - 60) + ' UTC'], why: better ? 'An improvement counts from the end of the change.' : 'A deterioration counts from the start of the change.' }; } },
  { k: 'The time window', f(R) { const e = 600 + 5 * Math.floor(R() * 96); return { q: `ETA at the destination alternate is ${hhmm(e)} UTC. For which period must the forecast meet the planning minima?`, r: `${hhmm(e - 60)} to ${hhmm(e + 60)}`, w: [`${hhmm(e)} to ${hhmm(e + 60)}`, `${hhmm(e - 30)} to ${hhmm(e + 30)}`, `${hhmm(e - 60)} to ${hhmm(e)}`], why: 'From one hour before to one hour after the ETA at that aerodrome.' }; } },
  { k: 'Usable or not', f(R) { const c = pk(R, [300, 400, 500, 800]), v = pk(R, [900, 1200, 1400, 2000]), ok = c >= 400 && v >= 1350; return { q: `Alternate with ILS: DH 200 ft, RVR 550 m, basic scheme. Forecast ${v} m, BKN00${c / 100}. Usable for planning?`, r: ok ? 'Yes' : c < 400 && v < 1350 ? 'No, ceiling and visibility are too low' : c < 400 ? 'No, the ceiling is too low' : 'No, the visibility is too low', w: ['Yes', 'No, the ceiling is too low', 'No, the visibility is too low', 'No, ceiling and visibility are too low'], why: `Needed: 400 ft and 1,350 m. Forecast: ${c} ft and ${F0(v)} m.` }; } },
  { k: 'How many alternates', f(R) { const ft = pk(R, [150, 300, 390]), rw = pk(R, [1, 2]), c = pk(R, [1500, 2500]), v = pk(R, [4000, 9000]), z = ft <= 360 && rw === 2 && c >= 2000 && v >= 5000; return { q: `Flight time ${Math.floor(ft / 60)} h ${String(ft % 60).padStart(2, '0')}. Destination: ${rw} separate runway${rw > 1 ? 's' : ''}, ILS, circling height 800 ft. Forecast around ETA: ceiling ${F0(c)} ft, visibility ${v / 1000} km. How many destination alternates at least?`, r: z ? 'None' : 'One', w: ['None', 'One', 'Two', 'Three'], why: z ? 'Not more than 6 h, two separate runways, 2,000 ft and 5 km: all conditions are met.' : 'Above the landing minima, but ' + [ft > 360 && 'the flight is longer than 6 h', rw < 2 && 'there is only one runway', c < 2000 && 'the ceiling is below 2,000 ft', v < 5000 && 'the visibility is below 5 km'].filter(Boolean).join(' and ') + '.' }; } },
  { k: 'Take-off alternate', f(R) { const s = pk(R, [360, 380, 400, 420]), four = R() < 0.4, a = 470 + 10 * Math.floor(R() * 3); return { q: four ? `Four-engine aeroplane, all-engine cruise speed ${a} kt in still air. Greatest distance to the take-off alternate?` : `Two-engine aeroplane without EDTO approval. One-engine-out cruise speed ${s} kt, all-engine speed ${a} kt. Greatest distance to the take-off alternate?`, r: F0(four ? 2 * a : s) + ' NM', w: four ? [F0(a) + ' NM', F0(a * 1.5) + ' NM', F0(a * 3) + ' NM'] : [F0(a) + ' NM', F0(2 * s) + ' NM', F0(2 * a) + ' NM'], why: four ? 'Three or four engines: 2 hours at all-engine cruise speed.' : 'Two engines: 1 hour at one-engine-out cruise speed in still air.' }; } },
];
function task(i, seed) { const R = rnd(seed * 7919 + i * 104729 + 13); for (let k = 0; k < 5; k++) R(); const t = TASKS[i].f(R), o = opts(t.r, t.w, R); return { k: TASKS[i].k, q: t.q, a: o.a, c: o.c, why: t.why }; }
const CASES = [
  { n: 'Low cloud', day: 'cloud', notam: true, scheme: 'basic', hint: 'Choose what Madrid needs. Fuel costs money: take the nearest alternate that is allowed.', best: ['LEBB'] },
  { n: 'Fog', day: 'fog', notam: true, scheme: 'basic', hint: 'Madrid is in fog around the arrival. Valladolid: ILS out of service.', best: ['LEBB', 'LEBL'] },
  { n: 'ILS is back', day: 'cloud', notam: false, scheme: 'basic', hint: 'The ILS at Valladolid works again. Which alternate now?', best: ['LEVD'] },
  { n: 'Better scheme', day: 'fog', notam: false, scheme: 'v8', hint: 'The operator may use the variation AMC8, and the ILS at Valladolid works. Find the two nearest.', best: ['LEVD', 'LEZG'] },
];
if (typeof module !== 'undefined') module.exports = { nm, hhmm, NONE, APPR, margin, need, meets, parseTaf, prevail, applied, assess, counts, sky, TAFS, XLIM, xw, gxw, AD, ROUTE, D, posAt, ETA, T_OFF, ALTS, altMin, altKg, etaAt, apprOf, check, howMany, dispatch, DAYS, TOA, TOK, TOFOG, toOk, eraCircle, ERAC, ERACP, ERAK, eraIn, TASKS, task, CASES, ROLE, SCHEME, TYN, F0, cTxt, vTxt, RWYS, tafOf };
