/* ====================== FLÜGEL, LEITWERK, GONDELN ====================== */
/* Profil: NACA-Vierziffer-Dicke mit leichter Wölbung; f = Anteil der Flügeltiefe, up = Ober- (true) oder Unterseite */
const nacaT = f => 5 * (0.2969 * Math.sqrt(Math.max(0, f)) - 0.126 * f - 0.3516 * f * f + 0.2843 * f * f * f - 0.1036 * f * f * f * f);
const camb = (f, m) => { const p = 0.4; return f < p ? m / (p * p) * (2 * p * f - f * f) : m / ((1 - p) * (1 - p)) * (1 - 2 * p + 2 * p * f - f * f); };
/* Tragflügel (aus der Draufsicht von unten vermessen): durchgehend gerade zugespitzt, Vorderkante 4,3° gepfeilt,
   Hinterkante 4,3° nach vorn laufend; Tiefe in der Mitte 3,30 m, an der Spitze 1,18 m (ergibt 63,6 m² bei 28,42 m Spannweite).
   Randkappe schräg geschnitten: die Vorderkante endet 0,5 m vor der Spitze. V-Form 2,3° ab der Gondel (am Boden gemessen). */
const SB = 4.95, ST = 14.21, ZN = 4.40, SR = 13.72;  // Knick aussen an der Gondel, Flügelspitze, Gondelmitte (seitlich), Beginn der Randkappe
const WLE = 13.42, WCR = 3.30, WCT = 1.176;          // Vorderkante in der Mitte, Flügeltiefe in der Mitte und an der Spitze
const wCh0 = s => lerp(WCR, WCT, s / ST), wRake = s => s > SR ? 0.90 * (s - SR) / (ST - SR) : 0;
const W = {
  le: s => WLE + 0.075 * s + wRake(s) * wCh0(s),
  ch: s => wCh0(s) * (1 - wRake(s)),
  y: s => 1.49 + (s > SB ? (s - SB) * Math.tan(2.3 * D2R) : 0),
  th: s => lerp(0.165, 0.13, clamp((s - 1) / 13, 0, 1)),
  cam: 0.022, tip: ST
};
const tipK = (F, s) => { const a = F.tip - 0.16; return s <= a ? 1 : Math.sqrt(Math.max(0, 1 - Math.pow((s - a) / 0.16, 2))); };
function foilPt(F, s, f, up, side) {
  const ch = F.ch(s), k = tipK(F, s), t = F.th(s) * nacaT(f) * k * (up ? 1 : -1);
  return [F.le(s) + f * ch + (1 - k) * 0.06 * ch, F.y(s) + ch * (camb(f, F.cam) * k + t), s * (side || 1)];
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
    return [F.le(s) + f * ch, F.y(s) + ch * (camb(f, F.cam) * k + t), s * side];
  };
  return gridGeo(ss, us, pt, { flip: side < 0 });
}
const WINGC = 0xe3e6e9;
c = comp({
  id: 'fluegel', name: 'Tragflügel', short: 'Flügel', cat: 'Struktur', ata: '57', color: WINGC, cast: true, recv: true, anchor: [14.6, 2.0, 9.5],
  text: 'Der Flügel der Dash 8-400 ist ein schlanker, gerader Schulterdecker-Flügel mit grosser Streckung. Er besteht aus einem durchgehenden Mittelkasten über dem Rumpf und zwei Aussenflügeln, die an der Gondel ansetzen. Der Holmkasten ist zugleich Integraltank. Vorn tragen Innen- und Aussenflügel pneumatische Enteisungsmatten (die schwarzen Streifen), hinten sitzen doppelt spaltige Landeklappen, aussen die Querruder und oben die Störklappen.',
  facts: [['Spannweite', '28,42 m'], ['Flügelfläche', '63,1 m²'], ['Streckung', 'ca. 12,8'], ['Pfeilung', 'Vorderkante 4°, Viertellinie praktisch gerade'], ['Zuspitzung', '3,30 m in der Mitte, 1,18 m an der Spitze'], ['V-Form', 'aussen ca. 2,5°'], ['Bauart', 'Zweiholmkasten, Integraltanks']],
  parts: ['Mittelkasten', 'Innenflügel', 'Aussenflügel', 'Hinterholm', 'Flügelspitze', 'Positionslichter']
});
const ZONES = [[0.95, 1.45, 1], [1.45, 3.85, 0.71, 'fi'], [3.85, 4.95, 1], [4.95, 10.85, 0.71, 'fo'], [10.85, 11.00, 1], [11.00, 13.50, 0.73, 'ail'], [13.50, ST, 1]];
(function () {
  const m = c.m(WINGC, paint({ rough: 0.45, side: T.DoubleSide })), mw = c.m(0x8d949b, { metal: 0.3, rough: 0.6 });
  SIDES.forEach(side => {
    ZONES.forEach(zn => {
      c.add(wingSurf(W, zn[0], zn[1], zn[2], 0.25, side, 0), m, null, zn[3] ? 'Flügelkasten' : 'Flügel');
      if (zn[2] < 1) {
        c.add(wingWall(W, zn[0], zn[1], zn[2], side), mw, null, 'Hinterholm');
        c.add(wingRib(W, zn[0], zn[2], 1, side), mw, null, 'Endrippe'); c.add(wingRib(W, zn[1], zn[2], 1, side), mw, null, 'Endrippe');
      }
    });
    /* Positionslichter an der Spitze: links rot, rechts grün */
    c.add(sph(0.05, W.le(SR + 0.06) + 0.03, W.y(SR) + 0.035, (SR + 0.06) * side, 1.5, 0.6, 0.9), c.m(side > 0 ? 0xff2020 : 0x20ff50, { glow: side > 0 ? 0xff2020 : 0x20ff50, gi: 0.6, rough: 0.2 }), null, 'Positionslicht');
  });
})();

/* ---------- Landeklappen, Querruder, Störklappen ---------- */
c = comp({
  id: 'klappen', name: 'Landeklappen', short: 'Klappen', cat: 'Flugsteuerung', ata: '27', color: 0x8ab4d8, cast: true, recv: true, anchor: [16.6, 1.4, 7.5],
  text: 'Vier doppelt spaltige Fowler-Klappen (je zwei pro Seite, innen und aussen der Gondel) fahren nach hinten aus und klappen ab. Sie vergrössern Fläche und Wölbung, damit die Dash 8-400 trotz ihres schnellen Reiseflügels mit rund 120 kt landen kann. Angetrieben werden sie hydraulisch aus System Nr. 1, mechanisch über Wellen synchronisiert; der Hebel hat die Stufen 0, 5, 10, 15 und 35.',
  facts: [['Stellungen', '0, 5, 10, 15, 35°'], ['Bauart', 'doppelt spaltig, Fowler'], ['Antrieb', 'Hydraulik Nr. 1, Antriebseinheit im Rumpf, Wellen und Spindeln'], ['Schutz', 'Asymmetrie-Abschaltung']],
  parts: ['Innenklappe', 'Aussenklappe', 'Klappenschienen', 'Antriebswelle']
});
(function () {
  const m = c.m(0xdfe2e5, paint({ rough: 0.45, side: T.DoubleSide })), mt = c.m(0xd9dcdf, paint({ rough: 0.5, side: T.DoubleSide }));
  SIDES.forEach(side => {
    [[1.47, 3.83, 'Innenklappe', []], [4.97, 10.83, 'Aussenklappe', [7.20, 9.90]]].forEach(q => {
      const f0 = 0.71, sa = q[0], sb = q[1];
      const pA = foilPt(W, side > 0 ? sa : sb, f0 + 0.03, false, side), pB = foilPt(W, side > 0 ? sb : sa, f0 + 0.03, false, side);
      const pv = pivot(c.g, V(pA[0], pA[1], pA[2]), V(pB[0], pB[1], pB[2]));
      c.add(surfGeo(W, sa, sb, f0, side), m, pv.inner, q[2]);
      [sa + 0.08, sb - 0.08].forEach(s => c.add(wingRib(W, s, f0 + 0.015, 0.99, side), m, pv.inner, q[2]));
      /* Vorflügelchen der Doppelspaltklappe (Vane): fährt mit */
      ANIM.flaps.push({ p: pv, side, ch: W.ch((sa + sb) / 2) });
      /* Schienenverkleidungen: zwei grosse, kanuförmige Verkleidungen unter jeder Aussenklappe (innen laufen die Schienen in Rumpf und Gondel) */
      q[3].forEach(s => {
        const a = foilPt(W, s, 0.40, false, side), L = W.ch(s) * 0.60 + 0.32;
        c.add(loft(range(0, 1, 12).map(u => { const sh = Math.pow(Math.sin(PI * Math.pow(u, 0.72)), 0.8); return { x: a[0] + u * L, y0: a[1] - 0.03 - 0.25 * sh, y1: a[1] + 0.03, w: 0.025 + 0.085 * sh, z: s * side }; }), 2.2, 14), mt, null, 'Klappenschiene');
      });
    });
  });
})();
c = comp({
  id: 'querruder', name: 'Querruder', short: 'Querruder', cat: 'Flugsteuerung', ata: '27', color: 0x6fd0c0, cast: true, recv: true, anchor: [15.3, 2.2, 12.4],
  text: 'Die Querruder sitzen aussen an der Flügelhinterkante und werden mechanisch über Seilzüge vom Steuerhorn bewegt, ohne Hydraulik. Trimmklappen an den Querrudern erleichtern die Steuerkräfte. Zusammen mit den Roll-Störklappen ergeben sie die Rollsteuerung.',
  facts: [['Antrieb', 'mechanisch, Seilzüge (keine Hydraulik)'], ['Hilfen', 'Trimm- und Ausgleichsklappen'], ['Zusammenspiel', 'Roll-Störklappen ab kleinem Ausschlag']],
  parts: ['Querruder', 'Trimmklappe', 'Ruderscharniere']
});
(function () {
  const m = c.m(0xdfe2e5, paint({ rough: 0.45, side: T.DoubleSide }));
  SIDES.forEach(side => {
    const sa = 11.02, sb = 13.48, f0 = 0.73;
    const pA = foilPt(W, side > 0 ? sa : sb, f0 + 0.04, true, side), pB = foilPt(W, side > 0 ? sb : sa, f0 + 0.04, true, side), qA = foilPt(W, side > 0 ? sa : sb, f0 + 0.04, false, side), qB = foilPt(W, side > 0 ? sb : sa, f0 + 0.04, false, side);
    const pv = pivot(c.g, V(pA[0], (pA[1] + qA[1]) / 2, pA[2]), V(pB[0], (pB[1] + qB[1]) / 2, pB[2]));
    c.add(surfGeo(W, sa, sb, f0, side), m, pv.inner, 'Querruder');
    [sa, sb].forEach(s => c.add(wingRib(W, s, f0 + 0.015, 0.99, side), m, pv.inner, 'Querruder'));
    ANIM.ail.push({ p: pv, side });
  });
})();
c = comp({
  id: 'spoiler', name: 'Störklappen', short: 'Spoiler', cat: 'Flugsteuerung', ata: '27', color: 0xe0a060, cast: true, recv: true, anchor: [15.2, 2.1, 7.0],
  text: 'Auf der Flügeloberseite liegen pro Seite zwei Roll-Störklappen (innen und aussen) und eine Boden-Störklappe. Die Roll-Störklappen fahren nur auf der Seite des abwärts gehenden Flügels aus und unterstützen die Querruder. Nach dem Aufsetzen fahren alle Störklappen als Lift Dumper aus, damit das Gewicht auf die Räder kommt und die Bremsen wirken.',
  facts: [['Roll-Störklappen', '2 pro Seite, hydraulisch (System 1 innen, System 2 aussen)'], ['Boden-Störklappen', '1 pro Seite, nur am Boden'], ['Steuerung', 'Spoiler Control Unit (SCU)']],
  parts: ['Roll-Störklappe innen', 'Roll-Störklappe aussen', 'Boden-Störklappe']
});
(function () {
  const m = c.m(0xe4e7ea, paint({ rough: 0.45, side: T.DoubleSide }));
  SIDES.forEach(side => {
    [[5.30, 7.95, 'roll', 'Roll-Störklappe innen'], [8.00, 10.65, 'roll', 'Roll-Störklappe aussen'], [1.60, 3.70, 'gnd', 'Boden-Störklappe']].forEach(q => {
      const f0 = 0.55, f1 = 0.71, sa = q[0], sb = q[1];
      const pA = foilPt(W, side > 0 ? sa : sb, f0, true, side), pB = foilPt(W, side > 0 ? sb : sa, f0, true, side);
      const pv = pivot(c.g, V(pA[0], pA[1], pA[2]), V(pB[0], pB[1], pB[2]));
      const g = gridGeo(stepsBy(sa, sb, 0.3), range(0, 1, 8), (s, u) => { const p = foilPt(W, s, lerp(f0, f1 + 0.03, u), true, side); return [p[0], p[1] + 0.004, p[2]]; }, { flip: side < 0 });
      c.add(g, m, pv.inner, q[3]);
      c.add(gridGeo(stepsBy(sa, sb, 0.3), [0, 1], (s, v) => { const p = foilPt(W, s, f1 + 0.03, true, side); return [p[0], p[1] + 0.004 - v * 0.03, p[2]]; }, { flip: side > 0 }), m, pv.inner, q[3]);
      ANIM.spoil.push({ p: pv, side, kind: q[2], inner: q[3].indexOf('innen') > 0 });
    });
  });
})();

/* ---------- Leitwerk (T-Leitwerk) ---------- */
/* Seitenflosse in (x, y), aus der Seitenansicht vermessen: h = Höhe über der Wurzel y 1.15; Vorderkante 29° gepfeilt,
   Hinterkante 19°. Das Höhenleitwerk sitzt 5,43 m über der Rumpfmitte; seine Hinterkante ist gerade, die Vorderkante 13° gepfeilt. */
const VT = { base: 1.15, h: 4.275, le: h => 27.043 + h * 0.567, ch: h => 3.925 - 0.208 * h, th: 0.145 };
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
  id: 'seitenleitwerk', name: 'Seitenleitwerk', short: 'Seitenleitwerk', cat: 'Struktur', ata: '55', color: 0x1b2a4a, cast: true, recv: true, anchor: [29.4, 4.7, 0.3],
  text: 'Die Seitenflosse trägt oben das Höhenleitwerk (T-Leitwerk). Dadurch liegt das Höhenleitwerk ausserhalb des Propellerstrahls und des Flügelabwinds, was die Längsstabilität ruhig macht. Vorn ist eine Rückenflosse angesetzt, die bei grossem Schiebewinkel die Richtungsstabilität verbessert. Die Vorderkante trägt eine Enteisungsmatte.',
  facts: [['Bauart', 'T-Leitwerk, Zweiholmkasten'], ['Pfeilung', '29° an der Vorderkante'], ['Flugzeughöhe', '8,34 m über dem Boden']],
  parts: ['Seitenflosse', 'Rückenflosse', 'Übergangsverkleidung zum Höhenleitwerk']
});
(function () {
  const m = c.m(0xffffff, paint({ map: VTEX })), mw = c.m(0x2a3448, { metal: 0.3, rough: 0.6 });
  SIDES.forEach(side => c.add(finSurf(0, VT.h, 0, 0.62, side), m, null, 'Seitenflosse'));
  c.add(gridGeo(stepsBy(0, VT.h, 0.3), [0, 1], (h, v) => { const p = finPt(h, 0.62, 1); return [p[0], p[1], lerp(p[2], -p[2], v)]; }), mw, null, 'Hinterholm');
  /* Rückengrat und Rückenflosse: schmaler Grat auf dem Rumpfrücken, läuft ansteigend in die Flossenvorderkante */
  const secs = range(16.2, 27.76, 44).map(x => ({ x, y0: FT(x) - 0.30, y1: DORS(x), w: lerp(0.17, 0.05, sstep(18.5, 23.5, x)) }));
  c.add(loftOut(secs, 2.2, 16, p => [(p[0] - 16) / 12, (p[1] - 1.0) / 1.7]), c.m(0xffffff, paint({ map: DTEX, side: T.DoubleSide })), null, 'Rückenflosse');
  /* Übergang Seiten- zu Höhenleitwerk: spindelförmige Verkleidung von x 29,0 bis zum Flugzeugende bei 32,83 m */
  const bs = range(29.04, LEN, 26).map(x => { const u = (x - 29.04) / (LEN - 29.04), sh = Math.pow(Math.sin(PI * Math.pow(u, 0.62)), 0.75); return { x, y0: HT.y(0) - 0.03 - 0.25 * sh, y1: HT.y(0) + 0.03 + 0.28 * sh, w: 0.015 + 0.27 * sh }; });
  c.add(loft(bs, 2.1, 24), c.m(LIV.tail, paint({ side: T.DoubleSide })), null, 'Übergangsverkleidung');
})();
c = comp({
  id: 'hoehenleitwerk', name: 'Höhenleitwerk', short: 'Höhenleitwerk', cat: 'Struktur', ata: '55', color: 0xb9c0c7, cast: true, recv: true, anchor: [31.4, 6.2, 3.4],
  text: 'Das Höhenleitwerk sitzt oben auf der Seitenflosse. Die feste Flosse hat keine verstellbare Trimmflosse wie bei grossen Jets; getrimmt wird mit Trimmklappen an den Höhenrudern. Das T-Leitwerk liegt im Reiseflug sauber in ungestörter Luft. Im überzogenen Flug mit sehr hohem Anstellwinkel kann es aber in den Nachlauf des Flügels geraten (Deep Stall), deshalb warnt und schützt der Stick Pusher.',
  facts: [['Bauart', 'feste Flosse, T-Anordnung'], ['Trimmung', 'Trimmklappen am Höhenruder'], ['Enteisung', 'pneumatische Matten an der Vorderkante']],
  parts: ['Höhenflosse links', 'Höhenflosse rechts', 'Hinterholm']
});
(function () {
  const m = c.m(0xe4e7ea, paint({ rough: 0.45, side: T.DoubleSide })), mw = c.m(0x8d949b, { metal: 0.3, rough: 0.6 });
  SIDES.forEach(side => { c.add(wingSurf(HT, 0.0, HT.tip, 0.62, 0.25, side), m, null, 'Höhenflosse'); c.add(wingWall(HT, 0.0, HT.tip - 0.16, 0.62, side), mw, null, 'Hinterholm'); });
})();
c = comp({
  id: 'hoehenruder', name: 'Höhenruder', short: 'Höhenruder', cat: 'Flugsteuerung', ata: '27', color: 0x9ad06f, cast: true, recv: true, anchor: [32.4, 6.1, 2.4],
  text: 'Zwei Höhenruder, jedes mit drei hydraulischen Stellzylindern (PCU) aus den Systemen 1, 2 und 3. Die Steuersäule bewegt sie über Seilzüge, die Stellzylinder liefern die Kraft. Klemmt eine Seite, lassen sich die Seiten mechanisch trennen (Pitch Disconnect). Trimmklappen am Ruder halten die Längstrimmung.',
  facts: [['Antrieb', 'hydraulisch, 3 PCU je Seite'], ['Steuerung', 'Seilzüge von den Steuersäulen'], ['Trimmung', 'Trimmklappen, elektrisch'], ['Pitch Disconnect', 'trennt linke und rechte Seite']],
  parts: ['Höhenruder links', 'Höhenruder rechts', 'Trimmklappen', 'Stellzylinder']
});
(function () {
  const m = c.m(0xdfe2e5, paint({ rough: 0.45, side: T.DoubleSide }));
  SIDES.forEach(side => {
    const sa = 0.24, sb = HT.tip - 0.12, f0 = 0.62;
    const a = foilPt(HT, side > 0 ? sa : sb, f0 + 0.04, true, side), b = foilPt(HT, side > 0 ? sb : sa, f0 + 0.04, true, side);
    const pv = pivot(c.g, V(a[0], HT.y(0) + 0.0, a[2]), V(b[0], HT.y(HT.tip) + 0.0, b[2]));
    c.add(surfGeo(HT, sa, sb, f0, side, 0.25), m, pv.inner, 'Höhenruder');
    [sa, sb].forEach(s => c.add(wingRib(HT, s, f0 + 0.015, 0.99, side), m, pv.inner, 'Höhenruder'));
    ANIM.elev.push({ p: pv, side });
  });
})();
c = comp({
  id: 'seitenruder', name: 'Seitenruder', short: 'Seitenruder', cat: 'Flugsteuerung', ata: '27', color: 0xd06f9a, cast: true, recv: true, anchor: [31.3, 3.6, 0.3],
  text: 'Das Seitenruder ist zweiteilig: Ein vorderes Ruder hängt an der Flosse, ein hinteres Ruder ist daran angelenkt und schlägt doppelt so weit aus. So entsteht viel Seitenkraft auf kleiner Fläche, wichtig bei Triebwerksausfall (Vmca). Zwei hydraulische Stellzylinder aus den Systemen 1 und 2 treiben es an, die Pedale wirken über Seilzüge. Der Ausschlag wird mit zunehmender Fahrt begrenzt.',
  facts: [['Bauart', 'Tandem-Ruder (vorderes und hinteres Segment)'], ['Antrieb', '2 Stellzylinder, Systeme 1 und 2'], ['Begrenzung', 'fahrtabhängig'], ['Gierdämpfer', 'über Autopilot-Rechner']],
  parts: ['Vorderes Ruder', 'Hinteres Ruder', 'Stellzylinder']
});
(function () {
  const m = c.m(0xffffff, paint({ map: VTEX }));
  const segGeo = (f0, f1, side) => {
    const us = range(0, 1, 14), hs = stepsBy(0.12, VT.h - 0.24, 0.25);
    return gridGeo(hs, us, (h, u) => { const f = lerp(f0 + 0.008, f1, u), nose = Math.sqrt(clamp(u / 0.12, 0, 1)); return finPt(h, f, side, nose * 0.97); }, { flip: side > 0, uv: (h, u) => { const p = finPt(h, lerp(f0, f1, u), side); return vtUV(p[0], p[1], side); } });
  };
  const A = V(VT.le(0) + 0.63 * VT.ch(0), VT.base, 0), B = V(VT.le(VT.h) + 0.63 * VT.ch(VT.h), VT.base + VT.h, 0);
  const p1 = pivot(c.g, A, B);
  SIDES.forEach(side => c.add(segGeo(0.62, 0.83, side), m, p1.inner, 'Vorderes Ruder'));
  const A2 = V(VT.le(0) + 0.835 * VT.ch(0), VT.base, 0), B2 = V(VT.le(VT.h) + 0.835 * VT.ch(VT.h), VT.base + VT.h, 0);
  const p2 = pivot(p1.inner, A2, B2);
  SIDES.forEach(side => c.add(segGeo(0.83, 1.0, side), m, p2.inner, 'Hinteres Ruder'));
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
  id: 'gondel', name: 'Triebwerksgondeln', short: 'Gondel', cat: 'Triebwerke', ata: '54', color: 0xdfe3e6, cast: true, recv: true, clip: true, anchor: [XP + 2.2, YP - 1.0, ZN + 0.7],
  text: 'Die lange Gondel hängt unter dem Flügel und reicht weit hinter die Flügelhinterkante. Vorn sitzt das Propellergetriebe mit dem Spinner, darunter der Kinn-Lufteinlauf, der die Luft über einen S-Kanal zum Kerntriebwerk führt. Das Abgas läuft durch ein langes Strahlrohr und tritt am hinteren Ende der Gondel aus. Unter dem Strahlrohr liegt der Schacht für das Hauptfahrwerk, das nach hinten einfährt. Die Verkleidungen lassen sich für die Wartung aufklappen; durchsichtig geschaltet zeigt das Modell Triebwerk und Fahrwerksschacht.',
  facts: [['Lage', '4,40 m neben der Rumpfmitte'], ['Länge', 'ca. 7,5 m ab Propellerebene'], ['Inhalt', 'PW150A, Getriebe, Ölkühler, Strahlrohr, Hauptfahrwerk'], ['Brandschutz', 'Brandschott, 2 Löschflaschen']],
  parts: ['Einlauflippe', 'Obere Verkleidung', 'Seitenklappen', 'Abgasdüse', 'Fahrwerkstüren']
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
    c.add(g, m, null, 'Gondelverkleidung'); c.add(g, mIn, null, 'Gondelverkleidung, Innenseite', { cast: false });
    c.add(gridGeo(xs.filter(x => x >= xn - 1e-6), as, (x, a) => nacPt(x, a, z0), { seam: true }), mN, null, 'Abgasdüse');
    /* Blechstösse der Verkleidung: Ringe an den Haubenteilungen, Längsfugen der seitlichen Wartungsklappen */
    const seams = [];
    [0.95, 2.55, 3.98].forEach(dx => seams.push(gridGeo([XP + dx - 0.006, XP + dx + 0.006], as, (x, a) => nacPt(x, a, z0, 0.0025))));
    [0.42, -0.55, PI - 0.42, PI + 0.55].forEach(a0 => seams.push(gridGeo(stepsBy(XP + 0.95, XP + 3.98, 0.15), [a0 - 0.008, a0 + 0.008], (x, a) => nacPt(x, a, z0, 0.0025))));
    c.add(merge(seams), mSeam, null, 'Gondelverkleidung', { cast: false });
    [1, -1].forEach(face => {
      const xc = XP + NLG.dx, yM = x => (nacFn.y0(x) + nacFn.y1(x)) / 2, hh = x => (nacFn.y1(x) - nacFn.y0(x)) / 2, yc = yM(xc) + NLG.dy;
      const aOf = (x, y) => { const a = Math.asin(spow(clamp((y - yM(x)) / hh(x), -1, 1), 1.35)); return face > 0 ? a : PI - a; };
      c.add(gridGeo(range(xc - NLG.r, xc + NLG.r, 14), range(yc - NLG.r, yc + NLG.r, 14), (x, y) => nacPt(x, aOf(x, y), z0, 0.004),
        { uv: (x, y) => { const u = (x - xc) / (2 * NLG.r) + 0.5; return [face > 0 ? u : 1 - u, (y - yc) / (2 * NLG.r) + 0.5]; } }), mLogo, null, 'Gondelverkleidung', { cast: false });
    });
    /* Stirnwand hinter dem Spinner */
    const yc0 = (nacFn.y0(xa) + nacFn.y1(xa)) / 2;
    c.add(gridGeo(range(0, 1, 3), as, (r, a) => { const p = nacPt(xa, a, z0); return [xa - 0.035 * (1 - r * r), lerp(yc0, p[1], r), lerp(z0, p[2], r)]; }, { flip: true }), m2, null, 'Gondelverkleidung');
    c.add(place(new T.CircleGeometry(0.44, 36).rotateY(-PI / 2), xa - 0.05, YP, z0), mi, null, 'Getriebegehäuse');
    /* Kinn-Lufteinlauf: breites Oval unter dem Spinner mit schwarzer, enteister Lippe */
    const yi = YP - 0.655, ih = 0.22, iw = 0.38;
    const chin = [0.20, 0.27, 0.36, 0.52].map((dx, i) => ({ x: XP + dx, y0: yi - ih - 0.03 - i * 0.012, y1: yi + ih + 0.02 + i * 0.01, w: iw + 0.03 + i * 0.02, z: z0 }));
    c.add(loft(chin, 2.5, 28), m2, null, 'Einlaufverkleidung');
    const lip = new T.TorusGeometry(1, 0.11, 10, 36); lip.scale(iw + 0.005, ih + 0.01, 0.36); lip.rotateY(PI / 2); lip.translate(XP + 0.21, yi - 0.005, z0);
    c.add(lip, mlip, null, 'Einlauflippe (enteist)');
    const hole = new T.CircleGeometry(1, 28); hole.scale(iw - 0.02, ih - 0.015, 1); hole.rotateY(-PI / 2); hole.translate(XP + 0.245, yi - 0.005, z0);
    c.add(hole, c.m(0x07080a, { metal: 0, rough: 0.9 }), null, 'Einlaufkanal');
    /* Abgasdüse: schräg nach hinten oben angeschnittene Öffnung am Gondelende, innen dunkel */
    c.add(gridGeo(stepsBy(XP + 7.30, XP + 7.72, 0.06), range(PI / 2 - 0.80, PI / 2 + 0.80, 14), (x, a) => nacPt(x, a, z0, 0.004)), c.m(0x0b0c0e, { metal: 0.2, rough: 0.9 }), null, 'Abgasdüse', { cast: false });
    c.add(gridGeo(stepsBy(XP + 7.26, XP + 7.75, 0.06), [PI / 2 - 0.86, PI / 2 - 0.80, PI / 2 + 0.80, PI / 2 + 0.86], (x, a) => nacPt(x, a, z0, 0.006), { skip: (x0, x1, a0, a1) => a0 > PI / 2 - 0.81 && a1 < PI / 2 + 0.81 }), mx, null, 'Abgasdüse', { cast: false });
    /* Gondelrücken über dem Flügel: flache Verkleidung von der Vorderkante bis hinter den Hinterholm */
    { const le = W.le(ZN), ch = W.ch(ZN), up = x => foilPt(W, ZN, clamp((x - le) / ch, 0, 1), true, 1)[1];
      c.add(loft(range(le - 0.25, le + ch * 0.80, 18).map(x => { const u = (x - le + 0.25) / (ch * 0.80 + 0.25), sh = Math.pow(Math.sin(PI * Math.pow(u, 0.55)), 0.7); return { x, y0: up(x) - 0.22, y1: up(x) + 0.012 + 0.065 * sh, w: 0.05 + 0.41 * sh, z: z0 }; }), 2.4, 20), m2, null, 'Gondelrücken'); }
    /* Fahrwerkstüren unter der Gondel: das vordere Paar am Bein bleibt bei ausgefahrenem Fahrwerk offen,
       das lange hintere Paar öffnet nur während des Fahrens (seq) */
    [[NDOOR.x0, NDOOR.xm, false], [NDOOR.xm, NDOOR.x1, true]].forEach(seg => [1, -1].forEach(ds => {
      const ah = 1.5 * PI + ds * NDOOR.a, h0 = nacPt(seg[0], ah, z0), h1 = nacPt(seg[1], ah, z0);
      const pv = pivot(c.g, V(h0[0], h0[1], h0[2]), V(h1[0], h1[1], h1[2]));
      const g = gridGeo(stepsBy(seg[0] + 0.004, seg[1] - 0.004, 0.12), range(1.5 * PI, ah, 6), (x, a) => nacPt(x, a, z0, -0.004), { flip: ds < 0 });
      c.add(g, m, pv.inner, 'Fahrwerkstür'); c.add(g, mIn, pv.inner, 'Fahrwerkstür, Innenseite', { cast: false });
      ANIM.mDoors.push({ p: pv, ds, seq: seg[2] });
    }));
  });
})();
