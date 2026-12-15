/* ====================== RUMPF, RADOM, TÜREN, VERKLEIDUNG ====================== */
/* Lackierung ATPLReady «Horizont», von Dejan am 14.12.2026 für alle Flugzeuge gewählt (Vorlage: A321neo des Projekts): weisser Rumpf über
   nachtblauem Bauch, ein signalblaues Band wird nach hinten breiter und steigt vor der Seitenflosse über den Rumpfrücken; Heck, Leitwerk,
   Gondeln, Bauchverkleidung und Winglets nachtblau; Ring mit AR-Monogramm auf Leitwerk und Gondeln. */
const LIV = { navy: '#081446', sky: '#0868e2', night: '#0b1a47', tail: '#0b1a47', white: '#f6f7f8' }, NIGHT = 0x0b1a47;
/* Oberkante des dunklen Rumpfbodens in der Seitenansicht (x, y); hinter dem Flügel steigt sie mit der Pfeilung der Seitenflosse an */
const HZ = pchip([[2.0, -2.6], [4.0, -2.42], [7, -2.10], [11, -1.90], [17, -1.80], [26, -1.74], [36, -1.70], [44, -1.66], [50.2, -1.40], [54.8, -0.66], [58.0, 0.40], [60.15, 1.60], [62.0, 3.25], [63.25, 4.65], [76, 4.8]]);
const HZW = x => 0.13 + 0.70 * sstep(30, 58, x);                   // Höhe des hellblauen Bands darüber
/* Ring mit AR-Monogramm um (cx, cy), Ringradius R in Pixeln */
function livMono(q, cx, cy, R, col) {
  q.save(); q.strokeStyle = col; q.lineWidth = R * 0.06; q.beginPath(); q.arc(cx, cy, R, 0, TAU); q.stroke();
  const h = R * 0.98, ox = cx + 0.02 * h, oy = cy + 0.5 * h, P = (x, y) => [ox + x * h, oy - y * h];
  q.lineWidth = 0.118 * h; q.lineJoin = 'miter'; q.miterLimit = 6; q.lineCap = 'butt';
  const line = pts => { q.beginPath(); pts.forEach((p, i) => { const r = P(p[0], p[1]); if (i) q.lineTo(r[0], r[1]); else q.moveTo(r[0], r[1]); }); q.stroke(); };
  line([[-0.60, 0], [-0.24, 1.0], [-0.11, 0]]); line([[-0.47, 0.34], [-0.15, 0.34]]);
  q.beginPath(); { const a = P(0.05, -0.0), b = P(0.05, 1.0), c1 = P(0.30, 1.0), r = 0.255 * h, m = P(0.30, 0.49);
    q.moveTo(a[0], a[1]); q.lineTo(b[0], b[1]); q.lineTo(c1[0], c1[1]); q.arc(m[0], m[1] - r, r, -PI / 2, PI / 2); const d = P(0.05, 0.49); q.lineTo(d[0], d[1]); } q.stroke();
  line([[0.25, 0.49], [0.55, 0]]);
  q.restore();
}
const FUS = {};
const FONT_LIV = '"Montserrat", "Helvetica Neue", Helvetica, Arial, sans-serif';
/* Türen nach dem Boeing-Flughafenhandbuch (D6-86073, Bild 2-6): Mitte x ab Nase, Breite, Höhe. Vier Türpaare; ein fünftes Paar
   hinter dem Flügel (x 50,06 m) gibt es nur als Option für dichte Bestuhlung und ist hier nicht eingebaut. */
const DOORS = [{ n: 1, x: 6.76, w: 1.07, h: 1.88 }, { n: 2, x: 23.47, w: 1.07, h: 1.88 }, { n: 3, x: 42.72, w: 1.07, h: 1.88 }, { n: 4, x: 61.80, w: 1.07, h: 1.88 }];
DOORS.forEach(d => { d.y0 = FLOOR + 0.02; d.y1 = d.y0 + d.h; });
/* Frachttüren auf der rechten Seite: vorn 2,69 m, hinten 1,78 m, Bulk 0,91 m breit */
const CARGO = [{ x0: 10.465, x1: 13.155, y0: CFLOOR + 0.02, y1: CFLOOR + 1.72, nm: 'Vordere Frachttür' }, { x0: 52.63, x1: 54.41, y0: CFLOOR + 0.02, y1: CFLOOR + 1.72, nm: 'Hintere Frachttür' }, { x0: 58.145, x1: 59.055, y0: CFLOOR + 0.02, y1: CFLOOR + 1.16, nm: 'Bulk-Frachttür' }];
/* Kabinenfenster: Teilung 0,533 m (Spantabstand 21 Zoll), 0,28 × 0,43 m; Gruppen in der Boeing-Seitenansicht (Bild 2-2) ausgemessen.
   Jeweils [x des ersten Fensters, Anzahl]. Hinter dem Flügel sitzt in der Zeichnung die Options-Tür; ohne sie laufen die Fenster durch. */
const WIN = { y0: FLOOR + 0.89, y1: FLOOR + 1.32, w: 0.28 }, WINX = [];
[[8.166, 13], [15.63, 2], [17.23, 8], [22.04, 1], [24.75, 1], [25.81, 7], [30.09, 22], [44.18, 10], [49.52, 3], [51.38, 18]].forEach(g => { for (let i = 0; i < g[1]; i++) WINX.push(g[0] + i * 0.5332); });
/* Cockpitfenster der linken Seite, nach einem Boeing-Foto der N779XW eingemessen: Kamerapose aus Tür 1, Tür 2 und Bugrad (Restfehler 1,6 px),
   Glasecken aus dem Foto auf die Rumpfhaut zurückgerechnet. Die Boeing-Zeichnung zeichnet die Scheiben rund 0,12 m zu hoch.
   Frontscheibe (Nr. 1): Unter- und Oberkante waagrecht (0,50 / 0,955 m über der Rumpfmitte), Mittelpfosten 0,14 m.
   Seitenfenster Nr. 2 und Nr. 3: Oberkante bei 0,95 m, Unterkanten fallen zum Pfosten zwischen Nr. 2 und Nr. 3 ab (tiefster Punkt 0,32 m).
   Ecken als x mit Höhe y oder Abstand z von der Mitte; daraus wird ein Umriss mit gerundeten Ecken auf der Haut (x, Umfangswinkel t). */
const CW_DEF = [
  { n: 'Frontscheibe', p: [{ x: 1.112, z: 0.07 }, { x: 1.77, y: 0.50 }, { x: 2.10, y: 0.955 }, { x: 1.575, z: 0.07 }] },
  { n: 'Seitenfenster 2', p: [{ x: 1.875, y: 0.49 }, { x: 2.40, y: 0.365 }, { x: 2.635, y: 0.95 }, { x: 2.20, y: 0.96 }] },
  { n: 'Seitenfenster 3', p: [{ x: 2.50, y: 0.32 }, { x: 3.02, y: 0.39 }, { x: 3.06, y: 0.94 }, { x: 2.72, y: 0.95 }] }
];
const s3 = (x, t, off) => { const p = fpt(x, t, off); return V(p[0], p[1], p[2]); };
/* Jede Scheibe ist eine ebene Platte: Ebene durch die Ecken (Newell-Normale), so weit nach innen gesetzt, dass alle Ecken auf oder unter
   der Haut liegen. FLAT drückt die Haut im Scheibenfeld und 4 cm darum ganz, bis 22 cm darum weich auf diese Ebene; so sind Kanten und
   Glas gerade, und Rahmen, Glas, Wischer und Blendschutz (alle über fpt gebaut) liegen von selbst in der Ebene. */
const CW_PL = (function () {
  const L = CW_DEF.map(def => {
    const P = def.p.map(p => { const t = p.z != null ? tOfZ(p.x, p.z, true) : tOf(p.x, p.y, 1), q = fpt0(p.x, t, 0); return V(q[0], q[1], q[2]); });
    const n = V(0, 0, 0), c = V(0, 0, 0);
    P.forEach((a, i) => { const b = P[(i + 1) % P.length]; n.x += (a.y - b.y) * (a.z + b.z); n.y += (a.z - b.z) * (a.x + b.x); n.z += (a.x - b.x) * (a.y + b.y); c.add(a); });
    n.normalize(); c.multiplyScalar(1 / P.length);
    if (n.y * (c.y - sec(c.x).yc) + n.z * c.z < 0) n.multiplyScalar(-1);
    const dmax = Math.max(...P.map(a => a.clone().sub(c).dot(n))); c.addScaledVector(n, dmax);
    return { n, c, P: P.map(a => a.clone().addScaledVector(n, -a.clone().sub(c).dot(n))) };
  });
  const mir = v => V(v.x, v.y, -v.z);
  return L.concat(L.map(w => ({ n: mir(w.n), c: mir(w.c), P: w.P.map(mir).reverse() })));
})();
CW_PL.forEach(w => {
  w.e1 = w.P[1].clone().sub(w.P[0]).normalize(); w.e2 = w.n.clone().cross(w.e1).normalize();
  const Q = w.P.map(p => [p.clone().sub(w.c).dot(w.e1), p.clone().sub(w.c).dot(w.e2)]);
  const ar = Q.reduce((s, a, i) => { const b = Q[(i + 1) % Q.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0), sg = ar > 0 ? 1 : -1;
  w.E = Q.map((a, i) => { const b = Q[(i + 1) % Q.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); const nx = sg * dy / l, ny = -sg * dx / l; return [nx, ny, nx * a[0] + ny * a[1]]; });
});
FLAT = {
  x0: 0.80, x1: 3.60, m0: 0.04, m1: 0.22,
  f(b) {
    let S = 0, dx = 0, dy = 0, dz = 0, nx = 0, ny = 0, nz = 0, wm = 0;
    for (const w of CW_PL) {
      const px = b[0] - w.c.x, py = b[1] - w.c.y, pz = b[2] - w.c.z, d = px * w.n.x + py * w.n.y + pz * w.n.z;
      if (d <= 0) continue;
      const u = px * w.e1.x + py * w.e1.y + pz * w.e1.z, v = px * w.e2.x + py * w.e2.y + pz * w.e2.z;
      let dist = -1e9; for (const E of w.E) dist = Math.max(dist, E[0] * u + E[1] * v - E[2]);
      const k = 1 - sstep(this.m0, this.m1, dist); if (k <= 0) continue;
      const s = d * k, a = s * s * s * s;
      S += a; dx += a * s * w.n.x; dy += a * s * w.n.y; dz += a * s * w.n.z; nx += a * w.n.x; ny += a * w.n.y; nz += a * w.n.z; wm = Math.max(wm, k);
    }
    if (!S) return null;
    const l = Math.hypot(nx, ny, nz) || 1;
    return { p: [b[0] - dx / S, b[1] - dy / S, b[2] - dz / S], n: [nx / l, ny / l, nz / l], w: wm };
  }
};
/* Punkt der (abgeflachten) Haut finden, der auf q liegt: Gauss-Newton in (x, t), Start mit dem Strahl aus der Rumpfmitte */
function skinXT(q) {
  let x = q.x, t = tOfP(q.x, q.y, q.z);
  for (let it = 0; it < 14; it++) {
    const f = fpt(x, t, 0), h = 1e-4, fx = fpt(x + h, t, 0), ft = fpt(x, t + h, 0);
    const r = [f[0] - q.x, f[1] - q.y, f[2] - q.z], J = [0, 1, 2].map(i => [(fx[i] - f[i]) / h, (ft[i] - f[i]) / h]);
    const a = J.reduce((s, j) => s + j[0] * j[0], 0), bb = J.reduce((s, j) => s + j[0] * j[1], 0), cc = J.reduce((s, j) => s + j[1] * j[1], 0);
    const g0 = J.reduce((s, j, i) => s + j[0] * r[i], 0), g1 = J.reduce((s, j, i) => s + j[1] * r[i], 0), det = a * cc - bb * bb || 1e-12;
    const ddx = -(cc * g0 - bb * g1) / det, ddt = -(a * g1 - bb * g0) / det; x += ddx; t += ddt;
    if (Math.abs(ddx) + Math.abs(ddt) < 1e-7) break;
  }
  return [x, t];
}
function outlineFlat(w, name, r) {
  const P = w.P, n = P.length, Q = [];
  for (let i = 0; i < n; i++) {
    const v = P[i], a = P[(i + n - 1) % n], b = P[(i + 1) % n], ka = Math.min(0.45, r / v.distanceTo(a)), kb = Math.min(0.45, r / v.distanceTo(b));
    const pa = v.clone().lerp(a, ka), pb = v.clone().lerp(b, kb), pn = b.clone().lerp(v, Math.min(0.45, r / b.distanceTo(v)));
    for (let j = 0; j <= 6; j++) { const u = j / 6; Q.push(pa.clone().lerp(v, u).lerp(v.clone().lerp(pb, u), u)); }
    const m = Math.max(1, Math.round(pb.distanceTo(pn) / 0.05)); for (let j = 1; j < m; j++) Q.push(pb.clone().lerp(pn, j / m));
  }
  const out = Q.map(skinXT), c = out.reduce((m, p) => [m[0] + p[0] / out.length, m[1] + p[1] / out.length], [0, 0]);
  return { n: name, P: out, c, Q };
}
function outline(def, r) {
  const P = def.p.map(p => [p.x, p.z != null ? tOfZ(p.x, p.z, true) : tOf(p.x, p.y, 1)]), n = P.length, out = [];
  /* Kanten als gerade Strecken im Raum, auf die Haut gelegt: ebene Scheiben haben gerade Kanten, von aussen wie von innen */
  const d3 = (a, b) => s3(a[0], a[1]).distanceTo(s3(b[0], b[1])), mix = (a, b, k) => { const q = s3(a[0], a[1]).lerp(s3(b[0], b[1]), k); return [q.x, tOfP(q.x, q.y, q.z)]; };
  for (let i = 0; i < n; i++) {
    const v = P[i], a = P[(i + n - 1) % n], b = P[(i + 1) % n], ka = Math.min(0.45, r / d3(v, a)), kb = Math.min(0.45, r / d3(v, b)), pa = mix(v, a, ka), pb = mix(v, b, kb);
    for (let j = 0; j <= 6; j++) { const u = j / 6, q0 = mix(pa, v, u), q1 = mix(v, pb, u); out.push(mix(q0, q1, u)); }
    const e0 = pb, e1 = mix(b, v, Math.min(0.45, r / d3(b, v))), m = Math.max(1, Math.round(d3(e0, e1) / 0.05));
    for (let j = 1; j < m; j++) out.push(mix(e0, e1, j / m));
  }
  const c = out.reduce((m, p) => [m[0] + p[0] / out.length, m[1] + p[1] / out.length], [0, 0]);
  return { n: def.n, P: out, c };
}
const CWIN = CW_DEF.map((d, i) => outlineFlat(CW_PL[i], d.n, 0.045));
const NLG_BAY = { x0: 3.05, x1: 6.35, hz: 0.60 }, MLG_BAY = { x0: GEARX.main - 2.4, x1: GEARX.main + 2.4 };

/* Hauttextur für einen Rumpfabschnitt xa..xb: Farbe und Ausschnitte (Alpha). Der Bug bekommt eine eigene, feinere Textur. */
function makeSkin(xa, xb, TW, TH) {
  const K = TW / (xb - xa) / 107;
  const mk = col => { const c = document.createElement('canvas'); c.width = TW; c.height = TH; const q = c.getContext('2d'); q.fillStyle = col; q.fillRect(0, 0, TW, TH); return q; };
  const C = mk(LIV.white), A = mk('#fff');
  const PX = x => (x - xa) / (xb - xa) * TW, PY = t => (1 - (t + PI / 2) / TAU) * TH;
  const inX = (x0, x1) => x1 > xa - 0.5 && x0 < xb + 0.5;
  const path = (q, pts) => { q.beginPath(); pts.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); q.closePath(); };
  const xy = (x, y, side) => [PX(x), PY(tOf(x, y, side))];
  const fill = (q, pts, col) => { path(q, pts); q.fillStyle = col; q.fill(); };
  const stroke = (q, pts, col, w) => { path(q, pts); q.strokeStyle = col; q.lineWidth = w * K; q.lineJoin = 'round'; q.stroke(); };
  function rr(x0, x1, y0, y1, r, side) {
    const P = [], n = 6, arc = (cx, cy, a0) => { for (let i = 0; i <= n; i++) { const a = a0 + PI / 2 * i / n; P.push(xy(cx + r * Math.cos(a), cy + r * Math.sin(a), side)); } };
    arc(x1 - r, y1 - r, 0); arc(x0 + r, y1 - r, PI / 2); arc(x0 + r, y0 + r, PI); arc(x1 - r, y0 + r, 3 * PI / 2); return P;
  }
  /* Feld auf der Rumpfunterseite, symmetrisch zur Mitte: die Naht der Textur liegt am Kiel, darum zwei Hälften */
  const under = (x0, x1, hz) => [1, -1].map(sg => { const P = []; stepsBy(x0, x1, 0.1).forEach(x => P.push([PX(x), PY(tOfZ(x, hz * sg, false))])); stepsBy(x1, x0, 0.1).forEach(x => P.push([PX(x), sg > 0 ? TH + 4 : -4])); return P; });
  /* Bauch leicht abgedunkelt: gibt dem weissen Rumpf Tiefe */
  [[0, 0.2, 0], [1, 0.8, TH]].forEach(g => { const gr = C.createLinearGradient(0, g[2], 0, g[1] * TH); gr.addColorStop(0, 'rgba(150,160,172,.50)'); gr.addColorStop(0.55, 'rgba(170,180,190,.16)'); gr.addColorStop(1, 'rgba(190,198,206,0)'); C.fillStyle = gr; C.fillRect(0, Math.min(g[2], g[1] * TH), TW, 0.2 * TH); });
  /* Am Radom (eigenes Netz ohne Textur) beginnt die Abdunklung weich, sonst zeichnet sich der Stoss am Kinn ab */
  if (xa < 1) { const gr = C.createLinearGradient(0, 0, PX(4.8), 0); gr.addColorStop(0, LIV.white); gr.addColorStop(0.24, LIV.white); gr.addColorStop(1, 'rgba(246,247,248,0)'); C.fillStyle = gr; C.fillRect(0, 0, PX(4.8), TH); }
  /* Lackierung «Horizont»: Band und dunkler Bauch auf beiden Seiten; f0 = Unterkante (ohne: bis zum Kiel), f1 = Oberkante */
  const hzX = stepsBy(Math.max(2.0, xa - 0.3), Math.min(LEN, xb), 0.1);
  const hzFill = (f0, f1, col) => SIDES.forEach(side => {
    const P = hzX.map(x => xy(x, f1(x), side));
    hzX.slice().reverse().forEach(x => P.push(f0 ? xy(x, f0(x), side) : [PX(x), side > 0 ? TH + 4 : -4]));
    fill(C, P, col);
  });
  hzFill(x => HZ(x) - 0.08, x => HZ(x) + HZW(x), LIV.sky); hzFill(null, HZ, LIV.night);
  /* Blechstösse: Rumpfsektionen und Längsnähte */
  C.fillStyle = 'rgba(92,104,118,.30)';
  [XN, 19.2, 27.5, 45.6, 56.0, 64.2, 70.6].forEach(x => C.fillRect(PX(x) - K, 0, 2 * K, TH));
  C.fillStyle = 'rgba(92,104,118,.20)';
  for (let x = 4.6; x < 70; x += 2.4) C.fillRect(PX(x) - K * 0.5, 0, K, TH);
  [0.20, 1.05, -0.42, -1.12].forEach(t => [t, PI - t].forEach(q => C.fillRect(PX(4.4), PY(q) - K * 0.7, PX(70) - PX(4.4), 1.4 * K)));
  SIDES.forEach(side => {
    DOORS.forEach(d => {
      const x0 = d.x - d.w / 2, x1 = d.x + d.w / 2; if (!inX(x0, x1)) return;
      stroke(C, rr(x0 - 0.016, x1 + 0.016, d.y0 - 0.016, d.y1 + 0.016, 0.13, side), '#6c7682', 3.2);
      /* schmales Türfenster, in der Boeing-Zeichnung 0,30 m hinter der Türmitte auf Höhe der Kabinenfenster */
      fill(C, rr(d.x + 0.30 - 0.10, d.x + 0.30 + 0.10, d.y0 + 0.89, d.y0 + 1.31, 0.08, side), '#9aa3ad'); fill(C, rr(d.x + 0.30 - 0.078, d.x + 0.30 + 0.078, d.y0 + 0.912, d.y0 + 1.288, 0.07, side), '#101820');
      fill(C, rr(x0 + 0.12, x0 + 0.40, d.y0 + 0.80, d.y0 + 0.90, 0.02, side), '#5b6670');
      stroke(C, rr(x0 + 0.06, x1 - 0.06, d.y0 + 0.02, d.y0 + 0.30, 0.03, side), 'rgba(92,104,118,.35)', 1.6);
      fill(A, rr(x0, x1, d.y0, d.y1, 0.12, side), '#000');
    });
    WINX.forEach(xx => {
      if (!inX(xx - 0.3, xx + 0.3)) return;
      fill(C, rr(xx - WIN.w / 2 - 0.03, xx + WIN.w / 2 + 0.03, WIN.y0 - 0.03, WIN.y1 + 0.03, 0.14, side), '#c3c9cf');
      fill(C, rr(xx - WIN.w / 2 - 0.012, xx + WIN.w / 2 + 0.012, WIN.y0 - 0.012, WIN.y1 + 0.012, 0.125, side), '#6f7a85');
      fill(A, rr(xx - WIN.w / 2, xx + WIN.w / 2, WIN.y0, WIN.y1, 0.115, side), '#000');
    });
    if (inX(1.1, 4)) CWIN.forEach(W => { const P = W.P.map(p => [PX(p[0]), PY(side > 0 ? p[1] : PI - p[1])]); stroke(C, P, '#2a3038', 4); fill(A, P, '#000'); });
    /* statische Druckabnehmer und Markierungen am Bug */
    if (inX(3, 6)) [[4.75, -0.95], [4.95, -0.95], [4.85, -1.2]].forEach(q => { const o = xy(q[0], q[1], side); C.fillStyle = '#9098a0'; C.beginPath(); C.arc(o[0], o[1], 3.2 * K, 0, TAU); C.fill(); });
  });
  /* APU-Auslass links am Heckkonus */
  if (inX(72, LEN)) { const E = range(0, TAU, 24).map(a => xy(73.75 + 0.50 * Math.cos(a), 1.12 + 0.21 * Math.sin(a), 1)); fill(C, E, '#aeb5bc'); fill(C, range(0, TAU, 24).map(a => xy(73.75 + 0.44 * Math.cos(a), 1.12 + 0.165 * Math.sin(a), 1)), '#1d2126'); }
  CARGO.forEach(d => { if (!inX(d.x0, d.x1)) return; stroke(C, rr(d.x0 - 0.016, d.x1 + 0.016, d.y0 - 0.016, d.y1 + 0.016, 0.09, -1), '#6c7682', 3.2); fill(A, rr(d.x0, d.x1, d.y0, d.y1, 0.08, -1), '#000'); });
  if (inX(NLG_BAY.x0, NLG_BAY.x1)) under(NLG_BAY.x0, NLG_BAY.x1, NLG_BAY.hz).forEach(P => fill(A, P, '#000'));
  [[13.5, 15.0], [20.0, 21.2], [62.5, 63.6]].forEach(q => { if (inX(q[0], q[1])) under(q[0], q[1], 0.5).forEach(P => stroke(C, P, 'rgba(92,104,118,.6)', 2.2)); });
  const tex = new T.CanvasTexture(C.canvas); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  const aTex = new T.CanvasTexture(A.canvas); aTex.anisotropy = Math.min(8, MAXANI);
  return { tex, aTex };
}
const SKIN_N = makeSkin(0, XN, LOW ? 1024 : 2048, LOW ? 2048 : 4096), SKIN = makeSkin(XN, LEN, LOW ? 4096 : 8192, LOW ? 1024 : 2048);

/* Schriftzug eben in (x, y) gezeichnet und über die Höhe y auf die Haut gelegt; kleinere Zeile „777-9“ hinter Tür 5 */
function decal(lines, x0, yB, capH) {
  const k = LOW ? 110 : 200, q0 = document.createElement('canvas').getContext('2d');
  const W = lines.map(l => { q0.font = l[2] + ' ' + capH / 0.70 * k + 'px ' + FONT_LIV; return q0.measureText(l[0]).width; });
  const gap = 0.03 * capH / 0.7 * k, pad = 0.05 * k, yT = yB + capH * 1.12, yL = yB - capH * 0.40;
  const cvs = document.createElement('canvas'); cvs.width = Math.ceil(W.reduce((a, b) => a + b, 0) + gap * (W.length - 1) + 2 * pad); cvs.height = Math.ceil((yT - yL) * k);
  const q = cvs.getContext('2d'), by = (yT - yB) * k; let x = pad;
  lines.forEach((l, i) => { q.font = l[2] + ' ' + capH / 0.70 * k + 'px ' + FONT_LIV; q.fillStyle = l[1]; q.fillText(l[0], x, by); x += W[i] + gap; });
  const tex = new T.CanvasTexture(cvs); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  return { tex, x0, x1: x0 + cvs.width / k, yT, yL };
}
const TITLE = decal([['ATPL', LIV.navy, '700'], ['Ready', LIV.sky, '600']], 9.4, FLOOR + 1.66, 1.05);
const TYPE = decal([['777-9', LIV.navy, '700']], 52.3, FLOOR + 1.62, 0.46);

let c;
c = comp({
  id: 'rumpf', name: 'Rumpfhaut', short: 'Rumpf', cat: 'Struktur', ata: '53', color: 0xf0f2f4, clip: true, cast: true, recv: true, anchor: [20, 3.2, 1.0],
  text: 'Der Rumpf der 777-9 ist eine klassische Halbschale aus Aluminium-Lithium- und Aluminiumlegierungen: Haut, Spanten und Stringer. Gegenüber der 777-300ER ist er um rund 2,9 m gestreckt; mit 76,73 m Gesamtlänge ist die 777-9 das längste Verkehrsflugzeug. Die Kabinenwand ist dünner gebaut, so dass innen rund 10 cm mehr Breite bleiben als in der 777, und die Fenster sind grösser und sitzen höher.',
  facts: [['Gesamtlänge', '76,73 m (Rumpf allein 75,21 m)'], ['Rumpfdurchmesser', '6,20 m (kreisrund)'], ['Kabinenbreite', 'ca. 5,94 m (777: 5,84 m)'], ['Kabinenhöhe', 'Fenster rund 15 % grösser'], ['Werkstoff', 'Aluminium und Al-Li; Leitwerk und Flügel aus CFK']],
  parts: ['Aussenhaut', 'Kabinenfenster', 'Cockpitscheiben', 'Heckkonus', 'Innenseite']
});
(function () {
  const mI = c.m(0xdcd8cf, { metal: 0, rough: 0.85, side: T.BackSide, glow: 0xdcd8cf, gi: 0.22 }); mI.userData.noHi = true;
  const skinMat = (S, alpha) => { const m = c.m(0xffffff, paint({ map: S.tex })); if (alpha) { m.alphaMap = S.aTex; m.alphaTest = 0.5; } return m; };
  const mN = skinMat(SKIN_N, true), mM = skinMat(SKIN, true), mIN = mI.clone(), mIM = mI.clone(); c.mats.push(mIN, mIM);
  mIN.alphaMap = SKIN_N.aTex; mIM.alphaMap = SKIN.aTex; mIN.alphaTest = mIM.alphaTest = 0.5;
  const gN = gridGeo(uniq(stepsBy(1.10, 3.8, 0.025).concat(stepsBy(3.8, 4.2, 0.05), stepsBy(4.2, XN, 0.2))), TS2, (xx, t) => fpt(xx, t), { uv: noseUV, nrm: fnrm });
  const gM = gridGeo(uniq(stepsBy(XN, 56.8, 0.8).concat(stepsBy(56.8, LEN, 0.3))), TS, (xx, t) => fpt(xx, t), { uv: skinUV, nrm: fnrm });
  c.add(gN, mN, null, 'Aussenhaut Bugsektion'); c.add(gN, mIN, null, 'Innenseite der Haut', { cast: false, recv: false });
  c.add(gM, mM, null, 'Aussenhaut'); c.add(gM, mIM, null, 'Innenseite der Haut', { cast: false, recv: false });
  /* Heckschneide: der Konus endet in einer senkrechten Kante */
  c.add(gridGeo([0, 1], TS, (k, t) => { const p = fpt(LEN, t); return k ? [LEN + 0.05, p[1], 0] : p; }), c.m(NIGHT, paint({ side: T.DoubleSide })), null, 'Heckkonus');
  [TITLE, TYPE].forEach((D, k) => {
    const xs = stepsBy(D.x0, D.x1, 0.1), xm = (D.x0 + D.x1) / 2, m = c.m(0xffffff, { map: D.tex, metal: 0, rough: 0.6, side: T.FrontSide, env: 0.3 });
    m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -4; m.polygonOffsetUnits = -4;
    SIDES.forEach(side => {
      const ts = range(tOf(xm, D.yL, side), tOf(xm, D.yT, side), 24);
      c.add(gridGeo(xs, ts, (xx, t) => fpt(xx, t, 0.006), { flip: side < 0, uv: (xx, t) => { const u = (xx - D.x0) / (D.x1 - D.x0); return [side > 0 ? u : 1 - u, (fpt(xx, t)[1] - D.yL) / (D.yT - D.yL)]; } }), m, null, k ? 'Typenbezeichnung 777-9' : 'Schriftzug ATPLReady', { cast: false });
    });
  });
  /* Scheiben: aussen dunkel spiegelnd, innen fast klar. Kabinenfenster als kleine Felder hinter den Ausschnitten */
  const mG1 = c.m(0x0b131c, { metal: 0.85, rough: 0.05, op: 0.86, side: T.FrontSide }), mG2 = c.m(0xa9c6da, { metal: 0, rough: 0.1, op: 0.10, side: T.BackSide });
  mG1.envMapIntensity = 1.5; FUS.glass = [mG1, mG2];
  const G = [];
  SIDES.forEach(side => WINX.forEach(xx => {
    const ts = range(tOf(xx, WIN.y0 - 0.03, side), tOf(xx, WIN.y1 + 0.03, side), 2);
    G.push(gridGeo([xx - WIN.w / 2 - 0.03, xx, xx + WIN.w / 2 + 0.03], ts, (x, t) => fpt(x, t, -0.03), { flip: side < 0 }));
  }));
  /* Cockpitscheiben und Rahmen als eigene Geometrie über dem Ausschnitt */
  const FR = [], GC = [];
  SIDES.forEach(side => CWIN.forEach(W => {
    const n = W.P.length, idx = range(0, n, n).map(i => i % n), T2 = t => side > 0 ? t : PI - t;
    const at = (i, k, off) => { const p = W.P[i], x = lerp(W.c[0], p[0], k), t = lerp(W.c[1], p[1], k); return fpt(x, T2(t), off); };
    const kk = i => 0.021 / (s3(W.P[i][0], W.P[i][1]).distanceTo(s3(W.c[0], W.c[1])) || 1);
    FR.push(gridGeo(idx, [0, 1, 2, 3], (i, j) => { const k = kk(i); return at(i, [1 + k * 0.9, 1 + k * 0.5, 1 - k * 0.5, 1 - k * 1.1][j], [0.001, 0.012, 0.012, -0.02][j]); }, { flip: side > 0 }));
    GC.push(gridGeo(idx, [0, 0.3, 0.6, 0.85, 1.02], (i, k) => at(i, Math.max(k, 0.001), -0.02), { flip: side > 0 }));
  }));
  const gCab = merge(G), gCk = merge(GC);
  c.add(gCab, mG1, null, 'Kabinenfenster', { cast: false, recv: false }); c.add(gCab, mG2, null, 'Kabinenfenster', { cast: false, recv: false });
  c.add(gCk, mG1, null, 'Cockpitscheiben', { cast: false, recv: false }); c.add(gCk, mG2, null, 'Cockpitscheiben', { cast: false, recv: false });
  c.add(merge(FR), c.m(0x23282e, { metal: 0.3, rough: 0.5, side: T.DoubleSide }), null, 'Fensterrahmen Cockpit', { cast: false });
  /* Mittelpfosten und Scheibenwischer */
  const wip = [];
  SIDES.forEach(side => { const P = [1.15, 1.29, 1.42, 1.54].map(x => s3(x, tOfZ(x, 0.17 * side, true), 0.028)); wip.push(rod(P[0], P[1], 0.011, 6), rod(P[1], P[3], 0.007, 5), rod(P[1].clone().add(V(0, 0, 0.012 * side)), P[3].clone().add(V(0, 0, 0.012 * side)), 0.009, 5), sph(0.025, P[0].x, P[0].y, P[0].z)); });
  c.add(merge(wip), c.m(0x1b1f24, { metal: 0.4, rough: 0.5 }), null, 'Scheibenwischer', { cast: false });
  /* Heck: Auslass der APU */
})();

c = comp({
  id: 'radom', name: 'Radom', short: 'Radom', cat: 'Avionik und Licht', ata: '53', color: 0xd9dde2, cast: true, anchor: [0.5, 0.1, 0.7],
  text: 'Die Nasenkappe aus Verbundwerkstoff ist für Radarwellen durchlässig. Dahinter dreht sich die Antenne des Wetterradars; darunter sitzt der Gleitwegempfänger. Das Radom klappt zur Wartung nach oben auf.',
  facts: [['Werkstoff', 'Glasfaser-Sandwich'], ['Dahinter', 'Wetterradar mit Windscherungswarnung, Gleitweg-Antennen']],
  parts: ['Radom', 'Wetterradar-Antenne']
});
(function () {
  const xs = uniq([1e-6, 0.0003, 0.001, 0.003, 0.006, 0.01, 0.02, 0.035, 0.06, 0.08].concat(stepsBy(0.1, 1.10, 0.04), stepsBy(0.78, 1.10, 0.02)));   // endet genau am ersten Ring der Bugsektion
  c.add(gridGeo(xs, TS2, (xx, t) => fpt(xx, t), { nrm: fnrm }), c.m(0xf6f7f8, paint()), null, 'Radom');
})();
const RADAR = new T.Group(); RADAR.position.set(0.74, -0.57, 0); byId.radom.g.add(RADAR);
RADAR.add(new T.Mesh(merge([cyl(0.36, 0.36, 0.05, 'x', 0, 0, 0, 30), cyl(0.05, 0.05, 0.30, 'x', 0.18, 0, 0, 10)]), byId.radom.m(0x7f8a95, { metal: 0.6, rough: 0.4 })));

c = comp({
  id: 'tueren', name: 'Türen', short: 'Türen', cat: 'Kabine und Fracht', ata: '52', color: 0xe2e6ea, cast: true, anchor: [23.47, 0.6, 3.25],
  text: 'Die 777-9 hat je Seite vier grosse Türen (1,07 × 1,88 m), eine weniger als die 777-300ER; ein fünftes, kleineres Paar hinter dem Flügel gibt es nur als Option für sehr dichte Bestuhlung. Die Türen sind Stopfentüren: Der Kabinendruck presst sie in den Rahmen. Zum Öffnen heben sie sich, schwenken nach aussen und gleiten nach vorn an den Rumpf. Unten rechts liegen die Frachttüren für vorderen, hinteren und Bulk-Frachtraum.',
  facts: [['Türen', '1,07 × 1,88 m, je Seite 4'], ['Türschwelle', '4,8 bis 5,5 m über Grund'], ['Option', '5. Türpaar 0,86 × 1,83 m'], ['Frachttür vorn', '2,69 × 1,70 m'], ['Frachttür hinten', '1,78 × 1,70 m (gross: 2,69 m)'], ['Notrutschen', 'in jeder Tür, doppelspurig']],
  parts: ['Kabinentüren 1–4', 'Frachttüren', 'Notrutschenpakete']
});
const ANIM = { doors: [], cargo: [], slats: [], kru: [], flaps: [], flaperon: [], ail: [], spoil: [], elev: [], ths: [], rud: [] };
(function () {
  const mIn = c.m(0xd2ccc0, { rough: 0.7, side: T.BackSide }); FUS.doorMat = [SKIN_N, SKIN].map(S => c.m(0xffffff, paint({ map: S.tex })));
  SIDES.forEach(side => DOORS.forEach(d => {
    const g = new T.Group(); c.g.add(g);
    /* Der Ausschnitt in der Haut liegt zwischen zwei Höhen; im verjüngten Heck gehört dazu an jeder Stelle ein anderer Umfangswinkel */
    const xs = range(d.x - d.w / 2, d.x + d.w / 2, 6), tt = (xx, v) => lerp(tOf(xx, d.y0, side), tOf(xx, d.y1, side), v), UV = d.x < XN ? noseUV : skinUV;
    const geo = gridGeo(xs, range(0, 1, 14), (xx, v) => fpt(xx, tt(xx, v), 0.004), { flip: side < 0, uv: (xx, v) => UV(xx, tt(xx, v)) });
    c.add(geo, FUS.doorMat[d.x < XN ? 0 : 1], g, 'Tür ' + d.n + (side > 0 ? ' links' : ' rechts')); c.add(geo, mIn, g, 'Tür ' + d.n);
    ANIM.doors.push({ g, w: d.w, side });
  }));
  const mC = FUS.doorMat[1];   // Frachttüren tragen die Hauttextur: Band und dunkler Bauch laufen über sie hinweg
  CARGO.forEach(d => {
    const tTop = tOf((d.x0 + d.x1) / 2, d.y1, -1), A = fv3(d.x0, tTop, 0.01), B = fv3(d.x1, tTop, 0.01);
    const p = pivot(c.g, B, A); const vs = range(0, 1, 10), tt = (xx, v) => lerp(tOf(xx, d.y0, -1), tOf(xx, d.y1, -1), v);
    c.add(gridGeo(range(d.x0, d.x1, 6), vs, (xx, v) => fpt(xx, tt(xx, v), 0.004), { flip: true, uv: (xx, v) => skinUV(xx, tt(xx, v)) }), mC, p.inner, d.nm);
    c.add(gridGeo(range(d.x0, d.x1, 6), vs, (xx, v) => fpt(xx, tt(xx, v), 0.004), { flip: true }), mIn, p.inner, d.nm);
    ANIM.cargo.push(p);
  });
})();

c = comp({
  id: 'verkleidung', name: 'Flügel-Rumpf-Verkleidung', short: 'Verkleidung', cat: 'Struktur', ata: '53', color: 0xdfe3e7, cast: true, recv: true, clip: true, anchor: [34, -3.2, 2.6],
  text: 'Die grosse Bauchverkleidung glättet den Übergang zwischen Flügel und Rumpf. Darunter liegen der Mittelflügelkasten, die Fahrwerksschächte, die Klimaaggregate (Packs) und viele Leitungen. Sie besteht aus leichten Verbund-Paneelen und trägt keine Lasten.',
  facts: [['Länge', 'ca. 22 m'], ['Werkstoff', 'Verbund-Sandwich'], ['Darunter', 'Mittelflügelkasten, Hauptfahrwerksschacht, Packs']],
  parts: ['Bauchverkleidung', 'Wartungsklappen']
});
(function () {
  /* Umriss aus der Boeing-Seitenansicht: Bauch bis 0,25 m unter dem Rumpf, hinten läuft die Verkleidung in eine Spitze aus */
  const yb = pchip([[23.9, -3.0], [26.1, -3.16], [28.9, -3.29], [32.2, -3.34], [41.8, -3.34], [44.3, -3.15], [45.8, -2.85], [46.8, -2.5]]);
  const yt = pchip([[23.9, -1.15], [40.3, -1.15], [42.8, -1.45], [44.8, -1.9], [46.8, -2.32]]);
  const wd = pchip([[23.9, 2.3], [26.1, 2.8], [28.9, 3.26], [32.2, 3.42], [41.8, 3.42], [44.3, 3.2], [45.8, 2.75], [46.8, 2.12]]);
  const secs = stepsBy(23.9, 46.8, 0.35).map(x => ({ x, y0: yb(x), y1: yt(x), w: wd(x) }));
  const g = loft(secs, 2.4, 48);
  c.add(g, c.m(NIGHT, paint()), null, 'Bauchverkleidung');
})();
