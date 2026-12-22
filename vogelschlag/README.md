# Vogelschlag und Wildtiere

`vogelschlag/` (Seitentitel «Bird Strike & Wildlife», auf Englisch) zeigt Vögel am Flughafen, ihre Abwehr und den Vogelschlag an Zelle und Triebwerk aus 070 Operational Procedures (Dejan, 22.12.2026). Reiter Lessons · Airport · Flight · Impact · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/vogelschlag](https://djsunji.github.io/3dshizzl/vogelschlag/)

- Vier Vogelarten mit Federn und Flügelschlag: Star, Silbermöwe, Mäusebussard, Kanadagans
- Flughafen mit Deponie, Teich und See: Gras, Teich und Deponie ändern und sehen, welche Vögel bleiben; Kreis von 13 km; Dämmerung
- Vogelabwehr mit Pyrotechnik, Angstrufen und Laser. Wer immer dasselbe Mittel nimmt, sieht die Gewöhnung
- Flüge der A321neo: Vogelschlag bei 80 kt, 125 kt und gleich nach V1, Gänse in 2800 ft in beiden Triebwerken, Ausweichen, Stare im kurzen Endteil; jeweils mit beiden Entscheidungen
- Einschlag in Zeitlupe an Scheibe, Radom, Flügel und Leitwerk mit Energie gegen die Prüfung nach CS-25; Vögel im aufgeschnittenen LEAP-1A durch Nebenstrom oder Kern
- 20 Lektionen in vier Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `vogelschlag/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `15-landschaft.js` Höhen, Wasser und Wald; `20-szene.js` Gelände, Himmel, Piste, Bäume; `25-wolken.js`; `35-flughafen.js`; `28-voegel.js` Vögel; `38-gelaende.js` Deponie, Teich, Fahrzeug; `40-flughafen.js` Schwärme und Abwehr; `42-flug.js`; `45-einschlag.js`; `50-anzeige.js`; `60-lektionen.js`; `70-start.js`).

```sh
node vogelschlag/src/build.js
node vogelschlag/src/pruefen.js
```

`build.js` fügt alles zu `vogelschlag/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/` sowie die A321neo und das LEAP-1A aus `a321neo/`. Die Luftbilder `nah.webp`, `mitte.webp` und `fern.webp` liegen daneben und kommen wie `15-landschaft.js` aus `vogelschlag/src/werkzeug/landschaft.py`. Für automatische Prüfungen gibt es `window.BIRD`.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Statistik nach dem FAA-Bericht 1990 bis 2025, Regeln nach CS-25, CS-E, Air OPS und ICAO Doc 9137 Teil 3, Verhalten nach Airbus und Transport Canada. Schäden, Triebwerkswerte, Flugleistungen und die Wirkung der Abwehrmittel sind Lehrwerte. Die Landschaft ist das echte Seeland zwischen Murten-, Neuenburger- und Bielersee mit den Alpen im Süden: Luftbild SWISSIMAGE © swisstopo, Höhen AWS Terrain Tiles. Flughafen, Teich und Deponie sind erfunden.
