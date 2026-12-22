/* ====================== RUMPF, RADOM, TÜREN, VERKLEIDUNG ====================== */
/* Lackierung ATPLReady «Horizont», von Dejan am 14.12.2026 für alle Flugzeuge gewählt (Vorlage: A321neo des Projekts): weisser Rumpf über
   nachtblauem Bauch, ein signalblaues Band wird nach hinten breiter und steigt vor der Seitenflosse über den Rumpfrücken; Heck, Leitwerk,
   Gondeln, Bauchverkleidung und Flügelspitzen nachtblau; Ring mit AR-Monogramm auf Leitwerk und Gondeln. */
const LIV = { navy: '#081446', sky: '#0868e2', night: '#0b1a47', tail: '#0b1a47', white: '#f6f7f8' }, NIGHT = 0x0b1a47;
/* Oberkante des dunklen Rumpfbodens in der Seitenansicht (x, y); hinter dem Flügel steigt sie mit der Pfeilung der Seitenflosse an */
const HZ = pchip([[1.6, -2.2], [3.3, -2.06], [6, -1.85], [9, -1.70], [14, -1.62], [22, -1.58], [30, -1.55], [36.5, -1.50], [41.5, -1.30], [45.0, -0.62], [47.5, 0.40], [49.0, 1.55], [50.4, 2.95], [51.5, 4.0], [63, 4.2]]);
const HZW = x => 0.12 + 0.66 * sstep(25, 48, x);                   // Höhe des hellblauen Bands darüber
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
/* Türen nach dem Boeing-Flughafenhandbuch (D6-58333, Bild 2.7.1): Mitte x ab Nase, Breite, Höhe. Vier Türpaare (Typ A). */
const DOORS = [{ n: 1, x: 6.30, w: 1.07, h: 1.87 }, { n: 2, x: 18.36, w: 1.07, h: 1.87 }, { n: 3, x: 35.43, w: 1.07, h: 1.87 }, { n: 4, x: 49.66, w: 1.07, h: 1.87 }];
DOORS.forEach(d => { d.y0 = FLOOR + 0.02; d.y1 = d.y0 + d.h; });
/* Frachttüren: vorn und hinten rechts je 2,69 m breit, die Bulk-Tür sitzt bei der 787 links (Bild 2.7.1); side +1 = links */
const CARGO = [{ x0: 9.655, x1: 12.345, y0: CFLOOR + 0.02, y1: CFLOOR + 1.72, side: -1, nm: 'Forward cargo door' }, { x0: 41.965, x1: 44.655, y0: CFLOOR + 0.02, y1: CFLOOR + 1.72, side: -1, nm: 'Aft cargo door' }, { x0: 47.27, x1: 48.23, y0: CFLOOR + 0.10, y1: CFLOOR + 1.24, side: 1, nm: 'Bulk cargo door' }];
/* Kabinenfenster der 787: die grössten im Linienverkehr, 0,27 × 0,47 m, elektrisch abdunkelbar. Teilung 0,61 m (24 Zoll);
   Gruppen in der Boeing-Seitenansicht (Bild 2.3.2) ausgemessen. Jeweils [x des ersten Fensters, Anzahl, Teilung]; über dem Flügel
   verdeckt die Zeichnung einige Fenster, dort läuft die Teilung durch. */
const WIN = { y0: FLOOR + 0.91, y1: FLOOR + 1.36, w: 0.27 }, WINX = [];
[[8.26, 9, 0.6075], [14.35, 5, 0.6075], [19.83, 24, 0.6115], [36.52, 14, 0.6075], [46.09, 4, 0.643]].forEach(g => { for (let i = 0; i < g[1]; i++) WINX.push(g[0] + i * g[2]); });
/* Cockpitfenster der linken Seite: die 787 hat nur vier Scheiben, je Seite eine grosse Frontscheibe und ein Seitenfenster mit spitzem
   hinterem Ende. Ecken = Schnittpunkte der geraden Glaskanten, gemeinsam aus sechs Fotos (EVA, Jetstar, Thai schräg vorn, Scoot seitlich,
   Thomson und KLM genau von vorn) mit Bugform und Kameraposen ausgeglichen (Dez. 2026): Brüstung 0,39 bis 0,48 m über der Rumpfachse,
   Oberkante 1,04 bis 1,08 m. Ecken als x mit Höhe y oder Abstand z von der Mitte; daraus wird ein Umriss mit stark gerundeten Ecken auf der Haut (= Glaskante). */
const CW_DEF = [
  { n: 'Windshield', p: [{ x: 1.479, z: 0.06 }, { x: 2.046, y: 0.462 }, { x: 2.689, y: 1.08 }, { x: 2.189, z: 0.06 }] },
  { n: 'Side window', p: [{ x: 2.159, y: 0.465 }, { x: 3.099, y: 0.39 }, { x: 3.461, y: 0.583 }, { x: 3.299, y: 1.041 }, { x: 2.774, y: 1.075 }] }   // gleicher Umlaufsinn wie die Frontscheibe; spitzes hinteres Ende wie auf den Fotos
];
const s3 = (x, t, off) => { const p = fpt(x, t, off); return V(p[0], p[1], p[2]); };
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
const CWIN = CW_DEF.map(d => outline(d, 0.12));   // Ecken stark gerundet wie die echten Scheiben (Tangentenlänge 0,12 m)
const NLG_BAY = { x0: 3.0, x1: 6.1, hz: 0.55 }, MLG_BAY = { x0: GEARX.main - 2.4, x1: GEARX.main + 2.4 };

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
  [XN, 17.0, 27.5, 38.5, 46.5, 53.5].forEach(x => C.fillRect(PX(x) - K, 0, 2 * K, TH));
  C.fillStyle = 'rgba(92,104,118,.20)';
  for (let x = 4.6; x < 58; x += 2.4) C.fillRect(PX(x) - K * 0.5, 0, K, TH);
  [0.20, 1.05, -0.42, -1.12].forEach(t => [t, PI - t].forEach(q => C.fillRect(PX(4.4), PY(q) - K * 0.7, PX(58) - PX(4.4), 1.4 * K)));
  SIDES.forEach(side => {
    DOORS.forEach(d => {
      const x0 = d.x - d.w / 2, x1 = d.x + d.w / 2; if (!inX(x0, x1)) return;
      stroke(C, rr(x0 - 0.016, x1 + 0.016, d.y0 - 0.016, d.y1 + 0.016, 0.13, side), '#6c7682', 3.2);
      /* schmales Türfenster in der Türmitte, auf Höhe der Kabinenfenster */
      fill(C, rr(d.x - 0.10, d.x + 0.10, d.y0 + 0.92, d.y0 + 1.34, 0.08, side), '#9aa3ad'); fill(C, rr(d.x - 0.078, d.x + 0.078, d.y0 + 0.942, d.y0 + 1.318, 0.07, side), '#101820');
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
    if (inX(1.4, 4)) CWIN.forEach(W => { const P = W.P.map(p => [PX(p[0]), PY(side > 0 ? p[1] : PI - p[1])]); stroke(C, P, '#2a3038', 4); fill(A, P, '#000'); });
    /* statische Druckabnehmer und Markierungen am Bug */
    if (inX(3, 6)) [[4.75, -0.75], [4.95, -0.75], [4.85, -1.0]].forEach(q => { const o = xy(q[0], q[1], side); C.fillStyle = '#9098a0'; C.beginPath(); C.arc(o[0], o[1], 3.2 * K, 0, TAU); C.fill(); });
  });
  CARGO.forEach(d => { if (!inX(d.x0, d.x1)) return; stroke(C, rr(d.x0 - 0.016, d.x1 + 0.016, d.y0 - 0.016, d.y1 + 0.016, 0.09, d.side), '#6c7682', 3.2); fill(A, rr(d.x0, d.x1, d.y0, d.y1, 0.08, d.side), '#000'); });
  if (inX(NLG_BAY.x0, NLG_BAY.x1)) under(NLG_BAY.x0, NLG_BAY.x1, NLG_BAY.hz).forEach(P => fill(A, P, '#000'));
  [[13.0, 14.2], [38.4, 39.4], [51.0, 51.9]].forEach(q => { if (inX(q[0], q[1])) under(q[0], q[1], 0.5).forEach(P => stroke(C, P, 'rgba(92,104,118,.6)', 2.2)); });
  const tex = new T.CanvasTexture(C.canvas); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  const aTex = new T.CanvasTexture(A.canvas); aTex.anisotropy = Math.min(8, MAXANI);
  return { tex, aTex };
}
const SKIN_N = makeSkin(0, XN, LOW ? 1024 : 2048, LOW ? 2048 : 4096), SKIN = makeSkin(XN, LEN, LOW ? 4096 : 8192, LOW ? 1024 : 2048);

/* Schriftzug eben in (x, y) gezeichnet und über die Höhe y auf die Haut gelegt; kleinere Zeile „787-9“ vor Tür 4 */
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
const TITLE = decal([['ATPL', LIV.navy, '700'], ['Ready', LIV.sky, '600']], 8.5, FLOOR + 1.66, 1.0);
const TYPE = decal([['787-9', LIV.navy, '700']], 45.6, FLOOR + 1.62, 0.44);

let c;
c = comp({
  id: 'rumpf', name: 'Fuselage skin', short: 'Fuselage', cat: 'Structure', ata: '53', color: 0xf0f2f4, clip: true, cast: true, recv: true, anchor: [20, 3.2, 1.0],
  text: 'The 787 is the first airliner with a fuselage made of carbon-fibre-reinforced plastic (CFRP). Instead of many sheet metal panels it consists of a few barrel sections, each wound in one piece on a mandrel and baked in an autoclave; this saves thousands of rivets and joints. CFRP hardly fatigues or corrodes: that is why the cabin may be kept at a cabin altitude of 6,000 ft instead of 8,000 ft, with higher humidity, and the windows are the largest in airline service.',
  facts: [['Overall length', '62.81 m (fuselage alone 62.00 m)'], ['Fuselage cross-section', '5.77 m wide, 5.94 m high'], ['Cabin width', 'approx. 5.49 m'], ['Fenster', '0.27 × 0.47 m, electrically dimmable'], ['Material', 'CFRP barrel sections, about 50% of the structure']],
  parts: ['Outer skin', 'Cabin windows', 'Cockpit windows', 'Tail cone', 'Inside']
});
(function () {
  const mI = c.m(0xdcd8cf, { metal: 0, rough: 0.85, side: T.BackSide, glow: 0xdcd8cf, gi: 0.22 }); mI.userData.noHi = true;
  const skinMat = (S, alpha) => { const m = c.m(0xffffff, paint({ map: S.tex })); if (alpha) { m.alphaMap = S.aTex; m.alphaTest = 0.5; } return m; };
  const mN = skinMat(SKIN_N, true), mM = skinMat(SKIN, true), mIN = mI.clone(), mIM = mI.clone(); c.mats.push(mIN, mIM);
  mIN.alphaMap = SKIN_N.aTex; mIM.alphaMap = SKIN.aTex; mIN.alphaTest = mIM.alphaTest = 0.5;
  const gN = gridGeo(uniq(stepsBy(1.10, 4.2, 0.05).concat(stepsBy(4.2, XN, 0.2))), TS, (xx, t) => fpt(xx, t), { uv: noseUV, nrm: fnrm });
  const gM = gridGeo(uniq(stepsBy(XN, 45.6, 0.8).concat(stepsBy(45.6, LEN, 0.3))), TS, (xx, t) => fpt(xx, t), { uv: skinUV, nrm: fnrm });
  c.add(gN, mN, null, 'Outer skin, nose section'); c.add(gN, mIN, null, 'Inside of the skin', { cast: false, recv: false });
  c.add(gM, mM, null, 'Outer skin'); c.add(gM, mIM, null, 'Inside of the skin', { cast: false, recv: false });
  /* Heck: der Konus endet in der runden Auslassöffnung der APU (Rohr nach innen, dunkel) */
  { const yc = (FT(LEN) + FB(LEN)) / 2; c.add(gridGeo([0, 1, 2], TS, (k, t) => { const p = fpt(LEN, t); return k === 0 ? p : k === 1 ? [LEN - 0.02, lerp(p[1], yc, 0.12), p[2] * 0.88] : [LEN - 0.6, lerp(p[1], yc, 0.2), p[2] * 0.8]; }), c.m(0x2a2e33, { metal: 0.6, rough: 0.6, side: T.DoubleSide }), null, 'APU exhaust'); }
  [TITLE, TYPE].forEach((D, k) => {
    const xs = stepsBy(D.x0, D.x1, 0.1), xm = (D.x0 + D.x1) / 2, m = c.m(0xffffff, { map: D.tex, metal: 0, rough: 0.6, side: T.FrontSide, env: 0.3 });
    m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -4; m.polygonOffsetUnits = -4;
    SIDES.forEach(side => {
      const ts = range(tOf(xm, D.yL, side), tOf(xm, D.yT, side), 24);
      c.add(gridGeo(xs, ts, (xx, t) => fpt(xx, t, 0.006), { flip: side < 0, uv: (xx, t) => { const u = (xx - D.x0) / (D.x1 - D.x0); return [side > 0 ? u : 1 - u, (fpt(xx, t)[1] - D.yL) / (D.yT - D.yL)]; } }), m, null, k ? 'Type designation 787-9' : 'ATPLReady lettering', { cast: false });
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
    /* Rahmen wie auf den Fotos: heller Streifen von rund 5 cm ausserhalb der Glaskante (Umriss = Glaskante) */
    const kk = i => 0.05 / (s3(W.P[i][0], W.P[i][1]).distanceTo(s3(W.c[0], W.c[1])) || 1);
    FR.push(gridGeo(idx, [0, 1, 2, 3], (i, j) => { const k = kk(i); return at(i, [1 + k * 1.0, 1 + k * 0.8, 1 + k * 0.08, 1 - k * 0.2][j], [0.001, 0.005, 0.005, -0.02][j]); }, { flip: side > 0 }));
    GC.push(gridGeo(idx, [0, 0.3, 0.6, 0.85, 1.02], (i, k) => at(i, Math.max(k, 0.001), -0.02), { flip: side > 0 }));
  }));
  const gCab = merge(G), gCk = merge(GC);
  c.add(gCab, mG1, null, 'Cabin windows', { cast: false, recv: false }); c.add(gCab, mG2, null, 'Cabin windows', { cast: false, recv: false });
  c.add(gCk, mG1, null, 'Cockpit windows', { cast: false, recv: false }); c.add(gCk, mG2, null, 'Cockpit windows', { cast: false, recv: false });
  c.add(merge(FR), c.m(0xd0d5da, { metal: 0.1, rough: 0.45, side: T.DoubleSide }), null, 'Cockpit window frames', { cast: false });
  /* Mittelpfosten und Scheibenwischer */
  const wip = [];
  SIDES.forEach(side => { const P = [1.47, 1.60, 1.73, 1.85].map(x => s3(x, tOfZ(x, 0.19 * side, true), 0.028)); wip.push(rod(P[0], P[1], 0.011, 6), rod(P[1], P[3], 0.007, 5), rod(P[1].clone().add(V(0, 0, 0.012 * side)), P[3].clone().add(V(0, 0, 0.012 * side)), 0.009, 5), sph(0.025, P[0].x, P[0].y, P[0].z)); });
  c.add(merge(wip), c.m(0x1b1f24, { metal: 0.4, rough: 0.5 }), null, 'Windshield wipers', { cast: false });
  /* Heck: Auslass der APU */
})();

c = comp({
  id: 'radom', name: 'Radome', short: 'Radome', cat: 'Avionics and lights', ata: '53', color: 0xd9dde2, cast: true, anchor: [0.5, 0.1, 0.7],
  text: 'The composite nose cap is transparent to radar waves. Behind it the weather radar antenna turns; below it sits the glide slope receiver. The radome swings up for maintenance.',
  facts: [['Material', 'Glass-fibre sandwich'], ['Behind it', 'Weather radar with windshear warning, glide slope antennas']],
  parts: ['Radome', 'Weather radar antenna']
});
(function () {
  const xs = uniq([1e-6, 0.0003, 0.001, 0.003, 0.006, 0.01, 0.02, 0.035, 0.06, 0.08].concat(stepsBy(0.1, 1.10, 0.04)));   // endet genau am ersten Ring der Bugsektion
  c.add(gridGeo(xs, TS, (xx, t) => fpt(xx, t), { nrm: fnrm }), c.m(0xf6f7f8, paint()), null, 'Radome');
  /* Radomnaht: auf allen Fotos als feine Linie sichtbar, leicht nach vorn geneigt (oben x 1,05, unten x 1,33; an vier Fotos vermessen) */
  const sx = t => { let x = SEAM_A; for (let i = 0; i < 5; i++) x = SEAM_A + SEAM_B * fpt(x, t)[1]; return x; };
  const SX = TS.map(sx).concat([sx(TS[0])]), TT = TS.concat([TS[0] + TAU]);
  c.add(gridGeo([-1, 1], range(0, TT.length - 1, TT.length - 1), (j, i) => fpt(SX[i] + j * 0.007, TT[i], 0.004), { nrm: (j, i) => fnrm(SX[i], TT[i]) }), c.m(0x7d8792, { metal: 0, rough: 0.6, op: 0.7, side: T.FrontSide }), null, 'Radome joint', { cast: false, recv: false });
})();
const RADAR = new T.Group(); RADAR.position.set(0.95, -1.02, 0); byId.radom.g.add(RADAR);
RADAR.add(new T.Mesh(merge([cyl(0.34, 0.34, 0.05, 'x', 0, 0, 0, 30), cyl(0.05, 0.05, 0.30, 'x', 0.18, 0, 0, 10)]), byId.radom.m(0x7f8a95, { metal: 0.6, rough: 0.4 })));

c = comp({
  id: 'tueren', name: 'Doors', short: 'Doors', cat: 'Cabin and cargo', ata: '52', color: 0xe2e6ea, cast: true, anchor: [18.36, 0.6, 3.0],
  text: 'The 787-9 has four type A doors per side; passengers board on the left, servicing is on the right. The doors are plug doors: cabin pressure presses them into the frame. To open, they lift, swing outwards and slide forward along the fuselage; an electric drive assists. Low on the right are the large cargo doors for the forward and aft holds; the bulk door for loose baggage is at the rear on the left.',
  facts: [['Doors', '1.07 × 1.88 m, 4 per side (type A)'], ['Door sill', '4.2 to 4.8 m above ground'], ['Forward cargo door', '2.69 × 1.70 m, right'], ['Aft cargo door', '2.69 × 1.70 m, right'], ['Bulk door', 'rear left'], ['Escape slides', 'in every door, dual lane']],
  parts: ['Cabin doors 1–4', 'Cargo doors', 'Escape slide packs']
});
const ANIM = { doors: [], cargo: [], slats: [], kru: [], flaps: [], flaperon: [], ail: [], spoil: [], elev: [], ths: [], rud: [], fold: [] };
(function () {
  const mIn = c.m(0xd2ccc0, { rough: 0.7, side: T.BackSide }); FUS.doorMat = [SKIN_N, SKIN].map(S => c.m(0xffffff, paint({ map: S.tex })));
  SIDES.forEach(side => DOORS.forEach(d => {
    const g = new T.Group(); c.g.add(g);
    const ts = range(tOf(d.x, d.y0, side), tOf(d.x, d.y1, side), 14), xs = range(d.x - d.w / 2, d.x + d.w / 2, 6);
    const geo = gridGeo(xs, ts, (xx, t) => fpt(xx, t, 0.004), { flip: side < 0, uv: d.x < XN ? noseUV : skinUV });
    c.add(geo, FUS.doorMat[d.x < XN ? 0 : 1], g, 'Door ' + d.n + (side > 0 ? ' links' : ' rechts')); c.add(geo, mIn, g, 'Door ' + d.n);
    ANIM.doors.push({ g, w: d.w, side });
  }));
  const mC = FUS.doorMat[1];   // Frachttüren tragen die Hauttextur: Band und dunkler Bauch laufen über sie hinweg
  CARGO.forEach(d => {
    const sd = d.side, tTop = tOf((d.x0 + d.x1) / 2, d.y1, sd), A = fv3(d.x0, tTop, 0.01), B = fv3(d.x1, tTop, 0.01);
    const p = sd < 0 ? pivot(c.g, B, A) : pivot(c.g, A, B); const ts = range(tOf(d.x0, d.y0, sd), tTop, 10);
    c.add(gridGeo(range(d.x0, d.x1, 6), ts, (xx, t) => fpt(xx, t, 0.004), { flip: sd < 0, uv: skinUV }), mC, p.inner, d.nm);
    c.add(gridGeo(range(d.x0, d.x1, 6), ts, (xx, t) => fpt(xx, t, 0.004), { flip: sd < 0 }), mIn, p.inner, d.nm);
    ANIM.cargo.push(p);
  });
})();

c = comp({
  id: 'verkleidung', name: 'Wing-to-body fairing', short: 'Fairing', cat: 'Structure', ata: '53', color: 0xdfe3e7, cast: true, recv: true, clip: true, anchor: [28, -2.9, 2.6],
  text: 'The large belly fairing smooths the junction between wing and fuselage. Below it lie the centre wing box, the gear bays, the air conditioning packs and many lines. It is made of light composite panels and carries no loads.',
  facts: [['Length', 'approx. 19 m'], ['Material', 'Composite sandwich'], ['Below it', 'Centre wing box, main gear bay, packs']],
  parts: ['Belly fairing', 'Access panels']
});
(function () {
  /* Umriss aus der Boeing-Seitenansicht und Draufsicht: Bauch knapp unter dem Rumpf, hinten läuft die Verkleidung in eine Spitze aus */
  const yb = pchip([[19.3, -2.2], [20.5, -2.7], [22.5, -2.94], [25, -3.02], [33, -3.02], [35.5, -2.92], [37, -2.62], [38, -2.25]]);
  const yt = pchip([[19.3, -1.5], [21, -1.0], [24, -0.75], [33, -0.75], [36, -1.15], [38, -1.85]]);
  const wd = pchip([[19.3, 2.35], [21, 2.92], [23, 3.18], [33, 3.18], [35.5, 3.02], [37, 2.68], [38, 2.25]]);
  const secs = stepsBy(19.3, 38, 0.35).map(x => ({ x, y0: yb(x), y1: yt(x), w: wd(x) }));
  const g = loft(secs, 2.4, 48);
  c.add(g, c.m(NIGHT, paint()), null, 'Belly fairing');
  /* Lufteinlässe vorn an der Verkleidung (Fotos Paris 2013): je Seite ein rechteckiger Staulufteinlass für die Wärmetauscher der Klimaanlage
     und darunter die Hutze, durch die die elektrischen Kabinenluftverdichter ansaugen. Lage nach den Fotos geschätzt. */
  const e = 2 / 2.4, fp = (x, a, k) => { const y0 = yb(x), y1 = yt(x); return [x, (y0 + y1) / 2 + (y1 - y0) / 2 * k * spow(Math.sin(a), e), wd(x) * k * spow(Math.cos(a), e)]; };
  const mDark = c.m(0x0c0e11, { metal: 0.3, rough: 0.7, side: T.DoubleSide }), mRim = c.m(0xaeb5bc, { metal: 0.6, rough: 0.4, side: T.DoubleSide });
  const patch = (x0, x1, a0, a1, k) => gridGeo(range(x0, x1, 6), range(a0, a1, 4), (x, a) => fp(x, a, k));
  const rim = both(merge([patch(21.22, 22.38, -0.66, -0.63, 1.006), patch(21.22, 22.38, -0.37, -0.34, 1.006), patch(21.22, 21.27, -0.66, -0.34, 1.006), patch(22.33, 22.38, -0.66, -0.34, 1.006)]));
  c.add(both(patch(21.27, 22.33, -0.63, -0.37, 1.004)), mDark, null, 'Ram air inlet', { cast: false }); c.add(rim, mRim, null, 'Ram air inlet', { cast: false });
  { const q = fp(22.55, -0.92, 1), sc = sph(1, 0, 0, 0, 0.62, 0.15, 0.24, 16, 10), mouth = sph(1, -0.36, 0, 0, 0.3, 0.105, 0.17, 12, 8);
    const put = g2 => { g2.rotateX(0.55); g2.translate(q[0], q[1] - 0.02, q[2] + 0.02); return g2; };
    c.add(both(put(sc)), c.m(NIGHT, paint()), null, 'Cabin air compressor inlet'); c.add(both(put(mouth)), mDark, null, 'Cabin air compressor inlet', { cast: false }); }
})();

c = comp({
  id: 'antennen', name: 'Antennas', short: 'Antennas', cat: 'Avionics and lights', ata: '23 / 34', color: 0xd9dde2, cast: true, anchor: [17, 3.3, 0.2],
  text: 'Radio and navigation antennas sit on the top and bottom of the fuselage so that at least one always sees the ground station or the satellite. The swept blades are the VHF communication antennas, the small blades below are for DME and the transponder, the flat fairing on top covers the satellite antenna. Flush plates serve TCAS, GPS, the radio altimeters and the marker receiver. The positions in the model are approximate.',
  facts: [['VHF', '3 radios, blade antennas top and bottom'], ['SATCOM', 'flat antenna fairing on top'], ['Under the belly', 'DME, transponder, radio altimeters, marker'], ['In the fin', 'VOR and HF antennas'], ['In the radome', 'Weather radar, localizer and glide slope']],
  parts: ['VHF blade antennas', 'SATCOM fairing', 'DME and transponder blades', 'TCAS and GPS plates']
});
(function () {
  /* Schwertantenne: gepfeilte, zugespitzte Platte mit linsenförmigem Querschnitt; up = auf dem Rumpfrücken, sonst unter dem Bauch */
  function blade(x, up, h, ch) {
    const y0 = yOfZ(x, 0, up) + (up ? -0.02 : 0.02), sg = up ? 1 : -1, as = range(0, TAU, 10);
    return gridGeo(range(0, 1, 5), as, (k, a) => { const cc = ch * (1 - 0.5 * k), xc = x + 0.55 * h * k + cc / 2; return [xc - cc / 2 * Math.cos(a), y0 + sg * h * k, 0.022 * (1 - 0.4 * k) * Math.sin(a)]; }, { flip: !up });
  }
  const plate = (x, up, l, w) => { const y = yOfZ(x, 0, up); return sph(1, x, y, 0, l / 2, 0.035, w / 2, 14, 8); };
  const mW = c.m(0xf6f7f8, paint()), mN = c.m(NIGHT, paint()), mG = c.m(0xc9ced3, { metal: 0.2, rough: 0.5 });
  c.add(merge([blade(16.9, true, 0.42, 0.42), blade(52.2, true, 0.22, 0.26)]), mW, null, 'VHF blade antenna (top)');
  c.add(merge([blade(15.2, false, 0.40, 0.42), blade(41.6, false, 0.40, 0.42)]), mN, null, 'VHF blade antenna (bottom)');
  c.add(merge([blade(11.9, false, 0.12, 0.16), blade(13.1, false, 0.12, 0.16), blade(40.2, false, 0.12, 0.16)]), mN, null, 'DME and transponder blades');
  c.add(merge([sph(1, 36.4, RH - 0.02, 0, 1.25, 0.13, 0.42, 20, 10), plate(8.6, true, 0.42, 0.30), plate(12.6, true, 0.16, 0.13), plate(13.4, true, 0.16, 0.13)]), mW, null, 'SATCOM fairing, TCAS and GPS plates');
  c.add(merge([plate(9.3, false, 0.42, 0.30), plate(43.2, false, 0.2, 0.2), plate(44.0, false, 0.2, 0.2), plate(45.4, false, 0.2, 0.2), plate(46.2, false, 0.2, 0.2)]), mG, null, 'TCAS, radio altimeter and marker plates', { cast: false });
})();
