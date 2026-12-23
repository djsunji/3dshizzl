// Rechenkern (ohne three.js, auch mit node prüfbar): Luftdruck, Zündbereich von Jet A über Temperatur und Höhe, Sauerstoffgrenze,
// Explosionsdruck, Luftzerleger aus Hohlfasern, Sauerstoff im Mitteltank während eines Fluges, Ablauf TWA 800.
// Temperaturen in °C, Höhen in ft, Drücke in psi, Zeiten in Minuten (Flug) oder Sekunden (Versuche), Sauerstoff in Prozent.
const R = (function () {
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const F2C = f => (f - 32) / 1.8, C2F = c => c * 1.8 + 32;

  /* ---------- Luft ---------- */
  const pAlt = h => h <= 36089 ? 14.696 * Math.pow(1 - 6.8756e-6 * h, 5.2559) : 14.696 * 0.22336 * Math.exp(-(h - 36089) / 20806);
  /* Füllhöhe im liegenden Zylinder: Anteil 0…1 → Höhe −1…1 (mal Radius) */
  const hCyl = f => { f = clamp(f, 0, 1); let a = 0, b = 2 * Math.PI; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if ((m - Math.sin(m)) / (2 * Math.PI) < f) a = m; else b = m; } return -Math.cos((a + b) / 4); };

  /* ---------- Zündbereich ---------- 14 CFR 25 Anhang N: Flammpunkt 120 °F im Mittel, unten −10 °F und −1 °F je 808 ft, oben +63.5 °F und −1 °F je 512 ft */
  const FP = 120, lfl = h => F2C(FP - 10 - h / 808), ufl = h => F2C(FP + 63.5 - h / 512);
  const o2Lim = h => 12 + 2.5 * Math.max(0, h - 10000) / 30000;
  /* Was passiert beim Funken? inert, lean (zu mager), rich (zu fett), burns */
  const mix = (T, h, o2) => o2 <= o2Lim(h) ? 'inert' : T < lfl(h) ? 'lean' : T > ufl(h) ? 'rich' : 'burns';
  /* Überdruck im geschlossenen Tank (Lehrwert): bis rund das 5.5-Fache des Anfangsdrucks */
  const STRONG = 25, peak = (T, h, o2) => { if (mix(T, h, o2) !== 'burns') return 0; const s = clamp((T - lfl(h)) / (ufl(h) - lfl(h)), 0, 1), L = o2Lim(h); return pAlt(h) * (0.6 + 4.9 * Math.pow(Math.sin(Math.PI * clamp(s, 0.04, 0.96)), 0.35)) * Math.pow((o2 - L) / (20.9 - L), 0.6); };

  /* ---------- Versuch in der Kammer ---------- Zeitlupe: Die Flamme braucht hier 1.6 s, in Wirklichkeit Bruchteile davon */
  const newBox = () => ({ t: -1, k: '', p: 0, pk: 0, front: 0, open: false, jet: 0, T: null, h: null, o2: null });
  const fire = (s, o) => { s.t = 0; s.k = mix(o.tf, o.hf, o.ox); s.pk = peak(o.tf, o.hf, o.ox); s.p = 0; s.front = 0; s.open = false; s.jet = 0; };
  function boxStep(s, dt, o) {
    for (const [a, b] of [['T', 'tf'], ['h', 'hf'], ['o2', 'ox']]) s[a] = s[a] === null ? o[b] : s[a] + (o[b] - s[a]) * (1 - Math.exp(-dt / 0.5));
    if (s.t < 0) return; s.t += dt; if (s.k !== 'burns') return; s.front = clamp((s.t - 0.15) / 1.6, 0, 1); const w = s.pk * Math.pow(s.front, 2.2);
    if (!s.open) { s.p = w; if (s.p >= STRONG) s.open = true; } else { s.p *= Math.exp(-dt / 0.45); } s.jet = s.open ? Math.max(0, 1 - (s.t - 1.2) / 3.2) : 0; if (!s.open && s.t > 2.2) s.p *= Math.exp(-dt / 1.6);
  }

  /* ---------- Luftzerleger ---------- Sauerstoff geht schneller durch die Faserwand als Stickstoff. Feed F, Rest q (stickstoffreich).
     p Druck am Eintritt (psi über Umgebung), T Temperatur, m Stellung des Durchflussventils */
  const FM = { low: 0.08, mid: 0.24, high: 0.34 }; // m³ je Minute bei Meereshöhe, bei 40 psi
  function asm(p, T, m) {
    const q = (typeof m === 'number' ? m : FM[m]) * clamp(p / 40, 0.05, 2), PN = 0.0023 * Math.exp((T - 70) * 0.017), PO = PN * 4.6 * Math.exp(-(T - 70) * 0.004), P = p + 14.7, B = 14.7 * 0.4, N = 40; // 0.4: das Durchgetretene wird im Gegenstrom weggespült
    const run = F => { let o = F * 0.209, n = F * 0.791; for (let i = 0; i < N; i++) { const y = o / Math.max(1e-9, o + n); let lo = 0, hi = 1; for (let k = 0; k < 22; k++) { const z = (lo + hi) / 2, a = PO * (P * y - B * z), b = PN * (P * (1 - y) - B * (1 - z)); if (a * (1 - z) > b * z) lo = z; else hi = z; } const yp = (lo + hi) / 2; const a = PO * Math.max(0, P * y - B * yp) / N, b = PN * Math.max(0, P * (1 - y) - B * (1 - yp)) / N; o = Math.max(1e-6, o - a); n = Math.max(1e-6, n - b); } return [o, n]; };
    let a = q, b = q + 3; for (let i = 0; i < 40; i++) { const c = (a + b) / 2, r = run(c); if (r[0] + r[1] < q) a = c; else b = c; } const F = (a + b) / 2, r = run(F), W = F - q;
    return { q, F, W, y: r[0] / (r[0] + r[1]) * 100, yW: (F * 0.209 - r[0]) / Math.max(1e-6, W) * 100, kO: r[0] / (F * 0.209), kN: r[1] / (F * 0.791) }; // kO, kN: Anteil, der in der Faser bleibt
  }

  /* ---------- Flug mit Mitteltank ---------- 8.2 m³ in drei Kammern, Stickstoff in Kammer 1, Belüftung an Kammer 3 */
  const FT = { V: 8.2, end: 150, off: 35, top: 58, tod: 104, land: 135, gate: 140, crz: 37000 };
  const alt = t => t < FT.off ? 0 : t < FT.top ? FT.crz * Math.pow((t - FT.off) / (FT.top - FT.off), 0.82) : t < FT.tod ? FT.crz : t < FT.land ? FT.crz * Math.pow(1 - (t - FT.tod) / (FT.land - FT.tod), 1.35) : 0;
  const phase = t => t < 30 ? 'gate' : t < FT.off ? 'taxi' : t < FT.top ? 'climb' : t < FT.tod ? 'cruise' : t < FT.land - 9 ? 'descent' : t < FT.land ? 'approach' : t < FT.gate ? 'taxi in' : 'gate';
  const flowM = (t, o) => { const p = phase(t); if (o.sys === 'off' || p === 'gate' || p === 'taxi' || p === 'taxi in') return ''; if (o.sys === 'low') return 'low'; return { climb: 'low', cruise: 'low', descent: 'high', approach: 'mid' }[p]; };
  const NEA = {}; for (const k in FM) NEA[k] = asm(40, 70, k);
  function flight(o) {                                                          // o: { sys: norm | off | low | purge | shut, heat }
    const D = 0.25, A = [], air = 20.9, open = o.sys === 'purge' || o.sys === 'shut'; let L = open ? 0.005 : 0.6, T = open ? 24 : 27, y = o.sys === 'off' ? [air, air, air] : open ? [6, 7, 8] : [9.5, 10, 10.5], nP = null; const E = open ? 60 : FT.end;
    for (let t = 0; t <= E + 1e-6; t += D) {
      const h = open ? 0 : alt(t), P = pAlt(h) / 14.696, L0 = L; if (!open && t > 42 && t < 74) L = Math.max(0.006, L - 0.6 * D / 32);
      const Vu = FT.V * (1 - L) / 3, n = P * Vu; if (nP === null) nP = n; const dn = (n - nP) / D; nP = n; const m = open ? '' : flowM(t, o), q = m ? NEA[m].q : 0, yi = m ? NEA[m].y : 0, fan = o.sys === 'purge' && t >= 5 ? 0.45 : 0;
      for (let i = 0, N = 25, d = D / N; i < N; i++) { const Q = q + fan, f12 = Q - dn, f23 = f12 - dn, f3v = f23 - dn, up = (f, a, b) => f > 0 ? f * a : f * b, a = [(q * yi + fan * air), up(f12, y[0], y[1]), up(f23, y[1], y[2]), up(f3v, y[2], air)], mx = 0.012, g = [mx * (y[1] - y[0]), mx * (y[2] - y[1]), open ? 0.0015 * (air - y[2]) : 0]; y = y.map((v, k) => clamp(v + (a[k] - a[k + 1] - dn * v + g[k] - (k ? g[k - 1] : 0)) * d / Math.max(0.05, n), 0, air)); }
      const gnd = h === 0, tg = open ? 24 : o.heat === false ? (gnd ? 27 : -22) : gnd ? 60 : 0, tau = o.heat === false ? 26 : gnd ? 38 : 52; T += (tg - T) * D / tau; const av = (y[0] + y[1] + y[2]) / 3;
      A.push({ t, h, L, T, y: y.slice(), av, lim: o2Lim(h), m, q, vent: q - 3 * dn, k: mix(T, h, Math.max(...y)), ph: open ? 'open' : phase(t) });
    }
    return { A, D, end: E, at(t) { const x = clamp(t / D, 0, A.length - 1), i = Math.min(A.length - 2, Math.floor(x)), u = x - i, a = A[i], b = A[i + 1], z = k => lerp(a[k], b[k], u); return { t, h: z('h'), L: z('L'), T: z('T'), av: z('av'), lim: z('lim'), vent: z('vent'), q: a.q, m: a.m, k: a.k, ph: a.ph, y: a.y.map((v, j) => lerp(v, b.y[j], u)) }; }, share: A.filter(a => a.k === 'burns').length / A.length };
  }

  /* ---------- TWA 800 ---------- Ablauf in Sekunden: am Gate heizen, Steigflug, Kurzschluss, Funke */
  const TW = { gate: 8, top: 18, sho: 19.5, spk: 21, end: 26, alt: 13700, tMax: 60, tEnd: 46 };
  const twa = (t, inert) => { const h = t < TW.gate ? 0 : TW.alt * clamp((t - TW.gate) / (TW.top - TW.gate), 0, 1), T = t < TW.gate ? lerp(28, TW.tMax, 1 - Math.exp(-t / 2.6)) : lerp(TW.tMax, TW.tEnd, clamp((t - TW.gate) / (TW.top - TW.gate), 0, 1)), o2 = inert ? 9 : 20.9, k = mix(T, h, o2), f = t - TW.spk; return { t, h, T, o2, k, min: t < TW.gate ? t / TW.gate * 150 : 0, sho: t >= TW.sho, spk: f >= 0 && f < 0.9, front: k === 'burns' ? clamp(f / 1.6, 0, 1) : 0, hit: k === 'burns' && f > 0.2, safe: k === 'inert' && f > 0.2, pk: peak(T, h, o2) }; };

  return { clamp, lerp, smooth, F2C, C2F, pAlt, hCyl, lfl, ufl, o2Lim, mix, peak, STRONG, newBox, fire, boxStep, FM, asm, NEA, FT, alt, phase, flight, TW, twa };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = R;
