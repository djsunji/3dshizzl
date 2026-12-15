/* ====================== SYSTEME ====================== */
const FLOW = (function () {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 4; const x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, 128, 0);
  g.addColorStop(0, '#000'); g.addColorStop(0.5, '#000'); g.addColorStop(0.78, '#fff'); g.addColorStop(0.86, '#fff'); g.addColorStop(1, '#000');
  x.fillStyle = g; x.fillRect(0, 0, 128, 4); const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(0.7, 1); return t;
})();
const FLOWMATS = [];
function flowMat(cc, col, key, o) { const m = cc.m(col, Object.assign({ metal: 0.35, rough: 0.45, glow: col, gi: 0 }, o)); m.emissiveMap = FLOW; m.userData.flowKey = key; FLOWMATS.push(m); return m; }
const onW = (s, f, h, side) => sideV(fv(W, s, f, h || 0), side || 1);
const engP = (x, y, z, side) => V(XE + x, YE + y, ZE * side + z * side);
const RT = 0.06;                                 // Rohrdicke im Modell (übertrieben, damit man sie sieht)

/* ====================== KRAFTSTOFF ====================== */
c = comp({
  id: 'kraftstoff', name: 'Kraftstoffanlage', short: 'Kraftstoff', cat: 'Systeme', ata: '28', color: 0xff9c33, clip: true, vis: false, anchor: [29, -1.0, 12],
  text: 'Die 787-9 tankt rund 126 400 Liter in drei Tanks: je einen Haupttank im Flügel und den Mitteltank im Mittelflügelkasten. Aussen liegen Entlüftungstanks (Surge Tanks). Jeder Haupttank hat zwei Förderpumpen, der Mitteltank zwei stärkere Override-Pumpen, die zuerst fördern. Über Querspeiseventile kann jeder Tank jedes Triebwerk versorgen. Ein Stickstoff-Inertgassystem füllt die Leerräume der Tanks mit sauerstoffarmer Luft und senkt so die Brandgefahr. Eine Schnellablassanlage (Fuel Jettison) lässt im Notfall Kraftstoff ab, um auf Landemasse zu kommen.',
  facts: [['Nutzbarer Kraftstoff', '126 429 L (101,5 t, Boeing)'], ['Tanks', '2 Haupttanks, Mitteltank, 2 Entlüftungstanks'], ['Pumpen', '2 je Haupttank, 2 Override im Mitteltank'], ['Inertgas', 'stickstoffangereicherte Luft in den Tanks'], ['Betankung', 'Druckbetankung unter dem linken Flügel']],
  parts: ['Haupttanks', 'Mitteltank', 'Entlüftungstanks', 'Förderpumpen', 'Querspeiseventile', 'Schnellablassdüsen', 'APU-Leitung', 'Betankungsstation']
});
const FUEL = { plane: new T.Plane(V(0, -1, 0), 0) };
(function () {
  const shell = c.m(0xffc070, { metal: 0.1, rough: 0.4, op: 0.12 }), mFuel = c.m(0xff9022, { metal: 0.1, rough: 0.35, op: 0.55, glow: 0x6a3000, gi: 0.35 });
  mFuel.clippingPlanes = [FUEL.plane]; mFuel.userData.fuel = true;
  [[0, 6.0, 'Mitteltank'], [6.05, 22.5, 'Haupttank'], [22.55, 24.6, 'Entlüftungstank']].forEach((t, i) => {
    const gb = both(foilGeo(W, stepsBy(t[0], t[1], 0.9), 0.14, 0.64, { sc: 0.86, nF: 8 }));
    c.add(gb, shell, null, t[2] + (i ? ' (links und rechts)' : '')); if (i < 2) c.add(gb, mFuel, null, t[2] + ', Kraftstoff');
  });
  const mL = flowMat(c, 0xff9c33, 'fuel'), L = [], P = [];
  SIDES.forEach(side => {
    const pump = onW(6.8, 0.2, -0.6, side);
    L.push(tube([pump, onW(ZE - 0.5, 0.2, -0.6, side), onW(ZE, 0.15, -0.5, side), engP(6.2, 1.8, 0, side), engP(4.6, 1.4, 0.0, side), engP(3.6, 1.0, 0.25, side)], RT));
    P.push(cyl(0.12, 0.12, 0.35, 'x', pump.x, pump.y, pump.z, 12), cyl(0.12, 0.12, 0.35, 'x', pump.x + 0.5, pump.y, pump.z, 12));
    L.push(tube([onW(8.0, 0.62, -0.6, side), onW(23.8, 0.62, -0.6, side), onW(24.5, 0.85, -0.8, side)], RT * 0.7));   // Schnellablassleitung
    P.push(cyl(0.08, 0.04, 0.4, 'x', onW(24.5, 0.95, -0.9, side).x, onW(24.5, 0.95, -0.9, side).y, onW(24.5, 0.95, -0.9, side).z, 10));
  });
  L.push(tube([onW(6.8, 0.2, -0.6, 1), V(27.5, -2.2, 1.2), V(27.5, -2.2, -1.2), onW(6.8, 0.2, -0.6, -1)], RT));         // Querspeiseleitung
  L.push(tube([V(27.5, -2.2, 1.2), V(30, -2.3, 1.5), V(40, -2.2, 1.4), V(50, -1.5, 1.0), V(55, -0.6, 0.6), V(58.4, 0.55, 0.25)], RT * 0.7));   // APU-Leitung
  const rc = onW(13.5, 0.3, -1, 1);
  L.push(tube([rc, onW(11.5, 0.35, -0.5, 1), onW(3.6, 0.35, -0.5, 1), onW(3.6, 0.35, -0.5, -1), onW(13.5, 0.35, -0.5, -1)], RT * 0.8));
  c.add(merge(L), mL, null, 'Kraftstoffleitungen');
  P.push(box(0.7, 0.12, 0.5, rc.x, rc.y - 0.05, rc.z), cyl(0.2, 0.2, 0.3, 'z', 27.5, -2.2, 0, 14));
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumpen, Ventile, Betankungsstation');
})();

/* ====================== HYDRAULIK: LINKS, MITTE, RECHTS ====================== */
const HYD = [
  { id: 'hyd_l', name: 'Hydraulik links', short: 'Hyd L', col: 0x3fbf5f, k: 0,
    text: 'Die 787 arbeitet mit 5 000 psi statt der üblichen 3 000 psi: Leitungen, Zylinder und Ölmenge werden kleiner und leichter. Das linke System hat eine triebwerksgetriebene Pumpe (EDP) am linken Triebwerk und eine elektrische Bedarfspumpe (EMP). Es versorgt Flugsteuerungs-Stellzylinder und die linke Schubumkehr.',
    facts: [['Druck', '5 000 psi (345 bar)'], ['Pumpen', 'EDP links, EMP'], ['Verbraucher', 'Flugsteuerung, Schubumkehr links']], parts: ['Triebwerkspumpe', 'Elektropumpe', 'Behälter', 'Leitungen'] },
  { id: 'hyd_c', name: 'Hydraulik Mitte', short: 'Hyd C', col: 0x4d7dff, k: 1,
    text: 'Das Mittelsystem hat zwei elektrische Pumpen (EMP) und als Notversorgung die Stauluftturbine (RAT) im rechten Flügel-Rumpf-Übergang, die zugleich Strom erzeugt. Luftgetriebene Pumpen wie bei der 777 gibt es mangels Zapfluft nicht. Es betätigt Fahrwerk, Bugradlenkung, Vorflügel- und Klappenantrieb sowie Flugsteuerungs-Stellzylinder. Gebremst wird bei der 787 elektrisch, nicht hydraulisch.',
    facts: [['Druck', '5 000 psi (345 bar)'], ['Pumpen', '2 EMP, RAT'], ['Verbraucher', 'Fahrwerk, Lenkung, Vorflügel, Klappen, Ruder'], ['Bremsen', 'elektrisch, nicht am Hydrauliknetz']], parts: ['Elektropumpen', 'Stauluftturbine (RAT)', 'Behälter', 'Leitungen'] },
  { id: 'hyd_r', name: 'Hydraulik rechts', short: 'Hyd R', col: 0xffd23f, k: 2,
    text: 'Das rechte System hat eine triebwerksgetriebene Pumpe am rechten Triebwerk und eine elektrische Bedarfspumpe. Es versorgt Flugsteuerungs-Stellzylinder und die rechte Schubumkehr. Jedes Ruder hängt an mindestens zwei Systemen; einige Spoiler und die Trimmung der Höhenflosse arbeiten elektrisch und bleiben so auch bei Hydraulikausfall verfügbar.',
    facts: [['Druck', '5 000 psi (345 bar)'], ['Pumpen', 'EDP rechts, EMP'], ['Verbraucher', 'Flugsteuerung, Schubumkehr rechts']], parts: ['Triebwerkspumpe', 'Elektropumpe', 'Behälter', 'Leitungen'] }
];
const RAT = {};
HYD.forEach(h => {
  c = comp({ id: h.id, name: h.name, short: h.short, cat: 'Systeme', ata: '29', color: h.col, clip: true, vis: false, anchor: h.k === 0 ? [36, -0.6, 10] : h.k === 1 ? [33, -2.5, 1.6] : [36, -0.6, -10], text: h.text, facts: h.facts, parts: h.parts });
  const mL = flowMat(c, h.col, h.id), L = [], P = [], f = 0.70 + h.k * 0.025, dy = (h.k - 1) * 0.12;
  const wingRun = side => [onW(SB + 0.3, f, -0.3, side), onW(10, f, -0.3, side), onW(17, f + 0.01, -0.3, side), onW(25, f + 0.02, -0.3, side)];
  const trunk = [V(31.0, -2.1 + dy, 0.4 * (1 - h.k)), V(38, -2.25 + dy, 0.4 * (1 - h.k)), V(48, -1.6 + dy, 0.3 * (1 - h.k)), V(54.5, 0.2 + dy, 0.2 * (1 - h.k)), V(56.6, 0.9 + dy, 0)];
  L.push(tube(trunk, RT)); L.push(tube([V(56.6, 0.9 + dy, 0), V(57.2, 2.2, 0.1 * (h.k - 1)), fv(VT, 2.5 + h.k * 2.2, fRud(2.5 + h.k * 2.2) - 0.03, 0)], RT * 0.8));
  SIDES.forEach(s => L.push(tube([V(56.6, 0.9 + dy, 0), sideV(fv(HT, 2.2 + h.k * 2.0, 0.68, 0), s)], RT * 0.8)));
  if (h.k !== 1) {
    const side = h.k === 0 ? 1 : -1;
    L.push(tube([engP(2.6, -1.05, 0.2, side), engP(4.8, 1.5, 0.15, side), engP(7.6, 1.85, 0, side), onW(ZE, f, -0.3, side)].concat(wingRun(side).slice(2)), RT));
    L.push(tube([onW(ZE, f, -0.3, side), onW(5.5, f, -0.3, side), V(31.0, -2.1 + dy, 0.4 * (1 - h.k))], RT));
    SIDES.forEach(s => s !== side && L.push(tube(wingRun(s), RT * 0.8)));
    P.push(cyl(0.16, 0.16, 0.4, 'x', XE + 2.6, YE - 1.05, (ZE + 0.2) * side, 14));
    P.push(cyl(0.3, 0.3, 0.8, 'x', 30.0, -2.1, side * 1.4, 16));
  } else {
    SIDES.forEach(s => L.push(tube(wingRun(s).slice(0, 2).reverse().concat([V(31.0, -2.1 + dy, 0)]), RT)));
    SIDES.forEach(s => L.push(tube([V(31.0, -2.1 + dy, 0), V(MG.x, -1.9, (MG.z - 1.2) * s)], RT * 0.8)));
    L.push(tube([V(31.0, -2.1 + dy, 0), V(25, -2.5, 0), V(12, -2.6, 0.3), V(6.2, -2.2, 0.3), V(NG.xt, NG.top, 0.2)], RT * 0.8));
    SIDES.forEach(s => L.push(tube([V(28, -2.3, 0), onW(4, 0.08, -0.4, s), onW(24, 0.08, -0.4, s)], RT * 0.7)));
    P.push(cyl(0.3, 0.3, 0.8, 'x', 30.0, -2.3, 0, 16), cyl(0.2, 0.2, 0.5, 'x', 28.6, -2.4, 1.0, 12), cyl(0.2, 0.2, 0.5, 'x', 28.6, -2.4, -1.0, 12));
    /* Stauluftturbine im rechten Flügel-Rumpf-Übergang: liegt eingefahren nach vorn in der Verkleidung, klappt nach unten aus */
    const A0 = V(35.4, -2.55, -2.2), p = pivot(c.g, V(35.4, -2.55, -2.6), V(35.4, -2.55, -1.8), 1);
    const g = merge([rod(A0, V(35.4, -3.9, -2.2), 0.07, 10), cyl(0.16, 0.16, 0.36, 'x', 35.3, -4.0, -2.2, 14), sph(0.14, 35.07, -4.0, -2.2, 1.2, 1, 1)]);
    c.add(g, c.m(0x6b737b, { metal: 0.7, rough: 0.4 }), p.inner, 'Stauluftturbine (RAT)');
    const bl = new T.Group(); bl.position.set(35.07, -4.0, -2.2); p.inner.add(bl);
    c.add(merge([box(0.04, 1.05, 0.15, 0, 0, 0), box(0.04, 0.15, 1.05, 0, 0, 0)]), c.m(0x30353a, { rough: 0.5 }), bl, 'RAT-Propeller');
    RAT.g = p; RAT.blades = bl;
  }
  c.add(merge(L), mL, null, 'Hydraulikleitungen');
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumpen und Behälter');
});

/* ====================== ELEKTRIK ====================== */
c = comp({
  id: 'elektrik', name: 'Elektrische Anlage', short: 'Elektrik', cat: 'Systeme', ata: '24', color: 0x9b8cff, clip: true, vis: false, anchor: [8, -1.4, 1.6],
  text: 'Die 787 ist das «elektrischste» Verkehrsflugzeug: Kabinenluft, Flügelenteisung, Bremsen, Triebwerksstart und einige Stellantriebe laufen mit Strom statt mit Zapfluft oder Hydraulik. Jedes Triebwerk treibt zwei Starter-Generatoren mit variabler Frequenz an (VFSG, je 250 kVA, 235 V Wechselstrom), die APU zwei weitere (je 225 kVA). Zusammen rund 1,45 MVA, etwa fünfmal so viel wie bei einer 767. Grosse Verbraucher laufen über ±270 V Gleichstrom. Die Verteilung steckt in einem vorderen und einem hinteren Elektronikraum; Lithium-Ionen-Batterien und die Stauluftturbine sichern die Notversorgung.',
  facts: [['Hauptgeneratoren', '4 VFSG je 250 kVA (2 je Triebwerk)'], ['APU', '2 Starter-Generatoren je 225 kVA'], ['Spannungen', '235 V AC, 115 V AC, ±270 V DC, 28 V DC'], ['Notstrom', 'RAT-Generator, Batterien'], ['Elektronikräume', 'vorn unter dem Cockpit und hinten im Frachtraum']],
  parts: ['Starter-Generatoren', 'APU-Generatoren', 'Elektronikraum vorn', 'Elektronikraum hinten', 'Hauptleitungen', 'Batterie']
});
(function () {
  const mL = flowMat(c, 0x9b8cff, 'elec'), L = [], P = [];
  SIDES.forEach(side => {
    P.push(cyl(0.26, 0.26, 0.5, 'x', XE + 2.9, YE - 1.12, (ZE - 0.32) * side, 16), cyl(0.26, 0.26, 0.5, 'x', XE + 3.5, YE - 1.1, (ZE - 0.38) * side, 16));
    L.push(tube([engP(3.2, -1.1, -0.35, side), engP(5.2, 1.4, -0.1, side), engP(8.0, 1.85, 0, side), onW(ZE, 0.12, -0.2, side), onW(4, 0.12, -0.2, side), V(33.5, -1.4, 0.9 * side)], RT * 0.8));
  });
  L.push(tube([V(33.5, -1.4, 0.9), V(25, -1.2, 1.6), V(12, -1.0, 1.6), V(8.5, -1.2, 1.2)], RT * 0.8), tube([V(33.5, -1.4, -0.9), V(25, -1.2, -1.6), V(12, -1.0, -1.6), V(8.5, -1.2, -1.2)], RT * 0.8));
  L.push(tube([V(58.6, 0.85, 0.3), V(55, 0.0, 1.0), V(45, -0.9, 1.6), V(36, -1.2, 1.2), V(33.5, -1.4, 0.9)], RT * 0.8));
  L.push(tube([V(8.5, -1.2, 0), V(8, -0.75, 0.5), V(4.4, -0.75, 0.7), V(3.0, -0.3, 0.6)], RT * 0.7));
  for (let i = 0; i < 6; i++) P.push(box(0.55, 1.1, 0.5, 7.0 + (i % 3) * 0.65, -1.35, i < 3 ? 0.62 : -0.62));
  for (let i = 0; i < 4; i++) P.push(box(0.55, 0.9, 0.45, 32.9 + (i % 2) * 0.65, -1.45, i < 2 ? 0.75 : -0.75));
  P.push(box(0.5, 0.3, 0.4, 6.4, -1.85, 0), cyl(0.18, 0.18, 0.35, 'x', 58.8, 0.85, 0.42, 14), cyl(0.18, 0.18, 0.35, 'x', 58.8, 0.85, -0.42, 14));
  c.add(merge(L), mL, null, 'Hauptleitungen'); c.add(merge(P), c.m(0x4a4f5a, { metal: 0.5, rough: 0.5 }), null, 'Generatoren und Elektronikräume');
})();

/* ====================== ZAPFLUFT, KLIMA, APU ====================== */
c = comp({
  id: 'zapfluft', name: 'Kabinenluft-Verdichter und Enteisung', short: 'Verdichter', cat: 'Systeme', ata: '21 / 30', color: 0xf0663c, clip: true, vis: false, anchor: [22.5, -2.4, 2.6],
  text: 'Die 787 zapft für die Kabine keine Luft an den Triebwerken ab. Zwei Lufteinlässe vorn an der Bauchverkleidung führen Aussenluft zu vier elektrisch angetriebenen Verdichtern (Cabin Air Compressors, je zwei pro Seite), die sie auf Kabinendruck bringen und den Klimaaggregaten zuführen. So laufen die Triebwerke effizienter, und in die Kabine kommt keine Luft, die durch ein Triebwerk geströmt ist. Auch der Flügel wird elektrisch enteist: Heizmatten in den Vorflügeln. Nur die Einlauflippen der Triebwerke werden noch mit Zapfluft warm gehalten.',
  facts: [['Quelle', 'Aussenluft über 2 Einlässe, 4 elektrische Verdichter'], ['Antrieb', 'Strom aus den Starter-Generatoren'], ['Flügelenteisung', 'elektrische Heizmatten in den Vorflügeln'], ['Triebwerkseinlauf', 'einzige Zapfluftanwendung'], ['Anders als die 777', 'kein Zapfluftnetz, keine Vorkühler']],
  parts: ['Lufteinlässe', 'Kabinenluft-Verdichter', 'Leitungen zu den Packs', 'Heizmatten der Vorflügel', 'Einlaufenteisung']
});
(function () {
  const mL = flowMat(c, 0xf0663c, 'bleed'), mW = flowMat(c, 0xff8d6a, 'wai'), L = [], A = [], P = [];
  SIDES.forEach(side => {
    L.push(tube([V(20.6, -2.75, 2.0 * side), V(22.3, -2.55, 1.9 * side), V(24.0, -2.45, 1.7 * side), V(25.4, -2.45, 1.6 * side)], RT * 1.3));
    [22.6, 23.6].forEach(x => P.push(cyl(0.32, 0.32, 0.6, 'x', x, -2.45, 1.85 * side, 18)));
    P.push(box(0.5, 0.08, 0.6, 20.6, -2.80, 2.0 * side));
    A.push(tube(stepsBy(11.4, 26.6, 1.9).map(z => onW(z, 0.02, 0.6, side)), RT * 0.8), tube([onW(3.9, 0.02, 0.6, side), onW(8.0, 0.02, 0.6, side)], RT * 0.8));
    L.push(tube([engP(3.4, 0.9, 0, side), engP(2.2, 1.45, 0, side), engP(0.5, 1.62, 0, side)], RT * 0.7));
  });
  c.add(merge(L), mL, null, 'Luftleitungen'); c.add(merge(A), mW, null, 'Elektrische Heizmatten der Vorflügel'); c.add(merge(P), c.m(0x707880, { metal: 0.7, rough: 0.4 }), null, 'Kabinenluft-Verdichter und Einlässe');
})();
c = comp({
  id: 'klima', name: 'Klimaanlage und Druck', short: 'Klima', cat: 'Systeme', ata: '21', color: 0x56c2f0, clip: true, vis: false, anchor: [26, -2.6, -2.4],
  text: 'Zwei Klimaaggregate (Packs) unter der Bauchverkleidung kühlen die verdichtete Aussenluft aus den elektrischen Verdichtern. In der Mischkammer wird sie mit gefilterter Kabinenluft gemischt und über Steigleitungen in die Deckenkanäle verteilt. Weil der CFK-Rumpf kaum ermüdet, hält die 787 die Kabine auf 6 000 ft Druckhöhe statt 8 000 ft und befeuchtet die Luft stärker. Ein Gasfilter nimmt Gerüche und Reizstoffe heraus. Ausflussventile regeln den Druck.',
  facts: [['Packs', '2 unter dem Mittelflügel'], ['Luftquelle', 'elektrische Verdichter, keine Zapfluft'], ['Kabinendruckhöhe', '6 000 ft (sonst meist 8 000 ft)'], ['Filter', 'HEPA und Gasfilter'], ['Zonen', 'mehrere Temperaturzonen']],
  parts: ['Klimaaggregate', 'Mischkammer', 'Steigleitungen', 'Deckenkanäle', 'Ausflussventile']
});
(function () {
  const mL = flowMat(c, 0x56c2f0, 'pack'), L = [], P = [];
  SIDES.forEach(side => {
    P.push(rbox(2.6, 0.8, 1.2, 0.15, 26.3, -2.55, 1.6 * side));
    L.push(tube([V(25.4, -2.45, 1.6 * side), V(26.3, -2.45, 1.6 * side)], RT * 1.2));
    L.push(tube([V(26.3, -2.15, 1.6 * side), V(25.4, -1.45, 0.6 * side), V(24.8, -1.0, 0)], RT * 1.2));
    L.push(tube([V(24.8, -1.0, 0), V(24.6, -0.55, 2.5 * side), V(24.6, 1.7, 2.1 * side), V(24.6, 2.15, 1.1 * side), V(8, 2.15, 1.1 * side)], RT * 1.1));
    L.push(tube([V(24.6, 2.15, 1.1 * side), V(50.5, 2.15, 1.1 * side)], RT * 1.1));
  });
  P.push(box(1.0, 0.7, 1.1, 24.8, -1.1, 0));
  c.add(merge(L), mL, null, 'Luftverteilung'); c.add(merge(P), c.m(0x8aa1b0, { metal: 0.5, rough: 0.5 }), null, 'Packs und Mischkammer');
})();
c = comp({
  id: 'apu', name: 'Hilfstriebwerk (APU)', short: 'APU', cat: 'Systeme', ata: '49', color: 0xc77dff, clip: true, anchor: [59.3, 1.0, 0.9],
  text: 'Im Heckkonus sitzt eine kleine Gasturbine (Auxiliary Power Unit, APS 5000). Anders als bei anderen Verkehrsflugzeugen liefert sie keine Zapfluft, sondern nur Strom: Zwei Starter-Generatoren mit je 225 kVA versorgen am Boden das Netz, die elektrischen Verdichter der Klimaanlage und den elektrischen Triebwerksstart. Im Flug dient sie als Reserve, auch für ETOPS-Langstrecken über Wasser. Die Abgase verlassen das Flugzeug durch die runde Öffnung am Ende des Heckkonus.',
  facts: [['Lage', 'Heckkonus, hinter dem Druckschott'], ['Leistung', '2 × 225 kVA, keine Zapfluft'], ['Abgas', 'am Ende des Heckkonus'], ['ETOPS', 'Start im Flug möglich']],
  parts: ['Gasturbine', 'Starter-Generatoren', 'Einlassklappe', 'Abgasrohr', 'Brandschott']
});
const APU = {};
(function () {
  const m = c.m(0x8d949b, { metal: 0.8, rough: 0.35 });
  c.add(merge([cyl(0.38, 0.38, 1.2, 'x', 58.9, 0.80, 0, 20), cyl(0.24, 0.38, 0.45, 'x', 59.72, 0.80, 0, 18), tube([V(59.9, 0.80, 0), V(60.8, 0.78, 0), V(61.6, 0.76, 0), V(62.0, 0.76, 0)], 0.17, { rs: 12 })]), m, null, 'Gasturbine und Abgasrohr');
  { const XF = 57.6, q = sec(XF), sh = new T.Shape(), N = 24, ys = range(q.yc - q.hh + 0.06, q.yc + q.hh - 0.06, N);   // Brandschott folgt dem Heckquerschnitt
    ys.forEach((y, i) => { const z = halfW(XF, y, 0.05); if (i) sh.lineTo(z, y); else sh.moveTo(z, y); });
    ys.slice().reverse().forEach(y => sh.lineTo(-halfW(XF, y, 0.05), y));
    const g = new T.ShapeGeometry(sh); g.rotateY(-PI / 2); g.translate(XF, 0, 0);
    c.add(g, c.m(0x9a7b60, { rough: 0.6, side: T.DoubleSide }), null, 'Brandschott'); }
  const xa = 58.0, xb = 58.9, tA = 0.62, p = pivot(c.g, fv3(xb, tA, 0.01), fv3(xb, tA + 0.32, 0.01), 1);
  c.add(gridGeo(range(xa, xb, 6), range(tA, tA + 0.32, 6), (x, t) => fpt(x, t, 0.012)), c.m(0xf6f7f8, paint()), p.inner, 'Einlassklappe');
  APU.flap = p;
})();

/* ====================== LICHT UND SENSOREN ====================== */
c = comp({
  id: 'licht', name: 'Aussenbeleuchtung', short: 'Licht', cat: 'Avionik und Licht', ata: '33', color: 0xffe066, anchor: [43.2, 2.4, 30],
  text: 'Positionslichter an den Flügelspitzen (links rot, rechts grün, hinten weiss) sitzen bei der 787 ganz hinten in den Raked Wingtips; alle Aussenlichter sind LED. Dazu blitzen weisse Strobes, oben und unten am Rumpf rote Beacons, die anzeigen, dass Triebwerke laufen oder gleich starten. Lande- und Rollscheinwerfer sitzen in der Flügelwurzel und am Bugfahrwerk.',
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
    const tip = sideV(fv(W, TIP - 0.12, 0.4, 0), side);
    lamp(tip, side > 0 ? 0xff2a2a : 0x2aff5a, 'nav'); lamp(sideV(fv(W, TIP - 0.3, 0.8, 0), side), 0xffffff, 'strobe');
    lamp(sideV(fv(W, SB + 0.75, 0.012, 0), side).add(V(-0.03, 0, 0)), 0xfff3d0, 'land');
  });
  lamp(V(LEN - 0.15, 1.04, 0), 0xffffff, 'strobe'); lamp(V(33, 3.02, 0), 0xff2020, 'beacon'); lamp(V(30, -3.06, 0), 0xff2020, 'beacon');
  lamp(V(NG.x + 0.3, -3.0, 0), 0xfff3d0, 'land');
})();
c = comp({
  id: 'sensoren', name: 'Luftdaten-Sensoren', short: 'Sensoren', cat: 'Avionik und Licht', ata: '34', color: 0x7ee0c2, anchor: [3.3, -0.6, 2.2],
  text: 'Am Bug messen Staurohre (Pitot) den Gesamtdruck, statische Druckabnehmer den Umgebungsdruck, Anstellwinkelgeber und Temperaturfühler den Luftzustand. Die Luftdatenrechner berechnen daraus Fahrt, Höhe, Mach und Anstellwinkel für Anzeigen und Fly-by-Wire.',
  facts: [['Staurohre', '3, beheizt'], ['Anstellwinkelgeber', '2'], ['Temperaturfühler', 'TAT-Sonde'], ['Rechner', 'Luftdaten- und Trägheitsreferenzsystem']],
  parts: ['Staurohre', 'Anstellwinkelgeber', 'Statische Druckabnehmer', 'TAT-Sonde']
});
(function () {
  const P = [], mS = c.m(0x9aa3ab, { metal: 0.9, rough: 0.25 });
  [[3.3, -0.45, 1], [3.3, -0.95, 1], [3.3, -0.45, -1], [3.3, -0.95, -1]].forEach(q => { const t = tOf(q[0], q[1], q[2]), a = fv3(q[0], t, 0), b = fv3(q[0], t, 0.22); P.push(rod(a, b, 0.025, 6), rod(b, b.clone().add(V(-0.25, 0, 0)), 0.018, 6)); });
  SIDES.forEach(side => { const t = tOf(4.2, -1.3, side), a = fv3(4.2, t, 0), b = fv3(4.2, t, 0.12); P.push(rod(a, b, 0.02, 6), box(0.16, 0.02, 0.06, b.x - 0.05, b.y, b.z)); });
  c.add(merge(P), mS, null, 'Staurohre und Anstellwinkelgeber');
})();

/* ====================== STRUKTUR (Spanten) ====================== */
c = comp({
  id: 'struktur', name: 'Rumpfstruktur', short: 'Spanten', cat: 'Struktur', ata: '53-10', color: 0x8fa3b5, vis: false, clip: true, anchor: [42, 2.2, 2.4],
  text: 'Bei der 787 sind die Stringer gleich mit der CFK-Haut der Tonnensektionen verbacken; die Spanten im Abstand von rund 0,6 m werden eingesetzt. Der Kabinenboden liegt auf Querträgern, darunter der Frachtboden. Vorn schliesst das Druckschott hinter dem Radom, hinten ein gewölbtes Druckschott vor dem Heckkonus den druckbelüfteten Bereich ab.',
  facts: [['Spantabstand', 'ca. 0,6 m'], ['Bauweise', 'CFK-Tonnensektionen mit integrierten Stringern'], ['Druckschotte', 'vorn eben, hinten gewölbt'], ['Druckdifferenz', 'ca. 0,65 bar (Kabinenhöhe 6 000 ft)']], parts: ['Spanten', 'Stringer', 'Bodenträger', 'Druckschotte']
});
(function () {
  const F = [];
  for (let x = 2.4; x < 60; x += 1.2) F.push(gridGeo([0, 1], TS.filter((_, i) => i % 2 === 0), (k, t) => fpt(x + k * 0.05, t, -0.05)));
  [-PI / 2 + 0.4, -0.2, 0.3, 0.9, PI / 2, PI - 0.9, PI - 0.3, PI + 0.2].forEach(t => F.push(gridGeo(stepsBy(2.4, 54, 1.0), [0, 1], (x, k) => fpt(x, t + k * 0.02, -0.04))));
  F.push(lathe(range(0, 1, 10).map(u => [1.75 * Math.sin(u * PI / 2) + 0.01, 53.4 + 0.7 * Math.cos(u * PI / 2)]), 32, 'x').scale(1, 1.14, 1).translate(0, 0.45, 0));
  c.add(merge(F), c.m(0x8fa3b5, { metal: 0.5, rough: 0.45 }));
})();
