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
/* Statikentlader: dünne Stäbe an der Hinterkante, die die Reibungsladung an die Luft abgeben (L = Länge, in Strömungsrichtung nach hinten) */
function wicks(D, ss, L) { return merge(ss.map(s => { const a = fv(D, s, 0.995, 0), b = a.clone(); b.x += L || 0.26; return merge([rod(a, b, 0.007, 5), rod(a.clone().lerp(b, 0.82), b, 0.012, 5)]); })); }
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

/* ---------- Flügel der 787-9 (Station s = Abstand von der Rumpfmitte, linke Seite) ----------
   Grundriss aus der Boeing-Draufsicht 1:500 (Bild 9.2.2) abgegriffen: Spannweite 60,12 m, Vorderkante 34,8° gepfeilt, Hinterkante innen
   fast gerade und nach aussen ohne Knick zunehmend gepfeilt, ab s = 25,7 m die nach hinten gezogene Spitze (Raked Wingtip) bis x 43,4 m.
   Höhe über der Spannweite aus der Vorderansicht (Bild 2.2.2): Flügel am Boden, deutliche V-Stellung. */
const SB = 2.88, KINK = 10.5, RAKE = 25.7, FOLD = 26.7, TIP = 30.06;
const W_LET = pchip([[25.7, 37.786], [26.19, 38.13], [26.71, 38.52], [27.23, 38.93], [27.74, 39.48], [28.26, 40.06], [28.77, 40.74], [29.29, 41.54], [29.81, 42.55], [30.0, 43.05], [30.06, 43.25]]);
const W_TET = pchip([[2.88, 33.80], [4, 33.83], [6, 33.92], [8, 34.0], [9.68, 34.12], [10.71, 34.32], [11.74, 34.58], [12.77, 34.9], [13.81, 35.33], [15.35, 36.0], [16.39, 36.41], [17.42, 36.85], [18.45, 37.27], [19.48, 37.7], [20.52, 38.15], [21.55, 38.6], [22.58, 39.05], [23.61, 39.5], [24.65, 39.95], [25.68, 40.42], [26.71, 40.86], [27.74, 41.38], [28.26, 41.7], [28.77, 42.1], [29.29, 42.62], [29.81, 43.2], [30.06, 43.45]]);
const W_Y = pchip([[0, -1.10], [2.88, -0.95], [7, -0.62], [12, -0.03], [16, 0.52], [20, 1.07], [24, 1.53], [28, 2.07], [30.06, 2.42]]);
const W = {
  le: s => { s = Math.max(s, SB); return s > RAKE ? W_LET(s) : 19.944 + 0.694 * s - 0.8 * Math.pow(1 - clamp((s - SB) / 1.4, 0, 1), 2); },
  te: s => W_TET(Math.max(s, SB)),
  ch: s => W.te(s) - W.le(s),
  tc: s => s <= SB ? 0.15 : s <= KINK ? lerp(0.15, 0.115, (s - SB) / (KINK - SB)) : lerp(0.115, 0.09, (s - KINK) / (TIP - KINK)),
  yr: s => W_Y(s),
  tw: s => s <= SB ? 0.04 : lerp(0.04, -0.03, (s - SB) / (TIP - SB)),
  cam: 0.02,
  pt: (x, h, s) => [x, W.yr(s) + h, s]
};
/* Hinterkanten-Klappen: Innenklappe, Flaperon (hinter dem Triebwerk), Aussenklappe, Querruder */
const FLAP_S = [[SB + 0.05, 9.0], [12.0, 21.6]], FLPR_S = [9.05, 11.95], AIL_S = [21.7, 26.4];
/* Vorflügel: je Seite einer innen und fünf aussen (Boeing-Flughandbuch); zwischen dem inneren Vorflügel und der Gondel schliesst eine Krügerklappe die Lücke */
const SLAT_S = [[3.9, 8.0], [11.4, 14.42], [14.47, 17.46], [17.51, 20.5], [20.55, 23.54], [23.59, 26.6]], KRU_S = [8.08, 9.3];
const SPOIL_S = [[3.5, 5.3], [5.35, 7.15], [7.2, 8.95], [12.3, 14.2], [14.25, 16.15], [16.2, 18.1], [18.15, 20.05]];
const CFK = s => s <= FLAP_S[0][1] + 0.02 ? 0.28 : s < FLPR_S[1] + 0.05 ? 0.26 : s < AIL_S[0] - 0.05 ? 0.25 : 0.23;   // Klappentiefe als Anteil der Profiltiefe
const fFlap = s => 1 - CFK(s);
const inSlat = s => SLAT_S.some(r => s > r[0] && s < r[1]);
const inTE = s => FLAP_S.some(r => s > r[0] && s < r[1]) || (s > FLPR_S[0] && s < FLPR_S[1]) || (s > AIL_S[0] && s < AIL_S[1]);
const XE = 20.80, YE = -2.23, ZE = 9.91;                      // Triebwerk: Einlauflippe 20,80 m hinter der Nase, Achse 9,91 m neben der Mitte (Boeing Bild 2.2.2)
const WTEX = (function () {
  const N = LOW ? 1024 : 2048, cvs = document.createElement('canvas'); cvs.width = cvs.height = N;
  const x = cvs.getContext('2d'); x.fillStyle = '#b5bbc1'; x.fillRect(0, 0, N, N);
  const U = f => f * N, Vv = (s, up) => (1 - ((up ? 0.5 : 0) + 0.5 * s / 31)) * N;
  x.strokeStyle = 'rgba(70,80,92,.30)'; x.lineWidth = N / 1024 * 1.2;
  [true, false].forEach(up => {
    [0.13, 0.66].forEach(f => { x.beginPath(); x.moveTo(U(f), Vv(0, up)); x.lineTo(U(f), Vv(31, up)); x.stroke(); });
    for (let s = SB; s < FOLD; s += 0.66) { x.beginPath(); x.moveTo(U(0.12), Vv(s, up)); x.lineTo(U(0.67), Vv(s, up)); x.stroke(); }
  });
  x.strokeStyle = 'rgba(60,70,82,.5)'; x.fillStyle = 'rgba(140,148,156,.5)';
  for (let s = SB + 0.4; s < 25; s += 1.32) { x.beginPath(); x.ellipse(U(0.4), Vv(s, false), N * 0.03, N * 0.005, 0, 0, TAU); x.fill(); x.stroke(); }
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
const wingUV = (s, f, side) => [f, (side > 0 ? 0.5 : 0) + 0.5 * s / 31];

/* Höhenleitwerk: Spannweite 19,81 m, Vorderkante 40° gepfeilt, Spitzen bei x 62,7 m (Draufsicht 1:500), V-Stellung 5,6° (Vorderansicht).
   Seitenleitwerk: Vorderkante 44° gepfeilt mit Rückenflosse, Oberkante 17,0 m über Grund (Bild 2.3.2). h = Höhe über VT.base. */
const HT = { le: s => 52.8 + 0.85 * s + 0.9 * Math.pow(Math.max(0, s - 9.3) / 0.6, 2.4), te: s => 59.20 + 0.338 * s, ch: s => HT.te(s) - HT.le(s), tc: () => 0.09, cam: 0, pt: (x, h, s) => [x, 0.80 + 0.098 * s + h, s], tw: () => 0 };
const HT_TIP = 9.905, HT_PIV = 57.4, HT_Y = 0.92;
const VT = {
  base: 1.6, H: 9.93, leL: h => 49.79 + 0.974 * h, te: h => 58.055 + 0.39 * h,
  le: h => VT.leL(h) - 5.5 * Math.pow(1 - clamp((h - 0.3) / 2.2, 0, 1), 2) + 0.8 * Math.pow(clamp((h - 9.36) / 0.57, 0, 1), 2.2),
  ch: h => VT.te(h) - VT.le(h), tc: h => 0.085 * (VT.te(h) - VT.leL(h)) / VT.ch(h), cam: 0, pt: (x, t, h) => [x, VT.base + h, t]
};
const fRud = h => (VT.te(h) - 0.31 * (VT.te(h) - VT.leL(h)) - VT.le(h)) / VT.ch(h);   // Drehachse des Seitenruders als Anteil der Profiltiefe
const VTL = { xc: 56.9, yc: VT.base + 4.9, span: 4.6 };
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
  id: 'fluegel', name: 'CFRP wing', short: 'Wing', cat: 'Structure', ata: '57', color: 0xc3c8cd, cast: true, recv: true, anchor: [32, 0.6, 16],
  text: 'The 787 wing is made of carbon-fibre-reinforced plastic (CFRP); Mitsubishi Heavy Industries builds the spars and skins in Nagoya, and they are baked in an autoclave. It is slender and very flexible: in cruise the tips bend clearly upwards, while on the ground you only see the basic dihedral. The raked wingtips replace winglets and lower induced drag. On the upper surface ahead of the flaps are the heater mats of the electric wing anti-ice.',
  facts: [['Wingspan', '60.12 m'], ['Wing area', 'approx. 377 m²'], ['Sweep', 'Leading edge approx. 35°'], ['Aspect ratio', 'approx. 9.6'], ['Material', 'CFRP spars and skins'], ['Anti-ice', 'electric heater mats, no bleed air']],
  parts: ['Wing box', 'Fixed leading edge', 'Trailing edge', 'Flap track fairings']
});
/* Verkleidung einer Klappenschiene: vorderer Teil fest am Flügel, hinterer Teil fährt mit der Klappe */
function canoe(s, part, k) {
  k = k || 1;
  const xa = W.le(s) + (1 - 0.5 * k) * W.ch(s), xb = W.te(s) + 1.5 * k, xs = W.le(s) + (fFlap(s) + 0.03) * W.ch(s), secs = [];
  const us = part === 0 ? range(0, (xs - xa) / (xb - xa), 10) : range((xs - xa) / (xb - xa), 1, 12);
  us.forEach(u => {
    const xx = lerp(xa, xb, u), f = Math.min(1, (xx - W.le(s)) / W.ch(s)), sh = Math.pow(Math.sin(PI * Math.pow(clamp(u, 0.001, 0.999), 0.75)), 0.7);
    const yl = foilPt(W, s, f, -1)[1] + (xx > W.te(s) ? -0.02 * (xx - W.te(s)) : 0);
    secs.push({ x: xx, y1: yl + 0.08 * clamp((1 - f) / 0.25, 0, 1), y0: yl - 0.62 * k * sh - 0.02, w: 0.04 + 0.22 * Math.sqrt(k) * sh, z: s });
  });
  return loft(secs, 2.3, 14);
}
/* Drei Verkleidungen je Seite, Lage aus der Boeing-Draufsicht (Bild 2.2.2): am Knick und zweimal an der Aussenklappe */
const CANOE_S = [8.96, 14.8, 19.2];
/* Dazu kleine Verkleidungen über den Lagern von Flaperon und Aussenklappe (Fotos von unten, 787-9 im Steigflug): [Station, Grösse] */
const CANOE_K = [[11.1, 0.42], [12.55, 0.42], [21.45, 0.36]];
(function () {
  const L = [], WB = uniq([1.0, SB, 3.3, 3.6].concat(...SLAT_S, FLAP_S[0], FLAP_S[1], FLPR_S, AIL_S, [KINK, FOLD]));
  for (let i = 0; i < WB.length - 1; i++) {
    const a = WB[i], b = WB[i + 1], m = (a + b) / 2;
    const f1 = m < SB ? 1 : inTE(m) ? (s => fFlap(s) + 0.035) : 1;
    L.push(foilGeo(W, stepsBy(a, b, 0.9), inSlat(m) ? 0.11 : 0, f1, { nF: 16, nose: inSlat(m) ? 0.03 : 0, uv: wingUV }));
  }
  c.add(both(merge(L)), c.m(0xffffff, paint({ map: WTEX, rough: 0.46, ccr: 0.12 })), null, 'Wing box and fixed edges');
  c.add(both(merge(CANOE_S.map(s => canoe(s, 0)).concat(CANOE_K.map(q => canoe(q[0], 0, q[1]))))), c.m(0xb3b9bf, paint({ rough: 0.46 })), null, 'Flap track fairing, fixed part');
})();

c = comp({
  id: 'klappspitze', name: 'Raked wingtips', short: 'Wing tip', cat: 'Structure', ata: '57-30', color: 0x6ad1ff, cast: true, recv: true, anchor: [41.5, 2.3, 28.6],
  text: 'Instead of winglets the 787 has rearward-swept, highly swept wingtips (raked wingtips). Outboard, the leading edge curves back more and more, and the chord tapers almost to zero. This extends the span and weakens the tip vortices, so it lowers induced drag without a vertical winglet adding bending load and weight. The tips are fixed, not folding; with a span of 60.12 m the 787-9 is an ICAO code E aircraft.',
  facts: [['Form', 'Raked wingtip, no winglet'], ['Start', 'approx. 25.7 m from the fuselage centre line'], ['Wingspan', '60.12 m'], ['Aerodrome code', 'E'], ['In the tip', 'Navigation lights and strobes']],
  parts: ['Left wing tip', 'Right wing tip']
});
(function () {
  const g = foilGeo(W, stepsBy(FOLD, TIP - 0.005, 0.2).concat([TIP]), 0, 1, { nF: 16, uv: wingUV }), m = c.m(NIGHT, paint({ rough: 0.42, ccr: 0.12 }));   // Lackierung «Horizont»: Spitzen nachtblau
  SIDES.forEach(side => c.add(sideGeo(g, side), m, null, side > 0 ? 'Left wing tip' : 'Right wing tip'));
  c.add(both(wicks(W, [27.2, 28.3, 29.3, 29.95])), c.m(0x22262b, { metal: 0.2, rough: 0.6 }), null, 'Static dischargers', { cast: false });
})();

c = comp({
  id: 'fluegelstruktur', name: 'Wing structure', cat: 'Structure', ata: '57-10', color: 0x8fa3b5, vis: false, anchor: [30, -0.3, 12],
  text: 'The CFRP front and rear spars form the load-carrying wing box with the upper and lower skins; it is also the tank. Ribs divide it into sections. In the middle of the fuselage the centre wing box joins both halves. The main landing gear hangs on the rear spar and an auxiliary spar.',
  facts: [['Spars', '2 of CFRP (approx. 13 % and 66 % chord)'], ['Spar length', 'about 27 m per side'], ['Centre box', 'below the cabin floor, also the centre tank'], ['Manufacture', 'Wing by Mitsubishi, centre box by Subaru']],
  parts: ['Front spar', 'Rear spar', 'Ribs', 'Centre wing box', 'Gear support beam']
});
(function () {
  const P = [], ss = uniq([0].concat(stepsBy(SB, 27.5, 0.66)));
  [0.13, 0.66].forEach(f => P.push(gridGeo(ss, [0, 1], (s, k) => foilPt(W, s, f, k ? 0.93 : -0.93))));
  ss.forEach(s => { if (s < 0.1) return; P.push(gridGeo(range(0.13, 0.66, 10), [0, 1], (f, k) => foilPt(W, s, f, k ? 0.93 : -0.93))); });
  c.add(both(merge(P)), c.m(0x5f6e7d, { metal: 0.3, rough: 0.55 }));
})();

/* ====================== FLUGSTEUERUNG ====================== */
c = comp({
  id: 'vorfluegel', name: 'Slats and Krueger flap', short: 'Slats', cat: 'Flight controls', ata: '27-80', color: 0xb9c6d2, cast: true, recv: true, anchor: [30, 0.3, 16],
  text: 'Per side, one inboard and five outboard slats run forward and down on curved tracks. In the take-off position they lie close to the wing nose (sealed); for landing they open a slot through which high-energy air flows onto the upper surface. Between the inboard slat and the engine pylon a Krueger flap folds out of the lower surface and closes the gap. They are driven via a torque shaft by a drive unit in the fuselage.',
  facts: [['Number', '6 slats per side (1 inboard, 5 outboard), plus one Krueger flap'], ['Settings', 'retracted, sealed (take-off), with gap (landing)'], ['Drive', 'central drive unit, torque shaft'], ['Backup', 'electric alternate drive']],
  parts: ['Slats 1 to 6', 'Krueger flap', 'Guide tracks', 'Torque shaft']
});
(function () {
  /* Vorflügel sind wie der Flügel grau lackiert, nicht blank */
  const m = c.m(0xc6ccd2, paint({ rough: 0.4, ccr: 0.14 }));
  /* Krügerklappe: liegt eingefahren bündig in der Unterseite der Flügelnase und klappt um ihre Vorderkante nach vorn unten aus */
  { const f0 = 0.012, f1 = 0.085, g = gridGeo(stepsBy(KRU_S[0], KRU_S[1], 0.4), [0, 1, 2, 3], (s, k) => { const p = foilPt(W, s, [f0, f0, f1, f1][k], -1); p[1] -= [0.004, 0.03, 0.03, 0.004][k]; return p; });
    SIDES.forEach(side => { const p = pivot(c.g, sideV(fv(W, KRU_S[0], f0, -1), side), sideV(fv(W, KRU_S[1], f0, -1), side), side); c.add(sideGeo(g, side), m, p.inner, 'Krueger flap'); ANIM.kru.push(p); }); }
  SLAT_S.forEach((r, i) => {
    const g = foilGeo(W, stepsBy(r[0] + 0.015, r[1] - 0.015, 0.8), 0, 0.115, { sc: 1.02, nF: 10 });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], 0.11, 0), side), sideV(fv(W, r[1], 0.11, 0), side), side);
      c.add(sideGeo(g, side), m, p.inner, 'Slats ' + (i + 1)); ANIM.slats.push(p);
    });
  });
})();

c = comp({
  id: 'klappen', name: 'Flaps', short: 'Flaps', cat: 'Flight controls', ata: '27-50', color: 0xb9c6d2, cast: true, recv: true, anchor: [37, -0.1, 16],
  text: 'Per side, an inboard and an outboard flap move aft and down. The 787 uses single-slotted flaps on simple hinges; together with the spoilers that droop downwards (drooped spoilers) a cleanly shaped slot forms. In cruise the flight controls move the flaps by a few degrees (variable camber) and so adapt the wing camber to the weight.',
  facts: [['Number', '2 per side, single-slotted'], ['Settings', 'UP, 1, 5, 10, 15, 17, 18, 20, 25, 30 (in the model UP, 1, 5, 15, 20, 25, 30)'], ['Take-off', 'usually 5, 15 or 20'], ['Landing', '25 or 30'], ['Special feature', 'Variable camber in cruise']],
  parts: ['Inner flap', 'Outer flap', 'Flap track fairings', 'Torque shaft']
});
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  FLAP_S.forEach((r, i) => {
    const ss = stepsBy(r[0], r[1], 0.8), nm = i ? 'Outer flap' : 'Inner flap';
    const g = foilGeo(W, ss, fFlap, 1, { sc: 0.96, nF: 10, nose: 0.02 });
    const fair = merge(CANOE_S.filter(s => s > r[0] && s < r[1]).map(s => canoe(s, 1)).concat(CANOE_K.filter(q => q[0] > r[0] && q[0] < r[1]).map(q => canoe(q[0], 1, q[1]))));
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], fFlap(r[0]) + 0.02, 0), side), sideV(fv(W, r[1], fFlap(r[1]) + 0.02, 0), side), side);
      c.add(sideGeo(g, side), m, p.inner, nm); c.add(sideGeo(fair, side), m, p.inner, 'Flap track fairing, moving part');
      p.cf = CFK((r[0] + r[1]) / 2) * W.ch((r[0] + r[1]) / 2); ANIM.flaps.push(p);
    });
  });
})();

c = comp({
  id: 'flaperon', name: 'Flaperons', short: 'Flaperon', cat: 'Flight controls', ata: '27-10', color: 0xf2c94c, cast: true, recv: true, anchor: [35.2, -0.2, 10.5],
  text: 'Between the inboard and outboard flap, directly behind the engine, sits a flaperon on each side. It works as an aileron at all speeds and also droops with the flaps. Because it is further inboard than the aileron, it twists the flexible wing less at high speed; that is why, together with the spoilers, it does most of the rolling in cruise.',
  facts: [['Position', 'behind the engine'], ['Functions', 'Roll at all speeds, flap function'], ['Droop', 'with the flaps'], ['Control', 'Fly-by-wire, 2 actuators']],
  parts: ['Left flaperon', 'Right flaperon']
});
(function () {
  const g = foilGeo(W, stepsBy(FLPR_S[0], FLPR_S[1], 0.6), fFlap, 1, { sc: 0.96, nF: 9, nose: 0.015 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  SIDES.forEach(side => {
    const p = pivot(c.g, sideV(fv(W, FLPR_S[0], fFlap(FLPR_S[0]) + 0.015, 0), side), sideV(fv(W, FLPR_S[1], fFlap(FLPR_S[1]) + 0.015, 0), side), side);
    c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Left flaperon' : 'Right flaperon'); ANIM.flaperon.push(p);
    c.add(sideGeo(merge(CANOE_K.filter(q => q[0] > FLPR_S[0] && q[0] < FLPR_S[1]).map(q => canoe(q[0], 1, q[1]))), side), m, p.inner, 'Hinge fairing');
  });
})();

c = comp({
  id: 'querruder', name: 'Aileron', cat: 'Flight controls', ata: '27-10', color: 0x9ccf6a, cast: true, recv: true, anchor: [39.4, 1.6, 24],
  text: 'The outboard ailerons act mainly at low speed. At high speed the flight controls strongly limit their deflection, because far out on the long, flexible wing they would twist it and weaken or reverse their effect (aileron reversal). With the flaps extended they droop slightly (aileron droop).',
  facts: [['Position', 'outboard, ahead of the wing tip'], ['Operation', 'full at low speed, strongly limited in cruise'], ['Reason', 'avoid aileron reversal on the flexible wing'], ['Control', 'Fly-by-Wire']],
  parts: ['Left aileron', 'Right aileron', 'Actuators']
});
(function () {
  const g = foilGeo(W, stepsBy(AIL_S[0], AIL_S[1], 0.6), fFlap, 1.0, { sc: 0.97, nF: 9, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 })), mW = c.m(0x22262b, { metal: 0.2, rough: 0.6 });
  SIDES.forEach(side => {
    const p = pivot(c.g, sideV(fv(W, AIL_S[0], fFlap(AIL_S[0]) + 0.012, 0), side), sideV(fv(W, AIL_S[1], fFlap(AIL_S[1]) + 0.012, 0), side), side);
    c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Left aileron' : 'Right aileron'); ANIM.ail.push(p);
    c.add(sideGeo(wicks(W, [22.4, 23.8, 25.2, 26.2]), side), mW, p.inner, 'Static dischargers', { cast: false });
  });
})();

c = comp({
  id: 'spoiler', name: 'Spoilers', short: 'Spoiler', cat: 'Flight controls', ata: '27-60', color: 0xe08bd0, cast: true, recv: true, anchor: [35.5, 0.8, 15],
  text: 'Seven spoilers on each upper wing surface destroy lift. The outer ones help with roll and act as a speed brake in flight; after touchdown all of them extend fully as ground spoilers. With the flaps extended, the spoilers above the flaps tilt slightly downwards (drooped spoilers) and so shape the slot to the flap. On the 787 one pair of spoilers is moved by electric actuators instead of hydraulics.',
  facts: [['Number', '7 per side'], ['Roll', 'outer spoilers'], ['Speed brake', 'in flight up to approx. 45 %'], ['Ground spoilers', 'all, up to approx. 60°'], ['Special feature', 'Drooped spoilers, one pair electric']],
  parts: ['Spoilers 1 to 7']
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
  id: 'hoehenleitwerk', name: 'Horizontal stabilizer (THS)', short: 'Horizontal stabilizer', cat: 'Structure', ata: '55-10', color: 0xc3c8cd, cast: true, recv: true, anchor: [58.6, 1.5, 6.5],
  text: 'The whole horizontal stabiliser is trimmable (stabiliser trim). It pivots on a bearing at the rear spar; at the front a screwjack, driven by electric motors on the 787, moves it. It is made of CFRP. In normal operation the fly-by-wire system trims automatically to the selected speed; the pilots still feel a speed-dependent force on the control column.',
  facts: [['Wingspan', '19.81 m'], ['Sweep', 'Leading edge approx. 40°'], ['Material', 'CFRP'], ['Drive', 'Screwjack with electric motors'], ['Trim', 'automatic in normal mode']],
  parts: ['Stabilizer', 'Trim screwjack', 'Pivot at the rear spar']
});
const THS = pivot(c.g, V(HT_PIV, HT_Y, -1), V(HT_PIV, HT_Y, 1), 1); ANIM.ths.push(THS);
(function () {
  const L = [[0, 2.0, 1, 0.8], [2.0, 9.3, 0.71, 0.8], [9.3, HT_TIP, 1, 0.1]].map(r => foilGeo(HT, stepsBy(r[0], r[1], r[3]), 0, r[2], { nF: 12 }));
  c.add(both(merge(L)), c.m(0xb3b9bf, paint({ rough: 0.46 })), THS.inner, 'Stabilizer');
})();
c = comp({
  id: 'hoehenruder', name: 'Elevators', cat: 'Flight controls', ata: '27-30', color: 0x9ccf6a, cast: true, recv: true, anchor: [60.6, 1.5, 5.0],
  text: 'Two elevators control pitch. 787 pilots fly with control columns, not sidesticks; but the input goes electrically to the flight control computers, which command a pitch rate or load factor from it (C*U law) and move the elevators via actuators.',
  facts: [['Control', 'Fly-by-wire, control column'], ['Control law', 'C*U (pitch rate and speed)'], ['Actuators', '2 per surface, different hydraulic systems']], parts: ['Left elevator', 'Right elevator', 'Actuators']
});
(function () {
  const g = foilGeo(HT, stepsBy(2.0, 9.3, 0.8), 0.70, 1, { sc: 0.96, nF: 8, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 })), mW = c.m(0x22262b, { metal: 0.2, rough: 0.6 });
  const T2 = pivot(c.g, V(HT_PIV, HT_Y, -1), V(HT_PIV, HT_Y, 1), 1); ANIM.ths.push(T2);
  SIDES.forEach(side => { const p = pivot(T2.inner, sideV(fv(HT, 2.0, 0.71, 0), side), sideV(fv(HT, 9.3, 0.71, 0), side), side); c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Left elevator' : 'Right elevator'); ANIM.elev.push(p); c.add(sideGeo(wicks(HT, [3.4, 5.2, 7.0, 8.6]), side), mW, p.inner, 'Static dischargers', { cast: false }); });
})();
c = comp({
  id: 'seitenleitwerk', name: 'Vertical tail', short: 'Fin', cat: 'Structure', ata: '55-30', color: 0x34508f, cast: true, recv: true, anchor: [57.5, 8.6, 0.4],
  text: 'The CFRP fin provides directional stability and must absorb the yawing moment when an engine fails. The dorsal fin ahead of the root improves behaviour at large sideslip angles. At about 17 m tall, the 787-9 is as high as a five-storey building.',
  facts: [['Height above ground', '17.02 m (16.8 to 17.1 m depending on loading)'], ['Height above fuselage', 'approx. 8.6 m'], ['Sweep', 'Leading edge approx. 44°'], ['Material', 'CFRP'], ['In the tip', 'VOR and radio antennas']], parts: ['Fin', 'Dorsal fin', 'Tip']
});
c.add(merge([[-0.6, 0.5, 1, 0.22], [0.5, 2.5, h => fRud(h) + 0.012, 0.2], [2.5, 8.9, h => fRud(h) + 0.012, 0.5], [8.9, VT.H - 0.6, h => fRud(h) + 0.012, 0.12], [VT.H - 0.6, VT.H, 1, 0.1]].map(r => foilGeo(VT, stepsBy(r[0], r[1], r[3]), 0, r[2], { nF: 16, inv: true, uv: vtUV }))), c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })));
c = comp({
  id: 'seitenruder', name: 'Rudder', cat: 'Flight controls', ata: '27-20', color: 0x9ccf6a, cast: true, recv: true, anchor: [60.2, 6, 0.4],
  text: 'The rudder controls yaw. Like the 777, the 787 has thrust asymmetry compensation (TAC): if an engine fails, the flight controls deflect the rudder themselves far enough that the aircraft flies almost straight. A yaw damper suppresses Dutch roll, and a limiter reduces the deflection at high speed.',
  facts: [['Control', 'Fly-by-wire, pedals'], ['Special feature', 'Thrust asymmetry compensation (TAC)'], ['Actuators', '3 parallel'], ['Limiter', 'depends on speed']], parts: ['Rudder surface', 'Actuators']
});
(function () {
  const g = foilGeo(VT, stepsBy(0.505, VT.H - 0.61, 0.4), fRud, 1, { sc: 0.96, nF: 9, nose: 0.012, inv: true, uv: vtUV });
  const p = pivot(c.g, fv(VT, 0.505, fRud(0.505) + 0.005, 0), fv(VT, VT.H - 0.61, fRud(VT.H - 0.61) + 0.005, 0), 1);
  c.add(g, c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })), p.inner); ANIM.rud.push(p);
  c.add(wicks(VT, [2.2, 4.2, 6.2, 8.2]), c.m(0x22262b, { metal: 0.2, rough: 0.6 }), p.inner, 'Static dischargers', { cast: false });
})();
