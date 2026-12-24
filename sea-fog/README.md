# Seenebel (Sea Fog, Haar)

`sea-fog/` (Seitentitel «Sea Fog», auf Englisch) zeigt, warum die Küste bei Sonne im Nebel verschwindet: Feuchtwarme Luft zieht über die kalte Nordsee und trifft bei Aberdeen auf Schottland, mit echtem Gelände und dem Nebel als einem einzigen Volumen (050 Meteorology; Dejan, 24.12.2026). Reiter Lessons · Coast · Day · Flight · Practice. Strahlungsnebel, Hochnebel und Anflüge nach CAT II und III zeigt `nebel/`, den Seewind selbst `lokalwinde/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/sea-fog](https://djsunji.github.io/3dshizzl/sea-fog/)

- Coast: Meerestemperatur, Luft, Taupunkt, Wind und Sonne selber einstellen. Das Modell verfolgt die Luft entlang des Windes, kühlt sie über dem Meer und heizt sie über dem Land. Daraus entstehen Nebel, Stratus, freie Küste oder Seerauch. Von oben, entlang der Küste, über Aberdeen, beim Leuchtturm Girdle Ness und als Schnitt entlang des Windes
- Day: ein sonniger Junitag am Flughafen Aberdeen. Nachtnebel, Stratus, CAVOK und am Nachmittag der Nebel mit dem Seewind, mit METAR, RVR und Kurven
- Flight: mit dem A321neo vier Entscheidungen im Vergleich: anfliegen, eine Stunde warten, nach Edinburgh oder nach Inverness
- Practice: laufend neue Fragen mit Zahlen, METAR und Bild
- 23 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

Der Nebel ist ein echtes Volumen: Ein Strahl läuft im Shader durch die Dichte. Kugeln kommen nicht vor. Schatten entstehen aus einem Bild von der Sonne her (`SCH` in `20-szene.js`).

## Bauen

Die Quellen liegen in `sea-fog/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Weg der Luft, Nebel, Stratus und Seerauch, der Junitag mit METAR, die vier Wege und die Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-gelaende.js` Land, Meer und Farben der Meerestemperatur; `30-flugzeug.js`; `35-platz.js` Flughafen Aberdeen; `36-bauten.js` Terminal, Hallen, Vorfeld mit Fahrzeugen, H145, Leuchtturm, Küste und Schiff; `40-volumen.js` Rauschen, Dichte, Licht und Schnitt; `45-lage.js` Lage, Luftbahnen, Flugweg, Anzeigen; `60-lektionen.js`; `70-start.js` Kameras und Bedienung).

```sh
node sea-fog/src/build.js
node sea-fog/src/pruefen.js
python3 sea-fog/werkzeug/gelaende.py   # nur, wenn das Gelände neu geladen werden soll (rasterio, scipy)
```

`build.js` fügt alles zu `sea-fog/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/` und das Flugzeug und den Hubschrauber H145 aus ihren eigenen Ordnern. Beim Öffnen lädt die Seite `schottland-data.js`, `schottland-boden.webp` und `aberdeen-boden.webp` aus dem eigenen Ordner. Für automatische Prüfungen gibt es `window.SEAFOG`; `window.SEAFOG_STOP = true` hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Grundlagen: Met Office (Küstennebel im Frühling und Sommer mit Ostwind, löst sich über dem warmen Land auf), Bureau of Meteorology (Advektionsnebel bei 6 bis 18 kt, kommt oft mit dem Seewind), National Weather Service (über etwa 9 kt meist Stratus, über sehr kaltem Wasser auch bei starkem Wind Nebel; Taupunkt unter der Wassertemperatur: kein Nebel), SKYbrary (Seenebel bei jedem Wind, schnelle Änderungen, Seerauch), Wikipedia «Haar» (April bis September), climatestotravel.com (Meer vor Aberdeen: 7 °C im April, 11 °C im Juni, 13 °C im September).

Lehrwerte sind Höhe des Nebels, Sicht, das Muster der Meerestemperatur, der Ablauf des Junitags mit den METAR, die Grenzen des Windes und die Flugwege. Die Regel, bei zu tiefer RVR nicht unter 1000 ft über Platz zu sinken (CAT.OP.MPA.305), stammt aus einer Suche; der Gesetzestext wurde nicht geöffnet. Höhen sind in den Übersichten 1,8-mal gestreckt, im Schnitt 60-mal. Gebäude und Fahrzeuge sind vereinfacht.

Gelände: Terrain Tiles (AWS Open Data). Bodenbedeckung: © ESA WorldCover 2021, CC BY 4.0. Pistenschwellen: OurAirports.
