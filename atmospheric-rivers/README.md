# Atmosphärische Flüsse

`atmospheric-rivers/` (Seitentitel «Atmospheric Rivers», auf Englisch) zeigt die schmalen Bänder aus Wasserdampf, die tagelang Regen bringen, aus 050 Meteorology (Dejan, 23.12.2026). Reiter Lessons · Rivers · Mountains · Airport · Flight · Quiz. `wettersystem/` erklärt Fronten und Tiefs, `niederschlag/` den Regen selbst; hier geht es um den Dampf, der ihn liefert.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/atmospheric-rivers](https://djsunji.github.io/3dshizzl/atmospheric-rivers/)

- Vier echte Flüsse aus ERA5: Desmond (England, Dezember 2015), Pineapple Express (Kalifornien, Februar 2017), British Columbia (November 2021) und Vaia (Alpen, Oktober 2018)
- Ansichten: Karte, Fluss im Raum, Küste und Schnitt quer durch den Fluss, mit Volumenwolken, Isobaren, Wind, Dampf in der Säule, Regen, Regensumme und Nullgradgrenze
- Marke auf jeden Ort setzen: Tagebuch mit Dampftransport, Regen und Stufe AR 1 bis AR 5
- Berge: vier echte Geländeblöcke von 360 × 180 km; Stärke, Windrichtung, Nullgradgrenze und Dauer sind einstellbar, der Regen fällt im Luv, das Lee bleibt trocken
- Flughafen: acht Plätze mit METAR, Wind in der Höhe, Scherung, Seitenwind und Regen über die ganze Lage
- Flug: A321neo auf sieben Strecken durch die echten Felder, mit Wind, Wolken, Vereisung und Flugzeit bei FL100, FL180 und FL350
- 27 Lektionen in sechs Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage; Quiz mit fünf Themen

## Bauen

Die Quellen liegen in `atmospheric-rivers/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Karte, Felder, Flusslauf, Querschnitt, Skala, Regen am Hang, Flughäfen, Flug; `06-fragen.js` Quiz; `10-basis.js`; `20-szene.js` Bild; `25-karte.js` Karten; `30-raum.js` Dampf, Wolken, Schnitt, Wind; `35-hang.js` Geländeblock und Flughafen; `45-flug.js`; `50-tafeln.js` Zeichnungen; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node atmospheric-rivers/src/build.js
node atmospheric-rivers/src/pruefen.js
```

`build.js` fügt alles zu `atmospheric-rivers/index.html` zusammen, mit dem Rahmen aus `gemeinsam/` und dem A321neo aus `a321neo/`. `werkzeug/wetter.py` lädt die ERA5-Felder und schreibt `wetter/<fall>.js` (3 bis 5 MB je Fall, die Seite lädt nur den Fall, den sie braucht); `werkzeug/karte.py` erzeugt die Karten `karte-*.webp`, `hoehe-*.webp` und die Geländeblöcke `block-*`. Für automatische Prüfungen gibt es `window.RIVER`; `window.RIVER_STOP = true` vor dem Laden hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für die Flugplanung. Wetterdaten: ERA5, Copernicus Climate Change Service; enthält veränderte Copernicus-Informationen, weder die Europäische Kommission noch das ECMWF haften für die Verwendung. Erdbild: NASA Blue Marble. Höhen: Terrain Tiles (AWS Open Data).

- Stufen AR 1 bis AR 5 nach Ralph und anderen (2019), «A Scale to Characterize the Strength and Impacts of Atmospheric Rivers»; Grundzahlen (Anteil am Transport und am Regen der Westküste) nach NOAA, USGS und dem Glossar der American Meteorological Society.
- Gemessene Mengen und Schäden: Honister Pass 341,4 mm in 24 Stunden und Thirlmere 405 mm in 48 Stunden (Met Office), Oroville 2017 (Untersuchungsbericht zum Staudamm), Hope 277,5 mm in zwei Tagen (Environment Canada), Vaia bis 850 mm in drei Tagen.
- Der Regen am Hang ist ein einfaches Modell nach der Idee von Smith und Barstad (2004): Es zeigt das Muster, nicht die genaue Menge an jedem Ort. ERA5 ist für einzelne Berge zu grob.
- Lehrwerte: Seitenwindgrenze 30 kt mit Böen, Warnung vor Scherung ab 25 kt bis 1600 ft, Vereisung in Wolken zwischen 0 und −20 °C. Die feinen Formen der Wolken sind gezeichnet.
- Höhen sind auf der Karte in der Luft 36-fach und im Gelände 18-fach überhöht, auf den Geländeblöcken 2,4-fach. Flugzeug und Pisten sind viel zu gross gezeichnet.
