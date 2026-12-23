// Rechenkern: 18 Faustformeln, je mit Eingaben, Rechnung im Kopf, exakter Rechnung und einem Flug, der eine beliebige Zahl ausprobiert.
// Rosa fliegt die Zahl im Kopf, Grün die exakte; «miss» ist der Unterschied am Ende. Dazu die Fragen. Ohne Browser prüfbar: pruefen.js
// Lage in km: x nach Osten, z nach Süden, x = (Länge − 8.5) · KX, z = −(Breite − 46.5) · KZ. Höhen in ft über Meer, Wege in NM.
const FTM = 0.3048, NMK = 1.852, LON0 = 8.5, LAT0 = 46.5, KX = 76.63, KZ = 111.2, KT = 0.514444, G0 = 9.80665, FNM = 1852 / 0.3048;
const _cl = (v, a, b) => Math.max(a, Math.min(b, v)), _D = Math.PI / 180, _s = d => Math.sin(d * _D), _c = d => Math.cos(d * _D), _t3 = Math.tan(3 * _D);
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const ll = (lat, lon) => ({ x: (lon - LON0) * KX, z: -(lat - LAT0) * KZ });
const F0 = n => Math.round(n).toLocaleString('en-US'), rd = (v, q) => +(Math.round(v / q) * q).toFixed(4), N1 = (v, d) => String(+(+v).toFixed(d === undefined ? 1 : d));

/* ---------- Gelände ---------- */
const HG = (() => {
  const o = (typeof window !== 'undefined' ? window : globalThis).ALPEN, s = typeof atob === 'function' ? atob(o.b) : Buffer.from(o.b, 'base64').toString('latin1');
  const n = o.nx, m = o.nz, I = new Int32Array(n * m), H = new Float32Array(n * m); let k = 0;
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const c = j * n + i, p = i && j ? I[c - 1] + I[c - n] - I[c - n - 1] : i ? I[c - 1] : j ? I[c - n] : 0; let d = s.charCodeAt(k++);
    if (d === 127) { d = (s.charCodeAt(k) << 8 | s.charCodeAt(k + 1)) - 32768; k += 2; } else if (d > 127) d -= 256;
    I[c] = p + d; H[c] = I[c] * o.u;
  }
  return { H, nx: n, nz: m, x0: o.x0, z0: o.z0, d: o.d };
})();
function hM(x, z) {   // Meter über Meer
  const u = _cl((x - HG.x0) / HG.d, 0, HG.nx - 1.001), v = _cl((z - HG.z0) / HG.d, 0, HG.nz - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * HG.nx + i, H = HG.H;
  return (H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + HG.nx] * (1 - a) + H[k + HG.nx + 1] * a) * b;
}
const gFt = (x, z) => hM(x, z) / FTM;
const ahead = (p, h, d) => ({ x: p.x + _s(h) * d * NMK, z: p.z - _c(h) * d * NMK });

/* ---------- Atmosphäre ---------- */
const isa = ft => { const h = ft * FTM, T = h < 11000 ? 288.15 - 0.0065 * h : 216.65, p = h < 11000 ? 101325 * Math.pow(T / 288.15, 5.25588) : 22632.06 * Math.exp(-G0 * (h - 11000) / (287.053 * 216.65)); return { T, p, rho: p / (287.053 * T), a: Math.sqrt(1.4 * 287.053 * T) }; };
const casTas = (cas, ft) => { const A = isa(ft), qc = 101325 * (Math.pow(1 + 0.2 * Math.pow(cas * KT / 340.294, 2), 3.5) - 1); return Math.sqrt(5 * (Math.pow(qc / A.p + 1, 1 / 3.5) - 1)) * A.a / KT; };
const isaT = ft => 15 - 1.98 * ft / 1000;
const densAlt = (pa, t) => { const r = isa(pa).p / (287.053 * (t + 273.15)) / 1.225; return 288.15 / 0.0065 * (1 - Math.pow(r, 1 / 4.25588)) / FTM; };
const pAlt = q => 288.15 / 0.0065 * (1 - Math.pow(q / 1013.25, 0.190263)) / FTM;
const coldX = (H, el, t) => H * (15 - (t + 0.00198 * el)) / (273 + (t + 0.00198 * el) - 0.5 * 0.00198 * (H + el));   // Formel der ICAO (Doc 8168): Temperatur t am Platz, auf Meereshöhe gerechnet

/* ---------- Orte ---------- */
const THR = { ...ll(47.4493, 8.5542), ft: 1388 }, RWH = 335, ELEV = 1388;      // Zürich, Piste 34
const WEST = { x: -108, z: -38 }, TRK = 60, MITTE = { x: -34, z: -84 }, SAM = { x: ll(46.515, 9.845).x + 2, z: ll(46.515, 9.845).z - 1 };   // Westschweiz, Kurs 060; Mittelland; Oberengadin
const place = (p, h, along, right) => ahead(ahead(p, h, along), h + 90, right || 0);
const relTo = (p, h, q) => { const dx = (q.x - p.x) / NMK, dz = (q.z - p.z) / NMK; return { a: dx * _s(h) - dz * _c(h), r: dx * _c(h) + dz * _s(h) }; };   // längs und rechts (NM)
const crossAlt = (() => { let m = 0; for (let a = 0; a <= 122; a += 0.5) for (let r = -12; r <= 21; r += 1) { const p = place(WEST, TRK, a, r); m = Math.max(m, gFt(p.x, p.z)); } return Math.ceil((m + 1000) / 500) * 500; })();

/* ---------- Flugschritt: feste Zeitschritte, Kurs, Querlage und Wind ---------- */
const NS = 420;
// s: { x, z, h, hdg, v (TAS), bank, vs }, T in s, f(t, s) stellt vor jedem Schritt Steuerkurs, Querlage, Sinkrate und Fahrt ein
function run(s, T, f, wind) {
  s = { bank: 0, vs: 0, ...s }; const P = [], dt = T / NS, w = wind || { dir: 0, kt: 0 }; let hit = false;
  for (let i = 0; i <= NS; i++) {
    const t = i * dt; f(t, s, dt); P.push({ t, x: s.x, z: s.z, h: s.h, hdg: (s.hdg % 360 + 360) % 360, bank: s.bank, v: s.v });
    if (s.h < gFt(s.x, s.z) + 5 && i > 3 && s.vs < 0) { hit = true; break; }
    const om = G0 * Math.tan(s.bank * _D) / (s.v * KT) / _D, h = s.hdg + om * dt / 2, d = s.v * dt / 3600;
    const q = ahead(ahead(s, h, d), w.dir + 180, w.kt * dt / 3600); s.x = q.x; s.z = q.z; s.hdg += om * dt; s.h += s.vs * dt / 60;
  }
  P.hit = hit; return P;
}
const at = (P, t) => { const n = P.length - 1, f = _cl(t / (P[n].t || 1) * n, 0, n), i = Math.min(n - 1, Math.floor(f)), u = f - i, a = P[i], b = P[i + 1], m = k => a[k] + (b[k] - a[k]) * u; return { t, x: m('x'), z: m('z'), h: m('h'), hdg: a.hdg + (((b.hdg - a.hdg + 540) % 360) - 180) * u, bank: m('bank'), v: m('v') }; };
const last = P => P[P.length - 1], sm = u => { u = _cl(u, 0, 1); return u * u * (3 - 2 * u); };
const level = (o, T, h, wind) => run(o, T, (t, s) => { if (h) s.h = h(t / T); }, wind);

/* ---------- Faustregeln ---------- */
// Uhrregel: Winkel als Minuten auf dem Zifferblatt, 15 = ein Viertel, 30 = die Hälfte, 45 = drei Viertel, ab 60 alles
const clock = a => _cl(a / 60, 0, 1);
const frac = a => a >= 60 ? 'all of it' : { 10: 'a sixth', 15: 'a quarter', 20: 'a third', 30: 'half', 40: 'two thirds', 45: 'three quarters', 50: 'five sixths' }[a] || N1(clock(a), 2);
const dirR = (v, a, b, eps) => Math.abs(v) < (eps || 0) ? '' : v > 0 ? a : b;
const nm = v => Math.abs(v) < 0.1 ? F0(Math.abs(v) * 1852 / 10) * 1 + '0 m' : N1(Math.abs(v), 1) + ' NM';
const nmT = v => { const m = Math.abs(v) * 1852; return m < 5 ? '0 m' : m < 950 ? F0(rd(m, 10)) + ' m' : N1(Math.abs(v), 1) + ' NM'; };
const ftT = v => F0(rd(Math.abs(v), Math.abs(v) < 95 ? 5 : 10)) + ' ft';
const minS = m => m < 9.95 ? N1(m, 1) + ' min' : Math.round(m) + ' min';
const I = (k, n, a, b, st, d, u, f) => ({ k, n, a, b, st, d, u, f: f || (v => F0(v) + (u === '°' ? '°' : ' ' + u)) });
const fl = v => 'FL' + String(v).padStart(3, '0');
const RULES = [
  { id: 'te', n: '1 in 60', g: 'track', top: 'Turn back to the destination', short: '60 × miles off ÷ miles flown', what: 'Turn', u: '°', q: 1, tol: (v, x) => Math.max(1.5, x * 0.1), view: 'over',
    ins: [I('off', 'Off track', 1, 16, 1, 4, 'NM'), I('d', 'Flown so far', 20, 60, 5, 40, 'NM'), I('go', 'Still to go', 20, 60, 5, 40, 'NM')], ax: 'off',
    m: v => Math.round(60 * v.off / v.d + 60 * v.off / v.go), x: v => (Math.atan(v.off / v.d) + Math.atan(v.off / v.go)) / _D,
    ask: v => `You are ${v.off} NM right of track after ${v.d} NM. ${v.go} NM are left. How many degrees do you turn left to fly straight to the destination?`,
    how: v => [[`Track error: 60 × ${v.off} ÷ ${v.d}`, N1(60 * v.off / v.d) + '°'], [`Closing angle: 60 × ${v.off} ÷ ${v.go}`, N1(60 * v.off / v.go) + '°'], ['Turn: both together', RULE.te.m(v) + '°']],
    bad: v => [Math.round(60 * v.off / v.d), Math.round(60 * v.off / v.go), Math.round(60 * v.off / (v.d + v.go)), 2 * RULE.te.m(v)],
    lim: 'Good up to about 20° for each angle. Beyond that the rule gives too much.',
    fly(v, a) { const e = Math.atan(v.off / v.d) / _D, L1 = Math.hypot(v.d, v.off), tr = e - a, L2 = v.go / Math.max(0.3, _c(tr)), V = 105, T = (L1 + L2) / V * 3600, tq = L1 / V * 3600;
      const P = run({ ...WEST, h: crossAlt, hdg: TRK + e, v: V }, T, (t, s, dt) => { if (t >= tq - dt / 2 && !s.q) { s.q = 1; const Q = place(WEST, TRK, v.d, v.off); s.x = Q.x; s.z = Q.z; s.hdg = TRK + tr; } }); return { P, miss: v.off + v.go * Math.tan(tr * _D) }; },
    res: m => Math.abs(m) < 0.06 ? 'Right over the destination' : `${nmT(m)} ${m > 0 ? 'right' : 'left'} of the destination` },
  { id: 'vor', n: 'Minutes to the station', g: 'track', top: 'Wing-tip bearing change', short: 'seconds ÷ degrees = minutes', what: 'Time to the station', u: 'min', q: 0.5, tol: (v, x) => Math.max(0.6, x * 0.1), view: 'over',
    ins: [I('t', 'Time', 30, 120, 10, 60, 's'), I('b', 'Bearing change', 5, 30, 5, 10, '°'), I('gs', 'Groundspeed', 80, 140, 10, 110, 'kt')], ax: 'b',
    m: v => rd(v.t / v.b, 0.5), x: v => v.t / 60 / _s(v.b),
    ask: v => `The station is abeam. After ${v.t} s the bearing has changed by ${v.b}°. How many minutes is it to the station if you turn towards it now?`,
    how: v => [[`${v.t} s ÷ ${v.b}°`, N1(v.t / v.b) + ' min'], ['Groundspeed', 'not needed']], bad: v => [v.t / v.b / 2, v.t / v.b * 2, v.t * v.b / 100, v.t / v.b * v.gs / 60],
    lim: 'It comes from 1 in 60, so keep the change at 10° to 20°. In no wind only.',
    fly(v, a) { const L1 = v.gs * v.t / 3600, D = L1 / Math.tan(v.b * _D), L2 = L1 / _s(v.b), T = v.t + a * 60, vv = L2 / Math.max(0.1, a) * 60;
      const f = virt => run({ ...MITTE, h: crossAlt, hdg: TRK, v: v.gs }, T, (t, s, dt) => { if (t >= v.t - dt / 2 && !s.q) { s.q = 1; const Q = ahead(MITTE, TRK, L1); s.x = Q.x; s.z = Q.z; s.hdg = TRK - 90 - v.b; if (virt) s.v = vv; } });
      return { P: f(true), ref: f(false), miss: v.gs * a / 60 - L2, D: -D, L2 }; },
    res: m => Math.abs(m) < 0.06 ? 'Your time ends over the station' : `When your time is up, the station is ${nmT(m)} ${m > 0 ? 'behind you' : 'ahead'}` },
  { id: 'xw', n: 'Crosswind clock', g: 'wind', top: 'Crosswind on the runway', short: 'wind × minutes on the clock', what: 'Crosswind', u: 'kt', q: 1, tol: (v, x) => Math.max(1.6, x * 0.12), view: 'over',
    ins: [I('a', 'Wind angle', 0, 90, 5, 30, '°'), I('w', 'Wind speed', 4, 50, 2, 20, 'kt')], ax: 'a',
    m: v => Math.round(v.w * clock(v.a)), x: v => v.w * _s(v.a),
    ask: v => `Runway 34. The wind blows ${v.w} kt, ${v.a}° off the runway. How big is the crosswind?`,
    how: v => [[`${v.a}° is ${v.a >= 60 ? 'the full hour' : v.a + ' minutes'} on the clock`, frac(v.a)], [v.a >= 60 ? 'Crosswind' : `${v.w} kt × ${N1(clock(v.a), 2)}`, Math.round(v.w * clock(v.a)) + ' kt']],
    bad: v => [v.w * clock(90 - v.a), v.w * clock(v.a) / 2, v.w, v.w * clock(v.a) * 1.5],
    lim: 'Exact up to 30°. Above that it gives a little too much, most at 60°: 1.0 instead of 0.87.',
    fly(v, a) { const V = 140, wd = { dir: RWH + v.a, kt: v.w }, cr = Math.asin(_cl(a / V, -0.9, 0.9)) / _D, gs = V * _c(cr) - v.w * _c(v.a), D = 8, T = D / gs * 3600, p = ahead(THR, RWH + 180, D), h0 = ELEV + 50 + D * FNM * _t3;
      const P = run({ ...p, h: h0, hdg: RWH + cr, v: V }, T, (t, s) => { s.h = h0 - (h0 - ELEV - 50) * t / T; }, wd); return { P, miss: (a - v.w * _s(v.a)) * D / gs, wd, cr }; },
    res: m => Math.abs(m) < 0.012 ? 'Lined up with the runway' : `${nmT(m)} ${m > 0 ? 'upwind' : 'downwind'} of the centreline at the runway` },
  { id: 'wca', n: 'Maximum drift', g: 'wind', top: 'Wind correction angle', short: '60 × wind ÷ TAS, then the clock', what: 'Wind correction', u: '°', q: 1, tol: (v, x) => Math.max(1.6, x * 0.12), view: 'over',
    ins: [I('a', 'Wind angle', 0, 90, 5, 30, '°'), I('w', 'Wind speed', 5, 50, 5, 20, 'kt'), I('v', 'TAS', 80, 150, 10, 120, 'kt')], ax: 'w',
    m: v => Math.round(60 * v.w / v.v * clock(v.a)), x: v => Math.asin(v.w * _s(v.a) / v.v) / _D,
    ask: v => `TAS ${v.v} kt, wind ${v.w} kt from ${v.a}° right of the nose. How many degrees do you turn into the wind to stay on track?`,
    how: v => [[`Maximum drift: 60 × ${v.w} ÷ ${v.v}`, N1(60 * v.w / v.v) + '°'], [`Clock: ${v.a}°`, frac(v.a)], ['Turn into the wind', RULE.wca.m(v) + '°']],
    bad: v => [60 * v.w / v.v, 60 * v.w / v.v * clock(90 - v.a), RULE.wca.m(v) / 2, RULE.wca.m(v) * 2],
    lim: 'Always a little too much, most at 60°: 2° when the wind is a sixth of the TAS, 3° when it is a third.',
    fly(v, a) { const wd = { dir: TRK + v.a, kt: v.w }, gsA = v.v * _c(a) - v.w * _c(v.a), L = 60, T = L / Math.max(20, gsA) * 3600; return { P: run({ ...WEST, h: crossAlt, hdg: TRK + a, v: v.v }, T, () => {}, wd), miss: (v.v * _s(a) - v.w * _s(v.a)) * T / 3600, wd }; },
    res: m => Math.abs(m) < 0.06 ? 'On track after 60 NM' : `${nmT(m)} ${m > 0 ? 'upwind' : 'downwind'} of track after 60 NM` },
  { id: 'gs', n: 'Headwind clock', g: 'wind', top: 'Groundspeed', short: 'TAS − wind × clock of (90° − angle)', what: 'Groundspeed', u: 'kt', q: 1, tol: (v, x) => Math.max(4, x * 0.05), view: 'over', truth: true,
    ins: [I('a', 'Wind angle', 0, 90, 5, 60, '°'), I('w', 'Wind speed', 5, 50, 5, 30, 'kt'), I('v', 'TAS', 80, 150, 10, 120, 'kt')], ax: 'a',
    m: v => Math.round(v.v - v.w * clock(90 - v.a)), x: v => v.v * Math.cos(Math.asin(v.w * _s(v.a) / v.v)) - v.w * _c(v.a),
    ask: v => `TAS ${v.v} kt, wind ${v.w} kt from ${v.a}° off the nose. What is your groundspeed?`,
    how: v => [[`90° − ${v.a}° = ${90 - v.a}°, on the clock`, v.a === 90 ? 'nothing' : frac(90 - v.a)], [`Headwind: ${v.w} × ${N1(clock(90 - v.a), 2)}`, Math.round(v.w * clock(90 - v.a)) + ' kt'], [`${v.v} − ${Math.round(v.w * clock(90 - v.a))}`, RULE.gs.m(v) + ' kt']],
    bad: v => [v.v - v.w * clock(v.a), v.v + v.w * clock(90 - v.a), v.v - v.w, v.v],
    lim: 'A strong crosswind takes a few more knots, because part of the TAS points sideways.',
    fly(v, a) { const x = RULE.gs.x(v), T = 1800, wd = { dir: TRK + v.a, kt: v.w }, c = Math.asin(v.w * _s(v.a) / v.v) / _D; const f = g => { const P = run({ ...WEST, h: crossAlt, hdg: TRK, v: g }, T, () => {}); P.forEach(p => { p.hdg = TRK + c; }); return P; }; return { P: f(a), ref: f(x), miss: (a - x) * T / 3600, wd }; },
    res: m => Math.abs(m) < 0.1 ? 'Together after 30 min' : `After 30 min you are ${nmT(m)} ${m > 0 ? 'behind' : 'ahead of'} your plan` },
  { id: 'rod', n: '5 × groundspeed', g: 'down', top: 'Rate of descent on 3°', short: 'groundspeed × 5', what: 'Rate of descent', u: 'ft/min', q: 10, tol: (v, x) => x * 0.07, view: 'side',
    ins: [I('gs', 'Groundspeed', 80, 180, 10, 140, 'kt'), I('d', 'Final', 4, 12, 1, 10, 'NM')], ax: 'gs',
    m: v => v.gs * 5, x: v => v.gs / 60 * FNM * _t3, ask: v => `Groundspeed ${v.gs} kt. Which rate of descent holds a 3° glide path?`,
    how: v => [[`Half of ${v.gs}`, v.gs / 2 + ''], ['Add a zero', F0(v.gs * 5) + ' ft/min']], bad: v => [v.gs * 10, v.gs * 3, v.gs * 7, v.gs * 2.5],
    lim: 'The exact factor is 5.3. The rule is always 6 % low, so you drift a little above the path.',
    fly(v, a) { const p = ahead(THR, RWH + 180, v.d), h0 = ELEV + 50 + v.d * FNM * _t3, T = v.d / v.gs * 3600, P = run({ ...p, h: h0, hdg: RWH, v: v.gs, vs: -a }, T, () => {}); return { P, miss: h0 - a * T / 60 - ELEV - 50 }; },
    res: (m, F) => F && F.P.hit ? `On the ground ${nmT(relTo(THR, RWH, last(F.P)).a)} before the runway` : Math.abs(m) < 12 ? 'On the glide path at the runway' : `${ftT(m)} too ${m > 0 ? 'high' : 'low'} at the runway` },
  { id: 'tod', n: '3 × height', g: 'down', top: 'Top of descent', short: 'thousands of feet × 3', what: 'Start down at', u: 'NM', q: 1, tol: (v, x) => x * 0.06, view: 'side',
    ins: [I('fl', 'Cruise level', 100, 390, 10, 350, '', fl), I('el', 'Down to', 1400, 1400, 100, 1400, 'ft')], ax: 'fl',
    m: v => Math.round((v.fl * 100 - 1400) / 1000 * 3), x: v => (v.fl * 100 - ELEV - 50) / (FNM * _t3),
    ask: v => `You cruise at ${fl(v.fl)}. The runway is at 1,400 ft. How many miles before the runway do you start a 3° descent?`,
    how: v => [[`${F0(v.fl * 100)} − 1,400 ft`, F0(v.fl * 100 - 1400) + ' ft'], [`${N1((v.fl * 100 - 1400) / 1000)} × 3`, RULE.tod.m(v) + ' NM']], bad: v => [v.fl / 10 * 2, v.fl / 10 * 4, v.fl / 10 * 1.5, v.fl / 10 * 5],
    lim: 'Exact is 3.14 NM per 1,000 ft. Slowing down (1 NM per 10 kt) and tailwind come on top.',
    fly(v, a) { const D0 = Math.max(RULE.tod.x(v), a) + 6, p = ahead(THR, RWH + 180, D0), H = v.fl * 100, gs = 360, T = D0 / gs * 3600, gp = d => ELEV + 50 + d * FNM * _t3, LOW = Math.min(H, 4500);
      const P = run({ ...p, h: H, hdg: RWH, v: gs }, T, (t, s) => { const d = D0 - gs * t / 3600, y = d > a ? H : H - (a - d) * FNM * _t3; s.h = Math.max(y, Math.min(LOW, gp(d))); }); return { P, miss: a - RULE.tod.x(v), high: Math.max(0, H - a * FNM * _t3 - ELEV - 50), LOW }; },
    res: (m, F) => Math.abs(m) < 0.25 ? 'On the glide path at the runway' : m < 0 ? `${ftT(F.high)} too high at the runway` : `Low too early: ${nmT(m)} level at 4,500 ft with thrust` },
  { id: 'climb', n: 'Gradient × speed', g: 'down', top: 'Climb rate for a gradient', short: 'per cent × groundspeed', what: 'Climb rate', u: 'ft/min', q: 10, tol: (v, x) => x * 0.07, view: 'side',
    ins: [I('p', 'Gradient', 2.5, 8, 0.5, 5, '%', v => N1(v) + ' %'), I('gs', 'Groundspeed', 80, 200, 10, 160, 'kt')], ax: 'gs',
    m: v => rd(v.p * v.gs, 10), x: v => v.p / 100 * v.gs / 60 * FNM, ask: v => `The departure needs a climb gradient of ${N1(v.p)} %. Your groundspeed is ${v.gs} kt. Which climb rate do you need?`,
    how: v => [[`${N1(v.p)} × ${v.gs}`, F0(rd(v.p * v.gs, 10)) + ' ft/min']], bad: v => [v.p * v.gs / 2, v.p * v.gs * 1.5, v.p * v.gs * 2, v.gs * 5 === v.p * v.gs ? v.gs * 8 : v.gs * 5],
    lim: 'Only 1.3 % low, because 1 kt is almost 100 ft/min (101.3).',
    fly(v, a) { const D = 10, T = D / v.gs * 3600, h0 = ELEV + 35, p = ahead(THR, RWH, 1.8), P = run({ ...p, h: h0, hdg: RWH, v: v.gs, vs: a }, T, () => {}); return { P, miss: (a - RULE.climb.x(v)) * T / 60, need: h0 + v.p / 100 * D * FNM }; },
    res: m => Math.abs(m) < 8 ? 'Exactly on the gradient after 10 NM' : `${ftT(m)} ${m > 0 ? 'above' : 'below'} the gradient after 10 NM` },
  { id: 'lvl', n: '10 % to level off', g: 'down', top: 'Level off', short: 'a tenth of the vertical speed', what: 'Start to level off', u: 'ft before', q: 10, tol: (v, x) => Math.max(60, x * 0.35), view: 'side',
    ins: [I('vs', 'Climb rate', 500, 4000, 250, 2000, 'ft/min'), I('alt', 'Cleared to', 7000, 10000, 1000, 9000, 'ft')], ax: 'vs',
    m: v => v.vs / 10, x: v => Math.pow(v.vs * FTM / 60, 2) / (2 * 0.08 * G0) / FTM, ask: v => `You climb at ${F0(v.vs)} ft/min to ${F0(v.alt)} ft. How many feet before do you start to level off?`,
    how: v => [[`${F0(v.vs)} ÷ 10`, F0(v.vs / 10) + ' ft'], ['Start at', F0(v.alt - v.vs / 10) + ' ft']], bad: v => [v.vs / 20, v.vs / 4, v.vs / 100, v.vs / 2],
    lim: 'Good to about 2,000 ft/min. Faster needs more: at double the rate the exact lead is four times as long.',
    fly(v, a) { const p = place(MITTE, TRK, -3, 0), up = v.vs, h0 = v.alt - a - up * 0.4, V = 250, T0 = 24, ts = up / 60 * FTM / (0.08 * G0), T = T0 + ts + 12, hE = v.alt - a + up / 60 * ts / 2;
      const P = run({ ...p, h: h0, hdg: TRK, v: V }, T, (t, s) => { const q = _cl((t - T0) / ts, 0, 1); s.h = t < T0 ? h0 + up / 60 * t : v.alt - a + up / 60 * ts * (q - q * q / 2); s.pit = up * (1 - q); }); return { P, miss: hE - v.alt, soft: true }; },
    res: m => Math.abs(m) < 12 ? 'Level at the cleared altitude' : m > 0 ? `${ftT(m)} above the cleared altitude` : `Level ${ftT(m)} early, then a gentle last climb` },
  { id: 'time', n: 'Miles per minute', g: 'speed', top: 'Time to the next point', short: 'distance ÷ (groundspeed ÷ 60)', what: 'Time', u: 'min', q: 0.5, tol: (v, x) => Math.max(0.6, x * 0.07), view: 'over', truth: true,
    ins: [I('d', 'Distance', 10, 90, 1, 46, 'NM'), I('gs', 'Groundspeed', 90, 480, 10, 140, 'kt')], ax: 'd',
    m: v => rd(v.d / mpm(v.gs), 0.5), x: v => v.d / v.gs * 60, ask: v => `${v.d} NM to the next point at a groundspeed of ${v.gs} kt. How many minutes?`,
    how: v => [[`${v.gs} kt is about ${mpm(v.gs) * 60} kt`, N1(mpm(v.gs), 1) + ' NM per min'], [`${v.d} ÷ ${N1(mpm(v.gs), 1)}`, N1(RULE.time.m(v)) + ' min']], bad: v => [v.d / v.gs * 30, v.d / v.gs * 100, v.d / v.gs * 120, v.d / v.gs * 80],
    lim: 'The sum is exact, only the rounding of the speed costs something. Round to the next half mile per minute.',
    fly(v, a) { const T = Math.max(20, a * 60), h = v.gs > 200 ? 24000 : crossAlt, f = g => run({ ...WEST, h, hdg: TRK, v: g }, T, () => {}); return { P: f(v.d / a * 60), ref: f(v.gs), miss: v.d - v.gs * a / 60 }; },
    res: m => Math.abs(m) < 0.1 ? 'Your time ends over the point' : `When your time is up, the point is ${nmT(m)} ${m > 0 ? 'ahead' : 'behind you'}` },
  { id: 'tas', n: '2 % per 1,000 ft', g: 'speed', top: 'TAS from the airspeed indicator', short: 'add 2 % for each 1,000 ft', what: 'TAS', u: 'kt', q: 5, tol: (v, x) => x * 0.05, view: 'over', truth: true,
    ins: [I('c', 'Indicated speed', 100, 320, 10, 250, 'kt'), I('fl', 'Level', 20, 380, 10, 100, '', fl)], ax: 'fl',
    m: v => rd(v.c * (1 + 0.002 * v.fl), 5), x: v => casTas(v.c, v.fl * 100), ask: v => `The airspeed indicator shows ${v.c} kt at ${fl(v.fl)}, standard air. What is the TAS?`,
    how: v => [[`2 % × ${N1(v.fl / 10)}`, N1(v.fl / 5) + ' %'], [`${N1(v.fl / 5)} % of ${v.c}`, Math.round(v.c * 0.002 * v.fl) + ' kt'], [`${v.c} + ${Math.round(v.c * 0.002 * v.fl)}`, RULE.tas.m(v) + ' kt']],
    bad: v => [v.c * (1 + 0.004 * v.fl), v.c * (1 - 0.002 * v.fl), v.c, v.c * (1 + 0.001 * v.fl)], sane: v => casTas(v.c, v.fl * 100) * KT / isa(v.fl * 100).a < 0.84 && (v.c > 160 || v.fl <= 120),
    lim: 'Good to about FL300. For a jet «indicated speed + half the flight level» is as good and quicker.',
    fly(v, a) { const T = 600, f = g => run({ ...WEST, h: Math.max(v.fl * 100, crossAlt - 1500), hdg: TRK, v: g }, T, () => {}), x = RULE.tas.x(v); return { P: f(a), ref: f(x), miss: (a - x) / 6 }; },
    res: m => Math.abs(m) < 0.1 ? 'Together after 10 min' : `After 10 min you are ${nmT(m)} ${m > 0 ? 'behind' : 'ahead of'} your plan` },
  { id: 'mach', n: 'Mach × 10', g: 'speed', top: 'Miles per minute from the Mach number', short: 'Mach × 10 = NM per minute', what: 'Speed', u: 'NM/min', q: 0.1, tol: (v, x) => x * 0.055, view: 'over', truth: true,
    ins: [I('m', 'Mach', 0.7, 0.86, 0.01, 0.8, '', v => 'M ' + v.toFixed(2).slice(1)), I('fl', 'Level', 290, 410, 10, 350, '', fl)], ax: 'm',
    m: v => rd(v.m * 10, 0.1), x: v => v.m * isa(v.fl * 100).a / KT / 60, ask: v => `You cruise at M ${v.m.toFixed(2).slice(1)}, ${fl(v.fl)}, no wind. How many miles do you fly per minute?`,
    how: v => [[`${v.m.toFixed(2)} × 10`, N1(v.m * 10) + ' NM/min'], ['As TAS: × 60', F0(v.m * 600) + ' kt']], bad: v => [v.m * 6, v.m * 12.5, v.m * 7.5, v.m * 15],
    lim: '4 to 5 % high in the cold air above FL360, where Mach 1 is 574 kt and not 600 kt.',
    fly(v, a) { const T = 600, f = g => run({ ...WEST, h: v.fl * 100, hdg: TRK, v: g * 60 }, T, () => {}), x = RULE.mach.x(v); return { P: f(a), ref: f(x), miss: (a - x) * 10 }; },
    res: m => Math.abs(m) < 0.1 ? 'Together after 10 min' : `After 10 min you are ${nmT(m)} ${m > 0 ? 'behind' : 'ahead of'} your plan` },
  { id: 'bank', n: 'A tenth plus seven', g: 'turn', top: 'Bank for a rate one turn', short: 'TAS ÷ 10 + 7', what: 'Bank', u: '°', q: 1, tol: (v, x) => Math.max(2, x * 0.08), view: 'over',
    ins: [I('v', 'TAS', 80, 300, 10, 120, 'kt')], ax: 'v', m: v => Math.round(v.v / 10 + 7), x: v => Math.atan(v.v * KT * 3 * _D / G0) / _D,
    ask: v => `TAS ${v.v} kt. Which bank angle gives a rate one turn (360° in 2 minutes)?`, how: v => [[`${v.v} ÷ 10`, N1(v.v / 10)], [`${N1(v.v / 10)} + 7`, RULE.bank.m(v) + '°']], bad: v => [v.v / 10, v.v / 10 + 15, v.v / 5 + 7, v.v / 20 + 5],
    lim: 'Best near 140 kt, within 3° from 80 to 300 kt. Jets stop at 25° or 30° and turn slower than rate one.',
    fly(v, a) { const p = place(MITTE, TRK, 0, 0), h = v.v > 140 ? 9000 : crossAlt, om = G0 * Math.tan(a * _D) / (v.v * KT) / _D; return { P: run({ ...p, h, hdg: TRK, v: v.v, bank: a }, 120, () => {}), miss: om * 120 - 360 }; },
    res: m => Math.abs(m) < 2 ? 'Full circle in 2 minutes' : `After 2 min ${Math.abs(m) < 180 ? Math.round(Math.abs(m)) + '° ' + (m > 0 ? 'too far' : 'missing') : Math.round(360 + m) + '° turned'}` },
  { id: 'rad', n: 'TAS ÷ 200', g: 'turn', top: 'Turn radius, rate one', short: 'TAS ÷ 200 = miles', what: 'Start the turn', u: 'NM before', q: 0.05, tol: (v, x) => Math.max(0.07, x * 0.09), view: 'over',
    ins: [I('v', 'TAS', 80, 280, 10, 160, 'kt')], ax: 'v', m: v => rd(v.v / 200, 0.05), x: v => v.v / 3600 / (3 * _D),
    ask: v => `TAS ${v.v} kt. You cross a track at 90° and want to join it with a rate one turn. How many miles before the track do you start?`, how: v => [[`${v.v} ÷ 200`, N1(v.v / 200, 2) + ' NM']], bad: v => [v.v / 100, v.v / 400, v.v / 60, v.v / 130],
    lim: 'Exact is ÷ 188, so you end up a little outside. With 25° bank instead of rate one, jets need more room.',
    fly(v, a) { const R = RULE.rad.x(v), D0 = Math.max(a, R) + v.v / 3600 * 12, tq = (D0 - a) / v.v * 3600, T = tq + 30 + 14 + Math.max(0, a - R) / v.v * 3600, p = place(MITTE, TRK, 0, -D0), h = v.v > 140 ? 9000 : crossAlt, b = RULE.bank.x(v);
      const f = lead => { const t0 = (D0 - lead) / v.v * 3600, P = []; for (let i = 0; i <= NS; i++) { const t = i * T / NS, q = _cl((t - t0) / 30, 0, 1), th = q * 90, base = place(MITTE, TRK, 0, -D0), L = Math.min(t, t0) * v.v / 3600, aft = Math.max(0, t - t0 - 30) * v.v / 3600, al = R * (1 - _c(th)) + aft, rt = -D0 + L + R * _s(th), g = place(MITTE, TRK, al, rt); P.push({ t, x: g.x, z: g.z, h, hdg: TRK + 90 - th, bank: q > 0 && q < 1 ? -b : 0, v: v.v }); } P.hit = false; return P; };
      return { P: f(a), miss: R - a, R }; },
    res: m => Math.abs(m) < 0.008 ? 'Exactly on the new track' : `${nmT(m)} ${m > 0 ? 'past' : 'short of'} the new track` },
  { id: 'da', n: '120 ft per degree', g: 'air', top: 'Density altitude', short: 'pressure altitude + 120 × (OAT − ISA)', what: 'Density altitude', u: 'ft', q: 100, tol: (v, x) => Math.max(250, x * 0.04), view: 'side',
    ins: [I('pa', 'Pressure altitude', 2000, 9000, 500, 6000, 'ft'), I('t', 'Outside temperature', -10, 40, 1, 23, '°C')], ax: 't',
    m: v => rd(v.pa + 120 * (v.t - (15 - 2 * v.pa / 1000)), 50), x: v => densAlt(v.pa, v.t), ask: v => `Pressure altitude ${F0(v.pa)} ft, outside temperature ${v.t} °C. What is the density altitude?`,
    how: v => { const s = 15 - 2 * v.pa / 1000, d = v.t - s; return [[`ISA: 15 − 2 × ${N1(v.pa / 1000)}`, N1(s) + ' °C'], ['Warmer than ISA', N1(d) + ' °C'], [`120 × ${N1(d)}`, F0(rd(120 * d, 10)) + ' ft'], [`${F0(v.pa)} ${d < 0 ? '−' : '+'} ${F0(Math.abs(rd(120 * d, 10)))}`, F0(RULE.da.m(v)) + ' ft']]; },
    bad: v => [v.pa + 120 * v.t, v.pa + 120 * (v.t - 15), v.pa - 120 * (v.t - 15 + 2 * v.pa / 1000), v.pa + 60 * (v.t - 15 + 2 * v.pa / 1000)], lim: 'Within about 200 ft for normal summer days. 120 ft per °C is the usual exam value.',
    fly(v, a) { const hi = v.pa >= 6000, p = hi ? SAM : place(MITTE, TRK, -2, 0), h0 = Math.max(v.pa, hi ? 0 : gFt(p.x, p.z) + 200); return { P: level({ ...p, h: h0, hdg: hi ? 35 : TRK, v: 100 }, 150, u => h0 + (a - h0) * sm(u / 0.75)), miss: a - RULE.da.x(v), base: h0 }; },
    res: m => Math.abs(m) < 25 ? 'Same height as the exact value' : `${ftT(m)} ${m > 0 ? 'above' : 'below'} the exact value` },
  { id: 'hpa', n: '30 ft per hPa', g: 'air', top: 'Wrong altimeter setting', short: 'pressure difference × 30', what: 'Altitude lost', u: 'ft', q: 10, tol: (v, x) => Math.max(20, x * 0.13), view: 'side',
    ins: [I('q1', 'QNH you set', 990, 1040, 1, 1020, 'hPa', v => v + ' hPa'), I('dq', 'Pressure falls by', 2, 40, 1, 20, 'hPa'), I('h', 'You read', 4000, 6000, 500, 5000, 'ft')], ax: 'dq',
    m: v => 30 * v.dq, x: v => pAlt(v.q1 - v.dq) - pAlt(v.q1), ask: v => `You fly with QNH ${v.q1} set and read ${F0(v.h)} ft. At the destination the QNH is ${v.q1 - v.dq}. How many feet are you lower than you read?`,
    how: v => [[`${v.q1} − ${v.q1 - v.dq}`, v.dq + ' hPa'], [`${v.dq} × 30`, F0(30 * v.dq) + ' ft'], ['High to low', 'you are lower']], bad: v => [v.dq * 10, v.dq * 50, v.dq * 100, v.dq * 3], lim: 'Near sea level it is 27 ft per hPa. 30 is easier and on the safe side.',
    fly(v, a) { return { P: level({ ...WEST, h: v.h, hdg: TRK, v: 110 }, 100 / 110 * 3600, u => v.h - a * u), miss: a - RULE.hpa.x(v), base: v.h }; },
    res: m => Math.abs(m) < 6 ? 'Same height as the exact value' : `Your number is ${ftT(m)} ${m > 0 ? 'too big, on the safe side' : 'too small'}` },
  { id: 'cold', n: '4 % per 10 °C', g: 'air', top: 'Cold air', short: '4 % of the height per 10 °C below ISA', what: 'Add', u: 'ft', q: 10, tol: (v, x) => Math.max(30, x * 0.16), view: 'side',
    ins: [I('t', 'Aerodrome temperature', -30, 10, 1, -18, '°C'), I('H', 'Height above aerodrome', 1500, 5000, 100, 2000, 'ft')], ax: 't',
    m: v => rd(v.H * 0.004 * (12 - v.t), 10), x: v => coldX(v.H, ELEV, v.t), ask: v => `Zurich at 1,400 ft (ISA about 12 °C there) reports ${v.t} °C. A step in the approach is ${F0(v.H)} ft above the aerodrome. How much do you add?`,
    how: v => [[`12 − (${v.t})`, 12 - v.t + ' °C below ISA'], [`4 % × ${N1((12 - v.t) / 10)}`, N1((12 - v.t) * 0.4) + ' %'], [`${N1((12 - v.t) * 0.4)} % of ${F0(v.H)}`, F0(RULE.cold.m(v)) + ' ft']], bad: v => [v.H * 0.004 * -v.t, v.H * 0.0004 * (12 - v.t), v.H * 0.008 * (12 - v.t), v.H * 0.002 * (12 - v.t)],
    lim: 'Up to 10 % too much in mild cold, good near −20 °C, too little below about −25 °C. Then take the table.',
    fly(v, a) { const p = ahead(THR, RWH + 180, 9); return { P: level({ ...p, h: ELEV + v.H, hdg: RWH, v: 160 }, 135, u => ELEV + v.H - a * sm(u / 0.75)), miss: a - RULE.cold.x(v), base: ELEV + v.H }; },
    res: m => Math.abs(m) < 6 ? 'Same height as the exact value' : `Your number is ${ftT(m)} ${m > 0 ? 'too big, on the safe side' : 'too small'}` },
  { id: 'met', n: '× 3 plus 10 %', g: 'air', top: 'Metres to feet', short: 'metres × 3, then add a tenth', what: 'Altitude', u: 'ft', q: 10, tol: (v, x) => x * 0.02, view: 'side',
    ins: [I('m', 'Cleared to', 900, 3600, 100, 1500, 'm')], ax: 'm', m: v => rd(v.m * 3.3, 10), x: v => v.m / FTM, ask: v => `A controller clears you to ${F0(v.m)} metres. How many feet is that?`,
    how: v => [[`${F0(v.m)} × 3`, F0(v.m * 3)], ['Plus a tenth', F0(v.m * 0.3)], ['Together', F0(v.m * 3.3) + ' ft']], bad: v => [v.m * 3, v.m * 2.2, v.m * 3.8, v.m * 2.7], lim: 'Exact is 3.281, so the rule is 0.6 % high.',
    fly(v, a) { const p = place(MITTE, TRK, -4, 0), h0 = Math.max(a - 2200, gFt(p.x, p.z) + 700); return { P: level({ ...p, h: h0, hdg: TRK, v: 180 }, 170, u => h0 + (a - h0) * sm(u / 0.8)), miss: a - RULE.met.x(v), base: v.m / FTM }; },
    res: m => Math.abs(m) < 6 ? 'At the cleared altitude' : `${ftT(m)} ${m > 0 ? 'above' : 'below'} the cleared altitude` },
];
const RULE = {}; for (const r of RULES) RULE[r.id] = r;
function mpm(gs) { return Math.max(0.5, Math.round(gs / 30) / 2); }                              // Meilen je Minute, auf halbe gerundet
const GROUPS = [['track', 'One in sixty'], ['wind', 'Wind'], ['down', 'Up and down'], ['speed', 'Speed and time'], ['turn', 'Turns'], ['air', 'Air and altimeter']];
const TYPES = { c172: { n: 'Cessna 172', len: 8.28, span: 11 }, a321: { n: 'A321neo', len: 44.5, span: 35.8 } };
const kindOf = (id, v) => id === 'bank' || id === 'rad' ? (v.v > 140 ? 'a321' : 'c172') : id === 'time' ? (v.gs > 150 ? 'a321' : 'c172') : id === 'tas' ? (v.c > 140 ? 'a321' : 'c172') : id === 'rod' ? (v.gs > 110 ? 'a321' : 'c172') : id === 'climb' ? (v.gs > 110 ? 'a321' : 'c172') : ['xw', 'tod', 'lvl', 'mach', 'cold', 'met'].includes(id) ? 'a321' : 'c172';
const defs = id => { const v = {}; for (const i of RULE[id].ins) v[i.k] = i.d; return v; };
const uTxt = (r, a) => (r.u === '°' ? N1(a, 1) + '°' : (Math.abs(a) >= 1000 ? F0(a) : N1(a, r.q < 0.1 ? 2 : r.q < 1 ? 1 : 0)) + ' ' + r.u);
const xTxt = (r, a) => (r.u === '°' ? a.toFixed(1) + '°' : (r.q >= 5 ? F0(a) : r.q < 0.1 ? a.toFixed(2) : a.toFixed(1)) + ' ' + r.u);
// Ein Flug: P = mit der Zahl «val», ref = mit der exakten Zahl
function flyRule(id, v, val) {
  const r = RULE[id], x = r.x(v), F = r.fly(v, val), E = r.fly(v, x); F.x = x; F.m = r.m(v); F.val = val; F.ref = F.ref || E.P; F.E = E; F.T = last(F.P).t; E.T = last(E.P).t; F.txt = r.res(F.miss, F); F.kind = kindOf(id, v); return F;
}

/* ---------- Aufgaben und Fragen ---------- */
function randIn(id, R) {
  const r = RULE[id]; for (let n = 0; n < 60; n++) {
    const v = {}; for (const i of r.ins) v[i.k] = rd(i.a + Math.floor(R() * (Math.round((i.b - i.a) / i.st) + 1)) * i.st, 0.01);
    if (id === 'te') { v.d = [20, 30, 40, 60][Math.floor(R() * 4)]; v.go = [20, 30, 40, 60][Math.floor(R() * 4)]; v.off = 1 + Math.floor(R() * 6); if (v.off / Math.min(v.d, v.go) > 0.27) continue; }
    if (id === 'vor') { v.b = [5, 10, 15, 20][Math.floor(R() * 4)]; if (v.t % v.b || v.t / v.b > 15 || v.t / v.b < 3) continue; }
    if (['xw', 'wca'].includes(id)) { v.a = [15, 20, 30, 45, 60, 70, 90][Math.floor(R() * 7)]; } if (id === 'gs') v.a = [0, 30, 45, 60, 70][Math.floor(R() * 5)];
    if (id === 'xw' && v.w < 10 || (id === 'wca' || id === 'gs') && v.w > 0.3 * v.v || id === 'wca' && v.w * _s(v.a) < 9) continue;
    if (r.sane && !r.sane(v) || id === 'da' && (v.t - 15 + 2 * v.pa / 1000 < 6 || v.t > 40 - 2 * v.pa / 1000 || v.pa < 1000) || id === 'cold' && (v.t > -4 || v.t < -20) || id === 'lvl' && v.vs > 2500) continue;
    if (id === 'time') v.d = Math.max(12, Math.min(90, Math.round(v.gs / 60 * (6 + R() * 12)))); if (Math.abs(r.m(v) - r.x(v)) > r.tol(v, r.x(v))) continue;
    return v;
  } return defs(id);
}
// Umrechnungen ohne Flug: [Frage, Regel, exakt, Rechenweg, falsche]
const CONV = [
  R => { const k = 40 + 10 * Math.floor(R() * 40); return { q: `${k} kt in km/h?`, m: k * 2 * 0.9, u: 'km/h', s: `${k} × 2 = ${k * 2}, minus a tenth = ${F0(k * 1.8)}. Exact: ${F0(k * 1.852)}.`, b: [k * 1.15, k * 2.4, k * 0.54] }; },
  R => { const k = 500 * (2 + Math.floor(R() * 30)); return { q: `${F0(k)} kg of fuel in pounds?`, m: k * 2.2, u: 'lb', s: `${F0(k)} × 2 = ${F0(k * 2)}, plus a tenth = ${F0(k * 2.2)}. Exact: ${F0(k * 2.20462)}.`, b: [k * 1.8, k * 2.8, k * 0.45] }; },
  R => { const k = -10 + 2 * Math.floor(R() * 24); return { q: `${k} °C in °F? (double it and add 30)`, m: k * 2 + 30, u: '°F', s: `${k} × 2 + 30 = ${k * 2 + 30}. Exact: ${N1(k * 1.8 + 32)}. The quick rule is good from 0 to 25 °C.`, b: [k * 2 + 60, k + 32, k * 2 + 5] }; },
  R => { const k = 10 * (1 + Math.floor(R() * 20)); return { q: `${k} US gallons in litres?`, m: k * 4 * 0.95, u: 'litres', s: `${k} × 4 = ${k * 4}, minus 5 % = ${F0(k * 3.8)}. Exact: ${F0(k * 3.785)}.`, b: [k * 4.8, k * 2.2, k * 0.26] }; },
  R => { const k = 100 * (2 + Math.floor(R() * 30)); return { q: `${F0(k)} litres of Avgas (0.72 kg/l) in kg?`, m: k * 0.72, u: 'kg', s: `7 × ${k / 10} = ${F0(k * 0.7)}, plus 2 × ${k / 100} = ${F0(k * 0.72)}.`, b: [k * 0.92, k * 1.39, k * 0.5] }; },
  R => { const k = 10 * (4 + Math.floor(R() * 60)); return { q: `${k} NM in km?`, m: k * 1.8, u: 'km', s: `${k} × 2 = ${k * 2}, minus a tenth = ${F0(k * 1.8)}. Exact: ${F0(k * 1.852)}.`, b: [k * 1.2, k * 2.4, k * 0.54] }; },
];
const QBANK = [
  { g: 'track', q: 'Where does the 60 in the 1 in 60 rule come from?', a: ['At 60 NM, 1° is about 1 NM wide', 'One hour has 60 minutes', '60 NM are one degree of longitude', 'A turn of 60° is a standard turn'], c: 0, why: '1 rad is 57.3°, rounded to 60. So 1 NM to the side at 60 NM is about 1°.' },
  { g: 'track', q: 'You are 10 NM off track after 20 NM. What does the 1 in 60 rule do?', a: ['It gives too much: 30° instead of 27°', 'It gives too little: 20° instead of 27°', 'It is exact', 'It cannot be used with wind'], c: 0, why: '60 × 10 ÷ 20 = 30°. Exact is atan(0.5) = 26.6°. Above about 20° the error grows quickly.' },
  { g: 'wind', q: 'From which wind angle does the clock rule count the full wind as crosswind?', a: ['60°', '45°', '90° only', '30°'], c: 0, why: 'On the clock 60 minutes are the full hour. The exact value at 60° is 87 %.' },
  { g: 'wind', q: 'The wind is 45° off the runway. Crosswind and headwind with the clock rule?', a: ['Both three quarters of the wind', 'Both half of the wind', 'Half and three quarters', 'All and nothing'], c: 0, why: '45 minutes are three quarters. 90° − 45° is again 45°. Exact: both 71 %.' },
  { g: 'down', q: 'On a 3° approach you get a 20 kt tailwind instead of calm air. What happens to the rate of descent?', a: ['About 100 ft/min more', 'About 100 ft/min less', 'No change', 'About 20 ft/min more'], c: 0, why: 'The groundspeed is 20 kt higher. 20 × 5 = 100 ft/min.' },
  { g: 'down', q: 'You climb at 4,000 ft/min and start to level off 400 ft before. What is the risk?', a: ['You climb above the cleared altitude', 'You stall', 'You level off 1,000 ft early', 'None, the rule is exact'], c: 0, why: 'At double the climb rate you need four times the height to stop it gently. Reduce the rate in the last 1,000 ft.' },
  { g: 'speed', q: 'Why does Mach × 10 give a little too much at FL390?', a: ['Mach 1 is only 574 kt there', 'The airspeed indicator reads too low', 'The Earth is curved', 'The wind is always against you'], c: 0, why: 'Mach × 10 is exact only at 600 kt for Mach 1. In air of −56.5 °C it is 574 kt.' },
  { g: 'speed', q: 'What is the quickest check of a time from the flight computer?', a: ['In 6 minutes you fly a tenth of the groundspeed', 'In 10 minutes you fly the groundspeed', 'In 1 minute you fly a tenth of the groundspeed', 'In 6 minutes you fly half of the groundspeed'], c: 0, why: '6 minutes are a tenth of an hour. 240 kt gives 24 NM in 6 minutes.' },
  { g: 'turn', q: 'The rule asks for 37° of bank at 300 kt. What does an airliner do?', a: ['It stops at 25° to 30° and turns slower than rate one', 'It flies 37°', 'It descends', 'It flies rate two'], c: 0, why: 'Autopilots limit the bank to about 25° to 30°. The turn then takes more room and more time.' },
  { g: 'air', q: 'Which error of a rule of thumb is on the safe side?', a: ['30 ft per hPa instead of 27 when you fly to low pressure', '4 % per 10 °C at −40 °C', '5 × groundspeed as a minimum climb rate', 'TAS ÷ 200 as the turn radius in a narrow valley'], c: 0, why: 'You think you are lower than you are, so you keep more height. The others give too little.' },
  { g: 'air', q: 'Pressure altitude 4,000 ft. What is the ISA temperature there?', a: ['7 °C', '11 °C', '−8 °C', '15 °C'], c: 0, why: '15 − 2 × 4 = 7 °C.' },
];
const shuffle = (a, R) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function makeQuestion(R, type, prev) {   // type: null = gemischt, Gruppe aus GROUPS oder «conv»
  for (let n = 0; n < 80; n++) {
    const u = R(); let q;
    if (type === 'conv' || !type && u < 0.1) { const c = CONV[Math.floor(R() * CONV.length)](R), f = a => F0(a) + ' ' + c.u; if (new Set([c.m, ...c.b].map(f)).size < 4) continue; q = mk(c.q, [c.m, ...c.b].map(f), c.s, R); q.type = 'conv'; }
    else if (u < (type ? 0.18 : 0.25)) { const L = QBANK.filter(b => !type || b.g === type), b = L[Math.floor(R() * L.length)]; q = mk(b.q, b.a, b.why, R); q.type = b.g; q.rule = RULES.filter(r => r.g === b.g)[0].id; q.v = defs(q.rule); }
    else {
      const L = RULES.filter(r => !type || r.g === type), r = L[Math.floor(R() * L.length)], v = randIn(r.id, R), m = r.m(v), x = r.x(v), T = Math.max(r.tol(v, x), Math.abs(m) * 0.12), B = [];
      for (const b of [...r.bad(v), m * 1.6, m * 0.55, m * 2.3, m * 0.3]) { const w = rd(b, r.q); if (B.length < 3 && w >= 0 && [m, x, ...B].every(o => Math.abs(o - w) > T)) B.push(w); } if (B.length < 3) continue;
      q = mk(r.ask(v), [m, ...B].map(a => uTxt(r, a)), r.how(v).map(([a, b]) => `${a} = <b>${b}</b>`).join('<br>') + `<br>Exact: ${xTxt(r, x)}.`, R, [m, ...B]); q.type = r.g; q.rule = r.id; q.v = v; if (new Set(q.a).size < 4) continue;
    }
    if (prev && prev.q === q.q) continue; return q;
  }
}
function mk(q, a, why, R, nums) { const L = shuffle(a.map((t, i) => [t, i]), R); return { q, a: L.map(p => p[0]), c: L.findIndex(p => p[1] === 0), why, nums: nums ? L.map(p => nums[p[1]]) : null }; }

if (typeof module !== 'undefined') module.exports = { RULES, RULE, GROUPS, flyRule, defs, randIn, makeQuestion, rng, casTas, densAlt, pAlt, coldX, isa, clock, last, relTo, THR, RWH, WEST, TRK, MITTE, SAM, gFt, crossAlt, HG, at, uTxt, xTxt, QBANK, CONV, kindOf, place };
