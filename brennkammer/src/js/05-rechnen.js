// Rechnet die Brennkammer: Luftaufteilung, Gemisch und Temperatur in jeder Zone, Grenzen der Flamme, Abgase, Wandtemperatur, Tropfen
// der Einspritzdüsen und das Zünden rund um den Ring. Lehrwerte einer Ringbrennkammer mit 20 Düsen. Läuft auch in node (pruefen.js).
const R = (function () {
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k, smooth = (x, a, b) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  const FST = 0.068;                                                             // Kerosin zu Luft, vollständige Verbrennung (rund 15:1)
  // Anteile der Luft: Drallschaufeln, erste Löcher, hintere Löcher, Wandkühlung
  const SHARE = { rich: { sw: 0.2, pr: 0.2, di: 0.2, co: 0.4 }, lean: { sw: 0.7, pr: 0, di: 0, co: 0.3 } };
  // Erwärmung in K durch die Verbrennung: am höchsten beim genauen Gemisch (phi = 1), darunter und darüber kühler
  const heat = phi => phi <= 1 ? 2250 * phi - 850 * phi * phi : Math.max(250, 1400 - 800 * (phi - 1));
  /* Betriebspunkt. pw: Schub in %, alt: Höhe in ft, fu: Treibstoff im Verhältnis zum normalen, wet: Regen */
  function state(o) {
    o = Object.assign({ pw: 100, alt: 0, fu: 1, wet: 0, dome: 'rich', T3: 0 }, o); const p = clamp(o.pw / 100, 0, 1), h = clamp(o.alt / 35000, 0, 1.2), sh = SHARE[o.dome];
    const T3 = (440 + 400 * Math.pow(p, 0.6)) * lerp(1, 0.9, h), P3 = (2.5 + 28 * Math.pow(p, 0.8)) * lerp(1, 0.36, h), W = (0.18 + 0.82 * Math.pow(p, 0.75)) * lerp(1, 0.38, h);
    const f0 = (0.0125 + 0.014 * Math.pow(p, 0.8)) * lerp(1, 1.06, h) + 0.0062 * h * Math.pow(1 - p, 3), far = f0 * o.fu;
    const L = clamp(Math.sqrt(W / (Math.pow(P3, 1.75) * Math.exp(T3 / 300)) / 0.012) * (1 + 0.25 * o.wet), 0, 1.3);
    const front = sh.sw + sh.pr, phiS = far / sh.sw / FST, phiP = far / front / FST, phiD = far / (front + sh.di) / FST, phi = far / FST, w = limits(L, o.wet);
    // Für die Grenzen zählt das Gemisch vorn, auf die übliche Aufteilung bezogen (die magere Kammer hält sich mit der Pilotflamme)
    const ph = far / 0.4 / FST, out = ph < w.lo ? 'weak' : ph > w.hi || L > w.end ? 'rich' : '', eta = out ? 0 : clamp(1 - 0.075 * Math.pow(L, 1.9) - 0.05 * smooth(w.lo + 0.12 - ph, 0, 0.12), 0.8, 0.9995);
    const T = x => (out ? T3 : T3 + heat(x) * eta), TS = T(phiS), TP = T(phiP), TD = T(phiD), T4 = T(phi);
    const nox = out ? 0 : 28 * Math.exp((T3 - 840) / 220) * Math.pow(P3 / 30.5, 0.4) * (o.dome === 'lean' ? 0.5 : 1), co = out ? 0 : 0.4 + 1500 * (1 - eta) * 1.0;
    return { p, T3, P3, W, far, afr: 1 / far, L, sh, phiS, phiP, phiD, phi, ph, lim: w, out, eta, TS, TP, TD, T4, nox, co, pil: o.dome === 'lean' ? (p < 0.35 ? 1 : 0.25) : 0 };
  }
  // Grenzen der Flamme bei Belastung L: mageres und fettes Ende treffen sich bei L = 1
  function limits(L, wet) { return { lo: 0.34 + 0.42 * L * L + 0.12 * (wet || 0), hi: 2.9 - 2.06 * Math.pow(Math.max(0, L), 1.5), end: 1 }; }
  const AF = ph => 1 / (ph * 0.4 * FST);                                         // Gemisch vorn → Luft zu Treibstoff für die ganze Kammer
  // Weg des Gases in x (Bildeinheiten der Kammer): Temperatur, Druck, Geschwindigkeit
  const X = { in: -8.2, dif: -6.5, sn: -4.6, dome: -2.3, pr: 0.55, di: 3.2, out: 7.2 };
  function along(s, x) {
    let T; if (x < X.dome) T = s.T3; else if (x < X.dome + 1.4) T = lerp(s.T3, s.TS, smooth(x, X.dome, X.dome + 1.4)); else if (x < X.pr - 0.3) T = s.TS; else if (x < X.pr + 1.2) T = lerp(s.TS, s.TP, smooth(x, X.pr - 0.3, X.pr + 1.2)); else if (x < X.di - 0.2) T = s.TP; else if (x < X.di + 1.7) T = lerp(s.TP, s.TD, smooth(x, X.di - 0.2, X.di + 1.7)); else T = lerp(s.TD, s.T4, smooth(x, X.di + 1.7, X.out));
    const v = x < X.dif ? 150 : x < X.sn ? lerp(150, 25, smooth(x, X.dif, X.sn)) : x < 3 ? lerp(25, 45, smooth(x, X.dome, 3)) : lerp(45, 130, smooth(x, 3, X.out + 0.4));
    const p = 100 - 1 * smooth(x, X.dif, X.sn) - 3 * smooth(x, X.dome - 0.6, X.dome + 0.4) - 1 * smooth(x, X.pr, X.out); return { T, v, p };
  }
  /* Wand der Kammer: mode none, film, eff (viele feine Löcher); coat: Keramik; block: zweiter Kühlspalt verstopft. Temperaturen in °C */
  const WL = 12, SLOT = [0.6, 4.4, 8.2], LIMIT = 1100, MELT = 1300;
  function film(x, mode, block) {
    if (mode === 'none') return 0; if (mode === 'eff') return clamp(0.52 + 0.3 * smooth(x, 0, 6), 0, 0.82) * (block && x > 4.4 && x < 8.2 ? 0.25 : 1);
    let e = 0; SLOT.forEach((s, i) => { if (block && i === 1) return; if (x >= s) e = Math.max(e, 0.82 * Math.pow(1 + 0.2 * Math.max(0, x - s - 0.6), -0.75)); }); if (block && x > SLOT[1] && x < SLOT[2]) e *= Math.exp(-0.38 * (x - SLOT[1])); return x < SLOT[0] ? 0.5 : e;
  }
  function wall(x, o) {
    const Tg = o.Tg === undefined ? 1950 : o.Tg, Tc = o.Tc === undefined ? 565 : o.Tc, e = film(x, o.mode, o.block), Ta = Tg - e * (Tg - Tc), hc = o.mode === 'eff' ? 1.35 : 1, k = o.coat ? 1 / 1.22 : 1, rad = 0.25 * (Tg - Tc) * (o.coat ? 0.72 : 1);
    const Tw = (k * Ta + rad + hc * Tc) / (k + hc); return { e, Ta, Tw, Ts: o.coat ? Tw + (Ta - Tw) * (1 - k) + 60 : Tw + 25, Tb: Tw - 25 };
  }
  const AIR = { none: 0, film: 40, eff: 25 };                                      // Kühlluft in % der ganzen Luft
  function wallMax(o) { let m = 0, a = 0, n = 0, at = 0; for (let x = SLOT[0]; x <= WL; x += 0.1) { const t = wall(x, o).Tw; a += t; n++; if (t > m) { m = t; at = x; } } return { max: m, mean: a / n, at }; }
  /* Einspritzdüse: q = Treibstoff in % des vollen Flusses. dp in bar, d = mittlere Tropfengrösse in µm, ang = halber Kegelwinkel in Grad */
  function noz(type, q) {
    const f = clamp(q / 100, 0.01, 1); let dp, d, main = 0, ang;
    if (type === 'sim') { dp = 55 * f * f; d = 50 * Math.pow(Math.max(dp, 0.02) / 55, -0.32); ang = 42 * smooth(dp, 0.1, 5); }
    else if (type === 'dup') { const f1 = Math.min(f, 0.2), open = smooth(f, 0.18, 0.24); main = f <= 0.2 ? 0 : f - 0.2; dp = f <= 0.2 ? 28 * (f1 / 0.2) * (f1 / 0.2) : lerp(28, 60, (f - 0.2) / 0.8); d = 50 * Math.pow(Math.max(dp, 0.05) / 55, -0.32); ang = 42 * smooth(dp, 0.05, 3); main *= open; }
    else { dp = 1 + 9 * f * f; const v = 60 + 60 * Math.pow(f, 0.4); d = 48 * Math.pow(v / 120, -1.1) * (1 + 0.15 * f); ang = 44; }
    return { dp, d: Math.min(d, 400), main, ang, ok: d < 110 && ang > 25 };
  }
  /* Zünden rund um den Ring: 20 Düsen, Zündkerzen bei 4 und 8 Uhr. Eine brennende Düse zündet ihre Nachbarn */
  const NC = 20, IGN = [7, 13];
  function ring() { return { lit: new Float32Array(NC), t: 0 }; }
  function ringStep(r, o, dt) {
    r.t += dt; const a = r.lit, b = Float32Array.from(a); for (let i = 0; i < NC; i++) { const fuel = o.fuel && !(o.block === i && o.dead), src = Math.max(b[(i + 1) % NC], b[(i + NC - 1) % NC]) > 0.75 || (o.ign && IGN.some((g, k) => g === i && (o.ign === 2 || k === 0))) || b[i] > 0.3; a[i] = clamp(a[i] + (fuel && src ? 1.7 : fuel ? 0 : -3) * dt, 0, 1); } return r;
  }
  // Temperatur (°C) am Austritt bei Düse c (0…20, auch Bruchteile) und Höhe y (0 innen, 1 aussen). bad: Nummer der schlechten Düse, k: ihr Zuviel
  function exitT(s, c, y, bad, k) {
    const T = s.T4 - 273, up = T - (s.T3 - 273), cup = 0.05 * Math.cos(c * 2 * Math.PI), prof = 1 - 0.34 * Math.pow(Math.abs(y - 0.56) / 0.56, 2.4); let q = 0; if (bad >= 0) { let d = Math.abs(c - bad); d = Math.min(d, NC - d); q = k * Math.exp(-d * d / 0.55); } return (s.T3 - 273) + up * (prof * 1.08 + cup + q);
  }
  function pattern(s, bad, k) { let m = 0, a = 0, n = 0; for (let c = 0; c < NC; c += 0.125) for (let y = 0.05; y < 1; y += 0.1) { const t = exitT(s, c, y, bad, k); a += t; n++; m = Math.max(m, t); } return { max: m, mean: a / n, pf: (m - a / n) / (a / n - (s.T3 - 273)) }; }
  return { clamp, lerp, smooth, FST, SHARE, heat, state, limits, AF, X, along, WL, SLOT, LIMIT, MELT, film, wall, wallMax, AIR, noz, NC, IGN, ring, ringStep, exitT, pattern };
})();
if (typeof module !== 'undefined') module.exports = R;
