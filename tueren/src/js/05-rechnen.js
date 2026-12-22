// Rechnungen ohne Grafik, auch mit node prüfbar: node tueren/src/pruefen.js
const R = (() => {
  const PSI = 6894.76, G0 = 9.80665, KT = 0.514444;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  /* ---------- Druckkräfte ---------- */
  const AREA = { door: 0.81 * 1.85, win: 0.23 * 0.33 - (4 - Math.PI) * 0.075 * 0.075, cargo: 1.82 * 1.24, ws: 0.52 };   // m²: Tür, Kabinenfenster, Frachttür, Frontscheibe
  const force = (psi, a) => psi * PSI * a, tonnes = n => n / G0 / 1000;
  const isa = ft => 101325 * Math.pow(1 - 6.8756e-6 * ft, 5.2559);              // Pa
  // Kabinentür: Die Beschläge der Tür liegen an den Anschlägen des Rahmens. Zum Öffnen müssen sie nach oben gleiten (Reibung 0,2).
  const MU = 0.2, PUSH = 1500;                                                   // PUSH: was Griff und Mechanik schaffen, N (Lehrwert)
  const slide = psi => MU * force(psi, AREA.door), canOpen = psi => slide(psi) <= PUSH, violent = psi => canOpen(psi) && psi > 0.04;
  // Weg der Tür beim Öffnen: u 0 zu bis 1 offen; hoch, hinaus, nach vorn
  const doorPose = u => ({ up: 0.075 * sm(u, 0.06, 0.26), out: 0.46 * sm(u, 0.24, 0.62), fwd: 1.02 * sm(u, 0.5, 1), handle: sm(u, 0, 0.24), hook: 1 - sm(u, 0, 0.09) });
  /* ---------- Frachttür: Ablauf in Sekunden ---------- */
  const CT = { end: 20, blow: 14.2 };
  const cargo = (mode, t) => {
    const ok = mode === 'ok', home = ok ? 1 : 0.86, door = sm(t, 0, 3), hook = home * sm(t, 3, 5), pin = ok ? sm(t, 5.4, 6.6) : 0.55 * sm(t, 5.4, 6.1), vent = ok ? sm(t, 5.6, 6.8) : mode === 'dc10' ? sm(t, 5.8, 7) : 0.45 * sm(t, 5.6, 6.2) ;
    const ft = 24000 * sm(t, 8, 19.5), full = Math.min(8, 8 * sm(t, 8, 18)), dc = 4.5 * sm(t, 8, CT.blow), psi = ok ? full : mode === 'dc10' ? (t < CT.blow ? dc : 0) : Math.min(0.3, full), b = mode === 'dc10' ? cl(t - CT.blow, 0, 99) : 0;
    return { door, hook, pin, vent, psi, ft: mode === 'dc10' ? 11000 * sm(t, 8, CT.blow) : mode === 'short' ? 0 : ft, blow: b, locked: ok && pin > 0.98, light: !(ok && pin > 0.98) && mode !== 'dc10' || mode === 'dc10' && t < 7 };
  };
  const floorLoad = psi => psi * PSI / G0;                                       // kg je m²
  /* ---------- Heizung der Frontscheibe ---------- */
  const H = { on: 35, off: 42, trip: 60, tau: 9 };                              // °C, Zeitkonstante im Bild in s
  const HM = { off: 0, gnd: 34, fly: 92, stuck: 150 };                            // Endwert über der Umgebung in °C; «stuck» ohne Regelung
  function heat(st, mode, amb, dt) {                                             // st: { T, on, trip }
    if (mode === 'off') { st.on = false; st.trip = false; }
    else if (mode === 'stuck') { if (st.T > H.trip) st.trip = true; st.on = !st.trip; }
    else { st.trip = false; if (st.T > H.off) st.on = false; else if (st.T < H.on) st.on = true; }
    const end = amb + (st.on ? HM[mode] : 0), n = Math.max(1, Math.ceil(dt / 0.05)); for (let i = 0; i < n; i++) st.T += (end - st.T) * (1 - Math.exp(-dt / n / H.tau)); return st;
  }
  /* ---------- Vogelschlag ---------- */
  const BIRD = 4 * 0.45359237, energy = kts => 0.5 * BIRD * Math.pow(kts * KT, 2);  // J
  const holds = T => 17000 + 19000 * sm(T, -20, 25);                             // was die Scheibe schluckt, J (Lehrwert): kalte Zwischenschicht ist spröde
  const bird = (kts, T) => ({ e: energy(kts), cap: holds(T), ok: energy(kts) <= holds(T) });
  /* ---------- Wischer ---------- */
  const W = { a0: 0.06, a1: 1.0, per: [0, 1.25, 0.72] };                          // Winkel vom Mittelpfosten nach aussen, Dauer eines Wegs in s
  const wAng = (ph) => (W.a0 + W.a1) / 2 - (W.a1 - W.a0) / 2 * Math.cos(ph), wOm = m => m ? Math.PI / W.per[m] : 0;
  const since = (th, ph, m) => { const x = Math.acos(cl(((W.a0 + W.a1) / 2 - th) / ((W.a1 - W.a0) / 2), -1, 1)), P = 2 * Math.PI, md = v => ((v % P) + P) % P; return m ? Math.min(md(ph - x), md(ph + x)) / wOm(m) : 99; };
  // Klare Sicht in % (Lehrwert): Regen stört, Wischer, Belag und Fahrt helfen
  const FILM = [0, 0.3, 0.62, 0.92];
  function clear(o) {                                                            // o: rain 0–3, w 0–2, beads 0–1 (Belag oder Mittel), ias, dry, fog, blow
    let b = FILM[o.rain]; const wipe = o.w ? (o.w === 2 ? 0.30 : 0.46) + 0.14 * (o.rain === 3 ? 1 : 0) : 1;
    b *= Math.min(wipe, 1) * (1 - (o.beads || 0) * (0.25 + 0.47 * sm(o.ias, 20, 120))); if (o.blow) b *= 0.35;
    if (o.dry) b = Math.max(b, 0.55 * o.dry); b = Math.max(b, 0.95 * (o.fog || 0)); return Math.round(100 * (1 - b));
  }
  return { PSI, G0, KT, AREA, MU, PUSH, CT, H, HM, W, BIRD, force, tonnes, isa, slide, canOpen, violent, doorPose, cargo, floorLoad, heat, energy, holds, bird, wAng, wOm, since, clear, cl, sm };
})();
if (typeof module !== 'undefined') module.exports = R;
