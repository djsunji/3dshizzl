// Rechnungen für Reversers, Spoilers & Autobrake (021/032), ohne Bild: im Browser und mit node (pruefen.js) nutzbar.
// Landung der A321neo vom Abfangen bis zum Stillstand: Auftrieb und Last auf den Rädern, Widerstand, Umkehrschub aus dem Impulssatz,
// Autobrake als Regler der Verzögerung, Logik der Bodenspoiler. Beiwerte sind Lehrwerte, keine Herstellerdaten. SI innen, kt nach aussen.
// Hebel je Triebwerk: 'cl' Steigflug (Schubautomatik), 'idle' Leerlauf, 'revi' Umkehr im Leerlauf, 'revm' volle Umkehr, 'toga'.
const BR = (() => {
  const G = 9.80665, KT = 0.514444, FT = 0.3048, DEG = Math.PI / 180, RHO = 1.225;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const RWY = { len: 2800, w: 45 };
  const AC = { m: 71000, S: 122.6, b: 35.8, AR: 10.45, CL0: 1.27, CLa: 5.7, CD0: 0.103, EXT: 0.33, zm: 3.795, brakes: 4, Cb: 85e3 };
  // Reibung, die das Flugzeug mit Antiskid bei kleiner Fahrt ausnutzt; auf nassem Belag nimmt sie mit der Fahrt ab
  const SURF = { dry: { n: 'Dry', mu: 0.42, f: 0.06 }, wet: { n: 'Wet', mu: 0.30, f: 0.42 }, slip: { n: 'Slippery', mu: 0.115, f: 0.2 } };
  const muOf = (k, v) => { const q = SURF[k]; return q.mu * (1 - q.f * clamp(v / 75, 0, 1)); };
  const vref = m => 135 * Math.sqrt(m / 71000);

  /* ---------- Flügel: Auftrieb und Widerstand; sp = 0 … 1 (Spoiler 0 … 50°) ---------- */
  const spK = sp => clamp(sp, 0, 1) <= 0.2 ? sp * 1.25 : lerp(0.25, 1, (sp - 0.2) / 0.8);       // 10° nehmen ein Viertel der vollen Wirkung weg
  const cl0 = th => AC.CL0 + AC.CLa * th;
  const lift = (V, th, sp) => 0.5 * RHO * V * V * AC.S * cl0(th) * (1 - 0.78 * spK(sp));
  const drag = (V, th, sp) => { const c = cl0(th); return 0.5 * RHO * V * V * AC.S * (AC.CD0 + c * c / (Math.PI * AC.AR * 0.8) * 0.45 * (1 - 0.7 * spK(sp)) + 0.09 * spK(sp)); };

  /* ---------- Umkehrschub eines Triebwerks nach dem Impulssatz ---------- */
  // r: Drehzahlanteil (0.34 Leerlauf … 1 volle Umkehr), V: Fahrt gegen die Luft, k: Hülse offen 0 … 1.
  // Die eingesaugte Fan-Luft wird auf V gebracht (Einlaufwiderstand) und mit VF nach vorn geworfen; der Kernstrahl schiebt weiter.
  const ENG = { md: 330, VF: 130, core: 20e3, ri: 0.34, idle: 5.5e3, cl: 62e3, toga: 118e3 };
  const revParts = (r, V) => ({ ram: ENG.md * r * V, fan: ENG.md * r * ENG.VF * r, core: ENG.core * r * r });
  const revF = (r, V) => { const p = revParts(r, V); return p.ram + p.fan - p.core; };

  /* ---------- Logik der Bodenspoiler (A320-Familie, vereinfacht) ---------- */
  // a: { arm, lev: [L, R], gl, gr, old }. old: Stand von 2007, ohne Teilausfahren bei einem Hebel in Steigflugstellung
  const isRev = l => l === 'revi' || l === 'revm', low = l => l === 'idle' || isRev(l);
  function spoilLogic(a) {
    const both = low(a.lev[0]) && low(a.lev[1]), rev = both && (isRev(a.lev[0]) || isRev(a.lev[1])), cmd = (a.arm && both) || rev;
    if (cmd && a.gl && a.gr) return 'full'; if (cmd && (a.gl || a.gr)) return 'part';
    if (!a.old && a.arm && a.gl && a.gr && !a.lev.includes('toga')) return 'part'; return 'none';
  }
  const AB = { off: null, lo: { a: 1.7, d: 4, n: 'LO' }, med: { a: 3.0, d: 2, n: 'MED' } };

  /* ---------- Zustand und Schritt ---------- */
  // o: { m, head (kt), surf, one: 1 (linkes Rad setzt zuerst auf), fail: 'spo' | 'ab' | 'revL' | '' , old, kt }
  function newState(o) {
    o = Object.assign({ m: AC.m, head: 5, surf: 'dry', one: 0, fail: '', old: 0, h: 15.2 }, o); const va = vref(o.m) + 5, h = o.h;
    return { o, m: o.m, t: 0, vapp: va, x: 60 - (h - 15.2) / Math.tan(3 * DEG), h, V: va * KT, gs: (va - o.head) * KT, kt: va, th: 2.7 * DEG, ph: 0, vy: -3.65, air: true, gl: false, gr: false, wl: 0, wr: 0, wn: 0, spo: 0, spCmd: 'none', rs: [0, 0], rn: [ENG.ri, ENG.ri], Tf: [ENG.cl * 0.45, ENG.cl * 0.45], brk: 0, ab: 'off', abOn: false, abT: 0, decel: false, ped: 0, a: 0, ad: 0, ar: 0, ab_: 0, at: 0, Eb: 0, Er: 0, Ea: 0, T: 60, ev: [], tt: 0, thTd: 0, rev0: false, gear: 1 };
  }
  const ev = (s, k, o) => { if (!s.ev.some(e => e.k === k)) s.ev.push(Object.assign({ k, t: s.t, x: s.x, kt: s.kt }, o)); };
  const has = (s, k) => s.ev.find(e => e.k === k);
  // u: { arm, lev: [L, R], ab: 'off' | 'lo' | 'med', ped: 0 … 1 }
  function step(s, u, dt) {
    const o = s.o, W = s.m * G, hw = o.head * KT; s.t += dt; s.V = s.gs + hw; s.kt = s.V / KT; s.u = u;
    if (s.air) {
      const app = u.lev.some(l => l === 'cl'), fl = s.h < 9.1; if (fl) ev(s, 'flare');
      if (u.lev.includes('toga')) { s.vy += (6 - s.vy) * dt * 0.35; s.th += (12 * DEG - s.th) * dt * 0.4; s.gs += 1.6 * dt; }
      else { const vd = fl ? -(0.55 + 0.33 * Math.max(0, s.h)) : -3.65; s.vy += (vd - s.vy) * Math.min(1, dt * 5); s.th += ((fl ? 6.4 : 2.7) * DEG - s.th) * Math.min(1, dt * 0.75); s.gs -= (app ? 0.12 : fl ? 0.62 : 0.3) * dt; }
      s.h = Math.max(0, s.h + s.vy * dt); s.x += s.gs * dt; s.ph = o.one ? -2.4 * DEG * smooth(s.h, 12, 2) * -1 : 0; if (o.one) s.ph = -2.4 * DEG * (1 - smooth(s.h, 1.5, 8));
      engines(s, u, dt); if (s.h <= 0) { s.air = false; s.tt = 0; s.thTd = s.th; ev(s, 'td', { fpm: -s.vy / FT * 60 }); } return s;
    }
    s.tt += dt; const tt = s.tt;
    if (u.lev.includes('toga') && !s.ga) { s.ga = 1; ev(s, 'toga'); }
    s.gl = true; const wasR = s.gr; s.gr = !o.one || tt > 2.1; if (s.gr && !wasR && o.one) ev(s, 'gr'); if (o.one) s.ph = -2.4 * DEG * (1 - smooth(tt, 1.1, 2.1));
    s.th = lerp(s.thTd, -0.35 * DEG, smooth(tt, 0.9, 4.6)); if (tt > 4.6) ev(s, 'nose');
    /* Spoiler */
    let cmd = spoilLogic({ arm: u.arm, lev: u.lev, gl: s.gl, gr: s.gr, old: o.old }); if (o.fail === 'spo') cmd = 'none'; s.spCmd = cmd; const tg = cmd === 'full' ? 1 : cmd === 'part' ? 0.2 : 0;
    s.spo += clamp(tg - s.spo, -dt / 1.4, dt / 1.0); if (s.spo > 0.12 && cmd === 'part') ev(s, 'part'); if (s.spo > 0.95) ev(s, 'spo');
    engines(s, u, dt);
    /* Last auf den Rädern */
    const L = lift(s.V, s.th, s.spo), N = Math.max(0, W - L), nose = 0.08 * smooth(tt, 4.4, 5) * N, Nm = N - nose; s.L = L; s.N = N;
    const wl = o.one && !s.gr ? Nm : Nm / 2; s.wl = wl; s.wr = Nm - wl; s.wn = nose;
    /* Kräfte nach hinten in m/s² */
    s.ad = drag(s.V, s.th, s.spo) / s.m; s.ar = 0; s.af = 0; s.yaw = 0; for (let i = 0; i < 2; i++) { const f = s.F[i] / s.m; if (f > 0) s.ar += f; else s.af -= f; s.yaw += (i ? 1 : -1) * s.F[i]; } s.at = 0.015 * N / s.m;
    /* Autobrake */
    const A = AB[u.ab]; if (u.ped > 0.25 && s.abOn) { s.abOff = 1; ev(s, 'abOff'); } const ready = A && !s.abOff && o.fail !== 'ab' && cmd === 'full' && s.spo > 0.1;
    s.abT = ready ? s.abT + dt : 0; s.abOn = !!ready && s.abT > A.d; if (s.abOn) ev(s, 'ab', { m: u.ab });
    const mu = muOf(o.surf, s.gs), aMax = mu * Nm / s.m, oth = s.ad + s.ar + s.at - s.af; let want = 0;
    if (s.abOn) want = Math.max(0, A.a - oth); want = Math.max(want, u.ped * AC_MAX); s.ped = u.ped;
    s.cmdB = (s.cmdB || 0) + clamp(want - (s.cmdB || 0), -dt * 5, dt * (u.ped > 0.02 ? 6 : 2.2)); s.ab_ = Math.min(s.cmdB, aMax); s.skid = s.cmdB > aMax + 0.05 && aMax > 0;
    s.a = oth + s.ab_; const dl = s.abOn && s.a >= 0.8 * A.a; if (dl && s.abT > A.d + 0.4) ev(s, 'decel'); s.decel = dl;
    const gs0 = s.gs; s.gs = Math.max(0, s.gs - s.a * dt); const dx = (gs0 + s.gs) / 2 * dt; s.x += dx;
    s.Ea += (s.ad + s.at) * s.m * dx; s.Er += (s.ar - s.af) * s.m * dx; s.Eb += s.ab_ * s.m * dx; s.T = 60 + s.Eb / AC.brakes / AC.Cb;
    if (s.kt < 70) ev(s, 'v70'); if (has(s, 'revmax') && !u.lev.includes('revm')) ev(s, 'ridle'); if (u.ped > 0.1) ev(s, 'ped'); if (s.x > RWY.len) ev(s, 'end'); if (s.gs <= 0.05) { s.gs = 0; ev(s, 'stop'); }
    return s;
  }
  const AC_MAX = 6;
  // Triebwerke und Umkehrer: F > 0 bremst, F < 0 schiebt
  function engines(s, u, dt) {
    s.F = s.F || [0, 0]; let grn = true;
    for (let i = 0; i < 2; i++) {
      const l = u.lev[i], want = isRev(l) && !s.air && !(s.o.fail === 'revL' && i === 0) ? 1 : 0; s.rs[i] = clamp(s.rs[i] + (want ? dt : -dt) / 1.9, 0, 1); if (isRev(l) && s.rs[i] < 0.95) grn = false;
      const rT = l === 'revm' && s.rs[i] > 0.92 ? 1 : ENG.ri; s.rn[i] += (rT - s.rn[i]) * Math.min(1, dt / (rT > s.rn[i] ? 1.5 : 0.9));
      const Tt = l === 'cl' ? (s.air ? ENG.cl * 0.45 : ENG.cl) : l === 'toga' ? ENG.toga : ENG.idle; s.Tf[i] += (Tt - s.Tf[i]) * Math.min(1, dt / (Tt > s.Tf[i] ? 2 : 1.1));
      s.F[i] = s.rs[i] > 0 ? lerp(-ENG.idle, revF(s.rn[i], s.V), smooth(s.rs[i], 0.25, 0.95)) : -s.Tf[i];
    }
    if (u.lev.some(isRev) && !s.air) { if (!s.rev0) { s.rev0 = true; ev(s, 'rev'); } if (grn) ev(s, 'green'); if (s.rn[0] > 0.9 || s.rn[1] > 0.9) ev(s, 'revmax'); } if (s.rev0 && u.lev.every(l => !isRev(l))) ev(s, 'stow');
  }

  /* ---------- Landung nach Skript ---------- */
  // c: { surf, head, spo: 'auto' | 'fail' | 'one', arm, ab, rev: 'none' | 'idle' | 'max' | 'full' (voll bis 25 kt), revAt (s nach dem Aufsetzen),
  //      man: null | [s nach dem Aufsetzen, 0 … 1], take: kt (Pedale übernehmen), stuck: 1 (rechter Hebel bleibt in Steigflug), old }
  function pilot(s, c) {
    const on = !s.air, tt = on ? s.tt : 0, P = s.P || (s.P = {}), u = { arm: c.arm === undefined ? 1 : c.arm, ab: c.ab || 'off', ped: 0, lev: ['cl', 'cl'] };
    let l = s.h < 5.2 || on || P.id ? (P.id = 1, 'idle') : 'cl';
    if (on && c.rev !== 'none' && tt > (c.revAt === undefined ? 0.7 : c.revAt)) { if (c.rev !== 'full' && s.kt < 70) P.v70 = 1; if (s.kt < 25) P.st = 1; l = P.st ? 'idle' : c.rev === 'idle' || P.v70 ? 'revi' : 'revm'; }
    u.lev = [l, c.stuck ? 'cl' : l]; if (l !== 'cl' && !P.ide) { P.ide = 1; ev(s, 'idle'); }
    if (on && c.man && tt > c.man[0]) u.ped = c.man[1]; if (on && c.take && s.kt < c.take) u.ped = 0.33; return u;
  }
  const snap = s => ({ t: s.t, x: s.x, h: s.air ? s.h + AC.EXT : 0, th: s.th, ph: s.ph, gs: s.gs, V: s.V, kt: s.kt, spo: s.spo, rl: s.rs[0], rr: s.rs[1], nl: s.rn[0], nr: s.rn[1], Tl: s.Tf[0], Tr: s.Tf[1], Fl: s.F ? s.F[0] : 0, Fr: s.F ? s.F[1] : 0, ad: s.ad, ar: s.ar, af: s.af || 0, ab: s.ab_, at: s.at, a: s.a, L: s.air ? s.m * G : s.L || 0, wl: s.wl, wr: s.wr, wn: s.wn, T: s.T, dec: s.decel ? 1 : 0, abOn: s.abOn ? 1 : 0, skid: s.skid ? 1 : 0, ped: s.ped, yaw: s.yaw || 0, air: s.air ? 1 : 0, Ea: s.Ea, Er: s.Er, Eb: s.Eb, tt: s.tt, lvL: LV.indexOf(s.u ? s.u.lev[0] : 'cl'), lvR: LV.indexOf(s.u ? s.u.lev[1] : 'cl'), cmd: ['none', 'part', 'full'].indexOf(s.spCmd) });
  const LV = ['revm', 'revi', 'idle', 'cl', 'toga'];
  function land(c) {
    c = Object.assign({ surf: 'dry', head: 5, spo: 'auto', ab: 'med', rev: 'idle' }, c); const s = newState({ surf: c.surf, head: c.head, one: c.spo === 'one' ? 1 : 0, fail: c.spo === 'fail' ? 'spo' : c.inop ? 'revL' : '', old: c.old ? 1 : 0, m: c.m || AC.m }), tr = [], dt = 0.02; let n = 0;
    while (s.t < 150) { const u = pilot(s, c); step(s, u, dt); if (n++ % 4 === 0) tr.push(snap(s)); if (has(s, 'stop') || s.x > RWY.len + 700) break; } if (tr[tr.length - 1].t < s.t) tr.push(snap(s));
    return finish(s, tr, c);
  }
  function finish(s, tr, c) {
    const td = has(s, 'td'), E = s.Ea + s.Er + s.Eb || 1, pos = Math.max(0, s.Er);
    return { c, tr, ev: s.ev, e: k => has(s, k), T: s.t, xTd: td ? td.x : 0, stopX: s.x, stopped: !!has(s, 'stop'), roll: s.x - (td ? td.x : 0), Tb: s.T, share: { aero: s.Ea / E, rev: s.Er / E, brk: s.Eb / E }, E, pos };
  }
  function at(tr, t) {
    let a = 0, b = tr.length - 1; if (t <= tr[0].t) return Object.assign({}, tr[0]); if (t >= tr[b].t) return Object.assign({}, tr[b]);
    while (b - a > 1) { const m = (a + b) >> 1; if (tr[m].t <= t) a = m; else b = m; } const p = tr[a], q = tr[b], u = (t - p.t) / (q.t - p.t), o = {}; for (const k in p) o[k] = lerp(p[k], q[k], u);
    for (const k of ['lvL', 'lvR', 'cmd', 'dec', 'abOn', 'skid', 'air']) o[k] = p[k]; return o;
  }
  const speedAt = (R, x) => { const o = R.tr.find(q => q.x >= x); return o ? o.kt : 0; };

  /* ---------- Weg des umgelenkten Fan-Strahls neben der Gondel ---------- */
  // Triebwerksachsen: x nach hinten ab der Fan-Ebene, r nach aussen. x0: Austritt am Gitter, V: Fahrt, r: Drehzahlanteil.
  // Die Luft mischt sich mit der Anströmung; langsam reicht sie bis vor den Einlauf und wird wieder angesaugt.
  const LIP = -0.85;
  function plume(x0, V, r) {
    const u0 = ENG.VF * Math.max(0.25, r), P = [[x0, 1.13]]; let x = x0, y = 1.13, vx = -u0 * 0.74, vy = u0 * 0.5, inl = false; const dt = 0.0022, K = 17 * Math.sqrt(Math.max(0.3, r));
    for (let i = 0; i < 400; i++) {
      vx += (V - vx) * K * dt; vy += (0.4 - vy) * K * dt; x += vx * dt; y = Math.max(1.36 * smooth(i, 0, 6), y + vy * dt); if (i % 6 === 5) P.push([x, y]);
      if (x < LIP - 0.62) { inl = true; const a = [x, y], b = [x - 0.75, y * 0.9], c = [LIP - 0.95, 0.72], d = [LIP + 0.25, 0.7]; for (let k = 1; k <= 14; k++) { const u = k / 14, w = 1 - u; P.push([0, 1].map(j => w * w * w * a[j] + 3 * w * w * u * b[j] + 3 * w * u * u * c[j] + u * u * u * d[j])); } P.push([-0.15, 0.72]); break; }   // so weit vorn zieht der Einlauf die Luft wieder an
      if (x > 7 || y > 8) break;
    }
    return { P, inl };
  }
  // Fahrt, unter der die umgelenkte Luft wieder in den Einlauf gerät (kt)
  const reingest = r => { for (let k = 120; k > 0; k -= 1) if ([1.2, 1.4, 1.6].some(x => plume(x, k * KT, r).inl)) return k; return 0; };

  /* ---------- Bewertung des eigenen Versuchs ---------- */
  const f = (n, v, ok, warn) => ({ n, v, c: ok ? 'ok' : warn ? 'warn' : 'bad' });
  function rate(R, fail, goal) {
    const td = R.e('td'), id = R.e('idle'), rv = R.e('rev'), L = [], v70 = R.e('v70'), low = R.e('ridle'), man = R.e('ped');
    L.push(f('Levers to idle', id ? id.t < td.t ? 'before touchdown' : (id.t - td.t).toFixed(1) + ' s after' : 'never', id && id.t <= td.t + 0.3, id && id.t < td.t + 1.5));
    L.push(f('Reverse selected', rv ? (rv.t - td.t).toFixed(1) + ' s after touchdown' : 'not used', rv && rv.t - td.t < 2.5, rv && rv.t - td.t < 5));
    if (fail === 'spo' || fail === 'ab') L.push(f('Pedal braking', man ? (man.t - td.t).toFixed(1) + ' s after touchdown' : 'none', man && man.t - td.t < 5.5, man && man.t - td.t < 9));
    if (R.e('revmax')) L.push(f('Back to idle reverse', low ? Math.round(low.kt) + ' kt' : v70 ? 'too late' : '–', low && low.kt < 80 && low.kt > 55, low && low.kt > 45));
    L.push(f('Stopped after', R.stopped ? Math.round(R.stopX / 10) * 10 + ' m' : 'not on the runway', R.stopped && R.stopX < goal, R.stopped)); L.push(f('Hottest brake', Math.round(R.Tb / 10) * 10 + ' °C', R.Tb < 300, R.Tb < 420)); return L;
  }
  return { G, KT, FT, DEG, RWY, AC, SURF, ENG, AB, LV, clamp, lerp, smooth, muOf, vref, spK, lift, drag, revParts, revF, spoilLogic, isRev, newState, step, pilot, snap, land, finish, at, speedAt, plume, reingest, rate, has, ev };
})();
if (typeof module !== 'undefined') module.exports = BR;
