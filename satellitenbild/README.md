# Satelliten- und Radarbilder

`satellitenbild/` (Seitentitel «Satellite & Radar Images», auf Englisch) zeigt Wolken von oben und dieselbe Lage im sichtbaren, im Infrarot- und im Radarbild aus 050 Meteorology (Dejan, 22.12.2026). Reiter Lessons · Images · Orbits · Radar · Quiz.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/satellitenbild](https://djsunji.github.io/3dshizzl/satellitenbild/)

- Europa mit Volumenwolken und drei Wetterlagen über 12 Stunden: Herbstfront, Sommergewitter, Winterhoch mit Nebel und Schnee
- Aus denselben Wolken gerechnete Bilder: sichtbar, infrarot, infrarot farbig, Wasserdampf, Nebelbild in der Nacht, Radar. Zwei Kanäle mit Schieber vergleichen, alle Sensoren übereinander, Schnitt durch die Wolken
- Marke auf eine Wolke setzen und ihre Werte in jedem Kanal lesen
- Umlaufbahnen massstäblich: Meteosat (MTG-I) über dem Äquator und Metop über den Polen, Streifen, Pixelgrösse und Parallaxe nach Breite
- Wetterradar auf dem Albis über echtem Gelände: Strahl je Elevation, Schatten hinter den Alpen, Bodenechos, helles Band, Überreichweiten bei Inversion
- 23 Lektionen in sechs Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage; Quiz mit Wolken zum Erkennen und Rechenaufgaben

## Bauen

Die Quellen liegen in `satellitenbild/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern und `06-fragen.js` Quiz, beide auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` Bild; `25-felder.js` Wolkenfelder und Bilder je Kanal; `30-wetter.js` Gelände, Volumenwolken, Fronten; `40-orbit.js` Globus und Satelliten; `50-radar.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node satellitenbild/src/build.js
node satellitenbild/src/pruefen.js
```

`build.js` fügt alles zu `satellitenbild/index.html` zusammen, mit dem Rahmen aus `gemeinsam/`. Die Karten `europa*.webp` und `albis*.webp` liegen daneben und kommen aus `satellitenbild/werkzeug/karten.py`; der Globus lädt die Erdbilder aus `navigationsglobus/` und `gnss/`. Für automatische Prüfungen gibt es `window.SAT`.

## Hinweis

Lernmodell, nicht für die Flugplanung. Das Wetter ist erfunden. Bahnen und Bildtakt nach EUMETSAT und ESA, Nebelbild nach dem RGB-Rezept «Night Microphysics», Radar nach MeteoSchweiz, Lernziele nach EASA 050.10. Dicke, Temperatur und Echostärke der Wolken und die Geschwindigkeit der Front sind Lehrwerte; das Radar zeigt acht statt 20 Elevationen, die Farbstufen sind vereinfacht. Karten: NASA Blue Marble, Höhen AWS Terrain Tiles, Luftbild SWISSIMAGE © swisstopo.
