// Rechenkern, auch mit node prüfbar: Zweitakter (Gaswechsel mit Kurbelkammer, Drehschieber und Resonanzauspuff), Viertakter zum Vergleich,
// Kolbenspiel und Fresser, Rotax 912 (Öl, Wasser, Zündkreise, Fehler), Getriebe mit Federn und Überlastkupplung.
// Vorbilder: Rotax 582 UL und Rotax 912 ULS. Lehrwerte sind im README genannt.
const R = (function () {
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u, smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const D = Math.PI / 180, mod = (a, n) => ((a % n) + n) % n;

  /* ---------- Zweitakter Rotax 582, ein Zylinder. th: Grad nach dem oberen Totpunkt ---------- */
  // Bohrung, Hub, Verdichtung, Drehschieber (öffnet 130° vor OT, schliesst 50° nach OT) und Zündung (18° vor OT) nach Rotax; Auslass und Überströmer sind Lehrwerte
  const TS = { bore: 76, stroke: 64, rod: 125, cr: 11.5, EO: 95, EC: 265, TO: 120, TC: 240, IO: 230, IC: 410, SP: 342, cc: 580.7, kw: 48, best: 6500, max: 6800 };
  const pos2 = th => { const a = th * D, r = TS.stroke / 2, l = TS.rod; return (r + l - r * Math.cos(a) - Math.sqrt(l * l - r * r * Math.sin(a) * Math.sin(a))) / TS.stroke; };   // 0 oben, 1 unten
  const xEO = pos2(TS.EO), xTO = pos2(TS.TO), exOpen = th => clamp((pos2(th) - xEO) / (1 - xEO), 0, 1), trOpen = th => clamp((pos2(th) - xTO) / (1 - xTO), 0, 1);
  const inOpen = th => { const u = mod(th - TS.IO, 360), w = TS.IC - TS.IO, k = 48; return u > w ? 0 : clamp(Math.min(u, w - u) / k, 0, 1); };
  // Welle im Auspuff: läuft mit fester Geschwindigkeit, darum hängt der Winkel ihrer Rückkehr von der Drehzahl ab. x in Rohrlängen, 0 = Schlitz
  const PIPE = { cone: 0.45, baffle: 1, back: 156 };                                // back: bei 6500 rpm ist der Druckstoss 150° nach dem Öffnen zurück
  const pipe = (th, rpm) => { const u = mod(th - TS.EO, 360), k = 2 / PIPE.back * TS.best / rpm, s = u * k; return { u, s, out: s < 1 ? s : -1, suck: s > PIPE.cone && s < 2 * PIPE.cone ? 2 * PIPE.cone - s : -1, push: s > 1 && s < 2 ? 2 - s : -1, tBack: PIPE.back * rpm / TS.best, tSuck: PIPE.back * PIPE.cone * rpm / TS.best }; };
  const pEx = (th, rpm, load) => { const w = pipe(th, rpm), g = (c, b) => Math.exp(-Math.pow((w.u - c) / b, 2)), b = rpm / TS.best; return 1.06 + load * (-0.34 * g(w.tSuck, 34 * b) + 0.62 * g(w.tBack, 15 * b)); };
  const memo2 = {};
  /* Eine Umdrehung in halben Graden: p Zylinder, pc Kurbelkammer (bar), f Anteil Frischgas, t Temperatur (K), lost Frischgas im Auspuff. o: { rpm, load, none, leak } */
  function two(o) {
    const rpm = Math.round(o.rpm / 50) * 50, load = Math.round(o.load * 20) / 20, key = [rpm, load, o.none ? 1 : 0].join(); if (memo2[key]) return memo2[key];
    const n = 720, h = 0.5, dt = h / (6 * rpm), ec = 1 / (TS.cr - 1), V = x => ec + x, Vc = x => 2.1 + 1 - x, G = 1.3, KIN = 75 * lerp(0.05, 1, Math.pow(load, 1.6)), KTR = 75, KEX = 130;
    const p = new Float32Array(n + 1), pc = new Float32Array(n + 1), f = new Float32Array(n + 1), t = new Float32Array(n + 1), lost = new Float32Array(n + 1), b = new Float32Array(n + 1), fl = [new Float32Array(n + 1), new Float32Array(n + 1), new Float32Array(n + 1)];
    let mc = 3 / 320, Tc = 330, x0 = pos2(0), m = V(x0) * 6 / 700, Tz = 700, mf = m * 0.6, W = 0, inM = 0, kept = 0, res = 0, spill = 0, mfb = 0;
    const q = (pu, pd, Tu) => pu > pd ? Math.sqrt(pu * (pu - pd)) / Math.sqrt(Tu) : 0;
    for (let c = 0; c < 9; c++) {
      W = 0; inM = 0; spill = 0; res = 0; let trapped = 0;
      for (let i = 0; i <= n; i++) {
        const th = i * h, x = pos2(th), Pc = mc * Tc / Vc(x), P = m * Tz / V(x), px = pEx(th, rpm, load);
        // Einlass durch den Drehschieber (auch zurück), Überströmen, Auslass (auch zurück)
        const ai = inOpen(th), dIn = KIN * ai * dt * (q(1, Pc, 300) - q(Pc, 1, Tc)), at = trOpen(th), dTr = KTR * at * dt * (q(Pc, P, Tc) - 0.4 * q(P, Pc, Tz)), ax = exOpen(th), dEx = KEX * ax * dt * (q(P, px, Tz) - 0.55 * q(px, P, 500));
        mc += dIn - dTr; inM += dIn; const Tin = dTr > 0 ? Tc : Tz; let H = m * Tz + G * dTr * Tin; m += dTr; if (dTr > 0) mf += dTr; else mf += dTr * mf / Math.max(m, 1e-6);
        const fr = clamp(mf / m, 0, 1);
        if (dEx > 0) { const g = fr * fr * (0.35 + 0.65 * fr) * 0.95; H -= G * dEx * Tz; m -= dEx; mf -= dEx * g; res += dEx * g; } else { const d = -dEx, g = Math.min(res, d); res -= g; H += G * d * lerp(600, 360, g / Math.max(d, 1e-9)); m += d; mf += g; }
        if (th === TS.EC) { trapped = mf; spill = res; }
        Tz = clamp(H / Math.max(m, 1e-6), 250, 3000);
        // Verbrennung und Volumenarbeit
        const xb = o.none ? 0 : clamp((th < 180 ? th + 360 : th) - TS.SP, 0, 60) / 58, wb = xb > 0 ? 1 - Math.exp(-5 * Math.pow(Math.min(1, xb), 2.6)) : 0; if (th < TS.SP && th > 180) mfb = mf; const live = th >= TS.SP || th < 60; b[i] = live ? wb : th > 180 ? 0 : 1;
        if (live && i > 0) { const w0 = b[i - 1], dq = Math.max(0, wb - w0); Tz += dq * mfb / m * 2050 * 0.92; mf = Math.max(0, mf - dq * mfb); }
        const xn = pos2(th + h); Tz *= Math.pow(V(x) / V(xn), G - 1); Tz -= (Tz - 420) * 0.0009 * 3500 / rpm; W += (P - Pc) * (xn - x); Tc = 330;
        p[i] = P; pc[i] = Pc; f[i] = clamp(mf / m, 0, 1); t[i] = Tz; lost[i] = res; fl[0][i] = dIn / dt; fl[1][i] = dTr / dt; fl[2][i] = dEx / dt;
      } kept = trapped; if (c === 8) break;
    }
    const full = 1 / 300; return memo2[key] = { p, pc, f, t, b, lost, in: fl[0], tr: fl[1], ex: fl[2], W, fill: inM / full, kept: kept / full, spill: spill / full, trap: kept / Math.max(1e-9, kept + spill), pk: Math.max(...p), back: Math.max(...lost) - spill * 1 };
  }
  const at2 = (c, th) => { const i = Math.round(mod(th, 360) * 2); return { p: c.p[i], pc: c.pc[i], f: c.f[i], t: c.t[i], b: c.b[i], lost: c.lost[i] / (1 / 300), in: c.in[i], tr: c.tr[i], ex: c.ex[i] }; };
  let N0 = 0; const raw = (rpm, load) => Math.max(0, two({ rpm, load }).W * rpm - 0.55 * rpm * (0.5 + rpm / 9000)), kw2 = (rpm, load) => { if (!N0) N0 = raw(TS.best, 1) / TS.kw; return raw(rpm, load === undefined ? 1 : load) / N0; };
  const phase2 = th => { th = mod(th, 360); const o = [], u = exOpen(th) > 0, v = trOpen(th) > 0; if (th < TS.EO) o.push('power'); else if (th < TS.TO) o.push('blowdown'); else if (v) o.push('transfer'); else if (u) o.push('push'); else o.push(th >= TS.SP ? 'fire' : 'compress'); if (inOpen(th) > 0) o.push('intake'); return o; };

  /* ---------- Viertakter zum Vergleich (aus zuendung/): 720 Grad, 360 = oberer Totpunkt nach dem Verdichten ---------- */
  const IVC = 230, EVO = 500, CYL = { bore: 130, stroke: 98.4, rod: 1.65, cr: 8.5 };
  const piston = th => { const a = th * D, l = CYL.rod * 2; return (1 - Math.cos(a)) / 2 + (l - Math.sqrt(l * l - Math.sin(a) * Math.sin(a))) / 2; }, vol = th => 1 / (CYL.cr - 1) + piston(th); let four = null;
  function cycle() {
    if (four) return four; const adv = 25, st = 360 - adv, dur = 54, pin = 0.96, tin = 330, rm = pin * vol(IVC) / tin, p = new Float32Array(721), t = new Float32Array(721), b = new Float32Array(721); let P = pin, pk = 0, at = 0;
    const wb = th => { const x = (th - st) / dur; return x <= 0 ? 0 : 1 - Math.exp(-5 * x * x * x); };
    for (let th = 0; th <= 720; th++) { const Vn = vol(th); b[th] = wb(th); if (th <= IVC) { P = pin; t[th] = 57; } else if (th < EVO) { P = P * Math.pow(vol(th - 1) / Vn, th < st + 5 ? 1.33 : 1.27) + (b[th] - b[th - 1]) * 2150 * rm / Vn; if (b[th] > 0.02) P -= 0.00085 * (P - 1); t[th] = P * Vn / rm - 273; } else { const u = (th - EVO) / 220; P = lerp(P, 1.05, 0.08); t[th] = lerp(t[EVO - 1], 60, Math.min(1, u * 0.4 + (th > 700 ? 0.6 : 0))); } p[th] = P; if (P > pk) { pk = P; at = th; } }
    return four = { p, t, b, pk, at: at - 360, st, dur, fire: true, adv0: adv };
  }
  const valves = th => { th = mod(th, 720); const l = (a, b) => th > a && th < b ? Math.pow(Math.sin(Math.PI * (th - a) / (b - a)), 1.3) : 0; return { in: Math.max(l(-10, IVC), l(710, 935)), ex: Math.max(l(EVO, 735), l(EVO - 720, 15)) }; };
  const stroke = th => ['intake', 'compression', 'power', 'exhaust'][Math.floor(mod(th, 720) / 180)];

  /* ---------- Kolbenspiel im 582. Kaltes Spiel 0,07 mm (Rotax 0,06 bis 0,08), Dehnung von Kolben und Zylinder, Temperaturen in Grad C ---------- */
  const CLR = 0.07, AP = 20e-6, AC = 17e-6, EGTMAX = 650, clear = (Tp, Tc) => CLR + TS.bore * (AC * (Tc - 20) - AP * (Tp - 20));
  // Der Kolben gibt nur einen Teil seiner Wärme an den Zylinder ab, den Rest an das frische Gemisch. Darum folgt er der Zylindertemperatur nur zur Hälfte.
  const pistonT = (cyl, load, lean, oil) => 0.5 * cyl + 28 + 46 * load + 20 * lean * (0.3 + 0.7 * load) + (oil ? 0 : 30 * (0.3 + load)), cylT = (J, load) => J + 15 * load, egt2 = (load, lean) => 430 + 175 * load + 75 * lean;
  const freshS = o => { o = o || {}; const J = o.J === undefined ? 20 : o.J, L = o.load || 0, warm = o.warm; return { J, Tc: warm ? cylT(J, L) : o.J, Tp: warm ? pistonT(cylT(J, L), L, 0, true) : o.J, egt: warm ? egt2(L, 0) : o.J, cl: 0, t: 0, dead: false, run: 1, score: 0, th: 0, open: J > 70 ? 0.5 : 0 }; };
  /* c: { load, lean 0..1, oil, oat, big (zu grosser Kühler, Umgehung falsch) }; dt in Modellsekunden */
  function stepS(s, c, dt) {
    const L = s.dead ? 0 : c.load; for (let k = 0, n = Math.max(1, Math.ceil(dt / 0.25)), e = dt / n; k < n; k++) {
      const set = c.big ? 38 : 72, w = clamp((s.J - set) / 6, 0, 1); s.open += (w - s.open) * Math.min(1, e / 3); const heat = s.dead ? 0 : 0.32 + 1.5 * L, cool = 0.0028 * (s.J - c.oat) + s.open * 0.045 * Math.max(0, s.J - c.oat); s.J += (heat - cool) * e;
      const a = (T, w, tau) => T + (w - T) * (1 - Math.exp(-e / tau)); s.Tc = a(s.Tc, cylT(s.J, L), 12); s.Tp = a(s.Tp, s.dead ? s.Tc : pistonT(s.Tc, L, c.lean, c.oil), 5); s.egt = a(s.egt, s.dead ? c.oat + 40 : egt2(L, c.lean), 3); s.t += e; s.cl = clear(s.Tp, s.Tc); if (!s.dead) { if (s.cl < 0.002) s.score += e * (0.002 - s.cl) * 60 + e * 0.12; if (s.score > 1) s.dead = true; }
    } s.run += ((s.dead ? 0 : 1) - s.run) * (1 - Math.exp(-dt / 1.2)); return s;
  }
  // Dauerzustand bei fester Kühlwassertemperatur
  const steadyClear = (J, load, lean, oil) => clear(pistonT(cylT(J, load), load, lean || 0, oil !== false), cylT(J, load));

  /* ---------- Rotax 912 ULS: Anzeigen ---------- */
  const N9 = { cc: 1352, bore: 84, stroke: 61, cr: 10.5, kw: 73.5, max: 5800, cont: 5500, idle: 1400, ratio: 51 / 21, z1: 21, z2: 51, oilMin: 50, oilMax: 130, cht: 135, egt: 880, pMin: 0.8, pLo: 2, pHi: 5, pMax: 7, drop: 300, diff: 120, order: [1, 4, 2, 3] };
  const rpm9 = thr => 1600 + 4200 * Math.pow(clamp(thr, 0, 1), 0.85), prop = rpm => rpm / N9.ratio, kw9 = rpm => N9.kw * Math.pow(rpm / N9.max, 2.6);
  // Spitzengeschwindigkeit des Propellers in m/s und als Machzahl, d in m
  const tip = (rpm, d) => { const v = Math.PI * d * rpm / 60; return { v, M: v / 340.3 }; };
  const oilP = (rpm, T) => { const hi = 3.9 + 0.5 * (rpm - 3500) / 2300, lo = 1.5 + 2.4 * clamp((rpm - 1400) / 2100, 0, 1); return clamp((rpm > 3500 ? hi : lo) + Math.max(0, 60 - T) * 0.045 - Math.max(0, T - 100) * 0.018, 0, 6.8); };
  const F9 = ['', 'cold', 'oil', 'water', 'carb', 'ign'];
  const fresh9 = o => Object.assign({ rpm: 1600, oilT: 95, cht: 92, P: 4, egt: [760, 765, 758, 762], rough: 0, a: 0, t: 0, lvl: 1 }, o);
  // c: { thr, key: BOTH, A, B, OFF; fault, oat, fast }: fast = Zeitraffer der Temperaturen
  function step9(e, c, dt) {
    e.t += dt; const lit = c.key !== 'OFF' && !(c.fault === 'ign' && c.key === 'B'), one = c.key === 'A' || c.key === 'B', full = rpm9(c.thr), w = !lit ? 0 : full * (one ? 1 - (c.key === 'A' ? 0.045 : 0.052) : 1) * (c.fault === 'carb' ? 0.955 : 1) * (c.fault === 'ign' && !one ? 0.955 : 1); const to = (v, x, tau) => v + (x - v) * (1 - Math.exp(-dt / tau)), k = c.fast === undefined ? 12 : c.fast;
    e.rpm = to(e.rpm, w, lit ? 0.5 : 0.9); if (e.rpm < 5) e.rpm = 0; e.a = (e.a + e.rpm * 6 * dt) % 360000; const u = e.rpm / 5500, wt = c.fault === 'water';
    const oT = c.oat + 38 + 58 * Math.pow(u, 1.4) + (c.fault === 'oil' ? 22 : 0), cT = wt ? c.oat + 190 * (0.35 + 0.65 * u) : c.oat + 45 + 38 * u; e.oilT = to(e.oilT, e.rpm > 200 ? oT : c.oat, 240 / k); e.cht = to(e.cht, e.rpm > 200 ? cT : c.oat, (wt ? 90 : 110) / k);
    const low = c.fault === 'oil' ? 0.34 + 0.12 * Math.sin(e.t * 5.3) * Math.sin(e.t * 2.1) : 1; e.P = to(e.P, e.rpm > 200 ? oilP(e.rpm, e.oilT) * low : 0, 0.35); const g = 640 + 150 * Math.pow(u, 0.7); e.egt = e.egt.map((t, i) => to(t, e.rpm > 200 ? g + (i - 1.5) * 7 + (c.fault === 'carb' ? (i % 2 ? 75 : -60) : 0) + (one ? 28 : 0) : c.oat, 1.8)); e.rough = to(e.rough, c.fault === 'carb' && e.rpm > 300 ? 1 : one && e.rpm > 300 ? 0.25 : c.fault === 'ign' ? 0.2 : 0, 0.4); return e;
  }
  const state9 = (e, thr) => { const o = []; if (e.rpm > 400) { if (e.oilT < N9.oilMin) o.push('oilcold'); if (e.oilT > N9.oilMax) o.push('oilhot'); if (e.P < (e.rpm > 3500 ? N9.pLo : N9.pMin)) o.push('oilp'); if (e.cht > N9.cht) o.push('cht'); if (Math.max(...e.egt) > N9.egt) o.push('egt'); if (Math.max(...e.egt) - Math.min(...e.egt) > 80) o.push('split'); } if (e.rpm > N9.cont + 20) o.push('five'); return o; };
  // Öl im Kurbelgehäuse und im Tank (Liter). Beim Drehen von Hand drückt das Gas, das an den Kolben vorbeiströmt, das Öl zurück
  const OILT = { cap: 3, min: 2, max: 2.75 }, burp = (inCase, turns) => inCase * Math.exp(-Math.max(0, turns - 0.4) * 0.62), gurgle = (inCase, turns) => burp(inCase, turns) < 0.08;

  /* ---------- Getriebe: Drehstösse, Federn, Überlastkupplung ---------- */
  // Zwei Zündungen je Umdrehung im Viertakter mit vier Zylindern
  const FN = 22, ZT = 0.18, trans = rpm => { const r = rpm / 30 / FN; return Math.sqrt((1 + Math.pow(2 * ZT * r, 2)) / (Math.pow(1 - r * r, 2) + Math.pow(2 * ZT * r, 2))); };
  const tqCrank = a => { const u = mod(a, 180) / 180; return 0.1 + 3.1 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.62)), 2) * (u < 0.95 ? 1 : 0.8) - 0.95 * (u > 0.72 ? Math.sin((u - 0.72) / 0.28 * Math.PI) : 0); }, TQM = (() => { let s = 0; for (let a = 0; a < 180; a++) s += tqCrank(a); return s / 180; })();
  const torque = (a, rpm, spring) => { const c = tqCrank(a) / TQM; return { crank: c, prop: spring ? 1 + (Math.sin(2 * (a - 62) * D)) * 0.95 * trans(rpm) : c }; };
  // Bodenberührung: Drehzahl von Propeller und Kurbelwelle über der Zeit (s), Moment an der Kurbelwelle als Vielfaches des Normalwerts
  function strike(t, clutch) { const p = t < 0 ? 1 : Math.max(0, 1 - t / 0.03), c = t < 0 ? 1 : clutch ? Math.max(0, 1 - t / 0.42) : p; return { prop: p, crank: c, tq: t < 0 ? 1 : c <= 0.001 ? 0 : clutch ? 3.4 : t < 0.03 ? 14 : 0, slip: t > 0 && clutch && c > 0.001 }; }
  const slipTurns = (t, rpm) => { let s = 0; const n = 200; for (let i = 0; i < n; i++) { const x = strike(t * (i + 0.5) / n, true); s += (x.crank - x.prop) * t / n; } return Math.max(0, s) * rpm / 60 / N9.ratio; };
  return { clamp, lerp, smooth, mod, TS, PIPE, pos2, exOpen, trOpen, inOpen, pipe, pEx, two, at2, kw2, phase2, IVC, EVO, CYL, piston, vol, cycle, valves, stroke, CLR, EGTMAX, clear, pistonT, cylT, egt2, freshS, stepS, steadyClear, N9, rpm9, prop, kw9, tip, oilP, F9, fresh9, step9, state9, OILT, burp, gurgle, trans, torque, strike, slipTurns };
})();
if (typeof module !== 'undefined') module.exports = R;
