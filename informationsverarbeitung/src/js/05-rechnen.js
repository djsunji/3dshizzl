// Rechenkern: Ablauf der Informationsverarbeitung im Kopf, Reaktionszeit, Behalten, Übung und die Versuche.
// Ohne Bild und ohne Browser prüfbar (../pruefen.js). Lehrwerte: der Verlauf stimmt, die genauen Zahlen streuen von Mensch zu Mensch.
const R = (function () {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const lerp = (a, b, u) => a + (b - a) * u;
  const rng = seed => { let s = (seed * 7919) % 2147483647 || 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
  const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- Der Weg eines Reizes durch den Kopf ---------- */
  const LIFE = { v: 0.7, a: 4, t: 1.2 };           // Sinnesspeicher: Auge unter 1 s, Ohr einige Sekunden, Haut
  const WMN = 7, WMT = 15, KEEP = 4, TM = 60;      // Arbeitsgedächtnis: Plätze, Haltedauer ohne Wiederholen (s), wiederholte Einträge
  const TR = 0.9, ATT = 0.35, PER = 0.35, TOWM = 0.3, DEC = 0.8, OUT = 1.1;
  // o: { rate (Reize je s), focus: all|v|a, rehearse }
  function mind(o) {
    const r = rng(11), T = TM, tok = [];
    for (let t = 0.2; t < T; t += (0.45 + r() * 1.1) / o.rate) { const q = r(); tok.push({ k: q < 0.5 ? 'v' : q < 0.8 ? 'a' : 't', imp: r() < 0.16, t0: t, sa: t + TR, off: [r() - 0.5, r() - 0.5, r() - 0.5] }); }
    // Aufmerksamkeit: nimmt eins nach dem anderen aus den Sinnesspeichern; Wiederholen kostet einen Teil davon
    const serve = o.rehearse ? 1.0 : 0.7; let now = 0;
    const slots = Array(WMN).fill(null), dq = { free: 0 }; let nth = 0;
    const alive = (x, t) => x && t < x.wmEnd;
    while (now < T) {
      const c = tok.filter(x => x.pick === undefined && x.sa <= now && now < x.sa + LIFE[x.k] && (x.imp || o.focus === 'all' || x.k === o.focus));
      if (!c.length) { const n = tok.filter(x => x.pick === undefined && x.sa > now && (x.imp || o.focus === 'all' || x.k === o.focus)); if (!n.length) break; now = Math.min(...n.map(x => x.sa)); continue; }
      c.sort((a, b) => (b.imp - a.imp) || (a.sa + LIFE[a.k]) - (b.sa + LIFE[b.k])); const x = c[0];
      x.pick = now; x.per = now + ATT; x.wm0 = now + ATT + PER + TOWM; const e = x.wm0;
      let s = slots.findIndex(y => !alive(y, e));
      if (s < 0) {                                  // voll: der älteste nicht wiederholte Eintrag fliegt raus
        const old = slots.map((y, i) => [y.wm0, i, y.reh]).filter(y => !y[2]).sort((a, b) => a[0] - b[0])[0] || [0, 0];
        s = old[1]; slots[s].wmEnd = e; slots[s].end = 'displaced';
      }
      x.slot = s; x.reh = !!o.rehearse && slots.filter((y, i) => i !== s && alive(y, e) && y.reh).length < KEEP;
      x.wmEnd = x.reh ? 1e9 : e + WMT; x.end = x.reh ? 'kept' : 'decayed'; if (x.reh) x.ltm = e + 8;
      slots[s] = x;
      if (x.imp || nth++ % 3 === 0) { const d = Math.max(e + 0.4, dq.free); x.dec = d; x.act = d + DEC; x.out = d + DEC + OUT; dq.free = d + DEC; }
      now += serve;
    }
    tok.forEach(x => { if (x.pick === undefined) x.end = 'faded'; });
    return { tok, T };
  }
  // Zustand zur Zeit t: Reize mit Stufe und Fortschritt u (0 … 1)
  function mindAt(run, t) {
    const L = []; let wm = 0, seen = 0, faded = 0, lost = 0, acted = 0, ltm = 0, came = 0;
    for (const x of run.tok) {
      if (t < x.t0) break;
      if (t >= x.sa) came++;
      const end = x.pick === undefined ? x.sa + LIFE[x.k] : x.pick;
      if (t < x.sa) L.push({ x, st: 'in', u: (t - x.t0) / TR, a: 1 });
      else if (t < end) L.push({ x, st: 'store', u: (t - x.sa) / LIFE[x.k], a: 1 - 0.85 * (t - x.sa) / LIFE[x.k] });
      else if (x.pick === undefined) faded++;
      else {
        seen++;
        if (t < x.per) L.push({ x, st: 'att', u: (t - x.pick) / ATT, a: 1 });
        else if (t < x.wm0) L.push({ x, st: 'per', u: (t - x.per) / (PER + TOWM), a: 1 });
        else if (t < x.wmEnd) { wm++; L.push({ x, st: 'wm', u: x.reh ? 0 : (t - x.wm0) / WMT, a: x.reh ? 1 : 1 - 0.75 * (t - x.wm0) / WMT }); }
        else { lost++; if (t < x.wmEnd + 0.8) L.push({ x, st: 'lost', u: (t - x.wmEnd) / 0.8, a: 0.4 * (1 - (t - x.wmEnd) / 0.8) }); }
        if (x.dec !== undefined && t >= x.dec) { if (t < x.act) L.push({ x, st: 'dec', u: (t - x.dec) / DEC, a: 1 }); else if (t < x.out) L.push({ x, st: 'out', u: (t - x.act) / OUT, a: 1 }); if (t >= x.act) acted++; }
        if (x.ltm && t >= x.ltm) { ltm++; if (t < x.ltm + 1.2) L.push({ x, st: 'ltm', u: (t - x.ltm) / 1.2, a: 1 }); }
      }
    }
    return { L, came, wm, seen, faded, lost, acted, ltm, share: seen + faded ? seen / (seen + faded) : 1 };
  }

  /* ---------- Fertigkeit, Regel, Wissen (Rasmussen): Stationen und Lehrzeiten in s ---------- */
  const SRK = {
    skill: { n: 'Skill-based', T: 0.4, att: 0.1, path: ['in', 'store', 'per', 'mot', 'out'] },
    rule: { n: 'Rule-based', T: 2.5, att: 0.5, path: ['in', 'store', 'att', 'per', 'ltm', 'dec', 'mot', 'out'] },
    know: { n: 'Knowledge-based', T: 12, att: 1, path: ['in', 'store', 'att', 'per', 'wm', 'ltm', 'wm', 'dec', 'wm', 'dec', 'mot', 'out'] },
  };

  /* ---------- Kurven ---------- */
  const hick = n => 0.25 + 0.15 * Math.log2(n);                   // Wahlreaktion: rund 0,15 s je Verdoppelung
  const recall = t => 0.06 + 0.94 * Math.exp(-t / 7.5);           // Behalten von drei Buchstaben mit Ablenkung (nach Peterson und Peterson, 1959)
  const practice = n => 0.45 + 2.3 * Math.pow(n, -0.42);          // Übung: Potenzgesetz, Zeit für einen Handgriff in s
  const phase = n => n < 12 ? 0 : n < 250 ? 1 : 2;                // kognitiv, assoziativ, automatisch
  const dist = (s, kt) => s * (kt || 140) * 0.514444;             // Weg in m während der Reaktion

  /* ---------- Versuche ---------- */
  const KEYS = ['HYD', 'ENG', 'ELEC', 'FUEL', 'BLEED', 'PRESS', 'COND', 'WHEEL'];
  function reactPlan(o, seed) {   // o: { n, stress, moving, rare }
    const r = rng(seed), n = o.n, L = [], N = o.rare ? 3 : n === 1 ? 6 : 10; let last = -1;
    for (let i = 0; i < N; i++) {
      let k = Math.floor(r() * n); if (n > 2 && k === last) k = (k + 1 + Math.floor(r() * (n - 1))) % n; last = k;
      L.push({ k, wait: o.rare ? 8 + r() * 9 : 0.9 + r() * 1.5, order: o.moving ? shuffle([...Array(n).keys()], r) : [...Array(n).keys()] });
    }
    return L;
  }
  const limit = n => 0.55 + 0.17 * Math.log2(n);                  // knappe Frist unter Zeitdruck
  function reactStats(res) { const ok = res.filter(x => x.ok).map(x => x.rt); return { mean: mean(ok), n: res.length, ok: ok.length, err: res.filter(x => !x.ok).length, best: ok.length ? Math.min(...ok) : 0 }; }
  function digits(n, seed) { const r = rng(seed), a = []; while (a.length < n) { const d = Math.floor(r() * 10); if (d !== a[a.length - 1] && !(a.length > 1 && d - a[a.length - 1] === a[a.length - 1] - a[a.length - 2] && Math.abs(d - a[a.length - 1]) === 1)) a.push(d); } return a; }
  const chunks = (a, c) => { const L = []; for (let i = 0; i < a.length; i += c) L.push(a.slice(i, i + c)); if (c > 1 && L.length > 1 && L[L.length - 1].length === 1) { const z = L.pop(), y = L.pop(); L.push(y.slice(0, c - 1), [y[c - 1], z[0]]); } return L; };
  function sum(r) { const a = 3 + Math.floor(r() * 7), b = 4 + Math.floor(r() * 6), c = a + b, w = shuffle([c, c + 1, c - 1], r); return { q: a + ' + ' + b, a: w, c: w.indexOf(c) }; }
  // Funk: eigene, ähnliche und fremde Rufzeichen
  const OWN = 'Alpine 214', NEAR = ['Alpine 241', 'Alpine 124', 'Alpine 224'], OTHER = ['Seagull 88', 'Nordic 5 Kilo', 'Condor 730', 'Lakeside 61', 'Bluebird 402'];
  const SAY = [['climb flight level ', [110, 130, 150, 170]], ['turn left heading ', [230, 240, 260]], ['descend flight level ', [80, 90, 100]], ['reduce speed ', [220, 230, 250]], ['contact radar ', ['118.4', '125.9', '132.6']]];
  function radioPlan(seed) {
    const r = rng(seed); let who = shuffle([OWN, OWN, OWN, OWN, ...NEAR, ...OTHER, ...OTHER.slice(0, 2)], r);
    for (let i = 1; i < who.length; i++) if (who[i] === OWN && who[i - 1] === OWN) { const j = who.findIndex((w, q) => w !== OWN && who[q - 1] !== OWN && who[q + 1] !== OWN && Math.abs(q - i) > 1); if (j >= 0) { [who[i], who[j]] = [who[j], who[i]]; } }
    if (who[0] === OWN) { const j = who.findIndex((w, q) => q > 1 && w !== OWN && who[q - 1] !== OWN && who[q + 1] !== OWN); [who[0], who[j]] = [who[j], who[0]]; }
    const L = who.map(w => { const s = SAY[Math.floor(r() * SAY.length)], v = s[1][Math.floor(r() * s[1].length)]; return { w, say: s[0] + v, own: w === OWN, near: NEAR.includes(w) }; });
    // Frage zum Schluss: ein fremder Funkspruch aus der Mitte
    const f = L.filter((x, i) => !x.own && !x.near && i > 4 && i < L.length - 2)[0], other = shuffle(SAY.flatMap(s => s[1].map(v => s[0] + v)).filter(s => !L.some(x => x.w === f.w && x.say === s)), r).slice(0, 2), a = shuffle([f.say, ...other], r);
    return { L, ask: { w: f.w, a, c: a.indexOf(f.say) } };
  }
  const COUNT_T = 22;
  function countPlan(seed) { const r = rng(seed), n = 7 + Math.floor(r() * 4), L = []; const step = (COUNT_T - 3) / n; for (let i = 0; i < n; i++) L.push(1.5 + step * (i + 0.15 + r() * 0.45)); return { n, L, T: COUNT_T, dur: 0.7 }; }
  const countOn = (p, t) => p.L.some(x => t >= x && t < x + p.dur);
  const intruder = t => smooth(t, 6, 15);                         // Weg des anderen Flugzeugs vom Rollweg auf die Piste (0 … 1)
  // Fliegen und melden: Böen und Störung der Querlage (Grad je s)
  const gust = t => 7 * Math.sin(t * 0.83) + 6 * Math.sin(t * 1.37 + 1) + 5 * Math.sin(t * 2.11 + 2.2);
  const bankStep = (b, stick, t, dt) => clamp(b + (gust(t) + 26 * stick) * dt, -40, 40);
  const DUAL = [['fly', 14], ['watch', 14], ['both', 20]];
  function dualPlan(seed) { const r = rng(seed), L = []; let t = 14; for (const [a, b] of [[14, 28], [28, 48]]) { t = a + 1.2 + r(); while (t < b - 1.8) { L.push(t); t += 2.4 + r() * 2.2; } } return L; }

  return { clamp, smooth, lerp, rng, mean, shuffle, LIFE, WMN, WMT, TM, mind, mindAt, SRK, hick, recall, practice, phase, dist, KEYS, reactPlan, limit, reactStats, digits, chunks, sum, OWN, NEAR, radioPlan, COUNT_T, countPlan, countOn, intruder, gust, bankStep, DUAL, dualPlan };
})();
if (typeof module !== 'undefined') module.exports = R;
