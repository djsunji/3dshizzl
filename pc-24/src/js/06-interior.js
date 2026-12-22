/* ====================== KABINE ======================
   Executive-Einrichtung mit sechs Sitzen: vorn links Bordküche, rechts die Toilette, dann eine Vierergruppe (Club) und zwei Sitze
   in Flugrichtung, dahinter die bewegliche Trennwand zum Gepäckraum. Masse der Kabine nach Pilatus, Lage der Möbel angenähert. */
const CEIL = FLOOR + 1.55, AFTW = 9.62;                     // Deckenhöhe innen 1,55 m; Station der Trennwand
c = comp({
  id: 'kabine', name: 'Passenger cabin', short: 'Cabin', cat: 'Cabin and cargo', ata: '25', color: 0x4b6a8f, clip: true, cast: false, recv: true, anchor: [7.2, 0.75, 0.3],
  text: 'The flat floor runs from the cockpit to the aft pressure bulkhead without a step. In the executive layout four large seats face each other as a club, with fold-out tables between them, and two more seats stand behind. The galley and the lavatory are at the front, next to the passenger door. The wall to the baggage area can be moved, so the cabin grows or shrinks with the job: business trips, commuter flights with 10 seats, or an ambulance with stretchers that come in through the cargo door.',
  facts: [['Cabin size', '7.02 × 1.69 × 1.55 m (length, width, height)'], ['Volume', '14.1 m³'], ['Seats', '6 to 8 executive, up to 10 commuter'], ['Lavatory', 'front, serviced from outside'], ['In the model', '6 seats']],
  parts: ['Cabin floor', 'Club seats', 'Fold-out tables', 'Side ledges', 'Galley', 'Lavatory', 'Movable aft partition']
});
/* Sitze: [x, z, Blickrichtung] (−1 = in Flugrichtung, +1 = nach hinten) */
const SEATS = [[5.86, 1, 1], [5.86, -1, 1], [7.22, 1, -1], [7.22, -1, -1], [8.66, 1, -1], [8.66, -1, -1]];
(function () {
  const cvT = (w, h, f) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; f(cv.getContext('2d'), w, h); const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; };
  let sd = 5; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const CARPET = cvT(256, 256, (x, w, h) => { x.fillStyle = '#6d6862'; x.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { x.fillStyle = rr() < 0.5 ? 'rgba(48,44,40,0.35)' : 'rgba(150,143,134,0.35)'; x.fillRect(rr() * w, rr() * h, 2, 2); } });
  const WOOD = cvT(512, 128, (x, w, h) => { x.fillStyle = '#5b3a22'; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { x.strokeStyle = rr() < 0.5 ? 'rgba(30,16,8,0.35)' : 'rgba(150,100,62,0.28)'; x.lineWidth = 0.6 + rr() * 2.2; const y = rr() * h, a = rr() * 7; x.beginPath(); for (let u = 0; u <= w; u += 16) x.lineTo(u, y + a * Math.sin(u / w * TAU * 2 + i)); x.stroke(); } });
  const mWood = c.m(0xffffff, { map: WOOD, metal: 0.05, rough: 0.28 }), mCream = c.m(0xe9e4da, { metal: 0, rough: 0.6 }), mMet = c.m(0xb9bfc5, { metal: 0.9, rough: 0.3 });
  const X0 = CKR, ZF = x => halfW(x, FLOOR, 0.05);
  c.add(gridGeo(stepsBy(X0, AFTW, 0.3), [-1, 1], (x, u) => [x, FLOOR, u * ZF(x)], { uv: (x, u) => [x * 2, u * 1.4] }), c.m(0xffffff, { map: CARPET, metal: 0, rough: 0.96 }), null, 'Cabin floor with carpet');

  /* Ledersessel mit Naht, Kopfstütze, Armlehnen und Drehfuss; gebaut mit Blick nach vorn (−x) */
  const seat = () => {
    const F = 0xcdbda4, D = 0xb09d82, L = [], w = 0.56;
    L.push(tint(rbox(0.50, 0.15, w - 0.14, 0.055, -0.02, 0.40, 0, { rz: -0.06 }), F), tint(rbox(0.46, 0.10, w - 0.10, 0.03, -0.01, 0.30, 0), D));
    L.push(tint(rbox(0.15, 0.56, w - 0.12, 0.065, 0.27, 0.68, 0, { rz: -0.22 }), F), tint(rbox(0.055, 0.50, w - 0.24, 0.026, 0.185, 0.70, 0, { rz: -0.22 }), 0xd8cab3));
    L.push(tint(rbox(0.12, 0.20, w - 0.24, 0.055, 0.35, 1.00, 0, { rz: -0.16 }), F));
    SIDES.forEach(s => { L.push(tint(rbox(0.46, 0.09, 0.075, 0.03, 0.03, 0.56, s * (w / 2 - 0.035)), F), tint(rbox(0.40, 0.24, 0.05, 0.02, 0.05, 0.42, s * (w / 2 - 0.04)), D)); });
    L.push(tint(rbox(0.36, 0.05, 0.36, 0.02, 0.02, 0.21, 0), 0x3a3d41), tint(cyl(0.09, 0.12, 0.16, 'y', 0.02, 0.11, 0, 18), 0x5a5f65), tint(rbox(0.42, 0.03, 0.40, 0.012, 0.02, 0.018, 0), 0x3a3d41));
    /* Beckengurt */
    L.push(tint(rbox(0.05, 0.012, w - 0.18, 0.005, 0.06, 0.482, 0), 0x3c3a38), tint(rbox(0.06, 0.018, 0.05, 0.005, 0.06, 0.488, 0), 0xc3c9cf));
    return merge(L);
  };
  const mSeat = c.m(0xffffff, { metal: 0, rough: 0.55, vc: true });
  SEATS.forEach((q, i) => { const g = seat(); if (q[2] > 0) g.rotateY(PI); g.translate(q[0], FLOOR, 0.475 * q[1]); c.add(g, mSeat, null, (i < 4 ? 'Club seat, facing ' : 'Seat, facing ') + (q[2] > 0 ? 'aft' : 'forward')); });

  /* Seitliche Ablagen unter den Fenstern mit Holzdeckel, Becherhalter und ausgeklappte Tische in der Vierergruppe */
  const LB = [], LT = [], CH = [];
  SIDES.forEach(s => {
    const r = stepsBy(s > 0 ? 5.35 : 5.45, AFTW - 0.03, 0.4), zi = 0.775;
    LB.push(gridGeo(r, [FLOOR, -0.12], (x, y) => [x, y, s * Math.min(zi, ZF(x) + (y - FLOOR) * 0.6)], { flip: s > 0 }));
    LT.push(gridGeo(r, [0, 1], (x, v) => [x, -0.115, s * lerp(zi - 0.012, halfW(x, -0.115, 0.045), v)], { uv: (x, v) => [x * 0.8, v * 0.3], flip: s > 0 }));
    [5.95, 7.15, 8.55].forEach(x => CH.push(cyl(0.036, 0.036, 0.012, 'y', x, -0.110, s * 0.815, 22)));
    LT.push(rbox(0.52, 0.022, 0.44, 0.008, 6.54, -0.03, s * 0.545));
    LB.push(box(0.05, 0.62, 0.02, 6.54, -0.36, s * 0.775));
  });
  c.add(merge(LB), mCream, null, 'Side ledges'); c.add(merge(LT), mWood, null, 'Ledge tops and fold-out tables'); c.add(merge(CH), mMet, null, 'Cup holders');

  /* Decke mit Lichtbändern und Bedienleisten (Leselampen, Luftdüsen) */
  c.add(gridGeo(stepsBy(X0, AFTW, 0.5), range(-0.34, 0.34, 6), (x, z) => [x, CEIL - 0.02 - 0.25 * z * z, z]), c.m(0xf4f2ec, { metal: 0, rough: 0.75, glow: 0xf6f0e4, gi: 0.30, side: T.DoubleSide }), null, 'Ceiling panel');
  const LS = [], PS = [], PD = [];
  SIDES.forEach(s => {
    LS.push(box(AFTW - 5.35, 0.012, 0.03, (AFTW + 5.35) / 2, CEIL - 0.055, 0.365 * s));
    const xs = stepsBy(5.35, AFTW, 0.5); PS.push(gridGeo(xs, [0.38, 0.54], (x, z) => [x, lerp(CEIL - 0.06, CEIL - 0.145, (z - 0.38) / 0.16), z * s], { flip: s > 0 }));
    SEATS.filter(q => q[1] === s).forEach(q => { [-0.06, 0.06].forEach(d => PD.push(cyl(0.022, 0.022, 0.014, 'y', 0, 0, 0, 16).rotateX(0.49 * s).translate(q[0] + d + 0.1 * q[2], CEIL - 0.1025, 0.46 * s))); });
  });
  c.add(merge(LS), c.m(0xfff1dc, { glow: 0xfff1dc, gi: 1.5, metal: 0, rough: 1 }), null, 'Ceiling lights');
  c.add(merge(PS), c.m(0xe4dfd5, { metal: 0, rough: 0.6, side: T.DoubleSide }), null, 'Service panels'); c.add(merge(PD), mMet, null, 'Reading lights and air outlets');

  /* Einbauten: senkrechte Wand quer (x fest) und Kasten entlang der Bordwand, aussen an die Rumpfkontur angepasst */
  const skin = (x, y) => halfW(x, y, 0.045), zTop = CEIL - 0.03;
  const cross = (x, z0, s, top) => gridGeo(range(FLOOR, top || zTop, 8), [0, 1], (y, v) => [x, y, s * lerp(z0, Math.max(z0 + 0.01, skin(x, y)), v)]);
  const cab = (x0, x1, z0, s, top) => merge([cross(x0, z0, s, top), cross(x1, z0, s, top), gridGeo([x0, x1], range(FLOOR, top || zTop, 6), (x, y) => [x, y, z0 * s]), gridGeo([x0, x1], [0, 1], (x, v) => [x, top || zTop, s * lerp(z0, Math.max(z0 + 0.01, skin(x, top || zTop)), v)])]);
  const mWall = c.m(0xe9e4da, { metal: 0, rough: 0.6, side: T.DoubleSide }), mWoodD = c.m(0xffffff, { map: WOOD, metal: 0.05, rough: 0.3, side: T.DoubleSide });
  /* Küche links zwischen Cockpit und Tür */
  c.add(cab(X0 + 0.03, 4.27, 0.33, 1), mWoodD, null, 'Galley');
  c.add(merge([rbox(0.30, 0.012, 0.30, 0.004, 4.06, -0.02, 0.33 + 0.12), box(0.28, 0.30, 0.012, 4.06, 0.20, 0.322), box(0.28, 0.012, 0.014, 4.06, -0.25, 0.322), box(0.28, 0.012, 0.014, 4.06, -0.45, 0.322)]), mMet, null, 'Galley: coffee maker and drawers');
  /* Toilette rechts gegenüber der Tür, mit Schiebetür zum Gang */
  c.add(merge([cross(4.18, 0.30, -1), cross(5.32, 0.30, -1)]), mWall, null, 'Lavatory walls');
  c.add(gridGeo([4.18, 4.42, 5.10, 5.32], [FLOOR, zTop], (x, y) => [x, y, -0.30], { skip: (a, b) => a > 4.3 && b < 5.2 }), mWoodD, null, 'Lavatory front');
  c.add(rbox(0.34, 1.44, 0.02, 0.006, 4.92, FLOOR + 0.73, -0.318), mWoodD, null, 'Lavatory sliding door (half open)');
  c.add(merge([rbox(0.40, 0.36, 0.42, 0.05, 4.52, FLOOR + 0.20, -0.58), cyl(0.15, 0.15, 0.03, 'y', 4.52, FLOOR + 0.395, -0.55, 24)]), c.m(0xf1f1ee, { metal: 0, rough: 0.35 }), null, 'Toilet');
  c.add(merge([rbox(0.30, 0.05, 0.30, 0.02, 5.12, FLOOR + 0.80, -0.62), cyl(0.012, 0.012, 0.12, 'y', 5.20, FLOOR + 0.88, -0.66, 10)]), mMet, null, 'Wash basin');
  c.add(cab(X0 + 0.03, 4.14, 0.33, -1), mWoodD, null, 'Wardrobe');
  /* Trennwand hinter der Tür links (halbhoch) und bewegliche Trennwand zum Gepäckraum mit Durchgang */
  c.add(cross(5.30, 0.42, 1, 0.02), mWoodD, null, 'Divider behind the door');
  c.add(merge([cross(AFTW, 0.27, 1), cross(AFTW, 0.27, -1)]), mWall, null, 'Movable aft partition');
  c.add(merge([rbox(0.02, 1.46, 0.52, 0.006, AFTW + 0.02, FLOOR + 0.74, 0)]), mWoodD, null, 'Door to the baggage area');
})();

/* ====================== GEPÄCKRAUM ====================== */
c = comp({
  id: 'fracht', name: 'Baggage area', short: 'Baggage', cat: 'Cabin and cargo', ata: '25-50', color: 0xaeb8c1, clip: true, recv: true, anchor: [10.4, 0.2, 0.6],
  text: 'The baggage area lies behind the movable partition, inside the pressurised cabin and at the same floor level. In flight the passengers can reach their bags. The large cargo door on the left takes pallets, motorcycles, skis or a stretcher; no other jet of this size has one as standard. Because this area lies far behind the centre of gravity, its load has a strong effect on the balance.',
  facts: [['Volume', '1.4 to 2.5 m³, depending on the partition'], ['Access', 'cargo door 1.25 × 1.30 m, or through the cabin'], ['Pressurised', 'yes, part of the cabin'], ['Fire', 'smoke detector, portable extinguisher']],
  parts: ['Baggage floor with rails', 'Baggage', 'Net', 'Lining']
});
(function () {
  const x0 = AFTW + 0.04, x1 = 11.2;
  c.add(gridGeo(stepsBy(x0, x1, 0.2), [-1, 1], (x, u) => [x, FLOOR, u * halfW(x, FLOOR, 0.05)]), c.m(0x5a646f, { metal: 0.4, rough: 0.6 }), null, 'Baggage floor');
  c.add(merge([-0.42, -0.14, 0.14, 0.42].map(z => box(x1 - x0, 0.012, 0.03, (x0 + x1) / 2, FLOOR + 0.006, z))), c.m(0xb9bfc5, { metal: 0.9, rough: 0.35 }), null, 'Floor rails');
  c.add(gridGeo(stepsBy(x0, x1, 0.1), range(-0.45, PI + 0.45, 40), (x, t) => { const p = fpt(x, t, -0.045); return [x, p[1], p[2]]; }, { skip: (a, b, u, v) => { const C = CARGO[0]; return b > C.x0 && a < C.x1 && u < 1.1; } }), c.m(0xd7dadb, { metal: 0, rough: 0.8, side: T.DoubleSide }), null, 'Lining');
  const mB = c.m(0xffffff, { metal: 0, rough: 0.75, vc: true }), B = [];
  /* Koffer mit Griff und Rollen, Reisetaschen */
  const kof = (x, y, z, w, h, d, col, ry) => { const g = merge([tint(rbox(w, h, d, 0.035, 0, h / 2, 0), col), tint(rbox(0.16, 0.02, 0.03, 0.008, 0, h + 0.012, 0), 0x25282b)].concat([-0.18, 0, 0.18].map(q => tint(rbox(0.014, h * 0.94, d + 0.012, 0.005, q * w * 1.6, h / 2, 0), 0x1c1f23)))); g.rotateY(ry || 0); g.translate(x, y, z); return g; };
  B.push(kof(10.75, FLOOR + 0.012, -0.36, 0.46, 0.68, 0.27, 0x24364e, 0.05), kof(10.75, FLOOR + 0.012, -0.05, 0.44, 0.62, 0.25, 0x7a2f2c, -0.04), kof(10.22, FLOOR + 0.012, -0.36, 0.42, 0.55, 0.24, 0x3b4b45, 0.08));
  B.push(tint(rbox(0.52, 0.27, 0.28, 0.10, 10.26, FLOOR + 0.15, -0.02), 0x6d5a3e), tint(rbox(0.50, 0.25, 0.27, 0.10, 10.74, FLOOR + 0.80, -0.30), 0x2f3338));
  c.add(merge(B), mB, null, 'Baggage');
  const N = []; for (let i = 0; i <= 8; i++) { N.push(rod(V(10.0, FLOOR + 0.02 + i * 0.12, -0.60), V(10.0, FLOOR + 0.02 + i * 0.12, 0.20), 0.004, 5), rod(V(10.0, FLOOR, -0.60 + i * 0.1), V(10.0, FLOOR + 0.98, -0.60 + i * 0.1), 0.004, 5)); }
  c.add(merge(N), c.m(0x30353a, { metal: 0, rough: 0.9 }), null, 'Net');
})();
