// Rechenkern (ohne three.js, auch mit node prüfbar): Luftdruck und Kabine, Frischwassertank unter Druck, Warmwassergerät, Vakuumspülung,
// Umwälztoilette, Ablauf mit beheiztem Mast, Entsorgungsklappe, blaues Eis, Verbrauch auf einem Flug.
// Drücke in psi, Höhen in ft, Mengen in Litern, Temperaturen in °C, Zeiten in s.
const R = (function () {
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const to = (v, w, r) => v + clamp(w - v, -r, r);

  /* ---------- Luft ---------- Standardatmosphäre; Kabinenhöhe steigt gleichmässig bis 8000 ft bei FL390 */
  const pAlt = h => h <= 36089 ? 14.696 * Math.pow(1 - 6.8756e-6 * h, 5.2559) : 14.696 * 0.22336 * Math.exp(-(h - 36089) / 20806);
  const oat = h => 15 - 1.98 * Math.min(h, 36089) / 1000, cabAlt = h => 8000 * clamp(h / 39000, 0, 1), dpAlt = h => pAlt(cabAlt(h)) - pAlt(h);
  /* Füllhöhe im liegenden Zylinder: Anteil 0…1 → Höhe −1…1 (mal Radius) */
  const hCyl = f => { f = clamp(f, 0, 1); let a = 0, b = 2 * Math.PI; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if ((m - Math.sin(m)) / (2 * Math.PI) < f) a = m; else b = m; } return -Math.cos((a + b) / 4); };

  /* ---------- Frischwassertank ---------- Luft über dem Wasser drückt. n = Luftmenge in psi·l. Zeitraffer */
  const TK = { V: 200, dead: 12, set: 25, on: 23, off: 26.5, relief: 35, use: 5, fill: 9 };
  const newTank = (w, p) => { w = w === undefined ? 150 : w; p = p === undefined ? TK.set : p; return { w, p, n: (p + 14.7) * (TK.V + TK.dead - w), comp: false, air: 0, out: 0, over: 0, svc: '', t: 0 }; };
  function tankStep(s, dt, o) {
    while (dt > 0) {
      const h = Math.min(dt, 0.02); dt -= h; s.t += h; const Va = () => TK.V + TK.dead - s.w; s.p = s.n / Va() - 14.7; s.out = 0; s.air = 0; let q = 0;
      if (s.svc) {
        s.comp = false; s.n += (14.7 * Va() - s.n) * (1 - Math.exp(-h / 0.4)); // Belüftung offen: Druck weg
        if (s.p < 2) { if (s.svc === 'fill') { if (s.w < TK.V) { s.w = Math.min(TK.V, s.w + TK.fill * h); s.n = 14.7 * Va(); } else { s.over += h; if (s.over > 4) { s.svc = ''; s.over = 0; } } } else if (s.w > 0) { s.w = Math.max(0, s.w - TK.fill * h); s.out = 0; s.n = 14.7 * Va(); } }
      } else {
        s.over = 0;
        if (o.src === 'comp') { if (s.p < TK.on) s.comp = true; if (s.p > TK.off) s.comp = false; q = s.comp ? 420 : 0; } else { s.comp = false; if (o.src !== 'none') q = clamp((TK.set - s.p) * 220, 0, 600); }
        if (o.use && s.w > 0) { s.out = TK.use * Math.sqrt(clamp(s.p / TK.set, 0, 1.4)); if (s.p < 0.6) s.out = 0; s.w = Math.max(0, s.w - s.out * h); } s.n += q * h; s.air = q;
      }
      s.p = Math.max(0, s.n / Va() - 14.7);
    } return s;
  }

  /* ---------- Warmwassergerät ---------- */
  const HT = { lo: 43, hi: 47, trip: 88, inlet: 15 };
  const newHeat = () => ({ T: 45, on: false, trip: false, flow: 0 });
  function heatStep(s, dt, o) {
    while (dt > 0) { const h = Math.min(dt, 0.02); dt -= h; s.flow = to(s.flow, o.wash && !o.shut ? 1 : 0, h * 4); if (o.stuck) s.on = true; else { if (s.T < HT.lo) s.on = true; if (s.T > HT.hi) s.on = false; } if (s.T >= HT.trip) s.trip = true; const heat = s.on && !s.trip; s.heat = heat; s.T += h * ((heat ? 5.5 : 0) - s.flow * (s.T - HT.inlet) * 0.115 - (s.T - 22) * 0.004); } return s;
  }

  /* ---------- Vakuumtoilette ---------- */
  const VT = { alt: 16000, gen: 5, need: 4.5, rinse: 0.2, wait: 7, v0: 0.7, v1: 4.2 };
  const newFl = () => ({ run: false, t: 0, gen: 0, dp: 0, fail: '', wl: 0.35, n: 0, wt: 0, after: 0 });
  const lock = o => o.inop ? 'inop' : o.full ? 'full' : '';
  function press(s, o) { if (s.run) return false; s.fail = lock(o); if (s.fail) return false; s.run = true; s.t = 0; s.wt = 0; return true; }
  function flushStep(s, dt, o) {
    while (dt > 0) {
      const h = Math.min(dt, 0.02); dt -= h; s.nat = dpAlt(o.alt); if (o.full) s.wl = 0.93; else if (s.wl > 0.9) s.wl = 0.35;
      const want = (s.run || s.after > 0) && o.alt < VT.alt && !o.genFail; s.genOn = want; s.gen = to(s.gen, want ? 1 : 0, h / (want ? 1.4 : 2.2)); s.after = Math.max(0, s.after - h);
      s.dp = Math.max(s.nat, VT.gen * s.gen * s.gen);
      if (s.run) { if (s.t === 0 && s.dp < VT.need) { s.wt += h; if (s.wt > VT.wait) { s.run = false; s.fail = 'novac'; } } else { s.t += h; s.after = 2; if (s.t >= 5.2) { s.run = false; s.t = 0; s.n++; s.wl = Math.min(0.9, s.wl + 0.012); } } }
      s.rin = s.run ? smooth(s.t, 0.05, 0.3) * (1 - smooth(s.t, 2.6, 3.2)) : 0; s.valve = s.run ? smooth(s.t, VT.v0, VT.v0 + 0.25) * (1 - smooth(s.t, VT.v1, VT.v1 + 0.3)) : 0; s.slug = s.run ? clamp((s.t - 0.85) / 1.9, 0, 1) : 0;
    } return s;
  }

  /* ---------- Umwälztoilette ---------- */
  const newRec = () => ({ run: false, t: 0, wl: 0.4, flap: 0, pump: 0 });
  function recStep(s, dt) { if (s.run) { s.t += dt; if (s.t > 10) { s.run = false; s.t = 0; s.wl = Math.min(0.8, s.wl + 0.03); } } s.pump = s.run ? smooth(s.t, 0, 0.5) * (1 - smooth(s.t, 9, 10)) : 0; s.flap = s.run ? smooth(s.t, 0.8, 1.4) * (1 - smooth(s.t, 5, 6)) : 0; return s; }

  /* ---------- Ablauf und Mast ---------- */
  const newDr = () => ({ b: 0, v: 0, T: 40, ice: 0, q: 0, ov: 0 });
  function drainStep(s, dt, o) {
    while (dt > 0) {
      const h = Math.min(dt, 0.02); dt -= h; const Tw = o.htr ? (o.fly ? 40 : 25) : (o.fly ? -45 : 8); s.T += (Tw - s.T) * (1 - Math.exp(-h / 2.2));
      if (o.wtr) s.b += 0.16 * h; if (s.b > 0.14) s.op = true; if (s.b < 0.03) s.op = false; s.v = to(s.v, s.op ? 1 : 0, h * 3); s.q = s.b > 0 ? s.v * (1 - smooth(s.ice, 0.75, 1)) : 0; s.b = Math.max(0, s.b - 0.24 * s.q * h);
      if (s.b >= 1) { s.b = 1; s.ov = Math.min(1, s.ov + 0.08 * h); } else if (!o.wtr) s.ov = Math.max(0, s.ov - 0.1 * h);
      if (s.T < 0) s.ice = Math.min(1, s.ice + (0.012 + 0.13 * s.q) * h * (s.q > 0.02 || s.ice > 0.02 ? 1 : 0)); else s.ice = Math.max(0, s.ice - 0.2 * h * clamp(s.T / 15, 0, 1));
    } return s;
  }

  /* ---------- Entsorgungsklappe ---------- lk: ok, inner (Ventil undicht), cap (Deckel undicht), both */
  const newSv = () => ({ hose: false, ball: 0, open: false, cap: true, wl: 0.7, dirt: 1, blue: 0.1, rinse: false, spill: 0, ice: 0, q: 0, mid: 0 });
  function svStep(s, dt, o) {
    while (dt > 0) {
      const h = Math.min(dt, 0.02); dt -= h; s.ball = to(s.ball, s.open ? 1 : 0, h * 1.6); const lk = o.lk || 'ok';
      s.q = !s.cap && s.wl > 0.001 ? smooth(s.ball, 0.2, 1) : 0; s.wl = Math.max(0, s.wl - 0.14 * s.q * h); if (s.rinse) { s.wl = Math.min(1, s.wl + 0.06 * h); s.dirt = Math.max(0, s.dirt - 0.22 * h); } if (s.charge) { s.wl = Math.min(0.08, s.wl + 0.03 * h); s.blue = 1; s.dirt = 0; if (s.wl >= 0.08) s.charge = false; }
      if (s.q > 0.05 && !s.hose) s.spill = Math.min(1, s.spill + 0.3 * h);
      const i = lk === 'inner' || lk === 'both'; s.mid = to(s.mid, i ? 1 : 0, h * 0.35); s.leak = lk === 'both' && s.mid > 0.6 ? 1 : 0; s.ice = clamp(s.ice + (s.leak ? 0.075 : lk === 'ok' ? -0.5 : 0) * h, 0, 1);
    } return s;
  }

  /* ---------- Blaues Eis ---------- Zeit 0…100: Reiseflug bis 45, Sinkflug bis 80, dann bricht es bei 0 °C aussen ab */
  const IC = { cr: 35000, t1: 45, t2: 80, end: 100, kg: 2.5 };
  const altIce = t => t < IC.t1 ? IC.cr : t < IC.t2 ? lerp(IC.cr, 7000, (t - IC.t1) / (IC.t2 - IC.t1)) : 7000; IC.brk = (() => { let t = IC.t1; while (oat(altIce(t)) < 0) t += 0.05; return t; })(); IC.hit = IC.brk + 6;
  function ice(t) { const alt = altIce(t), k = smooth(t, 2, IC.t1), off = t >= IC.brk; return { t, alt, T: oat(alt), kg: IC.kg * k, k, off, u: clamp((t - IC.brk) / (IC.hit - IC.brk), 0, 1), hit: t >= IC.hit, n1: t < IC.hit ? 88 : lerp(88, 12, smooth(t, IC.hit, IC.hit + 9)), melt: smooth(t, IC.brk - 6, IC.brk) }; }

  /* ---------- Verbrauch ---------- Liter je Fluggast und Stunde nach Scholz (HAW Hamburg); 0.08 l Urin und Papier ist Lehrwert */
  const US = { basin: 0.11, flush: 0.07, galley: 0.02, body: 0.08, pre: 10, tank: 200, waste: 170 };
  function trip(pax, h) { const ph = pax * h, need = 0.2 * ph, f = Math.min(1, need > 0 ? US.tank / need : 1); return { need, left: Math.max(0, US.tank - need), grey: (US.basin + US.galley) * ph * f, waste: US.pre + US.flush * ph * f + US.body * ph, dry: US.tank / (0.2 * pax), wfull: (US.waste - US.pre) / ((US.flush + US.body) * pax) }; }

  return { clamp, lerp, smooth, pAlt, oat, cabAlt, dpAlt, hCyl, TK, newTank, tankStep, HT, newHeat, heatStep, VT, newFl, press, flushStep, newRec, recStep, newDr, drainStep, newSv, svStep, IC, ice, US, trip };
})();
if (typeof module !== 'undefined') module.exports = R;
