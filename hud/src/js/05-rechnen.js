// Rechenkern: Flugmechanik der 787-9 im Anflug (einfach), Flight Guidance, Ausschweben, Ausrollen, Durchstarten, Startlauf,
// Sicht im Nebel, Sensorreichweite, Entscheidung an der DH, Symbolwerte des HUD, Optik des Combiners.
// Läuft im Browser und in Node (node hud/src/pruefen.js); keine Abhängigkeit von THREE.
// Bahnkoordinaten: d = m vor der Schwelle (hinter der Schwelle negativ), y = m rechts der Achse, h = m der Haupträder über der Schwelle.
const HUDM = (() => {
  const G = 9.80665, KT = 0.514444, FT = 0.3048, D = Math.PI / 180;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const GS = 3, TG = Math.tan(GS * D), HTHR = 10, VREF = 140, EYE_UP = 5.8, EYE_FWD = 28.6;   // Räder 10 m über der Schwelle (Auge rund 17 m); Auge 28.6 m vor den Haupträdern
  const RWY_L = 3300;
  // Anstellwinkel für 1 g in Landekonfiguration (Grad): 5.5° bei 140 kt, mehr, wenn es langsamer wird
  const alphaTrim = v => 9.5 * (VREF / Math.max(60, v)) ** 2 - 4;
  const pathH = d => HTHR + d * TG;

  /* ---------- Szenarien ---------- */
  const RA0 = 700;
  const SCEN = {
    ils: { n: 'ILS approach', s: 'Autothrottle on, light wind' },
    xw: { n: 'Crosswind', s: '25 kt from the left', wy: 25 },
    slow: { n: 'Low energy', s: 'Thrust stays at idle' },
    warn: { n: 'Off the localizer', s: 'Approach warning' },
    vis: { n: 'No ILS, too high', s: 'By eye with the −3° line' },
    block: { n: 'Runway not clear', s: 'An aircraft on the runway' },
    to: { n: 'Low visibility take-off', s: 'Ground roll guidance' },
    ua: { n: 'Unusual attitude', s: 'Nose low, 55° bank' },
    terr: { n: 'Night, towards the hill', s: 'Level flight to the Lägern' },
    man: { n: 'You fly', s: 'Stick and arrow keys' },
  };
  const COND = { sc: 'ils', wy: 0, wh: 6, rvr: 550, top: 130, op: 'none', evs: false, led: false, ra0: RA0, ground: null };
  function start(c) {
    const o = Object.assign({}, COND, SCEN[c.sc] && SCEN[c.sc].wy ? { wy: SCEN[c.sc].wy } : {}, c), s = { t: 0, y: 0, v: VREF, phi: 0, slip: 0, tr: Math.sin(-GS * D), gam: -GS, onG: false, ph: 'app', gear: 1, td: null, warn: false, why: '' };
    s.h = o.ra0 * FT; s.d = (s.h - HTHR) / TG;
    if (o.sc === 'vis') { s.h += 48; }
    if (o.sc === 'ua') { s.h = 1700; s.d = 14000; s.v = 215; s.phi = 55; s.gam = -9; s.tr = 0.02; s.ph = 'ua'; }
    if (o.sc === 'to') { s.h = 0; s.d = -80; s.v = 0; s.gam = 0; s.tr = 0; s.onG = true; s.ph = 'to'; s.y = 2.5; }
    if (o.sc === 'terr') { Object.assign(s, o.terr || { d: 9000, y: 3000, h: 330 }); s.v = 200; s.gam = 0; s.tr = 0; s.gear = 0; s.ph = 'lvl'; }
    if (o.sc === 'terr') s.trk0 = o.terr ? o.terr.psi : 60;
    s.psi = o.sc === 'terr' ? s.trk0 : s.onG ? 0 : -Math.asin(o.wy / s.v) / D;
    s.th = s.onG ? 0 : s.gam + alphaTrim(s.v);
    s.c = o; s.vt = s.v; measure(s); return s;
  }
  const windV = c => [-(c.wh || 0) * KT, (c.wy || 0) * KT];      // [längs in Pistenrichtung, nach rechts]
  function measure(s) {
    const c = s.c, [wx, wy] = windV(c), V = s.v * KT, g = s.gam * D, p = (s.psi + s.slip) * D;
    let vx = V * Math.cos(g) * Math.cos(p) + wx, vy = V * Math.cos(g) * Math.sin(p) + wy;
    if (s.onG) { vx = V * Math.cos(s.psi * D); vy = V * Math.sin(s.psi * D); }
    s.vx = vx; s.vy = vy; s.vz = s.onG ? 0 : V * Math.sin(g);
    s.gs = Math.hypot(vx, vy); s.trk = s.gs > 0.5 ? Math.atan2(vy, vx) / D : s.psi; s.fpa = s.gs > 0.5 ? Math.atan2(s.vz, s.gs) / D : 0;
    s.gnd = c.ground ? c.ground(s.d, s.y) : 0; s.ra = Math.max(0, s.h - s.gnd);
    s.acc = s.onG ? s.accG || 0 : (s.tr - Math.sin(g)) * G;       // Beschleunigung in m/s²
    s.pfa = s.fpa + Math.atan(s.acc / G) / D;                     // Winkel, bei dem die Geschwindigkeit konstant bliebe (Pfeil neben dem FPV)
    s.locDev = Math.atan2(s.y, s.d + RWY_L + 300) / D; s.gsDev = s.d > -100 ? Math.atan2(s.h - pathH(s.d), Math.max(300, s.d + 190)) / D : 0;
    s.drift = s.trk - s.psi;
    return s;
  }
  /* ---------- Führung: wohin der FPV gehört ---------- */
  function guide(s) {
    if (s.ph === 'to' || s.ph === 'roll') return { on: true, trk: cl(-s.y * 0.35, -6, 6), fpa: s.ph === 'to' && s.v > 148 ? 8 : 0 };
    if (s.ph === 'ga' || s.ph === 'climb') return { on: true, trk: s.c.sc === 'terr' ? s.trk0 : cl(-s.y / 90, -8, 8), fpa: 7.5 };
    if (s.ph === 'ua') return { on: false, trk: s.trk, fpa: 0 };
    if (s.ph === 'lvl') return { on: true, trk: s.trk, fpa: 0 };
    const trk = cl(-s.y / 14, -7, 7);
    if (s.ra < 50 * FT) { const w = -(s.ra / 4.6) - 0.45; return { on: true, trk, fpa: Math.atan(w / s.gs) / D, flare: true }; }
    return { on: true, trk, fpa: -GS - cl((s.h - pathH(s.d)) / 13, -2.2, 2.2) };
  }
  // Regler: Nick- und Querlage, damit der FPV auf dem Führungssymbol liegt
  function pilot(s) {
    const g = guide(s), air = f => Math.asin(cl(Math.sin(f * D) * 1, -1, 1)) / D * (s.gs / Math.max(1, s.v * KT));
    let th = air(g.fpa) + alphaTrim(s.v) + (g.fpa - s.fpa) * 0.9, phi = cl((g.trk - s.trk) * 2.4, -20, 20);
    return { th, phi };
  }
  /* ---------- Sicht: was der Pilot an der DH über der Nase sieht ---------- */
  // Pilot sieht bis zur RVR (Lichter); nach unten begrenzt der Rand des Blendschutzes (15° unter der Längsachse, Lehrwert)
  function segment(raFt, rvr, pitch) {
    const h = raFt * FT + EYE_UP + 1, near = h / Math.tan((15 - (pitch === undefined ? 2.5 : pitch)) * D), far = Math.sqrt(Math.max(0, rvr * rvr - h * h));
    return { h, near, far, len: Math.max(0, far - near) };
  }
  // Lichter in Sicht: das Sichtsegment muss mindestens drei Lichter der Mittelreihe (60 m) enthalten und die Lichter erreichen (900 m vor der Schwelle)
  function sees(raFt, rvr, pitch) {
    const g = segment(raFt, rvr, pitch), dEye = (raFt * FT - HTHR) / TG - EYE_FWD, a = dEye - g.far, b = dEye - g.near;   // Bodenpunkte als Abstand zur Schwelle
    return Math.min(b, 900) - Math.max(a, -RWY_L) >= 60;
  }
  // Infrarot-Reichweite (Lehrwerte): im dünnen Nebel, Dunst und Rauch viel weiter als das Auge, im dichten Nebel kaum
  function evsRange(rvr, kind) { if (kind === 'smoke') return rvr * 5; return rvr * (1 + 2.6 * sm(rvr, 50, 400)); }
  // Der Sensor sieht Glühlampen heiss, LED-Lampen fast nicht (dann bleibt nur die Piste selbst, auf 60 % der Reichweite)
  function evsSees(raFt, rvr, led) { const r = evsRange(rvr) * (led ? 0.6 : 1); if (!led) return sees(raFt, r); const g = segment(raFt, r), dEye = (raFt * FT - HTHR) / TG - EYE_FWD; return dEye - g.far <= -60; }
  // Mindestwerte (EASA Air OPS, Part-SPA; Lehrwerte für volle Anflugbefeuerung)
  const OPS = {
    cat1: { n: 'CAT I', dh: 200, rvr: 550 }, sa1: { n: 'SA CAT I', dh: 150, rvr: 400 }, cat2: { n: 'CAT II', dh: 100, rvr: 300 }, cat3: { n: 'CAT III', dh: 50, rvr: 175 },
    efvs: { n: 'EFVS', dh: 200, rvr: 350, nat: 100 },
  };
  function decide(c, raFt) {
    const o = OPS[c.op]; if (!o) return { go: true };
    if (c.op === 'efvs') {
      const s200 = sees(200, c.rvr) || evsSees(200, c.rvr, c.led), s100 = sees(100, c.rvr);
      return { go: s200 && s100, at: s200 ? 100 : 200, dhOk: s200, natOk: s100, o };
    }
    return { go: sees(o.dh, c.rvr), at: o.dh, o };
  }

  /* ---------- Ein Zeitschritt ---------- */
  // u: Handsteuerung { p: −1 … 1 (ziehen +), r: −1 … 1 (rechts +), at: Autothrottle, thr: Schub −1 … 1 } oder null (Modellpilot)
  function step(s, dt, u) {
    const c = s.c, raFt = s.ra / FT;
    s.t += dt;
    /* Phasen und Ereignisse */
    if (s.ph === 'app' && !u) {
      if (c.op !== 'none' && !s.dec && raFt <= 1000) s.dec = decide(c);
      if (s.dec && !s.dec.go && raFt <= s.dec.at) ga(s, c.op === 'efvs' ? (s.dec.dhOk ? 'No natural vision at 100 ft' : 'Nothing in sight on the EVS at DA') : 'No visual reference at DH');
      if (c.sc === 'block' && raFt <= 170) ga(s, 'Aircraft on the runway');
      if (c.sc === 'slow' && raFt <= 330) ga(s, 'Speed too low');
    }
    if (s.ph === 'app' && raFt < 500 && raFt > 50 && !c.novis && (Math.abs(s.locDev) > 0.42 || Math.abs(s.gsDev) > 0.5) && c.sc !== 'vis') { if (!s.warn) { s.warn = true; s.warnT = s.t; } }
    if (s.warn && !u && s.ph === 'app' && s.t - s.warnT > 1.2) ga(s, 'APCH WARN');
    /* Schub */
    let trC = Math.sin(s.gam * D) + (s.vt - s.v) * 0.012;
    if (c.sc === 'slow' && s.ph === 'app' && s.t > 6) trC = -0.105;
    if (s.ph === 'ga' || s.ph === 'climb') trC = 0.19 + (s.v > 175 ? -0.05 : 0);
    if (s.ph === 'ua') trC = -0.1;
    if (u && u.at === false && !s.onG && s.ph === 'app') trC = -0.105 + 0.3 * (u.thr === undefined ? 0.35 : u.thr);
    if (s.ph === 'app' && raFt < 30 && !(u && u.at === false)) trC = -0.11;                      // Schub zurück im Ausschweben
    s.tr += (cl(trC, -0.13, 0.22) - s.tr) * Math.min(1, dt / (s.ph === 'ga' ? 1.6 : 0.9));
    if (s.onG) return ground(s, dt, u);
    /* Lage */
    let P = pilot(s);
    if (s.ph === 'ga') P.th = 14;
    if (s.ph === 'climb') P.th = 13;
    if (c.sc === 'warn' && s.ph === 'app' && raFt < 560) P.phi = 7;                              // Windstoss und falsche Korrektur: läuft vom Landekurs weg
    if (s.ph === 'ua') { P = s.t < 2.5 ? { th: s.th, phi: 55 } : { phi: 0, th: Math.abs(s.phi) > 25 ? s.th : 5 }; if (s.fpa > 0.5 && Math.abs(s.phi) < 2) { s.ph = 'lvl'; s.vt = s.v; } }
    if (s.ph === 'lvl' && c.sc === 'terr') { P.phi = 0; if (s.t > c.tPull) { s.ph = 'climb'; } }
    if (s.ph === 'lvl' && c.sc === 'ua') { P.th = alphaTrim(s.v); P.phi = 0; }
    let rTh = s.ph === 'ua' ? 3.2 : 3, rPh = s.ph === 'ua' ? 16 : 8;
    if (u) {
      const k = Math.abs(u.p) < 0.04 ? 0 : u.p, q = Math.abs(u.r) < 0.04 ? 0 : u.r;
      s.thM = cl((s.thM === undefined ? s.th : s.thM) + k * 2.1 * dt, -10, 16);
      if (!k && raFt > 50) s.thM += (alphaTrim(s.v) - (s.alT === undefined ? alphaTrim(s.v) : s.alT));   // Fly-by-wire hält ohne Eingabe den Flugweg
      s.alT = alphaTrim(s.v);
      s.phM = q * 20;                                             // Knüppel gleich Querlage, losgelassen Flügel gerade: einfacher als die 787, damit der Handflug ohne Übung gelingt
      P = { th: s.thM, phi: s.phM };
    }
    s.th += cl((P.th - s.th) / 0.5, -rTh, rTh) * dt; s.phi += cl((P.phi - s.phi) / 0.5, -rPh, rPh) * dt;
    const n = (s.th - s.gam) * Math.cos(s.phi * D);
    const gT = s.ph === 'ua' && Math.abs(s.phi) > 25 ? s.gam - 1.5 : s.gam + (n - alphaTrim(s.v) - (s.ph === 'ua' ? 0 : (1 / Math.max(0.5, Math.cos(s.phi * D)) - 1) * 3));
    s.gam += (gT - s.gam) * Math.min(1, dt / 1.5);
    s.v += G * (s.tr - Math.sin(s.gam * D)) / KT * dt;
    s.psi += G * Math.tan(s.phi * D) / Math.max(20, s.v * KT) / D * dt;
    // Schiebeflug vor dem Aufsetzen: Nase zur Piste, der Weg bleibt gleich
    if (raFt < 40 && (s.ph === 'app')) { const k = s.psi * Math.min(1, dt / 1.6) * 0.8; s.psi -= k; s.slip += k; } else if (s.slip) s.slip *= Math.exp(-dt);
    measure(s);
    s.d -= s.vx * dt; s.y += s.vy * dt; s.h += s.vz * dt;
    measure(s);
    if (s.ph === 'ga') { if (s.vz > 2) s.gear = Math.max(0, s.gear - dt / 6); }
    else if (s.ph === 'climb') s.gear = Math.max(0, s.gear - dt / 6);
    if (s.ra <= 0.001 && s.vz <= 0 && !s.onG) {
      s.td = { d: -s.d, y: s.y, fpm: -s.vz / FT * 60, v: s.v, bank: s.phi, th: s.th, psi: s.psi }; s.onG = true; s.ph = 'roll'; s.h = s.gnd; s.gam = 0; s.slip = 0; s.phi = 0; s.psi = s.trk * 0.6; measure(s);
    }
    return s;
  }
  function ga(s, why) { s.ph = 'ga'; s.why = why; s.gaRa = s.ra / FT; s.vt = 150; }
  function ground(s, dt, u) {
    if (s.ph === 'to') {
      s.accG = 2.35 * sm(s.t, 1, 4); s.v += s.accG / KT * dt;
      if (s.v > 148) s.th = Math.min(11, s.th + 2.4 * dt);
      if (s.th - alphaTrim(s.v) > 0 && s.v > 150) { s.onG = false; s.ph = 'climb'; s.gam = 0.3; s.tr = 0.2; }
    } else {
      s.accG = s.v > 30 ? -2.2 : s.v > 4 ? -0.6 : 0; s.v = Math.max(0, s.v + s.accG / KT * dt); s.th = Math.max(0, s.th - 1.6 * dt);
      if (s.v < 25) { s.v = Math.max(s.v, 0); }
    }
    const g = guide(s), want = u && Math.abs(u.r) > 0.04 ? s.psi + u.r * 6 : g.trk;
    s.psi += (want - s.psi) * Math.min(1, dt * 0.9);
    measure(s); s.d -= s.vx * dt; s.y += s.vy * dt; if (s.onG) { s.gnd = s.c.ground ? s.c.ground(s.d, s.y) : 0; s.h = s.gnd; }
    measure(s); return s;
  }
  /* ---------- Ganzer Ablauf als Aufzeichnung ---------- */
  const KEYS = ['t', 'd', 'y', 'h', 'v', 'th', 'phi', 'psi', 'gam', 'tr', 'fpa', 'trk', 'gs', 'ra', 'acc', 'pfa', 'vz', 'locDev', 'gsDev', 'gear', 'drift', 'gnd'];
  function snap(s) { const g = guide(s), o = {}; for (const k of KEYS) o[k] = s[k]; o.ph = s.ph; o.onG = s.onG; o.warn = s.warn; o.td = s.td; o.why = s.why; o.dec = s.dec || null; o.gaRa = s.gaRa; o.g = g; return o; }
  const TEND = { ils: 90, to: 48, ua: 24, terr: 46, slow: 62, warn: 60, block: 62 };
  function run(c) {
    const s = start(c), out = [snap(s)], dt = 0.02, end = TEND[s.c.sc] || 90; let k = 0, gaT = 0;
    while (s.t < end) {
      step(s, dt, null); if (++k % 5 === 0) out.push(snap(s));
      if (s.ph === 'ga') { gaT += dt; if (gaT > 16) break; }
      if (s.ph === 'roll' && s.v < 25) break;
      if (s.ph === 'climb' && s.c.sc === 'to' && s.ra > 230) break;
    }
    return { a: out, dt: 0.1, end: (out.length - 1) * 0.1, c: s.c };
  }
  function sample(R, t) {
    const x = cl(t / R.dt, 0, R.a.length - 1), i = Math.min(R.a.length - 2, Math.floor(x)), u = x - i, a = R.a[Math.max(0, i)], b = R.a[i + 1] || a, o = {};
    for (const k of KEYS) o[k] = a[k] + (b[k] - a[k]) * u;
    const n = u < 0.5 ? a : b; o.ph = n.ph; o.onG = n.onG; o.warn = n.warn; o.td = n.td; o.why = n.why; o.dec = n.dec; o.gaRa = n.gaRa;
    o.g = Object.assign({}, n.g, { trk: a.g.trk + (b.g.trk - a.g.trk) * u, fpa: a.g.fpa + (b.g.fpa - a.g.fpa) * u });
    return o;
  }
  const tAtRa = (R, ft) => { const i = R.a.findIndex(s => s.ra / FT <= ft); if (i >= 0) return i * R.dt; let m = 0; R.a.forEach((s, k) => { if (s.ra < R.a[m].ra) m = k; }); return m * R.dt; };

  /* ---------- Was das HUD zeigt (Höhen nach dem HGS Pilot Guide der 737) ---------- */
  function symbols(s, o) {
    const ra = s.ra / FT, m = o.mode, app = s.ph === 'app';
    const ua = s.ph === 'ua';
    return {
      ua, tapes: m === 'pri' && !ua, digits: m !== 'pri' && !ua,
      edges: m === 'app' && app && ra <= 300 && ra >= 60 && !o.noils, gsLine: ra < 2500 && app && !ua,
      dev: m !== 'vmc' && app && !o.noils && !ua, cue: s.g.on && m !== 'vmc' && !ua && !(s.warn && app) && !(o.noils && app),
      flare: app && ra <= 55 && m === 'app' && !o.noils, idle: app && ra <= 25 && ra >= 5, warn: s.warn && app && m === 'app',
      ra: ra < 2500 && !s.onG, roll: s.ph === 'roll' || s.ph === 'to', fpv: s.gs > 30 && !(s.onG && s.ph === 'to' && s.v < 60), caret: s.gs > 10 && !ua,
    };
  }

  /* ---------- Optik ---------- */
  // Combiner 0.30 m vor dem Auge; Bild 32° × 26° (HGS der 737), Bildmitte 7° unter der Längsachse. Kopfbereich (eyebox) als Lehrwert.
  const OPT = { fovH: 32, fovV: 26, cy: -7, dist: 0.30, box: [0.10, 0.06, 0.10] };
  // sichtbarer Ausschnitt für einen Kopfversatz (m; rechts, oben): Winkel links, rechts, unten, oben; null = nichts zu sehen
  function window_(ex, ey) {
    const cut = (e, half, soft, W) => cl((Math.abs(e) - half) / soft, 0, 1) * W;
    const h = OPT.fovH / 2, v = OPT.fovV / 2, cx = cut(ex, OPT.box[0] / 2, 0.03, OPT.fovH), cy = cut(ey, OPT.box[1] / 2, 0.025, OPT.fovV);
    if (cx >= OPT.fovH || cy >= OPT.fovV) return null;
    return { l: -h + (ex < 0 ? cx : 0), r: h - (ex > 0 ? cx : 0), b: OPT.cy - v + (ey < 0 ? cy : 0), t: OPT.cy + v - (ey > 0 ? cy : 0) };
  }
  // Fehler eines aufs Glas gemalten Zeichens, wenn der Kopf um e (m) wandert: Winkel und Versatz in der Entfernung L (m)
  const parallax = (e, L) => ({ deg: Math.atan(e / OPT.dist) / D, m: L * e / OPT.dist });
  return { G, KT, FT, D, GS, TG, HTHR, VREF, EYE_UP, EYE_FWD, RWY_L, SCEN, COND, OPS, OPT, alphaTrim, pathH, start, step, run, sample, snap, tAtRa, guide, segment, sees, evsRange, evsSees, decide, symbols, window: window_, parallax, ga };
})();
if (typeof module !== 'undefined') module.exports = HUDM;
