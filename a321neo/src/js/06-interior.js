/* ====================== KABINE ====================== */
c = comp({
  id: 'kabine', name: 'Passenger cabin', short: 'Cabin', cat: 'Cabin and cargo', ata: '25', color: 0x4b6a8f, clip: true, cast: false, recv: true, anchor: [20, 1.75, 0.5],
  text: 'The example cabin has 16 business seats in 2-2 at the front with 89 cm seat pitch and 190 economy seats in 3-3 behind them with 74 cm. Overhead bins above the rows, the galleys at the front and rear and the lavatories complete the cabin. Seat rails in the floor let airlines choose the layout freely: 180 to 220 seats is typical, 244 at most. Doors 2 and 3 are emergency exits; a wider aisle is kept clear in front of them.',
  facts: [['Typical', '206 seats (16 J, 190 Y)'], ['Maximum', '244 seats'], ['Cabin width', '3.70 m'], ['Seat width economy', 'approx. 46 cm (18 in)'], ['Aisle width', 'approx. 48 cm']],
  parts: ['Cabin floor', 'Business seats', 'Economy seats', 'Overhead bins', 'Ceiling lights', 'Galleys', 'Lavatories', 'Class divider']
});
const CABIN = { j: 0, y: 0 };
/* Economy-Sitzblöcke: [Station der ersten Sitzvorderkante, Reihen]; auch kabine-anim.js liest sie (API.rows) */
const SEATZ = [[9.50, 5], [14.66, 13], [25.62, 13]];
(function () {
  /* Texturen: Teppich, Gepäckfachklappen mit Fugen und Griffen, Passagier-Service-Einheiten */
  const cvT = (w, h, f) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; f(cv.getContext('2d'), w, h); const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; };
  let sd = 5; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const CARPET = cvT(256, 256, (x, w, h) => { x.fillStyle = '#34445b'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { x.fillStyle = rr() < 0.5 ? 'rgba(20,28,40,0.5)' : 'rgba(90,110,140,0.35)'; x.fillRect(rr() * w, rr() * h, 2, 2); } x.strokeStyle = 'rgba(120,140,170,0.25)'; x.lineWidth = 3; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(0, k * 64 + 32); x.lineTo(w, k * 64 + 32); x.stroke(); } });

  const BIN = cvT(256, 256, (x, w, h) => { x.fillStyle = '#efede8'; x.fillRect(0, 0, w, h); x.fillStyle = '#a7aaad'; x.fillRect(0, 0, 3, h); x.fillStyle = 'rgba(0,0,0,0.06)'; x.fillRect(3, 0, 6, h); x.fillStyle = '#8f959b'; x.fillRect(w / 2 - 22, h - 70, 44, 11); x.fillStyle = '#5d6369'; x.fillRect(w / 2 - 16, h - 67, 32, 5); x.fillStyle = '#d8d6d0'; x.fillRect(0, h - 24, w, 3); });
  const PSU = cvT(512, 128, (x, w, h) => { x.fillStyle = '#dedcd6'; x.fillRect(0, 0, w, h); x.fillStyle = '#c4c2bc'; x.fillRect(0, 0, w, 6); x.fillRect(0, h - 6, w, 6);
    for (let k = 0; k < 3; k++) { const cx = 70 + k * 46; x.fillStyle = '#3a3f45'; x.beginPath(); x.arc(cx, 42, 13, 0, TAU); x.fill(); x.fillStyle = '#fff6df'; x.beginPath(); x.arc(cx, 42, 6, 0, TAU); x.fill(); x.fillStyle = '#9ba1a7'; x.beginPath(); x.arc(cx, 88, 11, 0, TAU); x.fill(); x.fillStyle = '#4c5258'; x.beginPath(); x.arc(cx, 88, 4, 0, TAU); x.fill(); }
    x.fillStyle = '#2a2f35'; x.fillRect(300, 30, 120, 40); x.strokeStyle = '#e9edf0'; x.lineWidth = 3; x.beginPath(); x.arc(334, 50, 12, 0, TAU); x.moveTo(326, 42); x.lineTo(342, 58); x.stroke(); x.strokeRect(372, 44, 30, 12); x.beginPath(); x.moveTo(387, 44); x.lineTo(387, 56); x.stroke(); x.fillStyle = '#9aa0a6'; for (let k = 0; k < 9; k++) x.fillRect(448 + (k % 3) * 14, 34 + (k / 3 | 0) * 14, 8, 8); });
  PSU.repeat.set(1, 1);
  c.add(gridGeo(stepsBy(3.95, 38.35, 0.5), [-1, 1], (x, u) => [x, FLOOR, u * halfW(x, FLOOR, 0.1)], { uv: (x, u) => [x * 1.6, u * 3.4] }), c.m(0xffffff, { map: CARPET, metal: 0, rough: 0.95 }), null, 'Cabin floor with carpet');
  /* Sitz aus abgerundeten Teilen mit Eckenfarben: Polster, Kopfteil, Armlehnen, Gestell */
  function seatGeo(w, dpt, cFab, cHead, j) {
    const L = [];
    L.push(tint(rbox(dpt, 0.13, w - 0.04, 0.05, 0, 0.47, 0), cFab));
    L.push(tint(rbox(0.12, j ? 0.82 : 0.7, w - 0.03, 0.05, dpt * 0.5 + 0.02, j ? 0.93 : 0.86, 0, { rz: -0.14 }), cFab));
    L.push(tint(rbox(0.05, 0.2, w - 0.1, 0.03, dpt * 0.5 - 0.02, j ? 1.22 : 1.1, 0, { rz: -0.14 }), cHead));
    [-1, 1].forEach(s => { L.push(tint(rbox(dpt * 0.75, j ? 0.12 : 0.05, j ? 0.1 : 0.045, 0.02, 0.02, j ? 0.6 : 0.66, s * (w / 2 - (j ? 0.04 : 0.01))), j ? cFab : 0x8c949c)); L.push(tint(box(0.04, 0.4, 0.035, -0.05, 0.2, s * (w / 2 - 0.08)), 0x6c747c)); });
    return merge(L);
  }
  const putSeats = (geo, list, nm, mat) => { const im = new T.InstancedMesh(geo, mat, list.length), M = new T.Matrix4(); list.forEach((p, i) => { M.makeTranslation(p[0], FLOOR, p[1]); im.setMatrixAt(i, M); }); im.userData.sub = nm; im.receiveShadow = true; c.g.add(im); return list.length; };
  const mS = c.m(0xffffff, { metal: 0, rough: 0.85, vc: true });
  const J = [], Y = [];
  for (let r = 0; r < 4; r++) [-1.32, -0.62, 0.62, 1.32].forEach(z => J.push([5.95 + r * 0.89, z]));
  const zones = SEATZ;                                                     // Sitzblöcke zwischen den Türen (Tür 2 bei 13,84 m, Tür 3 bei 24,79 m, Tür 4 bei 36,58 m)
  /* im Heck verjüngt sich die Kabine: wo die äussere Armlehne nicht mehr vor die Wandverkleidung passt, stehen nur vier Sitze */
  zones.forEach(zn => { for (let r = 0; r < zn[1]; r++) { const x = zn[0] + r * 0.737, six = halfW(x + 0.34, FLOOR + 0.66, 0.1) > 1.77; (six ? [-1.5, -1.0, -0.49, 0.49, 1.0, 1.5] : [-1.0, -0.49, 0.49, 1.0]).forEach(z => Y.push([x, z])); } });
  CABIN.j = putSeats(seatGeo(0.62, 0.62, 0x1f2c3f, 0x8a6a4a, true), J, 'Business seats (2-2)', mS);
  CABIN.y = putSeats(seatGeo(0.46, 0.46, 0x34507a, 0xe8eaec, false), Y, 'Economy seats (3-3)', mS);
  /* Gepäckfächer mit Lichtband */
  const prof = [[1.80, 1.12], [1.55, 1.12], [0.62, 1.16], [0.52, 1.28], [0.50, 1.62], [1.25, 1.70], [1.80, 1.70]];
  const shp = new T.Shape(); prof.forEach((p, i) => i ? shp.lineTo(p[0], p[1]) : shp.moveTo(p[0], p[1]));
  const B = [], LS = [], PS = [];
  [[5.62, 9.10], [9.30, 13.05], [14.42, 24.22], [25.40, 34.95]].forEach(r => SIDES.forEach(s => {
    const g = new T.ExtrudeGeometry(shp, { depth: r[1] - r[0], bevelEnabled: false }); g.rotateY(PI / 2); g.scale(1, 1, -1); g.translate(r[0], 0, 0);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = Math.abs(p.getZ(i)), y = p.getY(i); p.setZ(i, Math.min(z, halfW(x, y, 0.1)) * s); }
    const uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 1.31, (p.getY(i) - 1.10) / 0.62);
    g.computeVertexNormals(); B.push(g);
    /* Passagier-Service-Einheit unter dem Fach: Leselampen, Luftdüsen, Anzeigen */
    const pg = gridGeo(stepsBy(r[0], r[1], 0.5), [0.98, 1.30], (x, z) => [x, 1.12 + (1.55 - z) / 0.93 * 0.04 - 0.006, z * s], { uv: (x, z) => [x / 0.737, (z - 0.98) / 0.32] }); PS.push(pg);
    LS.push(box(r[1] - r[0], 0.02, 0.06, (r[0] + r[1]) / 2, 1.72, 0.62 * s));
  }));
  c.add(merge(B), c.m(0xffffff, { map: BIN, metal: 0, rough: 0.5, glow: 0xeceae4, gi: 0.16 }), null, 'Overhead bins');
  c.add(merge(PS), c.m(0xffffff, { map: PSU, metal: 0, rough: 0.6, glow: 0xdedcd6, gi: 0.1 }), null, 'Passenger service units');
  c.add(merge(LS), c.m(0xfff1dc, { glow: 0xfff1dc, gi: 1.6, metal: 0, rough: 1 }), null, 'Ceiling lights');
  c.add(gridGeo(stepsBy(4.6, 36.2, 0.6), [-0.6, 0.6], (x, z) => [x, 1.84 - (1 - (z / 0.6) * (z / 0.6)) * -0.04, z]), c.m(0xf2f0ea, { metal: 0, rough: 0.7, glow: 0xf6f0e4, gi: 0.32 }), null, 'Ceiling panels');
  /* Bordküchen, Waschräume, Klassentrennung */
  /* Einbau an der Kabinenwand: innen eben (z = zi), aussen der Rumpfkontur folgend, damit nichts durch die Haut ragt */
  function wallUnit(x0, x1, zi, side, yTop) {
    const zo = y => Math.max(zi + 0.02, Math.min(halfW(x0, y, 0.11), halfW(x1, y, 0.11)));
    let yT = yTop; while (yT > FLOOR + 0.6 && zo(yT) < zi + 0.18) yT -= 0.03;
    const ys = range(FLOOR + 0.005, yT, 12), P = [gridGeo([x0, x1], ys, (x, y) => [x, y, side * zo(y)]), gridGeo([x0, x1], ys, (x, y) => [x, y, side * zi])];
    [x0, x1].forEach(x => P.push(gridGeo([0, 1], ys, (f, y) => [x, y, side * lerp(zi, zo(y), f)])));
    P.push(gridGeo([x0, x1], [0, 1], (x, f) => [x, yT, side * lerp(zi, zo(yT), f)]));
    return merge(P);
  }
  const G = [], Lv = [], yU = FLOOR + 1.95;
  /* vorn zwischen Cockpitwand und Tür 1: Bordküche rechts, Waschraum links; hinten Waschräume vor Tür 4 und die Bordküche dahinter */
  G.push(wallUnit(4.00, 4.46, 0.40, -1, yU)); SIDES.forEach(s => G.push(wallUnit(37.20, 38.17, 0, s, yU)));
  Lv.push(wallUnit(4.00, 4.46, 0.40, 1, yU));
  SIDES.forEach(s => Lv.push(wallUnit(35.10, 36.00, 0.545, s, yU)));
  c.add(merge(G), c.m(0xbfc6cd, { metal: 0.55, rough: 0.35 }), null, 'Galleys');
  c.add(merge(Lv), c.m(0xe2e4e6, { metal: 0.05, rough: 0.5 }), null, 'Lavatories');
  c.add(merge(SIDES.map(s => box(0.03, 1.3, 1.1, 9.20, FLOOR + 0.65, 1.15 * s))), c.m(0x22344f, { metal: 0, rough: 0.9 }), null, 'Class divider');
})();
byId.kabine.facts.push(['In the model', CABIN.j + ' Business + ' + CABIN.y + ' Economy']);
byId.kabine.text = byId.kabine.text.replace('190 economy seats', CABIN.y + ' Economy seats');

/* ====================== FRACHTRÄUME ====================== */
c = comp({
  id: 'fracht', name: 'Cargo holds', short: 'Cargo', cat: 'Cabin and cargo', ata: '25-50', color: 0xaeb8c1, clip: true, recv: true, anchor: [11.6, -1.0, 1.4],
  text: 'Below the cabin floor are a forward and an aft cargo hold for five LD3-45 containers each, behind them a bulk hold for loose baggage. Roller and ball mats in the floor and a semi-automatic loading system move the containers through the cargo doors on the right side. Smoke detectors monitor all holds; extinguishing agent can be discharged into the forward and aft hold. On the A321LR and XLR, additional tanks take up part of the aft hold.',
  facts: [['Container', '10 × LD3-45'], ['Cargo volume', 'approx. 51.7 m³ (without additional tanks)'], ['LD3-45', '1.56 × 2.44 × 1.14 m'], ['Bulk', 'loose baggage, with net']],
  parts: ['Forward cargo hold', 'Aft cargo hold', 'Bulk cargo hold', 'Container LD3-45', 'Loading rollers', 'Smoke detectors']
});
(function () {
  const F = [], W = [];
  [[6.95, 14.75], [23.65, 31.45], [31.5, 34.3]].forEach(r => {
    F.push(gridGeo(stepsBy(r[0], r[1], 0.4), [-1, 1], (x, u) => [x, CFLOOR, u * halfW(x, CFLOOR, 0.05)]));
    W.push(gridGeo(stepsBy(r[0], r[1], 0.4), range(-1.2, PI + 1.2, 24), (x, t) => { const y = lerp(CFLOOR, FLOOR - 0.2, (Math.sin(t) + 1) / 2), s = Math.cos(t) >= 0 ? 1 : -1; return [x, y, halfW(x, y, 0.06) * s]; }));
  });
  c.add(merge(F), c.m(0x5a646f, { metal: 0.4, rough: 0.6 }), null, 'Cargo floor with rollers');
  const sh = new T.Shape(); [[-0.767, 0], [0.767, 0], [0.767, 0.08], [1.219, 0.53], [1.219, 1.12], [1.19, 1.143], [-1.19, 1.143], [-1.219, 1.12], [-1.219, 0.53], [-0.767, 0.08]].forEach((p, i) => i ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1]));
  const ld = new T.ExtrudeGeometry(sh, { depth: 1.5, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 1 }); ld.rotateY(PI / 2);
  const L = [];
  for (let i = 0; i < 5; i++) { L.push(ld.clone().translate(7.05 + i * 1.55, CFLOOR + 0.02, 0)); L.push(ld.clone().translate(23.75 + i * 1.55, CFLOOR + 0.02, 0)); }
  c.add(merge(L), c.m(0xb2bcc5, { metal: 0.75, rough: 0.35 }), null, 'Container LD3-45');
  const bags = []; let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) bags.push(tint(rbox(0.5 + rnd() * 0.25, 0.22 + rnd() * 0.12, 0.34 + rnd() * 0.12, 0.05, 31.8 + rnd() * 2.2, CFLOOR + 0.14 + (i % 3) * 0.24, (rnd() - 0.5) * 1.4, { ry: rnd() * 0.6 }), [0x2b3a4e, 0x6b2f2f, 0x3d3d3d, 0x7a6a4f, 0x24485a][i % 5]));
  c.add(merge(bags), c.m(0xffffff, { metal: 0, rough: 0.8, vc: true }), null, 'Loose baggage in the bulk hold');
  c.add(box(0.02, 0.95, 2.2, 31.48, CFLOOR + 0.5, 0), c.m(0x7a8a5a, { metal: 0, rough: 0.9, op: 0.55 }), null, 'Net at the bulk cargo hold');
  c.add(merge(W), c.m(0xd7dadb, { metal: 0, rough: 0.8, side: T.DoubleSide }), null, 'Cargo hold lining', { recv: false });
})();
