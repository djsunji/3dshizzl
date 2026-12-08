/* ====================== WELLEN UND LAGER ====================== */
c = comp({
  id: 'n1', name: 'Niederdruckwelle (N1)', cat: 'Wellen und Lager', ata: '72-00', color: 0x4c8fd9, spool: 1, ex: [0, 0, 0], anchor: [1.52, 0.045, 0], lift: 20,
  text: 'Die lange, dünne Welle läuft durch das ganze Triebwerk und verbindet die Niederdruckturbine mit Fan und Booster. Vorn steckt sie mit einer Verzahnung in der Fan-Welle. Sie dreht innerhalb der hohlen Hochdruckwelle, ohne sie zu berühren. Gelagert ist der Niederdruckläufer im Rollenlager Nr. 1, im Kugellager Nr. 2 und im Rollenlager Nr. 5.',
  facts: [['Verbindet', 'Niederdruckturbine mit Fan und Booster'], ['Lager', 'Nr. 1 (Rolle), Nr. 2 (Kugel), Nr. 5 (Rolle)'], ['100 % N1', '3 856 min⁻¹'], ['Höchstdrehzahl', '3 894 min⁻¹ (101 %)']],
  parts: ['Fan-Welle', 'Niederdruckwelle']
});
m = c.mr(c.color, { metal: 0.85, rough: 0.3 });
c.add(revolve([[0.23, 0.118], [0.34, 0.118], [0.40, 0.102], [0.47, 0.102], [0.62, 0.086], [0.75, 0.076], [0.83, 0.076], [0.90, 0.064], [1.0, 0.060], [1.0, 0.049], [0.90, 0.053], [0.83, 0.064], [0.75, 0.064], [0.62, 0.074], [0.47, 0.090], [0.40, 0.090], [0.34, 0.105], [0.23, 0.105]], { seg: 48 }), m);
c.add(revolve([[0.86, 0.045], [3.035, 0.045], [3.045, 0.054], [3.13, 0.054], [3.14, 0.045], [3.14, 0.033], [0.86, 0.033]], { seg: 40 }), c.mr(0x3f7fc6, { metal: 0.85, rough: 0.3 }));

c = comp({
  id: 'n2', name: 'Hochdruckwelle (N2)', cat: 'Wellen und Lager', ata: '72-00', color: 0xe27b3b, spool: 2, ex: [0.9, 0, 0], anchor: [1.95, 0.108, 0], lift: 46,
  text: 'Die kurze, steife Hohlwelle verbindet die Hochdruckturbine mit dem Hochdruckverdichter. Zusammen mit der Brennkammer bilden sie das Kerntriebwerk, den Gasgenerator. Vorn sitzt das Kegelrad des Inlet Gearbox, das über die Radialwelle den Hilfsgeräteträger antreibt und beim Anlassen in umgekehrter Richtung den Läufer hochdreht. Gelagert ist der Hochdruckläufer vorn im Kugel- und im Rollenlager Nr. 3 und hinten im Rollenlager Nr. 4.',
  facts: [['Verbindet', 'Hochdruckturbine mit Hochdruckverdichter'], ['Lager', 'Nr. 3 (Kugel und Rolle), Nr. 4 (Rolle)'], ['100 % N2', '16 645 min⁻¹'], ['Höchstdrehzahl', '19 391 min⁻¹ (116,5 %)']],
  parts: ['Vordere Welle', 'Dichtungstrommel (CDP)', 'Hintere Welle']
});
m = c.mr(c.color, { metal: 0.85, rough: 0.3 });
c.add(revolve([[0.985, 0.064], [0.985, 0.080], [1.075, 0.080], [1.118, 0.102], [1.118, 0.090], [1.08, 0.068], [1.0, 0.064]], { seg: 48 }), m);
c.add(revolve([[1.776, 0.176], [1.80, 0.176], [1.86, 0.112], [2.05, 0.112], [2.131, 0.172], [2.131, 0.156], [2.055, 0.10], [1.855, 0.10], [1.795, 0.164], [1.776, 0.164]], { seg: 48 }), m);
c.add(revolve([[2.2225, 0.14], [2.235, 0.14], [2.30, 0.074], [2.385, 0.074], [2.385, 0.060], [2.292, 0.060], [2.2225, 0.126]], { seg: 48 }), m);

c = comp({
  id: 'brg', name: 'Hauptlager und Lagerkammern', cat: 'Wellen und Lager', ata: '72-00 / 79', color: 0xf3c44f, ex: [0, 0, 0], anchor: [0.435, 0.14, 0], lift: 34,
  text: 'Sechs Wälzlager tragen die beiden Läufer. Kugellager nehmen den Axialschub auf, Rollenlager lassen die Wärmedehnung der Wellen zu. Die Lager sitzen in drei abgedichteten Kammern: Kammer A vorn im Fan-Rahmen, Kammer B im Turbinenzwischengehäuse und Kammer C im hinteren Turbinengehäuse. Öl schmiert und kühlt sie, Sperrluft hält es in den Kammern.',
  facts: [['Nr. 1', 'Rollenlager, Fan-Welle (Kammer A)'], ['Nr. 2', 'Kugellager, Fan-Welle (Kammer A)'], ['Nr. 3', 'Kugel- und Rollenlager, HP vorn (Kammer A)'], ['Nr. 4', 'Rollenlager, HP hinten (Kammer B)'], ['Nr. 5', 'Rollenlager, LP hinten (Kammer C)'], ['Schwingungsaufnehmer', 'am Lager Nr. 1 und am TCF']]
});
(function () {
  const mIn = c.mr(0xd9b040, { metal: 0.9, rough: 0.28 }), mOut = c.ms(0xd9b040, { metal: 0.9, rough: 0.28 }), mB = c.mr(0xf6e7b4, { metal: 0.95, rough: 0.2 });
  const g1 = c.spin(1), g2 = c.spin(2);
  bearing(c, g1, 0.435, 0.121, 'R', 0.011, mIn, mOut, mB);
  bearing(c, g1, 0.79, 0.0955, 'B', 0.011, mIn, mOut, mB);
  bearing(c, g2, 0.998, 0.099, 'B', 0.0105, mIn, mOut, mB);
  bearing(c, g2, 1.035, 0.099, 'R', 0.0105, mIn, mOut, mB);
  bearing(c, g2, 2.345, 0.093, 'R', 0.0105, mIn, mOut, mB);
  bearing(c, g1, 3.09, 0.0735, 'R', 0.011, mIn, mOut, mB);
  const mS = c.ms(0x8b959d, { metal: 0.7, rough: 0.45 });
  const parts = [
    [[0.417, 0.14], [0.455, 0.14], [0.72, 0.345], [0.72, 0.358], [0.708, 0.358], [0.45, 0.152], [0.417, 0.152]],
    [[0.775, 0.115], [0.805, 0.115], [0.805, 0.127], [0.82, 0.33], [0.808, 0.333], [0.793, 0.127], [0.775, 0.127]],
    [[0.983, 0.118], [1.052, 0.118], [1.052, 0.127], [0.983, 0.127]],
    [[1.008, 0.127], [1.02, 0.127], [1.014, 0.162], [1.002, 0.165]],
    [[2.327, 0.112], [2.363, 0.112], [2.363, 0.124], [2.352, 0.124], [2.36, 0.268], [2.348, 0.268], [2.34, 0.124], [2.327, 0.124]],
    [[3.07, 0.0925], [3.11, 0.0925], [3.11, 0.105], [3.098, 0.105], [3.12, 0.445], [3.108, 0.445], [3.086, 0.105], [3.07, 0.105]]
  ];
  c.add(merge(parts.map(p => revolve(p, { seg: 64 }))), mS);
})();
