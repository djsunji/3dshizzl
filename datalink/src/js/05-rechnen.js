// Rechenkern: Strecke Zürich – New York, Zentralen, Funkwege und ihre Laufzeiten, Nachrichten (UM/DM nach ICAO Doc 4444 und GOLD) und
// der Dialog zwischen Cockpit und Lotse als Ablauf von Ereignissen. Ohne Browser prüfbar (node datalink/src/pruefen.js).
const _D = Math.PI / 180, NMK = 1.852, RE = 6371, _cl = (v, a, b) => Math.max(a, Math.min(b, v));
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const uv = (la, lo) => [Math.cos(la * _D) * Math.cos(lo * _D), Math.sin(la * _D), -Math.cos(la * _D) * Math.sin(lo * _D)];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit3 = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const geo = u => ({ lat: Math.asin(_cl(u[1], -1, 1)) / _D, lon: Math.atan2(-u[2], u[0]) / _D });
const distNm = (a, b) => Math.acos(_cl(dot3(a, b), -1, 1)) * RE / NMK;

/* ---------- Strecke ---------- */
const O = { from: [47.458, 8.555], to: [40.64, -73.78], kt: 450, dep: 9.8 };   // Abflug 09:48 UTC
O.u = uv(...O.from); { const v = uv(...O.to); O.nm = distNm(O.u, v); O.N = unit3(cross3(v, O.u)); O.w = unit3(cross3(O.u, O.N)); if (dot3(O.w, v) < 0) O.w = O.w.map(x => -x); }
// Punkt nach nm auf dem Grosskreis, off > 0 rechts (nördlich) der Strecke
const oDir = (nm, off) => { const s = nm * NMK / RE, o = (off || 0) * NMK / RE, p = O.u.map((v, i) => v * Math.cos(s) + O.w[i] * Math.sin(s)); return unit3(p.map((v, i) => v * Math.cos(o) + O.N[i] * Math.sin(o))); };
const nmAtLon = lon => { let a = 0, b = O.nm; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (geo(oDir(m)).lon > lon) a = m; else b = m; } return a; };
const lonAt = nm => geo(oDir(nm)).lon;
// Zentralen entlang der Strecke. bis = Länge, an der die nächste übernimmt (vereinfacht), at = wo sie steht
const UNITS = [
  { id: 'LSAZ', n: 'Zurich', to: 6.6, net: 'ATN', at: [47.46, 8.55], f: '133.905' }, { id: 'LFEE', n: 'Reims', to: 2, net: 'ATN', at: [49.25, 4.05], f: '127.555' },
  { id: 'EGTT', n: 'London', to: -6, net: 'ATN', at: [50.9, -1.25], f: '132.600' }, { id: 'EISN', n: 'Shannon', to: -15, net: 'FANS', at: [52.7, -8.92], f: '135.600' },
  { id: 'EGGX', n: 'Shanwick', to: -30, net: 'FANS', at: [55.5, -4.6], f: 'HF 5598', hf: 1 }, { id: 'CZQX', n: 'Gander', to: -57, net: 'FANS', at: [48.95, -54.6], f: 'HF 8891', hf: 1 },
  { id: 'CZQM', n: 'Moncton', to: -67, net: 'FANS', at: [46.1, -64.7], f: '132.750' }, { id: 'KUSA', n: 'Boston', to: -180, net: 'FANS', at: [42.8, -71.5], f: '134.950' }];
{ let a = 0; for (const u of UNITS) { u.a = a; a = u.b = u.to < -100 ? O.nm : nmAtLon(u.to); u.u = uv(...u.at); } }
const unitOf = id => UNITS.find(u => u.id === id), unitAt = nm => UNITS.find(u => nm < u.b) || UNITS[UNITS.length - 1], nextOf = id => UNITS[UNITS.findIndex(u => u.id === id) + 1];

/* ---------- Funkwege ---------- */
const mk = L => L.map(([n, la, lo]) => ({ n, la, lo, u: uv(la, lo) }));
const VGS = mk([['Zurich', 47.46, 8.55], ['Paris', 49.01, 2.55], ['London', 51.47, -0.45], ['Cardiff', 51.4, -3.34], ['Shannon', 52.7, -8.92], ['Brest', 48.45, -4.42], ['Keflavik', 63.98, -22.6], ['Narsarsuaq', 61.16, -45.43], ['St John’s', 47.62, -52.75], ['Gander', 48.94, -54.57], ['Goose Bay', 53.32, -60.42], ['Sydney', 46.16, -60.05], ['Halifax', 44.88, -63.51], ['Boston', 42.36, -71.0], ['New York', 40.64, -73.78], ['Madrid', 40.47, -3.56], ['Frankfurt', 50.03, 8.57], ['Oslo', 60.19, 11.1], ['Rome', 41.8, 12.25], ['Lajes', 38.76, -27.09]]);
const HGS = mk([['Shannon', 52.7, -8.92], ['Reykjavik', 64.1, -21.9], ['Riverhead', 40.9, -72.6], ['Canarias', 27.9, -15.4], ['Johannesburg', -26.1, 28.2], ['Barrow', 71.3, -156.8], ['Santa Cruz', -17.7, -63.1], ['Krasnoyarsk', 56.1, 92.3], ['Bahrain', 26.3, 50.6], ['San Francisco', 37.6, -122.4], ['Molokai', 21.1, -157], ['Auckland', -37, 174.8], ['Hat Yai', 6.9, 100.4], ['Guam', 13.5, 144.8]]);
const GEOL = [-54, 25, 143.5, -98], GEOU = GEOL.map(l => uv(0, l)), GEOR = 42164 / RE;   // geostationär, Längen vereinfacht
const GES = { geo: { n: 'Burum', u: uv(53.28, 6.21) }, iri: { n: 'Tempe', u: uv(33.4, -111.9) } }, HUB = { FANS: { n: 'Network computer', u: uv(38.98, -76.5) }, ATN: { n: 'Network router', u: uv(50.85, 4.35) } }, OPS = { n: 'Airline operations', u: uv(47.43, 8.56) };
const horizonNm = (h1, h2) => 1.23 * (Math.sqrt(Math.max(0, h1)) + Math.sqrt(Math.max(0, h2)));
const vhfOf = (u, ft) => { let b = null; for (const g of VGS) { const d = distNm(g.u, u); if (d < horizonNm(100, ft) && (!b || d < b.d)) b = { g, d }; } return b; };
const hfOf = u => { let b = null; for (const g of HGS) { const d = distNm(g.u, u); if (d < 2700 && (!b || d < b.d)) b = { g, d }; } return b; };
// Höhe eines geostationären Satelliten über dem Horizont in Grad
const geoEl = (u, s) => { const c = dot3(u, s); return Math.atan2(c - 1 / GEOR, Math.sqrt(1 - c * c)) / _D; };
const geoOf = u => { let b = null; GEOU.forEach((s, i) => { const e = geoEl(u, s); if (e > 5 && (!b || e > b.e)) b = { i, e }; }); return b; };
const SATN = 66, SATH = 780, SATP = 2 * Math.PI * Math.sqrt((RE + SATH) ** 3 / 398600.4418);
function satU(i, t) { const p = Math.floor(i / 11), q = i % 11, inc = 86.4 * _D, ra = p * 31.6 * _D - t * 7.2921e-5, a = q / 11 * 2 * Math.PI + (p % 2) * Math.PI / 11 + t / SATP * 2 * Math.PI, x = Math.cos(a), y = Math.sin(a) * Math.cos(inc), h = Math.sin(a) * Math.sin(inc); return [x * Math.cos(ra) - y * Math.sin(ra), h, -(x * Math.sin(ra) + y * Math.cos(ra))]; }
const SATC = (() => { const e = 8.2 * _D; return Math.PI / 2 - e - Math.asin(RE * Math.cos(e) / (RE + SATH)); })();
const iriOf = (u, t) => { let b = null; for (let i = 0; i < SATN; i++) { const c = dot3(satU(i, t), u); if (c > Math.cos(SATC) && (!b || c > b.c)) b = { i, c }; } return b; };
// Wege: Laufzeit in eine Richtung in Sekunden (Lehrwerte), Bitrate der Funkstrecke in bit/s
const MED = {
  vdl: { n: 'VHF, VDL Mode 2', s: 'VDL Mode 2', lat: [2, 4], bit: 31500, c: '#35c8ff' }, vhf: { n: 'VHF, ACARS', s: 'VHF ACARS', lat: [4, 8], bit: 2400, c: '#35c8ff' },
  geo: { n: 'SATCOM, geostationary', s: 'SATCOM', lat: [9, 15], bit: 10500, c: '#ffd23f' }, iri: { n: 'SATCOM, Iridium', s: 'Iridium', lat: [8, 14], bit: 2400, c: '#ffd23f' },
  hf: { n: 'HF data link', s: 'HFDL', lat: [55, 95], bit: 1800, c: '#c79bff' } };
const blockS = (chars, bit) => chars * 8 / bit;   // Sendezeit eines Blocks ohne Rahmen und Wartezeit
function linksAt(nm, off, ft, t) { const u = oDir(nm, off); return { u, vhf: vhfOf(u, ft), geo: geoOf(u), iri: iriOf(u, t || 0), hf: hfOf(u) }; }
// Reihenfolge des Rechners an Bord: VHF, dann SATCOM, dann HF. ATN B1 in Europa läuft nur über VDL Mode 2.
function pickMed(s, net) { const L = linksAt(nmOf(s), s.off, s.fl * 100, s.t), v = s.eq.vhf && L.vhf; if (net === 'ATN') return v ? { k: 'vdl', x: L.vhf } : null; if (v) return { k: 'vhf', x: L.vhf }; if (s.eq.sat && L[s.eq.sat]) return { k: s.eq.sat, x: L[s.eq.sat] }; if (s.eq.hf && L.hf) return { k: 'hf', x: L.hf }; return null; }

/* ---------- Nachrichten ---------- */
// need: WU = WILCO oder UNABLE, AN = AFFIRM oder NEGATIVE, R = ROGER, Y = eigene Antwort, N = keine Antwort
const UM = {
  0: ['UNABLE', 'N'], 1: ['STANDBY', 'N'], 3: ['ROGER', 'N'], 19: ['MAINTAIN $', 'WU'], 20: ['CLIMB TO AND MAINTAIN $', 'WU'], 22: ['AT $ CLIMB TO AND MAINTAIN $', 'WU'], 23: ['DESCEND TO AND MAINTAIN $', 'WU'], 26: ['CLIMB TO REACH $ BY $', 'WU'],
  74: ['PROCEED DIRECT TO $', 'WU'], 82: ['CLEARED TO DEVIATE UP TO $ OF ROUTE', 'WU'], 106: ['MAINTAIN $', 'WU'], 117: ['CONTACT $', 'WU'], 120: ['MONITOR $', 'WU'], 123: ['SQUAWK $', 'WU'], 127: ['REPORT BACK ON ROUTE', 'WU'], 129: ['REPORT MAINTAINING $', 'WU'], 135: ['CONFIRM ASSIGNED LEVEL', 'Y'],
  148: ['WHEN CAN YOU ACCEPT $', 'Y'], 149: ['CAN YOU ACCEPT $ AT $', 'AN'], 157: ['CHECK STUCK MICROPHONE $', 'N'], 160: ['NEXT DATA AUTHORITY $', 'N'], 161: ['END SERVICE', 'N'], 166: ['DUE TO TRAFFIC', 'N'], 169: ['$', 'R'], 6: ['EXPECT $', 'R'] };
const DM = { 0: 'WILCO', 1: 'UNABLE', 2: 'STANDBY', 3: 'ROGER', 4: 'AFFIRM', 5: 'NEGATIVE', 6: 'REQUEST $', 22: 'REQUEST DIRECT TO $', 27: 'REQUEST WEATHER DEVIATION UP TO $ OF ROUTE', 37: 'MAINTAINING $', 38: 'ASSIGNED LEVEL $', 41: 'BACK ON ROUTE', 56: 'MAYDAY MAYDAY MAYDAY', 61: 'DESCENDING TO $', 63: 'NOT CURRENT DATA AUTHORITY', 65: 'DUE TO WEATHER', 66: 'DUE TO AIRCRAFT PERFORMANCE', 67: '$', 81: 'WE CAN ACCEPT $ AT $' };
const fill = (t, v) => { let i = 0; return t.replace(/\$/g, () => v[i++]); };
const um = (n, ...v) => ({ c: 'UM' + n, n, t: fill(UM[n][0], v), need: UM[n][1], v }), dm = (n, ...v) => ({ c: 'DM' + n, n, t: fill(DM[n], v), v });
const RANK = ['N', 'R', 'AN', 'Y', 'WU'], needOf = els => els.reduce((a, e) => RANK.indexOf(e.need || 'N') > RANK.indexOf(a) ? e.need : a, 'N');   // strengste Antwort gilt für die ganze Nachricht
const OPT = { WU: ['WILCO', 'UNABLE', 'STANDBY'], AN: ['AFFIRM', 'NEGATIVE', 'STANDBY'], R: ['ROGER', 'UNABLE', 'STANDBY'], Y: ['REPORT', 'STANDBY'], N: [] };
const DMN = { WILCO: 0, UNABLE: 1, STANDBY: 2, ROGER: 3, AFFIRM: 4, NEGATIVE: 5 }, FLs = f => 'FL' + String(Math.round(f)).padStart(3, '0');
const TTR = 100, TLACK = 40, CLIMB = 10 / 60;   // ATN: 100 s für die Antwort der Crew, 40 s für die Empfangsbestätigung; Steigflug 1000 ft/min in FL je Sekunde

/* ---------- Der Dialog ---------- */
let _id = 0;
function newSes(o) {
  o = o || {};
  const s = { t: 0, nm0: o.nm === undefined ? nmAtLon(-1) : o.nm, kt: o.kt === undefined ? O.kt : o.kt, fl: o.fl === undefined ? 350 : o.fl, off: 0, eq: Object.assign({ vhf: 1, sat: 'geo', hf: 1 }, o.eq), fid: o.fid || 'RDY321', auto: o.auto === undefined ? 14 : o.auto, M: [], Q: [], say: [], rnd: rng(o.seed || 4711), act: null, nxt: null, inact: false, maxd: 0, hud: '', n: [0, 0], cond: null, rep: 0, volt: '', path: [] };
  s.tgt = s.fl; s.asg = s.fl; s.offT = 0; if (o.on) s.act = o.on === true ? unitAt(s.nm0).id : o.on; return s;
}
const nmOf = s => Math.min(O.nm, s.nm0 + s.kt * s.t / 3600), utcOf = s => { const h = O.dep + nmOf(s) / O.kt + 0.25; return h; };
// nächster Punkt auf vollen 10° West, mindestens 3° voraus; vor New York der Platz selbst
const wpt = s => { const w = Math.max(10, Math.ceil((3 - lonAt(nmOf(s))) / 10) * 10); return w > 70 ? 'JFK' : w + 'W'; };
const hhmm = h => { const m = Math.floor(h * 60 + 1e-6); return String(Math.floor(m / 60) % 24).padStart(2, '0') + String(m % 60).padStart(2, '0'); };
const at = (s, d, f) => { s.Q.push({ at: s.t + d, f, k: ++_id }); };
const tell = (s, c, a, b, ms) => { s.say.push({ c, a, b, ms, t: s.t }); };
function step(s, dt) {
  const end = s.t + dt; let g = 0;
  for (;;) { let q = null; for (const e of s.Q) if (e.at <= end && (!q || e.at < q.at || e.at === q.at && e.k < q.k)) q = e; const nx = q ? Math.max(q.at, s.t) : end; fly(s, nx - s.t); s.t = nx; if (!q || g++ > 4000) break; s.Q.splice(s.Q.indexOf(q), 1); q.f(); }
}
function fly(s, dt) {
  if (dt <= 0) return; if (s.cond && lonAt(nmOf(s)) <= s.cond.lon) { s.tgt = s.cond.fl; s.cond = null; }
  const d = s.tgt - s.fl; if (d) { s.fl = Math.abs(d) <= CLIMB * dt ? s.tgt : s.fl + Math.sign(d) * CLIMB * dt; if (s.fl === s.tgt && s.rep === s.tgt) { s.rep = 0; const f = s.tgt; at(s, 3, () => sendDn(s, [dm(37, FLs(f))], {})); } }
  const o = s.offT - s.off; if (o) s.off = Math.abs(o) < 0.03 * dt ? s.offT : s.off + Math.sign(o) * 0.03 * dt;
}
// Stationen einer Nachricht vom Flugzeug zum Boden (oder umgekehrt)
function pathOf(m) { const A = ['ac'], k = m.med; if (k === 'vdl' || k === 'vhf' || k === 'hf') A.push('gs'); else A.push('sat', 'ges'); A.push('hub', 'end'); return m.dir === 'dn' ? A : A.reverse(); }
const SHARE = { gs: 0.55, sat: 0.35, ges: 0.35, hub: 0.2, end: 0.2 };
function post(s, m, delay) {
  m.id = ++_id; m.no = ++s.n[m.dir === 'up' ? 0 : 1]; m.t0 = s.t; const p = pickMed(s, m.net); s.M.push(m); if (s.M.length > 60) s.M.shift();
  if (!p) { m.stat = 'fail'; m.med = ''; m.t1 = s.t; tell(s, 'red', m.dir === 'dn' ? 'Not sent: no data link' : 'Uplink fails: no data link', 'Use voice', 9000); return m; }
  m.med = p.k; m.gs = p.x.g || null; m.si = p.x.i; const l = MED[p.k].lat; m.lat = l[0] + (l[1] - l[0]) * s.rnd(); m.t1 = s.t + m.lat + (delay || 0); m.hold = delay || 0; m.stat = 'way'; m.hops = pathOf(m);
  const w = m.hops.slice(1).map((h, i) => { const q = m.dir === 'dn' ? h : m.hops[i]; return SHARE[q] || 0.3; }), W = w.reduce((a, b) => a + b, 0); let c = 0; m.at = [0, ...w.map(x => (c += x / W))];
  at(s, m.t1 - s.t, () => arrive(s, m)); return m;
}
const base = (dir, els, o) => Object.assign({ dir, els, need: dir === 'up' ? needOf(els) : 'N', stat: 'way', ref: 0, rsp: '', svc: false }, o);
const netOf = id => (unitOf(id) || {}).net || 'FANS';
function sendUp(s, els, o) { o = o || {}; const un = o.unit || s.act; return post(s, base('up', els, Object.assign({ unit: un, net: netOf(un) }, o)), o.delay); }
function sendDn(s, els, o) { o = o || {}; const un = o.unit || s.act; if (!un) { tell(s, 'red', 'Not connected', 'Log on first', 4000); return null; } return post(s, base('dn', els, Object.assign({ unit: un, net: netOf(un) }, o)), o.delay); }
const byId = (s, id) => s.M.find(m => m.id === id), openUp = s => s.M.filter(m => m.dir === 'up' && (m.stat === 'open' || m.stat === 'standby')), openDn = s => s.M.filter(m => m.dir === 'dn' && m.ask && (m.stat === 'way' || m.stat === 'open'));
const leftS = (s, m) => m.net === 'ATN' && !m.svc ? Math.max(0, m.tl + TTR - s.t) : null;
function arrive(s, m) {
  if (m.dir === 'up') {
    if (m.unit !== s.act && !m.svc && m.net !== 'AOC') { m.stat = 'reject'; tell(s, 'red', m.unit + ' is not your current data authority', 'Message rejected', 6000); post(s, base('dn', [dm(63)], { unit: m.unit, net: netOf(m.unit), svc: true })); return; }
    if (s.maxd && s.t - m.t0 > s.maxd && !m.svc) { m.stat = 'late'; m.need = 'N'; tell(s, 'red', 'Delayed uplink: do not use it', Math.round(s.t - m.t0) + ' s on the way. Ask by voice', 9000); return; }
    if (m.ref) { const r = byId(s, m.ref); if (r && !/STANDBY/.test(m.els[0].t)) r.stat = 'closed'; else if (r) r.sb = true; }
    m.tl = s.t; m.tr = s.t; m.stat = m.need === 'N' || m.svc ? 'closed' : 'open'; if (m.net === 'ATN' && !m.svc) { m.lack = s.t + 2.5; watch(s, m); }
    if (m.stat === 'open') { tell(s, 'blue', m.els.map(e => e.t).join(' · '), 'ATC message', 5000); if (s.auto) at(s, s.auto, () => { if (m.stat === 'open') respond(s, m, m.want || OPT[m.need][0]); }); }
    if (m.on) m.on(s, m); return;
  }
  m.tl = s.t; if (m.ref) { const r = byId(s, m.ref); if (r && m.rsp !== 'STANDBY' && r.stat === 'sent') r.stat = 'closed'; if (r && r.rt) r.rt(s, m.rsp, r); }
  m.stat = m.ask ? 'open' : 'closed'; if (m.on) m.on(s, m);
}
function watch(s, m) { const k = m.tl; at(s, TTR, () => { if (m.tl !== k || (m.stat !== 'open' && m.stat !== 'standby')) return; m.stat = 'out'; tell(s, 'red', 'Time-out after 100 s: use voice', 'Message closed', 8000); }); }
function respond(s, m, r) {
  if (!m || m.stat !== 'open' && m.stat !== 'standby') return null; if (m.stat === 'standby' && r === 'STANDBY') return null;
  const els = r === 'REPORT' ? m.els.some(e => e.n === 148) ? [dm(81, m.els[0].v[0], hhmm(utcOf(s) + 0.5))] : [dm(38, FLs(s.asg))] : [dm(DMN[r])];
  m.rsp = r; if (r === 'STANDBY') { m.stat = 'standby'; m.tl = s.t; if (m.net === 'ATN') watch(s, m); } else { m.stat = 'sent'; m.ta = s.t; if (r === 'WILCO') effect(s, m); }
  const d = post(s, base('dn', els, { unit: m.unit, net: m.net, ref: m.id, rsp: r })); return d;
}
// Was die Crew nach WILCO fliegt
function effect(s, m) {
  const cond = m.els.find(e => e.n === 22);
  if (cond) { const f = +cond.v[1].slice(2); s.asg = f; if (m.trap) s.tgt = f; else s.cond = { lon: m.lon, fl: f }; }
  for (const e of m.els) { if (e.n === 20 || e.n === 23 || e.n === 26) { s.tgt = s.asg = +e.v[0].slice(2); s.cond = null; } if (e.n === 129) s.rep = +e.v[0].slice(2); if (e.n === 82) s.offT = (/R$/.test(e.v[0]) ? 1 : -1) * parseInt(e.v[0], 10); if (e.n === 74) s.offT = 0; }
}

/* ---------- Anfragen der Crew: der Lotse antwortet nach einer Weile ---------- */
function ask(s, k, o) {
  o = o || {}; const L = o.fl || s.asg + 20, wait = o.wait || 18, el = k === 'lvl' ? dm(6, FLs(L)) : k === 'dct' ? dm(22, wpt(s)) : dm(27, '20 NM R');
  if (openDn(s).some(m => m.k === k)) { tell(s, 'amber', 'Request already open', 'One request of this kind at a time', 4000); return null; }
  const els = [el]; if (k === 'wx') els.push(dm(65)); return sendDn(s, els, { ask: true, k, on: (s, m) => {
    const ans = () => { const R = { ref: m.id, unit: m.unit };
      if (o.no) sendUp(s, [um(0), um(166)], R); else if (k === 'lvl') sendUp(s, [um(20, FLs(L)), um(129, FLs(L))], R); else if (k === 'dct') sendUp(s, [um(74, m.els[0].v[0])], R); else sendUp(s, [um(82, '20 NM R'), um(127)], R); };
    if (o.sb) at(s, 6, () => { sendUp(s, [um(1)], { ref: m.id, unit: m.unit }); at(s, wait * 1.6, ans); }); else at(s, wait, ans); } });
}
/* ---------- Anmeldung und Übergabe ---------- */
const SVC = { FANS: ['LOGON (FN_CON)', 'LOGON ACCEPTED (FN_AK)', 'CONNECTION REQUEST (CR1)', 'CONNECTION CONFIRM (CC1)', 'DISCONNECT (DR1)'], ATN: ['CM LOGON REQUEST', 'CM LOGON ACCEPTED', 'CPDLC START REQUEST', 'CPDLC START CONFIRM', 'CPDLC END CONFIRM'] };
const svcE = t => ({ c: '', n: -1, t, need: 'N', v: [] });
function logon(s, id, o) {
  o = o || {}; const N = SVC[netOf(id)], q = { unit: id, svc: true, net: netOf(id) }; if (s.act === id || s.nxt === id && s.inact) return null;
  s.volt = 'Logon to ' + id + ' sent'; const fid = o.bad ? 'RDY312' : s.fid;
  return sendDn(s, [svcE(N[0] + ' · ' + fid)], { ...q, on: s => at(s, 4, () => {
    if (o.bad) { sendUp(s, [svcE('LOGON REJECTED · NO FLIGHT PLAN FOR ' + fid)], { ...q, on: s => { s.volt = 'Logon rejected'; tell(s, 'red', id + ' rejects the logon', 'No flight plan for ' + fid, 7000); } }); return; }
    sendUp(s, [svcE(N[1])], { ...q, on: s => { s.volt = 'Logon accepted, no connection yet'; } }); at(s, 9, () => sendUp(s, [svcE(N[2])], { ...q, on: s => sendDn(s, [svcE(N[3])], { ...q, on: s => {
      if (!s.act) { s.act = id; s.volt = ''; tell(s, 'green', 'Current ATC unit: ' + id, 'CPDLC is active', 5000); } else { s.nxt = id; s.inact = true; s.volt = ''; tell(s, 'blue', 'Next data authority: ' + id, 'Second connection ready, still inactive', 5000); } if (o.done) o.done(s); } }) })); }) });
}
function transfer(s, o) {
  o = o || {}; const a = s.act, b = nextOf(a); if (!a || !b) return; const B = unitOf(b.id);
  sendUp(s, [um(160, b.id)], { svc: true, unit: a, on: s => { s.nxt = b.id; s.inact = false; tell(s, 'blue', 'Next data authority', b.id + ' ' + b.n, 4500); at(s, 3, () => logon(s, b.id, {})); } });
  const go = () => { if (!s.inact) { at(s, 5, go); return; } at(s, o.gap || 20, () => sendUp(s, [um(o.contact ? 117 : 120, `${b.id} ${B.n.toUpperCase()} ${B.f}`)], { unit: a, rt: (s, r) => { if (r !== 'WILCO') return; at(s, 5, () => endService(s)); } })); }; at(s, 5, go);
}
function endService(s) { const a = s.act; if (!a) return; sendUp(s, [um(161)], { svc: true, unit: a, on: s => { sendDn(s, [svcE(SVC[netOf(a)][4])], { unit: a, svc: true }); if (s.nxt && s.inact) { s.act = s.nxt; tell(s, 'green', 'Current ATC unit: ' + s.act, unitOf(s.act).n + ' has control of the data link', 6000); } else { s.act = null; tell(s, 'amber', 'CPDLC ended', 'Voice only', 6000); } s.nxt = null; s.inact = false; } }); }
/* ---------- ACARS der Airline und Dienste ---------- */
const AOC = {
  out: ['OUT', 'OUT 0948 · LSZH KJFK', ''], off: ['OFF', 'OFF 1003 · FUEL 21.4 T', ''], on: ['ON', 'ON 1756 · KJFK', ''], in: ['IN', 'IN 1809 · FUEL 3.9 T', ''],
  atis: ['D-ATIS', 'REQUEST D-ATIS LSZH', ['LSZH ATIS INFO K 0920Z', 'RWY 28 DEP / 14 ARR', '240/08KT 9999 FEW040', '12/06 QNH 1016', 'TRL FL80']], dcl: ['DCL', 'REQUEST DEPARTURE CLEARANCE · INFO K', ['RDY321 CLRD TO KJFK', 'OFF 28 VIA VEBIT 4W', 'SQUAWK 2051 · CLIMB 5000 FT', 'CTOT NONE · ATIS K', 'NEXT FREQ 121.930']],
  wx: ['WEATHER', 'REQUEST METAR KJFK', ['KJFK 230951Z', '31012KT 10SM BKN250', 'M01/M09 A3021']], load: ['LOADSHEET', 'REQUEST LOADSHEET', ['ZFW 68.2 T · TOW 89.4 T', 'MACZFW 27.4 · MACTOW 26.1', 'PAX 174 · TRIM UP 0.4']], eng: ['ENGINE REPORT', 'ENG 1 N1 84.1 EGT 612 · ENG 2 N1 84.0 EGT 618', ''] };
function acars(s, k) { const A = AOC[k], q = { net: 'AOC', unit: 'OPS', svc: true, k }; s.aoc = { k, t: s.t, got: null, sent: A[1] }; return post(s, base('dn', [svcE(A[1])], { ...q, on: s => { if (s.aoc && s.aoc.k === k) s.aoc.del = s.t; if (A[2]) at(s, 5, () => post(s, base('up', A[2].map(svcE), { ...q, on: s => { if (s.aoc && s.aoc.k === k) s.aoc.got = A[2]; tell(s, 'green', A[0] + ' received', 'No voice, no writing down', 4500); } }))); } })); }

/* ---------- Fertige Nachrichten des Lotsen ---------- */
const UPS = {
  climb: s => [um(20, FLs(s.asg + 20)), um(129, FLs(s.asg + 20))], down: s => [um(23, FLs(s.asg - 20)), um(129, FLs(s.asg - 20))], dct: s => [um(74, wpt(s))], sq: () => [um(123, '5271')], spd: () => [um(106, 'M.78')], freq: s => [um(117, `${s.act} ${unitOf(s.act).n.toUpperCase()} ${unitOf(s.act).f}`)],
  exp: s => [um(6, FLs(s.asg + 20))], can: s => [um(149, FLs(s.asg + 40), wpt(s))], when: s => [um(148, FLs(s.asg + 40))], conf: () => [um(135)], mic: s => [um(157, unitOf(s.act).f)], two: s => [um(26, FLs(s.asg + 20), hhmm(utcOf(s) + 8 / 60)), um(74, wpt(s))], max: () => [um(169, 'SET MAX UPLINK DELAY VALUE TO 300 SEC')],
};
const uplink = (s, k, o) => s.act ? sendUp(s, UPS[k](s), Object.assign({ k }, k === 'max' ? { rt: (s, r) => { if (r === 'ROGER') { s.maxd = 300; } } } : {}, o)) : null;
const condUp = (s, trap, lon) => { const l = lon === undefined ? -30 : lon, f = s.asg + 20; return sendUp(s, [um(19, FLs(s.asg)), um(22, -l + 'W', FLs(f)), um(129, FLs(f))], { trap: !!trap, lon: l, k: 'cond' }); };
function mayday(s) { const f = 100; s.tgt = s.asg = f; s.cond = null; return sendDn(s, [dm(56), dm(61, FLs(f))], { k: 'may', on: s => at(s, 8, () => sendUp(s, [um(3), um(169, 'CONTACT BY VOICE WHEN ABLE')], { unit: s.act })) }); }

/* ---------- Zeitbudget RCP 240 ---------- */
// Teile eines ganzen Wechsels: Lotse schreibt, Weg nach oben, Crew liest und antwortet, Weg nach unten
const rcp = (up, crew, dn, atc) => { const T = (atc === undefined ? 15 : atc) + up + crew + dn; return { T, ok95: T <= 210, ok: T <= 240 }; };

if (typeof module !== 'undefined' && module.exports) module.exports = { O, oDir, geo, nmAtLon, lonAt, UNITS, unitOf, unitAt, nextOf, VGS, HGS, GEOU, linksAt, pickMed, geoEl, geoOf, iriOf, vhfOf, hfOf, uv, MED, UM, DM, um, dm, needOf, OPT, UPS, newSes, step, respond, ask, logon, transfer, endService, acars, AOC, uplink, wpt, condUp, mayday, sendUp, sendDn, openUp, openDn, leftS, nmOf, utcOf, hhmm, rcp, blockS, horizonNm, rng, distNm, TTR, FLs, satU, SATP, SATC, pathOf };
