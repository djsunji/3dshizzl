# Reading an Operational Flight Plan (Flugdurchführungsplan lesen)

Ein Operational Flight Plan (OFP) von Zürich nach Valencia, bei dem jede Zahl antippbar ist: Sie leuchtet auf dem Papier auf und erscheint auf der Strecke, als Windpfeil, Treibstoffsäule, Kurs, Sicherheitshöhe oder Zeit. Eine Embraer E195-E2 fliegt den Plan ab, und die Crew trägt über jedem Punkt Zeit und Treibstoff ein (033, 070). Der ATC-Flugplan steht im Modell `flugplan/`, die Herleitung der Treibstoffmengen in `treibstoffplanung/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/ofp](https://djsunji.github.io/3dshizzl/ofp/)

- 48 Angaben vom Kopf bis zum Alternate Log, jede mit Erklärung und eigenem Blick auf die Strecke, im Streckenteil für jede Zeile
- 25 Lektionen: Kopf und Zeiten, Treibstoffblock, Massen, Korrekturen, eine Zeile lesen, Wind und Komponente, Kurse, MORA, Temperatur, Scherung, Höhenwinde, Alternate Log, Fuel Check, Wind oder Leck
- Fliegen: wie geplant, mehr Gegenwind, nur FL340, Treibstoffleck, spät und schwerer; die Eintragungen erscheinen von Hand auf dem Papier
- Übung: Angaben finden, Zeilen lesen, rechnen, Treibstoffkontrolle und zehn Pläne mit je einem Fehler zum Antippen

## Bauen

```sh
node ofp/src/build.js
node ofp/src/pruefen.js
```

`build.js` fügt `ofp/src/` zu `ofp/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/`, die Bühne aus `anflugkarte/`, Karte und Höhen aus `flugplan/` und die E195-E2 aus `e195-e2/`. `pruefen.js` rechnet Summen, Zeiten, Massen und Flugtage nach und prüft Lektionen und Übungsfragen.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Flug, Kennzeichen, Wegpunkte, Luftstrassen und Wetter sind erfunden, die FIR-Grenzen vereinfacht, die Höhen überhöht. Der Plan ist in sich gerechnet (Winddreieck, Zeiten, Treibstoff); Verbrauch, Steigleistung, Massen, Korrekturwerte und die Scherungszahl sind Lehrwerte und stammen nicht aus dem Handbuch der E195-E2. Die Darstellung eines OFP ist bei jedem Betreiber anders. Treibstoffkontrolle höchstens alle 60 Minuten und Contingency 5 % nach den EASA-Treibstoffregeln (CAT.OP.MPA.181 und 185), Aufbewahrung drei Monate nach ORO.MLR.115, neue Schätzung an ATC ab mehr als 2 Minuten nach SERA.8020. Relief wie in `flugplan/`.
