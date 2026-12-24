# Bomb Cyclones

`bomb-cyclones/` (Seitentitel «Bomb Cyclones», auf Englisch) zeigt für 050 Meteorology, wie sich ein Tief in 24 Stunden zum Orkan vertieft (Dejan, 24.12.2026). Reiter Lessons · Storms · Deepening · Airport · Flight · Quiz. `wettersystem/` erklärt das gewöhnliche Frontentief, `jetstream/` den Strahlstrom, `polartief/` die kleinen Tiefs der Arktis; hier geht es um die explosive Vertiefung.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/bomb-cyclones](https://djsunji.github.io/3dshizzl/bomb-cyclones/)

- Vier echte Stürme über dem Nordatlantik aus ERA5, alle drei Stunden: der Schneesturm von New York (Januar 2018), Lothar (Dezember 1999), der Braer-Sturm (Januar 1993, das tiefste bekannte Tief) und Eunice (Februar 2022)
- Ansichten: Bodenkarte, Himmel mit Volumenwolken, am Sturm, Schnitt mit Jetstream und Tropopause, 500-hPa-Fläche als Landschaft; Farben für Druckänderung, Temperatur, Böen, trockene Luft und Turbulenz
- Druckkurve mit den schnellsten 24 Stunden und dem Wert in Bergeron; Marke auf jeden Ort mit Druck, Böen und Regen
- Deepening: Lebenslauf nach Shapiro und Keyser in fünf Schritten, mit warmem und kaltem Förderband, trockener Luft, Sting Jet und Jet; Rechner für die Bergeron-Schwelle nach der Breite
- Airport: zwölf Flughäfen in den echten Stürmen, mit METAR, Querwind, Schnee und dem Fehler eines alten QNH
- Flight: A321neo auf FL340 über den Atlantik, das Wetter zieht während des Fluges weiter; Flugzeit für jeden seitlichen Umweg, Rücken- und Gegenwind, Turbulenzgefahr
- 26 Lektionen, je mit Erklärung, Knöpfen, «Exam tip» und Frage; Quiz mit fünf Themen

## Bauen

Die Quellen liegen in `bomb-cyclones/src/`: `page.html`, `base.css`, `laden.js` und `js/` (`05-rechnen.js` Felder, Bahn, Bergeron, Flughafen, Lehrbild, Flug; `06-fragen.js` Quiz; `10-basis.js`; `20-szene.js` Bild; `25-karte.js` Karte und 500-hPa-Fläche; `30-raum.js` Volumenwolken, Schnitt, Wind, Luftströme; `45-flug.js`; `50-tafeln.js` Zeichnungen; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node bomb-cyclones/src/build.js
node bomb-cyclones/src/pruefen.js
```

`build.js` fügt alles zu `bomb-cyclones/index.html` zusammen, mit dem Rahmen aus `gemeinsam/` und dem A321neo aus `a321neo/`. `werkzeug/wetter.py` lädt die ERA5-Felder und schreibt `wetter/<sturm>.js` (je rund 3 MB; die Seite lädt nur den Sturm, den sie braucht); `werkzeug/karte.py` erzeugt `karte.webp` und `karte-hoehe.webp`. Für automatische Prüfungen gibt es `window.BOMB`; `window.BOMB_STOP = true` vor dem Laden hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für die Flugplanung.

**Echt** sind Druck, Wind, Böen, Temperatur, Feuchte, Regen und Bewölkung. Sie stammen aus ERA5, Copernicus Climate Change Service, über [ARCO-ERA5](https://github.com/google-research/arco-era5), hier auf einem Gitter von 50 km; enthält veränderte Copernicus-Informationen, weder die Europäische Kommission noch das ECMWF haften für die Verwendung. Kleine Stürme sind darin zu schwach: Lothar ist rund 10 hPa zu hoch. Lektion 17 zeigt das.

**Gezeichnet** ist die feine Form der Wolken; wo sie stehen und wie dicht sie sind, kommt aus den Daten. Der Sturm im Reiter Deepening ist ein **Lehrbild**. **Lehrwerte** sind die Grenzen am Flughafen (35 kt Querwind mit Böen, keine Arbeit am Boden über 60 kt), Sicht und Wolkenuntergrenze im METAR, die gerundeten Pistenrichtungen, 27 ft je hPa, 450 kt TAS und die Schwellen des Turbulenzindex nach Ellrod. Höhen sind in der Luft 19-fach (im Schnitt noch mehr) und im Gelände 7-fach überhöht, weil die Karte 8400 km breit ist; Flugzeug und Pisten sind viel zu gross gezeichnet.

Weitere Quellen: Sanders und Gyakum (Monthly Weather Review 1980) zur Definition; Shapiro und Keyser (1990) zum Lebenslauf; Wikipedia «Explosive cyclogenesis» und «Sting jet» zu Häufigkeit, Breite und Dauer; National Weather Service zu Januar 2018; SRF und Wikipedia zu Lothar; Wikipedia zum Braer-Sturm; ECMWF Newsletter 171 und Met Office zu Eunice; Guinness World Records zum Flug BA112. Karte: NASA Blue Marble, Höhen aus den Terrain Tiles.
