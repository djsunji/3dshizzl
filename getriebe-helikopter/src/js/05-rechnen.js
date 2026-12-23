// Rechenkern (auch mit node prüfbar): Zähnezahlen und Drehzahlen des UH-60-Getriebes, Planetensatz, Triebwerke mit Freilauf, Fliehkraftkupplung, Riemen, Rotorbremse, Öl.
// Zähne, Drehzahlen und Leistung: NASA TP-2626 (UH-60A). Rotorträgheit: 10 700 kg·m². Lehrwerte stehen im Reiter Lessons.
const R = (function () {
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, smooth = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, TAU = Math.PI * 2;
  const Z = { inP: 22, inG: 80, coP: 17, coG: 81, sun: 62, pl: 83, ring: 228, tG: 116, tP: 34 }, NIN = 20909, KW = 2110, HP = 2828;
  const N = { inp: NIN }; N.mid = NIN * Z.inP / Z.inG; N.main = N.mid * Z.coP / Z.coG; N.rot = N.main / (1 + Z.ring / Z.sun); N.tail = N.main * Z.tG / Z.tP; N.pl = (N.main - N.rot) * Z.sun / Z.pl;
  N.igb = 3319; N.tr = 1190;                                                                    // hinter dem Umlenk- und dem Heckgetriebe
  const torque = (kw, rpm) => kw * 1000 / (rpm * TAU / 60);                                     // N·m
  /* Planetensatz (Willis): was steht, was treibt. Drehzahlen in U/min bei Antrieb 100 */
  function epi(hold) {
    const s = Z.sun, r = Z.ring;
    if (hold === 'ring') { const c = 100 * s / (s + r); return { sun: 100, car: c, ring: 0, out: c, ratio: 100 / c }; }
    if (hold === 'car') { const q = -100 * s / r; return { sun: 100, car: 0, ring: q, out: q, ratio: 100 / q }; }
    return { sun: 100, car: 0, ring: -100 * s / r, out: 0, ratio: 0, free: true };        // nichts gehalten: die Last hält den Steg, das Hohlrad läuft leer zurück
  }
  /* Zwei Triebwerke, Freiläufe, Rotor. Drehzahlen in Prozent, Leistung als Anteil von 2110 kW */
  const CAP2 = 0.5, CAP1 = 0.68, H2 = 10700 * Math.pow(N.rot * TAU / 60, 2) / (KW * 1000);      // 3,7 s
  const newSim = () => ({ nr: 100, e: [100, 100], p: [0.3, 0.3], lock: [true, true], need: 0.6, wind: 0 });
  const needOf = c => 0.15 + 0.85 * c;
  function sim(s, dt, o) {
    const n = Math.max(1, Math.ceil(dt / 0.02)), h = dt / n;
    for (let k = 0; k < n; k++) {
      s.lock = [0, 1].map(i => !!o.on[i] && s.e[i] >= s.nr - 0.05); const m = s.lock.filter(Boolean).length, w = s.nr / 100;
      s.need = needOf(o.coll) * w * w * w; const want = needOf(o.coll) + (100 - s.nr) * 0.12, cap = m === 1 ? CAP1 : CAP2; let sup = 0;
      s.p = [0, 1].map(i => { const q = s.lock[i] ? clamp(want / m, 0, cap) : 0; sup += q; return q; });
      s.wind = m ? 0 : 0.162 * clamp(1 - o.coll / 0.35, 0, 1);                                   // Autorotation: die Luft treibt, wenn der Pitch unten ist
      s.nr = clamp(s.nr + (sup + s.wind - s.need) / H2 * 100 * h, 0, 112);
      for (const i of [0, 1]) if (s.lock[i]) s.e[i] = s.nr; else if (o.on[i]) s.e[i] = Math.min(s.nr, s.e[i] + 26 * h); else s.e[i] = Math.max(0, s.e[i] - (s.e[i] * 0.42 + 2) * h);
    }
    return s;
  }
  /* Fliehkraftkupplung: Backen gegen Federn. e, r in Prozent */
  const CC = { on: 42 };
  const shoe = e => clamp((e / CC.on) * (e / CC.on), 0, 1);                                      // 0 innen, 1 an der Trommel
  function cen(s, dt, eng) { s.e += clamp(eng - s.e, -30 * dt, 22 * dt); const grip = s.e > CC.on ? (s.e * s.e - CC.on * CC.on) / 10000 : 0, d = s.e - s.r; s.grip = grip; s.slip = grip > 0 && d > 0.4; if (d > 0 && grip > 0) s.r = Math.min(s.e, s.r + (60 * grip + 3) * dt); else s.r = Math.max(0, s.r - (0.05 * s.r + 0.6) * dt); if (d <= 0 && grip > 0 && s.r > s.e) s.free = true; else s.free = false; return s; }
  /* Riemen (R44): Spannung 0..1 */
  function belt(s, dt, on) { s.b = clamp(s.b + (on ? dt / 7 : -dt / 5), 0, 1); s.e += clamp((on && s.b >= 1 && s.r > 50 ? 100 : 58) - s.e, -14 * dt, 9 * dt); const g = smooth(0.12, 0.8, s.b); s.r = s.r < s.e * g ? Math.min(s.e, s.r + 24 * g * dt) : Math.max(0, s.r - (0.05 * s.r + 0.8) * dt); if (g > 0.98 && s.r > s.e - 1 && s.r < s.e + 1) s.r = s.e; return s; }
  /* Rotorbremse: w Prozent, T Grad der Scheibe */
  const BR = { a: 0.05, b: 0.008, br: 0.055, J: 10700, m: 12, c: 480 }, OM = N.rot * TAU / 60;
  function brake(s, dt, on) { const n = Math.max(1, Math.ceil(dt / 0.02)), h = dt / n; for (let k = 0; k < n; k++) { const w = s.w / 100, B = on && w > 0 ? BR.br : 0; s.w = Math.max(0, s.w - (BR.a * w * w + BR.b * (w > 0 ? 1 : 0) + B) * 100 * h); s.T += BR.J * OM * OM * w * B * h / (BR.m * BR.c) - (s.T - 20) * 0.006 * h; if (s.w > 0) s.t += h; } return s; }
  function stopTime(w0, on) { const s = { w: w0, T: 20, t: 0 }; let i = 0; while (s.w > 0 && i++ < 20000) brake(s, 0.02, on); return s; }
  /* Öl: Minuten laufen im Zeitraffer. q Menge, p psi, T °C */
  const newOil = () => ({ q: 1, p: 50, T: 88, min: 0 });
  function oil(s, dtMin, f) {
    if (f === 'leak') { s.q = Math.max(0, s.q - dtMin / 2.5); s.min += dtMin; } else { s.q = Math.min(1, s.q + dtMin / 0.6); s.min = f === 'cool' ? s.min + dtMin : 0; }
    const pT = 50 * smooth(0.02, 0.25, s.q) * (f === 'cool' ? 0.9 : 1), TT = f === 'leak' ? lerp(88, 205, 1 - smooth(0, 0.4, s.q)) : f === 'cool' ? 142 : 88;
    s.p += (pT - s.p) * (1 - Math.exp(-dtMin / 0.35)); s.T += (TT - s.T) * (1 - Math.exp(-dtMin / (f === 'leak' ? 14 : f === 'cool' ? 5 : 1.2))); return s;
  }
  const OILMIN = 30;                                                                             // CS 29.927(c): Kategorie A mindestens 30 Minuten
  /* Taumelscheibe: Einstellwinkel eines Blatts. psi 0 = Heck, 90° = rechts (vorlaufende Seite), 180° = Bug. c Pitch, fwd und rt −1..1 */
  const pitch = (psi, c, fwd, rt) => lerp(-1, 15, c) - 6 * fwd * Math.sin(psi) - 6 * rt * Math.cos(psi);
  return { clamp, lerp, smooth, TAU, Z, N, KW, HP, torque, epi, newSim, sim, needOf, CAP1, CAP2, CC, shoe, cen, belt, BR, brake, stopTime, newOil, oil, OILMIN, pitch };
})();
if (typeof module !== 'undefined') module.exports = R;
