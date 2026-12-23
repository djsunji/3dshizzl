// Rechenkern (ohne three.js, auch mit node prüfbar): Bimetallschalter und Thermoelement, elektrische Schleife, Gasschleife, Doppelschleife,
// Rauchmelder, Löschflasche, zwei Flaschen für zwei Triebwerke, Frachtraum, Abfalleimer der Toilette, Handlöscher.
// Temperaturen in °C, Drücke in psi, Zeiten in s (Frachtraum in min), Konzentrationen in Volumenprozent.
const R = (function () {
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* ---------- Punktmelder ---------- Bimetall schaltet bei fester Temperatur, Thermoelement misst den Unterschied zweier Lötstellen */
  const SP = { on: 230, off: 205, n: 4, uv: 0.041, ohm: 5, ma: 4, tauH: 1.5, tauR: 26, tauB: 4 };
  const AIR = { cold: () => 60, slow: t => Math.min(320, 60 + 5 * t), fire: t => 60 + 640 * (1 - Math.exp(-t / 1.2)) };   // Luft am Melder nach der Zeit
  const newSpot = () => ({ t: 0, air: 60, hot: 60, ref: 60, bi: 60, closed: false, ma: 0, relay: false });
  function spotStep(s, dt, sc) {
    while (dt > 0) { const h = Math.min(dt, 0.05); dt -= h; s.t += h; s.air = AIR[sc](s.t); s.hot += (s.air - s.hot) * (1 - Math.exp(-h / SP.tauH)); s.ref += (s.air - s.ref) * (1 - Math.exp(-h / SP.tauR)); s.bi += (s.air - s.bi) * (1 - Math.exp(-h / SP.tauB)); s.closed = s.closed ? s.bi > SP.off : s.bi >= SP.on; }
    s.ma = SP.n * SP.uv * Math.max(0, s.hot - s.ref) / SP.ohm; s.relay = s.ma >= SP.ma; return s;
  }

  /* ---------- Elektrische Schleife ---------- Leitwert des Kerns über die ganze Länge aufsummiert, Alarm bei G ≥ 1 (100 Ω) */
  const LO = { base: 60, ref: 100, melt: 230, tSet: 200, k: 25 };
  const gT = T => Math.exp((T - LO.tSet) / LO.k), gS = T => 0.0004 + 60 / (1 + Math.exp(-(T - LO.melt) / 2.2));
  const coreG = (type, T) => type === 'salt' ? gS(T) : gT(T);
  // o: { type: 'salt'|'therm', T: Temperatur im erhitzten Stück, len: Anteil der Länge, fault: ''|'cut'|'short', chk: 'r'|'rc' }
  function loop(o) {
    const g = o.len * coreG(o.type, o.T) + (1 - o.len) * coreG(o.type, LO.base), G = o.fault === 'short' ? 200 : g, r = LO.ref / G, cap = 1 + 3 * smooth(g, 0.02, 1.2);   // Kapazität wächst nur mit der Hitze, nicht mit einem Kurzschluss
    const low = r <= LO.ref, short = o.fault === 'short'; const fire = low && (!short || o.chk === 'r' || g >= 1), fault = short && !fire;
    return { r: clamp(r, 0.4, 1e6), cap, fire, fault, open: o.fault === 'cut' };
  }
  const trip = (type, len) => { let a = 60, b = 900; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (loop({ type, T: m, len, fault: '', chk: 'r' }).fire) b = m; else a = m; } return b; };

  /* ---------- Gasschleife ---------- Helium drückt nach der mittleren Temperatur, der Kern gibt bei örtlicher Hitze Wasserstoff ab. 1 = Druck bei 20 °C */
  const GA = { alarm: 1.6, integ: 0.5, h2a: 420, h2b: 560 };
  const GSC = { norm: { all: 60, spot: 60 }, all: { all: 230, spot: 230 }, spot: { all: 70, spot: 700 }, leak: { all: 60, spot: 60 }, cold: { all: -50, spot: -50 } };
  const newGas = () => ({ all: 60, spot: 60, he: 1, h2: 0, p: 1.14, fire: false, fault: false });
  function gasStep(s, dt, sc) {
    const q = GSC[sc], k = 1 - Math.exp(-dt / 1.6); s.all += (q.all - s.all) * k; s.spot += (q.spot - s.spot) * k; if (sc === 'leak') s.he *= Math.exp(-dt / 1.4); else s.he += (1 - s.he) * (1 - Math.exp(-dt / 0.6));
    const H = Math.max(smooth(s.spot, GA.h2a, GA.h2b), smooth(s.all, GA.h2a, GA.h2b)); s.h2 += (H * 0.9 - s.h2) * (1 - Math.exp(-dt / 0.8)); s.p = s.he * (((s.all * 0.94 + s.spot * 0.06) + 273) / 293 + s.h2); s.fire = s.p >= GA.alarm; s.fault = s.p < GA.integ; return s;
  }

  /* ---------- Doppelschleife ---------- a, b: 'ok' | 'fire' | 'fault'; both: beide Schleifen sind innert 5 s ausgefallen */
  function logic(a, b, both) {
    if (a === 'fire' && b === 'fire') return { fire: true, why: 'both' }; if (a === 'fault' && b === 'fault') return both ? { fire: true, why: 'burnt' } : { fire: false, why: 'inop' };
    if (a === 'fault' || b === 'fault') { const f = a === 'fire' || b === 'fire'; return { fire: f, why: f ? 'single' : 'degraded' }; } return { fire: false, why: a === 'fire' || b === 'fire' ? 'one' : 'none' };
  }

  /* ---------- Rauchmelder ---------- d: Dichte 0..1. Streulicht mag grosse Teilchen, Ionisation kleine */
  const SM = { smoke: { ph: 1, io: 0.42, size: 1, n: 'Smouldering fire' }, flame: { ph: 0.35, io: 1, size: 0.45, n: 'Flaming fire' }, dust: { ph: 0.75, io: 0.5, size: 1.5, n: 'Dust' }, dew: { ph: 0.9, io: 0.8, size: 1.2, n: 'Mist' } }, SA = 0.3;
  const smoke = (k, d) => { const q = SM[k], ph = q.ph * d, io = 1 / (1 + 1.45 * q.io * d); return { ph, io, phA: ph >= SA, ioA: io <= 0.7 }; };

  /* ---------- Löschflasche ---------- Halon 1301, mit Stickstoff auf 600 psi bei 21 °C gefüllt */
  const BO = { p21: 600, relief: 96, empty: 0.9, min: 250 };
  const vap = T => 214 * Math.exp(2000 * (1 / 294 - 1 / (T + 273))), n2 = T => 401 * (T + 273) / 294;
  const pBot = (T, m) => Math.max(0, (vap(T) + n2(T)) * (m === undefined ? 1 : m) - 15);
  const newBot = () => ({ T: 21, m: 1, t: -1, how: '', p: 600, sq: 0, jet: 0, red: false, yel: false, low: false });
  // how: '' | 'squib' | 'relief' | 'leak'; t läuft seit dem Auslösen
  function botStep(s, dt, Tw) {
    s.T += (Tw - s.T) * (1 - Math.exp(-dt / 0.9)); if (!s.how && s.m > 0.05 && s.T >= BO.relief) { s.how = 'relief'; s.t = 0; } s.jet = 0;
    if (s.t >= 0) { s.t += dt; const m0 = s.m, tau = s.how === 'squib' ? 0.3 : s.how === 'relief' ? 0.8 : 1.6; if (s.how !== 'squib' || s.t > 0.02) s.m *= Math.exp(-dt / tau); if (s.m < 0.004) s.m = 0; s.jet = s.how === 'leak' ? 0 : clamp((m0 - s.m) / Math.max(1e-6, dt) * 0.4, 0, 1); if (s.t > 0.05) { if (s.how === 'relief') s.red = true; if (s.how === 'squib') s.yel = true; } }
    s.p = s.m ? pBot(s.T, s.m) : 0; s.low = s.p < BO.min; return s;
  }

  /* ---------- Zwei Flaschen, zwei Triebwerke ---------- */
  const SY = { need: 6, hold: 0.5, dose: 14, run: 4.5 };
  const newSys = e => ({ eng: e || 1, t: 0, n: 1, hand: false, fire: 1, c: 0, ok: 0, m: [1, 1], sh: [-1, -1], best: 0, out: false, re: false, q: 0, cut: 0 });
  function sysAct(s, a) { if (a === 'pb') { if (!s.hand) { s.hand = true; } } else { const i = a === 'ag1' ? 0 : 1; if (!s.hand) return false; if (s.sh[i] < 0 && s.m[i] > 0) s.sh[i] = 0; } return true; }
  function sysStep(s, dt) {
    while (dt > 1e-9) {
      const h = Math.min(dt, 0.02); dt -= h; s.t += h; if (s.hand) { s.n += (0.08 - s.n) * (1 - Math.exp(-h / SY.run)); s.cut += h; } let q = 0;
      for (let i = 0; i < 2; i++) if (s.sh[i] >= 0) { s.sh[i] += h; const a = s.m[i]; s.m[i] = Math.max(0, a - h / 0.9); q += (a - s.m[i]) / h * SY.dose; }
      s.q = q; s.c = Math.max(0, s.c + (q - s.c * (0.12 + 2.3 * s.n)) * h); s.best = Math.max(s.best, s.c); s.ok = s.c >= SY.need ? s.ok + h : 0; if (s.ok >= SY.hold) s.out = true;
      s.fire = clamp(s.fire + (s.out ? -1.6 : s.c > 2 ? 0.55 * (1 - s.c / 5) : 0.25) * h, 0.0, 1); if (!s.out) s.fire = Math.max(s.fire, 0.35);
    } return s;
  }

  /* ---------- Frachtraum ---------- Zeit in min. Erste Flasche schnell, zweite über einen Regler */
  const CA = { k: 6.4, leak: 1 / 55, min: 3, first: 5, slow: 3.6, dur: 150, start: 0.5, end: 240 };
  function cargo(o) {                                                          // o: { b2, vent } → Verlauf in Schritten von 0.5 min
    const L = CA.leak * (o.vent ? 5 : 1), q2 = CA.slow * CA.leak, C = [0], M1 = [1], M2 = [1], h = 0.05; let c = 0, m1 = 1, m2 = 1, end = null, t = 0;
    for (let i = 1; i <= CA.end * 2; i++) { for (let j = 0; j < 10; j++) { t += h; let q = 0; if (m1 > 0) { m1 = Math.max(0, m1 - h / 1.2); q += CA.k / 1.2; } if (o.b2 && t > 1 && m2 > 0) { m2 = Math.max(0, m2 - h / CA.dur); q += q2; } c += (q - c * L) * h; if (end === null && t > 3 && c < CA.min) end = t; } C.push(c); M1.push(m1); M2.push(o.b2 ? m2 : 1); }
    return { C, M1, M2, end: end === null ? CA.end : end };
  }
  const at = (A, t) => { const x = clamp(t * 2, 0, A.length - 1), i = Math.min(A.length - 2, Math.floor(x)); return lerp(A[i], A[i + 1], x - i); };

  /* ---------- Abfalleimer der Toilette ---------- Ablauf in s */
  const LV = { melt: 79, end: 40, on: 2 };
  const LVT = (function () { const h = 0.1, A = []; let tip = 24, fire = 0, sm = 0, m = 1, melt = null, al = null; for (let t = 0; t <= LV.end + 1e-6; t += h) { const tar = t < LV.on ? 0 : 1; if (melt === null) fire += (tar - fire) * h / 4.5; else fire = Math.max(0, fire - h * smooth(t - melt, 0.4, 2.5) / 2.2); tip += ((24 + 260 * fire) - tip) * h / 22; sm += ((t < LV.on ? 0 : melt !== null && t - melt > 3 ? 0.35 : 1) - sm) * h / 6; if (melt === null && tip >= LV.melt) melt = t; if (al === null && sm > 0.45) al = t; if (melt !== null) m = Math.max(0, m - h / 4); A.push({ t, tip, fire, sm, m, open: melt !== null, al: al !== null && sm > 0.4 }); } return { A, melt, al, top: Math.max(...A.map(q => q.tip)) }; })();
  function lav(t) { const x = clamp(t / 0.1, 0, LVT.A.length - 1), i = Math.min(LVT.A.length - 2, Math.floor(x)), a = LVT.A[i], b = LVT.A[i + 1], u = x - i, o = { open: a.open, al: a.al }; for (const k of ['t', 'tip', 'fire', 'sm', 'm']) o[k] = lerp(a[k], b[k], u); o.jet = o.open ? smooth(o.m, 0, 0.08) : 0; return o; }

  return { clamp, lerp, smooth, SP, newSpot, spotStep, LO, coreG, loop, trip, GA, newGas, gasStep, logic, SM, SA, smoke, BO, pBot, newBot, botStep, SY, newSys, sysAct, sysStep, CA, cargo, at, LV, LVT, lav };
})();
if (typeof module !== 'undefined') module.exports = R;
