/* ====================== ANBAUGERÄTE UND SYSTEME ====================== */
const H_AGB = 7.8;   // Uhrposition der Hilfsgeräte-Antriebsgruppe ("8 Uhr")
/* Versorgungsstreben im Fan-Rahmen (6 Uhr und Radialwelle), dicke Strebe für die Radialwelle im Fan Hub */
(function () {
  const o = byId.ogv, h = byId.fanhub;
  ringAt(o.stat, bladeGeo({ s: 0.89, nu: 8, nv: 6, chord: 0.26, stag: 0, camber: 0, thick: 0.34, rh: fByI, rt: fByO, embed: 0.006, gap: -0.006, sweep: v => 0.03 * v }), o.mats[0], [6, H_AGB]);
  ringAt(h.stat, bladeGeo({ s: 0.93, nu: 8, nv: 5, chord: 0.2, stag: 0, camber: 0, thick: 0.32, rh: fHubF, rt: fTipF, embed: 0.004, gap: -0.004 }), h.mats[0], [H_AGB]);
})();

c = comp({
  id: 'agb', name: 'Hilfsgeräteträger mit Antrieb', cat: 'Anbaugeräte und Systeme', ata: '72-60', color: 0x7f8b97, ex: [-0.5, -1.0, 1.4], anchor: [0.62, 1.2, 8], lift: 30, label: false,
  text: 'Vorn an der Hochdruckwelle sitzt ein Kegelradgetriebe (Inlet Gearbox). Von dort führt die Radialwelle durch eine Strebe des Fan-Rahmens nach aussen zum Umlenkgetriebe (Transfer Gearbox) und weiter in den Hilfsgeräteträger (Accessory Gearbox) auf 8-Uhr-Position. Dort werden Generator, Hydraulikpumpe, Kraftstoffpumpe, Schmierstoffeinheit und der Wechselstromgenerator der Regelrechner angetrieben. Beim Anlassen läuft der Kraftfluss umgekehrt: Der Luftstarter dreht über dieselbe Wellenkette den Hochdruckläufer hoch.',
  facts: [['Lage', 'Fan-Rahmen, 8 Uhr (linke Seite)'], ['Vorderseite', 'Luftstarter, Generator (IDG), Hydraulikpumpe, Handkurbelanschluss'], ['Rückseite', 'Kraftstoffpumpe, Schmierstoffeinheit, PMA'], ['N2-Geber', 'am Verbindungsrohr TGB zu AGB'], ['Antrieb', 'Hochdruckwelle (N2)']],
  parts: ['Inlet Gearbox (IGB)', 'Radialwelle (RDS)', 'Transfer Gearbox (TGB)', 'Accessory Gearbox (AGB)', 'Generator (IDG)', 'Hydraulikpumpe', 'PMA']
});
(function () {
  const mG = c.ms(c.color, { metal: 0.6, rough: 0.5 }), mSh = c.ms(0xd3dadf, { metal: 0.9, rough: 0.25 });
  c.add(revolve([[0.71, 1.07], [0.83, 1.07], [0.84, 1.08], [0.84, 1.19], [0.83, 1.2], [0.71, 1.2], [0.70, 1.19], [0.70, 1.08]], { a0: 6.85 * H2R, a1: 9.1 * H2R, seg: 14 }), mG);
  c.add(merge([boxAt(0.14, 0.14, 0.16, 0.93, 1.108, H_AGB), cylAt(0.032, 0.06, 0.865, 1.135, H_AGB), cylAt(0.045, 0.02, 0.93, 1.032, H_AGB, { ax: 'r' })]), mG);
  c.add(pipeGeo([P3(0.972, 0.125, H_AGB), P3(0.93, 1.045, H_AGB)], 0.012, { seg: 2 }), mSh);
  c.add(cylAt(0.02, 0.03, 0.972, 0.118, H_AGB, { ax: 'r', r2: 0.012, seg: 12 }), mSh);
  const g2 = c.spin(2); g2.add(new T.Mesh(revolve([[0.955, 0.082], [0.985, 0.082], [0.985, 0.098], [0.955, 0.107]], { seg: 48 }), c.mr(0xd9b040, { metal: 0.9, rough: 0.3 })));
  /* Generator (IDG), Hydraulikpumpe, PMA und Handkurbelanschluss */
  c.add(latheAt([[-0.25, 0.035], [-0.245, 0.07], [-0.225, 0.088], [-0.09, 0.088], [-0.085, 0.094], [-0.07, 0.094], [-0.065, 0.08], [-0.03, 0.08], [-0.026, 0.098], [-0.008, 0.098], [-0.004, 0.07], [0, 0.07]], 0.70, 1.15, 8.0), c.ms(0x5d7fa8, { metal: 0.6, rough: 0.4 }));
  c.add(latheAt([[-0.19, 0.02], [-0.185, 0.036], [-0.16, 0.04], [-0.13, 0.04], [-0.125, 0.052], [-0.03, 0.052], [-0.026, 0.066], [-0.008, 0.066], [-0.004, 0.045], [0, 0.045]], 0.70, 1.14, 8.9), c.ms(0xb7a98a, { metal: 0.7, rough: 0.4 }));
  c.add(merge([latheAt([[0, 0.03], [0.004, 0.048], [0.016, 0.048], [0.02, 0.04], [0.06, 0.04], [0.066, 0.03], [0.07, 0.012]], 0.84, 1.135, 9.0),
  latheAt([[-0.03, 0.012], [-0.028, 0.02], [0, 0.02]], 0.70, 1.135, 7.5, { seg: 12 })]), c.ms(0x6f7c88, { metal: 0.7, rough: 0.4 }));
})();

c = comp({
  id: 'start', name: 'Anlasssystem', cat: 'Anbaugeräte und Systeme', ata: '80', color: 0xf08a3c, ex: [-0.5, -1.0, 1.4], anchor: [0.59, 1.2, 7], lift: 30, label: false,
  text: 'Druckluft aus dem Hilfstriebwerk, vom anderen Triebwerk oder von einem Bodengerät strömt durch die Leitung an der linken Seite zum Starterventil und weiter in den Luftstarter. Dessen Turbine dreht über Hilfsgeräteträger und Radialwelle den Hochdruckläufer hoch. Im automatischen Start zündet die Regelung bei 15 % N2 und gibt bei 20 % N2 Kraftstoff frei. Bei 55 % N2 schaltet die Zündung ab, bei 60 % N2 schliesst das Starterventil.',
  facts: [['Luftstarter (ATS)', 'Vorderseite AGB, 7 Uhr'], ['Starterventil (SAV)', 'Klappenventil, elektrisch gesteuert, pneumatisch betätigt'], ['Zündung ein', '15 % N2'], ['Kraftstoff ein', '20 % N2'], ['Zündung aus', '55 % N2'], ['Starterventil zu', '60 % N2'], ['Trockenlauf', 'begrenzt auf 30 % N2']],
  parts: ['Luftstarter', 'Starterventil', 'Starterluftleitung']
});
(function () {
  const mD = c.mp(c.color, { metal: 0.7, rough: 0.35 });
  c.add(latheAt([[-0.235, 0.045], [-0.23, 0.06], [-0.19, 0.068], [-0.16, 0.068], [-0.15, 0.078], [-0.06, 0.078], [-0.05, 0.062], [-0.03, 0.062], [-0.026, 0.085], [-0.008, 0.085], [-0.004, 0.06], [0, 0.06]], 0.70, 1.14, 7.0), c.ms(0xc9742e, { metal: 0.7, rough: 0.4 }));
  const path = [[0.95, 1.19, 11.75], [0.55, 1.17, 11.6], [0.33, 1.16, 11.3]].concat(arc(0.27, 1.16, 11, 7.6, 9), [[0.33, 1.15, 7.25], [0.42, 1.14, 7.05], [0.465, 1.14, 7.0]]);
  c.add(pipeGeo(path, 0.036, { rs: 10 }), mD);
  c.add(valveOn(path, 0.53, 0.036, { dir: 'aft' }), c.ms(0x9a5a26, { metal: 0.7, rough: 0.4 }));
})();

c = comp({
  id: 'eec', name: 'Regelrechner (FADEC)', cat: 'Anbaugeräte und Systeme', ata: '73-20', color: 0x45525f, ex: [-0.6, 0.9, -1.4], anchor: [0.52, 1.13, 1.5], lift: 34, label: false,
  text: 'Die volldigitale Triebwerksregelung besteht aus zwei getrennten Rechnern, EEC A und EEC B, die sich gegenseitig überwachen. Sie steuern Kraftstoffmenge, Verstellleitschaufeln, Abblaseventile, Spaltregelung, Start und Schubumkehr. Das Druckmessgerät (PSS) liefert ihnen die Drücke, am PSS steckt auch der Kodierstecker mit der Schubstufe des Triebwerks. Im Betrieb versorgt ein eigener Generator am Hilfsgeräteträger die Rechner, sobald N2 über 8 % liegt.',
  facts: [['EEC A und B', 'rechtes Fan-Gehäuse, 1 und 2 Uhr'], ['Druckmessgerät (PSS)', '4 Uhr'], ['Stromversorgung', 'PMA ab 8 % N2, darunter 28 V Bordnetz'], ['Schubstufe', 'Kodierstecker (Data Entry Plug)'], ['Schnittstelle zum Flugzeug', 'Engine Interface Unit im Avionikraum']],
  parts: ['EEC A', 'EEC B', 'Druckmessgerät (PSS)']
});
(function () {
  const mB = c.ms(c.color, { metal: 0.5, rough: 0.5 }), mC = c.ms(0x6fbf73, { metal: 0.4, rough: 0.5 });
  const b = [], k = [];
  [1, 2].forEach(h => {
    b.push(boxAt(0.30, 0.07, 0.24, 0.52, 1.087, h));
    for (let i = -3; i <= 3; i++) b.push(boxAt(0.26, 0.012, 0.012, 0.52, 1.128, h + i * 0.03));          // Kühlrippen
    for (let i = -1; i <= 1; i++) k.push(cylAt(0.018, 0.03, 0.355, 1.087, h + i * 0.065));
  });
  b.push(boxAt(0.18, 0.06, 0.16, 0.55, 1.08, 4)); k.push(cylAt(0.014, 0.03, 0.445, 1.08, 4));
  c.add(merge(b), mB); c.add(merge(k), mC);
  c.add(merge([pipeGeo(arc(0.70, 1.045, 0.85, 4.0, 10), 0.008, { rs: 6 }), pipeGeo([[0.34, 1.087, 1.0], [0.31, 1.07, 1.3], [0.31, 1.07, 1.7], [0.34, 1.087, 2.0]], 0.007, { rs: 6 })]), c.mp(0x2a323a, { metal: 0.2, rough: 0.7 }));
})();

c = comp({
  id: 'oil', name: 'Ölsystem', cat: 'Anbaugeräte und Systeme', ata: '79', color: 0xe3b53a, ex: [-0.6, -0.9, -1.4], anchor: [0.52, 1.2, 3], lift: 30, label: false,
  text: 'Der Öltank sitzt rechts am Fan-Gehäuse. Die Schmierstoffeinheit am Hilfsgeräteträger enthält die Druckpumpe und die Rückförderpumpen. Sie drückt Öl zu den Lagern in den drei Lagerkammern und zu den Getrieben und saugt es wieder ab. Das heisse Rücklauföl gibt seine Wärme im Wärmetauscher an den Kraftstoff ab und wärmt ihn vor, weitere Kühler liegen im Nebenstromkanal. Die Regelrechner überwachen Öldruck, Öltemperatur und Filterverschmutzung.',
  facts: [['Öltank', 'rechtes Fan-Gehäuse, 3 Uhr'], ['Schmierstoffeinheit', 'Rückseite AGB'], ['Öltemperatur', 'max. 140 °C, kurzzeitig 155 °C'], ['Öldruck im Leerlauf', 'min. 1,2 bar Differenzdruck'], ['Lagerkammern', 'A (vorn), B (TCF), C (TRF)']],
  parts: ['Öltank', 'Schmierstoffeinheit', 'Kraftstoff-Öl-Wärmetauscher', 'Ölleitungen']
});
(function () {
  const mT = c.ms(c.color, { metal: 0.6, rough: 0.38 }), mP = c.mp(0xd9a92e, { metal: 0.6, rough: 0.4 });
  c.add(revolve([[0.38, 1.06], [0.66, 1.06], [0.68, 1.08], [0.68, 1.165], [0.66, 1.185], [0.38, 1.185], [0.36, 1.165], [0.36, 1.08]], { a0: 2.62 * H2R, a1: 3.38 * H2R, seg: 8 }), mT);
  c.add(merge([
    latheAt([[0, 0.022], [0.012, 0.022], [0.014, 0.03], [0.03, 0.03], [0.032, 0.012]], 0.47, 1.183, 3, { ax: 'r', seg: 14 }),
    latheAt([[0, 0.045], [0.004, 0.064], [0.02, 0.064], [0.024, 0.055], [0.13, 0.055], [0.135, 0.06], [0.155, 0.06], [0.16, 0.04], [0.165, 0.02]], 0.84, 1.135, 7.17),
    latheAt([[-0.1, 0.02], [-0.095, 0.045], [-0.085, 0.055], [-0.06, 0.055], [-0.058, 0.06], [-0.05, 0.06], [-0.048, 0.055], [0.048, 0.055], [0.05, 0.06], [0.058, 0.06], [0.06, 0.055], [0.085, 0.055], [0.095, 0.045], [0.1, 0.02]], 0.90, 1.125, 6.3)
  ]), c.ms(0xb48a2a, { metal: 0.7, rough: 0.4 }));
  const P = [];
  P.push(pipeGeo([[0.60, 1.07, 3.42], [0.66, 1.072, 3.55]].concat(arc(0.69, 1.075, 3.75, 6.5, 8), [[0.76, 1.085, 6.68], [0.87, 1.10, 6.75], [0.92, 1.12, 6.95]]), 0.013));   // Tank -> Schmierstoffeinheit
  P.push(pipeGeo([[0.99, 1.12, 7.0], [1.0, 1.115, 6.6], [0.99, 1.12, 6.38]], 0.012));                                                                                        // -> Wärmetauscher
  P.push(pipeGeo([[0.80, 1.11, 6.25], [0.745, 1.09, 5.9]].concat(arc(0.725, 1.092, 5.6, 3.7, 6), [[0.67, 1.10, 3.45]]), 0.012));                                            // Rücklauf zum Tank
  P.push(pipeGeo([[0.93, 1.075, 7.05], [0.90, 1.06, 6.5], [0.865, 1.0, 6.0], [0.85, 0.80, 6.0], [0.845, 0.62, 6.0], [0.85, 0.50, 6.0], [0.86, 0.40, 6.0]], 0.009));       // Kammer A
  P.push(pipeGeo([[0.97, 1.085, 6.9], [1.0, 1.05, 6.3], [1.005, 0.98, 6.0], [0.99, 0.80, 6.0], [0.985, 0.64, 6.0], [1.02, 0.56, 6.05], [1.15, 0.47, 6.15], [1.40, 0.37, 6.2], [1.80, 0.41, 6.2], [2.10, 0.385, 6.2], [2.30, 0.385, 6.2], [2.35, 0.35, 6.2]], 0.008));   // Kammer B
  P.push(pipeGeo([[2.26, 0.386, 6.2], [2.55, 0.50, 6.2], [2.85, 0.60, 6.2], [3.04, 0.625, 6.2], [3.108, 0.59, 6.2]], 0.008));                                              // Kammer C
  c.add(merge(P), mP);
})();

c = comp({
  id: 'fuel', name: 'Kraftstoffsystem', cat: 'Anbaugeräte und Systeme', ata: '73', color: 0xd13a3a, ex: [0.3, -1.1, 1.3], anchor: [0.93, 1.25, 8.6], lift: 30, label: false,
  text: 'Die Kraftstoffpumpe am Hilfsgeräteträger besteht aus einer Vorförderstufe und einer Zahnradpumpe. Der Kraftstoff kühlt unterwegs das Öl, wird gefiltert und in der Zumesseinheit (FMU) dosiert. Der Durchflussmesser am Kern erfasst die Menge. Das Verteilventil am Hochdruckverdichter (Split Control Unit) teilt den Kraftstoff auf drei Ringleitungen auf, die die 19 Düsen der Brennkammer speisen. Unter Druck stehender Kraftstoff dient ausserdem als Stellflüssigkeit für Leitschaufeln, Abblaseklappen und Kühlluftventile.',
  facts: [['Pumpe', 'Rückseite AGB, links im Fan-Raum'], ['Zumesseinheit (FMU)', 'Zumessventil und Hochdruck-Absperrventil'], ['Verteilventil (SCU/SVA)', 'HPC-Gehäuse, 7 Uhr'], ['Durchflussmesser', 'Kern, 5 Uhr'], ['Ringleitungen', '3'], ['Düsen', '19'], ['Leerlauf', 'ca. 227 kg/h']],
  parts: ['Kraftstoffpumpe', 'Filter', 'Zumesseinheit (FMU)', 'Durchflussmesser', 'Verteilventil (SCU/SVA)', 'Ringleitungen']
});
(function () {
  const mU = c.ms(0xb5332f, { metal: 0.6, rough: 0.42 }), mP = c.mp(c.color, { metal: 0.6, rough: 0.38 });
  c.add(merge([
    latheAt([[0, 0.05], [0.004, 0.07], [0.02, 0.07], [0.024, 0.058], [0.10, 0.058], [0.105, 0.066], [0.16, 0.066], [0.17, 0.05], [0.175, 0.03]], 0.84, 1.135, 8.58),
    boxAt(0.12, 0.065, 0.12, 0.93, 1.228, 8.58),
    latheAt([[0, 0.03], [0.004, 0.036], [0.10, 0.036], [0.11, 0.03], [0.125, 0.03], [0.13, 0.012]], 0.86, 1.125, 8.22),
    latheAt([[-0.055, 0.014], [-0.05, 0.03], [-0.03, 0.03], [-0.028, 0.024], [0.028, 0.024], [0.03, 0.03], [0.05, 0.03], [0.055, 0.014]], 1.45, 0.33, 5.0),
    boxAt(0.16, 0.08, 0.14, 1.64, 0.305, 7.0), cylAt(0.02, 0.03, 1.64, 0.36, 7.0, { ax: 'r', seg: 10 })
  ]), mU);
  const P = [];
  P.push(pipeGeo([[1.0, 1.21, 11.8]].concat(arc(0.975, 1.14, 11.6, 9.2, 6), [[0.95, 1.14, 8.9], [0.93, 1.16, 8.7]]), 0.017));                         // vom Pylon zur Pumpe
  P.push(pipeGeo([[0.985, 1.225, 8.5]].concat(arc(1.0, 1.215, 8.3, 6.3, 6), [[0.99, 1.12, 6.1], [0.975, 1.0, 6.0], [0.965, 0.80, 6.0], [0.965, 0.64, 6.0], [1.05, 0.57, 6.0], [1.30, 0.42, 5.6], [1.395, 0.34, 5.1]]), 0.013));   // dosierter Kraftstoff zum Kern
  P.push(pipeGeo([[1.505, 0.33, 5.0], [1.56, 0.335, 5.4], [1.60, 0.335, 6.2], [1.62, 0.32, 6.75]], 0.013));
  P.push(pipeGeo([[1.72, 0.32, 7.1], [1.755, 0.37, 7.15], [1.778, 0.395, 7.2]], 0.009));
  P.push(torusAt(0.392, 0.007, 1.762, { seg: 72, rs: 6 }), torusAt(0.40, 0.007, 1.778, { seg: 72, rs: 6 }), torusAt(0.392, 0.007, 1.794, { seg: 72, rs: 6 }));
  c.add(merge(P), mP);
  ring(c.stat, pipeGeo([P3(1.778, 0.394, 0), P3(1.812, 0.398, 0), P3(1.838, 0.366, 0)], 0.0048, { seg: 6, rs: 5 }), mP, 19);
})();

c = comp({
  id: 'ign', name: 'Zündanlage', cat: 'Anbaugeräte und Systeme', ata: '74', color: 0xa173e0, ex: [0.9, -1.0, 0.6], anchor: [1.93, 0.42, 7], lift: 30, label: false,
  text: 'Zwei voneinander unabhängige Zündkreise: Jeder besteht aus einem Zündgerät unten am Hochdruckverdichter, einem abgeschirmten Zündkabel und einer Zündkerze in der Brennkammer. Kreis A hängt an der Notstromschiene, Kreis B an der normalen Bordnetzschiene. Am Boden startet die Regelung abwechselnd mit einem der beiden Kreise. Erkennt sie ein Flammenabreissen, schaltet sie beide von selbst ein.',
  facts: [['Zündkerzen', '2, Brennkammer 5 und 7 Uhr'], ['Zündgeräte', '2, HPC-Gehäuse 6 Uhr'], ['Versorgung', '115 V Wechselstrom'], ['Zündung beim Start', '15 % bis 55 % N2']],
  parts: ['Zündgeräte', 'Zündkabel', 'Zündkerzen']
});
(function () {
  const mU = c.ms(0x7e55bd, { metal: 0.6, rough: 0.42 }), mP = c.mp(c.color, { metal: 0.5, rough: 0.4 });
  c.add(merge([boxAt(0.13, 0.06, 0.09, 1.33, 0.31, 5.75), boxAt(0.13, 0.06, 0.09, 1.33, 0.31, 6.25),
  latheAt([[-0.065, 0.006], [-0.06, 0.011], [0.02, 0.011], [0.022, 0.02], [0.05, 0.02], [0.052, 0.012], [0.065, 0.012]], 1.93, 0.345, 5, { ax: 'r', seg: 10 }),
  latheAt([[-0.065, 0.006], [-0.06, 0.011], [0.02, 0.011], [0.022, 0.02], [0.05, 0.02], [0.052, 0.012], [0.065, 0.012]], 1.93, 0.345, 7, { ax: 'r', seg: 10 })]), mU);
  c.add(merge([pipeGeo([[1.39, 0.33, 5.7], [1.5, 0.37, 5.5], [1.75, 0.415, 5.15], [1.93, 0.41, 5.0]], 0.007, { rs: 6 }),
  pipeGeo([[1.39, 0.33, 6.3], [1.5, 0.37, 6.5], [1.75, 0.415, 6.85], [1.93, 0.41, 7.0]], 0.007, { rs: 6 })]), mP);
})();

c = comp({
  id: 'bleed', name: 'Zapfluft und Verdichterregelung', cat: 'Anbaugeräte und Systeme', ata: '36 / 75 / 30', color: 0x9cc4e4, ex: [0.5, 1.1, -1.2], anchor: [1.55, 0.5, 0.6], lift: 40, label: false,
  text: 'Aus dem Hochdruckverdichter wird Luft für mehrere Aufgaben entnommen. Die Zapfluft für Klimaanlage, Druckkabine und Flügelenteisung kommt im Normalfall aus der 4. Stufe, bei niedriger Leistung aus der 10. Stufe, und strömt durch den Pylon zum Vorkühler. Das Transientenventil (TBV) bläst Luft der 10. Stufe in den Abgasstrom ab und entlastet so den Verdichter beim Beschleunigen und Verzögern. Das Startabblase- und Booster-Enteisungsventil (SB/BAIV) nutzt Luft der 7. Stufe: Sie entlastet den Verdichter beim Start und heizt den Strömungsteiler. Eine weitere Leitung führt heisse Luft durch den Fan-Raum auf 4-Uhr-Position zur Einlauflippe.',
  facts: [['Kabinenzapfluft', '4. Stufe (normal), 10. Stufe (niedrige Leistung)'], ['Transientenventil (TBV)', '10. Stufe'], ['SB/BAIV', '7. Stufe'], ['Einlaufenteisung', '2 Regelventile, Leitung auf 4 Uhr'], ['Kühlung TCF', '4. Stufe'], ['Kühlung HPT', '7. und 10. Stufe']],
  parts: ['Zapfluftleitungen zum Pylon', 'Transientenventil (TBV)', 'SB/BAI-Ventil', 'Leitung zur Einlaufenteisung']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.8, rough: 0.3 }), mV = c.ms(0x6f9fc4, { metal: 0.7, rough: 0.4 });
  const pIP = [[1.452, 0.262, 1.0], [1.47, 0.36, 0.9], [1.50, 0.44, 0.75], [1.56, 0.55, 0.5], [1.66, 0.635, 0.25], [1.72, 0.662, 0.15]];
  const pHP = [[1.775, 0.262, 1.6], [1.74, 0.37, 1.4], [1.68, 0.48, 1.0], [1.60, 0.58, 0.5]];
  const pTBV = [[1.775, 0.262, 2.6], [1.86, 0.42, 2.6], [2.10, 0.47, 2.6], [2.36, 0.50, 2.6], [2.49, 0.475, 2.6]];
  const pSB = [[1.636, 0.245, 2.2], [1.55, 0.36, 2.2], [1.30, 0.44, 2.3], [1.08, 0.52, 2.3], [0.95, 0.50, 2.3], [0.75, 0.49, 2.3], [0.55, 0.482, 2.3], [0.47, 0.474, 2.3]];
  const pNAI = [[1.636, 0.245, 4.4], [1.60, 0.38, 4.6], [1.45, 0.50, 5.2], [1.25, 0.565, 5.7], [1.06, 0.57, 5.95], [0.95, 0.56, 6.0], [0.905, 0.66, 6.0], [0.915, 0.85, 6.0], [0.925, 1.0, 6.0], [0.93, 1.08, 5.95], [0.92, 1.14, 5.7]]
    .concat(arc(0.88, 1.17, 5.4, 4.5, 3), [[0.80, 1.195, 4.15], [0.70, 1.2, 4.0], [0.5, 1.2, 4.0], [0.2, 1.2, 4.0], [0.0, 1.2, 4.0], [-0.125, 1.192, 4.0]]);
  const pNAIf = [[-0.125, 1.192, 4.0], [-0.25, 1.182, 4.0], [-0.4, 1.165, 4.0], [-0.55, 1.135, 4.0], [-0.66, 1.10, 4.0], [-0.722, 1.07, 4.0]];
  c.add(merge([pipeGeo(pIP, 0.034, { rs: 10 }), pipeGeo(pHP, 0.028, { rs: 10 }), pipeGeo(pTBV, 0.026, { rs: 10 }), pipeGeo(pSB, 0.016), pipeGeo(pNAI, 0.027, { rs: 10 })]), mP);
  c.dep = [{ o: c.add(pipeGeo(pNAIf, 0.027, { rs: 10 }), mP), host: 'inlet' }];          // Stück im Einlauf, nur mit dem Einlauf sichtbar
  c.add(merge([valveOn(pIP, { s: 1.50 }, 0.034, { dir: 'aft' }), valveOn(pHP, { s: 1.735 }, 0.028, { dir: 'aft' }), valveOn(pTBV, { s: 1.98 }, 0.026, { dir: 'tan' }), valveOn(pSB, { s: 1.42 }, 0.016, { dir: 'out' }),
  valveOn(pNAI, { s: 0.62 }, 0.027, { dir: 'tan' }), valveOn(pNAI, { s: 0.32 }, 0.027, { dir: 'tan' })]), mV);
})();

c = comp({
  id: 'acc', name: 'Spaltregelung und Turbinenkühlung', cat: 'Anbaugeräte und Systeme', ata: '75-20', color: 0x7ed0b8, ex: [1.9, -1.0, 0.9], anchor: [2.76, 0.54, 8.5], lift: 30, label: false,
  text: 'Turbinengehäuse dehnen sich bei Hitze aus, der Spalt über den Schaufelspitzen wird grösser und Wirkungsgrad geht verloren. Die aktive Spaltregelung bläst deshalb kühle Fan-Luft von aussen auf die Gehäuse von Hochdruck- und Niederdruckturbine (HPTACC, LPTACC), sodass sie sich im Reiseflug eng um die Laufräder legen. Zwei gleiche Klappenventile dosieren die Luft. Zusätzlich regeln zwei Ventile die Kühlluft für die Schaufeln der ersten Hochdruckturbinenstufe (Modulated Turbine Cooling).',
  facts: [['HPTACC', 'Fan-Luft auf das HPT-Gehäuse'], ['LPTACC', 'Fan-Luft über Ringrohre auf das LPT-Gehäuse'], ['Ventile', '2 gleiche Klappenventile, mit Kraftstoffdruck betätigt'], ['MTC', '2 Ventile, Luft der 10. Stufe für die HPT-Schaufeln']],
  parts: ['HPTACC-Ventil und Verteiler', 'LPTACC-Ventil und Ringrohre', 'MTC-Ventile']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.75, rough: 0.32 }), mV = c.ms(0x4fa58c, { metal: 0.7, rough: 0.4 });
  const pH = [[1.55, 0.652, 3.5], [1.75, 0.52, 3.5], [1.95, 0.42, 3.5], [2.08, 0.345, 3.5], [2.13, 0.32, 3.5]];
  const pL = [[1.90, 0.675, 8.5], [2.10, 0.58, 8.5], [2.35, 0.52, 8.5], [2.52, 0.485, 8.5], [2.75, 0.545, 8.5], [3.0, 0.618, 8.5]];
  const P = [pipeGeo(pH, 0.028, { rs: 10 }), pipeGeo(pL, 0.026, { rs: 10 })];
  LPT.V.forEach(s => P.push(torusAt(fTipT(s) + 0.0295, 0.008, s, { seg: 72, rs: 6 })));
  c.add(merge(P), mP);
  c.add(revolve([[2.10, 0.298], [2.222, 0.306], [2.222, 0.318], [2.10, 0.31]], {}), mP);
  c.add(merge([valveOn(pH, { s: 1.74 }, 0.028, { dir: 'tan' }), valveOn(pL, { s: 2.12 }, 0.026, { dir: 'tan' }),
  latheAt([[-0.035, 0.012], [-0.03, 0.022], [0.03, 0.022], [0.035, 0.012]], 2.02, 0.385, 3.2, { ax: 'r', seg: 12 }), latheAt([[-0.035, 0.012], [-0.03, 0.022], [0.03, 0.022], [0.035, 0.012]], 2.02, 0.385, 9.2, { ax: 'r', seg: 12 })]), mV);
})();

c = comp({
  id: 'sens', name: 'Sensoren', cat: 'Anbaugeräte und Systeme', ata: '77 / 73-21', color: 0xff4fa3, ex: [0, 0, 0], anchor: [2.455, 0.47, 0.75], lift: 34, label: false,
  text: 'Die Regelrechner brauchen Drehzahlen, Temperaturen und Drücke entlang des ganzen Triebwerks, die meisten davon doppelt gemessen. Im Cockpit erscheinen N1, Abgastemperatur (EGT), N2 und Kraftstoffdurchfluss. Die EGT wird nicht am Brennkammeraustritt gemessen, wo es zu heiss wäre, sondern mit acht Fühlern am Eintritt der Niederdruckturbine (Station 48). Zwei Schwingungsaufnehmer überwachen die Unwucht der Läufer.',
  facts: [['T12', 'Einlauf, 1 Uhr'], ['T25', 'Fan Hub, 3 Uhr (Eintritt HPC)'], ['T3', 'Austritt HPC, 8 Uhr'], ['T48 (EGT)', '8 Fühler am Eintritt der Niederdruckturbine'], ['EGT-Grenze beim Start', '1 060 °C'], ['N1-Geber', 'in einer Strebe des Fan-Rahmens'], ['N2-Geber', 'am Verbindungsrohr TGB zu AGB'], ['Schwingung', 'Lager Nr. 1 und TCF']],
  parts: ['T12', 'T25', 'T3', 'EGT-Fühler (T48)', 'N1-Geber', 'N2-Geber', 'Schwingungsaufnehmer']
});
(function () {
  const mS = c.ms(c.color, { metal: 0.4, rough: 0.4, glow: 0x5a0f33, gi: 1 });
  const t12 = c.add(merge([boxAt(0.05, 0.065, 0.012, -0.30, fByO(-0.30) - 0.03, 1), boxAt(0.05, 0.03, 0.04, -0.30, fByO(-0.30) + 0.02, 1)]), mS);          // T12 (gehört zum Einlauf)
  c.dep = [{ o: t12, host: 'inlet' }];
  const L = [];
  L.push(cylAt(0.007, 0.13, 0.99, 0.29, 3, { ax: 'r', seg: 8 }), boxAt(0.035, 0.03, 0.035, 0.99, 0.365, 3));                        // T25
  L.push(cylAt(0.007, 0.12, 1.815, 0.275, 8, { ax: 'r', seg: 8 }), boxAt(0.035, 0.03, 0.035, 1.815, 0.345, 8));                     // T3
  L.push(cylAt(0.006, 0.44, 0.915, 0.345, 4.2, { ax: 'r', seg: 8 }), boxAt(0.035, 0.03, 0.035, 0.915, 0.565, 4.2));                 // N1
  L.push(cylAt(0.012, 0.05, 0.865, 1.19, H_AGB, { ax: 'r', seg: 8 }));                                                              // N2
  L.push(boxAt(0.035, 0.022, 0.035, 0.47, 0.172, 1), boxAt(0.04, 0.025, 0.04, 2.36, 0.385, 1));                                     // Schwingung
  L.push(cylAt(0.012, 0.03, 1.87, 0.36, 2, { ax: 'r', seg: 8 }));                                                                   // PS3
  c.add(merge(L), mS);
  const eg = merge([cylAt(0.0055, 0.11, 2.455, fTipT(2.455) - 0.02, 0, { ax: 'r', seg: 6 }), boxAt(0.03, 0.028, 0.03, 2.455, fTipT(2.455) + 0.045, 0)]);
  ringAt(c.stat, eg, mS, [0.75, 2.25, 3.75, 5.25, 6.75, 8.25, 9.75, 11.25]);
  c.add(torusAt(fTipT(2.455) + 0.06, 0.005, 2.44, { seg: 72, rs: 5 }), c.mp(0xc93a7f, { metal: 0.3, rough: 0.5 }));
})();

c = comp({
  id: 'fire', name: 'Brandmeldung', cat: 'Anbaugeräte und Systeme', ata: '26', color: 0xff8c5a, ex: [0.9, -1.0, -0.6], anchor: [2.0, 0.44, 4], lift: 30, label: false,
  text: 'Zwei parallele Fühlerschleifen (A und B) überwachen die Brandzonen des Triebwerks: den Fan-Raum mit dem Hilfsgeräteträger, die Kernzone und den Pylonbereich. Die dünnen, gasgefüllten Fühlerrohre reagieren auf Hitze: Der Innendruck steigt und schaltet einen Druckschalter. Melden beide Schleifen Feuer, wird im Cockpit Feueralarm ausgelöst. Die beiden Löschmittelflaschen für das Triebwerk sitzen im Pylon.',
  facts: [['Schleifen', '2 (A und B), parallel verlegt'], ['Überwachte Zonen', 'Fan-Raum, Kernzone, Pylon'], ['Prinzip', 'gasgefülltes Fühlerrohr mit Druckschalter'], ['Löschflaschen', '2, im Pylon']],
  parts: ['Fühlerschleifen im Fan-Raum', 'Fühlerschleifen in der Kernzone']
});
(function () {
  const mP = c.mp(c.color, { metal: 0.4, rough: 0.4 });
  const P = [];
  [0, 0.014].forEach(d => {
    P.push(pipeGeo(arc(2.0 + d, 0.44, 1.6, 10.4, 30), 0.0035, { rs: 5 }));
    P.push(pipeGeo([[2.0 + d, 0.44, 1.6], [1.8, 0.40 + d, 1.5], [1.4, 0.36 + d, 1.5], [1.25, 0.36 + d, 1.5]], 0.0035, { rs: 5 }));
    P.push(pipeGeo(arc(0.765 + d, 1.212, 6.7, 9.3, 10), 0.0035, { rs: 5 }));
  });
  c.add(merge(P), mP);
  c.add(merge([boxAt(0.04, 0.02, 0.03, 1.24, 0.367, 1.5), boxAt(0.04, 0.02, 0.03, 2.007, 0.44, 10.45), boxAt(0.04, 0.02, 0.03, 0.772, 1.212, 9.35)]), c.ms(0xc9643c, { metal: 0.5, rough: 0.45 }));
})();

c = comp({
  id: 'mounts', name: 'Triebwerksaufhängung', cat: 'Gondel', ata: '71-20', color: 0xc9a25a, ex: [0, 1.6, 0], anchor: [1.22, 0.9, 0], lift: 44, label: false,
  text: 'Zwei Aufhängungen verbinden das Triebwerk mit dem Pylon. Die vordere greift oben an der Nabe des Fan-Rahmens an: ein Lagerbock auf 12-Uhr-Position, der vordere Hauptträger, ein Ausgleichsbalken und zwei Schubstreben, die den Schub von beiden Seiten der Nabe einleiten. Die hintere Aufhängung hängt das hintere Turbinengehäuse über zwei Lenker und einen Sicherungspunkt an. Jeder Träger ist mit vier Zugbolzen und Scherstiften am Pylon befestigt.',
  facts: [['Vorn', 'Fan Hub, 12 Uhr: Hauptträger, Ausgleichsbalken, 2 Schubstreben'], ['Hinten', 'TRF, 12 Uhr: 2 Lenker, 1 Sicherungspunkt'], ['Am Pylon', 'je 4 Zugbolzen und Scherstifte']],
  parts: ['Vordere Aufhängung', 'Schubstreben', 'Hintere Aufhängung']
});
(function () {
  const mM = makeMat(c.color, { metal: 0.85, rough: 0.35 }); c.mats.push(mM);
  const L = [];
  /* vorn: Lagerbock auf der Nabe, Hauptträger, Ausgleichsbalken, zwei Schubstreben */
  L.push(boxAt(0.10, 0.08, 0.20, 1.10, 0.665, 0), boxAt(0.16, 0.08, 0.26, 1.22, 0.86, 0), boxAt(0.05, 0.045, 0.30, 1.36, 0.60, 0));
  L.push(pipeGeo([P3(1.10, 0.70, 0), P3(1.19, 0.82, 0)], 0.022, { seg: 2 }), pipeGeo([P3(1.36, 0.62, 0), P3(1.27, 0.83, 0)], 0.018, { seg: 2 }));
  L.push(pipeGeo([P3(1.06, 0.55, 1.6), P3(1.36, 0.60, 0.42)], 0.017, { seg: 2 }), pipeGeo([P3(1.06, 0.55, -1.6), P3(1.36, 0.60, -0.42)], 0.017, { seg: 2 }));
  L.push(boxAt(0.05, 0.05, 0.06, 1.045, 0.55, 1.6), boxAt(0.05, 0.05, 0.06, 1.045, 0.55, -1.6));
  [-0.09, -0.03, 0.03, 0.09].forEach(z => L.push(cylAt(0.011, 0.05, 1.22, 0.92, 0, { ax: 'r', seg: 8 }).translate(0, 0, z)));
  /* hinten: zwei Lenker und Sicherungspunkt am hinteren Turbinengehäuse */
  const rT = fTipT(3.115) + 0.014;
  L.push(boxAt(0.05, 0.05, 0.05, 3.115, rT + 0.02, 0.28), boxAt(0.05, 0.05, 0.05, 3.115, rT + 0.02, -0.28), boxAt(0.05, 0.06, 0.05, 3.115, rT + 0.025, 0));
  L.push(pipeGeo([P3(3.115, rT + 0.03, 0.28), P3(3.115, 0.77, 0.12)], 0.016, { seg: 2 }), pipeGeo([P3(3.115, rT + 0.03, -0.28), P3(3.115, 0.77, -0.12)], 0.016, { seg: 2 }));
  L.push(boxAt(0.16, 0.07, 0.26, 3.115, 0.80, 0));
  [-0.09, -0.03, 0.03, 0.09].forEach(z => L.push(cylAt(0.011, 0.05, 3.115, 0.85, 0, { ax: 'r', seg: 8 }).translate(0, 0, z)));
  c.add(merge(L), mM);
})();

c = comp({
  id: 'pylon', name: 'Pylon', cat: 'Gondel', ata: '54', color: 0xc3cad1, vis: false, ex: [0, 2.2, 0], anchor: [2.2, 1.6, 0], lift: 30,
  text: 'Der Pylon verbindet das Triebwerk mit dem Flügel und überträgt Schub, Gewicht und Drehmoment. Durch ihn laufen Kraftstoff, Zapfluft, Hydraulik und Kabel. Sein unterer Teil teilt als obere Trennwand den Nebenstromkanal zwischen den beiden Hälften der hinteren Gondel. Im Modell ist er als Stumpf bis kurz unter den Flügel dargestellt.',
  facts: [['Trägt', 'Fan-Verkleidung und Gondelhälften (Scharniere)'], ['Leitungen', 'Kraftstoff, Zapfluft, Hydraulik, Elektrik'], ['Im Pylon', 'Vorkühler der Zapfluft, Löschmittelflaschen']],
  parts: ['Pylonkörper', 'Obere Trennwand', 'Zapfluftleitung zum Vorkühler']
});
(function () {
  const top = curveFn([[0.30, 1.285], [0.5, 1.385], [0.8, 1.485], [1.2, 1.555], [1.8, 1.60], [2.6, 1.60], [3.3, 1.575], [3.7, 1.50], [3.95, 1.40]]);
  const wid = curveFn([[0.30, 0.03], [0.45, 0.09], [0.8, 0.15], [1.4, 0.19], [2.6, 0.19], [3.3, 0.15], [3.7, 0.10], [3.95, 0.05]], true);
  const bot = s => s <= 2.45 ? fNaO(s) - 0.04 : s <= 3.2 ? fByI(s) + 0.004 : lerp(0.602, 1.34, sstep(3.2, 3.95, s) * 0.5 + 0.5 * (s - 3.2) / 0.75);
  const S = []; for (let i = 0; i <= 26; i++) S.push(0.30 + 2.149 * i / 26); S.push(2.451); for (let i = 1; i <= 18; i++) S.push(2.451 + 1.499 * i / 18);
  const g = loftGeo(S.map(s => ({ s, y0: bot(s), y1: Math.max(top(s), bot(s) + 0.02), w: wid(s) })), 20);
  const mPy = makeMat(c.color, { metal: 0.2, rough: 0.45 }); c.mats.push(mPy);
  c.add(g, mPy);
  c.add(merge([bifurcation(0.15, 0.42, 0.60, 0, 1.28)]), c.ms(0xb4bdc5, { metal: 0.3, rough: 0.5 }));
  c.add(pipeGeo([[1.72, 0.662, 0.15], [1.80, 0.85, 0.05], [1.92, 1.1, 0], [2.1, 1.3, 0]], 0.034, { rs: 10 }), c.mp(0x9cc4e4, { metal: 0.8, rough: 0.3 }));
})();
