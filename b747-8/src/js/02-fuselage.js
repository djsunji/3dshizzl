/* ====================== RUMPF, RADOM, TÜREN, VERKLEIDUNG ====================== */
/* Lackierung ATPLReady «Horizont», von Dejan am 14.12.2026 für alle Flugzeuge gewählt (Vorlage: A321neo des Projekts): weisser Rumpf über
   nachtblauem Bauch, ein signalblaues Band wird nach hinten breiter und steigt vor der Seitenflosse über den Rumpfrücken; Heck, Leitwerk,
   Gondeln, Bauchverkleidung und Klappspitzen nachtblau; Ring mit AR-Monogramm auf Leitwerk und Gondeln. */
const LIV = { navy: '#081446', sky: '#0868e2', night: '#0b1a47', tail: '#0b1a47', white: '#f6f7f8' }, NIGHT = 0x0b1a47;
/* Oberkante des dunklen Rumpfbodens in der Seitenansicht (x, y); hinter dem Flügel steigt sie mit der Pfeilung der Seitenflosse an */
const HZ = pchip([[3.0, -2.72], [6, -2.36], [10, -2.10], [16, -1.98], [26, -1.92], [40, -1.86], [50, -1.80], [53.2, -1.58], [55.5, -0.95], [57.5, 0.52], [59.5, 2.15], [61.2, 3.45], [62.6, 4.6], [76, 4.8]]);
const HZW = x => 0.14 + 0.72 * sstep(30, 57, x);                   // Höhe des hellblauen Bands darüber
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
/* Türen nach dem Boeing-Flughafenhandbuch (D6-58326-3, Bild 2.7.1): Mitte x ab Nase. Fünf Türpaare auf dem Hauptdeck,
   Öffnung 1,07 × 1,93 m (Tür 1,19 m breit); dazu je Seite eine kleinere Tür im Oberdeck (Notausstieg, Seitenansicht Bild 2.3.2). */
const DOORS = [9.5, 22.9, 34.7, 46.3, 60.8].map((x, i) => ({ n: i + 1, x, w: 1.07, h: 1.93, y0: FLOOR + 0.02 }));
DOORS.push({ n: 'O', x: 15.35, w: 0.86, h: 1.62, y0: UFLOOR + 0.03, up: true });
DOORS.forEach(d => { d.y1 = d.y0 + d.h; });
/* Frachttüren auf der rechten Seite (Bild 2.7.1, 2.7.4 bis 2.7.6): vorn Mitte 13,3 m, hinten 50,67 m, je 2,64 × 1,68 m; Bulk 54,28 m, 1,12 × 1,19 m */
const CARGO = [{ x0: 11.98, x1: 14.62, y0: CFLOOR + 0.02, y1: CFLOOR + 1.70, nm: 'Forward cargo door' }, { x0: 49.35, x1: 51.99, y0: CFLOOR + 0.02, y1: CFLOOR + 1.70, nm: 'Aft cargo door' }, { x0: 53.72, x1: 54.84, y0: -2.55, y1: -1.36, nm: 'Bulk cargo door' }];
/* Kabinenfenster: Teilung 0,508 m (Spantabstand 20 Zoll), 0,25 × 0,38 m; Gruppen in der Boeing-Seitenansicht (Bild 2.3.2) ausgezählt.
   Jeweils [x des ersten Fensters, Anzahl]. WINU: Fenster des Oberdecks im Buckel. */
const WIN = { y0: FLOOR + 0.82, y1: FLOOR + 1.20, w: 0.25 }, WINX = [];
[[1.59, 14], [10.76, 22], [24.01, 12], [30.61, 1], [31.62, 1], [32.64, 2], [36.5, 16], [47.39, 25]].forEach(g => { for (let i = 0; i < g[1]; i++) WINX.push(g[0] + i * 0.508); });
const WINU = { y0: UFLOOR + 0.88, y1: UFLOOR + 1.26, w: 0.25 }, WINUX = [];
[[9.76, 10], [16.36, 20]].forEach(g => { for (let i = 0; i < g[1]; i++) WINUX.push(g[0] + i * 0.508); });
/* Cockpitfenster der linken Seite (Seitenansicht Bild 2.3.2: Fensterband 3,06 bis 3,56 m über der Rumpfmitte, x 4,85 bis 6,44 m;
   Pfosten bei 5,35 und 6,03 m). Das Cockpit liegt im Buckel über dem Hauptdeck: Frontscheibe (Nr. 1) auf der schrägen Nase,
   dahinter Seitenfenster Nr. 2 und Nr. 3. Ecken als x mit Höhe y oder Abstand z von der Mitte. */
const CW_DEF = [
  { n: 'Windshield', p: [{ x: 4.80, z: 0.07 }, { x: 5.05, y: 3.10 }, { x: 5.32, y: 3.08 }, { x: 5.55, y: 3.50 }, { x: 5.25, z: 0.07 }] },
  { n: 'Side window 2', p: [{ x: 5.42, y: 3.07 }, { x: 5.96, y: 2.97 }, { x: 5.98, y: 3.50 }, { x: 5.64, y: 3.52 }] },
  { n: 'Side window 3', p: [{ x: 6.08, y: 2.96 }, { x: 6.42, y: 2.97 }, { x: 6.42, y: 3.44 }, { x: 6.08, y: 3.50 }] }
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
const CWIN = CW_DEF.map(d => outline(d, 0.06));
const NLG_BAY = { x0: 5.05, x1: 8.75, hz: 0.66 }, MLG_BAY = { x0: GEARX.main - 2.4, x1: GEARX.main + 2.4 };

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
  [XN, 20.2, 29.6, 43.2, 56.0, 63.6, 69.8].forEach(x => C.fillRect(PX(x) - K, 0, 2 * K, TH));
  C.fillStyle = 'rgba(92,104,118,.20)';
  for (let x = 4.6; x < 70; x += 2.54) C.fillRect(PX(x) - K * 0.5, 0, K, TH);
  [0.20, 1.05, -0.42, -1.12].forEach(t => [t, PI - t].forEach(q => C.fillRect(PX(Math.max(xa, 4.4)), PY(q) - K * 0.7, PX(70) - PX(Math.max(xa, 4.4)), 1.4 * K)));
  SIDES.forEach(side => {
    DOORS.forEach(d => {
      const x0 = d.x - d.w / 2, x1 = d.x + d.w / 2; if (!inX(x0, x1)) return;
      stroke(C, rr(x0 - 0.016, x1 + 0.016, d.y0 - 0.016, d.y1 + 0.016, 0.13, side), '#6c7682', 3.2);
      /* schmales Türfenster, in der Boeing-Zeichnung 0,30 m hinter der Türmitte auf Höhe der Kabinenfenster */
      fill(C, rr(d.x - 0.10, d.x + 0.10, d.y0 + 0.86, d.y0 + 1.22, 0.08, side), '#9aa3ad'); fill(C, rr(d.x - 0.078, d.x + 0.078, d.y0 + 0.882, d.y0 + 1.198, 0.07, side), '#101820');
      fill(C, rr(x0 + 0.12, x0 + 0.40, d.y0 + 0.80, d.y0 + 0.90, 0.02, side), '#5b6670');
      stroke(C, rr(x0 + 0.06, x1 - 0.06, d.y0 + 0.02, d.y0 + 0.30, 0.03, side), 'rgba(92,104,118,.35)', 1.6);
      fill(A, rr(x0, x1, d.y0, d.y1, 0.12, side), '#000');
    });
    [[WIN, WINX], [WINU, WINUX]].forEach(G => G[1].forEach(xx => {
      const Wd = G[0]; if (!inX(xx - 0.3, xx + 0.3)) return;
      fill(C, rr(xx - Wd.w / 2 - 0.03, xx + Wd.w / 2 + 0.03, Wd.y0 - 0.03, Wd.y1 + 0.03, 0.125, side), '#c3c9cf');
      fill(C, rr(xx - Wd.w / 2 - 0.012, xx + Wd.w / 2 + 0.012, Wd.y0 - 0.012, Wd.y1 + 0.012, 0.11, side), '#6f7a85');
      fill(A, rr(xx - Wd.w / 2, xx + Wd.w / 2, Wd.y0, Wd.y1, 0.10, side), '#000');
    }));
    if (inX(4.5, 6.6)) CWIN.forEach(W => { const P = W.P.map(p => [PX(p[0]), PY(side > 0 ? p[1] : PI - p[1])]); stroke(C, P, '#2a3038', 4); fill(A, P, '#000'); });
    /* statische Druckabnehmer und Markierungen am Bug */
    if (inX(4, 7)) [[5.55, -0.95], [5.75, -0.95], [5.65, -1.2]].forEach(q => { const o = xy(q[0], q[1], side); C.fillStyle = '#9098a0'; C.beginPath(); C.arc(o[0], o[1], 3.2 * K, 0, TAU); C.fill(); });
  });
  /* APU-Auslass links am Heckkonus */
  CARGO.forEach(d => { if (!inX(d.x0, d.x1)) return; stroke(C, rr(d.x0 - 0.016, d.x1 + 0.016, d.y0 - 0.016, d.y1 + 0.016, 0.09, -1), '#6c7682', 3.2); fill(A, rr(d.x0, d.x1, d.y0, d.y1, 0.08, -1), '#000'); });
  if (inX(NLG_BAY.x0, NLG_BAY.x1)) under(NLG_BAY.x0, NLG_BAY.x1, NLG_BAY.hz).forEach(P => fill(A, P, '#000'));
  [[16.0, 17.4], [26.0, 27.2], [57.5, 58.6]].forEach(q => { if (inX(q[0], q[1])) under(q[0], q[1], 0.5).forEach(P => stroke(C, P, 'rgba(92,104,118,.6)', 2.2)); });
  const tex = new T.CanvasTexture(C.canvas); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  const aTex = new T.CanvasTexture(A.canvas); aTex.anisotropy = Math.min(8, MAXANI);
  return { tex, aTex };
}
const SKIN_N = makeSkin(0, XN, LOW ? 1024 : 2048, LOW ? 2048 : 4096), SKIN = makeSkin(XN, LEN, LOW ? 4096 : 8192, LOW ? 1024 : 2048);

/* Schriftzug eben in (x, y) gezeichnet und über die Höhe y auf die Haut gelegt: «ATPLReady» zwischen Haupt- und Oberdeckfenstern,
   kleinere Zeile „747-8“ hinter Tür 4 */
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
const TITLE = decal([['ATPL', LIV.navy, '700'], ['Ready', LIV.sky, '600']], 11.4, 0.92, 1.15);
const TYPE = decal([['747-8', LIV.navy, '700']], 50.2, 0.86, 0.46);

let c;
c = comp({
  id: 'rumpf', name: 'Fuselage skin', short: 'Fuselage', cat: 'Structure', ata: '53', color: 0xf0f2f4, clip: true, cast: true, recv: true, anchor: [20, 4.3, 1.0],
  text: 'The 747 fuselage is an aluminium semi-monocoque: skin, frames and stringers. Its trademark is the hump: at the front, a second deck, the upper deck, sits above the main deck, with the cockpit right at its front. In the late 1960s Boeing designed the 747 so that the freighter could have a nose door; that is why the cockpit is not in the way but above it. The 747-8 is stretched by 5.6 m compared with the 747-400 (4.1 m ahead of and 1.5 m behind the wing) and has a longer upper deck.',
  facts: [['Overall length', '76.25 m (fuselage alone 74.22 m)'], ['Fuselage width', '6.50 m'], ['Fuselage height with hump', '7.84 m'], ['Main deck cabin width', 'approx. 6.1 m'], ['Material', 'Aluminium alloys, steel and titanium at highly loaded points']],
  parts: ['Outer skin', 'Main deck cabin windows', 'Upper deck windows', 'Cockpit windows', 'Tail cone', 'Inside']
});
(function () {
  const mI = c.m(0xdcd8cf, { metal: 0, rough: 0.85, side: T.BackSide, glow: 0xdcd8cf, gi: 0.22 }); mI.userData.noHi = true;
  const skinMat = (S, alpha) => { const m = c.m(0xffffff, paint({ map: S.tex })); if (alpha) { m.alphaMap = S.aTex; m.alphaTest = 0.5; } return m; };
  const mN = skinMat(SKIN_N, true), mM = skinMat(SKIN, true), mIN = mI.clone(), mIM = mI.clone(); c.mats.push(mIN, mIM);
  mIN.alphaMap = SKIN_N.aTex; mIM.alphaMap = SKIN.aTex; mIN.alphaTest = mIM.alphaTest = 0.5;
  const gN = gridGeo(uniq(stepsBy(1.10, 7.0, 0.05).concat(stepsBy(7.0, XN, 0.2))), TS, (xx, t) => fpt(xx, t), { uv: noseUV, nrm: fnrm });
  const gM = gridGeo(uniq(stepsBy(XN, 23.0, 0.5).concat(stepsBy(23.0, 36.5, 0.25), stepsBy(36.5, 50.0, 0.8), stepsBy(50.0, 72.5, 0.3), stepsBy(72.5, LEN, 0.1))), TS, (xx, t) => fpt(xx, t), { uv: skinUV, nrm: fnrm });
  c.add(gN, mN, null, 'Outer skin, nose section'); c.add(gN, mIN, null, 'Inside of the skin', { cast: false, recv: false });
  c.add(gM, mM, null, 'Outer skin'); c.add(gM, mIM, null, 'Inside of the skin', { cast: false, recv: false });
  /* Heckschneide: der Konus endet in einer senkrechten Kante */
  c.add(gridGeo([0, 1], TS, (k, t) => { const p = fpt(LEN, t); return k ? [LEN + 0.05, p[1], 0] : p; }), c.m(NIGHT, paint({ side: T.DoubleSide })), null, 'Tail cone');
  [TITLE, TYPE].forEach((D, k) => {
    const xs = stepsBy(D.x0, D.x1, 0.1), xm = (D.x0 + D.x1) / 2, m = c.m(0xffffff, { map: D.tex, metal: 0, rough: 0.6, side: T.FrontSide, env: 0.3 });
    m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -4; m.polygonOffsetUnits = -4;
    SIDES.forEach(side => {
      const ts = range(tOf(xm, D.yL, side), tOf(xm, D.yT, side), 24);
      c.add(gridGeo(xs, ts, (xx, t) => fpt(xx, t, 0.006), { flip: side < 0, uv: (xx, t) => { const u = (xx - D.x0) / (D.x1 - D.x0); return [side > 0 ? u : 1 - u, (fpt(xx, t)[1] - D.yL) / (D.yT - D.yL)]; } }), m, null, k ? 'Type designation 747-8' : 'ATPLReady lettering', { cast: false });
    });
  });
  /* Scheiben: aussen dunkel spiegelnd, innen fast klar. Kabinenfenster als kleine Felder hinter den Ausschnitten */
  const mG1 = c.m(0x0b131c, { metal: 0.85, rough: 0.05, op: 0.86, side: T.FrontSide }), mG2 = c.m(0xa9c6da, { metal: 0, rough: 0.1, op: 0.10, side: T.BackSide });
  mG1.envMapIntensity = 1.5; FUS.glass = [mG1, mG2];
  const G = [];
  SIDES.forEach(side => [[WIN, WINX], [WINU, WINUX]].forEach(Gr => Gr[1].forEach(xx => {
    const Wd = Gr[0], ts = range(tOf(xx, Wd.y0 - 0.03, side), tOf(xx, Wd.y1 + 0.03, side), 2);
    G.push(gridGeo([xx - Wd.w / 2 - 0.03, xx, xx + Wd.w / 2 + 0.03], ts, (x, t) => fpt(x, t, -0.03), { flip: side < 0 }));
  })));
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
  c.add(gCab, mG1, null, 'Cabin windows', { cast: false, recv: false }); c.add(gCab, mG2, null, 'Cabin windows', { cast: false, recv: false });
  c.add(gCk, mG1, null, 'Cockpit windows', { cast: false, recv: false }); c.add(gCk, mG2, null, 'Cockpit windows', { cast: false, recv: false });
  c.add(merge(FR), c.m(0x23282e, { metal: 0.3, rough: 0.5, side: T.DoubleSide }), null, 'Cockpit window frames', { cast: false });
  /* Mittelpfosten und Scheibenwischer */
  const wip = [];
  SIDES.forEach(side => { const P = [4.83, 4.97, 5.10, 5.22].map(x => s3(x, tOfZ(x, 0.17 * side, true), 0.028)); wip.push(rod(P[0], P[1], 0.011, 6), rod(P[1], P[3], 0.007, 5), rod(P[1].clone().add(V(0, 0, 0.012 * side)), P[3].clone().add(V(0, 0, 0.012 * side)), 0.009, 5), sph(0.025, P[0].x, P[0].y, P[0].z)); });
  c.add(merge(wip), c.m(0x1b1f24, { metal: 0.4, rough: 0.5 }), null, 'Windshield wipers', { cast: false });
  /* Heck: Auslass der APU in der Spitze des Heckkonus */
  /* Abgasrohr der APU: offenes, angelaufenes Stahlrohr, das aus der Spitze des Heckkonus ragt, innen dunkel */
  { const ex = lathe([[0.20, LEN - 0.75], [0.27, LEN - 0.35], [0.275, LEN + 0.10], [0.255, LEN + 0.115], [0.245, LEN + 0.09], [0.24, LEN - 0.30]], 28, 'x'); ex.translate(0, YC(LEN), 0);
    c.add(ex, c.m(0x8b8a86, { metal: 0.85, rough: 0.38 }), null, 'APU exhaust');
    c.add(cyl(0.245, 0.245, 0.02, 'x', LEN - 0.28, YC(LEN), 0, 24), c.m(0x0c0d0e, { metal: 0.2, rough: 0.9 }), null, 'APU exhaust', { cast: false }); }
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
})();
const RADAR = new T.Group(); RADAR.position.set(0.95, 0.02, 0); byId.radom.g.add(RADAR);
RADAR.add(new T.Mesh(merge([cyl(0.42, 0.42, 0.05, 'x', 0, 0, 0, 30), cyl(0.05, 0.05, 0.30, 'x', 0.18, 0, 0, 10)]), byId.radom.m(0x7f8a95, { metal: 0.6, rough: 0.4 })));

c = comp({
  id: 'tueren', name: 'Doors', short: 'Doors', cat: 'Cabin and cargo', ata: '52', color: 0xe2e6ea, cast: true, anchor: [22.9, 0.6, 3.3],
  text: 'The 747-8 has five large doors per side on the main deck (opening 1.07 × 1.93 m) and one smaller door on the upper deck. The doors are plug doors: cabin pressure presses them into the frame. To open, they lift, swing outwards and slide forward along the fuselage; on the 747 they move up along the ceiling. Low on the right are the cargo doors for the forward and aft holds and the bulk compartment.',
  facts: [['Main deck doors', '1.07 × 1.93 m, 5 per side'], ['Door sill', '4.8 to 5.2 m above ground'], ['Upper deck', '1 door per side (emergency exit)'], ['Forward and aft cargo door', '2.64 × 1.68 m each'], ['Bulk cargo door', '1.12 × 1.19 m'], ['Escape slides', 'in every door, dual-lane; upper deck single-lane']],
  parts: ['Cabin doors 1–5', 'Upper deck doors', 'Cargo doors', 'Escape slide packs']
});
const ANIM = { doors: [], cargo: [], slats: [], kru: [], flaps: [], flaperon: [], ail: [], spoil: [], elev: [], ths: [], rud: [], fold: [] };
(function () {
  const mIn = c.m(0xd2ccc0, { rough: 0.7, side: T.BackSide }); FUS.doorMat = [SKIN_N, SKIN].map(S => c.m(0xffffff, paint({ map: S.tex })));
  SIDES.forEach(side => DOORS.forEach(d => {
    const g = new T.Group(); c.g.add(g);
    /* Der Ausschnitt in der Haut liegt zwischen zwei Höhen; im verjüngten Heck gehört dazu an jeder Stelle ein anderer Umfangswinkel */
    const xs = range(d.x - d.w / 2, d.x + d.w / 2, 6), tt = (xx, v) => lerp(tOf(xx, d.y0, side), tOf(xx, d.y1, side), v), UV = d.x < XN ? noseUV : skinUV;
    const geo = gridGeo(xs, range(0, 1, 14), (xx, v) => fpt(xx, tt(xx, v), 0.004), { flip: side < 0, uv: (xx, v) => UV(xx, tt(xx, v)) });
    c.add(geo, FUS.doorMat[d.x < XN ? 0 : 1], g, 'Door ' + d.n + (side > 0 ? ' left' : ' right')); c.add(geo, mIn, g, 'Door ' + d.n);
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
  id: 'verkleidung', name: 'Wing-to-body fairing', short: 'Fairing', cat: 'Structure', ata: '53', color: 0xdfe3e7, cast: true, recv: true, clip: true, anchor: [33, -3.4, 2.8],
  text: 'The large belly fairing smooths the junction between wing and fuselage. Below it lie the centre wing box, the bays of the wing and body gears, three air conditioning packs and many lines. It is made of light composite panels and carries no loads.',
  facts: [['Length', 'approx. 22 m'], ['Material', 'Composite sandwich'], ['Below it', 'Centre wing box, gear bays, 3 packs']],
  parts: ['Belly fairing', 'Access panels']
});
(function () {
  /* Umriss aus der Boeing-Seitenansicht (Bild 2.3.2): Bauch bis 0,2 m unter dem Rumpf, vorn weich aus dem Kiel, hinten in eine Spitze */
  const yb = pchip([[20.5, -3.05], [23.0, -3.32], [26.0, -3.47], [29.0, -3.56], [32.5, -3.64], [39.5, -3.66], [41.3, -3.58], [43.0, -3.42], [45.0, -3.12], [46.4, -2.8]]);
  const yt = pchip([[20.5, -1.6], [38.5, -1.6], [41.5, -1.85], [44.0, -2.2], [46.4, -2.55]]);
  const wd = pchip([[20.5, 2.6], [23.0, 3.1], [26.0, 3.45], [29.0, 3.62], [33.0, 3.70], [40.0, 3.70], [42.5, 3.5], [44.5, 3.1], [46.4, 2.5]]);
  const secs = stepsBy(20.5, 46.4, 0.35).map(x => ({ x, y0: yb(x), y1: yt(x), w: wd(x) }));
  const g = loft(secs, 2.4, 48);
  c.add(g, c.m(NIGHT, paint()), null, 'Belly fairing');
})();
