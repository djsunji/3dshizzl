// Rechnungen für den Startabbruch, ohne Bild: im Browser und mit node (pruefen.js) nutzbar. Schub, Widerstand, V1, VR und Pistenlängen kommen aus
// RT (startschub/src/js/05-rechnen.js). Hier dazu: das Ereignis, die Reaktionszeit, jede Bremshilfe einzeln in der Zeit, die Energie je Bremse,
// die Bremswärme danach (Modell wie in fahrwerk/), Pistenende, RESA und EMAS, die richtige Entscheidung und die Übungsfälle.
// Lehrwerte, keine Herstellerdaten. Einheiten: SI, Fahrt v in kt CAS, gs in m/s, Energie in J, Wärme in Minuten.
if (typeof module !== 'undefined') var RT = require('../../../startschub/src/js/05-rechnen.js');
const RJ = (() => {
  const { G, KT, FT, AC, FLAP, RWY, SFC, clamp } = RT, lerp = (a, b, u) => a + (b - a) * u, sm = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const L = RWY.len, RESA = [L + 60, L + 300], EMAS = [L + 60, L + 190], AB_MIN = 72, MARG = 2;
  // Ereignisse. eng: das rechte Triebwerk (Nr. 2) fällt aus, hi: auch über 100 kt ein Abbruchgrund (bis V1), tyre: Reifen, jam: das Flugzeug lässt sich nicht drehen
  const EV = {
    eng: { n: 'Engine failure', hi: 1, eng: 1, say: 'Engine failure', ecam: ['ENG 2 FAIL', 'amb'] },
    fire: { n: 'Engine fire', hi: 1, eng: 0, say: 'Engine fire', ecam: ['ENG 2 FIRE', 'red'] },
    tyre: { n: 'Tyre burst', hi: 0, tyre: 1, say: 'Loud bang, vibration', ecam: null },
    door: { n: 'Door caution', hi: 0, say: 'Amber caution', ecam: ['DOOR L FWD CABIN', 'amb'] },
    window: { n: 'Side window opens', hi: 0, say: 'Side window opens, loud noise', ecam: null },
    config: { n: 'Configuration warning', hi: 1, say: 'Configuration warning', ecam: ['CONFIG FLAPS NOT IN T.O', 'red'] },
    jam: { n: 'Elevator jammed', hi: 0, jam: 1, say: 'The nose does not lift', ecam: null },
    none: { n: 'Nothing', hi: 0, say: '', ecam: null },
  };
  const defaults = () => ({ m: 79000, oat: 15, qnh: 1013, wind: 0, pos: 'C', sfc: 'dry', flap: 2, ratio: 1.13, packs: true, ai: 0, der: 0, ob: 200 });
  const opt = () => ({ ev: 'eng', vE: null, react: 1, dec: 'stop', brk: 'auto', spl: true, rev: 0, skid: true, end: 'resa', T0: 100, worn: false, dryV1: false });
  // V1, VR, V2 bei vollem Schub. dryV1: die Besatzung rechnet mit trockener Piste, obwohl sie nass ist
  const pm = new Map();
  function plan(c, o) { const q = o && o.dryV1 ? Object.assign({}, c, { sfc: 'dry' }) : c, k = JSON.stringify(q); let p = pm.get(k); if (!p) { p = RT.plan(q, q.oat); if (pm.size > 80) pm.clear(); pm.set(k, p); } return p; }
  const vef = p => p.v1 - 0.5 * (p.V.D.R.a('A', p.v1) + p.V.D.R.a('O', p.v1));   // Ausfall 1 s vor V1: die erste Handlung fällt dann auf V1
  // Darf man abbrechen? Regel nach Airbus: unter 100 kt bei jeder Störung, darüber nur bei ernsten, ab V1 nur, wenn das Flugzeug nicht fliegen kann
  function right(ev, v, v1) { const e = EV[ev]; if (ev === 'none') return 'go'; if (e.jam) return 'stop'; if (v > v1 + 0.5) return 'go'; if (v < 100) return 'stop'; if (e.tyre) return v < v1 - 20 ? 'stop' : 'go'; return e.hi ? 'stop' : 'go'; }

  /* ---------- Der Lauf in der Zeit ---------- */
  // o.actT: Zeit der ersten Handlung (Übung), sonst Ereignis + react
  function sim(c, o) {
    o = Object.assign(opt(), o); const p = plan(c, o), ev = EV[o.ev], a0 = RT.atm(c, c.oat), sq = Math.sqrt(a0.s), rho = 1.225 * a0.s, F = FLAP[c.flap], W = c.m * G, s = SFC[c.sfc], T0 = RT.rated(c, c.oat), w = c.wind * KT, dt = 0.02, x0 = RT.startX(c);
    const vE = o.ev === 'none' ? 1e9 : ev.jam ? p.vr + 4 : o.vE === null || o.vE === undefined ? vef(p) : o.vE, tr = [], E = []; let t = 0, x = x0, h = 0, v = 0, ph = 'roll', tE = null, tA = o.actT === undefined ? null : o.actT, th = 0, gam = 0, tr0 = null, tl = null, tg = null, gear = 1;
    let sp = 0, bp = 0, rv = 0, e0 = 0.05, e1 = 0.05, Eb = 0, Er = 0, Ed = 0, tab = null, tmn = null, off = false, vEnd = null, gmax = 0, act = null, i = 0, dec = 0, bursts = 0;
    const evt = (k, q) => E.push(Object.assign({ k, t, x, h, v }, q)), go = o.dec === 'go' && o.actT === undefined, C = HB.mass * HB.cp * (o.worn ? HB.worn : 1);
    if (o.vE !== null && o.vE !== undefined && o.vE <= 1 && o.ev !== 'none') { tE = 0; evt('event'); }
    while (t < (o.tEnd || 150)) {
      const tas = v * KT / sq, gs = Math.max(0, tas - w), q = 0.5 * rho * tas * tas; if (gs > gmax) gmax = gs;
      if (tE === null && v >= vE) { tE = t; evt('event'); if (ev.tyre) bursts = 1; }
      if (!go && act === null && ph !== 'air' && (tA !== null ? t >= tA : tE !== null && t >= tE + o.react)) { act = t; ph = 'stop'; evt('act'); if (o.brk === 'auto') { if (o.spl && v >= AB_MIN) tab = t + 0.6; else tmn = t + 2.0; } else tmn = t + (o.brk === 'late' ? 3.5 : 0.5); }
      // Triebwerke: Hochlauf, Ausfall, Leerlauf nach dem Zurückziehen, Umkehrschub
      const cmd = act !== null && t >= act + 0.2 ? 0.05 : 1, f0 = ev.eng && tE !== null ? 0.0 : cmd; e0 += (f0 - e0) * dt / (f0 < e0 ? (cmd > 0.5 ? 0.35 : 0.7) : 1.6); e1 += (cmd - e1) * dt / (cmd < e1 ? 0.7 : 1.6);
      const nrev = act === null ? 0 : Math.min(o.rev, ev.eng || o.ev === 'fire' ? 1 : 2); if (nrev && t > act + 0.6) rv = clamp(rv + dt / 1.8, 0, 1); const rk = rv >= 1 ? sm(gs / KT, 45, 72) * clamp((t - act - 2.4) / 2.5, 0, 1) : 0, Fr = nrev * T0 * (0.02 * (rv >= 1 ? 1 : 0) + 0.2 * rk);
      // Störklappen kommen mit den Hebeln im Leerlauf ab 72 kt (scharf gestellt); mit Umkehrschub auch sonst
      if (act !== null && ((o.spl && sp + v > AB_MIN) || (nrev && rv > 0.6))) sp = clamp(sp + dt / 0.8 * (t > act + 0.4 ? 1 : 0), 0, 1);
      const tb = tab !== null ? tab : tmn, want = tb === null || t < tb ? 0 : tab === null && o.brk === 'half' ? 0.5 : o.brk === 'fade' && t > tb + 5 ? 0.35 : 1; bp += clamp(want - bp, -dt / 0.4, dt / 0.9);
      const on = x < L + 60, lift = q * AC.S * AC.clG * (1 - 0.85 * sp), N = Math.max(0, W - lift), muB = (s.brk - (c.sfc === 'wet' ? 0.0006 * v : 0)) * bp * (o.skid ? 1 : 0.62) * (1 - 0.17 * bursts) * (on ? 1 : 0.35);
      const D = q * AC.S * (F.cd0 + AC.gear + AC.k * AC.clG * AC.clG + 0.05 * sp + (ev.eng && tE !== null ? AC.oei : 0)), Rr = (AC.mu + s.roll + 0.012 * bursts) * N, soft = on ? 0 : o.end === 'emas' && x > EMAS[0] && x < EMAS[1] ? 0.62 * W : 0.12 * W;
      if (ph === 'roll' || ph === 'stop') {
        const Th = T0 * (e0 + e1) * RT.clamp(1 - AC.lapse[0] * tas / KT + AC.lapse[1] * (tas / KT) ** 2, 0, 1), Fb = muB * N, a = (Th - D - Rr - Fb - Fr - soft) / c.m; dec = a;
        if (act !== null) { Eb += Fb * gs * dt; Er += Fr * gs * dt; Ed += (D + Rr + soft) * gs * dt; }
        v = Math.max(0, v + a * dt * sq / KT); if (ph === 'roll' && v >= p.v1 && !E.some(z => z.k === 'v1')) evt('v1'); if (ph === 'roll' && v >= 100 && !E.some(z => z.k === 'kt100')) evt('kt100');
        if (ph === 'roll' && !ev.jam && v >= p.vr) { ph = 'rot'; tr0 = t; evt('vr'); } else if (ph === 'roll' && ev.jam && v >= p.vr && !E.some(z => z.k === 'vr')) evt('vr');
        x += gs * dt;
      } else if (ph === 'rot') { const Th = T0 * (e0 + e1) * 0.8, a = (Th - D - Rr) / c.m * 0.85; dec = a; v += a * dt * sq / KT; th = Math.min(9.5, (t - tr0) * 3.6); x += gs * dt; if (t - tr0 >= 2.5) { ph = 'air'; tl = t; evt('lof'); } }
      else {
        const vt = p.v2 + (ev.eng ? 0 : 10), k = { gear: gear > 0.3 ? 1 : 0, ge: h < 35 * FT ? 1 : 0 }, ex = lerp(RT.grad(c, c.m, c.oat, c.oat, 1, v, k), RT.grad(c, c.m, c.oat, c.oat, 2, v, k), ev.eng ? 0 : 1), a = clamp((vt - v) * 0.5, -0.8, Math.max(0.2, ex * G / KT * 0.35)); v += a * dt; dec = a * KT;
        const gt = Math.min(0.2, Math.max(0.004, ex - a * KT / G)); gam = h < 12 ? gt * clamp((t - tl + dt / 2) / 3, 0, 1) : gam + (gt - gam) * Math.min(1, dt); th += (Math.atan(gam) / Math.PI * 180 + 7.6 - th) * dt * 0.8; if (h > 12 && tg === null) tg = t + 0.3; if (tg !== null) gear = clamp(1 - (t - tg) / 6, 0, 1);
        const h0 = h; h += gs * gam * dt; x += gs * dt; if (h0 < 35 * FT && h >= 35 * FT) evt('scr');
      }
      if (vEnd === null && ph !== 'air' && x >= L) { vEnd = gs / KT; off = true; evt('end'); }
      if (i++ % 5 === 0 || v <= 0) tr.push({ t, x, h, v, gs: v <= 0 ? 0 : gs, th, gam: Math.atan(gam) * 180 / Math.PI, gear, eng: [e1, e0], lev: act !== null ? 0 : 1, sp, brk: bp, rev: rv, a: v <= 0 ? 0 : dec, Eb, Er, Ed, T: o.T0 + Eb / 4 / C, Fb: muB * N, Fr, D: D + Rr });
      t += dt; if (act !== null && v <= 0.2) { v = 0; tr.push(Object.assign({}, tr[tr.length - 1], { t, x, v: 0, gs: 0, a: 0, Fb: 0, Fr: 0, D: 0, Eb, Er, Ed })); evt('stopped'); break; }
      if (act === null && ((ph === 'air' && h > 130) || (ph !== 'air' && x > L + 320))) { if (ph !== 'air') evt('wreck'); break; }
      if (act !== null && x > L + (o.far ? 1500 : 305)) { evt('out'); break; }
    }
    const e = tr[tr.length - 1], g = k => E.find(z => z.k === k), st = g('stopped'), ac = g('act'), scr = g('scr'), Et = Eb + Er + Ed;
    return { c, o, p, vE, tr, ev: E, T: e.t, x0, stop: st ? st.x : null, left: st ? L - st.x : null, vOut: g('out') ? v * KT / sq / KT : null, vEnd, off, vAct: ac ? ac.v : null, vMax: Math.max(...tr.map(q => ph === 'air' ? 0 : q.v)) || null, ke: 0.5 * c.m * gmax * gmax, gmax, Eb, Er, Ed, Et, per: Eb / 4, Tend: o.T0 + Eb / 4 / C, scr: scr ? scr.x : null, needGo: ac === undefined };
  }
  const evOf = (F, k) => F.ev.find(z => z.k === k);
  /* Kurven: Ort des Halts nach der Fahrt bei der ersten Handlung; Ort in 35 ft nach der Fahrt beim Ausfall. An der gemachten Wahl von Bremse, Klappen … */
  const cm = new Map();
  function curves(c, o) {
    const k = JSON.stringify([c, Object.assign({}, o, { vE: 0, react: 0, dec: 0, ev: 0, actT: 0 })]); let r = cm.get(k); if (r) return r; const p = plan(c, o), S = [], Go = []; for (let v = 40; v <= Math.ceil(p.vr / 5) * 5 + 10; v += 5) { const q = Object.assign({}, o, { ev: 'eng', vE: Math.max(1.1, v - 3), react: 0.75, dec: 'stop', far: 1 }); delete q.actT; if (v < p.vr + 6) { const f = sim(c, Object.assign(q, v > p.vr - 4 ? { ev: 'jam2' } : {})); if (f.stop) S.push([f.vAct, f.stop]); } if (v >= 80 && v <= p.vr) { const f = sim(c, Object.assign({}, q, { ev: 'eng', vE: v, dec: 'go' })); if (f.scr) Go.push([v, f.scr]); } }
    r = { S, Go }; if (cm.size > 40) cm.clear(); cm.set(k, r); return r;
  }
  EV.jam2 = { n: '', hi: 0, jam2: 1, say: '', ecam: null };

  /* ---------- Bremswärme nach dem Halt ---------- */
  const HB = { mass: 40, cp: 1450, worn: 0.68, Crim: 62e3, amb: 15, FUSE: 177, TO: 300, Emax: 70e6 }, HT_T = 60;
  function heat(per, o) {
    o = Object.assign({ T0: 100, worn: false, fan: false, dur: 0.4 }, o); const C = HB.mass * HB.cp * (o.worn ? HB.worn : 1), dt = 0.01, rec = []; let T = o.T0, W = Math.min(o.T0, 20 + o.T0 * 0.25), Gs = 30, sen = T * 0.9, melt = null; const cap = x => C * (0.72 + 0.28 * sm(x, 100, 700));
    for (let i = 0; i <= HT_T / dt; i++) {
      const t = i * dt; if (i % 10 === 0) rec.push({ t, T, W, G: Gs, sen, psi: melt === null ? 220 * (1 + (Gs - 30) / 288) : 220 * Math.exp(-(t - melt) / 0.35), melt: melt !== null }); const fan = o.fan && t > 6, K = T + 273, Ka = HB.amb + 273, q = t < o.dur ? per * 2 * (1 - t / o.dur) / (o.dur * 60) : 0;
      const out = (fan ? 85 : 16) * (T - HB.amb) + 1.05e-8 * (K ** 4 - Ka ** 4), rim = 13 * (T - W) + 5.2e-9 * (K ** 4 - (W + 273) ** 4); T += (q - out - rim) / cap(T) * dt * 60; W += (rim - (fan ? 40 : 14) * (W - HB.amb) - 9 * (W - Gs)) / HB.Crim * dt * 60; Gs += (9 * (W - Gs) - 4 * (Gs - HB.amb)) / 3000 * dt * 24; sen += ((fan ? lerp(T, HB.amb, 0.5) : T * 0.97) - sen) / (fan ? 1.2 : 2.6) * dt; if (melt === null && W >= HB.FUSE) melt = t;
    }
    let Tm = 0, Wm = 0, tW = 0, sm1 = 0, tS = 0, cool = 0; for (const r of rec) { Tm = Math.max(Tm, r.T); if (r.W > Wm) { Wm = r.W; tW = r.t; } if (r.sen > sm1) { sm1 = r.sen; tS = r.t; } if (r.sen > HB.TO) cool = r.t; } if (cool >= HT_T - 0.2) cool = null;
    return { rec, per, Tm, Wm, tW, sen: sm1, tS, melt, cool };
  }
  const hm = new Map(); function heatM(per, o) { const k = Math.round(per / 1e5) + JSON.stringify(o); let r = hm.get(k); if (!r) { if (hm.size > 40) hm.clear(); hm.set(k, r = heat(per, o)); } return r; }
  function heatAt(H, t) { const q = clamp(t / 0.1, 0, H.rec.length - 1), i = Math.min(H.rec.length - 2, q | 0), u = q - i, a = H.rec[i], b = H.rec[i + 1], z = { t }; for (const n of ['T', 'W', 'G', 'sen', 'psi']) z[n] = lerp(a[n], b[n], u); z.melt = H.melt !== null && t >= H.melt; return z; }

  /* ---------- Übungsfälle ---------- */
  function randomCase(R, last) {
    const L0 = [['eng', 0], ['eng', 1], ['fire', 0], ['fire', 1], ['tyre', 0], ['tyre', 1], ['door', 0], ['window', 1], ['config', 0], ['jam', 0], ['none', 0]].filter(z => z.join() !== last), k = L0[Math.floor(R() * L0.length)], p = plan(defaults(), {}), v1 = p.v1, r = (a, b) => a + (b - a) * R();
    const vE = { eng0: () => r(60, v1 - 12), eng1: () => r(v1 + 2, p.vr - 2), fire0: () => r(70, v1 - 12), fire1: () => r(v1 + 2, p.vr - 2), tyre0: () => r(50, v1 - 32), tyre1: () => r(v1 - 14, v1 - 2), door0: () => r(35, 82), window1: () => r(106, v1 - 2), config0: () => 8, jam0: () => null, none0: () => null }[k.join('')]();
    return { id: k.join(), ev: k[0], vE, rev: 2 };
  }
  // Urteil: act = Lauf mit Handlung (oder ohne). tE nötig für die Reaktionszeit
  function judge(F, stopped) {
    const p = F.p, e = evOf(F, 'event'), ev = F.o.ev, want = e ? right(ev, e.v, p.v1) : 'go', a = evOf(F, 'act'), rt = a && e ? a.t - e.t : null;
    if (!stopped) return { ok: want === 'go', want, late: false, rt: null }; if (!e || a.t < e.t) return { ok: false, want: 'go', late: false, rt: null, none: true };
    const late = want === 'stop' && !EV[ev].jam && a.v > p.v1 + 0.6; return { ok: want === 'stop' && !late, want, late, rt };
  }
  return { G, KT, FT, L, RESA, EMAS, AB_MIN, MARG, EV, HB, HT_T, defaults, opt, plan, vef, right, sim, evOf, curves, heat: heatM, heatAt, randomCase, judge, sm };
})();
if (typeof module !== 'undefined') module.exports = RJ;
