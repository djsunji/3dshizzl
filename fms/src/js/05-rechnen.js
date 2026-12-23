// Rechenkern: Navigationsdatenbank, Flugplan, Vorhersage (Weg, Höhe, Zeit, Treibstoff) und die MCDU mit allen Seiten und Tasten.
// Ohne Browser prüfbar: node fms/src/pruefen.js. Seiten und Meldungen folgen der A320-Familie, vereinfacht.
const RD = Math.PI / 180, NMKM = 1.852, LAT0 = 44.6, LON0 = 5.2, KMX = 111.32 * Math.cos(LAT0 * RD), KMZ = 110.95;
const lim = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => ((a % 360) + 360) % 360, p2 = (n, k) => String(Math.round(n)).padStart(k || 2, '0');
const map = p => ({ x: (p.lo - LON0) * KMX, z: (LAT0 - p.la) * KMZ });                     // Karte in km, x nach Osten, z nach Süden
const unmap = (x, z) => ({ lo: LON0 + x / KMX, la: LAT0 - z / KMZ });
function nmOf(a, b) { const f = a.la * RD, g = b.la * RD, u = Math.sin((g - f) / 2), v = Math.sin((b.lo - a.lo) * RD / 2); return 2 * 3440.065 * Math.asin(Math.min(1, Math.sqrt(u * u + Math.cos(f) * Math.cos(g) * v * v))); }
function brg(a, b) { const f = a.la * RD, g = b.la * RD, d = (b.lo - a.lo) * RD; return wrap(Math.atan2(Math.sin(d) * Math.cos(g), Math.cos(f) * Math.sin(g) - Math.sin(f) * Math.cos(g) * Math.cos(d)) / RD); }
function off(p, b, nm) { const d = nm / 3440.065, f = p.la * RD, l = p.lo * RD, q = b * RD, g = Math.asin(Math.sin(f) * Math.cos(d) + Math.cos(f) * Math.sin(d) * Math.cos(q)); return { la: g / RD, lo: (l + Math.atan2(Math.sin(q) * Math.sin(d) * Math.cos(f), Math.cos(d) - Math.sin(f) * Math.sin(g))) / RD }; }
const near = (a, b) => Math.abs(a.la - b.la) < 0.02 && Math.abs(a.lo - b.lo) < 0.02, same = (a, b) => a.id === b.id && near(a, b);

/* ---------- Navigationsdatenbank ---------- */
// Flughäfen und Pisten: OurAirports. SID, STAR, Anflüge, Luftstrassen und ihre Punkte sind erfunden.
const APT = {
  LSZH: { n: 'Zurich', la: 47.4581, lo: 8.5481, el: 1417 }, LEBL: { n: 'Barcelona', la: 41.2971, lo: 2.0785, el: 12 }, LFMP: { n: 'Perpignan', la: 42.7404, lo: 2.8707, el: 144 }, LEGE: { n: 'Girona', la: 41.9046, lo: 2.7618, el: 468 },
  LEBB: { n: 'Bilbao', la: 43.3011, lo: -2.9106, el: 138 }, LFMT: { n: 'Montpellier', la: 43.5762, lo: 3.963, el: 17 }, LFLL: { n: 'Lyon', la: 45.7264, lo: 5.0908, el: 821 }, LSGG: { n: 'Geneva', la: 46.2381, lo: 6.109, el: 1411 }, LFML: { n: 'Marseille', la: 43.4393, lo: 5.2214, el: 74 },
};
const rw = (la, lo, h, el, len) => ({ la, lo, h, el, len });
const RWY = {
  LSZH: { '10': rw(47.4589, 8.53747, 96, 1391, 2500), '14': rw(47.4831, 8.53473, 137, 1402, 3300), '16': rw(47.4756, 8.53595, 155, 1390, 3700), '28': rw(47.4566, 8.57045, 276, 1416, 2500), '32': rw(47.4613, 8.56446, 317, 1402, 3300), '34': rw(47.4454, 8.55673, 335, 1388, 3700) },
  LEBL: { '02': rw(41.28774, 2.08483, 19, 7, 2530), '06L': rw(41.29324, 2.06725, 66, 8, 3353), '06R': rw(41.28231, 2.07434, 66, 8, 2660), '20': rw(41.30929, 2.09467, 199, 12, 2530), '24L': rw(41.29222, 2.10328, 246, 8, 2660), '24R': rw(41.30574, 2.10375, 246, 10, 3353) },
};
const HOME = { la: 44.6, lo: 5.2 }, vor = id => (FEUER[id] || []).map(q => ({ id, la: q[0], lo: q[1], t: q[2], f: q[3], c: q[4], n: q[5] })), fix = id => vor(id).sort((a, b) => nmOf(HOME, a) - nmOf(HOME, b))[0];
const TERM = {}, tp = (id, from, b, nm) => (TERM[id] = Object.assign({ id, t: 'WPT', n: 'terminal waypoint' }, off(from, b, nm)));
{ const z = RWY.LSZH, b = RWY.LEBL;
  tp('ZH281', z['28'], 276, 6); tp('ZH161', z['16'], 155, 5); tp('ZH162', TERM.ZH161, 238, 8); tp('ZH321', z['32'], 317, 5); tp('ZH322', TERM.ZH321, 232, 9);
  tp('BL241', b['24R'], 66, 14); tp('BL242', b['24R'], 66, 6.3); tp('BL061', b['06L'], 246, 14); tp('BL062', b['06L'], 246, 6.3); tp('BL060', TERM.BL061, 125, 9); }
const at = (id, alt, spd) => { const p = TERM[id] || fix(id); return Object.assign({ id, la: p.la, lo: p.lo }, alt ? { alt: { t: alt[0], ft: +alt.slice(1) } } : {}, spd ? { spd } : {}); };
const PROC = {
  LSZH: { sid: { '28': { WIL1W: () => [at('ZH281', '+4000'), at('WIL', '+9000')], HOC1W: () => [at('ZH281', '+4000'), at('HOC', '+9000')] }, '16': { WIL1S: () => [at('ZH161', '+4000'), at('ZH162', '+6000'), at('WIL', '+9000')] }, '32': { WIL1N: () => [at('ZH321', '+4000'), at('ZH322', '+6000'), at('WIL', '+9000')] } }, app: {}, star: {} },
  LEBL: { sid: {}, app: { ILS24R: ['24R', () => [at('BL241', '=4000', 220), at('BL242', '=2000')]], ILS06L: ['06L', () => [at('BL061', '=4000', 220), at('BL062', '=2000')]] },
    star: { ILS24R: { BGR1R: () => [at('BGR'), at('CLE', '-13000', 250), at('BL241', '=4000', 220)], GIR1R: () => [at('GIR'), at('CLE', '-13000', 250), at('BL241', '=4000', 220)] }, ILS06L: { BGR1L: () => [at('BGR'), at('CLE', '-13000', 250), at('BL060', '-7000'), at('BL061', '=4000', 220)] } } },
};
const AWY = { Z55: ['WIL', 'FRI', 'PAS', 'LTP', 'MTL'], T78: ['MTL', 'FJR', 'BGR'], Z119: ['FRI', 'GVA', 'CBY', 'LTP'], T19: ['MTL', 'MTG', 'BGR'] };
const CORTE = { ZRHBCN01: { from: 'LSZH', to: 'LEBL', r: [['Z55', 'WIL', 'MTL'], ['T78', 'MTL', 'BGR']] }, ZRHBCN02: { from: 'LSZH', to: 'LEBL', r: [['Z55', 'WIL', 'MTL'], ['T19', 'MTL', 'BGR']] } };
const DB = [{ a: '26NOV', b: '23DEC', s: 'AB42612001', ok: false }, { a: '24DEC', b: '20JAN', s: 'AB42613001', ok: true }], TODAY = '26DEC';
// Alles mit dieser Kennung, vom Bezugspunkt aus sortiert (das nächste zuerst)
function lookup(id, ref, f) { const L = vor(id); if (TERM[id]) L.push(TERM[id]); if (APT[id]) L.push(Object.assign({ id, t: 'APT' }, APT[id])); if (f) f.pw.forEach(q => { if (q.id === id) L.push(q); }); return ref ? L.sort((a, b) => nmOf(ref, a) - nmOf(ref, b)) : L; }
const cooS = p => { const g = (v, k, a, b) => { const q = Math.round(Math.abs(v) * 600), d = Math.floor(q / 600), m = (q - d * 600) / 10; return p2(d, k) + m.toFixed(1).padStart(4, '0') + (v < 0 ? b : a); }; return g(p.la, 2, 'N', 'S') + '/' + g(p.lo, 3, 'E', 'W'); };
function parseCoo(s) { const m = /^(\d{2})(\d{2}(?:\.\d)?)([NS])\/(\d{3})(\d{2}(?:\.\d)?)([EW])$/.exec(s); if (!m) return null; if (+m[1] > 89 || +m[2] >= 60 || +m[4] > 179 || +m[5] >= 60) return 'range'; return { la: (+m[1] + m[2] / 60) * (m[3] === 'S' ? -1 : 1), lo: (+m[4] + m[5] / 60) * (m[6] === 'W' ? -1 : 1) }; }

/* ---------- Flugplan ---------- */
// Element: { id, la, lo, via, sec: sid | enr | star | app, alt: { t: + | − | =, ft }, spd, ov } · Lücke { k: 'disc' } · Anfang k 'org', Ende k 'dest'
const DISC = () => ({ k: 'disc' }), isW = e => e && e.k !== 'disc';
const cl = p => p && Object.assign({}, p, { L: p.L.map(e => Object.assign({}, e)) });
const orgE = (ap, r) => Object.assign({ k: 'org', id: ap + (r || ''), ap }, r ? RWY[ap][r] : APT[ap]), destE = (ap, r) => Object.assign({ k: 'dest', id: ap + (r || ''), ap }, r ? RWY[ap][r] : APT[ap]);
const newPlan = (from, to) => ({ from, to, rwy: '', sid: '', app: '', star: '', L: [orgE(from), DISC(), destE(to)] });
const tidy = p => { p.L = p.L.filter((e, i, L) => !(e.k === 'disc' && (i === 0 || i === L.length - 1 || L[i - 1].k === 'disc'))); return p; };
// Punkte nach Element i einfügen: trifft der letzte Punkt auf einen späteren gleichen, schliesst der Plan dort an, sonst bleibt eine Lücke
function insAfter(p, i, pts) { const last = pts[pts.length - 1], j = p.L.findIndex((e, k) => k > i && isW(e) && same(e, last)); p.L = p.L.slice(0, i + 1).concat(pts, j > 0 ? p.L.slice(j + 1) : [DISC()].concat(p.L.slice(i + 1))); return tidy(p); }
function insBefore(p, k, w) { const e = p.L[k]; if (e.k === 'disc') { const n = p.L[k + 1]; if (same(n, w)) p.L.splice(k, 1); else p.L.splice(k, 0, w); return tidy(p); } p.L.splice(k, 0, w, DISC()); return tidy(p); }
function delAt(p, k) { const e = p.L[k]; if (e.k === 'disc') p.L.splice(k, 1); else p.L.splice(k, 1, DISC()); return tidy(p); }
function setDep(p, rwy, sid) {
  let n = 0, old = null; const org = p.L[0].k === 'org'; while (n + 1 < p.L.length && p.L[n + 1].sec === 'sid') { n++; old = p.L[n]; } if (!org) return p;
  const rest = p.L.slice(n + 1), pts = sid ? PROC[p.from].sid[rwy][sid]().map(e => Object.assign(e, { via: sid, sec: 'sid' })) : [], last = pts[pts.length - 1]; p.rwy = rwy; p.sid = sid || '';
  let mid = [DISC()], r = rest; if (last) { const j = rest.findIndex(e => isW(e) && same(e, last)); if (j >= 0) { mid = []; r = rest.slice(j + 1); } else if (old && same(old, last)) mid = []; }
  p.L = [orgE(p.from, rwy)].concat(pts, mid, r); return tidy(p);
}
function setArr(p, app, star) {
  const A = PROC[p.to], enr = p.L.filter(e => !['star', 'app'].includes(e.sec) && e.k !== 'dest'), rwy = app ? A.app[app][0] : ''; while (enr.length && enr[enr.length - 1].k === 'disc') enr.pop(); p.app = app || ''; p.star = star || '';
  // Punkte, die vorher zur Ankunft gehörten und auch Ende der Strecke sind, stehen mit eigenem Eintrag in der Strecke
  let st = star ? A.star[app][star]().map(e => Object.assign(e, { via: star, sec: 'star' })) : [], ap = app ? A.app[app][1]().map(e => Object.assign(e, { via: app, sec: 'app' })) : [], L = enr;
  if (st.length) { const j = L.findIndex(e => isW(e) && same(e, st[0])); if (j >= 0) { L = L.slice(0, j + 1); st = st.slice(1); } else L.push(DISC()); } L = L.concat(st);
  if (ap.length) { const l = L[L.length - 1]; if (isW(l) && same(l, ap[0])) ap = ap.slice(1); else L.push(DISC()); } else L.push(DISC()); p.L = L.concat(ap, [Object.assign(destE(p.to, rwy), { via: app || '' })]); return tidy(p);
}
function awyPts(aw, a, b) { const W = AWY[aw]; if (!W) return null; const i = W.indexOf(a), j = W.indexOf(b); if (i < 0 || j < 0 || i === j) return []; const o = []; for (let k = i; k !== j;) { k += j > i ? 1 : -1; o.push(Object.assign(at(W[k]), { via: aw, sec: 'enr' })); } return o; }
function coRoute(id) { const c = CORTE[id], p = newPlan(c.from, c.to); let first = c.r[0][1], pts = [Object.assign(at(first), { sec: 'enr', via: '' })]; c.r.forEach(([a, x, y]) => { pts = pts.concat(awyPts(a, x, y)); }); p.L = [p.L[0], DISC()].concat(pts, [DISC(), p.L[2]]); return p; }

/* ---------- Leistung und Vorhersage (Lehrwerte für eine A321neo) ---------- */
const OPT_FL = gw => lim(Math.round(352 - (gw - 78) * 2.5), 250, 390), MAX_FL = gw => lim(Math.round(372 - (gw - 78) * 2.4), 260, 391);
const VSP = tow => ({ v2: Math.round(16.95 * Math.sqrt(tow)), vr: Math.round(16.95 * Math.sqrt(tow)) - 4, v1: Math.round(16.95 * Math.sqrt(tow)) - 7 });
const FS = tow => ({ f: Math.round(17.9 * Math.sqrt(tow)), s: Math.round(22.9 * Math.sqrt(tow)), o: Math.round(24.7 * Math.sqrt(tow)) });
const TAXI = 0.2, FINAL = 1.2, machOf = ci => lim(0.762 + ci * 0.0004, 0.76, 0.80), hhmm = m => p2(Math.floor(m / 60) % 24) + p2(Math.floor(m % 60)), altnF = d => 0.35 + d * 0.0075;
const headW = (w, trk) => w ? w[1] * Math.cos((w[0] - trk) * RD) : 0;                   // Gegenwind positiv
// Kurven: Punkte der Bahn in km auf der Karte, an Wegpunkten abgerundet (fly-by) oder überflogen (fly-over)
function lanes(p) {
  const seg = []; let cur = []; for (const e of p.L) { if (e.k === 'disc') { if (cur.length) seg.push(cur); cur = []; } else cur.push(e); } if (cur.length) seg.push(cur);
  return seg.map(W => {
    const Q = W.map(map), n = W.length, out = [], add = (x, z, d) => out.push({ x, z, d }), D = W.map(e => e.d), sub = (a, b) => { const l = Math.hypot(b.x - a.x, b.z - a.z) || 1e-9; return { x: (b.x - a.x) / l, z: (b.z - a.z) / l, l }; };
    add(Q[0].x, Q[0].z, D[0]); let from = Q[0], fd = D[0];
    for (let i = 1; i < n; i++) {
      const a = sub(Q[i - 1], Q[i]); let end = Q[i], ed = D[i], nx = Q[i], nd = D[i]; const arc = [];
      if (i < n - 1) { const b = sub(Q[i], Q[i + 1]), c = lim(a.x * b.x + a.z * b.z, -1, 1), th = Math.acos(c), hi = W[i].h || 0, R = 3 + lim(hi / 34000, 0, 1) * 13;
        if (th > 0.03) { if (W[i].ov) { const k = Math.min(R * 1.6, b.l * 0.45), e = { x: Q[i].x + b.x * k * 1.7, z: Q[i].z + b.z * k * 1.7 }, c1 = { x: Q[i].x + a.x * k, z: Q[i].z + a.z * k }; for (let s = 1; s <= 14; s++) { const t = s / 14, u = 1 - t, y = { x: u * u * u * Q[i].x + 3 * u * u * t * c1.x + 3 * u * t * t * (e.x - b.x * k * 0.7) + t * t * t * e.x, z: u * u * u * Q[i].z + 3 * u * u * t * c1.z + 3 * u * t * t * (e.z - b.z * k * 0.7) + t * t * t * e.z }; arc.push([y.x, y.z, D[i] + (D[i + 1] - D[i]) * Math.min(0.8, k * 1.7 / b.l) * t]); } nx = e; nd = arc[13][2]; }
          else { const k = Math.min(R * Math.tan(th / 2), a.l * 0.45, b.l * 0.45), s0 = { x: Q[i].x - a.x * k, z: Q[i].z - a.z * k }, s1 = { x: Q[i].x + b.x * k, z: Q[i].z + b.z * k }; end = s0; ed = D[i] - (D[i] - D[i - 1]) * k / a.l; for (let s = 1; s <= 10; s++) { const t = s / 10, u = 1 - t; arc.push([u * u * s0.x + 2 * u * t * Q[i].x + t * t * s1.x, u * u * s0.z + 2 * u * t * Q[i].z + t * t * s1.z, ed + (D[i] + (D[i + 1] - D[i]) * k / b.l - ed) * t]); } nx = s1; nd = arc[9][2]; } } }
      const m = Math.max(1, Math.ceil(Math.hypot(end.x - from.x, end.z - from.z) / 4)); for (let s = 1; s <= m; s++) add(from.x + (end.x - from.x) * s / m, from.z + (end.z - from.z) * s / m, fd + (ed - fd) * s / m); arc.forEach(q => add(...q)); from = nx; fd = nd;
    } return out;
  });
}
// Vorhersage für einen Plan. Lücken rechnet das FMS als direkten Weg. q: { crz (FL), ci, zfw, block, wind, start: { d, h, fob, t } im Flug }
function predict(p, q) {
  const W = p.L.filter(isW); let D = 0; W.forEach((e, i) => { e.leg = i ? nmOf(W[i - 1], e) : 0; e.trk = i ? brg(W[i - 1], e) : 0; D += e.leg; e.d = D; });
  const r = { D, W, ok: false, h: [], st: 1 }, org = W[0], end = W[W.length - 1], full = q.crz > 0 && q.zfw > 0 && q.block > 0 && q.ci >= 0;
  const crz = (q.crz || 340) * 100, n = Math.max(2, Math.ceil(D)), st = D / n, tow = full ? q.zfw + q.block - TAXI : 78, k = lim(1 + (78 - tow) * 0.012, 0.8, 1.35), h = new Float64Array(n + 1), cap = new Float64Array(n + 1).fill(crz), h0 = q.start ? q.start.h : org.ap ? org.el : 1417, hE = end.el || 50; r.st = st;
  const cruiseFrom = q.start ? 0 : null, half = D * 0.45;
  W.forEach(e => { if (e.alt && e.alt.t !== '+' && e.d < half) for (let i = 0; i * st <= e.d + 1e-6 && i <= n; i++) cap[i] = Math.min(cap[i], e.alt.ft); });
  let y = h0; for (let i = 0; i <= n; i++) { h[i] = Math.min(y, cap[i], crz); y = Math.min(h[i] + Math.max(60, (45500 - h[i]) / 92 * k) * st, crz); }
  // Sinkflug rückwärts von der Piste, Beschränkungen begrenzen ihn
  const C2 = W.filter(e => e.alt && e.d >= half), g = new Float64Array(n + 1); y = hE; for (let i = n; i >= 0; i--) { const d = i * st, togo = D - d; let m = 1e9; C2.forEach(e => { if (e.alt.t !== '+' && d >= e.d - 1e-6) m = Math.min(m, e.alt.ft); }); g[i] = y; g[i] = Math.min(y, m); y = g[i] + (togo < 14 ? 285 : g[i] < 10000 ? 290 : 325) * st; }
  let tc = -1, td = -1; for (let i = 0; i <= n; i++) { if (g[i] < h[i]) { if (td < 0) td = i * st; h[i] = g[i]; } if (tc < 0 && h[i] >= crz - 1) tc = i * st; } if (tc < 0) tc = td; r.h = h; r.tc = tc; r.td = td < 0 ? D : td; r.crz = crz;
  // Zeit und Treibstoff
  const T = new Float64Array(n + 1), F = new Float64Array(n + 1), ci = q.ci >= 0 ? q.ci : 30, M = machOf(ci); let t = q.start ? q.start.t : 570, fb = 0, wi = 1;
  for (let i = 1; i <= n; i++) { const d = i * st, al = h[i], dh = h[i] - h[i - 1]; while (wi < W.length - 1 && W[wi].d < d) wi++; const ias = al < 10000 ? 250 : 295, tas = Math.min(ias * (1 + al / 1000 * 0.0175), M * 573 * (al > 24000 ? 1 : 1.08)), gs = Math.max(140, Math.min(tas, d < 6 && !q.start ? 180 : 999, D - d < 12 ? 175 : 999) - headW(q.wind, W[wi].trk) * lim(al / 34000, 0, 1)); T[i] = (t += st / gs * 60); const cl = dh > 40 * st, de = dh < -40 * st; fb += st * (cl ? 12.6 : de ? 2.3 : 5.75 * (450 / gs) * (al < 20000 ? 1.7 : 1)) * (tow / 78) * (1 + ci * 0.0004) / 1000; F[i] = fb; }
  T[0] = q.start ? q.start.t : 570; const to = q.start ? 0 : 0.2; r.T = T; r.F = F; r.at = d => { const u = lim(d / st, 0, n - 1e-6), i = Math.floor(u), f = u - i, L = a => a[i] * (1 - f) + a[i + 1] * f; return { h: L(h), t: L(T), f: L(F) + to, vs: (h[i + 1] - h[i]) / Math.max(1e-6, T[i + 1] - T[i]), gs: st / Math.max(1e-6, (T[i + 1] - T[i]) / 60) }; };
  r.trip = F[n] + to; r.time = T[n] - T[0]; r.tow = tow; const fob0 = q.start ? q.start.fob : (q.block || 0) - TAXI; W.forEach(e => { const v = r.at(e.d); e.h = v.h; e.t = v.t; e.fob = fob0 - v.f; e.pspd = e.h < 10000 ? Math.min(e.spd || 250, e.d > half && D - e.d < 16 ? 220 : 250) : 0; e.miss = e.alt ? e.alt.t === '+' ? e.h < e.alt.ft - 150 : e.alt.t === '-' ? e.h > e.alt.ft + 150 : Math.abs(e.h - e.alt.ft) > 200 : false; });
  r.efob = fob0 - r.trip; r.lw = tow - r.trip; r.ok = full; r.eta = T[n]; return r;
}

/* ---------- FMS: Zustand ---------- */
function newF() { return { db: 0, from: '', to: '', altn: '', flt: '', ci: null, crz: null, temp: null, wind: null, irs: false, taxi: TAXI, rsv: 5, fin: FINAL, zfw: null, cg: null, block: null, v1: null, vr: null, v2: null, flex: null, flap: null, ths: '', ta: 7000, thr: 2900, eo: 2900, shift: '', toChk: false,
  act: null, tmp: null, sec: null, pw: [], page: 'DATA', scr: 0, which: 'act', rev: 0, dup: null, aw: null, dp: null, sp: '', msg: null, q: [], pto: '', wq: null, qnh: null, tdest: null, wdest: null, ldg: 'FULL', air: null, n: 0 }; }
const planOf = f => f.which === 'sec' ? f.sec : f.tmp || f.act;
const qOf = f => ({ crz: f.crz, ci: f.ci, zfw: f.zfw, block: f.block, wind: f.wind, start: f.air ? { h: f.air.h, t: f.air.t, fob: f.air.fob } : null });
// Im Flug beginnt die Rechnung beim Flugzeug, nicht beim letzten überflogenen Wegpunkt
const pred = (f, p) => { if (!p) return null; const a = f.air, P = a && p.L[0].k === 'org' ? { L: [Object.assign({}, p.L[0], { la: a.la, lo: a.lo, el: a.h, alt: null })].concat(p.L.slice(1)) } : p, r = predict(P, qOf(f)); if (P !== p) { const o = p.L[0]; if (o.t0 === undefined) { o.h = a.h; o.t = a.t; } } if (f.altn && APT[f.altn]) { r.ad = nmOf(APT[f.to] || p.L[p.L.length - 1], APT[f.altn]); r.af = altnF(r.ad); } else { r.ad = 0; r.af = 0; } r.min = r.af + f.fin; r.rsv = r.trip * f.rsv / 100; r.extra = (f.block || 0) - f.taxi - r.trip - r.rsv - r.min; return r; };
const say1 = (f, s) => { f.msg = { s, k: 1 }; return false; };                            // Folge einer Eingabe (weiss)
const say2 = (f, s) => { if (!f.q.includes(s)) f.q.push(s); if (!f.msg) f.msg = { s, k: 2 }; };   // Hinweis des Rechners (bernstein)
const drop2 = (f, s) => { f.q = f.q.filter(x => x !== s); if (f.msg && f.msg.s === s) f.msg = null; };
const tmpy = f => { if (f.which === 'sec') return f.sec; if (!f.tmp) f.tmp = cl(f.act); return f.tmp; };
const goP = (f, pg) => { f.page = pg; f.scr = 0; return true; };
const ref0 = f => { const p = planOf(f); return f.air ? f.air : p ? p.L[0] : APT.LSZH; };

/* ---------- Bausteine der Seiten ---------- */
// Segment [Text, Spalte (negativ = rechtsbündig bis dort), Farbe, klein] · Farben: w weiss, g grün, c blau, a bernstein, m magenta, y gelb
const sg = (s, x, c, sm) => ({ s: String(s), x, c: c || 'w', sm: !!sm }), lf = (s, c, sm) => sg(s, 0, c, sm), rt = (s, c, sm) => sg(s, -1, c, sm), md = (s, c, sm) => sg(s, 99, c, sm), lb = s => sg(s, 1, 'w', 1), lr = s => sg(s, -1, 'w', 1);
const boxes = t => t.replace(/#/g, '\u25af'), D3 = '---', t1 = v => v.toFixed(1);
const row = (a, b, L, R) => ({ a: a || [], b: b || [], L, R }), ret = (f, pg) => () => goP(f, pg);
const isClr = f => f.sp === 'CLR', done = f => { f.sp = ''; f.n++; return true; };
// Zahl prüfen und eintragen
function num(f, s, re, lo, hi, set) { if (!re.test(s)) return say1(f, 'FORMAT ERROR'); const v = parseFloat(s); if (v < lo || v > hi) return say1(f, 'ENTRY OUT OF RANGE'); set(v); return done(f); }
const toCheck = f => { const full = f.v1 && f.vr && f.v2; if (full && !(f.v1 <= f.vr && f.vr <= f.v2)) say2(f, 'V1/VR/V2 DISAGREE'); else drop2(f, 'V1/VR/V2 DISAGREE'); const r = f.zfw && f.block ? f.zfw + f.block - f.taxi : 0; if (r && f.v2 && f.v2 < 16.15 * Math.sqrt(r)) say2(f, 'TO SPEED TOO LOW'); else drop2(f, 'TO SPEED TOO LOW'); };
const wtCheck = f => { const p = f.act, r = p && pred(f, p); if (!r || !r.ok) return; if (f.crz > MAX_FL(r.tow)) say2(f, 'CRZ FL ABOVE MAX FL'); else drop2(f, 'CRZ FL ABOVE MAX FL'); if (r.efob < r.min) say2(f, 'DEST EFOB BELOW MIN'); else drop2(f, 'DEST EFOB BELOW MIN'); toCheck(f); };
function rwChange(f, a, b) { if (a !== b && f.v2) { f.toChk = true; say2(f, 'CHECK TAKEOFF DATA'); } }
// Wegpunkt auflösen: Kennung, Koordinaten, Ort/Peilung/Distanz. Bei mehreren gleichen Kennungen zuerst die Seite DUPLICATE NAMES
function resolve(f, s, ref, then) {
  const back = f.page, take = q => { f.dup = null; return then(q); }, c = /\/.*[EW]$/.test(s) ? parseCoo(s) : null; if (c === 'range') return say1(f, 'ENTRY OUT OF RANGE');
  if (/\d[NS]\//.test(s) && !c) return say1(f, 'FORMAT ERROR'); if (c) { const w = Object.assign({ id: 'LL' + p2(f.pw.length + 1), t: 'PILOT', n: 'pilot waypoint' }, c); f.pw.push(w); return take(w); }
  const m = /^([A-Z0-9]{2,5})\/(\d{3})\/(\d{1,3}(?:\.\d)?)$/.exec(s), id = m ? m[1] : s; if (!/^[A-Z0-9]{2,7}$/.test(id)) return say1(f, 'FORMAT ERROR'); const L = lookup(id, ref, f); if (!L.length) return say1(f, 'NOT IN DATA BASE');
  const fin = q => { if (!m) return take(q); if (+m[2] > 360) return say1(f, 'ENTRY OUT OF RANGE'); const w = Object.assign({ id: 'PBD' + p2(f.pw.length + 1), t: 'PILOT', n: s }, off(q, +m[2], +m[3])); f.pw.push(w); return take(w); };
  if (L.length === 1) return fin(L[0]); f.dup = { id, L, ref, back, fin }; f.page = 'DUP'; f.scr = 0; return true;
}
const asW = (q, via) => ({ id: q.id, la: q.la, lo: q.lo, via: via || '', sec: 'enr' });
const altS = (ft, f) => ft >= (f ? f.ta : 7000) ? 'FL' + p2(ft / 100, 3) : String(Math.round(ft / 10) * 10), cstS = a => (a.t === '=' ? '' : a.t) + altS(a.ft);

/* ---------- Seiten ---------- */
const PAGES = {
  DATA(f) { return { t: 'DATA INDEX', rows: [row([], [lf('<POSITION MONITOR')], ret(f, 'POS')), row([], [rt('WAYPOINTS>')], null, () => { f.wq = null; return goP(f, 'WPT'); }), row(), row([], [lf('<A/C STATUS'), rt('PILOTS WPTS>')], ret(f, 'STATUS'), ret(f, 'PW')), row(), row()] }; },
  STATUS(f) {
    const a = DB[f.db], b = DB[1 - f.db]; return { t: 'A321-251NX', rows: [row([lb('ENG')], [lf('LEAP-1A32', 'g')]), row([lb('ACTIVE DATA BASE')], [lf(' ' + a.a + '-' + a.b, 'c'), rt(a.s, 'g')]), row([lb('SECOND DATA BASE')], [lf('\u2190' + b.a + '-' + b.b, 'c', 1), rt(b.s, 'g', 1)], () => { if (f.air) return say1(f, 'NOT ALLOWED'); f.db = 1 - f.db; f.act = f.tmp = f.sec = null; f.from = f.to = f.altn = ''; f.which = 'act'; drop2(f, 'CHECK DATA BASE CYCLE'); f.n++; return true; }), row(), row(), row([lb('IDLE/PERF')], [lf('+0.0/+0.0', 'g')])] };
  },
  POS(f) { const p = f.air || APT.LSZH, c = cooS(p); return { t: 'POSITION MONITOR', rows: [row([], [lf('FMGC1'), rt(f.irs || f.air ? c : '-----.-/------.-', 'g')]), row([lb('   GPS/IRS')], [lf('FMGC2'), rt(f.irs || f.air ? c : '-----.-/------.-', 'g')]), row([], [lf('GPIRS'), rt(f.irs || f.air ? c : '-----.-/------.-', 'g')]), row([], [lf('MIX IRS'), rt(f.irs || f.air ? c : '-----.-/------.-', 'g')]), row([sg('IRS1', 2, 'w', 1), sg('IRS2', 10, 'w', 1), sg('IRS3', 18, 'w', 1)], [sg(f.irs || f.air ? 'NAV 0.1' : 'ALIGN', 1, 'g'), sg(f.irs || f.air ? 'NAV 0.1' : 'ALIGN', 9, 'g'), sg(f.irs || f.air ? 'NAV 0.1' : 'ALIGN', 17, 'g')]), row([], [lf('<RETURN')], ret(f, 'DATA'))] }; },
  WPT(f) { const q = f.wq, rows = [row([lb('IDENT')], [lf(q ? q.id : boxes('#######'), q ? 'c' : 'a')], () => { if (!f.sp || isClr(f)) return say1(f, 'NOT ALLOWED'); return resolve(f, f.sp, ref0(f), w => { f.wq = w; f.page = 'WPT'; return done(f); }); }), row(), row(), row(), row(), row([], [lf('<RETURN')], ret(f, 'DATA'))]; if (q) { rows[1] = row([lb('LAT/LONG')], [lf(cooS(q), 'g')]); rows[2] = row([lb('TYPE')], [lf(q.t + (q.c ? '  ' + q.c : ''), 'g')]); rows[3] = row([lb('NAME')], [lf(q.n.toUpperCase().slice(0, 24), 'g')]); } return { t: 'WAYPOINT', rows }; },
  PW(f) { const rows = [0, 1, 2, 3, 4].map(i => { const q = f.pw[i]; return q ? row([], [lf(q.id, 'g'), rt(cooS(q), 'g', 1)]) : row(); }); if (!f.pw.length) rows[1] = row([], [md('NONE STORED')]); rows.push(row([], [lf('<RETURN')], ret(f, 'DATA'))); return { t: 'PILOTS WAYPOINTS', rows }; },
  INIT(f) {
    const ft = f.from ? f.from + '/' + f.to : boxes('####/####'), org = APT[f.from], c = org ? cooS(org).split('/') : ['----.-', '-----.--'];
    return { t: 'INIT', arr: 1, rows: [
      row([lb('CO RTE'), lr('FROM/TO')], [lf(f.co || boxes('##########'), f.co ? 'c' : 'a'), rt(ft, f.from ? 'c' : 'a')], () => { if (!CORTE[f.sp]) return say1(f, f.sp ? 'NOT IN DATA BASE' : 'NOT ALLOWED'); if (f.tmp) return say1(f, 'TEMPORARY F-PLN EXISTS'); const c = CORTE[f.sp]; f.co = f.sp; f.from = c.from; f.to = c.to; f.act = coRoute(f.sp); f.altn = ''; dbc(f); return done(f); },
        () => { const m = /^([A-Z]{4})\/([A-Z]{4})$/.exec(f.sp); if (!m) return say1(f, f.sp ? 'FORMAT ERROR' : 'NOT ALLOWED'); if (!APT[m[1]] || !APT[m[2]]) return say1(f, 'NOT IN DATA BASE'); if (m[1] !== 'LSZH') return say1(f, 'NOT ALLOWED'); if (f.tmp) return say1(f, 'TEMPORARY F-PLN EXISTS'); f.from = m[1]; f.to = m[2]; f.co = ''; f.altn = ''; f.act = newPlan(m[1], m[2]); dbc(f); return done(f); }),
      row([lb('ALTN/CO RTE')], [lf(f.altn ? f.altn : f.from ? 'NONE' : '----', f.altn ? 'c' : f.from ? 'c' : 'w'), sg('/----------', 4, 'w')], () => { if (!f.to) return say1(f, 'NOT ALLOWED'); if (isClr(f)) { f.altn = ''; return done(f); } if (!/^[A-Z]{4}$/.test(f.sp)) return say1(f, f.sp ? 'FORMAT ERROR' : 'NOT ALLOWED'); if (!APT[f.sp]) return say1(f, 'NOT IN DATA BASE'); f.altn = f.sp; return done(f); }),
      row([lb('FLT NBR')], [lf(f.flt || boxes('########'), f.flt ? 'c' : 'a'), f.irs ? rt('IRS IN NAV', 'g', 1) : rt('ALIGN IRS\u2192', 'a')], () => { if (!/^[A-Z0-9]{3,8}$/.test(f.sp) || isClr(f)) return say1(f, f.sp ? 'FORMAT ERROR' : 'NOT ALLOWED'); f.flt = f.sp; return done(f); }, () => { if (f.irs) return true; if (!f.from) return say1(f, 'NOT ALLOWED'); f.irs = true; f.n++; return true; }),
      row([lb('LAT'), lr('LONG')], [lf(c[0], 'c'), rt(c[1], 'c')]),
      row([lb('COST INDEX')], [lf(f.ci === null ? boxes('###') : String(f.ci), f.ci === null ? 'a' : 'c'), rt('WIND>')], () => num(f, f.sp, /^\d{1,3}$/, 0, 999, v => { f.ci = v; }), ret(f, 'WIND')),
      row([lb('CRZ FL/TEMP'), lr('TROPO')], [lf(f.crz ? 'FL' + p2(f.crz, 3) + '/' + (f.temp === null ? Math.round(15 - f.crz * 0.198) : f.temp) + '\u00b0' : boxes('#####/###'), f.crz ? 'c' : 'a'), rt('36090', 'c', 1)], () => { const m = /^(?:FL)?(\d{2,3})(?:\/([+-]?\d{1,2}))?$/.exec(f.sp); if (!m) return say1(f, f.sp ? 'FORMAT ERROR' : 'NOT ALLOWED'); if (+m[1] < 60 || +m[1] > 391) return say1(f, 'ENTRY OUT OF RANGE'); f.crz = +m[1]; f.temp = m[2] ? (/^[+-]/.test(m[2]) ? +m[2] : -m[2]) : null; wtCheck(f); return done(f); }) ] };
  },
  WIND(f) { return { t: 'CRUISE WIND', rows: [row([lb('TRU WIND/ALT')], [lf(f.wind ? p2(f.wind[0], 3) + '\u00b0/' + p2(f.wind[1], 3) : '[  ]\u00b0/[  ]', 'c'), rt(f.crz ? 'FL' + f.crz : '-----', 'c')], () => { if (isClr(f)) { f.wind = null; return done(f); } const m = /^(\d{3})\/(\d{1,3})$/.exec(f.sp); if (!m) return say1(f, f.sp ? 'FORMAT ERROR' : 'NOT ALLOWED'); if (+m[1] > 360 || +m[2] > 200) return say1(f, 'ENTRY OUT OF RANGE'); f.wind = [+m[1], +m[2]]; wtCheck(f); return done(f); }), row(), row(), row(), row(), row([], [lf('<RETURN')], ret(f, 'INIT'))] }; },
  INITB(f) {
    const r = pred(f, f.act), ok = r && r.ok, v = (x, c) => ok ? [x, c || 'g'] : null, two = (a, b) => t1(a) + '/' + b, has = f.zfw !== null;
    return { t: 'INIT', arr: 1, rows: [
      row([lb('TAXI'), lr('ZFW/ZFWCG')], [lf(t1(f.taxi), 'c', f.taxi === TAXI), has ? rt(two(f.zfw, t1(f.cg)), 'c') : rt(boxes('##.#/##.#'), 'a')], () => num(f, f.sp, /^\d(\.\d)?$/, 0, 2, x => { f.taxi = x; }), () => { const m = /^(\d{2,3}(?:\.\d)?)?(?:\/(\d{1,2}(?:\.\d)?))?$/.exec(f.sp); if (!f.sp || !m) return say1(f, f.sp ? 'FORMAT ERROR' : 'NOT ALLOWED'); if (!m[1] && !has) return say1(f, 'FORMAT ERROR'); if (m[1] && (+m[1] < 46 || +m[1] > 75.6) || m[2] && (+m[2] < 8 || +m[2] > 45)) return say1(f, 'ENTRY OUT OF RANGE'); if (m[1]) f.zfw = +m[1]; f.cg = m[2] ? +m[2] : f.cg === null ? 25 : f.cg; wtCheck(f); return done(f); }),
      row([lb('TRIP/TIME'), lr('BLOCK')], [lf(ok ? two(r.trip, hhmm(r.time)) : '---.-/----', ok ? 'g' : 'w'), f.block !== null ? rt(t1(f.block), 'c') : rt(boxes('##.#'), 'a')], null, () => num(f, f.sp, /^\d{1,2}(\.\d)?$/, 0, 19, x => { f.block = x; wtCheck(f); })),
      row([lb('RTE RSV/%')], [lf((ok ? t1(r.rsv) : '---.-') + '/' + t1(f.rsv), 'c')], () => { const m = /^\/?(\d{1,2}(?:\.\d)?)$/.exec(f.sp); if (!m) return say1(f, f.sp ? 'FORMAT ERROR' : 'NOT ALLOWED'); if (+m[1] > 15) return say1(f, 'ENTRY OUT OF RANGE'); f.rsv = +m[1]; return done(f); }),
      row([lb('ALTN/TIME'), lr('TOW/   LW')], [lf(ok && f.altn ? two(r.af, hhmm(8 + r.ad / 5.5)) : '---.-/----', ok && f.altn ? 'g' : 'w'), rt(ok ? t1(r.tow) + '/' + t1(r.lw).padStart(5) : '---.-/---.-', ok ? 'g' : 'w')]),
      row([lb('FINAL/TIME'), lr('TRIP WIND')], [lf(two(f.fin, '0030'), 'c'), rt(f.wind ? windS(f) : 'HD000', 'c', !f.wind)], () => num(f, f.sp, /^\d(\.\d)?$/, 0, 9.9, x => { f.fin = x; wtCheck(f); })),
      row([lb('MIN DEST FOB'), lr('EXTRA/TIME')], [lf(ok ? t1(r.min) : '---.-', ok ? 'c' : 'w'), rt(ok ? t1(r.extra) + '/' + hhmm(Math.max(0, r.extra) / 0.04) : '---.-/----', ok ? 'g' : 'w')]) ] };
  },
  FPLN(f) {
    const p = planOf(f), T_ = f.which === 'sec' ? 'SEC' : f.tmp ? 'TMPY' : ''; if (!p) return { t: 'F-PLN', rows: [row([], [md(f.which === 'sec' ? 'NO SECONDARY F-PLN' : '------END OF F-PLN------')]), row(), row(), row(), row(), row()] };
    const r = pred(f, p), L = p.L, N = L.length, ok = r.ok, rows = [], c1 = T_ === 'TMPY' ? 'y' : T_ === 'SEC' ? 'w' : 'g'; f.scr = lim(f.scr, 0, Math.max(0, N - 1));
    for (let i = 0; i < 5; i++) {
      const k = f.scr + i, e = L[k]; if (!e) { rows.push(k === N ? row([], [md('------END OF F-PLN------')]) : row()); continue; }
      if (e.k === 'disc') { rows.push(row([], [md('---F-PLN DISCONTINUITY--')], () => rowL(f, k))); continue; }
      const a = [], b = [lf(e.id + (e.ov ? '\u0394' : ''), k === (f.air ? 1 : 0) || k === 1 && !f.air ? 'w' : c1)]; if (k && L[k - 1].k !== 'disc') { a.push(sg(e.via || 'DCT', 1, 'g', 1), sg('TRK' + p2(e.trk, 3) + '\u00b0', 9, 'g', 1), sg(Math.round(e.leg) + 'NM', -1, 'g', 1)); } else if (k) a.push(lb(e.via || '')); if (i === 0) a.push(sg('SPD/ALT', -1, 'w', 1)); if (i === 0 && k) a.splice(-1, 1);
      if (k === 0 && !f.air) b.push(sg(ok ? hhmm(e.t) : '----', 9, ok ? c1 : 'w'), rt('---/' + String(e.el).padStart(6), 'g')); else { const sp = e.h < 10000 ? String(e.pspd || 250) : '.' + Math.round(machOf(f.ci || 0) * 100), al = altS(e.h, f).padStart(6); b.push(sg(ok ? hhmm(e.t) : '----', 9, ok ? c1 : 'w')); if (e.alt || e.spd) { if (ok) b.push(sg('*', 13, e.miss ? 'a' : 'm')); b.push(rt(ok ? sp + '/' + al : (e.spd || '---') + '/' + (e.alt ? cstS(e.alt) : '').padStart(6), ok ? c1 : 'm')); } else b.push(rt(ok ? sp + '/' + al : '---/------', ok ? c1 : 'w')); }
      rows.push(row(a, b, () => rowL(f, k), () => rowR(f, k)));
    }
    if (T_ === 'TMPY') rows.push(row([], [lf('\u2190ERASE', 'a'), rt('INSERT*', 'a')], () => { f.tmp = null; f.scr = 0; f.n++; return true; }, () => { rwChange(f, f.act.rwy, f.tmp.rwy); f.act = f.tmp; f.tmp = null; f.scr = 0; wtCheck(f); f.n++; return true; }));
    else rows.push(row([sg('DEST', 1, 'w', 1), sg('TIME', 9, 'w', 1), sg('DIST', 14, 'w', 1), sg('EFOB', -1, 'w', 1)], [lf(L[N - 1].id, 'w'), sg(ok ? hhmm(r.eta) : '----', 9, 'w'), sg(String(Math.round(r.D)).padStart(4), 14, 'w'), rt(ok ? t1(r.efob) : '---.-', ok && r.efob < r.min ? 'a' : 'w')], () => { f.rev = N - 1; return f.sp ? say1(f, 'NOT ALLOWED') : goP(f, 'LAT'); }));
    return { t: f.air ? 'FROM ' + (f.flt || '') : (f.flt || '') + '', tl: T_, ud: 1, rows };
  },
  LAT(f) {
    const p = planOf(f), e = p.L[f.rev]; if (!e || e.k === 'disc') return goP(f, 'FPLN') && PAGES.FPLN(f); const o = e.k === 'org', d = e.k === 'dest', rows = [row([], [o ? lf('<DEPARTURE') : lf(''), d ? rt('ARRIVAL>') : rt('')], o ? () => { f.dp = { rwy: p.rwy, sid: p.sid, st: 0 }; return goP(f, 'DEP'); } : null, d ? () => { f.dp = { app: p.app, star: p.star, st: 0 }; return goP(f, 'ARR'); } : null), row()];
    rows.push(d ? row() : row([lr('NEXT WPT')], [rt('[     ]', 'c')], null, () => { if (!f.sp || isClr(f)) return say1(f, 'NOT ALLOWED'); return resolve(f, f.sp, e, q => { insAfter(tmpy(f), f.rev, [asW(q)]); f.page = 'FPLN'; f.scr = Math.max(0, f.rev - 1); return done(f); }); }));
    rows.push(d ? row() : row([lr('NEW DEST')], [rt('[  ]', 'c')], null, () => { if (!f.sp || isClr(f)) return say1(f, 'NOT ALLOWED'); if (!/^[A-Z]{4}$/.test(f.sp)) return say1(f, 'FORMAT ERROR'); if (!APT[f.sp]) return say1(f, 'NOT IN DATA BASE'); const t = tmpy(f); t.to = f.sp; t.app = t.star = ''; t.L = t.L.slice(0, f.rev + 1).concat([DISC(), destE(f.sp)]); f.page = 'FPLN'; f.scr = f.rev; return done(f); }));
    rows.push(d || o ? row() : row([], [rt('AIRWAYS>')], null, () => { f.aw = { from: f.rev, L: [], via: '' }; return goP(f, 'AWY'); })); rows.push(row([], [lf('<RETURN')], ret(f, 'FPLN')));
    return { t: 'LAT REV ' + (o || d ? 'AT ' : 'FROM ') + e.id, rows, tg: 1 };
  },
  VERT(f) {
    const e = planOf(f).L[f.rev], set = g => { const t = tmpy(f).L[f.rev]; g(t); if (f.which !== 'sec') { f.act = f.tmp || f.act; f.tmp = null; } f.page = 'FPLN'; f.scr = Math.max(0, f.rev - 2); return done(f); }; if (!e || e.k) return goP(f, 'FPLN') && PAGES.FPLN(f);
    return { t: 'VERT REV AT ' + e.id, rows: [row(), row([lb('CLB SPD LIM')], [lf('250/FL100', 'm')]), row([lb('SPD CSTR'), lr('ALT CSTR')], [lf(e.spd ? String(e.spd) : '[ ]', e.spd ? 'm' : 'c'), rt(e.alt ? cstS(e.alt) : '[    ]', e.alt ? 'm' : 'c')], () => { if (f.tmp) return say1(f, 'TEMPORARY F-PLN EXISTS'); if (isClr(f)) return set(t => { delete t.spd; }); if (!/^\d{3}$/.test(f.sp)) return say1(f, f.sp ? 'FORMAT ERROR' : 'NOT ALLOWED'); const v = +f.sp; if (v < 100 || v > 340) return say1(f, 'ENTRY OUT OF RANGE'); return set(t => { t.spd = v; }); },
      () => { if (f.tmp) return say1(f, 'TEMPORARY F-PLN EXISTS'); if (isClr(f)) return set(t => { delete t.alt; }); const m = /^([+-])?(FL)?(\d{2,5})$/.exec(f.sp); if (!m) return say1(f, f.sp ? 'FORMAT ERROR' : 'NOT ALLOWED'); const v = m[2] || m[3].length < 4 ? m[3] * 100 : +m[3]; if (v < 500 || v > 39100) return say1(f, 'ENTRY OUT OF RANGE'); return set(t => { t.alt = { t: m[1] || '=', ft: v }; }); }), row(), row(), row([], [lf('<RETURN')], ret(f, 'FPLN'))] };
  },
  DUP(f) {
    const d = f.dup; if (!d) return goP(f, 'FPLN') && PAGES.FPLN(f); const rows = [0, 1, 2, 3, 4].map(i => { const q = d.L[f.scr + i]; if (!q) return row(); const g = Math.round(nmOf(d.ref, q)); return row([sg(g + 'NM', 2, 'g', 1), sg(q.t + ' ' + (q.c || ''), 10, 'w', 1), sg('FREQ', -1, 'w', 1)], [lf('*' + q.id, 'c'), sg(cooS(q).replace(/\.\d/g, ''), 5, 'g'), rt(q.f ? q.f > 2000 ? (q.f / 1000).toFixed(2) : String(q.f) : '', 'g')], () => { f.page = d.back; return d.fin(q); }); });
    rows.push(row([], [lf('<RETURN')], () => { const b = d.back; f.dup = null; return goP(f, b); })); return { t: 'DUPLICATE NAMES', ud: 1, rows };
  },
  AWY(f) {
    const a = f.aw, p = planOf(f), s0 = p.L[a.from]; const rows = [0, 1, 2, 3, 4].map(i => {
      const q = a.L[i]; if (q) return row([lb('VIA'), lr('TO')], [lf(q[0], 'c'), rt(q[1].id, 'c')]); if (i !== a.L.length) return row(); const st = i ? a.L[i - 1][1] : s0;
      return row([lb('VIA'), lr('TO')], [lf(a.via || '[   ]', 'c'), rt('[   ]', 'c')], () => { if (!f.sp || isClr(f)) { a.via = ''; return done(f); } if (!AWY[f.sp]) return say1(f, 'NOT IN DATA BASE'); if (!AWY[f.sp].includes(st.id) || !near(fix(st.id) || st, st)) return say1(f, 'AWY/WPT MISMATCH'); a.via = f.sp; return done(f); },
        () => { if (!f.sp || isClr(f)) return say1(f, 'NOT ALLOWED'); if (a.via) { const L = awyPts(a.via, st.id, f.sp); if (!L.length) return say1(f, lookup(f.sp, null, f).length ? 'AWY/WPT MISMATCH' : 'NOT IN DATA BASE'); a.L.push([a.via, L[L.length - 1], L]); a.via = ''; return done(f); } return resolve(f, f.sp, st, w => { a.L.push(['DCT', w, [asW(w)]]); f.page = 'AWY'; return done(f); }); });
    }); rows.push(row([], [lf('<RETURN'), a.L.length ? rt('INSERT*', 'a') : rt('')], ret(f, 'FPLN'), a.L.length ? () => { insAfter(tmpy(f), a.from, a.L.flatMap(q => q[2])); f.aw = null; f.n++; f.page = 'FPLN'; f.scr = a.from; return true; } : null)); return { t: 'AIRWAYS FROM ' + s0.id, rows };
  },
  DEP(f) {
    const d = f.dp, ap = planOf(f).from, R = Object.keys(RWY[ap] || {}).sort((a, b) => a.localeCompare(b)), S_ = d.st ? Object.keys((PROC[ap].sid[d.rwy]) || {}) : [], list = d.st ? S_.concat(['NO SID']) : R, rows = [row([lb('RWY'), sg('SID', 99, 'w', 1), lr('TRANS')], [lf(d.rwy || '---', 'g'), md(d.sid || '-----', 'g'), rt('NONE', 'g')])];
    for (let i = 0; i < 4; i++) { const q = list[f.scr + i]; rows.push(q ? row(i ? [] : [lb(d.st ? 'SIDS   AVAILABLE' : 'AVAILABLE RUNWAYS')], d.st ? [lf('\u2190' + q, q === d.sid ? 'g' : 'c')] : [lf('\u2190' + q, q === d.rwy ? 'g' : 'c'), sg(p2(RWY[ap][q].len, 4) + 'M', 7, 'g'), rt('CRS' + p2(RWY[ap][q].h, 3), 'g', 1)], () => { if (d.st) d.sid = q === 'NO SID' ? '' : q; else { d.rwy = q; d.sid = ''; d.st = 1; f.scr = 0; } f.n++; return true; }) : row()); }
    rows.push(row([], [lf(d.st ? '\u2190ERASE' : '<RETURN', d.st ? 'a' : 'w'), d.rwy ? rt('INSERT*', 'a') : rt('')], () => { f.dp = null; return goP(f, 'FPLN'); }, d.rwy ? () => { setDep(tmpy(f), d.rwy, d.sid); f.dp = null; f.n++; return goP(f, 'FPLN'); } : null)); return { t: 'DEPARTURES FROM ' + ap, ud: 1, rows };
  },
  ARR(f) {
    const d = f.dp, ap = planOf(f).to, A = PROC[ap], apps = A ? Object.keys(A.app) : [], list = d.st ? Object.keys(A.star[d.app] || {}).concat(['NO STAR']) : apps, rows = [row([lb('APPR'), sg('VIA', 99, 'w', 1), lr('STAR')], [lf(d.app || '-----', 'g'), md('NONE', 'g'), rt(d.star || '-----', 'g')])];
    for (let i = 0; i < 4; i++) { const q = list[f.scr + i]; rows.push(q ? row(i ? [] : [lb(d.st ? 'STARS  AVAILABLE' : 'APPR   AVAILABLE')], d.st ? [lf('\u2190' + q, q === d.star ? 'g' : 'c')] : [lf('\u2190' + q, q === d.app ? 'g' : 'c'), rt('CRS' + p2(RWY[ap][A.app[q][0]].h, 3), 'g', 1)], () => { if (d.st) d.star = q === 'NO STAR' ? '' : q; else { d.app = q; d.star = ''; d.st = 1; f.scr = 0; } f.n++; return true; }) : i === 1 && !list.length ? row([], [md('NONE IN DATA BASE')]) : row()); }
    rows.push(row([], [lf(d.st ? '\u2190ERASE' : '<RETURN', d.st ? 'a' : 'w'), d.app ? rt('INSERT*', 'a') : rt('')], () => { f.dp = null; return goP(f, 'FPLN'); }, d.app ? () => { const t = tmpy(f); setArr(t, d.app, d.star); f.dp = null; f.n++; f.page = 'FPLN'; f.scr = Math.max(0, t.L.length - 5); return true; } : null)); return { t: 'ARRIVAL TO ' + ap, ud: 1, rows };
  },
  PERF(f) {
    const p = f.act, w = f.zfw && f.block ? FS(f.zfw + f.block - f.taxi) : null, vf = (k, nm) => [f.toChk ? lf(boxes('###'), 'a') : lf(f[k] ? String(f[k]) : boxes('###'), f[k] ? 'c' : 'a')], ve = k => () => num(f, f.sp, /^\d{3}$/, 100, 195, v => { f[k] = v; f.toChk = false; drop2(f, 'CHECK TAKEOFF DATA'); toCheck(f); }), m = (s, v) => [sg(s + '=', 8, 'w'), sg(w ? String(v) : '---', 10, w ? 'g' : 'w')];
    return { t: 'TAKE OFF', rows: [
      row([lb('V1'), sg('FLP RETR', 7, 'w', 1), lr('RWY')], [...vf('v1'), ...m('F', w && w.f), rt(p && p.rwy ? p.rwy : '---', p && p.rwy ? 'g' : 'w')], ve('v1')),
      row([lb('VR'), sg('SLT RETR', 7, 'w', 1), lr('TO SHIFT')], [...vf('vr'), ...m('S', w && w.s), rt(f.shift ? '[M]' + f.shift : '[M][  ]*', 'c')], ve('vr'), () => num(f, f.sp, /^\d{2,4}$/, 50, 3000, v => { f.shift = String(v); })),
      row([lb('V2'), sg('CLEAN', 9, 'w', 1), lr('FLAPS/THS')], [...vf('v2'), ...m('O', w && w.o), rt((f.flap || '[]') + '/' + (f.ths || '[   ]'), 'c')], ve('v2'), () => { const q = /^([123])?(?:\/(UP|DN)(\d\.\d))?$/.exec(f.sp); if (!f.sp || !q) return say1(f, f.sp ? 'FORMAT ERROR' : 'NOT ALLOWED'); if (q[1]) f.flap = q[1]; if (q[2]) f.ths = q[2] + q[3]; return done(f); }),
      row([lb('TRANS ALT'), lr('FLEX TO TEMP')], [lf(String(f.ta), 'c'), rt(f.flex ? f.flex + '\u00b0' : '[ ]\u00b0', 'c')], () => num(f, f.sp, /^\d{4,5}$/, 1000, 18000, v => { f.ta = v; }), () => num(f, f.sp, /^\d{2}$/, 20, 75, v => { f.flex = v; })),
      row([lb('THR RED/ACC'), lr('ENG OUT ACC')], [lf(f.thr + '/' + f.thr, 'c', 1), rt(String(f.eo), 'c', 1)]),
      row([], [rt(f.toChk ? 'CONFIRM TO DATA*' : 'NEXT PHASE>', f.toChk ? 'a' : 'w')], null, () => { if (f.toChk) { f.toChk = false; drop2(f, 'CHECK TAKEOFF DATA'); f.n++; return true; } return goP(f, 'APPR'); }) ] };
  },
  APPR(f) {
    const r = pred(f, f.act), lw = r && r.ok ? r.lw : 0, vls = lw ? Math.round(16.3 * Math.sqrt(lw) + (f.ldg === '3' ? 5 : 0)) : 0;
    return { t: 'APPR', rows: [row([lb('QNH'), lr('FINAL')], [lf(f.qnh ? String(f.qnh) : boxes('####'), f.qnh ? 'c' : 'a'), rt(f.act && f.act.app || '-----', 'g')], () => num(f, f.sp, /^\d{3,4}$/, 940, 1060, v => { f.qnh = v; })), row([lb('TEMP')], [lf(f.tdest === null ? boxes('##') : f.tdest + '\u00b0', f.tdest === null ? 'a' : 'c')], () => num(f, f.sp, /^[+-]?\d{1,2}$/, -40, 55, v => { f.tdest = v; })), row([lb('MAG WIND')], [lf(f.wdest || boxes('###/##'), f.wdest ? 'c' : 'a')], () => { if (!/^\d{3}\/\d{1,2}$/.test(f.sp)) return say1(f, f.sp ? 'FORMAT ERROR' : 'NOT ALLOWED'); if (+f.sp.slice(0, 3) > 360) return say1(f, 'ENTRY OUT OF RANGE'); f.wdest = f.sp; return done(f); }),
      row([lb('TRANS FL'), lr('LDG CONF')], [lf('FL070', 'c'), rt('CONF3' + (f.ldg === '3' ? '' : '*'), 'c', f.ldg !== '3')], null, () => { f.ldg = '3'; f.n++; return true; }), row([lb('VAPP'), sg('VLS', 10, 'w', 1)], [lf(vls ? String(vls + 5) : '---', vls ? 'c' : 'w'), sg(vls ? String(vls) : '---', 10, vls ? 'g' : 'w'), rt('FULL' + (f.ldg === '3' ? '*' : ''), 'c', f.ldg === '3')], null, () => { f.ldg = 'FULL'; f.n++; return true; }), row([], [lf('<PREV PHASE')], ret(f, 'PERF'))] };
  },
  FUEL(f) {
    const r = pred(f, f.act), ok = r && r.ok; return { t: 'FUEL PRED', rows: [row([lb('AT'), sg('TIME', 10, 'w', 1), sg('EFOB', -1, 'w', 1)], [lf(f.to || '----', 'g'), sg(ok ? hhmm(r.eta) : '----', 10, ok ? 'g' : 'w'), rt(ok ? t1(r.efob) : '---.-', ok ? r.efob < r.min ? 'a' : 'g' : 'w')]), row([], [lf(f.altn || '----', 'g'), sg(ok && f.altn ? hhmm(r.eta + 8 + r.ad / 5.5) : '----', 10, ok ? 'g' : 'w'), rt(ok && f.altn ? t1(r.efob - r.af) : '---.-', ok ? 'g' : 'w')]), row([lb('RTE RSV/%'), lr('GW/   CG')], [lf(ok ? t1(r.rsv) + '/' + t1(f.rsv) : '---.-', 'c'), rt(ok ? t1(f.air ? f.zfw + f.air.fob : r.tow) + '/' + t1(f.cg) : '---.-/--.-', 'g')]), row([lb('ALTN'), lr('FOB')], [lf(ok ? t1(r.af) : '---.-', 'c'), rt(ok ? t1(f.air ? f.air.fob : f.block) + '/FF+FQ' : '---.-', 'c')]), row([lb('FINAL/TIME')], [lf(t1(f.fin) + '/0030', 'c')]), row([lb('MIN DEST FOB'), lr('EXTRA')], [lf(ok ? t1(r.min) : '---.-', 'c'), rt(ok ? t1(f.air ? r.efob - r.min - r.rsv : r.extra) : '---.-', 'g')])] };
  },
  PROG(f) {
    const r = pred(f, f.act), g = r && r.ok ? f.air ? f.zfw + f.air.fob : r.tow : 0, o = f.air || APT.LSZH, w = f.pto;
    return { t: (f.air ? 'CRZ ' : '') + (f.flt || 'PROG'), rows: [row([lb('CRZ'), sg('OPT', 10, 'w', 1), lr('REC MAX')], [lf(f.crz ? 'FL' + p2(f.crz, 3) : '-----', 'c'), sg(g ? 'FL' + OPT_FL(g) : '-----', 9, 'g'), rt(g ? 'FL' + MAX_FL(g) : '-----', 'm')]), row(), row(), row([lb('BRG /DIST')], [lf(w ? p2(brg(o, w), 3) + '\u00b0/' + t1(nmOf(o, w)) : '---\u00b0/----.-', w ? 'g' : 'w'), sg('TO', 14, 'w'), rt(w ? w.id : '[     ]', 'c')], null, () => { if (!f.sp || isClr(f)) { f.pto = ''; return done(f); } return resolve(f, f.sp, o, q => { f.pto = q; f.page = 'PROG'; return done(f); }); }), row([lb('PREDICTIVE')], [lf('<GPS'), rt('GPS PRIMARY', 'g')]), row([sg('REQUIRED', 0, 'w', 1), sg('ACCUR', 9, 'w', 1), sg('ESTIMATED', -1, 'w', 1)], [lf(f.air ? '2.0NM' : '1.0NM', 'c'), sg('HIGH', 10, 'g'), rt('0.05NM', 'g')])] };
  },
  RADNAV(f) { const p = f.act, v = p ? p.L.filter(e => isW(e) && FEUER[e.id]) : [], a = v[0], b = v[1], fr = e => { const q = vor(e.id).find(x => near(x, e)); return q ? (q.f / 1000).toFixed(2) : '---.--'; }, k = p && p.L[p.L.length - 1].id; return { t: 'RADIO NAV', rows: [row([lb('VOR1/FREQ'), lr('FREQ/VOR2')], [lf(a ? a.id + '/' + fr(a) : '[ ]/[  . ]', 'c', 1), rt(b ? fr(b) + '/' + b.id : '[  . ]/[ ]', 'c', 1)], () => say1(f, 'NOT ALLOWED'), () => say1(f, 'NOT ALLOWED')), row([lb('CRS'), lr('CRS')], [lf('[  ]', 'c'), rt('[  ]', 'c')]), row([lb('LS')], [lf(p && p.app ? 'LS FOR ' + k : '[  ]/[  . ]', 'c', 1)]), row(), row([lb('ADF1/FREQ'), lr('FREQ/ADF2')], [lf('[ ]/[  . ]', 'c'), rt('[  . ]/[ ]', 'c')]), row()] }; },
  SEC(f) { return { t: 'SEC INDEX', rows: [row([], [lf('\u2190COPY ACTIVE', 'c')], () => { if (!f.act) return say1(f, 'NOT ALLOWED'); f.sec = cl(f.act); f.n++; return true; }), row([], [lf('<SEC F-PLN', f.sec ? 'w' : 'g')], () => { if (!f.sec) return say1(f, 'NOT ALLOWED'); f.which = 'sec'; return goP(f, 'FPLN'); }), row([], f.sec ? [lf('\u2190DELETE SEC', 'c')] : [], () => { f.sec = null; f.n++; return true; }), row([], f.sec ? [lf('*ACTIVATE SEC', 'a')] : [], () => { if (!f.sec) return say1(f, 'NOT ALLOWED'); rwChange(f, f.act && f.act.rwy, f.sec.rwy); if (f.air) { const i = f.sec.L.findIndex(e => isW(e) && f.act.L[1] && same(e, f.act.L[1])); if (i < 0) return say1(f, 'NOT ALLOWED'); const s = cl(f.sec); s.L = [f.act.L[0]].concat(s.L.slice(i)); f.act = s; } else f.act = cl(f.sec); f.to = f.act.to; f.tmp = null; f.which = 'act'; wtCheck(f); f.n++; return goP(f, 'FPLN'); }), row(), row()] }; },
  DIR(f) {
    const p = f.act, W = p ? p.L.slice(1).filter(e => isW(e) && e.k !== 'dest') : [], to = w => { const t = tmpy(f), i = t.L.findIndex((e, k) => k && isW(e) && same(e, w)), tp = { id: 'T-P', k: 'org', la: f.air.la, lo: f.air.lo, el: Math.round(f.air.h) }; t.L = i > 0 ? [tp].concat(t.L.slice(i)) : [tp, asW(w), DISC()].concat(t.L.slice(1)); if (i > 0) t.L[1].via = 'DIR'; else t.L[1].via = 'DIR'; tidy(t); f.which = 'act'; f.n++; return goP(f, 'FPLN'); };
    const rows = [row([lb('DIR TO')], [lf('*[     ]', 'c')], () => { if (!f.sp || isClr(f)) return say1(f, 'NOT ALLOWED'); if (!f.air) return say1(f, 'NOT ALLOWED'); return resolve(f, f.sp, f.air, q => { f.sp = ''; return to(q); }); })];
    for (let i = 0; i < 4; i++) { const e = W[f.scr + i]; rows.push(e ? row(i ? [] : [lb('F-PLN WPTS')], [lf('\u2190' + e.id, 'c')], () => f.air ? to(e) : say1(f, 'NOT ALLOWED')) : row()); } rows.push(row([], f.air ? [] : [md('ONLY IN FLIGHT', 'w', 1)])); return { t: 'DIR TO', ud: 1, rows };
  },
  MENU(f) { return { t: 'MCDU MENU', rows: [row([], [lf('<FMGC', 'g')], ret(f, 'INIT')), row([], [lf('<ATSU')], () => say1(f, 'NOT ALLOWED')), row([], [lf('<AIDS')], () => say1(f, 'NOT ALLOWED')), row([], [lf('<CFDS')], () => say1(f, 'NOT ALLOWED')), row(), row()] }; },
};
const dbc = f => { if (!DB[f.db].ok) say2(f, 'CHECK DATA BASE CYCLE'); };
const windS = f => { const p = f.act, W = p ? p.L.filter(isW) : [], h = headW(f.wind, W.length > 1 ? brg(W[0], W[W.length - 1]) : 210); return (h >= 0 ? 'HD' : 'TL') + p2(Math.abs(h), 3); };
function rowL(f, k) {                                                               // Zeilentaste links im Flugplan
  const p = planOf(f), e = p.L[k]; if (isClr(f)) { if (e.k === 'org' || e.k === 'dest' || f.air && k <= 1) return say1(f, 'NOT ALLOWED'); delAt(tmpy(f), k); return done(f); }
  if (f.sp === '\u0394') { if (e.k) return say1(f, 'NOT ALLOWED'); const t = tmpy(f).L[k]; t.ov = !t.ov; return done(f); }
  if (f.sp) { if (k === 0 || f.air && k === 1) return say1(f, 'NOT ALLOWED'); let r = k - 1; while (r > 0 && p.L[r].k === 'disc') r--; return resolve(f, f.sp, p.L[r], q => { insBefore(tmpy(f), k, asW(q)); f.page = 'FPLN'; f.scr = Math.max(0, k - 2); return done(f); }); }
  if (e.k === 'disc' || f.air && k === 0) return say1(f, 'NOT ALLOWED'); f.rev = k; const s = f.scr; goP(f, 'LAT'); f.back = s; return true;
}
function rowR(f, k) { const e = planOf(f).L[k]; if (e.k || f.sp && !/^\d{3}\/|^\/|^[+-]?(FL)?\d/.test(f.sp)) return say1(f, 'NOT ALLOWED'); f.rev = k; if (f.sp) { const s = f.sp, m = /^(\d{3})?(?:\/(.+))?$/.exec(s); if (!m) return say1(f, 'FORMAT ERROR'); goP(f, 'VERT'); if (m[1]) { f.sp = m[1]; if (!PAGES.VERT(f).rows[2].L()) return false; } if (m[2]) { f.rev = k; f.page = 'VERT'; f.sp = m[2]; if (!PAGES.VERT(f).rows[2].R()) return false; } return true; } return goP(f, 'VERT'); }

/* ---------- Tasten ---------- */
const PKEY = { DIR: 'DIR', PROG: 'PROG', PERF: 'PERF', INIT: 'INIT', DATA: 'DATA', 'F-PLN': 'FPLN', 'RAD NAV': 'RADNAV', 'FUEL PRED': 'FUEL', 'SEC F-PLN': 'SEC', 'MCDU MENU': 'MENU' };
const pageOf = f => (PAGES[f.page] || PAGES.DATA)(f);
function press(f, k) {
  if (/^[LR][1-6]$/.test(k)) { const pg = pageOf(f), r = pg.rows[+k[1] - 1], fn = r && r[k[0]]; if (f.msg && f.msg.k === 1) f.msg = null; if (!fn) { if (f.sp) say1(f, 'NOT ALLOWED'); return false; } const ok = fn(); nextMsg(f); return ok; }
  if (PKEY[k]) { if (k === 'DIR' && f.tmp) return say1(f, 'TEMPORARY F-PLN EXISTS'); f.which = 'act'; f.dup = null; f.aw = null; f.dp = null; if (k === 'INIT' && f.air) return say1(f, 'NOT ALLOWED'); return goP(f, PKEY[k]); }
  if (k === 'ATC COMM') return say1(f, 'NOT ALLOWED'); if (k === 'AIRPORT') { f.which = 'act'; goP(f, 'FPLN'); const p = planOf(f); if (p) f.scr = Math.max(0, p.L.length - 4); return true; }
  if (k === 'LEFT' || k === 'RIGHT') { if (f.page === 'INIT') { f.page = 'INITB'; return true; } if (f.page === 'INITB') { f.page = 'INIT'; return true; } return false; }
  if (k === 'UP' || k === 'DOWN') { const pg = pageOf(f); if (!pg.ud) return false; const mx = f.page === 'FPLN' ? (planOf(f) ? planOf(f).L.length - 1 : 0) : f.page === 'DUP' ? Math.max(0, f.dup.L.length - 5) : f.page === 'DIR' ? 12 : f.page === 'DEP' && !f.dp.st ? 2 : 0; f.scr = lim(f.scr + (k === 'UP' ? 1 : -1), 0, mx); return true; }   // Airbus: Pfeil nach oben schiebt den Text nach oben
  if (k === 'CLR') { if (f.msg) { if (f.msg.k === 2) f.q = f.q.filter(s => s !== f.msg.s); f.msg = null; nextMsg(f); return true; } f.sp = f.sp === 'CLR' ? '' : f.sp ? f.sp.slice(0, -1) : 'CLR'; return true; }
  if (k === 'OVFY') { if (!f.sp) f.sp = '\u0394'; return true; }
  const c = k === 'SP' ? ' ' : k === '+/-' ? (f.sp.endsWith('-') ? '+' : '-') : k; if (!/^[A-Z0-9./ +-]$/.test(c)) return false; if (f.msg && f.msg.k === 1) { f.msg = null; f.sp = ''; } if (f.msg) f.msg = null; if (f.sp === 'CLR' || f.sp === '\u0394') f.sp = ''; if (c === '+' && f.sp.endsWith('-')) f.sp = f.sp.slice(0, -1); if (f.sp.length < 22) f.sp += c; return true;
}
function nextMsg(f) { if (!f.msg && !f.sp && f.q.length) f.msg = { s: f.q[0], k: 2 }; }

/* ---------- Ablaufbefehle: «{INIT}LSZH/LEBL{R1}» · {@L:WIL} Zeile des Wegpunkts · {@D} erste Lücke · {#28} Eintrag einer Liste ---------- */
const parseS = s => { const o = []; s.replace(/\{([^}]+)\}|([\s\S])/g, (_, a, b) => { o.push(a || (b === ' ' ? 'SP' : b)); }); return o; };
// löst einen dynamischen Befehl in echte Tasten auf (oder null, wenn es den Eintrag nicht gibt)
function solve(f, k) {
  if (k === 'DEL') return Array((f.msg ? f.msg.k === 1 ? 1 + f.q.length : Math.max(1, f.q.length) : 0) + (f.sp === 'CLR' ? 0 : f.sp.length + 1)).fill('CLR');   // Meldungen und Eingabe weg, dann «CLR» zum Löschen bereit
  if (k === '~') return f.tmp ? ['F-PLN', 'L6'] : [];                             // vorläufigen Plan verwerfen, falls es einen gibt
  if (k[0] === '@') { const p = planOf(f); if (!p || f.page !== 'FPLN') return null; const id = k.slice(3), i = k[1] === 'D' ? p.L.findIndex(e => e.k === 'disc') : p.L.findIndex(e => e.id === id || e.k === 'org' && id === 'ORG' || e.k === 'dest' && id === 'DEST'); if (i < 0) return null; const o = []; let s = f.scr; while (i < s) { o.push('DOWN'); s--; } while (i > s + 4) { o.push('UP'); s++; } o.push((k[1] === 'R' ? 'R' : 'L') + (i - s + 1)); return o; }
  if (k[0] === '#') { const t = k.slice(1); for (let n = 0; n < 8; n++) { const g = Object.assign({}, f, { scr: f.scr + n, dp: f.dp && Object.assign({}, f.dp) }), pg = pageOf(g); for (let i = 0; i < 5; i++) if (pg.rows[i].L && pg.rows[i].b.some(x => x.x === 0 && x.s.slice(1) === t)) return [...Array(n).fill('UP'), 'L' + (i + 1)]; if (!pg.ud) break; } return null; }
  return [k];
}
function runS(f, s) { for (const k of parseS(s)) { const q = solve(f, k); if (!q) return false; q.forEach(x => press(f, x)); } return true; }

/* ---------- Der Flugdurchführungsplan (OFP) des Beispielflugs ---------- */
const OFP = { flt: 'RDY321', from: 'LSZH', to: 'LEBL', altn: 'LFMP', ci: 30, crz: 340, temp: -52, wind: [250, 35], rwy: '28', sid: 'WIL1W', app: 'ILS24R', star: 'BGR1R', zfw: 71.4, cg: 28.5, block: 6.8, v1: 143, vr: 146, v2: 150, flap: '1', flex: 55 };
const TASK = [
  ['db', 'Database valid', 'DATA', '{DATA}{L4}{L3}'], ['from', 'FROM/TO and alternate', 'INIT', '{INIT}LSZH/LEBL{R1}LFMP{L2}{R3}'], ['num', 'Flight number, cost index, level', 'INIT', '{INIT}RDY321{L3}30{L5}340/-52{L6}{R5}250/35{L1}{L6}'],
  ['dep', 'Runway and SID', 'F-PLN', '{F-PLN}{@L:ORG}{L1}{#28}{#WIL1W}{R6}{R6}'], ['rte', 'Route', 'F-PLN', '{F-PLN}{@L:WIL}{R5}Z55{L1}MTL{R1}T78{L2}BGR{R2}{R6}{R6}'], ['arr', 'STAR and approach', 'F-PLN', '{F-PLN}{@L:DEST}{R1}{#ILS24R}{#BGR1R}{R6}{R6}'],
  ['disc', 'No discontinuity', 'F-PLN', ''], ['wt', 'ZFW and block fuel', 'INIT B', '{INIT}{RIGHT}71.4/28.5{R1}6.8{R2}'], ['to', 'Take-off data', 'PERF', '{PERF}143{L1}146{L2}150{L3}1/UP0.3{R3}55{R4}'],
];
const taskS = k => TASK.find(t => t[0] === k)[3], FULL = TASK.map(t => t[3]).join('');
function refF() { const f = newF(); runS(f, FULL); return f; }
const REF = refF(); { const r = pred(REF, REF.act); Object.assign(OFP, { D: r.D, trip: r.trip, time: r.time, efob: r.efob, tow: r.tow, lw: r.lw, gd: FS(r.tow).o, seq: REF.act.L.map(e => ({ id: e.id, la: e.la, lo: e.lo, k: e.k, trk: e.trk, leg: e.leg, sec: e.sec })) }); }
// Vergleich mit dem Plan: [Schlüssel, Name, Soll, Ist, stimmt, Seite]
function compare(f) {
  const p = f.act, r = p ? pred(f, p) : null, o = [], add = (k, n, a, b, ok, pg) => o.push({ k, n, a: String(a), b: String(b), ok: !!ok, pg }), rt_ = L => L.filter(e => isW(e) && !e.k && !TERM[e.id]), ids = p ? rt_(p.L).filter(e => e.sec !== 'star' || e.id === 'BGR') : [], ref = rt_(OFP.seq).filter(e => e.sec !== 'star' || e.id === 'BGR'), oks = p && ids.length === ref.length && ids.every((e, i) => same(e, ref[i]));
  add('db', 'Database', DB[1].a + '-' + DB[1].b, DB[f.db].a + '-' + DB[f.db].b, DB[f.db].ok, 'DATA'); add('from', 'From / to', 'LSZH/LEBL', f.from ? f.from + '/' + f.to : '–', f.from === 'LSZH' && f.to === 'LEBL', 'INIT'); add('altn', 'Alternate', OFP.altn, f.altn || '–', f.altn === OFP.altn, 'INIT'); add('flt', 'Flight number', OFP.flt, f.flt || '–', f.flt === OFP.flt, 'INIT'); add('ci', 'Cost index', OFP.ci, f.ci === null ? '–' : f.ci, f.ci === OFP.ci, 'INIT'); add('crz', 'Cruise level', 'FL340', f.crz ? 'FL' + f.crz : '–', f.crz === 340, 'INIT'); add('wind', 'Cruise wind', '250/35', f.wind ? p2(f.wind[0], 3) + '/' + f.wind[1] : '–', f.wind && f.wind[0] === 250 && f.wind[1] === 35, 'WIND');
  add('dep', 'Departure', '28 WIL1W', p && p.rwy ? p.rwy + ' ' + (p.sid || 'no SID') : '–', p && p.rwy === '28' && p.sid === 'WIL1W', 'F-PLN'); add('rte', 'Waypoints', ref.map(e => e.id).join(' '), ids.map(e => e.id).join(' ') || '–', oks, 'F-PLN'); add('arr', 'Arrival', 'BGR1R ILS24R', p && p.app ? (p.star || 'no STAR') + ' ' + p.app : '–', p && p.app === 'ILS24R' && p.star === 'BGR1R', 'F-PLN'); const nd = p ? p.L.filter(e => e.k === 'disc').length : 1; add('disc', 'Discontinuities', 'none', p ? nd || 'none' : '–', p && !nd, 'F-PLN');
  add('dist', 'Distance', Math.round(OFP.D) + ' NM', r ? Math.round(r.D) + ' NM' : '–', r && Math.abs(r.D - OFP.D) < 3, 'F-PLN'); add('zfw', 'ZFW', t1(OFP.zfw) + ' t', f.zfw ? t1(f.zfw) + ' t' : '–', f.zfw === OFP.zfw, 'INIT B'); add('block', 'Block fuel', t1(OFP.block) + ' t', f.block ? t1(f.block) + ' t' : '–', f.block === OFP.block, 'INIT B'); add('v', 'V1 / VR / V2', '143/146/150', f.v1 || f.vr || f.v2 ? (f.v1 || '–') + '/' + (f.vr || '–') + '/' + (f.v2 || '–') : '–', f.v1 === 143 && f.vr === 146 && f.v2 === 150 && !f.toChk, 'PERF'); return o;
}
const taskOk = (f, k, C) => { C = C || compare(f); const g = x => C.find(q => q.k === x).ok; return { db: () => g('db'), from: () => g('from') && g('altn') && f.irs, num: () => g('flt') && g('ci') && g('crz') && g('wind'), dep: () => g('dep'), rte: () => g('rte'), arr: () => g('arr'), disc: () => g('disc') && g('from') && g('rte'), wt: () => g('zfw') && g('block'), to: () => g('v') && f.flap === '1' && f.flex === 55 }[k](); };
