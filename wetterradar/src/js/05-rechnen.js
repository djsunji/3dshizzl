// Rechenkern: Gelände (../mindesthoehen/alpen-data.js), Gewitterzellen mit Radarreflektivität, das Bordradar (Keule 3.5°, Tilt, Gain,
// Dämpfung, Bodenechos mit Abschattung, Azimut-Verschmierung, Turbulenz, Bodenabbildung, Automatik), Warnung vor Scherwind, Flugwege, Fragen.
// Ohne Browser prüfbar: node wetterradar/src/pruefen.js
// Lage in km: x nach Osten, z nach Süden, x = (Länge − 8.5) · KX, z = −(Breite − 46.5) · KZ. Höhen der Zellen in km, Flughöhen in ft.
const FTK = 0.0003048, NMK = 1.852, LON0 = 8.5, LAT0 = 46.5, KX = 76.63, KZ = 111.2, RE2 = 16990;   // RE2 = 2 × 4/3 Erdradius
const _cl = (v, a, b) => Math.max(a, Math.min(b, v)), _D = Math.PI / 180;
const sstep = (a, b, v) => { const u = _cl((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const w360 = a => (a % 360 + 360) % 360, w180 = a => ((a + 180) % 360 + 360) % 360 - 180;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const ll = (lat, lon) => ({ x: (lon - LON0) * KX, z: -(lat - LAT0) * KZ });

/* ---------- Gelände, Seen, Städte ---------- */
const HG = (() => {
  const o = (typeof window !== 'undefined' ? window : globalThis).ALPEN, s = typeof atob === 'function' ? atob(o.b) : Buffer.from(o.b, 'base64').toString('latin1');
  const n = o.nx, m = o.nz, I = new Int32Array(n * m), H = new Float32Array(n * m); let k = 0;
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const c = j * n + i, p = i && j ? I[c - 1] + I[c - n] - I[c - n - 1] : i ? I[c - 1] : j ? I[c - n] : 0; let d = s.charCodeAt(k++);
    if (d === 127) { d = (s.charCodeAt(k) << 8 | s.charCodeAt(k + 1)) - 32768; k += 2; } else if (d > 127) d -= 256;
    I[c] = p + d; H[c] = I[c] * o.u;
  }
  return { H, nx: n, nz: m, x0: o.x0, z0: o.z0, d: o.d };
})();
const inMap = (x, z) => x > HG.x0 && z > HG.z0 && x < HG.x0 + (HG.nx - 1) * HG.d && z < HG.z0 + (HG.nz - 1) * HG.d;
const PLAIN = 0.09;                                                    // ausserhalb der Karte: Ebene in 90 m Höhe
function hK(x, z) {                                                     // km über Meer
  if (!inMap(x, z)) return PLAIN;
  const u = (x - HG.x0) / HG.d, v = (z - HG.z0) / HG.d, i = Math.min(HG.nx - 2, u | 0), j = Math.min(HG.nz - 2, v | 0), a = u - i, b = v - j, k = j * HG.nx + i, H = HG.H;
  return ((H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + HG.nx] * (1 - a) + H[k + HG.nx + 1] * a) * b) / 1000;
}
// Bodenart je Rasterpunkt: 1 See (von einem Punkt im See aus über die ebene Fläche gefüllt), 2 Stadt
const LAKES = [['Lago Maggiore', 45.95, 8.63], ['Lago Maggiore', 46.12, 8.74], ['Lago di Como', 46.05, 9.27], ['Lago di Como', 45.90, 9.15], ['Lago di Lugano', 45.97, 8.97], ['Lago di Varese', 45.82, 8.74], ['Lago d’Orta', 45.81, 8.40], ['Lake Zurich', 47.27, 8.62], ['Lake Lucerne', 47.01, 8.40], ['Lake Zug', 47.13, 8.48], ['Lake Constance', 47.62, 9.35], ['Walensee', 47.12, 9.20], ['Lake Thun', 46.69, 7.72], ['Lake Brienz', 46.73, 7.97]];
const TOWNS = [['Milano', 45.465, 9.19, 11], ['Novara', 45.446, 8.62, 3.5], ['Pavia', 45.185, 9.155, 3], ['Vercelli', 45.325, 8.42, 2.5], ['Alessandria', 44.912, 8.615, 3.5], ['Varese', 45.82, 8.825, 4], ['Como', 45.81, 9.085, 3.5], ['Bergamo', 45.695, 9.67, 4.5], ['Monza', 45.584, 9.274, 4.5], ['Busto Arsizio', 45.612, 8.85, 5], ['Torino', 45.07, 7.68, 8], ['Lugano', 46.01, 8.955, 3], ['Biella', 45.565, 8.055, 3], ['Zürich', 47.38, 8.54, 7], ['Luzern', 47.05, 8.305, 3], ['Bern', 46.948, 7.447, 4.5], ['Basel', 47.56, 7.6, 6], ['Winterthur', 47.5, 8.73, 3.5], ['Vigevano', 45.316, 8.855, 2.5], ['Voghera', 44.992, 9.01, 2], ['Casale Monferrato', 45.134, 8.452, 2], ['Mortara', 45.252, 8.737, 1.5], ['Lodi', 45.314, 9.503, 2.2], ['Asti', 44.9, 8.206, 2.5]];
const KIND = (() => {
  const g = HG, K = new Uint8Array(g.nx * g.nz), R = 40;
  for (const [, la, lo, r] of TOWNS) { const p = ll(la, lo), q = Math.ceil(r / g.d), ci = Math.round((p.x - g.x0) / g.d), cj = Math.round((p.z - g.z0) / g.d); for (let j = cj - q; j <= cj + q; j++) for (let i = ci - q; i <= ci + q; i++) if (i >= 0 && j >= 0 && i < g.nx && j < g.nz && Math.hypot(i - ci, j - cj) * g.d < r * (0.75 + 0.25 * Math.sin(i * 0.9) * Math.cos(j * 1.1))) K[j * g.nx + i] = 2; }
  for (const [, la, lo] of LAKES) {
    const p = ll(la, lo), ci = Math.round((p.x - g.x0) / g.d), cj = Math.round((p.z - g.z0) / g.d); let s = cj * g.nx + ci, b = 1e9;
    for (let j = cj - 5; j <= cj + 5; j++) for (let i = ci - 5; i <= ci + 5; i++) if (i >= 0 && j >= 0 && i < g.nx && j < g.nz && g.H[j * g.nx + i] < b) { b = g.H[j * g.nx + i]; s = j * g.nx + i; }
    const Q = [s]; K[s] = 1; while (Q.length) { const k = Q.pop(), i = k % g.nx, j = (k / g.nx) | 0; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + c, q = v * g.nx + u; if (u < 0 || v < 0 || u >= g.nx || v >= g.nz || K[q] === 1 || Math.abs(g.H[q] - b) > 4 || Math.hypot(u - ci, v - cj) * g.d > R) continue; K[q] = 1; Q.push(q); } }
  }
  return K;
})();
const kindAt = (x, z) => { if (!inMap(x, z)) return 0; return KIND[Math.round((z - HG.z0) / HG.d) * HG.nx + Math.round((x - HG.x0) / HG.d)] || 0; };

/* ---------- Gewitterzellen ---------- */
// c: { x, z, r (km), P (dBZ unten), top (km), hail, sub: [{ dx, dz, r, P }] zusätzliche Kerne, tb Turbulenz, sharp }
// Höhenwind aus Westen: der Amboss zieht nach Osten (+x).
const FRZ = 4.0;                                                       // Nullgradgrenze 4 km, rund 13,000 ft
const vh = (x, y, z) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function noise3(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let a = x - i, b = y - j, c = z - k; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c);
  const f = (p, q) => vh(i, j + p, k + q) * (1 - a) + vh(i + 1, j + p, k + q) * a; return (f(0, 0) * (1 - b) + f(1, 0) * b) * (1 - c) + (f(0, 1) * (1 - b) + f(1, 1) * b) * c;
}
const coresOf = c => c._k || (c._k = [{ dx: 0, dz: 0, r: c.r, P: c.P }, ...(c.sub || [])]);
const reach = c => c._r || (c._r = Math.max(...coresOf(c).map(k => Math.hypot(k.dx, k.dz) + k.r * 2.1)));
// Reflektivität (dBZ) im Punkt; −40 = nichts
function cellDbz(c, x, y, z) {
  if (y > c.top || y < 0) return -40; const R = reach(c), X = x - c.x, Z = z - c.z;
  let b = -40; const n = noise3(x * 0.42 + 11, y * 0.42, z * 0.42 + 5) - 0.5;
  if (Math.abs(X) < R && Math.abs(Z) < R) for (const k of coresOf(c)) {
    const q = Math.hypot(X - k.dx - Math.max(0, y - FRZ) * 0.12, Z - k.dz) / k.r * (1 + 0.45 * n); if (q > 2.4) continue;
    b = Math.max(b, k.P - (c.sharp || 13) * Math.pow(q, 2.4));
  }
  if (b > -40) { b += n * 5; const ht = c.hail ? 8.5 : 5.2; if (y > FRZ) { const u = y - FRZ; b -= c.hail ? (y < ht ? u * 0.8 : (ht - FRZ) * 0.8 + (y - ht) * 9) : u * 6.4; } }
  // Amboss und Wolkenoberteil: Eiskristalle, sehr schwaches Echo
  if (y > c.top * 0.72) { const L = c.r * 6.5, u = _cl(X / L, 0, 1), w = c.r * (1.7 + 1.5 * u), e = X > 0 ? Math.abs(Z) / w : Math.hypot(X / (c.r * 1.7), Z / w); if (X < L && e < 1) b = Math.max(b, 15 - 7 * e * e - 6 * u + n * 3); }
  else if (y > 1.2) { const e = Math.hypot(X, Z) / (c.r * 1.6); if (e < 1) b = Math.max(b, 14 - 8 * e * e + n * 3); }
  return b;
}
function dbzAt(cells, x, y, z) { let b = -40; for (const c of cells) { const L = reach(c) + c.r * 6.5; if (Math.abs(z - c.z) > L || Math.abs(x - c.x) > L) continue; const v = cellDbz(c, x, y, z); if (v > b) b = v; } return b; }
// Regenmenge aus Z = 200 R^1.6 (mm/h); Dämpfung im X-Band je km und Weg (nur Wasser, Eis fast nichts)
const rainOf = d => Math.pow(Math.pow(10, d / 10) / 200, 0.625);
const attOf = (d, y) => (d < 18 ? 0 : 0.01 * Math.pow(rainOf(d), 1.21) * (y < FRZ + 0.6 ? 1 : 0.12));
// Turbulenz (Geschwindigkeitsstreuung der Tropfen, m/s): am stärksten am Rand des Kerns
function turbAt(cells, x, y, z) { let b = 0; for (const c of cells) for (const k of coresOf(c)) { const q = Math.hypot(x - c.x - k.dx, z - c.z - k.dz) / k.r; if (q > 2.2 || y > c.top) continue; b = Math.max(b, (c.tb === undefined ? 1 : c.tb) * (8.5 * Math.exp(-(((q - 0.75) / 0.42) ** 2)) + 2) * (0.75 + 0.5 * noise3(x * 0.6, y * 0.4, z * 0.6 + 40))); } return b; }

/* ---------- Bordradar ---------- */
const BW = 3.5, AZ = 60, NA = AZ * 2 + 1, NB = 160, LEV = [20, 30, 40, 50], TURB_NM = 40, TURB_MS = 5;
const g2 = e => Math.exp(-5.545 * (e / BW) * (e / BW));                  // Keule hin und zurück
const ELS = [-2.4, -1.8, -1.2, -0.6, 0, 0.6, 1.2, 1.8, 2.4], ELW = ELS.map(g2), ELSUM = ELW.reduce((a, b) => a + b, 0);
const beamFt = (ft, nm, el) => ft + (nm * NMK * Math.tan(el * _D) + (nm * NMK) ** 2 / RE2) / FTK;   // Höhe der Strahlmitte
const autoTilt = (ft, nm) => _cl(Math.atan((FRZ * 0.85 - ft * FTK - (nm * NMK) ** 2 / RE2) / (nm * NMK)) / _D, -12, 8);
// Faustwerte des manuellen Tilts im Reiseflug je Bereich (Airbus)
const TILT_RULE = { 40: -6, 80: -3.5, 160: -1.5, 320: -1 };
// ein Strahl bei Azimut az (Grad ab Flugrichtung). r: { x, z, ft, hdg, tilt, mode: wx | wxt | map, auto, rng (NM), stab, bank, cells }
function ray(r, az) {
  const P = new Float32Array(NB), G = new Float32Array(NB), TU = new Uint8Array(NB), AT = new Float32Array(NB), a = (r.hdg + az) * _D, sx = Math.sin(a), sz = -Math.cos(a), dr = r.rng * NMK / NB, h0 = r.ft * FTK, map = r.mode === 'map';
  const t0 = r.tilt + (r.stab === false ? -Math.sin(az * _D) * (r.bank || 0) : 0);
  let hor = -90, at = 0;
  const near = r.cells.filter(c => { const L = reach(c) + c.r * 6.5, dx = c.x - r.x, dz = c.z - r.z, s = dx * sx + dz * sz; return s > -L && Math.abs(dx * sz - dz * sx) < L; });
  for (let i = 0; i < NB; i++) {
    const d = (i + 0.5) * dr, x = r.x + sx * d, z = r.z + sz * d, bend = d * d / RE2, H = hK(x, z), thg = Math.atan((H - h0 - bend) / d) / _D, el0 = r.auto ? autoTilt(r.ft, d / NMK) : t0, loss = Math.pow(10, -at / 10);
    // Boden: neu beleuchteter Streifen, Stärke nach Bodenart und Neigung
    if (thg > hor) {
      const k = kindAt(x, z), dth = i ? thg - Math.max(hor, -60) : 0.05, w = map ? (thg > el0 ? g2(thg - el0) : 1) : g2(thg - el0), rough = 5 * Math.log10(1 + Math.max(0, dth) / 0.07);
      const s = k === 1 ? 6 : (k === 2 ? 39 : 27) + Math.min(9, rough) + (noise3(x * 0.8, 3, z * 0.8) - 0.5) * 7;
      if (!r.auto && i > 0) G[i] = Math.pow(10, s / 10) * w * loss; hor = thg;
    }
    if (near.length) {
      let p = 0, w = 0, k = 0;
      for (let e = 0; e < ELS.length; e++) { const el = el0 + ELS[e]; if (el < hor) continue; const y = h0 + d * Math.tan(el * _D) + bend, v = dbzAt(near, x, y, z); if (v <= -40) continue; p += ELW[e] * Math.pow(10, v / 10); k += ELW[e] * attOf(v, y); }
      P[i] = p / ELSUM * loss; at += 2 * k / ELSUM * dr;
      if (r.mode === 'wxt' && d / NMK <= TURB_NM && p > 0) TU[i] = turbAt(near, x, h0 + d * Math.tan(el0 * _D) + bend, z) > TURB_MS ? 1 : 0;
    }
    AT[i] = at;
  }
  return { P, G, TU, AT };
}
const SHDB = 7;   // ab so viel Dämpfung (dB, hin und zurück) gilt der Bereich dahinter als Radarschatten
const AZW = [0, 1, 2, 3].map(g2);
// Bild einer Azimutspalte: Farbe Regen (C), Farbe Boden (B), Schatten (Sh). col(i) liefert den rohen Strahl zu Index i
// Farben: 0 schwarz, 1 grün, 2 gelb, 3 rot, 4 magenta (ab 50 dBZ), 5 Turbulenz, 6 Boden grün, 7 Boden bernstein (MAP)
function column(r, i, col) {
  const C = new Uint8Array(NB), B = new Uint8Array(NB), Sh = new Uint8Array(NB), D = new Float32Array(NB), n = r.gain || 0, c0 = col(i), L = []; let sw = 0;
  for (let k = -3; k <= 3; k++) { const j = i + k; if (j < 0 || j >= NA) continue; L.push([col(j), AZW[Math.abs(k)]]); sw += AZW[Math.abs(k)]; }
  const dr = r.rng * NMK / NB;
  for (let b = 0; b < NB; b++) {
    let p = 0, g = 0; for (const [q, w] of L) { p += q.P[b] * w; g += q.G[b] * w; }
    const d = (b + 0.5) * dr, floor = -8 + 20 * Math.log10(Math.max(1, d / 10)), tot = 10 * Math.log10((p + g) / sw + 1e-6), v = tot + n;
    D[b] = v; if (tot < floor) { if (c0.AT[b] > SHDB) Sh[b] = 1; continue; }
    const gr = g > p; let k = v >= 50 ? 4 : v >= 40 ? 3 : v >= 30 ? 2 : v >= 20 ? 1 : 0;
    if (r.mode === 'map') k = v >= 36 ? 7 : v >= 20 ? 6 : 0; else if (r.mode === 'wxt') { if (k === 4) k = 3; if (k && c0.TU[b] && !gr) k = 5; }
    C[b] = k; B[b] = gr && k ? 1 : 0;
    if (c0.AT[b] > SHDB && !k) Sh[b] = 1;
  }
  return { C, B, Sh, D };
}
function scan(r) { const m = {}, col = i => m[i] || (m[i] = ray(r, i - AZ)), O = []; for (let i = 0; i < NA; i++) O.push(column(r, i, col)); return O; }
// stärkste Farbe im Umkreis einer Zelle im fertigen Bild (nur Regen), einzelne Bildpunkte zählen nicht
function seen(img, r, c, rad) {
  const N = [0, 0, 0, 0, 0]; const dr = r.rng * NMK / NB; for (let i = 0; i < NA; i++) { const a = (r.hdg + i - AZ) * _D; for (let k = 0; k < NB; k++) { const q = img[i].C[k]; if (!q || img[i].B[k]) continue; const d = (k + 0.5) * dr, x = r.x + Math.sin(a) * d, z = r.z - Math.cos(a) * d; if (Math.hypot(x - c.x, z - c.z) < (rad || c.r * 1.8)) N[q === 5 ? 3 : q]++; } } let s = 0; for (let k = 4; k > 0; k--) if ((s += N[k]) >= 4) return k; return 0;
}
const topEst = (ft, nm, tilt) => ft + nm * (tilt - BW / 2) * 100;         // Faustformel: Echo verschwindet bei diesem Tilt
const widthFt = nm => nm * BW * 100;

/* ---------- Scherwind voraus (PWS) ---------- */
// Phase dep | app, d Entfernung (NM), brg Peilung ab Kurs (Grad), agl (ft). Grenzen nach Honeywell
function pws(ph, d, brg, agl) {
  if (agl > 2300 || agl < 50 && ph === 'app' || d > 5 || d < 0) return null; const lat = Math.abs(Math.sin(brg * _D) * d);
  if (Math.abs(brg) < 60 && lat <= 0.5 && agl <= 1200 && d <= (ph === 'app' ? 1.5 : 3)) return 'warning';
  if (Math.abs(brg) <= 35 && d <= 3 && agl <= 1200) return 'caution';
  return Math.abs(brg) <= 40 && agl <= 1500 ? 'advisory' : null;
}

/* ---------- Wetterlagen ---------- */
const CB = (id, x, z, r, P, top, o) => Object.assign({ id, x, z, r, P, top }, o);
const SCN = {
  one: { n: 'One big storm', s: 'Top FL400, hail', foc: 'A', cells: [CB('A', 0, 58, 7, 58, 12.2, { hail: 1 })] },
  soft: { n: 'Rain storm', s: 'Top FL360, no hail', foc: 'A', cells: [CB('A', 0, 58, 6.5, 51, 11)] },
  low: { n: 'Growing storm', s: 'Top FL250, below you', foc: 'A', cells: [CB('A', 0, 58, 5, 52, 7.7)] },
  hide: { n: 'Storm behind a storm', s: 'B stands in the shadow of A', foc: 'A', cells: [CB('A', 0, 64, 10, 61, 12.6, { hail: 1 }), CB('B', 1, 22, 6.5, 55, 12), CB('C', 38, 32, 5.5, 50, 10.5)] },
  pair: { n: 'Two storms, one gap', s: 'A gap of 7 NM', foc: 'A', cells: [CB('A', -8.5, 40, 3.6, 53, 11), CB('B', 8.5, 40, 3.6, 53, 11.3)] },
  field: { n: 'Field of storms', s: 'Find the way through', foc: 'B', cells: [CB('A', -30, 88, 5, 50, 10.5), CB('B', 2, 66, 8, 58, 12.6, { hail: 1 }), CB('C', 30, 46, 6, 53, 11.6), CB('D', 14, 14, 6.5, 55, 12)] },
  wall: { n: 'One storm on track', s: 'Wind aloft from the west', foc: 'A', cells: [CB('A', 0, 48, 8, 58, 12.8, { hail: 1 }), CB('B', 17, 38, 5, 52, 11.4)] },
  alley: { n: 'Blind alley', s: 'Open in front, closed behind', foc: 'A', cells: [CB('A', -19, 78, 6, 54, 11.6, { sub: [{ dx: -2, dz: -16, r: 5.5, P: 52 }] }), CB('B', 19, 78, 6, 54, 11.8, { sub: [{ dx: 2, dz: -16, r: 5.5, P: 52 }] }), CB('C', 0, 36, 10, 58, 13, { hail: 1 })] },
  shape: { n: 'Dangerous shapes', s: 'Hook, finger, scallops', foc: 'B', cells: [
    CB('A', -32, 62, 5.5, 58, 12.6, { hail: 1, sharp: 16, sub: [{ dx: 5, dz: 5.5, r: 2.5, P: 53 }, { dx: 3.8, dz: 9.4, r: 2.2, P: 51 }, { dx: 0.2, dz: 11.4, r: 2, P: 49 }] }),
    CB('B', 0, 58, 5.5, 57, 12.2, { hail: 1, sharp: 18, sub: [{ dx: 0, dz: 8, r: 2.1, P: 54 }, { dx: -0.4, dz: 11.5, r: 1.8, P: 53 }, { dx: -0.8, dz: 14.6, r: 1.6, P: 51 }] }),
    CB('C', 32, 60, 5.5, 57, 12.4, { hail: 1, sharp: 17, sub: [-2, -1, 0, 1, 2].map(k => ({ dx: k * 4.2, dz: 6.2 - Math.abs(k) * 1.6, r: 2, P: 54 })) })] },
  ice: { n: 'Old storm complex', s: 'Much ice, little echo', foc: 'A', cells: [CB('A', 0, 46, 15, 37, 14.6, { tb: 0.5, sharp: 10 }), CB('B', -21, 40, 9, 34, 14, { tb: 0.4, sharp: 10 }), CB('C', 19, 30, 10, 35, 14.2, { tb: 0.4, sharp: 10 })] },
  burst: { n: 'Microburst', s: 'At Milan Malpensa', foc: 'A', cells: [CB('A', 0, 0, 2.6, 54, 9.6, { burst: 1 })] },
  burst2: { n: 'Microburst', s: 'After take-off', foc: 'A', cells: [CB('A', 0, 0, 2.6, 54, 9.6, { burst: 1 })] },
  climb: { n: 'Storm on the climb route', s: '50 NM after take-off', foc: 'A', cells: [CB('A', 0, -28, 7, 52, 11)] },
  clear: { n: 'No storms', s: 'Ground and lakes only', foc: null, cells: [] },
};
// Pisten von Malpensa (ungefähre Lage), Anflug auf 35R und Start in dieselbe Richtung
const RWY = { ...ll(45.6135, 8.7285), hdg: 348, len: 3.92, el: 0.212 }, RDIR = { x: Math.sin(RWY.hdg * _D), z: -Math.cos(RWY.hdg * _D) };
for (const [k, d] of [['burst', -0.6], ['burst2', 4.4]]) { const c = SCN[k].cells[0]; c.x = RWY.x + RDIR.x * d; c.z = RWY.z + RDIR.z * d; }
// Platz um Malpensa eben machen, damit die Pisten aufliegen
{ const g = HG, ci = Math.round((RWY.x + RDIR.x * 2 - g.x0) / g.d), cj = Math.round((RWY.z + RDIR.z * 2 - g.z0) / g.d), q = 18; for (let j = cj - q; j <= cj + q; j++) for (let i = ci - q; i <= ci + q; i++) { const e = 1 - sstep(3, 6.2, Math.hypot(i - ci, j - cj) * g.d), k = j * g.nx + i; g.H[k] += (212 - g.H[k]) * e; } }
const cellOf = (s, id) => SCN[s].cells.find(c => c.id === id);

/* ---------- Flugwege ---------- */
// Punkte [x, z] → geglättete Bahn mit Kurs und Querlage je 0.5 km
function track(pts, o) {
  const P = [], N = 12; for (let i = 0; i < pts.length - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)]; for (let k = 0; k < N; k++) { const t = k / N, f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); P.push([f(0), f(1)]); } } P.push(pts[pts.length - 1]);
  const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const L = S[S.length - 1], raw = s => { s = _cl(s, 0, L); let i = 1; while (i < S.length - 1 && S[i] < s) i++; const u = (s - S[i - 1]) / (S[i] - S[i - 1] || 1); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u]; };
  const hd = s => { const a = raw(Math.max(0, s - 1.5)), b = raw(Math.min(L, s + 1.5)); return Math.atan2(b[0] - a[0], a[1] - b[1]) / _D; };
  return { L, at(s) { const p = raw(s), h = hd(s), dh = w180(hd(Math.min(L, s + 1.5)) - hd(Math.max(0, s - 1.5))) / 3; return { x: p[0], z: p[1], hdg: w360(h), bank: _cl(Math.atan(dh * _D * 0.2315 * 0.2315 / 0.00981) / _D, -30, 30), ft: o && o.ft ? o.ft(s) : null }; } };
}
const Z0 = 182, Z1 = -150, dRun = s => (s - 0) / NMK;
const THRFT = RWY.el / FTK, alongR = d => [RWY.x + RDIR.x * d, RWY.z + RDIR.z * d];
const ROUTES = {
  n: x => track([[x || 0, Z0], [x || 0, Z1]]),
  west: () => track([[0, Z0], [0, 150], [-10, 128], [-36, 100], [-48, 62], [-48, 20], [-34, -20], [-10, -55], [0, -85], [0, Z1]]),
  east: () => track([[0, Z0], [0, 150], [8, 128], [32, 100], [38, 62], [38, 20], [28, -20], [8, -55], [0, -85], [0, Z1]]),
  wide: () => track([[0, Z0], [0, 150], [16, 126], [62, 100], [74, 60], [74, 10], [52, -30], [14, -66], [0, -95], [0, Z1]]),
  dep: () => track([alongR(0.3), alongR(6), alongR(12), [6, 70], [2, 40], [0, 0], [0, -60]], { ft: s => Math.min(35000, THRFT + Math.max(0, s - 1.7) * 275) }),
  to: () => track([alongR(0.1), alongR(0.8), alongR(1.5)], { ft: s => THRFT + Math.max(0, s - 3.2) * 330 }),
  app: () => track([alongR(-13), alongR(-6), alongR(-2.3)], { ft: s => THRFT + Math.max(0, 12.6 - s) / NMK * 318 }),
};
// kleinster Abstand (NM) zum Rand des Echos und ob der Weg unter dem Amboss durchführt
const edge = c => Math.max(...coresOf(c).map(k => Math.hypot(k.dx, k.dz) + k.r * 1.25));
const distNm = (c, x, z) => Math.max(0, Math.min(...coresOf(c).map(k => Math.hypot(x - c.x - k.dx, z - c.z - k.dz) - k.r * 1.25))) / NMK;
const underAnvil = (c, x, z) => { const X = x - c.x, L = c.r * 6.5; return X > 0 && X < L && Math.abs(z - c.z) < c.r * (1.7 + 1.5 * X / L); };
function judge(cells, T, s1) { let d = 1e9, id = null, anv = false; const E = s1 === undefined ? T.L : s1; for (let s = 0; s <= E; s += 0.5) { const p = T.at(s); for (const c of cells) { const q = distNm(c, p.x, p.z); if (q < d) { d = q; id = c.id; } if (underAnvil(c, p.x, p.z)) anv = true; } } return { d, id, anv, extra: (E - (Z0 - Z1)) / NMK }; }

/* ---------- Ausweich-Übung ---------- */
// zufälliges Gewitterfeld; ein Weg mit mindestens 20 NM Abstand muss es geben (Suche auf einem Raster von 6 km)
function freeWay(cells, clr) {
  const D = 6, X0 = -120, n = 41, m = Math.ceil((Z0 - Z1) / D), ok = (i, j) => cells.every(c => distNm(c, X0 + i * D, Z0 - j * D) >= clr); let R = new Set([20]);
  for (let j = 1; j < m; j++) { const N = new Set(); for (const i of R) for (const k of [-1, 0, 1]) if (i + k >= 0 && i + k < n && ok(i + k, j)) N.add(i + k); R = N; if (!R.size) return false; } return true;
}
function randomField(rn) {
  for (let t = 0; t < 400; t++) {
    const n = 3 + Math.floor(rn() * 3), L = [], cx = (rn() - 0.5) * 30;
    for (let i = 0; i < n; i++) { const big = i === 0, z = 95 - i * (150 / n) - rn() * 18, x = big ? cx * 0.4 : cx + (rn() - 0.5) * 95, r = 4.5 + rn() * 4; L.push(CB('ABCDE'[i], x, z, r, 49 + rn() * 9, 10 + rn() * 3, rn() < 0.45 ? { hail: 1 } : {})); }
    if (L.some((a, i) => L.some((b, j) => j > i && Math.hypot(a.x - b.x, a.z - b.z) < 16))) continue;
    if (!freeWay(L, 21) || judge(L, ROUTES.n(0)).d > 5) continue; return L;
  }
  return SCN.field.cells;
}
const GS = 0.2315;                                                     // 450 kt in km/s
function steer(a, tgt, dt) { const e = w180(tgt - a.hdg), b = _cl(e * 3, -25, 25), db = _cl(b - a.bank, -6 * dt, 6 * dt); a.bank += db; a.hdg = w360(a.hdg + Math.tan(a.bank * _D) * 0.00981 / GS / _D * dt); a.x += Math.sin(a.hdg * _D) * GS * dt; a.z -= Math.cos(a.hdg * _D) * GS * dt; a.s += GS * dt; return a; }

/* ---------- Übungsfragen ---------- */
const QB = [
  ['beam', 'Which wavelength does a typical airborne weather radar use?', ['About 3 cm (X band)', 'About 30 cm (L band)', 'About 3 m (VHF)', 'About 3 mm'], 'Around 9.3 to 9.4 GHz the wavelength is about 3 cm. Rain drops and wet hail reflect it well.'],
  ['beam', 'What shape is the beam for weather detection?', ['A narrow cone (pencil beam)', 'A cosecant-squared fan', 'A flat horizontal disc', 'A figure of eight'], 'Weather needs a pencil beam of 3 to 5°. The cosecant-squared fan belongs to ground mapping.'],
  ['beam', 'Which target gives the strongest echo?', ['Wet hail', 'Dry snow', 'Ice crystals', 'Cloud droplets'], 'Large and covered with water: wet hail reflects best. Ice reflects far less than water.'],
  ['beam', 'What keeps the beam level in a turn?', ['Pitch and roll signals from the attitude reference', 'The autopilot', 'A pendulum in the radome', 'The gain control'], 'The antenna is stabilised with the attitude of the aircraft.'],
  ['beam', 'What does the display show in exam terms as the heaviest precipitation?', ['Magenta', 'Red', 'Yellow', 'Green'], 'The scale runs green, yellow, red, magenta. Many airline displays keep magenta for turbulence.'],
  ['beam', 'Why do two storms often merge into one echo far away?', ['The beam is wider than the gap', 'The pulse is too short', 'The gain is too low', 'The storms move together'], 'At 80 NM a 3.5° beam is almost 5 NM wide. It touches both storms at once.'],
  ['tilt', 'At FL350 a storm ahead shows only weak green with tilt 0°. Why may that be wrong?', ['The beam passes through the ice in its upper part', 'The ground absorbs the beam', 'Green means hail', 'The storm is behind the horizon'], 'Tilt down to the wet part near and below the freezing level.'],
  ['tilt', 'You fly towards a storm below your level and do not touch the tilt. What happens?', ['The echo weakens and disappears although the storm is still there', 'The echo gets stronger until you are overhead', 'The echo turns into ground returns', 'Nothing changes'], 'The beam passes over the storm. Tilt down as the range decreases.'],
  ['tilt', 'How do you find a sensible manual tilt in cruise?', ['Tilt down until ground returns appear at the outer edge', 'Tilt up until the screen is empty', 'Leave it at 0°', 'Set the same angle as the climb'], 'Ground returns at the top of the display prove that the beam covers the space below you.'],
  ['tilt', 'An echo might be a mountain or a storm. What helps?', ['Tilt up a little: ground returns fade first', 'Increase the gain', 'Switch the range to 10 NM', 'Wait for lightning'], 'Tall storms stay on the screen when the beam rises, the ground does not.'],
  ['tilt', 'Which tilt suits take-off with storms along the departure?', ['About 4° up', 'About 6° down', '0°', '15° down'], 'A few degrees up keep the ground out and follow the climb path. Scan higher before take-off if needed.'],
  ['tilt', 'You are at FL350 and select a shorter range. What happens to the right manual tilt?', ['It points further down', 'It points further up', 'It stays the same', 'It becomes 0°'], 'About 1.5° down at 160 NM, 3.5° at 80 NM and 6° at 40 NM.'],
  ['shadow', 'Behind a red echo the display is black. What do you assume?', ['More storms may hide there', 'Clear air', 'A lake', 'The end of the radar range'], 'Heavy rain takes the energy out of the beam. Black behind red is a radar shadow.'],
  ['shadow', 'What do you do with the gain after you have analysed a storm?', ['Set it back to CAL or AUTO', 'Leave it low', 'Set it to maximum', 'Switch the radar off'], 'Only calibrated gain gives colours that match the rain.'],
  ['shadow', 'Several storms are all red. How do you find the strongest?', ['Reduce the gain and see which stays red longest', 'Increase the gain', 'Tilt up', 'Select MAP'], 'Less gain removes the weaker echoes first.'],
  ['shadow', 'How can ground returns reveal a shadow?', ['Tilt down: where the ground is missing behind a storm, the beam is blocked', 'They turn magenta', 'They move sideways', 'They appear in front of the storm'], 'Ground on both sides but not behind the storm means that the beam did not get through.'],
  ['shadow', 'What can the turbulence function not detect?', ['Clear air turbulence', 'Turbulence in heavy rain', 'Turbulence at 30 NM in rain', 'Gusts inside a storm core'], 'It measures the motion of drops. Without precipitation there is no signal.'],
  ['shadow', 'Up to which range does the turbulence function usually work?', ['About 40 NM', 'About 160 NM', 'About 5 NM', 'Over the full display range'], 'The Doppler measurement needs a strong signal: 40 NM, on some radars 60 NM.'],
  ['use', 'By how much do you avoid a cumulonimbus sideways if you can?', ['20 NM', '2 NM', '5 NM', '60 NM'], 'At least 20 NM laterally and 5,000 ft above the top.'],
  ['use', 'On which side do you pass a storm?', ['Upwind', 'Downwind', 'Under the anvil', 'On the side with the smaller echo'], 'Hail and turbulence are carried downwind with the anvil.'],
  ['use', 'By when should the decision to deviate be made?', ['40 NM before the storm', '5 NM before the storm', 'When the seat belt signs come on', 'Over the storm'], 'Start the deviation while the storm is still at least 40 NM away.'],
  ['use', 'What is a blind alley?', ['A gap that is closed by storms further ahead', 'A shadow behind a mountain', 'A sector without radar cover', 'A runway without exit'], 'A short range hides the storm at the end. Look at a longer range before you enter.'],
  ['use', 'Which echo shape is a sign of large hail?', ['A finger or hook with sharp edges', 'A wide even green area', 'A thin line parallel to a river', 'A round green spot'], 'Hooks, fingers, scalloped and U-shaped edges show strong vertical motion.'],
  ['use', 'What does calm water look like in MAP mode?', ['Black', 'Red', 'Amber', 'Magenta'], 'It works like a mirror and sends the energy away from the aircraft.'],
  ['use', 'Which beam did older radars use for ground mapping?', ['Cosecant-squared', 'Pencil beam of 1°', 'Omnidirectional', 'Two crossed fans'], 'It lights the ground evenly from near to far.'],
  ['use', 'On stand, when must the weather radar stay off?', ['During refuelling and with people in front of the nose', 'Whenever it rains', 'Only at night', 'When the doors are closed'], 'The beam can hurt people and ignite fuel vapour.'],
];
const near4 = (rn, v, st, f) => { const S = new Set([v]), o = [v]; let g = 0; while (o.length < 4 && g++ < 99) { const q = v + st * (1 + Math.floor(rn() * 4)) * (rn() < 0.5 ? -1 : 1); if (!S.has(q) && f(q) !== f(v)) { S.add(q); o.push(q); } } return o.map(f); };
const nf = n => Math.round(n).toLocaleString('en-US');
const NUMQ = {
  beam: rn => { const d = [20, 40, 60, 80, 120][Math.floor(rn() * 5)], b = [3, 3.5, 4, 5][Math.floor(rn() * 4)], v = d * b * 100; return { q: `A beam is ${b}° wide. How wide is it at ${d} NM?`, a: near4(rn, v, Math.max(2000, d * 50), x => (x > 0 ? nf(x) + ' ft' : nf(-x + 500) + ' ft')), why: `1° is about 100 ft per NM: ${d} × ${b} × 100 = ${nf(v)} ft.` }; },
  tilt: rn => {
    const fl = [310, 330, 350, 370][Math.floor(rn() * 4)], d = [40, 50, 60, 80][Math.floor(rn() * 4)];
    if (rn() < 0.5) { const t = 1 + Math.floor(rn() * 3), v = fl * 100 - d * t * 100; return { q: `FL${fl}, tilt ${t}° down. At which level is the middle of the beam ${d} NM ahead (rule of thumb)?`, a: near4(rn, v, 2000, x => 'FL' + String(Math.round(x / 100)).padStart(3, '0')), why: `${d} NM × ${t}° × 100 = ${nf(d * t * 100)} ft below you.` }; }
    const w = 4, t = [-1, 0, 1, 2][Math.floor(rn() * 4)], v = fl * 100 + d * (t - w / 2) * 100; return { q: `FL${fl}, beam width 4°. An echo at ${d} NM just disappears at tilt ${t > 0 ? '+' : t < 0 ? '−' : ''}${Math.abs(t)}°. How high is its top?`, a: near4(rn, v, 2000, x => nf(x) + ' ft'), why: `The lower edge of the beam counts: tilt minus half the beam width is ${t - 2}°. ${d} × ${t - 2} × 100 = ${nf(d * (t - 2) * 100)} ft from your level.` };
  },
};
function makeQuestion(rn, type, last) {
  const ty = type || ['beam', 'tilt', 'shadow', 'use'][Math.floor(rn() * 4)]; let q = null;
  for (let i = 0; i < 20 && (!q || q.q === last); i++) { if (NUMQ[ty] && rn() < 0.35) q = Object.assign({ type: ty }, NUMQ[ty](rn)); else { const L = QB.filter(b => b[0] === ty), b = L[Math.floor(rn() * L.length)]; q = { type: ty, q: b[1], a: b[2].slice(), why: b[3] }; } }
  const r = q.a[0], o = q.a.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rn() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } q.a = o; q.c = o.indexOf(r); return q;
}
if (typeof module !== 'undefined') module.exports = { HG, hK, kindAt, KIND, ll, SCN, cellOf, cellDbz, dbzAt, turbAt, rainOf, attOf, ray, column, scan, seen, beamFt, autoTilt, topEst, widthFt, pws, ROUTES, track, judge, distNm, underAnvil, randomField, freeWay, steer, makeQuestion, QB, NMK, FTK, FRZ, BW, AZ, NA, NB, RWY, THRFT, rng, Z0, Z1, reach };
