// Rechenkern: zwei Flugzeuge, ihre Wege über Grund und die Bewegung des einen vom anderen aus gesehen (Relativbewegung).
// Jede Lage («Fall») hat Eingaben, die Rechnung, den Rechenweg als Text und zwei geflogene Wege. Dazu die Fragen. Prüfbar ohne Browser: pruefen.js
// Lage in NM: e nach Osten, n nach Norden, vom Nullpunkt des Falls; im Bild x, z in km (z nach Süden). Höhen in ft, Kurse rechtweisend.
const FTM = 0.3048, NMK = 1.852, LON0 = 8.5, LAT0 = 46.5, KX = 76.63, KZ = 111.2, KT = 0.514444, G0 = 9.80665;
const _cl = (v, a, b) => Math.max(a, Math.min(b, v)), _D = Math.PI / 180, _s = d => Math.sin(d * _D), _c = d => Math.cos(d * _D);
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const F0 = n => Math.round(n).toLocaleString('en-US').replace('-', '−'), N1 = (v, d) => String(+(+v).toFixed(d === undefined ? 1 : d)).replace('-', '−');
const w180 = d => ((d + 540) % 360 + 360) % 360 - 180;
const tmS = s => { s = Math.max(0, Math.round(s)); return s < 60 ? s + ' s' : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + ' min'; };
const mnS = s => N1(s / 60) + ' min', nmS = d => (d < 10 ? N1(d) : F0(d)) + ' NM', kt = v => F0(v) + ' kt';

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


/* ---------- Orte ---------- */
// Lange Strecken quer über die Alpen (030°), kurze und tiefe über dem Mittelland (060°)
const ALPS = { x: -92, z: 158, trk: 30, max: 205 }, WEST = { x: -108, z: -38, trk: 60, max: 122 }, MID = { x: 4, z: -8 }, LOW = { x: -36, z: -80 };
const maxOn = (o, L) => { let m = 0; for (let a = 0; a <= L; a += 0.5) for (let r = -10; r <= 10; r += 2) { const p = ahead(ahead(o, o.trk, a), o.trk + 90, r); m = Math.max(m, gFt(p.x, p.z)); } return m; };
const levelOver = (o, L) => Math.ceil((maxOn(o, L) + 1000) / 1000) * 1000 + 500, LW = levelOver(WEST, 122), LA = levelOver(ALPS, 205);
const TYPES = { c172: { n: 'Cessna 172', len: 8.28, span: 11 }, a321: { n: 'A321neo', len: 44.5, span: 35.8 }, b779: { n: 'Boeing 777-9', len: 76.7, span: 71.8 }, f18: { n: 'F/A-18C', len: 17.1, span: 11.4 }, cb: { n: 'Thunderstorm', len: 0, span: 0 } };
const typA = v => v <= 150 ? 'c172' : 'a321', typB = v => v <= 150 ? 'c172' : 'b779';

/* ---------- Grundformeln ---------- */
const relV = (a, b, ang) => Math.sqrt(a * a + b * b - 2 * a * b * _c(ang));                       // Betrag der Relativgeschwindigkeit, ang = Winkel zwischen den Kursen
const colB = (a, b, ang) => Math.atan2(b * _s(ang), a - b * _c(ang)) / _D;                          // Seitenpeilung des anderen auf Kollisionskurs (Grad neben der Nase)
const leadA = (a, b, ang) => { const q = b * _s(ang) / a; return Math.abs(q) > 1 ? NaN : Math.asin(q) / _D; };   // Vorhalt beim Abfangen, ang = Kurs des Ziels gegen die Sichtlinie
const slowX = (v0, v1, m) => m / 60 / (1 / v1 - 1 / v0);                                           // Strecke vor dem Punkt, auf der langsamer geflogen wird (NM)
const viewAng = (len, nm) => 2 * Math.atan(len / 2 / (nm * 1852)) / _D;                            // Sehwinkel in Grad

/* ---------- Wege ---------- */
const NS = 480;
const at = (P, t) => { const n = P.length - 1, f = _cl(t / (P[n].t || 1) * n, 0, n), i = Math.min(n - 1, Math.floor(f)), u = f - i, a = P[i], b = P[i + 1], m = k => a[k] + (b[k] - a[k]) * u; return { t, x: m('x'), z: m('z'), e: m('e'), n: m('n'), h: m('h'), al: m('al'), hv: a.hv === undefined ? undefined : m('hv'), trk: a.trk + w180(b.trk - a.trk) * u, bank: m('bank'), gs: m('gs') }; };
const last = P => P[P.length - 1];
// f(t) → { e, n, h, trk, gs, bank, al }; o = Nullpunkt im Bild, off = seitlicher Versatz im Bild (NM nach rechts, nur gezeichnet)
function track(o, T, f, off, tr) { const P = []; for (let i = 0; i <= NS; i++) { const t = T * i / NS, q = f(t); P.push({ bank: 0, al: 0, ...q, t, x: o.x + (q.e + (off || 0) * _c(tr || 0)) * NMK, z: o.z - (q.n - (off || 0) * _s(tr || 0)) * NMK }); } return P; }
// kleinster Abstand zweier Wege: { t, d, e, n } (e, n = Lage des anderen vom eigenen aus)
function cpaOf(A, B) {
  let r = { d: 1e9 }; for (let i = 0; i < A.length - 1; i++) {
    const x = B[i].e - A[i].e, y = B[i].n - A[i].n, dx = B[i + 1].e - A[i + 1].e - x, dy = B[i + 1].n - A[i + 1].n - y, q = dx * dx + dy * dy, u = q > 1e-14 ? _cl(-(x * dx + y * dy) / q, 0, 1) : 0, e = x + dx * u, n = y + dy * u, d = Math.hypot(e, n);
    if (d < r.d - 1e-9) r = { d, e, n, t: A[i].t + (A[i + 1].t - A[i].t) * u };
  } return r;
}
// Lage zum Zeitpunkt t: Abstand, Seitenpeilung (rechts +), Annäherungsgeschwindigkeit, Höhenunterschied
function rel(F, t) {
  const a = at(F.P, t), b = at(F.Q, t), e = b.e - a.e, n = b.n - a.n, d = Math.hypot(e, n), ve = b.gs * _s(b.trk) - a.gs * _s(a.trk), vn = b.gs * _c(b.trk) - a.gs * _c(a.trk);
  const tb = Math.atan2(e, n) / _D; return { a, b, d, tb: (tb + 360) % 360, brg: d > 1e-4 ? w180(tb - a.trk) : 0, vc: d > 1e-6 ? -(e * ve + n * vn) / d : 0, vr: Math.hypot(ve, vn), ve, vn, dh: b.h - a.h };
}

/* ---------- Die Fälle ---------- */
const I = (k, n, a, b, st, d, f) => ({ k, n, a, b, st, d, f });
const deg = v => N1(v) + '°', sgn = (v, r, l) => v ? N1(Math.abs(v)) + '° ' + (v > 0 ? r : l) : 'none';
const lineF = (o, s0, v, trk, h) => t => { const al = s0 + v * t / 3600; return { e: al * _s(o.trk), n: al * _c(o.trk), al, trk, gs: Math.abs(v), h: typeof h === 'function' ? h(t) : h }; };
function base(L, vmax) { return L <= WEST.max && vmax <= 320 ? { o: WEST, ha: LW + 1000, hb: LW } : { o: ALPS, ha: vmax > 200 ? 35000 : LA + 1000, hb: vmax > 200 ? 34000 : LA }; }
const CASES = {
  opp: { g: 'line', n: 'Head-on', views: ['over', 'side', 'top', 'rel', 'eye'], view: 'over',
    ins: [I('d', 'Distance apart', 20, 200, 5, 150, nmS), I('a', 'Your TAS', 80, 500, 10, 450, kt), I('b', 'Other TAS', 80, 500, 10, 480, kt), I('w', 'Wind', -100, 100, 10, 0, v => v ? F0(Math.abs(v)) + ' kt ' + (v > 0 ? 'tail' : 'head') : 'calm')],
    fly(v) {
      const w = _cl(v.w, -v.a * 0.7, v.b * 0.7), ga = v.a + w, gb = v.b - w, vc = ga + gb, tm = v.d / vc * 3600, x = ga * tm / 3600, B = base(v.d, Math.max(v.a, v.b)), T = Math.min(tm * 1.18, 203 / ga * 3600), off = v.d * 0.03;
      return { o: B.o, T, tm, x, vc, ga, gb, span: v.d, P: track(B.o, T, lineF(B.o, 0, ga, B.o.trk, B.ha), off, B.o.trk), Q: track(B.o, T, lineF(B.o, v.d, -gb, B.o.trk + 180, B.hb), -off, B.o.trk), ends: [0, v.d], w,
        txt: `They meet after ${mnS(tm)}, ${nmS(x)} from your start`, short: 'Meeting point', how: [...(w ? [['Groundspeeds', `${v.a} ${w > 0 ? '+' : '−'} ${Math.abs(w)} = ${F0(ga)} kt and ${v.b} ${w > 0 ? '−' : '+'} ${Math.abs(w)} = ${F0(gb)} kt`]] : []), ['Closing speed', `${F0(ga)} + ${F0(gb)} = ${F0(vc)} kt`], ['Time', `${v.d} ÷ ${F0(vc)} × 60 = ${mnS(tm)}`], ['Place', `${F0(ga)} × ${N1(tm / 60)} ÷ 60 = ${nmS(x)}`]] };
    } },
  same: { g: 'line', n: 'Overtake', views: ['over', 'side', 'top', 'rel', 'eye'], view: 'over',
    ins: [I('d', 'Other is ahead by', 2, 60, 1, 20, nmS), I('a', 'Your groundspeed', 80, 500, 10, 480, kt), I('b', 'Other groundspeed', 80, 500, 10, 420, kt)],
    fly(v) {
      const vc = v.a - v.b, tm = vc > 0 ? v.d / vc * 3600 : Infinity, x = v.a * tm / 3600, far = !(x <= 195), T = far ? 185 / Math.max(v.a, v.b) * 3600 * (1 - v.d / 190 * (vc > 0 ? 0 : 1)) : Math.min(tm * 1.15, 203 / v.a * 3600), B = base(Math.max(v.a * T / 3600, v.d + v.b * T / 3600), Math.max(v.a, v.b)), sp = Math.max(v.a * T / 3600, v.d + v.b * T / 3600), off = sp * 0.03;
      return { o: B.o, T, tm, x, vc, ga: v.a, gb: v.b, span: sp, far, P: track(B.o, T, lineF(B.o, 0, v.a, B.o.trk, B.ha), off, B.o.trk), Q: track(B.o, T, lineF(B.o, v.d, v.b, B.o.trk, B.ha === 35000 ? 33000 : B.hb), -off, B.o.trk), ends: [0, v.d],
        txt: vc <= 0 ? (vc ? 'You never catch up, the gap grows' : 'Same speed: the gap stays') : far ? `You catch up after ${tm > 7200 ? N1(tm / 3600) + ' h' : F0(tm / 60) + ' min'} and ${F0(x)} NM, beyond this map` : `You catch up after ${mnS(tm)}, ${nmS(x)} from your start`, short: 'Overtaking point',
        how: vc > 0 ? [['Closing speed', `${v.a} − ${v.b} = ${vc} kt`], ['Time', `${v.d} ÷ ${vc} × 60 = ${mnS(tm)}`], ['Place', `${v.a} × ${N1(tm / 60)} ÷ 60 = ${nmS(x)}`]] : [['Closing speed', `${v.a} − ${v.b} = ${N1(vc, 0)} kt`], ['Time', 'Never']] };
    } },
  gap: { g: 'line', n: 'Minutes behind', views: ['over', 'side', 'top', 'rel', 'eye'], view: 'over',
    ins: [I('m', 'You are behind by', 1, 10, 1, 5, v => v + ' min'), I('a', 'Your groundspeed', 360, 500, 10, 480, kt), I('b', 'Other groundspeed', 360, 500, 10, 440, kt), I('d', 'Distance to the next point', 40, 180, 10, 180, nmS)],
    fly(v) {   // t = 0: du über dem ersten Punkt, der andere war dort vor m Minuten
      const g0 = v.b * v.m / 60, tA = v.d / v.a * 3600, tB = v.d / v.b * 3600 - v.m * 60, m1 = v.m + v.d / v.a * 60 - v.d / v.b * 60, vc = v.a - v.b, tm = vc > 0 ? g0 / vc * 3600 : Infinity, pass = tm < tA, B = base(200, Math.max(v.a, v.b, 330)), sp = Math.max(v.d, g0 + 5), off = sp * 0.03, T = tA;
      const keep = (s0, w) => t => lineF(B.o, s0, w, B.o.trk, B.ha)(t), stop = t => { const q = keep(g0, v.b)(t); return q; };
      return { o: B.o, T, tm: tA, x: v.d, vc, ga: v.a, gb: v.b, g0, m1, pass, span: sp, P: track(B.o, T, keep(0, v.a), off, B.o.trk), Q: track(B.o, T, t => ({ ...stop(t), h: 33000 }), -off, B.o.trk), ends: [0, v.d], fix: v.d, tB,
        txt: pass ? 'You overtake before the next point' : `At the next point you are ${N1(m1)} min behind`, short: 'Next point',
        how: [['Other needs', `${v.d} ÷ ${v.b} × 60 = ${N1(v.d / v.b * 60)} min`], ['You need', `${v.d} ÷ ${v.a} × 60 = ${N1(v.d / v.a * 60)} min`], ['Difference', `${N1(v.d / v.b * 60 - v.d / v.a * 60)} min`], ['Behind', `${v.m} − ${N1(v.d / v.b * 60 - v.d / v.a * 60)} = ${N1(m1)} min`]].map(([a, b]) => [a, b.replace('− −', '+ ')]) };
    } },
  slow: { g: 'line', n: 'Lose time', views: ['over', 'side', 'top', 'rel'], view: 'over',
    ins: [I('v0', 'Normal groundspeed', 300, 500, 10, 480, kt), I('v1', 'Reduced groundspeed', 240, 480, 10, 420, kt), I('m', 'Arrive later by', 1, 6, 0.5, 2, v => N1(v) + ' min'), I('x', 'Reduce at', 10, 180, 1, 112, v => nmS(v) + ' to go')],
    fly(v) {   // rosa bremst x NM vor dem Punkt, der grüne «Plan» bleibt schnell
      const D = 180, x = Math.min(v.x, D), v1 = Math.min(v.v1, v.v0 - 10), need = slowX(v.v0, v1, v.m), t1 = (D - x) / v.v0 * 3600, T = t1 + x / v1 * 3600, tP = D / v.v0 * 3600, late = (T - tP) / 60, B = base(200, 400), off = D * 0.03, o = B.o;
      const f = t => { const al = t < t1 ? v.v0 * t / 3600 : D - x + v1 * (t - t1) / 3600; return { e: al * _s(o.trk), n: al * _c(o.trk), al, trk: o.trk, gs: t < t1 ? v.v0 : v1, h: 35000 }; };
      return { o, T, tm: T, x: D, vc: v.v0 - v1, ga: v.v0, gb: v1, need, late, t1, span: D, ghost: true, P: track(o, T, f, off, o.trk), Q: track(o, T, t => { const al = Math.min(D * 1.04, v.v0 * t / 3600); return { e: al * _s(o.trk), n: al * _c(o.trk), al, trk: o.trk, gs: v.v0, h: 35000 }; }, -off, o.trk), ends: [0, D], fix: D, cut: D - x,
        txt: `You arrive ${N1(late)} min later${Math.abs(late - v.m) < 0.06 ? ', as asked' : `, asked: ${N1(v.m)} min`}`, short: 'The point',
        how: [['One mile slow costs', `3600 ÷ ${v1} − 3600 ÷ ${v.v0} = ${N1(3600 / v1 - 3600 / v.v0, 2)} s`], ['To lose', `${N1(v.m)} min = ${F0(v.m * 60)} s`], ['Reduce at', `${F0(v.m * 60)} ÷ ${N1(3600 / v1 - 3600 / v.v0, 2)} = ${F0(need)} NM to go${need > D ? ' (more than this map)' : ''}`]] };
    } },
  vert: { g: 'line', n: 'Climb and descend', views: ['side', 'over', 'top', 'eye'], view: 'side',
    ins: [I('d', 'Distance apart', 15, 60, 1, 40, nmS), I('dh', 'Other is above by', 2000, 10000, 500, 5000, v => F0(v) + ' ft'), I('ra', 'You climb', 0, 3000, 100, 1500, v => F0(v) + ' ft/min'), I('rb', 'Other descends', 0, 3000, 100, 2000, v => F0(v) + ' ft/min')],
    fly(v) {
      const hv = L => { for (const p of L) p.hv = p.h > 24000 ? 24000 + (p.h - 24000) * 3 : p.h; return L; };   // im Bild dreifach, sonst sieht man das Steigen kaum
      const a = 420, b = 440, vc = a + b, th = v.d / vc * 3600, r = v.ra + v.rb, tv = r ? v.dh / r * 60 : Infinity, dz = r * th / 60 - v.dh, o = ahead2(ALPS, 95), T = th * 1.25, h0 = 24000, off = v.d * 0.03, dv = tv < Infinity ? v.d - vc * tv / 3600 : NaN;
      return { o, T, tm: th, x: a * th / 3600, vc, ga: a, gb: b, th, tv, dz, dv, r, span: v.d, P: hv(track(o, T, lineF(o, 0, a, o.trk, t => h0 + v.ra * t / 60), off, o.trk)), Q: hv(track(o, T, lineF(o, v.d, -b, o.trk + 180, t => h0 + v.dh - v.rb * t / 60), -off, o.trk)), ends: [0, v.d],
        txt: Math.abs(dz) < 1000 ? `You pass with only ${F0(Math.abs(dz) / 10) * 1 * 10 || 0} ft between you` : dz > 0 ? `Levels cross ${nmS(Math.max(0, dv))} before you pass, then ${F0(Math.round(dz / 10) * 10)} ft apart` : `You pass ${F0(Math.round(-dz / 10) * 10)} ft below, before the levels cross`, short: 'Passing', tight: Math.abs(dz) < 1000,
        how: [['Vertical closing', `${F0(v.ra)} + ${F0(v.rb)} = ${F0(r)} ft/min`], ['Same level after', r ? `${F0(v.dh)} ÷ ${F0(r)} = ${mnS(tv)}` : 'never'], ['Closing speed', `${a} + ${b} = ${vc} kt`], ['You pass after', `${v.d} ÷ ${vc} × 60 = ${mnS(th)}`]] };
    } },
  cross: { g: 'cross', n: 'Crossing', views: ['over', 'top', 'rel', 'eye'], view: 'over',
    ins: [I('a', 'Your speed', 80, 500, 10, 450, kt), I('b', 'Other speed', 80, 500, 10, 450, kt), I('ang', 'Angle between the tracks', 20, 180, 5, 90, deg), I('s', 'Other reaches the crossing', -60, 60, 5, 0, v => v ? Math.abs(v) + ' s ' + (v > 0 ? 'after you' : 'before you') : 'with you'), I('n', 'You reach the crossing in', 40, 300, 10, 180, tmS), I('turn', 'You turn', -60, 60, 5, 0, v => sgn(v, 'right', 'left')), I('dv', 'You change speed by', -60, 60, 10, 0, v => v ? (v > 0 ? '+' : '−') + Math.abs(v) + ' kt' : 'no'), I('tt', 'You act after', 0, 240, 5, 20, tmS)],
    fly: v => flyCross(v) },
  cell: { g: 'cross', n: 'Storm', views: ['over', 'top', 'rel', 'eye'], view: 'over',
    ins: [I('a', 'Your speed', 200, 480, 10, 300, kt), I('b', 'Storm moves with', 0, 60, 5, 40, kt), I('ang', 'Angle between the tracks', 20, 160, 5, 90, deg), I('s', 'Storm centre reaches your track', -900, 900, 60, 0, v => v ? Math.round(Math.abs(v) / 60) + ' min ' + (v > 0 ? 'after you' : 'before you') : 'with you'), I('turn', 'You turn', -40, 40, 5, 0, v => sgn(v, 'right', 'left'))],
    fly: v => flyCross({ n: 900, dv: 0, tt: 30, ...v }, true) },
  icpt: { g: 'cross', n: 'Intercept', views: ['over', 'top', 'rel', 'eye'], view: 'over',
    ins: [I('d', 'Target distance', 10, 50, 1, 30, nmS), I('a', 'Fighter speed', 300, 600, 10, 540, kt), I('b', 'Target speed', 200, 500, 10, 420, kt), I('ang', 'Target track against the line of sight', 0, 180, 5, 90, deg)],
    fly(v) {
      const o = MID, LOS = 40, h = 33000, bt = LOS - v.ang, lead = leadA(v.a, v.b, v.ang), vc = isNaN(lead) ? -1 : v.a * _c(lead) - v.b * _c(v.ang), ok = vc > 5, tL = ok ? v.d / vc * 3600 : Infinity, hd = ok ? LOS - lead : LOS;
      const s0 = v.d / 2 + (ok ? v.a * tL / 7200 : 8), e0 = -s0 * _s(20) * 0.6, n0 = -s0 * 0.55, tE = v.d * _s(LOS), tN = v.d * _c(LOS), tg = t => ({ e: e0 + tE + v.b * t / 3600 * _s(bt), n: n0 + tN + v.b * t / 3600 * _c(bt), trk: bt, gs: v.b, h });
      // Hundekurve: immer genau auf das Ziel zu
      const dt = 0.5, U = [{ e: e0, n: n0, trk: LOS }]; let tP = Infinity, tE2 = Infinity; for (let k = 1; k * dt <= 1500; k++) { const p = U[k - 1], q = tg((k - 0.5) * dt), h1 = Math.atan2(q.e - p.e, q.n - p.n) / _D; U.push({ e: p.e + v.a * dt / 3600 * _s(h1), n: p.n + v.a * dt / 3600 * _c(h1), trk: h1 }); const g = tg(k * dt); const g0 = Math.hypot(g.e - U[k].e, g.n - U[k].n); if (g0 < 0.2) { tE2 = k * dt; tP = tE2 + g0 / Math.max(5, v.a - v.b * _c(h1 - bt)) * 3600; break; } }
      const pure = v.pure ? 1 : 0, tm = pure || !ok ? tP : tL, T = Math.min(tm * 0.975, pure || !ok ? tE2 : Infinity, 78 / Math.max(v.a, v.b) * 3600), pp = t => { const k = _cl(t / dt, 0, U.length - 1.001), i = Math.floor(k), u = k - i, a = U[i], b = U[i + 1]; return { e: a.e + (b.e - a.e) * u, n: a.n + (b.n - a.n) * u, trk: a.trk + w180(b.trk - a.trk) * u, gs: v.a, h }; };
      const lf = t => ({ e: e0 + v.a * t / 3600 * _s(hd), n: n0 + v.a * t / 3600 * _c(hd), trk: hd, gs: v.a, h });
      const F = { o, T, tm, tL, tP, lead, ok, vc, span: v.d, own: 'f18', oth: 'a321', P: track(o, T, pure || !ok ? pp : lf), Q: track(o, T, tg), hit: true, icpt: true };
      { const L = [...F.P, ...F.Q], c = k => (Math.min(...L.map(p => p[k])) + Math.max(...L.map(p => p[k]))) / 2, dx = o.x - c('x'), dz = o.z - c('z'); for (const p of L) { p.x += dx; p.z += dz; } }   // Bild in die Mitte der Karte
      F.cpa = cpaOf(F.P, F.Q); F.txt = !ok ? (tP < 1e9 ? `No lead works. The tail chase takes ${mnS(tP)}` : 'No lead works, the target gets away') : pure ? (tP < 1e9 ? `Pointing at it: ${mnS(tP)} instead of ${mnS(tL)}` : 'Pointing at it, you never get there') : `Intercept after ${mnS(tL)} with ${N1(Math.abs(lead), 0)}° lead`;
      F.how = ok ? [['Lead angle', `sin lead = ${v.b} × sin ${v.ang}° ÷ ${v.a}, lead = ${N1(lead, 0)}°`], ['Closing speed', `${F0(v.a * _c(lead))} ${v.b * _c(v.ang) < 0 ? '+' : '−'} ${F0(Math.abs(v.b * _c(v.ang)))} = ${F0(vc)} kt`], ['Time', `${v.d} ÷ ${F0(vc)} × 60 = ${mnS(tL)}`], ['Pointing at it', tP < 1e9 ? mnS(tP) : 'never']] : [['Lead angle', 'No solution: the target is too fast']];
      return F;
    } },
};
const ahead2 = (o, d) => { const p = ahead(o, o.trk, d); return { ...o, x: p.x, z: p.z }; };
const OWN = 20;   // eigener Kurs beim Kreuzen, der andere kommt von rechts
function flyCross(v, cell) {
  const jet = Math.max(v.a, cell ? 0 : v.b), o = cell ? { x: -18, z: -28 } : jet <= 150 ? LOW : MID, h = cell ? 24000 : jet <= 150 ? 6500 : jet <= 280 ? 17000 : 35000, tb = OWN - v.ang, dt = 0.5, tot = Math.max(v.n, v.n + v.s) * 1.9 + 40, tt = Math.min(v.tt || 0, v.n);
  let e = -v.a * v.n / 3600 * _s(OWN), n = -v.a * v.n / 3600 * _c(OWN), trk = OWN, gs = v.a; const nb = v.b * (v.n + v.s) / 3600, A = [], B = [], end = OWN + v.turn, bmax = jet <= 150 ? 18 : 25, w = v.turn || v.dv ? tt : 1e9, om = Math.min(3, G0 * Math.tan(bmax * _D) / (v.a * KT) / _D); let bank = 0;
  for (let k = 0; k * dt <= tot; k++) { const t = k * dt; A.push({ t, e, n, trk, gs, bank, h }); B.push({ t, e: (-nb + v.b * t / 3600) * _s(tb), n: (-nb + v.b * t / 3600) * _c(tb), trk: tb, gs: v.b, h, bank: 0 });
    let r = 0; if (t >= w) { r = _cl(end - trk, -om * dt, om * dt); gs += _cl(v.a + v.dv - gs, -1.5 * dt, 1.5 * dt); } const bk = Math.abs(r) > 1e-6 ? Math.sign(r) * bmax : 0; bank += _cl(bk - bank, -5 * dt, 5 * dt); trk += r / 2; e += gs * dt / 3600 * _s(trk); n += gs * dt / 3600 * _c(trk); trk += r / 2; }
  const c = cpaOf(A, B), hitD = jet <= 150 ? 0.03 : 0.05, hit = !cell && c.d < hitD, T = hit ? c.t - Math.max(2.5, c.t * 0.035) : Math.min(tot - 1, Math.max(c.t * 1.3 + 5, cell ? v.n * 1.15 : 0)), pick = L => track(o, T, t => { const i = Math.min(L.length - 2, Math.floor(t / dt)), u = t / dt - i, a = L[i], b = L[i + 1]; return { e: a.e + (b.e - a.e) * u, n: a.n + (b.n - a.n) * u, trk: a.trk + (b.trk - a.trk) * u, gs: a.gs + (b.gs - a.gs) * u, bank: a.bank, h }; });
  const F = { o, T, tm: c.t, cpa: c, hit, cell: !!cell, vr: relV(v.a, v.b, v.ang), P: pick(A), Q: pick(B), oth: cell ? 'cb' : undefined, tt, act: !!(v.turn || v.dv), R: 7 };
  const i = Math.min(A.length - 1, Math.round(c.t / dt)), lr = (c.e * _s(A[i].trk) + c.n * _c(A[i].trk)); F.span = Math.max(Math.hypot(A[0].e - B[0].e, A[0].n - B[0].n), 1); F.sep = cell ? 20 : jet <= 150 ? 0 : 5;
  // geht der andere vorn oder hinten durch? Entscheidend ist, wer den Kreuzungspunkt der (neuen) Wege zuerst überfliegt
  F.front = passAhead(A, B); F.head = v.ang >= 160;
  const d = c.d, ds = d < 0.95 && !cell ? N1(d * 1852 / 100, 0) * 100 + ' m' : nmS(d); F.dTxt = ds; F.side = lr;
  F.txt = cell ? (d < F.R ? 'You fly into the storm' : `You miss the centre by ${nmS(d)}${d < 20 ? ', too close' : ''}`) : hit ? `${tmS(c.t - T)} to go, and it never moved in your window` : `Closest: ${ds}. ${F.head ? 'You pass side by side' : F.front ? 'It passes in front of you' : 'It passes behind you'}`;
  F.how = [['Speed across', `your speed and theirs as arrows: ${F0(F.vr)} kt relative`], ...(v.s === 0 && !F.act && !cell ? [['Bearing', `${N1(colB(v.a, v.b, v.ang), 0)}° right, and it stays there`]] : []), ['Closest point', `${ds} after ${tmS(c.t)}`]];
  return F;
}
// kreuzt der andere vor der eigenen Nase? Seitenpeilung wechselt im vorderen Halbkreis die Seite (oder steht am nächsten Punkt vorn)
function passAhead(A, B) { let s0 = 0; for (let i = 0; i < A.length; i++) { const e = B[i].e - A[i].e, n = B[i].n - A[i].n, r = e * _c(A[i].trk) - n * _s(A[i].trk), f = e * _s(A[i].trk) + n * _c(A[i].trk), s = Math.sign(Math.round(r * 1e5)); if (s0 && s && s !== s0) return f > 0; if (s) s0 = s; } const c = cpaOf(A, B), i = Math.min(A.length - 1, Math.round(c.t * 2)), k = A[i].trk; return c.e * _s(k) + c.n * _c(k) > 0; }
const KEYS = Object.keys(CASES), defs = k => { const v = {}; for (const i of CASES[k].ins) v[i.k] = i.d; if (k === 'icpt') v.pure = 0; return v; };
const tidy = (k, v) => k === 'cross' && v.s < -0.6 * v.n ? { ...v, s: -Math.floor(0.6 * v.n / 5) * 5 } : v;   // der andere ist am Anfang noch vor dem Kreuzungspunkt
function fly(k, v) { v = tidy(k, { ...defs(k), ...v }); const F = CASES[k].fly(v); F.k = k; F.v = v; F.g = CASES[k].g; F.own = F.own || typA(k === 'slow' ? v.v0 : k === 'vert' ? 420 : v.a); F.oth = F.oth || (k === 'slow' ? 'a321' : typB(k === 'vert' ? 440 : v.b)); if (!F.cpa) F.cpa = cpaOf(F.P, F.Q); return F; }
const minScan = 12.5;   // Sekunden vom Sehen bis zur Wirkung (FAA AC 90-48)
