// Rechenkern: Stromkreis, Batterie, Leiterschleife, Gleichstrommotor, Drehstrom, Käfigläufer, Transformator, Gleichrichter. Ohne Browser prüfbar.
const R = (function () {
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const D = Math.PI / 180, sin = d => Math.sin(d * D), cos = d => Math.cos(d * D);

  /* ---------- Batterie: 12 Bleizellen in Reihe, 24 V, 24 Ah ---------- */
  const B = { cells: 12, ah: 24 };
  // soc 0 … 1, cold: −18 °C statt 20 °C, amp: Strom
  function battery(soc, cold, amp) {
    const cell = 1.95 + 0.17 * soc, e = cell * B.cells, ri = (0.012 + 0.03 * Math.pow(1 - soc, 2)) * (cold ? 2.4 : 1), cap = B.ah * (cold ? 0.55 : 1), u = Math.max(0, e - (amp || 0) * ri);
    return { cell, e, ri, cap, u, sg: 1.12 + 0.16 * soc, left: cap * soc, h: amp > 0 ? cap * soc / amp : Infinity };
  }

  /* ---------- Stromkreis: 24 V, Sicherungsautomat 10 A ---------- */
  const CB = { rate: 10, trip: 1.25, tau: 5 };
  // wire: 'one' | 'ser' | 'par'; r: Widerstand je Lampe (Ω); sw, cb: Schalter und Automat zu; short: Kurzschluss vor den Lampen
  function circuit(o) {
    const V = 24, on = o.sw && o.cb, r = o.r, two = o.wire !== 'one', Rt = o.short ? 0.03 : o.wire === 'ser' ? 2 * r : o.wire === 'par' ? r / 2 : r, i = on ? V / Rt : 0;
    const i1 = o.short ? 0 : o.wire === 'par' ? i / 2 : i, i2 = o.short || !two ? 0 : i1, u1 = i1 * r;
    return { V, R: Rt, i, i1, i2, u1, u2: i2 * r, p1: u1 * i1, p2: i2 * i2 * r, p: V * i };
  }
  // Bimetall: h = Erwärmung (1 = Dauerstrom beim Nennwert); löst bei CB.trip aus
  const cbHeat = (h, i, dt) => { const x = Math.pow(i / CB.rate, 2); return x + (h - x) * Math.exp(-dt / CB.tau); };
  const cbTime = i => { const x = Math.pow(i / CB.rate, 2); return x <= CB.trip ? Infinity : CB.tau * Math.log(x / (x - CB.trip)); };

  /* ---------- Leiterschleife im Feld: θ = 0 heisst Schleife liegt im Feld (grösste Spannung) ---------- */
  const emf = th => cos(th);
  // n Spulen gleichmässig verteilt, Bürsten nehmen immer die Spule mit der grössten Spannung ab
  const comm = (th, n) => { let m = 0; for (let k = 0; k < n; k++) m = Math.max(m, Math.abs(cos(th + k * 180 / n))); return m; };
  const ripple = n => cos(90 / n);                                              // kleinster Wert, grösster = 1
  const G = { v: 28, rpm: 3000 };
  // Gleichstromgenerator: n = Drehzahl / Nenndrehzahl, f = Feld (1 = normal), load 0 … 1
  const dcg = (n, f, load) => { const e = 30 * n * f, i = 60 * load * Math.min(1, e / 30), u = Math.max(0, e - i * 2 / 60); return { e, i, u, torque: f * i / 60 }; };
  const fieldFor = (n, load) => clamp((28 + 2 * load) / (30 * n), 0, 1.6);        // Regler: Feld für 28 V

  /* ---------- Gleichstrommotor, 28 V ---------- */
  const M = { V: 28, Ra: 0.07, K: 28 / 3000 };                                   // K: Volt je rpm bei vollem Feld
  const flux = (kind, i) => kind === 'series' ? 2.2 * i / (i + 48) : 1;          // Reihenschluss: Feld vom Ankerstrom, mit Sättigung (40 A: 1.0)
  const nm = (kind, i) => M.K * 60 / (2 * Math.PI) * flux(kind, i) * i;
  function current(kind, rpm) {                                                  // Strom bei gegebener Drehzahl
    const rs = kind === 'series' ? 0.09 : M.Ra; if (kind !== 'series') return Math.max(0, (M.V - M.K * rpm) / rs);
    let a = 0, b = M.V / rs; for (let k = 0; k < 50; k++) { const i = (a + b) / 2; if (M.K * rpm * flux(kind, i) + i * rs < M.V) a = i; else b = i; } return a;
  }
  function motor(kind, load) {                                                   // Gleichgewicht: Drehmoment = Last (load 1 = 40 A im Nebenschluss)
    const Tl = load * nm('shunt', 40) + 0.03; let a = 0, b = 60000; for (let k = 0; k < 60; k++) { const n = (a + b) / 2; if (nm(kind, current(kind, n)) > Tl) a = n; else b = n; }
    const i = current(kind, a); return { rpm: a, i, T: Tl, e: M.K * a * flux(kind, i), p: M.V * i };
  }

  /* ---------- Drehstromgenerator: 4 Pole, 12,000 rpm, 115/200 V, 400 Hz ---------- */
  const A = { rpm: 12000, poles: 4, v: 115 };
  const freq = (rpm, poles) => rpm * poles / 120;
  const need = (rpm, load) => clamp((115 + 25 * load) / 115 * A.rpm / rpm, 0, 2.4);
  // field: Erregung (1 = 115 V im Leerlauf); gcu: Regler stellt sie selbst
  function acg(rpm, load, gcu, field) { const f = gcu ? need(rpm, load) : field; return { f: freq(rpm, A.poles), field: f, u: Math.max(0, 115 * rpm / A.rpm * f - 25 * load), amp: load * 90000 / 3 / 115 }; }
  const phase = (a, k) => Math.cos((a - 120 * k) * D);                            // k = 0, 1, 2
  const pf = (kva, phi) => ({ kva, kw: kva * cos(phi), kvar: kva * sin(phi), pf: cos(phi) });

  /* ---------- Käfigläufer (Kloss) ---------- */
  const I = { sk: 0.2, Tk: 2.5 };
  const indT = s => 2 * I.Tk / (s / I.sk + I.sk / Math.max(1e-6, s));              // Drehmoment / Nennmoment
  const indI = s => Math.hypot(5.2 * s / Math.hypot(s, I.sk), 0.3);
  function ind(load, ns) { ns = ns || 12000; let a = 0, b = I.sk; for (let k = 0; k < 50; k++) { const s = (a + b) / 2; if (indT(s) < load) a = s; else b = s; } return { s: a, ns, n: ns * (1 - a), i: indI(a), fr: 400 * a }; }

  /* ---------- Transformator: 115 V, 20 Windungen, für 400 Hz gebaut ---------- */
  const X = { v1: 115, n1: 20, f: 400, B: 1.2, sat: 1.9, watt: 230 };
  function trafo(n2, f) {
    if (!f) return { v2: 0, i1: 90, i2: 0, need: 0, B: X.sat, hot: 1, dc: true };
    const nd = X.B * X.f / f, over = clamp((nd - X.sat) / X.sat, 0, 4), v2 = X.v1 * n2 / X.n1 * (over ? X.sat / nd : 1), i2 = X.watt / (X.v1 * n2 / X.n1) * (over ? X.sat / nd : 1);
    return { v2, i2, i1: X.watt / X.v1 * (over ? X.sat / nd : 1) + over * 20, need: nd, B: Math.min(nd, X.sat), hot: clamp(over / 2, 0, 1), dc: false };
  }
  const coreScale = f => Math.pow(X.f / f, 0.25);                                  // Kantenlänge bei gleicher Leistung und gleichem Fluss: Eisen- mal Wickelfläche ~ 1 / f

  /* ---------- Gleichrichter ---------- */
  // Phasenspannung so, dass sechs Dioden im Mittel 28 V geben; einphasig: Scheitel 40 V
  const P3 = 28 * Math.PI / 3 / Math.sqrt(3), P1 = 40;
  function rect(kind, a) {                                                       // a: elektrischer Winkel; top, bot: leitende Diode je Zweig
    if (kind === 'three') { const v = [0, 1, 2].map(k => P3 * phase(a, k)); let t = 0, b = 0; for (let k = 1; k < 3; k++) { if (v[k] > v[t]) t = k; if (v[k] < v[b]) b = k; } return { u: v[t] - v[b], t, b, v }; }
    const v = P1 * phase(a, 0); if (kind === 'half') return { u: Math.max(0, v), t: v > 0 ? 0 : -1, b: -1, v: [v] };
    return { u: Math.abs(v), t: v >= 0 ? 0 : 1, b: v >= 0 ? 1 : 0, v: [v, -v] };
  }
  // mit Kondensator: lädt auf den Scheitel, entlädt sich über die Last. Tabelle über 360°, eingeschwungen
  const TAB = {}; const TC = 700;
  function smoothTab(kind) { if (TAB[kind]) return TAB[kind]; const t = new Float32Array(360); let u = 0; for (let k = 0; k < 1800; k++) { u = Math.max(rect(kind, k % 360).u, u * Math.exp(-1 / TC)); t[k % 360] = u; } return TAB[kind] = t; }
  function dc(kind, a, cap) { const r = rect(kind, a); if (!cap) return Object.assign(r, { uo: r.u, cond: r.u > 0.01 }); const t = smoothTab(kind), x = ((a % 360) + 360) % 360, i = Math.floor(x), uo = lerp(t[i], t[(i + 1) % 360], x - i); return Object.assign(r, { uo, cond: r.u >= uo - 0.12 }); }
  const mean = (kind, cap) => { let s = 0; for (let k = 0; k < 360; k++) s += dc(kind, k, cap).uo; return s / 360; };
  const swing = (kind, cap) => { let a = 1e9, b = 0; for (let k = 0; k < 360; k++) { const u = dc(kind, k, cap).uo; a = Math.min(a, u); b = Math.max(b, u); } return [a, b]; };
  // Wechselrichter: sechs Schalter, sechs Schritte. s[k]: Zweig k oben (1) oder unten (0)
  function inv(a) { const s = [0, 1, 2].map(k => (((a - 120 * k + 90) % 360) + 360) % 360 < 180 ? 1 : 0), m = (s[0] + s[1] + s[2]) / 3; return { s, v: s.map(x => (x - m) * 28), i: [0, 1, 2].map(k => phase(a - 20, k)) }; }
  return { clamp, lerp, smooth, B, battery, CB, circuit, cbHeat, cbTime, emf, comm, ripple, G, dcg, fieldFor, M, flux, nm, current, motor, A, freq, need, acg, phase, pf, I, indT, indI, ind, X, trafo, coreScale, P1, P3, cosd: cos, rect, dc, mean, swing, inv };
})();
if (typeof module !== 'undefined') module.exports = R;
