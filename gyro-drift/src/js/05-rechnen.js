// Rechenkern: Wandern des Kreisels (Erddrehung, Flug, Breitenmutter, echtes Wandern), Kreisel auf dem Ständer, Horizont und Kurskreisel im Flug
// mit Aufrichtung und Anschlägen, Aufgaben. Ohne Browser prüfbar: node gyro-drift/src/pruefen.js
// Achsen überall: x = Ost, y = oben, z = Süd. Läuferachse a zeigt in Richtung des Drehimpulses (Kreisel des Horizonts: von oben gesehen gegen den Uhrzeiger).
const GYR = (() => {
  const DEG = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const n360 = v => ((v % 360) + 360) % 360, n180 = v => { const r = n360(v); return r > 180 ? r - 360 : r; };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(a[0], a[1], a[2]), mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  /* ---------- Scheinbares Wandern, Grad je Stunde. Vorzeichen: plus = der Kurskreisel zeigt mit der Zeit mehr ---------- */
  const ER = 15;                                                                              // Erddrehung, Lehrbuchwert
  const earth = lat => -ER * Math.sin(lat * DEG), nut = set => ER * Math.sin(set * DEG);
  const transport = (lat, gs, trk) => -gs * Math.sin(trk * DEG) / 60 * Math.tan(lat * DEG);
  const total = o => (o.er === 0 ? 0 : earth(o.lat)) + transport(o.lat, o.gs || 0, o.trk || 0) + (o.nut === null || o.nut === undefined ? 0 : nut(o.nut)) + (o.real || 0);
  // Kippen eines senkrechten Kreisels: Bewegung der Achsspitze nach [Ost, Nord]
  const topV = (lat, gs, trk, er) => [-((er === 0 ? 0 : ER * Math.cos(lat * DEG)) + (gs || 0) * Math.sin((trk || 0) * DEG) / 60), -(gs || 0) * Math.cos((trk || 0) * DEG) / 60];
  // Kippen eines waagrechten Kreisels, dessen Achse nach az zeigt: dieses Ende steigt (plus)
  const topH = (lat, az, er) => (er === 0 ? 0 : ER * Math.cos(lat * DEG)) * Math.sin(az * DEG);
  // Flug über die Erde mit festem Kurs über Grund: Breite, Länge, Anzeige des Kurskreisels
  function track(o) {
    const T = o.T || 6, n = 600, dt = T / n, P = [{ t: 0, lat: o.lat, lon: 0, d: 0, e: 0, tr: 0, nu: 0, re: 0 }]; let q = P[0];
    for (let i = 1; i <= n; i++) { const lat = clamp(q.lat + (o.gs || 0) * Math.cos((o.trk || 0) * DEG) / 60 * dt, -84, 84), m = (lat + q.lat) / 2, e = (o.er === 0 ? 0 : earth(m)) * dt, tr = transport(m, o.gs || 0, o.trk || 0) * dt, nu = (o.nut === null || o.nut === undefined ? 0 : nut(o.nut)) * dt, re = (o.real || 0) * dt;
      q = { t: i * dt, lat, lon: q.lon + (o.gs || 0) * Math.sin((o.trk || 0) * DEG) / 60 / Math.cos(m * DEG) * dt, d: q.d + e + tr + nu + re, e: q.e + e, tr: q.tr + tr, nu: q.nu + nu, re: q.re + re }; P.push(q); } return P;
  }
  const at = (P, t) => { const T = P[P.length - 1].t, u = clamp(t / T, 0, 1) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(u)), f = u - i, r = {}; for (const k in P[0]) r[k] = lerp(P[i][k], P[i + 1][k], f); return r; };
  // Örtliche Achsen auf der Erde (Kugel, Länge lon ab +x nach −z): Ost, oben, Nord
  const frame = (lat, lon) => { const f = lat * DEG, l = lon * DEG, sf = Math.sin(f), cf = Math.cos(f), sl = Math.sin(l), cl = Math.cos(l); return { U: [cf * cl, sf, -cf * sl], E: [-sl, 0, -cl], N: [-sf * cl, cf, sf * sl] }; };
  const toW = (F, v) => add(add(mul(F.E, v[0]), mul(F.U, v[1])), mul(F.N, -v[2])), toL = (F, w) => [dot(w, F.E), dot(w, F.U), -dot(w, F.N)];
  // Freier Kreisel: Achse bleibt im Raum. ax im örtlichen System zur Zeit 0, zurück im örtlichen System zur Zeit t (lat, lon dort)
  const free = (ax, lat0, lat, dlon, t, er) => toL(frame(lat, dlon + (er === 0 ? 0 : ER * t)), toW(frame(lat0, 0), ax));

  /* ---------- Kreisel auf dem Ständer: L = H·a + I·w, dL/dt = Moment. Alles durch das Querträgheitsmoment geteilt ---------- */
  // rpm 0…1, push: '' | 'end' (Gewicht am Achsende) | 'twist' (Drehen am äusseren Ring) | 'real' (Unwucht und Reibung). Läuferachse anfangs +x
  const BT = 20;
  function bench(o) {
    const H0 = 30 * o.rpm, tau = 2.4, n = BT * 600, dt = 1 / 600, A = []; let a = [1, 0, 0], L = mul(a, H0), s = 77, wr = [0, 0]; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i <= n; i++) {
      if (i % 10 === 0) A.push(a); const t = i * dt, on = smooth(t, 1.5, 1.7) * (1 - smooth(t, 14, 14.2)); let Tq = [0, 0, 0];
      if (o.push === 'end') Tq = mul(cross(a, [0, -1, 0]), tau * on); if (o.push === 'twist') Tq = [0, tau * on, 0];
      if (o.push === 'real') { if (i % 240 === 0) wr = [(rnd() - 0.5) * 2, (rnd() - 0.5) * 2]; Tq = add(mul(cross(a, [0, -1, 0]), 0.55 + 1.1 * wr[0]), [0, 1.0 * wr[1], 0]); }
      const la = dot(L, a), w = add(L, mul(a, -la)); Tq = add(add(Tq, mul(a, -dot(Tq, a))), mul(w, o.rpm > 0.01 ? -1.2 : -0.35)); L = add(L, mul(Tq, dt)); L = add(L, mul(a, H0 - dot(L, a))); a = norm(add(a, mul(cross(w, a), dt)));
    } return A;
  }
  // Bewegung des Ständers: [Drehen um y, Kippen um z, Neigen um x] in Grad. turn: drehen und kippen, lock: äussere Achse in die Läuferachse kippen, dann drehen
  function base(kind, t) { if (kind === 'turn') return [55 * Math.sin(t * TAUS / 10) * smooth(t, 0.5, 2), 24 * Math.sin(t * TAUS / 6.7) * smooth(t, 0.5, 2), 20 * Math.sin(t * TAUS / 8.3) * smooth(t, 0.5, 2)];
    if (kind === 'lock') return [0, -lerp(0, 90, smooth(t, 1.5, 8)), 28 * smooth(t, 10, 14) - 56 * smooth(t, 15, 19)]; return [0, 0, 0]; }
  const TAUS = 2 * Math.PI;

  /* ---------- Flug: Lage aus Kurs, Nick- und Querlage (auch über 90°) ---------- */
  function body(psi, th, ph) { const s = Math.sin(psi * DEG), c = Math.cos(psi * DEG), st = Math.sin(th * DEG), ct = Math.cos(th * DEG), sp = Math.sin(ph * DEG), cp = Math.cos(ph * DEG), f = [s, 0, -c], r = [c, 0, s], y0 = add(mul(f, -st), [0, ct, 0]); return { x: add(mul(f, ct), [0, st, 0]), y: add(mul(y0, cp), mul(r, sp)), z: add(mul(r, cp), mul(y0, -sp)) }; }
  // Was der Horizont zeigt, wenn die Kreiselachse a als senkrecht gilt; was der Kurskreisel zeigt, wenn a nach Norden gelten soll
  const showAI = (a, B) => ({ p: Math.asin(clamp(dot(a, B.x), -1, 1)) / DEG, b: Math.atan2(-dot(a, B.z), dot(a, B.y)) / DEG });
  const showDI = (a, B) => n360(-Math.atan2(dot(a, B.z), dot(a, B.x)) / DEG);
  const G = 9.81, KE = 8 / 60 * DEG;                                                          // Aufrichtung 8° je Minute
  // Programme: Flugzeug, Anschläge (Grad), Abbildung Laufzeit → Flugzeit, Flug als Schritt auf dem Zustand q
  const PROG = {
    turn: { ac: 'c172', in: 'ai', n: 'Rate-one turn, 360°', V: 51.4, map: [[0, 0], [35, 140]], k: 4, step(q, t, dt) { const b = 15.4 * smooth(t, 2, 6) * (1 - smooth(t, 122, 126)); q.ph = b; q.psi += G * Math.tan(b * DEG) / q.V * dt / DEG; } },
    half: { ac: 'c172', in: 'ai', n: 'Turn, 180° and roll out', V: 51.4, map: [[0, 0], [30, 120]], k: 4, step(q, t, dt) { const b = 15.4 * smooth(t, 2, 6) * (1 - smooth(t, 62, 66)); q.ph = b; q.psi += G * Math.tan(b * DEG) / q.V * dt / DEG; } },
    accel: { ac: 'spit', in: 'ai', n: 'Accelerate for 45 seconds', V: 60, map: [[0, 0], [26, 104]], k: 4, step(q, t, dt) { q.V += 1.7 * smooth(t, 2, 4) * (1 - smooth(t, 47, 49)) * dt; } },
    loop: { ac: 'spit', in: 'ai', calm: 22.1, n: 'Loop, then level flight', V: 140, map: [[0, 0], [26, 26], [40, 746]], k: 1, step(q, t, dt) { if (t < 1.5 || q.th >= 360) { if (q.th >= 360) { q.th = 360; q.V = Math.max(110, q.V - 2 * dt); } return; } const n = lerp(1, 3.4 + 1.3 * Math.cos(q.th * DEG), smooth(t, 1.5, 2.6)); q.V = Math.max(45, q.V - G * Math.sin(q.th * DEG) * dt); q.th += Math.max(0, n - Math.cos(q.th * DEG)) * G / q.V * dt / DEG; } },
    roll: { ac: 'spit', in: 'ai', n: 'Slow roll, then level flight', V: 120, map: [[0, 0], [12, 12], [26, 732]], k: 1, step(q, t) { q.ph = 360 * smooth(t, 1.5, 8.5); } },
    steep: { ac: 'c172', in: 'di', n: 'Steep turn, 60° bank', V: 51.4, map: [[0, 0], [30, 30]], k: 1, step(q, t, dt) { const b = 60 * smooth(t, 2, 5) * (1 - smooth(t, 21, 24)); q.ph = b; q.psi += G * Math.tan(b * DEG) / q.V * dt / DEG; } },
    gimbal: { ac: 'c172', in: 'di', n: 'Turn with 45° bank', V: 51.4, map: [[0, 0], [41, 41]], k: 1, step(q, t, dt) { const b = 45 * smooth(t, 1, 4) * (1 - smooth(t, 34.4, 37.4)); q.ph = b; q.psi += G * Math.tan(b * DEG) / q.V * dt / DEG; } },
  };
  const LIM = { ai: { pitch: 60, bank: 110 }, di: { tilt: 55 } };
  // Rechnet Horizont (ai) und Kurskreisel (di) mit. Ein Anschlag gibt ein Moment um die Ringachse: die Läuferachse weicht 90° dazu aus, der Kreisel überschlägt sich.
  // Runden auf 1e-8: das Taumeln an den Anschlägen ist empfindlich, so rechnet jeder Browser dasselbe
  const rd = v => v.map(x => Math.round(x * 1e8) / 1e8);
  function flight(id) {
    const P = PROG[id], sT = P.map[P.map.length - 1][1], dt = 1 / 60, SUB = 8, h = dt / SUB, q = { psi: 0, th: 0, ph: 0, V: P.V, x: 0, y: 0, z: 0 }, R = []; let a = [0, 1, 0], d = [0, 0, -1], v0 = null, hitA = 0, hitD = 0; const N = Math.round(sT / dt);
    const inv = s => { for (let i = 1; i < P.map.length; i++) if (s <= P.map[i][1]) { const [t0, s0] = P.map[i - 1], [t1, s1] = P.map[i]; return [lerp(t0, t1, (s - s0) / (s1 - s0)), (s1 - s0) / (t1 - t0)]; } return [P.map[P.map.length - 1][0], 1]; };
    for (let i = 0; i <= N; i++) {
      const s = i * dt, K = 26 * (P.calm ? 1 - smooth(s, P.calm - 2, P.calm) : 1), B0 = body(q.psi, q.th, q.ph), B = { x: rd(B0.x), y: rd(B0.y), z: rd(B0.z) }, v = mul(B.x, q.V), acc = v0 ? mul(add(v, mul(v0, -1)), 1 / dt) : [0, 0, 0]; v0 = v; const f = rd(add(acc, [0, G, 0])), fu = rd(norm(f)), [t, k] = inv(s);
      if (i % 2 === 0 || k < 10) R.push({ s, t, k, psi: q.psi, th: q.th, ph: q.ph, V: q.V, x: q.x, y: q.y, z: q.z, a, d, f: fu, g: len(f) / G, hitA, hitD });
      hitA = Math.max(0, hitA - dt * 1.2); hitD = Math.max(0, hitD - dt * 1.2);
      for (let j = 0; j < SUB; j++) {
        // Aufrichtung zur scheinbaren Senkrechten (Klappen voll offen ab 1,5° Fehler) und kleine Pendelwirkung quer dazu
        let e = add(fu, mul(a, -dot(fu, a))), m = len(e); const g = add(mul(norm(e), KE * clamp(m / (1.5 * DEG), 0, 1)), mul(cross(a, f), 0.5 * KE / G)); let r = g;
        // Anschläge des Horizonts: Nicken (Winkel zur Längsachse) und Rollen (Ring um die Längsachse)
        const p = Math.asin(clamp(dot(a, B.x), -1, 1)) / DEG, b = Math.atan2(-dot(a, B.z), dot(a, B.y)) / DEG;
        if (K > 0.5 && Math.abs(p) > LIM.ai.pitch) { r = add(r, mul(norm(cross(B.x, a)), Math.sign(p) * K * Math.min(0.35, (Math.abs(p) - LIM.ai.pitch) * DEG + 0.02))); hitA = 1; }
        if (K > 0.5 && Math.abs(b) > LIM.ai.bank && Math.abs(p) < LIM.ai.pitch + 4) { const bx = add(B.x, mul(a, -dot(B.x, a))); r = add(r, mul(norm(bx), Math.sign(b) * K * Math.min(0.35, (Math.abs(b) - LIM.ai.bank) * DEG + 0.02))); hitA = 1; }
        a = rd(norm(add(a, mul(r, h))));
        const td = Math.asin(clamp(dot(d, B.y), -1, 1)) / DEG; if (K > 0.5 && Math.abs(td) > LIM.di.tilt) { d = norm(add(d, mul(norm(cross(B.y, d)), Math.sign(td) * K * Math.min(0.35, (Math.abs(td) - LIM.di.tilt) * DEG + 0.02) * h))); d = rd(d); hitD = 1; }
        else if (Math.abs(q.ph) < 5 && Math.abs(q.th) < 5) d = rd(norm(add(d, mul(B.y, -Math.sin(td * DEG) * h * 0.5))));                                            // Kurskreisel: im Geradeausflug wieder waagrecht
      }
      P.step(q, s, dt); const pd = k > 10 ? dt / k : dt; q.x += v[0] * pd; q.y += v[1] * pd; q.z += v[2] * pd;
    }
    return { id, P, R, T: P.map[P.map.length - 1][0] };
  }
  const lerpV = (a, b, u) => norm([lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)]);
  function flightAt(F, t) { const R = F.R; let lo = 0, hi = R.length - 1; t = clamp(t, 0, F.T); while (hi - lo > 1) { const m = (lo + hi) >> 1; if (R[m].t <= t) lo = m; else hi = m; } const p = R[lo], n = R[hi], u = clamp((t - p.t) / Math.max(1e-9, n.t - p.t), 0, 1), o = {}; for (const k in p) o[k] = Array.isArray(p[k]) ? lerpV(p[k], n[k], u) : lerp(p[k], n[k], u);
    o.B = body(o.psi, o.th, o.ph); const w = showAI([0, 1, 0], o.B), ai = showAI(o.a, o.B); o.true = w; o.ai = ai; o.err = { p: ai.p - w.p, b: n180(ai.b - w.b), tilt: Math.acos(clamp(o.a[1], -1, 1)) / DEG }; o.hdg = n360(Math.atan2(o.B.x[0], -o.B.x[2]) / DEG); o.di = showDI(o.d, o.B); o.dErr = n180(o.di - o.hdg); return o; }
  // Fehler des Kurskreisels durch die Ringe bei Querlage, Achse nach Norden
  const gimbalErr = (h, bank) => n180(showDI([0, 0, -1], body(h, 0, bank)) - h);
  // Ziel nach der Uhr: Zeit, bis der Horizont wieder steht
  const erectMin = deg => deg / 8;

  /* ---------- Aufgaben ---------- */
  const QTYPE = [['all', 'Mixed'], ['earth', 'Earth rate'], ['trans', 'Transport wander'], ['nut', 'Latitude nut'], ['total', 'All together'], ['top', 'Topple']];
  const r1 = v => Math.round(v * 10) / 10, sg = v => { v = r1(v); return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1); }, L4 = l => Math.abs(l) + '° ' + (l < 0 ? 'S' : 'N');
  function question(rnd, type) {
    const pick = A => A[Math.min(A.length - 1, Math.floor(rnd() * A.length))], T = type === 'all' ? pick(['earth', 'trans', 'nut', 'total', 'top']) : type; let q, c, W, why, set = { lat: 45, gs: 0, trk: 90, nut: null, real: 0 }, U = '°/h';
    if (T === 'earth') { const lat = pick([-60, -50, -45, -35, -30, 20, 30, 35, 40, 45, 50, 55, 60, 70]); c = earth(lat); q = `A directional gyro without any correction stands still on the ground at ${L4(lat)}. How does its reading change?`; W = [-c, -Math.sign(lat) * 15 * Math.cos(lat * DEG), -Math.sign(lat) * 15, c * 0.5]; why = `15 × sin ${Math.abs(lat)}° = ${r1(Math.abs(c)).toFixed(1)}° per hour. In the ${lat > 0 ? 'northern' : 'southern'} hemisphere the reading ${lat > 0 ? 'decreases' : 'increases'}.`; set.lat = lat; }
    if (T === 'trans') { const lat = pick([-50, -40, 30, 40, 45, 50, 55, 60]), gs = pick([120, 180, 240, 300, 360, 420, 480]), trk = pick([90, 270]); c = transport(lat, gs, trk); q = `An aircraft flies due ${trk === 90 ? 'east' : 'west'} at ${L4(lat)} with a ground speed of ${gs} kt. How large is the <b>transport wander</b> alone?`; W = [-c, c * 2, Math.sign(c) * gs / 60, Math.sign(c) * gs / 60 * Math.sin(lat * DEG)]; why = `${gs} / 60 × tan ${Math.abs(lat)}° = ${r1(Math.abs(c)).toFixed(1)}° per hour. ${lat > 0 ? 'North' : 'South'} and ${trk === 90 ? 'east' : 'west'}: ${c < 0 ? 'minus' : 'plus'}.`; Object.assign(set, { lat, gs, trk, er: 0 }); }
    if (T === 'nut') { const a = pick([30, 40, 45, 50, 60]), b = pick([-45, -30, 0, 15, 30, 40, 50, 60].filter(x => x !== a)); c = nut(a) + earth(b); q = `The latitude nut of a directional gyro is set for ${L4(a)}. The aircraft now stands at ${b ? L4(b) : 'the equator'}. How does the reading change?`; W = [-c, earth(b) || -nut(a) / 2, nut(a) - earth(b) || 5, c / 2, nut(a) + 2]; why = `The nut gives ${sg(nut(a))}° per hour, the Earth ${sg(earth(b)).replace('0.0', '0')}° per hour. The sum is ${sg(c)}° per hour.`; Object.assign(set, { lat: b, nut: a }); }
    if (T === 'total') { const lat = pick([30, 40, 45, 50, 55, 60, -40, -30]), gs = pick([120, 240, 300, 360, 480]), trk = pick([90, 270]), n = pick([null, 30, 45, 50]), real = pick([-3, -2, -1, 1, 2, 3]); c = total({ lat, gs, trk, nut: n, real }); const e = earth(lat), t = transport(lat, gs, trk), k = n === null ? 0 : nut(n); q = `${L4(lat)}, track ${trk === 90 ? '090°' : '270°'}, ground speed ${gs} kt, ${n === null ? 'no latitude nut' : `latitude nut set for ${n}° N`}, real wander ${sg(real).replace('.0', '')}°/h. How does the reading change in total?`; W = [e - t + k + real, -e + t + k + real, e + t + k - real, e + t - k + real, c + 4]; why = `Earth ${sg(e)}, transport ${sg(t)}${n === null ? '' : `, nut ${sg(k)}`}, real ${sg(real)}. Sum: ${sg(c)}° per hour.`; Object.assign(set, { lat, gs, trk, nut: n, real }); }
    if (T === 'top') { const lat = pick([0, 20, 30, 40, 50, 60, 70]), hor = rnd() < 0.5, az = pick([0, 90, 30]); U = '°/h'; c = hor ? topH(lat, az) : 15 * Math.cos(lat * DEG); q = hor ? `A free gyro has a <b>horizontal</b> axis that points ${{ 0: 'north and south', 90: 'east and west', 30: 'to 030°' }[az]}. At ${lat ? L4(lat) : 'the equator'}, how fast does it topple?` : `A free gyro has a <b>vertical</b> axis. At ${lat ? L4(lat) : 'the equator'}, how fast does it topple?`; W = [15 * Math.sin(lat * DEG), 15, 0, 7.5, 15 * Math.cos(lat * DEG), 10.6, 3.8]; why = hor && az !== 90 ? `Topple = 15 × cos ${lat}° × sin ${az}° = ${r1(c).toFixed(1)}° per hour.${az ? '' : ' The axis lies parallel to the meridian, so the Earth does not lift one end.'}` : `15 × cos ${lat}° = ${r1(c).toFixed(1)}° per hour.`; Object.assign(set, { lat, kind: hor ? 'hg' : 'vg', ax: hor ? az : 0 }); }
    const f = v => T === 'top' ? r1(Math.abs(v)).toFixed(1) + U : sg(v) + U, seen = [f(c)], opt = [c]; for (const w of W.concat([c + 3, c - 3, c + 6, c - 6, c + 9])) { if (opt.length === 4) break; if (T === 'top' && w < 0) continue; if (!seen.includes(f(w)) && opt.every(x => Math.abs(x - w) > 0.45)) { seen.push(f(w)); opt.push(w); } }
    const ord = [0, 1, 2, 3].map(i => [rnd(), i]).sort((x, y) => x[0] - y[0]).map(x => x[1]); return { type: T, q, a: ord.map(i => f(opt[i])), c: ord.indexOf(0), why, set, val: c };
  }
  return { DEG, clamp, lerp, smooth, n360, n180, dot, cross, len, mul, add, norm, ER, earth, nut, transport, total, topV, topH, track, at, frame, toW, toL, free, BT, bench, base, body, showAI, showDI, PROG, LIM, flight, flightAt, gimbalErr, erectMin, QTYPE, question, sg, L4 };
})();
if (typeof module !== 'undefined') module.exports = GYR;
