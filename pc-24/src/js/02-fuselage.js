WARP.on = true;                           // ab hier Bauraster, siehe Rumpfstationen in 01-core.js
const FLO = XO(FLEN);
/* ====================== RUMPFHAUT: LACK UND AUSSCHNITTE ====================== */
const ANIM = { flaps: [], tabs: [], ail: [], ailTab: [], rudTab: [], spoil: [], elev: [], rud: [], ths: [], gearM: [], gearN: null, mDoors: [], nDoorsF: [], doors: [], stairs: [], cargo: [], radome: null, steer: null, wheels: [] };
/* Lackierung ATPLReady: weisser Rumpf, Schriftzug ATPL dunkelblau + Ready hellblau, Leitwerk fast schwarzblau mit weissem Ring und AR-Monogramm */
const LIV = { navy: '#081446', sky: '#0868e2', tail: '#0b1a47', night: '#0b1a47', white: '#f6f7f8' }, NIGHT = 0x0b1a47;
/* Lackierung «Horizont» (ATPLReady): nachtblauer Rumpfboden, darüber ein signalblaues Band, das hinter dem Flügel breiter wird,
   ansteigt und parallel zur Vorderkante der Seitenflosse über den Rücken ins Leitwerk läuft. HZ = Oberkante des dunklen Bodens */
const HZ = pchip([[0.9, -0.86], [1.8, -0.74], [3.0, -0.65], [5.0, -0.58], [7.5, -0.54], [9.4, -0.44], [10.8, -0.20], [11.9, 0.16], [12.8, 0.60], [13.5, 1.05], [14.2, 1.5], [17, 1.7]]);
const HZW = x => 0.035 + 0.15 * sstep(6.5, 12.6, x), NAVYH = 0x34508f, TAILH = 0x0b1424;
const FONT_LIV = '"Montserrat", "Helvetica Neue", Helvetica, Arial, sans-serif';
const FONT_D = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
/* Türen nach Pilatus: Mitte x, Breite, Unter- und Oberkante, Seiten (+1 links, -1 rechts). Links vorn die Fluggasttür mit eingebauter
   Treppe (0,61 × 1,34 m), über dem Flügel je Seite ein Notausstieg mit Fenster. Die Lagen sind aus dem Foto abgeleitet. */
const XRAD = 0.72;                        // Stoss Radom/Rumpf
const DOORS = [
  { n: 1, x: 4.62, w: 0.61, y0: FLOOR, y1: FLOOR + 1.34, s: [1], nm: 'Passenger door with airstair (left)' },
  { n: 2, x: 8.107, w: 0.55, y0: -0.05, y1: 0.64, s: [1, -1], nm: 'Overwing emergency exit' }
];
const doorName = (d, side) => d.nm + (d.n === 2 ? (side > 0 ? ' left' : ' right') : '');
/* Frachttür links hinten: 1,25 × 1,30 m, elektrisch angetrieben, Scharnier oben, schwingt nach oben auf */
const CARGO = [{ x0: 9.78, x1: 11.03, y0: FLOOR, y1: FLOOR + 1.30, nm: 'Cargo door' }];
/* 13 Fenster: 7 rechts, 6 links (dort sitzt hinten die Frachttür) */
const WIN = { y0: 0.11, y1: 0.52, w: 0.34 }, WINX = [5.40, 6.13, 6.86, 7.66, 8.32, 8.94, 9.58].map(XO);     // aus den Fotos, ungleiche Teilung
const winSide = (xx, side) => side < 0 || xx < 9.7, winDoor = xx => DOORS.some(d => Math.abs(xx - d.x) < 0.1);
/* Cockpitfenster der linken Seite als Eckpunkte: {x, y} auf der Rumpfseite, {x, z} auf dem Rücken.
   PC-24: je Seite zwei Scheiben, die grosse gepfeilte Frontscheibe und ein hinten rundes Seitenfenster, zusammen von einem schwarzen Rahmen eingefasst */
const CWIN = [
  [{ x: 2.02, z: 0.035 }, { x: 2.62, y: 0.262 }, { x: 3.05, y: 0.625 }, { x: 2.76, z: 0.035 }],
  /* Seitenfenster: vorn spitz, hinten halbrund */
  [{ x: 2.94, y: 0.262 }, { x: 3.54, y: 0.260 }, { x: 3.595, y: 0.282 }, { x: 3.630, y: 0.325 }, { x: 3.642, y: 0.375 }, { x: 3.632, y: 0.440 }, { x: 3.600, y: 0.500 }, { x: 3.540, y: 0.548 }, { x: 3.440, y: 0.582 }, { x: 3.200, y: 0.614 }, { x: 2.81, y: 0.318 }]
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
/* Fahrwerksschächte in wirklichen Stationen, NLO und MLO dieselben im Bauraster */
const NLG_BAY = { x0: 0.74, x1: 2.06, xm: 1.70, hz: 0.17 }, MLG_BAY = { x0: 8.30, x1: 9.08, yTop: -0.76 };
const rast = b => Object.assign({}, b, { x0: XO(b.x0), x1: XO(b.x1), xm: b.xm && XO(b.xm) }), NLO = rast(NLG_BAY), MLO = rast(MLG_BAY);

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
  SIDES.forEach(side => { const xs = stepsBy(0.9, FLO + 0.3, 0.06), P = xs.map(x => xy(x, HZ(x) + HZW(x), side)); xs.slice().reverse().forEach(x => P.push(xy(x, HZ(x) - 0.03, side))); fill(C, P, LIV.sky); });
  SIDES.forEach(side => { const xs = stepsBy(0.9, FLO + 0.3, 0.06), P = xs.map(x => xy(x, HZ(x), side)), yb = side > 0 ? TH + 2 : -2; P.push([PX(FLO + 0.3), yb], [PX(0.9), yb]); fill(C, P, LIV.night); });
  /* 2 Blechstösse */
  C.fillStyle = 'rgba(96,108,122,.30)';
  [1.85, 4.05, 6.9, 9.55, 11.25, 12.9, 14.6].forEach(x => C.fillRect(PX(x) - K, 0, 2 * K, TH));
  [1.02, -0.42].forEach(t => [t, PI - t].forEach(q => C.fillRect(PX(4.05), PY(q) - K * 0.7, PX(11.25) - PX(4.05), 1.4 * K)));
  /* Wartungsklappen beidseits der Nase mit zwei Schnappverschlüssen */
  SIDES.forEach(side => { stroke(C, rr(1.02, 1.98, -0.60, -0.02, 0.12, side), 'rgba(96,108,122,.55)', 2); [[1.20, -0.44], [1.72, -0.22]].forEach(q => fill(C, [xy(q[0], q[1], side), xy(q[0] + 0.10, q[1] + 0.022, side), xy(q[0] + 0.10, q[1] + 0.036, side), xy(q[0], q[1] + 0.014, side)], '#7b8591')); });
  /* 3 Türen, Frachttüren, Klappen */
  SIDES.forEach(side => {
    DOORS.forEach(d => {
      if (d.s.indexOf(side) < 0) return;
      const x0 = d.x - d.w / 2, x1 = d.x + d.w / 2;
      stroke(C, rr(x0 - 0.012, x1 + 0.012, d.y0 - 0.012, d.y1 + 0.012, 0.09, side), '#7b8591', 3);
      if (d.n === 2) { stroke(C, rr(x0 - 0.028, x1 + 0.028, d.y0 - 0.028, d.y1 + 0.028, 0.10, side), LIV.navy, 7); fill(C, rr(d.x - WIN.w / 2 - 0.02, d.x + WIN.w / 2 + 0.02, WIN.y0 - 0.02, WIN.y1 + 0.02, 0.12, side), '#aeb6be'); fill(C, rr(d.x - WIN.w / 2, d.x + WIN.w / 2, WIN.y0, WIN.y1, 0.10, side), '#0d141c'); fill(A, rr(x0, x1, d.y0, d.y1, 0.08, side), '#000'); return; }
      fill(C, rr(x0 + 0.08, x0 + 0.22, d.y0 + 0.62, d.y0 + 0.68, 0.015, side), '#69747f');
      fill(A, rr(x0, x1, d.y0, d.y1, 0.08, side), '#000');
    });
    WINX.forEach(xx => {
      if (!winSide(xx, side) || winDoor(xx)) return;
      fill(C, rr(xx - WIN.w / 2 - 0.02, xx + WIN.w / 2 + 0.02, WIN.y0 - 0.02, WIN.y1 + 0.02, 0.12, side), '#aeb6be');
      const h = rr(xx - WIN.w / 2, xx + WIN.w / 2, WIN.y0, WIN.y1, 0.10, side); fill(A, h, '#000'); fill(G, h, '#fff');
    });
    /* Cockpitfenster: gemeinsamer grauer Rahmen, dunkle Dichtung um jede Scheibe */
    CWIN.forEach(W => { fill(C, cwPoly(W, side, 0.085), '#151a22'); });
    CWIN.forEach(W => { C.setLineDash([1.0 * K, 3.2 * K]); stroke(C, cwPoly(W, side, 0.040), '#59616b', 1.1); C.setLineDash([]); fill(C, cwPoly(W, side, 0.014), '#1b1e22'); fill(A, cwPoly(W, side, 0.008), '#000'); fill(G, cwPoly(W, side, 0.016), '#fff'); });
  });
  CARGO.forEach(d => { stroke(C, rr(d.x0 - 0.012, d.x1 + 0.012, d.y0 - 0.012, d.y1 + 0.012, 0.07, 1), '#7b8591', 3); fill(A, rr(d.x0, d.x1, d.y0, d.y1, 0.06, 1), '#000'); fill(C, rr(d.x0 + 0.12, d.x0 + 0.28, d.y0 + 0.16, d.y0 + 0.22, 0.015, 1), '#69747f'); });
  /* Bugfahrwerksschacht (offen), Hauptfahrwerksschacht (unter der Verkleidung), Wartungsklappen */
  const nb = NLO;
  under(nb.x0, nb.x1, nb.hz, -nb.hz).forEach(P => fill(A, P, '#000'));
  SIDES.forEach(side => { const P = []; [MLO.x0 - 0.05, MLO.x1 + 0.05].forEach((x, i) => { const a = xy(x, MLO.yTop, side), b = [PX(x), PY(side > 0 ? -PI / 2 : 3 * PI / 2)]; if (i) P.push(b, a); else P.push(a, b); }); fill(A, P, '#000'); });
  [[2.7, 3.1, 0.16, -0.16], [3.7, 4.05, 0.18, -0.18], [11.6, 12.15, 0.22, -0.22], [12.9, 13.3, 0.14, -0.14], [nb.x0, nb.xm, nb.hz, -nb.hz]].forEach(q => under(q[0], q[1], q[2], q[3]).forEach(P => stroke(C, P, '#8a949e', 2.5)));
  const tex = new T.CanvasTexture(C.canvas); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  const aTex = new T.CanvasTexture(A.canvas), gTex = new T.CanvasTexture(G.canvas); aTex.anisotropy = gTex.anisotropy = 4;
  return { tex, aTex, gTex };
})();

/* Schriftzug „ATPLReady“ als eigene Folie auf der Haut, schärfer als die Rumpftextur. Er wird eben in (x, y) gezeichnet und über die Höhe y
   auf die Haut gelegt, damit er von der Seite unverzerrt erscheint. Lage: über den Fenstern hinter der vorderen Tür. */
const TITLE = (function () {
  const capH = 0.155, yB = 0.665, x0 = 5.62, k = LOW ? 340 : 640, fs = capH / 0.70 * k;      // Versalhöhe und Grundlinie in m, Pixel je m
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
  id: 'rumpf', name: 'Fuselage skin', short: 'Fuselage', cat: 'Structure', ata: '53', color: 0xf0f2f4, clip: true, cast: true, recv: true, anchor: [6.6, 0.95, 0.15],
  text: 'The fuselage is an aluminium alloy semi-monocoque, built in Stans in Switzerland. The cabin has a flat floor without a step in the aisle, unusual in a jet of this size, because the wing passes below the floor and not through the cabin. The pressure cabin reaches from the cockpit to behind the cargo door, so the baggage flies in the same pressure and temperature as the passengers. The PC-24 is certified in the commuter category of CS-23, not as a large aeroplane under CS-25. In the model, windows, doors and gear wells are real openings.',
  facts: [['Overall length', '16.80 m'], ['Cabin', '7.02 m long, 1.69 m wide, 1.55 m high'], ['Cabin volume', '14.1 m³'], ['Differential pressure', 'max. 8.78 psi (8000 ft at FL450)'], ['Windows', '7 right, 6 left'], ['Material', 'Aluminium alloys, composite fairings'], ['First flight', '11 May 2015']],
  parts: ['Outer skin', 'Window panes', 'Cockpit windows', 'Inner lining', 'Tail cone']
});
(function () {
  const xs = uniq([].concat(stepsBy(XRAD, 4.8, 0.05), stepsBy(4.8, 10.4, 0.35), stepsBy(10.4, FLO, 0.1)));
  const g = gridGeo(xs, TS, (xx, t) => fpt(xx, t), { uv: skinUV, seam: true });
  const mO = c.m(0xffffff, paint({ map: SKIN.tex })), mI = c.m(0xffffff, { metal: 0.1, rough: 0.75, side: T.BackSide, vc: true });
  /* Innenseite: Grundierung; wo sie durch Fensterausschnitte der Verkleidung sichtbar wird, in Verkleidungsfarbe */
  (function () { const P = g.attributes.position, n = P.count, a = new Float32Array(n * 3), cP = lin(0x8f9c74), cC = lin(0x6f7b87), cK = lin(0xe4e2dc);
    for (let i = 0; i < n; i++) { const x = P.getX(i), y = P.getY(i), q = x < 3.86 ? (y > FLOOR + 0.3 ? cC : cP) : (x < 11.25 && y > FLOOR + 0.2 ? cK : cP); a[i * 3] = q.r; a[i * 3 + 1] = q.g; a[i * 3 + 2] = q.b; }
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
  const gg = gridGeo(uniq(stepsBy(5.5, 10.45, 0.3)), TS, (xx, t) => fpt(xx, t, -0.012), { uv: skinUV });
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
    /* schmaler Mittelpfosten im Rahmengrau */
    const W = CWIN[0]; c.add(gridGeo(stepsBy(W[0].x - 0.03, W[3].x + 0.04, 0.02), [-1, 1], (x, u) => fpt(x, tOfZ(x, 0.022 * u, true), 0.0015)), c.m(0x2b3036, { metal: 0.25, rough: 0.45 }), null, 'Cockpit windows', { cast: false });
  })();
  /* Innenverkleidung: Kabine hell, Cockpit graublau */
  const mL = c.m(0xdcdad3, { metal: 0, rough: 0.85, side: T.BackSide }), mLc = c.m(0xbfbbb3, { metal: 0, rough: 0.85, side: T.BackSide });
  [mL, mLc].forEach(m => { m.alphaMap = SKIN.aTex; m.alphaTest = 0.5; });
  c.add(gridGeo(uniq(stepsBy(3.86, 4.8, 0.1).concat(stepsBy(4.8, 10.4, 0.4), stepsBy(10.4, 11.2, 0.15))), TS, (xx, t) => fpt(xx, t, -0.055), { uv: skinUV }), mL, null, 'Cabin lining', { cast: false, recv: false });
  /* Cockpitverkleidung mit eigener, feiner Maske für die Fensterausschnitte (die Rumpfmaske ist hier zu grob und zeigt Treppenkanten) */
  const CKX0 = XRAD + 0.01, CKX1 = 3.86, ckUV = (xx, t) => [(xx - CKX0) / (CKX1 - CKX0), clamp(t / PI, 0, 1)];
  mLc.alphaMap = (function () {
    const W = LOW ? 768 : 1536, H = LOW ? 1024 : 2048, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const q = cv.getContext('2d');
    q.fillStyle = '#fff'; q.fillRect(0, 0, W, H); q.fillStyle = '#000';
    const poly = pts => { q.beginPath(); pts.forEach((p, i) => { const u = ckUV(p.x, tOfP(p.x, p.y, p.z)), X = u[0] * W, Y = (1 - u[1]) * H; if (i) q.lineTo(X, Y); else q.moveTo(X, Y); }); q.closePath(); q.fill(); };
    /* Die Verkleidung liegt 5 cm innen: Fensterrand zusätzlich von den Augpunkten beider Piloten und der Cockpitkamera auf die Verkleidung
       projizieren (Vereinigung), sonst verdeckt sie aus dem Sitz den oberen Teil der Scheiben */
    const EYES = [V(3.38, 0.50, 0.40), V(3.38, 0.50, -0.40), V(3.62, 0.56, -0.02)];
    const rho = P => { const s = sec(P.x), a = Math.abs(P.y - s.yc) / s.hh, b = Math.abs(P.z) / s.w, n = P.y >= s.yc ? s.nu : s.nl; return Math.pow(Math.pow(a, n) + Math.pow(b, n), 1 / n); };
    const onLining = (P, E) => {
      const u = E.clone().sub(P).normalize(); let lo = 0, hi = 0.8;
      for (let k = 0; k < 28; k++) { const s = (lo + hi) / 2, L = P.clone().addScaledVector(u, s), M = fv3(L.x, tOfP(L.x, L.y, L.z), -0.05); if (rho(L) > rho(M)) lo = s; else hi = s; }
      return P.clone().addScaledVector(u, (lo + hi) / 2);
    };
    SIDES.forEach(side => CWIN.forEach(Wn => { poly(cwRing(Wn, side, 0.022, 24)); const R = cwRing(Wn, side, 0.012, 24); EYES.forEach(E => poly(R.map(p => onLining(p, E)))); }));
    const t = new T.CanvasTexture(cv); t.anisotropy = 4; return t;
  })();
  c.add(gridGeo(stepsBy(CKX0, CKX1, 0.05), TS, (xx, t) => fpt(xx, t, -0.05), { uv: ckUV }), mLc, null, 'Cockpit lining', { cast: false, recv: true });
  /* Heckabschluss mit weisser Navigationsleuchte (kein APU-Auslass: der PC-24 hat keine APU) */
  const e = sec(FLO);
  c.add(gridGeo([1, 0.5, 0.001], TS, (r, t) => [FLO + 0.05 * Math.sqrt(1 - r * r), e.yc + e.hh * r * Math.sin(t), e.w * r * Math.cos(t)]), c.m(0xf0f2f4, paint({ side: T.DoubleSide })), null, 'Tail cone');
})();

c = comp({
  id: 'radom', name: 'Radome', cat: 'Structure', ata: '53-15', color: 0xe6e8ea, clip: true, cast: true, recv: true, anchor: [0.2, -0.45, 0.15],
  text: 'The nose tip is a radar-transparent composite cover with a honeycomb core. It protects the weather radar antenna and hinges upwards for maintenance. A lightning strike is conducted along the outside to the metal structure behind it.',
  facts: [['Material', 'Composite sandwich'], ['Inside', 'Weather radar antenna'], ['Open', 'Hinges at the top']],
  parts: ['Cover', 'Honeycomb core, inside', 'Radome joint']
});
(function () {
  const xs = [0, 0.0015, 0.006, 0.014, 0.026, 0.042, 0.062, 0.088, 0.12, 0.16, 0.21, 0.27, 0.34, 0.42, 0.52, 0.62, XRAD];
  const p = pivot(c.g, V(XRAD, FT(XRAD), 0.3), V(XRAD, FT(XRAD), -0.3), 1); ANIM.radome = p;
  const g = gridGeo(xs, TS, (xx, t) => fpt(xx, t), { seam: true });
  c.add(g, c.m(0xf0f1f2, paint({ rough: 0.5, cc: 0.6, ccr: 0.25 })), p.inner, 'Cover');
  c.add(g, c.m(0xbfae7c, { metal: 0, rough: 0.8, side: T.BackSide }), p.inner, 'Honeycomb core, inside', { cast: false, recv: false });
  /* Stoss zwischen Radom und Rumpf: schmale dunkle Fuge */
  const sp = []; for (let k = 0; k <= 96; k++) sp.push(fpt(XRAD - 0.002, -PI / 2 + k * TAU / 96, 0.0008));
  c.add(tube(sp, 0.003, { rs: 4, dens: 40 }), c.m(0x8e949a, { metal: 0.1, rough: 0.7 }), p.inner, 'Radome joint', { cast: false });
})();

/* ---------- Rumpfstruktur ---------- */
c = comp({
  id: 'struktur', name: 'Fuselage structure', short: 'Frames', cat: 'Structure', ata: '53', color: 0x8fa3b5, clip: true, vis: false, anchor: [13.2, 0.9, 0.2],
  text: 'Ring frames give the fuselage its shape, and longitudinal stringers stiffen the skin against buckling. Floor beams carry the flat cabin floor with the seat tracks. The pressure cabin begins at a flat bulkhead in the nose and ends at the aft pressure bulkhead behind the baggage area. Behind it, unpressurised, lies the aft equipment bay between the engines, with the vapour cycle air conditioning and the engine mount frames. Many large parts are milled from solid blocks instead of being riveted from many small ones.',
  facts: [['Pressure bulkheads', 'forward in the nose, aft behind the baggage area'], ['Aft equipment bay', 'unpressurised, between the engines'], ['Floor', 'flat, 1.16 m wide'], ['Seat rails', 'in the floor, for quick-change seats']],
  parts: ['Frames', 'Stringers', 'Floor cross beams', 'Seat rails', 'Forward pressure bulkhead', 'Aft pressure bulkhead', 'Engine mount frames']
});
(function () {
  const F = [], S = [], B = [];
  const frame = (xx, d1, ta, tb) => { const K = [[-0.022, 0.012], [0.022, 0.012], [0.022, d1], [-0.022, d1], [-0.022, 0.012]]; return gridGeo([0, 1, 2, 3, 4], range(ta, tb, Math.max(8, Math.round(72 * (tb - ta) / TAU))), (k, t) => fpt(xx + K[k][0], t, -K[k][1])); };
  for (let xx = 0.95; xx < 15.6; xx += 0.37) {
    const bay = xx > MLO.x0 - 0.2 && xx < MLO.x1 + 0.2, nb = xx > NLO.x0 && xx < NLO.x1, d1 = xx < 2.4 || xx > 13.5 ? 0.03 : 0.042;
    if (bay) { const tl = tOf(xx, MLO.yTop, 1); F.push(frame(xx, d1, tl, PI - tl)); }
    else if (nb) { const tl = tOfZ(xx, NLO.hz + 0.03, false); F.push(frame(xx, d1, tl, 3 * PI / 2 - (tl + PI / 2))); }
    else F.push(frame(xx, d1, -PI / 2, 3 * PI / 2));
    if (xx > 3.6 && xx < 11.2) { const w = halfW(xx, FLOOR - 0.06, 0.06); if (w > 0.2) B.push(box(0.035, 0.09, 2 * w, xx, FLOOR - 0.06, 0)); }
  }
  for (let k = 0; k < 22; k++) {
    const t = -PI / 2 + TAU * (k + 0.5) / 22, pts = [];
    for (let xx = 0.9; xx <= 15.6; xx += 0.42) pts.push(fpt(xx, t, -0.02));
    S.push(tube(pts, 0.008, { rs: 4, dens: 2.4 }));
  }
  [-0.52, -0.24, 0.24, 0.52].forEach(z => B.push(box(6.4, 0.02, 0.03, 7.6, FLOOR - 0.012, z)));
  const m = c.m(0x8fa3b5, { metal: 0.55, rough: 0.45 });
  c.add(merge(F), m, null, 'Frames'); c.add(merge(S), m, null, 'Stringers'); c.add(merge(B), c.m(0x7c90a3, { metal: 0.5, rough: 0.5 }), null, 'Cross beams and seat rails');
  /* verstärkte Spanten der Triebwerksaufhängung */
  c.add(merge([12.55, 13.35].map(x => frame(x, 0.09, -PI / 2, 3 * PI / 2))), c.m(0xb98a4a, { metal: 0.5, rough: 0.45 }), null, 'Engine mount frames');
  const mB = c.m(0x9fb1c1, { metal: 0.4, rough: 0.5 }), xf = 2.36, s1 = sec(xf);
  c.add(gridGeo(range(0, 1, 6), TS, (r, t) => { const p = fpt(xf, t, -0.015); return [xf, lerp(s1.yc, p[1], r), p[2] * r]; }), mB, null, 'Forward pressure bulkhead');
  const xb = 11.25, sb = sec(xb);
  c.add(gridGeo(range(0, 1, 10), TS, (r, t) => { const p = fpt(xb, t, -0.02); return [xb + 0.18 * (1 - r * r), lerp(sb.yc, p[1], r), p[2] * r]; }), mB, null, 'Aft pressure bulkhead');
})();

/* ====================== RUMPF-FLÜGEL-VERKLEIDUNG ====================== */
const BF = { x0: 3.95, x1: 11.9, y0: -0.90 };
/* Unterkante der Verkleidung in wirklichen Stationen, aus den Fotos */
const BFB = pchip([[3.7, -0.945], [4.2, -0.985], [4.6, -1.065], [5.0, -1.160], [5.5, -1.270], [6.0, -1.345], [6.6, -1.415], [7.4, -1.455], [9.1, -1.455], [9.8, -1.330], [10.5, -1.080], [11.3, -0.850]]);
function bfSec(x) { const k = sstep(BF.x0, 7.0, x) * (1 - sstep(9.7, BF.x1, x)), a = Math.min(1, k * 1.2); const yc = lerp(FB(x) + 0.07, BF.y0, a); return { k, yc, hw: lerp(0.10, 1.34, Math.pow(k, 0.85)), hb: Math.max(0.02, yc - BFB(XT(x))), ht: lerp(0.06, 0.36, k), n: lerp(2, 2.7, k) }; }
/* Punkt auf der Verkleidung: t wie am Rumpf (0 links, -PI/2 unten) */
function bfPt(x, t, off) {
  const s = bfSec(x), st = Math.sin(t), ct = Math.cos(t), n = st >= 0 ? 2 : s.n, h = st >= 0 ? s.ht : s.hb, e = 2 / n, a = spow(ct, e), b = spow(st, e);
  let y = s.yc + h * b, z = s.hw * a;
  if (off) { const nz = spow(a, n - 1) / s.hw, ny = spow(b, n - 1) / h, l = Math.hypot(nz, ny) || 1; y += off * ny / l; z += off * nz / l; }
  return [x, y, z];
}
const bfT = (x, z) => { const s = bfSec(x); return -Math.acos(Math.pow(clamp(z / s.hw, 0, 1), s.n / 2)); };   // Unterseite links, z > 0
const MDOOR = { z0: 0.70, z1: 1.31 };
c = comp({
  id: 'verkleidung', name: 'Wing-to-body fairing', short: 'Fairing', cat: 'Structure', ata: '53-95', color: 0xdfe2e5, cast: true, recv: true, label: false, anchor: [5.6, -1.2, 0.9],
  text: 'The wing passes below the cabin floor in one piece, so the fuselage gets a large rounded fairing underneath. It smooths the airflow and carries no loads. Inside are the centre wing box, the main gear bay and the brake hydraulic power pack. Two flush air inlets at the front feed cooling air. The outer part of each main gear bay is closed by a door on the leg; the wheels lie flush in the belly.',
  facts: [['Material', 'Composite panels'], ['Inside', 'Centre wing box, main gear bay, brake power pack'], ['Load-carrying', 'no, fairing only'], ['Air inlets', '2 flush inlets at the front']],
  parts: ['Fairing panels', 'Flush air inlets', 'Gear bay']
});
(function () {
  const XM = (MLO.x0 + MLO.x1) / 2, SL = 0.10, tA = bfT(XM, MDOOR.z0), tB = bfT(XM, MDOOR.z1);
  const xs = uniq(stepsBy(BF.x0, BF.x1, 0.12).concat([MLO.x0, MLO.x1, XM - SL, XM + SL])), ts = uniq(range(-PI / 2, 3 * PI / 2, 80).concat([tA, tB, 0, -0.12, PI, PI + 0.12, PI - tA, PI - tB]));
  const inHole = (x0, x1, t0, t1) => { const xm = (x0 + x1) / 2, tm = (t0 + t1) / 2; return (xm > MLO.x0 && xm < MLO.x1 && ((tm > tA && tm < tB) || (tm > PI - tB && tm < PI - tA))) || (xm > XM - SL && xm < XM + SL && ((tm > tB && tm < -0.12) || (tm > PI + 0.12 && tm < PI - tB))); };
  const mP = c.m(NIGHT, paint({ rough: 0.45 }));
  /* bündige Lufteinlässe vorn seitlich: dunkle, nach hinten breiter werdende Öffnung */
  const IN = []; SIDES.forEach(s => IN.push(gridGeo(range(0, 1, 10), range(-1, 1, 6), (u, v) => { const x = 5.32 + u * 0.62, tm = -0.62, h = 0.012 + 0.13 * Math.pow(u, 1.4), t = tm + v * h; return bfPt(x, s > 0 ? t : PI - t, 0.004); })));
  c.add(merge(IN), c.m(0x0c0f13, { metal: 0, rough: 0.95 }), null, 'Flush air inlets', { cast: false });
  /* Oberseite im Rumpf weglassen, sonst stösst sie durch den Kabinenboden */
  const inBody = (x0, x1, t0, t1) => { const xm = (x0 + x1) / 2, p = bfPt(xm, (t0 + t1) / 2); return p[1] > bfSec(xm).yc + 0.02 && Math.abs(p[2]) < halfW(xm, p[1], 0.10); };
  c.add(gridGeo(xs, ts, (xx, t) => bfPt(xx, t), { skip: (a, b, u, v) => inHole(a, b, u, v) || inBody(a, b, u, v) }), mP, null, 'Fairing panels');
  /* Schacht: dunkle Auskleidung mit Stirnwänden */
  const mD = c.m(0x7d868e, { metal: 0.2, rough: 0.7 }), L = [], WY = -0.80, bx = [MLO.x0 - 0.01, MLO.x1 + 0.01], zi = MDOOR.z0 - 0.01, skinY = (x, z) => bfPt(x, bfT(x, z), 0)[1], topY = (x, z) => { const q = bfSec(x); return Math.min(WY, q.yc + q.ht * Math.sqrt(Math.max(0, 1 - z * z / q.hw / q.hw)) - 0.03); };
  SIDES.forEach(s => {
    const zs = range(zi, 1.30, 10);
    L.push(gridGeo(range(bx[0], bx[1], 4), range(zi, 1.30, 8), (x, z) => [x, topY(x, z), z * s]), gridGeo(range(bx[0], bx[1], 6), [0, 1], (x, k) => [x, lerp(skinY(x, zi) + 0.004, WY, k), zi * s]));
    bx.forEach(x => L.push(gridGeo(zs, [0, 1], (z, k) => [x, lerp(skinY(x, z) + 0.004, topY(x, z), k), z * s])));
  });
  c.add(merge(L), mD, null, 'Gear bay', { cast: false, recv: false });
  /* Dichtungen rund um die Radschächte */
  const B = [], ring = (ts, xs2) => { ts.forEach(t => B.push(tube(stepsBy(MLO.x0, MLO.x1, 0.1).map(x => bfPt(x, t, 0.004)), 0.008, { rs: 5 }))); xs2.forEach(x => B.push(tube(range(ts[0], ts[1], 8).map(t => bfPt(x, t, 0.004)), 0.008, { rs: 5 }))); };
  ring([tA, tB], [MLO.x0, MLO.x1]); ring([PI - tB, PI - tA], [MLO.x0, MLO.x1]);
  c.add(merge(B), c.m(0x1c2126, { metal: 0, rough: 0.95 }), null, 'Seals of the gear bay', { cast: false });
})();

/* ====================== TÜREN ====================== */
c = comp({
  id: 'tueren', name: 'Doors', cat: 'Structure', ata: '52', color: 0xb8c4cf, clip: true, cast: true, recv: true, label: false, anchor: [4.6, 0.6, 0.9],
  text: 'The passenger door at the front left is hinged at the bottom, and its inside is the stair, so the aircraft needs no ground equipment. The special feature is at the rear left: a large cargo door with 1.25 by 1.30 m, wide enough for a standard pallet, a motorcycle or a stretcher. An electric motor swings it upwards. It lies just ahead of the left engine, so it must not be used while that engine is running, and it does not count as an emergency exit. Over the wing there is one emergency exit on each side.',
  facts: [['Passenger door', '0.61 × 1.34 m, with airstair'], ['Cargo door', '1.25 × 1.30 m, left, opens upwards by electric motor'], ['Emergency exits', '1 per side above the wing (Type IV)'], ['Cargo door', 'not an emergency exit, left engine off']],
  parts: ['Passenger door with stair', 'Overwing emergency exits', 'Cargo door']
});
const STAIR_ANG = 2.35;                   // Öffnungswinkel der Treppentür (rad)
(function () {
  const mO = c.m(0xffffff, paint({ map: SKIN.tex, side: T.DoubleSide })), mI = c.m(0xd3d8dd, { metal: 0.1, rough: 0.6 }), mA = c.m(0x8d99a5, { metal: 0.7, rough: 0.35 }), mE = c.m(0xf0ede6, { metal: 0, rough: 0.7 }), mP1 = c.m(0x1d2c3a, { metal: 0.75, rough: 0.06, op: 0.88, side: T.FrontSide }), mP2 = c.m(0xa9c6da, { metal: 0, rough: 0.1, op: 0.12, side: T.BackSide });
  /* Türblatt als Ausschnitt der Rumpfhaut: aussen mit Lack, innen Verkleidung und Rand */
  function leaf(x0, x1, y0, y1, side, dI, win) {
    const us = stepsBy(x0, x1, 0.2), vs = range(0, 1, 10), f = off => (xx, v) => fpt(xx, tOf(xx, lerp(y0, y1, v), side), off);
    const outer = gridGeo(us, vs, f(0.004), { uv: (xx, v) => skinUV(xx, tOf(xx, lerp(y0, y1, v), side)), flip: side < 0 });
    const per = []; us.forEach(xx => per.push([xx, y0])); vs.forEach(v => per.push([x1, lerp(y0, y1, v)])); us.slice().reverse().forEach(xx => per.push([xx, y1])); vs.slice().reverse().forEach(v => per.push([x0, lerp(y0, y1, v)]));
    const rim = gridGeo([0.004, -dI], per.map((_, i) => i), (off, i) => fpt(per[i][0], tOf(per[i][0], per[i][1], side), off));
    if (!win) return { outer, inner: merge([gridGeo(us, vs, f(-dI), { flip: side > 0 }), rim]) };
    /* Ausschnitt mit runden Ecken für das Fenster im Notausgang */
    const ui = uniq(range(x0, x1, 70).concat([win.x - win.w / 2, win.x + win.w / 2])), vi = range(0, 1, 84), inW = (a, b, v0, v1) => { const dx = Math.abs((a + b) / 2 - win.x) / (win.w / 2), dy = Math.abs(lerp(y0, y1, (v0 + v1) / 2) - (win.y0 + win.y1) / 2) / ((win.y1 - win.y0) / 2); return Math.pow(dx, 4) + Math.pow(dy, 4) < 1; };
    const pane = gridGeo(ui, vi, f(-0.012), { flip: side < 0, skip: (a, b) => Math.abs((a + b) / 2 - win.x) > win.w * 0.54 }), fr = []; for (let i = 0; i <= 72; i++) { const a = i * TAU / 72, r = 1.05 * Math.pow(Math.pow(Math.cos(a), 4) + Math.pow(Math.sin(a), 4), -0.25), X = win.x + win.w / 2 * r * Math.cos(a), Y = (win.y0 + win.y1) / 2 + (win.y1 - win.y0) / 2 * r * Math.sin(a); fr.push(fpt(X, tOf(X, Y, side), -dI)); }
    return { pane, outer: gridGeo(ui, vi, f(0.004), { uv: (xx, v) => skinUV(xx, tOf(xx, lerp(y0, y1, v), side)), flip: side < 0, skip: inW }), inner: merge([gridGeo(ui, vi, f(-dI), { flip: side > 0, skip: inW }), rim, tube(fr, 0.012, { rs: 6, dens: 90 })]) };
  }
  DOORS.forEach(d => d.s.forEach(side => {
    const x0 = d.x - d.w / 2 - 0.006, x1 = d.x + d.w / 2 + 0.006, nm = doorName(d, side), L = leaf(x0, x1, d.y0 - 0.006, d.y1 + 0.006, side, 0.05, d.n === 2 ? { x: d.x, w: WIN.w, y0: WIN.y0, y1: WIN.y1 } : null);
    let grp;
    if (d.n === 1) {
      /* Fluggasttür mit Treppe: Scharnier an der Unterkante, klappt nach aussen unten; die Stufen sitzen auf der Innenseite */
      const h = fpt(d.x, tOf(d.x, d.y0, side), 0.01), p = pivot(c.g, V(x0, h[1], h[2]), V(x1, h[1], h[2]), side); grp = p.inner; ANIM.stairs.push(p);
      const TR = [], SG = [], HR = [];
      const skinIn = y => halfW(d.x, y, 0.05);
      for (let k = 0; k < 5; k++) { const y = d.y0 + 0.14 + k * 0.255, z = skinIn(y); TR.push(rbox(d.w * 0.74, 0.03, 0.20, 0.01, d.x, y, z - 0.08, { rx: 0 })); }
      [-1, 1].forEach(q => { const X = d.x + q * d.w * 0.39; for (let k = 0; k < 5; k++) { const y0 = d.y0 + 0.05 + k * 0.245, y1 = y0 + 0.245; SG.push(rod([X, y0, skinIn(y0) - 0.08], [X, y1, skinIn(y1) - 0.08], 0.016, 6)); }
        HR.push(tube([V(X, d.y0 + 0.10, skinIn(d.y0 + 0.1) - 0.05), V(X, d.y0 + 0.22, skinIn(d.y0 + 0.22) - 0.32), V(X, d.y0 + 0.75, skinIn(d.y0 + 0.75) - 0.34), V(X, d.y1 - 0.12, skinIn(d.y1 - 0.12) - 0.08)], 0.010, { rs: 6, tension: 0.3 })); });
      /* Stufen liegen bei offener Tür waagrecht: im geschlossenen Zustand entsprechend geneigt eingebaut */
      const gT = merge(TR.map((g, k) => { const y = d.y0 + 0.14 + k * 0.255, z = skinIn(y) - 0.08; g.translate(0, -y, -z); g.rotateX(-STAIR_ANG); g.translate(0, y, z); return g; }));
      c.add(gT, c.m(0x4a525b, { metal: 0.3, rough: 0.8 }), grp, 'Airstair steps'); c.add(merge(SG), mA, grp, 'Airstair stringers', { cast: false }); c.add(merge(HR), c.m(0xd8b23a, { metal: 0.4, rough: 0.4 }), grp, 'Airstair handrails', { cast: false });
    } else {
      grp = new T.Group(); c.g.add(grp);
      const zz = halfW(d.x, d.y1 - 0.05, 0.06) * side; c.add(box(0.16, 0.025, 0.02, d.x, d.y1 - 0.05, zz), mA, grp, 'Handle, ' + nm, { cast: false });
    }
    c.add(L.outer, mO, grp, nm); c.add(L.inner, d.n === 2 ? mE : mI, grp, nm, { cast: false }); if (L.pane) { c.add(L.pane, mP1, grp, 'Window in the emergency exit', { cast: false, recv: false }); c.add(L.pane, mP2, grp, 'Window in the emergency exit', { cast: false, recv: false }); }
  }));
  CARGO.forEach(d => {
    const h = fpt((d.x0 + d.x1) / 2, tOf((d.x0 + d.x1) / 2, d.y1, 1), 0.006), p = pivot(c.g, V(d.x0, h[1], h[2]), V(d.x1, h[1], h[2]), 1);
    const L = leaf(d.x0 - 0.006, d.x1 + 0.006, d.y0 - 0.006, d.y1 + 0.006, 1, 0.05);
    c.add(L.outer, mO, p.inner, d.nm); c.add(L.inner, mI, p.inner, d.nm, { cast: false });
    p.big = true; ANIM.cargo.push(p);
    /* Gasfedern links und rechts am Türrahmen */
    [d.x0 + 0.05, d.x1 - 0.05].forEach(x => c.add(rod([x, d.y1 - 0.12, halfW(x, d.y1 - 0.12, 0.09)], [x, d.y0 + 0.55, halfW(x, d.y0 + 0.55, 0.09)], 0.012, 8), mA, p.inner, 'Cargo door struts', { cast: false }));
  });
})();
