# Mountain Flying (Gebirgsflug)

Eine Cessna 172S fliegt über den Gotthardpass, auf echtem Gelände mit echten Luftbildern und ohne Überhöhung. Gezeigt wird, was am Berg anders ist: dünne Luft, Talwind, Abwind im Lee, die richtige Höhe am Taleingang und die Umkehrkurve im engen Tal (050, 032). Foehn, Wellen und Rotoren stehen im Modell `foehn/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/gebirgsflug](https://djsunji.github.io/3dshizzl/gebirgsflug/)

- Vier Flüge: über den Pass, ins falsche Tal (Unteralp), Start in Ambrì mit Steigen im Tal, Talwind in der Leventina
- Höhe, Temperatur, Wind, Talseite, Winkel zum Pass, Fahrt und Querlage einstellen; der Flug wird jedes Mal neu gerechnet
- Aufwind grün, Abwind rot; Gelände auf Flughöhe rot eingefärbt; Höhenprofil zum Pass; Halbkreis der Umkehrkurve
- 19 Lektionen, je mit Erklärung, Knöpfen, «Exam tip» und Frage; dazu ein Übungsquiz

## Bauen

```sh
node gebirgsflug/src/build.js
node gebirgsflug/src/pruefen.js
```

`build.js` fügt `gebirgsflug/src/` zu `gebirgsflug/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/` und die Cessna 172 aus `instrumente/src/`. `gebirgsflug/werkzeug/gelaende.py` holt Höhenmodell und Luftbilder neu und schreibt `gotthard-data.js` und `gotthard-*.webp`.

## Hinweis

Lernmodell, nicht für den Flugbetrieb und nicht für die Navigation. Luftbilder: SWISSIMAGE © swisstopo. Höhen: Terrain Tiles (AWS Open Data). Höhe am Taleingang, 45° und Talseite nach dem [BAZL](https://www.bazl.admin.ch/en/fliegen-im-gebirge-en) und [SKYbrary](https://skybrary.aero/index.php/articles/flight-mountainous-terrain), Leistung der C172S nach den Eckwerten der [AOPA](https://www.aopa.org/go-fly/aircraft-and-ownership/aircraft-fact-sheets/cessna-172), dazwischen linear angenommen. Lehrwerte ohne Quelle sind die Stärke von Talwind und Lee-Abwind, die Beschleunigung im Pass und 10 % mehr Startstrecke je 1'000 ft Dichtehöhe. Es gilt das Flughandbuch.
