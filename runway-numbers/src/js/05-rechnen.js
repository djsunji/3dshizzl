// Rechenkern (auch mit node prüfbar): Erdmagnetfeld nach Jahr und Ort, Pistennummern, Jahr des Wechsels, Aufgaben.
// Längen: Ost plus. Winkel in Grad. Missweisung (Variation): Ost plus. Missweisende Richtung = rechtweisende − Variation.
const RAD = Math.PI / 180, cl = (v, a, b) => Math.max(a, Math.min(b, v)), sinD = a => Math.sin(a * RAD), cosD = a => Math.cos(a * RAD);
const sm = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const n360 = a => ((a % 360) + 360) % 360, n180 = a => { const b = n360(a); return b > 180 ? b - 360 : b; };
const vOf = ll => { const p = ll[0] * RAD, l = ll[1] * RAD; return [Math.cos(p) * Math.cos(l), Math.sin(p), -Math.cos(p) * Math.sin(l)]; };
const llOf = v => [Math.atan2(v[1], Math.hypot(v[0], v[2])) / RAD, Math.atan2(-v[2], v[0]) / RAD];

/* ---------- Magnetfeld ---------- */
// FELD (04-feld.js): { y: [Epochen], n: höchster Grad, c: [je Epoche g, h für n = 1 …, m = 0 … n] }. Zwischen den Epochen linear.
const Y0 = FELD.y[0], Y1 = FELD.y[FELD.y.length - 1];
function coefAt(year) {
  const y = cl(year, Y0, Y1); let k = 1; while (k < FELD.y.length - 1 && y > FELD.y[k]) k++;
  const a = FELD.c[k - 1], b = FELD.c[k], u = (y - FELD.y[k - 1]) / (FELD.y[k] - FELD.y[k - 1]); return a.map((v, i) => v + (b[i] - v) * u);
}
// Schmidt-Legendre einer geozentrischen Breite; einmal rechnen, für viele Längen und Jahre brauchen
function legendre(ct, st, N) {
  const P = [[1]], D = [[0]];
  for (let n = 1; n <= N; n++) { P[n] = []; D[n] = [];
    for (let m = 0; m <= n; m++) {
      if (m === n) { const k = n === 1 ? 1 : Math.sqrt((2 * n - 1) / (2 * n)); P[n][n] = k * st * P[n - 1][n - 1]; D[n][n] = k * (st * D[n - 1][n - 1] + ct * P[n - 1][n - 1]); }
      else { const k = Math.sqrt(n * n - m * m), q = Math.sqrt((n - 1) * (n - 1) - m * m), p2 = m <= n - 2 ? P[n - 2][m] : 0, d2 = m <= n - 2 ? D[n - 2][m] : 0; P[n][m] = ((2 * n - 1) * ct * P[n - 1][m] - q * p2) / k; D[n][m] = ((2 * n - 1) * (ct * D[n - 1][m] - st * P[n - 1][m]) - q * d2) / k; }
    } }
  return { P, D };
}
function field(ll, year, coef) {
  const c = coef || coefAt(year), la = cl(ll[0], -89.9999, 89.9999), a = 6378.137, f = 1 / 298.257223563, e2 = f * (2 - f), sl = sinD(la), R = a / Math.sqrt(1 - e2 * sl * sl), px = R * cosD(la), pz = R * (1 - e2) * sl, r = Math.hypot(px, pz), gc = Math.atan2(pz, px), st = Math.cos(gc), L = legendre(Math.sin(gc), st, FELD.n);
  let X = 0, Y = 0, Z = 0, i = 0;
  for (let n = 1; n <= FELD.n; n++) { const q = Math.pow(6371.2 / r, n + 2); for (let m = 0; m <= n; m++) { const g = c[i++], h = c[i++], cm = cosD(m * ll[1]), sn = sinD(m * ll[1]); X += q * (g * cm + h * sn) * L.D[n][m]; Y += q * m * (g * sn - h * cm) * L.P[n][m] / st; Z -= q * (n + 1) * (g * cm + h * sn) * L.P[n][m]; } }
  const psi = gc - la * RAD, x = X * Math.cos(psi) - Z * Math.sin(psi), z = X * Math.sin(psi) + Z * Math.cos(psi), H = Math.hypot(x, Y);
  return { x, y: Y, z, h: H, d: Math.atan2(Y, x) / RAD, i: Math.atan2(z, H) / RAD, f: Math.hypot(H, z) };
}
const varAt = (ll, year) => field(ll, year).d;
// Magnetischer Pol (Feld senkrecht): das Horizontalfeld als Vektor auf der Kugel wird null (Newton im Raum, auch am geographischen Pol stetig)
function dipPole(year, start) {
  const c = coefAt(year); let v = vOf(start || [80, -100]); const hv = v => { const ll = llOf(v), f = field(ll, year, c), p = ll[0] * RAD, l = ll[1] * RAD, n = [-Math.sin(p) * Math.cos(l), Math.cos(p), Math.sin(p) * Math.sin(l)], e = [-Math.sin(l), 0, -Math.cos(l)]; return n.map((q, i) => q * f.x + e[i] * f.y); };
  for (let k = 0; k < 40; k++) {
    let a = Math.abs(v[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; const dv = a[0] * v[0] + a[1] * v[1] + a[2] * v[2]; a = a.map((q, i) => q - dv * v[i]); const L = Math.hypot(...a); a = a.map(q => q / L); const b = [v[1] * a[2] - v[2] * a[1], v[2] * a[0] - v[0] * a[2], v[0] * a[1] - v[1] * a[0]];
    const pr = w => { const h = hv(w); return [h[0] * a[0] + h[1] * a[1] + h[2] * a[2], h[0] * b[0] + h[1] * b[1] + h[2] * b[2]]; }, mv = (s, t) => { const w = v.map((q, i) => q + a[i] * s + b[i] * t), l = Math.hypot(...w); return w.map(q => q / l); };
    const E = 1e-3, o = pr(v), p = pr(mv(E, 0)), q = pr(mv(0, E)), J = [(p[0] - o[0]) / E, (q[0] - o[0]) / E, (p[1] - o[1]) / E, (q[1] - o[1]) / E], det = J[0] * J[3] - J[1] * J[2]; let s = -(J[3] * o[0] - J[1] * o[1]) / det, t = -(J[0] * o[1] - J[2] * o[0]) / det; const len = Math.hypot(s, t); if (len > 0.1) { s *= 0.1 / len; t *= 0.1 / len; }
    v = mv(s, t); if (len < 1e-7) break;
  }
  return llOf(v);
}
const distKm = (a, b) => { const p = vOf(a), q = vOf(b); return Math.atan2(Math.hypot(p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]), p[0] * q[0] + p[1] * q[1] + p[2] * q[2]) * 6371.2; };

/* ---------- Pistennummern ---------- */
// ganze Zahl, die einem Zehntel der missweisenden Richtung am nächsten ist; 0 heisst 36
const numOf = mag => { const k = Math.round(n360(mag) / 10 + 1e-9) % 36; return k === 0 ? 36 : k; }, opp = k => k > 18 ? k - 18 : k + 18;
const p2 = k => String(k).padStart(2, '0'), pairT = k => { const a = Math.min(k, opp(k)); return p2(a) + '/' + p2(opp(a)); };
// Abweichung der gemalten Nummer von der Richtung (Grad, rechts plus)
const offOf = (num, mag) => n180(mag - num * 10);
// Zürich: rechtweisende Richtung aus den Schwellen (fms/); old = gemalte Nummern, neu = bewilligte Nummern (BAZL, 30.1.2024)
const ZRH = [47.458, 8.548];
const thr = (a, b) => { const dn = (b[0] - a[0]) * 111.19, de = (b[1] - a[1]) * 111.32 * cosD(ZRH[0]); return n360(Math.atan2(de, dn) / RAD); };
const RWS = [
  { id: '10', a: [47.4589, 8.53747], b: [47.4566, 8.57045], len: 2500, old: 10, neu: 9 },
  { id: '14', a: [47.4831, 8.53473], b: [47.4613, 8.56446], len: 3300, dt: 150, old: 14, neu: 13 },
  { id: '16', a: [47.4756, 8.53595], b: [47.4454, 8.55673], len: 3700, old: 16, neu: 15 },
]; for (const r of RWS) r.dt = r.dt || 0, r.tt = thr(r.a, r.b);
// Lage im Landesnetz LV95 (Näherung swisstopo, rund 1 m), m ab 2 683 650 / 1 256 970; Gitter-Nord liegt GC Grad rechts von rechtweisend Nord
const lv95 = ll => { const p = (ll[0] * 3600 - 169028.66) / 1e4, l = (ll[1] * 3600 - 26782.5) / 1e4; return [2600072.37 + 211455.93 * l - 10938.51 * l * p - 0.36 * l * p * p - 44.54 * l ** 3 - 2683650, 1200147.07 + 308807.95 * p + 3745.25 * l * l + 76.63 * p * p - 194.56 * l * l * p + 119.79 * p ** 3 - 1256970]; };
const GC = (() => { const a = lv95(ZRH), b = lv95([ZRH[0] + 0.02, ZRH[1]]); return -Math.atan2(b[0] - a[0], b[1] - a[1]) / RAD; })();
const magOf = (r, year) => n360(r.tt - varAt(ZRH, year));
// Erstes Jahr, in dem die Richtung um mehr als lim Grad von der Nummer abweicht (null: nie im Zeitraum)
function yearPast(tt, ll, num, lim) { const f = y => Math.abs(offOf(num, tt - varAt(ll, y))) - lim; let a = Y1; if (f(Y1) <= 0) return null; while (a > Y0 && f(a) > 0) a -= 1; if (a <= Y0) return Y0; let b = a + 1; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; f(m) > 0 ? b = m : a = m; } return (a + b) / 2; }

/* ---------- Aufgaben ---------- */
const p3 = a => { const k = Math.round(n360(a)) % 360; return String(k === 0 ? 360 : k).padStart(3, '0') + '°'; }, ewT = v => { const k = Math.round(Math.abs(v)); return k ? k + '°' + (v > 0 ? 'E' : 'W') : '0°'; };
const QTYPES = ['name', 'true', 'other', 'drift', 'track'];
function makeQuestion(rnd, type) {
  type = type || QTYPES[Math.floor(rnd() * QTYPES.length)]; const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)); let q, good, bad, why, m, v;
  do { m = ri(1, 360); } while (m % 10 === 5); const k = numOf(m), w = x => numOf(x * 10);
  if (type === 'name') { q = `A runway has a magnetic direction of ${p3(m)}. Which number is painted at its start?`; good = p2(k); bad = [w(k + 1), w(k - 1 || 36), opp(k)].map(p2); why = `${p3(m)} ÷ 10 = ${(m / 10).toFixed(1)}, rounded to the nearest whole number: ${p2(k)}.`; }
  else if (type === 'true') { do { v = ri(-20, 20); } while (Math.abs(v) < 6); const t = n360(m + v); q = `Runway direction ${p3(t)} true, variation ${ewT(v)}. What is the runway number?`; good = p2(k); bad = [numOf(t), numOf(t + v), opp(k), w(k + 1), w(k - 1 || 36)].map(p2); why = `Magnetic = true ${v > 0 ? '−' : '+'} ${Math.abs(v)}° = ${p3(m)}. Divided by 10 and rounded: ${p2(k)}.`; }
  else if (type === 'other') { q = `You take off from runway ${p2(k)}. Which number stands at the far end, for the opposite direction?`; good = p2(opp(k)); bad = [w(opp(k) + 1), w(opp(k) - 1 || 36), k].map(p2); why = `The other direction differs by 180°, so the number differs by 18: ${p2(k)} ${k > 18 ? '−' : '+'} 18 = ${p2(opp(k))}.`; }
  else if (type === 'drift') { const e = rnd() < 0.5 ? 1 : -1, d = ri(6, 12), t0 = numOf(m), o = n360(t0 * 10 - e * ri(-1, 1)), nw = n360(o - e * d), g = numOf(nw); if (Math.round(nw) % 10 === 5 || g === t0) return makeQuestion(rnd, type); q = `A runway was ${p3(o)} magnetic when it was numbered ${p2(t0)}. Since then the variation has moved ${d}° to the ${e > 0 ? 'east' : 'west'}. Which number fits now?`; good = p2(g); bad = [numOf(o + e * d), t0, opp(g), w(g + 2)].map(p2); why = `Variation more ${e > 0 ? 'easterly' : 'westerly'}: the magnetic direction ${e > 0 ? 'falls' : 'rises'}. ${p3(o)} ${e > 0 ? '−' : '+'} ${d}° = ${p3(nw)}, so ${p2(g)}.`; }
  else { const off = ri(-4, 4) || 3, mm = n360(k * 10 + off); q = `You line up on runway ${p2(k)}. The chart gives a runway track of ${p3(mm)} magnetic. What should the compass system show?`; good = p3(mm); bad = [p3(k * 10), p3(mm + 180), p3(k * 10 - off)]; why = `The number is rounded. The heading must match the published track, ${p3(mm)}, and not ${p3(k * 10)}.`; }
  const o = []; for (const b of [...bad, ...(type === 'track' ? [p3(k * 10 + 10), p3(k * 10 - 10)] : [w(k + 3), w(k + 5)].map(p2))]) if (b !== good && !o.includes(b) && o.length < 3) o.push(b);
  const a = [good, ...o]; for (let i = 3; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return { type, q, a, c: a.indexOf(good), why };
}
if (typeof module !== 'undefined') module.exports = { RAD, vOf, llOf, field, varAt, dipPole, distKm, numOf, lv95, GC, opp, pairT, offOf, RWS, ZRH, magOf, yearPast, makeQuestion, QTYPES, n360, n180, p3, p2, Y0, Y1 };
