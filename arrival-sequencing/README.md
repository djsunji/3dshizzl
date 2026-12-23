# Anflüge reihen (Arrival Sequencing)

`arrival-sequencing/` (Seitentitel «Arrival Sequencing», auf Englisch) zeigt für das Fach 010 Air Law, wie der Anfluglotse aus drei Strömen eine Reihe für eine einzige Piste macht und wie dabei ein Stau entsteht (Dejan, 23.12.2026). Reiter Lessons · Queue · Sequence · Practice. Staffelung allgemein steht in `staffelung/`, parallele Pisten in `parallelpisten/`, Wirbelschleppen in `wirbelschleppen/`, das Fliegen einer Warteschleife in `verfahren/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/arrival-sequencing](https://djsunji.github.io/3dshizzl/arrival-sequencing/)

- Zürich Piste 14 im echten Gelände, Verkehr aus Osten, Süden und Westen mit A321neo, Dash 8-400, 777-9, A380 und DA42
- Rechenkern wie ein Arrival Manager: Jedes Flugzeug bekommt eine Landezeit. Die Verspätung wird auf Geschwindigkeit, Umweg und Warteschleife verteilt, und es fliegt genau so an
- Abstände auf dem Endanflug mit Radar- und Wirbelschleppen-Minimum, Zusammenrücken nach 4 NM, Gegenwind, Staffelung nach Zeit
- Radarführung oder Point Merge, Warteschleifen mit Stapel und Absinken der Reihe nach
- Störungen: Durchstarten, Piste zehn Minuten gesperrt, Triebwerksausfall mit Vorrang, Nebel mit 6 NM Abstand
- Ansichten «Controller» (Radarschirm) und «Arrival manager» (Zeitleiste mit Minuten zum Verlieren), dazu die Kurve der Warteschlange
- Reiter Sequence: acht Flugzeuge selbst eindrehen, mit Vorschau des Abstands und Wertung
- 22 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage, dazu Übungsfragen, auch gerechnete

## Bauen

Die Quellen liegen in `arrival-sequencing/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern und `06-fragen.js` Fragen, beide auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-gelaende.js` Gelände; `28-flieger.js` Flugzeuge; `30-wege.js` Wege, Warteschleifen, Abstände, Wirbel, Nebel; `45-schirm.js` Radarschirm, Zeitleiste und Kurve; `60-lektionen.js`; `65-uebung.js` Fragen und Spiel; `70-start.js` Kameras und Bedienung).

```sh
node arrival-sequencing/src/build.js
node arrival-sequencing/src/pruefen.js
```

`build.js` fügt alles zu `arrival-sequencing/index.html` zusammen und nimmt Rahmen, Volumenwolken und Flugzeug-Auszüge aus `gemeinsam/`, dazu `a321neo/`, `b777-9/`, `a380/`, `dash8-400/` und `da42/`. Nach Änderungen dort neu bauen. Beim Öffnen lädt die Seite `mindesthoehen/alpen-data.js` und `mindesthoehen/alpen-bild.webp`. Für automatische Prüfungen gibt es `window.ARR`; `window.ARR_STOP = true` vor dem Laden hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Gelände, Flughafen und Piste sind echt, die Fixe BELIX, SOLVA und KORUM, die Wege und die Rufzeichen sind erfunden. Höhen sind 1.8-fach überhöht, Flugzeuge stark vergrössert. Geprüft werden die Abstände auf dem Endanflug und die Niveaus in den Warteschleifen, nicht aber sich kreuzende Wege weiter draussen. Lehrwerte sind 55 s Pistenbelegung, die Geschwindigkeiten, der Verbrauch pro Minute und 6 NM Abstand bei Nebel. Nach Verordnung (EU) 2017/373 Part-ATS (Staffelung, Geschwindigkeit, Vorrang, Expected Approach Time), ICAO Doc 4444, Eurocontrol «Point Merge» und «Arrival Manager» (über SKYbrary) und NATS «Time Based Separation». Super vor Heavy: 6 NM in der EU, 5 NM im neuesten ICAO-Text. Satellitenbild: enthält veränderte Copernicus-Sentinel-Daten 2025/2026, Höhen AWS Terrain Tiles.
