# Niederschlag (Precipitation)

`niederschlag/` (Seitentitel «Precipitation», auf Englisch) zeigt, wie aus Tröpfchen und Eiskristallen in der Wolke Regen, Schnee und Hagel werden, für das Fach 050 Meteorology (Dejan, 22.12.2026). Reiter Lessons · Growth · Cloud · Winter · Types.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/niederschlag](https://djsunji.github.io/3dshizzl/niederschlag/)

- Reiter Growth: Blick wie durch ein Mikroskop. Grössen im Vergleich, Kondensations- und Eiskeime, Zusammenstossen und Zusammenfliessen, Form und Zerfall der Regentropfen, Bergeron-Prozess, Kristallformen nach Temperatur, Schneeflocken, Bereifen bis zum Graupel, Schmelzschicht, Hagelkorn aufgeschnitten
- Reiter Cloud: Cumulus, Nimbostratus, Cumulonimbus, Stratus und Virga als Volumenwolken über dem Seeland. Eine Lupe folgt einem Teilchen auf seinem Weg; im Cumulonimbus bestimmt der Aufwind die Grösse des Hagels
- Reiter Winter: Warmfront im Winter mit Schnee, Eiskörnern, gefrierendem Regen und Regen, dazu die Temperatur mit der Höhe
- Reiter Types: die Niederschlagsarten nebeneinander mit Grösse, Wolke und METAR-Kürzel
- 24 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `niederschlag/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-teilchen.js` Tropfen, Kristalle, Graupel, Hagel; `30-mikro.js` Szenen im Mikroskop; `40-himmel.js` Landschaft, Wolken, Lupe; `45-front.js` Warmfront; `60-lektionen.js`; `70-start.js` Kameras, Grafiken, Bedienung).

```sh
node niederschlag/src/build.js
node niederschlag/src/pruefen.js
```

`build.js` fügt alles zu `niederschlag/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/`, dazu die A321neo und die Höhen aus `vogelschlag/`. Beim Öffnen lädt die Seite `vogelschlag/fern.webp`. Für automatische Prüfungen gibt es `window.PRECIP`.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Tröpfchen sind grösser und näher beieinander als in Wirklichkeit, die Zeit läuft schneller, Höhen an der Warmfront sind rund 19-fach überhöht, Lupe und A321neo vergrössert. Aufwinde, Wassergehalt, Hagelgrössen, Schmelz- und Gefrierstrecken und die Temperaturen der Front sind Lehrwerte. Niederschlagsarten und ihre Wolken nach dem International Cloud Atlas der WMO. Luftbild SWISSIMAGE © swisstopo, Höhen AWS Terrain Tiles.
