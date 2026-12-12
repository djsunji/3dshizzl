/* Cessna 172, Teil 10: Zelle. Rumpf mit Fenstern und Türen, Motorhaube, Flügel mit Klappen und Querrudern, Streben, Leitwerk, Fahrwerk, Propeller, Kabine.
   Ursprung: Brandschott (x = 0) auf Höhe der Kurbelwellenachse (y = 0), Flugzeugmitte z = 0. Masse nach den veröffentlichten Daten der 172S, Konturen angenähert. */

/* ---------- Rumpfquerschnitt ---------- */
/* x, Unterkante, grösste halbe Breite und ihre Höhe, halbe Breite und Höhe der Gürtellinie, Oberkante, Anteil der geraden Seitenwand am Aufbau */
const FUS = [
  [0.97, -0.27, 0.33, -0.04, 0.30, 0.10, 0.19, 0.3], [0.94, -0.305, 0.385, -0.045, 0.355, 0.12, 0.225, 0.3], [0.88, -0.34, 0.42, -0.05, 0.395, 0.135, 0.245, 0.3],
  [0.60, -0.41, 0.48, -0.07, 0.46, 0.17, 0.29, 0.3], [0.30, -0.45, 0.515, -0.09, 0.50, 0.20, 0.31, 0.3], [0.0, -0.48, 0.535, -0.12, 0.52, 0.22, 0.32, 0.3],
  [-0.08, -0.50, 0.54, -0.13, 0.525, 0.22, 0.325, 0.35], [-0.36, -0.585, 0.555, -0.18, 0.545, 0.13, 0.545, 0.64], [-0.62, -0.64, 0.56, -0.22, 0.55, 0.12, 0.75, 0.8],
  [-1.20, -0.66, 0.56, -0.24, 0.55, 0.12, 0.76, 0.8], [-2.10, -0.62, 0.53, -0.20, 0.52, 0.13, 0.75, 0.8], [-2.25, -0.60, 0.52, -0.18, 0.51, 0.14, 0.74, 0.78],
  [-2.95, -0.50, 0.42, -0.08, 0.40, 0.25, 0.47, 0.45], [-3.50, -0.42, 0.34, -0.02, 0.32, 0.24, 0.41, 0.3], [-4.50, -0.26, 0.22, 0.04, 0.20, 0.19, 0.31, 0.3],
  [-5.40, -0.10, 0.11, 0.09, 0.10, 0.15, 0.24, 0.3], [-5.86, -0.02, 0.045, 0.10, 0.04, 0.13, 0.21, 0.3]
];
function fusAt(x) {
  if (x >= FUS[0][0]) return FUS[0];
  for (let i = 1; i < FUS.length; i++) if (x >= FUS[i][0]) { const a = FUS[i - 1], b = FUS[i], t = (x - a[0]) / (b[0] - a[0]); return a.map((v, k) => lerp(v, b[k], t)); }
  return FUS[FUS.length - 1];
}
const LW = [0.30, 0.52, 0.64, 1];           // Teilung der unteren Seitenwand: zwischen 0.30 und 0.64 liegen die beiden Farbstreifen
/* Punkt k (0 = unten Mitte, 20 = oben Mitte) des halben Querschnitts als [z, y] */
function fusPt(f, k) {
  const yBot = f[1], wM = f[2], yM = f[3], wB = f[4], yB = f[5], yT = f[6], fw = f[7];
  if (k <= 7) { const b = k / 7 * PI / 2; return [wM * Math.pow(Math.sin(b), 2 / 3), yM - (yM - yBot) * Math.pow(Math.cos(b), 2 / 3)]; }
  if (k <= 11) { const t = LW[k - 8]; return [lerp(wM, wB, t), lerp(yM, yB, t)]; }
  const yW = yB + fw * (yT - yB), wW = wB - 0.10 * (yW - yB);
  if (k <= 14) { const t = (k - 11) / 3; return [lerp(wB, wW, t), lerp(yB, yW, t)]; }
  const a = (k - 14) / 6 * PI / 2; return [wW * Math.pow(Math.cos(a), 2 / 2.6), yW + (yT - yW) * Math.pow(Math.sin(a), 2 / 2.6)];
}
/* Ring aus 40 Punkten an der Stelle x; scale verkleinert ihn um die Rumpfachse (Brandschott, Haubennase) */
function fusRing(x, scale) { const f = fusAt(x), r = [], s = scale || 1; for (let j = 0; j < 40; j++) { const k = j <= 20 ? j : 40 - j, p = fusPt(f, k); r.push(V(x, p[1] * s, (j <= 20 ? 1 : -1) * p[0] * s)); } return r; }
const fusTop = x => fusAt(x)[6], fusBot = x => fusAt(x)[1];
const sideQ = j => j < 20 ? j : 39 - j;      // Feld der Seitenlinie zu Feld j des Rings
const DOOR = [-1.20, -0.36];

/* ---------- Rumpf, Türen, Motorhaube ---------- */
const P_FUS = part('fuselage', 'airframe');
(function () {
  const xs = [0, -0.08, -0.17, -0.265, -0.36, -0.49, -0.62, -0.9, -1.20, -1.30, -1.7, -2.10, -2.25, -2.48, -2.72, -2.95, -3.2, -3.5, -4.0, -4.5, -5.0, -5.4, -5.65, -5.86];
  const rings = xs.map(x => fusRing(x));
  const paintOf = q => q === 8 ? 1 : q === 9 ? 2 : 0;
  const mats = (i, j) => {
    const xm = (xs[i] + xs[i + 1]) / 2, q = sideQ(j);
    if (xm < DOOR[1] && xm > DOOR[0] && q >= 7 && q <= 13) return -1;
    if (xm < -0.08 && xm > -0.62 && q >= 11) return 3;
    if (xm < -1.30 && xm > -2.10 && q >= 11 && q <= 13) return 3;
    if (xm < -2.25 && xm > -2.95 && q >= 11) return 3;
    return paintOf(q);
  };
  const g = loft(rings, { mats: mats, capB: 0 });
  const m = mesh(g, [MAT.white, MAT.blue, MAT.sky, MAT.glass]); P_FUS.g.add(m);
  /* Türen: dieselben Felder als eigene Körper mit Scharnier an der Vorderkante */
  const dx = xs.filter(x => x <= DOOR[1] && x >= DOOR[0]);
  const p = part('doors', 'airframe'); p.hinges = {};
  [1, -1].forEach(s => {
    const rr = dx.map(x => { const f = fusAt(x), r = []; for (let k = 7; k <= 14; k++) { const q = fusPt(f, k); r.push(V(x, q[1], s * q[0])); } return r; });
    const f0 = fusAt(DOOR[1]), a = fusPt(f0, 7), b = fusPt(f0, 14);
    const h = hinge(V(DOOR[1], a[1], s * a[0]), V(DOOR[1], b[1], s * b[0]), V(1, 0, 0));
    const dg = h.add(loft(rr, { open: true, mats: (i, j) => j >= 4 ? 3 : j === 1 ? 1 : j === 2 ? 2 : 0 }));
    h.pivot.add(mesh(dg, [MAT.white, MAT.blue, MAT.sky, MAT.glass])); p.g.add(h.g); p.hinges[s] = h;
  });
  /* Fensterpfosten vorn */
  [1, -1].forEach(s => { const f0 = fusAt(-0.36), f1 = fusAt(-0.62), a = fusPt(f0, 11), b = fusPt(f1, 14); P_FUS.g.add(rod(V(-0.355, a[1], s * (a[0] + 0.002)), V(-0.625, b[1], s * (b[0] + 0.002)), 0.017, MAT.white, 8)); });
  /* Brandschott und Kabinenboden */
  const fw = part('firewall', 'airframe');
  fw.g.add(mesh(loft([fusRing(0.004, 0.985), fusRing(-0.004, 0.985)], { capA: true, capB: true }), M(0xb9bec4, { roughness: 0.3, metalness: 0.95, side: T.DoubleSide })));
  const fl = part('floor', 'cabin');
  fl.g.add(box(2.85, 0.02, 0.96, MAT.floor, -1.45, -0.44, 0));
  fl.g.add(box(0.02, 0.62, 0.9, MAT.floor, -2.92, -0.1, 0));
})();
const P_COWL = part('cowl', 'airframe');
(function () {
  const xs = [0.97, 0.94, 0.88, 0.74, 0.6, 0.45, 0.3, 0.15, 0.0], rings = xs.map(x => fusRing(x));
  const nose = fusRing(0.985, 0.8);
  const g = loft([nose].concat(rings), { mats: (i, j) => { const q = sideQ(j); return i > 0 && q === 8 ? 1 : i > 0 && q === 9 ? 2 : 0; }, capA: 0 });
  P_COWL.g.add(mesh(g, COWLS));
  const hole = (y, z, w, h) => { const m = mesh(new T.CircleGeometry(0.5, 20), MAT.black, 0.9875, y, z); m.scale.set(w, h, 1); m.rotation.y = PI / 2; P_COWL.g.add(m); };
  hole(0.035, 0.185, 0.16, 0.11); hole(0.035, -0.185, 0.16, 0.11); hole(-0.215, 0, 0.17, 0.055);
})();

/* ---------- Tragflügel ---------- */
const WING = { root: 0.50, brk: 2.55, tip: 5.30, flap: [0.62, 2.55, 0.70], ail: [2.55, 5.22, 0.76], c0: 1.63, c1: 1.13, xLE: -0.62, yLE: 0.688, dih: 1.73 * D2R };
function wingSec(z) {
  const a = Math.abs(z), t = clamp((a - WING.brk) / (WING.tip - WING.brk), 0, 1.1);
  return { c: WING.c0 - (WING.c0 - WING.c1) * t, x: WING.xLE - 0.15 * t, y: WING.yLE + a * Math.tan(WING.dih), inc: (1.5 - 3 * (a - 0.5) / 4.8) * D2R };
}
const N24 = { m: 0.02, p: 0.4, t: 0.12 };
function foilY(f, x, up) {
  const yt = 5 * f.t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1036 * x * x * x * x);
  const yc = f.m ? (x < f.p ? f.m / (f.p * f.p) * (2 * f.p * x - x * x) : f.m / ((1 - f.p) * (1 - f.p)) * (1 - 2 * f.p + 2 * f.p * x - x * x)) : 0;
  return yc + (up ? yt : -yt);
}
/* Punkt auf dem Flügel: Spannweitenlage z (mit Vorzeichen), Tiefe xc (0 Nase bis 1 Hinterkante), up oben oder unten, k Dickenfaktor */
function wingPt(z, xc, up, k, off) {
  const s = wingSec(z), yc = foilY(N24, xc, up) * (k == null ? 1 : k) + (off || 0) / s.c, ci = Math.cos(s.inc), si = Math.sin(s.inc);
  return V(s.x - s.c * (xc * ci + yc * si), s.y + s.c * (-xc * si + yc * ci), z);
}
/* Ring um den Profilabschnitt [a, b]; bei a > 0 mit runder Nase davor */
function wingRing(z, a, b, k) {
  const r = [], n = 9;
  for (let i = 0; i <= n; i++) r.push(wingPt(z, lerp(b, a, (1 - Math.cos(i / n * PI)) / 2), true, k));
  if (a > 0) { const u = wingPt(z, a, true, k), l = wingPt(z, a, false, k), f = wingPt(z, a - 0.02, true, k).sub(u).normalize().multiplyScalar(u.distanceTo(l) * 0.45); for (let i = 0; i < 3; i++) r.push(u.clone().lerp(l, (i + 1) / 4).addScaledVector(f, i === 1 ? 1 : 0.72)); }
  for (let i = a > 0 ? 0 : 1; i <= n; i++) r.push(wingPt(z, lerp(a, b, (1 - Math.cos(i / n * PI)) / 2), false, k));
  return r;
}
const P_WINGS = part('wings', 'airframe'), P_FLAPS = part('flaps', 'ctl'), P_AILS = part('ailerons', 'ctl');
P_FLAPS.hinges = {}; P_AILS.hinges = {};
[1, -1].forEach(s => {
  const W = P_WINGS.g, seg = (z0, z1, a, b, mat, cap) => mesh(loft([wingRing(s * z0, a, b), wingRing(s * z1, a, b)], { capA: cap ? true : null, capB: cap ? true : null }), mat);
  W.add(seg(WING.root, WING.flap[0], 0, 1, MAT.white, true));
  W.add(seg(WING.flap[0], WING.flap[1], 0, WING.flap[2], MAT.white, true));
  W.add(seg(WING.ail[0], WING.ail[1], 0, WING.ail[2], MAT.white, true));
  /* Randbogen */
  const tipR = [[WING.ail[1], 1], [5.36, 1], [5.44, 0.72], [5.49, 0.36], [5.51, 0.06]].map(q => wingRing(s * q[0], 0, 1, q[1]));
  W.add(mesh(loft(tipR, { capA: true, capB: true }), MAT.blue));
  /* Klappe und Querruder, Achse immer nach +Z: positive Drehung = Hinterkante nach unten */
  const mov = (p, z0, z1, cut, col) => {
    const zi = s * z0, zo = s * z1, A = wingPt(s > 0 ? zi : zo, cut, true, 0), B = wingPt(s > 0 ? zo : zi, cut, true, 0), h = hinge(A, B, V(1, 0, 0));
    h.pivot.add(mesh(h.add(loft([wingRing(zi, cut, 1), wingRing(zo, cut, 1)], { capA: true, capB: true })), col)); p.g.add(h.g); p.hinges[s] = h;
  };
  mov(P_FLAPS, WING.flap[0] + 0.01, WING.flap[1] - 0.01, WING.flap[2], MAT.surf);
  mov(P_AILS, WING.ail[0] + 0.01, WING.ail[1] - 0.01, WING.ail[2], MAT.surf);
});
/* Strebe mit tropfenförmigem Querschnitt */
function faired(a, b, chord, thick, mat) {
  const d = b.clone().sub(a).normalize(), X = V(1, 0, 0), n = d.clone().cross(X).normalize(), ring = c => { const r = []; for (let i = 0; i < 14; i++) { const u = i / 14 * TAU; r.push(c.clone().addScaledVector(X, Math.cos(u) * chord / 2).addScaledVector(n, Math.sin(u) * thick / 2)); } return r; };
  return mesh(loft([ring(a), ring(b)], { capA: true, capB: true }), mat);
}
const P_STRUT = part('struts', 'airframe');
[1, -1].forEach(s => { P_STRUT.g.add(faired(V(-0.99, -0.50, s * 0.535), wingPt(s * 2.50, 0.42, false).add(V(0, 0.01, 0)), 0.115, 0.04, MAT.white)); });

/* ---------- Leitwerk ---------- */
const S09 = { m: 0, p: 0, t: 0.085 };
const HT = { z0: 0.03, z1: 1.725, xh: -5.88, y: 0.2 };
function htSec(z) { const t = Math.abs(z) / HT.z1; return { le: lerp(-5.05, -5.53, t), c: lerp(1.25, 0.72, t) }; }
const htCut = z => (htSec(z).le - HT.xh) / htSec(z).c;          // Scharnierlinie des Höhenruders gerade, quer zum Rumpf
function htPt(z, xc, up) { const s = htSec(z); return V(s.le - s.c * xc, HT.y + s.c * foilY(S09, xc, up), z); }
function htRing(z, a, b) {
  const r = [], n = 7;
  for (let i = 0; i <= n; i++) r.push(htPt(z, lerp(b, a, (1 - Math.cos(i / n * PI)) / 2), true));
  if (a > 0) { const u = htPt(z, a, true), l = htPt(z, a, false), d = u.distanceTo(l) * 0.5; r.push(u.clone().lerp(l, 0.25).add(V(d * 0.75, 0, 0)), u.clone().lerp(l, 0.5).add(V(d, 0, 0)), u.clone().lerp(l, 0.75).add(V(d * 0.75, 0, 0))); }
  for (let i = a > 0 ? 0 : 1; i <= n; i++) r.push(htPt(z, lerp(a, b, (1 - Math.cos(i / n * PI)) / 2), false));
  return r;
}
const P_STAB = part('stabilizer', 'airframe'), P_ELEV = part('elevator', 'ctl'), P_TAB = part('trim-tab', 'ctl');
(function () {
  const hE = hinge(V(HT.xh, HT.y, -HT.z1), V(HT.xh, HT.y, HT.z1), V(1, 0, 0));
  P_ELEV.g.add(hE.g); P_ELEV.hinge = hE;
  const F = v => typeof v === 'function' ? v : () => v, C = htCut;
  const L = (z0, z1, a, b) => loft([htRing(z0, F(a)(z0), F(b)(z0)), htRing(z1, F(a)(z1), F(b)(z1))], { capA: true, capB: true });
  [1, -1].forEach(s => {
    P_STAB.g.add(mesh(L(s * HT.z0, s * 1.66, 0, C), MAT.white));
    P_STAB.g.add(mesh(loft([[1.66, 1], [1.705, 0.7], [1.725, 0.2]].map(q => { const r = htRing(s * q[0], 0, 1); r.forEach(p => { p.y = HT.y + (p.y - HT.y) * q[1]; }); return r; }), { capA: true, capB: true }), MAT.blue));
    if (s < 0) hE.pivot.add(mesh(hE.add(L(s * 0.06, s * 1.655, C, 1)), MAT.surf));
    else { hE.pivot.add(mesh(hE.add(L(0.06, 0.2, C, 1)), MAT.surf)); hE.pivot.add(mesh(hE.add(L(0.2, 0.95, C, 0.87)), MAT.surf)); hE.pivot.add(mesh(hE.add(L(0.95, 1.655, C, 1)), MAT.surf)); }
  });
  /* Trimmklappe am rechten Höhenruder, hängt am Ruder */
  const tA = htPt(0.2, 0.87, true).setY(HT.y).applyMatrix4(hE.inv), tB = htPt(0.95, 0.87, true).setY(HT.y).applyMatrix4(hE.inv), hT = hinge(tA, tB, V(1, 0, 0));
  const tg = L(0.205, 0.945, 0.87, 1); tg.applyMatrix4(hE.inv); hT.pivot.add(mesh(hT.add(tg), MAT.surfBlue)); P_TAB.hinge = hT;
  P_TAB.g.add(hT.g); hE.pivot.add(P_TAB.g);
})();
const VT = { y0: 0.2, y1: 1.47, cut: 0.64 };
function vtSec(y) { const t = (y - VT.y0) / (VT.y1 - VT.y0); return { le: lerp(-5.0, -6.2, t), c: lerp(1.42, 0.87, t) }; }
function vtPt(y, xc, side) { const s = vtSec(y); return V(s.le - s.c * xc, y, s.c * foilY(S09, xc, side > 0)); }
function vtRing(y, a, b) {
  const r = [], n = 7;
  for (let i = 0; i <= n; i++) r.push(vtPt(y, lerp(b, a, (1 - Math.cos(i / n * PI)) / 2), 1));
  if (a > 0) { const u = vtPt(y, a, 1), l = vtPt(y, a, -1), d = u.distanceTo(l) * 0.5; r.push(u.clone().lerp(l, 0.25).add(V(d * 0.75, 0, 0)), u.clone().lerp(l, 0.5).add(V(d, 0, 0)), u.clone().lerp(l, 0.75).add(V(d * 0.75, 0, 0))); }
  for (let i = a > 0 ? 0 : 1; i <= n; i++) r.push(vtPt(y, lerp(a, b, (1 - Math.cos(i / n * PI)) / 2), -1));
  return r;
}
const P_FIN = part('fin', 'airframe'), P_RUD = part('rudder', 'ctl');
(function () {
  P_FIN.g.add(mesh(loft([vtRing(VT.y0, 0, VT.cut), vtRing(1.40, 0, VT.cut)], { capA: true, capB: true }), MAT.white));
  P_FIN.g.add(mesh(loft([[1.40, 1], [1.45, 0.7], [1.47, 0.2]].map(q => { const r = vtRing(q[0], 0, 1); r.forEach(p => { p.z *= q[1]; }); return r; }), { capA: true, capB: true }), MAT.blue));
  /* Rückenflosse */
  const sh = new T.Shape(); sh.moveTo(-4.25, fusTop(-4.25) - 0.02); sh.lineTo(-5.38, 0.6); sh.lineTo(-5.42, fusTop(-5.42) - 0.02); sh.closePath();
  const dg = new T.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false }); dg.translate(0, 0, -0.015); P_FIN.g.add(mesh(dg, MAT.white));
  const h = hinge(vtPt(0.02, VT.cut, 1).setZ(0), vtPt(1.395, VT.cut, 1).setZ(0), V(1, 0, 0));
  h.pivot.add(mesh(h.add(loft([vtRing(0.02, VT.cut, 1), vtRing(1.395, VT.cut, 1)], { capA: true, capB: true })), MAT.surf));
  P_RUD.g.add(h.g); P_RUD.hinge = h;
  /* Schriftzug auf der Flosse, beidseitig */
  const tx = canvasTex(512, 128, (x, w, hh) => { x.clearRect(0, 0, w, hh); x.font = '800 92px Inter, "Segoe UI", system-ui, sans-serif'; x.textBaseline = 'middle'; x.fillStyle = '#0b2350'; x.fillText('ATPL', 8, 68); const a = x.measureText('ATPL').width; x.fillStyle = '#1e8ff0'; x.fillText('Ready', 8 + a, 68); });
  [1, -1].forEach(s => { const m = mesh(new T.PlaneGeometry(0.62, 0.155), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); const c = vtPt(0.82, 0.3, s); m.position.set(c.x, c.y, c.z + s * 0.004); m.rotation.y = s > 0 ? 0 : PI; m.raycast = function () {}; P_FIN.g.add(m); });
})();

/* ---------- Fahrwerk ---------- */
function tyreGeo(R, w, rim) {
  const p = [[rim, -w * 0.42], [R * 0.86, -w * 0.5], [R * 0.97, -w * 0.36], [R, -w * 0.14], [R, w * 0.14], [R * 0.97, w * 0.36], [R * 0.86, w * 0.5], [rim, w * 0.42]];
  return revolve(p, { axis: 'z', seg: 28, crease: 50 });
}
function wheel(R, w, rim) {
  const g = new T.Group();
  g.add(mesh(tyreGeo(R, w, rim), MAT.rubber));
  g.add(mesh(revolve([[0.018, -w * 0.3], [rim * 1.02, -w * 0.4], [rim * 1.02, w * 0.4], [0.018, w * 0.3]], { axis: 'z', seg: 20 }), MAT.alu));
  return g;
}
const MAINW = [V(-1.48, GROUND + 0.222, 1.265), V(-1.48, GROUND + 0.222, -1.265)], NOSEW = V(0.17, GROUND + 0.18, 0);
const P_MAIN = part('main-gear', 'gear'), P_BRAKE = part('brakes', 'gear'), P_NOSE = part('nose-gear', 'gear');
[1, -1].forEach((s, i) => {
  const c = MAINW[i], top = V(-1.45, -0.56, s * 0.40), low = V(-1.475, c.y + 0.015, s * 1.10);
  P_MAIN.g.add(rod(top, low, 0.036, MAT.white, 12, 0.026));
  P_MAIN.g.add(rod(low, V(c.x, c.y, s * 1.30), 0.02, MAT.steel, 10));
  P_MAIN.g.add(box(0.2, 0.012, 0.09, MAT.dark, -1.36, -0.73, s * 0.66));
  P_MAIN.g.add(rod(V(-1.44, -0.72, s * 0.66), V(-1.36, -0.735, s * 0.66), 0.008, MAT.dark, 6));
  const w = wheel(0.222, 0.16, 0.085); w.position.copy(c); P_MAIN.g.add(w);
  /* Scheibenbremse innen am Rad */
  P_BRAKE.g.add(rod(V(c.x, c.y, s * 1.165), V(c.x, c.y, s * 1.175), 0.09, MAT.steel, 24));
  const cal = box(0.07, 0.075, 0.05, MAT.s_hyd, c.x - 0.085, c.y + 0.02, s * 1.168); P_BRAKE.g.add(cal);
});
(function () {
  const top = V(0.055, -0.40, 0), mid = V(0.10, -0.66, 0), low = V(0.135, -0.86, 0), ax = low.clone().sub(top).normalize();
  P_NOSE.g.add(rod(top, mid, 0.034, MAT.white, 14));
  P_NOSE.g.add(rod(V(0.02, -0.36, 0.1), top, 0.014, MAT.steel, 8)); P_NOSE.g.add(rod(V(0.02, -0.36, -0.1), top, 0.014, MAT.steel, 8));
  const h = hinge(mid, low.clone().add(ax), V(1, 0, 0));            // drehbarer Unterteil: Achse entlang des Federbeins nach unten
  const L = o => { h.pivot.add(o); o.applyMatrix4(h.inv); return o; };
  L(rod(mid.clone().addScaledVector(ax, -0.1), low, 0.023, MAT.chrome, 14));
  L(rod(low, low.clone().add(V(0.02, -0.05, 0)), 0.036, MAT.white, 12));
  [1, -1].forEach(s => { L(rod(low.clone().add(V(0.02, -0.04, s * 0.03)), V(NOSEW.x, NOSEW.y, s * 0.085), 0.016, MAT.white, 8)); });
  L(rod(V(NOSEW.x, NOSEW.y, -0.09), V(NOSEW.x, NOSEW.y, 0.09), 0.012, MAT.steel, 8));
  /* Federbeinschere hinten */
  const sa = mid.clone().addScaledVector(ax, -0.02).add(V(-0.035, 0, 0)), sb = low.clone().add(V(-0.035, 0.02, 0)), sm = sa.clone().lerp(sb, 0.5).add(V(-0.075, 0, 0));
  L(rod(sa, sm, 0.009, MAT.steel, 6)); L(rod(sm, sb, 0.009, MAT.steel, 6));
  const w = wheel(0.18, 0.125, 0.07); w.position.copy(NOSEW); L(w);
  P_NOSE.g.add(h.g); P_NOSE.hinge = h;
  /* Flatterdämpfer */
  P_NOSE.g.add(rod(V(0.02, -0.52, 0.05), V(0.085, -0.58, 0.03), 0.012, MAT.dark, 8));
})();

/* ---------- Propeller und Haube ---------- */
const PROPX = 0.985;
const P_PROP = part('propeller', 'airframe');
const propSpin = new T.Group(); propSpin.position.set(PROPX, 0, 0); P_PROP.g.add(propSpin);
(function () {
  const CY = { m: 0.035, p: 0.4, t: 0.1 }, rs = [0.09, 0.16, 0.26, 0.4, 0.55, 0.7, 0.82, 0.91, 0.95, 0.965];
  const ring = (r, i) => {
    const t = (r - 0.09) / 0.875, c = i >= 8 ? [0.085, 0.05][i - 8] : lerp(0.105, 0.155, Math.sin(Math.min(t / 0.45, 1) * PI / 2)) * (t > 0.45 ? 1 - 0.42 * Math.pow((t - 0.45) / 0.55, 1.6) : 1);
    const th = lerp(0.3, 0.085, Math.pow(t, 0.55)), be = Math.min(Math.atan(1.52 / (TAU * r)), 58 * D2R), f = { m: CY.m, p: CY.p, t: th }, sb = Math.sin(be), cb = Math.cos(be), out = [], n = 7;
    const P = (xc, up) => { const yc = foilY(f, xc, up), u = 0.38 - xc; return V(c * (u * sb + yc * cb), r, c * (u * cb - yc * sb)); };
    for (let k = 0; k <= n; k++) out.push(P((1 + Math.cos(k / n * PI)) / 2, true));
    for (let k = 1; k < n; k++) out.push(P((1 - Math.cos(k / n * PI)) / 2, false));
    return out;
  };
  const bg = loft(rs.map(ring), { capA: true, capB: true, solid: true });
  const bm = M(0x1d2024, { roughness: 0.45, metalness: 0.35 }), pw = M(0xf1f3f5, { roughness: 0.3, metalness: 0.05, side: T.DoubleSide });
  const b1 = mesh(bg, bm), b2 = mesh(bg, bm); b2.rotation.x = PI; propSpin.add(b1, b2);
  /* weisse Blattspitzen */
  [0, PI].forEach(a => { const g = new T.Group(); g.rotation.x = a; const tp = mesh(loft(rs.slice(6).map((r, i) => ring(r, i + 6)), { capB: true }), pw); tp.scale.set(1.05, 1, 1.05); g.add(tp); propSpin.add(g); });
  const sp = []; for (let i = 0; i <= 12; i++) { const x = i / 12 * 0.235; sp.push([0.168 * Math.sqrt(Math.max(0, 1 - Math.pow(x / 0.235, 1.75))), x]); }
  sp.push([0, 0.235]); sp.unshift([0, -0.012], [0.168, -0.012]);
  propSpin.add(mesh(revolve(sp, { axis: 'x', seg: 32, crease: 60 }), pw));
  propSpin.add(mesh(revolve([[0.06, -0.045], [0.075, -0.045], [0.075, -0.012], [0.06, -0.012]], { axis: 'x', seg: 20 }), MAT.steel));
})();

/* ---------- Kabine: Instrumentenbrett, Steuerhörner, Pedale, Sitze, Bedienhebel ---------- */
const PANEL = { x: -0.47, y: 0.065, w: 1.04, h: 0.42, cv: document.createElement('canvas') };
PANEL.cv.width = 1280; PANEL.cv.height = 512;
PANEL.tex = new T.CanvasTexture(PANEL.cv); PANEL.tex.encoding = T.sRGBEncoding; PANEL.tex.anisotropy = 8;
const P_PANEL = part('panel', 'cabin'), P_YOKE = part('yokes', 'ctl'), P_PEDAL = part('pedals', 'ctl'), P_SEAT = part('seats', 'cabin'), P_QUAD = part('engine-controls', 'cabin');
const yokes = [], pedals = [], knob = {};
(function () {
  const pm = mesh(new T.PlaneGeometry(PANEL.w, PANEL.h), new T.MeshBasicMaterial({ map: PANEL.tex, toneMapped: false }), PANEL.x - 0.001, PANEL.y, 0); pm.rotation.y = -PI / 2; P_PANEL.g.add(pm);
  P_PANEL.g.add(box(0.03, PANEL.h, PANEL.w, MAT.panel, PANEL.x + 0.016, PANEL.y, 0));
  /* Blendschutz */
  const gs = new T.Shape(); gs.moveTo(-0.07, 0.315); gs.lineTo(-0.5, 0.3); gs.lineTo(-0.5, 0.275); gs.lineTo(-0.07, 0.29); gs.closePath();
  const gg = new T.ExtrudeGeometry(gs, { depth: 1.0, bevelEnabled: false }); gg.translate(0, 0, -0.5); P_PANEL.g.add(mesh(gg, MAT.black));
  [-1, 1].forEach(s => {
    const g = new T.Group(), z = s * 0.27;
    g.add(rod(V(0.22, 0, 0), V(-0.02, 0, 0), 0.012, MAT.chrome, 8));
    const u = new T.Group(); u.position.x = -0.03;
    u.add(box(0.025, 0.035, 0.2, MAT.black, 0, 0, 0)); u.add(box(0.03, 0.11, 0.032, MAT.black, 0, 0.045, 0.1)); u.add(box(0.03, 0.11, 0.032, MAT.black, 0, 0.045, -0.1));
    g.add(u); g.position.set(PANEL.x - 0.21, 0.0, z); P_YOKE.g.add(g); yokes.push({ g: g, u: u, x0: g.position.x });
    [-0.09, 0.09].forEach((dz, k) => { const p = new T.Group(); p.add(box(0.012, 0.13, 0.085, MAT.dark, 0, 0.065, 0)); p.add(rod(V(0, 0, 0), V(0.09, -0.02, 0), 0.008, MAT.steel, 6)); p.position.set(-0.2, -0.42, z + dz); p.rotation.z = -0.35; P_PEDAL.g.add(p); pedals.push({ g: p, side: k ? 1 : -1, x0: -0.2 }); });
    /* Sitze vorn, Sitzbank hinten */
    const seat = (x, zz, w) => { P_SEAT.g.add(box(0.44, 0.1, w, MAT.seat, x, -0.3, zz)); const b = box(0.09, 0.55, w, MAT.seat, x - 0.25, 0.0, zz); b.rotation.z = 0.16; P_SEAT.g.add(b); P_SEAT.g.add(box(0.07, 0.16, w * 0.5, MAT.seat, x - 0.3, 0.36, zz)); };
    seat(-0.98, z, 0.44); seat(-1.88, z * 0.93, 0.46);
  });
  /* Gas (schwarz), Gemisch (rot), Vergaservorwärmung, Klappenschalter, Trimmrad, Tankwahlschalter */
  const kn = (id, z, y, mat, r) => { const g = new T.Group(); g.add(rod(V(0, 0, 0), V(0.09, 0, 0), 0.006, MAT.chrome, 6)); g.add(rod(V(-0.035, 0, 0), V(0, 0, 0), r || 0.02, mat, 14)); g.position.set(PANEL.x - 0.04, y, z); P_QUAD.g.add(g); knob[id] = g; };
  kn('thr', 0.0, -0.105, MAT.black, 0.024); kn('mix', 0.085, -0.105, MAT.red, 0.02); kn('heat', -0.085, -0.105, MAT.dark, 0.016);
  const fl = new T.Group(); fl.add(box(0.05, 0.012, 0.03, MAT.white, -0.025, 0, 0)); fl.position.set(PANEL.x - 0.005, -0.1, 0.2); P_QUAD.g.add(fl); knob.flap = fl;
  const tw = new T.Group(); tw.add(mesh(new T.CylinderGeometry(0.075, 0.075, 0.018, 24), MAT.black)); tw.rotation.x = PI / 2; tw.position.set(-0.62, -0.3, 0.03); P_QUAD.g.add(tw); knob.trim = tw;
  const fs = new T.Group(); fs.add(mesh(new T.CylinderGeometry(0.045, 0.05, 0.02, 20), MAT.dark)); fs.add(box(0.075, 0.012, 0.02, MAT.red, 0.02, 0.016, 0)); fs.position.set(-0.78, -0.425, 0); P_QUAD.g.add(fs); knob.sel = fs;
})();
/* Stellung der Türen, Ruder und Klappen; Winkel in Grad */
function setSurfaces(c) {
  [1, -1].forEach(s => {
    const f = P_FLAPS.hinges[s].pivot, d = c.flap || 0; f.rotation.z = d * D2R; f.position.set(-0.26 * Math.pow(d / 30, 0.7), -0.055 * d / 30, 0);
    P_AILS.hinges[s].pivot.rotation.z = (s > 0 ? (c.roll > 0 ? -20 : -15) : (c.roll > 0 ? 15 : 20)) * c.roll * D2R;      // Rollen nach rechts: rechtes Querruder 20° hoch, linkes 15° runter
    byId.doors.hinges[s].pivot.rotation.z = (c.doors || 0) * 72 * D2R * s;
  });
  P_ELEV.hinge.pivot.rotation.z = -(c.pitch > 0 ? 28 : 23) * c.pitch * D2R;        // Ziehen: Höhenruder 28° hoch
  P_TAB.hinge.pivot.rotation.z = (c.trim > 0 ? 19 : 22) * c.trim * D2R;    // Trimmung «nose up»: Klappe nach unten
  P_RUD.hinge.pivot.rotation.z = 17 * c.yaw * D2R;
  P_NOSE.hinge.pivot.rotation.z = 10 * c.yaw * D2R;
  yokes.forEach(y => { y.g.position.x = y.x0 - 0.07 * c.pitch; y.u.rotation.x = c.roll * 1.2; });
  pedals.forEach(p => { p.g.position.x = p.x0 + 0.05 * c.yaw * p.side; p.g.rotation.z = -0.35 - (c.brake ? 0.28 : 0); });
  knob.trim.rotation.z = c.trim * 2.2;
}
