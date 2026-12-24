// Rechenkern ohne Bild (auch mit node prüfbar): vier Rotoranordnungen im Schweben und im Reiseflug (UH-60L, CH-47F, Ka-32, K-MAX),
// Ausgleich der Drehmomente, Giermoment über Differential Collective (dreht im Leerlauf das Vorzeichen), Blattabstand der Ka-32 und Ineinandergreifen beim K-MAX.
// Winkel in rad, wenn nichts anderes steht. Achsen: x nach vorn, y nach oben, z nach rechts. Drehsinn dr: 1 = gegen den Uhrzeigersinn von oben.
const G = 9.81, RHO0 = 1.225, KTM = 0.514444, FTM = 0.3048, FPM = 196.85, RAD = Math.PI / 180, SHP = 745.7;
const clampR = (v, a, b) => Math.min(b, Math.max(a, v)), lerpR = (a, b, t) => a + (b - a) * t, sst = (a, b, v) => { const t = clampR((v - a) / (b - a || 1), 0, 1); return t * t * (3 - 2 * t); };
const tabR = (P, x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return lerpR(P[i - 1][1], P[i][1], (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[P.length - 1][1]; };
/* ---------- Die vier Muster ---------- */
// Echte Werte: Masse m (höchste ohne Aussenlast), Rotorradius R, Blattzahl N je Rotor, Drehzahl, Abmessungen, Fahrtgrenze.
// Lehrwerte: Widerstandsfläche f, Blattwiderstand cd, Abwind auf dem Rumpf dl, Aufschlag kh im Schweben und kf im Reiseflug für die gegenseitige Störung der Rotoren.
// hub: Rotornaben [x, y, z] ab Boden, nei: Neigung des Masts [nach vorn, nach rechts] in Grad
const HD = {
  single: { n: 'Sikorsky UH-60L', kurz: 'UH-60L', art: 'Single rotor', bau: 'Single main rotor and tail rotor', m: 9979, R: 8.18, nR: 1, N: 4, rpm: 258, c: 0.53, cd: 0.0098, P: 2535e3, f: 3.3, dl: 0.04, kh: 1, kf: 1, vne: 150, L: 19.76, B: 16.36, dr: [1], hub: [[0, 3.51, 0]], nei: [[3, 0]], heck: { x: -9.93, y: 3.56, z: 0.40, R: 1.676, rpm: 1190, N: 4, c: 0.247, cant: 20 } },
  tandem: { n: 'Boeing CH-47F', kurz: 'CH-47F', art: 'Tandem', bau: 'Two rotors, one behind the other', m: 22680, R: 9.144, nR: 2, N: 3, rpm: 225, c: 0.813, cd: 0.0098, P: 5593e3, f: 4.6, dl: 0.06, kh: 1.096, kf: 1.8, vne: 160, L: 30.14, B: 18.29, dr: [1, -1], hub: [[5.97, 4.22, 0], [-5.97, 5.47, 0]], nei: [[9, 0], [4, 0]] },
  coax: { n: 'Kamov Ka-32', kurz: 'Ka-32', art: 'Coaxial', bau: 'Two rotors on one mast', m: 11000, R: 7.95, nR: 2, N: 3, rpm: 272, c: 0.48, cd: 0.0098, P: 2 * 2200 * SHP, f: 4.2, dl: 0.03, kh: 1.28, kf: 1.6, vne: 140, L: 15.9, B: 15.9, dr: [1, -1], hub: [[0, 3.74, 0], [0, 5.14, 0]], nei: [[4, 0], [4, 0]] },
  mesh: { n: 'Kaman K-MAX', kurz: 'K-MAX', art: 'Intermeshing', bau: 'Two rotors side by side, meshing', m: 3175, R: 7.365, nR: 2, N: 2, rpm: 260, c: 0.42, cd: 0.0098, P: 1350 * SHP, f: 2.6, dl: 0.02, kh: 1.37, kf: 1.7, vne: 100, L: 15.85, B: 15.67, dr: [-1, 1], hub: [[0, 4.14, 0.645], [0, 4.14, -0.645]], nei: [[0, 12.5], [0, -12.5]] },
};
const IDS = ['single', 'tandem', 'coax', 'mesh'];
for (const k of IDS) { const H = HD[k]; H.om = H.rpm * Math.PI / 30; H.vt = H.om * H.R; H.sig = H.N * H.c / (Math.PI * H.R); }
const flaeche1 = H => Math.PI * H.R * H.R;
// Fläche zweier gleicher Kreise im Abstand d, von oben gesehen (Überlappung nur einmal gezählt)
const linse = (R, d) => d >= 2 * R ? 0 : 2 * R * R * Math.acos(d / (2 * R)) - d / 2 * Math.sqrt(4 * R * R - d * d);
const abst = H => H.nR < 2 ? 0 : Math.hypot(H.hub[0][0] - H.hub[1][0], H.hub[0][2] - H.hub[1][2]);
const scheibeP = H => H.nR * flaeche1(H) - (H.nR > 1 ? linse(H.R, abst(H)) : 0), ueberlapp = H => linse(H.R, abst(H)) / flaeche1(H);
const dichteP = H => H.m / scheibeP(H);                                                               // kg je m² Rotorfläche von oben
// Induzierte Geschwindigkeit: T Schub je Rotor (N), vt = Anströmung in der Scheibe, vn = Anströmung durch die Scheibe
function vind(T, A, vt, vn, rho) { const k = Math.max(0, T) / (2 * (rho || RHO0) * A); let v = Math.sqrt(k); for (let i = 0; i < 60; i++) { const n = k / Math.max(0.5, Math.hypot(vt, vn + v)); v += (n - v) * 0.5; } return v; }
const profilP = (H, V) => H.nR * RHO0 * flaeche1(H) * H.sig * H.cd / 8 * Math.pow(H.vt, 3) * (1 + 4.65 * Math.pow(V / H.vt, 2));
// Stetiger Flug: Schub, Leistung und ihre Teile. cg: Schwerpunkt -1 (hinten) … 1 (vorn), nur beim Tandem mit Wirkung auf die Verteilung (±1 = ±0.9 m)
function flug(id, kt, o) {
  o = o || {}; const H = HD[id], m = o.m || H.m, W = m * G, V = kt * KTM, D = 0.5 * RHO0 * V * V * H.f, T = Math.hypot(W * (1 + H.dl * (1 - sst(15, 60, kt))), D), th = Math.atan2(D, W), A = flaeche1(H), u = sst(15, 75, kt), k = lerpR(H.kh, H.kf, u);
  const an = id === 'tandem' ? 0.5 + (o.cg || 0) * 0.9 / abst(H) : 0.5, T1 = H.nR > 1 ? [T * an, T * (1 - an)] : [T], vn = V * Math.sin(th), ve = V * Math.cos(th), vi = T1.map(t => vind(t, A, ve, vn));
  // Gegenseitige Störung: im Schweben trifft sie beide Rotoren, in Fahrt vor allem den hinteren (Tandem)
  const f = T1.map((t, i) => id === 'tandem' ? lerpR(k, i ? 2 * H.kf - 1 : 1, u) : k), ind = T1.map((t, i) => 1.12 * t * vi[i] * f[i]), par = D * V, pro = profilP(H, V), Pr = T1.map((t, i) => ind[i] + par / H.nR + pro / H.nR), Q = Pr.map(p => p / H.om);
  let Pt = 0, Tt = 0; if (H.heck) { const h = H.heck, At = Math.PI * h.R * h.R, vh = h.rpm * Math.PI / 30 * h.R, sg = h.N * h.c / (Math.PI * h.R); Tt = Q[0] / Math.abs(h.x) * (1 - 0.55 * sst(40, 110, kt)); Pt = 1.25 * Tt * vind(Tt, At, V, 0) + RHO0 * At * sg * 0.011 / 8 * vh * vh * vh * (1 + 4.65 * Math.pow(V / vh, 2)); }
  const sum = a => a.reduce((x, y) => x + y, 0), Pg = (sum(Pr) + Pt) * 1.04;
  return { id, H, kt, V, W, D, T, T1, th, vi, f, ind: sum(ind), indR: ind, par, pro, Pr, Q, Pt, Tt, P: Pg, frei: H.P - Pg, lim: Pg > H.P };
}
// Drehmomente auf den Rumpf (N·m, + = Nase nach rechts). Ein Rotor gegen den Uhrzeigersinn drückt die Nase nach rechts.
const momente = c => { const L = c.Q.map((q, i) => q * c.H.dr[i]); if (c.Tt) L.push(-c.Tt * Math.abs(c.H.heck.x)); return L; };
/* ---------- Gieren über Differential Collective ----------
   Mehr Blattwinkel am einen Rotor, gleich viel weniger am andern: der Schub bleibt, die Momente nicht. dQ/dT = (P - P0) / (T·Ω).
   P0 ist die Profilleistung. Unterhalb davon (Sinkflug, Autorotation) wird das Moment negativ: das Pedal wirkt verkehrt. */
const P0S = id => { const c = flug(id, 0); return c.pro / (c.ind + c.pro); };                            // Anteil der Profilleistung im Schweben
const gierW = (id, p) => { const q = P0S(id); return (p - q) / (1 - q); };                              // Pedalwirkung bei der Leistung p (1 = Schweben, 0 = Autorotation), Schweben = 1
// Mit Umkehr: Steuerung kippt den Ausschlag bei wenig Leistung um; Leitwerk, Seitenruder oder Cyclic geben die Restwirkung rest
const gierU = (id, p, umk, rest) => { const w = gierW(id, p); return (umk && w < 0 ? -w : w) + (rest || 0); };
/* ---------- Ka-32: Abstand der Blattspitzen (NASA TP-3675, Bild 17, als Anteil des Durchmessers gegen Fortschrittsgrad) ---------- */
const HDM = [[0, 0.088], [0.035, 0.088], [0.06, 0.083], [0.11, 0.0756], [0.15, 0.079], [0.2, 0.0835], [0.25, 0.079], [0.3, 0.072], [0.35, 0.065], [0.39, 0.0625]];
const spalt = kt => tabR(HDM, kt * KTM / HD.coax.vt) * 2 * HD.coax.R;
/* ---------- K-MAX: Abstand der Blätter zweier ineinandergreifender Rotoren ---------- */
// Blattrichtung: Azimut a ab Nase, dr Drehsinn, sn Neigung des Masts nach rechts (rad), kon Konuswinkel
function blattR(a, dr, sn, kon) { const x = Math.cos(a) * Math.cos(kon), z = -dr * Math.sin(a) * Math.cos(kon), y = Math.sin(kon), c = Math.cos(sn), s = Math.sin(sn); return [x, y * c - z * s, z * c + y * s]; }
function strecken(p, u, q, v, La, Lb) {                                                                 // kürzester Abstand zweier Strecken p + s·u, q + t·v (u, v Einheitsvektoren)
  const w = [p[0] - q[0], p[1] - q[1], p[2] - q[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], b = dot(u, v), d = dot(u, w), e = dot(v, w), n = 1 - b * b; let s = n < 1e-9 ? 0 : clampR((b * e - d) / n, 0, La), t = clampR(b * s + e, 0, Lb); s = clampR(b * t - d, 0, La); t = clampR(b * s + e, 0, Lb);
  return { d: Math.hypot(w[0] + s * u[0] - t * v[0], w[1] + s * u[1] - t * v[1], w[2] + s * u[2] - t * v[2]), s, t };
}
// ph: Versatz des linken Rotors gegenüber dem rechten in Grad; 90 = richtig (Zweiblattrotoren kreuzen im Wechsel)
const KON = 2.5 * RAD;
function meshD(psi, ph) { const H = HD.mesh; let m = { d: 99 }; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const u = blattR(psi + i * Math.PI, H.dr[0], H.nei[0][1] * RAD, KON), v = blattR(psi + ph * RAD + j * Math.PI, H.dr[1], H.nei[1][1] * RAD, KON), s = strecken(H.hub[0], u, H.hub[1], v, H.R, H.R); if (s.d < m.d) m = Object.assign(s, { i, j }); } return m; }
const meshMin = ph => { let m = 99; for (let a = 0; a < 180; a += 1) m = Math.min(m, meshD(a * RAD, ph).d); return m; };
const MESHOK = 0.25;                                                                                    // darunter gilt der Durchgang als Zusammenstoss (Blattdicke, Schlagen)
const schubS = () => Math.cos(HD.mesh.nei[0][1] * RAD);                                                 // Anteil des Schubs, der nach oben zeigt
const spitzeH = (z) => { const H = HD.mesh; return H.hub[0][1] - H.R * Math.sin(H.nei[0][1] * RAD); };    // Höhe der Blattspitze an der Seite, Blätter gerade
/* ---------- Was die Steuerung an jedem Rotor tut ----------
   ctl: pitch (Nase nach unten), roll (nach rechts), yaw (Nase nach rechts), up (steigen). Je Rotor [Blattwinkel, Scheibe nach vorn, Scheibe nach rechts], dazu Heckrotor t. */
const STELL = {
  single: { pitch: { r: [[0, 1, 0]] }, roll: { r: [[0, 0, 1]] }, yaw: { r: [[0, 0, 0]], t: -1 }, up: { r: [[1, 0, 0]], t: 1 } },
  tandem: { pitch: { r: [[-1, 0, 0], [1, 0, 0]] }, roll: { r: [[0, 0, 1], [0, 0, 1]] }, yaw: { r: [[0, 0, 1], [0, 0, -1]] }, up: { r: [[1, 0, 0], [1, 0, 0]] } },
  coax: { pitch: { r: [[0, 1, 0], [0, 1, 0]] }, roll: { r: [[0, 0, 1], [0, 0, 1]] }, yaw: { r: [[1, 0, 0], [-1, 0, 0]] }, up: { r: [[1, 0, 0], [1, 0, 0]] } },
  mesh: { pitch: { r: [[0, 1, 0], [0, 1, 0]] }, roll: { r: [[0, 0, 1], [0, 0, 1]] }, yaw: { r: [[-1, -0.6, 0], [1, 0.6, 0]] }, up: { r: [[1, 0, 0], [1, 0, 0]] } },
};
// Summe der Ausschläge s = { pitch, roll, yaw, up } (-1 … 1)
function stell(id, s) { const n = HD[id].nR, o = { r: [...Array(n)].map(() => [0, 0, 0]), t: 0 }; for (const k in s) { const q = STELL[id][k]; if (!q || !s[k]) continue; q.r.forEach((a, i) => a.forEach((v, j) => { o.r[i][j] += v * s[k]; })); o.t += (q.t || 0) * s[k]; } return o; }
if (typeof module !== 'undefined') module.exports = { G, RHO0, KTM, FTM, FPM, RAD, SHP, HD, IDS, flug, momente, P0S, gierW, gierU, spalt, meshD, meshMin, MESHOK, schubS, spitzeH, stell, STELL, scheibeP, ueberlapp, dichteP, abst, vind, clampR, lerpR, sst, tabR };
