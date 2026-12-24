// Rechenkern: Flüge für den Vergleich der beiden Horizonte, was jeder Horizont zeigt, der Flug Crossair 498 nach dem Unfallbericht,
// die Studien mit ihren Fehlerquoten, der eigene Versuch und die Aufgaben. Ohne Bild, mit node prüfbar.
// Lage: φ Querlage (rechts +), θ Längsneigung (Nase hoch +), ψ Kursänderung (rechts +), alles in Grad.
const AF = (() => {
  const DEG = Math.PI / 180, G = 9.81, KT = 0.514444, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const w180 = a => { a = (a + 180) % 360; return (a < 0 ? a + 360 : a) - 180; };
  const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // Kurve durch Stützwerte [t, v], glatt und ohne Überschwingen (monotone kubische Interpolation)
  function spline(P) {
    const n = P.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
    m.push(d[0]); for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])); m.push(d[n - 2]);
    return t => { if (t <= P[0][0]) return P[0][1]; if (t >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while (t > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], u = (t - P[i][0]) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * P[i][1] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * P[i + 1][1] + (u3 - u2) * h * m[i + 1]; };
  }
  /* ---------- Die drei Arten der Anzeige ---------- */
  // W: Horizont bewegt sich, Flugzeugsymbol fest (westlich, «inside-out»). R: Symbol rollt, Horizont bleibt waagrecht (russisch, «outside-in»).
  // M: gemischt nach Frequenz getrennt: schnelle Bewegungen zeigt das Symbol, langsame der Horizont.
  // Ergebnis: hor = Drehung der Horizontlinie auf dem Glas, sym = Drehung des Symbols auf dem Glas (rechts herum +). Immer gilt sym − hor = φ.
  const FMT = { W: { n: 'Moving horizon', s: 'western', c: '#2f8bff' }, R: { n: 'Moving aircraft', s: 'Russian', c: '#ff8a1f' }, M: { n: 'Mixed', s: 'frequency-separated', c: '#1fbf5b' } };
  const shows = (f, ph, slow) => f === 'W' ? { hor: -ph, sym: 0 } : f === 'R' ? { hor: 0, sym: ph } : { hor: -(slow || 0), sym: ph - (slow || 0) };
  // Was sieht, wer die beiden Anzeigen verwechselt? Westlich: der schräge Strich wird für das Flugzeug gehalten, das ist die Gegenrichtung.
  const misread = ph => -ph;
  const levelInput = ph => ph > 0 ? 'left' : 'right';
  /* ---------- Flüge ---------- */
  // T: Dauer (0 = endlos). at(t) gibt wahre Lage; gh: Lage des zweiten Flugzeugs (richtig gesteuert, gefühlt); in: Steuerausschlag −1 … 1
  const REV = { gust: 2, act: 4, see: 7.2 };
  const revBad = spline([[0, 0], [2, 0], [3, 30], [4, 32], [5, 40], [6.4, 64], [7.2, 72], [8.2, 60], [10.5, 14], [12, 0], [15, 0]]), revGood = spline([[0, 0], [2, 0], [3, 30], [4, 32], [5, 22], [6.6, 3], [7.4, 0], [15, 0]]);
  // Schleichende Rolle nach links, dann schnell halb zurück: gefühlt wird nur die schnelle Bewegung (Landman u. a. 2019, dort 0.3°/s)
  const LEAN = { a: 2, b: 18, c: 20, d: 21.5 };
  const leanPh = t => -20 * clamp((t - LEAN.a) / (LEAN.b - LEAN.a), 0, 1) + 10 * sm(t, LEAN.c, LEAN.d), leanFelt = t => 10 * sm(t, LEAN.c, LEAN.d);
  const SCN = {
    weave: { n: 'Gentle turns', T: 0, V: 70, at: t => ({ ph: 38 * Math.sin(t * Math.PI / 9), th: 0 }) },
    nod: { n: 'Nose up and down', T: 0, V: 70, at: t => ({ ph: 0, th: 11 * Math.sin(t * Math.PI / 7) }) },
    both: { n: 'Climbing and descending turns', T: 0, V: 70, at: t => ({ ph: 34 * Math.sin(t * Math.PI / 9), th: 9 * Math.sin(t * Math.PI / 13 + 0.6) }) },
    rev: { n: 'Roll reversal error', T: 15, V: 70, at: t => ({ ph: revBad(t), th: -7 * sm(t, 5, 8) + 7 * sm(t, 9, 12.5), gh: { ph: revGood(t), th: 0 }, in: t < REV.act ? 0 : t < REV.see ? 1 : t < 11 ? -1 : 0 }) },
    lean: { n: 'The leans', T: 30, V: 70, at: t => ({ ph: leanPh(t), th: 0, gh: { ph: leanFelt(t), th: 0 } }) },
    hold: { n: 'Held attitude', T: 0, V: 70 }, hand: { n: 'Your hands', T: 0, V: 70 },
    x498: { n: 'Crossair 498', T: 40, V: 80 },
  };
  /* ---------- Crossair 498, 10.1.2000: Werte aus dem Schlussbericht (Flugdatenschreiber), t = 0 ist 16:55:45 UTC ---------- */
  // Belegt sind die Werte zu den genannten Zeiten. Die 80° liegen «zwischen 16:56:10 und 16:56:19», die 137° «nach 16:56:20» ohne genaue Sekunde.
  const XF = { bank: [[0, -16.9], [2, -15.5], [10, 8.4], [15, 31], [18, 39], [25, 42], [30, 65.8], [34, 80], [37, 137], [40, 76]], pitch: [[0, 14.2], [10, 14.2], [15, 10.8], [21, 1], [25, 1], [34, -25], [40, -63]], kt: [[0, 136], [21, 158], [34, 207], [39, 250], [40, 285]], hdg0: 270 };
  const xB = spline(XF.bank), xP = spline(XF.pitch), xK = spline(XF.kt), xAt = t => ({ ph: xB(t), th: xP(t), kt: xK(t) });
  // Höhe: aus Fahrt und Längsneigung aufsummiert (Steigen etwas flacher als die Nase), auf den gemessenen höchsten Punkt von 4720 ft gelegt. Kurs: aus Querlage und Fahrt
  const XI = (() => { const h = [0], psi = [0], d = 0.05; for (let t = 0; t < 40 - 1e-9; t += d) { const q = xAt(t), v = q.kt * KT * 1.06; h.push(h[h.length - 1] + v * Math.sin((q.th - 4) * DEG) * d); psi.push(psi[psi.length - 1] + G * Math.tan(clamp(q.ph, -72, 72) * DEG) / v / DEG * d); } const top = Math.max(...h); return { d, h: h.map(x => x - top + 4720 * 0.3048), psi }; })();
  const pick = (A, t) => { const u = clamp(t / XI.d, 0, A.length - 1.0001), i = Math.floor(u); return A[i] + (A[i + 1] - A[i]) * (u - i); };
  const x498 = t => { const q = xAt(t); return { ph: q.ph, th: q.th, kt: q.kt, ft: pick(XI.h, t) / 0.3048, psi: pick(XI.psi, t) }; };
  const xUtc = t => { const s = 55 * 60 + 45 + Math.floor(t + 1e-6); return `16:${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  const XEV = [[0, 'Left bank 17°, as cleared'], [2, 'Rolls to the right'], [15, 'Right bank 31°'], [18, 'Holds about 40° right'], [25, 'Ailerons left and right'], [27, '“We should left”'], [30, 'Bank passes 66° right'], [35, 'Spiral dive']], xEv = t => { let r = XEV[0]; for (const e of XEV) if (t >= e[0]) r = e; return r[1]; };
  /* ---------- Rechnen ---------- */
  const TAU_M = 2.6;                                    // Zeitkonstante der gemischten Anzeige (Lehrwert)
  function newSim(scn, o) { o = Object.assign({ ph: 0, th: 0, from: null }, o); const s = { scn, D: SCN[scn], o, t: 0, ph: 0, th: 0, psi: 0, slow: 0, inp: 0, gh: null, kt: 136, ft: 0 }; if (o.from) { s.ph = o.from.ph; s.th = o.from.th; s.slow = o.from.slow || 0; s.psi = o.from.psi || 0; } place(s); return s; }
  function place(s) { const D = s.D; if (D.at) { const a = D.at(s.t); s.ph = a.ph; s.th = a.th; s.gh = a.gh || null; s.inp = a.in || 0; } else if (s.scn === 'x498') { const a = x498(s.t); s.ph = a.ph; s.th = a.th; s.kt = a.kt; s.ft = a.ft; s.psi = a.psi; } }
  const RATE = 42;                                      // grösste Rollrate von Hand (°/s)
  function step(s, dt) {
    s.t += dt; if (s.D.T) s.t = Math.min(s.t, s.D.T);
    if (s.scn === 'hold') { const k = 1 - Math.exp(-dt / 0.35); s.ph += w180(s.o.ph - s.ph) * k; s.th += (s.o.th - s.th) * k; } else if (s.scn === 'hand') { s.rr = (s.rr || 0) + ((s.inp || 0) * RATE - (s.rr || 0)) * (1 - Math.exp(-dt / 0.18)); s.ph = w180(s.ph + s.rr * dt); s.th += (0 - s.th) * (1 - Math.exp(-dt / 0.8)); } else place(s);
    if (s.scn !== 'x498') s.psi += G * Math.tan(clamp(s.ph, -70, 70) * DEG) / s.D.V / DEG * dt; s.slow += w180(s.ph - s.slow) * (1 - Math.exp(-dt / TAU_M)); return s;
  }
  /* ---------- Studien: falsche erste Steuereingabe in Prozent ---------- */
  const STUDY = {
    nov: { n: 'Beginners', src: 'TU Berlin 2018, 33 beginners', R: [['W', 'Moving horizon', 13.1], ['R', 'Moving aircraft', 4.3]] },
    pil: { n: 'Airline pilots', src: 'TU Berlin 2020, 12 airline pilots, aircraft keeps rolling', R: [['W', 'Moving horizon', 20.6], ['R', 'Moving aircraft', 6.7]] },
    still: { n: 'Pilots, bank stands still', src: 'TU Berlin 2020, 12 airline pilots, sudden bank that stays', R: [['W', 'Moving horizon', 9.0], ['R', 'Moving aircraft', 11.8]] },
    swap: { n: 'Changing over', src: 'TU Berlin 2019, first session after changing the display', R: [['W', 'Russian to western', 28.4], ['R', 'Western to Russian', 7.3]] },
    lean: { n: 'With the leans', src: 'TU Delft 2019, 40 non-pilots in a real aircraft, moving horizon', R: [['W', 'No false feeling', 23], ['X', 'Feels opposite bank', 58], ['X', 'Feels a bank, is level', 63]] },
  };
  /* ---------- Eigener Versuch ---------- */
  const NT = 10;
  // Reihe von Querlagen: gleich viele links und rechts, nie mehr als drei gleiche hintereinander, Pausen 1.1 bis 2.4 s
  function trials(r, n) { let L; do { L = []; for (let i = 0; i < n; i++) L.push(i % 2 ? 1 : -1); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } } while (L.some((v, i) => i > 2 && v === L[i - 1] && v === L[i - 2] && v === L[i - 3])); return L.map(s => ({ ph: s * (30 + Math.round(r() * 6) * 5), wait: 1.1 + r() * 1.3 })); }
  const judge = (ph, key) => key === levelInput(ph);
  const summary = A => { const ok = A.filter(a => a.ok), n = A.length; return { n, wrong: n - ok.length, pct: n ? (n - ok.length) / n * 100 : 0, rt: ok.length ? ok.reduce((s, a) => s + a.rt, 0) / ok.length : 0 }; };
  /* ---------- Aufgaben: gezeichneter Horizont ---------- */
  const QTYPE = [['all', 'All'], ['read', 'Read the bank'], ['level', 'Roll level'], ['type', 'Which type?'], ['theory', 'Theory']];
  function question(r, ty) {
    if (!ty || ty === 'all') ty = ['read', 'level', 'type'][Math.floor(r() * 3)]; const f = r() < 0.55 ? 'W' : 'R', s = r() < 0.5 ? -1 : 1, ph = s * [15, 20, 25, 30, 35, 40, 45, 50, 60][Math.floor(r() * 9)], th = [-10, -5, 0, 5, 10][Math.floor(r() * 5)], a = Math.abs(ph), sd = s > 0 ? 'right' : 'left', od = s > 0 ? 'left' : 'right', mix = L => { const o = L.map((_, i) => i); for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return [o.map(i => L[i]), o.indexOf(0)]; };
    const q = { type: ty, dial: { f, ph, th }, act: `hold:${ph},${th}|dials:WR|view:earth` }, name = f === 'W' ? 'The horizon line moves here' : 'The aircraft symbol moves here', nose = th > 0 ? 'nose up' : th < 0 ? 'nose down' : 'nose level';
    if (ty === 'read') { [q.a, q.c] = mix([`${a}° to the ${sd}`, `${a}° to the ${od}`, `${a > 30 ? a - 20 : a + 20}° to the ${sd}`, `${a > 30 ? a - 20 : a + 20}° to the ${od}`]); q.q = 'What is the bank angle of this aircraft?'; q.why = `${name}. ${f === 'W' ? `The line is higher on the ${sd} side, so the ${sd} wing is down.` : `The ${sd} wing of the symbol is down.`}`; }
    else if (ty === 'level') { const p = th < 0 ? 'then raise the nose' : th > 0 ? 'then lower the nose' : 'then hold the pitch', pn = th < 0 ? 'then lower the nose' : 'then raise the nose', p2 = th === 0 ? 'then lower the nose' : pn; [q.a, q.c] = mix([`Roll ${od}, ${p}`, `Roll ${sd}, ${p}`, `Roll ${od}, ${p2}`, `Roll ${sd}, ${p2}`]); q.q = 'How do you return to level flight?'; q.why = `The aircraft is banked ${a}° to the ${sd}, ${nose}. Roll away from the low wing.`; }
    else { [q.a, q.c] = mix(f === 'W' ? ['Moving horizon (inside-out)', 'Moving aircraft (outside-in)', 'Turn coordinator', 'Horizontal situation indicator'] : ['Moving aircraft (outside-in)', 'Moving horizon (inside-out)', 'Turn coordinator', 'Horizontal situation indicator']); q.q = 'Which type of instrument is this?'; q.why = f === 'W' ? 'The aircraft symbol is level on the glass and the horizon is tilted.' : 'The horizon is level on the glass and the aircraft symbol is tilted.'; }
    return q;
  }
  return { DEG, G, KT, FMT, SCN, REV, LEAN, XF, XEV, STUDY, QTYPE, NT, TAU_M, RATE, clamp, sm, w180, rng, spline, shows, misread, levelInput, newSim, step, place, x498, xAt, xUtc, xEv, trials, judge, summary, question };
})();
if (typeof module !== 'undefined') module.exports = AF;
