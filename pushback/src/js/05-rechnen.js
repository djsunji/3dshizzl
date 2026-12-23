// Rechenkern (ohne three.js, auch mit node prüfbar): Triebwerksstrahl, Ansaugzone, umfallende Dinge, Fahrweg des Pushbacks, Abläufe.
// Quellen der Tabellen: Airbus A321 Aircraft Characteristics (Juli 2026), Kapitel 6-1 (Strahl, A321neo) und 6-3 (Gefahrenzonen, LEAP-1A);
// Boeing 777-9 Airplane Characteristics D6-86073 Rev. G (Sept. 2025), Kapitel 6.1 (Strahl, Ansaugzone).
const PB = (function () {
  const DEG = Math.PI / 180, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, u) => a + (b - a) * u, smooth = (v, a, b) => { const u = clamp((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const KT = 0.514444;
  /* ---------- Strahl: [Geschwindigkeit m/s, Abstand hinter der Düse m] auf der Achse; k Aufweitung, max nahe der Düse ---------- */
  const AC = {
    a321: { n: 'A321neo', len: 44.5, span: 35.8, nose: 21, noz: 2.3, lip: 6.7, ez: 5.75, ey: 1.77, one: -1, mx: -0.97, th: {
      idle: { u: [[45.7, 9.7], [30.5, 21.6], [15.2, 40.2]], k: 0.07, max: 60, R: 2.9, aft: 1.0, cone: 38.7, lbf: 1591 },
      brk: { u: [[61, 20.4], [45.7, 28.7], [30.5, 39.3], [15.2, 70.7]], k: 0.075, max: 95, R: 3.8, aft: 1.1, cone: 63.5, lbf: 3873 },
      one: { u: [[61, 29.3], [45.7, 38.1], [30.5, 53], [15.2, 97.5]], k: 0.09, max: 125, one: 1, lbf: 7747 },
      to: { u: [[76.2, 45.1], [61, 54], [45.7, 69.2], [30.5, 97.8], [15.2, 193.2], [12.2, 243.8]], k: 0.11, max: 260, R: 10, aft: 1.6, cone: 220.7, lbf: 32517 } } },
    b777: { n: '777-9', len: 76.7, span: 71.8, nose: 38.2, noz: 5.9, lip: 12.9, ez: 10.1, ey: 2.6, one: -1, mx: 0, th: {
      idle: { u: [[44.7, 24], [22.35, 58], [15.65, 93.5]], k: 0.075, max: 70, R: 6.2, aft: 3.2, lbf: 5123 },
      brk: { u: [[44.7, 45.7], [22.35, 98.5], [15.65, 142.5]], k: 0.075, max: 105, R: 8.1, aft: 4.5, lbf: 9129 },
      one: { u: [[44.7, 59.5], [22.35, 141], [15.65, 206]], k: 0.085, max: 130, one: 1, lbf: 18259 },
      to: { u: [[89.4, 80], [67, 114.5], [44.7, 184.5], [22.35, 500], [15.65, 722]], k: 0.1, max: 300, R: 14.3, aft: 5.5, lbf: 111247 } } } };
  const TH = { idle: ['Idle', 'Engines just running'], brk: ['Breakaway', 'Both engines start the roll'], one: ['One engine', 'Breakaway, one engine only'], to: ['Take-off', 'Full thrust'] };
  const LIM = 56 / 3.6;   // m/s: ab hier unangenehm für Leute und Fahrzeuge (ICAO Doc 9157), Rand der Boeing-Zeichnung
  function U(ac, th, d) {   // m/s auf der Achse, d hinter der Düse
    const o = AC[ac].th[th], q = o.u; if (d < 0) return 0; let i = 0; while (i < q.length - 2 && d > q[i + 1][1]) i++;
    const [u0, d0] = q[i], [u1, d1] = q[i + 1], dd = Math.max(d, 0.5), v = u0 * Math.pow(dd / d0, Math.log(u1 / u0) / Math.log(d1 / d0)); return Math.min(o.max, v);
  }
  const wid = (ac, th, d) => (ac === 'b777' ? 1.7 : 1.0) + AC[ac].th[th].k * Math.max(0, d);
  const UR = (ac, th, d, r) => U(ac, th, d) * Math.exp(-Math.pow(r / wid(ac, th, d), 2));
  function reach(ac, th, v) { let a = 0.5, b = 3000; if (U(ac, th, a) < v) return 0; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (U(ac, th, m) > v) a = m; else b = m; } return (a + b) / 2; }
  /* ---------- Dinge im Strahl: Masse, Widerstandsfläche Cd·A, Höhe des Angriffs, halbe Standbreite, Reibung. Eigene Abschätzung ---------- */
  const OBJ = {
    person: { n: 'Person', s: 'standing, 75 kg', m: 75, cda: 0.75, h: 1.0, b: 0.28, mu: 0.6, act: 'is knocked over' },
    cone: { n: 'Safety cone', s: '2.5 kg', m: 2.5, cda: 0.088, h: 0.36, b: 0.2, mu: 0.6, act: 'tumbles away' },
    cart: { n: 'Baggage cart', s: 'empty, brake off', m: 400, cda: 4.2, h: 1.1, b: 0.8, mu: 0.02, act: 'rolls away', roll: 1 },
    cartb: { n: 'Cart, brake on', s: 'empty, brake set', m: 400, cda: 4.2, h: 1.1, b: 0.8, mu: 0.5, act: 'is pushed away' },
    uld: { n: 'Empty container', s: 'AKE, 80 kg', m: 80, cda: 2.9, h: 0.8, b: 0.75, mu: 0.35, act: 'slides away' },
    c172: { n: 'Cessna 172', s: 'parked, 800 kg', m: 800, half: 8.1, cl: 0.8, arm: 2.75, b: 1.3, act: 'is tipped onto its wing' } };
  const RHO = 1.225, G = 9.81;
  function limits(k) {   // m/s: Beginn der Bewegung und Umkippen
    const o = OBJ[k]; if (k === 'c172') { const v = Math.sqrt(o.m * G * o.b / (0.5 * RHO * o.half * o.cl * o.arm)); return { slide: 1e9, tip: v, go: v }; }
    const slide = Math.sqrt(2 * o.mu * o.m * G / (RHO * o.cda)), tip = Math.sqrt(2 * o.m * G * o.b / (RHO * o.cda * o.h)); return { slide, tip, go: Math.min(slide, tip) };
  }
  // Bewegung im Strahl: der Schub steht nach 1 bis 3 s an. Liefert Weg, Neigung (0 … 1) und Geschwindigkeit je 0.05 s
  const BT = 10, SIM = {};
  function sim(ac, th, k, d) {
    const key = [ac, th, k, Math.round(d)].join(); if (SIM[key]) return SIM[key]; const o = OBJ[k], L = limits(k), out = []; let x = 0, v = 0, tip = 0, fell = false;
    for (let i = 0; i <= BT / 0.05; i++) { const t = i * 0.05, w = U(ac, th, d + x) * smooth(t, 1, 3), rel = Math.max(0, w - v); if (rel > L.tip) fell = true; if (fell) tip = Math.min(1, tip + 0.05 / (k === 'c172' ? 1.1 : k === 'cone' ? 0.25 : 0.7));
      if (k !== 'c172') { const lying = fell && k === 'person', mu = lying ? 0.5 : fell && k !== 'cone' ? 0.4 : k === 'cone' && fell ? 0.12 : o.mu, F = 0.5 * RHO * rel * rel * o.cda * (lying ? 0.45 : 1), R = mu * o.m * G; if (v > 0.01 || F > R) v = Math.max(0, v + (F - R) / o.m * 0.05); if (k === 'person' && !fell) v = 0; }
      x += v * 0.05; out.push([x, tip, v]); }
    return SIM[key] = out;
  }
  const simAt = (S, t) => { const f = clamp(t / 0.05, 0, S.length - 1), i = Math.min(S.length - 2, Math.floor(f)), u = f - i; return [0, 1, 2].map(j => lerp(S[i][j], S[i + 1][j], u)); };
  const verdict = (k, v) => { const g = limits(k).go; return v >= g ? 'no' : v >= Math.min(LIM, g * 0.8) ? 'lim' : 'go'; };

  /* ---------- Fahrweg des Pushbacks: Hauptfahrwerk M fährt rückwärts, Bugrad N mit Einschlag δ. Nase = (cos ψ, −sin ψ) ---------- */
  const WB = 16.9, MX = -0.97, NX = MX + WB, TWX = -75, BAR = 4.4, TLT = 3.0, NOSELIM = 75, VP = 1.7;
  function buildPush(o) {   // o: { x0, z0, dir (−1 Heck nach −z), dmax (Grad), s1 (gerade) }
    const k = Math.tan(o.dmax * DEG) / WB, ramp = 8, hold = Math.max(0, o.turn * DEG / k - ramp), P = [], ds = 0.05; let x = o.x0, z = o.z0, a = 0, th = null, s = 0; const end = o.s1 + 2 * ramp + hold + (o.s2 || 0);
    for (;;) {
      const q = s - o.s1, kap = q < 0 || q > 2 * ramp + hold ? 0 : k * Math.min(1, q / ramp, (2 * ramp + hold - q) / ramp), dy = o.dir * kap;
      const f = [Math.cos(a), -Math.sin(a)], g = [-Math.sin(a), -Math.cos(a)], wv = [f[0] - WB * dy * g[0], f[1] - WB * dy * g[1]], wl = Math.hypot(...wv), w = [wv[0] / wl, wv[1] / wl], N = [x + WB * f[0], z + WB * f[1]], H = [N[0] + BAR * w[0], N[1] + BAR * w[1]];
      if (!th) th = { a: 0, H }; else { const dH = [H[0] - th.H[0], H[1] - th.H[1]], ap = [-Math.sin(th.a), -Math.cos(th.a)]; th = { a: th.a - (dH[0] * ap[0] + dH[1] * ap[1]) / TLT, H }; }
      P.push({ s, x, z, a, d: Math.atan(WB * dy) / DEG, wa: Math.atan2(-w[1], w[0]), ta: th.a, hx: H[0], hz: H[1], nx: N[0], nz: N[1] });
      if (s >= end - 1e-6) break; x -= f[0] * ds; z -= f[1] * ds; a += dy * ds; s += ds;
    }
    return P;
  }
  const at = (P, s) => { const f = clamp(s / 0.05, 0, P.length - 1.001), i = Math.floor(f), u = f - i, A = P[i], B = P[i + 1], r = {}; for (const k in A) r[k] = lerp(A[k], B[k], u); return r; };
  const solve = (z0, dir) => { let a = 5, b = 74; for (let i = 0; i < 30; i++) { const m = (a + b) / 2, P = buildPush({ x0: MX, z0, dir, dmax: 32, turn: 90, s1: m, s2: 5 }); if (P[P.length - 1].x > TWX) a = m; else b = m; } return buildPush({ x0: MX, z0, dir, dmax: 32, turn: 90, s1: (a + b) / 2, s2: 5 }); };
  const PATH = { ok: solve(0, -1), angle: buildPush({ x0: MX, z0: 0, dir: -1, dmax: 79, turn: 50, s1: 14 }), two: solve(-44, 1) };
  const SEND = PATH.ok[PATH.ok.length - 1].s, TPUSH = SEND / VP + 4;
  const sOf = (t, t0, S, v) => { const V0 = v || VP, r = 4, T = S / V0 + r, q = clamp(t - t0, 0, T); return q < r ? V0 * q * q / (2 * r) : q > T - r ? S - V0 * (T - q) * (T - q) / (2 * r) : V0 * (q - r / 2); };
  // Zeiten des normalen Ablaufs
  const K = { pin: 3, conn: 8, clr: 14, chk: 17, rel: 22, go: 25, e2: 46, e1: 66 }; K.stop = K.go + TPUSH; K.set = K.stop + 2; K.dis = K.set + 5; K.pull = K.dis + 7; K.safe = K.dis + 19; K.show = K.safe + 1; K.wave = K.show + 5; K.taxi = K.wave + 3; K.T = K.taxi + 15;
  // Zweiter Pushback von Stand 14: Abstand der beiden Rümpfe
  const T2 = 41, LINES = [[21, 0, -22.5, 0, 2], [-19, -6.2, -19, 6.2, 0], [1.5, 0, -5.6, 17.9, 0], [1.5, 0, -5.6, -17.9, 0]];   // Rumpf, Höhenleitwerk, Flügel links und rechts; halbe Dicke
  const seg = p => { const c = Math.cos(p.a), n = Math.sin(p.a), w = (x, z) => [p.x + (x - MX) * c + z * n, p.z - (x - MX) * n + z * c]; return LINES.map(l => [w(l[0], l[1]), w(l[2], l[3]), l[4]]); };
  const poseP = (v, t) => at(PATH[v === 'angle' ? 'angle' : 'ok'], sOf(t, K.go, v === 'angle' ? PATH.angle[PATH.angle.length - 1].s : SEND, v === 'angle' ? 1.3 : VP)), pose2 = t => at(PATH.two, sOf(t, T2, PATH.two[PATH.two.length - 1].s));
  // Engste Stelle der beiden Flugzeuge: { d Abstand, a, b Punkte am Boden }
  const near2 = t => { const A = seg(poseP('ok', t)), B = seg(pose2(t)); let m = { d: 1e9 }; const tr = (p, q, h) => { const vx = q[1][0] - q[0][0], vz = q[1][1] - q[0][1], u = clamp(((p[0] - q[0][0]) * vx + (p[1] - q[0][1]) * vz) / (vx * vx + vz * vz), 0, 1), z = [q[0][0] + u * vx, q[0][1] + u * vz], d = Math.hypot(p[0] - z[0], p[1] - z[1]) - h; if (d < m.d) m = { d, a: p, b: z }; }; for (const p of A) for (const q of B) { const h = p[2] + q[2]; tr(p[0], q, h); tr(p[1], q, h); tr(q[0], p, h); tr(q[1], p, h); } m.d = Math.max(0, m.d); return m; }, gap = t => near2(t).d;
  let TS2 = K.go; while (TS2 < K.stop && gap(TS2) > 6) TS2 += 0.05;   // hier halten die Leute an den Flügelspitzen beide Flugzeuge an
  let TLIM = K.go; while (TLIM < K.go + 60 && Math.abs(poseP('angle', TLIM).d) < NOSELIM) TLIM += 0.05;
  const EVP = {
    ok: [[0, 'Pin in', 'The bypass pin goes in first, then tug and bar come.', 'blue'], [K.conn, 'Tug connected', 'Bar, tug and aircraft stand in one line.', 'blue'], [K.clr, 'Cleared to push', 'ATC gives the clearance to the crew. Beacon on.', 'blue'], [K.chk, 'Chocks out', 'Only when the tug holds the aircraft.', 'blue'], [K.rel, 'Brakes released', '«Confirm brakes released.» «Brakes released.»', 'amber'], [K.go, 'Pushback', 'The ground crew leads the movement now.', 'green'], [K.e2, 'Engine 2 starts', 'Ground crew has checked: all clear behind.', 'amber'], [K.e1, 'Engine 1 starts', 'Blast behind both engines now.', 'amber'], [K.stop, 'Brakes set', '«Confirm brakes set.» «Brakes set.»', 'amber'], [K.dis, 'Disconnect', 'Bar and tug go first, then the bypass pin and the headset.', 'blue'], [K.show, 'Pin shown', 'The pin with its red flag: steering works again. All clear.', 'green'], [K.taxi, 'Taxi', 'As little thrust as possible.', 'green']],
    pin: [[0, 'No pin', 'The steering of the nose gear is still active.', 'amber'], [K.conn, 'Bar on the nose gear', 'The bar is connected to the aircraft only.', 'amber'], [15, 'Hydraulic pressure on', 'The nose wheels turn at once.', 'amber'], [16, 'The bar swings', 'Nobody can hold it. The person beside it is hit.', 'red']],
    brake: [[0, 'Tug connected', 'Everything looks ready.', 'blue'], [6, 'Brakes still set', 'Nobody asked: «Confirm brakes released.»', 'amber'], [9, 'Shear pin breaks', 'It breaks so that the nose gear does not.', 'red'], [13, 'Stop and check', 'New shear pin, check of the nose gear.', 'amber']],
    angle: [[K.go, 'Pushback', 'The driver starts to turn very early and very tight.', 'blue'], [TLIM - 5, 'Close to the limit', 'Watch the red mark on the nose gear.', 'amber'], [TLIM, 'Limit passed', 'Stop. An engineer must inspect the nose gear.', 'red']],
    clear: [[K.dis, 'Disconnect', 'The tug drives back along the right side.', 'blue'], [K.dis + 8, 'Crew starts to taxi', 'Nobody has shown the pin or given the all clear.', 'red'], [K.dis + 12, 'Tug at the engine', 'The driver escapes at the last moment.', 'red']],
    two: [[K.go, 'First pushback', 'Stand 12 pushes, tail to the left.', 'blue'], [T2, 'Second pushback', 'Stand 14 pushes too, its tail comes the other way.', 'amber'], [TS2, 'Stop!', 'The wing walkers cross their wands. Both tugs stop.', 'red']] };
  const TP = { ok: K.T, pin: 21, brake: 19, angle: TLIM + 5, clear: K.dis + 16, two: TS2 + 7 }, T0P = { ok: 0, pin: 0, brake: 0, angle: K.go, clear: K.dis - 1, two: K.go };
  const VARP = { ok: ['Normal pushback', 'From the pin to taxi'], pin: ['Pin forgotten', 'The bar swings'], brake: ['Brakes still set', 'The shear pin breaks'], angle: ['Turned too tight', 'Limit of the nose gear'], clear: ['No all clear', 'Tug beside the engine'], two: ['Two at once', 'Tails meet'] };
  // Schieben bis TS2, dann stehen beide
  const pushPose = (v, t) => v === 'pin' || v === 'brake' ? at(PATH.ok, 0) : v === 'clear' ? at(PATH.ok, SEND) : poseP(v, v === 'two' ? Math.min(t, TS2) : v === 'angle' ? Math.min(t, TLIM + 0.6) : t);
  const taxiX = (v, t) => v === 'ok' && t > K.taxi ? 0.5 * 0.35 * (t - K.taxi) ** 2 : v === 'clear' ? 0.5 * 0.35 * clamp(t - K.dis - 8, 0, 4) ** 2 : 0;
  // Drehzahl der Triebwerke 0 … 1 (1 = Leerlauf, darüber Losrollschub)
  const spool = (t, t0) => 0.35 * smooth(t, t0, t0 + 8) + 0.65 * smooth(t, t0 + 8, t0 + 20), down = (t, t0) => t < t0 ? 1 : Math.exp(-(t - t0) / 9);
  function rpmPush(v, t) { if (v === 'ok') { const b = t > K.taxi - 1 ? 0.5 * smooth(t, K.taxi - 1, K.taxi + 1) * (1 - smooth(t, K.taxi + 4, K.taxi + 7)) : 0; return [spool(t, K.e1) + b, spool(t, K.e2) + b]; } if (v === 'clear') { const b = 0.4 * smooth(t, K.dis + 7, K.dis + 9) * (1 - smooth(t, K.dis + 11, K.dis + 13)); return [1 + b, 1 + b]; } return [0, 0]; }

  /* ---------- Ankunft am Stand ---------- */
  const A = { stop: 18, cut: 23, bea: 62, chk: 64, cone: 72, T: 96 };
  const arrX = t => { const u = clamp(t / A.stop, 0, 1); return -46 * (1 - u) * (1 - u); };
  const VARA = { ok: ['Normal arrival', 'Wait, then work'], early: ['Too early', 'A loader runs in'], apu: ['APU out of order', 'One engine keeps running'] };
  const TA = { ok: A.T, early: 58, apu: 118 }, B = { gpu: 40, on: 58, cut: 63, bea: 100 };
  const rpmArr = (v, t) => v === 'apu' ? [down(t, B.cut), down(t, A.cut)] : [down(t, A.cut), down(t, A.cut)];
  const beaArr = (v, t) => t < (v === 'apu' ? B.bea : A.bea), beaPush = (v, t) => v === 'pin' || v === 'brake' ? true : t > K.clr + 1;
  const EVA = {
    ok: [[0, 'Arrival', 'Everybody waits behind the red line.', 'amber'], [A.stop, 'Brakes set', 'The aircraft stands. The engines still run.', 'amber'], [A.cut, 'Engines off', 'The fans still turn: wait 30 to 60 seconds.', 'amber'], [A.bea, 'Beacon off', 'Now the ground crew may come.', 'green'], [A.chk, 'Chocks', 'Nose wheels first.', 'green'], [A.cone, 'Cones and equipment', 'Ground power, then belt loader and steps.', 'green']],
    early: [[0, 'Arrival', 'Everybody waits behind the red line.', 'amber'], [A.cut, 'Engines off', 'The fans still turn. The beacon is on.', 'amber'], [28, 'A loader runs in', 'The loader wants to open the cargo door quickly.', 'red'], [37, 'Intake zone', 'The slowing fan still sucks in air.', 'red'], [43, 'Called back', 'Beacon on means: stay away.', 'amber']],
    apu: [[0, 'Arrival', 'The crew has reported: APU out of order.', 'amber'], [A.cut, 'Engine 2 off', 'Engine 1 keeps running and feeds the aircraft.', 'red'], [B.gpu, 'Ground power comes', 'One person, from the front, right side, clear of engine 1.', 'amber'], [B.on, 'Ground power on', 'Now the crew can shut down engine 1.', 'amber'], [B.cut, 'Engine 1 off', 'The fan still turns: wait again.', 'amber'], [B.bea, 'Beacon off', 'Now the others may come.', 'green']] };
  const evAt = (E, t) => { let i = 0; while (i < E.length - 1 && t >= E[i + 1][0]) i++; return i; };

  /* ---------- Vorfeld verlassen: 777-9 dreht hinter Stand 12, Treppe an der hinteren Tür der A321neo ---------- */
  const STX = -15.4, STZ = -7.0;   // Mitte der Treppe
  function leave(ang) { const u = clamp(ang / 90, 0, 1), a = Math.PI - ang * DEG; return { x: lerp(-98, TWX, u), z: lerp(2.2, -6, u), a }; }   // ang 0: Heck zeigt auf den Stand, 90: längs des Rollwegs
  function speedAt(ac, th, p, x, z, eng) {   // Punkt am Boden im Strahl beider (oder eines) Triebwerke; Lage p in der Mitte des Hauptfahrwerks
    const o = AC[ac], dx = x - p.x, dz = z - p.z, c = Math.cos(p.a), s = Math.sin(p.a), lx = dx * c - dz * s, lz = dx * s + dz * c; let v = 0;
    for (const e of o.th[th].one ? [eng || o.one] : [-1, 1]) v = Math.max(v, UR(ac, th, o.noz - lx, lz - e * o.ez)); return v; }
  const STAIR = { m: 600, cda: 7, h: 2, b: 1.0 }, stairLim = Math.sqrt(2 * STAIR.m * G * STAIR.b / (RHO * STAIR.cda * STAIR.h));
  const stairV = (ang, th) => Math.max(...[-10.4, -8.7, -7, -5.3, -3.7].map(z => speedAt('b777', th, leave(ang), STX, z, 1)));   // stärkster Wind über die Länge der Treppe
  const LT = 9, stairTip = (ang, th, t) => { const v = stairV(ang, th); return v < stairLim ? 0 : Math.pow(smooth(t, 3.2, 4.8), 2); };
  const rate = v => v >= stairLim ? 'no' : v >= LIM ? 'lim' : 'go';

  const CLR = [['A, B', '3 m'], ['C', '4.5 m'], ['D, E, F', '7.5 m']];
  return { DEG, KT, clamp, lerp, smooth, AC, TH, LIM, U, wid, UR, reach, OBJ, limits, sim, simAt, BT, verdict, WB, MX, NX, TWX, BAR, NOSELIM, PATH, SEND, K, T2, TS2, TLIM, gap, near2, pose2, pushPose, taxiX, rpmPush, EVP, TP, T0P, VARP, A, B, arrX, VARA, TA, EVA, rpmArr, beaArr, beaPush, evAt, STX, STZ, leave, speedAt, stairLim, stairV, stairTip, LT, rate, CLR };
})();
if (typeof module !== 'undefined') module.exports = PB;
