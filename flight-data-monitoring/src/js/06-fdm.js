// Flottendaten (auch mit node prüfbar): ein Jahr Anflüge einer erfundenen Airline mit dem A321neo auf die Piste 27. Jeder Flug wird mit
// dem Flugmodell aus stabilised-approach/ gerechnet; flotte.js rechnet beim Bauen alle durch, die Seite rechnet einen gewählten Flug nach.
// Geschichte des Jahres: Ab Mai verlangt die Anflugkontrolle 160 kt bis 4 NM, die Flugzeuge kommen schneller an und setzen später auf.
// Ab Oktober gilt 160 kt nur bis 5 NM. Schwellen und Häufigkeiten sind Lehrwerte.
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MFL = [84, 86, 100, 104, 110, 122, 130, 128, 108, 98, 84, 90], NFL = MFL.reduce((a, b) => a + b, 0);
const M0 = MFL.map((_, i) => MFL.slice(0, i).reduce((a, b) => a + b, 0)).concat([NFL]);
const monOf = i => { let m = 0; while (i >= M0[m + 1]) m++; return m; };
const FNM = [6.5, 6, 5.5, 5, 4.6, 4.2, 3.8, 3.5, 3.2, 2.9, 2.6, 2.3, 2, 1.75, 1.5, 1.25, 1, 0.8, 0.6, 0.4, 0.25, 0.12, 0];   // Messpunkte, dazu der Aufsetzpunkt
const DRIFT = [0, 0, 0, 0, 0.45, 0.75, 1, 1, 1, 0.12, 0, 0];     // wie stark die neue Anflugvorgabe wirkt
/* ---------- Ein Flug aus seiner Nummer ---------- */
function flightOpt(i) {
  let h = Math.imul(i + 11, 2654435761) >>> 0; h = Math.imul(h ^ h >>> 15, 2246822519) >>> 0; h = (h ^ h >>> 13) >>> 0; const r = rng(h % 2147483646 + 1); r(); r();
  const g = () => clampN(Math.sqrt(-2 * Math.log(Math.max(1e-6, r()))) * Math.cos(2 * Math.PI * r()), -2.6, 2.6), m = monOf(i), d = DRIFT[m];
  const hw = Math.round(clampN(7 + 5 * g(), -8, 22)), f = clampN(4.45 + 0.28 * g() - 0.75 * d, 3.25, 5.2), dots = () => 0.24 * g(), hk = [6.5, 4.6, 3, 1.8, 0.9].map(n => [n, dots() * 38 * n]), zk = [6.5, 4.4, 2.8, 1.6, 0.8].map(n => [n, 0.17 * g() * 0.0525 * (n * NMK + 2.9) / 2.9]);
  hk.push([0.3, 0]); zk.push([0.25, 0.0015 * g()]);
  const o = { hw, v0: Math.round(168 + 5 * g()), cf: [[9, 3], [f + 0.5, 4], [f, 5]], gear: f + 1.15, hOff: hk, zOff: zk, vOff: [[9, 0], [f, 5 * d], [3, 6 * d + 2.2 * g()], [1.4, 5.5 * d + 1.7 * g()], [0.2, 4.2 * d + 1.6 * g()]], flk: clampN(1 + 0.2 * g() - 0.13 * d, 0.55, 1.7), dec: 2.2, chk: 6 };
  // Wenige Anflüge laufen aus dem Ruder: zu schnell, Sturzflug am Ende, Schub vergessen, neben der Achse, späte Klappen, harte Landung
  const q = r(), x = r(), rush = 0.012 + 0.016 * d; let kind = 'norm';
  const T_ = [['rush', rush], ['sink', 0.009], ['slow', 0.004], ['offs', 0.01], ['late', 0.007 + 0.006 * d], ['firm', 0.008]]; let a = 0; for (const [k, p] of T_) { a += p; if (q < a) { kind = k; break; } }
  if (kind === 'rush') { const y = 0.24 + 0.62 * x; Object.assign(o, { hw: Math.round(-4 + 5 * y), h0: 200 + 480 * y, v0: Math.round(182 + 24 * y), nm: 6.6, cf: [[9, 1], [5.9 - 0.6 * y, 3], [4.1 - 0.7 * y, 4], [3.45 - 0.75 * y, 5]], gear: 5.9, vsMax: 1450 + 300 * y, hOff: null, vOff: [[9, 0], [3, 4 + 8 * y], [0.2, 3 + 6 * y]], flk: 0.9 - 0.2 * y }); }
  else if (kind === 'sink') { const y = x * x; Object.assign(o, { hOff: [[9, 0], [4.6, 0], [3.2, 45 + 40 * y], [2.2, 110 + 95 * y], [1.8, 130 + 120 * y], [1.2, 0]], vsMax: 1800 }); }
  else if (kind === 'slow') Object.assign(o, { fix: [2.1, 0.39 + 0.05 * x, 1.2], hw: 6, vOff: [[9, 0], [2.4, 10], [1.4, 3]] });
  else if (kind === 'offs') Object.assign(o, { zOff: [[9, 0], [5, 0], [3.6, (0.1 + 0.1 * x) * (i % 2 ? 1 : -1)], [2.2, (0.1 + 0.1 * x) * (i % 2 ? 1 : -1)], [1.2, 0], [0, 0]] });
  else if (kind === 'late') { const c = 2.05 + 0.75 * x; Object.assign(o, { cf: [[9, 2], [c + 1.3, 3], [c + 0.35, 4], [c, 5]], gear: c + 1.5 }); }
  else if (kind === 'firm') Object.assign(o, { flk: 1.8 + 0.95 * x });
  o.kind = kind; return o;
}
/* ---------- Ereignisse ---------- */
// lim: Schwellen der drei Stufen, rev: zu klein statt zu gross, u: Einheit, st: Schritt des Reglers, rg: Regler von … bis (Stufe 1)
const EVT = [
  { k: 'spd', n: 'Approach speed high', s: 'Speed', u: ' kt', d: 'above VAPP, below 1,000 ft', lim: [15, 20, 28], rg: [4, 40], st: 1, pre: '+' },
  { k: 'vs', n: 'High rate of descent', s: 'Sink rate', u: ' ft/min', d: 'below 1,000 ft', lim: [1100, 1200, 1500], rg: [750, 1600], st: 25 },
  { k: 'path', n: 'Glide slope deviation', s: 'Glide slope', u: ' dot', d: '1,000 to 200 ft', lim: [1, 1.5, 2], rg: [0.3, 2.2], st: 0.1 },
  { k: 'loc', n: 'Localizer deviation', s: 'Localizer', u: ' dot', d: '1,000 to 100 ft', lim: [1, 1.5, 2], rg: [0.3, 2.2], st: 0.1 },
  { k: 'flap', n: 'Late landing flaps', s: 'Flaps', u: ' ft', d: 'height when FULL is reached', lim: [1000, 800, 600], rg: [500, 1500], st: 50, rev: true },
  { k: 'thr', n: 'Low thrust', s: 'Thrust', u: ' % N1', d: 'below 500 ft, for 5 s', lim: [46, 42, 38], rg: [35, 56], st: 1, rev: true },
  { k: 'td', n: 'Long landing', s: 'Touchdown', u: ' m', d: 'touchdown behind the threshold', lim: [750, 900, 1050], rg: [450, 1100], st: 25 },
  { k: 'g', n: 'Hard landing', s: 'Landing', u: ' g', d: 'peak at touchdown', lim: [1.6, 1.8, 2.1], rg: [1.2, 2.2], st: 0.05 }];
const EI = {}; EVT.forEach((e, i) => { EI[e.k] = i; });
const gOfFpm = f => 1 + 0.0021 * f;                                      // Lehrwert: Spitze der senkrechten Beschleunigung
// Messwerte einer Aufzeichnung. gl: Fehler in den Daten { t (dot…), k: 'spike' | 'freeze' | 'bend', t0 }
const RAWV = { spd: r => r.kt, vs: r => -r.vs, path: r => gsDots(r), loc: r => locDots(r), n1: r => r.n1 * 100 };
function recorded(F, r, k, gl) {
  if (!gl || gl.p !== k) return RAWV[k](r);
  const t = r.t - gl.t0;
  if (gl.k === 'spike') return RAWV[k](r) + (Math.abs(t) < 0.45 ? gl.a : Math.abs(t - 7) < 0.25 ? gl.a * 0.7 : 0);
  if (gl.k === 'freeze') return t >= 0 && t < (gl.d || 26) ? RAWV[k](at(F, gl.t0)) : RAWV[k](r);
  if (gl.k === 'bend') return RAWV[k](r) + (t > 0 && t < 6 ? gl.a * Math.sin(t / 6 * Math.PI * 3) : 0);
  return RAWV[k](r);
}
// Grösster Wert, der mindestens dur Sekunden gehalten wird (gleitendes Minimum)
function held(F, k, hi, lo, dur, f, gl) {
  const n = Math.max(1, Math.round(dur / RDT)), W_ = F.S.filter(r => { const a = r.ft - THR_FT; return a <= hi && a >= lo && (r.ph === 'app'); }), v = W_.map(r => f(recorded(F, r, k, gl))); let best = -1e9;
  for (let i = 0; i + n <= v.length; i++) { let m = 1e9; for (let j = i; j < i + n; j++) if (v[j] < m) m = v[j]; if (m > best) best = m; } return best;
}
function peaks(F, gl, dur) {
  const D_ = dur === undefined ? 3 : dur, L = landing(F), fu = F.S.find(r => r.conf > 4.98);
  return [held(F, 'spd', 1000, 50, D_, v => v - VAPP, gl), held(F, 'vs', 1000, 50, D_, v => v, gl), held(F, 'path', 1000, 200, D_, Math.abs, gl), held(F, 'loc', 1000, 100, D_, Math.abs, gl), fu ? fu.ft - THR_FT : 0, -held(F, 'n1', 500, 60, 5, v => -v, gl), L ? L.td : 0, L ? gOfFpm(L.fpm) : 1];
}
const lvl = (e, v, sh) => { let n = 0; for (const l of e.lim) if (e.rev ? v < l + (sh || 0) : v > l + (sh || 0)) n++; return n; };
/* ---------- Auswertung ---------- */
const pctl = (a, p) => { const s = [...a].sort((x, y) => x - y), u = (s.length - 1) * p, i = Math.floor(u); return s[i] + ((s[i + 1] ?? s[i]) - s[i]) * (u - i); };
