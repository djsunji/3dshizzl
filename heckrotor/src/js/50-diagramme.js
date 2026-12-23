// Diagramme (Leinwand): Anteile am Heck über der Fahrt, Leistung der drei Geräte, Klang der Blätter, nötiger Schub über der Leistung, Pedal und Drehrate im Lauf.
// Grundgerüst (chartBase, lineP, dot, txt, lese) aus rotorgrenzen/src/js/50-diagramme.js, von build.js eingesetzt.
const CH_H = { anteil: 0.66, power: 0.64, klang: 0.6, schub: 0.62, lauf: 0.6 };
const CB = () => isDark() ? { a: '#4c8df5', r: '#f0596c', g: '#2fbf68', o: '#ff8a2a', y: '#ffc02e', v: '#a78bfa' } : { a: '#1d6fe0', r: '#d6243c', g: '#148a42', o: '#e05a00', y: '#d99700', v: '#7c3aed' };
const LAUF = []; let laufT = 0;
function laufStep() { if (S.t < laufT) LAUF.length = 0; if (S.t - laufT > 0.09 || S.t < laufT) { laufT = S.t; LAUF.push([S.t, S.st.r / DEG, S.st.ped * 100]); if (LAUF.length > 400) LAUF.shift(); } }
let SOUND = null;
const CHARTS = {
  anteil(c) {
    const k = chartBase(c, [0, 120, 20], [0, 100, 20], 'Airspeed, kt', 'Share of the anti-torque force, %'), q = CB(), H = H_(), P = [...Array(41)].map((_, i) => { const t = trimm(S.k, massNow(), i * 3 * KTM, 0, rhoNow()); return [i * 3, t.sf * 100, t.ss * 100]; });
    const fl = (lo, hi, f, a) => flaeche(k, [...P.map((p, i) => [p[0], lo(p)]), ...P.slice().reverse().map(p => [p[0], hi(p)])], f, a); fl(() => 0, p => p[1], q.g, 0.55); if (H.kind === 'notar') fl(p => p[1], p => p[1] + p[2], q.o, 0.6); fl(p => p[1] + p[2], () => 100, q.y, 0.55); lineP(k, P.map(p => [p[0], p[1]]), q.g, 2.4); if (H.kind === 'notar') lineP(k, P.map(p => [p[0], p[1] + p[2]]), q.o, 2.4);
    txt(k, { open: 'Tail rotor', fen: 'Fenestron', notar: 'Nozzle' }[H.kind], 50, 90, 'center'); if (H.kind === 'notar') txt(k, 'Slots', 6, 28, 'left'); txt(k, H.kind === 'notar' ? 'Stabilisers' : 'Fin', 104, 8, 'center'); jetzt(k, clamp(S.st.V / KTM, 0, 120));
    lese(k, c, v => { const t = trimm(S.k, massNow(), v * KTM, 0, rhoNow()), L = [Math.round(v) + ' kt', { open: 'Tail rotor ', fen: 'Fenestron ', notar: 'Nozzle ' }[H.kind] + Math.round(t.sd * 100) + '%']; if (H.kind === 'notar') L.push('Slots ' + Math.round(t.ss * 100) + '%'); L.push('Fin ' + Math.round(t.sf * 100) + '%'); return L; });
  },
  power(c) {
    const k = chartBase(c, [0, 120, 20], [0, 12, 2], 'Airspeed, kt', 'Tail power, % of the total power'), q = CB(), f = (t, v) => { const r = trimm(t, TYP[t].m, v * KTM, 0, RHO0); return r.Pt / r.Ptot * 100; }; const L = [['r44', q.y, 'Tail rotor (R44)', 14, 12], ['h145', q.r, 'Fenestron (H145)', 70, -12], ['md520', q.o, 'NOTAR (MD 520N)', 78, -11]]; L.forEach(([t, a, n, x, dy]) => { lineP(k, [...Array(41)].map((_, i) => [i * 3, f(t, i * 3)]), a, t === S.k ? 3.4 : 2); txt(k, n, x, f(t, x), 'center', [0, dy]); }); dot(k, clamp(S.st.V / KTM, 0, 120), f(S.k === 'h125' ? 'r44' : S.k, clamp(S.st.V / KTM, 0, 120)), TH.ink, 5);
    lese(k, c, v => [Math.round(v) + ' kt', ...L.map(([t, , n]) => n.split(' (')[0] + ' ' + f(t, v).toFixed(1) + '%')]);
  },
  klang(c) {
    const m = S.k === 'h145' ? (S.even ? 'even' : 'uneven') : S.k, H = H_(), W = m === 'uneven' ? UNGLEICH : GLEICH(H.nb), fw = H.rpmT / 60, X = 1600, k = chartBase(c, [0, X, 400], [0, 1, 0.5], 'Frequency, Hz', 'Loudness of each tone (relative)'), q = CB(), g = k.g; for (let i = 1; i * fw <= X; i++) { const a = harm(W, i); if (a < 0.03) continue; g.fillStyle = a > 0.9 ? q.r : q.a; const x = k.x(i * fw), y = k.y(a); g.fillRect(x - 2.2, y, 4.4, k.y(0) - y); }
    const f1 = H.nb * fw; if (m !== 'uneven') txt(k, Math.round(f1) + ' Hz: one strong tone', f1 + 30, 0.93, 'left'); else txt(k, 'Many weaker tones', 700, 0.93, 'left');
  },
  schub(c) {
    const H = H_(), q = CB(), W = massNow(), Pm = H.Pmax / 1000 * 1000, om = H.rpm * PI / 30, mx = Math.ceil(H.Pmax * 1000 / om / H.lt / 200) * 200, st = mx > 1500 ? 1000 : 200, k = chartBase(c, [0, 100, 20], [0, Math.ceil(mx / st) * st, st], 'Main rotor power, %', 'Thrust needed at the tail, N'); lineP(k, [[0, 0], [100, H.Pmax * 1000 / om / H.lt]], q.a, 2.8); const p = S.st.Pmr / H.Pmax / 10; dot(k, clamp(p, 0, 100), clamp(S.st.need, 0, k.Y[1]), q.a, 5.5); dot(k, clamp(p, 0, 100), clamp(S.st.T + S.st.fin, 0, k.Y[1]), q.y, 4.5); txt(k, 'Needed', 62, 0.62 * H.Pmax * 1000 / om / H.lt, 'right', [-8, -8]);
    lese(k, c, v => [Math.round(v) + '% power', fmt(v * 10 * H.Pmax / om / H.lt) + ' N needed']);
  },
  lauf(c) {
    const q = CB(), t1 = Math.max(10, S.t), t0 = Math.max(0, t1 - 24), k = chartBase(c, [t0, t1, t1 - t0 > 12 ? 5 : 2], [-150, 150, 50], 'Time, s', 'Yaw rate °/s · pedal %'); lineP(k, LAUF.map(p => [p[0], p[2] * H_().dir * -1]), q.y, 2.2); lineP(k, LAUF.map(p => [p[0], clamp(p[1], -150, 150)]), q.a, 2.8); txt(k, 'Right', t0 + 0.1, 138, 'left'); txt(k, 'Left', t0 + 0.1, -138, 'left'); jetzt(k, S.t); const l = LAUF[LAUF.length - 1]; if (l) { txt(k, 'Yaw rate', l[0], clamp(l[1], -130, 130), 'right', [-6, -11]); txt(k, 'Pedal', l[0], -l[2] * H_().dir, 'right', [-6, 12]); }
  },
};
/* ---------- Klang der Blätter (nur auf Knopfdruck) ---------- */
let AC = null, tonQ = null;
function ton(m) {
  if (tonQ) { try { tonQ.g.gain.setTargetAtTime(0, AC.currentTime, 0.04); tonQ.s.stop(AC.currentTime + 0.25); } catch (e) {} tonQ = null; } S.ton = m; if (!m || m === 'off') { S.ton = null; return; }
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { S.ton = null; return; }
  const sr = AC.sampleRate, H = TYP[m === 'even' || m === 'uneven' ? 'h145' : m], fw = H.rpmT / 60, n = Math.round(sr / fw) * Math.round(fw), per = n / Math.round(fw), b = AC.createBuffer(1, n, sr), d = b.getChannelData(0), W = m === 'uneven' ? UNGLEICH : GLEICH(H.nb), R = rnd(99); let lp = 0, mx = 0;
  if (m === 'md520') { for (let i = 0; i < n; i++) { lp += (R() * 2 - 1 - lp) * 0.16; d[i] = lp * Math.min(1, i / 600, (n - i) / 600); } } else { const w = m === 'r44' ? 0.035 : 0.011; for (let i = 0; i < n; i++) { const a = (i % per) / per; let v = 0; for (const x of W) { let q = a - x / 360; q -= Math.round(q); q /= w; v += -q * Math.exp(-q * q); } d[i] = v; } }
  for (let i = 0; i < n; i++) mx = Math.max(mx, Math.abs(d[i])); for (let i = 0; i < n; i++) d[i] /= mx || 1; const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(m === 'md520' ? 0.10 : m === 'r44' ? 0.42 : 0.16, AC.currentTime, 0.05); s.connect(g); g.connect(AC.destination); s.start(); tonQ = { s, g };
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { ton(null); dirty = true; } });
