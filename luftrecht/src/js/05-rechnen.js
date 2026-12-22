// Rechenkern (auch mit node prüfbar): Staaten und Verträge, Ort -> Staat, Küstenmeer oder hohe See, Strecken über Staaten,
// Anwendbarkeit und Haftungsgrenzen des Montrealer Übereinkommens, Zeitfenster des Tokioter Abkommens, Weg eines ICAO-Standards.
const RAD = Math.PI / 180, NM_R = 3440.065;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const sm = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const n360 = a => ((a % 360) + 360) % 360, n180 = a => { const b = n360(a); return b > 180 ? b - 360 : b; };
const sinD = a => Math.sin(a * RAD), cosD = a => Math.cos(a * RAD);

/* ---------- Kugel (x zu 0° N 0° O, y zum Nordpol, z zu 90° W) ---------- */
const vOf = ll => { const p = ll[0] * RAD, l = ll[1] * RAD; return [Math.cos(p) * Math.cos(l), Math.sin(p), -Math.cos(p) * Math.sin(l)]; };
const llOf = v => [Math.atan2(v[1], Math.hypot(v[0], v[2])) / RAD, Math.atan2(-v[2], v[0]) / RAD];
const angOf = (a, b) => { const c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; return Math.atan2(Math.hypot(c[0], c[1], c[2]), a[0] * b[0] + a[1] * b[1] + a[2] * b[2]); };
const distNM = (a, b) => angOf(vOf(a), vOf(b)) * NM_R;
function slerpLL(a, b, u) { const A = vOf(a), B = vOf(b), w = angOf(A, B); if (w < 1e-9) return a.slice(); const s = Math.sin(w), k = Math.sin((1 - u) * w) / s, m = Math.sin(u * w) / s; return llOf([A[0] * k + B[0] * m, A[1] * k + B[1] * m, A[2] * k + B[2] * m]); }
function destOf(ll, tt, nm) { const d = nm / NM_R / RAD, la = Math.asin(cl(sinD(ll[0]) * cosD(d) + cosD(ll[0]) * sinD(d) * cosD(tt), -1, 1)) / RAD; return [la, n180(ll[1] + Math.atan2(sinD(tt) * sinD(d) * cosD(ll[0]), cosD(d) - sinD(ll[0]) * sinD(la)) / RAD)]; }

/* ---------- Staaten: Schlüssel (ISO 3166), Name wie in der Vertragsliste der ICAO, Kennzeichen (Auswahl, Annex 7) ---------- */
const NAMES = {};
`AF Afghanistan|AL Albania|DZ Algeria|AD Andorra|AO Angola|AG Antigua and Barbuda|AR Argentina|AM Armenia|AU Australia|AT Austria|AZ Azerbaijan|BS Bahamas|BH Bahrain|BD Bangladesh|BB Barbados|BY Belarus|BE Belgium|BZ Belize|BJ Benin|BT Bhutan|BO Bolivia|BA Bosnia and Herzegovina|BW Botswana|BR Brazil|BN Brunei Darussalam|BG Bulgaria|BF Burkina Faso|BI Burundi|CV Cabo Verde|KH Cambodia|CM Cameroon|CA Canada|CF Central African Republic|TD Chad|CL Chile|CN China|CO Colombia|KM Comoros|CG Congo|CK Cook Islands|CR Costa Rica|CI Côte d’Ivoire|HR Croatia|CU Cuba|CY Cyprus|CZ Czechia|KP DPR Korea|CD DR Congo|DK Denmark|DJ Djibouti|DM Dominica|DO Dominican Republic|EC Ecuador|EG Egypt|SV El Salvador|GQ Equatorial Guinea|ER Eritrea|EE Estonia|SZ Eswatini|ET Ethiopia|FJ Fiji|FI Finland|FR France|GA Gabon|GM Gambia|GE Georgia|DE Germany|GH Ghana|GR Greece|GD Grenada|GT Guatemala|GN Guinea|GW Guinea-Bissau|GY Guyana|HT Haiti|HN Honduras|HU Hungary|IS Iceland|IN India|ID Indonesia|IR Iran|IQ Iraq|IE Ireland|IL Israel|IT Italy|JM Jamaica|JP Japan|JO Jordan|KZ Kazakhstan|KE Kenya|KI Kiribati|KW Kuwait|KG Kyrgyzstan|LA Lao PDR|LV Latvia|LB Lebanon|LS Lesotho|LR Liberia|LY Libya|LT Lithuania|LU Luxembourg|MG Madagascar|MW Malawi|MY Malaysia|MV Maldives|ML Mali|MT Malta|MH Marshall Islands|MR Mauritania|MU Mauritius|MX Mexico|FM Micronesia|MC Monaco|MN Mongolia|ME Montenegro|MA Morocco|MZ Mozambique|MM Myanmar|NA Namibia|NR Nauru|NP Nepal|NL Netherlands|NZ New Zealand|NI Nicaragua|NE Niger|NG Nigeria|MK North Macedonia|NO Norway|OM Oman|PK Pakistan|PW Palau|PA Panama|PG Papua New Guinea|PY Paraguay|PE Peru|PH Philippines|PL Poland|PT Portugal|QA Qatar|KR Republic of Korea|MD Republic of Moldova|RO Romania|RU Russian Federation|RW Rwanda|KN Saint Kitts and Nevis|LC Saint Lucia|VC Saint Vincent and the Grenadines|WS Samoa|SM San Marino|ST Sao Tome and Principe|SA Saudi Arabia|SN Senegal|RS Serbia|SC Seychelles|SL Sierra Leone|SG Singapore|SK Slovakia|SI Slovenia|SB Solomon Islands|SO Somalia|ZA South Africa|SS South Sudan|ES Spain|LK Sri Lanka|SD Sudan|SR Suriname|SE Sweden|CH Switzerland|SY Syrian Arab Republic|TJ Tajikistan|TH Thailand|TL Timor-Leste|TG Togo|TO Tonga|TT Trinidad and Tobago|TN Tunisia|TR Türkiye|TM Turkmenistan|TV Tuvalu|UG Uganda|UA Ukraine|AE United Arab Emirates|GB United Kingdom|TZ Tanzania|US United States|UY Uruguay|UZ Uzbekistan|VU Vanuatu|VE Venezuela|VN Viet Nam|YE Yemen|ZM Zambia|ZW Zimbabwe`.split('|').forEach(x => { NAMES[x.slice(0, 2)] = x.slice(3); });
const MEMBERS = Object.keys(NAMES); NAMES.LI = 'Liechtenstein';
const set = s => new Set(s.split(' '));
const EU = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE';
const SETS = {
  icao: new Set(MEMBERS),
  // Rat 2025–2028 nach der 42. Versammlung, dazu die vier Sitze vom 20. November 2026
  c1: set('AU BR CA CN FR DE IT JP GB US'), c2: set('AR CO DK EG IN MX NG SA SG ZA ES CH'), c3: set('AO BZ CU EC GQ MY ML MA PL QA KR UG AE UY'), c4: set('ET ID OM TR'),
  // Durchflugvereinbarung (Transit Agreement), Liste der ICAO: 135 Parteien. Kanada ist 1988 ausgetreten.
  transit: set('AF AL DZ AG AR AM AU AT AZ BS BH BD BB BE BJ BO BA BR BN BG BF BI CM CL CN CG CK CR CI HR CU CY CZ KP DK EC EG SV EE SZ ET FJ FI FR GA GE DE GR GT GN GY HN HU IS IN IR IQ IE IL IT JM JP JO KZ KW LV LB LS LR LU MG MW MY ML MT MR MU MX MC MN ME MA MZ NR NP NL NZ NI NE NG MK NO OM PK PW PA PY PE PH PL PT QA KR MD RO RW SM SN RS SC SG SK SI SO ZA ES LK SR SE CH SY TH TG TT TN TR UA AE GB US UZ VU VE ZM ZW'),
  transport: set('BO BI CR SV ET GR HN LR NL PY TR'),
  // Montrealer Übereinkommen 1999, Liste der ICAO (ohne die EU als Organisation)
  mc99: set('ZA AL DE AO SA AR AM AU AT AZ BH BD BB BE BZ BJ BO BA BW BR BN BG BF CV KH CM CA CL CN CY CO CG CR CI HR CU DK EG SV AE EC ES EE SZ US ET RU FJ FI FR GA GM GE GH GR GT GQ GY HN HU CK IN ID IE IS IL IT JM JP JO KZ KE KW LV LB LT LU MK MG MY MV ML MT MA MU MX MC MN ME MZ NA NP NI NE NG NO NZ OM UG PK PA PY NL PE PH PL PT QA SY KR MD CD DO TZ RO GB RW LC VC SN RS SC SL SG SK SI SD LK SE CH TD CZ TH TG TO TN TR UA UY VU VN ZW'),
  easa: set(EU + ' CH NO IS LI'), eurocontrol: set('BE FR DE LU NL GB IE PT GR MT TR CY HU CH AT DK NO SI SE CZ RO IT SK ES MC BG HR MK MD FI AL UA PL BA RS LT AM ME LV GE EE IS'),
  ecac: set(EU + ' AL AM BA GE IS MD MC ME MK NO RS CH TR UA GB AZ SM'), eu: set(EU),
};
SETS.council = new Set([...SETS.c1, ...SETS.c2, ...SETS.c3, ...SETS.c4]);
const OFFICES = [['HQ', 'Montréal', [45.5, -73.57], 'ICAO headquarters'], ['NACC', 'Mexico City', [19.43, -99.18], 'North America, Central America, Caribbean'], ['SAM', 'Lima', [-12.02, -77.1], 'South America'], ['EUR/NAT', 'Paris', [48.89, 2.27], 'Europe and North Atlantic'], ['WACAF', 'Dakar', [14.74, -17.49], 'Western and Central Africa'], ['MID', 'Cairo', [30.12, 31.4], 'Middle East'], ['ESAF', 'Nairobi', [-1.23, 36.82], 'Eastern and Southern Africa'], ['APAC', 'Bangkok', [13.81, 100.56], 'Asia and Pacific']];

/* ---------- Grenzen ---------- */
let BOGEN = null, GEB = null;
function geo(A, F) {
  if (GEB) return GEB; const D = {}; 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'.split('').forEach((c, i) => { D[c] = i; });
  let i = 0; const rd = () => { let s = 0, v = 0, d; do { d = D[A[i++]]; v |= (d & 31) << s; s += 5; } while (d & 32); return v & 1 ? -(v + 1) / 2 : v / 2; };
  BOGEN = []; while (i < A.length) { const n = rd(), p = []; let x = 0, y = 0; for (let k = 0; k < n; k++) { x += rd(); y += rd(); p.push([x / 100, y / 100]); } BOGEN.push(p); }
  const ring = r => { const o = []; r.forEach(j => { const a = j < 0 ? BOGEN[~j].slice().reverse() : BOGEN[j]; a.forEach((p, k) => { if (k || !o.length) o.push(p); }); }); return o; };
  // Ringe über 180° hinweg werden fortlaufend gezählt (Länge auch über 180), Löcher in dieselbe Lage geschoben
  const lauf = r => { for (let i = 1; i < r.length; i++) { const d = r[i][0] - r[i - 1][0]; if (Math.abs(d) > 180) r[i] = [r[i][0] - Math.round(d / 360) * 360, r[i][1]]; } return r; };
  GEB = F.map(([k, n, P]) => ({ k, n, polys: P.map(rs => { const R = rs.map(r => lauf(ring(r))), b = [999, 999, -999, -999]; R[0].forEach(p => { b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], p[1]); b[2] = Math.max(b[2], p[0]); b[3] = Math.max(b[3], p[1]); }); return { R, b, arcs: rs }; }) }));
  return GEB;
}
const inRing = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
function gebAt(ll) { const x0 = n180(ll[1]), y = ll[0]; for (const g of GEB) for (const p of g.polys) for (const x of [x0, x0 + 360, x0 - 360]) if (x >= p.b[0] && x <= p.b[2] && y >= p.b[1] && y <= p.b[3] && inRing(p.R[0], x, y) && !p.R.slice(1).some(r => inRing(r, x, y))) return g; return null; }
// Ort: über Land, über dem Küstenmeer (bis 12 NM vor der Küste) oder über hoher See
function placeAt(ll) {
  const g = gebAt(ll); if (g) return { kind: 'land', k: g.k, n: NAMES[g.k] || g.n };
  for (const d of [4, 8, 12]) for (let b = 0; b < 360; b += 30) { const h = gebAt(destOf(ll, b, d)); if (h) return { kind: 'sea12', k: h.k, n: NAMES[h.k] || h.n }; }
  return { kind: 'high', k: '', n: 'High seas' };
}
const ROUTES = {
  BOS: { n: 'Zurich to Boston', a: ['Zurich', [47.46, 8.55], 'CH'], b: ['Boston', [42.36, -71.01], 'US'], ac: 'a359', reg: 'HB', h: 8.4 },
  JNB: { n: 'Zurich to Johannesburg', a: ['Zurich', [47.46, 8.55], 'CH'], b: ['Johannesburg', [-26.13, 28.24], 'ZA'], ac: 'a359', reg: 'HB', h: 10.4 },
  SCL: { n: 'Sydney to Santiago', a: ['Sydney', [-33.95, 151.18], 'AU'], b: ['Santiago', [-33.39, -70.79], 'CL'], ac: 'b789', reg: 'VH', h: 12.4 },
};
for (const k in ROUTES) { const r = ROUTES[k]; r.D = distNM(r.a[1], r.b[1]); r.at = u => slerpLL(r.a[1], r.b[1], u); }
// Abschnitte einer Strecke: [{ u0, u1, kind, k, n }], Küstenmeer zählt zum Staat
function legs(key) {
  const r = ROUTES[key]; if (r.legs) return r.legs; const L = [], N = Math.ceil(r.D / 6); let q = null;
  for (let i = 0; i <= N; i++) { const u = i / N, p = placeAt(r.at(u)), id = p.kind === 'high' ? '' : p.k || p.n; if (!q || q.id !== id) { if (q) q.u1 = u; q = { id, u0: u, u1: 1, k: p.k, n: p.n, high: p.kind === 'high' }; L.push(q); } }
  return r.legs = L;
}
const legAt = (key, u) => { const L = legs(key); return L.find(l => u >= l.u0 && u < l.u1) || L[L.length - 1]; };

/* ---------- Haftung: Montrealer Übereinkommen 1999, Grenzen seit 28. Dezember 2024 (Sonderziehungsrechte) ---------- */
const SDR = { injury: 151880, delay: 6303, bag: 1519, cargo: 26 }, SDR19 = { injury: 128821, delay: 5346, bag: 1288, cargo: 22 }, SDR99 = { injury: 100000, delay: 4150, bag: 1000, cargo: 17 };
// Art. 1: Abgang und Bestimmung in zwei Vertragsstaaten, oder im selben Vertragsstaat mit vereinbarter Zwischenlandung im Ausland.
// Bei einem Hin- und Rückflug ist der Ausgangsort auch der Bestimmungsort.
function mc99(from, to, ret) {
  const P = SETS.mc99; if (from === to) return { on: false, why: 'domestic' };
  if (ret) return P.has(from) ? { on: true, why: 'return' } : { on: false, why: 'origin' };
  return P.has(from) && P.has(to) ? { on: true, why: 'both' } : { on: false, why: P.has(from) ? 'dest' : P.has(to) ? 'origin' : 'none' };
}
// Was der Luftfrachtführer zahlt. o: { claim, defence (Gegenbeweis gelungen), wilful, kg }
function pay(kind, o) {
  const c = Math.max(0, o.claim);
  if (kind === 'injury') { const a = Math.min(c, SDR.injury); return { paid: o.defence ? a : c, limit: SDR.injury, strict: a }; }
  if (kind === 'cargo') { const l = SDR.cargo * (o.kg || 0); return { paid: Math.min(c, l), limit: l }; }
  const l = SDR[kind]; if (kind === 'delay' && o.defence) return { paid: 0, limit: l }; return { paid: o.wilful ? c : Math.min(c, l), limit: l };
}
const EU261 = nm => { const km = nm * 1.852; return km <= 1500 ? 250 : km <= 3500 ? 400 : 600; };

/* ---------- Tokioter Abkommen: Ereignisse eines Fluges in Sekunden der Darstellung ---------- */
const TK = { close: 4, power: 9, stop: 33, open: 39, end: 43 };
// Kapitel III (Befugnisse des Kommandanten): Türen zu bis Türen auf. Art. 1 (3): Startleistung bis Ende des Ausrollens.
const tokyo = t => ({ flight: t >= TK.power && t < TK.stop, powers: t >= TK.close && t < TK.open });

/* ---------- Weg eines Standards: [Beginn (s), Titel, Text, ungefährer Zeitpunkt] ---------- */
const SARP = [[0, 'Proposal', 'From a State, the Assembly, a panel or the Secretariat', 'Month 0'], [5, 'Preliminary review', 'Air Navigation Commission, 21 members', 'about month 6'], [11, 'State letter', 'All 193 States: three months to comment', 'about month 9'], [18, 'Final review', 'The Commission weighs the replies', 'about month 14'], [23, 'Council vote', 'Two thirds needed: 27 of 40', 'about month 16'], [30, 'Disapproval period', 'Fails only if a majority of States object', 'about month 20'], [36, 'Applicable', 'States comply or notify a difference', 'about month 24']], SARP_T = 44;
const sarpAt = t => { let i = 0; while (i < SARP.length - 1 && t >= SARP[i + 1][0]) i++; return i; };
const twoThirds = n => Math.ceil(n * 2 / 3 - 1e-9);

/* ---------- Die 19 Annexe: [Titel, worum es geht, Beispiel, Fach] ---------- */
const ANNEX = [null,
  ['Personnel Licensing', 'Licences, ratings and medical certificates of pilots, controllers and engineers', 'A multi-pilot crew member may fly until 65. ICAO is the yardstick for every licence.'],
  ['Rules of the Air', 'Visual and instrument flight rules, right of way, signals, interception', 'The only Annex that applies over the high seas without exception.'],
  ['Meteorological Service', 'Observations, forecasts and warnings for crews and ATS', 'METAR, TAF and SIGMET look the same everywhere.'],
  ['Aeronautical Charts', 'Content and symbols of charts', 'The same symbol for a VOR on every chart.'],
  ['Units of Measurement', 'SI units, with foot, knot and nautical mile allowed for now', 'No end date is set for foot, knot and nautical mile.'],
  ['Operation of Aircraft', 'Commercial, general aviation, helicopters and remotely piloted aircraft (Parts I to IV)', 'Fuel, crew duty, equipment. The basis of the AOC.'],
  ['Nationality and Registration Marks', 'How an aircraft shows where it belongs', 'HB is Switzerland, D is Germany, N is the United States.'],
  ['Airworthiness of Aircraft', 'Type certificate, certificate of airworthiness, continuing airworthiness', 'The State of Registry issues the certificate of airworthiness.'],
  ['Facilitation', 'Customs, immigration and health formalities', 'Machine readable passports and quick clearance of aircraft.'],
  ['Aeronautical Telecommunications', 'Navigation aids, communication, surveillance, frequencies (Volumes I to VI)', 'ILS signals, the phonetic alphabet, SSR.'],
  ['Air Traffic Services', 'ATC, flight information and alerting service, airspace classes', 'Classes A to G come from here.'],
  ['Search and Rescue', 'Rescue coordination centres, regions and phases', 'Every State provides 24 hours of search and rescue.'],
  ['Accident and Incident Investigation', 'Who investigates and how the report is written', 'The aim is prevention, not blame or liability.'],
  ['Aerodromes', 'Design of aerodromes (Volume I) and heliports (Volume II)', 'Runway width, markings, lights and obstacle surfaces.'],
  ['Aeronautical Information Services', 'AIP, NOTAM and AIRAC cycle', 'Important changes come every 28 days.'],
  ['Environmental Protection', 'Noise, engine emissions, CO₂ and CORSIA (Volumes I to IV)', 'Every new type gets a noise certificate.'],
  ['Security', 'Protection against unlawful interference', 'Screening, and a national security programme in every State.'],
  ['Safe Transport of Dangerous Goods', 'What may fly and how it is packed', 'Details are in the Technical Instructions, Doc 9284.'],
  ['Safety Management', 'State safety programme and SMS of the operators', 'The youngest Annex: applicable since 14 November 2013.']];

if (typeof module !== 'undefined') module.exports = { RAD, n180, vOf, llOf, distNM, slerpLL, destOf, NAMES, MEMBERS, SETS, OFFICES, geo, gebAt, placeAt, ROUTES, legs, legAt, SDR, SDR19, SDR99, mc99, pay, EU261, TK, tokyo, SARP, SARP_T, sarpAt, twoThirds, ANNEX };
