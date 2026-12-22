/* ====================== RUMPFHAUT: LACK UND AUSSCHNITTE ====================== */
const ANIM = { slats: [], flaps: [], tabs: [], ail: [], spoil: [], elev: [], rud: [], ths: [], gearM: [], gearN: null, mDoors: [], nDoorsF: [], doors: [], stairs: [], cargo: [], radome: null, rat: null, apuFlap: null, steer: null, wheels: [] };
/* Lackierung ATPLReady: weisser Rumpf, Schriftzug ATPL dunkelblau + Ready hellblau, Leitwerk fast schwarzblau mit weissem Ring und AR-Monogramm */
const LIV = { navy: '#081446', sky: '#0868e2', tail: '#0b1a47', night: '#0b1a47', white: '#f6f7f8' }, NIGHT = 0x0b1a47;
/* Lackierung «Horizont» (ATPLReady): nachtblauer Rumpfboden, darüber ein signalblaues Band, das hinter dem Flügel breiter wird,
   ansteigt und parallel zur Vorderkante der Seitenflosse über den Rücken ins Leitwerk läuft. HZ = Oberkante des dunklen Bodens */
const HZ = pchip([[1.6, -1.02], [2.6, -0.96], [4.0, -0.90], [7.0, -0.84], [12.0, -0.80], [18.0, -0.76], [22.0, -0.62], [25.0, -0.40], [27.0, 0.02], [28.4, 0.60], [29.6, 1.30], [30.6, 1.9], [37, 2.1]]);
const HZW = x => 0.06 + 0.24 * sstep(14, 27.0, x), NAVYH = 0x34508f, TAILH = 0x0b1424;
const FONT_LIV = '"Montserrat", "Helvetica Neue", Helvetica, Arial, sans-serif';
const FONT_D = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
/* Türen nach APM CSP C-020: Mitte x, Breite, Unter- und Oberkante, Seiten (+1 links, -1 rechts). Links vorn die Fluggasttür mit
   eingebauter Treppe, rechts gegenüber die kleinere Servicetür, über dem Flügel zwei Notausstiege je Seite. Hinten gibt es keine Kabinentür. */
const XRAD = 0.62;                        // Stoss Radom/Rumpf
const DOORS = [
  { n: 1, x: 4.22, w: 0.91, y0: FLOOR, y1: FLOOR + 1.78, s: [1], nm: 'Passenger door with airstair (left)' },
  { n: 3, x: 4.47, w: 0.61, y0: FLOOR + 0.02, y1: FLOOR + 1.24, s: [-1], nm: 'Service door (right)' },
  { n: 2, x: 16.96, w: 0.51, y0: FLOOR + 0.16, y1: FLOOR + 1.25, s: [1, -1], nm: 'Forward overwing exit' },
  { n: 2, x: 18.00, w: 0.51, y0: FLOOR + 0.16, y1: FLOOR + 1.25, s: [1, -1], nm: 'Aft overwing exit' }
];
const doorName = (d, side) => d.nm + (d.n === 2 ? (side > 0 ? ' left' : ' right') : '');
/* Frachttüren, alle links: zwei tief unter dem Boden, die grosse hinten auf Kabinenhöhe vor dem Triebwerk; das Scharnier liegt unten */
const CARGO = [{ x0: 9.02, x1: 10.09, y0: -1.27, y1: -0.80, nm: 'Forward cargo door' }, { x0: 11.87, x1: 12.94, y0: -1.27, y1: -0.80, nm: 'Centre cargo door' }, { x0: 25.10, x1: 26.19, y0: -0.68, y1: 0.16, nm: 'Aft cargo door' }];
const WIN = { y0: 0.27, y1: 0.59, w: 0.25 }, WINX = [];
for (let xx = 5.75; xx <= 24.9; xx += 0.79) if (!DOORS.some(d => Math.abs(xx - d.x) < d.w / 2 + 0.16)) WINX.push(xx);
/* Cockpitfenster der linken Seite als Eckpunkte: {x, y} auf der Rumpfseite, {x, z} auf dem Rücken.
   CRJ900: je Seite nur zwei Scheiben, die grosse Frontscheibe und ein Seitenfenster */
const CWIN = [
  [{ x: 1.70, z: 0.045 }, { x: 2.30, y: 0.395 }, { x: 2.70, y: 0.765 }, { x: 2.27, z: 0.045 }],
  [{ x: 2.42, y: 0.395 }, { x: 3.30, y: 0.395 }, { x: 3.40, y: 0.415 }, { x: 3.445, y: 0.47 }, { x: 3.445, y: 0.66 }, { x: 3.41, y: 0.73 }, { x: 3.33, y: 0.765 }, { x: 2.80, y: 0.765 }]
];
const cwPt = (p, side) => p.z != null ? V(p.x, yOfZ(p.x, p.z, true), p.z * side) : V(p.x, p.y, halfW(p.x, p.y) * side);
/* Station x, an der die Haut durch den Punkt (y, z) läuft (die Nase wird nach hinten breiter) */
const xOfYZ = (y, z) => { let a = 0.3, b = 5.0; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (halfW(m, y) >= Math.abs(z)) b = m; else a = m; } return b; };
/* Kante als Punktfolge auf der Haut: zwischen zwei Seitenpunkten in der Seitenansicht gerade, zwischen zwei Rückenpunkten
   in der Draufsicht, sonst (Ober- und Unterkante der Frontscheibe) in der Frontansicht gerade */
function cwEdge(a, b, side, n) {
  const A = cwPt(a, side), B = cwPt(b, side), R = [];
  for (let k = 0; k < n; k++) {
    const f = k / n;
    if (a.y != null && b.y != null) { const x = lerp(a.x, b.x, f), y = lerp(a.y, b.y, f); R.push(V(x, y, halfW(x, y) * side)); }
    else if (a.z != null && b.z != null) { const x = lerp(a.x, b.x, f), z = lerp(a.z, b.z, f); R.push(V(x, yOfZ(x, z, true), z * side)); }
    else { const y = lerp(A.y, B.y, f), z = lerp(A.z, B.z, f); R.push(V(xOfYZ(y, z), y, z)); }
  }
  return R;
}
/* Fensterebene (Schwerpunkt und Aussennormale der Eckpunkte) */
function cwPlane(W, side) {
  const P = W.map(p => cwPt(p, side)), c0 = P.reduce((m, p) => m.add(p), V(0, 0, 0)).multiplyScalar(1 / P.length);
  const nr = V(0, 0, 0); P.forEach((p, i) => nr.add(p.clone().sub(c0).cross(P[(i + 1) % P.length].clone().sub(c0)))); nr.normalize();
  if (nr.y * (c0.y - 0) + nr.z * c0.z < 0) nr.negate();
  return { P, c0, nr };
}
/* Fensterumriss, in der Fensterebene um d nach aussen versetzt (Gehrung an den Ecken); n Punkte je Kante */
function cwRing(W, side, d, n) {
  const { c0, nr } = cwPlane(W, side), P0 = cwPt(W[0], side), P1 = cwPt(W[1], side);
  const u = P1.clone().sub(P0); u.addScaledVector(nr, -u.dot(nr)).normalize(); const v = nr.clone().cross(u);
  const D = []; W.forEach((a, i) => D.push(...cwEdge(a, W[(i + 1) % W.length], side, n)));
  const Q = D.map(p => { const r = p.clone().sub(c0); return [r.dot(u), r.dot(v), r.dot(nr)]; });
  let a2 = 0; Q.forEach((q, i) => { const r = Q[(i + 1) % Q.length]; a2 += q[0] * r[1] - r[0] * q[1]; }); const sg = a2 > 0 ? 1 : -1;
  return Q.map((q, i) => {
    const a = Q[(i + Q.length - 1) % Q.length], b = Q[(i + 1) % Q.length], l1 = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1e-9, l2 = Math.hypot(b[0] - q[0], b[1] - q[1]) || 1e-9;
    const n1 = [sg * (q[1] - a[1]) / l1, -sg * (q[0] - a[0]) / l1], n2 = [sg * (b[1] - q[1]) / l2, -sg * (b[0] - q[0]) / l2];
    const m = [n1[0] + n2[0], n1[1] + n2[1]], lm = Math.hypot(m[0], m[1]) || 1e-9, k = d / Math.max(0.25, (m[0] * n1[0] + m[1] * n1[1]) / lm);
    return c0.clone().addScaledVector(u, q[0] + m[0] / lm * k).addScaledVector(v, q[1] + m[1] / lm * k).addScaledVector(nr, q[2]);
  });
}
const NLG_BAY = { x0: 0.98, x1: 2.72, xm: 2.02, hz: 0.29 }, MLG_BAY = { x0: 19.10, x1: 20.12, yTop: -0.74 };

const SKIN = (function () {
  const TW = LOW ? 2048 : 4096, TH = TW / 2, K = TW / 4096;
  const mk = col => { const c = document.createElement('canvas'); c.width = TW; c.height = TH; const q = c.getContext('2d'); q.fillStyle = col; q.fillRect(0, 0, TW, TH); return q; };
  const C = mk(LIV.white), A = mk('#fff'), G = mk('#000');
  const PX = x => x / LEN * TW, PY = t => (1 - (t + PI / 2) / TAU) * TH;
  const path = (q, pts) => { q.beginPath(); pts.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); q.closePath(); };
  const xy = (x, y, side) => [PX(x), PY(tOf(x, y, side))];
  const fill = (q, pts, col) => { path(q, pts); q.fillStyle = col; q.fill(); };
  const stroke = (q, pts, col, w) => { path(q, pts); q.strokeStyle = col; q.lineWidth = w * K; q.lineJoin = 'round'; q.stroke(); };
  /* Rechteck mit runden Ecken in (x, y) auf einer Rumpfseite */
  function rr(x0, x1, y0, y1, r, side) {
    const P = [], n = 5, arc = (cx, cy, a0) => { for (let i = 0; i <= n; i++) { const a = a0 + PI / 2 * i / n; P.push(xy(cx + r * Math.cos(a), cy + r * Math.sin(a), side)); } };
    arc(x1 - r, y1 - r, 0); arc(x0 + r, y1 - r, PI / 2); arc(x0 + r, y0 + r, PI); arc(x1 - r, y0 + r, 3 * PI / 2); return P;
  }
  /* Rechteck auf der Rumpfunterseite, symmetrisch oder seitlich versetzt (z0..z1) */
  /* Rechteck auf der Rumpfunterseite zwischen den seitlichen Abständen za > zb; über die Mittellinie hinweg entstehen zwei Hälften (Naht der Textur) */
  const under = (x0, x1, za, zb) => {
    const half = (a, b, right) => { const tt = (x, z) => { const t = tOfZ(x, z, false); return right ? PI - t : t; }, P = []; stepsBy(x0, x1, 0.15).forEach(x => P.push([PX(x), PY(tt(x, a))])); stepsBy(x1, x0, 0.15).forEach(x => P.push([PX(x), PY(tt(x, b))])); return P; };
    const R = []; if (za > 0) R.push(half(za, Math.max(0, zb), false)); if (zb < 0) R.push(half(Math.max(0, -za), -zb, true)); return R;
  };
  const cwPoly = (W, side, d) => cwRing(W, side, d, 12).map(q => [PX(q.x), PY(tOfP(q.x, q.y, q.z))]);

  /* 1 Lackierung: Rumpf ganz weiss, ohne Zierstreifen; Farbe trägt nur das Leitwerk */
  /* 1 Lackierung «Horizont»: Band, dann der dunkle Boden (beide Seiten) */
  SIDES.forEach(side => { const xs = stepsBy(1.6, FLEN + 0.3, 0.1), P = xs.map(x => xy(x, HZ(x) + HZW(x), side)); xs.slice().reverse().forEach(x => P.push(xy(x, HZ(x) - 0.06, side))); fill(C, P, LIV.sky); });
  SIDES.forEach(side => { const xs = stepsBy(1.6, FLEN + 0.3, 0.1), P = xs.map(x => xy(x, HZ(x), side)), yb = side > 0 ? TH + 2 : -2; P.push([PX(FLEN + 0.3), yb], [PX(1.6), yb]); fill(C, P, LIV.night); });
  /* 2 Blechstösse */
  C.fillStyle = 'rgba(96,108,122,.30)';
  [3.75, 6.1, 8.6, 11.2, 14.4, 19.3, 21.9, 24.7, 27.2, 29.4, 31.3].forEach(x => C.fillRect(PX(x) - K, 0, 2 * K, TH));
  [0.42, 1.02, -0.5, -1.05].forEach(t => [t, PI - t].forEach(q => C.fillRect(PX(3.75), PY(q) - K * 0.7, PX(27.2) - PX(3.75), 1.4 * K)));
  /* 3 Türen, Frachttüren, Klappen */
  SIDES.forEach(side => {
    DOORS.forEach(d => {
      if (d.s.indexOf(side) < 0) return;
      const x0 = d.x - d.w / 2, x1 = d.x + d.w / 2;
      stroke(C, rr(x0 - 0.012, x1 + 0.012, d.y0 - 0.012, d.y1 + 0.012, 0.09, side), '#7b8591', 3);
      if (d.n === 2) { fill(C, rr(d.x - 0.11, d.x + 0.11, WIN.y0, WIN.y1, 0.07, side), "#16202b"); fill(A, rr(x0, x1, d.y0, d.y1, 0.08, side), '#000'); stroke(C, rr(x0 - 0.012, x1 + 0.012, d.y0 - 0.012, d.y1 + 0.012, 0.09, side), '#7b8591', 3); return; }
      fill(C, rr(d.x - 0.11, d.x + 0.11, d.y1 - 0.62, d.y1 - 0.34, 0.05, side), '#b9c0c7'); fill(C, rr(d.x - 0.09, d.x + 0.09, d.y1 - 0.60, d.y1 - 0.36, 0.04, side), '#16202b');
      fill(C, rr(x0 + 0.09, x0 + 0.29, d.y0 + 0.52, d.y0 + 0.61, 0.02, side), '#69747f');
      stroke(C, rr(x0 - 0.06, x1 + 0.06, d.y1 + 0.05, d.y1 + 0.065, 0.005, side), '#8f99a3', 2);
      fill(A, rr(x0, x1, d.y0, d.y1, 0.08, side), '#000');
    });
    WINX.forEach(xx => {
      fill(C, rr(xx - WIN.w / 2 - 0.022, xx + WIN.w / 2 + 0.022, WIN.y0 - 0.022, WIN.y1 + 0.022, 0.09, side), '#aeb6be');
      const h = rr(xx - WIN.w / 2, xx + WIN.w / 2, WIN.y0, WIN.y1, 0.075, side); fill(A, h, '#000'); fill(G, h, '#fff');
    });
    /* Cockpitfenster: schmaler dunkler Rahmen mit Dichtung, feine Blechfuge aussen herum */
    CWIN.forEach(W => { stroke(C, cwPoly(W, side, 0.060), '#aeb6be', 1.2); fill(C, cwPoly(W, side, 0.042), '#d3d7da'); stroke(C, cwPoly(W, side, 0.042), '#9aa3ab', 1.6); C.setLineDash([1.3 * K, 3.2 * K]); stroke(C, cwPoly(W, side, 0.029), '#959ca3', 1.2); C.setLineDash([]); fill(C, cwPoly(W, side, 0.013), '#58544e'); fill(A, cwPoly(W, side, 0.008), '#000'); fill(G, cwPoly(W, side, 0.016), '#fff'); });
  });
  /* Mittelpfosten zwischen den Frontscheiben: hell wie die Rahmen (Fotos NASA 515, Aviogenex), rund 0,10 m breit */
  (function () { const P = [], xs = stepsBy(CWIN[0][0].x - 0.045, CWIN[0][3].x + 0.05, 0.04), at = (x, z) => [PX(x), PY(tOfP(x, yOfZ(x, Math.abs(z), true), z))]; xs.forEach(x => P.push(at(x, 0.03))); xs.slice().reverse().forEach(x => P.push(at(x, -0.03))); fill(C, P, '#d3d7da'); })();
  CARGO.forEach(d => { stroke(C, rr(d.x0 - 0.012, d.x1 + 0.012, d.y0 - 0.012, d.y1 + 0.012, 0.07, 1), '#7b8591', 3); fill(A, rr(d.x0, d.x1, d.y0, d.y1, 0.06, 1), '#000'); });
  /* Bugfahrwerksschacht (offen), Hauptfahrwerksschacht (unter der Verkleidung), Wartungsklappen */
  const nb = NLG_BAY;
  under(nb.x0, nb.x1, nb.hz, -nb.hz).forEach(P => fill(A, P, '#000'));
  SIDES.forEach(side => { const P = []; [MLG_BAY.x0 - 0.05, MLG_BAY.x1 + 0.05].forEach((x, i) => { const a = xy(x, MLG_BAY.yTop, side), b = [PX(x), PY(side > 0 ? -PI / 2 : 3 * PI / 2)]; if (i) P.push(b, a); else P.push(a, b); }); fill(A, P, '#000'); });
  [[3.1, 3.7, 0.24, -0.24], [6.0, 6.5, 0.26, -0.26], [28.1, 28.66, 0.24, -0.24], [29.6, 30.3, 0.22, -0.22], [nb.x0, nb.xm, nb.hz, -nb.hz]].forEach(q => under(q[0], q[1], q[2], q[3]).forEach(P => stroke(C, P, '#8a949e', 2.5)));
  const tex = new T.CanvasTexture(C.canvas); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  const aTex = new T.CanvasTexture(A.canvas), gTex = new T.CanvasTexture(G.canvas); aTex.anisotropy = gTex.anisotropy = 4;
  return { tex, aTex, gTex };
})();

/* Schriftzug „ATPLReady“ als eigene Folie auf der Haut, schärfer als die Rumpftextur. Er wird eben in (x, y) gezeichnet und über die Höhe y
   auf die Haut gelegt, damit er von der Seite unverzerrt erscheint. Lage: über den Fenstern hinter der vorderen Tür. */
const TITLE = (function () {
  const capH = 0.34, yB = 0.70, x0 = 5.55, k = LOW ? 170 : 320, fs = capH / 0.70 * k;      // Versalhöhe und Grundlinie in m, Pixel je m
  const q0 = document.createElement('canvas').getContext('2d');
  q0.font = '700 ' + fs + 'px ' + FONT_LIV; const w1 = q0.measureText('ATPL').width;
  q0.font = '600 ' + fs + 'px ' + FONT_LIV; const w2 = q0.measureText('Ready').width;
  const pad = 0.05 * k, gap = 0.03 * fs, yT = yB + capH * 1.12, yL = yB - capH * 0.40;
  const cvs = document.createElement('canvas'); cvs.width = Math.ceil(w1 + gap + w2 + 2 * pad); cvs.height = Math.ceil((yT - yL) * k);
  const q = cvs.getContext('2d'), by = (yT - yB) * k; q.textBaseline = 'alphabetic';
  q.font = '700 ' + fs + 'px ' + FONT_LIV; q.fillStyle = LIV.navy; q.fillText('ATPL', pad, by);
  q.font = '600 ' + fs + 'px ' + FONT_LIV; q.fillStyle = LIV.sky; q.fillText('Ready', pad + w1 + gap, by);
  const tex = new T.CanvasTexture(cvs); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  return { tex, x0, x1: x0 + cvs.width / k, yT, yL };
})();

let c;
c = comp({
  id: 'rumpf', name: 'Fuselage skin', short: 'Fuselage', cat: 'Structure', ata: '53', color: 0xf0f2f4, clip: true, cast: true, recv: true, anchor: [11.5, 1.42, 0.35],
  text: 'The fuselage is an aluminium alloy semi-monocoque with a circular cross-section of 2.69 m, inherited from the Challenger business jet. A circle is the ideal pressure vessel: the skin is loaded in tension only. The CRJ900 is a stretched CRJ700, with plugs ahead of and behind the wing. Inside there is room for four seats abreast. The cockpit has only four windows: two large windshields and two side windows. In the model, windows, doors and gear wells are real openings.',
  facts: [['Overall length', '36.24 m'], ['Fuselage length', '33.50 m'], ['Diameter', '2.69 m, circular'], ['Cabin width', '2.55 m'], ['Differential pressure', 'warning above approx. 8.6 psi'], ['Material', 'Aluminium alloys'], ['First flight', '21 February 2001']],
  parts: ['Outer skin', 'Window panes', 'Cockpit windows', 'Windshield wipers', 'Inner lining', 'Tail cone']
});
(function () {
  const xs = uniq([].concat(stepsBy(XRAD, 5.0, 0.08), stepsBy(5.0, 25.2, 0.6), stepsBy(25.2, FLEN, 0.2)));
  const g = gridGeo(xs, TS, (xx, t) => fpt(xx, t), { uv: skinUV, seam: true });
  const mO = c.m(0xffffff, paint({ map: SKIN.tex })), mI = c.m(0xffffff, { metal: 0.1, rough: 0.75, side: T.BackSide, vc: true });
  /* Innenseite: Grundierung; wo sie durch Fensterausschnitte der Verkleidung sichtbar wird, in Verkleidungsfarbe */
  (function () { const P = g.attributes.position, n = P.count, a = new Float32Array(n * 3), cP = lin(0x8f9c74), cC = lin(0x6f7b87), cK = lin(0xe4e2dc);
    for (let i = 0; i < n; i++) { const x = P.getX(i), y = P.getY(i), q = x < 3.62 ? (y > FLOOR + 0.3 ? cC : cP) : (x < 27.2 && y > FLOOR + 0.2 ? cK : cP); a[i * 3] = q.r; a[i * 3 + 1] = q.g; a[i * 3 + 2] = q.b; }
    g.setAttribute('color', new T.BufferAttribute(a, 3)); })();
  [mO, mI].forEach(m => { m.alphaMap = SKIN.aTex; m.alphaTest = 0.5; });
  const skin = c.add(g, mO, null, 'Outer skin'); c.add(g, mI, null, 'Outer skin, inside with primer', { cast: false, recv: false });
  /* Schattenwurf mit Fensterausschnitten, damit Sonnenlicht durch die Scheiben fällt */
  skin.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, alphaMap: SKIN.aTex, alphaTest: 0.5 });
  /* Schriftzug: links von vorn nach hinten lesbar, rechts gespiegelt angeordnet (von aussen ebenfalls lesbar) */
  (function () {
    const xs = stepsBy(TITLE.x0, TITLE.x1, 0.08), xm = (TITLE.x0 + TITLE.x1) / 2, m = c.m(0xffffff, { map: TITLE.tex, metal: 0, rough: 0.8, side: T.FrontSide, env: 0.3 });
    m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2;
    SIDES.forEach(side => {
      const ts = range(tOf(xm, TITLE.yL, side), tOf(xm, TITLE.yT, side), 28);
      const g = gridGeo(xs, ts, (xx, t) => fpt(xx, t, 0.002), { flip: side < 0, uv: (xx, t) => { const u = (xx - TITLE.x0) / (TITLE.x1 - TITLE.x0); return [side > 0 ? u : 1 - u, (fpt(xx, t)[1] - TITLE.yL) / (TITLE.yT - TITLE.yL)]; } });
      c.add(g, m, null, 'ATPLReady lettering', { cast: false });
    });
  })();
  /* Scheiben: von aussen dunkel spiegelnd, von innen fast klar */
  const gg = gridGeo(uniq(stepsBy(5.4, 25.1, 0.5)), TS, (xx, t) => fpt(xx, t, -0.012), { uv: skinUV });
  const mG1 = c.m(0x0a141e, { metal: 0.9, rough: 0.05, op: 0.84, side: T.FrontSide }), mG2 = c.m(0xa9c6da, { metal: 0, rough: 0.1, op: 0.12, side: T.BackSide });
  [mG1, mG2].forEach(m => { m.alphaMap = SKIN.gTex; m.alphaTest = 0.5; m.envMapIntensity = 1.0; });
  /* Cockpitscheiben: je Fenster eine eigene Fläche (Fächer vom Mittelpunkt zum Rand, der unter dem Rahmen liegt).
     Alle Normalen zeigen aus der Fensterebene, damit die Scheiben wie flache Platten spiegeln und nicht wie gewölbte Blasen. */
  (function () {
    const pos = [], nor = [], idx = [], F = 8;
    SIDES.forEach(side => CWIN.forEach(W => {
      const nr = cwPlane(W, side).nr, R = cwRing(W, side, 0.022, 14).map(q => [q.x, tOfP(q.x, q.y, q.z)]), n = R.length, base = pos.length / 3;
      const cx = R.reduce((m, r) => m + r[0], 0) / n, ct = R.reduce((m, r) => m + r[1], 0) / n;
      for (let k = 0; k <= F; k++) for (let i = 0; i < n; i++) { const f = k / F, p = fpt(lerp(cx, R[i][0], f), lerp(ct, R[i][1], f), -0.012); pos.push(p[0], p[1], p[2]); nor.push(nr.x, nr.y, nr.z); }
      const P = i => V(pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]), c0 = P(base), o = P(base + F * n).sub(c0).cross(P(base + F * n + 1).sub(c0)).dot(nr) > 0;
      for (let k = 0; k < F; k++) for (let i = 0; i < n; i++) {
        const a = base + k * n + i, b = base + k * n + (i + 1) % n, cc = base + (k + 1) * n + i, d = base + (k + 1) * n + (i + 1) % n;
        if (o) idx.push(a, cc, d, a, d, b); else idx.push(a, d, cc, a, b, d);
      }
    }));
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    const m1 = c.m(0x1d2c3a, { metal: 0.75, rough: 0.06, op: 0.74, side: T.FrontSide }), m2 = c.m(0xa9c6da, { metal: 0, rough: 0.1, op: 0.12, side: T.BackSide });
    [m1, m2].forEach(m => { m.envMapIntensity = 1.0; });
    c.add(g, m1, null, 'Cockpit windows', { cast: false, recv: false }); c.add(g, m2, null, 'Cockpit windows', { cast: false, recv: false });
  })();
  c.add(gg, mG1, null, 'Windows', { cast: false, recv: false }); c.add(gg, mG2, null, 'Windows', { cast: false, recv: false });
  /* Cockpitfensterrahmen als Geometrie, damit sie auch aus der Nähe scharf bleiben: schmale Dichtung um jede Scheibe, heller Mittelpfosten */
  (function () {
    const F = [];
    SIDES.forEach(side => CWIN.forEach(W => {
      const xt = d => cwRing(W, side, d, 14).map(q => [q.x, tOfP(q.x, q.y, q.z)]), r0 = xt(0.004), r1 = xt(0.012); r0.push(r0[0]); r1.push(r1[0]);
      F.push(gridGeo(range(0, r0.length - 1, r0.length - 1), [0, 1], (i, f) => { const k = Math.round(i); return fpt(lerp(r0[k][0], r1[k][0], f), lerp(r0[k][1], r1[k][1], f), 0.0015); }));
    }));
    c.add(merge(F), c.m(0x3b3934, { metal: 0.05, rough: 0.62 }), null, 'Cockpit windows', { cast: false });
    const W = CWIN[0]; c.add(gridGeo(stepsBy(W[0].x - 0.03, W[3].x + 0.04, 0.02), [-1, 1], (x, u) => fpt(x, tOfZ(x, 0.028 * u, true), 0.0015)), c.m(0xc9ced2, { metal: 0.35, rough: 0.4 }), null, 'Cockpit windows', { cast: false });
  })();
  /* Scheibenwischer: je Frontscheibe ein Arm mit Wischblatt, in Ruhelage entlang der Unterkante, Drehpunkt aussen unten.
     Die Punkte werden auf die gewölbte Haut projiziert, damit nichts in der Haut verschwindet. */
  (function () {
    const WI = [], surf = (p, off) => fv3(p.x, tOfP(p.x, p.y, p.z), off);
    SIDES.forEach(side => {
      const W = CWIN[0], BC = cwPt(W[0], side), BO = cwPt(W[1], side), TC = cwPt(W[3], side), e = BO.clone().sub(BC);
      const w = TC.clone().sub(BC); w.addScaledVector(e, -w.dot(e) / e.lengthSq()).normalize();
      /* Ruhelage entlang der (in der Frontansicht geraden) Unterkante */
      const E = cwEdge(W[0], W[1], side, 40); E.push(BO);
      const at = (f, up) => { const k = clamp(f, 0, 1) * 40, i = Math.min(39, Math.floor(k)), p = E[i].clone().lerp(E[i + 1], k - i); if (f > 1) p.addScaledVector(e, f - 1); return p.addScaledVector(w, up); };
      WI.push(tube(range(0.14, 0.80, 10).map(f => surf(at(f, 0.030), 0.016)), 0.0042, { dens: 40, rs: 6, tension: 0 }));
      WI.push(tube(range(0.18, 0.76, 8).map(f => surf(at(f, 0.030), 0.025)), 0.0058, { dens: 40, rs: 6, tension: 0 }));
      const piv = surf(at(0.88, -0.032), 0.010);
      WI.push(tube([piv, surf(at(0.70, 0.004), 0.032), surf(at(0.50, 0.030), 0.032)], 0.0062, { dens: 40, rs: 6 }));
      WI.push(sph(0.016, piv.x, piv.y, piv.z, 1, 1, 1, 12, 8));
    });
    c.add(merge(WI), c.m(0x1e2226, { metal: 0.35, rough: 0.45 }), null, 'Windshield wipers', { cast: false });
  })();
  /* Innenverkleidung: Kabine hell, Cockpit graublau */
  const mL = c.m(0xdcdad3, { metal: 0, rough: 0.85, side: T.BackSide }), mLc = c.m(0x8793a0, { metal: 0, rough: 0.85, side: T.BackSide });
  [mL, mLc].forEach(m => { m.alphaMap = SKIN.aTex; m.alphaTest = 0.5; });
  c.add(gridGeo(uniq(stepsBy(3.62, 5.0, 0.12).concat(stepsBy(5.0, 25.2, 0.6), stepsBy(25.2, 27.2, 0.25))), TS, (xx, t) => fpt(xx, t, -0.07), { uv: skinUV }), mL, null, 'Cabin lining', { cast: false, recv: false });
  /* Cockpitverkleidung mit eigener, feiner Maske für die Fensterausschnitte (die Rumpfmaske ist hier zu grob und zeigt Treppenkanten) */
  const CKX0 = XRAD + 0.01, CKX1 = 3.62, ckUV = (xx, t) => [(xx - CKX0) / (CKX1 - CKX0), clamp(t / PI, 0, 1)];
  mLc.alphaMap = (function () {
    const W = LOW ? 768 : 1536, H = LOW ? 1024 : 2048, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const q = cv.getContext('2d');
    q.fillStyle = '#fff'; q.fillRect(0, 0, W, H); q.fillStyle = '#000';
    const poly = pts => { q.beginPath(); pts.forEach((p, i) => { const u = ckUV(p.x, tOfP(p.x, p.y, p.z)), X = u[0] * W, Y = (1 - u[1]) * H; if (i) q.lineTo(X, Y); else q.moveTo(X, Y); }); q.closePath(); q.fill(); };
    /* Die Verkleidung liegt 7 cm innen: Fensterrand zusätzlich von den Augpunkten beider Piloten und der Cockpitkamera auf die Verkleidung
       projizieren (Vereinigung), sonst verdeckt sie aus dem Sitz den oberen Teil der Scheiben */
    const EYES = [V(2.86, 0.66, 0.47), V(2.86, 0.66, -0.47), V(3.16, 0.72, -0.02)];
    const rho = P => { const s = sec(P.x), a = Math.abs(P.y - s.yc) / s.hh, b = Math.abs(P.z) / s.w, n = P.y >= s.yc ? s.nu : s.nl; return Math.pow(Math.pow(a, n) + Math.pow(b, n), 1 / n); };
    const onLining = (P, E) => {
      const u = E.clone().sub(P).normalize(); let lo = 0, hi = 0.8;
      for (let k = 0; k < 28; k++) { const s = (lo + hi) / 2, L = P.clone().addScaledVector(u, s), M = fv3(L.x, tOfP(L.x, L.y, L.z), -0.07); if (rho(L) > rho(M)) lo = s; else hi = s; }
      return P.clone().addScaledVector(u, (lo + hi) / 2);
    };
    SIDES.forEach(side => CWIN.forEach(Wn => { poly(cwRing(Wn, side, 0.022, 24)); const R = cwRing(Wn, side, 0.012, 24); EYES.forEach(E => poly(R.map(p => onLining(p, E)))); }));
    const t = new T.CanvasTexture(cv); t.anisotropy = 4; return t;
  })();
  c.add(gridGeo(stepsBy(CKX0, CKX1, 0.05), TS, (xx, t) => fpt(xx, t, -0.07), { uv: ckUV }), mLc, null, 'Cockpit lining', { cast: false, recv: true });
  /* Heckabschluss mit Abgasöffnung der APU */
  const e = sec(FLEN);
  c.add(gridGeo([1, 0.62], TS, (r, t) => [FLEN - (1 - r) * 0.04, e.yc + e.hh * r * Math.sin(t), e.w * r * Math.cos(t)]), c.m(0x6b7077, { metal: 0.8, rough: 0.35 }), null, 'APU exhaust');
})();

c = comp({
  id: 'radom', name: 'Radome', cat: 'Structure', ata: '53-15', color: 0xe6e8ea, clip: true, cast: true, recv: true, anchor: [0.2, 0.0, 0.2],
  text: 'The nose tip is a radar-transparent composite cover with a honeycomb core. It protects the weather radar antenna and hinges upwards for maintenance. Bonded lightning diverter strips conduct strikes to the metal structure behind it.',
  facts: [['Material', 'Composite sandwich'], ['Inside', 'Weather radar antenna, glide slope antenna'], ['Open', 'Hinges at the top'], ['Lightning protection', 'Diverter strips']],
  parts: ['Cover', 'Lightning diverter strips', 'Radome joint']
});
(function () {
  const xs = [0, 0.0015, 0.006, 0.014, 0.026, 0.042, 0.062, 0.088, 0.12, 0.16, 0.21, 0.27, 0.34, 0.42, 0.52, XRAD];
  const p = pivot(c.g, V(XRAD, FT(XRAD), 0.3), V(XRAD, FT(XRAD), -0.3), 1); ANIM.radome = p;
  const g = gridGeo(xs, TS, (xx, t) => fpt(xx, t), { seam: true });
  c.add(g, c.m(0xf0f1f2, paint({ rough: 0.5, cc: 0.6, ccr: 0.25 })), p.inner, 'Cover');
  c.add(g, c.m(0xbfae7c, { metal: 0, rough: 0.8, side: T.BackSide }), p.inner, 'Honeycomb core, inside', { cast: false, recv: false });
  /* Blitzableiterstreifen: acht Streifen strahlenförmig, keiner reicht bis zur Spitze */
  const L = [], RS = range(0, 7, 7).map(k => { const t = -PI / 2 + (k + 0.5) * TAU / 8; return [[0.20, t], [0.40, t], [0.57, t]]; });
  RS.forEach(S => { const pts = []; for (let i = 0; i < S.length - 1; i++) for (let k = 0; k < 6; k++) { const u = k / 6; pts.push(fpt(lerp(S[i][0], S[i + 1][0], u), lerp(S[i][1], S[i + 1][1], u), 0.002)); } const E = S[S.length - 1]; pts.push(fpt(E[0], E[1], 0.002)); L.push(tube(pts, 0.0045, { rs: 4, dens: 40 })); });
  c.add(merge(L), c.m(0x4b5056, { metal: 0.3, rough: 0.55 }), p.inner, 'Lightning diverter strips', { cast: false });
  /* Stoss zwischen Radom und Rumpf: schmale dunkle Fuge */
  const sp = []; for (let k = 0; k <= 96; k++) sp.push(fpt(XRAD - 0.002, -PI / 2 + k * TAU / 96, 0.0008));
  c.add(tube(sp, 0.003, { rs: 4, dens: 40 }), c.m(0x8e949a, { metal: 0.1, rough: 0.7 }), p.inner, 'Radome joint', { cast: false });
})();

/* ---------- Rumpfstruktur ---------- */
c = comp({
  id: 'struktur', name: 'Fuselage structure', short: 'Frames', cat: 'Structure', ata: '53', color: 0x8fa3b5, clip: true, vis: false, anchor: [30.2, 0.9, 0.5],
  text: 'Ring frames give the fuselage its round shape, and longitudinal stringers stiffen the skin against buckling; the model shows every second frame. Floor beams carry the cabin floor with the seat tracks. The pressure cabin ends at a flat bulkhead in the nose and at the aft pressure bulkhead behind the aft cargo compartment. Behind it, unpressurised, lies the aft equipment bay with the air conditioning packs, hydraulic systems 1 and 2 and the engine mounts. A keel beam carries the bending load past the main gear wells.',
  facts: [['Pressure bulkheads', 'forward behind the radome, aft behind the cargo compartment'], ['Aft equipment bay', 'unpressurised, between the engines'], ['Floor', '2.13 m wide, 1.89 m headroom'], ['Seat rails', 'in the floor, 2 per seat block']],
  parts: ['Frames', 'Stringers', 'Floor cross beams', 'Seat rails', 'Forward pressure bulkhead', 'Aft pressure bulkhead', 'Keel beam', 'Engine mount frames']
});
(function () {
  const F = [], S = [], B = [];
  const frame = (xx, d1, ta, tb) => { const K = [[-0.022, 0.012], [0.022, 0.012], [0.022, d1], [-0.022, d1], [-0.022, 0.012]]; return gridGeo([0, 1, 2, 3, 4], range(ta, tb, Math.max(8, Math.round(72 * (tb - ta) / TAU))), (k, t) => fpt(xx + K[k][0], t, -K[k][1])); };
  for (let xx = 0.74; xx < 32.4; xx += 0.508) {
    const bay = xx > MLG_BAY.x0 - 0.3 && xx < MLG_BAY.x1 + 0.3, nb = xx > NLG_BAY.x0 && xx < NLG_BAY.x1, d1 = xx < 2.6 || xx > 28 ? 0.045 : 0.06;
    if (bay) { const tl = tOf(xx, MLG_BAY.yTop, 1); F.push(frame(xx, d1, tl, PI - tl)); }
    else if (nb) { const tl = tOfZ(xx, NLG_BAY.hz + 0.03, false); F.push(frame(xx, d1, tl, 3 * PI / 2 - (tl + PI / 2))); }
    else F.push(frame(xx, d1, -PI / 2, 3 * PI / 2));
    if (xx > 3.6 && xx < 27.1) {
      const w = halfW(xx, FLOOR - 0.1, 0.1); if (w > 0.3) B.push(box(0.045, 0.15, 2 * w, xx, FLOOR - 0.1, 0));
      if ((xx > 8.6 && xx < 15.2) && halfW(xx, CFLOOR - 0.06, 0.1) > 0.3) { B.push(box(0.045, 0.08, 2 * halfW(xx, CFLOOR - 0.06, 0.1), xx, CFLOOR - 0.06, 0)); SIDES.forEach(s => B.push(rod([xx, FLOOR - 0.17, 0.72 * s], [xx, CFLOOR + 0.06, 0.40 * s], 0.016, 5))); }
    }
  }
  for (let k = 0; k < 28; k++) {
    const t = -PI / 2 + TAU * (k + 0.5) / 28, pts = [];
    for (let xx = 0.8; xx <= 32.3; xx += 0.9) pts.push(fpt(xx, t, -0.03));
    S.push(tube(pts, 0.012, { rs: 4, dens: 1.2 }));
  }
  [-1.02, -0.36, 0.36, 1.02].forEach(z => B.push(box(20.2, 0.03, 0.045, 14.9, FLOOR - 0.016, z)));
  B.push(box(6.4, 0.24, 0.26, 18.6, -1.44, 0));
  const m = c.m(0x8fa3b5, { metal: 0.55, rough: 0.45 });
  c.add(merge(F), m, null, 'Frames'); c.add(merge(S), m, null, 'Stringers'); c.add(merge(B), c.m(0x7c90a3, { metal: 0.5, rough: 0.5 }), null, 'Cross beams, seat rails, keel beam');
  /* verstärkte Spanten der Triebwerksaufhängung */
  c.add(merge([26.35, 27.55].map(x => frame(x, 0.13, -PI / 2, 3 * PI / 2))), c.m(0xb98a4a, { metal: 0.5, rough: 0.45 }), null, 'Engine mount frames');
  const mB = c.m(0x9fb1c1, { metal: 0.4, rough: 0.5 }), s1 = sec(XRAD);
  c.add(gridGeo(range(0, 1, 6), TS, (r, t) => { const p = fpt(XRAD, t, -0.015); return [XRAD, lerp(s1.yc, p[1], r), p[2] * r]; }), mB, null, 'Forward pressure bulkhead');
  const xb = 27.2, sb = sec(xb);
  c.add(gridGeo(range(0, 1, 10), TS, (r, t) => { const p = fpt(xb, t, -0.02); return [xb + 0.28 * (1 - r * r), lerp(sb.yc, p[1], r), p[2] * r]; }), mB, null, 'Aft pressure bulkhead');
})();

/* ====================== RUMPF-FLÜGEL-VERKLEIDUNG ====================== */
const BF = { x0: 13.75, x1: 24.2, y0: -1.05 };
function bfSec(x) { const k = sstep(BF.x0, 16.2, x) * (1 - sstep(21.6, BF.x1, x)); return { k, hw: lerp(0.72, 1.385, k), hb: lerp(0.27, 0.725, k), ht: lerp(0.10, 0.46, k), n: lerp(2, 2.7, k) }; }
/* Punkt auf der Verkleidung: t wie am Rumpf (0 links, -PI/2 unten) */
function bfPt(x, t, off) {
  const s = bfSec(x), st = Math.sin(t), ct = Math.cos(t), n = st >= 0 ? 2 : s.n, h = st >= 0 ? s.ht : s.hb, e = 2 / n, a = spow(ct, e), b = spow(st, e);
  let y = BF.y0 + h * b, z = s.hw * a;
  if (off) { const nz = spow(a, n - 1) / s.hw, ny = spow(b, n - 1) / h, l = Math.hypot(nz, ny) || 1; y += off * ny / l; z += off * nz / l; }
  return [x, y, z];
}
const bfT = (x, z) => { const s = bfSec(x); return -Math.acos(Math.pow(clamp(z / s.hw, 0, 1), s.n / 2)); };   // Unterseite links, z > 0
const MDOOR = { z0: 0.36, z1: 1.30 };
c = comp({
  id: 'verkleidung', name: 'Wing-to-body fairing', short: 'Fairing', cat: 'Structure', ata: '53-95', color: 0xdfe2e5, cast: true, recv: true, label: false, anchor: [22.4, -1.5, 1.0],
  text: 'The wing passes under the cabin floor, so the round fuselage gets a large fairing below. It smooths the airflow and carries no loads. Inside are the centre wing box with the centre tank, the main gear wells and hydraulic system 3. The main wheels lie in open wells: there are no main wheel doors, brush seals around the wheels close the gap.',
  facts: [['Material', 'Composite panels'], ['Inside', 'Centre wing box, main gear wells, hydraulic system 3'], ['Load-carrying', 'no, fairing only'], ['Main wheel doors', 'none, brush seals around the wheels']],
  parts: ['Fairing panels', 'Landing lights in the wing root', 'Gear bay']
});
(function () {
  const XM = (MLG_BAY.x0 + MLG_BAY.x1) / 2, SL = 0.17, tA = bfT(XM, MDOOR.z0), tB = bfT(XM, MDOOR.z1);
  const xs = uniq(stepsBy(BF.x0, BF.x1, 0.25).concat([MLG_BAY.x0, MLG_BAY.x1, XM - SL, XM + SL])), ts = uniq(range(-PI / 2, 3 * PI / 2, 80).concat([tA, tB, 0, 0.25, PI, PI - 0.25, PI - tA, PI - tB]));
  const inHole = (x0, x1, t0, t1) => { const xm = (x0 + x1) / 2, tm = (t0 + t1) / 2; return (xm > MLG_BAY.x0 && xm < MLG_BAY.x1 && ((tm > tA && tm < tB) || (tm > PI - tB && tm < PI - tA))) || (xm > XM - SL && xm < XM + SL && ((tm > tB && tm < 0.25) || (tm > PI - 0.25 && tm < PI - tB))); };
  const mP = c.m(NIGHT, paint({ rough: 0.45 }));
  c.add(gridGeo(xs, ts, (xx, t) => bfPt(xx, t), { skip: inHole }), mP, null, 'Fairing panels');
  /* Schacht: dunkle Auskleidung mit Stirnwänden */
  const mD = c.m(0x30363d, { metal: 0.3, rough: 0.7 }), L = [gridGeo([MLG_BAY.x0 - 0.05, MLG_BAY.x1 + 0.05], range(-PI / 2, 3 * PI / 2, 60), (xx, t) => bfPt(xx, t, -0.035))];
  [MLG_BAY.x0 - 0.05, MLG_BAY.x1 + 0.05].forEach(xx => L.push(gridGeo([0, 1], range(-PI / 2, 3 * PI / 2, 60), (r, t) => { const p = bfPt(xx, t, -0.035); return [xx, lerp(-1.1, p[1], r), p[2] * r]; })));
  c.add(merge(L), mD, null, 'Gear bay', { cast: false, recv: false });
  /* Bürstendichtung rund um die Radschächte */
  const B = [], ring = (ts, xs2) => { ts.forEach(t => B.push(tube(stepsBy(MLG_BAY.x0, MLG_BAY.x1, 0.2).map(x => bfPt(x, t, 0.004)), 0.014, { rs: 5 }))); xs2.forEach(x => B.push(tube(range(ts[0], ts[1], 8).map(t => bfPt(x, t, 0.004)), 0.014, { rs: 5 }))); };
  ring([tA, tB], [MLG_BAY.x0, MLG_BAY.x1]); ring([PI - tB, PI - tA], [MLG_BAY.x0, MLG_BAY.x1]);
  c.add(merge(B), c.m(0x1c2126, { metal: 0, rough: 0.95 }), null, 'Brush seals of the gear bay', { cast: false });
})();

/* ====================== TÜREN ====================== */
c = comp({
  id: 'tueren', name: 'Doors', cat: 'Structure', ata: '52', color: 0xb8c4cf, clip: true, cast: true, recv: true, label: false, anchor: [4.6, 0.9, 1.5],
  text: 'Passengers use only one door, at the front left. It is hinged at the bottom, swings out and down, and its inside is the stair: the CRJ900 needs no steps and no jet bridge. Opposite is the smaller service door for catering. Above the wing there are two emergency exits per side; there is no cabin door at the rear, because the aft cargo compartment and the engines are there. The three cargo doors are all on the left: two low under the floor, and the large one at cabin height just ahead of the left engine. A hatch in the cockpit roof is the escape route for the pilots.',
  facts: [['Passenger door', '0.91 × 1.78 m, with airstair'], ['Service door', '0.61 × 1.22 m, right'], ['Emergency exits', '2 per side above the wing, 0.51 × 1.09 m'], ['Aft cargo door', '1.09 × 0.84 m, left'], ['Under-floor cargo doors', '2 × 1.07 × 0.51 m, left'], ['Sill height', '1.73 m front, 2.35 m aft cargo']],
  parts: ['Passenger door with stair', 'Service door', 'Overwing emergency exits', 'Forward and centre cargo doors', 'Aft cargo door', 'Crew escape hatch']
});
const STAIR_ANG = 2.45;                   // Öffnungswinkel der Treppentür (rad)
(function () {
  const mO = c.m(0xffffff, paint({ map: SKIN.tex, side: T.DoubleSide })), mI = c.m(0xd3d8dd, { metal: 0.1, rough: 0.6 }), mA = c.m(0x8d99a5, { metal: 0.7, rough: 0.35 }), mS = c.m(0x9aa2a9, { metal: 0.05, rough: 0.8 });
  /* Türblatt als Ausschnitt der Rumpfhaut: aussen mit Lack, innen Verkleidung und Rand */
  function leaf(x0, x1, y0, y1, side, dI) {
    const us = stepsBy(x0, x1, 0.2), vs = range(0, 1, 10), f = off => (xx, v) => fpt(xx, tOf(xx, lerp(y0, y1, v), side), off);
    const outer = gridGeo(us, vs, f(0.004), { uv: (xx, v) => skinUV(xx, tOf(xx, lerp(y0, y1, v), side)), flip: side < 0 });
    const per = []; us.forEach(xx => per.push([xx, y0])); vs.forEach(v => per.push([x1, lerp(y0, y1, v)])); us.slice().reverse().forEach(xx => per.push([xx, y1])); vs.slice().reverse().forEach(v => per.push([x0, lerp(y0, y1, v)]));
    const rim = gridGeo([0.004, -dI], per.map((_, i) => i), (off, i) => fpt(per[i][0], tOf(per[i][0], per[i][1], side), off));
    return { outer, inner: merge([gridGeo(us, vs, f(-dI), { flip: side > 0 }), rim]) };
  }
  DOORS.forEach(d => d.s.forEach(side => {
    const x0 = d.x - d.w / 2 - 0.006, x1 = d.x + d.w / 2 + 0.006, nm = doorName(d, side), L = leaf(x0, x1, d.y0 - 0.006, d.y1 + 0.006, side, d.n === 1 ? 0.06 : 0.09);
    let grp;
    if (d.n === 1) {
      /* Fluggasttür mit Treppe: Scharnier an der Unterkante, klappt nach aussen unten; die Stufen sitzen auf der Innenseite */
      const h = fpt(d.x, tOf(d.x, d.y0, side), 0.01), p = pivot(c.g, V(x0, h[1], h[2]), V(x1, h[1], h[2]), side); grp = p.inner; ANIM.stairs.push(p);
      const TR = [], SG = [], HR = [];
      const skinIn = y => halfW(d.x, y, 0.07);
      for (let k = 0; k < 6; k++) { const y = d.y0 + 0.17 + k * 0.265, z = skinIn(y); TR.push(rbox(d.w * 0.74, 0.035, 0.24, 0.01, d.x, y, z - 0.10, { rx: 0 })); }
      [-1, 1].forEach(q => { const X = d.x + q * d.w * 0.39; for (let k = 0; k < 7; k++) { const y0 = d.y0 + 0.05 + k * 0.24, y1 = y0 + 0.24; SG.push(rod([X, y0, skinIn(y0) - 0.10], [X, y1, skinIn(y1) - 0.10], 0.022, 6)); }
        HR.push(tube([V(X, d.y0 + 0.10, skinIn(d.y0 + 0.1) - 0.06), V(X, d.y0 + 0.24, skinIn(d.y0 + 0.24) - 0.40), V(X, d.y0 + 0.95, skinIn(d.y0 + 0.95) - 0.42), V(X, d.y1 - 0.14, skinIn(d.y1 - 0.14) - 0.12)], 0.013, { rs: 6, tension: 0.3 })); });
      /* Stufen liegen bei offener Tür waagrecht: im geschlossenen Zustand entsprechend geneigt eingebaut */
      const gT = merge(TR.map((g, k) => { const y = d.y0 + 0.17 + k * 0.265, z = skinIn(y) - 0.10; g.translate(0, -y, -z); g.rotateX(-STAIR_ANG); g.translate(0, y, z); return g; }));
      c.add(gT, c.m(0x4a525b, { metal: 0.3, rough: 0.8 }), grp, 'Airstair steps'); c.add(merge(SG), mA, grp, 'Airstair stringers', { cast: false }); c.add(merge(HR), c.m(0xd8b23a, { metal: 0.4, rough: 0.4 }), grp, 'Airstair handrails', { cast: false });
    } else {
      grp = new T.Group(); c.g.add(grp);
      const zz = halfW(d.x, d.y0 + 0.62, 0.10) * side; c.add(box(0.24, 0.04, 0.03, d.x, d.y0 + 0.62, zz), mA, grp, 'Handle, ' + nm, { cast: false });
      if (d.n === 3) ANIM.doors.push({ g: grp, side, w: d.w });      // Notausstiege über dem Flügel bleiben zu
    }
    c.add(L.outer, mO, grp, nm); c.add(L.inner, mI, grp, nm, { cast: false });
  }));
  CARGO.forEach(d => {
    const h = fpt((d.x0 + d.x1) / 2, tOf((d.x0 + d.x1) / 2, d.y0, 1), 0.006), p = pivot(c.g, V(d.x0, h[1], h[2]), V(d.x1, h[1], h[2]), 1);
    const L = leaf(d.x0 - 0.006, d.x1 + 0.006, d.y0 - 0.006, d.y1 + 0.006, 1, 0.06);
    c.add(L.outer, mO, p.inner, d.nm); c.add(L.inner, mI, p.inner, d.nm, { cast: false });
    p.big = d.y1 > 0; ANIM.cargo.push(p);
  });
  /* Notausstieg der Piloten im Cockpitdach */
  const hx = 3.36, hs = []; [[-0.235, -0.25], [0.235, -0.25], [0.235, 0.25], [-0.235, 0.25], [-0.235, -0.25]].forEach((q, i, a) => { if (i) for (let k = 0; k <= 6; k++) { const x = hx + lerp(a[i - 1][0], q[0], k / 6), z = lerp(a[i - 1][1], q[1], k / 6); hs.push([x, yOfZ(x, z, true) + 0.002, z]); } });
  c.add(tube(hs, 0.004, { rs: 4, dens: 30, tension: 0 }), c.m(0x59636d, { metal: 0.3, rough: 0.6 }), null, 'Crew escape hatch in the roof', { cast: false });
})();
