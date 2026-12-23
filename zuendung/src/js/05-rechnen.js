// Rechenkern, auch mit node prüfbar: Zündmagnet (Fluss, Primärstrom, Unterbrecher, Hochspannung), Schnappkupplung, ein Zylinder mit
// zwei Kerzen (Zündzeitpunkt, Klopfen, Glühzündung), Zündkerze (Temperatur) und ein Vierzylinder mit zwei Magneten und Zündschalter.
// Vorbild ist der Lycoming O-320 mit zwei Zündmagneten: Magnet dreht wie die Kurbelwelle, Verteiler halb so schnell.
const R = (function () {
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u, smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const D = Math.PI / 180, mod = (a, n) => ((a % n) + n) % n;

  /* ---------- Zündmagnet. th: Winkel des Magnetläufers in Grad, 0 = Nordpol ganz unter dem rechten Polschuh, neutral bei 90 und 270 ---------- */
  const EGAP = 10, DWELL = 118, KF = 4, RHO = 2000, KV = 19, NEED = 8;       // Öffnung nach neutral (Grad), geschlossen je halbe Umdrehung, Schärfe des Flusswechsels, Widerstand / Induktivität, kV je Strom, kV für den Funken
  const flux = th => Math.tanh(KF * Math.cos(th * D)) / Math.tanh(KF), dflux = th => { const s = 1 / Math.cosh(KF * Math.cos(th * D)); return -KF * Math.sin(th * D) * s * s / Math.tanh(KF); };
  const isOpen = (th, e) => { const u = mod(th - 90 - (e === undefined ? EGAP : e), 180); return u < 180 - DWELL; };
  // Verlauf über eine Umdrehung in Schritten von 1/2 Grad. o: { rpm, e, off (Zündschalter auf OFF), cap (Kondensator in Ordnung) }
  const memoW = {};
  function waves(o) {
    const e = o.e === undefined ? EGAP : o.e, k = [Math.round(o.rpm), e, o.off ? 1 : 0, o.cap === false ? 0 : 1].join(); if (memoW[k]) return memoW[k];
    const n = 720, h = 0.5, rho = RHO / Math.max(40, o.rpm), i = new Float32Array(n + 1), fs = new Float32Array(n + 1), f = new Float32Array(n + 1), v = new Float32Array(n + 1), op = new Uint8Array(n + 1); let c = 0, io = 0;
    for (let r = 0; r < 3; r++) for (let q = 0; q <= n; q++) {
      const th = q * h, open = !o.off && isOpen(th, e), was = !o.off && isOpen(th - h, e); if (open && !was) io = Math.abs(c);
      if (open) c = 0; else for (let s = 0; s < 8; s++) c += (-dflux(th + s * h / 8) - rho * c) * h / 8 * D;
      fs[q] = flux(th); i[q] = c; f[q] = fs[q] + c; op[q] = open ? 1 : 0; const u = mod(th - 90 - e, 180); v[q] = open && u < 16 ? Math.exp(-u / 4) * Math.cos(u * 0.8) * (th < 180 ? 1 : -1) : 0;
    }
    const kv = o.off ? 0 : io * KV * (o.cap === false ? 0.28 : 1); return memoW[k] = { fs, f, i, op, v, io, kv, peak: Math.max(...i), need: NEED, ok: kv >= NEED };
  }
  const now = (w, th) => { const q = Math.round(mod(th, 360) * 2); return { fs: w.fs[q], f: w.f[q], i: w.i[q], open: !!w.op[q], v: w.v[q] }; };
  // Funken: der wievielte Verteilerkontakt ist dran, und wie weit ist der Läufer nach dem Öffnen
  const ORDER = [1, 3, 2, 4], sparkAt = (th, e) => { const u = mod(th - 90 - (e === undefined ? EGAP : e), 720); return { k: Math.floor(u / 180), u: u % 180, cyl: ORDER[Math.floor(u / 180)] }; };

  /* ---------- Schnappkupplung. c: Kurbelwinkel, 0 = oberer Totpunkt des zündenden Zylinders, alle 180 Grad wieder ---------- */
  const ADV = 25, LAG = 25, HOLD = -ADV - 4, TRIP = HOLD + LAG + 2, SNAP = 4;
  const engaged = rpm => rpm < 420, weights = rpm => smooth(rpm, 260, 420);       // 0 = Klinke greift, 1 = Fliehkraft hält sie weg
  function rotor(c, rpm, fit) {                                                   // Winkel des Magnetläufers im gleichen Mass wie c
    if (fit === false || !engaged(rpm)) return { a: c, wind: 0, held: false, snap: false }; const u = mod(c + 90, 180) - 90, b = c - u;
    if (u < HOLD || u > TRIP + SNAP) return { a: c, wind: 0, held: false, snap: false }; if (u < TRIP) return { a: b + HOLD, wind: u - HOLD, held: true, snap: false };
    const q = (u - TRIP) / SNAP, a = lerp(HOLD, TRIP + SNAP, q); return { a: b + a, wind: u - a, held: false, snap: true };
  }
  const fireAt = (rpm, fit) => { if (fit === false || !engaged(rpm)) return -ADV; return TRIP + SNAP * (-ADV - HOLD) / (TRIP + SNAP - HOLD); };
  const snapRpm = rpm => rpm * (TRIP + SNAP - HOLD) / SNAP, startKv = (rpm, fit) => waves({ rpm: fit !== false && engaged(rpm) ? snapRpm(rpm) : rpm }).kv;

  /* ---------- Ein Zylinder über 720 Grad. 360 = oberer Totpunkt nach dem Verdichten ---------- */
  const IVC = 230, EVO = 500, CYL = { bore: 130, stroke: 98.4, rod: 1.65, cr: 8.5 };
  const piston = th => { const a = th * D, l = CYL.rod * 2; return (1 - Math.cos(a)) / 2 + (l - Math.sqrt(l * l - Math.sin(a) * Math.sin(a))) / 2; }, vol = th => 1 / (CYL.cr - 1) + piston(th);
  const burn = (two, load) => (two ? 54 : 70) * (1 + 0.42 * (1 - load)), HOT = 62;     // Brenndauer in Grad; HOT: Glühzündung so viele Grad vor dem oberen Totpunkt
  // Klopfen: zu früh für die Leistung. Zwei Kerzen brennen schneller, eine glühende Zylinderwand hilft dem Klopfen
  const knocks = (adv, load, hot) => load > 0.6 && adv > lerp(48, 33, smooth(load, 0.6, 1)) - (hot ? 9 : 0);
  const memo = {};
  /* o: { adv (Grad vor dem oberen Totpunkt), two, load 0..1, hot, pre (glühende Stelle), none (kein Funke) } */
  function cycle(o) {
    const key = [o.adv, o.two ? 2 : 1, o.load.toFixed(2), o.hot ? 1 : 0, o.pre ? 1 : 0, o.none ? 1 : 0].join(); if (memo[key]) return memo[key];
    const adv = o.pre ? Math.max(HOT, o.adv) : o.adv, st = 360 - adv, dur = burn(o.two && !o.pre, o.load), fire = !o.none || !!o.pre, kn = fire && !o.pre && knocks(o.adv, o.load, o.hot), pin = lerp(0.35, 0.96, o.load), tin = 330, V0 = vol(IVC), rm = pin * V0 / tin, heat = fire ? 2150 : 0;
    const p = new Float32Array(721), t = new Float32Array(721), b = new Float32Array(721); let P = pin, pk = 0, at = 0, w = 0;
    const wb = th => { const x = (th - st) / dur; return !fire || x <= 0 ? 0 : kn && x > 0.62 ? 1 : 1 - Math.exp(-5 * x * x * x); };
    for (let th = 0; th <= 720; th++) {
      const Vn = vol(th); b[th] = wb(th); if (th <= IVC) { P = pin; t[th] = 57; } else if (th < EVO) { const k = th < st + 5 ? 1.33 : 1.27; P = P * Math.pow(vol(th - 1) / Vn, k) + (b[th] - b[th - 1]) * heat * rm / Vn; const loss = b[th] > 0.02 ? 0.00085 * (P - 1) : 0; P -= loss; t[th] = P * Vn / rm - 273; w += P * (Vn - vol(th - 1)); }
      else { const u = (th - EVO) / 220; P = lerp(P, 1.05, 0.08); t[th] = lerp(t[EVO - 1], 60, Math.min(1, u * 0.4 + (th > 700 ? 0.6 : 0))); } p[th] = P; if (P > pk) { pk = P; at = th; }
    }
    return memo[key] = { p, t, b, pk, at: at - 360, w, st, dur, fire, knock: kn, pre: !!o.pre, none: !!o.none, adv, adv0: o.adv };
  }
  const WF = 0.16;                                                                 // Reibung als Anteil der Arbeit bei Vollast
  const work = o => cycle(o).w - WF * cycle({ adv: 25, two: true, load: 1 }).w, power = o => Math.max(0, work(o) / work({ adv: 25, two: true, load: o.load })), best = (two, load) => { let b = 0, w = -1e9; for (let a = 0; a <= 50; a++) { const x = cycle({ adv: a, two, load }).w; if (x > w) { w = x; b = a; } } return b; };
  // Zylinderkopf und Abgas gegenüber dem Normalwert (Grad)
  const cht = o => { const c = cycle(o), n = cycle({ adv: 25, two: true, load: o.load }); return Math.round(165 + 45 * o.load + 1.6 * (c.pk - n.pk) + (c.knock ? 45 : 0) + (c.pre ? 90 : 0) + (o.hot ? 40 : 0)); }, egt = o => { const n = 640 + 140 * o.load; return Math.round(n + 3.4 * (25 - (o.pre ? 45 : o.adv)) + (o.two ? 0 : 38)); };
  const valves = th => { th = mod(th, 720); const l = (a, b) => th > a && th < b ? Math.pow(Math.sin(Math.PI * (th - a) / (b - a)), 1.3) : 0; return { in: Math.max(l(-10, IVC), l(710, 935)), ex: Math.max(l(EVO, 735), l(EVO - 720, 15)) }; };
  const stroke = th => ['intake', 'compression', 'power', 'exhaust'][Math.floor(mod(th, 720) / 180)];

  /* ---------- Zündkerze: Temperatur der Isolatorspitze (Grad C) über der Leistung. type: cold, right, hot ---------- */
  const TIP = { cold: [330, 640], right: [470, 760], hot: [600, 1010] }, FOUL = 480, GLOW = 900, tip = (type, load) => Math.round(lerp(TIP[type][0], TIP[type][1], Math.pow(clamp(load, 0, 1), 0.8)));
  const plugState = (type, load) => { const t = tip(type, load); return t < FOUL ? 'foul' : t > GLOW ? 'glow' : 'ok'; };
  // Funken an der Kerze: Spannung, die er braucht, und wie viel der Belag ableitet
  const DIRT = { clean: { need: 9, leak: 0 }, carbon: { need: 9, leak: 0.72 }, lead: { need: 9, leak: 0.68 }, oil: { need: 11, leak: 0.62 }, worn: { need: 17, leak: 0 } }, sparkKv = (dirt, rpm) => waves({ rpm }).kv * (1 - DIRT[dirt].leak), sparks = (dirt, rpm) => sparkKv(dirt, rpm) >= DIRT[dirt].need;

  /* ---------- Vierzylinder mit zwei Magneten. Seite: 1 = rechts. Der rechte Magnet speist rechts unten und links oben ---------- */
  const SIDE = [1, -1, 1, -1], magOf = (c, top) => (SIDE[c] > 0) === top ? 'L' : 'R';
  const KEYS = ['OFF', 'R', 'L', 'BOTH', 'START'];
  // fault: '' | 'hotL' | 'hotR' | 'deadL' | 'deadR' | 'foul' (Kerze unten, Zylinder 3) | 'retR' (rechter Magnet zu spät) | 'rich'
  const live = (key, f) => ({ L: f !== 'deadL' && (key === 'L' || key === 'BOTH' || key === 'START' || f === 'hotL'), R: f !== 'deadR' && (key === 'R' || key === 'BOTH' || key === 'START' && f !== 'x' || f === 'hotR') });
  function plugs(key, f) { const m = live(key, f), P = []; for (let c = 0; c < 4; c++) for (const top of [true, false]) { const g = magOf(c, top); P.push({ c, top, mag: g, on: m[g] && !(f === 'foul' && c === 2 && !top), foul: f === 'foul' && c === 2 && !top }); } return P; }
  const LOADS = thr => lerp(0.18, 0.92, clamp(thr, 0, 1));
  function cylPower(key, f, thr) {                                                // Leistung jedes Zylinders, 1 = beide Kerzen richtig
    const P = plugs(key, f), load = LOADS(thr), out = [];
    for (let c = 0; c < 4; c++) { const on = P.filter(p => p.c === c && p.on), adv = p => p.mag === 'R' && f === 'retR' ? 10 : ADV; if (!on.length) { out.push(0); continue; } let v = on.length === 2 && adv(on[0]) === adv(on[1]) ? 1 : power({ adv: Math.max(...on.map(adv)), two: false, load: Math.max(0.5, load) }); if (on.length === 2 && v < 1) v = (1 + v) / 2; if (f === 'rich') v *= on.length === 2 ? 0.93 : 0.8; out.push(v); }
    return out;
  }
  const full = thr => 680 + 1620 * Math.pow(clamp(thr, 0, 1), 0.75);              // Drehzahl im Stand mit beiden Magneten
  function steady(key, f, thr) { const w = cylPower(key, f, thr), a = (w[0] + w[1] + w[2] + w[3]) / 4; if (a < 0.45) return 0; const dead = w.filter(x => x < 0.1).length, r = Math.pow(clamp((a - 0.12) / 0.88, 0, 1.1), 0.42); return full(thr) * r * (1 - 0.02 * dead) * (key === 'R' ? 0.994 : 1); }
  const fresh = o => Object.assign({ rpm: 0, lit: false, t: 0, a: 0, crank: 0, w: [0, 0, 0, 0], egt: [20, 20, 20, 20], rough: 0, fuel: 0 }, o);
  /* c: { thr, key, fault } */
  function step(e, c, dt) {
    e.t += dt; const s = steady(c.key, c.fault, c.thr), st = c.key === 'START' && !e.lit; e.w = cylPower(c.key, c.fault, c.thr);
    if (st) { e.crank += dt; e.rpm += (130 - e.rpm) * (1 - Math.exp(-dt / 0.25)); if (e.crank > 1.4 && s > 0) e.lit = true; } else e.crank = 0;
    if (e.lit && s === 0) e.lit = false; const want = e.lit ? s : st ? 130 : 0, tau = e.lit ? 0.45 : st ? 0.25 : 0.8; e.rpm += (want - e.rpm) * (1 - Math.exp(-dt / tau)); if (e.rpm < 4 && !st) e.rpm = 0; e.a = (e.a + e.rpm * 6 * dt) % 720;
    const dead = e.lit ? e.w.filter(x => x < 0.1).length : 0; e.rough += ((dead ? 0.55 + 0.2 * dead : 0) - e.rough) * (1 - Math.exp(-dt / 0.3));
    const P = plugs(c.key, c.fault); e.egt = e.egt.map((t, i) => { const n = P.filter(p => p.c === i && p.on).length, w = e.lit ? (n === 2 ? 640 : n ? 678 : 110) + 90 * LOADS(c.thr) * (n ? 1 : 0) + (i - 1.5) * 9 : 20; return t + (w - t) * (1 - Math.exp(-dt / 1.6)); });
    return e;
  }
  // Magnetcheck nach Lycoming: höchstens 175 rpm weniger, höchstens 50 rpm Unterschied; die Cessna 172 erlaubt 150
  const LIM = { drop: 150, diff: 50, lyc: 175 };
  function verdict(b, r, l) { const dr = b - r, dl = b - l; if (r < 200 || l < 200) return 'dead'; if (dr < 12 || dl < 12) return 'live'; if (dr > LIM.drop || dl > LIM.drop || Math.abs(dr - dl) > LIM.diff) return 'high'; return 'ok'; }
  return { clamp, lerp, smooth, mod, EGAP, DWELL, NEED, flux, isOpen, waves, now, ORDER, sparkAt, ADV, LAG, HOLD, TRIP, SNAP, engaged, weights, rotor, fireAt, snapRpm, startKv, IVC, EVO, CYL, HOT, piston, vol, burn, knocks, cycle, power, best, cht, egt, valves, stroke, FOUL, GLOW, TIP, tip, plugState, DIRT, sparkKv, sparks, SIDE, magOf, KEYS, live, plugs, cylPower, full, steady, fresh, step, LIM, verdict, LOADS };
})();
if (typeof module !== 'undefined') module.exports = R;
