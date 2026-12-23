// Rechenkern ohne Bild (auch mit node prüfbar, siehe pruefen.js): ein Hubschrauber in der Rollebene mit zwei Kufen am Hang.
// Freiheitsgrade: seitlich, hoch, Rollen. Rotorschub längs der Scheibenachse, Heckrotor, Seitenwind, Kufen als Federn mit Haftreibung, dazu Fallen
// (gefrorene Kufe, Schlamm, vergessenes Seil, Wurzel). Aufsetzen, Rutschen und Überrollen entstehen aus diesen Gleichungen; ein «Pilot» führt die
// Übungen vor, von Hand fliegt derselbe step(). Für den Hang längs (Nase bergauf oder bergab) rechnet derselbe step() in der Nickebene.
// Kufenabstand, Rotorhöhe, Heckrotor, Massen: Vollmodelle im Repo (Flughandbuch R44 II, H125). Lehrwerte: Schwerpunkthöhe, Trägheiten, Weg des
// Cyclic (R44 10°, H125 7.5° Scheibe gegen Mast), Reibung, Haltekräfte der Fallen, Wirkung des Seitenwinds auf die Scheibe.
// Zeichen: z nach rechts, y nach oben (m), rol nach rechts (rad), sl > 0: der Hang steigt nach rechts; cyc > 0: Cyclic nach rechts.
const G = 9.81, KTM = 0.514444, FTM = 0.3048, D2 = Math.PI / 180;
const clampR = (v, a, b) => Math.max(a, Math.min(b, v)), lerpR = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => { const t = clampR((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const ART = {
  r44: { n: 'R44', m: 1088, m0: 800, m1: 1134, P: [-1.055, 1.055], hub: 3.15, cg: 1.35, I: 560, R: 5.03, htr: 1.93, tr: 600, rot: 1, K: 0, bm: 10 * D2 },
  h125: { n: 'H125', m: 1950, m0: 1400, m1: 2250, P: [-1.10, 1.10], hub: 3.3, cg: 1.45, I: 1350, R: 5.35, htr: 1.985, tr: 1180, rot: -1, K: 30000, bm: 7.5 * D2 },
};
// Nickebene: P = Kufenende hinten und vorn, heck = unterster Punkt am Heck
const NICK = { r44: { P: [-0.98, 1.5], I: 1900, heck: [-6.65, 0.95] }, h125: { P: [-0.74, 1.7], I: 4200, heck: [-6.6, 1.0] } };
const CH = 0.62;                                                                     // Blatthebel im Schwebeflug bei der Bezugsmasse
const artOf = o => o.kind === 'nose' ? Object.assign({}, ART[o.heli], NICK[o.heli], { tr: 0, laengs: true }) : ART[o.heli];
/* Fallen: hold = grösste Zugkraft nach oben (N), lat = seitlicher Halt (N), hoch = Höhe des Hindernisses (m), rel = bezogen auf das Gewicht */
const TRAP = { none: null, ice: { n: 'Frozen skid', hold: 0.55, lat: 2 }, mud: { n: 'Mud', hold: 0.3, lat: 1 }, tie: { n: 'Forgotten tie-down', hold: 9, lat: 9 }, root: { n: 'Tree root', hold: 0, lat: 9, hoch: 0.16 } };

const NEW = () => ({ t: 0, z: 0, y: 0, vz: 0, vy: 0, rol: 0, p: 0, T: 0, b1: 0, cyc: 0, coll: 0, F: [0, 0], an: [null, null], los: [0, 0], Tt: 0, pk: 0, slip: 0, strike: 0 });
// Umgebung einer Rechnung: a = Art, m, sl (rad), w = Seitenwind (m/s, + bläst nach rechts), zo = seitliche Lage des Schwerpunkts (m), pin = [links, rechts], mu
function envOf(o) {
  const a = artOf(o), m = o.mass || a.m, W = m * G; const f = k => { const t = TRAP[k]; return t ? { hold: t.hold * W, lat: t.lat * W, hoch: t.hoch || 0 } : null; };
  return { a, m, W, sl: (o.slope || 0) * D2 * (o.up || 1), w: (o.wind || 0) * KTM, zo: o.zo || 0, pin: [o.side < 0 ? f(o.trap) : null, o.side > 0 ? f(o.trap) : null], mu: o.mu === undefined ? 0.55 : o.mu, off: !!o.off };
}
const Wref = a => a.m * G;
const tailF = (e, T) => e.a.rot * e.a.tr * Math.pow(Math.max(0, T) / Wref(e.a), 1.5);  // Heckrotorschub nach rechts (+)
const windF = (e, vz) => { const q = e.w - vz; return 0.5 * 1.225 * q * Math.abs(q) * 4.5; };
const BLOW = 0.0032;                                                                 // rad Scheibenneigung je m/s Seitenwind
const geff = h => 1 + 0.1 * Math.exp(-Math.max(0, h) / 1.6);
// Schub aus Blatthebel und umgekehrt (ohne Steigen)
const mehr = x => x < 1.1 ? x : 1.1 + (x - 1.1) * 0.3;                                 // darüber begrenzt die Leistung
const thrQ = (e, c, h, vy) => Math.max(0, Wref(e.a) * mehr((c / CH) * geff(h) / 1.05) - (c + 0.05) * Wref(e.a) * 0.14 * vy);
const collFor = (e, T, h) => clampR(T * CH * 1.05 / (Wref(e.a) * geff(h)), 0, 1);

// Lage eines Punkts der Zelle (zb rechts der Mitte, yb über den Kufen) gegenüber dem Schwerpunkt
const relP = (e, s, zb, yb) => { const a = zb - e.zo, b = yb - e.a.cg, c = Math.cos(s.rol), q = Math.sin(s.rol); return [a * c + b * q, b * c - a * q]; };
const bodenY = (e, z) => z * Math.tan(e.sl);
function step(s, u, e, dt) {
  const a = e.a, cl = v => clampR(v, -1, 1); s.cyc += clampR(cl(u.cyc) - s.cyc, -5 * dt, 5 * dt); s.coll = clampR(u.coll, 0, 1);
  const hF = kufeH(s, e), Tq = e.off ? 0 : thrQ(e, s.coll, Math.max(0, hF), s.vy); s.T += (Tq - s.T) * Math.min(1, dt / 0.09);
  s.b1 += (s.cyc * a.bm + (e.off ? 0 : BLOW * (e.w - s.vz)) - 0.085 * s.p - s.b1) * Math.min(1, dt / 0.07);
  s.Tt = e.off ? 0 : tailF(e, s.T); let Fz = 0, Fy = -e.W, M = 0; const add = (r, fz, fy) => { Fz += fz; Fy += fy; M += r[1] * fz - r[0] * fy; };
  const th = s.rol + s.b1; add(relP(e, s, 0, a.hub), s.T * Math.sin(th), s.T * Math.cos(th)); M += a.K * s.b1 * Math.min(1, s.T / e.W + 0.35) * (e.off ? 0 : 1);
  add(relP(e, s, 0, a.htr), s.Tt * Math.cos(s.rol), -s.Tt * Math.sin(s.rol)); add(relP(e, s, 0, a.cg + 0.1), windF(e, s.vz) - s.vz * e.m * 0.03, 0);
  const ct = Math.cos(e.sl), st = Math.sin(e.sl), kn = 230 * e.m, cn = 9 * e.m, kt = 190 * e.m, cT = 8 * e.m;
  for (let i = 0; i < 2; i++) {
    const r = relP(e, s, a.P[i], 0), z = s.z + r[0], y = s.y + r[1], vz = s.vz + s.p * r[1], vy = s.vy - s.p * r[0], pin = e.pin[i], d = (y - bodenY(e, z)) * ct, vn = -vz * st + vy * ct, vt = vz * ct + vy * st, q = z * ct + y * st; let N = 0, Ft = 0;
    const halt = pin && !s.los[i];
    if (d < 0) { N = Math.max(0, -kn * d - cn * vn); } else if (halt && pin.hold > 0) { N = -kn * 0.5 * d - cn * 0.4 * Math.max(0, vn); if (-N > pin.hold) { s.los[i] = 1; N = 0; } }
    const nah = d < 0 || (halt && (pin.hold > 0 || d < pin.hoch)); if (nah) {
      if (s.an[i] === null) s.an[i] = q; const lim = e.mu * Math.max(0, N) + (halt ? (pin.hoch ? 0 : pin.lat) : 0); Ft = -kt * (q - s.an[i]) - cT * vt;
      if (halt && pin.hoch) { const aus = i ? 1 : -1; if (aus * (q - (s.an0 || 0)) > 0 || s.an0 === undefined) { if (s.an0 === undefined) s.an0 = q; } const g = -kt * (q - s.an0) - cT * vt; if (g * aus < 0) { Ft = clampR(g, -pin.lat, pin.lat); s.an[i] = s.an0; } else if (Math.abs(Ft) > lim) { Ft = Math.sign(Ft) * lim; s.an[i] = q + (Ft + cT * vt) / kt; } }
      else if (Math.abs(Ft) > lim) { Ft = Math.sign(Ft) * lim; const n = q + (Ft + cT * vt) / kt; s.slip += Math.abs(vt) * dt; s.an[i] = n; }
    } else s.an[i] = null;
    s.F[i] = N; if (N > s.pk) s.pk = N; if (N || Ft) add([r[0], r[1]], Ft * ct - N * st, Ft * st + N * ct);
  }
  s.vz += Fz / e.m * dt; s.vy += Fy / e.m * dt; s.p += M / a.I * dt; s.z += s.vz * dt; s.y += s.vy * dt; s.rol += s.p * dt; s.t += dt;
  // Blattspitzen gegen den Hang, Heck gegen den Hang
  if (!e.off) { const h = relP(e, s, 0, a.hub), hz = s.z + h[0], hy = s.y + h[1], c = a.R * 0.99; for (const q of [-1, 1]) { const z = hz + q * c * Math.cos(th), y = hy - q * c * Math.sin(th) + 0.12; if (y < bodenY(e, z)) s.strike = q; } }
  if (a.heck) { const r = relP(e, s, a.heck[0], a.heck[1]); if (s.y + r[1] < bodenY(e, s.z + r[0])) s.tail = 1; }
}
// kleinster Abstand der Kufen vom Boden, senkrecht (m)
function kufeH(s, e) { let m = 1e9; for (const p of e.a.P) { const r = relP(e, s, p, 0); m = Math.min(m, s.y + r[1] - bodenY(e, s.z + r[0])); } return m; }
// Höhe der Blattspitze über dem Hang, Seite q (−1 links, 1 rechts)
function spitze(s, e, q) { const h = relP(e, s, 0, e.a.hub), th = s.rol + s.b1, z = s.z + h[0] + q * e.a.R * Math.cos(th); return s.y + h[1] - q * e.a.R * Math.sin(th) - bodenY(e, z); }

/* ---------- Momente um eine Kufe (i = 1 rechts, 0 links), positiv = kippt nach aussen über diese Kufe ---------- */
function momP(e, i, rol, T, b1) {
  const q = i ? 1 : -1, s = { rol, z: 0, y: 0 }, P = relP(e, s, e.a.P[i], 0), arm = (zb, yb) => { const r = relP(e, s, zb, yb); return [r[0] - P[0], r[1] - P[1]]; }, mo = (r, fz, fy) => (r[1] * fz - r[0] * fy) * q; const th = rol + b1, Tt = tailF(e, T), r = arm(0, e.a.hub);
  const rotor = mo(r, T * Math.sin(th), T * Math.cos(th)) + e.a.K * b1 * Math.min(1, T / e.W + 0.35) * q, w = mo(arm(e.zo, e.a.cg), 0, -e.W), heck = mo(arm(0, e.a.htr), Tt * Math.cos(rol), -Tt * Math.sin(rol)), wind = mo(arm(0, e.a.cg + 0.1), windF(e, 0), 0);
  return { rotor, w, heck, wind, sum: rotor + w + heck + wind, arms: { W: arm(e.zo, e.a.cg)[0] * q, T: r[0] * q } };
}
// Kippwinkel ohne Schub: der Schwerpunkt steht über der Kufe
const statCrit = e => i => Math.atan2((i ? 1 : -1) * e.a.P[i] - (i ? 1 : -1) * e.zo, e.a.cg) / D2;
// Kritischer Winkel: ab hier hebt der volle Gegenausschlag das Moment nicht mehr auf (Schub T, ohne Rollrate)
function critAng(e, i, T) { const q = i ? 1 : -1, b = -q * e.a.bm + BLOW * e.w, f = x => momP(e, i, q * x * D2, T, b).sum; if (f(0) > 0) return 0; let a = 0, c = 60; if (f(c) < 0) return 60; for (let k = 0; k < 30; k++) { const m = (a + c) / 2; if (f(m) > 0) c = m; else a = m; } return a; }

/* ---------- Der Pilot ---------- */
const latF = (e, s) => s.Tt * Math.cos(s.rol) + windF(e, s.vz);
const auto = (e, T) => (Math.max(0.3 * e.W, T) * (e.a.hub - e.a.cg) + e.a.K) / e.a.I;   // Rollbeschleunigung je rad Scheibenneigung
function trimOf(e, T) { const t = Math.max(0.4 * e.W, T), F = tailF(e, t), Fw = windF(e, 0), hh = e.a.hub - e.a.cg, b = (-F * (e.a.htr - e.a.cg) - Fw * 0.1 + e.W * 0 - t * e.zo * -1 * 0) / (t * hh + e.a.K) - (t * e.zo * -1) * 0; const bz = -t * e.zo / (t * hh + e.a.K) * 1; return { b: b + bz, rol: -(F + Fw) / t - b - bz }; }
function hover(s, e, o) {                                                              // hält Ort z0 und Sinkrate vy
  const t = trimOf(e, s.T), A = auto(e, s.T), rc = clampR(t.rol + clampR(-0.9 * (s.z - o.z0) - 1.5 * (s.vz - (o.vz || 0)), -1.3, 1.3) / G, -0.2, 0.2), b = t.b + 7 / A * (rc - s.rol) - Math.max(0, 4.4 / A - 0.085) * s.p;
  return { cyc: (b - BLOW * (e.w - s.vz)) / e.a.bm, coll: collFor(e, (e.W * (1 + 0.55 * clampR(o.vy - s.vy, -0.5, 0.5))) / Math.max(0.8, Math.cos(s.rol + s.b1)), Math.max(0, kufeH(s, e))) };
}
// Neigung der Scheibe gegen den Mast, damit am Hang nur eine kleine Kraft bergab bleibt, die Reibung hält sie
// erlaubte Seitenkraft (Anteil des Gewichts, + bergauf): je mehr die Kufe trägt, desto mehr hält die Reibung
const kH = (e, T) => 0.014 - clampR(0.26 * (1 - T / e.W), 0, 0.06);
const bHang = (e, s, d) => { const T = Math.max(0.55 * e.W, s.T); return Math.asin(clampR((d * kH(e, T) * e.W - latF(e, s)) / T, -0.6, 0.6)) - s.rol; };
// Blatthebel, der den Rumpf um die Kufe i mit Rollwinkel rt und Rate pt führt
function collRoll(e, s, i, rt, pt, b1) {
  const q = i ? 1 : -1, A = momP(e, i, s.rol, 0, b1), B = momP(e, i, s.rol, 0.8 * e.W, b1), gr = (B.sum - A.sum) / (0.8 * e.W), Ip = e.a.I + e.m * (e.a.P[i] * e.a.P[i] + e.a.cg * e.a.cg), acc = q * (5 * (rt - s.rol) + 4 * (pt - s.p)); return collFor(e, clampR((-A.sum + Ip * acc) / Math.max(0.3, gr), 0, 1.02 * e.W), 0);
}

const CHAN = ['z', 'y', 'vz', 'vy', 'rol', 'p', 'TR', 'b1', 'cyc', 'coll', 'Tt', 'FL', 'FR', 'sl', 'hk'];
const DT = 1 / 60, SUB = 8;
// Standardwerte eines Ablaufs
const DEF = { heli: 'r44', kind: 'land', act: 'ok', slope: 6, up: 1, mass: 0, wind: 0, zo: 0, trap: 'none', side: 1, tw: 0, r0: 0, p0: 0, delay: 0.4, mu: 0.55 };
function flight(o) {
  o = Object.assign({}, DEF, o); const e = envOf(o), s = NEW(), R = { o, e, T: [], PH: [], M: {}, dt: DT, n: 0, end: null, tEnd: 0, tOn: null, tRe: null }; for (const c of CHAN) R[c] = [];
  const st = { ph: '', mem: {}, los: 0 }, max = { land: 26, nose: 30, lift: 22, roll: 12, tilt: 16, state: 4 }[o.kind]; setz(s, e, o); let ende = null;
  for (let i = 0; i <= max / DT; i++) {
    const ph0 = st.ph, u = pilot(s, e, o, st, R, DT); if (st.ph !== ph0 && R.M[st.ph] === undefined) R.M[st.ph] = s.t;
    R.T.push(i * DT); R.PH.push(st.ph); for (const c of CHAN) R[c].push(c === 'TR' ? s.T : c === 'FL' ? s.F[0] : c === 'FR' ? s.F[1] : c === 'sl' ? e.sl : c === 'hk' ? kufeH(s, e) : s[c]);
    if (ende === null) { const x = schluss(s, e, o, st, R); if (x) { R.end = x; R.tEnd = s.t; ende = ['rolled', 'tail', 'toppled'].includes(x) ? 0 : x === 'slid' && o.kind === 'lift' ? 0.2 : 1.6; } } if (ende !== null) { ende -= DT; if (ende <= 0) break; }
    for (let k = 0; k < SUB; k++) step(s, u, e, DT / SUB);
  }
  R.n = R.T.length; if (!R.end) { R.end = o.kind === 'roll' && R.tOn !== null ? 'held' : o.kind === 'land' || o.kind === 'nose' ? (s.slip > 0.35 ? 'slid' : 'ok') : 'time'; R.tEnd = R.T[R.n - 1]; } R.pk = s.pk / e.W; R.slip = s.slip; R.dz = s.z - R.z[0]; R.rmax = Math.max(...R.rol.map(x => Math.abs(x))) / D2; R.cmax = Math.max(...R.cyc.map(x => Math.abs(x))); return R;
}
// Anfangslage
function setz(s, e, o) {
  const a = e.a, ab = o.kind === 'land' || o.kind === 'nose';
  if (ab) { const t = trimOf(e, e.W), d = Math.sign(e.sl) || 1, i = d > 0 ? 1 : 0; s.rol = t.rol; s.T = e.W; s.b1 = t.b; s.cyc = (t.b - BLOW * e.w) / a.bm; s.Tt = tailF(e, s.T); const r = relP(e, s, a.P[i], 0); s.z = -r[0]; s.z0 = s.z; s.y = -r[1] + (o.h0 === undefined ? 1.1 : o.h0); s.coll = collFor(e, e.W, o.h0 === undefined ? 1.1 : o.h0); return; }
  // steht auf dem Hang (oder dem Boden)
  s.rol = -e.sl; const r = relP(e, s, 0, 0); s.z = -r[0]; s.y = -r[1] - 0.02; s.z0 = s.z;
  if (o.kind === 'state') { const i = o.side > 0 ? 1 : 0, q = i ? 1 : -1; s.rol = q * o.r0 * D2; s.p = q * o.p0 * D2; s.T = o.tw * e.W; const P = relP(e, s, a.P[i], 0); s.z = q * Math.abs(a.P[i]) - P[0]; s.y = -P[1] - 0.004; s.vz = -s.p * P[1]; s.vy = s.p * P[0]; s.coll = collFor(e, s.T, 0); s.Tt = tailF(e, s.T); const t = trimOf(e, s.T); s.b1 = t.b; s.cyc = clampR((t.b - BLOW * e.w) / a.bm, -1, 1); s.c0 = s.cyc; }
}
function pilot(s, e, o, st, R, dt) {
  const d = Math.sign(e.sl) || 1, iu = d > 0 ? 1 : 0, id = 1 - iu, bm = e.a.bm, M = st.mem, cy = b => (b - BLOW * (e.w - s.vz)) / bm, t = s.t, ramp = (v, z, r) => v + clampR(z - v, -r * dt, r * dt); if (M.c === undefined) { M.c = s.coll; M.y = s.cyc; }
  const out = () => ({ coll: M.c, cyc: M.y }), tr = trimOf(e, s.T);
  if (o.kind === 'land' || o.kind === 'nose') {
    if (!st.ph) st.ph = 'down';
    if (st.ph === 'down') { const h = kufeH(s, e), u = hover(s, e, { z0: s.z0, vy: -clampR(0.12 + 0.35 * h, 0.12, 0.4) }); M.c = u.coll; M.y = u.cyc; if (s.F[iu] > 0.02 * e.W) { M.ct = (M.ct || 0) + dt; if (M.ct > 0.25) { st.ph = 'touch'; M.t = t; M.rt = s.rol; M.cy = M.y; } } return out(); }
    const sat = Math.abs(cy(bHang(e, s, d)));
    if (st.ph === 'touch' || st.ph === 'lower') {
      if (st.ph === 'touch' && t > M.t + 1.2) st.ph = 'lower';
      const ziel = -e.sl - d * 3 * D2, rate = o.kind === 'nose' ? 1.8 : 2.2; if (st.ph === 'lower') M.rt = ramp(M.rt, ziel, rate * D2); const b = o.act === 'nocyc' ? tr.b + 0 : bHang(e, s, d); M.y = o.act === 'nocyc' ? M.cy : ramp(M.y, clampR(cy(b), -1, 1), 1.4);
      if (o.act === 'drop' && st.ph === 'lower') { M.c = ramp(M.c, 0, 1.6); } else M.c = ramp(M.c, collRoll(e, s, iu, M.rt, st.ph === 'lower' && Math.abs(M.rt - ziel) > 1e-4 ? -d * rate * D2 : 0, s.b1), 0.5);
      if (o.act === 'ok' && sat > 1 && st.ph === 'lower' && s.F[id] < 1) { M.sat = (M.sat || 0) + dt; if (M.sat > 0.15) { st.ph = 'back'; M.t = t; R.limit = Math.abs(s.rol) / D2; } } else M.sat = 0;
      if (s.F[id] > 0.03 * e.W) { M.ds = (M.ds || 0) + dt; if (M.ds > 0.3) { st.ph = 'settle'; M.t = t; } } return out();
    }
    if (st.ph === 'settle') { M.c = ramp(M.c, 0, o.act === 'drop' ? 2 : 0.22); if (o.act !== 'nocyc') M.y = M.c > 0.06 ? ramp(M.y, clampR(cy(bHang(e, s, d)), -1, 1), 1) : ramp(M.y, 0, 0.7); if (M.c < 0.01 && Math.abs(M.y) < 0.02) st.ph = 'done'; return out(); }
    if (st.ph === 'back') { M.rt = ramp(M.rt, tr.rol, 3 * D2); M.y = ramp(M.y, clampR(cy(bHang(e, s, d)), -1, 1), 1.4); M.c = ramp(M.c, collRoll(e, s, iu, M.rt, Math.abs(M.rt - tr.rol) > 1e-3 ? d * 3 * D2 : 0, s.b1), 0.6); if (Math.abs(s.rol - tr.rol) < 0.6 * D2 && Math.abs(s.p) < 2.5 * D2) { st.ph = 'up'; M.t = t; s.z0 = s.z - d * 0.3; } return out(); }
    if (st.ph === 'up') { const u = hover(s, e, { z0: s.z0, vy: clampR((1.4 - kufeH(s, e)) * 1.2, -0.3, 0.55) }); M.c = ramp(M.c, u.coll, 1.2); M.y = ramp(M.y, u.cyc, 6); return out(); }
    M.c = 0; M.y = o.act === 'nocyc' ? ramp(M.y, 0, 0.7) : 0; return out();
  }
  if (o.kind === 'lift') {
    if (!st.ph) st.ph = 'rest'; const ein = o.act === 'nocyc' ? 0 : clampR((/^over/.test(o.act) ? 0.32 * d : 0) + cy(bHang(e, Object.assign({}, s, { T: 0.7 * e.W, Tt: tailF(e, 0.7 * e.W) }), d)), -1, 1);
    if (st.ph === 'rest') { if (t > 0.8) st.ph = 'cyclic'; return out(); }
    if (st.ph === 'cyclic') { M.y = ramp(M.y, ein, 0.9); if (Math.abs(M.y - ein) < 0.01 && t > R.M.cyclic + 0.8) st.ph = 'raise'; return out(); }
    if (st.ph === 'raise') { M.c = ramp(M.c, 1, M.c < 0.4 ? 0.28 : 0.1); if (o.act === 'ok') M.y = ramp(M.y, clampR(cy(bHang(e, s, d)), -1, 1), 1); if (s.F[id] < 1 && M.c > 0.2) { st.ph = 'level'; M.rt = s.rol; } if (s.F[id] < 1 && s.F[iu] < 1 && M.c > 0.2) st.ph = 'up'; if (st.ph === 'level') M.t = t; return out(); }
    if (st.ph === 'level') {
      if (o.act === 'ok') { M.rt = ramp(M.rt, tr.rol, 2.6 * D2); M.y = ramp(M.y, clampR(cy(bHang(e, s, d)), -1, 1), 1.4); M.c = ramp(M.c, collRoll(e, s, iu, M.rt, Math.abs(M.rt - tr.rol) > 1e-3 ? d * 2.6 * D2 : 0, s.b1), 0.6); if (s.F[0] + s.F[1] === 0 || (Math.abs(s.rol - tr.rol) < 0.5 * D2 && Math.abs(s.p) < 2 * D2)) { st.ph = 'up'; s.z0 = s.z; } }
      else if (o.act === 'nocyc') { M.c = ramp(M.c, CH * e.W / Wref(e.a) * 1.06, 0.14); if (s.F[iu] < 1 && s.F[id] < 1) st.ph = 'up'; }
      else { M.c = ramp(M.c, CH * e.W / Wref(e.a) * 1.02, R.tOn === null || o.act === 'over' ? 0.06 : 0); if (o.act === 'overfix' && d * (s.rol + 0.5 * s.p) > -1 * D2) { if (R.tOn === null) R.tOn = t; if (t > R.tOn + o.delay) { st.ph = 'save'; R.tRe = t; } } }
      return out();
    }
    if (st.ph === 'save') { M.c = ramp(M.c, 0, 0.9); M.y = ramp(M.y, clampR(cy(tr.b), -1, 1), 2); if (M.c < 0.01 && Math.abs(s.p) < 0.01) st.ph = 'done'; return out(); }
    if (st.ph === 'done') { M.y = ramp(M.y, 0, 1); return out(); }
    if (o.act === 'nocyc') { M.c = ramp(M.c, CH * e.W / Wref(e.a) * 1.04, 0.2); return out(); } if (o.act !== 'ok') return out();
    const u = hover(s, e, { z0: s.z0, vy: clampR((1.4 - kufeH(s, e)) * 1.2, -0.3, 0.5) }); M.c = ramp(M.c, u.coll, 1.2); M.y = ramp(M.y, u.cyc, 6); return out();
  }
  if (o.kind === 'roll') {
    const q = o.side, i = q > 0 ? 1 : 0; if (!st.ph) st.ph = 'rest';
    if (st.ph === 'rest') { if (t > 0.7) st.ph = 'raise'; return out(); }
    if (st.ph === 'raise') { M.c = ramp(M.c, 0.92, R.tOn !== null ? 0 : M.c < 0.42 * e.W / Wref(e.a) ? 0.35 : 0.06); M.y = ramp(M.y, clampR(cy(o.act === 'clean' ? tr.b - 0 : tr.b + (o.bias === undefined ? 0 : o.bias * D2 * q)), -1, 1), 1); if (q * s.rol > 2 * D2) { if (R.tOn === null) R.tOn = t; } if (R.tOn !== null && t > R.tOn + o.delay) { st.ph = 'react'; R.tRe = t; } return out(); }
    if (st.ph === 'react' && s.F[0] + s.F[1] === 0 && Math.min(kufeH(s, e), 1) > 0.12 && (s.los[i] || !e.pin[i] || !e.pin[i].hold)) { st.ph = 'fly'; s.z0 = s.z; } if (st.ph === 'fly') { const u = hover(s, e, { z0: s.z0, vy: clampR((1.3 - kufeH(s, e)) * 1.2, -0.3, 0.5) }); M.c = ramp(M.c, u.coll, 1.2); M.y = ramp(M.y, u.cyc, 6); return out(); }
    if (st.ph === 'react') { const a = o.act; if (a === 'none') M.c = ramp(M.c, 0.92, 0.06); else if (a === 'left') { M.y = ramp(M.y, -q, 5); } else if (a === 'pull') { M.c = ramp(M.c, 1, 1); M.y = ramp(M.y, -q, 5); } else { M.c = ramp(M.c, 0, a === 'dump' ? 9 : 1.0); M.y = ramp(M.y, a === 'dump' ? -q : clampR(cy(tr.b) - q * 0.35 * (M.c > 0.2 ? 1 : 0), -1, 1), 4); if (M.c < 0.01 && Math.abs(s.p) < 0.01 && Math.abs(s.rol) < 2 * D2) st.ph = 'done'; } return out(); }
    M.y = ramp(M.y, 0, 1); return out();
  }
  if (o.kind === 'state') { const q = o.side; if (!st.ph) st.ph = 'state'; if (q * s.rol < 1.2 * D2) M.aus = 1; if (t > o.delay) { M.y = ramp(M.y, M.aus ? 0 : -q, 5); if (o.act !== 'left' || M.aus) M.c = ramp(M.c, 0, M.aus ? 2 : 1.0); } return out(); }
  if (o.kind === 'tilt') { st.ph = 'tilt'; e.sl = -o.side * Math.min(75, 4.5 * Math.max(0, t - 0.8)) * D2 * (M.halt ? 0 : 1) + (M.halt || 0); if (!M.halt && o.side * s.rol > (statCrit(e)(o.side > 0 ? 1 : 0) + 0.4) * D2) M.halt = e.sl; return { coll: 0, cyc: 0 }; }
  return out();
}
function schluss(s, e, o, st, R) {
  if (o.kind === 'tilt') return Math.abs(s.rol) > 62 * D2 ? 'toppled' : null; if (s.strike) { R.side = s.strike; return 'rolled'; } if (s.tail) return 'tail'; if (Math.abs(s.rol) > 50 * D2) return 'rolled';
  if (o.kind === 'state') return s.t > o.delay && o.side * s.rol < 1.2 * D2 ? 'saved' : null;
  if (o.kind === 'land' || o.kind === 'nose') { if (st.ph === 'up' && kufeH(s, e) > 1.2) return 'abort'; if (Math.abs(s.z - s.z0) > 1.6 || s.slip > 1.6) return 'slid'; if (st.ph === 'done' && Math.abs(s.vz) < 0.03) return s.slip > 0.35 ? 'slid' : s.pk > 1.15 * e.W ? 'hard' : 'ok'; return null; }
  if (o.kind === 'lift') { if (st.ph === 'done' && Math.abs(s.p) < 0.01) return 'saved'; if (o.act === 'ok') return st.ph === 'up' && kufeH(s, e) > 1.25 ? 'ok' : null; return o.act === 'nocyc' && Math.abs(s.z - s.z0) > 1.2 ? 'slid' : null; }
  if (o.kind === 'roll') { if (st.ph === 'done') return s.pk > 3 * e.W ? 'hard' : 'saved'; if (R.tOn === null && kufeH(s, e) > 0.8) return 'free'; if (kufeH(s, e) > 1.2) return 'free'; } return null;
}
function stateAt(R, t) { const f = clampR(t / R.dt, 0, R.n - 1.001), i = Math.floor(f), k = f - i, h = {}; for (const c of CHAN) h[c === 'TR' ? 'T' : c] = lerpR(R[c][i], R[c][i + 1], k); h.ph = R.PH[i]; return h; }

/* ---------- Kennfelder ---------- */
// Nötiger Ausschlag am Hang kurz bevor die untere Kufe aufsetzt (Anteil des ganzen Wegs): die Scheibe steht so, dass der Hubschrauber nicht bergab zieht
function cycNeed(o, deg) { const e = envOf(Object.assign({}, DEF, o, { slope: deg })), d = Math.sign(e.sl) || o.up || 1, i = d > 0 ? 1 : 0; let T = 0.85 * e.W, b = 0; for (let k = 0; k < 40; k++) { const s = { rol: -e.sl, T, Tt: tailF(e, T), vz: 0 }; b = bHang(e, s, d); const A = momP(e, i, -e.sl, 0, b), B = momP(e, i, -e.sl, T, b); T += 0.35 * (clampR(-A.sum / ((B.sum - A.sum) / T), 0.4 * e.W, 1.05 * e.W) - T); } return { cyc: d * (b - BLOW * e.w) / e.a.bm, T: T / e.W }; }
function slopeMax(o) { let a = 0, b = 25; for (let k = 0; k < 24; k++) { const m = (a + b) / 2; if (cycNeed(o, m).cyc > 1) b = m; else a = m; } return a; }
// Grenzen der Rettung: grösste Rollrate (°/s) je Rollwinkel, bei der die Reaktion noch reicht
function rateMax(o, r0, act) { const f = p => flight(Object.assign({}, o, { kind: 'state', act, r0, p0: p })).end === 'saved'; if (!f(0)) return -1; let a = 0, b = 60; if (f(b)) return b; for (let k = 0; k < 7; k++) { const m = (a + b) / 2; if (f(m)) a = m; else b = m; } return a; }
if (typeof module !== 'undefined') module.exports = { ART, NICK, TRAP, DEF, NEW, envOf, step, flight, stateAt, momP, critAng, statCrit, cycNeed, slopeMax, rateMax, kufeH, spitze, trimOf, hover, collFor, thrQ, G, D2, KTM, FTM, CHAN };
