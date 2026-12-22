# Globale Zirkulation und Klimazonen

`zirkulation/` (Seitentitel «Global Circulation & Climate», auf Englisch) zeigt Luftzellen, Druckgürtel, Winde und Klimazonen auf dem Globus aus 050 Meteorology (allgemeine Zirkulation und Klimatologie; Dejan, 22.12.2026). Reiter Lessons · Cells · Pressure · Climate · Flight · Quiz.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/zirkulation](https://djsunji.github.io/3dshizzl/zirkulation/)

- Hadley-, Ferrel- und Polarzelle als bewegte Schleifen, die Erde mit und ohne Drehung, Schnitt durch die Atmosphäre mit Tropopause und Strahlströmen; dazu dieselben Zellen aus gemessenen Winden
- Gürtel und Winde wandern mit der Sonne durch das Jahr; Volumenwolken an ITCZ und Polarfront
- Gemessenes Monatsmittel 1990–2019: Isobaren, Wind, Regen, Temperatur, Hochs und Tiefs mit Werten; eine Marke liest jeden Ort ab
- Klimazonen auf der Karte, neun Stationen mit Klimadiagramm, Bedeutung für Piloten
- Flug der A350-900 auf FL390 von Zürich nach Johannesburg, von Los Angeles nach Sydney und zwischen Tokio und Los Angeles mit dem mittleren Wind des Monats
- 22 Lektionen in fünf Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage, dazu ein Quiz mit Klimadiagrammen

## Bauen

Die Quellen liegen in `zirkulation/src/`: `page.html`, `base.css` und `js/` (`02-klimadaten.js` Klimadaten, erzeugt; `05-rechnen.js` Rechenkern und `06-fragen.js` Quiz, beide auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js`; `25-globus.js` Erde, Farbflächen, Wolken; `30-winde.js` Winde, Isobaren, ITCZ, Strahlströme; `35-zellen.js`; `40-tafel.js` Stationen und Diagramme; `50-flug.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node zirkulation/src/build.js
node zirkulation/src/pruefen.js
```

`build.js` fügt alles zu `zirkulation/index.html` zusammen, mit dem Rahmen aus `gemeinsam/` und der A350-900 aus `a350-900/`. Die Satellitenbilder kommen beim Öffnen aus `navigationsglobus/` und `gnss/`. `zirkulation/src/werkzeug/klima.py` lädt und verdichtet die Klimadaten neu. Für automatische Prüfungen gibt es `window.GCM`.

## Hinweis

Lernmodell, nicht für die Flugplanung. Klimadaten: ERA5-Monatsmittel 1990–2019 (enthält veränderte Informationen des Copernicus Climate Change Service), Klimazonen nach Köppen-Geiger (Rubel u. a.), Stationswerte 1991–2020 gerechnet aus GHCN-Daily (NOAA). Die Lehrbuch-Ansicht mit gleichmässigen Gürteln ist vereinfacht, die Lage der ITCZ schematisch. Höhen sind stark überhöht. Flugzeiten gelten für den Reiseflug auf dem Grosskreis mit dem mittleren Wind. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
