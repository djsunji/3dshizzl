# Significant-Weather-Karten und SIGMET

`sigwx/` (Seitentitel «Significant Weather Charts & SIGMET», auf Englisch) lässt die gedruckte SIGWX-Karte zum 3D-Himmel werden, aus 050 Meteorology (Dejan, 22.12.2026). Reiter Lessons · Chart · SIGMET · Route · Quiz.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/sigwx](https://djsunji.github.io/3dshizzl/sigwx/)

- Karte über Europa und dem Nordatlantik mit zwei erfundenen Wetterlagen: Wintersturm (Strahlströme, Vereisung, eingebettete CB) und September (Böenlinie, Wirbelsturm, Vulkanasche, Sandsturm)
- Drei Karten derselben Lage: High Level, Medium Level, Low Level, je im Stil der Prüfung und im Stil seit dem 23. Januar 2025
- Schieber von der flachen Karte zum Himmel: Volumenwolken, Strahlstrom als Hülle bei 80 kt, Turbulenz, Vereisung, Gebirgswellen, Tropopause; jedes Zeichen lässt sich antippen und wird in Worten erklärt
- Zwölf Meldungen (SIGMET, AIRMET, GAMET), jedes Wort zum Antippen, das Gebiet wandert mit der Zeit
- Sechs Strecken mit A321neo: Flugfläche und Abflugzeit wählen, bis im Höhenschnitt nichts mehr im Weg liegt
- 26 Lektionen in sieben Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage; Quiz mit fünf Themen und gerechneten Aufgaben

## Bauen

Die Quellen liegen in `sigwx/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Wetterlagen, Karten, Wind, Meldungen und Strecken, `06-fragen.js` Quiz und `60-lektionen.js`, alle drei auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` Bühne; `25-karte.js` gezeichnete Karte; `30-raum.js` Wolken und Gebiete in 3D; `40-strecke.js`; `50-tafeln.js` Schnitt, Symbole, Klartext; `65-uebung.js`; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node sigwx/src/build.js
node sigwx/src/pruefen.js          # mit --text: alle Meldungen ausgeben
```

`build.js` fügt alles zu `sigwx/index.html` zusammen, mit dem Rahmen aus `gemeinsam/` und dem A321neo aus `a321neo/`. Die Karten `karte.webp` und `karte-hoehe.webp` kommen aus `sigwx/werkzeug/karte.py`, die Küsten lädt die Seite aus `navigationsglobus/land.js`. Für automatische Prüfungen gibt es `window.SIGWX`.

## Hinweis

Lernmodell, nicht für die Flugplanung. Wetter, Wirbelsturm «MARLA» und Ausbruch des Ätna sind erfunden, die Grenzen der Fluginformationsgebiete vereinfacht. Zeichen und Höhengrenzen nach den SIGWX-Anleitungen von Met Office und ICAO, die Änderungen vom Januar 2025 nach dem britischen AIC P 168/2024, SIGMET nach dem ICAO SIGMET Guide (Asien/Pazifik, 2026), Lernziele nach EASA 050.10. Die Grenzwerte für AIRMET folgen Annex 3 und sind nicht an einer Quelle im Netz nachgeprüft.

Lehrwerte sind die Abnahme des Windes um den Strahlstrom, die Höhe der Tropopause, die Dichte der Wolken und die Reisegeschwindigkeit von 450 kt. Höhen in der Luft sind 28-fach überhöht, Berge 13-fach; jeder Wolkenturm steht für eine Gruppe von Wolken. Die Low-Level-Karte ist ein Beispiel, jedes Land zeichnet seine eigene. Karten: NASA Blue Marble, Höhen AWS Terrain Tiles.
