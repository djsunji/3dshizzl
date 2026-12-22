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
/* Boeing 737-200: Spannweite 28,35 m, Flügelfläche 91 m² (Bezugsfläche), 25° Pfeilung, 6° V-Stellung, innen gerade Hinterkante */
const SB = 1.88, KINK = 4.9, TIP = 13.95;   // Randbogen 0,225 m dazu: halbe Spannweite 14,175 m
const W = {
  le: s => 11.30 + Math.max(0, s - SB) * 0.52,
  te: s => s <= SB ? 16.55 : s <= KINK ? 16.55 + (s - SB) * 0.0166 : 16.60 + (s - KINK) * 0.2686,
  ch: s => W.te(s) - W.le(s),
  tc: s => s <= SB ? 0.150 : s <= KINK ? lerp(0.150, 0.122, (s - SB) / (KINK - SB)) : lerp(0.122, 0.102, (s - KINK) / (TIP - KINK)),
  yr: s => -1.55 + 0.105 * s,                                // 6° V-Stellung
  tw: s => s <= SB ? 0.05 : lerp(0.05, -0.01, (s - SB) / (TIP - SB)),   // Einstellwinkel an der Wurzel, Schränkung nach aussen
  cam: 0.02,
  pt: (x, h, s) => [x, W.yr(s) + h, s]
};
/* dreifach spaltige Klappen innen und aussen, dazwischen die Lücke hinter dem Triebwerk (Schubtor) */
const FLAP_S = [[SB + 0.03, 4.22], [5.44, 10.35]], AIL_S = [10.45, 13.15];
const SLAT_S = [[5.5, 8.2], [8.25, 10.95], [11.0, 13.7]];
const KRUEGER_S = [[2.05, 3.08], [3.12, 4.15]];
/* Spoiler je Flügel: innen und aussen je ein Bodenspoiler, dazu zwei Flugspoiler (n = 3, 4) */
const SPOIL_S = [[2.05, 4.1], [5.55, 6.95], [7.0, 8.6], [8.65, 10.25]];
const CF = s => s <= KINK ? 1.35 : lerp(1.35, 0.85, (s - KINK) / (10.35 - KINK));   // Klappentiefe in m
const KRUG_ANG = 110;
const fFlap = s => 1 - CF(s) / W.ch(s), fTab = s => 1 - 0.3 * CF(s) / W.ch(s), fFore = s => 1 - 0.82 * CF(s) / W.ch(s), fAil = 0.75;
const inSlat = s => SLAT_S.some(r => s > r[0] && s < r[1]);
const inFlap = s => FLAP_S.some(r => s > r[0] && s < r[1]);
/* Abgerundete Flügelspitze mit Positionslicht (keine Winglets bei der -200) */
const SD = {
  le: u => W.le(TIP) + 0.55 * Math.pow(u, 1.6), ch: u => W.ch(TIP) * (1 - 0.72 * Math.pow(u, 1.6)), tc: u => 0.102 * (1 - 0.5 * u), cam: 0.01, tw: () => W.tw(TIP),
  pt: (x, h, u) => [x, W.yr(TIP) + 0.02 * u + h * (1 - 0.3 * u), TIP + 0.225 * Math.sin(u * PI / 2)]
};
/* Höhenleitwerk (trimmbar) und Seitenleitwerk */
const HT = { le: s => 25.75 + 0.66 * s, ch: s => 3.45 - 0.41 * s, tc: () => 0.095, cam: 0, pt: (x, h, s) => [x, 0.50 + 0.122 * s + h, s] };     // Spannweite 10,97 m, 7° V-Form
const VT = {
  base: 0.85, H: 7.38, leL: h => 23.27 + 0.7425 * h, te: h => 29.70 + 0.068 * h,
  le: h => VT.leL(h) - 4.6 * Math.pow(1 - clamp((h - 0.9) / 1.6, 0, 1), 2.0) + 0.42 * Math.pow(clamp((h - (7.38 - 0.55)) / 0.55, 0, 1), 2.4),   // oben vorn gerundete Spitze            // lange Rückenflosse, typisch 737
  ch: h => VT.te(h) - VT.le(h), tc: h => 0.10 * (VT.te(h) - VT.leL(h)) / VT.ch(h), cam: 0, pt: (x, t, h) => [x, VT.base + h, t]
};

/* Seitenleitwerk in ATPLReady-Farben: fast schwarzes Dunkelblau, weisser Ring mit AR-Monogramm, auf beiden Seiten lesbar.
   Die Textur liegt eben in (x, y) über Flosse und Ruder; VTL = Mitte des Rings und Kantenlänge der Textur in m */
const VTL = { xc: 27.45, yc: VT.base + 4.1, span: 2.1 };
const VTEX = (function () {
  const N = LOW ? 512 : 1024, cvs = document.createElement('canvas'); cvs.width = cvs.height = N;
  const q = cvs.getContext('2d'); q.fillStyle = LIV.tail; q.fillRect(0, 0, N, N);
  const cx = N / 2, cy = N / 2, R = N * 0.40;                      // Ring 1,8 m Durchmesser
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
  const U = f => f * N, Vv = (s, up) => (1 - ((up ? 0.5 : 0) + 0.5 * s / 15)) * N;
  x.strokeStyle = 'rgba(70,80,92,.34)'; x.lineWidth = N / 1024 * 1.4;
  [true, false].forEach(up => {
    [0.15, 0.62].forEach(f => { x.beginPath(); x.moveTo(U(f), Vv(0, up)); x.lineTo(U(f), Vv(14.5, up)); x.stroke(); });
    for (let s = SB; s < 13.8; s += 0.55) { x.beginPath(); x.moveTo(U(0.13), Vv(s, up)); x.lineTo(U(0.64), Vv(s, up)); x.stroke(); }
  });
  x.strokeStyle = 'rgba(60,70,82,.5)'; x.fillStyle = 'rgba(140,148,156,.5)';
  for (let s = SB + 0.3; s < 12.4; s += 0.55) { x.beginPath(); x.ellipse(U(0.38), Vv(s, false), N * 0.035, N * 0.006, 0, 0, TAU); x.fill(); x.stroke(); }
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
const wingUV = (s, f, side) => [f, (side > 0 ? 0.5 : 0) + 0.5 * s / 15];

/* ====================== FLÜGEL ====================== */
c = comp({
  id: 'fluegel', name: 'Wing', short: 'Wing', cat: 'Structure', ata: '57', color: 0xc3c8cd, cast: true, recv: true, anchor: [15.15, -0.3, 8.5],
  text: 'The wing is a two-spar aluminium box beam with 25° sweep and a classic (not supercritical) aerofoil; the box is also the fuel tank. For a short-haul jet it is large and highly cambered: with triple-slotted flaps, Krueger flaps and slats the 737-200 can use short runways. The engine hangs directly under the wing without a long pylon, so the aircraft sits low and the passenger stairs stay short. Behind the engine the flap leaves a gap (thrust gate) for the hot exhaust.',
  facts: [['Wingspan', '28.35 m'], ['Wing area', '91.04 m² (reference area)'], ['Sweep', '25° (at 25 % chord)'], ['Dihedral', '6°'], ['Aspect ratio', 'approx. 8.8'], ['MAC', 'approx. 3.41 m']],
  parts: ['Wing box', 'Fixed leading edge', 'Trailing edge', 'Flap track fairings']
});
/* Verkleidung einer Klappenschiene: vorderer Teil fest am Flügel, hinterer Teil fährt mit der Klappe */
function canoe(s, part) {
  const xa = W.le(s) + 0.56 * W.ch(s), xb = W.te(s) + 0.42, xs = W.le(s) + (fFlap(s) + 0.03) * W.ch(s), secs = [];
  const us = part === 0 ? range(0, (xs - xa) / (xb - xa), 10) : range((xs - xa) / (xb - xa), 1, 12);
  us.forEach(u => {
    const xx = lerp(xa, xb, u), f = Math.min(1, (xx - W.le(s)) / W.ch(s)), sh = Math.pow(Math.sin(PI * Math.pow(clamp(u, 0.001, 0.999), 0.8)), 0.7);
    const yl = foilPt(W, s, f, -1)[1] + (xx > W.te(s) ? -0.02 * (xx - W.te(s)) : 0);
    secs.push({ x: xx, y1: yl + 0.05 * clamp((1 - f) / 0.25, 0, 1), y0: yl - 0.25 * sh - 0.02, w: 0.02 + 0.085 * sh, z: s });
  });
  return loft(secs, 2.3, 14);
}
/* Schienen der Klappen: innen neben der Gondel, aussen zwei (die innerste Schiene liegt in der Rumpfverkleidung) */
const CANOE_S = [4.0, 6.75, 9.25];
(function () {
  const L = [], WB = uniq([0, SB, FLAP_S[0][0], FLAP_S[0][1], FLAP_S[1][0], SLAT_S[0][0], SLAT_S[0][1], SLAT_S[1][0], FLAP_S[1][1], AIL_S[0], SLAT_S[1][1], SLAT_S[2][0], AIL_S[1], SLAT_S[2][1], TIP]);
  for (let i = 0; i < WB.length - 1; i++) {
    const a = WB[i], b = WB[i + 1], m = (a + b) / 2;
    const f1 = i === 0 ? 0.64 : inFlap(m) ? (s => fFlap(s) + 0.05) : (m > AIL_S[0] && m < AIL_S[1]) ? fAil + 0.012 : 1;
    L.push(foilGeo(W, stepsBy(a, b, 0.8), inSlat(m) ? 0.12 : 0, f1, { nF: 16, nose: inSlat(m) ? 0.035 : 0, uv: wingUV }));
  }
  c.add(both(merge(L)), c.m(0xffffff, paint({ map: WTEX, rough: 0.46, ccr: 0.12 })), null, 'Wing box and fixed edges');
  c.add(both(merge(CANOE_S.map(s => canoe(s, 0)))), c.m(0xb3b9bf, paint({ rough: 0.46 })), null, 'Flap track fairing, fixed part');
})();

c = comp({
  id: 'sharklet', name: 'Wing tips', cat: 'Structure', ata: '57-30', color: 0xdfe4ea, cast: true, recv: true, anchor: [18.15, 0.4, 14.3],
  text: 'The 737-200 has simple, rounded wingtips without winglets. The tip holds the navigation lights (red left, green right) and the strobe lights, with static dischargers on the trailing edge. Winglets only came decades later as a retrofit for the 737-300 and NG.',
  facts: [['Winglets', 'none'], ['Navigation light', 'red left, green right'], ['Static dischargers', 'on the trailing edge']], parts: ['Tip cap', 'Navigation light', 'Static dischargers']
});
c.add(both(foilGeo(SD, range(0, 1, 12), 0, 1, { nF: 14 })), c.m(0xf4f5f6, paint({ rough: 0.4 })));
SIDES.forEach(side => c.add(sph(0.05, W.le(TIP) + 0.5, W.yr(TIP) + 0.02, (TIP + 0.17) * side, 1.6, 0.7, 1, 12, 8), c.m(side > 0 ? 0xff3b30 : 0x38e070, { glow: side > 0 ? 0xff2a20 : 0x20d060, gi: 0.9, metal: 0, rough: 0.2 }), null, side > 0 ? 'Red navigation light' : 'Green navigation light', { cast: false }));

c = comp({
  id: 'fluegelstruktur', name: 'Wing structure', cat: 'Structure', ata: '57-10', color: 0x8fa3b5, vis: false, anchor: [17.6, -0.6, 8.2],
  text: 'The front and rear spars together with the upper and lower skins form the load-carrying wing box. Ribs hold the shape and divide the tank. In the middle of the fuselage the centre wing box joins both halves; it is also a tank. Behind the rear spar a gear beam carries the main landing gear.',
  facts: [['Spars', '2 (at approx. 15 % and 62 % chord)'], ['Centre box', 'below the cabin floor, also the centre tank'], ['Gear support beam', 'between rear spar and fuselage']],
  parts: ['Front spar', 'Rear spar', 'Ribs', 'Centre wing box', 'Gear support beam']
});
(function () {
  const P = [], ss = uniq([0].concat(stepsBy(SB, 13.7, 0.55)));
  [0.15, 0.62].forEach(f => P.push(gridGeo(ss, [0, 1], (s, k) => foilPt(W, s, f, k ? 0.93 : -0.93))));
  ss.forEach(s => { if (s < 0.1) return; P.push(gridGeo(range(0.15, 0.62, 10), [0, 1], (f, k) => foilPt(W, s, f, k ? 0.93 : -0.93))); });
  P.push(rod(fv(W, 1.95, 0.70, 0), fv(W, 3.4, 0.84, 0), 0.07, 8));
  c.add(both(merge(P)), c.m(0x8fa3b5, { metal: 0.5, rough: 0.45 }));
})();

/* ====================== FLUGSTEUERUNG ====================== */
c = comp({
  id: 'vorfluegel', name: 'Leading edges: Krueger flaps and slats', short: 'Leading edge', cat: 'Flight controls', ata: '27-80', color: 0xb9c6d2, cast: true, recv: true, anchor: [12.75, -0.6, 3.2],
  text: 'Between fuselage and engine, two Krueger flaps per side swing forward out of the lower wing surface: they increase camber and nose radius. Outboard, three slats run forward and down on curved tracks and open a slot through which high-energy air flows onto the upper surface. Each surface has its own hydraulic actuator on system B. With flap position 1 the Krueger flaps and slats move to the intermediate position, from position 2 fully out (737-200 Advanced). If system B fails, the standby system extends them electro-hydraulically, but can no longer retract them.',
  facts: [['Krueger flaps', '2 per side, inboard'], ['Slats', '3 per side, outboard'], ['Drive', 'one actuator each, hydraulics B; backup standby system'], ['Anti-ice', 'Slats with bleed air'], ['Coupling', 'mechanically with the flap lever']],
  parts: ['Krueger flaps', 'Slats', 'Guide tracks', 'Actuators']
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
  /* Krügerklappen: dünne Platte unter der Nase, Scharnier an der Vorderkante, schwenkt um rund 110° nach vorn unten */
  ANIM.kruger = [];   // Ausschlag siehe KRUG_ANG
  KRUEGER_S.forEach((r, i) => {
    const g = gridGeo(stepsBy(r[0] + 0.01, r[1] - 0.01, 0.3), [0, 1, 2, 3], (sx, k) => { const f = k < 2 ? lerp(0.02, 0.17, k) : lerp(0.17, 0.02, k - 2), p = foilPt(W, sx, f, -1); p[1] -= k < 2 ? 0.004 : 0.03; return p; }, { flip: true });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], 0.02, -1), side), sideV(fv(W, r[1], 0.02, -1), side), side);
      c.add(sideGeo(g, side), m, p.inner, 'Krueger flap ' + (i + 1)); ANIM.kruger.push(p);
    });
  });
})();

c = comp({
  id: 'klappen', name: 'Flaps', short: 'Flaps', cat: 'Flight controls', ata: '27-50', color: 0xb9c6d2, cast: true, recv: true, anchor: [17.15, -1.3, 6.5],
  text: 'Per side, an inboard and an outboard Fowler flap, each in three parts: fore flap, main flap and aft flap. Extended, they form three slots through which air flows from the lower to the upper surface and keeps the boundary layer fresh. This gives the 737-200 very high lift coefficients and short landing distances. A hydraulic motor (system B) drives all flaps via torque tubes and ball screws; as a backup an electric motor extends them slowly.',
  facts: [['Number', '2 per side, triple-slotted'], ['Settings', '1, 2, 5, 10, 15, 25, 30, 40'], ['Drive', 'Hydraulic motor (system B), electric backup'], ['Gap', 'Thrust gate behind the engine'], ['Protection', 'Flap load limiter (on later -200s)']],
  parts: ['Inner flap', 'Outer flap', 'Fore flaps', 'Aft flaps', 'Flap track fairings', 'Torque shaft']
});
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 })), mf = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  FLAP_S.forEach((r, i) => {
    const ss = stepsBy(r[0], r[1], 0.7), nm = i ? 'Outer flap' : 'Inner flap';
    const g = merge([foilGeo(W, ss, fFlap, s => fFore(s) - 0.004, { sc: 0.96, nF: 7, nose: 0.02 }), foilGeo(W, ss, s => fFore(s) + 0.012, s => fTab(s) + 0.01, { sc: 0.94, nF: 8, nose: 0.012 })]), gt = foilGeo(W, ss, fTab, 1, { sc: 0.96, nF: 6, nose: 0.008 });
    const cs = CANOE_S.filter(q => q > r[0] && q < r[1]), fair = cs.length ? merge(cs.map(q => canoe(q, 1))) : null;
    SIDES.forEach(side => {
      const hl = f => [sideV(fv(W, r[0], f(r[0]) + 0.02, 0), side), sideV(fv(W, r[1], f(r[1]) + 0.02, 0), side)];
      const a = hl(fFlap), p = pivot(c.g, a[0], a[1], side);
      c.add(sideGeo(g, side), m, p.inner, nm); if (fair) c.add(sideGeo(fair, side), mf, p.inner, 'Flap track fairing, moving part');
      const b = hl(fTab), pt = pivot(p.inner, b[0], b[1], side);
      c.add(sideGeo(gt, side), m, pt.inner, nm + ', aft flap');
      p.cf = CF((r[0] + r[1]) / 2); ANIM.flaps.push(p); ANIM.tabs.push(pt);
    });
  });
})();

c = comp({
  id: 'querruder', name: 'Aileron', cat: 'Flight controls', ata: '27-10', color: 0x9ccf6a, cast: true, recv: true, anchor: [17.95, -0.05, 12.2],
  text: 'One aileron per side controls roll, assisted by the flight spoilers. The control wheel moves the power control units (PCU) in the wing via steel cables; they work with hydraulics A and B. If both systems fail, the pilot controls the ailerons purely mechanically via the cables (manual reversion); balance tabs on the trailing edge then help against the control forces. A spring mechanism (feel and centering unit) gives the wheel its feel.',
  facts: [['Deflection', 'approx. ±20°'], ['Drive', '2 power control units (hydraulics A and B)'], ['Controls', 'Cables from the control wheel, no fly-by-wire'], ['Backup', 'mechanical with balance tabs'], ['Trim', 'shifts the neutral position of the feel mechanism']],
  parts: ['Left aileron', 'Right aileron', 'Balance tabs', 'Power control units']
});
(function () {
  const g = foilGeo(W, stepsBy(AIL_S[0], AIL_S[1], 0.7), fAil, 1.0, { sc: 0.97, nF: 9, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  SIDES.forEach(side => {
    const p = pivot(c.g, sideV(fv(W, AIL_S[0], fAil + 0.01, 0), side), sideV(fv(W, AIL_S[1], fAil + 0.01, 0), side), side);
    c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Left aileron' : 'Right aileron'); ANIM.ail.push(p);
  });
})();

c = comp({
  id: 'spoiler', name: 'Spoilers', short: 'Spoiler', cat: 'Flight controls', ata: '27-60', color: 0xe08bd0, cast: true, recv: true, anchor: [15.35, -0.1, 7.6],
  text: 'Four spoilers per wing: two flight spoilers outboard and two ground spoilers, one between fuselage and engine, one just outboard of the engine. The flight spoilers help with roll (they extend on the side of the up-going aileron) and act as a speed brake with the speed brake lever. After touchdown all of them extend, destroy lift and put the weight on the wheels so the brakes can grip. Flight spoilers: hydraulics A and B (one pair each); ground spoilers: system A.',
  facts: [['Number', '4 per side (2 flight, 2 ground spoilers)'], ['Roll', 'Flight spoilers via a mixer unit from the control wheel'], ['Speed brake', 'Flight spoilers, speed brake lever'], ['Ground spoilers', 'on the ground only, all panels'], ['Hydraulics', 'Flight spoilers A and B, ground spoilers A']],
  parts: ['Inboard ground spoiler', 'Outboard ground spoiler', 'Flight spoiler 1', 'Flight spoiler 2']
});
const spF1 = s => fFlap(s) + 0.05, spF0 = s => spF1(s) - (s < KINK ? 0.55 / W.ch(s) : 0.17);
(function () {
  const m = c.m(0xbdc3c9, paint({ rough: 0.46 }));
  const loop = []; for (let i = 6; i >= 0; i--) loop.push([i / 6, 0.005]); for (let i = 0; i <= 6; i++) loop.push([i / 6, -0.02]); loop.push(loop[0]);
  SPOIL_S.forEach((r, i) => {
    const g = gridGeo(stepsBy(r[0], r[1], 0.5), loop.map((_, k) => k), (s, k) => { const p = foilPt(W, s, lerp(spF0(s), spF1(s), loop[k][0]), 1); p[1] += loop[k][1]; return p; }, { flip: true });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], spF0(r[0]), 1), side), sideV(fv(W, r[1], spF0(r[1]), 1), side), side);
      c.add(sideGeo(g, side), m, p.inner, ['Inboard ground spoiler', 'Outboard ground spoiler', 'Flight spoiler 1', 'Flight spoiler 2'][i]); p.n = i + 1; ANIM.spoil.push(p);
    });
  });
})();

/* ====================== LEITWERK ====================== */
c = comp({
  id: 'hoehenleitwerk', name: 'Horizontal stabilizer (THS)', short: 'Horizontal stabilizer', cat: 'Structure', ata: '55-10', color: 0xc3c8cd, cast: true, recv: true, anchor: [27.6, 0.9, 3.6],
  text: 'The whole horizontal stabiliser is trimmable. It pivots on a bearing at the rear spar; at the front a ball screw (jackscrew) moves it. An electric motor drives it, controlled by the trim switches on the control wheel or by the autopilot. As a fallback, the pilots turn the large trim wheels on the centre pedestal, which pull directly on the screw via cables. A jammed or runaway trim (runaway stabilizer) is a classic emergency: trim cutout switches, then trim by hand.',
  facts: [['Wingspan', '10.97 m'], ['Drive', 'Ball screw with electric motor (main and autopilot trim)'], ['Backup', 'Trim wheels with cables'], ['V-Form', '7°'], ['Emergency', 'Stabilizer trim cutout switches']],
  parts: ['Stabilizer', 'Trim screwjack', 'Pivot at the rear spar']
});
const THS = pivot(c.g, V(28.1, 0.50, -1), V(28.1, 0.50, 1), 1); ANIM.ths.push(THS);
(function () {
  const L = [[0, 0.75, 1], [0.75, 5.35, 0.70], [5.35, 5.49, 1]].map(r => foilGeo(HT, stepsBy(r[0], r[1], 0.7), 0, r[2], { nF: 12 }));
  c.add(both(merge(L)), c.m(0xb3b9bf, paint({ rough: 0.46 })), THS.inner, 'Stabilizer');
})();
c = comp({
  id: 'hoehenruder', name: 'Elevators', cat: 'Flight controls', ata: '27-30', color: 0x9ccf6a, cast: true, recv: true, anchor: [29.4, 0.8, 3.2],
  text: 'Two elevators control pitch. The control column moves two power control units (hydraulics A and B) via cables; they set both elevators together via a torque tube. A feel computer (elevator feel computer) makes the control force depend on dynamic pressure and trim position. If the hydraulics fail completely, the pilots control the elevators mechanically; the balance tabs then help. A Mach trim system moves the elevators up at high Mach numbers against nose-down tendency (Mach tuck).',
  facts: [['Deflection', 'approx. 23° up, 15° down'], ['Drive', '2 power control units (A and B)'], ['Backup', 'mechanical with balance tabs'], ['Feel', 'Elevator feel computer (dynamic pressure)'], ['Extra', 'Mach Trim']], parts: ['Left elevator', 'Right elevator', 'Balance tabs', 'Power control units']
});
(function () {
  const g = foilGeo(HT, stepsBy(0.77, 5.33, 0.6), 0.69, 1, { sc: 0.96, nF: 8, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  const T2 = pivot(c.g, V(28.1, 0.50, -1), V(28.1, 0.50, 1), 1); ANIM.ths.push(T2);
  SIDES.forEach(side => { const p = pivot(T2.inner, sideV(fv(HT, 0.77, 0.70, 0), side), sideV(fv(HT, 5.33, 0.70, 0), side), side); c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Left elevator' : 'Right elevator'); ANIM.elev.push(p); });
})();
c = comp({
  id: 'seitenleitwerk', name: 'Vertical tail', short: 'Fin', cat: 'Structure', ata: '55-30', color: NAVYH, cast: true, recv: true, anchor: [27.45, 5.0, 0.3],
  text: 'The fin provides directional stability. It is large relative to the short fuselage because it must balance the yawing moment of an engine failure even though the lever arm is short. A long dorsal fin improves its effect at large sideslip angles. The VOR antenna sits in the tip.',
  facts: [['Height above ground', '11.28 m'], ['Height above fuselage', 'approx. 6.2 m'], ['Material', 'Aluminium'], ['Dorsal fin', 'long, typical of the 737']], parts: ['Fin', 'Leading edge', 'Tip with VOR antenna', 'Dorsal fin']
});
/* Flossenwurzel und Rückenflosse enden knapp unter der Rumpfhaut, damit nichts in die Kabine ragt */
const vtClip = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), yl = yOfZ(clamp(x, 0.2, FLEN - 0.05), Math.abs(p.getZ(i)), true) - 0.06; if (y < yl) p.setY(i, yl); } g.computeVertexNormals(); return g; };
c.add(vtClip(merge([[0, 0.45, 1], [0.45, 7.2, 0.70], [7.2, VT.H, 1]].map(r => foilGeo(VT, stepsBy(r[0], r[1], 0.3), 0, r[2], { nF: 16, inv: true, uv: vtUV })))), c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })));
c = comp({
  id: 'seitenruder', name: 'Rudder', cat: 'Flight controls', ata: '27-20', color: 0x9ccf6a, cast: true, recv: true, anchor: [29.45, 4.0, 0.3],
  text: 'The rudder controls yaw and balances the moment when an engine fails. The pedals move the main power control unit via cables; it works with hydraulics A and B, and a standby unit on the standby system steps in if both fail. There is no mechanical fallback. A yaw damper moves the rudder electrically against Dutch roll. The 737 rudder was later the subject of long investigations (rudder reversal in the servo valve, case studies United 585 and USAir 427).',
  facts: [['Deflection', 'approx. ±26°'], ['Drive', 'Main power control unit (A and B), standby unit'], ['Control', 'Cables from the pedals, plus yaw damper and trim'], ['Backup', 'none mechanical; standby hydraulics'], ['Case study', 'United 585 (1991), USAir 427 (1994)']], parts: ['Rudder surface', 'Main power control unit', 'Standby unit', 'Yaw damper']
});
(function () {
  const g = foilGeo(VT, stepsBy(0.47, 7.18, 0.3), 0.69, 1, { sc: 0.96, nF: 9, nose: 0.012, inv: true, uv: vtUV });
  const p = pivot(c.g, fv(VT, 0.47, 0.70, 0), fv(VT, 7.18, 0.70, 0), 1);
  c.add(g, c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })), p.inner); ANIM.rud.push(p);
})();
