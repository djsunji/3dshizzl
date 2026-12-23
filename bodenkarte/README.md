# Bodenkarte lesen

`bodenkarte/` (Seitentitel «Reading a Synoptic Chart», auf Englisch) macht aus Isobaren, Fronten und Stationszeichen Wetter in 3D, aus 050 Meteorology (Dejan, 23.12.2026). Reiter Lessons · Chart · Station · Tasks · Quiz. `wettersystem/` erklärt, wie ein Tief entsteht; hier geht es darum, die Karte zu lesen und daraus eine Vorhersage zu machen.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/bodenkarte](https://djsunji.github.io/3dshizzl/bodenkarte/)

- Gerechnete Bodenkarte von Europa und dem Atlantik mit Isobaren, Fronten und 47 Stationen; vier Lagen über je 24 Stunden: Atlantiktief, Winterhoch mit Nebel, Sommergewitter, Kaltluftausbruch mit Genuatief
- Dieselbe Karte als 3D-Himmel mit Volumenwolken, als Druckrelief (Hoch als Berg, Tief als Tal), als Schnitt durch die Fronten oder aus der Nähe an der Marke; dort öffnen sich die Wolken zur Kamera hin
- Marke auf jeden Ort setzen: Druck, Wind in 2000 ft und am Boden, Kräfte als Pfeile, Abstand der Isobaren, Tagesgang und fertiges Stationszeichen
- Wetterstation: das Zeichen liegt gross am Boden, darüber steht das Wetter, das es beschreibt. Jeder Teil lässt sich antippen, alle Werte lassen sich ändern
- 28 Lektionen in sechs Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage; acht Aufgaben auf der Karte (Tief, Fronten, stärkster Wind, Nebel, Gewitterlinie, Sattel) und ein Quiz mit gerechneten Fragen

## Bauen

Die Quellen liegen in `bodenkarte/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Druckfeld, Wind, Fronten, Wolken und Meldungen; `06-fragen.js` Quiz; `08-zeichen.js` Wetterzeichen; `10-basis.js`; `20-szene.js` Bild; `25-karte.js` Karte und Stationszeichen; `30-raum.js` Volumenwolken, Frontflächen, Wind; `35-station.js` Wetterstation; `50-tafeln.js`; `55-aufgaben.js`; `58-orte.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node bodenkarte/src/build.js
node bodenkarte/src/pruefen.js
```

`build.js` fügt alles zu `bodenkarte/index.html` zusammen, mit dem Rahmen aus `gemeinsam/`. Kartenbild und Höhen kommen aus `sigwx/`, die Küsten aus `navigationsglobus/`. `werkzeug/zeichen.py` erzeugt `08-zeichen.js` aus der Schrift `wx_symbols.ttf` von MetPy. Für automatische Prüfungen gibt es `window.SYN`; `window.SYN_STOP = true` vor dem Laden hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für die Flugplanung. Das Wetter ist erfunden. Wetterzeichen: World Weather Symbols der OGC MetOcean DWG ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), über MetPy, als Umrisse umgerechnet. Schlüsselzahlen nach WMO, Lernziele nach EASA 050.08 und 050.10. Lehrwerte sind Wetterlagen, Neigung der Fronten (1 : 80 und 1 : 150), Reibung (halber Wind und 30° über Land, 70 % und 10° über See), Tempo der Fronten und Gewitterlinie, Temperaturen und Wolkenhöhen. Höhen sind in der Luft 28-fach und im Gelände 13-fach überhöht, weil die Karte 5400 km breit ist; in der Station sind Wolken und Geräte nicht massstäblich.
