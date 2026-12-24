// Rechenkern: ein Flug nach Zürich mit Warteschleife (Weg und Fix erfunden, Flughäfen echt) und Avianca 52 am 25.1.1990 nach JFK.
// Treibstoff wird überall in Minuten gerechnet (Lehrwert: gleicher Verbrauch in jeder Phase). Für jeden Platz: Was bleibt bei der Landung, wenn wir
// jetzt dorthin fliegen? Daraus der Zustand: normal, festgelegt, MINIMUM FUEL, MAYDAY FUEL. Dazu der Trainer. Ohne Browser prüfbar: ../pruefen.js
// Zeit in Minuten. Lage in km, x nach Osten, z nach Süden.
const FRF = 30;                    // Endreserve: 30 Minuten (Turbine, 1500 ft über Platz)
const TIGHT = 12;                  // Lehrwert: weniger Spielraum als das heisst «jede Änderung kann die Reserve kosten»
const _c = (v, a, b) => Math.max(a, Math.min(b, v)), _l = (a, b, u) => a + (b - a) * u, _w = a => ((a + 180) % 360 + 360) % 360 - 180;
const NM = 1.852, dNm = (a, b) => Math.hypot(a.x - b.x, a.z - b.z) / NM, brg = (a, b) => (Math.atan2(b.x - a.x, -(b.z - a.z)) * 180 / Math.PI + 360) % 360;
const alp = (la, lo) => ({ x: (lo - 8.5) * 76.63, z: -(la - 46.5) * 111.2 }), ny = (la, lo) => ({ x: (lo + 73.78) * 84.5, z: -(la - 40.64) * 111.2 });

/* ---------- Wege: geglättete Linie mit Längentabelle ---------- */
function curve(P) {   // P: [[x, z, ft] …] → Catmull-Rom (zentripetal), dicht abgetastet
  const o = [], n = P.length, g = i => i < 0 ? P[0].map((v, k) => 2 * v - P[1][k]) : i >= n ? P[n - 1].map((v, k) => 2 * v - P[n - 2][k]) : P[i];
  for (let i = 0; i < n - 1; i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), L = (p, q) => Math.max(1e-3, Math.sqrt(Math.hypot(p[0] - q[0], p[1] - q[1]))), t1 = L(a, b), t2 = t1 + L(b, c), t3 = t2 + L(c, d);
    for (let s = 0; s < 24; s++) { const t = t1 + (t2 - t1) * s / 24, m = (p, q, u, v) => p.map((w, k) => (w * (v - t) + q[k] * (t - u)) / (v - u)), A = m(a, b, 0, t1), B = m(b, c, t1, t2), C = m(c, d, t2, t3), D = m(A, B, 0, t2), E = m(B, C, t1, t3), F = m(D, E, t1, t2); F[2] = _l(b[2], c[2], s / 24); o.push(F); }
  }
  o.push(P[n - 1].slice()); const cum = [0]; for (let i = 1; i < o.length; i++) cum.push(cum[i - 1] + Math.hypot(o[i][0] - o[i - 1][0], o[i][1] - o[i - 1][1])); return { p: o, cum, L: cum[cum.length - 1] };
}
function along(c, u) { const s = _c(u, 0, 1) * c.L; let a = 0, b = c.cum.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (c.cum[m] <= s) a = m; else b = m; } const f = (s - c.cum[a]) / Math.max(1e-9, c.cum[b] - c.cum[a]), p = c.p[a], q = c.p[b]; return { x: _l(p[0], q[0], f), z: _l(p[1], q[1], f), ft: _l(p[2], q[2], f) }; }
// Rennbahn: rechts herum, kommt mit Kurs crs über das Fix; u 0..1 ist eine Runde ab dem Fix. leg und r in NM
function track(f, crs, leg, r, u) {
  const h = Math.PI * r, tot = 2 * h + 2 * leg, d = (u % 1 + 1) % 1 * tot, c = crs * Math.PI / 180, F = [Math.sin(c), -Math.cos(c)], R = [Math.cos(c), Math.sin(c)]; let a, b;
  if (d < h) { a = Math.sin(d / r) * r; b = (1 - Math.cos(d / r)) * r; } else if (d < h + leg) { a = h - d; b = 2 * r; } else if (d < 2 * h + leg) { const q = (d - h - leg) / r; a = -leg - Math.sin(q) * r; b = r * (1 + Math.cos(q)); } else { a = -leg + d - 2 * h - leg; b = 0; }
  return { x: f.x + (F[0] * a + R[0] * b) * NM, z: f.z + (F[1] * a + R[1] * b) * NM };
}

/* ---------- Welt A: Zürich ---------- */
const KG = 40, SPA = 4, FIXA = 7;   // kg je Minute; NM je Minute und feste Minuten für den Anflug (Lehrwerte)
const PA = { ZRH: Object.assign(alp(47.4825, 8.536), { n: 'Zurich' }), BSL: Object.assign(alp(47.59, 7.529), { n: 'Basel' }), MXP: Object.assign(alp(45.63, 8.723), { n: 'Milan' }) }, FIX = { x: 50, z: -75, n: 'NORIX' }, INB = { x: 118, z: -12 };
const needA = (p, k) => dNm(p, PA[k]) / SPA + FIXA, T0 = {}; for (const k in PA) T0[k] = needA(FIX, k);
const HLEG = 4, HR = 1.273, HFT = 13000, LAP = (2 * HLEG + 2 * Math.PI * HR) / SPA, HCRS = brg(INB, FIX), TIN = dNm(INB, FIX) / 6;
const aRT = 137 * Math.PI / 180, aO = [-Math.sin(aRT), Math.cos(aRT)], aN = [Math.cos(aRT), Math.sin(aRT)].map(v => -v), rw = (u, v, ft) => [PA.ZRH.x + (aO[0] * u - aN[0] * v) * NM, PA.ZRH.z + (aO[1] * u - aN[1] * v) * NM, ft];
// Seite v > 0 liegt nordöstlich der Piste 14
if (rw(0, 5, 0)[0] < PA.ZRH.x) { aN[0] *= -1; aN[1] *= -1; }
const appA = e => { const d = e * 1.6; return curve([[FIX.x, FIX.z, HFT], rw(-9, 9, 9500), rw(2, 6.5, 6500), rw(9 + d, 6, 5000), rw(11.8 + d, 3.2, 4800), rw(11 + d, 0.4, 4700), rw(9.2 + d * 0.8, 0, 4300), rw(4, 0, 2720), rw(0, 0, 1450)]); };
const gaA = () => curve([rw(0, 0, 1450), rw(-4, 0, 3500), rw(-7, 1.5, 5000), rw(-7, 5, 5500), rw(-3, 6.5, 5500), rw(8, 6.2, 5000), rw(11, 3.2, 4800), rw(10.4, 0.4, 4500), rw(8.6, 0, 4150), rw(4, 0, 2720), rw(0, 0, 1450)]);
const goA = (p, k, crs) => { const q = PA[k], d = dNm(p, q), a = crs * Math.PI / 180, u = [(q.x - p.x) / d / NM, (q.z - p.z) / d / NM], top = k === 'MXP' ? 18000 : 11000, el = k === 'MXP' ? 770 : 890; return curve([[p.x, p.z, p.ft], [p.x + Math.sin(a) * 5, p.z - Math.cos(a) * 5, Math.max(p.ft, 3000)], [_l(p.x, q.x, 0.3), _l(p.z, q.z, 0.3), top], [_l(p.x, q.x, 0.62), _l(p.z, q.z, 0.62), top], [q.x - u[0] * 18, q.z - u[1] * 18, 4200], [q.x, q.z, el]]); };
const DEFP = { fob: 65, hold: 12, to: 'ZRH', ext: 0, ga: false, after: 'ZRH', shut: '', shutAt: 0 };
const EXTAT = 6, GAT = 12;            // Minuten nach dem Verlassen der Schleife, zu denen die Pistenänderung kommt; Dauer der zweiten Runde
// fob: Minuten Treibstoff über dem Fix; hold: Warten; to: Ziel danach; ext: spätere Pistenänderung (Minuten); ga: Durchstarten, dann after; shut: Plätze, die zur Minute shutAt schliessen
function planA(o) {
  o = Object.assign({}, DEFP, o); const L = [], add = q => { q.b = L.length ? L[L.length - 1].e : -TIN; q.e = q.b + q.T; L.push(q); return q; };
  add({ k: 'in', T: TIN, c: curve([[INB.x, INB.z, 19000], [FIX.x, FIX.z, HFT]]) });
  if (o.hold > 0) add({ k: 'hold', T: o.hold, n: Math.max(1, Math.round(o.hold / LAP)), s: Math.min(1, o.hold / LAP) });
  const t1 = L[L.length - 1].e; let land;
  if (o.to === 'ZRH') {
    const a = add({ k: 'app', to: 'ZRH', T: T0.ZRH + o.ext, c: appA(o.ext), see: o.ext ? t1 + EXTAT : 0, ext: o.ext });
    if (o.ga) { const p = Object.assign({ ft: 1450 }, PA.ZRH); if (o.after === 'ZRH') add({ k: 'app', to: 'ZRH', T: GAT, c: gaA(), again: 1 }); else add({ k: 'div', to: o.after, T: needA(p, o.after), c: goA(p, o.after, 137), again: 1 }); }
  } else add({ k: 'div', to: o.to, T: T0[o.to], c: goA({ x: FIX.x, z: FIX.z, ft: HFT }, o.to, HCRS) });
  land = L[L.length - 1].e;
  const P = { w: 'A', o, L, t0: -TIN, land, t1: land + 0.8, hold1: t1, to: L[L.length - 1].to, ports: Object.keys(PA).map(k => Object.assign({ k }, PA[k])), unit: 'kg', per: KG, res: 1200, frf: FRF };
  P.fobAt = t => o.fob - Math.min(t, land); const tga = o.ga && o.to === 'ZRH' && o.after !== 'ZRH' ? L.find(q => q.k === 'app').e : null;   // Durchstarten, weil die Piste blockiert ist
  P.shut = (k, t) => o.shut.split(',').includes(k) && t >= o.shutAt || k === 'ZRH' && tga !== null && t >= tga;
  P.pos = t => { t = _c(t, P.t0, land); const q = L.find(l => t < l.e) || L[L.length - 1], u = (t - q.b) / q.T; if (q.k === 'hold') return Object.assign(track(FIX, HCRS, HLEG * q.s, HR * q.s, u * q.n), { ft: HFT, q }); return Object.assign(along(q.c, q.k === 'in' ? u : u * (1.28 - 0.28 * u)), { q }); };
  P.need = (k, t) => {
    if (t >= land) return k === P.to ? 0 : needA(PA[P.to], k); const p = P.pos(t), q = p.q;
    if (q.k === 'in') return -t + T0[k]; if (q.k === 'hold') return T0[k]; if (q.to === k) return q.e - t - (q.ext && t < q.see ? q.ext : 0); return needA(p, k);
  };
  return P;
}

/* ---------- Welt N: Avianca 52. Zeiten in Minuten nach 19:00 Ortszeit (NTSB AAR-91/04), Wege zwischen den Punkten von Hand ---------- */
const LBM = 17000 / (152.65 - 42), SPN = 5, FIXN = 10;  // 17,000 lb um 19:42 und leere Tanks um 21:32:39 ergeben rund 9,220 lb je Stunde
const PN = { JFK: Object.assign(ny(40.645, -73.755), { n: 'JFK' }), BOS: Object.assign(ny(42.364, -71.005), { n: 'Boston' }) }, DRY = 152.65, CRASH = 154, T17 = 42;
const fobN = t => Math.max(0, 17000 / LBM - (t - T17)), COVE = ny(40.880, -73.495);
const ORF = ny(36.892, -76.2), BOT = ny(39.3, -74.25), CAM = ny(40.017, -73.861), hm = (h, m, s) => (h - 19) * 60 + m + (s || 0) / 60;
const jk = (u, v, ft) => { const a = 31 * Math.PI / 180, p = PN.JFK; return [p.x + (Math.sin(a) * u + Math.cos(a) * v) * NM, p.z + (-Math.cos(a) * u + Math.sin(a) * v) * NM, ft]; };   // u: NM auf dem Anflug zur Piste 22L, v: nach Südosten
const nl = (la, lo, ft) => { const p = ny(la, lo); return [p.x, p.z, ft]; }, atP = (p, ft) => [p.x, p.z, ft];
const FN = [
  { k: 'fly', b: -8, e: 4, P: [[ORF.x - 40, ORF.z + 120, 37000], atP(ORF, 37000)] },
  { k: 'hold', b: 4, e: 23, f: ORF, crs: 18, ft: [37000, 37000], n: 3, leg: 10, r: 4, at: 'Norfolk' },
  { k: 'fly', b: 23, e: 43, P: [atP(ORF, 37000), nl(38.0, -75.2, 33000), atP(BOT, 19000)] },
  { k: 'hold', b: 43, e: 72, f: BOT, crs: 30, ft: [19000, 19000], n: 5, leg: 8, r: 3, at: 'BOTON' },
  { k: 'fly', b: 72, e: 78, P: [atP(BOT, 19000), atP(CAM, 14000)] },
  { k: 'hold', b: 78, e: 107, f: CAM, crs: 27, ft: [14000, 11000], n: 6, leg: 6, r: 2.2, at: 'CAMRN' },
  { k: 'fly', b: 107, e: 114.67, P: [atP(CAM, 11000), nl(40.27, -73.69, 11000), nl(40.44, -73.575, 11000)] },
  { k: 'fly', b: 114.67, e: 118, P: [nl(40.44, -73.575, 11000), nl(40.49, -73.51, 10000), nl(40.45, -73.45, 9500), nl(40.40, -73.50, 9000), nl(40.44, -73.575, 9000)] },
  { k: 'fly', b: 118, e: 135.32, P: [nl(40.44, -73.575, 9000), nl(40.52, -73.5, 8000), nl(40.62, -73.28, 5000), nl(40.80, -73.12, 3000), nl(40.97, -73.16, 3000), jk(22, 3, 2200), jk(18, 0, 2000)] },
  { k: 'fly', b: 135.32, e: 143.47, P: [jk(18, 0, 2000), jk(10, 0, 2000), jk(6, 0, 1900), jk(3.2, 0, 1000), jk(1.3, 0, 200)] },
  { k: 'fly', b: 143.47, e: 146.5, P: [jk(1.3, 0, 200), jk(0, 0.3, 900), nl(40.61, -73.755, 2000), nl(40.565, -73.73, 2500)] },
  { k: 'fly', b: 146.5, e: 152.1, P: [nl(40.565, -73.73, 2500), nl(40.57, -73.68, 3000), nl(40.62, -73.58, 3000), nl(40.685, -73.48, 3000), nl(40.74, -73.43, 3000), nl(40.795, -73.43, 3000)] },
  { k: 'fly', b: 152.1, e: 154, P: [nl(40.795, -73.43, 3000), nl(40.85, -73.463, 1800), [COVE.x, COVE.z, 230]] },
]; FN.forEach(q => { q.T = q.e - q.b; if (q.P) q.c = curve(q.P); });
const PLN = (() => {
  const P = { w: 'N', t0: -8, land: CRASH, t1: CRASH + 4, L: FN, ports: Object.keys(PN).map(k => Object.assign({ k }, PN[k])), unit: 'lb', per: LBM, to: 'JFK', frf: FRF, fobAt: fobN, shut: () => false, o: {} };
  P.pos = t => { t = _c(t, P.t0, CRASH); const q = FN.find(l => t < l.e) || FN[FN.length - 1], u = (t - q.b) / q.T; return q.k === 'hold' ? Object.assign(track(q.f, q.crs, q.leg, q.r, u * q.n), { ft: _l(q.ft[0], q.ft[1], _c((u - 0.35) / 0.4, 0, 1)), q }) : Object.assign(along(q.c, u), { q }); };
  P.need = (k, t) => { const p = P.pos(t); return dNm(p.q.k === 'hold' ? p.q.f : p, PN[k]) / SPN + FIXN; }; return P;
})();

/* ---------- Gemeinsam: Lage mit Kurs, Landetreibstoff je Platz, Zustand ---------- */
function stateAt(P, t) {
  const p = P.pos(t), h = 0.02, a = P.pos(Math.max(P.t0, Math.min(t, P.land) - h)), b = P.pos(Math.min(P.land, Math.max(t, P.t0) + h)), hd = brg(a, b), a2 = P.pos(Math.max(P.t0, Math.min(t, P.land - h) - 5 * h)), hd2 = brg(a2, a);
  const v = Math.min(2 * h, P.land - P.t0), kt = dNm(a, b) / v * 60, tr = _w(hd - hd2), fob = P.fobAt(t);
  const R = P.ports.map(q => { const shut = P.shut(q.k, t), need = P.need(q.k, t), left = fob - need; return { k: q.k, n: q.n, x: q.x, z: q.z, shut, need, left, ok: !shut && left >= P.frf - 1e-6 }; });
  return Object.assign({ x: p.x, z: p.z, ft: p.ft, hdg: hd, bank: _c(tr * 3, -25, 25), kt, vs: (b.ft - a.ft) / v, q: p.q, fob, R, done: t >= P.land }, judge(R, P.frf));
}
// Regel: genau ein Platz bleibt → festgelegt; ist auch der Spielraum klein → MINIMUM FUEL; kein Platz mehr mit der Endreserve → MAYDAY FUEL
function judge(R, frf) { const ok = R.filter(r => r.ok), m = ok.length ? Math.max(...ok.map(r => r.left)) - frf : 0; return { st: ok.length > 1 ? 'normal' : !ok.length ? 'may' : m > TIGHT ? 'commit' : 'min', marg: m, n: ok.length }; }
// Erster Zeitpunkt, zu dem der Zustand erreicht ist (dann nicht mehr verlassen bis zur Landung oder nur kurz)
function when(P, st, from) { const rank = { normal: 0, commit: 1, min: 2, may: 3 }; for (let t = from === undefined ? P.t0 : from; t < P.land; t += 0.05) if (rank[stateAt(P, t).st] >= rank[st]) return t; return null; }
const memoP = {}; function getPlanA(o) { const k = Object.keys(DEFP).map(q => o[q]).join('|'); return memoP[k] || (memoP[k] = planA(o)); }

/* ---------- Trainer: du wartest über dem Fix, Meldungen kommen, du entscheidest ---------- */
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const NAMES = { ZRH: 'Zurich', BSL: 'Basel', MXP: 'Milan' };
function newGame(seed) { const r = rng(seed * 7919 + 13); for (let i = 0; i < 4; i++) r(); const g = { r, t: 0, fob: 60 + Math.round(r() * 12), D: 6 + Math.round(r() * 6), shut: [], said: '', n: 0, right: 0, log: [], done: null, msg: '' }; g.start = g.fob; g.msg = `You are over NORIX. Zurich says: expect to leave the hold in ${g.D} minutes.`; return g; }
const left = (g, k, d) => g.fob - (d || 0) - T0[k];
// Was ist jetzt richtig? Ausweichplätze mit Endreserve (sofort losfliegen) und Zürich nach der angesagten Verspätung
function best(g) {
  const A = ['BSL', 'MXP'].filter(k => !g.shut.includes(k) && left(g, k) >= FRF), Z = left(g, 'ZRH', g.D) >= FRF;
  if (g.said === 'may') return { a: ['hold'], A, Z }; if (A.length) return Z ? { a: ['hold'], A, Z } : { a: A, A, Z }; if (!Z) return { a: ['may'], A, Z }; return { a: g.said === 'min' ? ['hold'] : ['min'], A, Z };
}
function why(g, b, x) {
  const kg = m => (Math.round(m * KG / 10) * 10).toLocaleString('en-US') + ' kg', z = kg(left(g, 'ZRH', g.D)), al = b.A.map(k => `${NAMES[k]} ${kg(left(g, k))}`).join(', ');
  const f = `Landing fuel in Zurich after the delay: <b>${z}</b>. ` + (al ? `Alternates if you leave now: ${al}. ` : 'No alternate is left with 1,200 kg. ');
  if (b.a[0] === 'hold' && b.A.length) return f + 'You still have two ways out, so you may wait. Nothing has to be said yet.';
  if (b.a[0] === 'hold') return f + 'You have said MINIMUM FUEL and Zurich still works. Keep checking.';
  if (b.a[0] === 'min') return f + 'Only Zurich is left and there is no room for more delay: MINIMUM FUEL.';
  if (b.a[0] === 'may') return f + 'No airport can be reached with the reserve: MAYDAY MAYDAY MAYDAY FUEL.';
  return f + 'If you wait, you will use the reserve. Go while an alternate still works.';
}
function choose(g, x) {   // x: hold | min | may | BSL | MXP
  const b = best(g), ok = b.a.includes(x), txt = why(g, b, x); g.n++; if (ok) g.right++; g.log.push({ t: g.t, x, ok, txt, best: b.a[0] });
  if (x === 'BSL' || x === 'MXP') { g.done = { to: x, fuel: left(g, x), how: 'div', shut: g.shut.includes(x) }; return { ok, txt }; }
  if (x === 'min' && g.said !== 'may') g.said = 'min'; if (x === 'may') { g.said = 'may'; g.done = { to: 'ZRH', fuel: left(g, 'ZRH'), how: 'may' }; return { ok, txt }; }
  gameNext(g); return { ok, txt };
}
function gameNext(g) {
  const r = g.r, w = Math.min(g.D, 4 + Math.round(r() * 3)); g.dt = w; g.t += w; g.fob -= w; g.D -= w;
  if (g.D <= 0 && (r() < (g.said ? 0.75 : 0.4) || g.t > 24)) { g.done = { to: 'ZRH', fuel: left(g, 'ZRH'), how: 'ok' }; g.msg = 'Zurich clears you for the approach.'; return; }
  const u = r(), open = ['BSL', 'MXP'].filter(k => !g.shut.includes(k));
  if (u < 0.22 && open.length) { const k = open[Math.floor(r() * open.length)]; g.shut.push(k); g.D = Math.max(3, g.D); g.msg = `${NAMES[k]} is closed. ${k === 'BSL' ? 'An aircraft is stuck on the runway.' : 'Fog has moved in.'} Zurich still says ${g.D} minutes.`; }
  else if (u < (g.said ? 0.42 : 0.72)) { const a = 3 + Math.round(r() * 5); g.D += a; g.msg = `${['The thunderstorm is moving slowly.', 'An aircraft ahead went around.', 'The runway is being inspected.'][Math.floor(r() * 3)]} The delay is now ${g.D} minutes.`; }
  else { g.D = Math.max(3, g.D); g.msg = `No change. Zurich expects you to leave in ${g.D} minutes.`; }
}
if (typeof module !== 'undefined') module.exports = { FRF, TIGHT, KG, LBM, T0, PA, PN, FIX, planA, getPlanA, PLN, stateAt, when, judge, newGame, best, choose, left, hm, fobN, DRY, DEFP, dNm, rng, FN };
