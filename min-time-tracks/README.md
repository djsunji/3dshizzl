# Minimum Time Tracks

`min-time-tracks/` (Seitentitel «Minimum Time Tracks», auf Englisch) zeigt, warum der Umweg mit Rückenwind schneller ist als der kürzeste Weg, aus 033 Flight Planning und 061 General Navigation (Dejan, 23.12.2026). Reiter Lessons · Tracks · Valley · Draw · Quiz.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/min-time-tracks](https://djsunji.github.io/3dshizzl/min-time-tracks/)

- Globus mit dem gemessenen Wind von fünf Tagen auf FL300, FL340 und FL390, dazu Grosskreis und schnellste Strecke mit zwei Boeing 787-9, die gleichzeitig losfliegen
- Zeitfronten: alle Punkte, die in einer Stunde, zwei Stunden usw. erreichbar sind, und warum die Nase senkrecht zur Front zeigt
- Zeit-Tal: eine Landschaft, deren Höhe die zusätzlichen Minuten jedes Umwegs zeigt, mit zweitem Tal und Schnitt
- Winddreieck am Flugzeug, Luftweg (NAM), Einfluss von TAS, Windstärke und Flugfläche, gesperrtes Gebiet
- Hin- und Rückflug, Nordatlantik, Pazifik und Santiago–Sydney
- Fliegen mit einem einzigen Steuerkurs und die Formel von Bellamy
- Eigene Strecke mit vier Griffen ziehen und mit der besten vergleichen
- 23 Lektionen in sieben Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage, dazu ein Quiz mit Bildern

Grosskreis und Kursgleiche stehen in `navigationsglobus/`, das Tracksystem über dem Nordatlantik in `staffelung/`, der Strahlstrom selbst in `jetstream/`.

## Bauen

Die Quellen liegen in `min-time-tracks/src/`: `page.html`, `base.css` und `js/` (`02-wind.js` Winddaten, erzeugt; `05-rechnen.js` Rechenkern und `06-fragen.js` Quiz, beide auch mit `node` prüfbar; `10-basis.js` Zustand; `25-globus.js` Erde, Zeitfronten, Zeit-Tal; `30-wind.js` Strahlstrom und Stromlinien; `40-strecken.js` Strecken, Griffe, Flugzeuge, Winddreieck; `45-tafeln.js` Diagramme; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node min-time-tracks/src/build.js
node min-time-tracks/src/pruefen.js
```

`build.js` fügt alles zu `min-time-tracks/index.html` zusammen, mit dem Rahmen aus `gemeinsam/`, der Bühne `20-szene.js` aus `zirkulation/src/js/` und der 787-9 aus `b787-9/`. Die Satellitenbilder kommen beim Öffnen aus `navigationsglobus/` und `gnss/`. `werkzeug/wind.py` lädt den Wind neu (`python3 -I min-time-tracks/werkzeug/wind.py <Zwischenordner>`, Tage in `werkzeug/tage.json`). Für automatische Prüfungen gibt es `window.MTT`; `window.MTT_STOP = true` vor dem Laden hält die Bildschleife an.

## Daten und Rechnung

- Wind: ERA5 über WeatherBench 2, 1.5°, 300, 250 und 200 hPa, je 0000 UTC (enthält veränderte Informationen des Copernicus Climate Change Service). Tage: 9.2.2020 (Sturm Ciara), 14.2.2020, 13.1.2019, 16.7.2020, 26.7.2019.
- Zeitfronten: früheste Ankunft in einem Netz entlang des Grosskreises (48 Richtungen je Punkt), von beiden Enden aus. Die schnellste Strecke wird danach fein nachgerechnet.
- Rekord 4 h 56 min, Boeing 747-400, 9.2.2020: [Guinness World Records](https://www.guinnessworldrecords.com/world-records/601621-fastest-subsonic-transatlantic-commercial-flight).
- 1.7 % und 2.5 % möglicher Treibstoff in 35,000 Flügen: [Universität Reading](https://www.eurekalert.org/news-releases/526931).

## Hinweis

Lernmodell, nicht für die Flugplanung. Vereinfacht sind: Der Wind bleibt während des Fluges gleich, TAS und Flugfläche sind konstant (480 kt, FL340, wo nichts anderes steht), Steig- und Sinkflug, Temperatur, ETOPS und Routenvorschriften fehlen. Das gesperrte Gebiet ist erfunden. 5 t Treibstoff je Stunde ist ein Lehrwert. Flugzeuge und Höhen sind stark vergrössert. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
