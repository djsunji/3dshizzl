// Rechenkern: Dampfdruck, Wachstum durch Kondensation, Koaleszenz, Bergeron-Findeisen, Bereifen, Hagelbahn, Schmelzen, Warmfront im Winter.
// Einheiten: Temperatur °C, Tropfenradius µm, Durchmesser mm (Hagel cm wo angegeben), Höhe km, Zeit s. Auch mit node prüfbar (pruefen.js).
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (a, b, v) => { const u = cl((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
function tabl(P, x, log) { // Tabelle linear (oder doppelt logarithmisch) auswerten
  if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const [a, u] = P[i - 1], [b, v] = P[i]; if (log) return Math.exp(Math.log(u) + (Math.log(v) - Math.log(u)) * (Math.log(x) - Math.log(a)) / (Math.log(b) - Math.log(a))); return u + (v - u) * (x - a) / (b - a); } return P[P.length - 1][1];
}
/* ---------- Dampfdruck (hPa, Magnus nach WMO) ---------- */
const eW = t => 6.112 * Math.exp(17.62 * t / (243.12 + t)), eI = t => 6.112 * Math.exp(22.46 * t / (272.62 + t));
const rhIce = t => t >= 0 ? 100 : eW(t) / eI(t) * 100, dE = t => t >= 0 ? 0 : eW(t) - eI(t);
/* ---------- Kondensation: r² wächst gleichmässig (G rund 100 µm²/s) ---------- */
const condR = (r0, S, t) => Math.sqrt(r0 * r0 + 2 * 100 * S / 100 * t), condTime = (r, S) => r * r / (2 * 100 * S / 100);
/* ---------- Fallgeschwindigkeit (m/s) ---------- */
const VT = [[0.002, 0.00012], [0.01, 0.003], [0.02, 0.012], [0.05, 0.072], [0.1, 0.25], [0.2, 0.71], [0.3, 1.15], [0.5, 2.0], [0.8, 3.25], [1, 4.0], [2, 6.5], [3, 8.1], [4, 8.8], [5, 9.1], [6, 9.2], [10, 9.3]];
const vDrop = D => tabl(VT, D, true), vHail = Dcm => 12.4 * Math.sqrt(Dcm), vGraupel = D => 1.3 * Math.pow(D, 0.66);
// vom Graupel (lockerer Reif) zum Hagel: ab 5 mm dichtes Eis
const vIce = D => { const u = sm(3, 9, D); return vGraupel(D) * (1 - u) + vHail(D / 10) * u; };
/* ---------- Stoss und Einfangen ---------- */
const EFF = [[5, 0.01], [10, 0.03], [15, 0.05], [20, 0.1], [30, 0.35], [40, 0.55], [60, 0.75], [100, 0.87], [200, 0.94], [1000, 0.97]];
const eff = R => tabl(EFF, R);
function coalesce(R0, lwc, dt, tMax, Rend) { const L = [[0, R0]]; let R = R0, t = 0; while (t < tMax && R < Rend) { R += eff(R) * lwc * 1e-6 * vDrop(R * 2 / 1000) / 4 * 1e6 * dt; t += dt; L.push([t, R]); } return L; }
// Bahn eines kleinen Tropfens um eine fallende Kugel (Radius 1, Strömung von unten): b Abstand von der Achse, St Trägheit (Stokes-Zahl)
function orbit(b, St, visc) {
  let x = b, y = -5, vx = 0, vy = 1; const P = [[x, y]], dt = 0.01;
  for (let i = 1; i < 2700 && y < 5; i++) {
    const r = Math.max(1.0001, Math.hypot(x, y)), c = y / r, s = x / r; let ur, ut;
    if (visc) { ur = c * (1 - 1.5 / r + 0.5 / r ** 3); ut = -s * (1 - 0.75 / r - 0.25 / r ** 3); } else { ur = c * (1 - 1 / r ** 3); ut = -s * (1 + 0.5 / r ** 3); }
    const ux = ur * s + ut * c, uy = ur * c - ut * s; if (St < 0.02) { vx = ux; vy = uy; } else { vx += (ux - vx) / St * dt; vy += (uy - vy) / St * dt; }
    x += vx * dt; y += vy * dt; if (i % 10 === 0) P.push([x, y]); if (Math.hypot(x, y) < 1.0) { P.push([x, y]); return { P, hit: true }; }
  }
  return { P, hit: false };
}
/* ---------- Eiskristalle: Form nach Temperatur, Wachstum nach dem Unterschied der Dampfdrücke ---------- */
const HABIT = [[0, 'plate', 'Thin plates'], [-4, 'needle', 'Needles and columns'], [-10, 'sector', 'Plates'], [-12, 'dendrite', 'Dendrites (stars)'], [-18, 'sector', 'Plates'], [-22, 'column', 'Columns']];
const habit = t => { let h = HABIT[0]; for (const q of HABIT) if (t <= q[0]) h = q; return h; };
const dEmax = (() => { let m = 0; for (let t = -40; t < 0; t += 0.1) m = Math.max(m, dE(t)); return m; })();
const grow = t => cl(dE(t) / dEmax, 0, 1);
/* ---------- Tropfenform (Achsenverhältnis Höhe : Breite nach Pruppacher und Beard) ---------- */
const axisR = D => D < 0.5 ? 1 : cl(1.03 - 0.062 * D, 0.45, 1);
/* ---------- Gewitterwolke: Hagelbahn ---------- */
const CB = { base: 1.4, top: 12, t0: 25, zero: 25 / 6.8 };
const tCb = y => CB.t0 - 6.8 * y;
const wCb = (x, y, W) => W * sm(0.6, 5.5, y) * (1 - sm(8, 12.2, y)) * Math.exp(-(((x - 0.2) / (1.4 + W / 45)) ** 2));
const lwcCb = (y, W) => y < CB.base ? 0 : 3.6 * Math.pow(cl(W / 35, 0, 1.4), 0.9) * sm(1.4, 4, y) * sm(-38, -20, tCb(y)); // unterkühltes Wasser (g/m³), unter −38 °C keines mehr
function hailRun(W, x0) { // W: stärkster Aufwind (m/s), x0: wo das Graupelkorn in den Aufwind gerät
  const L = []; let x = x0, y = 4.4, D = 1.0, t = 0, water = 0; const dt = 2; let max = D, out = '';
  for (let i = 0; i < 2400; i++) {
    const T = tCb(y), pulse = 1 + 0.28 * Math.sin(t / 95), w = wCb(x, y, W) * pulse, lw = lwcCb(y, W) * (1 + 0.35 * Math.sin(t / 95));
    let v = vIce(D), wet = false;
    if (T < 0 && D > 0) { D += lw * 1e-3 / 900 * v / 2 * 1e3 * 0.9 * dt * (D < 5 ? 1.8 : 1); wet = lw > 0.26 * -T / Math.sqrt(D / 10) && D > 4; }
    else if (D > 0 && !out) { const m = 0.0024 * T / Math.sqrt(Math.max(D, 1) / 10) * dt; D -= m; water += m; if (D < 0.6 * max && max < 9 || D < 1) { out = 'rain'; D = Math.min(4.5, Math.max(2, max * 0.7)); } }
    if (out) v = vDrop(D);
    max = Math.max(max, out ? 0 : D); L.push({ t, x, y, D, T, w, v, wet, k: out ? 'rain' : T < 0 ? D < 5 ? 'graupel' : 'hail' : 'hail', lw });
    y += (w - v) / 1000 * dt; x += (y > 3 ? 0.0042 : 0.0015) * dt * (x > 1.6 ? 1.3 : 1); t += dt; if (y <= 0) break; if (y > 11.8) y = 11.8;
  }
  return { L, max, end: out ? 0 : D, rain: out ? D : 0, T: t, x };
}
// Von allen Körnern zeigt das Modell das, das am Boden am grössten ankommt
function hail(W) { let b = null; for (let x0 = -6; x0 <= 0; x0 += 0.1) { const h = hailRun(W, x0); if (h.x > 5.5 || h.T > 2700) continue; h.top = Math.max(...h.L.map(q => q.y)); h.s = h.end * 10 + h.max + h.top; if (!b || h.s > b.s) b = h; } return b; }
/* ---------- Warme Wolke, Nimbostratus, Stratus, Virga ---------- */
function warmTrack() { const L = []; let y = 0.75, R = 24, t = 0; for (let i = 0; i < 4000 && y > 0; i++) { const inC = y > 0.7, D = R * 2 / 1000, v = vDrop(D), w = inC && t < 2600 ? 2.6 * Math.sin(Math.PI * cl((y - 0.4) / 3.9, 0, 1)) : 0; L.push({ t, x: -0.6 + t / 2600, y, D, T: 28 - 5.8 * y, w, v, k: D < 0.1 ? 'cloud' : 'rain' }); if (inC) R += eff(R) * 2 * sm(0.6, 2, y) * 1e-6 * v / 4 * 1e6 * 2; y += (w - v) / 1000 * 2; t += 2; } return { L, T: t }; }
function nsTrack() { const L = []; let y = 6.6, t = 0, D = 0.1; const zero = 2.4; for (let i = 0; i < 9000 && y > 0; i++) { const T = (zero - y) * 6.3; let k = 'crystal', v = 0.6; if (T < 0) { D = Math.min(9, D + 0.0011 * (0.35 + grow(T)) * 4 * (y < 4 ? 2 : 1)); k = D < 3 ? 'crystal' : 'flake'; v = 0.5 + 0.06 * D; } else { const u = cl((zero - y) / 0.35, 0, 1); k = u < 1 ? 'melting' : 'rain'; v = 1 + (vDrop(2.2) - 1) * u * u; if (u >= 1) D = 2.2; } L.push({ t, x: -2.6 + t / 2300, y, D, T, w: 0.15, v, k }); y -= (v - (y > 1 ? 0.15 : 0)) / 1000 * 4; t += 4; } return { L, T: t }; }
function stTrack() { const L = []; let y = 0.66, R = 35, t = 0; for (let i = 0; i < 4000 && y > 0; i++) { const D = R * 2 / 1000, v = vDrop(D), inC = y > 0.25; if (inC) R += eff(R) * 0.45 * 1e-6 * v / 4 * 1e6 * 4 * 2.4; L.push({ t, x: -0.35 + t / 4000, y, D, T: 8 - 6 * y, w: inC ? 0.1 : 0, v, k: D < 0.1 ? 'cloud' : 'drizzle' }); y += ((inC ? 0.1 : 0) - v) / 1000 * 4; t += 4; } return { L, T: t }; }
function virgaTrack() { const L = []; let y = 5.2, t = 0, D = 0.3; const zero = 3.1, base = 3.5; for (let i = 0; i < 6000 && y > 0 && D > 0.08; i++) { const T = (zero - y) * 7; let k = 'crystal', v = 0.8; if (y > base) { D = Math.min(4, D + 0.008); if (D > 2) k = 'flake'; } else if (T < 0) { k = 'flake'; D -= 0.004; } else { if (L[L.length - 1].k === 'flake') D = 1.3; k = 'rain'; v = vDrop(D); D -= 0.0085 / Math.max(0.3, D) * 2; } L.push({ t, x: -1.5 + t / 3000, y, D: Math.max(D, 0.05), T, w: 0, v, k }); y -= v / 1000 * 4; t += 4; } return { L, T: t }; }
/* ---------- Warmfront im Winter: warme Luft gleitet auf einen Keil aus Kaltluft (Steigung 1 : 150) ---------- */
// d: Abstand von der Bodenfront in die Kaltluft (km), y km; warm: Temperatur der Warmluft am Boden, cold: Temperatur am Boden 200 km vor der Front
const frontY = d => d / 150;
const tWarm = (y, warm) => warm - 6 * y;
const tCold = (d, y, cold) => cold + (1 - cl(d / 120, 0, 1)) * 2 - 1.5 * y;
function tFront(d, y, o) { const f = frontY(d), u = d <= 0 ? 1 : sm(-0.12, 0.12, y - f); return tWarm(y, o.warm) * u + tCold(Math.max(d, 0), y, o.cold) * (1 - u); }
const CLOUDTOP = 5.2;
// Ein Niederschlagsteilchen fällt als Schnee aus der Wolke: schmelzen (0 … 1) nach der Wärmesumme, wieder gefrieren nach der Kältesumme (°C·km)
function column(d, o, n) {
  n = n || 104; const L = [], dy = CLOUDTOP / n; let melt = 0, frz = 0, warmSum = 0;
  for (let i = 0; i <= n; i++) { const y = CLOUDTOP - i * dy, T = tFront(d, y, o); if (T > 0) { if (frz > 0) frz = Math.max(0, frz - T * dy / 0.5); else melt = Math.min(1, melt + T * dy / 0.5); warmSum += T * dy; } else if (melt > 0) frz = Math.min(1, frz - T * dy / (melt >= 1 ? 5.5 : 0.45)); const k = melt < 0.12 ? 'snow' : frz >= 1 ? 'pellet' : T < 0 ? melt < 1 ? 'pellet' : 'super' : melt < 1 ? 'melting' : 'rain'; L.push({ y, T, melt, frz, k }); }
  const e = L[L.length - 1]; return { L, k: e.k, T: e.T, code: { snow: 'SN', pellet: 'PL', super: 'FZRA', rain: 'RA', melting: 'RASN' }[e.k], warmSum };
}
function bands(o) { const B = []; for (let d = 276; d >= -84; d -= 3) { const c = column(d, o).code; if (B.length && B[B.length - 1].c === c) B[B.length - 1].b = d; else B.push({ c, a: d, b: d }); } return B; }
if (typeof module !== 'undefined') module.exports = { cl, sm, tabl, eW, eI, rhIce, dE, condR, condTime, vDrop, vHail, vGraupel, vIce, eff, coalesce, orbit, HABIT, habit, grow, axisR, CB, tCb, hail, warmTrack, nsTrack, stTrack, virgaTrack, tFront, frontY, column, bands };
