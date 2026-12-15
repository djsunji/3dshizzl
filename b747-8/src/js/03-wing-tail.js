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


/* ---------- Flügel der 747-8 (Station s = Abstand von der Rumpfmitte, linke Seite) ----------
   Grundriss aus der Boeing-Draufsicht Bild 4.6 (Sichtfeld aus dem Cockpit), mit den Boeing-Massen geprüft: Spannweite 68,40 m,
   Vorderkante rund 41° gepfeilt, Hinterkante mit Knick hinter dem inneren Triebwerk, nach hinten ausgezogene Spitze (Raked Wingtip)
   bis x 55,34 m. Höhe aus der Vorderansicht Bild 2.3.2 (Flügel am Boden, Spitze 6,5 bis 6,8 m über Grund). */
const SB = 3.25, KINK = 12.6, RAKE = 31.6, TIP = 34.2;
const W_LE = pchip([[3.25, 24.2], [3.4, 24.5], [3.6, 24.86], [4, 25.25], [5, 26.17], [6, 27.1], [8, 28.94], [10, 30.79], [14, 34.48], [16, 36.33], [18, 38.17], [24, 43.38], [26, 45.10], [28, 46.81], [30, 48.49], [31, 49.33], [32, 50.38], [33, 51.97], [33.5, 52.89], [34, 53.86], [34.2, 54.5]]);
const W_TE = pchip([[3.25, 39.2], [6, 40.14], [9, 41.15], [12, 42.2], [13, 42.7], [16, 44.36], [20, 46.66], [24, 48.97], [28, 51.27], [30, 52.42], [32, 53.62], [33, 54.3], [34, 55.05], [34.2, 55.34]]);
const W_Y = pchip([[0, -2.0], [3.25, -1.9], [6.65, -1.71], [12, -1.19], [17.5, -0.66], [23, -0.13], [28.4, 0.27], [34.2, 0.89]]);
const W = {
  le: s => W_LE(clamp(s, SB, TIP)), te: s => W_TE(clamp(s, SB, TIP)),
  ch: s => W.te(s) - W.le(s),
  tc: s => s <= SB ? 0.135 : lerp(0.135, 0.08, Math.pow((Math.min(s, TIP) - SB) / (TIP - SB), 0.8)),
  yr: s => W_Y(s),
  tw: s => s <= SB ? 0.04 : lerp(0.04, -0.03, (s - SB) / (TIP - SB)),
  cam: 0.02,
  pt: (x, h, s) => [x, W.yr(s) + h, s]
};
/* Hinterkante: doppelt spaltige Innen- und Aussenklappe, dazwischen das innere Querruder (hinter dem inneren Triebwerk), aussen das äussere Querruder.
   Vorderkante: 3 einfache Krüger-Klappen innen, 10 Krüger-Klappen mit veränderlicher Wölbung zwischen und ausserhalb der Triebwerke. */
const FLAP_S = [[3.8, 12.2], [13.65, 22.6]], FLPR_S = [12.25, 13.6], AIL_S = [23.0, 29.8];
const KRU_S = [[3.9, 6.3], [6.35, 8.7], [8.75, 11.1], [12.75, 14.65], [14.7, 16.6], [16.65, 18.5], [18.55, 20.4], [21.95, 23.6], [23.65, 25.3], [25.35, 27.0], [27.05, 28.7], [28.75, 30.4], [30.45, 32.0]];
const SPOIL_S = [[5.4, 8.2], [8.25, 11.0], [14.2, 16.2], [16.25, 18.25], [18.3, 20.3], [20.35, 22.35]];
const CFK = s => s <= FLAP_S[0][1] + 0.02 ? 0.30 : s < FLPR_S[1] + 0.03 ? 0.29 : s < AIL_S[0] - 0.05 ? 0.27 : 0.22;   // Klappentiefe als Anteil der Profiltiefe
const fFlap = s => 1 - CFK(s);
const inTE = s => FLAP_S.some(r => s > r[0] && s < r[1]) || (s > FLPR_S[0] && s < FLPR_S[1]) || (s > AIL_S[0] && s < AIL_S[1]);
/* Triebwerke GEnx-2B: Einlauflippe x, Achse y und z (Boeing Bild 2.3.1 und 2.3.2). Nummern von links aussen nach rechts aussen. */
const ENGS = [{ no: 1, x: 35.86, y: -1.95, z: 21.18 }, { no: 2, x: 27.25, y: -3.12, z: 11.93 }, { no: 3, x: 27.25, y: -3.12, z: -11.93 }, { no: 4, x: 35.86, y: -1.95, z: -21.18 }];
const XE = ENGS[1].x, YE = ENGS[1].y, ZE = ENGS[1].z;           // inneres linkes Triebwerk, für Ansichten
const WTEX = (function () {
  const N = LOW ? 1024 : 2048, cvs = document.createElement('canvas'); cvs.width = cvs.height = N;
  const x = cvs.getContext('2d'); x.fillStyle = '#b5bbc1'; x.fillRect(0, 0, N, N);
  const U = f => f * N, Vv = (s, up) => (1 - ((up ? 0.5 : 0) + 0.5 * s / 36)) * N;
  x.strokeStyle = 'rgba(70,80,92,.30)'; x.lineWidth = N / 1024 * 1.2;
  [true, false].forEach(up => {
    [0.13, 0.62].forEach(f => { x.beginPath(); x.moveTo(U(f), Vv(0, up)); x.lineTo(U(f), Vv(36, up)); x.stroke(); });
    for (let s = SB; s < RAKE; s += 0.62) { x.beginPath(); x.moveTo(U(0.12), Vv(s, up)); x.lineTo(U(0.63), Vv(s, up)); x.stroke(); }
  });
  x.strokeStyle = 'rgba(60,70,82,.5)'; x.fillStyle = 'rgba(140,148,156,.5)';
  for (let s = SB + 0.5; s < 29; s += 1.24) { x.beginPath(); x.ellipse(U(0.38), Vv(s, false), N * 0.028, N * 0.005, 0, 0, TAU); x.fill(); x.stroke(); }
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
const wingUV = (s, f, side) => [f, (side > 0 ? 0.5 : 0) + 0.5 * s / 36];

/* Höhenleitwerk: Spannweite 22,0 m, ganz trimmbar, mit 7° V-Stellung. Vorder- und Hinterkante aus der Draufsicht, Höhe aus der Seitenansicht.
   Seitenleitwerk: Vorderkante rund 50° gepfeilt mit Rückenflosse, Oberkante 19,4 m über Grund. h = Höhe über VT.base (Rumpfoberkante am Heck). */
const HT = { le: s => 66.36 + 0.94 * (s - 4), te: s => 72.46 + 0.274 * s, ch: s => HT.te(s) - HT.le(s), tc: s => lerp(0.10, 0.085, s / 11), cam: 0, pt: (x, h, s) => [x, 1.70 + 0.127 * s + h, s], tw: () => 0 };
const HT_TIP = 11.0, HT_PIV = 70.0, HT_Y = 1.70;
const fEl = s => (69.35 + 0.53 * s - HT.le(s)) / HT.ch(s);     // Drehachse der Höhenruder als Anteil der Profiltiefe
const VT = {
  base: 3.40, H: 10.04, leL: h => 60.36 + 1.183 * h, te: h => 72.23 + 0.40 * h,
  le: h => VT.leL(h) - 2.6 * Math.pow(1 - clamp((h - 0.2) / 2.4, 0, 1), 2),
  ch: h => VT.te(h) - VT.le(h), tc: h => 0.09 * (VT.te(h) - VT.leL(h)) / VT.ch(h), cam: 0, pt: (x, t, h) => [x, VT.base + h, t]
};
const fRud = h => (69.17 + (h - 1.0) * 0.629 - VT.le(h)) / VT.ch(h);   // Drehachse der Seitenruder als Anteil der Profiltiefe
const RUD_H = [[0.45, 3.0], [3.04, VT.H - 0.45]];                     // unteres und oberes Seitenruder
const VTL = { xc: 70.7, yc: VT.base + 5.3, span: 5.0 };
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
  id: 'fluegel', name: 'Tragflügel', short: 'Flügel', cat: 'Struktur', ata: '57', color: 0xc3c8cd, cast: true, recv: true, anchor: [42, 0.2, 20],
  text: 'Für die 747-8 hat Boeing den Flügel der 747-400 neu gerechnet: Er ist dicker, hat eine neue Profilform und eine nach hinten ausgezogene Spitze (Raked Wingtip) statt der Winglets. So stieg die Spannweite auf 68,40 m und die Fläche auf 554 m². Holme und Schalen sind weiterhin aus Aluminium; Klappen, Spoiler und Querruder teilweise aus Verbundwerkstoff. Unter jedem Flügel hängen zwei Triebwerke; der Flügelkasten ist zugleich Tank.',
  facts: [['Spannweite', '68,40 m (747-400: 64,4 m)'], ['Flügelfläche', '554 m²'], ['Pfeilung', '37,5° auf 25 % Tiefe'], ['V-Stellung', 'rund 7°'], ['Werkstoff', 'Aluminium, Steuerflächen teils CFK']],
  parts: ['Flügelkasten', 'Feste Vorderkante', 'Hinterkante', 'Schienenverkleidungen']
});
/* Verkleidung einer Klappenschiene: vorderer Teil fest am Flügel, hinterer Teil fährt mit der Klappe */
function canoe(s, part) {
  const xa = W.le(s) + 0.50 * W.ch(s), xb = W.te(s) + 1.7, xs = W.le(s) + (fFlap(s) + 0.03) * W.ch(s), secs = [];
  const us = part === 0 ? range(0, (xs - xa) / (xb - xa), 10) : range((xs - xa) / (xb - xa), 1, 12);
  us.forEach(u => {
    const xx = lerp(xa, xb, u), f = Math.min(1, (xx - W.le(s)) / W.ch(s)), sh = Math.pow(Math.sin(PI * Math.pow(clamp(u, 0.001, 0.999), 0.75)), 0.7);
    const yl = foilPt(W, s, f, -1)[1] + (xx > W.te(s) ? -0.02 * (xx - W.te(s)) : 0);
    secs.push({ x: xx, y1: yl + 0.08 * clamp((1 - f) / 0.25, 0, 1), y0: yl - 0.66 * sh - 0.02, w: 0.04 + 0.24 * sh, z: s });
  });
  return loft(secs, 2.3, 14);
}
const CANOE_S = [6.9, 10.4, 15.6, 19.0, 22.3];
(function () {
  const L = [], WB = uniq([1.0, SB, 3.5].concat(FLAP_S[0], FLAP_S[1], FLPR_S, AIL_S, [KINK, RAKE]));
  for (let i = 0; i < WB.length - 1; i++) {
    const a = WB[i], b = WB[i + 1], m = (a + b) / 2;
    if (m > RAKE) continue;
    const f1 = m < SB ? 1 : inTE(m) ? (s => fFlap(s) + 0.035) : 1;
    L.push(foilGeo(W, stepsBy(a, b, 0.9), 0, f1, { nF: 16, uv: wingUV }));
  }
  c.add(both(merge(L)), c.m(0xffffff, paint({ map: WTEX, rough: 0.46, ccr: 0.12 })), null, 'Flügelkasten und feste Kanten');
  c.add(both(merge(CANOE_S.map(s => canoe(s, 0)))), c.m(0xb3b9bf, paint({ rough: 0.46 })), null, 'Schienenverkleidung, fester Teil');
})();

c = comp({
  id: 'fluegelspitze', name: 'Raked Wingtip', short: 'Flügelspitze', cat: 'Struktur', ata: '57-30', color: 0x6ad1ff, cast: true, recv: true, anchor: [53.5, 1.6, 33.4],
  text: 'Die 747-8 hat keine Winglets mehr wie die 747-400, sondern eine stärker gepfeilte, nach hinten ausgezogene Spitze (Raked Wingtip), wie sie Boeing von der 767-400 und der 777 kennt. Sie verlängert die Spannweite, senkt den induzierten Widerstand im Steigflug und ist leichter als ein Winglet. Am Ende sitzen die Positionslichter und Strobes.',
  facts: [['Form', 'stärker gepfeilte, ausgezogene Spitze'], ['Spannweite', '68,40 m gesamt'], ['Wirkung', 'weniger induzierter Widerstand, vor allem im Steigflug'], ['Lichter', 'Positions- und Blitzlicht']],
  parts: ['Flügelspitze links', 'Flügelspitze rechts']
});
(function () {
  const g = foilGeo(W, stepsBy(RAKE, TIP, 0.2), 0, 1, { nF: 16, uv: wingUV, caps: true }), m = c.m(NIGHT, paint({ rough: 0.42, ccr: 0.12 }));   // Lackierung «Horizont»: Spitzen nachtblau
  SIDES.forEach(side => c.add(sideGeo(g, side), m, null, side > 0 ? 'Flügelspitze links' : 'Flügelspitze rechts'));
})();

c = comp({
  id: 'fluegelstruktur', name: 'Flügelstruktur', cat: 'Struktur', ata: '57-10', color: 0x8fa3b5, vis: false, anchor: [40, -1.0, 14],
  text: 'Vorder- und Hinterholm bilden mit den Ober- und Unterschalen den tragenden Flügelkasten, der zugleich Tank ist. Rippen teilen ihn in Abschnitte. In der Rumpfmitte verbindet der Mittelflügelkasten beide Hälften. Hinter dem Hinterholm hängen die beiden Flügelfahrwerke, unter dem Flügel die Pylone der vier Triebwerke.',
  facts: [['Holme', '2 aus Aluminium (ca. 13 % und 62 % der Tiefe)'], ['Länge Holm', 'rund 31 m je Seite'], ['Mittelkasten', 'unter dem Kabinenboden, zugleich Mitteltank'], ['Rippen', 'rund 40 je Seite']],
  parts: ['Vorderholm', 'Hinterholm', 'Rippen', 'Mittelflügelkasten', 'Fahrwerksträger']
});
(function () {
  const P = [], ss = uniq([0].concat(stepsBy(SB, TIP - 1.0, 0.62)));
  [0.13, 0.62].forEach(f => P.push(gridGeo(ss, [0, 1], (s, k) => foilPt(W, s, f, k ? 0.93 : -0.93))));
  ss.forEach(s => { if (s < 0.1) return; P.push(gridGeo(range(0.13, 0.62, 10), [0, 1], (f, k) => foilPt(W, s, f, k ? 0.93 : -0.93))); });
  c.add(both(merge(P)), c.m(0x5f6e7d, { metal: 0.3, rough: 0.55 }));
})();

/* ====================== FLUGSTEUERUNG ====================== */
c = comp({
  id: 'krueger', name: 'Krüger-Klappen (Vorderkante)', short: 'Krüger-Klappen', cat: 'Flugsteuerung', ata: '27-80', color: 0xb9c6d2, cast: true, recv: true, anchor: [37, -1.2, 18],
  text: 'Die 747 hat keine Vorflügel, sondern Krüger-Klappen über die ganze Vorderkante. Eingefahren liegen sie flach in der Flügelunterseite. Zum Ausfahren schwenken sie um ein Scharnier an der Flügelnase nach vorn unten und verlängern so die Profilnase. Innen sitzen je drei einfache Klappen, zwischen und ausserhalb der Triebwerke zehn Klappen mit veränderlicher Wölbung (Variable Camber): Beim Ausfahren biegt sich das Blatt zu einem gewölbten Profil. Angetrieben werden sie von pneumatischen Motoren mit Zapfluft, im Notfall elektrisch.',
  facts: [['Anzahl', '13 je Seite (3 innen, 10 mit veränderlicher Wölbung)'], ['Ausfahren', 'ab Klappenstellung 1'], ['Antrieb', 'pneumatische Antriebe, elektrischer Rückfall'], ['Besonderheit', 'kein Spalt, Wölbung passt sich an']],
  parts: ['Innere Krüger-Klappen', 'Krüger-Klappen mit veränderlicher Wölbung', 'Drehantriebe']
});
const KF0 = 0.012, KF1 = 0.13;      // Lage der eingefahrenen Klappe auf der Unterseite (Anteil der Tiefe)
(function () {
  const m = c.m(0xd3d8dc, { metal: 0.8, rough: 0.34, side: T.DoubleSide }), mI = c.m(0x8e979f, { metal: 0.5, rough: 0.5, side: T.DoubleSide });
  const loop = []; for (let i = 6; i >= 0; i--) loop.push([i / 6, -0.008]); for (let i = 0; i <= 6; i++) loop.push([i / 6, 0.03]); loop.push(loop[0]);
  KRU_S.forEach((r, i) => {
    const g = gridGeo(stepsBy(r[0] + 0.02, r[1] - 0.02, 0.5), loop.map((_, k) => k), (s, k) => { const p = foilPt(W, s, lerp(KF0, KF1, loop[k][0]), -1); p[1] += loop[k][1]; return p; });
    const vc = i >= 3;
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], KF0, -1), side), sideV(fv(W, r[1], KF0, -1), side), side);
      c.add(sideGeo(g, side), vc ? m : mI, p.inner, vc ? 'Krüger-Klappe mit veränderlicher Wölbung' : 'Innere Krüger-Klappe'); p.vc = vc; ANIM.kru.push(p);
    });
  });
})();

c = comp({
  id: 'klappen', name: 'Landeklappen', short: 'Klappen', cat: 'Flugsteuerung', ata: '27-50', color: 0xb9c6d2, cast: true, recv: true, anchor: [47, -0.6, 17],
  text: 'Je Seite eine innere und eine äussere Klappe fahren auf Schienen nach hinten unten. Die 747-400 hatte dreifach spaltige Klappen; die 747-8 kommt mit einfacheren aus: innen doppelt spaltig (hinter dem Hauptelement öffnet sich ein zweiter Spalt zu einer kleineren Hinterklappe), aussen einfach spaltig. Das spart Gewicht und Teile, der neue Flügel liefert den Auftrieb trotzdem. Klappenstellungen am Hebel: 1, 5, 10, 20, 25 und 30.',
  facts: [['Anzahl', '2 je Seite: innen doppelt, aussen einfach spaltig'], ['Stellungen', 'UP, 1, 5, 10, 20, 25, 30'], ['Start', 'meist 10 oder 20'], ['Landung', '25 oder 30'], ['Antrieb', 'hydraulische Antriebseinheiten, Drehwellen']],
  parts: ['Innere Klappe, Haupt- und Hinterelement', 'Äussere Klappe', 'Schienenverkleidungen', 'Drehwelle']
});
const fSplit = s => fFlap(s) + 0.64 * CFK(s);
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 })), m2 = c.m(0xa9afb6, paint({ rough: 0.48 }));
  FLAP_S.forEach((r, i) => {
    const ss = stepsBy(r[0], r[1], 0.8), nm = i ? 'Äussere Landeklappe' : 'Innere Landeklappe';
    const g1 = foilGeo(W, ss, fFlap, i ? 1 : fSplit, { sc: 0.96, nF: 10, nose: 0.02 }), g2 = foilGeo(W, ss, s => fSplit(s) + 0.006, 1, { sc: 0.92, nF: 8, nose: 0.012 });
    const fair = merge(CANOE_S.filter(s => s > r[0] && s < r[1]).map(s => canoe(s, 1)));
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], fFlap(r[0]) + 0.02, 0), side), sideV(fv(W, r[1], fFlap(r[1]) + 0.02, 0), side), side);
      c.add(sideGeo(g1, side), m, p.inner, i ? nm : nm + ', Hauptelement'); if (fair.attributes) c.add(sideGeo(fair, side), m, p.inner, 'Schienenverkleidung, beweglicher Teil');
      let q = null;
      if (!i) { q = pivot(p.inner, sideV(fv(W, r[0], fSplit(r[0]) + 0.012, 0), side), sideV(fv(W, r[1], fSplit(r[1]) + 0.012, 0), side), side); c.add(sideGeo(g2, side), m2, q.inner, nm + ', Hinterelement'); }
      p.cf = CFK((r[0] + r[1]) / 2) * W.ch((r[0] + r[1]) / 2); p.aft = q; ANIM.flaps.push(p);
    });
  });
})();

c = comp({
  id: 'innenquerruder', name: 'Innere Querruder', short: 'Inneres Querruder', cat: 'Flugsteuerung', ata: '27-10', color: 0xf2c94c, cast: true, recv: true, anchor: [43.2, -1.0, 12.9],
  text: 'Zwischen innerer und äusserer Klappe, direkt hinter dem inneren Triebwerk, sitzt je Seite das innere Querruder. Es arbeitet in jeder Geschwindigkeit. Weil es weiter innen liegt, verwindet es den Flügel bei hoher Fahrt kaum. Neu bei der 747-8: Querruder und Spoiler werden elektrisch angesteuert (Fly-by-Wire); Höhen- und Seitenruder hängen weiterhin an Seilzügen.',
  facts: [['Lage', 'hinter dem inneren Triebwerk'], ['Betrieb', 'in jeder Geschwindigkeit'], ['Ansteuerung', 'Fly-by-Wire, hydraulische Stellzylinder'], ['Hydraulik', '2 Systeme je Ruder']],
  parts: ['Inneres Querruder links', 'Inneres Querruder rechts']
});
(function () {
  const g = foilGeo(W, stepsBy(FLPR_S[0], FLPR_S[1], 0.6), fFlap, 1, { sc: 0.96, nF: 9, nose: 0.015 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  SIDES.forEach(side => {
    const p = pivot(c.g, sideV(fv(W, FLPR_S[0], fFlap(FLPR_S[0]) + 0.015, 0), side), sideV(fv(W, FLPR_S[1], fFlap(FLPR_S[1]) + 0.015, 0), side), side);
    c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Inneres Querruder links' : 'Inneres Querruder rechts'); ANIM.flaperon.push(p);
  });
})();

c = comp({
  id: 'querruder', name: 'Äussere Querruder', short: 'Querruder', cat: 'Flugsteuerung', ata: '27-10', color: 0x9ccf6a, cast: true, recv: true, anchor: [50.5, 0.4, 26.4],
  text: 'Die äusseren Querruder arbeiten nur bei ausgefahrenen Klappen, also im Langsamflug. Sind die Klappen eingefahren, blockiert ein Mechanismus sie in Neutralstellung: Weit aussen am langen, elastischen Flügel würden sie ihn bei hoher Fahrt verdrehen und die Wirkung umkehren (Querruderumkehr). Dann rollen die inneren Querruder und die Spoiler das Flugzeug.',
  facts: [['Lage', 'aussen, vor der Flügelspitze'], ['Betrieb', 'nur mit ausgefahrenen Klappen'], ['Grund', 'Querruderumkehr am elastischen Flügel vermeiden'], ['Ansteuerung', 'Fly-by-Wire, hydraulische Stellzylinder']],
  parts: ['Querruder links', 'Querruder rechts', 'Stellzylinder']
});
(function () {
  const g = foilGeo(W, stepsBy(AIL_S[0], AIL_S[1], 0.6), fFlap, 1.0, { sc: 0.97, nF: 9, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  SIDES.forEach(side => {
    const p = pivot(c.g, sideV(fv(W, AIL_S[0], fFlap(AIL_S[0]) + 0.012, 0), side), sideV(fv(W, AIL_S[1], fFlap(AIL_S[1]) + 0.012, 0), side), side);
    c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Querruder links' : 'Querruder rechts'); ANIM.ail.push(p);
  });
})();

c = comp({
  id: 'spoiler', name: 'Störklappen (Spoiler)', short: 'Spoiler', cat: 'Flugsteuerung', ata: '27-60', color: 0xe08bd0, cast: true, recv: true, anchor: [45, 0.0, 17],
  text: 'Sechs Störklappen je Flügeloberseite vernichten Auftrieb. Die vier äusseren über der Aussenklappe sind Flugspoiler: Sie helfen beim Rollen und wirken im Flug als Luftbremse. Die zwei inneren über der Innenklappe sind reine Bodenspoiler. Nach dem Aufsetzen fahren alle zwölf voll aus und drücken das Flugzeug auf die Räder, damit die Bremsen greifen.',
  facts: [['Anzahl', '6 je Seite'], ['Flugspoiler', '4 äussere: Rollen und Luftbremse'], ['Bodenspoiler', '2 innere, nur am Boden'], ['Am Boden', 'alle, bis ca. 60°']],
  parts: ['Bodenspoiler 1 und 2', 'Flugspoiler 3 bis 6']
});
const spF1 = s => fFlap(s) + 0.04, spF0 = s => spF1(s) - 1.10 / W.ch(s);
(function () {
  const m = c.m(0xbdc3c9, paint({ rough: 0.46 }));
  const loop = []; for (let i = 6; i >= 0; i--) loop.push([i / 6, 0.006]); for (let i = 0; i <= 6; i++) loop.push([i / 6, -0.03]); loop.push(loop[0]);
  SPOIL_S.forEach((r, i) => {
    const g = gridGeo(stepsBy(r[0], r[1], 0.5), loop.map((_, k) => k), (s, k) => { const p = foilPt(W, s, lerp(spF0(s), spF1(s), loop[k][0]), 1); p[1] += loop[k][1]; return p; }, { flip: true });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], spF0(r[0]), 1), side), sideV(fv(W, r[1], spF0(r[1]), 1), side), side);
      c.add(sideGeo(g, side), m, p.inner, i < 2 ? 'Bodenspoiler ' + (i + 1) : 'Flugspoiler ' + (i + 1)); p.n = i + 1; ANIM.spoil.push(p);
    });
  });
})();

/* ====================== LEITWERK ====================== */
c = comp({
  id: 'hoehenleitwerk', name: 'Höhenleitwerk (Trimmflosse)', short: 'Höhenleitwerk', cat: 'Struktur', ata: '55-10', color: 0xc3c8cd, cast: true, recv: true, anchor: [72, 2.6, 7],
  text: 'Die ganze Höhenflosse ist trimmbar. Sie dreht um ein Lager hinten im Heck, vorn verstellt sie eine Kugelspindel mit zwei Hydraulikmotoren. Wie bei der 747-400 ist sie zugleich Tank und verlängert die Reichweite. Bei den ersten 747-8 blieb der Höhenleitwerkstank wegen einer Flatterneigung verschlossen und kostete 300 bis 500 nm Reichweite; seit 2014 ist er freigegeben und lässt sich nachrüsten.',
  facts: [['Spannweite', '22,0 m'], ['V-Stellung', 'rund 7°'], ['Antrieb', 'Kugelspindel, 2 Hydraulikmotoren'], ['Tank', 'ja, seit 2014 wieder freigegeben'], ['Ruder', '4 Höhenruder, je 2 pro Seite']],
  parts: ['Höhenflosse', 'Höhenleitwerkstank', 'Trimmspindel', 'Drehlager']
});
const THS = pivot(c.g, V(HT_PIV, HT_Y, -1), V(HT_PIV, HT_Y, 1), 1); ANIM.ths.push(THS);
(function () {
  const L = [[0, 1.9, 1, 0.6], [1.9, 10.5, s => fEl(s) - 0.004, 0.6], [10.5, HT_TIP, 1, 0.1]].map(r => foilGeo(HT, stepsBy(r[0], r[1], r[3]), 0, r[2], { nF: 12 }));
  c.add(both(merge(L)), c.m(0xb3b9bf, paint({ rough: 0.46 })), THS.inner, 'Höhenflosse');
})();
c = comp({
  id: 'hoehenruder', name: 'Höhenruder', cat: 'Flugsteuerung', ata: '27-30', color: 0x9ccf6a, cast: true, recv: true, anchor: [74.2, 2.4, 6.4],
  text: 'Vier Höhenruder steuern das Nicken, je ein inneres und ein äusseres pro Seite. Jedes hat einen eigenen Stellzylinder an einem anderen der vier Hydrauliksysteme, so dass auch nach dem Ausfall von zwei Systemen genug Ruder bleibt. Die Piloten fliegen mit Steuerhörnern; die Eingabe geht über Seilzüge und Kraftsimulatoren an die Stellzylinder.',
  facts: [['Anzahl', '4 (2 je Seite)'], ['Ansteuerung', 'Seilzüge, hydraulisch'], ['Hydraulik', 'je Ruder ein anderes der 4 Systeme']], parts: ['Inneres Höhenruder', 'Äusseres Höhenruder', 'Stellzylinder']
});
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  const T2 = pivot(c.g, V(HT_PIV, HT_Y, -1), V(HT_PIV, HT_Y, 1), 1); ANIM.ths.push(T2);
  [[1.95, 6.0, 'Inneres Höhenruder'], [6.04, 10.45, 'Äusseres Höhenruder']].forEach(r => {
    const g = foilGeo(HT, stepsBy(r[0], r[1], 0.6), fEl, 1, { sc: 0.96, nF: 8, nose: 0.012 });
    SIDES.forEach(side => { const p = pivot(T2.inner, sideV(fv(HT, r[0], fEl(r[0]) + 0.005, 0), side), sideV(fv(HT, r[1], fEl(r[1]) + 0.005, 0), side), side); c.add(sideGeo(g, side), m, p.inner, r[2] + (side > 0 ? ' links' : ' rechts')); ANIM.elev.push(p); });
  });
})();
c = comp({
  id: 'seitenleitwerk', name: 'Seitenleitwerk', short: 'Seitenflosse', cat: 'Struktur', ata: '55-30', color: 0x34508f, cast: true, recv: true, anchor: [71, 10.5, 0.4],
  text: 'Die Seitenflosse sorgt für Richtungsstabilität und muss beim Ausfall eines äusseren Triebwerks das Giermoment auffangen. Mit 19,4 m Höhe über Grund ist die 747-8 so hoch wie ein sechsstöckiges Haus; gegenüber der 747-400 ist die Flosse nur wenig verändert.',
  facts: [['Höhe über Boden', 'ca. 19,4 m'], ['Höhe über Rumpf', 'ca. 10 m'], ['Pfeilung', 'Vorderkante ca. 50°'], ['Ruder', 'oberes und unteres Seitenruder'], ['In der Spitze', 'VOR-Antennen']], parts: ['Seitenflosse', 'Rückenflosse', 'Spitze']
});
c.add(merge([[-0.8, 0.45, 1, 0.22], [0.45, 2.6, h => fRud(h) + 0.012, 0.2], [2.6, VT.H - 0.45, h => fRud(h) + 0.012, 0.5], [VT.H - 0.45, VT.H, 1, 0.15]].map(r => foilGeo(VT, stepsBy(r[0], r[1], r[3]), 0, r[2], { nF: 16, inv: true, uv: vtUV }))), c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })));
c = comp({
  id: 'seitenruder', name: 'Seitenruder', cat: 'Flugsteuerung', ata: '27-20', color: 0x9ccf6a, cast: true, recv: true, anchor: [74.4, 7, 0.4],
  text: 'Zwei Seitenruder übereinander steuern das Gieren, jedes mit eigenen Stellzylindern an verschiedenen Hydrauliksystemen. Zwei Gierdämpfer unterdrücken das Taumeln (Dutch Roll) und koordinieren Kurven, ein Verhältnisgeber verkleinert den Ausschlag mit steigender Fahrt.',
  facts: [['Anzahl', '2 (oben und unten)'], ['Ansteuerung', 'Pedale, Seilzüge, hydraulisch'], ['Gierdämpfer', '2, je einer pro Ruder'], ['Begrenzer', 'abhängig von der Fahrt']], parts: ['Oberes Seitenruder', 'Unteres Seitenruder', 'Stellzylinder']
});
(function () {
  const mR = c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 }));
  RUD_H.forEach((r, i) => {
    const g = foilGeo(VT, stepsBy(r[0], r[1], 0.4), fRud, 1, { sc: 0.96, nF: 9, nose: 0.012, inv: true, uv: vtUV });
    const p = pivot(c.g, fv(VT, r[0], fRud(r[0]) + 0.005, 0), fv(VT, r[1], fRud(r[1]) + 0.005, 0), 1);
    c.add(g, mR, p.inner, i ? 'Oberes Seitenruder' : 'Unteres Seitenruder'); ANIM.rud.push(p);
  });
})();
