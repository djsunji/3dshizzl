// Rechenkern der Hilfsturbine (APU): Anlassen und Abstellen über der Zeit, Belastung (Strom und Luft) im Dauerbetrieb, Höhengrenzen.
// Vorbild ist die Honeywell 131-9A der A320-Familie. Auch mit node prüfbar (pruefen.js). Kurven sind Lehrwerte, Grenzen und Schaltpunkte nicht.
const R = (function () {
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  /* Grenzen (A320-Familie) und Schaltpunkte in % N */
  const L = { egtStart: 1090, egtHigh: 1120, egtRun: 675, over: 107, fuel: 7, cut: 60, avail: 95, flapShut: 7, rpm: 48800, kva: 90, one: 22500, two: 15000, mes: 20000, ceil: 39000, bat: 25000, cool: 60 };
  /* Luft der Umgebung: ft, Abweichung von der Standardatmosphäre in °C */
  function air(ft, dT) { const h = ft * 0.3048, T0 = h < 11000 ? 288.15 - 0.0065 * h : 216.65, p = h < 11000 ? Math.pow(T0 / 288.15, 5.2559) : 0.22336 * Math.exp(-(h - 11000) / 6341.6), T = T0 + (dT || 0); return { T, t: T - 273.15, d: p, s: p * 288.15 / T }; }
  /* Dauerbetrieb bei 100 % N. o: { kva, use: 'none' | 'one' | 'two' | 'mes', ft, dT }
     Der Regler öffnet die Leitschaufeln nach Bedarf. Reicht die Turbine nicht, schliesst er sie wieder: Strom geht vor Luft. */
  const USE = { none: { m: 0, igv: 22 }, one: { m: 0.52, igv: 52, max: L.one }, two: { m: 0.86, igv: 70, max: L.two }, mes: { m: 1.15, igv: 90, max: L.mes } };
  const FULL = 1.18, MINF = 0.24, KW = 171 * 1.005;                            // kg/s bei offenen Leitschaufeln auf Meereshöhe; Anteil bei 22°; kW je kg/s
  function load(o) {
    const a = air(o.ft || 0, o.dT), u = USE[o.use || 'none'], r = { a, use: o.use || 'none', kva: o.kva, ok: !u.max || (o.ft || 0) <= u.max };
    r.pG = o.kva * 0.93; r.pM = 330 * Math.pow(a.d, 0.8) * Math.pow(288.15 / a.T, 1.9);   // Generator mit Verlusten; Leistung bis zur EGT-Grenze
    const flow = i => FULL * a.s * lerp(MINF, 1, smooth((i - 22) / 68, -0.15, 1.05)), want = r.ok ? u.igv : 22; let igv = want;
    const pAt = i => (i <= 22 ? 0.45 : 1) * flow(i) * KW * a.T / 288.15; while (igv > 22 && r.pG + pAt(igv) > r.pM) igv -= 0.5; r.igv = igv; r.trim = want - igv > 1; r.lack = r.pG > r.pM * 1.0001;
    r.mL = flow(igv); r.pA = pAt(igv); r.m = r.ok && u.m ? Math.min(r.mL, u.m * Math.min(1, a.s * 1.02) * (r.trim ? flow(igv) / flow(want) : 1)) : 0; r.scv = clamp((r.mL - r.m) / Math.max(0.05, r.mL), 0, 1); if (r.scv < 0.06) r.scv = 0;
    r.psi = r.m > 0 ? 42 * a.d * lerp(0.72, 1, (igv - 22) / 68) : 0; r.f = (r.pG + r.pA) / r.pM; r.egt = Math.min(L.egtRun + 40, 345 + 300 * Math.min(1.1, r.f)); r.ff = (49.5 + 0.33 * (r.pG + r.pA)) * lerp(0.62, 1, a.d); r.bt = a.t + 171 * a.T / 288.15; return r;
  }
  /* Anlassen, Lauf und Abstellen. f: ok, hot, slow, nof, flap, over, oil, rev, fire, stop, stop0 (ohne Zapfluft); ev: [[t, 'off' | 'pb' | 'bon' | 'boff'], …] */
  const TF = 62, REST = { slow: 'No acceleration', nof: 'No flame', flap: 'Air inlet flap not open', hot: 'EGT over limit', over: 'Overspeed', oil: 'Low oil pressure', rev: 'Reverse flow', fire: 'Fire on the ground' };
  function start(f, ev) {
    ev = (ev || []).slice().sort((a, b) => a[0] - b[0]); const run = f === 'stop' || f === 'stop0', dt = 0.05, T = run ? 130 : f === 'ok' ? 95 : f === 'flap' ? 50 : f === 'nof' || f === 'slow' || f === 'hot' ? 75 : 115, tr = [], notes = [];
    const s = { t: 0, n: run ? 100 : 0, egt: run ? 560 : 25, flap: run ? 1 : 0, ms: run, sta: false, st: false, ign: false, fuel: run, lit: run, av: run, bl: f === 'stop', fault: '', cool: 0, off: false, oil: run ? 65 : 0, fire: 0, ag: 0, tAg: 0, igv: 22, scv: 1, kva: run ? 40 : 0, ff: 0 };
    let tS = -1, tF = -1, t95 = -1, tOff = -1, tBl = f === 'stop' ? 0 : -999, tSt = -1, ei = 0, coolN = 0; const note = (t, k, x) => notes.push([+t.toFixed(2), k, x || '']);
    const kill = (t, why) => { if (s.off) return; s.off = true; s.fuel = s.lit = s.ign = s.st = s.sta = s.av = false; s.bl = false; s.kva = 0; s.cool = 0; tOff = t; if (why) { s.fault = why; note(t, 'fault', why); } else note(t, 'cut'); };
    const mOff = t => { if (!s.ms) return; s.ms = false; s.sta = false; if (s.off) return; note(t, 'off'); if (s.bl || t - tBl < L.cool) { if (s.bl) tBl = t; s.bl = false; coolN = L.cool - (t - tBl); s.cool = coolN; note(t, 'cool'); } else kill(t); };
    for (let i = 0; i <= T / dt; i++) {
      const t = i * dt; s.t = t;
      if (!run) { if (!s.ms && !s.off && t >= 2 && t < 2 + dt * 1.5) { s.ms = true; note(t, 'ms'); } if (s.ms && !s.sta && !s.av && !s.off && t >= 5 && t < 5 + dt * 1.5) { s.sta = true; note(t, 'start'); } }
      else if (t >= 8 && t < 8 + dt * 1.5) mOff(t);
      while (ei < ev.length && ev[ei][0] <= t) { const e = ev[ei++][1]; if (e === 'off') mOff(t); else if (e === 'pb') { note(t, 'pb'); s.ms = false; kill(t); s.pb = true; } else if (e === 'bon' && s.av && !s.cool) { if (!s.bl) note(t, 'bon'); s.bl = true; } else if (e === 'boff' && s.bl) { s.bl = false; tBl = t; note(t, 'boff'); } }
      // Klappe: rund zehn Sekunden
      const want = s.ms || s.cool > 0 || (s.off || !s.ms) && s.n > L.flapShut ? 1 : 0, lim = f === 'flap' ? 0.4 : 1; const f0 = s.flap; s.flap = clamp(s.flap + (want ? 0.1 : -0.12) * dt, 0, lim); if (f0 < 1 && s.flap >= 1) note(t, 'flap'); if (f0 === 1 && s.flap < 1 && !want) note(t, 'shut'); if (f === 'flap' && !s.off && t > 32) kill(t, REST.flap);
      // Folge des Reglers
      if (s.sta && !s.st && tS < 0 && s.flap >= 1 && !s.off) { s.st = true; tS = t; note(t, 'crank'); }
      if (s.st && !s.ign && tSt < 0 && t - tS >= 1.5) { s.ign = f !== 'nof'; tSt = t; note(t, 'ign'); }
      if (s.st && !s.fuel && s.n >= L.fuel) { s.fuel = true; tF = t; note(t, 'fuel'); }
      if (s.fuel && !s.lit && s.ign && t - tF > 0.9) { s.lit = true; note(t, 'light'); }
      if (s.st && s.n >= L.cut) { s.st = s.ign = false; note(t, 'cutout'); }
      if (!s.av && !s.off && !s.cool && s.ms && s.lit) { if (s.n >= L.avail && t95 < 0) t95 = t; if (t95 > 0 && (t - t95 >= 2 || s.n > 99.5)) { s.av = true; s.sta = false; note(t, 'avail'); } }
      if (s.av && !run && f !== 'none' && !s.kva) { s.kva = 40; note(t, 'gen'); } if (s.av && !run && !s.b0 && t >= 55) { s.b0 = 1; if (!ev.some(e => e[1] === 'boff' && e[0] < 55)) { s.bl = true; note(t, 'bon'); } }
      if (s.cool > 0) { s.cool -= dt; s.kva = s.kva && s.cool > 0 ? s.kva : 0; if (s.cool <= 0) { s.cool = 0; kill(t); } }
      if (!s.ms && !s.cool && !s.off && s.av) kill(t);
      // Drehzahl
      let a = s.st ? 3.6 * (f === 'slow' ? 0.52 : 1) * (1 - s.n / 95) : 0; if (s.lit) a += (f === 'slow' ? 0.35 : 1) * (0.55 + 0.035 * s.n) * clamp((100 - s.n) / 3, -1, 1); a -= s.lit && s.n > 92 ? 0 : 0.012 * s.n + (s.n > 0.05 ? 0.12 : 0); if (s.off) a = -s.n / 15 - 0.25; if (f === 'over' && s.lit && t > TF) a = 0.95; s.n = Math.max(0, s.n + a * dt); if (s.n < 0.05 && a < 0) s.n = 0;
      // Belastung und Abgastemperatur
      const w = load({ kva: s.kva, use: s.bl ? 'two' : 'none', ft: 0 }), up = s.n / 100; let e = 20; if (s.lit) e = s.n < 94 ? (f === 'hot' ? 1260 : f === 'slow' ? 930 : 860) * smooth(s.n, 2, 14) - 4.4 * Math.max(0, s.n - 34) * (f === 'slow' ? 0.3 : 1) : w.egt; if (s.lit && s.n > 85 && s.n < 97) e = lerp(620, w.egt, (s.n - 85) / 12); if (f === 'rev' && t > TF && !s.off) e += 90; if (s.off) e = 60 + 1.6 * s.n;
      s.egt += (e - s.egt) * dt / (s.lit ? s.n < 90 ? 2.6 : 3.2 : s.fuel ? 6 : 16); s.igv += ((s.n > 60 ? w.igv : 22) - s.igv) * dt / 0.8; const sv = s.n > 45 ? w.scv : 0.6; s.scv += (sv - s.scv) * dt / 0.5; s.psi = s.bl ? w.psi * up : 0; s.ff = !s.fuel ? 0 : s.n > 94 ? w.ff : 22 + 0.75 * s.n + (f === 'hot' ? 40 : 0); s.m = s.bl ? w.m : 0;
      s.oil += ((f === 'oil' && t > TF ? 0 : 66 * smooth(s.n, 4, 55)) - s.oil) * dt / (f === 'oil' ? 2.4 : 1.2);
      // Schutz
      if (!s.off) { if (s.egt > (s.n > 95 ? L.egtRun : L.egtStart)) kill(t, REST.hot); if (s.n > L.over) kill(t, REST.over); if (f === 'nof' && tF > 0 && t - tF > 12) kill(t, REST.nof); if (f === 'slow' && tS > 0 && t - tS > 26 && s.n < 60) kill(t, REST.slow); if (s.av && s.oil < 35) kill(t, REST.oil); if (f === 'rev' && t > TF + 5) kill(t, REST.rev); }
      s.rev = f === 'rev' && t > TF && !s.off || f === 'rev' && s.off && t < TF + 5.6;
      if (f === 'fire') { if (t > TF && !s.ag) s.fire = clamp(s.fire + dt * 0.16, 0, 1); if (s.fire > 0.35 && !s.warn) { s.warn = true; note(t, 'fire'); kill(t, REST.fire); tOff = t; } if (s.warn && !s.ag && t - tOff > 3) { s.ag = 1; s.tAg = t; note(t, 'agent'); } if (s.ag) { s.fire = Math.max(0, s.fire - dt * 0.4); if (s.fire <= 0 && s.warn) { s.warn = false; note(t, 'out'); } } s.agT = s.ag ? t - s.tAg : 0; }
      tr.push(Object.assign({}, s));
    }
    return { f, T, tr, notes, at: t => tr[clamp(Math.round(t / dt), 0, tr.length - 1)] };
  }
  /* Lage im Flugzeug: Wer liefert Strom und Luft */
  const AC = {
    gate: { t: 'At the gate', gnd: 1, e: 'apu', a: 'apu', use: 'two', kva: 45, ft: 0 }, gpu: { t: 'Ground power and air', gnd: 1, e: 'gpu', a: 'cart', use: 'none', kva: 0, ft: 0, off: 1 }, mes: { t: 'Engine start', gnd: 1, e: 'apu', a: 'apu', use: 'mes', kva: 45, ft: 0, st: 1 }, inop: { t: 'APU out of order', gnd: 1, e: 'gpu', a: 'cart', use: 'none', kva: 0, ft: 0, off: 1, st: 1 },
    toff: { t: 'Take-off, packs on APU', e: 'eng', a: 'apu', use: 'two', kva: 0, ft: 1000, eng: 1 }, cruise: { t: 'Normal cruise', e: 'eng', a: 'eng', use: 'none', kva: 0, ft: 35000, off: 1, eng: 1 }, gen: { t: 'Generator 1 failed', e: 'mix', a: 'eng', use: 'none', kva: 50, ft: 35000, eng: 1 }, both: { t: 'Both engines failed', e: 'apu', a: 'apu', use: 'one', kva: 45, ft: 20000 },
  };
  return { clamp, lerp, smooth, L, air, load, start, AC, USE, REST, TF, FULL };
})();
if (typeof module !== 'undefined') module.exports = R;
