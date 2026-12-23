# Reading an Approach Chart (Anflugkarte lesen)

Eine Anflugkarte ILS oder LOC RWY 14, bei der jede Zeile antippbar ist: Das Zeichen leuchtet auf der Karte auf und erscheint im echten Gelände um Bern-Belp, ohne Überhöhung. Eine Embraer E195-E2 fliegt das Verfahren, und man sieht sie gleichzeitig auf dem Papier (033, 062, 010). Wie man Warteschleifen, SID und STAR fliegt, steht im Modell `verfahren/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/anflugkarte](https://djsunji.github.io/3dshizzl/anflugkarte/)

- 33 Kartenzeichen von der Frequenz bis zur Circling-Höhe, jedes mit Erklärung und eigenem Blick ins Gelände
- 26 Lektionen: Briefingstreifen, MSA, DME-Bogen, Lead Radial, Step-down fix, CDFA, MAPt, DA gegen MDA, RVR, Circling, Fehlanflug mit 4 %, Kältefehler
- Fliegen: ILS oder LOC, über den Bogen oder aus der Warteschleife, klar, tiefe Wolken oder unter Minimum, Landung oder Durchstart, Wind und −25 °C
- Übung mit Fragen und Aufgaben zum Antippen auf der Karte

## Bauen

```sh
node anflugkarte/src/build.js
node anflugkarte/src/pruefen.js
```

`build.js` fügt `anflugkarte/src/` zu `anflugkarte/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/` und die E195-E2 aus `e195-e2/`. `pruefen.js` rechnet Hindernisfreiheit, MSA, Minima, 64 Flüge und die Fragen nach. `anflugkarte/werkzeug/gelaende.py` holt Höhenmodell und Luftbilder neu und schreibt `bern-data.js` und `bern-*.webp`.

## Hinweis

Lernmodell, nicht für die Navigation. Das Verfahren, die Namen der Punkte und die Frequenzen sind erfunden; die echten Karten von Bern stehen im AIP Schweiz. Die Höhen sind aus dem Gelände gerechnet, mit den Abständen nach ICAO Doc 8168 (PANS-OPS), aber mit vereinfachten Schutzräumen und ohne Gebäude und Masten. Die RVR folgt der EASA-Tabelle in AMC5 CAT.OP.MPA.110. Lehrwerte sind das Hindernis für die DA (1'800 ft), der Höhenverlust der Kategorie B, VAT 131 kt für die E195-E2, Fahrten und Kurvenradien. Luftbilder: SWISSIMAGE © swisstopo. Höhen: Terrain Tiles (AWS Open Data).
