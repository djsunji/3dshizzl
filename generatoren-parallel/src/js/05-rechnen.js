// Rechenkern: Synchronisieren, Einschwingen, Lastverteilung, Netz der 747, Netz eines Zweistrahlers, Gleichstromgeneratoren. Ohne Browser prüfbar.
const R = (function () {
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const D = Math.PI / 180, wrap = d => ((d + 180) % 360 + 360) % 360 - 180;

  /* ---------- Nennwerte: 90 kVA, 115/200 V, 400 Hz ---------- */
  const N = { kva: 90, pf: 0.8, v: 115, f: 400, amp: 90000 / 345, x: 0.2 };          // x: Reaktanz je Generator im ersten Augenblick (Lehrwert, Anteil)
  const LIM = { df: 2, dv: 5, dph: 10, good: 0.6, trip: 1.5 };                       // Grenzen des Synchronisierers und Bewertung (Lehrwerte)

  // Spannung zwischen den Kontakten je Phase, als Anteil von 115 V. phi: Vorsprung des neuen Generators (°), seq: 1 richtig, -1 zwei Phasen vertauscht
  function gap(v2, phi, seq) {
    return [0, 1, 2].map(k => { const a = -120 * k * D, b = (phi - 120 * k * (seq < 0 ? -1 : 1)) * D, u = v2 / N.v; return Math.hypot(Math.cos(a) - u * Math.cos(b), Math.sin(a) - u * Math.sin(b)); });
  }
  // Synchronlampen: gerade geschaltet (alle dunkel = bereit) oder B und C gekreuzt (A dunkel, B und C gleich hell = bereit)
  function lamps(v2, phi, seq, cross) { return [0, 1, 2].map(k => { const j = cross && k ? 3 - k : k, a = -120 * k * D, b = (phi - 120 * j * (seq < 0 ? -1 : 1)) * D, u = v2 / N.v; return Math.hypot(Math.cos(a) - u * Math.cos(b), Math.sin(a) - u * Math.sin(b)) / 2; }); }
  // Ausgleichsstrom beim Schliessen: Vielfaches des Nennstroms. Zwei gleiche Generatoren, beide Reaktanzen in Reihe
  function closing(v2, phi, seq) {
    const g = gap(v2, phi, seq), i = Math.max(...g) / (2 * N.x), kind = i <= LIM.good ? 'good' : i <= LIM.trip ? 'jolt' : 'bang';
    return { gap: g, i, amp: i * N.amp, torque: Math.abs(Math.sin(phi * D)) * v2 / N.v / (2 * N.x), kind };
  }
  const checks = s => ({ seq: s.seq > 0, v: Math.abs(s.v2 - N.v) <= LIM.dv, f: Math.abs(s.f2 - N.f) <= LIM.df, ph: Math.abs(wrap(s.phi)) <= LIM.dph });
  const ready = s => { const c = checks(s); return c.seq && c.v && c.f && c.ph; };
  // Schwingung nach dem Schliessen. o: { phi (°), w (°/s) }, echte Zeit dt. Eigenfrequenz rund 23 Hz (Trägheit ist ein Lehrwert)
  const WN = 145, ZE = 0.16;
  function swing(o, dt) { const n = Math.max(1, Math.ceil(dt / 0.0004)), h = dt / n; for (let k = 0; k < n; k++) { const a = -WN * WN * Math.sin(o.phi * D) / D - 2 * ZE * WN * o.w; o.w += a * h; o.phi += o.w * h; } return o; }

  /* ---------- Lastverteilung zweier Generatoren am selben Netz ---------- */
  const KF = 4 / 72, KV = 14 / 90;                                                   // Hz je kW, V je kvar (Lehrwerte)
  // o: { kw, kvar, tf: [Hz, Hz] Vorgabe der Antriebe, tv: [V, V] Vorgabe der Spannungsregler, on: [bool, bool], drive: [bool, bool], x: [V, V] Fehler im Regler }
  function share(o) {
    const x = o.x || [0, 0], dr = o.drive || [true, true], on = o.on, n = on.filter(Boolean).length, P = [0, 0], Q = [0, 0]; let f = 0, v = 0;
    if (!n) return { P, Q, S: [0, 0], f: 0, v: 0, over: [false, false], n };
    const mot = [0, 1].map(i => on[i] && !dr[i]), lose = 6, act = [0, 1].filter(i => on[i] && dr[i]);          // 6 kW: Reibung und Verluste des mitgeschleppten Generators
    if (!act.length) return { P, Q, S: [0, 0], f: 0, v: 0, over: [false, false], n: 0 };
    const need = o.kw + mot.filter(Boolean).length * lose, mf = act.reduce((a, i) => a + o.tf[i], 0) / act.length; [0, 1].forEach(i => { if (mot[i]) P[i] = -lose; }); act.forEach(i => { P[i] = need / act.length + (o.tf[i] - mf) / KF; });
    const L = [0, 1].filter(i => on[i]), e = i => o.tv[i] + x[i], mv = L.reduce((a, i) => a + e(i), 0) / L.length; L.forEach(i => { Q[i] = o.kvar / L.length + (e(i) - mv) / KV; });
    f = N.f + mf; v = N.v + mv; const S = [0, 1].map(i => Math.hypot(P[i], Q[i])); return { P, Q, S, f, v, over: S.map(s => s > N.kva + 0.01), n };
  }
  // Polradwinkel: wie weit der Läufer dem Feld im Netz vorausläuft (Lehrwert: 30° bei 90 kW)
  const angle = p => Math.asin(clamp(p / 90 * 0.5, -1, 1)) / D;

  /* ---------- Inseln: was über geschlossene Schütze verbunden ist ---------- */
  function islands(nodes, links) { const p = {}; nodes.forEach(n => { p[n] = n; }); const f = n => p[n] === n ? n : (p[n] = f(p[n])); links.forEach(([a, b, on]) => { if (on) p[f(a)] = f(b); }); return n => f(n); }
  const SHED = [40, 25, 15];                                                          // kW je Schiene: alles, ohne Küchen, ohne Küchen und Komfort
  /* ---------- Boeing 747-400: vier Generatoren, geteilte Synchronschiene ---------- */
  // o: { gen: [4 bool], short: [4 bool], iso: [4 bool] BTB von Hand oder durch Schutz offen, ssb: bool, land: bool, apu: [2 bool] }
  function b747(o) {
    const g = [0, 1, 2, 3].map(i => !!(o.gen[i] && !o.short[i])), any = g.some(Boolean), apu = [0, 1].map(i => !!(o.apu && o.apu[i] && !any)), K = {}, src = ['g1', 'g2', 'g3', 'g4', 'a1', 'a2'];
    for (let i = 0; i < 4; i++) { K['gcb' + (i + 1)] = g[i]; K['btb' + (i + 1)] = !(o.short[i] || o.iso[i] || (o.land && i < 3 && g[i])); }
    K.apb1 = apu[0]; K.apb2 = apu[1]; K.ssb = apu[0] && apu[1] ? false : o.ssb !== false;
    const side = i => i < 2 ? 'sl' : 'sr', links = []; for (let i = 0; i < 4; i++) { links.push(['g' + (i + 1), 'b' + (i + 1), K['gcb' + (i + 1)]], ['b' + (i + 1), side(i), K['btb' + (i + 1)]]); } links.push(['a1', 'sl', K.apb1], ['a2', 'sr', K.apb2], ['sl', 'sr', K.ssb]);
    return solve(['g1', 'g2', 'g3', 'g4', 'a1', 'a2', 'b1', 'b2', 'b3', 'b4', 'sl', 'sr'], links, src, ['b1', 'b2', 'b3', 'b4'], K, { g1: g[0], g2: g[1], g3: g[2], g4: g[3], a1: apu[0], a2: apu[1] }, o.short.map((s, i) => s ? 'b' + (i + 1) : null).filter(Boolean));
  }
  function solve(nodes, links, src, buses, K, live, dead) {
    const f = islands(nodes, links), I = {}; for (const n of nodes) { const r = f(n); (I[r] = I[r] || { src: [], bus: [] }); if (src.includes(n) && live[n]) I[r].src.push(n); if (buses.includes(n)) I[r].bus.push(n); }
    const P = {}, load = {}, at = {}; let shed = 0; for (const r in I) { const q = I[r], b = q.bus.filter(x => !dead.includes(x)); let k = 0; if (q.src.length) while (k < 2 && b.length * SHED[k] / q.src.length > N.kva * N.pf + 0.01) k++; if (q.src.length && b.length) shed = Math.max(shed, k); q.shed = k; q.src.forEach(s => { P[s] = b.length * SHED[k] / q.src.length; }); q.bus.forEach(x => { load[x] = q.src.length && !dead.includes(x) ? SHED[k] : 0; }); }
    for (const n of nodes) { const q = I[f(n)]; at[n] = dead.includes(n) || !q.src.length ? [] : q.src; } return { K, at, P, load, shed, groups: Object.values(I).filter(q => q.src.length && q.bus.length).length };
  }
  /* ---------- Zweistrahler mit getrennten Schienen ---------- */
  // o: { gen: [bool, bool], apu, x: null | 'over' | 'break' (Augenblick der Übergabe von Schiene 1 an Generator 1) }
  function twin(o) {
    const g = o.gen.map(Boolean), a = !!o.apu, K = { gcb1: g[0], gcb2: g[1], apb: false, btb1: false, btb2: false };
    if (o.x === 'over') { K.apb = K.btb1 = K.btb2 = true; K.gcb1 = true; K.gcb2 = false; } else if (o.x === 'break') { K.apb = K.btb2 = true; K.gcb1 = K.gcb2 = false; }
    else if (!(g[0] && g[1])) { if (a) { K.apb = true; K.btb1 = !g[0]; K.btb2 = !g[1]; } else if (g[0] || g[1]) K.btb1 = K.btb2 = true; }
    return solve(['g1', 'g2', 'a', 'b1', 'b2', 't'], [['g1', 'b1', K.gcb1], ['g2', 'b2', K.gcb2], ['a', 't', K.apb], ['b1', 't', K.btb1], ['b2', 't', K.btb2]], ['g1', 'g2', 'a'], ['b1', 'b2'], K, { g1: K.gcb1, g2: K.gcb2, a: K.apb }, []);
  }

  /* ---------- Zwei Gleichstromgeneratoren an einer 28-V-Schiene ---------- */
  const RI = 0.02;
  // v: [V, V] Vorgabe der Regler, il: Last (A), eq: Ausgleichsleitung, cut: Rückstromrelais
  function dc(o) {
    const m = (o.v[0] + o.v[1]) / 2, v = o.eq ? o.v.map(x => m + (x - m) * 0.08) : o.v, u = m - o.il * RI / 2, i = v.map(x => (x - u) / RI), rev = i.findIndex(x => x < -0.01);
    if (rev >= 0 && o.cut) { const k = 1 - rev, r = [0, 0]; r[k] = o.il; return { u: v[k] - o.il * RI, i: r, off: rev, v }; } return { u, i, off: -1, v };
  }
  return { clamp, lerp, smooth, wrap, N, LIM, gap, lamps, closing, checks, ready, swing, WN, share, angle, KF, KV, islands, SHED, b747, twin, dc };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = R;
