/* ====================== TRAGFLÄCHEN-PROFILE ====================== */
const NACA = f => 5 * (0.2969 * Math.sqrt(f) - 0.1260 * f - 0.3516 * f * f + 0.2843 * f * f * f - 0.1036 * f * f * f * f);
/* Punkt auf einem Profil: D = Flächendefinition, s = Spannweitenstation, f = Sehnenanteil, side +1 oben, -1 unten, 0 Skelettlinie */
function foilPt(D, s, f, side, sc) {
  f = clamp(f, 0, 1);
  const le = D.le(s), c = D.ch(s), t = D.tc(s), tw = D.tw ? D.tw(s) : 0, cam = D.cam || 0;
  const h = c * (cam * 4 * f * (1 - f) + side * NACA(f) * t * (sc || 1));
  const dx = f * c - 0.25 * c, xq = le + 0.25 * c;
  return D.pt(xq + dx * Math.cos(tw) + h * Math.sin(tw), h * Math.cos(tw) - dx * Math.sin(tw), s);
}
const fv = (D, s, f, side, sc) => { const p = foilPt(D, s, f, side, sc); return V(p[0], p[1], p[2]); };
/* geschlossener Flächenabschnitt zwischen den Stationen ss, Sehnenbereich f0..f1 (Zahl oder Funktion der Station), mit Endkappen.
   o.nose: gerundete Nase vor f0, o.inv: Wicklung umkehren (Seitenleitwerk), o.uv(s, f, side) */
function foilGeo(D, ss, f0, f1, o) {
  o = o || {};
  const nF = o.nF || 12, sc = o.sc || 1, F0 = typeof f0 === 'function' ? f0 : () => f0, F1 = typeof f1 === 'function' ? f1 : () => f1;
  const cu = range(0, 1, nF).map(i => 0.5 * (1 - Math.cos(PI * i))), loop = [];
  for (let i = nF; i >= 0; i--) loop.push([cu[i], 1]);
  if (o.nose) loop.push([-1, 0]);
  for (let i = 0; i <= nF; i++) loop.push([cu[i], -1]);
  loop.push(loop[0]);
  const fOf = (s, L) => { const a = F0(s), b = F1(s); return L[0] < 0 ? a - o.nose : a + (b - a) * L[0]; };
  const pt = (s, k) => { const L = loop[k]; return foilPt(D, s, fOf(s, L), L[1], sc); };
  const parts = [gridGeo(ss, loop.map((_, k) => k), pt, { flip: !o.inv, uv: o.uv ? (s, k) => o.uv(s, Math.max(0, fOf(s, loop[k])), loop[k][1]) : null })];
  if (o.caps !== false) [ss[0], ss[ss.length - 1]].forEach((s, e) => {
    const P = loop.map((L, k) => pt(s, k)), C = [0, 0, 0];
    P.forEach(p => { C[0] += p[0] / P.length; C[1] += p[1] / P.length; C[2] += p[2] / P.length; });
    const pos = [C[0], C[1], C[2]], idx = [];
    P.forEach(p => pos.push(p[0], p[1], p[2]));
    for (let i = 1; i < P.length; i++) { if ((e === 1) !== !!o.inv) idx.push(0, i, i + 1); else idx.push(0, i + 1, i); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();

    parts.push(g);
  });
  return merge(parts);
}


/* ---------- Flügel der A380 (Station s = Abstand von der Rumpfmitte, linke Seite) ----------
   Grundriss aus der Airbus-Draufsicht (AC A380, Bild 2-2-0, 63,48 px/m bei 900 dpi) Spalte für Spalte ausgelesen: Vorderkante innen
   mit 0,825 m je m Spannweite (39,5°), ausserhalb des inneren Triebwerks 0,735 (36,3°); Hinterkante innen fast gerade (0,27), aussen 0,42.
   Spannweite 79,75 m bis zu den Wingtip Fences. Höhe und Dicke aus der Vorderansicht: Oberseite an der Wurzel 5,05 m, an der Spitze 7,85 m
   über Grund, Unterseite an der Wurzel 2,6 m. Der Flügel ist innen sehr dick (rund 14 %) und hebt sich innen stärker als aussen. */
const SB = 3.57, KINK = 12.0, RAKE = 39.875, TIP = 39.875;
const W_LE = pchip([[3.57, 18.50], [3.7, 18.73], [4, 19.21], [5, 20.41], [6, 21.27], [8, 22.92], [10, 24.56], [12, 26.22], [14, 27.87], [17, 30.15], [20, 32.36], [25, 36.04], [30, 39.72], [35, 43.39], [38, 45.60], [39, 46.50], [39.5, 47.25], [39.875, 48.30]]);
const W_TE = pchip([[3.57, 36.92], [5, 37.31], [8, 38.12], [12, 39.26], [13, 39.67], [16, 40.87], [20, 42.47], [25, 44.49], [30, 46.65], [34, 48.40], [38, 50.14], [39.5, 50.79], [39.875, 50.95]]);
const W_Y = pchip([[0, -2.80], [3.57, -2.75], [5, -2.62], [8, -1.985], [10, -1.58], [12, -1.205], [18, -0.43], [23, 0.04], [28, 0.415], [34, 0.845], [38, 1.14], [39.875, 1.30]]);
const W_TC = pchip([[0, 0.145], [3.57, 0.145], [5, 0.139], [8, 0.112], [12, 0.093], [18, 0.087], [39.875, 0.085]]);
const W = {
  le: s => W_LE(clamp(s, SB, TIP)), te: s => W_TE(clamp(s, SB, TIP)),
  ch: s => W.te(s) - W.le(s),
  tc: s => W_TC(clamp(s, 0, TIP)),
  yr: s => W_Y(s),
  tw: s => lerp(0.012, -0.012, clamp((s - SB) / (TIP - SB), 0, 1)),
  cam: 0.02,
  pt: (x, h, s) => [x, W.yr(s) + h, s]
};
/* Hinterkante (Draufsicht): drei einfach spaltige Klappen je Seite, aussen drei Querruder; vor den Klappen acht Spoiler.
   Die äussere Klappe reicht bis hinter das äussere Triebwerk (26,2 m), dort sitzt die Klappenschiene 6 (Draufsicht Bild 2-2-0).
   T1 = Vorderkante der Spoiler bzw. der sichtbaren Innenklappe, T2 = Hinterkante der Spoiler (beides aus der Zeichnung). */
const FLAP_S = [[4.55, 11.55], [11.65, 19.45], [19.55, 26.2]], AIL_S = [[26.6, 28.4], [28.45, 31.0], [31.05, 34.9]];
const SPOIL_S = [[6.85, 9.2], [9.25, 11.55], [11.65, 13.45], [13.5, 15.35], [15.4, 17.25], [17.3, 19.45], [19.5, 21.55], [21.6, 24.85]];
const T1 = pchip([[3.5, 33.79], [4.55, 34.05], [11.6, 35.95], [25.0, 42.42], [26, 42.9], [26.5, 43.14]]), T2 = pchip([[6.0, 35.80], [6.8, 36.0], [11.6, 37.17], [25.0, 42.92], [26, 43.35]]);
const AILH = s => lerp(43.50, 47.65, (s - 26.55) / (34.9 - 26.55));           // Drehachse der Querruder (Zeichnung)
const fOf = (s, x) => (x - W.le(s)) / W.ch(s);
const fFlap = s => s > 26.4 ? fOf(s, AILH(s)) : fOf(s, T1(s));
const CFK = s => 1 - fFlap(s);
const inTE = s => FLAP_S.some(r => s > r[0] && s < r[1]) || AIL_S.some(r => s > r[0] && s < r[1]);
/* Vorderkante: innen zwei Droop Noses (Nase klappt nach unten), ausserhalb des inneren Triebwerks sechs Vorflügel (Slats).
   Teilung nach den Strichen auf der Vorderkante der Draufsicht. */
const DN_S = [[7.3, 10.3], [10.35, 14.0]], SLAT_S = [[14.6, 18.45], [18.5, 21.6], [21.65, 24.65], [26.6, 30.2], [30.25, 33.9], [33.95, 38.1]];
/* Triebwerke: Einlauflippe x, Achse y und z (Airbus Seitenansicht und Vorderansicht; innen 3,08 m, aussen 4,23 m Achshöhe über Grund).
   Nummern von links aussen nach rechts aussen. */
const ENGS = [{ no: 1, x: 30.00, y: -2.17, z: 25.70 }, { no: 2, x: 22.35, y: -3.32, z: 14.80 }, { no: 3, x: 22.35, y: -3.32, z: -14.80 }, { no: 4, x: 30.00, y: -2.17, z: -25.70 }];
const XE = ENGS[1].x, YE = ENGS[1].y, ZE = ENGS[1].z;           // inneres linkes Triebwerk, für Ansichten
const WTEX = (function () {
  const N = LOW ? 1024 : 2048, cvs = document.createElement('canvas'); cvs.width = cvs.height = N;
  const x = cvs.getContext('2d'); x.fillStyle = '#b5bbc1'; x.fillRect(0, 0, N, N);
  const U = f => f * N, Vv = (s, up) => (1 - ((up ? 0.5 : 0) + 0.5 * s / 40)) * N;
  x.strokeStyle = 'rgba(70,80,92,.30)'; x.lineWidth = N / 1024 * 1.2;
  [true, false].forEach(up => {
    [0.12, 0.64].forEach(f => { x.beginPath(); x.moveTo(U(f), Vv(0, up)); x.lineTo(U(f), Vv(40, up)); x.stroke(); });
    for (let s = SB; s < TIP - 1; s += 0.66) { x.beginPath(); x.moveTo(U(0.11), Vv(s, up)); x.lineTo(U(0.65), Vv(s, up)); x.stroke(); }
  });
  x.strokeStyle = 'rgba(60,70,82,.5)'; x.fillStyle = 'rgba(140,148,156,.5)';
  for (let s = SB + 0.6; s < 34; s += 1.32) { x.beginPath(); x.ellipse(U(0.38), Vv(s, false), N * 0.026, N * 0.005, 0, 0, TAU); x.fill(); x.stroke(); }
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
const wingUV = (s, f, side) => [f, (side > 0 ? 0.5 : 0) + 0.5 * s / 40];

/* Höhenleitwerk (Draufsicht): Vorderkante 57,29 + 0,765·s, Hinterkante 67,09 + 0,361·s, Halbspanne 15,18 m (30,37 m gesamt).
   Höhe aus der Vorderansicht: Mitte an der Wurzel 7,68 m, an der Spitze 8,95 m über Grund (rund 6° V-Stellung).
   Seitenleitwerk (Seitenansicht): Vorderkante 0,963 m je m Höhe (44°), Hinterkante 0,464, Spitze 24,17 m über Grund. h = Höhe über VT.base. */
const HT_TIP = 15.18, HT_PIV = 65.0, HT_Y = 0.94;
const HT = { le: s => 57.29 + 0.765 * s, te: s => 67.09 + 0.361 * s, ch: s => HT.te(s) - HT.le(s), tc: s => lerp(0.10, 0.08, s / HT_TIP), cam: 0, pt: (x, h, s) => [x, HT_Y + 0.098 * s + h, s], tw: () => 0 };
const fEl = s => (64.15 + 0.4825 * s - HT.le(s)) / HT.ch(s);     // Drehachse der Höhenruder als Anteil der Profiltiefe
const VT = {
  base: 3.40, H: 14.37, leL: h => 54.27 + 0.963 * h, te: h => 66.15 + 0.464 * h,
  le: h => VT.leL(h) - 1.2 * Math.pow(1 - clamp((h - 0.2) / 1.6, 0, 1), 2),
  ch: h => VT.te(h) - VT.le(h), tc: h => 0.10 * (VT.te(h) - VT.leL(h)) / VT.ch(h), cam: 0, pt: (x, t, h) => [x, VT.base + h, t]
};
const fRud = h => (62.47 + 0.63 * h - VT.le(h)) / VT.ch(h);   // Drehachse der Seitenruder als Anteil der Profiltiefe
const RUD_H = [[0.5, 7.22], [7.22, VT.H - 0.35]];                 // unteres und oberes Seitenruder
const VTL = { xc: 66.3, yc: VT.base + 7.6, span: 6.6 };
const VTEX = (function () {
  const N = LOW ? 512 : 1024, cvs = document.createElement('canvas'); cvs.width = cvs.height = N;
  const q = cvs.getContext('2d'); q.fillStyle = LIV.tail; q.fillRect(0, 0, N, N);
  const cx = N / 2, cy = N / 2, R = N * 0.40;
  q.strokeStyle = '#fff'; q.lineWidth = N * 0.024; q.beginPath(); q.arc(cx, cy, R, 0, TAU); q.stroke();
  const h = R * 0.98, ox = cx + 0.02 * h, oy = cy + 0.5 * h, P = (x, y) => [ox + x * h, oy - y * h];
  q.lineWidth = 0.118 * h; q.lineJoin = 'miter'; q.miterLimit = 6; q.lineCap = 'butt';
  const line = pts => { q.beginPath(); pts.forEach((p, i) => { const r = P(p[0], p[1]); if (i) q.lineTo(r[0], r[1]); else q.moveTo(r[0], r[1]); }); q.stroke(); };
  line([[-0.60, 0], [-0.24, 1.0], [-0.11, 0]]); line([[-0.47, 0.34], [-0.15, 0.34]]);
  q.beginPath(); { const a = P(0.05, -0.0), b = P(0.05, 1.0), c1 = P(0.30, 1.0), r = 0.255 * h, m = P(0.30, 0.49);
    q.moveTo(a[0], a[1]); q.lineTo(b[0], b[1]); q.lineTo(c1[0], c1[1]); q.arc(m[0], m[1] - r, r, -PI / 2, PI / 2); const d = P(0.05, 0.49); q.lineTo(d[0], d[1]); } q.stroke();
  line([[0.25, 0.49], [0.55, 0]]);
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
const vtUV = (s, f, side) => { const x = VT.le(s) + f * VT.ch(s), y = VT.base + s; return [0.5 + side * (x - VTL.xc) / VTL.span, 0.5 + (y - VTL.yc) / VTL.span]; };

/* ====================== FLÜGEL ====================== */
c = comp({
  id: 'fluegel', name: 'Wing', short: 'Wing', cat: 'Structure', ata: '57', color: 0xc3c8cd, cast: true, recv: true, anchor: [40, 0.0, 22],
  text: 'The A380 wing is the largest of any airliner: 845 m² of area, 17.7 m chord at the root and over 2 m thick. It was made this big so the A380 can climb high enough with a full load and could carry a later, heavier version. The span stayed just under 80 m so the aircraft fits the airports\' 80 m box. The skins are aluminium, the ribs partly CFRP. The wing box is also the tank; two engines hang below each side.',
  facts: [['Wingspan', '79.75 m'], ['Wing area', '845 m²'], ['Sweep', 'about 33.5° at 25 % chord'], ['Root chord', '17.7 m'], ['Material', 'Aluminium, ribs and parts of the trailing edge of CFRP']],
  parts: ['Wing box', 'Fixed leading edge', 'Trailing edge', 'Flap track fairings']
});
/* Verkleidung einer Klappenschiene: vorderer Teil fest am Flügel, hinterer Teil fährt mit der Klappe */
function canoe(s, part) {
  const xa = W.le(s) + 0.50 * W.ch(s), xb = W.te(s) + 2.0, xs = W.le(s) + (fFlap(s) + 0.03) * W.ch(s);
  const us = part === 0 ? range(0, (xs - xa) / (xb - xa), 10) : range((xs - xa) / (xb - xa), 1, 12), secs = [];
  us.forEach(u => {
    const xx = lerp(xa, xb, u), f = Math.min(1, (xx - W.le(s)) / W.ch(s)), sh = Math.pow(Math.sin(PI * Math.pow(clamp(u, 0.001, 0.999), 0.75)), 0.7);
    const yl = foilPt(W, s, f, -1)[1] + (xx > W.te(s) ? -0.02 * (xx - W.te(s)) : 0);
    const k = lerp(1, 0.72, clamp((s - 9) / 17, 0, 1));   // nach aussen werden die Verkleidungen schlanker
    secs.push({ x: xx, y1: yl + 0.08 * clamp((1 - f) / 0.25, 0, 1), y0: yl - 0.80 * k * sh - 0.02, w: 0.04 + 0.27 * k * sh, z: s });
  });
  return loft(secs, 2.3, 14);
}
/* Klappenschienen 2 bis 6 nach der bemassten Draufsicht (AC A380, Bild 2-2-0 Blatt 2); Schiene 1 liegt in der Bauchverkleidung */
const CANOE_S = [9.36, 13.49, 17.65, 21.87, 25.97];
(function () {
  const L = [], WB = uniq([1.0, SB, 3.8].concat(FLAP_S[0], FLAP_S[1], FLAP_S[2], AIL_S[0], AIL_S[1], AIL_S[2], [KINK, 36, 38, 39, 39.5, TIP]));
  for (let i = 0; i < WB.length - 1; i++) {
    const a = WB[i], b = WB[i + 1], m = (a + b) / 2;
    const f1 = m < SB ? 1 : inTE(m) ? (s => fFlap(s) + 0.035) : 1;
    L.push(foilGeo(W, stepsBy(a, b, b > 39 ? 0.12 : 0.9), 0, f1, { nF: 16, uv: wingUV }));
  }
  c.add(both(merge(L)), c.m(0xffffff, paint({ map: WTEX, rough: 0.46, ccr: 0.12 })), null, 'Wing box and fixed edges');
  c.add(both(merge(CANOE_S.map(s => canoe(s, 0)))), c.m(0xb3b9bf, paint({ rough: 0.46 })), null, 'Flap track fairing, fixed part');
})();

c = comp({
  id: 'fluegelspitze', name: 'Wingtip Fence', short: 'Wingtip Fence', cat: 'Structure', ata: '57-30', color: 0x6ad1ff, cast: true, recv: true, anchor: [50.5, 2.2, 39.9],
  text: 'At the end of the wing sits a wingtip fence: a plate that extends as far up as down, similar to the A310 and the older A320s. It weakens the tip vortex and so reduces induced drag. A large winglet would have done more but would have pushed the span beyond the airports\' 80 m limit. The navigation and strobe lights sit in the fence.',
  facts: [['Form', 'Plate up and down, about 2.3 m high'], ['Wingspan', '79.75 m overall'], ['Effect', 'weaker tip vortex, less induced drag'], ['Lights', 'Navigation and strobe light']],
  parts: ['Left wingtip fence', 'Right wingtip fence']
});
(function () {
  /* Umriss aus der Draufsicht (47,0 bis 52,1 m) und der Vorderansicht (6,6 bis 8,9 m über Grund): oben und unten gepfeilte Platten */
  const y0 = W.yr(TIP), zz = TIP + 0.03, P = [];
  const plate = (pts) => {   // pts: [x, y] im Uhrzeigersinn, Dicke 0,09 m, Kanten gerundet
    const n = pts.length, pos = [], idx = [];
    pts.forEach(p => pos.push(p[0], p[1], zz + 0.045)); pts.forEach(p => pos.push(p[0], p[1], zz - 0.045));
    for (let i = 1; i < n - 1; i++) { idx.push(0, i, i + 1); idx.push(n, n + i + 1, n + i); }
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; idx.push(i, n + i, j, j, n + i, n + j); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g.toNonIndexed();
  };
  P.push(plate([[46.97, y0], [48.6, y0 + 0.55], [50.55, y0 + 1.15], [51.15, y0 + 1.22], [52.07, y0 + 0.30], [51.4, y0]]));
  P.push(plate([[47.4, y0], [51.4, y0], [51.75, y0 - 0.25], [51.25, y0 - 1.05], [50.65, y0 - 1.10], [48.9, y0 - 0.45]]));
  const g = merge(P); g.computeVertexNormals();
  const m = c.m(NIGHT, paint({ rough: 0.42, ccr: 0.12 }));   // Lackierung «Horizont»: Fences nachtblau
  SIDES.forEach(side => c.add(sideGeo(g, side), m, null, side > 0 ? 'Left wingtip fence' : 'Right wingtip fence'));
})();

c = comp({
  id: 'fluegelstruktur', name: 'Wing structure', cat: 'Structure', ata: '57-10', color: 0x8fa3b5, vis: false, anchor: [38, -1.0, 16],
  text: 'Three spars (front, a mid spar inboard, rear) form the load-carrying wing box with the upper and lower skins; it is also the tank. About 50 ribs per side divide it into sections; many of them are CFRP. The centre wing box below the cabin floor was the first large CFRP part of its kind at Airbus. The two wing gears hang behind the rear spar, the pylons of the four engines below the wing.',
  facts: [['Spars', 'Front and rear spar, plus a mid spar inboard'], ['Centre box', 'CFRP, below the cabin floor, also a tank'], ['Ribs', 'about 50 per side, partly CFRP'], ['Gear support beam', 'behind the rear spar']],
  parts: ['Front spar', 'Rear spar', 'Ribs', 'Centre wing box', 'Gear support beam']
});
(function () {
  const P = [], ss = uniq([0].concat(stepsBy(SB, TIP - 1.0, 0.66)));
  [0.12, 0.64].forEach(f => P.push(gridGeo(ss, [0, 1], (s, k) => foilPt(W, s, f, k ? 0.93 : -0.93))));
  ss.forEach(s => { if (s < 0.1) return; P.push(gridGeo(range(0.12, 0.64, 10), [0, 1], (f, k) => foilPt(W, s, f, k ? 0.93 : -0.93))); });
  c.add(both(merge(P)), c.m(0x5f6e7d, { metal: 0.3, rough: 0.55 }));
})();

/* ====================== FLUGSTEUERUNG ====================== */
c = comp({
  id: 'vorfluegel', name: 'Slats and droop noses', short: 'Slats', cat: 'Flight controls', ata: '27-80', color: 0xb9c6d2, cast: true, recv: true, anchor: [33, -0.2, 20],
  text: 'The leading edge has two kinds of device. Inboard, between the fuselage and the inner engine, there are two droop noses per side: the whole nose of the aerofoil hinges down without a gap. Outboard six slats extend forward and down on curved tracks and open a gap through which high-energy air flows onto the wing upper surface. They are driven through torque shafts from central motors; the droop noses electrically, the slats hydraulically or electrically.',
  facts: [['Droop Noses', '2 per side, inboard'], ['Slats', '6 per side, outboard'], ['Deflection', 'about 20° (CONF 1 to 2), 23° (CONF 3 and FULL)'], ['Drive', 'Torque shafts, motors in the fuselage']],
  parts: ['Droop Noses', 'Slats 1 to 6', 'Tracks', 'Torque shaft']
});
const SLF = 0.11;      // Tiefe der Vorflügel als Anteil der Profiltiefe
(function () {
  /* Vorflügel und Droop Noses sind unlackiert: blankes, beheiztes Aluminium */
  const m = c.m(0xd9dcdf, { metal: 0.72, rough: 0.27, side: T.FrontSide, env: 1.0 }), mD = m;
  const loop = []; for (let i = 8; i >= 0; i--) loop.push([SLF * (1 - Math.cos(PI / 2 * i / 8)), 1]); for (let i = 1; i <= 6; i++) loop.push([0.035 * (1 - Math.cos(PI / 2 * i / 6)), -1]); loop.push(loop[0]);
  const nose = (r, sc) => gridGeo(stepsBy(r[0] + 0.02, r[1] - 0.02, 0.5), loop.map((_, k) => k), (s, k) => foilPt(W, s, loop[k][0], loop[k][1], sc), { flip: true });
  DN_S.forEach((r, i) => {
    const g = nose(r, 1.012);
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], SLF, 1), side), sideV(fv(W, r[1], SLF, 1), side), side);
      c.add(sideGeo(g, side), mD, p.inner, 'Droop Nose ' + (i + 1)); p.kind = 'dn'; ANIM.kru.push(p);
    });
  });
  SLAT_S.forEach((r, i) => {
    const g = nose(r, 1.03);
    SIDES.forEach(side => {
      /* Drehpunkt hinter und unter der Nase: Der Vorflügel läuft auf einem Kreisbogen nach vorn unten */
      const ctr = s => { const p = foilPt(W, s, 0.30, -1); p[1] -= 0.10 * W.ch(s); return V(p[0], p[1], p[2]); };
      const p = pivot(c.g, sideV(ctr(r[0]), side), sideV(ctr(r[1]), side), side);
      c.add(sideGeo(g, side), m, p.inner, 'Slats ' + (i + 1)); p.kind = 'slat'; ANIM.kru.push(p);
    });
  });
})();

c = comp({
  id: 'klappen', name: 'Flaps', short: 'Flaps', cat: 'Flight controls', ata: '27-50', color: 0xb9c6d2, cast: true, recv: true, anchor: [42, -1.4, 15],
  text: 'Three single-slotted Fowler flaps per side extend rearwards and down on tracks: first the wing area grows, then the camber. The flaps are CFRP. With the flap lever the pilots select a configuration (CONF) of slat and flap position: 1 (slats only), 1+F, 2, 3 and FULL. In 1+F the flap retracts automatically above 212 kt after take-off.',
  facts: [['Number', '3 per side, single-slotted'], ['Flap tracks', '6 per side; tracks 2 to 6 under the wing in fairings, track 1 in the belly fairing'], ['Settings', 'CONF 0, 1, 1+F, 2, 3, FULL'], ['Take-off', 'CONF 1+F, 2 or 3'], ['Landing', 'CONF 3 or FULL'], ['VFE', '1: 263 kt, 1+F: 222, 2: 220, 3: 196, FULL: 182']],
  parts: ['Inner flap', 'Middle flap', 'Outer flap', 'Flap track fairings', 'Torque shaft']
});
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  FLAP_S.forEach((r, i) => {
    const ss = stepsBy(r[0], r[1], 0.8), nm = ['Inner flap', 'Middle flap', 'Outer flap'][i];
    const g1 = foilGeo(W, ss, fFlap, 1, { sc: 0.95, nF: 10, nose: 0.02 });
    const fair = merge(CANOE_S.filter(s => s > r[0] && s < r[1]).map(s => canoe(s, 1)));
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], fFlap(r[0]) + 0.02, 0), side), sideV(fv(W, r[1], fFlap(r[1]) + 0.02, 0), side), side);
      c.add(sideGeo(g1, side), m, p.inner, nm + (side > 0 ? ' left' : ' right')); if (fair.attributes) c.add(sideGeo(fair, side), m, p.inner, 'Flap track fairing, moving part');
      p.cf = Math.max(2.6, CFK((r[0] + r[1]) / 2) * W.ch((r[0] + r[1]) / 2)); ANIM.flaps.push(p);
    });
  });
})();

c = comp({
  id: 'querruder', name: 'Aileron', short: 'Aileron', cat: 'Flight controls', ata: '27-10', color: 0x9ccf6a, cast: true, recv: true, anchor: [46, 0.6, 30.5],
  text: 'Three ailerons per side sit on the outer wing behind the outer engine. The flight control computers command them by fly-by-wire; each surface has two actuators on different power sources: hydraulic (green or yellow) and, as a backup, electro-hydrostatic (EHA), that is with its own electric motor and its own small hydraulic system. The spoilers help with roll. In addition the ailerons deflect symmetrically in gusts and relieve the wing.',
  facts: [['Number', '3 per side'], ['Control', 'Fly-by-Wire, Sidestick'], ['Actuators', '2 each: hydraulic and EHA'], ['Load alleviation', 'symmetric deflection in gusts and manoeuvres']],
  parts: ['Inner aileron', 'Middle aileron', 'Outer aileron', 'Actuators']
});
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 })), nm = ['Inner aileron', 'Middle aileron', 'Outer aileron'];
  AIL_S.forEach((r, i) => {
    const g = foilGeo(W, stepsBy(r[0], r[1], 0.6), fFlap, 1.0, { sc: 0.97, nF: 9, nose: 0.012 });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], fFlap(r[0]) + 0.012, 0), side), sideV(fv(W, r[1], fFlap(r[1]) + 0.012, 0), side), side);
      c.add(sideGeo(g, side), m, p.inner, nm[i] + (side > 0 ? ' left' : ' right')); ANIM.ail.push(p);
    });
  });
})();

c = comp({
  id: 'spoiler', name: 'Spoilers', short: 'Spoiler', cat: 'Flight controls', ata: '27-60', color: 0xe08bd0, cast: true, recv: true, anchor: [40, 0.2, 16],
  text: 'Eight spoilers on each wing upper surface dump lift. In flight they help with roll and act as speed brakes; after touchdown all 16 extend fully, press the aircraft onto its wheels and let the brakes bite (ground spoilers). The spoilers are moved hydraulically, some have an electric backup actuator (EBHA).',
  facts: [['Number', '8 per side'], ['In flight', 'Roll and speed brake'], ['On the ground', 'all 16 as ground spoilers'], ['Drive', 'hydraulic, some with EBHA']],
  parts: ['Spoilers 1 to 8']
});
const spF0 = s => fOf(s, T1(s) - 0.05), spF1 = s => fOf(s, T2(s));
(function () {
  const m = c.m(0xbdc3c9, paint({ rough: 0.46 }));
  const loop = []; for (let i = 6; i >= 0; i--) loop.push([i / 6, 0.006]); for (let i = 0; i <= 6; i++) loop.push([i / 6, -0.03]); loop.push(loop[0]);
  SPOIL_S.forEach((r, i) => {
    const g = gridGeo(stepsBy(r[0], r[1], 0.5), loop.map((_, k) => k), (s, k) => { const p = foilPt(W, s, lerp(spF0(s), spF1(s), loop[k][0]), 1); p[1] += loop[k][1]; return p; }, { flip: true });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], spF0(r[0]), 1), side), sideV(fv(W, r[1], spF0(r[1]), 1), side), side);
      c.add(sideGeo(g, side), m, p.inner, 'Spoiler ' + (8 - i)); p.n = 8 - i; ANIM.spoil.push(p);
    });
  });
})();

/* ====================== LEITWERK ====================== */
c = comp({
  id: 'hoehenleitwerk', name: 'Horizontal stabilizer (THS)', short: 'Horizontal stabilizer', cat: 'Structure', ata: '55-10', color: 0xc3c8cd, cast: true, recv: true, anchor: [66, 2.2, 9],
  text: 'With a span of 30.4 m the horizontal stabilizer (Trimmable Horizontal Stabilizer, THS) is almost as wide as the wing of an A320. It is fully movable: at the front a ballscrew with two hydraulic motors and one electric motor moves it about a bearing in the tail. The stabilizer is largely CFRP and contains a trim tank, which moves the centre of gravity aft in cruise and so saves fuel.',
  facts: [['Wingspan', '30.37 m'], ['Dihedral', 'about 6°'], ['Drive', 'Ballscrew: 2 hydraulic motors, 1 electric motor'], ['Trim tank', 'yes, CG shift in cruise'], ['Elevators', '4, 2 per side']],
  parts: ['Stabilizer', 'Trim tank', 'Trim screwjack', 'Pivot']
});
const THS = pivot(c.g, V(HT_PIV, HT_Y, -1), V(HT_PIV, HT_Y, 1), 1); ANIM.ths.push(THS);
(function () {
  const L = [[0, 1.5, 1, 0.5], [1.5, 14.6, s => fEl(s) - 0.004, 0.6], [14.6, HT_TIP, 1, 0.1]].map(r => foilGeo(HT, stepsBy(r[0], r[1], r[3]), 0, r[2], { nF: 12 }));
  c.add(both(merge(L)), c.m(0xb3b9bf, paint({ rough: 0.46 })), THS.inner, 'Stabilizer');
  /* blanke Vorderkante */
  const lp = []; for (let i = 6; i >= 0; i--) lp.push([0.045 * (1 - Math.cos(PI / 2 * i / 6)), 1]); for (let i = 1; i <= 6; i++) lp.push([0.045 * (1 - Math.cos(PI / 2 * i / 6)), -1]);
  c.add(both(gridGeo(stepsBy(1.6, HT_TIP - 0.5, 0.6), lp.map((_, k) => k), (s, k) => foilPt(HT, s, lp[k][0], lp[k][1], 1.035), { flip: true })), c.m(0xd9dcdf, { metal: 0.72, rough: 0.27, side: T.FrontSide, env: 1.0 }), THS.inner, 'Leading edge');
})();
c = comp({
  id: 'hoehenruder', name: 'Elevators', cat: 'Flight controls', ata: '27-30', color: 0x9ccf6a, cast: true, recv: true, anchor: [69.5, 2.2, 8.4],
  text: 'Four elevators control pitch, one inner and one outer per side. Each has two actuators: one hydraulic (green or yellow) and one electro-hydrostatic (EHA) as backup. With the sidestick the pilots command a load factor or pitch rate; the flight control computers move the elevators and the stabilizer so the aircraft follows it.',
  facts: [['Number', '4 (2 per side)'], ['Control', 'Fly-by-Wire, Sidestick'], ['Actuators', '1 hydraulic, 1 EHA each']], parts: ['Inner elevator', 'Outer elevator', 'Actuators']
});
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  const T2p = pivot(c.g, V(HT_PIV, HT_Y, -1), V(HT_PIV, HT_Y, 1), 1); ANIM.ths.push(T2p);
  [[1.55, 5.40, 'Inner elevator'], [5.48, 14.55, 'Outer elevator']].forEach(r => {
    const g = foilGeo(HT, stepsBy(r[0], r[1], 0.6), fEl, 1, { sc: 0.96, nF: 8, nose: 0.012 });
    SIDES.forEach(side => { const p = pivot(T2p.inner, sideV(fv(HT, r[0], fEl(r[0]) + 0.005, 0), side), sideV(fv(HT, r[1], fEl(r[1]) + 0.005, 0), side), side); c.add(sideGeo(g, side), m, p.inner, r[2] + (side > 0 ? ' left' : ' right')); ANIM.elev.push(p); });
  });
})();
c = comp({
  id: 'seitenleitwerk', name: 'Vertical tail', short: 'Fin', cat: 'Structure', ata: '55-30', color: 0x34508f, cast: true, recv: true, anchor: [64, 11.5, 0.5],
  text: 'The fin provides directional stability and must counter the yawing moment if an outer engine fails. Its tip is 24.1 m above the ground, as high as an eight-storey building. The fin is made of CFRP and is bolted to the tail.',
  facts: [['Height above ground', '24.1 m'], ['Height above fuselage', 'about 14 m'], ['Sweep', 'Leading edge about 44°'], ['Material', 'CFRP'], ['Rudder', 'upper and lower rudder']], parts: ['Fin', 'Tip']
});
c.add(merge([[-0.8, 0.5, 1, 0.22], [0.5, 2.6, h => fRud(h) + 0.012, 0.2], [2.6, VT.H - 0.35, h => fRud(h) + 0.012, 0.5], [VT.H - 0.35, VT.H, 1, 0.12]].map(r => foilGeo(VT, stepsBy(r[0], r[1], r[3]), 0, r[2], { nF: 16, inv: true, uv: vtUV }))), c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })));
c = comp({
  id: 'seitenruder', name: 'Rudder', cat: 'Flight controls', ata: '27-20', color: 0x9ccf6a, cast: true, recv: true, anchor: [71, 9, 0.4],
  text: 'Two rudders, one above the other, control yaw. Each has two electrical backup actuators of the EBHA type: normally they work hydraulically, if the pressure is lost an electric motor drives their own small pump. The flight control computers damp Dutch roll, coordinate turns and limit the deflection as speed increases.',
  facts: [['Number', '2 (top and bottom)'], ['Control', 'Pedals, fly-by-wire'], ['Actuators', 'EBHA (hydraulic with electric backup)'], ['Limiter', 'depends on speed']], parts: ['Upper rudder', 'Lower rudder', 'Actuators']
});
(function () {
  const mR = c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 }));
  RUD_H.forEach((r, i) => {
    const g = foilGeo(VT, stepsBy(r[0], r[1], 0.4), fRud, 1, { sc: 0.96, nF: 9, nose: 0.012, inv: true, uv: vtUV });
    const p = pivot(c.g, fv(VT, r[0], fRud(r[0]) + 0.005, 0), fv(VT, r[1], fRud(r[1]) + 0.005, 0), 1);
    c.add(g, mR, p.inner, i ? 'Upper rudder' : 'Lower rudder'); ANIM.rud.push(p);
  });
})();
