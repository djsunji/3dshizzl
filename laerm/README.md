# Lärmminderung: NADP 1 und 2, kontinuierlicher Sinkflug (Noise Abatement)

`laerm/` (Seitentitel «Noise Abatement: NADP 1 & 2, CDO», auf Englisch) zeigt die Lärmminderungsverfahren aus 070 Operational Procedures (Dejan, 21.12.2026). Reiter Lessons · Departure · Arrival · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/laerm](https://djsunji.github.io/3dshizzl/laerm/)

- Reiter Departure: Start des A321neo auf Piste 27. NADP 1 (Schub zurück ab 800 ft, V2 + 10 bis 20 kt mit Startklappen bis 3000 ft), NADP 2 (ab 800 ft beschleunigen und Klappen einfahren), beide gleichzeitig oder mit eigenen Höhen; Startschub voll oder reduziert, Abflugmasse, gerade oder auf der lärmgünstigen Route
- Reiter Arrival: Anflug aus 26 NM, kontinuierlicher Sinkflug gegen Stufenanflug mit Horizontalflug auf 4000 ft; Fahrwerk und Landeklappen spät oder früh
- Lärmteppich auf dem Boden: Spitzenpegel in Stufen von 5 dB(A) ab 50, er entsteht mit dem Flug. Mit zwei Flugzeugen zeigt die Karte, welches Verfahren wo leiser ist
- Landschaft mit Fluss, Seen, Strassen, Wäldern und Feldern in tiefer Nachmittagssonne; Dörfer mit Gassen, Gärten und Kirche, in der dunklen Ansicht mit Lichtern. Ringe am Boden zeigen den Schall, der vom Flugzeug wegläuft
- Sechs Dörfer als Messstellen (Birchwil, Hofmatt, Moosegg; Hochfeld, Rietdorf, Erlenau) mit Säule, laufendem Pegel und Spitzenpegel, auf Wunsch mit Ton. Fünf Ansichten, darunter «From the village» mit wahren Höhen
- 15 Lektionen in drei Gruppen, je mit Erklärung, «Try it», «Exam tip» und Frage

## Bauen

Die Quellen liegen in `laerm/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flugbahn und Lärm, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Landschaft, Dörfer und Lärmteppich; `25-wolken.js` Volumenwolken; `30-objekte.js` und `36-zweites.js` die beiden Flugzeuge; `35-flughafen.js`; `40-ablauf.js` Bahnen und Messstellen; `50-anzeige.js`; `60-lektionen.js`; `70-start.js` Zeit, Kameras, Bedienung).

```sh
node laerm/src/build.js
```

`build.js` fügt alles zu `laerm/index.html` zusammen und nimmt dazu den Rahmen und die Wolken aus `gemeinsam/` und den A321neo aus `a321neo/`. Für automatische Prüfungen gibt es `window.NOISE`.

## Prüfen

```sh
node laerm/src/pruefen.js
```

prüft Flugbahnen, Verfahrensgrenzen, Pegel und die Zahlen in den Lektionen ohne Browser.

## Hinweis

Lernmodell, nicht für den Flugbetrieb und kein Lärmgutachten. Die Pegel kommen aus einem vereinfachten Modell (Triebwerk und Zelle, Ausbreitung, seitliche Dämpfung); die Unterschiede zwischen den Verfahren sind lehrbuchmässig, die absoluten Werte Richtwerte. Verfahren nach ICAO Doc 8168 (PANS-OPS), Zulassungsmesspunkte nach Annex 16. Dörfer, Routen und Flugzeugdaten sind Beispiele. In der Übersicht und von der Seite sind die Höhen überhöht. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
