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
/* CRJ900: Spannweite 24,85 m mit Winglets, Flügelfläche 71,07 m², 26,9° Pfeilung bei 25 % Tiefe; Lage nach EASA-Datenblatt
   (Vorderkante der MAC 17,50 m hinter der Nase, MAC 3,38 m). Innen bis KINK eine fast gerade Hinterkante für Klappen und Fahrwerk */
const SB = 1.36, KINK = 4.72, TIP = 11.62;
const W = {
  le: s => 14.78 + 0.577 * s,
  te: s => s <= KINK ? 20.70 + 0.038 * s : 20.879 + (s - KINK) * 0.280,
  ch: s => W.te(s) - W.le(s),
  tc: s => s <= SB ? 0.128 : s <= KINK ? lerp(0.128, 0.112, (s - SB) / (KINK - SB)) : lerp(0.112, 0.100, (s - KINK) / (TIP - KINK)),
  yr: s => -1.235 + 0.040 * s,                               // 2,3° V-Stellung
  tw: s => s <= SB ? 0.045 : lerp(0.045, -0.02, (s - SB) / (TIP - SB)),   // Einstellwinkel an der Wurzel, Schränkung nach aussen
  cam: 0.014,
  pt: (x, h, s) => [x, W.yr(s) + h, s]
};
/* zwei doppelt geschlitzte Klappen, aussen das Querruder, drei Vorflügel über fast die ganze Spannweite */
const FLAP_S = [[SB + 0.04, 4.70], [4.75, 8.12]], AIL_S = [8.17, 9.98];
const SLAT_S = [[2.05, 4.95], [5.00, 7.95], [8.00, 11.05]];
/* je Flügel zwei Bodenspoiler innen, dann der Flugspoiler und der Spoileron (Multifunktionsspoiler) */
const SPOIL_S = [[1.90, 3.05], [3.32, 4.55], [5.15, 6.05], [6.10, 6.92]];
const SPOIL_NM = ['Inboard ground spoiler', 'Outboard ground spoiler', 'Flight spoiler (multifunction, inboard)', 'Spoileron (multifunction, outboard)'];
const CF = s => s <= KINK ? 0.98 : lerp(0.98, 0.66, (s - KINK) / (8.12 - KINK));   // Klappentiefe in m
const fFlap = s => 1 - CF(s) / W.ch(s), fTab = s => 1 - 0.28 * CF(s) / W.ch(s), fFore = s => 1 - 0.84 * CF(s) / W.ch(s), fAil = 0.74;
const inSlat = s => SLAT_S.some(r => s > r[0] && s < r[1]);
const inFlap = s => FLAP_S.some(r => s > r[0] && s < r[1]);
/* Winglet: u = 0 an der Flügelspitze bis 1 an der Oberkante; Übergang weich gekrümmt, dann fast senkrecht, stark gepfeilt */
const WL = (function () {
  const N = 60, P = [[TIP, W.yr(TIP), 0]], len = 1.44; let y = W.yr(TIP), z = TIP;
  for (let i = 1; i <= N; i++) { const u = (i - 0.5) / N, a = lerp(2.3, 66, sstep(0, 0.42, u)) * D2R, d = len / N; y += Math.sin(a) * d; z += Math.cos(a) * d; P.push([z, y, a]); }
  return u => { const k = clamp(u, 0, 1) * N, i = Math.min(N - 1, Math.floor(k)), f = k - i, a = P[i], b = P[i + 1]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)]; };
})();
const SD = {
  le: u => W.le(TIP) + 0.12 * u + 1.22 * Math.pow(u, 1.35), ch: u => lerp(W.ch(TIP), 0.42, Math.pow(u, 0.8)), tc: () => 0.09, cam: 0.008, tw: u => W.tw(TIP) * (1 - u),
  pt: (x, h, u) => { const q = WL(u), a = q[2]; return [x, q[1] + h * Math.cos(a), q[0] - h * Math.sin(a)]; }
};
/* T-Leitwerk: trimmbare Höhenflosse auf der Seitenflosse, leichte negative V-Form; Seitenflosse stark gepfeilt mit kleiner Rückenflosse */
/* Höhe über Grund 7,51 m (APM): Höhenflosse 3,92 m über der Rumpfmitte */
const HTY = 3.92;
const HT = { le: s => 32.35 + 0.66 * s, ch: s => 2.65 - 0.365 * s, tc: () => 0.095, cam: 0, pt: (x, h, s) => [x, HTY - 0.045 * s + h, s] };     // Spannweite 8,54 m
const HTIP = 4.27, HPIV = 34.25;           // Drehachse am hinteren Holm
const VT = {
  base: 0.75, H: 3.13, leL: h => 28.15 + 1.048 * h, te: h => 33.12 + 0.468 * h,
  le: h => VT.leL(h) - 1.7 * Math.pow(1 - clamp((h - 0.45) / 0.75, 0, 1), 2.0),
  ch: h => VT.te(h) - VT.le(h), tc: h => 0.095 * (VT.te(h) - VT.leL(h)) / VT.ch(h), cam: 0, pt: (x, t, h) => [x, VT.base + h, t]
};

/* Seitenleitwerk in ATPLReady-Farben: fast schwarzes Dunkelblau, weisser Ring mit AR-Monogramm, auf beiden Seiten lesbar.
   Die Textur liegt eben in (x, y) über Flosse und Ruder; VTL = Mitte des Rings und Kantenlänge der Textur in m */
const VTL = { xc: 32.15, yc: VT.base + 1.74, span: 1.9 };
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
  const U = f => f * N, Vv = (s, up) => (1 - ((up ? 0.5 : 0) + 0.5 * s / 12)) * N;
  x.strokeStyle = 'rgba(70,80,92,.13)'; x.lineWidth = N / 1024 * 1.2;
  [true, false].forEach(up => {
    [0.15, 0.62].forEach(f => { x.beginPath(); x.moveTo(U(f), Vv(0, up)); x.lineTo(U(f), Vv(11.6, up)); x.stroke(); });
    for (let s = SB; s < 11.5; s += 1.0) { x.beginPath(); x.moveTo(U(0.13), Vv(s, up)); x.lineTo(U(0.64), Vv(s, up)); x.stroke(); }
  });
  x.strokeStyle = 'rgba(60,70,82,.5)'; x.fillStyle = 'rgba(140,148,156,.5)';
  for (let s = SB + 0.3; s < 10.0; s += 0.5) { x.beginPath(); x.ellipse(U(0.38), Vv(s, false), N * 0.035, N * 0.006, 0, 0, TAU); x.fill(); x.stroke(); }
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
const wingUV = (s, f, side) => [f, (side > 0 ? 0.5 : 0) + 0.5 * s / 12];

/* ====================== FLÜGEL ====================== */
c = comp({
  id: 'fluegel', name: 'Wing', short: 'Wing', cat: 'Structure', ata: '57', color: 0xc3c8cd, cast: true, recv: true, anchor: [19.9, -0.75, 6.6],
  text: 'The wing is a two-spar aluminium box with a supercritical-type transonic aerofoil and about 27° sweep; the box is also the fuel tank. Because the engines hang on the rear fuselage, nothing disturbs the wing: slats and flaps run without a gap. The price is that no engine weight relieves the wing root in bending. The CRJ900 wing stems from the CRJ700: slats were new on that model, the first CRJ100 and CRJ200 had a hard leading edge without slats.',
  facts: [['Wingspan', '24.85 m with winglets'], ['Wing area', '71.07 m²'], ['Sweep', 'approx. 27° (at 25 % chord)'], ['Dihedral', 'approx. 2.3°'], ['Aspect ratio', 'approx. 8.7'], ['MAC', '3.38 m']],
  parts: ['Wing box', 'Fixed leading edge', 'Trailing edge', 'Flap track fairings']
});
/* Verkleidung einer Klappenschiene: vorderer Teil fest am Flügel, hinterer Teil fährt mit der Klappe */
function canoe(s, part) {
  const xa = W.le(s) + 0.56 * W.ch(s), xb = W.te(s) + 0.42, xs = W.le(s) + (fFlap(s) + 0.03) * W.ch(s), secs = [];
  const us = part === 0 ? range(0, (xs - xa) / (xb - xa), 10) : range((xs - xa) / (xb - xa), 1, 12);
  us.forEach(u => {
    const xx = lerp(xa, xb, u), f = Math.min(1, (xx - W.le(s)) / W.ch(s)), sh = Math.pow(Math.sin(PI * Math.pow(clamp(u, 0.001, 0.999), 0.75)), 0.7);
    const yl = foilPt(W, s, f, -1)[1] + (xx > W.te(s) ? -0.02 * (xx - W.te(s)) : 0);
    secs.push({ x: xx, y1: yl + 0.05 * clamp((1 - f) / 0.25, 0, 1), y0: yl - 0.175 * sh - 0.015, w: 0.02 + 0.072 * sh, z: s });
  });
  return loft(secs, 2.3, 14);
}
const CANOE_S = [3.35, 5.55, 7.45];
(function () {
  const L = [], WB = uniq([0, SB, SB + 0.04, 2.05, 4.70, 4.75, 4.95, 5.00, 7.95, 8.00, 8.12, 8.17, 9.98, 11.05, TIP]);
  for (let i = 0; i < WB.length - 1; i++) {
    const a = WB[i], b = WB[i + 1], m = (a + b) / 2;
    const f1 = i === 0 ? 0.74 : inFlap(m) ? (s => fFlap(s) + 0.05) : (m > AIL_S[0] && m < AIL_S[1]) ? fAil + 0.012 : 1;
    L.push(foilGeo(W, stepsBy(a, b, 0.8), inSlat(m) ? 0.12 : 0, f1, { nF: 16, nose: inSlat(m) ? 0.035 : 0, uv: wingUV }));
  }
  c.add(both(merge(L)), c.m(0xffffff, paint({ map: WTEX, rough: 0.46, ccr: 0.12 })), null, 'Wing box and fixed edges');
  c.add(both(merge(CANOE_S.map(s => canoe(s, 0)))), c.m(0xb3b9bf, paint({ rough: 0.46 })), null, 'Flap track fairing, fixed part');
})();

c = comp({
  id: 'sharklet', name: 'Winglets', cat: 'Structure', ata: '57-30', color: 0xdfe4ea, cast: true, recv: true, anchor: [22.9, 0.2, 12.4],
  text: 'The winglets stand almost upright on the wingtips. They weaken the tip vortex and so lower induced drag, as if the wing had more span, but with less bending moment at the root. From serial number 15036 the CRJ900 has larger winglets that increase the span from 23.24 to 24.85 m. The navigation lights (red left, green right) and strobe lights sit at the tip.',
  facts: [['Span with winglets', '24.85 m (earlier aircraft 23.24 m)'], ['Benefit', 'less induced drag'], ['Navigation light', 'red left, green right'], ['Static dischargers', 'on the trailing edge']], parts: ['Winglet', 'Navigation light', 'Static dischargers']
});
c.add(both(foilGeo(SD, range(0, 1, 26), 0, 1, { nF: 14 })), c.m(0xffffff, paint({ rough: 0.4 })), null, 'Winglet');
SIDES.forEach(side => c.add(sph(0.026, W.le(TIP) + 0.16, W.yr(TIP) + 0.012, (TIP + 0.035) * side, 3.2, 0.75, 0.8, 14, 8), c.m(side > 0 ? 0xff3b30 : 0x38e070, { glow: side > 0 ? 0xff2a20 : 0x20d060, gi: 0.9, metal: 0, rough: 0.2 }), null, side > 0 ? 'Red navigation light' : 'Green navigation light', { cast: false }));
c.add(both(merge([].concat([10.2, 10.7, 11.2].map(s => { const p = fv(W, s, 1, 0); return rod(p, p.clone().add(V(0.13, 0, 0)), 0.004, 5); }), [0.55, 0.85].map(u => { const p = foilPt(SD, u, 1, 0), q = V(p[0], p[1], p[2]); return rod(q, q.clone().add(V(0.13, 0, 0)), 0.004, 5); })))), c.m(0x2a2e33, { metal: 0.3, rough: 0.6 }), null, 'Static dischargers', { cast: false });

c = comp({
  id: 'fluegelstruktur', name: 'Wing structure', cat: 'Structure', ata: '57-10', color: 0x8fa3b5, vis: false, anchor: [20.4, -0.75, 7.6],
  text: 'The front and rear spars together with the upper and lower skins form the load-carrying wing box. Ribs hold the shape and divide the tank. Below the cabin floor the centre wing box joins both halves; it holds the centre tank. Behind the rear spar the main landing gear is attached.',
  facts: [['Spars', '2 (at approx. 15 % and 62 % chord)'], ['Centre box', 'below the cabin floor, also the centre tank'], ['Gear support beam', 'between rear spar and fuselage']],
  parts: ['Front spar', 'Rear spar', 'Ribs', 'Centre wing box', 'Gear support beam']
});
(function () {
  const P = [], ss = uniq([0].concat(stepsBy(SB, 11.4, 0.5)));
  [0.15, 0.62].forEach(f => P.push(gridGeo(ss, [0, 1], (s, k) => foilPt(W, s, f, k ? 0.93 : -0.93))));
  ss.forEach(s => { if (s < 0.1) return; P.push(gridGeo(range(0.15, 0.62, 10), [0, 1], (f, k) => foilPt(W, s, f, k ? 0.93 : -0.93))); });
  P.push(rod(fv(W, 1.45, 0.76, 0), fv(W, 2.6, 0.72, 0), 0.055, 8));
  c.add(both(merge(P)), c.m(0x8fa3b5, { metal: 0.5, rough: 0.45 }));
})();

/* ====================== FLUGSTEUERUNG ====================== */
c = comp({
  id: 'vorfluegel', name: 'Slats', short: 'Slats', cat: 'Flight controls', ata: '27-80', color: 0xb9c6d2, cast: true, recv: true, anchor: [18.6, -0.9, 7.0],
  text: 'Three slats per wing run forward and down on curved tracks and open a slot. High-energy air flows through it onto the upper surface, so the flow stays attached up to a larger angle of attack. A power drive unit with two electric motors turns a torque shaft, and ball screw actuators push the slats out. They extend with the first flap position; bleed air heats them against ice.',
  facts: [['Number', '3 per wing'], ['Drive', 'power drive unit, two electric motors'], ['Extended', 'from flap position 1'], ['Anti-ice', 'bleed air through piccolo tubes']],
  parts: ['Slats 1 to 3', 'Guide tracks', 'Ball screw actuators', 'Torque shaft']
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
  id: 'klappen', name: 'Flaps', short: 'Flaps', cat: 'Flight controls', ata: '27-50', color: 0xb9c6d2, cast: true, recv: true, anchor: [21.4, -1.3, 6.2],
  text: 'An inboard and an outboard double-slotted flap per wing. They run aft and down on tracks: at first mainly aft for more wing area, then down for more camber and drag. Two electric motors drive them through a common shaft; if one motor fails, the flaps still move at half speed. If the two sides disagree, brakes stop the system so that no asymmetry can build up. If normal AC power is lost, the air-driven generator still supplies the flaps.',
  facts: [['Number', '2 per wing, double-slotted'], ['Positions', '0, 1, 8, 20, 30, 45'], ['Take-off', '8 or 20'], ['Landing', 'normally 45'], ['Drive', 'two electric motors, half speed with one']],
  parts: ['Inboard flap', 'Outboard flap', 'Flap vanes', 'Flap track fairings', 'Torque shaft']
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
  id: 'querruder', name: 'Ailerons', cat: 'Flight controls', ata: '27-10', color: 0x9ccf6a, cast: true, recv: true, anchor: [21.9, -0.75, 9.2],
  text: 'The control wheels move the ailerons through cables and hydraulic power control units (PCU), two per aileron: left from systems 1 and 3, right from systems 2 and 3. There is no manual reversion: without hydraulics nothing moves, which is why there are three systems. Flutter dampers keep the surface quiet if hydraulic pressure is lost. If one side jams, the pilots pull the ROLL DISC handle, which separates the two wheels, and each flies his own side together with the spoilerons.',
  facts: [['Drive', '2 hydraulic PCUs per aileron'], ['Hydraulics', 'left 1 + 3, right 2 + 3'], ['Controls', 'cables from the control wheel'], ['Jam', 'ROLL DISC handle separates the sides'], ['Help in roll', 'spoilerons, fly-by-wire']],
  parts: ['Left aileron', 'Right aileron', 'Power control units', 'Flutter dampers']
});
(function () {
  const g = foilGeo(W, stepsBy(AIL_S[0], AIL_S[1], 0.7), fAil, 1.0, { sc: 0.97, nF: 9, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  SIDES.forEach(side => {
    const p = pivot(c.g, sideV(fv(W, AIL_S[0], fAil + 0.01, 0), side), sideV(fv(W, AIL_S[1], fAil + 0.01, 0), side), side);
    c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Left aileron' : 'Right aileron'); ANIM.ail.push(p);
  });
})();

c = comp({
  id: 'spoiler', name: 'Spoilers', short: 'Spoiler', cat: 'Flight controls', ata: '27-60', color: 0xe08bd0, cast: true, recv: true, anchor: [20.9, -0.75, 5.8],
  text: 'Four panels per wing. The two outer ones are multifunction spoilers: they help the ailerons in roll, act as speed brake in flight and dump lift after landing. They are fly-by-wire, commanded by two spoiler and stabiliser control units (SSCU). The two inner ones are ground spoilers and only extend on the runway. Together they put the weight on the wheels so that the brakes can grip.',
  facts: [['Number', '4 per wing (2 multifunction, 2 ground)'], ['Roll', 'multifunction spoilers, electrically signalled'], ['Speed brake', 'flight spoiler lever, multifunction spoilers'], ['On the ground', 'all panels, with weight on wheels'], ['Control', '2 spoiler and stabiliser control units (SSCU)']],
  parts: SPOIL_NM.slice()
});
const spF1 = s => fFlap(s) + 0.05, spF0 = s => spF1(s) - (s < KINK ? 0.42 / W.ch(s) : 0.155);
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
  id: 'hoehenleitwerk', name: 'Horizontal stabilizer', short: 'Horizontal stabilizer', cat: 'Structure', ata: '55-10', color: 0xc3c8cd, cast: true, recv: true, anchor: [33.9, 3.9, 2.4],
  text: 'The stabiliser sits on top of the fin, clear of the engine jets and of the wing downwash. The whole surface is trimmable: an electric actuator with two motors turns a jackscrew in the fin and tilts it about a hinge at the rear spar. The clacker sounds if it runs for more than 3 seconds. The weak point of every T-tail is the deep stall: at a very large angle of attack the turbulent wake of the wing covers the elevators. That is why the CRJ has a stick pusher.',
  facts: [['Span', '8.54 m'], ['Area', '15.91 m²'], ['Trim range', '+2° to −13°'], ['Drive', 'jackscrew, two electric motors'], ['Design', 'T-tail'], ['Protection', 'stick shaker and stick pusher']],
  parts: ['Stabilizer', 'Trim jackscrew', 'Hinge at the rear spar', 'Bullet fairing']
});
const THS = pivot(c.g, V(HPIV, HTY, -1), V(HPIV, HTY, 1), 1); ANIM.ths.push(THS);
(function () {
  const L = [[0, 0.16, 1], [0.16, 3.62, 0.72], [3.62, HTIP, 1]].map(r => foilGeo(HT, stepsBy(r[0], r[1], 0.6), 0, r[2], { nF: 12 }));
  c.add(both(merge(L)), c.m(0xb3b9bf, paint({ rough: 0.46 })), THS.inner, 'Stabilizer');
  c.add(both(foilGeo(HT, stepsBy(0.20, HTIP - 0.05, 0.6), 0, 0.075, { nF: 8, sc: 1.012, caps: false })), c.m(0xd3d8dc, { metal: 0.9, rough: 0.3, side: T.FrontSide }), THS.inner, 'Leading edge, bare metal', { cast: false });
  /* Trimmspindel vorn in der Flosse */
  c.add(merge([rod([33.0, 2.95, 0], [32.92, HTY - 0.02, 0], 0.03, 12), rbox(0.26, 0.24, 0.16, 0.03, 33.01, 2.90, 0)]), c.m(0xc3c9cf, { metal: 0.8, rough: 0.3 }), null, 'Trim jackscrew with electric motors', { cast: false });
})();
c = comp({
  id: 'hoehenruder', name: 'Elevators', cat: 'Flight controls', ata: '27-30', color: 0x9ccf6a, cast: true, recv: true, anchor: [35.6, 3.75, 2.2],
  text: 'Two elevators control pitch. Each has three hydraulic power control units, one per hydraulic system, so a single system can still move it. The control columns are linked to them by cables through the fin; a feel unit makes the column heavier with stabiliser setting. If one side jams, the PITCH DISC handle separates the two columns and the pilots fly with one elevator.',
  facts: [['Drive', '3 PCUs per elevator, one per hydraulic system'], ['Controls', 'cables from the control column'], ['Jam', 'PITCH DISC handle separates the sides'], ['Stall protection', 'the stick pusher moves the columns forward']], parts: ['Left elevator', 'Right elevator', 'Power control units', 'Flutter dampers']
});
(function () {
  const g = foilGeo(HT, stepsBy(0.18, 3.60, 0.5), 0.71, 1, { sc: 0.96, nF: 8, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  const T2 = pivot(c.g, V(HPIV, HTY, -1), V(HPIV, HTY, 1), 1); ANIM.ths.push(T2);
  SIDES.forEach(side => { const p = pivot(T2.inner, sideV(fv(HT, 0.18, 0.72, 0), side), sideV(fv(HT, 3.60, 0.72, 0), side), side); c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Left elevator' : 'Right elevator'); ANIM.elev.push(p); });
})();
c = comp({
  id: 'seitenleitwerk', name: 'Vertical tail', short: 'Fin', cat: 'Structure', ata: '55-30', color: NAVYH, cast: true, recv: true, anchor: [30.6, 2.4, 0.2],
  text: 'The fin is short and strong: it carries the whole horizontal tail, so bending and torsion are much higher than on a conventional tail. In return the stabiliser on top acts like an end plate and makes the fin more effective, so it can be smaller. With the engines close to the centreline, the yawing moment after an engine failure is small. The aft equipment bay lies below it, with a ram air inlet at the root for the heat exchangers.',
  facts: [['Height above ground', '7.51 m'], ['Area', '11.09 m²'], ['Load', 'carries the horizontal tail'], ['End-plate effect', 'the stabiliser raises the lift of the fin']], parts: ['Fin', 'Leading edge', 'Dorsal fin with ram air inlet', 'Bullet fairing']
});
/* Flossenwurzel und Rückenflosse enden knapp unter der Rumpfhaut */
const vtClip = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), yl = yOfZ(clamp(x, 0.2, FLEN - 0.05), Math.abs(p.getZ(i)), true) - 0.05; if (y < yl) p.setY(i, yl); } g.computeVertexNormals(); return g; };
(function () {
  const mV = c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 }));
  c.add(vtClip(merge([[0, 0.34, 1], [0.34, 2.80, 0.72], [2.80, VT.H, 1]].map(r => foilGeo(VT, stepsBy(r[0], r[1], 0.2), 0, r[2], { nF: 16, inv: true, uv: vtUV })))), mV, null, 'Fin');
  /* Haube am Kreuzungspunkt von Seiten- und Höhenflosse */
  const B = [], P = [[31.05, 0.012], [31.2, 0.07], [31.45, 0.125], [31.9, 0.185], [32.6, 0.225], [33.6, 0.235], [34.4, 0.20], [35.0, 0.13], [35.45, 0.05], [35.6, 0.01]];
  P.forEach(q => B.push({ x: q[0], y0: HTY - 0.02 - q[1] * 1.25, y1: HTY - 0.02 + q[1] * 1.35, w: q[1] }));
  c.add(loft(B, 2, 24), c.m(NIGHT, paint({ rough: 0.4 })), null, 'Bullet fairing');
  /* Staulufteinlass an der Wurzel der Rückenflosse */
  c.add(rbox(0.26, 0.10, 0.17, 0.04, 27.62, FT(27.62) + 0.045, 0), c.m(0x13235c, paint({ rough: 0.35 })), null, 'Ram air inlet');
  c.add(box(0.01, 0.065, 0.125, 27.488, FT(27.62) + 0.05, 0), c.m(0x101418, { metal: 0.1, rough: 0.9 }), null, 'Ram air inlet', { cast: false });
})();
c = comp({
  id: 'seitenruder', name: 'Rudder', cat: 'Flight controls', ata: '27-20', color: 0x9ccf6a, cast: true, recv: true, anchor: [33.9, 2.1, 0.2],
  text: 'Three hydraulic power control units, one per system, move the rudder; the pedals reach them through cables. A rudder limiter reduces the travel with rising speed, from 33° at low speed to only 4° at high speed, because the same deflection would otherwise overload the fin. Two yaw dampers move the rudder on their own against Dutch roll, which is pronounced on a swept wing with a T-tail.',
  facts: [['Deflection', '±33° at low speed, down to ±4° at high speed'], ['Drive', '3 PCUs (systems 1, 2 and 3)'], ['Yaw damper', '2 channels against Dutch roll'], ['Jam', 'breakout mechanism in the pedals']], parts: ['Rudder surface', 'Three power control units', 'Rudder limiter', 'Yaw dampers']
});
(function () {
  const g = foilGeo(VT, stepsBy(0.36, 2.78, 0.2), 0.71, 1, { sc: 0.96, nF: 9, nose: 0.012, inv: true, uv: vtUV });
  const p = pivot(c.g, fv(VT, 0.36, 0.72, 0), fv(VT, 2.78, 0.72, 0), 1);
  c.add(g, c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })), p.inner); ANIM.rud.push(p);
})();
