// Rechnungen ohne Bild: Wägung der Cessna 172 (drei Waagen) und des A321neo (Böcke), Flotte, Standardmassen, Stichproben, Aufgaben.
// Auch mit node prüfbar: node waegung/src/pruefen.js. Hebelarme in m hinter dem Datum (C172: Brandschott, A321neo: Nase). Massen in kg.
const WGH = (function () {
  const DEG = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
  const smooth = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const G = 9.81;
  /* ---------- Cessna 172: Räder im Rumpfsystem (cessna-172/src/js/05-grundlagen.js), Federbein vorn mit Neigung ---------- */
  const W = { nx: 0.185, ny: -1.03, nr: 0.18, mx: -1.47, my: -0.87, mr: 0.2225, mz: 1.275 }, SD = { x: -0.199, y: 0.980 };
  // Neigung (Bogenmass, Nase hoch +) bei Einfederung s und Höhe der Räder über dem Boden
  function pitch(s, hn, hm) { const dx = W.nx - W.mx + SD.x * s, dy = W.ny - W.my + SD.y * s, c = (hn || 0) + W.nr - (hm || 0) - W.mr; return Math.asin(c / Math.hypot(dx, dy)) - Math.atan2(dy, dx); }
  const S1 = (() => { let a = 0, b = 0.3; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (pitch(m) > 0) a = m; else b = m; } return (a + b) / 2; })();   // Einfederung, bei der der Rumpf waagrecht liegt
  const AN = -0.16, AM = 1.47;                        // Hebelarme der Räder auf dem Wägeblatt, Flugzeug waagrecht
  const DRY = { m: 749, x: (212 * AN + 537 * AM) / 749, y: -0.02 };                  // trocken gewogen: Bug 212, links 268, rechts 269
  const UNUS = { m: 8, x: 1.22 }, FULL = 142, MLM = 1157, MAC = 1.494;                // nicht ausfliegbar 3 US gal, ausfliegbar 53 US gal zu 0.71
  const BEM = { m: DRY.m + UNUS.m, x: (DRY.m * DRY.x + UNUS.m * UNUS.x) / (DRY.m + UNUS.m) };
  const ITEM = { tools: { n: 'Tool box in the baggage area', m: 12, x: 2.4, y: -0.25 }, seat: { n: 'Rear seat missing', m: -11, x: 1.85, y: -0.2 }, wet: { n: 'Rain water and mud', m: 6, x: 1.35, y: 0.1 } }, CHOCK = 4;
  const CLEAN = () => ({ fuel: 0, tools: 0, seat: 0, wet: 0, chocks: 0, sub: 0, lev: 1, wind: 0, unus: 1 });
  const MESS = () => ({ fuel: 0.5, tools: 1, seat: 1, wet: 1, chocks: 1, sub: 0, lev: 0, wind: 0, unus: 0 });
  // Auftrieb auf dem Flügel im Luftzug: 16.2 m², Anstellwinkel 1.5° + Neigung, Nullauftrieb −2.5°
  function lift(kt, th) { const v = kt * 0.5144; return 0.5 * 1.225 * v * v * 16.2 * 0.08 * (1.5 + th / DEG + 2.5) / G; }
  function weigh(st) {
    const s = clamp(st.lev, 0, 1.6) * S1, th = pitch(s), c = Math.cos(th), sn = Math.sin(th), L = [[DRY.m, DRY.x, DRY.y]];
    if (st.fuel) L.push([st.fuel * FULL + UNUS.m, UNUS.x, 0.75]);
    for (const k in ITEM) if (st[k]) L.push([ITEM[k].m, ITEM[k].x, ITEM[k].y]);
    const lf = lift(st.wind, th); if (lf) L.push([-lf, 1.03, 0.75]);
    let m = 0, mx = 0; for (const [q, x, y] of L) { m += q; mx += q * ((-x - W.mx) * c - (y - W.my) * sn); }     // Abstand vor der Hauptachse, waagrecht gemessen
    const dx = W.nx - W.mx + SD.x * s, dy = W.ny - W.my + SD.y * s, base = dx * c - dy * sn, n = mx / base, r = m - n;
    return { n, l: r * 268 / 537 + (st.chocks ? CHOCK / 2 : 0), r: r * 269 / 537 + (st.chocks ? CHOCK / 2 : 0), th, lift: lf, s };
  }
  const half = v => Math.round(v * 2) / 2;
  // Wägeblatt: Anzeigen auf halbe Kilogramm, Tara, nicht ausfliegbarer Treibstoff
  function sheet(st) {
    const w = weigh(st), n = half(w.n), l = half(w.l), r = half(w.r), t = st.chocks && st.sub ? CHOCK : 0, g = n + l + r, net = g - t, mom = n * AN + (l + r - t) * AM;
    const add = st.unus ? UNUS.m : 0, m = net + add, M = mom + add * UNUS.x, x = M / m;
    return { n, l, r, g, t, net, mom, xn: mom / net, add, m, M, x, dm: m - BEM.m, dx: x - BEM.x, w };
  }
  const CHECK = [['fuel', 'Fuel is still in the tanks'], ['tools', 'Tool box still on board'], ['seat', 'Rear seat is missing'], ['wet', 'Aircraft is wet and dirty'], ['tare', 'Chocks are on the scales, tare not subtracted'], ['lev', 'Aircraft is not level'], ['wind', 'Door is open: wind on the wings'], ['unus', 'Unusable fuel not added']];
  function faults(st) { const f = []; if (st.fuel) f.push('fuel'); for (const k of ['tools', 'seat', 'wet']) if (st[k]) f.push(k); if (st.chocks && !st.sub) f.push('tare'); if (Math.abs(st.lev - 1) > 0.06) f.push('lev'); if (st.wind) f.push('wind'); if (!st.unus) f.push('unus'); return f.map(k => CHECK.find(c => c[0] === k)); }
  /* ---------- Ganze Wägung als Ablauf ---------- */
  const PROG = [[0, 5, 'Clean and dry it, take loose items out'], [5, 11, 'Drain the fuel'], [11, 19, 'Roll it onto the scales'], [19, 22, 'Release the brakes, chocks off the scales'], [22, 29, 'Level it with the nose strut'], [29, 35, 'Read all three scales'], [35, 44, 'Add the unusable fuel: basic empty mass']], PT = 44;
  function prog(t) { const st = CLEAN(); st.fuel = 0.5 * (1 - smooth(t, 5.4, 10.8)); st.tools = t < 3 ? 1 : 0; st.lev = smooth(t, 22.4, 28.4); st.unus = t >= 36.5 ? 1 : 0; const i = Math.max(0, PROG.findIndex(p => t < p[1])), k = t >= PT ? PROG.length - 1 : i; return { st, i: k, x: lerp(-8.5, 0, smooth(t, 11.4, 18.6)), on: t >= 18.6 }; }
  /* ---------- Umbau ---------- */
  const MODS = { radio: { n: 'Old radios out', m: -9, x: 0.38, y: 0.05 }, pilot: { n: 'Autopilot servo in', m: 5, x: 3.2, y: 0.05 }, paint: { n: 'New paint', m: 6, x: 1.45, y: 0.2 } }, LIMM = 0.005 * MLM, LIMX = 0.005 * MAC;
  function modded(list) { let m = BEM.m, M = BEM.m * BEM.x; for (const k of list) { m += MODS[k].m; M += MODS[k].m * MODS[k].x; } const x = M / m, dm = m - BEM.m, dx = x - BEM.x; return { m, x, dm, dx, over: Math.abs(dm) > LIMM || Math.abs(dx) > LIMX }; }
  /* ---------- A321neo auf Böcken (Airbus, Aircraft Characteristics A321, 2-14-0: 2.74 m und 21.83 m, ±6.50 m) ---------- */
  const A3 = { fwd: 2.74, wing: 21.83, wy: 6.5, m: 48400, x: 20.4, mlm: 79200, mac: 4.194, lemac: 19.53, nlg: 5.07, mlg: 21.97, crew: 2, cabin: 4, other: 1230 };
  function jacks(m, x) { const f = m * (A3.wing - x) / (A3.wing - A3.fwd); return { f, w: (m - f) / 2 }; }
  const DOM = A3.m + A3.crew * 85 + A3.cabin * 75 + A3.other;
  /* ---------- Flotte ---------- */
  const need = n => n <= 3 ? n : n <= 9 ? Math.ceil((n + 3) / 2) : Math.ceil((n + 51) / 10);
  function rng(seed) { let s = seed | 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const gauss = r => { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); };
  const FL = { dm: 0.005 * A3.mlm, dx: 0.005 * A3.mac }, FLEET = (() => { const r = rng(77), L = []; for (let i = 0; i < 30; i++) L.push({ m0: gauss(r) * 95, x0: gauss(r) * 0.0055, km: 28 + r() * 52, kx: gauss(r) * 0.0011 }); L[0] = { m0: 0, x0: 0, km: 62, kx: 0.0012 }; return L; })();
  const fleetAt = (i, y) => { const a = FLEET[i], m = a.m0 + a.km * y, x = a.x0 + a.kx * y; return { m, x, in: Math.abs(m) <= FL.dm && Math.abs(x) <= FL.dx }; };
  const outYear = i => { for (let y = 0; y <= 12; y += 0.05) if (!fleetAt(i, y).in) return y; return null; };
  /* ---------- Fluggäste: Mann 88 ± 15, Frau 70 ± 13, 80 % Männer (Verhältnis der EASA-Tabelle), mit Handgepäck ---------- */
  const NMAX = 2000, SDT = Math.sqrt(0.8 * 225 + 0.2 * 169 + 0.16 * 324), POP = (() => { const r = rng(1234), a = []; for (let i = 0; i < NMAX; i++) { const f = r() >= 0.8; a.push(Math.round(clamp(f ? 70 + 13 * gauss(r) : 88 + 15 * gauss(r), 42, 145) * 2) / 2); } return a; })();
  const AX = { pax: { x0: 40, dx: 4, nb: 26, u: 'kg per passenger' }, stat: { x0: 56, dx: 2, nb: 28, u: 'kg, average of one flight' }, bags: { x0: 0, dx: 1.5, nb: 24, u: 'kg per bag' } };
  const stat1 = L => { const n = L.length, m = L.reduce((a, b) => a + b, 0) / n, s = n > 1 ? Math.sqrt(L.reduce((a, b) => a + (b - m) * (b - m), 0) / (n - 1)) : 0; return { n, m, s, e: n > 1 ? 1.96 * s / Math.sqrt(n) / m * 100 : null }; };
  const sample = (s, r, mean) => Math.ceil(Math.pow(1.96 * s * 100 / (r * mean), 2) - 1e-9);                      // AMC2 CAT.POL.MAB.100(e)
  const FLN = 600, statCache = {};
  // Mittel je Flug bei n Fluggästen: jede Person neu gezogen
  function flights(n) { if (!statCache[n]) { const r = rng(99 + n), a = []; for (let f = 0; f < FLN; f++) { let s = 0; for (let i = 0; i < n; i++) s += POP[Math.floor(r() * NMAX)]; a.push(s / n); } statCache[n] = a; } return statCache[n]; }
  const INC = n => n <= 5 ? 16 : n <= 9 ? 8 : n <= 19 ? 4 : 0;
  const BAGS = { dom: ['Domestic', 11], eur: ['European region', 13], int: ['Intercontinental', 15] }, bagCache = {};
  function bags(k) { if (!bagCache[k]) { const r = rng(5 + k.length + k.charCodeAt(0)), a = []; for (let i = 0; i < NMAX; i++) a.push(Math.round(clamp(BAGS[k][1] + 4.4 * gauss(r), 2.5, 32) * 2) / 2); bagCache[k] = a; } return bagCache[k]; }
  const QT = 46, STEP = 1.1, SLOW = 20;               // erst einer nach dem anderen, dann Zeitraffer
  function count(t, max) { if (t <= SLOW * STEP) return Math.floor(t / STEP + 1e-6); return Math.min(max, Math.floor(SLOW * Math.pow(max / SLOW, clamp((t - SLOW * STEP) / 18, 0, 1)) + 1e-6)); }
  function bins(L, n, ax) { const b = new Array(ax.nb).fill(0); for (let i = 0; i < n; i++) b[clamp(Math.floor((L[i] - ax.x0) / ax.dx), 0, ax.nb - 1)]++; return b; }
  // Gruppen, für die die Standardmasse nicht passt
  const GROUPS = {
    mix: { n: 'A normal mix', as: 84, L: POP.slice(0, 48), an: '48 × 84 kg' },
    team: { n: 'Rugby teams', as: 84, L: (() => { const r = rng(8); return Array.from({ length: 48 }, () => Math.round(clamp(110 + 11 * gauss(r), 85, 140))); })(), an: '48 × 84 kg' },
    kids: { n: 'A school class', as: 84, L: (() => { const r = rng(9); return Array.from({ length: 48 }, (_, i) => i < 4 ? 80 : Math.round(clamp(34 + 5 * gauss(r), 22, 48))); })(), an: '48 × 84 kg' },
    miss: { n: '38 women booked as «Miss»', as: 0, L: Array.from({ length: 48 }, (_, i) => i < 38 ? 69 : 83), sum: 38 * 35 + 10 * 83, an: '38 × 35 kg + 10 × 83 kg' },
  };
  function group(k) { const g = GROUPS[k], act = g.L.reduce((a, b) => a + b, 0), as = g.sum || g.as * g.L.length; return { act, as, d: act - as }; }
  const PAXT = { big: { male: 88, female: 70, all: 84 }, charter: { male: 83, female: 69, all: 76 }, s5: { male: 104, female: 86 }, s9: { male: 96, female: 78 }, s19: { male: 92, female: 74 }, child: 35 };
  const small = n => n <= 5 ? PAXT.s5 : n <= 9 ? PAXT.s9 : PAXT.s19;
  /* ---------- Aufgaben ---------- */
  const f0 = v => Math.round(v).toLocaleString('en-US').replace('-', '−'), f1 = v => v.toFixed(1).replace('-', '−'), f2 = v => v.toFixed(2).replace('-', '−'), pick = (r, a) => a[Math.min(a.length - 1, Math.floor(r() * a.length))], rint = (r, a, b, st) => a + st * Math.floor(r() * (Math.floor((b - a) / st) + 1));
  const TASK = {
    cg: r => { const n = rint(r, 160, 260, 5), m = rint(r, 480, 640, 10), an = pick(r, [-0.2, -0.15, -0.3]), am = pick(r, [1.4, 1.5, 1.6]), W = n + m, v = (n * an + m * am) / W; return { q: `Weighing: nose wheel ${n} kg at ${f2(an)} m, both main wheels together ${m} kg at ${f2(am)} m from the datum. Where is the CG?`, v: [v, (n * -an + m * am) / W, (an + am) / 2, m * am / m - n * -an / m - 0.2], u: ' m', f: f2, why: `(${n} × ${f2(an)} + ${m} × ${f2(am)}) ÷ ${W} = <b>${f2(v)} m</b>. The nose wheel is ahead of the datum, so its arm is negative.` }; },
    nose: r => { const W = rint(r, 40000, 52000, 1000), a = 5, b = pick(r, [20, 22, 24]), x = b - pick(r, [1.2, 1.5, 1.8, 2.4]), v = W * (b - x) / (b - a); return { q: `An aircraft has a mass of ${f0(W)} kg and its CG at ${f1(x)} m. The nose gear is at ${a} m, the main gear at ${b} m. What does the scale under the nose gear show?`, v: [v, W * (x - a) / (b - a), W * (b - x) / b, v * 2], u: ' kg', f: f0, why: `Moments about the main gear: ${f0(W)} × (${b} − ${f1(x)}) ÷ (${b} − ${a}) = <b>${f0(v)} kg</b>.` }; },
    bem: r => { const g = rint(r, 700, 820, 5), t = pick(r, [4, 5, 6, 8]), k = pick(r, [10, 14, 18]), u = pick(r, [7, 9, 12]), v = g - t - k + u; return { q: `The scales show ${g} kg in total, with ${t} kg of chocks on them. A ${k} kg tool box was forgotten on board. The tanks are completely empty; the unusable fuel is ${u} kg. What is the basic empty mass?`, v: [v, g - t - k, g + t - k + u, g - t + u], u: ' kg', f: f0, why: `${g} − ${t} − ${k} + ${u} = <b>${v} kg</b>. Tare and tools do not belong to the aircraft, the unusable fuel does.` }; },
    fleet: r => { const n = pick(r, [3, 5, 7, 9, 19, 29, 39, 49]), v = need(n), o = [Math.ceil((n + 3) / 2), Math.ceil((n + 51) / 10), n, Math.ceil(n / 2), Math.max(1, v - 1), v + 1, v + 2, v + 3].filter((x, i, a) => x !== v && a.indexOf(x) === i).slice(0, 3); return { q: `An operator uses one fleet mass for ${n} identical aeroplanes. How many must be weighed at least for the fleet evaluation?`, v: [v, ...o], u: '', f: f0, why: n <= 3 ? `With 2 or 3 aeroplanes all of them: <b>${v}</b>.` : n <= 9 ? `4 to 9 aeroplanes: (n + 3) ÷ 2 = (${n} + 3) ÷ 2 = <b>${v}</b>.` : `10 or more: (n + 51) ÷ 10 = (${n} + 51) ÷ 10 = <b>${v}</b>.` }; },
    half: r => { const m = pick(r, [58000, 66000, 72000, 78000, 142000, 190000]), v = 0.005 * m; return { q: `The maximum landing mass is ${f0(m)} kg. By how much may the dry operating mass change in total before mass and CG must be established again?`, v: [v, v * 2, v / 2, v * 10], u: ' kg', f: f0, why: `0.5 % of the maximum landing mass: 0.005 × ${f0(m)} = <b>${f0(v)} kg</b>.` }; },
    pax: r => { const ch = r() < 0.4, a = rint(r, 90, 170, 5), k = rint(r, 2, 14, 2), i = rint(r, 1, 4, 1), s = ch ? 76 : 84, v = a * s + k * 35; return { q: `${ch ? 'Holiday charter' : 'Scheduled flight'} with a 180-seat aeroplane: ${a} adults, ${k} children and ${i} infant${i > 1 ? 's' : ''} on an adult's lap. What is the passenger mass with standard masses (all adult)?`, v: [v, a * (ch ? 84 : 76) + k * 35, (a + k) * s, a * s + (k + i) * 35], u: ' kg', f: f0, why: `${a} × ${s} + ${k} × 35 = <b>${f0(v)} kg</b>. Infants on a lap count 0 kg.` }; },
    small: r => { const n = pick(r, [4, 5, 6, 8, 9, 12, 19]), T = small(n), m = 1 + Math.floor(r() * Math.min(4, n - 1)), w = 1 + Math.floor(r() * Math.min(3, n - m)), hb = r() < 0.5, v = m * (T.male - (hb ? 6 : 0)) + w * (T.female - (hb ? 6 : 0)); return { q: `An aeroplane with ${n} passenger seats carries ${m} ${m > 1 ? 'men' : 'man'} and ${w} ${w > 1 ? 'women' : 'woman'}${hb ? ', without any hand baggage in the cabin' : ''}. What is their standard mass?`, v: [v, m * 88 + w * 70, (m + w) * 84, hb ? v + 6 * (m + w) : v - 6 * (m + w)], u: ' kg', f: f0, why: `${n <= 5 ? '1 to 5' : n <= 9 ? '6 to 9' : '10 to 19'} seats: men ${T.male} kg, women ${T.female} kg${hb ? ', each minus 6 kg without hand baggage' : ''}. Together <b>${f0(v)} kg</b>.` }; },
    dom: r => { const b = rint(r, 38000, 46000, 500), c = pick(r, [3, 4, 5]), k = rint(r, 600, 1200, 100), v = b + 170 + c * 75 + k; return { q: `Basic empty mass ${f0(b)} kg, 2 pilots, ${c} cabin crew, catering and water ${k} kg. What is the dry operating mass with standard crew masses?`, v: [v, b + 150 + c * 85 + k, b + (2 + c) * 84 + k + 100, b + 170 + c * 75], u: ' kg', f: f0, why: `${f0(b)} + 2 × 85 + ${c} × 75 + ${k} = <b>${f0(v)} kg</b>.` }; },
    mod: r => { const m = rint(r, 700, 900, 20), x = 1.0, k = pick(r, [10, 12, 15, 20]), a = pick(r, [2.6, 3.0, 3.4]), out = r() < 0.4, sg = out ? -1 : 1, v = (m * x + sg * k * a) / (m + sg * k); return { q: `Basic empty mass ${m} kg, CG at 1.00 m. Equipment of ${k} kg at ${f1(a)} m is ${out ? 'removed' : 'installed'}. Where is the new empty CG?`, v: [v, (m * x - sg * k * a) / (m - sg * k), 1 + sg * k * a / m + 0.03 * sg, 1 + sg * 0.005 - 0.02 * sg], u: ' m', f: v => v.toFixed(3), why: `(${m} × 1.00 ${out ? '−' : '+'} ${k} × ${f1(a)}) ÷ ${m + sg * k} = <b>${v.toFixed(3)} m</b>.` }; },
    verbal: r => { const a = rint(r, 60, 95, 1), b = rint(r, 55, 90, 1), v = a + b + 20; return { q: `A six-seat aeroplane. Two passengers state their body mass: ${a} kg and ${b} kg. With the smallest additions of the AMC for clothing and hand baggage, which mass do you use for both?`, v: [v, a + b, a + b + 10, a + b + 12], u: ' kg', f: f0, why: `At least 4 kg for clothing and 6 kg for hand baggage each: ${a} + ${b} + 2 × 10 = <b>${v} kg</b>. Allowed only below 10 passenger seats.` }; },
  };
  const QTYPE = [['all', 'Mixed'], ['cg', 'CG from the scales'], ['nose', 'Nose scale'], ['bem', 'Basic empty mass'], ['mod', 'New equipment'], ['half', '0.5 % limit'], ['fleet', 'Fleet weighing'], ['dom', 'With crew'], ['pax', 'Passengers'], ['small', 'Small aeroplanes'], ['verbal', 'Stated mass']];
  const WHERE = { cg: 'c172', nose: 'a321', bem: 'c172', mod: 'c172', half: 'fleet', fleet: 'fleet', dom: 'a321', pax: 'pax', small: 'c172', verbal: 'c172' };
  function question(r, type) {
    for (;;) {
      const k = !type || type === 'all' ? pick(r, QTYPE.slice(1).map(q => q[0])) : type, p = TASK[k](r), a = p.v.map(x => p.f(x) + p.u); if (new Set(a).size < 4 || p.v.some(x => !isFinite(x) || (k !== 'cg' && x < 0))) continue;
      const o = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { type: k, q: p.q, a: o.map(i => a[i]), c: o.indexOf(0), why: p.why, mode: WHERE[k] };
    }
  }
  return { DEG, clamp, lerp, smooth, W, SD, S1, AN, AM, pitch, DRY, UNUS, FULL, MLM, MAC, BEM, ITEM, CHOCK, CLEAN, MESS, lift, weigh, sheet, faults, PROG, PT, prog, MODS, LIMM, LIMX, modded, A3, jacks, DOM, need, FL, FLEET, fleetAt, outYear, POP, NMAX, SDT, AX, stat1, sample, FLN, flights, INC, BAGS, bags, QT, STEP, SLOW, count, bins, GROUPS, group, PAXT, small, QTYPE, question, f0, f1, f2 };
})();
if (typeof module !== 'undefined') module.exports = WGH;
