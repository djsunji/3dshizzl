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
  /* V-Stellung am Boden nach den Airbus-Bodenabständen (Aircraft Characteristics A321, 2-3-0): Sharklet-Unterkante rund 4,1 m,
     Sharklet-Spitze rund 6,7 m über dem Boden; das ergibt 5,7° */
  yr: s => -1.32 + 0.0994 * s,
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
/* Sharklet: Station u = 0..1 entlang der hochgebogenen Spannweite; 2,43 m hoch über der Flügeloberseite an der Spitze,
   von der Sehnenebene dort gerechnet 2,55 m (Spitze 6,7 m über dem Boden) */
const SK = (function () {
  const N = 48, cant = PI / 2 - 0.17, pts = [[0, 0]], ph = [0]; let z = 0, y = 0;
  for (let i = 1; i <= N; i++) { const p = cant * sstep(0, 0.46, (i - 0.5) / N); z += Math.cos(p) / N; y += Math.sin(p) / N; pts.push([z, y]); ph.push(cant * sstep(0, 0.46, i / N)); }
  const k = 2.55 / y; return { N, ph, pts: pts.map(q => [q[0] * k, q[1] * k]), span: z * k };
})();
function skAt(u) { const k = clamp(u, 0, 1) * SK.N, i = Math.min(SK.N - 1, Math.floor(k)), f = k - i; return { z: lerp(SK.pts[i][0], SK.pts[i + 1][0], f), y: lerp(SK.pts[i][1], SK.pts[i + 1][1], f), p: lerp(SK.ph[i], SK.ph[i + 1], f) }; }
const SD = {
  le: u => W.le(TIP) + 2.6 * Math.pow(u, 1.2), ch: u => lerp(W.ch(TIP), 0.58, Math.pow(u, 0.8)), tc: u => lerp(0.108, 0.09, u), cam: 0.018, tw: u => W.tw(TIP) * (1 - u),
  pt: (x, h, u) => { const q = skAt(u); return [x, W.yr(TIP) + q.y + Math.cos(q.p) * h, TIP + q.z - Math.sin(q.p) * h]; }
};
/* Höhenleitwerk (trimmbar) und Seitenleitwerk */
/* Höhenleitwerk: Tiefe 3,31 m an der Rumpfseite und 1,24 m an der Spitze (Airbus-Massbild 2-2-0) */
const HT = { le: s => 38.35 + 0.668 * s, ch: s => 3.856 - 0.4203 * s, tc: () => 0.10, cam: 0, pt: (x, h, s) => [x, 0.98 + 0.105 * s + h, s] };
const VT = {
  /* Seitenleitwerk nach der Seitenansicht des Airbus-Massbilds: Tiefe an der Spitze 1,83 m, Ruder rund ein Drittel der Tiefe */
  base: 1.55, H: 6.39, leL: h => 36.57 + 0.822 * h, te: h => 42.307 + 0.218 * h,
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
  id: 'fluegel', name: 'Wing', short: 'Wing', cat: 'Structure', ata: '57', color: 0xc3c8cd, cast: true, recv: true, anchor: [21.2, -0.1, 10.5],
  text: 'The wing is a two-spar aluminium box with 25° sweep and a supercritical aerofoil. The wing box is also the fuel tank. It carries five slats at the front, two flaps and one aileron at the rear and five spoilers on top. The flap track fairings sit under the trailing edge. The A321 is the only family member with double-slotted flaps, because it is much heavier with the same wing.',
  facts: [['Wingspan', '35.80 m with sharklets'], ['Wing area', '122.4 m²'], ['Sweep', '25° (at 25 % chord)'], ['Dihedral', 'approx. 5.7° on the ground'], ['Aspect ratio', 'approx. 10.5']],
  parts: ['Wing box', 'Fixed leading edge', 'Trailing edge', 'Flap track fairings']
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
  c.add(both(merge(L)), c.m(0xffffff, paint({ map: WTEX, rough: 0.46, ccr: 0.12 })), null, 'Wing box and fixed edges');
  c.add(both(merge(CANOE_S.map(s => canoe(s, 0)))), c.m(0xb3b9bf, paint({ rough: 0.46 })), null, 'Flap track fairing, fixed part');
})();

c = comp({
  id: 'sharklet', name: 'Sharklets', cat: 'Structure', ata: '57-30', color: 0xdfe4ea, cast: true, recv: true, anchor: [26.6, 2.2, 17.6],
  text: 'The 2.43 m tall, upturned wing tips weaken the tip vortex and so reduce induced drag. Airbus quotes up to 4 % less fuel burn on long sectors. They are made of CFRP. They are standard on the A320neo family.',
  facts: [['Height', '2.43 m'], ['Saving', 'up to approx. 4 % fuel'], ['Material', 'CFRP'], ['Span with them', '35.80 m instead of 34.10 m']], parts: ['Winglet box', 'Leading edge', 'Junction with the wing']
});
LIVM.shark = c.m(0xf4f5f6, paint({ rough: 0.4 }));
c.add(both(foilGeo(SD, range(0, 1, 26), 0, 1, { nF: 14 })), LIVM.shark);

c = comp({
  id: 'fluegelstruktur', name: 'Wing structure', cat: 'Structure', ata: '57-10', color: 0x8fa3b5, vis: false, anchor: [20.6, -0.6, 8.2],
  text: 'The front and rear spars form the load-carrying wing box together with the machined upper and lower skins. Ribs about 0.6 m apart hold the shape and divide the tank. In the middle of the fuselage the centre wing box joins both halves; it is a tank as well. The main landing gear hangs on the rear spar and an auxiliary spar.',
  facts: [['Spars', '2 (at approx. 15 % and 62 % chord)'], ['Ribs', '27 per side'], ['Centre box', 'below the cabin floor, also the centre tank'], ['Rib 1', 'Fuselage attachment']],
  parts: ['Front spar', 'Rear spar', 'Ribs', 'Centre wing box', 'Gear support beam']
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
  id: 'vorfluegel', name: 'Slats', short: 'Slats', cat: 'Flight controls', ata: '27-80', color: 0xb9c6d2, cast: true, recv: true, anchor: [18.9, -0.4, 4.0],
  text: 'Five slats per side extend forward and down on curved tracks. High-energy air flows through the gap onto the upper surface, so the flow stays attached longer at high angles of attack. The innermost slat sits between fuselage and engine, the four outer ones outboard of the pylon. All hang on a shaft train that a power control unit in the fuselage drives with one green and one blue hydraulic motor.',
  facts: [['Number', '5 per side'], ['Angle', '0° / 18° / 22° / 27°'], ['Drive', 'Power control unit (PCU), hydraulics green and blue'], ['Anti-ice', 'Slats 3 to 5 with bleed air'], ['Protection', 'Wing tip brakes for asymmetry']],
  parts: ['Slats 1 to 5', 'Guide tracks', 'Torque shaft']
});
(function () {
  const m = c.m(0xd3d8dc, { metal: 0.9, rough: 0.3, side: T.FrontSide });
  SLAT_S.forEach((r, i) => {
    const g = foilGeo(W, stepsBy(r[0] + 0.012, r[1] - 0.012, 0.7), 0, 0.125, { sc: 1.02, nF: 10 });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], 0.12, 0), side), sideV(fv(W, r[1], 0.12, 0), side), side);
      c.add(sideGeo(g, side), m, p.inner, 'Slats ' + (i + 1)); ANIM.slats.push(p);
    });
  });
})();

c = comp({
  id: 'klappen', name: 'Flaps', short: 'Flaps', cat: 'Flight controls', ata: '27-50', color: 0xb9c6d2, cast: true, recv: true, anchor: [24.2, -1.0, 9.5],
  text: 'One inner and one outer Fowler flap per side extend rearwards and down on tracks. This increases area and camber for take-off and landing. On the A321 each flap carries a second, smaller flap at its trailing edge: two slots form, which raise lift further. They are driven by torque shafts from a power control unit in the fuselage with one green and one yellow hydraulic motor.',
  facts: [['Number', '2 per side, double-slotted'], ['Angle A321', '0° / 10° / 14° / 21° / 25°'], ['Drive', 'Power control unit (PCU), hydraulics green and yellow'], ['Tracks', '4 per side, 3 with visible fairing'], ['Protection', 'Wing tip brakes for asymmetry']],
  parts: ['Inner flap', 'Outer flap', 'Trailing edge flaps', 'Flap track fairings', 'Torque shaft']
});
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 })), mf = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  FLAP_S.forEach((r, i) => {
    const ss = stepsBy(r[0], r[1], 0.7), nm = i ? 'Outer flap' : 'Inner flap';
    const g = foilGeo(W, ss, fFlap, s => fTab(s) + 0.01, { sc: 0.96, nF: 9, nose: 0.02 }), gt = foilGeo(W, ss, fTab, 1, { sc: 0.96, nF: 6, nose: 0.008 });
    const fair = i ? merge(CANOE_S.map(s => canoe(s, 1))) : null;
    SIDES.forEach(side => {
      const hl = f => [sideV(fv(W, r[0], f(r[0]) + 0.02, 0), side), sideV(fv(W, r[1], f(r[1]) + 0.02, 0), side)];
      const a = hl(fFlap), p = pivot(c.g, a[0], a[1], side);
      c.add(sideGeo(g, side), m, p.inner, nm); if (fair) c.add(sideGeo(fair, side), mf, p.inner, 'Flap track fairing, moving part');
      const b = hl(fTab), pt = pivot(p.inner, b[0], b[1], side);
      c.add(sideGeo(gt, side), m, pt.inner, nm + ', trailing edge flap');
      p.cf = CF((r[0] + r[1]) / 2); ANIM.flaps.push(p); ANIM.tabs.push(pt);
    });
  });
})();

c = comp({
  id: 'querruder', name: 'Aileron', cat: 'Flight controls', ata: '27-10', color: 0x9ccf6a, cast: true, recv: true, anchor: [25.6, 0.25, 14.4],
  text: 'One aileron per side controls roll, helped by spoilers 2 to 5. Each aileron has two electrically signalled hydraulic actuators, one on the green and one on the blue system; one works while the other follows in damped mode. With the flaps extended, both ailerons droop 5° and act as a flap extension.',
  facts: [['Deflection', '±25°'], ['Actuators', '2 per aileron (green, blue)'], ['Control computers', 'ELAC 1 and 2'], ['Droop', '5° with flaps extended'], ['Extra', 'Load alleviation in gusts and manoeuvres']],
  parts: ['Left aileron', 'Right aileron', 'Actuators']
});
(function () {
  const g = foilGeo(W, stepsBy(AIL_S[0], AIL_S[1], 0.7), fAil, 1.0, { sc: 0.97, nF: 9, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  SIDES.forEach(side => {
    const p = pivot(c.g, sideV(fv(W, AIL_S[0], fAil + 0.01, 0), side), sideV(fv(W, AIL_S[1], fAil + 0.01, 0), side), side);
    c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Left aileron' : 'Right aileron'); ANIM.ail.push(p);
  });
})();

c = comp({
  id: 'spoiler', name: 'Spoilers', short: 'Spoiler', cat: 'Flight controls', ata: '27-60', color: 0xe08bd0, cast: true, recv: true, anchor: [23.0, 0.15, 9.3],
  text: 'Five spoilers on each wing upper surface spoil the airflow and dump lift. Spoilers 2 to 5 help with roll, 2 to 4 act as speed brakes in flight, after touchdown all five extend as ground spoilers and press the aircraft onto its wheels. Each spoiler has its own actuator: 1 and 5 green, 2 and 4 yellow, 3 blue. So part of them always survives a hydraulic failure.',
  facts: [['Number', '5 per side'], ['Roll', 'Spoilers 2 to 5, up to 35°'], ['Speed brake', 'Spoilers 2 to 4'], ['Ground spoilers', 'all five, up to 50°'], ['Hydraulics', '1 and 5 green, 2 and 4 yellow, 3 blue'], ['Control computers', 'SEC 1 to 3']],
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
  id: 'hoehenleitwerk', name: 'Horizontal stabilizer (THS)', short: 'Horizontal stabilizer', cat: 'Structure', ata: '55-10', color: 0xc3c8cd, cast: true, recv: true, anchor: [40.4, 1.35, 4.4],
  text: 'The whole horizontal stabilizer is trimmable (Trimmable Horizontal Stabilizer, THS). It pivots about an axis at the rear spar; at the front a screwjack driven by two hydraulic motors (green and yellow) moves it. In normal operation the flight controls trim automatically; as a backup there is a cable-driven trim wheel in the cockpit. The stabilizer is made of CFRP. The A320 family has no trim tank like the larger Airbus types.',
  facts: [['Wingspan', '12.45 m'], ['Trim range', '13.5° nose up, 4° nose down'], ['Drive', 'Screwjack with 2 hydraulic motors (green, yellow)'], ['Backup', 'mechanical trim wheel'], ['Material', 'CFRP']],
  parts: ['Stabilizer', 'Trim screwjack', 'Pivot at the rear spar']
});
const THS = pivot(c.g, V(40.95, 0.98, -1), V(40.95, 0.98, 1), 1); ANIM.ths.push(THS);
(function () {
  const L = [[0, 0.95, 1], [0.95, 6.1, 0.70], [6.1, 6.225, 1]].map(r => foilGeo(HT, stepsBy(r[0], r[1], 0.7), 0, r[2], { nF: 12 }));
  c.add(both(merge(L)), c.m(0xb3b9bf, paint({ rough: 0.46 })), THS.inner, 'Stabilizer');
})();
c = comp({
  id: 'hoehenruder', name: 'Elevators', cat: 'Flight controls', ata: '27-30', color: 0x9ccf6a, cast: true, recv: true, anchor: [42.6, 1.3, 3.6],
  text: 'Two elevators control pitch. Each has two actuators: left blue and green, right yellow and blue. The flight control computers turn the sidestick input into a load factor demand and set the elevators to match; the trimmable stabilizer follows, so the elevators stay neutral on average.',
  facts: [['Deflection', '30° up, 17° down'], ['Actuators', 'left blue and green, right yellow and blue'], ['Control computers', 'ELAC 1 and 2, backup SEC 1 and 2']], parts: ['Left elevator', 'Right elevator', 'Actuators']
});
(function () {
  const g = foilGeo(HT, stepsBy(0.97, 6.08, 0.7), 0.69, 1, { sc: 0.96, nF: 8, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  const T2 = pivot(c.g, V(40.95, 0.98, -1), V(40.95, 0.98, 1), 1); ANIM.ths.push(T2);
  SIDES.forEach(side => { const p = pivot(T2.inner, sideV(fv(HT, 0.97, 0.70, 0), side), sideV(fv(HT, 6.08, 0.70, 0), side), side); c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Left elevator' : 'Right elevator'); ANIM.elev.push(p); });
})();
c = comp({
  id: 'seitenleitwerk', name: 'Vertical tail', short: 'Fin', cat: 'Structure', ata: '55-30', color: NAVYH, cast: true, recv: true, anchor: [39.6, 5.6, 0.3],
  text: 'The fin provides directional stability. It was a CFRP part already on the first A320 and is attached to the rear fuselage with six fittings. The VOR antennas sit in its tip, the HF antenna on its leading edge (if installed).',
  facts: [['Height above ground', '11.76 m'], ['Height above fuselage', 'approx. 5.9 m'], ['Material', 'CFRP'], ['Attachment', '6 fittings (3 pairs)']], parts: ['Fin', 'Leading edge', 'Tip with VOR antenna', 'Dorsal fin']
});
c.add(merge([[-0.4, 0, 1], [0, 6.15, 0.675], [6.15, VT.H, 1]].map(r => foilGeo(VT, stepsBy(r[0], r[1], 0.3), 0, r[2], { nF: 16, inv: true, uv: vtUV }))), c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })));
c = comp({
  id: 'seitenruder', name: 'Rudder', cat: 'Flight controls', ata: '27-20', color: 0x9ccf6a, cast: true, recv: true, anchor: [43.2, 4.4, 0.3],
  text: 'The rudder controls yaw and counters the turning moment after an engine failure. Three actuators (green, blue, yellow) work in parallel. It is controlled mechanically by cables from the pedals; yaw damper and trim act electrically. A limiter reduces the deflection as speed increases, so the tail is not overloaded.',
  facts: [['Deflection', '±25° (at low speed)'], ['Actuators', '3 in parallel (green, blue, yellow)'], ['Control', 'Cables, plus yaw damper and trim'], ['Limiter', 'controlled by the FACs']], parts: ['Rudder surface', 'Actuators', 'Travel limiter', 'Yaw damper']
});
(function () {
  const g = foilGeo(VT, stepsBy(0.02, 6.13, 0.3), 0.665, 1, { sc: 0.96, nF: 9, nose: 0.012, inv: true, uv: vtUV });
  const p = pivot(c.g, fv(VT, 0.02, 0.675, 0), fv(VT, 6.13, 0.675, 0), 1);
  c.add(g, c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })), p.inner); ANIM.rud.push(p);
})();
