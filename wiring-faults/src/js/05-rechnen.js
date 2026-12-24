// Rechenkern: Scheuern, Sicherungsautomat mit Bimetall, Lichtbogenschutz, Kriechspur, Einbaumasse, Brand hinter der Verkleidung. Ohne Browser prüfbar.
const R = (function () {
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* ---------- Sicherungsautomat: 7.5 A für einen Draht AWG 20 (FAA AC 43.13-1B, Tafel 11-3) ---------- */
  // Bimetall als Wärmespeicher: Erwärmung strebt gegen (I/In)², löst bei TH aus. Zeitkonstante so gewählt, dass die Zeiten im Katalog
  // der Klixon 7274 liegen (200 %: 2 bis 20 s, 500 %: 0.16 bis 1.2 s, 1000 %: 0.046 bis 0.8 s, Dauerstrom 115 bis 150 %)
  const CB = { rated: 7.5, load: 0.6, tau: 12.7, th: 1.69 }, HC = 1 / 800;             // HC: eine Halbwelle bei 400 Hz
  const tripTime = (k, th0) => k * k <= CB.th ? Infinity : CB.tau * Math.log((k * k - (th0 || 0)) / (k * k - CB.th));
  // Fehler: k = Strom als Vielfaches des Nennstroms, arc = Bogen, v = Spannung am Bogen (Lehrwerte)
  const FAULT = {
    none: { k: 0.6, arc: '', v: 0 }, over: { k: 2, arc: '', v: 0 }, short: { k: 20, arc: '', v: 0 },
    cont: { k: 10, arc: 'par', v: 35 }, tick: { k: 10, arc: 'par', v: 35, on: 3, gap: 0.35 }, series: { k: 0.48, arc: 'ser', v: 28 },
  };
  const AF = { need: 8, win: 1 };                                                    // Lichtbogenschutz: so viele Halbwellen mit Bogen in einer Sekunde (Lehrwert)
  const bench = o => ({ fault: o.fault, prot: o.prot, t: 0, th: CB.load * CB.load, on: true, E: 0, hits: 0, hc: [], why: '', at: 0, i: CB.load, arc: 0, flash: 0, tr: [], max: CB.load, begin: o.begin === undefined ? 0.2 : o.begin });
  // Strom im Augenblick t nach Beginn des Fehlers
  function now(b, t) { const f = FAULT[b.fault]; if (t < 0) return { i: CB.load, arc: 0 }; if (f.gap) { const u = t % f.gap, on = u < f.on * HC; return { i: on ? f.k : CB.load, arc: on ? 1 : 0 }; } if (f.arc === 'ser') { const on = Math.sin(t * 23) + Math.sin(t * 41 + 1) > -0.7; return { i: on ? f.k : 0.05, arc: on ? 1 : 0 }; } return { i: f.k, arc: f.arc ? 1 : 0 }; }
  function run(b, dt) {
    const f = FAULT[b.fault], n = Math.max(1, Math.round(dt / HC)), h = dt / n; let pk = 0; b.flash = 0;
    for (let k = 0; k < n; k++) {
      b.t += h; if (!b.on) { b.i = 0; b.arc = 0; b.th += (0 - b.th) * h / CB.tau; continue; }
      const q = now(b, b.t - b.begin), was = b.arc; b.i = q.i; b.arc = q.arc; b.th += (q.i * q.i - b.th) * h / CB.tau; pk = Math.max(pk, q.i); b.max = Math.max(b.max, q.i);
      if (q.arc) { b.flash = 1; if (!f.gap) b.E += f.v * q.i * CB.rated * h; if (!was && f.arc === 'par') { b.hits++; if (f.gap) { b.hc.push([b.t, f.on]); b.E += f.v * q.i * CB.rated * f.on * HC; } } if (f.arc === 'par' && !f.gap) b.hc.push([b.t, h / HC]); }
      while (b.hc.length && b.hc[0][0] < b.t - AF.win) b.hc.shift(); b.cnt = b.hc.reduce((a, x) => a + x[1], 0);
      if (b.th >= CB.th) { b.on = false; b.why = 'heat'; b.at = b.t - b.begin; } else if (b.prot === 'af' && b.cnt >= AF.need - 1e-6) { b.on = false; b.why = 'arc'; b.at = b.t - b.begin; }
    }
    b.tr.push([b.t, pk]); if (b.tr.length > 900) b.tr.shift(); return b;
  }

  /* ---------- Scheuern ---------- */
  const W = { wall: 0.25, core: 1.0 };                                              // mm: Wand der Isolierung, Durchmesser des Leiters AWG 20
  // Tiefe der Kerbe (mm) nach h Flugstunden. clamp: Schelle hält; grom: Kantenschutz sitzt (Raten sind Lehrwerte)
  const wear = o => o.clamp ? 0 : o.h / 1000 * (o.grom ? 0.018 : 0.18);
  function chafe(o) { const d = wear(o), st = d < 0.01 ? 'new' : d < W.wall ? 'worn' : d < W.wall + 0.18 ? 'bare' : 'cut'; return { d, st, wall: clamp(1 - d / W.wall, 0, 1), strands: clamp((d - W.wall) / W.core, 0, 1), arc: d >= W.wall }; }

  /* ---------- Kriechspur: Bündel aus sieben Drähten, jeder mit eigenem Automaten 7.5 A (wie im FAA-Versuch CT-89/21) ---------- */
  const TK = { fall: 3, film: 6, over: 14, end: 15, rst: 20, end2: 21.4, max: 24, dry: 11 }, POP = [14.15, 14.3, 14.45, 14.65, 14.9], POP2 = [20.3, 20.5, 20.7, 20.8, 20.95, 21.15, 21.35];
  // t in Sekunden des Films; mat: 'pi' Polyimid, 'et' ETFE; wet: Wasser; rst: Automaten werden bei 20 s wieder gedrückt
  function track(t, mat, wet, rst) {
    const o = { t, drop: 0, film: 0, fizz: 0, char: 0, arc: 0, off: [0, 0, 0, 0, 0, 0, 0], hurt: 0, st: 'dry' }; if (!wet) return o;
    o.drop = clamp(t / TK.fall, 0, 1); o.film = smooth(t, TK.fall - 0.1, TK.fall + 1.2); o.st = t < TK.fall ? 'drop' : t < TK.film ? 'film' : 'fizz';
    if (mat === 'et') { o.film *= 1 - smooth(t, TK.film + 1, TK.dry); o.fizz = t > TK.film ? 0.5 * (1 - smooth(t, 8, TK.dry)) : 0; o.char = 0.1 * smooth(t, TK.film, TK.dry); if (t >= TK.dry) o.st = 'dried'; return o; }
    o.film *= 1 - smooth(t, TK.film + 1, TK.over); o.fizz = t > TK.film && t < TK.over ? 0.35 + 0.65 * (t - TK.film) / (TK.over - TK.film) : 0; o.char = 0.45 * smooth(t, TK.film, TK.over); if (t >= TK.over) o.film = 0;
    if (t >= TK.over) { o.char = 0.45 + 0.55 * smooth(t, TK.over, TK.end); o.hurt = 5; o.arc = t < TK.end ? 1 : 0; POP.forEach((p, i) => { o.off[i] = t >= p ? 1 : 0; }); o.st = o.arc ? 'over' : 'off'; }
    if (rst && t >= TK.rst) { o.arc = t < TK.end2 ? 1 : 0; o.char = 1 + 0.9 * smooth(t, TK.rst, TK.end2); o.hurt = 7; POP2.forEach((p, i) => { o.off[i] = t >= p ? 1 : 0; }); o.st = o.arc ? 'again' : 'dead'; }
    return o;
  }

  /* ---------- Einbau (FAA AC 43.13-1B, Kapitel 11) ---------- */
  const IN = { clamp: 61, slack: 1.3, line: 15, lineMin: 5 };                      // cm: Abstand der Schellen, Durchhang, Abstand zu Treibstoffleitungen, unterste Grenze
  function install(o) { const span = o.clamp ? 55 : 110, sag = o.clamp ? 0.8 : 5, line = (o.far ? 16 : 7) - (o.clamp ? 0 : 5); return { span, sag, line, ok: { clamp: span <= IN.clamp && sag <= IN.slack, line: line >= IN.line, loop: !!o.loop, clean: !o.swarf } }; }

  /* ---------- Brand hinter der Verkleidung ---------- */
  // t in Minuten nach dem ersten Geruch, r: verbrannter Umkreis in m, s: Rauch 0…1 (Lehrwerte); Ereignisse nach dem Bericht des TSB zu Swissair 111
  const fire = (t, old) => old ? { r: 0.12 + 0.05 * t + 0.021 * t * t * (1 - 0.35 * smooth(t, 10, 20)), s: smooth(t, -1, 15), on: true } : { r: 0.1, s: 0.05 * (1 - smooth(t, 1, 6)), on: t < 0.4 };
  const SR = [[0, 'Unusual smell', '22:11 · FL330'], [3.5, 'PAN PAN', '22:14 · smoke is seen'], [13, 'Systems fail', '22:24 · emergency declared'], [14, 'Contact lost', '22:25 · recorders stop'], [20, 'Impact', '22:31 · 229 people die']];
  const srNow = t => SR.reduce((a, e, i) => t >= e[0] - 0.01 ? i : a, 0);
  return { clamp, lerp, smooth, CB, HC, tripTime, FAULT, AF, bench, run, now, W, wear, chafe, TK, track, IN, install, fire, SR, srNow };
})();
if (typeof module !== 'undefined') module.exports = R;
