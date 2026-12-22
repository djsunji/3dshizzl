// Rechenkern (ohne three.js, auch mit node prüfbar): Anlassen des LEAP-1A mit und ohne Automatik, Startstörungen, Störungen im Betrieb,
// Wiederanlassen im Flug und Ölkreislauf. Jeder Ablauf wird ab t = 0 in festen Schritten gerechnet und als Kurve gespeichert:
// so lässt sich die Zeitleiste frei verschieben, und ein Eingriff des Piloten rechnet alles danach neu.
// N1 und N2 in %, EGT und Öltemperatur in °C, Treibstofffluss in kg/h, Öldruck in psi, Zeit in s.
const R = (function () {
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const DT = 0.05;
  /* Belegt (EASA-Kennblatt E.110, LEAP-1A): EGT am Boden beim Start 750, im Flug 875, Startleistung 1060, Dauer 1025 °C; Öl höchstens 140 °C,
     155 °C für 15 min; mindestens −40 °C zum Anlassen und 19 °C für Startleistung; Öldruck im Leerlauf mindestens 1200 hPa = 17.4 psi.
     Aus Wartungsunterlagen: Zündung aus bei 55 % N2, Startventil zu bei 63 % N2, Trockendrehen höchstens 30 % N2, 15 s bis zum Zünden,
     Starter 3 Zyklen, dann 15 min Pause. Lehrwerte: alle Verläufe dazwischen. */
  const L = { egtStart: 750, egtAir: 875, egtTo: 1060, egtMct: 1025, oilMin: 17.4, oilMax: 140, oilTr: 155, ignOn: 16, fuelOn: 20, ignOff: 55, sav: 63, crank: 29, light: 15, idle1: 19.5, idle2: 68, purge: 30, to1: 88, tow: 50 };
  const drag = n => 0.0093 * Math.pow(Math.max(0, n), 1.5);                         // Bremse des Hochdruckrotors, % je s
  const sus = n => n < 46 ? lerp(0.42, 1, clamp((n - 18) / 28, 0, 1)) : n < 58 ? lerp(1, 1.34, (n - 46) / 12) : 1.34;   // Turbine gegen Bremse: ab 46 % trägt sich das Triebwerk selbst
  const ffs = n => lerp(112, 285, clamp((n - 20) / 48, 0, 1));                       // Treibstoffplan beim Anlassen
  const egtOf = (ff, n) => 15 + 300 * ff / Math.pow(Math.max(9, n), 1.25);
  const thr = n1 => clamp((n1 - L.idle1) / (L.to1 - L.idle1), 0, 1.1);               // 0 Leerlauf, 1 Startleistung
  const n2Of = n1 => L.idle2 + 38 * Math.pow(thr(n1), 0.6), egtRun = n1 => 440 + 500 * Math.pow(thr(n1), 0.85), ffRun = n1 => 285 + 3600 * Math.pow(thr(n1), 1.5);
  const oilRun = n2 => clamp((n2 - 8) * 0.68, 0, 70);

  /* ---------- Anlassen am Boden ----------
     f: ok, hot, hung, wet, n1 (Niederdruckwelle klemmt), sav (Startventil klemmt offen), noil, tail (Brand im Abgasrohr nach dem Abstellen), bow (warmer Rotor)
     auto: true = FADEC überwacht und bricht ab, false = von Hand. ev: [[t, was]] mit was = off, crank, stop, pb, bleed */
  const START_T = { ok: 70, hot: 120, hung: 130, wet: 120, n1: 90, sav: 80, noil: 80, tail: 80, bow: 110 };
  function start(f, auto, ev, opt) {
    opt = opt || {}; ev = (ev || []).slice().sort((a, b) => a[0] - b[0]); const T = START_T[f], N = Math.round(T / DT), tr = [], notes = [];
    const s = { t: 0, n1: 0, n2: 0, egt: f === 'bow' ? 140 : 15, ff: 0, oil: 0, sav: true, ign: false, igB: false, fuel: false, lit: false, pud: 0, tail: 0, vib: 0, bow: f === 'bow' ? 1 : 0, st: 0, hot: 0, dmg: false, off: false, air: true, pb: false, try: 1, ph: 'crank', msg: '', dry: false };
    if (f === 'tail') { s.sav = false; s.fuel = s.lit = true; s.n1 = L.idle1; s.n2 = L.idle2; s.egt = 440; s.ff = 285; s.oil = oilRun(L.idle2); s.ph = 'idle'; }
    let tFuel = 0, tCr = 0, slow = 0, cut = false, i0 = 0, manOn = false, tHot = 0, tMot = 0, motor = f === 'bow' && !opt.skip, want2 = 0; const note = (k, x) => { notes.push([+s.t.toFixed(1), k, x]); };
    const kill = why => { s.fuel = s.lit = s.ign = false; s.ph = 'abort'; tCr = 0; s.why = why; note('abort', why); };
    for (let i = 0; i <= N; i++) {
      s.t = i * DT;
      while (i0 < ev.length && ev[i0][0] <= s.t + 1e-6) { const a = ev[i0++][1];
        if (a === 'off') { s.off = true; s.fuel = s.lit = s.ign = false; if (f !== 'tail') s.sav = false; s.ph = 'off'; note('off', ''); }
        else if (a === 'crank') { if (!s.pb) { s.off = true; s.fuel = s.lit = s.ign = false; s.sav = true; s.ph = 'dry'; s.air = true; note('crank', ''); } else note('nocrank', ''); }
        else if (a === 'stop') { s.sav = false; if (s.ph === 'dry') s.ph = 'off'; }
        else if (a === 'pb') { s.pb = true; s.off = true; s.fuel = s.lit = s.ign = s.sav = false; s.ph = 'off'; note('pb', ''); }
        else if (a === 'bleed') { s.air = false; note('bleed', ''); } }
      if (f === 'tail' && !s.off && s.t >= 4) { s.off = true; s.fuel = s.lit = false; s.pud = 1; s.ph = 'off'; note('off', ''); }
      // Regler: Zündung und Treibstoff
      if (!s.off && f !== 'tail') {
        if (motor) { s.ph = 'dry'; tMot += DT; if (s.bow < 0.12) { motor = false; s.ph = 'crank'; note('bowok', ''); } }
        else if (s.ph === 'crank') {
          if (auto ? s.n2 >= L.ignOn : manOn || s.n2 >= L.fuelOn + 1) s.ign = true;
          if (s.n2 >= (auto ? L.fuelOn : L.fuelOn + 1) && s.ign) { s.fuel = true; tFuel = s.t; s.ph = 'fuel'; s.igB = s.try > 1 || !auto; note('fuel', ''); }
        } else if (s.ph === 'fuel') {
          const works = !(f === 'wet' && s.try === 1); if (works && s.t - tFuel >= 2.5) { s.lit = true; s.ph = 'accel'; note('light', ''); }
          else if (auto && s.t - tFuel >= L.light) kill('No light-up within 15 s');
        } else if (s.ph === 'accel') {
          if (s.n2 >= L.ignOff && s.ign) { s.ign = false; note('ignoff', ''); }
          if (s.n2 >= L.sav && s.sav && f !== 'sav') { s.sav = false; note('cut', ''); }
          if (s.n2 >= L.idle2 - 0.6) { s.ph = 'idle'; note('idle', ''); }
          if (auto) { if (s.egt > 725) kill('EGT close to the limit'); else if (slow > 5) kill('N2 does not accelerate'); else if (f === 'n1' && s.n2 > 45 && s.n1 < 1) kill('No N1 rotation'); }
        } else if (s.ph === 'abort') {
          tCr += DT; s.sav = true; if (tCr >= L.purge) { s.try++; if (f === 'n1' || s.try > 3) { s.sav = false; s.ph = 'fault'; s.off = true; note('fault', ''); } else { s.ph = 'crank'; note('retry', s.try); } }
        }
      }
      // Hochdruckrotor
      const air = s.sav && s.air ? (f === 'hung' && !(s.ph === 'abort' || s.ph === 'dry') ? lerp(1, 0.2, smooth(s.n2, 26, 38)) : 1) : 0, hold = motor || s.ph === 'dry' || s.ph === 'abort';
      let ts = 0; if (air && s.n2 < 72) { ts = air * 2.35 * (1 - s.n2 / 90); if (hold) ts = Math.min(ts, drag(L.crank) + (L.crank - s.n2) * 0.5); ts = Math.max(0, ts); }
      const fuelK = f === 'hot' && s.try === 1 ? 1.62 : 1, late = f === 'hung' ? 1 + 0.14 * smooth(s.t, 22, 60) : 1;
      let tt = 0; if (s.lit) { const over = s.n2 > L.idle2 - 8 ? clamp((L.idle2 - s.n2) / 8, 0, 1) : 1; tt = drag(s.n2) * (1 + (sus(s.n2) - 1) * (s.n2 > 46 ? over : 1)) * (f === 'n1' ? 0.96 : f === 'hung' ? 0.94 : 1) * (f === 'hot' && s.try === 1 ? 0.93 : 1); }
      const a2 = ts + tt - drag(s.n2) - (s.n2 > 0 && !s.lit && !air ? 0.35 : 0); s.n2 = Math.max(0, s.n2 + a2 * DT); slow = s.lit && s.ph === 'accel' && a2 < 0.16 && s.n2 < 58 ? slow + DT : 0;
      s.ff = s.fuel ? (s.lit ? ffs(s.n2) * fuelK * late * (s.ph === 'idle' ? 1 : 1) : 112) : 0;
      if (s.fuel && !s.lit) s.pud = Math.min(1, s.pud + DT / 15); else if (s.lit) s.pud = Math.max(0, s.pud - DT / 4); else if (!s.fuel && f !== 'tail') s.pud = Math.max(0, s.pud - DT * s.n2 / 29 / 22);
      // Brand im Abgasrohr: Restbrennstoff brennt bei kleiner Drehzahl; viel Luft bläst ihn aus
      if (f === 'tail') { if (s.off && s.n2 < 22 && s.pud > 0.02 && s.t > 8 && !(s.sav && s.n2 > 20)) s.tail = Math.min(1, s.tail + DT / 6); else if (s.tail > 0) { s.tail = Math.max(0, s.tail - DT / (s.sav ? 5 : 9)); if (s.sav) s.pud = Math.max(0, s.pud - DT / 7); if (s.tail === 0 && !s.out) { s.out = true; note('out', ''); } } }
      const pudH = s.lit && f === 'wet' ? 120 * s.pud : 0, tgt = s.lit ? egtOf(s.ff, s.n2) * (f === 'n1' ? 1 + 0.18 * smooth(s.n2, 30, 45) : 1) + pudH : s.tail > 0 ? lerp(120, 660, s.tail) : lerp(60, 15, clamp(s.n2 / 29, 0, 1)), tau = s.lit ? 2.6 : s.tail > 0 ? 5 : s.n2 > 12 ? 9 : 45;
      s.egt += (tgt - s.egt) * DT / tau; const n1T = f === 'n1' ? 0 : s.n2 < 9 && s.n1 < 0.3 ? 0 : s.lit ? L.idle1 * Math.pow(clamp(s.n2 / L.idle2, 0, 1.02), 1.7) : 4.5 * clamp((s.n2 - 8) / 21, 0, 1); s.n1 += (n1T - s.n1) * DT / (n1T > s.n1 ? 2.2 : 6);
      s.oil += ((f === 'noil' ? 0 : oilRun(s.n2)) - s.oil) * DT / 1.5; s.bow = Math.max(0, s.bow - DT * smooth(s.n2, 6, 24) / (s.lit ? 110 : 30)); s.vib = s.bow * smooth(s.n2, 30, 55) * (1 - 0.5 * smooth(s.n2, 62, 68)) * 7 + 0.3 * s.n2 / 68;
      // Starter: hängt über eine Kupplung am Getriebe; ohne Last überdreht er
      s.st = s.sav && s.air ? (s.n2 < L.sav + 1 ? Math.max(s.n2 / L.sav * 100, 0) : Math.min(165, s.st + DT * 3.2)) : Math.max(0, Math.min(s.st, 160) - DT * 14);
      if (s.egt > L.egtStart) { tHot += DT; if (!s.over) { s.over = true; note('over', ''); } } s.hot = tHot; if (tHot > 6) s.dmg = true;
      if (i % 2 === 0) tr.push({ t: s.t, n1: s.n1, n2: s.n2, egt: s.egt, ff: s.ff, oil: s.oil, oilT: 15 + 30 * smooth(s.t, 25, T), sav: s.sav, air: s.air, ign: s.ign, igB: s.igB, fuel: s.fuel, lit: s.lit, pud: s.pud, tail: s.tail, vib: s.vib, bow: s.bow, st: s.st, dmg: s.dmg, off: s.off, pb: s.pb, try: s.try, ph: s.ph, why: s.why, hot: s.hot });
    }
    return { T, tr, notes, dt: 2 * DT, at: atOf(tr, 2 * DT) };
  }
  // Zustand zur Zeit t: Zahlen linear dazwischen, Schalter vom letzten Schritt
  function atOf(tr, dt) { return t => { const x = clamp(t / dt, 0, tr.length - 1), i = Math.min(tr.length - 1, Math.floor(x + 1e-6)), a = tr[i], b = tr[Math.min(tr.length - 1, i + 1)], k = x - i, o = {}; for (const q in a) o[q] = typeof a[q] === 'number' && typeof b[q] === 'number' ? lerp(a[q], b[q], clamp(k, 0, 1)) : a[q]; return o; }; }

  /* ---------- Betrieb: Störungen ----------
     f: ok, surge, flame, egt, vib, seize, fire. ev: idle (Hebel in Leerlauf), up (langsam wieder vor), red (Leistung etwas zurück), off (Master aus), pb, ag1, ag2, wind, star (Wiederanlassen) */
  const FLY_T = { ok: 40, surge: 60, flame: 170, egt: 60, vib: 60, seize: 70, fire: 90 }, T0 = 5;
  // Bereich für das Wiederanlassen (Lehrwerte): Fahrtwind allein oder mit Starter
  const relight = (ft, ias) => ft <= 27000 && ias >= 250 + 20 * ft / 27000 && ias <= 350 ? 'wind' : ft <= 20000 && ias >= 170 && ias <= 350 ? 'star' : '';
  const wind2 = (ft, ias) => clamp((ias - 90) * 0.073, 0, 21);                        // Drehzahl, die der Fahrtwind hält
  function fly(f, ev, o) {
    o = Object.assign({ ft: 25000, ias: 290 }, o); ev = (ev || []).slice().sort((a, b) => a[0] - b[0]); const T = FLY_T[f], N = Math.round(T / DT), tr = [], notes = [], hi = f === 'flame' ? 80 : L.to1;
    const s = { t: 0, n1: hi, n2: n2Of(hi), egt: egtRun(hi), ff: ffRun(hi), oil: oilRun(n2Of(hi)), oilT: 92, vib: 0.6, lit: true, fuel: true, ign: false, sav: false, cmd: hi, pul: 0, fire: 0, warn: false, loopA: false, loopB: false, pb: false, ag: 0, agT: 99, ag1: false, ag2: false, dmg: false, ph: 'run', off: false, stuck: false, thrust: 1 };
    let i0 = 0, clear = false, tIdle = 0, pt = 0, tFuel = 0, tOff = 0, rel = '', gone = false, heat = 0; const note = (k, x) => notes.push([+s.t.toFixed(1), k, x || '']);
    for (let i = 0; i <= N; i++) {
      s.t = i * DT; const on = f !== 'ok' && s.t >= T0;
      while (i0 < ev.length && ev[i0][0] <= s.t + 1e-6) { const a = ev[i0++][1]; if (a === 'idle') { s.cmd = L.idle1; note('idle'); } else if (a === 'up') { s.cmd = hi; s.ramp = true; note('up'); } else if (a === 'red') { s.cmd = 72; note('red'); }
        else if (a === 'off') { s.off = true; s.fuel = s.lit = s.ign = s.sav = false; s.cmd = L.idle1; s.rel = false; tOff = 0; note('off'); } else if (a === 'pb') { s.pb = true; s.fuel = s.lit = false; s.off = true; note('pb'); } else if ((a === 'ag1' || a === 'ag2') && s.pb && !s[a]) { s[a] = true; s.agT = 0; s.agOk = s.n1 < 24; note(a, s.agOk ? 'ok' : 'blown'); }
        else if ((a === 'wind' || a === 'star') && s.off && !s.pb) { rel = a; s.off = false; s.fuel = true; s.ign = true; s.sav = a === 'star'; tFuel = s.t; s.rel = true; s.wet = tOff < 28; note('relight', a); } }
      if (s.off) tOff += DT; if (on && !s.on) { s.on = true; note('fault', f); }
      // Abriss: Schläge, solange die Drehzahl hoch ist und niemand den Hebel zurücknimmt
      s.pul = Math.max(0, s.pul - DT * 3.2); if (f === 'surge' && on && !clear && s.lit) { if (s.n1 > 55) { pt -= DT; heat = Math.min(260, heat + 9 * DT); if (pt <= 0) { s.pul = 1; pt = 1.25; } } tIdle = s.cmd < 30 && s.n1 < 40 ? tIdle + DT : 0; if (tIdle > 3) { clear = true; note('clear'); } } else heat = Math.max(0, heat - 30 * DT); if (heat > 200) s.dmg = true;
      if (f === 'flame' && on && !gone) { gone = true; s.lit = false; }
      if (f === 'seize' && on) { const k = s.t - T0; if (s.lit || s.n2 > 25) { s.oilK = clamp(k / 12, 0, 1); if (k > 34 && s.lit && !s.stuck) { s.stuck = true; s.lit = s.fuel = false; note('stuck'); } } }
      if (f === 'fire') { if (on) { if (s.t > T0 + 0.8) s.loopA = true; if (s.t > T0 + 1.6) s.loopB = true; } const feed = s.fuel ? 1 : s.pb ? 0.25 : 0.55; s.agT += DT; const kill = (s.ag1 || s.ag2) && s.agOk && s.agT < 9; if (on && !s.outF) { s.fire = clamp(s.fire + (kill ? -0.26 : (feed - s.fire) * 0.16) * DT, 0, 1); if (s.fire < 0.02 && s.t > T0 + 8 && kill) { s.outF = true; s.fire = 0; note('out'); } } if (s.outF) { s.outT = (s.outT || 0) + DT; if (s.outT > 4) { s.loopA = s.loopB = false; } } s.warn = s.loopA && s.loopB; if (s.fire > 0.85) s.burn = (s.burn || 0) + DT; }
      // Drehzahlen
      const ias = f === 'flame' ? o.ias : 170, w2 = wind2(o.ft, ias), w1 = clamp((ias - 40) * 0.085, 0, 26);
      if (s.rel) {
        const ok = relight(o.ft, o.ias), can = rel === 'wind' ? ok === 'wind' : o.ft <= 20000 && o.ias >= 120; const ts = s.sav && s.n2 < 72 ? 1.9 * (1 - s.n2 / 90) : 0, tw = drag(w2) + (w2 - s.n2) * 0.05;
        if (!s.lit && s.fuel && can && !s.wet && s.t - tFuel > 6) { s.lit = true; note('light'); } if (!s.lit && s.fuel && s.t - tFuel > 30 && !s.fail) { s.fail = true; s.ph = 'norelight'; note('norelight'); }
        const over = clamp((L.idle2 - s.n2) / 8, 0, 1), tt = s.lit ? drag(s.n2) * (1 + (sus(s.n2) - 1) * (s.n2 > 46 ? over : 1)) + (s.n2 < 60 ? 1.15 : 0) : 0; s.n2 = Math.max(0, s.n2 + (ts + tt - drag(s.n2) + Math.max(0, tw)) * DT); if (s.n2 > L.sav) s.sav = false; if (s.n2 > L.ignOff && s.lit) s.ign = false;
        s.ff = s.fuel ? (s.lit ? ffs(s.n2) : 112) : 0; s.egt += ((s.lit ? egtOf(s.ff, s.n2 + 3) : 40) - s.egt) * DT / (s.lit ? 3 : 14); s.n1 += (Math.max(w1, s.lit ? L.idle1 * Math.pow(s.n2 / L.idle2, 1.7) : 0) - s.n1) * DT / 3; if (s.lit && s.n2 > L.idle2 - 1 && !s.back) { s.back = true; s.rel2 = true; note('back'); }
        if (s.back) { s.rel = false; s.cmd = L.idle1; }
      } else if (s.lit) {
        const rate = s.ramp ? 5 : 11, d = clamp(s.cmd - s.n1, -rate * 1.6 * DT, rate * DT * (s.n1 < 40 ? 0.6 : 1)); s.n1 += d - (f === 'surge' ? s.pul * s.pul * 34 * DT : 0); s.n2 += (n2Of(s.n1) - s.n2) * DT / 0.9; s.ff += (ffRun(s.n1) - s.ff) * DT / 0.6;
        const ex = (f === 'egt' && on ? 165 * smooth(s.t, T0, T0 + 10) * smooth(s.n1, 40, 88) : 0) + heat + (f === 'vib' && on ? 45 : 0) + (f === 'fire' ? 25 * s.fire : 0) + (f === 'seize' && on ? 60 * (s.oilK || 0) : 0); s.egt += (egtRun(s.n1) + ex - s.egt) * DT / 1.8;
      } else {
        const st = s.stuck, k1 = f === 'flame' ? w1 : clamp((170 - 40) * 0.085, 0, 26); s.ff = 0; s.n1 += (k1 - s.n1) * DT / 4.5; s.n2 = st ? Math.max(0, s.n2 - 60 * DT) : s.n2 + ((f === 'flame' ? w2 : wind2(0, 170)) - s.n2) * DT / 5.5; s.egt += (90 - s.egt) * DT / 14;
      }
      if (f === 'egt' && s.egt > L.egtTo) { s.hotT = (s.hotT || 0) + DT; if (s.hotT > 20) s.dmg = true; }
      const v0 = 0.6 + 0.4 * thr(s.n1), vf = f === 'vib' && on ? 8.4 * Math.pow(clamp(s.n1 / 88, 0, 1), 2) * smooth(s.t, T0, T0 + 0.6) : f === 'surge' ? s.pul * 5 : f === 'seize' ? 6 * (s.oilK || 0) * clamp(s.n2 / 100, 0, 1) : 0; s.vib += (v0 * clamp(s.n1 / 20, 0, 1) + vf - s.vib) * DT / 0.25;
      s.oil += (oilRun(s.n2) * (f === 'seize' ? 1 - 0.92 * (s.oilK || 0) : 1) - s.oil) * DT / 1.2; s.oilT += ((f === 'seize' && s.n2 > 40 ? 92 + 95 * smooth(s.t, T0 + 3, T0 + 34) : 92) - s.oilT) * DT / 3; s.thrust = s.lit ? Math.pow(clamp(s.n1 / hi, 0, 1.05), 1.9) * (f === 'surge' ? 1 - 0.7 * s.pul : 1) : 0;
      if (i % 2 === 0) tr.push({ t: s.t, n1: s.n1, n2: s.n2, egt: s.egt, ff: s.ff, oil: s.oil, oilT: s.oilT, vib: s.vib, lit: s.lit, fuel: s.fuel, ign: s.ign, sav: s.sav, igB: true, cmd: s.cmd, pul: s.pul, fire: s.fire, warn: s.warn, loopA: s.loopA, loopB: s.loopB, pb: s.pb, ag1: s.ag1, ag2: s.ag2, agT: Math.min(99, s.agT), agOk: !!s.agOk, dmg: s.dmg, off: s.off, on: !!s.on, stuck: s.stuck, clear, rel: !!s.rel, back: !!s.back, fail: !!s.fail, out: !!s.outF, burn: s.burn || 0, thrust: s.thrust, tOff, hotT: s.hotT || 0, tail: 0, pud: s.rel && !s.lit ? 0.4 : 0, st: 0, air: true, bow: 0, ph: 'run' });
    }
    return { T, tr, notes, dt: 2 * DT, at: atOf(tr, 2 * DT) };
  }

  /* ---------- Ölkreislauf ----------
     f: ok, cold, pump, leak, clog, brg, cool, fuel, gauge. thr 0 Leerlauf … 1 Startleistung. Menge in quarts (Lehrwert 20) */
  const OIL_T = 60, QT = 20, RELIEF = 85;
  function oil(f, th) {
    const N = OIL_T / 0.1, tr = [], n2 = L.idle2 + 38 * Math.pow(th, 0.6), base = oilRun(n2); let T1 = f === 'cold' ? -25 : lerp(82, 98, th), q = QT, p = base, dp = 0.12, by = 0, chip = 0, rel = 0;
    for (let i = 0; i <= N; i++) {
      const t = i * 0.1, k = Math.max(0, t - T0), w = base;
      if (f === 'cold') T1 = lerp(-25, 60, 1 - Math.exp(-t / 24)); else if (f === 'brg') T1 = lerp(82, 98, th) + 78 * smooth(k, 2, 42); else if (f === 'cool') T1 = lerp(82, 98, th) + 62 * smooth(k, 0, 45); else if (f === 'leak') T1 = lerp(82, 98, th) + 48 * smooth(k, 26, 50); else if (f === 'pump') T1 = lerp(82, 98, th) + 60 * smooth(k, 6, 46);
      if (f === 'leak') q = Math.max(0.6, QT - k * 0.42); if (f === 'fuel') q = QT + k * 0.13; if (f === 'cold') q = QT - 3 * (1 - smooth(T1, -10, 50)); if (f === 'clog') { dp = 0.12 + 0.95 * smooth(k, 0, 24); by = smooth(k, 20, 26); } if (f === 'brg') chip = smooth(k, 4, 40);
      const visc = f === 'cold' ? lerp(2.4, 1, smooth(T1, -25, 60)) : 1 - 0.0016 * (T1 - 90); let want = w * visc; rel = smooth(want, RELIEF - 2, RELIEF + 14); want = Math.min(RELIEF, want);
      if (f === 'pump') want *= 1 - smooth(k, 0, 9); if (f === 'leak') want *= smooth(q, 0.4, 3.4) * (q < 4 ? 0.8 + 0.2 * Math.sin(t * 7) : 1); if (f === 'clog') want *= 1 - 0.28 * smooth(dp, 0.4, 1.05) + 0.14 * by; if (f === 'fuel') want *= 1 - 0.3 * smooth(k, 0, 45); if (f === 'brg') want *= 1 - 0.12 * smooth(k, 10, 45);
      p += (want - p) * 0.1; tr.push({ t, n2, p, ind: f === 'gauge' ? p * (1 - smooth(k, 0, 0.6)) : p, T: T1, q, dp, by, chip, rel, flow: f === 'pump' ? 1 - smooth(k, 0, 9) : f === 'leak' ? smooth(q, 0.4, 3.4) : 1 });
    }
    return { T: OIL_T, tr, dt: 0.1, at: atOf(tr, 0.1), n2 };
  }
  return { clamp, lerp, smooth, L, drag, sus, egtOf, n2Of, egtRun, ffRun, oilRun, thr, start, START_T, fly, FLY_T, T0, relight, wind2, oil, OIL_T, QT, RELIEF };
})();
if (typeof module !== 'undefined') module.exports = R;
