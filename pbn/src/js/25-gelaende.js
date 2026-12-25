// Gelände: erfundene Alpen um Talheim, gebaut aus einem Gewässernetz (siehe «Täler»): das weite Haupttal mit Seebecken, Fluss
// und Flugplatz, das Seitental der RNP Y mit eigenem Lauf (weiter Trog, Becken an der Einmündung des Westtals, Enge zwischen zwei
// Spornen, um die die RF-Kurven führen), dazu rund 240 Nachbar- und Nebentäler mit Graten dazwischen und das Hügelland im Nordosten
// (T-Anordnung der RNP Z). Auf dem Gitter Erosionsrinnen (nur absenkend). Gemalte Textur nach Höhenstufen: Talboden mit Feldern,
// Bergwald bis zur ausgefransten Waldgrenze mit Lawinenzügen, Alpweiden, Fels mit Bänderung, Geröll in Mulden, Schnee nach Höhe
// und Exposition; Fluss, Bäche, Strassen, Dörfer, See, Piste mit Anflugbefeuerung.
const ENV = group(scene);
scene.fog = new T.FogExp2(new T.Color('#c6d6e6'), 0.0115);   // Dunst: Grate in 60 km Entfernung schon blau
themeHooks.push(d => { scene.fog.color.set(TH.fog); });

/* ---------- Rauschen ---------- */
function rnd(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
const hsh = (i, j) => { let h = (i * 374761393 + j * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function vnoise(x, y) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v); return lerp(lerp(hsh(i, j), hsh(i + 1, j), su), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), su), sv); }
function fbm(x, y, o) { let s = 0, a = 0.5, f = 1; for (let k = 0; k < (o || 5); k++, a *= 0.5, f *= 2.03) s += a * vnoise(x * f + k * 17.3, y * f - k * 9.1); return s; }
function ridged(x, y) { let s = 0, a = 0.55, f = 1; for (let k = 0; k < 6; k++, a *= 0.5, f *= 2.1) s += a * (1 - Math.abs(vnoise(x * f + k * 7.7, y * f + k * 3.1) * 2 - 1)) ** 2; return s; }
const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

/* ---------- Täler ---------- */
// Das Gelände entsteht aus einem Gewässernetz, nicht aus Bändern entlang der Flugbahn: jedes Tal hat eine eigene, geglättete
// Achse; die Höhe eines Punkts ist der Talboden des nächsten Tals plus eine Wand, die mit dem Abstand wächst. Wo sich die Wände
// zweier Täler treffen, steht der Grat. Stützpunkt: [x, z, Boden (km), halbe Bodenbreite, Form g, Wandhöhe k], Punkte in
// Fliessrichtung. g = 0: Trogtal (steile Wand am Talboden, darüber flachere Schulter), g = 1: Kerbtal mit sanftem Hangfuss.
const THR_EL = THR_FT * FTK, VALLEYS = [], ALLUV = [];
function valley(pts, o) {
  o = o || {}; const g0 = o.g === undefined ? 0.5 : o.g, P = [], at = i => pts[clamp(i, 0, pts.length - 1)];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / (o.step || 0.5)));
    for (let k = 0; k < n + (i === pts.length - 2 ? 1 : 0); k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t, cr = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3), u = t * t * (3 - 2 * t), df = (q, j, def) => q[j] === undefined ? def : q[j];
      P.push({ x: cr(0), z: cr(1), f: lerp(b[2], c[2], u), w0: lerp(b[3], c[3], u), g: lerp(df(b, 4, g0), df(c, 4, g0), u), k: lerp(df(b, 5, 1), df(c, 5, 1), u) });
    }
  }
  // Schlängeln: Achse seitlich versetzen (an beiden Enden nicht, damit Mündungen bleiben)
  if (o.wob) {
    const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z));
    const sd = pts[0][0] * 7.31 + pts[0][1] * 3.17, Q = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], L = Math.hypot(b.x - a.x, b.z - a.z) || 1, s = S[i], off = o.wob * (vnoise(s * 0.2 + sd, sd) * 2 - 1 + 0.5 * (vnoise(s * 0.55 + sd, 9.1) * 2 - 1)) * sstep(0, 2.5, s) * sstep(0, 2.5, S[S.length - 1] - s); return [p.x - (b.z - a.z) / L * off, p.z + (b.x - a.x) / L * off]; });
    P.forEach((p, i) => { p.x = Q[i][0]; p.z = Q[i][1]; });
  }
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, w = 0, fm = 1e9;
  for (const p of P) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); w = Math.max(w, p.w0); fm = Math.min(fm, p.f); }
  const v = { P, box: [x0, x1, z0, z1], reach: w + (o.fore ? 8.5 : clamp((3.7 - fm) * 2.2, 2.5, 5.6)), hill: o.hill || 0, fore: !!o.fore, lvl: o.lvl || 0 };
  VALLEYS.push(v); return v;
}
// nächste Stelle eines Tals: Abstand zur Achse, dort Boden, Breite, Form
function valAt(v, x, z) {
  const b = v.box, m = v.reach; if (x < b[0] - m || x > b[1] + m || z < b[2] - m || z > b[3] + m) return null;
  let bd = 1e18, bi = 1, bu = 0; const P = v.P;
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], q = P[i], dx = q.x - a.x, dz = q.z - a.z, L2 = dx * dx + dz * dz, u = L2 > 0 ? clamp(((x - a.x) * dx + (z - a.z) * dz) / L2, 0, 1) : 0;
    const ex = a.x + dx * u - x, ez = a.z + dz * u - z, d = ex * ex + ez * ez;
    if (d < bd) { bd = d; bi = i; bu = u; }
  }
  const a = P[bi - 1], q = P[bi];
  return { d: Math.sqrt(bd), f: lerp(a.f, q.f, bu), w0: lerp(a.w0, q.w0, bu), g: lerp(a.g, q.g, bu), k: lerp(a.k, q.k, bu) };
}
// Wandhöhe (km) im Abstand t vom Talbodenrand
function wallH(t, g, fore, a) {
  if (fore) return 0.18 * (1 - Math.exp(-t / 1.2)) + 0.24 * t;
  const v = 0.26 * t + 0.075 * t * t; if (g >= 0.999) return v;
  return lerp(a * (t > 2.4 ? 1 : 1 - Math.exp(-t / 0.3)) + 0.27 * t, v, g);
}
// Vorland: tiefster Wert eines Fächers an einem Punkt (Hügelland, am Rand steigen die Voralpen an)
let VF = 0, VT = 0;
function foreC(v, x, z, eF) {
  const b = v.box, m = v.reach; if (x < b[0] - m || x > b[1] + m || z < b[2] - m || z > b[3] + m) return 1e9;
  const P = v.P; let best = 1e9;
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], q = P[i], dx = q.x - a.x, dz = q.z - a.z, L2 = dx * dx + dz * dz, u = L2 > 0 ? clamp(((x - a.x) * dx + (z - a.z) * dz) / L2, 0, 1) : 0;
    const ex = a.x + dx * u - x, ez = a.z + dz * u - z, f = a.f + (q.f - a.f) * u, t = Math.sqrt(ex * ex + ez * ez) - (a.w0 + (q.w0 - a.w0) * u) - eF;
    if (t <= 0) { if (f < best) { best = f; VF = f; VT = t; } continue; }
    const far = t - 6, c = f + wallH(t, 0, true, 0) + (far > 0 ? 2 * far * far : 0);
    if (c < best) { best = c; VF = f; VT = t; }
  }
  return best;
}
// Vorland im Nordosten: drei weite Fächer ab dem Talausgang, Boden = Hügelland, Wand = Voralpen
valley([[15.6, -9.2, 0.44, 2.6], [17.0, -17, 0.46, 9.0], [19.5, -28, 0.47, 12], [23, -47, 0.48, 16], [26, -75, 0.48, 21]], { hill: 0.42, fore: true, step: 3 });
valley([[15.6, -9.2, 0.44, 2.6], [27, -18, 0.46, 12], [45, -34, 0.47, 22], [80, -65, 0.47, 40]], { hill: 0.42, fore: true, step: 3 });
valley([[15.6, -9.2, 0.44, 2.6], [24, -6.5, 0.45, 9.5], [36, -4, 0.46, 13.5], [56, -1, 0.46, 20], [85, 3, 0.46, 25]], { hill: 0.42, fore: true, step: 3 });
// Haupttal: aus dem Südwesten (Talknie), durch das Seebecken, am Flugplatz vorbei, in leichten Bögen ins Vorland
const TRUNK = valley([[-34, 47, 0.60, 0.7], [-31.5, 39.5, 0.57, 1.1], [-28.6, 33, 0.54, 0.8], [-28.2, 27.5, 0.52, 1.3], [-25.2, 22.5, 0.50, 0.9], [-21.6, 18.9, 0.485, 1.5],
  [-19.4, 14.8, 0.47, 1.1], [-15.6, 12.2, 0.455, 1.8], [-12, 9.0, 0.437, 2.4], [-8.0, 6.6, 0.437, 3.0], [-4.6, 4.3, 0.44, 3.6], [-1.4, 1.3, 0.448, 2.9], [2.2, -0.9, 0.452, 2.0],
  [5.0, -2.75, 0.448, 1.9], [8.3, -4.5, 0.442, 2.1], [11.4, -6.2, 0.434, 2.4, 0, 0.7], [14.2, -8.4, 0.428, 2.6, 0, 0.35], [17.5, -10.6, 0.42, 2.4, 0, 0.12],
  [22, -12.4, 0.412, 2.0, 0, 0.1], [29, -14.2, 0.404, 2.0, 0, 0.1], [38, -15.4, 0.396, 2.2, 0, 0.1], [54, -16.5, 0.385, 2.4, 0, 0.1]], { g: 0, lvl: 0 });
// Seitental der RNP Y: Quelle im Norden, weiter Trog mit Talstufen, Becken an der Einmündung des Westtals, Enge zwischen den
// beiden Spornen, Schwemmfächer an der Mündung ins Haupttal
const STEM = valley([[-9.5, -53, 2.2, 0.2, 1], [-7.2, -43, 1.95, 0.3, 0.9], [-5.6, -36.5, 1.66, 0.45, 0.6], [-5.3, -31.5, 1.42, 0.6, 0.4], [-3.6, -27.2, 1.24, 0.7, 0.35],
  [-3.4, -23.4, 1.06, 0.95, 0.3], [-2.4, -20.2, 0.97, 1.05, 0.3], [-2.3, -17.2, 0.90, 1.15, 0.3], [-1.2, -14.2, 0.83, 1.0, 0.35], [-1.6, -11.6, 0.77, 1.25, 0.5],
  [-1.45, -9.6, 0.70, 1.05, 0.8], [-1.05, -8.0, 0.62, 0.8, 1], [-0.2, -6.9, 0.575, 0.65, 1], [1.1, -6.1, 0.54, 0.65, 1], [2.4, -5.3, 0.505, 0.85, 1],
  [3.3, -4.2, 0.485, 1.1, 1], [3.6, -3.0, 0.47, 1.25, 1], [3.4, -1.9, 0.46, 1.3, 1]], { lvl: 0 });
// grosse Äste und Nachbartäler, damit das ganze Gebiet entwässert ist
const BIG = [
  [[-17, -14.8, 2.1, 0.15], [-15, -13.6, 1.85, 0.2], [-12.4, -13.8, 1.55, 0.3], [-9.6, -12.4, 1.30, 0.35], [-7.0, -12.2, 1.10, 0.4], [-4.6, -10.9, 0.93, 0.45], [-2.4, -10.3, 0.80, 0.5]],   // Westtal, mündet im Becken bei SOLMA
  [[5.6, -41, 2.1, 0.2], [4.3, -35.5, 1.8, 0.25], [2.7, -30.8, 1.5, 0.35], [1.3, -26.8, 1.28, 0.45], [-0.7, -23.8, 1.12, 0.5], [-2.3, -21.2, 1.0, 0.55]],                                   // Nordostast des oberen Tals
  [[-6, 33, 1.95, 0.2], [-4.6, 28, 1.6, 0.25], [-5.4, 23.5, 1.3, 0.3], [-4.2, 19, 1.02, 0.4], [-5.2, 15, 0.8, 0.45], [-4.4, 11.5, 0.62, 0.5], [-5.2, 8.6, 0.5, 0.6]],                    // Südtal ins Seebecken
  [[-24, -17, 2.0, 0.2], [-21.5, -9, 1.5, 0.35], [-19, -1, 1.05, 0.5], [-17.9, 5.5, 0.7, 0.6], [-17.4, 10.8, 0.5, 0.7]],                                                                // Tal A von Nordwesten ins Haupttal
  [[-12.5, -6.5, 1.9, 0.15], [-11.4, -1.5, 1.2, 0.3], [-10, 2.6, 0.7, 0.4], [-9.3, 4.6, 0.5, 0.5]],                                                                                      // Tal B ins Seebecken
  [[-14, -20, 2.0, 0.15], [-16, -27, 1.6, 0.3], [-19, -34, 1.3, 0.45], [-21, -43, 1.1, 0.6]],                                                                                            // Tal C nach Norden
  [[-25, -20.5, 2.0, 0.15], [-29, -22.5, 1.6, 0.3], [-35, -24.5, 1.3, 0.45]],                                                                                                            // Tal D nach Westen
  [[9.5, 25, 2.0, 0.15], [7.4, 17.5, 1.3, 0.3], [5.8, 11.5, 0.85, 0.4], [4.6, 6.8, 0.58, 0.5], [3.6, 3.6, 0.47, 0.6]],                                                                  // Tal E von Süden zum Flugplatz
  [[20, 21, 2.0, 0.15], [17.6, 13.5, 1.4, 0.3], [14.2, 7.2, 0.9, 0.4], [11.8, 1.6, 0.58, 0.5], [10.7, -2.6, 0.46, 0.6]],                                                                // Tal F
  [[24.5, 23, 1.9, 0.15], [26, 15.5, 1.2, 0.3], [27.4, 9.4, 0.75, 0.45], [28.4, 4.2, 0.6, 0.6]],                                                                                         // Tal G ins Vorland
  [[32.5, 27, 1.7, 0.15], [33.6, 18.5, 1.1, 0.3], [34.6, 11.5, 0.7, 0.45], [35.2, 7, 0.645, 0.6]],                                                                                           // Tal H ins Vorland
  [[-12.5, 31, 1.7, 0.15], [-14.5, 24.5, 1.1, 0.3], [-17, 19, 0.7, 0.45], [-19.2, 16, 0.5, 0.55]],                                                                                       // Tal I
  [[-31, -5, 1.9, 0.15], [-28.5, 4, 1.3, 0.3], [-27, 12, 0.85, 0.4], [-26, 20.5, 0.55, 0.5]],                                                                                            // Tal J
  [[-29, -28, 1.9, 0.15], [-25.5, -32, 1.5, 0.3], [-23.5, -37, 1.25, 0.4], [-23, -44, 1.1, 0.5]], [[-10, -29, 2.0, 0.15], [-11.5, -33.5, 1.6, 0.3], [-12, -38, 1.35, 0.4], [-13.5, -45, 1.15, 0.5]],   // Täler K, L nach Norden
  [[13.5, 21.5, 2.0, 0.15], [13, 26, 1.6, 0.3], [14, 31, 1.3, 0.4], [14.5, 38, 1.1, 0.5]], [[0.5, 22, 2.0, 0.15], [1.5, 27, 1.6, 0.3], [0.8, 32, 1.3, 0.4], [1.5, 39, 1.1, 0.5]],                  // Täler M, N nach Süden
  [[28, 25.5, 1.9, 0.15], [29.5, 29, 1.6, 0.3], [29, 35, 1.3, 0.4]], [[-30, -13, 1.9, 0.15], [-33, -11, 1.6, 0.3], [-38, -12, 1.3, 0.4]], [[-20, 27, 1.9, 0.15], [-21, 31, 1.5, 0.3], [-20, 37, 1.2, 0.4]],
  [[4.2, -13.2, 1.7, 0.1], [6.6, -13.6, 1.1, 0.2], [9.4, -13.2, 0.62, 0.3]], [[3.8, -19.6, 1.8, 0.1], [6.4, -20.6, 1.15, 0.2], [9.3, -20.9, 0.62, 0.3]],                                  // kurze Täler der Frontkette ins Vorland
  [[6.6, -27, 1.6, 0.1], [8.6, -27.6, 1.1, 0.2], [10.8, -27.2, 0.64, 0.3]], [[7.6, -34.5, 1.6, 0.1], [9.6, -35.2, 1.1, 0.2], [12, -34.6, 0.64, 0.3]],
  [[14.6, 3.4, 1.6, 0.1], [16.2, 0.6, 1.0, 0.2], [17.6, -2.2, 0.6, 0.3]], [[20.5, 9.5, 1.7, 0.1], [21.4, 6.2, 1.1, 0.2], [22.2, 2.6, 0.6, 0.3]],
].map(p => valley(p, { g: 0.6, lvl: 0, wob: 0.75 }));
// Nebentäler und ihre Zweige: entlang der Täler abwechselnd links und rechts, talaufwärts angewinkelt, als Hängetäler mit Kar am
// Ende. Sie wachsen, bis sie einem anderen Tal nahe kommen. Nicht an den Spornen der beiden RF-Kurven.
(function sideValleys() {
  const R = rnd(77);
  const blocked = (x, z, self, gap) => {
    if (Math.abs(x - 5) > 39 || Math.abs(z + 5) > 39) return true;
    for (const c of [[FIX.ARC1, 2.6], [FIX.ARC2, 1.8]]) if (Math.hypot(x - c[0].x, z - c[0].z) < c[1]) return true;
    for (const v of VALLEYS) { if (v === self) continue; const r = valAt(v, x, z); if (r && r.d < r.w0 + (v.fore ? 0.4 : gap)) return true; }
    return false;
  };
  const grow = (v, lvl) => {
    const P = v.P, big = v === TRUNK ? 1 : lvl === 1 ? 0.75 : 0.5; let side = R() < 0.5 ? 1 : -1, next = 0.8 + R() * 2, acc = 0; const made = [];
    for (let i = 1; i < P.length - 1; i++) {
      acc += Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z); if (acc < next) continue;
      acc = 0; next = lvl === 1 ? 1.5 + R() * 1.5 : 1.0 + R() * 1.0; side = R() < 0.85 ? -side : side;
      const p = P[i]; if (p.f > (lvl === 1 ? 1.7 : 2.0) || p.k < 0.9) continue;
      const dx = P[i + 1].x - P[i - 1].x, dz = P[i + 1].z - P[i - 1].z, L = Math.hypot(dx, dz), tx = dx / L, tz = dz / L, nx = -tz * side, nz = tx * side;
      // Richtung: quer zum Tal, 15–45° talaufwärts
      const a = 0.25 + R() * 0.55; let dxn = nx * Math.cos(a) - tx * Math.sin(a), dzn = nz * Math.cos(a) - tz * Math.sin(a), ang = Math.atan2(dzn, dxn);
      const off = p.w0 + (lvl === 1 ? 0.5 : 0.25); let x = p.x + nx * off, z = p.z + nz * off;
      const len = lvl === 1 ? (3.5 + R() * 6.5) * big : 1.4 + R() * 2.6, stepL = lvl === 1 ? 1.0 : 0.7, f0 = p.f + (lvl === 1 ? 0.06 + R() * 0.2 : 0.06 + R() * 0.08), grad = lvl === 1 ? 0.1 + R() * 0.06 : 0.2 + R() * 0.1, w0 = lvl === 1 ? (0.12 + R() * 0.16) * (0.6 + big * 0.5) : 0.05;
      const pts = []; let s = 0, turn = (R() - 0.5) * 0.4;
      while (s <= len) {
        if (blocked(x, z, v, lvl === 1 ? 1.5 : 1.0) && s > 0) break; if (s === 0 && blocked(x, z, v, 0.4)) break;
        const u = s / len; pts.push([x, z, Math.min(2.3, f0 + s * grad * (0.6 + 0.4 * u + 1.2 * u * u * u)), lerp(w0, 0.04, u), lvl === 1 ? 0.8 : 1]);
        turn = turn * 0.6 + (R() - 0.5) * 0.7; ang += turn * 0.4; x += Math.cos(ang) * stepL; z += Math.sin(ang) * stepL; s += stepL;
      }
      if (pts.length < 3) continue;
      made.push(valley(pts.reverse(), { g: 0.9, lvl, step: 0.4 }));
      if (lvl === 1 && p.w0 > 0.55) ALLUV.push([p.x + nx * (p.w0 + 0.25), p.z + nz * (p.w0 + 0.25), p.f + 0.05 + R() * 0.05, 0.07 + R() * 0.05, Math.min(p.w0 * 0.8, 0.7 + R() * 0.8)]);
    }
    return made;
  };
  const l1 = []; for (const v of VALLEYS.filter(v => !v.fore)) l1.push(...grow(v, 1));
  for (const v of l1) grow(v, 2);
})();
// Alle Abschnitte der Täler (ohne Vorland) als flache Felder, dazu ein Raster (2.5 km), das je Zelle die Abschnitte in Reichweite
// nennt: so rechnet ein Geländepunkt nur mit den rund hundert Abschnitten in seiner Nähe statt mit allen.
const SEG = (() => {
  const A = []; for (const v of VALLEYS) { if (v.fore) continue; const P = v.P; for (let i = 1; i < P.length; i++) { const a = P[i - 1], q = P[i], dx = q.x - a.x, dz = q.z - a.z, L2 = dx * dx + dz * dz; A.push(a.x, a.z, dx, dz, L2 > 0 ? 1 / L2 : 0, a.w0, q.w0 - a.w0, a.f, q.f - a.f, a.k, q.k - a.k, a.g, q.g - a.g); } }
  const D = new Float32Array(A), n = D.length / 13, C = 2.5; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (let o = 0; o < D.length; o += 13) { x0 = Math.min(x0, D[o], D[o] + D[o + 2]); x1 = Math.max(x1, D[o], D[o] + D[o + 2]); z0 = Math.min(z0, D[o + 1], D[o + 1] + D[o + 3]); z1 = Math.max(z1, D[o + 1], D[o + 1] + D[o + 3]); }
  x0 -= 10; z0 -= 10; const nx = Math.ceil((x1 + 10 - x0) / C), nz = Math.ceil((z1 + 10 - z0) / C), lists = Array.from({ length: nx * nz }, () => []);
  for (let o = 0; o < D.length; o += 13) {
    const ax = D[o], az = D[o + 1], bx = ax + D[o + 2], bz = az + D[o + 3], r = 1.34 * Math.max(D[o + 5], D[o + 5] + D[o + 6]) + 0.2 + 5.2 + C * 0.71;
    const i0 = clamp(Math.floor((Math.min(ax, bx) - r - x0) / C), 0, nx - 1), i1 = clamp(Math.floor((Math.max(ax, bx) + r - x0) / C), 0, nx - 1), j0 = clamp(Math.floor((Math.min(az, bz) - r - z0) / C), 0, nz - 1), j1 = clamp(Math.floor((Math.max(az, bz) + r - z0) / C), 0, nz - 1);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const cx = x0 + (i + 0.5) * C, cz = z0 + (j + 0.5) * C, u = clamp(((cx - ax) * D[o + 2] + (cz - az) * D[o + 3]) * D[o + 4], 0, 1), ex = ax + D[o + 2] * u - cx, ez = az + D[o + 3] * u - cz; if (ex * ex + ez * ez <= r * r) lists[j * nx + i].push(o); }
  }
  return { D, C, x0, z0, nx, nz, cells: lists.map(l => Int32Array.from(l)) };
})();
// Tiefster Wert aller Täler (ohne Vorland) an einem Punkt: Minimum über die Abschnitte von Boden + Wand. Stetig, auch an
// Talbiegungen. Ein Tal wirkt bis gut 5 km neben seinem Boden, danach übernimmt das nächste oder die Gipfelflur.
function segMin(x, z, e1, e2, up, cliff) {
  const S = SEG, ci = Math.floor((x - S.x0) / S.C), cj = Math.floor((z - S.z0) / S.C); if (ci < 0 || cj < 0 || ci >= S.nx || cj >= S.nz) return 1e9;
  const L = S.cells[cj * S.nx + ci], D = S.D, ke = 1 + 0.9 * e1, k2 = 0.45 * e2; let best = 1e9;
  for (let n = 0; n < L.length; n++) {
    const o = L[n], u0 = ((x - D[o]) * D[o + 2] + (z - D[o + 1]) * D[o + 3]) * D[o + 4], u = u0 < 0 ? 0 : u0 > 1 ? 1 : u0, ex = D[o] + D[o + 2] * u - x, ez = D[o + 1] + D[o + 3] * u - z;
    const w0 = D[o + 5] + D[o + 6] * u, f = D[o + 7] + D[o + 8] * u, t = Math.sqrt(ex * ex + ez * ez) - w0 * ke - k2 * (w0 < 0.625 ? w0 * 1.6 : 1);
    if (t <= 0) { if (f < best) { best = f; VF = f; } continue; }
    if (t > 5.2) continue;
    const k = D[o + 9] + D[o + 10] * u; if (f + 0.17 * t * k >= best) continue;
    const far = t - 4, c = f + wallH(t, D[o + 11] + D[o + 12] * u, false, cliff) * k * up + (far > 0 ? 4 * far * far : 0);
    if (c < best) { best = c; VF = f; }
  }
  return best;
}
const FORE = VALLEYS.filter(v => v.fore);
// Leichtes Verziehen der Lage: Talränder und Voralpenrand werden unregelmässig (am Flugplatz weniger)
function warpXZ(x, z) {
  const k = 1.5 * (0.3 + 0.7 * sstep(3, 10, Math.hypot(x + 1.2, z - 0.7)));
  return [x + k * (fbm(x * 0.065 + 3.3, z * 0.065 - 1.1, 3) - 0.44), z + k * (fbm(x * 0.065 - 7.7, z * 0.065 + 5.2, 3) - 0.44)];
}
function unwarp(px, pz) { let x = px, z = pz; for (let i = 0; i < 5; i++) { const w = warpXZ(x, z); x += px - w[0]; z += pz - w[1]; } return [x, z]; }
// Hochgebirge weit ausserhalb des Gitters und als Gipfelflur, wo kein Tal in der Nähe ist
function mtnHigh(x, z) {
  const wx = x + 2.2 * (fbm(x * 0.05 + 9, z * 0.05, 2) - 0.5), wz = z + 2.2 * (fbm(x * 0.05, z * 0.05 + 4, 2) - 0.5);
  return 0.55 + 0.5 * fbm(x * 0.03 + 4, z * 0.03 - 2, 3) + 2.9 * Math.pow(ridged(wx * 0.12 + 3.1, wz * 0.12 + 7.3), 2.1) + 0.3 * ridged(x * 0.45 + 1.7, z * 0.45 - 0.4) + 0.06 * fbm(x * 1.2, z * 1.2, 2);
}
// Rauschen ohne Gitterrichtung (Gradienten), etwa −1 … 1
function gnoise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, su = u * u * u * (u * (u * 6 - 15) + 10), sv = v * v * v * (v * (v * 6 - 15) + 10);
  const g = (a, b, dx, dy) => { const t = hsh(a, b) * TAU; return Math.cos(t) * dx + Math.sin(t) * dy; };
  return 1.41 * lerp(lerp(g(i, j, u, v), g(i + 1, j, u - 1, v), su), lerp(g(i, j + 1, u, v - 1), g(i + 1, j + 1, u - 1, v - 1), su), sv);
}
// See im Becken: längs im Haupttal. e < 1 liegt im See; das Gelände fällt dort unter den Wasserspiegel (echtes Ufer)
const LAKE = { x: -9.3, z: 7.35, a: 3.3, b: 1.15, rot: -0.55, y: 0.437 - 0.0035 };
function lakeE(x, z) { const c = Math.cos(LAKE.rot), s = Math.sin(LAKE.rot), dx = x - LAKE.x, dz = z - LAKE.z, u = (dx * c + dz * s) / LAKE.a, v = (-dx * s + dz * c) / LAKE.b, t = Math.atan2(v, u); return Math.hypot(u, v) / (1 + 0.12 * Math.sin(t * 3 + 1) + 0.07 * Math.sin(t * 7)); }
// Freiheit über den Bahnen: im Korridor (2 × RNP im Endanflug, 1 × RNP im Fehlanflug und in der RNP Z, sonst die Mittellinie)
// bleibt das Gelände unter der Bahn. Die Täler sind so gelegt, dass das nur an einzelnen Hangfüssen greift.
const CAPS = ['y', 'z'].map(id => {
  const p = buildPath(id, {}), S = []; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (let s = 0; s <= p.len; s += 0.2) {
    const q = sampleAt(p, s), rn = rnpAt(p, s, 0.3), ma = s > p.sThr, fin = rn < 0.999, wide = ma || id === 'z';
    const res = ma ? 0.07 : wide ? 0.08 + 0.24 * clamp((rn - 0.3) / 0.7, 0, 1) : fin ? 0.08 : 0.3;
    S.push(q.x, q.z, Math.max(altAt(p, s) * FTK - res, THR_EL + 0.012), (wide ? Math.max(rn, 0.6) * NMK : fin ? 0.6 * NMK : 0.2) + 0.3);
    x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); z0 = Math.min(z0, q.z); z1 = Math.max(z1, q.z);
  }
  return { S, box: [x0, x1, z0, z1] };
});
function capAt(x, z) {
  let c = 1e9;
  for (const C of CAPS) {
    const b = C.box; if (x < b[0] - 6 || x > b[1] + 6 || z < b[2] - 6 || z > b[3] + 6) continue;
    const S = C.S; let bd = 1e18, bi = 0;
    for (let k = 0; k < S.length; k += 4) { const dx = S[k] - x, dz = S[k + 1] - z, d = dx * dx + dz * dz; if (d < bd) { bd = d; bi = k; } }
    const q = Math.sqrt(bd) - S[bi + 3]; c = Math.min(c, S[bi + 2] + (q > 0 ? 1.1 * q + 0.6 * q * q : 0));
  }
  return c;
}
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
// Höhe (km) des Geländes, gültig auch weit ausserhalb des feinen Gitters (Umland)
function hT(x, z) {
  const w = warpXZ(x, z), wx = w[0], wz = w[1], calm = 0.4 + 0.6 * sstep(2, 6.5, Math.hypot(x + 1.2, z - 0.7));
  // Talränder: mal weiter, mal enger (grosse und kleine Buchten); am Flugplatz ruhiger
  const e1 = (fbm(x * 0.1 + 5, z * 0.1 - 3, 2) - 0.375) * calm, e2 = (fbm(x * 0.33 + 5, z * 0.33, 3) - 0.44) * calm, eF = 3.2 * (fbm(x * 0.06 - 2, z * 0.06 + 7, 3) - 0.44);
  // Hebung: Massive mit höheren Graten; entlang der Grate Gipfel und Scharten. Trogwand: mal Felswand, mal sanfter Hang
  const up = (0.78 + 0.6 * fbm(x * 0.04 + 1.7, z * 0.04 - 6.2, 2)) * (1 + 0.14 * gnoise(x * 0.33 + 4.1, z * 0.33 - 2.7)), cliff = Math.max(0.02, 0.95 * fbm(x * 0.17 + 2.2, z * 0.17 + 9.4, 2) - 0.14);
  const nV = 0.02 * fbm(x * 0.6, z * 0.6, 3), nH = fbm(x * 0.085, z * 0.085, 4) - 0.28, nH2 = 0.07 * (fbm(x * 0.4 + 9, z * 0.4, 3) - 0.35);
  let h = segMin(wx, wz, e1, e2, up, cliff), fl0 = 1e9, tF = 1e9;
  if (h < 1e8) { h += nV; fl0 = VF + nV; }
  for (let i = 0; i < FORE.length; i++) {
    const v = FORE[i], c0 = foreC(v, wx, wz, eF); if (c0 > 1e8) continue;
    const nf = v.hill * nH + nH2, c = c0 + nf; if (VT < tF) tF = VT;
    if (c < h + 0.06) { h = h > 1e8 ? c : smin(h, c, 0.06); if (VF + nf < fl0) fl0 = VF + nf; }
  }
  // Schwemmfächer: flache Kegel vor den Mündungen der Nebentäler, nur auf dem Talboden
  for (let i = 0; i < ALLUV.length; i++) { const f = ALLUV[i], dx = wx - f[0], dz = wz - f[1]; if (Math.abs(dx) > f[4] || Math.abs(dz) > f[4]) continue; const d = Math.hypot(dx, dz), c = f[2] - f[3] * d - 0.3 * sstep(0.75, 1, d / f[4]); if (c > h) h = c; }
  // Gipfelflur, wo kein Tal in der Nähe ist; weit draussen nur noch das Rauschgebirge
  const far = Math.max(Math.abs(x - 5), Math.abs(z + 5)), top = 2.05 + 0.3 * mtnHigh(x, z);
  h = h > 1e8 ? top : smin(h, top, 0.3);
  // Feinform an den Hängen: Rippen und Mulden, auf den Talböden nichts
  { const a = sstep(0.04, 0.5, h - fl0); if (a > 0) h += a * (0.1 * (0.5 - Math.abs(gnoise(x * 0.6 + 8.3, z * 0.6 + 1.9))) + 0.045 * (0.5 - Math.abs(gnoise(x * 1.5 - 3.3, z * 1.5 + 6.1)))); }
  if (far > 36 && tF > 0) h = lerp(h, mtnHigh(x, z) * (0.85 + 0.3 * fbm(x * 0.01, z * 0.01, 2)), sstep(36, 48, far) * sstep(0, 6, tF));   // im Vorland nicht: das läuft flach bis zum Horizont
  h = smin(h, capAt(x, z), 0.04);
  // Flugplatz: ebene Fläche knapp unter der Piste
  { const d = dirT(RWY_TRK), q = dirT(RWY_TRK + 90), u = (x - THR.x) * d.x + (z - THR.z) * d.z, v = (x - THR.x) * q.x + (z - THR.z) * q.z, k = 1 - sstep(0, 0.6, Math.hypot(Math.max(-1.1 - u, u - RWY_LEN - 0.5, 0), Math.max(0, Math.abs(v) - 0.4)));
    if (k > 0) h = lerp(h, THR_EL - 0.0009, k); }
  // Seebecken
  { const e = lakeE(x, z); if (e < 1.3) { const b = LAKE.y + 0.05 * (e - 1); h = e < 1 ? Math.min(h, b) : Math.min(h, lerp(b, h, sstep(1, 1.3, e))); } }
  return h;
}

/* ---------- Gitter (Höhen einmal rechnen) ---------- */
const COARSE = matchMedia('(pointer: coarse)').matches;
const TER = { cx: 5, cz: -5, L: 70, n: COARSE ? 320 : 440 };     // 70 km Kantenlänge, 160 m Raster (Handy 220 m)
TER.H = (() => {
  const n = TER.n, H = new Float32Array((n + 1) * (n + 1));
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) H[j * (n + 1) + i] = hT(TER.cx - TER.L / 2 + i / n * TER.L, TER.cz - TER.L / 2 + j / n * TER.L);
  gullies(H, n);
  return H;
})();
// Gefälle (km/km) und Krümmung (1/km, > 0 Mulde) je Gitterpunkt: einmal rechnen, in land() nur noch bilinear lesen
TER.G = (() => {
  const n = TER.n, w = n + 1, c = TER.L / n, H = TER.H, G = new Float32Array(w * w * 3), at = (i, j) => H[Math.min(n, Math.max(0, j)) * w + Math.min(n, Math.max(0, i))];
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    const h = at(i, j), a = at(i + 1, j), b = at(i - 1, j), d = at(i, j + 1), e = at(i, j - 1), k = (j * w + i) * 3;
    G[k] = (a - b) / (2 * c); G[k + 1] = (d - e) / (2 * c); G[k + 2] = (a + b + d + e - 4 * h) / (c * c);
  }
  return G;
})();
// Erosionsrinnen (nach R. S. Johansen, «Phacelle»-Rauschen): Streifen quer zum Gefälle, drei Oktaven; jede kleinere Rinne folgt
// den Wänden der grösseren, so verzweigen sie sich. Nur an Hängen, nur absenkend, nicht an der Piste und nicht am Gitterrand.
function phacelle(px, pz, dx, dz) {
  const ix = Math.floor(px), iz = Math.floor(pz), fx = px - ix, fz = pz - iz;
  let v = 0, gx = 0, gz = 0, wt = 0;
  for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) {
    const ox = fx - i - (hsh(ix + i, iz + j) - 0.5) * 0.8, oz = fz - j - (hsh(iz + j + 71, ix + i - 13) - 0.5) * 0.8;
    const d2 = ox * ox + oz * oz; if (d2 >= 2.4) continue;
    const w = (1 - d2 / 2.4) ** 3, m = (ox * dx + oz * dz) * TAU, sn = -Math.sin(m) * w * TAU;
    v += Math.cos(m) * w; gx += sn * dx; gz += sn * dz; wt += w;
  }
  return [v / wt, gx / wt, gz / wt];
}
function gullies(H, n) {
  const w = n + 1, c = TER.L / n, H0 = H.slice(), x0 = TER.cx - TER.L / 2, z0 = TER.cz - TER.L / 2, d = dirT(RWY_TRK), q = dirT(RWY_TRK + 90);
  const at = (i, j) => H0[Math.min(n, Math.max(0, j)) * w + Math.min(n, Math.max(0, i))];
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    const gx0 = (at(i + 2, j) - at(i - 2, j)) / (4 * c), gz0 = (at(i, j + 2) - at(i, j - 2)) / (4 * c), sl = Math.hypot(gx0, gz0);
    const x = x0 + i * c, z = z0 + j * c, u = (x - THR.x) * d.x + (z - THR.z) * d.z, v = (x - THR.x) * q.x + (z - THR.z) * q.z;
    const out = Math.max(-1 - u, u - RWY_LEN - 1, 0) + Math.max(0, Math.abs(v) - 0.8), keep = Math.max(1 - sstep(0.5, 1.5, out), 1 - sstep(0, 2.5, Math.min(i, j, n - i, n - j) * c));
    const m = sstep(0.12, 0.5, sl) * (1 - keep); if (m <= 0) continue;
    let h = 0, ax = 0, az = 0, f = 0.55, amp = 1;
    for (let k = 0; k < (COARSE ? 2 : 3); k++, f *= 2, amp *= 0.55) {
      let gx = gx0 + ax * 0.6, gz = gz0 + az * 0.6; const gl = Math.hypot(gx, gz) || 1; gx /= gl; gz /= gl;
      const p = phacelle(x * f, z * f, -gz, gx), dp = 0.22 / f * amp * Math.min(sl, 1.2);
      h += dp * (p[0] - 1) * 0.5; ax += dp * 0.5 * p[1] * f; az += dp * 0.5 * p[2] * f;
    }
    H[j * w + i] = H0[j * w + i] + h * m;
  }
}
// Höhe aus dem Gitter (bilinear), schnell genug für Linien am Boden
function hAt(x, z) {
  const n = TER.n, u = clamp((x - TER.cx + TER.L / 2) / TER.L * n, 0, n - 1e-6), v = clamp((z - TER.cz + TER.L / 2) / TER.L * n, 0, n - 1e-6), i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, H = TER.H, w = n + 1;
  return lerp(lerp(H[j * w + i], H[j * w + i + 1], fu), lerp(H[(j + 1) * w + i], H[(j + 1) * w + i + 1], fu), fv);
}

/* ---------- Textur: Wiesen und Felder im Tal, Wald an den Hängen, Fels, Schnee ---------- */
// Landbedeckung an einem Punkt: auch für Bäume und Maske gebraucht. cv: Krümmung (> 0 Mulde oder Rinne, < 0 Grat),
// north: wie stark der Hang nach Norden schaut (dort liegt der Schnee tiefer, der Wald steigt weniger hoch).
function land(x, z) {
  const n = TER.n, w = n + 1, u = clamp((x - TER.cx + TER.L / 2) / TER.L * n, 0, n - 1e-6), v = clamp((z - TER.cz + TER.L / 2) / TER.L * n, 0, n - 1e-6), i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j;
  const k0 = j * w + i, w00 = (1 - fu) * (1 - fv), w10 = fu * (1 - fv), w01 = (1 - fu) * fv, w11 = fu * fv, H = TER.H, G = TER.G, k1 = k0 + 1, k2 = k0 + w, k3 = k0 + w + 1;
  const h = H[k0] * w00 + H[k1] * w10 + H[k2] * w01 + H[k3] * w11, gx = G[k0 * 3] * w00 + G[k1 * 3] * w10 + G[k2 * 3] * w01 + G[k3 * 3] * w11;
  const gz = G[k0 * 3 + 1] * w00 + G[k1 * 3 + 1] * w10 + G[k2 * 3 + 1] * w01 + G[k3 * 3 + 1] * w11, cv = G[k0 * 3 + 2] * w00 + G[k1 * 3 + 2] * w10 + G[k2 * 3 + 2] * w01 + G[k3 * 3 + 2] * w11;
  const sl = Math.hypot(gx, gz);
  const north = sl > 0.05 ? clamp(gz / sl, -1, 1) : 0;
  const n1 = vnoise(x * 2.2, z * 2.2), n2 = vnoise(x * 9, z * 9), n3 = fbm(x * 0.7, z * 0.7, 3);
  // Waldgrenze um 1,950 m, ausgefranst; in Rinnen an steilen Hängen Lawinenzüge ohne Wald
  const tl = 1.95 + (n1 - 0.5) * 0.22 + (n3 - 0.5) * 0.2 - north * 0.06 - sstep(0.4, 2, cv) * 0.12;
  const aval = sstep(0.6, 2.2, cv + (n2 - 0.5) * 0.6) * sstep(0.3, 0.55, sl) * sstep(1.0, 1.4, h);
  const forest = clamp((sstep(0.1, 0.22, sl + (n3 - 0.5) * 0.25) * (1 - aval * 0.9) + sstep(0.6, 0.7, n3) * (1 - sstep(0.1, 0.2, sl)) * 0.9) * (1 - sstep(tl - 0.12, tl + 0.04, h)), 0, 1);
  const alp = sstep(tl - 0.1, tl + 0.08, h) * (1 - sstep(0.7, 0.95, sl));
  const rs = lerp(1.25, 0.66, sstep(tl - 0.35, tl + 0.1, h));   // unter der Waldgrenze nur an steilen Wänden Fels
  const ledge = sstep(0.55, 0.75, n1) * (1 - sstep(tl - 0.25, tl, h));   // bewaldete Bänder in Wänden
  const rock = clamp((sstep(rs, rs + 0.28, sl + (n2 - 0.5) * 0.25 - cv * 0.04) * (1 - ledge * 0.75)) + sstep(0.3, 0.6, -cv) * sstep(0.45, 0.7, sl) * sstep(tl, tl + 0.3, h) + sstep(2.45, 2.75, h + (n1 - 0.5) * 0.3) * sstep(0.35, 0.55, sl), 0, 1);
  const scree = sstep(tl - 0.1, tl + 0.2, h) * sstep(0.3, 0.5, sl) * (1 - sstep(0.75, 0.95, sl)) * sstep(0.1, 1.2, cv + (n1 - 0.5));
  const snowLine = 2.55 - north * 0.22 - sstep(0.3, 2.5, cv) * 0.2 + (n3 - 0.5) * 0.3;
  const snow = sstep(snowLine, snowLine + 0.1, h) * (1 - sstep(1.0, 1.4, sl - sstep(0.5, 2, cv) * 0.3));
  return { h, gx, gz, sl, cv, north, n1, n2, n3, forest, alp, rock, scree, snow };
}
// Dörfer: Hauptstrasse und Querstrassen, Häuser beidseits; Kirche in der Mitte. Auch in die Textur gemalt.
const VILLAGES = (() => {
  const R = rnd(5), towns = [[1.2, 1.4, 1.6], [6.6, -2.3, 0.9], [-3.6, 6.4, 1.1], [-7.6, 3.9, 0.8], [13, -6.8, 1.0], [18, -13, 0.9], [21, -4, 1.1], unwarp(-1.5, -14.2).concat(0.6), unwarp(-2.0, -11.3).concat(0.5), [-3, 2.5, 0.7]];
  const inRwy = (x, z) => { const u = (x - THR.x) * dirT(RWY_TRK).x + (z - THR.z) * dirT(RWY_TRK).z, v = (x - THR.x) * dirT(RWY_TRK + 90).x + (z - THR.z) * dirT(RWY_TRK + 90).z; return u > -1.2 && u < RWY_LEN + 0.6 && Math.abs(v) < 0.42; };
  return towns.map(([x, z, s]) => {
    const a0 = R() * Math.PI, streets = [[a0, 0.75 * s], [a0 + 1.4 + R() * 0.4, 0.42 * s], [a0 - 1.2 - R() * 0.4, 0.32 * s]], houses = [];
    for (const [a, len] of streets) {
      const d = [Math.cos(a), Math.sin(a)];
      for (let t = 0.03; t < len; t += 0.024 + R() * 0.02) for (const side of [-1, 1]) {
        if (R() < 0.2) continue;
        const off = side * (0.016 + R() * 0.012), px = x + d[0] * t - d[1] * off, pz = z + d[1] * t + d[0] * off;
        if (inRwy(px, pz) || Math.abs(hAt(px + 0.03, pz) - hAt(px - 0.03, pz)) > 0.012) continue;
        houses.push([px, pz, a + (R() - 0.5) * 0.15, 0.8 + R() * 0.6, R()]);
      }
    }
    return { x, z, s, streets, houses };
  });
})();
let maskTex = null;
const groundTex = (() => {
  const N = matchMedia('(pointer: coarse)').matches || renderer.capabilities.maxTextureSize < 4096 ? 2048 : 3072, K = canvasTex(N, N), g = K.g, R = rnd(11);
  const img = g.createImageData(N, N), D = img.data, kmPx = TER.L / N;
  // Maske in halber Auflösung: R Wald, G Fels, B Schnee (für die Detailtextur im Shader)
  const NM = N / 2, MK = canvasTex(NM, NM), mImg = MK.g.createImageData(NM, NM), MD = mImg.data;
  const col = (r, gg, b) => [r / 255, gg / 255, b / 255];
  const cMead = col(98, 124, 66), cMead2 = col(124, 140, 78), cMead3 = col(150, 150, 96), cMead4 = col(80, 108, 58), cFor = col(32, 54, 36), cFor2 = col(48, 70, 42), cLeaf = col(66, 94, 50);
  const cRock = col(128, 122, 114), cRock2 = col(88, 84, 80), cLime = col(168, 162, 150), cSnow = col(240, 243, 247), cScree = col(158, 152, 140), cAlp = col(136, 140, 86), cAlp2 = col(158, 146, 98);
  const mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  // Felder: Streifen quer zum Tal (Achse 060), darin Parzellen verschiedener Länge; meist Wiesen, dazwischen Äcker, manche mit Hecke
  const dF = dirT(60), qF = dirT(150), fieldCols = [col(104, 132, 66), col(118, 142, 72), col(92, 120, 60), col(130, 146, 80), col(176, 164, 110), col(142, 124, 88), col(112, 138, 62), col(188, 176, 124), col(98, 126, 58), col(150, 152, 90)];
  for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) {
    const x = TER.cx - TER.L / 2 + (px + 0.5) * kmPx, z = TER.cz - TER.L / 2 + (py + 0.5) * kmPx;
    const L = land(x, z), { h, gx, gz, sl, cv, n1, n2, n3, forest, rock, snow } = L;
    let c = mix(mix(cMead, cMead2, n1), cMead3, sstep(0.55, 0.8, vnoise(x * 0.9 + 5, z * 0.9)) * 0.5 * (1 - sstep(0.05, 0.15, sl)));
    c = mix(c, cMead4, sstep(0.45, 0.75, fbm(x * 0.35 - 3, z * 0.35 + 8, 3)) * 0.6);
    // Felder auf flachem Boden unter 1,100 m
    const fl = (1 - sstep(0.035, 0.07, sl)) * (1 - sstep(1.0, 1.15, h)) * sstep(0.3, 0.45, vnoise(x * 0.45 + 2, z * 0.45 - 6));
    if (fl > 0) {
      const u = x * dF.x + z * dF.z, v = x * qF.x + z * qF.z, iv = Math.floor(v / 0.13), sw = 0.2 + hsh(iv, 5) * 0.35, su = (u + hsh(iv, 3) * 2) / sw, iu = Math.floor(su), fu = su - iu, fv = v / 0.13 - iv;
      const r = hsh(iu, iv), fc = fieldCols[(r * fieldCols.length) | 0], hedge = hsh(iv, iu + 9) < 0.35 && (Math.min(fu, 1 - fu) * sw < 0.01 || Math.min(fv, 1 - fv) * 0.13 < 0.007);
      c = mix(c, hedge ? cFor2 : mix(fc, c, 0.25 + n2 * 0.2), fl * (hedge ? 0.8 : 0.6));
    }
    c = mix(c, mix(cFor, cFor2, n2), forest);
    c = mix(c, mix(cLeaf, cFor2, n2), forest * (1 - sstep(0.75, 1.0, h)) * 0.6);
    c = mix(c, mix(mix(cAlp, cAlp2, n1), cMead2, n2 * 0.4), L.alp);
    c = mix(c, cScree, L.scree * 0.85);
    // Fels: grau, an manchen Stöcken heller Kalk, waagrechte Bänder
    const band = 0.5 + 0.5 * Math.sin(h * 32 + n3 * 4 + vnoise(x * 0.6, z * 0.6) * 3), lime = sstep(0.55, 0.7, fbm(x * 0.08 + 11, z * 0.08 - 3, 2));
    c = mix(c, mix(mix(mix(cRock, cRock2, n2 * 0.5 + band * 0.5), cLime, lime * 0.8), cScree, sstep(0.6, 0.85, n3) * 0.3), rock);
    c = mix(c, cSnow, snow);
    // Licht aus Nordwesten (gemalt, damit die Form auch von oben lesbar ist), Rinnen etwas dunkler
    const sh = clamp(1 - (gx * 0.62 + gz * 0.78) * 0.42, 0.66, 1.22) * clamp(1 - cv * 0.03, 0.82, 1.08);
    const k = (py * N + px) * 4, v = 0.92 + n2 * 0.16;
    D[k] = clamp(c[0] * sh * v * 255, 0, 255); D[k + 1] = clamp(c[1] * sh * v * 255, 0, 255); D[k + 2] = clamp(c[2] * sh * v * 255, 0, 255); D[k + 3] = 255;
    if (!(px & 1) && !(py & 1)) { const m = ((py >> 1) * NM + (px >> 1)) * 4; MD[m] = forest * (1 - rock) * (1 - snow) * 255; MD[m + 1] = rock * (1 - snow) * 255; MD[m + 2] = snow * 255; MD[m + 3] = 255; }
  }
  MK.g.putImageData(mImg, 0, 0); MK.t.needsUpdate = true; maskTex = MK.t;
  g.putImageData(img, 0, 0);
  const px = (x, z) => [(x - TER.cx + TER.L / 2) / kmPx, (z - TER.cz + TER.L / 2) / kmPx];
  // Linie entlang einer Talachse (im Gitter), seitlich versetzt und leicht pendelnd; das Verziehen des Geländes wird mitgemacht
  const along = (v, off, mAmp, keep, f = 1) => { const P = v.P, pts = []; let sa = 0;
    for (let i = 0; i < P.length; i++) { const q = P[i]; if (i) sa += Math.hypot(q.x - P[i - 1].x, q.z - P[i - 1].z); if (Math.abs(q.x - TER.cx) > TER.L / 2 + 2 || Math.abs(q.z - TER.cz) > TER.L / 2 + 2 || (keep && !keep(q))) continue;
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], L = Math.hypot(b.x - a.x, b.z - a.z) || 1, o = off(q) + Math.min(mAmp, 0.25 * q.w0) * (Math.sin(sa * 0.55 * f) + 0.45 * Math.sin(sa * 1.7 * f + 1));
      pts.push(unwarp(q.x - (b.z - a.z) / L * o, q.z + (b.x - a.x) / L * o)); }
    return pts; };
  const joinTo = (pts, to) => { const e = pts[pts.length - 1]; let b = to[0], bd = 1e9; for (const q of to) { const d = Math.hypot(q[0] - e[0], q[1] - e[1]); if (d < bd) { bd = d; b = q; } } pts.push(b); return pts; };
  const stroke = pts => { g.beginPath(); pts.forEach((q, i) => { const [X, Z] = px(q[0], q[1]); i ? g.lineTo(X, Z) : g.moveTo(X, Z); }); g.stroke(); };
  // Fluss im Haupttal: durch den See, am Flugplatz südlich der Piste; Bäche in den grossen Tälern münden in den Fluss
  const river = along(TRUNK, q => 0.6 * sstep(-6, -3, q.x) * (1 - sstep(3, 7, q.x)), 0.45);
  const creeks = [joinTo(along(STEM, q => -0.28 * q.w0, 0.2, null, 2.6), river)].concat(BIG.map(v => along(v, () => 0, 0.12)).filter(c => c.length > 2));
  g.lineJoin = g.lineCap = 'round';
  g.strokeStyle = 'rgba(46,72,42,.55)'; g.lineWidth = Math.max(3, 0.16 / kmPx); stroke(river); g.lineWidth = Math.max(1.6, 0.05 / kmPx); stroke(creeks[0]);
  g.strokeStyle = '#4f80a8'; g.lineWidth = Math.max(1.5, 0.05 / kmPx); stroke(river); g.strokeStyle = '#5584a6'; g.lineWidth = Math.max(1, 0.02 / kmPx); stroke(creeks[0]);
  g.strokeStyle = 'rgba(79,128,168,.7)'; g.lineWidth = Math.max(1, 0.018 / kmPx); for (let i = 1; i < creeks.length; i++) stroke(creeks[i]);
  // See im Becken
  { const [X, Z] = px(LAKE.x, LAKE.z), s = 1.03 / kmPx; g.fillStyle = '#40688a'; g.beginPath();
    for (let i = 0; i <= 64; i++) { const t = i / 64 * TAU, r = 1 + 0.12 * Math.sin(t * 3 + 1) + 0.07 * Math.sin(t * 7), u = Math.cos(t) * LAKE.a * r, v = Math.sin(t) * LAKE.b * r; const xx = X + (u * Math.cos(LAKE.rot) - v * Math.sin(LAKE.rot)) * s, zz = Z + (u * Math.sin(LAKE.rot) + v * Math.cos(LAKE.rot)) * s; i ? g.lineTo(xx, zz) : g.moveTo(xx, zz); }
    g.fill(); }
  // Strassen: im Haupttal auf der Nordseite (am Flugplatz hinter dem Vorfeld), eine ins Seitental
  const road = along(TRUNK, q => -lerp(0.55 * q.w0, 1.5, sstep(-7, -3.5, q.x) * (1 - sstep(1.5, 5, q.x))), 0, q => q.x > -22 || q.z < 14);
  g.strokeStyle = 'rgba(178,172,160,.8)'; g.lineWidth = Math.max(1, 0.02 / kmPx); stroke(road);
  g.lineWidth = Math.max(1, 0.014 / kmPx); stroke(joinTo(along(STEM, q => 0.4 * q.w0, 0, q => q.z > -26), road));
  for (const v of VILLAGES) {
    const [X, Z] = px(v.x, v.z), gr = g.createRadialGradient(X, Z, 0, X, Z, v.s * 0.75 / kmPx);
    gr.addColorStop(0, 'rgba(150,146,132,.55)'); gr.addColorStop(1, 'rgba(150,146,132,0)'); g.fillStyle = gr; g.beginPath(); g.arc(X, Z, v.s * 0.75 / kmPx, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(205,198,184,.95)'; g.lineWidth = Math.max(1, 0.012 / kmPx);
    for (const [a, len] of v.streets) { g.beginPath(); g.moveTo(X, Z); g.lineTo(X + Math.cos(a) * len / kmPx, Z + Math.sin(a) * len / kmPx); g.stroke(); }
    for (const hh of v.houses) { const [hx, hz] = px(hh[0], hh[1]); g.fillStyle = 'rgba(120,112,98,.5)'; g.fillRect(hx - 0.6, hz - 0.6, 1.4, 1.4); }
  }
  // Flugplatz: helles Feld um die Piste
  { const [X, Z] = px((THR.x + RWY_END.x) / 2, (THR.z + RWY_END.z) / 2), d = dirT(RWY_TRK); g.save(); g.translate(X, Z); g.rotate(Math.atan2(d.z, d.x)); g.fillStyle = '#9fb08a'; g.fillRect(-1.7 / kmPx, -0.22 / kmPx, 3.4 / kmPx, 0.44 / kmPx); g.restore(); }
  K.t.anisotropy = renderer.capabilities.getMaxAnisotropy(); K.t.needsUpdate = true;
  return K.t;
})();
// Detail in drei Kanälen, Mittel je um 0.75: R Gras und Wiese, G Baumkronen, B Fels mit Klüften. Kachel 512 px.
const detailTex = (() => {
  const N = 512, R = rnd(31), ch = [0, 1, 2].map(() => { const K = canvasTex(N, N); return K; });
  const wrap = (g, f) => { for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { g.save(); g.translate(ox, oy); f(g); g.restore(); } };
  { const g = ch[0].g; g.fillStyle = 'rgb(190,190,190)'; g.fillRect(0, 0, N, N);
    for (let i = 0; i < 260; i++) { const x = R() * N, y = R() * N, r = 10 + R() * 40, v = 165 + (R() * 55) | 0; wrap(g, q => { q.fillStyle = `rgba(${v},${v},${v},.35)`; q.beginPath(); q.ellipse(x, y, r, r * (0.5 + R() * 0.5), R() * 3, 0, TAU); q.fill(); }); }
    for (let i = 0; i < 9000; i++) { const v = 140 + (R() * 110) | 0; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.fillRect(R() * N, R() * N, 1, 1 + R() * 3); } }
  { const g = ch[1].g; g.fillStyle = 'rgb(120,120,120)'; g.fillRect(0, 0, N, N);
    for (let i = 0; i < 520; i++) { const x = R() * N, y = R() * N, r = 9 + R() * 13; wrap(g, q => { const gr = q.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r); gr.addColorStop(0, 'rgb(255,255,255)'); gr.addColorStop(0.6, 'rgb(205,205,205)'); gr.addColorStop(1, 'rgba(110,110,110,0)'); q.fillStyle = gr; q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); }); } }
  { const g = ch[2].g; g.fillStyle = 'rgb(195,195,195)'; g.fillRect(0, 0, N, N);
    for (let i = 0; i < 700; i++) { const v = 150 + (R() * 100) | 0, x = R() * N, y = R() * N, w = 20 + R() * 70, hh = 3 + R() * 10; wrap(g, q => { q.fillStyle = `rgba(${v},${v},${v},.55)`; q.save(); q.translate(x, y); q.rotate(-0.3 + R() * 0.25); q.fillRect(0, 0, w, hh); q.restore(); }); }
    g.strokeStyle = 'rgba(70,70,70,.6)'; for (let i = 0; i < 90; i++) { let x = R() * N, y = R() * N; g.lineWidth = 0.6 + R() * 1.4; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (R() - 0.3) * 18; y += (R() - 0.5) * 22; g.lineTo(x, y); } g.stroke(); } }
  const out = canvasTex(N, N), o = out.g.createImageData(N, N), d = [0, 1, 2].map(i => ch[i].g.getImageData(0, 0, N, N).data);
  for (let k = 0; k < N * N * 4; k += 4) { o.data[k] = d[0][k]; o.data[k + 1] = d[1][k]; o.data[k + 2] = d[2][k]; o.data[k + 3] = 255; }
  out.g.putImageData(o, 0, 0);
  out.t.wrapS = out.t.wrapT = T.RepeatWrapping; out.t.anisotropy = renderer.capabilities.getMaxAnisotropy(); out.t.needsUpdate = true; return out.t;
})();
const groundMat = new T.MeshStandardMaterial({ map: groundTex, roughness: 1, metalness: 0, envMapIntensity: 0.15 });
groundMat.onBeforeCompile = sh => {
  sh.uniforms.tDet = { value: detailTex }; sh.uniforms.tMask = { value: maskTex };
  // Nah: Baumkronen im Wald, Klüfte im Fels, Flecken in der Wiese (zwei Massstäbe, 58 m und 410 m je Kachel)
  sh.fragmentShader = sh.fragmentShader.replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\nuniform sampler2D tDet; uniform sampler2D tMask;')
    .replace('#include <map_fragment>', `#include <map_fragment>
  vec3 mk = texture2D(tMask, vUv).rgb, d1 = texture2D(tDet, vUv * 1200.0).rgb, d2 = texture2D(tDet, vUv * 170.0).rgb;
  float dd = mix(mix(d1.r, d2.r, 0.45), mix(d1.g, d2.g, 0.35), mk.r);
  dd = mix(dd, mix(d1.b, d2.b, 0.5), mk.g); dd = mix(dd, 0.75, mk.b * 0.75);
  diffuseColor.rgb *= 0.5 + 0.667 * dd;`);
};
themeHooks.push(d => { groundMat.color.set(d ? '#59636f' : '#ffffff'); });
(function terrainMesh() {
  const n = TER.n, geo = new T.PlaneGeometry(TER.L, TER.L, n, n); geo.rotateX(-Math.PI / 2);
  const P = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < P.count; i++) { const ii = i % (n + 1), jj = Math.floor(i / (n + 1)); P.setY(i, TER.H[jj * (n + 1) + ii]); uv.setXY(i, ii / n, 1 - jj / n); }
  geo.computeVertexNormals();
  const m = mesh(geo, groundMat, ENV, [TER.cx, 0, TER.cz]); m.raycast = () => {};
})();
// Umland bis zum Horizont: grob, gleiche Höhenfunktion wie das Gitter (Täler und Vorland laufen weiter), Farben je Punkt; innen versenkt
const farMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, envMapIntensity: 0.2 });
themeHooks.push(d => farMat.color.set(d ? '#56606d' : '#ffffff'));
(function farTerrain() {
  const L = 330, n = COARSE ? 66 : 132, geo = new T.PlaneGeometry(L, L, n, n); geo.rotateX(-Math.PI / 2);
  const P = geo.attributes.position, col = new Float32Array(P.count * 3), c = new T.Color(), cV = new T.Color('#6e8a56'), cF = new T.Color('#34503a'), cA = new T.Color('#8e9064'), cR = new T.Color('#86817a'), cS = new T.Color('#f0f3f7');
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i) + TER.cx, z = P.getZ(i) + TER.cz, inside = Math.abs(x - TER.cx) < TER.L / 2 - 0.1 && Math.abs(z - TER.cz) < TER.L / 2 - 0.1;
    const h = inside ? -0.6 : hT(x, z) - 0.01;
    P.setY(i, h);
    const nz = fbm(x * 0.2, z * 0.2, 2) - 0.5;
    c.copy(cV).lerp(cF, sstep(0.7, 1.0, h)).lerp(cA, sstep(1.85, 2.05, h + nz * 0.3)).lerp(cR, sstep(2.2, 2.5, h + nz * 0.3)).lerp(cS, sstep(2.6, 2.8, h + nz * 0.4));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const m = mesh(geo, farMat, ENV, [TER.cx, 0, TER.cz]); m.raycast = () => {};
})();
// See: glatte Fläche
(function lake() {
  const sh = new T.Shape(); for (let i = 0; i <= 64; i++) { const t = i / 64 * TAU, r = 1 + 0.12 * Math.sin(t * 3 + 1) + 0.07 * Math.sin(t * 7), u = Math.cos(t) * LAKE.a * r, v = Math.sin(t) * LAKE.b * r; const x = 1.04 * (u * Math.cos(LAKE.rot) - v * Math.sin(LAKE.rot)), z = 1.04 * (u * Math.sin(LAKE.rot) + v * Math.cos(LAKE.rot)); i ? sh.lineTo(x, -z) : sh.moveTo(x, -z); }
  const geo = new T.ShapeGeometry(sh, 2); geo.rotateX(-Math.PI / 2);
  const m = mesh(geo, new T.MeshStandardMaterial({ color: '#1c3a4a', roughness: 0.35, metalness: 0, envMapIntensity: 0.5 }), ENV, [LAKE.x, LAKE.y, LAKE.z]);
  m.renderOrder = 1;
})();

/* ---------- Piste 06/24, Anflugbefeuerung, PAPI, Dörfer ---------- */
const RWY = group(ENV, [THR.x, THR_FT * FTK, THR.z]);
RWY.rotation.y = -Math.atan2(dirT(RWY_TRK).z, dirT(RWY_TRK).x);   // +x des Halters = Pistenrichtung 240
(function runway() {
  // Oberfläche der Piste 0,3 m über der Schwellenhöhe, damit das Flugzeug auf der Piste steht und nicht darin versinkt.
  // Markierungen nach ICAO Annex 14 vereinfacht: Schwellenbalken, Pistennummer, Mittellinie, Aufsetzzone, Zielpunkt, Randlinien.
  const Y0 = 0.0003, YM = Y0 + 0.0003;
  const asph = mStd('#3b4048', { roughness: 0.9, envMapIntensity: 0.2 }), twy = mStd('#4a4f57', { roughness: 0.9, envMapIntensity: 0.2 });
  const flat = c => { const m = new T.MeshBasicMaterial({ color: c, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); return m; };
  const wht = flat('#f4f4f4'), yel = flat('#f2c230');
  const mark = (L, W, u, z, m) => mesh(new T.BoxGeometry(L, 0.0004, W), m || wht, RWY, [u, YM, z]);
  mesh(new T.BoxGeometry(RWY_LEN, 0.006, 0.045), asph, RWY, [RWY_LEN / 2, Y0 - 0.003, 0]);
  // Pistenstreifen: gemähtes Gras, dunkel gewählt (nach oben zeigende Flächen werden in der Szene sehr hell)
  mesh(new T.BoxGeometry(RWY_LEN + 0.12, 0.004, 0.15), mStd('#71845a', { roughness: 1, envMapIntensity: 0.1 }), RWY, [RWY_LEN / 2, Y0 - 0.0006 - 0.002, 0]);
  for (const end of [0, 1]) {
    const U = u => end ? RWY_LEN - u : u;                     // Abstand ab der Schwelle (24 bei u = 0, 06 bei u = RWY_LEN)
    for (let k = -6; k <= 6; k++) if (k) mark(0.03, 0.0018, U(0.021), (k + (k > 0 ? -0.5 : 0.5)) * 0.0034);     // 12 Schwellenbalken
    // Aufsetzzone (3-3-2-2-1-1 Streifen) und Zielpunkt bei 400 m
    for (const [u, n] of [[0.15, 3], [0.3, 3], [0.55, 2], [0.7, 2], [0.85, 1], [1.0, 1]]) for (const sd of [-1, 1]) for (let i = 0; i < n; i++) mark(0.0225, 0.0018, U(u), sd * (0.0035 + i * 0.0032));
    for (const sd of [-1, 1]) mark(0.045, 0.008, U(0.4), sd * 0.0105);
  }
  for (let u = 0.1; u < RWY_LEN - 0.1; u += 0.05) mark(0.03, 0.0009, u, 0);               // Mittellinie 30 m Strich, 20 m Lücke
  for (const sd of [-1, 1]) mark(RWY_LEN - 0.01, 0.0009, RWY_LEN / 2, sd * 0.0215);       // Randlinien
  // Pistennummern 24 und 06, 9 m hoch, 12 m nach den Schwellenbalken, lesbar aus der Anflugrichtung
  const num = (txt, u, rot) => { const K = canvasTex(256, 128); K.g.fillStyle = '#fff'; K.g.font = 'bold 120px Arial, Helvetica, sans-serif'; K.g.textAlign = 'center'; K.g.textBaseline = 'middle'; K.g.fillText(txt, 128, 68); K.t.needsUpdate = true;
    const m = new T.MeshBasicMaterial({ map: K.t, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    const g = new T.PlaneGeometry(0.024, 0.012); g.rotateX(-Math.PI / 2); g.rotateY(rot); const o = mesh(g, m, RWY, [u, YM + 0.0001, 0]); o.renderOrder = 2; return o; };
  num('24', 0.06, -Math.PI / 2); num('06', RWY_LEN - 0.06, Math.PI / 2);
  // Parallel-Rollweg mit gelber Mittellinie, Verbindungen zur Piste und zum Vorfeld (sonst wirkt er wie eine zweite Piste)
  const TZ = 0.12, TU0 = 0.25, TU1 = RWY_LEN - 0.25;
  mesh(new T.BoxGeometry(TU1 - TU0 + 0.018, 0.004, 0.018), twy, RWY, [(TU0 + TU1) / 2, Y0 - 0.0002 - 0.002, TZ]);
  mark(TU1 - TU0, 0.0006, (TU0 + TU1) / 2, TZ, yel);
  for (const u of [TU0, 1.0, 1.8, TU1]) {
    mesh(new T.BoxGeometry(0.018, 0.004, TZ - 0.0225), twy, RWY, [u, Y0 - 0.0002 - 0.002, (TZ + 0.0225) / 2]);
    mark(0.0006, TZ - 0.03, u, (TZ + 0.03) / 2, yel);
    for (let i = 0; i < 4; i++) mark(0.0004, 0.018, u, 0.07 + i * 0.0012, yel);   // Haltelinie vor der Piste
  }
  // Vorfeld schliesst an den Rollweg an
  mesh(new T.BoxGeometry(0.4, 0.004, 0.105), mStd('#727880', { roughness: 0.95, envMapIntensity: 0.1 }), RWY, [1.3, Y0 - 0.0002 - 0.002, 0.1815]);
  for (const u of [1.2, 1.3, 1.4]) mark(0.0006, 0.05, u, 0.16, yel);
  mesh(new T.BoxGeometry(0.09, 0.022, 0.05), mStd('#d9dde2', { roughness: 0.6 }), RWY, [1.1, 0.011, 0.26]);
  mesh(new T.BoxGeometry(0.06, 0.03, 0.03), mStd('#c4c9cf', { roughness: 0.6 }), RWY, [1.45, 0.015, 0.25]);
  // Abfertigungsgebäude mit Glasfront, Turm, Hallen mit Bogendach, Windsack
  const glass = mStd('#5f7a92', { roughness: 0.15, metalness: 0.4, envMapIntensity: 1 }), wallM = mStd('#e4e7ea', { roughness: 0.7 });
  mesh(new T.BoxGeometry(0.16, 0.012, 0.03), wallM, RWY, [1.3, 0.006, 0.25]); mesh(new T.BoxGeometry(0.15, 0.006, 0.0012), glass, RWY, [1.3, 0.007, 0.2345]);
  mesh(new T.CylinderGeometry(0.0028, 0.0034, 0.03, 10), wallM, RWY, [1.2, 0.015, 0.215]); mesh(new T.CylinderGeometry(0.0062, 0.005, 0.0055, 8), glass, RWY, [1.2, 0.0325, 0.215]); mesh(new T.CylinderGeometry(0.0068, 0.0068, 0.0012, 8), wallM, RWY, [1.2, 0.0358, 0.215]);
  for (const u of [1.62, 1.72]) { const hg = new T.CylinderGeometry(0.022, 0.022, 0.05, 16, 1, false, 0, Math.PI); hg.rotateX(Math.PI / 2); hg.scale(1, 0.55, 1); mesh(hg, mStd('#b9c0c7', { roughness: 0.5, metalness: 0.3 }), RWY, [u, 0, 0.24]); }
  mesh(new T.CylinderGeometry(0.0004, 0.0004, 0.008, 4), wallM, RWY, [0.18, 0.004, 0.06]); mesh(new T.ConeGeometry(0.0012, 0.005, 8, 1, true), mStd('#ff7a1a'), RWY, [0.1825, 0.0075, 0.06], [0, 0, Math.PI / 2]);
  // Anflugbefeuerung: 900 m Mittellinie mit Querbalken, PAPI links
  const L = new T.MeshBasicMaterial({ color: '#fff7d6' }), geoL = new T.BoxGeometry(0.0035, 0.0012, 0.0035);
  for (let u = 0.03; u <= 0.9; u += 0.03) for (const k of [-1, 0, 1]) mesh(geoL, L, RWY, [-u, hAt(THR.x - dirT(RWY_TRK).x * u, THR.z - dirT(RWY_TRK).z * u) - THR_FT * FTK + 0.0025, k * 0.0035]);
  for (const u of [0.3, 0.6]) for (let k = -5; k <= 5; k++) mesh(geoL, L, RWY, [-u, hAt(THR.x - dirT(RWY_TRK).x * u, THR.z - dirT(RWY_TRK).z * u) - THR_FT * FTK + 0.0025, k * 0.0035]);
  const papi = [new T.MeshBasicMaterial({ color: '#ff4040' }), new T.MeshBasicMaterial({ color: '#ffffff' })];
  for (let k = 0; k < 4; k++) mesh(new T.BoxGeometry(0.008, 0.005, 0.006), papi[k < 2 ? 0 : 1], RWY, [0.32, 0.004, -0.04 - k * 0.01]);
})();
// Häuser mit Satteldach, Kirchen mit Turm, als Instanzen (Farben je Haus)
(function houses() {
  const R = rnd(8), base = new T.BoxGeometry(0.012, 0.007, 0.009); base.translate(0, 0.0035 - 0.002, 0);
  const roof = (() => { const w = 0.0068, h = 0.0042, L = 0.0068, p = [-L, 0, -w, L, 0, -w, L, h, 0, -L, h, 0, -L, 0, w, L, 0, w], ix = [0, 2, 1, 0, 3, 2, 4, 5, 2, 4, 2, 3, 0, 4, 3, 1, 2, 5]; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); const n = g.toNonIndexed(); n.computeVertexNormals(); n.translate(0, 0.005, 0); return n; })();
  const pts = []; for (const v of VILLAGES) for (const h of v.houses) pts.push([h[0], hAt(h[0], h[1]), h[1], -h[2], h[3], h[4]]);
  const wall = ['#f1ebe0', '#e8dcc8', '#f6f3ee', '#d9cdb8', '#efe3cf'], rf = ['#8e3f2c', '#a24c33', '#6b6560', '#7a3a2a', '#57524e'];
  const mk = (geo, cols, k) => { const m = new T.InstancedMesh(geo, mStd('#ffffff', { roughness: 0.85, envMapIntensity: 0.3 }), pts.length), m4 = new T.Matrix4(), q = new T.Quaternion(), sc = V(1, 1, 1), c = new T.Color(); pts.forEach((p, i) => { q.setFromAxisAngle(V(0, 1, 0), p[3]); sc.set(p[4], 0.9 + 0.3 * ((p[5] * 7) % 1), 1); m4.compose(V(p[0], p[1], p[2]), q, sc); m.setMatrixAt(i, m4); m.setColorAt(i, c.set(cols[(p[5] * k * cols.length | 0) % cols.length])); }); m.raycast = () => {}; ENV.add(m); return m; };
  mk(base, wall, 1); mk(roof, rf, 3.7).material.side = T.DoubleSide;
  const st = mStd('#ece6da', { roughness: 0.8 }), sp = mStd('#3b4a45', { roughness: 0.6, metalness: 0.2 });
  for (const v of VILLAGES) { const y = hAt(v.x, v.z), ch = group(ENV, [v.x, y, v.z]); ch.rotation.y = -v.streets[0][0];
    mesh(new T.BoxGeometry(0.026, 0.011, 0.012), st, ch, [0, 0.0045, 0.02]); mesh(new T.BoxGeometry(0.007, 0.03, 0.007), st, ch, [0.016, 0.013, 0.02]); mesh(new T.ConeGeometry(0.0055, 0.016, 4), sp, ch, [0.016, 0.036, 0.02], [0, Math.PI / 4, 0]); }
})();
