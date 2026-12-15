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

/* ---------- Flügel der 777-9 (Station s = Abstand von der Rumpfmitte, linke Seite) ----------
   Grundriss aus der Boeing-Draufsicht 1:500 abgegriffen: Spannweite 71,75 m (gefaltet 64,85 m), Vorderkante 32,7° gepfeilt mit Übergangsbogen
   an der Wurzel (x 26,24 m), Hinterkante innen fast gerade bis zum Knick bei s = 12,4 m, Spitze nach hinten ausgezogen (raked) bis x 51,4 m.
   Höhe über der Spannweite aus der Vorderansicht (Flügel am Boden, durchhängend). Ab s = 32,43 sitzt im Modell ein festes Winglet. */
const SB = 3.10, KINK = 12.4, RAKE = 32.1, FOLD = 32.43, TIP = 35.875;
const W_LET = pchip([[32.1, 45.946], [33.3, 46.80], [34.5, 48.24], [35.2, 49.27], [35.7, 50.37], [35.875, 51.02]]);
const W_TET = pchip([[32.1, 48.787], [33.3, 49.33], [34.5, 50.08], [35.2, 50.72], [35.7, 51.28], [35.875, 51.40]]);
const W_Y = pchip([[0, -1.66], [3.1, -1.50], [6, -1.07], [8, -0.74], [10.6, -0.30], [13, 0.11], [16, 0.52], [20, 1.02], [24, 1.45], [28, 1.88], [30, 2.10], [32.4, 2.34], [34, 2.40], [35.9, 2.42]]);
const W = {
  le: s => { s = Math.max(s, SB); return s > RAKE ? W_LET(s) : 25.29 + 0.6435 * s - 1.04 * Math.pow(1 - clamp((s - SB) / 1.6, 0, 1), 2); },
  te: s => s <= KINK ? 41.25 + Math.max(0, s - SB) * 0.0677 : s <= RAKE ? 41.88 + (s - KINK) * 0.3506 : W_TET(s),
  ch: s => W.te(s) - W.le(s),
  tc: s => s <= SB ? 0.118 : s <= KINK ? lerp(0.118, 0.105, (s - SB) / (KINK - SB)) : lerp(0.105, 0.085, (s - KINK) / (TIP - KINK)),
  yr: s => W_Y(s),
  tw: s => s <= SB ? 0.04 : lerp(0.04, -0.03, (s - SB) / (TIP - SB)),
  cam: 0.02,
  pt: (x, h, s) => [x, W.yr(s) + h, s]
};
/* Hinterkanten-Klappen: Innenklappe, Flaperon (hinter dem Triebwerk), Aussenklappe, Querruder */
const FLAP_S = [[SB + 0.05, 12.3], [15.1, 25.6]], FLPR_S = [12.42, 14.98], AIL_S = [25.72, 31.95];
const SLAT_S = [[4.8, 8.7], [12.6, 15.8], [15.85, 19.05], [19.1, 22.3], [22.35, 25.55], [25.6, 28.8], [28.85, 32.05]];
const SPOIL_S = [[4.1, 7.0], [7.05, 10.6], [15.35, 17.35], [17.4, 19.4], [19.45, 21.45], [21.5, 23.5], [23.55, 25.5]];
const CFK = s => s <= KINK ? 0.30 : s < FLPR_S[1] + 0.05 ? 0.27 : s < AIL_S[0] - 0.05 ? 0.26 : 0.24;   // Klappentiefe als Anteil der Profiltiefe
const fFlap = s => 1 - CFK(s);
const inSlat = s => SLAT_S.some(r => s > r[0] && s < r[1]);
const inTE = s => FLAP_S.some(r => s > r[0] && s < r[1]) || (s > FLPR_S[0] && s < FLPR_S[1]) || (s > AIL_S[0] && s < AIL_S[1]);
const XE = 25.94, YE = -2.42, ZE = 10.64;                     // Triebwerk: Einlauflippe 25,96 m hinter der Nase, Achse 10,64 m neben der Mitte (Boeing Bild 2-1)
const WTEX = (function () {
  const N = LOW ? 1024 : 2048, cvs = document.createElement('canvas'); cvs.width = cvs.height = N;
  const x = cvs.getContext('2d'); x.fillStyle = '#b5bbc1'; x.fillRect(0, 0, N, N);
  const U = f => f * N, Vv = (s, up) => (1 - ((up ? 0.5 : 0) + 0.5 * s / 36)) * N;
  x.strokeStyle = 'rgba(70,80,92,.30)'; x.lineWidth = N / 1024 * 1.2;
  [true, false].forEach(up => {
    [0.13, 0.66].forEach(f => { x.beginPath(); x.moveTo(U(f), Vv(0, up)); x.lineTo(U(f), Vv(36, up)); x.stroke(); });
    for (let s = SB; s < FOLD; s += 0.66) { x.beginPath(); x.moveTo(U(0.12), Vv(s, up)); x.lineTo(U(0.67), Vv(s, up)); x.stroke(); }
  });
  x.strokeStyle = 'rgba(60,70,82,.5)'; x.fillStyle = 'rgba(140,148,156,.5)';
  for (let s = SB + 0.4; s < 30; s += 1.32) { x.beginPath(); x.ellipse(U(0.4), Vv(s, false), N * 0.03, N * 0.005, 0, 0, TAU); x.fill(); x.stroke(); }
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
const wingUV = (s, f, side) => [f, (side > 0 ? 0.5 : 0) + 0.5 * s / 36];

/* Höhenleitwerk: Spannweite 24,56 m, Vorderkante 38° gepfeilt, Spitzen reichen bis x 76,7 m (Gesamtlänge).
   Seitenleitwerk: Vorderkante 44° gepfeilt mit Rückenflosse, Oberkante 19,5 m über Grund. h = Höhe über VT.base. */
const HT = { le: s => 65.12 + 0.785 * s + 0.95 * Math.pow(Math.max(0, s - 11.4) / 0.88, 2.4), te: s => 71.92 + 0.385 * s, ch: s => HT.te(s) - HT.le(s), tc: () => 0.09, cam: 0, pt: (x, h, s) => [x, 0.72 + 0.133 * s + h, s], tw: () => 0 };
const HT_TIP = 12.28, HT_PIV = 69.3, HT_Y = 0.86;
const VT = {
  base: 2.25, H: 11.30, leL: h => 62.185 + 0.9711 * h, te: h => 71.62 + 0.388 * h,
  le: h => VT.leL(h) - 3.3 * Math.pow(1 - clamp((h - 0.4) / 2.0, 0, 1), 2) + 1.2 * Math.pow(clamp((h - 10.5) / 0.8, 0, 1), 2.2),
  ch: h => VT.te(h) - VT.le(h), tc: h => 0.085 * (VT.te(h) - VT.leL(h)) / VT.ch(h), cam: 0, pt: (x, t, h) => [x, VT.base + h, t]
};
const fRud = h => (68.83 + (h - 0.8) * 0.5758 - VT.le(h)) / VT.ch(h);   // Drehachse des Seitenruders als Anteil der Profiltiefe
const VTL = { xc: 70.43, yc: VT.base + 5.2, span: 5.0 };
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
  id: 'fluegel', name: 'Tragflügel aus CFK', short: 'Flügel', cat: 'Struktur', ata: '57', color: 0xc3c8cd, cast: true, recv: true, anchor: [40, 1.0, 20],
  text: 'Der Flügel der 777X ist der grösste, den Boeing je gebaut hat, und der erste Boeing-Flügel dieser Grösse aus kohlenstofffaserverstärktem Kunststoff (CFK). Holme und Schalen werden in Everett in Autoklaven gebacken. Gegenüber der 777 ist er rund 7 m länger, dünner und schlanker: Die grössere Streckung senkt den induzierten Widerstand. Damit die 777-9 trotzdem an jedes 777-Gate passt, klappen die Spitzen am Boden hoch.',
  facts: [['Spannweite', 'ca. 68,2 m mit Winglets (Serie 71,75 m)'], ['Flügelfläche', 'ca. 517 m²'], ['Pfeilung', 'Vorderkante ca. 33°'], ['Streckung', 'ca. 10 (777-300ER: 9)'], ['Werkstoff', 'CFK-Holme und -Schalen']],
  parts: ['Flügelkasten', 'Feste Vorderkante', 'Hinterkante', 'Schienenverkleidungen', 'Faltgelenk']
});
/* Verkleidung einer Klappenschiene: vorderer Teil fest am Flügel, hinterer Teil fährt mit der Klappe */
function canoe(s, part) {
  const xa = W.le(s) + 0.50 * W.ch(s), xb = W.te(s) + 1.5, xs = W.le(s) + (fFlap(s) + 0.03) * W.ch(s), secs = [];
  const us = part === 0 ? range(0, (xs - xa) / (xb - xa), 10) : range((xs - xa) / (xb - xa), 1, 12);
  us.forEach(u => {
    const xx = lerp(xa, xb, u), f = Math.min(1, (xx - W.le(s)) / W.ch(s)), sh = Math.pow(Math.sin(PI * Math.pow(clamp(u, 0.001, 0.999), 0.75)), 0.7);
    const yl = foilPt(W, s, f, -1)[1] + (xx > W.te(s) ? -0.02 * (xx - W.te(s)) : 0);
    secs.push({ x: xx, y1: yl + 0.08 * clamp((1 - f) / 0.25, 0, 1), y0: yl - 0.62 * sh - 0.02, w: 0.04 + 0.22 * sh, z: s });
  });
  return loft(secs, 2.3, 14);
}
const CANOE_S = [7.4, 16.6, 20.2, 23.8];
(function () {
  const L = [], WB = uniq([1.0, SB, 3.5, 3.9, 4.3].concat(...SLAT_S, FLAP_S[0], FLAP_S[1], FLPR_S, AIL_S, [KINK, FOLD]));
  for (let i = 0; i < WB.length - 1; i++) {
    const a = WB[i], b = WB[i + 1], m = (a + b) / 2;
    const f1 = m < SB ? 1 : inTE(m) ? (s => fFlap(s) + 0.035) : 1;
    L.push(foilGeo(W, stepsBy(a, b, 0.9), inSlat(m) ? 0.11 : 0, f1, { nF: 16, nose: inSlat(m) ? 0.03 : 0, uv: wingUV }));
  }
  c.add(both(merge(L)), c.m(0xffffff, paint({ map: WTEX, rough: 0.46, ccr: 0.12 })), null, 'Flügelkasten und feste Kanten');
  c.add(both(merge(CANOE_S.map(s => canoe(s, 0)))), c.m(0xb3b9bf, paint({ rough: 0.46 })), null, 'Schienenverkleidung, fester Teil');
})();

/* Festes Winglet ab der Station FOLD (Wunsch des Nutzers; die Serien-777-9 hat stattdessen klappbare Spitzen).
   Das Profil läuft auf einem Bogen bis 75° nach oben und dann gerade weiter; s = Bogenlänge ab der Wurzel.
   pt legt die Profildicke entlang der örtlichen Flächennormalen, so schliesst die Wurzel bündig an den Flügel an. */
const WGL = (function () {
  const SA = 1.40, LV = 2.75, S = SA + LV, TH = 75 * PI / 180, th0 = Math.atan(0.05), N = 400;
  const th = s => th0 + (TH - th0) * sstep(0, SA, s), sw = s => lerp(Math.atan(0.71), 47 * PI / 180, sstep(0, SA + 0.4, s));
  const Z = [FOLD], Y = [W.yr(FOLD)], X = [W.le(FOLD)], ds = S / N;
  for (let i = 1; i <= N; i++) { const sm = (i - 0.5) * ds, t = th(sm); Z.push(Z[i - 1] + Math.cos(t) * ds); Y.push(Y[i - 1] + Math.sin(t) * ds); X.push(X[i - 1] + Math.tan(sw(sm)) * ds); }
  const at = (A, s) => { const k = clamp(s / ds, 0, N - 1e-9), i = Math.floor(k); return lerp(A[i], A[i + 1], k - i); };
  const c0 = W.ch(FOLD), CH = pchip([[0, c0], [0.5, c0 * 0.9], [SA, 1.45], [S, 0.68]]);
  return {
    S, SA, top: () => [at(X, S), at(Y, S), at(Z, S)],
    le: s => at(X, s), ch: s => CH(clamp(s, 0, S)), tc: s => lerp(W.tc(FOLD), 0.08, sstep(0, SA, s)), tw: () => W.tw(FOLD), cam: W.cam,
    pt: (x, h, s) => { const t = th(s); return [x, at(Y, s) + h * Math.cos(t), at(Z, s) - h * Math.sin(t)]; }
  };
})();
const WGL_SPAN = 2 * WGL.top()[2];

c = comp({
  id: 'winglet', name: 'Winglets', short: 'Winglet', cat: 'Struktur', ata: '57', color: 0x6ad1ff, cast: true, recv: true, anchor: [48.2, 4.4, 33.5],
  text: 'Die Winglets biegen die Flügelspitze in einem weiten Bogen nach oben. Sie schwächen den Randwirbel, mit dem die Luft an der Spitze von der Unterseite (Überdruck) auf die Oberseite (Unterdruck) strömt. Das senkt den induzierten Widerstand und damit den Verbrauch, vor allem im Steigflug und auf langen Strecken, ohne die Spannweite stark zu vergrössern. Hinweis: Die Serien-777-9 hat statt Winglets klappbare, schräg nach hinten gezogene Flügelspitzen (71,75 m Spannweite, am Boden 64,85 m); dieses Modell zeigt feste Winglets.',
  facts: [['Bauart', 'Blended Winglet, fest'], ['Höhe', 'ca. 3,5 m über der Flügelspitze'], ['Spannweite mit Winglets', 'ca. ' + WGL_SPAN.toFixed(1).replace('.', ',') + ' m'], ['Wirkung', 'schwächerer Randwirbel, weniger induzierter Widerstand'], ['Serien-777-9', 'klappbare Spitzen, 71,75 m / 64,85 m']],
  parts: ['Winglet links', 'Winglet rechts']
});
(function () {
  const ss = uniq(stepsBy(0, WGL.SA, 0.07).concat(stepsBy(WGL.SA, WGL.S, 0.25)));
  const g = foilGeo(WGL, ss, 0, 1, { nF: 16 }), m = c.m(NIGHT, paint({ rough: 0.42, ccr: 0.12 }));   // Lackierung «Horizont»: Winglets nachtblau
  SIDES.forEach(side => c.add(sideGeo(side > 0 ? g : g.clone(), side), m, null, side > 0 ? 'Winglet links' : 'Winglet rechts'));
})();

c = comp({
  id: 'fluegelstruktur', name: 'Flügelstruktur', cat: 'Struktur', ata: '57-10', color: 0x8fa3b5, vis: false, anchor: [37, 0.0, 14],
  text: 'Vorder- und Hinterholm aus CFK bilden mit den Ober- und Unterschalen den tragenden Flügelkasten, der zugleich Tank ist. Rippen teilen ihn in Abschnitte. In der Rumpfmitte verbindet der Mittelflügelkasten beide Hälften. Am Hinterholm und einem Hilfsträger hängt das Hauptfahrwerk.',
  facts: [['Holme', '2 aus CFK (ca. 13 % und 66 % der Tiefe)'], ['Länge Holm', 'rund 32 m je Seite'], ['Mittelkasten', 'unter dem Kabinenboden, zugleich Mitteltank'], ['Fertigung', 'Composite Wing Center, Everett']],
  parts: ['Vorderholm', 'Hinterholm', 'Rippen', 'Mittelflügelkasten', 'Fahrwerksträger']
});
(function () {
  const P = [], ss = uniq([0].concat(stepsBy(SB, FOLD, 0.66)));
  [0.13, 0.66].forEach(f => P.push(gridGeo(ss, [0, 1], (s, k) => foilPt(W, s, f, k ? 0.93 : -0.93))));
  ss.forEach(s => { if (s < 0.1) return; P.push(gridGeo(range(0.13, 0.66, 10), [0, 1], (f, k) => foilPt(W, s, f, k ? 0.93 : -0.93))); });
  c.add(both(merge(P)), c.m(0x5f6e7d, { metal: 0.3, rough: 0.55 }));
})();

/* ====================== FLUGSTEUERUNG ====================== */
c = comp({
  id: 'vorfluegel', name: 'Vorflügel (Slats) und Krüger-Klappe', short: 'Vorflügel', cat: 'Flugsteuerung', ata: '27-80', color: 0xb9c6d2, cast: true, recv: true, anchor: [38, 1.0, 18],
  text: 'Sieben Vorflügel je Seite fahren auf gebogenen Schienen nach vorn unten. In der Startstellung liegen sie dicht an der Flügelnase (abgedichtet), für die Landung öffnen sie einen Spalt, durch den energiereiche Luft auf die Oberseite strömt. Zwischen Triebwerk und Rumpf schliesst eine kleine Krüger-Klappe die Lücke. Angetrieben werden sie über eine Wellenkette von einer hydraulischen Antriebseinheit (Liebherr) im Rumpf.',
  facts: [['Anzahl', '7 Vorflügel je Seite, dazu eine Krüger-Klappe'], ['Stellungen', 'eingefahren, abgedichtet (Start), mit Spalt (Landung)'], ['Antrieb', 'Antriebseinheit mit Hydraulikmotor, Wellenkette'], ['Rückfall', 'elektrischer Hilfsantrieb']],
  parts: ['Vorflügel 1 bis 7', 'Krüger-Klappe', 'Führungsschienen', 'Drehwelle']
});
(function () {
  const m = c.m(0xd3d8dc, { metal: 0.9, rough: 0.3, side: T.FrontSide });
  SLAT_S.forEach((r, i) => {
    const g = foilGeo(W, stepsBy(r[0] + 0.015, r[1] - 0.015, 0.8), 0, 0.115, { sc: 1.02, nF: 10 });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], 0.11, 0), side), sideV(fv(W, r[1], 0.11, 0), side), side);
      c.add(sideGeo(g, side), m, p.inner, 'Vorflügel ' + (i + 1)); ANIM.slats.push(p);
    });
  });
})();

c = comp({
  id: 'klappen', name: 'Landeklappen', short: 'Klappen', cat: 'Flugsteuerung', ata: '27-50', color: 0xb9c6d2, cast: true, recv: true, anchor: [45, 0.6, 19],
  text: 'Je Seite eine innere und eine äussere Klappe fahren auf Schienen nach hinten unten. Die 777X nutzt einfach spaltige Klappen; zusammen mit den nach unten schwenkenden Störklappen (Drooped Spoilers) bildet sich trotzdem ein sauber geformter Spalt. Die Klappenstellungen am Hebel sind 1, 5, 15, 20, 25 und 30.',
  facts: [['Anzahl', '2 je Seite, einfach spaltig'], ['Stellungen', 'UP, 1, 5, 15, 20, 25, 30'], ['Start', 'meist 5, 15 oder 20'], ['Landung', '25 oder 30'], ['Antrieb', 'hydraulische Antriebseinheit, Drehwellen']],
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
  id: 'flaperon', name: 'Flaperons', short: 'Flaperon', cat: 'Flugsteuerung', ata: '27-10', color: 0xf2c94c, cast: true, recv: true, anchor: [42.6, 0.0, 13.7],
  text: 'Zwischen innerer und äusserer Klappe, direkt hinter dem Triebwerk, sitzt je Seite ein Flaperon. Es arbeitet in jeder Geschwindigkeit als Querruder und hängt zusätzlich mit den Klappen nach unten. Weil es weiter innen liegt als das Querruder, verwindet es den Flügel bei hoher Fahrt weniger; die äusseren Querruder werden im Reiseflug darum blockiert.',
  facts: [['Lage', 'hinter dem Triebwerk'], ['Aufgaben', 'Rollen in jeder Geschwindigkeit, Klappenfunktion'], ['Absenkung', 'mit den Klappen'], ['Ansteuerung', 'Fly-by-Wire, 2 Stellzylinder']],
  parts: ['Flaperon links', 'Flaperon rechts']
});
(function () {
  const g = foilGeo(W, stepsBy(FLPR_S[0], FLPR_S[1], 0.6), fFlap, 1, { sc: 0.96, nF: 9, nose: 0.015 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  SIDES.forEach(side => {
    const p = pivot(c.g, sideV(fv(W, FLPR_S[0], fFlap(FLPR_S[0]) + 0.015, 0), side), sideV(fv(W, FLPR_S[1], fFlap(FLPR_S[1]) + 0.015, 0), side), side);
    c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Flaperon links' : 'Flaperon rechts'); ANIM.flaperon.push(p);
  });
})();

c = comp({
  id: 'querruder', name: 'Querruder', cat: 'Flugsteuerung', ata: '27-10', color: 0x9ccf6a, cast: true, recv: true, anchor: [47.6, 2.1, 28.8],
  text: 'Die äusseren Querruder unterstützen das Rollen nur bei niedriger Geschwindigkeit. Im Reiseflug blockiert die Flugsteuerung sie in Neutralstellung, denn weit aussen am langen, elastischen Flügel würden sie ihn verdrehen und die Wirkung umkehren (Querruderumkehr). Mit ausgefahrenen Klappen hängen sie etwas nach unten.',
  facts: [['Lage', 'aussen, vor dem Winglet'], ['Betrieb', 'nur bei niedriger Fahrt aktiv'], ['Grund', 'Querruderumkehr am elastischen Flügel vermeiden'], ['Ansteuerung', 'Fly-by-Wire (BAE-Flugsteuerrechner)']],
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
  id: 'spoiler', name: 'Störklappen (Spoiler)', short: 'Spoiler', cat: 'Flugsteuerung', ata: '27-60', color: 0xe08bd0, cast: true, recv: true, anchor: [43.5, 1.3, 20],
  text: 'Sieben Störklappen je Flügeloberseite vernichten Auftrieb. Die äusseren helfen beim Rollen, im Flug wirken sie als Luftbremse, nach dem Aufsetzen fahren alle als Bodenspoiler voll aus. Neu bei der 777X: Die Spoiler über den Klappen schwenken mit ausgefahrenen Klappen leicht nach unten (Drooped Spoilers) und formen so den Spalt zur Klappe.',
  facts: [['Anzahl', '7 je Seite'], ['Rollen', 'äussere Spoiler'], ['Luftbremse', 'im Flug bis ca. 45 %'], ['Bodenspoiler', 'alle, bis ca. 60°'], ['Neu', 'Absenkung mit den Klappen (Drooped Spoilers)']],
  parts: ['Spoiler 1 bis 7']
});
const spF1 = s => fFlap(s) + 0.04, spF0 = s => spF1(s) - 1.15 / W.ch(s);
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
  id: 'hoehenleitwerk', name: 'Höhenleitwerk (Trimmflosse)', short: 'Höhenleitwerk', cat: 'Struktur', ata: '55-10', color: 0xc3c8cd, cast: true, recv: true, anchor: [72, 1.9, 8],
  text: 'Die ganze Höhenflosse ist trimmbar (Stabilizer Trim). Sie dreht um ein Lager am Hinterholm, vorn verstellt sie eine Spindel mit Hydraulikmotoren. Wie bei der 777 ist sie aus CFK. Im Normalbetrieb trimmt die Fly-by-Wire-Steuerung selbsttätig auf die gewählte Geschwindigkeit; die Piloten fühlen am Steuerhorn trotzdem eine geschwindigkeitsabhängige Kraft.',
  facts: [['Spannweite', '24,56 m'], ['Pfeilung', 'Vorderkante ca. 38°'], ['Werkstoff', 'CFK'], ['Antrieb', 'Spindel mit 2 Hydraulikmotoren'], ['Trimmung', 'selbsttätig in Normal Mode']],
  parts: ['Höhenflosse', 'Trimmspindel', 'Drehlager am Hinterholm']
});
const THS = pivot(c.g, V(HT_PIV, HT_Y, -1), V(HT_PIV, HT_Y, 1), 1); ANIM.ths.push(THS);
(function () {
  const L = [[0, 2.0, 1, 0.8], [2.0, 11.4, 0.71, 0.8], [11.4, HT_TIP, 1, 0.11]].map(r => foilGeo(HT, stepsBy(r[0], r[1], r[3]), 0, r[2], { nF: 12 }));
  c.add(both(merge(L)), c.m(0xb3b9bf, paint({ rough: 0.46 })), THS.inner, 'Höhenflosse');
})();
c = comp({
  id: 'hoehenruder', name: 'Höhenruder', cat: 'Flugsteuerung', ata: '27-30', color: 0x9ccf6a, cast: true, recv: true, anchor: [75.0, 1.9, 6.4],
  text: 'Zwei Höhenruder steuern das Nicken. Die Piloten der 777X fliegen mit Steuerhörnern, nicht mit Sidesticks; die Eingabe geht aber elektrisch an die Flugsteuerrechner, die daraus eine Nickrate beziehungsweise ein Lastvielfaches befehlen (C*U-Gesetz) und die Ruder über Stellzylinder bewegen.',
  facts: [['Ansteuerung', 'Fly-by-Wire, Steuerhorn'], ['Steuergesetz', 'C*U (Nickrate und Geschwindigkeit)'], ['Stellzylinder', '2 je Ruder, verschiedene Hydrauliksysteme']], parts: ['Höhenruder links', 'Höhenruder rechts', 'Stellzylinder']
});
(function () {
  const g = foilGeo(HT, stepsBy(2.05, 11.35, 0.8), 0.70, 1, { sc: 0.96, nF: 8, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  const T2 = pivot(c.g, V(HT_PIV, HT_Y, -1), V(HT_PIV, HT_Y, 1), 1); ANIM.ths.push(T2);
  SIDES.forEach(side => { const p = pivot(T2.inner, sideV(fv(HT, 2.05, 0.71, 0), side), sideV(fv(HT, 11.35, 0.71, 0), side), side); c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Höhenruder links' : 'Höhenruder rechts'); ANIM.elev.push(p); });
})();
c = comp({
  id: 'seitenleitwerk', name: 'Seitenleitwerk', short: 'Seitenflosse', cat: 'Struktur', ata: '55-30', color: 0x34508f, cast: true, recv: true, anchor: [71, 10.5, 0.4],
  text: 'Die Seitenflosse aus CFK sorgt für Richtungsstabilität und muss beim Ausfall eines der grossen GE9X das Giermoment auffangen. Mit rund 19,5 m Höhe ist die 777-9 so hoch wie ein sechsstöckiges Haus.',
  facts: [['Höhe über Boden', '19,53 m (je nach Beladung 19,3 bis 19,7 m)'], ['Höhe über Rumpf', 'ca. 10,5 m'], ['Pfeilung', 'Vorderkante ca. 44°'], ['Werkstoff', 'CFK'], ['In der Spitze', 'VOR- und Funkantennen']], parts: ['Seitenflosse', 'Rückenflosse', 'Spitze']
});
c.add(merge([[-0.6, 0.5, 1, 0.22], [0.5, 2.5, h => fRud(h) + 0.012, 0.2], [2.5, 10.4, h => fRud(h) + 0.012, 0.5], [10.4, VT.H - 0.6, h => fRud(h) + 0.012, 0.12], [VT.H - 0.6, VT.H, 1, 0.1]].map(r => foilGeo(VT, stepsBy(r[0], r[1], r[3]), 0, r[2], { nF: 16, inv: true, uv: vtUV }))), c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })));
c = comp({
  id: 'seitenruder', name: 'Seitenruder', cat: 'Flugsteuerung', ata: '27-20', color: 0x9ccf6a, cast: true, recv: true, anchor: [74.6, 7, 0.4],
  text: 'Das Seitenruder steuert das Gieren. Die 777 hat als erste Boeing eine Schubasymmetrie-Kompensation (TAC): Fällt ein Triebwerk aus, schlägt die Flugsteuerung das Ruder selbst so weit aus, dass das Flugzeug fast geradeaus fliegt. Ein Gierdämpfer unterdrückt das Taumeln (Dutch Roll), ein Begrenzer verkleinert den Ausschlag bei hoher Fahrt.',
  facts: [['Ansteuerung', 'Fly-by-Wire, Pedale'], ['Besonderheit', 'Schubasymmetrie-Kompensation (TAC)'], ['Stellzylinder', '3 parallel'], ['Begrenzer', 'abhängig von der Fahrt']], parts: ['Ruderblatt', 'Stellzylinder']
});
(function () {
  const g = foilGeo(VT, stepsBy(0.505, VT.H - 0.61, 0.4), fRud, 1, { sc: 0.96, nF: 9, nose: 0.012, inv: true, uv: vtUV });
  const p = pivot(c.g, fv(VT, 0.505, fRud(0.505) + 0.005, 0), fv(VT, VT.H - 0.61, fRud(VT.H - 0.61) + 0.005, 0), 1);
  c.add(g, c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })), p.inner); ANIM.rud.push(p);
})();
