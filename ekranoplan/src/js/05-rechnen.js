// Rechenkern (auch mit node prüfbar): Auftrieb, induzierter Widerstand und Druckmittelpunkt des Lun über dem Wasser.
// Flügel mit Endplatten und Höhenleitwerk als Netz von Hufeisenwirbeln; das Wasser steckt in den gespiegelten Wirbeln darunter.
// Achsen im Rechennetz: x nach hinten (Bug = 0), s nach rechts, z nach oben (Kiel = 0). Alles in Metern; Zirkulation geteilt durch die Geschwindigkeit.
const R = (() => {
  const PI = Math.PI, D = PI / 180, G = 9.81, RHO = 1.225, KT = 0.514444, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, sst = (a, b, v) => { const u = clamp((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  // Masse nach Old Machine Press und Wikipedia; Lage der Flächen aus Fotos geschätzt
  const LUN = { len: 73.8, b: 44, S: 550, H: 19.2, m: 380000, mE: 286000, T: 8 * 127400, c: 12.5, vC: 125, vMax: 550 / 3.6, xLE: [30.2, 33.4], xTE: [44.6, 44.0], zW: 3.6, inc: 4.5, plate: 3.2, tail: { b: 27.5, xLE: [62.4, 70.6], c: [9.4, 4.2], z: 16.6 }, cg: 36.0 };
  const cAt = t => lerp(LUN.xTE[0], LUN.xTE[1], t) - lerp(LUN.xLE[0], LUN.xLE[1], t);

  /* ---------- Netz ---------- */
  const NC = 6, NS = 9, NT = 6, FLAPX = 0.75;
  // o: { al Anstellwinkel des Rumpfs (Grad), fl Klappen (Grad), tail 0|1, de Höhenruder (Grad, + = Nase hoch), plate 0|1, ref Drehpunkt }
  function net(o) {
    const P = [], al = (o.al || 0) * D, ca = Math.cos(al), sa = Math.sin(al), x0 = LUN.cg, z0 = 0;
    const rot = (x, s, z) => [x0 + (x - x0) * ca + (z - z0) * sa, s, z0 - (x - x0) * sa + (z - z0) * ca];
    // Skelettlinie: Einstellwinkel, leichte Wölbung, Klappe ab 75 % der Tiefe
    const wz = (u, c) => LUN.zW + (0.35 - u) * c * Math.tan(LUN.inc * D) + 4 * 0.02 * u * (1 - u) * c - Math.max(0, u - FLAPX) * c * Math.tan((o.fl || 0) * D);
    const add = (f, u, t, kind, j, i) => { const q = (a, b) => f(u[0] + (u[1] - u[0]) * a, t[0] + (t[1] - t[0]) * b), A = q(0.25, 0), B = q(0.25, 1), C = q(0.75, 0.5), a = q(0, 0), b = q(1, 1), c = q(1, 0), d = q(0, 1), v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [d[0] - c[0], d[1] - c[1], d[2] - c[2]]; let n = [v[1] * w[2] - v[2] * w[1], v[2] * w[0] - v[0] * w[2], v[0] * w[1] - v[1] * w[0]]; const L = Math.hypot(...n), ar = L / 2; n = n.map(k => k / L); P.push({ A, B, C, n, ar, kind, j, i, te: [q(1, 0), q(1, 1)] }); };
    const wing = (u, t) => { const c = cAt(t), xl = lerp(LUN.xLE[0], LUN.xLE[1], t); return rot(xl + u * c, t * LUN.b / 2, wz(u, c)); };
    const T = [...Array(NS + 1)].map((_, i) => Math.sin(i / NS * PI / 2)), U = [...Array(NC + 1)].map((_, i) => i < NC - 1 ? FLAPX * i / (NC - 2) : [0, 0.875, 1][i - NC + 2] || FLAPX); U[NC - 2] = FLAPX; U[NC - 1] = 0.875; U[NC] = 1;
    for (let j = 0; j < NS; j++) for (let i = 0; i < NC; i++) add(wing, [U[i], U[i + 1]], [T[j], T[j + 1]], 'w', j, i);
    if (o.plate !== 0) { const pl = (u, t) => { const c = cAt(1), z = wz(u, c); return rot(LUN.xLE[1] + u * c, LUN.b / 2, lerp(z, LUN.zW - LUN.plate, t)); }; for (let j = 0; j < 2; j++) for (let i = 0; i < NC; i++) add(pl, [U[i], U[i + 1]], [j / 2, (j + 1) / 2], 'p', j, i); }
    if (o.tail !== 0) { const q = LUN.tail, tl = (u, t) => { const c = lerp(q.c[0], q.c[1], t), k = -((o.de || 0) + (o.it === undefined ? TRIM.it : o.it)) * D; return rot(lerp(q.xLE[0], q.xLE[1], t) + u * c, t * q.b / 2, q.z + (u - 0.4) * c * Math.tan(-k)); }; for (let j = 0; j < NT; j++) for (let i = 0; i < 2; i++) add(tl, [i / 2, (i + 1) / 2], [j / NT, (j + 1) / NT], 't', j, i); }
    return P;
  }
  const TRIM = { it: 0 };

  /* ---------- Wirbel ---------- */
  // Geschwindigkeit durch einen Hufeisenwirbel A → B der Stärke g mit Schenkeln nach +x, samt Spiegelbild links und unter dem Wasser
  const EPS = 0.02;
  function shoe(X, Y, Z, A, B, g, w, o) {
    for (let k = 0; k < (w === null ? 2 : 4); k++) {
      const my = k & 1, mz = k & 2, sy = my ? -1 : 1, az = mz ? 2 * w - A[2] : A[2], bz = mz ? 2 * w - B[2] : B[2], gg = g * (my ? -1 : 1) * (mz ? -1 : 1), ay = sy * A[1], by = sy * B[1];
      const r1x = X - A[0], r1y = Y - ay, r1z = Z - az, r2x = X - B[0], r2y = Y - by, r2z = Z - bz, l1 = Math.sqrt(r1x * r1x + r1y * r1y + r1z * r1z) + 1e-9, l2 = Math.sqrt(r2x * r2x + r2y * r2y + r2z * r2z) + 1e-9;
      const cx = r1y * r2z - r1z * r2y, cy = r1z * r2x - r1x * r2z, cz = r1x * r2y - r1y * r2x, c2 = cx * cx + cy * cy + cz * cz, dx = B[0] - A[0], dy = by - ay, dz = bz - az;
      const kk = gg / (4 * PI) * (dx * (r1x / l1 - r2x / l2) + dy * (r1y / l1 - r2y / l2) + dz * (r1z / l1 - r2z / l2)) / (c2 + EPS * EPS * (dx * dx + dy * dy + dz * dz)); o[0] += kk * cx; o[1] += kk * cy; o[2] += kk * cz;
      const d1 = r1y * r1y + r1z * r1z + EPS, q1 = -gg / (4 * PI) * (1 + r1x / l1) / d1; o[1] -= q1 * r1z; o[2] += q1 * r1y;
      const d2 = r2y * r2y + r2z * r2z + EPS, q2 = gg / (4 * PI) * (1 + r2x / l2) / d2; o[1] -= q2 * r2z; o[2] += q2 * r2y;
    }
  }
  function lgs(A, b) { const n = b.length; for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k; [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]]; for (let k = i + 1; k < n; k++) { const f = A[k][i] / A[i][i]; if (f) { for (let j = i; j < n; j++) A[k][j] -= f * A[i][j]; b[k] -= f * b[i]; } } } for (let i = n - 1; i >= 0; i--) { for (let k = i + 1; k < n; k++) b[i] -= A[i][k] * b[k]; b[i] /= A[i][i]; } return b; }
  // h: Höhe des Kiels über dem Wasser (m) oder null für freie Luft
  function solve(o) {
    const P = net(o), n = P.length, w = o.h === null || o.h === undefined || o.h > 400 ? null : -o.h, A = [], b = [], t = [0, 0, 0];
    for (let i = 0; i < n; i++) { const p = P[i], r = new Array(n); for (let j = 0; j < n; j++) { t[0] = t[1] = t[2] = 0; shoe(p.C[0], p.C[1], p.C[2], P[j].A, P[j].B, 1, w, t); r[j] = t[0] * p.n[0] + t[1] * p.n[1] + t[2] * p.n[2]; } A.push(r); b.push(-p.n[0]); }
    const g = lgs(A, b), q = { P, g, w, h: o.h, o }; let L = 0, Lt = 0, Mw = 0, Mt = 0;
    // Kräfte nach Kutta-Joukowski am gebundenen Faden: dF = 2 Γ (v × l), bezogen auf den Staudruck
    q.cp = new Array(n);
    for (let i = 0; i < n; i++) {
      const p = P[i], m = [(p.A[0] + p.B[0]) / 2, (p.A[1] + p.B[1]) / 2, (p.A[2] + p.B[2]) / 2], v = [1, 0, 0]; t[0] = t[1] = t[2] = 0; for (let j = 0; j < n; j++) shoe(m[0], m[1], m[2], P[j].A, P[j].B, g[j], w, t); v[0] += t[0]; v[1] += t[1]; v[2] += t[2];
      const l = [p.B[0] - p.A[0], p.B[1] - p.A[1], p.B[2] - p.A[2]], f = [v[1] * l[2] - v[2] * l[1], v[2] * l[0] - v[0] * l[2], v[0] * l[1] - v[1] * l[0]].map(k => 2 * g[i] * k); q.cp[i] = (f[0] * p.n[0] + f[1] * p.n[1] + f[2] * p.n[2]) / p.ar;
      const Fz = 2 * f[2], My = -(m[0] - LUN.cg) * Fz; if (p.kind === 't') { Lt += Fz; Mt += My; } else { L += Fz; Mw += My; }
    }
    // Induzierter Widerstand in der Ebene weit hinter dem Fahrzeug
    let Di = 0; const S = new Map(); P.forEach((p, i) => { const k = p.kind + p.j; if (!S.has(k)) S.set(k, { a: p.te[0], b: p.te[1], g: 0 }); const s = S.get(k); s.g += g[i]; s.a = p.te[0]; s.b = p.te[1]; }); const Q = [...S.values()];
    for (const s of Q) { const y = (s.a[1] + s.b[1]) / 2, z = (s.a[2] + s.b[2]) / 2, dy = s.b[1] - s.a[1], dz = s.b[2] - s.a[2]; let vy = 0, vz = 0; const f = (yy, zz, gg) => { const ry = y - yy, rz = z - zz, r2 = ry * ry + rz * rz; if (r2 < 1e-9) return; const k = gg / (2 * PI * r2); vy -= k * rz; vz += k * ry; }; for (const r of Q) for (const [e, k] of [[r.a, -r.g], [r.b, r.g]]) { f(e[1], e[2], k); f(-e[1], e[2], -k); if (w !== null) { f(e[1], 2 * w - e[2], -k); f(-e[1], 2 * w - e[2], k); } } Di -= 2 * s.g * (vz * dy - vy * dz); }
    q.CLw = L / LUN.S; q.CLt = Lt / LUN.S; q.CL = q.CLw + q.CLt; q.CMw = Mw / (LUN.S * LUN.c); q.CMt = Mt / (LUN.S * LUN.c); q.CM = q.CMw + q.CMt; q.CDi = Di / LUN.S; return q;
  }

  /* ---------- Tabelle: Beiwerte über Höhe, Anstellwinkel und Klappen (einmal gerechnet, dann interpoliert) ---------- */
  const HS = [0, 0.5, 1, 1.75, 2.75, 4, 6, 9, 14, 22, 36, 60, 100, 200], AS = [-6, -3, 0, 3, 6, 9, 12], FS = [0, 20];
  const mkTab = () => FS.map(fl => HS.map(h => AS.map(al => { const q = solve({ h: h >= 200 ? null : h, al, fl }); return [q.CLw, q.CLt, q.CMw, q.CMt, q.CDi].map(v => Math.round(v * 1e4) / 1e4); })));
  let TAB = null; const tab = () => TAB || (TAB = mkTab());
  const ETA = { L: -0.0232, M: 0.0584 };                                 // Leitwerk: Änderung je Grad Höhenruder (+ = Nase hoch), aus dem Netz
  const slot = (A, v) => { v = clamp(v, A[0], A[A.length - 1]); let i = 0; while (i < A.length - 2 && v > A[i + 1]) i++; return [i, (v - A[i]) / (A[i + 1] - A[i])]; };
  // Beiwerte an Höhe h (Kiel, m), Anstellwinkel al (Grad), Klappen fl (0 … 1 = 20°); tail 0 nimmt das Leitwerk weg
  const _o = [0, 0, 0, 0, 0];
  function co(h, al, fl, tail) {
    const T = tab(), [i, u] = slot(HS, h), [j, v] = slot(AS, al), r = _o; r.fill(0); fl = clamp(fl || 0, 0, 1);
    for (const [f, wf] of [[0, 1 - fl], [1, fl]]) { if (!wf) continue; for (const [a, wa] of [[i, 1 - u], [i + 1, u]]) for (const [b, wb] of [[j, 1 - v], [j + 1, v]]) { const q = T[f][a][b], w = wf * wa * wb; for (let k = 0; k < 5; k++) r[k] += w * q[k]; } }
    const st = sst(14.5, 22, al + LUN.inc + 2 * fl), k = 1 - 0.45 * st;     // Abreissen: Lehrwert
    return { CLw: r[0] * k, CLt: tail === 0 ? 0 : r[1], CMw: r[2] - 0.12 * st, CMt: tail === 0 ? 0 : r[3], CDi: r[4] + 0.25 * st, CL: r[0] * k + (tail === 0 ? 0 : r[1]), CM: r[2] - 0.12 * st + (tail === 0 ? 0 : r[3]), st };
  }
  const CD0 = 0.024, CDF = 0.035;                                         // Reibung und Form, Klappen: Lehrwerte
  const Q = V => 0.5 * RHO * V * V, W0 = LUN.m * G;
  // Mitte der Höhe (wo die zusätzliche Kraft bei anderer Höhe angreift) und Mitte des Anstellwinkels (bei anderem Anstellwinkel), in m hinter dem Bug
  function foci(h, al, fl, tail) {
    const a = Object.assign({}, co(h, al - 1, fl, tail)), b = Object.assign({}, co(h, al + 1, fl, tail)), dh = Math.max(0.35, h * 0.12), c = Object.assign({}, co(Math.max(0, h - dh), al, fl, tail)), d = Object.assign({}, co(h + dh, al, fl, tail)), m = co(h, al, fl, tail);
    const xa = LUN.cg - (b.CM - a.CM) / (b.CL - a.CL) * LUN.c, dL = d.CL - c.CL, xh = Math.abs(dL) < 1e-4 ? null : LUN.cg - (d.CM - c.CM) / dL * LUN.c;
    return { xa, xh, cp: LUN.cg - m.CMw / m.CLw * LUN.c, ok: xh !== null && xh < xa && LUN.cg < xa };
  }
  // Stetiger Geradeausflug: Anstellwinkel und Höhenruder für Auftrieb = Gewicht (Last n) und Moment null
  function trim(h, V, o) {
    o = o || {}; const W = (o.m || LUN.m) * G * (o.n || 1), fl = o.fl || 0, tail = o.tail, q = Q(V) * LUN.S; let al = 2, de = 0, c;
    for (let i = 0; i < 40; i++) { c = co(h, al, fl, tail); de = tail === 0 ? 0 : -c.CM / ETA.M; const L = c.CL + ETA.L * de, L2 = co(h, al + 0.2, fl, tail), g = Math.max(0.03, (L2.CL - ETA.L * L2.CM / ETA.M * (tail === 0 ? 0 : 1) - (c = co(h, al, fl, tail)).CL + ETA.L * c.CM / ETA.M * (tail === 0 ? 0 : 1)) / 0.2); const d = (W / q - L) / g; al = clamp(al + clamp(d, -2, 2), -6, 12); if (Math.abs(d) < 1e-4) break; }
    c = co(h, al, fl, tail); const CL = c.CL + ETA.L * de, CD = CD0 + CDF * fl + c.CDi; return { al, de, CL, CD, CDi: c.CDi, LD: CL / CD, D: q * CD, ok: Math.abs(CL * q / W - 1) < 0.01, c };
  }

  /* ---------- Wasser, Schub und Luftkissen aus den Triebwerken (Lehrwerte) ---------- */
  const RW = 1025, AW = 247;
  const swell = (X, Z, t, hs) => hs ? hs * (0.29 * Math.sin(TAU * (X + 0.25 * Z) / 74 - 0.913 * t) + 0.17 * Math.sin(TAU * (0.9 * X - 0.43 * Z) / 47 - 1.145 * t)) : 0, TAU = 2 * PI;
  function water(d, V) {                                                  // d: Tiefgang des Kiels (m) → Auftrieb im Wasser, Widerstand
    if (d <= 0) return [0, 0]; const v = Math.max(0, V), B = RW * G * AW * d * d / (d + 0.9) * (1 - 0.55 * sst(15, 45, v)), Y = 1.5 * RW * v * v * Math.min(d, 1.2), F = B + Y, r = 0.012 * v / 10 + 0.225 * Math.exp(-Math.pow((v - 21) / 9, 2)) + 0.07 * sst(18, 45, v); return [F, F * r];
  }
  // Schub bei Geschwindigkeit V; blow: Düsen nach unten unter den Flügel. Kissen: Auftrieb aus dem Strahl, solange der Spalt klein und die Klappe unten ist
  const thrust = (lev, V) => LUN.T * lev * (1 - 0.0016 * V);
  const cushion = (T, V, h, fl) => T * 2.35 * clamp(fl, 0, 1) * (1 - sst(20, 95, V) * 0.85) / (1 + Math.pow(Math.max(0, h) / 2.2, 2));

  /* ---------- Bewegung ---------- */
  // y: Höhe des Kiels, vy, th Längslage, q Drehrate, V Fahrt über Grund (Windstille), X Weg, Z seitlich, psi Kurs, phi Querlage; lev Schubhebel, fl Klappen, bl Düsen unten, de Höhenruder, ski Hydroski
  const IY = LUN.m * 17 * 17, LT = 31;
  function derive(s, c) {
    const V = Math.max(0.5, s.V), ga = Math.atan2(s.vy - (c.gust || 0), V), al = (s.th - ga * sst(1, 12, V)) / D, hw = s.y - (c.sea || 0), a = co(Math.max(0, hw), al, s.fl, c.tail), qS = Q(V) * LUN.S * (1 + 0 * ga), cphi = Math.cos(s.phi || 0);
    const T = thrust(s.lev, V), Pk = s.bl > 0.02 ? cushion(T, V, hw, s.fl) * s.bl : 0, dt = clamp(s.q * LT / V / D, -9, 9), damp = c.tail === 0 ? 0.12 : 1;
    const de = c.tail === 0 ? 0 : s.de, CL = a.CL + ETA.L * (de - dt * 0.6 * damp), CM = a.CM + (c.cm0 || 0) + ETA.M * (de - dt * damp), dr = -hw - (s.y > 0 ? 0 : 0), wa = water(dr, V), sk = s.ski ? clamp(1.6 - hw, 0, 2.2) : 0, Fs = sk * 0.5 * RW * V * V * 0.24, m = c.m || LUN.m;
    const L = qS * CL, CD = CD0 + CDF * s.fl + a.CDi + (s.ski ? 0.006 : 0), Dg = qS * CD, tip = clamp(-(hw + 0.4 - Math.sin(Math.abs(s.phi || 0)) * LUN.b / 2), 0, 2), Dt = tip * 0.5 * RW * V * V * 0.05;
    return { L, D: Dg, T, Pk, Fw: wa[0] + Fs, Dw: wa[1] + Fs * 0.16 + Dt, hw, al, ga, CL, CD, LD: CL / CD, CDi: a.CDi, st: a.st, tip, sk, M: qS * LUN.c * CM + (wa[0] + Fs) * (hw < 0 ? -3.2 * (s.th / D) * 0.45 + 0.6 : 0) - (hw < 0 ? 1 : 0) * s.q * 2.4e8, ax: (T * (s.bl > 0.02 ? 1 - 0.12 * s.bl : 1) - Dg - wa[1] - Fs * 0.16 - Dt) / m - G * Math.sin(ga), ay: ((L + Pk) * cphi + wa[0] + Fs) / m - G - (hw < 0 ? s.vy * 1.5 * Math.min(1, dr) : 0) };
  }
  function step(s, c, dt) {
    const f = derive(s, c); s.V = Math.max(0, s.V + f.ax * dt); s.vy += f.ay * dt; s.y += s.vy * dt; s.q += f.M / IY * dt; s.th += s.q * dt; if (s.y < -2.6) { s.y = -2.6; s.vy = Math.max(0, s.vy); }
    s.th = clamp(s.th, -14 * D, 40 * D); const w = s.V > 5 ? G * Math.tan(s.phi || 0) / s.V : 0; s.psi = (s.psi || 0) + w * dt; s.X = (s.X || 0) + s.V * Math.cos(s.psi) * dt; s.Z = (s.Z || 0) + s.V * Math.sin(s.psi) * dt; s.t = (s.t || 0) + dt; return f;
  }
  // Regler: hält Höhe hc und Fahrt Vc. Grundstellung aus trim(), dazu Rückführung von Höhe, Sinken, Lage und Drehrate
  function pilot(s, c, hc, Vc, dt, o) {
    o = o || {}; const fl = s.fl, n = 1 / Math.max(0.5, Math.cos(s.phi || 0)), h = Math.max(0, hc), t = trim(h, Math.max(70, s.V), { fl, n, m: c.m }), e = clamp(hc - s.y, -6, o.up || 8), vz = clamp(e * 0.55, -(o.dn || 3), o.vz || 6), thc = clamp(t.al + (vz + (vz - s.vy) * 0.5) / Math.max(40, s.V) / D, -5, o.th || 11);
    s.de = clamp(s.de + clamp(t.de + (thc - s.th / D) * 2.2 - s.q / D * 1.6 - s.de, -14 * dt, 14 * dt), -16, 16); const need = (t.D / LUN.T + (Vc - s.V) * 0.05) / (1 - 0.0016 * s.V); s.lev += clamp(clamp(need, 0.02, 1) - s.lev, -0.25 * dt, 0.25 * dt); return t;
  }
  const maxBank = (h, clr) => Math.asin(clamp((h + 0.4 - (clr || 0)) / (LUN.b / 2), 0, 1)) / D, radius = (V, phi) => V * V / (G * Math.tan(phi * D));

  /* ---------- Aufgezeichnete Fahrten ---------- */
  const CH = ['X', 'Z', 'y', 'vy', 'th', 'q', 'V', 'psi', 'phi', 'lev', 'fl', 'bl', 'de', 'ski', 'al', 'L', 'D', 'Pk', 'Fw', 'Dw', 'LD', 'CDi', 'hw', 'tip', 'gust'];
  const KIND = { hold: 1, gust: 1, rise: 1, turn: 1, hop: 1, off: 1, land: 1, wave: 1, rest: 1 };
  // o: { kind, h, V, tail, blow, bank, hs, m, up }
  function flight(o) {
    o = Object.assign({ kind: 'gust', h: 2.5, V: 125, tail: 1, blow: 1, bank: 6, hs: 0, m: LUN.m, climb: 1 }, o); const k = o.kind, dt = 0.02, REC = 5, c = { tail: o.tail, m: o.m }, ev = {}, T = [], F = {}; for (const n of CH) F[n] = [];
    const s = { t: 0, X: 0, Z: 0, y: o.h, vy: 0, V: o.V, q: 0, psi: 0, phi: 0, fl: 0, bl: 0, de: 0, ski: 0, lev: 0.25 }; let dur = { gust: 24, rise: 26, turn: 60, hop: 44, off: 150, land: 86, wave: 40 }[k] || 20, res = 'ok', done = null;
    if (k === 'off' || k === 'rest') Object.assign(s, { V: 0, y: -2.15, fl: 0, th: 0.5 * D, lev: 0.02 }); else { if (k === 'land') { s.fl = 0; } const t = trim(o.h, o.V, { fl: s.fl, tail: o.tail, m: o.m }); s.th = t.al * D; s.de = t.de; s.lev = t.D / LUN.T / (1 - 0.0016 * o.V); if (o.tail === 0) c.cm0 = -t.c.CM; }
    const N = Math.round(dur / dt), hold = { de: s.de, lev: s.lev };
    for (let i = 0; i <= N; i++) {
      const t = i * dt; c.sea = o.hs && k !== 'hold' ? swell(s.X, s.Z, t, o.hs) : 0; c.gust = 0;
      if (k === 'gust') { c.gust = t > 3 && t < 4.4 ? 3.4 * Math.sin((t - 3) / 1.4 * PI) * (o.down ? -1 : 1) : 0; s.de = hold.de; s.lev = hold.lev; ev.gust = 3; }                                 // Ruder fest
      else if (k === 'rise') { ev.pull = 3; s.lev = hold.lev; s.de = hold.de + (t > 3 ? (o.pull || 1.5) * sst(3, 5, t) : 0); }
      else if (k === 'turn') { const on = sst(3, 7, t) * (1 - sst(50, 54, t)); s.phi = o.bank * D * on; pilot(s, c, o.h, o.V, dt); ev.bank = 3; ev.out = 50; }
      else if (k === 'hop') { const a = o.climb ? sst(5, 11, t) * (1 - sst(17, 32, t)) : 0; pilot(s, c, o.h + ((o.top || 34) - o.h) * a, o.V, dt, { up: 14, vz: 9, dn: 4.5, th: 10 }); if (o.climb) ev.up = 5; }
      else if (k === 'wave') pilot(s, c, o.h, o.V, dt);
      else if (k === 'off') { s.lev = sst(2, 6, t); s.bl = o.blow ? sst(3, 6, t) * (1 - sst(68, 88, s.V)) : 0; s.fl += clamp((s.y > 0.8 ? 1 - sst(90, 118, s.V) : 1) - s.fl, -0.1 * dt, 0.25 * dt); const air = s.y > 0.5 && s.V > 65; if (air && ev.lift === undefined) ev.lift = t; if (s.V > 21 && ev.hump === undefined) ev.hump = t;
        if (s.V < 84) s.de = clamp(s.de + clamp((lerp(1.5, 2.6, sst(50, 80, s.V)) - s.th / D) * 2 - s.q / D * 2 - s.de, -14 * dt, 14 * dt), -12, 12); else pilot(s, c, 2.5, 125, dt, { th: 6, vz: 1 }); if (s.V < 108) s.lev = sst(2, 6, t); if (ev.lift !== undefined && s.V > 122 && s.fl < 0.02 && !done) done = t + 6; }
      else if (k === 'land') { if (t > 3) { s.fl = Math.max(s.fl, 1 - sst(86, 116, s.V)); s.ski = s.V < 98 ? 1 : 0; ev.slow = 3; if (s.ski && !ev.ski) ev.ski = t; } const vT = t < 3 ? o.V : 84; if (s.y > 0.0 && !ev.touch) { pilot(s, c, t < 3 ? o.h : s.V > 104 ? 2 : s.V > 91 ? 1.3 : -0.7, vT, dt, { dn: 0.7, th: 4.5 }); if (t > 3) s.lev = Math.min(s.lev, 0.02); } else { if (!ev.touch) ev.touch = t; s.lev = Math.max(0.02, s.lev - 0.1 * dt); s.de = clamp(s.de + clamp((1.5 - s.th / D) * 2 - s.q / D * 2 - s.de, -14 * dt, 14 * dt), -12, 12); } }
      else if (k === 'rest') { s.lev = 0; }
      const f = step(s, c, dt);
      if ((k === 'gust' || k === 'rise') && t > 3 && !done) { if (s.y < -0.4) { res = 'sea'; ev.hit = t; done = t + 0.4; } else if (s.y > 45 || f.al > 14) { res = 'up'; ev.lost = t; done = t + 2.5; } }
      if ((k === 'turn') && f.tip > 0 && ev.tip === undefined) { ev.tip = t; res = 'tip'; done = t + 1; }
      if (k === 'wave' && s.y - c.sea < 0 && ev.slam === undefined) { ev.slam = t; res = 'slam'; }
      if (i % REC === 0) { T.push(t); for (const n of CH) F[n].push(n in f ? f[n] : n === 'gust' ? c.gust : s[n]); }
      if (done !== null && t >= done) break;
    }
    F.T = T; F.n = T.length; F.dt = dt * REC; F.last = T[T.length - 1]; F.ev = ev; F.res = res; F.o = o; F.kind = k; return F;
  }
  function at(F, t) { const x = clamp(t / F.dt, 0, F.n - 1), i = Math.min(F.n - 2, Math.floor(x)), u = x - i, r = { t }; for (const n of CH) r[n] = F[n][i] + (F[n][i + 1] - F[n][i]) * u; r.T = thrust(r.lev, r.V); return r; }
  return { HS, AS, setTab: t => { TAB = t; }, mkTab, co, ETA, CD0, CDF, Q, W0, foci, trim, water, thrust, cushion, swell, derive, step, pilot, maxBank, radius, CH, KIND, flight, at, PI, D, G, RHO, KT, clamp, lerp, sst, LUN, cAt, net, solve, shoe, TRIM, NC, NS, FLAPX };
})();
if (typeof module !== 'undefined') module.exports = R;
