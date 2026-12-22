// Rechenkern (auch mit node prüfbar): Erdmagnetfeld nach dem World Magnetic Model, Konvergenz, Gitterkurs, Grivation, Strecken,
// Kreiseldrift, Sonnenstand am Pol und Aufgaben. Längen: Ost plus, West minus. Winkel in Grad.
const RAD = Math.PI / 180, NM_R = 3440.065;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const sm = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const n360 = a => ((a % 360) + 360) % 360;
const n180 = a => { const b = n360(a); return b > 180 ? b - 360 : b; };
const sinD = a => Math.sin(a * RAD), cosD = a => Math.cos(a * RAD);

/* ---------- Kugel (x zu 0° N 0° O, y zum Nordpol, z zu 90° W) ---------- */
const vOf = ll => { const p = ll[0] * RAD, l = ll[1] * RAD; return [Math.cos(p) * Math.cos(l), Math.sin(p), -Math.cos(p) * Math.sin(l)]; };
const llOf = v => { const r = Math.hypot(v[0], v[1], v[2]); return [Math.atan2(v[1], Math.hypot(v[0], v[2])) / RAD, Math.atan2(-v[2], v[0]) / RAD]; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const angOf = (a, b) => { const c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; return Math.atan2(Math.hypot(...c), dot(a, b)); };
const distNM = (a, b) => angOf(vOf(a), vOf(b)) * NM_R;
function slerpLL(a, b, u) { const A = vOf(a), B = vOf(b), w = angOf(A, B); if (w < 1e-9) return a.slice(); const s = Math.sin(w), k = Math.sin((1 - u) * w) / s, m = Math.sin(u * w) / s; return llOf([A[0] * k + B[0] * m, A[1] * k + B[1] * m, A[2] * k + B[2] * m]); }
// Anfangskurs des Grosskreises
function courseOf(a, b) { const dl = b[1] - a[1]; return n360(Math.atan2(sinD(dl) * cosD(b[0]), cosD(a[0]) * sinD(b[0]) - sinD(a[0]) * cosD(b[0]) * cosD(dl)) / RAD); }
// Punkt in Richtung tt nach nm
function destOf(ll, tt, nm) { const d = nm / NM_R / RAD, la = Math.asin(cl(sinD(ll[0]) * cosD(d) + cosD(ll[0]) * sinD(d) * cosD(tt), -1, 1)) / RAD; return [la, n180(ll[1] + Math.atan2(sinD(tt) * sinD(d) * cosD(ll[0]), cosD(d) - sinD(ll[0]) * sinD(la)) / RAD)]; }

/* ---------- Magnetfeld: World Magnetic Model WMM2025 (NOAA NCEI / BGS), Stand 1.1.2027 ---------- */
// je Grad n = 1 … 12, Ordnung m = 0 … n: g, h (nT) und ihre jährliche Änderung
const WMM = '-29351.8,0,12,0;-1410.8,4545.4,9.7,-21.5;-2556.6,0,-11.6,0;2951.1,-3133.6,-5.2,-27.7;1649.3,-815.1,-8,-12.1;1361,0,-1.3,0;-2404.1,-56.6,-4.2,4;1243.8,237.5,.4,-.3;453.6,-549.5,-15.6,-4.1;895,0,-1.6,0;799.5,278.6,-2.4,-1.1;55.7,-133.9,-6,4.1;-281.1,212,5.6,1.6;12.1,-375.6,-7,-4.4;-233.2,0,.6,0;368.9,45.4,1.4,-.5;187.2,220.2,0,2.2;-138.7,-122.9,.6,.4;-142,43,2.2,1.7;20.9,106.1,.9,1.9;64.4,0,-.2,0;63.8,-18.4,-.4,.3;76.9,16.8,.9,-1.6;-115.7,48.8,1.2,-.4;-40.9,-59.8,-.9,.9;14.9,10.9,.3,.7;-60.7,72.7,.9,.9;79.5,0,-0,0;-77,-48.9,-.1,.6;-8.8,-14.4,-.1,.5;59.3,-1,.5,-.8;15.8,23.4,-.1,0;2.5,-7.4,-.8,-1;-11.1,-25.1,-.8,.6;14.2,-2.3,.8,-.2;23.2,0,-.1,0;10.8,7.1,.2,-.2;-17.5,-12.6,0,.5;2,11.4,.5,-.4;-21.7,-9.7,-.1,.4;16.9,12.7,.3,-.5;15,.7,.2,-.6;-16.8,-5.2,-0,.3;.9,3.9,.2,.2;4.6,0,-0,0;7.8,-24.8,-.1,-.3;3,12.2,.1,.3;-.2,8.3,.3,-.3;-2.5,-3.3,-.3,.3;-13.1,-5.2,0,.2;2.4,7.2,.3,-.1;8.6,-.6,-.1,-.2;-8.7,.8,.1,.4;-12.9,10,-.1,.1;-1.3,0,.1,0;-6.4,3.3,0,0;.2,0,.1,-0;2,2.4,.1,-.2;-1,5.3,-0,.1;-.6,-9.1,-.3,-.1;-.9,.4,0,.1;1.5,-4.2,-.1,0;.9,-3.8,-.1,-.1;-2.7,.9,-0,.2;-3.9,-9.1,-0,-0;2.9,0,0,0;-1.5,0,-0,-0;-2.5,2.9,0,.1;2.4,-.6,0,-0;-.6,.2,0,.1;-.1,.5,-.1,-0;-.6,-.3,0,-0;-.1,-1.2,-0,.1;1.1,-1.7,-.1,-0;-1,-2.9,-.1,0;-.2,-1.8,-.1,0;2.6,-2.3,-.1,0;-2,0,0,0;-.2,-1.3,0,-0;.3,.7,-0,0;1.2,1,-0,-.1;-1.3,-1.4,-0,.1;.6,-0,-0,-0;.6,.6,.1,-0;.5,-.1,-0,-0;-.1,.8,0,0;-.4,.1,0,-0;-.2,-1,-.1,-0;-1.3,.1,-0,0;-.7,.2,-.1,-.1'.split(';').map(s => s.split(',').map(Number)), WMM_DT = 2;
function field(ll) {
  const la = cl(ll[0], -89.9999, 89.9999), a = 6378.137, f = 1 / 298.257223563, e2 = f * (2 - f), sl = sinD(la), N = a / Math.sqrt(1 - e2 * sl * sl), px = N * cosD(la), pz = N * (1 - e2) * sl, r = Math.hypot(px, pz), gc = Math.atan2(pz, px);
  const ct = Math.sin(gc), st = Math.cos(gc), P = [], D = []; let X = 0, Y = 0, Z = 0, i = 0;
  for (let n = 0; n <= 12; n++) { P[n] = []; D[n] = [];
    for (let m = 0; m <= n; m++) {
      if (n === 0) { P[0][0] = 1; D[0][0] = 0; continue; }
      if (m === n) { const k = n === 1 ? 1 : Math.sqrt((2 * n - 1) / (2 * n)); P[n][n] = k * st * P[n - 1][n - 1]; D[n][n] = k * (st * D[n - 1][n - 1] + ct * P[n - 1][n - 1]); }
      else { const k = Math.sqrt(n * n - m * m), q = Math.sqrt((n - 1) * (n - 1) - m * m), p2 = m <= n - 2 ? P[n - 2][m] : 0, d2 = m <= n - 2 ? D[n - 2][m] : 0; P[n][m] = ((2 * n - 1) * ct * P[n - 1][m] - q * p2) / k; D[n][m] = ((2 * n - 1) * (ct * D[n - 1][m] - st * P[n - 1][m]) - q * d2) / k; }
    }
    if (!n) continue; const R = Math.pow(6371.2 / r, n + 2);
    for (let m = 0; m <= n; m++) { const c = WMM[i++], g = c[0] + c[2] * WMM_DT, h = c[1] + c[3] * WMM_DT, cm = cosD(m * ll[1]), sn = sinD(m * ll[1]); X += R * (g * cm + h * sn) * D[n][m]; Y += R * m * (g * sn - h * cm) * P[n][m] / st; Z -= R * (n + 1) * (g * cm + h * sn) * P[n][m]; }
  }
  const psi = gc - la * RAD, x = X * Math.cos(psi) - Z * Math.sin(psi), z = X * Math.sin(psi) + Z * Math.cos(psi), H = Math.hypot(x, Y);
  return { x, y: Y, z, h: H, d: Math.atan2(Y, x) / RAD, i: Math.atan2(z, H) / RAD, f: Math.hypot(H, z) };
}
// Kompass nach der Horizontalkraft (NOAA): unter 2000 nT unbrauchbar, 2000 bis 6000 nT Vorsicht
const H_OUT = 2000, H_CAU = 6000, zone = h => h < H_OUT ? 'out' : h < H_CAU ? 'caution' : 'ok';
const MAGP = { n: [85.4, 133.5], s: [-63.8, 135.0] };

/* ---------- Gitter ---------- */
// Konvergenz (Ost plus): Gitterkurs = rechtweisender Kurs + Konvergenz. Nordhalbkugel: Länge West plus; Südhalbkugel: Länge Ost plus.
// lon0: Bezugsmeridian (üblich 0° Greenwich)
const conv = (ll, lon0) => (ll[0] >= 0 ? -1 : 1) * n180(ll[1] - (lon0 || 0));
const griv = (ll, lon0) => n180(conv(ll, lon0) + field(ll).d);
const toGrid = (tt, ll, lon0) => n360(tt + conv(ll, lon0)), toTrue = (gt, ll, lon0) => n360(gt - conv(ll, lon0));

/* ---------- Strecken ---------- */
// AY73: Helsinki, Norwegen, Svalbard, Pol, Nome, Beringmeer, Tokio (Verlauf nach Finnair und Flightradar24, Punkte gerundet)
// QF28: Santiago, Rand der Antarktis (südlichster Punkt 74° S wie am gemeldeten Flug), Sydney. YZF–YRB: gerader Grosskreis
const ROUTES = {
  AY73: { n: 'Helsinki to Tokyo', s: 'over the North Pole', ac: 'a359', gs: 488, a: ['Helsinki', [60.32, 24.96]], b: ['Tokyo', [35.77, 140.39]], via: [[70, 20], [78, 15], [89.99999, 15], [66, -165], [56, -176], [47, 163]] },
  QF28: { n: 'Santiago to Sydney', s: 'past Antarctica', ac: 'b789', gs: 475, a: ['Santiago', [-33.39, -70.79]], b: ['Sydney', [-33.95, 151.18]], via: [[-60, -92], [-74, -140], [-68, 172]] },
  YRB: { n: 'Yellowknife to Resolute Bay', s: 'Canadian Arctic', ac: 'b732', gs: 420, a: ['Yellowknife', [62.46, -114.44]], b: ['Resolute Bay', [74.72, -94.97]], via: [] },
};
const PATHN = 720;
for (const k in ROUTES) {
  const r = ROUTES[k], W = [r.a[1], ...r.via, r.b[1]], cum = [0]; for (let i = 1; i < W.length; i++) cum.push(cum[i - 1] + distNM(W[i - 1], W[i]));
  r.D = cum[cum.length - 1]; r.T = r.D / r.gs;
  const at = nm => { nm = cl(nm, 0, r.D); let i = 1; while (i < W.length - 1 && nm > cum[i]) i++; return slerpLL(W[i - 1], W[i], (nm - cum[i - 1]) / (cum[i] - cum[i - 1])); };
  // Ecken ausrunden: Mittel über ±35 NM als Raumvektor
  r.at = nm => { const w = Math.min(35, nm, r.D - nm); if (w < 0.5 || r.via.length < 1) return at(nm); const v = [0, 0, 0]; for (let j = -3; j <= 3; j++) { const q = vOf(at(nm + w * j / 3)); v[0] += q[0]; v[1] += q[1]; v[2] += q[2]; } return llOf(v); };
  r.sgn = r.a[1][0] >= 0 ? 1 : -1;
}
function stateAt(k, h) {
  const r = ROUTES[k], nm = cl(h * r.gs, 0, r.D), a = r.at(Math.max(0, nm - 0.6)), ll = r.at(nm), b = r.at(Math.min(r.D, nm + 0.6));
  // Gitterkurs in der Ebene des Pols gerechnet, damit er auch am Pol stetig ist
  const gt = planeCourse(a, b, r.sgn), f = field(ll), c = r.sgn > 0 ? -ll[1] : ll[1]; return { ll, nm, h, gt, tt: n360(gt - c), conv: n180(c), var: f.d, griv: n180(c + f.d), mh: n360(gt - c - f.d), f };
}
// Polarstereographische Ebene: [Gitter-Ost, Gitter-Nord] in Erdradien
function planeXY(ll, sgn) { const k = 2 * Math.tan((90 - sgn * ll[0]) * RAD / 2); return [k * sinD(ll[1]), -sgn * k * cosD(ll[1])]; }
function planeCourse(a, b, sgn) { const p = planeXY(a, sgn), q = planeXY(b, sgn); return n360(Math.atan2(q[0] - p[0], q[1] - p[1]) / RAD); }

/* ---------- Kreisel ---------- */
// Freier Kurskreisel über Grund: Die Bezugsrichtung dreht mit 15° × sin φ je Stunde nach rechts (Nordhalbkugel), gegen rechtweisend Nord
// zusätzlich mit sin φ × Längenänderung (Transport), gegen Gitter-Nord nur mit −(1 − sin φ) × Längenänderung.
const earthRate = la => 15 * sinD(la);
// o: { ref: 'grid' | 'true', nut: Breite der Korrektur oder null, real: °/h, fix: min zwischen Kontrollen oder 0 }
function gyroRun(o) {
  const r = ROUTES.YRB, n = 240, dt = r.T / n, L = []; let ll = r.a[1].slice(), e = 0, since = 0, sumE = 0, sumT = 0, fixes = 0;
  for (let i = 0; i <= n; i++) {
    const p = r.at(i / n * r.D), pn = i < n ? r.at((i + 0.5) / n * r.D) : p, plan = i < n ? courseOf(p, pn) : courseOf(r.at((n - 0.5) / n * r.D), p), g0 = toGrid(plan, p);
    L.push({ h: i * dt, ll: ll.slice(), e, gt: n360(g0 + e), plan: g0, off: xtk(ll), left: distNM(ll, r.b[1]) }); if (i === n) break;
    const nx = destOf(ll, toTrue(g0 + e, ll), r.gs * dt), dl = n180(nx[1] - ll[1]), s = sinD((ll[0] + nx[0]) / 2);
    const er = (15 * s - (o.nut === null ? 0 : earthRate(o.nut))) * dt, tr = o.ref === 'true' ? s * dl : -(1 - s) * dl; e += er + tr + o.real * dt; sumE += er; sumT += tr; ll = nx; since += dt * 60; if (o.fix && since >= o.fix - 1e-6) { e = 0; since = 0; fixes++; }
  }
  return { L, T: r.T, end: L[n], sumE, sumT, sumR: o.real * r.T, fixes, max: Math.max(...L.map(x => Math.abs(x.off))) };
}
// Ablage vom Grosskreis Yellowknife – Resolute (NM, rechts plus)
function xtk(ll) { const r = ROUTES.YRB, a = r.a[1], d = distNM(a, ll) / NM_R; return Math.asin(cl(Math.sin(d) * sinD(courseOf(a, ll) - courseOf(a, r.b[1])), -1, 1)) * NM_R; }

/* ---------- Sonne ---------- */
// Ort unter der Sonne: Deklination ±23,4° (21. Juni, 21. Dezember), Länge 15° × (12 − UTC). Ohne Zeitgleichung (höchstens 16 min, 4°)
const subSun = (summer, utc) => [summer ? 23.4 : -23.4, n180(15 * (12 - utc))];
// Am Nordpol steht die Sonne in der Gitterrichtung 15° × UTC
const sunGrid = utc => n360(15 * utc);

/* ---------- Aufgaben ---------- */
const p3 = a => String(Math.round(n360(a)) % 360).padStart(3, '0') + '°', lonT = l => { const x = Math.round(Math.abs(n180(l))); return x === 0 || x === 180 ? x + '°' : x + '°' + (n180(l) > 0 ? 'E' : 'W'); }, latT = l => Math.round(Math.abs(l)) + '°' + (l >= 0 ? 'N' : 'S');
const ew = a => { const x = Math.round(Math.abs(a)); return x === 0 || x === 180 ? x + '°' : x + '°' + (a > 0 ? 'E' : 'W'); };
const QTYPES = ['grid', 'true', 'south', 'griv', 'datum', 'line', 'gyro'];
function makeQuestion(rnd, type) {
  type = type || QTYPES[Math.floor(rnd() * QTYPES.length)]; const ri = (a, b, s) => a + Math.round(rnd() * (b - a) / s) * s, lon = () => { let l; do l = ri(-165, 165, 5); while (Math.abs(l) < 15); return l; };
  let q, good, bad, why, ll, tt, end = null, lon0 = 0; const f = p3;
  if (type === 'grid' || type === 'true' || type === 'south') {
    const S = type === 'south'; ll = [S ? -ri(66, 86, 1) : ri(68, 88, 1), lon()]; tt = ri(5, 355, 5); const c = conv(ll), gt = tt + c, back = type === 'true';
    q = `Polar stereographic chart, grid based on Greenwich. Position ${latT(ll[0])} ${lonT(ll[1])}, ${back ? 'grid' : 'true'} track ${f(back ? gt : tt)}. What is the ${back ? 'true' : 'grid'} track?`;
    good = back ? tt : gt; bad = back ? [gt + c, tt + 180, gt] : [tt - c, gt + 180, tt]; why = `${S ? 'South' : 'North'}: convergence is ${ew(c)} (longitude ${S ? 'with the same sign' : 'with the sign changed'}). ${back ? `True = grid ${c > 0 ? '−' : '+'} ${Math.abs(c)}°` : `Grid = true ${c > 0 ? '+' : '−'} ${Math.abs(c)}°`} = ${f(good)}.`;
  } else if (type === 'griv') {
    ll = [ri(68, 84, 1), lon()]; const v = ri(-40, 40, 5) || 15, gt = ri(5, 355, 5), c = conv(ll), g = n180(c + v); tt = n360(gt - c); good = gt - g; bad = [gt + g, gt - c + v, gt - c];
    q = `Grid heading ${f(gt)} at ${latT(ll[0])} ${lonT(ll[1])}, grid based on Greenwich, variation ${ew(v)}. What is the magnetic heading?`; why = `Convergence ${ew(c)}, variation ${ew(v)}: grivation ${ew(g)}. Magnetic = grid ${g > 0 ? '−' : '+'} ${Math.abs(g)}° = ${f(good)}.`;
  } else if (type === 'datum') {
    ll = [ri(68, 86, 1), lon()]; lon0 = [-60, -90, 60, 90, 120, -120][Math.floor(rnd() * 6)]; if (lon0 === ll[1]) ll[1] += 10; tt = ri(5, 355, 5); const c = conv(ll, lon0); good = tt + c; bad = [tt - c, tt + conv(ll), tt + c + 180];
    q = `The grid of a polar chart is parallel to the ${lonT(lon0)} meridian. Position ${latT(ll[0])} ${lonT(ll[1])}, true track ${f(tt)}. What is the grid track?`; why = `Count the longitude from the datum meridian: ${Math.abs(c)}° to the ${c > 0 ? 'west' : 'east'}. North: grid = true ${c > 0 ? '+' : '−'} ${Math.abs(c)}° = ${f(good)}.`;
  } else if (type === 'line') {
    const la = ri(70, 80, 1), d = ri(40, 120, 20), l1 = ri(-90, 20, 10); ll = [la, l1]; end = [la, n180(l1 + d)]; tt = 90 - d / 2; good = tt; bad = [90, 90 + d / 2, d / 2 === 45 ? 30 : d / 2 === tt ? tt + 45 : d / 2];
    q = `A straight line on a polar stereographic chart runs from ${latT(la)} ${lonT(l1)} eastwards to ${latT(la)} ${lonT(l1 + d)}. What is the true track at the start?`; why = `The pole and the two points form a triangle with two equal sides. The angle at the pole is ${d}°, so each of the others is (180° − ${d}°) ÷ 2 = ${90 - d / 2}°. That is the true track at the start. At the end it is ${f(90 + d / 2)}.`;
  } else {
    const la = [30, 45, 60, 70, 80, 90][Math.floor(rnd() * 6)], h = ri(1, 4, 1), v = Math.round(15 * sinD(la) * h); ll = [la, -60]; tt = 0; good = v; const w = Math.round(15 * cosD(la) * h), o = [w, v + 15, 15 * h, Math.round(v / 2), v + 7].filter((x, i, A) => x !== v && A.indexOf(x) === i); bad = o.slice(0, 3);
    q = `A free directional gyro without latitude correction stands at ${latT(la)}. By how much does it drift in ${h} hour${h > 1 ? 's' : ''}?`; why = `15° × sin ${la}° = ${(15 * sinD(la)).toFixed(1)}° per hour, times ${h} = ${v}°.`; return pack(q, v + '°', bad.map(x => x + '°'));
  }
  const g = f(good), o = []; for (const b of [...bad, good + 90, good - 90, good + 20, good - 20].map(f)) if (b !== g && !o.includes(b) && o.length < 3) o.push(b); return pack(q, g, o);
  function pack(q, g, o) { const a = [g, ...o]; for (let i = 3; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return { type, q, a, c: a.indexOf(g), why, ll, tt: n360(tt), lon0, end }; }
}
if (typeof module !== 'undefined') module.exports = { RAD, vOf, llOf, distNM, slerpLL, courseOf, destOf, field, zone, MAGP, conv, griv, toGrid, toTrue, ROUTES, stateAt, planeXY, planeCourse, earthRate, gyroRun, xtk, subSun, sunGrid, makeQuestion, QTYPES, n360, n180, p3 };
