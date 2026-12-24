# Waldbrandrauch und Feuerwolken (Wildfire Smoke & Fire Clouds)

`wildfire-smoke/` (Seitentitel «Wildfire Smoke & Fire Clouds», auf Englisch) zeigt, wie ein Waldbrand sein eigenes Gewitter baut: das Creek Fire vom 5. September 2020 in der Sierra Nevada, mit echtem Gelände und Satellitenbild, Rauchsäule und Wolke als ein einziges Volumen (050 Meteorology, dazu 070; Dejan, 23.12.2026). Reiter Lessons · Fire · Airport · Flight · Practice. Gewitter allgemein zeigen `superzelle/` und `squall-line/`, Vulkanasche `vulkanasche/`, Dunst und Schrägsicht `luftmassen/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/wildfire-smoke](https://djsunji.github.io/3dshizzl/wildfire-smoke/)

- Fire: der Tag von 08:00 bis 22:00 in sechs Stufen, vom Rauch unter der Inversion über Cumulus und Cumulonimbus flammagenitus bis zum Zusammenbruch und zur Nacht. Oder ein eigenes Feuer mit Leistung, Mischungsschicht, Feuchte und Wind. Ganzes Gewitter, näher, am Feuer, von oben und als Schnitt
- Airport: Rauch in Fresno (KFAT) am Tag danach, mit METAR, senkrechter Sicht von oben und Schrägsicht im Endanflug
- Flight: mit dem A321neo vier Wege im Vergleich: geradeaus, darüber, auf der Leeseite oder auf der Luvseite
- Practice: laufend neue Fragen, die Szene zeigt danach die Lage
- 26 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

Rauch und Wolken sind echte Volumenwolken: Ein Strahl läuft im Shader durch die Dichte. Kugeln kommen nicht vor.

## Bauen

Die Quellen liegen in `wildfire-smoke/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Luftschichtung, Kondensationsniveau, Höhe und Stufe der Wolke, Tagesgang, Rauch am Flughafen mit METAR, die vier Wege und die Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-gelaende.js` Gelände, Brandfläche, Flammen, Talrauch; `30-flugzeug.js`; `35-platz.js` Flughafen Fresno; `40-volumen.js` Rauschen, Dichte, Licht, Schnitt und Schatten; `45-lage.js` Lage, Strömung, Funken, Anzeigen; `60-lektionen.js`; `70-start.js` Kameras und Bedienung).

```sh
node wildfire-smoke/src/build.js
node wildfire-smoke/src/pruefen.js
python3 wildfire-smoke/werkzeug/gelaende.py   # nur, wenn das Gelände neu geladen werden soll (rasterio, scipy)
```

`build.js` fügt alles zu `wildfire-smoke/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/` und das Flugzeug aus seinem eigenen Ordner. Beim Öffnen lädt die Seite `sierra-data.js`, `sierra-bild.webp`, `sierra-licht.webp` und `fresno-bild.webp` aus dem eigenen Ordner. Für automatische Prüfungen gibt es `window.FIRE`; `window.FIRE_STOP = true` hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Grundlagen: Bureau of Meteorology («How fires make thunderstorms» und das Merkblatt zu Rauch und Sicht), WMO Cloud Atlas (flammagenitus), Royal Meteorological Society, Übersicht des Bushfire and Natural Hazards CRC, NOAA und Wildfire Today (Pioneer Fire 2016, Aufwind rund 60 m/s), Aviation Week 2021, Flight Safety Australia (5 NM und 3000 ft Abstand; Durchflug einer Qantas-Maschine im Januar 2020). Beispiele: Creek Fire (Beginn 4.9.2020 um 18:45, über 200 Menschen ausgeflogen, zwei Feuertornados), Black Saturday 2009 (Funkenflug über 30 km), British Columbia 2021 (710 117 Blitze in 15 Stunden).

Lehrwerte sind Leistung des Feuers, Wolkenhöhen, Uhrzeiten der Stufen, Wind und Böen, der Rauch in Fresno samt METAR, die Form der Brandfläche und die Reaktion des Flugzeugs. Nicht an einer Quelle nachgelesen: 20 NM Abstand zum Cumulonimbus, FU nach ICAO nur bis 5000 m Sicht, Verfahren beim ungewollten Einflug, Schreibweise einer Rauchschicht im US-METAR. Der Flughafen ist vereinfacht. Höhen sind nicht gestreckt.

Gelände: Terrain Tiles (AWS Open Data). Satellitenbild: Contains modified Copernicus Sentinel data 2020. Pistenschwellen: OurAirports.
