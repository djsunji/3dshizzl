/* H125, Teil 10: Zelle. Rumpf, Verkleidung, Türen, Fenster, Heckausleger, Leitwerk, Kufenlandegestell.
   Die Umrisse stammen aus der Seitenansicht in der «Technical Description» von Airbus (2025), Massstab aus Rotordurchmesser 10,69 m, Rumpflänge 10,93 m und
   Höhe 3,14 m (Nabe). q(px, py) rechnet Bildpunkte dieser Zeichnung in Meter um: x vor dem Mast, y über Boden.
   Fenster, Türen und Farben werden aus einer feinen Hülle ausgeschnitten (split), nicht aufgemalt: die Kanten bleiben auch aus der Nähe scharf. */
const q = (px, py) => [(815 - px) / 125, (484 - py) / 125];

/* ---------- Tabellen mit weichem Verlauf (monotone kubische Interpolation) ---------- */
function curve(pts) {
  const n = pts.length, X = pts.map(p => p[0]), Y = pts.map(p => p[1]), d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((Y[i + 1] - Y[i]) / (X[i + 1] - X[i]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  return x => {
    if (x <= X[0]) return Y[0]; if (x >= X[n - 1]) return Y[n - 1];
    let i = 0; while (x > X[i + 1]) i++;
    const h = X[i + 1] - X[i], t = (x - X[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * Y[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * Y[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}
const NOSE = 3.536, tOf = x => Math.sqrt(Math.max(0, NOSE - x)), byT = pts => { const f = curve(pts.map(p => [tOf(p[0]), p[1]])); return x => f(tOf(x)); };
const TAILX = -1.46;
const FUS = {
  top: byT([[NOSE, 1.265], [3.48, 1.41], [3.24, 1.62], [2.78, 1.99], [2.32, 2.345], [2.08, 2.435], [1.80, 2.475], [1.4, 2.488], [0.96, 2.47], [0.5, 2.42], [0.12, 2.33], [-0.28, 2.18], [-0.64, 2.0], [-1.0, 1.88], [-1.46, 1.79]]),
  bot: byT([[NOSE, 1.265], [3.51, 1.2], [3.44, 1.112], [3.22, 0.992], [3.0, 0.912], [2.56, 0.77], [2.04, 0.665], [1.24, 0.616], [0.28, 0.664], [-0.52, 0.848], [-1.0, 0.985], [-1.46, 1.125]]),
  hw: byT([[NOSE, 0], [3.48, 0.2], [3.3, 0.41], [3.0, 0.585], [2.6, 0.73], [2.1, 0.85], [1.6, 0.915], [1.1, 0.935], [0.6, 0.93], [0.2, 0.9], [-0.2, 0.825], [-0.6, 0.695], [-1.0, 0.53], [-1.3, 0.40], [-1.46, 0.335]]),
  ym: byT([[NOSE, 1.265], [3.0, 1.25], [2.5, 1.3], [1.5, 1.38], [0.5, 1.4], [-0.5, 1.42], [-1.46, 1.457]]),
  nu: byT([[NOSE, 2], [3.0, 2.1], [2.3, 2.35], [1.6, 2.65], [0.5, 2.6], [-0.5, 2.3], [-1.46, 2.05]]), nl: byT([[NOSE, 2], [2.6, 2.25], [1.5, 2.55], [0.3, 2.45], [-1.46, 2.05]])
};
const sgp = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
function fusPt(x, th) {                                      // th: 0 oben, 90° rechts, 180° unten
  const s = Math.sin(th), c = Math.cos(th), n = c >= 0 ? FUS.nu(x) : FUS.nl(x), ym = FUS.ym(x);
  return V(x, ym + (c >= 0 ? FUS.top(x) - ym : ym - FUS.bot(x)) * sgp(c, 2 / n), FUS.hw(x) * sgp(s, 2 / n));
}
/* Höhe der Rumpfoberseite an der Stelle x, z (ausserhalb: Höhe der grössten Breite) */
function fusTop(x, z) { const w = FUS.hw(x), n = FUS.nu(x), a = Math.min(1, Math.abs(z) / Math.max(w, 1e-4)); return FUS.ym(x) + (FUS.top(x) - FUS.ym(x)) * Math.pow(Math.max(0, 1 - Math.pow(a, n)), 1 / n); }
function fusBot(x, z) { const w = FUS.hw(x), n = FUS.nl(x), a = Math.min(1, Math.abs(z) / Math.max(w, 1e-4)); return FUS.ym(x) - (FUS.ym(x) - FUS.bot(x)) * Math.pow(Math.max(0, 1 - Math.pow(a, n)), 1 / n); }
function fusHalf(x, y) { const ym = FUS.ym(x), up = y >= ym, h = up ? FUS.top(x) - ym : ym - FUS.bot(x), n = up ? FUS.nu(x) : FUS.nl(x), a = Math.min(1, Math.abs(y - ym) / Math.max(h, 1e-4)); return FUS.hw(x) * Math.pow(Math.max(0, 1 - Math.pow(a, n)), 1 / n); }

/* ---------- Hüllen schneiden ---------- */
let vid = 0;
/* Netz über f(u, v) -> Vector3; us, vs Stützwerte; ring: v schliesst sich. Normalen aus der Fläche selbst. */
function sheet(f, us, vs, ring) {
  const e = 1e-4, G = [], tris = [], c = V(0, 0, 0);
  us.forEach(u => { const row = []; vs.forEach(v => {
    const p = f(u, v), a = f(u + e, v).sub(f(u - e, v)), b = f(u, v + e).sub(f(u, v - e)); let n = a.cross(b); if (n.lengthSq() < 1e-22) n = V(1, 0, 0);
    n.normalize(); row.push({ id: ++vid, x: p.x, y: p.y, z: p.z, nx: n.x, ny: n.y, nz: n.z });
  }); G.push(row); });
  let s = 0; const mid = G[G.length >> 1]; mid.forEach(p => c.add(V(p.x, p.y, p.z))); c.multiplyScalar(1 / mid.length); mid.forEach(p => { s += (p.x - c.x) * p.nx + (p.y - c.y) * p.ny + (p.z - c.z) * p.nz; });
  if (s < 0) G.forEach(r => r.forEach(p => { p.nx = -p.nx; p.ny = -p.ny; p.nz = -p.nz; }));
  const m = vs.length;
  for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < (ring ? m : m - 1); j++) {
    const a = G[i][j], b = G[i][(j + 1) % m], d = G[i + 1][j], k = G[i + 1][(j + 1) % m];
    if ((i + j) & 1) { tris.push([a, b, k], [a, k, d]); } else { tris.push([a, b, d], [b, k, d]); }
  }
  return tris;
}
/* Zerlegt Dreiecke entlang f = 0: [innen (f < 0), aussen, Schnittpunkte] */
function split(tris, f) {
  const val = new Map(), cut = new Map(), A = [], B = [], pts = [];
  const F = p => { let v = val.get(p.id); if (v === undefined) { v = f(p); if (Math.abs(v) < 1e-7) v = 1e-7; val.set(p.id, v); } return v; };
  const X = (p, r) => {
    const k = p.id < r.id ? p.id + '_' + r.id : r.id + '_' + p.id; let c = cut.get(k); if (c) return c;
    const a = F(p), b = F(r), t = a / (a - b), n = [lerp(p.nx, r.nx, t), lerp(p.ny, r.ny, t), lerp(p.nz, r.nz, t)], l = Math.hypot(n[0], n[1], n[2]) || 1;
    c = { id: ++vid, x: lerp(p.x, r.x, t), y: lerp(p.y, r.y, t), z: lerp(p.z, r.z, t), nx: n[0] / l, ny: n[1] / l, nz: n[2] / l }; cut.set(k, c); pts.push(c); return c;
  };
  for (const t of tris) {
    const s = t.map(p => F(p) < 0), n = s[0] + s[1] + s[2];
    if (n === 3) { A.push(t); continue; } if (n === 0) { B.push(t); continue; }
    const one = n === 1, i = s.indexOf(one), p = t[i], u = t[(i + 1) % 3], w = t[(i + 2) % 3], a = X(p, u), b = X(p, w), S1 = one ? A : B, S2 = one ? B : A;
    S1.push([p, a, b]); S2.push([a, u, w], [a, w, b]);
  }
  return [A, B, pts];
}
/* Dreiecke -> Geometrie; off verschiebt entlang der Normale, rev dreht um (Innenseite) */
function geoOf(tris, off, rev) {
  const ix = new Map(), pos = [], nor = [], idx = [], s = rev ? -1 : 1; off = off || 0;
  for (const t of tris) for (const p of rev ? [t[0], t[2], t[1]] : t) {
    let i = ix.get(p.id); if (i === undefined) { i = pos.length / 3; ix.set(p.id, i); pos.push(p.x + p.nx * off, p.y + p.ny * off, p.z + p.nz * off); nor.push(p.nx * s, p.ny * s, p.nz * s); } idx.push(i);
  }
  /* Umlaufsinn an die Normalen anpassen, sonst beleuchtet three.js die Fläche von der falschen Seite */
  let sum = 0; for (let k = 0; k < idx.length; k += 3) { const a = idx[k] * 3, b = idx[k + 1] * 3, c = idx[k + 2] * 3, ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], wx = pos[c] - pos[a], wy = pos[c + 1] - pos[a + 1], wz = pos[c + 2] - pos[a + 2]; sum += (uy * wz - uz * wy) * nor[a] + (uz * wx - ux * wz) * nor[a + 1] + (ux * wy - uy * wx) * nor[a + 2]; }
  if (sum < 0) for (let k = 0; k < idx.length; k += 3) { const q = idx[k + 1]; idx[k + 1] = idx[k + 2]; idx[k + 2] = q; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}
/* Randkanten einer Fläche */
function rimEdges(tris) { const m = new Map(); for (const t of tris) for (let i = 0; i < 3; i++) { const a = t[i], b = t[(i + 1) % 3], k = a.id < b.id ? a.id + '_' + b.id : b.id + '_' + a.id; if (m.has(k)) m.set(k, null); else m.set(k, [a, b]); } return [...m.values()].filter(e => e); }
/* Schmale Wand entlang der Ränder: gibt Türen und Fenstern Dicke. keep(p) wählt, welche Kanten */
function rimGeo(tris, t, keep) {
  const pos = [];
  rimEdges(tris).forEach(([a, b]) => { if (keep && !(keep(a) && keep(b))) return; const i = p => [p.x - p.nx * t, p.y - p.ny * t, p.z - p.nz * t], A = [a.x, a.y, a.z], B = [b.x, b.y, b.z], C = i(a), D = i(b); pos.push(...A, ...C, ...B, ...B, ...C, ...D); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); g.setIndex([...Array(pos.length / 3).keys()]); return g;
}
/* Vieleck mit gerundeten Ecken: Abstand (innen negativ). Punkte [x, y] konvex */
function poly(P, r) {
  r = r || 0; let A = 0; const n = P.length; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; }
  const Q = A < 0 ? P.slice().reverse() : P, L = Q.map((a, i) => { const b = Q[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return { nx: dy / l, ny: -dx / l, c: (dy * a[0] - dx * a[1]) / l - r }; });
  const C = L.map((l, i) => { const k = L[(i + n - 1) % n], d = k.nx * l.ny - l.nx * k.ny; return [(k.c * l.ny - l.c * k.ny) / d, (k.nx * l.c - l.nx * k.c) / d]; });
  return (x, y) => {
    let d = 1e9, ins = true;
    for (let i = 0; i < n; i++) { const a = C[i], b = C[(i + 1) % n], ex = b[0] - a[0], ey = b[1] - a[1], t = clamp(((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey), 0, 1); d = Math.min(d, Math.hypot(x - a[0] - t * ex, y - a[1] - t * ey)); if (L[i].nx * x + L[i].ny * y > L[i].c) ins = false; }
    return (ins ? -d : d) - r;
  };
}
const onSide = (f, sd) => p => p.z * sd > 0.02 ? f(p.x, p.y) : 1;
const PQ = l => l.map(p => q(p[0], p[1]));

/* ---------- Umrisse von Fenstern und Türen ---------- */
const OUT = {
  shield: poly([[3.42, 1.655], ...PQ([[493, 299], [539, 212]]), [2.36, 2.43], [2.75, 2.35], [3.3, 2.0]], 0.05),
  chin: poly(PQ([[404, 326], [421, 311], [474, 310], [482, 320], [447, 364], [410, 343]]), 0.07),
  doorF: poly(PQ([[543, 209], [470, 366], [617, 367], [617, 209]]), 0.055), doorR: poly(PQ([[617, 209], [617, 367], [697, 368], [728, 300], [728, 209]]), 0.055),
  winF1: poly(PQ([[518, 302], [552, 226], [600, 224], [602, 302]]), 0.06), winF2: poly(PQ([[488, 356], [506, 314], [602, 314], [600, 357]]), 0.06),
  winR: poly(PQ([[631, 299], [630, 225], [714, 226], [716, 270], [706, 293]]), 0.07),
  bagF: poly(PQ([[738, 264], [882, 264], [882, 363], [704, 367]]), 0.03), bagA: poly(PQ([[908, 268], [966, 268], [966, 341], [908, 353]]), 0.03),
  mask: poly([[3.9, 1.03], [1.35, 0.935], [0.98, 0.965], [0.60, 1.55], [0.60, 2.235], [2.3, 2.30], [3.9, 2.33]], 0.10)
};
const roofWin = p => p.y > 2.1 ? (Math.pow(Math.pow(Math.abs((p.x - 1.98) / 0.185), 2.6) + Math.pow(Math.abs((Math.abs(p.z) - 0.40) / 0.245), 2.6), 1 / 2.6) - 1) * 0.185 : 1;
/* Gerades Band: zwei einzelne Schnitte, damit die Kanten auch bei groben Dreiecken gerade bleiben. [Band, Rest] */
function band(tris, f, c, w) { const [a, up] = split(tris, p => f(p) - c - w), [lo, mid] = split(a, p => f(p) - c + w); return [mid, lo.concat(up)]; }
const sweepLine = p => p.y - 0.62 * (p.x + 0.25);
/* Farben: rot, dunkle Maske vorn, weisse Trennlinie. skins: [rot, weiss, grau] */
function livery(tris, add, sk) {
  const m = p => OUT.mask(p.x, p.y); let [a, b] = split(tris, p => m(p)); add(a, sk[2]);
  [a, b] = split(b, p => m(p) - 0.035); add(a, sk[1]);
  const [front, back] = split(b, p => 0.75 - p.x); [a, b] = band(back, sweepLine, 2.02, 0.055); add(a, sk[1]); add(b.concat(front), sk[0]);                       // weisses Band, das vom Rumpf über die Verkleidung nach oben läuft
}

/* ---------- Teile ---------- */
const P_FUS = part('fuselage', 'airframe'), P_WIN = part('windows', 'airframe'), P_COWL = part('cowling', 'airframe'), P_BOOM = part('tailboom', 'airframe'), P_DCOV = part('drive-cover', 'airframe');
const P_FIN = part('fin', 'airframe'), P_STAB = part('stabilizer', 'airframe'), P_DOOR = part('doors', 'airframe'), P_SLIDE = part('sliding-door', 'airframe'), P_SKID = part('skids', 'airframe');
const noPick = m => { m.raycast = function () {}; return m; };
const DOORS = {}, COWLTXT = [];
const COWL = {
  top: curve([[-1.40, 2.36], [-1.36, 2.5], [-1.28, 2.615], [-1.16, 2.70], [-0.9, 2.715], [0.60, 2.752], [0.74, 2.735], [0.84, 2.66], [0.91, 2.57], [0.97, 2.44]]),
  hw: curve([[-1.40, 0.25], [-1.30, 0.31], [-1.0, 0.37], [-0.4, 0.41], [0.3, 0.43], [0.65, 0.42], [0.85, 0.37], [0.97, 0.30]]),
  flare: curve([[-1.40, 0.02], [-1.1, 0.08], [-0.5, 0.16], [0.1, 0.12], [0.5, 0.05], [0.97, 0.03]])
};
const COWL_Y0 = 1.72;
function cowlPt(x, v) {                                       // v von 0 (links unten) über die Oberseite bis 1 (rechts unten)
  const yt = COWL.top(x), w = COWL.hw(x), s = v * 2 - 1, a = Math.abs(s), r = Math.min(0.13, w * 0.55);
  const flat = w - 0.10 - r, side = yt - r - COWL_Y0, arc = r * PI / 2, L = flat + arc + side; let d = a * L, y, z;
  if (d < flat) { y = yt - 0.012 * (d / flat) ** 2; z = d; } else if (d < flat + arc) { const k = (d - flat) / r; z = flat + r * Math.sin(k); y = yt - 0.012 - r * (1 - Math.cos(k)); } else { y = yt - r - 0.012 - (d - flat - arc); z = w - 0.10; }
  const dn = clamp((yt - y) / (yt - 1.95), 0, 1.3); if (d > flat) z += 0.10 * Math.min(1, dn) * (d < flat + arc ? (d - flat) / arc : 1);
  const yb = fusTop(x, w + 0.05); z += COWL.flare(x) * Math.exp(-Math.max(0, y - yb) / 0.10) * (d > flat + arc ? sstep(0, 0.15, d - flat - arc) : 0);          // Hohlkehle zum Rumpf
  return V(x, y, Math.sign(s) * z);
}
function inCowl(p) { if (p.x > 0.93 || p.x < -1.34) return false; const w = COWL.hw(p.x); return Math.abs(p.z) < w - 0.035; }

(function () {
  /* Rumpfhülle */
  const us = [], vs = []; for (let i = 0; i <= 170; i++) { const t = 0.012 + (tOf(TAILX) - 0.012) * i / 170; us.push(NOSE - t * t); } for (let j = 0; j < 180; j++) vs.push(j / 180 * TAU);
  let sh = sheet(fusPt, us, vs, true);
  const add = (p, t, mat, off, rev) => { if (t.length) { const m = mesh(geoOf(t, off, rev), mat); p.add(m); return m; } }, skin = MAT;
  const F = P_FUS.g, W = P_WIN.g, liv = (t, g) => livery(t, (x, m) => add(g, x, m), [MAT.red, MAT.white, MAT.grey]);
  /* Öffnung für Triebwerk und Getriebe unter der Verkleidung */
  sh = split(sh, p => p.y > 1.6 && p.x < 0.90 && p.x > -1.32 ? Math.max(Math.abs(p.z) - (COWL.hw(p.x) - 0.06), p.x - 0.86, -1.28 - p.x) : 1)[1];
  const rivets = [];
  const riv = (tris, f, step) => { const pts = split(tris, f)[2], used = []; pts.forEach(p => { if (used.every(o => (o.x - p.x) ** 2 + (o.y - p.y) ** 2 + (o.z - p.z) ** 2 > step * step)) { used.push(p); rivets.push(p); } }); };
  const window_ = (tris, f, host, glassTo, mat, band, bars, bolts) => {
    let [a, b] = split(tris, f); if (bolts) riv(a, p => f(p) + band * 0.5, 0.062);
    let [g, fr] = split(a, p => f(p) + band);
    if (bars) { const [x, y] = split(g, bars); g = y; fr = fr.concat(x); }
    add(host, fr, MAT.trimd, 0.0015); const m = add(glassTo, g, mat, -0.004); if (m) { m.renderOrder = 2; noPick(m); m.userData.keep = true; }
    host.add(mesh(rimGeo(fr, 0.022), MAT.trimd)); return b;
  };
  sh = window_(sh, p => OUT.shield(p.x, p.y), F, W, MAT.glass, 0.032, p => Math.abs(p.z) - 0.028, true);
  [1, -1].forEach(sd => { sh = window_(sh, onSide(OUT.chin, sd), F, W, MAT.glass, 0.028, null, true); });
  sh = window_(sh, roofWin, F, W, MAT.tint, 0.022);
  /* Türen: aus der Hülle geschnitten, mit eigener Dicke und eigenem Gelenk */
  [1, -1].forEach(sd => {
    const n = sd > 0 ? 'R' : 'L', a = q(540, 205), b = q(470, 366), A = V(a[0], a[1], sd * fusHalf(a[0], a[1])), B = V(b[0], b[1], sd * fusHalf(b[0], b[1]));
    const mk = (id, out, wins, host, H1) => {
      let t; [t, sh] = split(sh, onSide(out, sd)); [, t] = split(t, p => -out(p.x, p.y) - 0.004); // schmaler Spalt
      const g = new T.Group(), body = t; let r = t; wins.forEach(w => { r = window_(r, onSide(w[0], sd), g, g, MAT.glass, 0.02, w[1]); });
      liv(r, g); add(g, r, MAT.inner, -0.028, true); g.add(mesh(rimGeo(r, 0.028), MAT.trimd));
      H1.g.add(H1.pivot); H1.add(g); host.add(H1.g); H1.out = g; DOORS[id] = H1; return body;
    };
    const hf = hinge(A, B, V(-1, 0, 0)), sash = sd > 0 ? null : null;
    mk('F' + n, OUT.doorF, [[OUT.winF1, p => Math.min(Math.abs(p.y - 1.74) - 0.011, p.y < 1.74 ? Math.abs(p.x - 2.02) - 0.011 : 1)], [OUT.winF2, null]], P_DOOR.g, hf);
    if (sd > 0) { const c = q(727, 209), d = q(700, 366), hr = hinge(V(c[0], c[1], fusHalf(c[0], c[1])), V(d[0], d[1], fusHalf(d[0], d[1])), V(1, 0, 0)); mk('R' + n, OUT.doorR, [[OUT.winR, null]], P_DOOR.g, hr); }
    else mk('R' + n, OUT.doorR, [[OUT.winR, null]], P_SLIDE.g, { g: new T.Group(), pivot: new T.Group(), add(o) { this.pivot.add(o); } });
  });
  /* Rahmen der Türöffnungen */
  F.add(mesh(rimGeo(sh, 0.04, p => p.x > 0.68 && p.x < 2.9 && p.y > 0.9 && p.y < 2.25 && Math.abs(p.z) > 0.4), MAT.trimd));
  /* Gepäckklappen und Blechstösse als Fugen */
  const seams = [onSide(OUT.bagF, 1), onSide(OUT.bagF, -1), onSide(OUT.bagA, 1), onSide(OUT.bagA, -1), p => p.y > 0.9 && p.x < 1 ? 1 : (p.y < 1.2 ? Math.abs(p.x - 1.9) + 0.0001 : 1), p => Math.abs(p.x + 1.38) + 0.0001, p => p.x > 0.7 && p.x < 0.79 && p.y > 0.72 ? Math.abs(p.x - 0.745) + 0.0001 : 1];
  seams.forEach(f => { let s; [s, sh] = split(sh, p => Math.abs(f(p)) - 0.0035); add(F, s, MAT.seam); });
  add(F, sh, MAT.inner, -0.03, true); liv(sh, F);
  /* Nieten um die Scheiben */
  const rg = new T.SphereGeometry(0.0062, 6, 4), im = new T.InstancedMesh(rg, MAT.steel, rivets.length), mm = new T.Matrix4(); rivets.forEach((p, i) => im.setMatrixAt(i, mm.makeTranslation(p.x + p.nx * 0.001, p.y + p.ny * 0.001, p.z + p.nz * 0.001))); noPick(im); F.add(im);
  /* Griffe, Scharniere, Schiebeschiene */
  [1, -1].forEach(sd => {
    const S = (px, py, l, h, mat, d) => { const [x, y] = q(px, py), z = fusHalf(x, y); const b = box(l, h, d || 0.02, mat, x, y, sd * (z + 0.006)); b.rotation.x = -sd * Math.atan2(fusHalf(x, y - 0.04) - fusHalf(x, y + 0.04), 0.08) * -1; F.add(b); return b; };
    S(752, 249, 0.17, 0.05, MAT.trimd, 0.03); S(846, 249, 0.17, 0.05, MAT.trimd, 0.03); S(900, 309, 0.08, 0.15, MAT.trimd, 0.015); S(790, 352, 0.10, 0.025, MAT.steel, 0.012); S(938, 341, 0.06, 0.022, MAT.steel, 0.012);
    const rail = []; for (let i = 0; i <= 14; i++) { const x = lerp(0.62, -0.42, i / 14), y = 1.865; rail.push(V(x, y, sd * (fusHalf(x, y) + 0.012))); } if (sd < 0) F.add(mesh(sweep(rail, 0.013, 6), MAT.alu));
  });
  const hnd = (d, px, py, sd) => { const [x, y] = q(px, py), h = box(0.13, 0.028, 0.03, MAT.black, x, y, sd * (fusHalf(x, y) + 0.018)); if (d.inv) h.applyMatrix4(d.inv); d.pivot.add(h); };
  hnd(DOORS.FR, 598, 311, 1); hnd(DOORS.FL, 598, 311, -1); hnd(DOORS.RL, 640, 312, -1); hnd(DOORS.RR, 640, 312, 1);
  /* Bugstaurohr, Wischer, Seilkappmesser, Lufteinlass auf der Nase, Antennen, Lande- und Rollscheinwerfer unten */
  F.add(rod(V(3.40, 1.13, 0.16), V(3.62, 1.10, 0.16), 0.011, MAT.steel, 10)); F.add(rod(V(3.38, 1.16, 0.16), V(3.42, 1.125, 0.16), 0.016, MAT.dark));
  const blade3 = (pts, z, mat) => { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: 0.014, bevelEnabled: false }); g.translate(0, 0, z - 0.007); return mesh(g, mat); };
  F.add(blade3([[2.24, 2.40], [2.38, 2.51], [2.58, 2.74], [2.605, 2.735], [2.47, 2.49], [2.43, 2.40], [2.40, 2.32], [2.08, 2.42], [2.08, 2.45]], 0, MAT.red)); F.add(blade3([[2.46, 0.80], [2.55, 0.66], [2.76, 0.36], [2.735, 0.35], [2.49, 0.57], [2.33, 0.70], [2.25, 0.74]], 0, MAT.red));
  [1, -1].forEach(sd => { const pt = [[3.19, 0.20], [3.02, 0.25], [2.78, 0.30], [2.6, 0.32]].map(p => V(p[0], fusTop(p[0], p[1]) + 0.022, sd * p[1])); F.add(mesh(sweep(pt, 0.007, 5), MAT.black)); F.add(rod(V(3.17, fusTop(3.17, 0.2) - 0.01, sd * 0.2), V(3.18, fusTop(3.17, 0.2) + 0.035, sd * 0.2), 0.016, MAT.black)); const w = [[2.98, 0.13], [2.79, 0.29], [2.58, 0.45]].map(p => V(p[0], fusTop(p[0], p[1]) + 0.012, sd * p[1])); F.add(mesh(sweep(w, 0.006, 4), MAT.rubber)); });
  for (let i = 0; i < 5; i++) { const x = 3.33 - i * 0.022; F.add(box(0.008, 0.006, 0.16, MAT.seam, x, fusTop(x, 0) + 0.001, 0)); }
  F.add(rod(V(1.32, 2.48, 0.0), V(1.12, 2.93, 0.0), 0.0035, MAT.black, 6, 0.002)); F.add(rod(V(1.33, 2.47, 0), V(1.32, 2.53, 0), 0.028, MAT.white, 12, 0.012));
  F.add(rod(V(0.35, 0.67, -0.1), V(0.10, 0.44, -0.1), 0.010, MAT.white, 8, 0.004)); F.add(box(0.13, 0.03, 0.09, MAT.white, 0.75, 0.625, 0.12));
  F.add(rod(V(1.95, 2.49, 0), V(1.95, 2.515, 0), 0.055, MAT.black, 20));

  /* ---------- Triebwerk- und Getriebeverkleidung ---------- */
  const cu = [], cv2 = []; for (let i = 0; i <= 120; i++) cu.push(lerp(-1.395, 0.968, i / 120)); for (let j = 0; j <= 130; j++) cv2.push(j / 130);
  let cw = sheet(cowlPt, cu, cv2, false); cw = split(cw, p => p.x > TAILX ? fusTop(p.x, p.z) - 0.012 - p.y : 1)[0];
  const C = P_COWL.g; let s;
  const intake = p => p.z === 0 ? 1 : poly([[0.60, 2.70], [0.60, 2.545], [0.86, 2.555], [0.80, 2.64], [0.74, 2.70]], 0.03)(p.x, p.y); [s, cw] = split(cw, p => Math.abs(p.z) > 0.12 ? intake(p) : 1);
  add(C, s, MAT.cgrille, -0.05); C.add(mesh(rimGeo(s, 0.05), MAT.cseam));
  /* Öffnung um den Rotormast, dahinter das Gitter des Triebwerkeinlaufs */
  const mast = p => p.y > 2.6 ? Math.hypot(p.x / 0.26, p.z / 0.21) * 0.21 - 0.21 : 1, grid = p => p.y > 2.6 ? Math.max(Math.abs(p.x + 0.72) - 0.36, Math.abs(p.z) - 0.19) : 1;
  [, cw] = split(cw, mast); [s, cw] = split(cw, grid); add(C, s, MAT.cgrille, -0.035); C.add(mesh(rimGeo(s, 0.035), MAT.cseam));
  C.add(mesh(rimGeo(cw, 0.03, p => Math.hypot(p.x, p.z) < 0.28), MAT.cseam));
  for (let i = 0; i <= 18; i++) C.add(box(0.006, 0.01, 0.38, MAT.dark, -0.37 - i * 0.039, 2.70, 0)); for (let i = 0; i <= 9; i++) C.add(box(0.72, 0.01, 0.006, MAT.dark, -0.72, 2.70, -0.19 + i * 0.0422));
  /* Auslass hinten: Loch für das Abgasrohr */
  [, cw] = split(cw, p => p.x < -0.95 ? Math.hypot(p.y - 2.335, p.z) - 0.232 : 1);
  [p => Math.abs(p.x - 0.70), p => Math.abs(p.x + 0.26), p => p.y < 2.62 && p.x < -0.26 ? Math.abs(p.y - 2.10) : 1].forEach(f => { [s, cw] = split(cw, p => f(p) - 0.0035); add(C, s, MAT.cseam); });
  [s, cw] = band(cw, sweepLine, 2.02, 0.055); add(C, s, MAT.cwhite); [s, cw] = band(cw, sweepLine, 2.125, 0.016); add(C, s, MAT.cwhite);
  add(C, cw, MAT.cred);
  /* Kennzeichen und Typ */
  const sign = (txt, w, h, col, font) => new T.MeshStandardMaterial({ map: canvasTex(1024, Math.round(1024 * h / w), (g, W, HH) => { g.clearRect(0, 0, W, HH); g.fillStyle = col; g.font = font || ('italic 700 ' + (HH * 0.86 | 0) + 'px "Barlow Condensed","Arial Narrow",Arial,sans-serif'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, HH * 0.54, W * 0.98); }), transparent: true, roughness: 0.35, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false, side: T.DoubleSide });
  /* Aufkleber auf eine Fläche: z = f(x, y) */
  const decal = (txt, x0, x1, y0, y1, f, sd, col, mat) => { const nx = 40, ny = 8, pos = [], uv = [], idx = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / ny, x = lerp(x0, x1, u), y = lerp(y0, y1, v); pos.push(x, y, sd * (f(x, y) + 0.004)); uv.push(sd > 0 ? 1 - u : u, v); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; if (sd > 0) idx.push(a, d, b, a, c, d); else idx.push(a, b, d, a, d, c); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = mesh(g, mat || sign(txt, Math.abs(x1 - x0), y1 - y0, col)); m.renderOrder = 1; m.userData.keep = true; return noPick(m); };
  P_FUS.decal = decal;
  const cz = (x, y) => { let a = 0.6, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (cowlPt(x, m).y > y) a = m; else b = m; } return Math.abs(cowlPt(x, a).z); };
  [1, -1].forEach(sd => { const d = decal('H125', -0.02, -0.80, 2.42, 2.62, cz, sd, '#f4f6f7'); COWLTXT.push(d.material); C.add(d); });
})();
