/* ====================== SYSTEME ====================== */
const FLOW = (function () {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 4; const x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, 128, 0);
  g.addColorStop(0, '#000'); g.addColorStop(0.5, '#000'); g.addColorStop(0.78, '#fff'); g.addColorStop(0.86, '#fff'); g.addColorStop(1, '#000');
  x.fillStyle = g; x.fillRect(0, 0, 128, 4); const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(0.7, 1); return t;
})();
const FLOWMATS = [];
function flowMat(cc, col, key, o) { const m = cc.m(col, Object.assign({ metal: 0.35, rough: 0.45, glow: col, gi: 0 }, o)); m.emissiveMap = FLOW; m.userData.flowKey = key; FLOWMATS.push(m); return m; }
const onW = (s, f, h, side) => sideV(fv(W, s, f, h || 0), side || 1);
const engP = (D, x, y, z) => V(D.x + x, D.y + y, D.z + z * Math.sign(D.z));   // Punkt am Triebwerk D, z positiv = nach aussen
const RT = 0.06;                                 // Rohrdicke im Modell (übertrieben, damit man sie sieht)
const ycAt = x => sec(x).yc;

/* ====================== KRAFTSTOFF ====================== */
c = comp({
  id: 'kraftstoff', name: 'Kraftstoffanlage', short: 'Kraftstoff', cat: 'Systeme', ata: '28', color: 0xff9c33, clip: true, vis: false, anchor: [36, -2.2, 14],
  text: 'Die 747-8 Intercontinental tankt rund 243 000 Liter. Im Mittelflügelkasten liegt der Mitteltank, in jedem Flügel zwei Haupttanks (innen Haupttank 2 bzw. 3, aussen 1 bzw. 4) und ein Reservetank, an der Spitze ein Entlüftungstank; dazu kommt der Tank im Höhenleitwerk. Normal speist jeder Haupttank sein Triebwerk (Tank zu Triebwerk); über eine Querspeiseleitung kann jeder Tank jedes Triebwerk versorgen. Mitteltank und Höhenleitwerkstank werden zuerst geleert, der Kraftstoff im Höhenleitwerk wird dazu in den Mitteltank umgepumpt. Ablassdüsen nahe den Flügelspitzen erlauben Schnellablass.',
  facts: [['Nutzbarer Kraftstoff', 'ca. 243 000 l (747-8I)'], ['Tanks', 'Mitteltank, 4 Haupttanks, 2 Reservetanks, Höhenleitwerkstank, 2 Entlüftungstanks'], ['Speisung', 'Tank zu Triebwerk, Querspeisung möglich'], ['Schnellablass', 'Düsen nahe den Flügelspitzen'], ['Betankung', 'Druckbetankung unter dem linken Flügel']],
  parts: ['Mitteltank', 'Haupttanks 1 bis 4', 'Reservetanks', 'Höhenleitwerkstank', 'Entlüftungstanks', 'Förderpumpen', 'Querspeiseleitung', 'Schnellablassdüsen', 'Betankungsstation']
});
const FUEL = { plane: new T.Plane(V(0, -1, 0), 0) };
(function () {
  const shell = c.m(0xffc070, { metal: 0.1, rough: 0.4, op: 0.12 }), mFuel = c.m(0xff9022, { metal: 0.1, rough: 0.35, op: 0.55, glow: 0x6a3000, gi: 0.35 });
  mFuel.clippingPlanes = [FUEL.plane]; mFuel.userData.fuel = true;
  [[0, 3.5, 'Mitteltank', 1], [3.55, 16.6, 'Haupttank 2 und 3', 1], [16.65, 26.2, 'Haupttank 1 und 4', 1], [26.25, 28.8, 'Reservetanks', 1], [28.85, 30.8, 'Entlüftungstanks', 0]].forEach(t => {
    const gb = both(foilGeo(W, stepsBy(t[0], t[1], 0.9), 0.14, 0.60, { sc: 0.86, nF: 8 }));
    c.add(gb, shell, null, t[2]); if (t[3]) c.add(gb, mFuel, null, t[2] + ', Kraftstoff');
  });
  const gh = both(foilGeo(HT, stepsBy(1.8, 9.0, 0.9), 0.14, 0.62, { sc: 0.8, nF: 8 }));
  c.add(gh, shell, THS.inner, 'Höhenleitwerkstank'); c.add(gh, mFuel, THS.inner, 'Höhenleitwerkstank, Kraftstoff');
  const mL = flowMat(c, 0xff9c33, 'fuel'), L = [], P = [];
  ENGS.forEach(D => {
    const side = Math.sign(D.z), s = Math.abs(D.z), sp = D.no === 2 || D.no === 3 ? 9.0 : 20.5, pump = onW(sp, 0.2, -0.7, side);
    L.push(tube([pump, onW((sp + s) / 2, 0.18, -0.7, side), onW(s, 0.15, -0.6, side), engP(D, 5.0, 1.55, 0), engP(D, 3.6, 1.15, 0), engP(D, 3.0, 0.8, 0.25)], RT));
    P.push(cyl(0.12, 0.12, 0.35, 'x', pump.x, pump.y, pump.z, 12), cyl(0.12, 0.12, 0.35, 'x', pump.x + 0.5, pump.y, pump.z, 12));
  });
  SIDES.forEach(side => {
    L.push(tube([onW(4.5, 0.58, -0.7, side), onW(30.4, 0.58, -0.7, side), onW(31.0, 0.8, -0.9, side)], RT * 0.7));   // Schnellablassleitung
    const j = onW(31.0, 0.9, -1, side); P.push(cyl(0.08, 0.04, 0.4, 'x', j.x, j.y, j.z, 10));
  });
  L.push(tube([onW(20.5, 0.24, -0.6, 1), onW(9.0, 0.24, -0.6, 1), V(30.5, -2.55, 1.2), V(30.5, -2.55, -1.2), onW(9.0, 0.24, -0.6, -1), onW(20.5, 0.24, -0.6, -1)], RT));   // Querspeiseleitung
  L.push(tube([V(30.5, -2.55, 0.6), V(36, -2.7, 0.9), V(50, -2.6, 0.9), V(62, -0.4, 0.8), V(69.5, 1.2, 0.4)], RT * 0.7));   // Umpumpleitung Höhenleitwerk und APU
  const rc = onW(14.0, 0.3, -1, 1);
  L.push(tube([rc, onW(12.5, 0.35, -0.6, 1), onW(4.0, 0.35, -0.6, 1), onW(4.0, 0.35, -0.6, -1), onW(14, 0.35, -0.6, -1)], RT * 0.8));
  c.add(merge(L), mL, null, 'Kraftstoffleitungen');
  P.push(box(0.7, 0.12, 0.5, rc.x, rc.y - 0.05, rc.z), cyl(0.2, 0.2, 0.3, 'z', 30.5, -2.55, 0, 14));
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumpen, Ventile, Betankungsstation');
})();

/* ====================== HYDRAULIK: VIER SYSTEME ====================== */
const HYDTXT = 'Jedes System hat eine triebwerksgetriebene Pumpe (EDP) an seinem Triebwerk und eine Bedarfspumpe, die mit Zapfluft oder Strom läuft, wenn mehr Leistung gebraucht wird oder das Triebwerk steht. Jedes Ruder hängt an mehreren Systemen, so dass die 747 auch mit nur einem intakten System steuerbar bleibt.';
const HYD = [
  { id: 'hyd_1', name: 'Hydraulik 1', short: 'Hyd 1', col: 0x3fbf5f, k: 0, text: 'System 1 wird vom Triebwerk 1 (links aussen) angetrieben. Es betätigt unter anderem Fahrwerk und Ersatzbremsen sowie Ruder-Stellzylinder. ' + HYDTXT,
    facts: [['Druck', '3 000 psi (207 bar)'], ['Pumpen', 'EDP am Triebwerk 1, Bedarfspumpe'], ['Verbraucher', 'Fahrwerk, Ersatzbremsen, Flugsteuerung']], parts: ['Triebwerkspumpe', 'Bedarfspumpe', 'Behälter', 'Leitungen'] },
  { id: 'hyd_2', name: 'Hydraulik 2', short: 'Hyd 2', col: 0x4d7dff, k: 1, text: 'System 2 wird vom Triebwerk 2 (links innen) angetrieben und versorgt Ruder-Stellzylinder. ' + HYDTXT,
    facts: [['Druck', '3 000 psi (207 bar)'], ['Pumpen', 'EDP am Triebwerk 2, Bedarfspumpe'], ['Verbraucher', 'Flugsteuerung']], parts: ['Triebwerkspumpe', 'Bedarfspumpe', 'Behälter', 'Leitungen'] },
  { id: 'hyd_3', name: 'Hydraulik 3', short: 'Hyd 3', col: 0xffd23f, k: 2, text: 'System 3 wird vom Triebwerk 3 (rechts innen) angetrieben und versorgt Ruder-Stellzylinder. ' + HYDTXT,
    facts: [['Druck', '3 000 psi (207 bar)'], ['Pumpen', 'EDP am Triebwerk 3, Bedarfspumpe'], ['Verbraucher', 'Flugsteuerung']], parts: ['Triebwerkspumpe', 'Bedarfspumpe', 'Behälter', 'Leitungen'] },
  { id: 'hyd_4', name: 'Hydraulik 4', short: 'Hyd 4', col: 0xe0566e, k: 3, text: 'System 4 wird vom Triebwerk 4 (rechts aussen) angetrieben. Es betätigt unter anderem Fahrwerk und Normalbremsen sowie Ruder-Stellzylinder. ' + HYDTXT,
    facts: [['Druck', '3 000 psi (207 bar)'], ['Pumpen', 'EDP am Triebwerk 4, Bedarfspumpe'], ['Verbraucher', 'Fahrwerk, Normalbremsen, Flugsteuerung']], parts: ['Triebwerkspumpe', 'Bedarfspumpe', 'Behälter', 'Leitungen'] }
];
const RAT = {};                                   // die 747 hat keine Stauluftturbine
HYD.forEach(h => {
  const D = ENGS[h.k], side = Math.sign(D.z);
  c = comp({ id: h.id, name: h.name, short: h.short, cat: 'Systeme', ata: '29', color: h.col, clip: true, vis: false, anchor: [D.x + 5, D.y - 0.6, D.z + 1.2 * side], text: h.text, facts: h.facts, parts: h.parts });
  const mL = flowMat(c, h.col, h.id), L = [], P = [], f = 0.66 + h.k * 0.02, dy = (h.k - 1.5) * 0.1, zt = (1.5 - h.k) * 0.25;
  const hub = V(37.2, -2.45 + dy, zt), s = Math.abs(D.z);
  L.push(tube([engP(D, 2.7, -1.0, 0.2), engP(D, 4.6, 1.4, 0.15), engP(D, 6.7, 1.65, 0), onW(s, f, -0.3, side), onW(s * 0.5 + 1.5, f, -0.3, side), onW(SB + 0.3, f, -0.3, side), hub], RT));
  L.push(tube([hub, V(46, -2.6 + dy, zt), V(58, -1.5 + dy, zt), V(65, 0.4 + dy, zt * 0.6), V(68.6, 1.3 + dy, 0)], RT));
  L.push(tube([V(68.6, 1.3 + dy, 0), V(69.2, 3.0, 0.08 * (h.k - 1.5)), fv(VT, 1.5 + h.k * 2.2, fRud(1.5 + h.k * 2.2) - 0.03, 0)], RT * 0.8));
  L.push(tube([V(68.6, 1.3 + dy, 0), sideV(fv(HT, 2.6 + (h.k % 2) * 4.2, fEl(2.6 + (h.k % 2) * 4.2) - 0.03, 0), side)], RT * 0.8));
  L.push(tube([onW(s * 0.5 + 1.5, f, -0.3, side), onW(Math.max(s + 4, 20), f + 0.02, -0.3, side), onW(27, f + 0.04, -0.3, side)], RT * 0.8));
  if (h.k === 0 || h.k === 3) {
    L.push(tube([hub, V(MG.x, -2.2, (MG.z - 1.0) * side), V(BG.x, -2.2, BG.z * side)], RT * 0.8));
    if (h.k === 0) L.push(tube([hub, V(30, -2.9, 0.2), V(15, -2.9, 0.3), V(9.5, -2.3, 0.3), V(NG.xt, NG.top, 0.2)], RT * 0.8));
  }
  P.push(cyl(0.15, 0.15, 0.38, 'x', D.x + 2.7, D.y - 1.0, D.z + 0.2 * side, 14));
  P.push(cyl(0.26, 0.26, 0.7, 'x', 35.6, -2.55, side * (0.9 + (h.k === 0 || h.k === 3 ? 0.8 : 0)), 16));
  c.add(merge(L), mL, null, 'Hydraulikleitungen');
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumpen und Behälter');
});

/* ====================== ELEKTRIK ====================== */
c = comp({
  id: 'elektrik', name: 'Elektrische Anlage', short: 'Elektrik', cat: 'Systeme', ata: '24', color: 0x9b8cff, clip: true, vis: false, anchor: [11, -1.6, 1.6],
  text: 'Jedes der vier Triebwerke treibt einen Generator mit konstanter Drehzahl (IDG) für 115 V Wechselstrom an, dazu kommen zwei Generatoren an der APU und zwei Bodenstromanschlüsse. Die vier Sammelschienen arbeiten normal parallel, so dass ein Generator ausfallen kann, ohne dass ein Verbraucher es merkt. Gleichrichter liefern 28 V Gleichstrom, Batterien halten die wichtigsten Geräte im Notfall am Leben. Die Elektronik sitzt im Hauptelektronikraum unter dem Hauptdeck hinter dem Bugfahrwerk.',
  facts: [['Hauptgeneratoren', '4 IDG, je 90 kVA'], ['APU', '2 Generatoren'], ['Bodenstrom', '2 Anschlüsse unter dem Bug'], ['Netz', '115 V AC, 28 V DC'], ['Elektronikraum', 'unter dem Hauptdeck vorn']],
  parts: ['Generatoren (IDG)', 'APU-Generatoren', 'Elektronikraum', 'Hauptleitungen', 'Batterie']
});
(function () {
  const mL = flowMat(c, 0x9b8cff, 'elec'), L = [], P = [];
  ENGS.forEach(D => {
    const side = Math.sign(D.z), s = Math.abs(D.z);
    P.push(cyl(0.24, 0.24, 0.5, 'x', D.x + 3.0, D.y - 1.0, D.z - 0.3 * side, 16));
    L.push(tube([engP(D, 3.0, -1.0, -0.3), engP(D, 4.9, 1.35, -0.1), engP(D, 7.1, 1.7, 0), onW(s, 0.12, -0.2, side), onW(4, 0.12, -0.2, side), V(26, -1.6, 1.1 * side), V(15, -1.3, 1.5 * side), V(10.5, -1.4, 1.1 * side)], RT * 0.8));
  });
  L.push(tube([V(71.5, ycAt(71.5) - 0.2, 0.3), V(66, ycAt(66) - 0.5, 1.0), V(50, -0.9, 2.2), V(30, -0.9, 2.5), V(14, -0.9, 2.2), V(10.5, -1.4, 1.1)], RT * 0.8));
  L.push(tube([V(10.5, -1.4, 0), V(10, -0.9, 0.5), V(4.6, -0.9, 0.8), V(3.0, -0.4, 0.7)], RT * 0.7));
  for (let i = 0; i < 8; i++) P.push(box(0.55, 1.1, 0.5, 9.3 + (i % 4) * 0.65, -1.55, i < 4 ? 0.7 : -0.7));
  P.push(box(0.5, 0.3, 0.4, 9.2, -2.3, 0));
  c.add(merge(L), mL, null, 'Hauptleitungen'); c.add(merge(P), c.m(0x4a4f5a, { metal: 0.5, rough: 0.5 }), null, 'Generatoren und Elektronikraum');
})();

/* ====================== ZAPFLUFT, KLIMA, APU ====================== */
c = comp({
  id: 'zapfluft', name: 'Zapfluft und Enteisung', short: 'Zapfluft', cat: 'Systeme', ata: '36', color: 0xf0663c, clip: true, vis: false, anchor: [33, -1.0, 9],
  text: 'Heisse, verdichtete Luft wird am Hochdruckverdichter jedes GEnx-2B entnommen, im Vorkühler im Pylon abgekühlt und über eine Sammelleitung entlang der Flügelvorderkante zur Rumpfmitte geführt. Dort speist sie die drei Klimaaggregate, die luftgetriebenen Hydraulik-Bedarfspumpen, die Antriebe der Krüger-Klappen und das Anlassen der Triebwerke. Ein Abzweig heizt die Flügelvorderkante (Flügelenteisung). Am Boden liefert die APU die Zapfluft.',
  facts: [['Quelle', '4 Triebwerke, am Boden APU'], ['Vorkühler', 'im Pylon'], ['Verbraucher', '3 Packs, Bedarfspumpen, Krüger-Antriebe, Enteisung, Triebwerksstart'], ['Sammelleitung', 'entlang der Vorderkante, quer durch den Rumpf']],
  parts: ['Zapfluftventile', 'Vorkühler', 'Sammelleitung', 'Querverbindung', 'Flügelenteisung']
});
(function () {
  const mL = flowMat(c, 0xf0663c, 'bleed'), mW = flowMat(c, 0xff8d6a, 'wai'), L = [], A = [], P = [];
  ENGS.forEach(D => {
    const side = Math.sign(D.z), s = Math.abs(D.z);
    L.push(tube([engP(D, 4.0, 0.7, 0), engP(D, 5.7, 1.5, 0), engP(D, 6.9, 1.75, 0), onW(s, 0.08, 0.1, side)], RT * 1.2));
    P.push(box(0.7, 0.4, 0.45, D.x + 6.0, D.y + 1.75, D.z));
  });
  SIDES.forEach(side => {
    L.push(tube([onW(21.18, 0.08, 0.1, side), onW(11.93, 0.08, 0.1, side), onW(6, 0.08, 0.1, side), onW(SB, 0.1, 0, side), V(24.8, -2.2, 1.2 * side)], RT * 1.2));
    A.push(tube([onW(12.6, 0.05, 0.25, side), onW(31.0, 0.05, 0.25, side)], RT * 0.8));
  });
  L.push(tube([V(24.8, -2.2, 1.2), V(24.8, -2.2, -1.2)], RT * 1.2));
  L.push(tube([V(24.8, -2.2, 0), V(30, -2.4, 0.6), V(45, -2.6, 0.6), V(58, -1.4, 0.6), V(65, 0.5, 0.5), V(70.0, ycAt(70) - 0.3, 0.3)], RT));
  c.add(merge(L), mL, null, 'Zapfluftleitungen'); c.add(merge(A), mW, null, 'Flügelenteisung'); c.add(merge(P), c.m(0x707880, { metal: 0.7, rough: 0.4 }), null, 'Vorkühler');
})();
c = comp({
  id: 'klima', name: 'Klimaanlage und Druck', short: 'Klima', cat: 'Systeme', ata: '21', color: 0x56c2f0, clip: true, vis: false, anchor: [22, -2.9, -2.4],
  text: 'Drei Klimaaggregate (Packs) unter dem Hauptdeck vor dem Mittelflügelkasten kühlen die Zapfluft in Luftkreisläufen mit Turbine und Wärmetauschern. In der Mischkammer wird sie mit gefilterter Kabinenluft gemischt und über Steigleitungen in die Deckenkanäle von Haupt- und Oberdeck verteilt. Zwei Ausflussventile hinten regeln den Kabinendruck.',
  facts: [['Packs', '3 vor dem Mittelflügel'], ['Kabinendruckhöhe', 'höchstens 8 000 ft'], ['Luftmischung', 'rund 50 % Frischluft, HEPA-Filter'], ['Zonen', 'mehrere Temperaturzonen, Haupt- und Oberdeck']],
  parts: ['Klimaaggregate', 'Mischkammer', 'Steigleitungen', 'Deckenkanäle', 'Ausflussventile']
});
(function () {
  const mL = flowMat(c, 0x56c2f0, 'pack'), L = [], P = [];
  [1, 0, -1].forEach(k => {
    P.push(rbox(2.6, 0.8, 1.1, 0.15, 22.0, -2.75 + Math.abs(k) * 0.15, 1.35 * k));
    L.push(tube([V(22.0, -2.3, 1.35 * k), V(20.6, -1.6, 0.6 * k), V(20.0, -1.25, 0)], RT * 1.2));
  });
  SIDES.forEach(side => {
    L.push(tube([V(20.0, -1.25, 0), V(19.8, -0.9, 2.7 * side), V(19.8, 1.35, 2.6 * side), V(19.8, 1.75, 1.4 * side), V(8, 1.75, 1.4 * side)], RT * 1.1));
    L.push(tube([V(19.8, 1.75, 1.4 * side), V(60, 1.75, 1.4 * side)], RT * 1.1));
    L.push(tube([V(19.8, 1.75, 1.4 * side), V(19.8, 3.4, 1.2 * side), V(19.8, 3.95, 0.9 * side)], RT), tube([V(9.6, 3.95, 0.9 * side), V(28.6, 3.95, 0.9 * side)], RT));
  });
  P.push(box(1.0, 0.7, 1.2, 20.0, -1.3, 0));
  c.add(merge(L), mL, null, 'Luftverteilung'); c.add(merge(P), c.m(0x8aa1b0, { metal: 0.5, rough: 0.5 }), null, 'Packs und Mischkammer');
})();
c = comp({
  id: 'apu', name: 'Hilfstriebwerk (APU)', short: 'APU', cat: 'Systeme', ata: '49', color: 0xc77dff, clip: true, anchor: [71.5, 2.6, 1.0],
  text: 'Im Heckkonus sitzt eine kleine Gasturbine (Auxiliary Power Unit). Am Boden liefert sie Strom und Zapfluft für Klima und Triebwerksstart, im Flug dient sie als Reserve für den Strom. Vor dem Start öffnet sich die Einlassklappe; die Abgase verlassen das Flugzeug durch die Öffnung am Heckende. Ein Brandschott trennt sie vom Rumpf.',
  facts: [['Lage', 'Heckkonus, hinter dem Druckschott'], ['Leistung', '2 Generatoren und Zapfluft'], ['Abgas', 'Auslass am Heckende']],
  parts: ['Gasturbine', 'Generatoren', 'Einlassklappe', 'Abgasrohr', 'Brandschott']
});
const APU = {};
(function () {
  const m = c.m(0x8d949b, { metal: 0.8, rough: 0.35 }), y0 = ycAt(71.4);
  c.add(merge([cyl(0.4, 0.4, 1.3, 'x', 71.0, y0, 0, 20), cyl(0.24, 0.4, 0.5, 'x', 71.9, y0, 0, 18), tube([V(72.1, y0, 0), V(72.9, lerp(y0, ycAt(LEN), 0.5), 0), V(LEN - 0.05, ycAt(LEN), 0)], 0.16, { rs: 12 })]), m, null, 'Gasturbine und Abgasrohr');
  const yb = ycAt(70.0); c.add(box(0.05, 2.0, 1.6, 70.0, yb, 0), c.m(0x9a7b60, { rough: 0.6 }), null, 'Brandschott');
  const xa = 70.6, xb = 71.6, tA = 0.70, p = pivot(c.g, fv3(xb, tA, 0.01), fv3(xb, tA + 0.32, 0.01), 1);
  c.add(gridGeo(range(xa, xb, 6), range(tA, tA + 0.32, 6), (x, t) => fpt(x, t, 0.012)), c.m(0xf6f7f8, paint()), p.inner, 'Einlassklappe');
  APU.flap = p;
})();

/* ====================== LICHT UND SENSOREN ====================== */
c = comp({
  id: 'licht', name: 'Aussenbeleuchtung', short: 'Licht', cat: 'Avionik und Licht', ata: '33', color: 0xffe066, anchor: [54.6, 1.4, 34.6],
  text: 'Positionslichter an den Flügelspitzen (links rot, rechts grün, hinten weiss) sitzen am Ende der Raked Wingtips. Dazu blitzen weisse Strobes, oben und unten am Rumpf rote Beacons, die anzeigen, dass Triebwerke laufen oder gleich starten. Lande- und Rollscheinwerfer sitzen in der Flügelwurzel und am Bugfahrwerk.',
  facts: [['Positionslichter', 'rot links, grün rechts, weiss hinten'], ['Beacons', 'oben und unten, rot'], ['Strobes', 'Flügelspitzen und Heck, weiss'], ['Scheinwerfer', 'Flügelwurzel, Bugfahrwerk']],
  parts: ['Positionslichter', 'Strobes', 'Beacons', 'Landescheinwerfer']
});
const LIGHTS = [];
const GLOW = (function () { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const q = cv.getContext('2d'), g = q.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, 64, 64); return new T.CanvasTexture(cv); })();
(function () {
  const lamp = (pos, col, kind, parent) => {
    const m = c.m(col, { glow: col, gi: 0.15, rough: 0.3 }); m.userData.noHi = true;
    const me = c.add(sph(0.06, pos.x, pos.y, pos.z, 1, 1, 1, 12, 8), m, parent, kind === 'nav' ? 'Positionslicht' : kind === 'strobe' ? 'Strobe' : kind === 'beacon' ? 'Beacon' : 'Scheinwerfer', { cast: false });
    const sm = new T.SpriteMaterial({ map: GLOW, color: col, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending });
    const sp = new T.Sprite(sm); sp.position.copy(pos); sp.scale.set(1.0, 1.0, 1); sp.visible = false; (parent || c.g).add(sp);
    LIGHTS.push({ m, sp, kind });
  };
  SIDES.forEach(side => {
    const tip = sideV(fv(W, TIP - 0.03, 0.3, 0), side);
    lamp(tip, side > 0 ? 0xff2a2a : 0x2aff5a, 'nav'); lamp(sideV(fv(W, TIP - 0.05, 0.8, 0), side), 0xffffff, 'strobe');
    lamp(sideV(fv(W, SB + 0.75, 0.012, 0), side).add(V(-0.03, 0, 0)), 0xfff3d0, 'land');
  });
  lamp(V(LEN + 0.07, ycAt(LEN) + 0.25, 0), 0xffffff, 'strobe'); lamp(V(41, FT(41) + 0.05, 0), 0xff2020, 'beacon'); lamp(V(33, -3.70, 0), 0xff2020, 'beacon');
  lamp(V(NG.x + 0.3, -3.5, 0), 0xfff3d0, 'land');
})();
c = comp({
  id: 'sensoren', name: 'Luftdaten-Sensoren', short: 'Sensoren', cat: 'Avionik und Licht', ata: '34', color: 0x7ee0c2, anchor: [4.0, -0.6, 2.6],
  text: 'Am Bug messen Staurohre (Pitot) den Gesamtdruck, statische Druckabnehmer den Umgebungsdruck, Anstellwinkelgeber und Temperaturfühler den Luftzustand. Die Luftdatenrechner berechnen daraus Fahrt, Höhe, Mach und Anstellwinkel für Anzeigen, Autopilot und Flugsteuerung.',
  facts: [['Staurohre', '3, beheizt'], ['Anstellwinkelgeber', '2'], ['Temperaturfühler', 'TAT-Sonde'], ['Rechner', 'Luftdaten- und Trägheitsreferenzsystem']],
  parts: ['Staurohre', 'Anstellwinkelgeber', 'Statische Druckabnehmer', 'TAT-Sonde']
});
(function () {
  const P = [], mS = c.m(0x9aa3ab, { metal: 0.9, rough: 0.25 });
  [[3.9, -0.35, 1], [3.9, -0.85, 1], [3.9, -0.35, -1], [3.9, -0.85, -1]].forEach(q => { const t = tOf(q[0], q[1], q[2]), a = fv3(q[0], t, 0), b = fv3(q[0], t, 0.22); P.push(rod(a, b, 0.025, 6), rod(b, b.clone().add(V(-0.25, 0, 0)), 0.018, 6)); });
  SIDES.forEach(side => { const t = tOf(5.2, -1.1, side), a = fv3(5.2, t, 0), b = fv3(5.2, t, 0.12); P.push(rod(a, b, 0.02, 6), box(0.16, 0.02, 0.06, b.x - 0.05, b.y, b.z)); });
  c.add(merge(P), mS, null, 'Staurohre und Anstellwinkelgeber');
})();

/* ====================== STRUKTUR (Spanten) ====================== */
c = comp({
  id: 'struktur', name: 'Rumpfstruktur', short: 'Spanten', cat: 'Struktur', ata: '53-10', color: 0x8fa3b5, vis: false, clip: true, anchor: [52, 2.4, 2.6],
  text: 'Spanten im Abstand von rund 0,6 m geben dem Rumpf die Form, Stringer in Längsrichtung versteifen die Haut. Der Kabinenboden liegt auf Querträgern, darunter der Frachtboden. Ein zweiter Boden trägt das Oberdeck im Buckel. Vorn schliesst das Druckschott hinter dem Radom, hinten ein gewölbtes Druckschott vor dem Heckkonus den druckbelüfteten Bereich ab.',
  facts: [['Spantabstand', 'ca. 0,6 m'], ['Druckschotte', 'vorn eben, hinten gewölbt'], ['Druckdifferenz', 'ca. 0,6 bar'], ['Böden', 'Hauptdeck, Oberdeck, Frachtraum']], parts: ['Spanten', 'Stringer', 'Bodenträger', 'Oberdeckboden', 'Druckschotte']
});
(function () {
  const F = [];
  for (let x = 2.2; x < 73; x += 1.2) F.push(gridGeo([0, 1], TS.filter((_, i) => i % 2 === 0), (k, t) => fpt(x + k * 0.05, t, -0.05)));
  [-PI / 2 + 0.4, -0.2, 0.3, 0.9, PI / 2, PI - 0.9, PI - 0.3, PI + 0.2].forEach(t => F.push(gridGeo(stepsBy(2.2, 66, 1.0), [0, 1], (x, k) => fpt(x, t + k * 0.02, -0.04))));
  { const xb = 63.6, sb = sec(xb); F.push(lathe(range(0, 1, 10).map(u => [(sb.w - 0.08) * Math.sin(u * PI / 2) + 0.01, xb + 0.9 * Math.cos(u * PI / 2)]), 32, 'x').scale(1, (sb.hu + sb.hl) / 2 / sb.w, 1).translate(0, sb.yc + (sb.hu - sb.hl) / 2, 0)); }
  c.add(merge(F), c.m(0x8fa3b5, { metal: 0.5, rough: 0.45 }));
})();
