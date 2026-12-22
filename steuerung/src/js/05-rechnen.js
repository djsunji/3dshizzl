// Rechnungen ohne Bild, auch mit node prüfbar (pruefen.js): Druck am Profil mit Ruder und Hilfsruder (Wirbelverfahren), Scharniermoment
// und Steuerkraft je Bauart, Rollen und Gieren der Cessna 172, Querruderwirkung am weichen Flügel, Flattern mit zwei Freiheitsgraden.
// Alle Zahlen sind gerundete Lehrwerte, keine Daten der Hersteller.
const R = (() => {
  const RAD = Math.PI / 180, KT = 0.514444, G = 9.81;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const q = kt => 0.5 * 1.225 * (kt * KT) ** 2;                        // Staudruck in Pa bei der angezeigten Geschwindigkeit

  /* ---------- Prüfstück im Windkanal: Flosse mit Ruder und Hilfsruder, Tiefe 1,6 m, Breite 1,5 m ---------- */
  const TUN = { c: 1.6, b: 1.5, xh: 0.6, xt: 0.87, tabSpan: 0.66, t: 0.15, visc: 0.62, gear: 1.25, eMax: 25, tMax: 20 };
  const N = 80, dx = 1 / N, XV = [], XC = []; for (let i = 0; i < N; i++) { XV.push((i + 0.25) * dx); XC.push((i + 0.75) * dx); }
  function solve(A, b) {                                               // Gauss mit Pivot; b: Liste rechter Seiten
    const n = A.length, M = A.map((r, i) => r.concat(b.map(v => v[i])));
    for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; const t = M[i]; M[i] = M[p]; M[p] = t;
      for (let k = i + 1; k < n; k++) { const f = M[k][i] / M[i][i]; if (f) for (let j = i; j < M[i].length; j++) M[k][j] -= f * M[i][j]; } }
    return b.map((_, m) => { const x = new Array(n); for (let i = n - 1; i >= 0; i--) { let s = M[i][n + m]; for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j]; x[i] = s / M[i][i]; } return x; });
  }
  // Druckunterschied (Auftrieb nach oben positiv) je Radiant: Anstellwinkel, Ruder ab xL, Hilfsruder ab xt (Hinterkante nach unten positiv)
  const cache = {};
  function basis(back) {
    const k = back.toFixed(3); if (cache[k]) return cache[k];
    const xL = TUN.xh - back, A = XC.map(x => XV.map(v => 1 / (2 * Math.PI * (x - v))));
    const part = a => XC.map(x => clamp((x + dx / 2 - a) / dx, 0, 1));
    const s = solve(A, [XC.map(() => 1), part(xL), part(TUN.xt)]).map(g => g.map(v => 2 * v / dx));
    return (cache[k] = { a: s[0], e: s[1], t: s[2] });
  }
  const mom = (cp, x0, xh) => { let m = 0; for (let i = 0; i < N; i++) if (XV[i] >= x0) m += cp[i] * (XV[i] - xh) * dx; return -m; };
  // Bauarten. back: Anteil der Tiefe vor dem Scharnier; k: Hilfsruder je Grad Ruder (negativ = entgegen)
  const KIND = {
    plain: { n: 'Plain surface' }, horn: { n: 'Horn balance' }, inset: { n: 'Inset hinge' }, internal: { n: 'Internal balance' },
    trim: { n: 'Trim tab', tab: 1 }, balance: { n: 'Balance tab', tab: 1, k: -0.6 }, anti: { n: 'Anti-balance tab', tab: 1, k: 0.6 },
    servo: { n: 'Servo tab', tab: 1 }, spring: { n: 'Spring tab', tab: 1 }, power: { n: 'Powered control' },
  };
  // Momente um das Scharnier in m³ (mal Staudruck = Nm); + drückt die Hinterkante nach unten
  function coef(kind, back) {
    const s = kind === 'inset' ? back : 0.012, B = basis(s), xL = TUN.xh - s, f = TUN.visc * TUN.c * TUN.c * TUN.b, ts = TUN.tabSpan;
    let a = mom(B.a, xL, TUN.xh) * f, e = mom(B.e, xL, TUN.xh) * f, t = mom(B.t, xL, TUN.xh) * f * ts;
    const cpH = B.e.reduce((m, v, i) => m + (Math.abs(XV[i] - TUN.xh) < 0.04 ? v : 0), 0) / XV.filter(x => Math.abs(x - TUN.xh) < 0.04).length;
    if (kind === 'horn') e += 3.0 * 0.17 * 0.33 * TUN.c * 0.24 * TUN.c;                  // Horn vor dem Scharnier: eigene kleine Fläche mit Hebelarm
    if (kind === 'internal') e += cpH * 0.62 * TUN.visc * (0.16 * TUN.c) * TUN.b * (0.08 * TUN.c);   // Druckunterschied am Spalt wirkt auf die Platte
    // Hilfsruder um sein eigenes Scharnier
    const tt = mom(B.t, TUN.xt, TUN.xt) * f * ts, te = mom(B.e, TUN.xt, TUN.xt) * f * ts;
    return { a, e, t, tt, te };
  }
  // Zustand: { kind, kt, e: Ruder in Grad (+ = nach oben), trim: Hilfsruder in Grad (+ = nach unten), back }
  // Ergebnis: { e, tab (+ = nach unten), H Nm (+ = Luft drückt das Ruder zurück nach unten), P N am Knüppel (+ = ziehen) }
  function stick(s) {
    const C = coef(s.kind, s.back || 0), Q = q(s.kt), r = RAD, K = KIND[s.kind]; let e = s.e, tab = 0, H, P;
    // e nach oben heisst Hinterkante oben: δ = −e
    const Hof = (e, tab) => Q * (C.e * -e * r + C.t * tab * r);
    if (s.kind === 'trim') tab = s.trim || 0;
    else if (K.k) tab = -e * K.k;                                      // Ausgleichsruder: nach unten, wenn das Ruder nach oben geht
    if (s.kind === 'servo') {                                          // der Knüppel stellt nur das Hilfsruder, das Ruder schwimmt auf Moment null
      tab = clamp(s.e / TUN.eMax, -1, 1) * TUN.tMax; e = clamp(tab * C.t / C.e, -TUN.eMax, TUN.eMax); H = Hof(e, tab);
      const Ht = Q * (C.tt * tab * r + C.te * -e * r); P = -Ht * TUN.gear * TUN.tMax / TUN.eMax; return { e, tab, H, P, C };
    }
    if (s.kind === 'spring') {                                         // die Feder gibt nach: das Hilfsruder schlägt mit der Kraft aus
      const ks = 26; let H0 = Hof(e, 0); tab = clamp(H0 * TUN.gear / (ks - Q * C.t * r * TUN.gear), -TUN.tMax, TUN.tMax); H = Hof(e, tab); return { e, tab, H, P: H * TUN.gear, C };
    }
    H = Hof(e, tab);
    if (s.kind === 'power') return { e, tab: 0, H, P: e * (1.6 + 5.2 * Q / q(140)), C };   // künstliches Gefühl: Feder und Staudruck
    return { e, tab, H, P: H * TUN.gear, C };
  }
  const trimFor = (e, C) => e * C.e / C.t;                             // Hilfsruder, das die Kraft auf null bringt
  // Druckverteilung für die Pfeile
  function press(kind, back, e, tab) { const B = basis(kind === 'inset' ? back : 0.012); return XV.map((x, i) => (B.e[i] * -e + B.t[i] * tab * TUN.tabSpan) * RAD); }
  /* Strömung: Wirbel auf der ausgeschlagenen Mittellinie, Quellen für die Dicke. Punkte in Profiltiefen, x nach hinten, y nach oben */
  const yt = x => 5 * TUN.t * (0.2969 * Math.sqrt(Math.max(0, x)) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4);
  function camber(x, e, tab) {                                         // Punkt der Mittellinie nach dem Ausschlag; e + = nach oben, tab + = nach unten
    if (x <= TUN.xh) return [x, 0, 0]; const a = e * RAD, c = Math.cos(a), s = Math.sin(a), X = Math.min(x, TUN.xt) - TUN.xh; let p = [TUN.xh + X * c, X * s, a];
    if (x > TUN.xt) { const b = a - tab * RAD, Y = x - TUN.xt; p = [p[0] + Y * Math.cos(b), p[1] + Y * Math.sin(b), b]; } return p;
  }
  function flow(e, tab) {
    const n = 40, h = 1 / n, V = [], C = [], S = []; for (let i = 0; i < n; i++) { V.push(camber((i + 0.25) * h, e, tab)); C.push(camber((i + 0.75) * h, e, tab)); const x = (i + 0.5) * h, p = camber(x, e, tab); S.push([p[0], p[1], 2 * (yt((i + 1) * h) - yt(i * h))]); }
    const A = C.map(c => V.map(v => { const X = c[0] - v[0], Y = c[1] - v[1], d = 2 * Math.PI * (X * X + Y * Y); return -(Y / d) * Math.sin(c[2]) - (X / d) * Math.cos(c[2]); }));   // Wirbel (rechtsdrehend): u = Y, v = −X
    const g = solve(A, [C.map(c => Math.sin(c[2]))])[0], k = 0.85;
    return (x, y) => { let u = 1, w = 0; for (let i = 0; i < n; i++) { let X = x - V[i][0], Y = y - V[i][1], d = 2 * Math.PI * (X * X + Y * Y + 0.0009); u += k * g[i] * Y / d; w -= k * g[i] * X / d; X = x - S[i][0]; Y = y - S[i][1]; d = 2 * Math.PI * (X * X + Y * Y + 0.0009); u += S[i][2] * X / d; w += S[i][2] * Y / d; } return [u, w]; };
  }

  /* ---------- Cessna 172: Rollen und Gieren ---------- */
  const AIL = { equal: { up: 17.5, dn: 17.5, ad: 1 }, diff: { up: 20, dn: 15, ad: 0.62 }, frise: { up: 20, dn: 15, ad: 0.3 } };
  // Nase schwenkt weg vom eingeleiteten Rollen: Grad bei vollem Ausschlag, bei kleiner Geschwindigkeit mehr
  const adverse = (type, a, kt) => -AIL[type].ad * a * 6 * clamp((90 / kt) ** 2, 0.3, 2.4);
  const RUDD = 15;                                                      // Grad Gieren bei vollem Seitenruder
  function c172Step(s, u, dt) {                                        // s: { ph, p, ps, r, th, hd } in Grad; u: { a, e, r, kt, type }
    const v = u.kt / 100, want = adverse(u.type, u.a, u.kt) + u.r * RUDD, w = 1.7 * (0.35 + 0.65 * v);
    s.r += (w * w * (want - s.ps) - 2 * 0.42 * w * s.r) * dt; s.ps += s.r * dt;
    const pt = 38 * v * u.a + 0.9 * s.ps * v + 0.25 * s.r; s.p += (pt - s.p) * Math.min(1, dt / 0.28); s.ph += s.p * dt;
    s.th += (u.e * 22 * clamp(v * v, 0.2, 1.4) - s.th) * Math.min(1, dt / 0.7);
    s.hd += G / (u.kt * KT) * Math.tan(clamp(s.ph, -70, 70) * RAD) / RAD * dt; return s;
  }
  const c172P = (e, trim, kt) => 0.0095 * q(kt) * 28 * (e - trim * 0.45);  // Handkraft in N bei Ruder e und Trimmung (−1 … 1)

  /* ---------- Boeing 747-8: Querruder am weichen Flügel ---------- */
  const JET = { vrOut: 400, vrIn: 860, out: 11, inb: 4.6, sp: 7.5, lockV: 240 };
  const eff = (kt, vr) => 1 - (kt / vr) ** 2;                          // Anteil der Rollwirkung, der übrig bleibt
  const locked = s => s.lock === 'auto' ? s.kt > JET.lockV : s.lock === 'on';
  function roll747(s) {                                                // s: { kt, a, lock, spo, inn } → Grad je Sekunde
    const v = s.kt / 300, L = locked(s), o = L ? 0 : JET.out * v * eff(s.kt, JET.vrOut) * s.a, i = s.inn ? JET.inb * v * eff(s.kt, JET.vrIn) * s.a : 0, p = s.spo ? JET.sp * v * s.a : 0;
    return { p: o + i + p, o, i, s: p, eta: eff(s.kt, JET.vrOut), locked: L, twist: L ? 0 : -5 * (s.kt / JET.vrOut) ** 2 * s.a };   // Verdrehung der Flügelspitze am Flügel, dessen Querruder nach unten geht
  }

  /* ---------- Flattern: zwei Freiheitsgrade ----------
     Y Biegung (nach oben), A Drehung (Nase hoch oder Querruder nach unten).
     Y'' − x A'' + (2 zh wh + Q d) Y' + wh² Y = t Q A ;  r A'' − x Y'' + (ca + dm Q d) A' + e Q d Y' + (r wa² − e Q) A = 0 ;  Q = c V² */
  const FL = {
    wing: { x: 0.05, r: 0.25, wh: 5.4, wa: 12.6, zh: 0.012, ca: 0.05, t: 1, e: 0.2, c: 1.05e-4, d: 5.2, dm: 0.12 },
    ail: { x: 0.2, r: 0.12, wh: 9.5, wa: 1.5, zh: 0.02, ca: 0.012, t: 0.55, e: -0.04, c: 3.1e-3, d: 1.3, dm: 0.35 },
  };
  function wingPar(o) { const p = Object.assign({}, FL.wing); p.wa *= Math.sqrt(o.stiff); p.x = 0.05 + o.cg; return p; }           // stiff: Drehsteifigkeit 0 … 1; cg: Massen weiter hinten (+) oder vorn (−)
  function ailPar(o) { const p = Object.assign({}, FL.ail); p.x = 0.2 * (1 - o.bal) + (o.ice ? 0.1 : 0); p.r += o.ice ? 0.03 : 0; if (o.play) { p.ca *= 0.3; p.wa = 0.2; p.dm *= 0.3; p.x += 0.06; } return p; }   // bal: Massenausgleich 0 … 1
  function mats(p, V) {
    const Q = p.c * V * V, d = p.d / Math.max(V, 20); return { M: [[1, -p.x], [-p.x, p.r]], C: [[2 * p.zh * p.wh + Q * d, 0], [p.e * Q * d, p.ca + p.dm * Q * d]], K: [[p.wh * p.wh, -p.t * Q], [0, p.r * p.wa * p.wa - p.e * Q]] };
  }
  function modes(p, V) {                                               // [{ g: Dämpfungsmass (+ gedämpft), w: Kreisfrequenz }], nach Frequenz sortiert
    const { M, C, K } = mats(p, V), P = (a, b) => [a[0] * b[0], a[0] * b[1] + a[1] * b[0], a[0] * b[2] + a[1] * b[1] + a[2] * b[0], a[1] * b[2] + a[2] * b[1], a[2] * b[2]];
    const e = (i, j) => [M[i][j], C[i][j], K[i][j]], A = P(e(0, 0), e(1, 1)), B = P(e(0, 1), e(1, 0)), c = A.map((v, i) => (v - B[i]) / (A[0] - B[0]));
    let z = [[3, 9], [3, -9], [-4, 14], [-4, -14]];                       // Durand-Kerner
    const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], div = (a, b) => { const n = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / n, (a[1] * b[0] - a[0] * b[1]) / n]; };
    for (let k = 0; k < 120; k++) z = z.map((r, i) => { let f = [1, 0]; for (let j = 1; j < 5; j++) { f = mul(f, r); f[0] += c[j]; } let g = [1, 0]; z.forEach((s, j) => { if (j !== i) g = mul(g, [r[0] - s[0], r[1] - s[1]]); }); const h = div(f, g); return [r[0] - h[0], r[1] - h[1]]; });
    return z.map(r => ({ g: -2 * r[0] / Math.max(1e-6, Math.hypot(r[0], r[1])), w: Math.abs(r[1]), re: r[0] })).sort((a, b) => a.w - b.w);
  }
  const growth = (p, V) => Math.max(...modes(p, V).map(m => m.re));
  function vFlutter(p, max) { for (let V = 30; V <= (max || 800); V += 5) if (modes(p, V).some(m => m.re > 0 && m.w > 0.5)) { let a = V - 5, b = V; for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (modes(p, m).some(k => k.re > 0 && k.w > 0.5)) b = m; else a = m; } return b; } return Infinity; }
  // Zeitschritt mit Begrenzung der Ausschläge (sonst wüchse die Schwingung ohne Ende); s: { y, v, a, w }
  function fStep(s, p, V, dt, lim, kick) {
    const n = Math.max(1, Math.ceil(dt / 0.002)), h = dt / n, { M, C, K } = mats(p, V), D = M[0][0] * M[1][1] - M[0][1] * M[1][0];
    for (let i = 0; i < n; i++) {
      const E = (s.y / lim.y) ** 2 + (s.v / (lim.y * 8)) ** 2 + (s.a / lim.a) ** 2, x = E > 0.6 ? 7 * (E - 0.6) : 0;
      const f0 = (kick || 0) - (C[0][0] + x) * s.v - C[0][1] * s.w - K[0][0] * s.y - K[0][1] * s.a, f1 = -C[1][0] * s.v - (C[1][1] + x * p.r) * s.w - K[1][0] * s.y - K[1][1] * s.a;
      s.v += (M[1][1] * f0 - M[0][1] * f1) / D * h; s.w += (M[0][0] * f1 - M[1][0] * f0) / D * h; s.y += s.v * h; s.a += s.w * h;
    } return s;
  }
  /* Divergenz: statische Verdrehung wächst mit 1 / (1 − q/qD) */
  const DIV = { vd: 420, th0: 1.1 };
  const divTwist = kt => { const u = (kt / DIV.vd) ** 2; return u >= 0.93 ? 14 : Math.min(14, DIV.th0 * u / (1 - u) * 1.0); };
  return { RAD, KT, q, clamp, TUN, KIND, XV, coef, stick, trimFor, press, yt, camber, flow, AIL, adverse, RUDD, c172Step, c172P, JET, eff, locked, roll747, FL, wingPar, ailPar, modes, growth, vFlutter, fStep, DIV, divTwist };
})();
if (typeof module !== 'undefined') module.exports = R;
