# VFR Navigation (Sichtnavigation)

Eine Cessna 172 fliegt nach Karte, Uhr und Kompass von Lausanne-La Blécherette nach Langenthal, 60 NM über die echte Schweiz. Die Luftfahrtkarte ICAO 1:500 000 liegt massstäblich auf dem Gelände und lässt sich gegen das Luftbild schieben (061; Dejan, 22.12.2026). Winddreieck und Kartenprojektionen haben eigene Modelle (`winddreieck/`, `karten/`).

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/sichtnavigation](https://djsunji.github.io/3dshizzl/sichtnavigation/)

- 23 Lektionen in vier Gruppen: auf der Karte planen, die Strecke fliegen, neben der Linie (1:60, Schliesswinkel, drei Korrekturen), wenn es schwieriger wird (Dunst, Kreiseldrift, Zielversatz, Ausweichen, Ort unsicher)
- «Fly»: fünf Flüge mit Wind, Korrektur, Höhe, Sicht, Karte auf dem Boden, Fächerlinien, 5-NM-Streifen und TMA Bern
- «Navigate»: selber navigieren mit unbekanntem Wind; Marken auf der Karte setzen, daraus Kursfehler, Schliesswinkel, Geschwindigkeit und Drehung; am Schluss der wahre Weg
- «Practice»: «Where are you?» (Blick aus dem Cockpit, Ort auf der Karte antippen) und Fragen mit wechselnden Zahlen
- Ansicht aus dem Cockpit mit Umschauen, Kniebrett mit Karte in Flugrichtung

## Bauen

```sh
node sichtnavigation/src/build.js
node sichtnavigation/src/pruefen.js
```

`build.js` fügt `sichtnavigation/src/` zu `sichtnavigation/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/` und die Cessna 172 aus `instrumente/src/`. `sichtnavigation/werkzeug/gelaende.py` holt Höhenmodell, Luftbilder und Karte neu und schreibt `route-data.js`, `route-see.png` und `route-*.webp`. Für automatische Prüfungen gibt es `window.VFRNAV`; `window.VFRNAV_STOP = true` hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für die Navigation: Karte und Lufträume sind ein Stand für den Unterricht. Lehrwerte ohne Quelle: Winde, Drift des Kreisels, Sicht und Wolken. Die TMA Bern ist nach der Karte vereinfacht nachgezeichnet. Karte (Luftfahrtkarte ICAO 1:500 000) und Luftbilder (SWISSIMAGE) © swisstopo; Höhen: Terrain Tiles auf AWS (SRTM, EU-DEM u. a.).
