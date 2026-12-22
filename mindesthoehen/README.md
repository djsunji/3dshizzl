# Minimum Altitudes & Route Charts (Mindesthöhen und Streckenkarte)

`mindesthoehen/` (auf Englisch) zeigt MEA, MOCA, Route MORA, Grid MORA und MSA als farbige Flächen über den echten Alpen zwischen Zürich und Mailand, für 033 Flight Planning und 061 General Navigation (Dejan, 22.12.2026). Eine A321neo fliegt auf erfundenen Luftstrassen darüber.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/mindesthoehen](https://djsunji.github.io/3dshizzl/mindesthoehen/)

- Alle Mindesthöhen sind aus dem Gelände gerechnet: höchster Punkt im Streifen, im 1°-Feld oder im Sektor, dazu der Zuschlag, aufgerundet auf 100 ft
- VOR-Empfang mit Sichtlinie: grüner Vorhang mit Signal, roter im Schatten der Berge; Change-over Point, MCA und MRA
- Höhenmesserfehler durch tiefen Druck, Kälte und Wind über dem Kamm; tiefste nutzbare Flugfläche für jeden Tag
- Direct abseits der Luftstrasse, Druckverlust über den Alpen
- Streckenkarte zum Schieben und Zoomen: jedes Zeichen lässt sich antippen
- 23 Lektionen; Reiter Lessons · Layers · Check · Practice

## Bauen

```sh
node mindesthoehen/src/build.js
node mindesthoehen/src/pruefen.js
```

`build.js` fügt `mindesthoehen/src/` zu `mindesthoehen/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/` und die A321neo aus `a321neo/`. `mindesthoehen/werkzeug/gelaende.py` holt Höhenmodell und Satellitenbild neu und schreibt `alpen-data.js` und `alpen-bild.webp`. Für automatische Prüfungen gibt es `window.MINALT`; `window.MINALT_STOP = true` hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für die Flugplanung und nicht für die Navigation. Funkfeuer, Luftstrassen, Meldepunkte und FIR-Grenze sind erfunden. Höhen vierfach überhöht. Zuschläge nach Jeppesen (1'000 ft bis 5'000 ft Gelände, darüber 2'000 ft), Begriffe nach ICAO Annex 4 und Doc 8168, Regeln nach SERA.5015 und Air OPS. Das kleine «T» für die MOCA auf der Karte ist allgemeines Wissen und nicht an einer Quelle geprüft. Satellitenbild: enthält veränderte Copernicus-Sentinel-Daten 2025/2026. Höhen: Terrain Tiles (AWS Open Data).
