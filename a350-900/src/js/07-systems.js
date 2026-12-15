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
  text: 'Die A350-900 tankt rund 141 000 Liter in drei Tanks: je einen Flügeltank links und rechts und den Mitteltank im Mittelflügelkasten. Aussen liegen Entlüftungstanks (Surge Tanks). Jeder Flügeltank hat Förderpumpen in einem Sammelbehälter nahe dem Triebwerk; der Mitteltank wird zuerst in die Flügeltanks umgepumpt. Ein Kraftstoffmengen-Messsystem mit Ultraschall- statt kapazitiven Sonden misst den Inhalt, und eine Inertgasanlage füllt die Tanks mit stickstoffreicher Luft gegen Explosionen.',
  facts: [['Nutzbarer Kraftstoff', 'ca. 141 000 L (rund 111 t)'], ['Tanks', '2 Flügeltanks, Mitteltank, 2 Entlüftungstanks'], ['Pumpen', 'je Flügeltank im Sammelbehälter, Transferpumpen im Mitteltank'], ['Inertisierung', 'stickstoffreiche Luft (FTIS)'], ['Betankung', 'Druckbetankung unter dem rechten Flügel']],
  parts: ['Flügeltanks', 'Mitteltank', 'Entlüftungstanks', 'Förderpumpen', 'Querspeiseventile', 'Schnellablassdüsen', 'APU-Leitung', 'Betankungsstation']
});
const FUEL = { plane: new T.Plane(V(0, -1, 0), 0) };
(function () {
  const shell = c.m(0xffc070, { metal: 0.1, rough: 0.4, op: 0.12 }), mFuel = c.m(0xff9022, { metal: 0.1, rough: 0.35, op: 0.55, glow: 0x6a3000, gi: 0.35 });
  mFuel.clippingPlanes = [FUEL.plane]; mFuel.userData.fuel = true;
  [[0, 5.5, 'Mitteltank'], [5.55, 26.6, 'Flügeltank'], [26.65, 28.9, 'Entlüftungstank']].forEach((t, i) => {
    const gb = both(foilGeo(W, stepsBy(t[0], t[1], 0.9), 0.14, 0.64, { sc: 0.86, nF: 8 }));
    c.add(gb, shell, null, t[2] + (i ? ' (links und rechts)' : '')); if (i < 2) c.add(gb, mFuel, null, t[2] + ', Kraftstoff');
  });
  const mL = flowMat(c, 0xff9c33, 'fuel'), L = [], P = [];
  SIDES.forEach(side => {
    const pump = onW(7.0, 0.2, -0.7, side);
    L.push(tube([pump, onW(ZE - 0.5, 0.2, -0.7, side), onW(ZE, 0.15, -0.6, side), engP(6.5, 2.0, 0, side), engP(5.0, 1.6, 0.0, side), engP(4.2, 1.15, 0.3, side)], RT));
    P.push(cyl(0.12, 0.12, 0.35, 'x', pump.x, pump.y, pump.z, 12), cyl(0.12, 0.12, 0.35, 'x', pump.x + 0.5, pump.y, pump.z, 12));
    L.push(tube([onW(8.0, 0.62, -0.7, side), onW(27.0, 0.62, -0.7, side), onW(27.6, 0.85, -0.9, side)], RT * 0.7));   // Schnellablassleitung
    P.push(cyl(0.08, 0.04, 0.4, 'x', onW(27.6, 0.95, -1, side).x, onW(27.6, 0.95, -1, side).y, onW(27.6, 0.95, -1, side).z, 10));
  });
  L.push(tube([onW(7.0, 0.2, -0.7, 1), V(28.5, -2.6, 1.2), V(28.5, -2.6, -1.2), onW(7.0, 0.2, -0.7, -1)], RT));         // Querspeiseleitung
  L.push(tube([V(28.5, -2.6, 1.2), V(31, -2.7, 1.5), V(42, -2.4, 1.5), V(52, -1.6, 1.0), V(58, -0.2, 0.6), V(61.6, 0.95, 0.3)], RT * 0.7));   // APU-Leitung
  const rc = onW(15.0, 0.3, -1, -1);
  L.push(tube([rc, onW(13.0, 0.35, -0.6, -1), onW(4.0, 0.35, -0.6, -1), onW(4.0, 0.35, -0.6, 1), onW(15, 0.35, -0.6, 1)], RT * 0.8));
  c.add(merge(L), mL, null, 'Kraftstoffleitungen');
  P.push(box(0.7, 0.12, 0.5, rc.x, rc.y - 0.05, rc.z), cyl(0.2, 0.2, 0.3, 'z', 28.5, -2.6, 0, 14));
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumpen, Ventile, Betankungsstation');
})();

/* ====================== HYDRAULIK: GRÜN UND GELB (2H/2E) ====================== */
/* Zwei unabhängige Systeme mit 5 000 psi, dazu elektrische Rückfallebenen (EHA, EBHA): «2H/2E». Grün hängt am linken, Gelb am rechten
   Triebwerk, jedes mit zwei triebwerksgetriebenen Pumpen (EDP) und einer elektrischen Pumpe (EMP) für den Boden. */
const HYD = [
  { id: 'hyd_g', name: 'Hydraulik Grün', short: 'Grün', col: 0x3fbf5f, k: 0,
    text: 'Das grüne System hat zwei triebwerksgetriebene Pumpen (EDP) am linken Trent XWB und eine elektrische Pumpe (EMP) für den Bodenbetrieb. Mit 5 000 psi statt 3 000 psi kommen dünnere Leitungen und kleinere Stellzylinder aus; das spart Gewicht. Es versorgt unter anderem das Fahrwerk, die Bugradlenkung, die Normalbremsen, Flugsteuerungs-Stellzylinder und die linke Schubumkehr.',
    facts: [['Druck', '5 000 psi (345 bar)'], ['Pumpen', '2 EDP links, 1 EMP'], ['Verbraucher', 'Fahrwerk, Lenkung, Normalbremsen, Ruder, Schubumkehr links']], parts: ['Triebwerkspumpen', 'Elektropumpe', 'Behälter', 'Leitungen'] },
  { id: 'hyd_y', name: 'Hydraulik Gelb', short: 'Gelb', col: 0xffd23f, k: 2,
    text: 'Das gelbe System ist gleich aufgebaut, mit zwei EDP am rechten Trent XWB und einer EMP. Es versorgt Ersatzbremsen, Flugsteuerungs-Stellzylinder, die Frachttüren und die rechte Schubumkehr. Fallen beide Hydrauliksysteme aus, bewegen elektrohydraulische Stellzylinder (EHA, EBHA) mit eigener kleiner Pumpe die Ruder weiter: Strom statt zentraler Hydraulik. Darum treibt die Stauluftturbine der A350 nur einen Generator an.',
    facts: [['Druck', '5 000 psi (345 bar)'], ['Pumpen', '2 EDP rechts, 1 EMP'], ['Verbraucher', 'Ersatzbremsen, Ruder, Frachttüren, Schubumkehr rechts'], ['Rückfallebene', 'EHA und EBHA an den Rudern']], parts: ['Triebwerkspumpen', 'Elektropumpe', 'Behälter', 'Leitungen'] }
];
const RAT = {};
HYD.forEach(h => {
  c = comp({ id: h.id, name: h.name, short: h.short, cat: 'Systeme', ata: '29', color: h.col, clip: true, vis: false, anchor: h.k === 0 ? [38, -1.0, 11] : [38, -1.0, -11], text: h.text, facts: h.facts, parts: h.parts });
  const mL = flowMat(c, h.col, h.id), L = [], P = [], f = 0.70 + h.k * 0.025, dy = (h.k - 1) * 0.12, side = h.k === 0 ? 1 : -1;
  const wingRun = sd => [onW(SB + 0.3, f, -0.3, sd), onW(11, f, -0.3, sd), onW(18, f + 0.01, -0.3, sd), onW(26, f + 0.02, -0.3, sd)];
  const hub = V(31.5, -2.4 + dy, 0.4 * side);
  const trunk = [hub, V(40, -2.55 + dy, 0.4 * side), V(50, -1.8 + dy, 0.3 * side), V(55.5, 0.2 + dy, 0.2 * side), V(57.8, 1.1 + dy, 0)];
  L.push(tube(trunk, RT)); L.push(tube([V(57.8, 1.1 + dy, 0), V(58.4, 2.4, 0.1 * side), fv(VT, 3 + h.k * 1.5, fRud(3 + h.k * 1.5) - 0.03, 0)], RT * 0.8));
  SIDES.forEach(s => L.push(tube([V(57.8, 1.1 + dy, 0), sideV(fv(HT, 2.5 + h.k * 1.5, 0.68, 0), s)], RT * 0.8)));
  L.push(tube([engP(2.9, -1.20, 0.2, side), engP(4.8, 1.5, 0.15, side), engP(7.2, 1.75, 0, side), onW(ZE, f, -0.3, side)].concat(wingRun(side).slice(1)), RT));
  L.push(tube([onW(ZE, f, -0.3, side), onW(5.5, f, -0.3, side), hub], RT));
  L.push(tube(wingRun(-side), RT * 0.8));
  if (h.k === 0) {
    SIDES.forEach(s => L.push(tube([hub, V(MG.x, -2.1, (MG.z - 1.2) * s)], RT * 0.8)));
    L.push(tube([hub, V(26, -2.8, 0), V(14, -2.9, 0.3), V(6.5, -2.5, 0.3), V(NG.xt, NG.top, 0.2)], RT * 0.8));
  } else L.push(tube([hub, V(30, -2.6, -1.0), V(12, -2.6, -1.9)], RT * 0.7));
  P.push(cyl(0.17, 0.17, 0.42, 'x', XE + 2.9, YE - 1.20, (ZE + 0.2) * side, 14), cyl(0.17, 0.17, 0.42, 'x', XE + 3.45, YE - 1.18, (ZE + 0.1) * side, 14));
  P.push(cyl(0.3, 0.3, 0.8, 'x', 30.5, -2.4, side * 1.4, 16), cyl(0.18, 0.18, 0.45, 'x', 29.4, -2.7, side * 1.0, 12));
  c.add(merge(L), mL, null, 'Hydraulikleitungen');
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumpen und Behälter');
});

/* ====================== ELEKTRIK ====================== */
c = comp({
  id: 'elektrik', name: 'Elektrische Anlage', short: 'Elektrik', cat: 'Systeme', ata: '24', color: 0x9b8cff, clip: true, vis: false, anchor: [9, -1.6, 1.6],
  text: 'Jedes Trent XWB treibt zwei Generatoren mit variabler Frequenz (VFG, je 100 kVA, 230 V Wechselstrom) direkt an, ohne Konstantdrehzahlgetriebe; dazu kommt der Generator der APU mit 150 kVA. Die höhere Spannung spart Kupfer. Im Notfall klappt rechts aus der Bauchverkleidung die Stauluftturbine (RAT) aus; sie treibt bei der A350 nur einen Generator an, denn die Ruder laufen dann über elektrische Rückfall-Stellzylinder. Batterien überbrücken die Umschaltzeit.',
  facts: [['Hauptgeneratoren', '4 VFG zu je 100 kVA, 230 V AC'], ['APU-Generator', '150 kVA'], ['Notstrom', 'RAT mit Generator, Batterien'], ['Gleichstrom', '28 V DC über Gleichrichter'], ['Elektronikraum', 'unter dem Cockpit']],
  parts: ['Generatoren (VFG)', 'APU-Generator', 'Stauluftturbine (RAT)', 'Elektronikraum', 'Hauptleitungen', 'Batterie']
});
(function () {
  const mL = flowMat(c, 0x9b8cff, 'elec'), L = [], P = [];
  SIDES.forEach(side => {
    P.push(cyl(0.26, 0.26, 0.5, 'x', XE + 3.1, YE - 1.1, (ZE - 0.40) * side, 16), cyl(0.26, 0.26, 0.5, 'x', XE + 3.7, YE - 1.1, (ZE - 0.45) * side, 16));
    L.push(tube([engP(3.1, -1.1, -0.40, side), engP(5.0, 1.45, -0.1, side), engP(7.4, 1.8, 0, side), onW(ZE, 0.12, -0.2, side), onW(4, 0.12, -0.2, side), V(24, -1.4, 1.0 * side), V(12, -1.0, 1.6 * side), V(7.6, -1.2, 1.2 * side)], RT * 0.8));
  });
  L.push(tube([V(62.0, 1.15, 0.3), V(57, 0.4, 1.2), V(45, -0.5, 2.2), V(25, -0.4, 2.4), V(10, -0.6, 2.0), V(7.6, -1.2, 1.2)], RT * 0.8));
  L.push(tube([V(7.6, -1.2, 0), V(7.2, -0.7, 0.5), V(4.4, -0.7, 0.8), V(2.6, -0.2, 0.7)], RT * 0.7));
  L.push(tube([V(39.5, -2.75, -2.2), V(36, -2.0, -1.6), V(24, -1.4, -1.0)], RT * 0.7));
  for (let i = 0; i < 6; i++) P.push(box(0.55, 1.3, 0.5, 6.4 + (i % 3) * 0.65, -1.4, i < 3 ? 0.65 : -0.65));
  P.push(box(0.5, 0.3, 0.4, 5.8, -1.95, 0), cyl(0.18, 0.18, 0.35, 'x', 61.9, 1.15, 0.45, 14));
  c.add(merge(L), mL, null, 'Hauptleitungen'); c.add(merge(P), c.m(0x4a4f5a, { metal: 0.5, rough: 0.5 }), null, 'Generatoren und Elektronikraum');
  /* Stauluftturbine rechts in der Bauchverkleidung (Airbus: Zugang 39,48 m hinter der Nase, 2,50 m rechts): liegt eingefahren nach vorn, klappt nach unten aus */
  const A0 = V(39.5, -2.75, -2.5), p = pivot(c.g, V(39.5, -2.75, -2.9), V(39.5, -2.75, -2.1), 1);
  const g = merge([rod(A0, V(39.5, -4.1, -2.5), 0.07, 10), cyl(0.16, 0.16, 0.36, 'x', 39.4, -4.2, -2.5, 14), sph(0.14, 39.17, -4.2, -2.5, 1.2, 1, 1)]);
  c.add(g, c.m(0x6b737b, { metal: 0.7, rough: 0.4 }), p.inner, 'Stauluftturbine (RAT)');
  const bl = new T.Group(); bl.position.set(39.17, -4.2, -2.5); p.inner.add(bl);
  c.add(merge([box(0.04, 1.0, 0.14, 0, 0, 0), box(0.04, 0.14, 1.0, 0, 0, 0)]), c.m(0x30353a, { rough: 0.5 }), bl, 'RAT-Propeller');
  RAT.g = p; RAT.blades = bl;
})();

/* ====================== ZAPFLUFT, KLIMA, APU ====================== */
c = comp({
  id: 'zapfluft', name: 'Zapfluft und Enteisung', short: 'Zapfluft', cat: 'Systeme', ata: '36', color: 0xf0663c, clip: true, vis: false, anchor: [30, -0.6, 8.5],
  text: 'Die A350 nutzt wie die meisten Verkehrsflugzeuge Zapfluft: Heisse, verdichtete Luft wird am Mittel- oder Hochdruckverdichter des Trent XWB entnommen, im Vorkühler am Pylon abgekühlt und über Leitungen in der Flügelvorderkante zur Rumpfmitte geführt. Dort speist sie die Klimaaggregate, die Druckbeaufschlagung der Hydraulikbehälter und die Flügelenteisung der Vorflügel. Am Boden liefert die APU die Luft.',
  facts: [['Quelle', 'MD-/HD-Verdichter Trent XWB, am Boden APU'], ['Vorkühler', 'im Pylon'], ['Verbraucher', 'Packs, Flügel- und Triebwerksenteisung'], ['Querverbindung', 'Crossbleed-Ventil in der Rumpfmitte']],
  parts: ['Zapfluftventile', 'Vorkühler', 'Leitungen in der Vorderkante', 'Querverbindung', 'Enteisungsleitung der Vorflügel']
});
(function () {
  const mL = flowMat(c, 0xf0663c, 'bleed'), mW = flowMat(c, 0xff8d6a, 'wai'), L = [], A = [], P = [];
  SIDES.forEach(side => {
    L.push(tube([engP(4.2, 0.9, 0, side), engP(6.0, 1.6, 0, side), engP(7.4, 1.85, 0, side), onW(ZE, 0.08, 0.1, side), onW(6, 0.08, 0.1, side), onW(SB, 0.1, 0, side), V(27.5, -2.2, 1.2 * side)], RT * 1.2));
    P.push(box(0.8, 0.45, 0.5, XE + 6.4, YE + 1.85, ZE * side));
    A.push(tube([onW(12.3, 0.06, 0.2, side), onW(29.0, 0.06, 0.2, side)], RT * 0.8));
  });
  L.push(tube([V(27.5, -2.2, 1.2), V(27.5, -2.2, -1.2)], RT * 1.2));
  L.push(tube([V(27.5, -2.2, 0), V(36, -2.5, 0.6), V(47, -2.2, 0.6), V(55, -0.3, 0.5), V(61.6, 1.0, 0.4)], RT));
  c.add(merge(L), mL, null, 'Zapfluftleitungen'); c.add(merge(A), mW, null, 'Flügelenteisung der Vorflügel'); c.add(merge(P), c.m(0x707880, { metal: 0.7, rough: 0.4 }), null, 'Vorkühler');
})();
c = comp({
  id: 'klima', name: 'Klimaanlage und Druck', short: 'Klima', cat: 'Systeme', ata: '21', color: 0x56c2f0, clip: true, vis: false, anchor: [27.5, -2.9, -2.4],
  text: 'Zwei Klimaaggregate (Packs) unter der Bauchverkleidung kühlen die Zapfluft in Luftkreisläufen mit Turbine und Wärmetauschern. In der Mischkammer wird sie mit gefilterter Kabinenluft gemischt und über Steigleitungen in die Deckenkanäle verteilt. Die A350 hält den Kabinendruck auf höchstens 6 000 ft Druckhöhe; zwei Ausflussventile regeln den Druck.',
  facts: [['Packs', '2 unter dem Mittelflügel'], ['Kabinendruckhöhe', 'höchstens 6 000 ft'], ['Luftmischung', 'rund 50 % Frischluft, HEPA-Filter'], ['Zonen', 'mehrere Temperaturzonen']],
  parts: ['Klimaaggregate', 'Mischkammer', 'Steigleitungen', 'Deckenkanäle', 'Ausflussventile']
});
(function () {
  const mL = flowMat(c, 0x56c2f0, 'pack'), L = [], P = [];
  SIDES.forEach(side => {
    P.push(rbox(3.0, 0.9, 1.3, 0.15, 27.6, -2.95, 1.6 * side));
    L.push(tube([V(27.6, -2.5, 1.6 * side), V(26.2, -1.5, 0.6 * side), V(25.6, -1.1, 0)], RT * 1.2));
    L.push(tube([V(25.6, -1.1, 0), V(25.4, -0.7, 2.6 * side), V(25.4, 1.9, 2.1 * side), V(25.4, 2.35, 1.2 * side), V(7, 2.35, 1.2 * side)], RT * 1.1));
    L.push(tube([V(25.4, 2.35, 1.2 * side), V(54.5, 2.35, 1.2 * side)], RT * 1.1));
  });
  P.push(box(1.0, 0.8, 1.2, 25.6, -1.2, 0));
  c.add(merge(L), mL, null, 'Luftverteilung'); c.add(merge(P), c.m(0x8aa1b0, { metal: 0.5, rough: 0.5 }), null, 'Packs und Mischkammer');
})();
c = comp({
  id: 'apu', name: 'Hilfstriebwerk (APU)', short: 'APU', cat: 'Systeme', ata: '49', color: 0xc77dff, clip: true, anchor: [62.5, 1.6, 1.0],
  text: 'Im Heckkonus sitzt eine kleine Gasturbine (Auxiliary Power Unit, Honeywell HGT1700). Am Boden liefert sie Strom und Zapfluft für Klima und Triebwerksstart, im Flug dient sie als Reserve, auch für ETOPS-Langstrecken über Wasser. Vor dem Start öffnet sich die Einlassklappe oben rechts am Konus; die Abgase verlassen das Flugzeug durch die runde Öffnung ganz hinten an der Heckspitze.',
  facts: [['Lage', 'Heckkonus, hinter dem Druckschott'], ['Typ', 'Honeywell HGT1700'], ['Generator', '150 kVA'], ['Abgas', 'runder Auslass an der Heckspitze'], ['ETOPS', 'Start im Flug möglich']],
  parts: ['Gasturbine', 'Generator', 'Einlassklappe', 'Abgasrohr', 'Brandschott']
});
const APU = {};
(function () {
  const m = c.m(0x8d949b, { metal: 0.8, rough: 0.35 });
  const yc = sec(LEN).yc;
  c.add(merge([cyl(0.40, 0.40, 1.3, 'x', 62.4, 1.12, 0, 20), cyl(0.24, 0.40, 0.45, 'x', 63.28, 1.14, 0, 18), tube([V(63.5, 1.15, 0), V(64.3, 1.22, 0), V(65.2, yc, 0)], 0.17, { rs: 12 })]), m, null, 'Gasturbine und Abgasrohr');
  c.add(box(0.05, 1.3, 1.1, 61.4, sec(61.4).yc, 0), c.m(0x9a7b60, { rough: 0.6 }), null, 'Brandschott');
  const xa = 61.8, xb = 62.8, tA = PI - 0.95, p = pivot(c.g, fv3(xb, tA, 0.01), fv3(xb, tA - 0.32, 0.01), 1);
  c.add(gridGeo(range(xa, xb, 6), range(tA - 0.32, tA, 6), (x, t) => fpt(x, t, 0.012)), c.m(NIGHT, paint()), p.inner, 'Einlassklappe');
  APU.flap = p;
})();

/* ====================== LICHT UND SENSOREN ====================== */
c = comp({
  id: 'licht', name: 'Aussenbeleuchtung', short: 'Licht', cat: 'Avionik und Licht', ata: '33', color: 0xffe066, anchor: [43, 2.6, 32],
  text: 'Positionslichter an den Flügelspitzen (links rot, rechts grün, hinten weiss) sitzen bei der A350 an der Hinterkante der hochgebogenen Spitzen. Dazu blitzen weisse Strobes, oben und unten am Rumpf rote Beacons, die anzeigen, dass Triebwerke laufen oder gleich starten. Lande- und Rollscheinwerfer sitzen in der Flügelwurzel und am Bugfahrwerk.',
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
    const tip = sideV(fv(W, TIP - 0.05, 0.3, 0), side);
    lamp(tip, side > 0 ? 0xff2a2a : 0x2aff5a, 'nav'); lamp(sideV(fv(W, TIP - 0.1, 0.75, 0), side), 0xffffff, 'strobe');
    lamp(sideV(fv(W, SB + 0.75, 0.012, 0), side).add(V(-0.03, 0, 0)), 0xfff3d0, 'land');
  });
  lamp(V(LEN - 0.4, FT(LEN - 0.4) + 0.05, 0), 0xffffff, 'strobe'); lamp(V(34, 3.09, 0), 0xff2020, 'beacon'); lamp(V(31, -3.66, 0), 0xff2020, 'beacon');
  lamp(V(NG.x + 0.3, FB(NG.x + 0.3) - 0.02, 0), 0xfff3d0, 'land');
})();
c = comp({
  id: 'sensoren', name: 'Luftdaten-Sensoren', short: 'Sensoren', cat: 'Avionik und Licht', ata: '34', color: 0x7ee0c2, anchor: [1.9, -0.8, 1.8],
  text: 'Am Bug messen Staurohre (Pitot) den Gesamtdruck, statische Druckabnehmer den Umgebungsdruck, Anstellwinkelgeber und Temperaturfühler den Luftzustand. Die Luftdatenrechner berechnen daraus Fahrt, Höhe, Mach und Anstellwinkel für Anzeigen und Fly-by-Wire.',
  facts: [['Staurohre', '3, beheizt'], ['Anstellwinkelgeber', '2'], ['Temperaturfühler', 'TAT-Sonde'], ['Rechner', 'Luftdaten- und Trägheitsreferenzsystem']],
  parts: ['Staurohre', 'Anstellwinkelgeber', 'Statische Druckabnehmer', 'TAT-Sonde']
});
(function () {
  const P = [], mS = c.m(0x9aa3ab, { metal: 0.9, rough: 0.25 });
  /* je Seite drei Sonden senkrecht untereinander unter der Vorderkante der Frontscheibe (Airbus-Renderings, Flugfoto F-WXWB):
     oben und unten Staurohr (kurzer Schaft, Rohr nach vorn), dazwischen Anstellwinkelgeber (Fahne nach hinten) */
  SIDES.forEach(side => {
    [-0.58, -1.24].forEach(y => { const t = tOf(1.85, y, side), a = fv3(1.85, t, 0), b = fv3(1.85, t, 0.13); P.push(rod(a, b, 0.022, 6), rod(b, b.clone().add(V(-0.17, 0, 0)), 0.014, 6)); });
    const t = tOf(1.85, -0.86, side), a = fv3(1.85, t, 0), b = fv3(1.85, t, 0.09); P.push(rod(a, b, 0.018, 6), box(0.13, 0.016, 0.05, b.x + 0.05, b.y, b.z));
  });
  c.add(merge(P), mS, null, 'Staurohre und Anstellwinkelgeber');
})();

/* ====================== STRUKTUR (Spanten) ====================== */
c = comp({
  id: 'struktur', name: 'Rumpfstruktur', short: 'Spanten', cat: 'Struktur', ata: '53-10', color: 0x8fa3b5, vis: false, clip: true, anchor: [46, 2.4, 2.6],
  text: 'CFK-Spanten im Abstand von rund 0,64 m geben dem Rumpf die Form, Stringer in Längsrichtung versteifen die Haut. Der Kabinenboden liegt auf Querträgern, darunter der Frachtboden. Vorn schliesst das Druckschott hinter dem Radom, hinten ein gewölbtes Druckschott vor dem Heckkonus den druckbelüfteten Bereich ab.',
  facts: [['Spantabstand', 'ca. 0,64 m'], ['Druckschotte', 'vorn eben, hinten gewölbt'], ['Druckdifferenz', 'ca. 0,6 bar']], parts: ['Spanten', 'Stringer', 'Bodenträger', 'Druckschotte']
});
(function () {
  const F = [];
  for (let x = 2.2; x < 64.8; x += 1.27) F.push(gridGeo([0, 1], TS.filter((_, i) => i % 2 === 0), (k, t) => fpt(x + k * 0.05, t, -0.05)));
  [-PI / 2 + 0.4, -0.2, 0.3, 0.9, PI / 2, PI - 0.9, PI - 0.3, PI + 0.2].forEach(t => F.push(gridGeo(stepsBy(2.2, 60, 1.0), [0, 1], (x, k) => fpt(x, t + k * 0.02, -0.04))));
  F.push(lathe(range(0, 1, 10).map(u => [1.74 * Math.sin(u * PI / 2) + 0.01, 57.0 + 0.7 * Math.cos(u * PI / 2)]), 32, 'x').scale(1, 1.02, 1).translate(0, sec(57).yc, 0));
  c.add(merge(F), c.m(0x8fa3b5, { metal: 0.5, rough: 0.45 }));
})();
