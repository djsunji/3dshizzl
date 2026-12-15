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

/* ---------- Flügel der A350-900 (Station s = Bogenlänge von der Rumpfmitte entlang der Flügelebene, linke Seite) ----------
   Grundriss aus der Airbus-Draufsicht (Bild 2-2-0 Blatt 2) abgegriffen: Spannweite 64,75 m, Vorderkante rund 35° gepfeilt mit kleinem
   Übergangsbogen an der Wurzel (x 22,5 m), Hinterkante innen fast gerade bis zum Knick hinter dem Triebwerk (s ≈ 11 m), dann 22° gepfeilt.
   Höhe aus der Vorderansicht (Blatt 1): V-Stellung rund 5,6°, ab s = 29,5 m biegt sich die Spitze in einem Bogen nach oben
   (gebogene Flügelspitze, Airbus nennt sie «curved wingtip»); die Spitze liegt 9,45 m über Grund. */
const SB = 2.70, KINK = 11.0, TIPS = 29.5;
/* Bogen der Flügelspitze in der Vorderansicht (z, y), aus der Zeichnung; daraus Bogenlänge und Neigung */
const WCURVE = (function () {
  const y0 = s => -1.18 + 0.098 * (s - 5);
  const P = [[TIPS - 1.5, y0(TIPS - 1.5)], [TIPS, y0(TIPS)], [30.4, 1.33], [31.0, 1.48], [31.5, 1.70], [31.9, 2.06], [32.15, 2.55], [32.30, 3.05], [32.37, 3.45]].map(p => V(p[0], p[1], 0));
  const cu = new T.CatmullRomCurve3(P, false, 'centripetal'), N = 240, pts = cu.getSpacedPoints(N);
  const i0 = pts.findIndex(p => p.x >= TIPS), L = []; let acc = 0;
  for (let i = i0; i <= N; i++) { if (i > i0) acc += pts[i].distanceTo(pts[i - 1]); L.push([acc, pts[i].x, pts[i].y]); }
  const len = acc;
  return { y0, len, at: u => { u = clamp(u, 0, len); let k = 1; while (k < L.length - 1 && L[k][0] < u) k++; const a = L[k - 1], b = L[k], t = (u - a[0]) / Math.max(1e-6, b[0] - a[0]);
    return { z: lerp(a[1], b[1], t), y: lerp(a[2], b[2], t), ang: Math.atan2(b[2] - a[2], b[1] - a[1]) }; } };
})();
const TIP = TIPS + WCURVE.len;                        // Bogenlänge bis zur Spitze
const wC = s => s <= TIPS ? { z: s, y: WCURVE.y0(s), ang: Math.atan(0.098) } : WCURVE.at(s - TIPS);
const W_Y = s => wC(s).y;
const tipU = s => clamp((s - TIPS) / WCURVE.len, 0, 1);
const W = {
  le: s => { s = Math.max(s, SB); return s <= TIPS ? 30.58 + 0.6986 * (s - 14) - 0.75 * Math.pow(1 - clamp((s - SB) / 2.2, 0, 1), 2) : 41.79 + 0.80 * (s - TIPS) + 1.25 * Math.pow(tipU(s), 2.2); },
  te: s => s <= TIPS ? (s <= KINK ? 35.75 + 0.025 * Math.max(0, s - SB) + 0.55 * Math.pow(clamp((s - 8.5) / 2.5, 0, 1), 2) : 36.36 + 0.406 * (s - KINK)) : 43.87 + 0.45 * (s - TIPS) + 1.08 * Math.pow(tipU(s), 2),
  ch: s => W.te(s) - W.le(s),
  tc: s => s <= SB ? 0.13 : s <= KINK ? lerp(0.13, 0.11, (s - SB) / (KINK - SB)) : s <= TIPS ? lerp(0.11, 0.09, (s - KINK) / (TIPS - KINK)) : 0.09,
  yr: s => W_Y(s),
  tw: s => s <= SB ? 0.035 : lerp(0.035, -0.03, clamp((s - SB) / (TIPS - SB), 0, 1)),
  cam: 0.02,
  pt: (x, h, s) => { const c = wC(s), sa = Math.sin(c.ang), ca = Math.cos(c.ang); return [x, c.y + h * ca, c.z - h * sa]; }
};
/* Hinterkante: Innenklappe (bis hinter das Triebwerk), Aussenklappe, zwei Querruder. Die A350 hat keine Flaperons. */
const FLAP_S = [[SB + 0.05, 11.2], [11.3, 22.4]], AIL_S = [[22.5, 26.0], [26.1, 29.3]];
/* Vorderkante: Droop-Nose-Klappen innen, sechs Vorflügel aussen */
const DND_S = [[3.6, 6.6], [6.65, 8.8]];
const SLAT_S = [[12.3, 15.2], [15.25, 18.15], [18.2, 21.1], [21.15, 24.05], [24.1, 26.9], [26.95, 29.4]];
const SPOIL_S = [[3.4, 5.9], [5.95, 8.4], [11.5, 13.6], [13.65, 15.75], [15.8, 17.9], [17.95, 20.05], [20.1, 22.2]];
const CFK = s => s <= KINK ? 0.27 : s < AIL_S[0][0] - 0.05 ? 0.27 : 0.24;   // Klappentiefe als Anteil der Profiltiefe
const fFlap = s => 1 - CFK(s);
const inSlat = s => SLAT_S.some(r => s > r[0] && s < r[1]) || DND_S.some(r => s > r[0] && s < r[1]);
const inTE = s => FLAP_S.some(r => s > r[0] && s < r[1]) || AIL_S.some(r => s > r[0] && s < r[1]);
/* Triebwerk Trent XWB: Einlauflippe 21,97 m hinter der Nase, Achse 10,50 m neben der Mitte (Airbus Bild 2-2-0), Gondel 0,76 m über Grund */
const XE = 21.97, YE = -2.95, ZE = 10.50;
const WTEX = (function () {
  const N = LOW ? 1024 : 2048, cvs = document.createElement('canvas'); cvs.width = cvs.height = N;
  const x = cvs.getContext('2d'); x.fillStyle = '#b5bbc1'; x.fillRect(0, 0, N, N);
  const U = f => f * N, Vv = (s, up) => (1 - ((up ? 0.5 : 0) + 0.5 * s / 34)) * N;
  x.strokeStyle = 'rgba(70,80,92,.30)'; x.lineWidth = N / 1024 * 1.2;
  [true, false].forEach(up => {
    [0.15, 0.62].forEach(f => { x.beginPath(); x.moveTo(U(f), Vv(0, up)); x.lineTo(U(f), Vv(34, up)); x.stroke(); });
    for (let s = SB; s < TIPS; s += 0.7) { x.beginPath(); x.moveTo(U(0.14), Vv(s, up)); x.lineTo(U(0.63), Vv(s, up)); x.stroke(); }
  });
  x.strokeStyle = 'rgba(60,70,82,.5)'; x.fillStyle = 'rgba(140,148,156,.5)';
  for (let s = SB + 0.4; s < 28; s += 1.4) { x.beginPath(); x.ellipse(U(0.4), Vv(s, false), N * 0.03, N * 0.005, 0, 0, TAU); x.fill(); x.stroke(); }
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
const wingUV = (s, f, side) => [f, (side > 0 ? 0.5 : 0) + 0.5 * s / 34];

/* Höhenleitwerk: Spannweite 18,79 m, Wurzeltiefe 6,21 m, Spitzentiefe 2,46 m; Vorderkante 37° gepfeilt (Draufsicht), Spitzen bei x 66,80 m.
   Seitenleitwerk: 9,42 m hoch über der Wurzellinie, Vorderkante 44° gepfeilt, Spitzentiefe 3,04 m, Oberkante 17,26 m über Grund.
   h = Höhe über VT.base. */
const HT = { le: s => 57.08 + 0.765 * s + 0.55 * Math.pow(Math.max(0, s - 8.75) / 0.645, 2.4), te: s => 63.29 + 0.37 * s, ch: s => HT.te(s) - HT.le(s), tc: () => 0.10, cam: 0, pt: (x, h, s) => [x, 1.05 + 0.10 * s + h, s], tw: () => 0 };
const HT_TIP = 9.395, HT_PIV = 61.4, HT_Y = 1.30;
const VT = {
  base: 1.95, H: 9.65, leL: h => 55.77 + 0.959 * (h + 1.95 - 3.5), te: h => 62.86 + 0.46 * (h + 1.95 - 3.5),
  le: h => VT.leL(h) - 2.6 * Math.pow(1 - clamp((h - 0.3) / 1.8, 0, 1), 2) + 0.9 * Math.pow(clamp((h - 9.0) / 0.65, 0, 1), 2.2),
  ch: h => VT.te(h) - VT.le(h), tc: h => 0.10 * (VT.te(h) - VT.leL(h)) / VT.ch(h), cam: 0, pt: (x, t, h) => [x, VT.base + h, t]
};
const fRud = h => (60.56 + 0.623 * (h + 1.95 - 3.5) - VT.le(h)) / VT.ch(h);   // Drehachse des Seitenruders als Anteil der Profiltiefe
const VTL = { xc: 61.0, yc: VT.base + 5.0, span: 4.6 };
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
  id: 'fluegel', name: 'Tragflügel aus CFK', short: 'Flügel', cat: 'Struktur', ata: '57', color: 0xc3c8cd, cast: true, recv: true, anchor: [37, 0.9, 18],
  text: 'Der Flügel der A350 ist der erste Airbus-Flügel, dessen Schalen und Holme fast ganz aus kohlenstofffaserverstärktem Kunststoff (CFK) bestehen. Jede Oberschale ist mit rund 32 m Länge eines der grössten CFK-Bauteile der Luftfahrt. Er ist für Mach 0,85 ausgelegt, stark gepfeilt und verwindet sich im Flug: Die Flugsteuerrechner passen die Wölbung über Klappen und Spoiler laufend an (variable camber), um die Last nach innen zu verlagern und Widerstand zu sparen.',
  facts: [['Spannweite', '64,75 m'], ['Flügelfläche', '443 m²'], ['Pfeilung', 'Vorderkante ca. 35°, 25 %-Linie ca. 31,9°'], ['Streckung', 'ca. 9,5'], ['Werkstoff', 'CFK-Schalen und -Holme, Rippen teils Metall']],
  parts: ['Flügelkasten', 'Feste Vorderkante', 'Hinterkante', 'Schienenverkleidungen']
});
/* Verkleidung einer Klappenschiene: vorderer Teil fest am Flügel, hinterer Teil fährt mit der Klappe */
function canoe(s, part) {
  const xa = W.le(s) + 0.50 * W.ch(s), xb = W.te(s) + 1.4, xs = W.le(s) + (fFlap(s) + 0.03) * W.ch(s), secs = [];
  const us = part === 0 ? range(0, (xs - xa) / (xb - xa), 10) : range((xs - xa) / (xb - xa), 1, 12);
  us.forEach(u => {
    const xx = lerp(xa, xb, u), f = Math.min(1, (xx - W.le(s)) / W.ch(s)), sh = Math.pow(Math.sin(PI * Math.pow(clamp(u, 0.001, 0.999), 0.75)), 0.7);
    const yl = foilPt(W, s, f, -1)[1] + (xx > W.te(s) ? -0.02 * (xx - W.te(s)) : 0);
    secs.push({ x: xx, y1: yl + 0.08 * clamp((1 - f) / 0.25, 0, 1), y0: yl - 0.55 * sh - 0.02, w: 0.04 + 0.20 * sh, z: s });
  });
  return loft(secs, 2.3, 14);
}
const CANOE_S = [7.86, 12.75, 17.02, 21.3];
(function () {
  const L = [], WB = uniq([1.0, SB, 3.0, 3.4].concat(...SLAT_S, ...DND_S, ...FLAP_S, ...AIL_S, [KINK, TIPS]));
  for (let i = 0; i < WB.length - 1; i++) {
    const a = WB[i], b = WB[i + 1], m = (a + b) / 2;
    const f1 = m < SB ? 1 : inTE(m) ? (s => fFlap(s) + 0.035) : 1;
    L.push(foilGeo(W, stepsBy(a, b, 0.9), inSlat(m) ? 0.11 : 0, f1, { nF: 16, nose: inSlat(m) ? 0.03 : 0, uv: wingUV }));
  }
  c.add(both(merge(L)), c.m(0xffffff, paint({ map: WTEX, rough: 0.46, ccr: 0.12 })), null, 'Flügelkasten und feste Kanten');
  c.add(both(merge(CANOE_S.map(s => canoe(s, 0)))), c.m(0xb3b9bf, paint({ rough: 0.46 })), null, 'Schienenverkleidung, fester Teil');
})();

c = comp({
  id: 'spitze', name: 'Gebogene Flügelspitzen', short: 'Flügelspitze', cat: 'Struktur', ata: '57-30', color: 0x6ad1ff, cast: true, recv: true, anchor: [44.6, 2.8, 32.2],
  text: 'Statt eines angesetzten Winglets läuft der Flügel der A350 in einer weichen Kurve nach oben aus. Die gebogene Spitze (Airbus: «curved wingtip») schwächt den Randwirbel und damit den induzierten Widerstand, ohne die Spannweite zu vergrössern; die A350 bleibt so mit 64,75 m im Flughafencode E. Die Spitze ragt 9,45 m über den Boden und trägt die Positionslichter.',
  facts: [['Höhe über Grund', 'ca. 9,45 m'], ['Bogen', 'beginnt rund 3 m vor dem Flügelende'], ['Nutzen', 'weniger induzierter Widerstand'], ['Flughafencode', 'E (Spannweite unter 65 m)']],
  parts: ['Flügelspitze links', 'Flügelspitze rechts', 'Positionslichter']
});
(function () {
  const g = foilGeo(W, stepsBy(TIPS, TIP - 0.01, 0.12), 0, 1, { nF: 16, uv: wingUV }), m = c.m(NIGHT, paint({ rough: 0.42, ccr: 0.12 }));   // Lackierung «Horizont»: Spitzen nachtblau
  c.add(both(g), m, null, 'Flügelspitze');
})();

c = comp({
  id: 'fluegelstruktur', name: 'Flügelstruktur', cat: 'Struktur', ata: '57-10', color: 0x8fa3b5, vis: false, anchor: [34, -0.4, 14],
  text: 'Vorder- und Hinterholm aus CFK bilden mit Ober- und Unterschale den Flügelkasten, der zugleich Tank ist. Rippen teilen ihn in Abschnitte; in der Rumpfmitte verbindet der Mittelflügelkasten beide Hälften. Hinter dem Hinterholm hängt das Hauptfahrwerk an einem eigenen Träger.',
  facts: [['Holme', '2 aus CFK'], ['Oberschale', 'ca. 32 × 6 m, ein Stück'], ['Mittelkasten', 'unter dem Kabinenboden, zugleich Mitteltank'], ['Fertigung', 'Stade (Schalen), Broughton (Endmontage)']],
  parts: ['Vorderholm', 'Hinterholm', 'Rippen', 'Mittelflügelkasten', 'Fahrwerksträger']
});
(function () {
  const P = [], ss = uniq([0].concat(stepsBy(SB, TIPS, 0.7)));
  [0.15, 0.62].forEach(f => P.push(gridGeo(ss, [0, 1], (s, k) => foilPt(W, s, f, k ? 0.93 : -0.93))));
  ss.forEach(s => { if (s < 0.1) return; P.push(gridGeo(range(0.15, 0.62, 10), [0, 1], (f, k) => foilPt(W, s, f, k ? 0.93 : -0.93))); });
  c.add(both(merge(P)), c.m(0x5f6e7d, { metal: 0.3, rough: 0.55 }));
})();

/* ====================== FLUGSTEUERUNG ====================== */
c = comp({
  id: 'vorfluegel', name: 'Vorflügel und Droop-Nose-Klappen', short: 'Vorflügel', cat: 'Flugsteuerung', ata: '27-80', color: 0xb9c6d2, cast: true, recv: true, anchor: [33.8, 0.6, 16],
  text: 'Innen zwischen Rumpf und Triebwerk sitzen je Seite zwei Droop-Nose-Klappen: Sie kippen die Flügelnase nach unten, ohne einen Spalt zu öffnen, das ist leiser. Aussen fahren sechs Vorflügel auf gebogenen Schienen nach vorn unten; für den Start liegen sie dicht an (abgedichtet), für die Landung öffnen sie einen Spalt. Angetrieben werden alle über eine Wellenkette von einer Antriebseinheit im Rumpf.',
  facts: [['Innen', '2 Droop-Nose-Klappen je Seite, spaltlos'], ['Aussen', '6 Vorflügel je Seite'], ['Stellungen', 'eingefahren, abgedichtet (Start), mit Spalt (Landung)'], ['Antrieb', 'Antriebseinheit mit Hydraulik- und Elektromotor, Wellenkette']],
  parts: ['Droop-Nose-Klappen', 'Vorflügel 1 bis 6', 'Führungsschienen', 'Drehwelle']
});
(function () {
  const m = c.m(0xd3d8dc, { metal: 0.9, rough: 0.3, side: T.FrontSide });
  DND_S.concat(SLAT_S).forEach((r, i) => {
    const dnd = i < DND_S.length, g = foilGeo(W, stepsBy(r[0] + 0.015, r[1] - 0.015, 0.8), 0, 0.115, { sc: 1.02, nF: 10 });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], 0.11, 0), side), sideV(fv(W, r[1], 0.11, 0), side), side);
      c.add(sideGeo(g, side), m, p.inner, dnd ? 'Droop-Nose-Klappe ' + (i + 1) : 'Vorflügel ' + (i - DND_S.length + 1)); p.dnd = dnd; ANIM.slats.push(p);
    });
  });
})();

c = comp({
  id: 'klappen', name: 'Landeklappen', short: 'Klappen', cat: 'Flugsteuerung', ata: '27-50', color: 0xb9c6d2, cast: true, recv: true, anchor: [40.5, 0.4, 16],
  text: 'Je Seite eine innere und eine äussere Fowler-Klappe. Airbus nennt das Prinzip «Adaptive Dropped Hinge Flap»: Die Klappe dreht nur um ein tief liegendes Gelenk, dafür senken sich die Spoiler darüber mit ab und formen den Spalt. Das spart Schienen, Gewicht und Lärm. Im Reiseflug fahren die Klappen um wenige Grad aus und ein, um die Wölbung anzupassen; ein Getriebe erlaubt sogar, innen und aussen verschieden weit zu fahren (Differential Flap Setting). Die Stellungen am Hebel heissen 1, 1+F, 2, 3 und FULL.',
  facts: [['Anzahl', '2 je Seite'], ['Bauart', 'Adaptive Dropped Hinge Flap'], ['Hebel', '0, 1, 1+F, 2, 3, FULL'], ['Im Reiseflug', 'Wölbungsanpassung und Differential Flap Setting'], ['Antrieb', 'Antriebseinheit, Drehwellen']],
  parts: ['Innere Klappe', 'Äussere Klappe', 'Schienenverkleidungen', 'Drehwelle']
});
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  FLAP_S.forEach((r, i) => {
    const ss = stepsBy(r[0], r[1], 0.8), nm = i ? 'Äussere Landeklappe' : 'Innere Landeklappe';
    const g = foilGeo(W, ss, fFlap, 1, { sc: 0.96, nF: 10, nose: 0.02 });
    const fair = merge(CANOE_S.filter(s => s > r[0] && s < r[1]).map(s => canoe(s, 1)));
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], fFlap(r[0]) + 0.02, 0), side), sideV(fv(W, r[1], fFlap(r[1]) + 0.02, 0), side), side);
      c.add(sideGeo(g, side), m, p.inner, nm); c.add(sideGeo(fair, side), m, p.inner, 'Schienenverkleidung, beweglicher Teil');
      p.cf = CFK((r[0] + r[1]) / 2) * W.ch((r[0] + r[1]) / 2); ANIM.flaps.push(p);
    });
  });
})();

c = comp({
  id: 'querruder', name: 'Querruder', cat: 'Flugsteuerung', ata: '27-10', color: 0x9ccf6a, cast: true, recv: true, anchor: [44.0, 1.4, 26.5],
  text: 'Zwei Querruder je Flügel liegen aussen hinter der Aussenklappe. Sie steuern mit den äusseren Spoilern das Rollen. Mit ausgefahrenen Klappen hängen sie etwas nach unten und helfen beim Auftrieb; im Reiseflug dienen sie auch der Lastabminderung bei Böen. Jedes Querruder hat zwei Stellzylinder, einer davon elektrohydrostatisch (EHA).',
  facts: [['Anzahl', '2 je Seite'], ['Ansteuerung', 'Fly-by-Wire, Sidestick'], ['Stellzylinder', 'je ein hydraulischer und ein EHA'], ['Zusatz', 'Böen- und Manöverlastabminderung']],
  parts: ['Inneres Querruder', 'Äusseres Querruder', 'Stellzylinder']
});
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  AIL_S.forEach((r, i) => {
    const g = foilGeo(W, stepsBy(r[0], r[1], 0.6), fFlap, 1.0, { sc: 0.97, nF: 9, nose: 0.012 });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], fFlap(r[0]) + 0.012, 0), side), sideV(fv(W, r[1], fFlap(r[1]) + 0.012, 0), side), side);
      c.add(sideGeo(g, side), m, p.inner, (i ? 'Äusseres' : 'Inneres') + ' Querruder ' + (side > 0 ? 'links' : 'rechts')); ANIM.ail.push(p);
    });
  });
})();

c = comp({
  id: 'spoiler', name: 'Störklappen (Spoiler)', short: 'Spoiler', cat: 'Flugsteuerung', ata: '27-60', color: 0xe08bd0, cast: true, recv: true, anchor: [38.6, 0.9, 16.5],
  text: 'Sieben Spoiler je Flügeloberseite vernichten Auftrieb. Die äusseren helfen beim Rollen, im Flug wirken alle als Luftbremse, nach dem Aufsetzen fahren sie als Bodenspoiler voll aus. Mit ausgefahrenen Klappen senken sie sich ein wenig ab (Droop) und schliessen den Spalt über der Klappe, ein Teil des Dropped-Hinge-Prinzips.',
  facts: [['Anzahl', '7 je Seite'], ['Rollen', 'äussere Spoiler'], ['Luftbremse', 'im Flug, Hebel am Mittelsockel'], ['Bodenspoiler', 'alle, vollausschlag'], ['Droop', 'senken sich mit den Klappen']],
  parts: ['Spoiler 1 bis 7']
});
const spF1 = s => fFlap(s) + 0.04, spF0 = s => spF1(s) - 1.05 / W.ch(s);
(function () {
  const m = c.m(0xbdc3c9, paint({ rough: 0.46 }));
  const loop = []; for (let i = 6; i >= 0; i--) loop.push([i / 6, 0.006]); for (let i = 0; i <= 6; i++) loop.push([i / 6, -0.03]); loop.push(loop[0]);
  SPOIL_S.forEach((r, i) => {
    const g = gridGeo(stepsBy(r[0], r[1], 0.5), loop.map((_, k) => k), (s, k) => { const p = foilPt(W, s, lerp(spF0(s), spF1(s), loop[k][0]), 1); p[1] += loop[k][1]; return p; }, { flip: true });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], spF0(r[0]), 1), side), sideV(fv(W, r[1], spF0(r[1]), 1), side), side);
      c.add(sideGeo(g, side), m, p.inner, 'Spoiler ' + (i + 1)); p.n = i + 1; ANIM.spoil.push(p);
    });
  });
})();

/* ====================== LEITWERK ====================== */
c = comp({
  id: 'hoehenleitwerk', name: 'Höhenleitwerk (Trimmflosse)', short: 'Höhenleitwerk', cat: 'Struktur', ata: '55-10', color: 0xc3c8cd, cast: true, recv: true, anchor: [62.5, 1.9, 6],
  text: 'Die ganze Höhenflosse ist trimmbar (Trimmable Horizontal Stabilizer, THS). Sie dreht um ein Lager am Hinterholm, vorn verstellt sie eine Spindel mit zwei Hydraulikmotoren und einem Elektromotor. Wie das ganze Leitwerk ist sie aus CFK. Im Flug trimmt die Fly-by-Wire-Steuerung selbsttätig, die Piloten sehen die Stellung nur am Anzeiger und am Rad am Mittelsockel.',
  facts: [['Spannweite', '18,79 m'], ['Pfeilung', 'Vorderkante ca. 37°'], ['Werkstoff', 'CFK'], ['Antrieb', 'Spindel, 2 Hydraulikmotoren und 1 Elektromotor'], ['Trimmung', 'selbsttätig in Normal Law']],
  parts: ['Höhenflosse', 'Trimmspindel', 'Drehlager am Hinterholm']
});
const THS = pivot(c.g, V(HT_PIV, HT_Y, -1), V(HT_PIV, HT_Y, 1), 1); ANIM.ths.push(THS);
const ELV_F = 0.70;
(function () {
  const L = [[0, 1.6, 1, 0.8], [1.6, 8.75, ELV_F + 0.01, 0.7], [8.75, HT_TIP, 1, 0.1]].map(r => foilGeo(HT, stepsBy(r[0], r[1], r[3]), 0, r[2], { nF: 12 }));
  c.add(both(merge(L)), c.m(0xb3b9bf, paint({ rough: 0.46 })), THS.inner, 'Höhenflosse');
})();
c = comp({
  id: 'hoehenruder', name: 'Höhenruder', cat: 'Flugsteuerung', ata: '27-30', color: 0x9ccf6a, cast: true, recv: true, anchor: [65.0, 1.8, 5.0],
  text: 'Zwei Höhenruder steuern das Nicken. Der Pilot gibt mit dem Sidestick eine Nickrate beziehungsweise ein Lastvielfaches vor (Normal Law, C*-Gesetz); die Rechner bewegen die Ruder über je einen hydraulischen und einen elektrohydrostatischen Stellzylinder.',
  facts: [['Ansteuerung', 'Fly-by-Wire, Sidestick'], ['Steuergesetz', 'Normal Law (Lastvielfaches)'], ['Stellzylinder', 'je Ruder 1 hydraulisch, 1 EHA']], parts: ['Höhenruder links', 'Höhenruder rechts', 'Stellzylinder']
});
(function () {
  const g = foilGeo(HT, stepsBy(1.65, 8.70, 0.7), ELV_F, 1, { sc: 0.96, nF: 8, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  const T2 = pivot(c.g, V(HT_PIV, HT_Y, -1), V(HT_PIV, HT_Y, 1), 1); ANIM.ths.push(T2);
  SIDES.forEach(side => { const p = pivot(T2.inner, sideV(fv(HT, 1.65, ELV_F + 0.01, 0), side), sideV(fv(HT, 8.70, ELV_F + 0.01, 0), side), side); c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Höhenruder links' : 'Höhenruder rechts'); ANIM.elev.push(p); });
})();
c = comp({
  id: 'seitenleitwerk', name: 'Seitenleitwerk', short: 'Seitenflosse', cat: 'Struktur', ata: '55-30', color: 0x34508f, cast: true, recv: true, anchor: [60.5, 8.5, 0.4],
  text: 'Die Seitenflosse aus CFK sorgt für Richtungsstabilität und muss beim Ausfall eines Triebwerks das Giermoment auffangen. Ihre Spitze liegt gut 17 m über dem Boden.',
  facts: [['Höhe über Boden', '17,05 bis 17,3 m'], ['Höhe über Wurzel', '9,42 m'], ['Pfeilung', 'Vorderkante ca. 44°'], ['Werkstoff', 'CFK'], ['In der Spitze', 'VOR- und Funkantennen']], parts: ['Seitenflosse', 'Rückenflosse', 'Spitze']
});
c.add(merge([[-0.7, 0.4, 1, 0.22], [0.4, 2.5, h => fRud(h) + 0.012, 0.2], [2.5, 8.9, h => fRud(h) + 0.012, 0.5], [8.9, VT.H - 0.5, h => fRud(h) + 0.012, 0.12], [VT.H - 0.5, VT.H, 1, 0.1]].map(r => foilGeo(VT, stepsBy(r[0], r[1], r[3]), 0, r[2], { nF: 16, inv: true, uv: vtUV }))), c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })));
c = comp({
  id: 'seitenruder', name: 'Seitenruder', cat: 'Flugsteuerung', ata: '27-20', color: 0x9ccf6a, cast: true, recv: true, anchor: [63.8, 6, 0.4],
  text: 'Das Seitenruder steuert das Gieren. Fällt ein Triebwerk aus, hilft die Flugsteuerung beim Ausgleich; ein Gierdämpfer unterdrückt das Taumeln (Dutch Roll), ein Begrenzer verkleinert den Ausschlag mit steigender Fahrt. Drei Stellzylinder bewegen es: zwei hydraulische und ein elektrisch gespeister (EBHA).',
  facts: [['Ansteuerung', 'Fly-by-Wire, Pedale'], ['Stellzylinder', '2 hydraulisch, 1 EBHA'], ['Begrenzer', 'abhängig von der Fahrt'], ['Gierdämpfer', 'in den Flugsteuerrechnern']], parts: ['Ruderblatt', 'Stellzylinder']
});
(function () {
  const g = foilGeo(VT, stepsBy(0.405, VT.H - 0.51, 0.4), fRud, 1, { sc: 0.96, nF: 9, nose: 0.012, inv: true, uv: vtUV });
  const p = pivot(c.g, fv(VT, 0.405, fRud(0.405) + 0.005, 0), fv(VT, VT.H - 0.51, fRud(VT.H - 0.51) + 0.005, 0), 1);
  c.add(g, c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })), p.inner); ANIM.rud.push(p);
})();
