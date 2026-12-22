// Magnetrechnung: Erdfeld, Störfeld des Flugzeugs, Deviation, Kompensieren, Ablauf der Swings, Kompassplatz, Magnettisch, Fluxvalve, Aufgaben.
// Läuft auch mit node (siehe ../pruefen.js). Alle Winkel in Grad. Deviation = missweisender Kurs − Kompasskurs (Ost plus).
// Rumpfachsen: X nach vorn (P), Y nach rechts (Q). Störungen stehen als Winkel, den sie am Heimatort erzeugen (1° ≈ 0,37 µT).
const CSW = (function () {
  const DEG = Math.PI / 180, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, smooth = (x, a, b) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  const n360 = a => ((a % 360) + 360) % 360, n180 = a => { a = n360(a); return a > 180 ? a - 360 : a; };
  /* ---------- Erdfeld als Dipol ---------- */
  const HOME = 45, earth = lat => { const H = 30 * Math.cos(lat * DEG), Z = 60 * Math.sin(lat * DEG); return { H, Z, F: Math.hypot(H, Z), dip: Math.atan2(Z, H) / DEG }; }, E0 = earth(HOME);
  /* ---------- Flugzeug: A Steuerstrich, B und C harte Eisenteile, D weiches Eisen waagrecht, Bz senkrechtes weiches Eisen ---------- */
  const ZERO = () => ({ A: 0, B: 0, C: 0, D: 0, Bz: 0 });
  const PRE = {
    clean: ['No aircraft', {}], ferry: ['After an engine change', { A: 2, B: 9, C: -6, D: 1 }], onlyB: ['Only P, fore and aft', { B: 14 }], onlyC: ['Only Q, across', { C: 14 }], onlyA: ['Lubber line turned', { A: 6 }], onlyD: ['Horizontal soft iron', { D: 6 }],
    strike: ['After a lightning strike', { A: 1, B: -17, C: 13, D: 1 }], stored: ['After long storage', { A: 0, B: -5, C: 7, D: 1 }], north: ['Compensated at home', { B: 6, Bz: 5 }], done: ['Well compensated', { A: 0.5, B: 0.8, C: -0.6, D: 1 }],
  };
  const LOAD = { el: { B: 3, C: -4 }, head: { B: 6, C: 13 } };       // Funk und Licht ein, Kopfhörer neben dem Kompass (Lehrwerte)
  // o: { pre, el, head }  ->  Summe der Störungen
  function dist(o) { const d = Object.assign(ZERO(), (PRE[o.pre] || PRE.clean)[1]); if (o.cus) Object.assign(d, o.cus); for (const k in LOAD) if (o[k]) for (const c in LOAD[k]) d[c] += LOAD[k][c]; return d; }
  // Feld am Kompass in Rumpfachsen, in Einheiten des waagrechten Erdfelds am Ort. k: Kompensierung { a, b, c } in Grad
  function field(h, d, k, lat) {
    k = k || { a: 0, b: 0, c: 0 }; const e = earth(lat === undefined ? HOME : lat), u = E0.H / e.H, z = (e.Z / e.H) / (E0.Z / E0.H), s = d.D * DEG, r = h * DEG;
    const P = ((d.B + k.b) * u + d.Bz * z) * DEG, Q = (d.C + k.c) * u * DEG, ex = Math.cos(r), ey = -Math.sin(r), X = ex * (1 + s) + P, Y = ey * (1 - s) + Q;
    const hc = n360(-Math.atan2(Y, X) / DEG - (d.A + k.a)); return { P, Q, ex, ey, X, Y, hc, dev: n180(h - hc), psi: n180(h + Math.atan2(Y, X) / DEG) };
  }
  const dev = (h, d, k, lat) => field(h, d, k, lat).dev;
  const coef = (n, e, s, w) => ({ A: (n + e + s + w) / 4, B: (e - w) / 2, C: (n - s) / 2 });
  const coefOf = (d, k, lat) => coef(...[0, 90, 180, 270].map(h => dev(h, d, k, lat)));
  const maxDev = (d, k, lat) => { let m = 0, at = 0; for (let h = 0; h < 360; h += 5) { const v = Math.abs(dev(h, d, k, lat)); if (v > m + 1e-9) { m = v; at = h; } } return { m, at }; };
  const law = (h, c) => c.A + c.B * Math.sin(h * DEG) + c.C * Math.cos(h * DEG);
  // Karte: FOR missweisend, STEER Kompasskurs
  const card = (d, k, lat, st) => { const L = []; for (let h = 0; h < 360; h += st || 30) L.push([h, Math.round(field(h, d, k, lat).hc) % 360]); return L; };
  /* ---------- Ablauf der Swings: Drehen, Halten, Messen, Stellen ---------- */
  const RATE = 22;
  function zero(h, key, frac, d, k) { const n = Object.assign({}, k), v = dev(h, d, k); for (let i = 0; i < 16; i++) { const s = key === 'b' ? Math.sin(h * DEG) : Math.cos(h * DEG); n[key] -= (dev(h, d, n) - v * (1 - frac)) * s; } return n; }
  function program(m, d) {
    const L = []; let t = 0, h0 = 0, k = { a: 0, b: 0, c: 0 }; const add = (h, kind, hold, f) => { t += Math.abs(h - h0) / RATE; const k0 = k; if (f) k = f(k0); L.push({ t0: t, t1: t + hold, h, kind, k0, k1: k, d0: dev(h, d, k0), d1: dev(h, d, k) }); t += hold; h0 = h; };
    if (m === 'abc') {
      for (const h of [0, 90, 180, 270]) add(h, 'rec', 3); const c = coef(...L.map(s => s.d0));
      add(360, 'corr', 7, q => ({ a: q.a - c.A, b: q.b, c: q.c - c.C })); add(450, 'corr', 5, q => ({ a: q.a, b: q.b - c.B, c: q.c }));
    } else { add(0, 'corr', 5, q => zero(0, 'c', 1, d, q)); add(90, 'corr', 5, q => zero(90, 'b', 1, d, q)); add(180, 'corr', 5, q => zero(180, 'c', 0.5, d, q)); add(270, 'corr', 5, q => zero(270, 'b', 0.5, d, q)); }
    const s = m === 'abc' ? 480 : 300; for (let i = 0; i < 12; i++) add(s + i * 30, 'chk', 1.3); return { m, L, T: t + 1.5, d, coef: m === 'abc' ? coef(...L.slice(0, 4).map(q => q.d0)) : null };
  }
  function at(p, t) {
    let i = p.L.findIndex(s => t < s.t1); if (i < 0) i = p.L.length - 1; const s = p.L[i], q = p.L[i - 1], hold = t >= s.t0;
    const h = hold ? s.h : lerp(q ? q.h : 0, s.h, q ? smooth(t, q.t1, s.t0) : 1), u = s.kind === 'corr' ? smooth(t, s.t0 + 1.5, s.t1 - 1) : 1, k = hold ? { a: lerp(s.k0.a, s.k1.a, u), b: lerp(s.k0.b, s.k1.b, u), c: lerp(s.k0.c, s.k1.c, u) } : s.k0;
    const read = p.L.filter(r => r.kind !== 'chk' ? t >= r.t0 + 0.8 : t >= r.t0 + 0.3), chk = read.filter(r => r.kind === 'chk'); return { i, s, hold, h: n360(h), k, u, read, chk };
  }
  /* ---------- Kompassplatz: Ablenkung in Grad an der Stelle x (Ost), z (Süd) in Metern, 1,5 m über dem Boden ---------- */
  const SITE = { clean: ['Good site', 'Nothing magnetic near'], cable: ['Buried DC cable', '25 A, 1 m deep'], hangar: ['Steel hangar', '30 m from the centre'], rebar: ['Steel mesh in the slab', 'Reinforced concrete'], truck: ['Parked tug', 'Forgotten on the pad'] };
  const CB = 35, SP = { cable: { z: -9, y: -2.5, I: 25 }, hangar: { x: 34, z: -6, m: 6e4 }, truck: { x: 11, z: 5, m: 700 } };
  const dip = (x, z, y, m) => { const r2 = x * x + z * z + y * y, r = Math.sqrt(r2), B = 0.1 * m / (r2 * r), mr = -z / r; return [B * 3 * mr * x / r, B * (3 * mr * z / r + 1)]; };   // Dipol nach Norden (−z), Ergebnis µT
  const h2 = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const vn = (x, z) => { const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(h2(i, j), h2(i + 1, j), u), lerp(h2(i, j + 1), h2(i + 1, j + 1), u), v); };
  function siteDev(k, x, z) {
    let bx = 0, bz = 0; if (k === 'cable') { const c = Math.cos(CB * DEG), n = Math.sin(CB * DEG), d = x * n + (z - SP.cable.z) * c, b = 0.2 * SP.cable.I / Math.hypot(d, SP.cable.y); bx = b * n; bz = b * c; }   // Feld am Boden quer zum Kabel
    if (k === 'hangar') [bx, bz] = dip(x - SP.hangar.x, z - SP.hangar.z, -3, SP.hangar.m); if (k === 'truck') [bx, bz] = dip(x - SP.truck.x, z - SP.truck.z, 0.7, SP.truck.m);
    if (k === 'rebar' && Math.hypot(x, z) < 17) { bx = (vn(x * 0.55 + 9, z * 0.55) - 0.5) * 3.2; bz = (vn(x * 0.55, z * 0.55 + 30) - 0.5) * 3; }
    return Math.atan2(bx, E0.H - bz) / DEG;
  }
  const siteMax = k => { let m = 0; for (let x = -6; x <= 6; x += 0.5) for (let z = -6; z <= 6; z += 0.5) if (x * x + z * z <= 36) m = Math.max(m, Math.abs(siteDev(k, x, z))); return m; };
  /* ---------- Magnettisch: Erdfeld nach Norden (−z), Pole der Probe, Draht. a = Drehung der Probe (0 = Nordende nach Norden) ---------- */
  const SPEC = { earth: 'Earth only', magnet: 'Hard iron', soft: 'Soft iron', alu: 'Aluminium', wire: 'Wire with current' }, BL = 1.5;
  const softM = a => Math.cos(a * DEG);                                // Magnetisierung des weichen Stabs: Anteil des Erdfelds entlang seiner Achse
  function bench(sp, a, x, z, I) {
    let bx = 0, bz = -1; const r = a * DEG, ax = Math.sin(r), az = -Math.cos(r), q = sp === 'magnet' ? 3.2 : sp === 'soft' ? 2.4 * softM(a) : 0;
    if (q) for (const s of [1, -1]) { const dx = x - s * ax * BL, dz = z - s * az * BL, d = Math.pow(dx * dx + dz * dz + 0.06, 1.5); bx += s * q * dx / d; bz += s * q * dz / d; }
    if (sp === 'wire' && I) { const r2 = x * x + z * z + 0.05; bx += I * -z * 1.6 / r2; bz += I * x * 1.6 / r2; } return [bx, bz];
  }
  /* ---------- Fluxvalve: drei Schenkel, 0°, 120°, 240° zur Nase; Spannung nach dem Anteil des Felds entlang des Schenkels ---------- */
  const flux = h => [0, 120, 240].map(l => Math.cos((h + l) * DEG)), fluxBack = v => n360(Math.atan2((v[2] - v[1]) / Math.sqrt(3), (2 * v[0] - v[1] - v[2]) / 3) / DEG);
  /* ---------- Aufgaben ---------- */
  const s1 = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + '°', p3 = v => String(n360(Math.round(v)) || 360).padStart(3, '0'), ew = v => v === 0 ? '0°' : Math.abs(v) + '° ' + (v > 0 ? 'E' : 'W');
  const QTYPE = [['all', 'Mixed'], ['abc', 'Coefficients'], ['law', 'Deviation on a heading'], ['conv', 'Compass and magnetic'], ['half', 'Half the error'], ['var', 'With variation']];
  function question(rnd, type) {
    const T = QTYPE.slice(1).map(q => q[0]), ty = type && type !== 'all' ? type : T[Math.floor(rnd() * T.length)], ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)), nz = (a, b) => { let v = 0; while (!v) v = ri(a, b); return v; };
    const mk = (q, good, bad, why, d) => { const a = [good]; for (const b of bad) if (!a.includes(b) && a.length < 4) a.push(b); let g = 1; while (a.length < 4) { const x = good.replace(/\d+(?=°)/, m => String(+m + g).padStart(m.length, '0')); g++; if (!a.includes(x)) a.push(x); } for (let i = 3; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return { type: ty, q, a, c: a.indexOf(good), why, d: d || {} }; };
    if (ty === 'abc') { const A = ri(-2, 2), B = nz(-6, 6), C = nz(-6, 6), v = [A + C, A + B, A - C, A - B], w = 'ABC'[ri(0, 2)], val = { A, B, C }[w], o = { A: [v[0] + v[1] + v[2] + v[3], (v[1] - v[3]) / 2, (v[0] - v[2]) / 2], B: [v[1] - v[3], C, -B], C: [v[0] - v[2], B, -C] }[w];
      return mk(`Deviations: N ${s1(v[0])}, E ${s1(v[1])}, S ${s1(v[2])}, W ${s1(v[3])}. How large is <b>coefficient ${w}</b>?`, s1(val), [...o, val + 1, val - 2, val + 3].map(s1), { A: `A = (N + E + S + W) / 4 = ${s1(A)}. It is the mean of the four.`, B: `B = (E − W) / 2 = (${s1(v[1])} − (${s1(v[3])})) / 2 = ${s1(B)}.`, C: `C = (N − S) / 2 = (${s1(v[0])} − (${s1(v[2])})) / 2 = ${s1(C)}.` }[w], { A, B, C }); }
    if (ty === 'law') { const A = ri(-2, 2), B = nz(-4, 4) * 2, C = nz(-4, 4) * 2, h = [30, 60, 120, 150, 210, 240, 300, 330][ri(0, 7)], x = law(h, { A, B, C }), g = Math.round(x), f = y => s1(Math.round(y)); return mk(`A = ${s1(A)}, B = ${s1(B)}, C = ${s1(C)}. What is the deviation on heading <b>${p3(h)}°</b>, to the nearest degree?`, f(g), [f(law(h, { A, B: C, C: B })), f(A + B + C), f(law(h, { A, B: -B, C })), f(-x)], `A + B × sin ${h}° + C × cos ${h}° = ${A} + (${(B * Math.sin(h * DEG)).toFixed(1)}) + (${(C * Math.cos(h * DEG)).toFixed(1)}) = ${x.toFixed(1)}°.`.replace(/-/g, '−'), { A, B, C, h }); }
    if (ty === 'conv') { const d = nz(-6, 6), m = ri(0, 71) * 5, to = rnd() < 0.5, c = m - d; return to ? mk(`You want to fly <b>${p3(m)}° magnetic</b>. The deviation on this heading is ${ew(d)}. Which compass heading do you steer?`, p3(c) + '°', [p3(m + d) + '°', p3(m) + '°', p3(m - 2 * d) + '°'], `Compass = magnetic − deviation, east is plus: ${p3(m)}° − (${s1(d)}) = ${p3(c)}°.`, { B: d, h: m }) : mk(`The compass reads <b>${p3(c)}°</b>. The deviation is ${ew(d)}. What is the magnetic heading?`, p3(m) + '°', [p3(c - d) + '°', p3(c) + '°', p3(m + d) + '°'], `Magnetic = compass + deviation, east is plus: ${p3(c)}° + (${s1(d)}) = ${p3(m)}°.`, { B: d, h: m }); }
    if (ty === 'half') { const w = rnd() < 0.5, e = nz(-4, 4) * 2, h = w ? 270 : 180, r = h + e, g = h + e / 2; return mk(`North and east have been set to zero. On <b>${w ? 'west' : 'south'}</b> the compass now reads ${p3(r)}°. To which reading do you turn the ${w ? 'E-W' : 'N-S'} screw?`, p3(g) + '°', [p3(h) + '°', p3(r) + '°', p3(h - e / 2) + '°'], `Take out half the error: it is ${Math.abs(e)}°, so ${Math.abs(e / 2)}° stay. Reading ${p3(g)}°.`, { A: -e / 2, h }); }
    const V = nz(-9, 9) * 1, d = nz(-4, 4), c = ri(0, 71) * 5; return mk(`Compass heading <b>${p3(c)}°</b>, deviation ${ew(d)}, variation ${ew(V)}. What is the true heading?`, p3(c + d + V) + '°', [p3(c - d - V) + '°', p3(c + d - V) + '°', p3(c - d + V) + '°'], `East is plus: ${p3(c)}° ${d > 0 ? '+' : '−'} ${Math.abs(d)}° ${V > 0 ? '+' : '−'} ${Math.abs(V)}° = ${p3(c + d + V)}°.`, { B: d, h: n360(c + d) });
  }
  return { DEG, clamp, lerp, smooth, n360, n180, HOME, earth, E0, ZERO, PRE, LOAD, dist, field, dev, coef, coefOf, maxDev, law, card, RATE, program, at, SITE, SP, CB, siteDev, siteMax, SPEC, BL, softM, bench, flux, fluxBack, QTYPE, question, s1, p3, ew };
})();
if (typeof module !== 'undefined') module.exports = CSW;
