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

/* ---------- Flügel (Station s = Abstand von der Rumpfmitte, linke Seite) ---------- */
const SB = 1.98, KINK = 6.3, TIP = 16.6;
const W = {
  le: s => 17.10 + Math.max(0, s - SB) * 0.5095,
  te: s => s <= SB ? 23.17 : s <= KINK ? 23.17 + (s - SB) * 0.0208 : 23.26 + (s - KINK) * 0.29163,
  ch: s => W.te(s) - W.le(s),
  tc: s => s <= SB ? 0.152 : s <= KINK ? lerp(0.152, 0.118, (s - SB) / (KINK - SB)) : lerp(0.118, 0.108, (s - KINK) / 10.75),
  yr: s => -1.30 + 0.0893 * s,                               // 5,1° V-Stellung
  tw: s => s <= SB ? 0.058 : lerp(0.058, -0.012, (s - SB) / (TIP - SB)),   // Einstellwinkel an der Wurzel, Schränkung nach aussen
  cam: 0.018,
  pt: (x, h, s) => [x, W.yr(s) + h, s]
};
const FLAP_S = [[SB + 0.03, 6.27], [6.33, 12.67]], AIL_S = [12.75, 15.85];
const SLAT_S = [[2.3, 5.35], [6.2, 8.7], [8.7, 11.2], [11.2, 13.7], [13.7, 16.2]];
const SPOIL_S = [[2.45, 4.6], [6.62, 8.08], [8.11, 9.57], [9.6, 11.06], [11.09, 12.58]];
const CF = s => s <= KINK ? 1.25 : lerp(1.25, 0.80, (s - KINK) / (12.67 - KINK));   // Klappentiefe in m
const fFlap = s => 1 - CF(s) / W.ch(s), fTab = s => 1 - 0.3 * CF(s) / W.ch(s), fAil = 0.765;
const inSlat = s => SLAT_S.some(r => s > r[0] && s < r[1]);
const inFlap = s => FLAP_S.some(r => s > r[0] && s < r[1]);
/* Sharklet: Station u = 0..1 entlang der hochgebogenen Spannweite, 2,43 m hoch */
const SK = (function () {
  const N = 48, cant = PI / 2 - 0.17, pts = [[0, 0]], ph = [0]; let z = 0, y = 0;
  for (let i = 1; i <= N; i++) { const p = cant * sstep(0, 0.46, (i - 0.5) / N); z += Math.cos(p) / N; y += Math.sin(p) / N; pts.push([z, y]); ph.push(cant * sstep(0, 0.46, i / N)); }
  const k = 2.43 / y; return { N, ph, pts: pts.map(q => [q[0] * k, q[1] * k]), span: z * k };
})();
function skAt(u) { const k = clamp(u, 0, 1) * SK.N, i = Math.min(SK.N - 1, Math.floor(k)), f = k - i; return { z: lerp(SK.pts[i][0], SK.pts[i + 1][0], f), y: lerp(SK.pts[i][1], SK.pts[i + 1][1], f), p: lerp(SK.ph[i], SK.ph[i + 1], f) }; }
const SD = {
  le: u => W.le(TIP) + 2.6 * Math.pow(u, 1.2), ch: u => lerp(W.ch(TIP), 0.58, Math.pow(u, 0.8)), tc: u => lerp(0.108, 0.09, u), cam: 0.018, tw: u => W.tw(TIP) * (1 - u),
  pt: (x, h, u) => { const q = skAt(u); return [x, W.yr(TIP) + q.y + Math.cos(q.p) * h, TIP + q.z - Math.sin(q.p) * h]; }
};
/* Höhenleitwerk (trimmbar) und Seitenleitwerk */
const HT = { le: s => 38.35 + 0.668 * s, ch: s => 3.9 - 0.4578 * s, tc: () => 0.10, cam: 0, pt: (x, h, s) => [x, 0.98 + 0.105 * s + h, s] };
const VT = {
  base: 1.55, H: 6.39, leL: h => 36.57 + 0.822 * h, te: h => 41.904 + 0.2349 * h,
  le: h => VT.leL(h) - 2.2 * Math.pow(1 - clamp((h + 0.4) / 2.2, 0, 1), 2.2),            // kleine Rückenflosse am Fuss
  ch: h => VT.te(h) - VT.le(h), tc: h => 0.10 * (VT.te(h) - VT.leL(h)) / VT.ch(h), cam: 0, pt: (x, t, h) => [x, VT.base + h, t]
};

/* Seitenleitwerk in den Farben der Lackierung, mit dem Ring und dem AR-Monogramm, auf beiden Seiten lesbar.
   Die Textur liegt eben in (x, y) über Flosse und Ruder und ist rechts gespiegelt: VTL = Mitte des Rings und Kantenlänge der Textur in m.
   Was eine Lackierung auf die Flosse malt, muss deshalb zur Ringmitte symmetrisch sein oder nur von der Höhe abhängen. */
const VTL = { xc: 40.42, yc: VT.base + 2.75, span: 8.0 };
const VTEX = (function () {
  const N = LOW ? 1024 : 2048, cvs = document.createElement('canvas'); cvs.width = cvs.height = N;
  const q = cvs.getContext('2d'), k = N / VTL.span, X = x => N / 2 + (x - VTL.xc) * k, Y = y => N / 2 - (y - VTL.yc) * k;
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI;
  function draw(L) {
    const f = L.fin; q.setTransform(1, 0, 0, 1, 0, 0); q.fillStyle = f.base; q.fillRect(0, 0, N, N);
    if (f.paint) f.paint({ q, N, k, X, Y });
    if (f.mono) livMono(q, N / 2, N / 2, 0.9 * k, f.mono);                    // Ring 1,8 m Durchmesser
    t.needsUpdate = true;
  }
  draw(LIVS[LIVI]); LIVP.fin = draw;
  return t;
})();
const vtUV = (s, f, side) => { const x = VT.le(s) + f * VT.ch(s), y = VT.base + s; return [0.5 + side * (x - VTL.xc) / VTL.span, 0.5 + (y - VTL.yc) / VTL.span]; };

/* Flügeloberfläche: Rippen- und Holmlinien, Tankdeckel auf der Unterseite */
const WTEX = (function () {
  const N = LOW ? 512 : 1024, cvs = document.createElement('canvas'); cvs.width = cvs.height = N;
  const x = cvs.getContext('2d'); x.fillStyle = '#b3b9bf'; x.fillRect(0, 0, N, N);
  const U = f => f * N, Vv = (s, up) => (1 - ((up ? 0.5 : 0) + 0.5 * s / 18)) * N;
  x.strokeStyle = 'rgba(70,80,92,.34)'; x.lineWidth = N / 1024 * 1.4;
  [true, false].forEach(up => {
    [0.15, 0.62].forEach(f => { x.beginPath(); x.moveTo(U(f), Vv(0, up)); x.lineTo(U(f), Vv(17, up)); x.stroke(); });
    for (let s = SB; s < 16.5; s += 0.61) { x.beginPath(); x.moveTo(U(0.13), Vv(s, up)); x.lineTo(U(0.64), Vv(s, up)); x.stroke(); }
  });
  x.strokeStyle = 'rgba(60,70,82,.5)'; x.fillStyle = 'rgba(140,148,156,.5)';
  for (let s = SB + 0.3; s < 15.4; s += 0.61) { x.beginPath(); x.ellipse(U(0.38), Vv(s, false), N * 0.035, N * 0.006, 0, 0, TAU); x.fill(); x.stroke(); }
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
const wingUV = (s, f, side) => [f, (side > 0 ? 0.5 : 0) + 0.5 * s / 18];

/* ====================== FLÜGEL ====================== */
c = comp({
  id: 'fluegel', name: 'Tragflügel', short: 'Flügel', cat: 'Struktur', ata: '57', color: 0xc3c8cd, cast: true, recv: true, anchor: [21.2, -0.1, 10.5],
  text: 'Der Flügel ist ein zweiholmiger Kastenträger aus Aluminium mit 25° Pfeilung und superkritischem Profil. Der Flügelkasten ist zugleich Kraftstofftank. Vorn trägt er fünf Vorflügel, hinten zwei Landeklappen und ein Querruder, oben fünf Störklappen. Unter der Hinterkante sitzen die Verkleidungen der Klappenschienen. Die A321 hat als einziges Mitglied der Familie doppelt spaltige Landeklappen, weil sie mit dem gleichen Flügel deutlich schwerer ist.',
  facts: [['Spannweite', '35,80 m mit Sharklets'], ['Flügelfläche', '122,4 m²'], ['Pfeilung', '25° (bei 25 % Flügeltiefe)'], ['V-Stellung', 'ca. 5°'], ['Streckung', 'ca. 10,5']],
  parts: ['Flügelkasten', 'Feste Vorderkante', 'Hinterkante', 'Schienenverkleidungen']
});
/* Verkleidung einer Klappenschiene: vorderer Teil fest am Flügel, hinterer Teil fährt mit der Klappe */
function canoe(s, part) {
  const xa = W.le(s) + 0.50 * W.ch(s), xb = W.te(s) + 0.95, xs = W.le(s) + (fFlap(s) + 0.03) * W.ch(s), secs = [];
  const us = part === 0 ? range(0, (xs - xa) / (xb - xa), 10) : range((xs - xa) / (xb - xa), 1, 12);
  us.forEach(u => {
    const xx = lerp(xa, xb, u), f = Math.min(1, (xx - W.le(s)) / W.ch(s)), sh = Math.pow(Math.sin(PI * Math.pow(clamp(u, 0.001, 0.999), 0.75)), 0.7);
    const yl = foilPt(W, s, f, -1)[1] + (xx > W.te(s) ? -0.02 * (xx - W.te(s)) : 0);
    secs.push({ x: xx, y1: yl + 0.05 * clamp((1 - f) / 0.25, 0, 1), y0: yl - 0.40 * sh - 0.02, w: 0.03 + 0.15 * sh, z: s });
  });
  return loft(secs, 2.3, 14);
}
const CANOE_S = [6.3, 8.9, 11.6];
(function () {
  const L = [], WB = [0, SB, SB + 0.03, 2.3, 5.35, 6.2, 6.27, 6.33, 12.67, 12.75, 15.85, 16.2, TIP];
  for (let i = 0; i < WB.length - 1; i++) {
    const a = WB[i], b = WB[i + 1], m = (a + b) / 2;
    const f1 = i === 0 ? 0.64 : inFlap(m) ? (s => fFlap(s) + 0.05) : (m > AIL_S[0] && m < AIL_S[1]) ? fAil + 0.012 : 1;
    L.push(foilGeo(W, stepsBy(a, b, 0.8), inSlat(m) ? 0.12 : 0, f1, { nF: 16, nose: inSlat(m) ? 0.035 : 0, uv: wingUV }));
  }
  c.add(both(merge(L)), c.m(0xffffff, paint({ map: WTEX, rough: 0.46, ccr: 0.12 })), null, 'Flügelkasten und feste Kanten');
  c.add(both(merge(CANOE_S.map(s => canoe(s, 0)))), c.m(0xb3b9bf, paint({ rough: 0.46 })), null, 'Schienenverkleidung, fester Teil');
})();

c = comp({
  id: 'sharklet', name: 'Sharklets', cat: 'Struktur', ata: '57-30', color: 0xdfe4ea, cast: true, recv: true, anchor: [26.6, 2.2, 17.6],
  text: 'Die 2,43 m hohen, nach oben gebogenen Flügelspitzen schwächen den Randwirbel ab und senken so den induzierten Widerstand. Airbus nennt bis zu 4 % weniger Kraftstoffverbrauch auf langen Strecken. Sie bestehen aus CFK. Bei der A320neo-Familie gehören sie zur Serienausstattung.',
  facts: [['Höhe', '2,43 m'], ['Einsparung', 'bis ca. 4 % Kraftstoff'], ['Werkstoff', 'CFK'], ['Spannweite damit', '35,80 m statt 34,10 m']], parts: ['Winglet-Kasten', 'Vorderkante', 'Übergang zum Flügel']
});
LIVM.shark = c.m(0xf4f5f6, paint({ rough: 0.4 }));
c.add(both(foilGeo(SD, range(0, 1, 26), 0, 1, { nF: 14 })), LIVM.shark);

c = comp({
  id: 'fluegelstruktur', name: 'Flügelstruktur', cat: 'Struktur', ata: '57-10', color: 0x8fa3b5, vis: false, anchor: [20.6, -0.6, 8.2],
  text: 'Vorder- und Hinterholm bilden mit der gefrästen Ober- und Unterschale den tragenden Flügelkasten. Rippen im Abstand von rund 0,6 m halten die Form und unterteilen den Tank. In der Rumpfmitte verbindet der Mittelflügelkasten beide Hälften; auch er ist Tank. Am Hinterholm und einem Hilfsträger hängt das Hauptfahrwerk.',
  facts: [['Holme', '2 (bei ca. 15 % und 62 % der Flügeltiefe)'], ['Rippen', '27 je Seite'], ['Mittelkasten', 'unter dem Kabinenboden, zugleich Mitteltank'], ['Rippe 1', 'Rumpfanschluss']],
  parts: ['Vorderholm', 'Hinterholm', 'Rippen', 'Mittelflügelkasten', 'Fahrwerksträger']
});
(function () {
  const P = [], ss = uniq([0].concat(stepsBy(SB, 16.4, 0.61)));
  [0.15, 0.62].forEach(f => P.push(gridGeo(ss, [0, 1], (s, k) => foilPt(W, s, f, k ? 0.93 : -0.93))));
  ss.forEach(s => { if (s < 0.1) return; P.push(gridGeo(range(0.15, 0.62, 10), [0, 1], (f, k) => foilPt(W, s, f, k ? 0.93 : -0.93))); });
  P.push(rod(fv(W, 2.2, 0.66, 0), fv(W, 4.4, 0.88, 0), 0.07, 8));
  c.add(both(merge(P)), c.m(0x8fa3b5, { metal: 0.5, rough: 0.45 }));
})();

/* ====================== FLUGSTEUERUNG ====================== */
c = comp({
  id: 'vorfluegel', name: 'Vorflügel (Slats)', short: 'Vorflügel', cat: 'Flugsteuerung', ata: '27-80', color: 0xb9c6d2, cast: true, recv: true, anchor: [18.9, -0.4, 4.0],
  text: 'Fünf Vorflügel je Seite fahren auf gebogenen Schienen nach vorn unten aus. Durch den Spalt strömt energiereiche Luft auf die Oberseite, sodass die Strömung bei hohem Anstellwinkel länger anliegt. Der innerste Vorflügel sitzt zwischen Rumpf und Triebwerk, die vier äusseren ausserhalb des Pylons. Alle hängen an einer Wellenkette, die eine Antriebseinheit im Rumpf mit einem grünen und einem blauen Hydraulikmotor dreht.',
  facts: [['Anzahl', '5 je Seite'], ['Winkel', '0° / 18° / 22° / 27°'], ['Antrieb', 'Antriebseinheit (PCU), Hydraulik grün und blau'], ['Enteisung', 'Vorflügel 3 bis 5 mit Zapfluft'], ['Schutz', 'Flügelspitzenbremsen bei Asymmetrie']],
  parts: ['Vorflügel 1 bis 5', 'Führungsschienen', 'Drehwelle']
});
(function () {
  const m = c.m(0xd3d8dc, { metal: 0.9, rough: 0.3, side: T.FrontSide });
  SLAT_S.forEach((r, i) => {
    const g = foilGeo(W, stepsBy(r[0] + 0.012, r[1] - 0.012, 0.7), 0, 0.125, { sc: 1.02, nF: 10 });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], 0.12, 0), side), sideV(fv(W, r[1], 0.12, 0), side), side);
      c.add(sideGeo(g, side), m, p.inner, 'Vorflügel ' + (i + 1)); ANIM.slats.push(p);
    });
  });
})();

c = comp({
  id: 'klappen', name: 'Landeklappen', short: 'Klappen', cat: 'Flugsteuerung', ata: '27-50', color: 0xb9c6d2, cast: true, recv: true, anchor: [24.2, -1.0, 9.5],
  text: 'Je Seite eine innere und eine äussere Fowler-Klappe fahren auf Schienen nach hinten und unten. Das vergrössert Fläche und Wölbung für Start und Landung. Bei der A321 trägt jede Klappe an der Hinterkante eine zweite, kleinere Klappe: Es entstehen zwei Spalte, die den Auftrieb weiter steigern. Angetrieben wird über Drehwellen aus einer Antriebseinheit im Rumpf mit einem grünen und einem gelben Hydraulikmotor.',
  facts: [['Anzahl', '2 je Seite, doppelt spaltig'], ['Winkel A321', '0° / 10° / 14° / 21° / 25°'], ['Antrieb', 'Antriebseinheit (PCU), Hydraulik grün und gelb'], ['Schienen', '4 je Seite, 3 mit sichtbarer Verkleidung'], ['Schutz', 'Flügelspitzenbremsen bei Asymmetrie']],
  parts: ['Innere Klappe', 'Äussere Klappe', 'Hinterkantenklappen', 'Schienenverkleidungen', 'Drehwelle']
});
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 })), mf = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  FLAP_S.forEach((r, i) => {
    const ss = stepsBy(r[0], r[1], 0.7), nm = i ? 'Äussere Landeklappe' : 'Innere Landeklappe';
    const g = foilGeo(W, ss, fFlap, s => fTab(s) + 0.01, { sc: 0.96, nF: 9, nose: 0.02 }), gt = foilGeo(W, ss, fTab, 1, { sc: 0.96, nF: 6, nose: 0.008 });
    const fair = i ? merge(CANOE_S.map(s => canoe(s, 1))) : null;
    SIDES.forEach(side => {
      const hl = f => [sideV(fv(W, r[0], f(r[0]) + 0.02, 0), side), sideV(fv(W, r[1], f(r[1]) + 0.02, 0), side)];
      const a = hl(fFlap), p = pivot(c.g, a[0], a[1], side);
      c.add(sideGeo(g, side), m, p.inner, nm); if (fair) c.add(sideGeo(fair, side), mf, p.inner, 'Schienenverkleidung, beweglicher Teil');
      const b = hl(fTab), pt = pivot(p.inner, b[0], b[1], side);
      c.add(sideGeo(gt, side), m, pt.inner, nm + ', Hinterkantenklappe');
      p.cf = CF((r[0] + r[1]) / 2); ANIM.flaps.push(p); ANIM.tabs.push(pt);
    });
  });
})();

c = comp({
  id: 'querruder', name: 'Querruder', cat: 'Flugsteuerung', ata: '27-10', color: 0x9ccf6a, cast: true, recv: true, anchor: [25.6, 0.25, 14.4],
  text: 'Ein Querruder je Seite steuert das Rollen, unterstützt von den Störklappen 2 bis 5. Jedes Querruder hat zwei elektrisch angesteuerte Hydraulik-Stellzylinder, einen am grünen und einen am blauen System; einer arbeitet, der andere läuft gedämpft mit. Mit ausgefahrenen Klappen hängen beide Querruder 5° nach unten und wirken als Klappenverlängerung.',
  facts: [['Ausschlag', '±25°'], ['Stellzylinder', '2 je Querruder (grün, blau)'], ['Steuerrechner', 'ELAC 1 und 2'], ['Absenkung', '5° bei ausgefahrenen Klappen'], ['Zusatz', 'Lastabminderung bei Böen und Manövern']],
  parts: ['Querruder links', 'Querruder rechts', 'Stellzylinder']
});
(function () {
  const g = foilGeo(W, stepsBy(AIL_S[0], AIL_S[1], 0.7), fAil, 1.0, { sc: 0.97, nF: 9, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  SIDES.forEach(side => {
    const p = pivot(c.g, sideV(fv(W, AIL_S[0], fAil + 0.01, 0), side), sideV(fv(W, AIL_S[1], fAil + 0.01, 0), side), side);
    c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Querruder links' : 'Querruder rechts'); ANIM.ail.push(p);
  });
})();

c = comp({
  id: 'spoiler', name: 'Störklappen (Spoiler)', short: 'Spoiler', cat: 'Flugsteuerung', ata: '27-60', color: 0xe08bd0, cast: true, recv: true, anchor: [23.0, 0.15, 9.3],
  text: 'Fünf Störklappen je Flügeloberseite stören die Strömung und vernichten Auftrieb. Die Klappen 2 bis 5 helfen beim Rollen, 2 bis 4 dienen im Flug als Luftbremse, nach dem Aufsetzen fahren alle fünf als Bodenspoiler aus und drücken das Flugzeug auf die Räder. Jede Klappe hat einen eigenen Stellzylinder: 1 und 5 grün, 2 und 4 gelb, 3 blau. So bleibt bei jedem Hydraulikausfall ein Teil erhalten.',
  facts: [['Anzahl', '5 je Seite'], ['Rollen', 'Spoiler 2 bis 5, bis 35°'], ['Luftbremse', 'Spoiler 2 bis 4'], ['Bodenspoiler', 'alle fünf, bis 50°'], ['Hydraulik', '1 und 5 grün, 2 und 4 gelb, 3 blau'], ['Steuerrechner', 'SEC 1 bis 3']],
  parts: ['Spoiler 1', 'Spoiler 2', 'Spoiler 3', 'Spoiler 4', 'Spoiler 5']
});
const spF1 = s => fFlap(s) + 0.056, spF0 = s => spF1(s) - (s < KINK ? 0.62 / W.ch(s) : 0.165);
(function () {
  const m = c.m(0xbdc3c9, paint({ rough: 0.46 }));
  const loop = []; for (let i = 6; i >= 0; i--) loop.push([i / 6, 0.005]); for (let i = 0; i <= 6; i++) loop.push([i / 6, -0.02]); loop.push(loop[0]);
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
  id: 'hoehenleitwerk', name: 'Höhenleitwerk (Trimmflosse)', short: 'Höhenleitwerk', cat: 'Struktur', ata: '55-10', color: 0xc3c8cd, cast: true, recv: true, anchor: [40.4, 1.35, 4.4],
  text: 'Die ganze Höhenflosse ist trimmbar (Trimmable Horizontal Stabilizer, THS). Sie dreht um eine Achse am Hinterholm; vorn verstellt sie eine Spindel, die zwei Hydraulikmotoren (grün und gelb) antreiben. Im Normalbetrieb trimmt die Flugsteuerung selbsttätig, als Rückfallebene gibt es ein Seilzug-Trimmrad im Cockpit. Die Flosse besteht aus CFK. Einen Trimmtank wie grössere Airbus-Muster hat die A320-Familie nicht.',
  facts: [['Spannweite', '12,45 m'], ['Trimmbereich', '13,5° schwanzlastig, 4° kopflastig'], ['Antrieb', 'Spindel mit 2 Hydraulikmotoren (grün, gelb)'], ['Rückfallebene', 'mechanisches Trimmrad'], ['Werkstoff', 'CFK']],
  parts: ['Höhenflosse', 'Trimmspindel', 'Drehlager am Hinterholm']
});
const THS = pivot(c.g, V(40.95, 0.98, -1), V(40.95, 0.98, 1), 1); ANIM.ths.push(THS);
(function () {
  const L = [[0, 0.95, 1], [0.95, 6.1, 0.70], [6.1, 6.225, 1]].map(r => foilGeo(HT, stepsBy(r[0], r[1], 0.7), 0, r[2], { nF: 12 }));
  c.add(both(merge(L)), c.m(0xb3b9bf, paint({ rough: 0.46 })), THS.inner, 'Höhenflosse');
})();
c = comp({
  id: 'hoehenruder', name: 'Höhenruder', cat: 'Flugsteuerung', ata: '27-30', color: 0x9ccf6a, cast: true, recv: true, anchor: [42.6, 1.3, 3.6],
  text: 'Zwei Höhenruder steuern das Nicken. Jedes hat zwei Stellzylinder: links blau und grün, rechts gelb und blau. Die Flugsteuerung rechnet die Sidestick-Eingabe in ein Lastvielfaches um und stellt die Ruder passend; die Trimmflosse führt nach, sodass die Ruder im Mittel neutral stehen.',
  facts: [['Ausschlag', '30° nach oben, 17° nach unten'], ['Stellzylinder', 'links blau und grün, rechts gelb und blau'], ['Steuerrechner', 'ELAC 1 und 2, ersatzweise SEC 1 und 2']], parts: ['Höhenruder links', 'Höhenruder rechts', 'Stellzylinder']
});
(function () {
  const g = foilGeo(HT, stepsBy(0.97, 6.08, 0.7), 0.69, 1, { sc: 0.96, nF: 8, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  const T2 = pivot(c.g, V(40.95, 0.98, -1), V(40.95, 0.98, 1), 1); ANIM.ths.push(T2);
  SIDES.forEach(side => { const p = pivot(T2.inner, sideV(fv(HT, 0.97, 0.70, 0), side), sideV(fv(HT, 6.08, 0.70, 0), side), side); c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Höhenruder links' : 'Höhenruder rechts'); ANIM.elev.push(p); });
})();
c = comp({
  id: 'seitenleitwerk', name: 'Seitenleitwerk', short: 'Seitenflosse', cat: 'Struktur', ata: '55-30', color: NAVYH, cast: true, recv: true, anchor: [39.6, 5.6, 0.3],
  text: 'Die Seitenflosse sorgt für Richtungsstabilität. Sie war schon bei der ersten A320 ein CFK-Bauteil und ist mit sechs Beschlägen am Heckrumpf angeschlossen. In der Spitze sitzen die VOR-Antennen, an der Vorderkante die HF-Antenne (wenn eingebaut).',
  facts: [['Höhe über Boden', '11,76 m'], ['Höhe über Rumpf', 'ca. 5,9 m'], ['Werkstoff', 'CFK'], ['Anschluss', '6 Beschläge (3 Paare)']], parts: ['Seitenflosse', 'Vorderkante', 'Spitze mit VOR-Antenne', 'Rückenflosse']
});
c.add(merge([[-0.4, 0, 1], [0, 6.15, 0.70], [6.15, VT.H, 1]].map(r => foilGeo(VT, stepsBy(r[0], r[1], 0.3), 0, r[2], { nF: 16, inv: true, uv: vtUV }))), c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })));
c = comp({
  id: 'seitenruder', name: 'Seitenruder', cat: 'Flugsteuerung', ata: '27-20', color: 0x9ccf6a, cast: true, recv: true, anchor: [43.2, 4.4, 0.3],
  text: 'Das Seitenruder steuert das Gieren und gleicht bei einem Triebwerksausfall das Drehmoment aus. Drei Stellzylinder (grün, blau, gelb) arbeiten parallel. Angesteuert wird es mechanisch über Seile von den Pedalen; Gierdämpfer und Trimmung greifen elektrisch ein. Ein Begrenzer verkleinert den Ausschlag mit steigender Geschwindigkeit, damit das Leitwerk nicht überlastet wird.',
  facts: [['Ausschlag', '±25° (bei niedriger Geschwindigkeit)'], ['Stellzylinder', '3 parallel (grün, blau, gelb)'], ['Ansteuerung', 'Seilzüge, dazu Gierdämpfer und Trimmung'], ['Begrenzer', 'von den FAC gesteuert']], parts: ['Ruderblatt', 'Stellzylinder', 'Wegbegrenzer', 'Gierdämpfer']
});
(function () {
  const g = foilGeo(VT, stepsBy(0.02, 6.13, 0.3), 0.69, 1, { sc: 0.96, nF: 9, nose: 0.012, inv: true, uv: vtUV });
  const p = pivot(c.g, fv(VT, 0.02, 0.70, 0), fv(VT, 6.13, 0.70, 0), 1);
  c.add(g, c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })), p.inner); ANIM.rud.push(p);
})();
