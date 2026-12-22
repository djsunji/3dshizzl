/* ====================== KABINE ====================== */
c = comp({
  id: 'kabine', name: 'Passenger cabin', short: 'Cabin', cat: 'Cabin and cargo', ata: '25', color: 0x4b6a8f, clip: true, cast: false, recv: true, anchor: [14, 1.1, 0.3],
  text: 'Seats stand 2 + 2 on both sides of one aisle, so nobody sits in the middle. The floor is lower than on earlier CRJs relative to the windows, which gives more headroom: 1.89 m in the aisle. Boarding is through the front left door with its built-in airstair, so the aircraft needs no jet bridge. Two overwing exits per side, the passenger door and the service door serve for evacuation. The aft bulkhead of the cabin separates it from the baggage compartment at the same floor level.',
  facts: [['Typical', '76 to 90 seats'], ['Maximum', '90 seats (EASA type certificate)'], ['Cabin width', '2.55 m'], ['Aisle height', '1.89 m'], ['Layout', '2 + 2']],
  parts: ['Cabin floor', 'Seats (2 + 2)', 'Overhead bins', 'Ceiling lights', 'Galley', 'Wardrobe', 'Lavatory', 'Aft cabin wall']
});
const CABIN = { y: 0 };
const ROWS = range(0, 21, 21).map(i => 6.05 + i * 0.787);           // 22 Reihen mit 79 cm Abstand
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
  c.add(gridGeo(stepsBy(CKR + CKX, 24.7, 0.5), [-1, 1], (x, u) => [x, FLOOR, u * halfW(x, FLOOR, 0.05)], { uv: (x, u) => [x * 1.6, u * 3.4] }), c.m(0xffffff, { map: CARPET, metal: 0, rough: 0.95 }), null, 'Cabin floor with carpet');
  /* Sitz aus abgerundeten Teilen mit Eckenfarben: Polster, Kopfteil, Armlehnen, Gestell */
  function seatGeo(w, dpt, cFab, cHead, j) {
    const L = [];
    L.push(tint(rbox(dpt, 0.13, w - 0.04, 0.05, 0, 0.47, 0), cFab));
    L.push(tint(rbox(0.10, j ? 0.82 : 0.66, w - 0.03, 0.05, dpt * 0.5 + 0.02, j ? 0.93 : 0.84, 0, { rz: -0.14 }), cFab));
    L.push(tint(rbox(0.05, 0.2, w - 0.1, 0.03, dpt * 0.5 - 0.02, j ? 1.22 : 1.07, 0, { rz: -0.14 }), cHead));
    [-1, 1].forEach(s => { L.push(tint(rbox(dpt * 0.75, j ? 0.12 : 0.05, j ? 0.1 : 0.045, 0.02, 0.02, j ? 0.6 : 0.66, s * (w / 2 - (j ? 0.04 : 0.01))), j ? cFab : 0x8c949c)); L.push(tint(box(0.04, 0.4, 0.035, -0.05, 0.2, s * (w / 2 - 0.08)), 0x6c747c)); });
    return merge(L);
  }
  const putSeats = (geo, list, nm, mat) => { const im = new T.InstancedMesh(geo, mat, list.length), M = new T.Matrix4(); list.forEach((p, i) => { M.makeTranslation(p[0], FLOOR, p[1]); im.setMatrixAt(i, M); }); im.userData.sub = nm; im.receiveShadow = true; c.g.add(im); return list.length; };
  const mS = c.m(0xffffff, { metal: 0, rough: 0.85, vc: true });
  const Y = [];
  ROWS.forEach(x => [-0.99, -0.53, 0.53, 0.99].forEach(z => Y.push([x, z])));
  CABIN.y = putSeats(seatGeo(0.44, 0.46, 0x2c3f5e, 0xe8eaec, false), Y, 'Passenger seats (2 + 2)', mS);
  /* Gepäckfächer mit Lichtband */
  const prof = [[1.32, 0.61], [1.02, 0.61], [0.60, 0.64], [0.53, 0.72], [0.52, 0.96], [0.80, 1.03], [1.32, 1.03]];
  const shp = new T.Shape(); prof.forEach((p, i) => i ? shp.lineTo(p[0], p[1]) : shp.moveTo(p[0], p[1]));
  const B = [], LS = [], PS = [];
  [[5.6, 14.0], [14.05, 23.0]].forEach(r => SIDES.forEach(s => {
    const g = new T.ExtrudeGeometry(shp, { depth: r[1] - r[0], bevelEnabled: false }); g.rotateY(PI / 2); g.scale(1, 1, -1); g.translate(r[0], 0, 0);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = Math.abs(p.getZ(i)), y = p.getY(i); p.setZ(i, Math.min(z, halfW(x, y, 0.07)) * s); }
    const uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 1.18, (p.getY(i) - 0.59) / 0.46);
    g.computeVertexNormals(); B.push(g);
    /* Passagier-Service-Einheit unter dem Fach: Leselampen, Luftdüsen, Anzeigen */
    PS.push(gridGeo(stepsBy(r[0], r[1], 0.5), [0.66, 0.92], (x, z) => [x, 0.628 - (z - 0.66) * 0.07, z * s], { uv: (x, z) => [x / 0.787, (z - 0.66) / 0.26] }));
    LS.push(box(r[1] - r[0], 0.02, 0.06, (r[0] + r[1]) / 2, 1.05, 0.68 * s));
  }));
  c.add(merge(B), c.m(0xffffff, { map: BIN, metal: 0, rough: 0.5, glow: 0xeceae4, gi: 0.16 }), null, 'Overhead bins');
  c.add(merge(PS), c.m(0xffffff, { map: PSU, metal: 0, rough: 0.6, glow: 0xdedcd6, gi: 0.1 }), null, 'Passenger service units');
  c.add(merge(LS), c.m(0xfff1dc, { glow: 0xfff1dc, gi: 1.6, metal: 0, rough: 1 }), null, 'Ceiling lights');
  c.add(gridGeo(stepsBy(CKR + CKX, 24.7, 0.6), range(-0.62, 0.62, 6), (x, z) => [x, 1.19 - 0.12 * Math.pow(z / 0.62, 2), z]), c.m(0xf2f0ea, { metal: 0, rough: 0.7, glow: 0xf6f0e4, gi: 0.32, side: T.DoubleSide }), null, 'Ceiling panels');
  /* Bordküche rechts hinter der Servicetür, Garderobe links, hinten Toilette und Küchenschrank, Rückwand der Kabine */
  const wall = (x0, x1, z0, z1, top) => gridGeo([0, 1, 2, 3, 4, 5], [0, 1], (i, v) => { const q = [[x0, z0], [x1, z0], [x1, z1], [x0, z1], [x0, z0], [x0, z0]][i], y = lerp(FLOOR, top, v); return [q[0], y, Math.sign(q[1]) * Math.min(Math.abs(q[1]), halfW(q[0], y, 0.06))]; });
  c.add(merge([wall(5.02, 5.52, -0.34, -1.3, 1.02), wall(23.35, 24.65, -0.30, -1.3, 1.02)]), c.m(0xbfc6cd, { metal: 0.5, rough: 0.35 }), null, 'Galleys');
  c.add(merge([0, 1, 2].map(i => rbox(0.012, 0.42, 0.26, 0.004, 5.008, -0.28 + (i > 1 ? 0.48 : 0), -0.52 - (i % 2) * 0.3))), c.m(0x8e969e, { metal: 0.7, rough: 0.35 }), null, 'Galley trolleys and ovens');
  c.add(wall(4.86, 5.36, 0.34, 1.3, 1.02), c.m(0x33475f, { metal: 0, rough: 0.8 }), null, 'Wardrobe');
  c.add(merge([wall(23.35, 24.65, 0.30, 1.3, 1.02), box(0.02, 1.55, 0.5, 23.34, 0.10, 0.62)]), c.m(0xe2e4e6, { metal: 0.05, rough: 0.5 }), null, 'Lavatory');
  c.add(gridGeo([FLOOR, -0.2, 0.3, 0.8, 1.18], range(-1, 1, 12), (y, u) => [24.72, y, u * halfW(24.72, y, 0.05)]), c.m(0xd9dce0, { metal: 0.05, rough: 0.7 }), null, 'Aft cabin wall');
})();
byId.kabine.facts.push(['In the model', CABIN.y + ' seats, ' + ROWS.length + ' rows']);

/* ====================== FRACHTRÄUME ====================== */
c = comp({
  id: 'fracht', name: 'Baggage compartments', short: 'Baggage', cat: 'Cabin and cargo', ata: '25-50', color: 0xaeb8c1, clip: true, recv: true, anchor: [26.0, 0.3, 0.7],
  text: 'The main compartment lies behind the cabin at floor level, ahead of the aft pressure bulkhead: 12.4 m³, high enough to stand in, loaded through a large door on the left. Two low compartments under the cabin floor add 4.4 m³. Everything is loaded by hand; containers do not fit. The aft baggage lies far behind the centre of gravity, so its weight matters a lot for the trim. The compartments have smoke detectors and a fire extinguishing system.',
  facts: [['Aft compartment', '12.4 m³, door on the left'], ['Under the floor', '4.4 m³, two doors on the left'], ['Loading', 'loose (bulk), by hand'], ['Fire', 'smoke detection and extinguishing']],
  parts: ['Aft baggage compartment', 'Compartments under the floor', 'Loose baggage', 'Nets']
});
(function () {
  const F = [], W2 = [];
  F.push(gridGeo(stepsBy(8.6, 15.2, 0.4), [-1, 1], (x, u) => [x, CFLOOR, u * halfW(x, CFLOOR, 0.03)]), gridGeo(stepsBy(24.8, 27.1, 0.3), [-1, 1], (x, u) => [x, FLOOR, u * halfW(x, FLOOR, 0.05)]));
  W2.push(gridGeo(stepsBy(24.8, 27.1, 0.3), range(-0.45, PI + 0.45, 24), (x, t) => { const p = fpt(x, t, -0.07); return [x, Math.min(p[1], 1.15), p[2]]; }));
  c.add(merge(F), c.m(0x5a646f, { metal: 0.4, rough: 0.6 }), null, 'Compartment floor');
  const bags = []; let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, COL = [0x2b3a4e, 0x6b2f2f, 0x3d3d3d, 0x7a6a4f, 0x24485a];
  for (let i = 0; i < 46; i++) bags.push(tint(rbox(0.48 + rnd() * 0.2, 0.20 + rnd() * 0.06, 0.32 + rnd() * 0.08, 0.05, 8.9 + (i % 23) * 0.27, CFLOOR + 0.12 + (i > 22 ? 0.22 : 0), (rnd() - 0.5) * (i > 22 ? 0.8 : 0.45), { ry: rnd() * 0.4 }), COL[i % 5]));
  for (let i = 0; i < 44; i++) { const lay = Math.floor(i / 11), col = i % 11; bags.push(tint(rbox(0.55 + rnd() * 0.15, 0.24 + rnd() * 0.06, 0.38 + rnd() * 0.08, 0.05, 25.2 + (col % 4) * 0.5, FLOOR + 0.16 + lay * 0.28, (Math.floor(col / 4) - 1) * 0.52 + (rnd() - 0.5) * 0.1, { ry: (rnd() - 0.5) * 0.4 }), COL[(i * 3) % 5])); }
  c.add(merge(bags), c.m(0xffffff, { metal: 0, rough: 0.8, vc: true }), null, 'Loose baggage');
  c.add(merge([box(0.02, 0.42, 1.0, 8.65, CFLOOR + 0.22, 0), box(0.02, 0.42, 1.0, 15.15, CFLOOR + 0.22, 0), box(0.02, 1.5, 1.7, 24.95, FLOOR + 0.78, 0)]), c.m(0x7a8a5a, { metal: 0, rough: 0.9, op: 0.45 }), null, 'Nets');
  c.add(merge(W2), c.m(0xd7dadb, { metal: 0, rough: 0.8, side: T.DoubleSide }), null, 'Compartment lining', { recv: false });
})();
