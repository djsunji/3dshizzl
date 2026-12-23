# Tropopause

`tropopause/` (Seitentitel «Tropopause», auf Englisch) zeigt, wo das Wetter aufhört und warum diese Grenze einmal tief und einmal hoch liegt (050 Meteorology; Dejan, 23.12.2026). Reiter Lessons · Globe · Storm · Flight · Quiz. Die Standardatmosphäre steht in `isa/`, Höhenkarten in `hoehenwind/`, die Luftzirkulation in `zirkulation/`, der Strahlstrom und seine Turbulenz in `jetstream/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/tropopause](https://djsunji.github.io/3dshizzl/tropopause/)

- Globe: die Tropopause als Fläche um die ganze Erde, aus echten Wetterdaten. Durchschnittsjahr Monat für Monat, Sturm Eunice (14. bis 21. Februar 2022) oder Hitze vom 19. Juli 2022. Farbe nach Höhe oder Temperatur, Schnitt von Pol zu Pol mit Temperatur oder Wind. Antippen liest Höhe, Temperatur und den Unterschied zur ISA an jedem Ort
- Storm: vier echte Tage mit vier verschieden hohen Deckeln (Tiwi-Inseln, Oklahoma, Luzern, Keltische See). Die Gewitterwolke wächst als Volumen bis an die Tropopause, schiesst darüber hinaus und breitet sich zum Amboss aus. Die Wärme am Boden ist einstellbar
- Flight: Flug mit der A321neo durch die echte Luft des Tages, auf vier Strecken. Beim Durchqueren der Tropopause ändern sich Temperatur, Feuchte, Wind und Ozon
- 24 Lektionen, je mit Watch, Try it, «Exam tip» und Frage, dazu ein Quiz mit gerechneten Fragen, dessen Antwort im 3D-Bild gezeigt wird

Die Gewitterwolke ist ein echtes Volumen: Ein Strahl läuft im Shader durch die Dichte.

## Bauen

Die Quellen liegen in `tropopause/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern und `06-fragen.js` Quizfragen, beide auch mit `node` prüfbar; `10-basis.js` Zustand; `22-weltall.js`, `25-huelle.js` Globus und Tropopausenfläche; `28-boden.js`, `30-wolken.js`, `35-gewitter.js` Gewitter; `33-flugzeug.js`, `40-strecke.js`, `45-flug.js` Flug; `50-tafeln.js` Diagramme; `60-lektionen.js`; `65-uebung.js` Quiz; `70-start.js` Kameras und Bedienung).

```sh
node tropopause/src/build.js
node tropopause/src/pruefen.js
```

`build.js` fügt alles zu `tropopause/index.html` zusammen. Die Bühne (`20-szene.js`) kommt unverändert aus `contrails/src/js/`, der Rahmen aus `gemeinsam/`, das Flugzeug aus `a321neo/`; nach Änderungen dort neu bauen. Beim Öffnen lädt die Seite die Wetterdaten aus `tropopause/daten/` und die Erdkarte aus `navigationsglobus/`. Für automatische Prüfungen gibt es `window.TROP`; `window.TROP_STOP = true` vor dem Laden hält die Bildschleife an.

Die Wetterdaten sind fertig abgelegt. Neu laden lassen sie sich mit Python (numpy, scipy, numcodecs). Der erste Wert ist ein Ordner für die Rohdaten, `jahr` lädt rund 70 GB, die anderen zusammen rund 10 GB:

```sh
python3 tropopause/werkzeug/daten.py /tmp/era5 jahr tage strecken gewitter
```

## Hinweis

Lernmodell, nicht für die Flugplanung. Wetterdaten: ERA5 (Copernicus Climate Change Service, ECMWF) aus dem öffentlichen ARCO-ERA5-Speicher von Google. Das Durchschnittsjahr ist aus 192 einzelnen Tagen der Jahre 1990 bis 2021 gemittelt und geglättet, also keine amtliche Klimanormale. Bei den Gewittern gilt die Tropopause der WMO (die Temperatur nimmt um höchstens 2 °C je km ab), auf dem Globus und im Flug die Fläche von 2 PVU beziehungsweise 380 K, weil nur sie eine geschlossene Fläche mit Falten ergibt. Die beiden können einige tausend Fuss auseinanderliegen.

Höhe, Temperatur und Falten nach [SKYbrary](https://skybrary.aero/articles/tropopause), [SKYbrary Tropopause Folds](https://skybrary.aero/articles/tropopause-folds) und [code7700](https://code7700.com/tropopause.htm), Anstieg von rund 50 m je Jahrzehnt nach [Meng u. a. (2021)](https://pmc.ncbi.nlm.nih.gov/articles/PMC8570593), Ozon in der Kabine nach [14 CFR 25.832](https://www.law.cornell.edu/cfr/text/14/25.832). 20 Meilen Abstand zu schweren Gewittern nach [FAA AC 00-24C](https://www.faa.gov/documentlibrary/media/advisory_circular/ac%2000-24c.pdf). Die Faustregel 1'000 ft über der Wolke je 10 kt Wind steht in den älteren [Do's and Don'ts](https://aviationweather.ws/065_Do's_and_Don'ts_of_Thunderstorm_Flying.php), in der AC 00-24C aber nicht mehr.

Lehrwerte sind die zusätzliche Wärme am Boden, die Höhe des Überschiessens (ein Viertel der Energie bleibt übrig), Form und Wachstum der Wolke sowie Steig- und Sinkflug. Auf dem Globus und im Flug sind die Höhen 64-fach gestreckt und das Flugzeug ist in der Übersicht vergrössert, das Gewitter ist massstäblich. Satellitenbild: NASA Blue Marble.
