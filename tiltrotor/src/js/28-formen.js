// Baukasten für die beiden Flugzeuge: Haut aus Spanten (Superellipsen) mit gemalter Lackierung, Flügel und Leitwerke aus Profilen, Rotorblätter mit Verwindung.
// Achsen: x nach vorn, y nach oben, z nach rechts, Meter.
// Weiche Kurve durch Stützstellen, ohne Überschwingen (Fritsch-Carlson); Zeilen nach fallendem x
function kurve(Z) {
  const n = Z.length, m = Z[0].length, X = Z.map(z => z[0]), M = [];
  for (let c = 1; c < m; c++) { const d = [], t = []; for (let i = 0; i < n - 1; i++) d[i] = (Z[i + 1][c] - Z[i][c]) / (X[i + 1] - X[i]); t[0] = d[0]; t[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) t[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]); M[c] = t; }
  return x => { let i = 0; while (i < n - 2 && x < X[i + 1]) i++; const h = X[i + 1] - X[i], u = clamp((x - X[i]) / h, 0, 1), u2 = u * u, u3 = u2 * u, o = [x]; for (let c = 1; c < m; c++) o[c] = (2 * u3 - 3 * u2 + 1) * Z[i][c] + (u3 - 2 * u2 + u) * h * M[c][i] + (3 * u2 - 2 * u3) * Z[i + 1][c] + (u3 - u2) * h * M[c][i + 1]; return o; };
}
// Netz aus f(u, v) → Vector3, u und v von 0 bis 1; zu: v läuft im Kreis (Normalen an der Naht gemittelt)
function netz(f, nu, nv, zu, innen) {
  const g = new T.BufferGeometry(), P = [], U = [], I = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const p = f(i / nu, j / nv); P.push(p.x, p.y, p.z); U.push(i / nu, 1 - j / nv); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; innen ? I.push(a, b, a + 1, b, b + 1, a + 1) : I.push(a, a + 1, b, b, a + 1, b + 1); }
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  if (zu) { const N = g.attributes.normal; for (let i = 0; i <= nu; i++) { const a = i * (nv + 1), b = a + nv, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } }
  return g;
}
/* ---------- Haut: Zeilen [x, unten, oben, halbe Breite, Höhe der grössten Breite, Exponent unten, Exponent oben] ---------- */
class Haut {
  constructor(Z, o) { this.o = Object.assign({ pow: 1.7, nu: 110, nv: 72, W: 2048, H: 1024, z0: 0 }, o); this.C = kurve(Z); this.x0 = Z[0][0]; this.x1 = Z[Z.length - 1][0]; }
  xs(s) { return this.x0 - (this.x0 - this.x1) * Math.pow(clamp(s, 0, 1), this.o.pow); }
  sx(x) { return Math.pow(clamp((this.x0 - x) / (this.x0 - this.x1), 0, 1), 1 / this.o.pow); }
  // w: 0 unten, 0.25 rechts, 0.5 oben, 0.75 links
  p(s, w) { const x = this.xs(s), c = this.C(x), a = w * TAU, ca = -Math.cos(a), sa = Math.sin(a), n = ca > 0 ? c[6] : c[5], h = ca > 0 ? c[2] - c[4] : c[4] - c[1]; return V(x, c[4] + Math.sign(ca) * h * Math.pow(Math.abs(ca), 2 / n), this.o.z0 + Math.sign(sa) * c[3] * Math.pow(Math.abs(sa), 2 / n)); }
  wy(x, y) { const c = this.C(x), up = y > c[4], n = up ? c[6] : c[5], h = up ? c[2] - c[4] : c[4] - c[1], q = Math.pow(clamp(Math.abs(y - c[4]) / Math.max(1e-6, h), 0, 1), n / 2); return Math.acos(clamp(up ? -q : q, -1, 1)) / TAU; }      // rechte Seite
  wz(x, z) { const c = this.C(x), q = Math.pow(clamp(Math.abs(z) / Math.max(1e-6, c[3]), 0, 1), c[6] / 2); return 0.5 - Math.asin(q) / TAU; }                                      // Oberseite, rechts
  // Umriss [x, y] an der Seite oder [x, z, 'o'] auf der Oberseite; sd 1 rechts, -1 links
  pfad(g, L, sd, zu) {
    const W = g.canvas.width, H = g.canvas.height, q = ([x, a, o]) => { const w = o ? this.wz(x, a) : this.wy(x, a); return [this.sx(x) * W, (sd > 0 ? w : 1 - w) * H]; }; g.beginPath(); const n = L.length, e = zu === false ? n - 1 : n; let f = true;
    for (let i = 0; i < e; i++) { const a = L[i], b = L[(i + 1) % n], gl = !!a[2] === !!b[2]; for (let k = 0; k <= 12; k++) { const t = k / 12, r = gl ? q([lerp(a[0], b[0], t), lerp(a[1], b[1], t), a[2]]) : (() => { const p = q(a), s = q(b); return [lerp(p[0], s[0], t), lerp(p[1], s[1], t)]; })(); f ? g.moveTo(...r) : g.lineTo(...r); f = false; } } if (zu !== false) g.closePath();
  }
  // Ecken eines Umrisses runden (nur Punkte an der Seite)
  rund(L, r) { const O = [], n = L.length; for (let i = 0; i < n; i++) { const a = L[(i + n - 1) % n], b = L[i], c = L[(i + 1) % n], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), ka = Math.min(r, la * 0.45) / la, kc = Math.min(r, lc * 0.45) / lc; for (let k = 0; k <= 5; k++) { const t = k / 5, u = 1 - t, A = [lerp(b[0], a[0], ka), lerp(b[1], a[1], ka)], B = [lerp(b[0], c[0], kc), lerp(b[1], c[1], kc)]; O.push([u * u * A[0] + 2 * u * t * b[0] + t * t * B[0], u * u * A[1] + 2 * u * t * b[1] + t * t * B[1]]); } } return O; }
  // Schrift an der Seite: Mitte (x, y), Höhe h in Metern
  text(g, t, x, y, h, col, sd, font, kipp) { const W = g.canvas.width, H = g.canvas.height, w = this.wy(x, y), X = this.sx(x) * W, Y = (sd > 0 ? w : 1 - w) * H, kx = Math.abs(this.sx(x - 0.2) - this.sx(x + 0.2)) / 0.4 * W, ky = Math.abs(this.wy(x, y + 0.08) - this.wy(x, y - 0.08)) / 0.16 * H; g.save(); g.translate(X, Y); if (sd > 0) g.scale(-1, -1); g.scale(kx * h / 100, ky * h / 100); if (kipp) g.rotate(kipp); g.font = font || '800 128px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(t, 0, 4); g.restore(); }
  bau(parent, malen, mat) {
    const g = netz((u, v) => this.p(u, v), this.o.nu, this.o.nv, true); if (!malen) return mesh(g, mat, parent);
    const c = document.createElement('canvas'), r = document.createElement('canvas'); c.width = r.width = COARSE ? this.o.W / 2 : this.o.W; c.height = r.height = COARSE ? this.o.H / 2 : this.o.H; const a = c.getContext('2d'), b = r.getContext('2d'); b.fillStyle = 'rgb(0,95,0)'; b.fillRect(0, 0, r.width, r.height);
    malen(this, a, b, c.width, c.height); const t = new T.CanvasTexture(c), u = new T.CanvasTexture(r); t.encoding = T.sRGBEncoding; t.anisotropy = u.anisotropy = 8;
    const m = new T.MeshStandardMaterial({ map: t, roughnessMap: u, roughness: 1, metalness: 0, envMapIntensity: 0.75 }); return mesh(g, m, parent);
  }
}
// Fenster malen: dunkles, glattes Glas mit heller Kante; zuerst Farbe, dann Glanz
const GLASF = '#10161d';
function fenster(H, g, b, L, sd, o) { o = o || {}; for (const [k, c, r] of [[g, o.c || GLASF, null], [b, 'rgb(0,14,0)', null]]) { H.pfad(k, L, sd); k.fillStyle = c; k.fill(); } if (o.rand !== 0) { H.pfad(g, L, sd); g.strokeStyle = o.rc || 'rgba(20,24,30,.9)'; g.lineWidth = (o.rand || 5) * g.canvas.height / 1024; g.stroke(); } }
const fuge = (H, g, L, sd, zu, a) => { H.pfad(g, L, sd, zu); g.strokeStyle = `rgba(20,26,34,${a || 0.45})`; g.lineWidth = 2.2 * g.canvas.height / 1024; g.stroke(); };
/* ---------- Tragflächen: Schnitte { p: [x, y, z] Vorderkante, c Tiefe, t Dicke, w Verwindung (rad), k Wölbung } ---------- */
// Profilpunkt: s 0 … 1 rund um das Profil, ab der Hinterkante oben nach vorn und unten zurück. a, e: Anfang und Ende der Tiefe
function profil(s, t, k, a, e) { const o = s < 0.5, q = o ? 1 - s * 2 : s * 2 - 1, u0 = (1 - Math.cos(q * PI)) / 2, u = a + (e - a) * u0, d = 5 * t * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u * u * u - 0.1036 * Math.pow(u, 4)), m = 4 * (k || 0) * u * (1 - u); let y = m + (o ? d : -d); if (a > 0 && u0 < 0.12) { const f = Math.sqrt(1 - Math.pow(1 - u0 / 0.12, 2)); y = m + (y - m) * f; } return [u, y]; }
function flaeche2(S, o) {
  o = Object.assign({ a: 0, e: 1, nu: 20, nv: 34, lot: 'y' }, o); const n = S.length - 1; return netz((u, v) => { const q = u * n, i = Math.min(n - 1, Math.floor(q)), f = q - i, A = S[i], B = S[i + 1], L = k => lerp(A[k] || 0, B[k] || 0, f), c = L('c'), [a, b] = profil(v, L('t'), L('k'), o.a, o.e), w = L('w'), x = -(a - 0.25) * c, y = b * c, cw = Math.cos(w), sw = Math.sin(w), X = x * cw - y * sw, Y = x * sw + y * cw, P = A.p.map((e, j) => lerp(e, B.p[j], f)); return o.lot === 'y' ? V(P[0] - 0.25 * c + X, P[1] + Y, P[2]) : V(P[0] - 0.25 * c + X, P[1], P[2] + Y); }, o.nu, o.nv, false, o.innen);
}
// Deckel am Ende einer Tragfläche
function randkappe(S, o) { const g = flaeche2([S, S], Object.assign({ nu: 1 }, o)), P = g.attributes.position, n = P.count / 2, pos = [], I = []; const c = V(0, 0, 0); for (let i = 0; i < n; i++) { c.x += P.getX(i) / n; c.y += P.getY(i) / n; c.z += P.getZ(i) / n; pos.push(P.getX(i), P.getY(i), P.getZ(i)); } pos.push(c.x, c.y, c.z); for (let i = 0; i < n - 1; i++) I.push(i, i + 1, n); const h = new T.BufferGeometry(); h.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); h.setAttribute('uv', new T.Float32BufferAttribute(new Array(pos.length / 3 * 2).fill(0), 2)); h.setIndex(I); h.computeVertexNormals(); return h; }
/* ---------- Rotorblatt: entlang +x, Vorderkante nach vh·z (vh = -1 bei Drehung gegen den Uhrzeigersinn von oben) ---------- */
function blattGeo(R, r0, tiefe, dreh, dicke, vh, o) {
  o = o || {}; const g = netz((u, v) => { const r = r0 + (1 - r0) * u, c = tiefe(r), t = dicke(r), [a, b] = profil(v, t, 0.015, 0, 1), w = dreh(r), z = (0.25 - a) * c, y = b * c, cw = Math.cos(w), sw = Math.sin(w), sch = o.pfeil ? o.pfeil(r) : 0; return V(r * R, y * cw + z * sw, vh * (z * cw - y * sw - sch)); }, o.nu || 30, 18, false, vh > 0); return g;
}
// Drehkörper längs +x: Zeilen [x, Radius]; q: Höhe zu Breite
function drehK(L, n, q) { const m = L.length - 1; const K = kurve(L.slice().sort((a, b) => b[0] - a[0])), a = Math.max(...L.map(l => l[0])), b = Math.min(...L.map(l => l[0])); return netz((u, v) => { const x = a - (a - b) * (0.5 - 0.5 * Math.cos(u * PI)), r = Math.max(0, K(x)[1]), w = v * TAU; return V(x, -Math.cos(w) * r * (q || 1), Math.sin(w) * r); }, Math.max(18, m * 6), n || 28, true); }
