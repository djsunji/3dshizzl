# Wie Vorhersagen entstehen

`forecasts/` (Seitentitel «How Forecasts Are Made», auf Englisch) zeigt, wie aus Messungen eine Vorhersage wird und wie sicher sie ist, aus 050 Meteorology (Dejan, 23.12.2026). Reiter Lessons · Start · Grid · Runs · Chaos · Quiz. `wettermessung/` erklärt die Messgeräte, `satellitenbild/` liest Bilder, `bodenkarte/` und `hoehenwind/` lesen Karten; hier geht es darum, was der Computer daraus rechnet.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/forecasts](https://djsunji.github.io/3dshizzl/forecasts/)

- Start: die Fehler des ersten Schätzwerts als Landschaft. Ballone, Flugzeuge, Bodenstationen und Satelliten zuschalten, die Analyse wird gerechnet und die Berge schrumpfen
- Grid: die Alpen mit Zellen von 100, 31, 9, 2,1 und 1 km. Orte mit wahrer Höhe und Höhe im Modell, Quellwolken und Hochnebel als Volumen und als Anteil je Zelle, Schichten im Schnitt, Rechenaufwand
- Runs: echte Vorhersagen des ECMWF mit 50 Läufen für Sturm Ciarán (2. November 2023), Sturm Darragh (7. Dezember 2024) und die Hitzewelle vom 1. Juli 2025. Spaghettikarte, Mittel und Streuung, 50 Ballonbahnen, 50 Druckkarten 8 bis 1 Tage vorher, Wahrscheinlichkeit, Lage der Tiefs, Himmel mit Volumenwolken, Fächer für 22 Orte. «What happened» zeigt die spätere Analyse
- Chaos: 300 Läufe im Modell von Lorenz mit drei Startorten und einstellbarem Fehler
- 27 Lektionen in fünf Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage; Quiz mit fünf Themen

## Bauen

Die Quellen liegen in `forecasts/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Karte, Läufe, Streuung, Analyse, Gitter, Lorenz-Modell, Güte; `06-fragen.js` Quiz; `10-basis.js` Zustand und Laden; `20-szene.js` Bild; `25-karte.js` Platte, Linien, Fläche; `30-raum.js` Volumenwolken; `35-gitter.js` Zellen, Schnitt, Orte; `40-laeufe.js` Messungen, Ballone, Karten, Tiefs; `45-chaos.js`; `50-tafeln.js` Zeichnungen; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node forecasts/src/build.js
node forecasts/src/pruefen.js
```

`build.js` fügt alles zu `forecasts/index.html` zusammen, mit dem Rahmen aus `gemeinsam/`. `pruefen.js` hält auch die Aussagen der Lektionen gegen die Daten. `werkzeug/laeufe.py` lädt die Läufe und schreibt `laeufe/<lage>.js` (je rund 3 MB, die Seite lädt nur die Lage, die sie braucht); `werkzeug/alpen.js` und `alpen.py` erzeugen `alpen.webp` und `alpen-hoehe.webp`. Europakarte und Höhen kommen aus `blocking/`, die Küsten aus `navigationsglobus/`. Für automatische Prüfungen gibt es `window.FCT`; `window.FORECAST_STOP = true` vor dem Laden hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für die Flugplanung. Vorhersagen: [ECMWF Open Data](https://www.ecmwf.int/en/forecasts/datasets/open-data), © European Centre for Medium-Range Weather Forecasts, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), verändert (auf rund 100 km gemittelt, gerundet); das ECMWF haftet nicht für die Verwendung. Fehlerkurven: [WeatherBench 2](https://weatherbench2.readthedocs.io/), Höhe von 500 hPa über Europa 2020. Höhen: Terrain Tiles (AWS Open Data). Bild der Alpen: enthält veränderte Copernicus-Sentinel-Daten. Europa: NASA Blue Marble.

Vereinfacht: Als erster Schätzwert dient eine fünf Tage alte Vorhersage, damit man die Fehler sieht; ein echter ist nur Stunden alt. Lage und Fehler der Messungen, ihre Reichweite von 520 km, die Wolken über den Alpen und die 26 Schichten sind gezeichnet. Die Wahrscheinlichkeiten an Orten zählen die Werte des Originalgitters, die Karte zeigt Mittel über rund 100 km. Die Bahnen der Ballone folgen dem Wind auf 500 hPa. Zahlen zu den Modellen (ECMWF 51 Läufe, 9 km, 137 Schichten; ICON-CH1 und ICON-CH2; AIFS) nach ECMWF und MeteoSchweiz, Stand Dezember 2026. Höhen sind über Europa 38-fach (Luft) und 18-fach (Gelände) überhöht, in den Alpen 1,4-fach. Lernziele nach EASA 050.10.
