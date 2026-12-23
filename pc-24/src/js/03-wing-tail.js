WARP.on = false;                          // Flügel, Leitwerk, Fahrwerk und Triebwerke stehen auf wirklichen Stationen
/* ====================== TRAGFLÄCHEN-PROFILE ====================== */
const NACA = f => 5 * (0.2969 * Math.sqrt(f) - 0.1260 * f - 0.3516 * f * f + 0.2843 * f * f * f - 0.1036 * f * f * f * f);
/* Punkt auf einem Profil: D = Flächendefinition, s = Spannweitenstation, f = Sehnenanteil, side +1 oben, -1 unten, 0 Skelettlinie */
function foilPt(D, s, f, side, sc) {
  f = clamp(f, 0, 1);
  const le = D.le(s), c = D.ch(s), t = D.tc(s), tw = D.tw ? D.tw(s) : 0, cam = D.cam || 0;
  const h = c * (cam * 4 * f * (1 - f) + side * NACA(f) * t * (sc || 1));
  const dx = f * c - 0.25 * c, xq = le + 0.25 * c;
  const p = D.pt(xq + dx * Math.cos(tw) + h * Math.sin(tw), h * Math.cos(tw) - dx * Math.sin(tw), s);
  if (WARP.on) p[0] = XO(p[0]);                                // Anlagen im Bauraster greifen auf den Flügel zu
  return p;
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
    if (o.uv) { const q = loop.map(L => o.uv(s, Math.max(0, fOf(s, L)), L[1])), m = q.reduce((a, b) => [a[0] + b[0] / q.length, a[1] + b[1] / q.length], [0, 0]); g.setAttribute('uv', new T.Float32BufferAttribute([m, ...q].flat(), 2)); }
    parts.push(g);
  });
  return merge(parts);
}

/* ---------- Flügel (Station s = Abstand von der Rumpfmitte, linke Seite) ---------- */
/* PC-24: Spannweite 17,00 m, Flügelfläche 30,91 m², MAC 1,997 m (EASA-Datenblatt A.594). Daraus folgt ein Trapezflügel mit 2,81 m
   Wurzel- und 0,83 m Spitzentiefe; die Vorderkante ist nach den Fotos rund 24° gepfeilt, die Hinterkante rund 12°. SB = Anschluss an die Verkleidung,
   KINK = Trennung der beiden Klappen, TIP = Beginn der Randkappe */
const SB = 1.30, KINK = 3.56, TIP = 8.12;
const W = {
  le: s => 5.62 + 0.4450 * s,
  te: s => 8.427 + 0.2124 * s,
  ch: s => W.te(s) - W.le(s),
  tc: s => s <= SB ? 0.150 : lerp(0.150, 0.120, (s - SB) / (TIP - SB)),
  yr: s => -1.165 + 0.069 * s,                               // rund 4° V-Stellung (aus zwei Fotos)
  tw: s => s <= SB ? 0.035 : lerp(0.035, -0.02, (s - SB) / (TIP - SB)),   // Einstellwinkel an der Wurzel, Schränkung nach aussen
  cam: 0.014,
  pt: (x, h, s) => [x, W.yr(s) + h, s]
};
/* zwei doppelt geschlitzte Fowlerklappen, aussen das Querruder; keine Vorflügel */
const FLAP_S = [[SB + 0.04, 3.54], [3.58, 5.60]], AIL_S = [5.65, 7.78];
/* je Flügel zwei Bodenspoiler innen, dann zwei Multifunktionsspoiler */
const SPOIL_S = [[1.55, 2.42], [2.45, 3.32], [3.66, 4.50], [4.53, 5.37]];
const SPOIL_NM = ['Inboard ground spoiler', 'Outboard ground spoiler', 'Inboard multifunction spoiler', 'Outboard multifunction spoiler'];
const CF = s => lerp(0.56, 0.47, clamp((s - SB) / (5.60 - SB), 0, 1));   // Klappentiefe in m
const fFlap = s => 1 - CF(s) / W.ch(s), fTab = s => 1 - 0.28 * CF(s) / W.ch(s), fFore = s => 1 - 0.84 * CF(s) / W.ch(s), fAil = 0.74;
const inFlap = s => FLAP_S.some(r => s > r[0] && s < r[1]);
/* Randkappe: u = 0 bis 1 an der Spitze; Vorderkante läuft gerundet nach hinten, keine Winglets */
const WL = (function () {
  const N = 60, P = [[TIP, W.yr(TIP), 0]], len = 0.386; let y = W.yr(TIP), z = TIP;
  for (let i = 1; i <= N; i++) { const u = (i - 0.5) / N, a = lerp(3.95, 9, u) * D2R, d = len / N; y += Math.sin(a) * d; z += Math.cos(a) * d; P.push([z, y, a]); }
  return u => { const k = clamp(u, 0, 1) * N, i = Math.min(N - 1, Math.floor(k)), f = k - i, a = P[i], b = P[i + 1]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)]; };
})();
const SD = {
  le: u => W.le(TIP) + 0.12 * u + 0.42 * Math.pow(u, 2.6), ch: u => W.ch(TIP) - 0.09 * u - 0.42 * Math.pow(u, 2.6), tc: u => 0.12 * (1 - 0.55 * u * u), cam: 0.008, tw: u => W.tw(TIP),
  pt: (x, h, u) => { const q = WL(u), a = q[2]; return [x, q[1] + h * Math.cos(a), q[0] - h * Math.sin(a)]; }
};
/* T-Leitwerk: trimmbare Höhenflosse oben auf der gepfeilten Seitenflosse. Höhe über Grund 5,30 m */
const HTY = 2.91, CAPY = 3.20;
const HT = { le: s => 14.42 + 0.318 * s, ch: s => 1.80 - 0.158 * s, tc: () => 0.10, cam: 0, pt: (x, h, s) => [x, HTY + h, s] };     // Spannweite 6,80 m
const HTIP = 3.40, HPIV = 15.55;           // Drehachse am hinteren Holm
const VT = {
  base: 0.40, H: 2.27, leL: h => 11.88 + 0.905 * h, te: h => 15.05 + 0.495 * h,
  le: h => VT.leL(h),
  ch: h => VT.te(h) - VT.le(h), tc: h => 0.095 * (VT.te(h) - VT.leL(h)) / VT.ch(h), cam: 0, pt: (x, t, h) => [x, VT.base + h, t]
};

/* Seitenleitwerk in ATPLReady-Farben: fast schwarzes Dunkelblau, weisser Ring mit AR-Monogramm, auf beiden Seiten lesbar.
   Die Textur liegt eben in (x, y) über Flosse und Ruder; VTL = Mitte des Rings und Kantenlänge der Textur in m */
const VTL = { xc: 14.60, yc: 1.80, span: 1.62 };
const VTEX = (function () {
  const N = LOW ? 512 : 1024, cvs = document.createElement('canvas'); cvs.width = cvs.height = N;
  const q = cvs.getContext('2d'); q.fillStyle = LIV.tail; q.fillRect(0, 0, N, N);
  const cx = N / 2, cy = N / 2, R = N * 0.40;                      // Ring rund 1 m Durchmesser
  q.strokeStyle = '#fff'; q.lineWidth = N * 0.024; q.beginPath(); q.arc(cx, cy, R, 0, TAU); q.stroke();
  /* Monogramm: A mit steilem rechten Schenkel dicht am R; Einheiten = Versalhöhe */
  const h = R * 0.98, ox = cx + 0.02 * h, oy = cy + 0.5 * h, P = (x, y) => [ox + x * h, oy - y * h];
  q.lineWidth = 0.118 * h; q.lineJoin = 'miter'; q.miterLimit = 6; q.lineCap = 'butt';
  const line = pts => { q.beginPath(); pts.forEach((p, i) => { const r = P(p[0], p[1]); if (i) q.lineTo(r[0], r[1]); else q.moveTo(r[0], r[1]); }); q.stroke(); };
  line([[-0.60, 0], [-0.24, 1.0], [-0.11, 0]]);                    // A
  line([[-0.47, 0.34], [-0.15, 0.34]]);                              // Querstrich
  q.beginPath(); { const a = P(0.05, -0.0), b = P(0.05, 1.0), c1 = P(0.30, 1.0), r = 0.255 * h, m = P(0.30, 0.49);
    q.moveTo(a[0], a[1]); q.lineTo(b[0], b[1]); q.lineTo(c1[0], c1[1]); q.arc(m[0], m[1] - r, r, -PI / 2, PI / 2); const d = P(0.05, 0.49); q.lineTo(d[0], d[1]); } q.stroke();
  line([[0.25, 0.49], [0.55, 0]]);                                   // Bein des R
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
const vtUV = (s, f, side) => { const x = VT.le(s) + f * VT.ch(s), y = VT.base + s; return [0.5 + side * (x - VTL.xc) / VTL.span, 0.5 + (y - VTL.yc) / VTL.span]; };

/* Flügeloberfläche: Rippen- und Holmlinien, Tankdeckel auf der Unterseite */
const WTEX = (function () {
  const N = LOW ? 512 : 1024, cvs = document.createElement('canvas'); cvs.width = cvs.height = N;
  const x = cvs.getContext('2d'); x.fillStyle = '#b3b9bf'; x.fillRect(0, 0, N, N);
  const U = f => f * N, Vv = (s, up) => (1 - ((up ? 0.5 : 0) + 0.5 * s / 9)) * N;
  x.strokeStyle = 'rgba(70,80,92,.13)'; x.lineWidth = N / 1024 * 1.2;
  [true, false].forEach(up => {
    [0.15, 0.62].forEach(f => { x.beginPath(); x.moveTo(U(f), Vv(0, up)); x.lineTo(U(f), Vv(8.1, up)); x.stroke(); });
    for (let s = SB; s < 8.1; s += 0.62) { x.beginPath(); x.moveTo(U(0.13), Vv(s, up)); x.lineTo(U(0.64), Vv(s, up)); x.stroke(); }
  });
  x.strokeStyle = 'rgba(60,70,82,.5)'; x.fillStyle = 'rgba(140,148,156,.5)';
  for (let s = SB + 0.3; s < 7.0; s += 0.62) { x.beginPath(); x.ellipse(U(0.38), Vv(s, false), N * 0.035, N * 0.006, 0, 0, TAU); x.fill(); x.stroke(); }
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
const wingUV = (s, f, side) => [f, (side > 0 ? 0.5 : 0) + 0.5 * s / 9];

/* ====================== FLÜGEL ====================== */
c = comp({
  id: 'fluegel', name: 'Wing', short: 'Wing', cat: 'Structure', ata: '57', color: 0xc3c8cd, cast: true, recv: true, anchor: [8.8, -0.45, 5.2],
  text: 'The wing is made for two opposite jobs: 440 knots in cruise and landings on short, even unpaved runways. It has little sweep and a wing area of 30.91 m², only 275 kg/m² wing loading, so the stall speed stays low. The upper and lower skins are milled from solid aluminium and form the two wing tanks. There are no slats, fences or vortex generators: the large flaps alone deliver the extra lift. The wing sits low and passes below the cabin; the engines stand above it, so the wing shields their intakes from stones and spray.',
  facts: [['Wingspan', '17.00 m'], ['Wing area', '30.91 m²'], ['Aspect ratio', 'approx. 9.3'], ['MAC', '2.00 m'], ['Leading-edge sweep', 'approx. 24° (from photos)'], ['Wing loading', '275 kg/m² at MTOM']],
  parts: ['Wing box', 'Trailing edge', 'Flap track fairings']
});
/* Verkleidung einer Klappenschiene: vorderer Teil fest am Flügel, hinterer Teil fährt mit der Klappe */
const CANOE = [[1.95, 9.27], [3.45, 9.44], [5.20, 9.72]];     // Station und hinteres Ende der drei grossen Verkleidungen, aus zwei Fotos
function canoe(s, part) {
  const xb = CANOE.find(q => q[0] === s)[1], xa = W.le(s) + 0.50 * W.ch(s), xs = W.le(s) + (fFlap(s) + 0.03) * W.ch(s), secs = [];
  const us = part === 0 ? range(0, (xs - xa) / (xb - xa), 12) : range((xs - xa) / (xb - xa), 1, 16);
  us.forEach(u => {
    const xx = lerp(xa, xb, u), f = Math.min(1, (xx - W.le(s)) / W.ch(s)), sh = Math.pow(Math.sin(PI * Math.pow(clamp(u, 0.001, 0.999), 0.80)), 0.62);
    const yl = foilPt(W, s, f, -1)[1] - 0.10 * Math.max(0, xx - W.te(s));
    secs.push({ x: xx, y1: yl + 0.05 * clamp((1 - f) / 0.25, 0, 1) + 0.004, y0: yl - 0.205 * sh - 0.006, w: 0.010 + 0.072 * sh, z: s });
  });
  return loft(secs, 2.2, 18);
}
const CANOE_S = CANOE.map(q => q[0]);
(function () {
  const L = [], WB = uniq([0, SB, SB + 0.04, FLAP_S[0][1], FLAP_S[1][0], FLAP_S[1][1], AIL_S[0], AIL_S[1], TIP]);
  for (let i = 0; i < WB.length - 1; i++) {
    const a = WB[i], b = WB[i + 1], m = (a + b) / 2;
    const f1 = i === 0 ? 0.74 : inFlap(m) ? (s => fFlap(s) + 0.05) : (m > AIL_S[0] && m < AIL_S[1]) ? fAil + 0.012 : 1;
    L.push(foilGeo(W, stepsBy(a, b, 0.5), 0, f1, { nF: 18, uv: wingUV }));
  }
  c.add(both(merge(L)), c.m(0xffffff, paint({ map: WTEX, rough: 0.46, ccr: 0.12 })), null, 'Wing box and fixed edges');
  c.add(both(merge(CANOE_S.map(s => canoe(s, 0)))), c.m(0xb3b9bf, paint({ rough: 0.46 })), null, 'Flap track fairing, fixed part');
})();

c = comp({
  id: 'fluegelspitze', name: 'Wingtips', cat: 'Structure', ata: '57-30', color: 0xdfe4ea, cast: true, recv: true, anchor: [9.9, 0.05, 8.35],
  text: 'The PC-24 has no winglets. The slender wing with an aspect ratio of about 9.3 keeps the induced drag low by itself, and the rounded tip sweeps back into a thin edge. The navigation lights (red left, green right) and the strobe lights sit in the leading edge of the tip, the static dischargers on the trailing edge.',
  facts: [['Winglets', 'none'], ['Navigation light', 'red left, green right'], ['Static dischargers', '4 per wing']], parts: ['Wingtip', 'Navigation light', 'Static dischargers']
});
c.add(both(foilGeo(SD, range(0, 1, 16), 0, 1, { nF: 14 })), c.m(0xf2f4f6, paint({ rough: 0.4 })), null, 'Wingtip');
SIDES.forEach(side => c.add(sph(0.022, SD.le(0.35) + 0.05, WL(0.35)[1] + 0.012, WL(0.35)[0] * side, 2.6, 1.0, 1.6, 14, 8), c.m(side > 0 ? 0xff3b30 : 0x38e070, { glow: side > 0 ? 0xff2a20 : 0x20d060, gi: 0.9, metal: 0, rough: 0.2 }), null, side > 0 ? 'Red navigation light' : 'Green navigation light', { cast: false }));
c.add(both(merge([].concat([6.9, 7.45, 7.95].map(s => { const p = fv(W, s, 1, 0); return rod(p, p.clone().add(V(0.10, 0, 0)), 0.003, 5); }), [0.6].map(u => { const p = foilPt(SD, u, 1, 0), q = V(p[0], p[1], p[2]); return rod(q, q.clone().add(V(0.10, 0, 0)), 0.003, 5); })))), c.m(0x2a2e33, { metal: 0.3, rough: 0.6 }), null, 'Static dischargers', { cast: false });

c = comp({
  id: 'fluegelstruktur', name: 'Wing structure', cat: 'Structure', ata: '57-10', color: 0x8fa3b5, vis: false, anchor: [8.3, -0.7, 4.6],
  text: 'The front and rear spars together with the upper and lower skins form the load-carrying wing box, which runs through below the cabin from tip to tip. The skins are milled from solid plates with their stiffeners in one piece. Ribs hold the shape and divide the tank into cells. The main landing gear is attached behind the rear spar.',
  facts: [['Spars', '2 (at approx. 15 % and 62 % chord, estimated)'], ['Skins', 'milled from solid aluminium'], ['Tank', 'the wing box itself, one tank per side']],
  parts: ['Front spar', 'Rear spar', 'Ribs', 'Gear support beam']
});
(function () {
  const P = [], ss = uniq([0].concat(stepsBy(SB, 8.0, 0.42)));
  [0.15, 0.62].forEach(f => P.push(gridGeo(ss, [0, 1], (s, k) => foilPt(W, s, f, k ? 0.93 : -0.93))));
  ss.forEach(s => { if (s < 0.1) return; P.push(gridGeo(range(0.15, 0.62, 10), [0, 1], (f, k) => foilPt(W, s, f, k ? 0.93 : -0.93))); });
  P.push(rod(fv(W, 1.32, 0.72, 0), fv(W, 2.1, 0.68, 0), 0.035, 8));
  c.add(both(merge(P)), c.m(0x8fa3b5, { metal: 0.5, rough: 0.45 }));
})();

/* ====================== FLUGSTEUERUNG ====================== */
c = comp({
  id: 'vorderkante', name: 'Wing leading edge', short: 'Leading edge', cat: 'Structure', ata: '57-40', color: 0xd3d8dc, cast: true, recv: true, label: false, anchor: [7.45, -0.75, 4.0],
  text: 'The polished leading edge is bare metal, because warm bleed air flows behind it: it is the only part of the wing that is heated against ice, and paint would not last. It is a fixed, hard leading edge without slats. That makes the wing simple and light, but it also means that even a little frost or ice on it raises the stall speed.',
  facts: [['Slats', 'none'], ['Anti-ice', 'bleed air from the engines'], ['Surface', 'polished metal']], parts: ['Leading edge skin']
});
c.add(both(foilGeo(W, stepsBy(SB + 0.02, TIP, 0.4), 0, 0.075, { sc: 1.008, nF: 10, caps: false })), c.m(0xdde1e5, { metal: 0.95, rough: 0.2, side: T.FrontSide }), null, 'Leading edge skin');

c = comp({
  id: 'klappen', name: 'Flaps', short: 'Flaps', cat: 'Flight controls', ata: '27-50', color: 0xb9c6d2, cast: true, recv: true, anchor: [8.95, -0.85, 3.0],
  text: 'An inboard and an outboard double-slotted Fowler flap per wing are the key to the short runways. They first run aft, which makes the wing larger, and then turn down, which adds camber and drag. The slots let fresh air through from below and keep the flow attached. The drive is electric: one power unit turns the shafts to all flaps, and a separate emergency supply can still move them. If the two sides disagree, the system stops so that no asymmetry can build up.',
  facts: [['Number', '2 per wing, double-slotted Fowler flaps'], ['Positions', '0, 8, 15, 33'], ['Take-off', '8 or 15'], ['Landing', '33'], ['V_FE', '200 kt (8 and 15), 175 kt (33)'], ['Drive', 'electric, with emergency power']],
  parts: ['Inboard flap', 'Outboard flap', 'Flap vanes', 'Flap track fairings', 'Drive shaft']
});
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 })), mf = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  FLAP_S.forEach((r, i) => {
    const ss = stepsBy(r[0], r[1], 0.7), nm = i ? 'Outboard flap' : 'Inboard flap';
    const g = merge([foilGeo(W, ss, fFlap, s => fFore(s) - 0.004, { sc: 0.96, nF: 7, nose: 0.02 }), foilGeo(W, ss, s => fFore(s) + 0.012, s => fTab(s) + 0.01, { sc: 0.94, nF: 8, nose: 0.012 })]), gt = foilGeo(W, ss, fTab, 1, { sc: 0.96, nF: 6, nose: 0.008 });
    const cs = CANOE_S.filter(q => q > r[0] && q < r[1]), fair = cs.length ? merge(cs.map(q => canoe(q, 1))) : null;
    SIDES.forEach(side => {
      const hl = f => [sideV(fv(W, r[0], f(r[0]) + 0.02, 0), side), sideV(fv(W, r[1], f(r[1]) + 0.02, 0), side)];
      const a = hl(fFlap), p = pivot(c.g, a[0], a[1], side);
      c.add(sideGeo(g, side), m, p.inner, nm); if (fair) c.add(sideGeo(fair, side), mf, p.inner, 'Flap track fairing, moving part');
      const b = hl(fTab), pt = pivot(p.inner, b[0], b[1], side);
      c.add(sideGeo(gt, side), m, pt.inner, nm + ', trailing edge');
      p.cf = CF((r[0] + r[1]) / 2); ANIM.flaps.push(p); ANIM.tabs.push(pt);
    });
  });
})();

c = comp({
  id: 'querruder', name: 'Ailerons', cat: 'Flight controls', ata: '27-10', color: 0x9ccf6a, cast: true, recv: true, anchor: [9.6, -0.2, 6.7],
  text: 'The ailerons are moved by hand: cables and rods run from the control wheel to the surface, without any hydraulics. Balance tabs at the trailing edge move the opposite way and take over part of the hinge moment, so the pilot feels a natural but light force. The left tab can also be set electrically and is the roll trim. When the wheel is turned further than about 27° with the flaps out, the multifunction spoilers help on the down-going wing.',
  facts: [['Drive', 'manual: cables and rods'], ['Travel', '25° up, 15° down'], ['Balance tabs', '1 per aileron, the left one is also the trim'], ['Help in roll', 'multifunction spoilers at low speed']],
  parts: ['Left aileron', 'Right aileron', 'Balance tabs']
});
(function () {
  const TB = [5.85, 6.75], fT = 0.93;
  const g = merge([[AIL_S[0], TB[0], 1], [TB[0], TB[1], fT - 0.004], [TB[1], AIL_S[1], 1]].map(r => foilGeo(W, stepsBy(r[0], r[1], 0.4), fAil, r[2], { sc: 0.97, nF: 9, nose: 0.012 })));
  const gt = foilGeo(W, stepsBy(TB[0] + 0.01, TB[1] - 0.01, 0.4), fT, 1, { sc: 0.96, nF: 5, nose: 0.004 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 })), mt = c.m(0xc6ccd2, paint({ rough: 0.46 }));
  SIDES.forEach(side => {
    const p = pivot(c.g, sideV(fv(W, AIL_S[0], fAil + 0.01, 0), side), sideV(fv(W, AIL_S[1], fAil + 0.01, 0), side), side);
    c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Left aileron' : 'Right aileron'); ANIM.ail.push(p);
    const q = pivot(p.inner, sideV(fv(W, TB[0], fT, 0), side), sideV(fv(W, TB[1], fT, 0), side), side);
    c.add(sideGeo(gt, side), mt, q.inner, side > 0 ? 'Balance and trim tab, left aileron' : 'Balance tab, right aileron'); ANIM.ailTab.push(q);
  });
})();

c = comp({
  id: 'spoiler', name: 'Spoilers', short: 'Spoiler', cat: 'Flight controls', ata: '27-60', color: 0xe08bd0, cast: true, recv: true, anchor: [8.55, -0.65, 3.6],
  text: 'Four panels per wing in the model: two multifunction spoilers outboard and two ground spoilers inboard. The multifunction spoilers do three jobs. They help the ailerons at low speed, they act as airbrake in flight (half or full with the lever), and above Mach 0.75 they extend on their own to keep the aircraft from overspeeding. After touchdown all panels spring open: weight on wheels, thrust levers at idle and turning wheels are enough. This lift dump puts the weight on the wheels, which matters because there is no reverse thrust.',
  facts: [['Multifunction', 'roll assist, airbrake, lift dump'], ['Airbrake', '20° half, 35° full'], ['Ground spoilers', '50°, only on the ground'], ['Automatic', 'lift dump after touchdown, airbrake above M 0.75'], ['Panel count', 'per wing as in press reports, positions estimated']],
  parts: SPOIL_NM.slice()
});
const spF1 = s => fFlap(s) + 0.045, spF0 = s => spF1(s) - (s < KINK ? 0.30 / W.ch(s) : 0.26 / W.ch(s));
(function () {
  const m = c.m(0xbdc3c9, paint({ rough: 0.46 }));
  const loop = []; for (let i = 6; i >= 0; i--) loop.push([i / 6, 0.005]); for (let i = 0; i <= 6; i++) loop.push([i / 6, -0.02]); loop.push(loop[0]);
  SPOIL_S.forEach((r, i) => {
    const g = gridGeo(stepsBy(r[0], r[1], 0.5), loop.map((_, k) => k), (s, k) => { const p = foilPt(W, s, lerp(spF0(s), spF1(s), loop[k][0]), 1); p[1] += loop[k][1]; return p; }, { flip: true });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], spF0(r[0]), 1), side), sideV(fv(W, r[1], spF0(r[1]), 1), side), side);
      c.add(sideGeo(g, side), m, p.inner, SPOIL_NM[i] + (side > 0 ? ' left' : ' right')); p.n = i + 1; ANIM.spoil.push(p);
    });
  });
})();

/* ====================== T-LEITWERK ====================== */
c = comp({
  id: 'hoehenleitwerk', name: 'Horizontal stabilizer', short: 'Horizontal stabilizer', cat: 'Structure', ata: '55-10', color: 0xc3c8cd, cast: true, recv: true, anchor: [15.5, 3.1, 1.9],
  text: 'The stabiliser sits on top of the fin, clear of the engine jets. The whole surface tilts for pitch trim, moved by an electric actuator in the fin. Black rubber boots on the leading edge are the ice protection: they inflate in short pulses and break the ice off. The weak point of every T-tail is the deep stall: at a very large angle of attack the turbulent wake of the wing covers the elevators. That is why the PC-24 has a stick shaker and a stick pusher.',
  facts: [['Span', '6.80 m'], ['Trim range', '+10° to −5°'], ['Drive', 'electric trim actuator'], ['Ice protection', 'pneumatic boots'], ['Design', 'T-tail'], ['Protection', 'stick shaker and stick pusher']],
  parts: ['Stabilizer', 'De-icing boots', 'Trim actuator', 'Tip fences']
});
const THS = pivot(c.g, V(HPIV, HTY, -1), V(HPIV, HTY, 1), 1); ANIM.ths.push(THS);
(function () {
  const L = [[0, 0.16, 1], [0.16, 3.12, 0.72], [3.12, HTIP, 1]].map(r => foilGeo(HT, stepsBy(r[0], r[1], 0.4), 0, r[2], { nF: 12 }));
  c.add(both(merge(L)), c.m(0xb3b9bf, paint({ rough: 0.46 })), THS.inner, 'Stabilizer');
  c.add(both(foilGeo(HT, stepsBy(0.20, HTIP - 0.03, 0.4), 0, 0.065, { nF: 12, sc: 1.05, nose: 0, caps: false })), c.m(0xaeb4ba, { metal: 0.35, rough: 0.38, side: T.FrontSide }), THS.inner, 'De-icing boots', { cast: false });
  /* Randkappe: kleine, nach hinten gezogene Sichel auf der Spitze */
  c.add(both(gridGeo(range(0, 1, 14), range(0, TAU, 12), (u, a) => { const x = lerp(HT.le(HTIP) + 0.20, HT.le(HTIP) + HT.ch(HTIP) + 0.02, u), w = 0.016 * Math.sqrt(Math.max(0, Math.sin(PI * Math.pow(u, 0.6)))) + 0.001, h = 0.060 * Math.pow(Math.sin(PI * Math.pow(clamp(u, 0, 1), 0.55)), 0.8) + 0.001; return [x, HTY + 0.025 + h * Math.sin(a) * 0.9 + 0.018 * (1 - u), HTIP - 0.004 + w * Math.cos(a)]; })), c.m(0x24272b, { metal: 0.05, rough: 0.55, side: T.DoubleSide }), THS.inner, 'Tip fence', { cast: false });
  /* Trimmspindel vorn in der Flosse */
  c.add(merge([rod([14.80, 2.25, 0], [14.76, HTY - 0.02, 0], 0.02, 12), rbox(0.18, 0.18, 0.10, 0.02, 14.81, 2.22, 0)]), c.m(0xc3c9cf, { metal: 0.8, rough: 0.3 }), null, 'Electric trim actuator', { cast: false });
  c.add(both(merge([2.6, 3.2].map(s => { const p = fv(HT, s, 1, 0); return rod(p, p.clone().add(V(0.10, 0, 0)), 0.003, 5); }))), c.m(0x2a2e33, { metal: 0.3, rough: 0.6 }), THS.inner, 'Static dischargers', { cast: false });
})();
c = comp({
  id: 'hoehenruder', name: 'Elevators', cat: 'Flight controls', ata: '27-30', color: 0x9ccf6a, cast: true, recv: true, anchor: [16.4, 3.05, 1.6],
  text: 'Two elevators control pitch, moved by hand through cables and rods that run up inside the fin. Because the pilot feels the real air loads, an electric device called pitch trim compensation adds force on the column at high Mach numbers, where the nose would otherwise tend to drop. The stick pusher acts on the same linkage: near the stall it pushes the column forward.',
  facts: [['Drive', 'manual: cables and rods'], ['Travel', '25° up, 15° down'], ['Trim', 'the whole stabiliser moves'], ['High speed', 'pitch trim compensation'], ['Stall protection', 'the stick pusher moves the column forward']], parts: ['Left elevator', 'Right elevator']
});
(function () {
  const g = foilGeo(HT, stepsBy(0.18, 3.10, 0.4), 0.71, 1, { sc: 0.96, nF: 8, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  const T2 = pivot(c.g, V(HPIV, HTY, -1), V(HPIV, HTY, 1), 1); ANIM.ths.push(T2);
  SIDES.forEach(side => { const p = pivot(T2.inner, sideV(fv(HT, 0.18, 0.72, 0), side), sideV(fv(HT, 3.10, 0.72, 0), side), side); c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Left elevator' : 'Right elevator'); ANIM.elev.push(p); });
})();
c = comp({
  id: 'seitenleitwerk', name: 'Vertical tail', short: 'Fin', cat: 'Structure', ata: '55-30', color: NAVYH, cast: true, recv: true, anchor: [13.6, 1.9, 0.12],
  text: 'The fin is broad and strong: it carries the whole horizontal tail, so bending and torsion are higher than on a conventional tail. In return the stabiliser on top acts like an end plate and makes the fin more effective. A long dorsal spine runs forward along the back; the opening at its front end feeds cooling air to the equipment bay. A small ventral fin under the tail keeps the aircraft directionally stable at large angles of attack, where the wing shadows the main fin.',
  facts: [['Height above ground', '5.30 m'], ['Load', 'carries the horizontal tail'], ['Dorsal spine', 'with cooling air inlet'], ['Ventral fin', 'under the tail cone'], ['Ice protection', 'none on the fin']], parts: ['Fin', 'Dorsal spine with air inlet', 'Ventral fin', 'Fin cap']
});
/* Flossenwurzel und Rückenflosse enden knapp unter der Rumpfhaut */
const SPN = [12.20, 12.42];               // blaues Band auf dem Rückenkiel
const vtClip = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), yl = yOfZ(clamp(x, 0.2, FLEN - 0.05), Math.abs(p.getZ(i)), true) - 0.05; if (y < yl) p.setY(i, yl); } g.computeVertexNormals(); return g; };
(function () {
  const mV = c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 }));
  c.add(vtClip(merge([[0, 0.30, 1], [0.30, 2.16, 0.74], [2.16, VT.H, 1]].map(r => foilGeo(VT, stepsBy(r[0], r[1], 0.2), 0, r[2], { nF: 16, inv: true, uv: vtUV })))), mV, null, 'Fin');
  /* Flossenkopf: Die Seitenflosse läuft über die Höhenflosse hinaus und endet in einer flachen Haube mit runder Vorderkante. Hinten ragt
     sie über das Seitenruder hinaus und ist stumpf abgeschnitten. Höchster Punkt am Boden 5,30 m (CAPY + Neigung) */
  const Y0 = VT.base + VT.H - 0.02, leC = pchip([[0, VT.leL(VT.H - 0.02)], [0.30, 13.97], [0.55, 14.10], [0.75, 14.24], [0.90, 14.42], [1, 14.78]]);
  const teC = v => lerp(VT.te(VT.H), 16.80 + 0.12 * v, sstep(0.10, 0.46, v)), topC = x => CAPY - 0.042 * Math.max(0, x - 14.78);
  const cp = (u, v, s) => { const vv = Math.min(v, 1), a = leC(vv), b = teC(vv), x = lerp(a, b, u), y = lerp(Y0, topC(x), vv), t = Math.max(0.055 * NACA(u) * 2.3, 0.010 * sstep(0, 0.02, u)); return [x, y, s * t * Math.sqrt(Math.max(0, 1 - Math.pow(vv, 7)))]; };
  const us = range(0, 1, 34).map(q => 0.5 * (1 - Math.cos(PI * q))), vs = uniq(range(0, 0.9, 18).concat([0.94, 0.97, 0.985, 0.995, 1])), H = SIDES.map(s => gridGeo(us, vs, (u, v) => cp(u, v, s), { flip: s < 0 }));
  H.push(gridGeo([-1, 1], vs, (s, v) => cp(1, v, s), { flip: false }));
  c.add(merge(H), c.m(NIGHT, paint({ rough: 0.4, side: T.DoubleSide })), null, 'Fin cap');
  /* Fuge zwischen Flosse und Haube, Positionsleuchte hinten in der Haube */
  c.add(merge(SIDES.map(s => tube(range(0.01, 0.99, 24).map(u => { const p = cp(u, 0.03, s); p[2] += 0.0015 * s; return p; }), 0.003, { rs: 4 }))), c.m(0x05080f, { metal: 0, rough: 0.9 }), null, 'Fin cap joint', { cast: false });
  /* Rückenkiel vom Kabinenende bis zur Flosse, vorn schräg offen als Kühllufteinlass, geht mit einer Rundung in die Vorderkante über */
  const yS = pchip([[10.52, 0.985], [10.60, 1.075], [10.74, 1.165], [10.95, 1.200], [11.80, 1.305], [12.40, 1.385], [12.70, 1.450], [12.95, 1.600], [13.15, 1.780]]), wS = pchip([[10.52, 0.145], [10.9, 0.150], [11.8, 0.125], [12.5, 0.098], [13.15, 0.060], [14.2, 0.050]]);
  const D = stepsBy(10.52, 13.14, 0.08).map(x => ({ x, y0: FT(x) - 0.12, y1: yS(x), w: wS(x) }));
  const dAt = x => ({ x, y0: FT(x) - 0.12, y1: yS(x), w: wS(x) });
  /* Lackierung wie am Rumpf: weiss, blaues Band, hinten dunkelblau */
  [[0, SPN[0], 0xf4f5f6], [SPN[0], SPN[1], 0x0868e2], [SPN[1], 99, NIGHT]].forEach(q => c.add(loft([dAt(Math.max(q[0], 10.52))].concat(D.filter(d => d.x > q[0] + 0.01 && d.x < q[1] - 0.01), [dAt(Math.min(q[1], 13.14))]), 2.5, 32), c.m(q[2], paint({ rough: 0.4 })), null, 'Dorsal spine'));
  /* Einlass: schräge dunkle Öffnung mit heller Lippe */
  const inl = (k, off) => { const O = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU, h = 0.5 + 0.5 * k * spow(Math.sin(a), 0.8), x = lerp(10.535, 10.735, h) - off; O.push([x, lerp(0.985, 1.158, h) + off * 0.7, 0.118 * k * spow(Math.cos(a), 0.8) * lerp(1, 0.72, h)]); } return O; };
  { const O = inl(0.86, 0.006), g = gridGeo([0, 1], range(0, 28, 28), (r, i) => { const p = O[Math.round(i)]; return [lerp(10.635, p[0], r), lerp(1.075, p[1], r), p[2] * r]; });
    c.add(g, c.m(0x0a0c0f, { metal: 0.1, rough: 0.9 }), null, 'Cooling air inlet', { cast: false }); c.add(tube(inl(0.94, 0.004), 0.009, { rs: 6 }), c.m(0xd9dde1, { metal: 0.9, rough: 0.25 }), null, 'Inlet lip', { cast: false }); }
  /* drei schräge Kiemen am Rückenkiel (Abluft) */
  const G = []; SIDES.forEach(s => [0, 1, 2].forEach(i => G.push(gridGeo([0, 1], range(0, 1, 6), (u, v) => { const x = 11.50 + i * 0.115 + u * 0.035 + v * 0.15, y = lerp(1.01, 1.185, v), h = (yS(x) - (FT(x) - 0.12)) / 2, m = yS(x) - h; return [x, y, s * (wS(x) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(y - m) / h, 2.5)), 0.4) + 0.002)]; })))); c.add(merge(G), c.m(0x14181c, { metal: 0.1, rough: 0.9, side: T.DoubleSide }), null, 'Cooling air outlet', { cast: false });
  /* kleine Sensorgondel mitten an der Flosse */
  c.add(merge(SIDES.map(s => { const y = 1.80, x = 14.02, f = (x - VT.le(y - VT.base)) / VT.ch(y - VT.base), z = foilPt(VT, y - VT.base, f, 1)[2]; return merge([sph(0.020, x, y, s * (Math.abs(z) + 0.012), 6, 1, 1, 14, 8), rod([x + 0.1, y, s * (Math.abs(z) + 0.012)], [x + 0.26, y, s * (Math.abs(z) + 0.008)], 0.004, 5)]); })), c.m(0xe6e9ec, { metal: 0.2, rough: 0.4 }), null, 'Fin antenna', { cast: false });
  /* Bauchflosse */
  /* lang und tief: Unterkante fast waagrecht, Hinterkante unter dem Heckkonus nach vorn geneigt */
  const VY = [0.02, -0.46], VF = { le: h => lerp(13.9, 12.15, h), te: h => lerp(14.95, 14.62, h), ch: h => VF.te(h) - VF.le(h), tc: h => 0.075 / VF.ch(h), cam: 0, pt: (x, t, h) => [x, h < 0.999 ? lerp(VY[0], yBot(x), h) : yBot(x), t] };
  const yBot = x => -0.60 + 0.052 * (x - 12.15) + 0.10 * sstep(12.6, 14.6, x);
  c.add(foilGeo(VF, range(0, 1, 10), 0, 1, { nF: 18 }), c.m(NIGHT, paint({ rough: 0.4 })), null, 'Ventral fin');
})();
c = comp({
  id: 'seitenruder', name: 'Rudder', cat: 'Flight controls', ata: '27-20', color: 0x9ccf6a, cast: true, recv: true, anchor: [15.4, 1.8, 0.12],
  text: 'The pedals move the rudder through cables, again without hydraulics. A tab at the trailing edge lightens the force and is also the rudder trim. A limiter reduces the travel when the flaps are up, because the same deflection would overload the fin at high speed. The yaw damper moves the rudder on its own against Dutch roll and is required above FL300; it also helps the pilot with the first rudder input after an engine failure.',
  facts: [['Travel', '±20° flaps 0, 26° flaps 8, 28° flaps 15 and 33'], ['Drive', 'manual: cables'], ['Tab', 'balance and trim tab'], ['Yaw damper', 'required above FL300']], parts: ['Rudder surface', 'Balance and trim tab', 'Yaw damper']
});
(function () {
  const TB = [0.42, 1.15], fT = 0.90, o = { sc: 0.96, nF: 9, nose: 0.012, inv: true, uv: vtUV }, fH = 0.74;
  const g = merge([[0.32, TB[0], 1], [TB[0], TB[1], fT - 0.004], [TB[1], 2.14, 1]].map(r => foilGeo(VT, stepsBy(r[0], r[1], 0.2), fH, r[2], o)));
  const p = pivot(c.g, fv(VT, 0.32, fH + 0.01, 0), fv(VT, 2.14, fH + 0.01, 0), 1), m = c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 }));
  c.add(g, m, p.inner, 'Rudder surface'); ANIM.rud.push(p);
  const q = pivot(p.inner, fv(VT, TB[0], fT, 0), fv(VT, TB[1], fT, 0), 1);
  c.add(foilGeo(VT, stepsBy(TB[0] + 0.01, TB[1] - 0.01, 0.2), fT, 1, Object.assign({}, o, { nF: 5, nose: 0.004 })), m, q.inner, 'Balance and trim tab'); ANIM.rudTab.push(q);
  c.add(merge([1.45, 1.75, 2.05].map(h => { const a = fv(VT, h, 1, 0); return rod(a, a.clone().add(V(0.10, 0, 0)), 0.003, 5); })), c.m(0x2a2e33, { metal: 0.3, rough: 0.6 }), p.inner, 'Static dischargers', { cast: false });
})();
