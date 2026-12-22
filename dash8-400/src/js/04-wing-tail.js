/* ====================== FLÜGEL, LEITWERK, GONDELN ====================== */
/* Profil: NACA-Vierziffer-Dicke mit leichter Wölbung; f = Anteil der Flügeltiefe, up = Ober- (true) oder Unterseite */
const nacaT = f => 5 * (0.2969 * Math.sqrt(Math.max(0, f)) - 0.126 * f - 0.3516 * f * f + 0.2843 * f * f * f - 0.1036 * f * f * f * f);
const camb = (f, m) => { const p = 0.4; return f < p ? m / (p * p) * (2 * p * f - f * f) : m / ((1 - p) * (1 - p)) * (1 - 2 * p + 2 * p * f - f * f); };
/* Tragflügel (aus der Draufsicht von unten vermessen): durchgehend gerade zugespitzt, Vorderkante 4,3° gepfeilt,
   Hinterkante 4,3° nach vorn laufend; Tiefe in der Mitte 3,30 m, an der Spitze 1,18 m (ergibt 63,6 m² bei 28,42 m Spannweite).
   Randkappe schräg geschnitten: die Vorderkante endet 0,5 m vor der Spitze. V-Form 2,3° ab der Gondel (am Boden gemessen).
   Nach Jane's (Dash-8-Familie): Profildicke 18 % an der Wurzel und 13 % an der Spitze, 3° Schränkung (die Spitze ist nach unten verdreht). */
const SB = 4.95, ST = 14.21, ZN = 4.40, SR = 13.72;  // Knick aussen an der Gondel, Flügelspitze, Gondelmitte (seitlich), Beginn der Randkappe
const WLE = 13.42, WCR = 3.30, WCT = 1.176;          // Vorderkante in der Mitte, Flügeltiefe in der Mitte und an der Spitze
const wCh0 = s => lerp(WCR, WCT, s / ST), wRake = s => s > SR ? 0.90 * (s - SR) / (ST - SR) : 0;
const W = {
  le: s => WLE + 0.075 * s + wRake(s) * wCh0(s),
  ch: s => wCh0(s) * (1 - wRake(s)),
  y: s => 1.49 + (s > SB ? (s - SB) * Math.tan(2.3 * D2R) : 0),
  th: s => lerp(0.18, 0.13, clamp((s - 1) / 13, 0, 1)),
  tw: s => 3 * D2R * clamp((s - 1.345) / (ST - 1.345), 0, 1),   // Schränkung: Drehung um die t/4-Linie, Nase nach unten
  cam: 0.022, tip: ST
};
const tipK = (F, s) => { const a = F.tip - 0.16; return s <= a ? 1 : Math.sqrt(Math.max(0, 1 - Math.pow((s - a) / 0.16, 2))); };
const twY = (F, s, f) => F.tw ? (f - 0.25) * F.ch(s) * Math.tan(F.tw(s)) : 0;   // Höhenversatz durch die Schränkung
function foilPt(F, s, f, up, side) {
  const ch = F.ch(s), k = tipK(F, s), t = F.th(s) * nacaT(f) * k * (up ? 1 : -1);
  return [F.le(s) + f * ch + (1 - k) * 0.06 * ch, F.y(s) + ch * (camb(f, F.cam) * k + t) + twY(F, s, f), s * (side || 1)];
}
/* Fläche eines Spannweitenbereichs [s0, s1] von der Vorderkante bis fMax (unten herum nach oben) */
function wingSurf(F, s0, s1, fMax, ds, side, fMin) {
  fMin = fMin || 0;
  const ss = uniq(stepsBy(s0, s1, ds || 0.25).concat(F.tip <= s1 + 1e-6 ? range(F.tip - 0.16, F.tip, 6) : []).filter(s => s >= s0 - 1e-6 && s <= s1 + 1e-6));
  const us = range(0, 1, 40);
  const fOf = u => { const w = Math.abs(2 * u - 1); return fMin + (fMax - fMin) * (1 - Math.cos(w * PI / 2)); };
  const g = gridGeo(ss, us, (s, u) => foilPt(F, s, fOf(u), u > 0.5, side), { flip: side < 0, uv: (s, u) => [fOf(u), s / 15] });
  return g;
}
/* Rückwand bei f (zwischen Ober- und Unterseite), z. B. Hinterholm hinter einer Klappe */
function wingWall(F, s0, s1, f, side) {
  return gridGeo(stepsBy(s0, s1, 0.3), [0, 1], (s, v) => { const a = foilPt(F, s, f, false, side), b = foilPt(F, s, f, true, side); return [a[0], lerp(a[1], b[1], v), a[2]]; }, { flip: side > 0 });
}
/* Endrippe eines Bereichs bei s, von f0 bis f1 */
function wingRib(F, s, f0, f1, side) {
  return gridGeo(range(f0, f1, 10), [0, 1], (f, v) => { const a = foilPt(F, s, f, false, side), b = foilPt(F, s, f, true, side); return [a[0], lerp(a[1], b[1], v), a[2]]; });
}
/* Ruderfläche mit rundem Nasenradius: von f0 bis 1, bezogen auf die Profildicke des Flügels */
function surfGeo(F, s0, s1, f0, side, ds) {
  const ss = stepsBy(s0, s1, ds || 0.3), us = range(0, 1, 26);
  const pt = (s, u) => {
    const w = Math.abs(2 * u - 1), g = 1 - Math.cos(w * PI / 2), f = f0 + 0.012 + g * (1 - f0 - 0.012);
    const ch = F.ch(s), k = tipK(F, s), nose = Math.sqrt(clamp(g / 0.10, 0, 1)), t = F.th(s) * nacaT(f) * k * nose * 0.97 * (u > 0.5 ? 1 : -1);
    return [F.le(s) + f * ch, F.y(s) + ch * (camb(f, F.cam) * k + t) + twY(F, s, f), s * side];
  };
  return gridGeo(ss, us, pt, { flip: side < 0 });
}
/* Fugen einer Trimm- oder Hilfsklappe auf einer Ruderfläche: schmale dunkle Streifen auf Ober- und Unterseite (s0..s1, ab Tiefe f0 bis zur Hinterkante) */
function tabSeams(F, s0, s1, f0, side) {
  const out = [], wd = 0.011;
  const P = (s, f, up) => { const ch = F.ch(s), k = tipK(F, s), t = F.th(s) * nacaT(f) * k * 0.97; return [F.le(s) + f * ch, F.y(s) + ch * camb(f, F.cam) * k + twY(F, s, f) + (up ? 1 : -1) * (ch * t + 0.0025), s * side]; };
  [true, false].forEach(up => {
    [s0, s1].forEach(s => out.push(gridGeo([s - wd / 2, s + wd / 2], range(f0, 0.995, 6), (ss, f) => P(ss, f, up), { flip: (side < 0) !== up })));
    out.push(gridGeo(stepsBy(s0, s1, 0.3), [f0 - wd / 2 / F.ch(s0), f0 + wd / 2 / F.ch(s0)], (ss, f) => P(ss, f, up), { flip: (side < 0) !== up }));
  });
  return merge(out);
}
/* Statische Entlader: dünne Stäbe an der Hinterkante, 0,16 m lang */
function wicks(F, list, side) { return merge(list.map(s => { const p = foilPt(F, s, 1, true, side); return rod(V(p[0] - 0.02, p[1], p[2]), V(p[0] + 0.15, p[1] - 0.004, p[2]), 0.004, 5, 0.002); })); }
const MSEAM = { metal: 0, rough: 0.8 };
const WINGC = 0xe3e6e9;
c = comp({
  id: 'fluegel', name: 'Wing', short: 'Wing', cat: 'Structure', ata: '57', color: WINGC, cast: true, recv: true, anchor: [14.6, 2.0, 9.5],
  text: 'The Dash 8-400 wing is a slender, straight high wing with a high aspect ratio. It consists of a continuous centre box above the fuselage and two outer wings that join at the nacelle. The spar box is also an integral tank. At the front the inner and outer wings carry pneumatic de-icing boots (the black strips), at the rear sit single-slotted Fowler flaps, outboard the ailerons and on top the spoilers.',
  facts: [['Wingspan', '28.42 m'], ['Wing area', '63.1 m²'], ['Aspect ratio', 'approx. 12.8'], ['Sweep', 'Leading edge 4°, quarter-chord line practically straight'], ['Taper', '3.30 m at the centre, 1.18 m at the tip'], ['Thickness', '18% at the root, 13% at the tip'], ['Washout', '3° (tip twisted nose-down)'], ['Dihedral', 'outboard 2.5°'], ['Design', 'Two-spar box, integral tanks']],
  parts: ['Centre box', 'Inner wing', 'Outer wing', 'Rear spar', 'Wing tip', 'Navigation lights']
});
const ZONES = [[0.95, 1.45, 1], [1.45, 3.85, 0.71, 'fi'], [3.85, 4.95, 1], [4.95, 10.85, 0.71, 'fo'], [10.85, 11.00, 1], [11.00, 13.50, 0.73, 'ail'], [13.50, ST, 1]];
(function () {
  const m = c.m(WINGC, paint({ rough: 0.45, side: T.DoubleSide })), mw = c.m(0x8d949b, { metal: 0.3, rough: 0.6 });
  SIDES.forEach(side => {
    ZONES.forEach(zn => {
      c.add(wingSurf(W, zn[0], zn[1], zn[2], 0.25, side, 0), m, null, zn[3] ? 'Wing box' : 'Wing');
      if (zn[2] < 1) {
        c.add(wingWall(W, zn[0], zn[1], zn[2], side), mw, null, 'Rear spar');
        c.add(wingRib(W, zn[0], zn[2], 1, side), mw, null, 'Tip rib'); c.add(wingRib(W, zn[1], zn[2], 1, side), mw, null, 'Tip rib');
      }
    });
    /* Positionslichter an der Spitze: links rot, rechts grün */
    c.add(sph(0.05, W.le(SR + 0.06) + 0.03, W.y(SR) + 0.035, (SR + 0.06) * side, 1.5, 0.6, 0.9), c.m(side > 0 ? 0xff2020 : 0x20ff50, { glow: side > 0 ? 0xff2020 : 0x20ff50, gi: 0.6, rough: 0.2 }), null, 'Navigation light');
  });
})();

/* ---------- Landeklappen, Querruder, Störklappen ---------- */
c = comp({
  id: 'klappen', name: 'Flaps', short: 'Flaps', cat: 'Flight controls', ata: '27', color: 0x8ab4d8, cast: true, recv: true, anchor: [16.6, 1.4, 7.5],
  text: 'Four single-slotted Fowler flaps (two per side, inboard and outboard of the nacelle) extend aft and deflect down. They increase area and camber so that the Dash 8-400 can land at about 120 kt despite its fast cruise wing. They are driven hydraulically from system no. 1 and synchronised mechanically via shafts; the lever has the positions 0, 5, 10, 15 and 35.',
  facts: [['Settings', '0, 5, 10, 15, 35°'], ['Design', 'single-slotted, Fowler'], ['Drive', 'Hydraulics no. 1, drive unit in the fuselage, shafts and screwjacks'], ['Protection', 'Asymmetry shutoff']],
  parts: ['Inboard flap', 'Outboard flap', 'Flap tracks', 'Drive shaft']
});
(function () {
  const m = c.m(0xdfe2e5, paint({ rough: 0.45, side: T.DoubleSide })), mt = c.m(0xd9dcdf, paint({ rough: 0.5, side: T.DoubleSide }));
  SIDES.forEach(side => {
    [[1.47, 3.83, 'Inboard flap', []], [4.97, 10.83, 'Outboard flap', [7.20, 9.90]]].forEach(q => {
      const f0 = 0.71, sa = q[0], sb = q[1];
      const pA = foilPt(W, side > 0 ? sa : sb, f0 + 0.03, false, side), pB = foilPt(W, side > 0 ? sb : sa, f0 + 0.03, false, side);
      const pv = pivot(c.g, V(pA[0], pA[1], pA[2]), V(pB[0], pB[1], pB[2]));
      c.add(surfGeo(W, sa, sb, f0, side), m, pv.inner, q[2]);
      [sa + 0.08, sb - 0.08].forEach(s => c.add(wingRib(W, s, f0 + 0.015, 0.99, side), m, pv.inner, q[2]));
      ANIM.flaps.push({ p: pv, side, ch: W.ch((sa + sb) / 2) });
      /* Schienenverkleidungen: zwei grosse, kanuförmige Verkleidungen unter jeder Aussenklappe (innen laufen die Schienen in Rumpf und Gondel) */
      q[3].forEach(s => {
        const a = foilPt(W, s, 0.40, false, side), L = W.ch(s) * 0.60 + 0.32;
        c.add(loft(range(0, 1, 12).map(u => { const sh = Math.pow(Math.sin(PI * Math.pow(u, 0.72)), 0.8); return { x: a[0] + u * L, y0: a[1] - 0.03 - 0.25 * sh, y1: a[1] + 0.03, w: 0.025 + 0.085 * sh, z: s * side }; }), 2.2, 14), mt, null, 'Flap track');
      });
    });
  });
})();
c = comp({
  id: 'querruder', name: 'Aileron', short: 'Aileron', cat: 'Flight controls', ata: '27', color: 0x6fd0c0, cast: true, recv: true, anchor: [15.3, 2.2, 12.4],
  text: 'The ailerons sit outboard on the wing trailing edge and are moved mechanically via cables from the control wheel, without hydraulics. A geared tab on each aileron eases the control forces, and a trim tab on the right aileron holds the roll trim. Together with the roll spoilers they provide roll control. The thin rods at the trailing edge are static dischargers.',
  facts: [['Drive', 'mechanical, cables (no hydraulics)'], ['Aids', 'Trim and balance tabs'], ['Interaction', 'Roll spoilers from small deflection']],
  parts: ['Aileron', 'Geared tab', 'Trim tab', 'Static dischargers']
});
(function () {
  const m = c.m(0xdfe2e5, paint({ rough: 0.45, side: T.DoubleSide })), mSm = c.m(0x4d555d, MSEAM), mWk = c.m(0x202428, { metal: 0.2, rough: 0.6 });
  SIDES.forEach(side => {
    const sa = 11.02, sb = 13.48, f0 = 0.73;
    const pA = foilPt(W, side > 0 ? sa : sb, f0 + 0.04, true, side), pB = foilPt(W, side > 0 ? sb : sa, f0 + 0.04, true, side), qA = foilPt(W, side > 0 ? sa : sb, f0 + 0.04, false, side), qB = foilPt(W, side > 0 ? sb : sa, f0 + 0.04, false, side);
    const pv = pivot(c.g, V(pA[0], (pA[1] + qA[1]) / 2, pA[2]), V(pB[0], (pB[1] + qB[1]) / 2, pB[2]));
    c.add(surfGeo(W, sa, sb, f0, side), m, pv.inner, 'Aileron');
    [sa, sb].forEach(s => c.add(wingRib(W, s, f0 + 0.015, 0.99, side), m, pv.inner, 'Aileron'));
    /* Hilfsruder an der Hinterkante: innen die Getriebeklappe (geared tab), daneben die Trimmklappe (nur am rechten Querruder) */
    c.add(tabSeams(W, 11.10, 11.95, 0.90, side), mSm, pv.inner, 'Geared tab', { cast: false });
    if (side < 0) c.add(tabSeams(W, 12.00, 12.60, 0.90, side), mSm, pv.inner, 'Trim tab', { cast: false });
    c.add(wicks(W, [11.5, 12.3, 13.1], side), mWk, pv.inner, 'Static dischargers', { cast: false });
    ANIM.ail.push({ p: pv, side });
  });
})();
c = comp({
  id: 'spoiler', name: 'Spoilers', short: 'Spoiler', cat: 'Flight controls', ata: '27', color: 0xe0a060, cast: true, recv: true, anchor: [15.2, 2.1, 7.0],
  text: 'On the upper wing surface, outboard of each nacelle, there are two spoilers per side (inboard and outboard), four in total. In flight they work as roll spoilers: they only extend on the side of the down-going wing and assist the ailerons. After touchdown all four extend fully as lift dumpers (ground mode) so that the weight comes onto the wheels and the brakes work. The Dash 8-400 has no separate ground spoilers.',
  facts: [['Roll spoilers', '2 per side, hydraulic (system 1 inboard, system 2 outboard)'], ['Ground mode', 'all 4 extend at touchdown (lift dump)'], ['Above 170 kt', 'outboard spoilers locked out'], ['Controls', 'Spoiler Control Unit (SCU)']],
  parts: ['Inboard roll spoiler', 'Outboard roll spoiler']
});
(function () {
  const m = c.m(0xe4e7ea, paint({ rough: 0.45, side: T.DoubleSide }));
  SIDES.forEach(side => {
    [[5.30, 7.95, 'roll', 'Inboard roll spoiler'], [8.00, 10.65, 'roll', 'Outboard roll spoiler']].forEach(q => {
      const f0 = 0.55, f1 = 0.71, sa = q[0], sb = q[1];
      const pA = foilPt(W, side > 0 ? sa : sb, f0, true, side), pB = foilPt(W, side > 0 ? sb : sa, f0, true, side);
      const pv = pivot(c.g, V(pA[0], pA[1], pA[2]), V(pB[0], pB[1], pB[2]));
      const g = gridGeo(stepsBy(sa, sb, 0.3), range(0, 1, 8), (s, u) => { const p = foilPt(W, s, lerp(f0, f1 + 0.03, u), true, side); return [p[0], p[1] + 0.004, p[2]]; }, { flip: side < 0 });
      c.add(g, m, pv.inner, q[3]);
      c.add(gridGeo(stepsBy(sa, sb, 0.3), [0, 1], (s, v) => { const p = foilPt(W, s, f1 + 0.03, true, side); return [p[0], p[1] + 0.004 - v * 0.03, p[2]]; }, { flip: side > 0 }), m, pv.inner, q[3]);
      ANIM.spoil.push({ p: pv, side, kind: q[2], inner: q[3].indexOf('Inboard') >= 0 });
    });
  });
})();

/* ---------- Leitwerk (T-Leitwerk) ---------- */
/* Seitenflosse in (x, y), aus der Seitenansicht vermessen: h = Höhe über der Wurzel y 1.15; Vorderkante 29° gepfeilt,
   Hinterkante 19°. Das Höhenleitwerk sitzt 5,54 m über der Rumpfmitte; seine Hinterkante ist gerade, die Vorderkante 13° gepfeilt.
   Höhe nach dem Airport Planning Manual des Herstellers (D84APM, Bodenfreiheiten): Höhenleitwerk 7,82 bis 7,86 m und Spitze des
   Seitenleitwerks 8,21 bis 8,26 m über dem Boden, je nach Gewicht. Die Flosse ist deshalb 0,115 m höher als nach dem Foto vermessen
   und die Verkleidung oben 0,075 m höher; das Modell steht damit bei 7,86 m und 8,24 m. */
const VT = { base: 1.15, h: 4.39, le: h => 27.043 + h * 0.567, ch: h => 3.925 - 0.208 * h, th: 0.145 };
const HORN = 0.46;                                       // Breite des Hornausgleichs am Höhenruder
const HT = { le: s => 29.24 + s * 0.228, ch: s => 2.57 - 0.228 * s, y: s => VT.base + VT.h, th: () => 0.11, cam: 0, tip: 4.635 };
/* Rückengrat: ab der Flügelverkleidung rund 0,2 m über dem Rumpfrücken, ab x 22 mit 8° ansteigend in die Flossenvorderkante */
const DORS = pchip([[16.2, 1.52], [17.0, 1.54], [20.0, 1.56], [22.0, 1.62], [23.0, 1.72], [24.0, 1.85], [26.0, 2.13], [27.76, 2.40]]);
/* Rückenflosse: Band und Nachtblau laufen vom Rumpf weiter über den Grat (Textur in der Seitenansicht, x 16..28, y 1.0..2.7) */
const DTEX = (function () {
  const NX = LOW ? 1024 : 2048, NY = NX / 8, cvs = document.createElement('canvas'); cvs.width = NX; cvs.height = NY;
  const q = cvs.getContext('2d'), P = p => [(p[0] - 16) / 12 * NX, (1 - (p[1] - 1.0) / 1.7) * NY];
  const fill = (pts, col) => { q.beginPath(); pts.forEach((p, i) => { const r = P(p); if (i) q.lineTo(r[0], r[1]); else q.moveTo(r[0], r[1]); }); q.closePath(); q.fillStyle = col; q.fill(); };
  q.fillStyle = LIV.white; q.fillRect(0, 0, NX, NY);
  fill(LIVX.map(x => livUp(x)).concat(LIVX.slice().reverse().map(x => [x, LVH(x) - 0.04])), LIV.sky);
  fill(LIVX.map(x => [x, LVH(x)]).concat([[30, 3.3], [30, 0], [1.4, -2]]), LIV.night);
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
/* Seitenleitwerk-Textur: Nachtblau mit weissem Ring und AR-Monogramm */
const VTL = { xc: 30.10, yc: VT.base + 2.42, span: 2.30 };
const VTEX = (function () {
  const N = LOW ? 512 : 1024, cvs = document.createElement('canvas'); cvs.width = cvs.height = N;
  const q = cvs.getContext('2d'); q.fillStyle = LIV.tail; q.fillRect(0, 0, N, N);
  const cx = N / 2, cy = N / 2, R = N * 0.40;
  q.strokeStyle = '#fff'; q.lineWidth = N * 0.024; q.beginPath(); q.arc(cx, cy, R, 0, TAU); q.stroke();
  const h = R * 0.98, ox = cx + 0.02 * h, oy = cy + 0.5 * h, P = (x, y) => [ox + x * h, oy - y * h];
  q.lineWidth = 0.118 * h; q.lineJoin = 'miter'; q.miterLimit = 6; q.lineCap = 'butt';
  const line = pts => { q.beginPath(); pts.forEach((p, i) => { const r = P(p[0], p[1]); if (i) q.lineTo(r[0], r[1]); else q.moveTo(r[0], r[1]); }); q.stroke(); };
  line([[-0.60, 0], [-0.24, 1.0], [-0.11, 0]]);
  line([[-0.47, 0.34], [-0.15, 0.34]]);
  q.beginPath(); { const a = P(0.05, -0.0), b = P(0.05, 1.0), c1 = P(0.30, 1.0), r = 0.255 * h, m = P(0.30, 0.49);
    q.moveTo(a[0], a[1]); q.lineTo(b[0], b[1]); q.lineTo(c1[0], c1[1]); q.arc(m[0], m[1] - r, r, -PI / 2, PI / 2); const d = P(0.05, 0.49); q.lineTo(d[0], d[1]); } q.stroke();
  line([[0.25, 0.49], [0.55, 0]]);
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
const vtUV = (x, y, side) => [0.5 + side * (x - VTL.xc) / VTL.span, 0.5 + (y - VTL.yc) / VTL.span];
/* Punkt auf der Seitenflosse: h Höhe, f Tiefenanteil, side Seite */
function finPt(h, f, side, kTh) {
  const ch = VT.ch(h), t = VT.th * nacaT(f) * ch * (kTh == null ? 1 : kTh);
  return [VT.le(h) + f * ch, VT.base + h, t * side];
}
function finSurf(h0, h1, f0, f1, side, mapUV) {
  const us = range(0, 1, 22), hs = stepsBy(h0, h1, 0.25);
  const fOf = u => f0 + (f1 - f0) * (f0 === 0 ? 1 - Math.cos(u * PI / 2) : u);
  return gridGeo(hs, us, (h, u) => finPt(h, fOf(u), side), { flip: side > 0, uv: (h, u) => { const p = finPt(h, fOf(u), side); return vtUV(p[0], p[1], side); } });
}
c = comp({
  id: 'seitenleitwerk', name: 'Vertical tail', short: 'Vertical tail', cat: 'Structure', ata: '55', color: 0x1b2a4a, cast: true, recv: true, anchor: [29.4, 4.7, 0.3],
  text: 'The fin carries the horizontal tail on top (T-tail). This puts the horizontal tail outside the propeller slipstream and the wing downwash, which keeps longitudinal stability calm. At the front a dorsal fin is attached, which improves directional stability at large sideslip angles. The leading edge carries a de-icing boot.',
  facts: [['Design', 'T-tail, two-spar box'], ['Sweep', '29° at the leading edge'], ['Aircraft height', '8.34 m overall (manufacturer); fin tip 8.21 to 8.26 m above the ground, depending on weight']],
  parts: ['Fin', 'Dorsal fin', 'Fairing to the horizontal tail']
});
(function () {
  const m = c.m(0xffffff, paint({ map: VTEX })), mw = c.m(0x2a3448, { metal: 0.3, rough: 0.6 });
  SIDES.forEach(side => c.add(finSurf(0, VT.h, 0, 0.62, side), m, null, 'Fin'));
  c.add(gridGeo(stepsBy(0, VT.h, 0.3), [0, 1], (h, v) => { const p = finPt(h, 0.62, 1); return [p[0], p[1], lerp(p[2], -p[2], v)]; }), mw, null, 'Rear spar');
  /* Rückengrat und Rückenflosse: schmaler Grat auf dem Rumpfrücken, läuft ansteigend in die Flossenvorderkante */
  const secs = range(16.2, 27.76, 44).map(x => ({ x, y0: FT(x) - 0.30, y1: DORS(x), w: lerp(0.17, 0.05, sstep(18.5, 23.5, x)) }));
  c.add(loftOut(secs, 2.2, 16, p => [(p[0] - 16) / 12, (p[1] - 1.0) / 1.7]), c.m(0xffffff, paint({ map: DTEX, side: T.DoubleSide })), null, 'Dorsal fin');
  /* Übergang Seiten- zu Höhenleitwerk: spindelförmige Verkleidung von x 29,0 bis zum Flugzeugende bei 32,83 m */
  const bs = range(29.04, LEN, 26).map(x => { const u = (x - 29.04) / (LEN - 29.04), sh = Math.pow(Math.sin(PI * Math.pow(u, 0.62)), 0.75); return { x, y0: HT.y(0) - 0.03 - 0.25 * sh, y1: HT.y(0) + 0.03 + 0.355 * sh, w: 0.015 + 0.27 * sh }; });
  c.add(loft(bs, 2.1, 24), c.m(LIV.tail, paint({ side: T.DoubleSide })), null, 'Fairing');
})();
c = comp({
  id: 'hoehenleitwerk', name: 'Horizontal stabilizer', short: 'Horizontal stabilizer', cat: 'Structure', ata: '55', color: 0xb9c0c7, cast: true, recv: true, anchor: [31.4, 6.2, 3.4],
  text: 'The horizontal tail sits on top of the fin. The fixed stabiliser has no adjustable trimmable stabiliser as on large jets; trimming is done with trim tabs on the elevators. In cruise the T-tail sits cleanly in undisturbed air. In a stall at a very high angle of attack, however, it can get into the wing wake (deep stall), which is why the stick pusher warns and protects.',
  facts: [['Design', 'fixed stabiliser, T arrangement'], ['Trim', 'Trim tabs on the elevator'], ['Anti-ice', 'pneumatic boots on the leading edge']],
  parts: ['Horizontal stabiliser left', 'Horizontal stabiliser right', 'Rear spar']
});
(function () {
  const m = c.m(0xe4e7ea, paint({ rough: 0.45, side: T.DoubleSide })), mw = c.m(0x8d949b, { metal: 0.3, rough: 0.6 });
  /* Die Flosse endet HORN vor der Spitze: das äusserste Stück gehört als Hornausgleich zum Höhenruder (siehe dort) */
  SIDES.forEach(side => { c.add(wingSurf(HT, 0.0, HT.tip - HORN, 0.62, 0.25, side), m, null, 'Stabilizer'); c.add(wingWall(HT, 0.0, HT.tip - HORN, 0.62, side), mw, null, 'Rear spar');
    c.add(wingRib(HT, HT.tip - HORN, 0, 0.62, side), m, null, 'Stabilizer'); });
})();
c = comp({
  id: 'hoehenruder', name: 'Elevators', short: 'Elevators', cat: 'Flight controls', ata: '27', color: 0x9ad06f, cast: true, recv: true, anchor: [32.4, 6.1, 2.4],
  text: 'Two elevators, each with three hydraulic actuators (PCU) from systems 1, 2 and 3. The control column moves them via cables, and the actuators supply the force. If one side jams, the sides can be separated mechanically (pitch disconnect). Trim tabs on the elevator hold the pitch trim. At the tip each elevator reaches forward to the leading edge: this horn balance lies ahead of the hinge line and relieves the hinge moment.',
  facts: [['Drive', 'hydraulic, 3 PCUs per side'], ['Controls', 'Cables from the control columns'], ['Trim', 'Trim tabs, electric'], ['Balance', 'Horn balance at the tips'], ['Pitch Disconnect', 'separates left and right side']],
  parts: ['Left elevator', 'Right elevator', 'Horn balance', 'Trim tabs', 'Spring tabs', 'Static dischargers']
});
(function () {
  const m = c.m(0xdfe2e5, paint({ rough: 0.45, side: T.DoubleSide })), mSm = c.m(0x4d555d, MSEAM), mWk = c.m(0x202428, { metal: 0.2, rough: 0.6 });
  SIDES.forEach(side => {
    const sa = 0.24, sb = HT.tip - HORN + 0.02, f0 = 0.62;
    const a = foilPt(HT, side > 0 ? sa : sb, f0 + 0.04, true, side), b = foilPt(HT, side > 0 ? sb : sa, f0 + 0.04, true, side);
    const pv = pivot(c.g, V(a[0], HT.y(0) + 0.0, a[2]), V(b[0], HT.y(HT.tip) + 0.0, b[2]));
    c.add(surfGeo(HT, sa, sb, f0, side, 0.25), m, pv.inner, 'Elevators');
    c.add(wingRib(HT, sa, f0 + 0.015, 0.99, side), m, pv.inner, 'Elevators');
    /* Hornausgleich: das Ruder reicht an der Spitze bis zur Vorderkante vor (Fläche vor der Drehachse entlastet das Ruder) */
    c.add(wingSurf(HT, HT.tip - HORN + 0.02, HT.tip, 1, 0.1, side), m, pv.inner, 'Horn balance');
    c.add(wingRib(HT, HT.tip - HORN + 0.02, 0, 1, side), m, pv.inner, 'Horn balance');
    /* je Ruder zwei Hilfsklappen: innen die Trimmklappe, aussen die Federklappe */
    c.add(tabSeams(HT, 0.45, 1.75, 0.86, side), mSm, pv.inner, 'Trim tab', { cast: false });
    c.add(tabSeams(HT, 1.85, 3.10, 0.86, side), mSm, pv.inner, 'Spring tab', { cast: false });
    c.add(wicks(HT, [1.2, 2.4, 3.5, 4.45], side), mWk, pv.inner, 'Static dischargers', { cast: false });
    ANIM.elev.push({ p: pv, side });
  });
})();
c = comp({
  id: 'seitenruder', name: 'Rudder', short: 'Rudder', cat: 'Flight controls', ata: '27', color: 0xd06f9a, cast: true, recv: true, anchor: [31.3, 3.6, 0.3],
  text: 'The rudder is in two parts: a forward rudder hangs on the fin, and an aft rudder is hinged to it and deflects twice as far. This produces a lot of side force from a small area, important on engine failure (Vmca). Two hydraulic actuators from systems 1 and 2 drive it, and the pedals act via cables. The deflection is limited as speed increases.',
  facts: [['Design', 'Tandem rudder (forward and aft segment)'], ['Drive', '2 actuators, systems 1 and 2'], ['Limiting', 'speed-dependent'], ['Yaw damper', 'via the autopilot computer']],
  parts: ['Forward rudder', 'Aft rudder', 'Actuators']
});
(function () {
  const m = c.m(0xffffff, paint({ map: VTEX }));
  const segGeo = (f0, f1, side) => {
    const us = range(0, 1, 14), hs = stepsBy(0.12, VT.h - 0.24, 0.25);
    return gridGeo(hs, us, (h, u) => { const f = lerp(f0 + 0.008, f1, u), nose = Math.sqrt(clamp(u / 0.12, 0, 1)); return finPt(h, f, side, nose * 0.97); }, { flip: side > 0, uv: (h, u) => { const p = finPt(h, lerp(f0, f1, u), side); return vtUV(p[0], p[1], side); } });
  };
  const A = V(VT.le(0) + 0.63 * VT.ch(0), VT.base, 0), B = V(VT.le(VT.h) + 0.63 * VT.ch(VT.h), VT.base + VT.h, 0);
  const p1 = pivot(c.g, A, B);
  SIDES.forEach(side => c.add(segGeo(0.62, 0.83, side), m, p1.inner, 'Forward rudder'));
  /* Rückwand des vorderen Ruders: sonst sähe man durch den Spalt vor dem hinteren Ruder ins Leere */
  c.add(gridGeo(stepsBy(0.12, VT.h - 0.24, 0.3), [0, 1], (h, v) => { const q = finPt(h, 0.83, 1); return [q[0], q[1], lerp(q[2], -q[2], v)]; }), c.m(0x1a2238, { metal: 0.3, rough: 0.6 }), p1.inner, 'Forward rudder', { cast: false });
  const A2 = V(VT.le(0) + 0.835 * VT.ch(0), VT.base, 0), B2 = V(VT.le(VT.h) + 0.835 * VT.ch(VT.h), VT.base + VT.h, 0);
  const p2 = pivot(p1.inner, A2, B2);
  SIDES.forEach(side => c.add(segGeo(0.83, 1.0, side), m, p2.inner, 'Aft rudder'));
  c.add(merge([0.9, 2.0, 3.1].map(h => { const q = finPt(h, 1, 1); return rod(V(q[0] - 0.02, q[1], 0), V(q[0] + 0.15, q[1] - 0.01, 0), 0.004, 5, 0.002); })), c.m(0x202428, { metal: 0.2, rough: 0.6 }), p2.inner, 'Static dischargers', { cast: false });
  ANIM.rud.push({ p: p1, k: 1 }, { p: p2, k: 1 });
})();

/* ====================== TRIEBWERKSGONDELN ======================
   Aus der Seitenansicht vermessen: schlanke Gondel (1,55 m hoch, 1,0 m breit) mit gerader Unterkante, Oberkante auf Höhe
   der Flügelvorderkante; hinter dem Flügel läuft sie bis x 18,1 fast gleich hoch weiter und endet in der schräg
   angeschnittenen Abgasdüse mit spitzem Ende bei x 18,9. Vorn das Propellergetriebe mit Spinner, darunter der Kinn-Lufteinlauf. */
const XP = 11.145, YP = 0.99;                            // Propellerebene, Höhe der Propellerachse
const NACL = 7.78;                                      // Länge der Gondel ab Propellerebene
/* Schnitte: Abstand hinter der Propellerebene, Ober- und Unterkante relativ zur Propellerachse, halbe Breite */
const NAC = [[0.24, 0.49, -0.89, 0.41], [0.54, 0.57, -0.92, 0.44], [1.07, 0.605, -0.935, 0.46], [1.60, 0.615, -0.94, 0.475], [2.93, 0.627, -0.955, 0.50], [4.57, 0.59, -0.97, 0.51],
  [5.57, 0.47, -0.96, 0.50], [6.27, 0.41, -0.92, 0.47], [6.60, 0.38, -0.89, 0.44], [6.87, 0.315, -0.855, 0.40], [7.17, 0.09, -0.80, 0.33], [7.47, -0.17, -0.69, 0.24], [7.67, -0.35, -0.59, 0.15], [NACL, -0.465, -0.52, 0.06]
].map(q => ({ x: XP + q[0], y1: YP + q[1], y0: YP + q[2], w: q[3] }));
const nacFn = { y0: pchip(NAC.map(s => [s.x, s.y0])), y1: pchip(NAC.map(s => [s.x, s.y1])), w: pchip(NAC.map(s => [s.x, s.w])) };
const NDOOR = { x0: 14.35, xm: 15.85, x1: 17.90, a: 0.80 };   // vorn (am Bein) bleiben die Klappen offen, hinten schliessen sie nach dem Ausfahren
/* Punkt auf der Gondelhaut: a Umfangswinkel (0 = aussen links, PI/2 = oben, 3PI/2 = unten), off nach aussen */
function nacPt(x, a, z0, off) {
  const y0 = nacFn.y0(x), y1 = nacFn.y1(x), w = Math.max(0.01, nacFn.w(x)) + (off || 0), e = 2 / 2.7, hh = (y1 - y0) / 2 + (off || 0);
  return [x, (y0 + y1) / 2 + hh * spow(Math.sin(a), e), z0 + w * spow(Math.cos(a), e)];
}
c = comp({
  id: 'gondel', name: 'Engine nacelles', short: 'Nacelle', cat: 'Engines', ata: '54', color: 0xdfe3e6, cast: true, recv: true, clip: true, anchor: [XP + 2.2, YP - 1.0, ZN + 0.7],
  text: 'The long nacelle hangs under the wing and reaches far behind the wing trailing edge. At the front sits the propeller gearbox with the spinner, below it the chin air inlet, which leads the air via an S-duct to the core engine. The exhaust runs through a long jet pipe and exits at the rear end of the nacelle. Under the jet pipe is the well for the main landing gear, which retracts aft. The cowlings can be opened for maintenance; switched to transparent, the model shows the engine and gear well.',
  facts: [['Position', '4.40 m from the fuselage centre line'], ['Length', 'approx. 7.5 m from the propeller plane'], ['Contents', 'PW150A, gearbox, oil cooler, jet pipe, main landing gear'], ['Fire protection', 'Firewall, 2 extinguisher bottles']],
  parts: ['Inlet lip', 'Upper cowling', 'Side panels', 'Oil cooler exit flap', 'Exhaust nozzle', 'Gear doors']
});
(function () {
  const m2 = c.m(NIGHT, paint({ side: T.DoubleSide })), m = c.m(NIGHT, paint()), mIn = c.m(0x3b4047, { metal: 0.2, rough: 0.75, side: T.BackSide }), mi = c.m(0x1f2328, { metal: 0.4, rough: 0.6 }), mx = c.m(0x6a6f75, { metal: 0.85, rough: 0.35 }), mlip = c.m(0x15171a, { metal: 0.1, rough: 0.55 });
  const xa = NAC[0].x, xe = XP + NACL, xn = XP + 7.20;                 // ab xn blankes Metall: Abgasdüse
  const mN = c.m(0x8d9299, { metal: 0.85, rough: 0.38 }), mSeam = c.m(0x4a5a8c, { metal: 0, rough: 0.8, op: 0.75 });
  /* Weisser Ring mit AR-Monogramm auf beiden Seiten jeder Gondel (Folie knapp über der Haut) */
  const NLG = { dx: 3.27, dy: -0.04, r: 0.36 };
  const mLogo = (function () { const N = LOW ? 256 : 512, cvs = document.createElement('canvas'); cvs.width = cvs.height = N; livMono(cvs.getContext('2d'), N / 2, N / 2, N * 0.44, '#ffffff');
    const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; const mm = c.m(0xffffff, { map: t, metal: 0, rough: 0.7, side: T.DoubleSide, env: 0.3 });
    mm.transparent = true; mm.depthWrite = false; mm.polygonOffset = true; mm.polygonOffsetFactor = -2; mm.polygonOffsetUnits = -2; return mm; })();
  const xs = uniq(stepsBy(xa, xa + 1.2, 0.06).concat(stepsBy(xa + 1.2, xe - 1.2, 0.14), stepsBy(xe - 1.2, xe, 0.06), [NDOOR.x0, NDOOR.xm, NDOOR.x1, xn])), as = uniq(range(0, TAU, 56).concat([1.5 * PI - NDOOR.a, 1.5 * PI + NDOOR.a]));
  SIDES.forEach(side => {
    const z0 = ZN * side;
    const g = gridGeo(xs.filter(x => x <= xn + 1e-6), as, (x, a) => nacPt(x, a, z0), { seam: true, skip: (x0, x1, a0, a1) => x0 >= NDOOR.x0 - 1e-6 && x1 <= NDOOR.x1 + 1e-6 && a0 >= 1.5 * PI - NDOOR.a - 1e-6 && a1 <= 1.5 * PI + NDOOR.a + 1e-6 });
    c.add(g, m, null, 'Nacelle cowling'); c.add(g, mIn, null, 'Nacelle cowling, inside', { cast: false });
    c.add(gridGeo(xs.filter(x => x >= xn - 1e-6), as, (x, a) => nacPt(x, a, z0), { seam: true }), mN, null, 'Exhaust nozzle');
    /* Blechstösse der Verkleidung: Ringe an den Haubenteilungen, Längsfugen der seitlichen Wartungsklappen */
    const seams = [];
    [0.95, 2.55, 3.98].forEach(dx => seams.push(gridGeo([XP + dx - 0.006, XP + dx + 0.006], as, (x, a) => nacPt(x, a, z0, 0.0025))));
    [0.42, -0.55, PI - 0.42, PI + 0.55].forEach(a0 => seams.push(gridGeo(stepsBy(XP + 0.95, XP + 3.98, 0.15), [a0 - 0.008, a0 + 0.008], (x, a) => nacPt(x, a, z0, 0.0025))));
    c.add(merge(seams), mSeam, null, 'Nacelle cowling', { cast: false });
    [1, -1].forEach(face => {
      const xc = XP + NLG.dx, yM = x => (nacFn.y0(x) + nacFn.y1(x)) / 2, hh = x => (nacFn.y1(x) - nacFn.y0(x)) / 2, yc = yM(xc) + NLG.dy;
      const aOf = (x, y) => { const a = Math.asin(spow(clamp((y - yM(x)) / hh(x), -1, 1), 1.35)); return face > 0 ? a : PI - a; };
      c.add(gridGeo(range(xc - NLG.r, xc + NLG.r, 14), range(yc - NLG.r, yc + NLG.r, 14), (x, y) => nacPt(x, aOf(x, y), z0, 0.004),
        { uv: (x, y) => { const u = (x - xc) / (2 * NLG.r) + 0.5; return [face > 0 ? u : 1 - u, (y - yc) / (2 * NLG.r) + 0.5]; } }), mLogo, null, 'Nacelle cowling', { cast: false });
    });
    /* Stirnwand hinter dem Spinner */
    const yc0 = (nacFn.y0(xa) + nacFn.y1(xa)) / 2;
    c.add(gridGeo(range(0, 1, 3), as, (r, a) => { const p = nacPt(xa, a, z0); return [xa - 0.035 * (1 - r * r), lerp(yc0, p[1], r), lerp(z0, p[2], r)]; }, { flip: true }), m2, null, 'Nacelle cowling');
    c.add(place(new T.CircleGeometry(0.44, 36).rotateY(-PI / 2), xa - 0.05, YP, z0), mi, null, 'Gearbox housing');
    /* Kinn-Lufteinlauf: breites Oval unter dem Spinner mit schwarzer, enteister Lippe */
    const yi = YP - 0.655, ih = 0.22, iw = 0.38;
    const chin = [0.20, 0.27, 0.36, 0.52].map((dx, i) => ({ x: XP + dx, y0: yi - ih - 0.03 - i * 0.012, y1: yi + ih + 0.02 + i * 0.01, w: iw + 0.03 + i * 0.02, z: z0 }));
    c.add(loft(chin, 2.5, 28), m2, null, 'Inlet fairing');
    const lip = new T.TorusGeometry(1, 0.11, 10, 36); lip.scale(iw + 0.005, ih + 0.01, 0.36); lip.rotateY(PI / 2); lip.translate(XP + 0.21, yi - 0.005, z0);
    c.add(lip, mlip, null, 'Inlet lip (de-iced)');
    const hole = new T.CircleGeometry(1, 28); hole.scale(iw - 0.02, ih - 0.015, 1); hole.rotateY(-PI / 2); hole.translate(XP + 0.245, yi - 0.005, z0);
    c.add(hole, c.m(0x07080a, { metal: 0, rough: 0.9 }), null, 'Intake duct');
    /* Abgasdüse: schräg nach hinten oben angeschnittene Öffnung am Gondelende, innen dunkel */
    c.add(gridGeo(stepsBy(XP + 7.30, XP + 7.72, 0.06), range(PI / 2 - 0.80, PI / 2 + 0.80, 14), (x, a) => nacPt(x, a, z0, 0.004)), c.m(0x0b0c0e, { metal: 0.2, rough: 0.9 }), null, 'Exhaust nozzle', { cast: false });
    c.add(gridGeo(stepsBy(XP + 7.26, XP + 7.75, 0.06), [PI / 2 - 0.86, PI / 2 - 0.80, PI / 2 + 0.80, PI / 2 + 0.86], (x, a) => nacPt(x, a, z0, 0.006), { skip: (x0, x1, a0, a1) => a0 > PI / 2 - 0.81 && a1 < PI / 2 + 0.81 }), mx, null, 'Exhaust nozzle', { cast: false });
    /* Gondelrücken über dem Flügel: flache Verkleidung von der Vorderkante bis hinter den Hinterholm */
    { const le = W.le(ZN), ch = W.ch(ZN), up = x => foilPt(W, ZN, clamp((x - le) / ch, 0, 1), true, 1)[1];
      c.add(loft(range(le - 0.25, le + ch * 0.80, 18).map(x => { const u = (x - le + 0.25) / (ch * 0.80 + 0.25), sh = Math.pow(Math.sin(PI * Math.pow(u, 0.55)), 0.7); return { x, y0: up(x) - 0.22, y1: up(x) + 0.012 + 0.065 * sh, w: 0.05 + 0.41 * sh, z: z0 }; }), 2.4, 20), m2, null, 'Nacelle top'); }
    /* Auslass der Ölkühlerluft: kleine, hinten leicht geöffnete Klappe unter der Gondel hinter dem Kinn-Einlauf (Lage angenähert) */
    { const x0 = XP + 2.05, x1 = XP + 2.50, aa = [1.5 * PI - 0.24, 1.5 * PI + 0.24];
      c.add(gridGeo(range(x0, x1, 4), aa, (x, a) => nacPt(x, a, z0, 0.004 + 0.07 * (x - x0) / (x1 - x0)), { flip: true }), m2, null, 'Oil cooler exit flap', { cast: false });
      c.add(gridGeo([x1 - 0.14, x1 + 0.10], [aa[0] + 0.02, aa[1] - 0.02], (x, a) => nacPt(x, a, z0, 0.003), { flip: true }), c.m(0x08090b, { metal: 0, rough: 0.9 }), null, 'Oil cooler exit', { cast: false }); }
    /* Fahrwerkstüren unter der Gondel: das vordere Paar am Bein bleibt bei ausgefahrenem Fahrwerk offen,
       das lange hintere Paar öffnet nur während des Fahrens (seq) */
    [[NDOOR.x0, NDOOR.xm, false], [NDOOR.xm, NDOOR.x1, true]].forEach(seg => [1, -1].forEach(ds => {
      const ah = 1.5 * PI + ds * NDOOR.a, h0 = nacPt(seg[0], ah, z0), h1 = nacPt(seg[1], ah, z0);
      const pv = pivot(c.g, V(h0[0], h0[1], h0[2]), V(h1[0], h1[1], h1[2]));
      const g = gridGeo(stepsBy(seg[0] + 0.004, seg[1] - 0.004, 0.12), range(1.5 * PI, ah, 6), (x, a) => nacPt(x, a, z0, -0.004), { flip: ds < 0 });
      c.add(g, m, pv.inner, 'Gear door'); c.add(g, mIn, pv.inner, 'Gear door, inside', { cast: false });
      ANIM.mDoors.push({ p: pv, ds, seq: seg[2] });
    }));
  });
})();
