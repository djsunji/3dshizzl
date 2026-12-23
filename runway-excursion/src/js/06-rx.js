// Rechnungen für Runway Excursion (070), ohne Bild: im Browser und mit node (pruefen.js) nutzbar. Baut auf LW aus seitenwind/ auf.
// Überrollen: Landung der A321neo längs der Piste, vom Anflug bis zum Halt, mit sieben kleinen Fehlern zum Ein- und Ausschalten.
// Zu jedem Zeitpunkt steht dabei, wo das Flugzeug mit bester Bremsung noch hielte (best). Dahinter Streifen, RESA oder EMAS, Zaun und Strasse.
// Seitlich hinaus: die Landung in sechs Freiheitsgraden aus LW, dazu weicher Boden neben der Schulter. Beiwerte sind Lehrwerte. SI innen, kt nach aussen.
const RX = (() => {
  const { G, KT, FT, DEG, AC, clamp, lerp, smooth } = LW, L = 2100, RHO = 1.225; LW.RWY.len = L;
  const TDZ = 700, STRIP = 60, SHOULDER = 7.5, VAPP = LW.vref(AC.m) + 5;                // Aufsetzzone: erstes Drittel, höchstens 900 m
  /* ---------- Die kleinen Fehler, in der Reihenfolge, in der sie im Flug auftreten ---------- */
  const F = {
    tail: { n: '10 kt tailwind', s: 'Tailwind', c: '#1595e6', v: 10 }, spd: { n: '10 kt too fast', s: 'Too fast', c: '#7c5cf0', v: 10 },
    high: { n: '80 ft at the threshold', s: 'Too high', c: '#c04fd8', v: 80 }, flt: { n: '3 s of floating', s: 'Floating', c: '#e0428c', v: 3 },
    wat: { n: 'Braking only medium', s: 'Less grip', c: '#e8590c', v: 1 }, rev: { n: 'Reverse 10 s late', s: 'Late reverse', c: '#e8a50c', v: 10 }, brk: { n: 'Brakes eased for 5 s', s: 'Brakes eased', c: '#a3a30f', v: 5 },
  }, FK = Object.keys(F);
  const SURF = { good: { mu: 0.30, f: 0.42 }, med: { mu: 0.185, f: 0.40 } }, muOf = (k, v) => SURF[k].mu * (1 - SURF[k].f * clamp(v / 75, 0, 1));
  const ENG = { md: 330, VF: 130, core: 20e3, ri: 0.34, idle: 5.5e3, app: 28e3, toga: 118e3 }, revF = (r, V) => ENG.md * r * V + ENG.md * r * ENG.VF * r - ENG.core * r * r;
  const END = { r90: { n: 'RESA 90 m', len: 90 }, r240: { n: 'RESA 240 m', len: 240 }, emas: { n: 'EMAS', len: 240 } }, BED = [L + STRIP, L + STRIP + 130];
  const fenceX = e => L + STRIP + END[e].len + (e === 'r90' ? 40 : 100), roadX = e => fenceX(e) + 14;

  /* ---------- Längs der Piste ---------- */
  function start(c) {
    c = Object.assign({ tail: 0, spd: 0, high: 0, flt: 0, wat: 0, rev: 0, brk: 0, end: 'r240', h0: 62 }, c); const dz = c.high ? (F.high.v - 50) * FT : 0, va = VAPP + (c.spd ? F.spd.v : 0), hw = c.tail ? -F.tail.v : 0;
    return { c, t: 0, dz, hw: hw * KT, h: c.h0, x: (15.24 + dz - c.h0) / Math.tan(3 * DEG), V: va * KT, gs: (va - hw) * KT, vy: -(va - hw) * KT * Math.tan(3 * DEG), th: 2.7 * DEG, air: true, tt: 0, spo: 0, rs: 0, rn: ENG.ri, Tf: ENG.app, brk: 0, a: 0, ad: 0, ar: 0, ab: 0, as: 0, hold: 0, ev: [], td: [], ga: 0, cN: 0, cM: 0, idle: 0 };
  }
  const ev = (s, k) => { if (s.ev && !s.ev.some(e => e.k === k)) s.ev.push({ k, t: s.t, x: s.x, kt: s.gs / KT }); }, has = (s, k) => s.ev.find(e => e.k === k);
  // Abbremsung durch den Boden hinter der Piste, m/s²
  function soil(x, end) { if (x < L) return 0; if (end === 'emas' && x > BED[0] && x < BED[1] + 6) return lerp(2, 6.6, smooth(x, BED[0], BED[0] + 45)); return x > fenceX(end) ? 3.6 : 2.2; }
  // u: { rev: 0 keiner, 1 voll, 0.5 Leerlauf; ped: 0 … 1 (Anteil der Haftung) ; ga }
  function step(s, u, dt) {
    const c = s.c, W = AC.m * G; s.t += dt; if (u.ga && !s.ga) { s.ga = 1; s.gaT = s.t; ev(s, 'ga'); }
    if (s.ga) {                                                          // Durchstarten: Schub kommt in fünf Sekunden, gedreht wird erst mit genug Fahrt
      const q = s.t - s.gaT; s.Tf += (ENG.toga * 2 - s.Tf) * Math.min(1, dt / 2.1); const acc = s.Tf / AC.m * 0.8 - 0.9; s.gs = Math.min((VAPP + 14) * KT, s.gs + (s.air && s.h > 12 ? 0.35 : 1) * acc * dt); s.V = s.gs + s.hw; s.spo = Math.max(0, s.spo - dt); s.rs = 0; s.idle = 0; s.ab = s.ar = s.ad = 0;
      const up = s.air ? q > 1.6 : s.V > (VAPP - 4) * KT && q > 3.2; if (up) s.rot = 1; s.th += ((s.rot ? 12 : s.air ? 5.5 : 3) * DEG - s.th) * Math.min(1, dt * (s.rot ? 0.45 : 0.8)); if (s.rot || s.air) { const go = s.rot && s.th > 6.4 * DEG; s.vy += ((go ? 8 : -1.1) - s.vy) * Math.min(1, dt * (go ? 0.4 : 0.5)); }
      s.h = Math.max(0, s.h + (s.air || s.th > 7 * DEG ? s.vy : 0) * dt); if (s.h <= 0 && s.air) { s.air = false; touch(s); } else if (s.h > 0.3) s.air = true; s.cM = s.air ? 0 : 0.7; s.cN = 0; s.x += s.gs * dt; s.a = -acc; if (s.h > 15) ev(s, 'clear'); return;
    }
    if (s.air) {
      const fl = s.h < 9.1; if (s.x >= 0) ev(s, 'thr'); if (fl) { ev(s, 'flare'); if (s.h < 6) s.idle = 1; }
      const over = Math.max(0, s.V / KT - VAPP + 1), hl = (c.flt && !s.ideal ? F.flt.v : 0) + over * 0.1; let vd = fl ? -(0.75 + 0.33 * Math.max(0, s.h)) : -s.gs * Math.tan(3 * DEG); if (fl && s.h < 1.6 && s.hold < hl) { s.hold += dt; vd = -0.12; }
      s.vy += (vd - s.vy) * Math.min(1, dt * 4); s.th += ((fl ? (s.h < 2 ? 5.6 + s.hold * 0.3 : 5.4) : 2.7) * DEG - s.th) * Math.min(1, dt * 0.8); s.Tf += ((s.idle ? ENG.idle : ENG.app) - s.Tf) * Math.min(1, dt / 1.2);
      s.gs -= (fl ? 0.72 : 0) * dt; s.V = s.gs + s.hw; s.h += s.vy * dt; s.x += s.gs * dt; s.a = fl ? 0.72 : 0; s.cM = s.cN = 0; if (s.h <= 0) { s.h = 0; s.air = false; touch(s); } return;
    }
    s.tt += dt; const tt = s.tt; s.idle = 1; s.cM = smooth(tt, 0, 0.5); s.th = lerp(s.th0, -0.35 * DEG, smooth(tt, 0.8, 3.8)); s.cN = smooth(tt, 3.4, 4); if (tt > 3.8) ev(s, 'nose'); s.spo += clamp(1 - s.spo, -dt, dt / 1.0);
    /* Kräfte in m/s² */
    const q = 0.5 * RHO * s.V * s.V * AC.S, cl = 1.27 + 5.7 * s.th, N = Math.max(0, W - q * cl * (1 - 0.78 * s.spo)); s.ad = q * (AC.CD0 + cl * cl / 58 * (1 - 0.7 * s.spo) + 0.09 * s.spo) / AC.m + 0.15 * N / W;
    s.rs = clamp(s.rs + (u.rev ? dt : -dt) / 1.9, 0, 1); if (u.rev) ev(s, 'rev'); const rT = u.rev > 0.6 && s.rs > 0.92 ? 1 : ENG.ri; s.rn += (rT - s.rn) * Math.min(1, dt / 1.5); s.Tf += (ENG.idle - s.Tf) * Math.min(1, dt); if (s.rn > 0.9) ev(s, 'full'); s.ar = 2 * lerp(-ENG.idle, revF(s.rn, s.V), smooth(s.rs, 0.25, 0.95)) / AC.m;
    const off = s.x > L, mx = muOf(c.wat ? 'med' : 'good', s.gs) * N * 0.92 / AC.m; s.brk += clamp(clamp(u.ped, 0, 1) - s.brk, -dt * 2, dt * 1.1); s.ab = off ? 0 : s.brk * mx; s.as = soil(s.x, c.end); if (off) { ev(s, 'end'); if (c.end === 'emas' && s.x > BED[0]) ev(s, 'bed'); if (s.x > fenceX(c.end)) ev(s, 'fence'); }
    s.a = Math.max(s.gs > 0 ? 0.25 : 0, s.ad + (off && s.gs < 25 ? 0 : s.ar) + s.ab + s.as); if (s.coast && s.x < L) s.a = 0; const g0 = s.gs; s.gs = Math.max(0, s.gs - s.a * dt); s.x += (g0 + s.gs) / 2 * dt; s.V = Math.max(0, s.gs + s.hw); if (s.gs <= 0.05) { s.gs = 0; ev(s, 'stop'); }
  }
  function touch(s) { s.tt = 0; s.th0 = s.th; s.air = false; ev(s, 'td'); if (s.td) s.td.push({ t: s.t, x: s.x, z: 0, fpm: -s.vy / FT * 60, pitch: s.th / DEG, kt: s.gs / KT }); s.vy = 0; }
  // Bremsen und Umkehrschub nach Skript; ideal: alles sofort und voll
  function pilot(s) {
    const c = s.c, u = { rev: 0, ped: 0, ga: 0 }; if (c.gaAt !== undefined && s.t >= c.gaAt) u.ga = 1; if (s.air) return u;
    if (s.ideal) { u.rev = 1; u.ped = 1; return u; } if (c.hand) { u.rev = u.ped = c.stopAt !== undefined && s.t >= c.stopAt ? 1 : 0; if (!u.ped && s.tt > 1) u.ped = 0.3; return u; }
    u.rev = s.tt > (c.rev ? F.rev.v + 0.8 : 0.8) ? (s.gs / KT < 25 ? 0.5 : 1) : 0; u.ped = s.tt > 1.2 ? 1 : 0; if (c.brk && s.tt > 7 && s.tt < 7 + F.brk.v) { u.ped = 0.05; ev(s, 'ease'); } return u;
  }
  // Wo hielte das Flugzeug von hier an mit bester Bremsung? (auf der Piste weitergerechnet, auch über ihr Ende hinaus)
  function best(s0) {
    const s = Object.assign({}, s0, { ev: null, td: null, ideal: 1, coast: 0, c: Object.assign({}, s0.c, { end: 'r240' }) }); let n = 0; if (s.x > L) return s.x + s.gs * s.gs / 2 / 2.4;
    const x0 = s.x; while (s.gs > 0.3 && n++ < 1600) { if (s.x > L - 1) s.x -= 5000; step(s, pilot(s), 0.06); } void x0; return s.x < -1000 ? s.x + 5000 * Math.round((L - s.x) / 5000) : s.x;
  }
  const comp = (s, k) => s.air ? 0 : AC.EXT * (k === 'n' ? s.cN : s.cM);
  const snap = (s, b) => ({ t: s.t, x: s.x, z: 0, h: s.air ? s.h + AC.EXT : AC.EXT * (1 - s.cM), psi: 0, th: s.th, ph: 0, kt: s.V / KT, gs: s.gs / KT, vs: s.vy, vz: 0, b: 0, conf: s.ga && s.h > 5 ? 4 : 5, gear: 1, spo: s.spo, rev: s.rs, brk: s.ab, thr: clamp((s.Tf - ENG.idle) / 2e5, 0, 1) * 1, dr: 0, sx: 0, sy: 0, cL: comp(s), cR: comp(s), cN: comp(s, 'n'), g: 1, tail: 9, wz: 0, wx: -s.hw, side: 0, idle: s.idle, air: s.air ? 1 : 0, ad: s.ad, ar: s.ar, ab: s.ab, as: s.as, a: s.a, best: b, ga: s.ga, rn: s.rn, alt: s.h, ped: s.brk });
  // Ganze Landung. c: Fehler (0/1), end, gaAt (Zeit des Durchstartens), hand + stopAt (Übung)
  function land(c) {
    const s = start(c), tr = [], dt = 0.02; let n = 0, b = 0;
    while (s.t < 140) { if (n % 5 === 0) { if (n % 15 === 0) b = s.ga ? 0 : best(s); tr.push(snap(s, b)); } n++; step(s, pilot(s), dt); if (has(s, 'stop') || (s.ga && s.h > 90) || s.x > L + 1500) break; }
    for (let i = 0; i < 25; i++) { s.t += 0.1; tr.push(snap(s, s.x)); } return done(s, tr, s.c);
  }
  // Nur das Ende: mit v (kt) über das Pistenende
  function over(v, end) {
    const s = start({ end, wat: 1 }); Object.assign(s, { x: L - 150, h: 0, air: false, tt: 20, th0: 0, th: -0.35 * DEG, gs: v * KT, V: v * KT, spo: 1, rs: 1, rn: ENG.ri, coast: 1, cM: 1, cN: 1 }); const tr = [], dt = 0.02; let n = 0;
    while (s.t < 90) { if (n++ % 4 === 0) tr.push(snap(s, s.x)); step(s, { rev: 0.5, ped: 1 }, dt); if (has(s, 'stop')) break; } for (let i = 0; i < 25; i++) { s.t += 0.1; tr.push(snap(s, s.x)); } return done(s, tr, s.c);
  }
  function done(s, tr, c) { const e = k => has(s, k), R = { c, tr, ev: s.ev, td: s.td, T: tr[tr.length - 1].t, e, stopX: s.x, ga: !!s.ga, endKt: e('end') ? e('end').kt : 0, xTd: s.td[0] ? s.td[0].x : 0, left: L - s.x }; R.out = !R.ga && s.x > L; R.stopped = !!e('stop'); return R; }
  // Haltepunkt mit den ersten Fehlern der Kette, einer nach dem anderen dazu: [Name, von, bis]
  const FREE = {};
  function stopAt(c) { const k = FK.filter(f => c[f]).join(); if (FREE[k] !== undefined) return FREE[k]; const s = start(c); let n = 0, sh = 0; while (n++ < 9000) { if (s.x > L - 1) { s.x -= 4000; sh += 4000; } step(s, pilot(s), 0.02); if (has(s, 'stop')) break; } return FREE[k] = s.x + sh; }   // so weit bräuchte es Piste
  function chain(c) { const on = {}, out = []; let x = stopAt({}); const base = x; for (const k of FK) if (c[k]) { on[k] = 1; const y = stopAt(on); out.push([k, x, y]); x = y; } return { base, seg: out, need: x }; }

  /* ---------- Seitlich hinaus ---------- */
  const VF = {
    wind: { n: 'Crosswind 24 kt, gusts', s: 'Strong crosswind' }, slip: { n: 'Slippery runway', s: 'Slippery' }, side: { n: 'Touchdown 5 m off, drifting', s: 'Drifting' }, rev: { n: 'Full reverse held', s: 'Full reverse' }, late: { n: 'Pedals 3 s late', s: 'Late pedals' },
  }, VK = Object.keys(VF);
  const EDGE = LW.RWY.w / 2, PULL = 0.3; LW.SURF.med = { n: 'Slippery', mu: 0.1545, br: 0.15, max: 20 };
  function veer(c) {
    c = Object.assign({ wind: 0, slip: 0, side: 0, rev: 0, late: 0, fix: 0 }, c); const cross = c.wind ? 24 : 12, s = LW.newPlane({ cross, head: 5, gust: c.wind ? 5 : 0, surf: c.slip ? 'med' : 'wet', h: 45 }), cfg = { tech: 'part', flare: 'ok', after: 'hold', rev: c.rev ? 1 : 0.2, brk: 0.5, fixAt: 5 }, tr = [], dt = 0.01, off = c.side ? 11 : 0; let n = 0, end = null, o = 0;
    while (s.t < 90) {
      if (!s.td.length) o = off * smooth(s.H, 16, 1.5); const q0 = s.td.length ? 0 : o; s.z -= q0; s.zm -= q0; s.zc -= q0; const u = LW.pilot(s, cfg); s.z += q0; s.zm += q0; s.zc += q0;
      if (s.td.length) { const tt = s.t - s.td[0].t; if (c.late && tt < 3.6) { u.ped = 0; } if (c.late && !s.lt && tt > 0.5) { s.lt = 1; s.ev.push({ k: 'late', t: s.t, x: s.x }); } if (tt > 1.5 && !s.rv && s.gn > 0) { s.rv = 1; s.ev.push({ k: 'rev', t: s.t, x: s.x }); } }
      if (c.fix && s.gn > 0 && !s.back) { if (!s.fx && Math.abs(s.zm) > 6 && s.zm * s.vz > 0) { s.fx = s.t; s.ev.push({ k: 'fix', t: s.t, x: s.x }); } if (s.fx) { u.brk = 0; u.rev = 0.05; if (s.t > s.fx + 1.5 && s.zm * s.vz < 0 && Math.abs(s.vz) > 0.25) { s.back = s.t; s.ev.push({ k: 'back', t: s.t, x: s.x }); } } }
      if (s.back) { u.rev = 0.35; u.brk = 0.4 * smooth(s.t, s.back, s.back + 2); }
      if (n % 5 === 0) { const q = LW.snap(s, u); q.pd = u.ped || 0; q.off = Math.max(0, Math.abs(q.z) + AC.zm + 0.6 - EDGE); q.best = 0; tr.push(q); } LW.step(s, u, dt); n++; if (!isFinite(s.x + s.z + s.psi)) break;
      if (!s.air && s.gn > 0) {                                          // Voller Umkehrschub zieht mit dem Vorhaltewinkel quer und stört das Seitenruder: als Querzug nach Lee. Langsam führt das Bugrad
        const v = s.vx / KT, q = cross / 24 * (c.slip ? 1 : 0.4); if (u.rev > 0.6) s.vz += PULL * q * smooth(s.rev, 0.5, 1) * smooth(v, 25, 60) * dt;
        if (v < 48) { const k = 1 - smooth(v, 32, 48); s.r += (-s.psi * 0.35 - s.r) * k * 2.2 * dt; s.vz -= s.vz * k * 0.8 * dt; }
      }
      if (!s.air) for (const sd of [-1, 1]) { const w = s.zm + sd * AC.zm; if (Math.abs(w) > EDGE + SHOULDER && s.vx > 0.3) { const a = 1.5; s.vx = Math.max(0, s.vx - a * dt); s.vz -= Math.sign(s.vz) * Math.min(Math.abs(s.vz), a * 0.4 * dt); s.r += sd * a * AC.m * AC.zm / AC.Iz * dt; if (!s.gr0) { s.gr0 = 1; s.ev.push({ k: 'grass', t: s.t, x: s.x, kt: s.vx / KT }); } } }
      if (!s.air && s.vx < 0.4 && end === null) { end = s.t; s.vx = s.vz = s.r = 0; s.ev.push({ k: 'stop', t: s.t, x: s.x }); } if (end !== null) { s.vx = s.vz = s.r = 0; if (s.t > end + 2.5) break; }
    }
    const R = LW.finish(s, tr, c); R.out = !!R.e('off'); R.veer = 1; R.zMax = tr.filter(q => s.td[0] && q.t > s.td[0].t).reduce((a, q) => Math.abs(q.z) > Math.abs(a) ? q.z : a, 0); return R;
  }

  /* ---------- Übung: weiter oder durchstarten? ---------- */
  function drill(r) { const c = { hand: 1 }, p = r(); const n = p < 0.3 ? 0 : p < 0.5 ? 1 : p < 0.7 ? 2 : p < 0.88 ? 3 : 5, L0 = ['tail', 'spd', 'high', 'flt', 'wat'].map(k => [r(), k]).sort((a, b) => a[0] - b[0]); for (let i = 0; i < n; i++) c[L0[i][1]] = 1; return c; }
  // Was wäre die richtige Antwort? Aufsetzen hinter der Aufsetzzone oder kein Halt auf der Piste mit 15 % Reserve
  function judge(c) { const s = start(Object.assign({}, c, { hand: 0 })); let n = 0; while (s.air && n++ < 9000) step(s, { rev: 0, ped: 0 }, 0.02); const td = s.x, b = best(s); return { td, best: b, ga: td > TDZ || b > L - 0.15 * b, sure: b > L }; }
  return { L, TDZ, STRIP, SHOULDER, EDGE, VAPP, F, FK, VF, VK, END, BED, SURF, fenceX, roadX, soil, start, step, pilot, best, snap, land, over, done, has, stopAt, chain, veer, drill, judge };
})();
if (typeof module !== 'undefined') module.exports = RX;
