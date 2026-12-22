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


/* Normalen an den Stössen zusammengesetzter Netze angleichen: Ecken am selben Ort, deren Normalen weniger als acos(cmin) auseinander liegen,
   bekommen die gemittelte Normale. So zeichnen sich die Abschnittsgrenzen des Flügels nicht als Kanten ab; scharfe Kanten bleiben. */
function weldN(g, cmin) {
  const p = g.attributes.position, n = g.attributes.normal, map = new Map(), a = V(), b = V();
  for (let i = 0; i < p.count; i++) { const k = Math.round(p.getX(i) * 2000) + '_' + Math.round(p.getY(i) * 2000) + '_' + Math.round(p.getZ(i) * 2000); const l = map.get(k); if (l) l.push(i); else map.set(k, [i]); }
  const out = new Float32Array(n.array);
  map.forEach(l => { if (l.length < 2) return; l.forEach(i => { a.fromBufferAttribute(n, i); const s = a.clone(); l.forEach(j => { if (j !== i) { b.fromBufferAttribute(n, j); if (a.dot(b) > cmin) s.add(b); } }); s.normalize(); out[i * 3] = s.x; out[i * 3 + 1] = s.y; out[i * 3 + 2] = s.z; }); });
  n.array.set(out); n.needsUpdate = true; return g;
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
  x.strokeStyle = 'rgba(70,80,92,.13)'; x.lineWidth = N / 1024 * 1.2;   // Rippen- und Holmnähte nur angedeutet: am lackierten Flügel sieht man sie kaum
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
  id: 'fluegel', name: 'Wing', short: 'Wing', cat: 'Structure', ata: '57', color: 0xc3c8cd, cast: true, recv: true, anchor: [42, 0.2, 20],
  text: 'For the 747-8 Boeing redesigned the wing of the 747-400: it is thicker, has a new aerofoil and a raked wingtip instead of winglets. This raised the span to 68.40 m and the area to 554 m². Spars and skins are still aluminium; flaps, spoilers and ailerons are partly composite. Two engines hang under each wing; the wing box is also a tank.',
  facts: [['Wingspan', '68.40 m (747-400: 64.4 m)'], ['Wing area', '554 m²'], ['Sweep', '37.5° at 25% chord'], ['Dihedral', 'about 7°'], ['Material', 'Aluminium, control surfaces partly CFRP']],
  parts: ['Wing box', 'Fixed leading edge', 'Trailing edge', 'Flap track fairings']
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
  const L = [], WB = uniq([1.0, SB, 3.5, 4.6].concat(FLAP_S[0], FLAP_S[1], FLPR_S, AIL_S, [KINK, RAKE]));
  for (let i = 0; i < WB.length - 1; i++) {
    const a = WB[i], b = WB[i + 1], m = (a + b) / 2;
    if (m > RAKE) continue;
    const f1 = m < SB ? 1 : inTE(m) ? (s => fFlap(s) + 0.035) : 1;
    L.push(foilGeo(W, stepsBy(a, b, b <= 4.6 ? 0.1 : 0.9), 0, f1, { nF: 16, uv: wingUV }));   // an der Wurzel fein: dort läuft die Vorderkante im Bogen in den Rumpf
  }
  c.add(both(weldN(merge(L), 0.8)), c.m(0xffffff, paint({ map: WTEX, rough: 0.46, ccr: 0.12 })), null, 'Wing box and fixed edges');
  c.add(both(merge(CANOE_S.map(s => canoe(s, 0)))), c.m(0xb3b9bf, paint({ rough: 0.46 })), null, 'Flap track fairing, fixed part');
})();

c = comp({
  id: 'fluegelspitze', name: 'Raked Wingtip', short: 'Wing tip', cat: 'Structure', ata: '57-30', color: 0x6ad1ff, cast: true, recv: true, anchor: [53.5, 1.6, 33.4],
  text: 'The 747-8 no longer has winglets like the 747-400 but a more swept, rearward-extended tip (raked wingtip), as Boeing uses on the 767-400 and the 777. It extends the span, lowers induced drag in the climb and is lighter than a winglet. The navigation lights and strobes sit at its end.',
  facts: [['Form', 'more swept, extended tip'], ['Wingspan', '68.40 m overall'], ['Effect', 'less induced drag, especially in the climb'], ['Lights', 'Navigation and strobe light']],
  parts: ['Left wing tip', 'Right wing tip']
});
(function () {
  const g = foilGeo(W, stepsBy(RAKE, TIP, 0.2), 0, 1, { nF: 16, uv: wingUV, caps: true }), m = c.m(NIGHT, paint({ rough: 0.42, ccr: 0.12 }));   // Lackierung «Horizont»: Spitzen nachtblau
  SIDES.forEach(side => c.add(sideGeo(g, side), m, null, side > 0 ? 'Left wing tip' : 'Right wing tip'));
})();

c = comp({
  id: 'fluegelstruktur', name: 'Wing structure', cat: 'Structure', ata: '57-10', color: 0x8fa3b5, vis: false, anchor: [40, -1.0, 14],
  text: 'The front and rear spars together with the upper and lower skins form the load-carrying wing box, which is also a tank. Ribs divide it into sections. In the middle of the fuselage the centre wing box joins both halves. The two wing gears hang behind the rear spar, and the pylons of the four engines under the wing.',
  facts: [['Spars', '2, aluminium (approx. 13% and 62% chord)'], ['Spar length', 'about 31 m per side'], ['Centre box', 'below the cabin floor, also the centre tank'], ['Ribs', 'about 40 per side']],
  parts: ['Front spar', 'Rear spar', 'Ribs', 'Centre wing box', 'Gear support beam']
});
(function () {
  const P = [], ss = uniq([0].concat(stepsBy(SB, TIP - 1.0, 0.62)));
  [0.13, 0.62].forEach(f => P.push(gridGeo(ss, [0, 1], (s, k) => foilPt(W, s, f, k ? 0.93 : -0.93))));
  ss.forEach(s => { if (s < 0.1) return; P.push(gridGeo(range(0.13, 0.62, 10), [0, 1], (f, k) => foilPt(W, s, f, k ? 0.93 : -0.93))); });
  c.add(both(merge(P)), c.m(0x5f6e7d, { metal: 0.3, rough: 0.55 }));
})();

/* ====================== FLUGSTEUERUNG ====================== */
c = comp({
  id: 'krueger', name: 'Krueger flaps (leading edge)', short: 'Krueger flaps', cat: 'Flight controls', ata: '27-80', color: 0xb9c6d2, cast: true, recv: true, anchor: [37, -1.2, 18],
  text: 'The 747 has no slats but Krueger flaps along the whole leading edge. Retracted, they lie flat in the lower wing surface. To extend, they swing forward and down about a hinge at the wing nose and so lengthen the leading edge. Inboard there are three simple flaps per side; between and outboard of the engines ten variable camber flaps: when extending, the panel bends into a cambered profile. They are driven by pneumatic motors using bleed air, electrically in an emergency.',
  facts: [['Number', '13 per side (3 inboard, 10 variable camber)'], ['Extension', 'from flap position 1'], ['Drive', 'pneumatic drives, electric backup'], ['Special feature', 'no gap, camber adapts']],
  parts: ['Inboard Krueger flaps', 'Variable camber Krueger flaps', 'Rotary actuators']
});
const KF0 = 0.012, KF1 = 0.13;      // Lage der eingefahrenen Klappe auf der Unterseite (Anteil der Tiefe)
(function () {
  /* eingefahren liegen die Klappen bündig in der Flügelunterseite und sind grau lackiert wie diese (blankes Metall spiegelte den dunklen Boden und wirkte wie ein Loch) */
  const m = c.m(0xb9bfc5, paint({ rough: 0.46, side: T.DoubleSide })), mI = c.m(0xb1b7bd, paint({ rough: 0.48, side: T.DoubleSide }));
  const loop = []; for (let i = 6; i >= 0; i--) loop.push([i / 6, -0.008]); for (let i = 0; i <= 6; i++) loop.push([i / 6, 0.03]); loop.push(loop[0]);
  KRU_S.forEach((r, i) => {
    const g = gridGeo(stepsBy(r[0] + 0.02, r[1] - 0.02, 0.5), loop.map((_, k) => k), (s, k) => { const p = foilPt(W, s, lerp(KF0, KF1, loop[k][0]), -1); p[1] += loop[k][1]; return p; });
    const vc = i >= 3;
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], KF0, -1), side), sideV(fv(W, r[1], KF0, -1), side), side);
      c.add(sideGeo(g, side), vc ? m : mI, p.inner, vc ? 'Variable camber Krueger flap' : 'Inboard Krueger flap'); p.vc = vc; ANIM.kru.push(p);
    });
  });
})();

c = comp({
  id: 'klappen', name: 'Flaps', short: 'Flaps', cat: 'Flight controls', ata: '27-50', color: 0xb9c6d2, cast: true, recv: true, anchor: [47, -0.6, 17],
  text: 'Per side, an inboard and an outboard flap run aft and down on tracks. The 747-400 had triple-slotted flaps; the 747-8 makes do with simpler ones: double-slotted inboard (behind the main panel a second slot opens to a smaller aft flap), single-slotted outboard. This saves weight and parts; the new wing still provides the lift. Flap positions on the lever: 1, 5, 10, 20, 25 and 30.',
  facts: [['Number', '2 per side: double-slotted inboard, single-slotted outboard'], ['Settings', 'UP, 1, 5, 10, 20, 25, 30'], ['Take-off', 'usually 10 or 20'], ['Landing', '25 or 30'], ['Drive', 'hydraulic drive units, torque tubes']],
  parts: ['Inboard flap, main and aft panel', 'Outer flap', 'Flap track fairings', 'Torque shaft']
});
const fSplit = s => fFlap(s) + 0.64 * CFK(s);
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 })), m2 = c.m(0xa9afb6, paint({ rough: 0.48 }));
  FLAP_S.forEach((r, i) => {
    const ss = stepsBy(r[0], r[1], 0.8), nm = i ? 'Outer flap' : 'Inner flap';
    const g1 = foilGeo(W, ss, fFlap, i ? 1 : fSplit, { sc: 0.96, nF: 10, nose: 0.02 }), g2 = foilGeo(W, ss, s => fSplit(s) + 0.006, 1, { sc: 0.92, nF: 8, nose: 0.012 });
    const fair = merge(CANOE_S.filter(s => s > r[0] && s < r[1]).map(s => canoe(s, 1)));
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], fFlap(r[0]) + 0.02, 0), side), sideV(fv(W, r[1], fFlap(r[1]) + 0.02, 0), side), side);
      c.add(sideGeo(g1, side), m, p.inner, i ? nm : nm + ', main panel'); if (fair.attributes) c.add(sideGeo(fair, side), m, p.inner, 'Flap track fairing, moving part');
      let q = null;
      if (!i) { q = pivot(p.inner, sideV(fv(W, r[0], fSplit(r[0]) + 0.012, 0), side), sideV(fv(W, r[1], fSplit(r[1]) + 0.012, 0), side), side); c.add(sideGeo(g2, side), m2, q.inner, nm + ', aft panel'); }
      p.cf = CFK((r[0] + r[1]) / 2) * W.ch((r[0] + r[1]) / 2); p.aft = q; ANIM.flaps.push(p);
    });
  });
})();

c = comp({
  id: 'innenquerruder', name: 'Inboard ailerons', short: 'Inner aileron', cat: 'Flight controls', ata: '27-10', color: 0xf2c94c, cast: true, recv: true, anchor: [43.2, -1.0, 12.9],
  text: 'Between the inboard and outboard flap, directly behind the inboard engine, sits the inboard aileron on each side. It works at all speeds. Because it is further inboard, it hardly twists the wing at high speed. New on the 747-8: ailerons and spoilers are controlled electrically (fly-by-wire); elevators and rudders still hang on control cables.',
  facts: [['Position', 'behind the inboard engine'], ['Operation', 'at all speeds'], ['Control', 'Fly-by-wire, hydraulic actuators'], ['Hydraulics', '2 systems per surface']],
  parts: ['Inboard aileron left', 'Inboard aileron right']
});
(function () {
  const g = foilGeo(W, stepsBy(FLPR_S[0], FLPR_S[1], 0.6), fFlap, 1, { sc: 0.96, nF: 9, nose: 0.015 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  SIDES.forEach(side => {
    const p = pivot(c.g, sideV(fv(W, FLPR_S[0], fFlap(FLPR_S[0]) + 0.015, 0), side), sideV(fv(W, FLPR_S[1], fFlap(FLPR_S[1]) + 0.015, 0), side), side);
    c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Inboard aileron left' : 'Inboard aileron right'); ANIM.flaperon.push(p);
  });
})();

c = comp({
  id: 'querruder', name: 'Outboard ailerons', short: 'Aileron', cat: 'Flight controls', ata: '27-10', color: 0x9ccf6a, cast: true, recv: true, anchor: [50.5, 0.4, 26.4],
  text: 'The outboard ailerons work only with the flaps extended, that is in slow flight. With the flaps retracted, a mechanism locks them in neutral: far out on the long, flexible wing they would twist it at high speed and reverse their effect (aileron reversal). The inboard ailerons and the spoilers then roll the aircraft.',
  facts: [['Position', 'outboard, ahead of the wing tip'], ['Operation', 'only with flaps extended'], ['Reason', 'avoid aileron reversal on the flexible wing'], ['Control', 'Fly-by-wire, hydraulic actuators']],
  parts: ['Left aileron', 'Right aileron', 'Actuators']
});
(function () {
  const g = foilGeo(W, stepsBy(AIL_S[0], AIL_S[1], 0.6), fFlap, 1.0, { sc: 0.97, nF: 9, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  SIDES.forEach(side => {
    const p = pivot(c.g, sideV(fv(W, AIL_S[0], fFlap(AIL_S[0]) + 0.012, 0), side), sideV(fv(W, AIL_S[1], fFlap(AIL_S[1]) + 0.012, 0), side), side);
    c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Left aileron' : 'Right aileron'); ANIM.ail.push(p);
  });
})();

c = comp({
  id: 'spoiler', name: 'Spoilers', short: 'Spoiler', cat: 'Flight controls', ata: '27-60', color: 0xe08bd0, cast: true, recv: true, anchor: [45, 0.0, 17],
  text: 'Six spoilers on each upper wing surface destroy lift. The four outer ones above the outboard flap are flight spoilers: they help with roll and act as a speed brake in flight. The two inner ones above the inboard flap are ground spoilers only. After touchdown all twelve extend fully and press the aircraft onto its wheels so the brakes can grip.',
  facts: [['Number', '6 per side'], ['Flight spoilers', '4 outer: roll and speed brake'], ['Ground spoilers', '2 inner, ground only'], ['Am Boden', 'all, up to approx. 60°']],
  parts: ['Ground spoilers 1 and 2', 'Flight spoilers 3 to 6']
});
const spF1 = s => fFlap(s) + 0.04, spF0 = s => spF1(s) - 1.10 / W.ch(s);
(function () {
  const m = c.m(0xbdc3c9, paint({ rough: 0.46 }));
  const loop = []; for (let i = 6; i >= 0; i--) loop.push([i / 6, 0.006]); for (let i = 0; i <= 6; i++) loop.push([i / 6, -0.03]); loop.push(loop[0]);
  SPOIL_S.forEach((r, i) => {
    const g = gridGeo(stepsBy(r[0], r[1], 0.5), loop.map((_, k) => k), (s, k) => { const p = foilPt(W, s, lerp(spF0(s), spF1(s), loop[k][0]), 1); p[1] += loop[k][1]; return p; }, { flip: true });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], spF0(r[0]), 1), side), sideV(fv(W, r[1], spF0(r[1]), 1), side), side);
      c.add(sideGeo(g, side), m, p.inner, i < 2 ? 'Ground spoilers ' + (i + 1) : 'Flight spoilers ' + (i + 1)); p.n = i + 1; ANIM.spoil.push(p);
    });
  });
})();

/* ====================== LEITWERK ====================== */
c = comp({
  id: 'hoehenleitwerk', name: 'Horizontal stabilizer (THS)', short: 'Horizontal stabilizer', cat: 'Structure', ata: '55-10', color: 0xc3c8cd, cast: true, recv: true, anchor: [72, 2.6, 7],
  text: 'The whole horizontal stabiliser is trimmable. It pivots on a bearing at the rear of the tail; at the front a ball screw with two hydraulic motors moves it. As on the 747-400 it is also a tank and extends the range. On the first 747-8s the horizontal stabiliser tank stayed closed because of a flutter tendency, costing 300 to 500 nm of range; since 2014 it has been approved and can be retrofitted.',
  facts: [['Wingspan', '22.0 m'], ['Dihedral', 'about 7°'], ['Drive', 'Ball screw, 2 hydraulic motors'], ['Tank', 'yes, approved again since 2014'], ['Control surfaces', '4 elevators, 2 per side']],
  parts: ['Stabilizer', 'Horizontal stabiliser tank', 'Trim screwjack', 'Pivot']
});
const THS = pivot(c.g, V(HT_PIV, HT_Y, -1), V(HT_PIV, HT_Y, 1), 1); ANIM.ths.push(THS);
(function () {
  const L = [[0, 1.9, 1, 0.6], [1.9, 10.5, s => fEl(s) - 0.004, 0.6], [10.5, HT_TIP, 1, 0.1]].map(r => foilGeo(HT, stepsBy(r[0], r[1], r[3]), 0, r[2], { nF: 12 }));
  c.add(both(weldN(merge(L), 0.8)), c.m(0xb3b9bf, paint({ rough: 0.46 })), THS.inner, 'Stabilizer');
})();
c = comp({
  id: 'hoehenruder', name: 'Elevators', cat: 'Flight controls', ata: '27-30', color: 0x9ccf6a, cast: true, recv: true, anchor: [74.2, 2.4, 6.4],
  text: 'Four elevators control pitch, an inboard and an outboard one per side. Each has its own actuator on a different one of the four hydraulic systems, so enough elevator remains even after two systems fail. The pilots fly with control columns; the input goes via control cables and feel units to the actuators.',
  facts: [['Number', '4 (2 per side)'], ['Control', 'Control cables, hydraulic'], ['Hydraulics', 'each surface on a different one of the 4 systems']], parts: ['Inner elevator', 'Outer elevator', 'Actuators']
});
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  const T2 = pivot(c.g, V(HT_PIV, HT_Y, -1), V(HT_PIV, HT_Y, 1), 1); ANIM.ths.push(T2);
  [[1.95, 6.0, 'Inner elevator'], [6.04, 10.45, 'Outer elevator']].forEach(r => {
    const g = foilGeo(HT, stepsBy(r[0], r[1], 0.6), fEl, 1, { sc: 0.96, nF: 8, nose: 0.012 });
    SIDES.forEach(side => { const p = pivot(T2.inner, sideV(fv(HT, r[0], fEl(r[0]) + 0.005, 0), side), sideV(fv(HT, r[1], fEl(r[1]) + 0.005, 0), side), side); c.add(sideGeo(g, side), m, p.inner, r[2] + (side > 0 ? ' links' : ' rechts')); ANIM.elev.push(p); });
  });
})();
c = comp({
  id: 'seitenleitwerk', name: 'Vertical tail', short: 'Fin', cat: 'Structure', ata: '55-30', color: 0x34508f, cast: true, recv: true, anchor: [71, 10.5, 0.4],
  text: 'The fin provides directional stability and must absorb the yawing moment when an outboard engine fails. At 19.4 m above the ground the 747-8 is as tall as a six-storey building; compared with the 747-400 the fin is only slightly changed.',
  facts: [['Height above ground', 'approx. 19.4 m'], ['Height above fuselage', 'approx. 10 m'], ['Sweep', 'Leading edge approx. 50°'], ['Rudder', 'upper and lower rudder'], ['In the tip', 'VOR antennas']], parts: ['Fin', 'Dorsal fin', 'Tip']
});
c.add(merge([[-0.8, 0.45, 1, 0.22], [0.45, 2.6, h => fRud(h) + 0.012, 0.2], [2.6, VT.H - 0.45, h => fRud(h) + 0.012, 0.5], [VT.H - 0.45, VT.H, 1, 0.15]].map(r => foilGeo(VT, stepsBy(r[0], r[1], r[3]), 0, r[2], { nF: 16, inv: true, uv: vtUV }))), c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })));
c = comp({
  id: 'seitenruder', name: 'Rudder', cat: 'Flight controls', ata: '27-20', color: 0x9ccf6a, cast: true, recv: true, anchor: [74.4, 7, 0.4],
  text: 'Two rudders, one above the other, control yaw, each with its own actuators on different hydraulic systems. Two yaw dampers suppress Dutch roll and coordinate turns; a ratio changer reduces the deflection as speed increases.',
  facts: [['Number', '2 (top and bottom)'], ['Control', 'Pedals, control cables, hydraulic'], ['Yaw damper', '2, one per rudder'], ['Limiter', 'depends on speed']], parts: ['Upper rudder', 'Lower rudder', 'Actuators']
});
(function () {
  const mR = c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 }));
  RUD_H.forEach((r, i) => {
    const g = foilGeo(VT, stepsBy(r[0], r[1], 0.4), fRud, 1, { sc: 0.96, nF: 9, nose: 0.012, inv: true, uv: vtUV });
    const p = pivot(c.g, fv(VT, r[0], fRud(r[0]) + 0.005, 0), fv(VT, r[1], fRud(r[1]) + 0.005, 0), 1);
    c.add(g, mR, p.inner, i ? 'Upper rudder' : 'Lower rudder'); ANIM.rud.push(p);
  });
})();
