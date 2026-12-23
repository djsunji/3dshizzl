// Rechenkern: Abwind und Bodenstrahl, loser Schnee oder Staub, Wolke im Gitter, Sicht zum Bezugspunkt, alle Flüge. Auch mit node prüfbar.
// x nach vorn, z nach rechts, y nach oben, Meter und Sekunden. Der Aufsetzpunkt liegt bei (0, 0). Lehrwerte, keine Angaben aus einem Flughandbuch.
const FTM = 0.3048, KTM = 0.514444, FPM = 1 / 0.00508, G = 9.81, D2 = Math.PI / 180;
const clampR = (v, a, b) => v < a ? a : v > b ? b : v, lerpR = (a, b, u) => a + (b - a) * u, sst = (a, b, v) => { const u = clampR((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
// R Rotorradius, m0 Masse, hub Höhe der Nabe, spur halbe Spur, eye Auge des Piloten (rechts), ramp: Hang am Boden
const HELI = {
  h125: { n: 'H125', R: 5.35, m: 2100, m0: 1500, m1: 2370, hub: 3.3, spur: 1.08, eye: [1.5, 1.95, 0.36], gear: 'skids' },
  uh60: { n: 'UH-60L', R: 8.18, m: 8000, m0: 6000, m1: 9980, hub: 3.75, spur: 1.36, eye: [2.66, 1.98, 0.56], gear: 'wheels' },
};
const dl = (k, m) => m * G / (Math.PI * HELI[k].R * HELI[k].R);                       // Kreisflächenbelastung (N/m²)
const viH = (k, m, rho) => Math.sqrt(dl(k, m) / (2 * rho));                          // Abwind an der Scheibe im Schwebeflug
// Untergrund: ut Wind am Boden, ab dem er aufwirbelt (m/s); q Ergiebigkeit; lay Vorrat; ws Sinken der Teilchen (m/s)
const SURF = {
  powder: { n: 'Fresh powder', site: 'snow', ut: 4.5, q: 0.6, lay: 1.3, ws: 0.55 }, settled: { n: 'Settled snow', site: 'snow', ut: 8.5, q: 0.5, lay: 0.6, ws: 0.8 }, crust: { n: 'Wet or icy snow', site: 'snow', ut: 17, q: 0.15, lay: 0.2, ws: 1.2 },
  dust: { n: 'Fine dust', site: 'sand', ut: 5, q: 0.55, lay: 40, ws: 0.12 }, sand: { n: 'Coarse sand', site: 'sand', ut: 8, q: 0.6, lay: 40, ws: 1.8 }, gravel: { n: 'Watered gravel', site: 'sand', ut: 15, q: 0.12, lay: 0.15, ws: 1 },
};
const SITEOF = s => SURF[s].site;
const RHO = { snow: 1.06, sand: 1.12 };
// Gelände: um den Landeplatz eben, im Schneegebiet steigt der Hang ab 260 m vor dem Platz (Übung im flachen Licht)
const slopeH = (x, z) => { const u = Math.max(0, x - 260 + 0.0004 * z * z); return 0.16 * u * u / (u + 90); };
const gH = (site, x, z) => site === 'snow' ? slopeH(x, z) : 0;
// Bezugspunkte: halbrechts vor dem Aufsetzpunkt, innerhalb des Rotorkreises um das Auge gut sichtbar
const REF = { h125: [6.8, 0.5, 4.3], uh60: [10, 0.6, 6.2] };

/* ---------- Strömung unter und neben dem Rotor ---------- */
// s: { k, vi, x, z, h, V (Fahrt gegen die Luft), wx, wz }. Liefert die Kenngrössen einmal je Schritt
function flowOf(s) {
  const D = HELI[s.k], R = D.R, H = Math.max(D.hub, s.h + D.hub), V = Math.hypot(s.vx - s.wx, s.vz - s.wz), vh = s.vi * (s.T === undefined ? 1 : Math.sqrt(clampR(s.T, 0, 1.5)));
  const vf = Math.sqrt(-V * V / 2 + Math.sqrt(V * V * V * V / 4 + vh * vh * vh * vh)), w = 2 * vf, hr = Math.max(0, H / R - 0.6), kH = 1 / (1 + Math.pow(hr / 3.1, 2.1)), kV = 1 / (1 + Math.pow(V / (0.6 * vh + 0.01), 4));
  const sk = Math.min(1.8 * H, H * V / Math.max(1, w * 0.8)), ex = V > 0.05 ? (s.wx - s.vx) / V : 0, ez = V > 0.05 ? (s.wz - s.vz) / V : 0;
  return { R, H, V, vh, vf, w, U: w * kH * kV, cx: s.x + ex * sk, cz: s.z + ez * sk, hx: s.x, hz: s.z, wx: s.wx, wz: s.wz, rp: 1.2 * R + 0.12 * H, rc: 1.9 * R + Math.min(1.6 * R, 0.3 * H), yc: 0.72 * R + 0.12 * Math.min(H, 3 * R), kr: kV / (1 + Math.pow(H / (2.6 * R), 3)) };
}
const ETAB = new Float32Array(1025); for (let i = 0; i <= 1024; i++) ETAB[i] = Math.exp(-i / 128); const ex = q => q >= 8 ? 0 : ETAB[(q * 128 + 0.5) | 0];
// Luftgeschwindigkeit am Punkt: Abwind im Strahl, Bodenstrahl nach aussen, Wirbel am Rand, Ansaugen von oben, Wind
function velAt(F, x, y, z, o) {
  const dx = x - F.cx, dz = z - F.cz, r = Math.sqrt(dx * dx + dz * dz) + 1e-4, R = F.R, g = r < F.rp ? r / F.rp : F.rp / r, de = 0.2 * R + 0.1 * r, q = y / de;
  let vr = F.U * g * ex(q * q * 0.9), vy = 0; const a = r - F.rc, b = y - F.yc, s = 0.95 * R, e = ex((a * a + b * b) / (2 * s * s)) * F.w * 0.62 * F.kr / s; vr += -b * e; vy += a * e;
  if (y < F.H) { const t = y / F.H, ux = x - lerpR(F.cx, F.hx, t), uz = z - lerpR(F.cz, F.hz, t), rr = Math.sqrt(ux * ux + uz * uz) / R; if (rr < 1.15) vy -= F.w * (0.55 + 0.45 * (1 - t)) * Math.min(1, y / (0.5 * R)) * (1 - sst(0.75, 1.15, rr)); }
  else { const ux = x - F.hx, uz = z - F.hz, rr = Math.sqrt(ux * ux + uz * uz + (y - F.H) * (y - F.H)) / R + 0.05; if (rr < 3.2) { const f = F.vf / (0.8 + 2 * rr * rr); vy -= f * 0.9; if (rr > 0.6) { vr -= f * 0.5; } } }
  const wk = 0.45 + 0.55 * Math.min(1, y / 10); o[0] = vr * dx / r + F.wx * wk; o[1] = y < 0.4 ? Math.max(0, vy) : vy; o[2] = vr * dz / r + F.wz * wk; return o;
}
const uGround = (F, r) => F.U * (r < F.rp ? r / F.rp : F.rp / r);

/* ---------- Wolke: Dichte (Auslöschung 1/m) im Gitter, loser Belag am Boden ---------- */
const NX = 46, NY = 14, NZ = 40, NN = NX * NY * NZ, BMAX = 1.6;
const gridOf = k => { const c = 2.5 * HELI[k].R / 5.35; return { c, cy: 2.3 * HELI[k].R / 5.35, x0: -27.5 * c, z0: -20 * c, X: NX * c, Y: NY * 2.3 * HELI[k].R / 5.35, Z: NZ * c }; };
class Wolke {
  constructor(k, surf) { this.k = k; this.su = SURF[surf]; this.g = gridOf(k); this.d = new Float32Array(NN); this.n = new Float32Array(NN); this.L = new Float32Array(NX * NZ).fill(1); this.hot = false; this.o = [0, 0, 0]; this.b = null; }
  step(F, dt) {
    const g = this.g, c = g.c, cy = g.cy, d = this.d, n = this.n, o = this.o, su = this.su, L = this.L; let on = false, mx = 0; const B = this.b || [NX, -1, 0, 0, NZ, -1];
    // Aufwirbeln: Überschuss des Bodenwinds über die Schwelle
    for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) {
      const j = k * NX + i; if (L[j] <= 0) continue; const x = g.x0 + (i + 0.5) * c, z = g.z0 + (k + 0.5) * c, dx = x - F.cx, dz = z - F.cz, r = Math.sqrt(dx * dx + dz * dz) + 1e-4, u = uGround(F, r), ux = u * dx / r + F.wx * 0.35, uz = u * dz / r + F.wz * 0.35, v = Math.sqrt(ux * ux + uz * uz); if (v <= su.ut) continue;
      const q = su.q * Math.min(2.4, (v * v / (su.ut * su.ut) - 1) * 0.42), e = Math.min(q * dt, L[j] * su.lay * 9); const l = Math.min(1, L[j] * 3); d[k * NX * NY + i] = Math.min(BMAX, d[k * NX * NY + i] + e * l * 0.55); L[j] = Math.max(0, L[j] - e * l * 0.095 / su.lay); on = true; if (i < B[0]) B[0] = i; if (i > B[1]) B[1] = i; if (k < B[4]) B[4] = k; if (k > B[5]) B[5] = k;
    }
    if (!on && !this.hot) return 0;
    // Mitnehmen (rückwärts verfolgt), Absinken, Verdünnen
    const fade = Math.exp(-dt * 0.035), q0 = dt * 1.35 * F.w + 1.5, da = Math.ceil(q0 / c), db = Math.ceil(q0 / cy), i0 = Math.max(0, B[0] - da), i1 = Math.min(NX - 1, B[1] + da), j1 = Math.min(NY - 1, B[3] + db), k0 = Math.max(0, B[4] - da), k1 = Math.min(NZ - 1, B[5] + da), M = [NX, -1, 0, 0, NZ, -1]; n.fill(0);
    for (let k = k0; k <= k1; k++) { const z = g.z0 + (k + 0.5) * c; for (let j = 0; j <= j1; j++) { const y = (j + 0.5) * cy; for (let i = i0; i <= i1; i++) {
      const x = g.x0 + (i + 0.5) * c; velAt(F, x, y, z, o); let a = i - o[0] * dt / c, b = j - (o[1] - su.ws) * dt / cy, e = k - o[2] * dt / c; const q = (k * NY + j) * NX + i;
      if (a < 0 || e < 0 || a > NX - 1.001 || e > NZ - 1.001 || b > NY - 1.001) { continue; } if (b < 0) b = 0; const ia = a | 0, ib = b | 0, ic = e | 0, fa = a - ia, fb = b - ib, fc = e - ic, p = (ic * NY + ib) * NX + ia, s = NX * NY;
      const v = ((d[p] * (1 - fa) + d[p + 1] * fa) * (1 - fb) + (d[p + NX] * (1 - fa) + d[p + NX + 1] * fa) * fb) * (1 - fc) + ((d[p + s] * (1 - fa) + d[p + s + 1] * fa) * (1 - fb) + (d[p + s + NX] * (1 - fa) + d[p + s + NX + 1] * fa) * fb) * fc; const w = v * fade; if (w < 0.0015) continue; n[q] = w; if (w > mx) mx = w; if (i < M[0]) M[0] = i; if (i > M[1]) M[1] = i; if (j > M[3]) M[3] = j; if (k < M[4]) M[4] = k; if (k > M[5]) M[5] = k;
    } } }
    this.d = n; this.n = d; this.hot = mx > 0.003; this.b = this.hot ? M : null; return mx;
  }
  at(x, y, z) { const g = this.g; return probe(this.d, g, x, y, z); }
}
function probe(d, g, x, y, z) { const a = (x - g.x0) / g.c - 0.5, b = Math.max(0, y / g.cy - 0.5), e = (z - g.z0) / g.c - 0.5; if (a < 0 || e < 0 || a >= NX - 1 || e >= NZ - 1 || b >= NY - 1) return 0; const i = a | 0, j = b | 0, k = e | 0, fa = a - i, fb = b - j, fc = e - k, p = (k * NY + j) * NX + i, s = NX * NY, m = q => (d[q] * (1 - fa) + d[q + 1] * fa) * (1 - fb) + (d[q + NX] * (1 - fa) + d[q + NX + 1] * fa) * fb; return m(p) * (1 - fc) + m(p + s) * fc; }
// Durchsicht (0 … 1) vom Auge zum Punkt. Sichtweite: schräg zum Punkt, wenn er verdeckt ist, sonst flach voraus; der Umriss ist bei 5 % Kontrast gerade noch zu sehen
function durchsicht(d, g, e, p) { const dx = p[0] - e[0], dy = p[1] - e[1], dz = p[2] - e[2], L = Math.hypot(dx, dy, dz), m = Math.max(6, Math.ceil(L / 1.2)); let t = 0; for (let i = 0; i < m; i++) { const u = (i + 0.5) / m; t += probe(d, g, e[0] + dx * u, e[1] + dy * u, e[2] + dz * u); } return Math.exp(-t * L / m); }
function sichtweite(d, g, e, p) { const L = Math.hypot(p[0] - e[0], p[1] - e[1], p[2] - e[2]) || 1, ux = (p[0] - e[0]) / L, uy = (p[1] - e[1]) / L, uz = (p[2] - e[2]) / L, h = Math.hypot(ux, uz) || 1; let t = 0, s = 0; for (let q = 0.5; q < L; q++) { t += probe(d, g, e[0] + ux * q, e[1] + uy * q, e[2] + uz * q); if (t > 3) return q; } t = 0; while (s < 140) { t += probe(d, g, e[0] + ux / h * (s + 0.5), Math.max(0.8, e[1] - 0.04 * s), e[2] + uz / h * (s + 0.5)); s += 1; if (t > 3) return s; } return t < 0.02 ? 9999 : s * 3 / t; }

/* ---------- Flüge ---------- */
const KIND = {
  nohov: { react: ['ok'] }, high: { react: ['ok'] }, run: { react: ['ok'] }, low: { react: ['stay', 'go'] }, dep: { react: ['max', 'slow'] }, flat: { react: ['on', 'turn'] }, hold: { react: ['ok'] },
};
const CHAN = ['x', 'z', 'h', 'vx', 'vz', 'vy', 'psi', 'pit', 'rol', 'th', 'vis', 'tr', 'be', 'spd'];
const NEW = () => ({ t: 0, x: 0, z: 0, h: 0, vx: 0, vz: 0, vy: 0, psi: 0, pit: 0, rol: 0, th: 1, vis: 9999, tr: 1, be: 0, spd: 0, ax: 0, az: 0 });
const HD = { k: 'h125', kind: 'nohov', react: 'ok', surf: 'powder', wk: 0, wd: 0, hh: 15, ang: 11, kt: 0, h0: 3, flat: 0, far: 0 };
const rollMax = k => { const D = HELI[k]; let a = 0; while (a < 1.3 && D.hub * Math.cos(a) - (D.R - D.spur) * Math.sin(a) > 0) a += 0.004; return a; };
// Auge und Bezugspunkt in der Welt
function eyeOf(k, s) { const e = HELI[k].eye, c = Math.cos(s.psi), q = Math.sin(s.psi), sp = Math.sin(s.pit); const ex = e[0] * Math.cos(s.pit) - (e[1] - 1.2) * sp, ey = e[1] + e[0] * sp; return [s.x + ex * c - e[2] * q, s.h + ey, s.z + ex * q + e[2] * c]; }
// far: Bezugspunkt weit vorn, ausserhalb der Rotorscheibe
const refOf = o => { const r = REF[o.k]; return o.far ? [r[0] * 3.1, r[1], r[2] * 2.2] : r; };
// Ein Schritt der Bewegung: gewünschte Beschleunigungen → Fahrt, Weg, Lage
function move(s, ax, ay, az, dt) {
  const f = 1 - Math.exp(-dt * 3.2); s.ax += (ax - s.ax) * f; s.az += (az - s.az) * f; s.ay = (s.ay || 0) + (ay - (s.ay || 0)) * (1 - Math.exp(-dt * 5)); s.vx += s.ax * dt; s.vz += s.az * dt; s.vy += s.ay * dt; s.x += s.vx * dt; s.z += s.vz * dt; s.h += s.vy * dt;
  s.pit += (clampR(-s.ax / G - 0.0021 * s.vx, -0.35, 0.3) + 0.03 - s.pit) * (1 - Math.exp(-dt * 4)); s.rol += (clampR(s.az / G, -0.5, 0.5) - s.rol) * (1 - Math.exp(-dt * 4)); s.th = clampR(1 + s.ay / G, 0, 1.5);
}
function flight(opt) {
  const o = Object.assign({}, HD, opt), D = HELI[o.k], m = o.mass || D.m, rho = RHO[SITEOF(o.surf)], vi = viH(o.k, m, rho), dt = 0.05, W = new Wolke(o.k, o.surf), g = W.g, k = o.kind, wx = -o.wk * KTM * Math.cos(o.wd * D2), wz = -o.wk * KTM * Math.sin(o.wd * D2), s = NEW(), rf = refOf(o), sf = D.R / 5.35;
  const R = { o, vi, T: [], PH: [], dt, n: 0, tCl: null, tIn: null, tLost: null, tRe: null, tTD: null, tClr: null, tUp: null, tGo: null, tEnd: 0, end: 'none', frames: [], fdt: 0.2, g, minVis: 9999, minTr: 1 }; for (const c of CHAN) R[c] = [];
  let ph = 'app', t = 0, tp = 0, last = 0, seen = true, dead = false, mxd = 0, tail = 0; const phase = p => { ph = p; tp = t; };
  const tan = Math.tan(o.ang * D2), aD = o.k === 'uh60' ? 1.65 : 1.35, vA = Math.sqrt(2 * aD * 1);
  if (k === 'nohov' || k === 'run') { s.x = k === 'run' ? -95 : o.k === 'uh60' ? -118 : -105; s.vx = k === 'run' ? 13.5 : Math.sqrt(2 * aD * -s.x) * 0.98; s.h = -s.x * (k === 'run' ? 0.105 : tan); s.vy = -s.vx * (k === 'run' ? 0.105 : tan); }
  else if (k === 'high') { s.x = -80; s.vx = 9; s.h = o.hh + 9; } else if (k === 'low') { s.x = -78; s.vx = 7.5; s.h = 12.6; s.vy = -1.2; }
  else if (k === 'dep') { phase('gnd'); s.x = 0; s.h = 0; s.th = 0.35; } else if (k === 'flat') { s.x = -160; s.vx = 26; s.h = 27; } else if (k === 'hold') { s.h = o.h0; s.vx = o.kt * KTM; s.x = o.kt ? g.x0 + 6 : 0; phase('hold'); }
  s.pit = k === 'dep' ? 0 : 0.03 - 0.0021 * s.vx;
  const TM = k === 'hold' ? (o.kt ? Math.min(30, (g.X - 12) / (o.kt * KTM)) : 24) : 90, go = why => { R.tGo = t; R.end = 'away'; phase('go'); }; let hb = 0, bias = 0, layer = 1;
  const under = () => { let a = 0, c = 0; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = g.x0 + (i + 0.5) * g.c, z = g.z0 + (j + 0.5) * g.c; if (Math.hypot(x - rf[0] * 0.5, z - rf[2] * 0.5) < 2.1 * D.R) { a += W.L[j * NX + i]; c++; } } return a / c; };
  const rec = () => { for (const c of CHAN) R[c].push(s[c]); R.T.push(t); R.PH.push(ph); R.n++; if (R.n % 4 === 1) { const f = new Uint8Array(NN), d = W.d, l = new Uint8Array(NX * NZ); if (W.hot) for (let i = 0; i < NN; i++) f[i] = Math.sqrt(d[i] / BMAX) * 255 + 0.5; for (let i = 0; i < l.length; i++) l[i] = W.L[i] * 255; R.frames.push(W.hot ? [f, l] : [null, l]); } };
  rec();
  while (t < TM) {
    t = R.n * dt; const lost = !seen, gz = gH(SITEOF(o.surf), s.x, s.z), pd = (z, v, w, d) => clampR((z) * w + v * d, -2.2, 2.2);
    if (dead) { s.th = Math.max(0, s.th - dt * 0.7); s.roll = 0; }
    else if (ph === 'app') {
      if (k === 'nohov') { const d = Math.max(0, -s.x), v = Math.sqrt(2 * aD * d), vh = -Math.max(0.35, v * tan); move(s, clampR((v - s.vx) * 1.6, -2.4, 1) - aD * (d > 0.4 ? 1 : 0), clampR((vh - s.vy) * 2.2 + (Math.max(0, d * tan) - s.h) * 1.1, -2.2, 2.2), pd(-s.z, -s.vz, 0.5, 1.2), dt); if (o.far && lost && s.h > 0.5) go(); }
      else if (k === 'run') { const d = Math.max(0, -s.x), v = Math.max(8.2, Math.sqrt(2 * 0.62 * (d + 54))); move(s, clampR((v - s.vx) * 1.2, -1.2, 1), clampR((-Math.max(0.45, s.vx * 0.105 * sst(0, 26, d + 6)) - s.vy) * 2 + (d * 0.105 - s.h) * 0.8, -2, 2), pd(-s.z, -s.vz, 0.5, 1.2), dt); }
      else if (k === 'high') { const d = Math.max(0, -s.x), v = Math.min(9, Math.sqrt(2 * 0.6 * d)); move(s, clampR((v - s.vx) * 1.4, -1.6, 1), clampR((o.hh + d * 0.09 - s.h) * 0.25 - s.vy * 0.9, -1.5, 1.5), 0, dt); if (d < 0.6 && s.vx < 0.5) phase('blow'); }
      else if (k === 'low') { const d = Math.max(0, -s.x), v = Math.min(9, Math.sqrt(2 * 0.36 * d)); move(s, clampR((v - s.vx) * 1.4, -1.8, 1), clampR((2.6 + d * 0.13 - s.h) * 0.6 - s.vy * 1.3, -1.6, 1.6), pd(-s.z, -s.vz, 0.5, 1.2), dt); if (lost) phase('drift'); else if (d < 0.5 && s.vx < 0.4 && t - tp > 26) phase('sink'); }
      else if (k === 'flat') { const th = s.h - gz; move(s, clampR((26 - s.vx) * 0.6, -1, 1), clampR((27 - s.h) * 0.2 - s.vy * 0.9, -1, 1), 0, dt); if (o.react === 'turn' && th < 25) { R.tRe = t; phase('turn'); } if (th < 0.6) { R.tTD = t; R.end = 'cfit'; dead = true; s.vx = s.vy = 0; } }
    } else if (ph === 'blow') {
      move(s, pd(-s.x, -s.vx, 0.4, 1.1), clampR((o.hh - s.h) * 0.3 - s.vy, -1.2, 1.2), pd(-s.z, -s.vz, 0.4, 1.1), dt); if (R.n % 8 === 0) layer = under(); if (s.tr > 0.5 && ((t - tp > 5 && layer < 0.3) || (t - tp > 8 && mxd < 0.06))) { R.tClr = t; phase('sink'); } else if (t - tp > 34) go();
    } else if (ph === 'sink') { const v = -lerpR(0.45, 2.1, sst(1, 11, s.h)); move(s, pd(-s.x, -s.vx, 0.5, 1.3), (v - s.vy) * 1.8, pd(-s.z, -s.vz, 0.5, 1.3), dt); if (lost && s.h > 0.8) { if (k === 'high') go(); else phase('drift'); } }
    else if (ph === 'drift') {                                                 // Bezug weg: der Pilot meint ruhig zu schweben, die Drift wächst unbemerkt nach rechts
      const e = t - tp; bias = 0.4 * sst(0.2, 3, e) - s.vz * 0.24; move(s, 0.12 * sst(0, 3, e) - s.vx * 0.3, (-0.62 - 0.12 * Math.sin(e * 1.3) - s.vy) * 1.6 * (k === 'dep' ? 0.9 : 1), bias, dt);
      if (o.react === 'go' && e > 1.1) { R.tRe = t; go(); }
    } else if (ph === 'go') { const e = t - tp; move(s, e < 3.2 ? -s.vx * 0.5 : clampR((23 - s.vx) * 0.5, 0, 1.9), clampR((e < 1 ? 1.5 : 5) - s.vy, -2, 2.4), -s.vz * 0.9, dt); if (e > 13) break; }
    else if (ph === 'turn') { const e = t - tp, w = 0.26 * sst(0, 1.5, e) * (1 - sst(Math.PI - 0.25, Math.PI, s.psi)); s.psi += w * dt; const v = 26; s.vx = v * Math.cos(s.psi); s.vz = v * Math.sin(s.psi); s.ay = clampR((s.psi > 2.9 ? 0.5 : 5.2) - s.vy, -1.6, 2); s.vy += s.ay * dt; s.x += s.vx * dt; s.z += s.vz * dt; s.h += s.vy * dt; s.rol += (Math.atan(v * w / G) - s.rol) * dt * 3; s.pit += (0.02 - s.pit) * dt * 2; if (e > 17) { R.end = 'away'; break; } }
    else if (ph === 'gnd') { s.th = lerpR(0.35, 1, sst(0.5, 2.5, t)); if (t > 2.5) phase(o.react === 'max' ? 'climb' : 'lift'); }
    else if (ph === 'climb') { const e = t - tp; move(s, s.h > 14 * sf ? clampR((25 - s.vx) * 0.5, 0, 2) : 0.15, clampR(lerpR(0.8, 5.2, sst(0, 2.5, e)) - s.vy, -2, 2.2), 0, dt); R.end = 'up'; if (s.h > 45 * sf || e > 16) break; }
    else if (ph === 'lift') { move(s, -s.vx, clampR((2.2 - s.h) * 1.2 - s.vy * 1.8, -1, 1), 0, dt); if (lost) phase('drift'); else if (t - tp > 14) phase('climb'); }
    else if (ph === 'hold') { s.vy = 0; s.pit = 0.03 - 0.0021 * s.vx; s.x += s.vx * dt; }
    else if (ph === 'slide') { const a = 1.7; s.vx = Math.max(0, s.vx - a * dt); s.x += s.vx * dt; s.h = 0; s.vy = 0; s.th = Math.max(0.15, s.th - dt * 0.25); s.pit += (0 - s.pit) * dt * 4; s.rol += (0 - s.rol) * dt * 4; }
    else if (ph === 'roll') { const a = rollMax(o.k); s.w = (s.w || 0.15) + dt * (0.55 + 2.6 * Math.sin(Math.max(0, s.rol))); s.rol = Math.min(a, s.rol + s.w * dt); s.vz *= 1 - dt * 3; s.vx = 0; s.vy = 0; if (s.rol >= a) { dead = true; R.end = 'rolled'; R.tHit = t; } }
    if (!['hold', 'gnd', 'flat'].includes(ph) && k !== 'flat' && s.h <= 0 && R.tTD === null && !(k === 'dep' && ph !== 'drift')) {
      s.h = 0; R.tTD = t; R.vTD = -s.vy; R.vzTD = Math.abs(s.vz); s.pit *= 0.5; s.ax = s.az = s.ay = 0; if (Math.abs(s.vz) > 0.45) { s.rol = Math.max(0.01, s.rol); phase('roll'); } else { R.end = 'ok'; s.vz = 0; s.vy = 0; phase('slide'); }
    }
    // Wolke: Schritt 0,2 s; mit der Höhe über dem Grund
    if (k !== 'flat' && R.n % 4 === 0) { const f = flowOf({ k: o.k, vi, x: s.x, z: s.z, h: s.h, vx: s.vx, vz: s.vz, wx, wz, T: Math.max(0.02, s.th) }); if (f.U > 0.6 * W.su.ut || W.hot) mxd = W.step(f, 0.2); if (R.tCl === null && mxd > 0.06) R.tCl = t; }
    s.t = t; const e = eyeOf(o.k, s); s.be = W.hot ? probe(W.d, g, ...e) : 0; s.tr = W.hot ? durchsicht(W.d, g, e, rf) : 1; s.vis = W.hot ? sichtweite(W.d, g, e, [rf[0] + (s.x > rf[0] - 5 ? s.x + 9 - rf[0] : 0), rf[1], rf[2]]) : 9999; if (o.flat) s.vis = 9999; s.spd = Math.hypot(s.vx, s.vz);
    if (R.tIn === null && s.be > 0.06) R.tIn = t; if (seen && s.tr < 0.05) { seen = false; if (R.tLost === null) R.tLost = t; } else if (!seen && s.tr > 0.12) seen = true; if (k !== 'hold' && s.tr < R.minTr) R.minTr = s.tr; if (s.vis < R.minVis) R.minVis = s.vis;
    rec(); if (R.tTD !== null && ph === 'slide' && s.vx < 0.05) { tail += dt; if (tail > 5) break; } if (dead) { tail += dt; if (tail > 4) break; }
  }
  R.tEnd = R.T[R.n - 1]; R.layer = under(); return R;
}
function stateAt(R, t) { const i = clampR(t / R.dt, 0, R.n - 1.0001), a = Math.floor(i), f = i - a, h = { t, ph: R.PH[a] }; for (const c of CHAN) h[c] = lerpR(R[c][a], R[c][Math.min(R.n - 1, a + 1)], f); if (R.vis[a] > 9000 || R.vis[Math.min(R.n - 1, a + 1)] > 9000) h.vis = R.vis[a]; return h; }
// Bild der Wolke zur Zeit t: gemischt aus zwei gespeicherten Gittern (Wurzel der Dichte, 0 … 255)
function frameAt(R, t, d, l) { const i = clampR(t / R.fdt, 0, R.frames.length - 1), a = Math.floor(i), f = i - a, A = R.frames[a], B = R.frames[Math.min(R.frames.length - 1, a + 1)]; if (l) for (let q = 0; q < l.length; q++) l[q] = A[1][q] + (B[1][q] - A[1][q]) * f; if (!A[0] && !B[0]) { if (d) d.fill(0); return false; } if (d) for (let q = 0; q < NN; q++) { const x = A[0] ? A[0][q] : 0, y = B[0] ? B[0][q] : 0; d[q] = x + (y - x) * f; } return true; }
if (typeof module !== 'undefined') module.exports = { FTM, KTM, FPM, G, HELI, SURF, SITEOF, RHO, REF, dl, viH, flowOf, velAt, uGround, Wolke, probe, durchsicht, sichtweite, KIND, CHAN, HD, flight, stateAt, frameAt, eyeOf, refOf, gH, rollMax, NX, NY, NZ, NN, BMAX, gridOf, NEW, move };
