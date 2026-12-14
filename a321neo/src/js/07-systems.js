/* ====================== SYSTEME ====================== */
/* Strömungsanzeige: wandernde Streifen entlang der Leitungen (uv.x = Bogenlänge in m) */
const FLOW = (function () {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 4; const x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, 128, 0);
  g.addColorStop(0, '#000'); g.addColorStop(0.5, '#000'); g.addColorStop(0.78, '#fff'); g.addColorStop(0.86, '#fff'); g.addColorStop(1, '#000');
  x.fillStyle = g; x.fillRect(0, 0, 128, 4); const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1.4, 1); return t;
})();
const FLOWMATS = [];
function flowMat(cc, col, key, o) { const m = cc.m(col, Object.assign({ metal: 0.35, rough: 0.45, glow: col, gi: 0 }, o)); m.emissiveMap = FLOW; m.userData.flowKey = key; m.userData.noHi = false; FLOWMATS.push(m); return m; }
const onW = (s, f, h, side) => sideV(fv(W, s, f, h || 0), side || 1);
const engP = (s, y, z, side) => V(XE + s, YE + y, ZE * side + z);     // Punkt relativ zum Triebwerk
const pylP = (s, y, z, side) => V(XE + PYD + s, YE + y, ZE * side + z);   // Punkt im flügelfesten Teil des Pylons (PYD hinter dem Triebwerk)
const PIPE = { feed: [], hyd: {} };

/* ====================== KRAFTSTOFF ====================== */
c = comp({
  id: 'kraftstoff', name: 'Kraftstoffanlage', short: 'Kraftstoff', cat: 'Systeme', ata: '28', color: 0xff9c33, clip: true, vis: false, anchor: [20.6, -0.7, 9.4],
  text: 'Die A321 hat je Flügel einen Tank, dazu den Mitteltank im Mittelflügelkasten; aussen an den Flügelspitzen liegen Entlüftungstanks. Die Triebwerke werden nur aus den Flügeltanks versorgt: Je zwei elektrische Pumpen fördern über die Pylone. Den Mitteltank leeren Strahlpumpen in die Flügeltanks, sobald dort Platz ist. Ein Querspeiseventil verbindet beide Seiten, die APU bezieht Kraftstoff über eine eigene Leitung im Heck. Betankt wird unter Druck über einen Anschluss unter dem rechten Flügel. A321LR und XLR haben zusätzliche Tanks im hinteren Frachtraum.',
  facts: [['Inhalt Standard', 'ca. 23 500 L (Flügeltanks je ca. 7 700 L, Mitteltank ca. 8 200 L)'], ['A321LR', 'bis ca. 32 900 L mit 3 Zusatztanks'], ['A321XLR', 'fester Hecktank, bis ca. 39 700 L'], ['Pumpen', '2 je Flügeltank, Strahlpumpen im Mitteltank'], ['Betankung', 'Druckbetankung unter dem rechten Flügel']],
  parts: ['Flügeltanks', 'Mitteltank', 'Entlüftungstanks', 'Förderpumpen', 'Strahlpumpen', 'Triebwerksleitungen', 'Querspeiseventil', 'APU-Leitung', 'Betankungsanschluss']
});
const FUEL = { mats: [], plane: new T.Plane(V(0, -1, 0), 2) };
(function () {
  const shell = c.m(0xffc070, { metal: 0.1, rough: 0.4, op: 0.12 }), mFuel = c.m(0xff9022, { metal: 0.1, rough: 0.35, op: 0.55, glow: 0x6a3000, gi: 0.35 });
  mFuel.clippingPlanes = [FUEL.plane]; FUEL.mats.push(mFuel); mFuel.userData.fuel = true;
  const T1 = [[0, SB, 'Mitteltank'], [SB + 0.03, 15.85, 'Flügeltank'], [15.9, 16.45, 'Entlüftungstank']];
  T1.forEach((t, i) => {
    const g = foilGeo(W, stepsBy(t[0], t[1], 0.7), 0.16, 0.6, { sc: 0.86, nF: 8 }), gb = both(g);
    c.add(gb, shell, null, t[2] + (i ? ' (links und rechts)' : ''));
    if (i < 2) c.add(gb, mFuel, null, t[2] + ', Kraftstoff');
  });
  const mL = flowMat(c, 0xff9c33, 'fuel'), L = [], P = [];
  SIDES.forEach(side => {
    const pump = onW(2.6, 0.2, -0.75, side);
    PIPE.feed.push(tube([pump, onW(ZE - 0.4, 0.18, -0.7, side), onW(ZE, 0.16, -0.6, side), pylP(2.4, 1.17, 0.11, side), engP(2.4, 1.17, 0.11, side), engP(1.9, 1.19, 0.09, side), engP(1.2, 1.05, 0.22, side)], 0.035));
    P.push(cyl(0.07, 0.07, 0.2, 'x', pump.x, pump.y, pump.z, 12), cyl(0.07, 0.07, 0.2, 'x', pump.x + 0.3, pump.y, pump.z, 12));
    L.push(tube([onW(1.2, 0.2, -0.75, side), onW(2.2, 0.2, -0.75, side)], 0.03));                         // Strahlpumpe Mitteltank -> Flügeltank
  });
  L.push(tube([onW(2.6, 0.2, -0.75, 1).setZ(2.3), V(17.95, -1.55, 0.6), V(17.95, -1.55, -0.6), onW(2.6, 0.2, -0.75, -1).setZ(-2.3)], 0.03));   // Querspeiseleitung
  L.push(tube([V(17.95, -1.55, 0.6), V(18.6, -1.5, 1.05), V(24.5, -1.45, 1.05), V(34.5, -1.1, 0.85), V(38.6, -0.55, 0.6), V(40.9, 0.35, 0.25), V(41.4, 0.55, 0.1)], 0.022));   // APU-Leitung
  const rc = onW(7.8, 0.22, -1, -1);
  L.push(tube([rc, onW(6.4, 0.35, -0.6, -1), onW(2.0, 0.35, -0.6, -1), onW(2.0, 0.35, -0.6, 1), onW(9.0, 0.35, -0.6, 1)], 0.03));                      // Betankungsleitung
  PIPE.feed.forEach(g => L.push(g));
  c.add(merge(L), mL, null, 'Kraftstoffleitungen');
  P.push(box(0.4, 0.08, 0.3, rc.x, rc.y - 0.03, rc.z), cyl(0.12, 0.12, 0.22, 'z', 17.95, -1.55, 0, 14));
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumpen, Querspeiseventil, Betankungsanschluss');
})();

/* ====================== HYDRAULIK ====================== */
/* Stellzylinder-Positionen je Verbraucher und System (0 grün, 1 blau, 2 gelb) */
const ACT = { 0: [], 1: [], 2: [] };
(function () {
  const add = (k, p, ax) => ACT[k].push({ p, ax: ax || 'x' });
  SIDES.forEach(side => {
    add(0, onW(13.45, 0.72, 0, side)); add(1, onW(15.0, 0.72, 0, side));                                         // Querruder G + B
    [[0, 0], [1, 2], [2, 1], [3, 2], [4, 0]].forEach(q => { const r = SPOIL_S[q[0]], s = (r[0] + r[1]) / 2; add(q[1], sideV(fv(W, s, spF0(s) - 0.03, 0.4), side)); });   // Spoiler 1,5 G; 2,4 Y; 3 B
    const el = side > 0 ? [1, 0] : [2, 1]; add(el[0], sideV(fv(HT, 1.5, 0.66, 0), side)); add(el[1], sideV(fv(HT, 3.2, 0.66, 0), side));   // Höhenruder L: B+G, R: Y+B
  });
  [0, 1, 2].forEach(k => add(k, fv(VT, 0.7 + k * 0.9, 0.66, 0), 'y'));                                              // Seitenruder G, B, Y
})();
const HYD = [
  { id: 'hyd_g', name: 'Hydraulik grün', short: 'Grün', col: 0x3fbf5f, k: 0, eng: 1,
    text: 'Das grüne System wird von der Triebwerkspumpe an Triebwerk 1 versorgt. Es betätigt das Fahrwerk mit seinen Klappen, die Normalbremsen, die Schubumkehr von Triebwerk 1, Vorflügel und Klappen (mit blau beziehungsweise gelb), die Trimmflosse, die Querruder, das linke Höhenruder, das Seitenruder und die Spoiler 1 und 5. Die Kraftübertragungseinheit (PTU) koppelt es mit dem gelben System, ohne Flüssigkeit auszutauschen.',
    facts: [['Druck', '3 000 psi (207 bar)'], ['Pumpe', 'Triebwerkspumpe an Triebwerk 1'], ['Verbraucher', 'Fahrwerk, Normalbremsen, Klappen, Vorflügel, Ruder, Spoiler 1 und 5'], ['Kopplung', 'PTU zum gelben System']],
    parts: ['Triebwerkspumpe', 'Behälter', 'PTU', 'Leitungen', 'Stellzylinder'] },
  { id: 'hyd_b', name: 'Hydraulik blau', short: 'Blau', col: 0x4d7dff, k: 1, eng: 0,
    text: 'Das blaue System hat eine elektrische Pumpe und als Notversorgung die Stauluftturbine (RAT), die bei Ausfall beider Triebwerke oder der Stromversorgung aus der Rumpfunterseite klappt. Es versorgt Vorflügel, Querruder, beide Höhenruder, das Seitenruder und Spoiler 3 und treibt bei Bedarf den Notgenerator an.',
    facts: [['Druck', '3 000 psi (207 bar)'], ['Pumpe', 'elektrisch; im Notfall Stauluftturbine'], ['Verbraucher', 'Vorflügel, Querruder, Höhenruder, Seitenruder, Spoiler 3, Notgenerator']],
    parts: ['Elektropumpe', 'Stauluftturbine (RAT)', 'Behälter', 'Leitungen', 'Stellzylinder'] },
  { id: 'hyd_y', name: 'Hydraulik gelb', short: 'Gelb', col: 0xffd23f, k: 2, eng: 2,
    text: 'Das gelbe System wird von der Triebwerkspumpe an Triebwerk 2 und einer Elektropumpe versorgt; mit einer Handpumpe lassen sich am Boden die Frachttüren öffnen. Es betätigt die Klappen (mit grün), die Trimmflosse, das rechte Höhenruder, das Seitenruder, die Spoiler 2 und 4, die Bugradlenkung, die Ersatz- und Parkbremse und die Schubumkehr von Triebwerk 2.',
    facts: [['Druck', '3 000 psi (207 bar)'], ['Pumpen', 'Triebwerkspumpe an Triebwerk 2, Elektropumpe, Handpumpe'], ['Verbraucher', 'Klappen, Ruder, Spoiler 2 und 4, Bugradlenkung, Parkbremse, Frachttüren']],
    parts: ['Triebwerkspumpe', 'Elektropumpe', 'Handpumpe', 'Behälter', 'Leitungen', 'Stellzylinder'] }
];
const RAT = { g: null, blades: null };
HYD.forEach(h => {
  c = comp({ id: h.id, name: h.name, short: 'Hydraulik ' + h.short.toLowerCase(), cat: 'Systeme', ata: '29', color: h.col, vis: false, clip: true, text: h.text, facts: h.facts, parts: h.parts, anchor: [23.6, -0.75 - h.k * 0.25, -1.6 + h.k * 1.6] });
  const k = h.k, zr = [0.75, 0.25, -0.75][k], res = V(23.55, -1.05, zr), L = [], P = [];
  const mL = flowMat(c, h.col, h.id), mC = c.m(h.col, { metal: 0.5, rough: 0.35 });
  const yk = -1.18 + 0.05 * k, zk = -0.12 + 0.12 * k;                       // Hauptstrang im Rumpf unter dem Boden
  SIDES.forEach(side => {
    const pts = [res, V(23.0, yk, zk * 0.5 + 0.35 * side), onW(2.4, 0.66 + 0.012 * k, -0.4 + 0.2 * k, side)];
    stepsBy(3.2, 15.3, 0.9).forEach(s => pts.push(onW(s, 0.66 + 0.012 * k, -0.4 + 0.2 * k, side)));
    L.push(tube(pts, 0.026));
  });
  L.push(tube([res, V(24.6, yk, zk), V(35.0, yk + 0.05, zk), V(38.3, -0.15, zk), V(39.8, 0.55, zk * 0.6)], 0.026));             // nach hinten
  SIDES.forEach(side => L.push(tube([V(39.8, 0.55, zk * 0.6), sideV(fv(HT, 1.2, 0.6, 0), side), sideV(fv(HT, 3.4, 0.64, 0), side)], 0.02)));
  L.push(tube([V(39.8, 0.55, zk * 0.6), V(40.3, 1.4, zk * 0.4), fv(VT, 0.6, 0.6, 0.15 * (k - 1)), fv(VT, 0.7 + k * 0.9, 0.62, 0.15 * (k - 1))], 0.02));
  ACT[k].forEach(a => P.push(cyl(0.045, 0.045, 0.34, a.ax, a.p.x - (a.ax === 'x' ? 0.12 : 0), a.p.y, a.p.z, 10)));
  if (k !== 1) {                                                         // Trimmspindel grün + gelb, Klappenantrieb grün + gelb
    P.push(cyl(0.09, 0.09, 0.22, 'x', 40.45, 0.65 + (k ? 0.18 : 0), 0.18 * (k ? -1 : 1), 12));
    const side = h.eng === 1 ? 1 : -1, edp = engP(0.62, -0.62, 1.0, side);
    L.push(tube([edp, engP(0.9, 0.2, 0.75, side), engP(1.7, 1.1, 0.12, side), engP(2.6, 1.26, 0.085, side), pylP(2.6, 1.26, 0.085, side), onW(ZE + 0.1, 0.66 + 0.012 * k, -0.4 + 0.2 * k, side)], 0.024));
    P.push(cyl(0.11, 0.11, 0.26, 'x', edp.x, edp.y, edp.z, 12));
  }
  if (k !== 2) P.push(cyl(0.08, 0.08, 0.3, 'y', 21.0, -1.02, 0.25 * (k ? -1 : 1), 12));               // Vorflügelantrieb grün + blau
  if (k === 0) {                                                          // Fahrwerk und Bremsen
    L.push(tube([res, V(22.6, -1.1, 0.9), V(22.3, -1.05, 2.4)], 0.022), tube([res, V(22.6, -1.1, -0.9), V(22.3, -1.05, -2.4)], 0.022));
    L.push(tube([res, V(21.0, yk, 0.3), V(9.0, yk + 0.1, 0.3), V(5.7, -1.2, 0.2)], 0.022));
  }
  if (k === 2) {                                                          // Bugradlenkung, Frachttüren, Park- und Ersatzbremse
    L.push(tube([res, V(21.0, yk, -0.3), V(9.0, yk + 0.12, -0.3), V(5.6, -1.25, -0.15)], 0.022));
    L.push(tube([V(9.0, yk + 0.12, -0.3), V(8.4, -0.95, -1.2), V(8.2, -0.75, -1.65)], 0.018), tube([V(28.0, yk + 0.05, -0.12), V(29.4, -0.95, -1.2), V(29.6, -0.75, -1.65)], 0.018));
    P.push(cyl(0.1, 0.1, 0.3, 'x', 23.9, -1.4, -0.85, 12));
  }
  if (k === 1) {                                                          // Elektropumpe und Stauluftturbine
    P.push(cyl(0.1, 0.1, 0.3, 'x', 23.9, -1.4, 0.85, 12));
    const piv = V(24.35, -1.55, 1.25), rg = pivot(c.g, piv, piv.clone().add(V(0, 0, 1)), 1); RAT.g = rg;
    const tip = V(24.35, -2.85, 1.25);
    c.add(merge([rod(piv, tip, 0.05, 10), cyl(0.1, 0.06, 0.4, 'x', tip.x - 0.05, tip.y, tip.z, 14), sph(0.08, tip.x - 0.27, tip.y, tip.z, 1.4, 1, 1)]), mC, rg.inner, 'Stauluftturbine (RAT)');
    const bl = new T.Group(); bl.position.copy(tip).add(V(-0.22, 0, 0)); rg.inner.add(bl); RAT.blades = bl;
    c.add(merge([box(0.03, 0.82, 0.1, 0, 0.41, 0, { ry: 0.3 }), box(0.03, 0.82, 0.1, 0, -0.41, 0, { ry: -0.3 })]), c.m(0x2c3036, { metal: 0.4, rough: 0.5 }), bl, 'RAT-Propeller');
    L.push(tube([res, V(24.0, -1.4, 1.1), piv], 0.02));
  }
  P.push(cyl(0.2, 0.2, 0.5, 'y', res.x, res.y, res.z, 18));
  if (k === 0) P.push(box(0.36, 0.22, 0.3, 23.0, -1.3, 0.1));             // PTU zwischen grün und gelb
  c.add(merge(L), mL, null, 'Leitungen');
  c.add(merge(P), mC, null, 'Behälter, Pumpen, Stellzylinder');
});

/* ====================== ELEKTRIK ====================== */
c = comp({
  id: 'elektrik', name: 'Elektrik und Avionikraum', short: 'Elektrik', cat: 'Systeme', ata: '24', color: 0xb48cff, vis: false, clip: true, anchor: [6.3, -0.95, 1.3],
  text: 'Je ein Generator mit konstanter Drehzahl (IDG) an den Triebwerken und einer an der APU liefern 115 V Wechselstrom mit 400 Hz. Transformator-Gleichrichter erzeugen daraus 28 V Gleichstrom. Zwei Batterien und ein Notgenerator, den das blaue Hydrauliksystem antreibt, sichern den Notbetrieb. Die Geräteschränke stehen im Avionikraum unter dem Cockpit, am Boden speist ein Aussenbordanschluss unter dem Bug vor dem Bugfahrwerk ein.',
  facts: [['Generatoren', '2 × IDG 90 kVA, APU 90 kVA'], ['Wechselstrom', '115 V, 400 Hz'], ['Gleichstrom', '28 V über 3 Transformator-Gleichrichter'], ['Batterien', '2 × 23 Ah'], ['Notversorgung', 'Notgenerator (blau), statischer Wechselrichter']],
  parts: ['Avionikraum', 'Batterien', 'Generatorleitungen', 'Kabelbündel', 'Aussenbordanschluss']
});
(function () {
  const mR = c.m(0x3a4450, { metal: 0.5, rough: 0.5 }), mW = flowMat(c, 0xb48cff, 'elec'), mB = c.m(0x6b4fb8, { metal: 0.3, rough: 0.5 }), R = [];
  [5.95, 6.6, 7.25].forEach(xx => SIDES.forEach(side => R.push(rbox(0.55, 0.95, 0.5, 0.02, xx, -1.3, 0.75 * side))));
  SIDES.forEach(side => R.push(rbox(1.6, 0.75, 0.32, 0.02, 4.4, -1.35, 0.68 * side)));
  c.add(merge(R), mR, null, 'Geräteschränke im Avionikraum');
  c.add(merge([rbox(0.3, 0.24, 0.24, 0.02, 6.0, -1.82, 0.16), rbox(0.3, 0.24, 0.24, 0.02, 6.0, -1.82, -0.16)]), mB, null, 'Batterien');
  const L = [];
  SIDES.forEach(side => {
    L.push(tube([engP(0.7, -0.55, 0.9, side), engP(1.2, 0.5, 0.6, side), engP(2.5, 1.265, -0.07, side), pylP(2.75, 1.265, -0.07, side), onW(ZE, 0.2, 0.25, side), onW(2.2, 0.22, 0.3, side), V(17.6, -0.75, 1.5 * side), V(8.0, -0.78, 1.5 * side), V(6.9, -0.9, 0.95 * side)], 0.03));
  });
  L.push(tube([V(41.6, 0.6, -0.2), V(39.5, 0.2, -0.7), V(36.0, -0.75, -1.55), V(18.0, -0.78, -1.6), V(8.0, -0.82, -1.55), V(7.25, -0.95, -1.0)], 0.03));
  L.push(tube([V(2.65, FB(2.65) + 0.06, -0.12), V(3.3, -1.45, -0.55), V(5.7, -1.4, -0.7)], 0.03));
  c.add(merge(L), mW, null, 'Generator- und Speiseleitungen');
  c.add(box(0.3, 0.05, 0.2, 2.65, FB(2.65) + 0.02, -0.12), mB, null, 'Aussenbordanschluss');
})();

/* ====================== ZAPFLUFT UND KLIMA ====================== */
c = comp({
  id: 'zapfluft', name: 'Zapfluft (Pneumatik)', short: 'Zapfluft', cat: 'Systeme', ata: '36', color: 0xff6a3d, vis: false, clip: true, anchor: [18.4, -0.6, 3.4],
  text: 'Heisse Druckluft wird aus dem Hochdruckverdichter entnommen, im Normalfall aus der Zwischenstufe, bei wenig Schub aus der Endstufe. Ein Vorkühler im Pylon kühlt sie mit Fan-Luft auf rund 200 °C, dann führen Leitungen am Vorderholm zum Rumpf. Ein Querverbindungsventil koppelt beide Seiten, die APU und ein Bodenanschluss können einspeisen. Die Luft versorgt die Klimaanlage, die Flügelenteisung an den Vorflügeln 3 bis 5, die Anlasser der Triebwerke und den Druck in den Hydraulikbehältern.',
  facts: [['Entnahme', 'HP-Verdichter, Zwischen- und Endstufe'], ['Temperatur', 'ca. 200 °C nach dem Vorkühler'], ['Druck', 'ca. 40 psi geregelt'], ['Flügelenteisung', 'Vorflügel 3 bis 5'], ['Anlassen', 'über APU, Bodenwagen oder Gegentriebwerk']],
  parts: ['Vorkühler', 'Leitungen am Vorderholm', 'Querverbindungsventil', 'APU-Leitung', 'Enteisungsrohre', 'Bodenanschluss']
});
(function () {
  const mD = flowMat(c, 0xff6a3d, 'bleed', { metal: 0.6, rough: 0.35 }), L = [], P = [];
  SIDES.forEach(side => {
    const p = [engP(1.5, 0.75, -0.2, side), engP(2.2, 1.08, -0.06, side), engP(2.75, 1.13, -0.04, side), pylP(2.9, 1.13, -0.04, side)];
    stepsBy(ZE - 0.3, 1.3, 0.7).forEach(s => p.push(onW(s, 0.11, 0.1, side)));
    p.push(V(17.7, -1.25, 0.7 * side), V(17.4, -1.55, 0.55 * side));
    L.push(tube(p, 0.06));
    const wai = [onW(ZE - 0.3, 0.11, 0.1, side), onW(ZE + 0.6, 0.11, 0.1, side)]; stepsBy(8.7, 16.1, 0.7).forEach(s => wai.push(onW(s, 0.06, 0, side)));
    L.push(tube(wai, 0.03));
    P.push(rbox(0.45, 0.22, 0.2, 0.03, XE + PYD + 2.45, YE + 1.11, ZE * side - 0.04));
  });
  L.push(tube([V(17.4, -1.55, 0.55), V(17.4, -1.55, -0.55)], 0.06));
  L.push(tube([V(41.3, 0.5, 0.0), V(39.4, -0.1, 0.75), V(35.5, -1.1, 0.95), V(24.6, -1.25, 0.95), V(18.4, -1.45, 0.62), V(17.4, -1.55, 0.55)], 0.05));
  c.add(merge(L), mD, null, 'Zapfluftleitungen');
  P.push(cyl(0.11, 0.11, 0.3, 'z', 17.4, -1.55, 0, 14), box(0.25, 0.16, 0.25, 18.1, -2.2, 0.4));
  c.add(merge(P), c.m(0x8a5a40, { metal: 0.6, rough: 0.4 }), null, 'Vorkühler, Querverbindungsventil, Bodenanschluss');
})();
c = comp({
  id: 'klima', name: 'Klimaanlage und Druckregelung', short: 'Klima', cat: 'Systeme', ata: '21', color: 0x57e3c4, clip: true, vis: false, anchor: [16.2, -2.25, 1.5],
  text: 'Zwei Klimaaggregate (Packs) vorn in der Rumpf-Flügel-Verkleidung kühlen die Zapfluft mit Stauluft und einer Kühlturbine. In der Mischkammer unter dem Kabinenboden kommt gefilterte Umluft dazu; Steigleitungen in den Seitenwänden führen die Luft an die Kabinendecke, das Cockpit erhält eine eigene Leitung. Das Auslassventil hinten rechts regelt den Kabinendruck.',
  facts: [['Packs', '2 Luftkreislauf-Kühlaggregate'], ['Umluft', 'ca. 40 %, HEPA-Filter'], ['Kabinenhöhe', 'höchstens ca. 2 400 m (8 000 ft)'], ['Druckregler', '2 automatische, 1 manuell']],
  parts: ['Pack 1 und 2', 'Stauluft-Einlässe', 'Mischkammer', 'Umluftgebläse', 'Steigleitungen', 'Deckenkanäle', 'Auslassventil']
});
(function () {
  const mU = c.m(0x4e8f84, { metal: 0.5, rough: 0.4 }), mD = flowMat(c, 0x57e3c4, 'pack', { metal: 0.2, rough: 0.5 }), U = [], L = [];
  SIDES.forEach(side => {
    U.push(rbox(1.9, 0.48, 0.7, 0.06, 16.3, -1.9, 0.85 * side), cyl(0.2, 0.2, 0.36, 'z', 15.7, -1.9, 0.85 * side, 16), cyl(0.22, 0.22, 0.3, 'x', 15.2, -1.05, 0.6 * side, 16));
    L.push(tube([V(17.4, -1.55, 0.55 * side), V(16.9, -1.7, 0.85 * side)], 0.07));
    L.push(tube([V(16.3, -1.62, 0.85 * side), V(15.6, -1.25, 0.55 * side), V(15.0, -1.0, 0.25 * side)], 0.09));
    L.push(tube([V(15.0, -1.0, 0), V(15.1, -0.9, 1.25 * side), V(15.2, -0.2, 1.75 * side), V(15.25, 1.0, 1.72 * side), V(15.3, 1.85, 0.6 * side)], 0.09));
    L.push(tube([V(4.6, 1.88, 0.5 * side), V(36.2, 1.88, 0.5 * side)], 0.07, { dens: 0.6 }));
  });
  U.push(cyl(0.34, 0.34, 0.6, 'y', 15.0, -1.0, 0, 20));
  L.push(tube([V(15.0, -1.0, 0), V(9.0, -0.72, -0.15), V(4.2, -0.72, -0.15), V(3.9, 0.1, -0.15)], 0.07));
  const ov = fpt(34.0, tOf(34.0, -1.05, -1), 0.012); U.push(rbox(0.5, 0.3, 0.06, 0.02, ov[0], ov[1], ov[2]));
  c.add(merge(U), mU, null, 'Packs, Mischkammer, Umluftgebläse, Auslassventil');
  c.add(merge(L), mD, null, 'Luftkanäle');
})();

/* ====================== APU ====================== */
c = comp({
  id: 'apu', name: 'Hilfstriebwerk (APU)', short: 'APU', cat: 'Systeme', ata: '49', color: 0xc9b58a, clip: true, anchor: [42.2, 0.95, 0.75],
  text: 'Im Heckkonus, hinter einem Brandschott, sitzt eine kleine Gasturbine (Honeywell 131-9A oder Pratt & Whitney Canada APS 3200). Sie liefert am Boden und im Notfall Strom über einen eigenen Generator und Zapfluft für Klimaanlage und Triebwerksanlass. Die Luft kommt durch eine Einlassklappe an der Unterseite des Heckkonus, das Abgas tritt an der Heckspitze aus.',
  facts: [['Typ', 'Honeywell 131-9A oder P&WC APS 3200'], ['Generator', '90 kVA'], ['Startgrenze', 'bis ca. 12 000 m (39 000 ft)'], ['Brandschutz', 'Brandschott, eigene Löschflasche']],
  parts: ['Gasturbine', 'Getriebe', 'Generator', 'Lufteinlauf mit Klappe', 'Abgasrohr', 'Brandschott']
});
const APU = { flap: null };
(function () {
  const mA = c.m(0xc9b58a, { metal: 0.7, rough: 0.35 }), mE = c.m(0x5b5f64, { metal: 0.8, rough: 0.4 });
  const sF = sec(40.6);
  c.add(gridGeo(range(0, 1, 4), TS, (r, t) => { const p = fpt(40.6, t, -0.03); return [40.6, lerp(sF.yc, p[1], r), p[2] * r]; }), c.m(0x9aa3ab, { metal: 0.6, rough: 0.4, op: 0.55 }), null, 'Brandschott');
  c.add(merge([cyl(0.3, 0.33, 1.2, 'x', 41.9, 0.72, 0, 24), rbox(0.5, 0.36, 0.48, 0.05, 41.35, 0.45, 0), cyl(0.16, 0.16, 0.36, 'x', 41.15, 0.5, 0.3, 14)]), mA, null, 'Gasturbine, Getriebe, Generator');
  const end = sec(LEN);
  c.add(merge([tube([V(42.45, 0.74, 0), V(43.5, 0.74, 0), V(LEN - 0.01, end.yc, 0)], 0.15, { rs: 14 }), tube([V(41.25, FB(41.25) + 0.1, -0.05), V(41.4, 0.1, -0.05), V(41.7, 0.42, 0)], 0.13, { rs: 12 })]), mE, null, 'Abgasrohr und Lufteinlauf');
  const h0 = V(41.05, FB(41.05) - 0.005, 0), p = pivot(c.g, h0.clone().add(V(0, 0, -0.2)), h0.clone().add(V(0, 0, 0.2)), 1); APU.flap = p;
  c.add(gridGeo(stepsBy(41.05, 41.6, 0.1), [-0.17, 0.17], (x, z) => [x, FB(x) - 0.008, z], { flip: true }), LIVM.apu = c.m(0xe6e8ea, paint({ side: T.DoubleSide })), p.inner, 'Einlassklappe');
})();

/* ====================== WASSER, SAUERSTOFF, BRANDSCHUTZ ====================== */
c = comp({
  id: 'wasser', name: 'Wasser und Abwasser', short: 'Wasser', cat: 'Systeme', ata: '38', color: 0x6fb6ff, vis: false, clip: true, anchor: [34.9, -0.9, 1.2],
  text: 'Ein Trinkwassertank im hinteren Unterflurbereich versorgt Bordküchen und Waschbecken; Druckluft drückt das Wasser durch die Leitungen. Die Vakuumtoiletten fördern mit Unterdruck in einen Abwassertank daneben, der am Boden über eine Wartungsklappe entleert wird.',
  facts: [['Trinkwasser', 'ca. 200 L'], ['Abwasser', 'ca. 170 L'], ['Toiletten', 'Vakuumsystem'], ['Frostschutz', 'beheizte Leitungen und Abläufe']],
  parts: ['Trinkwassertank', 'Abwassertank', 'Leitungen', 'Wartungsanschlüsse']
});
(function () {
  c.add(merge([cyl(0.27, 0.27, 1.1, 'x', 34.95, -1.3, 0.42, 18), cyl(0.25, 0.25, 0.95, 'x', 35.2, -1.0, -0.45, 18)]), c.m(0x4f86c6, { metal: 0.5, rough: 0.4 }), null, 'Trinkwasser- und Abwassertank');
  const mL = flowMat(c, 0x6fb6ff, 'water', { metal: 0.3, rough: 0.4 });
  c.add(merge([tube([V(34.4, -1.2, 0.42), V(20, -0.66, 0.45), V(6.0, -0.66, 0.45), V(4.4, -0.45, 1.05)], 0.02), tube([V(34.4, -1.2, 0.42), V(36.0, -0.6, 0.8), V(37.3, -0.45, 0.6)], 0.02), tube([V(35.8, -0.5, -1.0), V(35.7, -0.8, -0.5)], 0.025), tube([V(4.4, -0.5, 1.0), V(6.8, -0.7, -0.45), V(34.6, -0.95, -0.45)], 0.025)]), mL, null, 'Wasser- und Abwasserleitungen');
})();
c = comp({
  id: 'sauerstoff', name: 'Sauerstoff', cat: 'Systeme', ata: '35', color: 0x9be86f, vis: false, clip: true, anchor: [7.0, 1.4, -1.2],
  text: 'Die Piloten atmen im Notfall aus Schnellmasken, die eine Hochdruckflasche im Avionikraum versorgt. Für die Kabine sitzen über jeder Sitzreihe chemische Sauerstoffgeneratoren in den Passagier-Serviceeinheiten; fällt der Kabinendruck, fallen die Masken heraus, und ein Zug an der Maske startet den Generator für rund 15 Minuten. Dazu kommen tragbare Flaschen für die Besatzung.',
  facts: [['Cockpit', 'Hochdruckflasche, Schnellmasken'], ['Kabine', 'chemische Generatoren, ca. 15 min'], ['Auslösung', 'automatisch ab ca. 4 300 m Kabinenhöhe']],
  parts: ['Besatzungsflasche', 'Schnellmasken', 'Chemische Generatoren', 'Tragbare Flaschen']
});
(function () {
  const mB = c.m(0x9be86f, { metal: 0.5, rough: 0.35 }), G = [];
  c.add(merge([cyl(0.12, 0.12, 0.75, 'x', 6.6, -1.62, 1.15, 16), sph(0.12, 6.975, -1.62, 1.15), sph(0.12, 6.225, -1.62, 1.15)]), mB, null, 'Sauerstoffflasche für die Besatzung');
  c.add(tube([V(6.6, -1.62, 1.15), V(5.4, -1.0, 1.25), V(3.6, -0.35, 1.30), V(2.98, 0.02, 1.28), V(3.62 + CKDX, 0.19, OXB_Z)], 0.015), flowMat(c, 0x9be86f, 'oxy'), null, 'Leitung zu den Schnellmasken');
  for (let r = 0; r < 36; r++) { const x = r < 4 ? 5.75 + r * 0.91 : r < 9 ? 9.6 + (r - 4) * 0.737 : r < 22 ? 14.45 + (r - 9) * 0.737 : 25.3 + (r - 22) * 0.737; SIDES.forEach(s => G.push(box(0.18, 0.05, 0.42, x, 1.09, 1.0 * s))); }
  c.add(merge(G), c.m(0xd6e8c8, { metal: 0.2, rough: 0.6 }), null, 'Chemische Sauerstoffgeneratoren in den Serviceeinheiten');
})();
c = comp({
  id: 'brandschutz', name: 'Brandschutz', short: 'Brandschutz', cat: 'Systeme', ata: '26', color: 0xff4f4f, vis: false, clip: true, anchor: [XE + 2.2, YE + 1.9, ZE + 0.3],
  text: 'Jedes Triebwerk hat zwei Brandmeldeschleifen und zwei Löschmittelflaschen im Pylon; mit dem Feuerschalter wird das Triebwerk von Kraftstoff, Hydraulik und Zapfluft getrennt und gelöscht. Die APU hat eine eigene Flasche im Heck. Rauchmelder überwachen Frachträume, Waschräume und den Avionikraum; eine Löschflasche kann in den vorderen oder hinteren Frachtraum entladen werden.',
  facts: [['Triebwerke', '2 Flaschen je Triebwerk'], ['APU', '1 Flasche, löscht am Boden selbsttätig'], ['Frachträume', 'Rauchmelder, 1 Löschflasche'], ['Waschräume', 'Rauchmelder, Löscher im Abfallbehälter']],
  parts: ['Triebwerks-Löschflaschen', 'APU-Löschflasche', 'Frachtraum-Löschflasche', 'Rauchmelder', 'Löschleitungen']
});
(function () {
  const mR = c.m(0xd73a3a, { metal: 0.4, rough: 0.35 }), B = [], L = [];
  SIDES.forEach(side => { [1.6, 2.1].forEach(s => B.push(sph(0.14, XE + PYD + s, YE + 0.86, ZE * side))); L.push(tube([V(XE + PYD + 2.1, YE + 0.86, ZE * side), V(XE + PYD + 1.6, YE + 0.86, ZE * side), V(XE + 2.55, YE + 0.95, ZE * side), V(XE + 2.2, YE + 1.16, ZE * side), V(XE + 1.3, YE + 1.22, ZE * side), V(XE + 0.9, YE + 1.0, ZE * side + 0.5)], 0.015)); });
  B.push(sph(0.13, 40.3, 0.2, 0.55), sph(0.17, 22.7, -0.82, -0.9));
  L.push(tube([V(22.7, -0.82, -0.9), V(14.0, -0.68, -0.9), V(9.0, -0.68, -0.9)], 0.015), tube([V(22.7, -0.82, -0.9), V(25.0, -0.68, -0.9), V(31.0, -0.68, -0.9)], 0.015), tube([V(40.3, 0.2, 0.55), V(41.3, 0.55, 0.35)], 0.015));
  [8.5, 11.5, 13.8, 25.0, 28.0, 30.5, 33.0].forEach(x => B.push(box(0.12, 0.05, 0.12, x, FLOOR - 0.28, 0)));
  c.add(merge(B), mR, null, 'Löschflaschen und Rauchmelder');
  c.add(merge(L), flowMat(c, 0xff4f4f, 'fire'), null, 'Löschleitungen');
})();

/* ====================== SENSOREN UND ANTENNEN ====================== */
c = comp({
  id: 'sensoren', name: 'Sensoren und Antennen', short: 'Antennen', cat: 'Avionik und Licht', ata: '34', color: 0x6c7a88, clip: true, anchor: [9.4, 2.45, 0.3],
  text: 'Im Radom schwenkt die Wetterradarantenne. Am Bug messen drei Staurohre (Pitot) den Gesamtdruck, statische Druckentnahmen den Umgebungsdruck; drei Anstellwinkelgeber und zwei Temperaturfühler ergänzen die Luftdaten für die drei ADIRUs. Auf Rücken und Bauch sitzen Antennen für Funk (VHF), Transponder (ATC), Kollisionswarnung (TCAS), Entfernungsmessung (DME), GPS und die Funkhöhenmesser, in der Spitze der Seitenflosse die VOR-Antennen.',
  facts: [['Luftdaten', '3 Pitot, 6 statische Entnahmen, 3 AoA, 2 TAT'], ['Navigation', '3 ADIRU, GPS, VOR, DME, ILS'], ['Funk', '3 VHF, SATCOM wahlweise'], ['Radar', 'Wetterradar mit Windscherungswarnung']],
  parts: ['Wetterradar', 'Staurohre', 'Anstellwinkelgeber', 'Statikanschlüsse', 'VHF', 'ATC', 'TCAS', 'DME', 'GPS', 'Funkhöhenmesser', 'VOR']
});
/* Luftdatensonden am Bug, Lage nach dem Airbus-Bild: [x, y, Seite]. Staurohre und Temperaturfühler tief am Bug, Anstellwinkelgeber seitlich
   darüber, Statikplatten vorne unter den Frontscheiben und hinter Tür 1. prb liefert Fusspunkt b, Flächennormale n und Kopfpunkt e. */
const PROBES = {
  pitot: [[2.50, -1.74, 1], [2.50, -1.74, -1], [2.92, -1.66, 1]], aoa: [[3.15, -1.13, 1], [3.15, -1.13, -1], [3.52, -1.24, 1]],
  stat: [[1.84, -0.60, 1], [1.84, -0.60, -1], [5.6, -0.2, 1], [5.6, -0.2, -1]], tat: [[2.14, -1.71, 1], [2.14, -1.71, -1]]
};
const prb = (q, h) => { const t = tOf(q[0], q[1], q[2]), b = fv3(q[0], t, 0), n = fnorm(q[0], t); return { t, b, n, e: b.clone().addScaledVector(n, h) }; };
const prbPlate = (q, w, h, off) => { const t = tOf(q[0], q[1], q[2]), r = Math.hypot(q[1] - YCF(q[0]), halfW(q[0], q[1])) || 1, dt = h / 2 / r; return gridGeo(range(q[0] - w / 2, q[0] + w / 2, 3), range(t - dt, t + dt, 3), (x, tt) => fpt(x, tt, off)); };
const RADAR = new T.Group();
(function () {
  const mA = c.m(0x2c3440, { metal: 0.4, rough: 0.45 }), mW = c.m(0xf2f4f6, paint()), mP = c.m(0xb7c0c8, { metal: 0.9, rough: 0.25 });
  const RY = (FT(0.70) + FB(0.70)) / 2;                                   // Antenne mittig im Radom, Sende-Empfänger vor dem Druckschott
  RADAR.position.set(0.90, RY, 0); c.g.add(RADAR);
  const ri = new T.Group(); ri.position.set(-0.90, -RY, 0); RADAR.add(ri);
  c.add(merge([cyl(0.34, 0.34, 0.03, 'x', 0.68, RY, 0, 32), box(0.22, 0.08, 0.08, 0.80, RY, 0)]), mA, ri, 'Wetterradarantenne');
  c.add(box(0.07, 0.34, 0.36, 0.945, RY, 0), mA, null, 'Radar-Sende-Empfänger');
  const blade = (xx, t, h, len, thick) => {
    const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(len, 0); s.lineTo(len * 0.82, h); s.lineTo(len * 0.5, h); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: thick || 0.03, bevelEnabled: false }); g.translate(-len / 2, -0.02, -(thick || 0.03) / 2);
    const p = fpt(xx, t, 0), n = fnorm(xx, t), zA = V(1, 0, 0).cross(n);
    g.applyMatrix4(new T.Matrix4().makeBasis(V(1, 0, 0), n, zA).setPosition(p[0], p[1], p[2])); return g;
  };
  const top = PI / 2, bot = -PI / 2, A = [];
  [[6.6, top, 0.07, 0.3], [9.4, top, 0.3, 0.5], [13.2, top, 0.08, 0.25], [30.6, top, 0.3, 0.5], [33.5, top, 0.12, 0.3], [8.3, bot, 0.08, 0.32], [12.2, bot, 0.3, 0.5], [9.1, bot, 0.12, 0.2], [27.2, bot, 0.14, 0.25], [13.9, bot, 0.08, 0.4]].forEach(a => A.push(blade(a[0], a[1], a[2], a[3])));
  c.add(merge(A), mW, null, 'Antennen (VHF, ATC, TCAS, DME, ELT, Marker)');
  c.add(merge([sph(0.13, 15.0, FT(15.0), 0, 1, 0.28, 1), sph(0.13, 15.7, FT(15.7), 0, 1, 0.28, 1), box(0.3, 0.03, 0.22, 26.0, FB(26.0) - 0.36, 0.32), box(0.3, 0.03, 0.22, 26.0, FB(26.0) - 0.36, -0.32), box(0.3, 0.03, 0.22, 26.7, FB(26.7) - 0.3, 0)]), mA, null, 'GPS-Antennen und Funkhöhenmesser');
  const P = [];
  PROBES.pitot.forEach(q => { const p = prb(q, 0.075); P.push(rod(p.b, p.e, 0.009, 6), cyl(0.008, 0.008, 0.15, 'x', p.e.x - 0.055, p.e.y, p.e.z, 8)); });
  PROBES.tat.forEach(q => { const p = prb(q, 0.05); P.push(rod(p.b, p.e, 0.011, 6), cyl(0.012, 0.012, 0.05, 'x', p.e.x - 0.012, p.e.y, p.e.z, 8)); });
  PROBES.aoa.forEach(q => { const p = prb(q, 0.022), o = p.b.clone().addScaledVector(p.n, -0.004); P.push(rod(o, p.b.clone().addScaledVector(p.n, 0.005), 0.05, 18), rod(p.b, p.e, 0.011, 8), rod(p.e, p.e.clone().add(V(0.075, 0, 0)), 0.006, 6, 0.002)); });
  PROBES.stat.forEach(q => P.push(prbPlate(q, 0.15, 0.12, 0.002)));
  c.add(merge(P), mP, null, 'Staurohre, Anstellwinkelgeber, Statikanschlüsse');
})();

/* ====================== AUSSENBELEUCHTUNG ====================== */
c = comp({
  id: 'licht', name: 'Aussenbeleuchtung', short: 'Licht', cat: 'Avionik und Licht', ata: '33', color: 0xff5a5a, label: false, anchor: [26.9, 0.7, 17.4],
  text: 'Positionslichter zeigen die Flugrichtung: rot links, grün rechts, weiss am Heck. Weisse Blitzlichter (Strobes) an Flügelspitzen und Heck und rote Drehlichter (Beacon) auf Rücken und Bauch machen das Flugzeug sichtbar; das Beacon läuft, sobald ein Triebwerk läuft. Landescheinwerfer unter den Flügelwurzeln, Roll- und Startscheinwerfer am Bugfahrwerk, Logo-Scheinwerfer auf dem Höhenleitwerk und Flügel-Beobachtungslampen ergänzen die Ausstattung.',
  facts: [['Positionslichter', 'rot links, grün rechts, weiss hinten'], ['Strobe', 'Doppelblitz ca. 1 Hz'], ['Beacon', 'rot, oben und unten'], ['Landelicht', 'unter den Flügelwurzeln']],
  parts: ['Positionslichter', 'Strobes', 'Beacons', 'Landescheinwerfer', 'Logo-Scheinwerfer', 'Flügel-Beobachtungslampen']
});
const LIGHTS = [];
(function () {
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 128;
  const x = cvs.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.15, 'rgba(255,255,255,.7)'); gr.addColorStop(0.45, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const glowTex = new T.CanvasTexture(cvs);
  const add = (p, col, kind, size, nm) => {
    const m = c.m(col, { glow: col, gi: 0.15, metal: 0.1, rough: 0.2 }); m.userData.noHi = true;
    c.add(sph(kind === 'land' ? 0.08 : 0.05, p.x, p.y, p.z), m, null, nm);
    const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: col, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false }));
    sp.position.copy(p); sp.scale.setScalar(size); sp.raycast = () => {}; sp.visible = false; c.g.add(sp);
    LIGHTS.push({ m, sp, kind, col, size });
  };
  SIDES.forEach(side => {
    const tip = sideV(fv(W, TIP - 0.04, 0.04, 0), side); tip.x -= 0.04;
    add(tip, side > 0 ? 0xff2a2a : 0x2aff6a, 'nav', 2.2, side > 0 ? 'Positionslicht rot' : 'Positionslicht grün');
    add(tip.clone().add(V(0.3, 0.03, 0)), 0xffffff, 'strobe', 6, 'Strobe');
    add(sideV(fv(W, 2.9, 0.16, -1.1), side), 0xfff3d6, 'land', 4.5, 'Landescheinwerfer');
    add(sideV(fv(HT, 1.5, 0.2, 1.1), side), 0xfff3d6, 'logo', 2.0, 'Logo-Scheinwerfer');
    add(V(15.6, 0.6, side * (halfW(15.6, 0.6) + 0.01)), 0xfff3d6, 'scan', 1.6, 'Flügel-Beobachtungslampe');
  });
  add(V(LEN + 0.03, sec(LEN).yc + 0.12, 0), 0xffffff, 'nav', 1.8, 'Hecklicht weiss');
  add(V(LEN + 0.03, sec(LEN).yc - 0.12, 0), 0xffffff, 'strobe', 4.5, 'Heck-Strobe');
  add(V(21.0, FT(21.0) + 0.05, 0), 0xff2a1a, 'beacon', 3.0, 'Beacon oben');
  add(V(27.6, FB(27.6) - 0.05, 0), 0xff2a1a, 'beacon', 3.0, 'Beacon unten');
})();
