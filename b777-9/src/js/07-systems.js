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
  id: 'kraftstoff', name: 'Kraftstoffanlage', short: 'Kraftstoff', cat: 'Systeme', ata: '28', color: 0xff9c33, clip: true, vis: false, anchor: [36, -1.4, 15],
  text: 'Die 777-9 tankt rund 197 000 Liter in drei Tanks: je einen Haupttank im Flügel und den Mitteltank im Mittelflügelkasten, der in die Flügelwurzeln hineinreicht. Aussen liegen Entlüftungstanks (Surge Tanks). Jeder Haupttank hat zwei Förderpumpen, der Mitteltank zwei stärkere Override-Pumpen, die zuerst fördern. Über Querspeiseventile kann jeder Tank jedes Triebwerk versorgen. Eine Schnellablassanlage (Fuel Jettison) bläst im Notfall Kraftstoff an den Flügelspitzen ab, um auf Landemasse zu kommen.',
  facts: [['Nutzbarer Kraftstoff', '197 356 L (157 t)'], ['Tanks', '2 Haupttanks, Mitteltank, 2 Entlüftungstanks'], ['Pumpen', '2 je Haupttank, 2 Override im Mitteltank'], ['Schnellablass', 'Düsen nahe den Flügelspitzen'], ['Betankung', 'Druckbetankung unter dem linken Flügel']],
  parts: ['Haupttanks', 'Mitteltank', 'Entlüftungstanks', 'Förderpumpen', 'Querspeiseventile', 'Schnellablassdüsen', 'APU-Leitung', 'Betankungsstation']
});
const FUEL = { plane: new T.Plane(V(0, -1, 0), 0) };
(function () {
  const shell = c.m(0xffc070, { metal: 0.1, rough: 0.4, op: 0.12 }), mFuel = c.m(0xff9022, { metal: 0.1, rough: 0.35, op: 0.55, glow: 0x6a3000, gi: 0.35 });
  mFuel.clippingPlanes = [FUEL.plane]; mFuel.userData.fuel = true;
  [[0, 7.5, 'Mitteltank'], [7.55, 27.4, 'Haupttank'], [27.45, 30.6, 'Entlüftungstank']].forEach((t, i) => {
    const gb = both(foilGeo(W, stepsBy(t[0], t[1], 0.9), 0.14, 0.64, { sc: 0.86, nF: 8 }));
    c.add(gb, shell, null, t[2] + (i ? ' (links und rechts)' : '')); if (i < 2) c.add(gb, mFuel, null, t[2] + ', Kraftstoff');
  });
  const mL = flowMat(c, 0xff9c33, 'fuel'), L = [], P = [];
  SIDES.forEach(side => {
    const pump = onW(8.4, 0.2, -0.7, side);
    L.push(tube([pump, onW(ZE - 0.5, 0.2, -0.7, side), onW(ZE, 0.15, -0.6, side), engP(6.5, 2.0, 0, side), engP(5.0, 1.6, 0.0, side), engP(4.2, 1.15, 0.3, side)], RT));
    P.push(cyl(0.12, 0.12, 0.35, 'x', pump.x, pump.y, pump.z, 12), cyl(0.12, 0.12, 0.35, 'x', pump.x + 0.5, pump.y, pump.z, 12));
    L.push(tube([onW(9.5, 0.62, -0.7, side), onW(30.4, 0.62, -0.7, side), onW(31.2, 0.85, -0.9, side)], RT * 0.7));   // Schnellablassleitung
    P.push(cyl(0.08, 0.04, 0.4, 'x', onW(31.2, 0.95, -1, side).x, onW(31.2, 0.95, -1, side).y, onW(31.2, 0.95, -1, side).z, 10));
  });
  L.push(tube([onW(8.4, 0.2, -0.7, 1), V(33.5, -2.6, 1.2), V(33.5, -2.6, -1.2), onW(8.4, 0.2, -0.7, -1)], RT));         // Querspeiseleitung
  L.push(tube([V(33.5, -2.6, 1.2), V(36, -2.7, 1.5), V(46, -2.5, 1.5), V(60, -1.6, 1.2), V(67, -0.3, 0.8), V(69.9, 0.75, 0.3)], RT * 0.7));   // APU-Leitung
  const rc = onW(16.0, 0.3, -1, 1);
  L.push(tube([rc, onW(14.0, 0.35, -0.6, 1), onW(4.0, 0.35, -0.6, 1), onW(4.0, 0.35, -0.6, -1), onW(16, 0.35, -0.6, -1)], RT * 0.8));
  c.add(merge(L), mL, null, 'Kraftstoffleitungen');
  P.push(box(0.7, 0.12, 0.5, rc.x, rc.y - 0.05, rc.z), cyl(0.2, 0.2, 0.3, 'z', 33.5, -2.6, 0, 14));
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumpen, Ventile, Betankungsstation');
})();

/* ====================== HYDRAULIK: LINKS, MITTE, RECHTS ====================== */
const HYD = [
  { id: 'hyd_l', name: 'Hydraulik links', short: 'Hyd L', col: 0x3fbf5f, k: 0,
    text: 'Das linke System hat eine triebwerksgetriebene Pumpe (EDP) am linken GE9X und eine elektrische Wechselstrompumpe (ACMP) als Bedarfspumpe. Es versorgt Flugsteuerungs-Stellzylinder und die linke Schubumkehr.',
    facts: [['Druck', '3 000 psi (207 bar)'], ['Pumpen', 'EDP links, ACMP'], ['Verbraucher', 'Flugsteuerung, Schubumkehr links']], parts: ['Triebwerkspumpe', 'Elektropumpe', 'Behälter', 'Leitungen'] },
  { id: 'hyd_c', name: 'Hydraulik Mitte', short: 'Hyd C', col: 0x4d7dff, k: 1,
    text: 'Das Mittelsystem ist das grösste: zwei elektrische Pumpen (ACMP) und zwei luftgetriebene Pumpen (ADP), die mit Zapfluft laufen, dazu die Stauluftturbine (RAT) im rechten Flügel-Rumpf-Übergang als Notversorgung. Es betätigt Fahrwerk, Bugradlenkung, Vorflügel und Klappen, die Ersatzbremsen und Flugsteuerungs-Stellzylinder.',
    facts: [['Druck', '3 000 psi (207 bar)'], ['Pumpen', '2 ACMP, 2 ADP (Zapfluft), RAT'], ['Verbraucher', 'Fahrwerk, Lenkung, Vorflügel, Klappen, Ersatzbremsen, Ruder']], parts: ['Elektropumpen', 'Luftgetriebene Pumpen', 'Stauluftturbine (RAT)', 'Behälter', 'Leitungen'] },
  { id: 'hyd_r', name: 'Hydraulik rechts', short: 'Hyd R', col: 0xffd23f, k: 2,
    text: 'Das rechte System hat eine triebwerksgetriebene Pumpe am rechten GE9X und eine elektrische Bedarfspumpe. Es versorgt die Normalbremsen, Flugsteuerungs-Stellzylinder und die rechte Schubumkehr. Jedes Ruder hängt an mindestens zwei der drei Systeme.',
    facts: [['Druck', '3 000 psi (207 bar)'], ['Pumpen', 'EDP rechts, ACMP'], ['Verbraucher', 'Normalbremsen, Flugsteuerung, Schubumkehr rechts']], parts: ['Triebwerkspumpe', 'Elektropumpe', 'Behälter', 'Leitungen'] }
];
const RAT = {};
HYD.forEach(h => {
  c = comp({ id: h.id, name: h.name, short: h.short, cat: 'Systeme', ata: '29', color: h.col, clip: true, vis: false, anchor: h.k === 0 ? [44, -1.0, 12] : h.k === 1 ? [42, -2.9, 1.6] : [44, -1.0, -12], text: h.text, facts: h.facts, parts: h.parts });
  const mL = flowMat(c, h.col, h.id), L = [], P = [], f = 0.70 + h.k * 0.025, dy = (h.k - 1) * 0.12;
  const wingRun = side => [onW(SB + 0.3, f, -0.3, side), onW(12, f, -0.3, side), onW(20, f + 0.01, -0.3, side), onW(29, f + 0.02, -0.3, side)];
  const trunk = [V(37.5, -2.4 + dy, 0.4 * (1 - h.k)), V(46, -2.55 + dy, 0.4 * (1 - h.k)), V(58, -1.8 + dy, 0.3 * (1 - h.k)), V(66, 0.2 + dy, 0.2 * (1 - h.k)), V(69.0, 0.9 + dy, 0)];
  L.push(tube(trunk, RT)); L.push(tube([V(69.0, 0.9 + dy, 0), V(69.6, 2.5, 0.1 * (h.k - 1)), fv(VT, 3 + h.k * 2.5, fRud(3 + h.k * 2.5) - 0.03, 0)], RT * 0.8));
  SIDES.forEach(s => L.push(tube([V(69.0, 0.9 + dy, 0), sideV(fv(HT, 2.5 + h.k * 2.5, 0.68, 0), s)], RT * 0.8)));
  if (h.k !== 1) {
    const side = h.k === 0 ? 1 : -1;
    L.push(tube([engP(3.2, -1.25, 0.2, side), engP(5.5, 1.7, 0.15, side), engP(8.0, 1.95, 0, side), onW(ZE, f, -0.3, side)].concat(wingRun(side).slice(1)), RT));
    L.push(tube([onW(ZE, f, -0.3, side), onW(6.5, f, -0.3, side), V(37.5, -2.4 + dy, 0.4 * (1 - h.k))], RT));
    SIDES.forEach(s => s !== side && L.push(tube(wingRun(s), RT * 0.8)));
    P.push(cyl(0.18, 0.18, 0.45, 'x', XE + 3.2, YE - 1.25, (ZE + 0.2) * side, 14));
    P.push(cyl(0.3, 0.3, 0.8, 'x', 36.5, -2.4, side * 1.4, 16));
  } else {
    SIDES.forEach(s => L.push(tube(wingRun(s).slice(0, 2).reverse().concat([V(37.5, -2.4 + dy, 0)]), RT)));
    SIDES.forEach(s => L.push(tube([V(37.5, -2.4 + dy, 0), V(MG.x, -2.1, (MG.z - 1.2) * s)], RT * 0.8)));
    L.push(tube([V(37.5, -2.4 + dy, 0), V(30, -2.8, 0), V(15, -2.9, 0.3), V(6.5, -2.4, 0.3), V(NG.xt, NG.top, 0.2)], RT * 0.8));
    SIDES.forEach(s => L.push(tube([V(33, -2.6, 0), onW(4, 0.08, -0.4, s), onW(28, 0.08, -0.4, s)], RT * 0.7)));
    P.push(cyl(0.3, 0.3, 0.8, 'x', 36.5, -2.6, 0, 16), cyl(0.2, 0.2, 0.5, 'x', 33.8, -2.7, 1.0, 12), cyl(0.2, 0.2, 0.5, 'x', 33.8, -2.7, -1.0, 12));
    /* Stauluftturbine im rechten Flügel-Rumpf-Übergang: liegt eingefahren nach vorn in der Verkleidung, klappt nach unten aus */
    const A0 = V(42.6, -2.75, -2.2), p = pivot(c.g, V(42.6, -2.75, -2.6), V(42.6, -2.75, -1.8), 1);
    const g = merge([rod(A0, V(42.6, -4.2, -2.2), 0.08, 10), cyl(0.18, 0.18, 0.4, 'x', 42.5, -4.3, -2.2, 14), sph(0.16, 42.25, -4.3, -2.2, 1.2, 1, 1)]);
    c.add(g, c.m(0x6b737b, { metal: 0.7, rough: 0.4 }), p.inner, 'Stauluftturbine (RAT)');
    const bl = new T.Group(); bl.position.set(42.25, -4.3, -2.2); p.inner.add(bl);
    c.add(merge([box(0.04, 1.2, 0.16, 0, 0, 0), box(0.04, 0.16, 1.2, 0, 0, 0)]), c.m(0x30353a, { rough: 0.5 }), bl, 'RAT-Propeller');
    RAT.g = p; RAT.blades = bl;
  }
  c.add(merge(L), mL, null, 'Hydraulikleitungen');
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumpen und Behälter');
});

/* ====================== ELEKTRIK ====================== */
c = comp({
  id: 'elektrik', name: 'Elektrische Anlage', short: 'Elektrik', cat: 'Systeme', ata: '24', color: 0x9b8cff, clip: true, vis: false, anchor: [9, -1.6, 1.6],
  text: 'Jedes GE9X treibt einen Hauptgenerator (IDG) mit 115 V Wechselstrom an, dazu kommt der Generator der APU. Ein elektronisches Lastmanagement (ELMS von GE) verteilt den Strom und schaltet bei Engpässen unwichtige Verbraucher ab; laut GE verarbeitet es rund 30 % mehr Leistung als bei der 777. Zwei Backup-Generatoren an den Triebwerken (doppelt so stark wie bei der 777) und die Stauluftturbine sichern die Flugsteuerung. Die Geräte stehen im Elektronikraum vorn unter dem Cockpit.',
  facts: [['Hauptgeneratoren', '2 IDG, dazu APU-Generator'], ['Backup', '2 Backup-Generatoren, RAT, Batterien'], ['Verteilung', 'ELMS (GE), 115 V AC, 28 V DC'], ['Bodenstrom', '2 Anschlüsse unter dem Bug'], ['Elektronikraum', 'unter dem Cockpit']],
  parts: ['Generatoren', 'Backup-Generatoren', 'APU-Generator', 'Elektronikraum', 'Hauptleitungen', 'Batterie']
});
(function () {
  const mL = flowMat(c, 0x9b8cff, 'elec'), L = [], P = [];
  SIDES.forEach(side => {
    P.push(cyl(0.3, 0.3, 0.6, 'x', XE + 3.6, YE - 1.3, (ZE - 0.35) * side, 16), cyl(0.2, 0.2, 0.4, 'x', XE + 4.3, YE - 1.25, (ZE - 0.45) * side, 14));
    L.push(tube([engP(3.6, -1.3, -0.35, side), engP(5.8, 1.6, -0.1, side), engP(8.5, 2.0, 0, side), onW(ZE, 0.12, -0.2, side), onW(4, 0.12, -0.2, side), V(28, -1.4, 1.0 * side), V(15, -1.0, 1.6 * side), V(9.5, -1.2, 1.2 * side)], RT * 0.8));
  });
  L.push(tube([V(70.3, 0.85, 0.3), V(66, 0.0, 1.2), V(50, -0.5, 2.2), V(30, -0.4, 2.4), V(12, -0.6, 2.0), V(9.5, -1.2, 1.2)], RT * 0.8));
  L.push(tube([V(9.5, -1.2, 0), V(9, -0.7, 0.5), V(4.2, -0.7, 0.8), V(2.2, -0.2, 0.7)], RT * 0.7));
  for (let i = 0; i < 6; i++) P.push(box(0.55, 1.3, 0.5, 8.2 + (i % 3) * 0.65, -1.4, i < 3 ? 0.65 : -0.65));
  P.push(box(0.5, 0.3, 0.4, 7.6, -1.95, 0), cyl(0.18, 0.18, 0.35, 'x', 70.1, 0.9, 0.45, 14));
  c.add(merge(L), mL, null, 'Hauptleitungen'); c.add(merge(P), c.m(0x4a4f5a, { metal: 0.5, rough: 0.5 }), null, 'Generatoren und Elektronikraum');
})();

/* ====================== ZAPFLUFT, KLIMA, APU ====================== */
c = comp({
  id: 'zapfluft', name: 'Zapfluft und Enteisung', short: 'Zapfluft', cat: 'Systeme', ata: '36', color: 0xf0663c, clip: true, vis: false, anchor: [33, -0.6, 8.8],
  text: 'Anders als die 787 nutzt die 777X weiterhin Zapfluft: Heisse, verdichtete Luft wird am Hochdruckverdichter der GE9X entnommen, im Vorkühler am Pylon abgekühlt und über Leitungen in der Flügelvorderkante zur Rumpfmitte geführt. Dort speist sie die Klimaaggregate, die luftgetriebenen Hydraulikpumpen und die Druckbeaufschlagung der Tanks. Ein Abzweig heizt die Vorflügel (Flügelenteisung), die Einlauflippen werden separat beheizt. Am Boden liefert die APU die Zapfluft.',
  facts: [['Quelle', 'HD-Verdichter GE9X, am Boden APU'], ['Vorkühler', 'im Pylon'], ['Verbraucher', 'Packs, ADP, Flügel- und Triebwerksenteisung'], ['Anders als die 787', 'die 787 ist zapfluftfrei']],
  parts: ['Zapfluftventile', 'Vorkühler', 'Leitungen in der Vorderkante', 'Querverbindung', 'Enteisungsleitung der Vorflügel']
});
(function () {
  const mL = flowMat(c, 0xf0663c, 'bleed'), mW = flowMat(c, 0xff8d6a, 'wai'), L = [], A = [], P = [];
  SIDES.forEach(side => {
    L.push(tube([engP(4.8, 0.9, 0, side), engP(6.8, 1.8, 0, side), engP(8.2, 2.05, 0, side), onW(ZE, 0.08, 0.1, side), onW(6, 0.08, 0.1, side), onW(SB, 0.1, 0, side), V(31.5, -2.2, 1.2 * side)], RT * 1.2));
    P.push(box(0.8, 0.45, 0.5, XE + 7.2, YE + 2.05, ZE * side));
    A.push(tube([onW(11.4, 0.06, 0.2, side), onW(31.5, 0.06, 0.2, side)], RT * 0.8));
  });
  L.push(tube([V(31.5, -2.2, 1.2), V(31.5, -2.2, -1.2)], RT * 1.2));
  L.push(tube([V(31.5, -2.2, 0), V(40, -2.5, 0.6), V(55, -2.2, 0.6), V(64, -0.6, 0.5), V(69.8, 0.7, 0.4)], RT));
  c.add(merge(L), mL, null, 'Zapfluftleitungen'); c.add(merge(A), mW, null, 'Flügelenteisung der Vorflügel'); c.add(merge(P), c.m(0x707880, { metal: 0.7, rough: 0.4 }), null, 'Vorkühler');
})();
c = comp({
  id: 'klima', name: 'Klimaanlage und Druck', short: 'Klima', cat: 'Systeme', ata: '21', color: 0x56c2f0, clip: true, vis: false, anchor: [31.5, -2.9, -2.4],
  text: 'Zwei Klimaaggregate (Packs) unter der Bauchverkleidung kühlen die Zapfluft in Luftkreisläufen mit Turbine und Wärmetauschern. In der Mischkammer wird sie mit gefilterter Kabinenluft gemischt und über Steigleitungen in die Deckenkanäle verteilt. Die 777X hält den Kabinendruck auf 6 000 ft und befeuchtet die Luft stärker als die 777. Ausflussventile hinten regeln den Druck.',
  facts: [['Packs', '2 unter dem Mittelflügel'], ['Kabinendruckhöhe', '6 000 ft (777: 8 000 ft)'], ['Luftmischung', 'rund 50 % Frischluft, HEPA-Filter'], ['Zonen', 'mehrere Temperaturzonen']],
  parts: ['Klimaaggregate', 'Mischkammer', 'Steigleitungen', 'Deckenkanäle', 'Ausflussventile']
});
(function () {
  const mL = flowMat(c, 0x56c2f0, 'pack'), L = [], P = [];
  SIDES.forEach(side => {
    P.push(rbox(3.0, 0.9, 1.3, 0.15, 31.6, -2.85, 1.6 * side));
    L.push(tube([V(31.6, -2.4, 1.6 * side), V(30.2, -1.5, 0.6 * side), V(29.6, -1.1, 0)], RT * 1.2));
    L.push(tube([V(29.6, -1.1, 0), V(29.4, -0.7, 2.7 * side), V(29.4, 2.0, 2.2 * side), V(29.4, 2.45, 1.2 * side), V(9, 2.45, 1.2 * side)], RT * 1.1));
    L.push(tube([V(29.4, 2.45, 1.2 * side), V(63.5, 2.45, 1.2 * side)], RT * 1.1));
  });
  P.push(box(1.0, 0.8, 1.2, 29.6, -1.2, 0));
  c.add(merge(L), mL, null, 'Luftverteilung'); c.add(merge(P), c.m(0x8aa1b0, { metal: 0.5, rough: 0.5 }), null, 'Packs und Mischkammer');
})();
c = comp({
  id: 'apu', name: 'Hilfstriebwerk (APU)', short: 'APU', cat: 'Systeme', ata: '49', color: 0xc77dff, clip: true, anchor: [70.6, 1.3, 1.1],
  text: 'Im Heckkonus sitzt eine kleine Gasturbine (Auxiliary Power Unit). Am Boden liefert sie Strom und Zapfluft für Klima und Triebwerksstart, im Flug dient sie als Reserve, auch für ETOPS-Langstrecken über Wasser. Vor dem Start öffnet sich die Einlassklappe; die Abgase verlassen das Flugzeug durch die Öffnung links an der Heckschneide. Ein Brandschott trennt sie vom Rumpf.',
  facts: [['Lage', 'Heckkonus, hinter dem Druckschott'], ['Leistung', 'Strom und Zapfluft am Boden'], ['Abgas', 'Auslass links am Heckkonus'], ['ETOPS', 'Start im Flug möglich']],
  parts: ['Gasturbine', 'Generator', 'Einlassklappe', 'Abgasrohr', 'Brandschott']
});
const APU = {};
(function () {
  const m = c.m(0x8d949b, { metal: 0.8, rough: 0.35 });
  c.add(merge([cyl(0.42, 0.42, 1.4, 'x', 70.7, 0.95, 0, 20), cyl(0.26, 0.42, 0.5, 'x', 71.65, 0.95, 0, 18), tube([V(71.85, 0.95, 0), V(72.6, 1.0, 0.05), V(73.3, 1.08, 0.2), V(73.75, 1.12, 0.36)], 0.17, { rs: 12 })]), m, null, 'Gasturbine und Abgasrohr');
  c.add(box(0.05, 1.8, 2.0, 69.6, 1.0, 0), c.m(0x9a7b60, { rough: 0.6 }), null, 'Brandschott');
  const xa = 69.9, xb = 71.0, tA = 0.62, p = pivot(c.g, fv3(xb, tA, 0.01), fv3(xb, tA + 0.32, 0.01), 1);
  c.add(gridGeo(range(xa, xb, 6), range(tA, tA + 0.32, 6), (x, t) => fpt(x, t, 0.012)), c.m(0xf6f7f8, paint()), p.inner, 'Einlassklappe');
  APU.flap = p;
})();

/* ====================== LICHT UND SENSOREN ====================== */
c = comp({
  id: 'licht', name: 'Aussenbeleuchtung', short: 'Licht', cat: 'Avionik und Licht', ata: '33', color: 0xffe066, anchor: [50.6, 2.6, 36],
  text: 'Positionslichter an den Flügelspitzen (links rot, rechts grün, hinten weiss) sitzen an den Flügelspitzen vor den Winglets. Dazu blitzen weisse Strobes, oben und unten am Rumpf rote Beacons, die anzeigen, dass Triebwerke laufen oder gleich starten. Lande- und Rollscheinwerfer sitzen in der Flügelwurzel und am Bugfahrwerk.',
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
    /* Positionslicht vorn an der Winglet-Wurzel, Strobe an ihrer Hinterkante */
    lamp(sideV(fv(WGL, 0.30, 0, 0), side).add(V(-0.05, 0, 0)), side > 0 ? 0xff2a2a : 0x2aff5a, 'nav'); lamp(sideV(fv(WGL, 0.30, 1, 0), side).add(V(0.05, 0, 0)), 0xffffff, 'strobe');
    lamp(sideV(fv(W, SB + 0.75, 0.012, 0), side).add(V(-0.03, 0, 0)), 0xfff3d0, 'land');
  });
  lamp(V(LEN + 0.07, 1.25, 0), 0xffffff, 'strobe'); lamp(V(40, 3.14, 0), 0xff2020, 'beacon'); lamp(V(36, -3.43, 0), 0xff2020, 'beacon');
  lamp(V(NG.x + 0.3, -3.4, 0), 0xfff3d0, 'land');
})();
c = comp({
  id: 'sensoren', name: 'Luftdaten-Sensoren', short: 'Sensoren', cat: 'Avionik und Licht', ata: '34', color: 0x7ee0c2, anchor: [3.0, -0.5, 2.3],
  text: 'Am Bug messen Staurohre (Pitot) den Gesamtdruck, statische Druckabnehmer den Umgebungsdruck, Anstellwinkelgeber und Temperaturfühler den Luftzustand. Die Luftdatenrechner berechnen daraus Fahrt, Höhe, Mach und Anstellwinkel für Anzeigen und Fly-by-Wire.',
  facts: [['Staurohre', '3, beheizt'], ['Anstellwinkelgeber', '2'], ['Temperaturfühler', 'TAT-Sonde'], ['Rechner', 'Luftdaten- und Trägheitsreferenzsystem']],
  parts: ['Staurohre', 'Anstellwinkelgeber', 'Statische Druckabnehmer', 'TAT-Sonde']
});
(function () {
  const P = [], mS = c.m(0x9aa3ab, { metal: 0.9, rough: 0.25 });
  [[2.85, -0.30, 1], [2.85, -0.72, 1], [2.85, -0.30, -1], [2.85, -0.72, -1]].forEach(q => { const t = tOf(q[0], q[1], q[2]), a = fv3(q[0], t, 0), b = fv3(q[0], t, 0.22); P.push(rod(a, b, 0.025, 6), rod(b, b.clone().add(V(-0.25, 0, 0)), 0.018, 6)); });
  SIDES.forEach(side => { const t = tOf(3.85, -0.85, side), a = fv3(3.85, t, 0), b = fv3(3.85, t, 0.12); P.push(rod(a, b, 0.02, 6), box(0.16, 0.02, 0.06, b.x - 0.05, b.y, b.z)); });
  c.add(merge(P), mS, null, 'Staurohre und Anstellwinkelgeber');
})();

/* ====================== STRUKTUR (Spanten) ====================== */
c = comp({
  id: 'struktur', name: 'Rumpfstruktur', short: 'Spanten', cat: 'Struktur', ata: '53-10', color: 0x8fa3b5, vis: false, clip: true, anchor: [52, 2.4, 2.6],
  text: 'Spanten im Abstand von rund 0,6 m geben dem Rumpf die Form, Stringer in Längsrichtung versteifen die Haut. Der Kabinenboden liegt auf Querträgern, darunter der Frachtboden. Vorn schliesst das Druckschott hinter dem Radom, hinten ein gewölbtes Druckschott vor dem Heckkonus den druckbelüfteten Bereich ab.',
  facts: [['Spantabstand', 'ca. 0,6 m'], ['Druckschotte', 'vorn eben, hinten gewölbt'], ['Druckdifferenz', 'ca. 0,6 bar']], parts: ['Spanten', 'Stringer', 'Bodenträger', 'Druckschotte']
});
(function () {
  const F = [];
  for (let x = 2.2; x < 73; x += 1.2) F.push(gridGeo([0, 1], TS.filter((_, i) => i % 2 === 0), (k, t) => fpt(x + k * 0.05, t, -0.05)));
  [-PI / 2 + 0.4, -0.2, 0.3, 0.9, PI / 2, PI - 0.9, PI - 0.3, PI + 0.2].forEach(t => F.push(gridGeo(stepsBy(2.2, 66, 1.0), [0, 1], (x, k) => fpt(x, t + k * 0.02, -0.04))));
  F.push(lathe(range(0, 1, 10).map(u => [2.36 * Math.sin(u * PI / 2) + 0.01, 64.2 + 0.9 * Math.cos(u * PI / 2)]), 32, 'x').scale(1, 1.04, 1).translate(0, 0.46, 0));
  c.add(merge(F), c.m(0x8fa3b5, { metal: 0.5, rough: 0.45 }));
})();
