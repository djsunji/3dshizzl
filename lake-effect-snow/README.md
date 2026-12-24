# Seeeffekt-Schnee (Lake-Effect Snow)

`lake-effect-snow/` (Seitentitel «Lake-Effect Snow», auf Englisch) zeigt, wie kalte Luft über einem warmen See Schneebänder macht: der Eriesee und der Ontariosee mit echtem Gelände, darüber die Bänder und Wolkenstrassen als ein einziges Volumen (050 Meteorology; Dejan, 23.12.2026). Reiter Lessons · Lake · Airport · Flight · Practice. Polartiefs über dem Meer zeigt `polartief/`, Schnee und Eiskristalle im Einzelnen `niederschlag/`, Luftmassen allgemein `luftmassen/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/lake-effect-snow](https://djsunji.github.io/3dshizzl/lake-effect-snow/)

- Lake: Wassertemperatur, Luft in 850 hPa, Wind, Scherung, Inversion und Eis selber einstellen. Das Modell rechnet daraus Fetch, Obergrenze und Form: ein starkes Band, viele Strassen, Flocken oder nichts. Von oben, über dem See, bei Buffalo, am Tug Hill und als Schnitt entlang des Windes
- Airport: ein Novembertag in Buffalo. Das Band zieht auf den Flughafen, bringt einen halben Meter Schnee und geht wieder, mit METAR, Kurven und Schneepflügen
- Flight: mit dem A321neo vier Wege im Vergleich: landen, neben dem Band warten, nach Toronto oder nach Rochester
- Practice: laufend neue Fragen mit Zahlen, METAR und Bild
- 25 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

Die Wolken sind echte Volumenwolken: Ein Strahl läuft im Shader durch die Dichte. Kugeln kommen nicht vor.

## Bauen

Die Quellen liegen in `lake-effect-snow/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Fetch über die echten Seen, Lage und Stärke des Bandes, Schneefall, Tag am Flughafen mit METAR, die vier Wege und die Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-gelaende.js` Winterlandschaft, Eis und Schneefarben; `30-flugzeug.js`; `35-platz.js` Flughafen Buffalo; `40-volumen.js` Rauschen, Dichte, Licht, Schnitt und Schatten; `45-lage.js` Lage, Schneesummen, Strömung, Anzeigen; `60-lektionen.js`; `70-start.js` Kameras und Bedienung).

```sh
node lake-effect-snow/src/build.js
node lake-effect-snow/src/pruefen.js
python3 lake-effect-snow/werkzeug/gelaende.py   # nur, wenn das Gelände neu geladen werden soll (rasterio, scipy)
```

`build.js` fügt alles zu `lake-effect-snow/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/` und das Flugzeug aus seinem eigenen Ordner. Beim Öffnen lädt die Seite `seen-data.js`, `seen-boden.webp` und `buffalo-boden.webp` aus dem eigenen Ordner. Für automatische Prüfungen gibt es `window.LAKE`; `window.LAKE_STOP = true` hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Grundlagen: [Penn State METEO 3](https://www.e-education.psu.edu/meteo3/) (13 °C zwischen Wasser und 850 hPa, Fetch, scharfe Ränder), University at Albany (Höhe der Inversion), CIRA/RAMMB (Wind höchstens 30° neben der Längsachse, Sturm vom November 2014), National Weather Service Buffalo und Northeast Regional Climate Center (November 2022: Hamburg 81,2 Zoll), Wikipedia «Lake-effect snow» (Scherung 30° und 60°). Die Luft vom 18.11.2022 ist mit ERA5 verglichen (−9 bis −11 °C in 850 hPa, Wind um 250°).

Lehrwerte sind Wolkenhöhe, Breite des Bandes, Schneefall je Stunde, Sicht, der Ablauf des Tages am Flughafen, die Räumzeiten und die Flugwege. Nicht an einer Quelle nachgelesen: Höhe des Tug Hill, Länge des Eriesees, schwaches Radarecho von trockenem Schnee. Gebäude und Häuser in Buffalo sind vereinfacht. Höhen sind in den Übersichten 2,6-mal gestreckt, im Schnitt 27-mal.

Gelände: Terrain Tiles (AWS Open Data). Bodenbedeckung: © ESA WorldCover 2021, CC BY 4.0. Pistenschwellen: OurAirports.
