// Das Flugzeug: de Havilland Canada DHC-6 Twin Otter, nach der Dreiseitenansicht des NASA-Forschungsflugzeugs gebaut (Rumpf, Flügel mit
// Doppelspaltklappen über die ganze Spannweite, Höhenflosse mit Höhenruder, Seitenflosse, Triebwerke, Streben, festes Fahrwerk).
// Klappen, Höhenruder, Propeller und das Eis an der Flosse folgen der Rechnung. Masse in Metern: X ab Nase, h über Boden, z rechts +.
const CGX = 5.5, CGH = 2.0, PW = (X, h, z) => V(CGX - X, h - CGH, z || 0);
const PAL = { white: '#f4f6f8', navy: '#17376b', org: '#e8590c', grey: '#aeb8c4', dark: '#23282f', boot: '#1b1d21' };
const OM = {
  white: mStd(PAL.white, { roughness: 0.34, metalness: 0.08, envMapIntensity: 0.7 }), navy: mStd(PAL.navy, { roughness: 0.32, metalness: 0.1 }), org: mStd(PAL.org, { roughness: 0.4 }), grey: mStd(PAL.grey, { roughness: 0.45, metalness: 0.25 }), dark: mStd(PAL.dark, { roughness: 0.55 }),
  boot: mStd(PAL.boot, { roughness: 0.75, metalness: 0 }), metal: mStd('#c3cbd5', { metalness: 0.85, roughness: 0.26 }), tyre: mStd('#191a1c', { roughness: 0.9, metalness: 0 }), glass: mStd('#0e1822', { roughness: 0.08, metalness: 0.35, envMapIntensity: 1.6 }),
  ice: new T.MeshPhysicalMaterial({ color: lin('#e6f4ff'), roughness: 0.32, metalness: 0, transmission: 0, clearcoat: 0.7, clearcoatRoughness: 0.25, emissive: lin('#9fd0f5'), emissiveIntensity: 0.12 }), flap: mStd('#dfe5ec', { roughness: 0.4, metalness: 0.15 }),
};

/* ---------- Bauhilfen ---------- */
// Glatte Normalen mit Kanten: Flächen, die flacher als «deg» zusammenstossen, werden weich verbunden
function crease(g, deg) {
  g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, n = p.count, F = [], map = new Map(), a = V(0, 0, 0), b = V(0, 0, 0), c = V(0, 0, 0), key = i => Math.round(p.getX(i) * 2e3) + '|' + Math.round(p.getY(i) * 2e3) + '|' + Math.round(p.getZ(i) * 2e3), K = [];
  for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); const f = b.clone().cross(c); f.u = f.clone().normalize(); F.push(f); for (let k = 0; k < 3; k++) { const q = key(i + k); K.push(q); if (!map.has(q)) map.set(q, []); map.get(q).push(i / 3); } }
  const lim = Math.cos((deg || 38) * DEG), N = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const f = F[(i / 3) | 0]; a.set(0, 0, 0); for (const j of map.get(K[i])) if (F[j].u.dot(f.u) > lim) a.add(F[j]); a.normalize(); N[i * 3] = a.x; N[i * 3 + 1] = a.y; N[i * 3 + 2] = a.z; }
  g.setAttribute('normal', new T.BufferAttribute(N, 3)); return g;
}
// Körper aus Ringen gleicher Punktzahl, Enden geschlossen; die Umlaufrichtung wird über das Volumen gerichtet
function loft(R, o) {
  o = o || {}; const n = R[0].length, P = [], I = []; R.forEach(r => r.forEach(p => P.push(p.x, p.y, p.z)));
  for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < n; i++) { const i2 = (i + 1) % n, a = j * n + i, b = j * n + i2, c = a + n, d = b + n; I.push(a, b, c, b, d, c); }
  const cap = (j, f) => { const c = V(0, 0, 0); R[j].forEach(p => c.add(p)); c.multiplyScalar(1 / n); const k = P.length / 3; P.push(c.x, c.y, c.z); for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; if (f) I.push(k, b, a); else I.push(k, a, b); } };
  if (!o.open) { cap(0, true); cap(R.length - 1, false); } let vol = 0; for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3]; vol += P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) - P[a + 1] * (P[b] * P[c + 2] - P[b + 2] * P[c]) + P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c]); }
  if (vol < 0) for (let i = 0; i < I.length; i += 3) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); return crease(g, o.deg);
}
// Profil: Dicke t, Wölbung m (negativ = umgekehrt gewölbt wie am Höhenleitwerk), u von der Nase 0 bis hinten 1; liefert [oben, unten]
const thick = (u, t) => 5 * t * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u ** 3 - 0.1036 * u ** 4), camb = (u, m) => u < 0.4 ? m / 0.16 * (0.8 * u - u * u) : m / 0.36 * (0.2 + 0.8 * u - u * u);
// Ausschnitt u0 … u1 als geschlossener Ring in Tiefen; nose = runde Nase am vorderen Schnitt (Klappe, Ruder)
function foilRing(t, m, u0, u1, nose) {
  const N = 16, up = [], dn = [], f = i => u0 + (u1 - u0) * (u0 ? i / N : (i / N) ** 2); for (let i = 0; i <= N; i++) { const u = f(i), h = thick(u, t), c = camb(u, m); up.push([u, c + h]); dn.push([u, c - h]); }
  const r = [...up]; for (let i = N; i >= 0; i--) if (i || u0) r.push(dn[i]);
  if (nose) { const h = thick(u0, t), c = camb(u0, m); for (let i = 1; i < 6; i++) { const a = -Math.PI / 2 - Math.PI * i / 6; r.push([u0 + Math.cos(a) * h * 0.95, c + Math.sin(a) * h]); } }
  return r;
}
// Ring in Tiefen als Flügelstück von z0 bis z1: Nase bei X0, Tiefe c, Höhe h; tip = abgerundetes Ende
function slab(ring, X0, c, h, z0, z1, tip) {
  const at = (z, k, kc) => ring.map(([u, y]) => PW(X0 + (kc + (u - kc) * k) * c, h + y * c * k, z)), R = [at(z0, 1, 0.4)]; const s = Math.sign(z1 - z0);
  if (tip) { R.push(at(z1 - s * 0.28, 1, 0.4)); for (const [d, k] of [[0.17, 0.985], [0.09, 0.94], [0.03, 0.86], [0, 0.72]]) R.push(at(z1 - s * d, k, 0.45)); } else R.push(at(z1, 1, 0.4)); return loft(R, { deg: 32 });
}
const tubeAt = (pts, r, n) => new T.TubeGeometry(new T.CatmullRomCurve3(pts), n || 20, r, 10);
const bar = (a, b, r, k) => { const d = b.clone().sub(a), g = new T.CylinderGeometry(r, r, d.length(), 14); if (k) g.scale(k, 1, 1); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); return g; };

/* ---------- Rumpf: Querschnitte [X, unten, oben, halbe Breite, Ecken] und Bemalung ---------- */
const FS = [[0, 1.42, 1.5, 0.04, 2], [0.05, 1.25, 1.65, 0.2, 2], [0.22, 1.04, 1.79, 0.35, 2.1], [0.6, 0.9, 1.9, 0.5, 2.3], [1.2, 0.78, 2.02, 0.65, 2.6], [1.9, 0.7, 2.12, 0.77, 2.9], [2.27, 0.69, 2.18, 0.81, 3], [2.5, 0.68, 2.38, 0.83, 3], [2.76, 0.68, 2.57, 0.85, 3.1], [3.05, 0.68, 2.66, 0.87, 3.4], [3.6, 0.68, 2.7, 0.875, 3.8], [7, 0.68, 2.66, 0.875, 3.8], [8.6, 0.72, 2.58, 0.86, 3.6], [10, 0.92, 2.5, 0.74, 3.2], [11.4, 1.2, 2.43, 0.54, 2.8], [12.6, 1.46, 2.4, 0.36, 2.5], [13.7, 1.69, 2.38, 0.22, 2.3], [14.45, 1.82, 2.3, 0.09, 2]];
const secAt = X => { let i = 0; while (i < FS.length - 2 && X > FS[i + 1][0]) i++; const a = FS[i], b = FS[i + 1], u = clamp((X - a[0]) / (b[0] - a[0]), 0, 1), m = j => { const p = FS[Math.max(0, i - 1)], n = FS[Math.min(FS.length - 1, i + 2)], h = b[0] - a[0], s0 = i ? ((a[j] - p[j]) / (a[0] - p[0]) + (b[j] - a[j]) / h) / 2 : (b[j] - a[j]) / h, s1 = i < FS.length - 2 ? ((n[j] - b[j]) / (n[0] - b[0]) + (b[j] - a[j]) / h) / 2 : (b[j] - a[j]) / h, u2 = u * u, u3 = u2 * u; return i < 2 ? lerp(a[j], b[j], u) : (2 * u3 - 3 * u2 + 1) * a[j] + (u3 - 2 * u2 + u) * h * s0 + (3 * u2 - 2 * u3) * b[j] + (u3 - u2) * h * s1; }; return [m(1), m(2), m(3), m(4)]; };
const FTEX = (() => {
  const W = phoneTex() ? 2048 : 4096, H = W / 4, K = canvasTex(W, H), R = canvasTex(W, H), g = K.g, r = R.g, k = W / 14.6, hh = H / 2 / 2.3, X = x => x * k; g.fillStyle = PAL.white; g.fillRect(0, 0, W, H); r.fillStyle = '#5a5a5a'; r.fillRect(0, 0, W, H);
  for (const L of [0, 1]) {
    const o = L * H / 2, Y = h => o + (2.8 - h) * hh, path = (q, P) => { q.beginPath(); P.forEach((p, i) => i ? q.lineTo(X(p[0]), Y(p[1])) : q.moveTo(X(p[0]), Y(p[1]))); q.closePath(); }, rr = (q, x0, x1, h0, h1, rad) => { q.beginPath(); const a = X(x0), b = Y(h1), w = X(x1) - a, h = Y(h0) - b, c = rad * k; q.moveTo(a + c, b); q.arcTo(a + w, b, a + w, b + h, c); q.arcTo(a + w, b + h, a, b + h, c); q.arcTo(a, b + h, a, b, c); q.arcTo(a, b, a + w, b, c); q.closePath(); };
    g.save(); g.beginPath(); g.rect(0, o, W, H / 2); g.clip(); r.save(); r.beginPath(); r.rect(0, o, W, H / 2); r.clip();
    // Bauch dunkelblau, darüber ein oranger Streifen, hinten zur Flosse hochgezogen
    const sw = [[-1, 1.34], [6.5, 1.34], [9, 1.42], [11.5, 1.75], [13.2, 2.25], [15, 3.1]], band = (d0, d1, c) => { g.fillStyle = c; path(g, sw.map(p => [p[0], p[1] + d0]).concat(sw.slice().reverse().map(p => [p[0], p[1] + d1]))); g.fill(); };
    band(-4, 0, PAL.navy); g.fillStyle = PAL.white; g.fillRect(0, Y(0.6), W, H); band(0.045, 0.11, PAL.org);
    // Fugen, Türen
    g.strokeStyle = 'rgba(40,55,75,.32)'; g.lineWidth = W / 2048 * 1.3; for (const x of [1.2, 2.25, 3.55, 5, 6.9, 8.7, 10.4, 12]) { g.beginPath(); g.moveTo(X(x), o); g.lineTo(X(x), o + H / 2); g.stroke(); }
    g.strokeStyle = 'rgba(25,35,50,.6)'; g.lineWidth = W / 2048 * 1.8; rr(g, 2.86, 3.5, 1.0, 2.5, 0.08); g.stroke(); if (L) { rr(g, 7.1, 7.86, 0.86, 2.38, 0.09); g.stroke(); } else { rr(g, 6.9, 8.36, 0.9, 2.36, 0.09); g.stroke(); g.beginPath(); g.moveTo(X(7.62), Y(0.9)); g.lineTo(X(7.62), Y(2.36)); g.stroke(); } rr(g, 0.42, 1.12, 1.12, 1.8, 0.07); g.stroke();
    // Scheiben: Frontscheibe, Seitenscheiben, Kabinenfenster
    const pane = f => { f(g); g.fillStyle = '#0d1721'; g.fill(); g.strokeStyle = 'rgba(90,100,112,.9)'; g.lineWidth = W / 2048 * 2.2; g.stroke(); f(r); r.fillStyle = '#121212'; r.fill(); };
    pane(q => path(q, [[2.27, 2.17], [2.33, 2.9], [2.74, 2.9], [2.72, 2.09], [2.5, 2.08]])); pane(q => path(q, [[2.82, 2.06], [2.84, 2.46], [3.36, 2.5], [3.44, 2.02], [3.1, 1.94]]));
    for (let i = 0; i < 6; i++) { const x = 3.98 + i * 0.76; pane(q => rr(q, x, x + 0.4, 1.78, 2.24, 0.1)); } g.restore(); r.restore();
  }
  K.t.encoding = T.sRGBEncoding; K.t.anisotropy = R.t.anisotropy = 8; return { map: K.t, rough: R.t };
})();
function phoneTex() { return matchMedia('(pointer: coarse)').matches; }
const FUS = (() => {
  const XS = []; for (let x = 0; x < 0.6; x += 0.05) XS.push(x * x / 0.6); for (let x = 0.6; x < 3.6; x += 0.09) XS.push(x); for (let x = 3.6; x < 14.45; x += 0.35) XS.push(x); XS.push(14.45); const N = 56, P = [], U = [], I = [];
  XS.forEach(X => { const [b, t, w, n] = secAt(X); for (let k = 0; k <= N + 1; k++) { const i = k > N / 2 ? k - 1 : k, a = -Math.PI / 2 + i / N * TAU, c = Math.cos(a), s = Math.sin(a), y = (b + t) / 2 + Math.sign(s) * Math.abs(s) ** (2 / n) * (t - b) / 2, z = Math.sign(c) * Math.abs(c) ** (2 / n) * w, p = PW(X, y, z), R = k <= N / 2 ? 1 : 0; P.push(p.x, p.y, p.z); U.push(X / 14.6, 1 - (R * 0.5 + (2.8 - y) / 2.3 / 2)); } });
  const m = N + 2; for (let j = 0; j < XS.length - 1; j++) for (let i = 0; i <= N; i++) { if (i === N / 2) continue; const a = j * m + i, b = a + 1, c = a + m, d = c + 1; I.push(a, b, c, b, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const q = g.attributes.normal;
  for (let j = 0; j < XS.length; j++) { for (const [a, b] of [[j * m, j * m + N + 1], [j * m + N / 2, j * m + N / 2 + 1]]) for (const k of ['X', 'Y', 'Z']) { const v = q['get' + k](a) + q['get' + k](b); q['set' + k](a, v); q['set' + k](b, v); } } g.normalizeNormals();
  // Ringe laufen von unten über rechts: Normale aussen prüfen
  const p0 = PW(5, 1.7, 0), i0 = (XS.findIndex(x => x > 5)) * m + N / 4; if (q.getZ(i0) * (P[i0 * 3 + 2] - p0.z) < 0) { for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } g.setIndex(I); for (let i = 0; i < q.count * 3; i++) q.array[i] *= -1; } return g;
})();
const FUSM = new T.MeshStandardMaterial({ map: FTEX.map, roughnessMap: FTEX.rough, roughness: 1, metalness: 0.08, envMapIntensity: 0.8 });

/* ---------- Masse von Flügel und Leitwerk ---------- */
const WG = { X: 5.08, c: 1.98, h: 2.72, t: 0.155, m: 0.032, z0: 0, z1: 9.9, dih: 1.7 }, TL = { X: 12.5, c: 1.45, h: 2.78, t: 0.125, m: -0.018, z1: 3.15, uh: 0.6 };
const NZ = 2.82, NH = 2.42;                               // Triebwerksachse
// Eis an der Flossennase: Dicke der Schicht (in Tiefen) längs der Nase, s von −1 (Unterseite) bis +1 (Oberseite)
const iceTh = (k, s) => k === 'inter' ? 0.004 + 0.007 * (1 - s * s) : k === 'boot' ? 0.006 + 0.016 * (1 - s * s) + 0.016 * Math.exp(-(((Math.abs(s) - 0.55) / 0.17) ** 2)) : k === 'horn' ? 0.008 + 0.012 * (1 - s * s) + 0.062 * Math.exp(-(((Math.abs(s) - 0.5) / 0.15) ** 2)) : 0;
// Punkt auf der Nase des Leitwerkprofils: s → [u, y] und Normale nach aussen
const noseAt = s => { const u = 0.075 * s * s + 0.0001, h = thick(u, TL.t), c = camb(u, TL.m), sg = s < 0 ? -1 : 1, d = 0.002, u2 = u + d, h2 = thick(u2, TL.t), nx = -(h2 - h) * 1, ny = d, l = Math.hypot(nx, ny); return { p: [u, c + sg * h], n: [nx / l, sg * ny / l] }; };
function iceRing(k, rough) { const out = [], inn = [], N = 26; for (let i = 0; i <= N; i++) { const s = -1 + 2 * i / N, q = noseAt(s), e = Math.min(1, (1 - Math.abs(s)) * 7), d = iceTh(k, s) * e * (1 + (rough ? rough(i) : 0)), f = k === 'horn' ? 0.75 : 0.25, nx = q.n[0] - f * Math.min(1, e) * (Math.abs(q.n[1])), l = Math.hypot(nx, q.n[1]); out.push([q.p[0] + nx / l * d, q.p[1] + q.n[1] / l * d]); if (i % 2 === 0) inn.push([q.p[0] + 0.006, q.p[1] * 0.96]); } return out.concat(inn.reverse()); }
const jit = (() => { let sd = 4711; return () => (sd = (sd * 16807) % 2147483647) / 2147483647 - 0.5; })();

/* ---------- Geometrie einmal bauen, jedes Flugzeug teilt sie ---------- */
const G = (() => {
  const o = { st: [], flapIn: [], flapOut: [], vaneIn: [], vaneOut: [], elev: [], ice: { inter: [], boot: [], horn: [] }, wice: [] }, add = (m, g) => o.st.push([m, g]);
  const wf = foilRing(WG.t, WG.m, 0, 0.7), vane = foilRing(WG.t * 0.86, WG.m, 0.705, 0.8, true), fl = foilRing(WG.t * 0.92, WG.m, 0.79, 1, true), tf = foilRing(TL.t, TL.m, 0, TL.uh), te = foilRing(TL.t * 0.97, TL.m, TL.uh + 0.035, 1, true);
  const bootR = (t, m, um) => { const r = []; for (let i = -14; i <= 14; i++) { const s = i / 14, u = um * s * s + 1e-5, h = thick(u, t) * 1.0 + 0.0022; r.push([u - 0.002 * (1 - Math.abs(s)), camb(u, m) + (s < 0 ? -h : h)]); } for (let i = 13; i >= -13; i--) { const s = i / 14 * 0.98, u = um * s * s + 0.003, h = thick(u, t) * 0.9; r.push([u, camb(u, m) + (s < 0 ? -h : h)]); } return r; };
  const dih = (g, s) => { g.translate(0, -(WG.h - CGH), 0); g.rotateX(-s * WG.dih * DEG); g.translate(0, WG.h - CGH, 0); return g; };
  for (const s of [-1, 1]) {
    add('white', dih(slab(wf, WG.X, WG.c, WG.h, 0, s * WG.z1, true), s)); const cs = 0.985, w2 = (r, a, b, t) => dih(slab(r, WG.X, WG.c * cs, WG.h, s * a, s * b, t), s);
    o.vaneIn.push(w2(vane, 0.92, 5.7)); o.flapIn.push(w2(fl, 0.92, 5.7)); o.vaneOut.push(w2(vane, 5.76, 9.5)); o.flapOut.push(w2(fl, 5.76, 9.5));
    add('boot', dih(slab(bootR(WG.t, WG.m, 0.06), WG.X, WG.c, WG.h, s * 3.3, s * 9.55), s)); add('boot', dih(slab(bootR(WG.t, WG.m, 0.06), WG.X, WG.c, WG.h, s * 0.95, s * 2.35), s));
    // Klappenhalter unter dem Flügel
    for (const z of [1.9, 4.2, 6.6, 8.6]) add('grey', dih(loft([[0.5, 0.05, 0.02], [0.62, 0.1, 0.035], [0.8, 0.12, 0.035], [0.95, 0.03, 0.012]].map(([u, d, w]) => { const y0 = WG.h - 0.03 - thick(Math.min(u, 0.7), WG.t) * WG.c + 0.05; return [[-w, 0], [w, 0], [w, -d], [0, -d - 0.03], [-w, -d]].map(([a, b]) => PW(WG.X + u * WG.c, y0 + b, s * z + a)); })), s));
    add('white', slab(tf, TL.X, TL.c, TL.h, 0, s * TL.z1, true)); o.elev.push(slab(te, TL.X, TL.c, TL.h, s * 0.1, s * (TL.z1 - 0.06), true)); add('boot', slab(bootR(TL.t, TL.m, 0.075), TL.X, TL.c, TL.h, s * 0.16, s * 3.0));
    for (const k of ['inter', 'boot', 'horn']) { const R = [], n = k === 'inter' ? 30 : 46; let ph = 0; for (let j = 0; j <= n; j++) { const z = 0.17 + (2.98 - 0.17) * j / n, big = 1 + jit() * (k === 'inter' ? 0.9 : 0.34); ph += 0.7; R.push(iceRing(k, i => (j === 0 || j === n ? -0.6 : big - 1 + jit() * 0.22 + 0.1 * Math.sin(i * 1.3 + ph)))
      .map(([u, y]) => PW(TL.X + u * TL.c, TL.h + y * TL.c, s * z))); } o.ice[k].push(loft(R, { deg: 24 })); }
    // Eis am Flügel (nur für den Vergleich mit dem Flügel-Abriss)
    { const R = [], n = 60, rg = [[0.05, 1], [0.028, 1.02], [0.012, 1.05], [0.002, 1.06], [0.002, 1.06], [0.012, 1.05], [0.028, 1.02], [0.05, 1]]; for (let j = 0; j <= n; j++) { const z = 3.32 + 6.2 * j / n, e = 1 + jit() * 0.6; R.push(rg.map(([u, q], i) => { const h = thick(u, WG.t) * WG.c * q + 0.008 * e, sg = i < 4 ? 1 : -1; return PW(WG.X + u * WG.c - 0.03 * e * (1 - u / 0.05), WG.h + camb(u, WG.m) * WG.c + sg * h, s * z); })); } o.wice.push(dih(loft(R, { deg: 24 }), s)); }
    // Triebwerk: Gondel, Lufteinlauf, Auspuff
    const ell = (X, h, a, b, k) => [...Array(24)].map((_, i) => { const t = i / 24 * TAU, c = Math.cos(t), q = Math.sin(t); return PW(X, h + Math.sign(q) * Math.abs(q) ** (2 / (k || 2.4)) * b, s * NZ + Math.sign(c) * Math.abs(c) ** (2 / (k || 2.4)) * a); });
    add('white', loft([[3.72, NH, 0.2, 0.2], [3.8, NH, 0.27, 0.28], [4.1, NH, 0.325, 0.35], [4.7, NH + 0.02, 0.34, 0.38], [5.4, NH + 0.08, 0.335, 0.38], [6.2, NH + 0.14, 0.3, 0.33], [6.8, NH + 0.17, 0.2, 0.22], [7.05, NH + 0.18, 0.06, 0.08]].map(r => ell(...r)))); add('navy', loft([[3.86, NH - 0.3, 0.17, 0.09], [4.1, NH - 0.33, 0.2, 0.12], [4.8, NH - 0.32, 0.2, 0.13], [5.7, NH - 0.24, 0.13, 0.09]].map(r => ell(...r)))); add('dark', loft([[3.852, NH - 0.3, 0.14, 0.066], [3.87, NH - 0.3, 0.14, 0.066]].map(r => ell(...r))));
    for (const q of [-1, 1]) { const a = PW(4.18, NH + 0.06, s * NZ + q * 0.29), b = PW(4.24, NH + 0.05, s * NZ + q * 0.43), c = PW(4.46, NH + 0.04, s * NZ + q * 0.5); add('metal', tubeAt([a, b, c], 0.075)); }
    // Strebe, Fahrwerk
    add('white', bar(PW(5.95, 1.12, s * 0.84), PW(5.85, 2.62, s * 2.56), 0.045, 2.6)); add('white', bar(PW(6.12, 0.98, s * 0.7), PW(6.12, 0.46, s * 1.68), 0.07, 1.9)); add('metal', bar(PW(6.12, 0.4, s * 1.6), PW(6.12, 0.4, s * 2.08), 0.045));
    { const w = new T.TorusGeometry(0.27, 0.13, 14, 36); w.scale(1, 1, 1.15); const p = PW(6.12, 0.4, s * 1.9); w.translate(p.x, p.y, p.z); add('tyre', w); const d = new T.CylinderGeometry(0.17, 0.17, 0.2, 24); d.rotateX(Math.PI / 2); d.translate(p.x, p.y, p.z); add('metal', d); }
  }
  add('navy', loft([[4.75, 0.06], [5.1, 0.16], [6.2, 0.2], [7.3, 0.08]].map(([X, w]) => [...Array(16)].map((_, i) => { const a = i / 16 * TAU; return PW(X, 0.78 + Math.sin(a) * w * 0.9, Math.cos(a) * (0.55 + w * 1.6)); }))));   // Fahrwerkswanne
  { const w = new T.TorusGeometry(0.22, 0.1, 14, 32), p = PW(1.75, 0.33, 0); w.translate(p.x, p.y, p.z); add('tyre', w); const d = new T.CylinderGeometry(0.14, 0.14, 0.14, 20); d.rotateX(Math.PI / 2); d.translate(p.x, p.y, p.z); add('metal', d); for (const q of [-1, 1]) add('metal', bar(PW(1.75, 0.33, q * 0.12), PW(1.72, 0.66, q * 0.07), 0.022)); add('metal', bar(PW(1.72, 0.62, 0), PW(1.68, 0.9, 0), 0.05)); }
  // Seitenflosse mit Ruder, Flossenansatz
  const fin = (h, X0, X1, u0, u1, r, k) => r.map(([u, y]) => { const c = (X1 - X0) * (k || 1), x = X0 + (X1 - X0) * (1 - (k || 1)) * 0.5; return PW(x + u * c, h, y * c); }), ff = foilRing(0.105, 0, 0, 0.6), fr = foilRing(0.1, 0, 0.625, 1, true), LE = h => 11.95 + (h - 2.3) * 0.607 + 0.0, TE = h => 14.55 + (h - 1.85) * 0.158, H = [2.25, 2.7, 3.3, 4, 4.7, 5.12, 5.2, 5.25];
  add('white', loft(H.map((h, i) => fin(h, LE(h) - (h < 2.75 ? (2.75 - h) * 0.9 : 0), TE(h), 0, 0, ff, i === 7 ? 0.9 : i === 6 ? 0.97 : 1)), { deg: 30 })); add('navy', loft([1.95, 2.7, 3.6, 4.5, 5.12, 5.2, 5.25].map((h, i) => fin(h, LE(Math.max(h, 2.3)), TE(h), 0, 0, fr, i === 6 ? 0.92 : i === 5 ? 0.97 : 1)), { deg: 30 }));
  add('boot', loft([3.0, 4, 5.05].map(h => fin(h, LE(h), TE(h), 0, 0, bootR(0.105, 0, 0.05))), { deg: 30 })); add('org', loft([4.86, 5.04].map(h => fin(h, LE(h) + 0.02, TE(h), 0, 0, foilRing(0.109, 0, 0.055, 0.6))), { deg: 30 }));
  // Dachkante der Frontscheibe, Mittelpfosten, Antennen
  add('white', tubeAt([2.3, 2.42, 2.54, 2.66, 2.78].map(X => PW(X, secAt(X)[1] + 0.002, 0)), 0.022)); add('white', loft([[9.6, 0.14], [9.95, 0.1]].map(([X, w]) => [[0, 0], [0.5, 0.02], [1, 0], [0.5, -0.02]].map(([u, y]) => PW(X + u * w, X > 9.8 ? 2.82 : 2.48, y)))));
  // je Werkstoff ein Netz
  const by = {}; o.st.forEach(([m, g]) => (by[m] = by[m] || []).push(g)); o.st = Object.entries(by).map(([m, L]) => [m, mergeG(L)]);
  o.blade = (() => { const R = []; for (const [r, c, tw] of [[0.14, 0.09, 62], [0.35, 0.15, 48], [0.7, 0.2, 32], [1.05, 0.18, 23], [1.24, 0.12, 20], [1.295, 0.05, 19]]) { const a = tw * DEG; R.push([...Array(10)].map((_, i) => { const t = i / 10 * TAU, x = Math.cos(t) * c / 2, y = Math.sin(t) * c * 0.07; return V(x * Math.sin(a) + y * Math.cos(a), r, x * Math.cos(a) - y * Math.sin(a)); })); } return loft(R); })();
  o.spin = new T.LatheGeometry([[0, 0.34], [0.05, 0.32], [0.11, 0.24], [0.16, 0.12], [0.185, 0], [0.185, -0.08], [0, -0.08]].map(p => new T.Vector2(...p)), 28); o.spin.rotateZ(-Math.PI / 2); o.disc = new T.CircleGeometry(1.3, 48); o.disc.rotateY(Math.PI / 2); return o;
})();
function mergeG(L) { let n = 0; L = L.map(g => g.index ? g.toNonIndexed() : g); L.forEach(g => { n += g.attributes.position.count; }); const P = new Float32Array(n * 3), N = new Float32Array(n * 3); let k = 0; L.forEach(g => { P.set(g.attributes.position.array, k); N.set(g.attributes.normal.array, k); k += g.attributes.position.array.length; }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); return g; }
const DISCM = (() => { const K = canvasTex(256, 256), g = K.g; g.translate(128, 128); for (let i = 0; i < 3; i++) { g.rotate(TAU / 3); for (let j = 0; j < 26; j++) { g.fillStyle = `rgba(30,36,44,${0.075 * (1 - j / 26)})`; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 126, j * 0.04, j * 0.04 + 0.05); g.fill(); } } g.strokeStyle = 'rgba(242,190,40,.4)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 122, 0, TAU); g.stroke(); return new T.MeshBasicMaterial({ map: K.t, transparent: true, depthWrite: false, side: T.DoubleSide, opacity: 0.8 }); })();

/* ---------- Ein Flugzeug mit eigenen Rudern ---------- */
function makeOtter(par) {
  const g = group(par), me = { g, fl: [], el: [], pr: [], ice: {}, wice: [], key: '' }; mesh(FUS, FUSM, g); G.st.forEach(([m, q]) => mesh(q, OM[m], g));
  // Drehpunkte: der Klappe unter dem Flügel, die hintere Klappe dreht zusätzlich
  const hang = (geo, mat, P, par2, off) => { const p = group(par2 || g, [P.x - (off ? off.x : 0), P.y - (off ? off.y : 0), P.z - (off ? off.z : 0)]); const q = geo.clone(); q.translate(-P.x, -P.y, -P.z); mesh(q, mat, p); return p; };
  for (const i of [0, 1]) { const s = i ? 1 : -1, ax = V(0, Math.sin(WG.dih * DEG), s * Math.cos(WG.dih * DEG)).multiplyScalar(s); for (const [v, f, k, z] of [[G.vaneIn, G.flapIn, 1, 3.3], [G.vaneOut, G.flapOut, 0.62, 7.6]]) { const y = WG.h + z * Math.tan(WG.dih * DEG), P1 = PW(WG.X + 0.72 * WG.c, y - 0.13, s * z), P2 = PW(WG.X + 0.795 * WG.c, y - 0.045, s * z), a = hang(v[i], OM.flap, P1), b = hang(f[i], OM.flap, P2, a, P1); me.fl.push({ a, b, k, ax }); }
    const E = PW(TL.X + (TL.uh + 0.03) * TL.c, TL.h, 0); me.el.push(hang(G.elev[i], OM.flap, E)); for (const k of ['inter', 'boot', 'horn']) (me.ice[k] = me.ice[k] || []).push(mesh(G.ice[k][i], OM.ice, g)); me.wice.push(mesh(G.wice[i], OM.ice, g));
    const pr = group(g, PW(3.6, NH, s * NZ).toArray()), sp = group(pr); mesh(G.spin, OM.metal, sp); for (let b = 0; b < 3; b++) mesh(G.blade, OM.dark, sp, null, [b * TAU / 3, 0, 0]); const d = mesh(G.disc, DISCM, pr, [0.01, 0, 0]); d.renderOrder = 6; me.pr.push({ sp, d }); }
  me.pose = (s, now) => {
    const f = s.f * DEG; me.fl.forEach(q => { q.a.quaternion.setFromAxisAngle(q.ax, f * q.k * 0.52); q.b.quaternion.setFromAxisAngle(q.ax, f * q.k * 0.48); }); me.el.forEach(e => { e.rotation.z = -s.de * DEG; });
    const k = s.ice + s.wi; if (k !== me.key) { me.key = k; for (const q in me.ice) me.ice[q].forEach(m => { m.visible = q === s.ice; }); me.wice.forEach(m => { m.visible = !!s.wi; }); }
    if (S.play && !calmMotion.matches) me.pr.forEach((p, i) => { p.sp.rotation.x = (now * 0.0137 + i) % TAU; p.d.rotation.x = -(now * 0.0021 + i) % TAU; });
  };
  return me;
}
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)');
const ACP = group(scene), OTT = makeOtter(ACP), TWINS = []; ACP.updateMatrixWorld(true); OTT.pose({ f: 0, de: 0, ice: 'clean', wi: false }, 0);
function twin(i) { if (!TWINS[i]) { const h = group(scene); h.o = makeOtter(h); TWINS[i] = h; } return TWINS[i]; }

/* ---------- Geisterbild für die Wegansicht ---------- */
const GHOST_N = 48, SPAN = 19.81;
const GHOST = (() => {
  const L = [FUS]; ['white', 'navy', 'grey'].forEach(k => { const e = G.st.find(q => q[0] === k); if (e) L.push(e[1]); }); L.push(...G.vaneIn, ...G.vaneOut, ...G.flapIn, ...G.flapOut, ...G.elev);
  const m = new T.InstancedMesh(mergeG(L), new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, metalness: 0.05, side: T.DoubleSide }), GHOST_N); m.frustumCulled = false; m.count = 0; m.setColorAt(0, new T.Color('#fff')); scene.add(m); return m;
})();

/* ---------- Lage ---------- */
const _m = new T.Matrix4(), quatOf = (R, q) => q.setFromRotationMatrix(_m.set(R[0], R[1], R[2], 0, R[3], R[4], R[5], 0, R[6], R[7], R[8], 0, 0, 0, 0, 1));
function placePlane(s, x, y, z, now) {
  quatOf(s.R, ACP.quaternion); ACP.position.set(x, y, z); OTT.pose(s, now);
  if ((s.xw > 0.05 || s.sw && s.a / RD > alphaSt(s.f, s.wi) - 1.2) && S.play && S.phase === 'fly' && !calmMotion.matches) ACP.position.y += Math.sin(now * 0.083) * 0.05;   // Schütteln der ganzen Zelle: nur beim Flügel
}
function placeTwin(i, s, x, y, z, now) { const g = twin(i); g.visible = true; quatOf(s.R, g.quaternion); g.position.set(x, y, z); g.o.pose(s, now); }
