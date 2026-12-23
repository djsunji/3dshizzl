// Rechenkern Teil 2 (auch mit node prüfbar): was der Boden mit dem ganzen Flugzeug macht. Der Flügel wird in 05-rechnen.js (aus winglets/) mit seinem Spiegelbild
// unter der Piste gelöst; daraus kommen je Flugzeug und Höhe: Anteil des induzierten Widerstands kd, Auftriebsanstieg ka und Abwind am Leitwerk td.
// Damit fliegt ein Massenpunkt in der Längsebene Landung und Start, wahlweise ohne Bodeneffekt zum Vergleich. Beiwerte und Schub sind Lehrwerte.
// SI innen, Winkel in Grad, h = Höhe der Haupträder über der Piste in m, x = Weg ab der Schwelle in m.
const GE = (() => {
  const RR = typeof R !== 'undefined' ? R : require('../../../winglets/src/js/05-rechnen.js');
  const PI = Math.PI, D = PI / 180, KT = 0.514444, G = 9.81, RHO = 1.225, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  /* ---------- Diamond DA42: Tiefdecker mit T-Leitwerk; Stationen aus da42/src/js/10-zelle.js (WS), Bezug x = 0, y = 1.0 ---------- */
  if (!RR.AC.da42) {
    const W = [[0, -0.35, 1.75, -0.025], [0.62, -0.30, 1.713, -0.015], [2.2, 0.045, 1.263, 0.10], [6.45, 0.22, 0.897, 0.47], [6.71, 0.235, 0.6, 0.50]], main = [], n = 32;
    for (let i = 0; i <= n; i++) { const s = 6.71 * Math.sin(i / n * PI / 2); let j = 1; while (j < W.length - 1 && W[j][0] < s) j++; const a = W[j - 1], b = W[j], u = clamp((s - a[0]) / (b[0] - a[0]), 0, 1); main.push({ s, le: lerp(a[1], b[1], u), c: lerp(a[2], b[2], u), z: lerp(a[3], b[3], u), tw: 0 }); }
    RR.AC.da42 = { id: 'da42', n: 'Diamond DA42', s: 'DA42', S: 16.29, b: 13.42, m: 1700, mMin: 1400, mMax: 1900, cd0: 0.028, kt: [65, 160], v: 90, kf: 0.86, ref: [0, 0], chains: [main] };
  }
  /* ---------- Die drei Flugzeuge ---------- */
  // fl: Bezugspunkt über den Rädern, xw: Räder hinter dem Bezugspunkt, tail: Leitwerk [hinter, über dem Bezugspunkt], zw: mittlere Flügelhöhe über dem Bezugspunkt
  // conf: a0 Nullauftriebswinkel, as Abreisswinkel in freier Luft, cd0; cla: Auftriebsanstieg je rad
  const AC = {
    c172: { n: 'Cessna 172', wing: 'High wing', m: 1111, cla: 4.6, e: 0.76, tail: [5.6, -0.7], th0: 0, conf: { full: { a0: -8, as: 15, cd0: 0.075 }, to: { a0: -4.4, as: 16, cd0: 0.043 } }, vref: 61, mL: 1043, vr: 53, vy: 72, flare: 4.2, hold: 0.4, T: V => 2500 - 15 * V, idle: 0, thMax: 13, br: 2.2, xLand: 1000 },
    da42: { n: 'Diamond DA42', wing: 'Low wing, T-tail', m: 1700, cla: 5.0, e: 0.8, tail: [5.4, 1.42], th0: 0, conf: { full: { a0: -7, as: 14, cd0: 0.092 }, to: { a0: -3.5, as: 15, cd0: 0.05 } }, vref: 78, mL: 1700, vr: 70, vy: 85, flare: 4.2, hold: 0.35, T: V => 5200 - 34 * V, idle: 0, thMax: 11, br: 2.4, xLand: 1200 },
    a321: { n: 'Airbus A321neo', wing: 'Low wing', m: 85000, cla: 5.7, e: 0.8, tail: [20.5, 3], th0: 0, conf: { full: { a0: -12.2, as: 13.5, cd0: 0.103 }, to: { a0: -8, as: 14.5, cd0: 0.062 } }, vref: 135, mL: 71000, vr: 143, vy: 160, flare: 10, hold: 0.45, T: V => 270000 - 700 * V, idle: 14000, thMax: 9.5, br: 2.6, xLand: 2400 },
  };
  const SET = { c172: { fl: 1.77, xw: -0.82, zw: 0.09 }, da42: { fl: 1, xw: -0.28, zw: 0.21 }, a321: { fl: 3.82, xw: -1.47, zw: -0.6 } };   // an den Modellen des Repos gemessen, im Browser neu gesetzt (setGeo)
  const setGeo = (id, o) => { Object.assign(SET[id], o); TB[id] = null; };
  /* ---------- Tafel über der Höhe ---------- */
  const TB = {}, KA = 1.16;                                              // KA: Grenze für den Auftriebsgewinn sehr nahe am Boden (Lehrwert)
  const HB = [0.05, 0.075, 0.1, 0.125, 0.15, 0.18, 0.215, 0.25, 0.3, 0.37, 0.45, 0.55, 0.7, 0.9, 1.15, 1.5, 2.2, 3.2];
  function table(id) {
    if (TB[id]) return TB[id]; const a = RR.AC[id], w = RR.wingOf(a), g = SET[id], f = RR.solve(w), r1 = f.at(1), tail = (s, r) => { let v = 0; for (const u of [0.05, 0.12, 0.2]) v += RR.downAt(s, r, [AC[id].tail[0], u * w.h, AC[id].tail[1]]); return v / 3 / D; }, td1 = tail(f, r1), L = [];
    for (const q of HB) { const hg = q * a.b - g.zw, s = RR.solve(w, hg), r = s.at(1), k = s.cla / f.cla - 1; L.push({ q, kd: Math.min(1, r.cdi / r1.cdi), ka: 1 + k / (1 + Math.max(0, k) / (KA - 1)), td: clamp(tail(s, r), 0, td1) }); }
    return TB[id] = { L, w, f, r1, td1, cdi1: r1.cdi, b: a.b, S: a.S };
  }
  const hWing = (id, h) => h + SET[id].fl + SET[id].zw, hb = (id, h) => hWing(id, h) / RR.AC[id].b;
  function eff(id, h) { const t = table(id), q = hb(id, h), L = t.L; if (q >= 3.2) return { kd: 1, ka: 1, td: t.td1 }; if (q <= L[0].q) return L[0]; let i = 1; while (L[i].q < q) i++; const a = L[i - 1], b = L[i], u = (q - a.q) / (b.q - a.q); return { kd: lerp(a.kd, b.kd, u), ka: lerp(a.ka, b.ka, u), td: lerp(a.td, b.td, u) }; }
  const NO = id => ({ kd: 1, ka: 1, td: table(id).td1 });

  /* ---------- Kräfte ---------- */
  // Abreisswinkel sinkt am Boden: bis 2.5° (Lehrwert)
  const stallA = (c, e) => c.as - 3.4 * (1 - e.kd) * smooth(1 - e.kd, 0.02, 0.4) - (e.ka - 1) * 6;
  function cl(A, c, al, e) { const as = stallA(c, e), k = A.cla * D * e.ka, m = k * (as - c.a0); return al <= as ? k * (al - c.a0) : Math.max(m * 0.62, m - (al - as) * 0.09 * m / 1.6); }
  // Ablösung kurz vor dem Abreissen kostet zusätzlich Widerstand (Lehrwert)
  const cdv = (al, as, a0) => 0.055 * Math.pow(smooth((al - a0) / (as - a0), 0.72, 1.02), 1.6);
  const kI = id => { const a = RR.AC[id]; return a.S / (PI * a.b * a.b * AC[id].e); };
  // Widerstand im Geradeausflug bei IAS kt; e: Bodeneffekt (eff oder NO)
  function drag(id, conf, m, kt, e) { const a = RR.AC[id], c = AC[id].conf[conf], q = 0.5 * RHO * (kt * KT) ** 2, C = m * G / (q * a.S), di = q * a.S * C * C * kI(id) * e.kd, al = C / (AC[id].cla * D * e.ka) + c.a0, dp = q * a.S * (c.cd0 + cdv(al, stallA(c, e), c.a0)); return { di, dp, d: di + dp, C, al }; }
  const thrust = (id, V, sg) => Math.max(0, AC[id].T(V)) * (id === 'a321' ? sg : (sg - 0.12) / 0.88);
  const stallKt = (id, conf, m, e) => { const a = RR.AC[id], c = AC[id].conf[conf], C = cl(AC[id], c, stallA(c, e), e); return Math.sqrt(m * G / (0.5 * RHO * a.S * C)) / KT; };
  const vmd = (id, conf, m, e) => { let b = 0, v = 0; for (let k = 30; k < 300; k += 0.5) { const d = drag(id, conf, m, k, e).d; if (!v || d < v) { v = d; b = k; } } return b; };
  // Anzeige: höherer Druck an der statischen Öffnung nahe am Boden (Lehrwert, 4 % des Staudrucks bei vollem Effekt)
  const iasErr = (kt, e) => kt * (Math.sqrt(1 - 0.04 * smooth(1 - e.kd, 0, 0.45)) - 1), altErr = (kt, e) => -0.04 * smooth(1 - e.kd, 0, 0.45) * 0.5 * RHO * (kt * KT) ** 2 / (RHO * G) / 0.3048;

  /* ---------- Bewegung ---------- */
  // o: { id, conf, m, ge: 1|0, sg: Luftdichte / 1.225, soft: weiche Piste, kt, h, x, gam }
  function plane(o) { const s = Object.assign({ ge: 1, sg: 1, soft: 0, h: 0, x: 0, gam: 0, th: 0, lev: 0, t: 0, brk: 0, spo: 0 }, o); s.A = AC[s.id]; s.W = RR.AC[s.id]; s.c = s.A.conf[s.conf]; s.V = s.kt * KT / Math.sqrt(s.sg); s.air = s.h > 0.001; s.thr = s.lev; s.ev = []; s.td = null; s.qr = 0; s.hmax = s.h; s.e = s.ge ? eff(s.id, s.h) : NO(s.id); s.al = s.th - s.gam; s.n = 1; return s; }
  const ev = (s, k, o) => { if (!s.ev.some(e => e.k === k)) s.ev.push(Object.assign({ k, t: s.t, x: s.x, kt: s.kt, h: s.h }, o)); };
  // c: { lev 0…1, th: Vorgabe Nicklage (Skript) oder stick −1…1 (ziehen +), qmax °/s, brk }
  function step(s, c, dt) {
    const A = s.A, m = s.m, W = m * G, S = s.W.S, rho = RHO * s.sg, e0 = s.e; s.thr += clamp((c.lev === undefined ? s.thr : c.lev) - s.thr, -dt * 1.2, dt * (s.id === 'a321' ? 0.35 : 1.2)); const e = s.e = s.ge ? eff(s.id, Math.max(0, s.h)) : NO(s.id), q = 0.5 * rho * s.V * s.V;
    // Nicken: Hand = Drehrate, dazu die Änderung des Moments durch den Abwind am Leitwerk
    const C0 = cl(A, s.c, s.th - s.gam, e), tq = s.air && c.th === undefined ? -(e0.td - e.td) * C0 * 0.4 : 0; s.mom = -(NO(s.id).td - e.td) * C0;   // mom: Grad weniger Abwind (negativ = Nase will hinunter)
    let r = c.th !== undefined ? clamp((c.th - s.th) * 3, -(c.qmax || 5), c.qmax || 5) : (c.stick || 0) * 5.5 * clamp(s.V / (A.vr * KT), 0.3, 1.1); s.qr += (r - s.qr) * Math.min(1, dt * 7); s.th += s.qr * dt + tq; if (c.th === undefined && s.air) s.th += (s.gam - s.gam0 || 0) * 0; s.th = clamp(s.th, s.air ? -8 : 0, s.air ? 20 : A.thMax);
    const al = s.th - s.gam, C = cl(A, s.c, al, e) * (1 - 0.75 * s.spo), L = q * S * C, Ci = cl(A, s.c, al, e), st = al > stallA(s.c, e), Dg = q * S * (s.c.cd0 + cdv(al, stallA(s.c, e), s.c.a0) + kI(s.id) * Ci * Ci * e.kd + (st ? 0.03 + 0.01 * (al - stallA(s.c, e)) : 0) + 0.06 * s.spo), T = A.idle + (thrust(s.id, s.V, s.sg) - A.idle) * s.thr, g = s.gam * D; s.al = al; s.stall = st && s.air; s.C = C;
    s.di = q * S * kI(s.id) * Ci * Ci * e.kd; s.dr = Dg; s.T = T; s.L = L; s.as = stallA(s.c, e);
    if (s.air) {
      s.V += (T * Math.cos(al * D) - Dg - W * Math.sin(g)) / m * dt; s.gam += (L + T * Math.sin(al * D) - W * Math.cos(g)) / (m * Math.max(5, s.V)) / D * dt; s.gam = clamp(s.gam, -40, 30); s.h += s.V * Math.sin(g) * dt; s.x += s.V * Math.cos(g) * dt; s.n = L / W;
      if (st) ev(s, 'stall', { al }); s.hmax = Math.max(s.hmax, s.h);
      if (s.h <= 0) { const vs = -s.V * Math.sin(s.gam * D) / 0.3048 * 60; s.h = 0; s.air = false; const d = { t: s.t, x: s.x, kt: s.kt, fpm: vs, th: s.th }; if (!s.td) s.td = d; s.last = d; if (s.lift && s.hmax > 0.25) s.back = d; ev(s, s.lift ? (s.back ? 'back' : 'skip') : 'td', d); s.gam = 0; }
    } else {
      const N = Math.max(0, W - L - T * Math.sin(s.th * D)), mu = s.soft ? 0.085 : 0.03; s.V = Math.max(0, s.V + (T - Dg - N * mu - Math.min(N * 0.4, (c.brk || 0) * A.br * m) * (s.V > 0.3 ? 1 : 0)) / m * dt); s.x += s.V * dt; s.n = L / W; s.gam = 0;
      if (L + T * Math.sin(s.th * D) > W * 1.015 && s.spo < 0.1) { s.air = true; s.h = 0.004; s.gam = 0.12; s.lift = s.lift || { t: s.t, x: s.x, kt: s.kt, th: s.th }; ev(s, 'lift', {}); }
    }
    s.t += dt; s.kt = s.V * Math.sqrt(s.sg) / KT; s.vs = s.V * Math.sin(s.gam * D) / 0.3048 * 60; return s;
  }
  // Nicklage, die eine Steigrate vy (m/s) einregelt
  function hold(s, vy, amax) { const v = s.V * Math.sin(s.gam * D), n = clamp(1 + (vy - v) * 0.32, 0.6, 1.35), q = 0.5 * RHO * s.sg * s.V * s.V, k = s.A.cla * D * s.e.ka, a = n * s.m * G / (q * s.W.S) / k + s.c.a0; s.aReq = a; return Math.min(a, amax === undefined ? stallA(s.c, s.e) - 0.7 : amax) + s.gam; }

  /* ---------- Landung nach Skript ---------- */
  // o: { id, dv: kt über VREF, ge, push: das Flugzeug hinunterdrücken, h0 }
  function landPilot(s, o) {
    const A = s.A, P = s.P || (s.P = {}), v = s.V * Math.sin(s.gam * D), H = Math.max(0, s.h), vt = (A.vref - (s.id === 'a321' ? 5 : 9)) * KT;
    if (!s.td) {
      if (!P.fl && s.h < A.flare) { P.fl = 1; ev(s, 'flare', {}); } if (!P.fl) return { th: hold(s, -s.V * Math.tan(3 * D)), lev: clamp(s.thr + ((A.vref + (o.dv || 0)) * KT - s.V) * 0.03, 0, 1), qmax: 4 };
      if (!P.ho && s.h < A.hold + 0.35) { P.ho = 1; ev(s, 'float', {}); } let vy = P.ho ? clamp((A.hold - H) * 0.9, -0.3, 0.3) : -(0.12 + (A.vref * KT * Math.tan(3 * D) - 0.12) * Math.pow(clamp((H - A.hold) / (A.flare - A.hold), 0, 1), 0.75));
      if (o.push && P.ho) { P.pu = P.pu || s.t; if (s.t > P.pu + 0.8) vy = -1.5; } else if (s.V < vt) { P.dn = 1; } if (P.dn) vy = Math.min(vy, -0.5); return { th: hold(s, vy), lev: 0, qmax: 5 };
    }
    s.spo += ((s.id === 'a321' ? 1 : 0) - s.spo) * 0.02; return { th: Math.max(0, s.td.th - (s.t - s.td.t) * 1.6), lev: 0, qmax: 3, brk: s.t > s.td.t + 1.6 ? 0.55 : 0 };
  }
  function land(o) { o = Object.assign({ id: 'c172', dv: 0, ge: 1, h0: 15 }, o); const A = AC[o.id], s = plane({ id: o.id, conf: 'full', m: A.mL, ge: o.ge, kt: A.vref + o.dv, h: o.h0, x: 0, gam: -3, lev: 0.25 }); s.thr = clamp((drag(o.id, 'full', s.m, s.kt, NO(o.id)).d - s.m * G * Math.sin(3 * D) - A.idle) / (thrust(o.id, s.V, 1) - A.idle), 0, 1); s.th = hold(s, -s.V * Math.sin(3 * D)); return run(s, o, landPilot, s => s.td && s.V < 1); }

  /* ---------- Start nach Skript ---------- */
  // how: 'normal' | 'early' (zu früh abheben und gleich steigen) | 'soft' (früh abheben, tief beschleunigen); hot: heiss und hoch
  function toPilot(s, o) {
    const A = s.A, P = s.P || (s.P = {}), k = o.how, vr = k === 'normal' ? A.vr : k === 'early' ? A.vr * 0.8 : A.vr * 0.8, amax = s.as === undefined ? 12 : stallA(s.c, s.e) - 0.8;
    if (!P.go) { if (k !== 'normal' && s.kt > vr * 0.6) { P.pre = 1; } if (s.kt >= vr) { P.go = s.t; ev(s, 'rot', {}); } return { th: P.pre && k === 'soft' ? 5 : 0, lev: 1, qmax: 3 }; }
    if (!s.lift) return { th: Math.min(A.thMax, k === 'normal' ? 9 : 13), lev: 1, qmax: 4 };
    if (k === 'soft' && !P.up) { if (s.kt >= A.vy * 0.87) { P.up = s.t; ev(s, 'climb', {}); } return { th: hold(s, clamp((1.0 - s.h) * 0.8, -0.35, 0.5), amax), lev: 1, qmax: 5 }; }
    if (k === 'early') { if (s.back) return { th: 3, lev: 1, qmax: 3 }; return { th: Math.min(stallA(s.c, s.e) - 0.4 + Math.max(-2.5, s.gam), 15.5), lev: 1, qmax: 4 }; }   // zieht die Nase hoch und hält sie dort
    const vt = A.vy * (k === 'soft' ? 0.89 : 1) * KT / Math.sqrt(s.sg); return { th: Math.min(hold(s, clamp((s.V - vt) * 0.9 + 2.6 * (s.id === 'a321' ? 3 : 1), 0.2, 12), amax), 16), lev: 1, qmax: 3 };
  }
  const RW = o => o.id === 'a321' ? 2800 : o.hot ? 1800 : 1000, TREE = 13;   // Pistenlänge; Bäume 13 m hoch, 70 m hinter dem Ende
  const HOT = 0.75;                                                      // rund 9,500 ft Dichtehöhe
  function takeoff(o) { o = Object.assign({ id: 'c172', how: 'normal', ge: 1, hot: 0 }, o); const s = plane({ id: o.id, conf: 'to', m: AC[o.id].m, ge: o.ge, kt: o.kt0 || (o.id === 'a321' ? 90 : 20), h: 0, x: 0, sg: o.hot ? HOT : 1, soft: o.soft ? 1 : 0, lev: 1 }); return run(s, o, toPilot, s => { const L = RW(o); if (s.x > L + 70 && s.h < TREE) ev(s, 'trees', {}); return s.h > (s.id === 'a321' ? 60 : 32) || s.x > L + 70; }); }

  const snap = s => ({ t: s.t, x: s.x, h: Math.max(0, s.h), th: s.th, gam: s.gam, al: s.al, kt: s.kt, vs: s.vs || 0, thr: s.thr, kd: s.e.kd, td: s.e.td * (s.C || 0), td0: NO(s.id).td * (s.C || 0), di: s.di || 0, dr: s.dr || 0, T: s.T || 0, C: s.C || 0, as: s.as || 15, st: s.stall ? 1 : 0, spo: s.spo, air: s.air ? 1 : 0, mom: s.mom || 0, n: s.n });
  function run(s, o, pilot, end) { const tr = [], dt = 0.01; let n = 0; while (s.t < 120) { const c = pilot(s, o); if (n) { if (n % 5 === 1) tr.push(snap(s)); } step(s, c, dt); n++; if (!isFinite(s.V + s.h) || end(s)) break; } tr.push(snap(s)); return { o, tr, ev: s.ev, e: k => s.ev.find(q => q.k === k), T: s.t, td: s.td, last: s.last, lift: s.lift, s }; }
  function at(tr, t) { let a = 0, b = tr.length - 1; if (t <= tr[0].t) return Object.assign({}, tr[0]); if (t >= tr[b].t) return Object.assign({}, tr[b]); while (b - a > 1) { const m = (a + b) >> 1; if (tr[m].t <= t) a = m; else b = m; } const p = tr[a], q = tr[b], u = (t - p.t) / (q.t - p.t || 1), r = {}; for (const k in p) r[k] = lerp(p[k], q[k], u); return r; }
  // Weg von der Schwelle bis zu einer Höhe (m)
  const reach = (r, h) => { const p = r.tr.find(q => q.h >= h && (r.lift ? q.t > r.lift.t : true)); return p ? p.x : null; };
  return { AC, SET, setGeo, KT, HOT, RW, TREE, G, table, eff, NO, hb, hWing, cl, stallA, stallKt, drag, vmd, thrust, iasErr, altErr, plane, step, hold, landPilot, land, toPilot, takeoff, snap, at, reach, kI, ev, R: RR };
})();
if (typeof module !== 'undefined') module.exports = GE;
