// Rechnungen für Fuel Jettison & Overweight Landing (070, 032, 081), ohne Bild: im Browser und mit node (pruefen.js) nutzbar.
// Gewichte und Tanks der Boeing 777-9, Ablassen, der ganze Flug (Start, Warterunde, Landung), Verdunsten, Staffelung, Steiggradient,
// Landung mit Übergewicht (Sinkrate, Anhalteweg, Bremsenergie).
// Belegt: MTOW, MLW, MZFW, Tankinhalt (Boeing 777X Airport Planning, Rev. G), 5,2 t Rest je Haupttank (777-Unterlagen), Anteile am
// Boden (Umweltbundesamt 2020), 10 und 6 ft/s (Boeing AERO Q3/2007), Staffelung (ICAO Doc 4444). Alles andere sind Lehrwerte.
// SI innen, Gewichte in t. Welt: x = Landerichtung ab der Schwelle 27 (nach Westen), y = oben, z = Norden. psi in rad, 0 = +x, + nach rechts.
const JM = (() => {
  const G = 9.80665, KT = 0.514444, FT = 0.3048, DEG = Math.PI / 180, NM = 1852, FPM = FT / 60, PI = Math.PI;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const to = (v, t, d) => v < t ? Math.min(t, v + d) : Math.max(t, v - d);
  const RWY = { len: 3600, w: 45 };

  /* ---------- Gewichte und Tanks (t) ---------- */
  const AC = { MTOW: 351.5, MLW: 266.3, MZFW: 254.9, ZFW: 235, FUEL: 157.5, MAIN: 33, CTR: 91.5, MIN: 5.2 };
  const RATE = { main: 1.4, ctr: 1.2 };                          // Ablassen in t/min: Haupttanks (beide zusammen), Mitteltank
  const load = tow => { const f = tow - AC.ZFW, m = Math.min(AC.MAIN, f / 2); return { l: m, r: m, c: Math.max(0, f - 2 * m) }; };
  const sum = k => k.l + k.r + k.c;
  // Ein Schritt im Tank: jett = Düsen { l, r }, tgt = Fuel to remain (t), burn in t/min
  function tankStep(k, o, dtMin) {
    let main = 0, ctr = 0; const open = (o.l ? 1 : 0) + (o.r ? 1 : 0), left = sum(k) - Math.max(o.tgt || 0, 0);
    if (o.arm && open && left > 0) { const f = open === 2 ? 1 : 0.55, lim = left / dtMin;
      const mL = o.one ? (o.l ? 1 : 0) : 0.5, mR = o.one ? (o.r ? 1 : 0) : 0.5;     // one: nur die Seite der offenen Düse (Improvisation)
      const qL = Math.min(RATE.main * f * mL, Math.max(0, k.l - AC.MIN) / dtMin), qR = Math.min(RATE.main * f * mR, Math.max(0, k.r - AC.MIN) / dtMin); let qC = o.one ? 0 : Math.min(RATE.ctr * f, k.c / dtMin);
      const s = qL + qR + qC, u = s > lim ? lim / s : 1; k.l -= qL * u * dtMin; k.r -= qR * u * dtMin; k.c -= qC * u * dtMin; main = (qL + qR) * u; ctr = qC * u; }
    let b = (o.burn || 0) * dtMin; const bc = Math.min(b, k.c); k.c -= bc; b -= bc; k.l = Math.max(0, k.l - b / 2); k.r = Math.max(0, k.r - b / 2);
    return { main, ctr, q: main + ctr };
  }
  // Dauer des Ablassens in min (dazu 10 t/h Verbrauch)
  function jettTime(from, tgt) { const k = { ...from }; let t = 0; while (sum(k) > tgt + 1e-6 && t < 200) { const q = tankStep(k, { arm: 1, l: 1, r: 1, tgt, burn: 10 / 60 }, 0.05).q; t += 0.05; if (q < 1e-6) break; } return t; }

  /* ---------- Geschwindigkeiten, Lasten ---------- */
  const vref = (W, flap) => 150 * Math.sqrt(W / AC.MLW) * (flap === 20 ? 1.06 : flap === 25 ? 1.03 : 1), PLAC = { 20: 195, 25: 185, 30: 170 };   // kt
  const vr = W => 172 * Math.sqrt(W / 345);
  const sinkLim = W => W <= AC.MLW ? 600 : lerp(600, 360, clamp((W - AC.MLW) / (AC.MTOW - AC.MLW), 0, 1));   // ft/min: 10 ft/s bei MLW, 6 ft/s bei MTOW
  const sinkE = (W, fpm) => 0.5 * W * 1000 * (fpm * FPM) ** 2 / 1e6;           // MJ
  const RTO = 0.5 * AC.MTOW * 1000 * (165 * KT) ** 2 / 1e6 * 0.9;              // MJ in den Bremsen beim Startabbruch mit MTOW

  /* ---------- Steiggradient ---------- */
  // app: Durchstarten mit einem Triebwerk, Klappen 20, Fahrwerk ein (2,1 %); land: beide Triebwerke, Klappen 30, Fahrwerk aus (3,2 %)
  function climb(W, cfg, hot) { const T = 467 * 0.8 * (hot ? 0.8 : 1), LD = cfg === 'land' ? 7.6 : 11.5, need = cfg === 'land' ? 3.2 : 2.1; const g = ((cfg === 'land' ? 2 : 1) * T / (W * G) - 1 / LD) * 100; return { g, need, ok: g >= need }; }

  /* ---------- Verdunsten ---------- */
  // Anteil, der flüssig am Boden ankommt: Umweltbundesamt für 5.000 ft; darunter weniger Zeit zum Verdunsten (Lehrkurve)
  const UBA = [[-10, 59], [0, 32], [10, 12], [20, 4], [30, 1.5]];
  const share15 = T => { if (T <= -10) return 0.59; for (let i = 1; i < UBA.length; i++) if (T <= UBA[i][0]) { const [a, p] = UBA[i - 1], [b, q] = UBA[i], u = (T - a) / (b - a); return Math.exp(lerp(Math.log(p), Math.log(q), u)) / 100; } return 0.015; };
  const liquid = (z, T) => { const F = share15(T); return F + (1 - F) * Math.exp(-z / 330); };                   // nach z m Fallhöhe
  const ground = (h, T) => liquid(h, T) * Math.exp(-Math.max(0, h - 1524) / 9000);
  const fallen = m => { const s = m * 60; return 0.35 * s + 0.75 * 700 * (1 - Math.exp(-s / 700)); };          // m Fall nach m Minuten: Tropfen werden kleiner und langsamer
  const fallTime = h => { let a = 0, b = 400; for (let i = 0; i < 40; i++) { const c = (a + b) / 2; if (fallen(c) < h) a = c; else b = c; } return a; };

  /* ---------- Staffelung (ICAO Doc 4444, 15.5.3) ---------- */
  // ax: NM voraus (+) oder dahinter (−), side: NM quer, dh: ft über (+) oder unter (−) dem ablassenden Flugzeug
  function sep(ax, side, dh) {
    const d = Math.hypot(ax, side), behind = ax < 0 && Math.abs(side) < 10 && ax >= -50;
    if (behind) return dh >= 1000 ? { ok: true, why: 'above' } : dh <= -3000 ? { ok: true, why: 'below' } : { ok: false, why: 'behind' };
    if (d >= 10) return { ok: true, why: ax < -50 ? 'far' : 'side' };
    return { ok: false, why: 'near' };
  }

  /* ---------- Landung ---------- */
  // c: { W, sink, flap, brk: 'ab' | 'max', wet, rev }
  const X0 = -1200, GS = 3 * DEG;
  function land(c) {
    const W = c.W, m = W * 1000, flap = c.flap || 25, Vr = vref(W, flap), dt = 0.02, tr = [], ev = [], S = 517;
    let t = 0, x = X0, h = 15 + (0 - X0) * Math.tan(GS), v = (Vr + 5) * KT, E = 0, td = null, nd = null, stop = null, Tb = 90, peak = 0, s0 = 0, th = 3 * DEG, n = 0, gs = 0, rv = 0, a = 0, fl = false; const vs0 = v * Math.sin(GS), hf = 13;
    const snap = o => tr.push(Object.assign({ t, x, z: 0, h, psi: 0, th, ph: 0, kt: v / KT, vs: 0, W, gear: 1, flap, gs, rev: rv, E, Tb, a, air: !td, jet: 0, thr: td ? 0.1 : h < 8 ? 0.1 : 0.35, flex: td ? clamp(1 - (t - td.t) / 2.5, 0, 1) : 1 }, o));
    while (t < 200) {
      if (!td) { const u = clamp(h / hf, 0, 1), sk = c.sink * FPM, vs = h > hf ? vs0 : lerp(sk, vs0, Math.pow(u, 0.7)); if (h < hf && !fl) { fl = true; ev.push({ k: 'flare', t, x }); }
        if (h < hf) v -= 0.55 * dt; th = lerp(3, c.sink > 400 ? 3.6 : 5.5, 1 - u) * DEG; h -= vs * dt; x += v * dt; a = 0; if (n % 5 === 0) snap({ vs: -vs / FPM });
        if (h <= 0) { h = 0; td = { t, x, kt: v / KT, fpm: c.sink }; ev.push({ k: 'td', t, x }); } }
      else { const q = t - td.t; gs = smooth(q, 0.3, 1.6); rv = c.rev === false ? 0 : smooth(q, 2, 5) * (v / KT > 65 ? 1 : clamp((v / KT - 45) / 20, 0, 1)); const th0 = (c.sink > 400 ? 3.6 : 5.5) * DEG; th = th0 * (1 - smooth(q, 1.2, 4.6)); if (!nd && q > 4.6) { nd = t; ev.push({ k: 'ndn', t, x }); }
        const D = 0.5 * 1.2 * v * v * S * (0.06 + 0.075 * gs), R = 170e3 * rv, L = 0.5 * 1.2 * v * v * S * lerp(1.1, 0.12, gs), N = Math.max(0, m * G - L), mu = c.wet ? 0.21 : 0.40, want = c.brk === 'max' ? 3.6 : 2.0, bk = smooth(q, 1.6, 3.4);
        const F = clamp(m * want - D - R, 0, mu * N) * bk; a = (F + D + R + 0.012 * N) / m; E += F * v * dt / 1e6; Tb = 90 + E * 1e6 / (12 * 110 * 1500); v = Math.max(0, v - a * dt); x += v * dt; peak = Math.max(peak, Tb);
        if (n % 5 === 0) snap({}); if (v <= 0.05) { stop = { t, x }; ev.push({ k: 'stop', t, x }); break; } }
      t += dt; n++;
    }
    v = 0; a = 0; for (let i = 0; i < 60; i++) { t += 0.1; snap({ rev: 0 }); }
    const lim = sinkLim(W);
    return { c, tr, ev, td, stop, E, Tb, T: t, Vref: Vr, lim, over: W > AC.MLW + 0.05, hard: c.sink > lim, share: E / RTO, out: stop ? stop.x > RWY.len : true, e: k => ev.find(q => q.k === k) };
  }

  /* ---------- Der ganze Flug ---------- */
  // Warterunde (Rennbahn) über dem Neuenburgersee: Achse durch A in Richtung AX, Rechtskurven
  const HOLD = { ax: 13000, az: -4000, psi: -0.712, R: 4600, h: 8000 * FT };
  const move = (p, L, turn, R) => { if (!turn) return { x: p.x + Math.cos(p.psi) * L, z: p.z + Math.sin(p.psi) * L, psi: p.psi }; const a = L / R * turn, cx = p.x - Math.sin(p.psi) * R * turn, cz = p.z + Math.cos(p.psi) * R * turn, q = p.psi + a; return { x: cx + Math.sin(q) * R * turn, z: cz - Math.cos(q) * R * turn, psi: q }; };
  const TAS = (kt, h) => kt * (1 + h / FT / 1000 * 0.0165);
  function flight(c) {
    const tow = c.tow, plan = c.plan, k = load(tow), tr = [], ev = [];
    const segs = [], add = (tag, L, turn, R) => segs.push({ tag, L, turn: turn || 0, R: R || 0 });
    add('roll', 1e9); let p = { x: 60, z: 0, psi: 0 }, t = 0, s = 0, kt = 0, h = 0, th = 0, ph = 0, vs = 0, i = 0, gear = 1, flap = 15, dt = 0.1, n = 0, loops = 0, jon = false, jet = 0, done = null, hold0 = null, last = -9, off = null, base = null;
    const W = () => AC.ZFW + sum(k), Vr = vr(tow), tgtF = AC.MLW - AC.ZFW;
    const outro = z0 => { const zz = 7600, psi = p.psi; // auf den Gegenanflug nördlich der Piste, dann Rechtskurve auf den Endanflug
      if (plan === 'now') { add('dw', Math.max(500, p.x + 17000)); } else { const R = 4600, a = PI - (psi + 2 * PI) % (2 * PI), dz = R * (1 - Math.cos(a)), L = Math.max(0, (zz - dz - z0) / Math.sin(PI - a)); add('out', L); add('out', a * R, 1, R); const q = move(move({ ...p, psi }, L), a * R, 1, R); add('dw', Math.max(500, q.x + 17000)); } add('base', PI * 3800, 1, 3800); add('fin', 1e9); };
    const push = f => { if (!f && t - last < (plan === 'burn' && h > 2300 ? 4 : h < 30 ? 0.1 : 0.5)) return; last = t; tr.push({ t, x: p.x, z: p.z, h, psi: p.psi, th, ph, kt, vs: vs / FPM, W: W(), fl: k.l, fr: k.r, fc: k.c, gear, flap, gs: 0, rev: 0, E: 0, Tb: 90, air: h > 0.01, jet, thr: h < 0.1 ? 1 : seg.tag === 'climb' ? 0.9 : 0.4, flex: h > 0 ? 1 : smooth(kt, 90, Vr) }); };
    let seg = segs[0]; const evt = (kk, o) => ev.push(Object.assign({ k: kk, t, x: p.x, z: p.z, h, W: W() }, o));
    while (t < 60 * 60 * 14) {
      seg = segs[i]; dt = h < 60 || seg.tag === 'fin' ? 0.1 : plan === 'burn' && seg.tag === 'hold' ? 1 : 0.25; const tag = seg.tag;
      const rem = seg.L - s; let want = 250, hT = HOLD.h, burn = 10, vsT = 0;
      if (tag === 'roll') { want = Vr + 12; burn = 60; if (kt >= Vr && !off) { off = t; evt('off'); } if (off) { th = to(th, 11 * DEG, 2.6 * DEG * dt); vsT = 2300 * FPM; if (t - off > 6) gear = to(gear, 0, dt / 14); } if (h > 460) { segs[i] = { tag: 'climb', L: Math.max(100, 9000 - p.x), turn: 0 }; s = 0; if (plan === 'now') { add('climb', PI * 3800, 1, 3800); } else { const L0 = 2500; add('climb', 0.712 * 4600, -1, 4600); add('climb', L0); } continue; } }
      if (tag === 'climb') { burn = 34; hT = plan === 'now' ? 5000 * FT : HOLD.h; want = h > 900 ? plan === 'now' ? 235 : 250 : Vr + 15; vsT = (h > 900 && kt < want - 8 ? 1300 : 2300) * FPM; flap = to(flap, h > 900 ? 0 : 15, dt * 0.28); gear = to(gear, 0, dt / 14); if (!ev.some(e => e.k === 'fault') && h > 1100) evt('fault'); if (h >= hT - 1) burn = 10; }
      if (tag === 'hold') { if (!hold0 && h > HOLD.h - 40) { hold0 = t; if (plan === 'jett') { jon = true; evt('on'); } else evt('hold'); } if (plan === 'burn' && !done && sum(k) <= tgtF) { done = t; evt('mlw'); } }
      if (jon) { const q = tankStep(k, { arm: 1, l: 1, r: 1, tgt: tgtF, burn: burn / 60 }, dt / 60).q; jet = q / (RATE.main + RATE.ctr); if (q < 1e-6 || sum(k) <= tgtF + 1e-6) { jon = false; jet = 0; done = t; evt('mlw'); } } else { jet = 0; tankStep(k, { burn: burn / 60 }, dt / 60); }
      const lw = W(), vapp = vref(lw, 25) + 5;
      if (tag === 'out') { want = 240; }
      if (tag === 'dw') { hT = 3500 * FT; want = 220; flap = to(flap, 5, dt * 0.3); if (rem < 9000) hT = 3000 * FT; }
      if (tag === 'base') { hT = 3000 * FT; want = Math.max(vapp + 15, 190); flap = to(flap, 15, dt * 0.3); if (!base) { base = t; } }
      if (tag === 'fin') { const d = -p.x, hg = 15 + d * Math.tan(GS); hT = Math.min(h, hg); flap = to(flap, d < 15000 ? 25 : 15, dt * 0.35); gear = to(gear, d < 14500 ? 1 : 0, dt / 14); want = d < 13500 ? vapp : vapp + 15; if (p.x >= X0) break; }
      kt = to(kt, want, (h < 0.1 ? 1.5 / KT : kt < want ? 0.9 : 0.75) * dt);
      if (h > 0 || off) { const v = TAS(kt, h) * KT, d = hT - h; if (tag !== 'roll' && tag !== 'climb') vsT = tag === 'fin' ? d / dt : clamp(d / 12, -1700 * FPM, 1500 * FPM); else if (tag === 'climb') vsT = Math.min(vsT, Math.max(0, d / 8)); vs = tag === 'fin' ? to(vs, clamp(vsT, -1100 * FPM, 0), 0.6 * dt) : to(vs, vsT, 1.2 * dt); if (tag === 'fin' && h + vs * dt < hT - 0.01 && d < 0) vs = d / dt; h = Math.max(0, h + vs * dt);
        const gam = Math.asin(clamp(vs / v, -0.3, 0.3)), aoa = (flap > 1 ? 4.2 : 3.4) * DEG * Math.pow(vref(lw, 30) * (flap > 1 ? 1.1 : 1.42) / Math.max(kt, 100), 2); th = to(th, clamp(gam + (tag === 'fin' ? 6 * DEG : aoa), -4 * DEG, 13 * DEG), 1.1 * DEG * dt); }
      const v = TAS(kt, h) * KT, phT = seg.turn ? seg.turn * Math.atan(v * v / (G * seg.R)) : 0; ph = to(ph, phT, 4 * DEG * dt);
      push(); const L = Math.min(v * dt, rem); p = move(p, L, seg.turn, seg.R); s += L; t += dt; n++;
      if (s >= seg.L - 1e-6) { s = 0; i++;
        if (i >= segs.length) {
          if (plan === 'now') { p.z = 7600; p.psi = PI; outro(p.z); }
          else if (!c.leg || loops < c.N || !done) { loops++; if (c.leg) add('hold', PI * HOLD.R, 1, HOLD.R); if (!c.leg) { const need = 100 + (plan === 'jett' ? jettTime(k, tgtF) * 60 : Math.max(60, (sum(k) - tgtF) / 10 * 3600)), va = TAS(250, HOLD.h) * KT, turnL = 2 * PI * HOLD.R; let N = Math.max(1, Math.round((need * va - 0) / (turnL + 2 * 15000))); c.N = N; c.leg = clamp((need * va / N - turnL) / 2, 5000, 19000); if (N === 1) c.leg = clamp((need * va - turnL / 2) / 2, 5000, 19000); }
            add('hold', c.leg); add('hold', PI * HOLD.R, 1, HOLD.R); add('hold', c.leg); }
          else outro(p.z);
        } }
    }
    push(true); const f = tr[tr.length - 1], LD = land({ W: W(), sink: c.sink || 180, flap: 25, brk: 'ab' }), t0 = t, o0 = LD.tr[0];
    f.h = o0.h; for (const o of LD.tr) if (o.t > 0) tr.push(Object.assign({}, o, { t: o.t + t0, fl: k.l, fr: k.r, fc: k.c, th: o.t < 3 ? lerp(f.th, o.th, o.t / 3) : o.th, vs: o.vs || 0 }));
    for (const e of LD.ev) if (e.k !== 'flare' && e.k !== 'ndn') ev.push({ k: e.k, t: e.t + t0, x: e.x, z: 0, h: 0, W: W() });
    if (base) { const o = at(tr, base); ev.push({ k: 'app', t: base, x: o.x, z: o.z, h: o.h, W: o.W }); }; ev.sort((a, b) => a.t - b.t);
        return { c, tr, ev, T: tr[tr.length - 1].t, LD, W: W(), done, hold0, jettMin: plan === 'jett' && done ? (done - hold0) / 60 : 0, dumped: plan === 'jett' && done ? ev.find(e => e.k === 'on').W - ev.find(e => e.k === 'mlw').W - (done - hold0) / 3600 * 10 : 0, e: q => ev.find(z => z.k === q), leg: c.leg, N: c.N };
  }
  // Zustand zur Zeit t (Zwischenwerte)
  const LINK = ['x', 'z', 'h', 'psi', 'th', 'ph', 'kt', 'vs', 'W', 'fl', 'fr', 'fc', 'gear', 'flap', 'gs', 'rev', 'E', 'Tb', 'thr', 'flex', 'jet'];
  function at(tr, t) { let a = 0, b = tr.length - 1; if (t <= tr[0].t) return Object.assign({}, tr[0]); if (t >= tr[b].t) return Object.assign({}, tr[b]); while (b - a > 1) { const m = (a + b) >> 1; if (tr[m].t <= t) a = m; else b = m; }
    const A = tr[a], B = tr[b], u = (t - A.t) / Math.max(1e-6, B.t - A.t), o = Object.assign({}, A, { t }); for (const k of LINK) if (A[k] !== undefined) { let d = B[k] - A[k]; if (k === 'psi') d = Math.atan2(Math.sin(d), Math.cos(d)); o[k] = A[k] + d * u; } return o; }
  return { G, KT, FT, DEG, NM, FPM, clamp, lerp, smooth, RWY, AC, RATE, load, sum, tankStep, jettTime, vref, PLAC, vr, sinkLim, sinkE, RTO, climb, share15, liquid, ground, fallen, fallTime, sep, land, flight, at, HOLD, move, TAS };
})();
if (typeof module !== 'undefined') module.exports = JM;
