# Böenlinie (Squall Lines)

`squall-line/` (Seitentitel «Squall Lines», auf Englisch) zeigt eine ganze Gewitterfront von 200 km Länge als eine einzige Volumenwolke: Türme, Amboss, Böenwalze, Regen und Schichtgebiet (050 Meteorology, 070 Operational Procedures; Dejan, 23.12.2026). Reiter Lessons · Line · Passage · Avoid · Practice. Die einzelne Superzelle und den Microburst zeigt `superzelle/`, SIGMET und Karten `sigwx/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/squall-line](https://djsunji.github.io/3dshizzl/squall-line/)

- Line: acht Stunden Leben, von einzelnen Zellen über die geschlossene Linie und das Bogenecho bis zum Zerfall mit Rollenwolke. Von vorn, von oben, von hinten und quer aufgeschnitten, mit Luftmassen, Radarecho und den drei Strömungen; dazu die Windscherung im Gleichgewicht mit dem Kaltluftsee
- Passage: die Linie zieht über einen Flugplatz. Böenwalze, Windsprung, Drucksprung, Temperatursturz, Hagel, Schichtregen und Wake Low, mit Kurven und den METAR und SPECI dazu
- Avoid: mit dem A321neo und seinem Bordradar an die Linie heran. Sieben Wege im Vergleich, mit Abstand zum starken Echo, Turbulenz, Hagel, Vereisung und Umweg; dazu die Dämpfung des Radarstrahls
- Practice: laufend neue Fragen mit Zahlen, METAR und Bild
- 25 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

Die Wolken sind echte Volumenwolken: Ein Strahl läuft im Shader durch die Dichte. Kugeln kommen nicht vor.

## Bauen

Die Quellen liegen in `squall-line/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Lebenslauf, Form der Front, Höhenkarte der Türme, Radarecho, Wetter am Platz mit METAR, Umgehungswege und Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-gelaende.js` Gelände; `30-flugzeug.js`; `35-platz.js` Flugplatz; `40-volumen.js` Rauschen, Dichte, Licht, Schnitt und Schatten; `45-linie.js` Linie am Ort, Blitze, Radarbild, Strömung, Anzeigen; `60-lektionen.js`; `70-start.js` Kameras und Bedienung).

```sh
node squall-line/src/build.js
node squall-line/src/pruefen.js
```

`build.js` fügt alles zu `squall-line/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/` und das Flugzeug aus seinem eigenen Ordner. Beim Öffnen lädt die Seite Gelände und Satellitenbild aus `mindesthoehen/`. Für automatische Prüfungen gibt es `window.SQL`; `window.SQL_STOP = true` hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Aufbau der Linie, Bogenecho und Rear Inflow Jet stützen sich auf den [National Weather Service](https://www.weather.gov/lmk/squallbow), die Regeln zum Meiden (20 NM Abstand, 40 NM zwischen zwei Zellen) auf das FAA Aviation Weather Handbook (FAA-H-8083-28), die Schwellen für SQ auf das Aeronautical Information Manual der FAA.

Lehrwerte sind der Zeitplan des Lebenslaufs und des Durchzugs, Wind, Druck, Temperatur und Sicht am Platz, die Echostärken, die Stufen für Turbulenz, Hagel und Vereisung und die Umwege. In der Natur streuen sie stark. Flugplatz LXXX und SIGMET sind erfunden. In «Whole section» sind die Höhen gestreckt. Satellitenbild: Copernicus Sentinel-2.
