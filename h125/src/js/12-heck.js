/* H125, Teil 12: Heckausleger, Abdeckung der Heckrotorwelle, Seitenleitwerk, Höhenflosse, Kufenlandegestell. */
const TRH = { x: -6.05, y: 1.985, z: 0.40 };                    // Nabe des Heckrotors (rechts am Ausleger)
const MGBIN = { y: 2.025 }, TDY = 1.985;                         // Höhe der Welle Triebwerk–Hauptgetriebe und der Heckrotorwelle
const SERVO = { az: [180, 60, 300], r: 0.235 };                 // drei Hauptzylinder: vorn, hinten links, hinten rechts
const BOOM = { top: x => lerp(1.79, 1.875, clamp((-1.40 - x) / 5.8, 0, 1)), bot: x => lerp(1.125, 1.80, clamp((-1.40 - x) / 5.8, 0, 1)) };
(function () {
  const B = P_BOOM.g, skin3 = [MAT.red, MAT.white, MAT.grey];
  const bp = (x, th) => { const e = x < -7.05 ? Math.sqrt(Math.max(0, 1 - ((-7.05 - x) / 0.16) ** 2)) : 1, t = BOOM.top(x), b = BOOM.bot(x), c = (t + b) / 2, h = (t - b) / 2 * e, w = Math.min(0.335, h * 1.02); return V(x, c + h * Math.cos(th), w * Math.sin(th)); };
  const us = []; for (let i = 0; i <= 70; i++) us.push(lerp(-1.40, -7.04, i / 70)); for (let i = 1; i <= 8; i++) us.push(-7.05 - 0.159 * Math.sin(i / 8 * PI / 2));
  const vs = []; for (let j = 0; j < 72; j++) vs.push(j / 72 * TAU);
  let t = sheet(bp, us, vs, true), s;
  const add = (g, t, m, off, rev) => { if (t.length) g.add(mesh(geoOf(t, off, rev), m)); };
  [-2.42, -3.05, -4.49, -5.60].forEach(x => { [s, t] = split(t, p => Math.abs(p.x - x) - 0.003); add(B, s, MAT.seam); });
  /* unten grau mit weisser Linie, läuft nach hinten aus */
  const f = p => p.y - lerp(1.30, 1.83, clamp((-1.40 - p.x) / 4.6, 0, 1)); [s, t] = split(t, f); add(B, s, MAT.grey); [s, t] = split(t, p => f(p) - 0.028); add(B, s, MAT.white); add(B, t, MAT.red);
  /* Aussenrohre: VOR-Antennen, Sporn unten, Griffrohr */
  [1, -1].forEach(sd => { const x0 = -4.49 + 0.55, y0 = 1.62; const P = rline([[x0 + 0.2, y0, sd * 0.16], [x0 + 0.2, y0, sd * 0.36], [x0 - 0.22, y0 + 0.0, sd * 0.36], [x0 - 0.22, y0, sd * 0.16]], 0.05); B.add(mesh(sweep(P, 0.007, 6), MAT.white)); });
  B.add(rod(V(-3.5, 1.38, 0), V(-3.72, 1.05, 0), 0.006, MAT.black, 6, 0.003));
  /* Kennzeichen */
  const bz = (x, y) => { const a = BOOM.top(x), b = BOOM.bot(x), h = (a - b) / 2, k = clamp((y - (a + b) / 2) / h, -1, 1); return Math.min(0.335, h * 1.02) * Math.sqrt(1 - k * k); };
  [1, -1].forEach(sd => B.add(P_FUS.decal('HB-ATPL', -1.70, -2.95, 1.475, 1.745, bz, sd, '#f4f6f7')));

  /* Abdeckung der Welle auf dem Ausleger, davor die Hutze hinter dem Triebwerk */
  const D = P_DCOV.g, cap = (x, v) => { const h = lerp(2.125, 2.075, clamp((-1.5 - x) / 4.1, 0, 1)), w = lerp(0.150, 0.095, clamp((-1.5 - x) / 4.1, 0, 1)), a = (v - 0.5) * PI, b = BOOM.top(x) - 0.03, k = Math.cos(a); return V(x, b + (h - b) * Math.pow(k, 0.55), w * Math.sign(a) * Math.pow(Math.abs(Math.sin(a)), 0.7)); };
  const mk = (x0, x1, mat, n) => { const u = [], v = []; for (let i = 0; i <= n; i++) u.push(lerp(x0, x1, i / n)); for (let j = 0; j <= 20; j++) v.push(0.0001 + j / 20 * 0.9998); D.add(mesh(geoOf(sheet(cap, u, v, false)), mat)); };
  mk(-1.52, -2.02, MAT.red, 5); mk(-2.02, -2.20, MAT.grey, 2); mk(-2.20, -3.05, MAT.grey, 6); mk(-3.053, -4.49, MAT.red, 8); mk(-4.493, -5.58, MAT.red, 8);
  [-1.55, -2.10, -2.62, -3.05, -3.75, -4.49, -5.05].forEach(x => { const r = sheet((u, v) => { const p = cap(u, v); p.y += 0.004; p.z *= 1.03; return p; }, [x + 0.012, x - 0.012], [...Array(17).keys()].map(j => 0.0001 + j / 16 * 0.9998), false); D.add(mesh(geoOf(r), MAT.dark)); });
  /* Verkleidung vor dem Heckrotorgetriebe */
  const fr = []; [[-5.56, 0.05, 0.09], [-5.62, 0.115, 0.13], [-5.80, 0.135, 0.15], [-6.05, 0.13, 0.15], [-6.22, 0.10, 0.13], [-6.36, 0.03, 0.05]].forEach(([x, w, h]) => { const r = []; for (let j = 0; j < 24; j++) { const a = j / 24 * TAU; r.push(V(x, 1.955 + h * Math.cos(a), w * Math.sin(a))); } fr.push(r); }); D.add(mesh(loft(fr, { solid: true, capA: true, capB: true }), MAT.red));

  /* Profile: Dicke nach NACA vierstellig */
  const naca = (x, t) => 5 * t * (0.2969 * Math.sqrt(x) - 0.1260 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1015 * x ** 4);
  const foilRing = (at, t, cam) => { const r = [], N = 18; for (let i = 0; i <= N; i++) { const x = (1 - Math.cos(i / N * PI)) / 2; r.push(at(1 - x, naca(1 - x, t) + (cam || 0) * 4 * x * (1 - x))); } for (let i = 1; i < N; i++) { const x = (1 - Math.cos(i / N * PI)) / 2; r.push(at(x, -naca(x, t) + (cam || 0) * 4 * x * (1 - x))); } return r; };
  window.H125foil = { naca, foilRing };
  /* Seitenflosse oben und unten: Umriss aus der Zeichnung */
  const FN = P_FIN.g, fin = (P, t) => { const rings = P.map(([le, te, y]) => foilRing((x, h) => V(lerp(le, te, x), y, h * (le - te)), t)); return mesh(loft(rings, { solid: true, capA: true, capB: true }), MAT.red); };
  const up = (k) => [lerp(-6.18, -7.10, k), lerp(-6.80, -7.41, k), lerp(1.86, 3.264, k)], lo = k => [lerp(-6.10, -6.50, k), lerp(-6.80, -6.83, k), lerp(1.74, 1.03, k)];
  FN.add(fin([0, .25, .5, .75, 1].map(up), 0.115)); FN.add(fin([0, .5, 1].map(lo), 0.10));
  /* Rippen auf der Hinterkante wie beim Original */
  for (let i = 0; i < 17; i++) { const k = 0.12 + i * 0.05, [le, te, y] = up(k), c = le - te; [1, -1].forEach(sd => FN.add(rod(V(te + 0.05, y, sd * (naca(1 - 0.05 / c, .115) * c + 0.002)), V(te + c * 0.62, y, sd * (naca(0.38, .115) * c + 0.0015)), 0.0045, MAT.red, 5))); }
  for (let i = 0; i < 6; i++) { const k = 0.15 + i * 0.14, [le, te, y] = lo(k), c = le - te; [1, -1].forEach(sd => FN.add(rod(V(te + 0.04, y, sd * (naca(0.93, .10) * c + 0.002)), V(te + c * 0.55, y, sd * (naca(0.45, .10) * c + 0.0015)), 0.0045, MAT.red, 5))); }
  const wb = (k0, k1) => { const rr = [k0, (k0 + k1) / 2, k1].map(up).map(([le, te, y]) => foilRing((x, h) => V(lerp(le, te, x), y, h * (le - te) * 1.03 + Math.sign(h) * 0.0012), .115)); FN.add(mesh(loft(rr, {}), MAT.white)); }; wb(0.62, 0.68); wb(0.71, 0.73);
  /* Hecksporn und Schutzbügel unter dem Heckrotor */
  FN.add(rod(V(-6.62, 1.045, 0), V(-6.98, 0.83, 0), 0.020, MAT.red, 10, 0.015)); FN.add(box(0.12, 0.014, 0.06, MAT.red, -7.02, 0.822, 0));
  FN.add(mesh(sweep(rline([[-5.58, 1.63, 0], [-5.66, 1.25, 0], [-5.95, 0.97, 0], [-6.52, 1.05, 0]], 0.25, 8), 0.017, 8), MAT.red));

  /* Höhenflosse: Profil mit Wölbung nach unten, erzeugt Abtrieb am Heck */
  const ST = P_STAB.g, sec = (z, c, x) => foilRing((u, h) => V(x - u * c, 1.63 + h * c, z), .13, -0.035), zz = [-1.265, -1.24, -0.6, 0, 0.6, 1.24, 1.265];
  ST.add(mesh(loft(zz.map(z => sec(z, Math.abs(z) > 1.25 ? 0.44 : 0.47, -4.50)), { solid: true, capA: true, capB: true }), MAT.red));
  [1, -1].forEach(sd => { ST.add(mesh(loft([sec(sd * 0.98, 0.474, -4.498), sec(sd * 1.23, 0.474, -4.498)].map(r => r.map(p => V(p.x, 1.63 + (p.y - 1.63) * 1.04, p.z))), {}), MAT.white)); for (let i = 0; i < 11; i++) { const z = sd * (0.26 + i * 0.066); ST.add(rod(V(-4.94, 1.632, z), V(-4.70, 1.645, z), 0.004, MAT.red, 5)); } });

  /* ---------- Kufen: hohes Gestell mit langem Tritt ---------- */
  const K = P_SKID.g, ZS = 1.10, r = 0.042;
  [1, -1].forEach(sd => {
    const tube = rline([[-0.74, r + 0.005, sd * ZS], [1.50, r + 0.005, sd * ZS], [2.06, 0.43, sd * ZS]], 0.16, 8); K.add(mesh(sweep(tube, r, 14), MAT.skid));
    K.add(ball(r, MAT.skid, -0.74, r + 0.005, sd * ZS, 12));
    K.add(box(1.7, 0.012, 0.075, MAT.steel, 0.45, 0.007, sd * ZS)); K.add(rod(V(-0.70, 0.014, sd * ZS), V(-1.03, 0.012, sd * ZS), 0.010, MAT.steel, 8));   // Verschleissschuhe und Federstahl am Ende
    [[0.86, 0.36, 0.70], [-0.52, 0.32, 0.86]].forEach(([x, z0, y0], i) => {
      K.add(mesh(sweep(rline([[x, y0 + 0.03, 0], [x, y0 + 0.02, sd * z0], [x, 0.66, sd * (ZS - 0.12)], [x, 0.09, sd * ZS]], 0.34, 10), 0.037, 12), MAT.skid));
      K.add(rod(V(x, 0.03, sd * ZS), V(x, 0.20, sd * (ZS - 0.01)), 0.056, MAT.skid, 14, 0.042)); K.add(rod(V(x - 0.075, r, sd * ZS), V(x + 0.075, r, sd * ZS), 0.050, MAT.dark, 14));
      K.add(box(0.12, 0.05, 0.10, MAT.dark, x, y0 + 0.03, sd * (z0 - 0.03)));
    });
    /* Tritt auf den Querrohren */
    K.add(box(2.62, 0.026, 0.115, MAT.skid, 0.77, 0.435, sd * (ZS - 0.02))); K.add(box(2.40, 0.006, 0.10, MAT.grip, 0.74, 0.451, sd * (ZS - 0.02)));
    const g = new T.Shape(); g.moveTo(2.08, 0.45); g.lineTo(1.72, 0.45); g.lineTo(1.74, 0.21); g.lineTo(1.80, 0.21); g.closePath(); const h = new T.Path(); h.absarc(1.88, 0.37, 0.028, 0, TAU, true); g.holes.push(h); const gg = new T.ExtrudeGeometry(g, { depth: 0.012, bevelEnabled: false }); gg.translate(0, 0, sd * (ZS - 0.0) - 0.006); K.add(mesh(gg, MAT.skid));
  });
})();
