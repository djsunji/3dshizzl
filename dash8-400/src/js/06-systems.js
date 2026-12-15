/* ====================== SYSTEME: LEITUNGEN, BEHÄLTER, GERÄTE ======================
   Leitungen tragen eine Streifentextur, deren Versatz die Strömung zeigt (uv.x = Bogenlänge in m). */
const FLOWS = {};
function flowMat(c, key, col) {
  if (!FLOWS[key]) {
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 8; const q = cv.getContext('2d');
    q.fillStyle = '#fff'; q.fillRect(0, 0, 64, 8); q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(0, 0, 26, 8);
    const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / 0.7, 1); t.encoding = T.sRGBEncoding;
    FLOWS[key] = { tex: t, on: false, sp: 1 };
  }
  const m = c.m(col, { metal: 0.2, rough: 0.45, map: FLOWS[key].tex, glow: col, gi: 0.18 });
  return m;
}
const P3 = a => V(a[0], a[1], a[2]);
const WR = f => WLE + f * WCR;                                   // x bei Tiefenanteil f an der Flügelwurzel
const finX = (h, f) => VT.le(h) + f * VT.ch(h);                    // x auf der Seitenflosse in Höhe h
const wpt = (s, f, side, dy) => { const p = foilPt(W, s, f, true, side); const q = foilPt(W, s, f, false, side); return [p[0], (p[1] + q[1]) / 2 + (dy || 0), p[2]]; };

/* ---------- Struktur (nur im Röntgen- und Strukturbild) ---------- */
c = comp({
  id: 'struktur', label: false, name: 'Spante, Holme, Rippen', short: 'Struktur', cat: 'Struktur', ata: '53', color: 0x9fb0bf, recv: true, anchor: [8, 1.2, -1.2],
  text: 'Unter der Haut tragen Ringspante (etwa alle 50 cm) und Längsstringer den Rumpf. Der Druck in der Kabine wird von der vorderen und hinteren Druckwand abgeschlossen. Im Flügel bilden Vorder- und Hinterholm mit den Rippen und den Beplankungen einen Kasten, der Biegung und Torsion aufnimmt und zugleich als Tank dient.',
  facts: [['Spantabstand', 'ca. 0,5 m'], ['Druckwände', 'vorn hinter dem Radom, hinten hinter dem Gepäckraum'], ['Flügelkasten', 'Vorderholm ca. 15 %, Hinterholm ca. 62 % der Tiefe']],
  parts: ['Ringspante', 'Druckwände', 'Vorderholm', 'Hinterholm', 'Rippen', 'Kabinenbodenträger']
});
(function () {
  const m = c.m(0x9fb0bf, { metal: 0.5, rough: 0.5 }), mb = c.m(0x7f8f9e, { metal: 0.4, rough: 0.55, op: 0.55 });
  const frames = [];
  for (let x = 1.592; x < FLEN - 0.4; x += 0.512) frames.push(tube(range(-PI / 2, 3 * PI / 2, 48).map(t => fpt(x, t, -0.03)), 0.022, { rs: 4, tension: 0 }));
  c.add(merge(frames), m, null, 'Ringspant');
  /* Druckwände */
  const bulk = x => { const g = gridGeo(range(0, 1, 6), range(0, TAU, 40), (r, t) => { const p = fpt(x, t - PI / 2, -0.04); return [x, lerp(sec(x).yc, p[1], r), p[2] * r]; }); return g; };
  c.add(bulk(RADX + 0.04), mb, null, 'Vordere Druckwand'); c.add(bulk(24.9), mb, null, 'Hintere Druckwand');
  SIDES.forEach(side => {
    [0.15, 0.62].forEach(f => c.add(gridGeo(stepsBy(0.2, SR - 0.1, 0.4), [0, 1], (s, v) => { const a = foilPt(W, s, f, false, side), b = foilPt(W, s, f, true, side); return [a[0], lerp(a[1], b[1], v), a[2]]; }), m, null, f < 0.3 ? 'Vorderholm' : 'Hinterholm'));
    const ribs = []; for (let s = 1.4; s < SR - 0.1; s += 0.55) ribs.push(wingRib(W, s, 0.15, 0.62, side));
    c.add(merge(ribs), m, null, 'Rippe');
  });
})();

/* ---------- Kraftstoff ---------- */
const FUEL = { plane: new T.Plane(V(0, -1, 0), 1.75) };
c = comp({
  id: 'kraftstoff', name: 'Kraftstoffanlage', short: 'Kraftstoff', cat: 'Systeme', ata: '28', color: 0xff9f1c, recv: true, anchor: [15.0, 1.75, 8.0],
  text: 'Der Kraftstoff liegt in zwei Flügeltanks, die als Integraltanks zwischen Vorder- und Hinterholm gebaut sind. Jeder Tank hat innen an der Gondel einen Sammeltank (Collector Bay), den Strahlpumpen (Ejector Pumps) stets gefüllt halten. Von dort fördert eine elektrische Zusatzpumpe zum Triebwerk, wo die triebwerksgetriebene Pumpe und die FMU die Menge zumessen. Über die Querleitung (Crossfeed) kann ein Tank beide Triebwerke versorgen, eine Umpumpleitung gleicht ungleiche Tankinhalte aus. Betankt wird per Druckbetankung an der rechten Gondel.',
  facts: [['Inhalt', '5318 kg (ca. 6526 l)'], ['Tanks', '2 Flügeltanks mit Sammeltank'], ['Pumpen', 'Strahlpumpen, elektrische Zusatzpumpen, Triebwerkspumpe'], ['Querspeisung', 'Crossfeed-Ventil'], ['Betankung', 'Druckbetankung rechte Gondel']],
  parts: ['Flügeltank links', 'Flügeltank rechts', 'Sammeltanks', 'Zusatzpumpen', 'Querleitung', 'Leitungen zum Triebwerk']
});
(function () {
  const mF = c.m(0xff9f1c, { metal: 0.1, rough: 0.5, op: 0.55 }); mF.userData.fuel = true; mF.clippingPlanes = [FUEL.plane];
  const mC = c.m(0xffb84d, { metal: 0.1, rough: 0.5, op: 0.7 }); mC.userData.fuel = true; mC.clippingPlanes = [FUEL.plane];
  const mL = flowMat(c, 'fuel', 0xff9f1c);
  const tank = (s0, s1, side, k) => { const g = wingSurf({ le: W.le, ch: W.ch, y: W.y, th: s => W.th(s) * k, cam: W.cam, tip: 99 }, s0, s1, 0.60, 0.35, side, 0.17); return merge([g, wingRib(W, s0, 0.17, 0.6, side).scale(1, 1, 1), wingRib(W, s1, 0.17, 0.6, side)]); };
  SIDES.forEach(side => {
    c.add(tank(1.3, 12.6, side, 0.86), mF, null, side > 0 ? 'Flügeltank links' : 'Flügeltank rechts');
    c.add(tank(3.85, 5.0, side, 0.9), mC, null, 'Sammeltank (Collector Bay)');
    const pump = wpt(4.4, 0.45, side, -0.12);
    c.add(cyl(0.07, 0.07, 0.18, 'y', pump[0], pump[1], pump[2], 12), c.m(0x6d757d, { metal: 0.7, rough: 0.35 }), null, 'Elektrische Zusatzpumpe');
    c.add(tube([pump, [pump[0] - 0.5, YP + 0.38, ZN * side], [XC + 1.0, YC + 0.46, ZN * side + 0.15 * side], [XC + 0.9, YC - 0.22, ZN * side + 0.12 * side]], 0.03, { rs: 6 }), mL, null, 'Leitung zum Triebwerk');
    c.add(tube([wpt(9.5, 0.3, side, -0.05), wpt(6.5, 0.32, side, -0.05), wpt(4.6, 0.35, side, -0.08)], 0.02, { rs: 6 }), mL, null, 'Strahlpumpen-Leitung');
  });
  c.add(tube([wpt(4.3, 0.5, 1, -0.1), wpt(1.2, 0.52, 1, -0.12), wpt(1.2, 0.52, -1, -0.12), wpt(4.3, 0.5, -1, -0.1)], 0.028, { rs: 6 }), mL, null, 'Querleitung (Crossfeed)');
  const cf = wpt(0.1, 0.52, 1, -0.12); c.add(sph(0.07, cf[0], cf[1], 0), c.m(0xe0e4e8, { metal: 0.7, rough: 0.3 }), null, 'Crossfeed-Ventil');
})();

/* ---------- Hydraulik: Systeme 1, 2 und 3 ---------- */
const HYDC = { h1: 0x3d8bff, h2: 0x2fbf71, h3: 0xb070ff };
function hydComp(id, nm, col, txt, facts, parts, anchor, build) {
  c = comp({ id, name: nm, short: nm.replace('Hydraulik ', 'Hyd '), cat: 'Systeme', ata: '29', color: col, recv: true, anchor, text: txt, facts, parts });
  const mL = flowMat(c, id, col), mD = c.m(col, { metal: 0.5, rough: 0.35 }), mG = c.m(0x8c949c, { metal: 0.7, rough: 0.3 });
  build(mL, mD, mG);
}
hydComp('hyd1', 'Hydraulik Nr. 1', HYDC.h1,
  'System Nr. 1 wird von der Pumpe am linken Triebwerk (EDP, 3000 psi, verstellbare Fördermenge) gespeist. Es versorgt die Landeklappen, die Radbremsen mit Anti-Skid, die inneren Roll-Störklappen, den unteren Stellzylinder des Seitenruders, die äusseren Höhenruder-Stellzylinder und die Power Transfer Unit (PTU). Fällt der Druck unter 2100 psi, sperrt ein Vorrangventil Klappen und PTU, damit die Ruder genug Druck behalten. Als Ersatz dient eine elektrische Standby-Pumpe.',
  [['Druck', '3000 psi'], ['Pumpe', 'EDP linkes Triebwerk + AC-Standby-Pumpe'], ['Verbraucher', 'Klappen, Bremsen, Spoiler innen, Seitenruder unten, Höhenruder aussen, PTU'], ['Inhalt', 'ca. 8 US qt']],
  ['Triebwerkspumpe links', 'Behälter', 'Standby-Pumpe', 'Vorrangventil', 'Klappenantrieb'], [XC + 0.8, YC - 0.75, ZN + 0.9],
  (mL, mD, mG) => {
    const z0 = ZN, pump = [XC + 0.78, YC - 0.40, z0 - 0.25], res = [XP + 4.40, YP + 0.42, z0 - 0.22], pdu = [WR(0.78), 1.40, 0];
    c.add(cyl(0.08, 0.08, 0.22, 'x', pump[0], pump[1], pump[2], 14), mD, null, 'Triebwerkspumpe (EDP) links');
    c.add(rbox(0.36, 0.30, 0.24, 0.06, res[0], res[1], res[2]), mD, null, 'Behälter System 1');
    c.add(cyl(0.07, 0.07, 0.2, 'x', XP + 4.95, YP - 0.32, z0 - 0.28, 12), mG, null, 'Standby-Pumpe');
    c.add(rbox(0.4, 0.22, 0.4, 0.05, pdu[0], pdu[1], 0), mG, null, 'Klappenantrieb (PDU)');
    c.add(tube([pump, [XC + 1.5, YC + 0.46, z0 - 0.30], [XP + 3.6, YP + 0.55, z0 - 0.27], res], 0.025), mL, null, 'Druckleitung');
    c.add(tube([res, [res[0] - 0.25, 1.50, z0 - 0.35], [WR(0.74), 1.52, 2.0], [pdu[0], pdu[1], 0.4]], 0.025), mL, null, 'Leitung zum Klappenantrieb');
    SIDES.forEach(side => c.add(tube([[pdu[0], pdu[1], 0.3 * side], wpt(2.5, 0.66, side, 0.0), wpt(8.5, 0.66, side, 0.0)], 0.012, { rs: 5 }), mG, null, 'Klappenwelle'));
    c.add(tube([[pdu[0], pdu[1], 0.4], [pdu[0] + 1.6, 1.12, 0.5], [22.0, 1.12, 0.5], [26.2, 1.12, 0.3], [finX(0.6, 0.58), VT.base + 0.6, 0.08], [finX(2.4, 0.58), VT.base + 2.4, 0.06], [finX(4.45, 0.58), VT.base + 4.45, 0.06], [HT.le(1.4) + 0.58 * HT.ch(1.4), HT.y(0), 1.4]], 0.02), mL, null, 'Leitung zum Leitwerk');
    c.add(tube([res, [MG.x + 0.06, MG.y + 0.06, z0 + 0.10], [MG.ax - 0.07, MG.ay + 0.40, z0 + 0.12]], 0.016), mL, null, 'Bremsleitung links');
    c.add(tube([[pdu[0], pdu[1], -0.2], [WR(0.80), 1.48, -2.5], [XP + 4.40, YP + 0.42, -ZN + 0.22], [MG.x + 0.06, MG.y + 0.06, -ZN - 0.10], [MG.ax - 0.07, MG.ay + 0.40, -ZN - 0.12]], 0.016), mL, null, 'Bremsleitung rechts');
    c.add(tube([wpt(2.6, 0.62, 1, 0.08), wpt(5.6, 0.60, 1, 0.12), wpt(7.2, 0.60, 1, 0.12)], 0.014), mL, null, 'Leitung zur Störklappe innen');
  });
hydComp('hyd2', 'Hydraulik Nr. 2', HYDC.h2,
  'System Nr. 2 wird von der Pumpe am rechten Triebwerk gespeist. Es fährt das Fahrwerk ein und aus, lenkt das Bugrad, versorgt die Not- und Parkbremse, die äusseren Roll-Störklappen, den oberen Stellzylinder des Seitenruders und die mittleren Höhenruder-Stellzylinder. Fällt System 2 aus, treibt die PTU mit Druck aus System 1 eine Pumpe in System 2 an, damit das Fahrwerk noch einfährt.',
  [['Druck', '3000 psi'], ['Pumpe', 'EDP rechtes Triebwerk + PTU'], ['Verbraucher', 'Fahrwerk, Bugradlenkung, Not-/Parkbremse, Spoiler aussen, Seitenruder oben, Höhenruder Mitte'], ['Inhalt', 'ca. 12 US qt']],
  ['Triebwerkspumpe rechts', 'Behälter', 'PTU', 'Fahrwerksventile', 'Bugradlenkung'], [XC + 0.8, YC - 0.75, -ZN - 0.9],
  (mL, mD, mG) => {
    const z0 = -ZN, pump = [XC + 0.78, YC - 0.40, z0 + 0.25], res = [XP + 4.40, YP + 0.42, z0 + 0.22], hub = [WR(0.76), 1.42, -0.5];
    c.add(cyl(0.08, 0.08, 0.22, 'x', pump[0], pump[1], pump[2], 14), mD, null, 'Triebwerkspumpe (EDP) rechts');
    c.add(rbox(0.40, 0.32, 0.26, 0.06, res[0], res[1], res[2]), mD, null, 'Behälter System 2');
    c.add(rbox(0.3, 0.2, 0.2, 0.05, XP + 4.95, YP - 0.30, z0 + 0.28), c.m(0xffb224, { metal: 0.5, rough: 0.4 }), null, 'Power Transfer Unit (PTU)');
    c.add(tube([pump, [XC + 1.5, YC + 0.46, z0 + 0.30], [XP + 3.6, YP + 0.55, z0 + 0.27], res], 0.025), mL, null, 'Druckleitung');
    SIDES.forEach(side => c.add(tube([res, [res[0] - 0.25, 1.50, z0 * 0.9], [WR(0.72), 1.52, ZN * side * 0.6], [XP + 3.9, YP + 0.35, ZN * side - 0.25 * side], [MG.x + 0.1, MG.y + 0.12, ZN * side - 0.15 * side]], 0.02), mL, null, 'Leitung zum Fahrwerk'));
    c.add(tube([hub, [WR(0.25), 0.95, -0.85], [9, -0.92, -0.80], [3.3, -0.98, -0.4], [NG.x + 0.1, NG.y + 0.05, -0.1]], 0.018), mL, null, 'Leitung zum Bugfahrwerk');
    c.add(tube([[hub[0], hub[1], -0.6], [hub[0] + 1.6, 1.12, -0.5], [22.0, 1.12, -0.5], [26.2, 1.12, -0.3], [finX(0.6, 0.58), VT.base + 0.6, -0.08], [finX(2.4, 0.58), VT.base + 2.4, -0.06], [finX(4.45, 0.58), VT.base + 4.45, -0.06], [HT.le(1.4) + 0.58 * HT.ch(1.4), HT.y(0), -1.4]], 0.02), mL, null, 'Leitung zum Leitwerk');
    c.add(tube([wpt(5.4, 0.62, -1, 0.08), wpt(8.5, 0.60, -1, 0.12), wpt(10.0, 0.60, -1, 0.12)], 0.014), mL, null, 'Leitung zur Störklappe aussen');
  });
hydComp('hyd3', 'Hydraulik Nr. 3', HYDC.h3,
  'System Nr. 3 ist ein kleines Reservesystem im Heck. Eine elektrische Gleichstrompumpe (DCMP) hält einen Druckspeicher zwischen 2600 und 3250 psi. Es versorgt nur die inneren Höhenruder-Stellzylinder, damit die Längssteuerung auch dann bleibt, wenn System 1 oder 2 oder beide Triebwerke ausfallen. Dazu kommt System Nr. 4: eine Handpumpe hinter dem Copiloten, die beim Notausfahren das Hauptfahrwerk in die Verriegelung drückt.',
  [['Druck', '2600 bis 3250 psi (Speicher)'], ['Pumpe', 'elektrische DC-Pumpe (DCMP)'], ['Verbraucher', 'innere Höhenruder-Stellzylinder'], ['System 4', 'Handpumpe für das Notausfahren']],
  ['DC-Motorpumpe', 'Druckspeicher', 'Isolationsventil'], [26.2, 0.9, 0.8],
  (mL, mD, mG) => {
    c.add(cyl(0.08, 0.08, 0.24, 'x', 26.0, 0.72, 0.38, 12), mD, null, 'DC-Motorpumpe (DCMP)');
    c.add(sph(0.13, 26.5, 0.78, -0.28, 1.6, 1, 1), mD, null, 'Druckspeicher');
    c.add(tube([[26.0, 0.72, 0.38], [26.9, 1.05, 0.12], [finX(0.6, 0.60), VT.base + 0.6, 0.0], [finX(2.4, 0.60), VT.base + 2.4, 0.0], [finX(4.45, 0.60), VT.base + 4.45, 0.0], [HT.le(0.6) + 0.58 * HT.ch(0.6), HT.y(0), 0.6]], 0.018), mL, null, 'Leitung zum Höhenruder');
  });

/* ---------- Elektrik ---------- */
c = comp({
  id: 'elektrik', name: 'Elektrische Anlage', short: 'Elektrik', cat: 'Systeme', ata: '24', color: 0xf5e04a, recv: true, anchor: [3.4, -0.9, -1.1],
  text: 'Die Dash 8-400 hat zwei getrennte Netze. Gleichstrom (28 V DC) liefern zwei Starter-Generatoren am Zubehörgetriebe der Triebwerke; sie lassen beim Anlassen auch die Triebwerke an. Dazu kommen Haupt-, Hilfs- und Notbatterie und zwei Transformator-Gleichrichter. Wechselstrom mit veränderlicher Frequenz (115 V, ca. 360 bis 500 Hz) kommt von zwei Generatoren am Propellergetriebe und speist vor allem Heizungen und Enteisung. Wechselstrom mit fester Frequenz (400 Hz) für Instrumente erzeugen statische Wechselrichter aus dem Gleichstromnetz.',
  facts: [['DC', '2 Starter-Generatoren 28 V, je 400 A'], ['Batterien', 'Haupt-, Hilfs- und Notbatterie (NiCd)'], ['AC wild', '2 Generatoren 115 V, frequenzvariabel, am Propellergetriebe'], ['AC fest', 'statische Wechselrichter 115/26 V, 400 Hz'], ['Bodenstrom', 'DC- und AC-Anschluss']],
  parts: ['DC-Starter-Generatoren', 'AC-Generatoren', 'Batterien', 'Transformator-Gleichrichter', 'Wechselrichter', 'Verteiler']
});
(function () {
  const mL = flowMat(c, 'elec', 0xf5e04a), mD = c.m(0xd8c23a, { metal: 0.5, rough: 0.4 }), mB = c.m(0x3a4048, { metal: 0.3, rough: 0.6 });
  SIDES.forEach(side => {
    const z0 = ZN * side, dc = [XC + 0.55, YC - 0.40, z0 + 0.28 * side], ac = [XP + 0.75, YP + 0.42, z0 - 0.18 * side];
    c.add(cyl(0.10, 0.10, 0.26, 'x', dc[0], dc[1], dc[2], 14), mD, null, 'DC-Starter-Generator');
    c.add(cyl(0.11, 0.11, 0.22, 'x', ac[0], ac[1], ac[2], 14), c.m(0xe8a33a, { metal: 0.5, rough: 0.4 }), null, 'AC-Generator (frequenzvariabel)');
    c.add(tube([dc, [XC + 1.5, YC + 0.50, z0 + 0.3 * side], [XP + 2.9, YP + 0.62, z0], wpt(2.0, 0.18, side, -0.02), [WR(0.15), 1.38, 0.5 * side], [12.4, 1.0, 0.78 * side], [6.0, 1.0, 0.78 * side], [3.6, -0.72, 0.6 * side]], 0.02), mL, null, 'Hauptleitung');
    c.add(tube([ac, [XP + 1.6, YP + 0.64, z0], [XP + 2.4, YP + 0.74, z0 - 0.2 * side], wpt(1.5, 0.12, side, 0.0)], 0.018), mL, null, 'AC-Leitung');
  });
  /* Elektronikraum unter dem Cockpitboden */
  c.add(rbox(1.2, 0.20, 0.80, 0.04, 3.35, -0.97, 0), mB, null, 'Verteiler (DC/AC Power)');
  c.add(rbox(0.32, 0.22, 0.26, 0.03, 2.85, -0.74, 0.36), mD, null, 'Hauptbatterie');
  c.add(rbox(0.26, 0.22, 0.22, 0.03, 2.85, -0.74, -0.05), mD, null, 'Hilfsbatterie');
  c.add(rbox(0.26, 0.22, 0.22, 0.03, 2.85, -0.74, -0.40), mD, null, 'Notbatterie');
  [0.45, -0.45].forEach(z => c.add(rbox(0.3, 0.2, 0.25, 0.03, 3.8, -0.74, z), mB, null, 'Transformator-Gleichrichter (TRU)'));
  c.add(rbox(0.25, 0.16, 0.2, 0.03, 4.4, -0.92, 0), mB, null, 'Statischer Wechselrichter');
})();

/* ---------- Zapfluft und Klimaanlage ---------- */
c = comp({
  id: 'zapfluft', name: 'Zapfluft (Pneumatik)', short: 'Zapfluft', cat: 'Systeme', ata: '36', color: 0xf0663c, recv: true, anchor: [15.0, 1.2, 2.6],
  text: 'Jedes Triebwerk gibt verdichtete heisse Luft aus dem Niederdruck- oder Hochdruckverdichter ab. Sie dient der Klimaanlage und Kabinendruck, den pneumatischen Enteisungsmatten und der Rücklauf-Kühlung. Ventile wählen je nach Leistung die Niederdruck- oder Hochdruckstufe, damit Druck und Temperatur passen. Die Leitungen laufen durch den Flügel und hinten im Rumpf zu den beiden Klimapaketen.',
  facts: [['Quellen', 'LP- und HP-Verdichter je Triebwerk, APU (Option)'], ['Nutzer', 'Klimaanlage, Druckkabine, Enteisungsmatten'], ['Ventile', 'HP-Ventil, Zapfluft-Absperrventil'], ['Überwachung', 'Leckage- und Überhitzungswarnung']],
  parts: ['HP-Ventil', 'Zapfluft-Absperrventil', 'Leitungen im Flügel', 'Querleitung im Rumpf']
});
(function () {
  const mL = flowMat(c, 'bleed', 0xf0663c), mV = c.m(0xd04a24, { metal: 0.6, rough: 0.35 });
  SIDES.forEach(side => {
    const z0 = ZN * side;
    c.add(sph(0.08, XC + 0.75, YC + 0.50, z0 - 0.25 * side), mV, null, 'Zapfluft-Absperrventil');
    c.add(tube([[XC + 0.8, YC + 0.30, z0 - 0.15 * side], [XC + 0.75, YC + 0.50, z0 - 0.25 * side], [XP + 2.6, YP + 0.64, z0 - 0.4 * side], wpt(2.2, 0.10, side, 0.0), [WR(0.10), 1.38, 0.8 * side], [WR(1.0) + 0.5, 1.0, 0.80 * side], [23.0, 0.30, 0.95 * side], [25.2, 0.12, 0.55 * side]], 0.045, { rs: 8 }), mL, null, 'Zapfluftleitung');
  });
  c.add(tube([[24.6, 0.1, 0.7], [24.9, 0.0, 0], [24.6, 0.1, -0.7]], 0.04, { rs: 8 }), mL, null, 'Querleitung');
})();
c = comp({
  id: 'klima', name: 'Klimaanlage und Druck', short: 'Klima', cat: 'Systeme', ata: '21', color: 0x56c2f0, recv: true, anchor: [25.8, 0.1, -1.1],
  text: 'Zwei Klimapakete im Heck kühlen die Zapfluft mit je einer Air Cycle Machine (Verdichter und Turbine auf einer Welle) und einem gemeinsamen Doppel-Wärmetauscher. Die aufbereitete Luft strömt über Kanäle an der Kabinendecke nach vorn, etwa ein Viertel ins Cockpit, drei Viertel in die Kabine. Ein Auslassventil an der hinteren Druckwand regelt den Kabinendruck. Ohne Zapfluft im Flug belüftet Stauluft über einen Einlass in der Rückenflosse.',
  facts: [['Pakete', '2 Air Cycle Machines im Heck'], ['Aufteilung', 'ca. 25 % Cockpit, 75 % Kabine'], ['Druckdifferenz', 'max. ca. 5,5 psi'], ['Kabinenhöhe', 'ca. 8000 ft bei 25 000 ft Flughöhe'], ['Notbelüftung', 'Stauluft über die Rückenflosse']],
  parts: ['Klimapaket 1', 'Klimapaket 2', 'Wärmetauscher', 'Verteilkanäle', 'Auslassventil', 'Stauluft-Einlass']
});
(function () {
  const mL = flowMat(c, 'pack', 0x56c2f0), mP = c.m(0x3b8fb5, { metal: 0.5, rough: 0.4 }), mH = c.m(0x8fa7b5, { metal: 0.6, rough: 0.35 });
  [0.42, -0.42].forEach((z, i) => c.add(rbox(0.9, 0.40, 0.38, 0.08, 25.65, 0.10, z * 0.93), mP, null, 'Klimapaket ' + (i + 1) + ' (Air Cycle Machine)'));
  c.add(rbox(0.35, 0.44, 0.90, 0.05, 26.6, 0.34, 0), mH, null, 'Doppel-Wärmetauscher');
  SIDES.forEach(side => c.add(tube([[25.3, 0.15, 0.42 * side], [24.6, 0.75, 0.85 * side], [22.8, 1.08, 0.62 * side], [6.0, 1.08, 0.62 * side], [4.0, 1.0, 0.42 * side], [3.2, 0.86, 0.32 * side]], 0.06, { rs: 8 }), mL, null, 'Verteilkanal Decke'));
  c.add(cyl(0.13, 0.13, 0.06, 'x', 24.95, -0.35, 0.4, 16), c.m(0xe0e4e8, { metal: 0.7, rough: 0.3 }), null, 'Auslassventil (Outflow Valve)');
  c.add(rbox(0.55, 0.13, 0.17, 0.03, 23.5, FT(23.5) + 0.20, 0), mH, null, 'Stauluft-Einlass in der Rückenflosse');
})();

/* ---------- Eis- und Regenschutz ---------- */
c = comp({
  id: 'eisschutz', name: 'Enteisung und Eisschutz', short: 'Enteisung', cat: 'Systeme', ata: '30', color: 0x3a3f46, recv: true, anchor: [13.9, 1.9, 11.0],
  text: 'Die Dash 8-400 enteist Flügel, Leitwerk und Triebwerkseinläufe mit pneumatischen Gummimatten (Boots), den schwarzen Streifen an den Vorderkanten. Zapfluft bläst ihre Kammern zyklisch auf, angesetztes Eis bricht ab und wird vom Fahrtwind weggetragen; dazwischen saugt Unterdruck die Matten flach an. Die Propellerblätter werden an den Wurzeln elektrisch beheizt, Frontscheiben, Staudrucksonden und Sonden ebenfalls. Ein Eisdetektor warnt, sobald sich Eis bildet.',
  facts: [['Flügel und Leitwerk', 'pneumatische Boots, zyklisch (Fast/Slow)'], ['Triebwerk', 'Einlauflippen mit Boots, Einlaufklappe gegen Eispartikel'], ['Propeller', 'elektrische Heizmatten'], ['Scheiben und Sonden', 'elektrisch beheizt'], ['Erkennung', 'Eisdetektor'], ['Ref Speeds INCR', 'höhere Mindestgeschwindigkeiten und frühere Stallwarnung bei Vereisung']],
  parts: ['Flügel-Boots innen', 'Flügel-Boots aussen', 'Höhenleitwerk-Boots', 'Seitenleitwerk-Boot', 'Verteilerventile', 'Eisdetektor']
});
(function () {
  const mk = () => c.m(0x15171a, { metal: 0, rough: 0.6, cc: 0.15 });
  const bootW = (F, s0, s1, side, nm, ord) => {
    const ss = stepsBy(s0, s1, 0.25), us = range(0, 1, 16), fOf = u => { const w = Math.abs(2 * u - 1); return 0.075 * w * w; };
    const g = gridGeo(ss, us, (s, u) => { const ch = F.ch(s), f = fOf(u), k = tipK(F, s), t = F.th(s) * nacaT(f) * k * (u > 0.5 ? 1 : -1), off = 0.006;
      const nx = f < 0.003 ? -1 : 0; return [F.le(s) + f * ch + nx * off, F.y(s) + ch * (camb(f, F.cam) * k + t) + (u > 0.5 ? off : -off) * (1 - Math.abs(nx)), s * side]; }, { flip: side < 0 });
    const m = mk(); m.emissive = lin(0x000000); const me = c.add(g, m, null, nm); ANIM.boots.push({ m, ord }); return me;
  };
  SIDES.forEach(side => {
    bootW(W, 1.45, 3.86, side, 'Flügel-Boot innen', 0); bootW(W, 4.94, 9.6, side, 'Flügel-Boot aussen', 1); bootW(W, 9.6, SR - 0.03, side, 'Flügel-Boot aussen', 1);
    bootW(HT, 0.30, HT.tip - 0.2, side, 'Höhenleitwerk-Boot', 2);
  });
  /* Seitenleitwerk: Boot an der Vorderkante */
  const g = gridGeo(stepsBy(1.45, VT.h - 0.3, 0.25), range(0, 1, 14), (h, u) => { const w = 2 * u - 1, f = 0.07 * w * w, ch = VT.ch(h); return [VT.le(h) + f * ch - (f < 0.003 ? 0.006 : 0), VT.base + h, (VT.th * nacaT(f) * ch + 0.006) * Math.sign(w || 1)]; });
  const m = mk(); c.add(g, m, null, 'Seitenleitwerk-Boot'); ANIM.boots.push({ m, ord: 3 });
  { const p = fpt(3.3, tOf(3.3, -0.35, 1), 0.03); c.add(rbox(0.10, 0.05, 0.05, 0.02, p[0], p[1], p[2]), c.m(0x707880, { metal: 0.6, rough: 0.4 }), null, 'Eisdetektor'); }
})();

/* ---------- APU ---------- */
c = comp({
  id: 'apu', name: 'Hilfstriebwerk (APU)', short: 'APU', cat: 'Systeme', ata: '49', color: 0x9a7bd8, recv: true, anchor: [30.2, 1.20, 0.5],
  text: 'Die Dash 8-400 kann im Heckkonus eine kleine Hilfsturbine tragen (Option). Sie liefert am Boden Gleichstrom und Zapfluft für die Klimaanlage, ohne dass ein Triebwerk laufen muss. Ohne APU nutzen viele Betreiber den Hotel-Modus: Das rechte Triebwerk läuft, die Propellerbremse hält den Propeller fest. Die Triebwerke selbst lassen die DC-Starter-Generatoren an, Batterie oder Bodenstrom genügt.',
  facts: [['Einbau', 'Option, im Heckkonus'], ['Liefert', 'DC-Strom und Zapfluft am Boden'], ['Alternative', 'Hotel-Modus mit Propellerbremse (rechtes Triebwerk)']],
  parts: ['Gasturbine', 'Generator', 'Lufteinlass', 'Abgasrohr']
});
(function () {
  const m = c.m(0x9a7bd8, { metal: 0.5, rough: 0.4 }), mx = c.m(0x50555b, { metal: 0.7, rough: 0.4 });
  c.add(cyl(0.16, 0.19, 0.7, 'x', 29.75, 0.80, 0, 20), m, null, 'Gasturbine');
  c.add(cyl(0.11, 0.11, 0.36, 'x', 29.2, 0.77, 0, 14), c.m(0xf5e04a, { metal: 0.5, rough: 0.4 }), null, 'Generator');
  c.add(tube([[30.1, 0.82, 0], [30.7, 0.84, 0], [FLEN + 0.09, sec(FLEN).yc, 0]], 0.05, { rs: 10 }), mx, null, 'Abgasrohr');
  c.add(tube([[29.6, 0.87, 0.05], [29.7, 0.97, 0.20]], 0.06, { rs: 10 }), mx, null, 'Lufteinlass');
})();

/* ---------- Avionik, Sonden, Licht ---------- */
c = comp({
  id: 'avionik', name: 'Radar, Sonden, Antennen', short: 'Avionik', cat: 'Avionik und Licht', ata: '34', color: 0x7fd3a8, recv: true, anchor: [0.5, -0.45, 0.6],
  text: 'Im Radom sitzt die Antenne des Wetterradars. Seitlich an der Nase messen Staudrucksonden (Pitot) und statische Anschlüsse den Luftdruck für die Air Data Computer, Anstellwinkelgeber liefern den Winkel für Stallwarnung und Stick Pusher. Auf und unter dem Rumpf sitzen Antennen für Funk (VHF), Transponder, DME, GPS und TCAS. Die Avionik Thales/Collins-Glascockpit zeigt alles auf fünf grossen Bildschirmen.',
  facts: [['Radar', 'Wetterradar im Radom'], ['Luftdaten', '2 ADC + Standby, beheizte Pitotrohre'], ['Stallschutz', 'Stick Shaker und Stick Pusher'], ['Bildschirme', '5 LCD (2 PFD, 2 MFD, ED)']],
  parts: ['Radarantenne', 'Pitotrohre', 'Anstellwinkelgeber', 'VHF-Antennen', 'Transponder/TCAS-Antennen', 'GPS-Antenne']
});
(function () {
  const m = c.m(0x7fd3a8, { metal: 0.5, rough: 0.4 }), mm = c.m(0xc8ced4, { metal: 0.9, rough: 0.2 }), ma = c.m(0xe9ecef, paint());
  const dish = new T.CircleGeometry(0.27, 32); dish.rotateY(-PI / 2 + 0.0); dish.translate(0.66, -0.70, 0);
  c.add(dish, m, null, 'Radarantenne'); c.add(rbox(0.22, 0.26, 0.26, 0.05, 0.84, -0.70, 0), c.m(0x5a6068, { metal: 0.6, rough: 0.4 }), null, 'Radarantrieb');
  SIDES.forEach(side => {
    const p = fpt(1.55, tOf(1.55, -0.62, side)), q = fpt(2.3, tOf(2.3, -0.25, side));
    c.add(rod(V(p[0], p[1], p[2]), V(p[0] - 0.12, p[1], p[2] + 0.18 * side), 0.012, 6), mm, null, 'Pitotrohr');
    c.add(cyl(0.032, 0.032, 0.012, 'z', q[0], q[1], q[2] + 0.004 * side, 14), mm, null, 'Anstellwinkelgeber'); c.add(box(0.075, 0.012, 0.035, q[0] + 0.03, q[1], q[2] + 0.024 * side), mm, null, 'Anstellwinkelgeber');
  });
  /* Blattantennen: flache, nach hinten geneigte Finnen oben und unten am Rumpf */
  [[6.6, 1], [9.2, 1], [11.4, 1], [5.6, -1], [10.2, -1], [19.4, -1]].forEach(a => {
    const y = a[1] > 0 ? FT(a[0]) : FB(a[0]), g = new T.CylinderGeometry(0.035, 0.085, 0.22, 10); g.scale(1, a[1], 0.14); g.rotateZ(-0.42 * a[1]);
    c.add(place(g, a[0] + 0.03, y + a[1] * 0.10, 0), ma, null, 'Antenne');
  });
  c.add(rbox(0.25, 0.03, 0.15, 0.015, 8.0, FT(8.0) + 0.01, 0), ma, null, 'GPS-Antenne');
})();
c = comp({
  id: 'licht', label: false, name: 'Aussenbeleuchtung', short: 'Licht', cat: 'Avionik und Licht', ata: '33', color: 0xff4040, recv: true, anchor: [14.9, 2.1, 0.3],
  text: 'Rote Anti-Collision-Blitzer (Beacon) oben und unten am Rumpf, weisse Blitzlichter an den Flügelspitzen und am Heck, Positionslichter links rot, rechts grün, hinten weiss. Landescheinwerfer sitzen in der Flügelvorderkante ausserhalb der Gondeln, Taxi- und Abrollscheinwerfer am Bugfahrwerk, Eisscheinwerfer beleuchten die Flügelvorderkante.',
  facts: [['Beacon', 'oben und unten, rot'], ['Strobe', 'Flügelspitzen und Heck, weiss'], ['Landelicht', 'Flügelvorderkante ausserhalb der Gondeln'], ['Eisscheinwerfer', 'beleuchten die Boots']],
  parts: ['Beacon oben', 'Beacon unten', 'Strobes', 'Landescheinwerfer', 'Eisscheinwerfer']
});
const LIGHTS = [];
(function () {
  const lm = (col, nm, g) => { const m = c.m(col, { glow: col, gi: 0, rough: 0.3 }); c.add(g, m, null, nm); LIGHTS.push({ m, col, nm }); return m; };
  lm(0xff2a20, 'Beacon oben', sph(0.055, 14.9, 1.825, 0, 1.6, 0.8, 1));
  lm(0xff2a20, 'Beacon unten', sph(0.055, 15.0, FB(15.0) - 0.02, 0, 1.6, 0.8, 1));
  SIDES.forEach(side => lm(0xffffff, 'Strobe', sph(0.04, W.le(SR) + W.ch(SR) - 0.10, W.y(ST) + 0.02, (ST - 0.06) * side, 1.2, 0.8, 0.8)));
  lm(0xffffff, 'Strobe Heck', sph(0.04, LEN - 0.03, HT.y(0), 0, 1, 1, 1));
  SIDES.forEach(side => lm(0xfff4d8, 'Landescheinwerfer', sph(0.07, W.le(5.35) + 0.012, W.y(5.35) - 0.035, 5.35 * side, 0.4, 0.8, 1.6)));
  SIDES.forEach(side => lm(0xe8f4ff, 'Eisscheinwerfer', sph(0.035, XP + 0.95, YP + 0.45, (ZN - 0.485) * side, 0.6, 1, 0.5)));
})();
