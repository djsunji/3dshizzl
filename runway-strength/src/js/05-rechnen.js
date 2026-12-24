// Rechenkern ohne DOM: ACR-Tabellen, PCR-Code und Vergleich, Druck im Boden, Lebensdauer. Auch mit node prüfbar (pruefen.js).
// ACR-Werte: Tabellen der Hersteller (Boeing «Airplane Characteristics for Airport Planning», Airbus «Aircraft Characteristics»,
// Stand 2024 bis 2026), berechnet dort mit ICAO-ACR. Dazwischen ist interpoliert; c krümmt die Kurve so, dass die Rechenbeispiele
// aus den Boeing-Dokumenten herauskommen (777-9: 283,5 t ergibt F/B 490 und R/B 718).
const R = (() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const G = 9.80665, SUB = ['A', 'B', 'C', 'D'];
  const SUBS = {
    A: { n: 'High', e: 200, r: '150 MPa or more', soil: 'dense gravel, rock' }, B: { n: 'Medium', e: 120, r: '100 to below 150 MPa', soil: 'sandy gravel' },
    C: { n: 'Low', e: 80, r: '60 to below 100 MPa', soil: 'silt, firm clay' }, D: { n: 'Ultra low', e: 50, r: 'below 60 MPa', soil: 'soft, wet clay' },
  };
  const TYRE = { W: { n: 'Unlimited', p: Infinity }, X: { n: 'High', p: 1.75 }, Y: { n: 'Medium', p: 1.25 }, Z: { n: 'Low', p: 0.5 } };
  // Räder: [x nach vorn, z nach rechts] in m um die Mitte des Hauptfahrwerks, rechte Seite; leg = Lastanteil des Beins
  const bogie = (x, z, ax, dz, leg) => ax.flatMap(a => [-1, 1].map(s => [x + a, z + s * dz, leg / ax.length / 2]));
  const FLEET = {
    b732: { n: '737-200', full: 'Boeing 737-200', lo: { m: 29620, p: 1.25, F: [130, 130, 140, 150], R: [150, 160, 170, 180] }, hi: { m: 58332, p: 1.25, F: [260, 280, 310, 350], R: [340, 360, 380, 390] }, cF: 0.1, cR: 0.1, w: bogie(0, 2.615, [0], 0.43, 0.4596) },
    a321: { n: 'A321neo', full: 'Airbus A321neo', lo: { m: 80400, p: 1.36, F: [380, 410, 450, 510], R: [500, 530, 540, 560] }, hi: { m: 97400, p: 1.57, F: [490, 530, 580, 660], R: [650, 680, 690, 710] }, cF: 0, cR: 0, w: bogie(0, 3.795, [0], 0.465, 0.475) },
    b789: { n: '787-9', full: 'Boeing 787-9', lo: { m: 113398, p: 1.58, F: [270, 270, 280, 300], R: [260, 280, 310, 340] }, hi: { m: 255372, p: 1.58, F: [620, 660, 750, 970], R: [740, 860, 960, 1070] }, cF: 0.12, cR: 0.18, w: bogie(0, 4.9, [-0.755, 0.755], 0.76, 0.4611) },
    a359: { n: 'A350-900', full: 'Airbus A350-900', lo: { m: 217900, p: 1.68, F: [540, 540, 570, 640], R: [550, 610, 670, 750] }, hi: { m: 280900, p: 1.71, F: [700, 710, 760, 910], R: [750, 850, 950, 1060] }, cF: 0, cR: 0, w: bogie(0, 5.3, [-1.02, 1.02], 0.8675, 0.469) },
    b779: { n: '777-9', full: 'Boeing 777-9', lo: { m: 158757, p: 1.54, F: [260, 260, 270, 300], R: [250, 280, 330, 400] }, hi: { m: 352441, p: 1.54, F: [590, 650, 820, 1280], R: [820, 1040, 1220, 1400] }, cF: 0.236, cR: 0.297, w: bogie(0, 5.41, [-1.465, 0, 1.465], 0.7, 0.4715) },
    b748: { n: '747-8', full: 'Boeing 747-8', lo: { m: 197131, p: 1.52, F: [240, 240, 250, 280], R: [240, 260, 290, 330] }, hi: { m: 449056, p: 1.52, F: [560, 620, 740, 1060], R: [720, 840, 930, 1030] }, cF: 0.14, cR: 0.22, w: bogie(1.53, 5.5, [-0.735, 0.735], 0.56, 0.2367).concat(bogie(-1.54, 1.915, [-0.735, 0.735], 0.56, 0.2367)) },
    a388: { n: 'A380-800', full: 'Airbus A380-800', lo: { m: 482000, p: 1.4, F: [460, 480, 520, 660], R: [500, 620, 750, 900] }, hi: { m: 577000, p: 1.5, F: [560, 590, 660, 940], R: [660, 840, 1010, 1190] }, cF: 0, cR: 0, w: bogie(1.62, 6.23, [-0.825, 0.825], 0.65, 0.189).concat(bogie(-1.65, 2.63, [-1.6, 0, 1.6], 0.78, 0.283)) },
  };
  const ORDER = ['b732', 'a321', 'b789', 'a359', 'b779', 'b748', 'a388'];
  for (const k of ORDER) FLEET[k].wheels = FLEET[k].w.length * 2;
  // Druckwert des Flugzeugs, ungerundet und auf Zehner gerundet (so stehen die Werte in den Tabellen)
  function acrRaw(ac, m, type, sub) { const f = FLEET[ac], i = SUB.indexOf(sub), t = (m - f.lo.m) / (f.hi.m - f.lo.m), c = type === 'F' ? f.cF : f.cR, a = f.lo[type][i], b = f.hi[type][i]; return a + (b - a) * (t + c * t * (t - 1)); }
  const acr = (ac, m, type, sub) => Math.round(acrRaw(ac, m, type, sub) / 10) * 10;
  const tyreP = (ac, m) => { const f = FLEET[ac]; return lerp(f.lo.p, f.hi.p, clamp((m - f.lo.m) / (f.hi.m - f.lo.m), 0, 1)); };
  // höchste Masse, bei der ACR ≤ Grenze bleibt (null: auch mit der kleinsten Masse der Tabelle zu viel)
  function maxMass(ac, lim, type, sub) { const f = FLEET[ac]; if (acr(ac, f.hi.m, type, sub) <= lim) return f.hi.m; if (acr(ac, f.lo.m, type, sub) > lim) return null; let a = f.lo.m, b = f.hi.m; for (let i = 0; i < 40; i++) { const c = (a + b) / 2; acr(ac, c, type, sub) <= lim ? a = c : b = c; } return Math.floor(a / 100) * 100; }
  // Einzelrad mit der gleichen Wirkung: ACR = 2 × Last in Hunderten von kg, Reifendruck 1,50 MPa
  const dswl = a => a * 100 / 2;
  const code = p => `${p.pcr}/${p.type}/${p.sub}/${p.ty}/${p.ev}`;
  function check(ac, m, p) {
    const a = acr(ac, m, p.type, p.sub), pr = tyreP(ac, m), okA = a <= p.pcr, okT = pr <= TYRE[p.ty].p, over = a / p.pcr - 1;
    return { a, pr, okA, okT, over, v: !okT ? 'tyre' : okA ? 'ok' : over <= 0.1 + 1e-9 ? 'over' : 'no' };
  }
  /* Druck im Boden (Lehrmodell): jede Schicht zählt nach Odemark als so viel Boden, wie sie steif ist; darunter Boussinesq unter
     einem Kreis mit dem Reifendruck. Die seitliche Verteilung ist so gewählt, dass in jeder Tiefe nahezu die ganze Last ankommt (dicht unter der Oberfläche rechnet die Näherung bis 8 % zu viel). */
  const E = { ac: 3000, base: 300, sb: 150, pcc: 27600, cb: 500 };
  function layers(type, th, sub) {
    const e = SUBS[sub].e;
    const L = type === 'F' ? [['Asphalt', 0.15, E.ac], ['Base course', 0.3, Math.max(E.base, e * 1.5)], ['Subbase', Math.max(0, th - 0.45), Math.max(E.sb, e * 1.15)]] : [['Concrete slab', th, E.pcc], ['Base course', 0.2, E.cb]];
    let y = 0, z = 0; const out = L.map(([n, h, m]) => { const f = 0.9 * Math.cbrt(m / e), o = { n, h, m, f, y0: y, z0: z }; y += h; z += h * f; return o; });
    out.total = y; out.ze = z; return out;
  }
  const zeq = (L, d) => { for (const l of L) if (d < l.y0 + l.h) return l.z0 + (d - l.y0) * l.f; return L.ze + (d - L.total); };
  function stress(ws, L, x, d, z) {     // ws: [[x, z, Last kg, Druck MPa]], Ergebnis in kPa
    const ze = Math.max(0.001, zeq(L, d)); let s = 0;
    for (const [wx, wz, kg, p] of ws) { const a2 = kg * G / (p * 1e6) / Math.PI, r2 = (x - wx) ** 2 + (z - wz) ** 2; s += p * 1000 * (1 - Math.pow(1 + a2 / (ze * ze), -1.5)) * Math.pow(1 + r2 / (ze * ze + 1.5 * a2), -2.5); }
    return s;
  }
  const wheels = (ac, m) => { const p = tyreP(ac, m); return FLEET[ac].w.flatMap(([x, z, s]) => [[x, z, s * m, p], [x, -z, s * m, p]]); };
  const single = a => [[0, 0, dswl(a), 1.5]];
  function subPeak(ws, L) { let m = 0; const x0 = Math.min(...ws.map(w => w[0])), x1 = Math.max(...ws.map(w => w[0])), Z = ws.filter(w => w[1] >= 0).map(w => w[1]), z0 = Math.min(...Z), z1 = Math.max(...Z); for (let i = 0; i <= 12; i++) for (let j = 0; j <= 16; j++) m = Math.max(m, stress(ws, L, lerp(x0, x1, i / 12), L.total, lerp(z0, z1, j / 16))); return m; }
  /* Lebensdauer (Lehrmodell): die Piste ist auf 36'500 Überrollungen mit ACR = PCR ausgelegt, das sind 5 am Tag über 20 Jahre.
     Schaden je Überrollung wächst mit der 8. Potenz von ACR/PCR. Miner: die Anteile zählen zusammen, bei 1 ist die Piste verbraucht. */
  const LIFE = { N: 36500, Y: 20, k: 8 };
  const dmg = (r, wet) => Math.pow(r / (wet ? 0.8 : 1), LIFE.k);
  const cdfYear = (over, share, wet) => (1 - share + share * dmg(1 + over, wet)) / LIFE.Y;
  const lifeYears = (over, share, wet) => 1 / cdfYear(over, share, wet);
  /* Flugplatz mit einem Code je Fläche */
  const FIELD = {
    rwy: { n: 'Runway 09/27', pcr: 740, type: 'F', sub: 'B', ty: 'W', ev: 'T' }, twa: { n: 'Taxiway A', pcr: 740, type: 'F', sub: 'B', ty: 'W', ev: 'T' }, twb: { n: 'Taxiway B', pcr: 560, type: 'F', sub: 'B', ty: 'X', ev: 'T' },
    ap1: { n: 'Main apron', pcr: 900, type: 'R', sub: 'B', ty: 'W', ev: 'T' }, ap2: { n: 'Old apron', pcr: 400, type: 'F', sub: 'C', ty: 'Y', ev: 'U' },
  };
  const ROUTES = { a: { n: 'Taxiway A to the main apron', s: ['rwy', 'twa', 'ap1'] }, b: { n: 'Taxiway B to the main apron', s: ['rwy', 'twb', 'ap1'] }, old: { n: 'Taxiway B to the old apron', s: ['rwy', 'twb', 'ap2'] } };
  function route(ac, m, r) { const L = ROUTES[r].s.map(k => Object.assign({ k }, check(ac, m, FIELD[k]))); const i = L.findIndex(x => x.v !== 'ok'); return { L, stop: i, ok: i < 0 }; }
  return { clamp, lerp, smooth, G, SUB, SUBS, TYRE, FLEET, ORDER, acrRaw, acr, tyreP, maxMass, dswl, code, check, layers, zeq, stress, wheels, single, subPeak, LIFE, dmg, cdfYear, lifeYears, FIELD, ROUTES, route };
})();
if (typeof module !== 'undefined') module.exports = R;
