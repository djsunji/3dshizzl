// Rechenkern: Augpunkt und Sicht über die Nase, Reichweite, Blickwinkel, Höhenmesser und die Pläne der Versuche.
// Ohne Bild und ohne Browser prüfbar (../pruefen.js). Längen in m, Winkel in Grad, x nach vorn, y nach oben, z nach rechts.
const R = (function () {
  const D = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const lerp = (a, b, u) => a + (b - a) * u;
  const rng = seed => { let s = (seed * 7919) % 2147483647 || 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
  const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- Augpunkt und Sicht nach vorn unten ---------- */
  // EYE: Augpunkt des Kapitäns im A321neo-Modell; EDGE: Oberkante des Blendschutzes und Unterkante der Frontscheibe geradeaus davor (im Modell gemessen)
  const EYE = [18.35, 4.685, -0.56], EDGE = [[19.03, 4.43], [19.22, 4.37]];
  const cutoff = dy => Math.min(...EDGE.map(([x, y]) => Math.atan2(EYE[1] + dy - y, x - EYE[0]) / D));       // Winkel unter der Rumpfachse
  const PITCH = 2.5, WHEEL = 30.5, KT = 0.514444, VAPP = 140;                                                    // Anflug: Räder 100 ft hoch
  const eyeH = dy => WHEEL + EYE[1] + dy + 17 * Math.sin(PITCH * D);                                             // Auge über Grund, 17 m vor dem Hauptfahrwerk
  function segment(dy, rvr) {
    const h = eyeH(dy), near = h / Math.tan((cutoff(dy) - PITCH) * D), far = Math.sqrt(Math.max(0, rvr * rvr - h * h));
    const need = 3 * VAPP * KT; return { h, near, far, seg: Math.max(0, far - near), need, ok: far - near >= need };
  }

  /* ---------- Körpergrösse, Sitz, Reichweite ---------- */
  // Anteile an der Körpergrösse nach Drillis und Contini: Oberarm 0,186, Unterarm 0,146, Hand 0,108
  const ARM = { up: 0.186, fore: 0.146, hand: 0.108, grip: 0.055 }, H0 = 1.78, SMALL = 1.58, TALL = 1.90;
  const FIG = { eye: [0.21, 0.87], sh: [0.01, 0.61, 0.205], hip: [0, 0.15], tw: 0.11, lean: 50 };              // Figur bei 1,78 m, ab Hüfte
  const seatFor = H => FIG.eye[1] * (1 - H / H0);                                                                // Sitz gegenüber der Mitte, damit das Auge passt
  const root = (H, fit) => { const s = H / H0; return [EYE[0] - FIG.eye[0] * (fit ? s : 1), EYE[1] - FIG.eye[1] * (fit ? s : 1), EYE[2]]; };
  const eyeAt = (H, fit) => { const s = H / H0, r = root(H, fit); return [r[0] + FIG.eye[0] * s, r[1] + FIG.eye[1] * s, r[2]]; };
  // Schulter bei Neigung lean (Grad) in Richtung u = [x, z] (waagrecht, zum Ziel); mit der Neigung dreht und streckt sich der Oberkörper
  function shoulder(H, fit, side, lean, u) {
    const s = H / H0, r = root(H, fit), a = lean * D, y = (FIG.sh[1] - FIG.hip[1]) * s, k = lean / FIG.lean, q = u || [1, 0], m = y * Math.sin(a) + k * FIG.tw * H;
    return [r[0] + FIG.sh[0] * s + q[0] * m, r[1] + FIG.hip[1] * s + y * Math.cos(a) + k * 0.05 * H, r[2] + side * FIG.sh[2] * s + q[1] * m];
  }
  const armLen = (H, grip) => H * (ARM.up + ARM.fore + (grip ? ARM.grip : ARM.hand));
  const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  // kleinste Neigung, mit der die Hand den Punkt p erreicht; lean = null: nicht erreichbar. Nach hinten hält die Lehne auf.
  function reach(H, fit, p, grip, side) {
    side = side || (p[2] < EYE[2] - 0.15 ? -1 : 1); const L = armLen(H, grip), s0 = shoulder(H, fit, side, 0), v = [Math.max(0, p[0] - s0[0]), p[2] - s0[2]], n = Math.hypot(...v) || 1, u = [v[0] / n, v[1] / n], d = dist3(s0, p);
    for (let a = 0; a <= FIG.lean; a++) if (dist3(shoulder(H, fit, side, a, u), p) <= L) return { side, lean: a, u, d, L };
    return { side, lean: null, u, d, L };
  }

  /* ---------- Blickwinkel ---------- */
  const LOS = 15;                                                                                                // normale Blicklinie: 15° unter der Waagrechten
  function look(p) { const d = [p[0] - EYE[0], p[1] - EYE[1], p[2] - EYE[2]], L = Math.hypot(...d), c = (d[0] * Math.cos(LOS * D) - d[1] * Math.sin(LOS * D)) / L; return { a: Math.acos(clamp(c, -1, 1)) / D, d: L }; }
  const zone = a => a <= 15 ? 0 : a <= 35 ? 1 : a <= 60 ? 2 : 3;
  const ZONES = ['At a glance', 'Eyes only', 'Eyes and head', 'Turn the head'];

  /* ---------- Höhenmesser ---------- */
  const hands = alt => ({ h100: (alt % 1000) / 1000 * 360, h1000: (alt % 10000) / 10000 * 360, h10000: alt / 100000 * 360 });
  const ALTT = { '3p': 'Three hands', drum: 'Drum and pointer', tape: 'Tape on the PFD' };
  function altPlan(seed, n) {
    const r = rng(seed), L = [];
    for (let i = 0; i < (n || 6); i++) {
      const hard = i % 2 === 0, th = hard ? 1 + Math.floor(r() * 3) * 10 + Math.floor(r() * 3) : 3 + Math.floor(r() * 34), alt = th * 1000 + (hard ? 860 + Math.floor(r() * 6) * 20 : 100 + Math.floor(r() * 38) * 20);
      const w = shuffle([alt + 1000, alt - 1000, alt + 10000, alt - 10000].filter(a => a > 0 && a < 45000), r).slice(0, 3); L.push({ alt, a: shuffle([alt].concat(w), r) });
    }
    return L;
  }

  /* ---------- Hebel ertasten: Klappen oder Fahrwerk ---------- */
  function swPlan(seed, n) { const r = rng(seed), L = []; for (let i = 0; i < (n || 8); i++) L.push({ flapLeft: r() < 0.5, want: r() < 0.7 ? 'flap' : 'gear' }); if (!L.some(x => x.want === 'gear')) L[3].want = 'gear'; if (L.every(x => x.flapLeft === L[0].flapLeft)) L[2].flapLeft = !L[2].flapLeft; return L; }

  /* ---------- Welcher Hebel gehört zu welchem Zeiger? ---------- */
  const ORD = { match: [0, 1, 2, 3], cross: [2, 0, 3, 1], mirror: [3, 2, 1, 0] };
  function levPlan(seed, map) { const r = rng(seed), n = map === 'type' ? 12 : 8, L = []; let last = -1; for (let i = 0; i < n; i++) { let k; do k = Math.floor(r() * 4); while (k === last); last = k; L.push({ k, ord: map === 'type' ? (i < 6 ? 'match' : 'mirror') : map, wait: 0.8 + r() * 1.2 }); } return L; }

  /* ---------- Welche Richtung? ---------- */
  const WAYS = [
    { k: 'gear', q: 'Extend the landing gear', a: ['Lever down', 'Lever up'], c: 0, why: 'The wheels go down, so the lever goes down.' },
    { k: 'flap', q: 'Extend the flaps', a: ['Lever forward', 'Lever back'], c: 1, why: 'Flaps move back and down, so the lever moves back.' },
    { k: 'thr', q: 'More thrust', a: ['Levers back', 'Levers forward'], c: 1, why: 'Forward means forward: more thrust, more speed.' },
    { k: 'stick', q: 'Nose up', a: ['Stick back', 'Stick forward'], c: 0, why: 'Pull and the nose comes towards you.' },
    { k: 'sb', q: 'Extend the speed brakes', a: ['Lever forward', 'Lever back'], c: 1, why: 'Back means slower.' },
    { k: 'alt', q: 'Select a higher altitude', a: ['Knob clockwise', 'Knob anticlockwise'], c: 0, why: 'Clockwise means more, on every rotary knob.' },
  ];

  /* ---------- Triebwerke mit einem Blick prüfen ---------- */
  const CHKT = { big: 'Long needles', small: 'Small marks', num: 'Numbers only' };
  function chkPlan(seed, n) { const r = rng(seed), L = [], w = shuffle([-1, 0, 1, 0, 1, -1, 0, 1], r).slice(0, n || 8); for (const e of w) { const base = [0.62, 0.58, 0.55, 0.18], v = [0, 1].map(() => base.map(b => b + (r() - 0.5) * 0.05)), row = Math.floor(r() * 4); if (e >= 0) v[e][row] = row === 3 ? 0.62 : 0.93; L.push({ e, row, v }); } return L; }

  /* ---------- Überkopfpaneel: die Störung finden ---------- */
  function darkPlan(seed, n, N) { const r = rng(seed); return shuffle([...Array(N).keys()], r).slice(0, n || 5); }

  return { D, clamp, smooth, lerp, rng, mean, shuffle, EYE, EDGE, cutoff, PITCH, WHEEL, VAPP, KT, eyeH, segment, ARM, H0, SMALL, TALL, FIG, seatFor, root, eyeAt, shoulder, armLen, dist3, reach, LOS, look, zone, ZONES, hands, ALTT, altPlan, swPlan, ORD, levPlan, WAYS, CHKT, chkPlan, darkPlan };
})();
if (typeof module !== 'undefined') module.exports = R;
